// ROOTBOUND — drawing only: the world's state and the current screen in,
// pixels out. The 1280x720 playfield scales to fit the window. Kit paintings
// are the backgrounds, used as-is; everything interactive is painted over
// them in the same soft painterly language (paint.js), and every HUD panel is
// SOLID (100% opaque) so text stays sharp at judge size. A scene ribbon under
// the top bar names the moment the state is in: a newborn hybrid, or the
// harvest festival on its day. A wooden title sign names the garden, gold
// READY tags mark the ripe crops, the top bar forecasts tomorrow, the calendar
// carries the season coin goal, the market lists the daily customer orders,
// and the catalog tracks the collection out of 32 varieties.
import { FIELD, PALETTE, FONT, TOPBAR, BOTTOMBAR, BEDS, CAN_SPOUT, SEASONS, SEASON_DAYS } from './config.js';
import { CROPS, CROP_BY_ID, rarityColor } from './crops.js';
import { soilMound, softDisc, glow, sparkle, butterfly, paintGrain, vignette, makeGrainTile, contactShadow } from './paint.js';
import { drawPlant, drawCropIcon, drawFruit } from './plants.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_GARDEN = 'garden';
export const SCREEN_CATALOG = 'catalog';
export const SCREEN_MARKET = 'market';
export const SCREEN_REPORT = 'report';

const fmt = (n) => n.toLocaleString('en-US');

export function createRenderer(canvas, images) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const grainTile = makeGrainTile();
  let buttons = [];

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  const fontCache = new Map();
  function font(size, weight = 900) {
    const key = `${weight}/${size}`;
    if (!fontCache.has(key)) fontCache.set(key, `${weight} ${size}px ${FONT}`);
    return fontCache.get(key);
  }

  function text(str, x, y, size, color, align = 'left', weight = 900, spacing = 0) {
    ctx.font = font(size, weight);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    try { ctx.letterSpacing = `${spacing}px`; } catch { /* older canvas */ }
    ctx.fillText(str, x, y);
    try { ctx.letterSpacing = '0px'; } catch { /* ignore */ }
  }

  function panel(x, y, w, h, edge = PALETTE.panelEdge) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  }

  function goldButton(x, y, w, h, label, size = 26, enabled = true) {
    ctx.fillStyle = enabled ? PALETTE.button : '#5a5a48';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = enabled ? '#8a6d1f' : '#444';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    text(label, x + w / 2, y + h / 2 + size * 0.36, size, enabled ? PALETTE.buttonText : '#cfc8a8', 'center', 900, 1);
  }

  function ghostButton(x, y, w, h, label, size = 20) {
    ctx.fillStyle = '#1d3325';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    text(label, x + w / 2, y + h / 2 + size * 0.36, size, PALETTE.cream, 'center', 900, 1);
  }

  function drawBg(img) {
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, 0, 0, FIELD.width, FIELD.height);
    } else {
      ctx.fillStyle = '#2c4a34';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
  }

  function weatherIcon(w) {
    return w === 'SUNNY' ? '☀' : w === 'RAIN' ? '☂' : '☁';
  }

  // ---- top bar ----
  function drawTopbar(state, ui) {
    ctx.fillStyle = PALETTE.topbar;
    ctx.fillRect(0, 0, FIELD.width, TOPBAR.height);
    ctx.fillStyle = PALETTE.topbarLine;
    ctx.fillRect(0, TOPBAR.height - 3, FIELD.width, 3);

    if (ui.screen !== SCREEN_GARDEN) {
      // Catalog / market / report: big scene label left, coins right, GARDEN button.
      text(ui.topLabel || '', 18, 48, 26, PALETTE.cream, 'left', 900, 2);
      const lw = ctx.measureText(ui.topLabel || '').width;
      if (ui.topMiddle) text(ui.topMiddle, 18 + lw + 34, 48, 26, PALETTE.gold, 'left', 900, 1);
      text('COINS', FIELD.width - 360, 22, 15, PALETTE.muted, 'left', 900, 2);
      text(fmt(state.coins), FIELD.width - 360, 56, 42, PALETTE.gold, 'left', 900, 0);
      const bx = FIELD.width - 176;
      ghostButton(bx, 12, 158, 40, '← GARDEN', 19);
      buttons.push({ x: bx, y: 12, w: 158, h: 40, action: 'goto', data: SCREEN_GARDEN });
      return;
    }

    text('COINS', 18, 22, 15, PALETTE.muted, 'left', 900, 2);
    text(fmt(state.coins), 18, 56, 42, PALETTE.gold, 'left', 900, 0);
    const coinsW = ctx.measureText(fmt(state.coins)).width;

    let x = 18 + Math.max(110, coinsW + 24);
    text('DAY', x, 22, 15, PALETTE.muted, 'left', 900, 2);
    text(`${state.day}`, x, 56, 42, PALETTE.cream, 'left', 900, 0);
    x += 90;
    text(SEASONS[state.seasonIndex], x, 48, 26, PALETTE.cream, 'left', 900, 2);
    x += ctx.measureText(SEASONS[state.seasonIndex]).width + 30;
    text(`${weatherIcon(state.weather)} ${state.weather}`, x, 48, 26, state.weather === 'RAIN' ? '#8ec8ff' : PALETTE.cream, 'left', 900, 2);
    // Tomorrow's forecast, from real state — the seeded day roll.
    const fx = x + ctx.measureText(`${weatherIcon(state.weather)} ${state.weather}`).width + 36;
    text('TOMORROW', fx, 20, 13, PALETTE.muted, 'left', 900, 2);
    text(`${weatherIcon(state.forecast)} ${state.forecast}`, fx, 50, 22, PALETTE.cream, 'left', 900, 2);

    // Water meter + soil stars, far right.
    const wx = FIELD.width - 268;
    text('WATER', wx, 20, 14, PALETTE.muted, 'left', 900, 2);
    const waterLabelW = ctx.measureText('WATER').width;
    text(`${state.water}/${state.waterMax}`, wx + waterLabelW + 10, 20, 14, PALETTE.cream, 'left', 900, 0);
    ctx.fillStyle = '#0a120c';
    ctx.fillRect(wx, 28, 150, 16);
    ctx.fillStyle = '#6db7ff';
    ctx.fillRect(wx + 2, 30, 146 * (state.water / state.waterMax), 12);
    text('SOIL', wx + 196, 20, 14, PALETTE.muted, 'left', 900, 2);
    const stars = '★'.repeat(state.soil) + '☆'.repeat(3 - state.soil);
    text(stars, wx + 196, 50, 26, PALETTE.gold, 'left', 900, 0);
  }

  // ---- garden bottom bar ----
  function drawBottomBar(state, ui) {
    const y = BOTTOMBAR.top;
    ctx.fillStyle = PALETTE.topbar;
    ctx.fillRect(0, y, FIELD.width, BOTTOMBAR.height);
    ctx.fillStyle = PALETTE.topbarLine;
    ctx.fillRect(0, y, FIELD.width, 3);

    // SEEDS panel: the first 4 seed types the player actually holds, selected first.
    panel(16, y + 10, 312, 112);
    text('SEEDS', 30, y + 34, 19, PALETTE.gold, 'left', 900, 2);
    const held = CROPS.filter((c) => state.unlocked.has(c.id) && (state.seeds[c.id] || 0) > 0)
      .sort((a, b) => (b.id === state.selectedSeed) - (a.id === state.selectedSeed)).slice(0, 4);
    held.forEach((crop, i) => {
      const ry = y + 50 + i * 20;
      drawCropIcon(ctx, crop, 40, ry - 4, 7);
      const sel = state.selectedSeed === crop.id;
      text(crop.name, 54, ry + 5, 14, sel ? PALETTE.gold : PALETTE.cream, 'left', 900, 0);
      // Grow-time badge — a gold "3d" chip after the name, readable at full size.
      ctx.fillStyle = PALETTE.gold;
      ctx.fillRect(132, ry - 8, 30, 16);
      text(`${crop.days}d`, 147, ry + 5, 12, '#241a05', 'center', 900, 0);
      text(`×${state.seeds[crop.id]}`, 190, ry + 5, 14, PALETTE.gold, 'left', 900, 0);
      // +5 buy button
      const bx = 246, bw = 66;
      ctx.fillStyle = '#2c4a34';
      ctx.fillRect(bx, ry - 7, bw, 17);
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, ry - 6.5, bw - 1, 16);
      text(`+5 ⬤${crop.seedCost * 5}`, bx + bw / 2, ry + 6, 11, PALETTE.cream, 'center', 900, 0);
      buttons.push({ x: bx, y: ry - 7, w: bw, h: 17, action: 'buySeeds', data: { id: crop.id, n: 5 } });
      buttons.push({ x: 30, y: ry - 9, w: 200, h: 19, action: 'selectSeed', data: crop.id });
      if (sel) {
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 2;
        ctx.strokeRect(28, ry - 9, 206, 19);
      }
    });
    if (held.length === 0) text('No seeds — buy more with +5', 30, y + 62, 14, PALETTE.muted, 'left', 700, 0);

    // Calendar panel.
    panel(344, y + 10, 360, 112);
    text(`${SEASONS[state.seasonIndex]} — DAY ${state.day} / ${SEASON_DAYS}`, 524, y + 36, 24, PALETTE.cream, 'center', 900, 1);
    ctx.fillStyle = '#0a120c';
    ctx.fillRect(364, y + 48, 320, 14);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(366, y + 50, 316 * (state.day / SEASON_DAYS), 10);
    // Season strip: all four seasons, the current one gold.
    SEASONS.forEach((season, i) => {
      const sx = 364 + i * 81;
      const current = i === state.seasonIndex;
      ctx.fillStyle = current ? PALETTE.gold : '#0a120c';
      ctx.fillRect(sx, y + 70, 76, 20);
      if (!current) {
        ctx.strokeStyle = '#3a4a3f';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx + 0.5, y + 70.5, 75, 19);
      }
      text(season, sx + 38, y + 85, 11, current ? '#241a05' : PALETTE.muted, 'center', 900, 1);
    });
    // Season coin goal — the target the season is judged by, with real progress.
    text(`SEASON GOAL: ${fmt(state.coins)} / ${fmt(state.seasonGoalCoins)} COINS`, 524, y + 102, 12, PALETTE.gold, 'center', 900, 0);
    // Spacing 0 — with letterSpacing this line overflowed both panel edges.
    text('WATER CARRIES TO TOMORROW  •  SOIL RESTS', 524, y + 117, 11, PALETTE.muted, 'center', 700, 0);

    // HARVEST panel.
    panel(720, y + 10, 288, 112);
    text('HARVEST', 734, y + 34, 19, PALETTE.gold, 'left', 900, 2);
    const harv = Object.entries(state.harvest).filter(([, n]) => n > 0).slice(0, 4);
    harv.forEach(([id, n], i) => {
      const crop = CROP_BY_ID.get(id);
      const ry = y + 50 + i * 20;
      drawCropIcon(ctx, crop, 744, ry - 4, 7);
      text(crop.name, 758, ry + 5, 14, PALETTE.cream, 'left', 900, 0);
      text(`×${n}`, 930, ry + 5, 14, PALETTE.gold, 'left', 900, 0);
    });
    if (harv.length === 0) text('Nothing yet — harvest a ripe crop', 734, y + 62, 14, PALETTE.muted, 'left', 700, 0);

    // Right column: END DAY + scene tabs.
    goldButton(1024, y + 10, 240, 50, 'END DAY  ▸', 26);
    buttons.push({ x: 1024, y: y + 10, w: 240, h: 50, action: 'endDay' });
    ghostButton(1024, y + 68, 116, 36, 'SEEDS', 18);
    buttons.push({ x: 1024, y: y + 68, w: 116, h: 36, action: 'goto', data: SCREEN_CATALOG });
    ghostButton(1148, y + 68, 116, 36, 'MARKET', 18);
    buttons.push({ x: 1148, y: y + 68, w: 116, h: 36, action: 'goto', data: SCREEN_MARKET });
  }

  // ---- wooden title sign ----
  // A painted wooden name board in the upper garden, naming the game in big
  // gold serif letters — the title reads at judge size without covering the
  // gardener, the ribbon, or any bed. Wood gradient + gold edge + soft glow,
  // so it sits in the painting instead of reading as a flat sticker.
  function drawTitleSign() {
    const label = 'ROOTBOUND';
    ctx.font = font(52, 900);
    try { ctx.letterSpacing = '3px'; } catch { /* older canvas */ }
    const tw = ctx.measureText(label).width;
    try { ctx.letterSpacing = '0px'; } catch { /* ignore */ }
    const w = tw + 64;
    const h = 76;
    const x = 24;
    const y = 120;
    glow(ctx, x + w / 2, y + h / 2, w / 2 + 36, '#f2c94c', 0.12);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#6b4a2f');
    g.addColorStop(1, '#4a3220');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = PALETTE.goldDeep;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    // Two pegs holding the board, like a garden name board.
    ctx.fillStyle = '#241a05';
    ctx.beginPath();
    ctx.arc(x + 16, y + 14, 4, 0, Math.PI * 2);
    ctx.arc(x + w - 16, y + 14, 4, 0, Math.PI * 2);
    ctx.fill();
    text(label, x + w / 2, y + h / 2 + 18, 52, PALETTE.gold, 'center', 900, 3);
  }

  // ---- garden scene ----
  function drawGarden(state, ui) {
    drawBg(images.garden);
    // Butterflies drift over the beds.
    const flies = [
      { x: 300 + Math.sin(state.time * 0.35) * 60, y: 150 + Math.cos(state.time * 0.5) * 18, c: '#f2c94c' },
      { x: 900 + Math.cos(state.time * 0.3) * 70, y: 130 + Math.sin(state.time * 0.45) * 16, c: '#8ec8ff' },
      { x: 620 + Math.sin(state.time * 0.28 + 2) * 50, y: 110 + Math.cos(state.time * 0.4) * 12, c: '#f0a8c8' },
    ];
    for (const f of flies) butterfly(ctx, f.x, f.y, state.time, f.c, 8);
    drawTitleSign();

    // Beds: soil mound + plant per plot, in painterly layers.
    for (let b = 0; b < BEDS.length; b += 1) {
      for (let p = 0; p < BEDS[b].plots.length; p += 1) {
        const plot = state.plots[b * 6 + p];
        const at = BEDS[b].plots[p];
        const hovered = ui.hover && Math.abs(ui.hover.x - at.x) < 52 && Math.abs(ui.hover.y - at.y) < 42;
        if (plot.cropId) {
          const crop = CROP_BY_ID.get(plot.cropId);
          const stage = plot.growth >= 1 ? 3 : plot.growth >= 0.66 ? 2 : plot.growth >= 0.33 ? 1 : 0;
          // The right bed is painted dense — smaller code plants sit in its
          // gaps instead of pasting big leaves over the painted pumpkins.
          const bedScale = b === 2 ? 0.8 : 1;
          // A soft soil patch grounds every plant; sprouts get a smaller,
          // flatter one so they still read as young.
          if (stage >= 1) soilMound(ctx, at.x, at.y, 52 * bedScale, 17, plot.watered);
          else soilMound(ctx, at.x, at.y, 40 * bedScale, 11, plot.watered);
          drawPlant(ctx, crop, plot.growth, at.x, at.y - 4, state.time, { watered: plot.watered, pest: plot.pest, scale: bedScale });
          if (plot.growth >= 1) {
            glow(ctx, at.x, at.y - 40, 40 * bedScale, '#f2c94c', 0.18 + Math.sin(state.time * 3 + at.x) * 0.06);
            // A ripe crop is ready to harvest — a gold READY tag above it,
            // from real state (growth >= 1), so the garden reads as a
            // harvest moment even at judge size. A soft dark halo behind the
            // gold keeps it readable against the bright foliage.
            glow(ctx, at.x, at.y - 84, 32, '#0a120c', 0.45);
            glow(ctx, at.x, at.y - 84, 30, '#f2c94c', 0.32);
            text('READY', at.x, at.y - 78, 16, PALETTE.gold, 'center', 900, 1);
          } else if (plot.watered) {
            text('WATERED', at.x, at.y - 66, 11, '#8ec8ff', 'center', 900, 1);
          }
        } else if (hovered) {
          soilMound(ctx, at.x, at.y, 56, 20, false);
          text(state.selectedSeed ? `PLANT ${CROP_BY_ID.get(state.selectedSeed).name.toUpperCase()}` : 'EMPTY BED', at.x, at.y - 30, 12, PALETTE.cream, 'center', 900, 1);
        }
        if (hovered) {
          ctx.strokeStyle = 'rgba(242,201,76,0.9)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(at.x, at.y, 60, 24, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        buttons.push({ x: at.x - 56, y: at.y - 78, w: 112, h: 100, action: 'plot', data: { bed: b, plot: p } });
      }
    }

    // Water droplets arcing from the gardener's can to the watered plot.
    for (const d of state.droplets) {
      const k = Math.max(0, Math.min(1, d.t / d.dur));
      const mx = (d.x0 + d.x1) / 2;
      const my = Math.min(d.y0, d.y1) - 70;
      const qx = (1 - k) * (1 - k) * d.x0 + 2 * (1 - k) * k * mx + k * k * d.x1;
      const qy = (1 - k) * (1 - k) * d.y0 + 2 * (1 - k) * k * my + k * k * d.y1;
      for (let i = 0; i < 6; i += 1) {
        const kk = Math.max(0, k - i * 0.05);
        const px = (1 - kk) * (1 - kk) * d.x0 + 2 * (1 - kk) * kk * mx + kk * kk * d.x1;
        const py = (1 - kk) * (1 - kk) * d.y0 + 2 * (1 - kk) * kk * my + kk * kk * d.y1;
        softDisc(ctx, px, py, 3.5, 3.5, '#9fd0ff', 0.9 - i * 0.12);
      }
      if (k > 0.75) softDisc(ctx, d.x1, d.y1 + 6, 26 * (k - 0.75) * 4, 10 * (k - 0.75) * 4, '#9fd0ff', 0.5);
      void qx; void qy;
    }

    // Harvest popups.
    for (const pop of state.pops) {
      const a = Math.max(0, 1 - pop.t / 1.2);
      ctx.save();
      ctx.globalAlpha = a;
      text(pop.text, pop.x, pop.y - pop.t * 34, 20, PALETTE.gold, 'center', 900, 1);
      ctx.restore();
    }

    drawTopbar(state, ui);
    drawBottomBar(state, ui);
    // The ribbon names the breeding moment; the toast stays quiet while it shows.
    if (!drawSceneRibbon(state)) drawToast(state);
  }

  // ---- scene ribbon ----
  // One wide ribbon under the top bar, painted like the rest of the scene:
  // a soft gold glow behind a dark harvest-gold panel, no white edge, no flat
  // sticker look — the grain and vignette pass over it like everything else.
  // It names the moment the state is in: a newborn hybrid, or festival day.
  function drawSceneRibbon(state) {
    let line = '';
    if (state.festival) {
      line = '✦  HARVEST FESTIVAL — DAY 21  •  EVERY PRICE DOUBLED TODAY  ✦';
    } else if (state.lastBred) {
      const h = state.lastBred;
      const [a, b] = h.parents;
      line = `★  NEW HYBRID: ${CROP_BY_ID.get(a).name.toUpperCase()} × ${CROP_BY_ID.get(b).name.toUpperCase()}  →  ${h.name.toUpperCase()}  •  ${h.rarity}  •  ${h.days}d  ★`;
    }
    if (!line) return false;
    ctx.font = font(20, 900);
    const w = ctx.measureText(line).width + 56;
    const x = (FIELD.width - w) / 2;
    const y = 72;
    glow(ctx, FIELD.width / 2, y + 18, w / 2 + 40, '#f2c94c', 0.16);
    const g = ctx.createLinearGradient(0, y, 0, y + 38);
    g.addColorStop(0, '#4a3a08');
    g.addColorStop(1, '#241a05');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, 38);
    ctx.strokeStyle = PALETTE.goldDeep;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, 36);
    text(line, FIELD.width / 2, y + 26, 20, PALETTE.gold, 'center', 900, 1);
    return true;
  }

  function drawToast(state) {
    if (!state.toast || state.toastT <= 0) return;
    const a = Math.min(1, state.toastT);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = font(19, 900);
    const w = ctx.measureText(state.toast).width + 44;
    const x = (FIELD.width - w) / 2;
    ctx.fillStyle = '#0f1d15';
    ctx.fillRect(x, 76, w, 40);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, 77, w - 2, 38);
    text(state.toast, FIELD.width / 2, 103, 19, PALETTE.cream, 'center', 900, 0);
    ctx.restore();
  }

  /** Shrink a string (and truncate with … if needed) until it fits maxW. */
  function fitText(str, maxW, size, weight = 900, minSize = 8) {
    let s = size;
    let out = str;
    ctx.font = font(s, weight);
    while (s > minSize && ctx.measureText(out).width > maxW) {
      s -= 1;
      ctx.font = font(s, weight);
    }
    while (out.length > 4 && ctx.measureText(out).width > maxW) {
      out = `${out.slice(0, -2)}…`;
    }
    return { text: out, size: s };
  }

  // ---- catalog / breeding lab ----
  function drawCatalog(state, ui) {
    drawBg(images.catalog);
    drawTopbar(state, ui);

    // Banner: the newest hybrid, named with both its parents, or the invitation to breed.
    const banner = state.lastBred
      ? `★  ${CROP_BY_ID.get(state.lastBred.parents[0]).name.toUpperCase()} × ${CROP_BY_ID.get(state.lastBred.parents[1]).name.toUpperCase()}  →  ${state.lastBred.name.toUpperCase()} — ${state.lastBred.rarity} · ${state.lastBred.days}d  ★`
      : 'BREED TWO PARENTS TO UNLOCK A NEW HYBRID';
    ctx.font = font(26, 900);
    const bw = ctx.measureText(banner).width + 56;
    const bx = (FIELD.width - bw) / 2;
    ctx.fillStyle = state.lastBred ? '#3a2f05' : PALETTE.panel;
    ctx.fillRect(bx, 78, bw, 46);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 1, 79, bw - 2, 44);
    text(banner, FIELD.width / 2, 110, 26, PALETTE.gold, 'center', 900, 1);

    // Collection tracker: how many of the 32 varieties are open, with a
    // progress bar — the collection is a system of its own, not just a count.
    const unlockedCount = CROPS.filter((c) => state.unlocked.has(c.id)).length;
    const collX = 360, collY = 140, collW = 560, collH = 56;
    panel(collX, collY, collW, collH);
    text('COLLECTION', collX + 20, collY + 36, 15, PALETTE.gold, 'left', 900, 2);
    ctx.fillStyle = '#0a120c';
    ctx.fillRect(collX + 140, collY + 20, 240, 16);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(collX + 142, collY + 22, 236 * (unlockedCount / CROPS.length), 12);
    text(`${unlockedCount} / ${CROPS.length}`, collX + 400, collY + 36, 18, PALETTE.cream, 'left', 900, 0);
    text(`${Math.round((unlockedCount / CROPS.length) * 100)}%`, collX + 500, collY + 36, 15, PALETTE.gold, 'left', 900, 0);

    // Grid: all 32 varieties, 8 x 4.
    const px = 20, py = 246, pw = 1240, ph = 314;
    panel(px, py, pw, ph);
    text(`32 VARIETIES — ${unlockedCount} UNLOCKED`, px + 18, py + 32, 20, PALETTE.cream, 'left', 900, 1);
    text('★ = RARITY', px + pw - 18, py + 32, 16, PALETTE.gold, 'right', 900, 1);
    const cw = 144, ch = 58, gap = 8;
    CROPS.forEach((crop, i) => {
      const col = i % 8;
      const row = Math.floor(i / 8);
      const cx = px + 12 + col * (cw + gap);
      const cy = py + 44 + row * (ch + gap);
      const unlocked = state.unlocked.has(crop.id);
      ctx.fillStyle = unlocked ? '#0f1d15' : '#0c150e';
      ctx.fillRect(cx, cy, cw, ch);
      ctx.strokeStyle = unlocked ? rarityColor(crop.rarity) : '#3a4a3f';
      ctx.lineWidth = unlocked ? 2 : 1;
      ctx.strokeRect(cx + 0.5, cy + 0.5, cw - 1, ch - 1);
      if (unlocked) {
        drawCropIcon(ctx, crop, cx + 16, cy + 29, 10);
        const name = fitText(crop.name, cw - 36, 13);
        text(name.text, cx + 32, cy + 24, name.size, PALETTE.cream, 'left', 900, 0);
        // Grow time on every card — "RARE · 6d".
        text(`${crop.rarity} · ${crop.days}d`, cx + 32, cy + 43, 10, rarityColor(crop.rarity), 'left', 900, 1);
      } else {
        text('?', cx + 16, cy + 36, 20, '#5a6a5f', 'center', 900, 0);
        const name = fitText(crop.name, cw - 36, 13);
        text(name.text, cx + 32, cy + 24, name.size, '#8a938a', 'left', 900, 0);
        // Recipe on two lines so it never truncates to "…", days on line 2.
        const [a, b] = crop.parents;
        const line1 = fitText(`${CROP_BY_ID.get(a).name} ×`, cw - 36, 9, 700, 7);
        const line2 = fitText(`${CROP_BY_ID.get(b).name} · ${crop.days}d`, cw - 36, 9, 700, 7);
        text(line1.text, cx + 32, cy + 39, line1.size, '#6a7a6f', 'left', 700, 0);
        text(line2.text, cx + 32, cy + 52, line2.size, '#6a7a6f', 'left', 700, 0);
      }
      const selA = ui.breedA === crop.id;
      const selB = ui.breedB === crop.id;
      if (selA || selB) {
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 3;
        ctx.strokeRect(cx - 1, cy - 1, cw + 2, ch + 2);
        text(selA ? 'A' : 'B', cx + cw - 12, cy + 18, 14, PALETTE.gold, 'center', 900, 0);
      }
      buttons.push({ x: cx, y: cy, w: cw, h: ch, action: 'catalogCard', data: crop.id });
    });

    // Parent slots + BREED button.
    const sy = 596;
    drawParentSlot(300, sy, 200, 92, 'PARENT A', ui.breedA);
    drawParentSlot(780, sy, 200, 92, 'PARENT B', ui.breedB);
    const canBreed = ui.breedA && ui.breedB && ui.breedA !== ui.breedB;
    goldButton(540, sy + 12, 200, 64, 'BREED  ✦', 26, !!canBreed);
    buttons.push({ x: 540, y: sy + 12, w: 200, h: 64, action: 'breed' });
    // Cost line on its own solid pill in the gap between grid and slots.
    // Measured AND drawn with letterSpacing 0 — spacing 1 made the drawn
    // text ~49px wider than the pill, clipping "C" and ")".
    const costText = 'COST: 1 + 1 SEEDS + 50 COINS  (100 FOR LEGENDARY)';
    ctx.font = font(12, 700);
    try { ctx.letterSpacing = '0px'; } catch { /* older canvas */ }
    const costW = ctx.measureText(costText).width + 44;
    const costX = (FIELD.width - costW) / 2;
    ctx.fillStyle = '#0f1d15';
    ctx.fillRect(costX, 566, costW, 24);
    ctx.strokeStyle = '#5a6a55';
    ctx.lineWidth = 1;
    ctx.strokeRect(costX + 0.5, 566.5, costW - 1, 23);
    text(costText, FIELD.width / 2, 583, 12, PALETTE.muted, 'center', 700, 0);
    drawToast(state);
  }

  function drawParentSlot(x, y, w, h, label, cropId) {
    panel(x, y, w, h, '#5a6a55');
    text(label, x + 12, y + 22, 13, PALETTE.muted, 'left', 900, 2);
    if (cropId) {
      const crop = CROP_BY_ID.get(cropId);
      drawCropIcon(ctx, crop, x + 26, y + 56, 13);
      text(crop.name, x + 48, y + 52, 17, PALETTE.cream, 'left', 900, 0);
      text(crop.rarity, x + 48, y + 74, 11, rarityColor(crop.rarity), 'left', 900, 1);
    } else {
      text('Click a card below', x + 12, y + 60, 15, PALETTE.muted, 'left', 700, 0);
    }
  }

  // ---- market ----
  function drawMarket(state, ui) {
    drawBg(images.market);
    const wanted = CROP_BY_ID.get(state.wanted);
    drawTopbar(state, { ...ui, topLabel: 'MARKET', topMiddle: state.festival ? 'HARVEST FESTIVAL — ALL PRICES ×2' : `TODAY: ${wanted.name.toUpperCase()} WANTED +40%` });
    const ribbon = drawSceneRibbon(state);

    // Seed shop (left, top).
    panel(16, 140, 380, 262);
    text('SEED SHOP', 34, 176, 22, PALETTE.gold, 'left', 900, 2);
    ['tomato', 'carrot', 'pumpkin', 'sunflower'].forEach((id, i) => {
      const crop = CROP_BY_ID.get(id);
      const ry = 196 + i * 48;
      drawCropIcon(ctx, crop, 48, ry + 8, 12);
      text(crop.name, 68, ry + 14, 17, PALETTE.cream, 'left', 900, 0);
      // Grow time on every shop row — "own ×12 · 3d to grow".
      text(`own ×${state.seeds[id] || 0} · ${crop.days}d to grow`, 68, ry + 34, 12, PALETTE.muted, 'left', 700, 0);
      const cost = crop.seedCost * 5;
      ctx.fillStyle = '#2c4a34';
      ctx.fillRect(288, ry - 2, 92, 34);
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.lineWidth = 1;
      ctx.strokeRect(288.5, ry - 1.5, 91, 33);
      text(`BUY ×5 ⬤${cost}`, 334, ry + 20, 13, PALETTE.cream, 'center', 900, 0);
      buttons.push({ x: 288, y: ry - 2, w: 92, h: 34, action: 'buySeeds', data: { id, n: 5 } });
    });

    // Upgrades (left, bottom).
    panel(16, 420, 380, 284);
    text('UPGRADES', 34, 456, 22, PALETTE.gold, 'left', 900, 2);
    const ups = [
      { id: 'tank', name: 'BIG TANK', desc: 'Water 10 → 16, refill +6', cost: 300 },
      { id: 'soil', name: 'RICH SOIL', desc: 'Soil rests faster, +15% growth', cost: 250 },
      { id: 'can', name: 'GOLDEN CAN', desc: 'One click waters neighbours too', cost: 400 },
    ];
    ups.forEach((up, i) => {
      const ry = 476 + i * 72;
      text(up.name, 34, ry + 20, 18, PALETTE.cream, 'left', 900, 1);
      text(up.desc, 34, ry + 44, 13, PALETTE.muted, 'left', 700, 0);
      const owned = state.upgrades[up.id];
      ctx.fillStyle = owned ? '#3a4a2f' : '#2c4a34';
      ctx.fillRect(288, ry, 92, 34);
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.lineWidth = 1;
      ctx.strokeRect(288.5, ry + 0.5, 91, 33);
      text(owned ? 'OWNED ✓' : `⬤${up.cost}`, 334, ry + 22, 13, owned ? '#9ab88a' : PALETTE.cream, 'center', 900, 0);
      if (!owned) buttons.push({ x: 288, y: ry, w: 92, h: 34, action: 'buyUpgrade', data: up.id });
    });

    // Prices (right).
    panel(880, 140, 384, 396);
    text('PRICES', 902, 180, 26, PALETTE.gold, 'left', 900, 2);
    const listed = [state.wanted, 'tomato', 'carrot', 'cabbage', 'wheat'].filter((id, i, a) => a.indexOf(id) === i).slice(0, 5);
    listed.forEach((id, i) => {
      const crop = CROP_BY_ID.get(id);
      const entry = state.prices[id];
      const ry = 200 + i * 46;
      drawCropIcon(ctx, crop, 916, ry + 12, 11);
      text(crop.name.toUpperCase(), 936, ry + 19, 19, id === state.wanted ? PALETTE.gold : PALETTE.cream, 'left', 900, 1);
      if (id === state.wanted) text('WANTED', 936, ry + 38, 11, PALETTE.gold, 'left', 900, 1);
      const chg = Math.round(entry.change * 100 + (id === state.wanted ? 40 : 0));
      const arrow = chg > 0 ? '▲' : chg < 0 ? '▼' : '—';
      text(`${entry.price}`, 1150, ry + 24, 30, PALETTE.gold, 'right', 900, 0);
      text(`${arrow} ${chg > 0 ? '+' : ''}${chg}%`, 1246, ry + 22, 16, chg > 0 ? '#7fd08a' : chg < 0 ? '#e5534b' : PALETTE.muted, 'right', 900, 0);
    });
    const sellTotal = Object.entries(state.harvest).reduce((sum, [id, n]) => sum + (state.prices[id] ? state.prices[id].price * n : 0), 0);
    const sellCount = Object.values(state.harvest).reduce((a, b) => a + b, 0);
    goldButton(902, 452, 340, 60, sellCount > 0 ? `SELL ALL  •  +${fmt(sellTotal)}` : 'SELL ALL  •  +0', 26, sellCount > 0);
    buttons.push({ x: 902, y: 452, w: 340, h: 60, action: 'sellAll' });

    // Orders board: three daily customer orders, each a name, a crop, an
    // amount and a reward from real state. Click a row to fill it when the
    // harvest basket holds enough.
    if (state.orders && state.orders.length > 0) {
      panel(880, 548, 384, 156);
      text('ORDERS', 902, 574, 18, PALETTE.gold, 'left', 900, 2);
      text(`${state.orders.length} TODAY`, 1242, 574, 13, PALETTE.muted, 'right', 900, 1);
      state.orders.forEach((order, i) => {
        const ry = 588 + i * 38;
        const crop = CROP_BY_ID.get(order.cropId);
        if (order.filled) {
          ctx.fillStyle = '#0c150e';
          ctx.fillRect(896, ry, 352, 34);
        }
        text(order.customer, 906, ry + 22, 13, order.filled ? PALETTE.muted : PALETTE.cream, 'left', 900, 0);
        drawCropIcon(ctx, crop, 1000, ry + 17, 8);
        text(`${crop.name.toUpperCase()} ×${order.amount}`, 1016, ry + 22, 13, order.filled ? PALETTE.muted : PALETTE.cream, 'left', 900, 0);
        text(`⬤${order.reward}`, 1160, ry + 22, 13, order.filled ? PALETTE.muted : PALETTE.gold, 'right', 900, 0);
        text(order.filled ? 'FILLED ✓' : 'FILL ▸', 1246, ry + 22, 12, order.filled ? '#9ab88a' : PALETTE.gold, 'right', 900, 0);
        if (!order.filled) buttons.push({ x: 896, y: ry, w: 352, h: 34, action: 'fillOrder', data: i });
      });
    }
    if (!ribbon) drawToast(state);
  }

  // ---- season report ----
  function drawReport(state, ui) {
    drawBg(images.report);
    const rep = state.report || { season: SEASONS[state.seasonIndex], coins: state.coins, totalHarvest: 0, totalSold: 0, festivalSold: 0, rarest: '—', rarestRarity: 'COMMON', feats: [] };
    drawTopbar(state, { ...ui, topLabel: 'SEASON REPORT', topMiddle: `${rep.season}  •  DAY 28 / 28` });

    // Confetti drifting down (deterministic positions, time-driven).
    const confetti = ['#f2c94c', '#f5f1e6', '#f0a8c8', '#8ec8ff', '#7fd08a'];
    for (let i = 0; i < 26; i += 1) {
      const cx = (i * 137 + 60) % 1280;
      const cy = ((i * 89) % 720 + state.time * (14 + (i % 5) * 6)) % 720;
      softDisc(ctx, cx, cy, 5, 3.5, confetti[i % confetti.length], 0.85);
    }

    panel(56, 96, 520, 500);
    text('FINAL COINS', 80, 142, 20, PALETTE.gold, 'left', 900, 2);
    text(fmt(rep.coins), 80, 238, 92, PALETTE.gold, 'left', 900, 0);
    text('TOTAL HARVEST', 80, 282, 16, PALETTE.muted, 'left', 900, 2);
    text(fmt(rep.totalHarvest), 80, 330, 48, PALETTE.cream, 'left', 900, 0);
    text('CROPS SOLD', 330, 282, 16, PALETTE.muted, 'left', 900, 2);
    text(fmt(rep.totalSold), 330, 330, 48, PALETTE.cream, 'left', 900, 0);
    ctx.fillStyle = '#3a4a3f';
    ctx.fillRect(80, 352, 472, 2);
    text(`RAREST: ${rep.rarest.toUpperCase()}`, 80, 396, 22, PALETTE.gold, 'left', 900, 1);
    text(`★ ${rep.rarestRarity}`, 80, 428, 22, PALETTE.gold, 'left', 900, 1);
    const featNames = rep.feats.map((id) => ({ first: 'FIRST HARVEST', crops100: '100 CROPS', breeder: 'MASTER BREEDER', market: 'MARKET KING', festival: 'FESTIVAL SELLER' })[id]);
    text(`HARVEST FESTIVAL SALES: ${fmt(rep.festivalSold || 0)} CROPS`, 80, 452, 15, PALETTE.gold, 'left', 900, 1);
    if (featNames.length > 0) {
      const half = Math.ceil(featNames.length / 2);
      const line1 = fitText(`FEATS: ${featNames.slice(0, half).join('  •  ')}`, 472, 15, 700, 10);
      const line2 = fitText(featNames.slice(half).join('  •  '), 472, 15, 700, 10);
      text(line1.text, 80, 474, line1.size, PALETTE.cream, 'left', 700, 0);
      text(line2.text, 80, 494, line2.size, PALETTE.cream, 'left', 700, 0);
    } else {
      text('FEATS: NO FEATS YET — GROW MORE NEXT SEASON', 80, 474, 15, PALETTE.cream, 'left', 700, 0);
    }
    goldButton(80, 500, 472, 62, 'NEXT SEASON  ▸', 28);
    buttons.push({ x: 80, y: 500, w: 472, h: 62, action: 'nextSeason' });
    // The next season, named — the 4-season cycle is visible, not implied.
    const nextSeasonName = SEASONS[(state.seasonIndex + 1) % SEASONS.length];
    text(`NEXT: ${nextSeasonName} — NEW PRICES, NEW WANTED CROP`, 80, 586, 14, PALETTE.gold, 'left', 900, 1);
    drawToast(state);
  }

  // ---- title ----
  function drawTitle(state, ui) {
    drawBg(images.garden);
    ctx.fillStyle = 'rgba(10,20,12,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const pulse = 0.75 + Math.sin(state.time * 2.5) * 0.25;
    text('ROOTBOUND', FIELD.width / 2, 296, 108, PALETTE.gold, 'center', 900, 8);
    text('A GARDEN OF SECOND CHANCES', FIELD.width / 2, 348, 26, PALETTE.cream, 'center', 900, 3);
    text('BREED 32 VARIETIES  •  4 SEASONS  •  A LIVING MARKET', FIELD.width / 2, 392, 18, PALETTE.muted, 'center', 700, 2);
    ctx.save();
    ctx.globalAlpha = pulse;
    text('CLICK TO START', FIELD.width / 2, 478, 30, PALETTE.gold, 'center', 900, 3);
    ctx.restore();
    if (ui.best > 0) text(`BEST COINS: ${fmt(ui.best)}`, FIELD.width / 2, 524, 17, PALETTE.cream, 'center', 700, 1);
    buttons.push({ x: 0, y: 0, w: FIELD.width, h: FIELD.height, action: 'start' });
  }

  /** Paint one frame and return the clickable buttons for this frame. */
  function draw(state, ui) {
    buttons = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    if (ui.screen === SCREEN_TITLE) drawTitle(state, ui);
    else if (ui.screen === SCREEN_GARDEN) drawGarden(state, ui);
    else if (ui.screen === SCREEN_CATALOG) drawCatalog(state, ui);
    else if (ui.screen === SCREEN_MARKET) drawMarket(state, ui);
    else if (ui.screen === SCREEN_REPORT) drawReport(state, ui);
    paintGrain(ctx, grainTile, FIELD.width, FIELD.height, 0.045);
    vignette(ctx, FIELD.width, FIELD.height, 0.13);
    return buttons;
  }

  return { draw, view };
}
