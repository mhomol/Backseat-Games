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

## Shipped: iOS 1.7.0 — Barry theme + Play screen (Trivia and Puzzles)

**Live on the App Store December 5, 2026** (version **1.7.0**, build **75**). Submitted Dec 4, 2026 together with the Barry theme IAP; both approved. Shipped ahead of the Dec 20–Jan 3 freeze with both pre-freeze items, so the cut line was not needed. Nine games in total.

### Barry theme for Backseat

A purchasable theme (IAP) that is a crossover with Mike's Barry picture books (released alongside book 2, *Barry and the Missing Locket*).

- Done: IAP `com.homolworks.backseatgames.theme_barry` created in App Store Connect (Mike, Dec 2, 2026), attached to the 1.7.0 submission (Dec 4, 2026) and approved with it.
- Done: reuses the holiday-theme plumbing (Store, Settings apply, Restore Purchases).
- Done: home / host / waiting heroes with **4 seasons per screen**, picked from the phone date; Barry is the Hangman character (4 seasonal doodles). All new art in the book 2 style; no book 1 art reused. Pack-level critters (corgi, robin, paper plane).
- Scope as locked (Mike, Nov 30, 2026): same surfaces as the other themes, no redo of the 63 plate scenes, no themed bingo items / falling snow or leaves / extra theme sounds.
- Passengers who join do not see the Barry theme (confirmed by Mike, Dec 5, 2026).
- Marketing notes must never mention prices.

### Play screen: Road Trip games, Trivia, and Puzzles

- Done: Home > **Play Game** opens a category screen: **Road Trip games** (the five tracker games, unchanged), **Trivia**, and **Puzzles**. **Arcade** is a future category. **Join Game** is unchanged and goes straight to Road Trip games. The category screen and pickers follow the active theme (Classic, holiday and Barry).
- Done — Trivia: **Guess the State** (pick the state from its outline) and **State Capitals**.
- Done — Puzzles: **Fix the Mural** (scrambled plate landmark art) and **Piece the USA** (drag-to-lock state pieces onto a USA silhouette board), with a pinch-to-zoom hint, gather-loose-pieces, and a centered win card.
- Done: "Meet Barry in his books" learn-more link on Store and Settings.
- Details in [BACKLOG.md](./BACKLOG.md) (Monetization, On-Phone Games).

## Now: Build freeze until Jan 4, 2027

**Decided by Mike, Dec 7, 2026:** no new builds until **Jan 4, 2027**. The days before the Dec 20–Jan 3 travel freeze go to Barry marketing (book 2 A+ Content, the Christmas social push) instead of builds.

- Possible **1.7.1** only if reviews or crash reports demand a fix.
- Memento Mori 1.2.1 stays after the freeze.
- Next feature work (more Trivia / Puzzles entries, Arcade, other on-phone ideas) is planned after Jan 4, 2027, starting in plan mode.

## Marketing — holiday themes (ongoing)

Marketing runs alongside planning (launch plan lives with the Homol Works bot).

- **Mon Nov 2, 2026:** Thanksgiving social blitz (feed posts, Stories, Reel, pinned X post) across Homol Works accounts - **underway** (Facebook Page anchor posted Nov 2)
- Around **Nov 30, 2026**: swap App Store promo text / promo art from Thanksgiving to Christmas (no new build)
- **Dec 2026:** 1.7 promotion planned — Trivia and Puzzles post (Mon Dec 7), Barry theme crossover post (Wed Dec 9), every-game slides post (Sun Dec 13); App Store listing and screenshots refreshed for 1.7 (Dec 4) and homol.work Backseat Games page updated (Dec 5)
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
- **Shipped in iOS 1.7.0 (Dec 5, 2026):** from the map and state puzzles idea, Guess the State and Piece the USA (fit state shapes onto a map), plus State Capitals and Fix the Mural (see above). The rest stay ideas; next picks after the Jan 4, 2027 freeze ends.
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
