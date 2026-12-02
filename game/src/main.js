// Sunpatch Garden's boot: make a world, wire the input, and draw it every frame.
// With ?shot=<name> in the address it stages that screenshot scene instead and
// holds one still frame, so the maker's camera sees a real moment of the game.

import { createGame } from './garden.js';
import { attachInput } from './input.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

const world = {
  state: createGame(),
  screen: 'title',
  setState(next) {
    this.state = next;
    this.screen = 'play';
  },
};

if (shotName !== null) {
  const staged = stageShot(shotName);
  world.state = staged.state;
  world.screen = staged.screen;
  requestAnimationFrame(() => {
    draw(ctx, world.state, { screen: world.screen, t: 1.2 });
    window.__shotReady = true;
  });
} else {
  attachInput(canvas, world);
  const status = document.getElementById('status');
  const loop = (now) => {
    draw(ctx, world.state, { screen: world.screen, t: now / 1000 });
    if (status) status.textContent = world.state.message;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
