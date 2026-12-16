# The Conductor's Lie — 18 Houses, 216 Slips, 4 Suspects

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Zeetian5/the-conductors-lie/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Zeetian5/the-conductors-lie/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game built for make.fun's bounty. Two houses side
by side — each a cross-section of **3 floors plus a terrace** — and
someone has slipped 12 changes into the twin. Find every slip, read
**Conductor Marla's log**, then accuse one of **4 suspects** with clue cards.

## The recipe

- **Cross-section composition** — terrace, bedrooms, kitchen and
  parlour stacked in twin dominant panels, big readable objects, no flat
  buffet of tiny props.
- **Giant orange counter** — "6 LEFT" readable in three seconds.
- **Meta on the cover** — three lights (Dawn / Noon / Night),
  Conductor Marla's named log, 6 slip types with live counts, 4 suspects
  with clue cards.
- **Real claims** — 18 houses · 216 slips · 4 suspects per house.
- **Audited rings** — every gold ring sits exactly on an object that
  unmistakably differs (vanished outright, grown 1.6×, opposite-hue
  recolour of the whole body, 36px shift, mirrored-and-leaning flip, big
  gold star), verified 12/12 in all 18 houses by `sim-test.mjs`. The
  ring number is the found order and matches Conductor Marla's log entry
  (floor + object + slip type) for that ring.

## Slip types

Vanished · Recoloured · Shifted · Resized · Flipped · Marked — each type
appears exactly twice per house, three slips on every level.

## Play

Open `game/index.html`, or run `node serve.ts` and visit the printed URL.
Click a difference in either house. Keys: `H` hint, `L` three lights,
`A` album, `M` mode (Classic/Blitz/Zen/Accuse), `D` difficulty,
`1–4` accuse, `N` next house.

## Verify

`node sim-test.mjs` — ring audit, full hunts, accusation, hints, lights.
