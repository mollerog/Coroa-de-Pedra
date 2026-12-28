// =====================================================================
// IA NAS ILHAS SEM DONO (mapa Ilhas, Era III em diante)
//   - Com a economia de casa de pé, manda `naval.settlers` aldeões de
//     Transporte a uma ilha sem dono, faz um Depósito ao lado do ouro e
//     coleta ouro e pedra até acabar; depois muda de ilha ou volta.
//   - Só vai a ilha que já viu; se não viu nenhuma, um Transporte vai olhar.
//   - Perdeu o grupo (ou o Transporte)? Deixa aquela ilha de lado um tempo.
// Uma colônia por vez, em ai.colony (vai no save). Quem é da colônia tem
// `u.colony` / `b.colony` = número da ilha (landAt; pode ser 0), e enemy.js não os usa para nada.
// Chamado uma vez por decisão da IA (think, em enemy.js).
// =====================================================================
import { civHas } from './civ.js';
import { BUILDINGS, DEF, MAP_SIZE, UNITS } from './config.js';
import { G, aiOf, canAfford, pay } from './state.js';
import { findPath, landAt, landSizes } from './pathfinding.js';
import { createFoundation, canPlace, ageOf } from './buildings.js';
import { startBuild, startGather } from './units.js';
import { isTransport, boardUnits, boarders, landAtPoint, loadOf, capOf, shores } from './transporte.js';
import { sailTo } from './navio.js';
import { aiKnows, aiSees, aiSeenTile } from './intel.js';
import { overseas } from './ia-naval.js';

const BOARD_WAIT = 45;    // s esperando o grupo subir
const AVOID = 300;        // s sem voltar à ilha onde perdeu o grupo
const STALLED = 80;       // s sem tirar nada do chão (o que resta está cercado pela mata): vai embora
const LEAVE_WAIT = 30;    // s esperando todos entregarem a carga antes de sair da ilha
const RETRY = 15;         // s entre tentativas
const ORE = ['gold', 'stone'];
const oreOn = land => G.resources.filter(r => ORE.includes(r.type) && r.amount > 0 && landAt(r.x, r.y) === land && aiSeenTile(r.x, r.y));
const freeLift = team => G.units.find(u => u.team === team && isTransport(u) && !loadOf(u) && !u.unload && u.state === 'idle' && u.hp > u.maxHp * 0.5 && !(aiOf(team).landing && aiOf(team).landing.ids.includes(u.id)));
// Transporte ocupado com a colônia (o ataque não conta com ele)
export const colonyLift = team => { const c = aiOf(team).colony; return c && (c.phase === 'board' || c.phase === 'sail') ? c.lift : 0; };

// Ilhas sem dono que ela já viu com ouro ou pedra e sem inimigo conhecido, da melhor (mais ouro e mais perto) para a pior
function isles(team, center) {
  const ai = aiOf(team), foe = 1 - team, homes = G.buildings.filter(b => DEF[b.type].base && !b.dead).map(b => landAt(b.x + 1, b.y + 1)), out = [];
  landSizes().forEach((n, land) => {
    if (n < 20 || homes.includes(land) || ((ai.avoid || {})[land] || 0) > G.time) return;
    const ore = oreOn(land), sum = ore.reduce((s, r) => s + r.amount * (r.type === 'gold' ? 1 : 0.5), 0);
    if (sum < 200) return;
    if (G.buildings.some(b => b.team === foe && aiKnows(b) && landAt(b.x, b.y) === land) || G.units.some(u => u.team === foe && !DEF[u.type].boat && aiSees(u.x, u.y) && landAt(u.x, u.y) === land)) return;
    out.push({ land, ore, score: sum - Math.min(...ore.map(r => Math.hypot(r.x - center.x, r.y - center.y))) * 20 });
  });
  return out.sort((a, b) => b.score - a.score);
}
// Uma ilha que ela nunca viu: o Transporte vazio passa ao lado
function lookFor(team, lift) {
  const N = MAP_SIZE, seen = new Set(), all = new Map();
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const l = landAt(x, y);
    if (l < 0) continue;
    if (aiSeenTile(x, y)) seen.add(l); else if (!all.has(l)) all.set(l, 1);
  }
  const homes = G.buildings.filter(b => DEF[b.type].base && !b.dead).map(b => landAt(b.x + 1, b.y + 1));
  let best = null;
  for (const l of all.keys()) {
    if (seen.has(l) || homes.includes(l) || landSizes()[l] < 20) continue;
    const s = shores(lift, (x, y) => Math.hypot(x - lift.x, y - lift.y), l)[0];
    if (s && (!best || s.c < best.c)) best = s;
  }
  return !!best && sailTo(lift, ...best.water);
}
// Lugar do Depósito: o mais perto do ouro, na mesma ilha, aonde o grupo chega a pé
function storeSpot(team, land, ore, crew) {
  const list = [];
  const s = BUILDINGS.store.size;
  for (const r of ore.slice(0, 6)) for (let y = r.y - 4; y <= r.y + 3; y++) for (let x = r.x - 4; x <= r.x + 3; x++) {
    if (landAt(x, y) !== land) continue;
    if (!canPlace('store', x, y, team)) continue;
    const d = ore.reduce((n, o) => n + Math.hypot(o.x + 0.5 - x - s / 2, o.y + 0.5 - y - s / 2), 0);
    list.push([x, y, d]);
  }
  return list.sort((a, b) => a[2] - b[2]).slice(0, 12).find(([x, y]) => crew.some(u => findPath(u.x, u.y, { x, y, size: s }, false, false, team))) || null;
}

// home = { villagers, center }; settlers = tamanho do grupo; calm = não está sob ataque; enough = tem aldeões em casa para dispensar um grupo
export function colony(team, { villagers, center }, settlers, calm, enough) {
  const ai = aiOf(team), c = ai.colony;
  if (!overseas() || !civHas('dock', team)) { release(team); return; }
  if (!c) { if (settlers && calm && enough && ageOf(team) >= UNITS.transport.age && G.time >= (ai.colonyAt || 0)) start(team, villagers, center, settlers); return; }
  let crew = G.units.filter(u => u.team === team && u.colony != null);
  const home = landAt(center.x, center.y), lift = G.units.find(u => u.id === c.lift);
  const fail = () => { (ai.avoid ||= {})[c.land] = G.time + AVOID; ai.colony = null; ai.colonyAt = G.time + 60; };
  if (c.phase === 'board') {
    if (lift && boarders(lift).length && G.time - c.at < BOARD_WAIT) return;
    if (lift) for (const u of boarders(lift)) u.boardId = 0;
    if (!lift || !loadOf(lift)) { back(c, ai, crew); return; }
    // Quem ficou para trás: em casa volta ao trabalho; na ilha espera a próxima viagem
    if (c.from < 0) for (const u of crew) delete u.colony;
    c.phase = 'sail';
    if (!landAtPoint(lift, ...c.spot)) landAtPoint(lift, Math.floor(lift.x), Math.floor(lift.y));
    return;
  }
  if (c.phase === 'sail') {
    if (!lift) { fail(); return; }   // afundou
    if (loadOf(lift) || lift.unload) { if (lift.state === 'idle' && !lift.unload) landAtPoint(lift, ...c.spot); return; }
    Object.assign(c, { phase: 'work', lift: 0, from: -1, at: G.time });
    for (const u of crew) { const l = landAt(u.x, u.y); if (l === home) delete u.colony; else u.colony = l; }
    if (c.land === home) { ai.colony = null; ai.colonyAt = G.time + RETRY; }
    return;
  }
  // Trabalhando na ilha (quem ficou preso em outra não conta)
  crew = crew.filter(u => landAt(u.x, u.y) === c.land);
  if (!crew.length) { fail(); return; }
  const ore = oreOn(c.land), idle = crew.filter(u => u.state === 'idle' && !u.boardId);
  let store = G.buildings.find(b => b.team === team && b.colony === c.land && !b.dead);
  const left = ore.reduce((n, r) => n + r.amount, 0);
  if (left !== c.left) { c.left = left; c.leftAt = G.time; }
  if (G.time - Math.max(c.leftAt, c.at) > STALLED) c.leave = true;
  if (c.leave) (ai.avoid ||= {})[c.land] = G.time + AVOID * 4;
  if (ore.length && !c.leave) {
    if (!store && canAfford(BUILDINGS.store.cost, team)) {
      const spot = storeSpot(team, c.land, [...ore].sort((a, b) => (a.type === 'gold' ? 0 : 1) - (b.type === 'gold' ? 0 : 1)), crew);
      if (spot) { pay(BUILDINGS.store.cost, team); store = createFoundation('store', spot[0], spot[1], team); store.colony = c.land; crew.slice(0, 3).forEach(u => startBuild(u, store)); }
      else if (G.time - c.at > 20) c.leave = true;   // mata fechada: não cabe Depósito
    }
    if (store && store.progress < 1) { if (!crew.some(u => u.state === 'build')) idle.slice(0, 3).forEach(u => startBuild(u, store)); return; }
    if (store) for (const u of idle) {
      // Ouro primeiro; pedra quando ela tem pouca ou quando o ouro acabou
      const kind = ore.some(r => r.type === 'gold') && !((ai.res.stone || 0) < 150 && ore.some(r => r.type === 'stone') && !crew.some(v => v.gatherType === 'stone' && v.state === 'gather')) ? 'gold' : 'stone';
      // Sempre parado de novo = não chega no minério (cercado por mata ou fruta): tira o que está ao lado
      u.colonyTry = (u.colonyTry || 0) + 1;
      const shut = u.colonyTry > 3, from = shut ? G.resources.filter(o => o.type !== 'fish' && Math.hypot(o.x + 0.5 - u.x, o.y + 0.5 - u.y) < 3) : ore.filter(o => o.type === kind);
      if (shut) u.colonyTry = 0;
      const r = from.sort((a, b) => Math.hypot(a.x + 0.5 - u.x, a.y + 0.5 - u.y) - Math.hypot(b.x + 0.5 - u.x, b.y + 0.5 - u.y))[0];
      if (r) startGather(u, r);
    }
    return;
  }
  // Acabou: outra ilha, ou de volta para casa
  c.doneAt ||= G.time;
  if ((idle.length < crew.length && G.time - c.doneAt < LEAVE_WAIT) || !calm || G.time < (c.retry || 0)) return;
  c.retry = G.time + RETRY;
  const t = freeLift(team), next = isles(team, center)[0];
  if (!t || !crew.some(u => boardUnits([u, ...crew.filter(o => o !== u)], t))) return;   // o 1º da lista acha a praia: se está cercado, tenta outro
  const spot = next ? [next.ore[0].x, next.ore[0].y] : [Math.floor(center.x), Math.floor(center.y)];
  Object.assign(c, { from: c.land, land: next ? next.land : home, spot, lift: t.id, phase: 'board', at: G.time, leave: false, doneAt: 0 });
}
// O grupo não embarcou: em casa desiste; na ilha tenta de novo depois
function back(c, ai, crew) {
  if (c.from >= 0) { c.land = c.from; c.phase = 'work'; c.lift = 0; c.from = -1; c.retry = G.time + RETRY; return; }
  for (const u of crew) delete u.colony;
  ai.colony = null; ai.colonyAt = G.time + 30;
}
function release(team) {
  for (const u of G.units) if (u.team === team && u.colony != null) delete u.colony;
  aiOf(team).colony = null;
}
function start(team, villagers, center, settlers) {
  const ai = aiOf(team), lift = freeLift(team);
  ai.colonyAt = G.time + RETRY;
  if (!lift || ai.landing || !canAfford(BUILDINGS.store.cost, team)) return;
  const isle = isles(team, center)[0];
  if (!isle) { if (lookFor(team, lift)) ai.colonyAt = G.time + 40; return; }
  const home = landAt(center.x, center.y);
  const crew = villagers.filter(u => !u.builder && !u.hunter && u.state !== 'build' && u.state !== 'attack' && landAt(u.x, u.y) === home)
    .sort((a, b) => (a.carry || 0) - (b.carry || 0) || Math.hypot(a.x - lift.x, a.y - lift.y) - Math.hypot(b.x - lift.x, b.y - lift.y)).slice(0, Math.min(settlers, capOf(lift)));
  if (crew.length < settlers || !boardUnits(crew, lift)) return;
  for (const u of crew) u.colony = isle.land;
  ai.colony = { land: isle.land, spot: [isle.ore[0].x, isle.ore[0].y], lift: lift.id, phase: 'board', at: G.time, from: -1 };
}
