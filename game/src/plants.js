// ROOTBOUND — plants, painted in code. Every variety grows through 4 visible
// stages (sprout → young → growing → mature fruit) from its own leaf colours,
// fruit shape and fruit colours in crops.js, so a Tomato never looks like a
// Pumpkin at any stage. Soft gradients only — no hard outlines.

import { leaf, leafRosette, softDisc, sparkle } from './paint.js';

/** Mix a hex colour toward white by f (0..1) — sprouts read brighter than mature leaves. */
function brighten(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) + (255 - ((n >> 16) & 255)) * f);
  const g = Math.round(((n >> 8) & 255) + (255 - ((n >> 8) & 255)) * f);
  const b = Math.round((n & 255) + (255 - (n & 255)) * f);
  return `rgb(${r},${g},${b})`;
}

/** One fruit of `shape` at (x, y) with radius r, painterly shaded. */
export function drawFruit(ctx, shape, x, y, r, colors, hi) {
  ctx.save();
  const [c1, c2] = colors;
  if (shape === 'round' || shape === 'beet') {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, hi);
    g.addColorStop(0.45, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    softDisc(ctx, x - r * 0.35, y - r * 0.4, r * 0.28, r * 0.2, '#ffffff', 0.5);
    // Stem + tiny leaf cap.
    ctx.strokeStyle = '#2f5c2a';
    ctx.lineWidth = Math.max(1.5, r * 0.14);
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.8);
    ctx.quadraticCurveTo(x + r * 0.2, y - r * 1.25, x + r * 0.35, y - r * 1.3);
    ctx.stroke();
  } else if (shape === 'pumpkin') {
    for (let i = -1; i <= 1; i += 1) {
      const g = ctx.createRadialGradient(x + i * r * 0.3 - r * 0.2, y - r * 0.3, r * 0.1, x + i * r * 0.3, y, r * 0.85);
      g.addColorStop(0, hi);
      g.addColorStop(0.5, c1);
      g.addColorStop(1, c2);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x + i * r * 0.32, y, r * 0.62, r * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#5a3a14';
    ctx.lineWidth = Math.max(2, r * 0.16);
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.75);
    ctx.quadraticCurveTo(x + r * 0.15, y - r * 1.2, x + r * 0.3, y - r * 1.25);
    ctx.stroke();
  } else if (shape === 'pepper') {
    const g = ctx.createLinearGradient(x - r, y, x + r, y);
    g.addColorStop(0, c2);
    g.addColorStop(0.5, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.9, y - r * 0.4, x + r * 0.55, y + r * 0.7);
    ctx.quadraticCurveTo(x + r * 0.2, y + r * 1.05, x, y + r * 0.95);
    ctx.quadraticCurveTo(x - r * 0.2, y + r * 1.05, x - r * 0.55, y + r * 0.7);
    ctx.quadraticCurveTo(x - r * 0.9, y - r * 0.4, x, y - r);
    ctx.fill();
    softDisc(ctx, x - r * 0.3, y - r * 0.35, r * 0.3, r * 0.5, '#ffffff', 0.35);
  } else if (shape === 'wheat') {
    for (let i = -1; i <= 1; i += 1) {
      const bx = x + i * r * 0.5;
      ctx.strokeStyle = '#b8903a';
      ctx.lineWidth = Math.max(1.5, r * 0.12);
      ctx.beginPath();
      ctx.moveTo(bx, y + r);
      ctx.quadraticCurveTo(bx + i * 2, y, bx + i * r * 0.25, y - r * 1.6);
      ctx.stroke();
      const g = ctx.createLinearGradient(bx, y - r * 1.6, bx, y);
      g.addColorStop(0, hi);
      g.addColorStop(1, c2);
      ctx.fillStyle = g;
      for (let k = 0; k < 4; k += 1) {
        const gy = y - r * 1.5 + k * r * 0.42;
        ctx.beginPath();
        ctx.ellipse(bx + i * r * 0.12, gy, r * 0.22, r * 0.3, i * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (shape === 'sunflower') {
    ctx.fillStyle = c1;
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(r * 1.05, 0, r * 0.75, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.1, x, y, r * 0.95);
    g.addColorStop(0, '#a8763a');
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.9, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === 'cabbage') {
    for (let i = 0; i < 3; i += 1) {
      const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3 - i * 2, r * 0.1, x, y - i * 3, r);
      g.addColorStop(0, hi);
      g.addColorStop(0.55, c1);
      g.addColorStop(1, c2);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y - i * 3, r * (1 - i * 0.16), r * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (shape === 'spike') {
    ctx.strokeStyle = '#3f5c3c';
    ctx.lineWidth = Math.max(1.5, r * 0.12);
    ctx.beginPath();
    ctx.moveTo(x, y + r);
    ctx.lineTo(x, y - r * 1.7);
    ctx.stroke();
    for (let k = 0; k < 5; k += 1) {
      const by = y - r * 1.55 + k * r * 0.32;
      const g = ctx.createRadialGradient(x - 1, by - 1, 0.5, x, by, r * 0.34);
      g.addColorStop(0, hi);
      g.addColorStop(1, c2);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, by, r * 0.3, r * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (shape === 'root') {
    // Carrot shoulder peeking out of the soil + green tops.
    const g = ctx.createLinearGradient(x - r * 0.5, y, x + r * 0.5, y);
    g.addColorStop(0, c2);
    g.addColorStop(0.5, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.55, y - r * 0.2);
    ctx.quadraticCurveTo(x, y + r * 1.3, x + r * 0.55, y - r * 0.2);
    ctx.quadraticCurveTo(x, y - r * 0.6, x - r * 0.55, y - r * 0.2);
    ctx.fill();
    softDisc(ctx, x - r * 0.2, y - r * 0.1, r * 0.25, r * 0.18, '#ffffff', 0.4);
  } else if (shape === 'melon') {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r * 1.05);
    g.addColorStop(0, hi);
    g.addColorStop(0.5, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.05, r * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = Math.max(1, r * 0.09);
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.ellipse(x + i * r * 0.35, y, r * 0.28, r * 0.7, 0, -1.1, 1.1);
      ctx.stroke();
    }
  } else if (shape === 'star') {
    ctx.fillStyle = c1;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rr = i % 2 === 0 ? r : r * 0.45;
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    softDisc(ctx, x - r * 0.25, y - r * 0.3, r * 0.3, r * 0.22, '#ffffff', 0.5);
  }
  ctx.restore();
}

function stageOf(growth) {
  if (growth >= 1) return 3;
  if (growth >= 0.66) return 2;
  if (growth >= 0.33) return 1;
  return 0;
}

/**
 * Paint one plant at (x, y) — y is the soil line. `t` is the animation clock
 * (fixed in screenshot mode, so shots are deterministic).
 */
export function drawPlant(ctx, crop, growth, x, y, t, opts = {}) {
  const stage = stageOf(growth);
  const [leafLight, leafDark] = crop.leaf;
  const sway = Math.sin(t * 1.1 + x * 0.05) * 0.03;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  if (opts.scale) ctx.scale(opts.scale, opts.scale);

  if (stage === 0) {
    // Sprout: four bright leaves + a pale glow patch, big enough to read at
    // judge size (v2: two small leaves vanished against the painted bed).
    const brightLight = brighten(leafLight, 0.45);
    const brightDark = brighten(leafDark, 0.3);
    softDisc(ctx, 0, -2, 20, 9, brightLight, 0.3);
    leaf(ctx, 0, -4, -Math.PI / 2 - 0.55, 26, 10, brightLight, brightDark);
    leaf(ctx, 0, -4, -Math.PI / 2 + 0.55, 26, 10, brightLight, brightDark);
    leaf(ctx, 0, -4, -Math.PI / 2 - 1.15, 20, 8, brightLight, brightDark);
    leaf(ctx, 0, -4, -Math.PI / 2 + 1.15, 20, 8, brightLight, brightDark);
    ctx.strokeStyle = brightDark;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -8);
    ctx.stroke();
  } else if (stage === 1) {
    leafRosette(ctx, 0, -6, 28, 5, leafLight, leafDark);
    ctx.strokeStyle = leafDark;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -8);
    ctx.stroke();
  } else if (stage === 2) {
    leafRosette(ctx, 0, -10, 32, 7, leafLight, leafDark);
    ctx.strokeStyle = leafDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -14);
    ctx.stroke();
  } else {
    // Mature: full leaves + fruit.
    const tall = crop.fruit === 'wheat' || crop.fruit === 'sunflower' || crop.fruit === 'spike';
    leafRosette(ctx, 0, -12, tall ? 26 : 40, 8, leafLight, leafDark);
    const fruits = crop.fruit === 'pumpkin' || crop.fruit === 'melon' ? 2 : crop.fruit === 'cabbage' ? 1 : 3;
    for (let i = 0; i < fruits; i += 1) {
      const fx = (i - (fruits - 1) / 2) * 34 + Math.sin(i * 2.1) * 6;
      const fy = tall ? -62 - (i % 2) * 12 : -44 - (i % 2) * 14;
      const fr = crop.fruit === 'pumpkin' || crop.fruit === 'melon' ? 24 : crop.fruit === 'cabbage' ? 26 : 16;
      if (crop.fruit === 'wheat' || crop.fruit === 'sunflower' || crop.fruit === 'spike') {
        drawFruit(ctx, crop.fruit, fx * 0.5, -38, 16, crop.fruitColors, crop.fruitHi);
      } else if (crop.fruit === 'root') {
        drawFruit(ctx, 'root', fx, -10, 16, crop.fruitColors, crop.fruitHi);
      } else {
        drawFruit(ctx, crop.fruit, fx, fy, fr, crop.fruitColors, crop.fruitHi);
      }
    }
    if (crop.rarity === 'RARE' || crop.rarity === 'LEGENDARY') {
      const pulse = 0.6 + Math.sin(t * 2.4 + x) * 0.3;
      sparkle(ctx, 18, -52, 7, pulse);
      sparkle(ctx, -20, -44, 5, pulse * 0.8);
      if (crop.rarity === 'LEGENDARY') {
        softDisc(ctx, 0, -30, 58, 50, '#f2c94c', 0.2 + pulse * 0.08);
        sparkle(ctx, -2, -64, 6, pulse);
      }
    }
  }

  // Watered sheen: a few pale blue glints on the leaves.
  if (opts.watered && stage > 0) {
    softDisc(ctx, -8, -18, 3.5, 2.5, '#bfe0ff', 0.85);
    softDisc(ctx, 9, -26, 3, 2.2, '#bfe0ff', 0.85);
  }

  // Pest: a small dark beetle clamped on a leaf.
  if (opts.pest) {
    ctx.save();
    ctx.translate(10, -22);
    ctx.rotate(0.4);
    ctx.fillStyle = '#241a20';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a2a3a';
    ctx.beginPath();
    ctx.ellipse(-2, -2, 3, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241a20';
    ctx.lineWidth = 1.4;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 3, 3);
      ctx.lineTo(i * 5, 8);
      ctx.stroke();
    }
    ctx.restore();
    // "!" bubble so the player knows it needs a click.
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.arc(16, -44, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241a05';
    ctx.font = '900 13px "DejaVu Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 16, -43);
  }
  ctx.restore();
}

/** Small fruit icon for panels and catalog cards. */
export function drawCropIcon(ctx, crop, x, y, r) {
  if (crop.fruit === 'wheat' || crop.fruit === 'spike' || crop.fruit === 'sunflower') {
    drawFruit(ctx, crop.fruit, x, y + r * 0.4, r * 0.8, crop.fruitColors, crop.fruitHi);
  } else {
    drawFruit(ctx, crop.fruit, x, y, r, crop.fruitColors, crop.fruitHi);
  }
}
