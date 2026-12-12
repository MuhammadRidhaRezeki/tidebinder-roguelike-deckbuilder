// events.js — the tower's strange rooms. Each event offers real choices
// with real costs; main.js applies the chosen outcome to the run.

export const EVENTS = [
  { id:'shrine', icon:'⛲', title:'The Salt Shrine',
    text:'A shrine of white salt stands dry in the flooded dark. Its bowl is full of coins from ships that never made harbour. The inscription reads: "Take, and be taken from."',
    choices:[
      { label:'<b>Take the offering</b> — gain 70 gold, lose 6 HP', fx:{ gold:70, hp:-6 } },
      { label:'<b>Pray</b> — heal 14 HP', fx:{ heal:14 } },
      { label:'<b>Leave it be</b>', fx:{} },
    ] },
  { id:'library', icon:'📚', title:'The Drowned Library',
    text:'Books swell like sponges on tilted shelves. One volume is still dry, chained to a lectern, its pages turning by themselves in the current.',
    choices:[
      { label:'<b>Read the dry book</b> — gain a random card', fx:{ card:'random' } },
      { label:'<b>Study its margins</b> — upgrade a random card', fx:{ upgradeRandom:true } },
      { label:'<b>Burn it for warmth</b> — heal 8 HP', fx:{ heal:8 } },
    ] },
  { id:'gambler', icon:'🎲', title:'The Gambler of the Deep',
    text:'A figure in a diving bell helmet rolls dice of carved whalebone. "Double or drown, keeper. The sea loves a wager."',
    choices:[
      { label:'<b>Wager 50 gold</b> — 50% to win 120, else lose it', fx:{ gamble:50 }, needGold:50 },
      { label:'<b>Wager blood</b> — lose 8 HP, gain a relic', fx:{ hp:-8, relic:true } },
      { label:'<b>Walk away</b>', fx:{} },
    ] },
  { id:'forge', icon:'🔨', title:'The Sunken Forge',
    text:'A forge still burns underwater, fed by some patient magic. Its hammer rises and falls on its own, waiting for work.',
    choices:[
      { label:'<b>Reforge a card</b> — upgrade a card of your choice', fx:{ upgradeChoice:true } },
      { label:'<b>Melt a card down</b> — remove a card, gain 40 gold', fx:{ removeChoice:true, gold:40 } },
      { label:'<b>Warm your hands</b> — heal 10 HP', fx:{ heal:10 } },
    ] },
  { id:'whale', icon:'🐋', title:'The Beached Leviathan',
    text:'Something vast breathes slowly in a flooded hall, barnacled and ancient. One eye opens. It is not afraid of you. It may be offering something.',
    choices:[
      { label:'<b>Take a barnacle charm</b> — gain a relic, lose 5 HP', fx:{ relic:true, hp:-5 } },
      { label:'<b>Sing to it</b> — +6 Max HP', fx:{ maxHp:6 } },
      { label:'<b>Back away slowly</b>', fx:{} },
    ] },
  { id:'mirror', icon:'🪞', title:'The Tide Mirror',
    text:'A mirror of still water hangs in a frame of driftwood. Your reflection is holding cards you do not own, and smiling a half-second too late.',
    choices:[
      { label:'<b>Trade with yourself</b> — gain a rare card, lose 7 HP', fx:{ card:'rare', hp:-7 } },
      { label:'<b>Shatter it</b> — gain 55 gold', fx:{ gold:55 } },
      { label:'<b>Cover it with your coat</b> — heal 6 HP', fx:{ heal:6 } },
    ] },
  { id:'feast', icon:'🍲', title:'The Captain\'s Table',
    text:'A banquet laid for twelve, untouched, steam still rising from the soup. The chairs are pushed back as if everyone left in a hurry, long ago.',
    choices:[
      { label:'<b>Eat well</b> — heal 18 HP', fx:{ heal:18 } },
      { label:'<b>Pack supplies</b> — gain a flask and 30 gold', fx:{ flask:true, gold:30 } },
      { label:'<b>Take the silver</b> — gain 85 gold, lose 4 HP', fx:{ gold:85, hp:-4 } },
    ] },
];
