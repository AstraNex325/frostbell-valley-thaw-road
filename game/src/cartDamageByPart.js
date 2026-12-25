// cartDamageByPart: the cart breaks in pieces, and each piece breaks the trip
// differently. A worn wheel drags speed, a cracked axle caps the load you may carry,
// a split shaft makes the ox pull crooked and tire faster. Flooded ruts and ford
// rocks wear parts; smiths repair them for coin and hours; a spare kit fixes one
// part in the field, once.

export const CART_PARTS = ['wheel', 'axle', 'shaft'];

export class CartDamage {
  constructor() {
    this.wheel = 100;   // condition 0..100 per part
    this.axle = 100;
    this.shaft = 100;
  }

  worst() { return Math.min(this.wheel, this.axle, this.shaft); }

  /** Speed multiplier from wheel drag and a crooked shaft. */
  speedFactor() {
    return (0.55 + 0.45 * (this.wheel / 100)) * (0.8 + 0.2 * (this.shaft / 100));
  }

  /** Bags the axle can still bear; overload it and it wears fast. */
  loadCap() { return this.axle > 60 ? 16 : this.axle > 35 ? 12 : 8; }

  /** Extra ox drain from a split shaft pulling crooked. */
  oxDrag() { return 1 + (100 - this.shaft) / 130; }

  /**
   * Wear from driving `hours` on a surface. Flooded ruts hammer wheels,
   * ford rocks crack axles, climbs strain the shaft. Iron-shod wheels halve it.
   */
  wear(surfaceKind, hours, loaded, ironShod = false) {
    const f = (ironShod ? 0.5 : 1) * hours * (loaded ? 1.25 : 0.8);
    if (surfaceKind === 'floodedRoad') { this.wheel -= 3.4 * f; this.axle -= 1.2 * f; }
    else if (surfaceKind === 'ford' || surfaceKind === 'river') { this.axle -= 3.0 * f; this.wheel -= 1.4 * f; }
    else if (surfaceKind === 'field') { this.wheel -= 1.6 * f; this.shaft -= 0.7 * f; }
    else if (surfaceKind === 'road') { this.wheel -= 0.35 * f; }
    this.wheel = Math.max(0, this.wheel);
    this.axle = Math.max(0, this.axle);
    this.shaft = Math.max(0, this.shaft);
  }

  climbStrain(climb, hours) {
    this.shaft = Math.max(0, this.shaft - climb * 1.5 * hours);
  }

  /** Smith repair: coin and hours scale with damage. Returns the price. */
  repairQuote() {
    const damage = (100 - this.wheel) + (100 - this.axle) + (100 - this.shaft);
    return { coin: Math.round(damage * 0.9), hours: Math.max(0.5, damage / 45), damage: Math.round(damage) };
  }

  repairAll() { this.wheel = this.axle = this.shaft = 100; }

  /** Field fix with the spare kit: the worst part back to 70. */
  fieldFix() {
    const part = CART_PARTS.reduce((a, b) => (this[a] <= this[b] ? a : b));
    this[part] = Math.max(this[part], 70);
    return part;
  }

  broken() { return this.worst() <= 2; }

  label(part) {
    const v = this[part];
    return v > 75 ? 'sound' : v > 50 ? 'worn' : v > 25 ? 'cracked' : 'failing';
  }
}
