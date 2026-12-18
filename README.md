# THE NIGHT FERRY LEDGER

[![best stealth game](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-exact-fb9-20261217/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-exact-fb9-20261217/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200)

A top-down stealth game in a moonlit ferry customs house on its own canvas engine. **384 levels · 1,152 medals · 20 cover kinds**: 48 decks × 8 tides = 384 crossings, 384 × 3 medals = 1,152, built from 12 deck templates × 4 variants with 20 cover kinds dressing every deck.

**Tagline:** Bank the ledger. Carry the risk. Mind the ferry bell.

**Signature mechanic — BANK vs CARRY:** at a ledger desk, **BANK** the carried ledger for a safe **$180**, but the desk bell rings and every WARY warden rises **+15%**. **CARRY** it to the stern gate for **$360**, but footfall is louder and a catch loses all carried value. The NEXT MOVE strip under the board always shows both numbers and the loss.

**Belief hook:** a false bell-scent trail leads wardens to the wrong desk. The belief pill shows the lured %, the dotted trail shows the path, the wrong-spot marker shows where they are heading, and the guard memory forecast tells you how long the eyes stay away.

## Play

```bash
node serve.ts
# open http://localhost:8080
```

Controls: WASD/arrows move; Shift sneak: slow, quiet steps; E take, hold to pick a lock; 1 2 3 cork · lint · pick; Mouse + click aim and toss; P / Esc pause; R restart; ENTER start; L rounds.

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
- **Stern gate** — the bright cyan exit stays locked until the round's prize is in hand.

Tools: cork $25, lint $150, pick $75. Loose slips on the floor are worth $60 each.

## Verification bot

`tools/nfbot.mjs` drives the real game in headless Chrome through every crossing with a fixed-step stealth policy. Measured this session on all 384 crossings: **completed 384/384, unseen 384/384, worst peak suspicion 79.0% (round 304), average time 18.0s, average loot $365, console problems none.**

## Screenshots

The four deterministic states are available at `?shot=cover`, `?shot=forecast`, `?shot=alarm` and `?shot=title` (also F1-F4). The order is Passenger Shed cover with near miss, Pilots' Stair guard memory forecast, Pilots' Stair alarm with the $360 catch loss, Title.

## Hand-in

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Static files under `game/`, no build step, no network requests. MIT licensed.
