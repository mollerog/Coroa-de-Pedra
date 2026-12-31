// Obra, dano e ruína da Forja e do Santuário gregos (só no Debug civilizações). Mesmo padrão da Casa e das Torres.
import * as K from './build-kit.js';
import * as S from './site-art.js';
import { ctx } from './draw.js';
import { walls, column } from './greece-casa.js';
import { box } from './greece-temple-late.js';
import { muroSagrado, oliveira } from './greece-craft.js';
const { P, scene, shape, pen, beam, oval, tone, flat, lit, stones, soil, lathe, lid, trace, stake, OUT } = K;
const STONE = '#bfb29a', WHITE = '#ebe2cc', B3 = '#d2b684', B4 = '#e4d5ae', MARBLE = '#eee4cc', LIME = '#dcc79c', ROOF = '#bd7744', WOOD = '#8a5a30', PALE = '#c69a62', DARK = '#2c1c14', CLAY = '#6f5a3c';
const COR = { 2: WHITE, 3: B3, 4: B4, 5: MARBLE }, BASE = { 2: STONE, 3: B3, 4: B4, 5: MARBLE };
const RAD = Math.PI / 180;
const rnd = s => { s = Math.sin(s * 12.9898) * 43758.5453; return s - Math.floor(s); };
const paint = M => stones(M, 0, M.len, 0, 100, { row: 5.2, block: 9, all: .55 });
function bloco(x, y, z, c) { walls(x, x + .15, y, y + .11, z, z + 4.6, c); shape([P(x, y, z + 4.6), P(x + .15, y, z + 4.6), P(x + .15, y + .11, z + 4.6), P(x, y + .11, z + 4.6)], tone(c, 1.14), null, 1.2); }
const pilha = (x, y, c, n = 3) => { bloco(x, y, 0, c); if (n > 1) bloco(x + .17, y, 0, c); if (n > 2) bloco(x + .08, y, 4.6, c); };
const telhas = (x, y) => { for (let j = 0; j < 4; j++) { const a = x + j * .085; shape([P(a, y, 0), P(a + .075, y, 0), P(a + .075, y + .2, 2.6), P(a, y + .2, 2.6)], tone(ROOF, j % 2 ? 1.08 : .92), null, 1.2); } };
function corda(q) {   // marcação: risco no chão, estacas e corda
  trace(q.map(p => P(...p))); ctx.strokeStyle = 'rgba(58,40,24,.75)'; ctx.lineWidth = 5; ctx.stroke();
  const t = i => { const [x, y] = P(...q[i % q.length]); return [x, y - 7]; }, ordem = q.map((p, i) => i).sort((i, j) => q[i][0] + q[i][1] - q[j][0] - q[j][1]);
  stake(...q[ordem[0]], 9, 1.7);
  for (let i = 0; i < q.length; i++) { pen([t(i), t(i + 1)], OUT, 1.7); pen([t(i), t(i + 1)], '#e6cf9c', .9); }
  for (const i of ordem.slice(1)) stake(...q[i], 9, 1.7);
}
function cacos(e, n, raio, c, big) {
  for (let i = 0; i < n; i++) { const u = -.8 + 1.7 * rnd(i * 7 + e), p = i % 2 ? P(u, raio - .12 * rnd(i)) : P(raio - .12 * rnd(i), u); if (i % 3 === 0) K.rock(p[0], p[1], big ? 3.2 : 2.3, c); else S.shard(p[0], p[1], big ? 4.2 : 3, ROOF); }
}
// buraco no telhado, com ripas
function rombo(x, y, z, k = 1) {
  const q = [P(x, y, z), P(x + .1 * k, y - .08 * k, z + 2), P(x + .2 * k, y - .02 * k, z - 1), P(x + .17 * k, y + .13 * k, z - 4), P(x + .03 * k, y + .14 * k, z - 3)];
  shape(q, DARK, () => { pen([q[0], q[3]], PALE, 1.5); pen([q[1], q[4]], PALE, 1.2); }, 1.3);
}
// ---------- Forja ----------
const F = { x0: -.92, x1: -.02, y0: -.9, y1: .05 }, H = { 2: 28, 3: 34, 4: 44, 5: 56 };
function parede(e, hi, lo, t = .09) {
  const c = COR[e], n = a => Math.max(3, Math.round(a / .2)), st = (a, p, q) => S.steps(n(a), p, q, 0), { x0, x1, y0, y1 } = F, w = x1 - x0, d = y1 - y0;
  shape([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], CLAY, null, 1.2);
  S.course('L', x0, x1, y0 + t, t, st(w, hi, hi), tone(c, .86), paint);
  S.course('R', y0 + t, y1, x0 + t, t, st(d, hi, hi), tone(c, .86), paint);
  S.course('R', y0, y1, x1, t, st(d, lo, hi), c, paint);
  S.course('L', x0, x1, y1, t, st(w, hi, lo), c, paint);
}
// boca da fornalha, igual à pronta
function boca(x, y, fogo) {
  const q = [P(x - .11, y, 1), P(x + .09, y, 1), P(x + .09, y, 6), P(x - .01, y, 9), P(x - .11, y, 6)];
  shape(q, DARK, fogo ? () => { const [a, b] = P(x - .01, y, 3); oval(a, b, 4.6, 3, '#f07a26'); } : null, 1.3);
}
function obraForja(e, stage) {
  const c = COR[e], h = H[e], { x0, x1, y0, y1 } = F, m = e === 2 ? STONE : BASE[e];
  soil(1.04, { c: '#8a6c42', k: .82 });
  if (stage === 0) {
    corda([[x0 - .05, y0 - .05], [x1 + .05, y0 - .05], [x1 + .05, y1 + .05], [x0 - .05, y1 + .05]]);
    corda([[.01, -.41], [.35, -.41], [.35, -.07], [.01, -.07]]);
    pilha(-.7, .35, m); telhas(.3, .4); for (let i = 0; i < 3; i++) K.log(P(.3, .7 + i * .09, 3), P(.85, .7 + i * .09, 3), 2.6); return;
  }
  const hi = stage === 1 ? h * .55 : h, col = e >= 4 ? .76 : .68, hc = { 2: 24, 3: 27, 4: 29, 5: 32 }[e];
  parede(e, hi, stage === 1 ? hi * .65 : hi);
  { const L = K.face('L', x0, x1, y1), mm = L.len / 2; shape([L(mm - 5.5, 0), L(mm + 5.5, 0), L(mm + 5.5, Math.min(19, hi - 2)), L(mm - 5.5, Math.min(19, hi - 2))], DARK, null, 1.3); if (stage === 2) beam([L(mm - 7.5, 20), L(mm + 7.5, 20)], 2.4, PALE); }
  if (stage === 2) {   // armação do telhado (cumeeira corre em y)
    const xm = (x0 + x1) / 2, z = h + 13, n = 4;
    for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; beam([P(x0 - .07, y, h - 1), P(xm, y, z)], 1.6, tone(PALE, .8)); }
    beam([P(xm, y0 - .04, z), P(xm, y1 + .04, z)], 2.4, tone(PALE, 1.1));
    for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; beam([P(x1 + .07, y, h - 1), P(xm, y, z)], 1.8, PALE); }
  }
  // fornalha subindo
  box(.01, .35, -.33, -.15, 0, stage === 1 ? 6 : 10, m, true); boca(.18, -.15, false);
  if (stage === 2) { box(.09, .27, -.33, -.15, 10, 22, m, true); }
  if (stage === 2) for (const y of e >= 4 ? [y0 + .08, -.42, -.02] : [y0 + .08, -.02]) e === 2 ? lathe(col, y, [[0, .045], [hc, .04]], WOOD, null, 1.4) : column(col, y, 0, hc, .058, c);
  else for (const [i, y] of (e >= 4 ? [y0 + .08, -.42, -.02] : [y0 + .08, -.02]).entries()) lathe(col, y, [[0, .06], [7 + 5 * (i % 2), .056]], e === 2 ? WOOD : c, null, 1.4);
  S.scaffold('y', y0 + .06, y1 - .1, x1 + .06, hi * .9, false);
  if (e >= 4) S.crane(-.8, .5, h + (stage === 2 ? 14 : 6), '#b7a78b');
  pilha(-.6, .45, m, stage === 1 ? 3 : 1); telhas(.3, .55);
}
function danoForja(e, lvl) {
  const { x0, x1, y0, y1 } = F, h = H[e], L = K.face('L', x0, x1, y1), R = K.face('R', y0, y1, x1), W = { 2: 13, 3: 14, 4: 14, 5: 15 }[e];
  [[L, .12, 4, h * .5], [L, .88, h * .35, h * .45], [L, .8, 3, 11]].slice(0, lvl === 1 ? 2 : 3).forEach(([M, u, z, len]) => S.crack(M, M.len * u, z, len * (lvl === 1 ? .8 : 1), lvl));
  if (lvl === 2) { S.breach(L, 0, 1, 0, 9, W, e === 2 ? STONE : BASE[e]); rombo(-.42, -.08, h + 9, 1.1); rombo(-.45, -.52, h + 10, .85); beam([P(.5, -.5, 4), P(.9, .02, 3)], 2.6, WOOD); }
  S.crack(K.face('L', .01, .35, -.07), 5, 2, 8, lvl);
  cacos(e, lvl === 1 ? 6 : 14, .82, e === 2 ? STONE : BASE[e], lvl > 1);
}
function ruinaForja(e) {
  const c = COR[e], m = e === 2 ? STONE : BASE[e], { x0, x1, y0, y1 } = F, t = .1, h = H[e];
  soil(1.04, { c: e >= 4 ? '#6f6352' : '#54402e', k: .8, bits: 14 });
  S.course('L', x0, x1 - .1, y0 + t, t, S.steps(5, h * .8, h * .3, 8), tone(c, .9), paint);
  S.course('R', y0 + t, y1 - .15, x0 + t, t, S.steps(5, h * .7, h * .2, 8), tone(c, .9), paint);
  S.heap(-.45, -.4, .45, .9, { wall: c, roof: ROOF, wood: '#5a3c2a' });
  beam([P(-.8, -.1, h * .4), P(-.05, -.7, 4)], 3.2, '#5a3c2a');
  S.course('R', -.3, y1, x1, t, S.steps(3, 11, 5, 4), c, paint);
  S.course('L', x0, x0 + .35, y1, t, S.steps(3, 7, 14, 4), c, paint);
  // fornalha e o toco da chaminé ficam de pé; a bigorna sobrevive
  box(.01, .35, -.41, -.07, 0, 9, m, true); boca(.18, -.07, false);
  walls(.09, .27, -.33, -.15, 9, 22, m, true); shape([P(.09, -.33, 22), P(.18, -.33, 19), P(.27, -.33, 24), P(.27, -.15, 20), P(.18, -.15, 23), P(.09, -.15, 18)], DARK, null, 1.3);
  lathe(.12, .48, [[0, .1], [7, .09]], tone(WOOD, .7), null, 1.5);
  box(.26, .54, .5, .61, 0, 3, '#59606b');   // bigorna caída do cepo
  for (const [a, b] of [[[.5, -.6], [.95, -.2]], [[.55, .2], [.9, .65]]]) K.log(P(...a, 3), P(...b, 3), 2.4);
  if (e >= 3) { const d = column; d(.72, -.62, 0, 9, .058, c); }
  cacos(e, 16, .86, m, false);
}
// ---------- Santuário ----------
const CX = -.06, CY = -.06, R = .7, NC = { 3: 8, 4: 10, 5: 10 }, HC = { 3: 30, 4: 36, 5: 40 }, OL = { 3: 1.15, 4: 1.35, 5: 1.5 };
const colunas = e => Array.from({ length: NC[e] }, (_, i) => (45 + 180 / NC[e] + i * 360 / NC[e]) * RAD).sort((p, q) => (Math.cos(p) + Math.sin(p)) - (Math.cos(q) + Math.sin(q)));
const disco = (r, z0, z1, c) => { lathe(CX, CY, [[z0, r], [z1, r]], c, null, 1.6); lid(CX, CY, r - .012, z1, tone(c, 1.1), 1.2); };
const degraus = e => { disco(R + .18, 0, 4, e === 5 ? MARBLE : LIME); disco(R + .09, 4, 8, e === 3 ? LIME : MARBLE); if (e === 5) disco(R + .04, 8, 12, MARBLE); return e === 5 ? 12 : 8; };
const em = (a, r, z) => P(CX + r * Math.cos(a), CY + r * Math.sin(a), z);
const coluna = (a, z0, z1, c) => column(CX + R * Math.cos(a), CY + R * Math.sin(a), z0, z1, .062, c);
const toco = (a, z0, z1, c) => { const x = CX + R * Math.cos(a), y = CY + R * Math.sin(a); lathe(x, y, [[z0, .066], [z1, .062]], c, null, 1.4); lid(x, y, .056, z1, tone(c, 1.14), 1.1); };
const tambor = (x, y, c) => { lathe(x, y, [[0, .07], [5.5, .068]], c, null, 1.4); lid(x, y, .062, 5.5, tone(c, 1.12), 1.1); };
// parede redonda da cela, em gomos (trás primeiro), com a borda na altura de cada um
function cela(r, z0, alt, c, n = 16) {
  const t = .07, ordem = Array.from({ length: n }, (_, i) => i).sort((i, j) => Math.cos((i + .5) * 2 * Math.PI / n - Math.PI / 4) - Math.cos((j + .5) * 2 * Math.PI / n - Math.PI / 4));
  for (const i of ordem) {
    const a0 = i * 2 * Math.PI / n, a1 = (i + 1) * 2 * Math.PI / n, am = (a0 + a1) / 2 - Math.PI / 4, frente = Math.cos(am) > 0, q = frente ? r : r - t, z = z0 + alt(i);
    shape([em(a0, q, z0), em(a1, q, z0), em(a1, q, z), em(a0, q, z)], tone(c, frente ? .82 + .24 * Math.max(0, Math.sin(am)) : .66), () => { for (let y = z0 + 6; y < z; y += 6) pen([em(a0, q, y), em(a1, q, y)], 'rgba(80,55,32,.4)', .8); }, 0);
    if (frente) pen([em(a0, q, z0), em(a1, q, z0)], OUT, 1.6);
    shape([em(a0, r, z), em(a1, r, z), em(a1, r - t, z), em(a0, r - t, z)], tone(c, 1.14), null, 1.2);
  }
}
const braseiroCaido = (x, y, c) => { box(x - .08, x + .08, y - .08, y + .08, 0, 5, c, true); const [a, b] = P(x + .2, y + .02, 3); oval(a, b, 6, 3.4, '#8f6426', 1.3); oval(a - 1, b, 3.6, 2, '#3a2418'); };
function obraSant(e, stage) {
  const c = COR[e], r = .46, m = BASE[e], cols = colunas(e), k = OL[e];
  soil(1.04, { c: '#8a6c42', k: .82 });
  if (stage === 0) {
    oliveira(.8, -.72, k);   // a oliveira sagrada já está lá
    corda(Array.from({ length: 12 }, (_, i) => [CX + (R + .18) * Math.cos(i * Math.PI / 6), CY + (R + .18) * Math.sin(i * Math.PI / 6)]));
    corda([[-.96, -.96], [.5, -.96], [.5, -.86], [-.86, -.86], [-.86, .5], [-.96, .5]]);
    pilha(-.82, .7, m); pilha(.56, .72, e === 3 ? LIME : MARBLE, 2); return;
  }
  muroSagrado(e, stage === 1 ? 5 : 9); oliveira(.8, -.72, k);
  const F0 = degraus(e), T = F0 + HC[e], h = stage === 1 ? HC[e] * .4 : HC[e];
  const meia = i => stage === 1 ? [6, 11, 16, 9][i % 4] : 0;
  cols.forEach((a, i) => { if (Math.cos(a) + Math.sin(a) < 0) stage === 2 ? coluna(a, F0, T, c) : toco(a, F0, F0 + meia(i), c); });
  if (e > 3) {
    cela(r, F0, i => stage === 1 ? h * [1, .75, .9, .65][i % 4] : h, c);
    const q = (d, z) => em((45 + d) * RAD, r, z), ht = Math.min(h * .7, HC[e] * .68);
    shape([q(-18, F0), q(18, F0), q(18, F0 + ht), q(-18, F0 + ht)], DARK, null, 1.4);
  } else { disco(.22, F0, F0 + (stage === 1 ? 3 : 5), LIME); }
  cols.forEach((a, i) => { if (Math.cos(a) + Math.sin(a) >= 0) stage === 2 ? coluna(a, F0, T, c) : toco(a, F0, F0 + meia(i), c); });
  if (stage === 2) {   // friso assentado e armação do telhado redondo
    lathe(CX, CY, [[T, R + .09], [T + 8, R + .09]], c, null, 1.7); lid(CX, CY, R + .08, T + 8, tone(c, 1.06), 1.2); lid(CX, CY, R - .05, T + 8, '#3a2a20', 1);
    const apex = P(CX, CY, T + 9 + (e === 3 ? 22 : e === 4 ? 27 : 17)), n = 12;
    const aro = Array.from({ length: n }, (_, i) => (i * 360 / n + 10) * RAD).sort((p, q) => (Math.cos(p) + Math.sin(p)) - (Math.cos(q) + Math.sin(q)));
    for (const a of aro) beam([em(a, R + .12, T + 8), apex], 1.8, Math.cos(a) + Math.sin(a) < 0 ? tone(PALE, .8) : PALE);
    pen(Array.from({ length: 25 }, (_, i) => em(i * 15 * RAD, (R + .12) * .55, T + 8 + (e === 3 ? 10 : e === 4 ? 12 : 8))), tone(PALE, .9), 1.6);
  }
  S.scaffold('y', CY - .35, CY + .35, CX + R + .16, (stage === 1 ? F0 + h : T) * .92, false);
  if (e >= 4) S.crane(-.78, .45, T + (stage === 2 ? 22 : 8), '#b7a78b');
  pilha(-.82, .74, m, stage === 1 ? 3 : 1); pilha(.5, .86, e === 3 ? LIME : MARBLE, stage === 1 ? 2 : 1);
}
function danoSant(e, lvl) {
  const c = COR[e], F0 = e === 5 ? 12 : 8, T = F0 + HC[e], r = R + .09;
  const M = Object.assign((s, h) => em(Math.PI / 4 - s / (r * 40), r, h), { side: 'L', len: r * 120 });   // o friso, curvo
  [[-16, T + .5, 7], [13, T + .5, 7], [2, T + .5, 6]].slice(0, lvl === 1 ? 2 : 3).forEach(([s, z, len]) => S.crack(M, s, z, len, lvl));
  S.crack(K.face('L', -.86, .96, -.86), 62, 1, 8, lvl);
  const D = Object.assign((s, h) => em(Math.PI / 4 - s / ((R + .18) * 40), R + .18, h), { side: 'L', len: 60 });
  S.crack(D, -12, .5, 3.6, lvl);
  if (lvl === 2) {
    S.breach(D, 16, 1, 0, 9, 4, e === 5 ? MARBLE : LIME);
    rombo(.1, .34, T + 17, 1.3); rombo(.36, -.06, T + 15, .9);
    tambor(.66, .66, c); tambor(.8, .5, c); beam([P(-.5, .86, 3), P(.1, .96, 3)], 2.6, WOOD);
  }
  cacos(e, lvl === 1 ? 6 : 14, .96, e === 5 ? MARBLE : STONE, lvl > 1);
}
function ruinaSant(e) {
  const c = COR[e], cols = colunas(e);
  soil(1.04, { c: e >= 4 ? '#6f6352' : '#54402e', k: .8, bits: 14 });
  { const w = e === 5 ? '#d9d0bb' : '#b7a78b'; S.course('L', -.86, .5, -.86, .1, S.steps(7, 9, 4, 4), w, paint); S.course('R', -.86, .96, -.86, .1, S.steps(8, 8, 3, 4), w, paint); }
  oliveira(.8, -.72, OL[e]);   // a oliveira sobrevive
  const F0 = degraus(e), alt = i => F0 + [20, 7, 12, 27, 5, 15, 9, 23, 6, 11][(i * 3) % 10];
  cols.forEach((a, i) => { if (Math.cos(a) + Math.sin(a) < 0) toco(a, F0, alt(i), c); });
  if (e > 3) cela(.46, F0, i => Math.max(4, [22, 17, 12, 8, 6, 9, 14, 19][i % 8] - 3 * rnd(i)), c);
  else disco(.22, F0, F0 + 4, LIME);
  S.heap(CX + .08, CY + .1, .3, .8, { wall: c, roof: ROOF, wood: '#5a3c2a' });
  beam([P(-.45, .22, F0 + 16), P(.34, -.3, F0 + 2)], 3.2, '#5a3c2a');
  cols.forEach((a, i) => { if (Math.cos(a) + Math.sin(a) >= 0) toco(a, F0, alt(i), c); });
  tambor(.72, .7, c); tambor(.88, .52, c); tambor(.56, .88, c);
  braseiroCaido(.78, .24, BASE[e]);
  if (e === 3) beam([P(-.72, .72, 3), P(-.28, .94, 3)], 2.6, WOOD);
  cacos(e, 18, 1.0, c, false);
}
const DE = { blacksmith: [obraForja, danoForja, ruinaForja], chapel: [obraSant, danoSant, ruinaSant] };
export const obraOficio = (b, e, etapa) => scene(b, () => DE[b.type][0](e, etapa));
export const danoOficio = (b, e, lvl) => scene(b, () => DE[b.type][1](e, lvl));
export const ruinaOficio = (f, e) => scene(f, () => DE[f.type][2](e));
// pontos do telhado para fogo/fumaça [x, y, altura]
export const telhadosOficio = (type, e) => type === 'blacksmith' ? [[-.47, -.35, H[e] + 8], [-.47, -.75, H[e] + 8]] : [[.15, .35, HC[e] + 28], [.4, -.05, HC[e] + 26]];
