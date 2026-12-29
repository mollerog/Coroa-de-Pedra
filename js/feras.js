// =====================================================================
// FERAS: domar urso, leão, tigre, pantera, crocodilo e hipopótamo, e o que cada fera de guerra faz
// Domar é por ISCA, sem bater (decisão do Gabriel, 28/12): em cada rodada o aldeão deixa comida perto do bicho e recua; o
// bicho vem comer. Às vezes ele avança antes (uma mordida). Tropa ou luta por perto espanta: a rodada recomeça e a comida
// se perde. No máximo BEAST.max de cada fera por time (tame.max), contando soltas, guardadas, em tropa e em doma.
// Crocodilo e hipopótamo (só o Egito) não vão à Casa das Feras: domados, já são guardas na água (UNITS beastShip).
// De guerra: leão ruge (UNITS.roar), tigre e pantera ficam invisíveis (UNITS.stalk, u.hid). O urso só aguenta muito.
// =====================================================================
import { ANIMALS, BEAST, BUILDINGS, TAMING, UNITS } from './config.js';
import { G, canAfford, everyone, inBounds, isBlocked, pay, tileIndex } from './state.js';
import { sameLand } from './pathfinding.js';
import { faceTarget, reach, stepTowards } from './movement.js';
import { damage } from './combat.js';
import { scaredBy, scares, tameTime } from './domesticar.js';
import { toast } from './ui.js';
import { animalName, animalFem } from './civ.js';
import { sfx } from './audio.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const isBeast = a => !!a && a.kind === 'a' && !a.guard && !!ANIMALS[a.type].tame?.beast;
const tamerOf = (a, team) => G.units.find(u => u.state === 'tame' && u.target === a && u.team === team && !u.dead);

// ---------- limite e requisitos ----------
export const beastHouse = team => G.buildings.find(b => b.team === team && !b.dead && b.progress >= 1 && b.type === 'beasthouse');
// Quantas feras deste tipo o time tem (animal = 'lion'...); `but` = domador que não conta
export function beastCount(team, animal, but = null) {
  const t = ANIMALS[animal].tame.unit;
  return everyone().filter(u => u.team === team && !u.dead && (u.type === t || UNITS[u.type].mount === t || (u !== but && u.state === 'tame' && u.target?.type === animal))).length
    + G.buildings.reduce((n, b) => n + (b.team === team && !b.dead ? (b.pen || []).filter(k => k === t).length : 0), 0);
}
// Por que não dá para domar esta fera ('' = dá). A era é conferida em tameLock
export function beastLock(team, a, but = null) {
  if (!beastHouse(team)) return 'Domar fera: precisa de uma Casa das Feras pronta';
  return beastCount(team, a.type, but) >= beastMax(a.type) ? `Limite de ${beastMax(a.type)} por jogador: ${animalName(a.type)}` : '';
}
export const beastMax = type => ANIMALS[type].tame.max ?? BEAST.max;

// ---------- a isca ----------
// A tropa parada deste time não vai sozinha para cima do bicho que um domador seu está atraindo
export const beingTamed = (a, team) => !!ANIMALS[a.type].tame?.beast && G.units.some(u => u.state === 'tame' && u.target === a && u.team === team);
export const baitCost = type => { const t = ANIMALS[type].tame; return t.gold ? { food: t.food, gold: t.gold } : { food: t.food }; };
const rand = ([a, b]) => a + Math.random() * (b - a);
function retreat(u, from, dt) {   // recua; de costas para um obstáculo, tenta de lado
  const k = Math.atan2(u.y - from.y, u.x - from.x);
  u.path = null; u.pathTarget = null;
  for (const r of [0, 0.8, -0.8, 1.5, -1.5]) if (stepTowards(u, u.x + Math.cos(k + r) * 2, u.y + Math.sin(k + r) * 2, dt)) return;
}
function restart(u, a) {
  Object.assign(u, { tmStage: 'go', tmS: 0, bait: null });
  Object.assign(a, { lure: null, luredUntil: 0 });
}
// Casa de terra a até 3 casas do bicho na água, a mais perto do aldeão
function shoreSpot(u, a) {
  let best = null, bd = 1e9;
  for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
    const x = Math.floor(a.x) + i, y = Math.floor(a.y) + j, p = { x: x + 0.5, y: y + 0.5 };
    if (!inBounds(x, y) || G.tile[tileIndex(x, y)] === 1 || isBlocked(x, y, u.team) || !sameLand(u, p) || dist(p, a) > 3.2) continue;
    const d = dist(p, u) + dist(p, a);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}
// Uma passada da doma. 'done' = domado; 'nopath' = o aldeão não chega; senão null
export function updateBait(u, a, dt, sees) {
  const B = BEAST.bait, rounds = ANIMALS[a.type].tame.rounds, total = tameTime(u.team, a), fast = total / ANIMALS[a.type].tame.time;
  const at = frac => { u.tmT = ((u.tmRound || 0) + frac) * total / rounds; };
  u.tmStage ||= 'go';
  if (sees) {   // tropa ou luta por perto espanta: a comida se perde
    const threat = dist(u, a) <= BEAST.bait.back + 3 && scaredBy(a);
    if (threat) {
      if (G.time - (u.tmScareT ?? -99) > TAMING.scare.calm) {
        u.tmScares = (u.tmScares || 0) + 1;
        if (u.team === 0) toast(`${animalName(a.type)} se espantou com ${scares(threat) ? 'a tropa' : 'a luta'} por perto: a rodada recomeça. Deixe só o aldeão`);
      }
      u.tmScareT = G.time; restart(u, a); at(0);
      return null;
    }
  }
  if (u.tmStage === 'go') {
    at(0);
    // bicho na água: o aldeão vai à casa de margem mais perto dele (se ele estiver longe da margem, espera)
    const swim = ANIMALS[a.type].swim, spot = swim && sees ? shoreSpot(u, a) : null;
    if (swim && sees && !spot) { u.tmS = 0; u.path = null; return null; }
    const k = reach(u, spot || (sees ? a : u.tmAt), spot ? 0.7 : B.reach, dt);
    if (k === -1) return 'nopath';
    if (k !== 1 || !sees || a.state === 'chase') { u.tmS = 0; return null; }
    faceTarget(u, a.x, a.y);
    Object.assign(a, { lure: null, luredUntil: G.time + 0.5, state: 'idle', target: null });
    u.working = true;
    if ((u.tmS += dt) < B.place) return null;
    const cost = baitCost(a.type);
    if (!canAfford(cost, u.team)) {
      if (!u.tmHungry && u.team === 0) toast(`Falta para a isca: ${cost.food} de comida${cost.gold ? ` e ${cost.gold} de ouro` : ''}`);
      u.tmHungry = true; u.tmS = B.place; u.working = false;
      return null;
    }
    pay(cost, u.team); u.tmHungry = false;
    const d = dist(u, a) || 1;
    Object.assign(u, { tmStage: 'back', tmS: 0, bait: { x: u.x + (a.x - u.x) / d * 0.8, y: u.y + (a.y - u.y) / d * 0.8 }, tmLunge: Math.random() < B.lunge });
    return null;
  }
  const bait = u.bait;
  u.tmS += dt;
  Object.assign(a, { luredUntil: G.time + 0.5, hid: false });
  if (u.tmStage === 'back') {
    at(0.2);
    if (u.tmLunge && u.tmS >= 0.5) {
      u.tmLunge = false; a.attackAnim = 0.3;
      G.effects.push({ kind: 'dust', x: u.x, y: u.y, s: 0.5, t: 0, duration: 0.5 });
      if (u.team === 0) toast(`${animalName(a.type)} avançou antes da hora e mordeu o aldeão`, 1);
      damage(u, ANIMALS[a.type].dmg, a);
    }
    if (dist(u, bait) < B.back && u.tmS < 5) retreat(u, bait, dt);
    else Object.assign(u, { tmStage: 'wait', tmS: 0, tmDelay: rand(B.delay), path: null });
    return null;
  }
  faceTarget(u, a.x, a.y);
  if (u.tmStage === 'wait') {
    at(0.3);
    if (u.tmS >= u.tmDelay) Object.assign(u, { tmStage: 'eat', tmS: 0, tmEat: 0 });
    return null;
  }
  a.lure = [bait.x, bait.y];
  if (dist(a, bait) > 1.4 && u.tmS < 8) { at(0.3); return null; }   // vindo (o da água para na margem)
  u.tmEat += dt / fast;
  at(0.3 + 0.7 * Math.min(1, u.tmEat / B.eat));
  if (u.tmEat < B.eat) return null;
  u.tmRound = (u.tmRound || 0) + 1;
  restart(u, a);
  return u.tmRound >= rounds ? 'done' : null;
}

// ---------- feras de guerra ----------
// Escondida para o outro time (o dono sempre vê). Prédio e tropa inimigos a `stalk` casas a descobrem
export const unseen = (o, team) => !!o.hid && o.team !== team;
const REVEAL = 4;   // s à vista depois de bater ou apanhar
export function updateStalk(u) {
  const r = UNITS[u.type].stalk, busy = G.time - Math.max(u.lastStrike ?? -99, u.lastHit ?? -99) < REVEAL;
  const near = busy || G.units.some(o => o.team !== u.team && !o.dead && dist(o, u) <= r)
    || G.buildings.some(b => b.team !== u.team && !b.dead && Math.hypot(u.x - (b.x + b.size / 2), u.y - (b.y + b.size / 2)) <= r + b.size / 2);
  u.hid = !near;
  if (u.hid) u.hidAt = G.time;
}
// Bote do tigre: o 1º golpe até 6 s depois de sair do esconderijo
export function pounce(u) {
  const p = UNITS[u.type].pounce;
  if (!p || G.time - (u.hidAt ?? -99) > 6) return 0;
  u.hidAt = -99;
  G.effects.push({ kind: 'dust', x: u.x, y: u.y, s: 0.5, t: 0, duration: 0.5 });
  return p;
}
// Rugido do leão: com montado inimigo perto, durante a luta. Quem ouve causa menos dano por um tempo (attackOf)
export function updateRoar(u) {
  const R = UNITS[u.type].roar;
  if (u.state !== 'attack' || G.time < (u.roarT || 0)) return;
  const hit = G.units.filter(o => o.team !== u.team && !o.dead && UNITS[o.type].mounted && dist(o, u) <= R.radius);
  if (!hit.length) return;
  u.roarT = G.time + R.every;
  for (const o of hit) o.fearUntil = G.time + R.last;
  G.effects.push({ kind: 'roar', x: u.x, y: u.y, r: R.radius, t: 0, duration: 0.9 });
  if (G.fog?.vis?.[tileIndex(Math.floor(u.x), Math.floor(u.y))] !== 0) sfx('roar');
}
export const fearOf = u => u.fearUntil > G.time ? 1 - BEAST.fear : 1;
// "ao Cercado" / "à Casa das Feras": concordância com o nome da construção
export const toThe = type => `${BUILDINGS[type].fem ? 'à' : 'ao'} ${BUILDINGS[type].name}`;
export const inThe = type => `${BUILDINGS[type].fem ? 'na' : 'no'} ${BUILDINGS[type].name}`;
