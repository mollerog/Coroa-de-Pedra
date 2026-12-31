// Torre grega detalhada (volumes aprovados 31/12), com obra, dano e ruína. Fora do jogo.
import * as K from '/js/render/build-kit.js';
import * as S from '/js/render/site-art.js';
import { ctx } from '/js/render/draw.js';
import { walls, roof, acro } from '/js/render/greece-casa.js';
import { janela, verga, friso } from '/js/render/greece-store.js';
import { TEAM_COLORS, TEAM_COLORS_DARK } from '/js/config.js';
import { caixa, talude, face, hip, ameias } from '/amostra/torres.js';
const { P, scene, shape, pen, beam, oval, tone, flat, lit, stones, soil, lathe, trace, stake, OUT } = K;
const STONE = '#bfb29a', WHITE = '#ebe2cc', B3 = '#d2b684', B4 = '#e4d5ae', MARBLE = '#eee4cc', ROOF = '#bd7744', WOOD = '#8a5a30', PLANK = '#a8743f', DARK = '#2c1c14', GOLD = '#e9b93a', BRONZE = '#9a6a2c', PALE = '#c69a62', CLAY = '#6f5a3c';
const E = K.EDGE_PX, rnd = s => { s = Math.sin(s * 12.9898) * 43758.5453; return s - Math.floor(s); };
const filete = (w, z) => { for (const [a, b] of [[[-w, w], [w, w]], [[w, w], [w, -w]]]) { pen([P(...a, z), P(...b, z)], '#2a1a12', 3); pen([P(...a, z), P(...b, z)], GOLD, 1.7); } };
// porta no centro da face L, a partir do piso z
function porta(w, W, H, z, moldura, folha, bronze) {
  const M = face('L', w), m = M.len / 2, q = (s0, s1, z0, z1, c, ln) => shape([M(s0, z0), M(s1, z0), M(s1, z1), M(s0, z1)], c, null, ln);
  q(m - W / 2 - 1.8, m + W / 2 + 1.8, z, z + H + 1, moldura, 1.3);
  q(m - W / 2, m + W / 2, z, z + H, folha, 1.2);
  pen([M(m, z), M(m, z + H)], DARK, 1);
  if (bronze) for (const u of [.25, .5, .75]) for (const d of [-.25, .25]) oval(...M(m + d * W, z + H * u), .8, .8, GOLD);
  else for (const d of [-1.3, 1.3]) oval(...M(m + d, z + H * .46), .8, .8, GOLD);
  verga(M, m, z + H + .6, W + 7, moldura);
}
const degrau = (w, x, y0, y1, z0, z1, c) => caixaR(-x, x, w + y0, w + y1, z0, z1, c);
function caixaR(x0, x1, y0, y1, z0, z1, c) { walls(x0, x1, y0, y1, z0, z1, c); shape([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], tone(c, 1.1), null, 1.2); }
const fendas = (w, z, len = 8) => { for (const s of ['L', 'R']) K.slit(face(s, w), w * E, z, len); };
const panos = (w, h, W, len, t, d, gold) => { for (const s of ['L', 'R']) { const M = face(s, w); K.cloth(M, M.len / 2, h, W, len, t, d, gold); } };

const DET = {
  2(t, d) {
    soil(.66, { c: '#8a6c42' }); const w = .34;
    walls(-w, w, -w, w, 0, 13, STONE, true); walls(-w, w, -w, w, 13, 34, WHITE);
    porta(w, 8, 15, 0, tone(PLANK, 1.05), WOOD);
    for (const s of ['L', 'R']) { const M = face(s, w); janela(M, M.len / 2, 22, 4, 7, '#9a7146'); }
    caixa(w + .07, 34, 38, PLANK);
    for (const s of ['L', 'R']) { const M = face(s, w + .07); for (let i = 1; i < 5; i++) pen([M(M.len * i / 5, 34.6), M(M.len * i / 5, 37.4)], 'rgba(36,20,12,.55)', 1); }
    const p = w + .02;
    for (const [x, y] of [[-p, -p], [p, -p], [-p, p], [p, p]]) lathe(x, y, [[38, .042], [52, .038]], WOOD, null, 1.3);
    for (const [a, b] of [[[-p, p], [p, p]], [[p, p], [p, -p]]]) beam([P(...a, 45), P(...b, 45)], 2, WOOD);
    hip(w + .1, 52, 14);
    K.pennant(P(0, 0, 65), 15, 11, t, d, false, 0);
  },
  3(t, d) {
    soil(.68, { c: '#8a6c42' }); const ink = tone(B3, 1.08);
    talude(.39, .34, 0, 42, B3); porta(.376, 8, 15, 0, ink, WOOD);
    fendas(.355, 29);
    caixa(.39, 42, 46, B3); for (const s of ['L', 'R']) friso(face(s, .39), 42.6, '#6e5432');
    walls(-.33, .33, -.33, .33, 46, 60, B3, true);
    for (const s of ['L', 'R']) for (const u of [.28, .72]) { const M = face(s, .33); janela(M, M.len * u, 49, 4.5, 8, ink); }
    hip(.41, 60, 15);
    K.standard(-.56, .5, 38, { team: t, dark: d }, false, 8, 16);
  },
  4(t, d) {
    soil(.72, { c: '#8a6c42' }); const ink = tone(B4, 1.06);
    caixa(.42, 0, 4, B4, true);
    talude(.38, .35, 4, 48, B4); porta(.373, 8, 13, 4, ink, BRONZE, true);
    degrau(.42, .17, 0, .09, 0, 2.2, B4);
    for (const s of ['L', 'R']) { const M = face(s, .354); janela(M, M.len / 2, 37, 4.5, 7, ink); }
    panos(.368, 34, 8, 11, t, d);
    caixa(.41, 48, 53, B4);
    ameias(.41, 53, 7, B4, () => {
      walls(-.21, .21, -.21, .21, 53, 69, B4, true);
      for (const s of ['L', 'R']) { const M = face(s, .21); janela(M, M.len / 2, 58, 5, 8, ink); }
      hip(.27, 69, 14);
    });
  },
  5(t, d) {   // corpo 6 px mais alto que no volume, para o pano caber entre a porta e a janela
    soil(.74, { c: '#8a6c42' }); const ink = '#c9b98f';
    caixa(.46, 0, 3, MARBLE); caixa(.42, 3, 6, MARBLE);
    talude(.38, .35, 6, 54, MARBLE); porta(.373, 9, 14, 6, ink, BRONZE, true);
    degrau(.42, .2, .04, .13, 0, 2, MARBLE);
    for (const s of ['L', 'R']) { const M = face(s, .354); janela(M, M.len / 2, 42, 4.5, 7, ink); }
    panos(.368, 39, 9, 13, t, d, true);
    caixa(.42, 54, 59, MARBLE); filete(.42, 56.5);
    ameias(.42, 59, 6, MARBLE, () => {
      walls(-.27, .27, -.27, .27, 59, 82, MARBLE, true);
      for (const s of ['L', 'R']) for (const u of [.28, .72]) { const M = face(s, .27); janela(M, M.len * u, 68, 4.5, 9, ink); }
      filete(.27, 80.5);
      roof('y', -.27, .27, -.27, .27, 82, 13, { wall: MARBLE });
      acro(0, .29, 95, .6); for (const x of [-.34, .34]) acro(x, .29, 82, .42);
    });
  },
};
export const torre = (b, e) => scene(b, () => DET[e](TEAM_COLORS[b.team], TEAM_COLORS_DARK[b.team]));

// ---------- obra, dano e ruína ----------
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
export function obra(b, e, stage) {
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
export function dano(b, e, lvl) {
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
export const fogo = e => ({ 2: [0, 58], 3: [0, 68], 4: [0, 76], 5: [0, 92] })[e];
export function ruina(b, e) {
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
