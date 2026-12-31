// Base grega pelo croqui do Gabriel: braços em L nos fundos e na lateral, prédio redondo encaixado no canto
import * as K from './build-kit.js';
import { walls, column, win, door, acro, acroR, amphora } from './greece-casa.js';
import { cone, curveDoor } from './greece-base-kit.js';
import { TEAM_COLORS, TEAM_COLORS_DARK } from '../config.js';
let TEAM, DARK;   // cores do time de quem está sendo desenhado
const WOODC = '#8a5a30', BRONZE = '#96692f';
const { P, scene, oval, tone, soil, shape, pen, beam, flat, lit } = K;
const lerp = (a, b, t) => a + (b - a) * t, OUT = '#2a1a12';
const STONE = '#bfb29a', OCHRE = '#ddc59a', B3 = '#d2b684', B4 = '#e4d5ae', WHITE = '#ebe2cc', MARBLE = '#eee4cc', ROOF = '#bd7744', THATCH = '#c2a05e', GOLD = '#e9b93a';
const C = .22, L0 = -1.96, L1 = -.9, E = 1.82;   // centro do redondo; faces de fora e de dentro do L

// janela com verga e peitoril (madeira nas Eras I–II, pedra depois)
function janela(M, s, z, w, h, t) {
  win(M, s, z, w, h);
  const col = tone(t, lit(M.side));
  for (const [y, e, th] of [[z + h + 1, 2.4, 2.2], [z - 3, 1.8, 1.8]]) shape([M(s - w / 2 - e, y), M(s + w / 2 + e, y), M(s + w / 2 + e, y + th), M(s - w / 2 - e, y + th)], col, null, 1);
}
function ell(o) {
  const { h, H, c, roofC = ROOF, socle } = o, T = roofC === THATCH;
  const box = (x0, x1, y0, y1) => { if (socle) { walls(x0, x1, y0, y1, 0, 7, socle, true); walls(x0, x1, y0, y1, 7, h, c); } else walls(x0, x1, y0, y1, 0, h, c, !T); };
  // braço dos fundos
  box(L0, E, L0, L1);
  { const M = K.face('L', L0, E, L1); janela(M, (1.55 - L0) * K.EDGE_PX, h * (o.v ? .62 : .45), 7, o.v ? 10 : 8, o.trim); }
  { const M = K.face('R', L0, L1, E); janela(M, M.len / 2, h * (o.v ? .14 : .45), 7, 8, o.trim); if (o.v) for (const d of [-9, 9]) janela(M, M.len / 2 + d, h * .62, 7, 10, o.trim); }
  // braço da lateral: nasce na parede do braço dos fundos
  box(L0, L1, L1, E);
  { const M = K.face('R', L1, E, L1); janela(M, (E - 1.55) * K.EDGE_PX, h * (o.v ? .62 : .45), 7, o.v ? 10 : 8, o.trim); }
  { const M = K.face('L', L0, L1, E); door(M, M.len / 2, 13, Math.min(24, h - 5)); if (o.v) for (const d of [-9, 9]) janela(M, M.len / 2 + d, h * .62, 7, 10, o.trim); }
  if (o.v) { // faixa de pedra entre os andares
    for (const [sd, a0, a1, at] of [['L', L0, E, L1], ['R', L0, L1, E], ['R', L1, E, L1], ['L', L0, L1, E]]) { const M = K.face(sd, a0, a1, at); shape([M(0, h * .46), M(M.len, h * .46), M(M.len, h * .46 + 3.5), M(0, h * .46 + 3.5)], tone(c, lit(sd) * 1.06), null, 1.2); }
  }
  lroof(h, H, c, roofC);
  if (o.v) { const e = .07, m = (L0 + L1) / 2, end = E + .02, a = L0 - e, i = L1 + e;
    for (const [u, z] of [[a, h], [m, h + H], [i, h]]) { acroR(end, u, z, 1.1); acro(u, end, z, 1.1); } }
}
// porta do redondo: moldura, verga saliente e soleira
function portal(r, z, w, h, m, t, folha) {
  const at = (rr, a, y) => P(C + rr * Math.cos(a), C + rr * Math.sin(a), y);
  const faixa = (rr, meia, y0, y1, col) => { const d = meia / rr, as = Array.from({ length: 9 }, (_, i) => m - d + 2 * d * i / 8); shape([...as.map(a => at(rr, a, y0)), ...as.reverse().map(a => at(rr, a, y1))], col, null, 1.3); };
  faixa(r + .01, w + .07, z, z + h + 3, t);
  faixa(r + .02, w, z, z + h, folha);
  pen([at(r + .02, m, z), at(r + .02, m, z + h)], '#3a2418', 1.4);
  for (const d of [-.07, .07]) { const [x, y] = at(r + .03, m + d / r, z + h * .45); oval(x, y, 1.3, 1.3, GOLD, .8); }
  faixa(r + .05, w + .12, z + h + 3, z + h + 6.5, tone(t, 1.05));
  faixa(r + .022, w + .07, z, z + 2.2, tone(t, .86));
}
// textura da parede redonda: fiadas de pedra na metade que aparece
function fiadas(r, z, h, passo, ink) {
  const at = (a, y) => P(C + r * Math.cos(a), C + r * Math.sin(a), y), a0 = -Math.PI / 4 + .06, a1 = 3 * Math.PI / 4 - .06;
  for (let y = z + passo, k = 0; y < z + h - 2; y += passo, k++) pen(Array.from({ length: 25 }, (_, i) => at(a0 + (a1 - a0) * i / 24, y)), ink, .8);
  for (let y = z, k = 0; y < z + h - 3; y += passo, k++) for (let a = a0 + (k % 2) * .13 + .05; a < a1; a += .26) pen([at(a, y + .5), at(a, Math.min(y + passo, z + h) - .5)], ink, .8);
}
// braseiro de bronze do templo aprovado: três pés, bacia, lenha e fogo
function braseiro(x, y, h, perna, k = 1) {
  const [a, b] = P(x, y, h), top = b - perna, q = (dx, dy) => [a + dx * k, top + dy * k];
  beam([[a, top + 4 * k], [a, b - 2]], 1.2 * k, '#6f4a1c');
  for (const d of [-1, 1]) beam([[a + d * 6 * k, b], q(d * 3, 3.6)], 1.5 * k, '#8f6426');
  shape([q(-7, 0), q(-5, 3.6), q(0, 4.8), q(5, 3.6), q(7, 0)], '#c8963c', () => oval(...q(4, 2.4), 3 * k, 3 * k, '#8f6426'), 1.3);
  oval(...q(0, 0), 7 * k, 2.6 * k, '#f0cc7c', 1.2); oval(...q(0, 0), 5.4 * k, 1.8 * k, '#5a2a14');
  K.log(q(-4, .2), q(3, -1.2), 1 * k, '#6b4426'); K.log(q(4, .2), q(-3, -1.4), 1 * k, '#6b4426');
  K.campfire(q(0, -1), .78 * k);
}
// fogueira de acampamento: roda de pedras e lenha em cruz
function fogueira(x, y) {
  const [a, b] = P(x, y), pedra = t => oval(a + 10 * Math.cos(t), b + 5 * Math.sin(t), 3.2, 2.4, '#b3a58c', 1.1);
  oval(a, b, 9.5, 4.6, '#4a3626', 1.1);
  for (let i = 0; i < 5; i++) pedra(Math.PI * (1.1 + i * .2));
  K.log([a - 7, b + 2], [a + 4, b - 4], 1.5, '#6b4426'); K.log([a + 7, b + 2], [a - 4, b - 4], 1.5, '#7a5030');
  K.campfire([a, b - 1], .95);
  for (let i = 0; i < 5; i++) pedra(Math.PI * (.1 + i * .2));
}
// pira da Era III: braseiro sobre pedestal de pedra
function pira(x, y, c) {
  K.lathe(x, y, [[0, .19], [3, .19], [3.2, .13], [8, .13], [8.2, .17], [10, .17]], c, null, 1.4); K.lid(x, y, .17, 10, tone(c, 1.05), 1.2); braseiro(x, y, 10, 6, 1);
}
// pira da Era V: a mesma, mais alta, em mármore com filetes dourados e bacia maior
function piraReal(x, y, c) {
  const anel = (h, rr) => K.lathe(x, y, [[h, rr], [h + 1.8, rr]], GOLD, null, 1);
  K.lathe(x, y, [[0, .2], [3, .2], [3.2, .16], [5, .16]], c, null, 1.4); anel(5, .16);
  K.lathe(x, y, [[6.8, .12], [12, .1]], c, M => { for (const d of [-2, 1]) pen([M(d, 7.5), M(d, 11.5)], 'rgba(105,80,55,.45)', .7); }, 1.3); anel(12, .14);
  K.lathe(x, y, [[13.8, .15], [15, .18]], c, null, 1.3); K.lid(x, y, .18, 15, tone(c, 1.05), 1.2); braseiro(x, y, 15, 7, 1.18);
}
// telhado único em L: uma cumeeira que dobra no canto, com o rincão por dentro e o espigão por fora
function lroof(h, H, wall, c) {
  const e = .07, m = (L0 + L1) / 2, end = E + .02, o = L0 - e, i = L1 + e, T = c === THATCH, R = h + H;
  const water = (pts, k, axis) => {
    const sp = pts.map(p => P(...p)), ys = sp.map(p => p[1]);
    shape(sp, flat(c, k, Math.min(...ys), Math.max(...ys)), () => {
      const eave = pts[0][axis === 'x' ? 1 : 0];
      for (let a = o; a <= end; a += T ? .11 : .21) {
        const Q = (q, z) => axis === 'x' ? P(a + q, z === h ? eave : m, z) : P(z === h ? eave : m, a + q, z);
        pen([Q(0, h), Q(0, R)], T ? 'rgba(90,58,20,.45)' : 'rgba(70,30,14,.55)', T ? .8 : 1.2);
        if (!T) pen([Q(.04, h), Q(.04, R)], 'rgba(255,224,185,.36)', .8);
      }
      if (T) for (const t of [.3, .65]) { const b = lerp(eave, m, t), z = h + H * t; pen(axis === 'x' ? [P(o, b, z), P(end, b, z)] : [P(b, o, z), P(b, end, z)], 'rgba(90,58,20,.55)', 1.3); }
    }, 1.8);
  };
  water([[o, o, h], [end, o, h], [end, m, R], [m, m, R]], .85, 'x');
  water([[o, o, h], [m, m, R], [m, end, R], [o, end, h]], 1.08, 'y');
  water([[i, i, h], [end, i, h], [end, m, R], [m, m, R]], 1.05, 'x');
  water([[i, i, h], [m, m, R], [m, end, R], [i, end, h]], .9, 'y');
  const trim = tone(c, .92);
  for (const [tri, side] of [[[P(end, o, h), P(end, i, h), P(end, m, R)], 'R'], [[P(o, end, h), P(i, end, h), P(m, end, R)], 'L']]) {
    shape(tri, tone(wall, lit(side)), null, 1.4);
    beam([tri[0], tri[2], tri[1], tri[0]], 2.1, trim);
  }
  beam([P(end, m, R), P(m, m, R), P(m, end, R)], 1.8, tone(c, .9));
  pen([P(m, m, R), P(o, o, h)], 'rgba(60,25,12,.55)', 1);
  pen([P(m, m, R), P(i, i, h)], 'rgba(60,25,12,.8)', 1.8);
}
// degraus: redondos na frente; dos lados seguem retos e entram de frente na parede do L
function step(rad, y, c) {
  const pts = [[L1, L1], [C + rad, L1], ...Array.from({ length: 41 }, (_, k) => { const t = Math.PI / 2 * k / 40; return [C + rad * Math.cos(t), C + rad * Math.sin(t)]; }), [L1, C + rad]];
  const N = pts.length;
  const edge = [];
  for (let k = 1; k < N - 1; k++) {
    const [ax, ay] = pts[k], [bx, by] = pts[k + 1], nx = by - ay, ny = ax - bx;
    if (nx + ny <= 0) continue;
    const q = [P(ax, ay, y - 5), P(bx, by, y - 5), P(bx, by, y), P(ax, ay, y)], col = tone(c, lerp(1, .72, Math.max(0, Math.min(1, nx / (Math.hypot(nx, ny) || 1)))));
    shape(q, col, null, 0); pen([q[2], q[3]], col, .6); edge.push([q[0], q[1]]);
  }
  for (const l of edge) pen(l, OUT, 1.1);
  shape(pts.map(([x, z]) => P(x, z, y)), tone(c, 1.04), null, 1.4);
}
function hub(o) {
  const { r, h, H, c, roofC = ROOF, R = 0, n = 0, st = [], upper, era } = o, z = st.length * 5;
  ell({ ...o.arms, c: o.arms.c || c, roofC, trim: era < 3 ? '#9a7146' : tone(o.arms.c || c, 1.07) });
  st.forEach((s, i) => step(s, (i + 1) * 5, c));   // depois das alas, cortado nas paredes
  // colunas só no arco da frente, sem encostar nas paredes; a porta fica no vão do meio
  const cols = (o.arc || []).map(g => g * Math.PI / 180).map(t => [C + R * Math.cos(t), C + R * Math.sin(t)]).sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  cols.filter(([x, y]) => x + y < 2 * C).forEach(([x, y]) => column(x, y, z, z + h, .085, c));
  K.lathe(C, C, [[z, r], [z + h + 4, r]], c, null, 1.8);
  const m = n ? Math.PI / 4 : Math.PI / 2;
  if (era === 2) { K.lathe(C, C, [[0, r + .012], [8, r + .012]], STONE, null, 1.3); fiadas(r + .015, 0, 8, 4, 'rgba(70,55,35,.45)'); }
  if (era === 1) for (const a of [-.45, .35, 1.12, 2.1]) pen([P(C + r * Math.cos(a), C + r * Math.sin(a), 0), P(C + r * Math.cos(a), C + r * Math.sin(a), h)], '#7a5532', 2);
  if (era >= 3) fiadas(r, z, h + 4, 7.5, 'rgba(95,72,45,.3)');
  if (era < 3) for (const a of [m - .85, m - 1.6]) {   // janelas na parede redonda
    const at = (t, y) => P(C + (r + .012) * Math.cos(t), C + (r + .012) * Math.sin(t), y), d = .1, y0 = h * .48;
    shape([at(a + d, y0), at(a - d, y0), at(a - d, y0 + 9), at(a + d, y0 + 9)], '#2c1c14', () => pen([at(a, y0), at(a, y0 + 9)], '#b8895a', .9), 1.6);
    pen([at(a + d * 1.5, y0 + 10), at(a, y0 + 10), at(a - d * 1.5, y0 + 10)], '#7a5532', 2.4);
  }
  portal(r, z, .3, Math.min(30, h - 9), m, era < 3 ? '#a87c4e' : tone(c, 1.06), era < 4 ? WOODC : BRONZE);
  cols.filter(([x, y]) => x + y >= 2 * C).forEach(([x, y]) => column(x, y, z, z + h, .085, c));
  let top = z + h;
  if (n) { K.lathe(C, C, [[top, R + .15], [top + 7, R + .15]], c, null, 1.7);
    if (o.v) for (let g = -38; g <= 128; g += 11) { const t = g * Math.PI / 180, q = z => P(C + (R + .15) * Math.cos(t), C + (R + .15) * Math.sin(t), z); pen([q(top + 1.5), q(top + 5.5)], GOLD, 2.4); }
    if (!o.v) for (let g = -38; g <= 128; g += 11) { const t = g * Math.PI / 180, q = y => P(C + (R + .15) * Math.cos(t), C + (R + .15) * Math.sin(t), y); for (const d of [-1.5, 1.5]) pen([[q(top + 1.5)[0] + d, q(top + 1.5)[1]], [q(top + 5.5)[0] + d, q(top + 5.5)[1]]], tone(c, .6), 1); }
    top += 7; }
  cone(C, C, n ? R + .21 : r + .16, top, H, roofC); top += H;
  if (upper && o.v) {
    const y = top - H * .42, hh = 24, ring = Array.from({ length: 12 }, (_, k) => (k * 30 + 15) * Math.PI / 180).map(t => [C + upper * Math.cos(t), C + upper * Math.sin(t)]).sort((a, b) => a[0] + a[1] - b[0] - b[1]);
    K.lathe(C, C, [[y, upper + .1], [y + 5, upper + .1]], c, null, 1.6); K.lid(C, C, upper + .1, y + 5, c, 1.4);
    ring.filter(([a, b]) => a + b < 2 * C).forEach(([a, b]) => column(a, b, y + 5, y + hh, .06, c));
    K.lathe(C, C, [[y + 5, upper * .42], [y + hh, upper * .42]], '#8a6a4a', null, 1.5);
    ring.filter(([a, b]) => a + b >= 2 * C).forEach(([a, b]) => column(a, b, y + 5, y + hh, .06, c));
    K.lathe(C, C, [[y + hh, upper + .08], [y + hh + 5, upper + .08]], c, null, 1.6);
    cone(C, C, upper + .14, y + hh + 5, H * .7, roofC); top = y + hh + 5 + H * .7;
  } else if (upper) { const y = top - H * .42; K.lathe(C, C, [[y, upper], [y + 18, upper]], c, null, 1.7); cone(C, C, upper + .14, y + 18, H * .7, roofC); top = y + 18 + H * .7; }
  return P(C, C, top);
}
// estátua dourada no topo, com lança e escudo
function estatua([x, y]) {
  const q = (a, b) => [x + a, y - b];
  shape([q(-5, -3), q(5, -3), q(4, 3), q(-4, 3)], MARBLE, null, 1.2);
  pen([q(6, 4), q(6, 30)], '#7a5520', 1.6); shape([q(4.4, 29), q(6, 35), q(7.6, 29)], GOLD, null, 1);
  shape([q(-4, 3), q(4, 3), q(3, 16), q(-3, 16)], GOLD, null, 1.2);
  pen([q(2, 14), q(6, 17)], GOLD, 2.2);
  oval(...q(0, 19.5), 2.8, 3, GOLD, 1.1); shape([q(-3, 22), q(0, 26), q(4, 23), q(0, 23.5)], tone(GOLD, .85), null, 1);
  oval(...q(-4.5, 10), 3.6, 5, tone(GOLD, 1.05), 1.2);
  return [x, y];
}
const ERAS = [
  () => hub({ era: 1, r: 1.14, h: 30, H: 48, c: OCHRE, roofC: THATCH, arms: { h: 20, H: 15 } }),
  () => hub({ era: 2, r: 1.16, h: 36, H: 44, c: STONE, arms: { h: 26, H: 14, c: WHITE, socle: STONE } }),
  () => hub({ era: 3, r: 1.08, R: 1.34, n: 8, arc: [-40, -19, 2, 24, 66, 88, 109, 130], h: 40, H: 42, c: B3, st: [1.46], arms: { h: 30, H: 15 } }),
  () => hub({ era: 4, r: 1.1, R: 1.36, n: 10, arc: [-32, -16, 0, 16, 31, 59, 74, 90, 106, 122], h: 50, H: 40, upper: .76, c: B4, st: [1.54, 1.46], arms: { h: 40, H: 16 } }),
  () => estatua(hub({ era: 5, r: 1.1, R: 1.36, n: 10, v: true, arc: [-32, -16, 0, 16, 31, 59, 74, 90, 106, 122], h: 66, H: 42, upper: .84, c: MARBLE, st: [1.57, 1.51, 1.45], arms: { h: 56, H: 17, v: true } })),
];
// identificação do time e objetos do pátio (tudo fora da frente das portas)
function extras(era, apex) {
  const end = E + .001, stone = [OCHRE, STONE, B3, B4, MARBLE][era - 1];
  if (era < 3) K.pennant([apex[0], apex[1] + 2], 17, 13, TEAM, DARK, false, 0);
  if (era === 3) K.standard(-.1, 1.86, 42, { team: TEAM, dark: DARK }, false, 10, 19);
  if (era >= 4) {
    const h = era === 4 ? 40 : 56, top = era === 4 ? h - 9 : h * .42, len = era === 4 ? 22 : 18;
    for (const [sd, a0, a1, at] of [['L', L0, L1, end], ['R', L0, L1, end]]) { const M = K.face(sd, a0, a1, at); for (const d of [-12.5, 12.5]) K.cloth(M, M.len / 2 + d, top, 7, len, TEAM, DARK, era === 5); }
  }
  if (era === 1) fogueira(1.75, -.4);
  if (era === 2) braseiro(1.75, -.45, 0, 11, 1);
  if (era === 3) pira(1.78, -.45, stone);
  if (era >= 4) { const rad = (era === 4 ? 1.54 : 1.57) + .2; for (const g of [27, 63]) { const t = g * Math.PI / 180; (era === 4 ? pira : piraReal)(C + rad * Math.cos(t), C + rad * Math.sin(t), stone); } }
  if (era < 4) { amphora(1.9, -1.8, .8); amphora(1.93, -1.6, .65); amphora(-1.82, 1.93, .75); }
}
export function base3(b, era) { TEAM = TEAM_COLORS[b.team]; DARK = TEAM_COLORS_DARK[b.team]; scene(b, () => { soil(2.08, { c: '#8a6c42' }); if (era === 5) K.pad(2, '#d9cdb0', 0, 1.8); extras(era, ERAS[era - 1]()); }); }
