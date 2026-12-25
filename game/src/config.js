// FROSTBELL VALLEY tuning: every number that balances the thaw in one place.
// The valley is 2560x1600 world units; the canvas shows a 1280x800 window of it.

export const VIEW = { width: 1280, height: 800 };
export const WORLD = { width: 2560, height: 1600 };

/** Game hours per real second while playing: a full season is about five minutes. */
export const HOURS_PER_SECOND = 0.55;
/** The ice dam breaks at this hour; the season ends then, delivered or not. */
export const DAM_BREAK_HOUR = 66;

export const SPEEDS = {
  onFootRoad: 215, onFootField: 150, onFootWater: 80,
  cartRoad: 300, cartField: 150, cartWater: 95, cartBridge: 235,
};

export const PALETTE = {
  meadow: '#8fce62', meadowDark: '#79bd4f', field: '#e8d27a', terrace: '#d9b45c',
  pine: '#2e7d4f', pineDark: '#1f5c39', snow: '#f4f9ff', rock: '#9aa5b1',
  river: '#3fa7d6', riverDeep: '#1d6fb8', flood: '#57b6e8',
  road: '#e6cf9e', roadEdge: '#c9a86a', highRoad: '#d8c49a',
  ink: '#21303c', paper: '#fff8e7', panel: 'rgba(255,248,231,0.94)',
  danger: '#d64541', warn: '#e67e22', good: '#2e9e5b', gold: '#e9b949',
  roof: '#c65b3f', roofBlue: '#4a7fb5', wall: '#fdf3d8', timber: '#8a5a33',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const TITLE = 'FROSTBELL VALLEY';
export const SUBTITLE =
  'carry the spring seed grain across the thawing valley on foot and by ox-cart ' +
  'before the ice dam breaks and floods the low road';
