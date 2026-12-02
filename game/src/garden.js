// Sunpatch Garden's rules: the beds, the tools, the days and the seasons.
// Pure state and steps, no drawing: render.js shows this, input.js drives it.

import { CROPS, CROP_IDS, growthRate, isMature, sellPrice } from './crops.js';

export const COLS = 5;
export const ROWS = 4;
export const BED_COUNT = COLS * ROWS;
export const DAYS_PER_SEASON = 7;
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
export const YEAR_DAYS = DAYS_PER_SEASON * SEASONS.length;
export const GOAL_COINS = 250;

export const TOOL_SEED = 'seed';
export const TOOL_CAN = 'can';
export const TOOL_HARVEST = 'harvest';

export function seasonOf(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

export function createGame() {
  const beds = [];
  for (let index = 0; index < BED_COUNT; index += 1) {
    beds.push({ crop: null, growth: 0, moisture: 0 });
  }
  return {
    day: 1,
    coins: 20,
    beds,
    seeds: { turnip: 4, tomato: 3, berry: 2, pumpkin: 2 },
    produce: { turnip: 0, tomato: 0, berry: 0, pumpkin: 0 },
    harvested: 0,
    earned: 0,
    tool: { kind: TOOL_SEED, crop: 'turnip' },
    cursor: 0,
    mouse: { x: 640, y: 360, inside: false },
    rainToday: false,
    over: false,
    won: false,
    message: 'Spring is here. Plant seeds, water them, and harvest when they ripen.',
    flash: '',
  };
}

export function season(state) {
  return seasonOf(state.day);
}

function say(state, text) {
  state.message = text;
}

/** Plant the selected seed in a bed. Returns a sound key, or '' when nothing happened. */
export function applyTool(state, index) {
  if (state.over) return '';
  const bed = state.beds[index];
  if (state.tool.kind === TOOL_SEED) {
    const crop = state.tool.crop;
    if (bed.crop !== null) {
      say(state, 'That bed is already planted. Pick an empty one.');
      return 'error';
    }
    if (state.seeds[crop] <= 0) {
      say(state, `No ${CROPS[crop].name} seeds left. Press B or the Buy button to buy one.`);
      return 'error';
    }
    state.seeds[crop] -= 1;
    bed.crop = crop;
    bed.growth = 0;
    say(state, `Planted a ${CROPS[crop].name}. Water it so it can grow.`);
    return 'plant';
  }
  if (state.tool.kind === TOOL_CAN) {
    if (bed.crop === null) {
      bed.moisture = 2;
      say(state, 'Watered the soil. It will stay moist into tomorrow.');
      return 'water';
    }
    if (bed.moisture >= 2) {
      say(state, 'That soil is already soaked.');
      return 'error';
    }
    bed.moisture = 2;
    say(state, 'Watered. This crop can grow tonight.');
    return 'water';
  }
  // Harvest tool.
  if (bed.crop === null) {
    say(state, 'Nothing to harvest in an empty bed.');
    return 'error';
  }
  if (!isMature(bed.crop, bed.growth)) {
    say(state, 'Not ripe yet. Give it more watered days.');
    return 'error';
  }
  const crop = bed.crop;
  const price = sellPrice(crop, season(state));
  state.produce[crop] += 1;
  state.harvested += 1;
  state.coins += price;
  state.earned += price;
  bed.crop = null;
  bed.growth = 0;
  say(state, `Harvested a ${CROPS[crop].name}: +${price} coins at the farm gate.`);
  return 'harvest';
}

/** Buy one seed of the currently selected crop. */
export function buySeed(state) {
  if (state.over) return '';
  const crop = state.tool.crop;
  const cost = CROPS[crop].seedCost;
  if (state.coins < cost) {
    say(state, `A ${CROPS[crop].name} seed costs ${cost} coins. Not enough yet.`);
    return 'error';
  }
  state.coins -= cost;
  state.seeds[crop] += 1;
  say(state, `Bought a ${CROPS[crop].name} seed for ${cost} coins.`);
  return 'coin';
}

/**
 * End the day: watered crops grow (faster in the season they love, slower in winter),
 * soil dries by one step, rain may fall in spring or autumn, and the calendar turns.
 * Reaching the coin goal by the end of day 28 wins the year.
 */
export function advanceDay(state, rng) {
  if (state.over) return '';
  const today = season(state);
  for (const bed of state.beds) {
    if (bed.crop !== null && bed.moisture > 0) {
      // A soaked bed grows at full rate; a merely moist one at 0.85, so one good
      // watering still ripens a crop in its stated days, and no crop stalls a
      // hair short of ripe. Growth is kept to three decimals to dodge float dust.
      const soak = bed.moisture >= 2 ? 1 : 0.85;
      bed.growth = Math.round((bed.growth + growthRate(bed.crop, today) * soak) * 1000) / 1000;
    }
    if (bed.moisture > 0) bed.moisture -= 1;
  }
  state.day += 1;
  if (state.day > YEAR_DAYS) {
    state.over = true;
    state.won = state.coins >= GOAL_COINS;
    say(state, state.won ? 'The year ends in gold. Goal reached!' : 'The year ends. The goal slipped away this time.');
    return 'win';
  }
  const now = season(state);
  state.rainToday = (now === 'spring' || now === 'autumn') && rng() < 0.3;
  if (state.rainToday) {
    for (const bed of state.beds) bed.moisture = Math.max(bed.moisture, 1);
    say(state, `Day ${state.day} of ${now}. Rain overnight: every bed is moist.`);
  } else if (now !== today) {
    say(state, `Day ${state.day}: ${now} begins. ${seasonHint(now)}`);
  } else {
    say(state, `Day ${state.day} of ${now}. The garden wakes up.`);
  }
  return 'day';
}

function seasonHint(name) {
  if (name === 'summer') return 'Tomatoes and berries thrive now.';
  if (name === 'autumn') return 'Pumpkins ripen rich and dear.';
  if (name === 'winter') return 'Only turnips grow well in the cold.';
  return 'Everything sprouts eagerly.';
}

export { CROP_IDS };
