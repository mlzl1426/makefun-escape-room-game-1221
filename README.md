# LOCKED IN THE CLOCKMAKER'S STUDY — 3 locks, a keypad, hidden-in-plain-sight clues, full inventory escape

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/mlzl1426/makefun-escape-room-game-1221/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/mlzl1426/makefun-escape-room-game-1221/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A one-room point-and-click escape game. The whole study is on screen in a
single frame — bookshelf, grandfather clock, painting, wall safe, desk, rug
and the triple-locked exit door — and every clue you need is hiding in plain
sight.

## The three locks

1. **Desk drawer** — lift the rug corner for the brass key, unlock the drawer,
   take the screwdriver and the torn note.
2. **Keypad wall safe** — the clock stopped at **7:25** and the painting frame
   is carved **VII · XXV**. The code is the hour the clock keeps: `0725`.
   Inside: the gold key.
3. **Door dial** — three bookshelf spines glow in shelf order **☀ ☾ ★**. Set
   the dial, fit the brass gear from the clock panel, turn the gold key, walk
   out into the sunlight.

## How to play

- **Mouse**: click hotspots to explore, pick up and use things. Click an
  inventory item to select it, then click where to use it.
- **Keyboard**: `1`–`6` select inventory items, `H` for a hint, digits +
  `Enter` on the keypad, `Esc` to step back from the safe/dial, `R` to restart
  after escaping.
- HUD tracks elapsed time, the three locks and your objective list; the win
  screen scores time, hints and clicks.

## Tech

Static files under `game/` (canvas, no build step, no network requests, no
libraries). `main.ts` copies `game/` + `screenshots/` to `/output` and writes
`dossier.json` via the kit's `buildDossier`. Screenshots are real browser
renders of mid-escape states (`?shot=cover|keypad|dial|win`).
