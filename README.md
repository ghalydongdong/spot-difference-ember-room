# Ember Room — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ghalydongdong/spot-difference-ember-room/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ghalydongdong/spot-difference-ember-room/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A cozy cabin room, painted twice — but the copy quietly changed seven
things. A star joined the moon, the cat raised its tail, the clock lies.
Find all seven before the fire (and the timer) goes out.

## Play

Open `game/index.html` in a desktop browser — no network, no build step.
Click either picture where they differ. Wrong clicks cost 5 seconds,
hints cost 40 points, streaks pay extra. Three rounds (Dusk, Morning,
Midnight) deal seven fresh differences each from a pool of sixteen, with
a shrinking clock. Keyboard: arrow keys move the ring, Tab switches
picture, Enter guesses, H hints, R deals a new round.

## Layout

- `game/levels.js` — the sixteen-difference pool and the three rounds
- `game/scene.js` — the canvas painter; one scene, difference toggles
- `game/game.js` — rounds, clicks, timer, hints, score, banners
- `game/index.html` + `game/style.css` — the page and its warm frame
- `main.ts` — hands `game/` and `screenshots/` in and writes the dossier

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Original art, names and code, MIT licensed. Built for the make.fun
best spot the difference game bounty.
