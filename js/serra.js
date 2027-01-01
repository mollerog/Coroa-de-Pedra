// =====================================================================
// SERRAS E RAVINAS
// G.serra por casa: 0 livre · 1 ravina · 3, 6 ou 9 montanha dessa altura (em casas).
// Ninguém atravessa andando nem constrói. Tiro: ver canShoot.
// =====================================================================
import { MAP_SIZE as N } from './config.js';
import { G, tileIndex, inBounds } from './state.js';

const HALF = { 1: 1.6, 3: 1.6, 6: 2.1, 9: 2.6 };   // meia largura da faixa, em casas
const GAP = 5;        // passagem mínima entre duas serras (ou de uma até a borda: 4)
const NEAR_BASE = 13;

// Cadeias de `kind` ('mtn' ou 'rav'), em `pairs` pares (no Justo, cada uma com a sua espelhada).
// Devolve false se nenhuma coube ou se alguma área deixou de ser alcançável a pé.
export function carveSerra(rnd, { kind, fair, pairs, distToBase, start, keepout }) {
  const taken = [];   // casas já usadas por outras serras
  const clash = (x, y, cells) => cells.some(i => Math.hypot(i % N - x, Math.floor(i / N) - y) < GAP);
  const ok = (x, y, mirrorOf) => {
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || distToBase(x, y) < NEAR_BASE || clash(x, y, taken)) return false;
    if (fair && clash(x, y, mirrorOf)) return false;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (!inBounds(x + dx, y + dy)) continue;
      const i = tileIndex(x + dx, y + dy);
      if (G.tile[i] === 1 || G.tile[i] === 4 || G.rel[i]) return false;   // longe de água, ponte e platô
    }
    return !(keepout && keepout[tileIndex(x, y)]);
  };
  let placed = 0;
  for (let p = 0, tries = 0; p < pairs * (fair ? 1 : 2) && tries < 60 * pairs; tries++) {
    const roll = rnd(), h = kind === 'rav' ? 1 : roll < 0.55 ? 3 : roll < 0.9 ? 6 : 9;
    const len = h === 9 ? 3 : Math.round((N <= 48 ? 9 : 12) + rnd() * (N <= 48 ? 5 : 12)), min = h === 9 ? 2 : 6;
    let x = 4 + rnd() * (N - 8), y = 4 + rnd() * (N - 8), a = rnd() * Math.PI * 2, steps = 0;
    const cells = new Set(), mirror = [];
    for (; steps < len; steps++) {
      const r = HALF[h] * (steps === 0 || steps === len - 1 ? 0.75 : 1), disc = [];
      for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++)
        if (Math.hypot(i + 0.5 - x, j + 0.5 - y) <= r) disc.push([i, j]);
      if (!disc.every(([i, j]) => ok(i, j, mirror) && (!fair || ok(N - 1 - i, N - 1 - j, [...cells])))) break;
      for (const [i, j] of disc) cells.add(tileIndex(i, j));
      // a espelhada entra com atraso, para a conferência não esbarrar na própria ponta
      if (fair) for (const [i, j] of disc) mirror.push(tileIndex(N - 1 - i, N - 1 - j));
      a += (rnd() - 0.5) * 0.7; x += Math.cos(a); y += Math.sin(a);
    }
    if (steps < min) continue;
    const all = fair ? [...cells, ...[...cells].map(i => N * N - 1 - i)] : [...cells];
    for (const i of all) { G.serra[i] = h; taken.push(i); }
    p++; placed++;
  }
  if (!placed) return false;
  const reach = () => {
    const seen = new Uint8Array(N * N), q = [tileIndex(...start)];
    seen[q[0]] = 1;
    for (let k = 0; k < q.length; k++) {
      const x = q[k] % N, y = (q[k] - x) / N;
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (!inBounds(nx, ny)) continue;
        const j = tileIndex(nx, ny);
        if (!seen[j] && !G.blocked[j]) { seen[j] = 1; q.push(j); }
      }
    }
    return seen;
  };
  const before = reach();
  for (let i = 0; i < N * N; i++) if (G.serra[i]) G.blocked[i] = 1;
  const after = reach();
  return before.every((v, i) => !v || after[i] || G.serra[i]);
}

export const hasSerra = () => !!G.serraOn;

// A serra mais alta cruzada pela reta (0 = caminho livre; 1 = só ravina)
export function crossed(x0, y0, x1, y1) {
  if (!hasSerra()) return 0;
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 4);
  let top = 0;
  for (let k = 1; k < n; k++) {
    const x = Math.floor(x0 + (x1 - x0) * k / n), y = Math.floor(y0 + (y1 - y0) * k / n);
    if (x >= 0 && y >= 0 && x < N && y < N && G.serra[y * N + x] > top) top = G.serra[y * N + x];
  }
  return top;
}
// Alcance que passa por cima: ravina, qualquer atirador; 3 casas, 4 ou mais; 6 casas, 7 ou mais; 9, ninguém
export const overTop = (rng, h) => h === 0 || (h === 1 ? rng > 1.5 : h === 3 ? rng >= 4 : h === 6 && rng >= 7);
// Dá para acertar `t` (unidade ou construção) a partir de `from` com alcance `rng`? Não confere a distância.
export function canShoot(from, t, rng) {
  if (!hasSerra()) return true;
  const fx = from.size ? from.x + from.size / 2 : from.x, fy = from.size ? from.y + from.size / 2 : from.y;
  const tx = t.size ? Math.max(t.x, Math.min(fx, t.x + t.size)) : t.x, ty = t.size ? Math.max(t.y, Math.min(fy, t.y + t.size)) : t.y;
  return overTop(rng, crossed(fx, fy, tx, ty));
}
