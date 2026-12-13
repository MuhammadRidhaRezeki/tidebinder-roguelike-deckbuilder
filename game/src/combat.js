// combat.js — the turn engine: intents, damage maths, status effects and
// card resolution. Pure state transitions that return event lists, so
// main.js can animate exactly what happened (numbers, shakes, sounds).

import { cardDef } from './cards.js';
import { foeDef } from './enemies.js';
import { shuffle } from './mapgen.js';

let uidCounter = 1;
export const nextUid = () => uidCounter++;

export function makeFoe(rng, id, act, ascension = 0) {
  const def = foeDef(id);
  const scale = 1 + act * 0.16;
  const baseHp = Array.isArray(def.hp)
    ? def.hp[0] + Math.floor(rng() * (def.hp[1] - def.hp[0] + 1))
    : def.hp;
  const hp = Math.round(baseHp * (def.boss ? 0.78 : scale * 0.74) * (1 + ascension * 0.07));
  return {
    uid: nextUid(), id, name: def.name, title: def.title, art: def.art, hue: def.hue,
    elite: !!def.elite, boss: !!def.boss, hp, maxHp: hp, block: 0,
    status: { brine: 0, exposed: 0, frayed: 0, might: 0 },
    intent: null, lastMoves: [], charged: false, enraged: false, dead: false,
    dmgScale: 0.82 + act * 0.08 + ascension * 0.04,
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
  if (!foe.intent || (foe.intent.kind !== 'attack' && foe.intent.kind !== 'drain')) return 0;
  let dmg = Math.round(foe.intent.dmg * foe.dmgScale) + foe.status.might + (foe.charged ? 8 : 0);
  if (foe.status.frayed > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg);
}

export function createCombat(rng, run, foeIds, kind) {
  const deck = run.deck.map(c => ({ ...c }));
  const innate = deck.filter(c => cardDef(c).innate);
  const rest = deck.filter(c => !cardDef(c).innate);
  const combat = {
    kind, turn: 0, energy: 0, maxEnergy: 3,
    foes: foeIds.map(id => makeFoe(rng, id, run.act, run.ascension || 0)),
    draw: shuffle(rng, rest),
    hand: [], discard: [], exhaust: [], innate,
    playerBlock: 0, blockRetain: false, drawPerTurn: 0, brineOnHit: 0,
    mightPerKill: 0, healPerKill: 0, diceUsed: false,
    pstatus: { might: 0, thorns: 0, plating: 0, regen: 0, exposed: 0, frayed: 0 },
    firstAttackUsed: false, log: [], over: false, won: false,
  };
  const has = id => run.relics.includes(id);
  if (has('anchor-charm')) combat.playerBlock += 9;
  if (has('barnacle-idol')) combat.pstatus.thorns += 3;
  if (has('drowned-crown-relic')) combat.pstatus.might += 1;
  if (has('barnacle-crown')) combat.pstatus.plating += 2;
  if (has('siren-pearl')) for (const foe of combat.foes) if (foe.elite || foe.boss) foe.status.brine += 3;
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
  if (!combat.blockRetain) combat.playerBlock = 0;
  combat.diceUsed = false;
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
    if (run.relics.includes('keepers-key')) combat.energy += 1;
    for (const inst of combat.innate) if (combat.hand.length < 10) combat.hand.push(inst);
    combat.innate = [];
  }
  if (combat.turn % 3 === 0 && run.relics.includes('tide-clock')) {
    combat.energy += 2;
    events.push({ type: 'energy', amount: 2 });
  }
  let draw = 5 + (combat.drawPerTurn || 0);
  if (run.relics.includes('glass-eye')) draw += 1;
  if (combat.turn === 1 && run.relics.includes('tide-pearl')) draw += 2;
  drawCards(rng, combat, draw, events);
  // First fight of a run: guarantee a hand that can actually fight —
  // at least two attacks and Kindle or Surge — by swapping with the
  // draw pile. A first impression of four Lantern Wards teaches nothing.
  if (combat.turn === 1 && run.act === 0 && (run.floor || 0) === 0) {
    const want = [
      h => h.filter(c => cardDef(c).type === 'attack').length >= 2,
      h => h.some(c => c.id === 'kindle' || c.id === 'surge'),
    ];
    for (const ok of want) {
      let guard = 0;
      while (!ok(combat.hand) && guard++ < 6) {
        const di = combat.draw.findIndex(c =>
          cardDef(c).type === 'attack' || c.id === 'kindle' || c.id === 'surge');
        const hi = combat.hand.findIndex(c => c.id === 'lantern-ward');
        if (di < 0 || hi < 0) break;
        [combat.hand[hi], combat.draw[di]] = [combat.draw[di], combat.hand[hi]];
      }
    }
  }
  events.push({ type: 'banner', text: combat.turn === 1 ? 'YOUR TURN' : `TURN ${combat.turn}` });
}

/**
 * End of the player's turn: Retain cards stay, Ethereal cards exhaust,
 * curses bite, everything else is discarded. Returns events to present.
 */
export function endPlayerTurn(run, combat) {
  const events = [];
  const kept = [];
  for (const inst of combat.hand) {
    const def = cardDef(inst);
    if (def.endTurnDmg) {
      run.hp -= def.endTurnDmg;
      events.push({ type: 'dmg', target: 'hero', amount: def.endTurnDmg, blocked: 0, source: 'curse' });
      combat.log.push(`🌑 <b>${def.name}</b> gnaws at you for ${def.endTurnDmg}.`);
    }
    if (def.retain) kept.push(inst);
    else if (def.ethereal) { combat.exhaust.push(inst); combat.log.push(`✨ <b>${def.name}</b> dissolves, unplayed.`); }
    else combat.discard.push(inst);
  }
  combat.hand = kept;
  return events;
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
    if (combat.mightPerKill) {
      combat.pstatus.might += combat.mightPerKill;
      events.push({ type: 'status', target: 'hero', key: 'might', amount: combat.mightPerKill });
    }
    if (combat.healPerKill && run.hp > 0) {
      const healed = Math.min(combat.healPerKill, run.maxHp - run.hp);
      run.hp += healed;
      if (healed) events.push({ type: 'heal', target: 'hero', amount: healed });
    }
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
  if (def.unplayable) return events;
  if (def.cost > combat.energy) return events;
  let xSpent = 0;
  if (def.xcost) { xSpent = combat.energy; combat.energy = 0; }
  else combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  const living = combat.foes.filter(f => !f.dead);
  const chosen = living.find(f => f.uid === targetUid) || living[0];
  const targets = def.aoe ? living : (chosen ? [chosen] : []);
  const brineBonus = run.relics.includes('eel-skin') ? 1 : 0;
  const blockBonus = run.relics.includes('iron-anchor') ? 2 : 0;

  if (def.block) {
    const gain = def.block + blockBonus;
    combat.playerBlock += gain;
    events.push({ type: 'block', target: 'hero', amount: gain });
  }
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
  if (def.drawPerTurn) combat.drawPerTurn = (combat.drawPerTurn || 0) + def.drawPerTurn;
  if (def.blockRetain) combat.blockRetain = true;
  if (def.brineOnHit) combat.brineOnHit = (combat.brineOnHit || 0) + def.brineOnHit;
  if (def.mightPerKill) combat.mightPerKill = (combat.mightPerKill || 0) + def.mightPerKill;
  if (def.type === 'power' && def.healPerKill) combat.healPerKill = (combat.healPerKill || 0) + def.healPerKill;
  if (def.frayedSelf) applyStatus(combat, 'hero', 'frayed', def.frayedSelf, events);
  if (def.copyRandom && combat.hand.length) {
    const src = combat.hand[Math.floor(rng() * combat.hand.length)];
    combat.hand.push({ uid: nextUid(), id: src.id, up: src.up });
    events.push({ type: 'copy', name: cardDef(src).name });
  }
  if (def.upgradeHand) {
    for (const c of combat.hand) c.up = true;
    events.push({ type: 'upgradeHand' });
  }

  const isAttack = def.type === 'attack';
  let baseDmg = def.dmg || 0;
  if (def.dmgFromBlock) baseDmg = combat.playerBlock;
  if (def.xcost) baseDmg = def.xcost * xSpent;
  if (isAttack && (baseDmg > 0 || def.dmgFromBlock || def.detonate)) {
    let bonus = combat.pstatus.might;
    if (!combat.firstAttackUsed && run.relics.includes('ember-wick')) bonus += 5;
    combat.firstAttackUsed = true;
    const hits = def.hits || 1;
    for (const foe of targets) {
      if (foe.dead) continue;
      if (def.stripBlock && foe.block > 0) {
        events.push({ type: 'strip', target: foe.uid, amount: foe.block });
        foe.block = 0;
      }
      let foeDmg = baseDmg;
      if (def.detonate) { foeDmg = foe.status.brine * def.detonate; foe.status.brine = 0; }
      for (let h = 0; h < hits; h++) {
        if (foe.dead) break;
        let dmg = foeDmg + bonus;
        if (def.bonusVsExposed && foe.status.exposed > 0) dmg += def.bonusVsExposed;
        if (def.bonusVsBrine && foe.status.brine > 0) dmg += def.bonusVsBrine;
        if (combat.pstatus.frayed > 0) dmg = Math.floor(dmg * 0.75);
        dealDamage(run, combat, foe, Math.max(0, dmg), events);
      }
      if (def.healPerKill && foe.dead && run.hp > 0) {
        const healed = Math.min(def.healPerKill, run.maxHp - run.hp);
        run.hp += healed;
        if (healed) events.push({ type: 'heal', target: 'hero', amount: healed });
      }
      if (combat.brineOnHit && !foe.dead) {
        applyStatus(combat, foe, 'brine', combat.brineOnHit + brineBonus, events);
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
  if (def.cost === 0 && !combat.diceUsed && run.relics.includes('whalebone-dice')) {
    combat.diceUsed = true;
    drawCards(rng, combat, 1, events);
    events.push({ type: 'dice' });
  }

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
  const amp = run.relics.includes('storm-bottle') ? 1.5 : 1;
  const n = base => Math.round(base * amp);
  if (flaskId === 'heal') {
    const healed = Math.min(n(14), run.maxHp - run.hp);
    run.hp += healed; events.push({ type: 'heal', target: 'hero', amount: healed });
  } else if (flaskId === 'energy') { combat.energy += n(2); events.push({ type: 'energy', amount: n(2) }); }
  else if (flaskId === 'ward') { combat.playerBlock += n(14); events.push({ type: 'block', target: 'hero', amount: n(14) }); }
  else if (flaskId === 'bomb') for (const foe of living) dealDamage(run, combat, foe, n(16), events, 'flask');
  else if (flaskId === 'brine') for (const foe of living) applyStatus(combat, foe, 'brine', n(6), events);
  else if (flaskId === 'might') applyStatus(combat, 'hero', 'might', n(2), events);
  else if (flaskId === 'draw') drawCards(rng, combat, n(3), events);
  else if (flaskId === 'gold') { run.gold += n(60); events.push({ type: 'gold', amount: n(60) }); }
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
    } else if (intent.kind === 'summon') {
      const living = combat.foes.filter(f => !f.dead).length;
      if (living < 3 && intent.summon) {
        const minion = makeFoe(rng, intent.summon, run.act, run.ascension || 0);
        rollIntent(rng, minion);
        combat.foes.push(minion);
        events.push({ type: 'summon', target: minion.uid, name: minion.name, by: foe.name });
      } else {
        foe.status.might += 2;
        events.push({ type: 'status', target: foe.uid, key: 'might', amount: 2 });
      }
    } else if (intent.kind === 'drain') {
      const perHit = intentDamage(foe);
      const through = dealDamage(run, combat, 'hero', perHit, events, 'foe');
      if (combat.pstatus.thorns > 0 && !foe.dead) {
        dealDamage(run, combat, foe, combat.pstatus.thorns, events, 'thorns');
      }
      if (through > 0 && !foe.dead) {
        const healed = Math.min(through, foe.maxHp - foe.hp);
        foe.hp += healed;
        if (healed) events.push({ type: 'heal', target: foe.uid, amount: healed });
      }
      foe.charged = false;
    } else if (intent.kind === 'curse') {
      if (intent.curse) {
        combat.discard.push({ uid: nextUid(), id: intent.curse, up: false });
        events.push({ type: 'curse', target: 'hero', name: foe.name, curse: intent.curse });
      }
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
