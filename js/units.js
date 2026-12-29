// =====================================================================
// COMPORTAMENTO DAS UNIDADES
// Cada unidade tem um "state" e esta parte decide o que ela faz a cada
// quadro: andar, coletar, construir ou atacar.
// =====================================================================
import { civName } from './civ.js';
import { updatePowers, bugle, aura } from './poderes.js';
import { updateRaze, updateAmbush } from './aldeias.js';
import { EGYPT_TECH, STANCE, DEF, UNITS, BUILDINGS, RESOURCES, RESOURCE_NAMES, RESOURCE_SEARCH_RADIUS, FAR_GATHER_RADIUS, CARRY_CAPACITY, WHEELBARROW, GATHER_TECH, PLOW_FOOD, MINE, SAW, TECH_B, DEEP_MINE, MILL, FAUNA, MEDIEVAL_TECH } from './config.js';
import { shutIn } from './passagem.js';
import { G, canAfford, pay, resourcesOf, tileIndex, inBounds, cityOn, oreOf, turbo, cheat, aiTeam, stoneSpeed, monBonus, relicBonus } from './state.js';
import { deliver } from './stats.js';
import { distanceTo, sameLand } from './pathfinding.js';
import { farmAt } from './porta.js';
import { reach, updateMove, faceTarget } from './movement.js';
import { updateAttack, nearestThreat, lookForFight, isFighter, siegeTarget, stanceOf, engage, rangeOf, nearestBuilding } from './combat.js';
import { removeResource, kill } from './entities.js';
import { raid } from './enemy.js';
import { toast } from './ui.js';
import { tileSeen } from './fog.js';
import { sfx } from './audio.js';
import { hint } from './dicas.js';
import { isMonument, announceMonument } from './monumento.js';
import { updateScout } from './explorar.js';
import { updateBoat } from './pesca.js';
import { hunterJob, startHunt } from './fauna.js';
import { updateRelicJob } from './reliquias.js';
import { updateEscort } from './escolta.js';
import { updateWard } from './guarda.js';
import { updateConvert, priestThink, priestFlees, battleNear } from './conversao.js';
import { updateShip } from './navio.js';
import { updateTame, updateEnter } from './domesticar.js';
import { updateShelter } from './abrigo.js';
import { updateRide } from './ariete.js';
import { buildCost } from './civ.js';
import { updateFlee } from './fuga.js';
import { updateRoar, updateStalk } from './feras.js';

const WORK_RANGE = 0.9;   // distância para coletar/construir/entregar
const CART_RANGE = 1.6;   // entregar no Carro de bois: distância até o meio dele (o caminho para na casa ao lado)

export function updateUnit(u, dt) {
  if (u.pose !== undefined) return;   // figura travada do Debug vitrine (showcase.js)
  u.cooldown -= dt;
  u.walking = false;
  u.working = false;
  if (u.hitFlash > 0) u.hitFlash -= dt;
  if (u.attackAnim > 0) u.attackAnim -= dt;
  if (u.type === 'fishboat') { updateBoat(u, dt); return; }   // barco: só anda na água (pesca.js)
  if (DEF[u.type].ship) { updateShip(u, dt); return; }        // Galé (navio.js)
  if (DEF[u.type].ambush) updateAmbush(u);
  if (DEF[u.type].egypt && updatePowers(u, dt)) return;   // Debug expansão
  if (u.type === 'bugler') bugle(u);   // Corneteiro (Egito)
  if (DEF[u.type].aura) aura(u);        // apoios (Egito, Confessor, Pregador)
  if (u.type === 'templar' && u.hp < u.maxHp && cityOn(u.team, 'oath') && G.time - (u.lastHit ?? -99) > MEDIEVAL_TECH.oath.calm) u.hp = Math.min(u.maxHp, u.hp + MEDIEVAL_TECH.oath.hp * dt);   // Juramento
  if (u.type === 'scout') updateScout(u, dt);   // Explorar sozinho

  if (u.state === 'flee') { updateFlee(u, dt); return; }         // aldeão atacado (fuga.js)
  if (u.state === 'shelter') { updateShelter(u, dt); return; }   // indo se abrigar: não para por nada

  // A cada 0,5 s, unidades militares paradas procuram inimigos por perto;
  // as que marcham para lutar também olham em volta
  u.thinkTimer -= dt;
  if (u.thinkTimer <= 0) {
    u.thinkTimer = 0.5;
    if (DEF[u.type].stalk) updateStalk(u);
    if (DEF[u.type].roar) updateRoar(u);
    if (DEF[u.type].priest && priestThink(u)) { /* converte, recua ou espera a tropa */ }
    else if (DEF[u.type].heal) healerThink(u);
    else if (u.state === 'idle' && isFighter(u) && !u.explore) {
      // sua máquina de cerco: o que estiver ao alcance, prédio primeiro
      const st = stanceOf(u);
      const e = st === 'none' ? null
        : u.type === 'ram' || (u.team === 0 && DEF[u.type].siege) ? siegeTarget(u)
        : st === 'hold' ? nearestThreat(u, u.team, rangeOf(u) + 0.4)
        : nearestThreat(u, u.team, aiTeam(u.team) ? 7 : 6, u.dropUntil > G.time ? u.dropId : 0);
      const bld = !e && st !== 'none' && (!DEF[u.type].siege || u.type === 'ram') ? nearestBuilding(u, st === 'hold' ? rangeOf(u) + 0.2 : STANCE.bldRadius) : null;
      if (e || bld) engage(u, e || bld);
      else if (u.raider) raid(u);
    } else if (isFighter(u) && !u.explore) lookForFight(u);
  }

  if (DEF[u.type].priest && priestFlees(u, dt)) return;   // corpo a corpo chegando: recua

  if ((u.guardOf || u.guardSpot) && updateEscort(u, dt)) return;   // Templário acompanhando o Monge

  if (u.wardOf && updateWard(u, dt)) return;   // Guarda escoltando um aldeão

  switch (u.state) {
    case 'move':   updateMove(u, dt); break;
    case 'gather': updateGather(u, dt); break;
    case 'build':  updateBuild(u, dt); break;
    case 'attack': updateAttack(u, dt); break;
    case 'heal':   updateHeal(u, dt); break;
    case 'convert': updateConvert(u, dt); break;
    case 'tame':   updateTame(u, dt); break;
    case 'enter':  updateEnter(u, dt); break;
    case 'relic':  updateRelicJob(u, dt); break;
    case 'raze':   updateRaze(u, dt); break;
    case 'ride':   updateRide(u, dt); break;
  }
  // Caçador: parado, procura carcaça ou presa pacífica perto, a cada 1 s
  if (u.hunter && u.state === 'idle') {
    u.hunterTimer = (u.hunterTimer || 0) - dt;
    if (u.hunterTimer <= 0) {
      u.hunterTimer = 1;
      const job = hunterJob(u);
      if (job) { if (job.kind === 'gather') startGather(u, job.target); else startHunt(u, job.target); }
    }
  }
  // Encarregado de obras: procura obra/conserto a cada 1 s quando está
  // coletando ou parado (não interrompe uma ordem de andar sua)
  if (u.builder && (u.state === 'idle' || u.state === 'gather')) {
    u.builderTimer = (u.builderTimer || 0) - dt;
    if (u.builderTimer <= 0) {
      u.builderTimer = 1;
      const job = builderJob(u);
      if (job) startBuild(u, job);
    }
  }
}

// ---------------------------------------------------------------------
// MONGE: cura uma unidade por vez (a mais ferida por perto).
// Só procura sozinho quando está parado: uma ordem sua de andar vale.
// ---------------------------------------------------------------------
const HEAL_LOOK = 7;
const inMelee = o => G.units.some(e => e.team !== o.team && !e.dead && isFighter(e) && Math.hypot(e.x - o.x, e.y - o.y) < 3);
function healTarget(u) {
  let best = null, bestScore = 1e9;
  for (const o of G.units) {
    if (o === u || o.team !== u.team || o.dead || o.hp >= o.maxHp || DEF[o.type].boat || !sameLand(u, o)) continue;   // navio se conserta na Doca
    if (u.healSkip && u.healSkip.id === o.id && G.time < u.healSkip.until) continue;   // não deu para chegar há pouco
    const d = Math.hypot(o.x - u.x, o.y - u.y);
    if (d > HEAL_LOOK || (DEF[u.type].priest && inMelee(o))) continue;   // Sacerdote não entra na briga para curar
    const score = d - (1 - o.hp / o.maxHp) * 8 - (isFighter(o) ? 2 : 0);   // mais ferido e tropa primeiro
    if (score < bestScore) { bestScore = score; best = o; }
  }
  return best;
}

function healerThink(u) {
  if (u.state !== 'idle' || u.relic) return;   // com a relíquia nas mãos não cura
  const t = healTarget(u);
  if (t) { u.state = 'heal'; u.target = t; u.path = null; return; }
  if (u.raider && !(DEF[u.type].priest && battleNear(u))) raid(u);   // inimigo: acompanha o ataque (o Sacerdote não entra na briga)
}

function updateHeal(u, dt) {
  const t = u.target;
  if (!t || t.dead || t.hp >= t.maxHp || u.relic) { u.state = 'idle'; u.target = null; u.path = null; return; }
  const k = reach(u, t, u.type === 'healer' && cityOn(u.team, 'vigil') ? MEDIEVAL_TECH.vigil : DEF[u.type].healRng ?? DEF[u.type].rng, dt);
  if (k === -1) { u.healSkip = { id: t.id, until: G.time + 5 }; u.state = 'idle'; u.target = null; return; }
  if (k !== 1) return;
  faceTarget(u, t.x, t.y);
  u.working = true;
  t.hp = Math.min(t.maxHp, t.hp + DEF[u.type].heal * (cityOn(u.team, 'herbs') ? TECH_B.herbs : 1) * (1 + monBonus(u.team, 'heal')) * dt);
  u.healFx = (u.healFx || 0) - dt;
  if (u.healFx <= 0) { u.healFx = 0.6; G.effects.push({ kind: 'heal', x: t.x, y: t.y, t: 0, duration: 0.9 }); }
}

// ---------------------------------------------------------------------
// COLETA
// Fases: 'go' (indo até o recurso) -> 'work' (coletando)
//        -> 'drop' (levando ao Castelo/Depósito) -> volta para 'go'
// O alvo pode ser um recurso do mapa (árvore, ouro, frutas) ou uma Fazenda.
// ---------------------------------------------------------------------

// O que se coleta de um alvo e quanto tempo leva
function gatherInfo(target) {
  if (isDeep(target)) return { gives: BUILDINGS[target.type].gives, gatherTime: DEEP_MINE.gatherTime };
  if (target.kind === 'b') return { gives: 'food', gatherTime: BUILDINGS.farm.gatherTime };
  return RESOURCES[target.type];
}
const isFarm = t => t && t.kind === 'b' && t.type === 'farm';
const isDeep = t => t && t.kind === 'b' && !!BUILDINGS[t.type].deep;

// Mina profunda: até 3 aldeões trabalhando (fora "u")
export const minersAt = (b, except) => G.units.filter(v => v !== except && v.state === 'gather' && v.target === b).length;
const deepIsFree = (b, u) => b.progress >= 1 && !b.dead && minersAt(b, u) < DEEP_MINE.workers;
export function findFreeDeep(pos, u, radius = RESOURCE_SEARCH_RADIUS, type = 'deepmine') {
  let best = null, bestD = radius;
  for (const b of G.buildings) {
    if (b.type !== type || b.team !== u.team || !deepIsFree(b, u) || !sameLand(u, b)) continue;
    const d = Math.hypot(b.x + 1 - pos.x, b.y + 1 - pos.y);
    if (d < bestD) { bestD = d; best = b; }
  }
  return best;
}

// Quem está trabalhando nessa fazenda (fora "u")?
export function farmerOf(farm, except) {
  return G.units.find(v => v !== except && v.state === 'gather' && v.target === farm) || null;
}
const farmIsFree = (farm, u) => farm.progress >= 1 && !farm.dead && !farmerOf(farm, u);

// Recurso com pelo menos uma casa livre em volta (dá para chegar nele).
// Árvore no miolo da floresta não tem: o aldeão ficaria rodeando.
export function exposed(r) {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = r.x + dx, y = r.y + dy;
    if ((dx || dy) && inBounds(x, y) && !G.blocked[tileIndex(x, y)]) return true;
  }
  return false;
}

// Clicou numa árvore do miolo? Usa a árvore acessível mais perto dela
// (e, entre as parecidas, a mais perto do aldeão)
function accessibleNear(u, r) {
  if (r.kind !== 'r' || exposed(r)) return r;
  let best = null, bestScore = 1e9;
  for (const o of G.resources) {
    if (o.type !== r.type || !exposed(o)) continue;
    const d = Math.hypot(o.x - r.x, o.y - r.y);
    if (d > 6) continue;
    const score = d * 2 + Math.hypot(o.x + 0.5 - u.x, o.y + 0.5 - u.y) * 0.5;
    if (score < bestScore) { bestScore = score; best = o; }
  }
  return best || r;
}

export function startGather(u, resource) {
  resource = accessibleNear(u, resource);
  u.state = 'gather';
  u.hunting = false;
  u.buildQueue = null;            // ordem nova: esquece a fila de obras
  u.gatherType = resource.type;   // 'tree', 'gold', 'berry' ou 'farm'
  u.target = resource;
  u.phase = 'go';
  u.path = null;
  u.skip = null;
  u.job = null;
  u.home = { x: resource.x + 0.5, y: resource.y + 0.5 };
}

// Guincho: a Mina também recebe
const isDrop = b => DEF[b.type].drop || (b.type === 'mine' && cityOn(b.team, 'hoist'));

function nearestDropOff(u, carts = true) {
  let best = null, bestD = 1e9;
  for (const b of G.buildings) {
    if (b.team !== u.team || b.progress < 1 || !isDrop(b) || !sameLand(u, b)) continue;
    const d = distanceTo(u, b);
    if (d < bestD) { bestD = d; best = b; }
  }
  if (carts) for (const c of G.units) {   // Carro de bois
    if (!UNITS[c.type].drop || c.team !== u.team || c.dead || !sameLand(u, c)) continue;
    const d = distanceTo(u, c);
    if (d < bestD) { bestD = d; best = c; }
  }
  return best;
}

// Procura outro recurso do mesmo tipo perto de onde o aldeão estava
// coletando (u.home), preferindo os que têm menos gente trabalhando.
export function findNextResource(u, type) {
  const home = u.home || u;
  if (type === 'farm') return findFreeFarm(home, u);
  if (BUILDINGS[type] && BUILDINGS[type].deep) {   // mina/pedreira lotada ou destruída: outra igual, senão a jazida do mapa
    const d = findFreeDeep(home, u, RESOURCE_SEARCH_RADIUS, type);
    if (d) return d;
    u.gatherType = type = BUILDINGS[type].gives;
  }
  let best = null, bestScore = 1e9;
  for (const r of G.resources) {
    if (r.type !== type || (u.skip && u.skip.has(r)) || !sameLand(u, r)) continue;
    const d = Math.hypot(r.x + 0.5 - home.x, r.y + 0.5 - home.y);
    if (d > RESOURCE_SEARCH_RADIUS) continue;
    let busy = 0;
    for (const v of G.units) if (v !== u && v.state === 'gather' && v.target === r) busy++;
    const score = d + busy * 1.5 + (exposed(r) ? 0 : 4);   // prefere as da borda
    if (score < bestScore && !shutIn(r, u.team, u)) { bestScore = score; best = r; }
  }
  // Acabaram as frutas? Vai para uma fazenda livre.
  if (!best && type === 'berry') {
    best = findFreeFarm(home, u);
    if (best) u.gatherType = 'farm';
  }
  // Seu aldeão: nada perto? Vai até o mais próximo que você já viu, mais longe
  // (longe da base inimiga), em vez de ficar parado.
  if (!best && !aiTeam(u.team) && RESOURCES[type]) best = farResource(u, home, type);
  return best;
}
function farResource(u, home, type) {
  const enemy = G.buildings.filter(b => b.team === 1);
  let best = null, bestScore = 1e9;
  for (const r of G.resources) {
    if (r.type !== type || (u.skip && u.skip.has(r)) || !tileSeen(r.x, r.y) || !sameLand(u, r)) continue;
    const d = Math.hypot(r.x + 0.5 - home.x, r.y + 0.5 - home.y);
    if (d > FAR_GATHER_RADIUS || enemy.some(b => Math.hypot(b.x + b.size / 2 - r.x, b.y + b.size / 2 - r.y) < 10)) continue;
    const score = d + (exposed(r) ? 0 : 4);
    if (score < bestScore && !shutIn(r, u.team, u)) { bestScore = score; best = r; }
  }
  return best;
}

// Fazenda pronta e sem fazendeiro mais próxima de "pos"
export function findFreeFarm(pos, u) {
  let best = null, bestD = RESOURCE_SEARCH_RADIUS;
  for (const b of G.buildings) {
    if (b.type !== 'farm' || b.team !== u.team || !farmIsFree(b, u) || u.skip?.has(b) || !sameLand(u, b)) continue;
    const d = Math.hypot(b.x + 1 - pos.x, b.y + 1 - pos.y);
    if (d < bestD) { bestD = d; best = b; }
  }
  return best;
}

// Fazenda esgotada: replanta se tiver madeira, senão ela some
function farmExhausted(farm) {
  const cost = buildCost('farm', farm.team), mine = farm.team === 0;
  if (canAfford(cost, farm.team)) {
    pay(cost, farm.team);
    farm.amount = farmFood(farm.team);
    if (mine) toast('Fazenda replantada (−' + cost.wood + ' madeira)');
  } else {
    if (mine) toast('Fazenda esgotada e sem madeira para replantar');
    kill(farm);
  }
}

// Fundação de Fazenda sua, perto, com menos de 2 aldeões trabalhando
function farmToHelp(u) {
  const home = u.home || u;
  let best = null, bestD = RESOURCE_SEARCH_RADIUS + 4;
  for (const b of G.buildings) {
    if (b.team !== u.team || b.type !== 'farm' || b.progress >= 1 || b.dead || !sameLand(u, b)) continue;
    if (G.units.filter(v => v.state === 'build' && v.target === b).length >= 2) continue;
    const d = Math.hypot(b.x + 1 - home.x, b.y + 1 - home.y);
    if (d < bestD) { bestD = d; best = b; }
  }
  return best;
}

function stopNoResources(u) {
  u.state = 'idle';
  if (u.team === 0 && G.time - (G.noResourceToastAt ?? -99) > 6) {
    G.noResourceToastAt = G.time;
    const food = u.gatherType === 'farm' || u.gatherType === 'berry', hunt = u.gatherType === 'carcass';
    const what = u.gatherType === 'farm' ? 'fazenda livre' : RESOURCE_NAMES[RESOURCES[u.gatherType].gives];
    const n = G.units.filter(v => v.team === 0 && v.type === 'villager' && (v.state === 'idle' || v === u)).length;
    if (hunt && u.hunter) return;
    if (hunt) { toast(`${n > 1 ? n + ' aldeões parados' : 'Aldeão parado'}: acabou a carne por perto (escolha a profissão Caçador para caçar sozinho)`, 1); return; }
    hint('noresource');
    toast(`${n > 1 ? n + ' aldeões parados' : 'Aldeão parado'}: acabou ${what} por perto${food ? ' · construa Fazendas (cada uma ocupa 1 aldeão)' : ''}`, 1);
  }
}

// Carga e ritmo de coleta (pesquisas da cidade e Mina na jazida)
export const carryCap = (team, r) => (CARRY_CAPACITY + (r && cityOn(team, r.type === 'gold' || r.type === 'stone' || r.type === 'deepmine' || r.type === 'deepquarry' ? 'baskets' : r.type === 'tree' ? 'logsled' : '') ? EGYPT_TECH.carry : 0) + (cityOn(team, 'wheelbarrow') ? WHEELBARROW.carry : 0) + (cityOn(team, 'cart') ? WHEELBARROW.carry : 0)) * (r && r.type === 'carcass' ? FAUNA.carry : 1);   // carne: carga maior (FAUNA.carry)
const RELIC_GATHER = { food: 'gFood', wood: 'gWood', gold: 'gGold', stone: 'gStone' };
export function gatherSpeed(u, r, info) {
  let k = 1;
  if (!isFarm(r)) for (const [t, f] of GATHER_TECH[info.gives] || []) if (cityOn(u.team, t)) k *= f;
  const m = r.kind === 'r' && mineOn(r);
  if (m && m.team === u.team) k *= MINE.speed[mineTier(u.team) - 1];
  const sw = r.kind === 'r' && r.sawId && sawOn(r);
  if (sw && sw.team === u.team) k *= SAW.speed[sawTier(u.team) - 1];
  if (isFarm(r)) k *= millBonus(r);
  k *= 1 + monBonus(u.team, 'gather');   // Monumento da Abundância
  k *= 1 + relicBonus(u.team, RELIC_GATHER[info.gives]);
  if (cheat('gather', u.team)) k *= 10;   // Debug mestre
  return k;
}
// Moinho: Fazenda encostada (também na diagonal) num Moinho pronto do mesmo time rende mais rápido.
// Calculado na hora (nada guardado): derrubar ou refazer o Moinho não repete nada.
export const millTier = team => cityOn(team, 'windmill') ? 3 : cityOn(team, 'millstone') ? 2 : 1;
export const touches = (a, b) => a.x <= b.x + b.size && b.x <= a.x + a.size && a.y <= b.y + b.size && b.y <= a.y + a.size;
const millBonus = farm => G.buildings.some(m => m.type === 'mill' && m.team === farm.team && m.progress >= 1 && !m.dead && touches(farm, m)) ? MILL.speed[millTier(farm.team) - 1] : 1;
// Fazendas prontas do time encostadas no Moinho (até 8)
export const millFarms = m => G.buildings.filter(f => f.type === 'farm' && f.team === m.team && f.progress >= 1 && !f.dead && touches(f, m));
// Níveis da Mina (Galerias, Veio rico) e da Serraria (Serra de vaivém, Serra hidráulica): 1 a 3
export const mineTier = team => cityOn(team, 'richvein') ? 3 : cityOn(team, 'galleries') ? 2 : 1;
export const sawTier = team => cityOn(team, 'hydrosaw') ? 3 : cityOn(team, 'pitsaw') ? 2 : 1;
// Serraria pronta em cima da árvore (ou null)
export function sawOn(r) {
  const b = r.sawId && G.buildings.find(o => o.id === r.sawId && !o.dead);
  return b && b.progress >= 1 ? b : null;
}
// +25% do que resta, uma vez por nível e por jazida/árvore (flag `mineTier`/`sawTier` guarda o nível já pago;
// não repete ao derrubar e refazer, e vale também para a Mina/Serraria feita depois da pesquisa)
export function applyTiers(team) {
  for (const r of G.resources) {
    const m = r.mineId && mineOn(r), s = r.sawId && sawOn(r);
    if (m && m.team === team) { const t = mineTier(team); for (let k = (r.mineTier || 1) + 1; k <= t; k++) r.amount = Math.round(r.amount * MINE.more); if (t > (r.mineTier || 1)) r.mineTier = t; }
    if (s && s.team === team) { const t = sawTier(team); for (let k = (r.sawTier || 1) + 1; k <= t; k++) r.amount = Math.round(r.amount * SAW.more); if (t > (r.sawTier || 1)) r.sawTier = t; }
  }
}
// Mina pronta em cima da jazida (ou null)
export function mineOn(r) {
  const b = r.mineId && G.buildings.find(o => o.id === r.mineId && !o.dead);
  return b && b.progress >= 1 ? b : null;
}
export const farmFood = team => BUILDINGS.farm.food + (cityOn(team, 'plow') ? PLOW_FOOD : 0) + (cityOn(team, 'rotation') ? (G.civ?.[team] === 'egypt' ? EGYPT_TECH.flood : PLOW_FOOD) : 0) + (cityOn(team, 'sealedsilo') ? EGYPT_TECH.sealedsilo : 0);

function updateGather(u, dt) {
  // Entregando
  if (u.phase === 'drop') {
    let b = u.dropOff;
    // Ponto de entrega encostado na Fazenda: entrega por cima da cerca, sem sair dela
    const over = isFarm(u.target) && farmAt(Math.floor(u.x), Math.floor(u.y)) === u.target && G.buildings.find(d => d.team === u.team && d.progress >= 1 && !d.dead && isDrop(d) && touches(d, u.target));
    if (over) { if (u.carry) deliver(u); u.carry = 0; u.phase = 'go'; u.dropOff = null; return; }
    if (!b || b.dead) {
      b = u.dropOff = nearestDropOff(u);
      u.path = null;
      if (!b) { u.state = 'idle'; if (u.team === 0) toast('Sem Base ou Depósito para entregar recursos'); return; }
    }
    // Carro de bois que andou desde que o caminho foi feito: escolhe de novo o ponto mais perto
    if (b.kind === 'u' && u.path && Math.hypot(b.x - u.dropAt?.x, b.y - u.dropAt?.y) > 1.5) { u.path = null; b = u.dropOff = nearestDropOff(u); }
    if (b.kind === 'u' && !u.path) u.dropAt = { x: b.x, y: b.y };
    const k = reach(u, b, b.kind === 'u' ? CART_RANGE : WORK_RANGE, dt);
    if (k === 1) {
      // O inimigo recebe o bônus/penalidade da dificuldade
      if (u.carry) deliver(u);
      u.carry = 0; u.phase = 'go'; u.dropOff = null;
    } else if (k < 0 && b.kind === 'u' && (b = nearestDropOff(u, false))) { u.dropOff = b; u.path = null; }   // carro cercado de gente: vai ao prédio
    else if (k < 0) u.state = 'idle';
    return;
  }

  // Recurso acabou? Procura outro.
  let r = u.target;
  if (!r || r.dead) {
    r = u.target = findNextResource(u, u.gatherType);
    u.path = null; u.phase = 'go';
    if (!r) {
      if (u.carry) { u.phase = 'drop'; return; }
      // Sem comida por perto: ajuda a levantar uma Fazenda sua em obra (e depois
      // trabalha nela) em vez de ficar parado
      const farm = (u.gatherType === 'berry' || u.gatherType === 'farm') && farmToHelp(u);
      if (farm) { startBuild(u, farm); return; }
      stopNoResources(u); return;
    }
  }

  // Fazenda já tem outro fazendeiro? Procura outra livre.
  if (isFarm(r) && farmerOf(r, u) && farmerOf(r, u).phase === 'work') { u.target = null; return; }
  // Mina profunda lotada (3 trabalhando)? Procura outra.
  // (quem chegou depois e ainda está a caminho cede a vaga: menor id fica)
  if (isDeep(r) && u.phase === 'go' && G.units.filter(v => v !== u && v.state === 'gather' && v.target === r && (v.phase !== 'go' || v.id < u.id)).length >= DEEP_MINE.workers) { u.target = null; return; }

  // Indo até o recurso (na fazenda, vai até o meio dela)
  if (u.phase !== 'work') {
    const k = reach(u, r, isFarm(r) ? 0 : WORK_RANGE, dt);
    if (k === 1) { u.phase = 'work'; u.workTimer = 0; u.skip = null; u.home = { x: r.x + r.size / 2, y: r.y + r.size / 2 }; }
    else if (k < 0) { (u.skip ||= new Set()).add(r); u.target = null; } // inalcançável: tenta outro
    return;
  }

  // Coletando
  if (distanceTo(u, r) > 1) { u.phase = 'go'; return; }
  if (isFarm(r)) {
    // Fazendeiro anda devagar pela plantação enquanto trabalha
    const t = G.time * 0.35 + u.id;
    u.x = r.x + 1 + Math.sin(t) * 0.55; u.y = r.y + 1 + Math.cos(t * 1.3) * 0.35;
    u.face = Math.cos(t) >= 0 ? 1 : -1;
  } else faceTarget(u, r.x + r.size / 2, r.y + r.size / 2);
  u.working = true;
  u.workTimer += dt;
  const info = gatherInfo(r);
  if (u.workTimer < info.gatherTime / gatherSpeed(u, r, info)) return;
  u.workTimer = 0;
  if (u.carryType !== info.gives) { u.carry = 0; u.carryType = info.gives; }
  u.carry++;
  if (!isDeep(r)) r.amount--;   // a mina profunda nunca acaba
  if (!isDeep(r) && cheat(isFarm(r) ? 'farm' : r.type, u.team)) r.amount = 0;   // Debug mestre: acaba no 1º golpe
  if (r.amount <= 0 && !isDeep(r)) { if (isFarm(r)) farmExhausted(r); else removeResource(r); }
  if (u.carry >= carryCap(u.team, r)) { u.phase = 'drop'; u.dropOff = null; u.path = null; }
}

// ---------------------------------------------------------------------
// CONSTRUÇÃO
// Se o aldeão estava coletando, ele guarda essa tarefa em u.job e volta
// para ela quando a obra termina.
// ---------------------------------------------------------------------
// FILA DE OBRAS: aldeão do jogador já numa obra não larga ela por uma obra
// nova; guarda a nova (ids) e vai depois. Ordem direta numa obra (clique
// direito/toque nela) passa na frente e a obra antiga volta para a fila.
export const busyBuilding = u => u.state === 'build' && !!u.target && !u.target.dead && u.target.progress < 1;
export function queueBuild(u, b) { (u.buildQueue ||= []).push(b.id); }
function queuedBuild(u) {
  while (u.buildQueue && u.buildQueue.length) {
    const id = u.buildQueue.shift(), b = G.buildings.find(o => o.id === id && !o.dead && o.progress < 1);
    if (b) return b;
  }
  u.buildQueue = null;
  return null;
}

export function startBuild(u, building) {
  if (u.team === 0 && busyBuilding(u) && u.target !== building) (u.buildQueue ||= []).unshift(u.target.id);   // prioridade: a antiga espera
  if (u.state === 'gather' && u.gatherType) u.job = { gatherType: u.gatherType, home: u.home };
  else if (u.state !== 'build') u.job = null;
  u.state = 'build'; u.target = building; u.path = null;
}

// Botão Consertar (prédio selecionado): chama até 3 aldeões, os mais perto;
// prefere quem está parado ou coletando a quem está em outra obra
export function sendRepair(b, max = 3) {
  const busy = G.units.filter(u => u.team === b.team && u.type === 'villager' && u.state === 'build' && u.target === b).length;
  const free = G.units.filter(u => u.team === b.team && u.type === 'villager' && !u.dead && !(u.state === 'build' && u.target === b) && sameLand(u, b))
    .map(u => [u, Math.hypot(u.x - b.x - b.size / 2, u.y - b.y - b.size / 2) + (u.state === 'build' ? 30 : 0)])
    .sort((p, q) => p[1] - q[1]).slice(0, Math.max(0, max - busy)).map(p => p[0]);
  free.forEach(u => startBuild(u, b));
  return free.length;
}
export const repairersOf = b => G.units.filter(u => u.team === b.team && u.state === 'build' && u.target === b).length;

function resumeJob(u) {
  if (!u.job) { u.state = 'idle'; return; }
  u.state = 'gather'; u.gatherType = u.job.gatherType; u.home = u.job.home;
  u.target = null; u.phase = 'go'; u.path = null; u.job = null;
}

function updateBuild(u, dt) {
  const b = u.target;
  if (!b || b.dead || (b.progress >= 1 && b.hp >= b.maxHp)) { afterWork(u); return; }
  const k = reach(u, b, WORK_RANGE, dt);
  if (k < 0) { resumeJob(u); return; }
  if (k !== 1) return;
  u.working = true;
  faceTarget(u, b.x + b.size / 2, b.y + b.size / 2);
  if (u.carry && b.progress >= 1 && isDrop(b)) {   // chegou na Base/Depósito carregando: entrega antes de consertar
    deliver(u);
    u.carry = 0;
  }
  if (b.progress >= 1) {
    // Encarregado larga o conserto se o inimigo chegar perto
    if (u.builder && enemyNear(b, u.team)) { resumeJob(u); return; }
    repair(u, b, dt); return;
  }
  // Retorno decrescente: cada ajudante a mais rende menos
  // (1 aldeão = tempo normal, 2 = ~67%, 3 = ~56%, 4 = 50%)
  const n = buildersAt(b);
  const rate = 3 / (n + 2) / DEF[b.type].buildTime * stoneSpeed(b);
  b.progress = Math.min(1, b.progress + rate * dt * turbo(b.team, 'build'));
  b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.9 * rate * dt * turbo(b.team, 'build'));
  if (b.progress >= 1) {
    const upgraded = b.upgradeFrom; delete b.upgradeFrom; delete b.priority;
    if (b.team === 0) { toast((upgraded ? 'Reforçada: ' : 'Construção concluída: ') + (civName(b.type) || DEF[b.type].name)); sfx('done'); }
    finishBuilding(b);
  }
}

// ---------------------------------------------------------------------
// REPARO: aldeão conserta prédio danificado gastando madeira
// (consertar do zero custaria metade do preço do prédio em madeira)
// ---------------------------------------------------------------------
const REPAIR_TIME_FACTOR = 1.5;   // consertar tudo leva 1,5x o tempo de obra (1 aldeão)
export function repairCostPerHp(b) {
  const c = DEF[b.type].cost || {};
  const value = (c.wood || 0) + (c.gold || 0) + (c.food || 0) + (c.stone || 0) || 300;   // castelo não tem custo: vale como 300
  return value * 0.5 / b.maxHp * (cityOn(b.team, 'sledge') ? 1 - EGYPT_TECH.sledge : 1);
}

function repair(u, b, dt) {
  const n = buildersAt(b);
  const time = (DEF[b.type].buildTime || 40) * REPAIR_TIME_FACTOR / stoneSpeed(b);
  const hp = Math.min(b.maxHp - b.hp, b.maxHp / time * (3 / (n + 2)) * dt);
  const wood = hp * repairCostPerHp(b), res = resourcesOf(u.team);
  if (res.wood < wood) {
    if (u.team === 0 && G.time - (G.repairToastAt ?? -99) > 6) { G.repairToastAt = G.time; toast('Sem madeira para consertar'); }
    afterWork(u);
    return;
  }
  res.wood -= wood;
  b.hp += hp;
  if (b.hp >= b.maxHp) { b.hp = b.maxHp; afterWork(u); }
}

// Terminou (obra ou conserto): procura outra por perto, senão volta ao que fazia
function afterWork(u) {
  const next = priorityHere(u) || queuedBuild(u) || nextFoundation(u) || (u.builder ? builderJob(u) : null);
  if (next) { u.target = next; u.path = null; return; }
  resumeJob(u);
}

// Trabalho para o encarregado de obras:
// 1º fundações suas, 2º prédios danificados (só depois do ataque acabar).
// Só perto das suas construções; evita o que outro encarregado já pegou.
const BUILDER_AREA = 10, SAFE_TIME = 10, SAFE_RADIUS = 8;
const enemyNear = (b, team) => G.units.some(e => e.team !== team && Math.hypot(e.x - b.x - b.size / 2, e.y - b.y - b.size / 2) < SAFE_RADIUS);
export function builderJob(u) {
  const mine = G.buildings.filter(b => b.team === u.team && !b.dead);
  const homes = mine.filter(b => b.progress >= 1 && b.type !== 'farm');
  const inArea = b => homes.some(h => h !== b && distanceTo(h, b) <= BUILDER_AREA) || homes.includes(b);
  const taken = b => G.units.some(v => v !== u && v.builder && v.state === 'build' && v.target === b);
  const safe = b => G.time - (b.lastHit ?? -99) > SAFE_TIME && !enemyNear(b, u.team);
  let best = null, bestScore = 1e9;
  for (const b of mine) {
    const found = b.progress < 1, hurt = b.progress >= 1 && b.hp < b.maxHp * 0.98;
    if ((!found && !hurt) || !sameLand(u, b)) continue;
    if (!inArea(b) || !safe(b)) continue;
    if (hurt && !canAfford({ wood: 1 }, u.team)) continue;
    const score = distanceTo(u, b) + (taken(b) ? 30 : 0) + (hurt ? 5 : 0) - (b.priority && found ? 100 : 0);
    if (score < bestScore) { bestScore = score; best = b; }
  }
  return best;
}

// Quantos aldeões estão de fato trabalhando nesta obra agora
function buildersAt(b) {
  let n = 0;
  for (const v of G.units) if (v.state === 'build' && v.target === b && distanceTo(v, b) <= WORK_RANGE) n++;
  return Math.max(1, n);
}

// Obra inacabada do mesmo time mais perto (até 8 casas)
const NEXT_BUILD_RADIUS = 8;
// Obra prioritária (botão Prioridade na fundação): uma por time; quem fica
// livre de obra vai para ela antes da fila e da obra mais perto
export const priorityOf = team => G.buildings.find(b => b.priority && b.team === team && !b.dead && b.progress < 1) || null;
const priorityHere = u => { const b = priorityOf(u.team); return b && sameLand(u, b) ? b : null; };   // obra noutra ilha não chama quem está nesta
export function setPriority(b, on) {
  for (const o of G.buildings) if (o.team === b.team) delete o.priority;
  if (!on) return 0;
  b.priority = true;
  // quem está em outra obra (não conserto) vem agora; a antiga volta para a fila dele
  const movers = G.units.filter(u => u.team === b.team && u.type === 'villager' && u.state === 'build' && u.target !== b && u.target && u.target.progress < 1 && sameLand(u, b));
  movers.forEach(u => startBuild(u, b));
  const already = G.units.filter(u => u.team === b.team && u.state === 'build' && u.target === b).length;
  // ninguém construindo: chama até 3 aldeões (os mais perto)
  return movers.length + (already ? 0 : sendRepair(b, 3));
}

function nextFoundation(u) {
  const p = priorityHere(u);
  if (p) return p;
  let best = null, bestD = NEXT_BUILD_RADIUS;
  for (const b of G.buildings) {
    if (b.team !== u.team || b.progress >= 1 || b.dead || !sameLand(u, b)) continue;
    const d = distanceTo(u, b);
    if (d < bestD) { bestD = d; best = b; }
  }
  return best;
}

function finishBuilding(b) {
  if (isMonument(b)) announceMonument(b, 'done');
  if (b.type === 'tavern') b.since = G.time;   // a espera dos mercenários conta daqui
  // Mina pronta: a jazida rende +50% (o que sobrou)
  // Só uma vez por jazida: derrubar e refazer a mina não dá o bônus de novo
  if (DEF[b.type].onOre) { const r = oreOf(b); if (r && !r.mineBoost) { r.amount = Math.round(r.amount * MINE.amount); r.mineBoost = 1; } }
  // Serraria pronta: cada uma das 4 árvores passa de 100 para 300 (uma vez por árvore)
  if (DEF[b.type].onTree) for (const id of b.treeIds || []) { const r = G.resources.find(o => o.id === id && !o.dead); if (r && !r.sawBoost) { r.amount = Math.round(r.amount * SAW.amount); r.sawBoost = 1; } }
  if (DEF[b.type].onOre || DEF[b.type].onTree) applyTiers(b.team);
  for (const u of G.units) {
    if (u.state !== 'build' || u.target !== b) continue;
    const prio = priorityOf(u.team);   // obra prioritária primeiro, depois a fila
    if (prio) { u.target = prio; u.path = null; continue; }
    const queued = queuedBuild(u);
    if (queued) { u.target = queued; u.path = null; continue; }
    // Fazenda: o primeiro construtor livre vira fazendeiro
    if (b.type === 'farm' && !farmerOf(b, u)) { startGather(u, b); continue; }
    // Mina profunda: os 3 primeiros construtores livres viram mineiros
    if (isDeep(b) && deepIsFree(b, u)) { startGather(u, b); continue; }
    // Tem outra obra por perto? Vai para ela (mantém o trabalho antigo guardado)
    const next = nextFoundation(u) || (u.builder ? builderJob(u) : null);
    if (next) { u.target = next; u.path = null; continue; }
    if (u.job) { resumeJob(u); continue; }
    u.state = 'idle';
    // Quem construiu um Depósito já começa a coletar o recurso mais próximo dele
    if (b.type === 'store') {
      let best = null, bestD = 8;
      for (const r of G.resources) {
        if (r.type === 'berry') continue;
        const d = Math.hypot(b.x + b.size / 2 - r.x - 0.5, b.y + b.size / 2 - r.y - 0.5);
        if (d < bestD) { bestD = d; best = r; }
      }
      if (best) startGather(u, best);
    }
  }
}
