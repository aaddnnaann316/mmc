# Context Log

Append-only record of decisions, discussion and findings. This exists so that both
sides stay honest about what was decided, when, and why — and so that context survives
gaps between sessions.

**How to use:** add a new dated entry at the top of the Entries section. Do not rewrite
history — if a decision is reversed, record the reversal as a new decision that
supersedes the old one. `docs/initialplan.md` holds the *current* position; this file
holds the *trail*.

---

## Entries

### 2026-12-17 — Session 4: v2 — payments, introductions, onboarding, giving

**Context.** v2 built on branch `v2` off `main`. Still a demo: mock data, mock auth,
no money, no backend. The conversation started as five ideas and ended as a settled
scope; the build followed in five phases (subscription, marriage flow, events/giving,
onboarding, vendor workspace).

#### Decisions

| ID | Decision | Rationale | Made by |
|---|---|---|---|
| **D46** | **v2 stays a demo build** — no backend, no live services | Founder: "we are not going towards live building until I explicitly tell so" | Founder |
| **D47** | **Checkout: mock hosted page** — Card, Apple Pay, Google Pay, Link. Prefilled test card. "Demo — no charge is taken." | A prop for the demo, not a shipping payment flow | Founder |
| **D48** | **Subscription persists and shows days left**; at zero the plans screen returns; a demo link can expire it | Persistence in SecureStore was the only way the paid state could be seen across restarts | Founder |
| **D49** | **No preferences/filters** — curated only | Preserves the mosque-curated model | Founder |
| **D50** | **Profiles visible; access requires subscription.** Subscriber tick beside the name | Paying buys access, not visibility | Founder |
| **D51** | **Intro requests pick from six prepared templates** — no typing | Keeps free text out of the app (D1) while keeping warmth | Founder, on recommendation |
| **D52** | **My Interests**: Sent · Received · Mutual · Shortlist | Gives requests a home and status | Founder |
| **D53** | **Photos unlock on mutual consent**; three placeholder tiles per profile | Placeholder until real photos exist | Founder |
| **D54** | **Mosque notified when both parties agree** | Matches the trust model — the mosque is the guarantor | Founder |
| **D55** | **One onboarding template; Type = Mosque \| Vendor** swaps sub-category and role lists; ZIP auto-fills a small city table | Founder: "super simple, one of the USP" | Founder |
| **D56** | **Approvals are demo toggles**, not screens. Mosque: "Approved by Muslim Mosque Connect"; vendor: "Approved by Riverside Mosque" | Admin personas/screens parked — the story doesn't need them yet | Founder |
| **D57** | **Vendor workspace does both**: affiliation requests (5 open / 3 approved; 24h cooldown after decline) **and** events seeking vendors (3 active), the latter only for mosques that approved them | Founder chose both; affiliation is the trust gate, event interest is the work | Founder |
| **D58** | **Giving is a showcase** — named causes at the bottom of Events; Support shows a "you are being redirected" popover. No money, no fee | Lowest legal surface; consistent with C2 | Founder |
| **D59** | **Admin pages and personas parked** | Overkill for the demo; revisit before real build | Founder |
| **D60** | **Demo controls move into Home content**; Sign out added there | Pinned footer collided with the system navigation on Android. Simplest fix won | Founder |
| **D61** | **Subscriber tick is Marriage-only, subscribed-only** — not on Home, not on locked preview cards | Tick is a paying-member signal; only payers should see it | Founder |

#### Findings

- **Typed routes regenerate on `expo start`, not on `expo export`.** New routes needed
  an `Href` cast until the next dev start; the cast is harmless afterwards.
- **A pinned footer under a custom tab bar is fragile on Android.** Rather than fight
  insets, moving demo controls into the scrollable page content fixed it structurally.
- **Demo state lives in memory** except what is put in SecureStore (subscription, intro
  seen). Requests, shortlist, submissions and vendor requests reset on reload.
- **Accepting on My Interests doesn't update Marriage unless it refreshes on focus** —
  `useFocusEffect` was needed for photos to unlock on return.
- **Roles and sub-categories must match the onboarding type** — a shared role list was
  wrong for vendors (founder caught it).
- **The tab bar source dive was unnecessary.** Several layers of layout inspection for
  a bug whose answer was "move the controls into the page".

#### Parked / open

| Item | Notes |
|---|---|
| Subscription prices | Still placeholder |
| Real photography | Placeholder tiles |
| Real Hijri source | Fixed demo mapping |
| Admin personas | Parked until closer to real build |
| Persisting demo state | Only subscription and intro-seen persist |

#### Verification

`tsc --noEmit --noUnusedLocals --noUnusedParameters` clean; `expo export --platform
android` bundles 1,715 modules. Tested on device by the founder through all five
phases.

#### Next steps

1. Decide the next slice (Phase 1 backend, or more demo polish).
2. Eventually the payments discussion still owed before anything real.

---

### 2026-12-12 — Session 3: the build, and everything it taught us

**Context.** The Phase 0 app was built and iterated on a real device over several days.
This entry records the decisions that were made *while building* — most of them in
response to something the screen did that the spec had not anticipated.

**What changed.** The spec is now a description of what exists rather than a plan for
what might. Several earlier assumptions were corrected by contact with a phone.

#### Decisions

| ID | Decision | Rationale | Made by |
|---|---|---|---|
| **D27** | **expo-router with routes in `src/app/`** | File-based routing, and typed deep links matter later because QR codes *are* deep links | Builder |
| **D28** | **No NativeWind** — tokens + `StyleSheet` | The design is bespoke serif-and-hairline work; utilities would fight it. Also removes a Babel/Metro dependency from a brand-new RN 0.88 stack | Builder, on recommendation |
| **D29** | **No pnpm / no workspace packages yet** — single app, npm | One app in Phase 0; a monorepo adds resolver fragility for no gain. `src/design/tokens.ts` is shaped so lifting it later is a file move | Builder |
| **D30** | **Primary colour moved to emerald `#0F5A3C`** | The logo is vivid emerald; the muted sage UI read as a different brand next to it | Founder, on rendered comparison |
| **D31** | **"Mosque", not "centre", in all copy** | The product is Muslim Mosque Connect. "Centre" was a placeholder from the generic brief | Founder |
| **D32** | **Logo usage rules** — emblem cropped for the icon, no 3D emblem inside the app, wordmark set in Georgia | The logo is ornate 3D; the UI is flat. At small sizes the emblem turns to mush, so it is reserved for icon and splash | Builder, on recommendation |
| **D33** | **Dividers: no full-width rules; 28px gold accent beside section labels** | Four kinds of line were competing. Removing the rules made the gold feel expensive again | Founder |
| **D34** | **Header final form:** one line, mosque name *not* in it, gradient fade instead of shadow or border | Name belongs in the "Your mosque" card. A border or shadow reads as a wall; a 14px gradient has no edge | Founder |
| **D35** | **Hijri date pill in the header**, opening a month sheet with Gregorian in brackets. Fixed demo mapping | Puts the calendar one tap from every tab. Real conversion source at launch | Founder |
| **D36** | **Prayer times live on the mosque card**, with a "next prayer" headline and a five-chip row | Prayer times are core to this product, not a secondary card. Duplicated section removed | Founder |
| **D37** | **Cards expand in place**; the full page remains a separate route | Tapping to learn more beats navigating to learn anything | Founder |
| **D38** | **Marriage:** intro once per install, persistent "what this includes", three bubble actions including **decline** | The decline action hides the card and does **not** notify the mosque — pressure has no place here | Founder |
| **D39** | **Events:** carousel + mosque filter chips + sections grouped per mosque | "Within 20 miles" alone lost the sense of ownership; grouping plus filters does both | Founder |
| **D40** | **Avatars are soft tints with initials**, not illustrated characters | No asset set exists for generic chat-style avatars, and generating faces for a matrimony app is the wrong instinct. Placeholder until real assets arrive | Builder, on recommendation |
| **D41** | **Event artwork is generated geometry**, six motifs, no photography | No photo library available. On-palette, offline-safe, and swappable by replacing six files | Builder, flagged as a gap |
| **D42** | **Demo persona is "Adam"**; all fixtures use Muslim names | Greeting should never depend on the shape of an email address | Founder |
| **D43** | **`Screen` defaults to `edges={['top','left','right']}`** | A bottom inset inside the tab navigator duplicated the tab bar's own and produced a dead band on every tab | Builder, on bug report |
| **D44** | **Icon-only tabs**, Ionicons home/calendar plus a custom two-ring Marriage glyph | No icon set ships interlocking rings, and a heart reads as a dating app | Founder |
| **D45** | **`.npmrc` with `legacy-peer-deps=true`** | Expo SDK 58 pulls `react-dom@19.3.1` (peer: react ^19.3.1) against a pinned react 19.3.0. Nothing uses react-dom on native, so the conflict is resolved leniently rather than forking Expo's pins | Builder |

#### Findings

- **A stale Metro process is indistinguishable from "you didn't change anything".**
  A server started before the edits kept serving the old bundle. `-c` plus a force-quit
  of Expo Go is the only reliable reset; restarting the app alone is not enough.
- **Expo Go shows its own icon and splash.** Native brand assets cannot be verified
  without a development build. Saying so up front saved a false bug report.
- **Expo Go on iOS requires an Expo CLI login**, separately from the app's own login.
  The error message is explicit but easy to misread as a project problem.
- **Bundling from `@expo/vector-icons` root pulls all 19 icon fonts (~3 MB).**
  Importing `@expo/vector-icons/Ionicons` drops it to one 390 KB font.
- **App icons must carry no alpha channel** — the App Store rejects them. Flatten and
  `removeAlpha()`, and verify, because a PNG can look correct and still be RGBA.
- **An emblem sized for a 1024 icon is wasteful at 132px** — 1.4 MB for a thumbnail.
  Reusing the 512 splash asset saved a megabyte.
- **A hard hairline under a sticky header reads as a wall**, and so does a shadow.
  A short gradient is the only treatment that has no perceptible edge.
- **Test what the OS does, not what the spec says.** The Android navigation bar and the
  iOS home indicator both needed handling that no amount of typechecking would reveal.

#### Parked

| Item | Reason |
|---|---|
| Real photography for tiles | Needs assets from the founder or a licensed library |
| Real Hijri conversion source | Demo mapping is acceptable for the PoC; accuracy matters at launch |
| Centre-staff screens | Deferred to Phase 1; the dev tier toggle stands in for the vouch |
| Payments deep-dive | Still owed its own session before Phase 3 |
| Subscription price points | Tied to the payments session |

#### Open questions

1. Real mosque and event photography — where from?
2. Subscription price points for 30 / 60 / 90 / 180 days.
3. Do mosque staff need a phone view before Phase 1, or is the vouch-by-toggle demo enough?

#### Artifacts produced

- The app: `apps/mobile/` — 11 screens, 12 primitives, 9 app components
- Brand assets: icon, adaptive icon + monochrome, splash, transparent emblem, 6 pattern tiles
- `docs/spec-phase0.md` rewritten to match what was built
- `docs/design/` — seven exploration pages, filed
- `docs/brand/mmc-logo-source.jpg` — original artwork

#### Verification

`tsc --noEmit --noUnusedLocals --noUnusedParameters` clean. `expo export` bundles
~1,700 modules with no errors. Tested on physical Android and iOS hardware by the
founder. Native icon and splash remain unverified — Expo Go cannot show them.

#### Next steps

1. Supply photography, or accept generated tiles for the demo.
2. Commit and push the build.
3. Schedule the payments session.
4. Decide whether Phase 1 starts with identity + mosque onboarding, per the roadmap.

---

### 2026-12-09 — Session 2: Phase 0 flow, design direction, and the vouch model

**Context.** Second working session. Started from "where were we", ended with a
decision-complete Phase 0 specification. Focus shifted from architecture to the actual
user journey, the visual language, and the trust model that the product turns on.

**What changed.** The session produced two artifacts that did not exist before: a design
system (pista + gold) and a screen-by-screen specification. It also hardened the vouch
model into a vocabulary that can be enforced in code.

#### Decisions

| ID | Decision | Rationale | Made by |
|---|---|---|---|
| **D12** | **Design direction A — Quiet Premium, pista pastel + gold** | Serif headings carry the seriousness the category needs. Green warms it without drifting to dating-app territory. Gold as *stroke only* reads as stationery, not decoration | Founder |
| **D13** | **Centre discovery: search + nearby + code on one screen**, plus "my centre isn't listed" | All three routes converge on one join action, so they cost one component. Search alone fails on ambiguous names ("Riverside" exists forty times in the US) | Founder |
| **D14** | **Join = request; the centre always decides** | Consistent with C3. No automatic access by any route | Founder |
| **D15** | **Pending home is semi-useful**: events live and RSVP-able, exactly two member cards frosted, partial blur only | The 24-hour wait is the highest-abandonment moment. Full-screen blur reads as error or paywall and fails contrast checks. Giving users something to do converts a dead wait into a warm-up | Founder, on recommendation |
| **D16** | **One home centre + any away centres; every centre requires its own vouch** | No free pass: trust does not transfer between communities. Promotion to home centre is **earned** (prompted by activity), never self-selected | Founder |
| **D17** | **Gold splash on vouch**, ~1.8s, skippable, no confetti | Gold is suppressed entirely in locked states, so earning it becomes the transition's payload | Founder |
| **D18** | **Vocabulary: members "endorse", centres "vouch"** | Two concepts were being conflated in conversation. Endorsement is evidence; vouch is authority. Fixing the words prevents a policy bug later | Founder, on recommendation |
| **D19** | **Endorse rules:** graduated allowance (3 / 10 / unlimited), 7-day expiry, silent decline, rights lost after 2 rejections or 1 report, blocked users excluded | Fixed caps fail for legitimate social connectors (a graduate inviting their class) while unlimited invites burn sending-domain reputation — which breaks magic-link email for *everyone*. A reputation-based throttle self-corrects | Founder, on recommendation |
| **D20** | **Vendors live inside Events**; a vendor is a **membership with role `vendor`**, vouched by the centre | Reuses the vouch machinery rather than building a parallel entity. No separate tab for a capability nobody has asked for yet | Founder |
| **D21** | **A vendor may never contact a member** — no DMs, no push, no contact details | In a matrimony app, contact lists are the crown jewels. Any vendor able to extract them has a shortcut to the members vetting exists to protect. Also moves vendor marketing compliance onto the platform | Founder |
| **D22** | **Subscription: pay-once, 30/60/90/180 days** | Marriage search is burst activity, not a permanent utility. Auto-renew on that pattern mostly generates refund pressure and adds Apple renewal-compliance surface | Founder |
| **D23** | **Centre schedule times: centre-provided first, computed fallback labelled "estimated"** | Prayer times are not decorative — a subtly wrong time costs the centre's trust in everything else. Generic `kind` labels (prayer/aarti/service) keep it multi-faith | Founder |
| **D24** | **Universal keyword search** across events, vendors and centres | One box, grouped results | Founder |
| **D25** | **Mock auth issuing a real-shaped JWT** with `tier` and `role` claims, stored in secure store | Keeps the demo offline while making every gate real code. Lets the two-tier access model be *demonstrated* rather than described | Founder |
| **D26** | **Mobile only.** No web admin in Phase 0; centre staff screens deferred to Phase 1 | Everything mobile for launch. Web dashboard is a Phase 2 concern (bulk CSV import on a phone will hurt at ~50 centres) | Founder |

#### Findings

- **A blurred screen is an error state, not an invitation.** It reads as "something
  broke" or "pay to unlock", and it fails accessibility. Partial disclosure invites;
  a wall repels. Blur two cards, never the page.
- **The 24-hour approval wait is the abandonment cliff.** Whatever happens during it
  decides retention. Public events at that centre are the cheapest thing to offer.
- **"24hrs" is a promise volunteers may not keep.** Copy must say *"usually replies
  within a day"* and show a live timestamp instead of a deadline.
- **Unlimited invitations damage deliverability, not just inboxes.** A mass-invite that
  gets marked spam burns the sending domain, which breaks magic-link sign-in for every
  user. The throttle exists to protect auth, not to police members.
- **Zero tenure on endorsements enables laundering.** Vouch-today → invite-alt-accounts
  -tomorrow is the standard pattern. Fix: don't gate, **inform** — staff already see the
  endorser's tenure, so a two-day-old vouching member carries visible weight of zero.
- **Vendor access to member contact details is the sharpest edge in the product.**
  A "photographer" who can reach 400 members knows who is marrying whom and when.
- **2FA is the wrong metaphor** for mutual consent. Two-sided consent and two-factor
  authentication are different problems; the words must not merge in the spec.
- **Gold reads expensive only when scarce.** One accent per screen is classy; four is a
  template. Suppressing gold while locked gives the unlock something to say.

#### Parked

| Item | Reason |
|---|---|
| Hardening of endorsement data-retention (30-day deletion) and one-click unsubscribe | Privacy/legal work, not needed for the demo. Explicitly deferred by founder |
| Vendor dashboard, "seeking vendors" shortlists, vendor-proposed events | Phase 2; needs a real supply side |
| Vendor subscription or per-event fees | Second revenue stream; joins the payments discussion |
| Subscription prices | Needs the payments session |
| Video intro on Welcome | Replaced with three static panels: no assets, no captions, no size cost |
| Web admin dashboard | Mobile-only for launch; revisit at ~50 centres |

#### Open questions

1. What does **MMC** stand for? Still a placeholder in all copy.
2. Subscription price points for 30 / 60 / 90 / 180 days.
3. Vendor category taxonomy (Phase 2).

#### Artifacts produced

- `docs/design/design-directions.html` — three-way comparison (A/B/C)
- `docs/design/design-direction-A-green.html` — first green pass
- `docs/design/design-direction-A-pista-gold.html` — approved direction
- `docs/design/mock-pending-home.html` — pending home, recommended vs rejected
- `docs/spec-phase0.md` — full build specification

#### Next steps

1. Answer the MMC naming question (copy only; does not block the scaffold).
2. Scaffold: monorepo, Expo + expo-router, tokens, 10 primitives.
3. Build the 11 screens in the order set out in `spec-phase0.md` §12.
4. Schedule the payments session before Phase 3.

---

### 2026-12-02 — Session 1: discovery, architecture, and scoping to a PoC

**Context.** Greenfield repo `mmc` (a two-line README). One founder, building a
mobile app for Android and iOS, target 1,000+ users. Working session covering stack
selection, deployment strategy, and the product's core tenets. Ended by narrowing
scope drastically to a Phase 0 proof of concept.

**Starting brief.** Cross-platform app with: email/mobile OTP or magic-link
authentication; WhatsApp-style chat; appointment scheduling turning into calendar'd
voice calls (mobile or VoIP) with pay-first; a match-profiling platform gated by
community-centre authentication, also pay-first; and a calendar interface for events,
workshops, timings, compass directions and vendor connections. Clean, simple,
appealing UI for a demo, evolving into a live app. Advertising as an optional future
revenue stream.

**What changed during the session.** Three pieces of information reshaped the plan
more than any technical choice:

1. **Market is US-only.** This invalidated the India-derived assumptions in the first
   draft (DLT registration, MSG91, Razorpay, DPDP Act, TRAI). Replaced with Stripe,
   A2P 10DLC awareness, CCPA/state breach laws, and US App Store economics.
2. **Solo developer.** Five modules is a team project. Scope cut to one wedge.
3. **"Match profiling" means marriage prospects**, not dating, for serious vetted
   subscribers. This raised the legal and fraud stakes substantially and pushed the
   design toward curators, not algorithms.

---

#### Decisions

| ID | Decision | Rationale | Made by |
|---|---|---|---|
| **D1** | **No free-text chat.** Structured, templated notifications only; no global inbox | Free-form messaging between strangers creates harassment, CSAM-via-media, subpoena and retention exposure — and Washington's My Health My Data Act carries a private right of action if centres touch wellness. Structured intents keep the coordination value at a fraction of the surface | Founder, on recommendation |
| **D2** | **US-only stack:** Stripe (not Razorpay), email magic-link as primary auth (not SMS OTP), no biometrics | Removes 10DLC registration, TCPA exposure and DLT workarounds from launch. Email first means no SMS dependency at all for v1 | Founder |
| **D3** | **Calling = LiveKit Cloud, VoIP only.** Audio first. Self-host documented as exit ramp. No E2EE claims | Same mechanism as Webex/Zoom. PSTN adds number inventory, STIR/SHAKEN, spam reputation and per-minute billing disputes | Founder, parked for deeper Q&A |
| **D4** | **Curated matchmaking, no algorithm.** A human at the centre recommends | Deletes scoring, explainability machinery, appeal flows and automated-eligibility legal exposure. Roughly 10× cheaper and closer to how this category actually works | Founder |
| **D5** | **Vetting = email verification (limited access) + centre vouch (primary access).** Matrimony requires a vouch | Two independent signals. Email is free to fake; a centre vouch is socially expensive. Vouch is the expensive signal, ID the objective one | Founder |
| **D6** | **We set consultation price with the centre and take a markup** | Makes us merchant of record — liable for delivery, refunds and chargebacks. Widens liability but captures margin. **Parked for a dedicated deep-dive** | Founder |
| **D7** | **Broadcast/announcements: not v1** | Good to have; does not help prove the wedge | Founder |
| **D8** | **Centres onboard free; revenue via take rate.** ≤50 centres at launch | Charging a nonprofit before value is proven is the fastest route to losing them. At ≤50 centres onboarding is concierge, not scale | Founder |
| **D9** | **Member onboarding = QR → details → verify → in.** Target under 2 minutes | The QR scan at the centre *is* the vouch. No password, no store download gating signup | Founder |
| **D10** | **ID verification via vendor (Stripe Identity / Persona). We never store documents** | Preserves the objective anti-fraud signal while honouring the no-documents constraint. We keep only `kyc_status`, reference and timestamp | Founder |
| **D11** | **Phase 0 = screens and navigation only, no backend** | Demo needs to look finished, not be finished. Mock data means the demo cannot break | Founder |

---

#### Immutable constraints (non-negotiable)

Recorded as **C1–C6** in `docs/initialplan.md` §1, with enforcement mechanisms.

- **C1 — No document storage.** Avatars only. No `documents` table, no upload UI.
- **C2 — No money between users. Ever.** No schema path from payments to a user as recipient.
- **C3 — Two-step vetting.** Limited access on email; primary access on vouch; matrimony requires vouch. Enforced in RLS.
- **C4 — Identity documents are vendor-held.**
- **C5 — No facial recognition or voiceprints** (BIPA).
- **C6 — Never claim end-to-end encryption.**

Founder's framing: *"make these immutable / non-negotiable / no wiggle room."*

---

#### Key findings and reasoning from this session

- **The chat risk is the media and the free text, not messaging itself.** Structured
  intents capture most of the value at a fraction of the exposure. Apple Guideline 1.2
  (UGC: filtering, reporting, blocking, contact info) applies the moment users can
  contact each other; structured intents keep that obligation small.
- **E2EE would be a liability for a small operator**, not a safeguard — it prevents
  acting on abuse reports, running filtering, or responding to legal process, while
  users assume the opposite.
- **In-app and PSTN calling share the same media stack.** "App dials a phone" still
  uses WebRTC on the app side. The incremental cost of PSTN is numbers, compliance and
  billing — not the media pipeline. **TURN is mandatory**; without it ~10–20% of users
  behind symmetric NAT simply cannot connect, and the failure looks random.
- **The real risk in matrimonial platforms is fraud**, specifically romance scams and
  marriage-for-immigration (INA §204(c) territory). Structural defences: never store
  immigration documents, never move money between users, require two independent trust
  signals. Plus progressive trust, device+payment fingerprinting, and a human review
  queue.
- **Marketing discipline matters legally.** "No scammers" is a deceptive-practices
  claim waiting for its first incident. "Every member is ID-verified and vouched for by
  a centre" is true and auditable.
- **Hiding UI is not access control.** Tenant isolation must live in RLS, not in React
  conditionals. Roles belong in `app_metadata`, never `user_metadata` (user-editable).
- **Four timestamps beat an event pipeline** for a signup funnel:
  `created_at`, `email_verified_at`, `vouched_at`, `first_booking_at`.
- **The audit log is non-negotiable in a vetting product.** When a member disputes "I
  was vouched" or a centre disputes "we never approved them", the log *is* the answer.
  Retrofitting loses all prior history.
- **Centre onboarding is the product risk, not the code.** Never ask a centre to type
  anything: magic link, CSV import as attestation, no per-member approval queue. That
  queue is the biggest onboarding killer.
- **A US-only market is materially easier than India** — no DLT, no MSG91 workaround,
  no RBI rules. The one thing to verify before architecting around it is the current
  status of Apple's external-purchase-link rules in the US, which recent litigation
  changed and appeals may change again.

---

#### Parked items

| Item | Reason parked |
|---|---|
| Payments, markup, take rate, refunds, 1099-K | Needs its own session; merchant-of-record liability is subtle |
| Broadcast/announcements | Not needed to prove the wedge |
| PSTN calling | Cost and compliance disproportionate now |
| Go-live legal and store submissions | Only relevant once the PoC exists |
| Advertising | Optional; revisit after retention |
| White-label per centre | Triples frontend cost |
| Calling deep-dive Q&A | Founder indicated novice questions to follow |

---

#### Open questions carried forward

1. Centre oversight — does a centre see who its members contact at levels 1–2?
2. No-show policy — refund, credit, or centre discretion? (Determines whether a wallet is needed.)
3. Which onboarding flow to spec fully first — centre or member? (Recommendation: centre.)
4. Payment model, refund policy and 1099-K handling.
5. Phase 0 brand direction — colour, typography, tone. Not yet discussed.

---

#### Also completed this session

- Git and SSH configured end to end: `gh`-free key setup, remote switched from HTTPS
  to SSH, global commit identity set, first push verified.
- A test commit triggered GitHub error **GH007** ("push would publish a private email
  address"). Root cause: the initial commit was authored with a personal address via
  the GitHub web UI while "block command-line pushes that expose my email" was enabled.
  Resolved by amending the commit to the `users.noreply.github.com` address.
- Branch `v1` created and tracking `origin/v1`.
- `docs/initialplan.md` first drafted, then rewritten as Revision 2 for the US-only,
  solo, Phase-0 scope.

---

#### Suggested next steps

1. Answer questions 1–3 above.
2. Spec the **centre onboarding** flow in detail (60-second target).
3. Begin Phase 0: design tokens, ~10 primitives, then the member and admin mock flows.
4. Schedule the dedicated payments session before Phase 3.

---

### Template for future entries

```
### YYYY-MM-DD — Session N: <topic>

**Context.** <what was going on, who was involved>

**What changed.** <any new information that altered the plan>

#### Decisions
| ID | Decision | Rationale | Made by |

#### Reversals
<if applicable, with the superseding decision ID>

#### Findings
<reasoning worth remembering>

#### Parked
| Item | Reason |

#### Open questions
1. ...

#### Next steps
1. ...
```
