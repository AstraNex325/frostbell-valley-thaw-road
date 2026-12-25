// main: boot, screen flow (title → play ⇄ choice card / grade+refits / map →
// season end), the fixed-step loop, and camera. Screenshot scenes (?shot=1..4)
// stage a real state and draw one frame through the same renderer.

import { VIEW, WORLD } from './config.js';
import { World } from './world.js';
import { Input } from './input.js';
import { crossingCard, cardVerdict } from './routeChoiceCard.js';
import { REFITS } from './refitCatalog.js';
import { VILLAGES } from './valleyMap.js';
import {
  drawValley, drawHUD, drawTitle, drawChoiceCard, drawGradeAndRefits, drawMapOverlay, drawSeasonEnd,
} from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');

let state;
let screen = 'title';
let choice = null;
let driveTarget = null;

if (shot) {
  const staged = stageShot(shot, seed);
  state = staged.state;
  screen = staged.screen;
  if (screen === 'choice') choice = staged;
  draw();
  status.textContent = `screenshot scene ${shot}`;
} else {
  state = new World(seed);
  const input = new Input(canvas, VIEW);
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt, input);
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function camera() {
  const x = Math.max(0, Math.min(WORLD.width - VIEW.width, state.player.x - VIEW.width / 2));
  const y = Math.max(0, Math.min(WORLD.height - VIEW.height, state.player.y - VIEW.height / 2));
  return { x, y };
}

function draw() {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (screen === 'title') { drawTitle(ctx, state); return; }
  if (screen === 'end') { drawSeasonEnd(ctx, state); return; }
  if (screen === 'map') { drawMapOverlay(ctx, state); return; }
  const cam = camera();
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawValley(ctx, state);
  ctx.restore();
  drawHUD(ctx, state);
  if (screen === 'choice' && choice) {
    drawChoiceCard(ctx, state, choice.options, choice.verdict, choice.village.name);
  }
  if (screen === 'grade') drawGradeAndRefits(ctx, state);
}

function openChoiceCard() {
  const target = state.load
    ? VILLAGES.find(v => v.name === state.load.forVillage)
    : state.undelivered()[0];
  if (!target) { state.say('No village left to route to.'); return; }
  choice = { options: crossingCard(state, target), village: target };
  choice.verdict = cardVerdict(choice.options, state);
  screen = 'choice';
}

function update(dt, input) {
  const pressed = input.takePressed();
  if (screen === 'title') {
    if (pressed.includes('enter') || pressed.includes('click') || pressed.includes(' ')) {
      state = new World(seed);
      screen = 'play';
      status.textContent = 'Season started. Load seed grain at Millbrook Mill.';
    }
    return;
  }
  if (screen === 'end') {
    if (pressed.includes('enter') || pressed.includes('click')) {
      state = new World(seed);
      screen = 'play';
    }
    return;
  }
  if (screen === 'map') {
    if (pressed.includes('m') || pressed.includes('escape') || pressed.includes('click')) screen = 'play';
    return;
  }
  if (screen === 'choice') {
    for (const key of pressed) {
      if (key === 'escape' || key === 'c') { screen = 'play'; return; }
      const idx = ['1', '2', '3'].indexOf(key);
      if (idx >= 0 && choice) {
        const opt = choice.options[idx];
        if (opt.blocked) { state.say(opt.blocked); screen = 'play'; return; }
        state.log.add(state.hour, `Committed to ${opt.title.toLowerCase()} toward ${choice.village.name} (priced ${opt.hours.toFixed(1)}h, +${opt.wetness} wet).`);
        state.say(`${opt.title} it is. Drive it like you priced it.`, 6);
        screen = 'play';
        return;
      }
    }
    return; // time holds while the card is open — reading is free, driving is not
  }
  if (screen === 'grade') {
    for (const key of pressed) {
      if (key === 'enter' || key === 'escape' || key === 'e') { screen = 'play'; return; }
      const idx = ['1', '2', '3', '4', '5', '6'].indexOf(key);
      if (idx >= 0) state.buyRefit(REFITS[idx].id);
    }
    return;
  }

  // Play screen.
  let dir = input.dir();
  if (pressed.includes('click') && input.clickTarget) {
    const cam = camera();
    driveTarget = { x: input.clickTarget.x + cam.x, y: input.clickTarget.y + cam.y };
  }
  if ((dir.x !== 0 || dir.y !== 0)) driveTarget = null;
  if (driveTarget) {
    const dx = driveTarget.x - state.player.x, dy = driveTarget.y - state.player.y;
    if (Math.hypot(dx, dy) < 26) driveTarget = null;
    else dir = { x: dx, y: dy };
  }
  for (const key of pressed) {
    if (key === 'e') {
      const result = state.interact();
      if (result === 'deliver') screen = state.over ? 'end' : 'grade';
      status.textContent = state.message;
    } else if (key === 'f') state.feedOx();
    else if (key === 'r') state.rest(2);
    else if (key === 'g') state.dryGrain();
    else if (key === 't') state.repairCart();
    else if (key === 'b') { state.lastGrade = state.lastGrade || null; screen = 'grade'; }
    else if (key === 'c') openChoiceCard();
    else if (key === 'm') screen = 'map';
  }
  state.step(dt, dir);
  if (state.over && screen === 'play') screen = 'end';
}
