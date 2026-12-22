// =====================================================================
// CAÇA: animais do mapa (lista própria G.fauna, kind 'a', team 2)
//   - Pacífico (veado, coelho, gazela): só foge, em rajada curta (depois cansa); a gazela foge em manada.
//   - Reativo (javali, alce, camelo): parado; revida se apanha, e os da mesma espécie por perto também.
//   - Agressivo (lobo): ataca primeiro quem chega perto, em matilha; tem território
//     (volta para casa se o alvo foge longe) e não entra perto de prédios.
//   Morto, o animal vira uma Carcaça (recurso `carcass`, comida) que o aldeão coleta
//   como qualquer recurso. A carcaça estraga se ninguém coleta (FAUNA.rot s).
//   Não é um time: tropa em Defensiva só reage a agressivo (nearestThreat em combat.js).
// Nasce depois do mapa (initFauna), nunca dentro de generateMap: o mapa não muda.
// =====================================================================
import { ANIMALS, FAUNA, WILDLIFE, MAP_SIZE, DEF, BUILDINGS, RESOURCES } from './config.js';
import { G, tileIndex, inBounds, isBlocked, aiTeam } from './state.js';
import { addResource, removeResource } from './entities.js';
import { sameLand } from './pathfinding.js';
import { damage, teamSees } from './combat.js';
import { moveUnits, ordered } from './movement.js';
import { canSee, tileVisible, fogOn } from './fog.js';
import { toast } from './ui.js';
import { sfx } from './audio.js';
import { hint } from './dicas.js';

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
    flees: 0, scareT: -99, tiredUntil: 0, relOf: G.rel[i], stuck: 0,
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
function pickSpot(minGap, near = null) {
  const N = MAP_SIZE, bs = bases();
  for (let t = 0; t < 400; t++) {
    let x, y;
    if (near) { const ang = Math.random() * Math.PI * 2, d = rand(near.dmin, near.dmax); x = Math.floor(near.base.x + near.base.size / 2 + Math.cos(ang) * d); y = Math.floor(near.base.y + near.base.size / 2 + Math.sin(ang) * d); }
    else { x = Math.floor(Math.random() * N); y = Math.floor(Math.random() * N); }
    if (!landOk(x, y) || baseGap(x + 0.5, y + 0.5) < minGap) continue;
    if (bs.length && minGap > 15 && baseGap(x + 0.5, y + 0.5) < FAUNA.minBaseDist) continue;
    return [x, y];
  }
  return null;
}

function spawnGroup(type, x, y) {
  const d = ANIMALS[type], n = rolls(MAP_SIZE <= 48 && d.groupSmall || d.group), gid = G.nextId++, out = [];
  for (let k = 0; k < n; k++) {
    for (let t = 0; t < 12; t++) {
      const px = x + rand(-2, 2), py = y + rand(-2, 2);
      if (landOk(Math.floor(px), Math.floor(py)) && !out.some(o => Math.hypot(o.x - px, o.y - py) < 0.8)) { out.push(addAnimal(type, px, py, gid)); break; }
    }
  }
  return out;
}

// Começo da partida: grupos em pares espelhados (como o resto dos recursos). `level` = off|few|normal|many.
// Os bichos dependem do tipo de mapa (WILDLIFE em config.js). Um grupo pacífico nasce perto de cada Base
// (14–26 casas), para a caça ajudar na Era I.
export function initFauna(level = 'normal', aggressive = true) {
  G.fauna = []; G.faunaOn = level; G.faunaAgg = aggressive; G.faunaWant = {};
  if (level === 'off' || !FAUNA.amount[level]) return;
  const k = FAUNA.amount[level] * Math.pow(MAP_SIZE / 48, 1.5), N = MAP_SIZE, fair = !G.map || G.map.fair;
  const bs = bases(), wild = WILDLIFE[G.map && G.map.type] || WILDLIFE.lakes;
  const put = (type, spot) => {
    if (!spot) return;
    spawnGroup(type, spot[0] + 0.5, spot[1] + 0.5);
    const mx = N - 1 - spot[0], my = N - 1 - spot[1];
    if (fair && (mx !== spot[0] || my !== spot[1]) && landOk(mx, my)) spawnGroup(type, mx + 0.5, my + 0.5);
  };
  for (const [type, per48] of Object.entries(wild)) {
    const d = ANIMALS[type];
    if (!d || d.cat === 'aggressive' && !aggressive) continue;   // (`base` não é bicho)
    const pairs = Math.max(d.cat === 'aggressive' ? 1 : 0, Math.round(per48 * k / (fair ? 2 : 1)));
    for (let i = 0; i < pairs; i++) put(type, pickSpot(d.cat === 'aggressive' ? FAUNA.minBaseDist : 12));
  }
  // um grupo pacífico perto de cada Base
  if (fair && bs[0]) put(wild.base, pickSpot(10, { base: bs[0], dmin: 14, dmax: 26 }));
  else for (const b of bs) { const s = pickSpot(10, { base: b, dmin: 14, dmax: 26 }); if (s) spawnGroup(wild.base, s[0] + 0.5, s[1] + 0.5); }
  for (const a of G.fauna) if (ANIMALS[a.type].cat !== 'aggressive') G.faunaWant[a.type] = (G.faunaWant[a.type] || 0) + 1;
  refreshSafe();
}

// Debug mestre: gera um grupo do tipo no ponto (sem as regras de distância das Bases)
export function spawnDebug(type, x, y) {
  if (G.faunaOn == null) { G.faunaOn = 'normal'; G.faunaAgg = true; G.faunaWant = {}; }
  return spawnGroup(type, x, y).length;
}

// Morte (chamada por kill em entities.js): tira da lista e deixa a carcaça
export function onAnimalDeath(a) {
  G.fauna = G.fauna.filter(o => o !== a);
  const x = Math.floor(a.x), y = Math.floor(a.y);
  let spot = null;
  for (let r = 0; r <= 3 && !spot; r++) for (let dy = -r; dy <= r && !spot; dy++) for (let dx = -r; dx <= r && !spot; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const px = x + dx, py = y + dy;
    if (inBounds(px, py) && !G.objectAt[tileIndex(px, py)] && G.tile[tileIndex(px, py)] !== 1 && !G.blocked[tileIndex(px, py)]) spot = [px, py];
  }
  G.effects.push({ kind: 'dust', x: a.x, y: a.y, t: 0, duration: 0.7 });
  if (!spot) return;
  const r = addResource('carcass', spot[0], spot[1]);
  r.amount = ANIMALS[a.type].food; r.from = a.type; r.rotT = 0; if (a.type === 'lion') r.lioness = a.id % 2 === 0; r.walkable = true;
  G.blocked[tileIndex(spot[0], spot[1])] = 0;   // dá para pisar na carcaça
  a.carcass = r;
}

// ---------- movimento ----------
const okStep = (a, nx, ny, predator) => {
  const ix = Math.floor(nx), iy = Math.floor(ny);
  if (!inBounds(ix, iy) || isBlocked(ix, iy, 2) || G.tile[tileIndex(ix, iy)] === 1) return false;
  if (G.rel[tileIndex(ix, iy)] !== a.relOf) return false;
  return !(predator && isSafe(nx, ny));
};
// Anda até (gx, gy). true = chegou; false = andando; null = preso
function stepTo(a, gx, gy, speed, dt, predator) {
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
const speedOf = (a, run) => ANIMALS[a.type][run ? 'run' : 'spd'] * (a.hp < a.maxHp * FAUNA.wounded && ANIMALS[a.type].cat === 'peaceful' ? FAUNA.woundedSpd : 1);

// Ponto de fuga: a fleeMin–fleeMax casas, no sentido oposto a (fx, fy)
function fleeGoal(a, fx, fy) {
  const base = Math.atan2(a.y - fy, a.x - fx);
  for (let t = 0; t < 10; t++) {
    const ang = base + (t === 0 ? 0 : rand(-1.1, 1.1)), d = rand(FAUNA.fleeMin, FAUNA.fleeMax);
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
function run1(a, goal) {
  if (G.time - a.scareT > FAUNA.calm) a.flees = 0;
  a.goal = goal; a.state = 'flee'; a.fleeUntil = G.time + 6; a.flees++; a.scareT = G.time;
}

// ---------- reações ----------
const nearestUnit = (a, radius, filter) => {
  let best = null, bd = radius;
  for (const u of G.units) {
    if (u.dead || u.type === 'fishboat' || (filter && !filter(u))) continue;
    const d = dist(a, u);
    if (d < bd) { bd = d; best = u; }
  }
  return best;
};

// Chamado por damage() quando um animal apanha
export function animalHurt(a, source) {
  if (a.dead || !source) return;
  const d = ANIMALS[a.type];
  const unit = source.kind === 'u' ? source : null;
  if (d.cat === 'peaceful') { if (source.x != null && G.time >= a.tiredUntil) startFlee(a, source.x, source.y); return; }   // cansado não foge: dá para acertar
  if (!unit) return;
  const rally = o => { if (o.dead || o.target === unit) return; o.target = unit; o.state = 'chase'; o.angryUntil = G.time + 25; };
  rally(a);
  for (const o of G.fauna) {   // a espécie reativa socorre; a matilha inteira entra
    if (o === a || o.type !== a.type) continue;
    if ((d.cat === 'aggressive' && o.gid === a.gid) || (d.cat === 'reactive' && dist(o, a) <= FAUNA.herd)) rally(o);
  }
}

// ---------- pensar (a cada ~0,5 s) ----------
function think(a, d) {
  const cat = d.cat;
  if (a.state === 'flee' || a.state === 'return') return;
  if (cat === 'peaceful') {
    const u = nearestUnit(a, G.time - a.scareT < 3 ? FAUNA.scareAgain + 1 : FAUNA.scare);
    if (u && G.time >= a.tiredUntil) {
      if (G.time - a.scareT > FAUNA.calm) a.flees = 0;
      if (a.flees >= FAUNA.fleeLimit) { a.tiredUntil = G.time + FAUNA.tired; a.flees = 0; a.state = 'idle'; return; }
      startFlee(a, u.x, u.y);
      return;
    }
  }
  if (cat === 'aggressive' && G.faunaAgg !== false && a.state !== 'chase') {
    const u = nearestUnit(a, d.aggro, v => !isSafe(v.x, v.y));
    if (u) { a.target = u; a.state = 'chase'; a.angryUntil = G.time + 25; for (const o of G.fauna) if (o !== a && o.gid === a.gid && o.type === a.type && o.state !== 'chase') { o.target = u; o.state = 'chase'; o.angryUntil = G.time + 25; } return; }
  }
  if (a.state === 'idle' && Math.random() < 0.3) {   // passeio curto perto de casa
    const gx = a.home.x + rand(-4, 4), gy = a.home.y + rand(-4, 4);
    if (okStep(a, gx, gy, cat === 'aggressive')) { a.goal = [gx, gy]; a.state = 'wander'; }
  }
}

// ---------- um quadro ----------
function updateAnimal(a, dt) {
  const d = ANIMALS[a.type];
  a.cd -= dt; a.walking = false;
  if (a.hitFlash > 0) a.hitFlash -= dt;
  if (a.attackAnim > 0) a.attackAnim -= dt;
  if ((a.thinkT -= dt) <= 0) { a.thinkT = 0.4 + Math.random() * 0.2; think(a, d); }
  const predator = d.cat === 'aggressive';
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
    const lost = !t || t.dead || G.time > a.angryUntil || dist(t, a.home) > d.leash + 2 || (predator && isSafe(t.x, t.y));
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
    if (stepTo(a, t.x, t.y, speedOf(a, true), dt, predator) === null) { a.state = 'return'; a.goal = [a.home.x, a.home.y]; a.target = null; }
  }
}

// Quem apanha de bicho: avisa o jogador e o aldeão foge para a Base (não se for caçador atacando)
function perigoAt(a, t) {
  if (t.type === 'villager' && t.state !== 'attack' && !(t.fleeUntil > G.time)) {
    const home = G.buildings.filter(b => b.team === t.team && b.progress >= 1 && DEF[b.type].drop && !b.dead).sort((p, q) => Math.hypot(p.x - t.x, p.y - t.y) - Math.hypot(q.x - t.x, q.y - t.y))[0];
    if (home) { t.fleeUntil = G.time + 5; moveUnits([t], Math.floor(home.x + home.size / 2), Math.floor(home.y + home.size / 2)); }
  }
  if (t.team === 0 && G.time - (G.faunaHitAt ?? -99) > 8) {
    G.faunaHitAt = G.time;
    G.alertAt = { x: t.x, y: t.y, time: G.time, watch: true, fauna: true };
    toast(`${ANIMALS[a.type].name} atacando ${t.type === 'villager' ? 'um aldeão' : 'sua tropa'}!`, 2); sfx('alert');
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
    if (a.warned || catOf(a) !== 'aggressive' || !seenByMe(a)) continue;
    const pack = G.fauna.filter(o => o.gid === a.gid && o.type === a.type);
    pack.forEach(o => { o.warned = true; });
    if (G.time - (G.perigoAt ?? -99) < FAUNA.perigo) continue;
    G.perigoAt = G.time;
    G.alertAt = { x: a.x, y: a.y, time: G.time, watch: true, fauna: true };
    toast(`${pack.length > 1 ? ANIMALS[a.type].name + 's' : ANIMALS[a.type].name} à vista! Perigo: ${pack.length > 1 ? 'atacam' : 'ataca'} primeiro`, 2);
    sfx('alert'); hint('wild');
  }
}

// ---------- carcaça e reposição ----------
let acc = 0, accSafe = 0;
export function updateFauna(dt) {
  if (G.faunaOn == null || G.spectate || G.tutorial) return;
  for (const a of [...G.fauna]) if (!a.dead) updateAnimal(a, dt);
  if ((accSafe -= dt) <= 0) { accSafe = 2; refreshSafe(); respawn(); }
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
export function huntOrder(units, a) {
  const d = ANIMALS[a.type];
  const hunters = units.filter(u => !DEF[u.type].heal);
  hunters.forEach(u => startHunt(u, a));
  const villagers = units.filter(u => u.type === 'villager').length, soldiers = hunters.length - villagers;
  if (d.cat !== 'peaceful' && villagers > 0 && soldiers === 0 && villagers < d.need)
    toast(`Ataque fraco: ${d.name} ${d.cat === 'reactive' ? 'revida' : 'é perigoso'}. O aldeão pode morrer (sugestão: ${d.need} aldeões ou uma tropa)`, 1);
  if (d.cat === 'peaceful') hint('hunt');
  return hunters.length;
}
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
    if (a.dead || catOf(a) !== 'peaceful' || !teamSees(u.team, a.x, a.y) || !sameLand(u, a)) continue;
    const d = dist(a, u);
    if (d < bd) { bd = d; best = a; }
  }
  if (!best) return null;
  // presa a menos de 8 casas de um predador à vista: espera
  for (const p of G.fauna) if (catOf(p) === 'aggressive' && teamSees(u.team, p.x, p.y) && dist(p, best) < 8) return null;
  return { kind: 'hunt', target: best };
}
