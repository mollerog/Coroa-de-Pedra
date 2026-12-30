// Serraria, Curral, Posto avançado, Pedreiros, Poço de ouro e Pedreira profunda do Egito.
// CANDIDATAS: ainda não aprovadas pelo Gabriel.
// Perfil: docs/arte/civ/egito.md; vistoria: docs/arte/egito-vistoria.md.
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, cornice, door, win, jar, hang, coberta, royalTiles, enclosure, mast, sunDisc } from './egypt-homes.js';
import { medidasCoberta } from '../coberta.js';
import { drawPenned } from './units-art.js';
import { worldToScreen } from '../camera.js';

const { OUT, EDGE_PX, scene, P: Q, shape, pen, beam, oval, tone, trace, lathe, lid, lerp, lit, log, rock, soil, pad, pennant, standard, under, stones } = K;
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', DARK = '#2b1410', PALM = '#8a6236', REED = '#cfae66', HAY = '#dcb558', WATER = '#3f93ad', BRONZE = '#d59a45', WOOD = '#b98a55', LINEN = '#efe6cc';

// ---------- peças comuns ----------
const frontBox = (b, x0, y0, x1, y1, h) => { const c = b.size / 2; if (dr.track.boxes) dr.track.boxes.push([b.x + c + x0, b.y + c + y0, x1 - x0, y1 - y0, h, 0]); };
const bands = era => (M, len) => { if (era >= 4) for (const [h0, c] of [[2.6, RED], [5.8, TEAL], ...(era === 5 ? [[9, GOLD]] : [])]) shape([M(0, h0), M(len, h0), M(len, h0 + 2.5), M(0, h0 + 2.5)], c, null, 0.8); };
function block(x0, x1, y0, y1, h, m, era, b = 0.035) {
  const F = frustum(x0, x1, y0, y1, 0, h, b, m.wall, { courses: true, brick: era === 2, paint: (M, len) => { bands(era)(M, len); under(M, 0, len, h, 4, 0.18); } });
  cornice(x0 + b, x1 - b, y0 + b, y1 - b, h, m, { d: 5, o: 0.045, gold: era === 5, ring: true, slim: true, paint: era > 2 });
  return { ...F, top: h + 5, len: (x1 - x0) * EDGE_PX, deep: (y1 - y0) * EDGE_PX };
}
// piso por era: I–III só terra batida; IV pedra lisa; V quadriculada
function ground(r, era, m) {
  soil(r, { c: '#9c7747', k: 0.68 });
  if (era < 4) return;
  pad(r - 0.08, m.floor, 0.1, 1.4);
  if (era === 5) royalTiles(r - 0.08, 0.1, m.floor);
}
// identificação do time: II bandeirinha · III estandarte sem pé · IV mastro · V mastro com pé robusto
function mark(b, x, y, era, team) {
  const clock = (b.id || 0) * 1.7;
  if (era <= 2 || (era === 3 && b.icon)) pennant(Q(x, y), 34, 15, team.c, team.d, false, clock);
  else if (era === 3) standard(x, y, 38, { team: team.c, dark: team.d }, false, 8, 16);
  else mast(x, y, era === 4 ? 46 : 54, team, era === 5, clock);
}
// Telhado de esteira/junco sobre esteios de palmeira (II e III): a mesma cobertura de pilares, com material leve
const reed = m => ({ ...m, trim: REED, floor: REED });
const pot = (x, y, k = 1) => jar(x, y, k);
function basket(x, y, k = 1, fill = '#e3b54a') {
  lathe(x, y, [[0, 0.075 * k], [7 * k, 0.11 * k]], '#bd9a52', M => { for (const h of [2.4, 4.8]) pen([-4, -2, 0, 2, 4].map(t => M(t, h * k)), '#8a6b34', 1); }, 1.4);
  lid(x, y, 0.11 * k, 7 * k, fill, 1.2);
}
// bloco de pedra talhado
function ashlar(x, y, w, d, h, t, c = '#dccfa9') {
  frustum(x, x + w, y, y + d, h, h + t, 0, c, { w: 1.4 });
}
// casas a partir do canto esquerdo onde a porta cai no meio do vão dos pilares NA TELA
const portaNoVao = (parede, fundo, saida, yPilar, r, folga) => { const { pilares: [a, z] } = medidasCoberta(parede, fundo, saida, yPilar, r, folga); return ((a + z) / 2 - (yPilar - fundo) - parede[0]) * EDGE_PX; };
const rope = (a, c, w = 1) => { pen([a, c], OUT, w + 0.8); pen([a, c], '#d3b47a', w * 0.7); };
// obelisco deitado (ou ainda preso na cava): fuste que afina para a ponta, piramídio e um risco de inscrições
function obelisk(x0, x1, y, w, h0, h, c, tip) {
  const t = w * 0.16, ym = y + w / 2;
  shape([Q(x0, y + w, h0), Q(x1, y + w - t, h0), Q(x1, y + w - t, h0 + h - 1.5), Q(x0, y + w, h0 + h)], tone(c, lit('L')), null, 1.5);
  shape([Q(x0, y + w, h0 + h), Q(x1, y + w - t, h0 + h - 1.5), Q(x1, y + t, h0 + h - 1.5), Q(x0, y, h0 + h)], tone(c, 1.18), () => { for (let x = x0 + 0.07; x < x1 - 0.05; x += 0.09) pen([Q(x, ym - 0.025, h0 + h - 0.7), Q(x + 0.03, ym + 0.025, h0 + h - 0.7)], 'rgba(90,45,30,.75)', 1.3); }, 1.4);
  const p = Q(x1 + 0.17, ym, h0 + h / 2);
  shape([Q(x1, y + w - t, h0), p, Q(x1, y + w - t, h0 + h - 1.5)], tone(tip, 0.86), null, 1.3);
  shape([Q(x1, y + w - t, h0 + h - 1.5), p, Q(x1, y + t, h0 + h - 1.5)], tone(tip, 1.12), null, 1.3);
}

// ================================================================ SERRARIA (2x2, Eras II a V)
// O que identifica: tronco em pé amarrado ao poste, serrado com serrote de bronze (como se serrava no Egito), e as tábuas.
// Níveis: 1 serrote · 2 Cavalete de serrar (dois postes e travessa) · 3 Balsas de toras (canal com a jangada à direita)
function raft() {
  shape([Q(0.62, 0.98), Q(0.98, 0.98), Q(0.98, -0.44), Q(0.62, -0.44)], '#c9a46a', null, 1.6);
  shape([Q(0.66, 0.94), Q(0.94, 0.94), Q(0.94, -0.4), Q(0.66, -0.4)], WATER, () => { for (const y of [-0.28, 0.75]) pen([Q(0.69, y), Q(0.9, y)], 'rgba(220,245,250,.7)', 1.2); }, 1.2);
  for (const x of [0.73, 0.81, 0.89]) log(Q(x, -0.18, 3), Q(x, 0.62, 3), 2.6);
  for (const y of [0, 0.44]) rope(Q(0.69, y, 6.4), Q(0.93, y, 6.4), 1.6);
}
function sawPost(x, y, tier) {
  const post = (px, h) => beam([Q(px, y, 0), Q(px, y, h)], 3, PALM);
  if (tier > 1) post(x - 0.3, 32);
  post(x, 30);
  // o tronco em pé, amarrado
  lathe(x + 0.1, y + 0.1, [[0, 0.085], [27, 0.075]], '#a8743f', M => { for (let k = 4; k < 26; k += 6) pen([M(-3, k), M(3, k + 2)], 'rgba(60,32,12,.55)', 0.9); }, 1.5);
  lid(x + 0.1, y + 0.1, 0.075, 27, '#dcb27c', 1.2);
  const fx = x + 0.1, fy = y + 0.1;
  for (const k of [8, 14]) rope(Q(x - 0.02, y, k), Q(fx + 0.09, fy + 0.02, k - 1), 2);
  pen([Q(fx + 0.02, fy + 0.08, 27), Q(fx + 0.02, fy + 0.08, 17)], DARK, 1.4);   // o corte que desce
  // serrote de bronze, cabo de madeira
  const a = Q(fx + 0.01, fy + 0.09, 19), c = Q(fx - 0.2, fy + 0.34, 13);
  shape([[a[0], a[1] - 2], [c[0], c[1] - 2.6], [c[0] + 0.6, c[1] + 2], [a[0], a[1] + 1.4]], BRONZE, () => pen([[c[0] + 1, c[1] + 0.6], [a[0], a[1] - 0.4]], '#ffe0a0', 0.8), 1.3);
  for (let i = 1; i < 6; i++) oval(lerp(c[0], a[0], i / 6) + 0.4, lerp(c[1] + 2.4, a[1] + 2, i / 6), 0.8, 0.8, '#6d4a26');
  beam([[c[0], c[1] - 3], [c[0] - 3, c[1] + 3]], 2.4, '#8a5a30');
  if (tier > 1) { beam([Q(x - 0.34, y, 31), Q(x + 0.04, y, 31)], 2.6, PALM); rope(Q(x - 0.12, y, 31), Q(fx, fy, 27), 1); }
}
function planks(x, y, n) {
  for (let i = 0; i < n; i++) { const o = (i % 2) * 0.03; frustum(x + o, x + 0.56 + o, y - o, y + 0.24 - o, i * 2.3, i * 2.3 + 2.3, 0, i % 2 ? '#d9b27c' : '#cc9f66', { w: 1.2 }); }
}
function sawmill(b, era, team, tier) {
  const m = mats(era);
  ground(0.98, era, m);
  soil(0.66, { c: '#c79c5c', k: era < 4 ? 0.55 : 0.4, sq: 0.7, bits: 0 });   // serragem
  const y0 = -0.88, yf = -0.56, x1 = tier === 3 ? 0.52 : 0.66;
  frontBox(b, -0.86, y0, x1, -0.1, 44);
  const stack = () => { for (const [d, k] of [[0, 3], [0.17, 3], [0.085, 7.4]]) log(Q(-0.56, -0.44 + d, k), Q(0.1, -0.44 + d, k), 2.8); };
  // o anexo fica à direita e rente à parede do fundo, para o pilar e a porta não se cobrirem
  const annex = (x0, x1b, h, k = 0.035) => block(x0, x1b, y0, yf, h, m, era, k);
  if (era === 2) {   // muro de tijolo cru e esteira de junco em esteios
    block(-0.82, x1, y0, yf, 36, m, era);
    stack();
    coberta([-0.82, x1], yf, reed(m), { saida: 0.46, yPilar: -0.18, h0: 29, h1: 32, r: 0.07, liso: PALM, folga: 0.16, cores: ['#8f6f32', '#a8863f'] });
  } else if (era === 3) {   // depósito de ferramentas à direita, cobertura no resto
    block(-0.82, 0.28, y0, yf, 36, m, era);
    const F = annex(0.28, x1 + 0.06, 40); door(F.L, F.len * 0.5, 8, 18, m, { small: true }); win(F.R, F.deep * 0.5, 19, m, 4, 7);
    stack();
    coberta([-0.82, 0.28], yf, m, { saida: 0.44, yPilar: -0.2, h0: 27, r: 0.075, folga: 0.16, liso: '#c9a06a', cores: [RED, TEAL] });
  } else if (era === 4) {
    block(-0.82, 0.24, y0, yf, 40, m, era);
    const F = annex(0.24, x1 + 0.08, 52); door(F.L, F.len * 0.5, 9, 19, m, { small: true }); hang(F.R, F.deep / 2, 46, 8, 15, team, false);
    stack();
    coberta([-0.82, 0.24], yf, m, { saida: 0.44, yPilar: -0.2, h0: 31, folga: 0.18, cores: [TEAL, RED] });
  } else {   // dois pilonos e o pórtico entre eles
    annex(-0.92, -0.56, 58, 0.06);
    block(-0.56, 0.2, y0, yf, 44, m, era);
    const R = annex(0.2, x1 + 0.1, 58, 0.06); door(R.L, R.len * 0.5, 9, 19, m, { small: true }); sunDisc(R.L, R.len * 0.5, 45, 0.45); hang(R.R, R.deep / 2, 52, 8, 17, team, true);
    stack();
    coberta([-0.56, 0.2], yf, m, { saida: 0.42, yPilar: -0.22, h0: 33, folga: 0.18, cores: [TEAL, RED], ouro: true });
  }
  if (tier === 3) raft();
  for (const [d, k] of [[0, 2.6], [0.16, 2.6], [0.08, 6.6]]) log(Q(-0.02, 0.1 + d, k), Q(0.5, 0.1 + d, k), 2.5);   // toras à direita do cavalete: nada passa sobre o serrote
  sawPost(-0.4, 0.22, tier);
  planks(-0.04, 0.6, 2 + tier);
  if (era <= 3) mark(b, -0.9, 0.78, era, team);   // canto da esquerda, longe do serrote
}
export const drawEgyptSawmillArt = (b, era, team, tier = 1) => scene(b, () => sawmill(b, Math.max(2, era), team, tier));

// ================================================================ CURRAL (Aprisco, 3x3, Eras II a V)
const FOLD = [[0.75, 1.75], [1.65, 1.6], [2.4, 1.95], [1.25, 2.2], [0.6, 2.45], [2.0, 2.4], [1.45, 2.58], [2.5, 1.5]];   // vagas do Aprisco medieval
const E = 1.38;
function shade(x0, x1, y0, yf, h, m, era, opts, side) {   // abrigo: parede do fundo, o bloco vizinho (side) e a cobertura em pilares
  block(x0, x1, y0, yf, h, m, era);
  if (side) side();
  coberta([x0, x1], yf, era < 4 ? reed(m) : m, opts);
}
function hay(x, y, k = 1) {
  lathe(x, y, [[0, 0.17 * k], [5 * k, 0.19 * k], [11 * k, 0.12 * k], [14 * k, 0.03]], HAY, M => { for (let i = 0; i < 18; i++) { const s = ((i * 37) % 21) / 10.5 - 1, h = (i * 7) % 11; pen([M(s * 6 * k, h * k), M(s * 6.4 * k, (h + 3) * k)], i % 3 ? 'rgba(132,90,30,.6)' : '#f4d98c', 0.8); } }, 1.5);
}
function trough(x0, x1, y0, y1, m) {
  frustum(x0, x1, y0, y1, 0, 7, 0.008, m.trim, { w: 1.4 });
  shape([Q(x0 + 0.06, y1 - 0.06, 7), Q(x1 - 0.06, y1 - 0.06, 7), Q(x1 - 0.06, y0 + 0.06, 7), Q(x0 + 0.06, y0 + 0.06, 7)], WATER, () => pen([Q(x0 + 0.1, y0 + 0.1, 7), Q(x0 + 0.1, y1 - 0.14, 7)], 'rgba(220,245,250,.75)', 1.2), 1);
}
// silo redondo de ração (Era V)
function silo(x, y, m) {
  lathe(x, y, [[0, 0.26], [20, 0.25], [30, 0.2], [37, 0.09], [39, 0.03]], m.wall, M => { for (const [h, c] of [[2.6, RED], [5.6, TEAL], [20, GOLD]]) pen([-12, -8, -4, 0, 4, 8, 12].map(t => M(t, h)), c, 2.2); }, 1.8);
  const d = Q(x + 0.17, y + 0.17, 0); shape([[d[0] - 4, d[1]], [d[0] - 4, d[1] - 9], [d[0], d[1] - 11], [d[0] + 4, d[1] - 9], [d[0] + 4, d[1]]], DARK, null, 1.2);
}
const WALL_H = [0, 0, 10, 11, 12, 13];
// Pilares do portão: face de fora rente à do muro, engrossam só para dentro; o muro termina no lado de fora de cada um
const POST = 0.15;
const posts = (xs, y, h, m, era) => { for (const x of xs) { frustum(x - POST, x + POST, y - 0.3, y, 0, h, 0.02, m.wall, { courses: true, paint: bands(era) }); cornice(x - POST + 0.02, x + POST - 0.02, y - 0.28, y - 0.02, h, m, { d: 3.5, o: 0.035, gold: era === 5, ring: true, slim: true, paint: era > 2 }); } };
const muroAte = x => x + POST - 0.02;   // onde o muro termina, já por baixo do talude do pilar
function leaf(x, dir) {   // folha de tábuas encostada para dentro
  const P = (u, z) => Q(x + dir * 0.06 * u, E - 0.3 - 0.42 * u, z);
  shape([P(0, 1), P(1, 1), P(1, 11), P(0, 11)], '#a8743f', () => { for (const u of [0.33, 0.66]) pen([P(u, 1), P(u, 11)], 'rgba(60,32,12,.6)', 0.9); pen([P(0, 3), P(1, 3)], '#c8862f', 1.5); pen([P(0, 8), P(1, 8)], '#c8862f', 1.5); }, 1.4);
}
function foldBack(b, era, team, m, wall) {
  ground(1.48, era, m);
  soil(1.1, { c: era < 4 ? '#8d7f3e' : '#a08a52', k: 0.5, bits: 0 });
  wall.back();
  frontBox(b, -1.2, -1.22, 1.2, -0.4, 40);
  const tall = (x0, x1, h, k) => block(x0, x1, -1.22, -0.86, h, m, era, k);
  if (era === 2) {
    shade(-0.9, 0.9, -1.2, -0.86, 29, m, era, { saida: 0.46, yPilar: -0.5, h0: 22, h1: 25, r: 0.07, liso: PALM, folga: 0.18, cores: ['#8f6f32', '#a8863f'] });
  } else if (era === 3) {
    shade(-0.9, 0.56, -1.22, -0.86, 33, m, era, { saida: 0.46, yPilar: -0.5, h0: 25, h1: 29, r: 0.075, liso: '#c9a06a', folga: 0.18, cores: [RED, TEAL] },
      () => { const F = tall(0.56, 1.22, 38); door(F.L, F.len * 0.5, 8, 18, m, { small: true }); });
  } else if (era === 4) {
    shade(-1.08, 0.5, -1.22, -0.86, 36, m, era, { saida: 0.46, yPilar: -0.5, h0: 27, folga: 0.18, cores: [TEAL, RED] },
      () => { const F = tall(0.5, 1.22, 50); door(F.L, F.len * 0.5, 9, 19, m, { small: true }); hang(F.R, F.deep / 2, 44, 7, 14, team, false); });
  } else {
    silo(-1.04, -0.68, m);
    shade(-0.56, 0.46, -1.22, -0.86, 42, m, era, { saida: 0.46, yPilar: -0.5, h0: 31, folga: 0.18, cores: [TEAL, RED], ouro: true },
      () => { const F = tall(0.46, 1.22, 58, 0.06); door(F.L, F.len * 0.5, 9, 20, m, { small: true }); sunDisc(F.L, F.len * 0.5, 44, 0.5); hang(F.R, F.deep / 2, 52, 8, 17, team, true); });
  }
  hay(-1.08, -0.02, 0.85);
  trough(0.82, 1.14, -0.3, 0.5, m);
}
function foldFore(b, era, team, m, wall) {
  wall.front(() => { leaf(-0.38, 1); leaf(0.38, -1); posts([-0.55, 0.55], E, era === 2 ? 14 : era === 3 ? 17 : era === 4 ? 21 : 25, m, era); });
  if (era <= 3) mark(b, -1.6, 0.9, era, team);
}
const herd = b => (b.pen || []).map((t, i) => [t, i, ...FOLD[i % FOLD.length]]).sort((p, q) => p[2] + p[3] - q[2] - q[3]).forEach(([t, i, u, v]) => drawPenned(t, b.team, i, ...worldToScreen(b.x + u, b.y + v)));
export function drawEgyptFoldArt(b, era, team) {
  const e = Math.max(2, era), m = mats(e);
  const wall = () => enclosure(-E, E, -E, E, WALL_H[e], m, { closed: true, gap: [-muroAte(0.55), muroAte(0.55)] });
  scene(b, () => foldBack(b, e, team, m, wall())); herd(b); scene(b, () => foldFore(b, e, team, m, wall()));
}

// ================================================================ POSTO AVANÇADO (3x3, Eras II a V)
// Posto de fronteira: casa com escada para o terraço, torre de vigia que cresce por era, armazém coberto e poço.
// Estacada pesquisada: o muro baixo vira muro alto com merlões.
function well(x, y, era, m) {
  const r = 0.2;
  lathe(x, y, [[0, r], [8, r * 0.96]], m.low, M => stones(M, -M.a, M.a, 0, 8, { row: 3.6, block: 6 }), 1.7);
  lid(x, y, r * 0.96, 8, m.trim, 1.5); lid(x, y, r * 0.66, 8, era > 3 ? '#1d4757' : '#17100c', 1.2);
  beam([Q(x - 0.2, y, 0), Q(x - 0.2, y, 22)], 2.4, PALM); beam([Q(x + 0.2, y, 0), Q(x + 0.2, y, 22)], 2.4, PALM);
  beam([Q(x - 0.25, y, 22), Q(x + 0.25, y, 22)], 2.6, PALM);
  rope(Q(x, y, 21), Q(x, y, 13), 1); lathe(x, y, [[9, 0.05], [14, 0.07]], '#96673e', null, 1.2);
}
// Ameias da Estacada: da largura do topo do muro, rentes às duas faces, uma em cada quina e as outras com vãos iguais
const AM = { fora: E - 0.035, dentro: E - 0.17, len: 0.17 };
function merlons(side, m, h, porta) {
  const { fora, dentro, len } = AM, one = (x0, x1, y0, y1) => frustum(x0, x1, y0, y1, h, h + 6, 0, m.low, { w: 1.3 });
  const fila = (a, z, f) => { const n = Math.max(1, Math.round((z - a - len) / (len * 2))), v = (z - a - n * len) / (n + 1); for (let i = 0; i < n; i++) f(a + v + i * (len + v)); };
  const quina = (sx, sy) => one(...(sx < 0 ? [-fora, -dentro] : [dentro, fora]), ...(sy < 0 ? [-fora, -dentro] : [dentro, fora]));
  if (side === 'back') {
    quina(-1, -1);
    fila(-dentro, dentro, y => one(-fora, -dentro, y, y + len));
    fila(-dentro, dentro, x => one(x, x + len, -fora, -dentro));
  } else {
    quina(1, -1); quina(-1, 1);
    fila(-dentro, -porta, x => one(x, x + len, dentro, fora));
    fila(porta, dentro, x => one(x, x + len, dentro, fora));
    fila(-dentro, dentro, y => one(dentro, fora, y, y + len));
    quina(1, 1);
  }
}
function stair(x0, x1, y0, y1, h, n, c) {   // escada encostada na parede, subindo para o fundo
  for (let i = n - 1; i >= 0; i--) { const d = (y1 - y0) / n; frustum(x0, x1, y1 - (i + 1) * d, y1 - i * d, 0, h * (i + 1) / n, 0, c, { w: 1.2 }); }
}
function outpost(b, era, team, stock) {
  const m = mats(era), H = stock ? 20 : [0, 0, 8, 9, 10, 11][era], gap = 0.42;
  const wall = enclosure(-E, E, -E, E, H, m, { closed: true, gap: [-muroAte(gap + 0.1), muroAte(gap + 0.1)] });
  ground(1.48, era, m);
  wall.back(); if (stock) merlons('back', m, H);
  frontBox(b, -1.16, -1.16, 0.3, -0.2, 54);
  // casa do posto
  const hh = [0, 0, 27, 31, 33, 36][era];
  const casa = (x0, x1, y1) => { const F = block(x0, x1, -1.14, y1, hh, m, era); door(F.L, F.len * 0.5 - 1.2, 9, 17, m, { small: true }); if (era > 2) for (const u of [0.18, 0.82]) win(F.L, F.len * u, 16, m, 5, 7); win(F.R, F.deep * 0.5, 16, m, 5, 7); return F; };
  if (era === 2) {   // II ainda sem torre: vigia no terraço, com a escada de mão na parede
    casa(-1.14, 0.14, -0.3);
    const L = (x, k) => Q(x, lerp(-0.08, -0.3, k / (hh + 7)), k);
    for (const x of [-1.04, -0.86]) beam([L(x, 0), L(x, hh + 7)], 2.2, PALM);
    for (let k = 5; k < hh + 3; k += 6) beam([L(-1.04, k), L(-0.86, k)], 1.4, PALM);
  } else {   // III torre baixa · IV torre em talude · V torre alta
    const th = [0, 0, 0, 50, 62, 76][era];
    const T = block(-1.18, -0.6, -1.18, -0.6, th, m, era, 0.06 + (era - 3) * 0.015);
    for (const M of [T.L, T.R]) win(M, 0.29 * EDGE_PX, th - 12, m, 4.6, 7);
    if (era >= 4) hang(T.L, 0.29 * EDGE_PX, th - 18, 9, era === 5 ? 20 : 16, team, era === 5);
    if (era === 5) sunDisc(T.R, 0.29 * EDGE_PX, th - 28, 0.45);
    casa(-0.62, 0.3, -0.34);
  }
  stair(era === 2 ? 0.14 : 0.3, era === 2 ? 0.34 : 0.5, -1.06, -0.36, hh, 6, m.low);
  // armazém do posto: parede e cobertura em pilares, com os jarros e cestos
  block(0.62, 1.2, -1.16, -0.86, 28, m, era);
  pot(0.76, -0.66, 1.1); basket(1.02, -0.68, 1);
  coberta([0.62, 1.2], -0.86, era < 4 ? reed(m) : m, { saida: 0.4, yPilar: -0.56, h0: 21, h1: 24, r: 0.065, folga: 0.12, liso: era < 4 ? PALM : null, cores: era < 4 ? ['#8f6f32', '#a8863f'] : [TEAL, RED], ouro: era === 5 });
  well(0.86, 0.36, era, m);
  pot(0.56, 0.86); pot(0.76, 0.96, 0.85); basket(1.04, 0.9, 1.1, '#c9793f');
  ashlar(-0.6, 0.5, 0.3, 0.22, 0, 7, '#cda874'); ashlar(-0.56, 0.54, 0.22, 0.16, 7, 6, '#d9b985');
  mark(b, -1.08, 0.38, era, team);
  wall.front(() => posts([-gap - 0.1, gap + 0.1], E, H + [0, 0, 8, 10, 14, 18][era], m, era));
  if (stock) merlons('front', m, H, gap + 0.1 + POST);
}
export const drawEgyptOutpostArt = (b, era, team, stock) => scene(b, () => outpost(b, Math.max(2, era), team, stock));

// ================================================================ PEDREIROS (Cantaria, 2x2, Eras III a V)
// O que identifica: a obra em pedra no pátio. III tambor de coluna · IV estátua sentada saindo do bloco · V obelisco deitado e estátua pronta
function drum(x, y, h, m, carved) {
  lathe(x, y, [[0, 0.17], [h, 0.165]], m.wall, M => { for (let t = -9; t <= 9; t += 4.5) pen([M(t, 0), M(t, carved ? h * 0.6 : h)], 'rgba(90,64,36,.45)', 0.9); }, 1.6);
  lid(x, y, 0.165, h, m.trim, 1.4); lid(x, y, 0.06, h, tone(m.low, 0.9), 0.8);
}
// estátua de um escriba-rei sentado, pela metade ou pronta
function statue(x, y, m, era) {
  const c = era === 5 ? '#e9d7a8' : '#d8c08c';
  frustum(x - 0.2, x + 0.2, y - 0.2, y + 0.2, 0, 8, 0.015, m.granite, { w: 1.5 });
  frustum(x - 0.13, x + 0.13, y - 0.14, y + 0.1, 8, 20, 0.01, c, { w: 1.4 });
  const [cx, cy] = Q(x, y, 20), at = (dx, dy) => [cx + dx, cy + dy];
  shape([at(-7, 1), at(-5.4, -12), at(5.4, -12), at(7, 1)], c, () => pen([at(0, -12), at(0, 1)], 'rgba(90,60,30,.4)', 0.9), 1.4);
  if (era === 4) { shape([at(-6, -12), at(-4, -23), at(1, -25), at(6, -21), at(5, -12)], tone(c, 0.92), () => { pen([at(-4, -22), at(-1, -15)], 'rgba(90,60,30,.55)', 0.9); pen([at(2, -24), at(3, -14)], 'rgba(90,60,30,.55)', 0.9); }, 1.4); return; }
  shape([at(-8.4, -9), at(-6.6, -22), at(0, -25.4), at(6.6, -22), at(8.4, -9), at(4, -13), at(-4, -13)], GOLD, () => { for (const k of [-19, -15.4, -12]) pen([at(-8, k), at(8, k)], TEAL, 1.3); }, 1.3);
  oval(cx, cy - 17.6, 3.8, 4.4, c, 1); for (const g of [-1, 1]) oval(cx + g * 1.4, cy - 18.4, 0.6, 0.5, DARK); pen([at(-1.2, -15.6), at(1.2, -15.6)], DARK, 0.8);
}
// alavanca em tripé com o bloco pendurado
function tripod(x, y, h) {
  for (const [u, v] of [[-0.22, 0.04], [0.04, -0.22], [0.2, 0.18]]) beam([Q(x + u, y + v, 0), Q(x, y, h)], 2.4, PALM);
  const t = Q(x, y, h); oval(t[0], t[1], 2.6, 2.6, '#c9ab76', 1.2);
  oval(...Q(x, y), 9, 4.5, 'rgba(50,30,10,.3)');   // sombra: o bloco está suspenso
  rope(t, Q(x, y, 16), 1.2); ashlar(x - 0.11, y - 0.09, 0.22, 0.18, 8, 8);
}
function sled(x, y, w, d, t) {
  for (const v of [y + 0.03, y + d - 0.03]) log(Q(x - 0.1, v, 2.4), Q(x + w + 0.1, v, 2.4), 2);
  ashlar(x, y, w, d, 4.6, t);
  rope(Q(x + w, y + d / 2, 8), Q(x + w + 0.24, y + d / 2 + 0.1, 1), 1.4);
}
function masonry(b, era, team) {
  const m = mats(era);
  ground(0.98, era, m);
  soil(0.7, { c: '#b9ad8c', k: 0.55, sq: 0.7, bits: 20 });   // lascas de pedra
  frontBox(b, -0.86, -0.88, 0.5, -0.3, 56);
  const annex = (h, k) => { const F = block(0.06, 0.66, -0.88, -0.6, h, m, era, k); door(F.L, F.len * 0.5, 8, era === 3 ? 18 : 20, m, { small: true }); return F; };
  const roof = (h, mm, opts, side) => { block(-0.82, 0.06, -0.88, -0.6, h, m, era); side(); coberta([-0.82, 0.06], -0.6, mm, { saida: 0.4, yPilar: -0.3, folga: 0.16, ...opts }); };
  if (era === 3) {
    roof(36, reed(m), { h0: 27, h1: 30, r: 0.07, liso: PALM, cores: ['#8f6f32', '#a8863f'] }, () => { const F = annex(38); win(F.R, F.deep / 2, 19, m, 4, 7); });
    drum(0.52, 0.24, 12, m); drum(0.26, 0.44, 8, m, true);
    tripod(-0.6, 0.3, 42);
    mark(b, -0.8, 0.7, era, team);
  } else if (era === 4) {
    roof(42, m, { h0: 31, cores: [TEAL, RED] }, () => { const F = annex(50); hang(F.R, F.deep / 2, 44, 7, 14, team, false); });
    drum(0.28, 0.38, 13, m); statue(0.62, 0.24, m, era);
    tripod(-0.62, 0.28, 44);
  } else {
    roof(46, m, { h0: 33, folga: 0.18, cores: [TEAL, RED], ouro: true }, () => { const F = annex(58, 0.06); sunDisc(F.L, F.len * 0.5, 45, 0.45); hang(F.R, F.deep / 2, 52, 8, 17, team, true); });
    statue(0.68, 0.16, m, era);
    tripod(-0.64, 0.28, 46);
  }
  if (era === 5) {   // obelisco deitado nos roletes, ponta dourada
    for (const x of [-0.12, 0.26, 0.58]) log(Q(x, 0.54, 2.4), Q(x, 0.86, 2.4), 2.2);
    obelisk(-0.3, 0.62, 0.6, 0.2, 4.4, 10, '#c98a6c', GOLD);
  } else sled(0.02, 0.56, 0.34, 0.24, 9);
  // banco do canteiro e blocos prontos
  oval(...Q(0.91, -0.24), 14, 6.5, 'rgba(50,30,10,.25)');   // sombra: a pilha assenta no chão
  ashlar(0.73, -0.36, 0.18, 0.2, 0, 8); ashlar(0.91, -0.36, 0.18, 0.2, 0, 8); ashlar(0.82, -0.36, 0.18, 0.2, 8, 7);   // no canto, sem encostar na estátua
  for (const [x, y, r] of [[-0.86, 0.66, 2.4], [-0.5, 0.82, 1.8], [0.88, 0.5, 2.2]]) rock(...Q(x, y), r, '#cdbf9a');
}
export const drawEgyptMasonryArt = (b, era, team) => scene(b, () => masonry(b, Math.max(3, era), team));

// ================================================================ POÇO DE OURO (2x2, Eras IV e V)
// O que identifica: o poço com o balde na trave, a mesa inclinada onde o egípcio lavava o ouro e os cestos de pepitas.
function nugget(x, y, h, r) { const [a, c] = Q(x, y, h); shape([[a - r, c], [a - r * 0.4, c - r], [a + r * 0.6, c - r * 0.8], [a + r, c], [a + r * 0.2, c + r * 0.6]], GOLD, null, 1.1); oval(a - r * 0.2, c - r * 0.4, r * 0.3, r * 0.25, '#fff3c4'); }
function washTable(x, y, m) {
  for (const v of [y, y + 0.28]) { beam([Q(x, v, 0), Q(x, v, 15)], 2.4, PALM); beam([Q(x + 0.54, v, 0), Q(x + 0.54, v, 5)], 2.4, PALM); }
  shape([Q(x, y + 0.28, 16), Q(x + 0.56, y + 0.28, 6), Q(x + 0.56, y, 6), Q(x, y, 16)], m.trim, () => {
    for (const u of [0.22, 0.42, 0.62, 0.82]) pen([Q(x + 0.56 * u, y, 16 - 10 * u), Q(x + 0.56 * u, y + 0.28, 16 - 10 * u)], 'rgba(90,60,30,.6)', 1);
    pen([Q(x, y + 0.14, 16), Q(x + 0.56, y + 0.14, 6)], WATER, 3.2);
  }, 1.6);
  nugget(x + 0.2, y + 0.1, 13, 2.2); nugget(x + 0.36, y + 0.2, 10, 1.8);
  trough(x + 0.54, x + 0.74, y - 0.02, y + 0.3, m);
}
function deepMine(b, era, team) {
  const m = mats(era);
  ground(0.98, era, m);
  soil(0.7, { c: '#80663f', k: 0.6, sq: 0.7, bits: 12 });
  frontBox(b, -0.9, -0.9, -0.1, -0.36, 56);
  // rocha tirada do poço
  for (const [x, y, r] of [[0.1, -0.82, 7], [0.34, -0.76, 9], [0.62, -0.72, 7], [0.82, -0.56, 5.4], [0.46, -0.66, 6]]) rock(...Q(x, y), r, '#b69a6e');
  nugget(0.24, -0.62, 4, 3); nugget(0.58, -0.56, 3, 2.4);
  // casa do escriba do ouro; na V ganha pórtico de colunas
  const hh = era === 5 ? 42 : 34, hx1 = 0.04;
  const F = block(-0.9, hx1, -0.9, -0.46, hh, m, era, 0.055); door(F.L, era === 5 ? portaNoVao([-0.9, hx1], -0.46, 0.3, -0.28, 0.07, 0.14) : F.len * 0.5 - 1.2, 9, 18, m, { small: true });
  if (era === 5) coberta([-0.9, hx1], -0.46, m, { saida: 0.3, yPilar: -0.28, h0: 27, h1: 31, r: 0.07, folga: 0.14, cores: [TEAL, RED], ouro: true });
  // poço: boca de pedra quadrada, degraus para dentro e a trave com o balde
  const x = 0.54, y = 0.06, s = 0.28;
  frustum(x - s, x + s, y - s, y + s, 0, 7, 0.02, m.low, { courses: true });
  const hole = [Q(x - s + 0.1, y + s - 0.1, 7), Q(x + s - 0.1, y + s - 0.1, 7), Q(x + s - 0.1, y - s + 0.1, 7), Q(x - s + 0.1, y - s + 0.1, 7)];
  shape(hole, '#140d09', () => { for (let i = 0; i < 3; i++) pen([Q(x - s + 0.14 + i * 0.07, y - s + 0.14 + i * 0.07, 7 - i * 3), Q(x + s - 0.12, y - s + 0.14 + i * 0.07, 7 - i * 3)], '#7a6446', 1.6); }, 1.4);
  const top = era === 5 ? 48 : 42;
  const post = u => { if (era === 5) { frustum(x + u - 0.07, x + u + 0.07, y - 0.07, y + 0.07, 7, 11, 0.01, m.trim, { w: 1 }); } beam([Q(x + u, y, 7), Q(x + u, y, top)], 3.2, PALM); };
  post(-s + 0.04); post(s - 0.04);
  beam([Q(x - s - 0.06, y, top), Q(x + s + 0.06, y, top)], 3.4, PALM);
  if (era === 5) beam([Q(x - s, y, top + 1.2), Q(x + s, y, top + 1.2)], 1.2, GOLD);
  rope(Q(x, y, top - 1), Q(x, y, 24), 1.2);
  lathe(x, y, [[15, 0.07], [23, 0.105]], '#96673e', M => pen([-4, -2, 0, 2, 4].map(t => M(t, 19)), '#c9b48a', 1.2), 1.4); lid(x, y, 0.105, 23, '#4a2f1c', 1.2); nugget(x - 0.02, y, 25, 2.6); nugget(x + 0.04, y + 0.02, 24, 2);
  mast(0.9, -0.06, era === 4 ? 46 : 54, team, era === 5, (b.id || 0) * 1.7);   // no mastro: na parede o poço taparia o pano
  washTable(-0.66, 0.34, m);
  basket(0.56, 0.52, 1.25, '#c99c30'); nugget(0.56, 0.52, 11, 3); basket(0.8, 0.34, 1, '#c99c30'); nugget(0.8, 0.34, 9, 2.4);
  nugget(0.34, 0.72, 2, 2.4); nugget(0.44, 0.8, 1.5, 1.6);
}
export const drawEgyptDeepMineArt = (b, era, team) => scene(b, () => deepMine(b, Math.max(4, era), team));

// ================================================================ PEDREIRA PROFUNDA (2x2, Eras IV e V)
// O que identifica: a cava em degraus com um obelisco sendo cortado ainda preso na rocha, e o trenó que puxa o bloco.
function quarry(b, era, team) {
  const m = mats(era), ROCKY = era === 5 ? '#d8c08e' : '#c9ab78';
  ground(0.98, era, m);
  soil(0.8, { c: '#a89570', k: 0.55, bits: 12 });
  for (const [x, y, r] of [[-0.82, -0.7, 8], [-0.6, -0.84, 6], [-0.86, -0.42, 5]]) rock(...Q(x, y), r, '#b69a6e');
  // barracão do vigia da pedreira, ao fundo; na V ganha pórtico de colunas
  const hh = era === 5 ? 42 : 32;
  frontBox(b, -0.2, -0.96, 0.7, -0.5, hh);
  const F = block(-0.18, 0.72, -0.94, -0.54, hh, m, era, 0.055); door(F.L, era === 5 ? portaNoVao([-0.18, 0.72], -0.54, 0.28, -0.37, 0.065, 0.14) : F.len * 0.46 - 1.2, 8, 18, m, { small: true });
  hang(F.R, F.deep / 2, hh - 3, 7, era === 5 ? 17 : 13, team, era === 5);
  if (era === 5) coberta([-0.18, 0.72], -0.54, m, { saida: 0.28, yPilar: -0.37, h0: 27, h1: 31, r: 0.065, folga: 0.14, cores: [TEAL, RED], ouro: true });
  // cava retangular em degraus
  const x0 = -0.9, x1 = 0.36, y0 = -0.34, y1 = 0.86, rim = [Q(x0, y0), Q(x1, y0), Q(x1, y1), Q(x0, y1)];
  shape(rim, ROCKY, () => {
    let from = 0;
    for (const [a, h, c] of [[0.14, 9, 1], [0.34, 18, 0.86]]) {
      const xa = x0 + a, ya = y0 + a;
      const wall = (p, r, kk) => shape([Q(...p, -from), Q(...r, -from), Q(...r, -h), Q(...p, -h)], tone(ROCKY, kk * c), () => { for (let i = 1; i < 8; i++) pen([Q(lerp(p[0], r[0], i / 8), lerp(p[1], r[1], i / 8), -from), Q(lerp(p[0], r[0], i / 8), lerp(p[1], r[1], i / 8), -h)], 'rgba(60,40,24,.35)', 0.9); }, 1.5);
      wall([xa, ya], [xa, y1 + 0.3], lit('R') * 0.9); wall([xa, ya], [x1 + 0.3, ya], lit('L') * 0.9);
      shape([Q(xa, ya, -h), Q(x1 + 0.3, ya, -h), Q(x1 + 0.3, y1 + 0.3, -h), Q(xa, y1 + 0.3, -h)], tone(ROCKY, 1.08 * c), null, 1.4); from = h;
    }
    // obelisco ainda preso na rocha, com o sulco cortado em volta e a ponta já talhada
    const oy = 0.02, ow = 0.22, ox0 = x0 + 0.34, ox1 = x1 - 0.16;
    shape([Q(ox0 - 0.08, oy + ow + 0.08, -18), Q(ox1 + 0.24, oy + ow + 0.08, -18), Q(ox1 + 0.24, oy - 0.07, -18), Q(ox0 - 0.08, oy - 0.07, -18)], tone(ROCKY, 0.55), null, 1.2);
    obelisk(ox0, ox1, oy, ow, -18, 9, '#c98a6c', '#dfa184');
    const ly = y0 + 0.66, leg = (t, v) => Q(lerp(x0 + 0.46, x0 + 0.1, t), v, lerp(-18, 3, t));
    for (const v of [ly, ly + 0.14]) beam([leg(0, v), leg(1, v)], 1.3, PALM);
    for (let i = 1; i < 5; i++) beam([leg(i / 5, ly), leg(i / 5, ly + 0.14)], 0.9, PALM);
    trace(rim); dr.ctx.strokeStyle = 'rgba(30,20,16,.35)'; dr.ctx.lineWidth = 6; dr.ctx.stroke();
  }, 2.2);
  // trenó com o bloco, sobre roletes, puxado por corda
  sled(0.54, 0.14, 0.32, 0.28, 13);
  ashlar(0.52, 0.64, 0.36, 0.22, 0, 8); ashlar(0.58, 0.68, 0.26, 0.16, 8, 7);
  for (const [x, y, r] of [[-0.98, 0.3, 3.2], [-0.5, 0.96, 2.8], [0.2, 0.96, 2.4]]) rock(...Q(x, y), r, '#b69a6e');
}
export const drawEgyptQuarryArt = (b, era, team) => scene(b, () => quarry(b, Math.max(4, era), team));
