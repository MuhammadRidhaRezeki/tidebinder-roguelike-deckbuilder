// enemies.js — the drowned tower's inhabitants. Each foe has a move list;
// combat.js picks the next telegraphed intent from it (weighted, no move
// three times running), so the player can always plan around what is shown.

export const ENEMIES = {
  'silt-crab': { name:'Silt Crab', title:'It guards a door that rotted away', hp:[26,32], art:'crab', hue:18,
    moves:[ {kind:'attack', dmg:7, w:3}, {kind:'defend', block:8, w:2}, {kind:'attack', dmg:4, hits:2, w:2} ] },
  'lantern-eel': { name:'Lantern Eel', title:'Its light is not for you', hp:[24,30], art:'eel', hue:190,
    moves:[ {kind:'attack', dmg:4, hits:2, w:3}, {kind:'debuff', frayed:1, label:'Frayed', w:1}, {kind:'attack', dmg:9, w:2} ] },
  'drowned-bell': { name:'Drowned Bell', title:'It rings for ships that never came', hp:[30,36], art:'bell', hue:45,
    moves:[ {kind:'buff', might:2, label:'Might', w:2}, {kind:'attack', dmg:8, w:3}, {kind:'debuff', exposed:1, label:'Exposed', w:1} ] },
  'kelp-horror': { name:'Kelp Horror', title:'A garden that learned hunger', hp:[32,40], art:'kelp', hue:130,
    moves:[ {kind:'attack', dmg:6, brine:2, w:3}, {kind:'defend', block:10, heal:4, w:1}, {kind:'attack', dmg:11, w:2} ] },
  'gull-revenant': { name:'Gull Revenant', title:'It remembers every thrown stone', hp:[22,28], art:'gull', hue:210,
    moves:[ {kind:'attack', dmg:5, hits:2, w:3}, {kind:'attack', dmg:8, steal:12, w:2} ] },
  'barnacle-brute': { name:'Barnacle Brute', title:'Slow as the tide, twice as sure', hp:[42,50], art:'brute', hue:160,
    moves:[ {kind:'charge', label:'Charging…', w:2}, {kind:'attack', dmg:16, w:2}, {kind:'defend', block:12, w:1} ] },
  'mirror-wraith': { name:'Mirror Wraith', title:'Your reflection, one breath behind', hp:[34,42], art:'wraith', hue:265,
    moves:[ {kind:'debuff', exposed:2, label:'Exposed', w:2}, {kind:'attack', dmg:10, w:3}, {kind:'attack', dmg:5, hits:3, w:2} ] },
  'cannon-hermit': { name:'Cannon Hermit', title:'It found a bigger shell', hp:[40,48], art:'hermit', hue:28,
    moves:[ {kind:'defend', block:14, w:2}, {kind:'attack', dmg:14, w:3}, {kind:'buff', might:2, label:'Might', w:1} ] },
  'choir-of-hooks': { name:'Choir of Hooks', title:'They sing in rust and rope', hp:[36,44], art:'choir', hue:340,
    moves:[ {kind:'attack', dmg:6, hits:2, w:3}, {kind:'debuff', frayed:2, label:'Frayed', w:2}, {kind:'attack', dmg:12, w:2} ] },
  'glass-jelly': { name:'Glass Jelly', title:'Beautiful, in the way of knives', hp:[28,34], art:'jelly', hue:300,
    moves:[ {kind:'attack', dmg:7, brine:3, w:3}, {kind:'buff', might:1, block:8, label:'Might', w:2} ] },
  'tide-priest': { name:'Tide Priest', title:'It baptises in brine', hp:[38,46], art:'priest', hue:200,
    moves:[ {kind:'debuff', brine:3, label:'Brine', w:2}, {kind:'attack', dmg:11, w:3}, {kind:'buff', might:2, label:'Might', w:1} ] },
  'wreck-golem': { name:'Wreck Golem', title:'A ship that refused to sink', hp:[52,62], art:'golem', hue:95,
    moves:[ {kind:'attack', dmg:13, w:3}, {kind:'defend', block:16, w:2}, {kind:'attack', dmg:7, hits:2, w:2} ] },
  'rust-shark': { name:'Rust Shark', title:'It circles the stairwell', hp:[30,38], art:'shark', hue:8,
    moves:[ {kind:'attack', dmg:11, w:3}, {kind:'attack', dmg:6, hits:2, w:2}, {kind:'buff', might:1, label:'Might', w:1} ] },
  'drowned-scribe': { name:'Drowned Scribe', title:'Still finishing the log', hp:[28,36], art:'scribe', hue:230,
    moves:[ {kind:'curse', curse:'curse-sodden', label:'Sodden', w:2}, {kind:'attack', dmg:8, w:3}, {kind:'debuff', frayed:1, label:'Frayed', w:1} ] },
  'powder-keg': { name:'Powder Keg', title:'Do not shake', hp:[20,26], art:'keg', hue:32,
    moves:[ {kind:'charge', label:'Fizzing…', w:3}, {kind:'attack', dmg:9, w:2} ] },
  'abyssal-angler': { name:'Abyssal Angler', title:'Follow the light, it says', hp:[40,50], art:'angler', hue:255,
    moves:[ {kind:'drain', dmg:10, label:'Drain', w:3}, {kind:'debuff', exposed:2, label:'Exposed', w:2}, {kind:'attack', dmg:13, w:2} ] },
  'tide-witch': { name:'Tide Witch', title:'She bargains in breath', hp:[36,44], art:'witch', hue:165,
    moves:[ {kind:'curse', curse:'curse-doubt', label:'Doubt', w:2}, {kind:'attack', dmg:7, brine:3, w:3}, {kind:'buff', might:2, label:'Might', w:1} ] },
};

export const ELITES = {
  'tollkeeper': { name:'The Tollkeeper', title:'Elite — every crossing has a price', hp:[78,86], art:'tollkeeper', hue:40, elite:true,
    moves:[ {kind:'attack', dmg:12, steal:20, w:2}, {kind:'defend', block:16, w:2},
            {kind:'attack', dmg:7, hits:3, w:2}, {kind:'buff', might:2, label:'Might', w:1} ] },
  'mother-of-nets': { name:'Mother of Nets', title:'Elite — nothing leaves her harbour', hp:[84,94], art:'nets', hue:150, elite:true,
    moves:[ {kind:'debuff', frayed:2, exposed:1, label:'Frayed', w:2}, {kind:'attack', dmg:14, w:3},
            {kind:'attack', dmg:8, brine:3, w:2} ] },
  'glass-leviathan': { name:'Glass Leviathan', title:'Elite — a window into the deep', hp:[92,104], art:'leviathan', hue:195, elite:true,
    moves:[ {kind:'charge', label:'Charging…', w:2}, {kind:'attack', dmg:22, w:2},
            {kind:'attack', dmg:9, hits:2, w:2}, {kind:'defend', block:18, w:1} ] },
  'harbormaster': { name:'The Harbormaster', title:'Elite — no ship leaves unpaid', hp:[86,96], art:'harbormaster', hue:210, elite:true,
    moves:[ {kind:'summon', summon:'gull-revenant', label:'Calls gulls', w:2},
            {kind:'attack', dmg:13, steal:15, w:3}, {kind:'defend', block:15, w:2} ] },
  'siren-queen': { name:'The Siren Queen', title:'Elite — her song is a riptide', hp:[80,90], art:'siren', hue:320, elite:true,
    moves:[ {kind:'curse', curse:'curse-regret', label:'Regret', w:2},
            {kind:'drain', dmg:12, label:'Drain', w:3}, {kind:'attack', dmg:8, hits:2, w:2} ] },
};

export const BOSSES = [
  { id:'ninth-bell', name:'Warden of the Ninth Bell', title:'Boss of the Sunken Stair', hp:118, art:'warden', hue:42, boss:true,
    moves:[ {kind:'attack', dmg:13, w:3}, {kind:'buff', might:2, label:'Might', w:1},
            {kind:'attack', dmg:7, hits:3, w:2}, {kind:'debuff', exposed:2, label:'Exposed', w:1} ],
    enrage:{ at:0.5, might:3, note:'The Ninth Bell tolls — the Warden gains 3 Might!' } },
  { id:'cartographer', name:'The Drowned Cartographer', title:'Boss of the Flooded Archive', hp:152, art:'cartographer', hue:215, boss:true,
    moves:[ {kind:'debuff', frayed:2, brine:2, label:'Frayed', w:2}, {kind:'attack', dmg:16, w:3},
            {kind:'attack', dmg:9, hits:2, w:2}, {kind:'defend', block:20, w:1},
            {kind:'summon', summon:'drowned-scribe', label:'Summons a scribe', w:1} ],
    enrage:{ at:0.5, might:3, note:'The Cartographer redraws the coast — 3 Might!' } },
  { id:'mother-below', name:'THE MOTHER BELOW', title:'The tide itself, wearing a crown', hp:196, art:'mother', hue:275, boss:true,
    moves:[ {kind:'attack', dmg:18, w:3}, {kind:'attack', dmg:10, hits:3, w:2},
            {kind:'debuff', exposed:2, brine:3, label:'Exposed', w:2}, {kind:'buff', might:3, label:'Might', w:1},
            {kind:'charge', label:'The sea draws breath…', w:1},
            {kind:'summon', summon:'glass-jelly', label:'Calls her children', w:1},
            {kind:'drain', dmg:14, label:'Drain', w:1} ],
    enrage:{ at:0.45, might:4, note:'THE MOTHER BELOW rises — 4 Might!' } },
];

export const ACTS = [
  { name:'Act I — The Sunken Stair', foePool:['silt-crab','lantern-eel','drowned-bell','kelp-horror','gull-revenant','barnacle-brute','rust-shark','powder-keg'],
    elitePool:['tollkeeper','mother-of-nets','harbormaster'] },
  { name:'Act II — The Flooded Archive', foePool:['mirror-wraith','cannon-hermit','choir-of-hooks','glass-jelly','tide-priest','kelp-horror','barnacle-brute','drowned-scribe','rust-shark'],
    elitePool:['mother-of-nets','glass-leviathan','harbormaster'] },
  { name:'Act III — The Lightless Deep', foePool:['wreck-golem','mirror-wraith','tide-priest','choir-of-hooks','cannon-hermit','glass-jelly','abyssal-angler','tide-witch','drowned-scribe'],
    elitePool:['glass-leviathan','tollkeeper','siren-queen'] },
];

/** Encounter tables: how many foes, and which, for a node kind in an act. */
export function encounterFor(rng, act, kind, floor = 99) {
  if (kind === 'boss') return [BOSSES[act].id];
  if (kind === 'elite') {
    const pool = ACTS[act].elitePool;
    return [pool[Math.floor(rng() * pool.length)]];
  }
  const pool = ACTS[act].foePool;
  // The very first room is a single foe: learn intents against one
  // bubble before the tower starts doubling up.
  if (act === 0 && floor === 0) return [pool[Math.floor(rng() * pool.length)]];
  const roll = rng();
  const count = roll < 0.46 ? 1 : roll < 0.9 ? 2 : 3;
  const foes = [];
  for (let i = 0; i < count; i++) foes.push(pool[Math.floor(rng() * pool.length)]);
  return foes;
}

export function foeDef(id) {
  return ENEMIES[id] || ELITES[id] || BOSSES.find(b => b.id === id);
}
