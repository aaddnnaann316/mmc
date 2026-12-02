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
