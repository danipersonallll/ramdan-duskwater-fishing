// fish-ai.js — the living lake: a visible school under the surface, the fish
// that noses your bobber, the bite window, and the fight (read the fish:
// reel while it rests, give line while it runs, or the tension snaps it).

import { SCENE_W, WATER_Y, dayT, advanceClock, landFish } from './state.js';
import { rollSpecies } from './species.js';
import { sfx } from './audio.js';

export function spawnSchool(g) {
  g.school = [];
  for (let i = 0; i < 9; i++) g.school.push(newSwimmer(g));
}
function newSwimmer(g, species) {
  const sp = species || rollSpecies(g.rng, g.spot, dayT(g), g.gear.bait);
  const dir = g.rng() < 0.5 ? 1 : -1;
  return {
    species: sp, x: 340 + g.rng() * (SCENE_W - 400), y: WATER_Y + 70 + g.rng() * 240,
    dir, speed: 14 + g.rng() * 26, size: sp.size[0] + g.rng() * (sp.size[1] - sp.size[0]),
    phase: g.rng() * 6.28, turnT: 2 + g.rng() * 5, kg: 0,
  };
}
export function makeCatch(g, species) {
  const sp = species || rollSpecies(g.rng, g.spot, dayT(g), g.gear.bait);
  const kg = sp.kg[0] + Math.pow(g.rng(), 1.6) * (sp.kg[1] - sp.kg[0]);
  return { species: sp, kg: Math.round(kg * 10) / 10, size: sp.size[0] + (kg - sp.kg[0]) / (sp.kg[1] - sp.kg[0]) * (sp.size[1] - sp.size[0]) };
}

export function splash(g, x, y, n = 16, col = 'rgba(220,240,255,') {
  for (let i = 0; i < n; i++) g.particles.push({
    x, y, vx: (g.rng() - 0.5) * 190, vy: -60 - g.rng() * 170,
    life: 0.45 + g.rng() * 0.4, r: 1.5 + g.rng() * 2.6, col,
  });
  g.ripples.push({ x, y: WATER_Y + 3, r: 6, life: 1 });
}

export function updateLake(g, dt) {
  for (const f of g.school) {
    f.phase += dt * (2 + f.speed / 18); f.turnT -= dt;
    const isAttracted = g.attracted === f && (g.phase === 'waiting' || g.phase === 'bite');
    if (isAttracted && g.bobber) {
      const tx = g.bobber.x, ty = WATER_Y + 34 + Math.sin(g.t * 2.2) * 7;
      f.dir = tx >= f.x ? 1 : -1;
      f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), dt * 62);
      f.y += (ty - f.y) * Math.min(1, dt * 2.4);
    } else {
      f.x += f.dir * f.speed * dt;
      f.y += Math.sin(f.phase * 0.7) * 9 * dt;
      if (f.turnT < 0) { f.turnT = 2.5 + g.rng() * 5; if (g.rng() < 0.55) f.dir *= -1; }
      if (f.x < 330) f.dir = 1; if (f.x > SCENE_W - 46) f.dir = -1;
      f.y = Math.max(WATER_Y + 46, Math.min(748, f.y));
    }
  }
  g.particles = g.particles.filter(p => (p.life -= dt) > 0);
  for (const p of g.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; }
  g.ripples = g.ripples.filter(r => (r.life -= dt * 0.55) > 0);
  for (const r of g.ripples) r.r += dt * 46;
}

// Called when the bobber lands: choose who is coming and when it will bite.
export function startWaiting(g) {
  g.phase = 'waiting'; g.phaseT = 0; g.nibbles = 0;
  const catchFish = makeCatch(g);
  g.pending = catchFish;
  let swimmer = g.school.find(f => f.species === catchFish.species);
  if (!swimmer) { swimmer = newSwimmer(g, catchFish.species); swimmer.size = catchFish.size; g.school.push(swimmer); }
  g.attracted = swimmer;
  const baitWait = [5.2, 4.0, 3.0, 2.1][g.gear.bait];
  g.biteAt = baitWait * (0.65 + g.rng() * 0.8);
  g.message = 'Watch the bobber. A nibble is not a bite…';
}

export function updateWaiting(g, dt) {
  g.phaseT += dt;
  const b = g.bobber; if (!b) return;
  b.bob = Math.sin(g.t * 2.4) * 2.2;
  const toBite = g.biteAt - g.phaseT;
  // Two teasing nibbles before the real plunge — mashing here scares it off.
  if (toBite < 1.5 && g.nibbles === 0) { g.nibbles = 1; b.dip = 7; sfx.nibble(); g.ripples.push({ x: b.x, y: WATER_Y + 3, r: 4, life: 0.8 }); }
  if (toBite < 0.7 && g.nibbles === 1) { g.nibbles = 2; b.dip = 10; sfx.nibble(); }
  b.dip = Math.max(0, (b.dip || 0) - dt * 26);
  if (toBite <= 0) {
    g.phase = 'bite'; g.phaseT = 0; b.dip = 22;
    splash(g, b.x, WATER_Y, 12); sfx.bite();
    g.message = 'BITE! Press SPACE — now!';
  }
}

export function tryHook(g) {
  if (g.phase === 'bite') {
    g.hooked = { ...g.pending, x: g.bobber.x, y: WATER_Y + 40, dir: -1, phase: 0, jump: 0 };
    g.phase = 'fight'; g.phaseT = 0; g.tension = 34;
    g.fightDist = Math.max(120, g.bobber.x - 300);
    g.fishMood = 'run'; g.moodT = 1.1; g.attracted = null;
    splash(g, g.hooked.x, WATER_Y, 22); sfx.hook(); g.shake = 5;
    g.message = 'Hooked! It is RUNNING — let go, let it tire…';
    return true;
  }
  if (g.phase === 'waiting') {           // struck at a nibble: fish gone
    g.phase = 'idle'; g.bobber = null; g.attracted = null; advanceClock(g, 0.12);
    g.message = 'Too soon — that was only a nibble. It spooked.';
    return true;
  }
  return false;
}

export function updateBite(g, dt) {
  g.phaseT += dt;
  if (g.bobber) g.bobber.dip = 22 - g.phaseT * 10;
  if (g.phaseT > 0.95) {
    g.phase = 'idle'; g.bobber = null; g.attracted = null; advanceClock(g, 0.12);
    g.message = 'Too late. The bobber pops back up, empty.';
  }
}

// Fight: mood flips run/rest. Holding (reeling) during a run spikes tension;
// reeling during rest pulls the fish in. Tension also bleeds off when idle.
export function updateFight(g, dt, holding) {
  const f = g.hooked; if (!f) return;
  g.phaseT += dt; f.phase += dt * 7; g.moodT -= dt;
  if (g.moodT <= 0) {
    g.fishMood = g.fishMood === 'run' ? 'rest' : 'run';
    const strong = f.species.fight;
    g.moodT = g.fishMood === 'run' ? 0.8 + g.rng() * 1.1 * strong : 1.0 + g.rng() * 1.2;
    if (g.fishMood === 'run' && g.rng() < 0.45) { f.jump = 1; splash(g, f.x, WATER_Y, 18); sfx.splash(); }
    g.message = g.fishMood === 'run' ? 'It RUNS — release! Tension kills line.' : 'It rests — HOLD to reel it in!';
  }
  const limit = [78, 92, 108, 128][g.gear.line];
  if (holding && g.fishMood === 'run') g.tension += dt * (52 + f.species.fight * 38);
  else if (holding) { g.tension += dt * 13; g.fightDist -= dt * (64 - f.species.fight * 16); if (Math.random() < 0.3) sfx.reel(); }
  else g.tension -= dt * (g.fishMood === 'run' ? 16 : 30);
  if (g.fishMood === 'run' && !holding) g.fightDist += dt * 13;   // it takes line back
  g.tension = Math.max(6, g.tension);
  f.jump = Math.max(0, f.jump - dt * 1.5);
  const targetX = 318 + g.fightDist;
  f.x += (targetX - f.x) * Math.min(1, dt * 3.2);
  f.y = WATER_Y + 36 + Math.sin(f.phase) * 12 - Math.sin(Math.min(1, f.jump) * Math.PI) * 92;
  f.dir = g.fishMood === 'run' ? 1 : -1;
  if (g.rng() < dt * 3) g.ripples.push({ x: f.x, y: WATER_Y + 3, r: 5, life: 0.8 });
  if (g.tension >= limit) {
    g.phase = 'idle'; g.hooked = null; g.bobber = null; advanceClock(g, 0.18);
    g.message = `SNAP! The ${f.species.name} took your line. Upgrade it in the shop.`;
    sfx.snap(); g.shake = 7; return;
  }
  if (g.fightDist <= 26) {
    splash(g, 330, WATER_Y, 30); sfx.splash(); sfx.coin(); g.shake = 4;
    landFish(g, { species: f.species, kg: f.kg, size: f.size });
    g.message = `${f.species.name} landed!`;
  }
}
