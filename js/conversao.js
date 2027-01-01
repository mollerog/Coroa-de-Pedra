// =====================================================================
// CONVERSÃO (Sacerdote, Templo)
// O Sacerdote enche uma barra no alvo inimigo (CONVERT em config.js): tempo =
// base + custo total / per; ferida (< 50% de vida) leva menos. Sem sorteio.
// Dano no Sacerdote tira parte do progresso; fora do alcance ele escorre e
// o Sacerdote vai atrás; perder o alvo de vista cancela. Convertida: muda de time com a mesma % de vida (convertUnit).
// Sozinho (priestThink): converte quem estiver por perto da classe escolhida (CONVERT_CLASSES), sempre atrás da tropa;
// marca o alvo (spBy/spUntil) para a luta automática do exército poupar (spared em combat.js).
// Imunes: quem tem `noConvert` em UNITS (Monge, Sacerdote, Explorador, elites, barcos).
// =====================================================================
import { canShoot } from './serra.js';
import { dropRelic } from './reliquias.js';
import { endTrip } from './escolta.js';
import { DEF, UNITS, CONVERT, CONVERT_CLASSES, baseConvertTime } from './config.js';
import { G, cityOn, aiTeam } from './state.js';
import { fitTroop } from './entities.js';
import { nameOf } from './buildings.js';
import { sameLand } from './pathfinding.js';
import { reach, faceTarget, ordered } from './movement.js';
import { leaveRam } from './ariete.js';
import { teamSees, endFight, isFighter, kiteAway } from './combat.js';
import { toast } from './ui.js';
import { sfx } from './audio.js';

export const convertible = t => !!t && t.kind === 'u' && !t.dead && !UNITS[t.type].noConvert && !(t.shriveUntil > G.time);

// Terra consagrada: perto do próprio Templo ou Capela pronta
export const onHolyGround = t => G.buildings.some(b => (b.type === 'temple' || b.type === 'chapel') && b.team === t.team && b.progress >= 1 && !b.dead
  && Math.hypot(b.x + b.size / 2 - t.x, b.y + b.size / 2 - t.y) <= CONVERT.ground);
// Tempo para o time `by` converter t: base × Fervor de quem converte × Devoção e terra consagrada de quem defende
export function convertTime(t, by = 1 - t.team) {
  const dev = cityOn(t.team, 'devotion2') ? 2 : cityOn(t.team, 'devotion') ? 1 : 0;
  return baseConvertTime(t) * (cityOn(by, 'fervor') ? CONVERT.fervor : 1) * CONVERT.devotion[dev] * (onHolyGround(t) ? CONVERT.holy : 1);
}
export const priestRest = p => Math.max(0, (p.cvReady || 0) - G.time);

// Manda o Sacerdote converter t. Devolve '' se foi, ou o motivo.
// auto: escolha dele (guarda o posto e a marcha para retomar); sem auto = ordem sua
export function startConvert(p, t, auto = false) {
  if (!convertible(t) || t.team === p.team) return 'Esta unidade não pode ser convertida';
  const rest = priestRest(p);
  if (rest > 0) return `Sacerdote descansando (${Math.ceil(rest)} s)`;
  if (!auto) { ordered(p); p.amove = null; }
  p.state = 'convert'; p.target = t; p.path = null; p.pathTarget = null; p.cvAuto = auto;
  p.cvId = t.id; p.cvT = 0; p.cvHit = p.lastHit;
  return '';
}

export function stopConvert(p) {
  p.state = 'idle'; p.target = null; p.path = null; p.pathTarget = null; p.cvId = 0; p.cvT = 0; p.cvAuto = false;
}

// ---------- sozinho ----------
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const inClass = (p, t) => { const c = CONVERT_CLASSES[p.convClass || 'free'].types; return c ? c.includes(t.type) : t.type !== 'villager'; };
const value = t => Object.values(UNITS[t.type].cost).reduce((a, b) => a + b, 0);
// Você mandou atacar este: o Sacerdote não disputa
const orderedKill = (team, t) => !aiTeam(team) && G.units.some(o => o.team === team && o.state === 'attack' && o.target === t && !o.auto && isFighter(o));
// Há tropa sua perto dele e mais perto do alvo do que ele? (só então ele avança)
const covered = (p, t) => { const d = dist(p, t); return G.units.some(o => o.team === p.team && isFighter(o) && dist(o, p) <= CONVERT.guard && dist(o, t) < d - 0.5); };

// O mais caro por perto; fora do alcance vale menos, ferido vale mais. Outro Sacerdote já está nele: pula
function pickTarget(p) {
  let best = null, bestS = -1e9;
  for (const t of G.units) {
    if (t.team === p.team || !convertible(t) || !inClass(p, t)) continue;
    const d = dist(p, t);
    if (d > CONVERT.look || !teamSees(p.team, t.x, t.y) || (d > DEF[p.type].rng && !sameLand(p, t))) continue;
    if (p.cvSkip && p.cvSkip.id === t.id && G.time < p.cvSkip.until) continue;
    if (!canShoot(p, t, DEF[p.type].rng)) continue;   // serra no meio
    if (d > DEF[p.type].rng && !covered(p, t)) continue;
    if (G.units.some(o => o !== p && o.team === p.team && o.state === 'convert' && o.target === t) || orderedKill(p.team, t)) continue;
    const s = value(t) - Math.max(0, d - DEF[p.type].rng) * 20 - d + (t.hp < t.maxHp * 0.5 ? 20 : 0);
    if (s > bestS) { bestS = s; best = t; }
  }
  return best;
}
// A tropa em volta dele está lutando com gente à vista?
export const battleNear = p => G.units.some(o => o.team === p.team && o.state === 'attack' && dist(o, p) <= CONVERT.guard)
  && G.units.some(e => e.team !== p.team && !e.dead && dist(e, p) <= CONVERT.look && teamSees(p.team, e.x, e.y));

// A cada 0,5 s. true = já decidiu (não cura agora)
export function priestThink(p) {
  if (p.state === 'convert') {
    const t = p.target;
    if (p.cvAuto && t && (!inClass(p, t) || orderedKill(p.team, t) || dist(p, t) > CONVERT.look)) stopConvert(p);
    return p.state === 'convert';
  }
  const moving = p.state === 'move';
  if (moving && p.noAlert > G.time) return true;   // retirada
  // Andando: ordem de mover comum só para se a tropa em volta entrou em luta; em "atacar movendo", para também por um alvo
  const battle = (moving || p.amove || p.resume || p.raider) && battleNear(p);
  if (moving && !battle && !p.amove && !p.raider) return true;
  const t = priestRest(p) > 0 ? null : pickTarget(p);
  if (moving && (t || battle)) { if (!p.amove && !p.raider && p.goal) p.resume = p.goal; p.path = null; p.state = 'idle'; p.march = 0; }
  if (t) {
    if (!p.post && !p.resume && !p.amove && !p.raider) p.post = { x: p.x, y: p.y };
    startConvert(p, t, true);
    return true;
  }
  if (moving) return p.state === 'move';
  // Parado sem alvo: a luta acabou, retoma a marcha ou volta ao posto
  if (p.state === 'idle' && !battle && (p.amove || p.resume || (p.post && !G.units.some(e => e.team !== p.team && isFighter(e) && dist(e, p) <= CONVERT.look && teamSees(p.team, e.x, e.y))))) {
    endFight(p);
    return p.state === 'move';
  }
  return false;
}

// Corpo a corpo inimigo chegando: recua (menos na ordem sua ou quase terminando). A barra fica como está
export function priestFlees(p, dt) {
  if (p.state === 'move') return false;
  if (p.state === 'convert' && (!p.cvAuto || (convertible(p.target) && convertTime(p.target) - p.cvT < CONVERT.finish))) return false;
  if (!p.post && !p.resume && !p.amove && !p.raider) { const x = p.x, y = p.y; if (!kiteAway(p, dt, CONVERT.flee)) return false; p.post = { x, y }; return true; }
  return kiteAway(p, dt, CONVERT.flee);
}

export function updateConvert(p, dt) {
  const t = p.target;
  if (!convertible(t) || t.team === p.team || !teamSees(p.team, t.x, t.y)) { stopConvert(p); return; }
  if (p.cvId !== t.id) { p.cvId = t.id; p.cvT = 0; }
  if (p.lastHit !== p.cvHit) { p.cvHit = p.lastHit; p.cvT *= 1 - CONVERT.hit; }   // apanhou: perde parte do progresso
  if (p.cvAuto && dist(p, t) > DEF[p.type].rng && !covered(p, t)) { p.path = null; p.cvT = Math.max(0, p.cvT - dt); return; }   // não passa à frente da tropa
  const k = reach(p, t, canShoot(p, t, DEF[p.type].rng) ? DEF[p.type].rng : 1.5, dt);   // serra no meio: contorna até dar
  if (k === -1) { p.cvSkip = { id: t.id, until: G.time + 5 }; stopConvert(p); return; }
  if (k !== 1) { p.cvT = Math.max(0, p.cvT - dt); return; }   // fora de alcance: o progresso escorre
  faceTarget(p, t.x, t.y);
  p.working = true;
  p.cvT += dt;
  t.spBy = p.team; t.spUntil = G.time + 1;   // o exército poupa
  if (p.cvT < convertTime(t)) return;
  const from = t.team;
  convertUnit(t, p.team);
  p.cvReady = G.time + CONVERT.rest;
  stopConvert(p);
  if (from === 0) { toast('Uma unidade sua foi convertida! Mate o Sacerdote inimigo · Devoção (Catedral) protege', 2); sfx('alert'); }
  else if (p.team === 0) { toast(`${nameOf(t)} convertido para o seu exército`); sfx('done'); }
}

// Troca o time de uma unidade viva (mesma % de vida), largando tudo que ela fazia
export function convertUnit(t, team) {
  if (t.relic) dropRelic(t);
  if (t.trip) endTrip(t, true);
  t.wardOf = 0; t.guardOf = 0; t.guardSpot = null; t.backTo = null;
  const from = t.team;
  if (t.type === 'ram') leaveRam(t);   // só a máquina muda de lado
  t.team = team;
  t.band = 0;   // mercenário convertido sai da conta dos grupos
  fitTroop(t, true);   // vida e nível passam a ser os do novo dono
  t.state = 'idle'; t.target = null; t.path = null; t.pathTarget = null; t.amove = null; t.resume = null; t.post = null;
  t.raider = false; t.raidId = 0; t.auto = false; t.stance = undefined; t.explore = false; t.builder = false; t.hunter = false; t.tamer = false; t.tmBack = null;
  t.march = 0; t.slot = null; t.goal = null; t.job = null; t.carry = 0; t.carryType = null; t.cvReady = 0; t.spUntil = 0;
  for (const o of G.units) if (o.target === t && o !== t) {
    if (o.state === 'convert') stopConvert(o);
    else if (isFighter(o)) endFight(o);
    else { o.target = null; o.state = 'idle'; o.path = null; }
  }
  G.selection = G.selection.filter(s => s !== t);
  G.effects.push({ kind: 'convert', x: t.x, y: t.y, t: 0, duration: 0.9 });
  if (from === 0) G.alertAt = { x: t.x, y: t.y, time: G.time };
}
