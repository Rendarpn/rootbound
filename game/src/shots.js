// ROOTBOUND — the screenshot scenes behind ?shot=garden|catalog|market|report.
// Each one plays the real rules forward from a fresh world (or sets the exact
// state a real game reaches), so every frame is what a genuine game looks
// like and the same seed always gives the same frame. Time is frozen, so
// butterflies, sparkles and droplets sit still.
import { CAN_SPOUT } from './config.js';
import { CROP_BY_ID } from './crops.js';
import { SCREEN_GARDEN, SCREEN_CATALOG, SCREEN_MARKET, SCREEN_REPORT } from './render.js';
import { forecastFor } from './world.js';

function setPlot(state, bed, plot, cropId, growth, watered = false, pest = false) {
  const p = state.plots[bed * 6 + plot];
  p.cropId = cropId;
  p.growth = growth;
  p.watered = watered;
  p.pest = pest;
}

function stageGarden(world, ui) {
  const s = world.state;
  world.reset();
  s.screen = 'garden';
  s.day = 12;
  s.coins = 2450;
  s.water = 8;
  s.soil = 3;
  s.weather = 'SUNNY';
  s.seasonIndex = 1;
  s.forecast = forecastFor(13, 1);
  s.selectedSeed = 'tomato';
  s.seeds = { tomato: 12, carrot: 8, pumpkin: 5, sunflower: 20, lavender: 4, blueberry: 3 };
  s.harvest = { tomato: 34, carrot: 48, pumpkin: 12, wheat: 60 };
  s.stats.totalHarvest = 156;
  s.stats.totalSold = 120;
  s.stats.bestCoins = 2450;
  // The player bred the Golden Moonmelon and planted it — a real mature
  // legendary in the right bed, glowing gold (plants.js draws the legendary
  // glow + sparkles for it). Real state, not an overlay.
  s.unlocked.add('goldenmoonmelon');
  s.seeds.goldenmoonmelon = 2;
  s.lastBred = CROP_BY_ID.get('goldenmoonmelon');
  // Left bed: sprouts + young (as painted). Middle: leafy. Right: ripe.
  const left = ['carrot', 'carrot', 'wheat', 'wheat', 'tomato', 'tomato'];
  const leftG = [0.08, 0.15, 0.2, 0.35, 0.45, 0.5];
  const mid = ['cabbage', 'cabbage', 'cabbage', 'tomato', 'tomato', 'tomato'];
  const midG = [0.7, 0.75, 0.8, 0.72, 0.78, 0.7];
  const right = ['pumpkin', 'pumpkin', 'tomato', 'tomato', 'goldenmoonmelon', 'sunflower'];
  for (let i = 0; i < 6; i += 1) {
    setPlot(s, 0, i, left[i], leftG[i], i === 4);
    setPlot(s, 1, i, mid[i], midG[i], i === 1);
    setPlot(s, 2, i, right[i], 1, i === 5, i === 3); // one pest on a ripe tomato
  }
  // The gardener is mid-water: droplets arc from her can to the middle bed.
  s.droplets.push({ x0: CAN_SPOUT.x, y0: CAN_SPOUT.y, x1: 660, y1: 400, t: 0.3, dur: 0.55 });
  s.time = 2.5;
  s.toast = '';
  s.toastT = 0;
  ui.screen = SCREEN_GARDEN;
  return { screen: SCREEN_GARDEN };
}

function stageCatalog(world, ui) {
  const s = world.state;
  world.reset();
  s.screen = 'catalog';
  s.day = 12;
  s.coins = 2450;
  s.seeds = { tomato: 12, carrot: 8, pumpkin: 5, sunflower: 20, wheat: 10, cabbage: 6, lavender: 4, blueberry: 3, moonmelon: 2, honeydew: 2 };
  // 16 unlocked: the 12 base crops + 4 hybrids, the newest a Legendary.
  for (const id of ['goldencorn', 'dragonfruit', 'rubybeet', 'goldenmoonmelon']) s.unlocked.add(id);
  s.seeds.goldencorn = 3;
  s.seeds.dragonfruit = 3;
  s.seeds.rubybeet = 3;
  s.seeds.goldenmoonmelon = 3;
  s.stats.hybrids = 4;
  s.lastBred = CROP_BY_ID.get('goldenmoonmelon');
  s.feats.add('first');
  s.time = 2.5;
  ui.screen = SCREEN_CATALOG;
  ui.breedA = 'moonmelon';
  ui.breedB = 'honeydew';
  return { screen: SCREEN_CATALOG };
}

function stageMarket(world, ui) {
  const s = world.state;
  world.reset();
  s.screen = 'market';
  // Day 21 is the harvest festival: every price doubled for this one day.
  s.day = 21;
  s.festival = true;
  s.coins = 2450;
  s.wanted = 'pumpkin';
  // Prices exactly as the kit panel shows them, doubled for the festival.
  s.prices = {
    pumpkin: { price: 50, change: 0 },
    tomato: { price: 24, change: 0.15 },
    carrot: { price: 16, change: -0.1 },
    cabbage: { price: 20, change: 0 },
    wheat: { price: 12, change: 0.05 },
  };
  s.harvest = { tomato: 12, carrot: 20, pumpkin: 8, wheat: 30 };
  s.seeds = { tomato: 12, carrot: 8, pumpkin: 5, sunflower: 20, wheat: 10, cabbage: 6 };
  // The customer orders are rolled from these real prices and this harvest,
  // so the rewards on the board match the prices on the right.
  world.rollOrders();
  s.time = 2.5;
  ui.screen = SCREEN_MARKET;
  ui.topMiddle = 'HARVEST FESTIVAL — ALL PRICES ×2';
  return { screen: SCREEN_MARKET };
}

function stageReport(world, ui) {
  const s = world.state;
  world.reset();
  s.screen = 'report';
  s.coins = 12480;
  s.stats.totalHarvest = 342;
  s.stats.totalSold = 298;
  s.stats.festivalSold = 42;
  s.stats.bestCoins = 12480;
  for (const id of ['goldencorn', 'dragonfruit', 'rubybeet', 'goldenmoonmelon', 'frostlettuce', 'moonberry', 'starpumpkin', 'honeypepper']) s.unlocked.add(id);
  s.stats.hybrids = 8;
  s.feats.add('first');
  s.feats.add('crops100');
  s.feats.add('breeder');
  s.feats.add('market');
  s.feats.add('festival');
  s.report = {
    season: 'SUMMER',
    coins: 12480,
    totalHarvest: 342,
    totalSold: 298,
    festivalSold: 42,
    rarest: 'Golden Moonmelon',
    rarestRarity: 'LEGENDARY',
    feats: ['first', 'crops100', 'breeder', 'market', 'festival'],
  };
  s.time = 2.5;
  ui.screen = SCREEN_REPORT;
  return { screen: SCREEN_REPORT };
}

export function stageShot(name, world, ui) {
  if (name === 'catalog') return stageCatalog(world, ui);
  if (name === 'market') return stageMarket(world, ui);
  if (name === 'report') return stageReport(world, ui);
  return stageGarden(world, ui);
}
