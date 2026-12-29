// =====================================================================
// DOMESTICAR, CERCADO E APRISCO
// Vale para qualquer animal com `tame` em ANIMALS (config.js): elefante, camelo, búfalo (Cercado), ovelha e cabra (Aprisco), urso, leão, tigre e pantera (Casa das Feras, regras próprias em feras.js) (noAi = a IA não domestica).
// O aldeão chega perto e enche uma barra (u.tmT, como a do Sacerdote). Cheia: o animal sai de G.fauna e vira
// uma unidade do time (UNITS com `tamed`), que só anda e não ocupa população. Animal bravo não se deixa domesticar.
// Cada rodada gasta comida; tropa ou luta por perto assusta o animal e a rodada recomeça (TAMING.scare).
// Construção com `pen` ({ cap, takes }): guarda até `cap` domesticados dos tipos `takes`, em b.pen (lista de tipos).
// Aprisco: updateFold paga a comida e faz as crias (FOLD). Cercado: treinar uma unidade com `mount`
// gasta 1 guardado, no fim do treino. Construção que cai ou é derrubada solta os guardados em volta.
// =====================================================================
import { civHas, noTame, animalName, animalFem } from './civ.js';
import { ANIMALS, AGES, BUILDINGS, DEF, FOLD, TAMING, UNITS } from './config.js';
import { G, canAfford, cityOn, pay, resourcesOf } from './state.js';
import { harvested } from './stats.js';
import { sameLand } from './pathfinding.js';
import { reach, faceTarget, ordered, stepTowards } from './movement.js';
import { isFighter, teamSees } from './combat.js';
import { addUnit } from './entities.js';
import { startGather } from './units.js';
import { toast, refreshActions } from './ui.js';
import { sfx } from './audio.js';
import { breakFree } from './fauna.js';
import { beastLock, inThe, isBeast, toThe, updateBait } from './feras.js';
import { freeWater } from './pesca.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const tameOf = a => (a && a.kind === 'a' && !a.guard && !a.dead && ANIMALS[a.type].tame) || null;
export const angry = a => a.state === 'chase' || a.state === 'flee';
// Há o que domesticar nesta partida? (Caça desligada ou Debug IAs: some o Cercado do menu)
export const tamingOn = () => !!G.showcase || !!G.faunaNear || (G.fauna || []).some(a => ANIMALS[a.type].tame) || G.units.some(u => DEF[u.type].tamed);
// Dá para ter este domesticado nesta partida? (o botão de treino do Cercado só aparece se o mapa tiver o animal)
export const mountOn = mount => !!G.showcase || Object.keys(ANIMALS).some(k => ANIMALS[k].tame?.unit === mount && (G.faunaNear?.type === k || G.faunaFlock?.type === k || G.faunaWant?.[k] > 0 || G.faunaBeasts?.want[k] > 0 || (G.fauna || []).some(a => a.type === k)))
  || G.units.some(u => u.type === mount) || G.buildings.some(b => (b.pen || []).includes(mount));
// A construção que guarda este tipo de domesticado, e se vale construí-la nesta partida (há o animal)
export const penFor = unit => { const key = Object.keys(BUILDINGS).find(k => BUILDINGS[k].pen?.takes.includes(unit)); return key && { key, ...BUILDINGS[key] }; };
// (o Cercado do Egito também treina os carros, que não pedem animal: aparece sempre)
export const penOn = (type, team = 0) => (type === 'corral' && G.civ?.[team] === 'egypt') || BUILDINGS[type].pen.takes.some(mountOn)
  || (type === 'beasthouse' && G.civ?.[team] === 'egypt' && (mountOn('tamecroc') || mountOn('tamehippo')));   // libera a doma dos da água
const low = a => animalName(a.type).toLowerCase(), fem = (a, f, m) => animalFem(a.type) ? f : m;   // concordância nos avisos
export const tameTime = (team, a) => ANIMALS[a.type].tame.time * (cityOn(team, 'taming') ? TAMING.fast : 1);
// Por que este time ainda não pode domesticar o animal ('' = pode)
export function tameLock(team, a) {
  const age = tameOf(a)?.age, pen = age && penFor(tameOf(a).unit)?.key;
  if (noTame(a.type, team)) return ANIMALS[a.type].swim ? 'Só o Egito doma este animal' : 'O Egito não doma tigre';
  if (pen && (!civHas(pen, team) || !civHas(tameOf(a).unit, team))) return 'O Egito não domestica este animal';
  return !age ? 'Este animal não pode ser domesticado' : G.age[team] < age ? `${isBeast(a) ? 'Domar' : 'Domesticar'}: requer ${AGES[age - 1].name}` : isBeast(a) ? beastLock(team, a) : '';
}

// at = onde o animal foi visto (a IA manda ao lugar lembrado, não ao real)
export function startTame(u, a, at = a) {
  const back = u.state === 'gather' ? u.target : u.state === 'tame' ? u.tmBack : null;   // volta ao trabalho no fim
  ordered(u);
  Object.assign(u, { state: 'tame', target: a, path: null, pathTarget: null, amove: null, explore: false, buildQueue: null, hunting: false, tmT: 0, tmRound: 0, tmFed: 0, tmHungry: false, tmScares: 0, tmScareT: -99, tmStage: 'go', tmS: 0, bait: null, tmHit: u.lastHit, tmBack: back, tmAt: { x: at.x, y: at.y } });
}
export function stopTame(u) {
  const r = u.tmBack;
  if (u.target?.lure) Object.assign(u.target, { lure: null, luredUntil: 0 });
  Object.assign(u, { state: 'idle', target: null, path: null, pathTarget: null, tmT: 0, tmBack: null, bait: null });
  if (r && !r.dead) startGather(u, r);
}
// Quem assusta: tropa (não conta Explorador nem barco)
export const scares = u => isFighter(u) && u.type !== 'scout' && !u.dead && !DEF[u.type].boat && !DEF[u.type].ship;
// O que está assustando o animal agora: tropa perto ou luta em volta (null = calmo)
export function scaredBy(a) {
  const S = TAMING.scare, fresh = t => G.time - (t ?? -99) < S.calm;
  return G.units.find(o => (scares(o) && dist(o, a) <= S.troop) || (dist(o, a) <= S.fight && !(o.state === 'tame' && o.target === a) && (fresh(o.lastStrike) || fresh(o.lastHit))))   // a mordida no próprio domador não conta
    || G.fauna.find(o => o !== a && dist(o, a) <= S.fight && (fresh(o.lastStrike) || fresh(o.lastHit))) || null;
}
export const tamedBy = a => G.units.find(u => u.state === 'tame' && u.target === a);

// Ordem com aldeões selecionados: um aldeão por animal. Os que sobram vão nos outros do grupo.
export function tameOrder(villagers, a) {
  const why = tameLock(0, a);
  if (why) { toast(`${why}. Para caçar, use o botão Atacar`); return 0; }
  const herd = [a, ...G.fauna.filter(o => o !== a && o.type === a.type && !o.dead && dist(o, a) <= 14 && !tamedBy(o) && teamSees(0, o.x, o.y)).sort((p, q) => dist(p, a) - dist(q, a))];
  const free = [...villagers];
  let n = 0;
  for (const o of herd) {
    if (!free.length || tameLock(0, o)) break;   // (a fera tem limite por jogador)
    free.sort((p, q) => dist(p, o) - dist(q, o));
    startTame(free.shift(), o); n++;
  }
  return n;
}

// Botão Domesticar no painel do animal: o Domesticador livre mais perto; sem nenhum, o aldeão parado mais perto
export function callTamer(a) {
  const why = tameLock(0, a);
  if (why) { toast(why); return null; }
  if (tamedBy(a)?.team === 0) { toast('Já tem um aldeão domesticando este animal'); return null; }
  const vs = G.units.filter(u => u.team === 0 && u.type === 'villager' && sameLand(u, a)).sort((p, q) => dist(p, a) - dist(q, a));
  const u = vs.find(v => v.tamer && v.state !== 'tame') || vs.find(v => v.state === 'idle');
  if (!u) { toast('Nenhum Domesticador livre nem aldeão parado: selecione um aldeão e mande'); return null; }
  startTame(u, a);
  toast(`${u.tamer ? 'Domesticador' : 'Aldeão'} a caminho ${fem(a, 'da', 'do')} ${low(a)}`);
  return u;
}

export function updateTame(u, dt) {
  const a = u.target;
  if (!tameOf(a) || !G.fauna.includes(a)) { stopTame(u); return; }
  // Soltou-se entre as rodadas: o aldeão segue o rastro. Fora da vista: vai até onde o animal foi visto por último e desiste se ele não estiver lá
  const sees = teamSees(u.team, a.x, a.y);
  if (sees || ((u.tmRound || u.tmScares) && a.state === 'flee')) { u.tmAt.x = a.x; u.tmAt.y = a.y; }
  else if (dist(u, u.tmAt) < 2.5) { if (u.team === 0) toast('O animal não está mais aqui'); stopTame(u); return; }
  const total = tameTime(u.team, a), round = total / ANIMALS[a.type].tame.rounds, done = (u.tmRound || 0) * round;   // rodada vencida não se perde
  const beast = isBeast(a);
  if (beast) {   // fera: isca (feras.js)
    const r = updateBait(u, a, dt, sees);
    if (r === 'nopath') { if (u.team === 0) toast('Não há caminho até o animal'); stopTame(u); }
    else if (r === 'done') { tamed(a, u.team); stopTame(u); }
    return;
  }
  if (u.lastHit !== u.tmHit) { u.tmHit = u.lastHit; u.tmT = Math.min(u.tmT, done); }
  // Já perto: os últimos passos em linha reta (a casa vizinha pode ficar a mais de `reach` do animal)
  const d = dist(u, a), near = sees && d <= TAMING.near;
  const threat = near && !angry(a) && scaredBy(a);
  if (threat) {   // susto: a rodada recomeça (e come de novo) e ele foge para longe de quem o assustou
    u.tmT = done; u.tmFed = 0;
    if (G.time - (u.tmScareT ?? -99) > TAMING.scare.calm) {
      u.tmScares = (u.tmScares || 0) + 1; u.tmScareT = G.time;
      if (u.team === 0 && u.tmScares % 4 === 1) toast(`${animalName(a.type)} se assustou com ${scares(threat) ? 'a tropa' : 'a luta'} por perto: a rodada recomeça. Deixe só o aldeão com ele`);
      breakFree(a, threat, TAMING.scare.flee);
    }
    return;
  }
  if (near && d > TAMING.reach) stepTowards(u, a.x, a.y, dt);
  const k = near ? 1 : reach(u, sees ? a : u.tmAt, TAMING.reach, dt);
  if (k === -1) { if (u.team === 0) toast('Não há caminho até o animal'); stopTame(u); return; }
  if (k !== 1 || !sees || angry(a)) { u.tmT = Math.max(Math.min(u.tmT, done), u.tmT - dt); return; }   // longe ou bravo: a barra escorre
  faceTarget(u, a.x, a.y);
  a.holdUntil = G.time + 0.5;   // o animal para enquanto é domesticado (fauna.js)
  if (u.tmFed !== (u.tmRound || 0) + 1) {   // cada rodada começa com comida
    const cost = { food: ANIMALS[a.type].tame.food };
    if (!canAfford(cost, u.team)) {
      if (!u.tmHungry) {   // faltou: perde a confiança (uma rodada, uma vez) e espera a comida
        u.tmHungry = true; u.tmFed = 0;
        const back = u.tmRound > 0;
        if (back) u.tmRound--;
        u.tmT = (u.tmRound || 0) * round;
        if (u.team === 0) toast(`Falta comida para ${fem(a, 'a', 'o')} ${low(a)} (${cost.food} por rodada)${back ? `: ${fem(a, 'ela', 'ele')} perdeu a confiança e voltou uma rodada` : ''}`);
      }
      return;
    }
    pay(cost, u.team); u.tmFed = (u.tmRound || 0) + 1; u.tmHungry = false;
  }
  u.working = true;
  u.tmT += dt;
  if (u.tmT >= total) { tamed(a, u.team); stopTame(u); return; }
  if (u.tmT >= done + round) {   // fim da rodada: o animal se solta, e o aldeão vai atrás
    u.tmRound = Math.floor(u.tmT / round);
    breakFree(a, u, ANIMALS[a.type].tame.away ?? TAMING.away[u.tmRound - 1] ?? TAMING.away.at(-1));
    if (u.team === 0) toast(`${animalName(a.type)} se soltou (rodada ${u.tmRound} de ${ANIMALS[a.type].tame.rounds}): o aldeão vai atrás`);
  }
}

// O animal vira unidade do time, com a mesma parte da vida
function tamed(a, team) {
  a.dead = true;   // quem mirava nele larga
  G.fauna = G.fauna.filter(o => o !== a);
  const type = ANIMALS[a.type].tame.unit, [x, y] = UNITS[type].beastShip ? waterNear(a.x, a.y) : [a.x, a.y];
  const t = addUnit(type, x, y, team);
  if (UNITS[type].beastShip) t.stance = 'hold';   // guarda: não sai atrás de ninguém
  t.hp = Math.max(1, t.maxHp * a.hp / a.maxHp); t.face = a.face;
  G.selection = G.selection.map(s => s === a ? (team === 0 ? t : null) : s).filter(Boolean);
  G.effects.push({ kind: 'convert', x: t.x, y: t.y, t: 0, duration: 0.9 });
  if (team === 0) {
    toast(UNITS[type].beastShip ? `${animalName(a.type)} domado! Ele já é um guarda na água` : `${animalName(a.type)} ${isBeast(a) ? fem(a, 'domada! Selecione-a', 'domado! Selecione-o') : fem(a, 'domesticada! Selecione-a', 'domesticado! Selecione-o')} e leve ${toThe(penFor(t.type).key)}`); sfx('done'); refreshActions();
  }
  return t;
}

// Casa de água livre mais perto (o bicho pode ter comido a isca na margem)
function waterNear(x, y) {
  let best = [x, y], bd = 1e9;
  for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
    const tx = Math.floor(x) + i, ty = Math.floor(y) + j, d = Math.hypot(tx + 0.5 - x, ty + 0.5 - y);
    if (d < bd && freeWater(tx, ty)) { bd = d; best = [tx + 0.5, ty + 0.5]; }
  }
  return best;
}

// ---------- Cercado e Aprisco ----------
export const penCount = b => (b.pen || []).length;
export const penCap = b => DEF[b.type].pen.cap;
export const penTakes = (b, type) => DEF[b.type].pen.takes.includes(type);
// Casa das Feras (pen.single): só uma espécie por vez. Devolve a que está lá dentro e impede a entrada desta, ou null
export const penRival = (b, type) => DEF[b.type].pen.single && (b.pen || []).find(t => t !== type) || null;
// Guardados de um tipo que ainda não estão reservados pela fila de treino
export const penFree = (b, mount) => (b.pen || []).filter(t => t === mount).length - b.queue.filter(t => UNITS[t].mount === mount).length;

// Ordem de guardar: devolve quantos foram (cada construção só aceita os seus tipos)
export function penOrder(herd, b) {
  const go = herd.filter(u => penTakes(b, u.type) && !penRival(b, u.type)), no = herd.find(u => !penTakes(b, u.type)), rival = herd.map(u => penTakes(b, u.type) && penRival(b, u.type)).find(Boolean);
  go.forEach(u => startEnter(u, b));
  if (no) toast(`${UNITS[no.type].short} não entra ${inThe(b.type)}: leve ${toThe(penFor(no.type).key)}`);
  else if (rival) toast(rivalText(b, rival));
  return go.length;
}
const rivalText = (b, t) => `${DEF[b.type].name}: uma espécie por vez. Treine primeiro o que está lá dentro (${UNITS[t].short.toLowerCase()})`;
export function startEnter(u, b) {
  ordered(u);
  Object.assign(u, { state: 'enter', target: b, path: null, pathTarget: null, amove: null, penWarned: false });
}
// Anda até a construção e entra. Cheia ou ainda em obra: espera do lado de fora
export function updateEnter(u, dt) {
  const b = u.target;
  if (!b || b.dead || b.team !== u.team || !DEF[b.type].pen) { u.state = 'idle'; u.target = null; u.path = null; return; }
  const k = reach(u, b, 1.2, dt);
  if (k === -1) { u.state = 'idle'; u.target = null; return; }
  if (k !== 1) return;
  faceTarget(u, b.x + b.size / 2, b.y + b.size / 2);
  if (b.progress < 1) return;
  const rival = penRival(b, u.type);
  if (rival) {   // outra espécie entrou antes: espera esvaziar
    if (u.team === 0 && !u.penWarned) { u.penWarned = true; toast(rivalText(b, rival)); }
    return;
  }
  if (penCount(b) >= penCap(b)) {
    if (u.team === 0 && !u.penWarned) { u.penWarned = true; toast(`${DEF[b.type].name} ${DEF[b.type].fem ? 'cheia' : 'cheio'} (${penCap(b)}): o animal espera do lado de fora`); }
    return;
  }
  (b.pen ||= []).push(u.type);
  u.dead = true;   // sai do mapa sem morrer
  G.units = G.units.filter(o => o !== u);
  G.selection = G.selection.filter(o => o !== u);
  if (u.team === 0) { sfx('done'); refreshActions(); }
}
export const spendMount = (b, mount) => { const i = (b.pen || []).indexOf(mount); if (i >= 0) b.pen.splice(i, 1); };

// A construção caiu: os guardados ficam soltos no lugar, ainda do time
export function releasePen(b) {
  const list = b.pen || [], k = b.size / 5;
  b.pen = [];
  list.forEach((t, i) => addUnit(t, b.x + k * (1 + (i % 3) * 1.4), b.y + k * (1 + Math.floor(i / 3) * 1.6), b.team));
  if (list.length && b.team === 0) toast(`${DEF[b.type].name} ${DEF[b.type].fem ? 'perdida' : 'perdido'}: ${list.length > 1 ? list.length + ' animais ficaram soltos' : '1 animal ficou solto'}`, 1);
}

// Aprisco: a espécie que procria (2 ou mais iguais lá dentro; com as duas, a mais numerosa)
export const breeder = b => penCount(b) >= penCap(b) ? null : DEF[b.type].pen.takes.map(t => [t, (b.pen || []).filter(o => o === t).length]).filter(([, n]) => n >= 2).sort((p, q) => q[1] - p[1])[0]?.[0] || null;
export function updateFold(b, dt) {
  const n = penCount(b);
  if (!n) return;
  b.foldFood = (b.foldFood || 0) + n * FOLD.food * dt;
  const pay = Math.floor(b.foldFood);
  if (pay) { b.foldFood -= pay; resourcesOf(b.team).food += pay; harvested(b.team, pay); }
  const kind = breeder(b);
  b.breedT = kind ? (b.breedT || 0) + dt : 0;
  if (kind && b.breedT >= FOLD.breed) { b.breedT = 0; b.pen.push(kind); if (b.team === 0) refreshActions(); }
}
