// =====================================================================
// PORTEIRA DA FAZENDA
// A cerca bloqueia: a Fazenda ocupa o chão como um prédio e só se entra
// ou sai dela pela porteira. Fazendas encostadas são uma roça só (por
// dentro não há cerca). O caminho (pathfinding.js) e o desenho usam as
// mesmas porteiras.
// =====================================================================
import { G, tileIndex, inBounds, canWalk } from './state.js';

export const farmAt = (x, y) => { const o = inBounds(x, y) && G.objectAt[tileIndex(x, y)]; return o && o.kind === 'b' && o.type === 'farm' ? o : null; };

// Por lado: casas de fora, casas de dentro (na mesma ordem) e o meio da porteira
const SIDES = {
  F: { dir: [0, 1], out: [[0, 2], [1, 2]], in: [[0, 1], [1, 1]], at: [1, 2] },
  R: { dir: [1, 0], out: [[2, 0], [2, 1]], in: [[1, 0], [1, 1]], at: [2, 1] },
  L: { dir: [-1, 0], out: [[-1, 0], [-1, 1]], in: [[0, 0], [0, 1]], at: [0, 1] },
  B: { dir: [0, -1], out: [[0, -1], [1, -1]], in: [[0, 0], [1, 0]], at: [1, 0] },
};
const outside = (f, s) => SIDES[s].out.every(([i, j]) => !farmAt(f.x + i, f.y + j));
const usable = (f, s) => outside(f, s) && SIDES[s].out.some(([i, j]) => inBounds(f.x + i, f.y + j) && canWalk(tileIndex(f.x + i, f.y + j)));

// Todas as fazendas encostadas em f (ela junto)
export function cluster(f) {
  const out = [f], seen = new Set(out);
  for (let k = 0; k < out.length; k++) {
    const a = out[k];
    for (const s of Object.values(SIDES)) for (const [i, j] of s.out) {
      const o = farmAt(a.x + i, a.y + j);
      if (o && !seen.has(o)) { seen.add(o); out.push(o); }
    }
  }
  return out;
}

// Os portões da roça: um por lado do grupo inteiro, na Fazenda mais de fora daquele lado (a do meio, se forem várias).
// Lado tapado por outra construção passa para a próxima Fazenda livre. Devolve Map fazenda -> lados ('F', 'R', 'L', 'B').
function gates(f) {
  const all = cluster(f), out = new Map();
  for (const [s, { dir: [dx, dy] }] of Object.entries(SIDES)) {
    const free = all.filter(o => usable(o, s));
    if (!free.length) continue;
    const far = o => o.x * dx + o.y * dy, side = o => dx ? o.y : o.x, top = Math.max(...free.map(far));
    const row = free.filter(o => far(o) === top).sort((a, b) => side(a) - side(b)), o = row[Math.floor((row.length - 1) / 2)];
    out.set(o, (out.get(o) || '') + s);
  }
  return out;
}
export const gateSides = f => gates(f).get(f) || '';

// Portões da roça de f para ir da casa `from` (fora) à casa `to` (dentro), do trajeto mais curto ao mais longo
export function gatesBetween(f, from, to) {
  const list = [];
  for (const [o, sides] of gates(f)) for (const s of sides) {
    let best = null;
    SIDES[s].out.forEach(([i, j], k) => {
      const x = o.x + i, y = o.y + j;
      if (!inBounds(x, y) || !canWalk(tileIndex(x, y))) return;
      const [a, b] = SIDES[s].in[k], inX = o.x + a, inY = o.y + b;
      const d = Math.hypot(x - from[0], y - from[1]) + Math.hypot(inX - to[0], inY - to[1]);
      if (!best || d < best.d) best = { d, out: [x, y], in: [inX, inY], point: [o.x + SIDES[s].at[0] - 0.5, o.y + SIDES[s].at[1] - 0.5, 1] };
    });
    if (best) list.push(best);
  }
  return list.sort((a, b) => a.d - b.d);
}

// Caminho por dentro da roça, casa a casa sem diagonal (não sai pela quina da cerca). Sem a casa de partida.
export function insidePath(from, to) {
  const key = (x, y) => y * 4096 + x, prev = new Map([[key(...from), null]]), q = [from];
  for (let k = 0; k < q.length; k++) {
    const [x, y] = q[k];
    if (x === to[0] && y === to[1]) {
      const path = [];
      for (let p = q[k]; prev.get(key(...p)); p = prev.get(key(...p))) path.push([p[0], p[1], 1]);
      return path.reverse();
    }
    for (const [i, j] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (!prev.has(key(i, j)) && farmAt(i, j)) { prev.set(key(i, j), q[k]); q.push([i, j]); }
  }
  return null;
}
