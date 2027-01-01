// Obra, dano e ruína da Marmoraria e do Porto gregos (só no Debug civilizações). Mesmo padrão das outras gregas.
import * as K from './build-kit.js';
import * as S from './site-art.js';
import { ctx } from './draw.js';
import { walls, column } from './greece-casa.js';
import { cais, pier, guindaste } from './greece-harbor.js';
import { barcoGrego } from './ships-art.js';
const { P, scene, shape, pen, beam, oval, tone, flat, lit, stones, soil, trace, stake, OUT, lathe, lid } = K;
const STONE = '#bfb29a', MARBLE = '#eee4cc', ROOF = '#bd7744', PALE = '#c69a62', CLAY = '#6f5a3c', WOOD = '#8a5a30';
const COR = { 2: '#ebe2cc', 3: '#d2b684', 4: '#e4d5ae', 5: MARBLE };
const lerp = (a, b, t) => a + (b - a) * t;
const V = (x0, x1, y0, y1, h, H, axis) => ({ x0, x1, y0, y1, h, H, axis });
const rnd = s => { s = Math.sin(s * 12.9898) * 43758.5453; return s - Math.floor(s); };
// volumes iguais aos do desenho pronto
const MARM = { 3: { v: [V(-.9, .16, -.94, -.3, 38, 12, 'x')], cols: [[-.82, .08], .24] },
  4: { v: [V(-.96, -.34, -.94, .02, 52, 13, 'y'), V(-.34, .3, -.94, -.3, 38, 12, 'x')], cols: [[-.26, .22], .24] },
  5: { v: [V(-.96, -.34, -.94, .02, 72, 13, 'y'), V(-.34, .3, -.94, -.3, 60, 12, 'x')], cols: [[-.26, .22], .24] } };
const baias = e => e === 2 ? [[-1.26, -.18]] : e === 3 ? [[-1.28, -.14]] : [[-1.36, -.5], [-.44, .42]];
const altBaia = e => e === 2 ? 28 : e === 3 ? 32 : 34;
const casaV = e => V(e < 4 ? .12 : .62, e < 4 ? 1.12 : 1.34, -1.34, -.46, { 2: 28, 3: 38, 4: 44, 5: 64 }[e], 12, 'x');
const paint = M => stones(M, 0, M.len, 0, 90, { row: 5, block: 9, all: .55 });
function frame(v, h, k) {
  const along = v.axis === 'x', a0 = along ? v.x0 : v.y0, a1 = along ? v.x1 : v.y1, b0 = (along ? v.y0 : v.x0) - .07, b1 = (along ? v.y1 : v.x1) + .07, m = (b0 + b1) / 2, Q = (a, b, z) => along ? P(a, b, z) : P(b, a, z);
  const n = Math.max(3, Math.round((a1 - a0) / .26)), L = Math.max(1, Math.round(n * k)), H = h + v.H;
  for (let i = 0; i <= L; i++) beam([Q(lerp(a0, a1, i / n), b0, h), Q(lerp(a0, a1, i / n), m, H)], 1.6, tone(PALE, .78));
  beam([Q(a0 - .04, m, H), Q(lerp(a0, a1, L / n) + .04, m, H)], 2.4, tone(PALE, 1.1));
  for (let i = 0; i <= L; i++) beam([Q(lerp(a0, a1, i / n), b1, h - 1), Q(lerp(a0, a1, i / n), m, H)], 1.8, PALE);
}
function hole(M, s, z, w, h) {
  shape([M(s - w / 2 - 1.4, z), M(s + w / 2 + 1.4, z), M(s + w / 2 + 1.4, z + h + 1.6), M(s - w / 2 - 1.4, z + h + 1.6)], tone(PALE, lit(M.side)), null, 1.2);
  shape([M(s - w / 2, z), M(s + w / 2, z), M(s + w / 2, z + h), M(s - w / 2, z + h)], '#2c1c14', null, .7);
}
function shell(v, c, g) {
  const t = .09, hi = Math.max(6, v.h * g), lo = g >= 1 ? hi : hi * (.45 + .45 * g);
  const st = (a, p, q) => S.steps(Math.max(3, Math.round(a / .22)), p, q, 0), w = v.x1 - v.x0, d = v.y1 - v.y0;
  shape([P(v.x0, v.y0), P(v.x1, v.y0), P(v.x1, v.y1), P(v.x0, v.y1)], CLAY, null, 1.2);
  S.course('L', v.x0, v.x1, v.y0 + t, t, st(w, hi, hi), tone(c, .86), paint);
  S.course('R', v.y0 + t, v.y1, v.x0 + t, t, st(d, hi, hi), tone(c, .86), paint);
  S.course('R', v.y0, v.y1, v.x1, t, st(d, lo, hi), c, paint);
  S.course('L', v.x0, v.x1, v.y1, t, st(w, hi, lo), c, paint);
}
function pilha(e, x, y, n = 3) {
  const c = e >= 4 ? MARBLE : STONE;
  const bl = (a, b, z) => { walls(a, a + .15, b, b + .11, z, z + 4.6, c); shape([P(a, b, z + 4.6), P(a + .15, b, z + 4.6), P(a + .15, b + .11, z + 4.6), P(a, b + .11, z + 4.6)], tone(c, 1.14), null, 1.2); };
  bl(x, y, 0); if (n > 1) bl(x + .17, y, 0); if (n > 2) bl(x + .08, y, 4.6);
}
const telhas = (x, y, n = 2) => { for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const z = i * 3, a = x + j * .085; shape([P(a, y, z), P(a + .075, y, z), P(a + .075, y + .18, z + 2.6), P(a, y + .18, z + 2.6)], tone(ROOF, j % 2 ? 1.08 : .92), null, 1.2); } };
const toras = (x, y, n = 3) => { for (let i = 0; i < n; i++) K.log(P(x, y + i * .11, 2.5), P(x + .46, y + i * .11, 2.5), 2.6); };
function mark(x0, x1, y0, y1) {
  const q = [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)];
  trace(q); ctx.strokeStyle = 'rgba(58,40,24,.75)'; ctx.lineWidth = 5; ctx.stroke();
  const up = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]], T = i => { const [x, y] = P(...up[i]); return [x, y - 7]; };
  const rope = (i, j) => { pen([T(i), T(j)], OUT, 1.7); pen([T(i), T(j)], '#e6cf9c', .9); };
  stake(...up[0], 9, 1.7); rope(0, 1); rope(0, 2); stake(...up[1], 9, 1.7); stake(...up[2], 9, 1.7); rope(1, 3); rope(2, 3); stake(...up[3], 9, 1.7);
}
const pilar = (x, y, h, c, e) => lathe(x, y, [[0, .058], [h, .052]], e === 2 ? WOOD : c, null, 1.5);
// ---------- obra: 0 marcação · 1 paredes · 2 telhado ----------
function obraMarm(e, stage) {
  const d = MARM[e], c = COR[e], g = stage === 1 ? .55 : 1;
  soil(1.05, { c: '#8a6c42', fade: .86 });
  if (stage === 0) { mark(-.96, .3, -.94, .02); pilha(e, -.8, .4); telhas(.1, .4); toras(-.3, .7); return; }
  d.v.forEach(v => {
    shell(v, c, g);
    if (stage === 2) {
      const L = K.face('L', v.x0, v.x1, v.y1);
      if (v.axis === 'y' || e === 3) hole(L, L.len / 2, 0, 12, 23); else hole(L, L.len / 2, 12, 7, 9);
      frame(v, v.h, .8);
    }
  });
  for (const x of d.cols[0]) stage === 2 ? column(x, d.cols[1], 0, 28, .055, c) : lathe(x, d.cols[1], [[0, .06], [11, .056]], c, null, 1.5);
  const m = d.v[d.v.length - 1]; S.scaffold('y', m.y0 + .08, m.y1 - .04, m.x1 + .06, m.h * g * .9, false);
  guindaste(.8, -.28, (e === 3 ? 38 : e === 4 ? 42 : 46) * (stage === 1 ? .85 : 1));
  pilha(e, -.74, .52, stage === 1 ? 3 : 2); telhas(-.34, .66, stage === 1 ? 3 : 1); toras(.06, .82, stage === 1 ? 3 : 2);
}
function obraPorto(e, stage) {
  const c = COR[e], h = altBaia(e), v = casaV(e), g = stage === 1 ? .55 : 1;
  if (stage === 0) {
    soil(1.42, { c: '#9c7747', fade: .86 }); pier(e, .001, true);
    mark(-1.36, e < 4 ? 1.12 : 1.34, -1.36, .6); pilha(e, -.6, .84); toras(.2, .9); telhas(-1.15, .9); return;
  }
  cais(e);
  for (const [a, b] of baias(e)) {
    walls(a, b, -1.36, -1.22, 0, h * g, tone(c, .8), e > 2);
    for (const x of [a + .06, b - .06]) for (const y of [-.72, -.02]) stage === 2 && e > 2 ? column(x, y, 0, h, .052, c) : pilar(x, y, h * g, c, e);
    if (stage === 2) { beam([P(a, .02, h), P(b, .02, h)], 3, e === 2 ? WOOD : c); frame(V(a, b, -1.36, .02, h, 12, 'y'), h, .8); }
  }
  shell(v, c, g);
  if (stage === 2) { const L = K.face('L', v.x0, v.x1, v.y1); hole(L, L.len / 2, 0, e < 4 ? 11 : 10, e < 4 ? 19 : 21); frame(v, v.h, .8); }
  S.scaffold('y', v.y0 + .08, v.y1 - .04, v.x1 + .06, v.h * g * .9, false);
  pier(e, stage === 1 ? .5 : 1, true);
  pilha(e, e < 4 ? .34 : .7, .5, stage === 1 ? 3 : 1); telhas(-1.25, .34, stage === 1 ? 3 : 2); toras(.96, .86, stage === 1 ? 3 : 2);
}
// ---------- dano: por cima da construção pronta ----------
const entulho = (n, e, lado) => { const wall = e === 5 ? MARBLE : STONE; for (let i = 0; i < n; i++) { const [x, y] = lado(i), q = P(x, y); if (i % 3 === 0) K.rock(q[0], q[1], 3, wall); else S.shard(q[0], q[1], 3.8, ROOF); } };
const buraco = (x, y, k = 1) => { shape([P(x - .09 * k, y - .03), P(x - .01, y - .1 * k), P(x + .1 * k, y - .02), P(x + .03, y + .03), P(x + .06 * k, y + .11 * k), P(x - .07 * k, y + .06)], '#1f3f52', null, 1.4); beam([P(x - .1 * k, y + .08, 1), P(x + .08, y - .05 * k, 1)], 2, '#a8743f'); };
function danoMarm(e, lvl) {
  const d = MARM[e], a = d.v[0], b = d.v[d.v.length - 1];
  const fs = [K.face('L', a.x0, a.x1, a.y1), K.face('R', b.y0, b.y1, b.x1)], hs = [a.h, b.h];
  [[0, .16, 3, .55], [1, .8, 4, .5], [0, .84, a.h * .55, .35]].slice(0, lvl === 1 ? 2 : 3).forEach(([i, u, z, k]) => S.crack(fs[i], fs[i].len * u, z, Math.max(7, hs[i] * k) * (lvl === 1 ? .8 : 1), lvl));
  if (lvl === 2) { S.breach(fs[1], fs[1].len, -1, 0, 9, 16, COR[e]); S.breach(fs[0], 0, 1, 0, 8, 12, COR[e]); K.log(P(.2, .3, 2), P(.66, .62, 2), 2.6); }
  entulho(lvl === 1 ? 6 : 13, e, i => [-.9 + 1.7 * rnd(i * 7 + e), .06 + .88 * rnd(i * 3 + 2)]);
}
function danoPorto(e, lvl) {
  const v = casaV(e), fs = [K.face('L', v.x0, v.x1, v.y1), K.face('R', v.y0, v.y1, v.x1)];
  [[0, .14, 3, .55], [1, .78, 4, .5], [1, .14, v.h * .6, .3]].slice(0, lvl === 1 ? 2 : 3).forEach(([i, u, z, k]) => S.crack(fs[i], fs[i].len * u, z, Math.max(7, v.h * k) * (lvl === 1 ? .8 : 1), lvl));
  const px = e < 4 ? .6 : .86;
  buraco(px - .08, 2.1, .9); buraco(-.9, 1.06, 1);
  if (lvl === 2) { S.breach(fs[1], 0, 1, 0, 10, 18, COR[e]); buraco(px + .08, 2.72, 1); buraco(.3, .94, 1); buraco(-.2, 1.2, .8); K.log(P(px - .5, 2.3, -3), P(px + .36, 1.9, 5), 2.8); }
  entulho(lvl === 1 ? 6 : 13, e, i => [-.2 + 1.6 * rnd(i * 7 + e), -.3 + 1.3 * rnd(i * 3 + 2)]);
}
const telhados = (t, e) => t === 'marm'
  ? { 3: [[-.4, -.62, 50]], 4: [[-.65, -.46, 64], [0, -.62, 48]], 5: [[-.65, -.46, 84], [0, -.62, 70]] }[e]
  : [[(casaV(e).x0 + casaV(e).x1) / 2, -.9, casaV(e).h + 10], [baias(e)[0][0] + .5, -.6, altBaia(e) + 10]];
// ---------- ruína ----------
const tambor = (x, y, h, c) => { lathe(x, y, [[0, .09], [h, .088]], c, null, 1.4); lid(x, y, .082, h, tone(c, 1.1), 1.1); };
function toco(v, c, H) {
  const t = .1, w = v.x1 - v.x0, d = v.y1 - v.y0, n = a => Math.max(3, Math.round(a / .2)), m = { wall: c, roof: ROOF, wood: '#5a3c2a' };
  S.course('L', v.x0, v.x0 + w * .82, v.y0 + t, t, S.steps(n(w * .82), H, 6, 9), tone(c, .9), paint);
  S.course('R', v.y0 + t, v.y0 + d * .82, v.x0 + t, t, S.steps(n(d * .82), H * .85, 5, 8), tone(c, .9), paint);
  S.heap((v.x0 + v.x1) / 2 + .05, (v.y0 + v.y1) / 2 + .06, Math.min(w, d) * .6, .85, m);
  beam([P(v.x0 + .12, v.y0 + d * .35, H * .6), P(v.x1 + .06, v.y0 + d * .7, 3)], 3.2, m.wood);
  S.course('R', v.y1 - d * .28, v.y1, v.x1, t, S.steps(3, 10, 4, 3), c, paint);
  S.course('L', v.x1 - w * .38, v.x1, v.y1, t, S.steps(3, 5, 11), c, paint);
}
function ruinaMarm(e) {
  const d = MARM[e], c = COR[e];
  soil(1.1, { c: e >= 4 ? '#6f6352' : '#54402e', fade: .86, bits: 14 });
  d.v.forEach((v, i) => toco(v, c, v.h * (i ? .34 : .55)));
  lathe(d.cols[0][0], .24, [[0, .06], [19, .055]], c, null, 1.5); lathe(d.cols[0][1], .24, [[0, .06], [8, .055]], c, null, 1.5);
  // o que identifica o prédio: tambores, capitel, blocos e o guindaste caído
  tambor(-.72, .5, 10, MARBLE); tambor(-.46, .7, 7, MARBLE); tambor(-.2, .58, 5, MARBLE);
  lathe(.08, .78, [[0, .07], [5, .12]], MARBLE, null, 1.3); walls(-.05, .21, .65, .91, 5, 8, MARBLE);
  pilha(e, .34, .5, 2);
  K.log(P(.94, .1, 4), P(.2, .96, 3), 3.4); K.log(P(.92, .42, 3), P(.52, .9, 2), 2.6); const [a, b] = P(.46, .82, 4); oval(a, b, 3, 3, '#5b5f69', 1.2);
  entulho(14, e, i => [-.85 + 1.7 * rnd(i * 5 + e), .1 + .85 * rnd(i * 9 + 1)]);
}
function ruinaPorto(e) {
  const c = COR[e], v = casaV(e), px = e < 4 ? .6 : .86;
  cais(e); pier(e, .42, true);
  for (const [a, b] of baias(e)) {
    walls(a, a + (b - a) * .6, -1.36, -1.22, 0, 11, tone(c, .8), e > 2);
    [[a + .06, -.72, 20], [b - .06, -.72, 9], [a + .06, -.02, 8], [b - .06, -.02, 16]].forEach(([x, y, h]) => pilar(x, y, h, c, e));
  }
  const [a0, a1] = baias(e)[0];
  barcoGrego(...P((a0 + a1) / 2 + .06, -.17, 2), 1.6, .22);
  K.log(P(a0 + .1, -.9, 3), P(a1 - .04, -.2, 2), 3); K.log(P(a0 + .2, .1, 2), P(a1 + .3, .4, 2), 2.6);
  toco(v, c, v.h * .55);
  buraco(-.9, 1.06, 1.2); buraco(.2, 1.1, 1); buraco(px - .05, 1.8, .9);
  for (const [x, y] of [[px - .3, 2.5], [px + .25, 2.9], [px - .05, 2.75]]) K.log(P(x - .16, y, -3), P(x + .16, y - .1, -3), 2.4);
  entulho(16, e, i => [-1.2 + 2.4 * rnd(i * 5 + e), -.2 + 1.5 * rnd(i * 9 + 1)]);
}
const DE = { masonry: [obraMarm, danoMarm, ruinaMarm], dock: [obraPorto, danoPorto, ruinaPorto] };
export const obraPortuaria = (b, e, etapa) => scene(b, () => DE[b.type][0](e, etapa));
export const danoPortuario = (b, e, lvl) => scene(b, () => DE[b.type][1](e, lvl));
export const ruinaPortuaria = (f, e) => scene(f, () => DE[f.type][2](e));
export const telhadosPortuarios = (type, e) => telhados(type === 'masonry' ? 'marm' : 'porto', e);
