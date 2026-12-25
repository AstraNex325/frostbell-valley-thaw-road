// world: one season of Frostbell Valley as a single state object, stepped in real
// time. Movement reads the surface under the wheels; the flood clock, grain, cart
// and ox systems all advance together, which is where the interlock lives: flood
// slows the cart, slowness wets the grain, wet grain forces a drying stop, the stop
// lets the water rise. Actions (load, deliver, feed, rest, dry, repair, refit) are
// methods here so the keyboard, the mouse, the autopilot and the screenshot scenes
// all play by exactly the same rules.

import { HOURS_PER_SECOND, SPEEDS, WORLD } from './config.js';
import { MILL, VILLAGES, surfaceAt, nearestVillage } from './valleyMap.js';
import { IceDamFloodClock } from './iceDamFloodClock.js';
import { GrainLoad } from './grainDryness.js';
import { CartDamage } from './cartDamageByPart.js';
import { OxStamina } from './oxStamina.js';
import { RefitCatalog, REFITS } from './refitCatalog.js';
import { gradeDelivery, seasonVerdict } from './deliveryGrade.js';
import { SeasonLog } from './seasonLog.js';
import { makeRandom } from './random.js';

export class World {
  constructor(seed = 7) {
    this.seed = seed;
    this.rand = makeRandom(seed);
    this.clock = new IceDamFloodClock();
    this.cart = new CartDamage();
    this.ox = new OxStamina();
    this.refits = new RefitCatalog();
    this.log = new SeasonLog();
    this.player = { x: MILL.x + 70, y: MILL.y + 40, vx: 0, vy: 0, facing: 1, driving: false };
    this.cartPos = { x: MILL.x + 10, y: MILL.y + 60, angle: 0 };
    this.load = null;                 // GrainLoad aboard, or null
    this.coin = 40;
    this.delivered = new Map();       // village id -> grade
    this.grades = [];
    this.message = 'Load seed grain at the mill (E), then drive it out before the dam breaks.';
    this.messageUntil = 0;
    this.lastGrade = null;
    this.over = false;
    this.rainEvents = [14 + this.rand() * 6, 34 + this.rand() * 8, 50 + this.rand() * 6];
    this.log.add(0, 'Season opens: five villages wait on seed, the ice dam holds.');
  }

  get hour() { return this.clock.hour; }
  surface() { return surfaceAt(this.cartPos.x, this.cartPos.y, this.hour, this.clock); }
  nearPlace() { return nearestVillage(this.player.x, this.player.y, 170); }
  undelivered() { return VILLAGES.filter(v => !this.delivered.has(v.id)); }

  say(text, seconds = 5) {
    this.message = text;
    this.messageUntil = performance.now() / 1000 + seconds;
  }

  /** Advance the whole interlock by real seconds, moving the player by input dir. */
  step(dt, dir) {
    if (this.over) return;
    const hours = dt * HOURS_PER_SECOND;
    const warnings = this.clock.advance(hours);
    for (const w of warnings) {
      this.log.add(this.hour, `Frostbell rings: ${w}.`);
      this.say(`🔔 Frostbell: ${w}`, 7);
    }
    for (const at of this.rainEvents) {
      if (this.hour >= at && !this.clock.raining && at > 0) {
        this.rainEvents[this.rainEvents.indexOf(at)] = -1;
        this.clock.startRain(3.5);
        this.log.add(this.hour, 'Warm rain: meltwater hurries, bare sacks get wet.');
        this.say('Warm rain — the thaw hurries for a few hours.', 6);
      }
    }
    this.movePlayer(dt, dir, hours);
    if (this.load) {
      const surf = this.surface();
      if (this.player.driving && surf.depth > 0.05) {
        this.load.soak(surf.depth, hours, this.refits.coverFactor());
      }
      if (this.clock.raining) this.load.rainWet(hours, this.refits.coverFactor());
      const spoiledBefore = this.load.spoiled;
      this.load.tick(hours);
      if (this.load.spoiled > spoiledBefore) {
        this.log.add(this.hour, `A bag of ${this.load.forVillage} seed spoiled from heating.`);
        this.say('A bag spoiled — the wet load is heating. Dry it!', 6);
      }
    }
    if (this.clock.broken || this.delivered.size === VILLAGES.length) {
      this.over = true;
      this.log.add(this.hour, this.clock.broken ? 'The ice dam broke.' : 'Last village delivered.');
    }
  }

  movePlayer(dt, dir, hours) {
    const p = this.player;
    const surf = surfaceAt(p.x, p.y, this.hour, this.clock);
    let speed;
    if (p.driving) {
      if (this.ox.exhausted || this.cart.broken()) speed = 0;
      else {
        const base = surf.kind === 'road' ? SPEEDS.cartRoad
          : surf.kind === 'bridge' ? SPEEDS.cartBridge
          : surf.kind === 'floodedRoad' || surf.kind === 'ford' || surf.kind === 'river' ? SPEEDS.cartWater
          : SPEEDS.cartField;
        speed = base * (1 - (surf.climb || 0) * 0.3) * this.cart.speedFactor() * this.ox.speedFactor();
        if (surf.kind === 'ford' && !this.clock.fordPassable(this.refits.bedHeight())) speed *= 0.25;
      }
    } else {
      speed = surf.kind === 'road' || surf.kind === 'bridge' ? SPEEDS.onFootRoad
        : surf.depth > 0.05 ? SPEEDS.onFootWater : SPEEDS.onFootField;
    }
    const len = Math.hypot(dir.x, dir.y) || 1;
    const moving = (dir.x !== 0 || dir.y !== 0) && speed > 0;
    if (moving) {
      p.x = Math.max(30, Math.min(WORLD.width - 30, p.x + (dir.x / len) * speed * dt));
      p.y = Math.max(30, Math.min(WORLD.height - 30, p.y + (dir.y / len) * speed * dt));
      if (dir.x !== 0) p.facing = Math.sign(dir.x);
      p.vx = dir.x / len; p.vy = dir.y / len;
    } else { p.vx = 0; p.vy = 0; }

    if (p.driving) {
      this.cartPos.x = p.x; this.cartPos.y = p.y;
      if (moving) this.cartPos.angle = Math.atan2(p.vy, p.vx);
      if (moving) {
        this.ox.pull(hours, {
          load: this.load ? this.load.bags : 0, climb: surf.climb || 0,
          depth: surf.depth, drag: this.cart.oxDrag(), harness: this.refits.harnessFactor(),
        });
        this.cart.wear(surf.kind, hours, !!this.load, this.refits.has('ironShod'));
        this.cart.climbStrain(surf.climb || 0, hours);
        if (this.ox.exhausted) this.say('Bramble stops in the road. Feed him (F) or rest (R).', 6);
        if (this.cart.broken()) this.say('The cart is failing. Repair at a smith, or use a spare kit (T).', 6);
      }
    } else if (moving) {
      this.ox.walkBeside(hours * 0.3);
    }
  }

  // ---- actions: each costs the hours it costs, and the water keeps rising ----

  spendHours(hours, why) {
    const warnings = this.clock.advance(hours);
    for (const w of warnings) this.log.add(this.hour, `Frostbell rings: ${w}.`);
    if (this.load) this.load.tick(hours);
    if (why) this.log.add(this.hour, why);
  }

  /** E at the mill loads the next village's grain; E at a village delivers / boards. */
  interact() {
    const place = this.nearPlace();
    const p = this.player;
    if (!p.driving && Math.hypot(p.x - this.cartPos.x, p.y - this.cartPos.y) < 90 && !place) {
      p.driving = true; p.x = this.cartPos.x; p.y = this.cartPos.y;
      this.say('You climb onto the cart. WASD drives, E steps down.');
      return 'board';
    }
    if (p.driving) {
      // Deliver if we are at the load's village; otherwise step down.
      if (place && !place.isMill && this.load && this.load.forVillage === place.name
          && !this.delivered.has(place.id)) return this.deliver(place);
      p.driving = false;
      p.x += 46; p.y += 30;
      this.say('You step down. The cart waits where it stands.');
      return 'alight';
    }
    if (place && place.isMill && !this.load) return this.loadGrain();
    if (place && !place.isMill && this.load && this.load.forVillage === place.name
        && !this.delivered.has(place.id)) return this.deliver(place);
    if (Math.hypot(p.x - this.cartPos.x, p.y - this.cartPos.y) < 120) {
      p.driving = true; p.x = this.cartPos.x; p.y = this.cartPos.y;
      this.say('You climb onto the cart.');
      return 'board';
    }
    this.say(place ? `${place.name}: nothing to do here yet.` : 'Nothing here. E boards the cart nearby.');
    return 'none';
  }

  loadGrain() {
    const next = this.undelivered().sort((a, b) => a.sowBy - b.sowBy)[0];
    if (!next) { this.say('Every village has its seed.'); return 'none'; }
    const bags = Math.min(next.bags, this.cart.loadCap());
    this.load = new GrainLoad(bags, next.name);
    this.spendHours(0.6, `Loaded ${bags} bags for ${next.name} (sows by h${next.sowBy}).`);
    this.say(`${bags} bags for ${next.name} — sowing deadline h${next.sowBy}. Board the cart (E).`, 7);
    return 'load';
  }

  deliver(village) {
    const grade = gradeDelivery({
      load: this.load, village, hour: this.hour,
      ox: this.ox, cart: this.cart, bellHarness: this.refits.has('bellHarness'),
    });
    this.delivered.set(village.id, grade);
    this.grades.push(grade);
    this.lastGrade = grade;
    this.coin += grade.coin;
    this.log.add(this.hour, `${village.name} graded the delivery ${grade.letter} (${grade.total}/100), paid ${grade.coin} coin.`);
    if (grade.goodwill) {
      this.ox.hay += 2;
      this.log.add(this.hour, `${village.name} pressed 2 hay bales on you for the road.`);
    }
    this.load = null;
    this.spendHours(0.5);
    if (this.delivered.size === VILLAGES.length) this.over = true;
    return 'deliver';
  }

  feedOx() {
    if (this.ox.feed()) {
      this.spendHours(0.25, 'Fed Bramble a bale of hay.');
      this.say(`Bramble eats. Stamina ${Math.round(this.ox.stamina)}, hay left ${this.ox.hay}.`);
      return true;
    }
    this.say('No hay left. Villages with a good grade give more.');
    return false;
  }

  rest(hours = 2) {
    const place = this.nearPlace();
    this.ox.rest(hours, !!place);
    this.spendHours(hours, `Rested ${hours}h${place ? ` at ${place.name}` : ' by the road'}.`);
    this.say(`Rested. Bramble at ${Math.round(this.ox.stamina)} — but the water rose.`);
  }

  /** G: spread the load to dry. Terrace rate, rack rate, or not at all. */
  dryGrain() {
    if (!this.load) { this.say('No load aboard to dry.'); return false; }
    const surf = surfaceAt(this.player.x, this.player.y, this.hour, this.clock);
    const onTerrace = surf.kind === 'terrace';
    if (!onTerrace && !this.refits.has('dryingRack')) {
      this.say('Drying needs a sun terrace (Highpasture / Lantern) or the folding rack refit.');
      return false;
    }
    const before = Math.round(this.load.wetness);
    this.load.dry(2, onTerrace ? 16 : 9);
    this.spendHours(2, `Spread the ${this.load.forVillage} load to dry (${before} → ${Math.round(this.load.wetness)} wet).`);
    this.say(`Dried 2h: wetness ${before} → ${Math.round(this.load.wetness)}. The dam did not wait.`, 6);
    return true;
  }

  /** T: smith repair at a smith village/mill, else field-fix with a spare kit. */
  repairCart() {
    const place = this.nearPlace();
    if (place && place.smith) {
      const quote = this.cart.repairQuote();
      if (quote.damage === 0) { this.say('The cart is sound.'); return false; }
      if (this.coin < quote.coin) { this.say(`Smith wants ${quote.coin} coin; you have ${this.coin}.`); return false; }
      this.coin -= quote.coin;
      this.cart.repairAll();
      this.spendHours(quote.hours, `Smith at ${place.name} made the cart sound for ${quote.coin} coin.`);
      this.say(`Cart repaired (${quote.coin} coin, ${quote.hours.toFixed(1)}h).`);
      return true;
    }
    if (this.refits.has('spareKit')) {
      const part = this.cart.fieldFix();
      this.refits.owned.delete('spareKit');
      this.spendHours(1, `Field-fixed the ${part} with the spare kit.`);
      this.say(`Spare kit used on the ${part}.`);
      return true;
    }
    this.say('Repairs need a smith (mill, Stoneford, Lantern) or a spare kit.');
    return false;
  }

  buyRefit(id) {
    const item = this.refits.buy(id, this.coin);
    if (!item) {
      const refit = REFITS.find(r => r.id === id);
      this.say(this.refits.has(id) ? `${refit.name} already fitted.` : `Need ${refit.price} coin for ${refit.name}.`);
      return false;
    }
    this.coin -= item.price;
    this.spendHours(0.8, `Fitted ${item.name} for ${item.price} coin.`);
    this.say(`${item.name} fitted. ${item.blurb}`, 6);
    return true;
  }

  verdict() { return seasonVerdict(this.grades, this.delivered.size, VILLAGES.length); }
}
