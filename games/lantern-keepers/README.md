# Lantern Keepers

A browser tower defense game built with Phaser 4.2.1 and the skills in `.agents/skills`
(router → `tower-defense`, `phaser-core`, `prototype-fast`).

Fog creatures follow a marsh boardwalk to a lighthouse. Build lanterns, bells, frost braziers
and harpoons beside the path, upgrade them, and hold for 15 waves.

## Run it

Serve this folder and open it in a browser (ES modules need a server):

    python3 -m http.server 8000   # then open http://127.0.0.1:8000

## Files

| File | What it holds |
|------|---------------|
| `data.js` | All tuning: towers, enemies, waves, economy |
| `rules.js` | Game rules with no Phaser import |
| `sprites.js` | Every picture, drawn with Canvas 2D |
| `game.js` | Phaser scene, HUD and input |
| `sim.js` | A bot that plays a whole night, for balance checks |
| `rules.test.js` | `node --test` (11 tests, including a full-game balance run) |
| `curve-spec.js` | Writes `waves.json` for the tower-defense skill's curve checker |

## Checks

    node --test
    node sim.js
    node curve-spec.js && python3 ../../.agents/skills/tower-defense/scripts/td_curve_check.py waves.json

The curve checker models one reference tower, so it reports the armoured waves (7, 14) and the
boss waves (10, 15) as walls. The bot clears all of them; the bosses are the intended spikes.
