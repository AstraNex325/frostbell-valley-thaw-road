FROSTBELL VALLEY: carry the spring seed grain across the thawing valley on foot and by ox-cart before the ice dam breaks and floods the low road

[![make.fun competition](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![make.fun rank](https://make.fun/badge/best-open-world-game-20261224-0000/AstraNex325/frostbell-valley-thaw-road/rank.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![make.fun reward](https://make.fun/badge/best-open-world-game-20261224-0000/AstraNex325/frostbell-valley-thaw-road/reward.svg)](https://make.fun/c/best-open-world-game-20261224-0000)

An open-world ox-cart game about one valley, one thaw, and five villages waiting on
spring seed grain. The ice dam at the head of Frostbell Valley breaks in 66 game
hours. The low road along the river is fast and floods in stages — west first, then
the ford runs over the cart bed, then the east stretch drowns. The high road through
the pines never floods and is slow, steep, and hard on the ox. Every crossing is a
priced wager, and the price changes while you drive.

## The interlock

- **iceDamFloodClock** — dam cracks in stages, the Frostbell rings a warning at each
  one, low-road segments drown west to east, the ford deepens past cart-bed height,
  warm rain hurries everything.
- **grainDryness** — seed that gets wet starts heating in the sack and spoils bag by
  bag until you spread it on a sun terrace. Drying costs hours; the water does not wait.
- **cartDamageByPart** — wheel, axle and shaft wear separately and break the trip
  differently: drag, load cap, crooked pull. Smiths repair for coin and hours.
- **oxStamina** — Bramble the ox tires on climbs, loads and floodwater; hay and rest
  restore him, and villages you served well press extra hay on you.
- **routeChoiceCard** — at the crossing, the low ford, the high stone bridge and the
  high road are priced live side by side: hours, expected wetness, cart wear, ox drain.
- **deliveryGrade** — dryness, sowing timeliness, completeness, ox-and-cart care.
  The grade sets the coin, and goodwill follows an A.
- **refitCatalog** — six refits, each answering a named threat: tarpaulin covers,
  raised cart bed, iron-shod wheels, spare parts kit, Frostbell harness, drying rack.
- **valleyMap / seasonLog** — the whole valley on one map with flood state, and a
  timestamped log that reads back as the story of your choices.

## Play

Static files, no build, no network. Serve the folder and open it in a desktop browser:

    node serve.ts        # then http://localhost:8080

Or open `game/index.html` directly. Controls: WASD/arrows drive or walk, E loads /
boards / delivers, F feeds the ox, R rests 2h, G dries the load, T repairs, B opens
refits, C opens the route choice card, M the valley map. Clicking sets a drive-to
target, so the mouse alone works too.

## Entry

Built for the make.fun competition
[best-open-world-game-20261224-0000](https://make.fun/c/best-open-world-game-20261224-0000).
`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the
output and writes `dossier.json` with the vendored make.fun library in `vendor/`.
Screenshot scenes are reproducible at `game/index.html?shot=1..4&seed=7` (see
`shots.json`); each stages a real mid-season state through the game's own rules.
