// state.js — one day on the lake: clock, coins, basket, log, gear, shop.
// Phases: idle -> charging -> casting -> waiting -> bite -> fight -> landed.

import { SPECIES } from './species.js';

export const W = 1280, H = 800, SCENE_W = 952, WATER_Y = 438;
export const FISHER = { x: 196, y: WATER_Y - 6 };          // feet on the dock
export const ROD_TIP = { x: 292, y: 268 };                 // resting rod tip

export const GEAR = [
  { id:'rod',  name:'Rod',  tiers:['Bamboo Rod','Fiberglass Rod','Carbon Rod','Moonwood Rod'], prices:[0,90,240,520], effect:'farther casts' },
  { id:'line', name:'Line', tiers:['Twine 4kg','Mono 8kg','Braid 14kg','Silksteel 22kg'],       prices:[0,70,190,420], effect:'higher snap limit' },
  { id:'bait', name:'Bait', tiers:['Bread Crumb','Garden Worms','Glow Grubs','Golden Paste'],  prices:[0,80,210,460], effect:'rarer fish, faster bites' },
];

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

export function newGame(seed = 1) {
  const rng = makeRng(seed);
  return {
    rng, t: 0, phase: 'idle', phaseT: 0,
    day: 1, clock: 6.2,               // 06:12, fishes until 20:00
    coins: 24, basket: [], log: [], caughtToday: 0, earnedToday: 0, bestToday: null,
    spot: 0, gear: { rod: 0, line: 0, bait: 0 },
    power: 0, powerDir: 1, castFrom: null, castTo: null,
    bobber: null, hooked: null, tension: 0, fightDist: 0, fishMood: 'calm', moodT: 0,
    biteAt: 0, nibbles: 0, message: 'Hold SPACE to charge your cast — release to throw.',
    msgT: 0, landed: null, shopOpen: false, buttons: [], particles: [], ripples: [],
    school: [], attracted: null, shake: 0, dayOver: false, frozen: false,
  };
}

export const dayT = g => Math.min(1, Math.max(0, (g.clock - 6) / 14)); // 0 dawn .. 1 dusk
export function clockLabel(g) {
  const h = Math.floor(g.clock), m = Math.floor((g.clock - h) * 60);
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
}
export const basketValue = g => g.basket.reduce((s, f) => s + f.value, 0);

export function advanceClock(g, hours) {
  g.clock += hours;
  if (g.clock >= 20 && !g.dayOver) {
    g.dayOver = true; g.shopOpen = true;
    g.message = 'Dusk. The lake closes — sell the basket, upgrade, sleep.';
  }
}

export function landFish(g, fish) {
  fish.value = Math.round(fish.species.value * (0.7 + fish.kg / fish.species.kg[1] * 0.9));
  g.basket.push(fish); g.log.unshift(fish); g.caughtToday++;
  if (!g.bestToday || fish.value > g.bestToday.value) g.bestToday = fish;
  g.landed = fish; g.phase = 'landed'; g.phaseT = 0; g.hooked = null; g.bobber = null;
  advanceClock(g, 0.32);
}

export function sellBasket(g) {
  const v = basketValue(g);
  if (!v) return 0;
  g.coins += v; g.earnedToday += v; g.basket = [];
  return v;
}

export function buyGear(g, id) {
  const item = GEAR.find(x => x.id === id), tier = g.gear[id];
  if (tier >= 3) return 'max';
  const price = item.prices[tier + 1];
  if (g.coins < price) return 'poor';
  g.coins -= price; g.gear[id]++;
  return 'ok';
}

export function nextDay(g) {
  g.day++; g.clock = 6.2; g.caughtToday = 0; g.earnedToday = 0; g.bestToday = null;
  g.log = []; g.dayOver = false; g.shopOpen = false; g.phase = 'idle'; g.landed = null;
  g.message = `Day ${g.day}. Dawn on Duskwater — trout rise early at Rocky Point.`;
}

export function speciesById(id) { return SPECIES.find(s => s.id === id); }
