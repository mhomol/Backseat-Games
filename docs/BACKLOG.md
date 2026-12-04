# Backseat Games Backlog

Backlog items are grouped by theme. Priority is directional, not a promise of delivery order.

## Brand And Visual Polish

- Done in v1.1: Travel Bingo category icons (animals, signs, vehicles, businesses, landmarks, scenery) with emoji fallback
- Done in v1.1: Travel Bingo fill-cell layout + animals/signs per-item icons
- Done in v1.1: License Plates landmark scenes (63) + simplified single-frame chrome + SPOTTED stamp
- Done in v1.1: Ambient scenery critters (plane, bird, gopher)
- Done: Per-item Travel Bingo icons for all six categories (150/150 unique PNGs)
- Done: Expand scenery rotation (10 session-hashed backgrounds)
  - Seasonal or route-based sets stay later (no GPS this phase).
- P3: ~~Transparent/cutout critter sprites (current drafts have white canvas)~~ done — edge flood-fill alpha
- P3: ~~Full Recraft-style regeneration of all 63 plate PNGs~~ done — landmark scenes

## Sound And Haptics

- Done in v1.1: Opening jingle + separate Settings toggle
- Done in v1.1: Claim / bingo / invalid / round-start palette
- Done in v1.1: Truck horn for big moments; lighter claim sounds for routine marks
- **P1 bug (fixed-pending-verification in 1.6.0):** Game sounds sometimes don't play on iPhone. Root cause: expo-audio deactivates the iOS session ~100ms after a clip ends (`keepAudioSessionActive` was unset). Device checklist is on the 1.6.0 PR.
- Done in 1.5.1 (live Oct 31, 2026): all-new 20-sound set + road-trip opening jingle
- **Resolved:** old `generate-sounds.mjs` / `generate-theme-sounds.mjs` were replaced in 650525a by `scripts/sounds/make_sounds.py` (`npm run generate:sounds`)
- Done in 1.6.0: round-start.wav and horn-car.wav wired; Settings Sound check row; iOS audio-session reliability fix
- P3: Kid-friendly voice or announcer stings
  - Optional "Bingo!", "Nice spot!", or "Road trip win!" callouts.

## Game Improvements

- Done in v1.1: First-run teaching (host vs join, free join, one-time for-life host unlock)
- Done in v1.1: Claim / bingo stamp / letter-advance micro-animations
- Done: Solo Mode (offline) on host setup for all five games; Hangman Solo uses a local Easy/Medium/Hard list
- Done: Hangman (solo or exactly two phones; wooden hitchhiker drawing with road-dash letter tiles and a Wrong Way sign on a loss; first to 5; Solo uses a local Easy/Medium/Hard word list — no internet needed)
- Done for 1.4: Hangman drawing / aesthetic polish
- Done: Color Catch (Travel Bingo-style 5×5 of vehicle colors, free center)
- Done: License Plates collection progress (lifetime spotted codes on this device)
- Done: Sign Game quality-of-life (invalid stays in the word dialog + invalid sound; skip low STT confidence when reported)
- P3: New game concepts
  - Road-trip scavenger hunt
  - Alphabet categories
  - "Would you rather?" family prompts

## On-Phone Games (ideas, planning)

Planning only - ideas, not commitments, no dates. Decided by Mike, Nov 29, 2026: capture all of these as upcoming possibilities; the puzzle variations are up first. Principle: the looking-outside tracker stays the heart of the app; these are "in-between" games on the phone that still feel like a car game (Hangman is the model). Code work starts in plan mode.

- Up first (idea) 1: **Daily road-trip puzzle**
  - Short word or picture puzzle with car and travel themes
  - Same puzzle for everyone each day; a reason to open the app between trips
- Up first (idea) 2: **Games built from the tracker**
  - A spotted license plate unlocks a trivia card or puzzle about that state
  - A finished bingo row reveals a scratch-off or mini puzzle
- Up first (idea) 3: **Map and state puzzles**
  - Fit state shapes onto a map; guess a state from its outline; order landmarks along a route
  - Work offline; themeable
- **Pre-freeze pick (decided Nov 30, 2026): Guess the State** - from idea 3 (Map and state puzzles). Ships in iOS 1.7 with the Barry theme; submit around Dec 18, 2026. Picked because it's offline, the smallest puzzle to build before the freeze, fits the license-plate theme, and can be themed. Locked by Mike, Nov 30, 2026: Guess the State first; more puzzle options may be added in later iterations.
  — Acceptance criteria:
    — [x] Show a state outline; pick the right state from a few choices
    — [x] Short rounds with a score; works solo and when the phone is passed around
    — [x] Fully offline; outline art bundled for all 50 states
    — [x] Uses the selected theme's look (Classic, holiday and Barry)
    — [x] Opened from the Trivia picker (Play Game > Trivia)
- **Play Game category screen + Puzzles / Trivia pickers (Mike, Nov 30, 2026; Trivia split Dec 4, 2026)** - part of the 1.7 on-phone work. Home > Play Game opens Road Trip games, Puzzles, and Trivia. Arcade is a future category. Puzzles opens Fix the Mural. Trivia opens Guess the State. Join Game is unchanged and goes straight to Road Trip games.
  — Acceptance criteria:
    — [x] Home > Play Game opens the category screen with Road Trip games, Puzzles, and Trivia
    — [x] Road Trip games opens the existing host flow (five game signs), unchanged
    — [x] Puzzles opens the puzzle picker; Fix the Mural is the first entry
    — [x] Trivia opens the trivia picker; Guess the State is the first entry
    — [x] `/puzzles/guess-the-state` still redirects to Trivia
    — [x] Join Game is unchanged and goes straight to Road Trip games (no category screen)
    — [x] The category screen and pickers follow the active theme (Classic, holiday and Barry)
    — [x] Adding a category (e.g. Arcade later) or a puzzle/trivia game is a new entry, not a new layout
- Upcoming possibility: **Pass-the-phone party games**
  - Heads-up guessing game, 20 Questions, Would You Rather (overlaps the existing "Would you rather?" idea under Game Improvements)
  - Passengers only, with a "not for the driver" note
- Upcoming possibility: **More classics like Hangman**
  - Word search, a word ladder from a plate's 3 letters, tic-tac-toe, dots and boxes

## Accessibility

- Done: Support Larger Accessibility Sizes on host setup
  - Setup card is height-capped above the game signs and scrolls so the signs stay tappable.
- Done: Keep the Host IAP sheet within the viewport at larger text sizes
  - Sheet respects the top/bottom safe area and scrolls so unlock, restore, and dismiss stay reachable.

## Multiplayer And Reliability

- Done: Relay reconnect is implemented (SignalR automatic reconnect, re-JOIN, connection banner)
- Done: Focused tests around session reconnect (fake SignalR; no Azure)
- Done: Host-gone copy — banner when the host phone leaves; no host handoff
- P3: Patch-based state sync

## App Store And Growth

- **1.4:** shipped on App Store ~Oct 14–15, 2026 (Hangman + Color Catch)
- **1.5:** shipped — **live on the App Store Oct 20, 2026** (Holiday themes: Halloween + Thanksgiving + Christmas, $0.99 each) — see Monetization below
- **1.5.1:** shipped - **live on the App Store Oct 31, 2026** (new sound set)
- **1.6.0:** shipped — **live on the App Store Nov 10, 2026** (sound reliability, wired unused SFX, Sound check, version housekeeping)
- **Marketing (now):** Thanksgiving social blitz **Mon Nov 2, 2026** (underway); swap App Store promo Thanksgiving -> Christmas around **Nov 30, 2026** (launch plan lives with the Homol Works bot)

- Done: App Store 1.2.1 approved (delight + Solo offline + accessibility)
- Done: Refresh screenshots after delight art + solo setup lands
- Done: Ratings prompt after successful play sessions (StoreKit, 14-day cooldown)

## Monetization

- Done in v1.1: Stronger one-time for-life copy on first-run + HostUnlockSheet
- **Done in 1.5 (live Oct 20, 2026) — Holiday themes:** purchasable game themes (look-and-feel, including themed bingo packs) for Halloween, Thanksgiving, and Christmas, plus Hangman costumes and extra motion — not a free host-setup filter
  — Three SKUs ($0.99): `com.homolworks.backseatgames.theme_halloween`, `com.homolworks.backseatgames.theme_thanksgiving`, `com.homolworks.backseatgames.theme_christmas`
  — **Done (Oct 19):** all three IAPs created in App Store Connect
  — Store from home (corner control) + Settings apply picker
  — All three themes shipped in one release (1.5.0, live Oct 20, 2026), with extra theme sounds
  — Halloween shipped even though it went live close to Oct 31 — evergreen / available for next season
  — Next: Thanksgiving social blitz Mon Nov 2, 2026 (Homol Works bot)
  — Next: swap promo text Thanksgiving -> Christmas around Nov 30, 2026 (no new build)
  — No other builds Nov 16-25 or Dec 20-Jan 3 except hotfixes
  — Manual Flux Kontext Pro art first ([HOLIDAY_THEMES.md](./HOLIDAY_THEMES.md)); do not automate Replicate until vetted
  — Acceptance criteria:
    — [x] Theme IAP products created in App Store Connect (three $0.99 SKUs)
    — [x] Themes purchasable via IAP (sandbox / TestFlight verify)
    — [x] Restore Purchases restores owned themes (and host unlock)
    — [x] A selected theme applies across all games
    — [x] Theme previews available before buying (Store)
    — [x] Applying an owned theme is done in Settings
    — [x] Host theme syncs to joiners without them buying
    — [x] Extra theme sounds finished and tested
    — [x] Hangman: hitchhiker / skeleton / pilgrim / snowman; Wrong Way on loss unchanged
    — [x] Home Store entry is a corner control, not a fourth post sign
- **Next, pre-freeze target (decided by Mike, Nov 30, 2026): Barry theme for Backseat.** A purchasable theme (IAP) that is a crossover with Mike's Barry picture book. Ships in iOS 1.7 together with Guess the State (On-Phone Games); submit to review around Dec 18, 2026, before the Dec 20-Jan 3 freeze. Code starts in plan mode. Never mention prices in marketing notes.
  — Scope (locked by Mike, Nov 30, 2026): same surfaces as the other themes (all five games); no redo of the 63 plate scenes; no special in-game extras for now except a Barry Hangman character
  — **4 seasons per screen**, picked by phone date; host stamps `themeSeason` so the trip stays on one season (Mike, Dec 2, 2026)
  — In-game extras (Mike, Nov 30, 2026): Barry Hangman character only; no themed bingo items, falling snow / leaves, or extra theme sounds. Critters (corgi / robin / paper plane) added with the art pack.
  — Done (Mike, Dec 2, 2026): Barry IAP created in App Store Connect; product ID `com.homolworks.backseatgames.theme_barry`. Not yet attached to a version; attach when 1.7 is submitted (target around Fri Dec 18, 2026)
  — Cut line (Mike, Nov 30, 2026): if time is short around Dec 14, ship the Barry theme first; Guess the State and the Play Game category screen move after the freeze
  — Reuses the holiday-theme Store / Settings apply / host theme sync / Restore Purchases flow
  — Art (Mike, Nov 30, 2026): all new, in the book 2 style; no reuse of book 1 art. Barry workspace is the read-only source; follow the Barry art rules
  — Acceptance criteria:
    — [x] Barry theme IAP product created in App Store Connect (Mike, Dec 2, 2026; product ID `com.homolworks.backseatgames.theme_barry`)
    — [ ] Barry theme IAP attached to the 1.7 submission (attach when 1.7 is submitted, target around Fri Dec 18, 2026)
    — [x] Barry home / host / waiting heroes packed (4 seasons; lobby/gameplay stay on Classic rotation)
    — [x] Barry Hangman character (4 seasonal doodles)
    — [x] Theme id / SKU wired in code (Store, Settings, Restore, host sync); Classic art stand-in until Barry stills exist
    — [ ] Purchasable via IAP (sandbox / TestFlight verify); Restore Purchases restores it
    — [ ] Preview in Store before buying; apply in Settings; host theme syncs to joiners without them buying
    — [ ] Applies across all five games (no plate-scene redo)
- P3: Promo-code friendly UI

## Technical Debt

- P3: Checklist for plist-impacting plugins before every App Store submission
- Done in 1.6.0: `package-lock.json` root version matched to the app (`1.6.0`)
- P3: Christmas / Halloween / Thanksgiving IAP promo art and `scripts/compose-theme-iap-promo.mjs` are untracked - commit or ignore

## On hold: Android

Paused until we can recruit enough Play testers. Keep the existing Android gates and Play checklist, but do not prioritize further Play Store work.

- Android Solo Launch — Play internal + listing ([PLAY_STORE_RELEASE.md](./PLAY_STORE_RELEASE.md))
- Android Online + Play Billing (join codes, host unlock parity)
