// Obra, dano e ruína da Torre e da Torre de vigia gregas (só no Debug civilizações).
import * as K from './build-kit.js';
import * as S from './site-art.js';
import { ctx } from './draw.js';
import { walls, door } from './greece-casa.js';
import { verga } from './greece-store.js';
import { caixa, face, octo, octoTopo } from './greece-towers.js';
const { P, scene, shape, pen, beam, oval, tone, flat, lit, stones, soil, lathe, lid, trace, stake, OUT } = K;
const STONE = '#bfb29a', WHITE = '#ebe2cc', B3 = '#d2b684', B4 = '#e4d5ae', MARBLE = '#eee4cc', ROOF = '#bd7744', WOOD = '#8a5a30', PLANK = '#a8743f', DARK = '#2c1c14', PALE = '#c69a62', CLAY = '#6f5a3c';
const rnd = s => { s = Math.sin(s * 12.9898) * 43758.5453; return s - Math.floor(s); };
function caixaR(x0, x1, y0, y1, z0, z1, c) { walls(x0, x1, y0, y1, z0, z1, c); shape([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], tone(c, 1.1), null, 1.2); }
const torre = (() => {
const COR = { 2: WHITE, 3: B3, 4: B4, 5: MARBLE }, W = { 2: .34, 3: .36, 4: .36, 5: .36 }, H = { 2: 34, 3: 46, 4: 53, 5: 59 };
const paint = M => stones(M, 0, M.len, 0, 100, { row: 5.2, block: 9, all: .55 });
const m2 = v => Math.max(3, Math.round(v / .2));
function pilha(x, y, c, n = 3) { const bl = (a, z) => caixaR(a, a + .15, y, y + .11, z, z + 4.6, c); bl(x, 0); if (n > 1) bl(x + .17, 0); if (n > 2) bl(x + .08, 4.6); }
const telhas = (x, y) => { for (let j = 0; j < 4; j++) { const a = x + j * .085; shape([P(a, y, 0), P(a + .075, y, 0), P(a + .075, y + .18, 2.6), P(a, y + .18, 2.6)], tone(ROOF, j % 2 ? 1.08 : .92), null, 1.2); } };
function marca(w) {
  const a = -w - .08, b = w + .08, q = [[a, a], [b, a], [b, b], [a, b]];
  trace(q.map(p => P(...p))); ctx.strokeStyle = 'rgba(58,40,24,.75)'; ctx.lineWidth = 5; ctx.stroke();
  const T = i => { const [x, y] = P(...q[i]); return [x, y - 7]; };
  for (const i of [0, 1, 3]) stake(...q[i], 9, 1.7);
  for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { pen([T(i), T(j)], OUT, 1.7); pen([T(i), T(j)], '#e6cf9c', .9); }
  stake(...q[2], 9, 1.7);
}
function obra(b, e, stage) {
  const c = COR[e], w = W[e], h = H[e];
  scene(b, () => {
    soil(.72, { c: '#8a6c42', k: .82 });
    if (stage === 0) { marca(w); pilha(-.5, .42, e === 2 ? STONE : c, 3); telhas(.12, .48); return; }
    const hi = stage === 1 ? h * .55 : h, base = e === 2 ? 13 : 0, t = .09, n = m2(2 * w);
    const lados = (z, col) => { const k = (a, q) => S.steps(n, a, q); return [k(z, z), col]; };
    shape([P(-w, -w), P(w, -w), P(w, w), P(-w, w)], CLAY, null, 1.2);
    S.course('L', -w, w, -w + t, t, S.steps(n, hi, hi), tone(c, .86), paint);
    S.course('R', -w + t, w, -w + t, t, S.steps(n, hi, hi), tone(c, .86), paint);
    S.course('R', -w, w, w, t, S.steps(n, stage === 1 ? hi * .7 : hi, hi), c, paint);
    S.course('L', -w, w, w, t, S.steps(n, hi, stage === 1 ? hi * .7 : hi), c, paint);
    if (base) walls(-w, w, -w, w, 0, Math.min(base, hi * .7), STONE, true);
    { const M = face('L', w), m = M.len / 2; shape([M(m - 4.6, 0), M(m + 4.6, 0), M(m + 4.6, 16), M(m - 4.6, 16)], DARK, null, 1.3); if (stage === 2) verga(M, m, 16, 15, PALE); }
    if (stage === 2) {   // armação do telhado / piso de cima
      const z = h, r = w + .06, tip = P(0, 0, z + 15);
      for (const [x, y] of [[-r, -r], [r, -r], [-r, r]]) beam([P(x, y, z), tip], 1.7, tone(PALE, .8));
      for (const [a, z2] of [[[-r, r], z], [[r, -r], z]]) beam([P(...a, z2), P(r, r, z2)], 2.2, PALE);
      beam([P(r, r, z), tip], 2, PALE);
    }
    S.scaffold('y', -w + .02, w - .02, w + .05, hi * .9, false);
    if (e >= 4) S.crane(-.46, -.1, h + (stage === 2 ? 20 : 8), '#b7a78b');
    pilha(-.3, .46, e === 2 ? STONE : c, stage === 1 ? 3 : 1); telhas(.18, .5);
  });
}
// por cima da torre pronta
function dano(b, e, lvl) {
  const w = { 2: .34, 3: .368, 4: .362, 5: .362 }[e];
  scene(b, () => {
    const L = face('L', w), R = face('R', w);
    const cr = [[L, .16, 3, 15], [R, .8, e === 2 ? 14 : 26, 14], [L, .82, e === 2 ? 20 : 34, 11]];
    cr.slice(0, lvl === 1 ? 2 : 3).forEach(([M, u, z, len]) => S.crack(M, M.len * u, z, len * (lvl === 1 ? .9 : 1.25), lvl));
    if (lvl === 2) { const q = face('R', w + .005); S.breach(q, 0, 1, e >= 4 ? 6 : 0, 9, 17, e === 2 ? STONE : COR[e]); }
    const n = lvl === 1 ? 4 : 11;
    for (let i = 0; i < n; i++) { const u = -.45 + .95 * rnd(i * 7 + e), p = i % 2 ? P(u, .56 - .08 * rnd(i)) : P(.56 - .08 * rnd(i), u); if (i % 3 === 0) K.rock(p[0], p[1], lvl > 1 ? 3 : 2.2, e === 2 ? STONE : COR[e]); else S.shard(p[0], p[1], lvl > 1 ? 3.8 : 2.8, ROOF); }
  });
}
const fogo = e => ({ 2: 58, 3: 68, 4: 76, 5: 92 })[e];
function ruina(b, e) {
  const c = COR[e], w = W[e], h = H[e], t = .09, n = m2(2 * w);
  scene(b, () => {
    soil(.8, { c: e >= 4 ? '#6f6352' : '#54402e', k: .8, bits: 12 });
    if (e >= 4) caixa(w + .06, 0, e === 5 ? 6 : 4, tone(c, .92));
    S.course('L', -w, w, -w + t, t, S.steps(n, h * .7, h * .3, 8), tone(c, .86), paint);
    S.course('R', -w + t, w, -w + t, t, S.steps(n, h * .7, h * .25, 8), tone(c, .86), paint);
    S.heap(.02, .06, .46, .85, { wall: c, roof: ROOF, wood: '#5a3c2a' });
    beam([P(-.25, -.1, h * .42), P(.3, .2, 5)], 3.2, '#5a3c2a');
    S.course('R', .02, w, w, t, S.steps(3, 12, 5, 5), c, paint);
    S.course('L', -w, -.08, w, t, S.steps(3, 7, 13, 5), e === 2 ? STONE : c, paint);
    for (let i = 0; i < 12; i++) { const u = -.5 + 1.05 * rnd(i * 5 + e), p = i % 2 ? P(u, .62 - .14 * rnd(i)) : P(.62 - .14 * rnd(i), u); if (i % 3 === 2) K.rock(p[0], p[1], 2.6, c); else S.shard(p[0], p[1], 3, ROOF); }
  });
}
return { obra, dano, ruina, fogo };
})();
const vigia = (() => {
const COR = { 2: STONE, 3: B3, 4: B4, 5: MARBLE }, R = { 2: .3, 3: .26, 4: .26, 5: .3 }, H = { 2: 21, 3: 64, 4: 66, 5: 70 };
// parede redonda vista de frente: s em px ao longo do arco, a partir do meio
const curva = r => Object.assign((s, h) => { const a = Math.PI / 4 - s / (r * 40); return P(Math.cos(a) * r, Math.sin(a) * r, h); }, { side: 'L', len: r * 120 });
const bloco = (x, y, z, c) => { K.face('L', x, x + .14, y + .1); for (const [side, a0, a1, at] of [['L', x, x + .14, y + .1], ['R', y, y + .1, x + .14]]) { const M = K.face(side, a0, a1, at); shape([M(0, z), M(M.len, z), M(M.len, z + 4.6), M(0, z + 4.6)], tone(c, lit(side)), null, 1.2); } shape([P(x, y, z + 4.6), P(x + .14, y, z + 4.6), P(x + .14, y + .1, z + 4.6), P(x, y + .1, z + 4.6)], tone(c, 1.14), null, 1.2); };
const pilha = (x, y, c, n = 3) => { bloco(x, y, 0, c); if (n > 1) bloco(x + .16, y, 0, c); if (n > 2) bloco(x + .08, y, 4.6, c); };
const telhas = (x, y) => { for (let j = 0; j < 4; j++) { const a = x + j * .085; shape([P(a, y, 0), P(a + .075, y, 0), P(a + .075, y + .18, 2.6), P(a, y + .18, 2.6)], tone(ROOF, j % 2 ? 1.08 : .92), null, 1.2); } };
// anel de pedra oco: trás por dentro, depois a frente, com o topo dentado
function oco(r, h, c, alt, t = .07, n = 20, a0 = -3 * Math.PI / 4) {
  const pt = (i, q, z) => { const a = a0 + i * 2 * Math.PI / n; return P(Math.cos(a) * q, Math.sin(a) * q, z); };
  const ordem = Array.from({ length: n }, (_, i) => i).sort((i, j) => { const d = k => Math.cos(a0 + (k + .5) * 2 * Math.PI / n - Math.PI / 4); return d(i) - d(j); });
  lid(0, 0, r - .02, 0, '#5a4330', 0);
  for (const i of ordem) {
    const z = Math.max(3, h * alt(i)), a = a0 + (i + .5) * 2 * Math.PI / n, frente = Math.cos(a - Math.PI / 4), q = frente > 0 ? r : r - t;
    const luz = frente > 0 ? .78 + .28 * Math.max(0, Math.sin(a - Math.PI / 4)) * 1 : .66;
    shape([pt(i, q, 0), pt(i + 1, q, 0), pt(i + 1, q, z), pt(i, q, z)], tone(c, luz), () => { for (let y = 5.4, k = 0; y < z; y += 5.4, k++) { pen([pt(i, q, y), pt(i + 1, q, y)], 'rgba(80,55,32,.4)', .8); if ((i + k) % 2) pen([pt(i + .5, q, y - 5.4), pt(i + .5, q, y)], 'rgba(80,55,32,.4)', .8); } }, 0);
    if (frente > 0) pen([pt(i, q, 0), pt(i + 1, q, 0)], OUT, 1.6);
    if (n <= 8 || Math.abs(Math.cos(a - Math.PI / 4)) < 2 * Math.PI / n) pen([pt(i + (Math.sin(a - Math.PI / 4) > 0 ? 0 : 1), q, 0), pt(i + (Math.sin(a - Math.PI / 4) > 0 ? 0 : 1), q, z)], OUT, 1.6);
    shape([pt(i, r, z), pt(i + 1, r, z), pt(i + 1, r - t, z), pt(i, r - t, z)], tone(c, 1.14), null, 1.2);
  }
}
function marca(r) {
  const q = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return [Math.cos(a) * (r + .1), Math.sin(a) * (r + .1)]; });
  trace(q.map(p => P(...p))); ctx.strokeStyle = 'rgba(58,40,24,.75)'; ctx.lineWidth = 5; ctx.stroke();
  const t = i => { const [x, y] = P(...q[i % 8]); return [x, y - 7]; };
  stake(...q[5], 9, 1.7);
  for (let i = 0; i < 8; i++) { pen([t(i), t(i + 1)], OUT, 1.7); pen([t(i), t(i + 1)], '#e6cf9c', .9); }
  for (const i of [7, 3, 1]) stake(...q[i], 9, 1.7);
}
function obra(b, e, stage) {
  const c = COR[e], r = R[e], h = H[e];
  scene(b, () => {
    soil(.66, { c: '#8a6c42', k: .82 });
    if (stage === 0) { marca(r); pilha(-.52, .42, c); if (e === 2) for (let i = 0; i < 3; i++) K.log(P(.05, .46 + i * .08, 3), P(.55, .46 + i * .08, 3), 2.4); else telhas(.1, .5); return; }
    if (e === 2) {
      const legs = [[-.19, -.19], [-.19, .19], [.19, -.19], [.19, .19]], up = ([x, y]) => [x * .72, y * .72];
      oco(r, stage === 1 ? 12 : 21, c, i => stage === 1 ? [1, .75, .9, .6][i % 4] : 1);
      if (stage === 1) for (let i = 0; i < 4; i++) K.log(P(.3, .25 + i * .07, 3 + (i % 2) * 3), P(.8, .25 + i * .07, 3 + (i % 2) * 3), 2.2);
      else {
        for (const l of legs) beam([P(...l, 21), P(...up(l), 66)], 3, WOOD);
        beam([P(...legs[1], 26), P(...up(legs[3]), 62)], 2, tone(WOOD, .85)); beam([P(...legs[2], 26), P(...up(legs[3]), 62)], 2, tone(WOOD, .85));
        for (let i = 0; i < 4; i++) { const x = -.22 + i * .12; shape([P(x, -.22, 66), P(x + .09, -.22, 66), P(x + .09, .22, 66), P(x, .22, 66)], tone(PLANK, 1.05), null, 1.2); }
        const tip = P(0, 0, 100); for (const [x, y] of [[-.19, -.19], [.19, -.19], [-.19, .19], [.19, .19]]) { beam([P(x, y, 66), P(x, y, 86)], 2.2, PALE); beam([P(x, y, 86), tip], 1.7, PALE); }
      }
      S.scaffold('y', -r, r - .04, r + .08, stage === 1 ? 14 : 52, false);
    } else {
      const hi = stage === 1 ? h * .5 : h;
      if (e === 5) { octo(.43, 0, 6, MARBLE); octoTopo(.43, 6, tone(MARBLE, 1.08)); }
      if (e === 5) oco(r, hi, c, i => stage === 1 ? [1, .8, .92, .7][i % 4] : 1, .08, 8, Math.PI / 8);
      else oco(r, hi, c, i => stage === 1 ? [1, .86, .94, .74, .9][i % 5] : 1);
      { const M = curva(r); shape([M(-12, 0), M(-4, 0), M(-4, 16), M(-12, 16)], DARK, null, 1.3); beam([M(-13.5, 17), M(-2.5, 17)], 2.4, PALE); }
      if (stage === 2) {
        if (e === 3) { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; beam([P(Math.cos(a) * .2, Math.sin(a) * .2, h), P(Math.cos(a) * .36, Math.sin(a) * .36, h + 3)], 2.6, PALE); } }
        else { lid(0, 0, .33, h + 4, tone(c, 1.08), 1.4); lid(0, 0, .2, h + 4, '#3a2a20', 1); }
        const n = e === 3 ? 6 : 8, ps = Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n + .4; return [Math.cos(a) * .27, Math.sin(a) * .27]; }).sort((p, q) => p[0] + p[1] - q[0] - q[1]);
        ps.forEach((p, i) => { const full = e === 3 || i % 2 === 0, top = h + (full ? 25 : 12); if (e === 3) beam([P(...p, h + 3), P(...p, top)], 2.4, WOOD); else lathe(...p, [[h + 4, .05], [top, .044]], c, null, 1.3); });
        const tip = P(0, 0, h + 38); if (e === 3) { ps.forEach((p, i) => beam([P(...p, h + 25), tip], 1.7, PALE)); const anel = Array.from({ length: 25 }, (_, i) => P(Math.cos(i * Math.PI / 12) * .27, Math.sin(i * Math.PI / 12) * .27, h + 25)); pen(anel, OUT, 3.4); pen(anel, PALE, 2); }
      }
      S.scaffold('y', -r - .02, r - .04, r + .07, hi * .92, false);
      if (e >= 4) S.crane(-.46, -.12, hi + 30, '#b7a78b');
    }
    pilha(-.34, .46, c, stage === 1 ? 3 : 1); telhas(.16, .52);
  });
}
function cacos(e, lvl, n) { for (let i = 0; i < n; i++) { const u = -.45 + .95 * rnd(i * 7 + e), p = i % 2 ? P(u, .54 - .08 * rnd(i)) : P(.54 - .08 * rnd(i), u); if (i % 3 === 0) K.rock(p[0], p[1], lvl > 1 ? 3 : 2.2, COR[e]); else S.shard(p[0], p[1], lvl > 1 ? 3.8 : 2.8, ROOF); } }
function dano(b, e, lvl) {
  const r = R[e] * (e === 2 ? 1 : .98), top = { 2: 0, 3: 64, 4: 66, 5: 70 }[e];
  scene(b, () => {
    const M = curva(r);
    const cr = e === 2 ? [[-9, 3, 13], [8, 6, 12], [1, 2, 9]] : [[-10, 24, 16], [7, 14, 17], [2, top - 22, 15]];
    cr.slice(0, lvl === 1 ? 2 : 3).forEach(([s, z, len]) => S.crack(M, s, z, len * (lvl === 1 ? 1 : 1.25), lvl));
    if (lvl === 2) {
      S.breach(M, 8, -1, e === 5 ? 6 : 0, 9, e === 2 ? 13 : 18, COR[e]);
      // telhado arrombado e uma ripa solta
      const z = { 2: 90, 3: 93, 4: 101, 5: 107 }[e], a = P(.02, .2, z), q = P(.22, .04, z + 4), c = P(.06, .08, z + 9);
      shape([a, [a[0] + 3, a[1] + 3], q, [c[0] + 2, c[1] + 2], c], DARK, () => pen([a, c], PALE, 1.4), 1.2);
      beam([P(-.1, .42, z - 16), P(.12, .2, z + 1)], 2, WOOD);
    }
    cacos(e, lvl, lvl === 1 ? 4 : 11);
  });
}
const fogo = e => ({ 2: 92, 3: 95, 4: 103, 5: 110 })[e];
function ruina(b, e) {
  const c = COR[e], r = R[e] + .02, h = { 2: 21, 3: 44, 4: 48, 5: 50 }[e];
  scene(b, () => {
    soil(.78, { c: e >= 4 ? '#6f6352' : '#54402e', k: .8, bits: 12 });
    if (e === 4) lathe(0, 0, [[0, .32], [6, .31]], tone(c, .92), null, 1.5);
    if (e === 5) { octo(.43, 0, 6, tone(c, .92)); octoTopo(.43, 6, c); }
    oco(r, h, c, i => { const d = (i + 14) % 20 / 20; return Math.max(.3, (d < .5 ? 1 - d : .5 + (d - .5)) - rnd(i + e) * .16); }, .07, e === 5 ? 8 : 20, e === 5 ? Math.PI / 8 : -3 * Math.PI / 4);
    S.heap(.1, .3, .24, .7, { wall: c, roof: ROOF, wood: '#5a3c2a' });
    if (e === 2) for (const [a, z] of [[[-.45, .3], [.3, .55]], [[.2, -.2], [.55, .3]], [[-.1, .05], [.4, .16]]]) beam([P(...a, 3), P(...z, 4)], 3, tone(WOOD, .8));
    else { beam([P(-.2, -.06, h * .7), P(.42, .36, 4)], 3, '#5a3c2a'); }
    if (e >= 4) for (const [x, y] of [[.44, .2], [.3, .48], [-.06, .54]]) { lathe(x, y, [[0, .055], [6, .052]], c, null, 1.3); lid(x, y, .05, 6, tone(c, 1.12), 1.1); }
    for (let i = 0; i < 14; i++) { const u = -.5 + 1.05 * rnd(i * 5 + e), p = i % 2 ? P(u, .62 - .14 * rnd(i)) : P(.62 - .14 * rnd(i), u); if (i % 3 === 2) K.rock(p[0], p[1], 2.6, c); else S.shard(p[0], p[1], 3, i % 4 ? ROOF : WOOD); }
  });
}
return { obra, dano, ruina, fogo };
})();
const DE = { tower: torre, watch: vigia };
export const obraTorre = (b, e, etapa) => DE[b.type].obra(b, e, etapa);
export const danoTorre = (b, e, lvl) => DE[b.type].dano(b, e, lvl);
export const ruinaTorre = (f, e) => DE[f.type].ruina(f, e);
export const altoTorre = (type, e) => DE[type].fogo(e);
