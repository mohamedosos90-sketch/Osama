// Lantern Keepers — Phaser 4 scene and HTML tray. Rules live in rules.js; this file only draws and wires input.
import * as D from './data.js';
import * as R from './rules.js';
import { TOWER_ART, ENEMY_ART, ENEMY_SIZE, harpoonArm, drawBoard } from './sprites.js';

{
const $ = (id) => document.getElementById(id);
const W = D.COLS * D.TILE, H = D.ROWS * D.TILE, TS = 64, STEP = 1 / 60;
const TIPS = {
  wisp: 'drifts slowly; any lamp will do.',
  skitter: 'very fast. Frost braziers slow it down.',
  shellback: 'armoured shell blunts small hits. Harpoons pierce it.',
  moth: 'flies over the reeds. Bells cannot reach it.',
  gnat: 'comes in swarms. A bell hits many at once.',
  leviathan: 'a boss: huge, armoured, and costs 10 lives if it reaches the light.',
};
const SPEEDS = [1, 2, 3];

let S = R.newGame();
const ui = { pick: null, sel: null, speed: 1, paused: false, started: false, hover: null, pending: null, infoSig: '' };
let best = 0;
try { best = +localStorage.getItem('lantern-keepers-best') || 0; } catch { /* storage unavailable */ }

function paint(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
const towerCanvas = (type) => paint(TS, TS, (ctx) => {
  TOWER_ART[type](ctx, TS);
  if (type === 'harpoon') { ctx.save(); ctx.translate(0, -8); ctx.translate(TS / 2, TS / 2); ctx.rotate(-0.5); ctx.translate(-TS / 2, -TS / 2); harpoonArm(ctx, TS); ctx.restore(); }
});

// ---------- HTML tray ----------
$('shelf').innerHTML = D.TOWER_ORDER.map((k, i) => `
  <button class="tw" data-t="${k}" aria-pressed="false" title="${D.TOWERS[k].role}">
    <kbd>${i + 1}</kbd><img alt="" src="${towerCanvas(k).toDataURL()}">
    <span class="n">${D.TOWERS[k].name}</span><span class="c">${D.TOWERS[k].cost} gold</span>
  </button>`).join('');

function say(text, warn = false) { const m = $('msg'); m.textContent = text; m.classList.toggle('warn', warn); }
function pick(type) {
  ui.pick = ui.pick === type ? null : type; ui.sel = null; ui.pending = null;
  if (ui.pick) say(`${D.TOWERS[type].name}: ${D.TOWERS[type].role} Click a grass tile to build.`);
}
function selected() { return S.towers.find((t) => t.id === ui.sel); }
function doUpgrade() { const t = selected(); if (!t) return; const r = R.upgrade(S, t.id); say(r.ok ? `${D.TOWERS[t.type].name} upgraded to level ${t.level + 1}.` : r.why, !r.ok); }
function doSell() { const t = selected(); if (!t) return; say(`Sold for ${R.sell(S, t.id)} gold.`); ui.sel = null; }
function doTarget() { const t = selected(); if (t) say(`Now targeting the ${R.cycleTargeting(S, t.id)} enemy.`); }
function doSend() {
  if (!ui.started) return;
  const r = R.sendWave(S);
  if (r.ok) say(`Wave ${S.wave} is coming${r.bonus ? `. Early call bonus: +${r.bonus} gold` : ''}.`);
}
function cycleSpeed() { ui.speed = SPEEDS[(SPEEDS.indexOf(ui.speed) + 1) % SPEEDS.length]; $('speed').textContent = `Speed ${ui.speed}×`; }
function togglePause() { ui.paused = !ui.paused; $('pause').textContent = ui.paused ? 'Resume' : 'Pause'; say(ui.paused ? 'Paused.' : ''); }

$('shelf').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) pick(b.dataset.t); });
$('send').addEventListener('click', doSend);
$('speed').addEventListener('click', cycleSpeed);
$('pause').addEventListener('click', togglePause);
$('info').addEventListener('click', (e) => {
  const a = e.target.closest('[data-act]')?.dataset.act;
  if (a === 'up') doUpgrade(); else if (a === 'sell') doSell(); else if (a === 'target') doTarget();
});
$('begin').addEventListener('click', () => { ui.started = true; $('intro').hidden = true; say('Pick a lamp from the shelf, build beside the boardwalk, then send wave 1.'); });
$('again').addEventListener('click', restart);
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k >= '1' && k <= '4') pick(D.TOWER_ORDER[+k - 1]);
  else if (k === 'escape') { ui.pick = null; ui.sel = null; ui.pending = null; say(''); }
  else if (k === ' ' && e.target === document.body) { e.preventDefault(); if (!ui.started) $('begin').click(); else doSend(); }
  else if (k === 'f') cycleSpeed();
  else if (k === 'p') togglePause();
  else if (k === 'u') doUpgrade();
  else if (k === 's') doSell();
  else if (k === 't') doTarget();
});

function waveText(i) {
  return D.WAVES[i].map(([t, n]) => `<b>${D.ENEMIES[t].name}</b> × ${n}`).join(', ');
}
function renderInfo() {
  const t = selected();
  let sig, html;
  if (t) {
    const st = R.towerStats(t), up = R.upgradeCost(t);
    sig = ['t', t.id, t.level, t.mode, S.gold >= (up ?? Infinity)].join();
    html = `<h3>${st.name} · level ${t.level + 1} of 3</h3><p>${st.role}</p>
      <div class="nums"><span>Damage <b>${st.dmg}</b></span><span>Shots/s <b>${st.rate}</b></span><span>Range <b>${st.range}</b></span>${st.slow ? `<span>Slow <b>${Math.round(st.slow * 100)}%</b></span>` : ''}</div>
      <div class="row">
        <button data-act="up" ${up == null || S.gold < up ? 'disabled' : ''}>${up == null ? 'Fully upgraded' : `Upgrade · ${up} gold`}</button>
        ${st.kind === 'pulse' ? '' : `<button data-act="target">Target: ${t.mode}</button>`}
        <button data-act="sell">Sell · +${R.sellValue(t)}</button>
      </div>`;
  } else if (ui.pick) {
    const d = D.TOWERS[ui.pick], l = d.levels[0];
    sig = 'p' + ui.pick;
    html = `<h3>${d.name} · ${d.cost} gold</h3><p>${d.role}</p>
      <div class="nums"><span>Damage <b>${l.dmg}</b></span><span>Shots/s <b>${l.rate}</b></span><span>Range <b>${l.range}</b></span></div>
      <p>Click grass beside the boardwalk to build. On a touch screen, tap twice. Press Esc to cancel.</p>`;
  } else if (S.wave < D.WAVES.length) {
    const seen = new Set(D.WAVES.slice(0, S.wave).flat().map((g) => g[0]));
    const fresh = [...new Set(D.WAVES[S.wave].map((g) => g[0]))].filter((x) => !seen.has(x));
    sig = 'n' + S.wave;
    html = `<h3>Next: wave ${S.wave + 1}</h3><p class="preview">${waveText(S.wave)}</p>
      ${fresh.map((x) => `<p class="preview">New: <b>${D.ENEMIES[x].name}</b>, ${TIPS[x]}</p>`).join('')}`;
  } else {
    sig = 'last';
    html = '<h3>Last wave is out</h3><p>Hold the boardwalk until the fog is gone.</p>';
  }
  if (sig !== ui.infoSig) { ui.infoSig = sig; $('info').innerHTML = html; }
}

const shown = {};
function setText(id, v) { if (shown[id] !== v) { shown[id] = v; $(id).textContent = v; } }
function hud() {
  setText('lives', String(S.lives));
  setText('gold', String(S.gold));
  setText('wave', `${S.wave} / ${D.WAVES.length}`);
  const busy = S.enemies.length > 0;
  setText('send', S.wave >= D.WAVES.length ? 'All waves sent' : `Send wave ${S.wave + 1}${busy && R.canSendWave(S) ? ` (+${D.earlyBonus(S.wave + 1)})` : ''}`);
  $('send').disabled = !ui.started || !R.canSendWave(S);
  for (const b of $('shelf').children) {
    b.classList.toggle('poor', S.gold < D.TOWERS[b.dataset.t].cost);
    b.setAttribute('aria-pressed', String(ui.pick === b.dataset.t));
  }
  renderInfo();
}

function showEnd() {
  const won = S.over === 'won';
  if (S.wave > best) { best = S.wave; try { localStorage.setItem('lantern-keepers-best', String(best)); } catch { /* ignore */ } }
  $('end-title').textContent = won ? 'The lighthouse stands' : 'The fog took the light';
  $('end-text').textContent = won
    ? `All ${D.WAVES.length} waves held with ${S.lives} ${S.lives === 1 ? 'life' : 'lives'} left and ${S.kills} ${S.kills === 1 ? 'creature' : 'creatures'} turned back.`
    : `You held until wave ${S.wave} of ${D.WAVES.length} and turned back ${S.kills} ${S.kills === 1 ? 'creature' : 'creatures'}. Best so far: wave ${best}.`;
  $('end').hidden = false;
}

function restart() {
  S = R.newGame();
  Object.assign(ui, { pick: null, sel: null, pending: null, paused: false, infoSig: '' });
  $('pause').textContent = 'Pause';
  $('end').hidden = true;
  scene?.reset();
  say('A new night. Build, then send wave 1.');
}

// ---------- Phaser scene ----------
let scene;
class Marsh extends Phaser.Scene {
  constructor() { super('marsh'); }

  create() {
    scene = this;
    const tex = (key, w, h, fn) => { if (!this.textures.exists(key)) this.textures.addCanvas(key, paint(w, h, fn)); };
    tex('board', W, H, (ctx) => drawBoard(ctx, { W, H, TILE: D.TILE, PATH: D.PATH, POOLS: D.POOLS, LIGHTHOUSE: D.LIGHTHOUSE }));
    for (const k of D.TOWER_ORDER) tex('t-' + k, TS, TS, (ctx) => TOWER_ART[k](ctx, TS));
    tex('arm', TS, TS, (ctx) => harpoonArm(ctx, TS));
    for (const k in ENEMY_ART) tex('e-' + k, ENEMY_SIZE[k], ENEMY_SIZE[k], (ctx) => ENEMY_ART[k](ctx, ENEMY_SIZE[k]));
    tex('glow', 128, 128, (ctx) => { const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); });
    tex('beam', 520, 200, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 520, 0); g.addColorStop(0, 'rgba(255,240,190,.75)'); g.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 96); ctx.lineTo(520, 0); ctx.lineTo(520, 200); ctx.lineTo(0, 104); ctx.fill();
    });

    this.add.image(0, 0, 'board').setOrigin(0);
    const lh = R.cellCenter(...D.LIGHTHOUSE);
    this.beam = this.add.image(lh.x, lh.y - 16, 'beam').setOrigin(0, 0.5).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.28);
    this.rangeG = this.add.graphics();
    this.towerLayer = this.add.layer();
    this.enemyLayer = this.add.layer();
    this.fxG = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
    this.barG = this.add.graphics();
    this.ghost = this.add.image(0, 0, 't-lantern').setAlpha(0.6).setVisible(false);
    this.towerViews = new Map();
    this.enemyViews = new Map();
    this.fx = [];
    this.acc = 0;

    this.input.on('pointermove', (p) => { ui.hover = this.cellAt(p); });
    this.input.on('pointerout', () => { ui.hover = null; });
    this.input.on('pointerdown', (p) => this.tap(this.cellAt(p), p.wasTouch));
  }

  cellAt(p) {
    const c = Math.floor(p.worldX / D.TILE), r = Math.floor(p.worldY / D.TILE);
    return c >= 0 && r >= 0 && c < D.COLS && r < D.ROWS ? { c, r } : null;
  }

  tap(cell, touch) {
    if (!cell || !ui.started || S.over) return;
    const { c, r } = cell;
    if (ui.pick) {
      const existing = R.towerAt(S, c, r);
      if (existing) { ui.sel = existing.id; ui.pick = null; return; }
      const why = R.canBuild(S, c, r, ui.pick);
      if (why) { say(why, true); ui.pending = null; return; }
      if (touch && (ui.pending?.c !== c || ui.pending?.r !== r)) { ui.pending = { c, r }; ui.hover = cell; say('Tap the same tile again to build.'); return; }
      const res = R.build(S, c, r, ui.pick);
      ui.pending = null;
      say(`${D.TOWERS[ui.pick].name} built.`);
      this.fx.push({ k: 'ring', x: res.tower.x, y: res.tower.y, r: 34, color: 0xffd36b, age: 0, life: 0.4 });
      if (S.gold < D.TOWERS[ui.pick].cost) ui.pick = null;
      return;
    }
    const t = R.towerAt(S, c, r);
    ui.sel = t ? t.id : null;
    if (!t) say('');
  }

  reset() {
    for (const v of this.towerViews.values()) v.forEach((o) => o.destroy());
    for (const v of this.enemyViews.values()) v.destroy();
    this.towerViews.clear(); this.enemyViews.clear(); this.fx = []; this.acc = 0;
  }

  handle(events) {
    for (const e of events) {
      if (e.type === 'shot') this.fx.push({ k: 'line', x1: e.x1, y1: e.y1 - 12, x2: e.x2, y2: e.y2, color: e.tower === 'harpoon' ? 0xf2efe6 : 0xffd36b, w: e.tower === 'harpoon' ? 3 : 2, age: 0, life: 0.12 });
      else if (e.type === 'splash') { this.fx.push({ k: 'ring', x: e.x, y: e.y, r: e.r, color: 0xe3b25c, age: 0, life: 0.3 }); this.swing(e.from); }
      else if (e.type === 'pulse') this.fx.push({ k: 'ring', x: e.x, y: e.y, r: e.r, color: 0x7fd6ff, age: 0, life: 0.4 });
      else if (e.type === 'kill') {
        this.fx.push({ k: 'ring', x: e.x, y: e.y, r: e.boss ? 80 : 22, color: 0xc9c2f2, age: 0, life: 0.35 });
        if (e.bounty >= 4 && this.fx.length < 80) this.floatText(e.x, e.y, `+${e.bounty}`);
        if (e.boss) this.cameras.main.shake(300, 0.01);
      } else if (e.type === 'leak') {
        this.cameras.main.shake(180, 0.006);
        const el = $('s-lives'); el.classList.remove('hurt'); void el.offsetWidth; el.classList.add('hurt');
        say(`A ${D.ENEMIES[e.enemy].name.toLowerCase()} reached the lighthouse. −${e.lives} ${e.lives > 1 ? 'lives' : 'life'}.`, true);
      } else if (e.type === 'clear') say(`Wave ${e.wave} cleared. +${e.bonus} gold.`);
      else if (e.type === 'won' || e.type === 'lost') showEnd();
    }
  }

  swing(id) { const v = this.towerViews.get(id); if (v) this.tweens.add({ targets: v[0], angle: { from: -12, to: 0 }, duration: 260, ease: 'Back.easeOut' }); }

  floatText(x, y, text) {
    const t = this.add.text(x, y - 10, text, { fontFamily: 'Atkinson Hyperlegible, sans-serif', fontSize: '15px', color: '#ffd36b', stroke: '#0c1f19', strokeThickness: 3 }).setOrigin(0.5);
    this.tweens.add({ targets: t, y: y - 38, alpha: 0, duration: 700, ease: 'Cubic.easeOut', onComplete: () => t.destroy() });
  }

  syncTowers(time) {
    const live = new Set();
    for (const t of S.towers) {
      live.add(t.id);
      let v = this.towerViews.get(t.id);
      if (!v) {
        const glowColor = { lantern: 0xffd36b, frost: 0x7fd6ff, bell: 0xe3b25c, harpoon: 0xf2efe6 }[t.type];
        const glow = this.add.image(t.x, t.y - 10, 'glow').setTint(glowColor).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.35);
        const body = this.add.image(t.x, t.y - 6, 't-' + t.type);
        v = [body, glow];
        if (t.type === 'harpoon') v.push(this.add.image(t.x, t.y - 4, 'arm'));
        this.towerLayer.add([glow, ...v.filter((o) => o !== glow)]);
        this.towerViews.set(t.id, v);
      }
      const s = 1 + t.level * 0.08;
      v[0].setScale(s);
      v[1].setScale(0.9 + t.level * 0.2 + Math.sin(time / 400 + t.id) * 0.05);
      if (v[2]) v[2].setRotation(t.angle).setScale(s);
    }
    for (const [id, v] of this.towerViews) if (!live.has(id)) { v.forEach((o) => o.destroy()); this.towerViews.delete(id); }
  }

  syncEnemies(time) {
    const live = new Set();
    this.barG.clear();
    for (const e of S.enemies) {
      live.add(e.id);
      let sp = this.enemyViews.get(e.id);
      if (!sp) { sp = this.add.image(e.x, e.y, 'e-' + e.type); sp.lastX = e.x; this.enemyLayer.add(sp); this.enemyViews.set(e.id, sp); }
      const bob = e.fly ? Math.sin(time / 180 + e.id) * 5 - 8 : e.type === 'wisp' || e.type === 'leviathan' ? Math.sin(time / 300 + e.id) * 3 : 0;
      if (Math.abs(e.x - sp.lastX) > 0.5) sp.setFlipX(e.type === 'shellback' || e.type === 'leviathan' ? e.x < sp.lastX : e.x > sp.lastX);
      sp.lastX = e.x;
      sp.setPosition(e.x, e.y + bob);
      if (S.time < e.slowUntil) sp.setTint(0xaee8ff); else sp.clearTint();
      if (e.hp < e.maxHp) {
        const w = e.type === 'leviathan' ? 70 : 30, y = e.y + bob - ENEMY_SIZE[e.type] / 2 - 4;
        this.barG.fillStyle(0x0c1f19, 0.85).fillRect(e.x - w / 2 - 1, y - 1, w + 2, 6);
        this.barG.fillStyle(e.hp / e.maxHp > 0.4 ? 0x9be37a : 0xff8a7a, 1).fillRect(e.x - w / 2, y, (w * e.hp) / e.maxHp, 4);
      }
    }
    for (const [id, sp] of this.enemyViews) if (!live.has(id)) { sp.destroy(); this.enemyViews.delete(id); }
  }

  drawOverlay() {
    const g = this.rangeG; g.clear();
    const t = selected();
    if (t) { const st = R.towerStats(t); g.fillStyle(0xffd36b, 0.08).fillCircle(t.x, t.y, st.range).lineStyle(2, 0xffd36b, 0.7).strokeCircle(t.x, t.y, st.range); }
    for (const tw of S.towers) for (let i = 0; i <= tw.level; i++) g.fillStyle(0xffd36b, 1).fillCircle(tw.x - 8 + i * 8, tw.y + 22, 2.5);
    const cell = ui.pending ?? ui.hover;
    if (ui.pick && cell) {
      const { x, y } = R.cellCenter(cell.c, cell.r), ok = !R.canBuild(S, cell.c, cell.r, ui.pick), range = D.TOWERS[ui.pick].levels[0].range;
      g.fillStyle(ok ? 0x9be37a : 0xff8a7a, 0.18).fillRect(x - D.TILE / 2, y - D.TILE / 2, D.TILE, D.TILE);
      g.lineStyle(2, ok ? 0x9be37a : 0xff8a7a, 0.6).strokeCircle(x, y, range);
      this.ghost.setTexture('t-' + ui.pick).setPosition(x, y - 6).setVisible(true).setAlpha(ok ? 0.7 : 0.35);
    } else this.ghost.setVisible(false);
  }

  drawFx(dt) {
    const g = this.fxG; g.clear();
    this.fx = this.fx.filter((f) => (f.age += dt) < f.life);
    for (const f of this.fx) {
      const k = f.age / f.life;
      if (f.k === 'line') g.lineStyle(f.w, f.color, 1 - k).lineBetween(f.x1, f.y1, f.x2, f.y2);
      else g.lineStyle(3, f.color, 0.9 * (1 - k)).strokeCircle(f.x, f.y, f.r * (0.3 + 0.7 * k));
    }
  }

  update(time, delta) {
    const dt = Math.min(delta / 1000, 0.1);
    const running = ui.started && !ui.paused && !S.over;
    if (running) {
      this.acc += dt * ui.speed;
      for (let n = 0; this.acc >= STEP && n < 12; n++) { this.handle(R.step(S, STEP)); this.acc -= STEP; }
    }
    this.beam.setRotation(Math.PI + Math.sin(time / 2600) * 0.55);
    this.syncTowers(time);
    this.syncEnemies(time);
    this.drawOverlay();
    this.drawFx(running ? dt * ui.speed : dt);
    hud();
  }
}

const game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'stage', width: W, height: H, backgroundColor: '#0e271f', banner: false,
  audio: { noAudio: true },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [Marsh],
});
Object.assign(window, { game, lanternKeepers: { state: () => S, ui } });
hud();
}
