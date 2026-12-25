// =====================================================================
// CAMINHOS DE TERRA
// Onde aldeões ficam trabalhando muito tempo nasce um caminho até a Base
// (passando pelo Depósito, se houver um junto do ponto). Poucos por time;
// sem ninguém no ponto, a grama volta. Só desenho: não muda o jogo.
// G.trails = { clock, hot: pontos ainda sem caminho, paths } (vai no save).
// G.trailDirty = retângulos que o chão (render/ground.js) precisa repintar.
// =====================================================================
import { BUILDINGS } from './config.js';
import { G } from './state.js';
import { findPath } from './pathfinding.js';
import { tileVisible } from './fog.js';

export const TRAIL = {
  wait: 90,                                      // s com aldeão no ponto até nascer
  max: { tree: 2, gold: 1, stone: 1, inf: 2 },   // por time (inf = fazendas e poços sem fim)
  near: 8,                                       // casas: mesmo ponto
  close: 7,                                      // ponto colado na Base não precisa de caminho
  depot: 10,                                     // Depósito até aqui do ponto entra no trajeto
  grow: 10, idle: 180, fade: 15,                 // s por nível ao surgir; s sem ninguém até sumir; s por nível sumindo
  levels: 4,
};

const center = o => ({ x: o.x + (o.size || 1) / 2, y: o.y + (o.size || 1) / 2 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function category(t) {
  if (!t) return null;
  if (t.kind === 'r') return t.type === 'tree' || t.type === 'gold' || t.type === 'stone' ? t.type : null;
  if (t.type === 'farm' || BUILDINGS[t.type]?.deep) return 'inf';
  return null;
}

const nearest = (team, spot, ok) => {
  let best = null, bd = 1e9;
  for (const b of G.buildings) {
    if (b.team !== team || b.dead || b.progress < 1 || !ok(BUILDINGS[b.type])) continue;
    const d = dist(center(b), spot);
    if (d < bd) { bd = d; best = b; }
  }
  return best;
};

// Trajeto do aldeão: do ponto ao Depósito (se houver) e dali à Base
function route(u, spot) {
  const base = nearest(u.team, spot, d => d.base);
  if (!base || dist(center(base), spot) < TRAIL.close) return null;
  const depot = nearest(u.team, spot, d => d.drop && !d.base);
  const via = depot && dist(center(depot), spot) <= TRAIL.depot && dist(center(depot), spot) < dist(center(base), spot) ? [depot, base] : [base];
  let at = [Math.floor(u.x), Math.floor(u.y)];
  const tiles = [at];
  for (const goal of via) {
    const p = findPath(at[0], at[1], goal, false, false, u.team);
    if (!p) return null;
    tiles.push(...p);
    at = tiles[tiles.length - 1];
  }
  return tiles.length < 5 ? null : smooth(tiles);
}

// Escada de casas -> curva suave
function smooth(tiles) {
  let p = tiles.filter((_, i) => i % 2 === 0 || i === tiles.length - 1).map(([x, y]) => [x + 0.5, y + 0.5]);
  for (let k = 0; k < 2; k++) {
    const q = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, ay] = p[i], [bx, by] = p[i + 1];
      q.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
    }
    q.push(p[p.length - 1]);
    p = q;
  }
  return p.map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]);
}

export function updateTrails(dt) {
  const T = G.trails ||= { clock: 0, hot: [], paths: [] };
  if ((T.clock += dt) < 1) return;
  const step = T.clock;
  T.clock = 0;

  // Quem está em cada ponto agora
  const seenNow = new Set();
  for (const u of G.units) {
    if (u.dead || u.type !== 'villager' || u.state !== 'gather' || (u.phase !== 'work' && !u.carry)) continue;
    const cat = category(u.target);
    if (!cat) continue;
    const spot = center(u.target);
    const same = o => o.team === u.team && o.cat === cat && dist(o, spot) <= TRAIL.near;
    const path = T.paths.find(same);
    if (path) { path.idle = 0; continue; }
    let h = T.hot.find(same);
    if (!h) T.hot.push(h = { team: u.team, cat, x: spot.x, y: spot.y, t: 0, away: 0 });
    h.away = 0;
    if (!seenNow.has(h)) { seenNow.add(h); h.t += step; }
    if (h.t < TRAIL.wait || u.phase !== 'work') continue;
    if (T.paths.filter(p => p.team === h.team && p.cat === cat && p.lvl > 0).length >= TRAIL.max[cat]) continue;
    const pts = route(u, spot);
    if (!pts) { h.t = 0; continue; }
    T.paths.push({ team: h.team, cat, x: h.x, y: h.y, pts, age: 0, idle: 0, lvl: 0, seen: new Array(pts.length - 1).fill(0) });
    T.hot.splice(T.hot.indexOf(h), 1);
  }
  T.hot = T.hot.filter(h => seenNow.has(h) || (h.away += step) < 60);

  // Cresce, some e revela (o do outro time só muda onde você está vendo)
  const mine = G.fog?.team || 0;
  for (const p of T.paths) {
    p.age += step;
    p.idle += step;
    const want = p.idle > TRAIL.idle ? Math.max(0, TRAIL.levels - Math.ceil((p.idle - TRAIL.idle) / TRAIL.fade))
      : Math.min(TRAIL.levels, 1 + Math.floor(p.age / TRAIL.grow));
    // voltou a ter gente: sobe um nível por vez
    p.lvl = want > p.lvl ? p.lvl + 1 : want;
    let box = null;
    for (let i = 0; i < p.seen.length; i++) {
      if (p.seen[i] === p.lvl) continue;
      const [ax, ay] = p.pts[i], [bx, by] = p.pts[i + 1];
      if (p.team !== mine && !tileVisible((ax + bx) / 2, (ay + by) / 2)) continue;
      p.seen[i] = p.lvl;
      box ||= [ax, ay, ax, ay];
      box[0] = Math.min(box[0], ax, bx); box[1] = Math.min(box[1], ay, by);
      box[2] = Math.max(box[2], ax, bx); box[3] = Math.max(box[3], ay, by);
    }
    if (box) (G.trailDirty ||= []).push(box);
  }
  T.paths = T.paths.filter(p => p.lvl > 0 || p.idle <= TRAIL.idle || p.seen.some(v => v));
}
