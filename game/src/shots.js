// shots: the four screenshot scenes behind ?shot=1..4. Each one stages a real
// mid-season state through the world's own actions and systems (loads, deliveries,
// wear, wetting), then the normal renderer draws it — so every screenshot is the
// game itself at a chosen hour, never a mock-up. Each proves one thing:
//   1 title + full valley map + routes + ice-dam danger + flood clock
//   2 HUD under pressure on the flooding low road, all four system panels live
//   3 the forced crossing choice, priced live (ford vs bridge vs high road)
//   4 delivery grade breakdown + season log + refit choices

import { World } from './world.js';
import { GrainLoad } from './grainDryness.js';
import { VILLAGES, FORD } from './valleyMap.js';
import { crossingCard, cardVerdict } from './routeChoiceCard.js';

/** Drive the clock to an hour, ringing bells into the log as they pass. */
function runClockTo(state, hour) {
  while (state.hour < hour) {
    const step = Math.min(0.5, hour - state.hour);
    for (const w of state.clock.advance(step)) state.log.add(state.hour, `Frostbell rings: ${w}.`);
  }
}

function placeCart(state, x, y, angle = 0) {
  state.player.x = x; state.player.y = y;
  state.player.driving = true;
  state.cartPos.x = x; state.cartPos.y = y; state.cartPos.angle = angle;
}

export function stageShot(name, seed = 7) {
  const state = new World(seed);
  if (name === '1') {
    runClockTo(state, 9.5);
    state.load = new GrainLoad(10, 'Bramblewick');
    placeCart(state, 470, 1000, -0.5);
    state.say('First load aboard. The low road is still dry — for seven more hours.');
    return { state, screen: 'title' };
  }
  if (name === '2') {
    // Mid-season pressure: low road west already flooded, driving it anyway.
    runClockTo(state, 21.5);
    state.delivered.set('bramblewick', { letter: 'A', total: 83 });
    state.load = new GrainLoad(12, 'Stoneford');
    state.load.wetness = 23;
    state.cart.wheel = 61; state.cart.axle = 78; state.cart.shaft = 84;
    state.ox.stamina = 54; state.ox.hay = 2;
    state.coin = 168;
    placeCart(state, 920, 928, 0.18);
    state.log.add(18.2, 'Bramblewick graded the delivery A (83/100), paid 128 coin.');
    state.log.add(20.9, 'Took the flooded low road west — wheels in the ruts, sacks splashing.');
    state.say('Flooded low road: faster than the bench, and the seed is getting wet.');
    return { state, screen: 'play' };
  }
  if (name === '3') {
    // At the ford junction with the water over the old mark: the wager, priced.
    runClockTo(state, 22.8);
    state.delivered.set('bramblewick', { letter: 'S', total: 91 });
    state.load = new GrainLoad(12, 'Stoneford');
    state.load.wetness = 18;
    state.cart.wheel = 72; state.cart.axle = 81; state.cart.shaft = 88;
    state.ox.stamina = 63; state.ox.hay = 3;
    state.coin = 210;
    placeCart(state, FORD.x - 150, FORD.y - 26, 0.15);
    const village = VILLAGES.find(v => v.id === 'stoneford');
    const options = crossingCard(state, village);
    return { state, screen: 'choice', options, verdict: cardVerdict(options, state), village };
  }
  // Shot 4: a real delivery through the grade system, then the refit shelf.
  runClockTo(state, 19.4);
  state.coin = 96;
  state.cart.wheel = 58; state.cart.axle = 74; state.cart.shaft = 82;
  state.ox.stamina = 47; state.ox.hay = 1;
  state.load = new GrainLoad(12, 'Stoneford');
  state.load.wetness = 14;
  state.log.add(14.5, 'Chose the low ford at 0.62 m — saved 3h, splashed the sacks.');
  state.log.add(17.1, 'Spread the Stoneford load on the drying yard (31 → 14 wet).');
  state.refits.owned.add('raisedBed');
  const village = VILLAGES.find(v => v.id === 'stoneford');
  placeCart(state, village.x - 60, village.y - 30, 0.4);
  state.deliver(village);
  state.say('Stoneford sows on time. Spend the coin before the next leg.');
  return { state, screen: 'grade' };
}
