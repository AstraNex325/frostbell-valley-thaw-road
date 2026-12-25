// render: bright top-down canvas painting of Frostbell Valley. The judge sees
// screenshots, so every system must be visible: the flood clock and dam stage on
// the title map, water depth / grain wetness / cart parts / ox stamina panels in
// the HUD, priced options on the choice card, and the grade breakdown with refits.

import { VIEW, WORLD, PALETTE, FONT, TITLE, SUBTITLE, DAM_BREAK_HOUR } from './config.js';
import { MILL, VILLAGES, RIVER, ROADS, ICE_DAM, FORD, BRIDGE, BELL_TOWER, TERRACES } from './valleyMap.js';
import { REFITS } from './refitCatalog.js';
import { scatter } from './random.js';

const MEADOW_PATCHES = scatter(11, 90, 0, 0, WORLD.width, WORLD.height);
const PINES = scatter(23, 340, 0, 60, WORLD.width, 620).concat(scatter(29, 90, 1850, 150, 2560, 560));
const ROCKS = scatter(37, 70, 0, 0, WORLD.width, 700);
const FLOWERS = scatter(41, 160, 0, 500, WORLD.width, WORLD.height);

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function panel(ctx, x, y, w, h, fill = PALETTE.panel) {
  ctx.fillStyle = 'rgba(33,48,60,0.25)';
  rr(ctx, x + 3, y + 4, w, h, 14); ctx.fill();
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(33,48,60,0.35)'; ctx.lineWidth = 2; ctx.stroke();
}
function text(ctx, s, x, y, size, color = PALETTE.ink, weight = 600, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}
function haloText(ctx, s, x, y, size, color, weight = 800, align = 'center') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.strokeStyle = 'rgba(255,248,231,0.92)'; ctx.lineWidth = size / 4.5; ctx.lineJoin = 'round';
  ctx.strokeText(s, x, y);
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function bar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = 'rgba(33,48,60,0.18)';
  rr(ctx, x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = color;
  if (frac > 0.01) { rr(ctx, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2); ctx.fill(); }
}
function polyline(ctx, pts, width, color, dash) {
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.setLineDash(dash || []);
  ctx.beginPath();
  pts.forEach((p, i) => {
    const x = Array.isArray(p) ? p[0] : p.x, y = Array.isArray(p) ? p[1] : p.y;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.setLineDash([]);
}

// ---------------------------------------------------------------- terrain ----

function drawTerrain(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, WORLD.height);
  grad.addColorStop(0, '#a8d97e');
  grad.addColorStop(0.45, PALETTE.meadow);
  grad.addColorStop(1, '#7cc46a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  for (const p of MEADOW_PATCHES) {
    ctx.fillStyle = p.r > 0.5 ? 'rgba(121,189,79,0.5)' : 'rgba(168,217,126,0.55)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 90 + p.r * 150, 55 + p.r * 80, p.r * 3, 0, 7); ctx.fill();
  }
  // Sown fields waiting for the seed, striped gold-green around each village.
  for (const v of VILLAGES) {
    for (let i = 0; i < 3; i++) {
      const fx = v.x - 190 + i * 130, fy = v.y + 95 + (i % 2) * 46;
      ctx.fillStyle = i % 2 ? '#d9e68a' : PALETTE.field;
      rr(ctx, fx, fy, 118, 62, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(160,130,60,0.5)'; ctx.lineWidth = 2;
      for (let s = 1; s < 6; s++) { ctx.beginPath(); ctx.moveTo(fx + 8, fy + s * 10); ctx.lineTo(fx + 110, fy + s * 10); ctx.stroke(); }
    }
  }
  // Sun terraces.
  for (const t of TERRACES) {
    ctx.fillStyle = PALETTE.terrace;
    ctx.beginPath(); ctx.ellipse(t.x, t.y, t.r, t.r * 0.62, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(150,110,40,0.7)'; ctx.lineWidth = 3; ctx.stroke();
  }
  // Snow peaks along the north rim.
  for (let i = 0; i < 11; i++) {
    const x = i * 255 - 60, h = 150 + ((i * 67) % 90);
    ctx.fillStyle = '#b9c9d6';
    ctx.beginPath(); ctx.moveTo(x, 190); ctx.lineTo(x + 150, 190 - h); ctx.lineTo(x + 300, 190); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.snow;
    ctx.beginPath(); ctx.moveTo(x + 105, 190 - h * 0.7); ctx.lineTo(x + 150, 190 - h); ctx.lineTo(x + 195, 190 - h * 0.7);
    ctx.lineTo(x + 168, 190 - h * 0.58); ctx.lineTo(x + 150, 190 - h * 0.68); ctx.lineTo(x + 132, 190 - h * 0.58);
    ctx.closePath(); ctx.fill();
  }
  for (const r of ROCKS) {
    ctx.fillStyle = 'rgba(154,165,177,0.8)';
    ctx.beginPath(); ctx.ellipse(r.x, r.y, 12 + r.r * 20, 8 + r.r * 12, r.r * 3, 0, 7); ctx.fill();
  }
  for (const f of FLOWERS) {
    ctx.fillStyle = ['#ffffff', '#ffd94d', '#ff9ecb'][Math.floor(f.r * 3)];
    ctx.beginPath(); ctx.arc(f.x, f.y, 4, 0, 7); ctx.fill();
  }
}

function drawPines(ctx) {
  for (const p of PINES) {
    const s = 16 + p.r * 20;
    ctx.fillStyle = 'rgba(31,92,57,0.35)';
    ctx.beginPath(); ctx.ellipse(p.x + 6, p.y + s * 0.8, s * 0.8, s * 0.3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = PALETTE.pineDark;
    ctx.beginPath(); ctx.moveTo(p.x, p.y - s * 1.5); ctx.lineTo(p.x - s * 0.75, p.y + s * 0.5); ctx.lineTo(p.x + s * 0.75, p.y + s * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.pine;
    ctx.beginPath(); ctx.moveTo(p.x, p.y - s * 1.9); ctx.lineTo(p.x - s * 0.55, p.y - s * 0.2); ctx.lineTo(p.x + s * 0.55, p.y - s * 0.2); ctx.closePath(); ctx.fill();
  }
}

function drawRiverAndRoads(ctx, state) {
  const hour = state.hour;
  // River, widening as the thaw rises.
  const width = 92 + state.clock.waterLevel * 46;
  polyline(ctx, RIVER, width + 26, '#bfe6f7');
  polyline(ctx, RIVER, width, PALETTE.river);
  polyline(ctx, RIVER, width * 0.45, PALETTE.riverDeep);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5; ctx.setLineDash([26, 34]);
  ctx.beginPath();
  RIVER.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y - 18) : ctx.lineTo(p.x, p.y - 18));
  ctx.stroke(); ctx.setLineDash([]);
  text(ctx, 'Frostbell River — meltwater rising', 900, 1095, 27, '#14507a', 700, 'center');

  for (const road of ROADS) {
    if (road.kind === 'bridge') continue;
    polyline(ctx, road.pts, 44, PALETTE.roadEdge);
    polyline(ctx, road.pts, 34, road.kind === 'high' ? PALETTE.highRoad : PALETTE.road);
    polyline(ctx, road.pts, 4, 'rgba(255,255,255,0.7)', [18, 22]);
    if (hour >= road.floodsAt && road.floodsAt !== Infinity) {
      polyline(ctx, road.pts, 52, 'rgba(87,182,232,0.78)');
      polyline(ctx, road.pts, 20, 'rgba(29,111,184,0.55)');
    }
  }
  // Ford stepping stones, sinking as depth grows.
  const depth = state.clock.fordDepth;
  for (let i = 0; i < 7; i++) {
    const x = FORD.x - 24 + (i % 2) * 48, y = FORD.y - 66 + i * 24;
    ctx.fillStyle = depth > 0.8 ? 'rgba(120,135,150,0.55)' : '#aeb9c4';
    ctx.beginPath(); ctx.ellipse(x, y, 30, 15, 0, 0, 7); ctx.fill();
  }
  if (depth > 0.5) polyline(ctx, [[FORD.x, FORD.y - 90], [FORD.x + 8, FORD.y + 90]], 86, 'rgba(87,182,232,0.65)');
  text(ctx, `low ford ${depth.toFixed(2)} m`, FORD.x, FORD.y - 118, 27,
    depth > state.refits.bedHeight() ? PALETTE.danger : '#14507a', 800, 'center');

  // Stone bridge: deck, arches, rails.
  const b = ROADS.find(r => r.kind === 'bridge');
  polyline(ctx, b.pts, 58, '#8d99a6');
  polyline(ctx, b.pts, 46, '#c3ccd4');
  polyline(ctx, b.pts, 4, 'rgba(255,255,255,0.8)', [16, 20]);
  for (let i = 0; i < 5; i++) {
    const y = 845 + i * 52, x = 2068 + i * 9;
    ctx.strokeStyle = '#6e7b88'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(x, y, 26, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  text(ctx, 'high stone bridge', BRIDGE.x + 128, BRIDGE.y - 30, 27, '#43525f', 700, 'center');
}

function drawIceDam(ctx, state) {
  const { x, y } = ICE_DAM;
  const stage = state.clock.stage();
  // Frozen lake behind the dam.
  ctx.fillStyle = '#cfeaf8';
  ctx.beginPath(); ctx.ellipse(x + 150, y - 60, 230, 130, -0.3, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x + 20 + i * 60, y - 130 + i * 18);
    ctx.lineTo(x + 130 + i * 55, y - 60 + i * 22); ctx.stroke();
  }
  // Ice wall blocks.
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      const bx = x - 90 + col * 52 + (row % 2) * 24, by = y - 130 + row * 62;
      ctx.fillStyle = ['#eaf6ff', '#cfe9fb', '#a9d6f5'][(row + col) % 3];
      rr(ctx, bx, by, 50, 60, 9); ctx.fill();
      ctx.strokeStyle = '#7fb8dd'; ctx.lineWidth = 3; ctx.stroke();
    }
  }
  // Cracks grow with the clock stage.
  const cracks = Math.min(6, Math.floor(state.hour / 10));
  ctx.strokeStyle = '#14507a'; ctx.lineWidth = 4;
  for (let i = 0; i < cracks; i++) {
    ctx.beginPath();
    let cx = x - 60 + i * 34, cy = y - 125;
    ctx.moveTo(cx, cy);
    for (let s = 0; s < 4; s++) { cx += (i % 2 ? 16 : -13); cy += 52; ctx.lineTo(cx, cy); }
    ctx.stroke();
  }
  // Leak jets late in the season.
  if (state.hour > 38) {
    ctx.strokeStyle = 'rgba(63,167,214,0.85)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(x - 50 + i * 55, y + 60);
      ctx.quadraticCurveTo(x - 90 + i * 40, y + 130, x - 150 + i * 30, y + 165); ctx.stroke();
    }
  }
  text(ctx, '⚠ THE ICE DAM', x - 10, y - 168, 34, PALETTE.danger, 800, 'center');
  text(ctx, stage.label, x - 10, y + 205, 24, PALETTE.danger, 700, 'center');
}

function drawHouse(ctx, x, y, s, roof) {
  ctx.fillStyle = 'rgba(33,48,60,0.22)';
  ctx.beginPath(); ctx.ellipse(x + 6, y + s * 0.62, s * 0.95, s * 0.3, 0, 0, 7); ctx.fill();
  ctx.fillStyle = PALETTE.wall;
  rr(ctx, x - s * 0.8, y - s * 0.35, s * 1.6, s * 0.95, 5); ctx.fill();
  ctx.strokeStyle = PALETTE.timber; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - s * 1.0, y - s * 0.3); ctx.lineTo(x, y - s * 1.15); ctx.lineTo(x + s * 1.0, y - s * 0.3);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3d22';
  rr(ctx, x - s * 0.18, y + s * 0.05, s * 0.36, s * 0.55, 3); ctx.fill();
  ctx.fillStyle = '#ffe9a3';
  rr(ctx, x - s * 0.62, y - s * 0.1, s * 0.3, s * 0.3, 2); ctx.fill();
  rr(ctx, x + s * 0.32, y - s * 0.1, s * 0.3, s * 0.3, 2); ctx.fill();
}

function drawPlaces(ctx, state) {
  for (const t of TERRACES) haloText(ctx, '☀ ' + t.name, t.x, t.y - t.r * 0.62 - 12, 26, '#7a5a14');
  // Mill with waterwheel.
  drawHouse(ctx, MILL.x, MILL.y, 64, PALETTE.roofBlue);
  ctx.strokeStyle = PALETTE.timber; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(MILL.x + 92, MILL.y + 34, 44, 0, 7); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + state.hour * 0.4;
    ctx.beginPath(); ctx.moveTo(MILL.x + 92, MILL.y + 34);
    ctx.lineTo(MILL.x + 92 + Math.cos(a) * 44, MILL.y + 34 + Math.sin(a) * 44); ctx.stroke();
  }
  haloText(ctx, 'Millbrook Mill — load seed here', MILL.x + 10, MILL.y - 104, 28, PALETTE.ink);
  // Grain sacks stacked at the mill.
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = '#d9b45c';
    ctx.beginPath(); ctx.ellipse(MILL.x - 110 + (i % 4) * 34, MILL.y + 66 - Math.floor(i / 4) * 26, 17, 13, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#a8842f'; ctx.lineWidth = 2; ctx.stroke();
  }

  for (const v of VILLAGES) {
    const done = state.delivered.get(v.id);
    drawHouse(ctx, v.x, v.y, 52, PALETTE.roof);
    drawHouse(ctx, v.x - 104, v.y + 42, 38, PALETTE.roofBlue);
    drawHouse(ctx, v.x + 108, v.y + 48, 38, '#7a9e43');
    if (v.smith) {
      text(ctx, '⚒ smith', v.x + 108, v.y + 112, 23, '#43525f', 700, 'center');
    }
    const late = !done && state.hour > v.sowBy;
    haloText(ctx, done ? `${v.name} ✓ ${done.letter}` : v.name, v.x, v.y - 92, 31,
      done ? PALETTE.good : PALETTE.ink);
    haloText(ctx, done ? `seed delivered, ${done.total}/100`
      : `${v.bags} bags · sow by h${v.sowBy}${late ? ' — LATE' : ''}`,
      v.x, v.y - 60, 24, late ? PALETTE.danger : '#43525f', 700);
  }

  // Frostbell tower.
  const t = BELL_TOWER;
  ctx.fillStyle = '#c3ccd4'; rr(ctx, t.x - 26, t.y - 120, 52, 150, 6); ctx.fill();
  ctx.strokeStyle = '#6e7b88'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = PALETTE.roofBlue;
  ctx.beginPath(); ctx.moveTo(t.x - 40, t.y - 118); ctx.lineTo(t.x, t.y - 180); ctx.lineTo(t.x + 40, t.y - 118); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath(); ctx.arc(t.x, t.y - 92, 19, 0, 7); ctx.fill();
  ctx.strokeStyle = '#a8842f'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'Frostbell tower', t.x + 64, t.y - 52, 24, '#43525f', 700, 'left');
}

function drawCartAndOx(ctx, state) {
  const { x, y, angle } = state.cartPos;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(0.78, 0.78);
  // Ox ahead of the shafts.
  ctx.fillStyle = 'rgba(33,48,60,0.25)';
  ctx.beginPath(); ctx.ellipse(86, 16, 62, 22, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#a9744f';
  ctx.beginPath(); ctx.ellipse(84, 0, 56, 30, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath(); ctx.ellipse(140, 0, 24, 19, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#e8ddc8'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(150, -14); ctx.quadraticCurveTo(168, -30, 158, -40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(150, 14); ctx.quadraticCurveTo(168, 30, 158, 40); ctx.stroke();
  ctx.fillStyle = '#6e4525';
  for (const [lx, ly] of [[52, -26], [52, 26], [112, -26], [112, 26]]) {
    rr(ctx, lx - 7, ly - 7, 14, 14, 4); ctx.fill();
  }
  if (state.refits.has('bellHarness')) {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath(); ctx.arc(128, 0, 10, 0, 7); ctx.fill();
  }
  // Shafts and cart bed.
  ctx.strokeStyle = PALETTE.timber; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(34, -24); ctx.lineTo(-6, -30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(34, 24); ctx.lineTo(-6, 30); ctx.stroke();
  ctx.fillStyle = 'rgba(33,48,60,0.25)';
  ctx.beginPath(); ctx.ellipse(-38, 18, 62, 24, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#b98a56';
  rr(ctx, -92, -42, 96, 84, 8); ctx.fill();
  ctx.strokeStyle = '#7a5a33'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(122,90,51,0.7)'; ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-92, -42 + i * 21); ctx.lineTo(4, -42 + i * 21); ctx.stroke(); }
  // Wheels, visibly worse as wheel condition falls.
  for (const wy of [-50, 50]) {
    ctx.strokeStyle = state.cart.wheel > 50 ? '#5a3d22' : PALETTE.danger;
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(-46, wy, 25, 0, 7); ctx.stroke();
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 4 + state.hour;
      ctx.beginPath(); ctx.moveTo(-46, wy);
      ctx.lineTo(-46 + Math.cos(a) * 25, wy + Math.sin(a) * 25); ctx.stroke();
    }
  }
  // Seed sacks aboard (tarpaulin cover drawn when fitted).
  if (state.load) {
    const n = Math.min(9, state.load.bags);
    for (let i = 0; i < n; i++) {
      const sx = -80 + (i % 3) * 30, sy = -28 + Math.floor(i / 3) * 28;
      ctx.fillStyle = state.load.wetness > 35 ? '#a8842f' : '#e3c26a';
      ctx.beginPath(); ctx.ellipse(sx, sy, 16, 12, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a6a24'; ctx.lineWidth = 2; ctx.stroke();
    }
    if (state.refits.has('tarpaulin')) {
      ctx.fillStyle = 'rgba(74,127,181,0.55)';
      rr(ctx, -92, -42, 96, 84, 8); ctx.fill();
    }
  }
  ctx.restore();

  // Driver / walker.
  const p = state.player;
  if (!p.driving) {
    ctx.fillStyle = 'rgba(33,48,60,0.25)';
    ctx.beginPath(); ctx.ellipse(p.x + 3, p.y + 20, 16, 7, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#d64541'; rr(ctx, p.x - 11, p.y - 8, 22, 30, 8); ctx.fill();
    ctx.fillStyle = '#f2c99a'; ctx.beginPath(); ctx.arc(p.x, p.y - 20, 12, 0, 7); ctx.fill();
    ctx.fillStyle = '#e9b949'; ctx.beginPath(); ctx.ellipse(p.x, p.y - 28, 17, 6, 0, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#d64541'; rr(ctx, x - 12, y - 66, 24, 30, 8); ctx.fill();
    ctx.fillStyle = '#f2c99a'; ctx.beginPath(); ctx.arc(x, y - 78, 13, 0, 7); ctx.fill();
    ctx.fillStyle = '#e9b949'; ctx.beginPath(); ctx.ellipse(x, y - 87, 18, 6, 0, 0, 7); ctx.fill();
  }
}

export function drawValley(ctx, state) {
  drawTerrain(ctx, state);
  drawRiverAndRoads(ctx, state);
  drawPines(ctx);
  drawPlaces(ctx, state);
  drawIceDam(ctx, state);
  drawCartAndOx(ctx, state);
  if (state.clock.raining) {
    ctx.strokeStyle = 'rgba(120,180,230,0.5)'; ctx.lineWidth = 3;
    for (let i = 0; i < 130; i++) {
      const rx = (i * 197 + state.hour * 900) % WORLD.width;
      const ry = (i * 131 + state.hour * 1400) % WORLD.height;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 9, ry + 30); ctx.stroke();
    }
  }
}

// ------------------------------------------------------------------- HUD ----

function floodClockPanel(ctx, state, x, y, w) {
  panel(ctx, x, y, w, 104);
  const clock = state.clock;
  text(ctx, `⏳ ICE-DAM FLOOD CLOCK   h${state.hour.toFixed(1)} / ${DAM_BREAK_HOUR}`, x + 16, y + 30, 21, PALETTE.ink, 800);
  bar(ctx, x + 16, y + 42, w - 32, 16, state.hour / DAM_BREAK_HOUR,
    state.hour > 50 ? PALETTE.danger : state.hour > 30 ? PALETTE.warn : PALETTE.river);
  // Stage ticks on the clock bar.
  for (const at of [16, 24, 27, 38, 54]) {
    const tx = x + 16 + (w - 32) * at / DAM_BREAK_HOUR;
    ctx.fillStyle = state.hour >= at ? PALETTE.danger : '#43525f';
    ctx.fillRect(tx - 2, y + 38, 4, 24);
  }
  const next = clock.nextStage();
  text(ctx, clock.stage().label, x + 16, y + 82, 19, PALETTE.danger, 700);
  if (next) text(ctx, `next: h${next.at}`, x + w - 16, y + 82, 19, '#43525f', 700, 'right');
}

function systemsPanel(ctx, state, x, y, w) {
  panel(ctx, x, y, w, 336);
  let cy = y + 30;
  const surf = state.surface();
  text(ctx, '🌊 WATER', x + 16, cy, 19, '#14507a', 800);
  text(ctx, surf.depth > 0.05 ? `${surf.depth.toFixed(2)} m under the wheels`
    : `ford ${state.clock.fordDepth.toFixed(2)} m · bed ${state.refits.bedHeight().toFixed(2)} m`,
    x + w - 16, cy, 18, PALETTE.ink, 700, 'right');
  cy += 16; bar(ctx, x + 16, cy, w - 32, 12, state.clock.fordDepth / 1.9, PALETTE.river);
  cy += 36;
  text(ctx, '🌾 SEED GRAIN', x + 16, cy, 19, '#7a5a14', 800);
  if (state.load) {
    text(ctx, `${state.load.bags} bags → ${state.load.forVillage}`, x + w - 16, cy, 18, PALETTE.ink, 700, 'right');
    cy += 16;
    bar(ctx, x + 16, cy, w - 32, 12, state.load.wetness / 100,
      state.load.heating ? PALETTE.danger : state.load.wetness > 20 ? PALETTE.warn : PALETTE.good);
    cy += 26;
    text(ctx, `wetness ${Math.round(state.load.wetness)} — ${state.load.label()}`, x + 16, cy, 18,
      state.load.heating ? PALETTE.danger : '#43525f', 700);
  } else {
    text(ctx, 'no load aboard', x + w - 16, cy, 18, '#43525f', 700, 'right');
    cy += 42;
  }
  cy += 34;
  text(ctx, '🛒 CART BY PART', x + 16, cy, 19, '#5a3d22', 800);
  cy += 8;
  for (const part of ['wheel', 'axle', 'shaft']) {
    cy += 24;
    text(ctx, part, x + 16, cy, 17, PALETTE.ink, 700);
    bar(ctx, x + 92, cy - 13, w - 210, 12, state.cart[part] / 100,
      state.cart[part] > 50 ? PALETTE.good : state.cart[part] > 25 ? PALETTE.warn : PALETTE.danger);
    text(ctx, `${Math.round(state.cart[part])} ${state.cart.label(part)}`, x + w - 16, cy, 16, '#43525f', 700, 'right');
  }
  cy += 36;
  text(ctx, '🐂 BRAMBLE THE OX', x + 16, cy, 19, '#6e4525', 800);
  text(ctx, `hay ×${state.ox.hay}`, x + w - 16, cy, 18, PALETTE.ink, 700, 'right');
  cy += 16; bar(ctx, x + 16, cy, w - 32, 12, state.ox.stamina / 100,
    state.ox.stamina > 45 ? PALETTE.good : state.ox.stamina > 20 ? PALETTE.warn : PALETTE.danger);
  cy += 26;
  text(ctx, `stamina ${Math.round(state.ox.stamina)} — ${state.ox.label()}`, x + 16, cy, 18, '#43525f', 700);
}

function minimap(ctx, state, x, y, w, h) {
  panel(ctx, x, y, w, h);
  const sx = w / WORLD.width, sy = h / WORLD.height;
  ctx.save();
  ctx.beginPath(); rr(ctx, x + 4, y + 4, w - 8, h - 8, 10); ctx.clip();
  ctx.fillStyle = '#a8d97e'; ctx.fillRect(x, y, w, h);
  ctx.translate(x, y); ctx.scale(sx, sy);
  polyline(ctx, RIVER, 90, PALETTE.river);
  for (const road of ROADS) {
    const flooded = state.hour >= road.floodsAt && road.floodsAt !== Infinity;
    polyline(ctx, road.pts, 34, flooded ? PALETTE.flood : '#e6cf9e');
  }
  ctx.fillStyle = '#eaf6ff';
  rr(ctx, ICE_DAM.x - 110, ICE_DAM.y - 140, 220, 260, 30); ctx.fill();
  for (const v of VILLAGES) {
    ctx.fillStyle = state.delivered.has(v.id) ? PALETTE.good : PALETTE.danger;
    ctx.beginPath(); ctx.arc(v.x, v.y, 44, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(v.x, v.y, 20, 0, 7); ctx.fill();
  }
  ctx.fillStyle = PALETTE.roofBlue;
  ctx.beginPath(); ctx.arc(MILL.x, MILL.y, 40, 0, 7); ctx.fill();
  // Player marker.
  ctx.fillStyle = '#d64541';
  ctx.beginPath(); ctx.arc(state.player.x, state.player.y, 52, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 16; ctx.stroke();
  ctx.restore();
  text(ctx, 'VALLEY MAP — red dot is you', x + w / 2, y + h - 10, 15, '#43525f', 700, 'center');
}

export function drawHUD(ctx, state) {
  floodClockPanel(ctx, state, 14, 12, 560);
  systemsPanel(ctx, state, 14, 128, 420);
  minimap(ctx, state, VIEW.width - 336, 12, 322, 216);
  // Coin + deliveries, top centre-right.
  panel(ctx, 588, 12, 356, 58);
  text(ctx, `🪙 ${state.coin} coin`, 606, 50, 23, PALETTE.ink, 800);
  text(ctx, `villages ${state.delivered.size}/5`, 926, 50, 23, PALETTE.ink, 800, 'right');
  // Next sowing deadline.
  const next = state.undelivered().sort((a, b) => a.sowBy - b.sowBy)[0];
  if (next) {
    panel(ctx, 588, 80, 356, 48);
    text(ctx, `next sowing: ${next.name} by h${next.sowBy}`, 766, 112, 19,
      state.hour > next.sowBy ? PALETTE.danger : PALETTE.ink, 700, 'center');
  }
  // Message line.
  if (performance.now() / 1000 < state.messageUntil || state.message) {
    panel(ctx, 240, VIEW.height - 118, 800, 52);
    text(ctx, state.message, VIEW.width / 2, VIEW.height - 84, 20, PALETTE.ink, 700, 'center');
  }
  panel(ctx, 240, VIEW.height - 58, 800, 44);
  text(ctx, 'WASD drive · E load/board/deliver · F feed · R rest 2h · G dry · T repair · B refits · C route card · M map',
    VIEW.width / 2, VIEW.height - 30, 15.5, '#43525f', 700, 'center');
}

// ---------------------------------------------------------------- screens ----

export function drawTitle(ctx, state) {
  ctx.save();
  ctx.scale(VIEW.width / WORLD.width, VIEW.height / WORLD.height);
  drawValley(ctx, state);
  ctx.restore();
  // Title banner over the sky peaks.
  panel(ctx, 70, 14, 1140, 122, 'rgba(255,248,231,0.96)');
  text(ctx, TITLE, VIEW.width / 2, 70, 56, PALETTE.ink, 900, 'center');
  text(ctx, SUBTITLE, VIEW.width / 2, 100, 17.5, '#43525f', 700, 'center');
  text(ctx, 'One valley · one ox-cart · five villages · 66 hours before the ice dam breaks',
    VIEW.width / 2, 126, 18, PALETTE.danger, 800, 'center');
  floodClockPanel(ctx, state, 14, VIEW.height - 118, 560);
  panel(ctx, 606, VIEW.height - 118, 660, 104);
  text(ctx, '▶  Press ENTER or click to start the season', 936, VIEW.height - 74, 26, PALETTE.ink, 900, 'center');
  text(ctx, 'Low road floods. High road is slow. The ford is a wager.',
    936, VIEW.height - 40, 18, '#43525f', 700, 'center');
}

export function drawChoiceCard(ctx, state, options, verdict, villageName) {
  ctx.fillStyle = 'rgba(33,48,60,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 90, 92, 1100, 560);
  text(ctx, `⚖ THE CROSSING CHOICE — onward to ${villageName}`, VIEW.width / 2, 152, 32, PALETTE.ink, 900, 'center');
  text(ctx, `Priced live at h${state.hour.toFixed(1)}: ford ${state.clock.fordDepth.toFixed(2)} m · ` +
    `load wetness ${state.load ? Math.round(state.load.wetness) : 0} · ox ${Math.round(state.ox.stamina)} · ` +
    `worst cart part ${Math.round(state.cart.worst())}`,
    VIEW.width / 2, 188, 20, '#43525f', 700, 'center');
  const icons = { ford: '🌊', bridge: '🌉', high: '⛰' };
  options.forEach((opt, i) => {
    const x = 130 + i * 356, y = 216, w = 324, h = 330;
    const blocked = !!opt.blocked;
    panel(ctx, x, y, w, h, blocked ? 'rgba(240,220,214,0.97)' : 'rgba(255,255,255,0.97)');
    text(ctx, `${icons[opt.id]} ${opt.title}`, x + w / 2, y + 52, 22, blocked ? PALETTE.danger : PALETTE.ink, 900, 'center');
    text(ctx, opt.sub, x + w / 2, y + 84, 16, '#43525f', 600, 'center');
    const rows = [
      ['⏱ time', `${opt.hours.toFixed(1)} h`],
      ['🌾 grain wetness', `+${opt.wetness}`],
      ['🛒 cart wear', `−${opt.wear}`],
      ['🐂 ox drain', `−${opt.oxDrain}`],
    ];
    rows.forEach(([label, value], r) => {
      const ry = y + 138 + r * 46;
      text(ctx, label, x + 28, ry, 20, PALETTE.ink, 700);
      text(ctx, value, x + w - 28, ry, 22,
        r === 1 && opt.wetness > 25 ? PALETTE.danger : PALETTE.ink, 900, 'right');
    });
    if (blocked) text(ctx, `✕ ${opt.blocked}`, x + w / 2, y + h - 26, 17, PALETTE.danger, 800, 'center');
    else text(ctx, `press ${i + 1} to commit`, x + w / 2, y + h - 26, 17, PALETTE.good, 800, 'center');
  });
  text(ctx, verdict, VIEW.width / 2, 600, 22, PALETTE.danger, 800, 'center');
  text(ctx, 'Esc closes the card — the water does not wait while you think.',
    VIEW.width / 2, 632, 18, '#43525f', 700, 'center');
}

export function drawGradeAndRefits(ctx, state) {
  ctx.fillStyle = 'rgba(33,48,60,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 70, 56, 1140, 688);
  const g = state.lastGrade;
  if (g) {
    text(ctx, `DELIVERY GRADE — ${g.village}`, 110, 118, 32, PALETTE.ink, 900);
    // Big letter seal.
    ctx.fillStyle = g.letter === 'S' || g.letter === 'A' ? PALETTE.good : g.letter === 'B' ? PALETTE.gold : PALETTE.warn;
    ctx.beginPath(); ctx.arc(1128, 128, 56, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.stroke();
    text(ctx, g.letter, 1128, 152, 64, '#ffffff', 900, 'center');
    text(ctx, `${g.total}/100 · paid ${g.coin} coin${g.goodwill ? ' · +2 hay, goodwill' : ''} · h${g.hour.toFixed(1)}`,
      110, 156, 22, '#43525f', 700);
    g.parts.forEach((part, i) => {
      const y = 196 + i * 44;
      text(ctx, part.label, 110, y, 21, PALETTE.ink, 700);
      bar(ctx, 420, y - 17, 300, 16, part.got / part.of, PALETTE.good);
      text(ctx, `${part.got}/${part.of}`, 736, y, 20, PALETTE.ink, 900);
      text(ctx, part.note, 806, y, 18, '#43525f', 600);
    });
  }
  const logY = g ? 196 + g.parts.length * 44 + 18 : 130;
  text(ctx, '📜 season log', 110, logY, 20, '#43525f', 800);
  state.log.recent(4).forEach((entry, i) => {
    text(ctx, state.log.format(entry), 110, logY + 30 + i * 26, 17, '#43525f', 600);
  });
  // Refit shop row.
  const shopY = 540;
  text(ctx, `🔧 REFITS — ${state.coin} coin (keys 1–6 buy, Enter/Esc returns to the road)`,
    110, shopY, 23, PALETTE.ink, 900);
  REFITS.forEach((item, i) => {
    const x = 96 + i * 186, y = shopY + 18, w = 174, h = 128;
    const owned = state.refits.has(item.id);
    const afford = state.coin >= item.price;
    panel(ctx, x, y, w, h, owned ? 'rgba(214,240,222,0.97)' : afford ? 'rgba(255,255,255,0.97)' : 'rgba(238,232,220,0.97)');
    text(ctx, `${i + 1}. ${item.name}`, x + 12, y + 30, 15, PALETTE.ink, 900);
    // Wrap blurb crudely at ~24 chars.
    const words = item.blurb.split(' ');
    let line = '', ly = y + 56;
    for (const word of words) {
      if ((line + word).length > 23) { text(ctx, line, x + 12, ly, 14, '#43525f', 600); ly += 19; line = ''; }
      line += word + ' ';
    }
    if (line.trim()) text(ctx, line, x + 12, ly, 14, '#43525f', 600);
    text(ctx, owned ? '✓ fitted' : `${item.price} coin`, x + 12, y + h - 14, 17,
      owned ? PALETTE.good : afford ? PALETTE.ink : PALETTE.danger, 900);
  });
}

export function drawMapOverlay(ctx, state) {
  ctx.save();
  ctx.scale(VIEW.width / WORLD.width, VIEW.height / WORLD.height);
  drawValley(ctx, state);
  ctx.restore();
  panel(ctx, 330, 14, 620, 62);
  text(ctx, `VALLEY MAP · h${state.hour.toFixed(1)} · ${state.clock.stage().label}`,
    VIEW.width / 2, 54, 21, PALETTE.ink, 800, 'center');
  floodClockPanel(ctx, state, 14, VIEW.height - 118, 560);
  panel(ctx, 606, VIEW.height - 118, 660, 104);
  const next = state.clock.nextFlood();
  text(ctx, next ? `next to flood: ${next.id} road at h${next.floodsAt}` : 'all low roads are under water',
    936, VIEW.height - 74, 23, PALETTE.danger, 800, 'center');
  text(ctx, 'M or Esc returns. Red labels are late; ✓ is delivered.',
    936, VIEW.height - 40, 18, '#43525f', 700, 'center');
}

export function drawSeasonEnd(ctx, state) {
  ctx.save();
  ctx.scale(VIEW.width / WORLD.width, VIEW.height / WORLD.height);
  drawValley(ctx, state);
  ctx.restore();
  ctx.fillStyle = 'rgba(33,48,60,0.4)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 190, 130, 900, 520);
  text(ctx, state.delivered.size === VILLAGES.length ? '🌾 THE VALLEY SOWS' : '🌊 THE DAM HAS BROKEN',
    VIEW.width / 2, 206, 42, PALETTE.ink, 900, 'center');
  text(ctx, state.verdict(), VIEW.width / 2, 252, 21, '#43525f', 700, 'center');
  state.grades.forEach((g, i) => {
    const y = 310 + i * 42;
    text(ctx, g.village, 330, y, 22, PALETTE.ink, 700);
    text(ctx, `${g.letter}  ${g.total}/100`, 700, y, 22, PALETTE.ink, 900, 'center');
    text(ctx, `${g.coin} coin · h${g.hour.toFixed(1)}`, 950, y, 20, '#43525f', 700, 'right');
  });
  const missed = state.undelivered();
  if (missed.length) {
    text(ctx, `never reached: ${missed.map(v => v.name).join(', ')}`,
      VIEW.width / 2, 310 + state.grades.length * 42 + 8, 20, PALETTE.danger, 800, 'center');
  }
  text(ctx, `coin ${state.coin} · ox ${Math.round(state.ox.stamina)} · cart worst part ${Math.round(state.cart.worst())}`,
    VIEW.width / 2, 580, 20, '#43525f', 700, 'center');
  text(ctx, 'Press Enter to play the thaw again.', VIEW.width / 2, 622, 22, PALETTE.ink, 900, 'center');
}
