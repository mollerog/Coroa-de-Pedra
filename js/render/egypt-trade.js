// Parte 11 do docs/jogo/16: Mina (no lugar da Mina) e Mercado egípcios, Eras II a V (I usa a II).
// Aprovados pelo Gabriel (28/12/2026). Obra, dano e ruína em site-art.js (EG_PLAN).
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, cornice, door, win, jar, hang, column, portico, roofSlab, sunDisc, royalTiles } from './egypt-homes.js';
import { mark } from './egypt-fields.js';
import { mass, ore } from './works-art.js';

const { OUT, scene, P: Q, EDGE_PX, shape, pen, beam, oval, tone, lit, soil, pad, lathe, lid, lerp, under, rock } = K;
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', LINEN = '#efe6cc', REED = '#bd9a52', PALM = '#8a6236', DARK = '#1c1210', WATER = '#3f93ad';

// Cesto de junco com a carga por cima
function basket(x, y, k, fill) {
  lathe(x, y, [[0, 0.055 * k], [6 * k, 0.085 * k]], REED, M => { for (const h of [2, 4]) pen([-4, -2, 0, 2, 4].map(t => M(t, h * k)), '#8a6b34', 1); }, 1.3);
  lid(x, y, 0.085 * k, 6 * k, '#6d4a26', 1.1);
  if (fill === 'gold') for (const [dx, dy, r] of [[-0.03, 0, 2], [0.03, -0.01, 1.8], [0, 0.02, 2.2]]) { const p = Q(x + dx, y + dy, 7 * k); oval(p[0], p[1], r * k, r * 0.8 * k, '#e8b02c', 1.1); }
  else if (fill === 'stone') { const p = Q(x, y, 6.5 * k); rock(p[0], p[1], 3.2 * k, '#d3cec2'); }
  else if (fill) lid(x, y, 0.065 * k, 6.4 * k, fill, 1);
}

// ================================================================ MINA
// Mesa de lavar ouro: laje inclinada de pedra com o fio de água (como nas minas do deserto oriental)
function washTable(x, y, m) {
  const a = 0.1, b = 0.17;
  frustum(x - a, x + a, y - b, y - b + 0.07, 0, 7, 0, m.low, { w: 1.3 });
  const q = [Q(x - a, y + b, 1.5), Q(x + a, y + b, 1.5), Q(x + a, y - b + 0.07, 7), Q(x - a, y - b + 0.07, 7)];
  shape(q, m.trim, () => { for (const d of [-0.04, 0.045]) pen([Q(x + d, y - b + 0.08, 7), Q(x + d, y + b, 1.6)], WATER, 2.2); for (let t = 0.25; t < 0.9; t += 0.25) pen([Q(x - a, lerp(y - b + 0.07, y + b, t), lerp(7, 1.5, t)), Q(x + a, lerp(y - b + 0.07, y + b, t), lerp(7, 1.5, t))], 'rgba(110,70,30,.6)', 1); }, 1.6);
  for (const [dx, t] of [[-0.02, 0.5], [0.05, 0.75]]) { const p = Q(x + dx, lerp(y - b + 0.07, y + b, t), lerp(7, 1.5, t) + 1); oval(p[0], p[1], 1.4, 1.1, '#e8b02c', 0.9); }
}
// Trenó de madeira com o bloco cortado, sobre roletes
function sled(x, y, m) {
  for (const d of [-0.13, 0, 0.13]) K.log(Q(x - 0.11, y + d, 2), Q(x + 0.11, y + d, 2), 1.9, '#a9794a');
  for (const d of [-0.07, 0.07]) beam([Q(x + d, y - 0.19, 4), Q(x + d, y + 0.15, 4), Q(x + d, y + 0.2, 7)], 2.2, PALM);
  frustum(x - 0.09, x + 0.09, y - 0.13, y + 0.09, 5, 13, 0.008, '#d3cec2', { w: 1.4 });
  pen([Q(x, y + 0.2, 7), Q(x - 0.03, y + 0.31, 1)], '#6d4a26', 1.6);
}
function mine(b, era, grey, team) {
  const m = mats(era), ROCK = grey ? '#a5a096' : '#b09470', fill = grey ? 'stone' : 'gold';
  soil(0.56, { c: grey ? '#7d7460' : '#9c7747', bits: 8 });
  // morro da jazida (mesma rocha do jogo, mais quente no deserto)
  mass(0.1, -0.4, 13, 25, tone(ROCK, 0.92), 1); mass(-0.36, -0.12, 12, 21, tone(ROCK, 0.96), 2);
  mass(-0.12, -0.14, 19, 34, ROCK, 3); mass(0.26, -0.22, 12, 21, tone(ROCK, 1.03), 4); mass(0.38, 0.02, 7.5, 10, tone(ROCK, 0.98), 5);
  const lump = ore(grey);
  pen([Q(0.13, -0.18, 22), Q(0.19, -0.15, 17), Q(0.27, -0.14, 13), Q(0.3, -0.1, 6)], 'rgba(34,20,16,.65)', 2.4);
  lump(0.2, -0.15, 16, 1.7); lump(0.15, -0.17, 20, 2.6); lump(0.3, -0.1, 9.4, 3.2); lump(0.36, -0.07, 6, 1.9);
  // boca da galeria, virada para a esquerda
  const y = 0.14, x0 = -0.32, x1 = 0.2, cx = (x0 + x1) / 2, F = (s, h) => Q(x0 + s / EDGE_PX, y, h), len = (x1 - x0) * EDGE_PX, mid = len / 2;
  const hole = (w, h) => shape([F(mid - w / 2, 0), F(mid + w / 2, 0), F(mid + w / 2 - 0.7, h), F(mid - w / 2 + 0.7, h)], DARK, () => { const p = F(mid + 1, 2); oval(p[0], p[1], 6, 4, 'rgba(255,160,70,.16)'); }, 1.3);
  if (era <= 2) {   // escora de troncos de palmeira
    hole(13, 15);
    for (const d of [-7.6, 7.6]) beam([F(mid + d, 0), F(mid + d * 0.9, 16)], 3.2, '#a9794a');
    beam([F(mid - 10, 17), F(mid + 10, 17)], 3.6, '#b98a56');
    for (const d of [-9, 9]) oval(...F(mid + d, 17), 1.5, 1.7, '#d9ab6c', 0.9);
  } else if (era === 3) {   // portal de arenito: batentes inclinados, verga e gola
    for (const [a, z] of [[x0, x0 + 0.12], [x1 - 0.12, x1]]) frustum(a, z, y - 0.09, y + 0.02, 0, 18, 0.012, m.wall, { courses: true, w: 1.5 });
    hole(10, 17);
    frustum(x0 - 0.01, x1 + 0.01, y - 0.09, y + 0.02, 17, 22, 0.004, m.wall, { w: 1.5 });
    cornice(x0, x1, y - 0.08, y + 0.01, 22, m, { d: 3.5, o: 0.03 });
  } else if (era === 4) {   // portal mais alto, com faixas pintadas e disco solar na verga
    for (const [a, z] of [[x0 - 0.03, x0 + 0.12], [x1 - 0.12, x1 + 0.03]]) frustum(a, z, y - 0.1, y + 0.03, 0, 20, 0.016, m.wall, { courses: true, w: 1.5, paint: (M, l) => { pen([M(0, 3), M(l, 3)], RED, 2); pen([M(0, 5.4), M(l, 5.4)], TEAL, 1.8); } });
    hole(10.5, 17);
    frustum(x0 - 0.02, x1 + 0.02, y - 0.1, y + 0.03, 18, 28, 0.006, m.wall, { w: 1.5 });
    cornice(x0, x1, y - 0.09, y + 0.02, 28, m, { d: 4, o: 0.04 });
    sunDisc(F, mid, 22.6, 0.55);
  } else {   // Era V: pilono em miniatura, com cornijas douradas
    // frente do portal no mesmo plano das torres e vão largo: a cornija de cima aparece inteira
    const a0 = -0.36, a1 = 0.08, yf = y + 0.058;
    const tw = (a, z) => { frustum(a, z, y - 0.1, y + 0.06, 0, 33, 0.024, m.wall, { courses: true, w: 1.5, paint: (M, l) => { pen([M(0, 3), M(l, 3)], RED, 2); pen([M(0, 5.4), M(l, 5.4)], TEAL, 1.8); } }); cornice(a + 0.024, z - 0.024, y - 0.076, y + 0.036, 33, m, { d: 4, o: 0.03, gold: true }); };
    tw(a0 - 0.17, a0);
    frustum(a0, a1, y - 0.06, yf, 0, 22, 0, m.low, { w: 1.4 });
    door((s, h) => Q(a0 + s / EDGE_PX, yf + 0.004, h), (a1 - a0) * EDGE_PX / 2, 8, 13, m, { small: true });
    cornice(a0 + 0.035, a1 - 0.075, y - 0.05, yf - 0.012, 22, m, { d: 4, o: 0.018, gold: true });
    tw(a1, a1 + 0.17);
  }
  // trabalho na frente: ouro lava na mesa; pedra sai no trenó (a partir da III)
  if (era >= 3) (grey ? sled : washTable)(0.4, 0.3, m);
  else basket(0.36, 0.3, 1.05, fill);
  basket(-0.16, 0.4, 0.9, fill);
  if (era >= 4) basket(0.02, 0.46, 0.75, fill);
  // cor do time: I–II bandeirinha no alto do morro · III–V mastro na frente, à esquerda
  if (era <= 2) K.pennant(Q(-0.14, -0.14, 30), 14, 14, team.c, team.d, false, (b.id || 0) * 1.7);
  else if (era === 5) mark(b, -0.54, 0.54, era, team, 22);
  else mark(b, -0.44, 0.44, era, team, 30);
}

// ================================================================ MERCADO
// Toldo plano em quatro esteios nos cantos, paralelo ao chão; babado na frente
function awning(x0, x1, y0, y1, h, c1, c2, era, under_) {
  const post = (x, y) => beam([Q(x, y, 0), Q(x, y, h)], 2.3, era >= 4 ? '#a9794a' : PALM);
  post(x0, y0); post(x1, y0);
  if (under_) under_();
  post(x0, y1); post(x1, y1);
  const o = 0.05, X0 = x0 - o, X1 = x1 + o, Y0 = y0 - o, Y1 = y1 + o;
  shape([Q(X0, Y1, h), Q(X1, Y1, h), Q(X1, Y0, h), Q(X0, Y0, h)], c1, () => {
    if (era === 2) { for (let x = X0 + 0.07; x < X1; x += 0.09) pen([Q(x, Y0, h), Q(x, Y1, h)], 'rgba(90,60,25,.55)', 1); return; }
    for (let i = 1; i < 6; i += 2) { const a = lerp(X0, X1, i / 6), z = lerp(X0, X1, (i + 1) / 6); shape([Q(a, Y1, h), Q(z, Y1, h), Q(z, Y0, h), Q(a, Y0, h)], c2, null, 0); }
  }, 1.7);
  const n = 7;
  for (let i = 0; i < n; i++) { const a = lerp(X0, X1, i / n), z = lerp(X0, X1, (i + 1) / n); shape([Q(a, Y1, h), Q(z, Y1, h), Q((a + z) / 2, Y1, h - 6)], tone(i % 2 ? c2 : c1, 0.9), null, 1.1); }
  shape([Q(X1, Y1, h), Q(X1, Y0, h), Q(X1, Y0, h - 2.6), Q(X1, Y1, h - 2.6)], tone(c1, lit('R') * 0.85), null, 1.2);
}
// Banca: mesa baixa com a mercadoria
function table(x0, x1, y0, y1, m, wares) {
  frustum(x0, x1, y0, y1, 0, 8, 0.01, '#a9794a', { w: 1.4, tc: '#c08c56' });
  const n = wares.length;
  wares.forEach((c, i) => { const x = lerp(x0 + 0.09, x1 - 0.09, n > 1 ? i / (n - 1) : 0.5), y = (y0 + y1) / 2 + (i % 2 ? 0.03 : -0.03);
    for (const [dx, dy] of [[-0.035, 0.02], [0.035, 0.02], [0, -0.03]]) { const p = Q(x + dx, y + dy, 10.2); oval(p[0], p[1], 2.3, 1.9, c, 1); oval(p[0] - 0.6, p[1] - 0.6, 0.6, 0.45, 'rgba(255,255,255,.5)'); } });
}
// Balança de dois pratos (pesava-se em deben): o sinal do Mercado
function scales(x, y, era) {
  const wood = era >= 4 ? '#c99a5c' : '#a9794a', h = era === 2 ? 25 : era === 3 ? 28 : 31, cap = era >= 4 ? GOLD : '#d9ab6c';
  lathe(x, y, [[0, 0.13], [3, 0.12]], era === 2 ? '#c79a62' : '#f4e6c2', null, 1.4); lid(x, y, 0.12, 3, era === 2 ? '#d9b27c' : '#fbf0d0', 1.1);
  beam([Q(x, y, 3), Q(x, y, h)], 2.8, wood);
  const ends = [[x - 0.26, y + 0.1], [x + 0.26, y - 0.1]];
  beam([Q(...ends[0], h - 2), Q(...ends[1], h - 2)], 2.4, wood);
  oval(...Q(x, y, h + 1.5), 2.6, 2.8, cap, 1.2);
  ends.forEach(([a, c], i) => {
    const top = Q(a, c, h - 2), p = Q(a, c, 11 + i * 2);
    for (const d of [-5, 5]) pen([top, [p[0] + d, p[1]]], OUT, 0.9);
    oval(p[0], p[1] + 1.4, 6, 2.8, era >= 4 ? '#c9952c' : '#a0703f', 1.3); oval(p[0], p[1], 5.2, 2, era >= 4 ? GOLD : '#c08c56', 0.9);
    if (i) for (const d of [-2, 2]) oval(p[0] + d, p[1] - 1.5, 2, 1.7, '#8a8580', 0.9);
    else oval(p[0], p[1] - 2, 3.4, 2.4, '#e8b02c', 1);
  });
}
// Depósito do fundo: blocos de telhado plano que nascem do chão; o desenho muda a cada era
// (II casa de tijolo · III salão com pórtico · IV duas torres nas pontas · V salão alto entre duas alas)
function block(x0, x1, y0, y1, H, m, era, { brick } = {}) {
  const F = frustum(x0, x1, y0, y1, 0, H, 0.05, m.wall, { courses: true, brick, paint: (M, len) => {
    under(M, 0, len, H, 6, 0.22);
    if (era >= 4) for (const [h, c] of [[3, RED], [6.6, TEAL], ...(era === 5 ? [[10.2, GOLD]] : [])]) shape([M(0, h), M(len, h), M(len, h + 2.6), M(0, h + 2.6)], c, null, 0.8);
  } });
  cornice(x0 + 0.05, x1 - 0.05, y0 + 0.05, y1 - 0.05, H, m, { d: brick ? 3.5 : 5, o: 0.045, paint: !brick, gold: era === 5 });
  return F;
}
const Y0 = -1.34, Y1 = -0.55;
function hall(b, era, m, team) {
  const RW = (Y1 - Y0) * EDGE_PX, side = (F, H) => { if (era >= 4) hang(F.R, RW / 2, H - 6, 9, 17, team, era === 5); else for (const u of [0.3, 0.7]) win(F.R, RW * u, H - 15, m, 6, 8); };
  // porta no vão do meio; o pórtico vai de x0 a x1 na frente do bloco central
  const front = (F, x0, x1, ph, cols) => {
    // na vista inclinada, o meio do vão do pórtico cai 0,32 casa à esquerda do meio da parede
    const mid = era === 2 ? (x1 - x0) * EDGE_PX / 2 - 1.2 : ((x1 - x0) / 2 - 0.32) * EDGE_PX;
    door(F.L, mid, 11, era === 2 ? 17 : 19, m, { small: true });
    if (era === 2) return mid;
    portico(x0 + 0.04, x1 - 0.04, Y1, Y1 + 0.2, Y1 + 0.32, ph, cols, m, 0.072);
    roofSlab(x0 + 0.04, x1 - 0.04, Y1, Y1 + 0.32, ph, ph + 4.5, m, [TEAL, RED], era === 5);
    return mid;
  };
  if (era <= 3) {
    const x0 = -1.2, x1 = 1.08, H = era === 2 ? 28 : 36, F = block(x0, x1, Y0, Y1, H, m, era, { brick: era === 2 });
    side(F, H);
    const mid = front(F, x0, x1, 28, 4);
    if (era === 2) for (const s of [mid - 24, mid + 24]) win(F.L, s, 13, m, 6, 7);
    return;
  }
  const wing = era === 4 ? 46 : 33, core = era === 4 ? 36 : 54, a = -0.56, z = 0.52;
  const L = block(-1.22, a, Y0, Y1, wing, m, era);
  if (era === 4) win(L.L, (a + 1.22) * EDGE_PX / 2, wing - 15, m, 6, 8);   // na V o teto do pórtico passaria na frente
  const C = block(a, z, Y0, Y1, core, m, era);
  if (era === 5) for (const u of [0.25, 0.5, 0.75]) win(C.L, (z - a) * EDGE_PX * u, 41, m, 5, 7);
  const mid = front(C, a, z, era === 4 ? 29 : 30, 2);
  if (era === 4) sunDisc(C.L, (z - a) * EDGE_PX / 2, 40, 0.5);
  const R = block(z, 1.1, Y0, Y1, wing, m, era);
  win(R.L, (1.1 - z) * EDGE_PX / 2, wing - 15, m, 6, 8);
  side(R, wing);
}
function market(b, era, team) {
  const m = mats(era);
  soil(1.5, { c: '#9c7747', k: 0.66 });
  if (b.piso && era <= 2) {}   // proposta: terra batida nas Eras I e II; o Mercado (importante) ganha piso na III
  else if (era >= 3) pad(1.4, m.floor, 0.12, 1.4); else pad(1.34, '#b58c58', 0.45);
  if (b.piso && era === 5) royalTiles(1.4, 0.12, m.floor);
  if (era >= 4 && !(b.piso && era === 5)) for (let i = -4; i <= 4; i++) { pen([Q(i * 0.3, -0.4, 0.3), Q(i * 0.3, 1.36, 0.3)], 'rgba(110,80,40,.18)', 0.9); pen([Q(-1.36, 0.45 + i * 0.22, 0.3), Q(1.36, 0.45 + i * 0.22, 0.3)], 'rgba(110,80,40,.18)', 0.9); }
  hall(b, era, m, team);
  const h = era === 2 ? 20 : 22;
  awning(-1.18, -0.46, 0.08, 0.6, h, era === 2 ? REED : LINEN, era === 2 ? REED : team.c, era, () => table(-1.1, -0.54, 0.2, 0.48, m, ['#c8402f', '#e8b02c', '#6d9a3a']));
  scales(1.24, 0.36, era);
  // cestos fora da silhueta da barraca da frente, que é desenhada por último
  basket(-0.46, 0.84, 1.15, '#e3b54a'); basket(-0.32, 1.04, 1, '#8d4a6a'); basket(-0.58, 1.08, 0.9, '#c8402f');
  awning(0.34, 1.06, 0.84, 1.34, h, era === 2 ? REED : LINEN, era === 2 ? REED : TEAL, era, () => table(0.42, 0.98, 0.95, 1.22, m, ['#b7793f', '#e3c9a0', '#8d4a6a']));
  jar(-0.86, 1.14); jar(-0.68, 1.24, 0.75, '#8f5433');
  if (era <= 2) K.pennant(Q(-1.08, -0.62, 32), 22, 15, team.c, team.d, false, (b.id || 0) * 1.7);
  else mark(b, -1.14, 1.14, era, team, 40);
}

// Parede para as rachaduras do dano, em casas a partir do centro do lote: [x0, x1, y0, y1, altura]
function wall(b, [x0, x1, y0, y1, h]) { if (dr.track.boxes) dr.track.boxes.push([b.x + b.size / 2 + x0, b.y + b.size / 2 + y0, x1 - x0, y1 - y0, h, 0]); }
export function drawEgyptMineArt(b, era, team) {
  const e = Math.max(2, era);
  wall(b, [[0.08, 0.2, 14], [0.09, 0.21, 17], [0.11, 0.27, 19], [0.08, 0.25, 30]].map(([x0, x1, h]) => [x0, x1, 0.04, 0.2, h])[e - 2]);
  scene(b, () => mine(b, e, b.ore === 'stone', team));
}
export function drawEgyptMarketArt(b, era, team) {
  const e = Math.max(2, era);
  wall(b, e < 4 ? [-1.2, 1.08, -1.34, -0.55, e === 2 ? 28 : 36] : [0.52, 1.1, -1.34, -0.55, e === 4 ? 46 : 33]);
  scene(b, () => market(b, e, team));
}
