// =====================================================================
// DESENHO DAS CONSTRUÇÕES
// Cada construção é montada com caixas (box) e telhados (pyramid).
// =====================================================================
import { drawGreek, drawGreekRuin } from './greece-art.js';
import { farmAt, gateSides } from '../porta.js';
import { TEAM_COLORS, TEAM_COLORS_DARK, BUILDINGS, UPGRADE, PLOW_FOOD, MASONRY, TILE_W, TILE_H } from '../config.js';
import { WALL_AXES, WALL_STEP, linksAt, isWallOf, G, cam, tileIndex, inBounds, cityOn } from '../state.js';
import { worldToScreen, mirror } from '../camera.js';
import { ctx, box, pyramid, gable, floor, flag, doorway, ellipse, animated, style, poly, track } from './draw.js';
import { STONE, DARK_STONE, PLASTER, WOOD, SCAFFOLD, WOOD_DARK, CANVAS, THATCH, TILE_ROOF, SLATE_ROOF, STAKE_TIP, LOG, TIMBER, SOCLE, GILT, faces, roof, sidePair } from './palette.js';
import { seedOf } from './materials.js';
import { drawGateArt, drawGateSiteArt, drawWallArt } from './wall-art.js';
import { drawCached } from './cache.js';
import { loneLinks } from './shadows.js';
import { drawResource } from './sprites.js';
import { dockSide } from '../pesca.js';
import { drawPenned } from './units-art.js';
import { drawCastleArt } from './castle-art.js';
import { drawHouseArt, drawStoreArt, drawFarmArt } from './homes-art.js';
import { drawMillArt, drawSawmillArt, drawMineArt } from './works-art.js';
import { drawMarketArt, drawDeepMineArt, drawDeepQuarryArt } from './trade-art.js';
import { drawBarracksArt, drawArcheryArt, drawStableArt } from './army-art.js';
import { drawBeastHouseArt, drawCorralArt, drawFoldArt } from './pens-art.js';
import { drawCitadelArt, drawMonumentArt } from './grand-art.js';
import { drawDamageArt, drawRuinArt, drawSiteArt } from './site-art.js';
import { drawGovernorArt, GOVERNOR_TOP } from './egypt-homes.js';
import { drawEgyptHouseArt, drawEgyptStoreArt } from './egypt-houses.js';
import { drawEgyptFarmArt, drawEgyptMillArt } from './egypt-fields.js';
import { drawEgyptMineArt, drawEgyptMarketArt } from './egypt-trade.js';
import { drawEgyptBarracksArt, drawEgyptArcheryArt } from './egypt-army.js';
import { drawEgyptForgeArt, drawEgyptSanctuaryArt } from './egypt-craft.js';
import { drawEgyptStableArt } from './egypt-stable.js';
import { drawEgyptCorralArt } from './egypt-corral.js';
import { drawEgyptSiegeShopArt } from './egypt-siegeshop.js';
import { drawEgyptTempleArt } from './egypt-temple.js';
import { drawEgyptMonumentArt } from './egypt-monuments.js';
import { drawEgyptFortressArt } from './egypt-fortress.js';
import { drawEgyptBeastHouseArt } from './egypt-beasts.js';
import { drawEgyptTowerArt, drawEgyptWatchArt } from './egypt-towers.js';
import { drawEgyptBastionArt } from './egypt-bastion.js';
import { drawEgyptWallArt, drawEgyptGateArt, drawEgyptGateSiteArt } from './egypt-walls.js';
import { egyptian } from '../civ.js';
import { drawEgyptSawmillArt, drawEgyptFoldArt, drawEgyptOutpostArt, drawEgyptMasonryArt, drawEgyptDeepMineArt, drawEgyptQuarryArt } from './egypt-work.js';
import { drawDockArt, drawOutpostArt } from './shore-art.js';
import { drawTavernArt } from './tavern-art.js';
import { drawEgyptCampArt } from './egypt-camp.js';
import { drawEgyptDockArt } from './egypt-dock.js';
import { drawEgyptLibraryArt } from './egypt-library.js';
import { drawChapelArt, drawLibraryArt, drawTempleArt } from './faith-art.js';
import { drawTowerArt, drawBallistaArt, drawWatchArt } from './tower-art.js';
import { drawBlacksmithArt, drawMasonryArt, drawSiegeArt } from './shop-art.js';
const SHADOW = 'rgba(0,0,0,.2)';   // oclusão sob o lote (a sombra projetada vem do passe de sombras)
const SHINGLE = roof('#6e5034', '#56402a', 'wood');
const BARRACKS_STONE = faces('#c3bba9', 'stone');
const BLUE_SLATE = roof('#5d6876', '#47505c', 'slate');
const BARN = faces('#b06a3c', 'wood');
const BARN_ROOF = roof('#6e4a2c', '#553822', 'thatch');
const SMITH_STONE = faces('#8f8a82', 'stone');
const BRICK = faces('#7a5a48', 'stone');
const ASHLAR = faces('#e2d3b0', 'stone');            // pedra lavrada (Era V)
const BLOCK = faces('#aaa79f', 'stone');              // blocos aparelhados (Era IV)
const CAP = faces('#d6cfba', 'stone');                // talude de reforço (Alvenaria reforçada)
const IRON_TIP = roof('#5d6166', '#45484c', 'slate'), ROPE = faces('#a88a5a', 'wood');
const FARM_RUBBLE = faces('#a39a8a', 'stone'), FARM_ASHLAR = ASHLAR;   // muretas da fazenda

// Cores de face escolhidas à mão (janelas, juntas): par esquerda/direita
sidePair('#2d3a44', '#26323b'); sidePair('#5e4228', '#4f3620');

// Espelho (tecla R ao construir): só o desenho muda. Muralhas, portões e
// fazendas não espelham (já seguem a linha ou são simétricos).
export const mirrored = b => !!b.flip && !b.wall && !b.gate && !b.walkable && b.type !== 'farm';

export function drawBuilding(b) {
  if (mirrored(b) && mirror.ax === null) {
    mirror.ax = worldToScreen(b.x, b.y)[0]; style.flip = true;   // eixo: a vertical que passa pelo canto norte
    try { return drawPlain(b); } finally { mirror.ax = null; style.flip = false; }
  }
  return drawPlain(b);
}

function drawPlain(b) {
  style.seed = (b.wall || b.gate) && b.look !== 'caixas' ? seedOf(wallVariant(b), 6) : b.id != null ? seedOf(b.id) : seedOf(b.x, b.y);
  style.ridge = b.team != null && TEAM_COLORS[b.team];   // cumeeira na cor do time (gable em draw.js)
  try { return drawBody(b); } finally { style.ridge = null; }
}

function drawBody(b) {
  if (b.greek) return drawGreek(b);
  if (b.type === 'farm') return b.look === 'caixas' ? drawFarm(b) : egyptian(b) ? drawEgypt(b) : drawFarmArt(b, eraOf(b), farmState(b));
  if (b.progress < 1 && b.upgradeFrom) return drawUpgrade(b);
  if (b.progress < 1) return drawConstruction(b);
  // Pesquisa "Muralhas de pedra" em andamento: a pedra sobe em toda a madeira
  const rise = UPGRADE[b.type] && G.wallRise && G.wallRise[b.team];
  if (rise > 0) return drawUpgrade({ ...b, upgradeFrom: b.type, type: UPGRADE[b.type], progress: rise });
  const draw = { keep: drawBase, camp: drawBase, house: drawHouse, store: drawStore, barracks: drawBarracks, archery: drawArchery, stable: drawStable, blacksmith: drawBlacksmith, masonry: drawMasonryShop, library: drawLibrary, tavern: drawTavern, tower: drawTower,
    palisade: drawWall, wall: drawWall, gate: drawGate, stonegate: drawGate, chapel: drawChapel, temple: drawTemple,
    stonetower: drawStoneTower, siege: drawSiegeWorkshop, mine: drawMine, market: drawMarket, mill: drawMill, dock: drawDock, watch: drawWatch, outpost: drawOutpost, corral: drawCorral, beasthouse: drawBeastHouse, fold: drawFold, citadel: drawCitadel, mon_abund: drawMonAbund, mon_guerra: drawMonGuerra, mon_saber: drawMonSaber, sawmill: drawSawmill, deepmine: drawDeepMine, deepquarry: drawDeepQuarry, widegate: drawWidePreview, widestonegate: drawWidePreview }[b.type];
  const art = egyptian(b) && !barrier(b) ? drawEgypt : draw;   // muralha e portão trocam o desenho dentro de drawWall/drawGate
  const mlvl = masonryLevel(b);
  if (mlvl && !(b.type === 'citadel' && egyptian(b)) && (b.look === 'caixas' || !(b.wall || b.gate || b.type === 'tower' || b.type === 'stonetower'))) drawPlinth(b, mlvl);
  const lvl = damageLevel(b);
  if (!lvl) return art(b);
  let boxes = track.boxes = [];
  try { art(b); } finally { track.boxes = null; }
  drawDamage(b, lvl, boxes);
}

// Muralha, cerca e portões (inclusive a prévia do portão largo)
const barrier = b => { const d = BUILDINGS[b.type]; return !!(d.wall || d.gate || d.wide); };   // pelo tipo: o ícone não traz b.wall

// Construções com desenho egípcio (lado Egito)
function drawEgypt(b) {
  const team = { c: TEAM_COLORS[b.team], d: TEAM_COLORS_DARK[b.team] }, era = eraOf(b);
  if (b.type === 'house') return drawEgyptHouseArt(b, era, team);
  if (b.type === 'store') return drawEgyptStoreArt(b, era, team);
  if (b.type === 'farm') return drawEgyptFarmArt(b, era, team, farmState(b));
  if (b.type === 'mill') return drawEgyptMillArt(b, era, team, millTier(b.team));
  if (b.type === 'mine') return drawEgyptMineArt(b, era, team);
  if (b.type === 'market') return drawEgyptMarketArt(b, era, team);
  if (b.type === 'barracks') return drawEgyptBarracksArt(b, era, team);
  if (b.type === 'archery') return drawEgyptArcheryArt(b, era, team);
  if (b.type === 'blacksmith') return drawEgyptForgeArt(b, era, team);
  if (b.type === 'chapel') return drawEgyptSanctuaryArt(b, era, team);
  if (b.type === 'stable') return drawEgyptStableArt(b, Math.max(3, era), team);
  if (b.type === 'siege') return drawEgyptSiegeShopArt(b, era, team);
  if (b.type === 'corral') return drawEgyptCorralArt(b, era, team);
  if (b.type === 'library') return drawEgyptLibraryArt(b, era, team);
  if (b.type === 'sawmill') return drawEgyptSawmillArt(b, era, team, sawTier(b));
  if (b.type === 'fold') return drawEgyptFoldArt(b, era, team);
  if (b.type === 'outpost') return drawEgyptOutpostArt(b, era, team, cityOn(b.team, 'stockade'));
  if (b.type === 'masonry') return drawEgyptMasonryArt(b, era, team);
  if (b.type === 'deepmine') return drawEgyptDeepMineArt(b, era, team);
  if (b.type === 'deepquarry') return drawEgyptQuarryArt(b, era, team);
  if (b.type === 'temple') return drawEgyptTempleArt(b, era, team);
  if (b.type === 'beasthouse') return drawEgyptBeastHouseArt(b, Math.max(4, era), team);
  if (b.type === 'tavern') return drawEgyptCampArt(b, Math.max(2, era), team);
  if (BUILDINGS[b.type].group === 'monument') return drawEgyptMonumentArt(b, team);
  if (b.type === 'citadel') return drawEgyptFortressArt(b, Math.max(4, era), team);
  if (b.type === 'tower') return drawEgyptTowerArt(b, era, team, masonryLevel(b), hasSlits(b));
  if (b.type === 'stonetower') return drawEgyptBastionArt(b, era, team, { masonry: masonryLevel(b) });
  if (b.type === 'watch') return drawEgyptWatchArt(b, era, team, { lift: cityOn(b.team, 'lookout') ? 7 : 0, bell: cityOn(b.team, 'bell'), scope: cityOn(b.team, 'spyglass') });
  if (b.type === 'dock') return drawEgyptDockArt(b, Math.max(2, era), dockSide(b), { nets: cityOn(b.team, 'nets'), nursery: cityOn(b.team, 'nursery') }, team);
  return drawGovernorArt(b, era, team, hasSlits(b));
}

const sawTier = b => cityOn(b.team, 'hydrosaw') ? 3 : cityOn(b.team, 'pitsaw') ? 2 : 1;

// Assinatura do desenho: tudo que muda a aparência de uma construção
// pronta. null = não guardar em cache (obra, fazenda, reforço subindo).
export function buildingSig(b) {
  if (b.progress < 1 && !b.upgradeFrom && !b.walkable) return ['obra', b.type, b.team, eraOf(b), siteStep(b), b.wall || b.gate ? wallLinks(b).map(Number).join('') + (b.wg ? b.wax + b.wi : '') : '', +mirrored(b), b.look || '', b.model || 0, +egyptian(b)].join('|');
  if (b.progress < 1 || b.walkable || b.upgradeFrom || b.wallH) return null;
  if (UPGRADE[b.type] && G.wallRise && G.wallRise[b.team] > 0) return null;
  let sig = b.type + '|' + b.team;
  sig += '|' + (b.era || (G.age ? G.age[b.team] : 1));   // todo prédio muda com a era (Etapa 4)
  if ((BUILDINGS[b.type].base || b.type === 'tower' || b.type === 'stonetower') && cityOn(b.team, 'arrowslits')) sig += '|s';   // Seteiras (Base, Torre e Balista)
  if (b.wall || b.gate) sig += '|' + wallLinks(b).map(Number).join('');
  if (b.gate) sig += gateOpen(b) ? 'o' : 'c';
  if (b.relics) sig += '|r' + b.relics.join();   // relíquias nos pedestais
  if (b.wg) sig += '|w' + b.wax + Number(mate(b, -1)) + Number(mate(b, 1));
  if (b.type === 'dock') sig += '|k' + dockSide(b) + (cityOn(b.team, 'nets') ? 'n' : '') + (cityOn(b.team, 'nursery') ? 'v' : '');   // lado da água e redes secando
  if (b.type === 'mill') sig += '|m' + (cityOn(b.team, 'windmill') ? 3 : cityOn(b.team, 'millstone') ? 2 : 1);   // velas por nível
  if (b.type === 'watch') sig += '|v' + (cityOn(b.team, 'spyglass') ? 3 : cityOn(b.team, 'lookout') ? 2 : 1) + (cityOn(b.team, 'bell') ? 'b' : '');   // visão e sino
  if (b.type === 'outpost' && cityOn(b.team, 'stockade')) sig += '|e';   // Estacada: estacas/muro no lugar da cerca baixa
  if (b.type === 'sawmill') sig += '|q' + sawTier(b);   // serra por nível
  if (b.pen) sig += '|n' + (b.pen || []).join();   // guardados à vista no pátio
  if (egyptian(b)) sig += '|eg';
  if (b.model) sig += '|h' + b.model;   // modelo da Casa e do Depósito
  if (b.look) sig += '|l' + b.look;   // desenho guardado (Debug vitrine)
  if (b.ore === 'stone') sig += '|p';   // Mina na pedra
  if (mirrored(b)) sig += '|f';
  const mlvl = masonryLevel(b);
  if (mlvl) sig += '|m' + mlvl;   // Alvenaria reforçada: talude
  const lvl = damageLevel(b);
  if (lvl) sig += '|d' + lvl;   // dano (6B)
  return sig;
}

const TALL = new Set(['house', 'store', 'mill', 'sawmill', 'deepmine', 'deepquarry', 'barracks', 'archery', 'stable', 'blacksmith', 'masonry', 'siege', 'tower', 'stonetower', 'watch', 'chapel', 'library', 'tavern', 'temple', 'outpost', 'fold', 'corral', 'beasthouse']);   // desenho mais alto que a folga comum
// Desenho com cache (o normal no jogo); ícones e prévias usam drawBuilding
export function drawBuildingCached(b) {
  if (b.greek) return drawBuilding(b);   // Debug civilizações: sem cache
  if (b.type === 'farm' && style.cache && b.look !== 'caixas') return drawFarmCached(b);
  if ((b.wall || b.gate) && style.cache && b.look !== 'caixas') return drawWallCached(b);
  const sig = style.cache && buildingSig(b);
  if (!sig) return drawBuilding(b);
  const s = b.size;
  drawCached(b, sig, worldToScreen(b.x, b.y), b.type === 'dock' ? [s * 32 + 64, 76 + s * 25, s * 32 + 64, s * 32 + 64] : [s * 32 + 6, (TALL.has(b.type) ? 92 : 60) + s * 25, s * 32 + 6, s * 32 + 6], () => drawBuilding(b));   // Doca: o píer passa do lote
}

// Fazenda: a imagem guardada é por estado (era, time, pesquisas, degrau da plantação), não por
// prédio: as iguais dividem a mesma, em 3 variações. `b.model`: 0 trigo, 1 cenoura, 2 tomate
// Fazendas prontas do mesmo time nas 12 casas em volta (grade 4x4, linha a linha): encostadas viram uma roça só
function farmsAround(b) {
  let s = '';
  for (let j = -1; j < 3; j++) for (let i = -1; i < 3; i++) {
    const x = b.x + i, y = b.y + j, e = b.progress < 1 || b.look || i >= 0 && i < 2 && j >= 0 && j < 2 || !inBounds(x, y) ? null : G.objectAt[tileIndex(x, y)];
    s += e && e !== b && e.type === 'farm' && e.team === b.team && e.progress >= 1 && !e.dead && !e.look && (!b.ghost || G.fog.mem.has(e.id)) ? 1 : 0;
  }
  return s;
}
// Lados com portão nesta Fazenda (porta.js). Obra, prévia e amostra ficam com o da frente
const doorOf = b => b.progress >= 1 && farmAt(b.x, b.y) === b ? gateSides(b) : 'F';
function farmState(b) {
  const plow = cityOn(b.team, 'plow'), rot = cityOn(b.team, 'rotation'), full = BUILDINGS.farm.food + (plow ? PLOW_FOOD : 0) + (rot ? PLOW_FOOD : 0);
  return { door: doorOf(b), near4: farmsAround(b), plow, rot, grow: Math.min(6, Math.ceil((b.progress < 1 ? b.progress : b.amount / full) * 6)) };
}
// Muralha e portão: as peças iguais dividem a mesma imagem (linhas longas têm centenas); subindo
// para pedra, a imagem muda em 12 degraus. Obra e peça ferida (rachadura própria) ficam à parte.
function drawWallCached(b) {
  const rise = b.upgradeFrom ? b.progress : b.progress >= 1 && UPGRADE[b.type] && G.wallRise && G.wallRise[b.team] || 0;
  let sig = buildingSig(b), draw = b;
  if (rise > 0) {
    const n = Math.ceil(Math.min(1, rise) * 12), from = b.upgradeFrom || b.type;
    draw = { ...b, progress: n / 12, type: b.upgradeFrom ? b.type : UPGRADE[b.type], upgradeFrom: from };
    sig = [from, b.team, eraOf(b), wallLinks(b).map(Number).join(''), b.gate && gateOpen(b) ? 'o' : 'c', b.wg ? b.wax + b.wi + Number(mate(b, -1)) + Number(mate(b, 1)) : '', 'sobe', n, +egyptian(b)].join('|');
  }
  if (!sig) return drawBuilding(b);
  sig += '|r' + rawLinks(b).map(Number).join('') + 'v' + wallVariant(b) + (inStair(b) ? 'e' : '') + (b.wg ? 'i' + b.wi : '');
  const paint = () => rise > 0 ? drawUpgrade(draw) : drawBuilding(b);
  drawCached(damageLevel(b) ? b : sig, sig, worldToScreen(b.x, b.y), [40, 98, 40, 42], paint);
}
function drawFarmCached(b) {
  const f = farmState(b), eg = egyptian(b), sig = ['farm', +eg, b.team, eraOf(b), f.grow, +!!f.plow, +!!f.rot, +(b.progress < 1), (b.id || 0) % 3, b.model || 0, f.near4, f.door].join('|');
  drawCached(sig, sig, worldToScreen(b.x, b.y), [70, eg ? 44 : 14, 70, 72], () => drawBuilding(b));
}

// Obra: a imagem muda em 14 degraus de progresso (entre um e outro, fica em cache)
const siteStep = b => Math.min(13, Math.floor(b.progress * 14));
function drawConstruction(b) {
  const { x, y, size } = b;
  if (b.look !== 'caixas') {
    const progress = (siteStep(b) + 0.5) / 14, era = eraOf(b);
    if (!b.wall && !b.gate) return drawSiteArt({ ...b, progress, egypt: egyptian(b) }, era);
    if (BUILDINGS[b.type].stone) return (b.gate ? drawGate : drawWall)({ ...b, progress: 1, wallH: 3 + (b.gate ? 28 : 20) * progress });
    if (b.wall) return (egyptian(b) ? drawEgyptWallArt : drawWallArt)(b, era, wallLinks(b), rawLinks(b), { stone: false, variant: wallVariant(b), stair: inStair(b), grow: progress });
    return (egyptian(b) ? drawEgyptGateSiteArt : drawGateSiteArt)(b, era, { ax: b.wg ? b.wax : gateAxis(wallLinks(b)), lo: !b.wg || !mate(b, -1), hi: !b.wg || !mate(b, 1), wide: !!b.wg, grow: progress });
  }
  if (size === 1 && (b.wall || b.gate)) {   // peça de muralha em obra: só a base subindo
    floor(x + 0.1, y + 0.1, 0.8, 0.8, 'rgba(120,92,58,.6)');
    box(x + 0.3, y + 0.3, 0.4, 0.4, 3 + 9 * b.progress, SCAFFOLD);
    return;
  }
  floor(x, y, size, size, 'rgba(120,92,58,.75)');
  const h = 4 + b.progress * (size > 2 ? 24 : 16);
  box(x + 0.3, y + 0.3, size - 0.6, size - 0.6, h * b.progress, SCAFFOLD);
  // postes de andaime
  ctx.strokeStyle = '#5b3f22'; ctx.lineWidth = 2 * cam.zoom;
  [[x + 0.25, y + 0.25], [x + size - 0.25, y + 0.25], [x + 0.25, y + size - 0.25], [x + size - 0.25, y + size - 0.25]].forEach(p => {
    const [sx, sy] = worldToScreen(...p);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - (h + 8) * cam.zoom); ctx.stroke();
  });
}


// ---------------------------------------------------------------------
// BASE: o terreno é sempre 4x4; o desenho muda (e cresce) com a era.
//   I Acampamento (tenda) · II Vila (salão de madeira) · III Cidade
//   (prefeitura com torre do sino) · IV Fortaleza · V Castelo
// b.era (ícones) ou a era atual do time.
// ---------------------------------------------------------------------

function drawBase(b) {
  const era = b.era || (G.age ? G.age[b.team] : 1);
  if (b.look !== 'caixas') return drawCastleArt(b, era);
  // Desenho antigo (até a v0.105.0), guardado em Designs antigos do Debug vitrine
  [drawCamp, drawVillage, drawTown, drawCastle, drawGrandCastle][era - 1](b);
}

// Estacas nos cantos do lote (mostram que o 4x4 é da base)
function cornerStakes(x, y, h = 10) {
  for (const [i, j] of [[0.1, 0.1], [3.75, 0.1], [0.1, 3.75], [3.75, 3.75]]) box(x + i, y + j, 0.15, 0.15, h, WOOD);
}

function fire(cx, cy) {
  const z = cam.zoom, t = G.time * 9;
  ellipse(cx, cy, 7 * z, 3 * z, '#4a3524');
  for (let k = 0; k < 3; k++) {
    const h = (8 + Math.sin(t + k * 2) * 3) * z;
    ctx.fillStyle = k === 1 ? '#ffd36a' : '#ff8a2a';
    ctx.beginPath(); ctx.moveTo(cx - 4 * z + k * 4 * z, cy); ctx.lineTo(cx - 2 * z + k * 2 * z, cy - h); ctx.lineTo(cx + 2 * z - k * 0 * z, cy); ctx.fill();
  }
}

// Seteiras (pesquisa da Base, Era III+): fendas escuras nas faces da frente
const SLIT = '#1f1a16';
function slitsL(x0, x1, yf, h, n) { for (let k = 0; k < n; k++) { const c = x0 + (x1 - x0) * (k + 0.5) / n; panelL(c - 0.025, c + 0.025, yf + 0.003, h - 4, h + 4, SLIT); } }
function slitsR(xf, y0, y1, h, n) { for (let k = 0; k < n; k++) { const c = y0 + (y1 - y0) * (k + 0.5) / n; panelR(xf + 0.003, c - 0.025, c + 0.025, h - 4, h + 4, SLIT); } }
const hasSlits = b => cityOn(b.team, 'arrowslits');
// Fendas nas duas faces da frente de um corpo quadrado (x0..x1, y0..y1), da altura h0 a h1
function slitsBoth(x0, y0, x1, y1, h0, h1, n, color = SLIT) {
  for (let k = 0; k < n; k++) {
    const cx = x0 + (x1 - x0) * (k + 0.5) / n, cy = y0 + (y1 - y0) * (k + 0.5) / n;
    panelL(cx - 0.025, cx + 0.025, y1 + 0.003, h0, h1, color);
    panelR(x1 + 0.003, cy - 0.025, cy + 0.025, h0, h1, color);
  }
}

// Era I: tenda de lona no meio de um acampamento. A cor do time fica na
// aba da porta e na bandeirinha (guia das eras), não mais na ponta da tenda.
function drawCamp(b) {
  const { x, y, team } = b;
  cornerStakes(x, y);
  box(x + 0.4, y + 0.5, 1, 0.35, 5, LOG);                                    // lenha empilhada
  box(x + 0.45, y + 0.55, 0.9, 0.3, 4, LOG, 5);
  box(x + 2.9, y + 0.6, 0.4, 0.4, 8, SCAFFOLD);                              // caixotes
  box(x + 3.0, y + 1.1, 0.35, 0.35, 6, SCAFFOLD);
  // tenda: base baixa de lona e "telhado" alto
  box(x + 1.45, y + 1.45, 1.1, 1.1, 5, CANVAS);
  pyramid(x + 1.35, y + 1.35, 1.3, 1.3, 5, 26, CANVAS[1], CANVAS[2]);
  pyramid(x + 1.75, y + 1.75, 0.5, 0.5, 26, 4, '#a08560', '#836b4a');       // amarração de couro no topo
  doorway([x + 1.74, y + 2.55], [x + 2.26, y + 2.55], 12, TEAM_COLORS[team]);   // aba na cor do time
  doorway([x + 1.8, y + 2.551], [x + 2.2, y + 2.551], 10, '#5a4630');
  const [tx, ty] = worldToScreen(x + 2, y + 2);
  flag([tx, ty - 34 * cam.zoom], 10, TEAM_COLORS[team], G.time + b.id);
  const [fx, fy] = worldToScreen(x + 3.1, y + 3.0);
  animated(fire, fx, fy);
}

// Cerca de estacas em volta do lote (lado de trás ou da frente)
function palisade(x, y, front) {
  const step = 0.42;
  for (let t = 0.1; t < 3.85; t += step) {
    if (!front) { box(x + t, y + 0.1, 0.12, 0.12, 12, WOOD); box(x + 0.1, y + t, 0.12, 0.12, 12, WOOD); }
    else {
      if (t < 1.4 || t > 2.6) box(x + t, y + 3.75, 0.12, 0.12, 12, WOOD);   // vão do portão na frente
      box(x + 3.75, y + t, 0.12, 0.12, 12, WOOD);
    }
  }
}

// Era II: salão comprido de tábuas sobre soco, telhado de tabuinhas, cercado
function drawVillage(b) {
  const { x, y, team } = b;
  palisade(x, y, false);
  box(x + 0.5, y + 0.5, 0.8, 0.6, 6, LOG);                                   // lenha
  const X = x + 1, Y = y + 1.1, W = 2, D = 1.8, F = Y + D;
  eraBody(2, X, Y, W, D, 15);
  gable(X - 0.12, Y - 0.12, W + 0.24, D + 0.24, 15, 17, SHINGLE[0], SHINGLE[1], WOOD[1], 'x');
  eraDoor(2, team, X + W / 2, 0.25, F, 11);
  windowL(X + 0.4, F + 0.003, 6, 9.5, 0.14); windowL(X + 1.6, F + 0.003, 6, 9.5, 0.14);
  windowR(X + W + 0.003, Y + 0.6, 6, 9.5); windowR(X + W + 0.003, Y + 1.2, 6, 9.5);
  const [tx, ty] = worldToScreen(x + 2, y + 2);
  flag([tx, ty - 42 * cam.zoom], 14, TEAM_COLORS[team], G.time + b.id);
  palisade(x, y, true);
}

// Era III: praça de pedra, prefeitura de enxaimel com telha e torre do sino
// de pedra (o telhado da torre deixou de ser da cor do time: ela fica na
// moldura da porta e na bandeira).
function drawTown(b) {
  const { x, y, team } = b;
  const stone = b.type === 'camp' ? DARK_STONE : STONE, slits = hasSlits(b);
  floor(x + 0.1, y + 0.1, 3.8, 3.8, 'rgba(170,160,140,.8)');
  cornerStakes(x, y, 8);
  // torre do sino (fundo)
  box(x + 0.5, y + 0.5, 0.9, 0.9, 50, stone);
  doorway([x + 0.7, y + 1.4], [x + 1.2, y + 1.4], 8, '#2a221c');
  panelL(x + 0.8, x + 1.1, y + 1.4 + 0.002, 38, 46, '#2a221c');              // sineira
  if (slits) { slitsL(x + 0.5, x + 1.4, y + 1.4, 30, 2); slitsR(x + 1.4, y + 0.5, y + 1.4, 30, 2); }
  pyramid(x + 0.42, y + 0.42, 1.06, 1.06, 50, 18, TEAM_COLORS[team], TEAM_COLORS_DARK[team]);   // exceção da Base: o telhado principal leva a cor do time
  // prefeitura: soco de pedra, reboco e vigas
  box(x + 1.4, y + 0.6, 2.0, 0.8, 20, PLASTER);
  box(x + 0.6, y + 1.3, 2.8, 2.1, 4, SOCLE);
  box(x + 0.62, y + 1.32, 2.76, 2.06, 16, PLASTER, 4);
  halfTimber(x + 0.62, y + 1.32, 2.76, 2.06, 4, 20);
  pyramid(x + 1.3, y + 0.5, 2.2, 1.0, 20, 12, TILE_ROOF[0], TILE_ROOF[1]);
  pyramid(x + 0.5, y + 1.2, 3.0, 2.3, 20, 16, TILE_ROOF[0], TILE_ROOF[1]);
  eraDoor(3, team, x + 2, 0.3, y + 3.38, 13);
  for (const c of [x + 1.05, x + 2.95]) windowL(c, y + 3.38 + 0.003, 8, 13, 0.16);
  for (const c of [y + 1.8, y + 2.85]) windowR(x + 3.38 + 0.003, c, 8, 13, 0.16);
  if (slits) slitsL(x + 1.4, x + 2.6, y + 3.38, 16.5, 3);
  const [tx, ty] = worldToScreen(x + 0.95, y + 0.95);
  flag([tx, ty - 74 * cam.zoom], 14, TEAM_COLORS[team], G.time + b.id);
}

function tower(x, y, height, stone, team, w = 0.75, roof = SLATE_ROOF[0], roofDark = SLATE_ROOF[1]) {
  box(x, y, w, w, height, stone);
  pyramid(x - 0.05, y - 0.05, w + 0.1, w + 0.1, height, 16 * w / 0.75, roof, roofDark);
}

// Era IV (Fortaleza): pedra e ardósia. A cor do time vai nos estandartes
// pendurados na muralha da frente e no mastro da torre de menagem.
function drawCastle(b) {
  const { x, y, team } = b;
  const stone = b.type === 'camp' ? DARK_STONE : STONE, slits = hasSlits(b);
  const k = 4 / 3, H = 1.05, T = 0.85;   // escala do lote, altura, largura das torres
  const P = v => v * k;
  floor(x, y, 4, 4, SHADOW);
  tower(x + P(0.1), y + P(0.1), 44 * H, stone, team, T);
  box(x + P(0.25), y + P(0.25), P(2.5), P(2.5), 26 * H, stone);
  for (let i = 0; i < 7; i++) {
    box(x + P(0.3) + i * 0.48, y + P(2.55), 0.22, 0.2, 5, stone, 26 * H);
    box(x + P(2.55), y + P(0.3) + i * 0.48, 0.2, 0.22, 5, stone, 26 * H);
  }
  const keepH = 54 * H;
  box(x + P(1), y + P(1), P(1), P(1), keepH, stone);
  pyramid(x + P(0.95), y + P(0.95), P(1.1), P(1.1), keepH, 22, TEAM_COLORS[team], TEAM_COLORS_DARK[team]);   // exceção da Base
  const [cx, cy] = worldToScreen(x + 2, y + 2);
  flag([cx, cy - (keepH + 20) * cam.zoom], 16, TEAM_COLORS[team], G.time);
  doorway([x + P(1.15), y + P(2.75)], [x + P(1.85), y + P(2.75)], 14 * H, '#2a221c');
  const F = y + P(2.75), R = x + P(2.75);
  for (const c of [1.3, 2.7]) { banner(x + c, F + 0.004, 26 * H - 2, 15, team, false); bannerOn(true, R + 0.004, y + c, 26 * H - 2, 15, team, false); }
  if (slits) { slitsL(x + P(0.25), x + P(2.75), F, 16, 6); slitsR(R, y + P(0.25), y + P(2.75), 16, 6); }
  for (const [i, j] of [[0.1, 2.15], [2.15, 0.1], [2.15, 2.15]]) {
    tower(x + P(i), y + P(j), 44 * H, stone, team, T);
    if (slits) { slitsL(x + P(i), x + P(i) + T, y + P(j) + T, 34, 1); slitsR(x + P(i) + T, y + P(j), y + P(j) + T, 34, 1); }
  }
}

// Era V: Castelo de verdade. Fosso com ponte, muralha nos 4 lados,
// torres de canto altas, guarita no portão e torre de menagem de dois
// andares com coroa. Pedra lavrada e ardósia; o dourado fica em frisos, na
// coroa e nas barras dos estandartes. Tudo no mesmo lote 4x4.
const GOLD = ['#f5c623', '#c99a22', '#a8740f'];
function drawGrandCastle(b) {
  const { x, y, team } = b;
  const stone = b.type === 'camp' ? DARK_STONE : ASHLAR, slits = hasSlits(b);
  const W = 30;                                                         // altura da muralha
  floor(x, y, 4, 4, '#2f6f9a');                                         // fosso
  floor(x + 0.22, y + 0.22, 3.56, 3.56, 'rgba(170,160,140,1)');          // pátio de pedra
  floor(x + 1.62, y + 3.72, 0.76, 0.32, WOOD[1]);                        // ponte
  const merlons = (x0, y0, alongX, len, base) => {
    for (let t = 0.1; t < len - 0.1; t += 0.4)
      alongX ? box(x0 + t, y0, 0.2, 0.42, 6, stone, base) : box(x0, y0 + t, 0.42, 0.2, 6, stone, base);
  };
  const bigTower = (i, j, h, w = 0.85) => {
    box(x + i, y + j, w, w, h, stone);
    box(x + i - 0.03, y + j - 0.03, w + 0.06, w + 0.06, 2, GOLD, h - 9);        // friso dourado
    box(x + i - 0.06, y + j - 0.06, w + 0.12, w + 0.12, 6, stone, h);           // plataforma
    pyramid(x + i - 0.02, y + j - 0.02, w + 0.04, w + 0.04, h + 6, 24, SLATE_ROOF[0], SLATE_ROOF[1]);
    finial(x + i + w / 2, y + j + w / 2, h + 30);
    if (slits) { slitsL(x + i, x + i + w, y + j + w, h - 22, 2); slitsR(x + i + w, y + j, y + j + w, h - 22, 2); }
  };
  // fundo: torre de trás e as duas muralhas de trás
  bigTower(0.2, 0.2, 62);
  box(x + 1.2, y + 0.4, 1.6, 0.42, W, stone); merlons(x + 1.2, y + 0.4, true, 1.6, W);
  box(x + 0.4, y + 1.2, 0.42, 1.6, W, stone); merlons(x + 0.4, y + 1.2, false, 1.6, W);
  bigTower(2.95, 0.2, 58);
  bigTower(0.2, 2.95, 58);
  // torre de menagem: dois andares
  box(x + 1.25, y + 1.25, 1.5, 1.5, 58, stone);
  for (const [i, j] of [[1.25, 1.25], [2.5, 1.25], [1.25, 2.5], [2.5, 2.5]]) box(x + i, y + j, 0.25, 0.25, 8, stone, 58);
  box(x + 1.45, y + 1.45, 1.1, 1.1, 30, stone, 58);
  box(x + 1.41, y + 1.41, 1.18, 1.18, 3, GOLD, 83);
  pyramid(x + 1.38, y + 1.38, 1.24, 1.24, 88, 30, TEAM_COLORS[team], TEAM_COLORS_DARK[team]);   // exceção da Base
  banner(x + 2.0, y + 2.75 + 0.004, 54, 14, team, true);                // estandarte grande na menagem
  doorway([x + 1.7, y + 2.76], [x + 2.3, y + 2.76], 16, '#2a221c');
  const [cx, cy] = worldToScreen(x + 2, y + 2);
  const z = cam.zoom, top = cy - 120 * z;
  ctx.fillStyle = '#f5c623';                                            // coroa
  ctx.beginPath(); ctx.moveTo(cx - 8 * z, top); ctx.lineTo(cx - 8 * z, top - 8 * z); ctx.lineTo(cx - 4 * z, top - 3.5 * z);
  ctx.lineTo(cx, top - 10 * z); ctx.lineTo(cx + 4 * z, top - 3.5 * z); ctx.lineTo(cx + 8 * z, top - 8 * z); ctx.lineTo(cx + 8 * z, top); ctx.fill();
  flag([cx, top - 12 * z], 20, TEAM_COLORS[team], G.time);
  // frente: muralhas da frente com guarita no portão, torre da frente
  box(x + 3.18, y + 1.2, 0.42, 1.6, W, stone); merlons(x + 3.18, y + 1.2, false, 1.6, W);
  bannerOn(true, x + 3.6 + 0.004, y + 1.6, W - 2, 13, team, true); bannerOn(true, x + 3.6 + 0.004, y + 2.4, W - 2, 13, team, true);
  if (slits) slitsR(x + 3.6, y + 1.2, y + 2.8, 18, 4);
  box(x + 1.2, y + 3.18, 0.3, 0.42, W, stone);
  box(x + 2.5, y + 3.18, 0.3, 0.42, W, stone);
  for (const gx of [1.45, 2.2]) {
    box(x + gx, y + 3.05, 0.35, 0.68, 42, stone);
    pyramid(x + gx - 0.03, y + 3.02, 0.41, 0.74, 42, 10, SLATE_ROOF[0], SLATE_ROOF[1]);
    banner(x + gx + 0.175, y + 3.73 + 0.004, 38, 11, team, true);
  }
  box(x + 1.8, y + 3.18, 0.4, 0.42, 10, stone, 22);                    // arco do portão
  doorway([x + 1.82, y + 3.6], [x + 2.18, y + 3.6], 20, '#3a2a1c');
  bigTower(2.95, 2.95, 46, 0.8);
}

// Fazenda: terra arada com fileiras de plantação. A plantação fica mais
// baixa e amarelada conforme a comida acaba. Em obra, só aparece a terra.
// Fazenda (2x2): fora do cache (dá para andar por cima e o trigo balança),
// então o desenho é barato. A cerca diz a era: I estacas com corda, II varas,
// III tábuas, IV mureta de pedra seca, V mureta de pedra lavrada com pilares.
// Arado: sulcos fundos com leiva clara. Rotação: fileiras alternadas de
// outra cultura (folhas verdes baixas).
function drawFarm(b) {
  const { x, y, team } = b, z = cam.zoom;
  const building = b.progress < 1, era = eraOf(b);
  const plow = cityOn(team, 'plow'), rot = cityOn(team, 'rotation');
  floor(x + 0.05, y + 0.05, 1.9, 1.9, building ? 'rgba(122,88,52,.75)' : plow ? '#6f4c2d' : '#7a5634');
  // cerca: lados do fundo antes das fileiras, lados da frente depois
  const x0 = x + 0.05, y0 = y + 0.05, x1 = x + 1.95, y1 = y + 1.95;
  const fence = front => {
    const sides = front ? [[x0, y1, x1, y1], [x1, y0, x1, y1]] : [[x0, y0, x1, y0], [x0, y0, x0, y1]];
    if (era >= 4) {
      const M = era === 5 ? FARM_ASHLAR : FARM_RUBBLE, h = era === 5 ? 3.4 : 3;
      for (const [a, c, e, f] of sides) {
        if (c === f) box(a, c - 0.06, e - a, 0.12, h, M);
        else box(a - 0.06, c, 0.12, f - c, h, M);
      }
      if (era === 5) for (const [px, py] of front ? [[x1, y1], [x0, y1], [x1, y0]] : [[x0, y0]]) box(px - 0.09, py - 0.09, 0.18, 0.18, 5.5, FARM_ASHLAR);
      return;
    }
    const posts = era === 1 ? 3 : 5, ph = era === 1 ? 5 : 6;
    ctx.strokeStyle = era === 1 ? '#c2a878' : era === 2 ? '#7a5634' : '#9c7446';
    ctx.lineWidth = (era === 3 ? 1.8 : 1.1) * z;
    // tudo em dois traçados por lado (fora do cache: nada de caixas aqui)
    ctx.beginPath();
    for (const [a, c, e, f] of sides) {
      const A = worldToScreen(a, c), B = worldToScreen(e, f);
      for (const r of era === 1 ? [3.5] : [2.2, 4.6]) { ctx.moveTo(A[0], A[1] - r * z); ctx.lineTo(B[0], B[1] - r * z); }
    }
    ctx.stroke();
    ctx.strokeStyle = era === 1 ? '#6e5236' : '#5a3d22'; ctx.lineWidth = 1.8 * z;
    ctx.beginPath();
    for (const [a, c, e, f] of sides) for (let k = 0; k < posts; k++) {
      const t = k / (posts - 1), p = worldToScreen(a + (e - a) * t, c + (f - c) * t);
      ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0], p[1] - ph * z);
    }
    ctx.stroke();
  };
  fence(false);
  // fileiras (o trigo cresce com a comida que ainda falta colher)
  const rows = 6, grow = building ? b.progress : b.amount / (BUILDINGS.farm.food + (plow ? PLOW_FOOD : 0) + (rot ? PLOW_FOOD : 0));
  for (let r = 0; r < rows; r++) {
    const fy = y + 0.25 + r * 0.3;
    const a = worldToScreen(x + 0.2, fy), e = worldToScreen(x + 1.8, fy);
    ctx.strokeStyle = plow ? '#4e3420' : '#5e4128'; ctx.lineWidth = (plow ? 2.6 : 2) * z;   // sulco
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(e[0], e[1]); ctx.stroke();
    if (plow) { ctx.strokeStyle = '#94704a'; ctx.lineWidth = 0.8 * z; ctx.beginPath(); ctx.moveTo(a[0], a[1] + 1.6 * z); ctx.lineTo(e[0], e[1] + 1.6 * z); ctx.stroke(); }   // leiva
    if (grow <= 0.02) continue;
    if (rot && r % 2) {                                                      // outra cultura: folhas baixas
      ctx.fillStyle = grow > 0.35 ? '#4f8a3a' : '#6f9a48';
      const s = (1.2 + grow * 1.6) * z;
      for (let k = 0; k <= 7; k++) { const p = worldToScreen(x + 0.3 + k * 0.2, fy); ctx.beginPath(); ctx.ellipse(p[0], p[1] - s * 0.6, s * 1.3, s, 0, 0, Math.PI * 2); ctx.fill(); }
      continue;
    }
    const h = (2 + Math.min(grow, 1) * 6) * z;                               // pés de trigo
    ctx.strokeStyle = grow > 0.35 ? '#c9b347' : '#a89a4a'; ctx.lineWidth = 1.3 * z;
    ctx.beginPath();
    for (let k = 0; k <= 8; k++) {
      const p = worldToScreen(x + 0.2 + k * 0.2, fy);
      ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + Math.sin(G.time * 2 + k + r) * 0.6 * z, p[1] - h);
    }
    ctx.stroke();
  }
  fence(true);
}

// ---------------------------------------------------------------------
// GUIA DAS ERAS (Etapa 4, docs/arte/etapa-4-guia.md): a mesma civilização
// mudando de material. I troncos e palha · II tábuas, palha aparada, soco de
// pedra · III enxaimel (reboco + vigas) e telha · IV térreo de pedra,
// ardósia, estandarte · V pedra lavrada, dois andares, remate dourado.
// ---------------------------------------------------------------------
const eraOf = b => b.era || (G.age ? G.age[b.team] : 1);
const lift = (wx, wy, h) => { const p = worldToScreen(wx, wy); return [p[0], p[1] - h * cam.zoom]; };
// Retângulo numa face: frente-esquerda (y fixo, de x0 a x1) ou frente-direita (x fixo, de y0 a y1)
const panelL = (x0, x1, yf, h0, h1, fill) => poly([lift(x0, yf, h0), lift(x1, yf, h0), lift(x1, yf, h1), lift(x0, yf, h1)], fill);
const panelR = (xf, y0, y1, h0, h1, fill) => poly([lift(xf, y0, h0), lift(xf, y1, h0), lift(xf, y1, h1), lift(xf, y0, h1)], fill);
// Enxaimel: vigas nos cantos, no meio e uma travessa, nas duas faces da frente
function halfTimber(x, y, w, d, h0, h1) {
  const t = 0.06, xm = x + w / 2, ym = y + d / 2, hm = (h0 + h1) / 2;
  for (const xx of [x, xm - t / 2, x + w - t]) panelL(xx, xx + t, y + d, h0, h1, TIMBER);
  for (const yy of [y + t, ym + t / 2, y + d]) panelR(x + w, yy - t, yy, h0, h1, TIMBER);
  panelL(x, x + w, y + d, hm - 0.6, hm + 0.6, TIMBER); panelR(x + w, y, y + d, hm - 0.6, hm + 0.6, TIMBER);
  panelL(x, x + w, y + d, h1 - 1.2, h1, TIMBER); panelR(x + w, y, y + d, h1 - 1.2, h1, TIMBER);
}
// Janela com moldura numa face (L ou R), centro em c, largura w
function windowL(c, yf, h0, h1, w = 0.16) { panelL(c - w / 2 - 0.03, c + w / 2 + 0.03, yf, h0 - 0.8, h1 + 0.8, TIMBER); panelL(c - w / 2, c + w / 2, yf, h0, h1, '#2d3a44'); panelL(c - w / 2, c - w / 2 + 0.05, yf, h1 - 1.6, h1, '#6f8696'); }
function windowR(xf, c, h0, h1, w = 0.16) { panelR(xf, c - w / 2 - 0.03, c + w / 2 + 0.03, h0 - 0.8, h1 + 0.8, TIMBER); panelR(xf, c - w / 2, c + w / 2, h0, h1, '#26323b'); }
// Estandarte do time pendurado numa face esquerda, com barra dourada na Era V
// Cor do time: estandarte mais largo (0,13 em vez de 0,09) e 1,6× mais comprido (BANNER)
const BANNER = { w: 0.13, len: 1.6 };
function banner(cx, yf, top, len, team, gold) {
  const w = BANNER.w, L = len * BANNER.len;
  panelL(cx - w, cx + w, yf, top - L, top, TEAM_COLORS[team]);
  poly([lift(cx - w, yf, top - L), lift(cx + w, yf, top - L), lift(cx, yf, top - L - 4)], TEAM_COLORS[team]);
  panelL(cx - w - 0.02, cx + w + 0.02, yf, top - 1, top + 0.6, gold ? GILT[0] : TIMBER);
}
// Remate no alto do telhado (Era V): bola dourada
function finial(wx, wy, h) { const p = lift(wx, wy, h), z = cam.zoom; ellipse(p[0], p[1] - 1.5 * z, 1.8 * z, 1.8 * z, GILT[0]); }

// Alvenaria reforçada (Oficina de cantaria): nível de pesquisa do time para esta estrutura (0 = sem)
const masonryLevel = b => MASONRY.types.includes(b.type) && G.tech && G.tech[b.team] ? G.tech[b.team].masonry || 0 : 0;
// Talude de pedra clara em volta do pé da estrutura, desenhado antes dela: I baixo,
// II mais alto, III alto com degrau de remate. Na muralha e no portão acompanha as ligações.
function drawPlinth(b, lvl) {
  const { x, y } = b, h = [0, 3, 5, 7][lvl], e = 0.07;
  if (b.wall || b.gate) {
    const [xm, xp, ym, yp] = wallLinks(b), T = 0.27 + e, c0 = 0.5 - T, c1 = 0.5 + T;
    if (xm) box(x, y + c0, c0, 2 * T, h, CAP);
    if (xp) box(x + c1, y + c0, 1 - c1, 2 * T, h, CAP);
    if (ym) box(x + c0, y, 2 * T, c0, h, CAP);
    if (yp) box(x + c0, y + c1, 2 * T, 1 - c1, h, CAP);
    box(x + c0, y + c0, 2 * T, 2 * T, h, CAP);
    if (lvl === 3) box(x + c0 + 0.03, y + c0 + 0.03, 2 * T - 0.06, 2 * T - 0.06, 2, CAP, h);
    return;
  }
  box(x + 0.07, y + 0.07, 0.86, 0.86, h, CAP);
  if (lvl === 3) box(x + 0.12, y + 0.12, 0.76, 0.76, 2, CAP, h);
}

// Oficina de cantaria (2x2, Era III+; Eras I–II só aparecem na vitrine): barracão aberto
// de um lado, blocos empilhados e, da Era IV, guindaste com corda. III enxaimel e telha ·
// IV pedra e ardósia, guindaste · V pedra lavrada, cantaria polida e dourado discreto.
function drawMasonryShop(b) {
  if (b.look !== 'caixas') return drawMasonryArt(b, Math.max(3, eraOf(b)));
  const { x, y, team } = b, era = Math.max(2, eraOf(b)), z = cam.zoom;
  floor(x, y, 2, 2, SHADOW);
  floor(x + 0.05, y + 0.05, 1.9, 1.9, 'rgba(160,150,132,.55)');   // pátio de cascalho
  const X = x + 0.15, Y = y + 0.12, W = 1.05, D = 0.9, F = Y + D, R = X + W, H = [0, 0, 11, 12, 14, 18][era];
  eraBody(era, X, Y, W, D, H);
  const RF = eraRoof(era);
  gable(X - 0.1, Y - 0.1, W + 0.2, D + 0.2, H, 8, RF[0], RF[1], eraEnd(era), 'x');
  eraDoor(era, team, X + 0.55, 0.15, F, 9);
  windowL(X + 0.2, F + 0.003, 5, 9.5, 0.12);
  if (era >= 4) banner(X + 0.88, F + 0.005, H - 1, 6, team, era >= 5);
  if (era >= 5) finial(R + 0.1, Y + D / 2, H + 9);
  if (era < 4) { const p = worldToScreen(R - 0.05, Y + 0.1); ctx.fillStyle = TEAM_COLORS[team]; ctx.fillRect(p[0] - 1 * z, p[1] - (H + 1) * z, 5 * z, 7 * z); }   // placa do time
  // blocos em bruto (II–III), aparelhados (IV) ou lavrados (V); os da frente já cortados
  const M = era >= 5 ? ASHLAR : era === 4 ? BLOCK : STONE;
  box(x + 1.28, y + 0.35, 0.42, 0.34, 5, STONE);                                  // bloco bruto
  box(x + 1.34, y + 0.38, 0.3, 0.26, 4, STONE, 5);
  box(x + 1.25, y + 1.0, 0.36, 0.3, 4, M); box(x + 1.28, y + 1.03, 0.3, 0.24, 4, M, 4);   // pilha de cortados
  box(x + 0.3, y + 1.3, 0.5, 0.32, 3, M); box(x + 0.34, y + 1.34, 0.4, 0.24, 3, M, 3);
  box(x + 0.95, y + 1.45, 0.3, 0.26, 2.5, M);
  box(x + 1.35, y + 1.45, 0.28, 0.24, 4, WOOD_DARK);                              // cavalete de madeira
  if (era >= 4) {   // guindaste: mastro, braço e corda com bloco
    box(x + 1.68, y + 0.18, 0.09, 0.09, 36, WOOD_DARK);
    box(x + 1.28, y + 0.19, 0.5, 0.07, 2.5, WOOD_DARK, 36);
    box(x + 1.3, y + 0.215, 0.015, 0.015, 15, ROPE, 21.5);
    box(x + 1.27, y + 0.2, 0.08, 0.08, 4, M, 17.5);
  }
}

// Biblioteca (2x2, Era III+): salão comprido de janelas altas (vitral), lanterna de luz na cumeeira
// (IV–V) e, no pátio, mesa de leitura com livros. III enxaimel e telha · IV pedra e ardósia · V pedra lavrada e dourado.
const BOOK_RED = faces('#7a2f2f'), BOOK_BLUE = faces('#2f4f7a'), BOOK_PAGE = faces('#efe3c2');
const drawTavern = b => drawTavernArt(b, Math.max(2, eraOf(b)));
function drawLibrary(b) {
  if (b.look !== 'caixas') return drawLibraryArt(b, Math.max(3, eraOf(b)));
  const { x, y, team } = b, era = Math.max(3, eraOf(b));
  floor(x, y, 2, 2, SHADOW);
  floor(x + 0.08, y + 0.08, 1.84, 1.84, 'rgba(176,156,120,.45)');   // pátio de cascalho
  const X = x + 0.2, Y = y + 0.12, W = 1.4, D = 0.95, F = Y + D, R = X + W, H = [0, 0, 0, 15, 17, 20][era];
  eraBody(era, X, Y, W, D, H);
  const RF = eraRoof(era);
  gable(X - 0.1, Y - 0.1, W + 0.2, D + 0.2, H, 10, RF[0], RF[1], eraEnd(era), 'x');
  eraDoor(era, team, X + W / 2, 0.15, F, 9);
  for (const c of [X + 0.22, X + 0.44, X + 0.96, X + 1.18]) windowL(c, F + 0.003, 4.5, 12.5, 0.1);   // janelas altas de cada lado do portal
  windowR(R + 0.003, Y + D / 2, 5, 12.5, 0.18);
  if (era >= 4) {   // lanterna na cumeeira
    const M = era >= 5 ? ASHLAR : STONE;
    box(X + W / 2 - 0.14, Y + D / 2 - 0.14, 0.28, 0.28, 7, M, H + 7);
    panelL(X + W / 2 - 0.08, X + W / 2 + 0.08, Y + D / 2 + 0.14 + 0.002, H + 9, H + 13.5, '#f1d98b');
    pyramid(X + W / 2 - 0.18, Y + D / 2 - 0.18, 0.36, 0.36, H + 14, 6, RF[0], RF[1]);
    banner(X + W - 0.16, F + 0.005, H - 1, 6, team, era >= 5);
    if (era >= 5) finial(X + W / 2, Y + D / 2, H + 21);
  } else flag(lift(R + 0.06, Y + D / 2, H + 10), 9, TEAM_COLORS[team], G.time + b.id);
  // mesa de leitura com livros no pátio
  box(x + 0.35, y + 1.38, 0.8, 0.3, 3.2, WOOD_DARK);
  box(x + 0.4, y + 1.42, 0.2, 0.22, 1.6, BOOK_RED, 3.2); box(x + 0.64, y + 1.42, 0.2, 0.22, 1.2, BOOK_BLUE, 3.2); box(x + 0.9, y + 1.43, 0.18, 0.2, 0.6, BOOK_PAGE, 3.2);
  box(x + 1.45, y + 1.45, 0.3, 0.26, 3, WOOD_DARK); box(x + 1.5, y + 1.49, 0.2, 0.18, 1.6, BOOK_BLUE, 3);   // arca de livros
}

// Casa (2x2): corpo estreito com o oitão (e a porta) virado para a frente.
// Cresce de cabana a sobrado de pedra.
function drawHouse(b) {
  const { x, y, team } = b, era = eraOf(b);
  if (b.look !== 'caixas') return drawHouseArt(b, era);   // abaixo, o desenho antigo (até a v0.108.0)
  floor(x, y, 2, 2, SHADOW);
  const X = x + 0.45, Y = y + 0.3, W = 1.1, D = 1.4, F = Y + D, R = X + W, C = X + W / 2;
  const door = (h, fill, trim) => { panelL(C - 0.24, C + 0.24, F + 0.001, 0, h + 1.3, trim); panelL(C - 0.18, C + 0.18, F + 0.002, 0, h, fill); };
  const kingPost = (h0, h1) => panelL(C - 0.03, C + 0.03, F + 0.002, h0, h1, TIMBER);
  let top;
  if (era === 1) {
    // cabana de troncos, palha funda, lenha encostada
    box(R + 0.08, Y + 0.25, 0.22, 0.8, 4, LOG); box(R + 0.1, Y + 0.3, 0.18, 0.7, 3, LOG, 4);
    box(X + 0.05, Y + 0.1, W - 0.1, D - 0.2, 9, LOG);
    for (const h of [2.2, 4.4, 6.6]) { panelL(X + 0.05, R - 0.05, F - 0.1 + 0.002, h - 0.35, h + 0.35, '#5e4228'); panelR(R - 0.05 + 0.002, Y + 0.1, F - 0.1, h - 0.35, h + 0.35, '#4f3620'); }   // juntas dos troncos
    for (const h of [1.1, 3.3, 5.5, 7.7]) { const p = lift(R - 0.05, F - 0.1, h); ellipse(p[0], p[1], 1.6 * cam.zoom, 1.1 * cam.zoom, '#c99a62'); }   // pontas dos troncos no canto
    gable(X - 0.05, Y - 0.02, W + 0.1, D + 0.04, 9, 13, THATCH[1], THATCH[2], THATCH[2], 'y');
    door(7, '#3f2a18', TEAM_COLORS[team]);
    top = 22;
  } else if (era === 2) {
    // tábuas sobre soco de pedra, palha aparada, banco ao lado da porta
    box(X, Y, W, D, 3, SOCLE);
    box(X + 0.02, Y + 0.02, W - 0.04, D - 0.04, 10, WOOD, 3);
    gable(X - 0.1, Y - 0.08, W + 0.2, D + 0.16, 13, 14, SHINGLE[0], SHINGLE[1], WOOD[1], 'y');
    door(9, '#3f2a18', TEAM_COLORS[team]);
    windowR(R, Y + 0.45, 7, 10.5); windowR(R, Y + 1.0, 7, 10.5);
    box(R + 0.05, Y + 0.3, 0.14, 0.45, 2.5, WOOD_DARK);
    top = 27;
  } else if (era === 3) {
    // enxaimel: reboco com vigas escuras, telha cerâmica, chaminé de pedra
    box(X, Y, W, D, 4, SOCLE);
    box(X + 0.02, Y + 0.02, W - 0.04, D - 0.04, 12, PLASTER, 4);
    halfTimber(X + 0.02, Y + 0.02, W - 0.04, D - 0.04, 4, 16);
    box(X + 0.12, Y + 0.25, 0.22, 0.22, 33, DARK_STONE);
    gable(X - 0.1, Y - 0.08, W + 0.2, D + 0.16, 16, 14, TILE_ROOF[0], TILE_ROOF[1], PLASTER[1], 'y');
    kingPost(16, 28);
    door(9.5, '#3f2a18', TEAM_COLORS[team]);
    windowL(C, F + 0.003, 19, 23, 0.14);
    windowR(R, Y + 0.45, 8, 12); windowR(R, Y + 1.0, 8, 12);
    top = 30;
  } else if (era === 4) {
    // térreo de pedra, andar de enxaimel saliente, ardósia, estandarte
    box(X, Y, W, D, 11, STONE);
    box(X - 0.04, Y - 0.04, W + 0.08, D + 0.08, 10, PLASTER, 11);
    halfTimber(X - 0.04, Y - 0.04, W + 0.08, D + 0.08, 11, 21);
    box(X + 0.1, Y + 0.22, 0.24, 0.24, 38, DARK_STONE);
    gable(X - 0.14, Y - 0.12, W + 0.28, D + 0.24, 21, 15, SLATE_ROOF[0], SLATE_ROOF[1], PLASTER[1], 'y');
    kingPost(21, 34);
    door(9.5, '#33231a', TIMBER);
    windowL(C, F + 0.043, 14, 18.5, 0.14);
    windowR(R + 0.04, Y + 0.4, 14, 18); windowR(R + 0.04, Y + 1.0, 14, 18); windowR(R, Y + 0.7, 4, 8);
    banner(C + 0.36, F + 0.045, 20.5, 9, team, false);
    top = 36;
  } else {
    // sobrado de pedra lavrada: dois andares, cornija, friso e remate dourados
    box(X, Y, W, D, 24, STONE);
    box(X - 0.03, Y - 0.03, W + 0.06, D + 0.06, 1.4, STONE, 11.5);
    panelL(X, R, F + 0.002, 21.2, 22.4, GILT[1]); panelR(R + 0.002, Y, F, 21.2, 22.4, GILT[2]);      // friso dourado sob o beiral
    box(X + 0.1, Y + 0.22, 0.24, 0.24, 42, DARK_STONE);
    gable(X - 0.14, Y - 0.12, W + 0.28, D + 0.24, 25.4, 16, SLATE_ROOF[0], SLATE_ROOF[1], STONE[1], 'y');
    finial(C, F + 0.12, 41.4); finial(C, Y - 0.12, 41.4);
    door(10, '#33231a', GILT[0]);
    windowL(C, F + 0.003, 15, 21, 0.18);
    for (const c of [0.4, 1.0]) { windowR(R, Y + c, 4, 9); windowR(R, Y + c, 15, 21); }
    banner(C + 0.38, F + 0.003, 22, 10, team, true);
    top = 42;
  }
  if (era < 4) { const [cx, cy] = worldToScreen(C, Y + D / 2); flag([cx, cy - top * cam.zoom], 9, TEAM_COLORS[team], G.time + b.id); }
}



// Depósito (2x2): galpão largo e baixo, de lado para a frente, oitão à
// direita. De alpendre aberto a armazém de pedra com guincho.
function drawStore(b) {
  const { x, y, team } = b, era = eraOf(b), z = cam.zoom;
  if (b.look !== 'caixas') return drawStoreArt(b, era);   // abaixo, o desenho antigo (até a v0.108.0)
  floor(x, y, 2, 2, SHADOW);
  const X = x + 0.2, Y = y + 0.35, W = 1.5, D = 1.2, F = Y + D, R = X + W;
  const sack = (wx, wy, c = '#d9c49a') => { const p = worldToScreen(wx, wy); ellipse(p[0], p[1] - 3 * z, 4.5 * z, 3.6 * z, c); ellipse(p[0] - 1 * z, p[1] - 4.5 * z, 2 * z, 1.2 * z, '#efe0bd'); };
  const barrel = (wx, wy) => { box(wx, wy, 0.22, 0.22, 6, WOOD_DARK); box(wx - 0.01, wy - 0.01, 0.24, 0.24, 0.8, ['#6b6f73', '#55595c', '#45484b'], 4.5); };
  const crate = (wx, wy, h = 6) => box(wx, wy, 0.26, 0.26, h, SCAFFOLD);
  const gate = (x0, x1, h, fill, trim) => { panelL(x0 - 0.05, x1 + 0.05, F + 0.001, 0, h + 1.5, trim); panelL(x0, x1, F + 0.002, 0, h, fill); panelL((x0 + x1) / 2 - 0.015, (x0 + x1) / 2 + 0.015, F + 0.003, 0, h, 'rgba(0,0,0,.35)'); };
  if (era === 1) {
    // alpendre aberto: esteios de tronco, palha por cima, a carga à vista
    for (const [i, j] of [[X, Y], [R - 0.12, Y]]) box(i, j, 0.12, 0.12, 11, LOG);
    box(X + 0.25, Y + 0.15, 0.95, 0.28, 3.5, LOG); box(X + 0.3, Y + 0.2, 0.85, 0.22, 3, LOG, 3.5);
    crate(X + 0.35, Y + 0.6); crate(X + 0.65, Y + 0.7, 5); sack(X + 1.05, Y + 0.85); sack(X + 1.25, Y + 0.7);
    for (const [i, j] of [[X, F - 0.12], [R - 0.12, F - 0.12]]) box(i, j, 0.12, 0.12, 11, LOG);
    gable(X - 0.1, Y - 0.1, W + 0.2, D + 0.2, 11, 9, THATCH[0], THATCH[1], THATCH[1], 'x');
    panelL(R - 0.12, R, F, 4, 10, TEAM_COLORS[team]);                         // fita do time no esteio
    sack(x + 0.55, y + 1.85); crate(x + 0.15, y + 1.62, 5);
    flag(worldToScreen(R - 0.06, F - 0.06), 24, TEAM_COLORS[team], G.time + b.id);
    return;
  }
  if (era === 2) {
    // barracão de tábuas sobre soco, telhado de tabuinhas, portão largo
    box(X, Y, W, D, 2.5, SOCLE);
    box(X + 0.02, Y + 0.02, W - 0.04, D - 0.04, 10, WOOD, 2.5);
    gable(X - 0.1, Y - 0.1, W + 0.2, D + 0.2, 12.5, 11, SHINGLE[0], SHINGLE[1], WOOD[2], 'x');
    gate(X + 0.45, X + 1.05, 9.5, '#3a2818', TEAM_COLORS[team]);
    crate(R + 0.03, Y + 0.2, 6); crate(R + 0.03, Y + 0.55, 6); sack(x + 0.45, y + 1.85); crate(x + 1.35, y + 1.68, 5);
    return;
  }
  if (era === 3) {
    // armazém de enxaimel com telha, portão largo, barris
    box(X, Y, W, D, 4, SOCLE);
    box(X + 0.02, Y + 0.02, W - 0.04, D - 0.04, 11, PLASTER, 4);
    halfTimber(X + 0.02, Y + 0.02, W - 0.04, D - 0.04, 4, 15);
    gable(X - 0.1, Y - 0.1, W + 0.2, D + 0.2, 15, 12, TILE_ROOF[0], TILE_ROOF[1], PLASTER[2], 'x');
    gate(X + 0.5, X + 1.0, 10, '#3a2818', TEAM_COLORS[team]);
    windowR(R - 0.02 + 0.001, Y + 0.6, 17, 21, 0.14);                          // no oitão
    barrel(R + 0.05, Y + 0.15); barrel(R + 0.05, Y + 0.45); crate(R + 0.03, Y + 0.85, 6);
    sack(x + 0.4, y + 1.85); barrel(x + 1.4, y + 1.68);
    return;
  }
  // Era IV e V: armazém de pedra com porta de sótão e guincho no oitão
  const rich = era === 5, H = rich ? 23 : 14;
  box(X, Y, W, D, H, STONE);
  if (rich) { box(X - 0.03, Y - 0.03, W + 0.06, D + 0.06, 1.3, STONE, 12); panelL(X, R, F + 0.002, H - 3.2, H - 2, GILT[1]); panelR(R + 0.002, Y, F, H - 3.2, H - 2, GILT[2]); }
  const rb = H + (rich ? 1.3 : 0);
  gable(X - 0.12, Y - 0.12, W + 0.24, D + 0.24, rb, 13, SLATE_ROOF[0], SLATE_ROOF[1], STONE[2], 'x');
  if (rich) { finial(R + 0.12, Y + D / 2, rb + 13); finial(X - 0.12, Y + D / 2, rb + 13); }
  gate(X + 0.5, X + 1.0, 10.5, '#2f2217', rich ? GILT[0] : TIMBER);
  windowL(X + 0.25, F, 6, 10); windowL(X + 1.25, F, 6, 10);
  if (rich) { windowL(X + 0.55, F, 15, 20); windowL(X + 0.95, F, 15, 20); windowL(X + 1.32, F, 15, 20); windowR(R, Y + 0.3, 15, 20); }   // segundo andar
  // oitão: porta do sótão, viga do guincho, corda e saco
  const cy = Y + D / 2;
  panelR(R, cy - 0.15, cy + 0.15, H + 1, H + 7, '#2f2217');
  box(R, cy - 0.04, 0.32, 0.08, 1.6, WOOD_DARK, H + 8);
  const r0 = lift(R + 0.28, cy, H + 8), r1 = lift(R + 0.28, cy, H - 1);
  ctx.strokeStyle = '#3b2a1a'; ctx.lineWidth = 0.8 * z; ctx.beginPath(); ctx.moveTo(r0[0], r0[1]); ctx.lineTo(r1[0], r1[1]); ctx.stroke();
  ellipse(r1[0], r1[1] + 2.4 * z, 3.2 * z, 3.6 * z, '#d9c49a');
  banner(X + 0.12 + 0.02, F + 0.003, H - 1, 8, team, rich);
  barrel(R + 0.05, Y + 0.05); sack(x + 0.4, y + 1.86, '#cdb78c');
  if (rich) { box(x + 1.25, y + 1.68, 0.42, 0.22, 4, WOOD); sack(x + 1.42, y + 1.8); }   // carroça pequena
  else crate(x + 1.35, y + 1.68, 6);
}

// Mina na jazida: morro de pedra com a boca do túnel e a jazida na frente.
// Portal por era: II escoras de madeira · III soleira de pedra e telhadinho
// de telha · IV portal de blocos e ardósia, estandarte · V pedra lavrada,
// fecho dourado. Disponível a partir da Era II (I desenha como II).
const ROCK = faces('#9a8466', 'stone'), ORE_CART = faces('#7a5634', 'wood');
function drawMine(b) {
  if (b.look !== 'caixas') return drawMineArt(b, Math.max(2, eraOf(b)));
  const { x, y, team } = b, era = Math.max(2, eraOf(b));
  const frame = era >= 5 ? ASHLAR : era === 4 ? BLOCK : WOOD_DARK;
  floor(x + 0.02, y + 0.02, 0.96, 0.96, SHADOW);
  box(x + 0.04, y + 0.04, 0.56, 0.5, 15, ROCK);                                // morro
  pyramid(x + 0.04, y + 0.04, 0.56, 0.5, 15, 9, '#7d6e58', '#66584a');
  if (era >= 4) banner(x + 0.3, y + 0.54 + 0.003, 13, 7, team, era >= 5);       // estandarte no morro
  if (era >= 3) box(x + 0.6, y + 0.1, 0.1, 0.4, 1.2, SOCLE);                    // soleira
  doorway([x + 0.6, y + 0.14], [x + 0.6, y + 0.44], 9, '#1c140c');             // boca do túnel
  const w = era >= 4 ? 0.09 : 0.07;
  box(x + 0.58, y + 0.1, w, 0.06, 11, frame);                                  // escoras / ombreiras
  box(x + 0.58, y + 0.44, w, 0.06, 11, frame);
  box(x + 0.57, y + 0.08, w + 0.02, 0.44, 2, frame, 10);                       // viga / lintel
  if (era >= 3) pyramid(x + 0.55, y + 0.06, 0.16, 0.48, 12, 4, ...(era === 3 ? TILE_ROOF : SLATE_ROOF));
  if (era >= 5) finial(x + 0.67, y + 0.29, 12);                                // fecho dourado
  const stone = b.ore === 'stone';
  drawResource({ type: stone ? 'stone' : 'gold', x: x + 0.12, y: y + 0.22, amount: 1, id: b.id }); // a jazida
  // trilho e carrinho com ouro
  box(x + 0.66, y + 0.2, 0.3, 0.03, 0.6, WOOD_DARK); box(x + 0.66, y + 0.38, 0.3, 0.03, 0.6, WOOD_DARK);
  box(x + 0.7, y + 0.6, 0.24, 0.22, 4, ORE_CART);
  const c = worldToScreen(x + 0.82, y + 0.71), z = cam.zoom;
  ctx.fillStyle = stone ? '#bdb6a6' : '#f5c623'; ctx.beginPath(); ctx.ellipse(c[0], c[1] - 4.5 * z, 5 * z, 2.4 * z, 0, Math.PI, 0); ctx.fill();
  if (era < 4) flag(worldToScreen(x + 0.32, y + 0.27), 26, TEAM_COLORS[team], G.time + b.id);
}

// Mina profunda (Era IV+): poço com castelete de madeira (roda no alto),
// monte de rocha tirada, casinha do guincho e carrinho com ouro.
// IV casinha de blocos com ardósia · V pedra lavrada mais alta, cornija,
// pés de pedra no castelete e remate dourado. Estandarte do time na casinha.
function drawDeepMine(b) {
  if (b.look !== 'caixas') return drawDeepMineArt(b, Math.max(4, eraOf(b)));
  const { x, y, team } = b, rich = eraOf(b) >= 5, z = cam.zoom;
  floor(x, y, 2, 2, SHADOW);
  // monte de rocha tirada do poço (camadas, com pedras soltas)
  const h = worldToScreen(x + 0.45, y + 0.45);
  [[24, 11, -3, '#6c5e4c'], [19, 9, -8, '#7d6e58'], [13, 7, -13, '#8a7a62'], [7, 4, -17, '#9a8a70']]
    .forEach(([rx, ry, dy, c]) => ellipse(h[0], h[1] + dy * z, rx * z, ry * z, c));
  [[-14, -4], [9, -2], [-4, -11]].forEach(([dx, dy]) => ellipse(h[0] + dx * z, h[1] + dy * z, 2.6 * z, 1.8 * z, '#5a4e40'));
  box(x + 1.5, y + 0.2, 0.34, 0.26, 4, ORE_CART);                                 // carrinho com ouro
  const c = worldToScreen(x + 1.67, y + 0.33);
  ctx.fillStyle = '#f5c623'; ctx.beginPath(); ctx.ellipse(c[0], c[1] - 4.5 * z, 6 * z, 2.6 * z, 0, Math.PI, 0); ctx.fill();
  // casinha do guincho
  const HH = rich ? 14 : 11;
  box(x + 0.15, y + 1.2, 0.55, 0.6, HH, rich ? ASHLAR : BLOCK);
  if (rich) box(x + 0.13, y + 1.18, 0.59, 0.64, 1.3, ASHLAR, HH - 1.3);          // cornija
  pyramid(x + 0.1, y + 1.15, 0.65, 0.7, HH, 8, SLATE_ROOF[0], SLATE_ROOF[1]);
  if (rich) finial(x + 0.425, y + 1.5, HH + 8);
  panelR(x + 0.7 + 0.002, y + 1.4, y + 1.6, 0, 7, '#2f2217');                     // porta
  banner(x + 0.42, y + 1.8 + 0.003, HH - 1, 7, team, rich);
  box(x + 0.75, y + 0.75, 0.7, 0.7, 5, STONE);                                    // boca do poço
  const m = worldToScreen(x + 1.1, y + 1.1);
  ctx.fillStyle = '#140e08'; ctx.beginPath(); ctx.ellipse(m[0], m[1] - 5 * z, 13 * z, 6.5 * z, 0, 0, Math.PI * 2); ctx.fill();
  const post = (px, py) => { if (rich) box(px - 0.03, py - 0.03, 0.13, 0.13, 7, ASHLAR, 5); box(px, py, 0.07, 0.07, 34, WOOD_DARK); };
  post(x + 0.74, y + 0.74); post(x + 1.39, y + 0.74); post(x + 0.74, y + 1.39);  // castelete (fundo)
  box(x + 0.74, y + 1.05, 0.72, 0.08, 3, WOOD_DARK, 33);                         // travessa
  // roda do guincho no alto, com raios
  const w = [m[0], m[1] - 40 * z], r = 9 * z;
  ctx.strokeStyle = '#4a3320'; ctx.lineWidth = 2.4 * z; ctx.beginPath(); ctx.arc(w[0], w[1], r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.2 * z; ctx.beginPath();
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; ctx.moveTo(w[0] - Math.cos(a) * r, w[1] - Math.sin(a) * r); ctx.lineTo(w[0] + Math.cos(a) * r, w[1] + Math.sin(a) * r); }
  ctx.stroke();
  ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 1 * z; ctx.beginPath(); ctx.moveTo(w[0], w[1] + r); ctx.lineTo(m[0], m[1] - 6 * z); ctx.stroke();   // corda
  post(x + 1.39, y + 1.39);                                                       // poste da frente
}

// Pedreira profunda (Era IV+): cava em degraus na pedra clara, guindaste de
// madeira com um bloco pendurado, blocos talhados empilhados e a casinha do
// guincho (IV blocos com ardósia · V pedra lavrada, cornija e remate dourado).
const QUARRY = faces('#b3ab9b', 'stone'), HOIST = faces('#ddd6c6', 'stone');
function drawDeepQuarry(b) {
  if (b.look !== 'caixas') return drawDeepQuarryArt(b, Math.max(4, eraOf(b)));
  const { x, y, team } = b, rich = eraOf(b) >= 5, z = cam.zoom;
  floor(x, y, 2, 2, SHADOW);
  // cava em degraus: cada degrau desce, com as paredes do fundo à mostra
  floor(x + 0.08, y + 0.08, 1.3, 1.3, QUARRY[0]);                                // borda
  const P = (u, v, d) => { const p = worldToScreen(x + u, y + v); return [p[0], p[1] + d * z]; };
  let prev = 0;
  [[0.2, 1.06, 5, '#a59d8e'], [0.34, 0.78, 10, '#8f8778'], [0.48, 0.5, 15, '#776f62']].forEach(([a, w, d, c]) => {
    const e = a + w;
    poly([P(a, a, prev), P(e, a, prev), P(e, a, d), P(a, a, d)], QUARRY[2]);    // parede do fundo (direita)
    poly([P(a, a, prev), P(a, e, prev), P(a, e, d), P(a, a, d)], QUARRY[1]);    // parede do fundo (esquerda)
    poly([P(a, a, d), P(e, a, d), P(e, e, d), P(a, e, d)], c);                  // chão do degrau
    prev = d;
  });
  // blocos talhados empilhados
  box(x + 0.95, y + 1.5, 0.42, 0.3, 5, QUARRY);
  box(x + 1.45, y + 1.5, 0.42, 0.3, 5, QUARRY);
  box(x + 1.1, y + 1.52, 0.4, 0.26, 4.5, QUARRY, 5);
  // casinha do guincho
  const HH = rich ? 14 : 11;
  box(x + 0.15, y + 1.45, 0.55, 0.45, HH, rich ? ASHLAR : BLOCK);
  if (rich) box(x + 0.13, y + 1.43, 0.59, 0.49, 1.3, ASHLAR, HH - 1.3);          // cornija
  pyramid(x + 0.1, y + 1.4, 0.65, 0.55, HH, 8, SLATE_ROOF[0], SLATE_ROOF[1]);
  if (rich) finial(x + 0.425, y + 1.67, HH + 8);
  panelR(x + 0.7 + 0.002, y + 1.58, y + 1.76, 0, 7, '#2f2217');                   // porta
  banner(x + 0.42, y + 1.9 + 0.003, HH - 1, 7, team, rich);
  // guindaste: mastro, braço sobre a cava, corda e um bloco pendurado
  if (rich) box(x + 1.68, y + 0.88, 0.15, 0.15, 5, ASHLAR);
  box(x + 1.71, y + 0.91, 0.09, 0.09, 40, WOOD_DARK);
  const top = worldToScreen(x + 1.755, y + 0.955), tip = worldToScreen(x + 0.62, y + 0.82);
  const tipY = tip[1] - 44 * z, topY = top[1] - 40 * z;
  ctx.strokeStyle = '#4a3320'; ctx.lineWidth = 2.6 * z; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(top[0], topY); ctx.lineTo(tip[0], tipY);                         // braço
  ctx.moveTo(top[0], top[1] - 16 * z); ctx.lineTo((top[0] + tip[0]) / 2, (topY + tipY) / 2);    // escora
  ctx.stroke();
  const hang = tip[1] - 30 * z;
  ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 1 * z; ctx.beginPath(); ctx.moveTo(tip[0], tipY); ctx.lineTo(tip[0], hang); ctx.stroke();   // corda
  const bw = 6 * z, bh = 4.5 * z;                                                    // bloco no ar
  const [X, Y] = tip;
  poly([[X - bw, hang + bh * 0.5], [X, hang], [X + bw, hang + bh * 0.5], [X, hang + bh]], HOIST[0]);
  poly([[X - bw, hang + bh * 0.5], [X, hang + bh], [X, hang + bh * 2], [X - bw, hang + bh * 1.5]], HOIST[1]);   // pares do espelho: faces()
  poly([[X + bw, hang + bh * 0.5], [X, hang + bh], [X, hang + bh * 2], [X + bw, hang + bh * 1.5]], HOIST[2]);
}

// Mercado (Era II+): praça com três barracas, caixotes e sacos.
// II balcões de madeira e toldos de pano (um na cor do time) · III terreiro
// batido, balcões rebocados e telhados de telha · IV praça de pedra, balcões
// de blocos e ardósia, estandarte num mastro · V pedra lavrada e um cruzeiro
// de mercado com remate dourado.
function drawMarket(b) {
  const { x, y, team } = b, era = Math.max(2, eraOf(b)), z = cam.zoom;
  if (b.look !== 'caixas') return drawMarketArt(b, era);
  floor(x, y, 3, 3, SHADOW);
  if (era === 3) floor(x + 0.2, y + 0.2, 2.6, 2.6, 'rgba(150,126,94,.7)');       // terreiro batido
  if (era >= 4) floor(x + 0.15, y + 0.15, 2.7, 2.7, 'rgba(176,166,146,.85)');   // praça de pedra
  const counter = era >= 5 ? ASHLAR : era === 4 ? BLOCK : era === 3 ? PLASTER : WOOD;
  const stall = (sx, sy, a, c) => {
    box(sx, sy, 0.9, 0.55, 5, counter);                                         // balcão
    box(sx + 0.04, sy + 0.04, 0.07, 0.07, 14, WOOD_DARK); box(sx + 0.79, sy + 0.04, 0.07, 0.07, 14, WOOD_DARK);
    box(sx + 0.04, sy + 0.44, 0.07, 0.07, 14, WOOD_DARK); box(sx + 0.79, sy + 0.44, 0.07, 0.07, 14, WOOD_DARK);
    if (era >= 4) pyramid(sx - 0.05, sy - 0.05, 1, 0.65, 14, 8, SLATE_ROOF[0], SLATE_ROOF[1]);
    else if (era === 3 && a !== TEAM_COLORS[team]) pyramid(sx - 0.05, sy - 0.05, 1, 0.65, 14, 8, TILE_ROOF[0], TILE_ROOF[1]);
    else pyramid(sx - 0.05, sy - 0.05, 1, 0.65, 14, 6, a, c);                  // toldo
    // mercadoria em cima do balcão
    const m = worldToScreen(sx + 0.45, sy + 0.28);
    [['#d8323a', -6], ['#f5c623', 0], ['#7fbf4a', 6]].forEach(([col, dx]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(m[0] + dx * z, m[1] - 6.5 * z, 2.2 * z, 0, Math.PI * 2); ctx.fill(); });
  };
  stall(x + 0.25, y + 0.3, '#d8c07a', '#b39a52');
  stall(x + 1.7, y + 0.3, '#c9504a', '#9e3a35');
  if (era >= 4) { box(x + 2.7, y + 0.2, 0.08, 0.08, 30, WOOD_DARK); banner(x + 2.74, y + 0.28 + 0.003, 29, 10, team, era >= 5); }   // mastro com estandarte
  if (era >= 5) { box(x + 2.25, y + 1.1, 0.34, 0.34, 3, ASHLAR); box(x + 2.34, y + 1.19, 0.16, 0.16, 19, ASHLAR, 3); finial(x + 2.42, y + 1.27, 22); }   // cruzeiro
  stall(x + 0.3, y + 1.7, TEAM_COLORS[team], TEAM_COLORS_DARK[team]);
  box(x + 1.85, y + 1.9, 0.3, 0.3, 6, SCAFFOLD); box(x + 2.25, y + 1.95, 0.25, 0.25, 5, SCAFFOLD);   // caixotes
  box(x + 1.9, y + 2.35, 0.25, 0.25, 4, SCAFFOLD);
  const sack = worldToScreen(x + 2.45, y + 2.45);
  ellipse(sack[0], sack[1] - 3 * z, 5 * z, 4 * z, '#d9c49a');
  if (era < 4) flag(worldToScreen(x + 2.8, y + 0.25), 30, TEAM_COLORS[team], G.time + b.id);
}

// Moinho (2x2): torre de moinho com as velas na face da direita. A forma é sempre a mesma;
// o material segue a era (II tábuas · III enxaimel e telha · IV pedra e ardósia · V pedra
// lavrada e dourado) e as velas crescem com as pesquisas (Mó de pedra, Moinho de vento).
// Serraria (2x2, Era II+): telheiro aberto sobre o bosque, com a serra no meio, toras e tábuas na frente.
// II esteios de tronco e tabuinhas · III fundo de enxaimel e telha · IV esteios de pedra e ardósia · V pedra lavrada.
// Nível da serra: 1 só lâmina · 2 (vaivém) moldura que corre · 3 (hidráulica) roda d'água na lateral.
function drawSawmill(b) {
  const { x, y, team } = b, era = Math.max(2, eraOf(b)), z = cam.zoom, tier = cityOn(team, 'hydrosaw') ? 3 : cityOn(team, 'pitsaw') ? 2 : 1;
  if (b.look !== 'caixas') return drawSawmillArt(b, era, tier);
  floor(x, y, 2, 2, SHADOW);
  floor(x + 0.06, y + 0.06, 1.88, 1.88, 'rgba(178,140,86,.6)');   // serragem
  const X = x + 0.2, Y = y + 0.15, W = 1.6, D = 1.15, F = Y + D, R = X + W, H = [0, 0, 15, 16, 17, 22][era];
  const post = era >= 5 ? ASHLAR : era === 4 ? STONE : LOG, back = era === 3 ? PLASTER : era >= 4 ? post : WOOD;
  for (const [i, j] of [[X, Y], [R - 0.14, Y]]) box(i, j, 0.14, 0.14, H, post);
  box(X + 0.14, Y + 0.02, W - 0.28, 0.1, H * 0.6, back);   // fundo baixo
  if (era === 3) halfTimber(X + 0.14, Y + 0.02, W - 0.28, 0.1, 0, H * 0.6);
  // o cavalete e o tronco sendo serrado
  box(X + 0.3, Y + 0.5, 0.08, 0.3, 4, WOOD_DARK); box(X + W - 0.38, Y + 0.5, 0.08, 0.3, 4, WOOD_DARK);
  box(X + 0.22, Y + 0.54, W - 0.44, 0.22, 3.4, LOG, 4);
  const cx = X + W / 2, blade = ['#d5d9de', '#b4b9bf', '#979ca3'];
  box(cx - 0.03, Y + 0.46, 0.06, 0.3, tier === 1 ? 10 : 12, blade, 3);
  if (tier >= 2) {   // moldura do vaivém: dois montantes e travessa
    box(cx - 0.2, Y + 0.44, 0.05, 0.05, 14, WOOD_DARK); box(cx + 0.15, Y + 0.44, 0.05, 0.05, 14, WOOD_DARK); box(cx - 0.2, Y + 0.44, 0.4, 0.05, 1.6, WOOD_DARK, 13);
  }
  if (tier >= 3) {   // roda d'água na face da direita, ligada por um eixo
    const c = lift(R + 0.16, Y + D / 2, 9), rr = 8.5 * z;
    ctx.strokeStyle = '#4f3620'; ctx.lineWidth = 1.6 * z; ctx.beginPath(); ctx.arc(c[0], c[1], rr, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1.1 * z; ctx.beginPath(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4 + G.time * 0.8 * 0; ctx.moveTo(c[0] - Math.cos(a) * rr, c[1] - Math.sin(a) * rr); ctx.lineTo(c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr); } ctx.stroke();
    ellipse(c[0], c[1], 1.8 * z, 1.8 * z, GILT[0]);
    const tr = worldToScreen(R + 0.2, Y + D / 2 + 0.55); ellipse(tr[0], tr[1] - 1 * z, 8 * z, 3 * z, '#5aa6d6');
  }
  for (const [i, j] of [[X, F - 0.14], [R - 0.14, F - 0.14]]) box(i, j, 0.14, 0.14, H, post);
  // toras e tábuas na frente
  box(x + 0.25, y + 1.62, 0.9, 0.2, 3.6, LOG); box(x + 0.3, y + 1.62, 0.8, 0.2, 3.2, LOG, 3.6);
  box(x + 1.2, y + 1.55, 0.6, 0.3, 5.5, WOOD); box(x + 1.22, y + 1.57, 0.56, 0.26, 0.8, WOOD_DARK, 5.5);
  const RF = eraRoof(era);
  gable(X - 0.12, Y - 0.12, W + 0.24, D + 0.24, H, 12, RF[0], RF[1], eraEnd(era), 'x');
  if (era >= 5) { finial(R + 0.12, Y + D / 2, H + 12); finial(X - 0.12, Y + D / 2, H + 12); }
  if (era >= 4) banner(X + 0.14 + 0.02, F + 0.003, H - 1, 8, team, era >= 5);
  else flag(worldToScreen(R - 0.07, F - 0.07), 24, TEAM_COLORS[team], G.time + b.id);
}

// Doca (Era II em diante; I–V desenhadas): cais 3×3 em terra com um píer que avança sobre a água, galpão de rede no lado de terra.
// Coordenadas locais: u ao longo da margem (0–3), v da terra (0) para a água (3 = borda do lote, > 3 = píer).
// I troncos e palha · II tábuas e tabuinhas · III enxaimel, telha e guindaste · IV cais de pedra e ardósia · V pedra lavrada, friso dourado e lanterna.
function drawDock(b) {
  if (b.look !== 'caixas') return drawDockArt(b, Math.max(2, eraOf(b)), dockSide(b), { nets: cityOn(b.team, 'nets'), nursery: cityOn(b.team, 'nursery') });
  const { x, y, team } = b, era = eraOf(b), s = dockSide(b), TC = TEAM_COLORS[team];
  // retângulo do mundo para (u, v, largura, profundidade) locais, conforme o lado da água
  const R = (u, v, w, d) => s === 1 ? [x + u, y + v, w, d] : s === 0 ? [x + v, y + u, d, w] : s === 3 ? [x + u, y + 3 - v - d, w, d] : [x + 3 - v - d, y + u, d, w];
  const bx = (u, v, w, d, h, c, base = 0) => box(...R(u, v, w, d), h, c, base);
  const axis = s === 1 || s === 3 ? 'x' : 'y';
  floor(x, y, 3, 3, SHADOW);
  const deck = era === 1 ? LOG : era <= 3 ? WOOD : era === 4 ? BLOCK : ASHLAR, post = era <= 3 ? LOG : era === 4 ? BLOCK : ASHLAR;
  const inland = () => {
    bx(0.05, 0.05, 2.9, 2.9, era >= 4 ? 4 : 2.5, deck);                                   // cais
    if (era >= 4) bx(0.05, 2.78, 2.9, 0.17, 6, era === 5 ? CAP : BLOCK, 4);                // mureta da borda do cais
    const [wx, wy, ww, wd] = R(0.2, 0.15, 1.7, 1.25), top = era >= 4 ? 4 : 2.5;
    const flip = (a, c) => s === 0 || s === 2 ? [c, a] : [a, c];
    if (era === 1) {   // alpendre aberto de troncos e palha, rede secando
      for (const [u, v] of [[0.2, 0.15], [1.78, 0.15], [0.2, 1.28], [1.78, 1.28]]) bx(u, v, 0.12, 0.12, 12, LOG, 2.5);
      gable(wx - 0.1, wy - 0.1, ww + 0.2, wd + 0.2, 14.5, 8, THATCH[0], THATCH[1], THATCH[1], axis);
    } else if (era === 2) {
      bx(0.2, 0.15, 1.7, 1.25, 2.5, SOCLE, top);
      bx(0.22, 0.17, 1.66, 1.21, 9, WOOD, top + 2.5);
      gable(wx - 0.1, wy - 0.1, ww + 0.2, wd + 0.2, top + 11.5, 10, SHINGLE[0], SHINGLE[1], WOOD[2], axis);
    } else if (era === 3) {
      bx(0.2, 0.15, 1.7, 1.25, 4, SOCLE, top);
      bx(0.22, 0.17, 1.66, 1.21, 10, PLASTER, top + 4);
      gable(wx - 0.1, wy - 0.1, ww + 0.2, wd + 0.2, top + 14, 11, TILE_ROOF[0], TILE_ROOF[1], PLASTER[2], axis);
    } else if (era === 4) {
      bx(0.2, 0.15, 1.7, 1.25, 14, BLOCK, top);
      gable(wx - 0.1, wy - 0.1, ww + 0.2, wd + 0.2, top + 14, 11, SLATE_ROOF[0], SLATE_ROOF[1], BLOCK[2], axis);
    } else {
      bx(0.2, 0.15, 1.7, 1.25, 12, ASHLAR, top);
      bx(0.16, 0.11, 1.78, 1.33, 2, GILT, top + 12);
      bx(0.2, 0.15, 1.7, 1.25, 8, ASHLAR, top + 14);
      gable(wx - 0.1, wy - 0.1, ww + 0.2, wd + 0.2, top + 22, 12, SLATE_ROOF[0], SLATE_ROOF[1], ASHLAR[2], axis);
    }
    // caixotes e barris no cais
    bx(2.1, 0.3, 0.3, 0.3, 6, SCAFFOLD, top); bx(2.1, 0.7, 0.3, 0.3, 6, SCAFFOLD, top); bx(2.2, 1.3, 0.22, 0.22, 6, WOOD_DARK, top);
    void flip;
  };
  const pier = () => {
    bx(1.0, 3.0, 1.0, 1.75, era >= 4 ? 3.5 : 3, deck);                                    // píer
    for (const [u, v] of [[0.92, 3.25], [1.96, 3.25], [0.92, 4.6], [1.96, 4.6]]) bx(u, v, 0.12, 0.12, era >= 4 ? 10 : 9, post, 0);
    const p = worldToScreen(...(() => { const r = R(1.9, 4.55, 0.12, 0.12); return [r[0], r[1]]; })());
    flag(p, era >= 4 ? 30 : 26, TC, G.time + b.id);
    if (era === 5) { const r = R(0.92, 4.6, 0.12, 0.12), q = worldToScreen(r[0] + 0.06, r[1] + 0.06); ellipse(q[0], q[1] - 13 * cam.zoom, 2.6 * cam.zoom, 2.6 * cam.zoom, '#ffe9a0'); }
    if (cityOn(team, 'nets')) { bx(0.96, 3.4, 0.05, 1.1, 5, SCAFFOLD, 4.5); bx(1.96, 3.4, 0.05, 1.1, 5, SCAFFOLD, 4.5); }   // Redes de linho secando nas estacas
    if (cityOn(team, 'nursery')) {   // Viveiro: cercado de estacas na água, ao lado do píer
      for (const [u, v] of [[2.3, 3.1], [2.9, 3.1], [2.3, 4.5], [2.9, 4.5]]) bx(u, v, 0.1, 0.1, 7, post, 0);
      bx(2.3, 3.1, 0.6, 0.06, 2, SCAFFOLD, 4); bx(2.3, 4.54, 0.6, 0.06, 2, SCAFFOLD, 4); bx(2.3, 3.1, 0.06, 1.5, 2, SCAFFOLD, 4); bx(2.9, 3.1, 0.06, 1.5, 2, SCAFFOLD, 4);
    }
    if (era >= 3) {   // guindaste: mastro e braço sobre a água
      bx(0.95, 3.05, 0.12, 0.12, 22, WOOD_DARK, 3);
      bx(0.95, 3.05, 0.12, 1.0, 2, WOOD_DARK, 22);
    }
  };
  if (s <= 1) { inland(); pier(); } else { pier(); inland(); }
}

const millTier = team => cityOn(team, 'windmill') ? 3 : cityOn(team, 'millstone') ? 2 : 1;
function drawMill(b) {
  const { x, y, team } = b, era = Math.max(2, eraOf(b)), z = cam.zoom, tier = millTier(team);
  if (b.look !== 'caixas') return drawMillArt(b, era, tier);
  floor(x, y, 2, 2, SHADOW);
  const X = x + 0.5, Y = y + 0.45, W = 1, D = 1, F = Y + D, R = X + W, H = [0, 0, 44, 52, 60, 68][era];
  if (era === 2) {
    box(X - 0.05, Y - 0.05, W + 0.1, D + 0.1, 5, SOCLE);
    box(X, Y, W, D, H - 5, WOOD, 5);
    for (const xx of [X + 0.3, X + 0.62]) panelL(xx, xx + 0.04, F + 0.001, 5, H, WOOD_DARK);
    panelL(X, R, F + 0.002, H * 0.5, H * 0.5 + 1.4, WOOD_DARK);
    pyramid(X - 0.1, Y - 0.1, W + 0.2, D + 0.2, H, 22, SHINGLE[0], SHINGLE[1]);
  } else if (era === 3) {
    box(X - 0.05, Y - 0.05, W + 0.1, D + 0.1, 6, SOCLE);
    box(X, Y, W, D, H - 6, PLASTER, 6);
    halfTimber(X, Y, W, D, 6, H);
    pyramid(X - 0.12, Y - 0.12, W + 0.24, D + 0.24, H, 24, TILE_ROOF[0], TILE_ROOF[1]);
  } else {
    const wall = era === 5 ? ASHLAR : BLOCK;
    box(X - 0.06, Y - 0.06, W + 0.12, D + 0.12, 7, era === 5 ? ASHLAR : STONE);
    box(X, Y, W, D, H - 7, wall, 7);
    panelL(X, R, F + 0.002, H * 0.5, H * 0.5 + 1.6, era === 5 ? GILT[1] : DARK_STONE[1]); panelR(R + 0.002, Y, F, H * 0.5, H * 0.5 + 1.6, era === 5 ? GILT[2] : DARK_STONE[2]);
    if (era === 5) { box(X - 0.04, Y - 0.04, W + 0.08, D + 0.08, 2.4, STONE, H - 7); panelL(X, R, F + 0.002, H - 6, H - 4, GILT[1]); panelR(R + 0.002, Y, F, H - 6, H - 4, GILT[2]); }
    pyramid(X - 0.12, Y - 0.12, W + 0.24, D + 0.24, H + (era === 5 ? 2.4 : 0), 26, SLATE_ROOF[0], SLATE_ROOF[1]);
    if (era === 5) finial(X + W / 2, Y + D / 2, H + 28);
  }
  // porta com fita do time, janela no alto
  panelL(X + 0.28, X + 0.72, F + 0.002, 0, 13, '#3a2818');
  panelL(X + 0.25, X + 0.75, F + 0.002, 13, 14.6, TEAM_COLORS[team]);
  windowL(X + 0.5, F + 0.003, H * 0.5 + 6, H * 0.5 + 14, 0.14);
  windowL(X + 0.5, F + 0.003, H - 17, H - 8, 0.14);
  // velas: quatro braços numa cruz em X sobre a face da direita; crescem com os níveis
  const hub = H - 12, Lw = [0, 0.6, 0.7, 0.8][tier], Lh = [0, 32, 38, 44][tier], xf = R + 0.04, yc = Y + D / 2;
  const at = (u, v) => lift(xf, yc + u, hub + v);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), nu = -sa * 0.15, nv = ca * 8;
    const du = ca * Lw, dv = sa * Lh;
    poly([at(du * 0.2 + nu, dv * 0.2 + nv), at(du + nu, dv + nv), at(du - nu, dv - nv), at(du * 0.2 - nu, dv * 0.2 - nv)], i % 2 ? CANVAS[1] : CANVAS[0]);
    const e = at(du, dv), h = at(0, 0);
    ctx.strokeStyle = '#4f3620'; ctx.lineWidth = 1.4 * z; ctx.beginPath(); ctx.moveTo(h[0], h[1]); ctx.lineTo(e[0], e[1]); ctx.stroke();
  }
  const hb = at(0, 0); ellipse(hb[0], hb[1], 3.4 * z, 3.4 * z, tier >= 3 ? GILT[0] : '#4f3620');
  // sacos de farinha ao pé da torre; Mó de pedra: disco de pedra encostado na parede
  const sack = (wx, wy) => { const p = worldToScreen(wx, wy); ellipse(p[0], p[1] - 3 * z, 4.2 * z, 3.4 * z, '#e4d3ab'); };
  sack(x + 0.3, y + 1.7); sack(x + 0.55, y + 1.85);
  if (tier >= 2) { const p = lift(X + 0.05, F + 0.1, 7); ellipse(p[0], p[1], 7 * z, 9 * z, '#b9b3a5'); ellipse(p[0], p[1], 1.8 * z, 2.2 * z, '#6f6a60'); }
  if (era >= 4) { box(x + 1.75, y + 0.15, 0.08, 0.08, 56, WOOD_DARK); banner(x + 1.79, y + 0.23 + 0.003, 55, 14, team, era >= 5); }
  else flag(worldToScreen(x + 1.8, y + 0.2), 52, TEAM_COLORS[team], G.time + b.id);
}


// ---------------------------------------------------------------------
// MURALHAS: cada peça liga nas vizinhas (muralha ou portão do mesmo time).
// b.links (ícones e prévia) = vizinhos já definidos, na ordem de linksAt
// ---------------------------------------------------------------------
function rawLinks(b) {
  return b.links || linksAt(b.x, b.y, isWallOf(b.team));
}
const wallLinks = b => loneLinks(rawLinks(b), b.dir);
const wallVariant = b => (((b.x + b.y) % 4) + 4) % 4;   // mourão e seteira em ritmo ao longo da linha

// Quina no meio de uma escadinha (traço na diagonal): alguma vizinha também é quina
const bent = L => (L[0] || L[1]) && (L[2] || L[3]);
function inStair(b) {
  const L = !b.links && b.wall && rawLinks(b);
  if (!L || !bent(L) || L.filter(Boolean).length !== 2) return false;   // só os 4 lados: na diagonal não há escadinha
  return [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy], i) => {
    const o = L[i] && G.objectAt[tileIndex(b.x + dx, b.y + dy)], K = o && o.wall && rawLinks(o);
    return !!K && !!bent(K) && K.filter(Boolean).length === 2;
  });
}

function drawWall(b) {
  if (b.look !== 'caixas') return (egyptian(b) ? drawEgyptWallArt : drawWallArt)(b, eraOf(b), wallLinks(b), b.links && !b.inLine ? [] : rawLinks(b), { stone: BUILDINGS[b.type].stone, slope: b.wallH ? 0 : masonryLevel(b), lvl: b.wallH ? 0 : damageLevel(b), variant: wallVariant(b), stair: inStair(b) });
  const { x, y } = b, [xm, xp, ym, yp] = wallLinks(b), era = eraOf(b);
  const stone = BUILDINGS[b.type].stone;
  if (!stone) {
    // Paliçada: estacas pontudas presas por travessas que seguem a linha.
    // I troncos tortos com casca e uma corda · II estacas aparadas e duas
    // travessas · III+ sobre soco de pedra · IV+ pontas com ferro.
    const alongX = xm || xp || !(ym || yp), alongY = ym || yp;
    const raw = era === 1, base = era >= 3 ? 2.5 : 0;
    const h = (i, j) => (raw ? 12 : 13) + ((Math.floor((x + i) * 10) * 7 + Math.floor((y + j) * 10) * 13) % (raw ? 6 : 4));
    const stake = (i, j) => {
      const H = h(i, j), s = raw ? 0.18 : 0.16;
      box(x + i - s / 2, y + j - s / 2, s, s, H - base, raw ? LOG : WOOD, base);
      pyramid(x + i - s / 2, y + j - s / 2, s, s, H, raw ? 4 : 5, ...(era >= 4 ? IRON_TIP : STAKE_TIP));
    };
    const pts = [[0.5, 0.5]];
    if (xm) pts.push([0.1, 0.5], [0.3, 0.5]);
    if (xp) pts.push([0.7, 0.5], [0.9, 0.5]);
    if (ym) pts.push([0.5, 0.1], [0.5, 0.3]);
    if (yp) pts.push([0.5, 0.7], [0.5, 0.9]);
    if (!xm && !xp && !ym && !yp) pts.push([0.3, 0.5], [0.7, 0.5]);
    pts.sort((a, c) => (a[0] + a[1]) - (c[0] + c[1]));
    floor(x + 0.15, y + 0.15, 0.7, 0.7, SHADOW);
    if (base) {                                                                // soco de pedra
      if (alongX) box(x + (xm ? 0 : 0.36), y + 0.38, (xm ? 0.5 : 0.14) + (xp ? 0.5 : 0.14), 0.24, base, SOCLE);
      if (alongY) box(x + 0.38, y + (ym ? 0 : 0.36), 0.24, (ym ? 0.5 : 0.14) + (yp ? 0.5 : 0.14), base, SOCLE);
    }
    const rail = (z0, t, c) => {
      if (alongX) box(x + (xm ? 0 : 0.3), y + 0.5 - t / 2, (xm ? 0.5 : 0.2) + (xp ? 0.5 : 0.2), t, raw ? 1 : 2, c, z0);
      if (alongY) box(x + 0.5 - t / 2, y + (ym ? 0 : 0.3), t, (ym ? 0.5 : 0.2) + (yp ? 0.5 : 0.2), raw ? 1 : 2, c, z0);
    };
    if (raw) rail(7, 0.04, ROPE); else { rail(4 + base, 0.06, WOOD_DARK); rail(10 + base, 0.06, WOOD_DARK); }
    pts.forEach(([i, j]) => stake(i, j));
    return;
  }
  // Muralha de pedra: III pedra irregular · IV blocos sobre soco, ameias
  // duplas e seteira no pilar · V pedra lavrada com cornija (sem dourado:
  // são centenas de peças, e o dourado é do castelo)
  const H = b.wallH || 24, T = 0.27, rising = !!b.wallH;   // wallH: muralha subindo (reforço)
  const M = era >= 5 ? ASHLAR : era === 4 ? BLOCK : STONE, rich = era >= 4 && !rising;
  floor(x, y, 1, 1, SHADOW);
  const seg = (i, j, w, d) => {
    if (rich) box(x + i - (d > w ? 0.03 : 0), y + j - (w > d ? 0.03 : 0), w + (d > w ? 0.06 : 0), d + (w > d ? 0.06 : 0), 3, SOCLE);
    box(x + i, y + j, w, d, H - (rich ? 3 : 0), M, rich ? 3 : 0);
    if (era >= 5 && !rising) box(x + i - (d > w ? 0.03 : 0), y + j - (w > d ? 0.03 : 0), w + (d > w ? 0.06 : 0), d + (w > d ? 0.06 : 0), 1.5, M, H - 1.5);   // cornija
    if (rich) {   // ameias duplas
      const mw = Math.min(w, 0.14), md = Math.min(d, 0.14);
      box(x + i, y + j, mw, md, 5, M, H);
      box(x + i + (w > d ? w - mw : 0), y + j + (d > w ? d - md : 0), mw, md, 5, M, H);
    } else box(x + i, y + j, Math.min(w, 0.18), Math.min(d, 0.18), 5, M, H);
  };
  if (xm) seg(0, 0.5 - T, 0.5 - T, 2 * T);
  if (ym) seg(0.5 - T, 0, 2 * T, 0.5 - T);
  const c0 = 0.5 - T, c1 = 0.5 + T;
  if (rich) box(x + c0 - 0.03, y + c0 - 0.03, 2 * T + 0.06, 2 * T + 0.06, 3, SOCLE);
  box(x + c0, y + c0, 2 * T, 2 * T, H + 3 - (rich ? 3 : 0), M, rich ? 3 : 0);        // pilar do meio
  if (era >= 5 && !rising) box(x + c0 - 0.03, y + c0 - 0.03, 2 * T + 0.06, 2 * T + 0.06, 1.5, M, H + 1.5);
  box(x + c0, y + c0, 0.2, 0.2, 6, M, H + 3);
  if (rich) { box(x + c1 - 0.2, y + c0, 0.2, 0.2, 6, M, H + 3); box(x + c0, y + c1 - 0.2, 0.2, 0.2, 6, M, H + 3); }
  box(x + c1 - 0.2, y + c1 - 0.2, 0.2, 0.2, 6, M, H + 3);
  if (rich) { panelL(0.47 + x, 0.53 + x, y + c1 + 0.001, 10, 17, '#1f1a16'); panelR(x + c1 + 0.001, y + 0.47, y + 0.53, 10, 17, '#1a1612'); }   // seteiras
  if (xp) seg(c1, c0, 0.5 - T, 2 * T);
  if (yp) seg(c0, c1, 2 * T, 0.5 - T);
}

// Portão largo: as 3 peças olham o meio (wcx, wcy) e abrem juntas
const gateOpen = b => {
  if (!G.units) return false;
  const cx = (b.wg ? b.wcx : b.x) + 0.5, cy = (b.wg ? b.wcy : b.y) + 0.5, [dx, dy] = b.wg ? WALL_STEP[b.wax] : [0, 0];
  return G.units.some(u => u.team === b.team && [-1, 0, 1].some(i => Math.abs(u.x - cx - dx * i) < 1.6 && Math.abs(u.y - cy - dy * i) < 1.6));
};
// Vizinha do mesmo portão largo (para não pôr pilar entre as peças)
function mate(b, d) {
  if (b.mates) return b.mates[d < 0 ? 0 : 1];                 // prévia/ícone
  const x = b.x + WALL_STEP[b.wax][0] * d, y = b.y + WALL_STEP[b.wax][1] * d;
  const o = inBounds(x, y) && G.objectAt[tileIndex(x, y)];
  return !!o && o.wg === b.wg;
}

// Material do portão por era: madeira II troncos · III sobre soco, folha com
// ferragens · IV/V pontas de ferro. Pedra III irregular · IV blocos · V lavrada
// com cornija. Cor do time: bandeirinha até a Era III, estandarte na IV e V.
function gateLook(b) {
  const era = eraOf(b), stone = BUILDINGS[b.type].stone, rising = !!b.wallH;
  return {
    era, stone, rising,
    P: stone ? (era >= 5 ? ASHLAR : era === 4 ? BLOCK : STONE) : WOOD,
    tip: era >= 4 ? IRON_TIP : STAKE_TIP,
    socle: !rising && (stone ? era >= 4 : era >= 3),
    bands: !stone && era >= 3,
    cornice: stone && era >= 5 && !rising,
    banner: era >= 4 && !rising,
  };
}
// Estandarte numa face da frente: esquerda (portão ao longo de x) ou direita (ao longo de y)
function bannerOn(alongY, wx, wy, top, len, team, gold) {
  if (!alongY) return banner(wx, wy, top, len, team, gold);
  const w = BANNER.w, L = len * BANNER.len;
  panelR(wx, wy - w, wy + w, top - L, top, TEAM_COLORS[team]);
  poly([lift(wx, wy - w, top - L), lift(wx, wy + w, top - L), lift(wx, wy, top - L - 4)], TEAM_COLORS[team]);
  panelR(wx, wy - w - 0.02, wy + w + 0.02, top - 1, top + 0.6, gold ? GILT[0] : TIMBER);
}
// Ferragens na folha fechada (madeira, Era III+)
function gateBands(alongY, px, py, w, d, H) {
  for (const h of [4, H - 11]) {
    if (!alongY) panelL(px, px + w, py + d + 0.002, h, h + 1.4, '#3d3f42');
    else panelR(px + w + 0.002, py, py + d, h, h + 1.4, '#36383b');
  }
}

// Eixo do portão: onde a muralha passa reto por ele; senão, onde há alguma vizinha
const gateAxis = L => WALL_AXES.find((_, i) => L[2 * i] && L[2 * i + 1]) || WALL_AXES.find((_, i) => L[2 * i] || L[2 * i + 1]) || 'x';

// Portão: dois pilares e a porta de madeira; abre quando uma unidade sua
// está perto (as do inimigo não passam)
function drawGate(b) {
  if (b.wg) return drawWideGate(b);
  if (b.look !== 'caixas') {
    const L = wallLinks(b);
    return (egyptian(b) ? drawEgyptGateArt : drawGateArt)(b, eraOf(b), { stone: BUILDINGS[b.type].stone, ax: gateAxis(L), open: gateOpen(b), lo: true, hi: true, mid: true, slope: b.wallH ? 0 : masonryLevel(b), lvl: b.wallH ? 0 : damageLevel(b) });
  }
  const { x, y, team } = b, [xm, xp, ym, yp] = wallLinks(b);
  const alongY = (ym || yp) && !(xm || xp);   // a muralha corre no eixo y
  const open = gateOpen(b), L = gateLook(b), stone = L.stone;
  floor(x, y, 1, 1, SHADOW);
  // Pilares: de pedra (com arco) ou troncos grossos pontudos (madeira)
  const H = b.wallH || (stone ? 28 : 22), P = L.P, door = stone ? WOOD : WOOD_DARK;
  const post = (px, py, w, d) => {
    if (L.socle) { box(px - 0.02, py - 0.02, w + 0.04, d + 0.04, 3, SOCLE); box(px, py, w, d, H - 3, P, 3); }
    else box(px, py, w, d, H, P);
    if (!stone) pyramid(px, py, w, d, H, 7, ...L.tip);
    if (L.cornice) box(px - 0.02, py - 0.02, w + 0.04, d + 0.04, 1.5, P, H - 1.5);
  };
  // a porta: fechada vai até o chão; aberta fica levantada lá em cima
  const leaf = (px, py, w, d) => {
    if (open) return box(px, py, w, d, 4, door, H - 8);
    box(px, py, w, d, H - 6, door);
    if (L.bands) gateBands(alongY, px, py, w, d, H - 6);
  };
  if (!alongY) {
    post(x, y + 0.32, 0.24, 0.36);
    leaf(x + 0.24, y + 0.45, 0.52, 0.1);
    if (stone) box(x + 0.24, y + 0.32, 0.52, 0.36, 6, P, H - 6);   // arco
    else box(x + 0.2, y + 0.45, 0.6, 0.1, 3, WOOD_DARK, H - 5);      // viga
    post(x + 0.76, y + 0.32, 0.24, 0.36);
  } else {
    post(x + 0.32, y, 0.36, 0.24);
    leaf(x + 0.45, y + 0.24, 0.1, 0.52);
    if (stone) box(x + 0.32, y + 0.24, 0.36, 0.52, 6, P, H - 6);
    else box(x + 0.45, y + 0.2, 0.1, 0.6, 3, WOOD_DARK, H - 5);
    post(x + 0.32, y + 0.76, 0.36, 0.24);
  }
  if (L.banner) {
    const f = (stone ? 0.68 : 0.55) + 0.004;
    bannerOn(alongY, alongY ? x + f : x + 0.5, alongY ? y + 0.5 : y + f, H - 1, 9, team, L.era >= 5);
    return;
  }
  const [cx, cy] = worldToScreen(x + 0.5, y + 0.5);
  flag([cx, cy - (H + 4) * cam.zoom], 9, TEAM_COLORS[team], G.time + (b.id || 0));
}

// Portão largo (3 peças): pilares só nas pontas (pedra: torrinhas mais
// altas), folha e viga/arco contínuos; a bandeira (ou o estandarte) fica na peça do meio
function drawWideGate(b) {
  if (b.look !== 'caixas') return (egyptian(b) ? drawEgyptGateArt : drawGateArt)(b, eraOf(b), { stone: BUILDINGS[b.type].stone, ax: b.wax, open: gateOpen(b), lo: !mate(b, -1), hi: !mate(b, 1), wide: true, mid: b.wi === 0, slope: b.wallH ? 0 : masonryLevel(b), lvl: b.wallH ? 0 : damageLevel(b) });
  const { x, y, team } = b, alongY = b.wax === 'y', open = gateOpen(b), L = gateLook(b), stone = L.stone;
  floor(x, y, 1, 1, SHADOW);
  const H = b.wallH || (stone ? 28 : 22), P = L.P, door = stone ? WOOD : WOOD_DARK;
  const lo = !mate(b, -1), hi = !mate(b, 1), PH = H + (stone ? 8 : 4);
  // u = posição ao longo do eixo do portão (0..1 na casa), w = largura
  const at = (u, w, v, d) => alongY ? [x + v, y + u, d, w] : [x + u, y + v, w, d];
  const post = u => {
    const [px, py, pw, pd] = at(u, 0.3, 0.28, 0.44);
    if (L.socle) { box(px - 0.02, py - 0.02, pw + 0.04, pd + 0.04, 3, SOCLE); box(px, py, pw, pd, PH - 3, P, 3); }
    else box(px, py, pw, pd, PH, P);
    if (L.cornice) box(px - 0.02, py - 0.02, pw + 0.04, pd + 0.04, 1.5, P, PH - 1.5);
    if (stone) { box(px, py, Math.min(pw, 0.12), Math.min(pd, 0.12), 5, P, PH); box(px + pw - Math.min(pw, 0.12), py + pd - Math.min(pd, 0.12), Math.min(pw, 0.12), Math.min(pd, 0.12), 5, P, PH); }
    else pyramid(px, py, pw, pd, PH, 8, ...L.tip);
  };
  const u0 = lo ? 0.3 : 0, u1 = hi ? 0.7 : 1;
  if (lo) post(0);
  const [lx, ly, lw, ld] = at(u0, u1 - u0, 0.45, 0.1);
  if (open) box(lx, ly, lw, ld, 4, door, H - 8);
  else { box(lx, ly, lw, ld, H - 6, door); if (L.bands) gateBands(alongY, lx, ly, lw, ld, H - 6); }
  if (!open && b.wi === 0 && !L.banner) { const [tx, ty, tw, td] = at(0.47, 0.06, 0.44, 0.12); box(tx, ty, tw, td, H - 6, alongY ? [door[0], door[1], TEAM_COLORS[team]] : [door[0], TEAM_COLORS[team], door[2]]); }   // faixa do time no meio
  const [ax, ay, aw, ad] = stone ? at(u0, u1 - u0, 0.28, 0.44) : at(u0, u1 - u0, 0.45, 0.1);
  box(ax, ay, aw, ad, stone ? 6 : 3, stone ? P : WOOD_DARK, H - (stone ? 6 : 5));
  if (hi) post(0.7);
  if (b.wi !== 0) return;
  if (L.banner) {
    const f = (stone ? 0.72 : 0.55) + 0.004;
    bannerOn(alongY, alongY ? x + f : x + 0.5, alongY ? y + 0.5 : y + f, H - 1, 11, team, L.era >= 5);
  } else { const [cx, cy] = worldToScreen(x + 0.5, y + 0.5); flag([cx, cy - (H + 4) * cam.zoom], 11, TEAM_COLORS[team], G.time + (b.id || 0)); }
}

// Prévia e ícone do portão largo: as 3 peças em volta da casa (b.x, b.y)
function drawWidePreview(b) {
  const ax = WALL_AXES[b.dir || 0], type = BUILDINGS[b.type].wide, [dx, dy] = WALL_STEP[ax];
  for (const i of [-1, 0, 1]) drawWideGate({ ...b, type, gate: true, wg: 1, wi: i, wax: ax, wcx: b.x, wcy: b.y, mates: [i > -1, i < 1],
    x: b.x + dx * i, y: b.y + dy * i });
}

// Reforço em andamento: a peça de madeira continua lá e a pedra vai subindo
function drawUpgrade(b) {
  const old = { ...b, type: b.upgradeFrom, progress: 1 };
  if (b.gate) drawGate(old); else drawWall(old);
  const rising = { ...b, progress: 1, wallH: Math.max(6, (b.gate ? 28 : 24) * b.progress) };
  if (b.gate) drawGate(rising); else drawWall(rising);
}

// ---------------------------------------------------------------------
// ETAPA 4B: militares e de apoio no guia das eras. Cada prédio começa na
// era em que o jogo o libera (antes disso, desenha como essa primeira era).
// ---------------------------------------------------------------------
// Corpo de um prédio por era: II tábuas sobre soco · III enxaimel · IV pedra
// · V pedra lavrada com cornija no meio e friso dourado sob o beiral.
function eraBody(era, X, Y, W, D, H) {
  if (era <= 2) { box(X, Y, W, D, 3, SOCLE); box(X + 0.02, Y + 0.02, W - 0.04, D - 0.04, H - 3, WOOD, 3); return; }
  if (era === 3) { box(X, Y, W, D, 4, SOCLE); box(X + 0.02, Y + 0.02, W - 0.04, D - 0.04, H - 4, PLASTER, 4); halfTimber(X + 0.02, Y + 0.02, W - 0.04, D - 0.04, 4, H); return; }
  box(X, Y, W, D, H, era >= 5 ? ASHLAR : STONE);
  if (era >= 5) {
    box(X - 0.03, Y - 0.03, W + 0.06, D + 0.06, 1.3, ASHLAR, H / 2);
    panelL(X, X + W, Y + D + 0.002, H - 2.4, H - 1.2, GILT[1]); panelR(X + W + 0.002, Y, Y + D, H - 2.4, H - 1.2, GILT[2]);
  }
}
const eraRoof = era => era <= 2 ? SHINGLE : era === 3 ? TILE_ROOF : SLATE_ROOF;
const eraEnd = era => era <= 2 ? WOOD[1] : era === 3 ? PLASTER[1] : era >= 5 ? ASHLAR[1] : STONE[1];
// Porta na face da frente-esquerda: moldura na cor do time (II–III), viga (IV), dourada (V)
function eraDoor(era, team, c, half, yf, h) {
  panelL(c - half - 0.06, c + half + 0.06, yf + 0.001, 0, h + 1.4, era <= 3 ? TEAM_COLORS[team] : era >= 5 ? GILT[0] : TIMBER);
  panelL(c - half, c + half, yf + 0.002, 0, h, '#33231a');
}

// Quartel (3x3, Era II+): salão comprido de lado (cumeeira em x) e, na
// frente, o pátio de treino com cavalete de lanças e boneco de palha.
function drawBarracks(b) {
  if (b.look !== 'caixas') return drawBarracksArt(b, Math.max(2, eraOf(b)));
  const { x, y, team } = b, era = Math.max(2, eraOf(b)), z = cam.zoom;
  floor(x, y, 3, 3, SHADOW);
  const X = x + 0.3, Y = y + 0.3, W = 2.4, D = 1.45, F = Y + D, R = X + W;
  const H = [0, 0, 14, 16, 18, 25][era];
  eraBody(era, X, Y, W, D, H);
  const RF = eraRoof(era);
  gable(X - 0.12, Y - 0.12, W + 0.24, D + 0.24, H, 13, RF[0], RF[1], eraEnd(era), 'x');
  if (era >= 5) { finial(R + 0.12, Y + D / 2, H + 13); finial(X - 0.12, Y + D / 2, H + 13); }
  eraDoor(era, team, X + W / 2, 0.28, F, 11);
  for (const c of [X + 0.45, X + 0.85, X + 1.55, X + 1.95]) windowL(c, F + 0.003, 6, 9.5, 0.12);
  if (era >= 5) for (const c of [X + 0.45, X + 0.85, X + 1.2, X + 1.55, X + 1.95]) windowL(c, F + 0.003, 16, 20, 0.12);
  windowR(R + 0.003, Y + D / 2, 6, 9.5, 0.14);
  if (era >= 4) { banner(X + 0.65, F + 0.004, H - 1, 9, team, era >= 5); banner(X + 1.75, F + 0.004, H - 1, 9, team, era >= 5); }
  // pátio: cavalete com lanças à esquerda, boneco de treino à direita
  const p0 = worldToScreen(x + 0.45, y + 2.45), p1 = worldToScreen(x + 1.25, y + 2.45);
  ctx.strokeStyle = '#4a3320'; ctx.lineWidth = 1.6 * z; ctx.beginPath();
  ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p0[0], p0[1] - 8 * z); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p1[0], p1[1] - 8 * z);
  ctx.moveTo(p0[0], p0[1] - 7 * z); ctx.lineTo(p1[0], p1[1] - 7 * z); ctx.stroke();
  ctx.strokeStyle = era >= 4 ? '#8d939a' : '#9a7a52'; ctx.lineWidth = 1 * z; ctx.beginPath();
  for (let k = 1; k <= 4; k++) { const t = k / 5, px = p0[0] + (p1[0] - p0[0]) * t, py = p0[1] + (p1[1] - p0[1]) * t; ctx.moveTo(px - 1.5 * z, py); ctx.lineTo(px + 1.5 * z, py - 17 * z); }
  ctx.stroke();
  const d = worldToScreen(x + 2.2, y + 2.4);
  ctx.strokeStyle = '#4a3320'; ctx.lineWidth = 1.6 * z; ctx.beginPath();
  ctx.moveTo(d[0], d[1]); ctx.lineTo(d[0], d[1] - 15 * z); ctx.moveTo(d[0] - 5 * z, d[1] - 10 * z); ctx.lineTo(d[0] + 5 * z, d[1] - 10 * z); ctx.stroke();
  ellipse(d[0], d[1] - 9 * z, 3 * z, 4.5 * z, '#c9a85e'); ellipse(d[0], d[1] - 15.5 * z, 2.2 * z, 2.2 * z, '#c9a85e');
  if (era < 4) flag(worldToScreen(x + 2.85, y + 2.85), 34, TEAM_COLORS[team], G.time + b.id);
}

// Campo de arqueiros (3x3, Era II+): galpão baixo e comprido de frente aberta
// (vão escuro entre postes), três alvos de palha no pátio e a flâmula do time.
// Não confunde com o Quartel: mais baixo, sem porta, com alvos em vez de lanças.
function drawArchery(b) {
  if (b.look !== 'caixas') return drawArcheryArt(b, Math.max(2, eraOf(b)));
  const { x, y, team } = b, era = Math.max(2, eraOf(b)), z = cam.zoom;
  floor(x, y, 3, 3, SHADOW);
  const X = x + 0.3, Y = y + 0.25, W = 2.4, D = 1.0, F = Y + D, R = X + W;
  const H = [0, 0, 11, 13, 15, 20][era];
  eraBody(era, X, Y, W, D, H);
  const RF = eraRoof(era);
  gable(X - 0.12, Y - 0.12, W + 0.24, D + 0.24, H, 10, RF[0], RF[1], eraEnd(era), 'x');
  if (era >= 5) { finial(R + 0.12, Y + D / 2, H + 10); finial(X - 0.12, Y + D / 2, H + 10); }
  // frente aberta: vão escuro com postes e o arco do time no meio
  panelL(X + 0.2, R - 0.2, F + 0.002, 0, H - 2, '#2a1c12');
  for (const c of [X + 0.2, X + 0.8, X + 1.6, R - 0.2]) panelL(c - 0.05, c + 0.05, F + 0.004, 0, H - 2, era >= 4 ? TIMBER : '#6b4a2b');
  panelL(X + W / 2 - 0.18, X + W / 2 + 0.18, F + 0.006, 3, 8, TEAM_COLORS[team]);
  windowR(R + 0.003, Y + D / 2, 4, 7, 0.14);
  if (era >= 4) banner(X + W / 2, F + 0.008, H - 1, 6, team, era >= 5);
  // pátio: três alvos de palha em cavaletes, a distâncias diferentes
  const legs = era >= 4 ? '#5a4632' : '#4a3320';
  for (const [i, j] of [[0.6, 2.45], [1.5, 2.7], [2.4, 2.45]]) {
    const p = worldToScreen(x + i, y + j);
    ctx.strokeStyle = legs; ctx.lineWidth = 1.5 * z; ctx.beginPath();
    ctx.moveTo(p[0] - 4 * z, p[1]); ctx.lineTo(p[0], p[1] - 11 * z); ctx.lineTo(p[0] + 4 * z, p[1]); ctx.stroke();
    ellipse(p[0], p[1] - 12 * z, 5.2 * z, 5.8 * z, '#c9a85e');
    ellipse(p[0], p[1] - 12 * z, 3.6 * z, 4 * z, '#f1ead8');
    ellipse(p[0], p[1] - 12 * z, 2.2 * z, 2.4 * z, '#b0332b');
    ellipse(p[0], p[1] - 12 * z, 0.9 * z, 1 * z, '#f1ead8');
  }
  if (era < 4) flag(worldToScreen(x + 2.85, y + 2.85), 34, TEAM_COLORS[team], G.time + b.id);
}

// Estábulo (3x3, Era III+): celeiro comprido (cumeeira em y) com o portão
// grande no oitão da frente, porta do palheiro, feno e um cercado. III tábuas
// vermelhas e telha · IV pedra e ardósia · V pedra lavrada.
const HAY = ['#e2c55a', '#c4a43c', '#a68a2e'];
function drawStable(b) {
  if (b.look !== 'caixas') return drawStableArt(b, Math.max(3, eraOf(b)));
  const { x, y, team } = b, era = Math.max(3, eraOf(b)), z = cam.zoom;
  floor(x, y, 3, 3, SHADOW);
  const X = x + 0.35, Y = y + 0.3, W = 1.6, D = 2.15, F = Y + D, R = X + W, C = X + W / 2;
  // cercado (atrás do celeiro na direita): traçados, como a cerca da fazenda
  const fence = pts => { ctx.beginPath(); pts.forEach(([i, j], k) => { const p = worldToScreen(x + i, y + j); k ? ctx.lineTo(p[0], p[1] - 4 * z) : ctx.moveTo(p[0], p[1] - 4 * z); }); ctx.stroke(); };
  ctx.strokeStyle = era >= 4 ? '#6e5a44' : '#7a5634'; ctx.lineWidth = 1.3 * z;
  fence([[2.15, 0.25], [2.9, 0.25], [2.9, 1.5]]);
  const H = [0, 0, 0, 15, 16, 22][era];
  if (era === 3) { box(X, Y, W, D, 4, SOCLE); box(X + 0.02, Y + 0.02, W - 0.04, D - 0.04, H - 4, BARN, 4); }   // celeiro de tábuas vermelhas: separa do quartel
  else eraBody(era, X, Y, W, D, H);
  const RF = eraRoof(era);
  gable(X - 0.12, Y - 0.1, W + 0.24, D + 0.2, H, 15, RF[0], RF[1], eraEnd(era), 'y');
  if (era >= 5) { finial(C, F + 0.1, H + 15); finial(C, Y - 0.1, H + 15); }
  // portão grande com o X claro e a porta do palheiro em cima
  panelL(C - 0.44, C + 0.44, F + 0.001, 0, 13.4, era <= 3 ? TEAM_COLORS[team] : era >= 5 ? GILT[0] : TIMBER);
  panelL(C - 0.38, C + 0.38, F + 0.002, 0, 12, '#3a2616');
  const a = lift(C - 0.38, F, 0), c = lift(C + 0.38, F, 0), a2 = lift(C - 0.38, F, 12), c2 = lift(C + 0.38, F, 12);
  ctx.strokeStyle = '#e9e2cf'; ctx.lineWidth = 1.3 * z; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c2[0], c2[1]); ctx.moveTo(c[0], c[1]); ctx.lineTo(a2[0], a2[1]); ctx.stroke();
  panelL(C - 0.14, C + 0.14, F + 0.002, H + 2, H + 7, '#2a1c12');
  for (const c of [Y + 0.5, Y + 1.1, Y + 1.7]) windowR(R + 0.003, c, 7, 10, 0.16);
  if (era >= 4) banner(C + 0.62, F + 0.004, H - 1, 9, team, era >= 5);
  // feno na frente da lateral
  box(x + 2.3, y + 1.6, 0.3, 0.45, 6, HAY); box(x + 2.3, y + 2.15, 0.3, 0.45, 6, HAY); box(x + 2.3, y + 1.85, 0.3, 0.45, 6, HAY, 6);
  ctx.strokeStyle = era >= 4 ? '#6e5a44' : '#7a5634'; ctx.lineWidth = 1.3 * z;
  fence([[2.9, 1.5], [2.9, 2.9], [2.2, 2.9]]);
  if (era < 4) flag(worldToScreen(x + 2.9, y + 0.25), 26, TEAM_COLORS[team], G.time + b.id);
}


// Cercado (5x5, Era III+): curral alto de toras grossas (é para elefante), com
// estábulo de boca larga no fundo, cocho d'água, feno e porteira na frente. Os
// guardados (b.pen) aparecem no pátio. III enxaimel e toras · IV pilares de
// pedra · V mureta e pilares de pedra lavrada com remate dourado.
const PEN_SLOTS = [[3.7, 2.3], [1.5, 2.6], [2.75, 3.1], [1.45, 4.0], [3.85, 3.85]];
function drawCorral(b) {
  if (b.look !== 'caixas') return drawCorralArt(b, Math.max(3, eraOf(b)));
  const { x, y, team } = b, era = Math.max(3, eraOf(b)), z = cam.zoom, stone = era >= 4, MAT = era >= 5 ? ASHLAR : BLOCK, RF = eraRoof(era);
  floor(x, y, 5, 5, SHADOW); floor(x + 0.15, y + 0.15, 4.7, 4.7, '#a98a5c');
  // chão batido: palha espalhada e marcas de pata (semente fixa)
  for (let k = 0; k < 34; k++) { const p = worldToScreen(x + 0.5 + rnd(k * 3.1) * 4, y + 1.8 + rnd(k * 5.7) * 2.8); if (k % 3) ellipse(p[0], p[1], 2.6 * z, 1.1 * z, k % 2 ? '#c9ab6c' : '#8f7148'); else { ctx.strokeStyle = '#dcc277'; ctx.lineWidth = 0.9 * z; stroke([[p[0] - 3 * z, p[1] + z], [p[0] + 3 * z, p[1] - z]]); } }
  // cerca: postes grossos e três travessas; de trás antes do resto, da frente depois
  const RAIL = stone ? WOOD_DARK : LOG, ph = stone ? 13 : 14;
  const post = (px, py, big) => {
    if (!stone) { box(px - 0.08, py - 0.08, 0.16, 0.16, big ? 21 : ph, LOG); return; }
    const w = big ? 0.32 : 0.22, h = big ? 21 : ph + 2; box(px - w / 2, py - w / 2, w, w, h, MAT); box(px - w / 2 - 0.03, py - w / 2 - 0.03, w + 0.06, w + 0.06, 1.6, MAT, h); if (era >= 5 && big) { panelL(px - w / 2, px + w / 2, py + w / 2 + 0.002, h - 2.6, h - 1.4, GILT[1]); panelR(px + w / 2 + 0.002, py - w / 2, py + w / 2, h - 2.6, h - 1.4, GILT[2]); }
    if (era >= 5 && big) finial(px, py, h + 1.6);
  };
  const run = (x0, y0, x1, y1, n) => {
    const dx = x1 - x0, dy = y1 - y0;
    if (era >= 5) box(x0 - (dx ? 0 : 0.07), y0 - (dy ? 0 : 0.07), dx || 0.14, dy || 0.14, 5, MAT);
    for (let i = 0; i <= n; i++) {
      post(x0 + dx * i / n, y0 + dy * i / n);
      if (i < n) for (const h of era >= 5 ? [8, 11.4] : [3.4, 7.4, 11.4]) box(x0 + dx * i / n - (dx ? 0 : 0.035), y0 + dy * i / n - (dy ? 0 : 0.035), dx ? dx / n : 0.07, dy ? dy / n : 0.07, 1.7, RAIL, h);
    }
  };
  run(x + 0.25, y + 0.25, x + 4.75, y + 0.25, 5); run(x + 0.25, y + 0.25, x + 0.25, y + 4.75, 5);
  // estábulo: boca larga e alta, por onde passa um elefante
  const X = x + 0.45, Y = y + 0.4, W = 2.5, D = 1.35, F = Y + D, R = X + W, H = [0, 0, 0, 25, 26, 30][era], C = X + W / 2;
  eraBody(era, X, Y, W, D, H);
  gable(X - 0.14, Y - 0.12, W + 0.28, D + 0.24, H, 16, RF[0], RF[1], eraEnd(era), 'x');
  if (era >= 5) { finial(R + 0.14, Y + D / 2, H + 16); finial(X - 0.14, Y + D / 2, H + 16); }
  panelL(C - 0.62, C + 0.62, F + 0.001, 0, 22, era <= 3 ? TEAM_COLORS[team] : era >= 5 ? GILT[0] : TIMBER);
  panelL(C - 0.54, C + 0.54, F + 0.002, 0, 20.4, '#2a1c12'); panelL(C - 0.54, C + 0.54, F + 0.003, 0, 2.6, '#b8953f');   // cama de palha no escuro
  windowR(R + 0.003, Y + 0.42, 10, 15, 0.18); windowR(R + 0.003, Y + 0.95, 10, 15, 0.18);
  if (stone) { banner(X + 0.32, F + 0.004, H - 2, 9, team, era >= 5); banner(R - 0.32, F + 0.004, H - 2, 9, team, era >= 5); }
  // feno e cocho d'água, no lado direito do fundo
  for (const [i, j, h] of [[3.35, 0.5, 0], [3.85, 0.5, 0], [3.6, 0.52, 6]]) box(x + i, y + j, 0.44, 0.4, 6, HAY, h);
  box(x + 4.0, y + 1.15, 0.5, 1.0, 5, stone ? MAT : WOOD); box(x + 4.07, y + 1.22, 0.36, 0.86, 0.4, ['#4f97bd', '#3a7596', '#316581'], 5);
  const s0 = lift(x + 4.12, y + 1.5, 5.4), s1 = lift(x + 4.12, y + 1.85, 5.4); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.9 * z; stroke([s0, s1]);
  // os guardados, de trás para a frente
  (b.pen || []).map((t, i) => [t, i, ...PEN_SLOTS[i % 5]]).sort((p, q) => p[2] + p[3] - q[2] - q[3]).forEach(([t, i, i1, j1]) => drawPenned(t, team, i, ...worldToScreen(x + i1, y + j1)));
  // frente: lado direito inteiro e, na esquerda, a porteira no meio
  run(x + 4.75, y + 0.25, x + 4.75, y + 4.75, 5); run(x + 0.25, y + 4.75, x + 1.75, y + 4.75, 2); run(x + 3.25, y + 4.75, x + 4.75, y + 4.75, 2);
  for (const gx of [1.85, 3.15]) post(x + gx, y + 4.75, true);
  const g0 = lift(x + 1.95, y + 4.76, 2), g1 = lift(x + 3.05, y + 4.76, 2), up = 10 * z;   // folha: travessas e um X
  ctx.strokeStyle = '#3a2616'; ctx.lineWidth = 3 * z; const leaf = () => { stroke([g0, g1]); stroke([[g0[0], g0[1] - up], [g1[0], g1[1] - up]]); stroke([g0, [g1[0], g1[1] - up]]); stroke([[g0[0], g0[1] - up], g1]); };
  leaf(); ctx.strokeStyle = '#a97c4c'; ctx.lineWidth = 1.8 * z; leaf();
  if (!stone) flag(lift(x + 1.85, y + 4.75, 20), 14, TEAM_COLORS[team], G.time + b.id);
}

// Casa das Feras (4x4, Era IV+): casa de pedra com três jaulas de arco gradeado, torre do tratador e arena de areia
// cercada por muro com pontas de ferro. As domadas (b.pen) aparecem na arena. IV blocos e ardósia · V pedra lavrada e dourado.
const DEN_SLOTS = [[2.55, 2.15], [1.0, 2.5], [2.0, 3.1], [3.2, 3.1]];
function drawBeastHouse(b) {
  if (b.look !== 'caixas') return drawBeastHouseArt(b, Math.max(4, eraOf(b)));
  const { x, y, team } = b, era = Math.max(4, eraOf(b)), rich = era >= 5, z = cam.zoom, MAT = rich ? ASHLAR : BLOCK, RF = eraRoof(era), IRON = '#2c2f36';
  floor(x, y, 4, 4, SHADOW); floor(x + 0.12, y + 0.12, 3.76, 3.76, '#8b8272'); 
  const c = worldToScreen(x + 2.05, y + 2.55); ellipse(c[0], c[1], 62 * z, 29 * z, '#b59358'); ellipse(c[0], c[1] - 0.6 * z, 58 * z, 27 * z, '#d3b377');   // arena
  for (let k = 0; k < 22; k++) { const p = worldToScreen(x + 0.9 + rnd(k * 2.9) * 2.3, y + 1.9 + rnd(k * 4.3) * 1.4); if (k % 3) ellipse(p[0], p[1], 2.4 * z, 1 * z, k % 2 ? '#c19f62' : '#e2c68c'); else { ctx.strokeStyle = '#a8854b'; ctx.lineWidth = 0.8 * z; stroke([[p[0] - 2 * z, p[1]], [p[0] + 1 * z, p[1] + 1.4 * z]]); stroke([[p[0], p[1] - 0.6 * z], [p[0] + 3 * z, p[1] + 0.8 * z]]); } }   // marcas de garra
  const wall = (x0, y0, x1, y1) => {   // muro com pontas de ferro
    const dx = x1 - x0, dy = y1 - y0, n = Math.round((dx + dy) / 0.22);
    box(x0 - (dx ? 0 : 0.08), y0 - (dy ? 0 : 0.08), dx || 0.16, dy || 0.16, 10, MAT); box(x0 - (dx ? 0 : 0.1), y0 - (dy ? 0 : 0.1), dx || 0.2, dy || 0.2, 1.5, MAT, 10);
    ctx.strokeStyle = IRON; ctx.lineWidth = 1.3 * z; for (let i = 0; i <= n; i++) stroke([lift(x0 + dx * i / n, y0 + dy * i / n, 11.4), lift(x0 + dx * i / n, y0 + dy * i / n, 17)]);
    ctx.lineWidth = 1 * z; stroke([lift(x0, y0, 14), lift(x1, y1, 14)]);
  };
  const pillar = (px, py, h, ball) => { box(px - 0.16, py - 0.16, 0.32, 0.32, h, MAT); box(px - 0.2, py - 0.2, 0.4, 0.4, 2, MAT, h); if (ball) { if (rich) finial(px, py, h + 2); else pyramid(px - 0.16, py - 0.16, 0.32, 0.32, h + 2, 6, RF[0], RF[1]); } };
  wall(x + 0.25, y + 1.6, x + 0.25, y + 3.75);
  // casa das jaulas, no fundo
  const X = x + 0.3, Y = y + 0.3, W = 2.6, D = 1.25, F = Y + D, R = X + W, H = rich ? 30 : 27;
  eraBody(era, X, Y, W, D, H);
  gable(X - 0.12, Y - 0.12, W + 0.24, D + 0.24, H, 15, RF[0], RF[1], eraEnd(era), 'x');
  if (rich) finial(X - 0.12, Y + D / 2, H + 15);
  const arch = (cx, w, h, e, fill, lo = 0) => poly([lift(cx - w, F + e, lo), lift(cx + w, F + e, lo), lift(cx + w, F + e, h), lift(cx + w * 0.6, F + e, h + 3.6), lift(cx, F + e, h + 5), lift(cx - w * 0.6, F + e, h + 3.6), lift(cx - w, F + e, h)], fill);
  for (const [i, o] of [[0.48, 0.3], [1.3, 1.9], [2.12, 2.7]]) {
    const cx = X + i; arch(cx, 0.35, 14, 0.002, rich ? GILT[0] : TIMBER); arch(cx, 0.29, 13.4, 0.003, '#17110e');
    const e = lift(cx + 0.05, F, 6.4); if (o !== 1.9) { ellipse(e[0] - 2 * z, e[1], 1 * z, 0.8 * z, '#ffc83d'); ellipse(e[0] + 2 * z, e[1] + 0.8 * z, 1 * z, 0.8 * z, '#ffc83d'); }   // olhos no escuro
    ctx.strokeStyle = '#7e858f'; ctx.lineWidth = 1.2 * z; for (const k of [-0.2, -0.07, 0.07, 0.2]) stroke([lift(cx + k, F + 0.005, 0), lift(cx + k, F + 0.005, 16.6)]);
    stroke([lift(cx - 0.29, F + 0.005, 8), lift(cx + 0.29, F + 0.005, 8)]);
  }
  banner(X + 0.89, F + 0.006, H - 2, 8, team, rich); banner(X + 1.71, F + 0.006, H - 2, 8, team, rich);
  windowR(R + 0.003, Y + 0.65, 13, 19, 0.2);
  // torre do tratador, no canto direito do fundo
  const TX = x + 2.95, TY = y + 0.25, TH = rich ? 44 : 38;
  box(TX, TY, 0.85, 0.95, TH, MAT); box(TX - 0.05, TY - 0.05, 0.95, 1.05, 2, MAT, TH); if (rich) { panelL(TX, TX + 0.85, TY + 0.952, TH - 3.4, TH - 2.2, GILT[1]); panelR(TX + 0.852, TY, TY + 0.95, TH - 3.4, TH - 2.2, GILT[2]); }
  pyramid(TX - 0.08, TY - 0.08, 1.01, 1.11, TH + 2, rich ? 24 : 18, RF[0], RF[1]);
  windowL(TX + 0.42, TY + 0.953, TH - 14, TH - 7, 0.2); windowR(TX + 0.853, TY + 0.48, TH - 14, TH - 7, 0.2);
  panelL(TX + 0.24, TX + 0.62, TY + 0.952, 0, 11.4, rich ? GILT[0] : TIMBER); panelL(TX + 0.28, TX + 0.58, TY + 0.954, 0, 10.4, '#33231a');
  if (rich) finial(TX + 0.42, TY + 0.47, TH + 26);
  // poste com corrente e cocho de carne na arena
  box(x + 1.72, y + 2.1, 0.14, 0.14, 11, WOOD_DARK); const p0 = lift(x + 1.79, y + 2.2, 8), p1 = lift(x + 1.35, y + 2.45, 0); ctx.strokeStyle = '#6d737c'; ctx.lineWidth = 1.3 * z; ctx.setLineDash([2 * z, 1.2 * z]); stroke([p0, [(p0[0] + p1[0]) / 2, p1[1] - 1 * z], p1]); ctx.setLineDash([]);
  box(x + 3.3, y + 1.55, 0.36, 0.6, 3.4, rich ? MAT : WOOD); { const m = lift(x + 3.48, y + 1.85, 4.4); ellipse(m[0], m[1], 6 * z, 3 * z, '#8f2f28'); ellipse(m[0] - 1.6 * z, m[1] - 0.8 * z, 2.4 * z, 1.2 * z, '#c9564a'); }
  (b.pen || []).map((t, i) => [t, i, ...DEN_SLOTS[i % 4]]).sort((p, q) => p[2] + p[3] - q[2] - q[3]).forEach(([t, i, i1, j1]) => drawPenned(t, team, i, ...worldToScreen(x + i1, y + j1)));
  // frente: muro à direita e, na esquerda, o portão gradeado entre dois pilares
  wall(x + 3.75, y + 1.25, x + 3.75, y + 3.75); wall(x + 0.25, y + 3.75, x + 1.3, y + 3.75); wall(x + 2.7, y + 3.75, x + 3.75, y + 3.75);
  pillar(x + 0.25, y + 3.75, 15, true); pillar(x + 3.75, y + 3.75, 15, true);
  ctx.strokeStyle = IRON; ctx.lineWidth = 1.5 * z; for (let k = 0; k <= 8; k++) stroke([lift(x + 1.5 + k * 0.125, y + 3.76, 0.5), lift(x + 1.5 + k * 0.125, y + 3.76, 14 + Math.sin(k / 8 * Math.PI) * 4)]);
  ctx.lineWidth = 1.9 * z; for (const h of [3, 11]) stroke([lift(x + 1.45, y + 3.76, h), lift(x + 2.55, y + 3.76, h)]);
  pillar(x + 1.35, y + 3.75, 22, true); pillar(x + 2.65, y + 3.75, 22, true);
  for (const q of [1.35, 2.65]) panelL(x + q - 0.1, x + q + 0.1, y + 3.913, 9, 19, TEAM_COLORS[team]);
}

// Aprisco (3x3, Era II+): curral baixo do rebanho, com abrigo aberto no fundo, comedouro de feno, fardos de lã e latões
// de leite. Os guardados (b.pen) aparecem no pátio. II varas trançadas · III muro de pedra seca · IV blocos · V lavrado.
const FOLD_SLOTS = [[0.75, 1.75], [1.65, 1.6], [2.4, 1.95], [1.25, 2.2], [0.6, 2.45], [2.0, 2.4], [1.45, 2.58], [2.5, 1.5]];
function drawFold(b) {
  if (b.look !== 'caixas') return drawFoldArt(b, Math.max(2, eraOf(b)));
  const { x, y, team } = b, era = Math.max(2, eraOf(b)), z = cam.zoom, MAT = era >= 5 ? ASHLAR : era === 4 ? BLOCK : STONE, RF = eraRoof(era);
  floor(x, y, 3, 3, SHADOW); floor(x + 0.12, y + 0.12, 2.76, 2.76, '#8f9a55');
  for (let k = 0; k < 26; k++) { const p = worldToScreen(x + 0.4 + rnd(k * 3.7) * 2.2, y + 1.3 + rnd(k * 6.1) * 1.4); if (k % 2) ellipse(p[0], p[1], 5 * z, 2 * z, k % 4 === 1 ? '#a8925a' : '#7f8c49'); else { ctx.strokeStyle = k % 4 ? '#6f8240' : '#c9b46c'; ctx.lineWidth = 0.9 * z; stroke([[p[0] - 1.5 * z, p[1] - 2 * z], [p[0], p[1]], [p[0] + 1.8 * z, p[1] - 2.4 * z]]); } }
  // cerca: varas trançadas (II) ou muro baixo com tampa (III+)
  const post = (px, py, h) => era === 2 ? box(px - 0.05, py - 0.05, 0.1, 0.1, h, LOG) : (box(px - 0.1, py - 0.1, 0.2, 0.2, h, MAT), box(px - 0.12, py - 0.12, 0.24, 0.24, 1.4, era >= 5 && h > 10 ? GILT : MAT, h));
  const run = (x0, y0, x1, y1) => {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.round((dx + dy) / 0.45));
    if (era >= 3) { box(x0 - (dx ? 0 : 0.07), y0 - (dy ? 0 : 0.07), dx || 0.14, dy || 0.14, 6.5, MAT); box(x0 - (dx ? 0 : 0.09), y0 - (dy ? 0 : 0.09), dx || 0.18, dy || 0.18, 1.3, era === 3 ? DARK_STONE : MAT, 6.5); return; }
    ctx.lineWidth = 1.5 * z;
    for (const [h, c] of [[1.6, '#5f4327'], [3.2, '#8a6539'], [4.8, '#6d4d2c'], [6.4, '#9b7443']]) { ctx.strokeStyle = c; stroke([lift(x0, y0, h), lift(x1, y1, h)]); }
    for (let i = 0; i <= n; i++) post(x0 + dx * i / n, y0 + dy * i / n, 9);
  };
  run(x + 0.2, y + 0.2, x + 2.8, y + 0.2); run(x + 0.2, y + 0.2, x + 0.2, y + 2.8);
  // abrigo: fundo e lado fechados, frente aberta com esteios; cama de palha e lã à vista
  const X = x + 0.35, Y = y + 0.35, W = 1.6, D = 0.85, F = Y + D, R = X + W, H = [0, 0, 12, 13, 14, 15][era], wall = era <= 2 ? WOOD : era === 3 ? PLASTER : MAT;
  floor(X, Y, W, D, '#5b452c'); box(X, Y, W, 0.08, H, wall); box(X, Y, 0.08, D, H, wall);
  for (const [i, c] of [[0.35, '#f3ead3'], [0.72, '#e2d6b8'], [1.12, '#f3ead3']]) { const p = worldToScreen(X + i, Y + 0.45); ellipse(p[0], p[1] - 3 * z, 8 * z, 5.4 * z, '#8d7c5c'); ellipse(p[0], p[1] - 3.6 * z, 7.4 * z, 4.8 * z, c); ellipse(p[0] - 2 * z, p[1] - 5.4 * z, 3.2 * z, 1.8 * z, '#fffaf0'); }   // fardos de lã
  for (const i of [0, W / 2 - 0.05, W - 0.1]) box(X + i, F - 0.1, 0.1, 0.1, H, era >= 4 ? MAT : era === 3 ? WOOD_DARK : LOG);
  gable(X - 0.12, Y - 0.12, W + 0.24, D + 0.24, H, 12, RF[0], RF[1], eraEnd(era), 'x');
  if (era <= 3) { panelL(X, R, F + 0.002, H - 2.2, H, TEAM_COLORS[team]); flag(lift(R, F, H), 20, TEAM_COLORS[team], G.time + b.id); }
  else { panelL(X, R, F + 0.002, H - 1.8, H, era >= 5 ? GILT[1] : TIMBER); banner(X + W / 2, F + 0.004, H, 6.5, team, era >= 5); }
  if (era >= 5) { finial(R + 0.12, Y + D / 2, H + 12); finial(X - 0.12, Y + D / 2, H + 12); }
  // comedouro de feno à direita
  box(x + 2.25, y + 0.45, 0.4, 0.75, 3, era >= 4 ? MAT : WOOD); box(x + 2.29, y + 0.5, 0.32, 0.65, 3.4, HAY, 3);
  // o rebanho, de trás para a frente
  (b.pen || []).map((t, i) => [t, i, ...FOLD_SLOTS[i % 8]]).sort((p, q) => p[2] + p[3] - q[2] - q[3]).forEach(([t, i, i1, j1]) => drawPenned(t, team, i, ...worldToScreen(x + i1, y + j1)));
  // frente: lado direito inteiro e, na esquerda, a cancela no meio
  run(x + 2.8, y + 0.2, x + 2.8, y + 2.8); run(x + 0.2, y + 2.8, x + 1.1, y + 2.8); run(x + 1.9, y + 2.8, x + 2.8, y + 2.8);
  for (const gx of [1.1, 1.9]) post(x + gx, y + 2.8, 12);
  const g0 = lift(x + 1.16, y + 2.81, 1.4), g1 = lift(x + 1.84, y + 2.81, 1.4), up = 6 * z, leaf = () => { stroke([g0, g1]); stroke([[g0[0], g0[1] - up], [g1[0], g1[1] - up]]); stroke([g0, [g1[0], g1[1] - up]]); };
  ctx.strokeStyle = '#3a2616'; ctx.lineWidth = 2.6 * z; leaf(); ctx.strokeStyle = '#b08452'; ctx.lineWidth = 1.5 * z; leaf();
}

// Posto avançado (3x3, Era II+): um povoado pequeno, não uma fortaleza.
// Salão de recebimento no fundo, armazém aberto (depois celeiro com guincho)
// à direita, casinha dos aldeões na frente e poço no pátio, com um mastro
// alto de estandarte (a silhueta de longe). Só tem cerca baixa; a Estacada
// troca a cerca por estacas/muro alto. II tábuas · III enxaimel, varanda e
// telha · IV pedra, celeiro, guincho e sineta · V pedra lavrada e dourado.
function drawOutpost(b) {
  if (b.look !== 'caixas') return drawOutpostArt(b, Math.max(2, eraOf(b)), cityOn(b.team, 'stockade'));
  const { x, y, team } = b, era = Math.max(2, eraOf(b)), z = cam.zoom, stone = era >= 4, stock = cityOn(team, 'stockade');
  const MAT = era >= 5 ? ASHLAR : STONE, RF = eraRoof(era);
  floor(x, y, 3, 3, SHADOW);
  // salão de recebimento (fundo-esquerda)
  const X = x + 0.2, Y = y + 0.2, W = 1.65, D = 1.05, F = Y + D, R = X + W, H = [0, 0, 13, 15, 17, 21][era];
  eraBody(era, X, Y, W, D, H);
  gable(X - 0.1, Y - 0.1, W + 0.2, D + 0.2, H, 12, RF[0], RF[1], eraEnd(era), 'x');
  eraDoor(era, team, X + 0.45, 0.2, F, 9.5);
  windowL(X + 1.05, F + 0.003, 5.5, 9.5, 0.14); windowL(X + 1.4, F + 0.003, 5.5, 9.5, 0.14);
  windowR(R + 0.003, Y + D / 2, 6, 10, 0.14);
  if (era >= 5) { windowL(X + 1.05, F + 0.003, 14.5, 18, 0.14); windowL(X + 1.4, F + 0.003, 14.5, 18, 0.14); }
  // sineta no cume (IV e V): marca o prédio de longe
  if (stone) {
    const bx = X + W / 2 - 0.16, by = Y + D / 2 - 0.16, top = H + 12;
    box(bx, by, 0.32, 0.32, era >= 5 ? 13 : 9, MAT, top);
    pyramid(bx - 0.05, by - 0.05, 0.42, 0.42, top + (era >= 5 ? 13 : 9), 9, RF[0], RF[1]);
    if (era >= 5) finial(bx + 0.16, by + 0.16, top + 22 + 9);
  }
  // armazém (fundo-direita): II–III galpão aberto com sacos e barris · IV–V celeiro com guincho
  const sx = x + 2.0, sy = y + 0.25, sw = 0.8, sd = 0.95;
  const sack = (wx, wy, c = '#d9c49a') => { const p = worldToScreen(wx, wy); ellipse(p[0], p[1] - 3 * z, 4.2 * z, 3.4 * z, c); ellipse(p[0] - z, p[1] - 4.4 * z, 1.9 * z, 1.1 * z, '#efe0bd'); };
  const barrel = (wx, wy) => { box(wx, wy, 0.2, 0.2, 6, WOOD_DARK); box(wx - 0.01, wy - 0.01, 0.22, 0.22, 0.8, ['#6b6f73', '#55595c', '#45484b'], 4.5); };
  if (!stone) {
    const hS = 10;
    for (const [i, j] of [[0, 0], [sw - 0.08, 0]]) box(sx + i, sy + j, 0.08, 0.08, hS, era === 2 ? LOG : WOOD);
    sack(sx + 0.3, sy + 0.45); sack(sx + 0.55, sy + 0.6, '#cfb98a'); barrel(sx + 0.1, sy + 0.55);
    gable(sx - 0.08, sy - 0.06, sw + 0.16, sd + 0.12, hS, 6, RF[0], RF[1], eraEnd(era), 'x');
    for (const [i, j] of [[0, sd - 0.08], [sw - 0.08, sd - 0.08]]) box(sx + i, sy + j, 0.08, 0.08, hS, era === 2 ? LOG : WOOD);
  } else {
    const hG = era >= 5 ? 17 : 14;
    box(sx, sy, sw, sd, hG, MAT);
    if (era >= 5) { panelL(sx, sx + sw, sy + sd + 0.002, hG - 2.4, hG - 1.2, GILT[1]); panelR(sx + sw + 0.002, sy, sy + sd, hG - 2.4, hG - 1.2, GILT[2]); }
    gable(sx - 0.08, sy - 0.06, sw + 0.16, sd + 0.12, hG, 9, RF[0], RF[1], eraEnd(era), 'x');
    panelL(sx + 0.22, sx + 0.58, sy + sd + 0.003, 0, 9, '#33231a');
    panelL(sx + 0.3, sx + 0.5, sy + sd + 0.004, hG - 5, hG - 1.5, '#2a1c12');          // porta do sótão
    // guincho: braço saindo do oitão com corda e caixote
    const a = lift(sx + sw + 0.02, sy + sd * 0.5, hG - 1), c = lift(sx + sw + 0.5, sy + sd * 0.5, hG + 1), r2 = lift(sx + sw + 0.5, sy + sd * 0.5, hG - 9);
    ctx.strokeStyle = '#4a3320'; ctx.lineWidth = 1.8 * z; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
    ctx.lineWidth = 0.8 * z; ctx.strokeStyle = '#8a7a5a'; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(r2[0], r2[1]); ctx.stroke();
    box(sx + sw + 0.43, sy + sd * 0.5 - 0.07, 0.14, 0.14, 4.5, SCAFFOLD, hG - 14);
    sack(sx + 0.15, sy + sd + 0.2); barrel(sx + 0.55, sy + sd + 0.12);
  }
  // varanda de recebimento (III em diante): pequeno pórtico à frente do salão
  if (era >= 3) {
    const px = X + 0.9, py = F, pw = 0.8, pd = 0.45, ph = [0, 0, 0, 7, 8, 9][era];
    for (const [i, j] of [[0, pd - 0.07], [pw - 0.07, pd - 0.07]]) box(px + i, py + j, 0.07, 0.07, ph, era >= 4 ? MAT : WOOD);
    gable(px - 0.06, py - 0.02, pw + 0.12, pd + 0.08, ph, 4, RF[0], RF[1], eraEnd(era), 'x');
  }
  // casa dos aldeões (frente-esquerda): casinha com porta na cor do time
  const cx = x + 0.2, cy = y + 1.8, cw = 0.95, cd = 0.7, cH = [0, 0, 8, 9, 10, 12][era];
  eraBody(era, cx, cy, cw, cd, cH);
  gable(cx - 0.07, cy - 0.07, cw + 0.14, cd + 0.14, cH, 8, RF[0], RF[1], eraEnd(era), 'y');
  eraDoor(era, team, cx + 0.5, 0.13, cy + cd, cH - 3);
  windowR(cx + cw + 0.003, cy + cd / 2, cH - 5, cH - 1.5, 0.12);
  // poço no pátio e pilha de toras / sacos
  const wx = x + 1.75, wy = y + 2.0;
  box(wx, wy, 0.42, 0.42, 5, stone ? MAT : WOOD); box(wx + 0.06, wy + 0.06, 0.3, 0.3, 0.6, '#1d2a33', 5);
  for (const [i, j] of [[0, 0], [0.36, 0]]) box(wx + i, wy + j, 0.06, 0.06, 15, LOG);
  gable(wx - 0.05, wy - 0.02, 0.52, 0.46, 15, 4, RF[0], RF[1], eraEnd(era), 'y');
  box(x + 2.3, y + 1.55, 0.4, 0.22, 3.5, LOG); box(x + 2.3, y + 1.8, 0.4, 0.22, 3.5, LOG); box(x + 2.33, y + 1.67, 0.34, 0.22, 3.5, LOG, 3.5);
  sack(x + 2.35, y + 2.25); sack(x + 2.55, y + 2.4, '#cfb98a'); barrel(x + 2.2, y + 2.1);
  // cerca do pátio: baixa e aberta (frente com vão de portão e lado direito); a Estacada troca por estacas/muro alto
  const FY = y + 2.76, RX = x + 2.76;
  if (!stock) {
    const fm = stone ? MAT : era === 2 ? LOG : WOOD, ph = stone ? 4.5 : 6;
    const seg = (x0, x1) => { for (let i = x0; i <= x1 + 0.01; i += 0.5) box(i, FY, 0.09, 0.09, ph, fm);
      if (!stone) { box(x0, FY, x1 - x0, 0.04, 1, WOOD, 4.2); box(x0, FY, x1 - x0, 0.04, 1, WOOD, 2); } };
    const segR = (y0, y1) => { for (let j = y0; j <= y1 + 0.01; j += 0.5) box(RX, j, 0.09, 0.09, ph, fm);
      if (!stone) { box(RX, y0, 0.04, y1 - y0, 1, WOOD, 4.2); box(RX, y0, 0.04, y1 - y0, 1, WOOD, 2); } };
    if (stone) { box(x + 0.2, FY, 0.95, 0.14, ph, fm); box(x + 1.95, FY, 0.85, 0.14, ph, fm); box(RX, y + 1.3, 0.14, 1.5, ph, fm); }
    else { seg(x + 0.2, x + 1.2); seg(x + 1.9, x + 2.75); segR(y + 1.3, y + 2.75); }
    for (const i of [x + 1.2, x + 1.9]) box(i, FY, 0.1, 0.1, 12, stone ? MAT : fm);   // pilares do portão
  } else {
    const post = [], st = stone ? 0.24 : 0.19, fh = [0, 0, 15, 16, 15, 17][era], pw = stone ? 0.24 : 0.15;
    for (let i = x + 0.22; i < x + 2.9; i += st) if (i < x + 1.0 || i > x + 1.8) post.push([i, FY, 0]);
    for (let j = y + 1.3; j < y + 2.6; j += st) post.push([RX, j, 0]);
    for (const [i, j] of [[x + 0.95, FY], [x + 1.8, FY]]) post.push([i, j, 1]);
    post.sort((p, q) => p[0] + p[1] - q[0] - q[1]);
    for (const [i, j, g] of post) {
      const h = g ? fh + 6 : fh, mat = stone ? MAT : era === 2 ? LOG : WOOD;
      box(i, j, pw, pw, h, mat);
      if (stone && !g && Math.round(i * 10 + j * 10) % 2) box(i, j, pw, pw, 2.5, mat, h);
      if (!stone) pyramid(i, j, pw, pw, h, g ? 6 : 5, ...STAKE_TIP);
    }
  }
  // mastro alto com estandarte grande: o que se vê de longe
  const mx = x + 2.8, my = y + 2.8, mh = [0, 0, 62, 70, 78, 88][era];
  box(mx - 0.04, my - 0.04, 0.08, 0.08, mh, LOG);
  flag(worldToScreen(mx, my), mh, TEAM_COLORS[team], G.time + b.id);
  // estandarte grande pendurado numa trave: lê-se de longe (zoom pequeno)
  const top = lift(mx, my, mh - 6), sw2 = 8 * z, sl = (22 + era * 2) * z, sway = Math.sin(G.time * 1.6 + b.id) * 1.2 * z;
  ctx.fillStyle = '#3a2a1c'; ctx.fillRect(top[0] - sw2 - 1 * z, top[1] - 1 * z, 2 * sw2 + 2 * z, 2 * z);
  poly([[top[0] - sw2, top[1] + z], [top[0] + sw2, top[1] + z], [top[0] + sw2 + sway, top[1] + sl], [top[0] + sway, top[1] + sl - 5 * z], [top[0] - sw2 + sway, top[1] + sl]], TEAM_COLORS[team]);
  if (era >= 4) finial(mx, my, mh + 2);
}

function smoke(sx, sy) {
  const z = cam.zoom;
  for (let i = 0; i < 3; i++) {
    const t = (G.time * 0.6 + i / 3) % 1;
    ctx.fillStyle = `rgba(200,200,200,${0.45 * (1 - t)})`;
    ctx.beginPath(); ctx.arc(sx + Math.sin(t * 6 + i) * 3 * z, sy - (34 + t * 22) * z, (3 + t * 4) * z, 0, Math.PI * 2); ctx.fill();
  }
}

// Ferreiro (2x2, Era II+): oficina baixa de lado, chaminé grossa com fumaça
// (animada, fora do cache), a boca da forja aberta na frente com um brilho
// laranja discreto no chão (parado, dentro do cache), bigorna e tina.
function drawBlacksmith(b) {
  if (b.look !== 'caixas') return drawBlacksmithArt(b, Math.max(2, eraOf(b)));
  const { x, y, team } = b, era = Math.max(2, eraOf(b)), z = cam.zoom;
  floor(x, y, 2, 2, SHADOW);
  const X = x + 0.25, Y = y + 0.3, W = 1.5, D = 1.15, F = Y + D, R = X + W;
  const H = [0, 0, 10, 11, 12, 16][era], chim = H + 17;
  box(X + 0.08, Y + 0.08, 0.34, 0.34, chim, era <= 2 ? SOCLE : era >= 5 ? ASHLAR : DARK_STONE);   // chaminé (fundo)
  eraBody(era, X, Y, W, D, H);
  const RF = eraRoof(era);
  gable(X - 0.1, Y - 0.1, W + 0.2, D + 0.2, H, 9, RF[0], RF[1], eraEnd(era), 'x');
  box(X + 0.08, Y + 0.08, 0.34, 0.34, chim - H - 4, era <= 2 ? SOCLE : era >= 5 ? ASHLAR : DARK_STONE, H + 4);   // chaminé acima do telhado
  if (era >= 5) { finial(R + 0.1, Y + D / 2, H + 9); }
  const [sx, sy] = worldToScreen(X + 0.25, Y + 0.25);
  animated(smoke, sx, sy - (chim - 30) * z);
  // forja: boca escura, brasa laranja e luz no chão
  const g = worldToScreen(X + 0.6, F + 0.25);
  ellipse(g[0], g[1], 14 * z, 5 * z, 'rgba(255,140,60,.18)');
  panelL(X + 0.3, X + 0.9, F + 0.002, 0, 8, '#22160e');
  panelL(X + 0.4, X + 0.8, F + 0.003, 0.5, 4, '#ff8a3a');
  panelL(X + 0.46, X + 0.74, F + 0.004, 0.5, 2, '#ffd27a');
  panelL(X + 0.26, X + 0.94, F + 0.003, 8, 9.4, era <= 3 ? TEAM_COLORS[team] : era >= 5 ? GILT[0] : TIMBER);   // verga
  windowL(X + 1.2, F + 0.003, 5, 8.5, 0.14);
  if (era >= 4) banner(X + 1.2, F + 0.005, H - 1, 6, team, era >= 5);
  // bigorna e tina
  box(x + 1.82, y + 1.2, 0.14, 0.3, 4, ['#3c3f44', '#2c2e32', '#222427']);
  box(x + 1.78, y + 1.1, 0.22, 0.5, 2.5, ['#55595f', '#3c3f44', '#2c2e32'], 4);
  box(x + 1.4, y + 1.7, 0.24, 0.24, 4, WOOD_DARK);
  if (era < 4) { const p = worldToScreen(R - 0.05, Y + 0.1); ctx.fillStyle = TEAM_COLORS[team]; ctx.fillRect(p[0] - 1 * z, p[1] - (H + 1) * z, 5 * z, 7 * z); }   // placa do time
}

// Capela (2x2, Era III+): nave (cumeeira em x) e torre do sino com cruz; em
// volta, um brilho suave mostra a área de cura. III reboco e telha · IV pedra
// e ardósia, flecha alta · V pedra lavrada, rosácea e cruz dourada.
function drawChapel(b) {
  if (b.look !== 'caixas') return drawChapelArt(b, Math.max(3, eraOf(b)));
  const { x, y, team } = b, era = Math.max(3, eraOf(b)), z = cam.zoom;
  floor(x, y, 2, 2, SHADOW);
  floor(x + 0.1, y + 0.1, 1.8, 1.8, 'rgba(190,230,170,.35)');
  const TH = [0, 0, 0, 38, 42, 48][era], spire = [0, 0, 0, 14, 22, 24][era];
  const towerM = era === 3 ? PLASTER : era >= 5 ? ASHLAR : STONE;
  box(x + 0.25, y + 0.1, 0.55, 0.55, TH, towerM);                          // torre do sino (fundo)
  if (era === 3) halfTimber(x + 0.25, y + 0.1, 0.55, 0.55, TH - 10, TH);
  panelL(x + 0.42, x + 0.63, y + 0.65 + 0.002, TH - 9, TH - 3, '#2a221c');   // sineira
  const RT = eraRoof(era);
  pyramid(x + 0.2, y + 0.05, 0.65, 0.65, TH, spire, RT[0], RT[1]);
  const X = x + 0.2, Y = y + 0.55, W = 1.6, D = 1.2, F = Y + D, R = X + W;
  const H = [0, 0, 0, 16, 18, 20][era];
  if (era === 3) { box(X, Y, W, D, 4, SOCLE); box(X + 0.02, Y + 0.02, W - 0.04, D - 0.04, H - 4, PLASTER, 4); }
  else eraBody(era, X, Y, W, D, H);
  gable(X - 0.08, Y - 0.08, W + 0.16, D + 0.16, H, 14, RT[0], RT[1], eraEnd(era), 'x');
  eraDoor(era, team, X + 0.8, 0.16, F, 11);
  for (const c of [X + 0.35, X + 1.25]) windowL(c, F + 0.003, 7, 13, 0.1);
  const [wx, wy] = worldToScreen(R, Y + D / 2);                              // vitral redondo no oitão
  if (era >= 5) { ctx.fillStyle = GILT[1]; ctx.beginPath(); ctx.arc(wx, wy - 14 * z, 4.6 * z, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#8fd0ff'; ctx.beginPath(); ctx.arc(wx, wy - 14 * z, (era >= 5 ? 3.6 : 3.2) * z, 0, Math.PI * 2); ctx.fill();
  if (era >= 4) banner(X + 1.25, F + 0.004, H - 1, 7, team, era >= 5);
  const [cx, cy] = worldToScreen(x + 0.525, y + 0.375), top = cy - (TH + spire + 2) * z;
  ctx.strokeStyle = era >= 5 ? GILT[0] : '#e9d9a6'; ctx.lineWidth = 1.8 * z;   // cruz
  ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx, top - 10 * z); ctx.moveTo(cx - 3.5 * z, top - 7 * z); ctx.lineTo(cx + 3.5 * z, top - 7 * z); ctx.stroke();
  if (era < 4) flag(lift(R + 0.08, Y + D / 2, H + 14), 9, TEAM_COLORS[team], G.time + b.id);
}

// Templo (3x3, Era IV+): desenho próprio, sem peças da Capela.
const VITRAL = ['#3f7fd0', '#d05a48', '#e6b840', '#4fae7a'];
// Janela ogival com vitral colorido: na face esquerda (side 'L', plano y = f) ou direita ('R', plano x = f)
function ogive(side, f, c, h0, h1, w, frame, glass) {
  const P = (d, h) => side === 'L' ? lift(c + d, f, h) : lift(f, c + d, h), arch = (hw, a, b, tip) => [P(-hw, a), P(hw, a), P(hw, b), P(hw * 0.6, b + tip * 0.62), P(0, b + tip), P(-hw * 0.6, b + tip * 0.62), P(-hw, b)];
  poly(arch(w / 2 + 0.045, h0 - 1.2, h1, 6.4), frame);
  poly(arch(w / 2, h0, h1, 5), '#22303f');
  if (glass) { const n = 3, k = (h1 - h0) / n; for (let i = 0; i < n; i++) for (const e of [-1, 1]) poly([P(e * w * 0.07, h0 + i * k + 0.6), P(e * w * 0.42, h0 + i * k + 0.6), P(e * w * 0.42, h0 + (i + 1) * k), P(e * w * 0.07, h0 + (i + 1) * k)], VITRAL[(i + (e > 0 ? 1 : 0) + glass) % 4]); }
}
// Rosácea no plano da face esquerda (r em px no zoom 1)
function roseL(cx, yf, h, r, rim) {
  const P = (a, k) => lift(cx + Math.cos(a) * r * k / 32, yf, h + Math.sin(a) * r * k), ring = k => Array.from({ length: 20 }, (_, i) => P(i / 20 * Math.PI * 2, k));
  poly(ring(1.22), rim); poly(ring(1), '#22303f');
  for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI * 2; poly([P(t - 0.3, 0.36), P(t - 0.33, 0.88), P(t + 0.33, 0.88), P(t + 0.3, 0.36)], VITRAL[i % 4]); }
  poly(ring(0.27), GILT[0]);
}
// Catedral (escolha do Gabriel, 22/12): nave altíssima de frente, duas torres com flechas, rosácea, vitrais e contrafortes
function drawTemple(b) {
  if (b.look === 'cupola') return drawTempleCupola(b);
  if (b.look !== 'caixas') return drawTempleArt(b, Math.max(4, eraOf(b)));
  const { x, y, team } = b, era = Math.max(4, eraOf(b)), V = era >= 5, M = V ? ASHLAR : BLOCK, RF = SLATE_ROOF, trim = V ? GILT[1] : '#d8d3c6';
  floor(x, y, 3, 3, SHADOW);
  box(x + 0.12, y + 0.12, 2.76, 2.7, 3, SOCLE);
  const NH = V ? 52 : 46, AH = V ? 25 : 22, TH = V ? 82 : 70, SP = V ? 40 : 32;
  box(x + 0.3, y + 0.35, 0.6, 1.8, AH, M, 3);                                           // nave lateral de trás
  box(x + 0.85, y + 0.3, 1.3, 2.2, NH, M, 3);                                           // nave central
  for (const c of [0.72, 1.2, 1.68]) ogive('R', x + 2.153, y + c, AH + 14, NH - 5, 0.2, trim, 2);
  gable(x + 0.77, y + 0.22, 1.46, 2.34, NH + 3, V ? 27 : 24, RF[0], RF[1], M[1], 'y');
  box(x + 2.15, y + 0.35, 0.55, 1.8, AH, M, 3);                                         // nave lateral da frente
  poly([lift(x + 2.78, y + 0.3, AH + 2), lift(x + 2.78, y + 2.2, AH + 2), lift(x + 2.13, y + 2.2, AH + 13), lift(x + 2.13, y + 0.3, AH + 13)], RF[1]);
  for (const c of [0.72, 1.2, 1.68]) ogive('R', x + 2.703, y + c, 8, AH - 7, 0.22, trim, 1);
  for (const c of [0.4, 0.9, 1.38, 1.86]) {                                             // contrafortes com pináculo
    box(x + 2.7, y + c, 0.16, 0.13, AH + 1, M, 0); pyramid(x + 2.68, y + c - 0.02, 0.2, 0.17, AH + 1, V ? 11 : 7, V ? GILT[1] : M[1], V ? GILT[2] : M[2]);
  }
  const tower = tx => {
    const ty = y + 2.03, w = 0.78;
    let h0 = 2;                                                                           // andares empilhados com cornija
    for (const k of [0.36, 0.68, 1]) { box(tx, ty, w, w, TH * k - h0, M, h0); h0 = TH * k; if (k < 1) { box(tx - 0.035, ty - 0.035, w + 0.07, w + 0.07, 2, M, h0); h0 += 2; } }
    box(tx - 0.05, ty - 0.05, w + 0.1, w + 0.1, 3, V ? GILT : M, TH);
    ogive('L', ty + w + 0.004, tx + w / 2, 10, 20, 0.2, trim, 3);
    ogive('R', tx + w + 0.004, ty + w / 2, 10, 20, 0.2, trim, 2);
    for (const c of [0.25, 0.53]) { ogive('L', ty + w + 0.004, tx + c, TH * 0.72, TH - 10, 0.13, trim); ogive('R', tx + w + 0.004, ty + c, TH * 0.72, TH - 10, 0.13, trim); }
    banner(tx + w / 2, ty + w + 0.04, TH * 0.66, 9, team, V);
    pyramid(tx + 0.03, ty + 0.03, w - 0.06, w - 0.06, TH + 3, SP, RF[0], RF[1]);
    for (const [cx, cy] of [[0, 0], [w - 0.12, 0], [0, w - 0.12], [w - 0.12, w - 0.12]]) pyramid(tx + cx, ty + cy, 0.14, 0.14, TH + 3, 10, V ? GILT[1] : M[1], V ? GILT[2] : M[2]);
    finial(tx + w / 2, ty + w / 2, TH + SP + 3);
  };
  tower(x + 0.16);
  const F = y + 2.504, C = x + 1.5;                                                      // fachada entre as torres
  roseL(C, F, V ? 45 : 40, V ? 11 : 10, trim);
  for (let i = 0; i < 3; i++) ogive('L', F + i * 0.002, C, 3, 17 - i * 1.5, 0.62 - i * 0.14, i === 1 ? '#6d675d' : trim);   // portal em arcos
  for (let i = 0; i < 3; i++) box(x + 1.0, y + 2.52 + i * 0.14, 1.0, 0.14, 3 - i, M);   // degraus
  tower(x + 2.06);
}

// GUARDADO, fora da partida (Gabriel, 22/12: gostou e pode reaproveitar em outro prédio). Só aparece no Debug
// construções (`look: 'cupola'`, seção Designs antigos). Cúpula: planta em cruz sobre plataforma, tambor com janelas, cúpula alta de cobre e pórtico de colunas
const COPPER = ['#5c9a88', '#a8d6c5', '#3a6d60'], COPPER_ROOF = roof('#5c9a88', '#437a6b', 'slate');
function drawTempleCupola(b) {
  const { x, y, team } = b, era = Math.max(4, eraOf(b)), V = era >= 5, z = cam.zoom, M = V ? ASHLAR : BLOCK, trim = V ? GILT[1] : '#d8d3c6', RF = COPPER_ROOF;
  floor(x, y, 3, 3, SHADOW);
  box(x + 0.08, y + 0.08, 2.84, 2.84, 3, SOCLE); box(x + 0.22, y + 0.22, 2.56, 2.5, 3, M, 3);
  const cx = x + 1.5, cy = y + 1.4, H = V ? 28 : 25, CH = V ? 42 : 36, r = 0.66;
  const cupola = (px, py, h, k) => { box(px - 0.2, py - 0.2, 0.4, 0.4, h - 6, M, 6); box(px - 0.17 * k, py - 0.17 * k, 0.34 * k, 0.34 * k, 9, M, h); dome(px, py, h + 9, 0.21 * k, ...COPPER, 1.1); finial(px, py, h + 9 + 10 * k); };
  box(x + 1.0, y + 0.3, 1.0, 0.6, H, M, 6); gable(x + 0.94, y + 0.24, 1.12, 0.7, H + 6, 12, RF[0], RF[1], M[1], 'y');      // braço de trás
  box(x + 0.35, y + 0.9, 0.6, 1.0, H, M, 6); gable(x + 0.29, y + 0.84, 0.7, 1.12, H + 6, 12, RF[0], RF[1], M[1], 'x');     // braço esquerdo
  ogive('L', y + 1.904, x + 0.62, 13, H - 4, 0.24, trim, 1);
  if (V) cupola(x + 0.62, y + 0.62, 24, 1);
  box(cx - 0.68, cy - 0.68, 1.36, 1.36, CH, M, 6); box(cx - 0.73, cy - 0.73, 1.46, 1.46, 2.5, V ? GILT : M, CH + 4);        // corpo central
  const [hw, hh] = tileHalf(), rx = r * hw * 1.414, ry = r * hh * 1.414, d0 = lift(cx, cy, CH + 6.5), DH = V ? 17 : 13;        // tambor redondo
  const drum = (k, h0, h1, fill) => { const p = lift(cx, cy, 0); ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(p[0], p[1] - h0 * z, rx * k, ry * k, 0, 0, Math.PI); ctx.ellipse(p[0], p[1] - h1 * z, rx * k, ry * k, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); };
  const b0 = CH + 6.5, g = ctx.createLinearGradient(d0[0] - rx, 0, d0[0] + rx, 0); g.addColorStop(0, M[1]); g.addColorStop(0.35, M[0]); g.addColorStop(1, M[2]);
  drum(1, b0, b0 + DH, g);
  for (let i = 0; i < 7; i++) { const a = Math.PI * (0.1 + i * 0.8 / 6), px = d0[0] - Math.cos(a) * rx, py = d0[1] + Math.sin(a) * ry, w = 3.1 * Math.max(0.45, Math.sin(a)) * z; ctx.fillStyle = '#22303f'; ctx.beginPath(); ctx.roundRect(px - w / 2, py - (DH - 3) * z, w, (DH - 6) * z, [w / 2, w / 2, 0, 0]); ctx.fill(); }
  drum(1.09, b0 + DH - 2, b0 + DH + 0.5, V ? GILT[1] : trim);
  dome(cx, cy, b0 + DH, r * 0.99, ...COPPER, 1.18);
  const top = b0 + DH, up = rx * 1.18;                                                   // nervuras da cúpula e lanternim
  const dp = lift(cx, cy, top); ctx.strokeStyle = V ? 'rgba(233,185,58,.85)' : 'rgba(35,70,60,.55)'; ctx.lineWidth = 1.1 * z;
  for (const k of [-0.72, -0.3, 0.3, 0.72]) { ctx.beginPath(); ctx.ellipse(dp[0], dp[1], Math.abs(k) * rx, up, 0, k < 0 ? Math.PI : Math.PI * 1.5, k < 0 ? Math.PI * 1.5 : Math.PI * 2); ctx.stroke(); }
  const LT = top + up / z - 1; box(cx - 0.12, cy - 0.12, 0.24, 0.24, 9, V ? GILT : M, LT); dome(cx, cy, LT + 9, 0.17, ...COPPER, 1.2); finial(cx, cy, LT + 17);
  if (V) cupola(x + 2.38, y + 0.62, 24, 1);
  box(x + 2.05, y + 0.9, 0.6, 1.0, H, M, 6); gable(x + 2.0, y + 0.84, 0.72, 1.12, H + 6, 12, RF[0], RF[1], M[2], 'x');     // braço direito
  ogive('R', x + 2.654, y + 1.4, 13, H - 2, 0.34, trim, 2);
  if (V) cupola(x + 0.62, y + 2.2, 24, 1);
  // pórtico: parede do fundo, porta, 4 colunas e frontão
  box(x + 0.95, y + 1.9, 1.1, 0.42, H, M, 6);
  panelL(cx - 0.2, cx + 0.2, y + 2.324, 6, 21, trim); panelL(cx - 0.155, cx + 0.155, y + 2.326, 6, 19.5, '#33231a');
  for (let i = 0; i < 4; i++) { const c = x + 0.96 + i * 0.32; box(c - 0.02, y + 2.56, 0.16, 0.16, 2, M, 6); box(c, y + 2.58, 0.12, 0.12, H - 4, PLASTER, 8); box(c - 0.02, y + 2.56, 0.16, 0.16, 2, V ? GILT : M, H + 3); }
  box(x + 0.88, y + 1.95, 1.24, 0.82, 3, M, H + 5);
  gable(x + 0.84, y + 1.9, 1.32, 0.9, H + 8, 14, RF[0], RF[1], V ? ASHLAR[1] : STONE[1], 'y');
  const sh = (hw2, h0, h1, fill) => poly([lift(cx - hw2, y + 2.806, h0), lift(cx + hw2, y + 2.806, h0), lift(cx, y + 2.806, h1)], fill);
  sh(0.4, H + 9.5, H + 18.5, TEAM_COLORS[team]); roseL(cx, y + 2.808, H + 12.6, 2.2, GILT[0]);   // frontão do time com medalhão
  if (V) cupola(x + 2.38, y + 2.2, 24, 1);
  for (const c of [x + 0.62, x + 2.38]) banner(c, y + 2.725, 22, 7, team, V);
  for (let i = 0; i < 3; i++) box(x + 0.85 - i * 0.08, y + 2.72 + i * 0.09, 1.3 + i * 0.16, 0.09, 6 - i * 1.8, M);   // escadaria
}

// Torre (1x1, Era II+): II vigia de madeira sobre pernas · III base de pedra
// e guarita de enxaimel com telha · IV pedra com ameias e ardósia · V pedra
// lavrada com cornija e remate dourado. O telhado deixou de ser da cor do
// time: ela vai na bandeirinha (II–III) e no estandarte (IV–V).
// Torre de vigia (1x1, Era II+): alta e fina, sem ameias de tiro; a cabine de vigia no alto
// e a bandeira do time. Atalaia alta/Luneta (visão) e Sino de alarme aparecem no desenho.
function drawWatch(b) {
  if (b.look !== 'caixas') return drawWatchArt(b, Math.max(2, eraOf(b)));
  const { x, y, team } = b, era = Math.max(2, eraOf(b)), z = cam.zoom, cx0 = x + 0.5;
  const [cx, cy] = worldToScreen(cx0, y + 0.5), tier = cityOn(team, 'spyglass') ? 3 : cityOn(team, 'lookout') ? 2 : 1, bell = cityOn(team, 'bell');
  floor(x, y, 1, 1, SHADOW);
  let top;   // altura da plataforma de vigia
  if (era === 2) {
    top = 54;
    for (const [i, j] of [[0.22, 0.22], [0.68, 0.22], [0.22, 0.68], [0.68, 0.68]]) box(x + i, y + j, 0.1, 0.1, top, LOG);
    const a = lift(x + 0.27, y + 0.73, 6), c = lift(x + 0.73, y + 0.73, 30), a2 = lift(x + 0.73, y + 0.73, 6), c2 = lift(x + 0.27, y + 0.73, 30);
    ctx.strokeStyle = '#5e4228'; ctx.lineWidth = 1.3 * z; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.moveTo(a2[0], a2[1]); ctx.lineTo(c2[0], c2[1]); ctx.stroke();
    box(x + 0.14, y + 0.14, 0.72, 0.72, 3, WOOD, top);
    box(x + 0.16, y + 0.16, 0.68, 0.68, 6, WOOD, top + 3);                  // guarda-corpo
    for (const [i, j] of [[0.16, 0.16], [0.76, 0.16], [0.16, 0.76], [0.76, 0.76]]) box(x + i, y + j, 0.08, 0.08, 13, LOG, top + 3);
    pyramid(x + 0.1, y + 0.1, 0.8, 0.8, top + 16, 12, SHINGLE[0], SHINGLE[1]);
  } else if (era === 3) {
    top = 50;
    box(x + 0.26, y + 0.26, 0.48, 0.48, top, STONE);
    box(x + 0.18, y + 0.18, 0.64, 0.64, 14, PLASTER, top);                  // cabine de vigia
    halfTimber(x + 0.18, y + 0.18, 0.64, 0.64, top, top + 14);
    panelL(x + 0.36, x + 0.64, y + 0.82 + 0.003, top + 4, top + 11, '#2a221c');
    pyramid(x + 0.1, y + 0.1, 0.8, 0.8, top + 14, 14, TILE_ROOF[0], TILE_ROOF[1]);
  } else {
    const rich = era >= 5, M = rich ? ASHLAR : BLOCK;
    top = rich ? 66 : 60;
    box(x + 0.18, y + 0.18, 0.64, 0.64, 8, rich ? SOCLE : DARK_STONE);       // soco
    box(x + 0.26, y + 0.26, 0.48, 0.48, top - 8, M, 8);
    if (rich) for (let k = 0; k < 2; k++) box(x + 0.22, y + 0.22, 0.56, 0.56, 1.4, M, top - 6 + k * 2.4);
    box(x + 0.16, y + 0.16, 0.68, 0.68, 4, M, top);                          // plataforma
    for (const [i, j] of [[0.16, 0.16], [0.7, 0.16], [0.16, 0.7], [0.7, 0.7]]) box(x + i, y + j, 0.14, 0.14, 5, M, top + 4);   // quatro pilares abertos
    pyramid(x + 0.1, y + 0.1, 0.8, 0.8, top + 9, rich ? 22 : 16, SLATE_ROOF[0], SLATE_ROOF[1]);
    doorway([x + 0.38, y + 0.74 + 0.003], [x + 0.62, y + 0.74 + 0.003], 7, '#2a221c');
  }
  if (bell) box(x + 0.84, y + 0.44, 0.1, 0.12, 7, GILT, top - 2);             // Sino de alarme pendurado fora da cabine
  if (tier >= 3) { const p = lift(x + 0.3, y + 0.9, top + 3); ctx.strokeStyle = GILT[0]; ctx.lineWidth = 2 * z; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + 9 * z, p[1] - 5 * z); ctx.stroke(); }   // Luneta
  flag([cx, cy - (top + (era <= 3 ? 34 : era === 4 ? 31 : 37)) * z], 10, TEAM_COLORS[team], G.time + b.id);
}

function drawTower(b) {
  if (b.look !== 'caixas') return drawTowerArt(b, Math.max(2, eraOf(b)), masonryLevel(b));
  const { x, y, team } = b, era = Math.max(2, eraOf(b)), z = cam.zoom;
  floor(x, y, 1, 1, SHADOW);
  const [cx, cy] = worldToScreen(x + 0.5, y + 0.5);
  if (era === 2) {
    const leg = (i, j) => box(x + i, y + j, 0.1, 0.1, 34, LOG);
    leg(0.18, 0.18); leg(0.72, 0.18); leg(0.18, 0.72);
    const a = lift(x + 0.23, y + 0.77, 4), c = lift(x + 0.77, y + 0.77, 28), a2 = lift(x + 0.77, y + 0.77, 4), c2 = lift(x + 0.23, y + 0.77, 28);
    leg(0.72, 0.72);
    ctx.strokeStyle = '#5e4228'; ctx.lineWidth = 1.3 * z; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.moveTo(a2[0], a2[1]); ctx.lineTo(c2[0], c2[1]); ctx.stroke();
    box(x + 0.1, y + 0.1, 0.8, 0.8, 3, WOOD, 34);                         // plataforma
    box(x + 0.12, y + 0.12, 0.76, 0.76, 7, WOOD, 37);                      // parapeito
    if (hasSlits(b)) slitsBoth(x + 0.12, y + 0.12, x + 0.88, y + 0.88, 38.5, 42.5, 2);   // Seteiras: frestas no parapeito
    for (const [i, j] of [[0.12, 0.12], [0.8, 0.12], [0.12, 0.8], [0.8, 0.8]]) box(x + i, y + j, 0.08, 0.08, 9, LOG, 44);
    pyramid(x + 0.05, y + 0.05, 0.9, 0.9, 53, 12, SHINGLE[0], SHINGLE[1]);
    flag([cx, cy - 66 * z], 10, TEAM_COLORS[team], G.time + b.id);
    return;
  }
  if (era === 3) {
    box(x + 0.15, y + 0.15, 0.7, 0.7, 30, STONE);
    if (hasSlits(b)) slitsBoth(x + 0.15, y + 0.15, x + 0.85, y + 0.85, 13, 22, 2);      // Seteiras
    box(x + 0.1, y + 0.1, 0.8, 0.8, 14, PLASTER, 30);                       // guarita
    halfTimber(x + 0.1, y + 0.1, 0.8, 0.8, 30, 44);
    panelL(x + 0.36, x + 0.64, y + 0.9 + 0.003, 34, 39, '#2a221c');
    pyramid(x + 0.03, y + 0.03, 0.94, 0.94, 44, 16, TILE_ROOF[0], TILE_ROOF[1]);
    doorway([x + 0.35, y + 0.86], [x + 0.62, y + 0.86], 7, '#2a221c');
    flag([cx, cy - 66 * z], 10, TEAM_COLORS[team], G.time + b.id);
    return;
  }
  if (era >= 5) { drawTowerV(b); return; }
  const M = STONE;
  box(x + 0.15, y + 0.15, 0.7, 0.7, 40, M);
  if (hasSlits(b)) slitsBoth(x + 0.15, y + 0.15, x + 0.85, y + 0.85, 26, 35, 2);      // Seteiras
  box(x + 0.08, y + 0.08, 0.84, 0.84, 6, M, 40);                            // plataforma
  for (const [i, j] of [[0.08, 0.08], [0.72, 0.08], [0.08, 0.72], [0.72, 0.72]])
    box(x + i, y + j, 0.2, 0.2, 5, M, 46);                                  // ameias
  doorway([x + 0.35, y + 0.86], [x + 0.62, y + 0.86], 7, '#2a221c');
  pyramid(x + 0.05, y + 0.05, 0.9, 0.9, 51, 14, SLATE_ROOF[0], SLATE_ROOF[1]);
  banner(x + 0.5, y + 0.85 + 0.004, 38, 12, team, false);
}

// Torre da Era V (refeita a pedido do Gabriel: a antiga tinha um degrau claro
// no meio do corpo e um vão entre as ameias e o telhado, que pareciam buraco).
// Corpo inteiriço de pedra lavrada sobre soco, friso dourado pintado na face
// (sem degrau), mata-cães, parapeito fechado com ameias e um coruchéu de
// ardósia recuado no meio, com remate dourado. Mesmo lote 1x1.
function drawTowerV(b) {
  const { x, y, team } = b, M = ASHLAR;
  box(x + 0.1, y + 0.1, 0.8, 0.8, 8, SOCLE);                                 // soco
  box(x + 0.15, y + 0.15, 0.7, 0.7, 34, M, 8);                               // corpo
  panelL(x + 0.15, x + 0.85, y + 0.853, 23, 24.2, GILT[0]); panelR(x + 0.853, y + 0.15, y + 0.85, 23, 24.2, GILT[1]);   // friso dourado
  if (hasSlits(b)) slitsBoth(x + 0.15, y + 0.15, x + 0.85, y + 0.85, 27, 36, 2);      // Seteiras
  for (let k = 0; k < 3; k++) box(x + 0.13 - k * 0.025, y + 0.13 - k * 0.025, 0.74 + k * 0.05, 0.74 + k * 0.05, 1.4, M, 42 + k * 1.4);   // mata-cães em degraus
  box(x + 0.06, y + 0.06, 0.88, 0.88, 6, M, 46.2);                          // parapeito fechado
  for (const [i, j] of [[0.06, 0.06], [0.42, 0.06], [0.76, 0.06], [0.06, 0.42], [0.06, 0.76], [0.76, 0.42], [0.76, 0.76], [0.42, 0.76]])
    box(x + i, y + j, 0.18, 0.18, 5, M, 52.2);                               // ameias
  box(x + 0.25, y + 0.25, 0.5, 0.5, 9, M, 52.2);                             // tambor do coruchéu
  pyramid(x + 0.2, y + 0.2, 0.6, 0.6, 61.2, 26, SLATE_ROOF[0], SLATE_ROOF[1]);     // coruchéu alto (não confunde com a Balista)
  finial(x + 0.5, y + 0.5, 87.2);
  doorway([x + 0.36, y + 0.86], [x + 0.62, y + 0.86], 8, '#2a221c');
  banner(x + 0.5, y + 0.85 + 0.004, 40, 12, team, true);
}

// Torre de pedra (1x1, Era IV+): mais larga e alta, topo com ameias e
// estandarte. V: pedra lavrada, soco, mata-cães sob as ameias e barra dourada.
function drawStoneTower(b) {
  if (b.look !== 'caixas') return drawBallistaArt(b, Math.max(4, eraOf(b)), masonryLevel(b));
  const { x, y, team } = b, rich = eraOf(b) >= 5, M = rich ? ASHLAR : STONE;
  floor(x, y, 1, 1, SHADOW);
  box(x + 0.06, y + 0.06, 0.88, 0.88, 12, rich ? SOCLE : DARK_STONE);     // base mais larga
  box(x + 0.12, y + 0.12, 0.76, 0.76, 44, M, 12);
  if (rich) for (let k = 0; k < 3; k++) box(x + 0.05, y + 0.05, 0.9, 0.9, 1.4, M, 49 + k * 2.4);   // mata-cães em degraus
  box(x + 0.02, y + 0.02, 0.96, 0.96, 6, M, 56);                             // plataforma
  for (const [i, j] of [[0.02, 0.02], [0.4, 0.02], [0.78, 0.02], [0.02, 0.4], [0.02, 0.78], [0.78, 0.4], [0.78, 0.78]])
    box(x + i, y + j, 0.2, 0.2, 7, M, 62);                                   // ameias (a da frente vira vão para o virote)
  ballista(x, y, 62);
  doorway([x + 0.36, y + 0.88], [x + 0.64, y + 0.88], 9, '#2a221c');
  panelL(x + 0.46, x + 0.54, y + 0.88 + 0.002, 26, 34, '#1f1a16');          // seteira
  if (hasSlits(b)) slitsBoth(x + 0.12, y + 0.12, x + 0.88, y + 0.88, 38, 47, 2);   // Seteiras: fileira de cima nas duas faces
  bannerOn(true, x + 0.88 + 0.004, y + 0.5, 50, 17, team, rich);
}

// Balista no topo da torre, apontada para a frente (+y), saindo pelo vão das ameias
const BOW = faces('#6b4a2b', 'wood');
function ballista(x, y, z) {
  box(x + 0.4, y + 0.36, 0.2, 0.2, 9, WOOD_DARK, z);                         // pino giratório (acima das ameias)
  box(x + 0.41, y + 0.12, 0.18, 0.86, 3.5, WOOD_DARK, z + 9);                   // coronha
  box(x + 0.04, y + 0.7, 0.92, 0.1, 3, BOW, z + 10);                         // arco
  box(x + 0.0, y + 0.6, 0.08, 0.12, 3, IRON_TIP, z + 10); box(x + 0.92, y + 0.6, 0.08, 0.12, 3, IRON_TIP, z + 10);   // pontas do arco
  box(x + 0.475, y + 0.2, 0.05, 0.96, 1.4, ROPE, z + 12.5);                 // virote
  box(x + 0.44, y + 1.12, 0.12, 0.12, 2, IRON_TIP, z + 12.3);                // ponta de ferro
}

// Oficina de cerco (3x3, Era IV+): galpão aberto com paredes de pedra atrás,
// telhado de ardósia no canto e a máquina em obra no pátio (IV catapulta,
// V bombarda). Estandarte do time na parede do fundo.
const BRONZE = faces('#9a7440');
function drawSiegeWorkshop(b) {
  if (b.look !== 'caixas') return drawSiegeArt(b, Math.max(b.look === 'iv' ? 4 : 3, eraOf(b)));   // 'iv' = o desenho antigo da Era III (Debug vitrine)
  const { x, y, team } = b, rich = eraOf(b) >= 5, M = rich ? ASHLAR : STONE, z = cam.zoom;
  floor(x, y, 3, 3, SHADOW);
  floor(x + 0.15, y + 0.15, 2.7, 2.7, 'rgba(120,92,58,.55)');
  box(x + 0.2, y + 0.2, 2.6, 0.25, 18, M);                            // parede de trás
  box(x + 0.2, y + 0.45, 0.25, 2.35, 18, M);
  if (rich) { box(x + 0.17, y + 0.17, 2.66, 0.31, 1.3, M, 16.7); box(x + 0.17, y + 0.45, 0.31, 2.38, 1.3, M, 16.7); }
  box(x + 2.1, y + 2.3, 0.6, 0.35, 6, SCAFFOLD);                     // toras
  box(x + 2.15, y + 2.32, 0.5, 0.3, 5, SCAFFOLD, 6);
  box(x + 1.35, y + 0.45, 0.15, 0.15, 24, WOOD); box(x + 0.45, y + 1.35, 0.15, 0.15, 24, WOOD);   // pilares
  pyramid(x + 0.05, y + 0.05, 1.6, 1.6, 24, 16, SLATE_ROOF[0], SLATE_ROOF[1]);   // telhado só no canto de trás
  if (rich) finial(x + 0.85, y + 0.85, 40);
  banner(x + 2.2, y + 0.45 + 0.004, 16, 9, team, rich);
  if (!rich) {
    box(x + 1.3, y + 1.6, 1.3, 0.35, 5, WOOD);                          // catapulta em obra no pátio
    box(x + 1.85, y + 1.6, 0.2, 0.35, 18, WOOD, 5);
    box(x + 1.1, y + 1.72, 1.7, 0.12, 3, ['#6b4a2b', '#5a3b22', '#4a3018'], 21);
    box(x + 1.15, y + 1.66, 0.3, 0.25, 4, STONE, 24);
    box(x + 0.5, y + 2.4, 0.9, 0.3, 5, DARK_STONE); box(x + 0.6, y + 2.42, 0.7, 0.26, 4, DARK_STONE, 5);   // pedras de munição
  } else {
    box(x + 1.35, y + 1.62, 1.1, 0.32, 4, WOOD);                        // reparo da bombarda
    for (const wx of [1.5, 2.25]) { const p = worldToScreen(x + wx, y + 1.96); ellipse(p[0], p[1] - 3 * z, 3.4 * z, 3.4 * z, '#4a3320'); }
    box(x + 1.2, y + 1.66, 1.3, 0.24, 4.5, BRONZE, 4);                  // cano de bronze
    box(x + 1.14, y + 1.63, 0.1, 0.3, 5.5, BRONZE, 3.5);                // boca
    for (const [i, j] of [[0.7, 2.5], [0.9, 2.55], [0.8, 2.38]]) { const p = worldToScreen(x + i, y + j); ellipse(p[0], p[1] - 2.2 * z, 2.6 * z, 2.4 * z, '#2c2e32'); }   // balas
  }
}

// =====================================================================
// DANO E RUÍNA (Etapa 6B). Nível pela vida: 0 inteiro (> 75%), 1
// danificado (≤ 75%), 2 muito danificado (≤ 40%). Rachaduras e entulho
// ficam no cache (o nível entra na buildingSig); fogo (madeira e palha,
// Eras I–III) e fumaça (pedra, IV–V e prédios de pedra) são animados por
// cima da imagem (animated) e não aparecem numa lembrança da névoa.
// Muralha e portão: só rachadura e entulho. Ruína: efeito de 10 s, só
// desenho (kill em entities.js), visto só onde há visão.
// =====================================================================
export function damageLevel(b) {
  if (b.progress < 1 || !b.maxHp || b.walkable) return 0;
  const r = b.hp / b.maxHp;
  return r <= 0.4 ? 2 : r <= 0.75 ? 1 : 0;
}
const STONY = new Set(['stonetower', 'wall', 'stonegate', 'deepquarry']);
const stony = (era, type) => era >= 4 || STONY.has(type);
const rnd = s => { s = Math.sin(s * 12.9898) * 43758.5453; return s - Math.floor(s); };
// Parede da frente de cada prédio: [recuo do lote, altura da parede]
const BODY = { keep: [0.5, 26], camp: [0.6, 14], house: [0.25, 16], store: [0.2, 16], barracks: [0.2, 20], archery: [0.25, 14], stable: [0.2, 18], corral: [0.3, 18], beasthouse: [0.3, 22], fold: [0.3, 12],
  blacksmith: [0.2, 18], masonry: [0.2, 18], library: [0.2, 16], chapel: [0.25, 22], temple: [0.25, 24], siege: [0.2, 18], market: [0.25, 14], mill: [0.5, 40], outpost: [0.25, 16], citadel: [0.5, 30], mon_abund: [0.5, 30], mon_guerra: [0.5, 30], mon_saber: [0.5, 30], watch: [0.25, 30], sawmill: [0.3, 16], tower: [0.2, 26], stonetower: [0.15, 30],
  mine: [0.2, 8], deepmine: [0.25, 14], deepquarry: [0.25, 14], palisade: [0.35, 14], wall: [0.3, 18], gate: [0.3, 14], stonegate: [0.3, 18] };
const TOP = { dock: [42, 42, 46, 54, 56], outpost: [43, 43, 48, 51, 59], chapel: [53, 53, 53, 63, 60], library: [51, 51, 51, 62, 59], temple: [76, 76, 76, 76, 90], tower: [58, 58, 58, 68, 72], stonetower: [58, 58, 58, 58, 62], watch: [74, 74, 76, 82, 90], blacksmith: [42, 42, 44, 45, 54], masonry: [46, 46, 46, 48, 56], siege: [54, 54, 54, 54, 62], barracks: [48, 48, 51, 54, 62], archery: [44, 44, 46, 48, 54], stable: [54, 54, 54, 55, 62], market: [50, 50, 52, 58, 60], deepmine: [44, 44, 44, 44, 46], deepquarry: [46, 46, 46, 46, 48], mill: [56, 56, 60, 66, 70], sawmill: [44, 44, 44, 44, 44], house: [44, 42, 47, 67, 65], store: [39, 41, 44, 46, 58], corral: [0, 0, 50, 50, 50], beasthouse: [0, 0, 0, 44, 47], fold: [0, 28, 31, 37, 36], keep: [62, 60, 72, 110, 140], camp: [62, 60, 72, 110, 140], citadel: [0, 0, 0, 64, 92], temple: [0, 0, 0, 106, 128], mon_abund: [0, 0, 0, 0, 110], mon_guerra: [0, 0, 0, 0, 150], mon_saber: [0, 0, 0, 0, 148] };   // altura do telhado (o fogo do dano nasce nele)
const EG_TOP = { keep: GOVERNOR_TOP, camp: GOVERNOR_TOP, house: [32, 48, 56, 62, 70], store: [34, 44, 52, 50, 62], mill: [34, 40, 46, 56, 62], mine: [28, 28, 30, 34, 42], market: [34, 34, 40, 50, 60], barracks: [30, 30, 46, 52, 60], archery: [30, 30, 42, 50, 60], blacksmith: [28, 28, 36, 40, 42], chapel: [45, 45, 45, 52, 62], stable: [45, 45, 45, 48, 52], corral: [0, 0, 40, 60, 76], tower: [45, 45, 52, 60, 80], stonetower: [60, 60, 60, 66, 68], watch: [72, 72, 78, 86, 94], siege: [46, 46, 46, 68, 70], temple: [56, 56, 56, 56, 82], mon_abund: [0, 0, 0, 0, 190], mon_guerra: [0, 0, 0, 0, 160], mon_saber: [0, 0, 0, 0, 120], citadel: [100, 100, 100, 100, 132], tavern: [32, 32, 36, 48, 62], library: [48, 48, 48, 58, 68], sawmill: [40, 40, 46, 56, 62], fold: [36, 36, 42, 54, 62], outpost: [36, 36, 56, 68, 82], masonry: [46, 46, 46, 56, 64], deepmine: [50, 50, 50, 50, 56], deepquarry: [38, 38, 38, 38, 48] };
const topOf = (b, era) => egyptian(b) && EG_TOP[b.type] ? EG_TOP[b.type][era - 1] : TOP[b.type] ? TOP[b.type][era - 1] : b.wall || b.gate ? 30 : b.size * 22;
function rubbleMats(era, type) {
  if (stony(era, type)) return era >= 5 ? [ASHLAR, SOCLE] : era >= 4 ? [BLOCK, SOCLE] : [STONE, DARK_STONE];
  return era >= 3 ? [STONE, TIMBER, PLASTER] : era >= 2 ? [WOOD_DARK, DARK_STONE, WOOD] : [LOG, WOOD_DARK, THATCH];
}
function stroke(pts) {
  ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
}
// Pedras e tábuas soltas ao longo de um trecho do chão
function rubble(x0, y0, x1, y1, n, mats, s, hmax = 4) {
  for (let k = 0; k < n; k++) {
    const t = rnd(s + k * 1.31), w = 0.07 + 0.08 * rnd(s + k * 2.7), off = 0.1 * rnd(s + k * 3.9);
    const px = x0 + (x1 - x0) * t + (x0 === x1 ? off : 0), py = y0 + (y1 - y0) * t + (y0 === y1 ? off : 0);
    box(px - w / 2, py - w / 2, w, w * (0.7 + 0.6 * rnd(s + k * 5.3)), 1.5 + hmax * rnd(s + k * 4.4), mats[k % mats.length]);
  }
}

// Parede principal: entre as caixas grandes de pé no chão (ou no soco), a
// mais à frente (senão outra parte do prédio cobriria a rachadura)
function mainWall(b, boxes) {
  let ok = boxes.filter(([, , w, d, h, base]) => base <= 10 && h >= 5 && Math.min(w, d) >= Math.max(0.3, 0.2 * b.size));
  const area = q => q[2] * q[3], aMax = Math.max(0, ...ok.map(area));
  ok = ok.filter(q => area(q) >= 0.25 * aMax);   // planta grande: torre que fura o telhado do salão fica de fora
  const hMax = Math.max(0, ...ok.map(q => q[4]));
  ok = ok.filter(q => q[4] >= 0.4 * hMax);       // soco e degraus baixos também
  let best = null;
  for (const q of ok) if (!best || q[0] + q[2] + q[1] + q[3] > best[0] + best[2] + best[1] + best[3] + 0.01) best = q;
  return best;
}

function drawDamage(b, lvl, boxes) {
  const { x, y, size } = b, z = cam.zoom, era = eraOf(b), s0 = (b.id != null ? b.id : x * 31 + y) * 1.7;
  const wall = mainWall(b, boxes), top = topOf(b, era);
  const [X, Y, W, D, h, B] = wall || [x + size * 0.27, y + size * 0.27, size * 0.46, size * 0.46, 0, 0];   // sem parede (tenda): o meio do lote
  const x0 = X, y0 = Y, x1 = X + W, y1 = Y + D, old = b.look === 'caixas';
  if (!old) drawDamageArt({ ...b, egypt: egyptian(b) }, era, lvl, wall, egyptian(b) && !barrier(b) ? era > 1 : stony(era, b.type));
  else if (wall) cracks(b, lvl, x0, y0, x1, y1, B, h, s0);
  // entulho no pé das paredes da frente
  const mats = rubbleMats(era, b.type), m = (lvl === 1 ? 2 : 4) + (lvl === 2 ? size : 0);
  const fy = y + size - 0.1, fx = x + size - 0.1;   // na beira do lote: telhado com beiral cobriria o pé da parede
  if (old) rubble(x0 + 0.05, fy, x1 - 0.05, fy, m, mats, s0 + 21, lvl === 1 ? 2.5 : 4);
  if (old) rubble(fx, y0 + 0.05, fx, y1 - 0.05, m, mats, s0 + 37, lvl === 1 ? 2.5 : 4);
  if (lvl === 2 && !b.ghost && !b.wall && !b.gate) {
    // pontos de tela já calculados aqui: o cache repete as partes animadas no lugar gravado
    const w = Math.min(W, D), smoke = stony(era, b.type), n = smoke ? 1 + (w > 1.5) : 1 + Math.min(Math.round(w), 3), pts = [];
    // fogo: no telhado do prédio; fumaça: sai do alto da parede ferida (pedra não queima)
    const roofTop = Math.max(B + h, ...boxes.map(q => q[5] + q[4]));   // alto da última caixa (parapeito, máquina)
    for (let k = 0; k < n; k++) pts.push(smoke ? lift(X + W * (0.3 + 0.4 * k), Y + D * (0.7 - 0.4 * k), roofTop + 2)
      : roofPoint(old || !wall ? x + size / 2 : X + W / 2, old || !wall ? y + size / 2 : Y + D / 2, B + h, Math.max(top, B + h + 4), w, 0.15 + 0.5 * rnd(s0 + k * 2.3), k % 2 ? 1 : -1));
    animated(smoke ? smokeAt : flamesAt, pts, w);
  }
}

// Rachaduras nas duas faces da frente da parede principal (longe do meio, onde fica a porta)
function cracks(b, lvl, x0, y0, x1, y1, B, h, s0) {
  const z = cam.zoom;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const n = lvl === 1 || b.wall || b.gate ? 1 : 2;   // peça de muralha é estreita: uma rachadura por face
  for (const face of [0, 1]) for (let k = 0; k < n; k++) {
    const s = s0 + face * 11 + k * 5, side = (k + face + Math.floor(s0)) % 2, u = side ? 0.66 + 0.2 * rnd(s) : 0.12 + 0.2 * rnd(s);
    const h0 = B + h * (0.08 + 0.15 * rnd(s + 1)), len = h * (lvl === 1 ? 0.35 : 0.5);   // embaixo do beiral
    const pts = [];
    for (let j = 0; j <= 4; j++) {
      const uu = u + (j % 2 ? 0.04 : -0.03) * (0.6 + rnd(s + j)) / Math.max(1, (x1 - x0) * 0.6), hh = Math.min(B + h * 0.7, h0 + len * j / 4);
      pts.push(face ? lift(x1 + 0.006, y0 + (y1 - y0) * uu, hh) : lift(x0 + (x1 - x0) * uu, y1 + 0.006, hh));
    }
    ctx.strokeStyle = 'rgba(28,20,14,.9)'; ctx.lineWidth = (lvl === 1 ? 1.1 : 1.5) * z; stroke(pts);
    if (lvl === 2) {   // galho da rachadura
      const p = pts[2], q = face ? lift(x1 + 0.006, y0 + (y1 - y0) * (u + 0.07), h0 + len * 0.75) : lift(x0 + (x1 - x0) * (u - 0.07), y1 + 0.006, h0 + len * 0.75);
      ctx.lineWidth = 1 * z; stroke([p, q]);
    }
  }
  // muito danificado: um pedaço arrancado em cada face (buraco escuro), no alto, longe da porta
  if (lvl === 2) {
    const u = 0.68 + 0.12 * rnd(s0 + 7), hh = B + h * 0.45, d = 0.12 / Math.max(1, (x1 - x0) * 0.5);
    poly([lift(x0 + (x1 - x0) * u, y1 + 0.006, hh), lift(x0 + (x1 - x0) * (u + d * 1.6), y1 + 0.006, hh + 2), lift(x0 + (x1 - x0) * (u + d), y1 + 0.006, hh + 5), lift(x0 + (x1 - x0) * (u - d * 0.4), y1 + 0.006, hh + 3)], 'rgba(30,22,16,.75)', true);
    const v = 0.15 + 0.15 * rnd(s0 + 8);
    poly([lift(x1 + 0.006, y0 + (y1 - y0) * v, hh - 2), lift(x1 + 0.006, y0 + (y1 - y0) * (v + d * 1.5), hh), lift(x1 + 0.006, y0 + (y1 - y0) * (v + d), hh + 4), lift(x1 + 0.006, y0 + (y1 - y0) * (v - d * 0.5), hh + 2)], 'rgba(30,22,16,.75)', true);
  }
}

// Fogo no alto (madeira e palha): línguas tremendo e fumaça escura
// Ponto no telhado: f = 0 no meio (cumeeira/ponta), 1 na beirada; a altura vai da ponta à parede
function roofPoint(cx, cy, eave, top, w, f, sgn) {
  const [px, py] = worldToScreen(cx, cy), z = cam.zoom;
  return [px + sgn * f * w * 32 * 0.45 * z, py - (top - (top - eave) * f) * z];
}
export function flamesAt(pts, w) {
  const z = cam.zoom, t = G.time;
  pts.forEach(([fx, fy], k) => {
    const v = k % 2 ? 0.72 : 1.15, w2 = (4 + w * 1.6) * z * v, hg = (12 + w * 5 + Math.sin(t * 11 + k * 1.7) * 2) * z * v, sway = Math.sin(t * 7 + k) * 1.5 * z;
    puffs(fx, fy - hg, 3, 'rgba(60,52,46,', 0.35, t * 0.5 + k * 0.37, w);
    for (const [c, f, o] of [['#c93f1a', 1, 0], ['#ff8f2c', 0.7, 1.3], ['#ffdf78', 0.4, 2.2]]) for (const d of [-1, 1, 0]) {   // três línguas em cada cor, tremendo fora de compasso
      const H = hg * f * (d ? 0.62 : 1) * (1 + Math.sin(t * 7 + d * 2 + o + k) * 0.14), q = fx + d * w2 * 0.62 * f, r = w2 * 0.62 * f, l = sway * (0.6 + 0.4 * d);
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(q - r, fy); ctx.bezierCurveTo(q - r * 1.35, fy - H * 0.5, q - r * 0.2 + l, fy - H * 0.55, q + l, fy - H);
      ctx.bezierCurveTo(q + r * 0.45 + l, fy - H * 0.55, q + r * 1.4, fy - H * 0.45, q + r, fy); ctx.quadraticCurveTo(q, fy + r * 0.7, q - r, fy); ctx.fill();
    }
  });
}
// Fumaça (pedra): colunas cinzentas subindo do alto
export function smokeAt(pts, w) {
  const t = G.time;
  pts.forEach(([fx, fy], k) => puffs(fx, fy, 6, 'rgba(52,49,47,', 0.9, t * 0.3 + k * 0.5, w + 3, 56));
}
function puffs(x, y, n, rgba, a, t, size, rise = 34) {
  const z = cam.zoom;
  for (let j = 0; j < n; j++) {
    const p = (t + j / n) % 1, r = (3 + size * 1.5 + 8 * p) * z;
    const cx = x + (8 * p * p + Math.sin(j * 2.4 + p * 4) * 2.5) * z, cy = y - rise * z * p, al = a * Math.min(1, p * 4) * (1 - p), g = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.3, r * 0.1, cx, cy, r * 1.25);   // nasce transparente, sem borda dura
    g.addColorStop(0, rgba + al.toFixed(3) + ')'); g.addColorStop(0.55, rgba + (al * 0.75).toFixed(3) + ')'); g.addColorStop(1, rgba + '0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 1.25, 0, 6.2832); ctx.fill();
  }
}

// Ruína: chão escuro, tocos de parede e entulho; some aos poucos nos 2 s finais
export function drawRuin(f) {
  if (f.greek) return drawGreekRuin(f);   // Debug civilizações: sem cache
  const left = f.duration - f.t, alpha = left < 2 ? Math.max(0, left / 2) : 1, m = f.size * 32 + 6;
  if (f.look === 'caixas') ruinBody(f, alpha);
  else {
    ctx.save(); ctx.globalAlpha = alpha;   // some como uma imagem só, sem as peças aparecerem umas por dentro das outras
    drawCached(f, 'ruin', worldToScreen(f.x, f.y), [m, 60, m, m], () => { style.seed = seedOf(f.seed || f.x * 31 + f.y); drawRuinArt(f, f.era || 1); });
    ctx.restore();
  }
  if (f.t < 0.8) {   // poeira da queda
    const k = f.t / 0.8, z = cam.zoom, [px, py] = worldToScreen(f.x + f.size / 2, f.y + f.size / 2);
    for (const [dx, dy, r] of [[-0.5, 0.1, 0.7], [0.5, 0, 0.75], [0, -0.35, 0.85], [0.1, 0.3, 0.6]]) ellipse(px + dx * 44 * z * (0.5 + k), py + (dy * 22 - 16 * k) * z, 34 * r * z * (0.5 + k), 22 * r * z * (0.5 + k), `rgba(150,132,108,${0.42 * (1 - k)})`);
  }
}
function ruinBody(f, alpha) {
  const { x, y, size } = f, era = f.era || 1, s = (f.seed || x * 31 + y) * 1.3;
  const [ins, h] = BODY[f.type] || [0.2, 16], mats = rubbleMats(era, f.type), wall = f.type in { palisade: 1, wall: 1, gate: 1, stonegate: 1 };
  ctx.globalAlpha = alpha;
  floor(x + ins * 0.5, y + ins * 0.5, size - ins, size - ins, stony(era, f.type) ? 'rgba(60,56,52,.4)' : 'rgba(34,26,20,.5)');
  const x0 = x + ins, y0 = y + ins, w = size - 2 * ins;
  if (!wall) {   // tocos de parede nos cantos de trás, em alturas quebradas
    const M = mats[0];
    box(x0, y0, 0.12, w * (0.4 + 0.3 * rnd(s)), h * (0.25 + 0.2 * rnd(s + 1)), M);
    box(x0 + 0.12, y0, w * (0.3 + 0.3 * rnd(s + 2)), 0.12, h * (0.2 + 0.25 * rnd(s + 3)), M);
    if (size > 2) box(x0 + w - 0.12, y0, 0.12, w * 0.3, h * 0.2, M);
    if (!stony(era, f.type)) for (let k = 0; k < 2; k++) box(x0 + w * (0.2 + 0.4 * rnd(s + k + 5)), y0 + w * 0.3, 0.07, w * 0.55, 1.6, [ '#2a211b', '#1f1813', '#262019']);   // vigas queimadas
  }
  const n = Math.min(40, 3 + Math.round(size * size * 2.5));
  for (let k = 0; k < n; k++) {
    const px = x0 + w * rnd(s + k * 1.7), py = y0 + w * rnd(s + k * 2.9), d = 0.08 + 0.1 * rnd(s + k * 3.3);
    box(px - d / 2, py - d / 2, d, d * (0.7 + 0.5 * rnd(s + k)), 1.5 + (wall ? 3 : 5) * rnd(s + k * 4.7), mats[k % mats.length]);
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------------
// Monumentos (6×6, Era V): três desenhos próprios, um por caminho, bem mais altos e ricos que o resto da Era V.
// Abundância: fonte de três bacias num pavilhão de colunas, com cornucópia dourada · Guerra: bastião com 4 torres, portaria,
// braseiros e uma espada gigante cravada no pátio · Saber: salão de janelas com torre escalonada, cúpula-observatório e esfera armilar.
// ---------------------------------------------------------------------
// Cor da pedra de cada Monumento (escolha do Gabriel, 21/12): Abundância cor de mel, Guerra granito escuro, Saber arenito quente
const MON_STONES = [['#e2d3b0', '#aaa79f'], ['#8f8b86', '#6d6a66'], ['#c29a6a', '#98744d'], ['#8e9aa9', '#6c7887']];
const MP = { A: faces(MON_STONES[0][0], 'stone'), B: faces(MON_STONES[0][1], 'stone') };
function monPalette(i) { MP.A = faces(MON_STONES[i][0], 'stone'); MP.B = faces(MON_STONES[i][1], 'stone'); }
const STEEL = faces('#c4cdd6', 'stone'), HEDGE = faces('#4d7b39', 'stone'), WATER_TOP = '#5db9dc', WATER_HI = '#bfe9f6';
const tileHalf = () => [(TILE_W / 2) * cam.zoom, (TILE_H / 2) * cam.zoom];
// Quadro liso na altura h (água, incrustação dourada) sobre o topo de uma caixa
const topQuad = (x, y, w, d, h, fill) => poly([lift(x, y, h), lift(x + w, y, h), lift(x + w, y + d, h), lift(x, y + d, h)], fill);
// Cúpula: meia esfera de raio r (casas) com o centro do aro em (cx, cy, h); sombreada à direita e com brilho à esquerda
function dome(cx, cy, h, r, base, light, dark, rise = 0.85) {
  const p = lift(cx, cy, h), [hw, hh] = tileHalf(), rx = r * hw * 1.414, ry = r * hh * 1.414, up = rx * rise;
  const path = () => { ctx.beginPath(); ctx.ellipse(p[0], p[1], rx, up, 0, Math.PI, Math.PI * 2); ctx.ellipse(p[0], p[1], rx, ry, 0, 0, Math.PI); ctx.closePath(); };
  path(); ctx.fillStyle = base; ctx.fill();
  ctx.save(); path(); ctx.clip();
  ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(p[0] + rx * 0.55, p[1] - up * 0.1, rx * 0.75, up * 1.15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = base; ctx.beginPath(); ctx.ellipse(p[0] - rx * 0.1, p[1] - up * 0.12, rx * 0.78, up * 0.98, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = light; ctx.beginPath(); ctx.ellipse(p[0] - rx * 0.38, p[1] - up * 0.55, rx * 0.22, up * 0.3, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
// Chama estática (braseiro): três gotas de cima para dentro
function flame(wx, wy, h, k = 1) {
  const p = lift(wx, wy, h), z = cam.zoom * k;
  for (const [c, s] of [['#e8591a', 1], ['#ff9a2a', 0.72], ['#ffe27a', 0.42]]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(p[0] - 5 * s * z, p[1]); ctx.quadraticCurveTo(p[0] - 6 * s * z, p[1] - 8 * s * z, p[0], p[1] - 17 * s * z); ctx.quadraticCurveTo(p[0] + 6 * s * z, p[1] - 8 * s * z, p[0] + 5 * s * z, p[1]); ctx.closePath(); ctx.fill();
  }
}
// Coluna com base e capitel dourado
function column(x, y, w, h0, h1) {
  box(x - 0.06, y - 0.06, w + 0.12, w + 0.12, 2.5, MP.A, h0); box(x, y, w, w, h1 - h0 - 5, MP.A, h0 + 2.5);
  box(x - 0.1, y - 0.1, w + 0.2, w + 0.2, 2.5, GILT, h1 - 2.5);
}
function monBase(b, inset2 = 0.55, h1 = 5, h2 = 4) {
  const { x, y } = b;
  floor(x, y, 6, 6, SHADOW);
  box(x + 0.05, y + 0.05, 5.9, 5.9, h1, MP.A);
  panelL(x + 0.05, x + 5.95, y + 5.95 + 0.001, h1 - 1.4, h1 - 0.6, GILT[1]); panelR(x + 5.95 + 0.001, y + 0.05, y + 5.95, h1 - 1.4, h1 - 0.6, GILT[2]);
  box(x + inset2, y + inset2, 6 - 2 * inset2, 6 - 2 * inset2, h2, MP.A, h1);
}
function drawMonAbund(b) {
  if (b.look !== 'caixas') return drawMonumentArt(b);
  monPalette(0);
  const { x, y, team } = b, cx = x + 3, cy = y + 3;
  monBase(b, 0.5, 5, 4);                                               // plataforma de dois degraus (topo em 9)
  // urnas de flores nos cantos da plataforma baixa
  for (const [ux, uy] of [[x + 0.15, y + 0.15], [x + 5.35, y + 0.15], [x + 0.15, y + 5.35], [x + 5.35, y + 5.35]]) { box(ux, uy, 0.5, 0.5, 5, MP.A, 5); box(ux + 0.05, uy + 0.05, 0.4, 0.4, 3, HEDGE, 9); }
  // pavilhão: 4 colunas de canto (topo em 41) e vigas; as de trás primeiro
  const c0 = 0.85, c1 = 4.75, ch = 64;
  column(x + c0, y + c0, 0.4, 9, ch);
  box(x + c0 - 0.05, y + c0 - 0.05, 4.5, 0.5, 4, MP.A, ch); box(x + c0 - 0.05, y + c0 - 0.05, 0.5, 4.5, 4, MP.A, ch);
  column(x + c1, y + c0, 0.4, 9, ch); column(x + c0, y + c1, 0.4, 9, ch);
  // fonte de três bacias (bacia larga, taça média, taça pequena) e coluna central
  box(cx - 1.85, cy - 1.85, 3.7, 3.7, 6, MP.A, 9); topQuad(cx - 1.55, cy - 1.55, 3.1, 3.1, 14.5, WATER_TOP);
  panelL(cx - 1.85, cx + 1.85, cy + 1.85 + 0.001, 12, 13.2, GILT[1]); panelR(cx + 1.85 + 0.001, cy - 1.85, cy + 1.85, 12, 13.2, GILT[2]);
  box(cx - 0.8, cy - 0.8, 1.6, 1.6, 6, MP.A, 15); topQuad(cx - 0.6, cy - 0.6, 1.2, 1.2, 21.2, WATER_TOP);
  box(cx - 0.3, cy - 0.3, 0.6, 0.6, 22, MP.A, 21); box(cx - 0.62, cy - 0.62, 1.24, 1.24, 3, MP.A, 43); topQuad(cx - 0.48, cy - 0.48, 0.96, 0.96, 46.2, WATER_TOP);
  box(cx - 0.16, cy - 0.16, 0.32, 0.32, 10, GILT, 46);
  // jatos d'água caindo das bacias
  for (const [jx, jy] of [[0.35, 0], [-0.35, 0], [0, 0.35], [0, -0.35]]) panelL(cx + jx - 0.03, cx + jx + 0.03, cy + jy + 0.7, 15.6, 21, WATER_HI);
  // cornucópia dourada: chifre curvo em esferas crescentes, frutas e espigas derramando
  {
    const p0 = lift(cx, cy, 56), z = cam.zoom, pts = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([p0[0] - 9 * z + t * 26 * z + Math.sin(t * Math.PI) * 4 * z, p0[1] + 4 * z - t * 22 * z - Math.sin(t * 2.2) * 6 * z, (2.2 + t * 6.5) * z]); }
    for (const [px, py, r] of pts) { ellipse(px, py, r, r * 0.95, '#c8932a'); }
    for (const [px, py, r] of pts) { ellipse(px - r * 0.25, py - r * 0.25, r * 0.55, r * 0.5, '#f1c64f'); }
    const [mx, my, mr] = pts[pts.length - 1];
    ellipse(mx + mr * 0.2, my - mr * 0.1, mr * 0.9, mr * 0.7, '#7a4e12');
    for (const [dx, dy, c, s] of [[-4, -7, '#c62d2d', 5], [3, -9, '#e8962a', 5], [8, -3, '#7bb23c', 4.5], [-1, -3, '#8a3aa0', 4.5], [10, -9, '#d8c44a', 4], [4, -14, '#c62d2d', 4]]) { ellipse(mx + dx * z, my + dy * z, s * z, s * z, c); ellipse(mx + (dx - 1.3) * z, my + (dy - 1.3) * z, s * 0.3 * z, s * 0.3 * z, 'rgba(255,255,255,.55)'); }
    for (const dx of [-8, -4, 14]) { ctx.strokeStyle = '#d7b54a'; ctx.lineWidth = 1.5 * z; ctx.beginPath(); ctx.moveTo(mx + dx * z, my + 4 * z); ctx.lineTo(mx + (dx + 2) * z, my - 6 * z); ctx.stroke(); }
    finial(cx, cy, 58);
  }
  // vigas da frente, colunas da frente e estandartes
  box(x + c0 - 0.05, y + c1 - 0.05, 4.5, 0.5, 4, MP.A, ch); box(x + c1 - 0.05, y + c0 - 0.05, 0.5, 4.5, 4, MP.A, ch);
  column(x + c1, y + c1, 0.4, 9, ch);
  panelL(x + c0, x + c1 + 0.4, y + c1 + 0.451, ch + 0.6, ch + 1.8, GILT[1]); panelR(x + c1 + 0.451, y + c0, y + c1 + 0.4, ch + 0.6, ch + 1.8, GILT[2]);
  banner(x + 2.2, y + c1 + 0.451, ch - 0.6, 7, team, true); banner(x + 3.8, y + c1 + 0.451, ch - 0.6, 7, team, true);
  for (const [fx, fy] of [[x + c0 + 0.2, y + c0 + 0.2], [x + c1 + 0.2, y + c0 + 0.2], [x + c0 + 0.2, y + c1 + 0.2], [x + c1 + 0.2, y + c1 + 0.2]]) finial(fx, fy, ch + 4);
  for (let i = 0; i < 3; i++) box(x + 2.1 - i * 0.12, y + 5.95 + i * 0.2, 1.8 + i * 0.24, 0.2, 3 - i, MP.A);   // degraus da frente
}

function drawMonGuerra(b) {
  if (b.look !== 'caixas') return drawMonumentArt(b);
  monPalette(1);
  const { x, y, team } = b, cx = x + 3, cy = y + 3, M = MP.A;
  monBase(b, 0.4, 5, 5);                                                // plataforma e pátio (topo em 10)
  const W = 0.4, wh = 16, wb = 10;                                     // muralha: espessura, altura, base
  const merlons = (x0, y0, len, alongX) => { for (let i = 0.15; i < len - 0.2; i += 0.55) alongX ? box(x0 + i, y0, 0.3, W, 3.5, M, wb + wh) : box(x0, y0 + i, W, 0.3, 3.5, M, wb + wh); };
  const tower = (tx, ty, front) => {
    box(tx - 0.07, ty - 0.07, 1.34, 1.34, 5, M, 8); box(tx, ty, 1.2, 1.2, 52, M, 10);
    for (const yy of [26, 40, 54]) windowL(tx + 0.6, ty + 1.2 + 0.003, yy, yy + 7, 0.16);
    panelL(tx, tx + 1.2, ty + 1.2 + 0.002, 58.6, 60, GILT[1]); panelR(tx + 1.2 + 0.002, ty, ty + 1.2, 58.6, 60, GILT[2]);
    box(tx - 0.1, ty - 0.1, 1.4, 1.4, 3, M, 60);
    for (const [mx, my] of [[-0.1, -0.1], [0.95, -0.1], [-0.1, 0.95], [0.95, 0.95]]) box(tx + mx, ty + my, 0.35, 0.35, 3, M, 63);
    pyramid(tx - 0.05, ty - 0.05, 1.3, 1.3, 63, 22, SLATE_ROOF[0], SLATE_ROOF[1]); finial(tx + 0.6, ty + 0.6, 63 + 22 + 4);
    banner(tx + 0.6, ty + 1.2 + 0.004, 58, 6, team, true);
  };
  // trás: muralha norte e oeste, torre de trás
  box(x + 0.5, y + 0.5, 5.0, W, wh, M, wb); merlons(x + 0.5, y + 0.5, 5.0, true);
  box(x + 0.5, y + 0.5, W, 5.0, wh, M, wb); merlons(x + 0.5, y + 0.5, 5.0, false);
  tower(x + 0.4, y + 0.4);
  // braseiros e pátio: plinto da espada
  box(cx - 1.35, cy - 1.35, 2.7, 2.7, 5, M, 10); box(cx - 1.0, cy - 1.0, 2.0, 2.0, 6, M, 15); box(cx - 0.65, cy - 0.65, 1.3, 1.3, 8, M, 21);
  panelL(cx - 1.35, cx + 1.35, cy + 1.35 + 0.001, 11, 12.2, GILT[1]); panelR(cx + 1.35 + 0.001, cy - 1.35, cy + 1.35, 11, 12.2, GILT[2]);
  panelL(cx - 0.65, cx + 0.65, cy + 0.65 + 0.001, 26.5, 27.8, GILT[1]); panelR(cx + 0.65 + 0.001, cy - 0.65, cy + 0.65, 26.5, 27.8, GILT[2]);
  box(cx - 0.45, cy - 0.45, 0.9, 0.9, 3, GILT, 29);
  // espada gigante cravada: lâmina de aço com friso, guarda dourada larga, empunhadura e pomo
  box(cx - 0.2, cy - 0.2, 0.4, 0.4, 84, STEEL, 32); panelL(cx - 0.04, cx + 0.04, cy + 0.2 + 0.001, 36, 112, '#8c98a4');
  box(cx - 1.05, cy - 0.17, 2.1, 0.34, 5, GILT, 116); box(cx - 0.6, cy - 0.13, 1.2, 0.26, 2, GILT, 121); box(cx - 1.12, cy - 0.2, 0.2, 0.4, 8, GILT, 114); box(cx + 0.92, cy - 0.2, 0.2, 0.4, 8, GILT, 114);
  box(cx - 0.11, cy - 0.11, 0.22, 0.22, 16, faces('#5a3a1e', 'wood'), 123); const pp = lift(cx, cy, 142); ellipse(pp[0], pp[1], 4.4 * cam.zoom, 4.4 * cam.zoom, GILT[0]);
  // lados: torres e muralha leste/sul, com portaria na frente (vão no meio da muralha sul)
  tower(x + 4.4, y + 0.4); tower(x + 0.4, y + 4.4);
  box(x + 5.14, y + 0.5, W, 5.0, wh, M, wb); merlons(x + 5.14, y + 0.5, 5.0, false);
  const gx0 = x + 2.15, gx1 = x + 3.85;                                 // vão da portaria (1,7 casa)
  box(x + 0.5, y + 5.14, gx0 - x - 0.5, W, wh, M, wb); box(gx1, y + 5.14, x + 5.5 - gx1, W, wh, M, wb);
  merlons(x + 0.5, y + 5.14, gx0 - x - 0.5, true); merlons(gx1, y + 5.14, x + 5.5 - gx1, true);
  // portaria: dois pilares e arco, braseiros acesos na entrada
  for (const px of [gx0 - 0.3, gx1 - 0.05]) { box(px, y + 5.05, 0.65, 0.55, 22, M, wb); box(px - 0.06, y + 5.0, 0.77, 0.65, 2.5, GILT, wb + 20); }
  box(gx0 - 0.3, y + 5.05, gx1 - gx0 + 0.65, 0.55, 5, M, wb + 22); panelL(gx0, gx1, y + 5.6 + 0.001, wb + 22.6, wb + 24.4, GILT[1]);
  panelL(gx0 + 0.15, gx1 - 0.15, y + 5.6 + 0.002, wb, wb + 20, '#1f1812');
  banner((gx0 + gx1) / 2, y + 5.6 + 0.004, wb + 27, 6, team, true);
  for (const bx of [x + 1.4, x + 4.35]) { box(bx, y + 5.4, 0.4, 0.4, 7, STEEL, wb); box(bx - 0.06, y + 5.34, 0.52, 0.52, 2, GILT, wb + 7); flame(bx + 0.2, y + 5.6, wb + 9); }
  tower(x + 4.4, y + 4.4, true);
}

function drawMonSaber(b) {
  if (b.look !== 'caixas') return drawMonumentArt(b);
  monPalette(2);
  const { x, y, team } = b, cx = x + 3, cy = y + 3;
  monBase(b, 0.4, 5, 4);                                                // plataforma (topo em 9)
  // salão baixo com janelas altas e cornija dourada (topo em 31)
  const hx = x + 0.75, hy = y + 0.75, hw = 4.5;
  box(hx, hy, hw, hw, 22, MP.A, 9); box(hx - 0.08, hy - 0.08, hw + 0.16, hw + 0.16, 3, MP.A, 28);
  panelL(hx - 0.08, hx + hw + 0.08, hy + hw + 0.081, 28.4, 30, GILT[1]); panelR(hx + hw + 0.081, hy - 0.08, hy + hw + 0.08, 28.4, 30, GILT[2]);
  for (let i = 0; i < 4; i++) { windowL(hx + 0.55 + i * 1.13, hy + hw + 0.003, 14, 24, 0.34); windowR(hx + hw + 0.003, hy + 0.55 + i * 1.13, 14, 24, 0.34); }
  for (const c of [hx - 0.02, hx + 2.2, hx + hw - 0.3]) panelL(c, c + 0.3, hy + hw + 0.004, 9, 28, MP.A[1]);
  for (const c of [hy - 0.02, hy + 2.2, hy + hw - 0.3]) panelR(hx + hw + 0.004, c, c + 0.3, 9, 28, MP.A[2]);
  // terraço com balaustrada (topo em 31) e torre central escalonada
  box(hx + 0.25, hy + 0.25, hw - 0.5, hw - 0.5, 2, MP.B, 31);
  const ts = [[1.7, 30], [1.35, 22], [1.0, 16]]; let h0 = 33;
  for (const [w, hh] of ts) { box(cx - w / 2, cy - w / 2, w, w, hh, MP.A, h0); box(cx - w / 2 - 0.07, cy - w / 2 - 0.07, w + 0.14, w + 0.14, 2.5, GILT, h0 + hh - 2.5); h0 += hh; }
  // janelas em arco e relógio astronômico na face da frente de cada andar
  windowL(cx, cy + 0.85 + 0.004, 45, 58, 0.26); windowL(cx, cy + 0.675 + 0.004, 70, 80, 0.22);
  const clk = lift(cx, cy + 0.5 + 0.005, 100.5), z = cam.zoom;
  // cúpula-observatório dourada com fenda e esfera armilar no alto
  box(cx - 0.62, cy - 0.62, 1.24, 1.24, 4, MP.B, h0); h0 += 4;
  dome(cx, cy, h0, 0.68, '#c9962c', '#ffe9a0', '#8a5f14', 0.9);
  const dp = lift(cx, cy, h0 + 24); ctx.fillStyle = '#3b2a10'; ctx.beginPath(); ctx.ellipse(dp[0] + 3 * z, dp[1] + 4 * z, 2.2 * z, 8 * z, 0.5, 0, Math.PI * 2); ctx.fill();
  box(cx - 0.05, cy - 0.05, 0.1, 0.1, 8, GILT, h0 + 31);
  const sp = lift(cx, cy, h0 + 46); ctx.lineWidth = 1.7 * z; ctx.strokeStyle = '#e9b93a';
  for (const [rx, ry, rot] of [[8, 8, 0], [8, 3, 0], [3, 8, 0], [8, 4.5, 0.9], [8, 4.5, -0.9]]) { ctx.beginPath(); ctx.ellipse(sp[0], sp[1], rx * z, ry * z, rot, 0, Math.PI * 2); ctx.stroke(); }
  ellipse(sp[0], sp[1], 2.6 * z, 2.6 * z, '#fff0a8');
  // quatro torrinhas de canto com cúpula dourada
  for (const [tx, ty] of [[x + 0.6, y + 0.6], [x + 4.5, y + 0.6], [x + 0.6, y + 4.5], [x + 4.5, y + 4.5]]) {
    box(tx, ty, 0.9, 0.9, 16, MP.A, 31); box(tx - 0.05, ty - 0.05, 1.0, 1.0, 2, GILT, 45);
    dome(tx + 0.45, ty + 0.45, 47, 0.55, '#c9962c', '#ffe9a0', '#8a5f14', 0.95); finial(tx + 0.45, ty + 0.45, 47 + 15);
    windowL(tx + 0.45, ty + 0.9 + 0.003, 36, 43, 0.2);
  }
  banner(x + 1.6, hy + hw + 0.081, 28, 6, team, true); banner(x + 4.4, hy + hw + 0.081, 28, 6, team, true);
  // degraus de entrada com porta
  panelL(x + 2.35, x + 3.65, hy + hw + 0.004, 9, 21, '#26180f'); panelL(x + 2.25, x + 3.75, hy + hw + 0.003, 21, 22.4, GILT[1]);
  for (let i = 0; i < 3; i++) box(x + 2.0 - i * 0.12, y + 5.25 + i * 0.22, 2.0 + i * 0.24, 0.22, 3 - i, MP.A);
}

// ---------------------------------------------------------------------
// Cidadela (6×6, Era IV+): o lote nasce inteiro e bloqueado. Era IV: o desenho ocupa só o 4×4 do meio
// (muro, 2 torres e torre de menagem) e o anel em volta é pátio de obra (andaime e blocos). Era V: o desenho
// preenche os 6×6, com 4 torres de canto, portaria e menagem alta de dois andares. Peça provisória da rodada A.
// ---------------------------------------------------------------------
function drawCitadel(b) {
  if (b.look !== 'caixas') return drawCitadelArt(b, Math.max(4, eraOf(b)));
  const { x, y, team } = b, era = Math.max(4, eraOf(b)), full = era >= 5, S = full ? 6 : 4, o = full ? 0 : 1, X = x + o, Y = y + o, t = 0.42;
  const M = full ? ASHLAR : BLOCK, RF = SLATE_ROOF, z = cam.zoom;
  const Hw = full ? 21 : 16, Hf = full ? 13 : 10, HT = full ? 38 : 28, TW = 1.0;
  floor(X, Y, S, S, SHADOW);   // sombra só sob o desenho (Era IV: o anel em volta fica sem nada, só o chão)
  // Era IV: o anel sem prédio não leva piso (vê-se o chão); Era V: lajes
  if (full) floor(x, y, 6, 6, '#b3ac98');
  if (!full) floor(X, Y, S, S, 'rgba(176,166,146,.9)');           // pátio interno de pedra
  else floor(X + t, Y + t, S - 2 * t, S - 2 * t, '#c4bca3');
  // anel da Era IV: lado de trás (oeste/norte) antes do prédio
  const scaffold = (wx, wy, h) => { box(wx, wy, 0.1, 0.1, h, SCAFFOLD); box(wx + 0.9, wy, 0.1, 0.1, h, SCAFFOLD); box(wx, wy, 1.0, 0.08, 0.7, SCAFFOLD, h * 0.55); box(wx, wy, 1.0, 0.08, 0.7, SCAFFOLD, h - 0.7); };
  const pile = (wx, wy, k) => { box(wx, wy, 0.55, 0.4, 3, BLOCK); if (k) box(wx + 0.08, wy + 0.05, 0.4, 0.3, 3, BLOCK, 3); };
  if (!full) { scaffold(0.2, 0.15, 17); pile(x + 2.2, y + 0.3, 1); scaffold(x + 4.2, y + 0.2, 13); pile(x + 0.25, y + 2.4, 0); pile(x + 0.3, y + 3.1, 1); }
  // paredes de trás
  box(X, Y, S, t, Hw, M); box(X, Y + t, t, S - t, Hw, M);
  if (full) for (let i = 0.3; i < S - 0.2; i += 0.62) { box(X + i, Y, 0.32, t, 3, M, Hw); box(X, Y + i, t, 0.32, 3, M, Hw); }
  const tower = (tx, ty, h) => {
    box(tx, ty, TW, TW, h, M);
    if (full) { box(tx - 0.04, ty - 0.04, TW + 0.08, TW + 0.08, 1.4, ASHLAR, h * 0.5); panelL(tx, tx + TW, ty + TW + 0.002, h - 3.4, h - 2, GILT[1]); panelR(tx + TW + 0.002, ty, ty + TW, h - 3.4, h - 2, GILT[2]); }
    windowL(tx + TW / 2, ty + TW + 0.003, h * 0.45, h * 0.45 + 5, 0.14);
    banner(tx + TW / 2, ty + TW + 0.005, h - 3, 5, team, full);   // estandarte do time em cada torre
    pyramid(tx - 0.1, ty - 0.1, TW + 0.2, TW + 0.2, h, full ? 17 : 13, RF[0], RF[1]);
    if (full) finial(tx + TW / 2, ty + TW / 2, h + 17 + 9);
  };
  if (full) tower(X, Y, HT);
  // menagem no centro
  const KW = full ? 2.1 : 1.5, kx = X + (S - KW) / 2, ky = Y + (S - KW) / 2 - 0.1, KH = full ? 46 : 34;
  box(kx, ky, KW, KW, KH, M);
  if (full) {
    box(kx - 0.04, ky - 0.04, KW + 0.08, KW + 0.08, 1.4, ASHLAR, KH * 0.5);
    box(kx + 0.3, ky + 0.3, KW - 0.6, KW - 0.6, 26, M, KH);
    for (const c of [0.62, 1.05, 1.48]) windowL(kx + c, ky + KW - 0.3 + 0.003, KH + 6, KH + 16, 0.14);   // janelas do andar de cima
    for (const c of [0.62, 1.05, 1.48]) { windowL(kx + c, ky + KW + 0.003, 10, 16, 0.16); }
    panelL(kx + 0.3, kx + KW - 0.3, ky + KW - 0.3 + 0.002, KH + 21, KH + 23, GILT[1]); panelR(kx + KW - 0.3 + 0.002, ky + 0.3, ky + KW - 0.3, KH + 21, KH + 23, GILT[2]);
    pyramid(kx + 0.2, ky + 0.2, KW - 0.4, KW - 0.4, KH + 26, 22, RF[0], RF[1]);
    finial(kx + KW / 2, ky + KW / 2, KH + 26 + 22 + 9);
    banner(kx + KW / 2, ky + KW + 0.004, KH - 1, 9, team, true);
  } else {
    for (const c of [0.5, 0.95]) windowL(kx + c, ky + KW + 0.003, 14, 20, 0.14);
    pyramid(kx - 0.08, ky - 0.08, KW + 0.16, KW + 0.16, KH, 18, RF[0], RF[1]);
    banner(kx + KW / 2, ky + KW + 0.004, KH - 1, 8, team, false);
  }
  eraDoor(era, team, kx + KW / 2 - (full ? 0.55 : 0), 0.2, ky + KW, 11);
  // torre nordeste + muro da direita (a frente-direita)
  tower(X + S - TW, Y, full ? HT : HT - 2);
  box(X + S - t, Y + TW, t, S - TW, Hf, M);
  // torre sudoeste + muro da frente-esquerda, com o portão no meio
  tower(X, Y + S - TW, full ? HT : HT - 2);
  const gw = 1.3, gx = X + (S - gw) / 2, wy = Y + S - t;
  box(X + TW, wy, gx - X - TW, t, Hf, M); box(gx + gw, wy, X + S - gx - gw, t, Hf, M); box(gx - 0.08, wy - 0.02, gw + 0.16, t + 0.04, 3.6, M, Hf - 3.6);
  panelL(gx - 0.07, gx + gw + 0.07, Y + S + 0.001, 0, Hf - 2.4, era >= 5 ? GILT[0] : TEAM_COLORS[team]);
  panelL(gx, gx + gw, Y + S + 0.002, 0, Hf - 3.2, '#26180f');
  if (full) { for (let i = 0.3; i < S - 0.4; i += 0.62) if (i + 0.32 < gx - X - 0.1 || i > gx - X + gw + 0.1) box(X + i, wy, 0.32, t, 3, M, Hf); for (let j = 0.3; j < S - 0.4; j += 0.62) box(X + S - t, Y + TW + j - 0.3, t, 0.32, 3, M, Hf); }
  if (full) {   // portaria: duas torrinhas ladeando o portão
    for (const gxx of [gx - 0.8, gx + gw + 0.05]) {
      const gy = wy - 0.25, gwid = 0.75, gh = 30;
      box(gxx, gy, gwid, gwid, gh, M); box(gxx - 0.04, gy - 0.04, gwid + 0.08, gwid + 0.08, 1.2, ASHLAR, gh * 0.5);
      panelL(gxx, gxx + gwid, gy + gwid + 0.002, gh - 3, gh - 1.8, GILT[1]); panelR(gxx + gwid + 0.002, gy, gy + gwid, gh - 3, gh - 1.8, GILT[2]);
      windowL(gxx + gwid / 2, gy + gwid + 0.003, 15, 21, 0.12);
      pyramid(gxx - 0.08, gy - 0.08, gwid + 0.16, gwid + 0.16, gh, 12, RF[0], RF[1]); finial(gxx + gwid / 2, gy + gwid / 2, gh + 12 + 9);
    }
    tower(X + S - TW, Y + S - TW, HT - 4);
  }
  // anel da Era IV: lado da frente (sul/leste), depois do prédio
  if (!full) { pile(x + 1.6, y + 5.3, 1); scaffold(x + 3.0, y + 5.0, 15); pile(x + 5.2, y + 4.6, 0); pile(x + 5.25, y + 3.3, 1); }
}
