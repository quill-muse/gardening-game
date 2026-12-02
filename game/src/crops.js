// The four crops of Sunpatch Garden: what they cost, how long they take, what they pay,
// and the season each one loves. Growth is counted in watered days; a crop shows as a seed,
// then a sprout, then a growing plant, then mature and ready to harvest.

export const CROPS = {
  turnip: {
    id: 'turnip',
    name: 'Turnip',
    seedCost: 2,
    days: 2,
    sell: 7,
    bonusSeason: 'winter',
    leaf: '#4da34d',
    fruit: '#b678c9',
    blurb: 'Fast and hardy',
  },
  tomato: {
    id: 'tomato',
    name: 'Tomato',
    seedCost: 4,
    days: 4,
    sell: 16,
    bonusSeason: 'summer',
    leaf: '#3f9142',
    fruit: '#e2483d',
    blurb: 'Loves the sun',
  },
  berry: {
    id: 'berry',
    name: 'Berry',
    seedCost: 5,
    days: 5,
    sell: 24,
    bonusSeason: 'summer',
    leaf: '#35705e',
    fruit: '#5b5bd6',
    blurb: 'Slow, sweet, dear',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Pumpkin',
    seedCost: 6,
    days: 6,
    sell: 34,
    bonusSeason: 'autumn',
    leaf: '#5d9c4e',
    fruit: '#ef8f2c',
    blurb: 'Autumn treasure',
  },
};

export const CROP_IDS = ['turnip', 'tomato', 'berry', 'pumpkin'];

/** The growth stage a planted crop shows: 0 seed, 1 sprout, 2 growing, 3 mature. */
export function cropStage(crop, growth) {
  if (growth <= 0) return 0;
  const share = growth / CROPS[crop].days;
  if (share >= 1) return 3;
  if (share < 0.45) return 1;
  return 2;
}

export function isMature(crop, growth) {
  return growth >= CROPS[crop].days;
}

/** Coins a harvest pays: the crop's price, half again in the season it loves. */
export function sellPrice(crop, season) {
  const base = CROPS[crop].sell;
  return CROPS[crop].bonusSeason === season ? Math.round(base * 1.5) : base;
}

/** How fast a crop grows on a watered day in the given season. */
export function growthRate(crop, season) {
  if (season === 'winter') return crop === 'turnip' ? 1 : 0.5;
  if (CROPS[crop].bonusSeason === season) return 1.3;
  if (season === 'spring') return 1.15;
  return 1;
}
