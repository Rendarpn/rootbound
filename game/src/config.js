// ROOTBOUND — every tuning number, colour and layout constant in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size. Painterly palette taken
// from the kit paintings: deep garden green, warm cream, harvest gold.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds. */
export const STEP = 1 / 60;

export const SEASONS = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'];
export const SEASON_DAYS = 28;
/** The harvest festival falls on day 21 of every season: every price doubles for that one day. */
export const FESTIVAL_DAY = 21;
export const WEATHERS = ['SUNNY', 'CLOUDY', 'RAIN'];

export const PALETTE = {
  backdrop: '#0e1a13',
  topbar: '#14261d',
  topbarLine: '#c9a227',
  panel: '#16281f', // SOLID panels — never translucent, text must stay sharp at 256px
  panelEdge: '#c9a227',
  panelInner: '#0f1d15',
  cream: '#f5f1e6',
  creamDim: '#d8d2bd',
  gold: '#f2c94c',
  goldDeep: '#c9a227',
  goldDark: '#8a6d1f',
  text: '#f5f1e6',
  muted: '#a8b5a0',
  green: '#7fb069',
  red: '#e5534b',
  soil: '#6b4a2f',
  soilDark: '#4a3220',
  soilLight: '#8a6a45',
  leaf: '#3e7a44',
  leafDark: '#2c5a33',
  leafLight: '#6fae5e',
  button: '#f2c94c',
  buttonText: '#241a05',
  danger: '#e5534b',
};

export const FONT = '"DejaVu Sans", "Arial Black", sans-serif';
export const FONT_DISPLAY = '"DejaVu Sans", sans-serif';

/** Where the best coin total is kept between visits (this browser only). */
export const BEST_KEY = 'rootbound.bestCoins';

// ---- layout: top bar / bottom bar (garden scene) ----
export const TOPBAR = { height: 64 };
export const BOTTOMBAR = { top: 596, height: 124 }; // 10px taller so SEEDS / HARVEST fit 4 rows + the season strip

// ---- garden beds: plot centres in logical pixels, matched to the painted beds ----
// Bed 0 = left bed (painted sprouts), bed 1 = middle bed (painted leafy), bed 2 = right bed
// (painted tomato + pumpkin). 6 plots per bed, 2 columns x 3 rows, perspective spread.
export const BEDS = [
  {
    name: 'BED A',
    plots: [
      { x: 150, y: 332 }, { x: 332, y: 332 },
      { x: 128, y: 432 }, { x: 352, y: 432 },
      { x: 104, y: 542 }, { x: 374, y: 542 },
    ],
  },
  {
    name: 'BED B',
    plots: [
      { x: 592, y: 332 }, { x: 702, y: 332 },
      { x: 580, y: 432 }, { x: 722, y: 432 },
      { x: 564, y: 542 }, { x: 740, y: 542 },
    ],
  },
  {
    name: 'BED C',
    plots: [
      { x: 882, y: 322 }, { x: 1012, y: 322 },
      { x: 862, y: 428 }, { x: 1042, y: 428 },
      { x: 838, y: 548 }, { x: 1072, y: 548 },
    ],
  },
];

// The painted gardener's watering-can spout, where droplets arc from.
export const CAN_SPOUT = { x: 566, y: 238 };

// Rarity colours (also the catalog card edge colours).
export const RARITY = {
  COMMON: { label: 'COMMON', color: '#cfd6c9' },
  UNCOMMON: { label: 'UNCOMMON', color: '#7fd08a' },
  RARE: { label: 'RARE', color: '#6db7ff' },
  LEGENDARY: { label: 'LEGENDARY', color: '#f2c94c' },
};
