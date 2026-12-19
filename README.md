# THE NIGHT FERRY LEDGER

[![best stealth game](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-exact-fb9-20261217/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-exact-fb9-20261217/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200)

A top-down stealth game in a moonlit ferry customs house on its own canvas engine. **384 crossings · 1,152 medals · 20 cover kinds**: 48 decks × 8 tides = 384 crossings, 384 × 3 medals = 1,152, built from 12 deck templates × 4 variants with 20 cover kinds dressing every deck. **79 source modules · 8,090 lines** in `game/src/`.

**Entry title:** THE NIGHT FERRY LEDGER — BANK $180 safe or CARRY $360 to the stern gate; a catch loses all $360 — 384 crossings = 48 decks × 8 tides, 1,152 medals = 384 × 3, 20 cover kinds.

**Tagline:** BANK $180 safe, or CARRY $360 — a catch loses all $360. Mind the bell.

**Signature mechanic — BANK vs CARRY:** at a ledger desk, **BANK** the carried ledger for a safe **$180**, but the desk bell rings and every WARY warden rises **+15%**. **CARRY** it to the stern gate for **$360**, but footfall is louder and a catch loses all carried value. The NEXT MOVE strip under the board always shows both numbers and the loss.

**Belief hook:** a false bell-scent trail leads wardens to the wrong desk. The belief pill shows the lured %, the dotted trail shows the path, the wrong-spot marker shows where they are heading, and the guard memory forecast tells you how long the eyes stay away.

## Displacement build — six measured deltas

Measured by `node tools/measure-deltas.mjs --ref 891a8f5` (prior commit) and `--work` (this build):

| Metric | Prior commit 891a8f5 | This build | Delta |
|---|---|---|---|
| Board share | 848×496 = 82.81% width, 77.50% height | 864×500 = **84.38% width, 78.13% height** | +1.57 pts width, +0.63 pts height |
| Floor relative luminance | 51.90% (`#cdbb98` / `#c2ae8a` / `#dbcbaa` / `#d0be9a`) | **67.32%** (`#e6d6b4` / `#dcc9a4` / `#f0dfbc` / `#e6d3ae`) | +15.42 pts (+29.7%) |
| Player outer height | 67 px ring, 45.8 px body | **86 px ring, 56.2 px body** | +19 px ring, +10.4 px body |
| Cone saturation / edge | 74.6% composite saturation, 6.3 px edge (4.6 dark + 1.7 white) | **92.9% composite saturation, 8.6 px edge (6.2 dark + 2.4 white)** | +18.3 pts saturation, +2.3 px edge |
| Rail font size | 10.53 px average (10–14.5 px) | **12.33 px average (10–17 px)** | +1.80 px (+17.1%) |
| Scale headline | 16 px | **24 px** | +8 px (+50%) |

The older 12-round build (`54f6d90`) used a `#151214` floor and fragmented room boxes; this build is one contiguous 864×500 board with 84.38% width share and a 67.32% relative-luminance floor.

## Play

```bash
node serve.ts
# open http://localhost:8080
```

Controls: WASD/arrows move; Shift sneak: slow, quiet steps; E take, hold to pick a lock; 1 2 3 cork · lint · pick; Mouse + click aim and toss; F ring the ferry bell; P / Esc pause; R restart; ENTER start; L rounds.

## Crossings

Each of the 48 decks holds 8 tides. The 12 deck templates rotate across decks and each variant adds par time and warden pace:

| Template | Kind | Base par | Rooms |
|----------|------|----------|-------|
| Quay Gate | STEALTH | 70s | 6 |
| Manifest Office | STEALTH | 76s | 7 |
| Tide Room | STEALTH | 82s | 6 |
| Bonded Store | HEIST | 90s | 7 |
| Weighbridge | STEALTH | 96s | 6 |
| Passenger Shed | STEALTH | 100s | 7 |
| Customs Hall | HEIST | 108s | 8 |
| Chart Room | STEALTH | 114s | 7 |
| Signal Loft | STEALTH | 120s | 8 |
| Luggage Hold | HEIST | 126s | 8 |
| Pilots' Stair | STEALTH | 132s | 9 |
| Captain's Deck | HEIST | 140s | 9 |

Every crossing awards 3 medals (unseen, par time, full haul $480).

## Systems

- **Vision and WARY** — raycast-clipped cones with a white edge and dark outline, amber searching and red SEEN; suspicion builds in the cone, WARY cools 15% a second.
- **Tide lamps and lamp-lighter** — a warden pinches a lamp's light cone; relight it or slip past in the dark.
- **Ferry bell and rain squall** — timed masking windows silence your footfall; the forecast plate shows when eyes look away.
- **Gangplank** — a rolling plank gives moving cover; loose boards clatter underfoot.
- **Brass eye** — a sweeping camera that calls the nearest warden to your last-seen spot.
- **Ledger desk** — take a sealed ledger, then BANK it ($180) or CARRY it ($360); a locked back desk and a decoy wrong desk sit on the board.
- **Cork decoy and belief** — toss a cork to clatter and draw a warden to the noise or to the false scent trail.
- **Stern gate** — the bright cyan EXIT stays locked until the round's prize is in hand.

Tools: cork $25, lint $150, pick $75. Loose slips on the floor are worth $60 each.

## Verification bot

`tools/nfbot.mjs` drives the real game in headless Chrome through every crossing with a fixed-step stealth policy. Measured this session on all 384 crossings: **completed 384/384, unseen 384/384, worst peak suspicion 79.0% (round 304), average time 18.0s, average loot $365, console problems none.**

## Screenshots

The four deterministic states are available at `?shot=cover`, `?shot=forecast`, `?shot=alarm` and `?shot=title` (also F1-F4). The order is Passenger Shed cover with near miss, Pilots' Stair guard memory forecast, Pilots' Stair alarm with the $360 catch loss, Title. All four are 1024×640, distinct, and under 262,144 bytes.

## Hand-in

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Static files under `game/`, no build step, no network requests. MIT licensed.
