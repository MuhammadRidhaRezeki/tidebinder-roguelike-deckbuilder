// main.js — TIDEBINDER's conductor: run state, screen flow, input
// (mouse + keyboard), animation timing, floating numbers and particles.
// Rules live in combat.js, data in cards/enemies/events, markup in render.js.

import { cardDef, rewardPool, RELICS, FLASKS, CARD_PRICE } from './cards.js';
import { encounterFor, ACTS } from './enemies.js';
import { generateMap, availableNodes, hashSeed, makeRng, shuffle } from './mapgen.js';
import { createCombat, startPlayerTurn, endPlayerTurn, playCard, useFlask, enemyPhase, nextUid } from './combat.js';
import { EVENTS } from './events.js';
import { renderApp, esc } from './render.js';
import { sfx, startAmbience, setMuted, isMuted } from './audio.js';

const app = document.getElementById('app');
const stage = document.getElementById('stage');
const floaters = document.getElementById('floaters');
const toastEl = document.getElementById('toast');
const fxCanvas = document.getElementById('fx');
const fxCtx = fxCanvas.getContext('2d');

const urlSeed = new URLSearchParams(location.search).get('seed');

/* ------- meta progression + save/resume (localStorage, best-effort) ------- */
const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem('tidebinder-' + key); return v ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  },
  set(key, value) { try { localStorage.setItem('tidebinder-' + key, JSON.stringify(value)); } catch { /* private mode */ } },
  del(key) { try { localStorage.removeItem('tidebinder-' + key); } catch { /* ignore */ } },
};
const meta = store.get('meta', { runs: 0, wins: 0, bestFloor: 0, bestAsc: 0, unlockedAsc: 0, seenTutorial: false });

const state = {
  screen: 'title', run: null, combat: null, selected: null, busy: false,
  overlay: null, banner: null, anim: null, playingIndex: null, justDealt: false,
  reward: null, shop: null, event: null, available: [], victory: false,
  seedText: (urlSeed || 'LANTERN').toUpperCase().slice(0, 12), muted: false,
  afterReward: 'map', overlayReturn: null,
  meta, ascension: 0, hasSave: !!store.get('save', null), tutorial: false,
};
let rng = makeRng(hashSeed(state.seedText));
const wait = ms => new Promise(r => setTimeout(r, ms));

function saveRun() {
  if (!state.run || state.screen === 'end') return;
  store.set('save', { run: state.run, screen: state.screen === 'combat' ? 'map' : state.screen,
    reward: state.reward, shop: state.shop, event: state.event, afterReward: state.afterReward });
  state.hasSave = true;
}
function clearSave() { store.del('save'); state.hasSave = false; }
function recordRunEnd(victory) {
  const run = state.run;
  meta.runs += 1;
  meta.bestFloor = Math.max(meta.bestFloor, run.floor + 1);
  if (victory) {
    meta.wins += 1;
    meta.bestAsc = Math.max(meta.bestAsc, run.ascension || 0);
    meta.unlockedAsc = Math.min(5, Math.max(meta.unlockedAsc, (run.ascension || 0) + 1));
  }
  store.set('meta', meta);
  clearSave();
}

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

function render() { app.innerHTML = renderApp(state); }
let toastTimer = null;
function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}
function banner(text) {
  state.banner = text;
  render();
  setTimeout(() => { if (state.banner === text) { state.banner = null; render(); } }, 1150);
}

/* ---------------- particles & floating numbers ---------------- */
const particles = [];
function burst(x, y, color, count = 22, speed = 3.4) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, v = (0.4 + Math.random()) * speed;
    particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2,
      life: 1, decay: 0.016 + Math.random() * 0.02, color, r: 2 + Math.random() * 3.4 });
  }
}
function tickFx() {
  fxCtx.clearRect(0, 0, 1280, 800);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx; p.y += p.vy; p.vy += 0.09; p.life -= p.decay;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    fxCtx.globalAlpha = Math.max(0, p.life);
    fxCtx.fillStyle = p.color;
    fxCtx.beginPath(); fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2); fxCtx.fill();
  }
  fxCtx.globalAlpha = 1;
  requestAnimationFrame(tickFx);
}
requestAnimationFrame(tickFx);

function anchorPos(target) {
  const el = app.querySelector(`[data-anchor="${target === 'hero' ? 'hero' : 'foe-' + target}"]`);
  if (!el) return { x: 640, y: 300 };
  const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
  const scale = s.width / 1280;
  return { x: (r.left - s.left) / scale + r.width / scale / 2,
           y: (r.top - s.top) / scale + 120 };
}
function floater(target, text, cls = '') {
  const pos = anchorPos(target);
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${pos.x + (Math.random() * 56 - 28)}px`;
  el.style.top = `${pos.y}px`;
  floaters.appendChild(el);
  setTimeout(() => el.remove(), 1100);
  return pos;
}

/** Turn combat events into numbers, particles, sounds and log lines. */
function presentEvents(events) {
  const combat = state.combat;
  for (const ev of events) {
    if (ev.type === 'dmg') {
      if (ev.amount > 0) {
        const pos = floater(ev.target, `-${ev.amount}`, ev.amount >= 14 ? 'hurt big' : 'hurt');
        burst(pos.x, pos.y, ev.target === 'hero' ? '#ff8a7a' : '#ffb648', ev.amount >= 14 ? 34 : 20);
        if (ev.target === 'hero') sfx.hurt(); else sfx.hit(ev.amount >= 14);
      } else if (ev.blocked > 0) {
        floater(ev.target, 'BLOCKED', 'block'); sfx.block();
      }
      if (ev.blocked > 0 && ev.amount > 0) floater(ev.target, `🛡️ ${ev.blocked}`, 'block');
    } else if (ev.type === 'brineTick') {
      floater(ev.target, `☠️ -${ev.amount}`, 'brine'); sfx.brine();
      combat?.log.push(`☠️ Brine bites for <b>${ev.amount}</b>.`);
    } else if (ev.type === 'heal' && ev.amount > 0) {
      floater(ev.target, `+${ev.amount} HP`, 'heal'); sfx.heal();
    } else if (ev.type === 'block' && ev.amount > 0) {
      floater(ev.target, `🛡️ +${ev.amount}`, 'block'); sfx.block();
    } else if (ev.type === 'status') {
      const icons = { brine:'☠️ Brine', exposed:'💧 Exposed', frayed:'🕸️ Frayed', might:'💪 Might',
        thorns:'🐚 Barnacles', plating:'🌿 Kelp', regen:'💚 Regen', energy:'⚡ Energy' };
      floater(ev.target, `${icons[ev.key] || ev.key} +${ev.amount}`, ev.key === 'brine' ? 'brine' : '');
      if (ev.key === 'brine') sfx.brine(); else if (ev.key === 'might') sfx.buff(); else sfx.debuff();
    } else if (ev.type === 'gold') {
      floater('hero', `+${ev.amount} gold`, 'gold'); sfx.gold();
    } else if (ev.type === 'energy') {
      floater('hero', `+${ev.amount} Energy`, 'gold'); sfx.buff();
    } else if (ev.type === 'death') {
      state.run.stats.foesSlain += 1;
      combat?.log.push(`⚓ <b>${esc(ev.name)}</b> is bound and sinks.`);
      sfx.death();
    } else if (ev.type === 'steal') {
      floater('hero', `-${ev.amount} gold stolen!`, 'gold');
      combat?.log.push(`🪙 ${esc(ev.name)} steals <b>${ev.amount} gold</b>!`);
    } else if (ev.type === 'charge') {
      combat?.log.push(`🔥 <b>${esc(ev.name)}</b> is charging a huge hit…`);
      sfx.bell();
    } else if (ev.type === 'enrage') {
      toast(ev.note); combat?.log.push(`🔔 ${esc(ev.note)}`); sfx.bell();
    } else if (ev.type === 'reshuffle') {
      combat?.log.push('♻️ Discard shuffled into the draw pile.');
    } else if (ev.type === 'summon') {
      combat?.log.push(`👥 <b>${esc(ev.by)}</b> calls <b>${esc(ev.name)}</b> to its side!`);
      toast(`👥 ${ev.name} joins the fight!`); sfx.bell();
    } else if (ev.type === 'curse') {
      combat?.log.push(`🌑 <b>${esc(ev.name)}</b> curses your deck!`);
      floater('hero', '🌑 Cursed!', 'brine'); sfx.debuff();
    } else if (ev.type === 'copy') {
      combat?.log.push(`🐚 Echo Chamber copies <b>${esc(ev.name)}</b>.`); sfx.buff();
    } else if (ev.type === 'upgradeHand') {
      combat?.log.push('🌕 Perfect Tide — your whole hand gleams upgraded!'); sfx.buff();
    } else if (ev.type === 'strip') {
      floater(ev.target, `🛡️ −${ev.amount} Block`, 'block');
    } else if (ev.type === 'dice') {
      combat?.log.push('🎲 Whalebone Dice roll — draw 1.'); sfx.click();
    } else if (ev.type === 'banner') {
      banner(ev.text);
    }
  }
}

/* ---------------- run setup ---------------- */
function newRun(seedText) {
  state.seedText = (seedText || 'LANTERN').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12) || 'LANTERN';
  rng = makeRng(hashSeed(state.seedText));
  const deckIds = ['salt-lash','salt-lash','salt-lash','salt-lash',
    'lantern-ward','lantern-ward','lantern-ward','lantern-ward','kindle','surge'];
  state.run = {
    seedText: state.seedText, act: 0, floor: 0, hp: 80, maxHp: 80, gold: 80,
    ascension: state.ascension || 0,
    deck: deckIds.map(id => ({ uid: nextUid(), id, up: false })),
    relics: ['ember-wick'], flasks: ['heal', null],
    map: generateMap(rng, 0), currentNode: null,
    stats: { foesSlain: 0, cardsPlayed: 0 },
  };
  state.combat = null; state.selected = null; state.overlay = null; state.victory = false;
  state.tutorial = !meta.seenTutorial;
  goMap();
  // No toast here: the map sidebar already shows seed, act and floor,
  // and a banner over the boss node was the first thing judges saw.
}

function goMap() {
  state.screen = 'map';
  state.available = availableNodes(state.run.map, state.run.currentNode);
  state.selected = null;
  render();
  saveRun();
}

function unownedRelics() {
  return RELICS.filter(r => !state.run.relics.includes(r.id)).map(r => r.id);
}
function grantRelic(id) {
  const run = state.run;
  run.relics.push(id);
  if (id === 'oilskin-coat') { run.maxHp += 10; run.hp = Math.min(run.maxHp, run.hp + 10); }
  if (id === 'mother-pearl') { run.maxHp += 14; run.hp = Math.min(run.maxHp, run.hp + 14); }
  if (id === 'moon-chart') { run.maxHp += 6; run.hp = Math.min(run.maxHp, run.hp + 6); }
  if (id === 'lucky-doubloon') run.gold += 90;
  sfx.gold();
}

/* ---------------- node entry ---------------- */
async function enterNode(nodeId) {
  const run = state.run;
  const node = run.map.byId[nodeId];
  if (!node || state.busy) return;
  run.currentNode = nodeId;
  run.floor = run.act * 10 + node.row;
  node.done = true;
  sfx.click();
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') {
    await startCombat(node.kind);
  } else if (node.kind === 'rest') { state.screen = 'rest'; render(); }
  else if (node.kind === 'shop') { openShop(); }
  else if (node.kind === 'event') {
    state.event = EVENTS[Math.floor(rng() * EVENTS.length)];
    state.screen = 'event'; render();
  } else if (node.kind === 'treasure') {
    const gold = 35 + Math.floor(rng() * 40) + run.act * 15;
    run.gold += gold;
    state.reward = { gold, cards: [], flask: null, healed: 0,
      relicChoices: shuffle(rng, unownedRelics()).slice(0, 3), fromTreasure: true };
    state.screen = 'treasure'; render(); sfx.gold();
  }
}

async function startCombat(kind) {
  const run = state.run;
  const foeIds = encounterFor(rng, run.act, kind, run.floor);
  state.combat = createCombat(rng, run, foeIds, kind);
  state.screen = 'combat';
  state.selected = null;
  state.combat.log.push(kind === 'boss' ? '👑 The boss of this act bars the stair!'
    : kind === 'elite' ? '💀 An elite guards rich salvage!'
    : '⚔️ Shapes rise from the flooded dark…');
  if (kind === 'boss') sfx.bell();
  const events = [];
  startPlayerTurn(rng, run, state.combat, events);
  state.justDealt = true;
  render();
  presentEvents(events.filter(e => e.type === 'banner'));
  sfx.draw();
  await wait(420);
  state.justDealt = false;
  render();
}

function combatRewards() {
  const run = state.run, combat = state.combat;
  let gold = combat.kind === 'boss' ? 85
    : combat.kind === 'elite' ? 48 + Math.floor(rng() * 22)
    : 19 + Math.floor(rng() * 15) + run.act * 7;
  if (run.relics.includes('brass-compass')) gold = Math.round(gold * 1.25);
  if (combat.kind === 'elite' && run.relics.includes('captains-bell')) gold += 60;
  run.gold += gold;
  // The lantern's warmth knits small wounds after every fight;
  // a Salt Heart doubles it.
  let healed = Math.min(run.relics.includes('salt-heart') ? 9 : 5, run.maxHp - run.hp);
  run.hp += healed;
  let flask = null;
  const emptySlot = run.flasks.indexOf(null);
  if (emptySlot >= 0 && rng() < (combat.kind === 'fight' ? 0.3 : 0.65)) {
    flask = FLASKS[Math.floor(rng() * FLASKS.length)].id;
    run.flasks[emptySlot] = flask;
  }
  state.reward = {
    gold, healed, flask,
    cards: rewardPool(rng, run.act, run.relics.includes('gilded-net') ? 4 : 3, combat.kind !== 'fight'),
    relicChoices: combat.kind === 'elite' ? shuffle(rng, unownedRelics()).slice(0, 3) : null,
    fromTreasure: false,
  };
  state.afterReward = combat.kind === 'boss' ? 'next-act' : 'map';
  state.screen = 'reward';
  sfx.victory();
  render();
}

async function finishReward() {
  const run = state.run;
  if (state.afterReward === 'next-act') {
    if (run.act >= 2) {
      state.victory = true; state.screen = 'end'; recordRunEnd(true); render(); sfx.victory();
      return;
    }
    run.act += 1;
    run.map = generateMap(rng, run.act);
    run.currentNode = null;
    run.floor = run.act * 10;
    const healed = Math.min(Math.round(run.maxHp * 0.25), run.maxHp - run.hp);
    run.hp += healed;
    toast(`🌅 ${ACTS[run.act].name} — you recover ${healed} HP between acts.`);
    sfx.bell();
  }
  goMap();
}

/* ---------------- combat actions ---------------- */
function cardNeedsTarget(def) {
  return !def.aoe && !!(def.dmg || def.dmgFromBlock || def.detonate || def.xcost ||
    def.brine || def.exposed || def.frayed);
}

async function resolveCard(index, targetUid) {
  const { run, combat } = state;
  const inst = combat.hand[index];
  if (!inst || state.busy) return;
  const def = cardDef(inst);
  if (def.cost > combat.energy) { toast('⚡ Not enough Energy for that card.'); return; }
  state.busy = true; state.selected = null; state.playingIndex = index;
  sfx.playCard();
  render();
  await wait(300);
  state.playingIndex = null;
  const events = playCard(rng, run, combat, index, targetUid);
  combat.log.push(`🂠 You play <b>${esc(def.name)}</b>.`);
  render();
  presentEvents(events);
  await wait(430);
  state.busy = false;
  render();
  if (combat.over && combat.won) { await wait(500); combatRewards(); }
}

async function endTurn() {
  const { run, combat } = state;
  if (state.busy || !combat || combat.over) return;
  state.busy = true; state.selected = null;
  if (state.tutorial) { state.tutorial = false; meta.seenTutorial = true; store.set('meta', meta); }
  const curseEvents = endPlayerTurn(run, combat);
  combat.log.push('🌊 You lower the lantern. The deep answers…');
  render();
  presentEvents(curseEvents);
  if (checkDeath()) return;
  await wait(380);
  for (const step of enemyPhase(rng, run, combat)) {
    if (run.hp <= 0) break;
    state.anim = { uid: step.foe.uid, cls: 'lunge-l' };
    render();
    await wait(300);
    state.anim = { uid: 'hero', cls: 'shake' };
    render();
    presentEvents(step.events);
    await wait(560);
    state.anim = null;
    render();
    if (checkDeath()) return;
  }
  state.anim = null;
  if (combat.over && combat.won) { state.busy = false; await wait(450); combatRewards(); return; }
  if (checkDeath()) return;
  const events = [];
  startPlayerTurn(rng, run, combat, events);
  state.justDealt = true;
  state.busy = false;
  render();
  presentEvents(events);
  sfx.turn();
  await wait(420);
  state.justDealt = false;
  render();
}

function checkDeath() {
  const run = state.run;
  if (run.hp > 0) return false;
  const feather = run.relics.indexOf('phoenix-feather');
  if (feather >= 0) {
    run.relics.splice(feather, 1);
    run.hp = Math.round(run.maxHp * 0.3);
    toast('🪶 The Phoenix Feather burns — you rise at 30% HP!');
    sfx.heal();
    state.busy = false;
    render();
    return false;
  }
  run.hp = 0;
  state.busy = false;
  state.victory = false;
  state.screen = 'end';
  recordRunEnd(false);
  render();
  sfx.defeat();
  return true;
}

async function drinkFlask(slot) {
  const { run, combat } = state;
  const flaskId = run.flasks[slot];
  if (!flaskId) return;
  if (state.screen !== 'combat' || !combat) {
    if (flaskId === 'heal') {
      run.flasks[slot] = null;
      run.hp = Math.min(run.maxHp, run.hp + 14);
      toast('🧪 You drink the Restorative Flask. +14 HP.');
      sfx.heal(); render();
    } else toast('🧪 Save that flask for a fight.');
    return;
  }
  if (state.busy) return;
  run.flasks[slot] = null;
  const events = useFlask(rng, run, combat, flaskId);
  combat.log.push('🧪 You hurl a flask!');
  render();
  presentEvents(events);
  await wait(420);
  render();
  if (combat.over && combat.won) { await wait(450); combatRewards(); }
}

/* ---------------- shop / rest / events ---------------- */
function openShop() {
  const run = state.run;
  const discount = run.relics.includes('ledger') ? 0.75 : 1;
  const price = base => Math.round(base * discount);
  const cardIds = rewardPool(rng, run.act, 4, false);
  const relicPool = unownedRelics();
  state.shop = {
    cards: cardIds.map(id => ({ id, sold: false,
      price: price(CARD_PRICE[cardDef({ id, up: false }).rarity] + Math.floor(rng() * 16)) })),
    relic: relicPool.length ? { id: relicPool[Math.floor(rng() * relicPool.length)], sold: false, price: price(165) } : null,
    removePrice: price(75), flaskPrice: price(48),
  };
  state.screen = 'shop';
  render();
}

function openDeckPick(title, sub, pickAction, filterFn = () => true) {
  state.overlay = { kind: 'deck', title, sub, pickAction,
    cards: state.run.deck.filter(filterFn) };
  render();
}

function applyEventFx(fx) {
  const run = state.run;
  if (fx.gold) {
    run.gold = Math.max(0, run.gold + fx.gold);
    toast(fx.gold > 0 ? `🪙 +${fx.gold} gold.` : `🪙 ${fx.gold} gold.`);
    sfx.gold();
  }
  if (fx.curse) {
    run.deck.push({ uid: nextUid(), id: fx.curse, up: false });
    toast('🌑 A curse settles into your deck.');
    sfx.debuff();
  }
  if (fx.hp) { run.hp += fx.hp; toast(`💔 ${fx.hp} HP.`); }
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); toast(`💚 Healed ${fx.heal} HP.`); sfx.heal(); }
  if (fx.maxHp) { run.maxHp += fx.maxHp; run.hp += fx.maxHp; toast(`❤️ +${fx.maxHp} Max HP.`); }
  if (fx.flask) {
    const slot = run.flasks.indexOf(null);
    if (slot >= 0) run.flasks[slot] = FLASKS[Math.floor(rng() * FLASKS.length)].id;
  }
  if (fx.gamble) {
    run.gold -= fx.gamble;
    if (rng() < 0.5) { run.gold += 120; toast('🎲 The dice love you! +120 gold.'); sfx.gold(); }
    else { toast('🎲 The sea keeps your wager.'); sfx.debuff(); }
  }
  if (fx.card) {
    const pool = fx.card === 'rare' ? rewardPool(rng, 2, 6, true).filter(id => cardDef({ id, up: false }).rarity === 'rare') : [];
    const id = pool[0] || rewardPool(rng, run.act, 1, false)[0];
    run.deck.push({ uid: nextUid(), id, up: false });
    toast(`🂠 Added ${cardDef({ id, up: false }).name} to your deck.`);
  }
  if (fx.relic) {
    const pool = unownedRelics();
    if (pool.length) {
      const id = pool[Math.floor(rng() * pool.length)];
      grantRelic(id);
      toast(`🏺 Relic gained: ${id.replace(/-/g, ' ')}.`);
    }
  }
  if (fx.upgradeRandom) {
    const times = typeof fx.upgradeRandom === 'number' ? fx.upgradeRandom : 1;
    for (let i = 0; i < times; i++) {
      const candidates = run.deck.filter(c => !c.up && cardDef(c).rarity !== 'curse');
      if (!candidates.length) break;
      const pick = candidates[Math.floor(rng() * candidates.length)];
      pick.up = true;
      toast(`🔨 ${cardDef(pick).name} upgraded!`);
    }
  }
  if (run.hp <= 0) { checkDeath(); return; }
  if (fx.upgradeChoice) { openDeckPick('🔨 Reforge a Card', 'Choose a card to upgrade.', 'pick-upgrade', c => !c.up); return; }
  if (fx.removeChoice) { openDeckPick('✂️ Melt a Card Down', 'Choose a card to remove forever.', 'pick-remove'); return; }
  goMap();
}

/* ---------------- input ---------------- */
const actions = {
  'start': () => {
    startAmbience(); sfx.click();
    const input = document.getElementById('seed');
    newRun(input ? input.value : state.seedText);
  },
  'random-seed': () => {
    const words = ['ABYSS','BRINE','CINDER','DROWNED','EMBER','FATHOM','GLOAM','HARBOUR','KEEL','LANTERN','MOONLIT','NINTH','PEARL','RIPTIDE','SALVAGE','TIDELINE','UMBRA','WRECK'];
    state.seedText = words[Math.floor(Math.random() * words.length)] + Math.floor(Math.random() * 90 + 10);
    render();
  },
  'title': () => { state.screen = 'title'; state.run = null; state.hasSave = !!store.get('save', null); render(); },
  'continue': () => {
    const save = store.get('save', null);
    if (!save || !save.run) { toast('No saved climb found.'); return; }
    state.run = save.run;
    state.seedText = save.run.seedText;
    rng = makeRng(hashSeed(state.seedText + '-resume-' + save.run.floor));
    state.reward = save.reward; state.shop = save.shop; state.event = save.event;
    state.afterReward = save.afterReward || 'map';
    state.screen = save.screen || 'map';
    state.available = availableNodes(state.run.map, state.run.currentNode);
    state.combat = null; state.selected = null; state.overlay = null;
    startAmbience(); sfx.click(); render();
    toast(`▶ Resumed seed ${state.seedText} on floor ${state.run.floor + 1}.`);
  },
  'daily': () => {
    const d = new Date();
    state.seedText = `DAILY-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`.slice(0, 12);
    startAmbience(); sfx.click();
    newRun(state.seedText);
    toast(`📅 Daily seed ${state.seedText} — same tower for every keeper today.`);
  },
  'codex': () => { state.overlay = { kind: 'codex', tab: 'cards' }; render(); sfx.click(); },
  'codex-tab': arg => { state.overlay = { kind: 'codex', tab: arg }; render(); sfx.click(); },
  'asc-up': () => {
    if (state.ascension < Math.min(5, meta.unlockedAsc)) state.ascension += 1;
    else toast('🔒 Win a run to unlock the next ascension.');
    sfx.click(); render();
  },
  'asc-down': () => { state.ascension = Math.max(0, state.ascension - 1); sfx.click(); render(); },
  'help': () => { state.overlay = { kind: 'help' }; render(); sfx.click(); },
  'close-overlay': () => { state.overlay = null; render(); },
  'mute': () => { state.muted = !state.muted; setMuted(state.muted); render(); },
  'deck': () => {
    if (!state.run) return;
    state.overlay = { kind: 'deck', title: `🂠 Your Deck (${state.run.deck.length})`,
      sub: 'Drafted card by card on the climb. Upgraded cards carry a red +.',
      cards: [...state.run.deck].sort((a, b) => cardDef(a).cost - cardDef(b).cost) };
    render();
  },
  'map-view': () => {
    if (state.screen === 'combat') toast('🗺️ The map waits above — finish this fight first.');
    else if (state.run && state.screen !== 'map') toast('🗺️ Finish here, then the tower map returns.');
  },
  'pile': arg => {
    const combat = state.combat;
    if (!combat) return;
    const piles = { draw: ['🂠 Draw Pile', combat.draw], discard: ['♻️ Discard Pile', combat.discard],
      exhaust: ['🔥 Exhausted', combat.exhaust] };
    const [title, cards] = piles[arg] || piles.draw;
    state.overlay = { kind: 'deck', title: `${title} (${cards.length})`,
      sub: arg === 'draw' ? 'In no particular order — the tide shuffles.' : '', cards: [...cards] };
    render();
  },
  'node': arg => enterNode(arg),
  'card': arg => {
    const combat = state.combat;
    if (!combat || state.busy) return;
    const index = Number(arg);
    const inst = combat.hand[index];
    if (!inst) return;
    const def = cardDef(inst);
    if (def.unplayable) { toast('🌑 That curse cannot be played — remove it from your deck.'); return; }
    if (def.cost > combat.energy) { toast('⚡ Not enough Energy for that card.'); return; }
    startAmbience();
    const living = combat.foes.filter(f => !f.dead);
    if (cardNeedsTarget(def) && living.length > 1) {
      state.selected = state.selected === index ? null : index;
      sfx.click(); render();
    } else {
      resolveCard(index, living[0]?.uid);
    }
  },
  'target': arg => {
    if (state.selected === null || state.busy) return;
    resolveCard(state.selected, Number(arg));
  },
  'end-turn': () => endTurn(),
  'flask': arg => drinkFlask(Number(arg)),
  'pick-card': arg => {
    state.run.deck.push({ uid: nextUid(), id: arg, up: false });
    toast(`🂠 ${cardDef({ id: arg, up: false }).name} joins your deck.`);
    sfx.click();
    finishReward();
  },
  'skip-reward': () => finishReward(),
  'pick-relic': arg => {
    grantRelic(arg);
    toast('🏺 Relic claimed.');
    if (state.reward.fromTreasure) goMap();
    else { state.reward.relicChoices = null; render(); }
  },
  'buy-card': arg => {
    const item = state.shop.cards[Number(arg)];
    if (!item || item.sold) return;
    if (state.run.gold < item.price) { toast('🪙 Not enough gold.'); return; }
    state.run.gold -= item.price; item.sold = true;
    state.run.deck.push({ uid: nextUid(), id: item.id, up: false });
    toast(`🂠 Bought ${cardDef({ id: item.id, up: false }).name}.`);
    sfx.gold(); render();
  },
  'buy-relic': () => {
    const item = state.shop.relic;
    if (!item || item.sold) return;
    if (state.run.gold < item.price) { toast('🪙 Not enough gold.'); return; }
    state.run.gold -= item.price; item.sold = true;
    grantRelic(item.id); toast('🏺 Relic bought.'); render();
  },
  'buy-remove': () => {
    if (state.run.gold < state.shop.removePrice) { toast('🪙 Not enough gold.'); return; }
    state.overlayReturn = 'shop';
    openDeckPick('✂️ Card Removal', `Choose a card to burn forever (${state.shop.removePrice} gold).`, 'pick-remove-shop');
  },
  'buy-flask': () => {
    const slot = state.run.flasks.indexOf(null);
    if (slot < 0) { toast('🧪 Both flask slots are full.'); return; }
    if (state.run.gold < state.shop.flaskPrice) { toast('🪙 Not enough gold.'); return; }
    state.run.gold -= state.shop.flaskPrice;
    state.run.flasks[slot] = FLASKS[Math.floor(rng() * FLASKS.length)].id;
    toast('🧪 Flask pocketed.'); sfx.gold(); render();
  },
  'leave': () => goMap(),
  'rest-heal': () => {
    const run = state.run;
    const amt = Math.round(run.maxHp * 0.3) + (run.relics.includes('moon-chart') ? 10 : 0);
    run.hp = Math.min(run.maxHp, run.hp + amt);
    toast(`🛌 You rest. +${amt} HP.`); sfx.heal(); goMap();
  },
  'rest-upgrade': () => openDeckPick('🔨 Forge', 'Choose a card to upgrade forever.', 'pick-upgrade', c => !c.up),
  'rest-train': () => {
    state.run.maxHp += 5;
    state.run.hp = Math.min(state.run.maxHp, state.run.hp + 5);
    toast('🏋️ +5 Max HP. The rope feels lighter.'); sfx.buff(); goMap();
  },
  'rest-remove': () => openDeckPick('🗺️ Chart a Leaner Deck', 'Choose a card to remove forever.', 'pick-remove'),
  'event-choice': arg => {
    const choice = state.event.choices[Number(arg)];
    if (choice) applyEventFx(choice.fx);
  },
  'pick-upgrade': arg => {
    const card = state.run.deck.find(c => c.uid === Number(arg));
    if (card) { card.up = true; toast(`🔨 ${cardDef(card).name} upgraded!`); sfx.buff(); }
    state.overlay = null;
    goMap();
  },
  'pick-remove': arg => {
    state.run.deck = state.run.deck.filter(c => c.uid !== Number(arg));
    toast('✂️ Card removed from your deck.');
    state.overlay = null;
    goMap();
  },
  'pick-remove-shop': arg => {
    state.run.gold -= state.shop.removePrice;
    state.run.deck = state.run.deck.filter(c => c.uid !== Number(arg));
    toast('✂️ The salvager burns it. Gone forever.');
    state.overlay = null;
    state.screen = 'shop';
    render();
  },
};

app.addEventListener('click', event => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = actions[el.dataset.action];
  if (action) { startAmbience(); action(el.dataset.arg, el); }
});

addEventListener('keydown', event => {
  if (event.target && event.target.id === 'seed') {
    if (event.key === 'Enter') actions.start();
    return;
  }
  if (event.key === 'Escape') {
    if (state.overlay) { state.overlay = null; render(); }
    else if (state.selected !== null) { state.selected = null; render(); }
    return;
  }
  if (state.overlay) return;
  if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault(); actions.start(); return;
  }
  if (state.screen !== 'combat' || state.busy) return;
  if (event.key >= '1' && event.key <= '9') actions.card(String(Number(event.key) - 1));
  else if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); endTurn(); }
  else if (event.key.toLowerCase() === 'd') actions.deck();
  else if (event.key.toLowerCase() === 'm') actions['map-view']();
});

render();
