# Monetization — Backseat Games

How hosting is priced, how purchases work, and how to test them before App Store release.

## Overview

| Role | Cost | Can do |
|------|------|--------|
| **Anyone** | Free | Solo Mode (offline, this phone) |
| **Passenger (joiner)** | Free | Install, join with a code, play |
| **Online host** | **$0.99 one-time** IAP | Turn on **Play online**, share join codes, run waiting-room sessions |

- App Store listing: **Free** with **Offers In-App Purchases**
- Product type: **Non-consumable** (buy once per Apple ID; restore on new devices)
- Product ID: `com.homolworks.backseatgames.host_unlock`
- **Solo stays free** — Start a Game always opens setup; paywall only when enabling **Play online**
- **Join stays free** — passengers never pay
- **Offline trips:** purchase needs internet once; cached entitlement allows hosting online after unlock (multiplayer still needs network to create/join a relay room). Solo needs no unlock and no internet.
- **Android v1 (solo launch):** free app; Solo Mode only. Join / Play online show **coming soon**. No Play Billing yet — see [PLAY_STORE_RELEASE.md](./PLAY_STORE_RELEASE.md).

## User-facing copy

**Paywall headline:** Unlock hosting online

**Bullets:**
- Solo play stays free — unlock only when you host online.
- Passengers join for free — only the online host pays once.
- Works offline after you unlock for online hosting. No subscription.
- All five games included.

**FAQ**

| Question | Answer |
|----------|--------|
| Do I need to pay to play alone? | No. Solo Mode is free with **Play online** off. |
| Do passengers pay? | No. Only whoever turns on **Play online** needs the host unlock. |
| Do I need internet on the trip? | Solo: no. Online: yes, to create or join a room. Buy or restore needs connectivity once. |
| New phone? | Settings → Restore purchases with the same Apple ID. |
| Family Sharing? | Optional in App Store Connect — one purchase may cover family Apple IDs if enabled. |

## App Store Connect setup

Complete before TestFlight IAP testing:

1. **Agreements, Tax, and Banking** — Paid Apps Agreement must be active (required even for free apps with IAP).
2. App pricing → **Free**
3. **Features → In-App Purchases** → **+** → **Non-Consumable**
4. Reference name: `Host Unlock`
5. Product ID: `com.homolworks.backseatgames.host_unlock` (must match code exactly)
6. Price: **$0.99** (Tier 1)
7. Display name: **Host online**
8. Description: e.g. "Unlock online hosting with join codes. Solo play stays free. Passengers join free."
9. Optional: enable **Family Sharing**
10. **Review screenshot** — Apple has **two different image uploads** (see below)
11. Status: **Ready to Submit** (sandbox works before App Store approval)
12. Attach the IAP to your first app version submission

### Two image fields (different sizes)

| Field in ASC | Purpose | Required size |
|--------------|---------|---------------|
| **Image** | Promotional art on App Store (optional unless promoting IAP) | **1024 × 1024** PNG/JPG |
| **App Review Screenshot** | Shows reviewers the purchase UI; not shown on store | **App Store screenshot size** — e.g. **1290 × 2796** portrait (6.7" iPhone class) |

Do **not** upload 1024×1024 to App Review Screenshot — ASC validates against [screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications).

Generate both from a TestFlight capture:

```bash
node scripts/prepare-iap-review-screenshot.mjs
```

Outputs in `assets/branding/marketing/`:

- `iap-host-unlock-promo-1024.png` → **Image**
- `iap-host-unlock-review-1290x2796.png` → **App Review Screenshot**

For sharpest review capture, re-screenshot on device at full resolution (Side Button + Volume Up) before running the script.

## TestFlight and Sandbox

| Topic | Detail |
|-------|--------|
| Cost to testers | $0 — sandbox transactions are fake |
| Sandbox account | [App Store Connect → Users and Access → Sandbox](https://appstoreconnect.apple.com/access/testers) |
| When prompted | iOS asks for sandbox Apple ID during purchase in TestFlight |
| Physical device | Required — simulator IAP is unreliable |
| Expo Go | IAP does **not** work; use TestFlight or EAS dev client release build |
| Dev builds (`__DEV__`) | Hosting auto-unlocked for local development only |

See [TESTFLIGHT_CI.md](./TESTFLIGHT_CI.md) § Testing In-App Purchases for the step-by-step checklist.

## Implementation reference

| File | Purpose |
|------|---------|
| [`src/types/purchases.ts`](../src/types/purchases.ts) | Host + theme product IDs |
| [`src/services/iapService.ts`](../src/services/iapService.ts) | StoreKit init, purchase, restore |
| [`src/services/purchaseStorage.ts`](../src/services/purchaseStorage.ts) | AsyncStorage entitlement cache |
| [`src/store/purchaseStore.ts`](../src/store/purchaseStore.ts) | Zustand entitlement state |
| [`src/components/purchases/HostUnlockSheet.tsx`](../src/components/purchases/HostUnlockSheet.tsx) | Host paywall UI |
| [`app/store/index.tsx`](../app/store/index.tsx) | Theme Store catalog |
| [`src/utils/hostEntitlement.ts`](../src/utils/hostEntitlement.ts) | Host entitlement helpers |
| [`src/utils/themeEntitlement.ts`](../src/utils/themeEntitlement.ts) | Theme ownership helpers |

**Gate points:** home Start sign → paywall; `/host/setup` redirect; `sessionStore.hostGame()` toast guard.

## Before App Store release

Separate checklist (not blocking IAP):

- Privacy policy URL live — https://mhomol.github.io/Backseat-Games-Site/privacy.html
- Support URL — https://mhomol.github.io/Backseat-Games-Site/support.html
- App Store screenshots and description
- Privacy Nutrition Label questionnaire
- Age rating
- App Review notes (offline multiplayer, sandbox test steps)

## Holiday themes (iOS 1.5)

Purchasable **look-and-feel** packs. Classic remains free. Assets ship in the app; IAP only unlocks applying a theme on this Apple ID. The **host’s** selected theme is stamped on the session so passengers see it without buying.

| Product | Product ID | Price | Type |
|---------|------------|-------|------|
| Thanksgiving theme | `com.homolworks.backseatgames.theme_thanksgiving` | **$0.99** (Tier 1) | Non-consumable |
| Christmas theme | `com.homolworks.backseatgames.theme_christmas` | **$0.99** (Tier 1) | Non-consumable |
| Halloween theme | `com.homolworks.backseatgames.theme_halloween` | **$0.99** (Tier 1) | Non-consumable |
| Barry theme (iOS 1.7) | `com.homolworks.backseatgames.theme_barry` | — | Non-consumable |

No bundle SKU in 1.5. Family Sharing: same as host unlock if already enabled.

Barry theme IAP created in App Store Connect by Mike, Dec 2, 2026 (`com.homolworks.backseatgames.theme_barry`). Not yet attached to a version; attach it when 1.7 is submitted (target around Fri Dec 18, 2026).

### Create the Halloween IAP (browser)

Do this in App Store Connect **before** wiring the SKU in code, same as Thanksgiving/Christmas. List view **truncates** the product ID — copy-paste the full string.

1. Paid Apps Agreement still active.
2. **Apps → Backseat Games → Features → In-App Purchases → + → Non-Consumable**.
3. Reference name: `Halloween Theme` (internal only).
4. Product ID: `com.homolworks.backseatgames.theme_halloween` (must match code exactly when we add it).
5. Price: **$0.99** (Tier 1).
6. Localization display name: **Halloween**.
7. Description: e.g. “Halloween look for the whole trip — scenery, Travel Bingo sights, and Hangman. Classic stays free. Passengers see the host’s theme.”
8. Optional Family Sharing (match Thanksgiving/Christmas).
9. **App Review Screenshot** = **1290 × 2796** (or another [screenshot spec](https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications) size). Do **not** upload 1024×1024 here. Promo **Image** (1024×1024) is optional.
10. Leave status **Prepare for Submission** / **Ready to Submit**. Sandbox/TestFlight works without attaching to a version.
11. **Do not** Add for Review on the IAP until version **1.5.0** exists — Apple would review it against live 1.4.
12. When 1.5.0 is created, attach Halloween **and** Thanksgiving **and** Christmas **and** host unlock to that version.

Code SKU is `com.homolworks.backseatgames.theme_halloween`. Create the ASC product if it is not already there. Sandbox works without attaching to a version.

**Where to buy:** Home **Store** corner control, or Settings → Store. Preview before buying.

**Where to apply:** Settings → Theme. After purchase, Store may offer **Use this theme** (same preference).

**Restore:** Settings and Store restore host unlock **and** owned themes.

Create both products in App Store Connect (non-consumable, Ready to Submit) and **attach them to the 1.5.0 version**. App Review screenshots: Store catalog + Settings picker (existing screenshot-size rules in the table above).

See [HOLIDAY_THEMES.md](./HOLIDAY_THEMES.md) for art and [FEATURES.md](./FEATURES.md) for player-facing copy.

## Future

- Android Google Play Billing
- Achievements tied to local stats
- Promo codes UI
