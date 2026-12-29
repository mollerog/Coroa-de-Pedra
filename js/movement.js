// =====================================================================
// MOVIMENTO
// - seguir caminho, chegar perto de algo, andar em linha reta
// - movimento em formação (grupo)
// - colisão suave entre unidades
// =====================================================================
import { DEF, WHEELBARROW, TECH_B, MAP_SIZE, STANCE, RELICS, UNITS, EGYPT_TECH, MEDIEVAL_TECH } from './config.js';
import { G, tileIndex, inBounds, isBlocked, stepFree, cityOn, everyone, mover, isWall } from './state.js';
import { findPath, fieldTo, distanceTo } from './pathfinding.js';
import { farmAt } from './porta.js';
import { harmless } from './reliquias.js';
import { ramSpeed } from './ariete.js';
import { furySpeed, hasteMul } from './poderes.js';

// Ferraduras; no Egito (Rodas de seis raios) as bigas ganham mais que o resto da montaria
const wheels = u => G.civ?.[u.team] === 'egypt' && EGYPT_TECH.chariots.includes(u.type) ? EGYPT_TECH.wheels : TECH_B.horseshoe;
// Velocidade base (aldeão com Carrinho de mão anda 10% mais rápido)
export const baseSpeed = u => (DEF[u.type].spd + (u.type === 'ram' ? ramSpeed(u) : 0)) *
  (u.type === 'villager' ? (cityOn(u.team, 'wheelbarrow') ? WHEELBARROW.speed : 1) * (cityOn(u.team, 'cart') ? WHEELBARROW.speed : 1)
    : DEF[u.type].mounted && cityOn(u.team, 'horseshoe') ? wheels(u) : u.relic ? RELICS.slow : 1)   // Monge levando a relíquia
  * furySpeed(u);   // Sekhmet ferida (Debug expansão)
// Laçado pelo Laçador: anda mais devagar por um tempo. O toque do Corneteiro (Debug expansão) acelera
export const roped = u => u.rootUntil > G.time ? 0 : (u.slowUntil > G.time ? UNITS.roper.slow.mul : 1) * hasteMul(u) * (u.spikedUntil > G.time ? MEDIEVAL_TECH.caltrops.spd : 1) * (DEF[u.type].siege && !DEF[u.type].ship && cityOn(u.team, 'ironwheels') ? MEDIEVAL_TECH.ironwheels : 1) * (UNITS[u.type].climb && onWall(u) ? CLIMB_SLOW : 1);
const CLIMB_SLOW = 0.25;
const onWall = u => inBounds(Math.floor(u.x), Math.floor(u.y)) && isWall(G.objectAt[tileIndex(Math.floor(u.x), Math.floor(u.y))]);
const speedOf = u => ((u.state === 'move' && u.groupSpeed) || Math.min(baseSpeed(u), u.hold || Infinity)) * roped(u);

function faceTowards(u, dx, dy) {
  // Na tela, "direita" é quando (dx - dy) é positivo
  if (Math.abs(dx - dy) > 0.01) u.face = dx - dy > 0 ? 1 : -1;
}
export function faceTarget(u, tx, ty) { faceTowards(u, tx - u.x, ty - u.y); }

// Anda pelo caminho u.path. Devolve true quando terminou.
export function followPath(u, dt) {
  if (!u.path || !u.path.length) return true;
  const [nx, ny, door] = u.path[0];
  // Alguém construiu na frente? Cancela para recalcular.
  if (!door && isBlocked(nx, ny, mover(u)) && !(Math.floor(u.x) === nx && Math.floor(u.y) === ny)) { u.path = null; return true; }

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
      ? findPath(u.x, u.y, { x: target.x + Math.floor(target.size / 2), y: target.y + Math.floor(target.size / 2) }, true, false, mover(u), false, harmless(u))
      : findPath(u.x, u.y, target, false, false, mover(u), false, harmless(u));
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
  const s = Math.min(d, baseSpeed(u) * roped(u) * dt);
  const nx = u.x + dx / d * s, ny = u.y + dy / d * s;
  faceTowards(u, dx, dy);
  if (!stepFree(u.x, u.y, nx, ny, mover(u))) return false;
  u.x = nx; u.y = ny; u.walking = true;
  return true;
}

// Casa livre mais próxima de (x, y) que ainda não foi usada
// reach (opcional): só casas desse conjunto (as que o grupo alcança a pé)
function freeSpot(x, y, used, reach = null) {
  for (let r = 0; r < (reach ? 16 : 8); r++)
    for (let j = y - r; j <= y + r; j++)
      for (let i = x - r; i <= x + r; i++) {
        if (Math.max(Math.abs(i - x), Math.abs(j - y)) !== r) continue;
        if (!inBounds(i, j) || G.blocked[tileIndex(i, j)] || used.has(tileIndex(i, j)) || (reach && !reach.has(tileIndex(i, j)))) continue;
        return [i, j];
      }
  return [x, y];
}

// ---------------------------------------------------------------------
// MOVIMENTO EM GRUPO (FORMAÇÃO)
// O grupo calcula UM caminho só, percorrido por um "líder" invisível.
// Cada unidade tem uma vaga na formação (de lado e para trás do líder) e
// anda até ela; a formação gira com o caminho. Vaga dentro de obstáculo:
// a unidade segue o rastro do líder até a vaga ficar livre de novo.
// Corpo a corpo na frente (ou por fora, na Caixa), quem atira atrás,
// cerco e monge no fundo (ou no meio). O grupo anda na velocidade
// do mais lento e espera quem ficou para trás.
// O grupo não vai no save: ao carregar, cada um vai sozinho até a vaga final.
// ---------------------------------------------------------------------
const ROLE = { maceman: 0, confessor: 3, preacher: 3, royalarcher: 2, soldier: 0, bugler: 2, runner: 0, climber: 0, priestess: 3, bearer: 2, reader: 3, swordsman: 0, templar: 0, champion: 0, royalknight: 0, warelephant: 0, tameelephant: 3, warcamel: 0, tamecamel: 3, tamebuffalo: 3, tamesheep: 3, tamegoat: 3, tamebear: 3, tamelion: 3, tametiger: 3, tamepanther: 3, warbear: 0, warlion: 0, tamecroc: 0, tamehippo: 0, warden: 0, wartiger: 0, warpanther: 0, ex_raider: 0, ex_sneak: 0, ex_brute: 0, ex_deserter: 0, ex_woodsman: 2, ex_masked: 2, axeman: 0, greatsword: 0, blackknight: 0, slinger: 2, paveser: 2, oxcart: 3, donkeycart: 3, crossbow: 2, cavalry: 0, lancer: 0, scout: 0, horsearcher: 2, ambusher: 2, cleaver: 0, roper: 2, villager: 1, archer: 2, skirmisher: 2, arquebus: 2, healer: 3, priest: 3, ram: 0, catapult: 3, bombard: 3 };
const roleOf = u => ROLE[u.type] ?? 1;
const SPACING = 1.05;
const LAG = 4;            // casas longe da vaga = atrasado
const TURN = 1.3;         // giro da formação (rad/s)
const CRUMB = 0.5;        // distância entre as marcas do rastro do líder
const DETOUR_CHECK = 0.5; // no desvio, confere a cada 0,5 s se a reta até a vaga já está livre
const SLIDE_MAX = 0.4;       // s deslizando no obstáculo antes de calcular o desvio
const ASTAR_PER_FRAME = 3;   // desvios calculados por quadro (para não engasgar)
const marches = new Map();
const aims = new WeakMap();   // direção da vaga de cada um neste quadro (para a colisão)
let nextMarch = 1, budgetT = -1, budget = 0;

// Vagas [lado, trás, fileira] de cada formação. Fileira 0 = a primeira a ser ocupada.
function formationSlots(form, n) {
  const out = [];
  if (form === 'box') {
    const s = Math.ceil(Math.sqrt(n)), h = (s - 1) / 2;
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++)
      out.push([(i - h) * SPACING, (j - h) * SPACING, Math.ceil(h) - Math.max(Math.abs(i - h), Math.abs(j - h))]);
    out.sort((p, q) => p[2] - q[2]);   // de fora para dentro
    return out.slice(0, n);
  }
  const gap = form === 'spread' ? SPACING * 2 : SPACING;
  const cols = form === 'column' ? Math.min(2, n)
    : form === 'line' ? Math.ceil(n / Math.max(1, Math.ceil(n / 40)))
    : n < 3 ? n : Math.ceil(Math.sqrt(n * 2.5));   // mais larga do que funda
  for (let row = 0; row * cols < n; row++) {
    const k = Math.min(cols, n - row * cols);
    const shift = form === 'spread' && row % 2 ? gap / 2 : 0;   // fileiras desencontradas
    for (let c = 0; c < k; c++) out.push([(c - (k - 1) / 2) * gap + shift, row * gap, row]);
  }
  return out;
}

const rotate = (fx, fy, side, back) => [-fy * side - fx * back, fx * side - fy * back];
const tileFree = (x, y, team) => !isBlocked(Math.floor(x), Math.floor(y), team);
function lineFree(ax, ay, bx, by, team) {
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 4);
  let x = ax, y = ay;
  for (let i = 1; i <= n; i++) {
    const nx = ax + (bx - ax) * i / n, ny = ay + (by - ay) * i / n;
    if (!stepFree(x, y, nx, ny, team)) return false;
    x = nx; y = ny;
  }
  return true;
}

// Ordem direta do jogador (ou da IA): vale até o fim, sem limite de perseguição nem volta ao posto
export function ordered(u) { u.auto = false; u.post = null; u.resume = null; u.hunting = false; u.boardId = 0; u.guardOf = 0; u.guardSpot = null; u.backTo = null; u.wardOf = 0; }
// Ordem de mover dada em combate ou com a unidade ferida = retirada: sem alerta por um tempo
export function markRetreat(u) {
  if (u.state === 'attack' || G.time - (u.lastHit ?? -99) < STANCE.retreatHit) u.noAlert = G.time + STANCE.retreat;
}

// form: 'rect' (IA), 'loose', ou 'player' = ordem do jogador (grupo formado anda em formação; o resto, solto)
export function moveUnits(units, tx, ty, form = 'rect') {
  let kept = false;
  if (form === 'player') {
    const army = units.filter(u => u.type !== 'villager');
    kept = isGroup(army);
    if (kept) {
      if (army.length < units.length) moveUnits(units.filter(u => u.type === 'villager'), tx, ty, 'loose');
      units = army; form = army[0].gform;
    } else form = 'loose';
  }
  const n = units.length;
  if (!n) return;
  for (const u of units) { u.buildQueue = null; markRetreat(u); ordered(u); u.loose = 0; u.exact = null; }   // ordem de andar: esquece a fila de obras, a luta e o posto
  // Escaladores não entram na formação: o caminho deles passa por muralha, o do resto não
  if (n > 1 && units.some(u => DEF[u.type].climb)) {
    for (const u of units.filter(u => DEF[u.type].climb)) { const [sx, sy] = freeSpot(tx, ty, new Set()); sendTo(u, sx, sy, tx, ty, 0); u.loose = 1; }
    const resto = units.filter(u => !DEF[u.type].climb);
    if (resto.length) moveUnits(resto, tx, ty, form);
    return;
  }
  if (n === 1) { const u = units[0], [sx, sy] = freeSpot(tx, ty, new Set()); sendTo(u, sx, sy, tx, ty, 0); if (form === 'loose') u.loose = 1; return; }
  if (form === 'loose') { looseMove(units, tx, ty); return; }

  const team = units[0].team;
  const cx = units.reduce((a, u) => a + u.x, 0) / n;
  const cy = units.reduce((a, u) => a + u.y, 0) / n;
  const dir = (ax, ay, bx, by) => { const d = Math.hypot(bx - ax, by - ay); return d > 0.01 ? [(bx - ax) / d, (by - ay) / d] : null; };
  const whole = dir(cx, cy, tx + 0.5, ty + 0.5) || [1, 0];
  // A formação começa por cima do grupo (o meio dela no meio do grupo), para
  // ninguém atravessar os outros. O líder sai da casa de quem está mais
  // perto da frente dela (a casa é livre).
  // Grupo formado: mantém a vaga de cada um. Meia-volta: inverte o lado, para
  // cada um continuar na própria raia em vez de cruzar o grupo
  let old = null;
  if (kept) {
    const now = marches.get(units[0].march);   // ordem no meio da marcha: vale o rumo de agora
    old = now ? [now.hx, now.hy] : [Math.cos(units[0].gh), Math.sin(units[0].gh)];
    if (old[0] * whole[0] + old[1] * whole[1] < 0) { old = [-old[0], -old[1]]; for (const u of units) u.fs = [-u.fs[0], u.fs[1]]; }
  }
  const slots = kept ? units.map(u => u.fs) : formationSlots(form, n);
  const mid = slots.reduce((a, s) => a + s[1], 0) / n;
  // Grupo formado esticado (ordem repetida na marcha): a frente é a de quem vai mais adiante, ninguém recua
  const lead0 = old ? Math.max(mid, ...units.map(u => (u.x - cx) * old[0] + (u.y - cy) * old[1])) : mid;
  const fx0 = cx + (old || whole)[0] * lead0, fy0 = cy + (old || whole)[1] * lead0;
  let lead = units[0];
  for (const u of units) if (Math.hypot(u.x - fx0, u.y - fy0) < Math.hypot(lead.x - fx0, lead.y - fy0)) lead = u;
  // Grupo espalhado: se alguém está bem à frente da formação, o líder sai da casa
  // dele. Assim quem está na frente segue em frente e os de trás é que alcançam
  // (antes o líder ficava no meio e quem estava adiante recuava para se juntar).
  const ahead = u => (u.x - cx) * whole[0] + (u.y - cy) * whole[1];
  let front = units[0];
  for (const u of units) if (ahead(u) > ahead(front)) front = u;
  if (ahead(front) > mid + 0.5) lead = front;
  // Grupo formado: o líder sai da frente da própria formação, para ninguém trocar de lugar na saída
  const inPlace = kept && tileFree(fx0, fy0, team) && lineFree(cx, cy, fx0, fy0, team);
  const lx = Math.floor(inPlace ? fx0 : lead.x), ly = Math.floor(inPlace ? fy0 : lead.y);
  const x0 = inPlace ? fx0 : lx + 0.5, y0 = inPlace ? fy0 : ly + 0.5;
  const path = findPath(lx, ly, { x: tx, y: ty }, true, true, team) || [];
  const end = path.length ? path[path.length - 1] : [lx, ly];
  const lpath = straighten(x0, y0, path, team), back = path[Math.max(0, path.length - 7)];
  const [hx, hy] = old || (lpath.length && dir(x0, y0, lpath[0][0], lpath[0][1])) || whole;
  const [ex, ey] = (back && path.length > 1 && dir(back[0] + 0.5, back[1] + 0.5, end[0] + 0.5, end[1] + 0.5)) || whole;

  // Distribui as vagas: cada papel ocupa as fileiras na ordem; dentro da
  // fileira, quem está à esquerda fica à esquerda (os caminhos não se cruzam).
  const rel = u => { const dx = u.x - cx, dy = u.y - cy; return [-hy * dx + hx * dy, mid - (hx * dx + hy * dy)]; };   // [lado, trás] de agora
  const box = form === 'box';
  const order = units.map(u => ({ u, r: rel(u) }));
  order.sort((a, b) => roleOf(a.u) - roleOf(b.u) || (box ? Math.hypot(...b.r) - Math.hypot(...a.r) : a.r[1] - b.r[1]));
  const key = box ? (s => Math.atan2(s[1], s[0])) : (s => s[0]);
  const used = new Set(), id = nextMarch++;
  // O líder anda um pouco abaixo do mais lento: assim até o mais lento consegue alcançar a vaga
  // Grupo formado: o cerco (lento) não segura os outros. Vai atrás, por caminho próprio, até a vaga dele
  const walkers = kept && units.some(u => !DEF[u.type].siege) ? units.filter(u => !DEF[u.type].siege) : units;
  const groupSpeed = Math.min(...walkers.map(baseSpeed)) * 0.9;
  if (kept) for (const u of units) {
    const [ox, oy] = rotate(ex, ey, ...u.fs);
    const g = freeSpot(Math.floor(end[0] + 0.5 + ox), Math.floor(end[1] + 0.5 + oy), used);
    used.add(tileIndex(g[0], g[1]));
    if (walkers.includes(u)) enlist(u, id, u.fs, g);
    else sendTo(u, g[0], g[1], tx, ty, 0);
    u.gh = Math.atan2(ey, ex);   // para onde o grupo fica virado
  }
  for (let i = 0; !kept && i < n;) {
    let j = i;
    while (j < n && slots[j][2] === slots[i][2]) j++;
    const ss = slots.slice(i, j).sort((p, q) => key(p) - key(q));
    const us = order.slice(i, j).sort((p, q) => key(p.r) - key(q.r));
    us.forEach(({ u }, k) => {
      const [side, bk] = ss[k];
      const [ox, oy] = rotate(ex, ey, side, bk);
      const g = freeSpot(Math.floor(end[0] + 0.5 + ox), Math.floor(end[1] + 0.5 + oy), used);
      used.add(tileIndex(g[0], g[1]));
      enlist(u, id, [side, bk], g);
    });
    i = j;
  }
  const m = newMarch(id, team, form, slots, x0, y0, hx, hy, groupSpeed, walkers);
  m.path = lpath; m.done = !path.length;
  m.limit = path.length * 1.5 / groupSpeed * 2 + 20;
  if (kept) m.face = [ex, ey];   // ao chegar, vira para o rumo do fim do caminho
}

function enlist(u, id, slot, goal) {
  u.state = 'move'; u.target = null; u.job = null; u.amove = null; u.path = null;
  u.groupSpeed = 0; u.stuckCount = 0; u.checkTimer = 0; u.detour = 0; u.bestD = null; u.noGain = 0;
  u.march = id; u.slot = slot; u.goal = goal; u.column = 0; u.hold = 0; u.exact = null;
}
function newMarch(id, team, form, slots, x, y, hx, hy, speed, units) {
  const maxBack = Math.max(0, ...slots.map(s => s[1]));
  const half = Math.max(1, ...slots.map(s => Math.abs(s[0])));
  // Rastro do líder. Na Coluna as vagas seguem o rastro (a fila faz as
  // curvas do caminho como uma cobra); começa como uma reta para trás.
  const trailMax = Math.ceil((maxBack + half) / CRUMB) + 4, trail = [];
  if (form === 'column') for (let i = trailMax - 1; i > 0; i--) trail.push([x - hx * CRUMB * i, y - hy * CRUMB * i]);
  trail.push([x, y]);
  const m = {
    id, team, path: [], x, y, hx, hy, speed, turn: Math.min(TURN, speed * 1.2 / half), pace: 1, done: true, t: -1, lagT: 0, age: 0, limit: 20,
    trail, trailMax, half, maxBack, snake: form === 'column', members: new Set(units),
  };
  marches.set(id, m);
  return m;
}

// ---------------------------------------------------------------------
// FORMAÇÃO PELO BOTÃO: forma no lugar; o grupo guarda a vaga de cada um
// (u.grp, u.fs, u.gform, u.gh vão no save) e as ordens seguintes a mantêm.
// ---------------------------------------------------------------------
// São exatamente um grupo formado inteiro?
export function isGroup(units) {
  const id = units[0]?.grp;
  if (!id || units.length < 2 || !units.every(u => u.grp === id && u.fs)) return false;
  return G.units.filter(u => u.grp === id && !u.dead).length === units.length;
}
const disband = u => { u.grp = 0; u.fs = null; u.gform = null; };
// Ordem dada só a parte de um grupo: essa parte sai da formação
export function leaveGroups(units) {
  for (const id of new Set(units.map(u => u.grp).filter(Boolean))) {
    const mine = units.filter(u => u.grp === id);
    if (mine.length < G.units.filter(u => u.grp === id && !u.dead).length) mine.forEach(disband);
  }
}

export function formUnits(units, form) {
  if (form === 'loose') { units.forEach(disband); return; }
  const n = units.length;
  if (n < 2) return;
  const team = units[0].team;
  const cx = units.reduce((a, u) => a + u.x, 0) / n, cy = units.reduce((a, u) => a + u.y, 0) / n;
  // Rumo: o do grupo, se já era um; senão, de costas para a sua Base
  let h = isGroup(units) ? units[0].gh : null;
  if (h === null) {
    const base = G.buildings.find(b => b.team === team && DEF[b.type].base);
    const bx = base ? cx - base.x - base.size / 2 : 0, by = base ? cy - base.y - base.size / 2 : 0;
    h = Math.hypot(bx, by) > 1 ? Math.atan2(by, bx) : Math.PI / 4;
  }
  const hx = Math.cos(h), hy = Math.sin(h);
  // Montados, elefante e cerco ocupam mais chão: abre as vagas
  const k = Math.max(SPACING, ...units.map(u => 2 * radiusOf(DEF[u.type]) + 0.05)) / SPACING;
  const slots = formationSlots(form, n).map(([s, b, row]) => [s * k, b * k, row]);
  const mid = slots.reduce((a, s) => a + s[1], 0) / n;
  const box = form === 'box';
  const rel = u => { const dx = u.x - cx, dy = u.y - cy; return [-hy * dx + hx * dy, mid - (hx * dx + hy * dy)]; };
  const order = units.map(u => ({ u, r: rel(u) }));
  order.sort((a, b) => roleOf(a.u) - roleOf(b.u) || (box ? Math.hypot(...b.r) - Math.hypot(...a.r) : a.r[1] - b.r[1]));
  const key = box ? (s => Math.atan2(s[1], s[0])) : (s => s[0]);
  const id = nextMarch++, grp = 1 + everyone().reduce((a, u) => Math.max(a, u.grp || 0), 0);
  for (let i = 0; i < n;) {
    let j = i;
    while (j < n && slots[j][2] === slots[i][2]) j++;
    const ss = slots.slice(i, j).sort((p, q) => key(p) - key(q));
    const us = order.slice(i, j).sort((p, q) => key(p.r) - key(q.r));
    us.forEach(({ u }, c) => {
      u.buildQueue = null; markRetreat(u); ordered(u); u.loose = 0; u.exact = null; u.explore = false;
      enlist(u, id, [ss[c][0], ss[c][1]], [Math.floor(u.x), Math.floor(u.y)]);
      u.grp = grp; u.fs = u.slot; u.gform = form; u.gh = h;
    });
    i = j;
  }
  const fx = cx + hx * mid, fy = cy + hy * mid;
  let near = units[0];
  for (const u of units) if (Math.hypot(u.x - fx, u.y - fy) < Math.hypot(near.x - fx, near.y - fy)) near = u;
  const m = newMarch(id, team, form, slots, fx, fy, hx, hy, Math.min(...units.map(baseSpeed)), units);
  m.face = [hx, hy];
  settle(m, Math.floor(near.x), Math.floor(near.y));
}

// Caminho do líder sem o zigue-zague da grade: pula para o ponto mais
// distante que dá para ver em linha reta (pontos no meio das casas)
function straighten(x, y, path, team) {
  const pts = path.map(([px, py]) => [px + 0.5, py + 0.5]);
  const out = [];
  for (let i = 0; i < pts.length;) {
    let j = i;
    while (j + 1 < pts.length && lineFree(x, y, pts[j + 1][0], pts[j + 1][1], team)) j++;
    out.push(pts[j]); [x, y] = pts[j]; i = j + 1;
  }
  return out;
}

// ---------------------------------------------------------------------
// ANDAR SOLTO (sem formação, padrão do jogador)
// Cada um vai pelo caminho mais curto, no próprio passo. Um cálculo só
// serve o grupo (fieldTo); no fim, cada um tem uma casa própria em volta
// do clique. Ordem de marcha (Gabriel, 27/12): cavalaria na frente, depois
// infantaria, atiradores montados, atiradores a pé, monges e o cerco por último. Quem é de trás e
// passou dos da frente alivia o passo até eles tomarem a dianteira.
// ---------------------------------------------------------------------
// Posição na marcha. null = não entra na ordem (aldeão, bicho manso, carro, elefante:
// lento demais para o exército esperar por ele)
function marchRank(u) {
  const d = DEF[u.type];
  if (u.type === 'villager' || d.tamed || u.type === 'warelephant') return null;
  return d.siege ? 5 : d.heal || d.aura ? 4 : d.rng > 1.5 ? (d.mounted ? 2 : 3) : d.mounted ? 0 : 1;
}
const EASE = 0.55;      // passo de quem espera
const EASE_GAP = 1.2;   // casas que a classe de trás deixa da frente
const EASE_FAR = 12;    // quem vem mais longe que isso é outro grupo: ninguém espera
const EASE_MAX = 45;    // s: teto de espera de cada um numa ordem
const columns = new Map();
let nextColumn = 1;

function pathLength(u) {
  let x = u.x, y = u.y, len = 0;
  for (const [px, py] of u.path) { len += Math.hypot(px + 0.5 - x, py + 0.5 - y); x = px + 0.5; y = py + 0.5; }
  return len;
}

// 4 vezes por segundo: até onde vai cada classe e quem precisa aliviar
function pace(c) {
  if (c.t > G.time - 0.25 && c.t <= G.time) return;
  const dt = c.t < 0 ? 0 : Math.min(0.5, G.time - c.t);
  c.t = G.time;
  const ranks = [[], [], [], [], [], []];
  for (const u of c.members) {
    if (u.dead || u.column !== c.id || u.state !== 'move') { u.hold = 0; c.members.delete(u); continue; }
    if (!u.path || !u.path.length || !u.goal) { u.hold = 0; continue; }
    // quanto falta até a linha do clique (a vaga de trás não conta como atraso)
    const rest = pathLength(u) + (c.x - u.goal[0]) * c.hx + (c.y - u.goal[1]) * c.hy;
    ranks[marchRank(u)].push({ u, rest });
  }
  if (!c.members.size) { columns.delete(c.id); return; }
  let line = -Infinity, slow = Infinity;   // onde está o grosso das classes da frente e o mais lento delas
  for (const list of ranks) {
    for (const { u, rest } of list) {
      const wait = rest < line + EASE_GAP && line - rest < EASE_FAR && (u.waited || 0) < EASE_MAX;
      u.hold = wait ? EASE * Math.min(baseSpeed(u), slow) : 0;
      if (wait) u.waited = (u.waited || 0) + dt;
    }
    if (!list.length) continue;
    const sorted = list.map(e => e.rest).sort((a, b) => a - b);
    line = Math.max(line, sorted[Math.floor(sorted.length * 0.9)]);
    slow = Math.min(slow, ...list.map(e => baseSpeed(e.u)));
  }
}
function looseMove(units, tx, ty) {
  const n = units.length, team = units[0].team;
  const [cx0, cy0] = [units.reduce((a, u) => a + u.x, 0) / n, units.reduce((a, u) => a + u.y, 0) / n];
  const [gx, gy] = freeSpot(tx, ty, new Set());
  // Casas em volta do destino, ligadas a ele a pé (não passa para o outro lado de muralha ou água)
  const seen = new Set([tileIndex(gx, gy)]), queue = [[gx, gy]], spots = [];
  for (let q = 0; q < queue.length && spots.length < n * 1.6 + 8; q++) {
    const [x, y] = queue[q];
    if (!G.blocked[tileIndex(x, y)]) spots.push([x, y]);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (!inBounds(nx, ny) || seen.has(tileIndex(nx, ny)) || isBlocked(nx, ny, team)) continue;
      seen.add(tileIndex(nx, ny)); queue.push([nx, ny]);
    }
  }
  const away = s => Math.hypot(s[0] - gx, s[1] - gy);
  spots.sort((a, b) => away(a) - away(b));
  spots.length = Math.min(spots.length, n);
  while (spots.length < n) spots.push(spots[spots.length % Math.max(1, spots.length)] || [gx, gy]);
  // Casas da frente por ordem de marcha; dentro da classe, quem está na frente fica
  // na frente; lado a lado, sem cruzar
  let hx = gx + 0.5 - cx0, hy = gy + 0.5 - cy0;
  const h = Math.hypot(hx, hy) || 1; hx /= h; hy /= h;
  const fwd = (x, y) => x * hx + y * hy, side = (x, y) => y * hx - x * hy, row = Math.ceil(Math.sqrt(n));
  const inRows = (list, pos, rank = () => 0) => {
    list.sort((a, b) => rank(a) - rank(b) || fwd(...pos(b)) - fwd(...pos(a)));
    const out = [];
    for (let i = 0; i < list.length; i += row) out.push(...list.slice(i, i + row).sort((a, b) => side(...pos(a)) - side(...pos(b))));
    return out;
  };
  const us = inRows([...units], u => [u.x, u.y], u => marchRank(u) ?? 1), ss = inRows(spots, s => s);
  const tileOf = u => tileIndex(Math.floor(u.x), Math.floor(u.y));
  const parent = fieldTo(gx, gy, team, us.map(tileOf), units.every(harmless));
  // Primeiro o trecho comum (o campo vale só até a próxima busca), depois o fim de cada um
  const legs = us.map((u, k) => {
    const spot = ss[k];
    if (farmAt(Math.floor(u.x), Math.floor(u.y)) || farmAt(...spot) || parent(tileOf(u)) === null) return null;
    const near = away(spot) + 2, leg = [];
    let i = tileOf(u), x = i % MAP_SIZE, y = (i / MAP_SIZE) | 0;
    while (Math.hypot(x - gx, y - gy) > near && (i = parent(i)) >= 0) { x = i % MAP_SIZE; y = (i / MAP_SIZE) | 0; leg.push([x, y]); }
    return leg;
  });
  const column = { id: nextColumn++, x: gx, y: gy, hx, hy, t: -1, members: new Set(us.filter(u => marchRank(u) !== null)) };
  // só há ordem se houver pelo menos duas classes
  if (new Set([...column.members].map(marchRank)).size > 1) columns.set(column.id, column);
  us.forEach((u, k) => {
    const [sx, sy] = ss[k];
    Object.assign(u, { column: column.id, hold: 0, waited: 0, state: 'move', target: null, job: null, amove: null, groupSpeed: 0, march: 0, slot: null, goal: [sx, sy], loose: 1, stuckCount: 0, checkTimer: 0, bestD: null, noGain: 0, retry: 0 });
    const leg = legs[k];
    if (leg) {
      const [x, y] = leg.length ? leg[leg.length - 1] : [u.x, u.y];
      const last = findPath(x, y, { x: sx, y: sy }, true, false, team, false, harmless(u));
      u.path = last ? leg.concat(last) : null;
    } else u.path = null;
    if (!u.path) sendTo(u, sx, sy, tx, ty, 0);   // fazenda, outra ilha, sem caminho: busca própria
    u.loose = 1;
  });
}

// Reta livre para um corpo (não só um ponto): não deixa o atalho raspar quina
function wideFree(ax, ay, bx, by, team) {
  const d = Math.hypot(bx - ax, by - ay) || 1, ox = -(by - ay) / d * 0.3, oy = (bx - ax) / d * 0.3;
  return lineFree(ax, ay, bx, by, team) && lineFree(ax + ox, ay + oy, bx + ox, by + oy, team) && lineFree(ax - ox, ay - oy, bx - ox, by - oy, team);
}
// Corta o zigue-zague da grade: pula para um ponto mais à frente que dá para ver em linha reta
function shortcut(u) {
  const p = u.path;
  for (let k = Math.min(6, p.length - 1); k > 0; k = k >> 1) {
    let door = false;
    for (let i = 0; i <= k; i++) if (p[i][2]) door = true;
    if (!door && wideFree(u.x, u.y, p[k][0] + 0.5, p[k][1] + 0.5, mover(u))) { p.splice(0, k); return; }
  }
}
// Empurrado para fora de um atalho: se a reta até o próximo ponto passou a bater em algo, refaz o caminho.
// Passo para a casa vizinha não conta (a diagonal entre duas árvores é caminho válido).
function realign(u) {
  const p = u.path[0];
  if (p[2] || !u.goal || Math.max(Math.abs(Math.floor(u.x) - p[0]), Math.abs(Math.floor(u.y) - p[1])) <= 1 || lineFree(u.x, u.y, p[0] + 0.5, p[1] + 0.5, mover(u))) return;
  const path = findPath(u.x, u.y, { x: u.goal[0], y: u.goal[1] }, true, true, mover(u), false, harmless(u));
  if (path && path.length) { u.path = path; u.aimLen = 0; }
}

// Uma unidade sozinha: caminho próprio até (sx, sy); se não der, até perto de (tx, ty)
function sendTo(u, sx, sy, tx, ty, groupSpeed) {
  u.state = 'move'; u.target = null; u.job = null; u.amove = null;
  u.groupSpeed = groupSpeed; u.march = 0; u.slot = null; u.goal = [sx, sy]; u.column = 0; u.hold = 0;
  u.stuckCount = 0; u.checkTimer = 0; u.bestD = null; u.noGain = 0;
  u.path = findPath(u.x, u.y, { x: sx, y: sy }, true, false, mover(u), false, harmless(u))
        || findPath(u.x, u.y, { x: sx, y: sy, size: 1 }, false, false, mover(u), false, harmless(u))
        || findPath(u.x, u.y, { x: tx, y: ty, size: 1 }, false, true, mover(u), false, harmless(u));   // inalcançável: vai o mais perto possível
  if (!u.path) u.state = 'idle';
}

// Ponto do rastro a "back" casas atrás do líder, deslocado "side" para o lado (Coluna)
function snakePoint(m, side, back) {
  const t = m.trail, k = Math.max(0, t.length - 1 - Math.round(Math.max(0, back) / CRUMB));
  const [x, y] = t[k], [nx, ny] = k + 1 < t.length ? t[k + 1] : [x + m.hx, y + m.hy];
  const d = Math.hypot(nx - x, ny - y) || 1, fx = (nx - x) / d, fy = (ny - y) / d;
  return [x - fy * side, y + fx * side];
}

// Para onde a unidade deve ir agora
function aimOf(m, u) {
  if (m.done) return u.exact || [u.goal[0] + 0.5, u.goal[1] + 0.5];
  if (m.snake) {
    const p = snakePoint(m, u.slot[0], u.slot[1]);
    // Vaga atrás de quem já está à frente dela: espera a fila passar em vez de recuar
    if ((p[0] - u.x) * m.hx + (p[1] - u.y) * m.hy < -0.3) return [u.x, u.y];
    if (tileFree(p[0], p[1], m.team)) return p;
    const c = snakePoint(m, 0, u.slot[1]);
    return tileFree(c[0], c[1], m.team) ? c : [u.x, u.y];   // a fila ainda não chegou ali: espera
  }
  // Vaga no obstáculo: chega para o meio só o necessário e, quanto mais
  // chega, mais fica para trás (o grupo vira um funil numa passagem estreita
  // em vez de embolar); se não houver lugar livre, segue o rastro do líder
  const s0 = u.slot[0];
  for (let side = s0, k = 0; k < 40; k++) {
    const [ox, oy] = rotate(m.hx, m.hy, side, u.slot[1] + Math.abs(s0 - side));
    if (tileFree(m.x + ox, m.y + oy, m.team)) return [m.x + ox, m.y + oy];
    if (Math.abs(side) < 0.01) break;
    side = Math.abs(side) <= 0.5 ? 0 : side - Math.sign(side) * 0.5;
  }
  const k = Math.max(0, m.trail.length - 1 - Math.round(Math.max(0, u.slot[1] + Math.abs(s0)) / CRUMB));
  return m.trail[k];
}

// Anda o líder (uma vez por quadro) e ajusta o ritmo de quem ficou para trás
function advance(m, dt) {
  if (m.t === G.time) return;
  m.t = G.time; m.age += dt;
  // Quem morreu, parou ou recebeu outra ordem sai já: sem vaga nem destino, travava o grupo todo ao chegar
  for (const u of m.members) if (u.dead || u.march !== m.id || u.state !== 'move') m.members.delete(u);
  if (!m.members.size) { marches.delete(m.id); return; }
  m.lagT -= dt;
  if (m.lagT <= 0) {
    m.lagT = 0.25;
    let late = 0;
    for (const u of m.members) { const [x, y] = aimOf(m, u); if (Math.hypot(x - u.x, y - u.y) > LAG) late++; }
    const f = late / m.members.size;
    // O líder sai andando enquanto o grupo se arruma; só segura o passo se
    // mais da metade ficou para trás (passagem estreita)
    m.pace = f > 0.5 ? 0.5 : 1;
  }
  // Demorou demais (algo travou o grupo): cada um segue sozinho até a vaga final
  if (m.age > m.limit) {
    marches.delete(m.id);
    for (const u of m.members) sendTo(u, u.goal[0], u.goal[1], u.goal[0], u.goal[1], 0);
    return;
  }
  if (m.done) return;
  let step = m.speed * m.pace * dt;
  while (step > 0 && m.path.length) {
    const [px, py] = m.path[0], dx = px - m.x, dy = py - m.y, d = Math.hypot(dx, dy);
    if (d <= step) { m.x = px; m.y = py; step -= d; m.path.shift(); }
    else { m.x += dx / d * step; m.y += dy / d * step; step = 0; }
  }
  const last = m.trail[m.trail.length - 1];
  if (Math.hypot(m.x - last[0], m.y - last[1]) >= CRUMB) { m.trail.push([m.x, m.y]); if (m.trail.length > m.trailMax) m.trail.shift(); }
  // Gira a formação aos poucos para onde o caminho vai: as pontas de uma
  // formação larga não conseguem girar rápido
  const look = m.path[0];
  if (look) {
    const want = Math.atan2(look[1] - m.y, look[0] - m.x), now = Math.atan2(m.hy, m.hx);
    let da = want - now;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    if (Math.hypot(look[0] - m.x, look[1] - m.y) > 0.3) {
      const a = now + Math.max(-m.turn * dt, Math.min(m.turn * dt, da));
      m.hx = Math.cos(a); m.hy = Math.sin(a);
    }
  }
  if (!m.path.length) { m.done = true; settle(m); }
}

// Chegou: a vaga final de cada um é a vaga de agora (do jeito que a
// formação está virada), numa casa livre só dela
function settle(m, ex = Math.floor(m.x), ey = Math.floor(m.y)) {
  if (m.face) [m.hx, m.hy] = m.face;
  const used = new Set();
  // Casas que dá para alcançar a pé a partir do ponto final (vaga do outro
  // lado da água ou dentro da mata fechada não serve)
  const R = Math.ceil(m.half + m.maxBack) + 10;
  const reach = new Set([tileIndex(ex, ey)]), queue = [[ex, ey]];
  for (let q = 0; q < queue.length; q++) {
    const [x, y] = queue[q];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, i = tileIndex(nx, ny);
      if (Math.max(Math.abs(nx - ex), Math.abs(ny - ey)) > R || reach.has(i) || isBlocked(nx, ny, m.team)) continue;
      reach.add(i); queue.push([nx, ny]);
    }
  }
  const list = [...m.members].filter(u => u.slot).sort((a, b) => a.slot[1] - b.slot[1] || Math.abs(a.slot[0]) - Math.abs(b.slot[0]));
  for (const u of list) {
    const [ox, oy] = rotate(m.hx, m.hy, u.slot[0], u.slot[1]);
    const [px, py] = m.snake ? snakePoint(m, u.slot[0], u.slot[1]) : [m.x + ox, m.y + oy];
    const g = freeSpot(Math.floor(px), Math.floor(py), used, reach);
    used.add(tileIndex(g[0], g[1]));
    u.goal = g; u.path = null;
    // Grupo formado: para no ponto exato da vaga (a casa arredondada entortaria a formação)
    u.exact = m.face && tileFree(px, py, m.team) && reach.has(tileIndex(Math.floor(px), Math.floor(py))) ? [px, py] : null;
  }
}

function marchStep(u, m, dt) {
  advance(m, dt);
  if (!marches.has(m.id)) return;
  const [gx, gy] = aimOf(m, u);
  const dx = gx - u.x, dy = gy - u.y, d = Math.hypot(dx, dy);
  aims.set(u, [dx, dy]);
  if (m.done && d < 0.08) { u.x = gx; u.y = gy; stopMoving(u); return; }
  // Desvio calculado (a reta estava bloqueada): segue até acabar ou até
  // a reta até a vaga ficar livre (conferido a cada 0,5 s)
  if (u.path && u.path.length) {
    u.detour -= dt;
    if (u.detour <= 0) { u.detour = DETOUR_CHECK; if (lineFree(u.x, u.y, gx, gy, mover(u))) u.path = null; }
    if (u.path && !followPath(u, dt)) { u.blockT = 0; return; }
  }
  u.path = null;
  if (d < 0.03) return;   // na vaga, esperando o líder
  const s = Math.min(d, baseSpeed(u) * roped(u) * dt), sx = dx / d * s, sy = dy / d * s;
  faceTowards(u, dx, dy);
  if (stepFree(u.x, u.y, u.x + sx, u.y + sy, mover(u))) { u.blockT = 0; u.x += sx; u.y += sy; u.walking = true; return; }
  // Encostou num obstáculo: desliza pelo lado livre, mas só um instante. Colado
  // numa muralha com a vaga do outro lado (portão entre torres), o deslize
  // "funciona" para sempre sem chegar a lugar nenhum e o desvio nunca era calculado.
  if ((u.blockT = (u.blockT || 0) + dt) < SLIDE_MAX) {
    if (Math.abs(sx) > 1e-4 && stepFree(u.x, u.y, u.x + sx, u.y, mover(u))) { u.x += sx; u.walking = true; return; }
    if (Math.abs(sy) > 1e-4 && stepFree(u.x, u.y, u.x, u.y + sy, mover(u))) { u.y += sy; u.walking = true; return; }
  }
  // Preso: calcula um desvio (poucos por quadro, para não engasgar)
  if (budgetT !== G.time) { budgetT = G.time; budget = ASTAR_PER_FRAME; }
  if (budget <= 0 || G.time < (u.repathAt || 0)) return;
  budget--;
  u.path = findPath(u.x, u.y, { x: Math.floor(gx), y: Math.floor(gy) }, true, true, mover(u), false, harmless(u));
  u.detour = DETOUR_CHECK;
  if (!u.path || u.path.length < 2) u.repathAt = G.time + 1;   // não achou desvio: tenta de novo daqui a 1 s
}

// Atualiza uma unidade no estado 'move'
export function updateMove(u, dt) {
  if (u.march) {
    const m = marches.get(u.march);
    if (m && m.members.has(u)) { marchStep(u, m, dt); checkStuck(u, dt, m); return; }
    // Grupo acabou (ou partida carregada): segue sozinha até a vaga final
    if (u.goal && !u.amove) { sendTo(u, u.goal[0], u.goal[1], u.goal[0], u.goal[1], 0); if (u.state !== 'move') return; }
    u.march = 0;
  }
  const column = u.column && columns.get(u.column);
  if (column && column.members.has(u)) pace(column);
  else u.hold = 0;
  if (u.loose && u.path && u.path.length) {
    if (u.path.length !== u.aimLen) { if (u.path.length > 1) shortcut(u); u.aimLen = u.path.length; }
    if (!(u.steerT > G.time)) { u.steerT = G.time + 0.2; realign(u); }
  }
  if (followPath(u, dt)) {
    // Algo foi construído na frente (ou o caminho acabou antes): tenta de novo até 3 vezes
    if (u.loose && u.goal && Math.hypot(u.goal[0] + 0.5 - u.x, u.goal[1] + 0.5 - u.y) > 1.2 && (u.retry = (u.retry || 0) + 1) <= 3) {
      u.path = findPath(u.x, u.y, { x: u.goal[0], y: u.goal[1] }, true, true, mover(u), false, harmless(u));
      if (u.path && u.path.length) return;
    }
    stopMoving(u); return;
  }
  checkStuck(u, dt, null);
}

// A cada 0,6 s confere se andou. Se ficou travada perto do destino, para ali.
function checkStuck(u, dt, m) {
  u.checkTimer += dt;
  if (u.checkTimer < 0.6) return;
  u.checkTimer = 0;
  const moved = Math.hypot(u.x - (u.lastX ?? u.x), u.y - (u.lastY ?? u.y));
  u.lastX = u.x; u.lastY = u.y;
  // Perto do destino e sem chegar mais perto em 3,6 s (ex.: duas unidades
  // querendo a mesma casa ficavam girando uma em volta da outra): para ali
  const end = m ? (m.done ? u.goal : null) : (u.path && u.path.length ? u.path[u.path.length - 1] : u.goal);
  if (end) {
    const d = Math.hypot(end[0] + 0.5 - u.x, end[1] + 0.5 - u.y);
    if (d < (u.bestD ?? 1e9) - 0.2) { u.bestD = d; u.noGain = 0; }
    else if (++u.noGain >= 6 && d < 1.5) { stopMoving(u); return; }
  }
  u.stuckCount = moved < 0.15 ? u.stuckCount + 1 : 0;
  if (u.stuckCount < 3) return;
  if (m) { if (m.done && Math.hypot(u.goal[0] + 0.5 - u.x, u.goal[1] + 0.5 - u.y) < 2.5) stopMoving(u); }
  else if (u.path && u.path.length <= 3) stopMoving(u);
}
function stopMoving(u) { u.post = null; u.resume = null; u.bestD = null; u.noGain = 0; u.state = 'idle'; u.path = null; u.groupSpeed = 0; u.stuckCount = 0; u.amove = null; u.march = 0; u.slot = null; u.goal = null; u.loose = 0; u.column = 0; u.hold = 0; u.exact = null; }

// ---------------------------------------------------------------------
// COLISÃO SUAVE ENTRE UNIDADES
// - duas andando: desviam de lado (deslizam uma pela outra);
// - uma andando e outra parada: a parada sai da frente;
// - quem está trabalhando (coletando/construindo) não é empurrado.
// ---------------------------------------------------------------------
const UNIT_RADIUS = 0.45;
// Quem é maior na tela ocupa mais chão (chefe egípcio traz o próprio raio)
const radiusOf = d => d.radius || (d.mounted || d.big || d.siege ? 0.7 : UNIT_RADIUS);

function shove(u, x, y) {
  if (!x && !y) return;
  const nx = u.x + x, ny = u.y + y;
  if (stepFree(u.x, u.y, nx, ny, mover(u))) { u.x = nx; u.y = ny; }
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
    const k = DEF[us[i].type].radius ? 2 : 1;   // raio grande alcança duas casas
    for (let y = Math.max(0, y0 - k); y <= Math.min(N - 1, y0 + k); y++)
      for (let x = Math.max(0, x0 - k); x <= Math.min(N - 1, x0 + k); x++)
        for (let j = cellHead[y * N + x]; j !== -1; j = cellNext[j]) if (j > i) near.push(j);
    if (near.length > 1) near.sort((p, q) => p - q);
    for (const j of near) separatePair(us[i], us[j], dt);
  }
}

// Lado (+1/-1, ao longo de (-ny, nx)) para onde fica a vaga da unidade
function sideToAim(u, nx, ny) {
  const a = aims.get(u);
  if (!a) return 0;
  const v = -ny * a[0] + nx * a[1];
  if (Math.abs(v) > 0.05 * Math.hypot(a[0], a[1])) return Math.sign(v);
  // De frente um para o outro: cada um passa pela própria direita
  return Math.sign(-ny * a[1] - nx * -a[0]) || 1;
}

// Direção em que a unidade está indo agora (pelo próximo ponto do caminho)
function heading(u) {
  const p = u.path && u.path[0];
  if (!p) return null;
  const dx = p[0] + 0.5 - u.x, dy = p[1] + 0.5 - u.y, d = Math.hypot(dx, dy);
  return d > 0.01 ? [dx / d, dy / d] : null;
}

function separatePair(a, b, dt) {
  const A = DEF[a.type], B = DEF[b.type];
  let dx = b.x - a.x, dy = b.y - a.y;
  const room = (radiusOf(A) + radiusOf(B)) / 2;
  if (dx >= room || -dx >= room || dy >= room || -dy >= room) return;   // a maioria dos vizinhos: descarta sem raiz quadrada
  if (A.fly || B.fly) return;   // Falcão voa: não colide
  if (A.boat || B.boat) return;   // barco anda na água, longe da gente
  let d = Math.hypot(dx, dy);
  if (d >= room) return;
  if (d < 0.001) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; d = Math.hypot(dx, dy); }
  const nx = dx / d, ny = dy / d, overlap = (room - d) / 2;

  if (a.march && a.march === b.march && a.state === 'move' && b.state === 'move') {
    // Mesmo grupo: cada um desliza para o lado da PRÓPRIA vaga. Antes os dois
    // deslizavam sempre em sentidos opostos, o que fazia o grupo girar.
    const s = Math.min(overlap, dt * 1.0), w = Math.min(overlap, dt * 0.8);
    const sa = sideToAim(a, nx, ny) * w, sb = sideToAim(b, nx, ny) * w;
    shove(a, -nx * s - ny * sa, -ny * s + nx * sa);
    shove(b, nx * s - ny * sb, ny * s + nx * sb);
  } else if (a.walking && b.walking) {
    const s = Math.min(overlap, dt * 0.8), ha = heading(a), hb = heading(b);
    if (ha && hb && ha[0] * hb[0] + ha[1] * hb[1] > -0.3) {
      // Vão para o mesmo lado: só se afastam. O desvio de lado dos dois, em
      // sentidos opostos, fazia um rodear o outro enquanto os dois andavam.
      shove(a, -nx * s, -ny * s);
      shove(b, nx * s, ny * s);
    } else {
      // De frente (ou sem direção): cada um passa pelo seu lado
      const sx = -ny * s, sy = nx * s;
      shove(a, -sx - nx * s * 0.3, -sy - ny * s * 0.3);
      shove(b, sx + nx * s * 0.3, sy + ny * s * 0.3);
    }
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

// ---------------------------------------------------------------------
// CAMINHO DEPOIS QUE UM BLOQUEIO CAI (decisão de 14/12): quando some um
// prédio, muralha ou portão (kill guarda o lote em G.freed), refaz só os
// caminhos que podem encurtar: os que dão uma volta maior que ir reto até
// o lote liberado e de lá ao fim (elipse). O fim do caminho continua o
// mesmo; o novo só entra se for mais curto. Quem está lutando já refaz o
// caminho a cada 1 s. No máximo REPATH_MAX buscas por bloqueio.
// ---------------------------------------------------------------------
const REPATH_MAX = 60;
const lenOf = (x, y, pts) => { let d = 0; for (const [px, py] of pts) { d += Math.hypot(px - x, py - y); x = px; y = py; } return d; };
const toRect = (x, y, r) => Math.hypot(Math.max(r.x - x, 0, x - (r.x + r.size)), Math.max(r.y - y, 0, y - (r.y + r.size)));
const toRectFrom = (x, y, ex, ey, r) => toRect(x, y, r) + toRect(ex, ey, r);
export function repathFreed() {
  const rects = G.freed; G.freed = null;
  let budget = REPATH_MAX * rects.length;
  const helps = (x, y, ex, ey, len) => rects.some(r => toRectFrom(x, y, ex, ey, r) + 1.5 < len);
  for (const u of G.units) {
    if (budget <= 0) break;
    if (u.dead || u.state === 'attack' || !u.path || u.path.length < 2) continue;
    const tiles = u.path.map(([px, py]) => [px + 0.5, py + 0.5]), [ex, ey] = tiles[tiles.length - 1];
    const len = lenOf(u.x, u.y, tiles);
    if (!helps(u.x, u.y, ex, ey, len)) continue;
    budget--;
    const p = findPath(u.x, u.y, { x: Math.floor(ex), y: Math.floor(ey) }, true, false, mover(u), false, harmless(u));
    if (p && p.length && lenOf(u.x, u.y, p.map(([px, py]) => [px + 0.5, py + 0.5])) < len - 1) { u.path = p; u.detour = DETOUR_CHECK; }
  }
  for (const m of marches.values()) {
    if (budget <= 0) break;
    if (m.done || m.path.length < 1) continue;
    const [ex, ey] = m.path[m.path.length - 1], len = lenOf(m.x, m.y, m.path);
    if (!helps(m.x, m.y, ex, ey, len)) continue;
    budget--;
    const p = findPath(Math.floor(m.x), Math.floor(m.y), { x: Math.floor(ex), y: Math.floor(ey) }, true, true, m.team);
    if (!p || !p.length) continue;
    const lp = straighten(m.x, m.y, p, m.team);
    if (lenOf(m.x, m.y, lp) < len - 1) m.path = lp;
  }
}
