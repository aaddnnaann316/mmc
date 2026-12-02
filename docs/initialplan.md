# MMC App — Architecture & Delivery Plan

**Status:** Revision 2 — scoped to Phase 0 (PoC)
**Last updated:** 2026-12-02
**Repo:** `github.com/aaddnnaann316/mmc`
**Branch:** `v1`
**Market:** United States only
**Effort model:** solo developer
**Target scale:** 1,000+ users, ≤50 community centres at launch

> Revision history is tracked in `docs/context-log.md`. This document states the
> current position; the log records how and why we got here.

---

## 1. Immutable constraints

These are non-negotiable. They are enforced in schema, storage policy and CI —
not by good intentions.

| # | Constraint | Enforcement |
|---|---|---|
| **C1** | **No document storage.** No immigration papers, passports, visas, IDs or personal documents in any bucket or table | Storage allows exactly one path: `avatars/{user_id}/*`. No `documents` table. No upload UI outside avatars. Bucket policy denies by default |
| **C2** | **No money between users. Ever.** | No schema path from `payments` to a `user` as recipient. Provider payouts target connected **centre** accounts only. Any PR introducing a user-to-user transfer primitive is rejected on sight |
| **C3** | **Two-step vetting.** Email verification = limited access. Centre vouch = primary access. Matrimony features require a vouch | RLS policy on matrimony tables: `exists (select 1 from memberships where user_id = auth.uid() and status = 'vouched')`. Unvouched users receive 0 rows, never a hidden button |
| **C4** | **Identity verification is vendor-held.** We receive a pass/fail flag and a reference ID; the documents never enter our systems | Stripe Identity / Persona. Store `kyc_status`, `kyc_reference`, `kyc_verified_at` only |
| **C5** | **No facial recognition, no voiceprints, no biometric templates** | BIPA exposure. Liveness checks are vendor-side only |
| **C6** | **Never claim end-to-end encryption** for calls or messages | WebRTC is encrypted in transit; an SFU can see media. Marketing copy says "encrypted in transit" |

**Reasoning for C1–C6 is in `docs/context-log.md`.** The short version: the dominant
failure mode for a matrimonial platform is fraud — romance scams and
marriage-for-immigration — and the dominant secondary risk is becoming a custodian of
data that is catastrophic if leaked. Both are designed out rather than mitigated.

---

## 2. Executive summary

The product is five capabilities behind one icon:

1. Identity — email verification plus community-centre vetting
2. Connection — structured expressions of interest, centre-notified
3. Commerce — paid consultations and introductions
4. Directory — curated recommendations, events, vendors
5. Calling — in-app VoIP consultations

**Scale is not the risk. Feature surface is.** At 1,000 users a single Postgres
instance is comfortable; the danger is building five modules to 60%.

**Strategy: ship one wedge, then earn each module.**

- Phase 0 is a **UI demo with no backend**: screens and navigation only.
- The wedge is **identity + centre onboarding + events/directory**.
- Commerce, calling and messaging follow only once the wedge is proved.

At ≤50 centres, onboarding is a **concierge operation**, not a scale problem. Every
centre can be hand-held. That is an advantage.

---

## 3. Stack

| Layer | Choice | Rationale |
|---|---|---|
| Mobile | **React Native + Expo (TypeScript)**, EAS Build/Submit/Update | iOS builds require macOS; EAS builds in the cloud, removing the blocker on a Windows workstation. OTA allows JS fixes without store review |
| Styling | **NativeWind + design tokens + `@rn-primitives`** | One Tailwind vocabulary across mobile and admin; tokens make dark mode and re-theming nearly free |
| Database | **Postgres via Supabase** | Bookings, memberships and payments are relational. Exclusion constraints make double-booking impossible; RLS enforces tenant isolation |
| Auth | **Supabase Auth** | Email magic link and OTP out of the box; JWT refresh handled; RLS is the security model |
| Business logic | **Supabase Edge Functions** (Deno/TS) | Payment webhooks, call tokens, SMS dispatch. Secrets never reach the device |
| Admin | **Next.js on Vercel** at `admin.<domain>` | One app, role-scoped views. Never bundled into the mobile app |
| Calling | **LiveKit Cloud** (WebRTC), self-host later | Same category as Webex/Zoom. Open source, so self-hosting is a real exit ramp |
| Payments | **Stripe** + Stripe Connect for centres | US-only. Connect forces centre KYC, which is an extra identity signal |
| Identity check | **Stripe Identity or Persona** | Vendor holds the documents; C4 |
| Push | **Expo Notifications** | One API for APNs and FCM |
| Observability | **Sentry + PostHog** | Crashes and product analytics; free tiers suffice |
| CI/CD | **GitHub Actions + EAS + `supabase db push`** | GitHub and SSH already configured |
| Repo | **pnpm monorepo + Turborepo** | Shared generated DB types across app, admin and edge functions |

**Rejected:** Firebase (NoSQL fights the domain), custom auth, custom chat or media
stack, microservices, Kubernetes, Nx, generic RBAC engines.

---

## 4. Identity and vetting

### 4.1 Two access tiers

| Tier | How you get it | What you can do |
|---|---|---|
| **Limited** | Email magic link verified | Own profile, browse public events and vendor directory, see that a centre exists |
| **Primary** | A centre vouches for you | See member profiles, express interest, book consultations, appear in the matrimony directory |

**Matrimony features require primary access.** No exceptions, enforced in RLS.

### 4.2 Why two independent signals

An email address costs nothing to create fifty of. A centre vouch is a social act
that is expensive to fake, because it puts the centre's own standing behind the
member. Vendor ID verification is the cheap, objective signal. **Requiring both** is
what makes "vetted" defensible.

Do not claim "no scammers". Claim: *"Every member is identity-verified and vouched
for by a community centre."* The first is a lawsuit waiting for its first incident;
the second is true and auditable.

### 4.3 Roles

```
user_roles: platform_admin | platform_ops | center_admin | member | vendor
```

Store roles in **`app_metadata`**, never `user_metadata` — the latter is
user-editable, so trusting it is a privilege-escalation bug.

### 4.4 Anti-fraud operations

Cheap measures that matter more than any single control:

- **Progressive trust** — new accounts get a low monthly introduction allowance, raised by tenure
- **Duplicate detection** — device and payment fingerprint, not just email
- **No contact without mutual consent** (§6) — a scammer must convince a *centre*, not just a stranger
- **Human review queue** — at ≤50 centres every report reaches a human within 24h
- **Law-enforcement request policy written before launch**, not after the first subpoena
- **Retention policy per data type**, with deletion that actually deletes

---

## 5. Community centres

### 5.1 Model

| Question | Decision |
|---|---|
| Who are they? | A mix — cultural, religious, nonprofit, private |
| Size at launch | ≤50 |
| Do they pay? | No subscription. Revenue via take rate, later |
| Do they have member lists? | Usually yes — CSV, spreadsheet, or informal |
| Who verifies members? | The centre, via QR presence, list import, or one-click vouch |

**Centres are free to onboard.** Charging a nonprofit before they have seen value is
the fastest route to losing them. Monetise later through the take rate.

### 5.2 Centre onboarding — target 60 seconds

Never ask a centre to type anything.

```
You create the centre → magic-link email → click → done
      ↓
CSV upload or "email us your list"  →  imported as pre-vouched
```

- No password, no signup form, no dashboard tour.
- **Importing a list *is* the attestation.** The centre is vouching by uploading.
- **No per-member approval queue.** This is the single biggest onboarding killer.

### 5.3 Member onboarding — target 2 minutes

```
Centre displays QR → scan → email → name + basics → vendor ID check
→ centre vouch auto-applied (they are physically at the centre) → verified → in
```

- **The QR scan is the vouch.** Presence at the centre is the attestation.
- Web-first link that hands off to the app — a store download must not gate signup.
- Fallbacks: CSV import (centre-initiated) and one-click vouch (edge cases).

**Out of scope for v1:** per-centre white-labelling. It triples frontend cost.

---

## 6. Connection model — the graduated ladder

Connection without a messaging firehose. This is also the revenue engine.

| Level | What happens | Legal surface |
|---|---|---|
| **0 — No contact** | Profile visible only within a shared centre | Minimal |
| **1 — Expression of interest** | One-tap, structured. *"Interested in an introduction."* **No free text** | Minimal |
| **2 — Mutual acceptance** | Both agree → **centre is notified** | Low |
| **3 — Mediated consultation** | Paid, platform-hosted call or meeting | Moderate |
| **4 — Direct contact** | Contact details released, both consented | Highest |

Levels 1–2 are structured intents with **templated notifications** — not
free-form messages. This is decision D1 and it is what keeps moderation possible.

**Level 3 is the monetisation point.** Paid introductions are an easier sell than
attention, and they align the centre's incentives with the member's.

**Apple Guideline 1.2** applies to any app with user-generated content: filtering,
reporting, blocking and published contact info are mandatory. Structured intents keep
this obligation small. Free text would drag the product into full UGC moderation.

---

## 7. Matchmaking — curated, not computed

A human at the centre recommends. There is no algorithm, no scoring, no ML.

```
recommendations (id, center_id, member_id, recommended_profile_id,
                 note, created_by, created_at)
```

Removed from the design: `match_results`, scoring functions, `reasons jsonb`,
explainability machinery, "why wasn't I matched" support load, and the
automated-eligibility legal exposure.

Still required: `profiles.visibility`, `profiles.consent_at`, and RLS gating
visibility to shared-centre membership.

**No photo sharing before mutual consent.** In this category, photo exposure is the
harm members actually fear.

---

## 8. Scheduling

Deferred from Phase 0 but designed now, because retrofitting it is painful.

### 8.1 Model availability, not bookings

```
availability_rules (provider_id, weekday, start_local, end_local, tz, slot_minutes, buffer_minutes)
slots              (id, provider_id, start_at, end_at, state)
bookings           (id, provider_id, member_id, start_at, end_at, status, payment_id)
```

Slots are generated ahead of time (nightly `pg_cron`, ~60 days out).

### 8.2 Make double-booking impossible

```sql
create extension if not exists btree_gist;

alter table bookings
  add constraint bookings_no_overlap
  exclude using gist (
    provider_id with =,
    tstzrange(start_at, end_at) with &&
  ) where (status in ('confirmed', 'pending'));
```

Two users racing for the same slot cannot both win, regardless of client behaviour.

### 8.3 Pay-first requires a hold

1. Reserve the slot (`expires_at = now() + 10 min`)
2. Create the payment intent
3. Signed webhook `payment.succeeded` → confirm, **in one transaction**
4. `pg_cron` releases expired holds every minute

**Never confirm from the client callback.** Only from the signed server webhook,
processed idempotently (`provider_event_id` unique).

### 8.4 Timezones

All timestamps `timestamptz`. Store `provider.tz`. Render in device timezone.
US-specific: **Arizona does not observe DST**; test AZ, HI and AK explicitly.

### 8.5 Reminders and calendar

Idempotent `pg_cron` sweep at 24h and 1h before. Ship an **ICS feed URL** first —
works with Google, Apple and Outlook for zero integration cost.

---

## 9. Calling — LiveKit, VoIP only

Same mechanism as Webex, Zoom and Meet: WebRTC plus an SFU. LiveKit supplies the
engine; we supply the UI.

### 9.1 Four layers

| Layer | Does | Owner |
|---|---|---|
| Signalling | Offer/answer, ICE candidates | LiveKit SDK |
| Media | Encrypted audio, forwarded by SFU | LiveKit |
| NAT traversal | STUN + **TURN** — the relay that saves the 10–20% behind firewalls | LiveKit Cloud (included) |
| Authorisation | Short-lived token: *this user, this room, these 60 minutes* | **Us** |

We own **two things**: the token endpoint (an Edge Function, ~20 lines) and the room
lifecycle (`booking:{id}`, max 2 participants, auto-close 5 minutes after `end_at`).

### 9.2 Decisions

- **VoIP only.** No PSTN at launch. PSTN adds number inventory, STIR/SHAKEN, spam-label reputation, and per-minute billing disputes.
- **Audio first.** Audio survives bad networks far better than video.
- **LiveKit Cloud for v1**, self-hosting documented as an exit ramp (~$20–40/mo VPS at this volume). Never build our own media stack.
- **No E2EE** (see C6). Recording, if enabled, requires all-party consent in CA, FL, IL, MD, MA, MT, NV, NH, PA, WA — announce in-call and log consent.
- **Cost** is per participant-minute; a 30-minute 2-person call bills 60 minutes. Cap call length accordingly.
- **Provider-side dial-in** is the pragmatic middle path if supply resists installing the app: the centre dials into the same room by phone. One server-side function, not an app feature.

---

## 10. Messaging — structured notifications only

Decision D1. There is **no free-text chat in v1** and no global inbox.

Included:

- Templated notifications: *running late*, *reschedule request*, *call ready*
- Booking-scoped, auto-expiring
- Block and report available from day one
- Server-side filtering if any text is ever introduced

Excluded: free-form text threads, media attachments, E2EE, a universal messenger.

**Why:** free-form messaging between strangers drags in harassment, CSAM exposure via
media, subpoena handling, retention obligations and — if centres touch wellness —
Washington's My Health My Data Act, the rare US privacy law with a private right of
action. Structured intents retain the coordination value with a fraction of the
surface.

**Also:** E2EE would be a liability here, not a safeguard. With E2EE we could not act
on abuse reports, run filtering, or respond to legal process — while users would assume
we could. Plain storage with tight access control and a retention clock is easier to
operate and easier to defend.

---

## 11. Payments — parked, with notes

Deferred for a dedicated discussion. What is already known:

- **Stripe**, US-only. Stripe Connect for centres, which forces centre KYC.
- **We set the price** in agreement with the centre, and take a markup. That makes us **merchant of record**: we are liable for delivery, not the centre.
- Consequences to design for: refund policy written before the first booking, chargeback-rate discipline, and **1099-K** reporting at volume.
- Keep the markup modest and transparent (10–20%), shown as a platform fee on the receipt.
- Build an **entitlement layer** (`entitlements(user_id, key, source, expires_at)`) that is payment-rail agnostic, so Apple's rules can be satisfied by flipping a flag rather than a refactor.
- **Apple/Guideline note:** real-world services may be paid externally; digital goods consumed in-app require IAP. Recent US litigation has shifted the external-link position — **verify current status** before architecting around it.

---

## 12. Admin dashboard and RBAC

**One Next.js admin app, role-scoped views.** Not two products. At ≤50 centres, two
codebases is pure overhead.

```
admin.<domain>  (never inside the mobile bundle)
   ├─ platform_admin  → all centres, all members, global funnel
   ├─ platform_ops    → support: read-only plus refunds (later)
   └─ center_admin    → only their own centre's members, vouches, events, vendors
```

Four roles, hard-coded. **No generic permission engine** — a month of work to solve a
problem we do not have.

### 12.1 Tenant scoping lives in the database

Hiding UI is not access control. Every domain table carries `center_id`, and one RLS
pattern covers nearly everything:

```sql
create policy center_scope on memberships
  for all to authenticated
  using (
    exists (select 1 from user_roles
            where user_id = auth.uid() and role = 'platform_admin')
    or center_id = (auth.jwt() -> 'app_metadata' ->> 'center_id')::uuid
  );
```

The client cannot widen it.

### 12.2 Recording registrations and sign-ups

Resist building an event pipeline. **Four timestamps give 90% of the funnel:**

| Column | Stage |
|---|---|
| `users.created_at` | Signed up |
| `users.email_verified_at` | Email verified → limited access |
| `memberships.vouched_at` | Centre-verified → primary access |
| `memberships.first_booking_at` | Activated |

The funnel (`invited → signed up → verified → vouched → active`) is then one query,
per centre and platform-wide. Add an events table only when a question arises that
timestamps cannot answer.

### 12.3 Two non-negotiables

1. **`audit_log`** — `actor_id, action, target_type, target_id, before, after, created_at`. Every vouch, revoke, refund and role change. In a vetting product the log *is* the answer when a member disputes "I was vouched" or a centre disputes "we never approved them". Retrofitting loses all prior history.
2. **Impersonation must be logged.** "View as centre" is the most useful and most dangerous button in the app. Time-limited, banner-visible, and every action recorded as impersonated actor *plus* real actor.

---

## 13. Design system

"Clean, simple, appealing" is won in tokens, not components.

```
spacing: 4pt scale (4, 8, 12, 16, 24, 32, 48)
radius:  6 / 12 / 20 / full
type:    max 5 sizes with line-heights
colour:  semantic only — bg, surface, border, text, muted, accent, danger, success
```

- Semantic colour names so dark mode and re-branding are one file
- Minimum 44pt touch targets
- No hardcoded hex in screens
- Build ~10 primitives before any feature screen: `Button`, `Input`, `Card`, `Sheet`, `Badge`, `Avatar`, `ListRow`, `EmptyState`, `Skeleton`, `Toast`

Reanimated and Gesture Handler used sparingly. One Lottie animation at most.
Restraint reads as premium; gratuitous motion reads as amateur.

---

## 14. Deployment, environments, maintenance

| Env | Backend | App channel |
|---|---|---|
| local | Supabase CLI local stack | Expo dev |
| staging | Supabase branch DB | EAS internal + TestFlight internal |
| prod | Supabase Pro | Play internal → staged rollout; App Store phased release |

**Never click-ops the schema.** All DDL lives in `supabase/migrations/*.sql`, applied
by CI on merge. This is the difference between a maintainable app and one nobody dares
change in year two.

**Pipeline:** PR → lint, `tsc --noEmit`, unit tests, migration diff. Merge to `main` →
apply to staging → EAS internal build. Tag `v*` → store submission with manual approval.

**Install early:**
- `app_config` + **minimum-supported-version check on launch** — without it you support every version forever
- **Remote feature flags** — ship dark, enable per cohort, kill switches on anything touching money

**Hygiene:** runbooks in `docs/runbooks/` (refund, vouch, rotate key), ADRs in
`docs/adr/`, Sentry alerts to phone, and **quarterly restore tests** — an untested
backup is not a backup.

**Indexes from day one:** `bookings(provider_id, start_at)`, `messages(conversation_id, created_at)`.

**Scale reality:** the first things to strain are push fan-out and call minutes, not
the database. Do not pre-optimise further.

**Indicative cost at 1,000 users:** Supabase Pro ~$25, EAS $0–99, LiveKit $50–150,
email/SMS $10–30, Sentry/PostHog free–$50, Vercel $0–20, Apple $99/yr, Google $25
once. **Roughly $150–400/month** plus payment processing.

---

## 15. US go-live checklist

Parked as a workstream, but start the slow items early.

**Business (~2–4 weeks)**
- LLC, EIN, business bank account (required before Stripe)
- Terms of Service, Privacy Policy, Acceptable Use, Refund Policy, Trust & Safety guidelines
- One session with a US lawyer on dating-service statutes and platform liability (~$1–3k)

**Stores**
- Apple Developer Program ($99/yr) — **organisation accounts need a DUNS number** (1–2 weeks)
- Google Play ($25 once)
- **In-app account deletion** — Apple 5.1.1(v), mandatory
- **App Privacy** labels and **Data Safety** form — truthful and audited
- Age rating **18+**
- UGC compliance if members can contact each other (Guideline 1.2)
- Export-compliance declaration (routine)
- Budget **2–4 weeks** of review cycles and at least one rejection

**Privacy**
- CCPA notice at collection and "Do Not Sell/Share" (say it even if untrue of you)
- Breach-notification runbook covering all 50 states
- Retention policy per data type; deletion that actually deletes
- Incident response one-pager; support inbox with a stated response time
- **No SSN, no documents, no biometric templates** in our database

**Not needed at this stage:** SOC 2, HIPAA, full-time counsel.

---

## 16. Phase 0 — the PoC to build now

**Scope: screens and user-flow transitions, with mock data. No backend, no auth, no payments.**

Deliverables:

1. **Design tokens** and ~10 UI primitives
2. **Member app flow** — onboarding QR → details → verification status → home
3. **Events and directory** — calendar, event detail, vendor list
4. **Connection flow** — profile card, express interest, mutual acceptance (mock)
5. **Admin mock** — three screens: platform funnel, centre member list with vouch action, member detail
6. **Consistent transitions** — the point of the demo is how screens move, not just how they look

**Why the admin mock earns its place:** in a demo, *"how does a centre actually run
this?"* is the hardest question to answer, and an operational screen answers it faster
than a polished app screen.

**Acceptance:** the demo runs offline, never breaks, and looks finished on a phone.

---

## 17. Roadmap

| Phase | Duration | Deliverable | Exit criterion |
|---|---|---|---|
| **0 — PoC** | 1–2 wks | Screens, tokens, mock data, admin mock | Demo runs offline and looks finished |
| **1 — Identity + centre onboarding** | 3–4 wks | Magic-link auth, QR member onboarding, CSV import, vouch flow, audit log | One real centre onboards and vouches a real member |
| **2 — Events + directory** | 3–4 wks | Calendar, event detail, vendors, ICS export | ~20 real users on TestFlight/Play internal |
| **3 — Scheduling + payments** | 5–6 wks | Availability, holds, Stripe + Connect, refunds, reminders | First real paid consultation, end to end |
| **4 — Calling** | 2–3 wks | LiveKit room per booking, token minting, audio UI, fallback | First real consultation conducted in-app |
| **5 — Structured notifications** | 1–2 wks | Templated intents, block/report | Replaces off-app coordination |
| **6 — Curated recommendations** | 2–3 wks | Centre-curated lists, consent, visibility gating | Used by a real centre for real introductions |
| **7 — Broadcast, PSTN, polish** | ongoing | Parked items, ads evaluation, self-host review | — |

**Solo estimate:** Phase 0 in 1–2 weeks; a revenue-capable product in roughly 3–4
months; calling at ~5 months. The earlier 6–9 month figure assumed all five modules.

---

## 18. Risks

1. **Scope, not scale.** Five modules is the risk. Cut phases rather than build everything thinly.
2. **Centre onboarding is the product risk.** If centres will not publish events and vouch members, nothing else matters. Prove it with one design partner before building for fifty.
3. **Fraud.** Designed out via C1–C4 and §6, but never eliminated. Marketing must promise process, not outcomes.
4. **App Review on payments** can cost 2–4 weeks and 15–30% margin. Resolve before building paid flows.
5. **Two-sided supply.** Seed 2–3 centres manually before launch or the app looks empty.
6. **Privacy exposure.** Vetting data is the crown jewel. C1–C3 exist for this.
7. **Solo capacity.** Buy every piece of undifferentiated plumbing. Every week spent on auth or payments is a week not spent on the centre experience.

---

## 19. Open questions

1. **Centre oversight** — should a centre see *who* its members are contacting at levels 1–2, or is that private to the member? Sells well to conservative centres, repels members.
2. **No-show policy** — full refund, credit, or centre's discretion? Determines whether a wallet/credit system is needed.
3. **Which onboarding flow to spec fully first** — centre or member? (Recommendation: centre, because member onboarding is worthless if centres do not join.)
4. **Payment discussion** — pricing model, refund policy, take-rate mechanics, 1099-K handling. Parked, needs its own session.
5. **Phase 0 aesthetics** — brand direction, colour, typography. Not yet discussed.

---

## 20. Repository layout

```
mmc/
  apps/
    mobile/          # Expo app (iOS + Android)
    admin/           # Next.js ops and centre dashboard
  packages/
    ui/              # design tokens and shared primitives
    types/           # generated DB types and domain types
    config/          # shared tsconfig, eslint, tailwind preset
  supabase/
    migrations/      # all DDL, CI-applied
    functions/       # Edge Functions (webhooks, tokens, matching)
  docs/
    initialplan.md   # this document
    context-log.md   # dated decision and discussion log
    adr/             # architecture decision records
    runbooks/        # operational procedures
```

Rationale: shared generated DB types across app, admin and Edge Functions; one PR per
feature; atomic schema-and-client changes. Turborepo for task caching without Nx's
overhead.

---

## 21. Parked register

| Item | Why parked | Revisit when |
|---|---|---|
| Payments, markup, take rate | Needs a dedicated deep-dive on merchant-of-record liability, refunds, 1099-K | Before Phase 3 |
| Broadcast / announcements | Nice-to-have; not needed to prove the wedge | After Phase 2 |
| PSTN calling | Cost and compliance disproportionate at this stage | When a centre demands it |
| Go-live legal and store submissions | Only relevant after the PoC | Before Phase 1 ships externally |
| Advertising | Optional revenue | After retention is proven |
| White-label per centre | Triples frontend cost | Only if a paying centre requires it |
