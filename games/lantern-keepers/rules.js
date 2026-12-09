// Lantern Keepers — game rules. No Phaser import: runs under `node --test` (phaser-core skill, step 2).
import {
  TILE, COLS, ROWS, PATH, LIGHTHOUSE, POOLS, START, SELL_REFUND, HP_GROWTH, BOUNTY_GROWTH,
  TOWERS, ENEMIES, WAVES, GROUP_GAP, clearBonus, earlyBonus,
} from './data.js';

export const TARGET_MODES = ['first', 'last', 'strongest', 'closest'];
export const cellCenter = (c, r) => ({ x: (c + 0.5) * TILE, y: (r + 0.5) * TILE });
export const PATH_POINTS = PATH.map(([c, r]) => cellCenter(c, r));
export const PATH_LENGTH = PATH_POINTS.slice(1).reduce((s, p, i) => s + dist(PATH_POINTS[i], p), 0);

export function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
const key = (c, r) => c + ',' + r;

// Every grid cell the boardwalk crosses, plus pools and the lighthouse, is unbuildable.
export const BLOCKED = (() => {
  const set = new Set();
  for (let i = 1; i < PATH.length; i++) {
    let [c, r] = PATH[i - 1];
    const [c2, r2] = PATH[i];
    while (true) {
      if (c >= 0 && c < COLS && r >= 0 && r < ROWS) set.add(key(c, r));
      if (c === c2 && r === r2) break;
      c += Math.sign(c2 - c); r += Math.sign(r2 - r);
    }
  }
  for (const [c, r] of POOLS) set.add(key(c, r));
  set.add(key(...LIGHTHOUSE));
  return set;
})();
export const isPathCell = (c, r) => BLOCKED.has(key(c, r));

export function newGame() {
  return {
    gold: START.gold, lives: START.lives, wave: 0, time: 0, nextId: 1,
    enemies: [], towers: [], spawns: [], waveLeft: {}, over: null, kills: 0,
  };
}

export function towerStats(t) { return { ...TOWERS[t.type], ...TOWERS[t.type].levels[t.level] }; }
export function upgradeCost(t) { return TOWERS[t.type].upCost[t.level] ?? null; }
export function sellValue(t) { return Math.floor(t.spent * SELL_REFUND); }
export const towerAt = (s, c, r) => s.towers.find((t) => t.c === c && t.r === r);

/** Returns '' if allowed, otherwise the reason shown to the player. */
export function canBuild(s, c, r, type) {
  if (s.over) return 'The night is over.';
  if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return 'Off the map.';
  if (BLOCKED.has(key(c, r))) return 'Cannot build on the boardwalk or water.';
  if (towerAt(s, c, r)) return 'Something already stands here.';
  if (s.gold < TOWERS[type].cost) return `Need ${TOWERS[type].cost} gold.`;
  return '';
}

export function build(s, c, r, type) {
  const why = canBuild(s, c, r, type);
  if (why) return { ok: false, why };
  const { x, y } = cellCenter(c, r);
  const t = { id: s.nextId++, type, c, r, x, y, level: 0, cd: 0, mode: 'first', spent: TOWERS[type].cost, angle: 0 };
  s.gold -= TOWERS[type].cost;
  s.towers.push(t);
  return { ok: true, tower: t };
}

export function upgrade(s, id) {
  const t = s.towers.find((x) => x.id === id);
  const cost = t && upgradeCost(t);
  if (!t || cost == null) return { ok: false, why: 'Fully upgraded.' };
  if (s.gold < cost) return { ok: false, why: `Need ${cost} gold.` };
  s.gold -= cost; t.spent += cost; t.level++;
  return { ok: true };
}

export function sell(s, id) {
  const i = s.towers.findIndex((x) => x.id === id);
  if (i < 0) return 0;
  const v = sellValue(s.towers[i]);
  s.gold += v; s.towers.splice(i, 1);
  return v;
}

export function cycleTargeting(s, id) {
  const t = s.towers.find((x) => x.id === id);
  if (t) t.mode = TARGET_MODES[(TARGET_MODES.indexOf(t.mode) + 1) % TARGET_MODES.length];
  return t?.mode;
}

export const spawnsPending = (s) => s.spawns.length > 0;
export const canSendWave = (s) => !s.over && s.wave < WAVES.length && !spawnsPending(s);
export const nextWaveTypes = (s) => (WAVES[s.wave] ? [...new Set(WAVES[s.wave].map((g) => g[0]))] : []);

/** Queues the next wave. Calling it while enemies are still out pays an early bonus. */
export function sendWave(s) {
  if (!canSendWave(s)) return { ok: false, bonus: 0 };
  const busy = s.enemies.length > 0;
  s.wave++;
  const w = s.wave;
  let at = s.time, total = 0;
  for (const [type, count, spacing] of WAVES[w - 1]) {
    for (let i = 0; i < count; i++) s.spawns.push({ at: at + i * spacing, type, wave: w });
    at += (count - 1) * spacing + GROUP_GAP;
    total += count;
  }
  s.spawns.sort((a, b) => a.at - b.at);
  s.waveLeft[w] = total;
  const bonus = busy ? earlyBonus(w) : 0;
  s.gold += bonus;
  return { ok: true, bonus };
}

export function makeEnemy(s, type, wave) {
  const d = ENEMIES[type];
  const hp = Math.round(d.hp * HP_GROWTH ** (wave - 1));
  const p = PATH_POINTS[0];
  return {
    id: s.nextId++, type, wave, hp, maxHp: hp, speed: d.speed, armor: d.armor, fly: !!d.fly,
    lives: d.lives, bounty: Math.round(d.bounty * (1 + BOUNTY_GROWTH * (wave - 1))),
    x: p.x, y: p.y, wp: 1, progress: 0, slowUntil: 0, slow: 0,
  };
}

/** Moves along the waypoints, carrying leftover distance past corners. Returns true on a leak. */
export function moveEnemy(e, distance, pts = PATH_POINTS) {
  let remaining = distance;
  while (remaining > 0) {
    const target = pts[e.wp];
    const toGo = Math.hypot(target.x - e.x, target.y - e.y);
    if (toGo > remaining) {
      e.x += ((target.x - e.x) / toGo) * remaining;
      e.y += ((target.y - e.y) / toGo) * remaining;
      e.progress += remaining;
      return false;
    }
    e.x = target.x; e.y = target.y;
    e.progress += toGo; remaining -= toGo;
    e.wp++;
    if (e.wp >= pts.length) return true;
  }
  return false;
}

export function acquireTarget(t, enemies, range, air, mode) {
  let best = null, score = -Infinity;
  for (const e of enemies) {
    if (e.hp <= 0 || (e.fly && !air) || dist(t, e) > range) continue;
    const v = mode === 'last' ? -e.progress : mode === 'strongest' ? e.hp : mode === 'closest' ? -dist(t, e) : e.progress;
    if (v > score) { score = v; best = e; }
  }
  return best;
}

export function damageFor(raw, e, pierce) { return pierce ? raw : Math.max(1, raw - e.armor); }

function hurt(s, e, raw, pierce, ev) {
  if (e.hp <= 0) return;
  e.hp -= damageFor(raw, e, pierce);
  if (e.hp <= 0) {
    s.gold += e.bounty; s.kills++;
    ev.push({ type: 'kill', x: e.x, y: e.y, bounty: e.bounty, enemy: e.type, boss: ENEMIES[e.type].boss });
  }
}

function finishEnemy(s, e, ev) {
  s.waveLeft[e.wave]--;
  if (s.waveLeft[e.wave] === 0) {
    const bonus = clearBonus(e.wave);
    s.gold += bonus;
    ev.push({ type: 'clear', wave: e.wave, bonus });
  }
}

/** Advances the game by dt seconds and returns the events the scene should draw. */
export function step(s, dt) {
  const ev = [];
  if (s.over) return ev;
  s.time += dt;

  while (s.spawns.length && s.spawns[0].at <= s.time) {
    const sp = s.spawns.shift();
    s.enemies.push(makeEnemy(s, sp.type, sp.wave));
  }

  for (const e of s.enemies) {
    const slowed = s.time < e.slowUntil ? 1 - e.slow : 1;
    if (moveEnemy(e, e.speed * slowed * dt)) {
      e.leaked = true;
      s.lives = Math.max(0, s.lives - e.lives);
      ev.push({ type: 'leak', lives: e.lives, enemy: e.type });
    }
  }

  for (const t of s.towers) {
    t.cd -= dt;
    if (t.cd > 0) continue;
    const st = towerStats(t);
    const alive = s.enemies.filter((e) => !e.leaked && e.hp > 0);
    if (st.kind === 'pulse') {
      const hit = alive.filter((e) => dist(t, e) <= st.range);
      if (!hit.length) continue;
      for (const e of hit) {
        e.slow = Math.max(s.time < e.slowUntil ? e.slow : 0, st.slow);
        e.slowUntil = s.time + st.slowTime;
        hurt(s, e, st.dmg, false, ev);
      }
      ev.push({ type: 'pulse', x: t.x, y: t.y, r: st.range, tower: t.id });
    } else {
      const e = acquireTarget(t, alive, st.range, st.air, t.mode);
      if (!e) continue;
      t.angle = Math.atan2(e.y - t.y, e.x - t.x);
      if (st.kind === 'splash') {
        for (const o of alive) if (!o.fly && dist(o, e) <= st.splash) hurt(s, o, st.dmg, false, ev);
        ev.push({ type: 'splash', x: e.x, y: e.y, r: st.splash, from: t.id });
      } else {
        hurt(s, e, st.dmg, !!st.pierce, ev);
        ev.push({ type: 'shot', x1: t.x, y1: t.y, x2: e.x, y2: e.y, tower: t.type });
      }
    }
    t.cd = 1 / st.rate;
  }

  const gone = s.enemies.filter((e) => e.leaked || e.hp <= 0);
  s.enemies = s.enemies.filter((e) => !e.leaked && e.hp > 0);
  for (const e of gone) finishEnemy(s, e, ev);

  if (s.lives <= 0) { s.over = 'lost'; ev.push({ type: 'lost' }); }
  else if (s.wave === WAVES.length && !s.spawns.length && !s.enemies.length) { s.over = 'won'; ev.push({ type: 'won' }); }
  return ev;
}
