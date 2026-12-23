// =====================================================================
// ESCOLTA: os Templários que acompanham um Monge atrás de uma relíquia (reliquias.js).
//   Monge: u.trip = { wait } enquanto a viagem dura. Templário: s.guardOf = id do Monge, s.backTo = onde estava,
//   s.guardSpot = { x, y, until } depois que o Monge morre (guarda o lugar da relíquia caída).
// Você move só o Monge; ordem direta num Templário tira ele da viagem (ordered em movement.js).
// =====================================================================
import { RELICS } from './config.js';
import { G } from './state.js';
import { findPath, distanceTo, sameLand } from './pathfinding.js';
import { followPath, stepTowards, moveUnits } from './movement.js';
import { nearestThreat } from './combat.js';
import { chestById, guarded, guardsOf } from './reliquias.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const escortsOf = m => G.units.filter(s => s.guardOf === m.id && !s.dead);
export const freeEscorts = m => G.units.filter(s => s.type === 'templar' && s.team === m.team && !s.dead && !s.guardOf && sameLand(s, m));

// Chama os Templários livres mais perto. Devolve quantos vão com ele
export function callEscort(m) {
  const have = escortsOf(m).length;
  const go = freeEscorts(m).sort((a, b) => dist(a, m) - dist(b, m)).slice(0, Math.max(0, RELICS.escort.max - have));
  for (const s of go) Object.assign(s, { guardOf: m.id, guardSpot: null, backTo: { x: s.x, y: s.y }, state: 'escort', target: null, path: null, pathTarget: null, amove: null, resume: null, post: null, auto: false });
  m.trip = { wait: G.time + RELICS.escort.wait };
  return have + go.length;
}
function release(s, back) {
  const p = s.backTo;
  Object.assign(s, { guardOf: 0, guardSpot: null, backTo: null, target: null, path: null, pathTarget: null, state: 'idle', auto: false });
  if (back && p && dist(s, p) > 2) moveUnits([s], Math.floor(p.x), Math.floor(p.y));
}
export function endTrip(m, back) { for (const s of escortsOf(m)) release(s, back); m.trip = null; }
// O Monge morreu: a escolta guarda o lugar por um tempo
export function monkFell(m) { for (const s of escortsOf(m)) { s.guardOf = 0; s.guardSpot = { x: m.x, y: m.y, until: G.time + RELICS.escort.stay }; } }

// Quem ataca: guardião do baú que o Monge quer abrir, guardião solto ou inimigo perto do Monge
function threat(s, m) {
  const biting = [...(G.fauna || []), ...(G.guards || [])].filter(a => a.target === m && !a.dead && !a.hid && dist(a, m) < 4).sort((a, b) => dist(a, s) - dist(b, s))[0];   // bicho ou bandido em cima do Monge vem primeiro
  if (biting) return biting;
  const c = m.state === 'relic' && m.rj.kind === 'chest' && chestById(m.rj.id);
  const via = m.state === 'relic' && m.rj.via && chestById(m.rj.via);   // outro baú que fecha o caminho
  if (via && guarded(via)) return guardsOf(via).sort((a, b) => dist(a, s) - dist(b, s))[0];
  if (c && guarded(c) && distanceTo(m, c) < RELICS.hold + 2) return guardsOf(c).sort((a, b) => dist(a, s) - dist(b, s))[0];
  return nearestThreat({ x: m.x, y: m.y, type: s.type, team: s.team }, s.team, RELICS.escort.look);
}
// true = já cuidou do quadro; false = segue o estado normal (atacando)
export function updateEscort(s, dt) {
  const spot = s.guardSpot, m = spot || G.units.find(u => u.id === s.guardOf);
  if (!m || (spot && G.time > spot.until)) { release(s, !!spot); return true; }
  if (s.state === 'attack' && s.target && !s.target.dead) {
    s.esT = (s.esT || 0) - dt;
    if (s.esT <= 0 && s.target.target !== m) { s.esT = 0.4; const t = threat(s, m); if (t && t.target === m && t !== s.target) { s.target = t; s.path = null; s.repathTimer = 0; } }
    if (dist(s, m) <= RELICS.escort.far) return false;
    s.target = null;
  }
  if ((s.esT = (s.esT || 0) - dt) <= 0) {
    s.esT = 0.4;
    const t = threat(s, m);
    if (t) { Object.assign(s, { state: 'attack', target: t, path: null, pathTarget: null, repathTimer: 0, auto: true, post: null }); return false; }
  }
  s.state = 'escort'; s.target = null;
  // roda em volta do Monge, cada um na sua vaga
  const all = spot ? G.units.filter(o => o.guardSpot && o.team === s.team) : escortsOf(m), i = all.indexOf(s), a = i / Math.min(6, all.length) * Math.PI * 2 + (i >= 6 ? 0.5 : 0), r = i >= 6 ? 2.2 : 1.35;
  const x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r, d = Math.hypot(x - s.x, y - s.y);
  if (d > 1) s.esGo = true; else if (d < 0.3) s.esGo = false;
  if (!s.esGo) { s.path = null; s.pathTarget = null; return true; }
  if (d < 5 && stepTowards(s, x, y, dt)) { s.path = null; s.pathTarget = null; return true; }
  if (!s.path || (s.esP = (s.esP || 0) - dt) <= 0) { s.esP = 1; s.path = findPath(s.x, s.y, { x: Math.floor(m.x), y: Math.floor(m.y), size: 1 }, false, false, s.team); }
  if (s.path && followPath(s, dt)) s.path = null;
  return true;
}
