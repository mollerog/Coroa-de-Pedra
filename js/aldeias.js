// =====================================================================
// ALDEIAS NEUTRAS (js/aldeias.js): povos com casa e tropa próprias, que dá para ter como aliados.
//   - G.villages: lote 4x4 (kind 'v'), lista própria, fora de G.buildings: nada a ataca sozinho.
//     `team` é sempre 2 (neutro); quem manda é `owner` (null, 0 ou 1).
//   - Aliança: a partir da Era II, com alguém seu ao lado, por comida. A 1ª de cada lado dá 2 guerreiros.
//   - Tomar: 30 s com tropa do outro lado ao lado dela e nenhuma do dono. Volta a ser neutra.
//   - Destruir: só a aliada do inimigo, só com ordem direta (botão). Vira ruína para sempre.
//   - Os guerreiros dela não ocupam população; `u.village` conta o limite de vivos por aldeia.
// =====================================================================
import { canShoot } from './serra.js';
import { DEF, MAP_SIZE, VILLAGE, UNITS, SITES } from './config.js';
import { G, inBounds, tileIndex, seededRandom, canAfford, pay, resourcesOf } from './state.js';
import { findPath, distanceTo, sameLand } from './pathfinding.js';
import { MAP_TYPES } from './map.js';
import { reach, faceTarget, moveUnits } from './movement.js';
import { attackOf, rangeOf, isFighter, shootArrow } from './combat.js';
import { spawnTileNear } from './buildings.js';
import { addUnit } from './entities.js';
import { farFromBases } from './reliquias.js';
import { canSee, fogOn, tileVisible } from './fog.js';
import { toast, refreshActions } from './ui.js';
import { sfx } from './audio.js';

export const midOf = v => ({ x: v.x + v.size / 2, y: v.y + v.size / 2 });
export const villageById = id => G.villages && G.villages.find(v => v.id === id);
export const villageName = v => VILLAGE.types[v.type].name;
export const troopOf = v => VILLAGE.types[v.type].troop;
// O que o jogador sabe da aldeia: dono e ruína só mudam com ela à vista (fora da névoa)
export function lookOfVillage(v) {
  const m = midOf(v);
  if (!v.look || v.owner === (G.fog?.team || 0) || !fogOn() || tileVisible(m.x, m.y)) v.look = { owner: v.owner, ruined: v.ruined };
  return v.look;
}

// ---------- lugares ----------
const isTree = o => !!o && o.kind === 'r' && o.type === 'tree';
const free = (x, y, rel, fell) => {
  if (!inBounds(x, y)) return false;
  const i = tileIndex(x, y);
  return (!G.blocked[i] && !G.objectAt[i] || fell && isTree(G.objectAt[i])) && G.tile[i] !== 1 && G.tile[i] !== 4 && G.rel[i] === rel;
};
function clear(x, y, fell) {
  const s = VILLAGE.size;
  if (!inBounds(x, y)) return false;
  const rel = G.rel[tileIndex(x, y)];
  if (rel !== 0 && rel !== 1 && rel !== 3) return false;   // paredão ou rampa
  for (let j = y - 1; j <= y + s; j++) for (let i = x - 1; i <= x + s; i++) if (!free(i, j, rel, fell)) return false;
  return true;
}
// Exigências, da melhor à mínima: distância até a Base, até outra aldeia ou baú e até ouro/pedra/frutas; `fell` = pode abrir clareira
// `even` = no Livre, quanto a distância até a Base pode diferir entre os dois lados
const TRIES = [
  { base: 20, gap: 16, goods: 4, even: 0.15 }, { base: 17, gap: 13, goods: 3, even: 0.2 }, { base: 16, gap: 12, goods: 2, even: 0.25, fell: true },
  { base: 14, gap: 10, goods: 0, even: 0.35, fell: true }, { base: 12, gap: 8, goods: 0, even: 0.6, fell: true },
  { base: 11, gap: 6, goods: 0, even: 1, fell: true },   // último recurso: mapa de mar apertado
];
const NEEDED = new Set(['gold', 'stone', 'berry']);
const open = (bases, lot) => {   // a aldeia no lugar não fecha o caminho entre as Bases
  const cells = [];
  for (const p of lot) for (let y = p.y; y < p.y + VILLAGE.size; y++) for (let x = p.x; x < p.x + VILLAGE.size; x++) { const i = tileIndex(x, y); cells.push([i, G.blocked[i]]); G.blocked[i] = 1; }
  const ok = bases.apart || !!findPath(bases[0].unit.x, bases[0].unit.y, { x: Math.floor(bases[1].unit.x), y: Math.floor(bases[1].unit.y), size: 1 });
  for (const [i, v] of cells) G.blocked[i] = v;
  return ok;
};
// Uma aldeia, mais perto da Base `side`. No terreno Justo vem com a gêmea espelhada para o outro lado
function findSpot(rnd, bases, done, side, fair) {
  const N = MAP_SIZE, s = VILLAGE.size, goods = G.resources.filter(r => NEEDED.has(r.type));
  const others = [...done, ...((G.relics && G.relics.chests) || [])];
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  for (const T of TRIES) {
    const good = (x, y, side) => {
      if (!farFromBases(bases, x, y, s, VILLAGE.noBuild) || !clear(x, y, T.fell)) return false;
      const c = { x: x + s / 2, y: y + s / 2 }, own = dist(c, bases[side]), foe = dist(c, bases[1 - side]);
      if (Math.min(own, foe) < T.base || own >= foe) return false;
      if (!fair && side && done.length) {   // Livre: a do 2º lado fica a uma distância parecida com a do 1º
        const ref = dist(midOf(done[done.length - 1]), bases[0]);
        if (Math.abs(own - ref) > ref * Math.min(T.even, SITES.even)) return false;
      }
      if (others.some(o => Math.hypot(o.x - x, o.y - y) < T.gap) || goods.some(o => Math.hypot(o.x - x, o.y - y) < T.goods)) return false;
      return sameLand(bases[side].unit, c) && !!findPath(bases[side].unit.x, bases[side].unit.y, { x, y, size: s });
    };
    for (let t = 0; t < 1500; t++) {
      const x = Math.floor(rnd() * N), y = Math.floor(rnd() * N);
      if (!good(x, y, side)) continue;
      if (!fair) { if (open(bases, [{ x, y }])) return [{ x, y }]; continue; }
      const mx = N - s - x, my = N - s - y;
      if (Math.hypot(mx - x, my - y) >= T.gap && good(mx, my, 1 - side) && open(bases, [{ x, y }, { x: mx, y: my }])) return [{ x, y }, { x: mx, y: my }];
    }
  }
  return null;
}

export function markVillage(v, g = G) {
  for (let y = v.y; y < v.y + v.size; y++) for (let x = v.x; x < v.x + v.size; x++) { const i = tileIndex(x, y); g.blocked[i] = 1; g.objectAt[i] = v; }
}
export function addVillage(x, y, type = 'mata') {
  const v = { id: G.nextId++, kind: 'v', type, team: 2, x, y, size: VILLAGE.size, owner: null, hp: VILLAGE.hp, maxHp: VILLAGE.hp, ruined: false, met: [false, false], queue: 0, queueT: 0, loseT: 0, look: null };
  for (let j = y - 1; j <= y + v.size; j++) for (let i = x - 1; i <= x + v.size; i++) {   // clareira: tira as árvores do lote e da volta
    const o = inBounds(i, j) && G.objectAt[tileIndex(i, j)];
    if (isTree(o)) { G.resources = G.resources.filter(q => q !== o); G.objectAt[tileIndex(i, j)] = null; G.blocked[tileIndex(i, j)] = 0; }
  }
  G.villages.push(v); markVillage(v);
  return v;
}

// Começo da partida, depois das relíquias. O que não couber fica de fora (mapas de água apertados)
export function initVillages() {
  G.villages = [];
  if ((MAP_TYPES[G.map && G.map.type] || {}).isles) return;
  const bases = [0, 1].map(t => { const b = G.buildings.find(o => o.team === t && DEF[o.type].base); return b && { ...midOf(b), b, unit: G.units.find(u => u.team === t) }; });
  if (bases.some(b => !b || !b.unit)) return;
  bases.apart = !sameLand(bases[0].unit, bases[1].unit);
  const rnd = seededRandom((((G.map && G.map.seed) || 1) ^ 0x71a9e) >>> 0), fair = !G.map || G.map.fair, count = VILLAGE.count[MAP_SIZE] || 2;
  // Sempre aos pares, uma mais perto de cada Base: se não couber para um lado, o outro também fica sem.
  // O povo é do par (os dois lados têm o mesmo); no mapa Grande os dois pares são de povos diferentes
  const peoples = Object.keys(VILLAGE.types), first = Math.floor(seededRandom((((G.map && G.map.seed) || 1) ^ 0x5e11a) >>> 0)() * peoples.length);
  for (let k = 0; k < count / 2; k++) {
    let spot = findSpot(rnd, bases, G.villages, 0, fair);
    if (spot && !fair) {
      const other = findSpot(rnd, bases, [...G.villages, { ...spot[0], size: VILLAGE.size }], 1, fair);
      spot = other && open(bases, [spot[0], other[0]]) ? [spot[0], other[0]] : null;
    }
    if (spot) for (const p of spot) addVillage(p.x, p.y, peoples[(first + k) % peoples.length]);
  }
}

// ---------- aliança, treino, ordens ----------
const onLand = u => !u.dead && !DEF[u.type].boat && !DEF[u.type].ship;
export const someoneNear = (v, team) => G.units.some(u => u.team === team && onLand(u) && distanceTo(u, v) <= VILLAGE.near);
// Por que não dá para se aliar ('' = dá)
export function allyProblem(v, team = 0) {
  if (v.ruined) return 'Aldeia destruída';
  if (v.owner !== null) return v.owner === team ? 'Já é sua aliada' : 'É aliada do inimigo: tome antes';
  if (G.age[team] < VILLAGE.age) return 'Aliança só a partir da Era II';
  if (!someoneNear(v, team)) return 'Leve alguém até ao lado da aldeia';
  if (!canAfford(VILLAGE.cost, team)) return `Falta comida (${VILLAGE.cost.food})`;
  return '';
}
export function ally(v, team = 0) {
  if (allyProblem(v, team)) return false;
  pay(VILLAGE.cost, team);
  v.owner = team; v.loseT = 0;
  if (!v.met[team]) {
    v.met[team] = true;
    for (let i = 0; i < VILLAGE.gift; i++) spawnTroop(v);
  }
  if (team === 0) { toast(`${villageName(v)}: agora é sua aliada`); sfx('ready'); refreshActions(); }
  else if (canSee(v)) toast('O inimigo fez aliança com uma aldeia', 1);
  return true;
}
function spawnTroop(v) {
  const [x, y] = spawnTileNear({ x: v.x, y: v.y, size: v.size, team: v.owner });
  const u = addUnit(troopOf(v), x + 0.5, y + 0.5, v.owner);
  u.village = v.id;
  return u;
}
export const troopsOf = v => G.units.filter(u => u.village === v.id && u.team === v.owner && !u.dead).length;
export function trainProblem(v, team = 0) {
  if (v.ruined || v.owner !== team) return 'Não é sua aliada';
  if (v.queue >= VILLAGE.queue) return 'Fila cheia';
  if (troopsOf(v) + v.queue >= VILLAGE.cap) return `Limite de ${VILLAGE.cap} vivos por aldeia (conta a fila)`;
  if (!canAfford(UNITS[troopOf(v)].cost, team)) return 'Recursos insuficientes';
  return '';
}
export function trainInVillage(v, team = 0) {
  if (trainProblem(v, team)) return false;
  pay(UNITS[troopOf(v)].cost, team);
  v.queue++;
  return true;
}
function refund(v, team) {
  const r = resourcesOf(team), cost = UNITS[troopOf(v)].cost;
  for (let i = 0; i < v.queue; i++) for (const [k, n] of Object.entries(cost)) r[k] += n;
  v.queue = 0; v.queueT = 0;
}
export function cancelTrain(v, team = 0) {
  if (v.owner !== team || !v.queue) return;
  const rest = v.queue - 1;
  v.queue = 1; const t = rest ? v.queueT : 0; refund(v, team); v.queue = rest; v.queueT = t;
}

// Tropa indo até a aldeia. A inimiga: atacando pelo caminho (vence os defensores e fica ao lado = toma)
export function goToVillage(units, v) {
  const tx = v.x + Math.floor(v.size / 2), ty = v.y + v.size;
  moveUnits(units, tx, ty, units[0]?.team === 0 && !G.spectate ? 'player' : 'rect');
  for (const u of units) if (u.state === 'move' && u.goal && u.type !== 'villager' && !DEF[u.type].heal) u.amove = u.goal;
}
export const razable = (v, team = 0) => !v.ruined && v.owner !== null && v.owner !== team;
export function razeOrder(units, v) {
  if (!razable(v, units[0]?.team)) return false;
  const army = units.filter(u => u.type !== 'villager' && !DEF[u.type].support && !DEF[u.type].boat);
  for (const u of army) { moveUnits([u], u.x | 0, u.y | 0); u.state = 'raze'; u.target = v; u.path = null; u.pathTarget = null; u.amove = null; u.goal = null; }
  return army.length > 0;
}
export function updateRaze(u, dt) {
  const v = u.target;
  if (!v || v.kind !== 'v' || !razable(v, u.team)) { u.state = 'idle'; u.target = null; u.path = null; return; }
  const d = DEF[u.type], range = d.rng > 1.5 ? rangeOf(u) : 1;
  const k = reach(u, v, canShoot(u, v, range) ? range : 1.5, dt);
  if (k === -1) { u.state = 'idle'; u.target = null; return; }
  if (k !== 1) return;
  const m = midOf(v); faceTarget(u, m.x, m.y);
  if (u.cooldown > 0) return;
  u.cooldown = d.cd; u.attackAnim = 0.3; u.lastStrike = G.time;
  if (d.rng > 1.5) shootArrow(u.x, u.y, m.x, m.y, u);
  damageVillage(v, attackOf(u, v));
}
export function damageVillage(v, amount) {
  if (v.ruined) return;
  v.hp -= amount;
  if (v.owner === 0 && G.time - (v.alertT ?? -99) > 15) { v.alertT = G.time; toast(`Estão destruindo sua ${villageName(v).toLowerCase()}!`, 2); }
  if (v.hp > 0) return;
  const was = v.owner;
  if (was !== null) refund(v, was);
  v.hp = 0; v.ruined = true; v.owner = null;
  G.effects.push({ kind: 'dust', x: v.x + v.size / 2, y: v.y + v.size / 2, s: 2, t: 0, duration: 1 });
  if (was === 0 || canSee(v)) toast(`${villageName(v)} destruída`, 1);
  refreshActions();
}

// Emboscador (povo da mata): parado junto de uma árvore, o outro lado não o vê. Atirar ou apanhar o revela por um tempo
const REVEAL = 4, FOUND = 2;
const byTree = u => { const x = Math.floor(u.x), y = Math.floor(u.y); for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if (inBounds(i, j) && isTree(G.objectAt[tileIndex(i, j)])) return true; return false; };
export function updateAmbush(u) {
  const moving = u.state === 'move' || !!(u.path && u.path.length);
  u.hid = !moving && G.time - Math.max(u.lastStrike ?? -99, u.lastHit ?? -99) >= REVEAL && byTree(u)
    && !G.units.some(o => o.team !== u.team && !o.dead && Math.hypot(o.x - u.x, o.y - u.y) <= FOUND);
  if (u.hid) u.hidAt = G.time;
}

// ---------- um quadro ----------
export function updateVillages(dt) {
  for (const v of G.villages || []) {
    if (v.ruined || v.owner === null) continue;
    if (v.queue) {
      v.queueT += dt;
      if (v.queueT >= UNITS[troopOf(v)].time) { v.queueT = 0; v.queue--; spawnTroop(v); if (v.owner === 0) refreshActions(); }
    }
    // tomada: gente do outro lado ao lado dela e ninguém do dono
    const T = VILLAGE.take;
    let foes = 0, mine = 0;
    for (const u of G.units) {
      if (!isFighter(u) || u.type === 'scout' || !onLand(u) || distanceTo(u, v) > T.radius) continue;
      if (u.team === v.owner) mine++; else if (u.team < 2) foes++;
    }
    if (foes >= T.foes && !mine) {
      if (!v.loseT && v.owner === 0) toast(`Sua aldeia está sendo tomada: mande tropa em ${T.time} s`, 2);
      v.loseT += dt;
      if (v.loseT >= T.time) {
        const was = v.owner;
        refund(v, was);
        v.owner = null; v.loseT = 0; v.hp = v.maxHp;
        if (was === 0) toast('Você perdeu a aldeia: ela voltou a ser neutra', 2);
        else if (canSee(v)) toast('Aldeia tomada: está neutra, já dá para fazer aliança', 1);
        refreshActions();
      }
    } else v.loseT = 0;
  }
}

// Construir colado numa aldeia que nunca foi aliada de ninguém: ninguém (o jogador só é barrado por aldeia que já viu).
// Na primeira aliança o bloqueio some de vez, para os dois lados
export const nearVillage = (team, x, y, s) => !!G.villages && G.villages.some(v => !v.met[0] && !v.met[1] && Math.max(v.x - x - s, x - v.x - v.size, v.y - y - s, y - v.y - v.size) < VILLAGE.noBuild && (team !== 0 || canSee(v)));
