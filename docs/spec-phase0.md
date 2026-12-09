# Phase 0 — Build Specification

**Status:** Ready to build
**Date:** 2026-12-09
**Companion docs:** `initialplan.md` (architecture), `context-log.md` (decision trail)

---

## 1. Scope

**In:** 11 screens plus 4 sheets, mock data, mock auth, offline, Android + iOS.

**Out:** real backend, real auth, payments, calling, free-text messaging, admin web
app, vendor dashboard, push notifications, centre staff screens.

**One rule that governs everything:** the demo must be *real code with fake data*.
Only `src/data/` and `src/auth/` get replaced in Phase 1. Screens do not.

---

## 2. Locked decisions

| # | Decision | Value |
|---|---|---|
| 1 | Design direction | A — Quiet Premium, pista pastel + gold |
| 2 | Palette | ink `#2F3A2E`, primary `#3E6448`, surface `#FAFBF4`, pista `#E9F0DA`, border `#DDE5C9`, muted `#6E7A63`, gold line `#D6C083`, gold text `#9A7B2F` |
| 3 | Typography | Georgia (serif) for headings, labels, chips; system sans for body and buttons |
| 4 | Centre discovery | search (location-biased) + nearby list + code entry, on one screen |
| 5 | Unlisted centre | "My centre isn't listed" → capture request (B2B lead) |
| 6 | Join action | single action: *Request to join*; centre always decides |
| 7 | Pending state | Home is semi-useful: events live, two member cards frosted |
| 8 | Blur rule | partial only, never full-screen |
| 9 | Centre model | one **home** centre + any **away** centres; every centre requires its own vouch |
| 10 | Centre change | earned, not chosen — promotion prompt after activity |
| 11 | Vouch moment | full-screen gold splash, ~1.8s, skippable |
| 12 | Endorsement | member *endorses* (signal only); centre *vouches* (authority) |
| 13 | Endorse allowance | 3 → 10 → unlimited (graduated), 7-day expiry, silent decline |
| 14 | Vendors | inside Events; vendor is a membership role; **vendor may never contact a member** |
| 15 | Subscription | pay-once, 30 / 60 / 90 / 180 days |
| 16 | Schedule box | centre-provided times, computed fallback marked "estimated" |
| 17 | Search | universal keyword search across events, vendors, centres |
| 18 | Auth | mock module issuing a real-shaped JWT with `tier` and `role` claims |
| 19 | Platform | mobile only — no web app in Phase 0 |

---

## 3. Design tokens

```
Colour
  ink           #2F3A2E   headings, primary text
  primary       #3E6448   buttons only
  surface       #FAFBF4   app background
  card          #FFFFFF
  pista-wash    #E9F0DA   chips, soft fills
  border        #DDE5C9   hairline borders
  muted         #6E7A63   secondary text
  gold-line     #D6C083   1px rules, borders, card edge
  gold-mid      #C9AE64   accents, chip borders
  gold-text     #9A7B2F   small-caps labels only
  gold-wash     #F8F2DE   badge fills
  danger        #8A4B3A
  locked-bg     #EDF0E5   locked surfaces
  locked-text   #7C8871

Typography
  display   Georgia 26/30   greeting
  title     Georgia 17/22   card titles
  label     Georgia 9.5/14  uppercase, 0.2em tracking, gold-text
  body      system 13.5/21
  meta      system 11/16    muted
  chip      Georgia 8.5/12  uppercase, 0.14em tracking

Spacing   4, 8, 12, 16, 24, 32, 48
Radius    6 (chip), 12 (input), 15 (card), 999 (pill)
Borders   1px hairline only. Gold: 1px rules, 2px card top edge only.
Touch     minimum 44pt
```

**Gold rules.** A stroke, never a fill. One gold element per screen region. Never gold
text below 10pt. Gold is suppressed entirely in locked states — earning it is the
unlock moment.

---

## 4. Navigation

```
Root stack
  ├── (auth)
  │     welcome → auth → check-inbox → confirmed
  └── (main)
        tabs: Home · Marriage · Events
        ├── join-centre        (pushed when no centre linked)
        ├── event/[id]
        ├── vendor/[id]        (sheet)
        ├── schedule           (sheet — full day/week)
        └── marriage-plans     (sheet — paywall mock)
```

Tabs are visible only after a centre link exists. Before that, `join-centre` owns the
screen.

---

## 5. Screens

### 5.1 Welcome
Three full-bleed panels, swipeable, *Skip* top-right.

| Panel | Headline | Sub |
|---|---|---|
| 1 | Your community, in one place | Events, workshops and people you already know |
| 2 | Verified, not open | Every member is vouched by a real centre |
| 3 | Discreet by design | No documents, no photo sharing without consent |

No video. Panels are static type on pista with one gold hairline.
*Skip* and *Continue* both land on Auth.

### 5.2 Auth (login = signup)
Single screen. Email only.

```
[welcome back / join]        Georgia title
Email address                input, 44pt
[Continue]                   primary
"We'll email you a link. No password to remember."
```

States: idle · invalid email (inline, on blur) · sending (button spinner, disabled) ·
sent (push to check-inbox) · error (inline, retry).

Validation: email shape only. No password field anywhere.

### 5.3 Check your inbox

```
Check your email               Georgia title
We sent a link to              muted, email bolded
a•••@gmail.com
[Resend in 0:30]               disabled countdown → enabled
[Change email]                 text button
```

Countdown is 30s. Resend resets it. *Change email* pops back to Auth with the value
retained.

### 5.4 Email confirmed
Transient, 1.2s, then auto-advance.

```
✓  Email confirmed              Georgia, gold tick
Next, find your centre
```

Bubble style — small centred card, no full screen. Then push to join-centre.

### 5.5 Join your centre
The screen that resolves the gap in the original flow.

```
Which centre are you part of?
[🔍 Search by name or city]        input
── Near you ──                     section (gold rule)
[ ] Riverside Community Centre
    Jersey City · 412 members · 2.1 mi
[ ] Fairview Cultural Association
    Newark · 208 members · 6.4 mi
── Or ──
[Enter a centre code]              secondary button → sheet with 6-char input
My centre isn't listed             text link → capture sheet
```

States: empty (no location permission) · list · searching (skeleton × 3) · no results
(*"No match. Try a city, or enter a code."*) · selected (row highlights, footer button
appears).

Footer: **[Request to join]** — single action, sticky.

*"My centre isn't listed"* sheet: centre name, city, your email (prefilled), Submit →
toast *"Thanks — we'll reach out."* This is a B2B lead, logged.

### 5.6 Pending home
Semi-useful by design. Events live, members frosted.

```
Riverside Community Centre          label, gold
Good evening, Anjali                display
Request sent · usually answered within a day     meta

[Awaiting approval              Change]
[Requested 2 hours ago]

── Happening this week ──
[event card × 2 — fully interactive, RSVP enabled]

── Members ──
[member card × 2 — frosted, gold "Locked" chip]
Unlocks when Riverside approves you     italic, centred
```

Rules:
- Events are **fully functional** — tap, detail, RSVP. This is the retention hook during the wait.
- Exactly **two** member cards, blurred at 4.5px, 55% opacity, non-interactive.
- No gold anywhere except the lock chips and the centre label.
- *Change* opens the centre switcher.

### 5.7 Home (unlocked)
Gold appears. This is the payoff screen.

```
Riverside Community Centre          label, gold
Good evening, Anjali                display
Three events this week              meta
────────────────────────────────    gold hairline

[Your centre card — 2px gold top edge]
  Riverside Community Centre
  Jersey City · 412 members
  [Verified]  gold outline badge

── Next 7 days ─────────────────
[event card × 2]
[View all events]        primary
[Find a centre near me]  gold outline

── Today at Riverside ──
Fajr 5:42 · Dhuhr 12:15 · Asr 3:30     tappable → schedule sheet

tabs: Home · Marriage · Events
```

### 5.8 Events
```
Events                              title
[🔍 Search events, vendors, centres]   universal

── This week ──
[event card]
  Sat · 6:30 PM    chip
  Winter Recital & Tea
  12 seats left · Main hall
  Catering by Spice Route     vendor chip

── Vendors ──
[vendor row × 2]
```

Universal search covers **events, vendors and centres** in one query. Results grouped
by type. Empty state: *"Nothing matched 'x'. Try a different word."*

### 5.9 Event detail
```
[hero]
Sat 14 Dec · 6:30 PM · Main hall        label, gold
Winter Recital & Tea                    display
Riverside Community Centre              meta

Join members for a recital followed by tea.
Seating limited to forty guests.        body

── Who's involved ──
Spice Route — catering                   vendor row → sheet

[RSVP]                                  primary
[Ask about this event]                  gold outline → template sheet
```

Template sheet (no free text):
- Where and when is this event?
- How do I get there?
- Tell me about the speaker/workshop
- Is it suitable for children?

Each sends a structured notification to the centre. Confirmation: *"Sent to Riverside."*

### 5.10 Marriage — gate
```
[soft pista panel]

Marriage                               display
Serious introductions, within your community.
Verified members only.

── Choose access ──
30 days    $x
60 days    $x
90 days    $x
180 days   $x

[Continue]                             primary
Payment handled by the App Store.      meta
```

Before vouch: disabled, with *"Verify with your centre first."*
Phase 0: tapping any plan shows a mock success sheet — **no real payment**.

### 5.11 Marriage (unlocked)
```
── Recommended by Riverside ──
[profile card]  name, age, centre, 1-line note from curator
[Express interest]                      primary
```

If no interest yet: *"Riverside will suggest introductions once they know you better."*
No swiping, no grid, no gamification.

---

## 6. Sheets

| Sheet | Trigger | Contents |
|---|---|---|
| Centre switcher | centre card tap / "Change" | home centre pinned, away centres with vouch status |
| Schedule | "Today at Riverside" tap | today / week toggle, entries with labels |
| Vendor detail | vendor chip or search result | name, category, events served |
| Templates | "Ask about this event" | 4 pre-written messages |

---

## 7. Mock auth

```ts
type Claims = {
  sub: string            // user id
  email: string
  role: 'member' | 'vendor'
  tier: 'limited' | 'primary'   // limited = no vouch
  center_id: string | null
  centers: { id: string; role: 'home' | 'away'; status: 'vouched' | 'pending' }[]
  iat: number
  exp: number
}
```

- `signIn(email)` — no network, 400ms simulated latency, returns a signed-looking token
- Stored in `expo-secure-store`
- `tier` drives every gate. `limited` → pending home. `primary` → full home.
- **Dev toggle** in the profile header: flip `tier` to demo verified/unverified live. This replaces centre-staff screens in the PoC.

Access token 1h, refresh 30 days, revoked on logout. New device always requires a
fresh email link.

---

## 8. Transitions — three, perfected

1. **Scan → verified.** Email-confirmed bubble → gold splash → unlocked home
2. **Event card → detail.** Card expands into the page, hero scales
3. **Endorse / express interest → mutual.** Quiet confirmation, gold hairline draws, no confetti

Everything else uses platform defaults. Reanimated + Gesture Handler. No shared-element
library.

**Gold splash spec:** full screen, `#FAFBF4`, centre name in Georgia 22, gold hairline
drawing left-to-right over 400ms, *"Riverside has approved you"* in muted small caps,
hold 600ms, dissolve 400ms. Tap anywhere to skip. Respect reduce-motion.

---

## 9. Accessibility

- 44pt minimum touch targets
- Contrast: ink on surface 11.4:1, muted on surface 5.1:1, gold-text on surface 4.6:1 — all pass AA
- Locked content is never the only carrier of meaning; every lock has a text label
- Full-screen blur is banned as an accessibility failure
- Reduce-motion honoured for the three signature transitions

---

## 10. Acceptance criteria

1. No placeholder text, lorem ipsum, or "coming soon" anywhere
2. Every tap does something — no dead ends, no blank states
3. Empty, loading and long-name states handled on every list
4. Runs offline (airplane mode), cold start, on real Android and iOS hardware
5. A stranger completes onboarding without guidance
6. Tokens, primitives and screen structure are the ones that ship in Phase 1

---

## 11. Demo script — five minutes

| Time | Screen | Say |
|---|---|---|
| 0:00 | Welcome | "Every member here is vouched by a real centre. That's the whole product." |
| 0:30 | Auth | "Email only. No passwords." |
| 0:50 | Join centre | "They scan the centre's QR, or find it by name." |
| 1:20 | Pending home | "They can browse events immediately — but members are locked. Nothing wasted." |
| 1:50 | *(dev toggle)* | "Riverside approves them." |
| 2:00 | Gold splash → Home | "Access is earned. Gold only appears once you're in." |
| 2:30 | Events + search | "Universal search — events, vendors, centres in one box." |
| 3:00 | Event detail | "No free-text messaging. Four structured questions, so there's nothing to moderate." |
| 3:40 | Vendor chip | "Vendors reach the centre, never the member. That's a hard boundary." |
| 4:00 | Marriage gate | "Pay once, 30 to 180 days. No auto-renew, no surprises." |
| 4:40 | Close | "This is a clickable prototype — the backend isn't built yet." |

---

## 12. Build order

| Day | Work |
|---|---|
| 1 | Monorepo, Expo app, expo-router, tokens, Tailwind/NativeWind config |
| 2 | 10 primitives: Button, Input, Card, Sheet, Badge, Avatar, ListRow, EmptyState, Skeleton, Toast |
| 3 | Auth mock, secure store, dev tier toggle |
| 4 | Welcome, Auth, Check inbox, Email confirmed |
| 5 | Join centre + unlisted sheet |
| 6 | Pending home + frosted member cards |
| 7 | Home unlocked + schedule sheet |
| 8 | Events + universal search |
| 9 | Event detail + template sheet + vendor sheet |
| 10 | Marriage gate + plans + mock purchase |
| 11 | Three transitions + gold splash |
| 12 | Polish, accessibility pass, demo rehearsal |

Any slip lands on the marriage screens, not on onboarding.

---

## 13. Open items

| Item | Blocks | Owner |
|---|---|---|
| Product name on screen (MMC expansion) | copy only, placeholder usable | Founder |
| Subscription prices | marriage gate copy | Founder, with payments discussion |
| Vendor categories list | vendor sheet | Phase 2 |
