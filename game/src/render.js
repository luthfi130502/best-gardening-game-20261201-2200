// Sunpetal Acres — render: every pixel of the garden is drawn here, by hand,
// on one canvas. No images, no fonts from the network; the art is shapes,
// the palette shifts with the season, and the gardener always holds the
// watering can when it is the chosen tool.

import {
  CROP_ORDER, CROPS, GARDEN, GOAL_COINS, QUESTS, SEASON_ORDER, SEASONS,
  STAGE_NAMES, TOOLS, TOOL_ORDER, UI, WEATHER,
} from './config.js';
import { dayInSeason, plotAt, seasonOf } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const FONT = '600 15px "Trebuchet MS", Verdana, sans-serif';
const FONT_BIG = '700 30px "Trebuchet MS", Verdana, sans-serif';
const FONT_TITLE = '800 54px "Trebuchet MS", Verdana, sans-serif';

/** Round-rectangle path helper. */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The garden floor: grass, a stone path, the well and the market stall. */
export function drawGround(ctx, world, time) {
  const season = SEASONS[world.season];
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 0, 1280, 720);
  // Soft mottling so the grass is not a flat sheet.
  ctx.fillStyle = 'rgba(0,0,0,0.05)';
  for (let i = 0; i < 40; i += 1) {
    const x = ((i * 173) % 1280) + 20;
    const y = ((i * 97) % 720) + 20;
    ellipse(ctx, x, y, 26, 10);
  }
  // Stone path down the right side of the beds, to the well.
  ctx.fillStyle = '#cbb98f';
  ctx.fillRect(850, 140, 40, 480);
  ctx.fillStyle = '#b3a075';
  for (let y = 150; y < 620; y += 42) {
    ctx.fillRect(854, y, 32, 30);
  }
  // The well, right of the beds: click it to refill the can.
  drawWell(ctx, 915, 560, time);
  // The market stall, top right: click it to buy seeds and sell harvest.
  drawMarket(ctx, 1010, 96, world, time);
}

function drawWell(ctx, x, y, time) {
  ctx.fillStyle = '#8a6b4f';
  ctx.fillRect(x - 34, y - 8, 68, 44);
  ctx.fillStyle = '#6e5238';
  ctx.fillRect(x - 40, y - 16, 80, 12);
  ctx.fillStyle = '#3f6d8e';
  ellipse(ctx, x, y + 2, 24, 8);
  ctx.strokeStyle = '#5d4630';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 14);
  ctx.lineTo(x - 30, y - 52);
  ctx.moveTo(x + 30, y - 14);
  ctx.lineTo(x + 30, y - 52);
  ctx.stroke();
  ctx.fillStyle = '#a34d3d';
  ctx.beginPath();
  ctx.moveTo(x - 40, y - 52);
  ctx.lineTo(x + 40, y - 52);
  ctx.lineTo(x, y - 76);
  ctx.closePath();
  ctx.fill();
  // Rope and bucket, gently swaying.
  const sway = Math.sin(time / 900) * 3;
  ctx.strokeStyle = '#d8c9a3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 52);
  ctx.lineTo(x + sway, y - 26);
  ctx.stroke();
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(x + sway - 9, y - 28, 18, 12);
  ctx.fillStyle = '#fff';
  ctx.font = '600 12px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WELL', x, y + 58);
}

function drawMarket(ctx, x, y, world, time) {
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(x - 8, y + 26, 116, 44);
  ctx.fillStyle = '#a34d3d';
  ctx.beginPath();
  ctx.moveTo(x - 22, y + 28);
  ctx.lineTo(x + 130, y + 28);
  ctx.lineTo(x + 116, y - 6);
  ctx.lineTo(x - 8, y - 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(x - 4 + i * 30, y - 6, 14, 34);
  }
  ctx.fillStyle = '#5d4630';
  ctx.font = '700 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MARKET', x + 54, y + 52);
  // Baskets of produce on the counter.
  const colours = ['#d94f3d', '#f2b705', '#7ec850'];
  colours.forEach((c, i) => {
    ctx.fillStyle = c;
    ellipse(ctx, x + 16 + i * 34, y + 24, 10, 7);
  });
}

// ---- Beds, plots and crops at every stage. ----

export function drawBeds(ctx, world, time) {
  const { plot, gap, bedGap } = GARDEN;
  for (let bed = 0; bed < GARDEN.beds; bed += 1) {
    const bedY = GARDEN.y + bed * (plot + bedGap);
    // Wooden frame around the bed.
    ctx.fillStyle = '#8a6b4f';
    roundRect(ctx, GARDEN.x - 8, bedY - 8, GARDEN.plotsPerBed * (plot + gap) - gap + 16, plot + 16, 10);
    ctx.fill();
    for (let i = 0; i < GARDEN.plotsPerBed; i += 1) {
      const px = GARDEN.x + i * (plot + gap);
      const p = plotAt(world, bed, i);
      drawPlot(ctx, p, px, bedY, plot, world, time);
    }
  }
}

function drawPlot(ctx, plot, x, y, size, world, time) {
  const season = SEASONS[world.season];
  const selected = world.selected === plot;
  if (plot.kind === 'grass') {
    ctx.fillStyle = season.grass;
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = SEASONS[world.season].leaf;
    // Tufts of grass.
    for (let i = 0; i < 5; i += 1) {
      const gx = x + 12 + i * 15;
      const gy = y + 18 + ((i * 29) % 50);
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + 3, gy - 10);
      ctx.lineTo(gx + 6, gy);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = plot.watered ? '#5d3f24' : season.soil;
    roundRect(ctx, x, y, size, size, 6);
    ctx.fill();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 3;
    for (let fy = y + 18; fy < y + size - 8; fy += 16) {
      ctx.beginPath();
      ctx.moveTo(x + 8, fy);
      ctx.lineTo(x + size - 8, fy);
      ctx.stroke();
    }
    if (plot.watered) {
      ctx.fillStyle = 'rgba(90,160,220,0.35)';
      ellipse(ctx, x + size / 2, y + size / 2, size / 2 - 8, size / 2 - 14);
    }
  }
  if (plot.crop) drawCrop(ctx, plot, x, y, size, world, time);
  if (plot.pest) drawPest(ctx, x + size / 2, y + 22, time);
  if (selected) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 5]);
    roundRect(ctx, x - 2, y - 2, size + 4, size + 4, 8);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

/** One crop, drawn for its stage: seed, sprout, budding, growing, mature. */
function drawCrop(ctx, plot, x, y, size, world, time) {
  const crop = CROPS[plot.crop];
  const cx = x + size / 2;
  const ground = y + size - 14;
  const sway = Math.sin(time / 700 + plot.bed * 1.3 + plot.index) * 2;
  if (plot.stage === 0) {
    ctx.fillStyle = '#e8dcc0';
    ellipse(ctx, cx - 8, ground, 4, 3);
    ellipse(ctx, cx + 8, ground, 4, 3);
    ellipse(ctx, cx, ground - 3, 4, 3);
    return;
  }
  const height = [0, 16, 26, 38, 48][plot.stage];
  const leafColour = SEASONS[world.season].leaf;
  // Stem.
  ctx.strokeStyle = '#4d8a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, ground);
  ctx.quadraticCurveTo(cx + sway, ground - height / 2, cx + sway * 1.5, ground - height);
  ctx.stroke();
  // Leaves, more of them as it grows.
  ctx.fillStyle = leafColour;
  const leaves = plot.stage >= 4 ? 4 : plot.stage >= 2 ? 3 : 2;
  for (let i = 0; i < leaves; i += 1) {
    const ly = ground - 8 - i * (height / 4);
    const side = i % 2 === 0 ? -1 : 1;
    ctx.beginPath();
    ctx.ellipse(cx + side * 10, ly, 11, 5, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (plot.stage >= 2) {
    // Bud.
    ctx.fillStyle = crop.flower;
    ellipse(ctx, cx + sway * 1.5, ground - height - 4, 6, 6);
  }
  if (plot.stage >= 3) {
    // Flower or fruit.
    ctx.fillStyle = crop.flower;
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      ellipse(ctx, cx + sway * 1.5 + Math.cos(a) * 9, ground - height - 4 + Math.sin(a) * 9, 6, 6);
    }
    ctx.fillStyle = crop.colour;
    ellipse(ctx, cx + sway * 1.5, ground - height - 4, 7, 7);
  }
  if (plot.stage >= 4) {
    // Ripe fruit hanging low, plus a sparkle.
    ctx.fillStyle = crop.colour;
    ellipse(ctx, cx - 12, ground - 16, 8, 8);
    ellipse(ctx, cx + 12, ground - 20, 8, 8);
    ellipse(ctx, cx, ground - 8, 8, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    const tw = 0.5 + 0.5 * Math.sin(time / 300);
    ellipse(ctx, cx + 16, ground - height - 12, 3 + tw, 3 + tw);
    ctx.fillStyle = '#fff';
    ctx.font = '700 11px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RIPE!', cx, y + 14);
  }
}

function drawPest(ctx, x, y, time) {
  const wob = Math.sin(time / 200) * 3;
  ctx.fillStyle = '#3a2e2e';
  ellipse(ctx, x + wob, y, 10, 7);
  ctx.fillStyle = '#fff';
  ellipse(ctx, x + wob - 4, y - 2, 2, 2);
  ellipse(ctx, x + wob + 4, y - 2, 2, 2);
  ctx.strokeStyle = '#3a2e2e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + wob - 8, y - 6);
  ctx.lineTo(x + wob - 13, y - 11);
  ctx.moveTo(x + wob + 8, y - 6);
  ctx.lineTo(x + wob + 13, y - 11);
  ctx.stroke();
}

// ---- The gardener: straw hat, apron, and the watering can in hand. ----

export function drawGardener(ctx, world, time) {
  const g = world.gardener;
  const bob = Math.sin(time / 240) * 1.5;
  const x = g.x;
  const y = g.y + bob;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ellipse(ctx, x, y + 26, 20, 6);
  // Legs and boots.
  ctx.fillStyle = '#4a3b2e';
  ctx.fillRect(x - 11, y + 8, 9, 16);
  ctx.fillRect(x + 2, y + 8, 9, 16);
  // Apron body.
  ctx.fillStyle = '#5b7fa6';
  roundRect(ctx, x - 14, y - 12, 28, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#f2e6c9';
  ctx.fillRect(x - 14, y - 12, 28, 8);
  // Arms.
  ctx.strokeStyle = '#f2e6c9';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 6);
  ctx.lineTo(x - 20, y + 6);
  ctx.moveTo(x + 12, y - 6);
  ctx.lineTo(x + 20, y + 4);
  ctx.stroke();
  // Head and straw hat.
  ctx.fillStyle = '#f0c8a0';
  ellipse(ctx, x, y - 20, 10, 10);
  ctx.fillStyle = '#e8c85a';
  ellipse(ctx, x, y - 26, 17, 5);
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(x - 8, y - 36, 16, 11);
  // The watering can, held in the right hand whenever it is the tool —
  // and drawn at the side whenever another tool is chosen.
  drawWateringCan(ctx, x + 24, y + 2, world.tool === 'water', time);
  if (world.tool === 'hoe') drawHoe(ctx, x - 26, y + 2);
  if (world.tool === 'basket') drawBasketHand(ctx, x + 24, y + 2);
}

function drawWateringCan(ctx, x, y, active, time) {
  ctx.save();
  ctx.translate(x, y);
  if (active) ctx.rotate(-0.25);
  ctx.fillStyle = '#3f7fb5';
  roundRect(ctx, -12, -8, 26, 18, 5);
  ctx.fill();
  ctx.fillStyle = '#2f6390';
  ctx.fillRect(-14, -10, 6, 20);
  // Spout.
  ctx.strokeStyle = '#3f7fb5';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(12, -2);
  ctx.lineTo(26, -12);
  ctx.stroke();
  ctx.fillStyle = '#2f6390';
  ellipse(ctx, 27, -13, 4, 3);
  // Handle.
  ctx.strokeStyle = '#2f6390';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-2, 1, 10, Math.PI * 0.6, Math.PI * 1.7);
  ctx.stroke();
  ctx.restore();
  if (active) {
    // A drip falling from the spout now and then.
    const drop = (time / 16) % 26;
    ctx.fillStyle = 'rgba(120,190,240,0.9)';
    ellipse(ctx, x + 28, y - 12 + drop, 2.5, 4);
  }
}

function drawHoe(ctx, x, y) {
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y - 14);
  ctx.lineTo(x, y + 14);
  ctx.stroke();
  ctx.fillStyle = '#9aa0a6';
  ctx.fillRect(x - 2, y - 20, 12, 7);
}

function drawBasketHand(ctx, x, y) {
  ctx.fillStyle = '#a8763e';
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 6);
  ctx.lineTo(x + 12, y - 6);
  ctx.lineTo(x + 8, y + 8);
  ctx.lineTo(x - 6, y + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7ec850';
  ellipse(ctx, x - 2, y - 8, 5, 4);
  ellipse(ctx, x + 6, y - 8, 5, 4);
}

// ---- Particles: water drops, sparkles, petals. ----

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    if (p.kind === 'drop') {
      ctx.fillStyle = 'rgba(120,190,240,0.9)';
      ellipse(ctx, p.x, p.y, 3, 5);
    } else if (p.kind === 'spark') {
      ctx.fillStyle = `rgba(255,220,90,${Math.max(0, p.life)})`;
      ellipse(ctx, p.x, p.y, 4, 4);
    } else if (p.kind === 'petal') {
      ctx.fillStyle = p.colour;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillRect(-4, -2, 8, 4);
      ctx.restore();
    }
  }
}

// ---- The interface: top bar, season calendar, seed and harvest panels. ----

export function drawTopBar(ctx, world) {
  const season = SEASONS[world.season];
  ctx.fillStyle = 'rgba(40,32,20,0.85)';
  ctx.fillRect(0, 0, 1280, 64);
  ctx.fillStyle = '#fff';
  ctx.font = '800 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌻 Sunpetal Acres', 16, 28);
  ctx.font = FONT;
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`Year Day ${world.day} / 40`, 16, 50);
  // Coins.
  ctx.fillStyle = '#ffd94d';
  ellipse(ctx, 250, 24, 12, 12);
  ctx.fillStyle = '#8a6b1f';
  ctx.font = '800 14px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('¢', 250, 29);
  ctx.fillStyle = '#fff';
  ctx.font = '800 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${world.coins}`, 268, 31);
  ctx.font = FONT;
  ctx.fillStyle = '#cfe8ff';
  ctx.fillText(`Goal ${GOAL_COINS}¢`, 268, 52);
  drawCalendar(ctx, world);
  // Weather chip, top right.
  const weather = WEATHER[world.weather];
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, 990, 10, 130, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '700 16px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(weather.name, 1055, 30);
  ctx.font = '12px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#d8ecff';
  ctx.fillText(season.name, 1055, 48);
  // Sound + help hints.
  ctx.fillStyle = '#fff';
  ctx.font = FONT;
  ctx.textAlign = 'right';
  ctx.fillText('M mute · H help', 1264, 30);
  ctx.fillText('N end day · B market', 1264, 50);
}

/** The season calendar: four seasons, ten day-dots each, today lit up. */
export function drawCalendar(ctx, world) {
  const { x, y, w, h } = UI.calendar;
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  const cellW = w / 4;
  SEASON_ORDER.forEach((seasonId, si) => {
    const s = SEASONS[seasonId];
    const cx = x + si * cellW;
    const isCurrent = seasonId === world.season;
    if (isCurrent) {
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      roundRect(ctx, cx + 3, y + 3, cellW - 6, h - 6, 8);
      ctx.fill();
    }
    ctx.fillStyle = isCurrent ? '#fff' : '#d8e6f2';
    ctx.font = '700 13px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${s.icon} ${s.name}`, cx + cellW / 2, y + 18);
    for (let d = 0; d < 10; d += 1) {
      const dotX = cx + 18 + d * 12;
      const dotY = y + 34;
      const isToday = isCurrent && d === dayInSeason(world.day) - 1;
      const isPast = isCurrent && d < dayInSeason(world.day) - 1;
      ctx.fillStyle = isToday ? '#ffd94d' : isPast ? '#8fd6a0' : 'rgba(255,255,255,0.35)';
      ellipse(ctx, dotX, dotY, isToday ? 6 : 4, isToday ? 6 : 4);
    }
  });
}

/** Seed inventory: every crop, its seeds, the chosen one highlighted. */
export function drawSeedPanel(ctx, world) {
  const x = 16;
  let y = 132;
  ctx.fillStyle = 'rgba(40,32,20,0.82)';
  roundRect(ctx, x, y, 210, 250, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '700 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌱 Seed Pouch', x + 12, y + 22);
  ctx.font = '12px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#cfe8ff';
  ctx.fillText('Click a seed, then plant (2)', x + 12, y + 40);
  y += 52;
  for (const cropId of CROP_ORDER) {
    const crop = CROPS[cropId];
    const count = world.seeds[cropId] || 0;
    const chosen = world.seedChoice === cropId;
    if (chosen) {
      ctx.fillStyle = 'rgba(255,217,77,0.3)';
      roundRect(ctx, x + 6, y - 14, 198, 26, 7);
      ctx.fill();
    }
    ctx.fillStyle = crop.colour;
    ellipse(ctx, x + 22, y - 2, 8, 8);
    ctx.fillStyle = count > 0 ? '#fff' : '#9aa7b5';
    ctx.font = '600 14px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(crop.name, x + 38, y + 2);
    ctx.textAlign = 'right';
    ctx.fillText(`× ${count}`, x + 196, y + 2);
    ctx.textAlign = 'left';
    y += 30;
  }
  ctx.font = '12px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText('Q cycles the seed', x + 12, y + 8);
}

/** Harvest basket: what has been picked, and its sell value. */
export function drawBasketPanel(ctx, world) {
  const { x, y, w } = UI.basketPanel;
  let total = 0;
  let count = 0;
  for (const cropId of CROP_ORDER) {
    const n = world.harvest[cropId] || 0;
    total += n * CROPS[cropId].value;
    count += n;
  }
  ctx.fillStyle = 'rgba(40,32,20,0.82)';
  roundRect(ctx, x, y, w, 210, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '700 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🧺 Harvest Basket', x + 12, y + 22);
  ctx.font = '12px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#cfe8ff';
  ctx.fillText('Press V to sell at the market', x + 12, y + 40);
  let rowY = y + 62;
  let any = false;
  for (const cropId of CROP_ORDER) {
    const n = world.harvest[cropId] || 0;
    if (n === 0) continue;
    any = true;
    ctx.fillStyle = CROPS[cropId].colour;
    ellipse(ctx, x + 22, rowY - 2, 8, 8);
    ctx.fillStyle = '#fff';
    ctx.font = '600 14px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(CROPS[cropId].name, x + 38, rowY + 2);
    ctx.textAlign = 'right';
    ctx.fillText(`× ${n}  ·  ${n * CROPS[cropId].value}¢`, x + w - 14, rowY + 2);
    ctx.textAlign = 'left';
    rowY += 26;
  }
  if (!any) {
    ctx.fillStyle = '#9aa7b5';
    ctx.font = '600 13px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('Nothing picked yet —', x + 12, rowY);
    ctx.fillText('harvest ripe crops (4).', x + 12, rowY + 18);
  }
  ctx.fillStyle = '#ffd94d';
  ctx.font = '700 14px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`Basket value: ${total}¢  (${count} items)`, x + 12, y + 190);
}

/** The season quest, with its progress bar. */
export function drawQuestPanel(ctx, world) {
  const { x, y, w } = UI.questPanel;
  const quest = QUESTS[world.season];
  ctx.fillStyle = 'rgba(40,32,20,0.82)';
  roundRect(ctx, x, y, w, 92, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '700 14px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('⭐ Season Quest', x + 12, y + 22);
  ctx.font = '600 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(quest.text, x + 12, y + 42);
  // Progress bar.
  const pct = Math.min(1, world.questDone / quest.target);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, x + 12, y + 52, w - 24, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#8fd6a0';
  roundRect(ctx, x + 12, y + 52, (w - 24) * pct, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '600 12px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(
    world.questRewarded ? 'Reward claimed!' : `${world.questDone} / ${quest.target}  ·  reward ${quest.rewardCoins}¢ + seeds`,
    x + 12, y + 80,
  );
}

/** The tool belt along the bottom, with the watering can always visible. */
export function drawToolBelt(ctx, world) {
  const { x, y, w, h } = UI.toolBelt;
  ctx.fillStyle = 'rgba(40,32,20,0.82)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  TOOL_ORDER.forEach((toolId, i) => {
    const tool = TOOLS[toolId];
    const bx = x + 12 + i * 118;
    const chosen = world.tool === toolId;
    if (chosen) {
      ctx.fillStyle = 'rgba(255,217,77,0.35)';
      roundRect(ctx, bx, y + 8, 106, 52, 9);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.font = '700 14px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${tool.key} ${tool.name}`, bx + 10, y + 28);
    ctx.font = '12px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#cfe8ff';
    ctx.fillText(tool.blurb, bx + 10, y + 46);
  });
  // Water level in the can.
  const canX = x + 488;
  ctx.fillStyle = '#fff';
  ctx.font = '700 14px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('💧 Can', canX, y + 28);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, canX, y + 36, 130, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#6fb7e8';
  roundRect(ctx, canX, y + 36, 130 * (world.can / 12), 12, 6);
  ctx.fill();
  ctx.fillStyle = '#cfe8ff';
  ctx.font = '12px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`${world.can} / 12 — refill at the well`, canX, y + 62);
}

// ---- Messages, shop, help, title and end screens. ----

export function drawMessage(ctx, world, now) {
  if (now > world.messageUntil || !world.message) return;
  ctx.fillStyle = 'rgba(40,32,20,0.85)';
  const w = Math.min(760, ctx.measureText(world.message).width + 40);
  roundRect(ctx, 640 - w / 2, 76, w, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = FONT;
  ctx.textAlign = 'center';
  ctx.fillText(world.message, 640, 98);
}

export function drawEndDayButton(ctx, world) {
  const { x, y, w, h } = UI.endDayButton;
  ctx.fillStyle = '#5da244';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '800 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 End Day (N)', x + w / 2, y + 24);
  ctx.font = '12px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Crops grow overnight', x + w / 2, y + 44);
}

export function drawShop(ctx, world) {
  ctx.fillStyle = 'rgba(20,16,10,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#f7efdc';
  roundRect(ctx, 340, 110, 600, 480, 16);
  ctx.fill();
  ctx.fillStyle = '#3a2e2e';
  ctx.font = '800 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌻 Sunpetal Market', 640, 152);
  ctx.font = FONT;
  ctx.fillText(`Your coins: ${world.coins}¢   ·   Click a seed to buy · B or Esc to close`, 640, 180);
  let y = 216;
  for (const cropId of CROP_ORDER) {
    const crop = CROPS[cropId];
    ctx.fillStyle = '#fff';
    roundRect(ctx, 380, y, 520, 52, 10);
    ctx.fill();
    ctx.fillStyle = crop.colour;
    ellipse(ctx, 408, y + 26, 12, 12);
    ctx.fillStyle = '#3a2e2e';
    ctx.font = '700 16px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, 432, y + 22);
    ctx.font = '13px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#6b5a44';
    ctx.fillText(`${crop.blurb}  ·  ${crop.days} days  ·  sells ${crop.value}¢  ·  likes ${crop.seasons.join(', ')}`, 432, y + 42);
    ctx.fillStyle = '#3a2e2e';
    ctx.font = '800 16px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${crop.seedPrice}¢`, 872, y + 32);
    ctx.textAlign = 'left';
    y += 62;
  }
  ctx.fillStyle = '#5da244';
  roundRect(ctx, 480, 520, 320, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '800 16px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sell all harvest (V)', 640, 548);
}

export function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(20,16,10,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#f7efdc';
  roundRect(ctx, 340, 120, 600, 460, 16);
  ctx.fill();
  ctx.fillStyle = '#3a2e2e';
  ctx.font = '800 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('How to play', 640, 162);
  const lines = [
    'Move with WASD or arrow keys. Click a plot to use the tool.',
    '1 Hoe — till grass into soil.  2 Seeds — plant the chosen seed.',
    '3 Watering Can — water a plot (the can holds 12, refill at the well).',
    '4 Basket — pick ripe crops.  Q cycles the seed.  V sells the harvest.',
    'B opens the market.  N ends the day — watered crops grow overnight.',
    'Rain waters every bed for free. Munchbugs eat crops: click them away.',
    'Each season brings a quest. Reach 300 coins by the end of Winter',
    'to win the Sunpetal Fair. Crops grow best in their own seasons.',
  ];
  ctx.font = '600 15px "Trebuchet MS", Verdana, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, 640, 206 + i * 32));
  ctx.font = '600 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#6b5a44';
  ctx.fillText('H or Esc to close · M to mute the music', 640, 540);
}

export function drawTitle(ctx, world, time) {
  const season = SEASONS[world.season];
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, 1280, 720);
  // Rolling hills and flowers behind the title.
  ctx.fillStyle = season.grass;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(320, 440, 640, 510);
  ctx.quadraticCurveTo(960, 580, 1280, 490);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 26; i += 1) {
    const fx = ((i * 211) % 1280) + 10;
    const fy = 540 + ((i * 67) % 160);
    ctx.fillStyle = ['#f2b705', '#d94f3d', '#fff', '#e88bb0'][i % 4];
    ellipse(ctx, fx, fy, 6, 6);
  }
  ctx.fillStyle = '#3a2e2e';
  ctx.font = FONT_TITLE;
  ctx.textAlign = 'center';
  ctx.fillText('🌻 Sunpetal Acres', 640, 220);
  ctx.font = '600 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#5d4630';
  ctx.fillText('A four-season gardening game — plant, water, harvest, and win the fair.', 640, 264);
  ctx.fillStyle = '#5da244';
  const pulse = 0.85 + 0.15 * Math.sin(time / 400);
  roundRect(ctx, 490, 310, 300, 64, 14);
  ctx.globalAlpha = pulse;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff';
  ctx.font = '800 24px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Click or press Enter to play', 640, 350);
  ctx.fillStyle = '#5d4630';
  ctx.font = '600 16px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('WASD to walk · 1-4 tools · N ends the day · H for help', 640, 420);
  ctx.fillText('Four seasons, six original crops, quests, weather and munchbugs.', 640, 448);
  ctx.font = '600 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#8a7a5a';
  ctx.fillText('An original game — art, sounds and names made for Sunpetal Acres.', 640, 500);
}

export function drawEnd(ctx, world) {
  ctx.fillStyle = 'rgba(20,16,10,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#f7efdc';
  roundRect(ctx, 340, 120, 600, 470, 16);
  ctx.fill();
  ctx.fillStyle = '#3a2e2e';
  ctx.font = FONT_TITLE;
  ctx.textAlign = 'center';
  ctx.fillText(world.won ? '🏆 You won the fair!' : '🌻 The year is done', 640, 210);
  ctx.font = '600 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#5d4630';
  ctx.fillText(
    world.won
      ? `You reached ${world.coins} coins — the Sunpetal Fair is yours!`
      : `You finished with ${world.coins} coins — the fair needed ${GOAL_COINS}.`,
    640, 258,
  );
  const rows = [
    ['Crops harvested', `${world.harvestedTotal}`],
    ['Harvests sold', `${world.soldTotal}`],
    ['Coins earned selling', `${world.earnedTotal}¢`],
    ['Coins in hand', `${world.coins}¢`],
    ['Days gardened', '40'],
  ];
  ctx.font = '600 17px "Trebuchet MS", Verdana, sans-serif';
  rows.forEach(([label, value], i) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5d4630';
    ctx.fillText(label, 460, 310 + i * 34);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#3a2e2e';
    ctx.fillText(value, 820, 310 + i * 34);
  });
  ctx.textAlign = 'center';
  ctx.font = '600 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#8a7a5a';
  ctx.fillText('Press R to garden another year.', 640, 540);
}
