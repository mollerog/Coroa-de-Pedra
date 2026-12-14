// =====================================================================
// DESENHO DAS CONSTRUÇÕES
// Cada construção é montada com caixas (box) e telhados (pyramid).
// =====================================================================
import { TEAM_COLORS, TEAM_COLORS_DARK, BUILDINGS, UPGRADE } from '../config.js';
import { G, cam, tileIndex, inBounds } from '../state.js';
import { worldToScreen } from '../camera.js';
import { ctx, box, pyramid, gable, floor, flag, doorway, ellipse, animated, style, poly } from './draw.js';
import { STONE, DARK_STONE, PLASTER, WOOD, SCAFFOLD, WOOD_DARK, CANVAS, THATCH, TILE_ROOF, SLATE_ROOF, STAKE_TIP, LOG, TIMBER, SOCLE, GILT, faces, roof } from './palette.js';
import { seedOf } from './materials.js';
import { drawCached } from './cache.js';
import { loneLinks } from './shadows.js';
import { drawResource } from './sprites.js';
const SHADOW = 'rgba(0,0,0,.2)';   // oclusão sob o lote (a sombra projetada vem do passe de sombras)
const SHINGLE = roof('#6e5034', '#56402a', 'wood');
const BARRACKS_STONE = faces('#c3bba9', 'stone');
const BLUE_SLATE = roof('#5d6876', '#47505c', 'slate');
const BARN = faces('#b06a3c', 'wood');
const BARN_ROOF = roof('#6e4a2c', '#553822', 'thatch');
const SMITH_STONE = faces('#8f8a82', 'stone');
const BRICK = faces('#7a5a48', 'stone');

export function drawBuilding(b) {
  style.seed = b.id != null ? seedOf(b.id) : seedOf(b.x, b.y);
  if (b.type === 'farm') return drawFarm(b);
  if (b.progress < 1 && b.upgradeFrom) return drawUpgrade(b);
  if (b.progress < 1) return drawConstruction(b);
  // Pesquisa "Muralhas de pedra" em andamento: a pedra sobe em toda a madeira
  const rise = UPGRADE[b.type] && G.wallRise && G.wallRise[b.team];
  if (rise > 0) return drawUpgrade({ ...b, upgradeFrom: b.type, type: UPGRADE[b.type], progress: rise });
  const draw = { keep: drawBase, camp: drawBase, house: drawHouse, store: drawStore, barracks: drawBarracks, stable: drawStable, blacksmith: drawBlacksmith, tower: drawTower,
    palisade: drawWall, wall: drawWall, gate: drawGate, stonegate: drawGate, chapel: drawChapel,
    stonetower: drawStoneTower, siege: drawSiegeWorkshop, mine: drawMine, market: drawMarket, deepmine: drawDeepMine, widegate: drawWidePreview, widestonegate: drawWidePreview }[b.type];
  draw(b);
}

// Assinatura do desenho: tudo que muda a aparência de uma construção
// pronta. null = não guardar em cache (obra, fazenda, reforço subindo).
export function buildingSig(b) {
  if (b.progress < 1 || b.walkable || b.upgradeFrom || b.wallH) return null;
  if (UPGRADE[b.type] && G.wallRise && G.wallRise[b.team] > 0) return null;
  let sig = b.type + '|' + b.team;
  if (BUILDINGS[b.type].base || ['mine', 'market', 'deepmine', 'house', 'store'].includes(b.type)) sig += '|' + (b.era || (G.age ? G.age[b.team] : 1));
  if (b.wall || b.gate) sig += '|' + wallLinks(b).map(Number).join('');
  if (b.gate) sig += gateOpen(b) ? 'o' : 'c';
  if (b.wg) sig += '|w' + b.wax + Number(mate(b, -1)) + Number(mate(b, 1));
  return sig;
}

// Desenho com cache (o normal no jogo); ícones e prévias usam drawBuilding
export function drawBuildingCached(b) {
  const sig = style.cache && buildingSig(b);
  if (!sig) return drawBuilding(b);
  const s = b.size;
  drawCached(b, sig, worldToScreen(b.x, b.y), [s * 32 + 6, 60 + s * 25, s * 32 + 6, s * 32 + 6], () => drawBuilding(b));
}

function drawConstruction(b) {
  const { x, y, size } = b;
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
  [drawCamp, drawVillage, drawTown, b => drawCastle(b, false), drawGrandCastle][era - 1](b);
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

// Era I: tenda de lona no meio de um acampamento
function drawCamp(b) {
  const { x, y, team } = b;
  cornerStakes(x, y);
  box(x + 0.4, y + 0.5, 1, 0.35, 5, WOOD);                                   // lenha empilhada
  box(x + 0.45, y + 0.55, 0.9, 0.3, 4, WOOD, 5);
  box(x + 2.9, y + 0.6, 0.4, 0.4, 8, SCAFFOLD);                              // caixotes
  box(x + 3.0, y + 1.1, 0.35, 0.35, 6, SCAFFOLD);
  // tenda: base baixa de lona e "telhado" alto
  box(x + 1.45, y + 1.45, 1.1, 1.1, 5, CANVAS);
  pyramid(x + 1.35, y + 1.35, 1.3, 1.3, 5, 26, CANVAS[1], CANVAS[2]);
  pyramid(x + 1.75, y + 1.75, 0.5, 0.5, 26, 4, TEAM_COLORS[team], TEAM_COLORS_DARK[team]);   // ponta colorida
  doorway([x + 1.8, y + 2.55], [x + 2.2, y + 2.55], 10, '#5a4630');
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

// Era II: salão comprido de madeira com telhado de palha, cercado
function drawVillage(b) {
  const { x, y, team } = b;
  palisade(x, y, false);
  box(x + 0.5, y + 0.5, 0.8, 0.6, 6, WOOD);                                  // lenha
  box(x + 1, y + 1.1, 2, 1.8, 15, WOOD);
  pyramid(x + 0.9, y + 1.0, 2.2, 2.0, 15, 18, THATCH[1], THATCH[2]);
  doorway([x + 1.75, y + 2.9], [x + 2.25, y + 2.9], 11, '#3a2818');
  doorway([x + 1.65, y + 2.91], [x + 2.35, y + 2.91], 14, TEAM_COLORS[team]);   // faixa do time
  doorway([x + 1.75, y + 2.92], [x + 2.25, y + 2.92], 11, '#3a2818');
  const [tx, ty] = worldToScreen(x + 2, y + 2);
  flag([tx, ty - 40 * cam.zoom], 14, TEAM_COLORS[team], G.time + b.id);
  palisade(x, y, true);
}

// Era III: praça de pedra, prefeitura com telhado de telha e torre do sino
function drawTown(b) {
  const { x, y, team } = b;
  const stone = b.type === 'camp' ? DARK_STONE : STONE;
  floor(x + 0.1, y + 0.1, 3.8, 3.8, 'rgba(170,160,140,.8)');
  cornerStakes(x, y, 8);
  // torre do sino (fundo)
  box(x + 0.5, y + 0.5, 0.9, 0.9, 50, stone);
  doorway([x + 0.7, y + 1.4], [x + 1.2, y + 1.4], 8, '#2a221c');
  pyramid(x + 0.42, y + 0.42, 1.06, 1.06, 50, 18, TEAM_COLORS[team], TEAM_COLORS_DARK[team]);
  // prefeitura
  box(x + 0.6, y + 1.3, 2.8, 2.1, 20, PLASTER);
  box(x + 1.4, y + 0.6, 2.0, 0.8, 20, PLASTER);
  pyramid(x + 0.5, y + 1.2, 3.0, 2.3, 20, 16, TILE_ROOF[0], TILE_ROOF[1]);
  pyramid(x + 1.3, y + 0.5, 2.2, 1.0, 20, 12, TILE_ROOF[0], TILE_ROOF[1]);
  doorway([x + 1.7, y + 3.4], [x + 2.3, y + 3.4], 13, '#3a2818');
  doorway([x + 3.4, y + 2.0], [x + 3.4, y + 2.5], 7, '#6a7a8a');            // janela
  const [tx, ty] = worldToScreen(x + 0.95, y + 0.95);
  flag([tx, ty - 74 * cam.zoom], 14, TEAM_COLORS[team], G.time + b.id);
}

function tower(x, y, height, stone, team, w = 0.75, roof = TEAM_COLORS[team], roofDark = TEAM_COLORS_DARK[team]) {
  box(x, y, w, w, height, stone);
  pyramid(x - 0.05, y - 0.05, w + 0.1, w + 0.1, height, 16 * w / 0.75, roof, roofDark);
}

// Era IV (Fortaleza) e V (Castelo, maior e com detalhes dourados)
// Desenho do castelo antigo (3x3) ampliado para o lote 4x4.
function drawCastle(b, grand) {
  const { x, y, team } = b;
  const stone = b.type === 'camp' ? DARK_STONE : STONE;
  const k = 4 / 3, H = grand ? 1.3 : 1.05, T = grand ? 0.95 : 0.85;   // escala do lote, altura, largura das torres
  const P = v => v * k;
  floor(x, y, 4, 4, SHADOW);
  if (grand) floor(x + 0.05, y + 0.05, 3.9, 3.9, 'rgba(170,160,140,.6)');
  tower(x + P(0.1), y + P(0.1), 44 * H, stone, team, T);
  box(x + P(0.25), y + P(0.25), P(2.5), P(2.5), 26 * H, stone);
  for (let i = 0; i < 7; i++) {
    box(x + P(0.3) + i * 0.48, y + P(2.55), 0.22, 0.2, 5, stone, 26 * H);
    box(x + P(2.55), y + P(0.3) + i * 0.48, 0.2, 0.22, 5, stone, 26 * H);
  }
  const keepH = 54 * H;
  box(x + P(1), y + P(1), P(1), P(1), keepH, stone);
  if (grand) {
    box(x + P(1) - 0.05, y + P(1) - 0.05, P(1) + 0.1, P(1) + 0.1, 4, ['#f5c623', '#c99a22', '#a8740f'], keepH - 4);   // faixa dourada
  }
  pyramid(x + P(0.95), y + P(0.95), P(1.1), P(1.1), keepH, 22, TEAM_COLORS[team], TEAM_COLORS_DARK[team]);
  const [cx, cy] = worldToScreen(x + 2, y + 2);
  if (grand) {
    // coroa no topo
    const z = cam.zoom, top = cy - (keepH + 22) * z;
    ctx.fillStyle = '#f5c623';
    ctx.beginPath(); ctx.moveTo(cx - 7 * z, top); ctx.lineTo(cx - 7 * z, top - 7 * z); ctx.lineTo(cx - 3.5 * z, top - 3 * z);
    ctx.lineTo(cx, top - 9 * z); ctx.lineTo(cx + 3.5 * z, top - 3 * z); ctx.lineTo(cx + 7 * z, top - 7 * z); ctx.lineTo(cx + 7 * z, top); ctx.fill();
  } else flag([cx, cy - (keepH + 20) * cam.zoom], 16, TEAM_COLORS[team], G.time);
  doorway([x + P(1.15), y + P(2.75)], [x + P(1.85), y + P(2.75)], 14 * H, '#2a221c');
  tower(x + P(0.1), y + P(2.15), 44 * H, stone, team, T);
  tower(x + P(2.15), y + P(0.1), 44 * H, stone, team, T);
  tower(x + P(2.15), y + P(2.15), 44 * H, stone, team, T);
  if (grand) for (const [i, j] of [[0.1, 2.15], [2.15, 0.1], [2.15, 2.15]]) {
    const [fx, fy] = worldToScreen(x + P(i) + T / 2, y + P(j) + T / 2);
    flag([fx, fy - (44 * H + 18) * cam.zoom], 10, TEAM_COLORS[team], G.time + i + j);
  }
}

// Era V: Castelo de verdade. Fosso com ponte, muralha nos 4 lados,
// torres de canto altas, guarita no portão e torre de menagem de dois
// andares com coroa. Tudo dentro do mesmo lote 4x4 (cresce para cima).
const GOLD = ['#f5c623', '#c99a22', '#a8740f'];
function drawGrandCastle(b) {
  const { x, y, team } = b;
  const stone = b.type === 'camp' ? DARK_STONE : STONE;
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
    box(x + i - 0.04, y + j - 0.04, w + 0.08, w + 0.08, 4, GOLD, h - 10);        // faixa dourada
    box(x + i - 0.06, y + j - 0.06, w + 0.12, w + 0.12, 6, stone, h);           // plataforma
    pyramid(x + i - 0.02, y + j - 0.02, w + 0.04, w + 0.04, h + 6, 24, TEAM_COLORS[team], TEAM_COLORS_DARK[team]);
    const [fx, fy] = worldToScreen(x + i + w / 2, y + j + w / 2);
    flag([fx, fy - (h + 30) * cam.zoom], 12, TEAM_COLORS[team], G.time + i * 3 + j);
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
  box(x + 1.41, y + 1.41, 1.18, 1.18, 5, GOLD, 82);
  pyramid(x + 1.38, y + 1.38, 1.24, 1.24, 88, 30, TEAM_COLORS[team], TEAM_COLORS_DARK[team]);
  doorway([x + 1.7, y + 2.76], [x + 2.3, y + 2.76], 16, '#2a221c');
  const [cx, cy] = worldToScreen(x + 2, y + 2);
  const z = cam.zoom, top = cy - 120 * z;
  ctx.fillStyle = '#f5c623';                                            // coroa
  ctx.beginPath(); ctx.moveTo(cx - 8 * z, top); ctx.lineTo(cx - 8 * z, top - 8 * z); ctx.lineTo(cx - 4 * z, top - 3.5 * z);
  ctx.lineTo(cx, top - 10 * z); ctx.lineTo(cx + 4 * z, top - 3.5 * z); ctx.lineTo(cx + 8 * z, top - 8 * z); ctx.lineTo(cx + 8 * z, top); ctx.fill();
  flag([cx, top - 12 * z], 20, TEAM_COLORS[team], G.time);
  // frente: muralhas da frente com guarita no portão, torre da frente
  box(x + 3.18, y + 1.2, 0.42, 1.6, W, stone); merlons(x + 3.18, y + 1.2, false, 1.6, W);
  box(x + 1.2, y + 3.18, 0.3, 0.42, W, stone);
  box(x + 2.5, y + 3.18, 0.3, 0.42, W, stone);
  box(x + 1.45, y + 3.05, 0.35, 0.68, 42, stone); pyramid(x + 1.42, y + 3.02, 0.41, 0.74, 42, 10, TEAM_COLORS[team], TEAM_COLORS_DARK[team]);
  box(x + 2.2, y + 3.05, 0.35, 0.68, 42, stone); pyramid(x + 2.17, y + 3.02, 0.41, 0.74, 42, 10, TEAM_COLORS[team], TEAM_COLORS_DARK[team]);
  box(x + 1.8, y + 3.18, 0.4, 0.42, 10, stone, 22);                    // arco do portão
  doorway([x + 1.82, y + 3.6], [x + 2.18, y + 3.6], 20, '#3a2a1c');
  bigTower(2.95, 2.95, 46, 0.8);
}

// Fazenda: terra arada com fileiras de plantação. A plantação fica mais
// baixa e amarelada conforme a comida acaba. Em obra, só aparece a terra.
function drawFarm(b) {
  const { x, y } = b, z = cam.zoom;
  const building = b.progress < 1;
  floor(x + 0.05, y + 0.05, 1.9, 1.9, building ? 'rgba(122,88,52,.75)' : '#7a5634');
  // cerquinha de madeira nas bordas
  ctx.strokeStyle = '#5b3f22'; ctx.lineWidth = 1.5 * z;
  const c = [worldToScreen(x + 0.05, y + 0.05), worldToScreen(x + 1.95, y + 0.05), worldToScreen(x + 1.95, y + 1.95), worldToScreen(x + 0.05, y + 1.95)];
  ctx.beginPath(); c.forEach((p, i) => i ? ctx.lineTo(p[0], p[1] - 3 * z) : ctx.moveTo(p[0], p[1] - 3 * z)); ctx.closePath(); ctx.stroke();
  // fileiras
  const rows = 6, grow = building ? b.progress : b.amount / BUILDINGS.farm.food;
  for (let r = 0; r < rows; r++) {
    const fy = y + 0.25 + r * 0.3;
    const a = worldToScreen(x + 0.2, fy), e = worldToScreen(x + 1.8, fy);
    ctx.strokeStyle = '#5e4128'; ctx.lineWidth = 2 * z;                    // sulco
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(e[0], e[1]); ctx.stroke();
    if (grow <= 0.02) continue;
    const h = (2 + grow * 6) * z;                                         // pés de trigo
    ctx.strokeStyle = grow > 0.35 ? '#c9b347' : '#a89a4a'; ctx.lineWidth = 1.3 * z;
    ctx.beginPath();
    for (let k = 0; k <= 8; k++) {
      const p = worldToScreen(x + 0.2 + k * 0.2, fy);
      ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + Math.sin(G.time * 2 + k + r) * 0.6 * z, p[1] - h);
    }
    ctx.stroke();
  }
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
function banner(cx, yf, top, len, team, gold) {
  panelL(cx - 0.09, cx + 0.09, yf, top - len, top, TEAM_COLORS[team]);
  poly([lift(cx - 0.09, yf, top - len), lift(cx + 0.09, yf, top - len), lift(cx, yf, top - len - 3)], TEAM_COLORS[team]);
  panelL(cx - 0.11, cx + 0.11, yf, top - 1, top + 0.6, gold ? GILT[0] : TIMBER);
}
// Remate no alto do telhado (Era V): bola dourada
function finial(wx, wy, h) { const p = lift(wx, wy, h), z = cam.zoom; ellipse(p[0], p[1] - 1.5 * z, 1.8 * z, 1.8 * z, GILT[0]); }

// Casa (2x2): corpo estreito com o oitão (e a porta) virado para a frente.
// Cresce de cabana a sobrado de pedra.
function drawHouse(b) {
  const { x, y, team } = b, era = eraOf(b);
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

// Torre de vigia: fuste de pedra, ameias, telhado com a cor do time
function drawTower(b) {
  const { x, y, team } = b;
  floor(x, y, 1, 1, SHADOW);
  box(x + 0.15, y + 0.15, 0.7, 0.7, 40, STONE);
  box(x + 0.08, y + 0.08, 0.84, 0.84, 6, STONE, 40);               // plataforma
  for (const [i, j] of [[0.08, 0.08], [0.72, 0.08], [0.08, 0.72], [0.72, 0.72]])
    box(x + i, y + j, 0.2, 0.2, 5, STONE, 46);                      // ameias
  doorway([x + 0.35, y + 0.86], [x + 0.62, y + 0.86], 7, '#2a221c');   // seteira/porta
  pyramid(x + 0.05, y + 0.05, 0.9, 0.9, 51, 14, TEAM_COLORS[team], TEAM_COLORS_DARK[team]);
  const [cx, cy] = worldToScreen(x + 0.5, y + 0.5);
  flag([cx, cy - 66 * cam.zoom], 10, TEAM_COLORS[team], G.time + b.id);
}


// Depósito (2x2): galpão largo e baixo, de lado para a frente, oitão à
// direita. De alpendre aberto a armazém de pedra com guincho.
function drawStore(b) {
  const { x, y, team } = b, era = eraOf(b), z = cam.zoom;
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

// Mina na jazida: morro de pedra com a boca do túnel escorada em madeira
// (pedra a partir da Era IV), a jazida na frente e um carrinho com ouro.
const ROCK = faces('#9a8466', 'stone'), ORE_CART = faces('#7a5634', 'wood');
function drawMine(b) {
  const { x, y, team } = b, era = G.age ? G.age[team] : 1, frame = era >= 4 ? STONE : WOOD_DARK;
  floor(x + 0.02, y + 0.02, 0.96, 0.96, SHADOW);
  box(x + 0.04, y + 0.04, 0.56, 0.5, 15, ROCK);                                // morro
  pyramid(x + 0.04, y + 0.04, 0.56, 0.5, 15, 9, '#7d6e58', '#66584a');
  doorway([x + 0.6, y + 0.14], [x + 0.6, y + 0.44], 9, '#1c140c');             // boca do túnel
  box(x + 0.58, y + 0.1, 0.07, 0.06, 11, frame);                               // escoras
  box(x + 0.58, y + 0.44, 0.07, 0.06, 11, frame);
  box(x + 0.57, y + 0.08, 0.09, 0.44, 2, frame, 10);                           // viga
  drawResource({ type: 'gold', x: x + 0.12, y: y + 0.22, amount: 1, id: b.id }); // a jazida
  // trilho e carrinho com ouro
  box(x + 0.66, y + 0.2, 0.3, 0.03, 0.6, WOOD_DARK); box(x + 0.66, y + 0.38, 0.3, 0.03, 0.6, WOOD_DARK);
  box(x + 0.7, y + 0.6, 0.24, 0.22, 4, ORE_CART);
  const c = worldToScreen(x + 0.82, y + 0.71), z = cam.zoom;
  ctx.fillStyle = '#f5c623'; ctx.beginPath(); ctx.ellipse(c[0], c[1] - 4.5 * z, 5 * z, 2.4 * z, 0, Math.PI, 0); ctx.fill();
  flag(worldToScreen(x + 0.32, y + 0.27), 26, TEAM_COLORS[team], G.time + b.id);
}

// Mina profunda: poço com castelete de madeira (roda no alto), monte de
// rocha tirada, casinha do guincho e carrinho com ouro. Era V: casinha de pedra.
function drawDeepMine(b) {
  const { x, y, team } = b, era = G.age ? G.age[team] : 4, rich = era >= 5, z = cam.zoom;
  floor(x, y, 2, 2, SHADOW);
  // monte de rocha tirada do poço (camadas, com pedras soltas)
  const h = worldToScreen(x + 0.45, y + 0.45);
  [[24, 11, -3, '#6c5e4c'], [19, 9, -8, '#7d6e58'], [13, 7, -13, '#8a7a62'], [7, 4, -17, '#9a8a70']]
    .forEach(([rx, ry, dy, c]) => ellipse(h[0], h[1] + dy * z, rx * z, ry * z, c));
  [[-14, -4], [9, -2], [-4, -11]].forEach(([dx, dy]) => ellipse(h[0] + dx * z, h[1] + dy * z, 2.6 * z, 1.8 * z, '#5a4e40'));
  box(x + 1.5, y + 0.2, 0.34, 0.26, 4, ORE_CART);                                 // carrinho com ouro
  const c = worldToScreen(x + 1.67, y + 0.33);
  ctx.fillStyle = '#f5c623'; ctx.beginPath(); ctx.ellipse(c[0], c[1] - 4.5 * z, 6 * z, 2.6 * z, 0, Math.PI, 0); ctx.fill();
  box(x + 0.15, y + 1.2, 0.55, 0.6, 11, rich ? STONE : WOOD);                     // casinha do guincho
  if (rich) pyramid(x + 0.1, y + 1.15, 0.65, 0.7, 11, 8, TILE_ROOF[0], TILE_ROOF[1]);
  else pyramid(x + 0.1, y + 1.15, 0.65, 0.7, 11, 8, SHINGLE[0], SHINGLE[1]);
  box(x + 0.75, y + 0.75, 0.7, 0.7, 5, STONE);                                    // boca do poço
  const m = worldToScreen(x + 1.1, y + 1.1);
  ctx.fillStyle = '#140e08'; ctx.beginPath(); ctx.ellipse(m[0], m[1] - 5 * z, 13 * z, 6.5 * z, 0, 0, Math.PI * 2); ctx.fill();
  const post = (px, py) => box(px, py, 0.07, 0.07, 34, WOOD_DARK);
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
  flag(worldToScreen(x + 1.9, y + 0.12), 30, TEAM_COLORS[team], G.time + b.id);
}

// Mercado: praça com três barracas de toldo listrado, caixotes e sacos.
// Era IV em diante: piso de pedra e barracas com telhado de telha.
function drawMarket(b) {
  const { x, y, team } = b, era = G.age ? G.age[team] : 1, rich = era >= 4;
  floor(x, y, 3, 3, SHADOW);
  if (rich) floor(x + 0.15, y + 0.15, 2.7, 2.7, 'rgba(176,166,146,.85)');   // praça de pedra (Era IV+)
  const stall = (sx, sy, a, c) => {
    box(sx, sy, 0.9, 0.55, 5, rich ? STONE : WOOD);                            // balcão
    box(sx + 0.04, sy + 0.04, 0.07, 0.07, 14, WOOD_DARK); box(sx + 0.79, sy + 0.04, 0.07, 0.07, 14, WOOD_DARK);
    box(sx + 0.04, sy + 0.44, 0.07, 0.07, 14, WOOD_DARK); box(sx + 0.79, sy + 0.44, 0.07, 0.07, 14, WOOD_DARK);
    if (rich) pyramid(sx - 0.05, sy - 0.05, 1, 0.65, 14, 8, TILE_ROOF[0], TILE_ROOF[1]);
    else pyramid(sx - 0.05, sy - 0.05, 1, 0.65, 14, 6, a, c);                  // toldo
    // mercadoria em cima do balcão
    const m = worldToScreen(sx + 0.45, sy + 0.28), z = cam.zoom;
    [['#d8323a', -6], ['#f5c623', 0], ['#7fbf4a', 6]].forEach(([col, dx]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(m[0] + dx * z, m[1] - 6.5 * z, 2.2 * z, 0, Math.PI * 2); ctx.fill(); });
  };
  stall(x + 0.25, y + 0.3, '#d8c07a', '#b39a52');
  stall(x + 1.7, y + 0.3, '#c9504a', '#9e3a35');
  stall(x + 0.3, y + 1.7, TEAM_COLORS[team], TEAM_COLORS_DARK[team]);
  box(x + 1.85, y + 1.9, 0.3, 0.3, 6, SCAFFOLD); box(x + 2.25, y + 1.95, 0.25, 0.25, 5, SCAFFOLD);   // caixotes
  box(x + 1.9, y + 2.35, 0.25, 0.25, 4, SCAFFOLD);
  const sack = worldToScreen(x + 2.45, y + 2.45), z = cam.zoom;
  ellipse(sack[0], sack[1] - 3 * z, 5 * z, 4 * z, '#d9c49a');
  flag(worldToScreen(x + 2.8, y + 0.25), 30, TEAM_COLORS[team], G.time + b.id);
}

function drawBarracks(b) {
  const { x, y, team } = b;
  floor(x, y, 3, 3, SHADOW);
  box(x + 0.3, y + 0.3, 2.4, 2.4, 22, BARRACKS_STONE);
  pyramid(x + 0.2, y + 0.2, 2.6, 2.6, 22, 22, BLUE_SLATE[0], BLUE_SLATE[1]);
  doorway([x + 1.1, y + 2.7], [x + 1.9, y + 2.7], 15, '#2a221c');
  flag(worldToScreen(x + 2.85, y + 2.85), 34, TEAM_COLORS[team], G.time);
  // estandarte na parede
  const a = worldToScreen(x + 2.7, y + 1.2), c = worldToScreen(x + 2.7, y + 2), z = cam.zoom;
  ctx.fillStyle = TEAM_COLORS[team];
  ctx.beginPath(); ctx.moveTo(a[0], a[1] - 4 * z); ctx.lineTo(c[0], c[1] - 4 * z);
  ctx.lineTo(c[0], c[1] - 18 * z); ctx.lineTo(a[0], a[1] - 18 * z); ctx.fill();
}

// Estábulo: celeiro de madeira com portão largo, fardos de feno e cerca
function drawStable(b) {
  const { x, y, team } = b, z = cam.zoom;
  floor(x, y, 3, 3, SHADOW);
  box(x + 0.35, y + 0.35, 2.3, 2.1, 18, BARN);      // celeiro vermelho
  pyramid(x + 0.25, y + 0.25, 2.5, 2.3, 18, 16, BARN_ROOF[0], BARN_ROOF[1]);
  doorway([x + 1.0, y + 2.45], [x + 2.0, y + 2.45], 14, '#2a1c12');            // portão largo
  // X branco do portão
  const a = worldToScreen(x + 1.0, y + 2.45), c = worldToScreen(x + 2.0, y + 2.45);
  ctx.strokeStyle = '#e9e2cf'; ctx.lineWidth = 1.4 * z;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1] - 14 * z); ctx.moveTo(c[0], c[1]); ctx.lineTo(a[0], a[1] - 14 * z); ctx.stroke();
  // fardos de feno na frente
  box(x + 2.65, y + 1.0, 0.3, 0.45, 6, ['#e2c55a', '#c4a43c', '#a68a2e']);
  box(x + 2.65, y + 1.55, 0.3, 0.45, 6, ['#e2c55a', '#c4a43c', '#a68a2e']);
  box(x + 2.65, y + 1.25, 0.3, 0.45, 6, ['#e2c55a', '#c4a43c', '#a68a2e'], 6);
  flag(worldToScreen(x + 0.35, y + 2.45), 30, TEAM_COLORS[team], G.time);
}

function smoke(sx, sy) {
  const z = cam.zoom;
  for (let i = 0; i < 3; i++) {
    const t = (G.time * 0.6 + i / 3) % 1;
    ctx.fillStyle = `rgba(200,200,200,${0.45 * (1 - t)})`;
    ctx.beginPath(); ctx.arc(sx + Math.sin(t * 6 + i) * 3 * z, sy - (34 + t * 22) * z, (3 + t * 4) * z, 0, Math.PI * 2); ctx.fill();
  }
}

// Ferreiro: oficina de pedra escura, chaminé com fumaça e bigorna na frente
function drawBlacksmith(b) {
  const { x, y, team } = b, z = cam.zoom;
  floor(x, y, 2, 2, SHADOW);
  box(x + 0.25, y + 0.25, 1.5, 1.5, 14, SMITH_STONE);
  pyramid(x + 0.15, y + 0.15, 1.7, 1.7, 14, 10, SLATE_ROOF[0], SLATE_ROOF[1]);
  box(x + 0.3, y + 0.3, 0.35, 0.35, 30, BRICK);    // chaminé
  // fumaça subindo (animada: fica fora do cache)
  const [sx, sy] = worldToScreen(x + 0.47, y + 0.47);
  animated(smoke, sx, sy);
  doorway([x + 0.7, y + 1.75], [x + 1.2, y + 1.75], 10, '#ff8a3a');            // brilho da forja
  // bigorna
  box(x + 1.82, y + 1.2, 0.14, 0.3, 4, ['#3c3f44', '#2c2e32', '#222427']);
  box(x + 1.78, y + 1.1, 0.22, 0.5, 2.5, ['#55595f', '#3c3f44', '#2c2e32'], 4);
  ctx.fillStyle = TEAM_COLORS[team];
  const p = worldToScreen(x + 1.75, y + 0.5);
  ctx.fillRect(p[0] - 1 * z, p[1] - 12 * z, 5 * z, 7 * z);                     // placa na cor do time
}


// ---------------------------------------------------------------------
// MURALHAS: cada peça liga nas vizinhas (muralha ou portão do mesmo time).
// b.links (ícones e prévia) = vizinhos já definidos: [x-1, x+1, y-1, y+1]
// ---------------------------------------------------------------------
function wallLinks(b) {
  const L = b.links || [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dy]) => {
    const x = b.x + dx, y = b.y + dy;
    if (!inBounds(x, y)) return false;
    const o = G.objectAt[tileIndex(x, y)];
    return !!o && o.kind === 'b' && o.team === b.team && (o.wall || o.gate);
  });
  return loneLinks(L, b.dir);
}

function drawWall(b) {
  const { x, y } = b, [xm, xp, ym, yp] = wallLinks(b);
  const stone = BUILDINGS[b.type].stone;
  if (!stone) {
    // Paliçada: estacas pontudas de alturas um pouco diferentes, presas por
    // duas travessas que seguem a direção da linha (eixo x e/ou eixo y)
    const alongX = xm || xp || !(ym || yp), alongY = ym || yp;
    const h = (i, j) => 13 + ((Math.floor((x + i) * 10) * 7 + Math.floor((y + j) * 10) * 13) % 4);
    const stake = (i, j) => {
      const H = h(i, j);
      box(x + i - 0.08, y + j - 0.08, 0.16, 0.16, H, WOOD);
      pyramid(x + i - 0.08, y + j - 0.08, 0.16, 0.16, H, 5, STAKE_TIP[0], STAKE_TIP[1]);
    };
    const pts = [[0.5, 0.5]];
    if (xm) pts.push([0.1, 0.5], [0.3, 0.5]);
    if (xp) pts.push([0.7, 0.5], [0.9, 0.5]);
    if (ym) pts.push([0.5, 0.1], [0.5, 0.3]);
    if (yp) pts.push([0.5, 0.7], [0.5, 0.9]);
    if (!xm && !xp && !ym && !yp) pts.push([0.3, 0.5], [0.7, 0.5]);
    pts.sort((a, c) => (a[0] + a[1]) - (c[0] + c[1]));
    floor(x + 0.15, y + 0.15, 0.7, 0.7, SHADOW);
    const rail = base => {
      if (alongX) box(x + (xm ? 0 : 0.3), y + 0.47, (xm ? 0.5 : 0.2) + (xp ? 0.5 : 0.2), 0.06, 2, WOOD_DARK, base);
      if (alongY) box(x + 0.47, y + (ym ? 0 : 0.3), 0.06, (ym ? 0.5 : 0.2) + (yp ? 0.5 : 0.2), 2, WOOD_DARK, base);
    };
    rail(4); rail(10);
    pts.forEach(([i, j]) => stake(i, j));
    return;
  }
  // Muralha de pedra: bloco grosso com ameias
  const H = b.wallH || 24, T = 0.27;   // wallH: muralha subindo (reforço)
  floor(x, y, 1, 1, SHADOW);
  const seg = (i, j, w, d) => {
    box(x + i, y + j, w, d, H, STONE);
    box(x + i, y + j, Math.min(w, 0.18), Math.min(d, 0.18), 5, STONE, H);   // ameia
  };
  if (xm) seg(0, 0.5 - T, 0.5 - T, 2 * T);
  if (ym) seg(0.5 - T, 0, 2 * T, 0.5 - T);
  box(x + 0.5 - T, y + 0.5 - T, 2 * T, 2 * T, H + 3, STONE);                 // pilar do meio
  box(x + 0.5 - T, y + 0.5 - T, 0.2, 0.2, 6, STONE, H + 3);
  box(x + 0.5 + T - 0.2, y + 0.5 + T - 0.2, 0.2, 0.2, 6, STONE, H + 3);
  if (xp) seg(0.5 + T, 0.5 - T, 0.5 - T, 2 * T);
  if (yp) seg(0.5 - T, 0.5 + T, 2 * T, 0.5 - T);
}

// Portão largo: as 3 peças olham o meio (wcx, wcy) e abrem juntas
const gateOpen = b => {
  if (!G.units) return false;
  const cx = (b.wg ? b.wcx : b.x) + 0.5, cy = (b.wg ? b.wcy : b.y) + 0.5;
  const rx = b.wg && b.wax === 'x' ? 2.6 : 1.6, ry = b.wg && b.wax === 'y' ? 2.6 : 1.6;
  return G.units.some(u => u.team === b.team && Math.abs(u.x - cx) < rx && Math.abs(u.y - cy) < ry);
};
// Vizinha do mesmo portão largo (para não pôr pilar entre as peças)
function mate(b, d) {
  if (b.mates) return b.mates[d < 0 ? 0 : 1];                 // prévia/ícone
  const x = b.x + (b.wax === 'x' ? d : 0), y = b.y + (b.wax === 'y' ? d : 0);
  const o = inBounds(x, y) && G.objectAt[tileIndex(x, y)];
  return !!o && o.wg === b.wg;
}

// Portão: dois pilares e a porta de madeira; abre quando uma unidade sua
// está perto (as do inimigo não passam)
function drawGate(b) {
  if (b.wg) return drawWideGate(b);
  const { x, y, team } = b, [xm, xp, ym, yp] = wallLinks(b);
  const alongY = (ym || yp) && !(xm || xp);   // a muralha corre no eixo y
  const open = gateOpen(b);
  const stone = BUILDINGS[b.type].stone;
  floor(x, y, 1, 1, SHADOW);
  // Pilares: de pedra (com arco) ou troncos grossos pontudos (madeira)
  const H = b.wallH || (stone ? 28 : 22), P = stone ? STONE : WOOD, door = stone ? WOOD : WOOD_DARK;
  const post = (px, py, w, d) => {
    box(px, py, w, d, H, P);
    if (!stone) pyramid(px, py, w, d, H, 7, STAKE_TIP[0], STAKE_TIP[1]);
  };
  // a porta: fechada vai até o chão; aberta fica levantada lá em cima
  const leaf = (px, py, w, d) => open ? box(px, py, w, d, 4, door, H - 8) : box(px, py, w, d, H - 6, door);
  if (!alongY) {
    post(x, y + 0.32, 0.24, 0.36);
    leaf(x + 0.24, y + 0.45, 0.52, 0.1);
    if (stone) box(x + 0.24, y + 0.32, 0.52, 0.36, 6, STONE, H - 6);   // arco
    else box(x + 0.2, y + 0.45, 0.6, 0.1, 3, WOOD_DARK, H - 5);      // viga
    post(x + 0.76, y + 0.32, 0.24, 0.36);
  } else {
    post(x + 0.32, y, 0.36, 0.24);
    leaf(x + 0.45, y + 0.24, 0.1, 0.52);
    if (stone) box(x + 0.32, y + 0.24, 0.36, 0.52, 6, STONE, H - 6);
    else box(x + 0.45, y + 0.2, 0.1, 0.6, 3, WOOD_DARK, H - 5);
    post(x + 0.32, y + 0.76, 0.36, 0.24);
  }
  const [cx, cy] = worldToScreen(x + 0.5, y + 0.5);
  flag([cx, cy - (H + 4) * cam.zoom], 9, TEAM_COLORS[team], G.time + (b.id || 0));
}

// Portão largo (3 peças): pilares só nas pontas (pedra: torrinhas mais
// altas), folha e viga/arco contínuos; a bandeira fica na peça do meio
function drawWideGate(b) {
  const { x, y, team } = b, alongY = b.wax === 'y', open = gateOpen(b), stone = BUILDINGS[b.type].stone;
  floor(x, y, 1, 1, SHADOW);
  const H = b.wallH || (stone ? 28 : 22), P = stone ? STONE : WOOD, door = stone ? WOOD : WOOD_DARK;
  const lo = !mate(b, -1), hi = !mate(b, 1), PH = H + (stone ? 8 : 4);
  // u = posição ao longo do eixo do portão (0..1 na casa), w = largura
  const at = (u, w, v, d) => alongY ? [x + v, y + u, d, w] : [x + u, y + v, w, d];
  const post = u => {
    const [px, py, pw, pd] = at(u, 0.3, 0.28, 0.44);
    box(px, py, pw, pd, PH, P);
    if (stone) { box(px, py, Math.min(pw, 0.12), Math.min(pd, 0.12), 5, STONE, PH); box(px + pw - Math.min(pw, 0.12), py + pd - Math.min(pd, 0.12), Math.min(pw, 0.12), Math.min(pd, 0.12), 5, STONE, PH); }
    else pyramid(px, py, pw, pd, PH, 8, STAKE_TIP[0], STAKE_TIP[1]);
  };
  const u0 = lo ? 0.3 : 0, u1 = hi ? 0.7 : 1;
  if (lo) post(0);
  const [lx, ly, lw, ld] = at(u0, u1 - u0, 0.45, 0.1);
  if (open) box(lx, ly, lw, ld, 4, door, H - 8); else box(lx, ly, lw, ld, H - 6, door);
  if (!open && b.wi === 0) { const [tx, ty, tw, td] = at(0.47, 0.06, 0.44, 0.12); box(tx, ty, tw, td, H - 6, alongY ? [door[0], door[1], TEAM_COLORS[team]] : [door[0], TEAM_COLORS[team], door[2]]); }   // faixa do time no meio
  const [ax, ay, aw, ad] = stone ? at(u0, u1 - u0, 0.28, 0.44) : at(u0, u1 - u0, 0.45, 0.1);
  box(ax, ay, aw, ad, stone ? 6 : 3, stone ? STONE : WOOD_DARK, H - (stone ? 6 : 5));
  if (hi) post(0.7);
  if (b.wi === 0) { const [cx, cy] = worldToScreen(x + 0.5, y + 0.5); flag([cx, cy - (H + 4) * cam.zoom], 11, TEAM_COLORS[team], G.time + (b.id || 0)); }
}

// Prévia e ícone do portão largo: as 3 peças em volta da casa (b.x, b.y)
function drawWidePreview(b) {
  const ax = b.dir === 1 ? 'y' : 'x', type = BUILDINGS[b.type].wide;
  for (const i of [-1, 0, 1]) drawWideGate({ ...b, type, gate: true, wg: 1, wi: i, wax: ax, wcx: b.x, wcy: b.y, mates: [i > -1, i < 1],
    x: b.x + (ax === 'x' ? i : 0), y: b.y + (ax === 'y' ? i : 0) });
}

// Reforço em andamento: a peça de madeira continua lá e a pedra vai subindo
function drawUpgrade(b) {
  const old = { ...b, type: b.upgradeFrom, progress: 1 };
  if (b.gate) drawGate(old); else drawWall(old);
  const rising = { ...b, progress: 1, wallH: Math.max(6, (b.gate ? 28 : 24) * b.progress) };
  if (b.gate) drawGate(rising); else drawWall(rising);
}

// Capela: nave de pedra clara com telhado, torre do sino com cruz e um
// vitral; em volta, um brilho suave mostra a área de cura
function drawChapel(b) {
  const { x, y, team } = b;
  floor(x, y, 2, 2, SHADOW);
  floor(x + 0.1, y + 0.1, 1.8, 1.8, 'rgba(190,230,170,.35)');
  box(x + 0.2, y + 0.55, 1.6, 1.2, 20, PLASTER);                           // nave
  pyramid(x + 0.12, y + 0.47, 1.76, 1.36, 20, 18, TILE_ROOF[0], TILE_ROOF[1]);
  doorway([x + 0.8, y + 1.75], [x + 1.2, y + 1.75], 12, '#4a3522');
  const [wx, wy] = worldToScreen(x + 1.8, y + 1.15);                       // vitral redondo
  ctx.fillStyle = '#8fd0ff'; ctx.beginPath(); ctx.arc(wx, wy - 13 * cam.zoom, 3.2 * cam.zoom, 0, Math.PI * 2); ctx.fill();
  box(x + 0.25, y + 0.1, 0.55, 0.55, 38, STONE);                           // torre do sino
  pyramid(x + 0.2, y + 0.05, 0.65, 0.65, 38, 16, TEAM_COLORS[team], TEAM_COLORS_DARK[team]);
  const [cx, cy] = worldToScreen(x + 0.525, y + 0.375), z = cam.zoom, top = cy - 56 * z;
  ctx.strokeStyle = '#e9d9a6'; ctx.lineWidth = 1.8 * z;                     // cruz
  ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx, top - 10 * z); ctx.moveTo(cx - 3.5 * z, top - 7 * z); ctx.lineTo(cx + 3.5 * z, top - 7 * z); ctx.stroke();
}

// Torre de pedra (Era IV): mais larga e alta, topo com ameias e estandarte
function drawStoneTower(b) {
  const { x, y, team } = b;
  floor(x, y, 1, 1, SHADOW);
  box(x + 0.06, y + 0.06, 0.88, 0.88, 12, DARK_STONE);              // base mais larga
  box(x + 0.12, y + 0.12, 0.76, 0.76, 56, STONE);
  box(x + 0.02, y + 0.02, 0.96, 0.96, 6, STONE, 56);                 // plataforma
  for (const [i, j] of [[0.02, 0.02], [0.4, 0.02], [0.78, 0.02], [0.02, 0.4], [0.02, 0.78], [0.78, 0.4], [0.4, 0.78], [0.78, 0.78]])
    box(x + i, y + j, 0.2, 0.2, 7, STONE, 62);                       // ameias
  doorway([x + 0.36, y + 0.88], [x + 0.64, y + 0.88], 9, '#2a221c');
  const [sx, sy] = worldToScreen(x + 0.94, y + 0.5), z = cam.zoom;   // estandarte pendurado
  ctx.fillStyle = TEAM_COLORS[team];
  ctx.beginPath(); ctx.moveTo(sx - 4 * z, sy - 50 * z); ctx.lineTo(sx + 4 * z, sy - 54 * z); ctx.lineTo(sx + 4 * z, sy - 36 * z); ctx.lineTo(sx, sy - 31 * z); ctx.lineTo(sx - 4 * z, sy - 32 * z); ctx.fill();
  const [cx, cy] = worldToScreen(x + 0.5, y + 0.5);
  flag([cx, cy - 70 * z], 12, TEAM_COLORS[team], G.time + b.id);
}

// Oficina de cerco: galpão aberto de madeira com uma máquina em obra
function drawSiegeWorkshop(b) {
  const { x, y, team } = b;
  floor(x, y, 3, 3, SHADOW);
  floor(x + 0.15, y + 0.15, 2.7, 2.7, 'rgba(120,92,58,.55)');
  box(x + 0.2, y + 0.2, 2.6, 0.25, 18, WOOD);                         // parede de trás
  box(x + 0.2, y + 0.45, 0.25, 2.35, 18, WOOD);
  box(x + 2.1, y + 2.3, 0.6, 0.35, 6, SCAFFOLD);                     // toras
  box(x + 2.15, y + 2.32, 0.5, 0.3, 5, SCAFFOLD, 6);
  box(x + 1.35, y + 0.45, 0.15, 0.15, 24, WOOD); box(x + 0.45, y + 1.35, 0.15, 0.15, 24, WOOD);   // pilares
  pyramid(x + 0.05, y + 0.05, 1.6, 1.6, 24, 16, THATCH[0], THATCH[2]);   // telhado só no canto de trás
  box(x + 1.3, y + 1.6, 1.3, 0.35, 5, WOOD);                          // catapulta em obra no pátio
  box(x + 1.85, y + 1.6, 0.2, 0.35, 18, WOOD, 5);
  box(x + 1.1, y + 1.72, 1.7, 0.12, 3, ['#6b4a2b', '#5a3b22', '#4a3018'], 21);
  box(x + 1.15, y + 1.66, 0.3, 0.25, 4, STONE, 24);
  box(x + 0.5, y + 2.4, 0.9, 0.3, 5, DARK_STONE); box(x + 0.6, y + 2.42, 0.7, 0.26, 4, DARK_STONE, 5);   // pedras de munição
  const [cx, cy] = worldToScreen(x + 1.5, y + 1.5);
  flag([cx, cy - 50 * cam.zoom], 12, TEAM_COLORS[team], G.time + b.id);
}
