// =====================================================================
// CHÃO
// Três camadas, todas feitas uma vez (ou quando algo parado muda):
//   1. CAMPO DE CORES (field): calculado ponto a ponto em meia resolução,
//      com ruído fixo do mapa. Mistura grama, areia e água sem o "tabuleiro"
//      de losangos: margens irregulares, água rasa e funda, espuma, manchas
//      de grama, terra exposta, terra batida em volta das bases e trilhas.
//   2. DETALHES (vetoriais, nítidos): tufos, flores, pedrinhas, gravetos,
//      marcas na areia e ondinhas. Nada amarelo nem vermelho (não parecer
//      ouro ou frutinha).
//   3. SOMBRAS das coisas paradas (árvores, prédios prontos seus).
// O chão é cortado em BLOCOS retangulares (na projeção isométrica), cada um
// desenhado no zoom atual e guardado: de perto fica nítido e, de longe,
// copiar blocos pequenos custa bem menos que esticar uma imagem gigante.
// Enquanto o zoom muda, o bloco antigo é esticado; quando o zoom para, os
// blocos são refeitos aos poucos (orçamento de tempo por quadro).
// A água ganha um brilho animado, leve, por cima.
// =====================================================================
import { drawStump } from './sprites.js';
import { drawNature, drawGlints } from './ground-art.js';
import { drawOldNature } from './ground-old.js';
import { MAP_SIZE as N, TILE_W, TILE_H, BUILDINGS } from '../config.js';
import { waterSteps } from '../map.js';
import { G, cam, view, tileIndex } from '../state.js';
import { worldToScreen } from '../camera.js';
import { ctx, style } from './draw.js';
import { isStatic, shadowRect, bakeShadows } from './shadows.js';
import { rng } from './materials.js';
import { free } from './cache.js';
import { redrawMinimapTiles } from './minimap.js';
import { TRAIL } from '../trilhas.js';
import { findBridges, drawBridge, bridgeRect, underBridge, banks, feet } from './bridge-art.js';

const HW = TILE_W / 2, HH = TILE_H / 2;
const CW = 512, CH = 256;                                // tamanho de um bloco (zoom 1)
// Dependem do tamanho do mapa: recalculados em buildGround (sizeGround)
let GW, GH, OX;     // imagem do chão no zoom 1
let RES;            // resolução do campo de cores: 0,5; 0,25 no mapa grande (custo e limite de canvas do celular)
let COLS, ROWS;
function sizeGround() {
  GW = N * TILE_W; GH = N * TILE_H; OX = GW / 2;
  RES = N > 96 ? 0.25 : 0.5;
  COLS = Math.ceil(GW / CW); ROWS = Math.ceil(GH / CH);
}
sizeGround();
const BUDGET_PX = 16e6, REBUILD_MS = 6, SETTLE_MS = 160, MARGIN = 2;

// ---------------------------------------------------------------------
// Ruído determinístico (por mapa)
// ---------------------------------------------------------------------
let SEED = 1;
function hash(ix, iy, s) {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(s, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y, s) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy, s), b = hash(ix + 1, iy, s), c = hash(ix, iy + 1, s), d = hash(ix + 1, iy + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y, s) => noise(x, y, s) * 0.65 + noise(x * 2.3, y * 2.3, s + 7) * 0.35;
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];

// ---------------------------------------------------------------------
// Paleta do terreno (rgb)
// ---------------------------------------------------------------------
const C = {
  grassWarm: [82, 128, 50], grassCool: [58, 114, 54], grassDry: [124, 132, 62],
  dirt: [128, 102, 66], dirtDark: [100, 80, 52], packed: [142, 124, 88], trodden: [112, 122, 64],
  sand: [216, 198, 142], sandWet: [180, 160, 110],
  // tons da areia do Deserto: clara, dourada (a de sempre), ocre, rosada e chão batido escuro
  dPale: [238, 224, 178], dOchre: [200, 162, 102], dRose: [198, 152, 112], dHard: [166, 140, 98],
  shallow: [66, 146, 164], deep: [30, 78, 126], foam: [226, 238, 236],
};

// Grades por casa (valor no centro da casa) e máscara de terra batida
let W, S, D, M, MR = 4, DESERT = false, NILE = null;   // NILE: passos até a água em cada casa (só no mapa do Nilo)
const idx = (x, y) => (y < 0 ? 0 : y >= N ? N - 1 : y) * N + (x < 0 ? 0 : x >= N ? N - 1 : x);
// Interpolação bilinear entre centros de casa
function bil(A, x, y) {
  const fx = x - 0.5, fy = y - 0.5, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy;
  const a = A[idx(ix, iy)], b = A[idx(ix + 1, iy)], c = A[idx(ix, iy + 1)], d = A[idx(ix + 1, iy + 1)];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// O mesmo com curva suave (B-spline quadrática): a margem sai arredondada, sem quina reta de casa em casa.
// Um pouco do bilinear fica, para um lago de uma casa só não sumir.
function curve(A, x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), u = x - ix, v = y - iy;
  const X = [(1 - u) * (1 - u) / 2, 0, u * u / 2], Y = [(1 - v) * (1 - v) / 2, 0, v * v / 2];
  X[1] = 1 - X[0] - X[2]; Y[1] = 1 - Y[0] - Y[2];
  let s = 0;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) s += A[idx(ix + i - 1, iy + j - 1)] * X[i] * Y[j];
  return s * 0.72 + bil(A, x, y) * 0.28;
}
// Quanto há de água num ponto: acima de 0,5 é água
function waterAt(x, y, smoothed = true) {
  let wv = (smoothed ? curve : bil)(W, x, y) + (fbm(x * 0.9, y * 0.9, SEED) - 0.5) * (smoothed ? 0.3 : 0.34) + (smoothed ? (noise(x * 2.1, y * 2.1, SEED + 9) - 0.5) * 0.13 : 0);   // recortes pequenos da margem
  if (wv > 0.3 && FEET.size) for (const [fx, fy] of FEET.get(Math.floor(y) * N + Math.floor(x)) || []) wv -= 1.1 * (1 - smooth(0.3, 0.95, Math.hypot(x - fx, y - fy)));   // pilarete de ponte: a margem avança até o pé dele
  return wv;
}
const isOld = (x, y) => !!G.oldGround && G.oldGround.has(idx(Math.floor(x), Math.floor(y)));   // chão antigo, só no Debug vitrine
function bilM(x, y) {
  const n = N * MR, fx = x * MR - 0.5, fy = y * MR - 0.5, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy;
  const at = (i, j) => M[(j < 0 ? 0 : j >= n ? n - 1 : j) * n + (i < 0 ? 0 : i >= n ? n - 1 : i)];
  const a = at(ix, iy), b = at(ix + 1, iy), c = at(ix, iy + 1), d = at(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// O que existe num ponto do mundo: tipo e cor (usado no campo, nos
// detalhes e no minimapa, para tudo concordar)
function sample(x, y) {
  // longe de água/areia (a maior parte do mapa) pula as contas da margem
  const nearShore = bil(S, x, y) > 0.04;
  const old = isOld(x, y), wv = nearShore ? waterAt(x, y, !old) : 0;
  if (wv > 0.5) {
    const depth = smooth(0.35, 0.95, bil(D, x, y) + (noise(x * 0.5, y * 0.5, SEED + 3) - 0.5) * 0.2);
    let c = mix(C.shallow, C.deep, depth);
    if (old) c = mix(c, C.foam, (1 - clamp01((wv - 0.5) / 0.06)) * 0.5);
    else {   // manchas largas mais claras e mais escuras: a água funda não fica uma cor só
      const k = 0.88 + 0.24 * fbm(x * 0.28, y * 0.28 + 3, SEED + 5);
      c = [c[0] * k, c[1] * k, c[2] * k];
    }
    return { kind: 'water', c, edge: wv - 0.5 };
  }
  const rio = NILE ? bil(NILE, x, y) + (noise(x * 0.3, y * 0.3, SEED + 61) - 0.5) * 3 : 0;   // Nilo: distância do rio
  const desert = DESERT || (NILE && G.tile[idx(Math.floor(x), Math.floor(y))] === 2 && rio > 6) || !!G.desertGround?.has(idx(Math.floor(x), Math.floor(y)));   // conjunto: só no Debug vitrine
  const big = noise(x * 0.11, y * 0.11, SEED + 11), mid = noise(x * 0.32, y * 0.32, SEED + 13);
  let c = mix(C.grassCool, C.grassWarm, smooth(0.2, 0.8, big));
  c = mix(c, C.grassDry, smooth(0.6, 0.86, mid) * 0.55);
  const lum = 0.9 + 0.2 * noise(x * 1.4, y * 1.4, SEED + 17);
  c = [c[0] * lum, c[1] * lum, c[2] * lum];
  if (NILE) {   // margem de verde fechado, depois a savana de capim amarelo
    c = mix(c, [58 * lum, 116 * lum, 46 * lum], (1 - smooth(2.5, 5.5, rio)) * 0.65);
    c = mix(c, mix([188, 166, 82], [164, 142, 70], mid).map(v => v * lum), smooth(3.5, 7.5, rio) * 0.9);
  }
  // terra: manchas naturais + terra batida (bases, trilhas, minas)
  const patch = smooth(0.74, 0.84, noise(x * 0.21, y * 0.21, SEED + 19) * 0.7 + noise(x * 0.6, y * 0.6, SEED + 20) * 0.3) * 0.65;
  const m = bilM(x, y);
  let worn = 0;
  if (m > 0.01) {
    // contorno irregular (ruído grosso + fino), faixa de grama pisada antes da terra
    // e ilhas de grama dentro, para o chão batido nascer do gramado e não parecer adesivo
    const shape = (fbm(x * 0.42, y * 0.42, SEED + 23) - 0.5) * 0.55 + (noise(x * 1.5, y * 1.5, SEED + 24) - 0.5) * 0.22;
    const trod = smooth(0.04, 0.4, m + shape * 0.8);
    if (trod > 0) c = mix(c, C.trodden, trod * 0.55);
    worn = smooth(0.32, 0.78, m + shape);
    const islands = smooth(0.62, 0.8, noise(x * 0.85, y * 0.85, SEED + 25)) * (1 - smooth(0.7, 0.95, m));
    worn *= 1 - islands * 0.75;
  }
  const dirt = Math.max(patch, worn);
  if (dirt > 0) {
    const t = noise(x * 1.8, y * 1.8, SEED + 29);
    // terra batida é mais clara e menos saturada que a mancha natural; varia por dentro
    const soil = mix(mix(C.dirt, C.dirtDark, t), C.packed, worn > patch ? 0.45 * (1 - t) : 0);
    c = mix(c, soil, dirt * 0.92);
  }
  // areia em volta da água (molhada perto da margem)
  let sand = 0;
  if (nearShore) {
    // Deserto: a borda da grama serpenteia mais (ruído grosso + fino), senão as manchas grandes ficam de quinas retas
    const sv = (old ? bil : curve)(S, x, y) + (desert
      ? (fbm(x * 0.3 + 9, y * 0.3, SEED + 37) - 0.5) * 0.9 + (fbm(x * 1.2, y * 1.2 + 5, SEED + 39) - 0.5) * 0.3
      : (fbm(x * 0.8 + 9, y * 0.8, SEED + 31) - 0.5) * 0.34);
    sand = smooth(0.42, 0.56, sv);
    if (sand > 0) {
      let base = C.sand;
      if (desert) {   // Deserto: dunas largas de tons diferentes (clara → ocre), faixas rosadas e manchas de chão batido
        base = mix(C.dPale, C.dOchre, smooth(0.32, 0.68, noise(x * 0.045, y * 0.045, SEED + 41)));
        base = mix(base, C.dRose, smooth(0.6, 0.8, noise(x * 0.16, y * 0.16, SEED + 43)) * 0.6);
        base = mix(base, C.dHard, smooth(0.7, 0.86, noise(x * 0.5, y * 0.2, SEED + 47)) * 0.5);
      }
      c = mix(c, mix(base, C.sandWet, smooth(0.36, 0.5, wv)), sand);
    }
  }
  return { kind: sand > 0.5 ? 'sand' : dirt > 0.5 ? 'dirt' : 'grass', c, edge: 0 };
}

// ---------------------------------------------------------------------
// Construção do chão (no começo da partida, ao carregar, na tela inicial)
// ---------------------------------------------------------------------
let field = null;                 // campo de cores (meia resolução)
let waterSpots = [];              // brilhos animados da água
let FEET = new Map();              // casa -> pés de pilarete de ponte ali perto
let BRIDGES = [];                 // pontes inteiras (bridge-art.js) e o retângulo de cada uma
let SEA = null, SALT = false;      // SEA = casas de água que ligam à borda do mapa num mapa de mar (sem junco nem vitória-régia)
let FOREST = null, FREE = null;   // FREE = casa vazia no começo (pedra de enfeite só aí)                // 1 = tinha árvore no começo da partida
const chunks = new Map();         // índice do bloco -> imagem guardada
let chunkPx = 0, frame = 0, lastZoom = 0, zoomAt = -1e9, casters = new Map(), castKey = '';

function mapSeed() {
  let h = 2166136261;
  for (let i = 0; i < G.tile.length; i += 7) { h ^= G.tile[i] + i; h = Math.imul(h, 16777619); }
  for (const r of G.resources.slice(0, 40)) { h ^= r.x * 31 + r.y; h = Math.imul(h, 16777619); }
  return (h >>> 0) % 100000;
}

// Máscara de terra batida: bases, chão das minas e passagens da mata (fixa, M0)
// mais os caminhos que surgem com o uso (trilhas.js), pintados por cima (M).
let M0 = null;
// cada forma só mexe nas células em volta dela (e dentro de `clip`, em casas)
function paint(x0, y0, x1, y1, f, clip) {
  const n = N * MR;
  if (clip) { x0 = Math.max(x0, clip[0]); y0 = Math.max(y0, clip[1]); x1 = Math.min(x1, clip[2]); y1 = Math.min(y1, clip[3]); }
  const i0 = Math.max(0, Math.floor(x0 * MR)), i1 = Math.min(n - 1, Math.ceil(x1 * MR));
  const j0 = Math.max(0, Math.floor(y0 * MR)), j1 = Math.min(n - 1, Math.ceil(y1 * MR));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const v = f((i + 0.5) / MR, (j + 0.5) / MR), o = j * n + i;
    if (v > M[o]) M[o] = v;
  }
}
function paintTrails(clip) {
  for (const p of G.trails?.paths || []) for (let k = 0; k < p.seen.length; k++) {
    if (!p.seen[k]) continue;
    const [ax, ay] = p.pts[k], [bx, by] = p.pts[k + 1], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, v = 0.66 * p.seen[k] / TRAIL.levels;
    paint(Math.min(ax, bx) - 0.6, Math.min(ay, by) - 0.6, Math.max(ax, bx) + 0.6, Math.max(ay, by) + 0.6, (x, y) => {
      const t = clamp01(((x - ax) * dx + (y - ay) * dy) / L), d = Math.hypot(x - ax - dx * t, y - ay - dy * t);
      return v * (1 - smooth(0.12, 0.55, d));
    }, clip);
  }
}
function buildWear() {
  const n = N * MR;
  M = new Float32Array(n * n);
  const bases = G.buildings.filter(b => BUILDINGS[b.type] && BUILDINGS[b.type].base).map(b => [b.x + b.size / 2, b.y + b.size / 2]);
  const golds = G.resources.filter(o => o.type === 'gold' || o.type === 'stone').map(o => [o.x + 0.5, o.y + 0.5]);
  for (const [bx, by] of bases) paint(bx - 4.3, by - 4.3, bx + 4.3, by + 4.3, (x, y) => 0.9 * (1 - smooth(1.4, 4.3, Math.hypot(x - bx, y - by))));
  if (G.lane) for (let i = 0; i < N * N; i++) if (G.lane[i]) { const x0 = i % N + 0.5, y0 = Math.floor(i / N) + 0.5; paint(x0 - 1.1, y0 - 1.1, x0 + 1.1, y0 + 1.1, (x, y) => 0.42 * (1 - smooth(0.3, 1.1, Math.hypot(x - x0, y - y0)))); }
  for (const [gx, gy] of golds) paint(gx - 1.7, gy - 1.7, gx + 1.7, gy + 1.7, (x, y) => 0.7 * (1 - smooth(0.4, 1.7, Math.hypot(x - gx, y - gy))));
  M0 = M.slice();
  paintTrails();
  G.trailDirty = [];
  pending.clear();
}

// Caminho que mudou durante a partida: repinta aos poucos, em quadrados de 2×2 casas
const pending = new Set(), BLOCK = 2;
function repaintTrails() {
  for (const [x0, y0, x1, y1] of G.trailDirty || []) {
    for (let j = Math.floor((y0 - 1) / BLOCK); j <= Math.floor((y1 + 1) / BLOCK); j++)
      for (let i = Math.floor((x0 - 1) / BLOCK); i <= Math.floor((x1 + 1) / BLOCK); i++)
        if (i >= 0 && j >= 0 && i * BLOCK < N && j * BLOCK < N) pending.add(j * N + i);
  }
  G.trailDirty = [];
  if (!pending.size) return;
  const t0 = performance.now(), g = field.getContext('2d'), n = N * MR;
  for (const key of pending) {
    if (performance.now() - t0 > 3) break;
    pending.delete(key);
    const x = (key % N) * BLOCK, y = Math.floor(key / N) * BLOCK, x1 = Math.min(N, x + BLOCK), y1 = Math.min(N, y + BLOCK);
    for (let j = y * MR; j < y1 * MR; j++) M.set(M0.subarray(j * n + x * MR, j * n + x1 * MR), j * n + x * MR);
    paintTrails([x, y, x1 - 0.5 / MR, y1 - 0.5 / MR]);
    // retângulo do losango das casas, na imagem do chão
    const R = [(x - y1) * HW + OX, (x + y) * HH, (x1 - y) * HW + OX, (x1 + y1) * HH];
    const px = Math.max(0, Math.floor(R[0] * RES)), py = Math.max(0, Math.floor(R[1] * RES));
    paintField(g, px, py, Math.min(field.width, Math.ceil(R[2] * RES)) - px, Math.min(field.height, Math.ceil(R[3] * RES)) - py);
    for (const [k, e] of chunks) {
      const [ci, cj] = k.split(',').map(Number), C2 = chunkRect(ci, cj);
      if (R[2] >= C2[0] && R[0] <= C2[2] && R[3] >= C2[1] && R[1] <= C2[3]) (e.patch ||= []).push(R);
    }
    redrawMinimapTiles({ x, y, size: BLOCK });
  }
  groundStats.trail = performance.now() - t0;
}

// Campo de cores, ponto a ponto, em meia resolução, num retângulo dele
function paintField(g, sx, sy, w, h) {
  if (w <= 0 || h <= 0) return;
  const img = g.createImageData(w, h), px = img.data;
  for (let j = 0; j < h; j++) {
    const py = sy + j, b = (py + 0.5) / RES / HH;
    for (let i = 0; i < w; i++) {
      const qx = sx + i, a = ((qx + 0.5) / RES - OX) / HW, x = (a + b) / 2, y = (b - a) / 2;
      if (x < -0.6 || y < -0.6 || x > N + 0.6 || y > N + 0.6) continue;   // passa da borda: o bloco recorta certinho
      const c = sample(Math.min(N - 0.01, Math.max(0.01, x)), Math.min(N - 0.01, Math.max(0.01, y))).c, d = (hash(qx, py, SEED + 41) - 0.5) * 6, o = (j * w + i) * 4;
      px[o] = c[0] + d; px[o + 1] = c[1] + d; px[o + 2] = c[2] + d; px[o + 3] = 255;
    }
  }
  g.putImageData(img, sx, sy);
}

export const groundStats = { gen: 0 };   // gen: muda a cada chão novo (cliff-art.js refaz os paredões)
// A placa de vídeo pode jogar fora o desenho guardado; aí o chão tem de ser refeito
export const groundOk = () => !!field && field.getContext('2d').getImageData(field.width >> 1, field.height >> 1, 1, 1).data[3] > 0;
// Mesmo terreno com outras coisas em cima (Debug vitrine): o chão fica, só os blocos
// são repintados aos poucos, com as sombras novas
export function refreshChunks() {
  casters = new Map(); castKey = '';
  for (const e of chunks.values()) e.dirty = true;
}
// Cor e tipo do chão num ponto do mapa
export const groundAt = (x, y) => sample(Math.min(N - 0.01, Math.max(0.01, x)), Math.min(N - 0.01, Math.max(0.01, y)));
export function buildGround() {
  let t = performance.now();
  sizeGround(); groundStats.gen++;
  SEED = mapSeed();
  DESERT = !!(G.map && G.map.type === 'desert');
  NILE = G.map?.type === 'nile' ? Float32Array.from(waterSteps()) : null;
  W = new Float32Array(N * N); S = new Float32Array(N * N); D = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) { W[i] = G.tile[i] === 1 || (G.tile[i] === 4 && !G.oldBridges?.has(i)) ? 1 : 0; S[i] = G.tile[i] ? 1 : 0; }
  BRIDGES = findBridges(G.tile, N, G.oldBridges).map(b => ({ b, r: bridgeRect(toG, b) }));
  for (const { b } of BRIDGES) for (const [x, y] of banks(b)) { const i = idx(Math.floor(x), Math.floor(y)); W[i] = Math.min(W[i], 0.2); S[i] = 1; }
  FEET = new Map();
  for (const { b } of BRIDGES) for (const f of feet(b)) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = (Math.floor(f[1]) + j) * N + Math.floor(f[0]) + i; FEET.set(k, [...(FEET.get(k) || []), f]); }
  // profundidade: média da água em volta (5x5)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let s = 0;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) s += W[idx(x + i, y + j)];
    D[y * N + x] = s / 25;
  }
  // mar: água ligada à borda, só nos mapas de mar
  SALT = /^sea/.test(G.map?.type || ''); SEA = new Uint8Array(N * N);
  if (G.seaGround) for (const i of G.seaGround) SEA[i] = 1;   // Debug vitrine: mar no meio do mapa
  if (SALT) {
    const open = [];
    const add = (x, y) => { if (x < 0 || y < 0 || x >= N || y >= N) return; const i = y * N + x; if (G.tile[i] === 1 && !SEA[i]) { SEA[i] = 1; open.push(i); } };
    for (let k = 0; k < N; k++) { add(k, 0); add(k, N - 1); add(0, k); add(N - 1, k); }
    while (open.length) { const i = open.pop(), x = i % N, y = (i - x) / N; add(x + 1, y); add(x - 1, y); add(x, y + 1); add(x, y - 1); }
  }
  // floresta do começo da partida (para a vegetação baixa nas bordas)
  FOREST = new Uint8Array(N * N); FREE = new Uint8Array(N * N);
  for (let i = 0; i < N * N; i++) FREE[i] = G.objectAt[i] ? 0 : 1;
  for (const r of G.resources) if (r.type === 'tree') FOREST[r.y * N + r.x] = 1;
  buildWear();
  groundStats.wear = performance.now() - t; t = performance.now();

  const fw = Math.ceil(GW * RES), fh = Math.ceil(GH * RES);
  if (field) free(field);
  field = document.createElement('canvas');
  field.width = fw; field.height = fh;
  paintField(field.getContext('2d'), 0, 0, fw, fh);
  groundStats.field = performance.now() - t; t = performance.now();

  // brilhos da água: um ou dois por casa de água
  waterSpots = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (G.tile[tileIndex(x, y)] !== 1) continue;
    const r = rng(SEED + x * 131 + y * 977);
    for (let k = 0; k < 2; k++) {
      const wx = x + 0.15 + r() * 0.7, wy = y + 0.15 + r() * 0.7;
      if (sample(wx, wy).kind === 'water' && !BRIDGES.some(({ b }) => underBridge(b, wx, wy))) waterSpots.push([wx, wy, r() * 6.28, 0.6 + r() * 0.8, isOld(wx, wy)]);
    }
  }
  groundStats.water = performance.now() - t;
  chunks.forEach(e => free(e.canvas)); chunks.clear(); chunkPx = 0; casters = new Map(); castKey = '';
}

// Cor de uma casa para o minimapa (mesma paleta do chão)
export function tileColor(i) {
  if (!field) return '#3a6b34';
  if (G.tile[i] === 4) return '#8e6d45';
  if (G.serraOn && G.serra[i]) return G.serra[i] === 1 ? '#1c120c' : { 3: '#93866f', 6: '#a89a84', 9: '#d6dce6' }[G.serra[i]];
  if (G.rel && G.rel[i]) { const r = G.rel[i]; if (r === 2 || r === 8) return r === 8 ? '#6b6457' : '#7d7566'; if (r >= 4 && r !== 8) return '#a08a5c'; }
  const x = i % N + 0.5, y = Math.floor(i / N) + 0.5, c = sample(x, y).c, k = G.rel && (G.rel[i] === 1 ? 1.18 : G.rel[i] === 3 ? 1.32 : 1);   // topo de platô: um pouco mais claro
  return `rgb(${Math.min(255, c[0] * k) | 0},${Math.min(255, c[1] * k) | 0},${Math.min(255, c[2] * k) | 0})`;
}

// ---------------------------------------------------------------------
// Detalhes vetoriais de um bloco (coordenadas da imagem do chão, zoom 1)
// ---------------------------------------------------------------------
const toG = (x, y) => [(x - y) * HW + OX, (x + y) * HH];

// Ponte antiga (até a v0.115.0), só no Debug vitrine (`G.oldBridges` = casas): tábuas em cada casa e corrimão nas bordas que dão para a água
function drawBridgeTiles(g, list) {
  if (!list.length) return;
  const isW = (x, y) => x >= 0 && y >= 0 && x < N && y < N && G.tile[tileIndex(x, y)] === 1;
  for (const [x, y] of list) {
    const [ax, ay] = toG(x, y), [bx, by] = toG(x + 1, y), [cx, cy] = toG(x + 1, y + 1), [dx, dy] = toG(x, y + 1);
    g.fillStyle = 'rgba(20,30,40,.35)'; g.beginPath(); g.moveTo(ax, ay + 3); g.lineTo(bx, by + 3); g.lineTo(cx, cy + 3); g.lineTo(dx, dy + 3); g.closePath(); g.fill();   // sombra na água
    g.fillStyle = (x + y) % 2 ? '#8e6d45' : '#977549';
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(cx, cy); g.lineTo(dx, dy); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(70,48,26,.75)'; g.lineWidth = 0.9; g.beginPath();
    for (const k of [0, 0.25, 0.5, 0.75]) { const [p, q] = toG(x + k, y), [r, s2] = toG(x, y + k); g.moveTo(p, q); g.lineTo(r, s2); }
    for (const k of [0.25, 0.5, 0.75]) { const [p, q] = toG(x + 1, y + k), [r, s2] = toG(x + k, y + 1); g.moveTo(p, q); g.lineTo(r, s2); }
    g.stroke();
  }
  // corrimão: nas bordas cuja vizinha é água
  g.lineCap = 'round';
  const rails = [];
  for (const [x, y] of list) {
    if (isW(x + 1, y)) rails.push([x + 1, y, x + 1, y + 1]);
    if (isW(x - 1, y)) rails.push([x, y, x, y + 1]);
    if (isW(x, y + 1)) rails.push([x, y + 1, x + 1, y + 1]);
    if (isW(x, y - 1)) rails.push([x, y, x + 1, y]);
  }
  for (const [x1, y1, x2, y2] of rails) {
    const [p, q] = toG(x1, y1), [r, s2] = toG(x2, y2);
    g.strokeStyle = '#4a3420'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(p, q); g.lineTo(p, q - 6); g.moveTo(r, s2); g.lineTo(r, s2 - 6); g.stroke();   // postes
    g.lineWidth = 2.2; g.beginPath(); g.moveTo(p, q - 6); g.lineTo(r, s2 - 6); g.stroke();
    g.strokeStyle = '#a98558'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(p, q - 6.8); g.lineTo(r, s2 - 6.8); g.stroke();
  }
}

// Consultas ao terreno para os enfeites (ground-art.js)
const terrain = {
  tile: (x, y) => G.tile[y * N + x],
  water: (x, y) => waterAt(x, y),
  kind: (x, y) => sample(x, y).kind,
  noise: (x, y, s) => noise(x, y, SEED + s),
  shore(x, y) { const w = W[y * N + x]; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (W[idx(x + i, y + j)] !== w) return true; return false; },
  calm: (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = idx(x + i, y + j); if (G.tile[k] === 4 || SEA[k]) return false; } return true; },
  still: (x, y) => !SEA[y * N + x] && G.map?.type !== 'river',
  woods(x, y) { if (FOREST[y * N + x]) return 0; let n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) n += FOREST[idx(x + i, y + j)]; return n; },
  free: (x, y) => FREE[y * N + x],
  dense: (x, y) => !!G.lane && G.objectAt[y * N + x]?.type === 'tree',   // mata fechada da Floresta densa
  get seed() { return SEED; },
  desert: (x, y) => DESERT || !!G.desertGround?.has(y * N + x),
  salt: (x, y) => SALT || !!G.seaGround && [-2, 0, 2].some(j => [-2, 0, 2].some(i => G.seaGround.has(idx(x + i, y + j)))),
};

function drawDetails(g, rect, z) {
  const tiles = [], olds = [], bridges = [];
  // casas cujo centro pode cair no retângulo (+ folga): a = x − y, b = x + y
  const a0 = (rect[0] - 40 - OX) / HW, a1 = (rect[2] + 40 - OX) / HW, b0 = (rect[1] - 30) / HH, b1 = (rect[3] + 30) / HH;
  const x0 = Math.max(0, Math.floor((a0 + b0) / 2 - 1)), x1 = Math.min(N - 1, Math.ceil((a1 + b1) / 2)),
    y0 = Math.max(0, Math.floor((b0 - a1) / 2 - 1)), y1 = Math.min(N - 1, Math.ceil((b1 - a0) / 2));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const [cx, cy] = toG(x + 0.5, y + 0.5);
    if (cx < rect[0] - 40 || cx > rect[2] + 40 || cy < rect[1] - 30 || cy > rect[3] + 30) continue;
    (isOld(x, y) ? olds : tiles).push([x, y]);
    if (G.oldBridges?.has(tileIndex(x, y))) bridges.push([x, y]);
  }
  drawNature(g, tiles, terrain, z, toG);
  if (olds.length) drawOldNature(g, olds, terrain, z, toG);
  drawBridgeTiles(g, bridges);
  for (const { b, r } of BRIDGES) if (r[0] < rect[2] && r[2] > rect[0] && r[1] < rect[3] && r[3] > rect[1]) drawBridge(g, toG, b, z < 0.62);
}

// Tocos das árvores cortadas (só desenho; somem ao carregar um jogo salvo)
function drawStumps(g, rect) {
  for (const [x, y] of G.stumps || []) {
    const [gx, gy] = toG(x + 0.5, y + 0.5);
    if (gx < rect[0] - 10 || gx > rect[2] + 10 || gy < rect[1] - 10 || gy > rect[3] + 10) continue;
    drawStump(g, gx, gy);
  }
}

// ---------------------------------------------------------------------
// Blocos
// ---------------------------------------------------------------------
function chunkRect(i, j) { return [i * CW, j * CH, Math.min(GW, (i + 1) * CW), Math.min(GH, (j + 1) * CH)]; }

function buildChunk(i, j, k, old) {
  const z = cam.zoom, s = z * view.dpr, R = chunkRect(i, j);
  const U0 = Math.floor(R[0] * s), V0 = Math.floor(R[1] * s), U1 = Math.floor(R[2] * s), V1 = Math.floor(R[3] * s);
  // MARGIN px de chão de verdade em volta: ao esticar o bloco, a placa de
  // vídeo mistura a borda com essa margem, e não com transparente (linhas)
  const w = Math.max(1, U1 - U0), h = Math.max(1, V1 - V0), cw = w + 2 * MARGIN, ch = h + 2 * MARGIN;
  const canvas = old && old.canvas.width === cw && old.canvas.height === ch ? old.canvas : document.createElement('canvas');
  if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
  const g = canvas.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch);
  const M = MARGIN / s;
  paintGround(g, s, U0, V0, [R[0] - M, R[1] - M, R[2] + M, R[3] + M], z);
  if (old) { chunkPx -= old.px; if (old.canvas !== canvas) free(old.canvas); }
  const e = { canvas, zoom: z, dpr: view.dpr, U0, V0, w, h, used: frame, px: cw * ch, dirty: false };
  chunks.set(k, e); chunkPx += e.px;
  return e;
}

// Pinta o chão (campo, detalhes, tocos, sombras assadas) dentro do retângulo RM (coordenadas do chão)
function paintGround(g, s, U0, V0, RM, z) {
  g.setTransform(s, 0, 0, s, MARGIN - U0, MARGIN - V0);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  // recorte no losango do mapa: borda lisa (o campo passa um pouco dela)
  g.beginPath(); g.moveTo(OX, 0); g.lineTo(GW, GH / 2); g.lineTo(OX, GH); g.lineTo(0, GH / 2); g.closePath(); g.clip();
  const pad = 2 + Math.ceil(MARGIN / s * RES);
  const sx = Math.max(0, Math.floor(RM[0] * RES) - pad), sy = Math.max(0, Math.floor(RM[1] * RES) - pad);
  const sw = Math.min(field.width - sx, Math.ceil((RM[2] - RM[0]) * RES) + 2 * pad), sh = Math.min(field.height - sy, Math.ceil((RM[3] - RM[1]) * RES) + 2 * pad);
  if (sw > 0 && sh > 0) g.drawImage(field, sx, sy, sw, sh, sx / RES, sy / RES, sw / RES, sh / RES);
  if (style.detail) drawDetails(g, RM, z);
  drawStumps(g, RM);
  if (style.shadows) bakeShadows(g, OX, casters.values(), RM);
}

// Remendo: refaz só o pedaço do bloco que mudou (árvore caiu, prédio novo).
// Refazer o bloco inteiro a cada árvore derrubada dava uma travadinha.
function patchChunk(e, rects) {
  const s = e.zoom * e.dpr, g = e.canvas.getContext('2d');
  let u0 = Infinity, v0 = Infinity, u1 = -Infinity, v1 = -Infinity;
  for (const r of rects) { u0 = Math.min(u0, r[0]); v0 = Math.min(v0, r[1]); u1 = Math.max(u1, r[2]); v1 = Math.max(v1, r[3]); }
  // em pixel do bloco, inteiro, com 2 px de folga e dentro dele
  const px0 = Math.max(0, Math.floor(u0 * s) - e.U0 + MARGIN - 2), py0 = Math.max(0, Math.floor(v0 * s) - e.V0 + MARGIN - 2);
  const px1 = Math.min(e.canvas.width, Math.ceil(u1 * s) - e.U0 + MARGIN + 2), py1 = Math.min(e.canvas.height, Math.ceil(v1 * s) - e.V0 + MARGIN + 2);
  if (px1 <= px0 || py1 <= py0) return;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.beginPath(); g.rect(px0, py0, px1 - px0, py1 - py0); g.clip();
  g.clearRect(px0, py0, px1 - px0, py1 - py0);
  const k = 1 / s, RM = [(px0 - MARGIN + e.U0) * k, (py0 - MARGIN + e.V0) * k, (px1 - MARGIN + e.U0) * k, (py1 - MARGIN + e.V0) * k];
  paintGround(g, s, e.U0, e.V0, RM, e.zoom);
  g.restore();
}

function evictChunks() {
  if (chunkPx <= BUDGET_PX) return;
  for (const [k, e] of [...chunks].sort((a, b) => a[1].used - b[1].used)) {
    if (chunkPx <= BUDGET_PX * 0.8 || e.used >= frame) break;
    chunks.delete(k); chunkPx -= e.px; free(e.canvas);
  }
}

// Sombras assadas: quando algo parado aparece/some, marca os blocos tocados
function updateCasters() {
  const rise = G.wallRise && G.wallRise[0] > 0 ? 'r' : '';
  const key = G.resources.length + '|' + G.buildings.length + '|' + G.buildings.reduce((a, b) => a + (b.progress >= 1 ? 1 : 0), 0) + '|' + (G.age ? G.age[0] : 1) + rise + style.shadows + style.detail;
  if (key === castKey) return;
  const first = !castKey;
  castKey = key;
  const now = new Map();
  for (const r of G.resources) if (!r.dead && isStatic(r)) now.set('r' + r.id, r);
  for (const b of G.buildings) if (!b.dead && isStatic(b)) now.set('b' + b.id + b.type + (b.era || (G.age ? G.age[b.team] : 1)), b);
  const touched = [];
  for (const [k, e] of casters) if (!now.has(k)) touched.push(shadowRect(e, OX));
  for (const [k, e] of now) if (!casters.has(k)) touched.push(shadowRect(e, OX));
  casters = now;
  if (first) return;
  for (const [k, e] of chunks) {
    const [i, j] = k.split(',').map(Number), R = chunkRect(i, j);
    const hit = touched.filter(t => t[2] >= R[0] && t[0] <= R[2] && t[3] >= R[1] && t[1] <= R[3]);
    if (hit.length) (e.patch ||= []).push(...hit);
  }
}

export function drawGround() {
  if (!field) return;
  const now = performance.now(), z = cam.zoom, dpr = view.dpr;
  frame++;
  if (z !== lastZoom) { lastZoom = z; zoomAt = now; }
  const settling = now - zoomAt < SETTLE_MS;
  updateCasters();
  repaintTrails();
  const [ox, oy] = worldToScreen(0, 0);
  const Ox = Math.round((ox - OX * z) * dpr), Oy = Math.round(oy * dpr);   // canto da imagem do chão, em pixel físico
  const s = z * dpr, W0 = view.w * dpr, H0 = view.h * dpr;
  let spent = 0;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
    const R = chunkRect(i, j);
    // bordas em pixel físico inteiro, iguais para os vizinhos (sem frestas)
    const x0 = Ox + Math.floor(R[0] * s), y0 = Oy + Math.floor(R[1] * s), x1 = Ox + Math.floor(R[2] * s), y1 = Oy + Math.floor(R[3] * s);
    if (x1 < 0 || y1 < 0 || x0 > W0 || y0 > H0) continue;
    const k = i + ',' + j;
    let e = chunks.get(k);
    const ok = e && e.zoom === z && e.dpr === dpr;
    if (ok && e.patch && !e.dirty) { patchChunk(e, e.patch); e.patch = null; }
    else if ((!ok || e.dirty || e.patch) && !settling && spent < REBUILD_MS) {
      const t0 = performance.now();
      e = buildChunk(i, j, k, e);
      spent += performance.now() - t0;
    }
    if (e && e.dpr === dpr && e.zoom === z) {
      e.used = frame;
      ctx.drawImage(e.canvas, MARGIN, MARGIN, e.w, e.h, x0, y0, e.w, e.h);
    } else if (e && e.dpr === dpr) {
      // zoom mudando: o bloco antigo esticado no lugar exato do novo,
      // com 1 px a mais para cobrir o arredondamento da borda
      e.used = frame;
      ctx.drawImage(e.canvas, MARGIN, MARGIN, e.w, e.h, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    } else {
      // ainda sem bloco: o campo de cores esticado (sem detalhes)
      ctx.drawImage(field, R[0] * RES, R[1] * RES, (R[2] - R[0]) * RES, (R[3] - R[1]) * RES, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    }
  }
  ctx.restore();
  evictChunks();
  groundStats.px = chunkPx; groundStats.chunks = chunks.size;
  drawWaterGlints();
}

// Relevo: o mesmo chão (blocos já prontos), desenhado `dy` pixels físicos mais acima;
// quem chama recorta só os topos dos platôs. Não monta bloco novo.
export function drawGroundLifted(dy, m, bbox) {   // m: transformação afim (px da tela) da rampa; bbox: retângulo (px físicos) do chão a usar
  if (!field) return;
  const z = cam.zoom, dpr = view.dpr, [ox, oy] = worldToScreen(0, 0), s = z * dpr;
  const Ox = Math.round((ox - OX * z) * dpr), Oy = Math.round(oy * dpr) - dy, W0 = view.w * dpr, H0 = view.h * dpr;
  ctx.save();
  if (m) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5]); ctx.scale(1 / dpr, 1 / dpr); }
  else ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
    const R = chunkRect(i, j);
    const x0 = Ox + Math.floor(R[0] * s), y0 = Oy + Math.floor(R[1] * s), x1 = Ox + Math.floor(R[2] * s), y1 = Oy + Math.floor(R[3] * s);
    if (bbox ? (x1 < bbox[0] || x0 > bbox[2] || y1 < bbox[1] || y0 > bbox[3]) : (x1 < 0 || y1 < 0 || x0 > W0 || y0 > H0)) continue;
    const e = chunks.get(i + ',' + j);
    if (e && e.dpr === dpr) {
      e.used = frame;
      if (e.zoom === z) ctx.drawImage(e.canvas, MARGIN, MARGIN, e.w, e.h, x0, y0, e.w, e.h);
      else ctx.drawImage(e.canvas, MARGIN, MARGIN, e.w, e.h, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    } else ctx.drawImage(field, R[0] * RES, R[1] * RES, (R[2] - R[0]) * RES, (R[3] - R[1]) * RES, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }
  ctx.restore();
}

// Brilho da água: traços claros que acendem e apagam devagar
function drawWaterGlints() {
  const z = cam.zoom;
  if (z < 0.55 || !waterSpots.length) return;
  const t = G.time, m = 30 * z;
  const list = [];
  let any = false;
  ctx.lineWidth = 1.4 * z; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(235,248,255,.42)'; ctx.beginPath();
  for (const [wx, wy, ph, sp, old] of waterSpots) {
    const a = Math.sin(t * sp + ph);
    if (a < 0.8) continue;
    const [sx, sy] = worldToScreen(wx, wy);
    if (sx < -m || sy < -m || sx > view.w + m || sy > view.h + m) continue;
    if (!old) { list.push([sx, sy, (a - 0.8) * 5]); continue; }
    const L = (a - 0.8) * 22 * z;
    ctx.moveTo(sx - L, sy); ctx.lineTo(sx + L, sy);
    any = true;
  }
  if (any) ctx.stroke();
  if (list.length) drawGlints(ctx, list, z);
}
