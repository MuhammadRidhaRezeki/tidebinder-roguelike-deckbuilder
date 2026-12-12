// render.js — every screen of TIDEBINDER as HTML: title, combat with a
// fanned hand and telegraphed intents, the branching tower map, rewards,
// shop, rest, events, deck viewer and help. main.js owns state and input;
// this file only turns state into markup (data-action attributes).

import { cardDef, CARD_BY_ID, CARDS, RELICS, RELIC_BY_ID, FLASK_BY_ID } from './cards.js';
import { ENEMIES, ELITES } from './enemies.js';
import { intentDamage } from './combat.js';
import { NODE_META } from './mapgen.js';
import { ACTS, BOSSES } from './enemies.js';
import { heroArt, foeArt } from './art.js';

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));

export function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const classes = ['card', def.type, def.rarity === 'rare' ? 'rare' : '',
    opts.unplayable ? 'unplayable' : '', opts.selected ? 'selected' : '',
    opts.playing ? 'playing' : '', opts.dealt ? 'dealt' : ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const action = opts.action ? ` data-action="${opts.action}" data-arg="${opts.arg ?? ''}"` : '';
  return `<div class="${classes}"${style}${action} title="${esc(def.name)}">
    <div class="cost">${def.cost}</div>
    ${opts.key ? `<div class="keyhint">${opts.key}</div>` : ''}
    <div class="cname">${esc(def.name)}${inst.up ? ' <span class="upmark">+</span>' : ''}</div>
    <div class="cart">${def.icon}</div>
    <div class="ctype">${def.type} · ${def.rarity}</div>
    <div class="ctext">${def.text}</div>
  </div>`;
}

function statusChips(status, isHero = false) {
  const meta = {
    brine: ['☠️', 'Brine'], exposed: ['💧', 'Exposed'], frayed: ['🕸️', 'Frayed'],
    might: ['💪', 'Might'], thorns: ['🐚', 'Barnacles'], plating: ['🌿', 'Kelp'],
    regen: ['💚', 'Regen'],
  };
  const chips = [];
  for (const [key, [icon, label]] of Object.entries(meta)) {
    if (status[key] > 0) chips.push(`<span class="status ${key}" title="${label}">${icon} ${label} ${status[key]}</span>`);
  }
  if (!isHero && status.charge) chips.push('<span class="status charge">🔥 Charging</span>');
  return chips.length ? `<div class="statusrow">${chips.join('')}</div>` : '<div class="statusrow"></div>';
}

export function intentHtml(foe) {
  const it = foe.intent;
  if (!it) return '';
  let cls = 'intent', main = '', sub = 'intent';
  if (it.kind === 'attack') {
    const per = intentDamage(foe);
    main = `⚔️ ${per}${it.hits > 1 ? ` ×${it.hits}` : ''}`;
    sub = it.steal ? 'attack · steals gold' : 'attack';
    if (foe.charged) { cls += ' charge'; sub = 'charged attack'; }
  } else if (it.kind === 'defend') { cls += ' defend'; main = `🛡️ Block ${it.block}`; sub = 'defending'; }
  else if (it.kind === 'buff') { cls += ' buff'; main = `⬆️ ${it.label || 'Buff'} +${it.might || ''}`; sub = 'empowering'; }
  else if (it.kind === 'debuff') { cls += ' debuff'; main = `☠️ ${it.label || 'Curse'}`; sub = 'hexing you'; }
  else if (it.kind === 'charge') { cls += ' charge'; main = `🔥 ${it.label || 'Charging…'}`; sub = 'big hit next'; }
  else if (it.kind === 'summon') { cls += ' buff'; main = `👥 ${it.label || 'Summoning'}`; sub = 'calling aid'; }
  else if (it.kind === 'drain') { main = `🩸 ${intentDamage(foe)}`; sub = 'drain · heals itself'; }
  else if (it.kind === 'curse') { cls += ' debuff'; main = `🌑 ${it.label || 'Curse'}`; sub = 'cursing your deck'; }
  return `<div class="${cls}"><span>${main}</span><small>${sub}</small></div>`;
}

export function topbar(state) {
  const { run } = state;
  if (!run) return '';
  const hpPct = Math.max(0, Math.round(100 * run.hp / run.maxHp));
  const relics = run.relics.map(id => {
    const r = RELIC_BY_ID[id];
    return `<div class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</div>`;
  }).join('');
  const flasks = run.flasks.map((id, i) => id
    ? `<div class="flask" data-action="flask" data-arg="${i}" title="${esc(FLASK_BY_ID[id].name)} — ${esc(FLASK_BY_ID[id].text)} (click to use)">${FLASK_BY_ID[id].icon}</div>`
    : '<div class="flask empty" title="Empty flask slot">🧪</div>').join('');
  return `<header class="topbar">
    <div class="brand">TIDE<b>BINDER</b></div>
    <div class="pill hp"><span class="ic">❤️</span>${run.hp}/${run.maxHp}
      <span class="hpbar"><i style="width:${hpPct}%"></i></span></div>
    <div class="pill gold"><span class="ic">🪙</span>${run.gold}</div>
    <div class="pill floor"><span class="ic">🗼</span>${esc(ACTS[run.act].name.split('—')[0].trim())} · Floor ${run.floor + 1}</div>
    <div class="relicrow">${relics}</div>
    <div class="spacer"></div>
    ${flasks}
    <button class="iconbtn" data-action="deck">🂠 Deck ${run.deck.length}</button>
    <button class="iconbtn" data-action="map-view">🗺️ Map</button>
    <button class="iconbtn" data-action="help">? Help</button>
    <button class="iconbtn" data-action="mute">${state.muted ? '🔇' : '🔊'}</button>
  </header>`;
}

export function titleScreen(state) {
  const fanIds = ['maelstrom', 'the-ninth-light', 'heart-of-the-deep', 'crown-of-salt', 'final-bell'];
  const fan = fanIds.map((id, i) => {
    const r = (i - 2) * 7, y = Math.abs(i - 2) * 14;
    return cardHtml({ id, up: false }, { style: `--r:${r}deg;--y:${y}px` });
  }).join('');
  const meta = state.meta || {};
  const asc = state.ascension || 0;
  const ascLabel = asc === 0 ? 'Ascension 0 — the calm climb'
    : `Ascension ${asc} — foes +${asc * 7}% HP, +${asc * 4}% damage`;
  return `<div class="title-wrap">
    <div class="logo-kicker">A ROGUELIKE DECKBUILDER</div>
    <h1 class="logo">TIDE<b>BINDER</b></h1>
    <div class="logo-tag">Climb the drowned lighthouse. Bind the storm. Read every intent — or feed the tide.</div>
    <div class="menu">
      ${state.hasSave ? '<button class="bigbtn" data-action="continue">▶ &nbsp;Continue the Climb</button>' : ''}
      <button class="bigbtn" data-action="start">🏮 &nbsp;Begin the Climb</button>
      <div class="menu-row">
        <button class="ghostbtn" data-action="daily">📅 Daily Seed</button>
        <button class="ghostbtn" data-action="codex">📖 Codex</button>
        <button class="ghostbtn" data-action="help">How to Play</button>
      </div>
      <div class="seedrow"><label for="seed">Run seed</label>
        <input id="seed" maxlength="12" value="${esc(state.seedText)}" autocomplete="off" spellcheck="false">
        <button class="iconbtn" data-action="random-seed">🎲 Random</button></div>
      <div class="seedrow"><button class="iconbtn" data-action="asc-down">−</button>
        <span class="asc-label" title="Win a run to unlock higher ascensions">${ascLabel}</span>
        <button class="iconbtn" data-action="asc-up">+</button></div>
      ${meta.runs ? `<div class="meta-line">${meta.runs} climbs · ${meta.wins || 0} victories · best floor ${meta.bestFloor || 0}${meta.bestAsc ? ` · highest ascension cleared ${meta.bestAsc}` : ''}</div>` : ''}
    </div>
    <div class="title-hero">${heroArt(300)}</div>
    <div class="title-fan">${fan}</div>
    <div class="title-foes">${foeArt('mother', 275)}</div>
    <div class="feature-chips">
      <span class="chip"><b>66 cards</b> + curses · retain · innate · X-cost</span>
      <span class="chip"><b>3 acts</b> · branching tower map</span>
      <span class="chip"><b>25 foes</b> · summons · drains · two-phase bosses</span>
      <span class="chip"><b>26 relics</b> · 13 events · elites · shops</span>
      <span class="chip"><b>Ascension</b> · daily seed · save &amp; resume</span>
    </div>
  </div>`;
}

export function codexOverlay(state) {
  const tab = state.overlay.tab || 'cards';
  const tabs = [['cards', '🂠 Cards'], ['relics', '🏺 Relics'], ['foes', '💀 Foes']]
    .map(([id, label]) => `<button class="iconbtn ${tab === id ? 'tab-on' : ''}" data-action="codex-tab" data-arg="${id}">${label}</button>`).join('');
  let body = '';
  if (tab === 'cards') {
    body = `<div class="deck-grid codex-grid">${CARDS.map(c =>
      cardHtml({ id: c.id, up: false })).join('')}</div>`;
  } else if (tab === 'relics') {
    body = `<div class="codex-list">${RELICS.map(r =>
      `<div class="codex-row"><span class="codex-ic">${r.icon}</span><div><b>${esc(r.name)}</b><p>${esc(r.text)}</p></div></div>`).join('')}</div>`;
  } else {
    const all = [...Object.values(ENEMIES), ...Object.values(ELITES), ...BOSSES];
    body = `<div class="codex-foes">${all.map(f =>
      `<div class="codex-foe"><div class="codex-art">${foeArt(f.art, f.hue)}</div>
       <b>${esc(f.name)}</b><small>${esc(f.title)}</small>
       <span>${Array.isArray(f.hp) ? `${f.hp[0]}–${f.hp[1]}` : f.hp} HP${f.elite ? ' · ELITE' : f.boss ? ' · BOSS' : ''}</span></div>`).join('')}</div>`;
  }
  return `<div class="overlay">
    <h2 class="screen-title">📖 The Keeper's Codex</h2>
    <div class="screen-sub">Every card, relic and drowned thing in the tower — know them before they know you.</div>
    <div class="codex-tabs">${tabs}</div>
    ${body}
    <button class="ghostbtn" data-action="close-overlay">Close (Esc)</button>
  </div>`;
}

function foePositions(count, boss) {
  if (boss || count === 1) return [{ left: 836, scale: boss ? 1.22 : 1.08 }];
  if (count === 2) return [{ left: 612, scale: 1 }, { left: 916, scale: 1 }];
  return [{ left: 520, scale: 0.9 }, { left: 786, scale: 0.9 }, { left: 1052, scale: 0.9 }];
}

export function combatScreen(state) {
  const { run, combat, selected } = state;
  const living = combat.foes.filter(f => !f.dead);
  const positions = foePositions(combat.foes.length, combat.foes.some(f => f.boss));
  const foes = combat.foes.map((foe, i) => {
    const pos = positions[i] || positions[positions.length - 1];
    const pct = Math.max(0, Math.round(100 * foe.hp / foe.maxHp));
    const targetable = selected !== null && !foe.dead && !state.busy;
    const anim = state.anim && state.anim.uid === foe.uid ? state.anim.cls : '';
    return `<div class="combatant foe ${targetable ? 'targetable' : ''} ${anim} ${foe.dead ? 'dying' : ''}"
        style="left:${pos.left}px;transform:scale(${pos.scale})" data-action="target" data-arg="${foe.uid}"
        data-anchor="foe-${foe.uid}">
      ${foe.dead ? '' : intentHtml(foe)}
      <div class="art">${foeArt(foe.art, foe.hue)}</div>
      <div class="shadow"></div>
      <div class="nameplate">${esc(foe.name)}<small>${esc(foe.title)}</small></div>
      <div class="foehp"><div class="bar"><i style="width:${pct}%"></i><span>${foe.hp} / ${foe.maxHp} HP</span></div></div>
      ${foe.block > 0 ? `<div><span class="blockchip">🛡️ ${foe.block} Block</span></div>` : ''}
      ${statusChips({ ...foe.status, charge: foe.charged ? 1 : 0 })}
    </div>`;
  }).join('');

  const heroAnim = state.anim && state.anim.uid === 'hero' ? state.anim.cls : '';
  const hero = `<div class="combatant hero ${heroAnim}" data-anchor="hero">
    <div class="art">${heroArt(238)}</div>
    <div class="shadow"></div>
    <div class="nameplate">The Tidebinder<small>Lantern-keeper of the Ninth Light</small></div>
    <div class="foehp"><div class="bar"><i style="width:${Math.max(0, Math.round(100 * run.hp / run.maxHp))}%"></i>
      <span>${run.hp} / ${run.maxHp} HP</span></div></div>
    ${combat.playerBlock > 0 ? `<div><span class="blockchip">🛡️ ${combat.playerBlock} Block</span></div>` : ''}
    ${statusChips(combat.pstatus, true)}
  </div>`;

  const handSize = combat.hand.length;
  const overlap = handSize <= 5 ? -6 : handSize <= 7 ? -30 : -48;
  const hand = combat.hand.map((inst, i) => {
    const def = cardDef(inst);
    const mid = (handSize - 1) / 2;
    const r = (i - mid) * 3.4, y = Math.abs(i - mid) * Math.abs(i - mid) * 3.2;
    return cardHtml(inst, {
      key: i + 1, action: 'card', arg: i,
      unplayable: def.unplayable || def.cost > combat.energy || state.busy,
      selected: selected === i,
      playing: state.playingIndex === i,
      dealt: state.justDealt,
      style: `--r:${r}deg;--y:${y}px;--overlap:${overlap}px;animation-delay:${i * 45}ms`,
    });
  }).join('');

  const log = combat.log.slice(-4).map(line => `<div>${line}</div>`).join('');
  const selDef = selected !== null && combat.hand[selected] ? cardDef(combat.hand[selected]) : null;
  const incoming = living.reduce((sum, f) => sum + intentDamage(f) * (f.intent?.hits || 1), 0);
  const throughBlock = Math.max(0, incoming - combat.playerBlock);
  const tutorial = state.tutorial && combat.turn === 1
    ? '<div class="tutorial-hint">🏮 Click a card (or press 1–9), then click a foe. The bubble above each foe is its next move — block at least that much, or kill it first. Space ends your turn.</div>'
    : '';

  return `${topbar(state)}
  <section class="battlefield">
    <div class="combat-log"><b>⚓ Ship's log</b>${log || '<div>The tide holds its breath…</div>'}</div>
    <svg class="deck-tower" width="150" height="330" viewBox="0 0 150 330" aria-hidden="true">
      <path d="M52 330 L62 90 L88 90 L98 330Z" fill="#0e2c44" stroke="#7fc4d8"/>
      <path d="M60 210 L90 210 M64 150 L86 150" stroke="#ffb648" stroke-width="7"/>
      <rect x="56" y="52" width="38" height="40" fill="#ffb648" opacity=".85"/>
      <path d="M48 52 L75 22 L102 52Z" fill="#123c56" stroke="#7fc4d8"/></svg>
    ${hero}${foes}
    ${state.banner ? `<div class="turnbanner">${esc(state.banner)}</div>` : ''}
    ${selDef ? `<div class="target-hint">🎯 ${esc(selDef.name)} — click an enemy to strike · Esc to cancel</div>` : ''}
    ${tutorial}
    ${incoming > 0 ? `<div class="incoming ${throughBlock > 0 ? 'danger' : 'safe'}">⚔️ Incoming <b>${incoming}</b>${combat.playerBlock > 0 ? ` · 🛡️ ${combat.playerBlock} block` : ''}${throughBlock > 0 ? ` · <b>${throughBlock} will get through</b>` : ' · fully blocked'}</div>` : ''}
    ${run.hp <= run.maxHp * 0.25 ? '<div class="lowhp-vignette"></div>' : ''}
  </section>
  <section class="handbar">
    <div class="energy-orb" title="Energy: spend it to play cards"><div class="num">${combat.energy}</div><div class="lbl">ENERGY</div></div>
    <div class="pile draw"><div class="stack" data-action="pile" data-arg="draw" title="Draw pile">🂠</div>
      <div class="cnt">${combat.draw.length}</div><div class="plbl">Draw pile</div></div>
    <div class="hand">${hand || '<div style="color:#9fd0da;font-size:17px;padding-bottom:70px">Hand empty — end your turn.</div>'}</div>
    <div class="pile discard"><div class="stack" data-action="pile" data-arg="discard" title="Discard pile">♻️</div>
      <div class="cnt">${combat.discard.length}</div><div class="plbl">Discard</div></div>
    <div class="pile exhaust"><div class="stack" data-action="pile" data-arg="exhaust" title="Exhausted cards">🔥</div>
      <div class="cnt">${combat.exhaust.length}</div><div class="plbl">Exhaust</div></div>
    <button class="bigbtn endturn" data-action="end-turn" ${state.busy ? 'disabled' : ''}>End Turn<small>SPACE / ENTER</small></button>
    <div class="keys-hint"><b>1–9</b> select · <b>click</b> target<br><b>Space</b> end · <b>D</b> deck</div>
  </section>`;
}

export function mapScreen(state) {
  const { run } = state;
  const map = run.map;
  const avail = new Set(state.available);
  const W = 920, H = 744;
  const px = n => n.x * W, py = n => n.y * H;
  let edges = '';
  for (const node of map.nodes) {
    for (const nextId of node.next) {
      const t = map.byId[nextId];
      const hot = node.id === run.currentNode && avail.has(nextId);
      edges += `<path d="M${px(node)} ${py(node)} Q${(px(node) + px(t)) / 2} ${(py(node) + py(t)) / 2 - 18} ${px(t)} ${py(t)}"
        fill="none" stroke="${hot ? '#ffb648' : 'rgba(160,220,230,.34)'}" stroke-width="${hot ? 4 : 2.5}"
        stroke-dasharray="${node.done ? '2 7' : 'none'}" stroke-linecap="round"/>`;
    }
  }
  const nodes = map.nodes.map(node => {
    const meta = NODE_META[node.kind];
    const cls = ['node', node.kind, node.done ? 'done' : '',
      node.id === run.currentNode ? 'current' : '', avail.has(node.id) ? 'avail' : ''].join(' ');
    const action = avail.has(node.id) ? ` data-action="node" data-arg="${node.id}"` : '';
    return `<div class="${cls}" style="left:${node.x * 100}%;top:${node.y * 100}%"${action}
      title="${meta.label}">${node.done ? '✓' : meta.icon}<span class="nlabel">${meta.label}</span></div>`;
  }).join('');
  const boss = BOSSES[run.act];
  const legend = Object.entries(NODE_META).map(([, m]) =>
    `<div><span class="dot">${m.icon}</span>${m.label}</div>`).join('');
  return `${topbar(state)}
  <section class="map-wrap">
    <aside class="map-side">
      <h2>${esc(ACTS[run.act].name)}</h2>
      <p>Chart your climb. Every glowing room is a choice: safer water, or richer salvage guarded by worse things. The crown at the top is <b style="color:var(--gold)">${esc(boss.name)}</b>.</p>
      <div class="legend">${legend}</div>
      <p style="margin-top:18px">🂠 Deck: <b>${run.deck.length} cards</b> · 🏺 Relics: <b>${run.relics.length}</b><br>
      Seed <b style="letter-spacing:.14em">${esc(run.seedText)}</b> · Floor <b>${run.floor + 1}</b></p>
      <button class="ghostbtn" data-action="deck" style="margin-top:14px">View Deck</button>
    </aside>
    <div class="map-main">
      <svg class="map-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${edges}</svg>
      ${nodes}
    </div>
  </section>`;
}

export function rewardScreen(state) {
  const { reward } = state;
  const spoils = [`<span class="pill gold"><span class="ic">🪙</span>+${reward.gold} gold</span>`];
  if (reward.flask) spoils.push(`<span class="pill"><span class="ic">${FLASK_BY_ID[reward.flask].icon}</span>${esc(FLASK_BY_ID[reward.flask].name)}</span>`);
  if (reward.healed) spoils.push(`<span class="pill hp"><span class="ic">💚</span>+${reward.healed} HP</span>`);
  let body = '';
  if (reward.relicChoices && reward.relicChoices.length) {
    body = `<div class="screen-sub" style="font-size:19px;color:var(--gold)">🏺 Choose a relic</div>
    <div class="service-row">${reward.relicChoices.map(id => {
      const r = RELIC_BY_ID[id];
      return `<button class="service" data-action="pick-relic" data-arg="${id}">
        <h3>${r.icon} ${esc(r.name)}</h3><p>${esc(r.text)}</p></button>`;
    }).join('')}</div>`;
  } else {
    body = `<div class="screen-sub" style="font-size:19px">Add a card to your deck — or sail on without one.</div>
    <div class="choice-row">${reward.cards.map(id =>
      cardHtml({ id, up: false }, { action: 'pick-card', arg: id })).join('')}</div>
    <button class="ghostbtn" data-action="skip-reward" style="margin-top:34px">Skip — keep the deck lean</button>`;
  }
  const deckCounts = {};
  for (const inst of state.run.deck) {
    const name = cardDef(inst).name + (inst.up ? '+' : '');
    deckCounts[name] = (deckCounts[name] || 0) + 1;
  }
  const deckStrip = Object.entries(deckCounts)
    .map(([name, n]) => `<span class="ds-chip">${esc(name)}${n > 1 ? ` <b>×${n}</b>` : ''}</span>`).join('');
  return `${topbar(state)}
  <section class="panel-screen">
    <h2 class="screen-title">⚓ Spoils of the Deep</h2>
    <div class="spoils">${spoils.join('')}</div>
    ${body}
    <div class="deck-strip"><span class="ds-label">Your deck · ${state.run.deck.length} cards</span>${deckStrip}</div>
  </section>`;
}

export function shopScreen(state) {
  const { run, shop } = state;
  const items = shop.cards.map((item, i) => item.sold
    ? `<div class="shop-item sold">${cardHtml({ id: item.id, up: false })}<div class="price">SOLD</div></div>`
    : `<div class="shop-item">${cardHtml({ id: item.id, up: false }, { action: 'buy-card', arg: i })}
       <div class="price ${run.gold < item.price ? 'cant' : ''}">🪙 ${item.price}</div></div>`).join('');
  const relic = shop.relic && !shop.relic.sold ? RELIC_BY_ID[shop.relic.id] : null;
  return `${topbar(state)}
  <section class="panel-screen" style="padding-top:24px">
    <h2 class="screen-title">🪙 The Salvage Market</h2>
    <div class="screen-sub">"Everything the sea took, keeper — priced to move. You carry <b style="color:var(--gold)">${run.gold} gold</b>."</div>
    <div class="shop-grid">${items}</div>
    <div class="service-row" style="margin-top:20px">
      ${relic ? `<button class="service" data-action="buy-relic"><h3>${relic.icon} ${esc(relic.name)}</h3>
        <p>${esc(relic.text)}</p><div class="price">🪙 ${shop.relic.price}</div></button>` : ''}
      <button class="service" data-action="buy-remove"><h3>✂️ Card Removal</h3>
        <p>The salvager burns one card from your deck, forever.</p><div class="price">🪙 ${shop.removePrice}</div></button>
      <button class="service" data-action="buy-flask"><h3>🧪 Mystery Flask</h3>
        <p>A sealed flask, still fizzing. Fills an empty slot.</p><div class="price">🪙 ${shop.flaskPrice}</div></button>
    </div>
    <button class="bigbtn" data-action="leave" style="margin-top:24px">Sail On →</button>
  </section>`;
}

export function restScreen(state) {
  const { run } = state;
  const healAmt = Math.round(run.maxHp * 0.3) + (run.relics.includes('moon-chart') ? 10 : 0);
  return `${topbar(state)}
  <section class="panel-screen">
    <div class="event-art">🔥</div>
    <h2 class="screen-title">A Dry Landing</h2>
    <div class="screen-sub">For once, the floor is above the waterline. The lantern steadies. Choose how to spend the calm.</div>
    <div class="service-row" style="margin-top:38px">
      <button class="service" data-action="rest-heal"><h3>🛌 Rest</h3>
        <p>Sleep beside the lantern. Heal <b>${healAmt} HP</b> (now ${run.hp}/${run.maxHp}).</p></button>
      <button class="service" data-action="rest-upgrade"><h3>🔨 Forge</h3>
        <p>Upgrade one card in your deck — stronger numbers, forever.</p></button>
      <button class="service" data-action="rest-train"><h3>🏋️ Train</h3>
        <p>Drill with rope and anchor until it hurts. <b>+5 Max HP</b>, heal 5.</p></button>
      ${run.relics.includes('deep-chart') ? `<button class="service" data-action="rest-remove"><h3>🗺️ Chart a Leaner Deck</h3>
        <p>The Chart of the Deep shows a shortcut: <b>remove a card</b> from your deck.</p></button>` : ''}
    </div>
  </section>`;
}

export function eventScreen(state) {
  const { run, event } = state;
  const choices = event.choices.map((choice, i) => {
    const disabled = choice.needGold && run.gold < choice.needGold;
    return `<button class="event-choice" data-action="event-choice" data-arg="${i}" ${disabled ? 'disabled' : ''}>
      ${choice.label}${disabled ? ` <span style="color:#ff8a8a">(needs ${choice.needGold} gold)</span>` : ''}</button>`;
  }).join('');
  return `${topbar(state)}
  <section class="panel-screen">
    <div class="event-art">${event.icon}</div>
    <h2 class="screen-title">${esc(event.title)}</h2>
    <p class="event-text">${esc(event.text)}</p>
    <div class="event-choices">${choices}</div>
  </section>`;
}

export function treasureScreen(state) {
  const { reward } = state;
  return `${topbar(state)}
  <section class="panel-screen">
    <div class="event-art">🎁</div>
    <h2 class="screen-title">A Sunken Strongbox</h2>
    <div class="spoils"><span class="pill gold"><span class="ic">🪙</span>+${reward.gold} gold</span></div>
    <div class="screen-sub" style="margin-top:14px;font-size:19px;color:var(--gold)">🏺 Choose a relic</div>
    <div class="service-row">${reward.relicChoices.map(id => {
      const r = RELIC_BY_ID[id];
      return `<button class="service" data-action="pick-relic" data-arg="${id}">
        <h3>${r.icon} ${esc(r.name)}</h3><p>${esc(r.text)}</p></button>`;
    }).join('')}</div>
  </section>`;
}

export function deckOverlay(state) {
  const { overlay } = state;
  const cards = overlay.cards.map(inst =>
    cardHtml(inst, overlay.pickAction ? { action: overlay.pickAction, arg: inst.uid } : {})).join('');
  return `<div class="overlay">
    <h2 class="screen-title">${esc(overlay.title)}</h2>
    <div class="screen-sub">${esc(overlay.sub || '')}</div>
    <div class="deck-grid">${cards || '<p style="color:#9fd0da">Nothing here yet.</p>'}</div>
    <button class="ghostbtn" data-action="close-overlay">Close (Esc)</button>
  </div>`;
}

export function helpOverlay() {
  return `<div class="overlay">
    <h2 class="screen-title">🏮 How to Play TIDEBINDER</h2>
    <div class="screen-sub">A roguelike deckbuilder: draft a deck, read every intent, climb three acts, drown the Mother Below.</div>
    <div class="help-cols">
      <div class="help-card"><h3>⚔️ Combat</h3><ul>
        <li>You have <b>3 Energy</b> (the amber orb) and draw <b>5 cards</b> each turn.</li>
        <li>Click a card — or press <b>1–9</b> — then click an enemy to target it.</li>
        <li>The bubble above each foe is its <b>intent</b>: exact damage, block, buff or hex. Plan around it.</li>
        <li><b>Space / Enter</b> ends your turn. Unplayed cards are discarded.</li>
        <li>Click flasks in the top bar to drink them mid-fight.</li></ul></div>
      <div class="help-card"><h3>☠️ Status effects</h3><ul>
        <li><b>🛡️ Block</b> absorbs damage, then fades at your next turn.</li>
        <li><b>☠️ Brine</b> deals its number in damage each enemy turn, then drops by 1.</li>
        <li><b>💧 Exposed</b> takes +50% attack damage. <b>🕸️ Frayed</b> deals −25%.</li>
        <li><b>💪 Might</b> adds damage to every hit. Multi-hit cards love it.</li>
        <li><b>🐚 Barnacles</b> sting attackers back. <b>🔥 Exhaust</b> cards leave the fight.</li>
        <li><b>📌 Retain</b> cards stay in hand. <b>✨ Ethereal</b> cards exhaust if unplayed. <b>🎯 Innate</b> cards open every fight.</li>
        <li><b>🌑 Curses</b> clog your deck — some bite each turn. Remove them at shops and rests.</li></ul></div>
      <div class="help-card"><h3>🗺️ The climb</h3><ul>
        <li>Pick a glowing room on the <b>branching map</b>: fights, elites, rests, shops, events, treasure.</li>
        <li>After each fight, <b>draft 1 of 3 cards</b> — or skip to stay lean.</li>
        <li><b>Elites</b> drop relics. <b>Rests</b> heal or upgrade. <b>Shops</b> sell and remove cards.</li>
        <li>Beat the boss of each act. Fall, and the tide keeps your deck.</li>
        <li>Same <b>seed</b>, same tower — share it and race a friend.</li></ul></div>
    </div>
    <button class="bigbtn" data-action="close-overlay" style="margin-top:30px">Back to the Climb</button>
  </div>`;
}

export function endScreen(state) {
  const { run, victory } = state;
  const stats = [
    [run.floor + 1, 'Floors climbed'], [run.stats.foesSlain, 'Foes bound'],
    [run.stats.cardsPlayed, 'Cards played'], [run.deck.length, 'Deck size'],
    [run.relics.length, 'Relics'], [run.gold, 'Gold left'],
  ].map(([v, k]) => `<div class="stat-box"><div class="v">${v}</div><div class="k">${k}</div></div>`).join('');
  return `${topbar(state)}
  <section class="panel-screen">
    ${victory ? '<div class="victory-glow"></div>' : ''}
    <div class="event-art">${victory ? '🌅' : '🌊'}</div>
    <h2 class="screen-title" style="font-size:56px">${victory ? 'THE LIGHT BURNS AGAIN' : 'THE TIDE KEEPS YOU'}</h2>
    <p class="event-text">${victory
      ? 'The Mother Below sinks beneath a calm sea, and the Ninth Light turns once more over safe water. Every ship that sees it will owe you a song.'
      : `The lantern gutters out on floor ${run.floor + 1} of ${esc(ACTS[run.act].name)}. The tower keeps your deck — but the next keeper inherits your seed: <b>${esc(run.seedText)}</b>.`}</p>
    <div class="end-stats">${stats}</div>
    <div style="display:flex;gap:16px;margin-top:36px">
      <button class="bigbtn" data-action="start">🏮 Climb Again</button>
      <button class="ghostbtn" data-action="title">Title Screen</button>
    </div>
  </section>`;
}

export function renderApp(state) {
  let html = '';
  switch (state.screen) {
    case 'title': html = titleScreen(state); break;
    case 'combat': html = combatScreen(state); break;
    case 'map': html = mapScreen(state); break;
    case 'reward': html = rewardScreen(state); break;
    case 'shop': html = shopScreen(state); break;
    case 'rest': html = restScreen(state); break;
    case 'event': html = eventScreen(state); break;
    case 'treasure': html = treasureScreen(state); break;
    case 'end': html = endScreen(state); break;
    default: html = titleScreen(state);
  }
  if (state.overlay) {
    html += state.overlay.kind === 'help' ? helpOverlay()
      : state.overlay.kind === 'codex' ? codexOverlay(state)
      : deckOverlay(state);
  }
  return html;
}
