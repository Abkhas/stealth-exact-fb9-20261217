# THE NIGHT FERRY LEDGER

[![best stealth game](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-exact-fb9-20261217/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-exact-fb9-20261217/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200)

A top-down stealth game in a moonlit ferry customs house on its own canvas engine. Twelve rounds, 48 named wardens, eight harbor systems: tide lamps, ferry bell, rain squall, gangplank, stern sluice, brass eye, ledger desk and cork decoy.

**Tagline:** Bank the ledger. Carry the risk. Mind the ferry bell.

**Signature mechanic — BANK vs CARRY:** at any ledger desk, **BANK** the carried ledger for a safe **$180**, but the desk bell rings and every WARY warden rises **+15%**. **CARRY** it to the stern gate for **$360**, but footfall is louder and a catch loses all carried value. The next-move panel always shows both numbers and the loss.

## Play

```bash
node serve.ts
# open http://localhost:8080
```

Controls: WASD/arrows move; Shift sneak: slow, quiet steps; E take, hold to pick a lock; 1 2 3 cork · lint · pick; Mouse + click aim and toss; P / Esc pause; R restart; ENTER start; L rounds.

## Rounds

| # | Round | Kind | Par | Wardens |
|---|-------|------|-----|---------|
| 1 | The Quay Gate | stealth | 1:10.0 | 3 |
| 2 | The Manifest Office | stealth | 1:20.0 | 3 |
| 3 | The Tide Room | stealth | 1:30.0 | 3 |
| 4 | The Bonded Store | HEIST | 1:40.0 | 4 |
| 5 | The Weighbridge | stealth | 1:45.0 | 4 |
| 6 | The Passenger Shed | stealth | 1:50.0 | 4 |
| 7 | The Customs Hall | HEIST | 1:55.0 | 4 |
| 8 | The Signal Loft | stealth | 2:00.0 | 4 |
| 9 | The Chart Room | stealth | 2:05.0 | 4 |
| 10 | The Luggage Hold | HEIST | 2:10.0 | 4 |
| 11 | The Pilots' Stair | stealth | 2:15.0 | 5 |
| 12 | The Captain's Deck | HEIST | 2:20.0 | 6 |

## Systems

- **Vision and WARY** — raycast-clipped cones, amber searching and red SEEN, suspicion builds in the cone, WARY decays 15% a second.
- **Tide lamps** — the lamp-lighter pinches a lamp's light cone; relight it or slip past in the dark.
- **Ferry bell and rain squall** — timed masking windows silence your footfall; the forecast timer shows the next window.
- **Gangplank** — a rolling plank gives moving cover; boards clatter underfoot.
- **Stern sluice (stern gate)** — the bright cyan exit stays locked until the round's prize is in hand.
- **Brass eye** — a sweeping camera that calls the nearest warden to your last-seen spot.
- **Ledger desk** — take a sealed ledger, then BANK it or CARRY it.
- **Cork decoy** — toss a cork to clatter and draw a warden to the noise.

Tools: cork $25, lint $150, pick $75.

## Screenshots

The four deterministic states are available at `?shot=cover`, `?shot=seen`, `?shot=gangplank` and `?shot=title` (also F1-F4). The order is Passenger Shed near miss, Bonded Store seen, Chart Room gangplank, Title.

## Hand-in

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Static files under `game/`, no build step, no network requests. MIT licensed.
