// Parte 12 do docs/jogo/16: Quartel e Campo de arqueiros egípcios, uma versão por era (II a V), lote 3x3.
// Perfil: docs/arte/civ/egito.md (paredes inclinadas, telhado plano, cornija em gola).
// Ainda NÃO aprovado nem ligado no jogo.
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, cornice, door, win, jar, hang, portico, column, roofSlab, sunDisc } from './egypt-homes.js';

const { EDGE_PX, scene, P: Q, shape, pen, beam, oval, tone, lathe, lerp, trace, soil, pad, pennant, standard, under } = K;
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', LINEN = '#efe6cc', REED = '#bd9a52', PALM = '#8a6236', DARK = '#2b1a10';
const BRONZE = '#c8862f', WOOD = '#a9794a', HIDE = '#e8ddc2';

// ---------- peças ----------
const front = (b, x0, y0, x1, y1, h) => { if (dr.track.boxes) dr.track.boxes.push([b.x + 1.5 + x0, b.y + 1.5 + y0, x1 - x0, y1 - y0, h, 0]); };
function ground(era, m) {
  if (era === 2) { soil(1.6, { c: '#9c7747', k: 0.66 }); pad(1.45, m.floor, 0.14, 1.2); }
  else { soil(1.62, { c: '#9c7747', k: 0.6 }); pad(1.47, m.floor, 0.1, 1.5); }
}
const bands = era => (M, len) => { if (era >= 4) for (const [h0, c] of [[2.6, RED], [5.8, TEAL], ...(era === 5 ? [[9, GOLD]] : [])]) shape([M(0, h0), M(len, h0), M(len, h0 + 2.5), M(0, h0 + 2.5)], c, null, 0.8); };
const moldD = era => era === 2 ? 3.5 : 6;
// Bloco de telhado plano: paredes inclinadas e a moldura da era
function block(x0, x1, y0, y1, h0, h, m, era, { band = h0 === 0 } = {}) {
  const b = 0.05, F = frustum(x0, x1, y0, y1, h0, h, b, m.wall, { courses: true, brick: era === 2, paint: (M, len, side) => { if (band) bands(era)(M, len); under(M, 0, len, h, 4, 0.18); } });
  cornice(x0 + b, x1 - b, y0 + b, y1 - b, h, m, { d: moldD(era), o: era === 2 ? 0.03 : 0.055, paint: era >= 3 && h0 === 0, gold: era === 5, ring: true, slim: true });
  return { ...F, top: h + moldD(era) };
}
const vigas = (M, casas, h, n, porta) => { for (let i = 0; i < n; i++) { const p = M(casas * EDGE_PX * (i + 0.5) / n, (porta + h) / 2); oval(p[0], p[1], 1.6, 1.8, WOOD, 1); } };
// Toldo de juncos plano: esteios nos cantos
function awning(x0, x1, y0, y1, h, base = 0) {
  const inX = x => lerp(x, (x0 + x1) / 2, 0.06), inY = y => lerp(y, (y0 + y1) / 2, 0.08);
  for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) beam([Q(inX(x), inY(y), base), Q(inX(x), inY(y), h - 2)], 2.4, PALM);
  shape([Q(x0, y1, h - 2.6), Q(x1, y1, h - 2.6), Q(x1, y1, h), Q(x0, y1, h)], tone('#a8823f', 0.92), null, 1.4);
  shape([Q(x1, y1, h - 2.6), Q(x1, y0, h - 2.6), Q(x1, y0, h), Q(x1, y1, h)], tone('#a8823f', 0.72), null, 1.4);
  shape([Q(x0, y0, h), Q(x1, y0, h), Q(x1, y1, h), Q(x0, y1, h)], REED, () => { for (let x = x0 + 0.08; x < x1; x += 0.09) pen([Q(x, y0, h), Q(x, y1, h)], 'rgba(90,60,25,.5)', 1); }, 1.5);
}
// Escudo egípcio de couro de vaca (topo redondo), no plano M, borda na cor do time
function cowShield(M, s, h0, w, ht, team) {
  const v = w / 2, pts = [M(s - v, h0), M(s + v, h0)];
  for (let i = 0; i <= 8; i++) { const a = i * Math.PI / 8; pts.push(M(s + Math.cos(a) * v, h0 + ht - v + Math.sin(a) * v)); }
  shape(pts, HIDE, () => { for (const [u, z, r] of [[-0.45, 0.72, 1.5], [0.5, 0.45, 1.7], [-0.3, 0.18, 1.6]]) { const p = M(s + u * v, h0 + z * ht); oval(p[0], p[1], r, r * 1.2, '#6a452a', 0); } }, 1.4);
  pen([...pts, pts[0]], team.c, 1.3);
  const c = M(s, h0 + ht * 0.55); oval(c[0], c[1], 1.6, 1.7, BRONZE, 0.9);
}
// Arco composto em pé, no plano M: curva lisa, pontas viradas para fora, corda clara e punho enrolado
function bow(M, s, h, len = 13) {
  const v = len / 2, limb = Array.from({ length: 17 }, (_, i) => { const t = i / 8 - 1; return M(s + 3.6 * (1 - t * t) - (Math.abs(t) > 0.8 ? (Math.abs(t) - 0.8) * 6 : 0), h + t * v); });
  pen([limb[0], limb[16]], '#f3ead2', 0.9); pen(limb, K.OUT, 3); pen(limb, '#a8602f', 1.6);
  pen([limb[7], limb[9]], GOLD, 2);
}
// Cavalete de lanças, pontas de bronze
function spears(x0, x1, y) {
  for (const x of [x0, x1]) { beam([Q(x, y - 0.12), Q(x, y, 13)], 1.9, WOOD); beam([Q(x, y + 0.12), Q(x, y, 13)], 1.9, WOOD); }
  beam([Q(x0 - 0.05, y, 4), Q(x1 + 0.05, y, 4)], 1.7, WOOD);
  for (let i = 0; i < 4; i++) {
    const x = lerp(x0 + 0.1, x1 - 0.1, i / 3), a = Q(x, y + 0.09), c = Q(x, y - 0.03, 27); beam([a, c], 1.1, '#c99a5c');
    shape([[c[0], c[1] - 7], [c[0] + 2.2, c[1] - 2], [c[0], c[1] + 1], [c[0] - 2.2, c[1] - 2]], BRONZE, () => pen([[c[0] - 0.4, c[1] - 6], [c[0] - 0.4, c[1]]], '#f3c46a', 0.7), 1);
  }
  beam([Q(x0 - 0.05, y, 13), Q(x1 + 0.05, y, 13)], 2, WOOD);
}
// Poste de treino com o escudo do time
function post(x, y, team) {
  lathe(x, y, [[0, 0.11], [3, 0.1]], '#d9bd87', null, 1.3);
  beam([Q(x, y), Q(x, y, 22)], 4.4, WOOD); for (const h of [16, 18, 20]) { const p = Q(x, y, h); pen([[p[0] - 2.4, p[1] - 0.6], [p[0] + 2.4, p[1] + 0.6]], '#dcc08a', 1.3); }
  cowShield((s, h) => Q(x + s / EDGE_PX, y + 0.09, h), 0, 2, 11, 14, team);
}
// Alvo de palha no cavalete, com flechas
const disc = (x, y, h, r) => Array.from({ length: 20 }, (_, i) => Q(x + Math.cos(i * Math.PI / 10) * r / EDGE_PX, y, h + Math.sin(i * Math.PI / 10) * r));
function target(x, y, n, team, copper) {
  beam([Q(x, y - 0.3), Q(x, y - 0.04, 21)], 1.9, WOOD);
  for (const u of [-0.2, 0.2]) beam([Q(x + u, y), Q(x + u * 0.25, y, 23)], 2.1, WOOD);
  const h = 14;
  if (copper) {   // lingote de cobre em forma de couro, o alvo dos faraós
    const M = (s, z) => Q(x + s / EDGE_PX, y + 0.06, h + z);
    shape([M(-9, 11), M(-4, 9), M(4, 9), M(9, 11), M(7.5, 5), M(7.5, -5), M(9, -11), M(4, -9), M(-4, -9), M(-9, -11), M(-7.5, -5), M(-7.5, 5)], '#c9743a', () => pen([M(-6, 6), M(-2, 6.5)], '#f0b07a', 1.4), 1.6);
    for (const [r, c] of [[4.2, '#f3ead2'], [2.8, team.c], [1.2, GOLD]]) shape(disc(x, y + 0.065, h, r), c, null, r === 4.2 ? 0.8 : 0);
  } else {
    shape(disc(x, y - 0.02, h, 8.2), '#a88242', null, 1.6); shape(disc(x, y + 0.06, h, 8.2), '#dcb866', null, 1.6);
    for (const [r, c] of [[6, '#f3ead2'], [4.3, team.c], [2.7, '#f3ead2'], [1.2, GOLD]]) shape(disc(x, y + 0.065, h, r), c, null, r === 6 ? 0.8 : 0);
  }
  for (const [u, v] of [[0.04, 1.5], [-0.08, -2.2], [0.09, -3.4]].slice(0, n)) { const a = Q(x + u, y + 0.07, h + v), c = Q(x + u, y + 0.3, h + v + 2.6); pen([a, c], K.OUT, 1.9); pen([a, c], '#c99a5c', 0.9); oval(c[0], c[1], 1.3, 1.1, '#f3ead2', 0.8); }
}
// Jarro com flechas
function quiver(x, y) {
  const a = Q(x, y, 9);
  for (const [d, k] of [[-3, 10], [-1.4, 12], [0.4, 11], [2, 12.4], [3.2, 9.6]]) { pen([a, [a[0] + d * 1.3, a[1] - k]], K.OUT, 1.7); pen([a, [a[0] + d * 1.3, a[1] - k]], '#c99a5c', 0.8); oval(a[0] + d * 1.3, a[1] - k, 1.2, 1.7, k > 11 ? RED : '#f3ead2', 0.8); }
  jar(x, y, 1);
}
const stand = (x, y, team) => standard(x, y, 38, { team: team.c, dark: team.d }, false, 8, 16);
const flag = (b, x, y, h, team) => pennant(Q(x, y, h), 15, 15, team.c, team.d, false, (b.id || 0) * 1.7);
const OT = 1.2;   // o centro exato de porta parece torto na vista inclinada

// Colunas em posição escolhida (centradas na porta), recortadas na borda de baixo da laje (x0..x1, y0..y1, altura h)
function columns(xs, y, x0, x1, y0, y1, h, m, rad) {
  const c = dr.ctx; c.save();
  trace([Q(x0 - 1, y1, h), Q(x1, y1, h), Q(x1, y0, h), Q(x1 + 1, y0, h), Q(x1 + 1, y0, -40), Q(x0 - 1, y1, -40)]); c.clip();
  for (const x of xs) column(x, y, 0, h + 6, m, rad, undefined, 7);
  c.restore();
}

// ================================================================ QUARTEL
function barracks(b, m, era, team) {
  ground(era, m);
  if (era === 2) {   // salão comprido de tijolo cru, toldo no terraço
    const x0 = -1.18, x1 = 1.12, y0 = -1.2, y1 = -0.16, h = 24, len = (x1 - x0) * EDGE_PX;
    front(b, x0, y0, x1, y1, h);
    const F = block(x0, x1, y0, y1, 0, h, m, era);
    vigas(F.L, x1 - x0, h, 11, 14);
    door(F.L, len / 2 - OT, 11, 14, m, { frame: false });
    for (const s of [-0.36, -0.2, 0.2, 0.36]) win(F.L, len * (0.5 + s) - OT, 6, m, 4.6, 6);
    for (const s of [0.3, 0.7]) win(F.R, (y1 - y0) * EDGE_PX * s, 8, m, 5, 6);
    awning(0.3, 0.96, -0.68, -0.28, F.top + 10, F.top);
    flag(b, -0.75, -0.55, F.top, team);
    spears(-1.2, -0.45, 0.78); post(0.75, 0.82, team); jar(1.22, 0.2, 0.9); jar(1.3, 0.45, 0.7, '#8f5433');
    return;
  }
  if (era === 3) {   // salão de arenito com pórtico de colunas
    const x0 = -1.18, x1 = 1.12, y0 = -1.22, y1 = -0.38, h = 40, len = (x1 - x0) * EDGE_PX;
    front(b, x0, y0, x1, y1, h);
    const F = block(x0, x1, y0, y1, 0, h, m, era);
    door(F.L, len / 2, 11, 16, m, { small: true });
    const xd = (x0 + x1) / 2;
    for (const d of [-0.47, 0.58]) cowShield(F.L, (xd + d - x0) * EDGE_PX, 2, 9.6, 12.5, team);
    columns([-1.07, -0.54, 0.54, 1.07].map(d => xd + d), -0.14, x0, x1, y1 - 0.03, -0.06, 31, m, 0.085);
    roofSlab(x0, x1, y1 - 0.03, -0.06, 31, 36, m, [TEAL, RED]);
    spears(-1.2, -0.45, 0.82); post(1.12, 0.5, team); stand(0.55, 1.3, team);
    return;
  }
  // IV e V: duas torres de portaria e o salão entre elas
  const v = era === 5, th = v ? 54 : 46, ch = v ? 34 : 37, cy1 = -0.3;
  front(b, -1.24, -1.15, 1.22, -0.14, ch);
  const tower = x0 => {
    const x1 = x0 + 0.54, T = block(x0, x1, -1.02, -0.14, 0, th, m, era), s = 0.27 * EDGE_PX;
    hang(T.L, s, th - 6, 10, v ? 24 : 20, team, v);
    win(T.L, s, 10.5, m, 4.4, 6.5);
    return T;
  };
  tower(-1.25);
  const C = block(-0.7, 0.76, -1.18, cy1, 0, ch, m, era);
  const cm = 0.62 * EDGE_PX;
  if (v) {   // andar de cima com três janelas
    const U = block(-0.54, 0.3, -1.12, -0.72, C.top, C.top + 17, m, era, { band: false });
    for (const s of [0.24, 0.5, 0.76]) win(U.L, 0.84 * EDGE_PX * s, C.top + 4, m, 5, 8);
  }
  door(C.L, cm, v ? 13 : 11, v ? 17 : 16, m, { small: true });
  if (!v) sunDisc(C.L, cm, 30, 0.6);
  const R = tower(0.71);
  if (v) {   // pórtico de duas colunas sobre a porta
    const xd = -0.7 + cm / EDGE_PX;
    columns([xd - 0.45, xd + 0.45], -0.15, xd - 0.55, xd + 0.55, cy1 - 0.02, -0.08, 25, m, 0.075);
    roofSlab(xd - 0.55, xd + 0.55, cy1 - 0.02, -0.08, 25, 29, m, [TEAL, GOLD, RED, GOLD], true);
  }
  for (const s of [0.28, 0.72]) win(R.R, 0.88 * EDGE_PX * s, th - 17, m, 5, 8);
  spears(-1.15, -0.42, 0.86); post(0.72, 0.9, team); jar(1.24, 0.3, 0.9); jar(1.3, 0.55, 0.7, '#8f5433'); if (v) jar(1.12, 0.66, 0.75);
}

// ================================================================ CAMPO DE ARQUEIROS
// Galeria de pedra: parede do fundo com os arcos pendurados, colunas e laje
function gallery(x0, x1, y1, era, m, team) {
  const h = era === 5 ? 31 : era === 4 ? 29 : 27, back = y1 - 0.3, rear = back - 0.13;
  const F = frustum(x0, x1, rear, back, 0, h, 0.015, m.wall, { courses: true, paint: (M, len) => { bands(era)(M, len); under(M, 0, len, h, 9, 0.34); } });
  const len = (x1 - x0) * EDGE_PX;
  for (const s of [0.05, 0.17, 0.47, 0.59]) bow(F.L, len * s, 9.5, 14);
  portico(x0, x1, back, y1 - 0.04, y1, h, 3, m, 0.085, 0.12);
  roofSlab(x0, x1, rear - 0.02, y1, h, h + (era === 5 ? 6 : 5), m, era === 5 ? [TEAL, GOLD, RED, GOLD] : [TEAL, RED], era === 5);
}
function archery(b, m, era, team) {
  ground(era, m);
  const x0 = -1.24, x1 = -0.34, y0 = -1.22, y1 = -0.14, len = (x1 - x0) * EDGE_PX;
  const h = [0, 0, 26, 38, 40, 48][era];
  front(b, x0, y0, x1, y1, h);
  const F = block(x0, x1, y0, y1, 0, h, m, era);
  if (era === 2) {
    vigas(F.L, x1 - x0, h, 4, 15);
    door(F.L, len / 2 - OT, 10, 15, m, { frame: false });
    flag(b, -0.8, -0.7, F.top, team);
    // sombra de junco com os arcos numa vara
    const ax0 = -0.18, ax1 = 1.22, ay0 = -1.18, ay1 = -0.52, rail = (s, z) => Q(ax0 + s / EDGE_PX, ay1 - 0.05, z), al = (ax1 - ax0) * EDGE_PX;
    awning(ax0, ax1, ay0, ay1, 26);
    beam([Q(ax0 + 0.06, ay1 - 0.05, 19), Q(ax1 - 0.06, ay1 - 0.05, 19)], 1.8, PALM);
    for (const s of [0.22, 0.4, 0.6, 0.78]) bow(rail, al * s, 11.5, 14);
  } else {
    door(F.L, len / 2 - (era === 3 ? OT : 0), 10, era === 3 ? 16 : 17, m, { small: true });
    if (era === 4) {   // quarto de vigia no alto
      const U = block(x0 + 0.16, x1 - 0.14, y0 + 0.16, -0.62, F.top, F.top + 16, m, era, { band: false });
      for (const s of [0.3, 0.7]) win(U.L, (x1 - x0 - 0.3) * EDGE_PX * s, F.top + 4, m, 4.6, 7);
      for (const d of [-12.8, 12.8]) hang(F.L, len / 2 + d, h - 3, 6, 17, team, false);
    }
    if (era === 5) {   // torre de tiro em dois níveis
      const U = block(x0 + 0.13, x1 - 0.11, y0 + 0.13, -0.42, F.top, F.top + 18, m, era, { band: false });
      for (const s of [0.24, 0.5, 0.76]) win(U.L, (x1 - x0 - 0.24) * EDGE_PX * s, F.top + 5, m, 4, 8);
      const T = block(x0 + 0.27, x1 - 0.25, y0 + 0.27, -0.7, U.top, U.top + 11, m, era, { band: false });
      oval(...T.L((x1 - x0 - 0.52) * EDGE_PX / 2, U.top + 5.5), 3.6, 3.6, GOLD, 1.3);
      for (const d of [-12.8, 12.8]) hang(F.L, len / 2 + d, h - 4, 6, 24, team, true);
    }
    gallery(x1 - 0.04, 1.26, -0.46, era, m, team);
  }
  if (era === 3) stand(-1.3, 1.2, team);
  quiver(1.22, 0.16);
  [[-0.9, 2], [-0.12, 3], [0.66, 1]].forEach(([x, n], i) => target(x, 0.86, n, team, era === 5 && i === 1));
}

export const drawEgyptBarracksArt = (b, era, team) => scene(b, () => barracks(b, mats(era), era, team));
export const drawEgyptArcheryArt = (b, era, team) => scene(b, () => archery(b, mats(era), era, team));
