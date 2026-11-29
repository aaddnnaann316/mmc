# MMC App — Initial Architecture & Delivery Plan

**Status:** Draft, for decision
**Date:** 2026-11-29
**Repo:** `github.com/aaddnnaann316/mmc`
**Working branch:** `v1`
**Target scale:** 1,000+ users, Android + iOS

---

## 1. Executive summary

The app is best understood as **five products sharing one icon**:

1. Identity (email/mobile OTP, magic links, community-center affiliation)
2. Chat (WhatsApp-like)
3. Scheduling + paid voice calls (in-app VoIP and/or PSTN)
4. Match profiling, gated by verified community-center membership
5. Events, workshops, calendar, compass directions, vendor directory

At 1,000 users, **traffic is not the risk — feature surface is.** A single Postgres instance handles this load comfortably. The plan therefore optimises for:

- **Few moving parts** — one database, one auth system, one repo.
- **Buy what takes months to build** (chat transport, WebRTC, payments) — **own what is your differentiator** (the domain model, the matching rules, the UX).
- **Demo before backend** — Phase 0 ships a convincing UI with mock data so a demo can happen in weeks.

Guiding principle for sequencing: **build two modules to 100%, not five to 60%.**

---

## 2. Recommended stack

| Layer | Choice | Why this, not the alternative |
|---|---|---|
| Mobile app | **React Native + Expo (TypeScript)**, EAS Build / Submit / Update | iOS builds require macOS; EAS builds in the cloud, removing that blocker entirely on a Windows workstation. OTA updates allow JS fixes without store review. Flutter is comparable for UX but still needs macOS/CI-Mac for iOS and shares no types with the backend |
| Styling / UI | **NativeWind + design tokens + `@rn-primitives`** | Tailwind vocabulary shared between mobile and the web admin; tokens make dark mode and re-theming nearly free. Tamagui rejected: powerful but a second framework to learn |
| Database | **Postgres via Supabase** | Scheduling, payments and bookings are fundamentally relational — non-overlapping time ranges, FK integrity, exclusion constraints, transactions. Firebase/NoSQL makes double-booking and refund ledgers genuinely hard |
| Auth | **Supabase Auth (GoTrue)** | Email OTP, magic link and phone OTP out of the box; JWT refresh handled; **Row Level Security** provides per-community-center isolation at the database level |
| Business logic | **Supabase Edge Functions** (Deno/TypeScript) | Payment webhooks, call-token minting, OTP throttling, SMS dispatch. Secrets must never reach the device. Grow into a dedicated Node service only if outgrown |
| Admin / ops web | **Next.js on Vercel** | Community-center verification, vendor approval and refunds cannot be run from a phone app. Not optional |
| Chat | **Supabase Realtime now → managed SDK (e.g. Stream Chat) later** | See §6 |
| Voice | **LiveKit** (WebRTC), optional **Twilio** for PSTN | Open source and self-hostable = exit ramp from per-minute pricing. Twilio for real phone numbers with masked proxy numbers |
| Payments | **Razorpay (India) or Stripe (global)** behind a provider interface, with **RevenueCat** fallback | See §8 — primarily a compliance decision, not an API choice |
| Push | **Expo Notifications** | One API to APNs + FCM, no native code |
| Observability | **Sentry + PostHog** | Crash reporting and product analytics; both have free tiers |
| CI/CD | **GitHub Actions + EAS + `supabase db push`** | GitHub and SSH are already configured |
| Repo layout | **pnpm monorepo + Turborepo** | Shared generated DB types across mobile, admin and edge functions. Retrofitting a monorepo later is painful; adopting it early is cheap |

**Explicitly rejected:** Firebase (NoSQL fights the domain), custom auth, custom chat/calling, microservices, Kubernetes, Nx.

---

## 3. Authentication

Two distinct concerns, frequently conflated:

### 3.1 Proving who the human is — Supabase Auth

- **Email:** support both magic link and 6-digit OTP. Magic link is better UX; OTP wins when email is opened on another device. This is a config flag, not extra work.
- **Phone:** OTP via SMS.
  - **India gotcha:** transactional SMS requires **DLT template registration** (2–4 weeks lead time).
  - Supabase's built-in SMS providers are Twilio / Vonage / MessageBird / Textlocal. **MSG91 is not natively supported** — plan a thin Edge Function calling MSG91 directly, via Supabase's custom SMS hook.
  - **Start DLT registration immediately.** It is a lead-time item, not a coding item.
- **Never store OTPs in application tables.** Rate-limit per phone / email / IP at the edge — brute-forcing a 6-digit code is the most common auth failure in this app category.

### 3.2 Proving community-center affiliation — a data model, not a login

This is **not** a second authentication system. It is membership data:

```
community_centers (id, name, city, status)
memberships       (user_id, center_id, status, verified_by, verified_at, expires_at)
user_roles        (user_id, role)   -- member | center_admin | vendor | ops
```

- `center_admin` users are scoped by RLS: *"a center_admin may only read memberships where center_id = their own center."*
- Flow: user selects centre → OTP proves ownership of email/phone → `center_admin` approves → `memberships.status = 'verified'`.
- Match profiling is then gated by **policy**, not app logic: profiles are visible only where an active membership exists in a shared centre. Enforced in RLS so a compromised client cannot leak the pool.
- Keep roles in a **table**, not only in JWT claims — auditability of who granted what, and claim-based roles require a token refresh to revoke.

---

## 4. Scheduling engine

This is where naive implementations fail. The real requirements: recurring availability, buffers, timezones, cancellations, refunds, no-shows, reminders, and concurrency-safe booking under payment.

### 4.1 Model availability, not bookings

```
availability_rules (provider_id, weekday, start_local, end_local, tz, slot_minutes, buffer_minutes)
slots              (id, provider_id, start_at, end_at, state)
bookings           (id, provider_id, member_id, start_at, end_at, status, payment_id)
```

Generate concrete slots ahead of time (nightly `pg_cron`, ~60 days out).

### 4.2 Make double-booking impossible at the database level

```sql
create extension if not exists btree_gist;

alter table bookings
  add constraint bookings_no_overlap
  exclude using gist (
    provider_id with =,
    tstzrange(start_at, end_at) with &&
  ) where (status in ('confirmed', 'pending'));
```

Two users racing for the 10:00 slot cannot both win, regardless of client behaviour. This single constraint eliminates an entire class of support tickets and refund disputes.

### 4.3 Pay-first requires a hold, not a booking

1. User selects slot → create hold (`expires_at = now() + 10 min`), or a `pending` booking with `expires_at`.
2. Create payment intent → user pays.
3. Signed webhook `payment.succeeded` → flip hold to `confirmed` **in one transaction**.
4. `pg_cron` releases expired holds every minute.

**Never confirm a booking from the client's "payment succeeded" callback.** Only from the signed server webhook, processed **idempotently** (`provider_event_id` unique constraint).

### 4.4 Timezones

- All timestamps are `timestamptz`.
- Store `provider.tz`; render in device timezone.
- The single most common bug in this category: a provider in Kolkata and a user in Dubai seeing different slot grids. Write a test for this on day one.

### 4.5 Reminders

`pg_cron` sweeps confirmed bookings for "starts in 24h / 1h" → push + email. Track `reminder_sent_at` so the sweep is idempotent across restarts.

### 4.6 Calendar sync

Ship an **ICS feed URL** per user first (`/calendar.ics?token=…`). Works with Google, Apple and Outlook for zero integration cost. Build true Google Calendar two-way sync only if users ask.

---

## 5. Voice calls

"In-app VoIP" and "PSTN to a mobile number" are different products:

| | In-app VoIP | PSTN (real phone numbers) |
|---|---|---|
| Mechanism | Both parties in-app, WebRTC | App dials a mobile; their phone rings |
| Provider | **LiveKit** (self-hostable) or Agora | **Twilio** Programmable Voice |
| Cost | per participant-minute | per minute + number rental |
| Compliance | modest | **heavy** — number provisioning, DLT/TRAI in India, recording consent |

**Recommendation: VoIP only, in Phase 5.** It fully covers the "consultation call" use case at far lower cost and with no regulatory surface. Add PSTN only when a real user requires it — and when you do, **always use Twilio masked/proxy numbers** so matched users never learn each other's real number. In a matchmaking-adjacent product that is a safety requirement.

**Architecture:** LiveKit Cloud (or self-hosted on a small VM) + an Edge Function that mints a short-lived access token scoped to a single room. Room name `booking:{booking_id}`, max 2 participants, auto-close at `end_at + 5 min`. Never ship the LiveKit API secret in the app.

**Always provide a fallback.** WebRTC fails on poor or corporate networks. A "call failed? dial this number / send a voice note" path prevents 1-star reviews.

---

## 6. Chat

| Approach | Build time | Verdict |
|---|---|---|
| Managed SDK (Stream Chat / Sendbird / TalkJS) | ~1–2 weeks | Read receipts, typing, threads, media, moderation, offline queue, push — all solved. Roughly $100–400/month at this scale |
| Supabase Realtime + own `messages` table | ~4–8 weeks | Adequate for a demo and low-concurrency text; will be rebuilt later |
| Fully custom WebSocket service | 4–6 months | Never |

**Plan: Supabase Realtime for Phases 1–2, with a schema designed for migration.**

- Keep `messages` as the **canonical source of truth** in Postgres. A vendor becomes transport + fan-out, not the system of record. That makes swapping providers a weekend rather than a rewrite.
- One conversation **per booking**, not a global inbox. Simpler to build and a better fit: chat exists *around an appointment*.
- Push fan-out via Edge Function on insert.
- **Moderation is not optional** in a matching product. Even in Phase 1: server-side filter list, user block/report, admin visibility.

**Switch to a managed SDK when any trigger fires:** >~200 concurrent chat users, moderation dashboards required, or repeated complaints about missed messages on flaky networks.

---

## 7. Match profiling

Two hard rules:

1. **Never let the client query the candidate pool.** A direct `select * from profiles` is a PII scrape waiting to happen. Matching runs in a Postgres or Edge Function returning *ranked, limited* results containing only fields the profile permits.
2. **Consent and deletion are features.** Store `profile_visibility` and `consent_at`; support hard deletion (GDPR, India DPDP Act 2023). If any ranking is automated, provide an explanation path and human appeal — "why wasn't I matched" is guaranteed support traffic.

```
profiles      (user_id, structured attributes, visibility, consent_at)
preferences   (user_id, age_range, location, dealbreakers…)
match_results (viewer_id, subject_id, score, reasons jsonb, computed_at)
```

**Deterministic, rule-based scoring first, explainable.** Resist ML until there are thousands of outcomes — otherwise you optimise against noise and cannot explain a rejection.

---

## 8. Payments

### 8.1 Rails

- **India-first → Razorpay** (UPI, cards, netbanking, subscriptions, RBI-compliant).
- **Global → Stripe.**
- Abstract behind one interface (`createIntent`, `refund`, `verifyWebhook`) so the provider is configuration, not a refactor.

### 8.2 The App Store landmine

Apple Guideline 3.1.1 requires IAP (15–30% cut) for digital goods consumed in-app. Guideline 3.1.3(e) permits external payment for **real-world services** performed outside the app. This product sits on the line:

| Feature | Likely classification | Rail |
|---|---|---|
| Paid consultation call with a person | Real-world service → external OK | Razorpay / Stripe |
| Event or workshop ticket (physical event) | Real-world service → external OK | Razorpay / Stripe |
| Match-profiling fee | **Ambiguous** — if it unlocks in-app digital content, Apple may deem it IAP | Needs early review |
| Ad-free / premium features | Digital → **IAP required** | RevenueCat |

**Mitigation:** build an **entitlement layer** (`entitlements(user_id, key, source, expires_at)`) that is payment-rail agnostic, and put rail choice behind a remote feature flag. If App Review rejects the Stripe flow, flip a flag and ship RevenueCat without a refactor. Budget 2–4 weeks for review cycles, not 2–4 days.

### 8.3 Non-negotiables

- Idempotent webhook handler with signature verification.
- Append-only `transactions` ledger; refunds as **separate rows**, never mutated amounts.
- `payment_events` table storing raw provider payloads for forensics.

---

## 9. Events, vendors, compass

- **Events:** same slot machinery but **capacity-based**, not exclusive — `event_occurrences(capacity, booked_count)`, `tickets`. Do **not** reuse the booking exclusion constraint; use `select … for update` on the counter.
- **Vendors:** `vendors(id, name, category, center_id, status, featured_until)`. Also the future advertising inventory (§12).
- **Compass:** `expo-sensors` magnetometer + `expo-location` heading; bearing maths is ~30 lines. High perceived value, low cost — schedule last. Delight, not foundation.

---

## 10. Design system

"Clean, simple, appealing" is won in **tokens**, not components.

```
spacing: 4pt scale (4, 8, 12, 16, 24, 32, 48)
radius:  6 / 12 / 20 / full
type:    maximum 5 sizes, with line-heights
colour:  semantic only — bg, surface, border, text, muted, accent, danger, success
```

Rules that pay off for years:

- **Semantic colour names** — dark mode and re-branding become one file.
- **Minimum 44pt touch targets.**
- **No hardcoded hex in screens.**
- Build ~10 primitives before any feature screen: `Button`, `Input`, `Card`, `Sheet`, `Badge`, `Avatar`, `ListRow`, `EmptyState`, `Skeleton`, `Toast`. Every screen afterwards is assembly.

Use Reanimated + Gesture Handler sparingly (sheet drag, list press feedback) and Lottie for at most one onboarding animation. Restraint reads as premium; gratuitous motion reads as amateur.

---

## 11. Deployment, environments, scale, maintenance

### 11.1 Environments — exactly three

| Env | Backend | App channel |
|---|---|---|
| local | Supabase CLI local stack | Expo dev |
| staging | Supabase branch DB / separate project | EAS internal distribution + TestFlight internal |
| prod | Supabase Pro | Play internal → staged rollout; App Store phased release |

### 11.2 Never click-ops the schema

All DDL lives in `supabase/migrations/*.sql`, applied by CI on merge to `main`. This single habit separates a maintainable app from one nobody dares change in year two.

### 11.3 Pipeline (GitHub Actions)

1. **PR** → lint, `tsc --noEmit`, unit tests, migration diff check.
2. **Merge to `main`** → apply migrations to staging → EAS build to internal testers.
3. **Tag `v*`** → EAS build + submit to stores, manual approval gate.

### 11.4 Scale reality

At 1,000 users, Supabase Pro + Edge Functions + LiveKit Cloud will not struggle. Real ceilings arrive at DB connections (use the pooler), Edge Function invocation limits, and LiveKit concurrent minutes. The first genuine strain will be **push fan-out** and **LiveKit minutes**, not the database.

Add indexes from day one: `bookings(provider_id, start_at)`, `messages(conversation_id, created_at)`. Do not pre-optimise beyond that.

### 11.5 Two maintenance mechanisms to install early

- **`app_config` table + minimum-supported-version check on launch.** Enables force-updating clients stuck on a broken API contract. Without it you support every version forever.
- **Remote feature flags** (PostHog or the same table). Ship dark, enable per cohort, kill switches for anything touching money.

### 11.6 Ops hygiene

- `docs/` runbooks: refund a booking, verify a centre, rotate a key.
- `docs/adr/` — architecture decision records with dates and rationale.
- Sentry alerts to phone.
- **Restore-test backups quarterly.** An untested backup is not a backup.

### 11.7 Rough monthly cost at 1,000 users

| Item | Cost |
|---|---|
| Supabase Pro | ~$25 |
| EAS | ~$0–99 |
| LiveKit | ~$50–150 |
| SMS / OTP | ~$10–30 |
| Sentry / PostHog | free–$50 |
| Vercel | $0–20 |
| Apple Developer | $99/year |
| Google Play | $25 once |

**Total: roughly $150–400/month**, plus ~15% transaction fees on payments.

---

## 12. Advertising (future, optional)

Two things cost nothing today and prevent a refactor later:

1. Keep `vendors.featured_until` plus an `impressions` / `clicks` event design in place. **Vendor promotion is the best ad product here** — native, relevant, no SDK required.
2. Reserve exactly **one** ad slot in the UI (e.g. below the events list). Never more.

When integrating: AdMob for reach, or direct-sold vendor placements at higher CPM.

**Keep ads out of chat and out of the booking flow.** Never monetise the moment a user is trying to pay.

---

## 13. Roadmap

| Phase | Duration | Deliverable | Exit criteria |
|---|---|---|---|
| **0 — Shell** | 1–2 wks | Monorepo, Expo app, design tokens, ~10 primitives, navigation, mock data only | Demo runs offline, never breaks, looks finished |
| **1 — Identity + Community** | 3–4 wks | Auth (email OTP + magic link), profile, centre membership, `center_admin` approval, admin dashboard v1 | A real centre can verify a real member |
| **2 — Events + Vendors** | 3–4 wks | Calendar UI, event detail, tickets (free first), vendor directory, ICS export | TestFlight / Play internal with ~20 real users |
| **3 — Bookings + Payments** | 5–6 wks | Availability, slots, holds, Razorpay/Stripe, confirmations, refunds, reminders | First real paid booking, end to end |
| **4 — Chat** | 2–3 wks | Conversation per booking, realtime, push, block/report | Replaces off-app WhatsApp coordination |
| **5 — VoIP** | 2–3 wks | LiveKit room per booking, token minting, call UI, fallback | A real consultation happens in-app |
| **6 — Match profiling** | 3–4 wks | Consent, preferences, server-side ranking, gated visibility | Reviewed by someone focused on privacy |
| **7 — Polish / Scale** | ongoing | Ads, PSTN, moderation tooling, self-host evaluation | — |

**Realistic estimate:** ~6–9 months solo to a solid v1; ~3–4 months with two developers. **Phases 0–2 produce a showable demo in 6–8 weeks.**

---

## 14. Risks

1. **Scope, not scale.** Five modules is the risk. If the demo date is fixed, cut Phases 4–6 rather than building everything thinly.
2. **SMS lead time.** DLT registration in India is 2–4 weeks of waiting, startable today at no cost.
3. **App Review on payments.** The IAP question can cost 2–4 weeks and 15–30% margin. Resolve before building paid flows.
4. **Two-sided supply.** Bookings and events need providers/centres publishing availability. Seed 2–3 centres manually before launch or the app looks empty.
5. **Chat expectations.** Users benchmark against WhatsApp. Matching that for free is impossible; a booking-scoped chat (not a general messenger) is the honest positioning.
6. **Privacy exposure in match profiling** is the highest-liability surface. RLS, server-side matching and deletion are not optional.

---

## 15. Open decisions required before build

1. **Primary market and currency** — India-only, or India + diaspora? Decides Razorpay vs Stripe, SMS provider, DLT, DPDP vs GDPR posture. (The +0530 timezone suggests India — confirm.)
2. **Are calls in-app only, or must they ring a real mobile number?** Roughly 10× difference in cost and compliance burden.
3. **Is the demo date fixed, and what is it?** Determines which phases are in scope.
4. **Solo or team?** Determines whether the monorepo and admin dashboard fit in Phase 1 or must slip.
5. **Is match profiling algorithmic matching, or a curated directory a centre recommends from?** The latter is roughly 10× cheaper and often what users actually want.
6. **Who operates the community centres** — staff who will log into an admin dashboard, or are you the sole operator for now?

---

## 16. Proposed repository layout

```
mmc/
  apps/
    mobile/          # Expo app (iOS + Android)
    admin/           # Next.js ops & centre dashboard
  packages/
    ui/              # design tokens + shared primitives
    types/           # generated DB types + domain types
    config/          # shared tsconfig, eslint, tailwind preset
  supabase/
    migrations/      # all DDL, CI-applied
    functions/       # Edge Functions (webhooks, tokens, SMS, matching)
  docs/
    adr/             # architecture decision records
    runbooks/        # operational procedures
```

Rationale: shared generated DB types across mobile, admin and Edge Functions; one PR per feature; atomic schema-and-client changes. Turborepo provides task caching without Nx's overhead.
