// ROOTBOUND — boot and the one loop. The world advances in fixed 1/60 s
// steps; the renderer paints what is there. Five screens: title, garden,
// catalog (breeding lab), market, season report.
//
// ?seed=N fixes the market and weather rolls. ?shot=garden|catalog|market|
// report (with &seed=N) stages that scene instead of running the loop, paints
// it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, CAN_SPOUT, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_DAY, EVENT_REPORT } from './world.js';
import { CROPS } from './crops.js';
import { ACTION_CONFIRM, createInput } from './input.js';
import { createRenderer, SCREEN_TITLE, SCREEN_GARDEN, SCREEN_CATALOG, SCREEN_MARKET, SCREEN_REPORT } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(img);
    img.src = src;
  });
}

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best total then lasts this visit only.
  }
}

async function boot() {
  const images = {
    garden: await loadImage('./assets/bg-garden.jpg'),
    catalog: await loadImage('./assets/bg-catalog.jpg'),
    market: await loadImage('./assets/bg-market.jpg'),
    report: await loadImage('./assets/bg-report.jpg'),
  };
  const world = createWorld(createRandom(seed));
  const renderer = createRenderer(canvas, images);
  const input = createInput(canvas, renderer.view);
  const ui = {
    screen: SCREEN_TITLE,
    hover: null,
    breedA: null,
    breedB: null,
    best: readBest(),
    topLabel: '',
    topMiddle: '',
  };

  // Debug + playtest handle: the world, the ui and the state, nothing else.
  window.__rb = { world, ui, state: world.state, crops: CROPS.length };

  function setScreen(screen) {
    ui.screen = screen;
    world.state.screen = screen;
    if (screen === SCREEN_CATALOG) {
      ui.topLabel = 'SEED CATALOG';
      ui.topMiddle = 'BREEDING LAB  •  32 VARIETIES';
    } else if (screen === SCREEN_MARKET) {
      ui.topLabel = 'MARKET';
      ui.topMiddle = world.state.festival ? 'HARVEST FESTIVAL — ALL PRICES ×2' : '';
    } else if (screen === SCREEN_REPORT) {
      ui.topLabel = 'SEASON REPORT';
      ui.topMiddle = '';
    }
  }

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    ui.breedA = null;
    ui.breedB = null;
    setScreen(SCREEN_GARDEN);
    announce('Rootbound. Plant a seed, water it, harvest it, sell it.');
  }

  function handleClick(point, buttons) {
    if (!point) return;
    for (let i = buttons.length - 1; i >= 0; i -= 1) {
      const b = buttons[i];
      if (point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h) {
        dispatch(b);
        return;
      }
    }
  }

  function dispatch(b) {
    const s = world.state;
    switch (b.action) {
      case 'start':
        startGame();
        break;
      case 'goto':
        setScreen(b.data);
        break;
      case 'endDay': {
        const events = world.endDay();
        if (events & EVENT_REPORT) setScreen(SCREEN_REPORT);
        if (s.coins > ui.best) {
          ui.best = s.coins;
          saveBest(ui.best);
        }
        announce(`Day ${s.day}. ${s.weather}.`);
        break;
      }
      case 'plot':
        world.clickPlot(b.data.bed, b.data.plot, CAN_SPOUT.x, CAN_SPOUT.y);
        break;
      case 'selectSeed':
        s.selectedSeed = b.data;
        break;
      case 'buySeeds':
        world.buySeeds(b.data.id, b.data.n);
        break;
      case 'catalogCard': {
        const id = b.data;
        if (!ui.breedA) ui.breedA = id;
        else if (!ui.breedB && id !== ui.breedA) ui.breedB = id;
        else {
          ui.breedA = id;
          ui.breedB = null;
        }
        break;
      }
      case 'breed': {
        if (ui.breedA && ui.breedB && ui.breedA !== ui.breedB) {
          const events = world.breed(ui.breedA, ui.breedB);
          if (events) {
            ui.breedA = null;
            ui.breedB = null;
          }
        }
        break;
      }
      case 'sellAll':
        world.sellAll();
        break;
      case 'fillOrder':
        world.fillOrder(b.data);
        break;
      case 'buyUpgrade':
        world.buyUpgrade(b.data);
        break;
      case 'nextSeason':
        world.nextSeason();
        setScreen(SCREEN_GARDEN);
        break;
      default:
        break;
    }
  }

  function runShot(name) {
    stageShot(name, world, ui);
    if (ui.screen === SCREEN_CATALOG) {
      ui.topLabel = 'SEED CATALOG';
      ui.topMiddle = 'BREEDING LAB  •  32 VARIETIES';
    } else if (ui.screen === SCREEN_MARKET) {
      ui.topLabel = 'MARKET';
      ui.topMiddle = world.state.festival ? 'HARVEST FESTIVAL — ALL PRICES ×2' : '';
    } else if (ui.screen === SCREEN_REPORT) {
      ui.topLabel = 'SEASON REPORT';
      ui.topMiddle = '';
    }
    let painted = 0;
    function paint() {
      renderer.draw(world.state, ui);
      painted += 1;
      if (painted < 2) requestAnimationFrame(paint);
      else window.__shotReady = true;
    }
    requestAnimationFrame(paint);
  }

  function runGame() {
    let accumulator = 0;
    let last = performance.now();
    let buttons = [];

    function frame(now) {
      requestAnimationFrame(frame);
      accumulator += Math.min((now - last) / 1000, MAX_FRAME);
      last = now;
      ui.hover = input.hover();
      const actions = input.takeActions();
      const click = input.takeClick();
      const key = input.takeKey();
      if (key === 'garden') setScreen(SCREEN_GARDEN);
      else if (key === 'catalog') setScreen(SCREEN_CATALOG);
      else if (key === 'market') setScreen(SCREEN_MARKET);
      if (actions & ACTION_CONFIRM && ui.screen === SCREEN_TITLE && click) startGame();
      else if (click) handleClick(click, buttons);
      while (accumulator >= STEP) {
        world.step(STEP);
        accumulator -= STEP;
      }
      buttons = renderer.draw(world.state, ui);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) accumulator = 0;
    });

    announce('Rootbound. Click to start.');
    requestAnimationFrame(frame);
  }

  if (shot) runShot(shot);
  else runGame();
}

boot();
