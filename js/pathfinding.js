// =====================================================================
// PATHFINDING (A*)
// Acha um caminho de casas livres de (sx, sy) até um objetivo.
//   exact = true  -> chegar exatamente na casa goal.x, goal.y
//   exact = false -> chegar numa casa VIZINHA do retângulo goal
//                    (para coletar, construir ou atacar algo)
//   nearest = true -> se não der para chegar, vai até a casa alcançável
//                     mais perto do objetivo (em vez de não andar)
//   team   = time de quem anda (o próprio portão deixa passar)
//   breach = true -> muralhas/portões do inimigo contam como passáveis,
//                    mas caras (para achar qual peça quebrar)
// Devolve uma lista de [x, y] ou null se não houver caminho.
// =====================================================================
import { MAP_SIZE } from './config.js';
import { G, tileIndex, inBounds, canWalk } from './state.js';

// Limite de casas visitadas por busca (cresce no mapa grande: 6000 no 48 e no 96, ~12300 no 192)
const maxNodes = () => Math.max(6000, MAP_SIZE * 64);

// Recurso (árvore, ouro, frutas) é desenhado menor que a casa: entre dois
// recursos que só se tocam pela quina há um vão de verdade, e dá para passar.
// Entre prédios ou água, não.
const thin = i => { const o = G.objectAt[i]; return !!o && o.kind === 'r'; };
const sideOk = (i, team) => canWalk(i, team) || thin(i);
// Peça de muralha/portão de outro time (pode ser quebrada)
const breakable = (i, team) => { const o = G.objectAt[i]; return !!o && o.kind === 'b' && (o.wall || o.gate) && o.team !== team; };

export function findPath(sx, sy, goal, exact = false, nearest = false, team = -1, breach = false) {
  sx = Math.max(0, Math.min(MAP_SIZE - 1, Math.floor(sx)));
  sy = Math.max(0, Math.min(MAP_SIZE - 1, Math.floor(sy)));
  const size = goal.size || 1;
  const gx = goal.x + size / 2 - 0.5, gy = goal.y + size / 2 - 0.5;

  const isGoal = exact
    ? (x, y) => x === goal.x && y === goal.y
    : (x, y) => x >= goal.x - 1 && x <= goal.x + size && y >= goal.y - 1 && y <= goal.y + size &&
                !(x >= goal.x && x < goal.x + size && y >= goal.y && y < goal.y + size);

  // Já está no lugar: só anda até o centro da própria casa
  if (isGoal(sx, sy)) return [[sx, sy]];

  const total = MAP_SIZE * MAP_SIZE;
  const cost = new Float32Array(total).fill(1e9);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const heap = new MinHeap();

  // Estimativa de distância (octile) até o objetivo
  const h = (x, y) => {
    const a = Math.abs(x - gx), b = Math.abs(y - gy);
    return Math.max(a, b) + 0.414 * Math.min(a, b);
  };

  const start = tileIndex(sx, sy);
  cost[start] = 0;
  heap.push(h(sx, sy), start);

  let visited = 0, best = start, bestH = h(sx, sy);
  const limit = maxNodes();
  while (heap.size && visited++ < limit) {
    const i = heap.pop();
    if (closed[i]) continue;
    closed[i] = 1;
    const x = i % MAP_SIZE, y = (i / MAP_SIZE) | 0;

    if (isGoal(x, y)) return buildPath(cameFrom, start, i);
    const hi = h(x, y);
    if (hi < bestH) { bestH = hi; best = i; }

    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (!inBounds(nx, ny)) continue;
      const ni = tileIndex(nx, ny);
      if (closed[ni]) continue;
      let extra = 0;
      if (!canWalk(ni, team)) {
        if (!breach || !breakable(ni, team)) continue;
        extra = 6 + G.objectAt[ni].hp / 40;   // quebrar custa tempo: prefere a peça mais fraca
      }
      // Diagonal: não corta quina de prédio nem de água (recurso pode)
      if (dx && dy && !(sideOk(tileIndex(x + dx, y), team) && sideOk(tileIndex(x, y + dy), team))) continue;
      const newCost = cost[i] + (dx && dy ? 1.414 : 1) + extra;
      if (newCost < cost[ni]) {
        cost[ni] = newCost;
        cameFrom[ni] = i;
        heap.push(newCost + h(nx, ny), ni);
      }
    }
  }
  if (nearest && best !== start) return buildPath(cameFrom, start, best);
  return null;
}

function buildPath(cameFrom, start, end) {
  const path = [];
  for (let c = end; c !== start; c = cameFrom[c]) path.push([c % MAP_SIZE, (c / MAP_SIZE) | 0]);
  return path.reverse();
}

// Distância de uma unidade até algo: retângulo (construção/recurso) ou outra unidade
export function distanceTo(u, target) {
  if (target.size) {
    const dx = Math.max(target.x - u.x, 0, u.x - (target.x + target.size));
    const dy = Math.max(target.y - u.y, 0, u.y - (target.y + target.size));
    return Math.hypot(dx, dy);
  }
  return Math.hypot(u.x - target.x, u.y - target.y);
}

// Fila de prioridade simples (heap binário)
class MinHeap {
  constructor() { this.items = []; }
  get size() { return this.items.length; }
  push(priority, value) {
    const a = this.items;
    a.push([priority, value]);
    let c = a.length - 1;
    while (c) {
      const p = (c - 1) >> 1;
      if (a[p][0] <= a[c][0]) break;
      [a[p], a[c]] = [a[c], a[p]];
      c = p;
    }
  }
  pop() {
    const a = this.items, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let c = 0;
      for (;;) {
        const l = 2 * c + 1, r = l + 1;
        let m = c;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === c) break;
        [a[m], a[c]] = [a[c], a[m]];
        c = m;
      }
    }
    return top[1];
  }
}
