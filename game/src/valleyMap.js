// valleyMap: the geography of Frostbell Valley — one river, one ice dam, two roads,
// a ford, a stone bridge, five villages waiting on seed grain, and the surfaces
// (road / field / water / bridge) every other system prices its decisions from.

export const MILL = { name: 'Millbrook Mill', x: 300, y: 1080 };

/** Five villages, each with a sowing deadline: seed that arrives after it sows late. */
export const VILLAGES = [
  { id: 'bramblewick', name: 'Bramblewick', x: 640, y: 860, bags: 10, sowBy: 10, smith: false, hay: true },
  { id: 'stoneford', name: 'Stoneford', x: 1330, y: 1350, bags: 12, sowBy: 20, smith: true, hay: true },
  { id: 'highpasture', name: 'Highpasture', x: 920, y: 400, bags: 11, sowBy: 30, smith: false, hay: true },
  { id: 'lantern', name: 'Lantern Market', x: 1680, y: 600, bags: 14, sowBy: 42, smith: true, hay: true },
  { id: 'bellholme', name: 'Bellholme', x: 2180, y: 1180, bags: 13, sowBy: 56, smith: false, hay: true },
];

/** The river runs from the ice dam in the east gorge down to the west marsh. */
export const RIVER = [
  { x: 2560, y: 620 }, { x: 2350, y: 700 }, { x: 2050, y: 800 }, { x: 1700, y: 880 },
  { x: 1350, y: 960 }, { x: 1000, y: 1040 }, { x: 650, y: 1130 }, { x: 300, y: 1220 }, { x: 0, y: 1300 },
];
export const ICE_DAM = { x: 2380, y: 640, name: 'the ice dam' };
export const FORD = { x: 1300, y: 972, name: 'the low ford' };
export const BRIDGE = { x: 2062, y: 800, name: 'the high stone bridge' };
export const BELL_TOWER = { x: 2240, y: 1040, name: 'Frostbell tower' };

/**
 * Road segments. `floodsAt` is the hour meltwater covers that stretch of low road;
 * high-road segments never flood but are longer and climb. `climb` slows the ox.
 */
export const ROADS = [
  // Low road, west to east along the north bank — fast, and it drowns in stages.
  { id: 'low-west', kind: 'low', floodsAt: 16, climb: 0, pts: [[300, 1080], [640, 880], [980, 940], [1300, 972]] },
  { id: 'low-mid', kind: 'low', floodsAt: 27, climb: 0, pts: [[1300, 972], [1620, 880], [1900, 830], [2062, 800]] },
  { id: 'low-east', kind: 'low', floodsAt: 38, climb: 0, pts: [[2062, 800], [2240, 980], [2180, 1180]] },
  // Ford crossing to Stoneford on the south bank.
  { id: 'ford', kind: 'ford', floodsAt: 24, climb: 0, pts: [[1300, 972], [1315, 1150], [1330, 1350]] },
  // Stone bridge crossing to Bellholme — always dry, always a detour.
  { id: 'bridge', kind: 'bridge', floodsAt: Infinity, climb: 0.2, pts: [[2062, 800], [2100, 980], [2180, 1180]] },
  // High road through the pine bench — safe, slow, hard on the ox.
  { id: 'high-west', kind: 'high', floodsAt: Infinity, climb: 0.7, pts: [[300, 1080], [480, 720], [920, 400]] },
  { id: 'high-mid', kind: 'high', floodsAt: Infinity, climb: 0.6, pts: [[920, 400], [1300, 470], [1680, 600]] },
  { id: 'high-east', kind: 'high', floodsAt: Infinity, climb: 0.5, pts: [[1680, 600], [1920, 700], [2062, 800]] },
  { id: 'spur-bramble', kind: 'high', floodsAt: Infinity, climb: 0.4, pts: [[640, 860], [760, 620], [920, 400]] },
  { id: 'spur-lantern-low', kind: 'high', floodsAt: Infinity, climb: 0.4, pts: [[1680, 600], [1660, 780], [1620, 920]] },
];

/** Sun terraces where a wet load can be spread and dried (time for dryness). */
export const TERRACES = [
  { name: 'Highpasture sun terrace', x: 1090, y: 530, r: 130 },
  { name: 'Lantern drying yard', x: 1770, y: 680, r: 120 },
];

export function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
  const cx = ax + t * dx, cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}

export function distToPolyline(px, py, pts) {
  let best = Infinity;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1];
    const d = Array.isArray(a)
      ? distToSegment(px, py, a[0], a[1], b[0], b[1])
      : distToSegment(px, py, a.x, a.y, b.x, b.y);
    if (d < best) best = d;
  }
  return best;
}

/**
 * What is under the wheels at (x, y) at a given hour: the single surface answer
 * that speed, grain wetting, cart wear and ox drain all read from.
 */
export function surfaceAt(x, y, hour, water) {
  let road = null, roadDist = Infinity;
  for (const seg of ROADS) {
    const d = distToPolyline(x, y, seg.pts);
    if (d < roadDist) { roadDist = d; road = seg; }
  }
  const riverDist = distToPolyline(x, y, RIVER);
  const onBridge = road && road.kind === 'bridge' && roadDist < 46;
  const onFord = road && road.kind === 'ford' && roadDist < 46
    && Math.hypot(x - FORD.x, y - FORD.y) < 190;
  if (onBridge) return { kind: 'bridge', road, depth: 0, climb: road.climb };
  if (onFord) return { kind: 'ford', road, depth: water.fordDepth, climb: 0 };
  if (roadDist < 52 && road.kind !== 'ford') {
    const flooded = hour >= road.floodsAt;
    return {
      kind: flooded ? 'floodedRoad' : 'road', road,
      depth: flooded ? water.depthOn(road) : 0, climb: road.climb,
    };
  }
  if (riverDist < 58) return { kind: 'river', road: null, depth: 1.6, climb: 0 };
  const terrace = TERRACES.find(t => Math.hypot(x - t.x, y - t.y) < t.r);
  return { kind: terrace ? 'terrace' : 'field', road: null, depth: 0, climb: y < 560 ? 0.45 : 0.1, terrace };
}

export function nearestVillage(x, y, maxDist = 150) {
  let best = null, bestD = maxDist;
  for (const v of VILLAGES) {
    const d = Math.hypot(x - v.x, y - v.y);
    if (d < bestD) { bestD = d; best = v; }
  }
  const dm = Math.hypot(x - MILL.x, y - MILL.y);
  if (dm < bestD) return { ...MILL, id: 'mill', isMill: true, smith: true, hay: true };
  return best;
}

export function roadLength(seg) {
  let total = 0;
  for (let i = 0; i + 1 < seg.pts.length; i++) {
    total += Math.hypot(seg.pts[i + 1][0] - seg.pts[i][0], seg.pts[i + 1][1] - seg.pts[i][1]);
  }
  return total;
}
