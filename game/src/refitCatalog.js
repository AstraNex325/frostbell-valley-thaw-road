// refitCatalog: six ways to spend delivery coin, each one answering a named threat
// in another system — tarpaulin against wet grain, a raised bed against the ford,
// iron-shod wheels against flooded ruts, a spare kit against a cracked axle, a bell
// harness against a tiring ox, a drying rack against a heating load far from a terrace.

export const REFITS = [
  { id: 'tarpaulin', name: 'Tarpaulin covers', price: 90,
    blurb: 'Rain and ford splash wet the load 60% less.', answers: 'grainDryness' },
  { id: 'raisedBed', name: 'Raised cart bed', price: 110,
    blurb: 'Ford stays passable to 1.45 m instead of 1.0 m.', answers: 'iceDamFloodClock' },
  { id: 'ironShod', name: 'Iron-shod wheels', price: 100,
    blurb: 'All cart wear halved, flooded ruts included.', answers: 'cartDamageByPart' },
  { id: 'spareKit', name: 'Spare parts kit', price: 70,
    blurb: 'Fix the worst cart part in the field, once per kit.', answers: 'cartDamageByPart' },
  { id: 'bellHarness', name: 'Frostbell harness', price: 80,
    blurb: 'Ox tires 30% slower; villages hear you coming (+grade).', answers: 'oxStamina' },
  { id: 'dryingRack', name: 'Folding drying rack', price: 60,
    blurb: 'Dry a wet load anywhere, slower than a sun terrace.', answers: 'grainDryness' },
];

export class RefitCatalog {
  constructor() { this.owned = new Set(); }
  has(id) { return this.owned.has(id); }
  buy(id, coin) {
    const item = REFITS.find(r => r.id === id);
    if (!item || this.owned.has(id) || coin < item.price) return null;
    this.owned.add(id);
    return item;
  }
  /** Factors other systems read. */
  coverFactor() { return this.has('tarpaulin') ? 0.4 : 1; }
  bedHeight() { return this.has('raisedBed') ? 1.45 : 1.0; }
  harnessFactor() { return this.has('bellHarness') ? 0.7 : 1; }
}
