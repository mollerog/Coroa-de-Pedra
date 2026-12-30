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
import { dangerMap } from './reliquias.js';
import { MAP_SIZE } from './config.js';
import { G, tileIndex, inBounds, canWalk, CLIMB } from './state.js';
import { farmAt, cluster, gatesBetween, insidePath } from './porta.js';

// Limite de casas visitadas por busca (6000 no 48 e no 96, ~12300 no 192).
// Ao bater no limite, um teste rápido (reachable) diz se o objetivo é
// alcançável; se for, a busca segue até achar (no 192, travessias longas
// passavam do limite e davam "sem caminho" com caminho existindo).
let cost = new Float32Array(0), cameFrom = new Int32Array(0), seenAt = new Uint32Array(0), closedAt = new Uint32Array(0), gen = 0;
let reachAt = new Uint32Array(0), stack = new Int32Array(0), rgen = 0;
// Último teste sem saída: no mesmo instante de jogo, quem sai de uma casa
// que aquele teste visitou e quer o mesmo objetivo também não chega (vários
// atacantes recalculam juntos; assim só o primeiro paga o teste).
let noWay = { g: null, t: -1, key: '', r: 0 };
const maxNodes = () => Math.max(6000, MAP_SIZE * 64);

// Recurso (árvore, ouro, frutas) é desenhado menor que a casa: entre dois
// recursos que só se tocam pela quina há um vão de verdade, e dá para passar.
// Entre prédios ou água, não.
const thin = i => { const o = G.objectAt[i]; return !!o && o.kind === 'r' && o.type !== 'fish'; };
const sideOk = (i, team) => canWalk(i, team) || thin(i);
// Peça de muralha/portão de outro time (pode ser quebrada). Com breach = 'all', qualquer construção de outro time.
const breakable = (i, team, breach) => { const o = G.objectAt[i]; return !!o && o.kind === 'b' && (breach === 'all' || o.wall || o.gate || o.type === 'farm') && o.team !== team; };

// Terra firme: casas ligadas a pé sem atravessar água (ponte liga). Duas ilhas = dois números; água = -1.
// Sai do chão, sem olhar prédio nem recurso, e é refeito só quando o mapa muda.
let land = null;
function lands() {
  if (land && land.tile === G.tile && land.n === MAP_SIZE) return land;
  const N = MAP_SIZE, tile = G.tile, label = new Int16Array(N * N).fill(-1), q = [], sizes = [];
  for (let s = 0; s < N * N; s++) {
    if (tile[s] === 1 || label[s] >= 0) continue;
    const id = sizes.length; let n = 0;
    label[s] = id; q.push(s);
    while (q.length) {
      const i = q.pop(), x = i % N; n++;
      for (const j of [x > 0 ? i - 1 : -1, x < N - 1 ? i + 1 : -1, i - N, i + N]) if (j >= 0 && j < N * N && tile[j] !== 1 && label[j] < 0) { label[j] = id; q.push(j); }
    }
    sizes.push(n);
  }
  return land = { tile, n: N, label, sizes };
}
export const landAt = (x, y) => { x = Math.floor(x); y = Math.floor(y); return inBounds(x, y) ? lands().label[tileIndex(x, y)] : -1; };
export const landSizes = () => lands().sizes;   // casas de cada terra (índice = landAt)
const landOf = e => e.size ? landAt(e.x + e.size / 2, e.y + e.size / 2) : landAt(e.x, e.y);
// Dá para ir de um ao outro sem barco? (na dúvida, com um deles na água, sim: quem chama decide)
export const sameLand = (a, b) => { const p = landOf(a), q = landOf(b); return p < 0 || q < 0 || p === q; };

// Saindo de dentro de uma Fazenda, ou indo para dentro, o caminho passa pela porteira (porta.js).
// Os pontos com [2] = 1 ficam dentro da cerca ou na porteira: followPath não os trata como bloqueio.
export function findPath(sx, sy, goal, exact = false, nearest = false, team = -1, breach = false, calm = false) {
  sx = Math.max(0, Math.min(MAP_SIZE - 1, Math.floor(sx)));
  sy = Math.max(0, Math.min(MAP_SIZE - 1, Math.floor(sy)));
  const from = farmAt(sx, sy), into = farmGoal(goal);
  if (!from && !into) return walk(sx, sy, goal, exact, nearest, team, breach, calm);
  const to = into && (into === goal ? [goal.x, goal.y] : [Math.floor(goal.x), Math.floor(goal.y)]);
  if (from && into && cluster(from).includes(into)) return insidePath([sx, sy], to) || [[sx, sy]];
  // portão que dá num canto sem saída não serve: tenta o seguinte
  const go = (head, x, y) => {
    if (!into) { const rest = walk(x, y, goal, exact, false, team, breach, calm); return rest && head.concat(rest); }
    for (const door of gatesBetween(into, [x, y], to)) {
      const mid = walk(x, y, { x: door.out[0], y: door.out[1] }, true, false, team, breach, calm);
      if (mid) return head.concat(mid, [door.point, [...door.in, 1]], insidePath(door.in, to));
    }
    return null;
  };
  const exits = from ? gatesBetween(from, to || [goal.x, goal.y], [sx, sy]) : [];
  const starts = exits.length ? exits.map(e => [[...insidePath([sx, sy], e.in), e.point, [...e.out, 1]], ...e.out]) : [[[], sx, sy]];
  for (const s of starts) { const path = go(...s); if (path) return path; }
  if (!nearest) return null;
  // sem caminho até o fim: vai o mais perto possível, sem pular a cerca
  const [head, x, y] = starts[0], near = walk(x, y, goal, exact, true, team, breach, calm);
  return near && head.concat(near);
}
// O objetivo está dentro de uma cerca? Devolve a Fazenda. Fazenda sem chão livre em volta
// (no meio de outras) também: obra, conserto e ataque entram nela.
function farmGoal(goal) {
  if ((goal.size || 1) === 1) return farmAt(Math.floor(goal.x), Math.floor(goal.y));
  if (goal.type !== 'farm') return null;
  for (let y = goal.y - 1; y <= goal.y + goal.size; y++) for (let x = goal.x - 1; x <= goal.x + goal.size; x++)
    if (inBounds(x, y) && canWalk(tileIndex(x, y))) return null;
  return goal;
}

function walk(sx, sy, goal, exact, nearest, team, breach, calm) {
  const size = goal.size || 1;
  const gx = goal.x + size / 2 - 0.5, gy = goal.y + size / 2 - 0.5;

  const isGoal = exact
    ? (x, y) => x === goal.x && y === goal.y
    : (x, y) => x >= goal.x - 1 && x <= goal.x + size && y >= goal.y - 1 && y <= goal.y + size &&
                !(x >= goal.x && x < goal.x + size && y >= goal.y && y < goal.y + size);

  // Já está no lugar: só anda até o centro da própria casa
  if (isGoal(sx, sy)) return [[sx, sy]];

  // Do outro lado da água: nem procura (senão a busca varre a ilha inteira a cada tentativa)
  const from = nearest ? -1 : landAt(sx, sy);
  if (from >= 0) {
    let ok = false;
    for (let y = goal.y - 1; y <= goal.y + size && !ok; y++) for (let x = goal.x - 1; x <= goal.x + size; x++) if (isGoal(x, y) && landAt(x, y) === from) { ok = true; break; }
    if (!ok) return null;
  }

  // Tabelas reaproveitadas entre buscas: a marca da busca atual (gen) diz
  // se o valor da casa vale nesta busca; assim não é preciso limpar o mapa
  // inteiro a cada chamada (no mapa de 192 são 36 864 casas).
  const total = MAP_SIZE * MAP_SIZE;
  if (seenAt.length !== total) { cost = new Float32Array(total); cameFrom = new Int32Array(total); seenAt = new Uint32Array(total); closedAt = new Uint32Array(total); gen = 0; }
  if (++gen === 0xffffffff) { seenAt.fill(0); closedAt.fill(0); gen = 1; }
  const g = gen;
  const costOf = i => seenAt[i] === g ? cost[i] : 1e9;
  heap.clear();

  // Estimativa de distância (octile) até o objetivo
  const h = (x, y) => {
    const a = Math.abs(x - gx), b = Math.abs(y - gy);
    return Math.max(a, b) + 0.414 * Math.min(a, b);
  };

  const start = tileIndex(sx, sy);
  cost[start] = 0; cameFrom[start] = -1; seenAt[start] = g;
  heap.push(h(sx, sy), start);

  const shy = calm ? null : dangerMap(team < 0 ? team : team % CLIMB);   // volta de baú guardado que o time conhece: custa mais, mas passa se não houver outro jeito
  let visited = 0, best = start, bestH = h(sx, sy);
  let limit = maxNodes();
  while (heap.size) {
    if (visited++ >= limit) {
      if (!reachable(start, isGoal, team, breach, `${goal.x},${goal.y},${size},${+exact},${team},${breach}`)) break;
      limit = Infinity;   // alcançável: o A* acha antes de o heap esvaziar
    }
    const i = heap.pop();
    if (closedAt[i] === g) continue;
    closedAt[i] = g;
    const x = i % MAP_SIZE, y = (i / MAP_SIZE) | 0;

    if (isGoal(x, y)) return buildPath(cameFrom, start, i);
    const hi = h(x, y);
    if (hi < bestH) { bestH = hi; best = i; }

    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (!inBounds(nx, ny)) continue;
      const ni = tileIndex(nx, ny);
      if (closedAt[ni] === g) continue;
      let extra = 0;
      if (!canWalk(ni, team)) {
        if (!breach || !breakable(ni, team, breach)) continue;
        extra = 6 + G.objectAt[ni].hp / 40;   // quebrar custa tempo: prefere a peça mais fraca
      }
      if (dx && dy && !cornerOk(x, y, dx, dy, team)) continue;
      if (shy) extra += shy[ni];
      const newCost = cost[i] + (dx && dy ? 1.414 : 1) + extra;
      if (newCost < costOf(ni)) {
        cost[ni] = newCost; seenAt[ni] = g;
        cameFrom[ni] = i;
        heap.push(newCost + h(nx, ny), ni);
      }
    }
  }
  if (nearest && best !== start) return buildPath(cameFrom, start, best);
  return null;
}

// Um caminho para o grupo todo: uma varredura só, do destino (gx, gy) para fora, até alcançar as casas
// em "starts". Devolve parent(i) = próxima casa rumo ao destino (-1 no destino, null se a casa não foi
// alcançada). Muito mais barato que um A* por unidade. Vale só até a próxima busca: use na hora.
export function fieldTo(gx, gy, team, starts, calm = false) {
  const total = MAP_SIZE * MAP_SIZE;
  if (seenAt.length !== total) { cost = new Float32Array(total); cameFrom = new Int32Array(total); seenAt = new Uint32Array(total); closedAt = new Uint32Array(total); gen = 0; }
  if (++gen === 0xffffffff) { seenAt.fill(0); closedAt.fill(0); gen = 1; }
  const g = gen, want = new Set(starts), shy = calm ? null : dangerMap(team);
  const root = tileIndex(gx, gy);
  heap.clear(); cost[root] = 0; cameFrom[root] = -1; seenAt[root] = g; heap.push(0, root);
  while (heap.size && want.size) {
    const i = heap.pop();
    if (closedAt[i] === g) continue;
    closedAt[i] = g; want.delete(i);
    const x = i % MAP_SIZE, y = (i / MAP_SIZE) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (!inBounds(nx, ny)) continue;
      const ni = tileIndex(nx, ny);
      if (closedAt[ni] === g || !canWalk(ni, team) || (dx && dy && !cornerOk(x, y, dx, dy, team))) continue;
      const c = cost[i] + (dx && dy ? 1.414 : 1) + (shy ? shy[ni] : 0);
      if (seenAt[ni] !== g || c < cost[ni]) { cost[ni] = c; seenAt[ni] = g; cameFrom[ni] = i; heap.push(c, ni); }
    }
  }
  return i => closedAt[i] === g ? cameFrom[i] : null;
}

// Diagonal: não corta quina de prédio nem de água (recurso pode)
const cornerOk = (x, y, dx, dy, team) => sideOk(tileIndex(x + dx, y), team) && sideOk(tileIndex(x, y + dy), team);

// Dá para chegar a alguma casa objetivo saindo de start? Mesmas regras de
// passagem do A*, mas sem custos nem fila de prioridade (bem mais barato).
function reachable(start, isGoal, team, breach, key) {
  if (noWay.g === G && noWay.t === G.time && noWay.key === key && reachAt[start] === noWay.r) return false;
  const total = MAP_SIZE * MAP_SIZE;
  if (reachAt.length !== total) { reachAt = new Uint32Array(total); stack = new Int32Array(total); rgen = 0; }
  if (++rgen === 0xffffffff) { reachAt.fill(0); rgen = 1; }
  const r = rgen;
  if (flood(start, reachAt, r, team, breach, isGoal)) return true;
  noWay = { g: G, t: G.time, key, r };
  return false;
}

// Marca com r, em mark, toda casa a que se chega a pé saindo de start. Com isGoal, para (true) ao achar uma casa objetivo.
function flood(start, mark, r, team, breach, isGoal) {
  let n = 0;
  stack[n++] = start; mark[start] = r;
  while (n) {
    const i = stack[--n], x = i % MAP_SIZE, y = (i / MAP_SIZE) | 0;
    if (isGoal && isGoal(x, y)) return true;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (!inBounds(nx, ny)) continue;
      const ni = tileIndex(nx, ny);
      if (mark[ni] === r) continue;
      if (!canWalk(ni, team) && !(breach && breakable(ni, team, breach))) continue;
      if (dx && dy && !cornerOk(x, y, dx, dy, team)) continue;
      mark[ni] = r; stack[n++] = ni;
    }
  }
  return false;
}

// Um teste para muitos lugares: devolve chega(goal), com a mesma resposta de !!findPath(sx, sy, goal, false, false, team).
// Varre o mapa uma vez só, na primeira pergunta. Vale só enquanto nada muda: use e jogue fora.
export function reachFrom(sx, sy, team) {
  const at = v => Math.max(0, Math.min(MAP_SIZE - 1, Math.floor(v)));
  let mark = null;
  return ({ x, y, size = 1 }) => {
    if (!mark) {
      const total = MAP_SIZE * MAP_SIZE;
      if (stack.length !== total) stack = new Int32Array(total);
      flood(tileIndex(at(sx), at(sy)), mark = new Uint8Array(total), 1, team, false);
    }
    for (let j = y - 1; j <= y + size; j++) for (let i = x - 1; i <= x + size; i++) {
      const inside = i >= x && i < x + size && j >= y && j < y + size;
      if (!inside && inBounds(i, j) && mark[tileIndex(i, j)]) return true;
    }
    return false;
  };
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

// Fila de prioridade simples (heap binário) em vetores numéricos, sem criar
// objetos por item. Mesma ordem de trocas da versão com pares [prioridade, casa].
class MinHeap {
  constructor() { this.pr = new Float64Array(1024); this.val = new Int32Array(1024); this.size = 0; }
  clear() { this.size = 0; }
  push(priority, value) {
    if (this.size === this.pr.length) {
      const pr = new Float64Array(this.size * 2), val = new Int32Array(this.size * 2);
      pr.set(this.pr); val.set(this.val); this.pr = pr; this.val = val;
    }
    const P = this.pr, V = this.val;
    let c = this.size++;
    P[c] = priority; V[c] = value;
    while (c) {
      const p = (c - 1) >> 1;
      if (P[p] <= P[c]) break;
      const tp = P[p], tv = V[p]; P[p] = P[c]; V[p] = V[c]; P[c] = tp; V[c] = tv;
      c = p;
    }
  }
  pop() {
    const P = this.pr, V = this.val, top = V[0], n = --this.size;
    if (n) {
      P[0] = P[n]; V[0] = V[n];
      let c = 0;
      for (;;) {
        const l = 2 * c + 1, r = l + 1;
        let m = c;
        if (l < n && P[l] < P[m]) m = l;
        if (r < n && P[r] < P[m]) m = r;
        if (m === c) break;
        const tp = P[m], tv = V[m]; P[m] = P[c]; V[m] = V[c]; P[c] = tp; V[c] = tv;
        c = m;
      }
    }
    return top;
  }
}
const heap = new MinHeap();
