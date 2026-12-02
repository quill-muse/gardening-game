// Mouse and keyboard for Sunpatch Garden: clicks on beds, buttons and seed chips,
// keys for tools and days. It translates points into the garden's own actions and
// reports a sound key for everything that happens.

import { CROP_IDS } from './crops.js';
import { TOOL_CAN, TOOL_HARVEST, TOOL_SEED, advanceDay, applyTool, buySeed, createGame } from './garden.js';
import { CHIP_W, RECTS, VIEW_H, VIEW_W, bedRect, chipRect } from './render.js';
import { playSound, unlockAudio } from './sound.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/**
 * Wire a canvas to a world: { state, screen, setState }.
 * The world owns the state; this module only reads and replaces it through the world.
 */
export function attachInput(canvas, world) {
  const point = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const p = point(event);
    world.state.mouse = { x: p.x, y: p.y, inside: true };
  });
  canvas.addEventListener('mouseleave', () => {
    world.state.mouse.inside = false;
  });

  canvas.addEventListener('click', (event) => {
    unlockAudio();
    const state = world.state;
    const p = point(event);
    if (world.screen === 'title') {
      world.screen = 'play';
      playSound('day');
      return;
    }
    if (state.over) return;
    if (inside(p.x, p.y, RECTS.endDay)) {
      playSound(advanceDay(state, Math.random));
      return;
    }
    if (inside(p.x, p.y, RECTS.buy)) {
      playSound(buySeed(state));
      return;
    }
    if (inside(p.x, p.y, RECTS.seedTool)) {
      state.tool = { kind: TOOL_SEED, crop: state.tool.crop };
      return;
    }
    if (inside(p.x, p.y, RECTS.canTool)) {
      state.tool = { kind: TOOL_CAN, crop: state.tool.crop };
      return;
    }
    if (inside(p.x, p.y, RECTS.harvestTool)) {
      state.tool = { kind: TOOL_HARVEST, crop: state.tool.crop };
      return;
    }
    for (let i = 0; i < CROP_IDS.length; i += 1) {
      if (inside(p.x, p.y, chipRect(i))) {
        state.tool = { kind: TOOL_SEED, crop: CROP_IDS[i] };
        playSound('coin');
        return;
      }
    }
    for (let i = 0; i < state.beds.length; i += 1) {
      if (inside(p.x, p.y, bedRect(i))) {
        state.cursor = i;
        playSound(applyTool(state, i));
        return;
      }
    }
    void CHIP_W;
  });

  window.addEventListener('keydown', (event) => {
    const state = world.state;
    const key = event.key.toLowerCase();
    unlockAudio();
    if (world.screen === 'title') {
      world.screen = 'play';
      return;
    }
    if (state.over) {
      if (key === 'r') world.setState(createGame());
      return;
    }
    if (key >= '1' && key <= '4') {
      state.tool = { kind: TOOL_SEED, crop: CROP_IDS[Number(key) - 1] };
    } else if (key === 'w') {
      state.tool = { kind: TOOL_CAN, crop: state.tool.crop };
    } else if (key === 'h') {
      state.tool = { kind: TOOL_HARVEST, crop: state.tool.crop };
    } else if (key === 'b') {
      playSound(buySeed(state));
    } else if (key === ' ') {
      event.preventDefault();
      playSound(advanceDay(state, Math.random));
    } else if (key === 'enter') {
      playSound(applyTool(state, state.cursor));
    } else if (key.startsWith('arrow')) {
      event.preventDefault();
      const cols = 5;
      if (key === 'arrowleft') state.cursor = Math.max(0, state.cursor - 1);
      if (key === 'arrowright') state.cursor = Math.min(state.beds.length - 1, state.cursor + 1);
      if (key === 'arrowup') state.cursor = Math.max(0, state.cursor - cols);
      if (key === 'arrowdown') state.cursor = Math.min(state.beds.length - 1, state.cursor + cols);
    }
  });
}
