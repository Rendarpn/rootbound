// ROOTBOUND — the rules and the one state every number in the game comes from.
// Coins, the day counter (1 to 28 inside each season), the season and the
// weather, the water level and the soil level that both carry over to the next
// day, the seed bag and the harvest basket, the daily prices with one wanted
// crop paying a bonus, the unlocked hybrids, the three tool upgrades, the
// feats earned and the season report. The harvest festival on day 21 of every
// season doubles every price for that one day, and selling during it counts
// toward the festival feat. Tomorrow's weather is forecast from the day and
// the season, the season coin goal is the target the season is judged by,
// and the daily customer orders pay a bonus for the crops they ask for.
// Plots grow through their stages here;
// step() moves only the animation clock, days move only through endDay(), so
// a day always ends cleanly. No drawing and no browser in this file.
import { BEDS, FESTIVAL_DAY, SEASONS, SEASON_DAYS } from './config.js';
import { CROP_BY_ID, CROPS } from './crops.js';
import { createRandom } from './random.js';

/** Tomorrow's weather, from the day and the season alone — a seeded roll, so
 * the same day always forecasts the same weather and the forecast never
 * disturbs the main random sequence. */
export function forecastFor(day, seasonIndex) {
  const r = createRandom(day * 7919 + seasonIndex * 104729 + 13)();
  return r < 0.6 ? 'SUNNY' : r < 0.85 ? 'CLOUDY' : 'RAIN';
}

/** The season coin goal: the target the season is judged by. */
export function seasonGoalFor(seasonIndex) {
  return 2000 + seasonIndex * 1000;
}

/** The customers who place daily orders. */
const CUSTOMERS = ['MIRA', 'PAK DARMA', 'SARI', 'BUDI', 'LINA', 'JOJO', 'NINA', 'AGUS'];

export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_SELL = 8;
export const EVENT_DAY = 16;
export const EVENT_REPORT = 32;
export const EVENT_BREED = 64;
export const EVENT_PEST = 128;
export const EVENT_BUY = 256;

export const FEATS = [
  { id: 'first', name: 'FIRST HARVEST', test: (s) => s.stats.totalHarvest >= 1 },
  { id: 'crops100', name: '100 CROPS', test: (s) => s.stats.totalHarvest >= 100 },
  { id: 'breeder', name: 'MASTER BREEDER', test: (s) => s.stats.hybrids >= 8 },
  { id: 'market', name: 'MARKET KING', test: (s) => s.stats.totalSold >= 250 },
  { id: 'festival', name: 'FESTIVAL SELLER', test: (s) => s.stats.festivalSold >= 10 },
];

export const UPGRADES = [
  { id: 'tank', name: 'BIG TANK', desc: 'Water 10 → 16, refill +6', cost: 300 },
  { id: 'soil', name: 'RICH SOIL', desc: 'Soil rests faster, +15% growth', cost: 250 },
  { id: 'can', name: 'GOLDEN CAN', desc: 'One click waters neighbours too', cost: 400 },
];

function plotCount() {
  let n = 0;
  for (const bed of BEDS) n += bed.plots.length;
  return n;
}
const PLOT_TOTAL = plotCount();

function emptyPlots() {
  const plots = [];
  for (let b = 0; b < BEDS.length; b += 1) {
    for (let p = 0; p < BEDS[b].plots.length; p += 1) {
      plots.push({ bed: b, plot: p, cropId: null, growth: 0, watered: false, pest: false });
    }
  }
  return plots;
}

export function createWorld(random) {
  const state = {
    screen: 'title',
    time: 0,
    coins: 120,
    day: 1,
    seasonIndex: 1, // SUMMER, like the kit
    weather: 'SUNNY',
    forecast: 'SUNNY',
    seasonGoalCoins: 3000,
    orders: [],
    water: 10,
    waterMax: 10,
    soil: 3,
    plots: emptyPlots(),
    seeds: {},
    harvest: {},
    unlocked: new Set(),
    selectedSeed: 'tomato',
    prices: {},
    wanted: 'pumpkin',
    festival: false,
    stats: { totalHarvest: 0, totalSold: 0, totalEarned: 0, hybrids: 0, bestCoins: 120, festivalSold: 0 },
    feats: new Set(),
    upgrades: { tank: false, soil: false, can: false },
    report: null,
    toast: '',
    toastT: 0,
    droplets: [],
    pops: [],
    lastBred: null,
    best: 0,
  };

  function baseSeeds() {
    const seeds = {};
    for (const c of CROPS) {
      if (!c.hybrid) seeds[c.id] = 0;
    }
    seeds.tomato = 12;
    seeds.carrot = 8;
    seeds.pumpkin = 5;
    seeds.sunflower = 20;
    seeds.wheat = 10;
    seeds.cabbage = 6;
    return seeds;
  }

  function reset() {
    state.screen = 'garden';
    state.time = 0;
    state.coins = 120;
    state.day = 1;
    state.seasonIndex = 1;
    state.weather = 'SUNNY';
    state.water = 10;
    state.waterMax = 10;
    state.soil = 3;
    state.plots = emptyPlots();
    state.seeds = baseSeeds();
    state.harvest = {};
    state.unlocked = new Set(CROPS.filter((c) => !c.hybrid).map((c) => c.id));
    state.selectedSeed = 'tomato';
    state.festival = false;
    state.stats = { totalHarvest: 0, totalSold: 0, totalEarned: 0, hybrids: 0, bestCoins: 120, festivalSold: 0 };
    state.feats = new Set();
    state.upgrades = { tank: false, soil: false, can: false };
    state.report = null;
    state.toast = '';
    state.toastT = 0;
    state.droplets = [];
    state.pops = [];
    state.lastBred = null;
    state.forecast = forecastFor(2, state.seasonIndex);
    state.seasonGoalCoins = seasonGoalFor(state.seasonIndex);
    rollMarket(true);
    rollOrders();
  }

  function season() {
    return SEASONS[state.seasonIndex];
  }

  function priceOf(crop) {
    const entry = state.prices[crop.id];
    if (!entry) return crop.price;
    return entry.price;
  }

  function rollMarket(first) {
    // One crop is WANTED each day (+40%). Prices drift a little each day.
    const ids = CROPS.filter((c) => state.unlocked.has(c.id)).map((c) => c.id);
    state.wanted = ids[Math.floor(random() * ids.length)];
    for (const crop of CROPS) {
      const prev = state.prices[crop.id];
      const drift = first ? 0 : (random() - 0.5) * 0.3;
      const change = prev ? Math.max(-0.3, Math.min(0.5, prev.change + drift)) : (random() - 0.5) * 0.2;
      let mult = 1 + change;
      if (crop.id === state.wanted) mult += 0.4;
      if (crop.season === season()) mult += 0.2;
      // Festival day doubles every price, on top of the wanted bonus.
      if (state.festival) mult *= 2;
      state.prices[crop.id] = { price: Math.max(1, Math.round(crop.price * mult)), change };
    }
  }

  function rollWeather() {
    const r = random();
    state.weather = r < 0.6 ? 'SUNNY' : r < 0.85 ? 'CLOUDY' : 'RAIN';
  }

  /** Tomorrow's forecast, from the day and the season. */
  function updateForecast() {
    state.forecast = forecastFor(state.day + 1, state.seasonIndex);
  }

  /** Three daily customer orders: a name, a crop, an amount and a reward.
   * Crops the player already holds come first, so orders are fillable; the
   * reward is the market price times a bonus, from real state. */
  function rollOrders() {
    const shuffle = (arr) => {
      for (let i = arr.length - 1; i > 0; i -= 1) {
        const j = Math.floor(random() * (i + 1));
        const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
      }
      return arr;
    };
    const held = shuffle(CROPS.filter((c) => state.unlocked.has(c.id) && (state.harvest[c.id] || 0) > 0));
    const rest = shuffle(CROPS.filter((c) => state.unlocked.has(c.id) && (state.harvest[c.id] || 0) <= 0));
    const picked = [...held, ...rest].slice(0, 3);
    state.orders = picked.map((crop) => {
      const amount = 3 + Math.floor(random() * 6);
      const reward = Math.max(1, Math.round(priceOf(crop) * amount * 1.5));
      return {
        customer: CUSTOMERS[Math.floor(random() * CUSTOMERS.length)],
        cropId: crop.id,
        amount,
        reward,
        filled: false,
      };
    });
  }

  /** Fill one order: the crops leave the harvest basket, the reward lands in
   * coins, the order is marked filled. */
  function fillOrder(index) {
    const order = state.orders[index];
    if (!order || order.filled) return 0;
    const crop = CROP_BY_ID.get(order.cropId);
    const have = state.harvest[order.cropId] || 0;
    if (have < order.amount) {
      state.toast = `Need ${order.amount} ${crop.name} — you have ${have}`;
      state.toastT = 2.5;
      return 0;
    }
    state.harvest[order.cropId] -= order.amount;
    state.coins += order.reward;
    state.stats.totalSold += order.amount;
    state.stats.totalEarned += order.reward;
    state.stats.bestCoins = Math.max(state.stats.bestCoins, state.coins);
    order.filled = true;
    state.toast = `Order filled: ${order.customer} paid ${order.reward} coins`;
    state.toastT = 3;
    checkFeats();
    return EVENT_SELL;
  }

  function checkFeats() {
    for (const f of FEATS) {
      if (!state.feats.has(f.id) && f.test(state)) {
        state.feats.add(f.id);
        state.toast = `FEAT UNLOCKED: ${f.name}`;
        state.toastT = 3;
      }
    }
  }

  function plotAt(bed, plot) {
    return state.plots[bed * 6 + plot];
  }

  function neighbours(bed, plot) {
    // The plot before/after in the same bed, for the Golden Can.
    const out = [];
    if (plot > 0) out.push(plotAt(bed, plot - 1));
    if (plot < 5) out.push(plotAt(bed, plot + 1));
    return out;
  }

  function plant(bed, plot) {
    const p = plotAt(bed, plot);
    const crop = CROP_BY_ID.get(state.selectedSeed);
    if (!crop || p.cropId !== null) return 0;
    if ((state.seeds[crop.id] || 0) <= 0) {
      state.toast = `No ${crop.name} seeds — buy more in the garden panel`;
      state.toastT = 2.5;
      return 0;
    }
    state.seeds[crop.id] -= 1;
    p.cropId = crop.id;
    p.growth = 0;
    p.watered = false;
    p.pest = false;
    return EVENT_PLANT;
  }

  function water(bed, plot, fromX, fromY) {
    const p = plotAt(bed, plot);
    if (!p.cropId || p.watered) return 0;
    if (state.water <= 0) {
      state.toast = 'Tank empty — it refills at dawn';
      state.toastT = 2.5;
      return 0;
    }
    state.water -= 1;
    p.watered = true;
    const target = BEDS[bed].plots[plot];
    state.droplets.push({ x0: fromX, y0: fromY, x1: target.x, y1: target.y - 30, t: 0, dur: 0.55 });
    if (state.upgrades.can) {
      for (const n of neighbours(bed, plot)) {
        if (n.cropId && !n.watered) {
          n.watered = true;
          const nt = BEDS[bed].plots[state.plots.indexOf(n) % 6];
          state.droplets.push({ x0: fromX, y0: fromY, x1: nt.x, y1: nt.y - 30, t: 0.1, dur: 0.55 });
        }
      }
    }
    return EVENT_WATER;
  }

  function harvest(bed, plot) {
    const p = plotAt(bed, plot);
    if (!p.cropId || p.growth < 1) return 0;
    const crop = CROP_BY_ID.get(p.cropId);
    const n = crop.yield;
    state.harvest[p.cropId] = (state.harvest[p.cropId] || 0) + n;
    state.stats.totalHarvest += n;
    const at = BEDS[bed].plots[plot];
    state.pops.push({ x: at.x, y: at.y - 60, text: `+${n} ${crop.name}`, t: 0 });
    p.cropId = null;
    p.growth = 0;
    p.watered = false;
    p.pest = false;
    checkFeats();
    return EVENT_HARVEST;
  }

  function clearPest(bed, plot) {
    const p = plotAt(bed, plot);
    if (!p.pest) return 0;
    p.pest = false;
    state.toast = 'Pest cleared — the crop can grow again';
    state.toastT = 2;
    return EVENT_PEST;
  }

  function clickPlot(bed, plot, fromX, fromY) {
    const p = plotAt(bed, plot);
    if (p.pest) return clearPest(bed, plot);
    if (p.cropId === null) return plant(bed, plot);
    if (p.growth >= 1) return harvest(bed, plot);
    return water(bed, plot, fromX, fromY);
  }

  function buySeeds(cropId, count) {
    const crop = CROP_BY_ID.get(cropId);
    if (!crop) return 0;
    const cost = crop.seedCost * count;
    if (state.coins < cost) {
      state.toast = `Need ${cost} coins for ${count}× ${crop.name} seeds`;
      state.toastT = 2.5;
      return 0;
    }
    state.coins -= cost;
    state.seeds[cropId] = (state.seeds[cropId] || 0) + count;
    return EVENT_BUY;
  }

  function breed(aId, bId) {
    const hybrid = CROPS.find(
      (c) => c.hybrid && ((c.parents[0] === aId && c.parents[1] === bId) || (c.parents[0] === bId && c.parents[1] === aId)),
    );
    if (!hybrid) {
      state.toast = 'Those two do not cross — try another pair';
      state.toastT = 2.5;
      return 0;
    }
    if (state.unlocked.has(hybrid.id)) {
      state.toast = `${hybrid.name} is already in your catalog`;
      state.toastT = 2.5;
      return 0;
    }
    if (!state.unlocked.has(aId) || !state.unlocked.has(bId)) return 0;
    const fee = hybrid.rarity === 'LEGENDARY' ? 100 : 50;
    if ((state.seeds[aId] || 0) < 1 || (state.seeds[bId] || 0) < 1 || state.coins < fee) {
      state.toast = `Breeding needs 1 ${CROP_BY_ID.get(aId).name} seed + 1 ${CROP_BY_ID.get(bId).name} seed + ${fee} coins`;
      state.toastT = 3;
      return 0;
    }
    state.seeds[aId] -= 1;
    state.seeds[bId] -= 1;
    state.coins -= fee;
    state.unlocked.add(hybrid.id);
    state.seeds[hybrid.id] = (state.seeds[hybrid.id] || 0) + 3;
    state.stats.hybrids += 1;
    state.lastBred = hybrid;
    state.toast = `NEW HYBRID: ${hybrid.name} — ${hybrid.rarity}`;
    state.toastT = 4;
    checkFeats();
    rollMarket(false);
    return EVENT_BREED;
  }

  function sellAll() {
    let total = 0;
    let count = 0;
    for (const [id, n] of Object.entries(state.harvest)) {
      if (n <= 0) continue;
      const crop = CROP_BY_ID.get(id);
      total += priceOf(crop) * n;
      count += n;
    }
    if (count === 0) {
      state.toast = 'Nothing to sell — harvest a crop first';
      state.toastT = 2.5;
      return 0;
    }
    state.harvest = {};
    state.coins += total;
    state.stats.totalSold += count;
    state.stats.totalEarned += total;
    if (state.festival) state.stats.festivalSold += count;
    state.stats.bestCoins = Math.max(state.stats.bestCoins, state.coins);
    state.toast = `Sold ${count} crops for ${total} coins`;
    state.toastT = 3;
    checkFeats();
    return EVENT_SELL;
  }

  function buyUpgrade(id) {
    const up = UPGRADES.find((u) => u.id === id);
    if (!up || state.upgrades[id]) return 0;
    if (state.coins < up.cost) {
      state.toast = `Need ${up.cost} coins for ${up.name}`;
      state.toastT = 2.5;
      return 0;
    }
    state.coins -= up.cost;
    state.upgrades[id] = true;
    if (id === 'tank') {
      state.waterMax = 16;
      state.water = Math.min(state.water + 6, 16);
    }
    state.toast = `${up.name} installed`;
    state.toastT = 2.5;
    return EVENT_BUY;
  }

  function endDay() {
    let planted = 0;
    for (const p of state.plots) {
      if (!p.cropId) continue;
      planted += 1;
      if (p.pest) {
        p.watered = false;
        continue; // pests stop growth for the day
      }
      const crop = CROP_BY_ID.get(p.cropId);
      const rained = state.weather === 'RAIN';
      if (p.watered || rained) {
        let rate = 1 / crop.days;
        if (crop.season === season()) rate *= 1.5;
        if (state.soil >= 2) rate *= state.upgrades.soil ? 1.3 : 1.15;
        p.growth = Math.min(1, p.growth + rate);
      }
      p.watered = false;
    }
    // Soil rests or tires depending on how hard the garden worked.
    if (planted > 10 && state.soil > 1) state.soil -= 1;
    else if (planted <= 6 && state.soil < 3) state.soil += 1;
    // Water refills at dawn; rain tops the tank up.
    state.water = Math.min(state.waterMax, state.water + (state.upgrades.tank ? 6 : 4) + (state.weather === 'RAIN' ? 2 : 0));
    // A pest may move in overnight.
    if (planted > 0 && random() < 0.18) {
      const grown = state.plots.filter((p) => p.cropId && !p.pest);
      if (grown.length > 0) grown[Math.floor(random() * grown.length)].pest = true;
    }
    state.day += 1;
    if (state.day > SEASON_DAYS) {
      finishSeason();
      return EVENT_DAY | EVENT_REPORT;
    }
    // Day 21 is the harvest festival; the day after, prices are back to normal.
    state.festival = state.day === FESTIVAL_DAY;
    rollWeather();
    updateForecast();
    rollMarket(false);
    rollOrders();
    state.toast = state.festival
      ? 'HARVEST FESTIVAL — ALL PRICES ×2 TODAY'
      : `DAY ${state.day} — ${state.weather}${state.weather === 'RAIN' ? ', every bed watered free' : ''}`;
    state.toastT = 3;
    return EVENT_DAY;
  }

  function finishSeason() {
    let rarest = null;
    for (const id of state.unlocked) {
      const c = CROP_BY_ID.get(id);
      if (!rarest || rarityRank(c.rarity) > rarityRank(rarest.rarity)) rarest = c;
    }
    state.report = {
      season: season(),
      coins: state.coins,
      totalHarvest: state.stats.totalHarvest,
      totalSold: state.stats.totalSold,
      festivalSold: state.stats.festivalSold,
      rarest: rarest ? rarest.name : '—',
      rarestRarity: rarest ? rarest.rarity : 'COMMON',
      feats: [...state.feats],
    };
    state.screen = 'report';
  }

  function rarityRank(r) {
    return { COMMON: 0, UNCOMMON: 1, RARE: 2, LEGENDARY: 3 }[r] ?? 0;
  }

  function nextSeason() {
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
    state.day = 1;
    state.report = null;
    state.screen = 'garden';
    state.seasonGoalCoins = seasonGoalFor(state.seasonIndex);
    rollWeather();
    updateForecast();
    rollMarket(false);
    rollOrders();
    state.toast = `${season()} begins — new prices, new wanted crop`;
    state.toastT = 3;
  }

  /** Animation clock only: droplets, popups, toast, butterflies. */
  function step(dt) {
    state.time += dt;
    if (state.toastT > 0) state.toastT = Math.max(0, state.toastT - dt);
    for (let i = state.droplets.length - 1; i >= 0; i -= 1) {
      state.droplets[i].t += dt;
      if (state.droplets[i].t >= state.droplets[i].dur) state.droplets.splice(i, 1);
    }
    for (let i = state.pops.length - 1; i >= 0; i -= 1) {
      state.pops[i].t += dt;
      if (state.pops[i].t > 1.2) state.pops.splice(i, 1);
    }
  }

  reset();
  return {
    state, reset, plant, water, harvest, clearPest, clickPlot, buySeeds, breed,
    sellAll, buyUpgrade, endDay, nextSeason, step, season, priceOf, plotAt,
    rollOrders, fillOrder,
    plotTotal: PLOT_TOTAL,
  };
}
