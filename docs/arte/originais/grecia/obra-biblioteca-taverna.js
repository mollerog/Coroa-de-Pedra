// Obra, dano e ruína da Biblioteca e da Taverna gregas. Mesmo padrão da Forja e do Santuário.
import * as K from '/js/render/build-kit.js';
import * as S from '/js/render/site-art.js';
import { cam, G } from '/js/state.js';
import { setContext, style, ctx } from '/js/render/draw.js';
import { worldToScreen } from '/js/camera.js';
import { walls, column, amphora } from '/js/render/greece-casa.js';
import { biblioteca, taverna, estante, poco, busto, cesto, banco } from '/amostra/bib-tav.js';
const { P, scene, shape, pen, beam, oval, tone, flat, lit, stones, soil, lathe, lid, trace, stake, OUT } = K;
const STONE = '#bfb29a', WHITE = '#ebe2cc', B3 = '#d2b684', B4 = '#e4d5ae', MARBLE = '#eee4cc', ROOF = '#bd7744', WOOD = '#8a5a30', PALE = '#c69a62', DARK = '#2c1c14', CLAY = '#6f5a3c';
const COR = { 2: WHITE, 3: B3, 4: B4, 5: MARBLE }, BASE = { 2: STONE, 3: B3, 4: B4, 5: MARBLE };
const rnd = s => { s = Math.sin(s * 12.9898) * 43758.5453; return s - Math.floor(s); };
const paint = M => stones(M, 0, M.len, 0, 100, { row: 5.2, block: 9, all: .55 });
const topo = (x0, x1, y0, y1, z, c) => shape([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], c, null, 1.4);
const caixa = (x0, x1, y0, y1, z0, z1, c, st) => { walls(x0, x1, y0, y1, z0, z1, c, st); topo(x0, x1, y0, y1, z1, tone(c, 1.1)); };
function bloco(x, y, z, c) { caixa(x, x + .15, y, y + .11, z, z + 4.6, c); }
const pilha = (x, y, c, n = 3) => { bloco(x, y, 0, c); if (n > 1) bloco(x + .17, y, 0, c); if (n > 2) bloco(x + .08, y, 4.6, c); };
const telhas = (x, y) => { for (let j = 0; j < 4; j++) { const a = x + j * .085; shape([P(a, y, 0), P(a + .075, y, 0), P(a + .075, y + .2, 2.6), P(a, y + .2, 2.6)], tone(ROOF, j % 2 ? 1.08 : .92), null, 1.2); } };
const toras = (x, y) => { for (let i = 0; i < 3; i++) K.log(P(x, y + i * .09, 3), P(x + .5, y + i * .09, 3), 2.6); };
function corda(x0, x1, y0, y1) {
  const q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  trace(q.map(p => P(...p))); ctx.strokeStyle = 'rgba(58,40,24,.75)'; ctx.lineWidth = 5; ctx.stroke();
  const t = i => { const [x, y] = P(...q[i % 4]); return [x, y - 7]; };
  stake(...q[0], 9, 1.7);
  for (let i = 0; i < 4; i++) { pen([t(i), t(i + 1)], OUT, 1.7); pen([t(i), t(i + 1)], '#e6cf9c', .9); }
  for (const i of [1, 3, 2]) stake(...q[i], 9, 1.7);
}
function cacos(e, n, raio, c, big) {
  for (let i = 0; i < n; i++) { const u = -.9 + 1.8 * rnd(i * 7 + e), p = i % 2 ? P(u, raio - .12 * rnd(i)) : P(raio - .12 * rnd(i), u); if (i % 3 === 0) K.rock(p[0], p[1], big ? 3.2 : 2.3, c); else S.shard(p[0], p[1], big ? 4.2 : 3, ROOF); }
}
function rombo(x, y, z, k = 1) {
  const q = [P(x, y, z), P(x + .1 * k, y - .08 * k, z + 2), P(x + .2 * k, y - .02 * k, z - 1), P(x + .17 * k, y + .13 * k, z - 4), P(x + .03 * k, y + .14 * k, z - 3)];
  shape(q, DARK, () => { pen([q[0], q[3]], PALE, 1.5); pen([q[1], q[4]], PALE, 1.2); }, 1.3);
}
function casca(x0, x1, y0, y1, c, hi, lo, z = 0) {   // quatro paredes subindo
  const t = .09, n = a => Math.max(3, Math.round(a / .22)), st = (a, p, q) => S.steps(n(a), p, q, 0), w = x1 - x0, d = y1 - y0;
  ctx.save(); ctx.translate(0, -z);
  shape([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], CLAY, null, 1.2);
  S.course('L', x0, x1, y0 + t, t, st(w, hi, hi), tone(c, .86), paint);
  S.course('R', y0 + t, y1, x0 + t, t, st(d, hi, hi), tone(c, .86), paint);
  S.course('R', y0, y1, x1, t, st(d, lo, hi), c, paint);
  S.course('L', x0, x1, y1, t, st(w, hi, lo), c, paint);
  ctx.restore();
}
function armacao(axis, a0, a1, b0, b1, h, H) {   // armação de duas águas com a altura do telhado pronto
  const Q = (a, b, z) => axis === 'x' ? P(a, b, z) : P(b, a, z), m = (b0 + b1) / 2, n = Math.max(3, Math.round((a1 - a0) / .26));
  for (let i = 0; i <= n; i++) beam([Q(a0 + (a1 - a0) * i / n, b0 - .07, h), Q(a0 + (a1 - a0) * i / n, m, h + H)], 1.6, tone(PALE, .78));
  beam([Q(a0 - .04, m, h + H), Q(a1 + .04, m, h + H)], 2.4, tone(PALE, 1.1));
  for (let i = 0; i <= n; i++) beam([Q(a0 + (a1 - a0) * i / n, b1 + .07, h - 1), Q(a0 + (a1 - a0) * i / n, m, h + H)], 1.8, PALE);
}
function vao(side, a0, a1, at, s, z, w, h) {
  const M = K.face(side, a0, a1, at), q = s * M.len;
  shape([M(q - w / 2 - 1.4, z), M(q + w / 2 + 1.4, z), M(q + w / 2 + 1.4, z + h + 1.6), M(q - w / 2 - 1.4, z + h + 1.6)], tone(PALE, lit(M.side)), null, 1.2);
  shape([M(q - w / 2, z), M(q + w / 2, z), M(q + w / 2, z + h), M(q - w / 2, z + h)], DARK, null, .7);
}
const toco = (x, y, z0, z1, c) => { lathe(x, y, [[z0, .064], [z1, .058]], c, null, 1.4); lid(x, y, .052, z1, tone(c, 1.14), 1.1); };
const tambor = (x, y, c) => { lathe(x, y, [[0, .075], [6, .072]], c, null, 1.4); lid(x, y, .065, 6, tone(c, 1.12), 1.1); };
const podio = e => { if (e >= 4) caixa(-1, 1, -1, 1, 0, 4, e === 5 ? '#e4dcc6' : '#d9cdb0'); };
// ---------- Biblioteca ----------
const BIB = { 3: { h: 42, H: 13 }, 4: { h: 42, H: 12, H1: 52, hc: 32 }, 5: { h: 60, H: 13, H1: 72, hc: 56 } };
function obraBib(e, stage) {
  const c = COR[e], m = BASE[e], d = BIB[e], z = e >= 4 ? 4 : 0;
  soil(1.08, { c: '#8a6c42', k: .82 });
  if (stage === 0) {
    if (e === 3) corda(-.9, .9, -.94, .36); else { corda(-.94, .12, -.94, .3); corda(.12, .96, -.94, .4); }
    pilha(-.8, .62, m); telhas(.34, .6); toras(-.3, .72); return;
  }
  podio(e);
  const g = stage === 1 ? .5 : 1;
  if (e === 3) {
    casca(-.86, .86, -.9, -.24, c, d.h * g, d.h * g * .6);
    if (stage === 2) { vao('L', -.86, .86, -.24, .5, 0, 12, 24); vao('L', -.86, .86, -.24, .2, 0, 14, 24); vao('L', -.86, .86, -.24, .8, 0, 14, 24); vao('R', -.9, -.24, .86, .5, 22, 6, 9); armacao('x', -.86, .86, -.9, -.24, d.h, d.H); }
    [-.78, -.3, .3, .78].forEach((x, i) => stage === 2 ? column(x, .3, 0, 32, .06, c) : toco(x, .3, 0, [8, 14, 6, 11][i], c));
    if (stage === 2) beam([P(-.86, .3, 34), P(.86, .3, 34)], 3, PALE);
  } else {
    casca(-.9, .12, -.9, -.26, c, d.h * g, d.h * g * .65, z);
    ctx.save(); ctx.translate(0, -z);
    if (stage === 2) { for (const t of [.27, .73]) vao('L', -.9, .12, -.26, t, 0, 14, 24); armacao('x', -.9, .12, -.9, e === 5 ? .3 : -.26, d.h, d.H); }
    [-.82, -.4, .02].forEach((x, i) => stage === 2 ? column(x, .24, 0, e === 5 ? 56 : 32, .058, c) : toco(x, .24, 0, [9, 15, 7][i], c));
    if (stage === 2) beam([P(-.9, .24, e === 5 ? 58 : 34), P(.12, .24, e === 5 ? 58 : 34)], 3, PALE);
    if (stage === 2 && e === 5) beam([P(-.9, .24, 29), P(.12, .24, 29)], 3, PALE);
    ctx.restore();
    casca(.12, .92, -.9, .36, c, d.H1 * g, d.H1 * g * .6, z);
    ctx.save(); ctx.translate(0, -z);
    if (stage === 2) { vao('L', .12, .92, .36, .5, 0, 14, 27); for (const t of [.22, .78]) vao('R', -.9, .36, .92, t, e === 4 ? 24 : 40, 6, 9); armacao('y', -.9, .36, .12, .92, d.H1, 13); }
    ctx.restore();
  }
  S.scaffold('y', -.8, e === 3 ? -.34 : .2, e === 3 ? .92 : .98, (e === 3 ? d.h : d.H1) * g * .92, false);
  if (e >= 4) S.crane(-.72, .62, d.H1 * g + 10, '#b7a78b');
  pilha(-.6, e === 3 ? .66 : .7, m, stage === 1 ? 3 : 1); telhas(.3, .66);
}
function danoBib(e, lvl) {
  const d = BIB[e], big = lvl === 2, z = e >= 4 ? 4 : 0;
  ctx.save(); ctx.translate(0, -z);
  if (e === 3) {
    const R = K.face('R', -.9, -.24, .86);
    [[.2, 4, 24], [.82, 18, 20], [.6, 2, 14]].slice(0, big ? 3 : 2).forEach(([u, y, len]) => S.crack(R, R.len * u, y, len, lvl));
    if (big) { S.breach(R, 0, 1, 0, 9, 13, B3); rombo(-.5, .06, 39.5, 1.2); rombo(.24, .12, 39, .9); rombo(-.1, -.43, 50, 1); tambor(.62, .56, B3); beam([P(-.9, .52, 3), P(-.5, .9, 3)], 2.6, WOOD); }
  } else {
    const L = K.face('L', .12, .92, .36), R = K.face('R', -.9, .36, .92);
    [[L, .12, 30, 20], [R, .52, 4, 22], [L, .88, 4, 18], [R, .08, 30, 18]].slice(0, big ? 4 : 2).forEach(([M, u, y, len]) => S.crack(M, M.len * u, y, len, lvl));
    if (big) { S.breach(R, 0, 1, 0, 10, 15, COR[e]); rombo(.7, -.28, d.H1 + 8, 1.1); rombo(-.56, e === 5 ? .02 : .06, e === 5 ? 67 : 39.5, 1.1); tambor(-.2, .86, COR[e]); beam([P(.3, .82, 3), P(.74, .9, 3)], 2.6, WOOD); }
  }
  ctx.restore();
  cacos(e, big ? 14 : 6, 1.02, e === 3 ? STONE : BASE[e], big);
}
const rolo = (x, y, z = 2) => { beam([P(x, y, z), P(x + .13, y - .03, z)], 3.4, '#efe0bb'); oval(...P(x + .13, y - .03, z), 1.4, 1.4, '#c9b27f', .8); };
function ruinaBib(e) {
  const c = COR[e], t = .1, z = e >= 4 ? 4 : 0;
  soil(1.08, { c: e >= 4 ? '#6f6352' : '#54402e', k: .8, bits: 14 });
  podio(e);
  ctx.save(); ctx.translate(0, -z);
  S.course('L', -.88, .86, -.9 + t, t, S.steps(8, 34, 22, 8), tone(c, .9), paint);
  S.course('R', -.9 + t, -.24, -.88 + t, t, S.steps(3, 28, 10, 6), tone(c, .9), paint);
  // sobra um armário de rolos na parede do fundo: é o que identifica a Biblioteca
  { const M = K.face('L', -.88, .86, -.9 + t); estante(M, M.len * .24, 15, 20, e); }
  S.heap(.1, -.45, .45, .9, { wall: c, roof: ROOF, wood: '#5a3c2a' });
  S.course('R', -.9, e === 3 ? -.24 : .36, e === 3 ? .86 : .92, t, S.steps(5, 30, 8, 8), c, paint);
  beam([P(-.6, -.1, 16), P(.2, -.7, 3)], 3.2, '#5a3c2a');
  const cols = e === 3 ? [[-.78, .3, 22], [-.3, .3, 9], [.3, .3, 14], [.78, .3, 6]] : [[-.82, .24, 24], [-.4, .24, 10], [.02, .24, 15]];
  for (const [x, y, h] of cols) toco(x, y, 0, h, c);
  if (e >= 4) S.course('L', .12, .6, .36, t, S.steps(3, 12, 5, 4), c, paint);
  if (e === 5) caixa(-.96, -.72, .64, .88, 0, 9, '#d9cdb0', true);   // pedestal da estátua, sem ela
  if (e === 5) tambor(-.5, .88, MARBLE);
  for (const [x, y] of [[-.5, .56], [-.3, .66], [-.44, .74], [.1, .5], [.28, .72], [.52, .6]]) rolo(x, y);
  { const [a, b] = P(-.02, .84, 3); oval(a, b, 2.8, 3.2, MARBLE, 1.1); caixa(.08, .24, .82, .94, 0, 5, '#d9cdb0'); }   // busto caído
  tambor(.68, .64, c); tambor(.84, .46, c);
  ctx.restore();
  cacos(e, 16, 1.0, e === 3 ? STONE : BASE[e], false);
}
// ---------- Taverna ----------
const TAV = { 2: { h: 32, H: 14, hc: 24 }, 3: { h: 32, H: 14, hc: 26 }, 4: { h: 58, H: 15, hc: 26 }, 5: { h: 58, H: 15, hc: 26 } };
const pisoT = e => { if (e >= 4) K.pad(1.42, e === 5 ? '#e4dcc6' : '#d9cdb0', 0, 1.6); };
function obraTav(e, stage) {
  const c = COR[e], m = BASE[e], d = TAV[e];
  soil(1.5, { c: '#8a6c42', k: .82 });
  if (stage === 0) {
    corda(-.66, 1.12, -1.4, -.02); corda(-1.36, -.52, .12, 1.0); if (e === 5) corda(.36, 1.04, -.02, .4);
    pilha(-1.15, -.6, m); telhas(.35, .45); toras(-.4, .45); amphora(1.2, -.5, 1); return;
  }
  pisoT(e);
  const g = stage === 1 ? .5 : 1;
  casca(-.6, 1.06, -1.34, -.46, c, d.h * g, d.h * g * .6);
  if (stage === 2) {
    vao('L', -.6, 1.06, -.46, .5, 0, 24, 20); for (const t of [.15, .85]) vao('L', -.6, 1.06, -.46, t, 11, 6, 8);
    if (e >= 4) for (const t of [.15, .5, .85]) vao('L', -.6, 1.06, -.46, t, 43, 6, 9);
    vao('R', -1.34, -.46, 1.06, .5, 12, 6, 8); if (e >= 4) vao('R', -1.34, -.46, 1.06, .5, 40, 6, 9);
    armacao('x', -.6, 1.06, -1.34, -.46, d.h, d.H);
  }
  [-.52, -.1, .56, .98].forEach((x, i) => { const hh = stage === 2 ? d.hc : [8, 14, 6, 11][i]; e < 3 ? lathe(x, -.06, [[0, .04], [hh, .036]], WOOD, null, 1.3) : stage === 2 ? column(x, -.06, 0, hh, .052, c) : toco(x, -.06, 0, hh, c); });
  if (stage === 2) beam([P(-.6, -.06, d.hc + 2), P(1.06, -.06, d.hc + 2)], 3, PALE);
  if (e === 5) { casca(.36, 1.04, -.46, .34, c, 28 * g, 28 * g * .6); if (stage === 2) { vao('L', .36, 1.04, .34, .5, 0, 9, 20); armacao('y', -.46, .34, .36, 1.04, 28, 9); } }
  S.scaffold('y', -1.24, -.6, 1.12, d.h * g * .92, false);
  if (e >= 4) S.crane(-1.0, -.4, d.h * g + 14, '#b7a78b');
  if (e >= 3) for (const [x, y] of [[-1.34, .14], [-.54, .14], [-1.34, .98], [-.54, .98]]) lathe(x, y, [[0, .04], [stage === 2 ? 23 : 7, .036]], e < 4 ? WOOD : c, null, 1.3);
  pilha(-1.2, -.7, m, stage === 1 ? 3 : 1); telhas(.3, .55); amphora(1.3, .1, 1);
  poco(.1, 1.22, e);
}
function danoTav(e, lvl) {
  const d = TAV[e], big = lvl === 2, R = K.face('R', -1.34, -.46, 1.06);
  [[.12, 4, 22], [.82, 12, 18], [.3, 34, 20], [.7, 2, 14]].filter(q => e >= 4 || q[1] < 30).slice(0, big ? 3 : 2).forEach(([u, y, len]) => S.crack(R, R.len * u, y, len, lvl));
  if (e >= 4) { const L = K.face('L', -.6, 1.06, -.46); S.crack(L, L.len * .04, 40, 16, lvl); S.crack(L, L.len * .68, 42, 13, lvl); }
  if (e === 5) { const W = K.face('L', .36, 1.04, .34); S.crack(W, 3, 4, 16, lvl); }
  if (big) {
    rombo(-.2, -.68, d.h + 8, 1.4); rombo(.45, -.64, d.h + 7, 1); rombo(-.3, -.22, 30, 1.1);
    for (const [x, y] of [[1.12, .34], [1.2, .52]]) { const [a, b] = P(x, y); S.shard(a, b, 6, '#b4653a'); S.shard(a + 6, b + 3, 4, '#b4653a'); }
    beam([P(-.2, .36, 3), P(.46, .5, 3)], 2.6, WOOD);
  }
  cacos(e, big ? 16 : 7, 1.34, e === 2 ? STONE : BASE[e], big);
}
function ruinaTav(e) {
  const c = COR[e], t = .1;
  soil(1.5, { c: e >= 4 ? '#6f6352' : '#54402e', k: .8, bits: 16 });
  pisoT(e);
  S.course('L', -.6, 1.06, -1.34 + t, t, S.steps(8, e >= 4 ? 40 : 24, 14, 8), tone(c, .9), paint);
  S.course('R', -1.34 + t, -.46, -.6 + t, t, S.steps(4, e >= 4 ? 30 : 20, 8, 6), tone(c, .9), paint);
  S.heap(.25, -.85, .55, .95, { wall: c, roof: ROOF, wood: '#5a3c2a' });
  S.course('R', -1.34, -.46, 1.06, t, S.steps(4, 24, 7, 6), c, paint);
  S.course('L', -.6, -.1, -.46, t, S.steps(3, 12, 6, 4), c, paint);
  beam([P(-.4, -.4, 18), P(.6, -1.0, 3)], 3.2, '#5a3c2a');
  [-.52, -.1, .56, .98].forEach((x, i) => { const hh = [16, 7, 11, 5][i]; e < 3 ? lathe(x, -.06, [[0, .04], [hh, .036]], '#5a4130', null, 1.3) : toco(x, -.06, 0, hh, c); });
  if (e === 5) casca(.36, 1.04, -.4, .34, c, 10, 6);
  // o poço fica de pé; ânforas quebradas e a mesa virada dizem que era a taverna
  poco(.1, 1.22, e);
  for (const y of [-1.18, -.66, -.14]) amphora(1.34, y, y === -.66 ? .7 : 1);
  for (const [x, y] of [[1.22, -.9], [1.24, -.38], [1.14, .2], [.9, .6]]) { const [a, b] = P(x, y); S.shard(a, b, 6, '#b4653a'); S.shard(a + 5, b + 2, 4, '#b4653a'); oval(a - 6, b + 2, 5, 2, 'rgba(110,30,50,.45)', 0); }
  shape([P(-1.1, .46, 1), P(-.76, .46, 11), P(-.76, .66, 11), P(-1.1, .66, 1)], '#c9bda2', null, 1.4);   // tampo caído
  shape([P(-1.1, .66, 1), P(-.76, .66, 11), P(-.76, .66, 9), P(-1.06, .66, 0)], '#9a8f78', null, 1.2);
  beam([P(-.9, .82, 3), P(-.5, .7, 3)], 3, '#a8743f');
  if (e >= 3) for (const [x, y, h] of [[-1.34, .14, 16], [-.54, .14, 8], [-1.34, .98, 11]]) lathe(x, y, [[0, .042], [h, .036]], e < 4 ? '#6b4a2a' : c, null, 1.3);
  cacos(e, 18, 1.36, e === 2 ? STONE : BASE[e], false);
}
const DE = { bib: [obraBib, danoBib, ruinaBib, biblioteca, 2], tav: [obraTav, danoTav, ruinaTav, taverna, 3] };
export function prancha(qual) {
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.title = false; G.egypt = null; G.cityTech = [{}, {}]; style.cache = false;
  const [tipo, modo] = qual.split('-'), [obra, dano, ruina, pronta, size] = DE[tipo], eras = tipo === 'bib' ? [3, 4, 5] : [2, 3, 4, 5];
  const passo = tipo === 'bib' ? 390 : 447, cv = document.createElement('canvas');
  const linhas = [['obra: marcação', e => obra(e, 0)], ['obra: paredes', e => obra(e, 1)], ['obra: telhado', e => obra(e, 2)], ['dano leve', e => { pronta(e); dano(e, 1); }], ['dano grave', e => { pronta(e); dano(e, 2); }], ['ruína', e => ruina(e)]];
  const alt = tipo === 'bib' ? 250 : 270, z = tipo === 'bib' ? 2 : 1.9;
  cv.width = 190 + passo * eras.length * .82; cv.height = 70 + alt * linhas.length;
  const c = cv.getContext('2d'); setContext(c); c.fillStyle = '#6f9444'; c.fillRect(0, 0, cv.width, cv.height);
  const label = (t, x, y, s = 20) => { c.font = `600 ${s}px sans-serif`; c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(t, x + 1, y + 1); c.fillStyle = '#fff'; c.fillText(t, x, y); };
  label((tipo === 'bib' ? 'Biblioteca' : 'Taverna') + ' grega: obra, dano e ruína', cv.width / 2, 34, 26);
  linhas.forEach(([nome, fn], j) => {
    label(nome, 90, 70 + alt * j + alt * .55, 17);
    eras.forEach((e, i) => { cam.zoom = z; G.age = [e, e, e]; const b = { x: 40, y: 40, size }, p = worldToScreen(40 + size / 2, 40 + size / 2); c.save(); c.translate(190 + passo * .82 * (i + .5) - p[0], 70 + alt * j + alt * .66 - p[1]); style.seed = 11 + e; scene(b, () => fn(e), 1); c.restore(); });
  });
  eras.forEach((e, i) => label('Era ' + ['II', 'III', 'IV', 'V'][e - 2], 190 + passo * .82 * (i + .5), 62, 16));
  return cv.toDataURL('image/png');
}
