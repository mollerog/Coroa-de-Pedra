// =====================================================================
// FERAS: domar urso, leão, tigre e pantera, e o que cada fera de guerra faz
// Domar é o contrário do elefante (domesticar.js): a tropa bate até a fera cair exausta (BEAST.weak) e só então o
// aldeão chega perto. Com um domador seu a caminho, a sua tropa para sozinha e não a mata. Exausta (a.down) ela não
// luta e recupera vida; passando de BEAST.rise levanta e ataca de novo: é preciso bater outra vez.
// No máximo BEAST.max de cada fera por time, contando soltas, guardadas, em tropa e em doma.
// De guerra: leão ruge (UNITS.roar), tigre e pantera ficam invisíveis (UNITS.stalk, u.hid). O urso só aguenta muito.
// =====================================================================
import { ANIMALS, BEAST, BUILDINGS, DEF, UNITS } from './config.js';
import { G, everyone, tileIndex } from './state.js';
import { faceTarget, reach, stepTowards } from './movement.js';
import { isFighter } from './combat.js';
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
  return beastCount(team, a.type, but) >= BEAST.max ? `Limite de ${BEAST.max} por jogador: ${animalName(a.type)}` : '';
}

// ---------- a luta para enfraquecer ----------
// A tropa deste time poupa a fera: exausta, com domador dele a caminho ou derrubada por ele
export const heldBeast = (a, team) => !!a.down && (a.downBy === team || !!tamerOf(a, team));
// Fera que este time quer enfraquecer agora (a tropa parada por perto entra na luta, também contra o urso, que não ataca primeiro)
export const wantedBeast = (a, team) => isBeast(a) && !a.down && !!tamerOf(a, team);
function fall(a, team) {
  Object.assign(a, { down: true, downBy: team, state: 'idle', target: null, goal: null, hid: false });
  G.effects.push({ kind: 'dust', x: a.x, y: a.y, s: 0.7, t: 0, duration: 0.7 });
  if (team === 0) { toast(`${animalName(a.type)} caiu de exaustão: a tropa parou e o aldeão pode chegar perto`); sfx('done'); }
}
// Chamado por damage(): com domador do time que bateu, a fera não morre, cai exausta
export function beastHurt(a, source) {
  const team = source?.team;
  if (!isBeast(a) || team == null || !tamerOf(a, team)) return;
  a.hp = Math.max(a.hp, a.maxHp * BEAST.floor);
  if (!a.down && a.hp <= a.maxHp * BEAST.weak) fall(a, team);
}
// Exausta: deitada, recupera; ao levantar ataca a tropa mais perto (sem tropa, o domador). true = nada mais a fazer neste quadro
export function updateDown(a, dt) {
  a.state = 'idle'; a.target = null;
  a.hp = Math.min(a.maxHp, a.hp + a.maxHp * BEAST.heal * dt);
  if (a.hp < a.maxHp * BEAST.rise) return;
  const near = G.units.filter(u => !u.dead && !DEF[u.type].tamed && !DEF[u.type].boat && !DEF[u.type].ship && dist(u, a) <= 6).sort((p, q) => (isFighter(q) - isFighter(p)) || dist(p, a) - dist(q, a))[0];
  if (a.downBy === 0) { toast(`${animalName(a.type)} se levantou! Bata de novo e proteja o aldeão`, 1); sfx('alert'); }
  a.down = false; a.downBy = null;
  if (near) { a.target = near; a.state = 'chase'; a.angryUntil = G.time + 25; }
}

// ---------- o domador ----------
// Fera de pé: ele espera longe, com a tropa entre os dois. true = pode chegar perto (exausta)
export function awaitBeast(u, a, dt, sees) {
  if (!a.down && a.hp <= a.maxHp * BEAST.weak) fall(a, u.team);   // já estava ferida quando ele veio
  if (a.down) return true;
  const d = dist(u, a);
  if (d < BEAST.wait - 1.5) {   // recua; de costas para um obstáculo, tenta de lado
    const k = Math.atan2(u.y - a.y, u.x - a.x);
    u.path = null; u.pathTarget = null;
    for (const r of [0, 0.8, -0.8, 1.5, -1.5]) if (stepTowards(u, u.x + Math.cos(k + r) * 2, u.y + Math.sin(k + r) * 2, dt)) break;
  } else if (d > BEAST.wait + 0.5) {
    if (reach(u, sees ? a : u.tmAt, BEAST.wait, dt) === -1) return null;   // sem caminho
  } else { u.path = null; faceTarget(u, a.x, a.y); }
  if (u.team === 0 && !u.tmAsked && d < BEAST.wait + 2 && !G.units.some(o => o.team === 0 && isFighter(o) && dist(o, a) < 10)) {
    u.tmAsked = true; toast(`O aldeão espera a tropa: ataque ${animalFem(a.type) ? 'a' : 'o'} ${animalName(a.type).toLowerCase()} até cair de exaustão`);
  }
  return false;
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
