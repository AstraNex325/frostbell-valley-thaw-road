// routeChoiceCard: the forced choice at the heart of Frostbell Valley, priced live.
// Standing at the ford junction with a load aboard, the game lays the ways onward
// side by side — hours, expected wetness, cart wear, ox drain — recomputed from the
// current water, cart and ox, so the cheap road visibly stops being cheap as the
// thaw rises. The same pricing powers the route preview on the valley map.

import { FORD, BRIDGE, surfaceAt } from './valleyMap.js';
import { HOURS_PER_SECOND } from './config.js';

function pathLength(pts) {
  let total = 0;
  for (let i = 0; i + 1 < pts.length; i++) total += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  return total;
}

/**
 * Price one candidate path by walking it in samples and asking surfaceAt what the
 * wheels would meet: flooded samples add wetness and wear, climbs add ox drain,
 * water slows everything. Returns the four numbers the card shows.
 */
export function priceRoute(pts, state) {
  const { clock, cart, ox, refits, load } = state;
  const cover = refits.coverFactor();
  let hours = 0, wetness = 0, wear = 0, drain = 0, blocked = null;
  const total = pathLength(pts);
  const steps = Math.max(8, Math.floor(total / 60));
  let prev = pts[0];
  for (let s = 1; s <= steps; s++) {
    const t = s / steps;
    // Walk the polyline by arc length.
    let want = total * t, acc = 0, point = pts[pts.length - 1];
    for (let i = 0; i + 1 < pts.length; i++) {
      const seg = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      if (acc + seg >= want) {
        const f = seg ? (want - acc) / seg : 0;
        point = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
        break;
      }
      acc += seg;
    }
    const segLen = Math.hypot(point[0] - prev[0], point[1] - prev[1]);
    prev = point;
    const surf = surfaceAt(point[0], point[1], clock.hour + hours, clock);
    const baseSpeed = surf.kind === 'road' || surf.kind === 'bridge' ? 300
      : surf.kind === 'floodedRoad' || surf.kind === 'ford' ? 120 : 160;
    const segHours = (segLen / (baseSpeed * (1 - (surf.climb || 0) * 0.35) * cart.speedFactor() * ox.speedFactor())) * HOURS_PER_SECOND;
    hours += segHours;
    if (surf.depth > 0.05) wetness += surf.depth * 26 * segHours * cover;
    if (surf.kind === 'floodedRoad') wear += 3.4 * segHours;
    if (surf.kind === 'ford' || surf.kind === 'river') wear += 3.0 * segHours;
    if (surf.kind === 'field') wear += 1.6 * segHours;
    drain += (4.2 + (load ? load.bags * 0.55 : 0) + (surf.climb || 0) * 7 + surf.depth * 9) * segHours;
    if (surf.kind === 'ford' && !clock.fordPassable(refits.bedHeight())) {
      blocked = `ford ${clock.fordDepth.toFixed(2)} m — over the cart bed`;
    }
  }
  return {
    hours, wetness: Math.round(wetness), wear: Math.round(wear),
    oxDrain: Math.round(drain), blocked,
  };
}

/**
 * The crossing card: from the ford junction to a south-bank village, the low ford
 * against the high stone bridge against waiting for the water to... rise. Waiting
 * is priced too, because sometimes drying the load first is the real third option.
 */
export function crossingCard(state, village) {
  const from = [state.player.x, state.player.y];
  const to = [village.x, village.y];
  const viaFord = [from, [FORD.x, FORD.y], [1315, 1150], to];
  const viaBridge = [from, [1620, 920], [1900, 860], [BRIDGE.x, BRIDGE.y], [2100, 980], to];
  const viaHigh = [from, [1660, 780], [1680, 600], [1920, 700], [BRIDGE.x, BRIDGE.y], [2100, 980], to];
  return [
    { id: 'ford', title: 'The low ford', sub: 'short, wet, getting deeper every hour',
      ...priceRoute(viaFord, state) },
    { id: 'bridge', title: 'The high stone bridge', sub: 'long detour east, dry the whole way',
      ...priceRoute(viaBridge, state) },
    { id: 'high', title: 'High road, then bridge', sub: 'slowest, safest, hardest on the ox',
      ...priceRoute(viaHigh, state) },
  ];
}

/** One-line verdict under the card, naming the trade the player is actually making. */
export function cardVerdict(options, state) {
  const [ford, bridge] = options;
  if (ford.blocked) return 'The ford is closed to carts. The bridge is the only way south.';
  const saved = (bridge.hours - ford.hours).toFixed(1);
  if (state.load && state.load.heating) return 'Your load is already heating — more water now could spoil bags.';
  if (ford.wetness > 25) return `The ford saves ${saved}h but soaks the seed. Dryness is 40 of the grade.`;
  return `The ford saves ${saved}h while the water is still low. That window is closing.`;
}
