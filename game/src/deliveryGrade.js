// deliveryGrade: how a village judges the load that finally arrives. Dryness is the
// biggest slice, then sowing timeliness, then completeness, then the state you kept
// the ox and cart in. The grade sets the coin paid — and a village that grades you
// A or better sends hay and a smith's discount with you to the next one.

export function gradeDelivery({ load, village, hour, ox, cart, bellHarness }) {
  const dryness = Math.round(load.drynessScore * 0.4);                    // /40
  const lateBy = Math.max(0, hour - village.sowBy);
  const timeliness = Math.round(Math.max(0, 30 - lateBy * 2.2));          // /30
  const completeness = Math.round(20 * (load.bags / village.bags));       // /20
  const care = Math.round(5 * (ox.stamina / 100) + 5 * (cart.worst() / 100)); // /10
  const bellBonus = bellHarness ? 3 : 0;
  const total = Math.min(100, dryness + timeliness + completeness + care + bellBonus);
  const letter = total >= 88 ? 'S' : total >= 76 ? 'A' : total >= 62 ? 'B' : total >= 46 ? 'C' : 'D';
  const coin = Math.round(load.bags * 9 * (0.45 + total / 100));
  return {
    village: village.name, letter, total, coin, hour,
    parts: [
      { label: 'Grain dryness', got: dryness, of: 40, note: `wetness ${Math.round(load.wetness)}, ${load.spoiled} spoiled` },
      { label: 'Sowing timeliness', got: timeliness, of: 30, note: lateBy > 0 ? `${lateBy.toFixed(1)}h past sowing` : 'before sowing day' },
      { label: 'Load completeness', got: completeness, of: 20, note: `${load.bags} of ${village.bags} bags` },
      { label: 'Ox & cart care', got: care, of: 10, note: `ox ${Math.round(ox.stamina)}, worst part ${Math.round(cart.worst())}` },
      ...(bellBonus ? [{ label: 'Frostbell heard coming', got: bellBonus, of: 3, note: 'the whole village turned out' }] : []),
    ],
    goodwill: letter === 'S' || letter === 'A',
  };
}

export function seasonVerdict(grades, delivered, totalVillages) {
  const avg = grades.length ? grades.reduce((s, g) => s + g.total, 0) / grades.length : 0;
  if (delivered === totalVillages && avg >= 80) return 'Every field in Frostbell Valley sows on time. The thaw was beaten.';
  if (delivered === totalVillages) return 'Every village got its seed — some of it late, some of it damp, all of it planted.';
  if (delivered >= 3) return 'Most of the valley sows. The flooded villages borrow seed and remember who tried.';
  if (delivered >= 1) return 'A hard thaw. What seed arrived will have to stretch across the valley.';
  return 'The low road drowned and the seed never came. Frostbell sows thin this spring.';
}
