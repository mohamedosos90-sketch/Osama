// Lantern Keepers — every picture is drawn here with the Canvas 2D API, so the game ships no image files.
// The same functions feed Phaser textures and the HTML tray icons.

const TAU = Math.PI * 2;

function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }
function glow(ctx, x, y, r, color, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
}
function eyes(ctx, x, y, gap, r, color = '#14141f') {
  ctx.fillStyle = color;
  for (const dx of [-gap, gap]) { ctx.beginPath(); ctx.arc(x + dx, y, r, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#fff';
  for (const dx of [-gap, gap]) { ctx.beginPath(); ctx.arc(x + dx + r * 0.35, y - r * 0.35, r * 0.35, 0, TAU); ctx.fill(); }
}
function plinth(ctx, s) {
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(s / 2, s * 0.8, s * 0.36, s * 0.12, 0, 0, TAU); ctx.fill();
  const g = ctx.createLinearGradient(0, s * 0.62, 0, s * 0.82);
  g.addColorStop(0, '#8c8a7c'); g.addColorStop(1, '#4b4a42');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(s / 2, s * 0.72, s * 0.3, s * 0.1, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(s / 2, s * 0.7, s * 0.27, s * 0.07, 0, Math.PI, TAU); ctx.stroke();
}

export const TOWER_ART = {
  lantern(ctx, s) {
    plinth(ctx, s);
    glow(ctx, s / 2, s * 0.36, s * 0.45, 'rgba(255,214,110,.55)');
    ctx.fillStyle = '#2d2a24'; ctx.fillRect(s * 0.47, s * 0.45, s * 0.06, s * 0.27);
    ctx.fillStyle = '#3b352c'; ctx.beginPath(); ctx.moveTo(s * 0.32, s * 0.24); ctx.lineTo(s * 0.5, s * 0.12); ctx.lineTo(s * 0.68, s * 0.24); ctx.fill();
    const g = ctx.createLinearGradient(0, s * 0.24, 0, s * 0.48);
    g.addColorStop(0, '#fff3c4'); g.addColorStop(1, '#ffc75a');
    ctx.fillStyle = g; ctx.fillRect(s * 0.35, s * 0.24, s * 0.3, s * 0.22);
    ctx.strokeStyle = '#3b352c'; ctx.lineWidth = 2.5; ctx.strokeRect(s * 0.35, s * 0.24, s * 0.3, s * 0.22);
    ctx.beginPath(); ctx.moveTo(s * 0.5, s * 0.24); ctx.lineTo(s * 0.5, s * 0.46); ctx.stroke();
  },
  bell(ctx, s) {
    plinth(ctx, s);
    ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = s * 0.06; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(s * 0.26, s * 0.7); ctx.lineTo(s * 0.3, s * 0.16); ctx.lineTo(s * 0.7, s * 0.16); ctx.lineTo(s * 0.74, s * 0.7); ctx.stroke();
    const g = ctx.createLinearGradient(s * 0.32, 0, s * 0.68, 0);
    g.addColorStop(0, '#7a5320'); g.addColorStop(0.45, '#e3b25c'); g.addColorStop(1, '#8a5d22');
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(s * 0.42, s * 0.22); ctx.quadraticCurveTo(s * 0.5, s * 0.17, s * 0.58, s * 0.22);
    ctx.quadraticCurveTo(s * 0.62, s * 0.45, s * 0.7, s * 0.56); ctx.lineTo(s * 0.3, s * 0.56);
    ctx.quadraticCurveTo(s * 0.38, s * 0.45, s * 0.42, s * 0.22); ctx.fill();
    ctx.fillStyle = '#4a3214'; ctx.beginPath(); ctx.arc(s * 0.5, s * 0.59, s * 0.04, 0, TAU); ctx.fill();
  },
  frost(ctx, s) {
    plinth(ctx, s);
    glow(ctx, s / 2, s * 0.36, s * 0.42, 'rgba(140,220,255,.5)');
    ctx.fillStyle = '#3d4a52'; ctx.beginPath(); ctx.moveTo(s * 0.44, s * 0.7); ctx.lineTo(s * 0.4, s * 0.5); ctx.lineTo(s * 0.6, s * 0.5); ctx.lineTo(s * 0.56, s * 0.7); ctx.fill();
    ctx.fillStyle = '#5b6d78'; ctx.beginPath(); ctx.ellipse(s * 0.5, s * 0.48, s * 0.2, s * 0.07, 0, 0, Math.PI); ctx.fill();
    const g = ctx.createLinearGradient(0, s * 0.15, 0, s * 0.48);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#a9e6ff'); g.addColorStop(1, '#3fa4d8');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(s * 0.34, s * 0.48);
    ctx.quadraticCurveTo(s * 0.33, s * 0.3, s * 0.44, s * 0.2); ctx.quadraticCurveTo(s * 0.45, s * 0.32, s * 0.5, s * 0.33);
    ctx.quadraticCurveTo(s * 0.5, s * 0.2, s * 0.58, s * 0.12); ctx.quadraticCurveTo(s * 0.7, s * 0.3, s * 0.66, s * 0.48); ctx.fill();
  },
  harpoon(ctx, s) {
    plinth(ctx, s);
    ctx.fillStyle = '#5a4630'; ctx.beginPath(); ctx.arc(s * 0.5, s * 0.6, s * 0.17, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7d6444'; ctx.beginPath(); ctx.arc(s * 0.5, s * 0.58, s * 0.12, 0, TAU); ctx.fill();
  },
};

// The harpoon's turning arm, drawn pointing right so rotation = aim angle.
export function harpoonArm(ctx, s) {
  ctx.translate(s / 2, s / 2);
  ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = s * 0.07; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-s * 0.05, -s * 0.24); ctx.quadraticCurveTo(s * 0.12, 0, -s * 0.05, s * 0.24); ctx.stroke();
  ctx.strokeStyle = '#d9d3c2'; ctx.lineWidth = s * 0.035;
  ctx.beginPath(); ctx.moveTo(-s * 0.18, 0); ctx.lineTo(s * 0.32, 0); ctx.stroke();
  ctx.fillStyle = '#f2efe6'; ctx.beginPath(); ctx.moveTo(s * 0.42, 0); ctx.lineTo(s * 0.3, -s * 0.06); ctx.lineTo(s * 0.3, s * 0.06); ctx.fill();
}

export const ENEMY_ART = {
  wisp(ctx, s) {
    glow(ctx, s / 2, s / 2, s * 0.5, 'rgba(200,190,255,.45)');
    const g = ctx.createLinearGradient(0, s * 0.15, 0, s * 0.85);
    g.addColorStop(0, '#f4f1ff'); g.addColorStop(1, '#a79ee0');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(s * 0.5, s * 0.12);
    ctx.quadraticCurveTo(s * 0.8, s * 0.4, s * 0.74, s * 0.62);
    for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(s * (0.68 - i * 0.12), s * 0.9, s * (0.62 - i * 0.12), s * 0.74);
    ctx.quadraticCurveTo(s * 0.18, s * 0.45, s * 0.5, s * 0.12); ctx.fill();
    eyes(ctx, s * 0.5, s * 0.5, s * 0.08, s * 0.05);
  },
  skitter(ctx, s) {
    ctx.strokeStyle = '#2a2232'; ctx.lineWidth = 2.2;
    for (let i = 0; i < 3; i++) for (const k of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(s * 0.5, s * (0.45 + i * 0.08));
      ctx.lineTo(s * (0.5 + k * 0.3), s * (0.36 + i * 0.12)); ctx.lineTo(s * (0.5 + k * 0.38), s * (0.6 + i * 0.1)); ctx.stroke();
    }
    ctx.fillStyle = '#4a3a5c'; ctx.beginPath(); ctx.ellipse(s * 0.5, s * 0.55, s * 0.2, s * 0.15, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#6b5585'; ctx.beginPath(); ctx.ellipse(s * 0.5, s * 0.5, s * 0.14, s * 0.08, 0, 0, TAU); ctx.fill();
    glow(ctx, s * 0.43, s * 0.47, s * 0.08, 'rgba(255,120,160,.9)'); glow(ctx, s * 0.57, s * 0.47, s * 0.08, 'rgba(255,120,160,.9)');
  },
  shellback(ctx, s) {
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(s / 2, s * 0.78, s * 0.34, s * 0.08, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#56606a'; ctx.beginPath(); ctx.ellipse(s * 0.78, s * 0.6, s * 0.12, s * 0.09, 0, 0, TAU); ctx.fill();
    const g = ctx.createLinearGradient(0, s * 0.25, 0, s * 0.75);
    g.addColorStop(0, '#a9b6c2'); g.addColorStop(1, '#4b5865');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(s * 0.46, s * 0.56, s * 0.33, s * 0.22, 0, Math.PI, TAU);
    ctx.lineTo(s * 0.79, s * 0.7); ctx.lineTo(s * 0.13, s * 0.7); ctx.fill();
    ctx.strokeStyle = 'rgba(30,38,46,.7)'; ctx.lineWidth = 2;
    for (const x of [0.3, 0.46, 0.62]) { ctx.beginPath(); ctx.moveTo(s * x, s * 0.36); ctx.lineTo(s * x, s * 0.7); ctx.stroke(); }
    eyes(ctx, s * 0.8, s * 0.57, s * 0.035, s * 0.028, '#ffd36b');
  },
  moth(ctx, s) {
    glow(ctx, s / 2, s / 2, s * 0.5, 'rgba(230,220,255,.3)');
    for (const k of [-1, 1]) {
      const g = ctx.createRadialGradient(s * (0.5 + k * 0.22), s * 0.42, 1, s * (0.5 + k * 0.22), s * 0.45, s * 0.3);
      g.addColorStop(0, '#f2eefc'); g.addColorStop(1, '#8e86b8');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(s * (0.5 + k * 0.22), s * 0.44, s * 0.24, s * 0.18, k * -0.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#4e4778'; ctx.beginPath(); ctx.arc(s * (0.5 + k * 0.25), s * 0.42, s * 0.05, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#3e3760'; ctx.beginPath(); ctx.ellipse(s * 0.5, s * 0.52, s * 0.06, s * 0.17, 0, 0, TAU); ctx.fill();
  },
  gnat(ctx, s) {
    const r = rng(7);
    for (let i = 0; i < 7; i++) {
      const x = s * (0.25 + r() * 0.5), y = s * (0.25 + r() * 0.5);
      glow(ctx, x, y, s * 0.12, 'rgba(210,255,170,.6)');
      ctx.fillStyle = '#20301c'; ctx.beginPath(); ctx.arc(x, y, s * 0.045, 0, TAU); ctx.fill();
    }
  },
  leviathan(ctx, s) {
    glow(ctx, s / 2, s / 2, s * 0.5, 'rgba(160,150,230,.4)');
    const g = ctx.createLinearGradient(0, s * 0.2, 0, s * 0.85);
    g.addColorStop(0, '#d8d2f6'); g.addColorStop(1, '#5d548f');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(s * 0.08, s * 0.62);
    ctx.quadraticCurveTo(s * 0.2, s * 0.18, s * 0.6, s * 0.2); ctx.quadraticCurveTo(s * 0.95, s * 0.28, s * 0.92, s * 0.55);
    ctx.quadraticCurveTo(s * 0.8, s * 0.82, s * 0.45, s * 0.78); ctx.quadraticCurveTo(s * 0.2, s * 0.76, s * 0.08, s * 0.62); ctx.fill();
    ctx.fillStyle = '#2a2448'; ctx.beginPath(); ctx.moveTo(s * 0.58, s * 0.62); ctx.quadraticCurveTo(s * 0.78, s * 0.7, s * 0.9, s * 0.58); ctx.quadraticCurveTo(s * 0.76, s * 0.62, s * 0.58, s * 0.62); ctx.fill();
    ctx.fillStyle = '#f4f1ff';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(s * (0.62 + i * 0.07), s * 0.62); ctx.lineTo(s * (0.65 + i * 0.07), s * 0.67); ctx.lineTo(s * (0.68 + i * 0.07), s * 0.61); ctx.fill(); }
    for (const [x, y] of [[0.62, 0.42], [0.76, 0.4]]) { glow(ctx, s * x, s * y, s * 0.09, 'rgba(255,210,90,1)'); ctx.fillStyle = '#1a1430'; ctx.fillRect(s * x - 1.5, s * (y - 0.035), 3, s * 0.07); }
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(s * (0.3 + i * 0.1), s * 0.5, s * 0.12, -1.2, -0.2); ctx.stroke(); }
  },
};
export const ENEMY_SIZE = { wisp: 40, skitter: 34, shellback: 46, moth: 42, gnat: 34, leviathan: 96 };

/** The whole board: marsh, pools, boardwalk and lighthouse. path = cell waypoints. */
export function drawBoard(ctx, { W, H, TILE, PATH, POOLS, LIGHTHOUSE }) {
  const r = rng(42);
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#173a2e'); bg.addColorStop(1, '#0e271f');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) { ctx.fillStyle = `rgba(${r() > 0.5 ? '120,170,110' : '8,20,16'},${0.08 + r() * 0.12})`; ctx.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 3); }

  for (const [c, rr] of POOLS) {
    const x = (c + 0.5) * TILE, y = (rr + 0.5) * TILE;
    const g = ctx.createRadialGradient(x, y - 6, 4, x, y, TILE * 0.55);
    g.addColorStop(0, '#24475a'); g.addColorStop(1, '#0d1f27');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, TILE * 0.5, TILE * 0.4, r() * 0.6, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(200,230,255,.25)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - 10, y - 4); ctx.lineTo(x + 8, y - 4); ctx.moveTo(x - 4, y + 4); ctx.lineTo(x + 12, y + 4); ctx.stroke();
  }

  // Boardwalk: wide plank band along the waypoints, posts at each bend.
  const pts = PATH.map(([c, rr]) => [(c + 0.5) * TILE, (rr + 0.5) * TILE]);
  ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
  const stroke = (w, color) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
  stroke(50, 'rgba(0,0,0,.35)'); stroke(44, '#7a5a3a'); stroke(36, '#9a7550');
  ctx.strokeStyle = 'rgba(50,32,18,.55)'; ctx.lineWidth = 2;
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i - 1], [x2, y2] = pts[i], len = Math.hypot(x2 - x1, y2 - y1), nx = (x2 - x1) / len, ny = (y2 - y1) / len;
    for (let d = 8; d < len; d += 12) { const x = x1 + nx * d, y = y1 + ny * d; ctx.beginPath(); ctx.moveTo(x - ny * 18, y + nx * 18); ctx.lineTo(x + ny * 18, y - nx * 18); ctx.stroke(); }
  }
  for (const [x, y] of pts.slice(1, -1)) for (const [dx, dy] of [[-22, -22], [22, -22], [-22, 22], [22, 22]]) { ctx.fillStyle = '#3a2817'; ctx.beginPath(); ctx.arc(x + dx, y + dy, 4, 0, TAU); ctx.fill(); }

  // Reeds, kept off the boardwalk band.
  const nearPath = (x, y) => pts.slice(1).some(([x2, y2], i) => {
    const [x1, y1] = pts[i], l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2, t = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / l2));
    return Math.hypot(x - (x1 + t * (x2 - x1)), y - (y1 + t * (y2 - y1))) < 30;
  });
  for (let i = 0; i < 260; i++) {
    const x = r() * W, y = r() * H;
    if (nearPath(x, y)) continue;
    ctx.strokeStyle = `rgba(${90 + r() * 60},${140 + r() * 50},${80 + r() * 30},${0.35 + r() * 0.35})`; ctx.lineWidth = 1.4;
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x + k * 3, y); ctx.quadraticCurveTo(x + k * 3 + (r() - 0.5) * 8, y - 8, x + k * 3 + (r() - 0.5) * 12, y - 12 - r() * 8); ctx.stroke(); }
  }

  // Lighthouse on its rock.
  const lx = (LIGHTHOUSE[0] + 0.5) * TILE, ly = (LIGHTHOUSE[1] + 0.5) * TILE;
  ctx.fillStyle = '#3b4148'; ctx.beginPath(); ctx.ellipse(lx, ly + 24, 34, 12, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#efe9dc'; ctx.beginPath(); ctx.moveTo(lx - 16, ly + 24); ctx.lineTo(lx - 10, ly - 34); ctx.lineTo(lx + 10, ly - 34); ctx.lineTo(lx + 16, ly + 24); ctx.fill();
  ctx.fillStyle = '#b8483a';
  for (const y0 of [-14, 8]) { ctx.beginPath(); ctx.moveTo(lx - 13 + (y0 + 34) * 0.1, ly + y0); ctx.lineTo(lx + 13 - (y0 + 34) * 0.1, ly + y0); ctx.lineTo(lx + 14 - (y0 + 34) * 0.08, ly + y0 + 9); ctx.lineTo(lx - 14 + (y0 + 34) * 0.08, ly + y0 + 9); ctx.fill(); }
  ctx.fillStyle = '#2c2f33'; ctx.fillRect(lx - 13, ly - 40, 26, 6); ctx.fillRect(lx - 9, ly - 56, 18, 4);
  glow(ctx, lx, ly - 46, 30, 'rgba(255,226,140,.9)');
  ctx.fillStyle = '#fff6d6'; ctx.fillRect(lx - 8, ly - 52, 16, 12);

  // Fog at the edges.
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.65);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(170,175,210,.22)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
