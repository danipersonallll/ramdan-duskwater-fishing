// species.js — the seven fish of Duskwater lake: shape, colours, value and
// where/when each one bites. Spots: 0 Old Dock, 1 Reed Bed, 2 Rocky Point.
// timeBias: 0 = dawn fish, 1 = dusk fish (matched against the day clock).

export const SPECIES = [
  { id:'bluegill', name:'Bluegill',      latin:'Lepomis macrochirus', shape:'round',  body:'#3f7f9e', belly:'#cfe3b8', fin:'#274b63', mark:'#f2b04e', size:[16,26], kg:[0.2,0.7],  value:6,   fight:0.25, spots:[3,4,1], timeBias:0.35, blurb:'A round little panfish with a sunny ear flap.' },
  { id:'trout',    name:'Rainbow Trout', latin:'Oncorhynchus mykiss', shape:'sleek',  body:'#7fae9b', belly:'#f3e6d4', fin:'#4c7263', mark:'#e56b8c', size:[26,40], kg:[0.6,2.2],  value:22,  fight:0.55, spots:[2,1,4], timeBias:0.2,  blurb:'A pink river-band flashes when it turns.' },
  { id:'bass',     name:'Largemouth Bass',latin:'Micropterus salmoides',shape:'deep', body:'#5d7d3c', belly:'#e8e4c4', fin:'#3c5527', mark:'#2e4420', size:[32,48], kg:[1.0,3.8],  value:34,  fight:0.75, spots:[3,5,2], timeBias:0.55, blurb:'All mouth and attitude. It jumps when hooked.' },
  { id:'catfish',  name:'Channel Catfish',latin:'Ictalurus punctatus', shape:'whisker',body:'#5b6472', belly:'#d8d5c8', fin:'#3d434e', mark:'#2c313a', size:[38,58], kg:[1.8,6.5],  value:46,  fight:0.85, spots:[4,2,3], timeBias:0.8,  blurb:'Whiskers taste the dark water first.' },
  { id:'pike',     name:'Northern Pike', latin:'Esox lucius',         shape:'long',   body:'#6d8f4e', belly:'#e6e0b8', fin:'#48632f', mark:'#f0e6a8', size:[46,68], kg:[2.0,7.5],  value:62,  fight:1.0,  spots:[1,5,3], timeBias:0.45, blurb:'A green torpedo with a duckbill jaw.' },
  { id:'koi',      name:'Golden Koi',    latin:'Cyprinus rubrofuscus',shape:'koi',    body:'#f2a93b', belly:'#ffe9bd', fin:'#e07b2a', mark:'#fff3d6', size:[34,50], kg:[1.5,4.5],  value:180, fight:0.7,  spots:[1,2,1], timeBias:0.65, blurb:'Rare. The lake keeps one gold coin swimming.', rare:true },
  { id:'eel',      name:'Moon Eel',      latin:'Anguilla luna',       shape:'eel',    body:'#8d9fc4', belly:'#e8ecf7', fin:'#5a6d99', mark:'#cfe0ff', size:[44,64], kg:[1.2,3.6],  value:140, fight:1.1,  spots:[1,1,3], timeBias:1.0,  blurb:'Only rises when the light is nearly gone.', rare:true },
];

export const SPOTS = [
  { name:'Old Dock',    hint:'Catfish & bluegill under the boards', key:'1' },
  { name:'Reed Bed',    hint:'Bass and pike hide in the green',     key:'2' },
  { name:'Rocky Point', hint:'Trout in the cold deep; eels at dusk',key:'3' },
];

// Pick a species weighted by spot, time of day (0 dawn .. 1 dusk) and bait tier.
export function rollSpecies(rng, spot, dayT, baitTier) {
  let total = 0; const weights = SPECIES.map(s => {
    const timeFit = 1.6 - Math.abs(s.timeBias - dayT) * 1.5;
    let w = s.spots[spot] * Math.max(0.15, timeFit);
    if (s.rare) w *= 0.16 + baitTier * 0.22;         // good bait tempts rarities
    total += w; return w;
  });
  let r = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) { r -= weights[i]; if (r <= 0) return SPECIES[i]; }
  return SPECIES[0];
}
