// ROOTBOUND — painterly brush helpers. Everything is painted with soft radial
// gradients, layered translucent blobs and no hard outlines, so code-drawn
// plants sit in the same visual language as the kit paintings instead of
// looking like flat stickers pasted on top.

/** A reusable film-grain tile, drawn at very low alpha to unify the scene. */
export function makeGrainTile(size = 128) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 118 + Math.floor(Math.random() * 40) - 20;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}

export function paintGrain(ctx, tile, w, h, alpha = 0.05) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const pat = ctx.createPattern(tile, 'repeat');
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

export function vignette(ctx, w, h, strength = 0.16) {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.42, w / 2, h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, 'rgba(20,16,8,0)');
  g.addColorStop(1, `rgba(20,16,8,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/** Soft ellipse of colour fading to transparent at the rim. */
export function softDisc(ctx, x, y, rx, ry, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
  g.addColorStop(0, color);
  g.addColorStop(0.65, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Soft contact shadow under a plant or mound. */
export function contactShadow(ctx, x, y, rx, alpha = 0.28) {
  softDisc(ctx, x, y, rx, rx * 0.32, '#1c1408', alpha);
}

/**
 * One painterly leaf: a teardrop built from two quadratic curves, filled with
 * a light-to-dark gradient along its length, plus a soft darker underside.
 * angle in radians, 0 = pointing right.
 */
export function leaf(ctx, x, y, angle, len, wid, light, dark) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const g = ctx.createLinearGradient(0, 0, len, 0);
  g.addColorStop(0, dark);
  g.addColorStop(0.55, light);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.35, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.35, wid, 0, 0);
  ctx.fill();
  // Centre vein, faint.
  ctx.strokeStyle = 'rgba(20,40,20,0.25)';
  ctx.lineWidth = Math.max(1, wid * 0.08);
  ctx.beginPath();
  ctx.moveTo(len * 0.08, 0);
  ctx.quadraticCurveTo(len * 0.5, wid * 0.06, len * 0.96, 0);
  ctx.stroke();
  ctx.restore();
}

/** A rosette of leaves around (x, y); count and size scale with growth. */
export function leafRosette(ctx, x, y, size, count, light, dark, spread = Math.PI * 2, tilt = -Math.PI / 2) {
  for (let i = 0; i < count; i += 1) {
    const a = tilt + (spread * i) / Math.max(1, count - 1) - spread / 2 + (i % 2 === 0 ? 0.12 : -0.12);
    const len = size * (0.85 + (i % 3) * 0.12);
    leaf(ctx, x, y, a, len, size * 0.34, light, dark);
  }
}

/**
 * A soil mound: layered warm-brown blobs, only a little darker than the
 * painted bed sand, with soft edges so it melts into the painted bed instead
 * of reading as a flat disc. Speckles of lighter earth on top.
 */
export function soilMound(ctx, x, y, rx, ry, wet) {
  contactShadow(ctx, x, y + ry * 0.55, rx * 1.05, 0.22);
  softDisc(ctx, x, y, rx, ry, '#b99a68', 0.7);
  softDisc(ctx, x - rx * 0.25, y - ry * 0.2, rx * 0.62, ry * 0.6, '#c8ab7a', 0.6);
  softDisc(ctx, x + rx * 0.2, y + ry * 0.15, rx * 0.55, ry * 0.5, '#8a6a45', 0.45);
  if (wet) softDisc(ctx, x, y + ry * 0.1, rx * 0.7, ry * 0.55, '#5a3d22', 0.4);
  // Speckles of lighter earth.
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = '#d8bd8a';
  for (let i = 0; i < 7; i += 1) {
    const sx = x + Math.sin(i * 2.7) * rx * 0.7;
    const sy = y + Math.cos(i * 1.9) * ry * 0.55;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 2.5, 1.6, i, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Warm glow (gold for rare crops, soft white for water sparkle). */
export function glow(ctx, x, y, r, color, alpha = 0.5) {
  softDisc(ctx, x, y, r, r, color, alpha);
}

/** Four-point sparkle, for rare / legendary plants. */
export function sparkle(ctx, x, y, r, alpha = 0.9) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff6c8';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

/** A small painterly butterfly, wings flapping with time. */
export function butterfly(ctx, x, y, t, color, size = 9) {
  const flap = Math.sin(t * 9 + x) * 0.55;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.scale(s, 1);
    ctx.rotate(flap * 0.5);
    ctx.beginPath();
    ctx.ellipse(size * 0.55, -size * 0.3, size * 0.6, size * 0.42, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.42, size * 0.45, size * 0.3, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#2c2418';
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.12, size * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
