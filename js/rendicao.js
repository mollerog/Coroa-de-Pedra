// =====================================================================
// RENDIÇÃO: bandidos de um baú raro que largam as armas e podem ser recrutados.
//   - c.yields = este bando se rende (sorteado no começo; só aparece na hora); c.band = quantos eram.
//   - Com cerca de 1/3 vivo e o dobro de soldados de um time por perto, os que sobraram ganham `yielded`: não lutam nem
//     são atacados, e c.offer = { team, until } diz quem decide e até quando.
//   - Recrutar troca o guardião por uma unidade 'ex_…' (config.js), que não recebe pesquisas do Ferreiro; mandar embora é grátis.
// Animais nunca se rendem. A IA decide sozinha.
// =====================================================================
import { DEF, UNITS, YIELD } from './config.js';
import { G, aiTeam, canAfford, pay } from './state.js';
import { addUnit } from './entities.js';
import { popCap, popOf, popUsed } from './buildings.js';
import { endFight, isFighter } from './combat.js';
import { stepTo } from './fauna.js';
import { chestById, guardsOf, midOf } from './reliquias.js';
import { canSee } from './fog.js';
import { toast, refreshActions } from './ui.js';
import { sfx } from './audio.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Rendidos que ainda esperam a decisão
export const yieldedOf = c => (G.guards || []).filter(g => g.guard === c.id && g.yielded && !g.leaveT);
// O jogador pode decidir sobre este baú ou bandido? Devolve o baú
export function offerOf(e) {
  const c = e && (e.kind === 'c' ? e : e.yielded && !e.leaveT && chestById(e.guard));
  return c && c.offer && c.offer.team === 0 && !G.spectate ? c : null;
}

// Começo da partida: no terreno Justo os dois bandos do par dão no mesmo; no Livre cada um sorteia o seu
export function rollYields(pairs) {
  for (const pair of pairs) {
    const same = Math.random() < YIELD.chance;
    for (const c of pair) if (c.rare) { c.yields = !G.map || G.map.fair ? same : Math.random() < YIELD.chance; c.band = guardsOf(c).length; }
  }
}
export function checkYield(c) {
  if (!c || !c.yields || c.open || c.offer) return;
  const left = guardsOf(c);
  if (!left.length || left.length > Math.round(c.band * YIELD.left)) return;
  const n = [0, 0];
  for (const u of G.units) if (!u.dead && u.type !== 'scout' && isFighter(u) && !DEF[u.type].ship && left.some(g => dist(g, u) <= YIELD.radius)) n[u.team]++;
  const team = n[0] >= n[1] ? 0 : 1;
  if (n[team] < left.length * YIELD.odds || n[0] === n[1]) return;
  c.yields = false;
  c.offer = { team, until: G.time + YIELD.wait, from: G.time };
  for (const g of left) Object.assign(g, { yielded: true, state: 'idle', target: null, way: null, walking: false, attackAnim: 0, cooldown: 0 });
  for (const u of [...G.units]) if (u.target && u.target.yielded) endFight(u);
  if (!aiTeam(team)) { toast(`${left.length > 1 ? `${left.length} bandidos se renderam` : 'O último bandido se rendeu'}! Toque ${left.length > 1 ? 'neles' : 'nele'} para recrutar ou mandar embora`, 1); sfx('done'); refreshActions(); }
}

// ---------- decisão ----------
export const recruitCost = g => UNITS['ex_' + g.type].cost;
const popLeft = team => popCap(team) - popUsed(team);
// Quantos destes cabem no ouro e na população agora
export function affordable(list, team) {
  const out = [], sum = {};
  let room = popLeft(team);
  for (const g of list) {
    const next = { ...sum };
    for (const [k, v] of Object.entries(recruitCost(g))) next[k] = (next[k] || 0) + v;
    if (popOf('ex_' + g.type) > room || !canAfford(next, team)) continue;
    room -= popOf('ex_' + g.type);
    Object.assign(sum, next); out.push(g);
  }
  return { list: out, cost: sum };
}
export const noRoom = team => popLeft(team) < 1;
export function recruit(list, team) {
  const made = [];
  for (const g of affordable(list.filter(g => g.yielded && !g.leaveT), team).list) {
    pay(recruitCost(g), team);
    G.guards = G.guards.filter(o => o !== g);
    const u = addUnit('ex_' + g.type, g.x, g.y, team);
    u.hp = g.hp; u.face = g.face;
    made.push(u); closeOffer(chestById(g.guard));
  }
  return made;
}
export function sendAway(list) {
  for (const g of list) if (g.yielded && !g.leaveT) { g.leaveT = G.time + YIELD.leave; closeOffer(chestById(g.guard)); }
}
function closeOffer(c) { if (c && c.offer && !yieldedOf(c).length) c.offer = null; }

// ---------- um quadro ----------
// Rendido: parado; mandado embora, anda para longe do baú e some
export function updateYielded(g, dt) {
  g.walking = false;
  if (g.hitFlash > 0) g.hitFlash -= dt;
  if (!g.leaveT) return;
  const c = chestById(g.guard), m = c ? midOf(c) : g.home, d = dist(g, m) || 1;
  if (G.time < g.leaveT) { stepTo(g, g.x + (g.x - m.x) / d * 2, g.y + (g.y - m.y) / d * 2, DEF[g.type].run, dt); return; }
  G.guards = G.guards.filter(o => o !== g);
  G.selection = G.selection.filter(o => o !== g);
  G.effects.push({ kind: 'dust', x: g.x, y: g.y, s: 0.5, t: 0, duration: 0.6 });
}
export function updateOffer(c) {
  checkYield(c);
  if (!c.offer) return;
  const { team, until, from } = c.offer, list = yieldedOf(c);
  if (aiTeam(team) && G.time > from + YIELD.aiDelay) { recruit(list, team); sendAway(yieldedOf(c)); }
  else if (G.time > until) {
    sendAway(list);
    if (list.some(canSee)) toast('Os bandidos rendidos cansaram de esperar e foram embora');
    refreshActions();
  }
}
