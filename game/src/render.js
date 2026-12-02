// All of Sunpatch Garden's drawing: the beds and plants, the season calendar,
// the tool bench, the seed and harvest inventory, and the tool in hand.
// Pure canvas, no images: every plant and prop is drawn from shapes.

import { CROPS, CROP_IDS, cropStage } from './crops.js';
import { COLS, DAYS_PER_SEASON, GOAL_COINS, ROWS, SEASONS, TOOL_CAN, TOOL_HARVEST, YEAR_DAYS, seasonOf } from './garden.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const GARDEN = { x: 28, y: 108, bedW: 164, bedH: 116, gap: 10 };
export const PANEL = { x: 908, w: 344 };

export const RECTS = {
  seedTool: { x: 920, y: 252, w: 102, h: 62 },
  canTool: { x: 1029, y: 252, w: 102, h: 62 },
  harvestTool: { x: 1138, y: 252, w: 102, h: 62 },
  buy: { x: 920, y: 372, w: 320, h: 34 },
  endDay: { x: 920, y: 660, w: 320, h: 38 },
};
export const CHIP_Y = 322;
export const CHIP_W = 77;

export function bedRect(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return {
    x: GARDEN.x + col * (GARDEN.bedW + GARDEN.gap),
    y: GARDEN.y + row * (GARDEN.bedH + GARDEN.gap),
    w: GARDEN.bedW,
    h: GARDEN.bedH,
  };
}

export function chipRect(order) {
  return { x: 920 + order * (CHIP_W + 4), y: CHIP_Y, w: CHIP_W, h: 42 };
}

const PALETTES = {
  spring: { sky: '#aee3f5', grass: '#79c25f', grassDark: '#67ad4f', soil: '#8a5a33', soilWet: '#5f3d20', trim: '#ff9fb2' },
  summer: { sky: '#8fd4f7', grass: '#6fba52', grassDark: '#5da344', soil: '#96622f', soilWet: '#654321', trim: '#ffd94d' },
  autumn: { sky: '#f2cf9e', grass: '#a9a24f', grassDark: '#93903f', soil: '#7d4f27', soilWet: '#54331a', trim: '#ef8f2c' },
  winter: { sky: '#cfdce8', grass: '#b9c9bd', grassDark: '#a3b5a8', soil: '#6e4a2c', soilWet: '#4a2f1a', trim: '#e8f2ff' },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function sparkle(ctx, x, y, size, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff6b0';
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x + size * 0.28, y - size * 0.28);
  ctx.lineTo(x + size, y);
  ctx.lineTo(x + size * 0.28, y + size * 0.28);
  ctx.lineTo(x, y + size);
  ctx.lineTo(x - size * 0.28, y + size * 0.28);
  ctx.lineTo(x - size, y);
  ctx.lineTo(x - size * 0.28, y - size * 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The watering can, drawn anywhere: body, spout with a rose head, handle and band. */
export function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#2f9e8f';
  ctx.beginPath();
  ctx.moveTo(-16, -12);
  ctx.lineTo(14, -12);
  ctx.lineTo(18, 14);
  ctx.lineTo(-12, 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#27857a';
  ctx.fillRect(-16, -16, 30, 6);
  ctx.strokeStyle = '#27857a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.lineTo(-30, 4);
  ctx.stroke();
  ctx.fillStyle = '#3fb3a4';
  ctx.beginPath();
  ctx.ellipse(-33, 6, 6, 4, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#27857a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(16, -2, 10, -1.1, 1.2);
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(-16, -2, 32, 4);
  ctx.restore();
}

function drawPlant(ctx, bed, cx, soilY, t) {
  const crop = CROPS[bed.crop];
  const stage = cropStage(bed.crop, bed.growth);
  const sway = Math.sin(t * 1.4 + cx * 0.05) * 2;
  ctx.lineWidth = 3;
  if (stage === 0) {
    ctx.fillStyle = '#caa06a';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.ellipse(cx + i * 14, soilY - 2, 4, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 1) {
    ctx.strokeStyle = crop.leaf;
    ctx.beginPath();
    ctx.moveTo(cx, soilY);
    ctx.quadraticCurveTo(cx + sway, soilY - 10, cx + sway, soilY - 16);
    ctx.stroke();
    leaf(ctx, cx + sway, soilY - 16, 16, -0.5, crop.leaf);
    leaf(ctx, cx + sway, soilY - 16, 16, Math.PI + 0.5, crop.leaf);
    return;
  }
  if (bed.crop === 'turnip') {
    for (let i = 0; i < 5; i += 1) leaf(ctx, cx, soilY - 18, 26, -2.4 + i * 0.55, crop.leaf);
    if (stage === 3) {
      ctx.fillStyle = '#f3e9f7';
      ctx.beginPath();
      ctx.ellipse(cx, soilY - 4, 15, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(cx, soilY - 10, 15, 7, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (bed.crop === 'pumpkin') {
    ctx.strokeStyle = crop.leaf;
    ctx.beginPath();
    ctx.moveTo(cx - 34, soilY - 2);
    ctx.quadraticCurveTo(cx - 10, soilY - 16, cx + 6, soilY - 6);
    ctx.quadraticCurveTo(cx + 22, soilY + 2, cx + 36, soilY - 8);
    ctx.stroke();
    leaf(ctx, cx - 22, soilY - 10, 22, -0.9, crop.leaf);
    leaf(ctx, cx + 16, soilY - 12, 24, -0.2, crop.leaf);
    leaf(ctx, cx + 2, soilY - 18, 20, -1.6, crop.leaf);
    if (stage === 2) {
      ctx.fillStyle = '#8fae4c';
      ctx.beginPath();
      ctx.ellipse(cx + 20, soilY - 8, 10, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(cx + 14, soilY - 14, 24, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d97a1e';
      ctx.lineWidth = 2;
      for (const dx of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.ellipse(cx + 14 + dx * 0.6, soilY - 14, Math.abs(dx) + 5, 17, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#5d7a2e';
      ctx.fillRect(cx + 11, soilY - 36, 6, 7);
    }
    return;
  }
  // Tomato and berry: a leafy bush that fruits as it matures.
  const bush = bed.crop === 'berry' ? 30 : 34;
  ctx.fillStyle = crop.leaf;
  for (const [dx, dy, r] of [[-18, -16, 15], [0, -26, 19], [18, -15, 15], [0, -10, 16]]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx + sway * 0.4, soilY + dy, r, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#2e6b30';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, soilY);
  ctx.lineTo(cx + sway * 0.4, soilY - 14);
  ctx.stroke();
  const fruits = stage === 3 ? 5 : stage === 2 ? 3 : 0;
  for (let i = 0; i < fruits; i += 1) {
    const fx = cx + [-16, 10, -4, 20, -24][i];
    const fy = soilY - [18, 24, 30, 12, 26][i];
    ctx.fillStyle = stage === 3 ? crop.fruit : '#c9d66b';
    ctx.beginPath();
    ctx.ellipse(fx, fy, bed.crop === 'berry' ? 5 : 7, bed.crop === 'berry' ? 5 : 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) sparkle(ctx, cx + bush * 0.7, soilY - 44, 7, 0.65 + 0.35 * Math.sin(t * 3 + cx));
}

function drawBackground(ctx, state, pal, t) {
  ctx.fillStyle = pal.grass;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = pal.grassDark;
  for (let i = 0; i < 26; i += 1) {
    const x = (i * 173) % 900;
    const y = 120 + ((i * 251) % 560);
    ctx.fillRect(x, y, 26, 4);
  }
  // A low fence along the top of the garden.
  ctx.fillStyle = '#b08954';
  ctx.fillRect(GARDEN.x - 6, 84, COLS * (GARDEN.bedW + GARDEN.gap) + 2, 8);
  for (let i = 0; i <= COLS * 3; i += 1) ctx.fillRect(GARDEN.x - 2 + i * 58, 74, 7, 28);
  // Flower dots in the season's trim colour.
  ctx.fillStyle = pal.trim;
  for (let i = 0; i < 14; i += 1) {
    const x = 40 + ((i * 131) % 840);
    const y = 626 + ((i * 37) % 26);
    ctx.beginPath();
    ctx.ellipse(x, y, 4, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.rainToday) {
    ctx.strokeStyle = 'rgba(70,120,200,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 22; i += 1) {
      const x = (i * 97 + t * 160) % 900;
      const y = (i * 61 + t * 320) % 560 + 100;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 14);
      ctx.stroke();
    }
  }
}

function drawBeds(ctx, state, pal, t) {
  for (let index = 0; index < state.beds.length; index += 1) {
    const bed = state.beds[index];
    const r = bedRect(index);
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    roundRect(ctx, r.x + 3, r.y + 5, r.w, r.h, 12);
    ctx.fill();
    ctx.fillStyle = bed.moisture > 0 ? pal.soilWet : pal.soil;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = '#6d4525';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.13)';
    ctx.lineWidth = 2;
    for (let line = 1; line <= 2; line += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 12, r.y + line * (r.h / 3));
      ctx.lineTo(r.x + r.w - 12, r.y + line * (r.h / 3));
      ctx.stroke();
    }
    if (bed.moisture > 0) {
      ctx.fillStyle = '#7ec3ee';
      ctx.beginPath();
      ctx.ellipse(r.x + r.w - 20, r.y + 18, 5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      if (bed.moisture >= 2) {
        ctx.beginPath();
        ctx.ellipse(r.x + r.w - 34, r.y + 15, 4, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (bed.crop !== null) drawPlant(ctx, bed, r.x + r.w / 2, r.y + r.h - 14, t);
    if (index === state.cursor) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 14);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

function drawHeader(ctx, state, pal) {
  ctx.fillStyle = pal.sky;
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(120, 22, 42, 12, 0, 0, Math.PI * 2);
  ctx.ellipse(160, 30, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#274b26';
  ctx.font = '700 30px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Sunpatch Garden', 28, 42);
  // Coins and the goal bar.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.ellipse(596, 32, 14, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a514';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#274b26';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText(`${state.coins}`, 618, 41);
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(`Goal: ${GOAL_COINS} coins by Day ${YEAR_DAYS}`, 700, 27);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  roundRect(ctx, 700, 36, 300, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#f2a71b';
  roundRect(ctx, 700, 36, 300 * Math.min(1, state.coins / GOAL_COINS), 12, 6);
  ctx.fill();
  ctx.fillStyle = '#274b26';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Earned this year: ${state.earned}`, 1240, 41);
  ctx.textAlign = 'left';
}

function card(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(255,252,240,0.94)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,40,0.35)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = '#5a4632';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText(title, x + 14, y + 24);
}

function drawCalendar(ctx, state, pal) {
  const x = PANEL.x;
  card(ctx, x, 76, PANEL.w, 118, 'SEASON CALENDAR');
  const name = seasonOf(state.day);
  ctx.fillStyle = '#274b26';
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.fillText(`${name[0].toUpperCase()}${name.slice(1)}`, x + 14, 128);
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillStyle = '#5a4632';
  ctx.fillText(`Day ${state.day} of ${YEAR_DAYS}${state.rainToday ? ' · rain last night' : ''}`, x + 130, 128);
  // The year strip: 28 day cells in their season colours, today ringed.
  const seasonColors = { spring: '#8ed081', summer: '#ffd94d', autumn: '#ef8f2c', winter: '#bcd6f2' };
  for (let d = 1; d <= YEAR_DAYS; d += 1) {
    const cx = x + 14 + (d - 1) * 11.4;
    ctx.fillStyle = seasonColors[seasonOf(d)];
    roundRect(ctx, cx, 146, 9, 20, 3);
    ctx.fill();
    if (d === state.day) {
      ctx.strokeStyle = '#274b26';
      ctx.lineWidth = 2;
      roundRect(ctx, cx - 2, 144, 13, 24, 4);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#5a4632';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Spring', x + 14, 182);
  ctx.fillText('Summer', x + 94, 182);
  ctx.fillText('Autumn', x + 174, 182);
  ctx.fillText('Winter', x + 254, 182);
  void pal;
}

function toolButton(ctx, rect, label, selected, drawIcon) {
  ctx.fillStyle = selected ? '#ffe9a8' : '#f4ecd8';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  ctx.strokeStyle = selected ? '#d9a514' : 'rgba(90,70,40,0.4)';
  ctx.lineWidth = selected ? 3 : 2;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.stroke();
  drawIcon(rect.x + rect.w / 2, rect.y + 24);
  ctx.fillStyle = '#5a4632';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h - 8);
  ctx.textAlign = 'left';
}

function drawTools(ctx, state) {
  const x = PANEL.x;
  card(ctx, x, 206, PANEL.w, 208, 'TOOL BENCH');
  toolButton(ctx, RECTS.seedTool, 'Seeds', state.tool.kind === 'seed', (cx, cy) => {
    ctx.fillStyle = '#b678c9';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 10, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    leaf(ctx, cx, cy - 8, 14, -0.6, '#4da34d');
  });
  toolButton(ctx, RECTS.canTool, 'Water can', state.tool.kind === TOOL_CAN, (cx, cy) => {
    drawWateringCan(ctx, cx, cy, 0.85, -0.12);
  });
  toolButton(ctx, RECTS.harvestTool, 'Harvest', state.tool.kind === TOOL_HARVEST, (cx, cy) => {
    ctx.fillStyle = '#e2483d';
    ctx.beginPath();
    ctx.ellipse(cx - 6, cy + 4, 9, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3f9142';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 4);
    ctx.quadraticCurveTo(cx - 2, cy - 12, cx + 6, cy - 12);
    ctx.stroke();
  });
  // Seed chips: pick which seed the pouch holds.
  for (let i = 0; i < CROP_IDS.length; i += 1) {
    const id = CROP_IDS[i];
    const r = chipRect(i);
    const selected = state.tool.kind === 'seed' && state.tool.crop === id;
    ctx.fillStyle = selected ? '#dff0c8' : '#f4ecd8';
    roundRect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    ctx.strokeStyle = selected ? '#67ad4f' : 'rgba(90,70,40,0.35)';
    ctx.lineWidth = 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.stroke();
    ctx.fillStyle = CROPS[id].fruit;
    ctx.beginPath();
    ctx.ellipse(r.x + 14, r.y + 15, 7, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a4632';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillText(CROPS[id].name, r.x + 26, r.y + 19);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(`x${state.seeds[id]}`, r.x + 26, r.y + 34);
  }
  // Buy button for the selected seed.
  ctx.fillStyle = '#f2a71b';
  roundRect(ctx, RECTS.buy.x, RECTS.buy.y, RECTS.buy.w, RECTS.buy.h, 9);
  ctx.fill();
  ctx.fillStyle = '#4a3205';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const sel = CROPS[state.tool.crop];
  ctx.fillText(`Buy a ${sel.name} seed — ${sel.seedCost} coins (B)`, RECTS.buy.x + RECTS.buy.w / 2, RECTS.buy.y + 22);
  ctx.textAlign = 'left';
}

function drawInventory(ctx, state) {
  const x = PANEL.x;
  card(ctx, x, 426, PANEL.w, 128, 'INVENTORY');
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillStyle = '#5a4632';
  ctx.fillText('Seed pouch', x + 14, 474);
  ctx.fillText('Harvest crate', x + 180, 474);
  ctx.font = '13px system-ui, sans-serif';
  for (let i = 0; i < CROP_IDS.length; i += 1) {
    const id = CROP_IDS[i];
    const y = 496 + i * 15;
    ctx.fillStyle = CROPS[id].fruit;
    ctx.beginPath();
    ctx.ellipse(x + 20, y - 4, 5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3c2f22';
    ctx.fillText(`${CROPS[id].name} seeds: ${state.seeds[id]}`, x + 32, y);
    ctx.fillText(`${CROPS[id].name}: ${state.produce[id]}`, x + 186, y);
  }
}

function drawHandAndDay(ctx, state) {
  const x = PANEL.x;
  card(ctx, x, 566, PANEL.w, 82, 'IN HAND');
  if (state.tool.kind === TOOL_CAN) {
    drawWateringCan(ctx, x + 52, 618, 1.15, -0.15);
    ctx.fillStyle = '#274b26';
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillText('Watering can', x + 96, 604);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = '#5a4632';
    ctx.fillText('Click a bed to soak its soil.', x + 96, 626);
  } else if (state.tool.kind === TOOL_HARVEST) {
    ctx.fillStyle = '#e2483d';
    ctx.beginPath();
    ctx.ellipse(x + 50, 618, 14, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    leaf(ctx, x + 50, 604, 18, -0.8, '#3f9142');
    ctx.fillStyle = '#274b26';
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillText('Harvest hands', x + 96, 604);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = '#5a4632';
    ctx.fillText('Click a ripe crop to pick it.', x + 96, 626);
  } else {
    const crop = CROPS[state.tool.crop];
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(x + 50, 620, 12, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    leaf(ctx, x + 50, 604, 16, -0.7, crop.leaf);
    ctx.fillStyle = '#274b26';
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillText(`${crop.name} seeds`, x + 96, 604);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = '#5a4632';
    ctx.fillText(`${crop.blurb} · ${crop.days} watered days · sells ${crop.sell}`, x + 96, 626);
  }
  ctx.fillStyle = state.over ? '#9a8f7a' : '#67ad4f';
  roundRect(ctx, RECTS.endDay.x, RECTS.endDay.y, RECTS.endDay.w, RECTS.endDay.h, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.over ? 'The year is over' : 'End the day  (Space)', RECTS.endDay.x + RECTS.endDay.w / 2, RECTS.endDay.y + 25);
  ctx.textAlign = 'left';
}

function drawMessage(ctx, state) {
  ctx.fillStyle = 'rgba(30,45,25,0.82)';
  roundRect(ctx, 28, 622, 856, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#f5efdc';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(state.message, 44, 644);
  ctx.fillStyle = 'rgba(30,45,25,0.6)';
  ctx.font = '12.5px system-ui, sans-serif';
  ctx.fillText('Keys: 1-4 seeds · W water · H harvest · B buy · arrows choose a bed · Enter use tool · Space end day', 28, 676);
  ctx.fillStyle = 'rgba(30,45,25,0.82)';
  ctx.font = '12.5px system-ui, sans-serif';
}

function drawCursorTool(ctx, state, t) {
  if (!state.mouse.inside || state.over) return;
  const { x, y } = state.mouse;
  if (state.tool.kind === TOOL_CAN) {
    drawWateringCan(ctx, x + 16, y + 6, 1.05, -0.35);
    ctx.fillStyle = 'rgba(126,195,238,0.85)';
    for (let i = 0; i < 3; i += 1) {
      const dy = ((t * 90 + i * 9) % 26);
      ctx.beginPath();
      ctx.ellipse(x - 14 + i * 6, y + 18 + dy, 2.4, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (state.tool.kind === TOOL_HARVEST) {
    sparkle(ctx, x + 8, y - 6, 8, 0.8);
  } else {
    const crop = CROPS[state.tool.crop];
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(x + 6, y + 4, 7, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(24,44,22,0.55)';
  ctx.fillRect(GARDEN.x - 8, 250, COLS * (GARDEN.bedW + GARDEN.gap) + 8, 168);
  ctx.fillStyle = '#fff8e2';
  ctx.font = '700 54px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SUNPATCH GARDEN', 462, 322);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('A tiny year of soil, water and seasons — earn 250 coins by Day 28.', 462, 356);
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText('Click anywhere to start planting', 462, 390);
  ctx.textAlign = 'left';
  void state;
}

function drawOver(ctx, state) {
  ctx.fillStyle = 'rgba(24,44,22,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fffcf0';
  roundRect(ctx, 390, 210, 500, 300, 18);
  ctx.fill();
  ctx.fillStyle = state.won ? '#b8860b' : '#5a4632';
  ctx.font = '700 36px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.won ? 'A Golden Year!' : 'The Year Ends', 640, 276);
  ctx.fillStyle = '#3c2f22';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(state.won ? `You reached the ${GOAL_COINS}-coin goal.` : `The goal was ${GOAL_COINS} coins.`, 640, 316);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(`Coins in hand: ${state.coins}`, 640, 356);
  ctx.fillText(`Earned over the year: ${state.earned}`, 640, 384);
  ctx.fillText(`Crops harvested: ${state.harvested}`, 640, 412);
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('Press R to plant a new year', 640, 462);
  ctx.textAlign = 'left';
}

/** Draw one whole frame. `view` carries the screen ('title' | 'play') and the clock. */
export function draw(ctx, state, view) {
  const pal = PALETTES[seasonOf(Math.min(state.day, YEAR_DAYS))];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawBackground(ctx, state, pal, view.t);
  drawHeader(ctx, state, pal);
  drawBeds(ctx, state, pal, view.t);
  drawCalendar(ctx, state, pal);
  drawTools(ctx, state);
  drawInventory(ctx, state);
  drawHandAndDay(ctx, state);
  drawMessage(ctx, state);
  drawCursorTool(ctx, state, view.t);
  if (view.screen === 'title') drawTitle(ctx, state);
  if (state.over) drawOver(ctx, state);
  void DAYS_PER_SEASON;
}
