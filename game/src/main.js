// Sunpetal Acres — main: the game loop, the screen state machine, and the
// wiring between input, world and render. The gardener walks the garden with
// WASD or arrows; the mouse uses tools, buys seeds and ends the day.

import {
  CROP_ORDER, GARDEN, KEYS, TOOLS, TOOL_ORDER, UI,
} from './config.js';
import {
  playCoin, playError, playHarvest, playPest, playPlant, playQuest,
  playSeason, playTill, playWater, startMusic,
} from './audio.js';
import { createAudio } from './audio.js';
import { attachInput, createInput, inside, marketRect, moveVector,
  seedRowAt, shopRowAt, toolSlotAt, wellRect } from './input.js';
import {
  drawBasketPanel, drawBeds, drawEnd, drawEndDayButton, drawGardener,
  drawGround, drawHelp, drawMessage, drawParticles, drawQuestPanel,
  drawSeedPanel, drawShop, drawTitle, drawToolBelt, drawTopBar,
  SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE,
} from './render.js';
import { sceneFor } from './shots.js';
import {
  buySeed, claimQuest, createWorld, nextDay, plotAtPoint, refillCan,
  sellHarvest, setMessage, useToolOn,
} from './world.js';

const SPEED = 260;

export function createGame(canvas) {
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed') || '20261201');
  const shot = params.get('shot');
  const audio = createAudio();
  const game = {
    canvas,
    ctx: canvas.getContext('2d'),
    world: createWorld(seed),
    screen: SCREEN_TITLE,
    input: createInput(),
    audio,
    particles: [],
    time: 0,
    last: 0,
    running: false,
  };
  if (shot) {
    const staged = sceneFor(shot, seed);
    game.world = staged.world;
    game.screen = staged.screen;
  }
  attachInput(canvas, game.input, game);
  return game;
}

/** Spawn a few particles at a point. */
function burst(game, kind, x, y, n, colour) {
  for (let i = 0; i < n; i += 1) {
    game.particles.push({
      kind,
      x: x + (Math.random() - 0.5) * 40,
      y: y + (Math.random() - 0.5) * 20,
      vx: (Math.random() - 0.5) * 30,
      vy: -20 - Math.random() * 30,
      life: 1,
      rot: Math.random() * Math.PI,
      colour: colour || '#ffd94d',
    });
  }
}

/** Play the sound for a tool result. Bursts are spawned by the caller, which
 *  knows the plot's pixel centre. */
function feedback(game, sound) {
  const audio = game.audio;
  if (sound === 'till') playTill(audio);
  else if (sound === 'plant') playPlant(audio);
  else if (sound === 'water') playWater(audio);
  else if (sound === 'harvest') playHarvest(audio);
  else if (sound === 'coin') playCoin(audio);
  else if (sound === 'error') playError(audio);
  else if (sound === 'pest') playPest(audio);
  else if (sound === 'quest') playQuest(audio);
  else if (sound === 'season') playSeason(audio);
}

// ---- Controller methods, attached to the game object. ----

function plotCentre(plot) {
  const { plot: size, gap, bedGap } = GARDEN;
  return {
    x: GARDEN.x + plot.index * (size + gap) + size / 2,
    y: GARDEN.y + plot.bed * (size + bedGap) + size / 2,
  };
}

function useTool(game, plot) {
  const now = performance.now();
  const sound = useToolOn(game.world, plot, now);
  if (sound === 'water' && plot) {
    const c = plotCentre(plot);
    burst(game, 'drop', c.x, c.y - 20, 8);
  }
  if (sound === 'harvest' && plot) {
    const c = plotCentre(plot);
    burst(game, 'spark', c.x, c.y, 12);
  }
  if (sound) feedback(game, sound, plot);
  claimQuest(game.world, now);
}

function endDay(game) {
  const now = performance.now();
  const event = nextDay(game.world, now);
  if (event === 'season') playSeason(game.audio);
  else if (event === 'day') playWater(game.audio);
  claimQuest(game.world, now);
  if (game.world.over) game.screen = SCREEN_OVER;
}

function cycleSeed(game, direction) {
  const order = CROP_ORDER;
  const i = order.indexOf(game.world.seedChoice);
  const next = order[(i + direction + order.length) % order.length];
  game.world.seedChoice = next;
  game.world.tool = 'seeds';
  setMessage(game.world, `Seed chosen: ${next}. Plant it on tilled soil.`, performance.now());
}

function onKey(game, code) {
  const world = game.world;
  const now = performance.now();
  if (game.screen === SCREEN_TITLE) {
    if (code === 'Enter' || code === 'Space') {
      game.screen = SCREEN_PLAY;
      startMusic(game.audio);
      setMessage(world, 'Till a plot with the hoe (1), then plant (2) and water (3).', now);
    }
    return;
  }
  if (game.screen === SCREEN_OVER) {
    if (code === 'KeyR') {
      game.world = createWorld(world.seed);
      game.screen = SCREEN_TITLE;
      game.particles = [];
    }
    return;
  }
  if (world.shopOpen) {
    if (code === 'KeyB' || code === 'Escape') world.shopOpen = false;
    else if (code === 'KeyV') feedback(game, sellHarvest(world, now), null);
    return;
  }
  if (world.helpOpen) {
    if (code === 'KeyH' || code === 'Escape') world.helpOpen = false;
    return;
  }
  if (code === 'Digit1') world.tool = 'hoe';
  else if (code === 'Digit2') world.tool = 'seeds';
  else if (code === 'Digit3') world.tool = 'water';
  else if (code === 'Digit4') world.tool = 'basket';
  else if (code === 'KeyQ') cycleSeed(game, 1);
  else if (code === 'KeyB') world.shopOpen = true;
  else if (code === 'KeyV') feedback(game, sellHarvest(world, now), null);
  else if (code === 'KeyN') endDay(game);
  else if (code === 'KeyM') game.audio.toggleMute();
  else if (code === 'KeyH') world.helpOpen = true;
  else if (code === 'Space') {
    const plot = plotAtPoint(world, world.gardener.x, world.gardener.y);
    if (plot) useTool(game, plot);
  }
}

function onClick(game, x, y) {
  const world = game.world;
  const now = performance.now();
  if (game.screen === SCREEN_TITLE) {
    game.screen = SCREEN_PLAY;
    startMusic(game.audio);
    setMessage(world, 'Till a plot with the hoe (1), then plant (2) and water (3).', now);
    return;
  }
  if (game.screen === SCREEN_OVER) return;

  if (world.shopOpen) {
    const row = shopRowAt(y);
    if (row >= 0 && x >= 380 && x < 900) {
      feedback(game, buySeed(world, CROP_ORDER[row], now), null);
      return;
    }
    if (inside(x, y, { x: 480, y: 520, w: 320, h: 44 })) {
      feedback(game, sellHarvest(world, now), null);
      return;
    }
    world.shopOpen = false;
    return;
  }
  if (world.helpOpen) {
    world.helpOpen = false;
    return;
  }

  // Top bar: the market stall and the well are clickable.
  if (inside(x, y, marketRect())) {
    world.shopOpen = true;
    return;
  }
  if (inside(x, y, wellRect())) {
    feedback(game, refillCan(world, now), null);
    return;
  }
  // Seed panel: pick a seed.
  if (x >= 16 && x < 226 && y >= 132 && y < 382) {
    const row = seedRowAt(y);
    if (row >= 0) {
      world.seedChoice = CROP_ORDER[row];
      world.tool = 'seeds';
      return;
    }
  }
  // Tool belt: pick a tool.
  const slot = toolSlotAt(x, y);
  if (slot >= 0) {
    world.tool = TOOL_ORDER[slot];
    return;
  }
  // End Day button.
  if (inside(x, y, UI.endDayButton)) {
    endDay(game);
    return;
  }
  // A plot: use the current tool there.
  const plot = plotAtPoint(world, x, y);
  if (plot) {
    world.selected = plot;
    useTool(game, plot);
  }
}

/** Move the gardener and age the particles. */
function update(game, dt) {
  const world = game.world;
  if (game.screen !== SCREEN_PLAY || world.shopOpen || world.helpOpen) return;
  const { dx, dy } = moveVector(game.input);
  const g = world.gardener;
  g.x = Math.max(24, Math.min(1256, g.x + dx * SPEED * dt));
  g.y = Math.max(84, Math.min(700, g.y + dy * SPEED * dt));
  if (dx !== 0) g.facing = dx > 0 ? 1 : -1;
  world.selected = plotAtPoint(world, g.x, g.y + 10);
  for (const p of game.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 60 * dt;
    p.life -= dt * 1.4;
    p.rot += dt * 2;
  }
  game.particles = game.particles.filter((p) => p.life > 0 && p.y < 720);
}

function render(game) {
  const { ctx, world } = game;
  if (game.screen === SCREEN_TITLE) {
    drawTitle(ctx, world, game.time);
    return;
  }
  drawGround(ctx, world, game.time);
  drawBeds(ctx, world, game.time);
  drawGardener(ctx, world, game.time);
  drawParticles(ctx, game.particles);
  drawSeedPanel(ctx, world);
  drawBasketPanel(ctx, world);
  drawQuestPanel(ctx, world);
  drawToolBelt(ctx, world);
  drawEndDayButton(ctx, world);
  drawTopBar(ctx, world);
  drawMessage(ctx, world, game.time);
  if (world.shopOpen) drawShop(ctx, world);
  if (world.helpOpen) drawHelp(ctx);
  if (game.screen === SCREEN_OVER) drawEnd(ctx, world);
}

function frame(game, timestamp) {
  const dt = Math.min(0.05, (timestamp - game.last) / 1000 || 0);
  game.last = timestamp;
  game.time = timestamp;
  update(game, dt);
  render(game);
  requestAnimationFrame((t) => frame(game, t));
}

// ---- Boot: attach the controller methods and start the loop. ----

export function startGame(canvas) {
  const game = createGame(canvas);
  game.onKey = (code) => onKey(game, code);
  game.onClick = (x, y) => onClick(game, x, y);
  game.last = performance.now();
  // Test hook: automated play-tests read the live state through this.
  window.__sunpetalGame = game;
  requestAnimationFrame((t) => frame(game, t));
  return game;
}
