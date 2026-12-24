// =====================================================================
// TRANSPORTE (Doca, Era III): leva tropa e aldeões pela água
//   - Embarcar: selecione a tropa e toque no Transporte. Ele vai até a margem
//     mais perto dela e cada um sobe quando chega ao lado.
//   - Desembarcar: toque em terra (ou no botão): ele encosta na margem mais
//     perto dali, todos descem e andam até o ponto tocado.
//   - Quem está a bordo sai de G.units e fica em `cargo` (vai no save junto com
//     o navio). Conta na população. Se o Transporte afunda, todos morrem.
//   - Não luta. Níveis (10/20/30 lugares) em TRANSPORT, config.js.
// Campos: no navio cargo, landTo, unload; na unidade boardId, boardAt, boardUntil.
// =====================================================================
import { dropRelic } from './reliquias.js';
import { DEF, MAP_SIZE, TRANSPORT } from './config.js';
import { leaveRam } from './ariete.js';
import { G, tileIndex, inBounds, shipStats, prefs } from './state.js';
import { findPath, landAt } from './pathfinding.js';
import { waterBodies, freeWater } from './pesca.js';
import { sailTo } from './navio.js';
import { moveUnits, ordered } from './movement.js';
import { toast } from './ui.js';

export const isTransport = u => u.type === 'transport';
export const roomOf = u => DEF[u.type].siege || DEF[u.type].big ? TRANSPORT.siegeRoom : 1;
export const loadOf = t => (t.cargo || []).reduce((n, u) => n + roomOf(u), 0);
export const capOf = t => shipStats(t.team, 'transport').cap;
export const canBoard = u => !DEF[u.type].boat;
// Quem está indo para este Transporte
export const boarders = t => G.units.filter(u => u.boardId === t.id);
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const walkable = (x, y) => inBounds(x, y) && G.tile[tileIndex(x, y)] !== 1 && !G.blocked[tileIndex(x, y)];

// Casas de água (a mesma do navio) encostadas em terra livre, da melhor para a pior. cost = nota (menor é melhor);
// land = só margem desta terra (-1 = qualquer). Devolve [{ water: [x, y], shore: [x, y], c }].
export function shores(t, cost, land = -1) {
  const w = waterBodies(), label = w.label[tileIndex(Math.floor(t.x), Math.floor(t.y))], N = MAP_SIZE, out = [];
  if (label < 0) return out;
  for (const i of w.list[label].tiles) {
    if (w.dist[i] > 1) continue;
    const x = i % N, y = (i - x) / N;
    if (!freeWater(x, y)) continue;
    const side = SIDES.find(([dx, dy]) => walkable(x + dx, y + dy) && (land < 0 || landAt(x + dx, y + dy) === land));
    if (side) out.push({ water: [x, y], shore: [x + side[0], y + side[1]], c: cost(x, y) });
  }
  return out.sort((a, b) => a.c - b.c);
}

// ---------- embarcar ----------
// Manda `units` para o Transporte (até caber). Devolve quantas vão.
export function boardUnits(units, t) {
  for (const r of units) if (r.type === 'ram') leaveRam(r);   // a bordo vai vazio: os de dentro descem na praia
  let room = capOf(t) - loadOf(t) - boarders(t).filter(u => !units.includes(u)).reduce((n, u) => n + roomOf(u), 0);
  const go = [], mine = t.team === 0;
  for (const u of units) if (canBoard(u) && u.team === t.team && roomOf(u) <= room) { go.push(u); room -= roomOf(u); }
  if (!go.length) { if (mine) toast('Transporte cheio'); return 0; }
  // Ponto de encontro: margem perto da tropa (e, no empate, do navio) aonde ela chega a pé
  const lead = go[0], land = landAt(lead.x, lead.y), cx = go.reduce((s, u) => s + u.x, 0) / go.length, cy = go.reduce((s, u) => s + u.y, 0) / go.length;
  const list = shores(t, (x, y) => Math.hypot(x - cx, y - cy) + 0.3 * Math.hypot(x - t.x, y - t.y), land);
  let meet = null;
  for (let k = 0, tries = 0; k < list.length && tries < 8; k += tries < 3 ? 1 : 12, tries++)
    if (findPath(lead.x, lead.y, { x: list[k].shore[0], y: list[k].shore[1] }, true, false, t.team)) { meet = list[k]; break; }
  if (!meet || !sailTo(t, ...meet.water)) { if (mine) toast('O Transporte não consegue encostar perto dessa tropa'); return 0; }
  t.landTo = null; t.unload = false;
  moveUnits(go, ...meet.shore, mine ? prefs.formation : 'rect');
  for (const u of go) { u.boardId = t.id; u.boardAt = meet.shore; u.boardUntil = G.time + TRANSPORT.wait + Math.hypot(u.x - meet.shore[0], u.y - meet.shore[1]) / (DEF[u.type].spd || 1); u.boardTry = 0; }
  if (mine && go.length < units.filter(canBoard).length) toast(`Transporte: só cabem ${capOf(t)} lugares${units.some(u => roomOf(u) > 1) ? ` (cerco e elefante ocupam ${TRANSPORT.siegeRoom})` : ''}; o resto ficou`);
  return go.length;
}
function board(t, u) {
  ordered(u);
  Object.assign(u, { state: 'idle', target: null, dropOff: null, path: null, job: null, amove: null, buildQueue: null, resume: null, goal: null, march: 0, slot: null, boardAt: null, phase: null, explore: false });
  u.dead = true;   // fora do mapa: quem mirava nela larga (some ao desembarcar)
  G.units = G.units.filter(o => o !== u);
  G.selection = G.selection.filter(o => o !== u);
  (t.cargo ||= []).push(u);
}

// ---------- desembarcar ----------
// A 1ª margem da lista com espaço atrás dela (ROOMY casas ligadas a pé): uma nesga de areia fechada pela mata prenderia o grupo
const ROOMY = 60;
function openShore(list) {
  const seen = new Set();
  let best = null, most = 0, tries = 0;
  for (const s of list) {
    if (seen.has(s.shore[1] * MAP_SIZE + s.shore[0])) continue;   // mesmo canto já medido
    const q = [s.shore];
    seen.add(s.shore[1] * MAP_SIZE + s.shore[0]);
    for (let h = 0; h < q.length && q.length < ROOMY; h++) for (const [dx, dy] of SIDES) {
      const x = q[h][0] + dx, y = q[h][1] + dy, j = y * MAP_SIZE + x;
      if (walkable(x, y) && !seen.has(j)) { seen.add(j); q.push([x, y]); }
    }
    if (q.length >= ROOMY) return s;
    if (q.length > most) { most = q.length; best = s; }
    if (++tries >= 40) break;
  }
  return best;
}
// Encosta na margem mais perto de (x, y), na mesma terra se der, e todos descem e andam até lá
export function landAtPoint(t, x, y) {
  if (!loadOf(t)) return false;
  const near = (a, b) => Math.hypot(a - x, b - y), land = landAt(x, y);
  const list = land >= 0 ? shores(t, near, land) : [];
  const spot = openShore(list) || openShore(shores(t, near));
  if (!spot || !sailTo(t, ...spot.water)) { if (t.team === 0) toast('O Transporte não consegue encostar ali'); return false; }
  for (const u of boarders(t)) u.boardId = 0;
  t.unload = true; t.landTo = [x, y]; t.shore = spot.shore;
  return true;
}
// Casa livre em terra para o próximo a descer: a mais perto da margem onde o navio encostou, sem ninguém em cima
function landingTile(t) {
  const [sx, sy] = t.shore, land = landAt(sx, sy), seen = new Set([sy * MAP_SIZE + sx]), q = [[sx, sy]];
  for (let h = 0; h < q.length && h < 90; h++) {
    const [x, y] = q[h];
    if (walkable(x, y) && !G.units.some(u => !DEF[u.type].boat && Math.abs(u.x - x - 0.5) < 0.5 && Math.abs(u.y - y - 0.5) < 0.5)) return [x, y];
    for (const [dx, dy] of SIDES) {
      const j = (y + dy) * MAP_SIZE + x + dx;
      if (!seen.has(j) && walkable(x + dx, y + dy) && landAt(x + dx, y + dy) === land) { seen.add(j); q.push([x + dx, y + dy]); }
    }
  }
  return null;
}
function disembark(t) {
  const u = t.cargo[0], spot = landingTile(t);
  if (!spot) return false;
  t.cargo.shift();
  delete u.dead;
  u.x = spot[0] + 0.5; u.y = spot[1] + 0.5; u.boardId = 0; u.state = 'idle'; u.landedFrom = t.id; u.thinkTimer = 0.3;
  G.units.push(u);
  return true;
}

// ---------- a cada quadro (navio.js chama depois de andar) ----------
export function updateTransport(t, dt) {
  if (t.state === 'move') return;
  t.cargoT = (t.cargoT || 0) - dt;
  if (t.cargoT > 0) return;
  t.cargoT = TRANSPORT.every;
  if (t.unload) {
    if (loadOf(t)) { disembark(t); if (loadOf(t)) return; }
    // Desceu o último: o grupo anda até o ponto pedido (quem já luta continua)
    const out = G.units.filter(u => u.landedFrom === t.id);
    if (t.landTo && t.team === 0) {
      const free = out.filter(u => u.state === 'idle');
      if (free.length && landAt(...t.landTo) === landAt(...t.shore) && Math.hypot(t.landTo[0] - t.shore[0], t.landTo[1] - t.shore[1]) > 2.5) moveUnits(free, ...t.landTo, prefs.formation);
    }
    for (const u of out) delete u.landedFrom;
    t.unload = false; t.landTo = null;
    return;
  }
  for (const u of boarders(t)) {
    if (u.state !== 'move' && u.state !== 'idle') { u.boardId = 0; continue; }   // recebeu outra ordem ou entrou em luta
    if (Math.hypot(u.x - t.x, u.y - t.y) <= TRANSPORT.reach) {
      if (loadOf(t) + roomOf(u) <= capOf(t)) board(t, u); else u.boardId = 0;
      return;   // um por vez
    }
    if (G.time > u.boardUntil) { u.boardId = 0; continue; }
    if (u.state === 'idle' && u.boardAt && G.time >= (u.boardTry || 0)) {   // a praia estava cheia: chega mais perto agora
      const { boardAt, boardUntil } = u;
      moveUnits([u], ...boardAt); Object.assign(u, { boardId: t.id, boardAt, boardUntil, boardTry: G.time + 1.5 });
    }
  }
}
// Afundou (entities.js, kill): quem está a bordo morre junto
export function sunk(t) {
  const n = (t.cargo || []).length;
  for (const u of t.cargo || []) dropRelic({ ...u, x: t.x, y: t.y });   // vai parar na margem mais perto
  t.cargo = [];
  if (n && t.team === 0) toast(`Transporte afundou com ${n} a bordo!`, 2);
}
