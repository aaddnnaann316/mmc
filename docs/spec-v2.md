# v2 — Specification (demo build)

**Status:** Built and tested
**Date:** 2026-12-17
**Branch:** `v2`
**Companion docs:** `initialplan.md`, `spec-phase0.md`, `context-log.md`

> **Still a demo.** Mock data, mock auth, no backend, no real money moves. No admin
> personas or staff screens — approvals are status text flipped by a demo control.

---

## 1. Decisions locked in the v2 conversation

| # | Decision |
|---|---|
| 1 | v2 remains a demo build. No backend, no live services |
| 2 | Payment: mock Stripe-style hosted page — Card, Apple Pay, Google Pay, Link |
| 3 | Subscription persists across restarts and shows a days-left countdown |
| 4 | After success → unlocked Marriage tab |
| 5 | Preferences dropped. Curated only — the mosque recommends |
| 6 | The mosque is notified when both parties agree |
| 7 | Prospect features are consent-based |
| 8 | Mosque/centre verification: founder approves manually (shown as "Approved by …") |
| 9 | Vendor can request several mosques — with caps and a decline cooldown |
| 10 | New events: a couple per mosque, within 20 miles; nothing removed |
| 11 | Donations: showcase only. No platform fee, no money through the app |
| 12 | Revenue is the marriage subscription. Pricing still to be crafted |
| 13 | **Intro note: pick from six prepared templates** — no typing |
| 14 | **Profiles visible to everyone; access requires a subscription** |
| 15 | **Subscriber tick** — a small gold mark beside the name (Verified stays the mosque's word) |
| 16 | **Photos unlock on mutual consent**, using three placeholder tiles per profile |
| 17 | **Onboarding entry point** — a link on Welcome/Sign-in: "List your mosque or business" |
| 18 | **Vendors do both A and B** — affiliate with mosques, and express interest in events seeking vendors |
| 19 | **Type = Mosque \| Vendor** in one shared template; sub-categories swap by type |
| 20 | Approvals still flipped by the demo control; admin pages parked |

**Caps (vendor):** 5 open mosque requests · 3 approved mosques · 3 active event
expressions. Declined requests enter a cooldown before they can be re-sent.

**Sub-categories**
- Mosque → Mosque · Islamic centre · Community centre · Other
- Vendor → Catering · Photography · Audio & lighting · Books & gifts · Bakery ·
  Henna & décor · Other

---

## 2. New screens

### 2.1 Checkout

Reached from the plans screen via **Continue**. Deliberately styled like a hosted
checkout, not like the rest of the app.

- Order summary card: plan, duration, price
- Payment method grid: **Card · Apple Pay · Google Pay · Link**
- Card selected → fields expand, **prefilled with a test card**
- Persistent notice: *"Demo — no charge is taken."*
- Any method → ~1.5s loading → **Payment successful** → returns to unlocked Marriage
- On success writes `{ planId, days, startedAt, expiresAt }` to SecureStore

### 2.2 Intro request sheet

From a profile card. Six prepared templates, choose one, send. No typing.
Confirmation: *"Sent to the mosque."*

Six humane templates:

1. We seem to share a lot — I'd welcome an introduction.
2. Our families may share similar values. Would you be open to talking?
3. We have a couple of mutual connections — I'd be glad to be introduced.
4. Assalaamualaikum — I'd value the chance to learn more about you.
5. Your profile resonated with me. I'd like to explore this further.
6. If you're open to it, I'd like to know more about your family and your deen.

### 2.3 My Interests

Tabs: **Sent · Received · Mutual · Shortlist**

- Sent — awaiting reply / accepted / declined
- Received — Accept · Decline
- Mutual — *"Both agreed — the mosque has been notified"*
- Shortlist — saved profiles

### 2.4 Onboarding — shared template

Entry: Welcome and Sign-in carry a quiet link: **"List your mosque or business"**.

- **Type** toggle: Mosque | Vendor → sub-category options swap
- Fields: name · type · sub-category · **ZIP (auto-fills city)** · contact name ·
  role · email · website (optional)
- Submit → status screen

### 2.5 Onboarding status

- *Submitted · Awaiting review* with a summary of what was sent
- Demo control: Approve → **"Approved by Muslim Mosque Connect"** (mosque) or
  **"Approved by Riverside Mosque"** (vendor)

### 2.6 Vendor workspace

Lives on the status screen once a vendor exists.

**A — affiliation**
- List of mosques with a Request action
- Status per mosque: Requested / Approved / Declined
- Caps: 5 open requests, 3 approved mosques; cooldown after a decline

**B — work**
- Events flagged `seekingVendors`, only for mosques that approved the vendor
- **I'm interested** per event; cap 3 active
- Event badges reflect the state

---

## 3. Changed screens

### Marriage

- **Days-left text** — small italic beside the title: `Marriage · 42 days left`.
  At zero the plans screen returns.
- **Verified, unsubscribed** — profiles visible but locked; tap prompts subscription
- **Subscribed** — full profiles; **gold tick** beside subscribed names
- **Photos** — 3 placeholder tiles per profile (pic 1/2/3), locked until both agree
- Plans → Continue → Checkout

### Events

- **Giving** section at the bottom — named causes
- Cause card: cause name, mosque, short blurb, **Support** action
- Tap → popover: *"You are being redirected — this is a demo"*. No actual redirect
- Events flagged `seekingVendors` get a badge

### Welcome / Sign-in

- Quiet link: *"List your mosque or business"*

---

## 4. Data additions

- `subscription` — planId, days, priceLabel, startedAt, expiresAt
- `introRequest` — id, fromId, toId, templateId, state (sent/accepted/declined)
- `shortlist` — member ids
- `photoSlots` — 3 placeholder slots per member, locked until mutual consent
- `vendorRequest` — vendor → mosque, state, cooldown
- `eventInterest` — vendor → event
- `givingCause` — id, title, mosqueId, blurb
- `seekingVendors` on more events
- **New events** — career, school, STEM, marriage, Qur'an, hadith, Zakat; a couple
  per mosque, all within 20 miles. Existing events unchanged.

---

## 5. Build order

| Phase | Work |
|---|---|
| **A** | Subscription store · Checkout screen · plans → checkout · days-left text · return flow |
| **B** | Marriage access states (visible-but-locked, gold tick, photos, intro sheet, My Interests) |
| **C** | Events: new fixtures + Giving section + popover · Welcome/Sign-in onboarding link |
| **D** | Onboarding template + status screen + demo approve |
| **E** | Vendor workspace: affiliate + seeking-vendor events + caps |

---

## 6. Open items

| Item | Notes |
|---|---|
| Subscription prices | Placeholder amounts until the pricing session |
| "Visible but locked" look | Confirm the exact treatment before building Phase B |
| Real Hijri source | Still a fixed demo mapping |
| Photography | Placeholder tiles only |
