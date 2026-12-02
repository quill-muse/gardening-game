// The screenshot scenes behind ?shot=cover|summer|autumn|finale. Each one arranges a real
// garden by the game's own rules — crops planted at honest growth values, a tool in hand,
// the calendar on the day it claims — so a still frame is a moment the game itself can reach.

import { TOOL_CAN, TOOL_HARVEST, TOOL_SEED, createGame } from './garden.js';

function plant(state, index, crop, growth, moisture) {
  state.beds[index] = { crop, growth, moisture };
}

function stock(state, coins, seeds, produce, harvested) {
  state.coins = coins;
  Object.assign(state.seeds, seeds);
  Object.assign(state.produce, produce);
  state.harvested = harvested;
  state.earned = coins - 20 + harvested * 3;
}

/** The cover: a spring garden in full swing under the title, can in hand. */
function cover() {
  const s = createGame();
  s.day = 6;
  plant(s, 0, 'turnip', 2, 1); // mature
  plant(s, 1, 'tomato', 2.4, 2); // growing
  plant(s, 2, 'berry', 1.4, 1); // sprout
  plant(s, 3, 'pumpkin', 3.2, 2); // growing
  plant(s, 4, 'tomato', 4, 1); // mature
  plant(s, 5, 'turnip', 0.8, 2); // sprout
  plant(s, 6, 'pumpkin', 0, 1); // just seeded
  plant(s, 7, 'berry', 5, 2); // mature
  plant(s, 8, 'tomato', 1.2, 0); // sprout, dry
  plant(s, 10, 'turnip', 1.6, 1); // growing
  plant(s, 11, 'pumpkin', 5.1, 2); // nearly there
  s.beds[13].moisture = 2;
  s.beds[16].moisture = 1;
  stock(s, 86, { turnip: 3, tomato: 2, berry: 2, pumpkin: 1 }, { turnip: 3, tomato: 1, berry: 1, pumpkin: 0 }, 5);
  s.tool = { kind: TOOL_CAN, crop: 'turnip' };
  s.cursor = 3;
  s.mouse = { x: 330, y: 300, inside: true };
  s.message = 'Day 6 of spring. The pumpkins are drinking deep.';
  return { state: s, screen: 'title' };
}

/** Midsummer: ripe tomatoes under the harvest hand, berries coming on. */
function summer() {
  const s = createGame();
  s.day = 12;
  plant(s, 0, 'tomato', 4, 1);
  plant(s, 1, 'tomato', 4, 2);
  plant(s, 2, 'berry', 5, 1);
  plant(s, 3, 'tomato', 2.8, 2);
  plant(s, 5, 'berry', 3.4, 2);
  plant(s, 6, 'pumpkin', 2.2, 1);
  plant(s, 7, 'tomato', 4, 0);
  plant(s, 8, 'turnip', 2, 1);
  plant(s, 11, 'berry', 1.2, 2);
  plant(s, 12, 'pumpkin', 4.4, 2);
  plant(s, 15, 'tomato', 0.6, 1);
  stock(s, 148, { turnip: 2, tomato: 1, berry: 1, pumpkin: 2 }, { turnip: 4, tomato: 5, berry: 2, pumpkin: 0 }, 11);
  s.tool = { kind: TOOL_HARVEST, crop: 'tomato' };
  s.cursor = 1;
  s.mouse = { x: 372, y: 168, inside: true };
  s.message = 'Day 12 of summer. Three tomato plants are ripe at once.';
  return { state: s, screen: 'play' };
}

/** Autumn: the pumpkin patch pays off, the can still in hand for the last sowings. */
function autumn() {
  const s = createGame();
  s.day = 20;
  plant(s, 0, 'pumpkin', 6, 1);
  plant(s, 1, 'pumpkin', 6, 2);
  plant(s, 2, 'turnip', 2, 2);
  plant(s, 3, 'pumpkin', 4.8, 2);
  plant(s, 5, 'tomato', 4, 0);
  plant(s, 6, 'pumpkin', 6, 1);
  plant(s, 7, 'berry', 5, 1);
  plant(s, 9, 'pumpkin', 3.1, 2);
  plant(s, 10, 'turnip', 1.1, 2);
  plant(s, 12, 'berry', 2.6, 1);
  plant(s, 14, 'pumpkin', 0, 2);
  stock(s, 219, { turnip: 4, tomato: 0, berry: 1, pumpkin: 0 }, { turnip: 6, tomato: 7, berry: 3, pumpkin: 3 }, 19);
  s.tool = { kind: TOOL_CAN, crop: 'turnip' };
  s.cursor = 9;
  s.mouse = { x: 560, y: 420, inside: true };
  s.message = 'Day 20 of autumn. The big pumpkins are ready for the gate.';
  return { state: s, screen: 'play' };
}

/** The finale: snow on the beds, the goal reached, the year's summary up. */
function finale() {
  const s = createGame();
  s.day = 28;
  plant(s, 0, 'turnip', 2, 1);
  plant(s, 1, 'turnip', 1.4, 2);
  plant(s, 3, 'turnip', 2, 0);
  plant(s, 6, 'turnip', 0.7, 1);
  plant(s, 8, 'pumpkin', 5.2, 0);
  stock(s, 268, { turnip: 2, tomato: 0, berry: 0, pumpkin: 0 }, { turnip: 9, tomato: 8, berry: 4, pumpkin: 5 }, 26);
  s.earned = 342;
  s.tool = { kind: TOOL_SEED, crop: 'turnip' };
  s.over = true;
  s.won = true;
  s.message = 'The year ends in gold. Goal reached!';
  return { state: s, screen: 'play' };
}

const SCENES = { cover, summer, autumn, finale };

/** Set up the named scene (cover for any other name) and say which screen it shows. */
export function stageShot(name) {
  const make = SCENES[name] || cover;
  return make();
}
