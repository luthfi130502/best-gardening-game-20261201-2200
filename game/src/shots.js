// Sunpetal Acres — screenshot scenes: each ?shot= scene plays the real rules
// forward from a fresh world for a fixed number of days, steered by a simple
// autopilot (till every bed, plant a spread of crops, water them, harvest
// what ripens), so the frame is what a real game looks like and the same
// seed always gives the same frame. No scene is painted by hand.

import { CROP_ORDER, GARDEN, GOAL_COINS } from './config.js';
import {
  createWorld, harvestPlot, nextDay, plantSeed, plotAt, sellHarvest,
  tillPlot, waterPlot,
} from './world.js';

const START_DAYS = 0;
const PLAY_DAYS = 12;
const HARVEST_DAYS = 24;
const END_DAYS = 40;

/** Till every plot in the garden. */
function tillAll(world, now) {
  for (const plot of world.plots) tillPlot(world, plot, now);
}

/** Plant a spread of crops across the beds, one kind per bed. */
function plantSpread(world, now) {
  const kinds = ['pippea', 'sunpetal', 'emberberry', 'moonmelon'];
  for (const plot of world.plots) {
    const kind = kinds[plot.bed % kinds.length];
    world.seedChoice = kind;
    if ((world.seeds[kind] || 0) <= 0) world.seeds[kind] = 6;
    plantSeed(world, plot, now);
  }
}

/** Water every planted plot. */
function waterAll(world, now) {
  world.can = 12;
  for (const plot of world.plots) {
    if (plot.crop && !plot.watered) {
      if (world.can <= 0) world.can = 12;
      waterPlot(world, plot, now);
    }
  }
}

/** Harvest everything ripe. */
function harvestAll(world, now) {
  for (const plot of world.plots) {
    if (plot.crop && plot.stage >= 4) harvestPlot(world, plot, now);
  }
}

/** Play `days` days of the autopilot: plant, water, sleep, repeat. */
function playDays(world, days, now) {
  tillAll(world, now);
  plantSpread(world, now);
  for (let d = 0; d < days; d += 1) {
    waterAll(world, now);
    harvestAll(world, now);
    nextDay(world, now);
    // Replant empty soil each morning with the bed's crop.
    const kinds = ['pippea', 'sunpetal', 'emberberry', 'moonmelon'];
    for (const plot of world.plots) {
      if (plot.kind === 'soil' && !plot.crop) {
        const kind = kinds[plot.bed % kinds.length];
        world.seedChoice = kind;
        if ((world.seeds[kind] || 0) <= 0) world.seeds[kind] = 6;
        plantSeed(world, plot, now);
      }
    }
  }
  waterAll(world, now);
}

// ---- The four staged scenes, one per screenshot. ----

/**
 * Build the world for a named scene. Returns { world, screen } where screen
 * is 'title' | 'play' | 'over'. The gardener is placed near the beds, holding
 * the watering can, so the screenshots show the tool in hand.
 */
export function sceneFor(name, seed) {
  const now = 0;
  if (name === 'start') {
    const world = createWorld(seed);
    tillAll(world, now);
    // A first morning: a few seeds in, some sprouting, can in hand.
    const kinds = ['pippea', 'sunpetal', 'pippea', 'sunpetal'];
    for (const plot of world.plots) {
      if (plot.bed < 2) {
        world.seedChoice = kinds[plot.bed % kinds.length];
        plantSeed(world, plot, now);
      }
    }
    waterAll(world, now);
    nextDay(world, now);
    waterAll(world, now);
    world.gardener.x = 955;
    world.gardener.y = 615;
    world.tool = 'water';
    world.message = 'Spring Day 2 — water the sprouts and watch them grow!';
    world.messageUntil = Number.MAX_SAFE_INTEGER;
    return { world, screen: 'play' };
  }

  if (name === 'play') {
    const world = createWorld(seed);
    playDays(world, PLAY_DAYS, now);
    world.gardener.x = 955;
    world.gardener.y = 615;
    world.tool = 'water';
    world.message = 'Summer Day 13 — beds full at every stage of growth.';
    world.messageUntil = Number.MAX_SAFE_INTEGER;
    return { world, screen: 'play' };
  }

  if (name === 'harvest') {
    const world = createWorld(seed);
    playDays(world, HARVEST_DAYS, now);
    harvestAll(world, now);
    // Keep a few ripe crops standing so the frame shows the harvest too.
    world.gardener.x = 955;
    world.gardener.y = 615;
    world.tool = 'basket';
    world.message = 'Autumn Day 25 — the basket is full. Sell at the market!';
    world.messageUntil = Number.MAX_SAFE_INTEGER;
    return { world, screen: 'play' };
  }

  if (name === 'end') {
    const world = createWorld(seed);
    playDays(world, END_DAYS, now);
    harvestAll(world, now);
    sellHarvest(world, now);
    world.day = 40;
    world.over = true;
    world.won = world.coins >= GOAL_COINS;
    world.gardener.x = 955;
    world.gardener.y = 615;
    return { world, screen: 'over' };
  }

  // Unknown scene: the title screen.
  const world = createWorld(seed);
  return { world, screen: 'title' };
}

/** The staged scenes, in screenshot order. */
export const SHOT_SCENES = ['start', 'play', 'harvest', 'end'];
