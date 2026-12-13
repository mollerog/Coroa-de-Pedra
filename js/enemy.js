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
//   4. Exército   - treina soldados e arqueiros e junta perto da base
//   5. Ataque     - ataca quando o exército é grande o bastante e
//                   mais forte do que o seu (não tem mais relógio fixo)
//
// Os números de cada dificuldade ficam em DIFFICULTY, no config.js.
// =====================================================================
import { DIFFICULTY, BUILDINGS, START_RESOURCES, MAP_SIZE, MAX_POP } from './config.js';
import { G, canAfford, pay, tileIndex, inBounds } from './state.js';
import { distanceTo } from './pathfinding.js';
import { createFoundation, popUsed, popCap, canPlace, queueUnit } from './buildings.js';
import { nearestEnemy, nearestThreat } from './combat.js';
import { startGather, startBuild, findFreeFarm } from './units.js';
import { moveUnits } from './movement.js';
import { toast } from './ui.js';

const THINK_INTERVAL = 1;          // segundos entre decisões
const DEFENSE_RADIUS = 12;         // quão perto da fortaleza conta como invasão
const RESOURCE_RADIUS = 18;        // até onde os aldeões dele vão buscar recursos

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
const POWER = { soldier: 1, archer: 0.8, villager: 0 };
const armyPower = units => units.reduce((s, u) => s + POWER[u.type], 0);

// ---------------------------------------------------------------------
// Atacantes: escolhem alvo sozinhos. Primeiro unidades suas por perto,
// depois a construção sua mais próxima.
// ---------------------------------------------------------------------
export function raid(u) {
  let target = nearestThreat(u, 1, 8);
  if (!target) {
    let bestD = 1e9;
    for (const b of G.buildings) {
      if (b.team !== 0) continue;
      const d = distanceTo(u, b);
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
    army: mine.filter(u => u.type !== 'villager'),
    buildings: G.buildings.filter(b => b.team === 1),
  };
  ctx.homeArmy = ctx.army.filter(u => !u.raider);   // quem não saiu para atacar

  const underAttack = defend(ctx);
  manageBuildings(ctx);
  assignIdleVillagers(ctx);
  rebalanceVillagers(ctx);
  trainUnits(ctx, underAttack);
  if (!underAttack) { gatherArmy(ctx); maybeAttack(ctx); }
}

// ---------------------------------------------------------------------
// 1. DEFESA
// ---------------------------------------------------------------------
function defend({ center, buildings, homeArmy }) {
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
const GIVES = { tree: 'wood', gold: 'gold', berry: 'food', farm: 'food' };

function assignIdleVillagers(ctx) {
  const { villagers, buildings, center } = ctx;
  const idle = villagers.filter(u => u.state === 'idle');
  if (!idle.length) return;

  // Proporção desejada: sem quartel não precisa de ouro
  const hasBarracks = buildings.some(b => b.type === 'barracks');
  const want = hasBarracks ? { food: 0.4, wood: 0.35, gold: 0.25 } : { food: 0.5, wood: 0.5, gold: 0 };
  const count = { food: 0, wood: 0, gold: 0 };
  for (const u of villagers) if (u.state === 'gather' || u.job) count[GIVES[u.gatherType || u.job?.gatherType]]++;

  for (const u of idle) {
    // O recurso mais "atrasado" em relação à proporção desejada
    const total = Object.values(count).reduce((a, b) => a + b, 0) + 1;
    const kind = Object.keys(want).sort((a, b) => (count[a] / total - want[a]) - (count[b] / total - want[b]))[0];
    if (sendToGather(u, kind, ctx)) count[kind]++;
  }
}

// A cada 10 s: se um recurso está sobrando (> 400) e outro faltando (< 150),
// tira 2 aldeões do que sobra e manda para o que falta.
const STOCK_HIGH = 400, STOCK_LOW = 150;
function rebalanceVillagers(ctx) {
  const ai = G.ai;
  ai.rebalanceTimer -= THINK_INTERVAL;
  if (ai.rebalanceTimer > 0) return;
  ai.rebalanceTimer = 10;
  const hasBarracks = ctx.buildings.some(b => b.type === 'barracks');
  const kinds = hasBarracks ? ['food', 'wood', 'gold'] : ['food', 'wood'];
  const rich = kinds.reduce((a, b) => ai.res[a] > ai.res[b] ? a : b);
  const poor = kinds.reduce((a, b) => ai.res[a] < ai.res[b] ? a : b);
  if (ai.res[rich] < STOCK_HIGH || ai.res[poor] > STOCK_LOW) return;
  const movers = ctx.villagers.filter(u => u.state === 'gather' && GIVES[u.gatherType] === rich && u.carry < 5).slice(0, 2);
  for (const u of movers) sendToGather(u, poor, ctx);
}

function nearestResource(type, pos) {
  let best = null, bestD = RESOURCE_RADIUS;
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
  const r = nearestResource(kind === 'wood' ? 'tree' : 'gold', ctx.center) || nearestResource('tree', ctx.center);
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

  const unfinished = type => buildings.some(b => b.type === type && b.progress < 1);
  const count = type => buildings.filter(b => b.type === type).length;

  // Casa quando faltar espaço de população
  if (popCap(1) - popUsed(1) <= 2 && popCap(1) < MAX_POP && !unfinished('house') && canAfford(BUILDINGS.house.cost, 1)) {
    build('house', pickBuilders(villagers, 1), ctx);
  }
  // Quartel
  if (count('barracks') === 0 && villagers.length >= d.barracksAt && canAfford(BUILDINGS.barracks.cost, 1)) {
    build('barracks', pickBuilders(villagers, 2), ctx);
  }
  // Segundo quartel (só no Difícil)
  if (count('barracks') === 1 && villagers.length >= d.secondBarracksAt && canAfford(BUILDINGS.barracks.cost, 1) && !unfinished('barracks')) {
    build('barracks', pickBuilders(villagers, 2), ctx);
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
  for (let r = 2; r <= 12; r++) {
    const ring = [];
    for (let y = cy - r; y <= cy + r; y++)
      for (let x = cx - r; x <= cx + r; x++)
        if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) === r) ring.push([x, y]);
    ring.sort(() => Math.random() - 0.5);
    for (const [x, y] of ring) if (canPlace(type, x, y) && hasBreathingRoom(x, y, s)) return [x, y];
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
  const archers = army.filter(u => u.type === 'archer').length;
  for (const b of buildings) {
    if (b.type !== 'barracks' || b.progress < 1 || b.queue.length >= 1) continue;
    // Pelo menos 1 arqueiro para cada 2 soldados; com madeira sobrando, mais arqueiros
    const res = G.ai.res;
    const type = archers < army.length / 3 || res.wood > res.gold * 1.5 + 100 ? 'archer' : 'soldier';
    queueUnit(b, type) || queueUnit(b, type === 'archer' ? 'soldier' : 'archer');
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

function gatherArmy({ center, homeArmy }) {
  const [rx, ry] = rallyPoint(center);
  const strays = homeArmy.filter(u => u.state === 'idle' && Math.hypot(u.x - rx, u.y - ry) > 4);
  if (strays.length) moveUnits(strays, rx, ry);
}

function armyCap(d) {
  const playerArmy = G.units.filter(u => u.team === 0 && u.type !== 'villager');
  // maxArmy: teto por dificuldade (no Fácil o inimigo nunca junta um exército enorme)
  return Math.min(d.maxArmy, Math.max(G.ai.nextAttackSize + 2, Math.ceil(armyPower(playerArmy) * d.courage) + 2));
}

function maybeAttack(ctx) {
  const { d, homeArmy } = ctx;
  const ai = G.ai;
  const ready = homeArmy.filter(u => u.state === 'idle' || u.state === 'move');
  if (G.time < d.firstAttackAt || !ready.length) return;

  const playerArmy = G.units.filter(u => u.team === 0 && u.type !== 'villager');
  const mine = armyPower(ready), theirs = armyPower(playerArmy);
  const bigEnough = ready.length >= ai.nextAttackSize;
  const strongEnough = mine >= theirs * d.courage;
  // Também ataca se está no limite de população, ou se ficou 4 minutos
  // sem atacar (para não ficar parado para sempre se você se armar muito)
  const capped = (popUsed(1) >= MAX_POP - 1 && ready.length >= 4) || ready.length >= d.maxArmy;
  const restless = bigEnough && G.time - Math.max(ai.lastAttackAt, d.firstAttackAt) > 240;

  if ((bigEnough && strongEnough) || capped || restless) {
    ready.forEach(u => { u.raider = true; raid(u); });
    ai.attacks++;
    ai.lastAttackAt = G.time;
    ai.nextAttackSize += d.attackGrowth;
    toast(`O inimigo está atacando com ${ready.length} unidades!`);
  }
}
