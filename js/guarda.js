// =====================================================================
// GUARDA: a tropa que escolta aldeões (treinada na Base).
//   s.wardOf = id do aldeão escoltado. Os Guardas ficam em volta do LUGAR DE TRABALHO dele (`placeOf`), não correm
//   atrás a cada entrega, e defendem todos os aldeões que trabalham por ali. Quando ele muda de lugar, vão junto.
//   s.wdAt = casa onde este Guarda fica. Ordem direta num Guarda encerra a escolta (`ordered` em movement.js).
// Números em WARD (config.js).
// =====================================================================
import { WARD } from './config.js';
import { G, everyone, inBounds, tileIndex } from './state.js';
import { findPath, sameLand } from './pathfinding.js';
import { followPath, moveUnits } from './movement.js';
import { nearestThreat } from './combat.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const isWarden = u => u.type === 'warden';
export const wardensOf = v => G.units.filter(s => s.wardOf === v.id && !s.dead);
export const freeWardens = team => G.units.filter(s => isWarden(s) && s.team === team && !s.dead && !s.wardOf && s.state !== 'shelter');
// Aldeão com Guarda em serviço colado: leva menos dano
export const covered = v => v.type === 'villager' && G.units.some(s => s.wardOf && s.team === v.team && !s.dead && dist(s, v) < WARD.close);
// Perto de um aldeão seu o Guarda bate mais forte e aguenta mais
export const atHome = s => G.units.some(v => v.type === 'villager' && v.team === s.team && !v.dead && dist(v, s) <= WARD.near);

// Manda 1 Guarda livre (o mais perto) para cada aldeão, começando por quem tem menos. Devolve quantos foram
export function sendWardens(villagers) {
  let n = 0;
  const free = villagers.length ? freeWardens(villagers[0].team) : [];
  for (const v of villagers.map(v => [wardensOf(v).length, v]).sort((a, b) => a[0] - b[0]).map(p => p[1])) {
    const s = free.filter(s => sameLand(s, v)).sort((a, b) => dist(a, v) - dist(b, v))[0];
    if (!s) continue;
    free.splice(free.indexOf(s), 1);
    startWard(s, v); n++;
  }
  return n;
}
function startWard(s, v) {
  Object.assign(s, { wardOf: v.id, wdAt: null, wdKey: '', wdT: 0, state: 'ward', target: null, path: null, pathTarget: null, amove: null, resume: null, post: null, goal: null, march: 0, slot: null, auto: false });
}
// Fim da escolta: volta para a Base
export function freeWarden(s) {
  Object.assign(s, { wardOf: 0, wdAt: null, wdKey: '', target: null, path: null, pathTarget: null, state: 'idle', auto: false });
  const home = G.buildings.filter(b => b.team === s.team && !b.dead && (b.type === 'keep' || b.type === 'camp'))[0];
  if (home && Math.hypot(home.x + home.size / 2 - s.x, home.y + home.size / 2 - s.y) > 7) moveUnits([s], home.x + home.size, home.y + home.size);
}
export function freeWardensOf(villagers) {
  const ids = new Set(villagers.map(v => v.id)), out = G.units.filter(s => ids.has(s.wardOf) && !s.dead);
  out.forEach(freeWarden);
  return out.length;
}

// Onde o aldeão trabalha: o meio do alvo enquanto coleta, entrega ou constrói por perto; no caminho para longe, ele mesmo
function placeOf(v) {
  const mid = t => ({ x: t.x + (t.size || 0) / 2, y: t.y + (t.size || 0) / 2, r: (t.size || 0) / 2 });
  const t = v.target && !v.target.dead && v.target.kind !== 'a' ? v.target : null;
  if (v.state === 'gather') {
    if (v.phase === 'drop' && v.wdWork) return v.wdWork;
    if (t && dist(mid(t), v) < WARD.near + 2) return v.wdWork = mid(t);
  } else if (v.state === 'build' && t && dist(mid(t), v) < WARD.near) return mid(t);
  if (v.state === 'flee' && v.wdWork) return v.wdWork;   // fugiu: os Guardas seguram o lugar para onde ele volta
  if (v.state !== 'gather') v.wdWork = null;
  return { x: v.x, y: v.y, r: 0 };
}

// Casa livre mais perto do lugar, fora da de outro Guarda e, de preferência, sem encostar no trabalho dos aldeões
function standTile(s, p) {
  const taken = new Set(G.units.filter(o => o !== s && o.wardOf && o.wdAt && !o.dead).map(o => tileIndex(...o.wdAt)));
  let best = null, bestD = 1e9;
  const R = Math.ceil(p.r + 4), cx = Math.floor(p.x), cy = Math.floor(p.y);
  for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) {
    if (!inBounds(x, y) || G.blocked[tileIndex(x, y)] || taken.has(tileIndex(x, y))) continue;
    const c = { x: x + 0.5, y: y + 0.5 };
    if (!sameLand(s, c)) continue;
    const d = Math.abs(dist(c, p) - p.r - 1.7) + dist(c, s) * 0.1;   // em volta, do lado de onde ele vem
    if (d < bestD) { bestD = d; best = [x, y]; }
  }
  return best;
}

// O aldeão morreu: assume o mais perto dali que tenha menos escolta
function nextWard(s) {
  const at = s.wdP || s;
  return G.units.filter(v => v.type === 'villager' && v.team === s.team && !v.dead && dist(v, at) <= WARD.pass && sameLand(v, s))
    .sort((a, b) => wardensOf(a).length - wardensOf(b).length || dist(a, at) - dist(b, at))[0] || null;
}

// Alguém bateu num aldeão ou num Guarda: os da escolta dali respondem, mesmo a tiro de longe
export function wardHelp(victim, foe) {
  if (victim.kind !== 'u' || (victim.type !== 'villager' && !victim.wardOf)) return;
  for (const s of G.units) {
    if (!s.wardOf || s.team !== victim.team || s.state !== 'ward' || !s.wdP || dist(victim, s.wdP) > WARD.near || dist(foe, s.wdP) > WARD.leash || !sameLand(s, foe)) continue;
    chase(s, foe);
  }
}
const chase = (s, t) => Object.assign(s, { state: 'attack', target: t, path: null, pathTarget: null, repathTimer: 0, auto: true, post: null });

// true = já cuidou do quadro; false = segue o estado normal (atacando)
export function updateWard(s, dt) {
  if (s.state === 'shelter' || s.state === 'enter') return false;
  let v = G.units.find(u => u.id === s.wardOf) || everyone().find(u => u.id === s.wardOf);   // abrigado ou a bordo: espera onde ele entrou
  if (!v || v.team !== s.team) {
    v = nextWard(s);
    if (!v) { freeWarden(s); return true; }
    startWard(s, v);
  }
  const p = s.wdP = placeOf(v);
  if (s.state === 'attack' && s.target && !s.target.dead) {
    if (dist(s, p) <= WARD.leash) return false;
    s.dropId = s.target.id; s.dropUntil = G.time + 4;   // foi longe demais: larga e volta
    s.target = null;
  }
  if (s.state !== 'ward') { s.path = null; s.pathTarget = null; s.wdT = 0; s.wdGo = true; }   // saiu da luta: o caminho antigo ia até o inimigo
  s.state = 'ward'; s.target = null; s.auto = false;
  if ((s.wdT = (s.wdT || 0) - dt) <= 0) {
    s.wdT = 0.4;
    const skip = s.dropUntil > G.time ? s.dropId : 0, at = o => nearestThreat({ x: o.x, y: o.y, type: s.type, team: s.team }, s.team, WARD.look, skip);
    const t = at(p) || (dist(v, p) < WARD.leash && dist(v, p) > 1 ? at(v) : null);
    if (t && dist(t, p) <= WARD.leash + 1) { chase(s, t); return false; }
    const key = `${Math.round(p.x)},${Math.round(p.y)}`;
    const lost = s.wdAt && G.blocked[tileIndex(...s.wdAt)];
    if ((key !== s.wdKey && (!s.wdAt || Math.hypot(s.wdAt[0] + 0.5 - p.x, s.wdAt[1] + 0.5 - p.y) > p.r + 2.6)) || !s.wdAt || lost) { s.wdKey = key; s.wdAt = standTile(s, p); s.path = null; s.wdGo = true; }
    if (s.wdAt && !s.path && Math.hypot(s.wdAt[0] + 0.5 - s.x, s.wdAt[1] + 0.5 - s.y) > (s.wdGo ? 0.4 : 1.2)) {
      s.path = findPath(s.x, s.y, { x: s.wdAt[0], y: s.wdAt[1] }, true, false, s.team);
      if (!s.path || !s.path.length) { s.path = null; s.wdT = 1.5; if (!s.wdGo) s.wdAt = null; }
    }
  }
  if (s.path && followPath(s, dt)) { s.path = null; s.wdGo = false; }
  return true;
}
