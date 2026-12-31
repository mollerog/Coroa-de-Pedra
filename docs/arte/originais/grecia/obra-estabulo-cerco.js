// Estábulo e Oficina de cerco gregos: obra, dano e ruína (fora do jogo). Mesmo padrão da Casa (obra-casa.js).
import * as K from '/js/render/build-kit.js';
import * as S from '/js/render/site-art.js';
import { ctx } from '/js/render/draw.js';
import { walls, column } from '/amostra/casa.js';
import { muroPatio } from '/amostra/muro.js';
import { estabulo, oficina, roda } from '/amostra/es.js';
const { P, scene, shape, pen, beam, oval, tone, flat, lit, stones, soil, trace, stake, OUT } = K;
const STONE = '#bfb29a', MARBLE = '#eee4cc', ROOF = '#bd7744', THATCH = '#c2a05e', BASE3 = '#d2b684', BASE4 = '#e4d5ae', MUD = '#c89a66', CLAY = '#6f5a3c', PALE = '#c69a62', DARK = '#3a2418', WOOD = '#8a5a30', WALL = '#b7a78b';
const COR = { 3: BASE3, 4: BASE4, 5: MARBLE }, E = K.EDGE_PX;
const lerp = (a, b, t) => a + (b - a) * t;
const V = (x0, x1, y0, y1, h, H, axis) => ({ x0, x1, y0, y1, h, H, axis });
// volumes iguais aos do desenho pronto (es.js); o 1º é o principal (o mais ao fundo)
const DEF = {
  est: { muro: true,
    3: { v: [V(-1.28, -.62, -1.25, .82, 38, 14, 'y')] },
    4: { v: [V(-1.3, -.62, -1.27, -.72, 66, 14, 'x'), V(-1.28, -.62, -.72, .82, 46, 14, 'y')], cols: [-.28, [-.59, .09, .74], 33] },
    5: { v: [V(-1.3, 1.15, -1.32, -.72, 76, 14, 'x'), V(-1.28, -.62, -.72, .82, 46, 14, 'y')], cols: [-.28, [-.65, .09, .74], 33] } },
  cer: {
    3: { v: [V(-1.3, -.05, -1.3, -.2, 42, 17, 'y')] },
    4: { v: [V(-1.3, -.05, -1.3, -.2, 46, 17, 'y')], cols: [.48, [-1.24, -.77, -.28], 30] },
    5: { v: [V(-1.3, -.05, -1.3, -.2, 66, 17, 'y')], cols: [.48, [-1.24, -.77, -.28], 33] } },
};
const rnd = s => { s = Math.sin(s * 12.9898) * 43758.5453; return s - Math.floor(s); };
function pile(kind, x, y, n = 3) {
  if (kind === 'tile') { for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const z = i * 3, a = x + j * .085; shape([P(a, y, z), P(a + .075, y, z), P(a + .075, y + .2, z + 2.6), P(a, y + .2, z + 2.6)], tone(ROOF, j % 2 ? 1.08 : .92), null, 1.2); } return; }
  if (kind === 'straw') { for (let i = 0; i < n; i++) K.log([...P(x, y + i * .08, 2.4)], [...P(x + .36, y + i * .08, 2.4)], 2.6, THATCH); return; }
  const c = kind === 'mud' ? MUD : kind === 'marble' ? MARBLE : kind === 'stone' ? STONE : BASE4;
  const bl = (a, b, z) => { walls(a, a + .15, b, b + .11, z, z + 4.6, c); shape([P(a, b, z + 4.6), P(a + .15, b, z + 4.6), P(a + .15, b + .11, z + 4.6), P(a, b + .11, z + 4.6)], tone(c, 1.14), null, 1.2); };
  bl(x, y, 0); if (n > 1) bl(x + .17, y, 0); if (n > 2) bl(x + .08, y, 4.6);
}
// armação do telhado com a MESMA altura do telhado pronto
function frame(v, h, k) {
  const along = v.axis === 'x', a0 = along ? v.x0 : v.y0, a1 = along ? v.x1 : v.y1, b0 = (along ? v.y0 : v.x0) - .07, b1 = (along ? v.y1 : v.x1) + .07, m = (b0 + b1) / 2, Q = (a, b, z) => along ? P(a, b, z) : P(b, a, z);
  const n = Math.max(3, Math.round((a1 - a0) / .26)), L = Math.max(1, Math.round(n * k)), H = h + v.H;
  for (let i = 0; i <= L; i++) beam([Q(lerp(a0, a1, i / n), b0, h), Q(lerp(a0, a1, i / n), m, H)], 1.6, tone(PALE, .78));
  beam([Q(a0 - .04, m, H), Q(lerp(a0, a1, L / n) + .04, m, H)], 2.4, tone(PALE, 1.1));
  for (let i = 0; i <= L; i++) beam([Q(lerp(a0, a1, i / n), b1, h - 1), Q(lerp(a0, a1, i / n), m, H)], 1.8, PALE);
}
// vãos de porta e janela já abertos (sem folha)
function hole(M, s, z, w, h) {
  shape([M(s - w / 2 - 1.4, z), M(s + w / 2 + 1.4, z), M(s + w / 2 + 1.4, z + h + 1.6), M(s - w / 2 - 1.4, z + h + 1.6)], tone(PALE, lit(M.side)), null, 1.2);
  shape([M(s - w / 2, z), M(s + w / 2, z), M(s + w / 2, z + h), M(s - w / 2, z + h)], '#2c1c14', null, .7);
}
const paint = M => stones(M, 0, M.len, 0, 90, { row: 5, block: 9, all: .55 });
function shell(v, c, g) {
  const t = .09, hi = Math.max(6, v.h * g), lo = g >= 1 ? hi : hi * (.45 + .45 * g);
  const n = a => Math.max(3, Math.round(a / .24)), st = (a, p, q) => S.steps(n(a), p, q, 0), w = v.x1 - v.x0, d = v.y1 - v.y0;
  shape([P(v.x0, v.y0), P(v.x1, v.y0), P(v.x1, v.y1), P(v.x0, v.y1)], CLAY, null, 1.2);
  S.course('L', v.x0, v.x1, v.y0 + t, t, st(w, hi, hi), tone(c, .86), paint);
  S.course('R', v.y0 + t, v.y1, v.x0 + t, t, st(d, hi, hi), tone(c, .86), paint);
  S.course('R', v.y0, v.y1, v.x1, t, st(d, lo, hi), c, paint);
  S.course('L', v.x0, v.x1, v.y1, t, st(w, hi, lo), c, paint);
}
// muro do curral subindo (mesma planta do muroPatio)
function muroObra(g, frente) {
  const A = -1.38, B = 1.38, t = .11, h = Math.max(3, 8 * g);
  if (!frente) { S.course('L', A, B, A + t, t, S.steps(9, h, h), WALL, paint); S.course('R', A + t, B, A + t, t, S.steps(9, h, h), WALL, paint); return; }
  S.course('L', A, -.27, B, t, S.steps(4, h, h), WALL, paint); S.course('R', A, B - t, B, t, S.steps(9, h, h), WALL, paint); S.course('L', .37, B, B, t, S.steps(4, h, h), WALL, paint);
  if (g >= 1) for (const x of [-.42, .37]) { walls(x, x + .15, B - .13, B + .02, 0, 13, WALL); shape([P(x, B - .13, 13), P(x + .15, B - .13, 13), P(x + .15, B + .02, 13), P(x, B + .02, 13)], tone(WALL, 1.1), null, 1.3); }
}
function mark() {
  const a = -1.34, b = 1.34, q = [P(a, a), P(b, a), P(b, b), P(a, b)];
  trace(q); ctx.strokeStyle = 'rgba(58,40,24,.75)'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = 'rgba(40,26,16,.5)'; ctx.lineWidth = 3; ctx.stroke();
  const up = [[a, a], [b, a], [a, b], [b, b]], T = i => { const [x, y] = P(...up[i]); return [x, y - 7]; };
  const rope = (i, j) => { pen([T(i), T(j)], OUT, 1.7); pen([T(i), T(j)], '#e6cf9c', .9); };
  stake(...up[0], 9, 1.7); rope(0, 1); rope(0, 2); stake(...up[1], 9, 1.7); stake(...up[2], 9, 1.7); rope(1, 3); rope(2, 3); stake(...up[3], 9, 1.7);
}
const mat = e => e === 5 ? 'marble' : e === 4 ? 'block' : 'stone';
// etapas: 0 marcação · 1 paredes · 2 telhado
export function obra(t, e, stage) {
  const d = DEF[t][e], c = COR[e], muro = DEF[t].muro;
  scene({ x: 40, y: 40, size: 3 }, () => {
    soil(1.5, { c: '#8a6c42', k: .82 });
    if (stage === 0) { mark(); pile(mat(e), -.5, .7); pile('tile', .4, .72, 2); if (t === 'cer') for (let i = 0; i < 3; i++) K.log(P(.2, .2 + i * .13, 3), P(.8, .2 + i * .13, 3), 3); else pile('straw', .3, .1); return; }
    const g = stage === 1 ? .55 : 1;
    if (muro) muroObra(stage === 1 ? .55 : 1, false);
    d.v.forEach(v => {
      shell(v, c, g);
      if (stage === 2) {
        const L = K.face('L', v.x0, v.x1, v.y1), R = K.face('R', v.y0, v.y1, v.x1);
        if (t === 'cer') { hole(L, L.len / 2, 0, 22, 31); if (e === 5) for (const u of [.2, .5, .8]) hole(L, L.len * u, 47, 6, 11); if (e !== 4) for (const u of [.3, .7]) hole(R, R.len * u, e === 5 ? 50 : 18, 6, 9); }
        else if (v.axis === 'y') { for (let i = 0; i < 3; i++) hole(R, R.len * (i + .5) / 3, 0, 11, 24); hole(L, L.len / 2, 16, 6, 9); }
        else hole(R, R.len / 2, v.h - 19, 7, 11);
        frame(v, v.h, .8);
      }
    });
    const m = d.v[d.v.length - 1], hh = m.h * g * .9;
    S.scaffold('y', m.y0 + .1, m.y1 - .1, m.x1 + .06, hh, false);
    if (d.cols) d.cols[1].forEach((y, i) => stage === 2 ? column(d.cols[0], y, 0, d.cols[2], .055, c) : K.lathe(d.cols[0], y, [[0, .06], [9 + 5 * (i % 2), .056]], c, null, 1.5));
    if (t === 'cer') { S.crane(.95, -.75, (e === 5 ? 82 : e === 4 ? 66 : 54) * (stage === 1 ? .85 : 1), '#b7a78b'); for (let i = 0; i < 3; i++) K.log(P(-1.25, .4 + i * .15, 3), P(-.55, .4 + i * .15, 3), 3); }
    pile(mat(e), .35, .55, stage === 1 ? 3 : 1); pile('tile', .7, .95, stage === 1 ? 3 : 2);
    if (muro) muroObra(stage === 1 ? .55 : 1, true);
  }, 1);
}
// ---------- dano: por cima da construção pronta ----------
// frentes: [lado, a0, a1, at, altura]
const MURO = [['L', -1.38, -.42, 1.38, 8], ['L', .52, 1.38, 1.38, 8], ['R', -1.38, 1.38, 1.38, 8]];
function frentes(t, e) {
  if (t === 'est') return [['L', -1.28, -.62, .82, e === 3 ? 38 : 46], ['R', -1.32, -.72, e === 5 ? 1.15 : -.62, e === 5 ? 76 : 66], ...MURO];
  const h = { 3: 42, 4: 46, 5: 66 }[e];
  return [['L', -1.3, -.05, -.2, h], ['R', -1.3, -.2, -.05, h]];
}
export function dano(t, e, lvl) {
  const f = frentes(t, e), M = i => K.face(f[i][0], f[i][1], f[i][2], f[i][3]);
  // [frente, posição ao longo, altura z, tamanho]
  const CR = t === 'est' ? { 3: [[0, .14, 2, .55], [4, .3, 1, .9], [0, .86, 6, .45]], 4: [[0, .14, 2, .5], [4, .3, 1, .9], [0, .87, 5, .4]], 5: [[1, .86, 8, .4], [0, .14, 2, .5], [1, .12, 44, .25]] }[e]
    : { 3: [[1, .12, 6, .55], [0, .1, 3, .5], [1, .88, 4, .45]], 4: [[0, .1, 3, .5], [0, .9, 6, .4], [0, .16, 30, .25]], 5: [[0, .1, 3, .4], [0, .9, 8, .35], [1, .1, 50, .2]] }[e];
  scene({ x: 40, y: 40, size: 3 }, () => {
    CR.slice(0, lvl === 1 ? 2 : 3).forEach(([i, u, z, k]) => S.crack(M(i), M(i).len * u, z, Math.max(7, f[i][4] * k) * (lvl === 1 ? .8 : 1), lvl));
    if (lvl === 2) {
      const br = (i, end, w, h) => { const m = M(i); S.breach(m, end ? m.len : 0, end ? -1 : 1, 0, w, h, BASE4); };
      if (t === 'est') { br(4, 1, 13, 7); br(3, 0, 11, 7); if (e === 5) br(1, 1, 9, 24); else br(0, 0, 7, 14); } else { br(0, 0, 8, 18); br(0, 1, 7, 12); }
    }
    const n = lvl === 1 ? 6 : 14, wall = e === 5 ? MARBLE : STONE;
    for (let i = 0; i < n; i++) {
      const u = -1.1 + 2.4 * rnd(i * 7 + e), q = i % 2 ? P(u, 1.5 - .1 * rnd(i)) : P(1.5 - .1 * rnd(i), u);
      if (i % 3 === 0) K.rock(q[0], q[1], lvl > 1 ? 3.4 : 2.4, wall); else S.shard(q[0], q[1], lvl > 1 ? 4.4 : 3.2, ROOF);
    }
  }, 1);
}
// pontos do telhado para fogo/fumaça [x, y, altura]
export const telhados = (t, e) => t === 'est' ? { 3: [[-.95, -.5, 48], [-.95, .4, 48]], 4: [[-.96, -1.02, 76], [-.95, .2, 56]], 5: [[.3, -1.02, 86], [-.95, .2, 56]] }[e] : { 3: [[-.67, -.7, 56]], 4: [[-.67, -.7, 60], [.15, -.9, 44]], 5: [[-.67, -.7, 80], [.15, -.9, 46]] }[e];
// ---------- ruína ----------
const drum = (x, y, c) => { K.lathe(x, y, [[0, .068], [5.5, .066]], c, null, 1.4); K.lid(x, y, .062, 5.5, tone(c, 1.12), 1.1); };
export function ruina(t, e) {
  const d = DEF[t][e], c = COR[e], m = { wall: c, roof: ROOF, wood: '#5a3c2a' }, muro = DEF[t].muro, tl = .1;
  const n = a => Math.max(3, Math.round(a / .22));
  scene({ x: 40, y: 40, size: 3 }, () => {
    soil(1.55, { c: e >= 4 ? '#6f6352' : '#54402e', k: .78, bits: 16 });
    if (muro) { S.course('L', -1.38, .3, -1.27, .11, S.steps(8, 9, 3, 3), WALL, paint); S.course('R', -1.27, 1.38, -1.27, .11, S.steps(9, 9, 6, 3), WALL, paint); }
    d.v.forEach((v, i) => {
      const w = v.x1 - v.x0, dp = v.y1 - v.y0, H = v.h * (i ? .5 : .75), alto = dp > w;
      S.course('L', v.x0, v.x0 + w * .8, v.y0 + tl, tl, S.steps(n(w * .8), H, 6, 9), tone(c, .9), paint);
      S.course('R', v.y0 + tl, v.y0 + dp * .8, v.x0 + tl, tl, S.steps(n(dp * .8), H * .85, 5, 8), tone(c, .9), paint);
      S.heap((v.x0 + v.x1) / 2 + .06, (v.y0 + v.y1) / 2 + .08, Math.min(w, dp) * .6, .85, m);
      const a = P(v.x0 + .12, v.y0 + dp * .35, H * .5), q = P(v.x1 + .12, v.y0 + dp * (alto ? .5 : .9), 4); beam([a, q], 3.2, m.wood);
      S.course('R', v.y1 - dp * .25, v.y1, v.x1, tl, S.steps(3, 10, 4, 3), c, paint);
      S.course('L', v.x1 - w * .35, v.x1, v.y1, tl, S.steps(3, 5, 11), c, paint);
    });
    if (d.cols) { const [x, ys] = d.cols; K.lathe(x, ys[0], [[0, .06], [20, .055]], c, null, 1.5); K.lathe(x, ys[1], [[0, .06], [9, .055]], c, null, 1.5); drum(x + .2, ys[2] - .1, c); drum(x + .36, ys[2] + .08, c); drum(x + .14, ys[2] + .2, c); }
    if (muro) {
      // cocho partido, feno espalhado e restos do muro da frente
      walls(.36, .6, -.3, -.1, 0, 6, c); walls(.7, .9, -.2, 0, 0, 4, c);
      for (let i = 0; i < 16; i++) { const [a, b] = P(.1 + .9 * rnd(i * 3), .3 + .7 * rnd(i * 5 + 1)); pen([[a - 4, b], [a + 4, b - 2 + 4 * rnd(i)]], i % 2 ? '#d0ab55' : '#a8862f', 1.8); }
      S.course('L', -1.38, -.8, 1.38, .11, S.steps(3, 8, 3, 3), WALL, paint); S.course('R', .3, 1.38, 1.38, .11, S.steps(5, 3, 8, 3), WALL, paint); S.course('L', .7, 1.38, 1.38, .11, S.steps(3, 5, 8, 2), WALL, paint);
      walls(-.42, -.27, 1.25, 1.4, 0, 9, WALL);
    } else {
      // guindaste caído, rodas soltas da máquina, toras e pedras
      K.log(P(1.25, -1.0, 4), P(.2, .1, 3), 3.4); K.log(P(1.2, -.6, 3), P(.5, -.2, 2), 2.4);
      roda(.7, .7, 8, 'x'); K.log(P(.15, .95, 3), P(.95, .9, 3), 3); roda(.35, 1.1, 6, 'y');
      for (const [x, y] of [[-1.2, .5], [-1.1, .75], [-.8, 1.05]]) K.log(P(x, y, 3), P(x + .5, y + .12, 3), 3);
      for (const [x, y] of [[-.4, .9], [-.2, 1.05], [1.0, .2], [1.15, .42]]) { const [a, b] = P(x, y, 4); oval(a, b, 5, 4.6, WALL, 1.3); }
    }
    for (let i = 0; i < 18; i++) { const u = -1.1 + 2.4 * rnd(i * 5 + e), s = i % 2 ? P(u, 1.3 - .3 * rnd(i)) : P(1.3 - .3 * rnd(i), u); if (i % 4 === 3) K.rock(s[0], s[1], 2.6, c); else S.shard(s[0], s[1], 3.4, ROOF); }
  }, 1);
}
