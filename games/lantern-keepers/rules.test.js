import test from 'node:test';
import assert from 'node:assert/strict';
import { WAVES, TOWERS, earlyBonus, clearBonus } from './data.js';
import {
  newGame, build, sell, upgrade, canBuild, sendWave, step, moveEnemy, makeEnemy, acquireTarget,
  damageFor, PATH_POINTS, PATH_LENGTH, cycleTargeting, sellValue,
} from './rules.js';
import { play } from './sim.js';

test('fast enemy keeps its travel time through sharp corners (within one tick)', () => {
  const s = newGame();
  const e = makeEnemy(s, 'skitter', 1);
  const speed = e.speed * 10, dt = 1 / 60;
  let t = 0;
  while (!moveEnemy(e, speed * dt)) t += dt;
  t += dt;
  assert.ok(Math.abs(t - PATH_LENGTH / speed) <= dt + 1e-9, `took ${t}s, expected ${PATH_LENGTH / speed}s`);
});

test('"first" targets the enemy furthest along, even if another is closer', () => {
  const tower = { x: 0, y: 0 };
  const near = { x: 10, y: 0, progress: 100, hp: 10 };
  const far = { x: 100, y: 0, progress: 900, hp: 10 };
  assert.equal(acquireTarget(tower, [near, far], 150, true, 'first'), far);
  assert.equal(acquireTarget(tower, [near, far], 150, true, 'closest'), near);
  assert.equal(acquireTarget(tower, [near, far], 150, true, 'last'), near);
});

test('ground-only towers ignore fliers', () => {
  const moth = { x: 5, y: 0, progress: 5, hp: 10, fly: true };
  assert.equal(acquireTarget({ x: 0, y: 0 }, [moth], 100, false, 'first'), null);
});

test('building is refused on the boardwalk, on a used cell and without gold', () => {
  const s = newGame();
  const [c, r] = [3, 4]; // a boardwalk cell
  assert.match(canBuild(s, c, r, 'lantern'), /boardwalk/);
  assert.ok(build(s, 2, 4, 'lantern').ok);
  assert.match(canBuild(s, 2, 4, 'lantern'), /already/);
  s.gold = 10;
  assert.match(canBuild(s, 4, 4, 'lantern'), /gold/);
});

test('armour reduces damage to a minimum of 1; harpoons pierce it', () => {
  const shell = { armor: 5 };
  assert.equal(damageFor(8, shell, false), 3);
  assert.equal(damageFor(2, shell, false), 1);
  assert.equal(damageFor(45, shell, true), 45);
});

test('sell refunds 70% of everything spent, upgrades included', () => {
  const s = newGame();
  const { tower } = build(s, 2, 4, 'lantern');
  upgrade(s, tower.id);
  assert.equal(sellValue(tower), Math.floor((50 + 45) * 0.7));
  const before = s.gold;
  sell(s, tower.id);
  assert.equal(s.gold, before + 66);
  assert.equal(s.towers.length, 0);
});

test('targeting cycles through the modes', () => {
  const s = newGame();
  const { tower } = build(s, 2, 4, 'lantern');
  assert.deepEqual([1, 2, 3, 4].map(() => cycleTargeting(s, tower.id)), ['last', 'strongest', 'closest', 'first']);
});

test('a leak costs lives and pays no bounty; clearing the wave pays the clear bonus', () => {
  const s = newGame();
  sendWave(s);
  const gold = s.gold;
  let events = [];
  while (s.waveLeft[1] > 0) events = events.concat(step(s, 1 / 30));
  assert.equal(s.lives, 20 - WAVES[0][0][1]);
  assert.equal(s.gold, gold + clearBonus(1));
  assert.ok(events.some((e) => e.type === 'clear'));
});

test('calling a wave early pays a bonus; a wave cannot be sent while spawns are pending', () => {
  const s = newGame();
  sendWave(s);
  assert.equal(sendWave(s).ok, false);
  while (s.spawns.length) step(s, 0.1);
  const g = s.gold;
  const r = sendWave(s);
  assert.ok(r.ok);
  assert.equal(r.bonus, earlyBonus(2));
  assert.equal(s.gold, g + earlyBonus(2));
});

test('the tower data is complete', () => {
  for (const [k, t] of Object.entries(TOWERS)) {
    assert.equal(t.levels.length, t.upCost.length + 1, k);
    for (const l of t.levels) assert.ok(l.dmg > 0 && l.rate > 0 && l.range > 0, k);
  }
  assert.equal(PATH_POINTS.length > 2, true);
});

test('balance: a sensible build plan survives the night, doing nothing does not', () => {
  const good = play();
  assert.equal(good.result, 'won', JSON.stringify(good.log.at(-1)));
  assert.ok(good.lives >= 5, `bot finished with only ${good.lives} lives`);
  assert.equal(play({ smart: false }).result, 'lost');
});
