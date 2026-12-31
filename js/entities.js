// =====================================================================
// CRIAR E REMOVER COISAS DO MAPA
// Três tipos de "entidade":
//   kind 'u' = unidade, kind 'b' = construção, kind 'r' = recurso
// =====================================================================
import { egyptian } from './civ.js';
import { DEF, RESOURCES, PLOW_FOOD, TROOPS, ELITE, RUIN_TIME, MODELS, EGYPT_TECH, MEDIEVAL_TECH } from './config.js';
import { G, tileIndex, cityOn, maxHpFor, shipStats, troopStats, everyone } from './state.js';
import { isWall } from './relief.js';
import { redrawMinimapBase, redrawMinimapTiles } from './render/minimap.js';
import { showEndScreen, toast } from './ui.js';
import { sunk } from './transporte.js';
import { isMonument, monumentFell } from './monumento.js';
import { onAnimalDeath } from './fauna.js';
import { releasePen } from './domesticar.js';
import { dropRelic, chapelFell } from './reliquias.js';
import { monkFell } from './escolta.js';
import { release } from './abrigo.js';
import { leaveRam } from './ariete.js';

// Marca (ou desmarca, com value = null) as casas ocupadas por e.
// Construções "walkable" (fazenda) ocupam a casa mas não bloqueiam a passagem.
function markTiles(e, value) {
  for (let y = e.y; y < e.y + e.size; y++)
    for (let x = e.x; x < e.x + e.size; x++) {
      const i = tileIndex(x, y);
      G.blocked[i] = value && (!e.walkable || e.type === 'farm') ? 1 : (G.tile[i] === 1 || isWall(G.rel[i]) ? 1 : 0); // água e paredão continuam bloqueados
      G.objectAt[i] = value;
    }
}

// progress: 0 = fundação recém-colocada, 1 = pronta
export function addBuilding(type, x, y, team, progress) {
  const d = DEF[type];
  const b = {
    id: G.nextId++, kind: 'b', type, team, x, y, size: d.size, walkable: !!d.walkable, gate: !!d.gate, wall: !!d.wall,
    amount: d.food ? d.food + (cityOn(team, 'plow') ? PLOW_FOOD : 0) + (cityOn(team, 'rotation') ? (G.civ?.[team] === 'egypt' ? EGYPT_TECH.flood : PLOW_FOOD) : 0) + (cityOn(team, 'sealedsilo') ? EGYPT_TECH.sealedsilo : 0) : 0,   // só a fazenda usa: comida restante (Arado +100; Rotação +100, no Egito Cheia do Nilo +150)
    maxHp: maxHpFor(team, type), hp: progress ? maxHpFor(team, type) : maxHpFor(team, type) * 0.1, progress,
    queue: [], queueTime: 0, cooldown: 0,
  };
  if (MODELS[type]) { const n = (G.models ||= {})[type] ||= [0, 0]; b.model = n[team]++ % MODELS[type]; }   // modelos em rodízio (só o desenho)
  if (!d.onOre && !d.onTree) markTiles(b, b);
  else if (d.onTree) {   // Serraria: fica em cima de 4 árvores; as casas continuam sendo das árvores
    b.treeIds = [];
    for (let j = y; j < y + d.size; j++) for (let i = x; i < x + d.size; i++) { const r = G.objectAt[tileIndex(i, j)]; if (r && r.kind === 'r' && r.type === 'tree') { b.treeIds.push(r.id); r.sawId = b.id; } }
  }
  else { const r = G.objectAt[tileIndex(x, y)]; if (r && r.kind === 'r') { b.oreId = r.id; b.ore = r.type; r.mineId = b.id; } }   // a mina fica em cima da jazida: a casa continua sendo da jazida
  if (G.stumps) G.stumps = G.stumps.filter(([sx, sy]) => sx < x || sy < y || sx >= x + d.size || sy >= y + d.size);   // obra em cima do toco: ele some
  G.buildings.push(b);
  return b;
}

// Muda uma construção pronta de lugar (conserto de save antigo)
export function moveBuilding(b, x, y) {
  markTiles(b, null);
  b.x = x; b.y = y;
  markTiles(b, b);
}

export function addResource(type, x, y) {
  const r = { id: G.nextId++, kind: 'r', type, x, y, size: 1, amount: RESOURCES[type].amount };
  markTiles(r, r);
  G.resources.push(r);
  return r;
}

// Tropas que evoluem: acerta a vida máxima pelo nível do time (dono). Pesquisa pronta: a vida a mais entra inteira e o dano
// levado continua. keepShare (conversão): mantém a mesma % de vida.
export function fitTroop(u, keepShare) {
  const s = troopStats(u.team, u.type);
  if (!s) return;
  const max = s.hp + horseHp(u.team, u.type);
  if (u.maxHp === max) return;
  u.hp = keepShare ? u.hp * max / u.maxHp : Math.max(1, u.hp + max - u.maxHp);
  u.maxHp = max;
}
// Os níveis são em cadeia: quem tem o de cima tem os de baixo (save de antes da evolução: Arco longo sem Arqueiro veterano)
export function fitTroops(team) {
  for (const { techs } of Object.values(TROOPS)) for (let k = techs.length - 1; k > 0; k--) if (cityOn(team, techs[k])) G.cityTech[team][techs[k - 1]] = true;
  for (const u of everyone()) if (u.team === team) fitTroop(u);
}

// Criação de guerra: vida a mais nos montados do Estábulo
const horseHp = (team, type) => cityOn(team, 'warhorses') && MEDIEVAL_TECH.warhorses.types.includes(type) ? MEDIEVAL_TECH.warhorses.hp : 0;

export function addUnit(type, x, y, team) {
  const d = DEF[type];
  let hp = troopStats(team, type)?.hp ?? d.hp;   // nível da tropa (evolução)
  if (d.ship) hp = shipStats(team, type).hp;   // navio: o nível vem das pesquisas da Doca
  if (d.elite && cityOn(team, 'elitearmor')) hp += Math.round(d.hp * ELITE.hp);   // Couraça de elite
  if (type === 'healer' && cityOn(team, 'wedjat')) hp += EGYPT_TECH.wedjat;
  hp += horseHp(team, type);
  const u = {
    id: G.nextId++, kind: 'u', type, team, x, y, hp, maxHp: hp,
    state: 'idle',      // idle | move | gather | build | attack
    path: null,         // lista de casas a percorrer
    target: null,       // alvo atual (recurso, construção ou inimigo)
    cooldown: 0, face: 1,
    carry: 0, carryType: null,   // o que o aldeão está carregando
    repathTimer: 0, checkTimer: 0, stuckCount: 0,
    thinkTimer: Math.random() * 0.5,
  };
  if (type === 'villager') u.fem = (G.born ||= [0, 0])[team]++ % 2 === 1;   // homem, mulher, homem, mulher… (só o desenho)
  G.units.push(u);
  return u;
}

export function kill(e) {
  e.dead = true;
  if (e.kind === 'u') {
    G.units = G.units.filter(o => o !== e);
    if (e.trip) monkFell(e);
    if (e.relic) dropRelic(e);   // Monge com relíquia: fica no chão
    if (e.type === 'ram') leaveRam(e);   // Aríete: os soldados de dentro saem vivos
    else if (e.cargo) sunk(e);   // Transporte: leva junto quem está a bordo
  } else if (e.kind === 'a') {
    onAnimalDeath(e);   // caça: vira carcaça (fauna.js)
  } else if (e.kind === 'b') {
    G.buildings = G.buildings.filter(o => o !== e);
    const over = DEF[e.type].onOre || DEF[e.type].onTree;   // Mina e Serraria ficam em cima de recurso: as casas não são delas
    if (!over) markTiles(e, null);
    if (e.relics) chapelFell(e);
    if (e.shelter) release(e);   // abrigados saem vivos
    if (e.pen) releasePen(e);   // Cercado: solta os domesticados
    if ((!e.walkable || e.type === 'farm') && !over) (G.freed ||= []).push({ x: e.x, y: e.y, size: e.size });   // bloqueio caiu: refaz caminhos afetados (repathFreed)
    else if (DEF[e.type].onTree) { for (const r of G.resources) if (r.sawId === e.id) delete r.sawId; }
    else { const r = G.resources.find(o => o.id === e.oreId); if (r) delete r.mineId; }
    // pronto: vira ruína por 10 s (só desenho, ver drawRuin); obra: só a poeira
    if (e.progress >= 1 && !e.walkable) G.effects.push({ kind: 'ruin', x: e.x, y: e.y, size: e.size, type: e.type, seed: e.id, flip: !!e.flip, egypt: egyptian(e), model: e.model, era: e.era || (G.age ? G.age[e.team] : 1), t: 0, duration: RUIN_TIME });
    else G.effects.push({ kind: 'dust', x: e.x + e.size / 2, y: e.y + e.size / 2, s: 0.5 + e.size * 0.3, t: 0, duration: 0.8 });
    redrawMinimapBase();
    if (isMonument(e)) monumentFell(e);
    if (e.type === 'keep') showEndScreen(false);
    if (e.type === 'camp') showEndScreen(true);
  }
  G.selection = G.selection.filter(o => o !== e);
}

export function removeResource(r) {
  r.dead = true;
  if (r.type === 'tree') (G.stumps ||= []).push([r.x, r.y]);   // só desenho: o toco fica no chão (não é salvo)
  // jazida acabou: a mina em cima dela vai junto
  const m = r.mineId && G.buildings.find(b => b.id === r.mineId && !b.dead);
  if (m) { if (m.team === 0) toast('Jazida esgotada: a mina fechou'); kill(m); }
  // árvore sob a Serraria: ela fecha quando as 4 acabam
  const sw = r.sawId && G.buildings.find(b => b.id === r.sawId && !b.dead);
  G.resources = G.resources.filter(o => o !== r);
  if (sw && !sw.treeIds.some(id => G.resources.some(o => o.id === id))) { if (sw.team === 0) toast('Árvores acabaram: a serraria fechou'); kill(sw); }
  markTiles(r, null);
  G.selection = G.selection.filter(o => o !== r);
  redrawMinimapTiles(r);
}
