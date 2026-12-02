// Sunpetal Acres — input: keyboard movement and tool keys, mouse clicks on
// plots, panels and buttons. The handler only translates events into game
// calls; the rules live in world.js and the drawing in render.js.

import { CROP_ORDER, GARDEN, KEYS, UI } from './config.js';
import { plotAtPoint, refillCan, useToolOn } from './world.js';

export function createInput() {
  return {
    keys: new Set(),
    mouse: { x: 0, y: 0, down: false },
  };
}

function keyMatches(code, list) {
  return list.includes(code);
}

/** Attach listeners to the canvas. `game` is the controller in main.js. */
export function attachInput(canvas, input, game) {
  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    input.keys.add(event.code);
    game.onKey(event.code);
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.code);
  });
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
  });
  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    input.mouse.x = x;
    input.mouse.y = y;
    input.mouse.down = true;
    game.onClick(x, y);
  });
  window.addEventListener('mouseup', () => {
    input.mouse.down = false;
  });
}

/** Movement vector from the keys currently held, normalised. */
export function moveVector(input) {
  let dx = 0;
  let dy = 0;
  if (keyMatches('ArrowLeft', [...input.keys]) || input.keys.has('KeyA')) dx -= 1;
  if (keyMatches('ArrowRight', [...input.keys]) || input.keys.has('KeyD')) dx += 1;
  if (keyMatches('ArrowUp', [...input.keys]) || input.keys.has('KeyW')) dy -= 1;
  if (keyMatches('ArrowDown', [...input.keys]) || input.keys.has('KeyS')) dy += 1;
  if (dx !== 0 && dy !== 0) {
    dx *= Math.SQRT1_2;
    dy *= Math.SQRT1_2;
  }
  return { dx, dy };
}

// ---- Click regions: what a point on the canvas hits. ----

/** True when point (x, y) is inside rect {x, y, w, h}. */
export function inside(x, y, rect) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

/** The well's click box, matching where render draws it. */
export function wellRect() {
  return { x: 875, y: 500, w: 90, h: 120 };
}

/** The market stall's click box. */
export function marketRect() {
  return { x: 1000, y: 88, w: 130, h: 80 };
}

/** Seed panel rows: which crop a click on the panel picks. */
export function seedRowAt(y) {
  const top = 132 + 52;
  if (y < top - 14) return -1;
  const row = Math.floor((y - (top - 14)) / 30);
  return row >= 0 && row < CROP_ORDER.length ? row : -1;
}

/** Shop rows: which crop a click on the shop buys. */
export function shopRowAt(y) {
  const top = 216;
  if (y < top) return -1;
  const row = Math.floor((y - top) / 62);
  return row >= 0 && row < CROP_ORDER.length ? row : -1;
}

/** Tool belt slots: which tool a click picks. */
export function toolSlotAt(x, y) {
  if (!inside(x, y, UI.toolBelt)) return -1;
  const slot = Math.floor((x - (UI.toolBelt.x + 12)) / 118);
  return slot >= 0 && slot < 4 ? slot : -1;
}

export { KEYS };
