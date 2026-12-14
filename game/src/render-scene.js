// render-scene.js — painting Duskwater: sky that ages from dawn to dusk,
// glassy water over a visible underwater world, the dock, the fisher, the
// rod and line, and every fish drawn from its species' shape and colours.

import { SCENE_W, H, WATER_Y, FISHER, ROD_TIP, dayT } from './state.js';

const lerp = (a, b, t) => a + (b - a) * t;
function mix(c1, c2, t) {
  const p = c => c.startsWith('#')
    ? [parseInt(c.slice(1,3),16), parseInt(c.slice(3,5),16), parseInt(c.slice(5,7),16)]
    : c.match(/\d+/g).slice(0,3).map(Number);
  const a = p(c1), b = p(c2);
  return `rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],t))).join(',')})`;
}
// three moods: dawn, midday, dusk — blended by the clock
const MOODS = [
  { skyTop:'#7d86c4', skyMid:'#e8a37c', skyLow:'#f7cf9a', sun:'#ffe9b0', hill:'#5a5f8e', pine:'#33415e', waterTop:'#7fa8b8', waterDeep:'#2c5468', glow:'rgba(255,205,140,' },
  { skyTop:'#5fb2e0', skyMid:'#a8d8ee', skyLow:'#e8f3e2', sun:'#fff6d8', hill:'#6f9a7d', pine:'#2f5d43', waterTop:'#5fa8b5', waterDeep:'#1f5a66', glow:'rgba(255,246,200,' },
  { skyTop:'#33254f', skyMid:'#8a4a6e', skyLow:'#f08a4b', sun:'#ffb35c', hill:'#453257', pine:'#241a38', waterTop:'#7a5a7d', waterDeep:'#1d2b4a', glow:'rgba(255,150,80,' },
];
export function palette(g) {
  const t = dayT(g), i = t < 0.5 ? 0 : 1, f = t < 0.5 ? t * 2 : (t - 0.5) * 2;
  const out = {};
  for (const k of Object.keys(MOODS[0])) out[k] = k === 'glow' ? MOODS[i+1].glow : mix(MOODS[i][k], MOODS[i+1][k], f);
  out.t = t; return out;
}

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

// ---- fish portrait: one painter, seven silhouettes -------------------------
export function drawFish(c, x, y, size, sp, dir = 1, flop = 0, alpha = 1) {
  c.save(); c.translate(x, y); c.scale(dir, 1); c.globalAlpha = alpha;
  const L = size * 2.1, bend = Math.sin(flop) * size * 0.16;
  const depth = { round:0.95, deep:0.78, sleek:0.52, whisker:0.5, long:0.34, koi:0.55, eel:0.3 }[sp.shape] * size;
  c.rotate(bend * 0.01);
  // tail
  c.fillStyle = sp.fin; c.beginPath();
  const tx = -L/2, tw = size * (sp.shape === 'eel' ? 0.5 : 0.85);
  c.moveTo(tx + size*0.2, 0); c.quadraticCurveTo(tx - tw, -tw*0.95 + bend, tx - tw*0.72, bend*0.4);
  c.quadraticCurveTo(tx - tw, tw*0.95 + bend, tx + size*0.2, 0); c.fill();
  // body
  const grad = c.createLinearGradient(0, -depth, 0, depth);
  grad.addColorStop(0, sp.body); grad.addColorStop(0.62, sp.body); grad.addColorStop(1, sp.belly);
  c.fillStyle = grad; c.beginPath();
  const nose = sp.shape === 'long' ? L/2 + size*0.35 : L/2;
  c.moveTo(nose, sp.shape === 'whisker' ? depth*0.15 : 0);
  c.quadraticCurveTo(L*0.18, -depth, -L/2 + size*0.15, -depth*0.32 + bend*0.5);
  c.quadraticCurveTo(-L/2 - size*0.1, bend*0.6, -L/2 + size*0.15, depth*0.32 + bend*0.5);
  c.quadraticCurveTo(L*0.18, depth, nose, sp.shape === 'whisker' ? depth*0.15 : 0);
  c.fill();
  // markings per species
  c.save(); c.clip();
  if (sp.id === 'trout') { c.fillStyle = sp.mark; c.globalAlpha = alpha*0.75; c.fillRect(-L/2, -depth*0.22, L, depth*0.44);
    c.fillStyle = '#33513f'; for (let i=0;i<16;i++){ const px=-L/2+((i*37)%Math.floor(L)), py=-depth+((i*53)%Math.floor(depth*1.7)); c.beginPath(); c.arc(px,py,2.4,0,7); c.fill(); } }
  if (sp.id === 'bass') { c.strokeStyle = sp.mark; c.lineWidth = size*0.13; c.beginPath(); c.moveTo(-L/2,0); c.quadraticCurveTo(0,depth*0.18,L/2,0); c.stroke(); }
  if (sp.id === 'pike') { c.fillStyle = sp.mark; for (let i=0;i<12;i++){ c.beginPath(); c.ellipse(-L/2+ (i%6)*L/6, (i<6?-1:1)*depth*0.4, size*0.16, size*0.07, 0.4, 0, 7); c.fill(); } }
  if (sp.id === 'koi') { c.fillStyle = sp.mark; for (const [px,py,pr] of [[-0.2,-0.3,0.34],[0.16,0.25,0.28],[0.34,-0.35,0.2]]) { c.beginPath(); c.ellipse(px*L, py*depth*2, pr*size, pr*size*0.7, 0.5, 0, 7); c.fill(); } }
  if (sp.id === 'bluegill') { c.strokeStyle = 'rgba(20,50,60,.45)'; c.lineWidth = size*0.09;
    for (let i=0;i<4;i++){ c.beginPath(); c.moveTo(-L*0.28+i*L*0.17,-depth); c.lineTo(-L*0.34+i*L*0.17,depth); c.stroke(); }
    c.fillStyle = sp.mark; c.beginPath(); c.ellipse(L*0.3, depth*0.32, size*0.2, size*0.3, 0.3, 0, 7); c.fill(); }
  if (sp.id === 'catfish') { c.fillStyle = 'rgba(30,34,42,.5)'; for (let i=0;i<10;i++){ c.beginPath(); c.arc(-L/2+((i*41)%Math.floor(L)), -depth*0.5+((i*29)%Math.floor(depth)), 2.2, 0, 7); c.fill(); } }
  if (sp.id === 'eel') { c.strokeStyle = sp.mark; c.lineWidth = 2; c.globalAlpha = alpha*0.9;
    c.beginPath(); c.moveTo(-L/2, -depth*0.5); c.quadraticCurveTo(0, -depth*0.9, L/2, -depth*0.3); c.stroke(); }
  c.restore();
  // dorsal + pectoral fins
  c.fillStyle = sp.fin; c.globalAlpha = alpha * 0.92; c.beginPath();
  c.moveTo(-L*0.12, -depth*0.82); c.quadraticCurveTo(L*0.08, -depth*1.42, L*0.3, -depth*0.7);
  c.quadraticCurveTo(L*0.08, -depth*0.9, -L*0.12, -depth*0.82); c.fill();
  c.beginPath(); c.ellipse(L*0.16, depth*0.55, size*0.3, size*0.14, 0.7 + Math.sin(flop)*0.3, 0, 7); c.fill();
  c.globalAlpha = alpha;
  // gill + eye + mouth
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = Math.max(1.3, size*0.045);
  c.beginPath(); c.moveTo(L*0.28, -depth*0.78); c.quadraticCurveTo(L*0.4, 0, L*0.28, depth*0.78); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(L*0.39, -depth*0.32, Math.max(2, size*0.085), 0, 7); c.fill();
  c.fillStyle = '#17202a'; c.beginPath(); c.arc(L*0.405, -depth*0.32, Math.max(1.1, size*0.048), 0, 7); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.4)'; c.beginPath();
  if (sp.id === 'bass') { c.moveTo(nose, -depth*0.32); c.quadraticCurveTo(L*0.34, depth*0.1, nose - size*0.05, depth*0.42); }
  else { c.moveTo(nose, depth*0.08); c.quadraticCurveTo(L*0.42, depth*0.3, L*0.36, depth*0.34); }
  c.stroke();
  if (sp.shape === 'whisker') { c.strokeStyle = sp.fin; c.lineWidth = Math.max(1.2, size*0.045);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(nose - 2, depth*0.2); c.quadraticCurveTo(nose + size*0.5, depth*0.2 + s*size*0.34, nose + size*0.72, depth*0.2 + s*size*0.62); c.stroke(); } }
  if (sp.shape === 'koi') { c.strokeStyle = sp.fin; c.lineWidth = 1.6;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(nose - 2, depth*0.25); c.quadraticCurveTo(nose + size*0.18, depth*0.25 + s*size*0.1, nose + size*0.3, depth*0.25 + s*size*0.2); c.stroke(); } }
  c.restore();
}

// ---- scene ------------------------------------------------------------------
export function drawScene(c, g) {
  const P = palette(g), t = g.t;
  c.save();
  if (g.shake > 0) c.translate((g.rng()-0.5)*g.shake, (g.rng()-0.5)*g.shake);
  // sky
  const sky = c.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, P.skyTop); sky.addColorStop(0.62, P.skyMid); sky.addColorStop(1, P.skyLow);
  c.fillStyle = sky; c.fillRect(0, 0, SCENE_W, WATER_Y);
  // sun travelling the day arc + halo
  const sunX = lerp(150, SCENE_W - 170, P.t), sunY = 330 - Math.sin(P.t * Math.PI) * 235;
  const halo = c.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  halo.addColorStop(0, P.glow + '0.85)'); halo.addColorStop(1, P.glow + '0)');
  c.fillStyle = halo; c.fillRect(sunX-200, sunY-200, 400, 400);
  c.fillStyle = P.sun; c.beginPath(); c.arc(sunX, sunY, P.t > 0.82 ? 40 : 30, 0, 7); c.fill();
  if (P.t > 0.72) { c.fillStyle = 'rgba(255,255,255,.85)'; for (let i=0;i<46;i++){ const sx=(i*173)%SCENE_W, sy=(i*97)%230; c.globalAlpha=(P.t-0.72)*3*(0.4+0.6*Math.abs(Math.sin(t*2+i))); c.fillRect(sx,sy,2,2);} c.globalAlpha=1; }
  // clouds
  c.fillStyle = 'rgba(255,255,255,.34)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 263 + t * (5 + i * 2)) % (SCENE_W + 260)) - 130, cy = 56 + (i * 47) % 150, s = 0.7 + (i % 3) * 0.32;
    for (const [ox, oy, r] of [[0,0,34],[36,6,26],[-38,8,24],[12,-14,26]]) { c.beginPath(); c.ellipse(cx+ox*s, cy+oy*s, r*s*1.5, r*s*0.62, 0, 0, 7); c.fill(); }
  }
  // hills + pine shore
  c.fillStyle = P.hill; c.beginPath(); c.moveTo(0, WATER_Y);
  for (let x = 0; x <= SCENE_W; x += 24) c.lineTo(x, WATER_Y - 58 - Math.sin(x*0.008+2)*44 - Math.sin(x*0.021)*16);
  c.lineTo(SCENE_W, WATER_Y); c.fill();
  c.fillStyle = P.pine;
  for (let i = 0; i < 34; i++) {
    const x = 8 + i * 28 + ((i*37) % 13), base = WATER_Y - 34 - Math.sin(x*0.008+2)*30, hgt = 44 + ((i*53) % 42);
    c.beginPath(); c.moveTo(x, base - hgt); c.lineTo(x - 13, base); c.lineTo(x + 13, base); c.fill();
    c.beginPath(); c.moveTo(x, base - hgt*0.72); c.lineTo(x - 17, base + 8); c.lineTo(x + 17, base + 8); c.fill();
  }
  c.fillRect(0, WATER_Y - 26, SCENE_W, 26);
  // water body
  const wat = c.createLinearGradient(0, WATER_Y, 0, H);
  wat.addColorStop(0, P.waterTop); wat.addColorStop(0.24, mix(P.waterTop, P.waterDeep, 0.55)); wat.addColorStop(1, P.waterDeep);
  c.fillStyle = wat; c.fillRect(0, WATER_Y, SCENE_W, H - WATER_Y);
  // sun glitter path
  c.fillStyle = P.glow + '0.30)';
  for (let i = 0; i < 42; i++) {
    const y = WATER_Y + 8 + i * 7.5, wdt = 26 + i * 3.4, off = Math.sin(t*2.6 + i*1.7) * (8 + i*0.7);
    c.globalAlpha = 0.5 - i * 0.01; rr(c, sunX - wdt/2 + off, y, wdt, 3, 2); c.fill();
  }
  c.globalAlpha = 1;
  // light rays underwater
  c.fillStyle = 'rgba(255,240,200,.07)';
  for (let i = 0; i < 5; i++) { const x = 360 + i * 130 + Math.sin(t*0.5+i)*16;
    c.beginPath(); c.moveTo(x, WATER_Y); c.lineTo(x+52, WATER_Y); c.lineTo(x+150, H); c.lineTo(x+30, H); c.fill(); }
  drawLakeBed(c, g, P);
  // the school (dimmer with depth), hooked fish last & brightest
  for (const f of g.school) {
    if (g.hooked && f.species === g.hooked.species && g.phase === 'fight') continue;
    const depthFade = 0.92 - (f.y - WATER_Y) / 460;
    drawFish(c, f.x, f.y, f.size, f.species, f.dir, f.phase, Math.max(0.42, depthFade));
  }
  // surface sheen over fish, so they read as *under* water
  const sheen = c.createLinearGradient(0, WATER_Y, 0, H);
  sheen.addColorStop(0, 'rgba(255,255,255,.16)'); sheen.addColorStop(0.3, 'rgba(120,180,200,.10)'); sheen.addColorStop(1, 'rgba(10,30,60,.22)');
  c.fillStyle = sheen; c.fillRect(0, WATER_Y, SCENE_W, H - WATER_Y);
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2;
  c.beginPath(); for (let x = 0; x <= SCENE_W; x += 16) { const y = WATER_Y + Math.sin(x*0.05 + t*3)*1.8; x === 0 ? c.moveTo(x,y) : c.lineTo(x,y); } c.stroke();
  drawSpotProps(c, g, P);
  drawDockAndFisher(c, g, P);
  drawLineAndBobber(c, g, P);
  if (g.hooked) drawFish(c, g.hooked.x, g.hooked.y, g.hooked.size * 1.25, g.hooked.species, g.hooked.dir, g.hooked.phase, 1);
  // ripples + splashes
  for (const r of g.ripples) { c.strokeStyle = `rgba(230,248,255,${r.life*0.55})`; c.lineWidth = 2;
    c.beginPath(); c.ellipse(r.x, r.y, r.r, r.r*0.26, 0, 0, 7); c.stroke(); }
  for (const p of g.particles) { c.fillStyle = p.col + Math.min(1, p.life*2) + ')'; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }
  if (P.t > 0.78) { c.fillStyle = 'rgba(255,240,160,.9)'; for (let i=0;i<18;i++){ const fx=(i*211+Math.sin(t*0.7+i*2)*36)%SCENE_W, fy=360+((i*67)%190)+Math.cos(t+i)*12; c.globalAlpha=0.35+0.6*Math.abs(Math.sin(t*2.4+i*1.3)); c.beginPath(); c.arc(fx,fy,2.2,0,7); c.fill(); } c.globalAlpha=1; }
  c.restore();
}

function drawLakeBed(c, g, P) {
  c.fillStyle = mix(P.waterDeep, '#0e2438', 0.55);
  c.beginPath(); c.moveTo(0, H); c.lineTo(0, 748);
  for (let x = 0; x <= SCENE_W; x += 32) c.lineTo(x, 742 + Math.sin(x*0.014+1)*20);
  c.lineTo(SCENE_W, H); c.fill();
  // weed fronds
  c.strokeStyle = 'rgba(46,110,74,.75)'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = 320 + (i * 89) % 600, hgt = 60 + (i * 47) % 110, sway = Math.sin(g.t*1.3 + i*1.9) * 13;
    c.beginPath(); c.moveTo(x, 776); c.quadraticCurveTo(x + sway*0.4, 776 - hgt*0.6, x + sway, 776 - hgt); c.stroke();
  }
  c.fillStyle = 'rgba(20,44,62,.8)';
  for (const [x, y, r] of [[430,756,42],[700,768,56],[868,750,38],[560,778,30]]) { c.beginPath(); c.ellipse(x, y, r, r*0.42, 0, 0, 7); c.fill(); }
}

function drawSpotProps(c, g, P) {
  const t = g.t;
  if (g.spot === 1) { // reed bed right side
    c.strokeStyle = '#2e5d3a'; c.lineWidth = 5; c.lineCap = 'round';
    for (let i = 0; i < 30; i++) { const x = 800 + (i*23)%140, hgt = 130 + (i*41)%110, sway = Math.sin(t*1.6+i)*7;
      c.beginPath(); c.moveTo(x, WATER_Y+26); c.quadraticCurveTo(x+sway*0.4, WATER_Y-hgt*0.6, x+sway, WATER_Y-hgt); c.stroke();
      if (i % 4 === 0) { c.fillStyle = '#6b4a2a'; rr(c, x+sway-4, WATER_Y-hgt-26, 8, 30, 4); c.fill(); } }
  }
  if (g.spot === 2) { // rocky point
    c.fillStyle = '#4a4a5e';
    for (const [x,y,r] of [[852,432,86],[910,442,64],[800,448,48]]) { c.beginPath(); c.ellipse(x,y,r,r*0.52,0,Math.PI,0); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.14)';
    for (const [x,y,r] of [[838,404,40],[902,420,28]]) { c.beginPath(); c.ellipse(x,y,r,r*0.4,-0.3,Math.PI,0); c.fill(); }
  }
  // lily pads always
  for (const [x, s] of [[512,1],[618,0.75],[742,0.9]]) {
    const y = WATER_Y + 12 + Math.sin(t*2 + x)*2;
    c.fillStyle = '#2f7d4f'; c.beginPath(); c.ellipse(x, y, 30*s, 9*s, 0, 0.35, Math.PI*2-0.35); c.lineTo(x,y); c.fill();
    c.fillStyle = '#f2a7c3'; c.beginPath(); c.arc(x+12*s, y-4, 5*s, 0, 7); c.fill();
  }
}

function rodTipFor(g) {
  // rod bends toward the water under tension / while charging
  let bend = 0;
  if (g.phase === 'charging') bend = g.power * 0.5;
  if (g.phase === 'fight') bend = 18 + g.tension * 0.55;
  if (g.phase === 'bite') bend = 26;
  if (g.phase === 'casting') bend = -14;
  return { x: ROD_TIP.x + bend*0.55, y: ROD_TIP.y + bend, bend };
}

function drawDockAndFisher(c, g, P) {
  const t = g.t, fx = FISHER.x, fy = FISHER.y;
  // dock posts + planks
  c.fillStyle = '#4c3626';
  for (const x of [26, 128, 238, 322]) c.fillRect(x, WATER_Y - 4, 15, 150);
  c.fillStyle = '#6e4f33'; c.fillRect(0, WATER_Y - 16, 356, 15);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2;
  for (let x = 14; x < 356; x += 34) { c.beginPath(); c.moveTo(x, WATER_Y-16); c.lineTo(x, WATER_Y-1); c.stroke(); }
  c.fillStyle = 'rgba(255,220,170,.16)'; c.fillRect(0, WATER_Y - 16, 356, 4);
  // tackle box + bucket with a tail sticking out
  c.fillStyle = '#b8452e'; rr(c, 66, fy - 30, 52, 30, 4); c.fill();
  c.fillStyle = '#8f3120'; rr(c, 66, fy - 38, 52, 11, 4); c.fill();
  c.fillStyle = '#3d6e8f'; c.beginPath(); c.moveTo(272, fy); c.lineTo(278, fy-34); c.lineTo(312, fy-34); c.lineTo(318, fy); c.fill();
  c.fillStyle = '#5d8f6e'; c.beginPath(); c.moveTo(295, fy-32); c.lineTo(282, fy-54); c.lineTo(295, fy-46); c.lineTo(308, fy-54); c.fill();
  // fisher: warm silhouette with rim light
  const lean = g.phase === 'charging' ? -g.power*0.05 : g.phase === 'fight' ? 7 : Math.sin(t*1.4)*1.6;
  c.save(); c.translate(fx, fy); c.rotate(lean * Math.PI/180 * 0.55);
  c.fillStyle = '#2b2340';
  c.fillRect(-13, -58, 11, 58); c.fillRect(4, -58, 11, 58);                    // legs
  c.fillStyle = '#1d1830'; c.fillRect(-16, -4, 17, 6); c.fillRect(2, -4, 17, 6); // boots
  const coat = c.createLinearGradient(-20, -128, 24, -52);
  coat.addColorStop(0, '#c95f38'); coat.addColorStop(1, '#9c3f26');
  c.fillStyle = coat; rr(c, -19, -130, 40, 78, 13); c.fill();                  // jacket
  c.fillStyle = '#e8b88a'; c.beginPath(); c.arc(3, -146, 15, 0, 7); c.fill();  // head
  c.fillStyle = '#37503c'; c.beginPath(); c.ellipse(3, -158, 27, 7, -0.06, 0, 7); c.fill(); // hat brim
  rr(c, -12, -176, 31, 20, 7); c.fill();
  c.strokeStyle = '#a34a2c'; c.lineWidth = 12; c.lineCap = 'round';           // arms to rod
  c.beginPath(); c.moveTo(14, -118); c.lineTo(52, -102); c.stroke();
  c.beginPath(); c.moveTo(12, -106); c.lineTo(38, -88); c.stroke();
  c.fillStyle = '#e8b88a'; c.beginPath(); c.arc(54, -102, 7, 0, 7); c.arc(40, -88, 7, 0, 7); c.fill();
  c.restore();
  // rod: butt in hands, tip bends
  const tip = rodTipFor(g), butt = { x: fx + 34, y: fy - 84 };
  c.strokeStyle = ['#8a6a42','#5d7d8f','#3c3c4e','#6e4a7d'][g.gear.rod];
  c.lineWidth = 5 - g.gear.rod*0.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(butt.x, butt.y);
  c.quadraticCurveTo((butt.x+tip.x)/2 + 16, (butt.y+tip.y)/2 - 26 + tip.bend*0.4, tip.x, tip.y); c.stroke();
  c.fillStyle = '#d8b25c'; c.beginPath(); c.arc(butt.x + 12, butt.y - 8, 8, 0, 7); c.fill(); // reel
  c.fillStyle = '#8a6a2a'; c.beginPath(); c.arc(butt.x + 12, butt.y - 8, 3.4, 0, 7); c.fill();
  g._tip = tip;
}

function drawLineAndBobber(c, g, P) {
  const tip = g._tip || ROD_TIP;
  c.strokeStyle = 'rgba(245,250,255,.85)'; c.lineWidth = 1.6;
  if (g.phase === 'casting' && g.castFrom && g.castTo) {
    const k = Math.min(1, g.phaseT / 0.75);
    const x = lerp(g.castFrom.x, g.castTo.x, k), y = lerp(g.castFrom.y, g.castTo.y, k) - Math.sin(k*Math.PI)*170;
    c.beginPath(); c.moveTo(tip.x, tip.y); c.quadraticCurveTo((tip.x+x)/2, Math.min(tip.y,y)-40, x, y); c.stroke();
    drawBobber(c, x, y, 0); return;
  }
  if (g.bobber && (g.phase === 'waiting' || g.phase === 'bite')) {
    const b = g.bobber, y = WATER_Y + (b.bob || 0) + (b.dip || 0);
    c.beginPath(); c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo((tip.x+b.x)/2, Math.max(tip.y, WATER_Y-70) + 66, b.x, y - 8); c.stroke();
    drawBobber(c, b.x, y, b.dip || 0);
    if (g.phase === 'bite') {
      c.fillStyle = '#ffd23e'; c.strokeStyle = '#7a4a00'; c.lineWidth = 2;
      c.beginPath(); c.arc(b.x, y - 64, 21, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#7a4a00'; c.font = '900 30px Georgia, serif'; c.textAlign = 'center';
      c.fillText('!', b.x, y - 53);
    }
    return;
  }
  if (g.hooked) {
    const f = g.hooked, taut = g.fishMood === 'run' || g.tension > 55;
    c.strokeStyle = g.tension > 72 ? 'rgba(255,120,110,.95)' : 'rgba(245,250,255,.9)';
    c.lineWidth = taut ? 2.2 : 1.6;
    c.beginPath(); c.moveTo(tip.x, tip.y);
    const sag = taut ? 6 : 52;
    c.quadraticCurveTo((tip.x+f.x)/2, Math.max(tip.y, f.y) + sag, f.x + f.dir * f.size * 0.9, f.y - 4); c.stroke();
    return;
  }
  // idle: lure dangling from the tip
  const sway = Math.sin(g.t * 2.1) * 7, lx = tip.x + sway, ly = tip.y + 62;
  c.beginPath(); c.moveTo(tip.x, tip.y); c.lineTo(lx, ly); c.stroke();
  drawBobber(c, lx, ly + 6, 0);
}
function drawBobber(c, x, y, dip) {
  c.save(); c.translate(x, y);
  c.fillStyle = '#f4f1e8'; c.beginPath(); c.arc(0, 0, 10, 0, Math.PI); c.fill();
  c.fillStyle = '#d93a2e'; c.beginPath(); c.arc(0, 0, 10, Math.PI, Math.PI*2); c.fill();
  c.fillStyle = '#ffd23e'; c.fillRect(-1.6, -22, 3.2, 13);
  c.restore();
}
