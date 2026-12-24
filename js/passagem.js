// =====================================================================
// PASSAGENS DA FLORESTA DENSA (G.lane; null nos outros mapas)
// 1 = trilha dentro da clareira da Base: só a IA respeita
// 2 = passagem reservada: ninguém constrói nela, só muralha e portão
// Aqui também fica a conferência que impede a IA de fechar a própria saída.
// =====================================================================
import { MAP_SIZE } from './config.js';
import { G, tileIndex, inBounds, canWalk } from './state.js';

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const isBarrier = o => !!o && o.kind === 'b' && (o.wall || o.gate);   // muralha se quebra: não conta como saída fechada
const open = i => !G.blocked[i] || isBarrier(G.objectAt[i]);

// Casas ligadas às passagens reservadas, só com passos retos. `lot` = lote imaginado como já construído.
function reached(lot) {
  const N = MAP_SIZE, seen = new Uint8Array(N * N), q = [];
  const ok = i => open(i) && !(lot && lot(i % N, Math.floor(i / N)));
  for (let i = 0; i < N * N; i++) if (G.lane[i] === 2 && ok(i)) { seen[i] = 1; q.push(i); }
  while (q.length) {
    const i = q.pop(), x = i % N, y = (i - x) / N;
    for (const [dx, dy] of DIRS) {
      if (!inBounds(x + dx, y + dy)) continue;
      const j = tileIndex(x + dx, y + dy);
      if (!seen[j] && ok(j)) { seen[j] = 1; q.push(j); }
    }
  }
  return seen;
}

// O lote s×s em (x, y) deixaria uma construção ou unidade do time sem saída?
export function sealsWay(x, y, s, team) {
  // teste barato: se as casas livres em volta do lote são um trecho só, nada se separa
  const ring = [];
  for (let i = x - 1; i < x + s; i++) ring.push([i, y - 1]);
  for (let j = y - 1; j < y + s; j++) ring.push([x + s, j]);
  for (let i = x + s; i > x - 1; i--) ring.push([i, y + s]);
  for (let j = y + s; j > y - 1; j--) ring.push([x - 1, j]);
  const free = ring.map(([i, j]) => inBounds(i, j) && open(tileIndex(i, j)));
  if (free.filter((f, k) => f && !free[(k + 1) % free.length]).length <= 1 && free.some(Boolean)) return false;

  const lot = (i, j) => i >= x && i < x + s && j >= y && j < y + s;
  const before = reached(null), after = reached(lot);
  const touches = (b, seen) => {
    for (let j = b.y - 1; j <= b.y + b.size; j++) for (let i = b.x - 1; i <= b.x + b.size; i++)
      if (inBounds(i, j) && seen[tileIndex(i, j)]) return true;
    return false;
  };
  if (!touches({ x, y, size: s }, after)) return true;   // o próprio lote ficaria fechado
  for (const b of G.buildings) if (b.team === team && !b.dead && !b.walkable && !isBarrier(b) && touches(b, before) && !touches(b, after)) return true;
  for (const u of G.units) {
    if (u.team !== team) continue;
    const i = tileIndex(Math.floor(u.x), Math.floor(u.y));
    if (before[i] && !after[i] && !lot(Math.floor(u.x), Math.floor(u.y))) return true;
  }
  return false;
}

// Das casas dadas, as que têm saída até as passagens (nenhuma: devolve todas). Unidade nova não nasce num vão fechado entre prédios.
export function withExit(spots) {
  const seen = reached(null), ok = spots.filter(([x, y]) => seen[tileIndex(x, y)]);
  return ok.length ? ok : spots;
}

// Vão pequeno fechado por mata (clareira escondida): saindo da casa (x, y), menos de POCKET casas andáveis.
// Olha as árvores de agora: cortou a última, deixa de ser. Nos outros mapas é sempre falso. `u` = quem quer ir (já lá dentro, não conta).
const POCKET = 60, AROUND = [...DIRS, [1, 1], [1, -1], [-1, 1], [-1, -1]];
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
