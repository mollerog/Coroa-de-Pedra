// =====================================================================
// RELÍQUIAS DA IA: o que ela busca, com que tropa, e quem leva para a Capela.
// Só usa o que viu: o baú entra na conta quando o Explorador (ou a tropa) passa por ele, e ela não sabe o que tem dentro.
//   ai.relics = { sites: { id do baú: { open, relic, ban, more } }, ground: { id: true }, prize: { id da Capela sua: tem relíquia }, hunt, rest }
//   hunt = { id, size, until }: a expedição. Tropa marcada com u.relicHunt fica fora da defesa e dos ataques até acabar;
//   ela vence os guardiões, abre o baú e espera o Monge pegar a relíquia. No Difícil, Templários acompanham o Monge.
// Limites por dificuldade em DIFFICULTY[x].relics (config.js): sem ele (Fácil), não busca.
// =====================================================================
import { RELICS, UNITS, BUILDINGS, DEF } from './config.js';
import { G, canAfford } from './state.js';
import { findPath, sameLand } from './pathfinding.js';
import { moveUnits } from './movement.js';
import { aiKnows, aiSees, POWER } from './intel.js';
import { queueUnit } from './buildings.js';
import { chestById, chapelFor, guarded, guardsOf, hasRoom, isCarrier, midOf, startRelicJob, toChapel } from './reliquias.js';
import { callEscort } from './escolta.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const LIMIT = 150, REST = 45, BAN = 180;   // segundos: duração máxima de uma expedição, folga entre duas, castigo de um lugar que deu errado

const memo = ai => (ai.relics ||= { sites: {}, ground: {}, prize: {}, hunt: null, rest: 0 });
// Atualiza o que ela sabe dos baús e das relíquias caídas
function look(M, me) {
  for (const c of G.relics.chests) {
    const m = midOf(c), s = M.sites[c.id];
    if (aiSees(m.x, m.y)) Object.assign(M.sites[c.id] ||= {}, { open: c.open, relic: !!c.relic && c.open });
    else if (!s && aiKnows(c)) M.sites[c.id] = {};
  }
  for (const b of G.buildings) if (b.team !== me && b.type === 'chapel') { const m = midOf(b); if (aiSees(m.x, m.y)) M.prize[b.id] = !!(b.relics && b.relics.length); }
  for (const o of G.relics.ground) if (aiSees(o.x + 0.5, o.y + 0.5)) M.ground[o.id] = true;
  for (const id in M.ground) if (!G.relics.ground.some(o => o.id === +id)) delete M.ground[id];
}
// Perto de tropa ou torre sua que ela conhece: não manda Monge
const hot = (p, ai, foe) => Object.values(ai.intel.units).some(u => u.t !== 'villager' && u.t !== 'scout' && G.time - u.at < 30 && dist(u, p) < 9)
  || G.buildings.some(b => b.team === foe && (DEF[b.type].rng || DEF[b.type].base) && aiKnows(b) && dist(midOf(b), p) < 13);

// Lugares que interessam, o mais perto primeiro: [{ o, chest, need }] (`need` = força da tropa que ela manda)
function goals(ctx, ai, M, me) {
  const { d, center } = ctx, foe = ai.intel.base, out = [];
  for (const o of G.relics.ground) if (M.ground[o.id]) out.push({ o, p: midOf(o), need: 0 });
  for (const c of G.relics.chests) {
    const s = M.sites[c.id], p = midOf(c);
    if (!s || (s.open && !s.relic) || s.ban > G.time || (c.rare && !d.relics.rare)) continue;
    if (!d.relics.rare && foe && dist(p, center) > dist(p, foe)) continue;   // Normal: só o lado dela
    out.push({ o: c, p, chest: true, need: s.open ? 0 : (c.rare ? RELICS.advice.rare : RELICS.advice.common) * d.relics.margin + (s.more || 0) });
  }
  return out.filter(g => sameLand(ctx.villagers[0] || center, g.p) && !hot(g.p, ai, 1 - me)).sort((a, b) => dist(a.p, center) - dist(b.p, center));
}
const power = us => us.reduce((s, u) => s + (POWER[u.type] || 0), 0);
const release = us => { for (const u of us) { delete u.relicHunt; if (u.state === 'relic' || u.state === 'attack') Object.assign(u, { state: 'idle', target: null, path: null, rj: null }); } };   // gatherArmy os leva para casa

// Uma vez por decisão. Devolve a força que ela gostaria de ter em casa para a próxima expedição (0 = nada a fazer).
// `build(tipo)` = erguer uma Capela a mais
export function relics(ctx, ai, me, underAttack, build) {
  const { d, army, buildings, healers, center } = ctx;
  if (!G.relics || !d.relics || G.age[me] < BUILDINGS.chapel.age) return 0;
  const M = memo(ai);
  look(M, me);
  const monks = healers.filter(isCarrier), H = M.hunt;
  // Monge parado com a relíquia (a Capela encheu ou caiu): tenta de novo
  for (const m of monks) if (m.relic && m.state !== 'relic' && !m.boardId) { m.raider = false; if (chapelFor(m)) toChapel(m); }
  if (!H && army.some(u => u.relicHunt)) release(army.filter(u => u.relicHunt));

  const list = goals(ctx, ai, M, me), chapels = buildings.filter(b => b.type === 'chapel');
  const room = chapels.some(hasRoom), carrying = monks.filter(m => m.relic).length;
  if (H) { hunt(ctx, ai, M, me, underAttack, monks); return 0; }
  if (!list.length || !chapels.length) return 0;
  // Sem vaga: outra Capela
  if (!room && !carrying && !underAttack && chapels.every(b => b.progress >= 1) && chapels.length < d.relics.chapels && canAfford(BUILDINGS.chapel.cost, me)) build('chapel');
  if (!room || carrying) return 0;
  const chapel = chapels.find(b => b.progress >= 1 && !b.queue.length);
  if (!monks.length) { if (chapel) queueUnit(chapel, 'healer'); return 0; }
  const temps = army.filter(u => u.type === 'templar' && !u.raider).length;
  if (chapel && temps < d.relics.escort) queueUnit(chapel, 'templar');

  if (underAttack || G.time < M.rest) return 0;
  const monk = monks.find(m => !m.raider && !m.relic && (m.state === 'idle' || m.state === 'move' || m.state === 'heal'));
  const g = list[0], free = ctx.homeArmy.filter(u => u.type !== 'templar' && !UNITS[u.type].siege && (u.state === 'idle' || u.state === 'move'));
  // relíquia já à mostra (baú aberto ou no chão): vão 3 soldados na frente do Monge
  const want = g.need || 3, squad = [];
  for (const u of free.sort((a, b) => (POWER[b.type] || 0) - (POWER[a.type] || 0))) { if (power(squad) >= want) break; squad.push(u); }
  const left = ctx.homeArmy.length - squad.length;
  if (!monk || power(squad) < want || left < d.relics.keep) return want + d.relics.keep;
  if (!findPath(squad[0].x, squad[0].y, { x: g.o.x, y: g.o.y, size: g.o.size }, false, false, me)) { if (g.chest) M.sites[g.o.id].ban = G.time + BAN; else delete M.ground[g.o.id]; return 0; }
  for (const u of squad) u.relicHunt = g.o.id;
  M.hunt = { id: g.o.id, chest: !!g.chest, monk: monk.id, size: squad.length, until: G.time + LIMIT + dist(center, g.p) * 2 };
  step(M.hunt, g.o, squad);
  return 0;
}
// A tropa: junta-se a uma distância segura do baú, ataca, abre e fica de guarda
function step(H, o, squad) {
  const m = midOf(o), g = H.chest && guarded(o) ? guardsOf(o) : null;
  if (g) {
    if (!H.go) {
      const late = squad.filter(u => dist(u, m) > RELICS.hold + 6);
      if (late.length * 4 <= squad.length || (H.near && G.time > H.near + 12)) H.go = true;
      else {
        if (late.length < squad.length) H.near ||= G.time;
        const u0 = squad[0], k = (RELICS.hold + 3 + o.size / 2) / Math.max(1, dist(u0, m)), x = Math.floor(m.x + (u0.x - m.x) * k), y = Math.floor(m.y + (u0.y - m.y) * k);
        if (!H.at) H.at = k < 1 ? spot(u0, o, x, y) : [Math.floor(u0.x), Math.floor(u0.y)];
        const idle = late.filter(u => u.state !== 'move' && u.state !== 'attack');
        if (idle.length) moveUnits(idle, H.at[0], H.at[1]);
        return;
      }
    }
    for (const u of squad) if (!(u.state === 'attack' && u.target && !u.target.dead)) Object.assign(u, { state: 'attack', target: g.reduce((a, b) => dist(a, u) <= dist(b, u) ? a : b), path: null, repathTimer: 0, amove: null });
    return;
  }
  const idle = squad.filter(u => u.state === 'idle');
  if (H.chest && !o.open) { if (!squad.some(u => u.state === 'relic')) { const u = [...squad].sort((a, b) => dist(a, m) - dist(b, m))[0]; if (u.state !== 'attack') startRelicJob(u, 'chest', o.id); } return; }
  const far = idle.filter(u => dist(u, m) > 5);
  if (far.length) moveUnits(far, Math.floor(m.x), Math.floor(m.y));
}
// Onde a tropa se junta: o ponto do caminho dela que ainda está fora da vista dos guardiões
function spot(u, o, x, y) {
  const m = midOf(o), path = findPath(u.x, u.y, { x: o.x, y: o.y, size: o.size }, false, false, u.team);
  const p = path && [...path].reverse().find(([i, j]) => Math.hypot(i + 0.5 - m.x, j + 0.5 - m.y) > RELICS.hold + 3);
  return p || [x, y];
}
function hunt(ctx, ai, M, me, underAttack, monks) {
  const H = M.hunt, o = H.chest ? chestById(H.id) : G.relics.ground.find(r => r.id === H.id), squad = ctx.army.filter(u => u.relicHunt), monk = monks.find(m => m.id === H.monk);
  const end = (ban, more = 0) => {
    release(squad); M.hunt = null; M.rest = G.time + REST;
    const s = H.chest && M.sites[H.id];
    if (s && ban) { s.ban = G.time + BAN; s.more = (s.more || 0) + more; }
    if (!H.chest && ban) delete M.ground[H.id];
  };
  if (monk && monk.relic) {   // pegou: a tropa volta junto até a Capela
    if (monk.state !== 'relic' && !toChapel(monk)) { end(false); return; }
    for (const u of squad) if (u.state !== 'attack' && dist(u, monk) > 4 && u.state !== 'move') moveUnits([u], Math.floor(monk.x), Math.floor(monk.y));
    return;
  }
  if (!o || (H.chest && o.open && !o.relic)) { end(false); return; }   // entregue, ou só tinha ouro ou comida, ou outro levou
  const g = H.chest && guarded(o);
  if (!squad.length || G.time > H.until) { end(true, g ? 2 : 0); return; }
  if (g && squad.length < H.size * 0.4 && guardsOf(o).length > squad.length) { end(true, 3); return; }   // perdendo: recua e volta mais forte
  if (underAttack && !squad.some(u => u.state === 'attack' && dist(u, midOf(o)) < 12)) { end(false); return; }   // a Base precisa deles
  step(H, o, squad);
  // o Monge só sai de casa com os guardiões mortos
  if (!g && (!H.chest || o.open)) {
    const m = monk || monks.find(q => !q.relic && !q.raider);
    if (!m) { if (monks.length) end(false); return; }
    H.monk = m.id; m.raider = false;
    if (m.state !== 'relic') {
      if ((H.tries = (H.tries || 0) + 1) > 4) { end(true); return; }
      if (ctx.d.relics.escort) callEscort(m);
      startRelicJob(m, H.chest ? 'chest' : 'ground', o.id);
    }
  }
}
// Capela sua que ela viu com relíquia: alvo preferido dos ataques (Difícil)
export const relicPrize = (b, ai, d) => !!(d.relics && d.relics.raid && ai.relics && ai.relics.prize[b.id]);
