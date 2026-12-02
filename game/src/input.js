// ROOTBOUND — pointer + keyboard input. Pointer positions are converted to
// logical 1280x720 coordinates through the renderer's view; clicks are queued
// one-shot so a press between frames is never lost or counted twice.
import { FIELD } from './config.js';

export const ACTION_CONFIRM = 1;

const CONFIRM = new Set(['Space', 'Enter']);
const TO_GARDEN = new Set(['Escape', 'Digit1']);
const TO_CATALOG = new Set(['Digit2']);
const TO_MARKET = new Set(['Digit3']);

export function createInput(canvas, view) {
  let actions = 0;
  let click = null;
  let hover = null;
  let key = null;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    return { x: (x - view.x) / view.scale, y: (y - view.y) / view.scale };
  }

  canvas.addEventListener('pointerdown', (event) => {
    click = toLogical(event);
    actions |= ACTION_CONFIRM;
  });
  canvas.addEventListener('pointermove', (event) => {
    hover = toLogical(event);
  });
  canvas.addEventListener('pointerleave', () => {
    hover = null;
  });

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (TO_GARDEN.has(event.code)) key = 'garden';
    else if (TO_CATALOG.has(event.code)) key = 'catalog';
    else if (TO_MARKET.has(event.code)) key = 'market';
    else return;
    event.preventDefault();
  });

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeClick() {
      const c = click;
      click = null;
      return c;
    },
    takeKey() {
      const k = key;
      key = null;
      return k;
    },
    hover() {
      return hover;
    },
  };
}
