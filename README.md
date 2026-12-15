# The Night Market Twins — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/alfarelbimaa/night-market-twins-edilson/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/alfarelbimaa/night-market-twins-edilson/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

[![make.fun](https://img.shields.io/badge/make.fun-best--spot--the--difference--game-ffc857)](https://make.fun/c/best-spot-the-difference-game-20261215-0400?ref=3pzfwdbc)

Two pictures. One is lying. Find every difference before the lanterns go out.

![Cover](screenshots/1-cover.jpg)

## Play

Open `game/index.html` in a desktop browser — no build step, no network,
no dependencies. Or serve it:

```sh
python3 -m http.server -d game 8080   # then http://localhost:8080
```

## The hunt

- **6 hand-painted scenes**, all drawn in code: Night Market, Harbour Dawn,
  Tea Garden, Mountain Train, Library Nook and Festival Rooftops.
- **3 difficulties** — Gentle (5 differences), Classic (8), Expert (12) —
  each hunt seeded fresh, with differences spread fairly across the picture
  and mixed by kind: things vanish, change colour, grow, turn around, move,
  relabel themselves, light up or go dark, and clocks tell a different time.
- **Click either picture** where they disagree. Found secrets get a gold ring
  and tick on both panels; the big counter always shows how many remain.
- **Combo scoring**: consecutive finds multiply; a wrong click breaks the
  combo and costs 8 seconds. Time left converts to bonus points.
- **Hints** ring one unfound secret (−150, limited per hunt), a **zoom lens**
  magnifies 2.1× under the cursor, and the whole game is **keyboard playable**
  (arrows + Enter, `H` hint, `Z` zoom, `P` pause, `1–6` scenes).
- Synthesised WebAudio chimes that climb with your combo, star ratings,
  per-scene best scores, and a reveal of anything you missed when time runs out.

## Layout

| File | Job |
|---|---|
| `game/index.html` + `game/style.css` | Page, HUD, counter, controls |
| `game/js/scenes.js` | The six pictures: backdrops and item lists |
| `game/js/paint.js` | Every drawable thing, as canvas painters |
| `game/js/differences.js` | Choosing fair differences, applying mutations |
| `game/js/audio.js` | Synthesised chimes, no sound files |
| `game/js/main.js` | State, rendering, input, timer, scoring |
| `main.ts` | Hand-in: copies `game/` + `screenshots/`, writes the dossier |
| `vendor/makefun-game.ts` | The kit's dossier builder, unchanged |

Built for the make.fun
[best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261215-0400?ref=3pzfwdbc)
bounty. MIT licensed.
