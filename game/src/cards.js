// cards.js — the Tidebinder card pool, starter deck, relics and flasks.
// Every card is plain data; combat.js resolves the effect fields. `up` is the
// upgraded version's overrides, merged over the base card when a card is
// upgraded at a rest site or by an event.

export const CARDS = [
  // ---- starter deck ----
  { id:'salt-lash', name:'Salt Lash', cost:1, type:'attack', rarity:'starter', icon:'🪢',
    dmg:7, text:'Deal <b>7</b> damage.', up:{ dmg:10, text:'Deal <b>10</b> damage.' } },
  { id:'lantern-ward', name:'Lantern Ward', cost:1, type:'skill', rarity:'starter', icon:'🏮',
    block:6, text:'Gain <b>6 Block</b>.', up:{ block:9, text:'Gain <b>9 Block</b>.' } },
  { id:'kindle', name:'Kindle', cost:1, type:'skill', rarity:'starter', icon:'🕯️',
    brine:4, text:'Apply <b>4 Brine</b>.', up:{ brine:6, text:'Apply <b>6 Brine</b>.' } },
  { id:'surge', name:'Surge', cost:0, type:'skill', rarity:'starter', icon:'🌊',
    energy:1, exhaust:true, text:'Gain <b>1 Energy</b>. Exhaust.',
    up:{ energy:1, draw:1, text:'Gain <b>1 Energy</b>. Draw <b>1</b>. Exhaust.' } },

  // ---- commons ----
  { id:'hookshot', name:'Hookshot', cost:1, type:'attack', rarity:'common', icon:'⚓',
    dmg:7, draw:1, text:'Deal <b>7</b> damage. Draw <b>1</b>.',
    up:{ dmg:10, text:'Deal <b>10</b> damage. Draw <b>1</b>.' } },
  { id:'brine-dart', name:'Brine Dart', cost:0, type:'attack', rarity:'common', icon:'🎯',
    dmg:3, brine:2, text:'Deal <b>3</b> damage. Apply <b>2 Brine</b>.',
    up:{ dmg:5, brine:3, text:'Deal <b>5</b> damage. Apply <b>3 Brine</b>.' } },
  { id:'tidewall', name:'Tidewall', cost:1, type:'skill', rarity:'common', icon:'🧱',
    block:8, text:'Gain <b>8 Block</b>.', up:{ block:11, text:'Gain <b>11 Block</b>.' } },
  { id:'net-toss', name:'Net Toss', cost:1, type:'skill', rarity:'common', icon:'🕸️',
    dmg:4, frayed:2, text:'Deal <b>4</b> damage. Apply <b>2 Frayed</b>.',
    up:{ dmg:6, frayed:3, text:'Deal <b>6</b> damage. Apply <b>3 Frayed</b>.' } },
  { id:'lantern-flare', name:'Lantern Flare', cost:1, type:'attack', rarity:'common', icon:'💥',
    dmg:5, aoe:true, text:'Deal <b>5</b> damage to <b>ALL</b> enemies.',
    up:{ dmg:8, text:'Deal <b>8</b> damage to <b>ALL</b> enemies.' } },
  { id:'mend', name:'Mend', cost:1, type:'skill', rarity:'common', icon:'🩹',
    heal:5, exhaust:true, text:'Heal <b>5</b> HP. Exhaust.',
    up:{ heal:8, text:'Heal <b>8</b> HP. Exhaust.' } },
  { id:'second-wind', name:'Second Wind', cost:0, type:'skill', rarity:'common', icon:'🍃',
    draw:2, exhaust:true, text:'Draw <b>2</b> cards. Exhaust.',
    up:{ draw:3, text:'Draw <b>3</b> cards. Exhaust.' } },
  { id:'barnacle-shell', name:'Barnacle Shell', cost:1, type:'skill', rarity:'common', icon:'🐚',
    block:6, thorns:2, text:'Gain <b>6 Block</b> and <b>2 Barnacles</b>.',
    up:{ block:8, thorns:3, text:'Gain <b>8 Block</b> and <b>3 Barnacles</b>.' } },
  { id:'soak', name:'Soak', cost:1, type:'skill', rarity:'common', icon:'💧',
    exposed:2, text:'Apply <b>2 Exposed</b>.', up:{ exposed:3, text:'Apply <b>3 Exposed</b>.' } },
  { id:'riptide', name:'Riptide', cost:2, type:'attack', rarity:'common', icon:'🌀',
    dmg:12, text:'Deal <b>12</b> damage.', up:{ dmg:16, text:'Deal <b>16</b> damage.' } },
  { id:'guarded-step', name:'Guarded Step', cost:1, type:'skill', rarity:'common', icon:'👣',
    block:5, draw:1, text:'Gain <b>5 Block</b>. Draw <b>1</b>.',
    up:{ block:7, draw:1, text:'Gain <b>7 Block</b>. Draw <b>1</b>.' } },
  { id:'eel-spark', name:'Eel Spark', cost:1, type:'attack', rarity:'common', icon:'⚡',
    dmg:4, hits:2, text:'Deal <b>4</b> damage <b>twice</b>.',
    up:{ dmg:6, text:'Deal <b>6</b> damage <b>twice</b>.' } },
  { id:'keen-edge', name:'Keen Edge', cost:1, type:'power', rarity:'common', icon:'🗡️',
    might:1, text:'Gain <b>1 Might</b>.', up:{ might:2, text:'Gain <b>2 Might</b>.' } },
  { id:'salt-pouch', name:'Salt Pouch', cost:0, type:'skill', rarity:'common', icon:'🧂',
    block:4, exhaust:true, text:'Gain <b>4 Block</b>. Exhaust.',
    up:{ block:7, text:'Gain <b>7 Block</b>. Exhaust.' } },
  { id:'gull-strike', name:'Gull Strike', cost:1, type:'attack', rarity:'common', icon:'🕊️',
    dmg:8, text:'Deal <b>8</b> damage.', up:{ dmg:11, text:'Deal <b>11</b> damage.' } },
  { id:'deep-breath', name:'Deep Breath', cost:1, type:'skill', rarity:'common', icon:'🫧',
    draw:3, text:'Draw <b>3</b> cards.', up:{ cost:0, text:'Draw <b>3</b> cards.' } },

  // ---- uncommons ----
  { id:'maul-of-tides', name:'Maul of Tides', cost:2, type:'attack', rarity:'uncommon', icon:'🔨',
    dmg:9, brine:3, text:'Deal <b>9</b> damage. Apply <b>3 Brine</b>.',
    up:{ dmg:12, brine:4, text:'Deal <b>12</b> damage. Apply <b>4 Brine</b>.' } },
  { id:'venom-tide', name:'Venom Tide', cost:1, type:'skill', rarity:'uncommon', icon:'☠️',
    brine:4, aoe:true, text:'Apply <b>4 Brine</b> to <b>ALL</b> enemies.',
    up:{ brine:6, text:'Apply <b>6 Brine</b> to <b>ALL</b> enemies.' } },
  { id:'pressure-spike', name:'Pressure Spike', cost:1, type:'attack', rarity:'uncommon', icon:'🔱',
    dmgFromBlock:true, text:'Deal damage equal to your <b>Block</b>.',
    up:{ dmgFromBlock:true, block:4, text:'Gain <b>4 Block</b>. Deal damage equal to your <b>Block</b>.' } },
  { id:'iron-kelp', name:'Iron Kelp', cost:2, type:'power', rarity:'uncommon', icon:'🌿',
    plating:3, text:'At the start of your turn, gain <b>3 Block</b>.',
    up:{ plating:4, text:'At the start of your turn, gain <b>4 Block</b>.' } },
  { id:'siphon', name:'Siphon', cost:1, type:'attack', rarity:'uncommon', icon:'🩸',
    dmg:7, heal:3, text:'Deal <b>7</b> damage. Heal <b>3</b> HP.',
    up:{ dmg:10, heal:4, text:'Deal <b>10</b> damage. Heal <b>4</b> HP.' } },
  { id:'storm-lantern', name:'Storm Lantern', cost:2, type:'power', rarity:'uncommon', icon:'⛈️',
    energyPerTurn:1, text:'Gain <b>1 extra Energy</b> each turn.',
    up:{ cost:1, text:'Gain <b>1 extra Energy</b> each turn.' } },
  { id:'executioners-hook', name:"Executioner's Hook", cost:2, type:'attack', rarity:'uncommon', icon:'🪝',
    dmg:13, bonusVsExposed:8, text:'Deal <b>13</b> damage. <b>+8</b> vs Exposed.',
    up:{ dmg:17, bonusVsExposed:10, text:'Deal <b>17</b> damage. <b>+10</b> vs Exposed.' } },
  { id:'mirror-shard', name:'Mirror Shard', cost:1, type:'skill', rarity:'uncommon', icon:'🪞',
    blockFromIntent:true, text:'Gain Block equal to the <b>largest incoming hit</b>.',
    up:{ blockFromIntent:true, draw:1, text:'Gain Block equal to the <b>largest incoming hit</b>. Draw <b>1</b>.' } },
  { id:'undertow', name:'Undertow', cost:2, type:'attack', rarity:'uncommon', icon:'🌪️',
    dmg:6, hits:3, text:'Deal <b>6</b> damage <b>3 times</b>.',
    up:{ dmg:8, text:'Deal <b>8</b> damage <b>3 times</b>.' } },
  { id:'lantern-oath', name:'Lantern Oath', cost:1, type:'power', rarity:'uncommon', icon:'🔥',
    regen:2, text:'Heal <b>2</b> HP at the start of your turn.',
    up:{ regen:3, text:'Heal <b>3</b> HP at the start of your turn.' } },
  { id:'weighted-net', name:'Weighted Net', cost:2, type:'skill', rarity:'uncommon', icon:'⚖️',
    frayed:3, exposed:2, text:'Apply <b>3 Frayed</b> and <b>2 Exposed</b>.',
    up:{ frayed:4, exposed:3, text:'Apply <b>4 Frayed</b> and <b>3 Exposed</b>.' } },
  { id:'golden-current', name:'Golden Current', cost:1, type:'skill', rarity:'uncommon', icon:'🪙',
    gold:18, exhaust:true, text:'Gain <b>18 gold</b>. Exhaust.',
    up:{ gold:30, text:'Gain <b>30 gold</b>. Exhaust.' } },
  { id:'bulwark', name:'Bulwark', cost:2, type:'skill', rarity:'uncommon', icon:'🏰',
    block:14, text:'Gain <b>14 Block</b>.', up:{ block:18, text:'Gain <b>18 Block</b>.' } },
  { id:'twin-fangs', name:'Twin Fangs', cost:1, type:'attack', rarity:'uncommon', icon:'🦷',
    dmg:5, hits:2, brine:1, text:'Deal <b>5</b> damage <b>twice</b>. Apply <b>1 Brine</b>.',
    up:{ dmg:7, brine:2, text:'Deal <b>7</b> damage <b>twice</b>. Apply <b>2 Brine</b>.' } },

  // ---- rares ----
  { id:'leviathan-call', name:'Leviathan Call', cost:3, type:'attack', rarity:'rare', icon:'🐋',
    dmg:22, aoe:true, text:'Deal <b>22</b> damage to <b>ALL</b> enemies.',
    up:{ dmg:30, text:'Deal <b>30</b> damage to <b>ALL</b> enemies.' } },
  { id:'time-eddy', name:'Time Eddy', cost:2, type:'skill', rarity:'rare', icon:'⏳',
    draw:4, energy:1, exhaust:true, text:'Draw <b>4</b>. Gain <b>1 Energy</b>. Exhaust.',
    up:{ draw:5, energy:2, text:'Draw <b>5</b>. Gain <b>2 Energy</b>. Exhaust.' } },
  { id:'heart-of-the-deep', name:'Heart of the Deep', cost:3, type:'power', rarity:'rare', icon:'💙',
    might:2, regen:2, text:'Gain <b>2 Might</b>. Heal <b>2</b> each turn.',
    up:{ might:3, regen:3, text:'Gain <b>3 Might</b>. Heal <b>3</b> each turn.' } },
  { id:'perfect-storm', name:'Perfect Storm', cost:2, type:'attack', rarity:'rare', icon:'🌩️',
    dmg:5, hits:3, brine:3, aoe:true, text:'Deal <b>5</b> damage <b>3 times</b> to <b>ALL</b>. Apply <b>3 Brine</b>.',
    up:{ dmg:7, brine:4, text:'Deal <b>7</b> damage <b>3 times</b> to <b>ALL</b>. Apply <b>4 Brine</b>.' } },
  { id:'unsinkable', name:'Unsinkable', cost:2, type:'skill', rarity:'rare', icon:'🛟',
    block:16, draw:2, text:'Gain <b>16 Block</b>. Draw <b>2</b>.',
    up:{ block:20, draw:3, text:'Gain <b>20 Block</b>. Draw <b>3</b>.' } },
  { id:'drowned-crown', name:'Drowned Crown', cost:2, type:'power', rarity:'rare', icon:'👑',
    might:2, plating:2, text:'Gain <b>2 Might</b>. Gain <b>2 Block</b> each turn.',
    up:{ cost:1, text:'Gain <b>2 Might</b>. Gain <b>2 Block</b> each turn.' } },
  { id:'final-bell', name:'The Final Bell', cost:3, type:'attack', rarity:'rare', icon:'🔔',
    dmg:34, exhaust:true, text:'Deal <b>34</b> damage. Exhaust.',
    up:{ dmg:46, text:'Deal <b>46</b> damage. Exhaust.' } },
  { id:'phoenix-oil', name:'Phoenix Oil', cost:1, type:'skill', rarity:'rare', icon:'🧴',
    heal:12, energy:1, exhaust:true, text:'Heal <b>12</b> HP. Gain <b>1 Energy</b>. Exhaust.',
    up:{ heal:16, energy:2, text:'Heal <b>16</b> HP. Gain <b>2 Energy</b>. Exhaust.' } },

  // ---- commons, second tide ----
  { id:'glass-knife', name:'Glass Knife', cost:1, type:'attack', rarity:'common', icon:'🔪',
    dmg:11, ethereal:true, text:'Deal <b>11</b> damage. <b>Ethereal</b> (exhausts if unplayed).',
    up:{ dmg:15, text:'Deal <b>15</b> damage. <b>Ethereal</b>.' } },
  { id:'tide-pool', name:'Tide Pool', cost:1, type:'skill', rarity:'common', icon:'🦀',
    block:5, energy:1, text:'Gain <b>5 Block</b> and <b>1 Energy</b>.',
    up:{ block:8, text:'Gain <b>8 Block</b> and <b>1 Energy</b>.' } },
  { id:'salt-in-wound', name:'Salt in the Wound', cost:1, type:'attack', rarity:'common', icon:'🧂',
    dmg:5, bonusVsBrine:6, text:'Deal <b>5</b> damage. <b>+6</b> vs Brined foes.',
    up:{ dmg:7, bonusVsBrine:9, text:'Deal <b>7</b> damage. <b>+9</b> vs Brined foes.' } },
  { id:'driftwood-shield', name:'Driftwood Shield', cost:1, type:'skill', rarity:'common', icon:'🪵',
    block:7, retain:true, text:'Gain <b>7 Block</b>. <b>Retain</b> (kept in hand at end of turn).',
    up:{ block:10, text:'Gain <b>10 Block</b>. <b>Retain</b>.' } },
  { id:'chum', name:'Chum', cost:0, type:'skill', rarity:'common', icon:'🐟',
    exposed:1, frayed:1, text:'Apply <b>1 Exposed</b> and <b>1 Frayed</b>.',
    up:{ exposed:2, frayed:2, text:'Apply <b>2 Exposed</b> and <b>2 Frayed</b>.' } },
  { id:'keel-haul', name:'Keelhaul', cost:2, type:'attack', rarity:'common', icon:'⛵',
    dmg:10, stripBlock:true, text:'Deal <b>10</b> damage. Remove all enemy <b>Block</b> first.',
    up:{ dmg:14, text:'Deal <b>14</b> damage. Remove all enemy <b>Block</b> first.' } },
  { id:'lantern-keeper', name:"Keeper's Routine", cost:1, type:'skill', rarity:'common', icon:'🗝️',
    draw:2, block:4, text:'Draw <b>2</b>. Gain <b>4 Block</b>.',
    up:{ draw:2, block:7, text:'Draw <b>2</b>. Gain <b>7 Block</b>.' } },
  { id:'undertow-grip', name:'Undertow Grip', cost:1, type:'attack', rarity:'common', icon:'🦑',
    dmg:6, frayed:1, text:'Deal <b>6</b> damage. Apply <b>1 Frayed</b>.',
    up:{ dmg:9, frayed:2, text:'Deal <b>9</b> damage. Apply <b>2 Frayed</b>.' } },

  // ---- uncommons, second tide ----
  { id:'brine-bloom', name:'Brine Bloom', cost:1, type:'skill', rarity:'uncommon', icon:'🪸',
    brine:3, draw:1, aoe:true, text:'Apply <b>3 Brine</b> to <b>ALL</b>. Draw <b>1</b>.',
    up:{ brine:5, text:'Apply <b>5 Brine</b> to <b>ALL</b>. Draw <b>1</b>.' } },
  { id:'detonate', name:'Salt Detonation', cost:1, type:'attack', rarity:'uncommon', icon:'🧨',
    detonate:3, text:'Deal damage equal to <b>3×</b> the foe\'s <b>Brine</b>, then remove it.',
    up:{ detonate:4, text:'Deal damage equal to <b>4×</b> the foe\'s <b>Brine</b>, then remove it.' } },
  { id:'echo-chamber', name:'Echo Chamber', cost:1, type:'skill', rarity:'uncommon', icon:'🐚',
    copyRandom:true, exhaust:true, text:'Add a <b>copy</b> of a random card in your hand. Exhaust.',
    up:{ cost:0, text:'Add a <b>copy</b> of a random card in your hand. Exhaust.' } },
  { id:'storm-surge-x', name:'Storm Surge', cost:0, type:'attack', rarity:'uncommon', icon:'🌊',
    xcost:5, text:'Spend all Energy. Deal <b>5</b> damage per Energy spent.',
    up:{ xcost:7, text:'Spend all Energy. Deal <b>7</b> damage per Energy spent.' } },
  { id:'barnacle-heart', name:'Barnacle Heart', cost:1, type:'power', rarity:'uncommon', icon:'🫀',
    thorns:3, text:'Gain <b>3 Barnacles</b> (attackers take 3).',
    up:{ thorns:5, text:'Gain <b>5 Barnacles</b>.' } },
  { id:'second-lantern', name:'Second Lantern', cost:2, type:'power', rarity:'uncommon', icon:'🏮',
    drawPerTurn:1, text:'Draw <b>1 extra card</b> each turn.',
    up:{ cost:1, text:'Draw <b>1 extra card</b> each turn.' } },
  { id:'blood-tide', name:'Blood Tide', cost:2, type:'attack', rarity:'uncommon', icon:'🩸',
    dmg:14, healPerKill:8, text:'Deal <b>14</b> damage. If it kills, heal <b>8</b> HP.',
    up:{ dmg:18, healPerKill:12, text:'Deal <b>18</b> damage. If it kills, heal <b>12</b> HP.' } },
  { id:'fog-bank', name:'Fog Bank', cost:1, type:'skill', rarity:'uncommon', icon:'🌫️',
    frayed:2, aoe:true, block:5, text:'Gain <b>5 Block</b>. Apply <b>2 Frayed</b> to <b>ALL</b>.',
    up:{ frayed:3, block:8, text:'Gain <b>8 Block</b>. Apply <b>3 Frayed</b> to <b>ALL</b>.' } },
  { id:'harpoon', name:'Harpoon', cost:2, type:'attack', rarity:'uncommon', icon:'🎣',
    dmg:16, innate:true, text:'<b>Innate</b> (always in your opening hand). Deal <b>16</b> damage.',
    up:{ dmg:22, text:'<b>Innate</b>. Deal <b>22</b> damage.' } },
  { id:'tidebound-armor', name:'Tidebound Armor', cost:2, type:'power', rarity:'uncommon', icon:'🛡️',
    blockRetain:true, text:'Your <b>Block no longer fades</b> at the start of your turn.',
    up:{ cost:1, text:'Your <b>Block no longer fades</b> at the start of your turn.' } },

  // ---- rares, second tide ----
  { id:'the-ninth-light', name:'The Ninth Light', cost:3, type:'power', rarity:'rare', icon:'🌟',
    might:2, drawPerTurn:1, energyPerTurn:1, text:'Gain <b>2 Might</b>, draw <b>+1</b> and gain <b>+1 Energy</b> each turn.',
    up:{ cost:2, text:'Gain <b>2 Might</b>, draw <b>+1</b> and gain <b>+1 Energy</b> each turn.' } },
  { id:'maelstrom', name:'Maelstrom', cost:3, type:'attack', rarity:'rare', icon:'🌀',
    dmg:9, hits:3, aoe:true, text:'Deal <b>9</b> damage <b>3 times</b> to <b>ALL</b> enemies.',
    up:{ dmg:12, text:'Deal <b>12</b> damage <b>3 times</b> to <b>ALL</b> enemies.' } },
  { id:'dead-calm', name:'Dead Calm', cost:2, type:'skill', rarity:'rare', icon:'🪞',
    block:12, energy:2, draw:2, exhaust:true, text:'Gain <b>12 Block</b>, <b>2 Energy</b>, draw <b>2</b>. Exhaust.',
    up:{ block:16, draw:3, text:'Gain <b>16 Block</b>, <b>2 Energy</b>, draw <b>3</b>. Exhaust.' } },
  { id:'crown-of-salt', name:'Crown of Salt', cost:2, type:'power', rarity:'rare', icon:'👑',
    brineOnHit:2, text:'Your Attacks apply <b>2 Brine</b>.',
    up:{ brineOnHit:3, text:'Your Attacks apply <b>3 Brine</b>.' } },
  { id:'leviathans-heart', name:"Leviathan's Heart", cost:2, type:'power', rarity:'rare', icon:'🐋',
    mightPerKill:1, healPerKill:4, text:'Whenever a foe dies, gain <b>1 Might</b> and heal <b>4</b> HP.',
    up:{ cost:1, text:'Whenever a foe dies, gain <b>1 Might</b> and heal <b>4</b> HP.' } },
  { id:'perfect-tide', name:'Perfect Tide', cost:1, type:'skill', rarity:'rare', icon:'🌕',
    upgradeHand:true, exhaust:true, text:'<b>Upgrade</b> every card in your hand for this combat. Exhaust.',
    up:{ cost:0, text:'<b>Upgrade</b> every card in your hand for this combat. Exhaust.' } },
  { id:'anchor-drop', name:'Anchor Drop', cost:3, type:'attack', rarity:'rare', icon:'⚓',
    dmg:26, exposed:2, text:'Deal <b>26</b> damage. Apply <b>2 Exposed</b>.',
    up:{ dmg:34, exposed:3, text:'Deal <b>34</b> damage. Apply <b>3 Exposed</b>.' } },
  { id:'siren-song', name:'Siren Song', cost:2, type:'skill', rarity:'rare', icon:'🧜',
    frayed:3, exposed:2, aoe:true, text:'Apply <b>3 Frayed</b> and <b>2 Exposed</b> to <b>ALL</b> enemies.',
    up:{ cost:1, text:'Apply <b>3 Frayed</b> and <b>2 Exposed</b> to <b>ALL</b> enemies.' } },

  // ---- curses: the tower adds these to your deck ----
  { id:'curse-sodden', name:'Sodden', cost:0, type:'curse', rarity:'curse', icon:'💧',
    unplayable:true, ethereal:true, text:'<b>Unplayable.</b> Ethereal. The pages stick together.' },
  { id:'curse-regret', name:'Regret', cost:0, type:'curse', rarity:'curse', icon:'🌑',
    unplayable:true, endTurnDmg:3, text:'<b>Unplayable.</b> At end of turn, lose <b>3 HP</b>.' },
  { id:'curse-doubt', name:'Doubt', cost:1, type:'curse', rarity:'curse', icon:'🫥',
    frayedSelf:1, exhaust:true, text:'Gain <b>1 Frayed</b>. Exhaust. (You can pay to shake it off.)' },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));

/** A physical card instance in a deck: {uid, id, up}. */
export function cardDef(inst) {
  const base = CARD_BY_ID[inst.id];
  if (!inst.up || !base.up) return base;
  return { ...base, ...base.up, up: base.up };
}

export function starterDeck() {
  return ['salt-lash','salt-lash','salt-lash','salt-lash',
          'lantern-ward','lantern-ward','lantern-ward','lantern-ward',
          'kindle','surge'];
}

export const RELICS = [
  { id:'brass-compass', name:'Brass Compass', icon:'🧭', text:'Gain 25% more gold from fights.' },
  { id:'oilskin-coat', name:'Oilskin Coat', icon:'🧥', text:'+10 Max HP. Heal 10 now.' },
  { id:'ember-wick', name:'Ember Wick', icon:'🕯️', text:'Your first Attack each combat deals +5 damage.' },
  { id:'tide-pearl', name:'Tide Pearl', icon:'🦪', text:'Draw 2 extra cards on turn 1 of each combat.' },
  { id:'barnacle-idol', name:'Barnacle Idol', icon:'🗿', text:'Start each combat with 3 Barnacles.' },
  { id:'salt-heart', name:'Salt Heart', icon:'🧂', text:'Heal 3 HP after each combat.' },
  { id:'storm-glass', name:'Storm Glass', icon:'🔮', text:'Gain 1 extra Energy on turn 1 of each combat.' },
  { id:'ledger', name:"Mermaid's Ledger", icon:'📒', text:'Shop prices are 25% lower.' },
  { id:'anchor-charm', name:'Anchor Charm', icon:'⚓', text:'Start each combat with 9 Block.' },
  { id:'eel-skin', name:'Eel Skin', icon:'🐍', text:'Brine you apply is +1.' },
  { id:'captains-bell', name:"Captain's Bell", icon:'🔔', text:'Elites drop an extra relic choice of gold (+60).' },
  { id:'moon-chart', name:'Moon Chart', icon:'🌙', text:'+6 Max HP. Rest sites heal 10 more.' },
  { id:'glass-eye', name:'Glass Eye', icon:'👁️', text:'Draw 1 extra card each turn.' },
  { id:'drowned-crown-relic', name:'Crown of the Deep', icon:'👑', text:'Start each combat with 1 Might.' },
  { id:'lucky-doubloon', name:'Lucky Doubloon', icon:'🪙', text:'Gain 90 gold now.' },
  { id:'phoenix-feather', name:'Phoenix Feather', icon:'🪶', text:'The first time you would die, revive at 30% HP.' },
  { id:'keepers-key', name:"Keeper's Key", icon:'🗝️', text:'Start each combat with 1 extra Energy.' },
  { id:'siren-pearl', name:'Siren Pearl', icon:'🫧', text:'Elites and bosses start with 3 Brine.' },
  { id:'iron-anchor', name:'Iron Anchor', icon:'⚓', text:'Block you gain is +2.' },
  { id:'gilded-net', name:'Gilded Net', icon:'🥅', text:'Card rewards offer 4 choices instead of 3.' },
  { id:'whalebone-dice', name:'Whalebone Dice', icon:'🎲', text:'Whenever you play a 0-cost card, draw 1 (once per turn).' },
  { id:'deep-chart', name:'Chart of the Deep', icon:'🗺️', text:'Rest sites also let you remove a card.' },
  { id:'storm-bottle', name:'Storm Bottle', icon:'🍾', text:'Flasks are 50% stronger.' },
  { id:'barnacle-crown', name:'Barnacle Crown', icon:'🐚', text:'Start each combat with 2 Plating (Block each turn).' },
  { id:'tide-clock', name:'Tide Clock', icon:'🕰️', text:'Every 3rd turn, gain 2 Energy.' },
  { id:'mother-pearl', name:'Mother Pearl', icon:'🦪', text:'+14 Max HP. Heal 14 now.' },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));

export const FLASKS = [
  { id:'heal', name:'Restorative Flask', icon:'🧪', text:'Heal 14 HP.' },
  { id:'energy', name:'Storm Flask', icon:'⚡', text:'Gain 2 Energy.' },
  { id:'bomb', name:'Powder Flask', icon:'💣', text:'Deal 16 damage to ALL enemies.' },
  { id:'ward', name:'Ward Flask', icon:'🛡️', text:'Gain 14 Block.' },
  { id:'brine', name:'Brine Flask', icon:'☠️', text:'Apply 6 Brine to ALL enemies.' },
  { id:'might', name:'Might Flask', icon:'💪', text:'Gain 2 Might.' },
  { id:'draw', name:'Clarity Flask', icon:'🔭', text:'Draw 3 cards.' },
  { id:'gold', name:'Gilded Flask', icon:'🪙', text:'Gain 60 gold.' },
];
export const FLASK_BY_ID = Object.fromEntries(FLASKS.map(f => [f.id, f]));

/** Weighted reward pool by rarity for the given act (later acts, richer cards). */
export function rewardPool(rng, act, count, elite = false) {
  const out = [];
  const guard = new Set();
  let tries = 0;
  while (out.length < count && tries++ < 200) {
    const roll = rng();
    const rareChance = (elite ? 0.16 : 0.07) + act * 0.02;
    const uncommonChance = 0.34 + act * 0.03;
    const rarity = roll < rareChance ? 'rare' : roll < rareChance + uncommonChance ? 'uncommon' : 'common';
    const pool = CARDS.filter(c => c.rarity === rarity);
    const pick = pool[Math.floor(rng() * pool.length)];
    if (guard.has(pick.id)) continue;
    guard.add(pick.id);
    out.push(pick.id);
  }
  // A draft of three block skills is no choice at all: guarantee at
  // least one attack and one non-attack among the offers.
  const byId = id => CARDS.find(c => c.id === id);
  const swapIn = type => {
    const pool = CARDS.filter(c => c.type === type && c.rarity !== 'starter' && !guard.has(c.id));
    if (!pool.length || out.length < 2) return;
    const pick = pool[Math.floor(rng() * pool.length)];
    guard.delete(out[out.length - 1]);
    guard.add(pick.id);
    out[out.length - 1] = pick.id;
  };
  if (!out.some(id => byId(id).type === 'attack')) swapIn('attack');
  if (out.every(id => byId(id).type === 'attack')) swapIn('skill');
  return out;
}

export const CARD_PRICE = { common: 55, uncommon: 85, rare: 150, starter: 40, curse: 0 };
