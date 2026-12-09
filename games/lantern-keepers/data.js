// Lantern Keepers — all tuning lives here as data (tower-defense skill, step 2).
export const TILE = 60;
export const COLS = 16;
export const ROWS = 10;

// Boardwalk waypoints in cell coordinates; the first starts off-screen, the last is the lighthouse.
export const PATH = [[-1, 2], [3, 2], [3, 7], [7, 7], [7, 1], [11, 1], [11, 8], [14, 8], [14, 4], [15, 4]];
export const LIGHTHOUSE = [15, 4];
export const POOLS = [[0, 5], [0, 6], [1, 6], [5, 4], [9, 4], [9, 5], [13, 1], [14, 1], [5, 9], [9, 9], [10, 9]];

export const START = { gold: 130, lives: 20 };
export const SELL_REFUND = 0.7;
export const HP_GROWTH = 1.14;      // per wave, geometric
export const BOUNTY_GROWTH = 0.05;  // +5% bounty per wave, linear

// Each tower has one role. levels[0] is the base; upCost[i] buys levels[i + 1].
export const TOWERS = {
  lantern: {
    name: 'Lantern', role: 'Steady single-target light. Hits fliers.', cost: 50, air: true, kind: 'bolt',
    levels: [{ dmg: 8, rate: 1.6, range: 110 }, { dmg: 13, rate: 1.7, range: 120 }, { dmg: 20, rate: 2.0, range: 130 }],
    upCost: [45, 90],
  },
  bell: {
    name: 'Bell', role: 'Toll damages a crowd. Cannot reach fliers.', cost: 80, air: false, kind: 'splash',
    levels: [{ dmg: 11, rate: 0.7, range: 100, splash: 55 }, { dmg: 18, rate: 0.75, range: 105, splash: 62 }, { dmg: 28, rate: 0.85, range: 110, splash: 70 }],
    upCost: [70, 120],
  },
  frost: {
    name: 'Frost brazier', role: 'Chill pulse slows everything near it.', cost: 60, air: true, kind: 'pulse',
    levels: [{ dmg: 2, rate: 1.0, range: 90, slow: 0.45, slowTime: 1.6 }, { dmg: 4, rate: 1.1, range: 100, slow: 0.55, slowTime: 1.8 }, { dmg: 7, rate: 1.2, range: 110, slow: 0.62, slowTime: 2.0 }],
    upCost: [55, 95],
  },
  harpoon: {
    name: 'Harpoon', role: 'Long, slow shots that pierce shells.', cost: 110, air: true, kind: 'bolt', pierce: true,
    levels: [{ dmg: 45, rate: 0.45, range: 170 }, { dmg: 75, rate: 0.5, range: 185 }, { dmg: 120, rate: 0.55, range: 200 }],
    upCost: [95, 160],
  },
};
export const TOWER_ORDER = ['lantern', 'bell', 'frost', 'harpoon'];

// Each enemy counters one lazy build (tower-defense skill, step 2).
export const ENEMIES = {
  wisp:      { name: 'Wisp',      hp: 30,  speed: 60,  bounty: 5,  armor: 0, lives: 1 },
  skitter:   { name: 'Skitter',   hp: 18,  speed: 120, bounty: 4,  armor: 0, lives: 1 },
  shellback: { name: 'Shellback', hp: 80,  speed: 42,  bounty: 9,  armor: 5, lives: 2 },
  moth:      { name: 'Fog moth',  hp: 24,  speed: 75,  bounty: 6,  armor: 0, lives: 1, fly: true },
  gnat:      { name: 'Gnat swarm', hp: 9,  speed: 80,  bounty: 1,  armor: 0, lives: 1 },
  leviathan: { name: 'Fog leviathan', hp: 650, speed: 30, bounty: 60, armor: 4, lives: 10, boss: true },
};

// A wave is groups spawned in order; each group: [type, count, spacing seconds].
export const WAVES = [
  [['wisp', 8, 1.1]],
  [['wisp', 12, 0.9]],
  [['wisp', 8, 0.9], ['skitter', 6, 0.5]],
  [['skitter', 14, 0.45]],
  [['wisp', 10, 0.8], ['shellback', 3, 2.0]],
  [['gnat', 30, 0.2]],
  [['shellback', 6, 1.4], ['skitter', 8, 0.5]],
  [['moth', 10, 0.8]],
  [['wisp', 16, 0.6], ['gnat', 25, 0.2]],
  [['wisp', 8, 1.0], ['leviathan', 1, 1]],
  [['moth', 12, 0.6], ['shellback', 6, 1.2]],
  [['skitter', 24, 0.35]],
  [['gnat', 40, 0.15], ['moth', 14, 0.6]],
  [['shellback', 10, 1.0], ['wisp', 16, 0.5]],
  [['moth', 14, 0.6], ['skitter', 16, 0.4], ['leviathan', 2, 10]],
];
export const GROUP_GAP = 1.5;                       // seconds between groups in a wave
export const clearBonus = (w) => 15 + 5 * w;        // w is 1-based
export const earlyBonus = (w) => 10 + 2 * w;        // calling wave w while the field is busy
