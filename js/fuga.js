// =====================================================================
// FUGA: aldeão que apanha de tropa corre na direção do abrigo mais perto
// (não entra: isso é o Recuar) junto com os colegas bem ao lado, e volta
// sozinho ao que fazia quando o perigo passa. De Explorador e de aldeão
// inimigo ele se defende. Vale para os dois lados. Bicho não conta: caçar
// é levar mordida. Números em FLEE (config.js).
// REVOLUÇÃO (pesquisa da Base, números em REVOLT): o aldeão luta melhor perto
// das suas construções e ganha o botão Defender, que troca a fuga pela luta.
// =====================================================================
import { FLEE, MAP_SIZE, REVOLT } from './config.js';
import { G, tileIndex, inBounds, aiTeam, cityOn } from './state.js';
import { distanceTo, findPath, sameLand } from './pathfinding.js';
import { followPath, ordered } from './movement.js';
import { isFighter, engage, nearestThreat, teamSees } from './combat.js';
import { unseen } from './feras.js';
import { covered } from './guarda.js';
import { sheltersOf, workOf, resumeWork } from './abrigo.js';

const WORK = ['idle', 'gather', 'build', 'tame'];
const fightsAlone = u => u.state === 'attack' && u.auto;   // se defendendo por conta própria
const weak = s => s.type === 'scout' || s.type === 'villager';
// Lutando pelo botão Defender: não foge até acabar
export const defending = u => !!u.milit && fightsAlone(u);
// Ordem sua vale mais: andando ou atacando porque você mandou, ou logo depois de uma ordem (`brave`), ele não foge
const free = v => !v.dead && !defending(v) && !v.boardId && !(v.brave > G.time) && (WORK.includes(v.state) || fightsAlone(v) || (v.state === 'attack' && v.hunting) || (aiTeam(v.team) && (v.state === 'move' || v.state === 'attack')));
// Decisão de fugir num lugar só: vale para quem apanhou e para os colegas ao lado
// (com um Guarda colado e pelo menos meia vida, confia nele e segue trabalhando)
export const shouldFlee = (v, source) => !weak(source) && free(v) && !(covered(v) && v.hp >= v.maxHp / 2);

export const obey = units => { for (const u of units) if (u.type === 'villager') u.brave = G.time + FLEE.brave; };

// ---------- Revolução ----------
// Aldeão com a pesquisa e perto de uma construção pronta do time: é quando o bônus vale
export const militia = v => v.type === 'villager' && cityOn(v.team, 'revolt') && G.buildings.some(b => b.team === v.team && b.progress >= 1 && !b.wall && !b.gate && distanceTo(v, b) <= REVOLT.near);

// Botão Defender: cada um vai no inimigo mais perto que o time vê. Devolve quantos foram
export function defend(units) {
  let n = 0;
  for (const v of units) {
    if (v.type !== 'villager' || v.dead || defending(v)) continue;
    const foe = nearestThreat(v, v.team, REVOLT.look);
    if (!foe) continue;
    const back = workOf(v);
    ordered(v);
    Object.assign(v, { shBack: back, milit: true, flAt: undefined, path: null, pathTarget: null, post: { x: v.x, y: v.y }, buildQueue: null, job: null, amove: null, march: 0, slot: null, goal: null });
    engage(v, foe);
    n++;
  }
  return n;
}
// Fim de uma luta do Defender (chamado por endFight): caiu o alvo e há outro perto, segue; senão volta ao trabalho
export function defendOn(v, last) {
  const foe = last && last.dead ? nearestThreat(v, v.team, REVOLT.look) : null;
  if (foe) { engage(v, foe); return; }
  standDown([v]);
}
export function standDown(units) {
  for (const v of units) if (v.milit) { v.milit = false; v.auto = false; v.post = null; resumeWork(v); }
}

// Chamado por damage() quando um aldeão apanha de uma unidade inimiga
export function villagerHurt(v, source) {
  if (v.state === 'flee') { v.flAt = G.time; return; }
  if (weak(source)) {
    if (!free(v) || v.state === 'attack') return;
    v.shBack = workOf(v);
    Object.assign(v, { milit: false, hunting: false, post: { x: v.x, y: v.y }, resume: null, buildQueue: null, job: null });
    engage(v, source);
    return;
  }
  for (const o of G.units) if (o.team === v.team && o.type === 'villager' && (o === v || Math.hypot(o.x - v.x, o.y - v.y) <= FLEE.mates) && shouldFlee(o, source)) flee(o, source);
}
function flee(v, source) {
  v.shBack = workOf(v);
  Object.assign(v, { state: 'flee', milit: false, target: null, path: null, pathTarget: null, hunting: false, auto: false, post: null, resume: null, buildQueue: null, job: null, amove: null, march: 0, slot: null, goal: null, flAt: G.time, flT: FLEE.every });
  plan(v, source);
}

// Inimigo de luta mais perto de (x, y) que o time vê agora
function dangerAt(v, x, y, radius) {
  let best = null, bestD = radius;
  for (const o of G.units) {
    if (o.team === v.team || !isFighter(o) || o.type === 'scout' || o.dead) continue;
    const d = Math.hypot(o.x - x, o.y - y);
    if (d < bestD && !unseen(o, v.team) && teamSees(v.team, o.x, o.y)) { bestD = d; best = o; }
  }
  return best;
}
// Onde ele trabalhava: serve para não voltar com o inimigo parado lá
export function workSpot(u) {
  const w = u.shBack;
  if (!w) return null;
  const t = w.id && (G.resources.find(o => o.id === w.id) || G.buildings.find(o => o.id === w.id));
  return t ? { x: t.x + (t.size || 1) / 2, y: t.y + (t.size || 1) / 2 } : w.home || null;
}

// Para onde correr: o abrigo mais perto que não fique atrás do inimigo; já ao lado dele, dá a volta; sem nenhum, corre para o lado contrário
function plan(v, foe) {
  const fx = foe.x - v.x, fy = foe.y - v.y, fd = Math.hypot(fx, fy) || 0.01;
  const past = b => { const bx = b.x + b.size / 2 - v.x, by = b.y + b.size / 2 - v.y, bd = Math.hypot(bx, by) || 0.01; return fd < bd && (fx * bx + fy * by) / (fd * bd) > 0.7; };
  const home = sheltersOf(v.team).filter(b => sameLand(v, b)).sort((a, b) => distanceTo(v, a) - distanceTo(v, b)).find(b => distanceTo(v, b) <= FLEE.beside || !past(b));
  v.path = null;
  if (home && distanceTo(v, home) > FLEE.beside) v.path = findPath(v.x, v.y, home, false, false, v.team);
  else if (home) {
    const spot = around(home, foe);
    if (spot) v.path = findPath(v.x, v.y, spot, true, false, v.team);
  }
  if (!v.path) {
    const at = (p, d) => Math.max(1, Math.min(MAP_SIZE - 2, Math.floor(p - d / fd * FLEE.run)));
    v.path = findPath(v.x, v.y, { x: at(v.x, fx), y: at(v.y, fy) }, true, true, v.team);
  }
}
// A casa livre em volta do abrigo mais longe do inimigo
function around(b, foe) {
  let best = null, bestD = -1;
  for (let x = b.x - 2; x <= b.x + b.size + 1; x++) for (let y = b.y - 2; y <= b.y + b.size + 1; y++) {
    if ((x > b.x - 2 && x < b.x + b.size + 1 && y > b.y - 2 && y < b.y + b.size + 1) || !inBounds(x, y) || G.blocked[tileIndex(x, y)]) continue;
    const d = Math.hypot(x + 0.5 - foe.x, y + 0.5 - foe.y);
    if (d > bestD) { bestD = d; best = { x, y }; }
  }
  return best;
}

export function updateFlee(v, dt) {
  if (v.path && v.path.length) followPath(v, dt);
  v.flT -= dt;
  if (v.flT > 0) return;
  v.flT = FLEE.every;
  const foe = dangerAt(v, v.x, v.y, FLEE.near), work = workSpot(v);
  if (foe || (work && dangerAt(v, work.x, work.y, FLEE.work))) v.flAt = G.time;
  if (foe && !(v.path && v.path.length) && Math.hypot(foe.x - v.x, foe.y - v.y) < FLEE.close) plan(v, foe);
  if (G.time - v.flAt >= FLEE.calm) { v.flAt = undefined; resumeWork(v); }
}
