// =====================================================================
// CAÇA: animais do mapa (lista própria G.fauna, kind 'a', team 2)
//   - Pacífico (veado, coelho, gazela): só foge, em rajada curta (depois cansa); a gazela foge em manada.
//     O javali jovem nasce com a mãe (`mother`): se ele apanha, ela ataca.
//   - Reativo (javali, alce, camelo, urso, búfalo, elefante): parado; revida se apanha, e os da mesma espécie por
//     perto também (`herd`: a manada inteira, mesmo espalhada).
//   - Rebanho (ovelha, cabra: `flock`): pacífico, um por lado perto da Base, com reposição própria (G.faunaFlock).
//   - Agressivo (lobo, leão, tigre, pantera): ataca primeiro quem chega perto, em matilha; tem território
//     (volta para casa se o alvo foge longe) e não entra perto de prédios. Tigre e pantera ficam de tocaia
//     (`stalk`, a.hid): na névoa só aparecem de perto, mas rugem antes (growl).
//     Crocodilo (`swim`): vive em lago grande e rio, à beira; ataca quem passa na margem, sai no máximo 1 casa da água.
//   Morto, o animal vira uma Carcaça (recurso `carcass`, comida) que o aldeão coleta
//   como qualquer recurso. A carcaça estraga se ninguém coleta (FAUNA.rot s).
//   Não é um time: tropa em Defensiva só reage a agressivo (nearestThreat em combat.js).
// Nasce depois do mapa (initFauna), nunca dentro de generateMap: o mapa não muda.
// =====================================================================
import { ANIMALS, BEAST, FAUNA, WILDLIFE, MAP_SIZE, DEF, BUILDINGS, RESOURCES } from './config.js';
import { pocket } from './passagem.js';
import { G, tileIndex, inBounds, isBlocked, stepFree, aiTeam } from './state.js';
import { addResource, removeResource } from './entities.js';
import { findPath, sameLand } from './pathfinding.js';
import { waterBodies } from './pesca.js';
import { MAP_TYPES } from './map.js';
import { damage, teamSees } from './combat.js';
import { moveUnits, ordered } from './movement.js';
import { canSee, tileVisible, fogOn } from './fog.js';
import { toast } from './ui.js';
import { animalName } from './civ.js';
import { sfx } from './audio.js';
import { hint } from './dicas.js';
import { isBeast } from './feras.js';
import { guardHurt, guardDead, guardOrder } from './reliquias.js';

export const isWild = e => !!e && e.kind === 'a';
export const catOf = a => ANIMALS[a.type].cat;
const rand = (a, b) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const rolls = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));

// ---------- onde fica prédio (predador não entra) ----------
// Casas a menos de FAUNA.predatorKeepOut de qualquer prédio (muralha, portão e fazenda não contam)
let safe = null, safeT = 0;
function refreshSafe() {
  const N = MAP_SIZE, r = FAUNA.predatorKeepOut;
  if (!safe || safe.length !== N * N) safe = new Uint8Array(N * N); else safe.fill(0);
  for (const b of G.buildings) {
    if (b.dead || b.wall || b.gate || b.walkable) continue;
    const cx = b.x + b.size / 2, cy = b.y + b.size / 2, reach = r + b.size / 2;
    for (let y = Math.max(0, Math.floor(cy - reach)); y <= Math.min(N - 1, Math.ceil(cy + reach)); y++)
      for (let x = Math.max(0, Math.floor(cx - reach)); x <= Math.min(N - 1, Math.ceil(cx + reach)); x++)
        if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= reach) safe[y * N + x] = 1;
  }
}
const isSafe = (x, y) => !!safe && safe[Math.floor(y) * MAP_SIZE + Math.floor(x)] === 1;

// ---------- criar e remover ----------
export function addAnimal(type, x, y, gid = 0) {
  const d = ANIMALS[type], i = tileIndex(Math.floor(x), Math.floor(y));
  const a = {
    id: G.nextId++, kind: 'a', type, team: 2, x, y, hp: d.hp, maxHp: d.hp, face: Math.random() < 0.5 ? 1 : -1,
    state: 'idle', target: null, home: { x, y }, cd: 0, thinkT: Math.random() * 0.5, gid,
    hid: !!d.stalk, flees: 0, scareT: -99, tiredUntil: 0, relOf: G.rel[i], stuck: 0,
  };
  G.fauna.push(a);
  return a;
}

// Casa onde dá para ficar: terra livre, no mesmo nível do relevo (animal não sobe rampa)
function landOk(x, y, rel = 0) {
  if (!inBounds(x, y)) return false;
  const i = tileIndex(x, y);
  return !G.blocked[i] && !G.objectAt[i] && G.tile[i] !== 1 && G.tile[i] !== 4 && G.rel[i] === rel;
}
const bases = () => G.buildings.filter(b => DEF[b.type].base && !b.dead);
const baseGap = (x, y) => bases().reduce((m, b) => Math.min(m, Math.hypot(x - (b.x + b.size / 2), y - (b.y + b.size / 2)) - b.size / 2), 1e9);

// Sorteia uma casa boa (longe de Bases; `near` = só entre dmin e dmax de uma Base)
// `wood` = no meio do mato (5+ árvores a 3 casas), se houver; `near.unit` = só na mesma terra dessa unidade
const inWood = (x, y) => { let n = 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (inBounds(x + i, y + j)) { const o = G.objectAt[tileIndex(x + i, y + j)]; if (o && o.type === 'tree') n++; } return n >= 5; };
// `top` = no alto do platô (nível 1), se houver
function pickSpot(minGap, near = null, wood = false, top = false) {
  const N = MAP_SIZE, bs = bases();
  for (let t = 0; t < 400; t++) {
    let x, y;
    if (near) { const ang = Math.random() * Math.PI * 2, d = rand(near.dmin, near.dmax); x = Math.floor(near.base.x + near.base.size / 2 + Math.cos(ang) * d); y = Math.floor(near.base.y + near.base.size / 2 + Math.sin(ang) * d); }
    else { x = Math.floor(Math.random() * N); y = Math.floor(Math.random() * N); }
    if (!landOk(x, y, top && t < 320 ? 1 : 0) || baseGap(x + 0.5, y + 0.5) < minGap) continue;
    if (near && near.unit && !sameLand(near.unit, { x: x + 0.5, y: y + 0.5 })) continue;
    if (pocket(x, y) || (wood && t < 320 && !inWood(x, y))) continue;   // (clareira escondida não tem bicho)
    if (bs.length && minGap > 15 && baseGap(x + 0.5, y + 0.5) < FAUNA.minBaseDist) continue;
    return [x, y];
  }
  return null;
}

// ---------- água do crocodilo ----------
const isWater = (x, y) => inBounds(Math.floor(x), Math.floor(y)) && G.tile[tileIndex(Math.floor(x), Math.floor(y))] === 1;
const nearLand = (x, y) => waterBodies().dist[tileIndex(Math.floor(x), Math.floor(y))] === 1;
const nearWater = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (isWater(x + i, y + j)) return true; return false; };
// Lago ou rio com FAUNA.minLake casas ou mais. Nos mapas de Mar, só a água que não toca a borda (é a doce)
const fresh = b => b.size >= FAUNA.minLake && !(b.sea && G.map && MAP_TYPES[G.map.type] && MAP_TYPES[G.map.type].sea);
// Casa de água doce encostada na terra; `near` = a mais perto desse ponto (até 20 casas), senão sorteia longe das Bases
const openShore = (x, y) => { let n = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (landOk(x + i, y + j)) n++; return n >= 7; };   // margem aberta, não tapada de mata
function pickShore(near = null) {
  const w = waterBodies(), N = MAP_SIZE, out = [];
  for (const b of w.list) if (fresh(b)) for (const i of b.tiles) if (w.dist[i] === 1 && !G.objectAt[i]) {
    const x = i % N, y = Math.floor(i / N);
    if ((near ? Math.hypot(x - near.x, y - near.y) < 20 : baseGap(x + 0.5, y + 0.5) >= FAUNA.minBaseDist) && openShore(x, y)) out.push([x, y]);
  }
  if (near) return out.sort((p, q) => Math.hypot(p[0] - near.x, p[1] - near.y) - Math.hypot(q[0] - near.x, q[1] - near.y))[0] || null;
  return out[Math.floor(Math.random() * out.length)] || null;
}

function spawnGroup(type, x, y, size = 0) {
  if (ANIMALS[type].swim) return isWater(x, y) ? [addAnimal(type, x, y, G.nextId++)] : [];
  const rel = G.rel[tileIndex(Math.floor(x), Math.floor(y))], d = ANIMALS[type], n = size || rolls(MAP_SIZE <= 48 && d.groupSmall || d.group), gid = G.nextId++, out = [];
  for (let k = 0; k < n; k++) {
    for (let t = 0; t < 12; t++) {
      const px = x + rand(-2, 2), py = y + rand(-2, 2);
      if (landOk(Math.floor(px), Math.floor(py), rel) && !out.some(o => Math.hypot(o.x - px, o.y - py) < 0.8)) { out.push(addAnimal(type, px, py, gid)); break; }
    }
  }
  if (!out.length && d.tame?.beast && landOk(Math.floor(x), Math.floor(y), rel)) out.push(addAnimal(type, x, y, gid));   // mata fechada em volta: fica na própria casa
  if (d.mother && out.length) out.push(addAnimal(d.mother, x, y, gid));   // filhotes nascem com a mãe
  return out;
}

// Começo da partida: grupos em pares espelhados (como o resto dos recursos). `level` = off|few|normal|many.
// Os bichos dependem do tipo de mapa (WILDLIFE em config.js). Um grupo pacífico nasce perto de cada Base
// (14–26 casas), para a caça ajudar na Era I.
export function initFauna(level = 'normal', aggressive = true) {
  G.fauna = []; G.faunaOn = level; G.faunaAgg = aggressive; G.faunaWant = {}; G.faunaNear = null; G.faunaFlock = null; G.faunaBeasts = null;
  if (level === 'off' || !FAUNA.amount[level]) return;
  const k = FAUNA.amount[level] * Math.pow(MAP_SIZE / 48, 1.5), N = MAP_SIZE, fair = !G.map || G.map.fair;
  const bs = bases(), wild = WILDLIFE[G.map && G.map.type] || WILDLIFE.lakes;
  const twin = (type, [x, y]) => { const mx = N - 1 - x, my = N - 1 - y; return (mx !== x || my !== y) && (ANIMALS[type].swim ? isWater(mx, my) : landOk(mx, my)) ? [mx, my] : null; };
  const put = (type, spot) => {
    if (!spot) return;
    spawnGroup(type, spot[0] + 0.5, spot[1] + 0.5);
    const m = fair && !ANIMALS[type].single && twin(type, spot);
    if (m) spawnGroup(type, m[0] + 0.5, m[1] + 0.5);
  };
  for (const [type, per48] of Object.entries(wild)) {
    const d = ANIMALS[type];
    if (!d || d.cat === 'aggressive' && !aggressive) continue;   // (`base`, `near` e `flock` não são bichos)
    const pairs = d.single ? 1 : Math.max(d.cat === 'aggressive' && per48 >= 1 ? 1 : 0, Math.round(per48 * k / (fair ? 2 : 1)));
    const pick = () => d.swim ? pickShore() : pickSpot(d.cat === 'aggressive' ? FAUNA.minBaseDist : 12, null, d.wood);
    for (let i = 0; i < pairs; i++) {
      let spot = pick();
      for (let t = 0; t < 20 && fair && d.tame?.beast && spot && !twin(type, spot); t++) spot = pick();   // fera domável: a mesma quantidade dos dois lados
      put(type, spot);
    }
  }
  // um grupo pacífico perto de cada Base
  const by = (b, dmin, dmax) => spotNear(b, dmin, dmax);
  if (fair && bs[0]) put(wild.base, by(bs[0], 14, 26));
  else for (const b of bs) { const s = by(b, 14, 26); if (s) spawnGroup(wild.base, s[0] + 0.5, s[1] + 0.5); }
  initNear(wild.near, fair);
  initFlock(wild.flock, fair);
  for (const a of G.fauna) if (ANIMALS[a.type].cat !== 'aggressive' && !ANIMALS[a.type].once && !ANIMALS[a.type].flock) G.faunaWant[a.type] = (G.faunaWant[a.type] || 0) + 1;
  const want = {};   // feras que não estão em faunaWant (o urso, reativo, já repõe por lá)
  for (const a of G.fauna) if (isBeast(a) && catOf(a) === 'aggressive') want[a.type] = (want[a.type] || 0) + 1;
  G.faunaBeasts = { want, t: null };
  refreshSafe();
}
// Leão, tigre e pantera: morto ou domado, volta outro BEAST.back s depois, um por vez, longe das Bases e da vista
function respawnBeast() {
  const F = G.faunaBeasts;
  if (!F) return;
  const lack = Object.keys(F.want).filter(k => G.fauna.filter(a => a.type === k).length < F.want[k]);
  if (!lack.length) { F.t = null; return; }
  if (F.t == null) { F.t = G.time + BEAST.back; return; }
  if (G.time < F.t) return;
  F.t = null;
  const type = lack[Math.floor(Math.random() * lack.length)];
  for (let t = 0; t < 20; t++) {
    const s = pickSpot(FAUNA.minBaseDist, null, ANIMALS[type].wood);
    if (!s || isSafe(s[0], s[1]) || (fogOn() && tileVisible(s[0] + 0.5, s[1] + 0.5))) continue;
    addAnimal(type, s[0] + 0.5, s[1] + 0.5, G.nextId++);
    return;
  }
}

// Lugar a dmin–dmax casas da Base, na mesma terra dela
const spotNear = (b, dmin, dmax, gap = 10, top = false) => pickSpot(gap, { base: b, dmin, dmax, unit: G.units.find(u => u.team === b.team) }, false, top);
const nearSpot = b => spotNear(b, 20, 30) || spotNear(b, 12, 45) || spotNear(b, 7, 14, 4);   // (a última: ilha pequena demais)
// Elefantes: metade dos grupos para cada lado, também no Livre. O 1º grupo perto da Base, os outros mais para o meio do mapa.
function initNear(type, fair) {
  const P = FAUNA.near[MAP_SIZE], bs = bases(), N = MAP_SIZE;
  G.faunaNear = null;
  if (!type || !P || bs.length < 2) return;
  const far = Math.hypot(bs[0].x - bs[1].x, bs[0].y - bs[1].y) / 2;
  const put = (s, team) => spawnGroup(type, s[0] + 0.5, s[1] + 0.5, P.size).forEach(a => { a.side = team; });
  for (let k = 0; k < P.groups / 2; k++) {
    const spot = b => (k && spotNear(b, far * 0.6, far)) || nearSpot(b), s = spot(bs[0]);
    if (s) put(s, bs[0].team);
    const m = s && [N - 1 - s[0], N - 1 - s[1]], o = fair && m && landOk(...m) ? m : spot(bs[1]);
    if (o) put(o, bs[1].team);
  }
  G.faunaNear = { type, want: G.fauna.filter(a => a.type === type).length, side: 0, t: G.time + P.back };
}
function respawnNear() {
  const F = G.faunaNear, P = FAUNA.near[MAP_SIZE];
  if (!F || !P) return;
  if (G.fauna.filter(a => a.type === F.type).length >= F.want) { F.t = G.time + P.back; return; }   // o relógio só corre com falta
  if (G.time < F.t) return;
  const b = bases().find(o => o.team === F.side);
  for (let t = 0; b && t < 8; t++) {
    const s = nearSpot(b);
    if (!s || (fogOn() && tileVisible(s[0] + 0.5, s[1] + 0.5))) continue;
    addAnimal(F.type, s[0] + 0.5, s[1] + 0.5, G.nextId++).side = F.side;
    break;
  }
  F.side = 1 - F.side; F.t = G.time + P.back;
}

// Rebanho (ovelha ou cabra): um por lado em todo mapa, também no Livre. Quem falta volta a nascer junto do rebanho;
// se não sobrou nenhum, perto da Base daquele lado.
// Serve para o rebanho: cabe em volta (15 das 25 casas livres) e dá para chegar a pé (não é clareira fechada por mata)
function flockOk(b, s) {
  const rel = G.rel[tileIndex(...s)], u = G.units.find(o => o.team === b.team);
  let n = 0;
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (landOk(s[0] + i, s[1] + j, rel)) n++;
  return n >= 15 && (!u || !!findPath(u.x, u.y, { x: s[0], y: s[1], size: 1 }));
}
function flockSpot(b, top) {
  for (const [dmin, dmax, gap, high] of [[15, 30, 10, top], [12, 45, 10, false], [6, 16, 4, false]])
    for (let t = 0; t < 12; t++) { const s = spotNear(b, dmin, dmax, gap, high); if (!s) break; if (flockOk(b, s)) return s; }
  return null;
}
function initFlock(type, fair) {
  const bs = bases(), N = MAP_SIZE, top = type && ANIMALS[type].top;
  if (!type || bs.length < 2) return;
  const want = [0, 0], put = (s, team) => spawnGroup(type, s[0] + 0.5, s[1] + 0.5).forEach(a => { a.side = team; want[team]++; });
  const s = flockSpot(bs[0], top), m = s && [N - 1 - s[0], N - 1 - s[1]];
  if (s) put(s, bs[0].team);
  const o = fair && m && landOk(...m, G.rel[tileIndex(...s)]) && flockOk(bs[1], m) ? m : flockSpot(bs[1], top);
  if (o) put(o, bs[1].team);
  G.faunaFlock = { type, want, t: null };
}
function respawnFlock() {
  const F = G.faunaFlock;
  if (!F) return;
  const of = side => G.fauna.filter(a => a.type === F.type && a.side === side), sides = [0, 1].filter(k => of(k).length < F.want[k]);
  if (!sides.length) { F.t = null; return; }
  if (F.t == null) { F.t = G.time + rand(...FAUNA.respawn); return; }
  if (G.time < F.t) return;
  F.t = null;
  const side = sides[Math.floor(Math.random() * sides.length)], mate = of(side)[0], b = bases().find(o => o.team === side);
  for (let t = 0; b && t < 12; t++) {
    const s = mate ? [Math.floor(mate.x + rand(-4, 4)), Math.floor(mate.y + rand(-4, 4))] : flockSpot(b, ANIMALS[F.type].top);
    if (!s || !landOk(s[0], s[1], mate ? mate.relOf : inBounds(...s) ? G.rel[tileIndex(...s)] : 0) || (fogOn() && tileVisible(s[0] + 0.5, s[1] + 0.5))) continue;
    addAnimal(F.type, s[0] + 0.5, s[1] + 0.5, mate ? mate.gid : G.nextId++).side = side;
    return;
  }
}

// Debug mestre: gera um grupo do tipo no ponto (sem as regras de distância das Bases)
export function spawnDebug(type, x, y) {
  if (G.faunaOn == null) { G.faunaOn = 'normal'; G.faunaAgg = true; G.faunaWant = {}; }
  if (ANIMALS[type].swim) { const s = pickShore({ x, y }); return s ? spawnGroup(type, s[0] + 0.5, s[1] + 0.5).length : 0; }
  return spawnGroup(type, x, y).length;
}

// Morte (chamada por kill em entities.js): tira da lista e deixa a carcaça
export function onAnimalDeath(a) {
  if (a.guard) { guardDead(a); return; }   // guardião de baú: sem carcaça
  G.fauna = G.fauna.filter(o => o !== a);
  const x = Math.floor(a.x), y = Math.floor(a.y);
  let spot = null;
  for (let r = 0; r <= (ANIMALS[a.type].swim ? 9 : 3) && !spot; r++) for (let dy = -r; dy <= r && !spot; dy++) for (let dx = -r; dx <= r && !spot; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const px = x + dx, py = y + dy;
    if (inBounds(px, py) && !G.objectAt[tileIndex(px, py)] && G.tile[tileIndex(px, py)] !== 1 && !G.blocked[tileIndex(px, py)]) spot = [px, py];
  }
  G.effects.push({ kind: 'dust', x: a.x, y: a.y, s: 0.6, t: 0, duration: 0.7 });
  if (!spot) return;
  const r = addResource('carcass', spot[0], spot[1]);
  r.amount = ANIMALS[a.type].food; r.from = a.type; r.rotT = 0; if (a.type === 'lion') r.lioness = a.id % 2 === 0; r.walkable = true;
  G.blocked[tileIndex(spot[0], spot[1])] = 0;   // dá para pisar na carcaça
  a.carcass = r;
}

// ---------- movimento ----------
const okStep = (a, nx, ny, predator) => {
  const ix = Math.floor(nx), iy = Math.floor(ny);
  if (DEF[a.type].swim && isWater(nx, ny)) return !G.objectAt[tileIndex(ix, iy)] && !(predator && isSafe(nx, ny));
  if (DEF[a.type].swim && !nearWater(nx, ny, 1)) return false;   // só a 1 casa da água
  if (!inBounds(ix, iy) || !stepFree(a.x, a.y, nx, ny, 2) || G.tile[tileIndex(ix, iy)] === 1) return false;
  if (G.rel[tileIndex(ix, iy)] !== a.relOf) return false;
  return !(predator && isSafe(nx, ny));
};
// Anda até (gx, gy). true = chegou; false = andando; null = preso
export function stepTo(a, gx, gy, speed, dt, predator) {
  const dx = gx - a.x, dy = gy - a.y, d = Math.hypot(dx, dy);
  if (d < 0.2) return true;
  const s = Math.min(d, speed * dt);
  for (const rot of [0, 0.6, -0.6, 1.2, -1.2]) {
    const c = Math.cos(rot), sn = Math.sin(rot), nx = a.x + (dx * c - dy * sn) / d * s, ny = a.y + (dx * sn + dy * c) / d * s;
    if (!okStep(a, nx, ny, predator)) continue;
    if (Math.abs(nx - a.x - (ny - a.y)) > 0.01) a.face = nx - a.x - (ny - a.y) > 0 ? 1 : -1;
    a.x = nx; a.y = ny; a.walking = true; a.stuck = 0;
    return false;
  }
  return ++a.stuck > 4 ? null : false;
}
export const speedOf = (a, run) => DEF[a.type][run ? 'run' : 'spd'] * (a.hp < a.maxHp * FAUNA.wounded && DEF[a.type].cat === 'peaceful' ? FAUNA.woundedSpd : 1) * (DEF[a.type].swim && !isWater(a.x, a.y) ? DEF[a.type].land : 1);

// Ponto de fuga: a fleeMin–fleeMax casas, no sentido oposto a (fx, fy)
function fleeGoal(a, fx, fy, far = 0) {
  const base = Math.atan2(a.y - fy, a.x - fx);
  for (let t = 0; t < 10; t++) {
    const ang = base + (t === 0 ? 0 : rand(-1.1, 1.1)), d = far || rand(FAUNA.fleeMin, FAUNA.fleeMax);
    const gx = a.x + Math.cos(ang) * d, gy = a.y + Math.sin(ang) * d;
    if (okStep(a, gx, gy, catOf(a) === 'aggressive')) return [gx, gy];
  }
  return null;
}
function startFlee(a, fx, fy) {
  const g = fleeGoal(a, fx, fy);
  if (!g) return false;
  run1(a, g);
  // manada (gazela): quem está perto dispara junto, para o mesmo lado
  if (ANIMALS[a.type].herd) for (const o of G.fauna) {
    if (o === a || o.dead || o.gid !== a.gid || o.type !== a.type || o.state === 'flee' || G.time < o.tiredUntil || dist(o, a) > FAUNA.herd) continue;
    const gx = o.x + g[0] - a.x, gy = o.y + g[1] - a.y, og = okStep(o, gx, gy, false) ? [gx, gy] : fleeGoal(o, fx, fy) || g;   // sem saída própria: segue quem puxou
    run1(o, og);
  }
  return true;
}
// Sendo domesticado, o animal se solta e se afasta sozinho (o grupo fica)
export function breakFree(a, u, far) {
  const g = fleeGoal(a, u.x, u.y, far);
  if (g) { run1(a, g); a.fleeUntil = G.time + far / ANIMALS[a.type].run + 1; a.holdUntil = 0; }
}
function run1(a, goal) {
  if (G.time - a.scareT > FAUNA.calm) a.flees = 0;
  a.goal = goal; a.state = 'flee'; a.fleeUntil = G.time + 6; a.flees++; a.scareT = G.time;
}

// ---------- reações ----------
const nearestUnit = (a, radius, filter) => {
  let best = null, bd = radius;
  for (const u of G.units) {
    if (u.dead || Math.abs(u.x - a.x) >= radius || Math.abs(u.y - a.y) >= radius) continue;
    if (DEF[u.type].boat || DEF[u.type].ship || (filter && !filter(u))) continue;
    const d = dist(a, u);
    if (d < bd) { bd = d; best = u; }
  }
  return best;
};

// Chamado por damage() quando um animal apanha
export function animalHurt(a, source) {
  if (a.guard) { guardHurt(a, source); return; }
  if (a.dead || !source) return;
  const d = ANIMALS[a.type];
  const unit = source.kind === 'u' ? source : null;
  const rally = o => { if (o.dead || o.target === unit) return; o.target = unit; o.state = 'chase'; o.angryUntil = G.time + 25; };
  if (d.mother && unit) for (const o of G.fauna) if (o.type === d.mother && (o.gid === a.gid ? dist(o, a) <= 14 : dist(o, a) <= FAUNA.herd)) rally(o);   // a mãe defende o filhote
  if (d.cat === 'peaceful') { if (source.x != null && G.time >= a.tiredUntil) startFlee(a, source.x, source.y); return; }   // cansado não foge: dá para acertar
  if (!unit) return;
  if (d.swim && !nearWater(unit.x, unit.y, 2)) {   // tiro de longe da água: ele não alcança, então mergulha e se afasta
    const g = fleeGoal(a, unit.x, unit.y);
    if (g) { run1(a, g); a.target = null; }
    return;
  }
  rally(a);
  for (const o of G.fauna) {   // a espécie reativa socorre; a matilha inteira entra
    if (o === a || o.type !== a.type) continue;
    if ((d.cat === 'aggressive' && o.gid === a.gid) || (d.cat === 'reactive' && dist(o, a) <= (d.herd && o.gid === a.gid ? 16 : FAUNA.herd))) rally(o);
  }
}

// ---------- pensar (a cada ~0,5 s) ----------
function think(a, d) {
  const cat = d.cat;
  if (d.stalk) {   // tocaia: escondido enquanto está quieto e ninguém chega perto
    if (a.state !== 'idle' && a.state !== 'wander' || nearestUnit(a, d.stalk + 0.01)) a.hideAt = G.time + 5;
    a.hid = !(a.hideAt > G.time);
  }
  if (a.state === 'flee' || a.state === 'return') return;
  if (cat === 'peaceful') {
    const u = nearestUnit(a, G.time - a.scareT < 3 ? FAUNA.scareAgain + 1 : FAUNA.scare, d.tame && (v => v.state !== 'tame' && !DEF[v.type].tamed));   // rebanho deixa chegar quem vem domesticar
    if (u && G.time >= a.tiredUntil) {
      if (G.time - a.scareT > FAUNA.calm) a.flees = 0;
      if (a.flees >= FAUNA.fleeLimit) { a.tiredUntil = G.time + FAUNA.tired; a.flees = 0; a.state = 'idle'; return; }
      startFlee(a, u.x, u.y);
      return;
    }
  }
  if (cat === 'aggressive' && G.faunaAgg !== false && a.state !== 'chase' && !(a.calmUntil > G.time)) {
    const u = nearestUnit(a, d.aggro, v => !isSafe(v.x, v.y) && (!d.swim || nearWater(v.x, v.y, 2)) && !(d.tame?.beast && v.state === 'tame' && v.target?.type === a.type && v.target.gid === a.gid));   // o domador dele passa
    if (u) { a.target = u; a.state = 'chase'; a.angryUntil = G.time + 25; for (const o of G.fauna) if (o !== a && o.gid === a.gid && o.type === a.type && o.state !== 'chase') { o.target = u; o.state = 'chase'; o.angryUntil = G.time + 25; } return; }
  }
  if (d.swim && a.state === 'idle' && !isWater(a.x, a.y)) { a.state = 'return'; a.goal = [a.home.x, a.home.y]; return; }   // ficou na margem: volta para a água
  if (a.state === 'idle' && Math.random() < 0.3) {   // passeio curto perto de casa
    const gx = a.home.x + rand(-4, 4), gy = a.home.y + rand(-4, 4);
    if (d.swim && !(isWater(gx, gy) && nearLand(gx, gy))) return;   // o crocodilo nada junto da margem
    if (okStep(a, gx, gy, cat === 'aggressive')) { a.goal = [gx, gy]; a.state = 'wander'; }
  }
}

// ---------- um quadro ----------
function updateAnimal(a, dt) {
  const d = ANIMALS[a.type];
  a.cd -= dt; a.walking = false;
  if (a.hitFlash > 0) a.hitFlash -= dt;
  if (a.attackAnim > 0) a.attackAnim -= dt;
  if (a.luredUntil > G.time && a.state !== 'chase' && a.state !== 'flee') {   // isca (feras.js): só anda até a comida
    if (a.lure && Math.hypot(a.lure[0] - a.x, a.lure[1] - a.y) > 1.2) stepTo(a, a.lure[0], a.lure[1], d.spd * 1.5, dt, false);
    a.state = 'idle'; return;
  }
  if ((a.thinkT -= dt) <= 0) { a.thinkT = 0.4 + Math.random() * 0.2; think(a, d); }
  const predator = d.cat === 'aggressive';
  if (a.holdUntil > G.time && a.state !== 'chase' && a.state !== 'flee') { a.state = 'idle'; return; }   // sendo domesticado: fica parado
  if (a.state === 'flee' || a.state === 'wander' || a.state === 'return') {
    const r = stepTo(a, a.goal[0], a.goal[1], speedOf(a, a.state !== 'wander'), dt, predator);
    if (r === true || r === null || (a.state === 'flee' && G.time > a.fleeUntil)) {
      if (a.state === 'flee' && d.flee && a.target && !a.target.dead) { a.state = 'return'; a.goal = [a.home.x, a.home.y]; a.target = null; return; }
      a.state = 'idle'; a.target = null; a.goal = null;
    }
    return;
  }
  if (a.state === 'chase') {
    const t = a.target;
    const lost = !t || t.dead || G.time > a.angryUntil || dist(t, a.home) > d.leash + 2 || (predator && isSafe(t.x, t.y)) || (d.swim && !nearWater(t.x, t.y, 2));
    if (lost) { a.state = 'return'; a.goal = [a.home.x, a.home.y]; a.target = null; return; }
    if (d.flee && a.hp < a.maxHp * d.flee) { a.target = t; a.state = 'flee'; a.goal = fleeGoal(a, t.x, t.y) || [a.home.x, a.home.y]; a.fleeUntil = G.time + 8; return; }
    const dd = dist(a, t);
    if (dd <= d.rng * 0.9 + 0.35) {
      if (a.cd <= 0) {
        a.cd = d.cd; a.attackAnim = 0.3;
        if (t.x !== a.x || t.y !== a.y) a.face = t.x - a.x - (t.y - a.y) > 0 ? 1 : -1;
        damage(t, d.dmg, a);
        perigoAt(a, t);
      }
      return;
    }
    if (stepTo(a, t.x, t.y, speedOf(a, true), dt, predator) === null) { if (d.swim) a.calmUntil = G.time + 6; a.state = 'return'; a.goal = [a.home.x, a.home.y]; a.target = null; }
  }
}

// Quem apanha de bicho: avisa o jogador e o aldeão foge para a Base (não se for caçador atacando)
export function perigoAt(a, t) {
  if (t.type === 'villager' && t.state !== 'attack' && !(t.state === 'tame' && isBeast(t.target)) && !(t.fleeUntil > G.time)) {
    const home = G.buildings.filter(b => b.team === t.team && b.progress >= 1 && DEF[b.type].drop && !b.dead).sort((p, q) => Math.hypot(p.x - t.x, p.y - t.y) - Math.hypot(q.x - t.x, q.y - t.y))[0];
    if (home) { t.fleeUntil = G.time + 5; moveUnits([t], Math.floor(home.x + home.size / 2), Math.floor(home.y + home.size / 2)); }
  }
  if (t.team === 0 && G.time - (G.faunaHitAt ?? -99) > 8) {
    G.faunaHitAt = G.time;
    G.alertAt = { x: t.x, y: t.y, time: G.time, watch: true, fauna: true };
    toast(`${animalName(a.type)} atacando ${t.type === 'villager' ? 'um aldeão' : 'sua tropa'}!`, 2); sfx('alert');
  }
}

// Aviso de perigo: agressivo que entra na vista pela 1ª vez (e a cada FAUNA.perigo s).
// Sem névoa não há "vista": vale quem chega a 14 casas de algo seu.
function seenByMe(a) {
  if (fogOn()) return canSee(a);
  return G.units.some(u => u.team === 0 && dist(u, a) < 14) || G.buildings.some(b => b.team === 0 && Math.hypot(b.x + b.size / 2 - a.x, b.y + b.size / 2 - a.y) < 14);
}
function warn() {
  if (G.spectate) return;
  for (const a of G.fauna) {
    // fera de tocaia: não dá para ver, então ela ruge antes de atacar (e pisca o lugar aproximado no minimapa)
    if (a.hid && fogOn()) {
      if (G.time < (a.growlT || 0) || !G.units.some(u => u.team === 0 && !DEF[u.type].boat && !DEF[u.type].ship && dist(u, a) < (ANIMALS[a.type].growl || FAUNA.growl))) continue;
      a.growlT = G.time + (ANIMALS[a.type].growlEvery || FAUNA.growlEvery); a.warned = true; G.perigoAt = G.time;
      G.alertAt = { x: a.x + rand(-1.5, 1.5), y: a.y + rand(-1.5, 1.5), time: G.time, watch: true, fauna: true };
      toast(ANIMALS[a.type].swim ? 'Olhos na água! Um crocodilo está à espreita: afaste a sua gente da margem' : 'Rugido no mato! Uma fera está escondida perto da sua gente', 2); sfx('alert'); hint('wild');
      continue;
    }
    if (a.warned || catOf(a) !== 'aggressive' || !seenByMe(a)) continue;
    const pack = G.fauna.filter(o => o.gid === a.gid && o.type === a.type);
    pack.forEach(o => { o.warned = true; });
    if (G.time - (G.perigoAt ?? -99) < FAUNA.perigo) continue;
    G.perigoAt = G.time;
    G.alertAt = { x: a.x, y: a.y, time: G.time, watch: true, fauna: true };
    toast(`${pack.length > 1 ? animalName(a.type) + 's' : animalName(a.type)} à vista! Perigo: ${pack.length > 1 ? 'atacam' : 'ataca'} primeiro`, 2);
    sfx('alert'); hint('wild');
  }
}

// ---------- carcaça e reposição ----------
let acc = 0, accSafe = 0;
export function updateFauna(dt) {
  if (G.faunaOn == null || G.spectate || G.tutorial) return;
  for (const a of [...G.fauna]) if (!a.dead) updateAnimal(a, dt);
  if ((accSafe -= dt) <= 0) { accSafe = 2; refreshSafe(); respawn(); respawnNear(); respawnFlock(); respawnBeast(); }
  acc += dt;
  if (acc < 1) return;
  const step = acc; acc = 0;
  for (const r of [...G.resources]) {
    if (r.type !== 'carcass') continue;
    const worked = G.units.some(u => u.state === 'gather' && u.target === r);
    r.rotT = worked ? 0 : (r.rotT || 0) + step;   // com coletor não estraga; o relógio zera
    if (r.rotT >= FAUNA.rot) removeResource(r);
  }
  warn();
}

// Pacífico/reativo repõe devagar (1 por vez, longe da vista); predador nunca
function respawn() {
  if (!G.faunaWant) return;
  const lacking = Object.keys(G.faunaWant).filter(t => G.fauna.filter(a => a.type === t).length < G.faunaWant[t]);
  if (!lacking.length) { G.faunaT = null; return; }
  if (G.faunaT == null) { G.faunaT = G.time + rand(...FAUNA.respawn); return; }
  if (G.time < G.faunaT) return;
  G.faunaT = null;
  const type = lacking[Math.floor(Math.random() * lacking.length)];
  for (let t = 0; t < 40; t++) {
    const s = pickSpot(12);
    if (!s || (fogOn() && tileVisible(s[0] + 0.5, s[1] + 0.5))) continue;
    const a = addAnimal(type, s[0] + 0.5, s[1] + 0.5, G.nextId++);
    return a;
  }
}

// ---------- caçar: ordens ----------
export function startHunt(u, a) {
  ordered(u);
  u.state = 'attack'; u.target = a; u.path = null; u.repathTimer = 0; u.amove = null; u.explore = false; u.hunting = true; u.buildQueue = null;
}
// Quantos aldeões a espécie pede (painel e aviso)
export const needOf = a => ANIMALS[a.type].need;
export const adviceOf = d => d.squad ? `tropa de ${d.squad} ou mais` : `${d.need} aldeões ou uma tropa`;
export function huntOrder(units, a) {
  if (a.guard) return guardOrder(units, a);
  const d = ANIMALS[a.type];
  const hunters = units.filter(u => !DEF[u.type].heal);
  hunters.forEach(u => startHunt(u, a));
  const villagers = units.filter(u => u.type === 'villager').length, soldiers = hunters.length - villagers;
  if (d.cat !== 'peaceful' && (d.squad ? soldiers < d.squad : villagers > 0 && soldiers === 0 && villagers < d.need))
    toast(d.squad ? `Ataque fraco: bateu em um ${d.name}, vem o grupo todo (sugestão: ${adviceOf(d)})`
      : `Ataque fraco: ${d.name} ${d.cat === 'reactive' ? 'revida' : 'é perigoso'}. O aldeão pode morrer (sugestão: ${adviceOf(d)})`, 1);
  if (motherOf(a) && villagers > 0 && soldiers === 0 && villagers < d.need)
    toast(`Ataque fraco: a mãe do ${d.name.toLowerCase()} vai defender (sugestão: ${adviceOf(d)})`, 1);
  if (d.cat === 'peaceful') hint('hunt');
  return hunters.length;
}
// A mãe viva por perto de um filhote (ou undefined)
export const motherOf = a => ANIMALS[a.type].mother && G.fauna.find(o => o.type === ANIMALS[a.type].mother && !o.dead && dist(o, a) <= 14);
// Presa que o Caçador e a IA pegam sozinhos: pacífica e sem mãe para defender
// (ovelha e cabra não: são para domesticar; caçar só por ordem)
export const isEasyPrey = a => !a.dead && catOf(a) === 'peaceful' && !ANIMALS[a.type].tame && !motherOf(a);
// Depois do abate: o aldeão vai para a carcaça do animal
export function afterKill(u, a) {
  const r = a.carcass;
  if (u.type === 'villager' && r && !r.dead && G.resources.includes(r)) return r;
  return null;
}

// Caçador (aldeão marcado): parado, procura carcaça perto e, sem ela, uma presa pacífica
export function hunterJob(u) {
  if (u.state !== 'idle' || u.fleeUntil > G.time) return null;
  let best = null, bd = FAUNA.hunterRange;
  for (const r of G.resources) {
    if (r.type !== 'carcass' || r.dead || !sameLand(u, r)) continue;
    const d = Math.hypot(r.x + 0.5 - u.x, r.y + 0.5 - u.y);
    if (d < bd) { bd = d; best = r; }
  }
  if (best) return { kind: 'gather', target: best };
  for (const a of G.fauna) {
    if (!isEasyPrey(a) || !teamSees(u.team, a.x, a.y) || !sameLand(u, a)) continue;
    const d = dist(a, u);
    if (d < bd) { bd = d; best = a; }
  }
  if (!best) return null;
  // presa a menos de 8 casas de um predador à vista: espera
  for (const p of G.fauna) if (catOf(p) === 'aggressive' && !p.hid && teamSees(u.team, p.x, p.y) && dist(p, best) < 8) return null;
  return { kind: 'hunt', target: best };
}
