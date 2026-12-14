// =====================================================================
// MOVIMENTO
// - seguir caminho, chegar perto de algo, andar em linha reta
// - movimento em formação (grupo)
// - colisão suave entre unidades
// =====================================================================
import { DEF, WHEELBARROW, TECH_B, MAP_SIZE } from './config.js';
import { G, tileIndex, inBounds, isBlocked, cityOn } from './state.js';
import { findPath, distanceTo } from './pathfinding.js';

// Velocidade base (aldeão com Carrinho de mão anda 10% mais rápido)
export const baseSpeed = u => DEF[u.type].spd *
  (u.type === 'villager' ? (cityOn(u.team, 'wheelbarrow') ? WHEELBARROW.speed : 1) * (cityOn(u.team, 'cart') ? WHEELBARROW.speed : 1)
    : u.type === 'cavalry' && cityOn(u.team, 'horseshoe') ? TECH_B.horseshoe : 1);
const speedOf = u => (u.state === 'move' && u.groupSpeed) || baseSpeed(u);

function faceTowards(u, dx, dy) {
  // Na tela, "direita" é quando (dx - dy) é positivo
  if (Math.abs(dx - dy) > 0.01) u.face = dx - dy > 0 ? 1 : -1;
}
export function faceTarget(u, tx, ty) { faceTowards(u, tx - u.x, ty - u.y); }

// Anda pelo caminho u.path. Devolve true quando terminou.
export function followPath(u, dt) {
  if (!u.path || !u.path.length) return true;
  const [nx, ny] = u.path[0];
  // Alguém construiu na frente? Cancela para recalcular.
  if (isBlocked(nx, ny, u.team) && !(Math.floor(u.x) === nx && Math.floor(u.y) === ny)) { u.path = null; return true; }

  let step = speedOf(u) * dt;
  while (step > 0 && u.path.length) {
    const tx = u.path[0][0] + 0.5, ty = u.path[0][1] + 0.5;
    const dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy);
    faceTowards(u, dx, dy);
    if (d <= step) { u.x = tx; u.y = ty; step -= d; u.path.shift(); }
    else { u.x += dx / d * step; u.y += dy / d * step; step = 0; }
  }
  u.walking = true;
  return !u.path.length;
}

// Leva a unidade até ficar a "range" casas do alvo.
// Devolve 1 = chegou, 0 = a caminho, -1 = impossível chegar
export function reach(u, target, range, dt) {
  if (distanceTo(u, target) <= range) { u.path = null; u.pathTarget = null; return 1; }
  if (!u.path || u.pathTarget !== target) {
    u.pathTarget = target;
    // Construção "walkable" (fazenda): entra nela. Senão: para ao lado.
    u.path = target.walkable && range === 0
      ? findPath(u.x, u.y, { x: target.x + Math.floor(target.size / 2), y: target.y + Math.floor(target.size / 2) }, true, false, u.team)
      : findPath(u.x, u.y, target, false, false, u.team);
    if (!u.path) { u.pathTarget = null; return -1; }
  }
  if (followPath(u, dt)) {
    u.path = null; u.pathTarget = null;
    if (distanceTo(u, target) > range && ++u.stuckCount > 8) { u.stuckCount = 0; return -1; }
  }
  return 0;
}

// Anda em linha reta (usado para perseguir inimigos próximos)
export function stepTowards(u, tx, ty, dt) {
  const dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy);
  if (d < 0.01) return;
  const s = Math.min(d, baseSpeed(u) * dt);
  const nx = u.x + dx / d * s, ny = u.y + dy / d * s;
  faceTowards(u, dx, dy);
  if (isBlocked(Math.floor(nx), Math.floor(ny), u.team)) return false;
  u.x = nx; u.y = ny; u.walking = true;
  return true;
}

// Casa livre mais próxima de (x, y) que ainda não foi usada
function freeSpot(x, y, used) {
  for (let r = 0; r < 8; r++)
    for (let j = y - r; j <= y + r; j++)
      for (let i = x - r; i <= x + r; i++) {
        if (Math.max(Math.abs(i - x), Math.abs(j - y)) !== r) continue;
        if (!inBounds(i, j) || G.blocked[tileIndex(i, j)] || used.has(tileIndex(i, j))) continue;
        return [i, j];
      }
  return [x, y];
}

// ---------------------------------------------------------------------
// MOVIMENTO EM FORMAÇÃO
// Soldados na frente, aldeões no meio, arqueiros atrás. Em cada fileira
// as unidades mantêm a ordem lateral que já tinham, então os caminhos
// não se cruzam. O grupo anda na velocidade do mais lento.
// ---------------------------------------------------------------------
const FORMATION_RANK = { soldier: 0, cavalry: 1, villager: 2, archer: 3 };
const SPACING = 1.05;

export function moveUnits(units, tx, ty) {
  const n = units.length;
  if (!n) return;
  for (const u of units) u.buildQueue = null;   // ordem de andar: esquece a fila de obras
  const cx = units.reduce((a, u) => a + u.x, 0) / n;
  const cy = units.reduce((a, u) => a + u.y, 0) / n;
  // Direção "para frente" (fx, fy) e "para o lado" (px, py)
  let fx = tx + 0.5 - cx, fy = ty + 0.5 - cy;
  const fd = Math.hypot(fx, fy) || 1;
  fx /= fd; fy /= fd;
  const px = -fy, py = fx;

  const ordered = [...units].sort((a, b) => FORMATION_RANK[a.type] - FORMATION_RANK[b.type]);
  const cols = n < 3 ? n : Math.ceil(Math.sqrt(n * 2.5));   // mais larga do que funda
  const used = new Set();
  const groupSpeed = Math.min(...units.map(baseSpeed));

  for (let row = 0; row * cols < n; row++) {
    const line = ordered.slice(row * cols, row * cols + cols);
    line.sort((a, b) => (a.x * px + a.y * py) - (b.x * px + b.y * py));
    line.forEach((u, col) => {
      const side = (col - (line.length - 1) / 2) * SPACING;
      const back = row * SPACING;
      const [sx, sy] = freeSpot(
        Math.floor(tx + 0.5 + px * side - fx * back),
        Math.floor(ty + 0.5 + py * side - fy * back), used);
      used.add(tileIndex(sx, sy));

      u.state = 'move'; u.target = null; u.job = null; u.amove = null;
      u.groupSpeed = n > 1 ? groupSpeed : 0;
      u.stuckCount = 0; u.checkTimer = 0;
      u.path = findPath(u.x, u.y, { x: sx, y: sy }, true, false, u.team)
            || findPath(u.x, u.y, { x: sx, y: sy, size: 1 }, false, false, u.team)
            || findPath(u.x, u.y, { x: tx, y: ty, size: 1 }, false, true, u.team);   // inalcançável: vai o mais perto possível
      if (!u.path) u.state = 'idle';
    });
  }
}

// Atualiza uma unidade no estado 'move'
export function updateMove(u, dt) {
  if (followPath(u, dt)) { stopMoving(u); return; }
  // A cada 0,6 s confere se andou. Se ficou travada perto do destino, para ali.
  u.checkTimer += dt;
  if (u.checkTimer >= 0.6) {
    u.checkTimer = 0;
    const moved = Math.hypot(u.x - (u.lastX ?? u.x), u.y - (u.lastY ?? u.y));
    u.lastX = u.x; u.lastY = u.y;
    u.stuckCount = moved < 0.15 ? u.stuckCount + 1 : 0;
    if (u.stuckCount >= 3 && u.path && u.path.length <= 3) stopMoving(u);
  }
}
function stopMoving(u) { u.state = 'idle'; u.path = null; u.groupSpeed = 0; u.stuckCount = 0; u.amove = null; }

// ---------------------------------------------------------------------
// COLISÃO SUAVE ENTRE UNIDADES
// - duas andando: desviam de lado (deslizam uma pela outra);
// - uma andando e outra parada: a parada sai da frente;
// - quem está trabalhando (coletando/construindo) não é empurrado.
// ---------------------------------------------------------------------
const UNIT_RADIUS = 0.45;

function shove(u, x, y) {
  if (!x && !y) return;
  const nx = u.x + x, ny = u.y + y;
  if (!isBlocked(Math.floor(nx), Math.floor(ny), u.team)) { u.x = nx; u.y = ny; }
}

// Quem está trabalhando (coletando, construindo, curando) também abre espaço,
// mas só se continuar perto do alvo: assim os aldeões se espalham em volta
// do recurso em vez de ficarem um dentro do outro.
const WORK_REACH = 0.85;   // um pouco menos que o alcance de trabalho (0,9)
function shoveWorker(u, x, y) {
  const t = u.target;
  if (!t || t.dead) return;
  const ox = u.x, oy = u.y, before = distanceTo(u, t);
  shove(u, x, y);
  if (distanceTo(u, t) > Math.max(before, WORK_REACH)) { u.x = ox; u.y = oy; }
}

// Grade por casa: cada unidade só é comparada com as das 9 casas em volta
// (antes, com todas as outras). A casa (1) é maior que o raio (0,45) mais
// o empurrão máximo de um passo, então nenhum par próximo fica de fora.
// Os vizinhos de cada unidade são vistos na mesma ordem de antes (índice).
let cellHead = new Int32Array(0), cellNext = new Int32Array(0);
const near = [];
export function separateUnits(dt) {
  const us = G.units, n = us.length, N = MAP_SIZE;
  if (cellHead.length !== N * N) cellHead = new Int32Array(N * N);
  if (cellNext.length < n) cellNext = new Int32Array(n * 2);
  cellHead.fill(-1);
  const cx = u => Math.min(N - 1, Math.max(0, Math.floor(u.x))), cy = u => Math.min(N - 1, Math.max(0, Math.floor(u.y)));
  for (let i = n - 1; i >= 0; i--) { const c = cy(us[i]) * N + cx(us[i]); cellNext[i] = cellHead[c]; cellHead[c] = i; }
  for (let i = 0; i < n; i++) {
    const x0 = cx(us[i]), y0 = cy(us[i]);
    near.length = 0;
    for (let y = Math.max(0, y0 - 1); y <= Math.min(N - 1, y0 + 1); y++)
      for (let x = Math.max(0, x0 - 1); x <= Math.min(N - 1, x0 + 1); x++)
        for (let j = cellHead[y * N + x]; j !== -1; j = cellNext[j]) if (j > i) near.push(j);
    if (near.length > 1) near.sort((p, q) => p - q);
    for (const j of near) separatePair(us[i], us[j], dt);
  }
}

function separatePair(a, b, dt) {
  let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
  if (d >= UNIT_RADIUS) return;
  if (d < 0.001) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; d = Math.hypot(dx, dy); }
  const nx = dx / d, ny = dy / d, overlap = (UNIT_RADIUS - d) / 2;

  if (a.walking && b.walking) {
    const s = Math.min(overlap, dt * 0.8), sx = -ny * s, sy = nx * s;
    shove(a, -sx - nx * s * 0.3, -sy - ny * s * 0.3);
    shove(b, sx + nx * s * 0.3, sy + ny * s * 0.3);
  } else if (a.walking || b.walking) {
    const still = a.walking ? b : a;
    if (still.working) return;   // quem chega passa; ao começar a trabalhar, os dois se afastam
    const s = Math.min(overlap * 2, dt * 2.5);
    if (a.walking) shove(b, nx * s, ny * s); else shove(a, -nx * s, -ny * s);
  } else {
    const s = Math.min(overlap, dt * 1.5);
    if (a.working) shoveWorker(a, -nx * s, -ny * s); else shove(a, -nx * s, -ny * s);
    if (b.working) shoveWorker(b, nx * s, ny * s); else shove(b, nx * s, ny * s);
  }
}
