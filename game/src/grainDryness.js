// grainDryness: seed grain is alive, and water kills it twice. A load that gets wet
// (ford, flooded road, warm rain) starts to heat in the sack: wetness climbs, then
// spoilage eats bags until the load is spread on a sun terrace to dry. Dryness is
// the largest slice of every delivery grade, so every shortcut has a price here.

export class GrainLoad {
  constructor(bags, villageName) {
    this.bags = bags;
    this.forVillage = villageName;
    this.wetness = 0;        // 0 bone dry .. 100 soaked through
    this.spoiled = 0;        // bags lost to heating
    this.heatHours = 0;      // hours spent wet enough to heat
  }

  /**
   * Wet the load from standing water of `depth` metres over `hours`.
   * `cover` is the tarpaulin refit factor (1 = bare sacks, 0.4 = covered).
   */
  soak(depth, hours, cover = 1) {
    if (depth <= 0.05) return;
    this.wetness = Math.min(100, this.wetness + depth * 26 * hours * cover);
  }

  rainWet(hours, cover = 1) {
    this.wetness = Math.min(100, this.wetness + 7 * hours * cover);
  }

  /** Spread on a terrace (or drying rack): wetness falls, the clock keeps running. */
  dry(hours, rate = 16) {
    this.wetness = Math.max(0, this.wetness - rate * hours);
    if (this.wetness < 35) this.heatHours = 0;
  }

  /** Per-hour heating: a load over 35 wet starts spoiling bags. */
  tick(hours) {
    if (this.wetness > 35 && this.bags > 0) {
      this.heatHours += hours;
      const lost = Math.floor(this.heatHours / 3);
      if (lost > 0) {
        const take = Math.min(lost, this.bags);
        this.bags -= take;
        this.spoiled += take;
        this.heatHours -= take * 3;
      }
    } else {
      this.heatHours = Math.max(0, this.heatHours - hours);
    }
  }

  get heating() { return this.wetness > 35; }
  get drynessScore() { return Math.max(0, 100 - this.wetness * 0.9 - this.spoiled * 6); }

  label() {
    if (this.wetness < 8) return 'bone dry';
    if (this.wetness < 20) return 'damp at the seams';
    if (this.wetness < 35) return 'wet — dry it soon';
    if (this.wetness < 60) return 'HEATING in the sack';
    return 'soaked and heating';
  }
}
