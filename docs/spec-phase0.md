# Phase 0 — Build Specification

**Status:** Built and demo-ready
**Last updated:** 2026-12-12
**Companion docs:** `initialplan.md` (architecture), `context-log.md` (decision trail)

---

## 1. Scope

**In:** 11 screens, mock data, mock auth, offline, Android + iOS.

**Out:** real backend, real auth, payments, calling, free-text messaging, centre-staff
screens, push notifications, real photography.

**Governing rule:** real code with fake data. Only `src/data/` and `src/auth/` are
replaced in Phase 1. Screens do not change.

---

## 2. Locked decisions

| # | Decision | Value |
|---|---|---|
| 1 | Design direction | Quiet Premium — pista pastel + emerald + gold |
| 2 | Palette | ink `#2F3A2E`, primary `#0F5A3C`, surface `#FAFBF4`, pista `#E9F0DA`, border `#DDE5C9`, muted `#6E7A63`, gold line `#D6C083`, gold text `#9A7B2F`, gold wash `#F8F2DE` |
| 3 | Typography | Georgia/serif for headings, labels, chips, dates; system sans for body and buttons |
| 4 | Terminology | **Mosque**, not centre, throughout |
| 5 | Chrome | One frozen header on every tab, one line, identical height |
| 6 | Header right | Hijri date pill → calendar sheet |
| 7 | Header left | Salaam on Home; tab title on Marriage and Events |
| 8 | Header separation | 14px gradient fade. No border, no shadow |
| 9 | Tabs | Icon-only: Ionicons home/calendar + custom two-ring Marriage glyph |
| 10 | Mosque discovery | Search + nearby + code on one screen; "not listed" lead capture |
| 11 | Join | Single action: *Request to join*; mosque always decides |
| 12 | Pending state | Events live; exactly two member cards frosted |
| 13 | Centre model | One home mosque + any away; every mosque vouches separately |
| 14 | Vouch moment | Full-screen gold splash, ~1.8s, skippable |
| 15 | Endorsement | Member *endorses* (signal); mosque *vouches* (authority) |
| 16 | Vendors | Inside Events; mosque-vouched; **never contact members** |
| 17 | Subscription | Pay-once, 30 / 60 / 90 / 180 days |
| 18 | Prayer times | On the mosque card, centre-provided, computed fallback marked "estimated" |
| 19 | Search | Universal across events, vendors, mosques |
| 20 | Events layout | Carousel + mosque filter chips + grouped sections |
| 21 | Card interaction | Tap expands in place; full page remains a separate route |
| 22 | Auth | Mock module issuing a real-shaped JWT with `tier` and `role` |
| 23 | Platform | Mobile only — no web app in Phase 0 |

---

## 3. Design tokens

```
Colour
  ink           #2F3A2E   headings, primary text
  body          #3D4A38
  primary       #0F5A3C   buttons, active tab
  primaryPressed #0B452E
  surface       #FAFBF4   app background
  card          #FFFFFF
  pista         #E9F0DA   soft fills, current prayer
  pistaDeep     #DDE5C9
  border        #DDE5C9   hairlines
  muted         #6E7A63
  goldLine      #D6C083   1px rules, 2px card edge
  goldMid       #C9AE64
  goldText      #9A7B2F   small-caps labels only
  goldWash      #F8F2DE   badges, next prayer, date pill
  locked        #7C8871
  lockedSurface #EDF0E5

Typography
  display   serif 26/30
  title     serif 17/22
  label     serif 9.5/14, uppercase, 0.2em tracking, goldText
  chip      serif 8.5/12, uppercase, 0.14em tracking
  body      sans 13.5/21
  meta      sans 11/16
  button    sans 13/18 semibold

Spacing  4, 8, 12, 16, 24, 32, 48
Radius   6 chip · 12 input · 15 card · 999 pill
Borders  1px hairline. Gold: rules and card edge only, never a fill.
Touch    minimum 44pt
```

**Gold rules.** A stroke, never a fill. One gold element per screen region. Suppressed
entirely in locked states — earning it is the unlock moment.

---

## 4. Navigation and chrome

```
Root stack
  index → gate
  (auth)  welcome → sign-in → check-inbox → confirmed
  (main)  tabs: Home · Marriage · Events
  join-centre
  event/[id]
```

**Sticky header** (`StickyHeader`) — rendered outside the scroll view on every tab:

```
[ salaam or tab title ]              [ 1 Jumādá II 1448 ▾ ]
──────────────────── 14px gradient fade ────────────────────
```

- One line, 15.5pt serif, `minHeight: 40`
- Mosque name is **not** in the header — it lives in the "Your mosque" card
- Date pill opens `HijriCalendar` sheet
- Demo mapping is fixed; real conversion at launch

**Tab bar** — 56pt + bottom inset, icon-only, active tint `primary`.
The inset is added explicitly because Android draws its own navigation bar.

**Screen** — `edges={['top','left','right']}` by default. A bottom inset inside the tab
navigator duplicates the tab bar's own and produces a dead band.

---

## 5. Screens

### 5.1 Welcome
Three panels, swipeable, *Skip* top-right.

1. **Brand** — emblem, "Muslim Mosque Connect", gold rule, tagline. Name drop animates in over ~700ms.
2. **Verified** — every member vouched by a real mosque.
3. **Discreet** — no documents stored; photos by mutual consent.

### 5.2 Sign-in
Email only. Login and signup are the same action. No password field anywhere.
States: idle · invalid · sending · sent · error.

### 5.3 Check your inbox
Masked email, 30s resend countdown, *Use a different email*.

### 5.4 Email confirmed
Transient bubble, 1.2s, then auto-advance. Deliberately not the gold splash — that is
reserved for the mosque's vouch.

### 5.5 Join your mosque
Search (location-biased) · nearby list · centre code sheet · "my mosque is not listed"
lead capture. One primary action: *Request to join*.
Demo codes: `RVR001`, `FRV002`.

### 5.6 Home — pending
Header + status line. Mosque card in muted state. Awaiting-approval card with a live
"requested N hours ago". Two events, fully interactive. Exactly two member cards
frosted behind a gold *Locked* chip. Demo bar at the bottom for vouch/revoke.

### 5.7 Home — unlocked
- **Your mosque** card: name, city, members, verified badge, **next prayer** with
  time-until, five-prayer row (current in pista, next in gold). Tapping the prayer block
  opens the full timings sheet.
- **Today** — up to two events happening today
- **Upcoming** — next three, with an *All events* link
- **Members** — expandable cards with a heart bubble to express interest

### 5.8 Events
- Search field (universal: events, vendors, mosques)
- Carousel of the five nearest events, pattern artwork, date set large in serif
- Filter chips: `All · Riverside · Fairview · Cedar Grove · Hilltop`
- Grouped sections per mosque, distance on the right of each section head
- Vendors list, mosque-vouched, with distance

### 5.9 Event detail
Hero, description, who is involved, RSVP, and four prepared questions (no free text).

### 5.10 Marriage — first run
Full-screen intro, once per install (SecureStore), skippable. Five benefits listed.

### 5.11 Marriage — gate and browse
- Locked state when unverified: *"Verify with your mosque first"*
- Persistent *What this includes* card above the plans
- Four pay-once plans; prototype takes no payment
- After activation: recommendations with curator notes, expandable, each with three
  bubble actions — **heart** (interest), **bookmark** (save), **✕** (not for me).
  Declining hides the card and does **not** notify the mosque.

---

## 6. Component inventory

**Primitives (12)** — Text, Screen, Button, Card, GoldRule, Badge, Avatar, Input,
ListRow, EmptyState, Skeleton, Sheet, Toast.

**App components** — StickyHeader, HijriCalendar, CentreCard, EventCard, EventTile,
MemberRow (+ ActionBubble), SectionHead, TabIcons, GoldSplash.

---

## 7. Data layer

`src/data/index.ts` is the only seam. Screens never import fixtures directly.

- 4 mosques, 10 events (2 today), 7 vendors, 12 members, prayer schedule
- Every event and vendor carries `distanceMiles`
- Dates are relative to `now` so the demo never looks stale
- Hand-written personas with Muslim names; no generated data

**Phase 1 replaces this file's internals with Supabase queries.**

---

## 8. Mock auth

```ts
type Claims = {
  sub: string
  email: string
  role: 'member' | 'vendor'
  tier: 'limited' | 'primary'
  center_id: string | null
  centers: { id: string; role: 'home' | 'away'; status: 'pending' | 'vouched' }[]
  iat: number
  exp: number
}
```

- `signIn(email)` — no network, 500ms simulated latency
- Token in `expo-secure-store`, 1h expiry, revoked on logout
- `tier` drives every gate: `limited` → pending home, `primary` → full home
- Dev toggle in the home footer flips tier to demo vouch/revoke
- `DEMO_FIRST_NAME = 'Adam'` stands in for the profile's display name

---

## 9. Transitions

1. **Vouch** — gold splash: emblem fade, gold hairline draws, centre name, ~1.8s, tap to skip
2. **Event card → detail** — expansion in place, then a separate route for the full page
3. **Card expand** — chevron rotate, details reveal

No shared-element library. Reanimated + Gesture Handler only. Reduce-motion respected.

---

## 10. Accessibility

- 44pt minimum touch targets
- Icon-only tabs carry `accessibilityLabel`
- Locked content is never the only carrier of meaning — every lock has a text label
- Full-screen blur banned as an accessibility failure; frosted cards only, with a chip
- Expandable cards expose `accessibilityState={{ expanded }}`
- Contrast: ink/surface 11.4:1, muted/surface 5.1:1, goldText/surface 4.6:1 — all AA

---

## 11. Acceptance criteria

1. No placeholder text, lorem ipsum or "coming soon"
2. Every tap does something — no dead ends, no blank states
3. Empty, loading and long-name states handled on every list
4. Runs offline, cold start, on real Android and iOS hardware
5. A stranger completes onboarding without guidance
6. Tokens, primitives and screen structure are the ones that ship in Phase 1

---

## 12. Build status

**Done:** all 11 screens, design system, mock auth, mock data, brand assets (icon,
adaptive icon, splash, emblem, 6 pattern tiles), sticky header with Hijri calendar,
prayer card, expandable cards, filter chips, gold splash.

**Verified:** `tsc --noEmit --noUnusedLocals --noUnusedParameters` clean;
`expo export` bundles ~1,700 modules with no errors; tested on device by the founder.

**Known gaps**
- Tile artwork is generated geometry, not photography
- Hijri↔Gregorian mapping is a fixed demo placeholder
- Native splash and app icon cannot be verified in Expo Go — needs a dev build
- Centre-staff screens deferred to Phase 1

---

## 13. Open items

| Item | Blocks | Owner |
|---|---|---|
| Real mosque/event photography | Tile quality | Founder |
| Subscription price points | Marriage gate copy | Founder, with payments session |
| Payments deep-dive | Phase 3 | Both |
| Real Hijri source | Launch accuracy | Phase 1 |
