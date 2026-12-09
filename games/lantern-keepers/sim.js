// Headless balance bot: plays a whole night with a simple build plan. Used by tests and `node sim.js`.
import { WAVES, TOWERS, COLS, ROWS } from './data.js';
import { newGame, build, upgrade, sendWave, step, canBuild, PATH_POINTS, dist, cellCenter } from './rules.js';

// Cells ranked by how much boardwalk lies within 110 px: corners first.
export function rankedCells() {
  const cells = [];
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
    const p = cellCenter(c, r);
    let cover = 0;
    for (let i = 1; i < PATH_POINTS.length; i++) {
      const a = PATH_POINTS[i - 1], b = PATH_POINTS[i], n = Math.ceil(dist(a, b) / 10);
      for (let k = 0; k < n; k++) {
        const q = { x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n };
        if (dist(p, q) <= 110) cover++;
      }
    }
    cells.push({ c, r, cover });
  }
  return cells.sort((a, b) => b.cover - a.cover);
}

const PLAN = ['lantern', 'lantern', 'bell', 'frost', 'lantern', 'harpoon', 'bell', 'lantern', 'harpoon', 'frost', 'lantern', 'harpoon'];

export function play({ smart = true, speedStep = 1 / 30 } = {}) {
  const s = newGame();
  const cells = rankedCells();
  let planIdx = 0;
  const spend = () => {
    if (!smart) return;
    for (let guard = 0; guard < 40; guard++) {
      const type = PLAN[planIdx % PLAN.length];
      const cell = cells.find((x) => !canBuild(s, x.c, x.r, type));
      if (cell && s.gold >= TOWERS[type].cost && planIdx < 14) { build(s, cell.c, cell.r, type); planIdx++; continue; }
      const t = s.towers.filter((x) => x.level < 2).sort((a, b) => a.level - b.level)[0];
      if (t && upgrade(s, t.id).ok) continue;
      break;
    }
  };
  const log = [];
  while (!s.over) {
    spend();
    if (!s.enemies.length && !s.spawns.length) {
      if (!sendWave(s).ok) break;
      log.push({ wave: s.wave, livesBefore: s.lives, gold: s.gold, towers: s.towers.length });
    }
    step(s, speedStep);
  }
  return { result: s.over, lives: s.lives, wave: s.wave, kills: s.kills, log };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = play();
  for (const l of r.log) console.log(`wave ${String(l.wave).padStart(2)}  lives ${String(l.livesBefore).padStart(2)}  gold ${String(l.gold).padStart(4)}  towers ${l.towers}`);
  console.log(`result: ${r.result}, lives left ${r.lives}, wave ${r.wave}/${WAVES.length}, kills ${r.kills}`);
}
