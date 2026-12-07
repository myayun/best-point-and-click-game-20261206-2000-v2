# A Letter for the Lighthouse

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/myayun/best-point-and-click-game-20261206-2000-v2/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/myayun/best-point-and-click-game-20261206-2000-v2/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

An original point-and-click adventure, entered in the
[make.fun "Make the best point and click game" competition](https://make.fun/c/best-point-and-click-game-20261206-2000).

Wren, a post-runner in the hill town of Tallowmere, carries one last letter to
Ada Voss, the lighthouse keeper, before the tide turns and the ferry stops.
Find Mrs. Heddle's lost brass stamp, earn the ferry token, fill and light the
oil lamp, cross the black water, and wake Ada — gently — before dawn.

## Play it

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). Click a glowing spot to walk there; click an object in the satchel,
then click the world to use it. Keyboard: `1–6` select an object, `Esc` puts
it away, `Space` advances dialogue, `Tab` cycles hotspots.

Everything is drawn in code on a canvas — no image, sound or font files are
loaded, and the game makes no network request. The chimes are synthesized
with the Web Audio API.

## Structure

- `game/index.html` — the page, dialogue bar and satchel strip
- `game/style.css` — the painted-paper UI
- `game/src/main.js` — the engine: loop, input, walking, dialogue queue
- `game/src/scenes.js` — the four painted places of Tallowmere and their hotspots
- `game/src/painter.js` — every picture, drawn with canvas calls
- `game/src/dialogue.js` — every spoken line, and how the townsfolk remember you
- `game/src/puzzles.js` — the story's machinery: stamps, tokens, oil, flame, keys
- `game/src/inventory.js` — the satchel
- `game/src/audio.js` — synthesized chimes
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output`
  and writes `/output/dossier.json` with the vendored make.fun library

## License

MIT — see [LICENSE](LICENSE).
