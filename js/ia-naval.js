// =====================================================================
// IA NO MAR (só nos mapas de Mar): Doca, pesca e Galés
//   - Doca na água grande mais perto da Base (já vista), depois do Quartel.
//   - Barcos de pesca até o teto da dificuldade.
//   - Galés só se a água da Doca dela é a mesma onde ela viu barco ou Doca
//     sua. Num mar isolado, só pesca. O Difícil manda 1 Galé olhar o mar.
//   - Sua Doca está noutro mar perto dela? Faz uma 2ª Doca lá.
//   - Normal defende os barcos e a Doca; o Difícil também caça e ataca.
//   - Era IV, Difícil: com 3 Galés, até 2 navios de cerco contra prédio seu
//     que dê para acertar da água (mesmo que você não tenha navio nenhum).
// Chamado uma vez por decisão da IA (think, em enemy.js). Os tetos ficam em
// DIFFICULTY[nível].naval (config.js).
// =====================================================================
import { BUILDINGS, CITY_TECHS, DEF, MAP_SIZE, UNITS } from './config.js';
import { G, aiOf, canAfford, pay, tileIndex, inBounds } from './state.js';
import { distanceTo, findPath } from './pathfinding.js';
import { createFoundation, canPlace, queueUnit, startCity, cityDone, cityBusy, ageOf } from './buildings.js';
import { startBuild } from './units.js';
import { waterBodies, dropAtDock, freeWater } from './pesca.js';
import { isShip, isSiegeShip, moveShips, attackWithShips, shipsToDock, shotSpots } from './navio.js';
import { aiKnows, aiSees, aiSeenTile } from './intel.js';
import { MAP_TYPES } from './map.js';
import { toast } from './ui.js';

const DOCK_REACH = 30;    // até quantas casas da Base ela procura lugar para a Doca
const DOCK_RETRY = 20;    // s entre buscas que não acharam lugar
const GUARD = 14;         // navio seu a esta distância da Doca ou de um barco dela = invasão
const LOST = 150;         // s sem fazer Galé depois de ver o mar dominado
const seaMap = () => !!(G.map && MAP_TYPES[G.map.type] && MAP_TYPES[G.map.type].sea);

// Água (rótulo) em que uma Doca encosta
export function waterOf(b) {
  const w = waterBodies();
  for (let y = b.y - 1; y <= b.y + b.size; y++) for (let x = b.x - 1; x <= b.x + b.size; x++) {
    if (!inBounds(x, y)) continue;
    const l = w.label[tileIndex(x, y)];
    if (l >= 0 && w.list[l].ok) return l;
  }
  return -1;
}
const bodyAt = (x, y) => waterBodies().label[tileIndex(Math.floor(x), Math.floor(y))];

// Lugar da Doca: o mais perto da Base, na água grande, já visto e aonde dá para ir a pé (water: só nesta água; -1 = qualquer)
function dockSpot(center, team, villager, water) {
  const w = waterBodies(), list = [], cx = Math.floor(center.x), cy = Math.floor(center.y);
  for (let y = Math.max(0, cy - DOCK_REACH); y <= Math.min(MAP_SIZE - 3, cy + DOCK_REACH); y++)
    for (let x = Math.max(0, cx - DOCK_REACH); x <= Math.min(MAP_SIZE - 3, cx + DOCK_REACH); x++) {
      const d = Math.hypot(x + 1.5 - center.x, y + 1.5 - center.y);
      if (d > DOCK_REACH || !aiSeenTile(x + 1, y + 1)) continue;
      // encosta em água? (as bordas do lote, sem as quinas)
      let l = -1;
      for (let k = 0; k < 3 && l < 0; k++) for (const [i, j] of [[x - 1, y + k], [x + 3, y + k], [x + k, y - 1], [x + k, y + 3]])
        if (inBounds(i, j) && w.label[tileIndex(i, j)] >= 0 && w.list[w.label[tileIndex(i, j)]].ok) { l = w.label[tileIndex(i, j)]; break; }
      if (l < 0 || (water >= 0 && l !== water)) continue;
      list.push([x, y, d - (w.list[l].sea ? 6 : 0)]);   // mar vale mais que lago
    }
  list.sort((a, b) => a[2] - b[2]);
  let walks = 0;
  for (const [x, y] of list) {
    if (!canPlace('dock', x, y, team)) continue;
    if (findPath(villager.x, villager.y, { x, y, size: 3 }, false, false, team)) return [x, y];
    if (++walks >= 6) return null;
  }
  return null;
}

export function naval(ctx, team, pickBuilders, peaceful) {
  const { d, villagers, buildings, center } = ctx, plan = d.naval, ai = aiOf(team), foe = 1 - team;
  if (!plan || !seaMap() || ageOf(team) < BUILDINGS.dock.age || !villagers.length) return;
  const docks = buildings.filter(b => b.type === 'dock' && !b.dead), done = docks.filter(b => b.progress >= 1);
  // Guardando para a próxima era: só gasta o que sobra
  const spare = cost => Object.entries(cost).every(([k, v]) => (ai.res[k] || 0) >= v + (ctx.wantAge ? 200 : 60));
  const waters = new Map();   // água → a Doca dela que a IA usa ali
  for (const b of done) { const l = waterOf(b); if (l >= 0 && !waters.has(l)) waters.set(l, b); }
  const foeDocks = G.buildings.filter(b => b.team === foe && b.type === 'dock' && aiKnows(b));

  // 1ª Doca: depois do Quartel. 2ª: no mar onde ela viu a sua Doca, se for outro (só quem faz Galés)
  const other = plan.ships && done.length === 1 && docks.length === 1 && villagers.length >= 14 && foeDocks.map(waterOf).find(l => l >= 0 && !waters.has(l));
  const first = !docks.length && villagers.length >= 8 && buildings.some(b => b.type === 'barracks' && b.progress >= 1);
  if ((first || other >= 0) && spare(BUILDINGS.dock.cost) && G.time >= (ai.dockTryAt || 0)) {
    ai.dockTryAt = G.time + DOCK_RETRY;
    const spot = dockSpot(center, team, villagers[0], first ? -1 : other);
    if (spot) {
      pay(BUILDINGS.dock.cost, team);
      const b = createFoundation('dock', spot[0], spot[1], team);
      pickBuilders(villagers, 2).forEach(u => startBuild(u, b));
    }
  }
  const mine = G.units.filter(u => u.team === team && DEF[u.type].boat);
  const all = { boats: mine.filter(u => !isShip(u)), ships: mine.filter(u => isShip(u) && !isSiegeShip(u)), sieges: mine.filter(isSiegeShip) };
  const queued = t => docks.reduce((n, b) => n + b.queue.filter(q => q === t).length, 0);
  all.nBoats = all.boats.length + queued('fishboat'); all.nShips = all.ships.length + queued('galley'); all.nSieges = all.sieges.length + queued('siegeship');
  for (const [water, dock] of waters) front(ctx, team, dock, water, all, foeDocks.filter(b => waterOf(b) === water), spare, peaceful);
}

// Prédios seus que ela conhece e um navio de cerco acerta desta água (refeito a cada 5 s; Doca e torre primeiro)
function shoreTargets(sea, water, team) {
  if (!(sea.shoreAt > G.time)) {
    const i = waterBodies().list[water].tiles[0], N = MAP_SIZE, probe = { type: 'siegeship', team, x: i % N + 0.5, y: Math.floor(i / N) + 0.5 };
    sea.shoreAt = G.time + 5;
    sea.shore = G.buildings.filter(b => b.team !== team && !b.dead && !b.wall && !b.gate && !b.walkable && aiKnows(b) && shotSpots(probe, b)).map(b => b.id);
  }
  return G.buildings.filter(b => !b.dead && sea.shore.includes(b.id));
}
const SHORE_RANK = b => b.type === 'dock' ? 0 : DEF[b.type].rng ? 1 : 2;

// Uma água: treino, defesa e ataque a partir da Doca dela
function front({ d }, team, dock, water, all, foeDocks, spare, peaceful) {
  const plan = d.naval, ai = aiOf(team), foe = 1 - team, sea = (ai.sea ||= {})[water] ||= {};
  const here = u => bodyAt(u.x, u.y) === water;
  const boats = all.boats.filter(here), ships = all.ships.filter(here), sieges = all.sieges.filter(here);
  const seen = G.units.filter(u => u.team === foe && DEF[u.type].boat && aiSees(u.x, u.y) && here(u));
  if (seen.length || foeDocks.length) sea.foeAt = G.time;
  const shore = plan.siege && ageOf(team) >= UNITS.siegeship.age ? shoreTargets(sea, water, team) : [];
  const contested = (sea.foeAt !== undefined && G.time - sea.foeAt < 300) || shore.length > 0;
  const invaders = seen.filter(u => distanceTo(u, dock) < GUARD || boats.some(b => Math.hypot(b.x - u.x, b.y - u.y) < 9));
  const warships = invaders.filter(isShip).length, threat = warships > 0;
  // Mar perdido: com muito mais navio seu na porta, não gasta madeira em Galé que morre sozinha ao sair (espera LOST s)
  if (warships >= ships.length + 2) sea.lostUntil = G.time + LOST;
  const lost = sea.lostUntil > G.time;

  // Treino: pesca primeiro, depois Galés (sob ameaça, Galés primeiro)
  const wantShips = contested ? plan.ships : plan.hunt && ageOf(team) >= 3 && !all.nShips ? 1 : 0;
  if (!dock.queue.length) {
    const needShip = !lost && all.nShips < wantShips, needBoat = !threat && !lost && all.nBoats < plan.boats && G.resources.some(r => r.type === 'fish' && here(r));
    if (shore.length && !threat && !lost && ships.length >= 3 && all.nSieges < plan.siege && spare(UNITS.siegeship.cost)) { if (queueUnit(dock, 'siegeship')) all.nSieges++; }   // com 3 Galés de escolta
    else if (needShip && (threat || !needBoat) && (threat ? canAfford(UNITS.galley.cost, team) : spare(UNITS.galley.cost))) { if (queueUnit(dock, 'galley')) all.nShips++; }
    else if (needBoat && spare(UNITS.fishboat.cost) && queueUnit(dock, 'fishboat')) all.nBoats++;
  }
  // Melhorias da Galé: com 2 ou mais navios na água
  if (contested && ships.length >= 2 && !dock.cityResearch) for (const t of plan.hunt ? ['wargalley', 'galleass'] : ['wargalley']) {
    if (cityDone(team, t) || cityBusy(team, t)) continue;
    if (ageOf(team) >= CITY_TECHS[t].age && spare(CITY_TECHS[t].cost)) startCity(dock, t);
    break;
  }

  if (sieges.length && !dock.cityResearch && !cityDone(team, 'cannonship') && !cityBusy(team, 'cannonship') && ageOf(team) >= CITY_TECHS.cannonship.age && spare(CITY_TECHS.cannonship.cost)) startCity(dock, 'cannonship');

  // Barco de pesca apanhando corre para a Doca
  for (const b of boats) if (G.time - (b.lastHit ?? -99) < 3 && b.bs !== 'back') dropAtDock(b, dock);

  // Navio muito ferido volta para a Doca e só sai consertado
  for (const s of [...ships, ...sieges]) {
    if (s.navalRest && s.hp >= s.maxHp * 0.95) { s.navalRest = false; s.dockTo = null; }
    if (s.hp < s.maxHp * 0.35 && !s.navalRest) { s.navalRest = true; shipsToDock([s], dock); }
  }
  const fit = ships.filter(s => !s.navalRest);
  if (!fit.length) return;
  if (invaders.length) {
    const rank = (a, b, s) => isShip(b) - isShip(a) || Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y);
    for (const s of fit) if (s.state !== 'attack') attackWithShips([s], [...invaders].sort((a, b) => rank(a, b, s))[0]);
    return;
  }
  const idle = fit.filter(s => s.state === 'idle');
  const goal = sieges.length && [...shore].sort((a, b) => SHORE_RANK(a) - SHORE_RANK(b) || distanceTo(sieges[0], a) - distanceTo(sieges[0], b))[0];
  if (plan.hunt && !peaceful) {
    // Cerco parado sai atrás de um prédio seu quando há 3 Galés boas no mar; as Galés paradas vão junto (chegam antes)
    const guns = sieges.filter(s => !s.navalRest && s.state === 'idle');
    if (goal && guns.length && fit.length >= 3 && G.time >= (sea.siegeAt || 0)) {
      sea.siegeAt = G.time + 15;
      attackWithShips(guns, goal);
      if (idle.length) moveShips(idle, Math.floor(goal.x + goal.size / 2), Math.floor(goal.y + goal.size / 2), true);
      return;
    }
    if (contested && idle.length === fit.length && fit.length >= 3 && fit.length >= seen.filter(isShip).length && G.time >= (sea.raidAt || 0)) {
      const prey = goal || seen.find(u => !isShip(u)) || foeDocks[0];
      if (prey) {
        sea.raidAt = G.time + 90;
        moveShips(fit, Math.floor(prey.x + (prey.size || 0) / 2), Math.floor(prey.y + (prey.size || 0) / 2), true);
        if (!G.spectate) toast('Navios inimigos saíram para atacar no mar!', 2);
        return;
      }
    }
    if (!contested && idle.length) { patrol(idle[0], water); return; }
  }
  // Sem o que fazer: junta perto da Doca
  const away = [...idle, ...sieges.filter(s => s.state === 'idle' && !s.navalRest)].filter(s => distanceTo(s, dock) > 7);
  if (away.length && G.time >= (sea.homeAt || 0)) { sea.homeAt = G.time + 30; moveShips(away, dock.x + 1, dock.y + 1, true); }
}

// Uma Galé olha o mar: vai a um ponto desta água que a IA ainda não viu
function patrol(u, water) {
  const tiles = waterBodies().list[water].tiles, N = MAP_SIZE;
  let best = null, bd = 1e9;
  for (let k = 0; k < 40; k++) {
    const i = tiles[Math.floor(Math.random() * tiles.length)], x = i % N, y = (i - x) / N, dd = Math.hypot(x - u.x, y - u.y);
    if (!aiSeenTile(x, y) && freeWater(x, y) && dd < bd) { bd = dd; best = [x, y]; }
  }
  if (best) moveShips([u], best[0], best[1], true);
}
