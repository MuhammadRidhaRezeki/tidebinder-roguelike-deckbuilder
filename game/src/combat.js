// combat.js — the turn engine: intents, damage maths, status effects and
// card resolution. Pure state transitions that return event lists, so
// main.js can animate exactly what happened (numbers, shakes, sounds).

import { cardDef } from './cards.js';
import { foeDef } from './enemies.js';
import { shuffle } from './mapgen.js';

let uidCounter = 1;
export const nextUid = () => uidCounter++;

export function makeFoe(rng, id, act) {
  const def = foeDef(id);
  const scale = 1 + act * 0.16;
  const baseHp = Array.isArray(def.hp)
    ? def.hp[0] + Math.floor(rng() * (def.hp[1] - def.hp[0] + 1))
    : def.hp;
  const hp = Math.round(baseHp * (def.boss ? 0.78 : scale * 0.74));
  return {
    uid: nextUid(), id, name: def.name, title: def.title, art: def.art, hue: def.hue,
    elite: !!def.elite, boss: !!def.boss, hp, maxHp: hp, block: 0,
    status: { brine: 0, exposed: 0, frayed: 0, might: 0 },
    intent: null, lastMoves: [], charged: false, enraged: false, dead: false,
    dmgScale: 0.84 + act * 0.1,
  };
}

/** Pick and store the foe's next telegraphed intent. */
export function rollIntent(rng, foe) {
  const def = foeDef(foe.id);
  let moves = def.moves;
  if (foe.charged) {
    const attacks = moves.filter(m => m.kind === 'attack');
    if (attacks.length) moves = attacks;
  }
  const last = foe.lastMoves[foe.lastMoves.length - 1];
  const last2 = foe.lastMoves[foe.lastMoves.length - 2];
  const pool = moves.filter(m => !(m === last && m === last2));
  const total = pool.reduce((s, m) => s + (m.w || 1), 0);
  let roll = rng() * total;
  let move = pool[0];
  for (const m of pool) { roll -= (m.w || 1); if (roll <= 0) { move = m; break; } }
  foe.lastMoves.push(move);
  foe.intent = { ...move };
  return foe.intent;
}

/** The exact per-hit damage an intent will deal right now (for the bubble). */
export function intentDamage(foe) {
  if (!foe.intent || foe.intent.kind !== 'attack') return 0;
  let dmg = Math.round(foe.intent.dmg * foe.dmgScale) + foe.status.might + (foe.charged ? 8 : 0);
  if (foe.status.frayed > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg);
}

export function createCombat(rng, run, foeIds, kind) {
  const combat = {
    kind, turn: 0, energy: 0, maxEnergy: 3,
    foes: foeIds.map(id => makeFoe(rng, id, run.act)),
    draw: shuffle(rng, run.deck.map(c => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    playerBlock: 0,
    pstatus: { might: 0, thorns: 0, plating: 0, regen: 0, exposed: 0, frayed: 0 },
    firstAttackUsed: false, log: [], over: false, won: false,
  };
  const has = id => run.relics.includes(id);
  if (has('anchor-charm')) combat.playerBlock += 9;
  if (has('barnacle-idol')) combat.pstatus.thorns += 3;
  if (has('drowned-crown-relic')) combat.pstatus.might += 1;
  for (const foe of combat.foes) rollIntent(rng, foe);
  return combat;
}

export function drawCards(rng, combat, count, events) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) break;
    if (!combat.draw.length) {
      if (!combat.discard.length) break;
      combat.draw = shuffle(rng, combat.discard);
      combat.discard = [];
      events.push({ type: 'reshuffle' });
    }
    combat.hand.push(combat.draw.pop());
    events.push({ type: 'draw' });
  }
}

/** Start of the player's turn: block falls, powers tick, energy refills. */
export function startPlayerTurn(rng, run, combat, events) {
  combat.turn += 1;
  combat.playerBlock = 0;
  const p = combat.pstatus;
  if (p.plating > 0) { combat.playerBlock += p.plating; events.push({ type: 'block', target: 'hero', amount: p.plating }); }
  if (p.regen > 0 && run.hp > 0) {
    const healed = Math.min(p.regen, run.maxHp - run.hp);
    run.hp += healed;
    if (healed) events.push({ type: 'heal', target: 'hero', amount: healed });
  }
  combat.maxEnergy = 3 + (combat.energyPerTurn || 0);
  combat.energy = combat.maxEnergy;
  if (combat.turn === 1) {
    if (run.relics.includes('storm-glass')) combat.energy += 1;
  }
  let draw = 5;
  if (run.relics.includes('glass-eye')) draw += 1;
  if (combat.turn === 1 && run.relics.includes('tide-pearl')) draw += 2;
  drawCards(rng, combat, draw, events);
  events.push({ type: 'banner', text: combat.turn === 1 ? 'YOUR TURN' : `TURN ${combat.turn}` });
}

function dealDamage(run, combat, target, raw, events, source = 'card') {
  let amount = raw;
  if (target === 'hero') {
    if (combat.pstatus.exposed > 0) amount = Math.floor(amount * 1.5);
    const blocked = Math.min(combat.playerBlock, amount);
    combat.playerBlock -= blocked;
    const through = amount - blocked;
    run.hp -= through;
    events.push({ type: 'dmg', target: 'hero', amount: through, blocked, source });
    return through;
  }
  const foe = target;
  if (foe.status.exposed > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(foe.block, amount);
  foe.block -= blocked;
  const through = amount - blocked;
  foe.hp -= through;
  events.push({ type: 'dmg', target: foe.uid, amount: through, blocked, source });
  if (foe.hp <= 0 && !foe.dead) {
    foe.hp = 0; foe.dead = true;
    events.push({ type: 'death', target: foe.uid, name: foe.name });
  }
  return through;
}

function applyStatus(combat, target, key, amount, events) {
  if (!amount) return;
  if (target === 'hero') combat.pstatus[key] = (combat.pstatus[key] || 0) + amount;
  else target.status[key] = (target.status[key] || 0) + amount;
  events.push({ type: 'status', target: target === 'hero' ? 'hero' : target.uid, key, amount });
}

/**
 * Resolve a played card. `targetUid` is required for single-target cards.
 * Returns events; the caller animates them, then checks combat end.
 */
export function playCard(rng, run, combat, handIndex, targetUid) {
  const events = [];
  const inst = combat.hand[handIndex];
  if (!inst) return events;
  const def = cardDef(inst);
  if (def.cost > combat.energy) return events;
  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  const living = combat.foes.filter(f => !f.dead);
  const chosen = living.find(f => f.uid === targetUid) || living[0];
  const targets = def.aoe ? living : (chosen ? [chosen] : []);
  const brineBonus = run.relics.includes('eel-skin') ? 1 : 0;

  if (def.block) { combat.playerBlock += def.block; events.push({ type: 'block', target: 'hero', amount: def.block }); }
  if (def.blockFromIntent) {
    const incoming = Math.max(0, ...living.map(f => intentDamage(f) * (f.intent?.hits || 1)));
    const gain = Math.max(4, incoming);
    combat.playerBlock += gain;
    events.push({ type: 'block', target: 'hero', amount: gain });
  }
  if (def.heal) {
    const healed = Math.min(def.heal, run.maxHp - run.hp);
    run.hp += healed;
    events.push({ type: 'heal', target: 'hero', amount: healed });
  }
  if (def.energy) { combat.energy += def.energy; events.push({ type: 'energy', amount: def.energy }); }
  if (def.gold) { run.gold += def.gold; events.push({ type: 'gold', amount: def.gold }); }
  if (def.might) applyStatus(combat, 'hero', 'might', def.might, events);
  if (def.thorns) applyStatus(combat, 'hero', 'thorns', def.thorns, events);
  if (def.plating) applyStatus(combat, 'hero', 'plating', def.plating, events);
  if (def.regen) applyStatus(combat, 'hero', 'regen', def.regen, events);
  if (def.energyPerTurn) { combat.energyPerTurn = (combat.energyPerTurn || 0) + def.energyPerTurn; events.push({ type: 'status', target: 'hero', key: 'energy', amount: def.energyPerTurn }); }

  const isAttack = def.type === 'attack';
  let baseDmg = def.dmg || 0;
  if (def.dmgFromBlock) baseDmg = combat.playerBlock;
  if (isAttack && (baseDmg > 0 || def.dmgFromBlock)) {
    let bonus = combat.pstatus.might;
    if (!combat.firstAttackUsed && run.relics.includes('ember-wick')) bonus += 5;
    combat.firstAttackUsed = true;
    const hits = def.hits || 1;
    for (const foe of targets) {
      if (foe.dead) continue;
      for (let h = 0; h < hits; h++) {
        if (foe.dead) break;
        let dmg = baseDmg + bonus;
        if (def.bonusVsExposed && foe.status.exposed > 0) dmg += def.bonusVsExposed;
        if (combat.pstatus.frayed > 0) dmg = Math.floor(dmg * 0.75);
        dealDamage(run, combat, foe, Math.max(0, dmg), events);
      }
    }
  }
  for (const foe of targets) {
    if (foe.dead) continue;
    if (def.brine) applyStatus(combat, foe, 'brine', def.brine + brineBonus, events);
    if (def.exposed) applyStatus(combat, foe, 'exposed', def.exposed, events);
    if (def.frayed) applyStatus(combat, foe, 'frayed', def.frayed, events);
  }
  if (def.draw) drawCards(rng, combat, def.draw, events);

  if (def.type === 'power') events.push({ type: 'power', name: def.name });
  else if (def.exhaust) combat.exhaust.push(inst);
  else combat.discard.push(inst);
  run.stats.cardsPlayed += 1;
  checkCombatEnd(combat, events);
  return events;
}

export function useFlask(rng, run, combat, flaskId) {
  const events = [];
  const living = combat.foes.filter(f => !f.dead);
  if (flaskId === 'heal') {
    const healed = Math.min(14, run.maxHp - run.hp);
    run.hp += healed; events.push({ type: 'heal', target: 'hero', amount: healed });
  } else if (flaskId === 'energy') { combat.energy += 2; events.push({ type: 'energy', amount: 2 }); }
  else if (flaskId === 'ward') { combat.playerBlock += 14; events.push({ type: 'block', target: 'hero', amount: 14 }); }
  else if (flaskId === 'bomb') for (const foe of living) dealDamage(run, combat, foe, 16, events, 'flask');
  else if (flaskId === 'brine') for (const foe of living) applyStatus(combat, foe, 'brine', 6, events);
  checkCombatEnd(combat, events);
  return events;
}

export function checkCombatEnd(combat, events) {
  if (combat.foes.every(f => f.dead) && !combat.over) {
    combat.over = true; combat.won = true;
    events.push({ type: 'victory' });
  }
}

/**
 * The enemy phase, as a generator of steps so main.js can animate each foe
 * in turn: brine ticks, then the telegraphed intent resolves, then the
 * next intent is rolled. Yields {foe, events} per foe.
 */
export function* enemyPhase(rng, run, combat) {
  for (const foe of combat.foes) {
    if (foe.dead || run.hp <= 0) continue;
    const events = [];
    foe.block = 0;
    if (foe.status.brine > 0) {
      const tick = foe.status.brine;
      foe.hp -= tick;
      foe.status.brine -= 1;
      events.push({ type: 'brineTick', target: foe.uid, amount: tick });
      if (foe.hp <= 0) {
        foe.hp = 0; foe.dead = true;
        events.push({ type: 'death', target: foe.uid, name: foe.name });
        yield { foe, events };
        continue;
      }
    }
    const intent = foe.intent || { kind: 'attack', dmg: 5 };
    if (intent.kind === 'attack') {
      const perHit = intentDamage(foe);
      const hits = intent.hits || 1;
      let totalThrough = 0;
      for (let h = 0; h < hits; h++) {
        totalThrough += dealDamage(run, combat, 'hero', perHit, events, 'foe');
        if (combat.pstatus.thorns > 0 && !foe.dead) {
          dealDamage(run, combat, foe, combat.pstatus.thorns, events, 'thorns');
        }
        if (run.hp <= 0) break;
      }
      if (intent.steal && totalThrough > 0) {
        const stolen = Math.min(intent.steal, run.gold);
        run.gold -= stolen;
        if (stolen) events.push({ type: 'steal', amount: stolen, name: foe.name });
      }
      foe.charged = false;
    } else if (intent.kind === 'defend') {
      foe.block += intent.block || 0;
      events.push({ type: 'block', target: foe.uid, amount: intent.block || 0 });
      if (intent.heal) {
        const healed = Math.min(intent.heal, foe.maxHp - foe.hp);
        foe.hp += healed;
        if (healed) events.push({ type: 'heal', target: foe.uid, amount: healed });
      }
    } else if (intent.kind === 'buff') {
      if (intent.might) applyStatus(combat, foe, 'might', intent.might, events);
      if (intent.block) { foe.block += intent.block; events.push({ type: 'block', target: foe.uid, amount: intent.block }); }
    } else if (intent.kind === 'debuff') {
      if (intent.frayed) applyStatus(combat, 'hero', 'frayed', intent.frayed, events);
      if (intent.exposed) applyStatus(combat, 'hero', 'exposed', intent.exposed, events);
      if (intent.brine) {
        run.hp -= intent.brine;
        events.push({ type: 'dmg', target: 'hero', amount: intent.brine, blocked: 0, source: 'brine' });
      }
      if (intent.dmg) dealDamage(run, combat, 'hero', intent.dmg, events, 'foe');
    } else if (intent.kind === 'charge') {
      foe.charged = true;
      events.push({ type: 'charge', target: foe.uid, name: foe.name });
    }
    // Boss enrage, once, below the threshold.
    const def = foeDef(foe.id);
    if (def.enrage && !foe.enraged && foe.hp > 0 && foe.hp <= foe.maxHp * def.enrage.at) {
      foe.enraged = true;
      foe.status.might += def.enrage.might;
      events.push({ type: 'enrage', target: foe.uid, note: def.enrage.note });
    }
    if (foe.status.exposed > 0) foe.status.exposed -= 1;
    if (foe.status.frayed > 0) foe.status.frayed -= 1;
    if (!foe.dead) rollIntent(rng, foe);
    yield { foe, events };
  }
  if (combat.pstatus.exposed > 0) combat.pstatus.exposed -= 1;
  if (combat.pstatus.frayed > 0) combat.pstatus.frayed -= 1;
  checkCombatEnd(combat, []);
}
