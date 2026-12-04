# Features & Rules

How to play Backseat Games — written for family testers, not engineers.

## Getting started

### Who should host?

Typically the front-seat parent on their phone. **Start a Game** opens a category screen: **Road Trip games** (the existing host flow with the five game signs), **Puzzles**, or **Trivia**. **Join a Game** still goes straight to a join code. For a local road-trip round, leave **Play online** off on the game selection screen. For a car full of players, turn **Play online** on, wait for everyone to join, and tap **Start Game**.

**Pricing:** Solo Mode is **free**. Joining is **free** for everyone. Hosting online (join codes / waiting room) requires a **one-time $0.99 in-app purchase** on iPhone — see [MONETIZATION.md](./MONETIZATION.md). Passengers never pay. Optional **themes** (Halloween, Thanksgiving, Christmas, and Barry) are separate one-time purchases; the Store shows the App Store price. Apply a theme you own in **Settings**. Buy from the **Store** button on Home. If the host applies a theme, everyone in that trip sees it. The Barry Store card (and **Settings** when you own Barry) includes **Meet Barry in his books**, which opens the Homol Works Barry page in the browser.

### How to join

1. Open **Backseat Games** on your phone.
2. Tap **Join a Game**.
3. Enter your name (e.g. Emma, Dad).
4. Enter the **join code** the host shares from their waiting room (e.g. `AB-12CD`). Works on cellular or Wi‑Fi.
5. Wait in the **Waiting room** until the host starts.

### Waiting room

- Host sees a large **join code** to share with passengers, plus all joined players and the selected game type.
- Joiners see a spinner: "Waiting for host to start…"
- Host taps **Start Game!** when everyone is ready.
- Competitive games in a shared waiting room (License Plates, Sign Game, Hangman) need **at least one other player**. Hangman online is **exactly two phones**. With **Play online** off on the host setup screen, anyone can play all five games alone on this phone for free, including Hangman Solo (Easy / Medium / Hard from a local list).

---

## Car rules

Default rules live in **Settings**. When you host, the waiting room copies those defaults — you can tweak rules for that trip before tapping **Start Game!** without changing your saved defaults. Everyone in the lobby sees the rules for that session.

## Your record (this device)

**Settings → Your record** shows wins, losses, and ties (**W–L–T**) for each road-trip game type. Stats are saved on **this iPhone only** — no internet or Game Center required. A round counts when the game reaches the finished celebration (host ends the game, or someone wins bingo/sign spotting). Ties and “nobody scored” endings count in the **T** column. Each phone tracks its own player in the car. License plates you claim are also saved as a **lifetime spotted collection** on this phone (unclaiming later does not remove them). Puzzles (Fix the Mural, Piece the USA) and Trivia (Guess the State, State Capitals) are not added to Your record.

## Shared behavior

### Scoreboards

License Plates, Sign Game, Hangman, and Color Catch show live scores or marks at the top. Travel Bingo and Color Catch announce a winner with a celebration animation.

### Error messages

If you break a rule, you'll see a friendly popup — for example:

- "Already claimed by Emma."
- "That word was already used by someone else."
- "Word must start with H."

### If someone disconnects

If a **passenger** loses signal or closes the app, the host keeps the game running. To get back in:

1. Re-open Backseat Games and keep it **in the foreground**.
2. On **Join**, enter the same **join code** and **player name** as before.

The app remembers your player for that trip when you rejoin with the same name. In dead zones with no data, you may need to wait until signal returns.

If the **host’s phone** leaves (dies, force-quit, or loses data), passengers stay in the room and see a banner. Keep the app open. The host should reopen Backseat Games so the same join code works again. If they cannot come back, start a **new game** with a new join code. The app does not promote a passenger to host.

---

## License Plates

Spot license plates from US states and Canadian provinces/territories. First to **claim** a plate gets the point.

### Rules

1. The grid shows **63 plates** in alphabetical order by name.
2. When you spot a plate, **tap** its cell to claim it.
3. **Tap again** to unclaim a plate you hold (removes your point).
4. Once someone claims a plate, it is **locked** for everyone else.
5. Your score = number of plates you currently hold.

### Visual cues

Each cell shows a **landmark scene** for that state or province (original cartoon art — not a DMV replica), with the code and name on a bottom label bar. Plate tiles use a wide rectangular shape.

| State | Meaning |
|-------|---------|
| Full-color plate image | Available |
| Green tint overlay | You claimed it |
| Gray tint overlay + player name | Someone else claimed it |

### Ending the game

The host taps the red **End Game** button at the bottom of the screen to finish the round (with a confirmation dialog). Everyone sees final scores and a winner celebration (most plates claimed wins; ties show shared leaders). Swipe-back and header back are disabled during play.

Plate artwork lives in `assets/plates/` (regenerate landmark scenes with `npm run generate:plates -- --replicate`). See `scripts/plates/style-guide.md`.

---

## Travel Bingo

Each player gets a **unique 5×5 card** with road-trip sights. First to get **bingo** wins.

### Rules

1. Cards are generated when the host starts — no two cards are alike.
2. The center square is a free **"Road Trip!"** space (always marked).
3. When you spot something on your card, **tap** the square to mark it.
4. **Tap again** to unmark (except the free center).
5. First player to complete any **row, column, or diagonal** wins.

### What's on the cards?

Animals, vehicles, road signs, landmarks, scenery, and roadside businesses — drawn from a pool of ~150 items (cow, red barn, golden arches, wind turbine, etc.). Holiday themes mix in extra seasonal sights (still includes everyday highway items). The free center says **Road Trip!** on Classic, **Trick or Trip!** on Halloween, **Turkey Trot!** on Thanksgiving, and **Holiday Ride!** on Christmas.

---

## Sign Game

Race from **A to Z** using words on road signs. Each player advances **independently** — first to finish Z wins.

### Rules

1. You start on letter **A**.
2. When you spot a valid word, tap **"I found one!"**, type the word (or say it if voice input is on in car rules), and submit.
3. After a valid submission, you advance to the next letter.
4. **Duplicate words are not allowed** — once anyone uses a word, nobody else can.
5. You cannot skip letters.

### Letter matching (car rules)

| Letters | Rule |
|---------|------|
| A–P, R–Y | Word must **start with** the letter |
| **Q, X, Z** | Letter must **appear anywhere** in the word |

Examples:

- On **B**: "Bridge" ✓
- On **Q**: "BBQ" ✓ (contains Q)
- On **X**: "Exit" ✓ (contains X)
- On **Q**: "Queen" ✓ (starts with Q — also valid)

### Voice input (optional car rule)

When enabled in car rules, tap **Say the word** in the submit dialog. Your phone converts speech to text — other players see the typed word, not audio.

---

## Hangman

Guess letters to complete a word or short phrase before the hangman drawing is finished. Classic uses a wooden hitchhiker. Halloween uses a **ghost**. Thanksgiving uses a **pilgrim**. Christmas uses **Santa**. Misses still fill the drawing the same way; a loss still shows the Wrong Way sign.

### Solo

1. Start Hangman with **Play online** off, then pick **Easy**, **Medium**, or **Hard**.
2. This phone picks a word or phrase from a **local list** (no internet). Solved puzzles are skipped until that difficulty is used up, then it recycles.
3. You are always the guesser. Complete the word before six misses to win; fill the drawing and you lose. That is the whole match.

### Two phones

1. Host **Play online**, wait for **exactly one** passenger, then start. A third joiner is turned away.
2. The host types the first secret word. The guest guesses. Then they **swap** every round.
3. Completing the word scores the guesser. Completing the drawing scores the supplier.
4. **First to 5** round points wins. Host **End Game** uses the higher score (tie = T).
5. The guesser never receives the secret word — only dashes, guessed letters, and scores.

---

## Color Catch

Each player gets a **shuffled unique card of vehicle colors** — Easy is 3×3 with the middle marked, Hard is the original 5×5. Same win rules as Travel Bingo.

### Rules

1. Pick Easy or Hard when you tap the Color Catch sign. Colors are shuffled for every player and every new game — no two cards are alike.
2. The center square is a free space (always marked).
3. When you spot that color on a vehicle, **tap** the square. Tap again to unmark (except the free center).
4. First player to complete a **line** (or **blackout**, if that car rule is on) wins.

---

## Guess the State

On-phone trivia. It does not use join codes, sessions, or Play online.

### How to open it

1. Tap **Start a Game**.
2. Tap **Trivia**.
3. Tap **Guess the State**.

### How a set plays

1. You see a US state outline (all 50 states; Alaska and Hawaii use their own scale).
2. Pick the name from **four** choices.
3. After each guess, the app shows that state's License Plates landmark art.
4. Ten rounds make a set. Your score is how many you got right. Play again, or pass the phone.

Trivia follows the active theme's waiting scenery (Classic, holiday, and Barry). It is not added to Your record.

---

## State Capitals

On-phone trivia. It does not use join codes, sessions, or Play online.

### How to open it

1. Tap **Start a Game**.
2. Tap **Trivia**.
3. Tap **State Capitals**.

### How a set plays

1. You see a US state outline. The state name is hidden until you answer.
2. Pick the capital from **four** city names.
3. After each guess, the app shows the capital, the state name, and that state's License Plates landmark art.
4. Ten rounds make a set.

Trivia is not added to Your record.

---

## Fix the Mural

An on-phone puzzle. It does not use join codes, sessions, or Play online.

### How to open it

1. Tap **Start a Game**.
2. Tap **Puzzles**.
3. Tap **Fix the Mural**.

### How a round plays

1. Pick **Easy** (12 pieces), **Medium** (24), or **Hard** (54).
2. A random US or Canadian plate landmark is cut into rectangles and scattered.
3. A small picture of the finished mural stays on screen so you can match pieces. The board itself is an empty cream rectangle (no ghost of the mural).
4. Drag each piece onto the board. When it is close enough to the right spot it snaps in and stays put. A **Pinch to zoom. Use two fingers to move around.** hint sits above the board. **Gather pieces** brings loose pieces into the area you’re looking at.
5. When the mural is together, a celebration card pops up in the middle with **You fixed the mural!**, the state or province name, and **Finished in** your time. **Play again** or **Back**.

A timer starts on your first drag and stops when the mural is together. Your time is shown on the card. It is not saved. The header **Back** button leaves the puzzle; swiping from the left edge does not. Leaving does not ask to save.

Puzzles follow the active theme's waiting scenery. They are not added to Your record.

---

## Piece the USA

An on-phone puzzle. It does not use join codes, sessions, or Play online. Alaska and Hawaii are not on this map.

### How to open it

1. Tap **Start a Game**.
2. Tap **Puzzles**.
3. Tap **Piece the USA**.

### How a round plays

1. The board is a lower-48 country silhouette with an outer border only — no state outlines. Pieces start in a jumbled pile on the map.
2. Drag a state onto its place. Loose pieces stay green. When a piece is close enough it snaps in, changes to a map color (neighbors don’t share a color), and cannot be moved again. A miss stays where you dropped it.
3. One finger drags a piece. Two fingers pinch-zoom and pan. A **Pinch to zoom. Use two fingers to move around.** hint sits above the map. **Northeast** zooms into the small states; **Whole map** zooms out; **Gather pieces** brings loose pieces into view. Tiny states stay true map size — zoom in to grab them.
4. A timer starts on your first drag and stops when every state is placed. A celebration card pops up in the middle with **You pieced together the USA!** and **Finished in** your time. **Play again** or **Back**. The time is not saved. The header **Back** button leaves the puzzle; swiping from the left edge does not. Leaving does not ask to save.

---

## FAQ / Troubleshooting

### Players can't find the host

1. Make sure the host created a waiting room (not just sitting on the home screen).
2. Keep both apps **open in the foreground**.
3. Connect all phones to the **same Personal Hotspot** (usually the host's or a parent's phone).
4. Tap **Refresh** on the Join screen.

### App stopped syncing

- iOS limits background networking. Keep Backseat Games **open and on screen** during play.
- If sync stops, ask the host to restart the session.

### How many players?

Designed for **2–6** family members (Hangman online is **exactly two**). More may work on the other games but isn't tested.

### Minimum iOS version

Follows Expo SDK 56 requirements (iOS 15.1+).

### TestFlight install

1. Accept the TestFlight invite email on each iPhone.
2. Install **TestFlight** from the App Store.
3. Open TestFlight → **Backseat Games (road trip fun)** → Install. (The icon on your home screen still shows as **Backseat Games**.)
4. For multiplayer testing, use the installed TestFlight build (not Expo Go).

---

## Car rules changelog

These differ slightly from how some families played growing up:

| Classic habit | Backseat Games behavior |
|---------------|-------------------------|
| Q/X/Z must start the word | Q, X, Z: letter anywhere in word (configurable car rule — enforced as documented above) |
| Sign game shared letter | Individual A→Z race (first to Z wins) |
| License plate pen and paper | Digital grid with tap to claim/unclaim |

---

## Known limitations (MVP)

- No Android support yet
- No cloud accounts or cross-trip leaderboards
- Voice input requires a TestFlight/dev build (not Expo Go)
- Host handoff is not supported if the host phone dies — passengers see a banner; host should reopen, or start a new join code
- App must stay in foreground for reliable multiplayer sync
- Hangman Solo word list is finite per difficulty (grows in later releases); solved phrases recycle after you finish a tier
- **Push notifications:** entitlement is included in native builds, but no alerts are sent yet (see [PUSH_SETUP.md](./PUSH_SETUP.md))
