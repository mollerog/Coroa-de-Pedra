// =====================================================================
// PASSAGENS DA FLORESTA DENSA (G.lane; null nos outros mapas)
// 1 = trilha dentro da clareira da Base: só a IA respeita
// 2 = passagem reservada: ninguém constrói nela, só muralha e portão
// Aqui também fica a conferência que impede a IA de fechar a própria saída, em qualquer mapa.
// =====================================================================
import { MAP_SIZE } from './config.js';
import { G, tileIndex, inBounds, canWalk } from './state.js';

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIAGS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const isBarrier = o => !!o && o.kind === 'b' && (o.wall || o.gate);   // muralha se quebra: não conta como saída fechada
const open = i => !G.blocked[i] || isBarrier(G.objectAt[i]);

const WIDE = 300;   // sem passagens reservadas, um trecho com pelo menos isto de casas livres conta como "lá fora"

// Casas com saída: ligadas às passagens reservadas (só com passos retos) ou, nos outros mapas, a um trecho grande de chão.
// `lot` = lote imaginado como já construído. Com `from`, devolve só o trecho ligado àquela casa.
function reached(lot, from) {
  const N = MAP_SIZE, seen = new Uint8Array(N * N), q = [];
  const ok = i => open(i) && !(lot && lot(i % N, Math.floor(i / N)));
  if (from !== undefined) {
    q.push(from); seen[from] = 1;
    for (let h = 0; h < q.length; h++) spread(q[h]);
    return seen;
  }
  if (!G.lane) {
    for (let s = 0; s < N * N; s++) {
      if (seen[s] || !ok(s)) continue;
      q.length = 0; q.push(s); seen[s] = 1;
      for (let h = 0; h < q.length; h++) spread(q[h]);
      if (q.length < WIDE) for (const i of q) seen[i] = 2;   // vão fechado: visto, mas sem saída
    }
    for (let i = 0; i < N * N; i++) if (seen[i] === 2) seen[i] = 0;
    return seen;
  }
  for (let i = 0; i < N * N; i++) if (G.lane[i] === 2 && ok(i)) { seen[i] = 1; q.push(i); }
  while (q.length) spread(q.pop());
  return seen;

  function spread(i) {
    const x = i % N, y = (i - x) / N;
    for (const [dx, dy] of DIRS) {
      if (!inBounds(x + dx, y + dy)) continue;
      const j = tileIndex(x + dx, y + dy);
      if (!seen[j] && ok(j)) { seen[j] = 1; q.push(j); }
    }
    if (G.lane) return;
    for (const [dx, dy] of DIAGS) {   // entre árvores ou na margem dá para passar na diagonal (stepFree): esse vão também tem saída
      if (!inBounds(x + dx, y + dy)) continue;
      const j = tileIndex(x + dx, y + dy);
      if (!seen[j] && ok(j) && !isBarrier(G.objectAt[tileIndex(x + dx, y)]) && !isBarrier(G.objectAt[tileIndex(x, y + dy)])) { seen[j] = 1; q.push(j); }
    }
  }
}

// Construir no lote s×s em (x, y) pode separar o chão em volta? (as casas livres em volta não são um trecho só; vale em qualquer mapa)
export function splitsAround(x, y, s) {
  const ring = [];
  for (let i = x - 1; i < x + s; i++) ring.push([i, y - 1]);
  for (let j = y - 1; j < y + s; j++) ring.push([x + s, j]);
  for (let i = x + s; i > x - 1; i--) ring.push([i, y + s]);
  for (let j = y + s; j > y - 1; j--) ring.push([x - 1, j]);
  const free = ring.map(([i, j]) => inBounds(i, j) && open(tileIndex(i, j)));
  return free.filter((f, k) => f && !free[(k + 1) % free.length]).length > 1 || !free.some(Boolean);
}

// O lote s×s em (x, y) deixaria uma construção ou unidade do time sem saída?
export function sealsWay(x, y, s, team) {
  if (!splitsAround(x, y, s)) return false;   // teste barato: nada se separa

  const lot = (i, j) => i >= x && i < x + s && j >= y && j < y + s;
  const before = reached(null), after = reached(lot);
  const touches = (b, seen) => {
    for (let j = b.y - 1; j <= b.y + b.size; j++) for (let i = b.x - 1; i <= b.x + b.size; i++)
      if (inBounds(i, j) && seen[tileIndex(i, j)]) return true;
    return false;
  };
  if ((G.lane || touches({ x, y, size: s }, before)) && !touches({ x, y, size: s }, after)) return true;   // o próprio lote ficaria fechado
  for (const b of G.buildings) if (b.team === team && !b.dead && !b.walkable && !isBarrier(b) && touches(b, before) && !touches(b, after)) return true;
  if (!G.lane && cuts(lot, x, y, s, after)) return true;   // o lote partiria o mapa em dois trechos grandes (passagem estreita)
  for (const u of G.units) {
    if (u.team !== team) continue;
    const i = tileIndex(Math.floor(u.x), Math.floor(u.y));
    if (before[i] && !after[i] && !lot(Math.floor(u.x), Math.floor(u.y))) return true;
  }
  return false;
}

// Casas em volta do lote que têm saída deixam de se ligar umas às outras? (os dois lados são grandes: nada fica "sem saída", mas o mapa racha)
function cuts(lot, x, y, s, after) {
  const ring = [];
  for (let j = y - 1; j <= y + s; j++) for (let i = x - 1; i <= x + s; i++)
    if (!lot(i, j) && inBounds(i, j) && after[tileIndex(i, j)]) ring.push(tileIndex(i, j));
  if (ring.length < 2) return false;
  const part = reached(lot, ring[0]);
  return ring.some(i => !part[i]);
}

// Das casas dadas, as que têm saída até as passagens (nenhuma: devolve todas). Unidade nova não nasce num vão fechado entre prédios.
export function withExit(spots) {
  const seen = reached(null), ok = spots.filter(([x, y]) => seen[tileIndex(x, y)]);
  return ok.length ? ok : spots;
}

// Vão pequeno fechado por mata (clareira escondida): saindo da casa (x, y), menos de POCKET casas andáveis.
// Olha as árvores de agora: cortou a última, deixa de ser. Nos outros mapas é sempre falso. `u` = quem quer ir (já lá dentro, não conta).
const POCKET = 60, AROUND = [...DIRS, ...DIAGS];
const ore = o => !!o && o.kind === 'r' && o.type !== 'tree';   // jazida no meio de outras não é clareira fechada
export function pocket(x, y, team = 0, u = null) {
  if (!G.lane) return false;
  const q = [[x, y]], seen = new Set([tileIndex(x, y)]);
  for (let h = 0; h < q.length; h++) for (const [dx, dy] of AROUND) {
    const i = q[h][0] + dx, j = q[h][1] + dy;
    if (!inBounds(i, j) || seen.has(tileIndex(i, j)) || !(canWalk(tileIndex(i, j), team) || ore(G.objectAt[tileIndex(i, j)]))) continue;
    if (q.push([i, j]) > POCKET) return false;
    seen.add(tileIndex(i, j));
  }
  return !(u && seen.has(tileIndex(Math.floor(u.x), Math.floor(u.y))));
}
// Jazida, fruta ou carcaça a que o time (ou a unidade `u`) não chega sem cortar árvore
export const shutIn = (r, team, u = null) => !!G.lane && r.type !== 'tree' && r.type !== 'fish' && pocket(r.x, r.y, team, u);
