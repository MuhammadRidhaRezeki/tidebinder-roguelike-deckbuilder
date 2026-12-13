# TIDEBINDER

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/MuhammadRidhaRezeki/tidebinder-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/MuhammadRidhaRezeki/tidebinder-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A lantern-lit roguelike deckbuilder for the desktop browser. Climb the
drowned lighthouse through three acts of branching rooms, draft a deck
card by card, read every enemy's telegraphed intent, and face the
Mother Below.

## Play

Serve the `game/` folder with any static HTTP server and open
`index.html`. No build step, no network requests, no external assets —
art is inline SVG/CSS and every sound is synthesized with WebAudio.

```sh
npx serve game        # or: python3 -m http.server -d game
```

Controls: mouse, plus keyboard `1–9` to select cards, `Space`/`Enter`
to end the turn, `D` deck, `M` map, `Esc` cancel/close. A run seed can
be typed on the title screen (or passed as `?seed=LANTERN`): the same
seed always builds the same tower.

## What's inside

- 68 original cards (64 to draft, 4 starters; attacks, skills, powers)
  plus 3 curses the tower slips into your deck — upgrades and
  synergies: Brine poison and
  detonation, Exposed, Frayed, Might, Barnacles, Block-retain,
  draw/energy engines, exhaust finishers, Retain / Innate / Ethereal
  keywords, X-cost storms, card copying and whole-hand upgrades.
- 25 foes across 3 acts — regulars, 5 elites and 3 bosses — each with
  weighted, telegraphed intents: summons, life-drains, deck curses,
  gold theft, charged slams and boss enrage phases.
- A branching map per act: fights, elites, rests (heal / forge /
  train), a salvage shop, 13 story events and treasure.
- 26 relics, 8 drinkable flasks, gold economy, card removal.
- Meta layer: 5 ascension levels, a daily seed, save & resume,
  lifetime stats and a full in-game codex of cards, relics and foes.
- Animated combat: fanned hand, floating damage numbers, particles,
  lunging foes, turn banners, an incoming-damage readout and a
  ship's log. A gentle first room (one foe, a guaranteed fighting
  opening hand) and mixed-type card drafts keep the first minutes
  readable; every intent bubble states its exact numbers.

## Source layout

| File | Job |
| --- | --- |
| `game/index.html` | Page shell |
| `game/styles.css` | Deep-sea lantern art direction |
| `game/src/cards.js` | Card pool, relics, flasks, reward drafting |
| `game/src/enemies.js` | Foes, elites, bosses, encounter tables |
| `game/src/mapgen.js` | Seeded RNG and branching tower maps |
| `game/src/combat.js` | Turn engine: intents, damage, statuses |
| `game/src/events.js` | Story-event rooms and choices |
| `game/src/art.js` | Hand-drawn inline-SVG characters |
| `game/src/render.js` | Every screen as HTML |
| `game/src/audio.js` | Synthesized WebAudio sound |
| `game/src/main.js` | Run flow, input, animation |
| `main.ts` | Hands `game/` + `screenshots/` + `dossier.json` to `/output` |

MIT licensed. Built for the make.fun roguelike deckbuilder bounty.
