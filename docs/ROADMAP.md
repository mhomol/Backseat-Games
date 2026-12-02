# Backseat Games Roadmap

This roadmap is intentionally lightweight. It captures product direction without turning family-game polish into a heavy planning process.

## Shipped: App Store v1.0

- Relay-only multiplayer with join codes
- Free joining and $0.99 host unlock
- License Plates, Travel Bingo, and Sign Game
- Foreground sound effects and haptics only
- App Store listing, privacy answers, screenshots, and TestFlight validation

## On hold: Android (Play Store)

Paused until we can recruit enough Play testers. Do not treat Google Play as an active release track.

- Solo launch (free offline, Join / Play online gated Coming soon) — [PLAY_STORE_RELEASE.md](./PLAY_STORE_RELEASE.md)
- Follow-up: Android Online + Play Billing (parity with iOS host unlock)

## Shipped: Delight + Solo Offline (through iOS 1.3)

Shipped through App Store **1.3.0** (approved). Hangman + Color Catch shipped in 1.4.

- Opening jingle (toggleable, cold-start only)
- Richer SFX palette with purposeful semi-truck horn moments
- Travel Bingo fill-cell icons + animals/signs per-item art (other categories keep category icons)
- License Plates landmark scenes for all 63 jurisdictions + simplified single-frame chrome
- Ambient scenery critters (plane, bird, gopher)
- First-run teaching: solo free; pay once to host online
- Claim / bingo / letter micro-animations
- Solo Mode free on host setup (Play online off); IAP gates Play online / join codes
- Hangman + Color Catch (shipped in 1.4)
- Done: Screenshot refresh after TestFlight validation

## Shipped: iOS 1.4 — Hangman + Color Catch

**Live on the App Store October 14–15, 2026** (What's New: Hangman + Color Catch; five games).

- Done: Hangman + Color Catch feature content
- Done: Hangman aesthetic polish — wooden hitchhiker drawing, road-dash letter tiles, Wrong Way sign on a loss
- Done: Hangman Solo uses a local Easy/Medium/Hard word list (no internet needed)

## Shipped: iOS 1.5 — Holiday themes

**Live on the App Store October 20, 2026** (version **1.5.0**). All three themes shipped in **one** release.

- Done: Three non-consumable IAPs ($0.99 each): Halloween, Thanksgiving, and Christmas — not a bundle
  — Product IDs: `com.homolworks.backseatgames.theme_halloween`, `com.homolworks.backseatgames.theme_thanksgiving`, `com.homolworks.backseatgames.theme_christmas`
- Done: Home **Store** corner control (not a fourth post sign) → Store screen (browse / preview / buy / restore)
- Done: **Apply** owned themes in Settings (Classic is always free). Store "Use this theme" writes the same preference
- Done: Host's selected theme syncs on the session so the car matches; joiners do not need to buy
- Done: Themed home / host / waiting heroes and scenery ([HOLIDAY_THEMES.md](./HOLIDAY_THEMES.md))
- Done: Themed bingo packs mixed with classic sights; Hangman hitchhiker (Classic) / skeleton (Halloween) / pilgrim (Thanksgiving) / snowman (Christmas)
- Done: Falling leaves / snow + themed win overlay + extra theme sounds
- Skipped (as planned): 63 plate regenerations, App Store icon swap, Android
- Halloween shipped even though it is late for Oct 31 — evergreen / available for next season
- Freeze: no other builds during peak travel windows (**Nov 16-25**, **Dec 20-Jan 3**) except hotfixes
- Detail and acceptance criteria in [BACKLOG.md](./BACKLOG.md)

## Shipped: iOS 1.5.1 - New sound set

**Live on the App Store October 31, 2026** (build 64). What's New: "All-new sounds! Warmer chimes, livelier wins and a road-trip opening jingle."

- Done: All 20 game sounds replaced with a warm mallet/bell set, plus a new road-trip opening jingle (music first, engine and road underneath)
- Done: Old mjs sound generators replaced by a deterministic Python generator (`scripts/sounds/make_sounds.py`, `npm run generate:sounds`)
- Sound bug: moved to **fixed-pending-verification** in 1.6.0 (see below)

## Shipped: iOS 1.6.0 — Sound reliability + unused SFX

**Live on the App Store November 10, 2026** (version **1.6.0**). Local iOS build number fallback **65** (1.5.1 was 64).

- Fixed (shipped in 1.6.0; keep an eye on real-device reports): iOS SFX silence from expo-audio session deactivation (~100ms after a clip ends; expo/expo#53110). Workaround: `keepAudioSessionActive`, preload all theme players, await `seekTo` before replay, restore playback mode after Sign Game voice / foreground.
- Wired `round-start.wav` when a game or Hangman round starts; `horn-car.wav` on the win overlay (truck horn stays on in-round climaxes).
- Settings **Sound check** row (media volume hint, no pricing).
- Housekeeping: version 1.6.0 in app.config / package.json / package-lock; gitignore `build/`, `*.ipa`, `*.apk`.

## Next: iOS 1.7 — Barry theme + one on-phone puzzle (pre-freeze target)

**Decided by Mike, Nov 30, 2026:** build time before the **Dec 20–Jan 3** freeze goes to the Barry theme for Backseat plus one interactive puzzle. **Target: submit to App Store review around Fri Dec 18, 2026** (likely version 1.7.0). Memento Mori 1.2.1 moves after the freeze. Code work starts in plan mode. If the release isn't ready by Dec 18, it waits until the freeze ends (Jan 4).

### Barry theme for Backseat

A new purchasable theme (IAP) that is a crossover with Mike's Barry picture book, so Backseat gets a Barry look and feel.

- Reuse the holiday-theme plumbing (Store, Settings apply, host theme sync, Restore Purchases) rather than new infrastructure, unless planning finds a reason not to.
- Art: home / host / waiting heroes (4 seasons per screen), Classic in-game scenery rotation, and seasonal Hangman characters. **All new art in the book 2 style; no reuse of book 1 art** (Mike, Nov 30, 2026). Follow the Barry art rules; the Barry workspace stays the read-only art source. Season is picked from the phone date; the host stamps it on the session so joiners match and it does not flip mid-trip.
- IAP: product created in App Store Connect by Mike, Dec 2, 2026 — product ID `com.homolworks.backseatgames.theme_barry`. Not yet attached to a version; attach it when 1.7 is submitted (target around Fri Dec 18, 2026).
- **Scope (locked by Mike, Nov 30, 2026):** the Barry theme covers the same surfaces as the other themes (all five games), with no redo of the 63 plate scenes. No special in-game extras for now except a Barry Hangman character.
- **In-game extras (Mike, Nov 30, 2026):** the Barry Hangman character is the only one for now. No themed bingo items, falling snow or leaves, or extra theme sounds for Barry. Pack-level critters (corgi, robin, paper plane) ship with the art.
- Done (Mike, Dec 2, 2026): Barry IAP created in App Store Connect; product ID `com.homolworks.backseatgames.theme_barry`. Still to do: attach it to the 1.7 submission. Marketing notes must never mention prices.

### One on-phone puzzle: Guess the State (from the map and state puzzles idea)

- Show a state's outline and pick the right state from a few choices. Rounds are short and work solo or passed around the car.
- **Where puzzles live (Mike, Nov 30, 2026):** Home > **Play Game** opens a new in-between category screen with two options for now: **Road Trip games** (the existing host flow with the five game signs) and **Puzzles**. **Arcade** is a future category. Puzzles opens the puzzle picker, with Guess the State first; future puzzles slot in there. **Join Game** is unchanged and goes straight to Road Trip games (no category screen). The category screen and puzzle picker follow the active theme (Classic, holiday and Barry).
- Why this one: it works fully offline, it's the smallest of the puzzle ideas to build in about three weeks, it fits the license-plate theme, and it can pick up the selected theme (including Barry).
- **Locked by Mike, Nov 30, 2026:** start with Guess the State. More puzzle options may be added in later iterations (for example fitting state shapes onto a map, or ordering landmarks along a route; see **Ideas: On-phone games** below).

### Rough pre-freeze sequence

1. **Nov 30–Dec 2:** plan mode for both items (puzzle and theme scope locked Nov 30).
2. **Dec 1–8:** Barry theme art (heroes, scenery, Hangman character); IAP created in App Store Connect (Mike, Dec 2, 2026).
3. **Dec 3–11:** build Guess the State (outline art, rounds, scoring, theme-aware look).
4. **Dec 7–12:** wire the Barry theme into Store / Settings / host sync. Wiring can land first with Classic art as a stand-in (Mike approved starting that before Barry stills exist).
5. **Dec 14–17:** TestFlight, device smoke test, sandbox purchase + Restore.
6. **~Dec 18:** submit 1.7 with the IAP attached. Dec 19 is buffer for a review fix.

- Cut line: if one item is behind by about Dec 14, ship the other alone and move the late one after the freeze. **Decided (Mike, Nov 30, 2026):** if time is short around Dec 14, ship the Barry theme first; Guess the State and the Play Game category screen move after the freeze.
- Details in [BACKLOG.md](./BACKLOG.md) (Monetization, On-Phone Games).

## Marketing — holiday themes (ongoing)

1.5 is live, so marketing runs alongside planning (launch plan lives with the Homol Works bot).

- **Mon Nov 2, 2026:** Thanksgiving social blitz (feed posts, Stories, Reel, pinned X post) across Homol Works accounts - **underway** (Facebook Page anchor posted Nov 2)
- Around **Nov 30, 2026**: swap App Store promo text / promo art from Thanksgiving to Christmas (no new build)
- Ongoing: listing, ratings, outreach

## Shipped: P2 polish (existing games)

- Sign Game invalid words stay in the dialog with the invalid sting; voice skips low STT confidence when the API reports it
- Lifetime license-plate collection on this device (sticky after unclaim)
- Wider session scenery rotation (no GPS/season routing)
- StoreKit review prompt after a finished session (14-day cooldown)
- Fake-SignalR reconnect tests; host-gone banner when the host phone leaves (no host handoff)

## Ideas: On-phone games (planning)

**Planning only. Ideas, not commitments; no dates set.** Decided by Mike, Nov 29, 2026: capture these as upcoming possibilities, with the puzzle variations up first.

- **Principle:** the looking-outside tracker stays the heart of the app. These are "in-between" games played on the phone that still feel like a car game: something you pass around, play together, or come back to on every trip. Hangman is the model.
- **Up first (puzzle variations), in priority order:**
  1. **Daily road-trip puzzle** - a short word or picture puzzle with car and travel themes, the same one for everyone each day, to bring people back even between trips.
  2. **Games built from the tracker** - a spotted license plate unlocks a trivia card or puzzle about that state; a finished bingo row reveals a scratch-off or mini puzzle. Looking outside keeps paying off on the phone.
  3. **Map and state puzzles** - fit state shapes onto a map, guess a state from its outline, order landmarks along a route. Work offline and are themeable.
- **Upcoming possibilities (later):**
  - Pass-the-phone party games (a heads-up guessing game, 20 Questions, Would You Rather) - passengers only, with a "not for the driver" note
  - More classics like Hangman: word search, a word ladder from a plate's 3 letters, tic-tac-toe, dots and boxes
- **Slotted pre-freeze (Nov 30, 2026):** Guess the State from the map and state puzzles idea, in iOS 1.7 (see above). The rest stay ideas.
- Code work starts in plan mode. Details in [BACKLOG.md](./BACKLOG.md) (On-Phone Games).

## Later: Retention And Family Utility

Goal: make the app more useful across repeat road trips.

- Local achievements tied to wins, plate discoveries, and bingo streaks
- Optional push notifications for host started game or join reminders
- Additional family-friendly games that fit short attention spans (beyond Hangman and Color Catch)

## Longer-Term Options

- Holiday themes shipped in **1.5** (live Oct 20, 2026) — see **Shipped: iOS 1.5** above
- Host migration if the host phone dies (not in the current phase — host must reopen or start a new code)
- Relay Sign Game audio snippets to other players, if privacy and review risk remain acceptable
- Patch-based state sync if full snapshots ever become a performance issue
- Family stats export or shareable road-trip recap

## Planning Notes

- Prefer polish on shipped games before adding more.
- Keep App Store review risk low: no background audio, no local-network permission, no analytics unless there is a clear reason.
- Treat the brand art as the north star for UI, icons, and sounds.
- Android / Google Play is on hold until tester recruitment is realistic.
- Backlog details live in [BACKLOG.md](./BACKLOG.md).
