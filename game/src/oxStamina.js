// oxStamina: Bramble the ox is the engine, and he has opinions. Pulling a loaded
// cart uphill, through floodwater, or with a split shaft drains him; hay and rest
// restore him; villages that got a good grade last time press extra hay on you.
// Run him to zero and he simply stops in the road until he has rested.

export class OxStamina {
  constructor() {
    this.stamina = 100;
    this.hay = 3;          // bales carried on the cart
    this.resting = false;
  }

  /**
   * Drain for `hours` of pulling. `load` is bags, `climb` 0..1, `depth` water metres,
   * `drag` the cart-shaft factor, `harness` the bell-harness refit factor.
   */
  pull(hours, { load = 0, climb = 0, depth = 0, drag = 1, harness = 1 } = {}) {
    const rate = (4.2 + load * 0.55 + climb * 7 + depth * 9) * drag * harness;
    this.stamina = Math.max(0, this.stamina - rate * hours);
  }

  walkBeside(hours) { this.stamina = Math.max(0, this.stamina - 1.2 * hours); }

  /** Feed one bale: +34 stamina, a quarter hour gone. */
  feed() {
    if (this.hay <= 0) return false;
    this.hay -= 1;
    this.stamina = Math.min(100, this.stamina + 34);
    return true;
  }

  /** Rest `hours`: steady recovery, faster unhitched at a village. */
  rest(hours, atVillage = false) {
    this.stamina = Math.min(100, this.stamina + hours * (atVillage ? 17 : 12));
  }

  get exhausted() { return this.stamina <= 1; }
  /** Speed factor: a tired ox plods. */
  speedFactor() { return this.stamina > 45 ? 1 : this.stamina > 20 ? 0.78 : 0.55; }

  label() {
    if (this.stamina > 70) return 'fresh, ears up';
    if (this.stamina > 45) return 'steady';
    if (this.stamina > 20) return 'blowing hard';
    if (this.stamina > 1) return 'nearly spent';
    return 'stopped — will not pull';
  }
}
