# Architecture

Backseat Games uses a **host-authoritative** model: one device owns game state and validates every action before broadcasting updates to all players.

## System overview

```mermaid
flowchart TB
    subgraph hostPhone [HostPhone]
        AuthState[AuthoritativeGameState]
        RuleEngine[RuleValidation]
    end
    subgraph players [PlayerPhones]
        P1[Player1UI]
        P2[Player2UI]
        P3[PlayerNUI]
    end
    P1 -->|"action JSON"| AuthState
    P2 -->|"action JSON"| AuthState
    P3 -->|"action JSON"| AuthState
    AuthState --> RuleEngine
    RuleEngine -->|"STATE_UPDATE snapshot"| P1
    RuleEngine -->|"STATE_UPDATE snapshot"| P2
    RuleEngine -->|"STATE_UPDATE snapshot"| P3
```

## Session lifecycle

1. **Home** — Start a Game opens the Play category (Road Trip games, Puzzles, Trivia). Road Trip games: host picks a game type and name. Joiners still enter a join code from Join a Game. Puzzles and Trivia stay on this phone with no session.
2. **Waiting room** — joiners enter display names; host sees roster and taps **Start Game**.
3. **In-game** — players send actions; host validates via `applyAction()` and broadcasts full state snapshots.
4. **Finished** — bingo or sign game sets `winnerId` and `phase: 'finished'`; UI shows celebration.

## Multiplayer layer

### `MultiplayerService` interface

Located in [`src/multiplayer/types.ts`](../src/multiplayer/types.ts). Implementations:

| Implementation | When used |
|----------------|-----------|
| `MockMultiplayerService` | Expo Go, simulators, single-device dev |
| `RelayMultiplayerService` | TestFlight / App Store — join-code sessions via SignalR |

The factory [`getMultiplayerService()`](../src/multiplayer/index.ts) returns `RelayMultiplayerService` in production builds and `MockMultiplayerService` in Expo Go.

### Relay server

ASP.NET Core SignalR app in [`server/BackseatGames.Relay/`](../server/BackseatGames.Relay/). Deploy to Azure Container Apps; set `EXPO_PUBLIC_RELAY_URL` to the HTTPS base URL.

| Endpoint | Purpose |
|----------|---------|
| `POST /rooms` | Host creates ephemeral room → `{ joinCode, sessionId }` |
| `GET /rooms/{code}` | Joiner validates code |
| SignalR `/game` | `JoinRoom`, `RouteMessage` — dumb JSON router |

Rooms expire after **4 hours** of inactivity. Game logic stays on the host phone.

On-phone puzzles (Fix the Mural, Piece the USA) and trivia (Guess the State, State Capitals) do **not** use `GameType`, `SessionState`, or the relay. They are a local loop on this device.

### Host vs joiner

| Role | Responsibilities |
|------|------------------|
| **Host** | Advertises session, owns `SessionState`, runs rule engine, broadcasts updates |
| **Joiner** | Enters join code, sends `JOIN`, dispatches `ACTION` messages, renders from snapshots |

### Message protocol

| Message | Direction | Payload |
|---------|-----------|---------|
| `JOIN` | Joiner → Host | `{ name }` |
| `WELCOME` | Host → Joiner | `{ playerId, state }` |
| `PLAYER_JOINED` | Host → All | `{ player, state }` |
| `START_GAME` | Host → All | `{ gameType, state }` |
| `ACTION` | Joiner → Host | `{ playerId, action }` |
| `STATE_UPDATE` | Host → All | `{ state }` |
| `ACTION_REJECTED` | Host → Player | `{ playerId, reason }` |

Game actions:

- `CLAIM_PLATE` / `UNCLAIM_PLATE` — `{ plateCode }`
- `MARK_BINGO` / `UNMARK_BINGO` — `{ index }` (0–24)
- `SUBMIT_SIGN_WORD` — `{ letter, word, audioUri? }`

### State sync strategy

MVP uses **full snapshot** broadcast on every valid action. Payloads are small (≤6 players, compact JSON) — patches can be added later if needed.

### iOS permissions

Configured in [`app.config.js`](../app.config.js):

- `NSMicrophoneUsageDescription` — Sign Game voice input
- `NSSpeechRecognitionUsageDescription` — Sign Game speech-to-text

### Car reliability

- **Join code (relay)** — needs internet on each phone during play (cellular or Wi‑Fi).
- **Foreground-only** — iOS throttles networking in background; keep the app open.
- **Persistent session** — one relay connection per trip; rejoin with same code + name after brief drops.

## Rule engine

Central module: [`src/games/ruleEngine.ts`](../src/games/ruleEngine.ts)

```typescript
applyAction(session, playerId, action) =>
  { ok: true, state } | { ok: false, reason: string }
```

Per-game modules:

| Module | File |
|--------|------|
| License Plates | [`licensePlates.ts`](../src/games/licensePlates.ts) |
| Travel Bingo | [`bingo.ts`](../src/games/bingo.ts) |
| Sign Game | [`signGame.ts`](../src/games/signGame.ts) |

Each exports `create*State()` and `apply*Action()`. Host-only validation — joiners never mutate state locally except for optimistic UI (not used in MVP).

### Sign Game letter rules

- **A–P, R–Y** — word must **start with** the letter.
- **Q, X, Z** — letter must **appear anywhere** (car rule).
- Global **used-word set** — normalized lowercase, trimmed.

## State model

See [`src/types/game.ts`](../src/types/game.ts) for `SessionState`, `GameState`, and action types.

## Navigation (expo-router)

| Route | Screen |
|-------|--------|
| `/` | Home |
| `/play` | Play category (Road Trip games / Puzzles / Trivia) |
| `/puzzles` | Puzzle picker |
| `/puzzles/fix-the-mural` | Fix the Mural (local; no session) |
| `/puzzles/piece-the-usa` | Piece the USA (local; no session) |
| `/puzzles/guess-the-state` | Redirect to `/trivia/guess-the-state` |
| `/trivia` | Trivia picker |
| `/trivia/guess-the-state` | Guess the State (local; no session) |
| `/trivia/state-capitals` | State Capitals (local; no session) |
| `/host/setup` | Host picks game + name |
| `/join` | Browse & join sessions |
| `/lobby/[sessionId]` | Waiting room |
| `/game/license-plates` | License plate grid |
| `/game/bingo` | Bingo card |
| `/game/sign-game` | Sign game |

## Audio (Sign Game)

- Record locally with **expo-audio** (`useSignGameAudio` hook).
- Sync **word + letter + playerId** over the network — not raw audio bytes (keeps P2P payload small).
- Playback uses local `audioUri` on the submitting device.

## Folder layout

```
app/                     Route screens
src/components/          Reusable UI
src/data/                Static JSON pools
src/games/               Rule engine + tests
src/hooks/               Audio hook
src/multiplayer/         P2P adapters
src/store/               Zustand session store
src/theme/               Design tokens
src/types/               Shared types
```

## Build & deploy (Windows → TestFlight)

### Recommended: GitHub Actions (no EAS cloud quota)

Workflow: [`.github/workflows/ios-testflight.yml`](../.github/workflows/ios-testflight.yml)

- Runs on **`macos-26`** (Xcode 26+ required for TestFlight upload).
- **`eas build --local`** on the runner — does not consume Expo cloud build credits.
- Upload via App Store Connect API (`xcrun altool`).
- Signing secrets in GitHub **`testflight`** environment.

Setup: [TESTFLIGHT_CI.md](./TESTFLIGHT_CI.md). Reuse six Apple secrets from Homol Invests; create a new provisioning profile for `com.homolworks.backseatgames`.

Build numbers: GitHub `run_number` → `IOS_BUILD_NUMBER` → [`app.config.js`](../app.config.js).

### Android Play (solo launch)

Workflow: [`.github/workflows/android-play.yml`](../.github/workflows/android-play.yml)

- EAS **cloud** build with profile `production-android` (EAS-managed keystore).
- Submit to Play **internal** track (`releaseStatus: draft` until listing is complete).
- Secrets on GitHub **`play`** environment: `EXPO_TOKEN`, `GOOGLE_SERVICE_ACCOUNT_JSON`.
- `versionCode`: GitHub `run_number` → `ANDROID_VERSION_CODE`.

Setup: [PLAY_STORE_RELEASE.md](./PLAY_STORE_RELEASE.md).

### Optional: EAS cloud (uses monthly quota)

```bash
eas build --profile production --platform ios
eas submit --platform ios
```

### Local dev

Expo Go on iPhone for UI iteration — no Mac or cloud build required.

## Design decisions

| Decision | Rationale |
|----------|-----------|
| Expo + TypeScript | Fast Windows → iPhone loop via Expo Go |
| Host-authoritative | Simple rule enforcement without conflict resolution |
| No backend rule engine | Host phone stays authoritative; relay only routes messages |
| Join-code relay multiplayer | Works on cellular or Wi‑Fi; ephemeral rooms on Azure |
| Mock multiplayer in Expo Go | UI/rules dev without native build |
| Full state snapshots | Simplicity over bandwidth optimization at family scale |

## Push notifications (planned)

Native builds include the **Push Notifications** entitlement (`expo-notifications` plugin). Runtime sending/handling is not implemented yet — see [PUSH_SETUP.md](./PUSH_SETUP.md).

Enable **Push Notifications** on App ID `com.homolworks.backseatgames` before creating the provisioning profile.

## Future extension points

Product roadmap and backlog details now live in [ROADMAP.md](./ROADMAP.md) and [BACKLOG.md](./BACKLOG.md).
