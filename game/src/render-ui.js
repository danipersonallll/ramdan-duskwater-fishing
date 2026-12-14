// render-ui.js — everything readable: HUD chips, cast power, fight tension,
// the landed-fish card, and the right-hand panel (day log + tackle shop).
// The panel never covers the water; buttons register hit-boxes for main.js.

import { W, H, SCENE_W, WATER_Y, GEAR, clockLabel, basketValue, dayT } from './state.js';
import { SPOTS } from './species.js';
import { drawFish } from './render-scene.js';

const CREAM = '#f6ecd8', DIM = '#c9b896', GOLD = '#ffd23e', INK = '#2a1f16';
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function chip(c, x, y, text, accent = GOLD) {
  c.font = '700 17px Georgia, serif';
  const w = c.measureText(text).width + 30;
  c.fillStyle = 'rgba(24,16,38,.78)'; rr(c, x, y, w, 34, 17); c.fill();
  c.strokeStyle = 'rgba(255,210,62,.35)'; c.lineWidth = 1.4; c.stroke();
  c.fillStyle = accent; c.beginPath(); c.arc(x + 15, y + 17, 4.5, 0, 7); c.fill();
  c.fillStyle = CREAM; c.textAlign = 'left'; c.fillText(text, x + 26, y + 23);
  return w;
}
function button(c, g, x, y, w, h, label, action, opts = {}) {
  const dis = opts.disabled;
  c.fillStyle = dis ? '#3a3247' : (opts.primary ? '#c95f38' : '#41355c');
  rr(c, x, y, w, h, 9); c.fill();
  c.strokeStyle = dis ? 'rgba(255,255,255,.12)' : 'rgba(255,210,62,.55)'; c.lineWidth = 1.6; c.stroke();
  c.fillStyle = dis ? '#8d84a3' : '#fff6e3';
  c.font = `700 ${opts.size || 16}px Georgia, serif`; c.textAlign = 'center';
  c.fillText(label, x + w/2, y + h/2 + 6);
  if (!dis) g.buttons.push({ x, y, w, h, action });
}

export function drawUI(c, g) {
  g.buttons = [];
  // title + HUD over sky only
  c.textAlign = 'left';
  c.font = '900 40px Georgia, serif';
  c.fillStyle = 'rgba(20,12,34,.55)'; c.fillText('DUSKWATER', 27, 55);
  c.fillStyle = '#fff3d6'; c.fillText('DUSKWATER', 24, 52);
  c.font = 'italic 16px Georgia, serif'; c.fillStyle = 'rgba(255,243,214,.92)';
  c.fillText('one lake · one day · seven fish', 26, 76);
  let x = 24;
  x += chip(c, x, 88, `Day ${g.day} · ${clockLabel(g)}`) + 10;
  x += chip(c, x, 88, `${g.coins} coins`) + 10;
  chip(c, x, 88, `${g.caughtToday} caught today`, '#8fe3a8');

  if (!g.shopOpen && (g.phase === 'charging' || g.phase === 'idle')) drawPower(c, g);
  if (g.phase === 'fight') drawTension(c, g);
  if (g.phase === 'bite') {
    c.font = '900 34px Georgia, serif'; c.textAlign = 'center';
    c.fillStyle = 'rgba(20,12,34,.6)'; rr(c, SCENE_W/2 - 190, 128, 380, 54, 14); c.fill();
    c.fillStyle = GOLD; c.fillText('BITE!  SPACE — NOW!', SCENE_W/2, 165);
  }
  // message bar along the bottom of the scene
  c.fillStyle = 'rgba(18,12,30,.82)'; rr(c, 18, H - 52, SCENE_W - 36, 38, 10); c.fill();
  c.fillStyle = CREAM; c.font = '600 17px Georgia, serif'; c.textAlign = 'center';
  c.fillText(g.message, SCENE_W/2, H - 27);

  drawPanel(c, g);
  if (g.phase === 'landed' && g.landed) drawCatchCard(c, g);
}

function drawPower(c, g) {
  const x = 330, y = H - 108, w = 430, h = 20;
  c.fillStyle = 'rgba(18,12,30,.82)'; rr(c, x - 14, y - 34, w + 28, 66, 12); c.fill();
  c.fillStyle = CREAM; c.font = '700 15px Georgia, serif'; c.textAlign = 'left';
  c.fillText(g.phase === 'charging' ? 'CAST POWER — release to throw!' : 'CAST POWER — hold SPACE / mouse', x, y - 12);
  c.fillStyle = '#332a4a'; rr(c, x, y, w, h, 9); c.fill();
  const grad = c.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fd08a'); grad.addColorStop(0.62, '#ffd23e'); grad.addColorStop(1, '#e0523a');
  c.fillStyle = grad; if (g.power > 0.01) { rr(c, x, y, w * g.power, h, 9); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '600 12px Georgia, serif';
  c.fillText('shallows', x + 8, y + 15); c.textAlign = 'right'; c.fillText('deep water', x + w - 8, y + 15);
}

function drawTension(c, g) {
  const x = 226, y = 192, w = 560, h = 24, limit = [78, 92, 108, 128][g.gear.line];
  const run = g.fishMood === 'run';
  c.fillStyle = 'rgba(18,12,30,.86)'; rr(c, x - 16, y - 52, w + 32, 104, 14); c.fill();
  c.textAlign = 'center'; c.font = '900 24px Georgia, serif';
  c.fillStyle = run ? '#ff8a76' : '#8fe3a8';
  c.fillText(run ? 'IT RUNS — LET GO!' : 'IT RESTS — HOLD TO REEL!', x + w/2, y - 20);
  c.fillStyle = '#332a4a'; rr(c, x, y, w, h, 11); c.fill();
  const frac = Math.min(1, g.tension / limit);
  const grad = c.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fd08a'); grad.addColorStop(0.6, '#ffd23e'); grad.addColorStop(1, '#e0523a');
  c.fillStyle = grad; rr(c, x, y, Math.max(14, w * frac), h, 11); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(x + w - 3, y - 5); c.lineTo(x + w - 3, y + h + 5); c.stroke();
  c.fillStyle = CREAM; c.font = '700 14px Georgia, serif'; c.textAlign = 'left';
  c.fillText('LINE TENSION', x, y + h + 22);
  c.textAlign = 'right'; c.fillText(frac > 0.82 ? 'ABOUT TO SNAP!' : 'snap point →', x + w, y + h + 22);
}

function drawPanel(c, g) {
  const x = SCENE_W, w = W - SCENE_W;
  const bg = c.createLinearGradient(x, 0, W, 0);
  bg.addColorStop(0, '#2b203e'); bg.addColorStop(1, '#1d152e');
  c.fillStyle = bg; c.fillRect(x, 0, w, H);
  c.fillStyle = '#c95f38'; c.fillRect(x, 0, 4, H);
  const px = x + 22, pw = w - 44;
  if (g.shopOpen) return drawShop(c, g, px, pw);

  c.textAlign = 'left'; c.fillStyle = CREAM; c.font = '900 23px Georgia, serif';
  c.fillText(`Day ${g.day} on the lake`, px, 44);
  c.font = '600 16px Georgia, serif'; c.fillStyle = DIM;
  const part = dayT(g) < 0.25 ? 'dawn — trout rise' : dayT(g) < 0.55 ? 'midday — bass in shade' : dayT(g) < 0.85 ? 'evening — catfish stir' : 'dusk — moon eels rise';
  c.fillText(`${clockLabel(g)} · ${part}`, px, 70);

  // spot tabs
  c.fillStyle = GOLD; c.font = '800 14px Georgia, serif'; c.fillText('FISHING SPOT  (keys 1–3)', px, 104);
  SPOTS.forEach((s, i) => {
    const bx = px + i * ((pw - 16) / 3 + 8), bw = (pw - 16) / 3;
    c.fillStyle = g.spot === i ? '#c95f38' : '#41355c'; rr(c, bx, 114, bw, 40, 9); c.fill();
    c.strokeStyle = g.spot === i ? GOLD : 'rgba(255,255,255,.18)'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#fff6e3'; c.font = '700 13.5px Georgia, serif'; c.textAlign = 'center';
    c.fillText(s.name, bx + bw/2, 139);
    g.buttons.push({ x: bx, y: 114, w: bw, h: 40, action: 'spot' + i });
  });
  c.textAlign = 'left'; c.fillStyle = DIM; c.font = 'italic 14.5px Georgia, serif';
  c.fillText(SPOTS[g.spot].hint, px, 178);

  // gear summary
  c.fillStyle = GOLD; c.font = '800 14px Georgia, serif'; c.fillText('YOUR GEAR', px, 212);
  GEAR.forEach((item, i) => {
    const y = 226 + i * 27;
    c.fillStyle = CREAM; c.font = '600 15.5px Georgia, serif';
    c.fillText(`${item.name}: ${item.tiers[g.gear[item.id]]}`, px, y + 5);
    for (let d = 0; d < 4; d++) {
      c.fillStyle = d <= g.gear[item.id] ? GOLD : '#4a3f63';
      c.beginPath(); c.arc(px + pw - 52 + d * 16, y, 5.5, 0, 7); c.fill();
    }
  });

  // the day's log — the counted catch
  const basket = basketValue(g);
  c.fillStyle = GOLD; c.font = '800 14px Georgia, serif';
  c.fillText(`CATCH LOG — ${g.caughtToday} FISH TODAY`, px, 332);
  c.fillStyle = 'rgba(246,236,216,.08)'; rr(c, px - 6, 344, pw + 12, 252, 12); c.fill();
  if (!g.log.length) {
    c.fillStyle = DIM; c.font = 'italic 16px Georgia, serif';
    c.fillText('Nothing yet. The lake is', px + 8, 386);
    c.fillText('waiting for your first cast…', px + 8, 410);
  }
  g.log.slice(0, 6).forEach((f, i) => {
    const y = 376 + i * 38;
    drawFish(c, px + 34, y - 5, 13, f.species, 1, 0.6, 1);
    c.fillStyle = f.species.rare ? GOLD : CREAM; c.font = '700 15.5px Georgia, serif'; c.textAlign = 'left';
    c.fillText(f.species.name, px + 72, y);
    c.fillStyle = DIM; c.font = '600 14px Georgia, serif';
    c.fillText(`${f.kg.toFixed(1)} kg`, px + 72, y + 17);
    c.fillStyle = GOLD; c.font = '800 16px Georgia, serif'; c.textAlign = 'right';
    c.fillText(`${f.value}c`, px + pw - 4, y + 4);
  });
  c.textAlign = 'left'; c.fillStyle = CREAM; c.font = '700 16px Georgia, serif';
  c.fillText(`Basket value: ${basket} coins`, px, 624);
  c.fillStyle = DIM; c.font = '600 14.5px Georgia, serif';
  c.fillText(`Wallet: ${g.coins} coins · sold today: ${g.earnedToday}c`, px, 648);

  button(c, g, px, 664, (pw - 10) / 2, 46, basket ? `Sell basket · ${basket}c` : 'Sell basket', 'sell', { primary: !!basket, disabled: !basket });
  button(c, g, px + (pw + 10) / 2, 664, (pw - 10) / 2, 46, 'Tackle shop (B)', 'shop');
  c.fillStyle = DIM; c.font = '600 13.5px Georgia, serif'; c.textAlign = 'center';
  c.fillText('SPACE hold/release cast · strike on the plunge', px + pw/2, 738);
  c.fillText('reel only while the fish rests', px + pw/2, 758);
}

function drawShop(c, g, px, pw) {
  c.textAlign = 'left'; c.fillStyle = CREAM; c.font = '900 26px Georgia, serif';
  c.fillText('Tackle Shop', px, 48);
  c.font = '600 16px Georgia, serif'; c.fillStyle = DIM;
  c.fillText(`Wallet: ${g.coins} coins`, px, 76);
  const basket = basketValue(g);
  c.fillStyle = 'rgba(246,236,216,.08)'; rr(c, px - 6, 90, pw + 12, 92, 12); c.fill();
  c.fillStyle = GOLD; c.font = '800 14px Georgia, serif'; c.fillText(`DAY ${g.day} SO FAR`, px + 6, 116);
  c.fillStyle = CREAM; c.font = '600 15.5px Georgia, serif';
  c.fillText(`${g.caughtToday} fish caught · basket ${basket}c · sold ${g.earnedToday}c`, px + 6, 142);
  c.fillText(g.bestToday ? `Best: ${g.bestToday.species.name}, ${g.bestToday.kg.toFixed(1)} kg (${g.bestToday.value}c)` : 'Best: —', px + 6, 166);

  GEAR.forEach((item, i) => {
    const y = 198 + i * 118, tier = g.gear[item.id], maxed = tier >= 3;
    const price = maxed ? 0 : item.prices[tier + 1];
    c.fillStyle = 'rgba(246,236,216,.07)'; rr(c, px - 6, y, pw + 12, 108, 12); c.fill();
    c.strokeStyle = 'rgba(255,210,62,.22)'; c.lineWidth = 1.3; c.stroke();
    c.fillStyle = GOLD; c.font = '800 14px Georgia, serif'; c.textAlign = 'left';
    c.fillText(item.name.toUpperCase(), px + 6, y + 26);
    for (let d = 0; d < 4; d++) { c.fillStyle = d <= tier ? GOLD : '#4a3f63'; c.beginPath(); c.arc(px + pw - 58 + d * 16, y + 21, 5.5, 0, 7); c.fill(); }
    c.fillStyle = CREAM; c.font = '700 18px Georgia, serif';
    c.fillText(item.tiers[tier], px + 6, y + 52);
    c.fillStyle = DIM; c.font = 'italic 14px Georgia, serif';
    c.fillText(maxed ? 'the finest the lake has seen' : `next: ${item.tiers[tier+1]}`, px + 6, y + 74);
    c.fillText(maxed ? '' : item.effect, px + 6, y + 94);
    button(c, g, px + pw - 118, y + 60, 112, 38, maxed ? 'MAX' : `Buy · ${price}c`, 'buy:' + item.id,
      { primary: !maxed && g.coins >= price, disabled: maxed || g.coins < price, size: 15 });
  });

  const by = 562;
  button(c, g, px, by, pw, 48, basket ? `Sell basket · +${basket} coins` : 'Basket is empty', 'sell', { primary: !!basket, disabled: !basket });
  if (g.dayOver) button(c, g, px, by + 60, pw, 52, `Sleep — start Day ${g.day + 1} at dawn`, 'sleep', { primary: true, size: 17 });
  else button(c, g, px, by + 60, pw, 52, 'Back to the lake (B)', 'shop', { size: 17 });
  c.fillStyle = DIM; c.font = 'italic 14px Georgia, serif'; c.textAlign = 'center';
  c.fillText('Better bait finds rarer fish. Better line survives them.', px + pw/2, by + 142);
}

function drawCatchCard(c, g) {
  const f = g.landed, sp = f.species;
  const pop = Math.min(1, g.phaseT * 3.2), ease = 1 - Math.pow(1 - pop, 3);
  const w = 500, h = 318, x = SCENE_W/2 - w/2, y = 196 + (1 - ease) * 46;
  c.fillStyle = 'rgba(14,9,26,.45)'; c.fillRect(0, 0, SCENE_W, H);
  c.save(); c.globalAlpha = ease;
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 34; c.shadowOffsetY = 14;
  const card = c.createLinearGradient(x, y, x, y + h);
  card.addColorStop(0, '#fdf3da'); card.addColorStop(1, '#f0dcb2');
  c.fillStyle = card; rr(c, x, y, w, h, 18); c.fill();
  c.shadowBlur = 0; c.shadowOffsetY = 0;
  c.strokeStyle = sp.rare ? '#d99a1f' : '#b08d57'; c.lineWidth = sp.rare ? 4 : 2.4; c.stroke();
  c.textAlign = 'center';
  c.fillStyle = sp.rare ? '#b57a00' : '#8a6a42'; c.font = '800 15px Georgia, serif';
  c.fillText(sp.rare ? '★  RARE CATCH  ★' : `CATCH No. ${g.caughtToday} TODAY`, x + w/2, y + 38);
  // the fish, big and flopping
  const flop = Math.sin(g.t * 9) * (g.frozen ? 0.35 : 1);
  drawFish(c, x + w/2, y + 128 + Math.abs(Math.sin(g.t * 4.5)) * -8, Math.min(64, f.size * 1.55), sp, 1, flop * 2.2, 1);
  c.fillStyle = INK; c.font = '900 38px Georgia, serif';
  c.fillText(sp.name, x + w/2, y + 216);
  c.font = 'italic 16px Georgia, serif'; c.fillStyle = '#7a6248';
  c.fillText(sp.latin, x + w/2, y + 240);
  c.font = '600 16.5px Georgia, serif'; c.fillStyle = '#5d4a33';
  c.fillText(sp.blurb, x + w/2, y + 266);
  c.font = '900 24px Georgia, serif'; c.fillStyle = '#9c5a10';
  c.fillText(`${f.kg.toFixed(1)} kg   ·   worth ${f.value} coins`, x + w/2, y + 300);
  c.restore();
  c.fillStyle = '#fff3d6'; c.font = '700 17px Georgia, serif'; c.textAlign = 'center';
  c.fillText('SPACE / click — cast again', SCENE_W/2, y + h + 38);
}
