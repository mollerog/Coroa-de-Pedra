// =====================================================================
// ABRIGOS: aldeões e tropa a pé se escondem na Base, no Posto avançado e
// na Cidadela. O botão Recuar chama todos os aldeões; a tropa só entra por
// ordem (botão Abrigar). Na Torre e na Balista (`order`), todos só por ordem. Quem está dentro sai do mapa (`dead: true`, fora de
// G.units, em `b.shelter`), não leva dano, não se cura e conta na população
// (`everyone()` em state.js). Números em SHELTER (config.js).
// =====================================================================
import { civName } from './civ.js';
import { DEF, SHELTER, AGES, OUTPOST, EGYPT_TECH, MEDIEVAL_TECH } from './config.js';
import { G, tileIndex, inBounds, cityOn } from './state.js';
import { distanceTo, sameLand } from './pathfinding.js';
import { reach, ordered, moveUnits } from './movement.js';
import { spawnTileNear } from './buildings.js';
import { startHunt } from './fauna.js';
import { startTame, tamedBy } from './domesticar.js';
import { endTrip } from './escolta.js';
import { toast, refreshActions } from './ui.js';
import { sfx } from './audio.js';

export const insideOf = b => b.shelter || [];
export const shelterCap = b => SHELTER[b.type] ? SHELTER[b.type].cap + (b.type === 'outpost' && cityOn(b.team, 'shelterwall') ? EGYPT_TECH.shelterwall : 0) : 0;
const usable = (b, team) => b.team === team && !!SHELTER[b.type] && b.progress >= 1 && !b.dead;
export const garrisonsOf = team => G.buildings.filter(b => usable(b, team));                  // todas, com as torres
const byOrder = b => !!SHELTER[b.type].order;
export const sheltersOf = team => garrisonsOf(team).filter(b => !byOrder(b));                 // as que o Recuar usa
const toTower = u => u.state === 'shelter' && !!u.target && byOrder(u.target);
// Só quem anda a pé; montaria, animal, máquina e barco ficam de fora
export const canShelter = u => { const d = DEF[u.type]; return u.kind === 'u' && !d.mounted && !d.mount && !d.siege && !d.big && !d.tamed && !d.boat && !d.ship && !u.relic; };
const comingTo = (b, except) => G.units.filter(u => u !== except && u.state === 'shelter' && u.target === b).length;
const roomFor = (b, u) => shelterCap(b) - insideOf(b).length - comingTo(b, u);

// Flechas a mais pela gente lá dentro (só onde a construção já atira)
export const extraArrows = b => { const s = SHELTER[b.type]; return s ? Math.min(s.max, Math.floor(insideOf(b).length / s.per)) + (b.type === 'citadel' && cityOn(b.team, 'ramparts') ? MEDIEVAL_TECH.ramparts : 0) : 0; };
// Como a construção atira agora: a Base conforme a era (a tenda da Era I não atira), o Posto só com a Estacada
export const defenseOf = b => DEF[b.type].base ? AGES[(G.age ? G.age[b.team] : 1) - 1].base : b.type === 'outpost' ? (cityOn(b.team, 'stockade') ? OUTPOST.arrow : {}) : DEF[b.type];
// O que essas flechas a mais valem em tropa (1 = um Lanceiro): a IA soma ao decidir se recua
export const extraOf = b => { const d = defenseOf(b); return d.heavy ? DEF.tower : d; };       // que flecha é a de mais: na Balista, a da Torre
export const garrisonPower = b => { const n = extraArrows(b), d = n && extraOf(b); return n && d.rng ? n * d.dmg / d.cd / 5 : 0; };

// ---------- o que cada um fazia, para voltar depois ----------
// Só valores simples (ids, números): vai no save dentro da construção
function jobNow(u) {
  const t = u.target, id = t && !t.dead ? t.id : 0;
  if (u.state === 'gather') return { k: 'gather', id, type: u.gatherType, home: u.home, drop: u.phase === 'drop' };
  if (u.state === 'build') return { k: 'build', id, queue: u.buildQueue || null, job: u.job || null };
  if (u.state === 'attack' && u.hunting && t && t.kind === 'a') return { k: 'hunt', id };
  if (u.state === 'tame') return { k: 'tame', id };
  if (u.state === 'move' && u.goal) return { k: 'move', goal: [...u.goal] };
  return null;
}
const byId = (list, id) => id && list.find(o => o.id === id && !o.dead) || null;
function gatherAgain(u, type, home, target, drop) {   // sem alvo, updateGather procura outro igual por perto
  Object.assign(u, { state: 'gather', gatherType: type, home, target, phase: drop && u.carry ? 'drop' : 'go', dropOff: null, skip: null, job: null, buildQueue: null });
}
// O trabalho de quem já o largou (indo ao abrigo, fugindo, se defendendo) é o guardado, não o de agora
export const workOf = u => u.state === 'shelter' || u.state === 'flee' || (u.state === 'attack' && u.auto && u.type === 'villager') ? u.shBack : jobNow(u);
function backToWork(u) {
  const w = u.shBack;
  u.shBack = null;
  if (!w) return;
  if (w.k === 'gather') gatherAgain(u, w.type, w.home, byId(G.resources, w.id) || byId(G.buildings, w.id), w.drop);
  else if (w.k === 'build') {
    const todo = [w.id, ...(w.queue || [])].map(id => byId(G.buildings, id)).filter(b => b && (b.progress < 1 || b.hp < b.maxHp));
    if (todo.length) Object.assign(u, { state: 'build', target: todo[0], buildQueue: todo.length > 1 ? todo.slice(1).map(b => b.id) : null, job: w.job });
    else if (w.job && w.job.gatherType) gatherAgain(u, w.job.gatherType, w.job.home, null, false);
  } else if (w.k === 'hunt' || w.k === 'tame') {
    const a = byId(G.fauna || [], w.id);
    if (a && w.k === 'hunt') startHunt(u, a);
    else if (a && !tamedBy(a)) startTame(u, a);
  } else if (w.k === 'move') moveUnits([u], ...w.goal);
}

// ---------- ir e entrar ----------
function sendIn(u, b) {
  const back = workOf(u);
  if (u.trip) endTrip(u, true);
  ordered(u);
  Object.assign(u, { state: 'shelter', target: b, shBack: back, path: null, pathTarget: null, amove: null, explore: false, raider: false, buildQueue: null, job: null, march: 0, slot: null, goal: null, stuckCount: 0 });
}
// O abrigo com vaga mais perto (`no` = ids dos que ela já viu que não alcança)
function nearestShelter(u, no = []) {
  return sheltersOf(u.team).filter(b => !no.includes(b.id) && sameLand(u, b) && roomFor(b, u) > 0).sort((a, b) => distanceTo(u, a) - distanceTo(u, b))[0] || null;
}
// Reparte o grupo pelos abrigos: quem está mais perto escolhe primeiro. Devolve quantos foram
export function hide(units, only = null) {
  const list = only ? [only] : units.length ? sheltersOf(units[0].team) : [];
  const room = new Map(list.map(b => [b, shelterCap(b) - insideOf(b).length - G.units.filter(u => u.state === 'shelter' && u.target === b && !units.includes(u)).length]));
  const pairs = units.flatMap(u => list.filter(b => sameLand(u, b)).map(b => [distanceTo(u, b), u, b])).sort((p, q) => p[0] - q[0]);
  const gone = new Set();
  for (const [, u, b] of pairs) {
    if (gone.has(u) || room.get(b) <= 0) continue;
    gone.add(u); room.set(b, room.get(b) - 1);
    u.shNo = null;
    sendIn(u, b);
  }
  return gone.size;
}

// No máximo SEARCHES buscas de caminho por passo: o sino chama até 100 aldeões de uma vez
const SEARCHES = 4;
let searchAt = -1, searches = 0;
const maySearch = () => { if (searchAt !== G.time) { searchAt = G.time; searches = 0; } return searches++ < SEARCHES; };
export const resumeWork = u => { u.state = 'idle'; u.target = null; u.path = null; u.pathTarget = null; u.shNo = null; backToWork(u); };

export function updateShelter(u, dt) {
  let b = u.target;
  const tower = toTower(u);   // mandado a uma torre: se não der, volta ao que fazia, não corre para outro abrigo
  if (!b || !usable(b, u.team)) {   // caiu no caminho: procura outro
    b = tower ? null : nearestShelter(u, u.shNo || []);
    if (!b) { resumeWork(u); return; }
    u.target = b; u.path = null; u.pathTarget = null;
  }
  if (distanceTo(u, b) > 1.2 && (!u.path || u.pathTarget !== b) && !maySearch()) return;
  const k = reach(u, b, 1.2, dt);
  if (k === 0) return;
  if (k === -1 || insideOf(b).length >= shelterCap(b)) {
    const no = [...(u.shNo || []), b.id], other = tower ? null : nearestShelter(u, no);
    if (!other) { resumeWork(u); return; }
    u.shNo = no; u.target = other; u.path = null; u.pathTarget = null;
    return;
  }
  enter(b, u);
}
function enter(b, u) {
  Object.assign(u, { state: 'idle', target: null, dropOff: null, path: null, pathTarget: null, skip: null, tmBack: null, phase: null, resume: null, shNo: null, working: false, walking: false });
  u.dead = true;   // fora do mapa sem morrer: quem mirava nele larga
  G.units = G.units.filter(o => o !== u);
  if (G.selection.includes(u)) { G.selection = G.selection.filter(o => o !== u); refreshActions(); }
  (b.shelter ||= []).push(u);
  if (b.team === 0 && G.selection.includes(b)) refreshActions();
}

// ---------- sair ----------
// Casa livre mais perto de onde a pessoa entrou, andando a partir dali (não sai do outro lado de um muro)
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function exitFor(b, u, used) {
  const open = (x, y) => inBounds(x, y) && !G.blocked[tileIndex(x, y)];
  const q = [[Math.floor(u.x), Math.floor(u.y)]], seen = new Set([tileIndex(...q[0])]);
  if (open(...q[0])) for (let h = 0; h < q.length && h < 200; h++) {
    const [x, y] = q[h], i = tileIndex(x, y);
    if (!used.has(i)) { used.add(i); return q[h]; }
    for (const [dx, dy] of SIDES) { const j = tileIndex(x + dx, y + dy); if (open(x + dx, y + dy) && !seen.has(j)) { seen.add(j); q.push([x + dx, y + dy]); } }
  }
  return spawnTileNear(b);
}
// Solta quem passa em `who` (todos, sem filtro). Devolve quantos saíram
export function release(b, who = () => true) {
  const out = insideOf(b).filter(who);
  if (!out.length) return 0;
  b.shelter = insideOf(b).filter(u => !out.includes(u));
  const used = new Set();
  for (const u of out) {
    const [x, y] = exitFor(b, u, used);
    delete u.dead;
    Object.assign(u, { x: x + 0.5, y: y + 0.5, thinkTimer: 0.3, stuckCount: 0 });
    G.units.push(u);
  }
  for (const u of out) backToWork(u);
  if (b.team === 0 && G.selection.includes(b)) refreshActions();
  return out.length;
}

// ---------- botão Recuar ----------
const isVillager = u => u.type === 'villager';
export const bellOn = team => !!(G.bell && G.bell[team]);
export function ring(team = 0) {
  const all = G.units.filter(u => u.team === team && isVillager(u) && !u.dead && !toTower(u)), going = all.filter(u => u.state === 'shelter').length;
  const n = hide(all.filter(u => u.state !== 'shelter')) + going, left = all.length - n;
  if (!n) { toast(all.length ? 'Os abrigos estão cheios ou fora do alcance' : 'Nenhum aldeão fora dos abrigos'); return 0; }
  (G.bell ||= [false, false])[team] = true;
  sfx('bell');
  toast(left ? `Todos para dentro! ${left} sem vaga ${left > 1 ? 'continuam trabalhando' : 'continua trabalhando'}` : 'Todos para dentro!', 1);
  return n;
}
export function allClear(team = 0) {
  (G.bell ||= [false, false])[team] = false;
  let n = 0;
  for (const u of G.units.filter(u => u.team === team && isVillager(u) && u.state === 'shelter' && !toTower(u))) { resumeWork(u); n++; }
  for (const b of sheltersOf(team)) n += release(b, isVillager);
  sfx('done');
  toast('Perigo passou: de volta ao trabalho');
  return n;
}
// Ninguém mais dentro nem a caminho (você soltou um por um, ou a construção caiu): o botão volta ao normal
export function updateBell() {
  if (bellOn(0) && !G.units.some(u => u.team === 0 && isVillager(u) && u.state === 'shelter' && !toTower(u)) && !sheltersOf(0).some(b => insideOf(b).some(isVillager))) G.bell[0] = false;
}

// Botão Abrigar + toque na construção: vale para aldeões e tropa a pé
export function shelterOrder(units, b) {
  const ok = units.filter(canShelter);
  if (!ok.length) { toast(units.some(u => u.relic) ? 'Quem leva a relíquia não se abriga' : 'Montados, animais e máquinas não entram'); return 0; }
  const n = hide(ok, b), left = units.length - n;
  if (!n) toast(`${civName(b.type) || DEF[b.type].name}: sem vaga (${shelterCap(b)} lugares)`);
  else if (left) toast(`${n} ${n > 1 ? 'vão entrar' : 'vai entrar'}; ${left} ${left > 1 ? 'ficam' : 'fica'} de fora (${ok.length < units.length ? 'montados e máquinas não entram' : 'sem vaga'})`);
  return n;
}
