// =====================================================================
// OLHOS E MEMÓRIA DO INIMIGO (névoa da IA)
//
// O inimigo não vê o mapa inteiro: só o que as unidades e construções
// dele enxergam agora (aiVis) e o que já enxergaram (aiSeen). Vale sempre,
// mesmo com a sua névoa desligada.
//
// Do que viu, ele guarda uma memória (G.ai.intel):
//   base  = onde fica a sua Base (depois que a viu)
//   units = suas unidades vistas: tipo, posição e quando
// A memória envelhece: o que ele não vê há muito tempo vale cada vez menos.
// =====================================================================
import { MAP_SIZE as N, SIGHT, DEF } from './config.js';
import { G, tileIndex, inBounds } from './state.js';

const MEMORY = 240;   // segundos: depois disso uma unidade vista é esquecida

export const newIntel = () => ({ base: null, units: {}, armySeenAt: -999, scoutSeenToastAt: -999 });

export function initIntel(seen) {
  G.aiSeen = seen || new Uint8Array(N * N);
  G.aiVis = new Uint8Array(N * N);
}

function stamp(cx, cy, r) {
  const r2 = r * r, seen = G.aiSeen, vis = G.aiVis;
  const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(N - 1, Math.floor(cy + r));
  const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(N - 1, Math.floor(cx + r));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
    if (dx * dx + dy * dy > r2) continue;
    vis[y * N + x] = 1; seen[y * N + x] = 1;
  }
}

const at = (arr, x, y) => { x = Math.floor(x); y = Math.floor(y); return inBounds(x, y) && arr[tileIndex(x, y)] === 1; };
export const aiSees = (x, y) => at(G.aiVis, x, y);
export const aiSeenTile = (x, y) => at(G.aiSeen, x, y);
// Ele já viu esta construção/recurso (alguma casa dela)?
export function aiKnows(e) {
  if (e.kind === 'u') return aiSees(e.x, e.y);
  for (let j = e.y; j < e.y + e.size; j++) for (let i = e.x; i < e.x + e.size; i++) if (at(G.aiSeen, i, j)) return true;
  return false;
}

// Uma vez por segundo (chamado pela IA): o que ele vê agora e o que lembra
export function updateIntel() {
  if (!G.aiSeen) initIntel();
  const intel = G.ai.intel ||= newIntel();
  G.aiVis.fill(0);
  for (const u of G.units) if (u.team === 1) stamp(u.x, u.y, SIGHT[u.type] || SIGHT.default);
  for (const b of G.buildings) if (b.team === 1) stamp(b.x + b.size / 2, b.y + b.size / 2, (SIGHT[b.type] || SIGHT.default) + b.size / 2);

  if (!intel.base) {
    const keep = G.buildings.find(b => b.type === 'keep');
    if (keep && aiKnows(keep)) intel.base = { x: keep.x + keep.size / 2, y: keep.y + keep.size / 2 };
  }
  const ids = new Set();
  for (const u of G.units) {
    if (u.team !== 0) continue;
    ids.add(u.id);
    if (!aiSees(u.x, u.y)) continue;
    intel.units[u.id] = { t: u.type, x: u.x, y: u.y, at: G.time };
    if (u.type !== 'villager') intel.armySeenAt = G.time;
  }
  // Esquece o que é velho demais. Unidade que morreu também sai (simplificação:
  // na prática ele quase sempre vê a morte, porque foi ele que matou).
  for (const id in intel.units) if (!ids.has(+id) || G.time - intel.units[id].at > MEMORY) delete intel.units[id];
}

// Força do seu exército pelo que ele viu (aldeão não conta)
export const POWER = { soldier: 1, archer: 0.8, cavalry: 1.2, arquebus: 1.6, catapult: 1, bombard: 1, scout: 0.3, healer: 0.3, villager: 0 };
export function playerEstimate() {
  const intel = G.ai.intel || newIntel();
  const counts = { soldier: 0, archer: 0, cavalry: 0 };
  let power = 0;
  for (const id in intel.units) {
    const s = intel.units[id];
    power += POWER[s.t] || 0;
    if (counts[s.t] !== undefined) counts[s.t]++;
  }
  // Torres e Base que ele já viu também contam (atiram em quem chega)
  for (const b of G.buildings) if (b.team === 0 && b.progress >= 1 && aiKnows(b) && (DEF[b.type].rng || (b.type === 'keep' && G.age[0] >= 2))) power += 1.5;
  return { power, counts, staleFor: G.time - intel.armySeenAt };
}

// Lugares onde ele viu seus aldeões há pouco e sem tropa sua por perto
export function exposedVillagers(maxAge = 25, guardRadius = 7) {
  const intel = G.ai.intel || newIntel(), list = Object.values(intel.units).filter(s => G.time - s.at <= maxAge);
  const guards = list.filter(s => s.t !== 'villager');
  return list.filter(s => s.t === 'villager' && !guards.some(g => Math.hypot(g.x - s.x, g.y - s.y) < guardRadius));
}
