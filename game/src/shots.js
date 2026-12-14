// shots.js — deterministic screenshot states (?shot=cover|fight|catch|shop).
// Each builds a real mid-game moment through the game's own state, then
// freezes the clock so headless renders are identical every time.

import { WATER_Y, landFish, sellBasket } from './state.js';
import { spawnSchool, makeCatch, splash } from './fish-ai.js';
import { speciesById } from './state.js';

function seedLog(g, ids) {
  for (const id of ids) {
    const f = makeCatch(g, speciesById(id));
    f.value = Math.round(f.species.value * (0.8 + g.rng() * 0.7));
    g.basket.push(f); g.log.unshift(f); g.caughtToday++;
    if (!g.bestToday || f.value > g.bestToday.value) g.bestToday = f;
  }
}

export function applyShot(g, name) {
  g.frozen = true; g.t = 12.4;
  spawnSchool(g);
  if (name === 'cover') {
    g.clock = 17.65; g.spot = 1; g.coins = 86;
    g.gear = { rod: 1, line: 1, bait: 1 };
    seedLog(g, ['bluegill', 'trout', 'bass']);
    g.phase = 'waiting'; g.bobber = { x: 688, bob: 1.5, dip: 9 }; g.nibbles = 1;
    const trout = g.school[0]; trout.species = speciesById('trout'); trout.size = 36;
    trout.x = 652; trout.y = WATER_Y + 40; trout.dir = 1; g.attracted = trout;
    const bass = g.school[1]; bass.species = speciesById('bass'); bass.size = 42; bass.x = 470; bass.y = WATER_Y + 150; bass.dir = 1;
    const koi = g.school[2]; koi.species = speciesById('koi'); koi.size = 42; koi.x = 796; koi.y = WATER_Y + 196; koi.dir = -1;
    const rest = [['bluegill',392,150,1,22],['pike',560,268,-1,54],['catfish',712,300,1,48],['bluegill',452,300,-1,20],['trout',880,120,-1,30],['bluegill',640,170,-1,18]];
    rest.forEach(([id,x,dy,dir,size],i)=>{ const f=g.school[3+i]; if(!f) return; f.species=speciesById(id); f.x=x; f.y=WATER_Y+dy; f.dir=dir; f.size=size; });
    g.ripples.push({ x: 688, y: WATER_Y + 3, r: 26, life: 0.8 }, { x: 688, y: WATER_Y + 3, r: 48, life: 0.5 });
    g.message = 'A nibble… wait for the plunge. Golden koi cruise the reed bed at dusk.';
  } else if (name === 'fight') {
    g.clock = 18.3; g.spot = 1; g.coins = 86;
    g.gear = { rod: 1, line: 1, bait: 1 };
    seedLog(g, ['bluegill', 'trout']);
    const bass = makeCatch(g, speciesById('bass')); bass.kg = 3.1; bass.size = 46;
    g.phase = 'fight'; g.fishMood = 'run'; g.tension = 68; g.fightDist = 300;
    g.hooked = { ...bass, x: 618, y: WATER_Y - 34, dir: 1, phase: 2.2, jump: 0.55 };
    splash(g, 618, WATER_Y, 26); splash(g, 560, WATER_Y, 12);
    g.ripples.push({ x: 618, y: WATER_Y + 3, r: 34, life: 0.85 }, { x: 618, y: WATER_Y + 3, r: 62, life: 0.55 });
    g.message = 'A 3.1 kg bass is RUNNING — let go, or the line snaps!';
  } else if (name === 'catch') {
    g.clock = 18.05; g.spot = 1; g.coins = 112;
    g.gear = { rod: 1, line: 1, bait: 2 };
    seedLog(g, ['bluegill', 'bass', 'trout']);
    const koi = makeCatch(g, speciesById('koi')); koi.kg = 3.4; koi.size = 46;
    landFish(g, koi); g.phaseT = 1; g.clock = 18.05;
    splash(g, 340, WATER_Y, 18);
    g.message = 'Golden Koi landed!';
  } else if (name === 'shop') {
    g.clock = 19.4; g.spot = 2; g.coins = 386;
    g.gear = { rod: 1, line: 1, bait: 1 };
    seedLog(g, ['trout', 'catfish', 'bass', 'pike']);
    g.shopOpen = true; g.phase = 'idle';
    g.message = 'Dusk soon. Sell the basket and gear up for tomorrow.';
  }
  return g;
}
