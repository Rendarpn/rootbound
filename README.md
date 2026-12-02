# ROOTBOUND — A Gardening Game

A painterly farming sim for make.fun `best-gardening-game-20261201-2200`:
plant, water, grow and harvest across 4 seasons, breed 32 crop varieties
(12 base crops + 20 hybrids), and sell into a living market where prices
drift every day and one crop is always WANTED (+40%).

## Play

- **Garden** — click a bed to plant the selected seed, click again to water
  it (water arcs from the gardener's can), click a ripe crop to harvest.
  Water and soil carry between days; rain waters everything free; pests
  sometimes move in overnight — click them away.
- **Seeds (catalog)** — all 32 varieties. Click two cards to pick parents,
  then BREED to unlock a hybrid (1 + 1 seeds + 50 coins, 100 for Legendary).
- **Market** — prices drift daily; SELL ALL cashes in the harvest. Buy
  seeds and upgrades (Big Tank, Rich Soil, Golden Can).
- **Season report** — day 28 ends the season: final coins, totals, rarest
  crop, feats (First Harvest, 100 Crops, Master Breeder, Market King).

Keys: `1/2/3` switch Garden / Seeds / Market, `Enter` ends the day,
`Esc` back to the garden.

## Run

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

Screenshots (deterministic, same seed every time):

```sh
python3 tools/shots.py   # in the workdir, not the repo — see docs/evidence
```

Or open `game/index.html?shot=garden&seed=1` (also `catalog`, `market`,
`report`) in a browser.

## Structure

```
main.ts            dossier builder (kit standard, unchanged)
serve.ts           tiny static server for game/
game/
  index.html       page + canvas
  assets/          kit paintings, used as-is for the four scene backgrounds
  src/
    config.js      tuning, palette, bed layout
    crops.js       the 32 varieties + breeding recipes
    world.js       rules: growth, water/soil, market, breeding, feats
    paint.js       painterly brush helpers (soft gradients, no hard outlines)
    plants.js      plants at 4 growth stages, one look per variety
    render.js      screens + solid HUD panels
    input.js       pointer + keyboard
    shots.js       staged screenshot scenes
    main.js        boot + fixed-step loop
```

Art direction: the kit paintings are the backgrounds, used as-is; everything
interactive is painted in code in the same soft painterly language — no flat
cartoon outlines, no cut-out stickers. One gardener (the woman with the
straw hat and green apron from the kit) in every scene.
