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
//   5. Exploração - Exploradores procuram a sua base e voltam a espiar
//   6. Ataque     - não tem hora marcada. Ele decide pelo que VIU (a IA tem
//                   névoa própria, ver intel.js):
//                   . sondagem: grupo pequeno para medir a sua força
//                   . incursão: tropas rápidas contra aldeões sem proteção
//                   . ataque grande: quando se acha mais forte que você
//                   Sempre deixa parte do exército em casa, e o grupo recua
//                   se estiver perdendo feio.
//
// Os números de cada dificuldade ficam em DIFFICULTY, no config.js.
// =====================================================================
import { civHas, noTame } from './civ.js';
import { villages } from './ia-aldeias.js';
import { garrisonPower, garrisonsOf, hide, insideOf, release, sheltersOf } from './abrigo.js';
import { DIFFICULTY, BUILDINGS, UNITS, START_RESOURCES, MAP_SIZE, MAX_POP, TECHS, CITY_TECHS, DEF, RAID_STUCK, BOOST_CHEATS, BOOST_LIMITS, AI_STYLES, AI_TOWER, ANIMALS, TOWER_UP, TROOPS, TAMING, BEAST, RELICS, MERC } from './config.js';
import { isEasyPrey } from './fauna.js';
import { angry, penCap, penCount, penFree, penOn, scares, startEnter, startTame, stopTame, tameOf, tamedBy, tamingOn } from './domesticar.js';
import { beastCount, beastMax, isBeast } from './feras.js';
import { shutIn } from './passagem.js';
import { isBlocked, G, canAfford, pay, tileIndex, inBounds, mineAt, cheat, aiOf, TEAM_NAME, everyone } from './state.js';
import { distanceTo, reachFrom, landAt, sameLand } from './pathfinding.js';
import { createFoundation, popUsed, popCap, canPlace, countOf, queueUnit, placeProblem, eliteCount, startResearch, nextTechLevel, startAge, techAgeLock, ageOf, nextAge, startCity, cityDone, cityBusy, cityAt, marketTrade, marketPrice, needsTechText } from './buildings.js';
import { nearestEnemy, nearestThreat, isFighter, teamSees, unreachable } from './combat.js';
import { startGather, startBuild, findFreeFarm, findFreeDeep } from './units.js';
import { moveUnits } from './movement.js';
import { toast } from './ui.js';
import { isMonument } from './monumento.js';
import { shuffle } from './pesca.js';
import { hire, bandEra, bandCount, bandLimit } from './mercenarios.js';
import { updateIntel, aiKnows, aiSees, aiSeenTile, playerEstimate, exposedVillagers, newIntel, POWER, useSide, markSeenArea } from './intel.js';
import { tileVisible } from './fog.js';
import { colony } from './ia-ilhas.js';
import { walls, wallStone } from './ia-muralha.js';
import { CIV_TECHS, CIV_LATE, techUseful, trainSupport, outpostWanted, postsOf, carts } from './ia-civ.js';
import { relics, relicPrize } from './ia-reliquias.js';
import { chestNear } from './reliquias.js';
import { naval, landing, startLanding, liftRoom, overseas } from './ia-naval.js';
import { sfx } from './audio.js';

const THINK_INTERVAL = 1;          // segundos entre decisões
const DEFENSE_RADIUS = 12;         // quão perto da fortaleza conta como invasão
const TAME_RADIUS = 60;            // até onde um aldeão dele vai domesticar
const RESOURCE_RADIUS = 18;        // até onde os aldeões dele vão buscar recursos
const FAR_RESOURCE_RADIUS = 34;    // se acabou perto, vai buscar longe (e faz um Depósito lá)

// Quem a IA está jogando agora: ME = o time dela, FOE = o adversário, AI = o
// estado dela. Na partida normal é sempre o time 1 (inimigo) contra você (0);
// no Debug IAs (G.spectate) os dois times são IA e se revezam a cada decisão.
let ME = 1, FOE = 0, AI = null;
function side(team) { ME = team; FOE = 1 - team; AI = aiOf(team); useSide(team); }
const baseOf = team => G.buildings.find(b => b.team === team && DEF[b.type].base && !b.dead);

// Debug, Debug Infinity ou Debug mestre com "Inimigo não ataca";
// no Debug IAs, "Não ataca" vale para o lado que a marcou
const noAttack = d => !!d.noAttack || (G.spectate ? cheat('noAttack', ME) : cheat('noAttack'));
// Avisos: na partida normal falam com você; no Debug IAs dizem quem fez o quê
const said = (normal, spect) => G.spectate ? spect(TEAM_NAME[ME], TEAM_NAME[FOE]) : normal;

// Debug IAs: com alguma trapaça que acelera (BOOST_CHEATS), o lado deixa de
// ficar preso aos tetos da dificuldade dele (aldeões, exército, era, Ferreiro,
// 2º quartel); o jeito de jogar (coragem, reação etc.) continua o da dificuldade.
const boosted = ai => G.spectate && BOOST_CHEATS.some(k => ai.cheats && ai.cheats[k]);
function limitsOf(ai) {
  const d = DIFFICULTY[ai.level];
  const L = boosted(ai) ? { ...d, ...Object.fromEntries(Object.entries(BOOST_LIMITS).map(([k, v]) => [k, k === 'secondBarracksAt' ? Math.min(v, d[k] ?? 99) : Math.max(v, d[k] || 0)])) } : d;
  return G.spectate ? withStyle(L, styleOf(ai)) : L;
}
// Debug IAs: jeito de jogar do lado (AI_STYLES); fora dele é sempre Equilibrada
const styleOf = ai => (G.spectate && AI_STYLES[ai.style]) || AI_STYLES.balanced;
function withStyle(d, st) {
  const L = { ...d, towers: st.towers, ballista: st.ballista, towerTech: true, walls: d.walls && !st.aggressive, aggressive: !!st.aggressive };
  for (const [k, v] of Object.entries(st.cap || {})) L[k] = Math.min(L[k] ?? v, v);
  for (const [k, v] of Object.entries(st.floor || {})) L[k] = Math.max(L[k] || 0, v);
  for (const [k, v] of Object.entries(st.mul || {})) L[k] = k === 'maxArmy' ? Math.round(L[k] * v) : L[k] * v;
  if (L.aggressive) L.sendMax = L.maxArmy;   // manda tudo o que pode numa leva só
  return L;
}

export function createAIState(level) {
  const d = DIFFICULTY[level];
  return {
    level,
    gatherBonus: d.gatherBonus,
    res: { ...START_RESOURCES },
    thinkTimer: 2,                 // espera 2 s antes da primeira decisão
    attacks: 0,
    lastAttackAt: -999,
    lastHarassAt: -999,
    raidSeq: 0,
    scoutLostAt: -999,
    intel: newIntel(),
    rebalanceTimer: 20,
    nextAttackSize: d.firstAttackSize,
  };
}

// Força aproximada de um grupo (aldeão não conta)
const armyPower = units => units.reduce((s, u) => s + (POWER[u.type] || 0), 0);

// ---------------------------------------------------------------------
// Atacantes: escolhem alvo sozinhos. Primeiro unidades suas por perto,
// depois a construção sua mais próxima.
// ---------------------------------------------------------------------
export function raid(u) {
  if (u.boardId) return;   // embarcando
  side(u.team);
  // Monge não ataca: anda junto da tropa atacante mais perto
  if (!isFighter(u)) {
    let best = null, bestD = 1e9;
    for (const o of G.units) {
      if (o.team !== u.team || !o.raider || !isFighter(o) || !sameLand(u, o)) continue;
      const d = Math.hypot(o.x - u.x, o.y - u.y);
      if (d < bestD) { bestD = d; best = o; }
    }
    if (!best) { u.raider = false; return; }
    if (bestD > 2.5) moveUnits([u], Math.floor(best.x), Math.floor(best.y));
    return;
  }
  // Máquina de cerco mira prédios (torres primeiro); tropa mira tropa por perto
  const siege = UNITS[u.type].siege;
  // Agressiva (Debug IAs): procura tropa e aldeões mais longe
  let target = siege ? null : nearestThreat(u, ME, styleOf(AI).aggressive ? 10 : 8);
  let shut = null;   // alvo conhecido a que há pouco não havia caminho (`unreachable`)
  if (!target) {
    let bestD = 1e9;
    const d0 = DIFFICULTY[AI.level];
    for (const b of G.buildings) {
      // o Monumento é público (minimapa): a IA o conhece e o prefere a qualquer outro prédio
      if (b.team !== FOE || !(aiKnows(b) || isMonument(b)) || !sameLand(u, b)) continue;   // só o que ele já viu, na terra em que está e com caminho
      // Muralha não é alvo por si: só é quebrada se estiver no caminho
      const d = distanceTo(u, b) + (b.wall || b.gate ? 40 : 0) - (siege && BUILDINGS[b.type].rng ? 6 : 0) - (isMonument(b) ? 80 : 0) - (relicPrize(b, AI, d0) ? 40 : 0);
      if (unreachable(u, b)) { shut ||= b; continue; }
      if (d < bestD) { bestD = d; target = b; }
    }
  }
  if (!target && u.type !== 'ram') target = nearestEnemy(u, ME, 12);
  if (target) { u.state = 'attack'; u.target = target; u.path = null; return; }
  // Não conhece nada a que chegue: vai até onde viu a sua base (ou para perto do que está fechado), senão volta para casa
  const base = (AI.intel && AI.intel.base) || (shut && { x: shut.x + shut.size / 2, y: shut.y + shut.size / 2 });
  if (base && Math.hypot(base.x - u.x, base.y - u.y) > 3) moveUnits([u], Math.floor(base.x), Math.floor(base.y));
  else { u.raider = false; delete u.raidWatch; }
}

// ---------------------------------------------------------------------
// LOOP PRINCIPAL
// ---------------------------------------------------------------------
export function updateAI(dt) {
  if (G.spectate) { think(0, dt); think(1, dt); } else think(1, dt);
}
function think(team, dt) {
  side(team);
  const ai = AI;
  const camp = baseOf(ME);
  if (!camp) return;
  ai.thinkTimer -= dt;
  if (ai.thinkTimer > 0) return;
  ai.thinkTimer = THINK_INTERVAL;

  const d = limitsOf(ai);
  updateIntel();
  if (!ai.sawPriest && Object.values(ai.intel.units).some(s => s.t === 'priest')) ai.sawPriest = true;   // lembra até o fim: pesquisa Devoção
  const mine = G.units.filter(u => u.team === ME);
  const ctx = {
    d, camp,
    center: { x: camp.x + camp.size / 2, y: camp.y + camp.size / 2 },
    villagers: mine.filter(u => u.type === 'villager' && u.colony == null),   // os da colônia têm o próprio comando (ia-ilhas.js)
    army: mine.filter(u => isFighter(u) && !UNITS[u.type].boat && !UNITS[u.type].beastShip),   // as Galés têm o próprio comando (ia-naval.js); crocodilo e hipopótamo guardam a água
    healers: mine.filter(u => u.type === 'healer' || u.type === 'priest' || DEF[u.type].aura),   // quem acompanha o exército sem lutar
    scouts: mine.filter(u => u.type === 'scout'),
    buildings: G.buildings.filter(b => b.team === ME && b.colony == null),
  };
  ctx.homeArmy = ctx.army.filter(u => !u.raider && !u.embark && !u.beastHunt && !u.relicHunt && !u.villageJob && !u.guardOf);   // quem não saiu para atacar

  ctx.far = overseas();   // Bases em ilhas separadas: só ataca de Transporte
  if (ctx.far) {
    landing(ME, ctx.center, (units, op) => landed(units, op, ctx));
    // Ilhas: o mapa é simétrico e o jogador sabe onde o inimigo está; a IA também, a partir da hora do 1º ataque
    const keep = baseOf(FOE);
    if (!ai.intel.base && keep && G.time >= d.firstAttackAt) ai.intel.base = { x: keep.x + keep.size / 2, y: keep.y + keep.size / 2 };
  }
  watchRaiders(ctx);
  if (d.refuge) refuge(ctx);
  // Quem se abriga ou foge não recebe ordem, mas conta como aldeão (`hiding`)
  ctx.villagers = ctx.villagers.filter(u => u.state !== 'shelter' && u.state !== 'flee');
  ctx.hiding = everyone().filter(u => u.team === ME && u.type === 'villager' && u.colony == null).length - ctx.villagers.length;
  const underAttack = defend(ctx);
  manageBuildings(ctx);
  ctx.wantAge = advanceAge(ctx, underAttack);
  defenses(ctx);
  walls(ctx, ai, ME, underAttack, pickBuilders);
  if (!underAttack) economy(ctx);
  elephants(ctx, underAttack);
  shepherd(ctx, underAttack);
  beasts(ctx, underAttack);
  carts(ctx, ME);
  assignIdleVillagers(ctx);
  rebalanceVillagers(ctx);
  naval(ctx, ME, pickBuilders, noAttack(d));
  colony(ME, ctx, d.naval && d.naval.settlers, !underAttack, ctx.villagers.length >= d.maxVillagers - 2);
  ctx.relicNeed = noAttack(d) ? 0 : relics(ctx, ai, ME, underAttack, type => build(type, pickBuilders(ctx.villagers, 1), ctx));   // tropa que ela quer ter em casa para buscar um baú
  ai.mercRoom = 0;
  if (d.mercs) mercenaries(ctx);
  villages(ctx, ai, ME, underAttack, noAttack(d));
  trainUnits(ctx, underAttack);
  scouting(ctx);
  if (!underAttack) { gatherArmy(ctx); maybeAttack(ctx); }
}

// ---------------------------------------------------------------------
// 1. DEFESA
// ---------------------------------------------------------------------
// ABRIGAR (Normal e Difícil): só os aldeões com tropa sua em cima, e só se a
// tropa dele ali perto não dá conta; um Explorador sozinho não para a economia.
// Saem quando a construção fica REFUGE.calm s sem perigo em volta.
const REFUGE = { near: 7, watch: 10, guard: 8, power: 0.75, calm: 6 };
function refuge({ villagers, army }) {
  const foes = G.units.filter(o => o.team === FOE && !o.dead && !o.hid && isFighter(o) && !UNITS[o.type].siege && !UNITS[o.type].boat && aiSees(o.x, o.y));
  const power = (list, x, y, r) => armyPower(list.filter(o => Math.hypot(o.x - x, o.y - y) < r));
  const danger = (x, y, r) => { const p = foes.length ? power(foes, x, y, r) : 0; return p >= REFUGE.power && p > power(army, x, y, REFUGE.guard); };
  if (foes.length) hide(villagers.filter(v => v.state !== 'shelter' && !v.boardId && danger(v.x, v.y, REFUGE.near)));
  for (const b of sheltersOf(ME)) {
    if (!insideOf(b).length) { delete b.calmAt; continue; }
    if (danger(b.x + b.size / 2, b.y + b.size / 2, REFUGE.watch)) b.calmAt = 0;
    else if (!b.calmAt) b.calmAt = G.time;
    else if (G.time - b.calmAt >= REFUGE.calm) { release(b); delete b.calmAt; }
  }
}
function defend({ d, center, buildings, homeArmy, villagers }) {
  // Debug: quem perseguiu longe demais volta (defender não é invadir)
  if (noAttack(d)) for (const u of homeArmy) {
    if (Math.hypot(u.x - center.x, u.y - center.y) > DEFENSE_RADIUS * 1.5 && !(u.state === 'move')) moveUnits([u], Math.floor(center.x), Math.floor(center.y));
  }
  // Aldeão que saiu correndo atrás de alguém longe demais volta ao trabalho
  for (const v of villagers) if (v.state === 'attack' && Math.hypot(v.x - center.x, v.y - center.y) > DEFENSE_RADIUS + 4) { v.state = 'idle'; v.target = null; v.path = null; }
  const intruders = G.units.filter(u => u.team === FOE && !u.hid && !UNITS[u.type].boat && (   // barco não invade: quem tem alcance atira nele sozinho
    Math.hypot(u.x - center.x, u.y - center.y) < DEFENSE_RADIUS ||
    buildings.some(b => u.x > b.x - 4 && u.x < b.x + b.size + 4 && u.y > b.y - 4 && u.y < b.y + b.size + 4 && distanceTo(u, b) < 4)) && !(armyPower([u]) < 0.4 && chestNear(ME, u.x, u.y, RELICS.aggro + 1)));   // aldeão ou Explorador ao lado de um baú guardado: não vale a tropa
  // Soldado de casa que foi longe atrás de alguém larga a perseguição e volta: um invasor sozinho arrastava o exército pelo mapa
  const far = u => Math.hypot(u.x - center.x, u.y - center.y) > DEFENSE_RADIUS * 2;
  const chasing = homeArmy.filter(u => u.state === 'attack' && u.target?.kind === 'u' && !u.boardId && far(u));
  if (chasing.length) moveUnits(chasing, ...rallyPoint(center));
  if (!intruders.length) return false;
  AI.alarmAt = G.time;   // viu perigo perto (libera as torres)

  // Invasor fraco (um Explorador, um aldeão) e ninguém para defender: até 3
  // aldeões perto dele largam o trabalho e o enfrentam. Invasor fraco não
  // conta como "sob ataque" (não trava a economia nem a era).
  const weak = armyPower(intruders) <= 0.6;
  if (weak && !homeArmy.length) for (const e of intruders) {
    const busy = villagers.filter(v => v.state === 'attack' && v.target === e).length;
    const near = villagers.filter(v => v.state !== 'attack' && Math.hypot(v.x - e.x, v.y - e.y) < 8)
      .sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y));
    for (const v of near.slice(0, Math.max(0, 3 - busy))) { v.state = 'attack'; v.target = e; v.path = null; v.job = null; }
  }
  for (const u of homeArmy) {
    if (far(u)) continue;   // quem está longe não é chamado de volta para perseguir o invasor
    if (u.state === 'attack' && u.target && !u.target.dead && u.target.team === FOE) continue;
    let best = null, bestD = 1e9;
    for (const e of intruders) {
      const dd = Math.hypot(e.x - u.x, e.y - u.y);
      if (dd < bestD) { bestD = dd; best = e; }
    }
    u.state = 'attack'; u.target = best; u.path = null;
  }
  return !weak;
}

// ---------------------------------------------------------------------
// 2. ECONOMIA: aldeões parados vão coletar o que está mais em falta
// ---------------------------------------------------------------------
const GIVES = { carcass: 'food', tree: 'wood', gold: 'gold', stone: 'stone', berry: 'food', farm: 'food', deepmine: 'gold', deepquarry: 'stone' };

// Pedra que ainda falta juntar para o que ele vai fazer em breve:
// a próxima era, a Capela e a Mina profunda (o resto não usa pedra)
// Procurar lote que não existe custa caro (varre a cidade inteira) e era repetido a cada decisão: travava o jogo
// com a base cheia. Sem lote, só procura de novo depois deste tempo (s).
const LOT_RETRY = 15;
// Guarda o lote 6×6 da Cidadela assim que o Quartel existe (Difícil/Debug): depois de lotar a base não cabe mais
function reserveCitadel(ctx) {
  if (!ctx.d.elite || AI.citadelLot || !ctx.buildings.some(b => b.type === 'barracks')) return;
  if (countOf(ME, 'citadel') || G.time < (AI.citadelRetry || 0)) return;   // já tem a Cidadela: não há lote a guardar
  const c = ctx.center, cx = Math.floor(c.x - 3), cy = Math.floor(c.y - 3);
  for (let r = 5; r <= 20; r++) {
    const ring = [];
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) === r) ring.push([x, y]);
    shuffle(ring);
    for (const [x, y] of ring) if (!placeProblem('citadel', x, y, ME, true) && hasBreathingRoom(x, y, 6)) { AI.citadelLot = [x, y]; return; }
  }
  AI.citadelRetry = G.time + LOT_RETRY;
}
// Monumento (Era V, só quem tem `elite`): guarda o lote 6×6 na Era IV (depois da Cidadela) para a base lotada não impedir. Agressiva faz o da Guerra, as outras o da Abundância.
const overlap6 = (a, b) => a && b && a[0] < b[0] + 6 && b[0] < a[0] + 6 && a[1] < b[1] + 6 && b[1] < a[1] + 6;
function reserveMonument(ctx) {
  if (!ctx.d.elite || AI.monLot || ageOf(ME) < 4 || !AI.citadelLot) return;
  if (countOf(ME, 'mon_abund') || G.time < (AI.monRetry || 0)) return;
  const c = ctx.center, cx = Math.floor(c.x - 3), cy = Math.floor(c.y - 3);
  for (let r = 6; r <= 22; r++) {
    const ring = [];
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) === r) ring.push([x, y]);
    shuffle(ring);
    for (const [x, y] of ring) if (!overlap6([x, y], AI.citadelLot) && !placeProblem('mon_abund', x, y, ME, true) && hasBreathingRoom(x, y, 6)) { AI.monLot = [x, y]; return; }
  }
  AI.monRetry = G.time + LOT_RETRY;
}
const monumentType = () => styleOf(AI).aggressive ? 'mon_guerra' : 'mon_abund';
function monumentWanted(ctx) {
  const { d, buildings } = ctx;
  return !!d.elite && ageOf(ME) >= BUILDINGS.mon_abund.age && buildings.some(b => b.type === 'citadel' && b.progress >= 1) && !buildings.some(b => isMonument(b));
}
// Cidadela: só quem tem `elite` (Difícil e Debug), na Era IV+, depois de Quartel, Campo e Estábulo (vem antes da Era V: o Difícil fica muito tempo juntando ouro para ela)
function citadelWanted(ctx) {
  const { d, buildings } = ctx, has = t => buildings.some(b => b.type === t), done = t => buildings.some(b => b.type === t && b.progress >= 1);
  return !!d.elite && ageOf(ME) >= BUILDINGS.citadel.age && !has('citadel') && has('archery') && done('barracks') && done('stable');
}
// Templo: só quem tem `priests` (Difícil e Debug), na Era IV+, com Capela pronta e depois de começar a Cidadela
function templeWanted({ d, buildings }) {
  return !!d.priests && ageOf(ME) >= BUILDINGS.temple.age && buildings.some(b => b.type === 'chapel' && b.progress >= 1) && buildings.some(b => b.type === 'citadel') && !buildings.some(b => b.type === 'temple');
}
function stoneShort(ctx) {
  const { d, buildings, wantAge } = ctx, a = ageOf(ME), has = t => buildings.some(b => b.type === t);
  let need = 0;
  // a era: só quando ele já quer subir e falta pagar (wantAge); antes disso
  // os aldeões ficam na comida, madeira e ouro que viram exército
  if (wantAge) need += nextAge(ME).cost.stone || 0;
  if (a >= BUILDINGS.chapel.age && d.healers && !has('chapel')) need += BUILDINGS.chapel.cost.stone;
  if (a >= BUILDINGS.deepmine.age && !has('deepmine')) need += BUILDINGS.deepmine.cost.stone;
  if (citadelWanted(ctx)) need += BUILDINGS.citadel.cost.stone;   // Cidadela
  if (templeWanted(ctx)) need += BUILDINGS.temple.cost.stone;   // Templo
  if (monumentWanted(ctx)) need += BUILDINGS.mon_abund.cost.stone;   // Monumento
  const t = towerWanted(ctx);
  if (t) need += BUILDINGS[t.type].cost.stone;
  need += wallStone(ctx, AI, ME);   // muralha e portões
  if (AI.postWant) need += BUILDINGS.outpost.cost.stone;
  if (ctx.d.outposts && postsOf(ctx.buildings, true).length && !cityDone(ME, 'stockade') && ageOf(ME) >= CITY_TECHS.stockade.age) need += CITY_TECHS.stockade.cost.stone;
  return Math.max(0, need - (AI.res.stone || 0));
}

function assignIdleVillagers(ctx) {
  const { villagers, buildings, center } = ctx;
  const idle = villagers.filter(u => u.state === 'idle');
  if (!idle.length) return;

  // Proporção desejada: sem quartel não precisa de ouro
  const hasBarracks = buildings.some(b => b.type === 'barracks');
  const goldHungry = buildings.some(b => b.type === 'stable' || b.type === 'blacksmith') || ctx.wantAge;
  const want = !hasBarracks ? { food: 0.5, wood: 0.5, gold: 0 }
    : goldHungry ? { food: 0.4, wood: 0.3, gold: 0.3 } : { food: 0.4, wood: 0.35, gold: 0.25 };
  // Pedra: só enquanto falta para a próxima era, a Capela ou a Mina profunda
  want.stone = stoneShort(ctx) > 0 ? 0.15 : 0;
  if (want.stone) for (const k of ['food', 'wood', 'gold']) want[k] *= 0.85;
  const count = { food: 0, wood: 0, gold: 0, stone: 0 };
  if (G.fishOn) count.food += G.units.filter(u => u.team === ME && u.type === 'fishboat').length;   // barco de pesca vale por um aldeão na comida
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
  const ai = AI;
  ai.rebalanceTimer -= THINK_INTERVAL;
  if (ai.rebalanceTimer > 0) return;
  ai.rebalanceTimer = 10;
  const hasBarracks = ctx.buildings.some(b => b.type === 'barracks');
  const kinds = hasBarracks ? ['food', 'wood', 'gold'] : ['food', 'wood'];
  if (stoneShort(ctx) > 0) kinds.push('stone');
  else {   // já tem a pedra que vai usar: quem estava na pedra volta para o que falta
    const quarry = ctx.villagers.filter(u => u.state === 'gather' && u.gatherType === 'stone' && u.carry < 5);
    if (quarry.length) {
      const poor = kinds.reduce((a, b) => ai.res[a] < ai.res[b] ? a : b);
      for (const u of quarry) sendToGather(u, poor, ctx);
      return;
    }
  }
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
    if (r.type !== type || !aiSeenTile(r.x, r.y) || !sameLand(pos, r)) continue;   // só o que ele já viu
    const d = Math.hypot(r.x + 0.5 - pos.x, r.y + 0.5 - pos.y);
    if (d < bestD && !walledIn(r) && !shutIn(r, ME)) { bestD = d; best = r; }
  }
  return best;
}
// Cercado (fruta no meio da mata): ninguém encosta nele até cair uma árvore ao lado
const walledIn = r => { for (let y = r.y - 1; y <= r.y + 1; y++) for (let x = r.x - 1; x <= r.x + 1; x++) if ((x !== r.x || y !== r.y) && !isBlocked(x, y, ME)) return false; return true; };

function sendToGather(u, kind, ctx) {
  if (kind === 'food') {
    const berry = nearestResource('berry', ctx.center);
    if (berry && Math.hypot(berry.x - ctx.center.x, berry.y - ctx.center.y) < 12) { startGather(u, berry); return true; }
    const farm = findFreeFarm(ctx.center, u);
    if (farm) { startGather(u, farm); return true; }
    // Fazenda nova (no máximo ~1 para cada 2 aldeões, contando as em obra)
    const farms = ctx.buildings.filter(b => b.type === 'farm').length;
    if (farms < Math.ceil(ctx.villagers.length * 0.45) && canAfford(BUILDINGS.farm.cost, ME) && build('farm', [u], ctx)) {
      ctx.buildings = G.buildings.filter(b => b.team === ME && b.colony == null);
      return true;
    }
    kind = 'wood';   // sem comida por perto: vai cortar madeira
  }
  const want = kind === 'wood' ? 'tree' : kind;   // 'gold' ou 'stone'
  // Ouro/pedra: jazida perto primeiro (rende mais); senão a mina/pedreira profunda (sem fim); senão longe
  if (want !== 'tree' && !nearestResource(want, ctx.center)) {
    const deep = findFreeDeep(ctx.center, u, 99, want === 'gold' ? 'deepmine' : 'deepquarry');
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
    if (b.progress >= 1 || b.wall || b.gate || G.units.some(u => u.state === 'build' && u.target === b)) continue;   // muralha: `walls`
    const helper = closest(villagers.filter(u => u.state !== 'build'), b);
    if (helper) startBuild(helper, b);
  }

  // Conserta prédio danificado depois que o ataque acabou (1 aldeão por prédio)
  let masons = G.units.filter(u => u.team === ME && u.state === 'build' && u.target && (u.target.wall || u.target.gate) && u.target.progress >= 1).length;   // muralha: no máximo 2 peças em conserto por vez
  for (const b of buildings) {
    if (b.progress < 1 || b.type === 'farm' || b.hp >= b.maxHp * 0.9 || G.time - (b.lastHit ?? -99) < 10) continue;
    if (G.units.some(u => u.state === 'build' && u.target === b) || ctx.d.repairs === false) continue;
    if (AI.res.wood < 40) break;
    if ((b.wall || b.gate) && ++masons > 2) continue;
    const helper = closest(villagers.filter(u => u.state !== 'build'), b);
    if (helper) startBuild(helper, b);
  }

  const unfinished = type => buildings.some(b => b.type === type && b.progress < 1);
  const count = type => buildings.filter(b => b.type === type).length;

  // Casa quando faltar espaço de população
  if (popCap(ME) - popUsed(ME) <= 2 + (AI.mercRoom || 0) && popCap(ME) < MAX_POP && !unfinished('house') && canAfford(BUILDINGS.house.cost, ME)) {
    build('house', pickBuilders(villagers, 1), ctx);
  }
  // Fazendas: quando as frutas perto da base estão acabando, faz fazendas
  // antes de gastar madeira com outras coisas (comida é o que mais falta)
  const berriesNear = G.resources.filter(r => r.type === 'berry' && Math.hypot(r.x - ctx.center.x, r.y - ctx.center.y) < 12).length;
  if (berriesNear < 3 && count('farm') < Math.ceil(villagers.length * 0.4) && !unfinished('farm')) {
    if (!canAfford(BUILDINGS.farm.cost, ME)) return;   // guarda madeira para a fazenda
    build('farm', pickBuilders(villagers, 1), ctx);
  }
  // Quartel
  if (count('barracks') === 0 && villagers.length >= d.barracksAt && canAfford(BUILDINGS.barracks.cost, ME)) {
    build('barracks', pickBuilders(villagers, 2), ctx);
  }
  // Campo de arqueiros (Era II, depois do Quartel): sem ele a IA não faz arqueiro. Fácil constrói mais tarde.
  if (count('archery') === 0 && count('barracks') >= 1 && !unfinished('barracks') && villagers.length >= d.barracksAt + (d.maxTech ? 1 : 4) && canAfford(BUILDINGS.archery.cost, ME)) {
    build('archery', pickBuilders(villagers, 2), ctx);
  }
  // Seu exército é de arqueiros? Quem reage (Normal/Difícil) corre para o
  // Estábulo, guardando madeira para ele
  const stableOk = ageOf(ME) >= BUILDINGS.stable.age;
  if (d.counter && stableOk && count('barracks') >= 1 && count('stable') === 0 && playerMostly('archer')) {
    if (!canAfford(BUILDINGS.stable.cost, ME)) return;
    build('stable', pickBuilders(villagers, 2), ctx);
  }
  // Estábulo (depois do quartel) e Ferreiro (se a dificuldade pesquisa)
  if (stableOk && count('barracks') >= 1 && count('stable') === 0 && villagers.length >= d.barracksAt + 3 && canAfford(BUILDINGS.stable.cost, ME) && !unfinished('barracks')) {
    build('stable', pickBuilders(villagers, 2), ctx);
  }
  if ((d.maxTech > 0 || (d.siege && ageOf(ME) >= BUILDINGS.siege.age)) && count('stable') >= 1 && count('blacksmith') === 0 && villagers.length >= Math.min(d.barracksAt + 5, d.maxVillagers) && canAfford(BUILDINGS.blacksmith.cost, ME)) {
    build('blacksmith', pickBuilders(villagers, 1), ctx);
  }
  // Depósito perto de mina/floresta distante (senão o vai e vem leva uma eternidade)
  if (!unfinished('store') && canAfford(BUILDINGS.store.cost, ME)) {
    const drops = buildings.filter(b => BUILDINGS[b.type].drop);
    const far = villagers.find(u => u.state === 'gather' && u.target && u.target.kind === 'r' &&
      drops.every(b => distanceTo(u.target, b) > 9));
    if (far) {
      const spot = findBuildSpot('store', { x: far.target.x, y: far.target.y });
      if (spot && Math.hypot(spot[0] - far.target.x, spot[1] - far.target.y) < 7) {
        pay(BUILDINGS.store.cost, ME);
        startBuild(far, createFoundation('store', spot[0], spot[1], ME));
      }
    }
  }
  // Capela (Era III): depois do quartel, com a economia de pé
  if (ageOf(ME) >= BUILDINGS.chapel.age && d.healers && count('chapel') === 0 && count('barracks') >= 1 &&
      villagers.length >= d.barracksAt + 4 && canAfford(BUILDINGS.chapel.cost, ME)) {
    build('chapel', pickBuilders(villagers, 1), ctx);
  }
  // Oficina de cantaria (Era III): só quem já faz defesas de pedra (`towerTech`) e depois da Capela
  if (d.towerTech && d.towers && d.maxTech && ageOf(ME) >= BUILDINGS.masonry.age && count('masonry') === 0 && buildings.some(isTower) &&
      !unfinished('chapel') && !ctx.wantAge && (AI.res.stone || 0) >= BUILDINGS.masonry.cost.stone + 100 && canAfford(BUILDINGS.masonry.cost, ME)) {
    build('masonry', pickBuilders(villagers, 1), ctx);
  }
  // Oficina de cerco (Era III; não atrasa a troca de era)
  if (ageOf(ME) >= BUILDINGS.siege.age && !ctx.wantAge && d.siege && count('siege') === 0 && count('barracks') >= 1 && buildings.some(b => b.type === 'blacksmith' && b.progress >= 1) && canAfford(BUILDINGS.siege.cost, ME)) {
    build('siege', pickBuilders(villagers, 2), ctx);
  }
  reserveCitadel(ctx);
  reserveMonument(ctx);
  // Monumento (Era V, Difícil/Debug): depois da Cidadela, quando dá para pagar tudo
  if (monumentWanted(ctx) && canAfford(BUILDINGS[monumentType()].cost, ME)) build(monumentType(), pickBuilders(villagers, 6), ctx);
  // Cidadela (Era IV, só quem tem `elite`: Difícil e Debug): depois de Quartel, Campo e Estábulo, com ouro de sobra
  if (citadelWanted(ctx) && (AI.res.gold || 0) >= BUILDINGS.citadel.cost.gold + 100 && (AI.res.stone || 0) >= BUILDINGS.citadel.cost.stone && canAfford(BUILDINGS.citadel.cost, ME)) {
    build('citadel', pickBuilders(villagers, 3), ctx);
  }
  if (templeWanted(ctx) && (AI.res.gold || 0) >= BUILDINGS.temple.cost.gold + 100 && canAfford(BUILDINGS.temple.cost, ME)) {
    build('temple', pickBuilders(villagers, 2), ctx);
  }
  // Segundo quartel (só no Difícil)
  if (count('barracks') === 1 && villagers.length >= d.secondBarracksAt && canAfford(BUILDINGS.barracks.cost, ME) && !unfinished('barracks')) {
    build('barracks', pickBuilders(villagers, 2), ctx);
  }
}

// ---------------------------------------------------------------------
// 3b. ECONOMIA DA ERA II: pesquisas (Carrinho, Machado, Mineração, Arado),
// Mina nas jazidas que ele usa e Mercado (vende o que sobra por ouro).
// Fácil: só o Arado e sem Mercado.
// ---------------------------------------------------------------------
const ECO_TECHS = ['wheelbarrow', 'plow', 'axe', 'mining'];
// Pacote B: Normal faz as da Era III; Difícil também as da Era IV em diante.
// Evolução de tropa (TROOPS): só com `TROOP_MIN` ou mais daquela tropa viva
const B_TECHS = ['arrowslits', 'bowsaw', 'shaft', 'drill', 'horseshoe', 'herbs', 'longspear', 'veteran', 'rotation'], B_LATE = ['millstone', 'windmill', 'pitsaw', 'hydrosaw', 'galleries', 'richvein', 'cart', 'longbow', 'halberd', 'barding', 'heavysword', 'heavycrossbow', 'counterweight', 'mortar'];
const TROOP_MIN = 3, TROOP_OF = Object.fromEntries(Object.entries(TROOPS).flatMap(([type, t]) => t.techs.map(k => [k, type])));
const ELITE_TECHS = ['elitearmor', 'eliteblades'];   // Cidadela: só quem treina elites (`elite`)
function economy(ctx) {
  const { d, villagers, buildings, center } = ctx, ai = AI;
  if (ageOf(ME) < 2 || !villagers.length) return;
  const easy = !d.maxTech, R = ai.res;
  const done = t => buildings.some(b => b.type === t && b.progress >= 1);
  const unfinished = t => buildings.some(b => b.type === t && b.progress < 1);
  // Guardando para a próxima era: só gasta o que sobra acima do custo dela
  const reserve = ctx.wantAge ? 250 : 60;
  const spare = cost => Object.entries(cost).every(([k, v]) => R[k] >= v + reserve);

  // Pesquisas (uma de cada vez)
  const mon = d.elite && buildings.find(b => isMonument(b) && b.progress >= 1);   // melhorias do Monumento, em ordem
  // Melhorias da Torre/Balista: só com `towerTech` e 2 ou mais do tipo
  const ups = !easy && d.towerTech && d.towers && d.maxTech ? Object.entries(TOWER_UP).filter(([ty]) => buildings.filter(b => b.type === ty && b.progress >= 1).length >= 2).flatMap(([, t]) => t.techs) : [];
  const tusk = d.elephants ? TROOPS.warelephant.techs : [];   // evolução do elefante: basta ter 2
  // Templo: Devoção se já viu Sacerdote seu; depois Fervor
  const faith = d.priests ? [...(ai.sawPriest ? ['devotion', 'devotion2'] : []), 'fervor'] : [];
  // Posto avançado: onde já se coleta longe (`outpostWanted`); feito, a Estacada vem na frente
  const post = outpostWanted(ctx, ME);
  ai.postWant = !!post;
  if (post && !ctx.wantAge && canAfford(BUILDINGS.outpost.cost, ME) && build('outpost', post.builders, ctx, post.at)) {
    ai.postWant = false;
    ctx.buildings = G.buildings.filter(b => b.team === ME && b.colony == null);
  }
  const list = easy ? ['plow'] : [...(postsOf(buildings, true).length ? ['stockade'] : []), ...ECO_TECHS, ...tusk, ...faith, ...B_TECHS, ...CIV_TECHS, ...(d.maxTech >= 3 ? [...B_LATE, ...CIV_LATE] : []), ...(d.elite ? ELITE_TECHS : []), ...(mon ? [1, 2, 3].map(i => mon.type + '_' + i) : []), ...ups,
    ...(d.mercs && ctx.army.some(u => u.band) ? ['veteran1', 'contract', ...(d.elite ? ['veteran2'] : [])] : [])];
  for (const t of list) {
    if (cityDone(ME, t) || cityBusy(ME, t) || !civHas(t, ME) || !techUseful(ctx, ME, t)) continue;
    const info = CITY_TECHS[t];
    if (TROOP_OF[t] && ctx.army.filter(u => u.type === TROOP_OF[t]).length < (tusk.includes(t) ? 2 : TROOP_MIN)) continue;
    if (ageOf(ME) < info.age || !spare(info.cost) || (info.needs && !cityDone(ME, info.needs)) || needsTechText(ME, info)) continue;
    const where = buildings.find(b => b.progress >= 1 && cityAt(b, t) && !b.cityResearch && !b.advancing && !(b.queue && b.queue.length && DEF[b.type].base && villagers.length < d.maxVillagers));
    if (where && startCity(where, t)) break;
  }
  // Caça (Normal e Difícil): 1 (Normal) ou 2 (Difícil) caçadores quando há presa pacífica à vista perto da Base; sem presa, voltam ao trabalho
  if (!easy && G.fauna && G.faunaOn && G.faunaOn !== 'off') {
    const prey = G.fauna.some(a => isEasyPrey(a) && teamSees(ME, a.x, a.y) && Math.hypot(a.x - center.x, a.y - center.y) < 34 && sameLand(center, a)) || G.resources.some(r => r.type === 'carcass' && Math.hypot(r.x - center.x, r.y - center.y) < 34 && sameLand(center, r));
    const hunters = villagers.filter(u => u.hunter), wantH = prey && villagers.length >= 8 ? (d.maxTech >= 3 ? 2 : 1) : 0;
    if (hunters.length > wantH) hunters.slice(wantH).forEach(u => { u.hunter = false; });
    else if (hunters.length < wantH) { const u = villagers.find(v => !v.hunter && !v.builder && (v.state === 'idle' || v.gatherType === 'berry')); if (u) u.hunter = true; }
  }
  // Depósito na base para pesquisar (se ainda não tem nenhum)
  if (!easy && !buildings.some(b => b.type === 'store') && spare(BUILDINGS.store.cost)) build('store', pickBuilders(villagers, 1), ctx);

  // Moinho (Normal e Difícil): perto das Fazendas que já tem; depois as Fazendas novas vão coladas nele (`millSpot`)
  if (!easy && !buildings.some(b => b.type === 'mill') && ageOf(ME) >= 2 && buildings.filter(b => b.type === 'farm').length >= 3 && spare(BUILDINGS.mill.cost)) {
    const spot = millBestSpot(ctx);
    if (spot) {
      pay(BUILDINGS.mill.cost, ME);
      const b = createFoundation('mill', spot[0], spot[1], ME);
      pickBuilders(villagers, 1).forEach(u => startBuild(u, b));
    }
  }

  // Serraria (Normal e Difícil): em cima de 4 árvores em quadrado, a mais perto da base (só o que ele já viu)
  if (!easy && ageOf(ME) >= 2 && villagers.length >= 8 && !buildings.some(b => b.type === 'sawmill') && spare(BUILDINGS.sawmill.cost)) {
    const spot = sawBestSpot(center);
    if (spot) {
      pay(BUILDINGS.sawmill.cost, ME);
      const b = createFoundation('sawmill', spot[0], spot[1], ME);
      pickBuilders(villagers, 1).forEach(u => startBuild(u, b));
    }
  }

  // Mina: na jazida de ouro ou de pedra que mais aldeões dele estão usando
  if (!unfinished('mine') && spare(BUILDINGS.mine.cost)) {
    const use = new Map();
    for (const u of villagers) if (u.state === 'gather' && u.target && u.target.kind === 'r' && (u.target.type === 'gold' || u.target.type === 'stone') && !mineAt(u.target)) use.set(u.target, (use.get(u.target) || 0) + 1);
    const best = [...use.entries()].sort((a, b) => b[1] - a[1])[0];
    if (best && best[0].amount > 150 && canPlace('mine', best[0].x, best[0].y, ME)) {   // mesmas regras do jogador (distância da Base etc.)
      const r = best[0], u = villagers.find(v => v.target === r);
      pay(BUILDINGS.mine.cost, ME);
      startBuild(u, createFoundation('mine', r.x, r.y, ME));
    }
  }

  // Mina profunda (Era IV): quando o ouro do mapa perto da Base está acabando
  if (ageOf(ME) >= BUILDINGS.deepmine.age && !unfinished('deepmine') && buildings.filter(b => b.type === 'deepmine').length < BUILDINGS.deepmine.max && spare(BUILDINGS.deepmine.cost)) {
    let left = 0;
    for (const r of G.resources) if (r.type === 'gold' && aiSeenTile(r.x, r.y) && Math.hypot(r.x - center.x, r.y - center.y) < RESOURCE_RADIUS && !shutIn(r, ME)) left += r.amount;
    if (left < 1200) build('deepmine', pickBuilders(villagers, 2), ctx);
  }
  // Pedreira profunda (Era IV): só uma, quando falta pedra e a do mapa perto está acabando
  if (ageOf(ME) >= BUILDINGS.deepquarry.age && !buildings.some(b => b.type === 'deepquarry') && stoneShort(ctx) > 0 && spare(BUILDINGS.deepquarry.cost)) {
    let left = 0;
    for (const r of G.resources) if (r.type === 'stone' && aiSeenTile(r.x, r.y) && Math.hypot(r.x - center.x, r.y - center.y) < RESOURCE_RADIUS) left += r.amount;
    if (left < 400) build('deepquarry', pickBuilders(villagers, 2), ctx);
  }

  // Mercado: Normal/Difícil, com a economia já de pé
  if (!easy && !buildings.some(b => b.type === 'market') && villagers.length >= d.barracksAt + 5 && spare(BUILDINGS.market.cost))
    build('market', pickBuilders(villagers, 1), ctx);
  if (done('market')) {
    // vende o que sobra quando falta ouro; compra comida se faltar muito e ouro sobrar
    const rich = R.food > R.wood ? 'food' : 'wood';
    // Ilhas: o ouro da ilha acaba e a IA não vai buscar nas outras, então vende mais cedo o que está sobrando muito
    if ((R.gold < 150 && R[rich] > 600 || overseas() && R.gold < 900 && R[rich] > 1800) && marketPrice(ME, rich).sell >= 40) marketTrade(ME, rich, 'sell');
    else if (R.food < 80 && R.gold > 500 && marketPrice(ME, 'food').buy <= 140) marketTrade(ME, 'food', 'buy');
    else if (stoneShort(ctx) > 0 && R.gold > 400 && marketPrice(ME, 'stone').buy <= 140) marketTrade(ME, 'stone', 'buy');
  }
}

// Onde a IA lembra de ter visto cada animal domesticável dos tipos `takes`, perto da Base dela e longe da sua
function tameSpots(center, takes) {
  const ai = AI, seen = ai.herd ||= {}, foe = ai.intel.base, spots = [];   // id → último lugar em que viu
  const wants = a => tameOf(a) && !tameOf(a).noAi && takes.includes(tameOf(a).unit);
  for (const a of G.fauna) if (wants(a) && !a.hid && teamSees(ME, a.x, a.y)) seen[a.id] = { x: a.x, y: a.y };
  for (const [id, p] of Object.entries(seen)) {
    const a = G.fauna.find(o => o.id === +id);
    if (!a || (teamSees(ME, p.x, p.y) && !teamSees(ME, a.x, a.y))) { delete seen[id]; continue; }   // morreu, foi domesticado ou saiu de lá
    if (wants(a) && Math.hypot(p.x - center.x, p.y - center.y) < TAME_RADIUS && sameLand(center, p) && !(foe && Math.hypot(p.x - foe.x, p.y - foe.y) < 20)) spots.push({ a, p });
  }
  return spots;
}

// 3b''. APRISCO (Normal e Difícil, Era II): 1 Aprisco quando sabe de um rebanho; domestica FLOCK_AI e a cria enche o resto
const FLOCK_AI = 3;
function shepherd(ctx, underAttack) {
  const { d, villagers, buildings, center } = ctx, ai = AI;
  if (!d.elephants || ageOf(ME) < BUILDINGS.fold.age || !penOn('fold')) return;
  const takes = BUILDINGS.fold.pen.takes, spots = tameSpots(center, takes), fold = buildings.find(b => b.type === 'fold');
  const loose = G.units.filter(u => u.team === ME && !u.dead && takes.includes(u.type)), taming = villagers.filter(u => u.state === 'tame' && takes.includes(tameOf(u.target)?.unit)).length;
  if (!fold) {
    if (!underAttack && (spots.length || loose.length) && villagers.length >= d.barracksAt + 2 && buildings.some(b => b.type === 'barracks') && (ai.res.wood || 0) >= BUILDINGS.fold.cost.wood + 60) build('fold', pickBuilders(villagers, 2), ctx);
    return;
  }
  if (fold.progress >= 1 && penCount(fold) < penCap(fold)) for (const u of loose) if (u.state === 'idle') startEnter(u, fold);
  if (underAttack || fold.progress < 1 || taming >= 2 || penCount(fold) + loose.length + taming >= FLOCK_AI || G.time < (ai.flockRest || 0)) return;
  const calm = p => !G.units.some(u => scares(u) && Math.hypot(u.x - p.x, u.y - p.y) < TAMING.scare.troop + 3 && (u.team === ME || teamSees(ME, u.x, u.y)));
  const next = spots.filter(({ a, p }) => !tamedBy(a) && !angry(a) && (ai.res.food || 0) >= 2 * tameOf(a).food + 30 && calm(p)).sort((s, t) => Math.hypot(s.p.x - center.x, s.p.y - center.y) - Math.hypot(t.p.x - center.x, t.p.y - center.y))[0];
  const free = next && villagers.filter(u => u.state === 'idle' || u.state === 'gather');
  if (free && free.length) { startTame(closest(free, next.p), next.a, next.p); ai.flockRest = G.time + 15; }
}

// ---------------------------------------------------------------------
// 3b'. DOMESTICAR (Normal e Difícil, Era III): elefante e camelo (Carro de bois ela não usa: `noAi`). Lembra onde viu (só o que enxergou), faz o Cercado,
// manda aldeões domesticar e leva os domesticados para dentro. `d.elephants` = quantos quer ter de cada espécie, contando tudo.
// ---------------------------------------------------------------------
function elephants(ctx, underAttack) {
  const { d, villagers, buildings, center } = ctx, ai = AI;
  if (!d.elephants || !civHas('corral', ME) || ageOf(ME) < BUILDINGS.corral.age || !tamingOn()) return;
  const takes = BUILDINGS.corral.pen.takes, spots = tameSpots(center, takes);
  const own = G.units.filter(u => u.team === ME && !u.dead), loose = own.filter(u => takes.includes(u.type));
  const pens = buildings.filter(b => b.type === 'corral'), taming = villagers.filter(u => u.state === 'tame').length;
  // Quantos já tem daquela espécie: soltos, em doma, guardados e já em tropa
  const have = a => { const t = tameOf(a).unit;
    return loose.filter(u => u.type === t).length + villagers.filter(u => u.state === 'tame' && u.target?.type === a.type).length + own.filter(u => UNITS[u.type].mount === t).length + pens.reduce((n, b) => n + (b.pen || []).filter(k => k === t).length, 0); };
  if (!pens.length) {
    const cost = BUILDINGS.corral.cost, R = ai.res;
    if (!underAttack && (spots.length || loose.length) && buildings.some(b => b.type === 'stable') && (R.wood || 0) >= cost.wood + (ctx.wantAge ? 250 : 60) && (R.stone || 0) >= cost.stone + (ctx.wantAge ? 300 : 0))
      build('corral', pickBuilders(villagers, 3), ctx);
    return;
  }
  const home = pens.find(b => b.progress >= 1 && penCount(b) < penCap(b));
  if (home) for (const u of loose) if (u.state === 'idle') startEnter(u, home);
  for (const u of villagers) if (u.state === 'tame' && u.tmScares >= 3) { stopTame(u); ai.tameRest = G.time + 60; }   // assustaram demais: tenta outra hora
  if (underAttack || !home || taming >= 2 || villagers.length < d.barracksAt + 4) return;
  // Comida para as 3 rodadas (sem atrasar a era) e nenhuma tropa que ela enxergue perto do elefante; depois de desistir, um descanso
  if (G.time < (ai.tameRest || 0)) return;
  const fed = a => (ai.res.food || 0) >= tameOf(a).food * tameOf(a).rounds + (ctx.wantAge ? 250 : 50);
  const calm = p => !G.units.some(u => scares(u) && Math.hypot(u.x - p.x, u.y - p.y) < TAMING.scare.troop + 3 && (u.team === ME || teamSees(ME, u.x, u.y)));
  const next = spots.filter(({ a, p }) => !tamedBy(a) && !angry(a) && have(a) < d.elephants && fed(a) && calm(p)).sort((s, t) => Math.hypot(s.p.x - center.x, s.p.y - center.y) - Math.hypot(t.p.x - center.x, t.p.y - center.y))[0];
  const free = next && villagers.filter(u => u.state === 'idle' || u.state === 'gather');
  if (free && free.length) { startTame(closest(free, next.p), next.a, next.p); ai.tameRest = G.time + 20; }   // (sem caminho: não insiste a cada segundo)
}

// 3b'''. FERAS (Difícil, Era IV): Casa das Feras quando sabe de uma fera; depois 1 aldeão vai de isca, sem tropa dela por perto.
const BEAST_AI = { rest: 90, scares: 3, water: 180 };
function beasts(ctx, underAttack) {
  const { d, villagers, buildings, center, homeArmy } = ctx, ai = AI, R = ai.res;
  if (!d.elite || !civHas('beasthouse', ME) || ageOf(ME) < BUILDINGS.beasthouse.age || !penOn('beasthouse')) return;
  const den = buildings.find(b => b.type === 'beasthouse'), pens = BUILDINGS.beasthouse.pen.takes;
  // O Egito também doma crocodilo e hipopótamo: não entram na Casa das Feras, ficam de guarda na água
  const takes = civHas('tamecroc', ME) ? [...pens, 'tamecroc', 'tamehippo'] : pens;
  const loose = G.units.filter(u => u.team === ME && !u.dead && pens.includes(u.type));
  if (den && den.progress >= 1 && penCount(den) < penCap(den)) for (const u of loose) if (u.state === 'idle') startEnter(u, den);
  const busy = villagers.filter(u => u.state === 'tame' && isBeast(u.target));
  for (const v of busy) if (underAttack || v.tmScares >= BEAST_AI.scares || v.hp < v.maxHp * 0.5 || G.time > (v.aiTameUntil ?? Infinity)) { stopTame(v); v.aiTameUntil = null; ai.beastRest = G.time + BEAST_AI.rest; }
  const spots = tameSpots(center, takes);
  if (!den) {
    const c = BUILDINGS.beasthouse.cost;
    if (!underAttack && spots.length && homeArmy.length >= 6 && (R.wood || 0) >= c.wood + 100 && (R.stone || 0) >= c.stone + (ctx.wantAge ? 400 : 50)) build('beasthouse', pickBuilders(villagers, 3), ctx);
    return;
  }
  if (underAttack || busy.length || den.progress < 1 || G.time < (ai.beastRest || 0)) return;
  const room = penCount(den) < penCap(den), swims = a => !!ANIMALS[a.type].swim;
  const calm = p => !G.units.some(u => scares(u) && Math.hypot(u.x - p.x, u.y - p.y) < TAMING.scare.troop + 3 && (u.team === ME || teamSees(ME, u.x, u.y)));
  const next = spots.filter(({ a, p }) => isBeast(a) && !noTame(a.type, ME) && (swims(a) || room) && !tamedBy(a) && beastCount(ME, a.type) < beastMax(a.type) && (R.food || 0) >= tameOf(a).food * tameOf(a).rounds + (ctx.wantAge ? 250 : 50) && (R.gold || 0) >= (tameOf(a).gold || 0) * tameOf(a).rounds && calm(p)).sort((s, t) => Math.hypot(s.p.x - center.x, s.p.y - center.y) - Math.hypot(t.p.x - center.x, t.p.y - center.y))[0];
  const free = next && villagers.filter(u => u.state === 'idle' || u.state === 'gather');
  if (!free || !free.length) return;
  const tamer = closest(free, next.p);
  startTame(tamer, next.a, next.p);
  tamer.aiTameUntil = swims(next.a) ? G.time + BEAST_AI.water : null;   // o bicho pode não chegar perto da margem: não espera para sempre
  ai.beastRest = G.time + 20;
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
function build(type, builders, ctx, at = ctx.center) {
  if (!civHas(type, ME) || !builders.length || !canAfford(BUILDINGS[type].cost, ME)) return false;
  if (BUILDINGS[type].age && ageOf(ME) < BUILDINGS[type].age) return false;   // ainda não tem a era
  const own = type === 'citadel' ? AI.citadelLot : DEF[type].group === 'monument' ? AI.monLot : null;
  const lot = own && canPlace(type, own[0], own[1], ME) ? own : null;
  const spot = lot || (type === 'farm' && millSpot()) || findBuildSpot(type, at);
  if (!spot) return false;
  pay(BUILDINGS[type].cost, ME);
  const b = createFoundation(type, spot[0], spot[1], ME);
  builders.forEach(u => startBuild(u, b));
  return true;
}

// Mercenários: com ouro sobrando (acima do que a próxima era pede) faz a Taverna e contrata o grupo da maior era; prefere o de 10
function mercenaries(ctx) {
  const { d, buildings, villagers } = ctx, age = Math.min(5, ageOf(ME));
  if (age < 2 || !civHas('tavern', ME)) return;
  const gold = AI.res.gold || 0, keep = 150 + (ctx.wantAge ? nextAge(ME)?.cost.gold || 0 : 0), era = bandEra(age, ME);
  const tav = buildings.find(b => b.type === 'tavern');
  if (!tav) {
    // com muralha em obra, a Taverna espera ela fechar (ou a Era IV): antes disso tomava o lugar de casa e fazenda e deixava buraco
    if (age < 4 && AI.wall && AI.wall.ring && AI.wall.ring.some(([x, y]) => inBounds(x, y) && !G.blocked[tileIndex(x, y)])) return;
    if (villagers.length >= 10 && gold >= keep + MERC.price[era][5] && AI.res.wood >= BUILDINGS.tavern.cost.wood + 100) build('tavern', pickBuilders(villagers, 1), ctx);
    return;
  }
  if (tav.progress < 1) return;
  if (gold >= keep + MERC.price[era][5] && bandCount(ME) < bandLimit()) AI.mercRoom = 5;
  // o de 10 só é recusado por vaga: aí leva o de 5, que é o que ela reserva (mercRoom); na espera da Taverna, aguarda o de 10
  const n = gold >= keep + MERC.price[era][10] && popCap(ME) - popUsed(ME) >= 10 ? 10 : 5;
  if (gold >= keep + MERC.price[era][n]) hire(tav, era, n);
}

// Moinho: lugares onde uma Fazenda (2x2) encosta nele, também na diagonal; os alinhados primeiro (encaixam 8)
const touchOffsets = [-2, 0, 2, -1, 1].flatMap(dx => [-2, 0, 2, -1, 1].map(dy => [dx, dy])).filter(([dx, dy]) => Math.max(Math.abs(dx), Math.abs(dy)) === 2);
function millSpot() {
  for (const m of G.buildings) {
    if (m.type !== 'mill' || m.team !== ME || m.dead) continue;
    for (const [dx, dy] of touchOffsets) if (canPlace('farm', m.x + dx, m.y + dy, ME)) return [m.x + dx, m.y + dy];
  }
  return null;
}
// Onde pôr a Serraria: o quadrado 2x2 de árvores (já vistas) mais perto da base, sem outra serraria
function sawBestSpot(center) {
  let best = null, bestD = RESOURCE_RADIUS;
  for (const r of G.resources) {
    if (r.type !== 'tree' || r.sawId) continue;
    const d = Math.hypot(r.x - center.x, r.y - center.y);
    if (d < bestD && aiSeenTile(r.x, r.y) && sameLand(center, r) && canPlace('sawmill', r.x, r.y, ME)) { best = [r.x, r.y]; bestD = d; }
  }
  return best;
}
// Onde pôr o Moinho: o lote livre perto da base que encosta em mais Fazendas dele (no mínimo 2)
function millBestSpot(ctx) {
  const farms = ctx.buildings.filter(b => b.type === 'farm' && !b.dead);
  let best = null, bestN = 1;
  const seen = new Set();
  for (const f of farms) for (const [dx, dy] of touchOffsets) {
    const x = f.x + dx, y = f.y + dy, k = x + ',' + y;
    if (seen.has(k)) continue;
    seen.add(k);
    const n = farms.filter(o => o.x <= x + 2 && x <= o.x + 2 && o.y <= y + 2 && y <= o.y + 2).length;
    if (n > bestN && canPlace('mill', x, y, ME)) { best = [x, y]; bestN = n; }
  }
  return best;
}

// Procura um lugar livre perto da fortaleza, em anéis cada vez maiores.
// Deixa 1 casa de folga entre construções para não fechar caminhos.
function findBuildSpot(type, center) {
  const key = `${type}:${Math.round(center.x / 8)},${Math.round(center.y / 8)}`;
  if (G.time < (AI.noLot?.[key] || 0)) return null;   // há pouco não havia lote aqui (LOT_RETRY)
  const s = BUILDINGS[type].size;
  // lotes 6×6 guardados para a Cidadela e para o Monumento: os outros prédios não entram neles (no mapa 48 não sobra lugar depois)
  const lots = [type !== 'citadel' && AI.citadelLot, DEF[type].group !== 'monument' && AI.monLot].filter(Boolean);
  const inReserve = (x, y) => lots.some(rs => x < rs[0] + 6 && rs[0] < x + s && y < rs[1] + 6 && rs[1] < y + s);
  // de onde testar se o lote é alcançável a pé: um aldeão que chega à Base. Um só preso num canto fazia TODO lote parecer
  // inalcançável, e a IA parava de construir de vez (nem Casa saía).
  const home = baseOf(ME);
  let reach = null;
  for (const u of G.units) {
    if (u.team !== ME || u.type !== 'villager' || u.colony != null) continue;
    const from = reachFrom(u.x, u.y, ME);
    reach ||= from;
    if (!home || from(home)) { reach = from; break; }
  }
  const cx = Math.floor(center.x - s / 2), cy = Math.floor(center.y - s / 2);
  // 1ª tentativa: com folga em volta; se a base lotou, aceita sem folga
  for (const roomy of [true, false]) for (let r = 2; r <= 18; r++) {
    const ring = [];
    for (let y = cy - r; y <= cy + r; y++)
      for (let x = cx - r; x <= cx + r; x++)
        if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) === r) ring.push([x, y]);
    shuffle(ring);
    // Lote inalcançável (fechado por prédios ou água) deixava a obra parada. A checagem mais cara (canPlace) fica por último.
    for (const [x, y] of ring) if (vacant(x, y, s) && !inReserve(x, y) && (!reach || reach({ x, y, size: s })) && (!roomy || hasBreathingRoom(x, y, s)) && canPlace(type, x, y, ME)) return [x, y];
  }
  (AI.noLot ||= {})[key] = G.time + LOT_RETRY;
  return null;
}

// Descarte rápido: casa ocupada, água ou fora do mapa (canPlace recusaria do mesmo jeito, bem mais devagar)
function vacant(x, y, s) {
  if (!inBounds(x, y) || !inBounds(x + s - 1, y + s - 1)) return false;
  for (let j = y; j < y + s; j++) for (let i = x; i < x + s; i++) if (G.blocked[tileIndex(i, j)]) return false;
  return true;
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
// 3c. DEFESAS: Torre perto da Base e das
// minas/depósitos onde os aldeões dele trabalham, depois de ver perigo
// (AI_TOWER.alarm s) ou a partir da Era III; Balista perto da Base na Era IV.
// Quantas: `towers`/`ballista` da dificuldade (no Debug IAs, AI_STYLES). Uma obra por vez.
// ---------------------------------------------------------------------
const isTower = b => b.type === 'tower' || b.type === 'stonetower';
function towerWanted({ d, villagers, buildings, center, wantAge }) {
  if (!d.towers || ageOf(ME) < BUILDINGS.tower.age || !villagers.length) return null;
  if (buildings.some(b => isTower(b) && b.progress < 1) || G.time - (AI.towerAt ?? -999) < AI_TOWER.gap) return null;
  const alarmed = G.time - (AI.alarmAt ?? -999) < AI_TOWER.alarm;
  if (!alarmed && (ageOf(ME) < 3 || wantAge)) return null;
  const guarded = p => buildings.some(b => isTower(b) && Math.hypot(b.x + 0.5 - p.x, b.y + 0.5 - p.y) < AI_TOWER.near);
  if (d.ballista && civHas('stonetower', ME) && ageOf(ME) >= BUILDINGS.stonetower.age && buildings.filter(b => b.type === 'stonetower').length < d.ballista)
    return { type: 'stonetower', at: center };
  if (buildings.filter(b => b.type === 'tower').length >= d.towers) return null;
  const work = buildings.filter(b => b.progress >= 1 && ['mine', 'store', 'deepmine', 'deepquarry'].includes(b.type))
    .map(b => ({ x: b.x + b.size / 2, y: b.y + b.size / 2 }))
    .filter(p => villagers.some(v => Math.hypot(v.x - p.x, v.y - p.y) < 8));
  const at = [center, ...work].find(p => !guarded(p));
  return at ? { type: 'tower', at } : null;
}
function defenses(ctx) {
  const want = towerWanted(ctx);
  if (!want || !canAfford(BUILDINGS[want.type].cost, ME)) return;
  if (build(want.type, pickBuilders(ctx.villagers, 1), ctx, want.at)) AI.towerAt = G.time;
}

// Era II: depois do quartel e de alguns aldeões. Mais cedo se você
// estiver de arqueiros (precisa da Era II para o Estábulo/Cavaleiro).
// Devolve true enquanto está juntando recurso para isso.
function advanceAge({ d, camp, villagers, buildings }, underAttack) {
  const a = ageOf(ME);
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
  if (villagers.length + ctx.hiding + queuedVillagers < d.maxVillagers && queuedVillagers < 1 && !(underAttack && villagers.length >= 4)) {
    queueUnit(camp, 'villager');
  }

  // Exército: só depois de ter aldeões suficientes (ou se estiver sendo atacado)
  if (villagers.length + ctx.hiding < d.armyAt && !underAttack) return;
  // Elefante de guerra (Era IV) e Camelo de guerra (Cercado): 1 por domesticado guardado; o limite vem de quantos ela domestica (`elephants`).
  // Vem antes do teto do exército e de juntar para a era: o domesticado já custou trabalho e não pode ficar parado no Cercado
  const pen = buildings.find(b => b.type === 'corral' && b.progress >= 1 && !b.queue.length && penCount(b));
  const den = buildings.find(b => b.type === 'beasthouse' && b.progress >= 1 && !b.queue.length && penCount(b));   // feras de guerra: igual
  const fang = den && BUILDINGS.beasthouse.train.find(t => penFree(den, UNITS[t].mount) > 0);
  if (fang) queueUnit(den, fang);
  const rider = pen && BUILDINGS.corral.train.find(t => ageOf(ME) >= UNITS[t].age && penFree(pen, UNITS[t].mount) > 0);
  if (rider) queueUnit(pen, rider);
  ctx.sawPriest = AI.sawPriest;
  if (!underAttack) trainSupport(ctx, ME);   // apoios e especialistas do lado: antes do teto, são poucos
  if (!ctx.wantAge) trainMachine(ctx, 1);   // a 1ª máquina vem antes do teto: com o exército cheio (Fácil) ela nunca sairia
  // Teto do exército em casa: o próximo ataque + 2, ou um pouco mais que o
  // seu exército. Sem isso ele junta tropas sem limite enquanto espera.
  if (!underAttack && ctx.homeArmy.length >= Math.max(armyCap(d), Math.min(d.maxArmy, Math.ceil(ctx.relicNeed)))) return;
  // Cidadela querida e ainda sem ouro/pedra: segura o treino para o ouro não escoar nas tropas (nunca sob ataque)
  if (!underAttack && citadelWanted(ctx) && ctx.homeArmy.length >= 4 && (AI.res.gold || 0) < BUILDINGS.citadel.cost.gold + 100) return;
  // Monumento querido e ainda sem recursos: segura o treino (com exército já grande, nunca sob ataque)
  if (!underAttack && monumentWanted(ctx) && ctx.homeArmy.length >= 8 && !canAfford(BUILDINGS[monumentType()].cost, ME)) return;
  // Juntando recursos para a próxima era: segura o treino depois de ter `ageGuard` soldados em casa
  if (ctx.wantAge && !underAttack && ctx.homeArmy.length >= d.ageGuard) return;
  // Vai contratar mercenários: deixa vaga para o grupo de 5 (senão a tropa dela enche a população antes)
  if (!underAttack && AI.mercRoom && popCap(ME) - popUsed(ME) <= AI.mercRoom) return;
  const wanted = counterPick(d);
  for (const b of buildings) {
    if (b.progress < 1 || b.queue.length >= 1 || !['barracks', 'archery', 'stable'].includes(b.type)) continue;
    if (!underAttack && AI.mercRoom && popCap(ME) - popUsed(ME) <= AI.mercRoom) break;   // o prédio anterior pode ter enchido a vaga
    const list = BUILDINGS[b.type].train;
    // Dois prédios treinando sempre dobrariam a fatia de atiradores: o Campo espera se já são mais de 45% do exército
    if (b.type === 'archery' && !wanted && army.length >= 6 && army.filter(u => RANGED.includes(u.type)).length > army.length * 0.45) continue;
    // Quer outra unidade que este prédio não faz? Às vezes espera (guarda recurso)
    // (a chance de reagir já foi sorteada em counterPick)
    if (wanted && !list.includes(wanted) && buildings.some(o => o !== b && o.progress >= 1 && BUILDINGS[o.type].train?.includes(wanted))) continue;
    // Quer uma unidade específica (para vencer o seu exército)? Espera juntar
    // recurso para ela em vez de treinar outra coisa.
    if (wanted && list.includes(wanted)) { queueUnit(b, wanted); continue; }
    const type = defaultUnit(b, army, d);
    queueUnit(b, type) || list.some(t => t !== type && t !== 'skirmisher' && queueUnit(b, t));   // Escaramuçador só como resposta a atirador
  }
  trainMachine(ctx, d.siege);
  // Elites (Cidadela): até d.elite de cada tipo, só com exército em casa e ouro de sobra (o limite de 5 vale em queueUnit)
  const hall = buildings.find(b => b.type === 'citadel' && b.progress >= 1);
  if (hall && d.elite && !hall.queue.length && army.length >= 6 && (AI.res.gold || 0) >= 200) {
    const pick = ['champion', 'royalknight', 'royalarcher'].filter(t => civHas(t, ME) && ageOf(ME) >= UNITS[t].age && eliteCount(ME, t) < d.elite);
    if (pick.length) queueUnit(hall, pick[Math.floor(Math.random() * pick.length)]);
  }
  // Monges: 1 para cada 5 tropas, até o limite da dificuldade
  const chapel = buildings.find(b => b.type === 'chapel' && b.progress >= 1);
  const wantHealers = Math.min(d.healers, Math.floor(army.length / 5));
  if (chapel && !chapel.queue.length && ctx.healers.filter(u => u.type === 'healer').length < wantHealers) queueUnit(chapel, 'healer');
  // Sacerdote (Templo, Era IV): com exército para protegê-lo e ouro de sobra
  const temple = d.priests && buildings.find(b => b.type === 'temple' && b.progress >= 1);
  if (temple && !temple.queue.length && army.length >= 6 && (AI.res.gold || 0) >= UNITS.priest.cost.gold + 50 && eliteCount(ME, 'priest') < d.priests) queueUnit(temple, 'priest');
  research(ctx);
}

// Máquinas de cerco, até `max`: só aríete na Era III; depois, 1 em cada 3 é aríete (bombarda na Era V)
function trainMachine({ d, army, buildings }, max) {
  const shop = buildings.find(b => b.type === 'siege' && b.progress >= 1);
  if (!shop || !d.siege || shop.queue.length || army.length < 4 || army.filter(u => UNITS[u.type].siege).length >= max) return;
  const ram = ageOf(ME) < UNITS.catapult.age || Math.random() < 1 / 3;
  queueUnit(shop, ram ? 'ram' : civHas('bombard', ME) && ageOf(ME) >= UNITS.bombard.age && Math.random() < 0.5 ? 'bombard' : 'catapult') || (!ram && queueUnit(shop, 'catapult'));
}

// Triângulo: Lanceiro > Cavaleiro > Arqueiro > Lanceiro. Arqueiro a cavalo
// perde para o Cavaleiro; Lanceiro a cavalo perde para o Lanceiro.
// A cada 20 s sorteia (com chance "counter") se vai treinar o que vence o
// tipo mais comum do seu exército. A decisão vale pelos 20 s inteiros.
const COUNTER = { soldier: 'archer', archer: 'cavalry', cavalry: 'soldier', horsearcher: 'cavalry', lancer: 'soldier', skirmisher: 'soldier' };
const COUNTER_PERIOD = 20;
const RANGED = ['archer', 'ambusher', 'skirmisher', 'crossbow', 'arquebus', 'royalarcher'];
function counterPick(d) {
  const ai = AI;
  if (G.time >= (ai.counterUntil || 0)) {
    ai.counterUntil = G.time + COUNTER_PERIOD;
    ai.reacting = !!d.counter && Math.random() < d.counter;
    ai.darts = Math.random() < 0.5;   // contra atiradores, com Estábulo pronto: metade das vezes Escaramuçador, metade Cavaleiro
  }
  if (!ai.reacting) return null;
  const count = playerEstimate().counts;   // pelo que ele viu
  const [top, n] = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
  if (!n) return null;
  // Muito atirador: sem Estábulo pronto (Era II) a resposta é o Escaramuçador
  if (top === 'archer' && (ai.darts || !G.buildings.some(b => b.team === ME && b.type === 'stable' && b.progress >= 1))) return 'skirmisher';
  return COUNTER[top];
}

// O seu exército (pelo que ele viu) tem pelo menos 3 deste tipo e ele é o mais comum?
function playerMostly(type) {
  const count = playerEstimate().counts;
  return count[type] >= 3 && Object.values(count).every(n => n <= count[type]);
}

// Sem pensar no seu exército: mistura conforme os recursos
function defaultUnit(b, army, d) {
  if (b.type === 'stable') {
    // Fácil fica só no Cavaleiro; os outros misturam a cavalaria nova
    if (!d.maxTech) return 'cavalry';
    const r = Math.random(), a = ageOf(ME);
    if (civHas('lancer', ME) && a >= UNITS.lancer.age && r < 0.3) return 'lancer';
    if (a >= UNITS.horsearcher.age && r < 0.65 && AI.res.wood >= 50) return 'horsearcher';
    if (civHas('runner', ME) && a >= UNITS.runner.age && r > 0.85) return 'runner';
    return 'cavalry';
  }
  const res = AI.res, a = ageOf(ME);
  if (b.type === 'archery') {
    // Era V: parte do Campo vira arcabuzeiro (unidade de elite); Era III+: Besteiro (Fácil fica no Arqueiro)
    if (civHas('arquebus', ME) && a >= UNITS.arquebus.age && res.gold >= 70 && Math.random() < 0.5) return 'arquebus';
    if (civHas('crossbow', ME) && a >= UNITS.crossbow.age && d.maxTech && res.gold >= 25 && Math.random() < 0.45) return 'crossbow';
    return 'archer';
  }
  // Quartel: Maceiro (medieval) e Espadachim na Era III+ (Fácil fica no Lanceiro)
  if (civHas('maceman', ME) && a >= UNITS.maceman.age && d.maxTech && res.gold >= 45 && Math.random() < 0.2) return 'maceman';
  if (a >= UNITS.swordsman.age && d.maxTech && res.gold >= 40 && Math.random() < 0.4) return 'swordsman';
  return 'soldier';
}

// Ferreiro: pesquisa até o nível da dificuldade, sem gastar o ouro todo
function research({ d, buildings }) {
  if (!d.maxTech) return;
  // Alvenaria reforçada (Oficina de cantaria): Normal até o nível I, Difícil até o II; guarda 60 de pedra
  const mason = buildings.find(b => b.type === 'masonry' && b.progress >= 1 && !b.research && !b.cityResearch);
  const mLvl = mason && nextTechLevel(ME, 'masonry');
  if (mLvl && mLvl <= Math.min(d.maxTech, 2)) {
    const cost = TECHS.masonry.levels[mLvl - 1].cost, res = AI.res;
    if (!techAgeLock(ME, 'masonry') && (res.stone || 0) >= cost.stone + 60 && (res.wood || 0) >= cost.wood + 60 && startResearch(mason, 'masonry')) return;
  }
  const smith = buildings.find(b => b.type === 'blacksmith' && b.progress >= 1 && !b.research);
  if (!smith) return;
  for (const tech of ['armor', 'melee', 'ranged']) {
    const lvl = nextTechLevel(ME, tech);
    if (!lvl || lvl > d.maxTech) continue;
    const cost = TECHS[tech].levels[lvl - 1].cost, res = AI.res;
    if ((res.gold || 0) < (cost.gold || 0) + 40 || (res.food || 0) < (cost.food || 0) + 60) continue;
    if (startResearch(smith, tech)) return;
  }
}

// ---------------------------------------------------------------------
// 5. EXÉRCITO: junta na frente da base e decide quando atacar
// ---------------------------------------------------------------------
function rallyPoint(center) {
  // 4 casas na direção do meio do mapa; com baú guardado por perto, gira em volta da Base até sair de perto dele
  const mid = MAP_SIZE / 2, turn = Math.atan2(mid - center.y, mid - center.x);
  const at = a => [Math.floor(center.x + Math.cos(a) * 4), Math.floor(center.y + Math.sin(a) * 4)];
  for (const k of [0, 0.8, -0.8, 1.6, -1.6, 2.4, -2.4, Math.PI]) { const p = at(turn + k); if (inBounds(...p) && !chestNear(ME, ...p, RELICS.leash)) return p; }
  return at(turn);
}

function gatherArmy({ center, homeArmy, healers }) {
  const [rx, ry] = rallyPoint(center);
  const strays = [...homeArmy, ...healers.filter(h => !h.raider)].filter(u => u.state === 'idle' && Math.hypot(u.x - rx, u.y - ry) > 4);
  if (strays.length) moveUnits(strays, rx, ry);
}

function armyCap(d) {
  // maxArmy: teto por dificuldade (no Fácil o inimigo nunca junta um exército enorme).
  // Precisa caber o ataque + quem fica em casa.
  const want = Math.max(AI.nextAttackSize, Math.ceil(playerEstimate().power * d.courage) + 2);
  return Math.min(d.maxArmy, Math.ceil(want / (1 - d.keepFrac)) + 1);
}

// ---------------------------------------------------------------------
// 6. ATAQUE: sem hora marcada. Decide pelo que viu (playerEstimate).
// ---------------------------------------------------------------------
function maybeAttack(ctx) {
  const { d, homeArmy, center } = ctx;
  if (noAttack(d)) return;     // modo Debug: só se defende
  if (ageOf(ME) < 2) return;   // ninguém ataca antes de chegar à Era II
  const ai = AI, intel = ai.intel;
  if (launchPending(ctx)) return;
  if (!intel.base && !G.buildings.some(b => b.team === FOE && (aiKnows(b) || isMonument(b)))) return;   // ainda não achou você
  // Quem está em casa e livre; parte sempre fica defendendo
  const ready = homeArmy.filter(u => (u.state === 'idle' || u.state === 'move') && Math.hypot(u.x - center.x, u.y - center.y) < 16);
  // A reserva de casa sai de quem está à mão (até o teto): contando todo mundo, inclusive quem está longe, sobrava quase ninguém
  const keep = Math.max(1, Math.ceil(Math.min(ready.length, d.maxArmy) * d.keepFrac));
  let avail = ready.length - keep;
  if (ctx.far) avail = Math.min(avail, liftRoom(ME));   // só o que cabe nos Transportes
  if (avail <= 0) return;
  const est = playerEstimate();

  // Incursão: aldeões seus vistos há pouco e sem tropa por perto (não precisa
  // esperar o "respiro": é rápida e pequena)
  if (d.harass && !ctx.far && G.time >= d.firstAttackAt && G.time - ai.lastHarassAt >= d.harassGap && avail >= d.harass) {
    const prey = exposedVillagers();
    if (prey.length) {
      const fast = [...ready].sort((a, b) => UNITS[b.type].spd - UNITS[a.type].spd).filter(u => !UNITS[u.type].siege).slice(0, d.harass);
      ai.lastHarassAt = G.time;
      send(fast, 'harass', ctx, prey[0]);
      return;
    }
  }
  if (G.time < d.firstAttackAt || G.time - ai.lastAttackAt < (ai.rest ?? d.rest)) return;

  // Ataque grande: a força que ele pode mandar vence a sua (com a coragem
  // exigida). Viu seu exército longe da sua base? Aproveita (exige menos).
  let courage = d.courage;
  if (d.opportunist && intel.base && est.staleFor < 20) {
    const far = Object.values(intel.units).some(s => s.t !== 'villager' && !UNITS[s.t].boat && G.time - s.at < 20 && Math.hypot(s.x - intel.base.x, s.y - intel.base.y) > 16);
    if (far) courage *= d.opportunist;
  }
  const pool = [...ready].sort((a, b) => (POWER[b.type] || 0) - (POWER[a.type] || 0)).slice(0, Math.min(avail, d.sendMax));
  // Nunca exige um ataque maior do que ela consegue juntar (antes `nextAttackSize` crescia até `sendMax` e travava os ataques grandes)
  ai.nextAttackSize = Math.min(ai.nextAttackSize, Math.max(d.probeSize, Math.floor(d.maxArmy * (1 - d.keepFrac)) - 2));
  // Exército cheio (Normal e Difícil): ataque total, com as máquinas, sem esperar vencer com folga
  if (!ctx.far && d.maxTech && ready.length >= d.maxArmy * 0.85) {
    const rank = u => UNITS[u.type].siege ? 9 : POWER[u.type] || 0;
    return order([...ready].sort((a, b) => rank(b) - rank(a)).slice(0, ready.length - Math.ceil(d.maxArmy * 0.15)), 'main', ctx);
  }
  const need = Math.max(ctx.far ? Math.min(ai.nextAttackSize, liftRoom(ME), 10) : ai.nextAttackSize, 1);
  // Agressiva: leva única com tudo o que pode mandar (nada de grupos pequenos
  // que morrem aos poucos); sem notícia do seu exército, ataca mesmo assim
  // Ilhas: sem Explorador do outro lado não dá para medir a sua força; vai com o grupo do tamanho que ela já mandaria
  // e, parada há muito tempo, vai com o que tiver (o dobro da sondagem)
  if (d.aggressive || ctx.far) {
    if (ctx.far && avail >= d.probeSize * 2 && G.time - Math.max(ai.lastAttackAt, d.firstAttackAt) > d.restless) return order(pool, 'main', ctx);
    if (pool.length >= need && (armyPower(pool) >= est.power * courage || est.staleFor >= d.probeAfter)) order(pool, 'main', ctx);
    return;
  }
  if (pool.length >= need && armyPower(pool) >= est.power * courage && est.staleFor < d.probeAfter) {
    // Leva só o bastante para vencer com folga (o resto fica para a próxima)
    const group = [];
    for (const u of pool) { group.push(u); if (group.length >= need && armyPower(group) >= est.power * courage * 1.3) break; }
    return order(group, 'main', ctx);
  }
  // Sondagem: não sabe a sua força (faz tempo que não vê seu exército e está
  // sem Explorador para espiar) ou está parado há muito tempo. Grupo pequeno, recua cedo.
  const blind = est.staleFor >= d.probeAfter && !ctx.scouts.length;
  const quiet = G.time - Math.max(ai.lastAttackAt, d.firstAttackAt) > d.restless;
  if ((blind || quiet) && avail >= d.probeSize) order(pool.slice(-d.probeSize), 'probe', ctx);
}

// Com "warn" (Fácil): avisa antes ("tambores de guerra") e sai depois
function order(group, kind, ctx) {
  const ai = AI, d = ctx.d;
  ai.lastAttackAt = G.time;
  ai.rest = Math.round(d.rest * (0.8 + Math.random() * 0.7));   // sem ritmo fixo
  if (!d.warn) return send(group, kind, ctx);
  ai.pending = { kind, at: G.time + d.warn, ids: group.map(u => u.id) };
  toast(said('Tambores de guerra: o inimigo está reunindo tropas para atacar!', (a, b) => `Tambores de guerra: ${a} vai atacar ${b}`), 1, true);
}
function launchPending(ctx) {
  const ai = AI, p = ai.pending;
  if (!p) return false;
  if (G.time < p.at) return true;
  ai.pending = null;
  const group = G.units.filter(u => p.ids.includes(u.id) && !u.dead && !u.raider);
  if (group.length) send(group, p.kind, ctx);
  return true;
}

// Ataque por mar: o grupo embarca (ia-naval.js); vira atacante quando desce do outro lado
function sendBySea(group, kind, ctx) {
  // cabe tudo? as mais fortes primeiro (cerco ocupa 3 lugares)
  const n = startLanding(ME, [...group].sort((a, b) => (POWER[b.type] || 0) - (POWER[a.type] || 0)), kind);
  if (!n) { AI.lastAttackAt = G.time - ctx.d.rest * 0.7; return; }   // não deu para embarcar: tenta de novo logo
}
function landed(units, op, ctx) {
  if (!op) { for (const u of units) { u.raider = true; u.raidKind = 'main'; u.raidId ||= AI.raidSeq; raid(u); } return; }
  const first = !op.raidId;
  op.raidId ||= ++AI.raidSeq;
  for (const u of units) { u.raider = true; u.raidKind = op.kind; u.raidId = op.raidId; u.raidSize = op.size; delete u.raidWatch; raid(u); }
  if (!first) return;
  AI.attacks++;
  if (op.kind === 'main') AI.nextAttackSize = Math.min(ctx.d.sendMax, AI.nextAttackSize + ctx.d.attackGrowth);
  const from = directionFrom(units);
  toast(said(`O inimigo está desembarcando ${op.size} unidades${from ? ' ' + from : ''}!`, (a, b) => `${a} desembarca ${op.size} unidades na ilha de ${b}`), 2, true);
  sfx('alert');
}

function send(group, kind, ctx, spot) {
  if (ctx.far) return sendBySea(group, kind, ctx);
  const ai = AI, raidId = ++ai.raidSeq;
  for (const u of group) {
    u.raider = true; u.raidKind = kind; u.raidId = raidId; u.raidSize = group.length; delete u.raidWatch;
    if (kind === 'harass') { u.raidUntil = G.time + 50; moveUnits([u], Math.floor(spot.x), Math.floor(spot.y)); }
    else raid(u);
  }
  if (kind === 'main') {
    // monges de casa acompanham o ataque grande
    ctx.healers.filter(h => !h.raider && h.state === 'idle').forEach(h => { h.raider = true; h.raidId = raidId; });
    ai.attacks++;
    ai.nextAttackSize = Math.min(ctx.d.sendMax, ai.nextAttackSize + ctx.d.attackGrowth);
  }
  const from = directionFrom(group);
  toast(said(kind === 'harass' ? `Incursão inimiga contra seus aldeões${from ? ' ' + from : ''}!` : `O inimigo está atacando com ${group.length} unidades${from ? ' ' + from : ''}!`,
    (a, b) => kind === 'harass' ? `${a}: incursão contra os aldeões de ${b}` : `${a} ataca ${b} com ${group.length} unidades`), 2, true);
  sfx('alert');
}

// ---------------------------------------------------------------------
// 5. EXPLORAÇÃO: o Explorador procura a sua base pelo que ainda não viu;
// depois volta a espiar de tempos em tempos. Foge de tropa e não luta.
// ---------------------------------------------------------------------
function scouting(ctx) {
  const { d, camp, scouts, center } = ctx, ai = AI, intel = ai.intel;
  // Repõe o Explorador perdido (depois de um tempo)
  if (scouts.length < d.scouts) {
    if (ai.scoutCount > scouts.length) ai.scoutLostAt = G.time;
    const queued = camp.queue.filter(q => (q.type || q) === 'scout').length;
    if (!queued && G.time - ai.scoutLostAt >= d.scoutRebuy && AI.res.food >= UNITS.scout.cost.food + 50) queueUnit(camp, 'scout');
  }
  ai.scoutCount = scouts.length;
  // Aviso: um Explorador dele perto das suas construções, à vista
  if (!G.spectate && G.time - intel.scoutSeenToastAt > 120 && scouts.some(s => tileVisible(s.x, s.y) &&
      G.buildings.some(b => b.team === FOE && Math.hypot(b.x + b.size / 2 - s.x, b.y + b.size / 2 - s.y) < 12))) {
    intel.scoutSeenToastAt = G.time;
    toast('Um Explorador inimigo foi visto perto da sua base', 1);
  }
  scouts.forEach((u, i) => {
    // Foge: tropa sua por perto ou apanhou agora
    const threat = G.units.some(o => o.team === FOE && o.type !== 'villager' && !o.dead && Math.hypot(o.x - u.x, o.y - u.y) < 5);
    // (mordida de bicho não conta: ele é mais rápido e segue; fugir para casa o punha a ir e voltar pela mesma toca)
    if (threat || (G.time - (u.lastHit ?? -99) < 2 && !(u.lastBite >= u.lastHit))) {
      if (!(u.fleeUntil > G.time)) { u.fleeUntil = G.time + 6; u.scoutGoal = null; moveUnits([u], Math.floor(center.x), Math.floor(center.y)); }
      return;
    }
    if (u.fleeUntil > G.time) return;
    if (u.state === 'move') return;
    // Chegou (ou não deu para chegar): marca o destino como visto e escolhe outro
    if (u.scoutGoal) { markSeen(u.scoutGoal); u.scoutGoal = null; u.restUntil = G.time + 4; }
    if (u.restUntil > G.time) return;
    let goal;
    if (!intel.base || i > 0) goal = unexplored(u, center);
    else if (!ctx.far && G.time - (u.spiedAt ?? -999) >= d.rescout) { u.spiedAt = G.time; goal = spySpot(intel.base); }
    else if (Math.random() < 0.3) goal = unexplored(u, center);
    if (!goal) { const [rx, ry] = rallyPoint(center); if (Math.hypot(u.x - rx, u.y - ry) > 3) moveUnits([u], rx, ry); return; }
    u.scoutGoal = goal; u.state = 'idle';
    moveUnits([u], goal[0], goal[1]);
  });
}

// Ponto ainda não visto, mais perto do Explorador, dentro de um anel a partir
// da própria Base (como o Explorar do jogador: sem viés para o lado do inimigo).
// O anel só cresce quando acaba o que ver nele ou com o passar do tempo.
const SCOUT_RING0 = 24, SCOUT_RING_STEP = 12, SCOUT_RING_RATE = 0.2;   // casas; casas por s
function unexplored(u, center) {
  const far = overseas(), here = landAt(u.x, u.y);   // Ilhas: só a própria
  const max = MAP_SIZE * 1.5;   // o anel para no mapa inteiro (sem o teto, passado certo tempo a busca nem começava)
  const ring = Math.min(max, Math.max(u.scRing || SCOUT_RING0, SCOUT_RING0 + G.time * SCOUT_RING_RATE));
  for (let r = ring; r < max + SCOUT_RING_STEP; r += SCOUT_RING_STEP) {
    let best = null, bestS = 1e9;
    for (let y = 3; y < MAP_SIZE; y += 6) for (let x = 3; x < MAP_SIZE; x += 6) {
      if (aiSeenTile(x, y) || Math.hypot(x - center.x, y - center.y) > r || (far && landAt(x, y) !== here)) continue;
      const s = Math.hypot(x - u.x, y - u.y) + Math.random() * 3;
      if (s < bestS) { bestS = s; best = [x, y]; }
    }
    u.scRing = r;
    if (best) return best;
  }
  return null;
}
// Dá uma volta perto da sua base, fora do alcance das torres
function spySpot(base) {
  const a = Math.random() * Math.PI * 2, r = 11;
  const x = Math.max(1, Math.min(MAP_SIZE - 2, Math.floor(base.x + Math.cos(a) * r)));
  const y = Math.max(1, Math.min(MAP_SIZE - 2, Math.floor(base.y + Math.sin(a) * r)));
  return [x, y];
}
// Destino inalcançável não fica atraindo o Explorador para sempre
function markSeen([x, y]) {
  for (let j = y - 2; j <= y + 2; j++) for (let i = x - 2; i <= x + 2; i++) if (inBounds(i, j)) markSeenArea(i, j);
}

// De onde vem a onda, visto na tela (pelo norte/sul/leste/oeste da sua base)
function directionFrom(units) {
  const keep = baseOf(FOE);
  if (!keep || !units.length) return '';
  const cx = units.reduce((a, u) => a + u.x, 0) / units.length, cy = units.reduce((a, u) => a + u.y, 0) / units.length;
  const dx = cx - keep.x - 2, dy = cy - keep.y - 2;
  const sx = dx - dy, sy = (dx + dy) / 2;   // direção na tela isométrica
  if (Math.abs(sx) > Math.abs(sy) * 1.5) return sx > 0 ? 'pelo leste' : 'pelo oeste';
  if (Math.abs(sy) > Math.abs(sx) * 1.5) return sy > 0 ? 'pelo sul' : 'pelo norte';
  return 'pelo ' + (sy > 0 ? (sx > 0 ? 'sudeste' : 'sudoeste') : (sx > 0 ? 'nordeste' : 'noroeste'));
}

// ---------------------------------------------------------------------
// ONDA TRAVADA: atacante que passa RAID_STUCK s sem sair do lugar, sem chegar
// mais perto do jogador e sem bater em nada recebe uma ordem nova; se travar de novo,
// desiste e volta para casa. Sem atacantes, a onda acabou.
// ---------------------------------------------------------------------
function watchRaiders(ctx) {
  const { d, center } = ctx;
  const goHome = u => { u.raider = false; delete u.raidWatch; u.state = 'idle'; u.target = null; u.path = null; moveUnits([u], Math.floor(center.x), Math.floor(center.y)); };
  // Recuo: o grupo perdeu gente e está mais fraco que as suas tropas ali
  const groups = new Map();
  for (const u of G.units) if (u.team === ME && u.raider && !u.dead && u.raidId && isFighter(u)) {
    if (!groups.has(u.raidId)) groups.set(u.raidId, []);
    groups.get(u.raidId).push(u);
  }
  for (const [id, list] of groups) {
    const kind = list[0].raidKind, size = list[0].raidSize || list.length;
    const cx = list.reduce((a, u) => a + u.x, 0) / list.length, cy = list.reduce((a, u) => a + u.y, 0) / list.length;
    const foes = G.units.filter(o => o.team === FOE && !o.dead && isFighter(o) && Math.hypot(o.x - cx, o.y - cy) < 8);
    // Flechas a mais pela gente abrigada ali contam como tropa sua; incursão não insiste com todo mundo escondido
    const arrows = garrisonsOf(FOE).filter(b => distanceTo({ x: cx, y: cy }, b) < 8 && aiSees(b.x + b.size / 2, b.y + b.size / 2)).reduce((s, b) => s + garrisonPower(b), 0);
    const ratio = armyPower(list) / Math.max(0.01, armyPower(foes) + arrows);
    const hidden = kind === 'harass' && arrows > 0 && !G.units.some(o => o.team === FOE && o.type === 'villager' && !o.dead && Math.hypot(o.x - cx, o.y - cy) < 10);
    const limit = kind === 'probe' ? 1 : kind === 'harass' ? 0.8 : d.retreatAt;
    const lost = list.length < size * (kind === 'main' ? 0.75 : 1);
    const late = kind === 'harass' && G.time > (list[0].raidUntil || 0);
    if (((lost && (foes.length || arrows) && ratio < limit) || late || hidden) && !ctx.far) {   // do outro lado do mar não há para onde recuar
      list.forEach(goHome);
      G.units.filter(h => h.team === ME && h.raider && h.raidId === id && !isFighter(h)).forEach(goHome);
    }
  }
  const targets = [...G.buildings.filter(b => b.team === FOE), ...G.units.filter(u => u.team === FOE && !UNITS[u.type].boat)];
  for (const u of G.units) {
    if (u.team !== ME || !u.raider || u.dead) continue;
    let near = 1e9;
    for (const t of targets) near = Math.min(near, distanceTo(u, t));
    const s = u.raidWatch ||= { best: near, at: G.time, tries: 0, x: u.x, y: u.y };
    // Andando não é travado: quem contorna um lago passa muito tempo sem chegar mais perto em linha reta
    const moved = Math.hypot(u.x - s.x, u.y - s.y) > 5;
    if (moved) s.tries = 0;
    if (moved || near < s.best - 1 || G.time - (u.lastStrike ?? -99) < 3) { s.best = Math.min(s.best, near); s.at = G.time; s.x = u.x; s.y = u.y; continue; }
    if (G.time - s.at < RAID_STUCK) continue;
    if (!s.tries++ || (ctx.far && landAt(u.x, u.y) !== landAt(center.x, center.y))) { u.state = 'idle'; u.target = null; u.path = null; raid(u); s.best = near; s.at = G.time; continue; }
    goHome(u);
  }
}
