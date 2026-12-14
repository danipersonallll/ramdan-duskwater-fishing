// main.js — boot, input and the game loop. Hold to charge a cast, release to
// throw; strike when the bobber plunges; then read the fish — reel while it
// rests, give line while it runs. Spots (1-3), shop (B), sell from the panel.

import { W, H, SCENE_W, WATER_Y, ROD_TIP, newGame, advanceClock, sellBasket, buyGear, nextDay, GEAR } from './state.js';
import { spawnSchool, updateLake, startWaiting, updateWaiting, updateBite, updateFight, tryHook, splash } from './fish-ai.js';
import { drawScene } from './render-scene.js';
import { drawUI } from './render-ui.js';
import { applyShot } from './shots.js';
import { unlockAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const g = newGame(Number(params.get('seed')) || 7);
spawnSchool(g);
if (params.get('shot')) applyShot(g, params.get('shot'));

let holding = false, last = performance.now();

function press() {
  unlockAudio();
  if (g.frozen || g.shopOpen) return;
  if (g.phase === 'landed') { g.phase = 'idle'; g.landed = null; g.message = 'Hold SPACE to charge your cast — release to throw.'; return; }
  if (g.phase === 'idle' && !g.dayOver) { g.phase = 'charging'; g.power = 0; g.powerDir = 1; holding = true; }
  else if (g.phase === 'waiting' || g.phase === 'bite') tryHook(g);
  else if (g.phase === 'fight') holding = true;
}
function release() {
  if (g.phase === 'charging') {
    const reach = [430, 500, 565, 625][g.gear.rod];
    const targetX = 392 + g.power * reach;
    g.castFrom = { ...ROD_TIP }; g.castTo = { x: Math.min(SCENE_W - 52, targetX), y: WATER_Y };
    g.phase = 'casting'; g.phaseT = 0; sfx.cast();
    g.message = g.power > 0.82 ? 'A long cast into deep water…' : g.power < 0.3 ? 'A short cast into the shallows…' : 'Cast away…';
  }
  holding = false;
}
function act(action) {
  unlockAudio();
  if (action.startsWith('spot')) {
    if (g.phase !== 'idle' && g.phase !== 'landed') { g.message = 'Reel in first — then move spots.'; return; }
    g.spot = Number(action.slice(4)); g.phase = 'idle'; g.landed = null; spawnSchool(g);
    g.message = ['Old Dock: catfish under the boards.', 'Reed Bed: bass and pike in the green.', 'Rocky Point: trout deep, eels at dusk.'][g.spot];
    sfx.plop();
  } else if (action === 'sell') {
    const v = sellBasket(g); if (v) { sfx.coin(); g.message = `Sold the basket for ${v} coins.`; }
  } else if (action === 'shop') {
    g.shopOpen = !g.shopOpen; sfx.plop();
  } else if (action.startsWith('buy:')) {
    const id = action.slice(4), res = buyGear(g, id);
    if (res === 'ok') { sfx.buy(); const it = GEAR.find(x => x.id === id); g.message = `${it.tiers[g.gear[id]]} equipped!`; }
    else sfx.deny();
  } else if (action === 'sleep') {
    sellBasket(g); nextDay(g); spawnSchool(g); sfx.coin();
  }
}

addEventListener('keydown', e => {
  if (e.repeat) return;
  if (e.code === 'Space') { e.preventDefault(); press(); }
  else if (e.key >= '1' && e.key <= '3') act('spot' + (Number(e.key) - 1));
  else if (e.key === 'b' || e.key === 'B') act('shop');
  else if (e.key === 's' || e.key === 'S') act('sell');
});
addEventListener('keyup', e => { if (e.code === 'Space') release(); });

function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
canvas.addEventListener('pointerdown', e => {
  const p = canvasPos(e);
  const btn = g.buttons.find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (btn) { act(btn.action); return; }
  if (p.x < SCENE_W) press();
});
addEventListener('pointerup', () => release());

function update(dt) {
  g.t += dt;
  g.shake = Math.max(0, g.shake - dt * 22);
  updateLake(g, dt);
  if (g.phase === 'charging') {
    g.power += g.powerDir * dt * 0.85;
    if (g.power >= 1) { g.power = 1; g.powerDir = -1; }
    if (g.power <= 0) { g.power = 0; g.powerDir = 1; }
  } else if (g.phase === 'casting') {
    g.phaseT += dt;
    if (g.phaseT >= 0.75) {
      g.bobber = { x: g.castTo.x, bob: 0, dip: 6 };
      splash(g, g.castTo.x, WATER_Y, 14); sfx.plop();
      advanceClock(g, 0.05); startWaiting(g);
    }
  } else if (g.phase === 'waiting') updateWaiting(g, dt);
  else if (g.phase === 'bite') updateBite(g, dt);
  else if (g.phase === 'fight') updateFight(g, dt, holding);
  else if (g.phase === 'landed') g.phaseT += dt;
  status.textContent = g.message;
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!g.frozen) update(dt);
  drawScene(c, g);
  drawUI(c, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
