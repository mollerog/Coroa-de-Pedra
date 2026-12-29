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
import { MAP_SIZE as N, SIGHT, DEF, VILLAGE } from './config.js';
import { G, tileIndex, inBounds, aiOf, sightOf, monBonus } from './state.js';

const MEMORY = 240;   // segundos: depois disso uma unidade vista é esquecida

export const newIntel = () => ({ base: null, units: {}, armySeenAt: -999, scoutSeenToastAt: -999 });

// Time 1 usa G.aiSeen/G.aiVis (vão no save). No Debug IAs o time 0 também é
// IA e tem os próprios (G.aiSeen0/G.aiVis0). useSide(time) escolhe de quem
// são os olhos nas funções abaixo (ME = dono, FOE = adversário).
let ME = 1, FOE = 0;
const seenOf = t => t === 1 ? G.aiSeen : G.aiSeen0;
const visOf = t => t === 1 ? G.aiVis : G.aiVis0;
export function useSide(team) { ME = team; FOE = 1 - team; }
export function initIntel(seen) {
  G.aiSeen = seen || new Uint8Array(N * N);
  G.aiVis = new Uint8Array(N * N);
  if (G.spectate) { G.aiSeen0 = new Uint8Array(N * N); G.aiVis0 = new Uint8Array(N * N); }
}
export const markSeenArea = (x, y) => { seenOf(ME)[tileIndex(x, y)] = 1; };

function stamp(cx, cy, r) {
  const r2 = r * r, seen = seenOf(ME), vis = visOf(ME);
  const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(N - 1, Math.floor(cy + r));
  const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(N - 1, Math.floor(cx + r));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
    if (dx * dx + dy * dy > r2) continue;
    vis[y * N + x] = 1; seen[y * N + x] = 1;
  }
}

const at = (arr, x, y) => { x = Math.floor(x); y = Math.floor(y); return inBounds(x, y) && arr[tileIndex(x, y)] === 1; };
export const aiSees = (x, y) => at(visOf(ME), x, y);
export const aiSeenTile = (x, y) => at(seenOf(ME), x, y);
// Ele já viu esta construção/recurso (alguma casa dela)?
export function aiKnows(e) {
  if (e.kind === 'u') return aiSees(e.x, e.y);
  for (let j = e.y; j < e.y + e.size; j++) for (let i = e.x; i < e.x + e.size; i++) if (at(seenOf(ME), i, j)) return true;
  return false;
}

// Uma vez por segundo (chamado pela IA): o que ele vê agora e o que lembra
export function updateIntel() {
  if (!G.aiSeen) initIntel();
  const intel = aiOf(ME).intel ||= newIntel();
  visOf(ME).fill(0);
  const mk = 1 + monBonus(ME, 'sight');   // Monumento do Saber
  for (const u of G.units) if (u.team === ME) stamp(u.x, u.y, (SIGHT[u.type] || SIGHT.default) * mk);
  for (const b of G.buildings) if (b.team === ME) stamp(b.x + b.size / 2, b.y + b.size / 2, sightOf(b) * mk + b.size / 2);
  for (const v of G.villages || []) if (v.owner === ME) stamp(v.x + v.size / 2, v.y + v.size / 2, VILLAGE.sight * mk);

  if (!intel.base) {
    const keep = G.buildings.find(b => b.team === FOE && DEF[b.type].base && !b.dead);
    if (keep && aiKnows(keep)) intel.base = { x: keep.x + keep.size / 2, y: keep.y + keep.size / 2 };
  }
  const ids = new Set();
  for (const u of G.units) {
    if (u.team !== FOE) continue;
    ids.add(u.id);
    if (u.hid || !aiSees(u.x, u.y)) continue;
    intel.units[u.id] = { t: u.type, x: u.x, y: u.y, at: G.time };
    if (u.type !== 'villager' && !DEF[u.type].boat && !DEF[u.type].tamed) intel.armySeenAt = G.time;
  }
  // Esquece o que é velho demais. Unidade que morreu também sai (simplificação:
  // na prática ele quase sempre vê a morte, porque foi ele que matou).
  for (const id in intel.units) if (!ids.has(+id) || G.time - intel.units[id].at > MEMORY) delete intel.units[id];
}

// Força do seu exército pelo que ele viu (aldeão não conta)
export const POWER = { soldier: 1, swordsman: 1.1, templar: 1, warden: 0.7, bugler: 0.6, maceman: 1.1, confessor: 0.3, preacher: 0.5, royalarcher: 2.5, runner: 0.9, climber: 0.8, priestess: 0.4, bearer: 0.5, reader: 0.5, crossbow: 1, archer: 0.8, ambusher: 0.8, cleaver: 1.1, roper: 0.9, skirmisher: 0.6, cavalry: 1.2, horsearcher: 1.1, lancer: 1.3, champion: 3, royalknight: 3.2, warelephant: 4, tameelephant: 0, warcamel: 1.1, tamecamel: 0, tamebuffalo: 0, tamesheep: 0, tamegoat: 0, tamebear: 0, tamelion: 0, tametiger: 0, tamepanther: 0, warbear: 3, warlion: 2.4, wartiger: 2.2, warpanther: 1.8, tamecroc: 1, tamehippo: 1.8, oxcart: 0, donkeycart: 0, axeman: 1.3, slinger: 0.9, paveser: 1.6, greatsword: 2, blackknight: 2.4, ex_raider: 0.9, ex_sneak: 0.7, ex_woodsman: 0.7, ex_brute: 1.6, ex_deserter: 1.1, ex_masked: 0.8, arquebus: 1.6, ram: 0.3, catapult: 1, bombard: 1, scout: 0.3, transport: 0, healer: 0.3, priest: 0.5, villager: 0 };
export function playerEstimate() {
  const intel = aiOf(ME).intel || newIntel();
  const counts = { soldier: 0, archer: 0, skirmisher: 0, cavalry: 0, horsearcher: 0, lancer: 0 };
  let power = 0;
  for (const id in intel.units) {
    const s = intel.units[id];
    power += POWER[s.t] || 0;
    const k = s.t === 'slinger' || s.t === 'paveser' || s.t === 'royalarcher' ? 'archer' : s.t === 'maceman' || s.t === 'bugler' || s.t === 'runner' || s.t === 'climber' ? 'soldier' : s.t === 'axeman' || s.t === 'greatsword' ? 'soldier' : s.t === 'blackknight' ? 'cavalry' : s.t === 'crossbow' || s.t === 'ambusher' || s.t === 'ex_woodsman' || s.t === 'ex_masked' ? 'archer' : s.t === 'swordsman' || s.t === 'cleaver' || s.t === 'templar' || s.t === 'warden' || s.t === 'champion' || s.t.startsWith('ex_') ? 'soldier' : s.t === 'royalknight' || s.t === 'roper' || s.t === 'warelephant' || s.t === 'warcamel' ? 'cavalry' : s.t;   // Besteiro conta como arqueiro, Espadachim como lanceiro
    if (counts[k] !== undefined) counts[k]++;
  }
  // Torres e Base que ele já viu também contam (atiram em quem chega)
  for (const b of G.buildings) if (b.team === FOE && b.progress >= 1 && aiKnows(b) && (DEF[b.type].rng || (DEF[b.type].base && G.age[FOE] >= 2))) power += 1.5;
  return { power, counts, staleFor: G.time - intel.armySeenAt };
}

// Lugares onde ele viu seus aldeões há pouco e sem tropa sua por perto
export function exposedVillagers(maxAge = 25, guardRadius = 7) {
  const intel = aiOf(ME).intel || newIntel(), list = Object.values(intel.units).filter(s => G.time - s.at <= maxAge);
  const guards = list.filter(s => s.t !== 'villager' && !DEF[s.t].boat && !DEF[s.t].tamed);
  return list.filter(s => s.t === 'villager' && !guards.some(g => Math.hypot(g.x - s.x, g.y - s.y) < guardRadius));
}
