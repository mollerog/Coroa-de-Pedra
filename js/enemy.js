// =====================================================================
// INIMIGO (inteligência artificial)
//
// O inimigo joga com as mesmas regras que você: tem recursos próprios
// (G.ai.res), aldeões que coletam e constroem, e treina tropas pagando
// por elas. Uma vez por segundo ele "pensa" e decide:
//
//   1. Defesa     - se você chegou perto da base dele, o exército reage
//   2. Economia   - treina aldeões e manda os parados coletarem
//   3. Construção - casas quando falta população, quartel, fazendas
//   4. Exército   - treina lanceiros, arqueiros e cavaleiros (no Normal e
//                   Difícil, escolhe o que vence o seu exército) e pesquisa
//                   no Ferreiro; junta as tropas perto da base
//   5. Ataque     - ataca quando o exército é grande o bastante e
//                   mais forte do que o seu (não tem mais relógio fixo)
//
// Os números de cada dificuldade ficam em DIFFICULTY, no config.js.
// =====================================================================
import { DIFFICULTY, BUILDINGS, UNITS, START_RESOURCES, MAP_SIZE, MAX_POP, TECHS, CITY_TECHS, DEF, RAID_STUCK } from './config.js';
import { G, canAfford, pay, tileIndex, inBounds, mineAt, cheat } from './state.js';
import { distanceTo } from './pathfinding.js';
import { createFoundation, popUsed, popCap, canPlace, queueUnit, startResearch, nextTechLevel, startAge, ageOf, startCity, cityDone, cityBusy, cityAt, marketTrade, marketPrice } from './buildings.js';
import { nearestEnemy, nearestThreat, isFighter } from './combat.js';
import { startGather, startBuild, findFreeFarm, findFreeDeep } from './units.js';
import { moveUnits } from './movement.js';
import { toast } from './ui.js';
import { sfx } from './audio.js';

const THINK_INTERVAL = 1;          // segundos entre decisões
const DEFENSE_RADIUS = 12;         // quão perto da fortaleza conta como invasão
const RESOURCE_RADIUS = 18;        // até onde os aldeões dele vão buscar recursos
const FAR_RESOURCE_RADIUS = 34;    // se acabou perto, vai buscar longe (e faz um Depósito lá)

// Debug, Debug Infinity ou Debug mestre com "Inimigo não ataca"
const noAttack = d => !!d.noAttack || cheat('noAttack');

export function createAIState(level) {
  const d = DIFFICULTY[level];
  return {
    level,
    gatherBonus: d.gatherBonus,
    res: { ...START_RESOURCES },
    thinkTimer: 2,                 // espera 2 s antes da primeira decisão
    attacks: 0,
    lastAttackAt: 0,
    rebalanceTimer: 20,
    nextAttackSize: d.firstAttackSize,
  };
}

// Força aproximada de um grupo (aldeão não conta)
const POWER = { soldier: 1, archer: 0.8, cavalry: 1.2, villager: 0 };
const armyPower = units => units.reduce((s, u) => s + POWER[u.type], 0);

// ---------------------------------------------------------------------
// Atacantes: escolhem alvo sozinhos. Primeiro unidades suas por perto,
// depois a construção sua mais próxima.
// ---------------------------------------------------------------------
export function raid(u) {
  // Curandeiro não ataca: anda junto da tropa atacante mais perto
  if (!isFighter(u)) {
    let best = null, bestD = 1e9;
    for (const o of G.units) {
      if (o.team !== u.team || !o.raider || !isFighter(o)) continue;
      const d = Math.hypot(o.x - u.x, o.y - u.y);
      if (d < bestD) { bestD = d; best = o; }
    }
    if (!best) { u.raider = false; return; }
    if (bestD > 2.5) moveUnits([u], Math.floor(best.x), Math.floor(best.y));
    return;
  }
  // Máquina de cerco mira prédios (torres primeiro); tropa mira tropa por perto
  const siege = UNITS[u.type].siege;
  let target = siege ? null : nearestThreat(u, 1, 8);
  if (!target) {
    let bestD = 1e9;
    for (const b of G.buildings) {
      if (b.team !== 0) continue;
      // Muralha não é alvo por si: só é quebrada se estiver no caminho
      const d = distanceTo(u, b) + (b.wall || b.gate ? 40 : 0) - (siege && BUILDINGS[b.type].rng ? 6 : 0);
      if (d < bestD) { bestD = d; target = b; }
    }
  }
  if (!target) target = nearestEnemy(u, 1, 999);
  if (target) { u.state = 'attack'; u.target = target; u.path = null; }
}

// ---------------------------------------------------------------------
// LOOP PRINCIPAL
// ---------------------------------------------------------------------
export function updateAI(dt) {
  const ai = G.ai;
  const camp = G.buildings.find(b => b.type === 'camp');
  if (!camp) return;
  ai.thinkTimer -= dt;
  if (ai.thinkTimer > 0) return;
  ai.thinkTimer = THINK_INTERVAL;

  const d = DIFFICULTY[ai.level];
  const mine = G.units.filter(u => u.team === 1);
  const ctx = {
    d, camp,
    center: { x: camp.x + camp.size / 2, y: camp.y + camp.size / 2 },
    villagers: mine.filter(u => u.type === 'villager'),
    army: mine.filter(isFighter),
    healers: mine.filter(u => u.type === 'healer'),
    buildings: G.buildings.filter(b => b.team === 1),
  };
  ctx.homeArmy = ctx.army.filter(u => !u.raider);   // quem não saiu para atacar

  watchRaiders(ctx);
  const underAttack = defend(ctx);
  manageBuildings(ctx);
  ctx.wantAge = advanceAge(ctx, underAttack);
  if (!underAttack) economy(ctx);
  assignIdleVillagers(ctx);
  rebalanceVillagers(ctx);
  trainUnits(ctx, underAttack);
  if (!underAttack) { gatherArmy(ctx); maybeAttack(ctx); }
}

// ---------------------------------------------------------------------
// 1. DEFESA
// ---------------------------------------------------------------------
function defend({ d, center, buildings, homeArmy }) {
  // Debug: quem perseguiu longe demais volta (defender não é invadir)
  if (noAttack(d)) for (const u of homeArmy) {
    if (Math.hypot(u.x - center.x, u.y - center.y) > DEFENSE_RADIUS * 1.5 && !(u.state === 'move')) moveUnits([u], Math.floor(center.x), Math.floor(center.y));
  }
  const intruders = G.units.filter(u => u.team === 0 && (
    Math.hypot(u.x - center.x, u.y - center.y) < DEFENSE_RADIUS ||
    buildings.some(b => distanceTo(u, b) < 4)));
  if (!intruders.length) return false;

  for (const u of homeArmy) {
    if (u.state === 'attack' && u.target && !u.target.dead && u.target.team === 0) continue;
    let best = null, bestD = 1e9;
    for (const e of intruders) {
      const dd = Math.hypot(e.x - u.x, e.y - u.y);
      if (dd < bestD) { bestD = dd; best = e; }
    }
    u.state = 'attack'; u.target = best; u.path = null;
  }
  return true;
}

// ---------------------------------------------------------------------
// 2. ECONOMIA: aldeões parados vão coletar o que está mais em falta
// ---------------------------------------------------------------------
const GIVES = { tree: 'wood', gold: 'gold', berry: 'food', farm: 'food', deepmine: 'gold' };

function assignIdleVillagers(ctx) {
  const { villagers, buildings, center } = ctx;
  const idle = villagers.filter(u => u.state === 'idle');
  if (!idle.length) return;

  // Proporção desejada: sem quartel não precisa de ouro
  const hasBarracks = buildings.some(b => b.type === 'barracks');
  const goldHungry = buildings.some(b => b.type === 'stable' || b.type === 'blacksmith') || ctx.wantAge;
  const want = !hasBarracks ? { food: 0.5, wood: 0.5, gold: 0 }
    : goldHungry ? { food: 0.4, wood: 0.3, gold: 0.3 } : { food: 0.4, wood: 0.35, gold: 0.25 };
  const count = { food: 0, wood: 0, gold: 0 };
  for (const u of villagers) if (u.state === 'gather' || u.job) count[GIVES[u.gatherType || u.job?.gatherType]]++;

  for (const u of idle) {
    // O recurso mais "atrasado" em relação à proporção desejada
    const total = Object.values(count).reduce((a, b) => a + b, 0) + 1;
    const kind = Object.keys(want).sort((a, b) => (count[a] / total - want[a]) - (count[b] / total - want[b]))[0];
    if (sendToGather(u, kind, ctx)) count[kind]++;
  }
}

// A cada 10 s: se um recurso está sobrando (> 300) e outro está bem abaixo
// (menos de 1/3 dele, e < 450), tira 3 aldeões do que sobra e manda para o que falta.
// Fazenda pronta e sem fazendeiro também puxa aldeões da madeira.
const STOCK_HIGH = 300, STOCK_LOW = 450;
function rebalanceVillagers(ctx) {
  const ai = G.ai;
  ai.rebalanceTimer -= THINK_INTERVAL;
  if (ai.rebalanceTimer > 0) return;
  ai.rebalanceTimer = 10;
  const hasBarracks = ctx.buildings.some(b => b.type === 'barracks');
  const kinds = hasBarracks ? ['food', 'wood', 'gold'] : ['food', 'wood'];
  const rich = kinds.reduce((a, b) => ai.res[a] > ai.res[b] ? a : b);
  const poor = kinds.reduce((a, b) => ai.res[a] < ai.res[b] ? a : b);
  const freeFarms = ctx.buildings.filter(b => b.type === 'farm' && b.progress >= 1 && !G.units.some(u => u.state === 'gather' && u.target === b)).length;
  if (freeFarms && ai.res.wood > 150) {
    const lumber = ctx.villagers.filter(u => u.state === 'gather' && u.gatherType === 'tree' && u.carry < 5).slice(0, Math.min(2, freeFarms));
    for (const u of lumber) sendToGather(u, 'food', ctx);
    if (lumber.length) return;
  }
  if (ai.res[rich] < STOCK_HIGH || ai.res[poor] > Math.min(STOCK_LOW, ai.res[rich] / 3)) return;
  const movers = ctx.villagers.filter(u => u.state === 'gather' && GIVES[u.gatherType] === rich && u.carry < 5).slice(0, 3);
  for (const u of movers) sendToGather(u, poor, ctx);
}

function nearestResource(type, pos, radius = RESOURCE_RADIUS) {
  let best = null, bestD = radius;
  for (const r of G.resources) {
    if (r.type !== type) continue;
    const d = Math.hypot(r.x + 0.5 - pos.x, r.y + 0.5 - pos.y);
    if (d < bestD) { bestD = d; best = r; }
  }
  return best;
}

function sendToGather(u, kind, ctx) {
  if (kind === 'food') {
    const berry = nearestResource('berry', ctx.center);
    if (berry && Math.hypot(berry.x - ctx.center.x, berry.y - ctx.center.y) < 12) { startGather(u, berry); return true; }
    const farm = findFreeFarm(ctx.center, u);
    if (farm) { startGather(u, farm); return true; }
    // Fazenda nova (no máximo ~1 para cada 2 aldeões, contando as em obra)
    const farms = ctx.buildings.filter(b => b.type === 'farm').length;
    if (farms < Math.ceil(ctx.villagers.length * 0.45) && canAfford(BUILDINGS.farm.cost, 1) && build('farm', [u], ctx)) {
      ctx.buildings = G.buildings.filter(b => b.team === 1);
      return true;
    }
    kind = 'wood';   // sem comida por perto: vai cortar madeira
  }
  const want = kind === 'wood' ? 'tree' : 'gold';
  // Ouro: jazida perto primeiro (rende mais); senão a mina profunda (sem fim); senão longe
  if (want === 'gold' && !nearestResource('gold', ctx.center)) {
    const deep = findFreeDeep(ctx.center, u, 99);
    if (deep) { startGather(u, deep); return true; }
  }
  const r = nearestResource(want, ctx.center) || nearestResource(want, ctx.center, FAR_RESOURCE_RADIUS) || nearestResource('tree', ctx.center);
  if (!r) return false;
  startGather(u, r);
  return true;
}

// ---------------------------------------------------------------------
// 3. CONSTRUÇÃO
// ---------------------------------------------------------------------
function manageBuildings(ctx) {
  const { d, villagers, buildings } = ctx;
  if (!villagers.length) return;

  // Obras abandonadas (construtor morreu ou foi coletar)
  for (const b of buildings) {
    if (b.progress >= 1 || G.units.some(u => u.state === 'build' && u.target === b)) continue;
    const helper = closest(villagers.filter(u => u.state !== 'build'), b);
    if (helper) startBuild(helper, b);
  }

  // Conserta prédio danificado depois que o ataque acabou (1 aldeão por prédio)
  for (const b of buildings) {
    if (b.progress < 1 || b.type === 'farm' || b.hp >= b.maxHp * 0.9 || G.time - (b.lastHit ?? -99) < 10) continue;
    if (G.units.some(u => u.state === 'build' && u.target === b) || ctx.d.repairs === false) continue;
    if (G.ai.res.wood < 40) break;
    const helper = closest(villagers.filter(u => u.state !== 'build'), b);
    if (helper) startBuild(helper, b);
  }

  const unfinished = type => buildings.some(b => b.type === type && b.progress < 1);
  const count = type => buildings.filter(b => b.type === type).length;

  // Casa quando faltar espaço de população
  if (popCap(1) - popUsed(1) <= 2 && popCap(1) < MAX_POP && !unfinished('house') && canAfford(BUILDINGS.house.cost, 1)) {
    build('house', pickBuilders(villagers, 1), ctx);
  }
  // Fazendas: quando as frutas perto da base estão acabando, faz fazendas
  // antes de gastar madeira com outras coisas (comida é o que mais falta)
  const berriesNear = G.resources.filter(r => r.type === 'berry' && Math.hypot(r.x - ctx.center.x, r.y - ctx.center.y) < 12).length;
  if (berriesNear < 3 && count('farm') < Math.ceil(villagers.length * 0.4) && !unfinished('farm')) {
    if (!canAfford(BUILDINGS.farm.cost, 1)) return;   // guarda madeira para a fazenda
    build('farm', pickBuilders(villagers, 1), ctx);
  }
  // Quartel
  if (count('barracks') === 0 && villagers.length >= d.barracksAt && canAfford(BUILDINGS.barracks.cost, 1)) {
    build('barracks', pickBuilders(villagers, 2), ctx);
  }
  // Seu exército é de arqueiros? Quem reage (Normal/Difícil) corre para o
  // Estábulo, guardando madeira para ele
  const stableOk = ageOf(1) >= BUILDINGS.stable.age;
  if (d.counter && stableOk && count('barracks') >= 1 && count('stable') === 0 && playerMostly('archer')) {
    if (!canAfford(BUILDINGS.stable.cost, 1)) return;
    build('stable', pickBuilders(villagers, 2), ctx);
  }
  // Estábulo (depois do quartel) e Ferreiro (se a dificuldade pesquisa)
  if (stableOk && count('barracks') >= 1 && count('stable') === 0 && villagers.length >= d.barracksAt + 3 && canAfford(BUILDINGS.stable.cost, 1) && !unfinished('barracks')) {
    build('stable', pickBuilders(villagers, 2), ctx);
  }
  if (d.maxTech > 0 && count('stable') >= 1 && count('blacksmith') === 0 && villagers.length >= d.barracksAt + 5 && canAfford(BUILDINGS.blacksmith.cost, 1)) {
    build('blacksmith', pickBuilders(villagers, 1), ctx);
  }
  // Depósito perto de mina/floresta distante (senão o vai e vem leva uma eternidade)
  if (!unfinished('store') && canAfford(BUILDINGS.store.cost, 1)) {
    const drops = buildings.filter(b => BUILDINGS[b.type].drop);
    const far = villagers.find(u => u.state === 'gather' && u.target && u.target.kind === 'r' &&
      drops.every(b => distanceTo(u.target, b) > 9));
    if (far) {
      const spot = findBuildSpot('store', { x: far.target.x, y: far.target.y });
      if (spot && Math.hypot(spot[0] - far.target.x, spot[1] - far.target.y) < 7) {
        pay(BUILDINGS.store.cost, 1);
        startBuild(far, createFoundation('store', spot[0], spot[1], 1));
      }
    }
  }
  // Capela (Era III): depois do quartel, com a economia de pé
  if (ageOf(1) >= BUILDINGS.chapel.age && d.healers && count('chapel') === 0 && count('barracks') >= 1 &&
      villagers.length >= d.barracksAt + 4 && canAfford(BUILDINGS.chapel.cost, 1)) {
    build('chapel', pickBuilders(villagers, 1), ctx);
  }
  // Oficina de cerco (Era IV)
  if (ageOf(1) >= BUILDINGS.siege.age && d.siege && count('siege') === 0 && count('barracks') >= 1 && canAfford(BUILDINGS.siege.cost, 1)) {
    build('siege', pickBuilders(villagers, 2), ctx);
  }
  // Segundo quartel (só no Difícil)
  if (count('barracks') === 1 && villagers.length >= d.secondBarracksAt && canAfford(BUILDINGS.barracks.cost, 1) && !unfinished('barracks')) {
    build('barracks', pickBuilders(villagers, 2), ctx);
  }
}

// ---------------------------------------------------------------------
// 3b. ECONOMIA DA ERA II: pesquisas (Carrinho, Machado, Mineração, Arado),
// Mina nas jazidas que ele usa e Mercado (vende o que sobra por ouro).
// Fácil: só o Arado e sem Mercado.
// ---------------------------------------------------------------------
const ECO_TECHS = ['wheelbarrow', 'plow', 'axe', 'mining'];
// Pacote B: Normal faz as da Era III; Difícil também Carroça e Arco longo
const B_TECHS = ['arrowslits', 'bowsaw', 'shaft', 'drill', 'horseshoe', 'herbs', 'longspear', 'rotation'], B_LATE = ['cart', 'longbow', 'barding', 'counterweight'];
function economy(ctx) {
  const { d, villagers, buildings, center } = ctx, ai = G.ai;
  if (ageOf(1) < 2 || !villagers.length) return;
  const easy = !d.maxTech, R = ai.res;
  const done = t => buildings.some(b => b.type === t && b.progress >= 1);
  const unfinished = t => buildings.some(b => b.type === t && b.progress < 1);
  // Guardando para a próxima era: só gasta o que sobra acima do custo dela
  const reserve = ctx.wantAge ? 250 : 60;
  const spare = cost => Object.entries(cost).every(([k, v]) => R[k] >= v + reserve);

  // Pesquisas (uma de cada vez)
  const list = easy ? ['plow'] : [...ECO_TECHS, ...B_TECHS, ...(d.maxTech >= 3 ? B_LATE : [])];
  for (const t of list) {
    if (cityDone(1, t) || cityBusy(1, t)) continue;
    const info = CITY_TECHS[t];
    if (ageOf(1) < info.age || !spare(info.cost) || (info.needs && !cityDone(1, info.needs))) continue;
    const where = buildings.find(b => b.progress >= 1 && cityAt(b, t) && !b.cityResearch && !b.advancing && !(b.queue && b.queue.length && DEF[b.type].base && villagers.length < d.maxVillagers));
    if (where && startCity(where, t)) break;
  }
  // Depósito na base para pesquisar (se ainda não tem nenhum)
  if (!easy && !buildings.some(b => b.type === 'store') && spare(BUILDINGS.store.cost)) build('store', pickBuilders(villagers, 1), ctx);

  // Mina: na jazida de ouro que mais aldeões dele estão usando
  if (!unfinished('mine') && spare(BUILDINGS.mine.cost)) {
    const use = new Map();
    for (const u of villagers) if (u.state === 'gather' && u.target && u.target.kind === 'r' && u.target.type === 'gold' && !mineAt(u.target)) use.set(u.target, (use.get(u.target) || 0) + 1);
    const best = [...use.entries()].sort((a, b) => b[1] - a[1])[0];
    if (best && best[0].amount > 150) {
      const r = best[0], u = villagers.find(v => v.target === r);
      pay(BUILDINGS.mine.cost, 1);
      startBuild(u, createFoundation('mine', r.x, r.y, 1));
    }
  }

  // Mina profunda (Era IV): quando o ouro do mapa perto da Base está acabando
  if (ageOf(1) >= BUILDINGS.deepmine.age && !unfinished('deepmine') && buildings.filter(b => b.type === 'deepmine').length < BUILDINGS.deepmine.max && spare(BUILDINGS.deepmine.cost)) {
    let left = 0;
    for (const r of G.resources) if (r.type === 'gold' && Math.hypot(r.x - center.x, r.y - center.y) < RESOURCE_RADIUS) left += r.amount;
    if (left < 1200) build('deepmine', pickBuilders(villagers, 2), ctx);
  }

  // Mercado: Normal/Difícil, com a economia já de pé
  if (!easy && !buildings.some(b => b.type === 'market') && villagers.length >= d.barracksAt + 5 && spare(BUILDINGS.market.cost))
    build('market', pickBuilders(villagers, 1), ctx);
  if (done('market')) {
    // vende o que sobra quando falta ouro; compra comida se faltar muito e ouro sobrar
    const rich = R.food > R.wood ? 'food' : 'wood';
    if (R.gold < 150 && R[rich] > 600 && marketPrice(1, rich).sell >= 40) marketTrade(1, rich, 'sell');
    else if (R.food < 80 && R.gold > 500 && marketPrice(1, 'food').buy <= 140) marketTrade(1, 'food', 'buy');
  }
}

function closest(units, target) {
  let best = null, bestD = 1e9;
  for (const u of units) { const d = distanceTo(u, target); if (d < bestD) { bestD = d; best = u; } }
  return best;
}

// Escolhe construtores: primeiro os parados, depois quem coleta madeira
function pickBuilders(villagers, n) {
  const order = [...villagers].sort((a, b) => rank(a) - rank(b));
  return order.slice(0, n);
  function rank(u) { return u.state === 'idle' ? 0 : u.gatherType === 'tree' ? 1 : u.state === 'build' ? 3 : 2; }
}

// Paga, escolhe o lugar e manda os construtores. Devolve true se conseguiu.
function build(type, builders, ctx) {
  if (!builders.length || !canAfford(BUILDINGS[type].cost, 1)) return false;
  if (BUILDINGS[type].age && ageOf(1) < BUILDINGS[type].age) return false;   // ainda não tem a era
  const spot = findBuildSpot(type, ctx.center);
  if (!spot) return false;
  pay(BUILDINGS[type].cost, 1);
  const b = createFoundation(type, spot[0], spot[1], 1);
  builders.forEach(u => startBuild(u, b));
  return true;
}

// Procura um lugar livre perto da fortaleza, em anéis cada vez maiores.
// Deixa 1 casa de folga entre construções para não fechar caminhos.
function findBuildSpot(type, center) {
  const s = BUILDINGS[type].size;
  const cx = Math.floor(center.x - s / 2), cy = Math.floor(center.y - s / 2);
  // 1ª tentativa: com folga em volta; se a base lotou, aceita sem folga
  for (const roomy of [true, false]) for (let r = 2; r <= 18; r++) {
    const ring = [];
    for (let y = cy - r; y <= cy + r; y++)
      for (let x = cx - r; x <= cx + r; x++)
        if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) === r) ring.push([x, y]);
    ring.sort(() => Math.random() - 0.5);
    for (const [x, y] of ring) if (canPlace(type, x, y, 1) && (!roomy || hasBreathingRoom(x, y, s))) return [x, y];
  }
  return null;
}

function hasBreathingRoom(x, y, s) {
  for (let j = y - 1; j <= y + s; j++)
    for (let i = x - 1; i <= x + s; i++) {
      if (!inBounds(i, j)) return false;
      const o = G.objectAt[tileIndex(i, j)];
      if (o && o.kind === 'b') return false;
    }
  return true;
}

// Era II: depois do quartel e de alguns aldeões. Mais cedo se você
// estiver de arqueiros (precisa da Era II para o Estábulo/Cavaleiro).
// Devolve true enquanto está juntando recurso para isso.
function advanceAge({ d, camp, villagers, buildings }, underAttack) {
  const a = ageOf(1);
  if (a >= (d.maxAge || 5) || camp.advancing || underAttack) return false;
  const has = t => buildings.some(b => b.type === t && b.progress >= 1);
  const v = villagers.length;
  // Quando avançar para cada era (a dificuldade limita até onde ele vai: maxAge)
  const ready = a === 1 ? v >= 4
    : a === 2 ? has('barracks') && (v >= d.barracksAt + 3 || (d.counter && playerMostly('archer') && v >= d.barracksAt))
    : a === 3 ? v >= d.maxVillagers - 2 && G.time > 540
    : v >= d.maxVillagers && G.time > 840;
  if (!ready) return false;
  startAge(camp);
  return !camp.advancing;
}

// ---------------------------------------------------------------------
// 4. TREINO
// ---------------------------------------------------------------------
function trainUnits(ctx, underAttack) {
  const { d, camp, villagers, army, buildings } = ctx;

  // Aldeões (para de treinar se estiver sendo atacado e já tiver o básico)
  const queuedVillagers = camp.queue.length;
  if (villagers.length + queuedVillagers < d.maxVillagers && queuedVillagers < 1 && !(underAttack && villagers.length >= 4)) {
    queueUnit(camp, 'villager');
  }

  // Exército: só depois de ter aldeões suficientes (ou se estiver sendo atacado)
  if (villagers.length < d.armyAt && !underAttack) return;
  // Teto do exército em casa: o próximo ataque + 2, ou um pouco mais que o
  // seu exército. Sem isso ele junta tropas sem limite enquanto espera.
  if (!underAttack && ctx.homeArmy.length >= armyCap(d)) return;
  // Juntando comida/ouro para a Era II: segura o exército (se já tiver um pouco)
  if (ctx.wantAge && !underAttack && ctx.homeArmy.length >= 2) return;
  const wanted = counterPick(d);
  for (const b of buildings) {
    if (b.progress < 1 || b.queue.length >= 1 || !['barracks', 'stable'].includes(b.type)) continue;
    const list = BUILDINGS[b.type].train;
    // Quer outra unidade que este prédio não faz? Às vezes espera (guarda recurso)
    // (a chance de reagir já foi sorteada em counterPick)
    if (wanted && !list.includes(wanted) && buildings.some(o => o !== b && o.progress >= 1 && BUILDINGS[o.type].train?.includes(wanted))) continue;
    // Quer uma unidade específica (para vencer o seu exército)? Espera juntar
    // recurso para ela em vez de treinar outra coisa.
    if (wanted && list.includes(wanted)) { queueUnit(b, wanted); continue; }
    const type = defaultUnit(b, army);
    queueUnit(b, type) || list.some(t => t !== type && queueUnit(b, t));
  }
  // Máquinas de cerco: até o limite da dificuldade (bombarda na Era V)
  const shop = buildings.find(b => b.type === 'siege' && b.progress >= 1);
  const machines = army.filter(u => UNITS[u.type].siege).length;
  if (shop && !shop.queue.length && machines < d.siege && army.length >= 4) {
    queueUnit(shop, ageOf(1) >= UNITS.bombard.age && Math.random() < 0.5 ? 'bombard' : 'catapult') || queueUnit(shop, 'catapult');
  }
  // Curandeiros: 1 para cada 5 tropas, até o limite da dificuldade
  const chapel = buildings.find(b => b.type === 'chapel' && b.progress >= 1);
  const wantHealers = Math.min(d.healers, Math.floor(army.length / 5));
  if (chapel && !chapel.queue.length && ctx.healers.length < wantHealers) queueUnit(chapel, 'healer');
  research(ctx);
}

// Triângulo: Lanceiro > Cavaleiro > Arqueiro > Lanceiro.
// A cada 20 s sorteia (com chance "counter") se vai treinar o que vence o
// tipo mais comum do seu exército. A decisão vale pelos 20 s inteiros.
const COUNTER = { soldier: 'archer', archer: 'cavalry', cavalry: 'soldier' };
const COUNTER_PERIOD = 20;
function counterPick(d) {
  const ai = G.ai;
  if (G.time >= (ai.counterUntil || 0)) {
    ai.counterUntil = G.time + COUNTER_PERIOD;
    ai.reacting = !!d.counter && Math.random() < d.counter;
  }
  if (!ai.reacting) return null;
  const count = { soldier: 0, archer: 0, cavalry: 0 };
  for (const u of G.units) if (u.team === 0 && count[u.type] !== undefined) count[u.type]++;
  const [top, n] = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
  if (!n) return null;
  // Cavaleiro só na Era II: antes disso, sem preferência
  return COUNTER[top] === 'cavalry' && ageOf(1) < 2 ? null : COUNTER[top];
}

// O seu exército tem pelo menos 3 deste tipo e ele é o mais comum?
function playerMostly(type) {
  const count = { soldier: 0, archer: 0, cavalry: 0 };
  for (const u of G.units) if (u.team === 0 && count[u.type] !== undefined) count[u.type]++;
  return count[type] >= 3 && Object.values(count).every(n => n <= count[type]);
}

// Sem pensar no seu exército: mistura conforme os recursos
function defaultUnit(b, army) {
  if (b.type === 'stable') return 'cavalry';
  const res = G.ai.res;
  // Era V: parte do quartel vira arcabuzeiro (unidade de elite)
  if (ageOf(1) >= UNITS.arquebus.age && res.gold >= 70 && Math.random() < 0.5) return 'arquebus';
  const archers = army.filter(u => u.type === 'archer').length;
  return archers < army.length / 3 || res.wood > res.gold * 1.5 + 100 ? 'archer' : 'soldier';
}

// Ferreiro: pesquisa até o nível da dificuldade, sem gastar o ouro todo
function research({ d, buildings }) {
  if (!d.maxTech) return;
  const smith = buildings.find(b => b.type === 'blacksmith' && b.progress >= 1 && !b.research);
  if (!smith) return;
  for (const tech of ['armor', 'melee', 'ranged']) {
    const lvl = nextTechLevel(1, tech);
    if (!lvl || lvl > d.maxTech) continue;
    const cost = TECHS[tech].levels[lvl - 1].cost, res = G.ai.res;
    if ((res.gold || 0) < (cost.gold || 0) + 40 || (res.food || 0) < (cost.food || 0) + 60) continue;
    if (startResearch(smith, tech)) return;
  }
}

// ---------------------------------------------------------------------
// 5. EXÉRCITO: junta na frente da base e decide quando atacar
// ---------------------------------------------------------------------
function rallyPoint(center) {
  // 4 casas na direção do meio do mapa
  const mid = MAP_SIZE / 2, dx = mid - center.x, dy = mid - center.y, len = Math.hypot(dx, dy) || 1;
  return [Math.floor(center.x + dx / len * 4), Math.floor(center.y + dy / len * 4)];
}

function gatherArmy({ center, homeArmy, healers }) {
  const [rx, ry] = rallyPoint(center);
  const strays = [...homeArmy, ...healers.filter(h => !h.raider)].filter(u => u.state === 'idle' && Math.hypot(u.x - rx, u.y - ry) > 4);
  if (strays.length) moveUnits(strays, rx, ry);
}

function armyCap(d) {
  const playerArmy = G.units.filter(u => u.team === 0 && u.type !== 'villager');
  // maxArmy: teto por dificuldade (no Fácil o inimigo nunca junta um exército enorme)
  return Math.min(d.maxArmy, Math.max(G.ai.nextAttackSize + 2, Math.ceil(armyPower(playerArmy) * d.courage) + 2));
}

function maybeAttack(ctx) {
  const { d, homeArmy } = ctx;
  if (noAttack(d)) return;     // modo Debug: só se defende
  if (ageOf(1) < 2) return;   // ninguém ataca antes de chegar à Era II
  const ai = G.ai;
  const ready = homeArmy.filter(u => u.state === 'idle' || u.state === 'move');
  if (G.time < d.firstAttackAt || !ready.length) return;
  if (ai.attacks && G.time - ai.lastAttackAt < d.attackGap) return;   // respiro entre ondas

  const playerArmy = G.units.filter(u => u.team === 0 && u.type !== 'villager');
  const mine = armyPower(ready), theirs = armyPower(playerArmy);
  const bigEnough = ready.length >= ai.nextAttackSize;
  const strongEnough = mine >= theirs * d.courage;
  // Também ataca se está no limite de população, ou se ficou 4 minutos
  // sem atacar (para não ficar parado para sempre se você se armar muito)
  const capped = (popUsed(1) >= MAX_POP - 1 && ready.length >= 4) || ready.length >= d.maxArmy;
  const restless = bigEnough && G.time - Math.max(ai.lastAttackAt, d.firstAttackAt) > 240;

  if ((bigEnough && strongEnough) || capped || restless) {
    // 1º ataque é limitado (no Fácil, no máximo 4 unidades); o resto fica em casa.
    // Com waveCap (Fácil), toda onda é limitada: mínimo + 1, até waveCap.
    if (!ai.attacks) ready.splice(d.firstAttackSize + 1);
    else if (d.waveCap) ready.splice(Math.min(d.waveCap, ai.nextAttackSize + 1));
    ready.forEach(u => { u.raider = true; raid(u); });
    // curandeiros de casa acompanham o ataque
    ctx.healers.filter(h => !h.raider && h.state === 'idle').forEach(h => { h.raider = true; });
    ai.attacks++;
    ai.lastAttackAt = G.time;
    ai.nextAttackSize += d.attackGrowth;
    const from = directionFrom(ready);
    toast(`O inimigo está atacando com ${ready.length} unidades${from ? ' ' + from : ''}!`, 2);
    sfx('alert');
  }
}

// De onde vem a onda, visto na tela (pelo norte/sul/leste/oeste da sua base)
function directionFrom(units) {
  const keep = G.buildings.find(b => b.type === 'keep');
  if (!keep || !units.length) return '';
  const cx = units.reduce((a, u) => a + u.x, 0) / units.length, cy = units.reduce((a, u) => a + u.y, 0) / units.length;
  const dx = cx - keep.x - 2, dy = cy - keep.y - 2;
  const sx = dx - dy, sy = (dx + dy) / 2;   // direção na tela isométrica
  if (Math.abs(sx) > Math.abs(sy) * 1.5) return sx > 0 ? 'pelo leste' : 'pelo oeste';
  if (Math.abs(sy) > Math.abs(sx) * 1.5) return sy > 0 ? 'pelo sul' : 'pelo norte';
  return 'pelo ' + (sy > 0 ? (sx > 0 ? 'sudeste' : 'sudoeste') : (sx > 0 ? 'nordeste' : 'noroeste'));
}

// ---------------------------------------------------------------------
// ONDA TRAVADA: atacante que passa RAID_STUCK s sem chegar mais perto do
// jogador e sem bater em nada recebe uma ordem nova; se travar de novo,
// desiste e volta para casa. Sem atacantes, a onda acabou.
// ---------------------------------------------------------------------
function watchRaiders({ center }) {
  const targets = [...G.buildings.filter(b => b.team === 0), ...G.units.filter(u => u.team === 0)];
  for (const u of G.units) {
    if (u.team !== 1 || !u.raider || u.dead) continue;
    let near = 1e9;
    for (const t of targets) near = Math.min(near, distanceTo(u, t));
    const s = u.raidWatch ||= { best: near, at: G.time, tries: 0 };
    if (near < s.best - 1 || G.time - (u.lastStrike ?? -99) < 3) { s.best = Math.min(s.best, near); s.at = G.time; continue; }
    if (G.time - s.at < RAID_STUCK) continue;
    if (!s.tries++) { u.state = 'idle'; u.target = null; u.path = null; raid(u); s.best = near; s.at = G.time; continue; }
    u.raider = false; delete u.raidWatch;
    moveUnits([u], Math.floor(center.x), Math.floor(center.y));
  }
}

// Segundos até a próxima onda poder sair (null: nenhuma prevista, ex. Debug).
// É o mínimo: a onda só sai quando o exército dele estiver pronto.
export function nextWaveIn() {
  const d = DIFFICULTY[G.ai.level];
  if (noAttack(d)) return null;
  return (G.ai.attacks ? G.ai.lastAttackAt + d.attackGap : d.firstAttackAt) - G.time;
}
