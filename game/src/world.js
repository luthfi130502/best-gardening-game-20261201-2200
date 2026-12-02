// Sunpetal Acres — the world: state, rules and the day cycle.
// A plot is grass until tilled, soil until planted, then a crop that grows
// only on watered days. Seasons turn every ten days; each season brings its
// own quest, weather and palette. Coins come from selling harvests at the
// market stall; the year's goal is 150 coins by the end of Winter.

import {
  CAN_CAPACITY, CROP_ORDER, CROPS, DAYS_PER_YEAR, GARDEN, GOAL_COINS,
  QUESTS, SEASON_ORDER, SEASONS, START_COINS, START_SEEDS, WEATHER,
  WEATHER_ORDER, WELL_REFILL,
} from './config.js';
import { chance, intBetween, makeRng, pick } from './random.js';

export const PLOT_GRASS = 'grass';
export const PLOT_SOIL = 'soil';

export function createWorld(seed) {
  const rng = makeRng(seed);
  const plots = [];
  for (let bed = 0; bed < GARDEN.beds; bed += 1) {
    for (let i = 0; i < GARDEN.plotsPerBed; i += 1) {
      plots.push({
        bed, index: i, kind: PLOT_GRASS, crop: null,
        stage: 0, progress: 0, watered: false, pest: false,
      });
    }
  }
  return {
    seed,
    rng,
    plots,
    day: 1, // day of the year, 1..40
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: {},
    can: CAN_CAPACITY,
    tool: 'water',
    seedChoice: 'pippea',
    weather: 'sunny',
    season: 'spring',
    questDone: 0,
    questRewarded: false,
    harvestedTotal: 0,
    soldTotal: 0,
    earnedTotal: 0,
    gardener: { x: 955, y: 615, facing: 1 },
    selected: null, // {bed, index} plot under the cursor
    message: 'Welcome to Sunpetal Acres! Till a plot, plant a seed, water it.',
    messageUntil: 0,
    shopOpen: false,
    helpOpen: false,
    over: false,
    won: false,
    dayLog: [],
  };
}

/** Season and day-within-season for a year day. */
export function seasonOf(day) {
  const seasonIndex = Math.floor((day - 1) / 10) % 4;
  return SEASON_ORDER[seasonIndex];
}

export function dayInSeason(day) {
  return ((day - 1) % 10) + 1;
}

/** How fast a crop grows here: full speed in its seasons, half elsewhere,
 *  and in Winter only the two hardy crops grow at all. */
export function growthRate(cropId, season) {
  const crop = CROPS[cropId];
  if (season === 'winter' && !crop.seasons.includes('winter')) return 0;
  return crop.seasons.includes(season) ? 1 : 0.5;
}

export function plotAt(world, bed, index) {
  return world.plots[bed * GARDEN.plotsPerBed + index];
}

/** The plot whose rectangle contains point (x, y), or null. */
export function plotAtPoint(world, x, y) {
  const { plot, gap, bedGap } = GARDEN;
  for (let bed = 0; bed < GARDEN.beds; bed += 1) {
    const bedY = GARDEN.y + bed * (plot + bedGap);
    if (y < bedY || y >= bedY + plot) continue;
    for (let i = 0; i < GARDEN.plotsPerBed; i += 1) {
      const px = GARDEN.x + i * (plot + gap);
      if (x >= px && x < px + plot) return plotAt(world, bed, i);
    }
  }
  return null;
}

export function setMessage(world, text, now) {
  world.message = text;
  world.messageUntil = now + 4200;
}

// ---- Tools: what the gardener does to a plot. Each returns a sound name. ----

export function tillPlot(world, plot, now) {
  if (plot.kind !== PLOT_GRASS) return null;
  plot.kind = PLOT_SOIL;
  setMessage(world, 'Soil tilled — ready for seeds.', now);
  return 'till';
}

export function plantSeed(world, plot, now) {
  if (plot.kind !== PLOT_SOIL) return null;
  if (plot.crop) return null;
  const cropId = world.seedChoice;
  if ((world.seeds[cropId] || 0) <= 0) {
    setMessage(world, `No ${CROPS[cropId].name} seeds left — buy more at the market (B).`, now);
    return 'error';
  }
  world.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.stage = 0;
  plot.progress = 0;
  plot.watered = false;
  setMessage(world, `${CROPS[cropId].name} planted. Water it to help it grow.`, now);
  return 'plant';
}

export function waterPlot(world, plot, now) {
  if (plot.kind !== PLOT_SOIL || !plot.crop) return null;
  if (plot.watered) {
    setMessage(world, 'Already watered today.', now);
    return null;
  }
  if (world.can <= 0) {
    setMessage(world, 'The can is empty — refill at the well (click the well).', now);
    return 'error';
  }
  world.can -= 1;
  plot.watered = true;
  setMessage(world, 'Watered. It will grow overnight.', now);
  return 'water';
}

export function harvestPlot(world, plot, now) {
  if (!plot.crop || plot.stage < 4) return null;
  const cropId = plot.crop;
  world.harvest[cropId] = (world.harvest[cropId] || 0) + 1;
  world.harvestedTotal += 1;
  world.questDone += 1;
  plot.crop = null;
  plot.stage = 0;
  plot.progress = 0;
  plot.watered = false;
  plot.kind = PLOT_SOIL;
  setMessage(world, `${CROPS[cropId].name} harvested! Sell it at the market (V).`, now);
  return 'harvest';
}

export function shooPest(world, plot, now) {
  if (!plot.pest) return null;
  plot.pest = false;
  setMessage(world, 'Munchbug shooed away!', now);
  return 'pest';
}

/** Use the current tool on a plot; returns the sound to play, or null. */
export function useToolOn(world, plot, now) {
  if (!plot) return null;
  if (plot.pest) return shooPest(world, plot, now);
  if (world.tool === 'hoe') return tillPlot(world, plot, now);
  if (world.tool === 'seeds') return plantSeed(world, plot, now);
  if (world.tool === 'water') return waterPlot(world, plot, now);
  if (world.tool === 'basket') return harvestPlot(world, plot, now);
  return null;
}

// ---- Market: buy seeds, sell the harvest. ----

export function buySeed(world, cropId, now) {
  const crop = CROPS[cropId];
  if (world.coins < crop.seedPrice) {
    setMessage(world, `Not enough coins for ${crop.name} seeds (${crop.seedPrice}c).`, now);
    return 'error';
  }
  world.coins -= crop.seedPrice;
  world.seeds[cropId] = (world.seeds[cropId] || 0) + 1;
  setMessage(world, `Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`, now);
  return 'coin';
}

export function sellHarvest(world, now) {
  let total = 0;
  let count = 0;
  for (const cropId of CROP_ORDER) {
    const n = world.harvest[cropId] || 0;
    if (n > 0) {
      total += n * CROPS[cropId].value;
      count += n;
      world.harvest[cropId] = 0;
    }
  }
  if (count === 0) {
    setMessage(world, 'Basket is empty — harvest something first.', now);
    return 'error';
  }
  world.coins += total;
  world.soldTotal += count;
  world.earnedTotal += total;
  setMessage(world, `Sold ${count} harvest for ${total} coins!`, now);
  return 'coin';
}

export function refillCan(world, now) {
  if (world.can >= CAN_CAPACITY) {
    setMessage(world, 'The can is already full.', now);
    return null;
  }
  world.can = CAN_CAPACITY;
  setMessage(world, 'Can refilled at the well.', now);
  return 'water';
}

// ---- The day turns: growth, weather, pests, quests, seasons. ----

/** Advance to the next day. Returns an event name for sound/feedback. */
export function nextDay(world, now) {
  const { rng } = world;
  const season = seasonOf(world.day);
  const weather = WEATHER[world.weather];

  // Overnight growth: a watered (or rained-on) crop advances.
  let grew = 0;
  let drowned = 0;
  for (const plot of world.plots) {
    if (!plot.crop) continue;
    if (plot.pest) {
      // A munchbug left overnight eats the crop.
      plot.crop = null;
      plot.stage = 0;
      plot.progress = 0;
      plot.pest = false;
      drowned += 1;
      continue;
    }
    const wet = plot.watered || weather.waters;
    if (!wet) continue;
    const rate = growthRate(plot.crop, season) * weather.growth;
    if (rate <= 0) continue;
    plot.progress += rate;
    const crop = CROPS[plot.crop];
    const stage = Math.min(4, Math.floor((plot.progress / crop.days) * 5));
    if (stage > plot.stage) grew += 1;
    plot.stage = stage;
    plot.watered = false;
  }

  // A new day, a new season maybe, a new weather roll.
  world.day += 1;
  if (world.day > DAYS_PER_YEAR) {
    world.over = true;
    world.won = world.coins >= GOAL_COINS;
    setMessage(world, world.won ? 'The year is done — you won the fair!' : 'The year is done.', now);
    return 'season';
  }
  const newSeason = seasonOf(world.day);
  world.season = newSeason;
  world.weather = pick(rng, WEATHER_ORDER);
  const seasonChanged = newSeason !== season;
  if (seasonChanged) {
    world.questDone = 0;
    world.questRewarded = false;
  }

  // A munchbug may settle on a random growing crop.
  if (chance(rng, 0.35)) {
    const growing = world.plots.filter((p) => p.crop && p.stage >= 1 && p.stage < 4);
    if (growing.length > 0) {
      const victim = pick(rng, growing);
      victim.pest = true;
      setMessage(world, 'A munchbug landed on a crop! Click it to shoo it away.', now);
    }
  }

  const quest = QUESTS[newSeason];
  world.dayLog.push({
    day: world.day - 1, season, weather: world.weather, grew, lost: drowned,
    seasonChanged, quest: quest.text,
  });
  if (!world.dayLog) world.dayLog = [];
  if (seasonChanged) {
    setMessage(world, `${SEASONS[newSeason].name} has arrived! ${quest.text}.`, now);
    return 'season';
  }
  if (drowned > 0) setMessage(world, `Overnight a munchbug ate ${drowned} crop${drowned > 1 ? 's' : ''}!`, now);
  else if (world.weather === 'rainy') setMessage(world, 'Rain fell overnight — every bed is watered.', now);
  else if (grew > 0) setMessage(world, `${grew} crop${grew > 1 ? 's' : ''} grew overnight. Day ${world.day} of the year.`, now);
  else setMessage(world, `Day ${world.day}. Water your crops so they grow.`, now);
  return seasonChanged ? 'season' : 'day';
}

/** Claim the season quest reward when its target is met. */
export function claimQuest(world, now) {
  const quest = QUESTS[world.season];
  if (world.questRewarded || world.questDone < quest.target) return null;
  world.questRewarded = true;
  world.coins += quest.rewardCoins;
  for (const [cropId, n] of Object.entries(quest.rewardSeeds)) {
    world.seeds[cropId] = (world.seeds[cropId] || 0) + n;
  }
  setMessage(world, `Quest complete! +${quest.rewardCoins} coins and seeds.`, now);
  return 'quest';
}

/** A snapshot for the end screen and for tests. */
export function summary(world) {
  const planted = world.plots.filter((p) => p.crop).length;
  const mature = world.plots.filter((p) => p.crop && p.stage >= 4).length;
  return {
    day: world.day, season: world.season, coins: world.coins,
    harvested: world.harvestedTotal, sold: world.soldTotal, earned: world.earnedTotal,
    planted, mature, goal: GOAL_COINS, won: world.won, over: world.over,
  };
}
