// iceDamFloodClock: the thaw made legible. Meltwater rises on a schedule the player
// can read — dam cracks in stages, the Frostbell rings a warning at each stage, low
// road segments drown west to east, the ford deepens past cart-bed height, and at
// hour 66 the dam breaks. Warm rain pulses (weather) hurry every deadline.

import { DAM_BREAK_HOUR } from './config.js';
import { ROADS } from './valleyMap.js';

export const DAM_STAGES = [
  { at: 0, label: 'ice holds, meltwater rising', bell: false },
  { at: 16, label: 'first crack — low road west under water', bell: true },
  { at: 24, label: 'ford running deep over the cart bed', bell: true },
  { at: 27, label: 'low road mid flooded', bell: true },
  { at: 38, label: 'low road east flooded — bridge or high road only', bell: true },
  { at: 54, label: 'dam groaning, ice slabs calving', bell: true },
  { at: DAM_BREAK_HOUR, label: 'THE ICE DAM BREAKS', bell: true },
];

export class IceDamFloodClock {
  constructor() {
    this.hour = 0;
    this.rainUntil = -1;      // warm rain pulse: water rises faster, grain gets wet
    this.rainRate = 1;
    this.bellsRung = new Set();
  }

  /** Advance the clock; returns warning labels newly crossed (bell rings). */
  advance(hours) {
    const before = this.hour;
    this.hour += hours * (this.hour < this.rainUntil ? this.rainRate : 1);
    const warnings = [];
    for (const stage of DAM_STAGES) {
      if (before < stage.at && this.hour >= stage.at && stage.bell && !this.bellsRung.has(stage.at)) {
        this.bellsRung.add(stage.at);
        warnings.push(stage.label);
      }
    }
    return warnings;
  }

  get raining() { return this.hour < this.rainUntil; }
  get broken() { return this.hour >= DAM_BREAK_HOUR; }
  get hoursLeft() { return Math.max(0, DAM_BREAK_HOUR - this.hour); }

  stage() {
    let current = DAM_STAGES[0];
    for (const s of DAM_STAGES) if (this.hour >= s.at) current = s;
    return current;
  }

  nextStage() {
    return DAM_STAGES.find(s => s.at > this.hour) || null;
  }

  /** River height 0..1 across the season; drives the drawn waterline. */
  get waterLevel() { return Math.min(1, this.hour / DAM_BREAK_HOUR); }

  /** Ford depth in metres: ankle-deep at dawn, over the cart bed after hour 24. */
  get fordDepth() {
    if (this.hour < 12) return 0.25 + this.hour * 0.02;
    if (this.hour < 24) return 0.49 + (this.hour - 12) * 0.045;
    return Math.min(1.9, 1.03 + (this.hour - 24) * 0.06);
  }

  /** A cart can ford while depth stays under its bed (raised bed refit helps). */
  fordPassable(bedHeight) { return this.fordDepth < bedHeight; }

  /** Standing water depth on a flooded low-road segment. */
  depthOn(road) {
    if (this.hour < road.floodsAt) return 0;
    return Math.min(1.1, 0.25 + (this.hour - road.floodsAt) * 0.05);
  }

  floodedRoads() { return ROADS.filter(r => this.hour >= r.floodsAt && r.floodsAt !== Infinity); }

  /** The next stretch of road the water takes, for the HUD warning line. */
  nextFlood() {
    const upcoming = ROADS
      .filter(r => r.floodsAt !== Infinity && r.floodsAt > this.hour)
      .sort((a, b) => a.floodsAt - b.floodsAt);
    return upcoming[0] || null;
  }

  startRain(hours, rate = 1.35) {
    this.rainUntil = Math.max(this.rainUntil, this.hour + hours);
    this.rainRate = rate;
  }
}
