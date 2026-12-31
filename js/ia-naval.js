// =====================================================================
// IA NO MAR: Doca, pesca e Galés
//   - Fora dos mapas de Mar (lagos e rios grandes) só pesca, com a Doca a até
//     LAKE_REACH casas da Base, e só faz Galé para se defender.
//   - Doca na água grande mais perto da Base (já vista), depois do Quartel.
//   - Barcos de pesca até o teto da dificuldade.
//   - Galés só se a água da Doca dela é a mesma onde ela viu barco ou Doca
//     sua. Num mar isolado, só pesca. O Difícil manda 1 Galé olhar o mar.
//   - Sua Doca está noutro mar perto dela? Faz uma 2ª Doca lá.
//   - Normal defende os barcos e a Doca; o Difícil também caça e ataca.
//   - Navio de fogo (Era III), dentro do teto de navios de guerra: Normal 1, ao
//     ver navio de guerra seu; Difícil até 2, ao ver 2 ou mais juntos.
//   - Bases em ilhas separadas (mapa Ilhas): da Era III em diante faz Transporte,
//     embarca o grupo de ataque, desembarca numa praia longe das suas torres e
//     luta até o fim (não há volta). Ver landing(), chamada por enemy.js.
//   - Era IV, Difícil: com 3 Galés, até 2 navios de cerco contra prédio seu
//     que dê para acertar da água (mesmo que você não tenha navio nenhum).
// Chamado uma vez por decisão da IA (think, em enemy.js). Os tetos ficam em
// DIFFICULTY[nível].naval (config.js).
// =====================================================================
import { civHas } from './civ.js';
import { BUILDINGS, CITY_TECHS, DEF, MAP_SIZE, UNITS } from './config.js';
import { G, aiOf, canAfford, pay, tileIndex, inBounds } from './state.js';
import { distanceTo, findPath, landAt, sameLand } from './pathfinding.js';
import { createFoundation, canPlace, queueUnit, startCity, cityDone, cityBusy, ageOf } from './buildings.js';
import { startBuild } from './units.js';
import { waterBodies, dropAtDock, freeWater } from './pesca.js';
import { isTransport, boardUnits, boarders, landAtPoint, loadOf, capOf, roomOf, shores } from './transporte.js';
import { isShip as anyShip, isSiegeShip, moveShips, attackWithShips, shipsToDock, shotSpots } from './navio.js';
import { aiKnows, aiSees, aiSeenTile } from './intel.js';
import { colonyLift } from './ia-ilhas.js';
import { MAP_TYPES } from './map.js';
import { toast } from './ui.js';

// Até quantas casas da Base ela procura lugar para a Doca nos mapas de Mar, por tamanho do mapa (o mar fica mais longe nos grandes)
const DOCK_REACH = { 48: 45, 96: 80, 192: 140 };
const LAKE_REACH = 18;    // idem, fora dos mapas de Mar (lago longe demais fica no caminho do inimigo)
const DOCK_RETRY = 20;    // s entre buscas que não acharam lugar
const GUARD = 14;         // navio seu a esta distância da Doca ou de um barco dela = invasão
const LOST = 150;         // s sem fazer Galé depois de ver o mar dominado
const isShip = u => anyShip(u) && !isTransport(u);   // navio de guerra
const isFire = u => !!DEF[u.type].burns;
const keepOf = team => G.buildings.find(b => b.team === team && DEF[b.type].base && !b.dead);
// As duas Bases estão em terras separadas pela água?
export const overseas = () => { const a = keepOf(0), b = keepOf(1); return !!a && !!b && !sameLand(a, b); };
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

// Lugar da Doca: o mais perto da Base, na água grande, já visto e aonde dá para ir a pé (water: só nesta água; -1 = qualquer; fora do Mar, só água com cardume)
function dockSpot(center, team, villager, water) {
  const sea = seaMap(), reach = sea ? DOCK_REACH[MAP_SIZE] : LAKE_REACH, w = waterBodies();
  const fish = sea ? null : new Set(G.resources.filter(r => r.type === 'fish').map(r => w.label[tileIndex(r.x, r.y)]));
  if (fish && !fish.size) return null;
  const onlySea = sea && water < 0 && w.list.some(l => l.ok && l.sea);   // há mar: lago perto não serve, espera ver o mar
  const list = [], cx = Math.floor(center.x), cy = Math.floor(center.y);
  for (let y = Math.max(0, cy - reach); y <= Math.min(MAP_SIZE - 3, cy + reach); y++)
    for (let x = Math.max(0, cx - reach); x <= Math.min(MAP_SIZE - 3, cx + reach); x++) {
      const d = Math.hypot(x + 1.5 - center.x, y + 1.5 - center.y);
      if (d > reach || !aiSeenTile(x + 1, y + 1)) continue;
      // encosta em água? (as bordas do lote, sem as quinas)
      let l = -1;
      for (let k = 0; k < 3 && l < 0; k++) for (const [i, j] of [[x - 1, y + k], [x + 3, y + k], [x + k, y - 1], [x + k, y + 3]])
        if (inBounds(i, j) && w.label[tileIndex(i, j)] >= 0 && w.list[w.label[tileIndex(i, j)]].ok) { l = w.label[tileIndex(i, j)]; break; }
      if (l < 0 || (water >= 0 && l !== water) || (fish && !fish.has(l)) || (onlySea && !w.list[l].sea)) continue;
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
  const { d, villagers, buildings, center } = ctx, plan = d.naval && (seaMap() ? d.naval : { ...d.naval, siege: 0, hunt: false, transports: 0 }), ai = aiOf(team), foe = 1 - team;
  if (!plan || !civHas('dock', team) || ageOf(team) < BUILDINGS.dock.age || !villagers.length) return;
  const docks = buildings.filter(b => b.type === 'dock' && !b.dead), done = docks.filter(b => b.progress >= 1);
  // Guardando para a próxima era: só gasta o que sobra
  const spare = (cost, keep = ctx.wantAge ? 200 : 60) => Object.entries(cost).every(([k, v]) => (ai.res[k] || 0) >= v + keep);
  const waters = new Map();   // água → a Doca dela que a IA usa ali
  for (const b of done) { const l = waterOf(b); if (l >= 0 && !waters.has(l)) waters.set(l, b); }
  const foeDocks = G.buildings.filter(b => b.team === foe && b.type === 'dock' && aiKnows(b));

  // 1ª Doca: depois do Quartel. 2ª: no mar onde ela viu a sua Doca, se for outro (só quem faz Galés)
  const other = seaMap() && plan.ships && done.length === 1 && docks.length === 1 && villagers.length >= 14 && foeDocks.map(waterOf).find(l => l >= 0 && !waters.has(l));
  const first = !docks.length && villagers.length >= 8 && buildings.some(b => b.type === 'barracks' && b.progress >= 1);
  if ((first || other >= 0) && spare(BUILDINGS.dock.cost, overseas() ? 0 : undefined) && G.time >= (ai.dockTryAt || 0)) {
    ai.dockTryAt = G.time + DOCK_RETRY;
    const spot = dockSpot(center, team, villagers[0], first ? -1 : other);
    if (spot) {
      pay(BUILDINGS.dock.cost, team);
      const b = createFoundation('dock', spot[0], spot[1], team);
      pickBuilders(villagers, 2).forEach(u => startBuild(u, b));
    }
  }
  const mine = G.units.filter(u => u.team === team && DEF[u.type].boat);
  const all = { boats: mine.filter(u => !isShip(u)), ships: mine.filter(u => isShip(u) && !isSiegeShip(u)), sieges: mine.filter(isSiegeShip), lifts: mine.filter(isTransport) };
  const queued = t => docks.reduce((n, b) => n + b.queue.filter(q => q === t).length, 0);
  all.nBoats = all.boats.length + queued('fishboat'); all.nShips = all.ships.length + queued('galley') + queued('fireship'); all.nFires = all.ships.filter(isFire).length + queued('fireship'); all.nSieges = all.sieges.length + queued('siegeship'); all.nLifts = all.lifts.length + queued('transport');
  for (const [water, dock] of waters) front(plan, team, dock, water, all, foeDocks.filter(b => waterOf(b) === water), spare, peaceful);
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
function front(plan, team, dock, water, all, foeDocks, spare, peaceful) {
  const ai = aiOf(team), foe = 1 - team, sea = (ai.sea ||= {})[water] ||= {};
  const here = u => bodyAt(u.x, u.y) === water;
  const boats = all.boats.filter(here), ships = all.ships.filter(here), sieges = all.sieges.filter(here);
  const seen = G.units.filter(u => u.team === foe && DEF[u.type].boat && aiSees(u.x, u.y) && here(u));
  if (seen.length || foeDocks.length) sea.foeAt = G.time;
  if (seen.filter(isShip).length >= (plan.hunt ? 2 : 1)) sea.fleetAt = G.time;   // frota sua: vale um Navio de fogo
  const shore = plan.siege && ageOf(team) >= UNITS.siegeship.age ? shoreTargets(sea, water, team) : [];
  const contested = (sea.foeAt !== undefined && G.time - sea.foeAt < 300) || shore.length > 0;
  const invaders = seen.filter(u => distanceTo(u, dock) < GUARD || boats.some(b => Math.hypot(b.x - u.x, b.y - u.y) < 9));
  const warships = invaders.filter(isShip).length, threat = warships > 0;
  // Mar perdido: com muito mais navio seu na porta, não gasta madeira em Galé que morre sozinha ao sair (espera LOST s)
  if (warships >= ships.length + 2) sea.lostUntil = G.time + LOST;
  const lost = sea.lostUntil > G.time;

  // Treino: pesca primeiro, depois Galés (sob ameaça, Galés primeiro)
  const far = overseas();
  const wantShips = contested ? plan.ships : (plan.hunt || (far && plan.ships)) && ageOf(team) >= (far ? 2 : 3) && !all.nShips ? 1 : 0;
  const wantLifts = far && !peaceful && ageOf(team) >= UNITS.transport.age && G.units.filter(u => u.team === team && !DEF[u.type].boat && u.type !== 'villager' && u.type !== 'scout' && !DEF[u.type].tamed && !DEF[u.type].drop).length >= 4 ? plan.transports || 0 : 0;
  // Navio de fogo no lugar de uma Galé: só com uma Galé na água (ele não atira de longe) e com ouro na mão
  const fire = civHas('fireship', team) && sea.fleetAt !== undefined && G.time - sea.fleetAt < 300 && all.nFires < (plan.fires || 0) && ageOf(team) >= UNITS.fireship.age && ships.some(s => !isFire(s)) && canAfford(UNITS.fireship.cost, team);
  const kind = fire ? 'fireship' : 'galley';
  if (!dock.queue.length) {
    const needShip = !lost && all.nShips < wantShips, needBoat = !threat && !lost && all.nBoats < plan.boats && G.resources.some(r => r.type === 'fish' && here(r));
    if (shore.length && !threat && !lost && ships.length >= 3 && all.nSieges < plan.siege && spare(UNITS.siegeship.cost)) { if (queueUnit(dock, 'siegeship')) all.nSieges++; }   // com 3 Galés de escolta
    else if (!threat && all.nLifts < wantLifts && canAfford(UNITS.transport.cost, team)) { if (queueUnit(dock, 'transport')) all.nLifts++; }
    else if (needShip && (threat || !needBoat) && (threat ? canAfford(UNITS[kind].cost, team) : spare(UNITS[kind].cost))) { if (queueUnit(dock, kind)) { all.nShips++; if (kind === 'fireship') all.nFires++; } }
    else if (needBoat && spare(UNITS.fishboat.cost) && queueUnit(dock, 'fishboat')) all.nBoats++;
  }
  // Melhorias da Galé: com 2 ou mais navios na água
  if (contested && ships.length >= 2 && !dock.cityResearch) for (const t of plan.hunt ? ['wargalley', 'galleass'] : ['wargalley']) {
    if (cityDone(team, t) || cityBusy(team, t)) continue;
    if (ageOf(team) >= CITY_TECHS[t].age && spare(CITY_TECHS[t].cost)) startCity(dock, t);
    break;
  }

  if (contested && plan.hunt && ships.filter(isFire).length >= 2 && !dock.cityResearch && !cityDone(team, 'heavyfire') && !cityBusy(team, 'heavyfire') && ageOf(team) >= CITY_TECHS.heavyfire.age && spare(CITY_TECHS.heavyfire.cost)) startCity(dock, 'heavyfire');
  if (sieges.length && !dock.cityResearch && !cityDone(team, 'cannonship') && !cityBusy(team, 'cannonship') && ageOf(team) >= CITY_TECHS.cannonship.age && spare(CITY_TECHS.cannonship.cost)) startCity(dock, 'cannonship');

  // Transporte maior: quem joga para valer (Normal só o 2º nível)
  if (all.lifts.length && plan.ships && !dock.cityResearch) for (const t of plan.hunt ? ['transport2', 'transport3'] : ['transport2']) {
    if (cityDone(team, t) || cityBusy(team, t)) continue;
    if (ageOf(team) >= CITY_TECHS[t].age && spare(CITY_TECHS[t].cost)) startCity(dock, t);
    break;
  }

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
  }
  if ((plan.hunt || far) && !peaceful && !contested && idle.length) { patrol(idle[0], water); return; }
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

// ---------- desembarque ----------
const BOARD_WAIT = 45;     // s esperando o grupo subir
const SAFE_SHORE = 9;      // casas das suas torres e da Base que a praia escolhida evita
const freeLifts = team => G.units.filter(u => u.team === team && isTransport(u) && !loadOf(u) && u.hp > u.maxHp * 0.5 && u.id !== colonyLift(team));
// Quantos lugares a IA tem livres agora em Transportes prontos (0 = não dá para atacar)
export function liftRoom(team) {
  const ai = aiOf(team);
  if (ai.landing) return 0;
  return freeLifts(team).reduce((n, t) => n + capOf(t), 0);
}
// Começa: o grupo embarca. Devolve quantos vão (0 = não deu)
export function startLanding(team, group, kind) {
  const ai = aiOf(team), lifts = freeLifts(team);
  const left = [...group], ids = [];
  for (const t of lifts) {
    const part = [];
    let room = capOf(t);
    for (const u of [...left]) if (roomOf(u) <= room) { part.push(u); room -= roomOf(u); left.splice(left.indexOf(u), 1); }
    if (part.length && boardUnits(part, t)) { ids.push(t.id); for (const u of part) u.embark = true; }
  }
  if (!ids.length) return 0;
  ai.landing = { ids, kind, size: group.length - left.length, at: G.time, phase: 'board' };
  return ai.landing.size;
}
// Praia: perto do prédio seu que ela conhece (senão, da sua Base), longe das suas torres, com um pouco de acaso
function beach(t, team) {
  const foe = 1 - team, keep = keepOf(foe), known = G.buildings.filter(b => b.team === foe && !b.wall && !b.gate && aiKnows(b));
  if (!keep) return null;
  const guns = known.filter(b => (DEF[b.type].rng || DEF[b.type].base) && b.progress >= 1), aims = known.length ? known : [keep];
  const d = (b, x, y) => distanceTo({ x: x + 0.5, y: y + 0.5 }, b);
  const list = shores(t, (x, y) => Math.min(...aims.map(b => d(b, x, y))) + guns.filter(b => d(b, x, y) < SAFE_SHORE).length * 12 + Math.random() * 6, landAt(keep.x + 1, keep.y + 1));
  return list[0] || null;
}
// A cada decisão da IA. land(units) = enemy.js transforma quem desceu em atacante. Devolve true enquanto há travessia
export function landing(team, center, land) {
  const ai = aiOf(team), op = ai.landing;
  // Quem já pôs o pé do outro lado ataca na hora
  const home = landAt(center.x, center.y), ashore = G.units.filter(u => u.team === team && u.embark && !u.boardId && landAt(u.x, u.y) !== home && landAt(u.x, u.y) >= 0);
  if (ashore.length) { for (const u of ashore) delete u.embark; land(ashore, op); }
  if (!op) { for (const u of G.units) if (u.team === team && u.embark && !u.boardId) delete u.embark; return false; }
  const lifts = G.units.filter(u => op.ids.includes(u.id));
  if (op.phase === 'board') {
    const waiting = lifts.reduce((n, t) => n + boarders(t).length, 0), aboard = lifts.reduce((n, t) => n + (t.cargo || []).length, 0);
    if (waiting && G.time - op.at < BOARD_WAIT) return true;
    for (const t of lifts) for (const u of boarders(t)) u.boardId = 0;
    for (const u of G.units) if (u.team === team && u.embark) delete u.embark;   // quem não subiu volta para casa
    op.phase = 'sail';
    const spot = aboard >= op.size * 0.6 && lifts.length && beach(lifts[0], team);
    for (const t of lifts) if (loadOf(t)) { if (!spot || !landAtPoint(t, ...spot.shore)) landAtPoint(t, Math.floor(center.x), Math.floor(center.y)); }   // sem gente ou sem praia: desce em casa
    if (spot) {   // escolta: as Galés paradas vão junto
      const escort = G.units.filter(u => u.team === team && isShip(u) && !isSiegeShip(u) && !u.navalRest && u.state === 'idle' && bodyAt(u.x, u.y) === bodyAt(lifts[0].x, lifts[0].y));
      if (escort.length) moveShips(escort, ...spot.water, true);
    }
    return true;
  }
  if (lifts.some(t => loadOf(t) || t.unload)) {
    for (const t of lifts) if (loadOf(t) && t.state === 'idle' && !t.unload) landAtPoint(t, Math.floor(center.x), Math.floor(center.y));
    return true;
  }
  // Vazios: voltam para a Doca
  const dock = G.buildings.find(b => b.team === team && b.type === 'dock' && b.progress >= 1 && !b.dead);
  if (dock && lifts.length) shipsToDock(lifts, dock);
  ai.landing = null;
  return false;
}
