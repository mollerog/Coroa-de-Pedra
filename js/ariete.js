// =====================================================================
// ARÍETE: encosta e arromba prédio, não luta com tropa. Até RAM.cap
// soldados a pé entram nele (selecione a tropa e toque no aríete): lá
// dentro ninguém os acerta, ele anda mais rápido e bate mais forte. Quem
// está dentro fica em `cargo`, fora de G.units (`everyone()` em state.js
// conta na população e no save), e sai VIVO se ele cair.
// =====================================================================
import { DEF, RAM } from './config.js';
import { G, tileIndex, inBounds } from './state.js';
import { followPath, ordered } from './movement.js';
import { findPath } from './pathfinding.js';
import { isFighter } from './combat.js';
import { canShelter } from './abrigo.js';
import { toast, refreshActions } from './ui.js';

export const isRam = u => u.type === 'ram';
export const crewOf = r => r.cargo || [];
export const canRide = u => u.kind === 'u' && isFighter(u) && u.type !== 'scout' && canShelter(u);
const comingTo = (r, except) => G.units.filter(u => u.state === 'ride' && u.target === r && !except.includes(u)).length;
export const ramRoom = (r, except = []) => RAM.cap - crewOf(r).length - comingTo(r, except);

// Manda `units` para dentro do aríete, os mais perto primeiro. Devolve quantos vão
export function rideOrder(units, r) {
  const ok = units.filter(u => canRide(u) && u.team === r.team).sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y));
  const go = ok.slice(0, Math.max(0, ramRoom(r, ok)));
  for (const u of go) {
    ordered(u);
    Object.assign(u, { state: 'ride', target: r, path: null, repathTimer: 0, amove: null, raider: false, march: 0, slot: null, goal: null });
  }
  if (r.team === 0) {
    if (!go.length) toast(ok.length ? `Aríete cheio (${RAM.cap} lugares)` : 'Só soldado a pé entra no aríete');
    else if (go.length < units.length) toast(`${go.length} ${go.length > 1 ? 'vão entrar' : 'vai entrar'} no aríete (${RAM.cap} lugares, só a pé); o resto fica`);
  }
  return go.length;
}

export function updateRide(u, dt) {
  const r = u.target;
  const open = r && !r.dead && r.team === u.team && crewOf(r).length < RAM.cap;
  if (open && Math.hypot(r.x - u.x, r.y - u.y) > RAM.reach) {   // ele pode estar andando: refaz o caminho a cada 1 s
    u.repathTimer = (u.repathTimer || 0) - dt;
    if (!u.path || u.repathTimer <= 0) {
      u.repathTimer = 1;
      u.path = findPath(u.x, u.y, { x: Math.floor(r.x), y: Math.floor(r.y), size: 1 }, false, false, u.team);
    }
    if (u.path && u.path.length) { followPath(u, dt); return; }
  }
  const near = open && Math.hypot(r.x - u.x, r.y - u.y) <= RAM.near;   // casa colada na dele
  Object.assign(u, { state: 'idle', target: null, path: null });
  if (!near) return;   // cheio, caiu ou sem caminho
  u.dead = true;   // fora do mapa sem morrer: quem mirava nele larga
  u.walking = false;
  G.units = G.units.filter(o => o !== u);
  G.selection = G.selection.filter(o => o !== u);
  (r.cargo ||= []).push(u);
  if (r.team === 0) refreshActions();
}

// Todos descem em volta dele: por ordem, quando ele cai, muda de lado ou embarca num Transporte
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export function leaveRam(r) {
  const out = crewOf(r);
  if (!out.length) return 0;
  const x0 = Math.floor(r.x), y0 = Math.floor(r.y), q = [[x0, y0]], seen = new Set([tileIndex(x0, y0)]);
  for (let h = 0; h < q.length && q.length <= out.length; h++) for (const [dx, dy] of SIDES) {   // casas livres ligadas à dele (não atravessa muro)
    const x = q[h][0] + dx, y = q[h][1] + dy;
    if (!inBounds(x, y) || G.blocked[tileIndex(x, y)] || seen.has(tileIndex(x, y))) continue;
    seen.add(tileIndex(x, y)); q.push([x, y]);
  }
  r.cargo = [];
  out.forEach((u, i) => {
    const [x, y] = q[(i + 1) % q.length];
    delete u.dead;
    Object.assign(u, { x: x + 0.5, y: y + 0.5, thinkTimer: 0.3, stuckCount: 0 });
    G.units.push(u);
  });
  if (r.team === 0) refreshActions();
  return out.length;
}

// Bônus de quem empurra por dentro
export const ramSpeed = u => crewOf(u).length * RAM.spd;
export const ramPower = u => crewOf(u).length * RAM.dmg;
// Flecha, virote de tropa e bala quase não furam o telhado (a Balista fura)
export const ramShield = (target, dmg) => target && target.type === 'ram' ? Math.min(dmg, RAM.arrow) : dmg;
