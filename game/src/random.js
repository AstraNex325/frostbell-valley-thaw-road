// Seeded randomness so ?seed= and the screenshot scenes are reproducible.

export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
}

/** Deterministic scatter helper: n points in a box, from a seed. */
export function scatter(seed, n, x0, y0, x1, y1) {
  const rand = makeRandom(seed);
  const pts = [];
  for (let i = 0; i < n; i++) pts.push({ x: x0 + rand() * (x1 - x0), y: y0 + rand() * (y1 - y0), r: rand() });
  return pts;
}
