// Writes waves.json for the tower-defense skill's checker:
//   node curve-spec.js && python3 ../../.agents/skills/tower-defense/scripts/td_curve_check.py waves.json
import { writeFileSync } from 'node:fs';
import { TILE, WAVES, ENEMIES, TOWERS, START, HP_GROWTH, BOUNTY_GROWTH, clearBonus } from './data.js';

const ref = TOWERS.lantern.levels[0];
const spec = {
  start_gold: START.gold,
  tower: { cost: TOWERS.lantern.cost, dps: ref.dmg * ref.rate },
  // Calibrated to this map: a corner tower covers ~5.2 tiles of boardwalk (sim.js rankedCells),
  // and the bot clears waves 1-9 with no leaks, so towers waste less than the default 40%.
  kill_zone: 5.2,
  efficiency: 0.8,
  waves: WAVES.map((groups, i) => ({
    groups: groups.map(([type, count, spacing]) => {
      const e = ENEMIES[type];
      return {
        hp: Math.round(e.hp * HP_GROWTH ** i), count, spacing, speed: e.speed / TILE,
        bounty: Math.round(e.bounty * (1 + BOUNTY_GROWTH * i)),
        armor: Math.min(0.6, e.armor / (ref.dmg + 4)), // flat armour as a rough fraction
      };
    }),
    clear_bonus: clearBonus(i + 1),
  })),
};
writeFileSync(new URL('./waves.json', import.meta.url), JSON.stringify(spec, null, 2));
