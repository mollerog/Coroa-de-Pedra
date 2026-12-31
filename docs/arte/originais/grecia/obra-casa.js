// Casa grega: obra, dano e ruína (teste, fora do jogo). Peças da obra/ruína do jogo (site-art.js) com os volumes da Casa aprovada (casa.js).
import * as K from '/js/render/build-kit.js';
import * as S from '/js/render/site-art.js';
import { ctx } from '/js/render/draw.js';
import { walls, roof, column } from '/amostra/casa.js';
const { P, scene, shape, pen, beam, oval, tone, flat, lit, stones, soil, trace, stake, OUT } = K;
const WHITE = '#ebe2cc', OCHRE = '#ddc59a', STONE = '#bfb29a', MARBLE = '#eee4cc', ROOF = '#bd7744', THATCH = '#c2a05e', BASE3 = '#d2b684', BASE4 = '#e4d5ae', MUD = '#c89a66', CLAY = '#6f5a3c', PALE = '#c69a62', DARK = '#3a2418', WOOD = '#8a5a30';
const lerp = (a, b, t) => a + (b - a) * t, clamp = v => Math.max(0, Math.min(1, v));

// Volumes de cada era: [x0, x1, y0, y1, altura, base de pedra (altura, cor), parede, subida do telhado, eixo da cumeeira]
const V = (x0, x1, y0, y1, h, sh, sc, c, H, axis) => ({ x0, x1, y0, y1, h, sh, sc, c, H, axis });
const CASA = {
  1: { v: [V(-.66, .5, -.66, .08, 20, 6, STONE, OCHRE, 17, 'x')], thatch: true },
  2: { v: [V(-.78, .78, -.8, -.14, 23, 7, STONE, WHITE, 12, 'x')], court: [-.78, .78, -.14, .76, 9, STONE, -.2, .24] },
  3: { v: [V(-.9, .9, -.9, -.36, 29, 6, BASE3, WHITE, 11, 'x'), V(-.9, -.34, -.36, .82, 16, 6, BASE3, WHITE, 10, 'y')], court: [-.34, .9, -.36, .82, 11, BASE3, .3, .6] },
  4: { v: [V(-.9, .3, -.9, -.36, 34, 6, BASE4, WHITE, 11, 'x'), V(.3, .9, -.9, -.3, 56, 6, BASE4, BASE4, 15, 'q'), V(-.9, -.34, -.36, .82, 16, 6, BASE4, WHITE, 10, 'y')], court: [-.34, .9, -.3, .82, 11, BASE4, .3, .6] },
  5: { v: [V(-1, 1, -1, -.42, 57, 0, MARBLE, MARBLE, 13, 'x'), V(-1, -.6, -.42, 1, 14, 0, MARBLE, MARBLE, 9, 'y')], court: [-.6, 1, -.42, 1, 7, MARBLE, 0, .42], cols: [-.46, .13, .86] },
};
const rnd = s => { s = Math.sin(s * 12.9898) * 43758.5453; return s - Math.floor(s); };
// textura da parede: pedra na base, adobe (ou pedra) em cima
const paintWall = v => M => {
  if (v.c === MARBLE || v.c === BASE4) return stones(M, 0, M.len, 0, 80, { row: 5, block: 9, all: .55 });
  if (v.sh) { shape([M(0, 0), M(M.len, 0), M(M.len, v.sh), M(0, v.sh)], tone(v.sc, lit(M.side)), () => stones(M, 0, M.len, 0, v.sh, { row: 4.6, block: 9, all: .55 }), 1.4); }
  for (let z = v.sh + 4, k = 0; z < 80; z += 4, k++) { pen([M(0, z), M(M.len, z)], 'rgba(95,55,28,.38)', .8); for (let s = k % 2 ? 4 : 9; s < M.len; s += 10) pen([M(s, z - 4), M(s, z)], 'rgba(95,55,28,.32)', .7); }
};
// parede subindo em degraus: fundo por dentro, depois a frente
function shell(v, g, wild = 0) {
  const t = .09, c = v.c === WHITE || v.c === OCHRE ? MUD : v.c, hi = Math.max(v.sh || 4, v.h * g), lo = g >= 1 ? hi : Math.max(v.sh || 3, hi * (.45 + .45 * g));
  const n = a => Math.max(3, Math.round(a / .24)), st = (a, p, q) => S.steps(n(a), p, q, wild), p = paintWall(v), w = v.x1 - v.x0, d = v.y1 - v.y0;
  shape([P(v.x0, v.y0), P(v.x1, v.y0), P(v.x1, v.y1), P(v.x0, v.y1)], CLAY, null, 1.2);
  S.course('L', v.x0, v.x1, v.y0 + t, t, st(w, hi, hi), tone(c, .86), p);
  S.course('R', v.y0 + t, v.y1, v.x0 + t, t, st(d, hi, hi), tone(c, .86), p);
  S.course('R', v.y0, v.y1, v.x1, t, st(d, lo, hi), c, p);
  S.course('L', v.x0, v.x1, v.y1, t, st(w, hi, lo), c, p);
}
function courtWalls(e, g) {
  const c = CASA[e].court; if (!c) return;
  const [x0, x1, y0, y1, h, col, g0, g1] = c, H = Math.max(3, h * g), t = .11, p = M => stones(M, 0, M.len, 0, 20, { row: 4.6, block: 9, all: .55 });
  if (e === 2) S.course('R', y0, y1 - t, x0 + t, t, S.steps(4, H, H), col, p);
  S.course('L', x0, g0, y1, t, S.steps(3, H, H), col, p);
  S.course('R', y0, y1, x1, t, S.steps(5, H, H), col, p);
  S.course('L', g1, x1, y1, t, S.steps(3, H, H), col, p);
}
function pile(kind, x, y, n = 3) {
  if (kind === 'tile') { for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const z = i * 3, a = x + j * .085; shape([P(a, y, z), P(a + .075, y, z), P(a + .075, y + .2, z + 2.6), P(a, y + .2, z + 2.6)], tone(ROOF, j % 2 ? 1.08 : .92), null, 1.2); } return; }
  if (kind === 'straw') { for (let i = 0; i < n; i++) K.log([...P(x, y + i * .08, 2.4)], [...P(x + .36, y + i * .08, 2.4)], 2.6, THATCH); return; }
  const c = kind === 'mud' ? MUD : kind === 'marble' ? MARBLE : kind === 'stone' ? STONE : BASE4;
  const bl = (a, b, z) => { walls(a, a + .15, b, b + .11, z, z + 4.6, c); shape([P(a, b, z + 4.6), P(a + .15, b, z + 4.6), P(a + .15, b + .11, z + 4.6), P(a, b + .11, z + 4.6)], tone(c, 1.14), null, 1.2); };
  bl(x, y, 0); if (n > 1) bl(x + .17, y, 0); if (n > 2) bl(x + .08, y, 4.6);
}
const MATS = { 1: ['mud', 'straw'], 2: ['mud', 'tile'], 3: ['stone', 'tile'], 4: ['block', 'tile'], 5: ['marble', 'tile'] };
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
const E = K.EDGE_PX;
const HOLES = {
  1: () => { const L = K.face('L', -.66, .5, .08), R = K.face('R', -.66, .08, .5); hole(L, L.len / 2, 0, 11, 16); hole(R, R.len / 2, 9, 6, 6); },
  2: () => { const L = K.face('L', -.78, .78, -.14), R = K.face('R', -.8, -.14, .78); hole(L, L.len / 2, 0, 11, 18); for (const t of [.2, .8]) hole(L, L.len * t, 11, 6, 6); hole(R, R.len / 2, 11, 6, 6); },
  3: () => { const L = K.face('L', -.9, .9, -.36), R = K.face('R', -.9, -.36, .9); for (const t of [.5, .76]) hole(L, L.len * t, 16, 6, 6); hole(R, R.len / 2, 16, 6, 6); },
  4: () => { const L = K.face('L', -.9, .3, -.36); for (const x of [-.2, .06]) { hole(L, (x + .9) * E, 23, 6, 6.5); hole(L, (x + .9) * E, 9, 6, 6); } const T = K.face('L', .3, .9, -.3), R = K.face('R', -.9, -.3, .9); hole(T, T.len / 2, 42, 6, 8); hole(T, T.len / 2, 25, 5, 6); hole(R, R.len / 2, 42, 6, 8); },
  5: () => { const L = K.face('L', -1, 1, -.42), R = K.face('R', -1, -.42, 1); hole(L, 1.19 * E, 0, 14, 24); for (const x of [-.66, -.24, .18, .6]) hole(L, (x + 1) * E, 44, 6, 8); hole(R, R.len / 2, 44, 6, 8); },
};
function wingHoles(e) { if (e < 3) return; const x1 = e === 5 ? -.6 : -.34, x0 = e === 5 ? -1 : -.9, y0 = e === 5 ? -.42 : -.36, y1 = e === 5 ? 1 : .82; const L = K.face('L', x0, x1, y1), R = K.face('R', y0, y1, x1); hole(L, L.len / 2, 6, 6, 6); hole(R, R.len / 2, 0, 9, (e === 5 ? 14 : 16) - 3); }
function mark(e) {
  const [a0, b0, a1, b1] = e >= 3 ? [-.9, -.9, .9, .82] : e === 2 ? [-.78, -.8, .78, .76] : [-.66, -.66, .5, .08];
  const q = [P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)];
  trace(q); ctx.strokeStyle = 'rgba(58,40,24,.75)'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = 'rgba(40,26,16,.5)'; ctx.lineWidth = 3; ctx.stroke();
  const up = [[a0, b0], [a1, b0], [a0, b1], [a1, b1]], T = i => { const [x, y] = P(...up[i]); return [x, y - 7]; };
  const rope = (i, j) => { pen([T(i), T(j)], OUT, 1.7); pen([T(i), T(j)], '#e6cf9c', .9); };
  stake(...up[0], 9, 1.7); rope(0, 1); rope(0, 2); stake(...up[1], 9, 1.7); stake(...up[2], 9, 1.7); rope(1, 3); rope(2, 3); stake(...up[3], 9, 1.7);
}
// etapas: 0 marcação · 1 paredes · 2 telhado
export function obraCasa(b, e, stage) {
  const d = CASA[e], [a, z] = MATS[e];
  scene(b, () => {
    soil(e >= 3 ? 1.08 : 1.04, { c: '#8a6c42', k: .82 });
    if (stage === 0) { mark(e); pile(a, -.2, e >= 3 ? .92 : .84); pile(z, .34, e >= 3 ? .9 : .82, 2); return; }
    const g = stage === 1 ? .55 : 1;
    const [main, ...rest] = d.v, tower = d.v.find(v => v.axis === 'q'), wing = d.v.find(v => v.axis === 'y');
    for (const v of [main, tower, wing].filter(Boolean)) {
      shell(v, g);
      if (v === main && stage === 2) { HOLES[e](); }
      if (v === wing && stage === 2) wingHoles(e);
      if (stage === 2) {
        if (v.axis === 'q') { const m = [(v.x0 + v.x1) / 2, (v.y0 + v.y1) / 2]; for (const [x, y] of [[v.x0, v.y0], [v.x1, v.y0], [v.x0, v.y1], [v.x1, v.y1]]) beam([P(x, y, v.h), P(...m, v.h + v.H)], 1.8, PALE); }
        else frame(v, v.h, .8);
      }
    }
    if (d.cols) d.cols.forEach((px, i) => { if (stage === 2) column(px, -.12, 0, 30, .062); else K.lathe(px, -.12, [[0, .065], [8 + 5 * (i % 2), .062]], MARBLE, null, 1.5); });
    // andaime na parede da direita e na da frente do volume principal
    const hh = main.h * g * .9;
    S.scaffold('y', main.y0 + .08, main.y1 - .08, main.x1 + .06, tower && stage === 2 ? 0 : hh, false);
    if (tower) S.scaffold('y', tower.y0 + .06, tower.y1 - .06, tower.x1 + .06, tower.h * g * .86, true);
    if (e < 3) S.scaffold('x', main.x0 + .1, lerp(main.x0, main.x1, .42), main.y1 + .06, hh, true);
    courtWalls(e, stage === 1 ? .55 : 1);
    pile(a, .16, e >= 3 ? .9 : .62, stage === 1 ? 3 : 1); pile(z, e === 1 ? .56 : .54, e >= 3 ? .88 : .4, stage === 1 ? 3 : 2);
  }, 1);
}

// ---------- dano: por cima da Casa pronta ----------
// frentes: [lado, a0, a1, at, altura, base de pedra?]
const FRONT = {
  1: [['L', -.66, .5, .08, 20], ['R', -.66, .08, .5, 20]],
  2: [['R', -.8, -.14, .78, 23], ['L', -.78, -.2, .76, 9], ['L', .24, .78, .76, 9], ['R', -.14, .76, .78, 9]],
  3: [['L', -.9, -.34, .82, 16], ['R', -.9, -.36, .9, 29], ['L', .6, .9, .82, 11], ['R', -.36, .82, .9, 11]],
  4: [['L', -.9, -.34, .82, 16], ['R', -.9, -.3, .9, 56], ['L', .6, .9, .82, 11], ['R', -.3, .82, .9, 11]],
  5: [['L', -1, -.6, 1, 14], ['R', -1, -.42, 1, 57], ['L', .42, 1, 1, 7], ['R', -.42, 1, 1, 7]],
};
const CRACK = { 1: [[0, .14, 2, .6], [1, .82, 3, .55]], 2: [[0, .86, 4, .5], [3, .6, 1, .7]], 3: [[0, .18, 2, .55], [1, .2, 6, .5], [3, .5, 1, .7]], 4: [[1, .16, 8, .4], [0, .18, 2, .55], [1, .87, 3, .2]], 5: [[1, .14, 6, .28], [0, .22, 2, .6], [1, .88, 4, .2]] };
const BREACH = { 1: [[0, 1], [1, 0]], 2: [[2, 1], [3, 0]], 3: [[0, 1], [2, 1]], 4: [[0, 1], [2, 1]], 5: [[2, 1], [0, 1]] };
export function danoCasa(b, e, lvl) {
  scene(b, () => {
    const f = FRONT[e], M = i => K.face(f[i][0], f[i][1], f[i][2], f[i][3]);
    CRACK[e].slice(0, lvl === 1 ? 2 : 3).forEach(([i, u, z, k]) => S.crack(M(i), M(i).len * u, z, f[i][4] * k * (lvl === 1 ? .8 : 1), lvl));
    if (lvl === 2) BREACH[e].forEach(([i, end]) => { const m = M(i), h = f[i][4], stone = e >= 4; S.breach(m, end ? m.len : 0, end ? -1 : 1, 0, Math.min(8, m.len * .28), Math.min(12, h * .55), stone || e === 3 ? BASE4 : '#d8bd8c'); });
    // cacos de telha (palha na Era I) e pedras aos pés das paredes da frente
    const lim = e >= 3 ? .94 : .86, n = lvl === 1 ? 5 : 11, c = e === 1 ? THATCH : ROOF, wall = e === 1 ? MUD : e === 5 ? MARBLE : STONE;
    for (let i = 0; i < n; i++) {
      const u = -.7 + 1.55 * rnd(i * 7 + e), side = i % 2, q = side ? P(u, lim - .08 * rnd(i)) : P(lim - .08 * rnd(i), u);
      if (i % 3 === 0) K.rock(q[0], q[1], lvl > 1 ? 3 : 2.2, wall);
      else if (e === 1) S.plankAt(q[0], q[1], 5, rnd(i * 3) * 3, THATCH, 1.9);
      else S.shard(q[0], q[1], lvl > 1 ? 4.2 : 3.2, c);
    }
  }, 1);
}

// ---------- ruína ----------
// ânfora quebrada: fundo deitado com a boca partida, gargalo solto ao lado e cacos
function brokenPot(x, y) { const [a, b] = P(x, y);
  shape([[a - 7, b - 2], [a - 4, b - 6.4], [a + 1, b - 7], [a + 4.4, b - 5.4], [a + 2.6, b - 3.6], [a + 5, b - 2], [a + 3, b - .4], [a + 4, b + 1], [a - 1, b + 1.6], [a - 5, b + .6]], '#b4653a', () => { oval(a + 3, b - 2.6, 1.7, 3.6, DARK); pen([[a - 3.4, b - 6], [a - 3.4, b + 1]], '#3a2418', 1.5); }, 1.5);
  shape([[a + 7.6, b + .4], [a + 10.6, b - 1.8], [a + 12.6, b - .4], [a + 9.8, b + 2.4]], '#a25732', () => oval(a + 11.4, b - 1, 1.1, 1.3, DARK), 1.3);
  S.shard(a - 9, b + 3, 2.4, '#b4653a'); S.shard(a + 5, b + 5, 2.2, '#b4653a'); }
const drum = (x, y, c = MARBLE) => { K.lathe(x, y, [[0, .068], [5.5, .066]], c, null, 1.4); K.lid(x, y, .062, 5.5, tone(c, 1.12), 1.1); };
export function ruinaCasa(b, e) {
  const d = CASA[e], m = { wall: e === 1 ? MUD : e === 5 ? MARBLE : e === 4 ? BASE4 : e === 3 ? BASE3 : STONE, roof: e === 1 ? THATCH : ROOF, wood: '#5a3c2a' };
  scene(b, () => {
    soil(e >= 3 ? 1.14 : 1.06, { c: e >= 4 ? '#6f6352' : '#54402e', k: .78, bits: 14 });
    const [main] = d.v, t = .1, tower = d.v.find(v => v.axis === 'q'), wing = d.v.find(v => v.axis === 'y');
    const c = main.c, p = paintWall(main), H = main.h * .8, w = main.x1 - main.x0, dp = main.y1 - main.y0, n = a => Math.max(3, Math.round(a / .22));
    // quina de trás de pé, quebrada em degraus (o reboco some no alto, aparece o adobe)
    S.course('L', main.x0, main.x0 + w * .78, main.y0 + t, t, S.steps(n(w * .78), H, 5, 10), tone(c, .9), p);
    S.course('R', main.y0 + t, main.y0 + dp * .85, main.x0 + t, t, S.steps(n(dp * .85), H * .85, 5, 9), tone(c, .9), p);
    if (tower) { const q = paintWall(tower); S.course('L', tower.x0, tower.x1, tower.y0 + t, t, S.steps(4, tower.h * .5, tower.h * .72, 8), tone(tower.c, .9), q); S.course('R', tower.y0 + t, tower.y1, tower.x1, t, S.steps(4, tower.h * .72, tower.h * .22, 8), tower.c, q); }
    S.heap((main.x0 + main.x1) / 2 - (tower ? .2 : 0), (main.y0 + main.y1) / 2 + .06, Math.min(w, dp) * .55, .8, m);
    for (const [u, z] of [[.3, .5], [.55, .34]]) { const a = P(main.x0 + .12, main.y0 + dp * u, H * z), q = P(main.x0 + w * (.5 + .3 * z), main.y1 + .05, 4); beam([a, q], 3, m.wood); pen([[a[0], a[1] - .8], [q[0], q[1] - .8]], tone(m.wood, 1.4), .8); }
    if (wing) { S.course('R', wing.y0, wing.y1 - .3, wing.x0 + t, t, S.steps(6, wing.h * .8, 4, 6), tone(c, .9), p); S.heap((wing.x0 + wing.x1) / 2, .34, .24, .85, m); S.course('L', wing.x0, wing.x1, wing.y1, t, S.steps(3, 9, 4, 4), c, p); }
    // tocos das paredes da frente
    const q = M => stones(M, 0, M.len, 0, 30, { row: 4.6, block: 9, all: .55 }), front = m.wall === MUD ? STONE : m.wall;
    S.course('R', main.y1 - dp * .35, main.y1, main.x1, t, S.steps(3, 9, 4, 3), front, q);
    if (!wing) S.course('L', main.x0, main.x0 + w * .3, main.y1, t, S.steps(3, 11, 4, 3), front, q);
    S.course('L', main.x1 - w * .2, main.x1, main.y1, t, S.steps(3, 4, 9), front, q);
    if (d.court) { const [x0, x1, y0, y1, h, col, g0] = d.court, hh = Math.max(7, h);
      if (e === 2) S.course('R', main.y1, y1 - .3, x0 + t, t, S.steps(4, hh, 3, 3), col, q);
      S.course('L', g0 - .3, g0, y1, t, S.steps(3, 4, hh), col, q);
      S.course('R', .1, y1, x1, t, S.steps(5, 3, hh, 3), col, q);
      S.course('L', x1 - .34, x1, y1, t, S.steps(3, hh * .6, hh), col, q); }
    if (e === 5) { d.cols.forEach((px, i) => { if (i === 2) return; K.lathe(px, -.12, [[0, .066], [i ? 9 : 19, .06]], MARBLE, null, 1.5); }); drum(.62, .12); drum(.8, .2); drum(.5, .34); }
    if (e >= 2) { brokenPot(.14, e >= 3 ? .28 : .22); brokenPot(.46, .5); } else brokenPot(.5, .34);
    // detritos soltos na frente
    for (let i = 0; i < 14; i++) { const u = -.8 + 1.7 * rnd(i * 5 + e), lim = e >= 3 ? .96 : .86, s = i % 2 ? P(u, lim - .2 * rnd(i)) : P(lim - .2 * rnd(i), u); if (i % 4 === 3) K.rock(s[0], s[1], 2.4, m.wall); else if (e === 1) S.plankAt(s[0], s[1], 5, rnd(i) * 3, THATCH, 1.8); else S.shard(s[0], s[1], 3.4, m.roof); }
  }, 1);
}
