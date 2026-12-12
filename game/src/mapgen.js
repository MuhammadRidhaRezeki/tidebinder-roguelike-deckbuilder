// mapgen.js — seeded randomness and the branching tower map.
// A run is three acts; each act is a lattice of rooms (rows of nodes with
// edges upward) ending in a boss. The player picks a path, so every run
// through the same seed still forks into different fights and rewards.

export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function makeRng(seedInt) {
  let a = seedInt >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const NODE_META = {
  fight:    { icon:'⚔️', label:'Fight' },
  elite:    { icon:'💀', label:'Elite' },
  rest:     { icon:'🔥', label:'Rest' },
  shop:     { icon:'🪙', label:'Shop' },
  event:    { icon:'❓', label:'Event' },
  treasure: { icon:'🎁', label:'Treasure' },
  boss:     { icon:'👑', label:'Boss' },
};

const ROW_KINDS = [
  ['fight','fight','fight','fight'],                                   // row 0: always a fight
  ['fight','event','fight','shop'],
  ['fight','elite','fight','event'],
  ['rest','fight','treasure','fight'],
  ['fight','shop','elite','fight'],
  ['event','fight','fight','rest'],
  ['elite','fight','shop','fight'],
  ['fight','event','elite','treasure'],
  ['rest','rest','rest','rest'],                                       // row 8: breathe before the boss
];

/**
 * Build one act's map. Nodes carry x/y in 0..1 space for rendering;
 * `next` lists node ids one row up. Every node has at least one edge in
 * and one edge out, so no path ever dead-ends before the boss.
 */
export function generateMap(rng, act) {
  const rows = ROW_KINDS.length;
  const cols = 4;
  const nodes = [];
  const byId = {};
  for (let r = 0; r < rows; r++) {
    const kinds = shuffle(rng, ROW_KINDS[r]);
    for (let c = 0; c < cols; c++) {
      const node = {
        id: `a${act}r${r}c${c}`, row: r, col: c, kind: kinds[c],
        x: (c + 0.5) / cols + (rng() - 0.5) * 0.05,
        y: 0.90 - r * 0.089,
        next: [], done: false,
      };
      nodes.push(node); byId[node.id] = node;
    }
  }
  const boss = { id:`a${act}boss`, row: rows, col: 1.5, kind:'boss', x:0.5, y:0.082, next:[], done:false };
  nodes.push(boss); byId[boss.id] = boss;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const node = byId[`a${act}r${r}c${c}`];
      if (r === rows - 1) { node.next = [boss.id]; continue; }
      const targets = new Set();
      targets.add(c);
      if (c > 0 && rng() < 0.55) targets.add(c - 1);
      if (c < cols - 1 && rng() < 0.55) targets.add(c + 1);
      if (rng() < 0.3) targets.add(Math.max(0, Math.min(cols - 1, c + (rng() < 0.5 ? -1 : 1))));
      node.next = [...targets].sort((a, b) => a - b).map(t => `a${act}r${r + 1}c${t}`);
    }
  }
  // Guarantee every node above row 0 is reachable from somewhere below.
  for (let r = 1; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const id = `a${act}r${r}c${c}`;
      const hasIn = nodes.some(n => n.row === r - 1 && n.next.includes(id));
      if (!hasIn) {
        const below = byId[`a${act}r${r - 1}c${c}`];
        below.next = [...new Set([...below.next, id])];
      }
    }
  }
  return { nodes, byId, bossId: boss.id, rows };
}

/** Node ids the player may enter next (row 0 at act start, else edges). */
export function availableNodes(map, currentId) {
  if (!currentId) return map.nodes.filter(n => n.row === 0).map(n => n.id);
  const cur = map.byId[currentId];
  return cur ? cur.next.filter(id => !map.byId[id].done) : [];
}
