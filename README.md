# Hushmill

[![best stealth game](https://img.shields.io/badge/make.fun-best%20stealth%20game-d8b878)](https://make.fun/c/best-stealth-game-20261216-1200)
[![7 rounds](https://img.shields.io/badge/rounds-7-d8b878)](game/src/levels/index.js)
[![29 wardens](https://img.shields.io/badge/wardens-29-ff5a6a)](game/src/levels/index.js)

A top-down stealth game in a silk mill at night on its own canvas engine. Seven rounds, 29 named wardens, six mill systems: loom beat, bell rounds, lamp-lighter, bobbin cart, sluice lift and brass eye.

**Tagline:** Walk with the looms. Pinch the lamps. Mind the bell.

**Full entry title:** Hushmill: a top-down stealth game in a silk mill at night on its own engine, 7 rounds, wardens' rounds you can learn, near misses, looms and steam that mask your steps

## Play

```bash
node serve.ts
# open http://localhost:8080
```

Controls: WASD/arrows move; Shift sneak: slow, quiet steps; E take, hold to pick a lock; 1 2 3 spool · lint · pick; Mouse + click aim and toss; P / Esc pause; R restart; ENTER start; L rounds.

## Rounds

| # | Round | Kind | Par |
|---|-------|------|-----|
| 1 | The Dye Hall | stealth | 1:10.0 |
| 2 | The Spinning Gallery | stealth | 1:25.0 |
| 3 | The Counting House | HEIST | 1:50.0 |
| 4 | The Reeling Loft | stealth | 1:35.0 |
| 5 | The Pattern Loft | HEIST | 1:55.0 |
| 6 | The Warping Shed | stealth | 1:40.0 |
| 7 | The Boiler House | HEIST | 2:00.0 |

## Screenshots

The four deterministic states are available at `?shot=reeling`, `?shot=counting`, `?shot=warping` and `?shot=title` (also F1-F4). The order is Reeling Loft, Counting House, Warping Shed, Title.

## Hand-in

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Static files under `game/`, no build step, no network requests. MIT licensed.
