// =====================================================================
// PESCA: cardumes na água grande e Barco de pesca
//   - Água grande: mar (ligada à borda do mapa, >= FISH.minSea casas) ou lago/rio
//     fechado (>= FISH.minLake). Só nela nascem cardumes e só nela dá para
//     construir Doca.
//   - Cardume: recurso `fish` (350 de comida), finito. Quando falta cardume
//     na água, outro nasce depois de um tempo sorteado, em OUTRO lugar.
//   - Barco: só anda na água (busca de caminho própria), pesca ao lado do
//     cardume e entrega a comida na Doca. A IA também pesca (ia-naval.js).
// Nada disso vai no save além das entidades: a água grande é recalculada
// do chão (G.tile) e a hora do próximo cardume é sorteada de novo.
// =====================================================================
import { FISH, MAP_SIZE, UNITS } from './config.js';
import { G, cityOn, fishCarry, fishTech, tileIndex, inBounds } from './state.js';
import { deliver } from './stats.js';
import { addResource, removeResource } from './entities.js';
import { toast } from './ui.js';
import { redrawMinimapBase, redrawMinimapTiles } from './render/minimap.js';

// ---------- água grande ----------
let cache = null;
export function waterBodies() {
  if (cache && cache.tile === G.tile && cache.n === MAP_SIZE) return cache;
  const N = MAP_SIZE, total = N * N, tile = G.tile;
  const label = new Int16Array(total).fill(-1), list = [], stack = [];
  for (let s = 0; s < total; s++) {
    if (tile[s] !== 1 || label[s] !== -1) continue;
    const id = list.length, body = { id, size: 0, sea: false, ok: false, tiles: [] };
    list.push(body); label[s] = id; stack.push(s);
    while (stack.length) {
      const i = stack.pop(), x = i % N, y = (i - x) / N;
      body.size++; body.tiles.push(i);
      if (x === 0 || y === 0 || x === N - 1 || y === N - 1) body.sea = true;
      if (x > 0 && tile[i - 1] === 1 && label[i - 1] === -1) { label[i - 1] = id; stack.push(i - 1); }
      if (x < N - 1 && tile[i + 1] === 1 && label[i + 1] === -1) { label[i + 1] = id; stack.push(i + 1); }
      if (y > 0 && tile[i - N] === 1 && label[i - N] === -1) { label[i - N] = id; stack.push(i - N); }
      if (y < N - 1 && tile[i + N] === 1 && label[i + N] === -1) { label[i + N] = id; stack.push(i + N); }
    }
    body.ok = body.size >= (body.sea ? FISH.minSea : FISH.minLake);
  }
  // distância (em casas) até a terra mais perto, só dentro da água
  const dist = new Uint8Array(total).fill(255), q = [];
  for (let i = 0; i < total; i++) if (tile[i] !== 1) { dist[i] = 0; q.push(i); }
  for (let h = 0; h < q.length; h++) {
    const i = q[h], x = i % N, d = dist[i];
    if (d >= 12) continue;
    const nb = [x > 0 ? i - 1 : -1, x < N - 1 ? i + 1 : -1, i >= N ? i - N : -1, i < total - N ? i + N : -1];
    for (const j of nb) if (j >= 0 && dist[j] === 255) { dist[j] = d + 1; q.push(j); }
  }
  cache = { tile, n: N, label, list, dist };
  return cache;
}
const okBody = (w, i) => { const l = w.label[i]; return l >= 0 && w.list[l].ok; };

// ---------- cardumes ----------
const fishAt = (x, y) => { const o = inBounds(x, y) ? G.objectAt[tileIndex(x, y)] : null; return !!o && o.kind === 'r' && o.type === 'fish'; };
export const freeWater = (x, y) => inBounds(x, y) && G.tile[tileIndex(x, y)] === 1 && !G.objectAt[tileIndex(x, y)];

// Casa boa para um cardume: água grande, a shoreMin–shoreMax da terra, com 2+ vizinhas livres e sem outro cardume a 2 casas
function fishSpot(w, x, y) {
  if (!freeWater(x, y)) return false;
  const i = tileIndex(x, y), d = w.dist[i];
  if (!okBody(w, i) || d < FISH.shoreMin || d > FISH.shoreMax) return false;
  let open = 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (freeWater(x + dx, y + dy)) open++;
  if (open < 2) return false;
  for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) if (fishAt(x + k, y + j)) return false;
  return true;
}
const targetOf = body => Math.min(Math.ceil(body.size / FISH.perFish), Math.ceil(FISH.capPer48 * MAP_SIZE / 48));
export const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fishIn = (w, body) => G.resources.reduce((n, r) => n + (r.type === 'fish' && w.label[tileIndex(r.x, r.y)] === body.id ? 1 : 0), 0);

// Começo da partida: no Justo, cardumes em pares espelhados (giro de meia volta), como o resto dos recursos; no Livre, soltos
export function initFish() {
  G.fishOn = true; G.fishT = null;
  const w = waterBodies(), N = MAP_SIZE;
  for (const body of w.list) {
    if (!body.ok) continue;
    const want = targetOf(body);
    let have = 0;
    for (const i of shuffle(body.tiles.slice())) {
      if (have >= want) break;
      const x = i % N, y = (i - x) / N;
      if (!fishSpot(w, x, y)) continue;
      addResource('fish', x, y); have++;
      if (G.map && !G.map.fair) continue;
      const mx = N - 1 - x, my = N - 1 - y;
      if ((mx !== x || my !== y) && have < want && fishSpot(w, mx, my)) { addResource('fish', mx, my); have++; }
    }
  }
  redrawMinimapBase();
}

// A cada 2 s: falta cardume em alguma água grande? Sorteia a hora (regrow) e põe um em outro ponto
let acc = 0;
export function updateFish(dt) {
  if (!G.fishOn || G.showcase || G.tutorial) return;
  acc += dt;
  if (acc < 2) return;
  acc = 0;
  const w = waterBodies();
  const lacking = w.list.filter(b => b.ok && fishIn(w, b) < targetOf(b));
  if (!lacking.length) { G.fishT = null; return; }
  const [a, c] = fishTech('nursery') ? FISH.regrowNursery : FISH.regrow;
  if (G.fishT == null) { G.fishT = G.time + a + Math.random() * (c - a); return; }
  if (G.time < G.fishT) return;
  G.fishT = null;
  const body = lacking[Math.floor(Math.random() * lacking.length)], N = MAP_SIZE;
  for (let t = 0; t < 60; t++) {
    const i = body.tiles[Math.floor(Math.random() * body.tiles.length)], x = i % N, y = (i - x) / N;
    if (fishSpot(w, x, y)) { const r = addResource('fish', x, y); if (fishTech('trawl')) r.amount = FISH.bigAmount; redrawMinimapTiles(r); return; }
  }
}

// ---------- Doca ----------
// Casas de água livres e de água grande a até `reach` casas do lote (anel em volta)
function ringWater(x, y, size, reach) {
  const w = waterBodies(), out = [];
  for (let j = y - reach; j < y + size + reach; j++) for (let i = x - reach; i < x + size + reach; i++) {
    if (i >= x && i < x + size && j >= y && j < y + size) continue;
    if (freeWater(i, j) && okBody(w, tileIndex(i, j))) out.push([i, j]);
  }
  return out;
}
// Os 4 lados do lote (0 = +x, 1 = +y, 2 = -x, 3 = -y): a casa k da beirada e o rumo para fora
const EDGES = [(x, y, s, k) => [x + s, y + k, 1, 0], (x, y, s, k) => [x + k, y + s, 0, 1], (x, y, s, k) => [x - 1, y + k, -1, 0], (x, y, s, k) => [x + k, y - 1, 0, -1]];
const wet = (x, y) => inBounds(x, y) && G.tile[tileIndex(x, y)] === 1;
// O píer sai do meio do lado: ali precisa de 2 casas de água para a frente, e 2 das 3 da beirada molhadas
function openFront(x, y, size, side) {
  const at = k => EDGES[side](x, y, size, k), mid = Math.floor(size / 2), [mx, my, dx, dy] = at(mid);
  let edge = 0;
  for (let k = 0; k < size; k++) { const [i, j] = at(k); if (wet(i, j)) edge++; }
  return edge >= size - 1 && wet(mx, my) && wet(mx + dx, my + dy);
}
export function dockProblem(x, y, size) {
  const w = waterBodies(), big = side => { const [i, j] = EDGES[side](x, y, size, Math.floor(size / 2)); return openFront(x, y, size, side) && okBody(w, tileIndex(i, j)); };
  if (![0, 1, 2, 3].some(big) || ringWater(x, y, size, 2).length < 3) return 'a Doca precisa de água grande (mar, ou lago de 60+ casas) na frente de um lado inteiro, não só num canto';
  return '';
}
// Onde nasce o barco: a casa de água livre mais perto do lote, sem outro barco
export function launchTile(b) {
  const boats = G.units.filter(u => UNITS[u.type].boat);
  const cx = b.x + b.size / 2, cy = b.y + b.size / 2;
  const spots = ringWater(b.x, b.y, b.size, 3).filter(([i, j]) => !boats.some(u => Math.floor(u.x) === i && Math.floor(u.y) === j));
  spots.sort((p, q) => Math.hypot(p[0] + 0.5 - cx, p[1] + 0.5 - cy) - Math.hypot(q[0] + 0.5 - cx, q[1] + 0.5 - cy));
  return spots[0] || null;
}

// Lado da Doca virado para a água (0 = +x, 1 = +y, 2 = -x, 3 = -y), só desenho
export function dockSide(b) {
  const n = [0, 0, 0, 0];
  for (let side = 0; side < 4; side++) {
    for (let k = 0; k < b.size; k++) if (wet(...EDGES[side](b.x, b.y, b.size, k).slice(0, 2))) n[side]++;
    if (openFront(b.x, b.y, b.size, side)) n[side] += b.size + 1;   // o píer prefere o lado com água na frente
  }
  let best = 1, v = -1;
  for (const k of [1, 0, 2, 3]) if (n[k] > v) { v = n[k]; best = k; }
  return v > 0 ? best : 1;
}

// ---------- caminho na água (busca em largura, 8 vizinhos sem cortar quina) ----------
let seen = new Uint32Array(0), from = new Int32Array(0), queue = new Int32Array(0), gen = 0;
const passable = i => G.tile[i] === 1 && !G.objectAt[i];
export function waterPath(sx, sy, isGoal) {
  const N = MAP_SIZE, total = N * N;
  if (seen.length !== total) { seen = new Uint32Array(total); from = new Int32Array(total); queue = new Int32Array(total); gen = 0; }
  gen++;
  sx = Math.max(0, Math.min(N - 1, Math.floor(sx))); sy = Math.max(0, Math.min(N - 1, Math.floor(sy)));
  const start = sy * N + sx;
  if (isGoal(sx, sy)) return [];
  let head = 0, tail = 0;
  queue[tail++] = start; seen[start] = gen; from[start] = -1;
  while (head < tail) {
    const i = queue[head++], x = i % N, y = (i - x) / N;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
      const j = ny * N + nx;
      if (seen[j] === gen || !passable(j)) continue;
      if (dx && dy && (!passable(y * N + nx) || !passable(ny * N + x))) continue;
      seen[j] = gen; from[j] = i; queue[tail++] = j;
      if (isGoal(nx, ny)) {
        const path = [];
        for (let k = j; k !== start; k = from[k]) path.push([k % N, (k - (k % N)) / N]);
        return path.reverse();
      }
    }
  }
  return null;
}

// ---------- o barco ----------
const face = (u, dx, dy) => { if (Math.abs(dx - dy) > 0.01) u.face = dx - dy > 0 ? 1 : -1; };
function setBs(u, bs) { u.bs = bs; u.state = bs === 'idle' ? 'idle' : bs === 'mv' ? 'move' : 'gather'; }

// Anda pelo caminho da água. Devolve true quando acabou.
function follow(u, dt) {
  const p = u.wpath && u.wpath[0];
  if (!p) { u.wpath = null; return true; }
  const tx = p[0] + 0.5, ty = p[1] + 0.5, dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy), step = UNITS.fishboat.spd * (cityOn(u.team, 'sails') ? FISH.sail : 1) * dt;
  u.walking = true;
  face(u, dx, dy);
  if (d <= step) { u.x = tx; u.y = ty; u.wpath.shift(); } else { u.x += dx / d * step; u.y += dy / d * step; }
  return false;
}

const nextTo = (u, r) => Math.hypot(u.x - (r.x + 0.5), u.y - (r.y + 0.5)) <= 1.6;
// Casa de destino de outro barco (onde ele está ou aonde vai parar): ninguém mais escolhe essa casa
const taken = (x, y, self) => G.units.some(o => {
  if (o === self || !UNITS[o.type].boat || o.dead) return false;
  const end = o.wpath && o.wpath.length ? o.wpath[o.wpath.length - 1] : [Math.floor(o.x), Math.floor(o.y)];
  return end[0] === x && end[1] === y;
});
// Casas em volta do cardume (inclui as diagonais) e junto da Doca, sem as que outro barco já ocupa
const aroundFish = (r, self) => (x, y) => Math.max(Math.abs(x - r.x), Math.abs(y - r.y)) === 1 && !taken(x, y, self);
const adjacentTo = (r, size, self) => (x, y) => ((x >= r.x - 1 && x <= r.x + size && y >= r.y && y < r.y + size) || (x >= r.x && x < r.x + size && y >= r.y - 1 && y <= r.y + size)) && !(self && taken(x, y, self));
const atDock = (r, size) => (x, y) => (x >= r.x - 1 && x <= r.x + size && y >= r.y && y < r.y + size) || (x >= r.x && x < r.x + size && y >= r.y - 1 && y <= r.y + size);

function nearestFish(u) {
  let best = null, bd = 1e9;
  for (const r of G.resources) {
    if (r.type !== 'fish' || r.dead || (u.skipFish && u.skipFish.includes(r.id))) continue;
    const d = Math.hypot(r.x + 0.5 - u.x, r.y + 0.5 - u.y);
    if (d < bd) { bd = d; best = r; }
  }
  return best;
}
const docksOf = u => G.buildings.filter(b => b.team === u.team && b.type === 'dock' && b.progress >= 1 && !b.dead)
  .sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y));

export function startFish(u, r) {
  u.manual = false; u.target = r; u.wpath = null; u.skipFish = null; u.home = { x: r.x + 0.5, y: r.y + 0.5 };
  setBs(u, 'go');
}
export function moveBoat(u, tx, ty) {
  // casa de água livre mais perto do ponto clicado (até 8 casas)
  let best = null, bd = 1e9;
  for (let j = ty - 8; j <= ty + 8; j++) for (let i = tx - 8; i <= tx + 8; i++) {
    if (!freeWater(i, j)) continue;
    const d = Math.hypot(i - tx, j - ty);
    if (d < bd) { bd = d; best = [i, j]; }
  }
  const path = best && waterPath(u.x, u.y, (x, y) => x === best[0] && y === best[1]);
  if (!path) { if (u.team === 0) toast('O barco só anda na água, e esse lugar não é alcançável por ela'); return false; }
  u.manual = true; u.target = null; u.wpath = path; setBs(u, 'mv');
  return true;
}
export function dropAtDock(u, dock) { u.manual = false; u.dockId = dock.id; u.wpath = null; setBs(u, 'back'); }
function goDock(u) {
  for (const b of docksOf(u).slice(0, 3)) {
    const path = waterPath(u.x, u.y, adjacentTo(b, b.size, u));
    if (path) { u.dockId = b.id; u.wpath = path; setBs(u, 'back'); return true; }
  }
  setBs(u, 'idle'); u.manual = true;
  if (u.team === 0) toast('O barco não achou uma Doca ao alcance pela água');
  return false;
}

export function updateBoat(u, dt) {
  if (!u.bs) u.bs = 'idle';
  if (u.state === 'idle' && u.bs !== 'idle') { u.bs = 'idle'; u.manual = true; u.wpath = null; }   // ordem de Parar
  switch (u.bs) {
    case 'idle': {
      u.thinkTimer -= dt;
      if (u.thinkTimer > 0 || u.manual) return;
      u.thinkTimer = 1 + Math.random() * 0.5;
      if (u.carry > 0) { goDock(u); return; }
      const f = nearestFish(u);
      if (f) startFish(u, f);
      return;
    }
    case 'mv':
      if (follow(u, dt)) { setBs(u, 'idle'); u.manual = true; }
      return;
    case 'go': {
      let r = u.target;
      if (!r || r.dead) {
        r = u.target = nearestFish(u); u.wpath = null;
        if (!r) { if (u.carry > 0) goDock(u); else { setBs(u, 'idle'); u.manual = false; } return; }
      }
      if (nextTo(u, r)) { u.workTimer = 0; setBs(u, 'fish'); return; }
      if (!u.wpath) {
        u.wpath = waterPath(u.x, u.y, aroundFish(r, u));
        if (!u.wpath) { (u.skipFish ||= []).push(r.id); u.target = null; return; }   // esse cardume não é alcançável: tenta outro
      }
      follow(u, dt);
      return;
    }
    case 'fish': {
      const r = u.target;
      if (!r || r.dead) { u.target = null; if (u.carry > 0) goDock(u); else setBs(u, 'go'); return; }
      if (!nextTo(u, r)) { setBs(u, 'go'); return; }
      face(u, r.x + 0.5 - u.x, r.y + 0.5 - u.y);
      u.working = true;
      u.workTimer += dt;
      if (u.workTimer < FISH.work[cityOn(u.team, 'nets') ? 1 : 0]) return;
      u.workTimer = 0;
      u.carryType = 'food'; u.carry++; r.amount--;
      if (r.amount <= 0) { removeResource(r); u.target = null; }
      if (u.carry >= fishCarry(u.team)) goDock(u);
      return;
    }
    case 'back': {
      const b = G.buildings.find(o => o.id === u.dockId && !o.dead && o.progress >= 1);
      if (!b) { goDock(u); return; }
      if (atDock(b, b.size)(Math.floor(u.x), Math.floor(u.y))) {
        if (u.carry) deliver(u, 'food');
        u.carry = 0; u.wpath = null;
        if (u.target && !u.target.dead) { u.skipFish = null; setBs(u, 'go'); } else { setBs(u, 'idle'); u.manual = false; u.thinkTimer = 0; }
        return;
      }
      if (!u.wpath) {
        if (u.thinkTimer > 0) { u.thinkTimer -= dt; return; }
        u.wpath = waterPath(u.x, u.y, adjacentTo(b, b.size, u));
        if (!u.wpath) { u.thinkTimer = 0.5; return; }   // cais cheio de barcos: espera a vez
      }
      follow(u, dt);
      return;
    }
  }
}

// Barcos não ficam um sobre o outro: se chegam perto demais, se afastam, só para casa de água livre
const BOAT_GAP = 0.8, SHIP_GAP = 1.5;   // Galé tem o casco maior
function nudge(u, dx, dy, wet) {   // tenta o empurrão inteiro, depois só em x, depois só em y
  if (wet(u.x + dx, u.y + dy)) { u.x += dx; u.y += dy; }
  else if (wet(u.x + dx, u.y)) u.x += dx;
  else if (wet(u.x, u.y + dy)) u.y += dy;
}
const JAM = 2;
export function separateBoats(dt) {
  const boats = G.units.filter(u => UNITS[u.type].boat);
  if (boats.length < 2) return;
  const wet = (x, y) => inBounds(Math.floor(x), Math.floor(y)) && G.tile[tileIndex(Math.floor(x), Math.floor(y))] === 1 && !G.objectAt[tileIndex(Math.floor(x), Math.floor(y))];
  // Engarrafamento (canal estreito com barco parado no meio): navio de guerra que quer andar e não sai do lugar por JAM s passa pelos outros do time por JAM s
  for (const u of boats) {
    if (!UNITS[u.type].ship || !u.wpath || !u.wpath.length) { u.jamT = 0; continue; }
    if (!u.jamT || Math.hypot(u.x - u.jamX, u.y - u.jamY) > 0.6) { u.jamT = G.time; u.jamX = u.x; u.jamY = u.y; }
    else if (G.time - u.jamT > JAM) { u.slip = G.time + JAM; u.jamT = 0; }
  }
  for (let i = 0; i < boats.length; i++) for (let j = i + 1; j < boats.length; j++) {
    const a = boats[i], b = boats[j];
    if (a.team === b.team && (a.slip > G.time || b.slip > G.time)) continue;
    let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    const gap = UNITS[a.type].ship && UNITS[b.type].ship ? SHIP_GAP : BOAT_GAP;
    if (d >= gap) continue;
    if (d < 0.001) { dx = (a.id % 2 ? 1 : -1); dy = (b.id % 2 ? 1 : -1); d = Math.hypot(dx, dy); }
    const push = (gap - d) * 0.5, nx = dx / d * push, ny = dy / d * push;
    // quem está parado (pescando) cede menos que quem anda
    const wa = a.bs === 'fish' ? 0.3 : 1, wb = b.bs === 'fish' ? 0.3 : 1;
    nudge(a, -nx * wa, -ny * wa, wet); nudge(b, nx * wb, ny * wb, wet);
  }
}
