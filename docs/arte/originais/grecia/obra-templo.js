// Templo grego IV–V: obra, dano e ruína (teste, fora do jogo)
import * as K from '/js/render/build-kit.js';
import * as S from '/js/render/site-art.js';
import { ctx } from '/js/render/draw.js';
import { walls, column, acro } from '/amostra/casa.js';
import { temploEra, setColuna, box, frieze, statue } from '/amostra/templo.js';
const { P, scene, shape, pen, beam, oval, tone, lit, stones, soil, trace, stake, OUT } = K;
const MARBLE = '#eee4cc', LIME = '#dcc79c', ROOF = '#bd7744', PALE = '#c69a62', CLAY = '#6f5a3c', GOLD = '#e9b93a', DARK = '#3a2418';
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = s => { s = Math.sin(s * 12.9898) * 43758.5453; return s - Math.floor(s); };

// medidas iguais às de templo.js
const T_ = {
  4: { F: 12, T: 62, rise: 25, cx: .74, cy: [-1.04, .46], side: 1.04, ys: [-1.16, -.77, -.38, .01, .4], xs: [-1.04, -.624, -.208, .208, .624, 1.04], yf: .82, r: .068, ent: [1.16, -1.3, .94], lim: 1.36 },
  5: { F: 24, T: 80, rise: 28, cx: .8, cy: [-1.08, .26], side: 1.14, ys: [-1.2, -.72, -.24, .24], xs: [-1.14, -.8, -.46, .46, .8, 1.14], yf: .72, r: .07, ent: [1.22, -1.32, .82], lim: 1.4 },
};
function base(e, fase) {
  if (e === 4) { for (let i = 0; i < 3; i++) { const g = (2 - i) * .1; box(-1.16 - g, 1.16 + g, -1.3 - g, .94 + g, i * 4, i * 4 + 4, i === 2 ? MARBLE : LIME); } return; }
  box(-1.36, 1.36, -1.42, .9, 0, 5, LIME, true); box(-1.28, 1.28, -1.34, .84, 5, fase < 2 ? 15 : 20, MARBLE, true);
  if (fase >= 2) box(-1.32, 1.32, -1.38, .88, 20, 24, MARBLE);
}
function stair(n) {   // escadaria da V com os muretes (ordem: murete de trás, degraus, murete da frente)
  const cheek = x => box(x - .15, x + .15, .88, 1.46, 0, 20, MARBLE, true);
  cheek(-.72);
  for (let i = 0; i < n; i++) box(-.57, .57, .88, 1.36 - i * .08, i * 4, i * 4 + 4, i % 2 ? MARBLE : LIME);
  cheek(.72);
}
// fuste em tambores até a altura h (sem capitel)
function drums(x, y, z0, h, r) {
  K.lathe(x, y, [[z0, r], [z0 + h, r * .9]], MARBLE, M => { for (let z = z0 + 8; z < z0 + h; z += 8) pen([M(-4, z), M(4, z)], 'rgba(105,80,55,.6)', .9); }, 1.5);
  K.lid(x, y, r * .9, z0 + h, tone(MARBLE, 1.1), 1.1);
}
const fallen = (x, y, k = 1) => { K.lathe(x, y, [[0, .08 * k], [6 * k, .078 * k]], MARBLE, null, 1.4); K.lid(x, y, .072 * k, 6 * k, tone(MARBLE, 1.12), 1.1); };
function lying(x0, y0, x1, y1, z = 4) { const a = P(x0, y0, z), b = P(x1, y1, z); beam([a, b], 8, tone(MARBLE, .9)); pen([[a[0], a[1] - 2.4], [b[0], b[1] - 2.4]], tone(MARBLE, 1.15), 1.6); for (const q of [a, b]) oval(q[0], q[1], 3.2, 4.3, tone(MARBLE, q === a ? 1.05 : .82), 1.2); for (const t of [.33, .66]) { const c = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; pen([[c[0], c[1] - 4], [c[0], c[1] + 4]], 'rgba(105,80,55,.7)', 1); } }
const block = (x, y, z = 0, c = MARBLE) => box(x, x + .2, y, y + .14, z, z + 6, c);
function mark(e) {
  const d = T_[e], q = [P(-d.lim + .1, d.cy[0] - .26), P(d.lim - .1, d.cy[0] - .26), P(d.lim - .1, d.yf + .12), P(-d.lim + .1, d.yf + .12)];
  trace(q); ctx.strokeStyle = 'rgba(58,40,24,.75)'; ctx.lineWidth = 6; ctx.stroke();
  const up = [[-d.lim + .1, d.cy[0] - .26], [d.lim - .1, d.cy[0] - .26], [-d.lim + .1, d.yf + .12], [d.lim - .1, d.yf + .12]], T = i => { const [x, y] = P(...up[i]); return [x, y - 7]; };
  const rope = (i, j) => { pen([T(i), T(j)], OUT, 1.7); pen([T(i), T(j)], '#e6cf9c', .9); };
  stake(...up[0], 9, 1.7); rope(0, 1); rope(0, 2); stake(...up[1], 9, 1.7); stake(...up[2], 9, 1.7); rope(1, 3); rope(2, 3); stake(...up[3], 9, 1.7);
}
export function obraTemplo(b, e, stage) {
  const d = T_[e];
  scene(b, () => {
    soil(1.6, { c: '#9c7c4c', k: .75 });
    if (stage === 0) { mark(e); for (const [x, y] of [[-.9, 1.12], [-.66, 1.14], [-.78, 1.13]]) block(x, y, x === -.78 ? 6 : 0); for (const [x, y] of [[.3, 1.2], [.55, 1.22], [.8, 1.18]]) fallen(x, y); return; }
    base(e, stage === 1 ? 1 : 2);
    const g = stage === 1 ? .5 : 1, hc = (d.T - d.F) * g, z = stage === 1 && e === 5 ? 15 : d.F, rows = M => stones(M, 0, M.len, 0, 120, { row: 6, block: 10, all: .55 });
    if (stage === 2 && e === 5) stair(6); else if (e === 5) stair(3);
    // cela: fundo por dentro, depois a frente (com o vão da porta)
    const c = e === 4 ? '#e4d5ae' : MARBLE, [y0, y1] = d.cy, t = .09, h = z + hc, st = (n, a, q) => S.steps(n, a, q);
    S.course('L', -d.cx, d.cx, y0 + t, t, st(6, h, h), tone(c, .86), rows); S.course('R', y0 + t, y1, -d.cx + t, t, st(6, h, h), tone(c, .86), rows);
    S.course('R', y0, y1, d.cx, t, st(6, stage === 1 ? h * .8 : h, h), c, rows);
    S.course('L', -d.cx, -.36, y1, t, st(3, h, h), c, rows); S.course('L', .36, d.cx, y1, t, st(3, h, stage === 1 ? h * .8 : h), c, rows);
    if (stage === 2) { const w = e === 4 ? [24, 36] : [26, 44], M = K.face('L', -.36, .36, y1), m = M.len / 2;
      shape([M(m - w[0] / 2 - 3, z), M(m + w[0] / 2 + 3, z), M(m + w[0] / 2 + 2, z + w[1] + 3), M(m - w[0] / 2 - 2, z + w[1] + 3)], MARBLE, null, 1.4);
      shape([M(m - w[0] / 2, z), M(m + w[0] / 2, z), M(m + w[0] / 2 - 1, z + w[1]), M(m - w[0] / 2 + 1, z + w[1])], '#2c1c14', null, 1.2);
      S.course('L', -.36, .36, y1, t, [h - z - w[1] - 3].map(() => 0), c, null); box(-.36, .36, y1 - t, y1, z + w[1] + 3, h, c, true); }
    if (stage === 1) S.crane(-.1, -.3, d.T + 26, MARBLE);
    // colunas
    const col = (x, y, i) => stage === 2 ? column(x, y, d.F, d.T, d.r) : drums(x, y, z, hc * [1.3, .7, 1, 1.6, .5, 1.1][i % 6], d.r);
    d.ys.forEach((y, i) => col(d.side, y, i)); d.xs.forEach((x, i) => col(x, d.yf, i + 2));
    if (stage === 2) {
      // entablamento assentado e armação do telhado
      frieze(...d.ent, d.T);
      // vão aberto por dentro do entablamento: sem isso o topo parece um telhado branco
      { const [w, yb, yf] = d.ent, q = [P(-w + .14, yb + .14, d.T + 16), P(w - .14, yb + .14, d.T + 16), P(w - .14, yf - .14, d.T + 16), P(-w + .14, yf - .14, d.T + 16)];
        shape(q, '#5d4c3c', () => { for (let y = yb + .3; y < yf; y += .32) beam([P(-w, y, d.T + 15), P(w, y, d.T + 15)], 3, tone(PALE, .7)); }, 1.6); }
      const E = d.T + 16, A = E + d.rise, w = d.ent[0], yb = d.ent[1], yf = d.ent[2];
      for (let i = 0; i <= 9; i++) { const y = lerp(yb, yf, i / 9); beam([P(-w, y, E), P(0, y, A)], 2, tone(PALE, .78)); }
      beam([P(0, yb, A), P(0, yf, A)], 2.8, tone(PALE, 1.1));
      for (let i = 0; i <= 9; i++) { const y = lerp(yb, yf, i / 9); beam([P(w, y, E), P(0, y, A)], 2.2, PALE); }
      beam([P(-w, yf, E), P(0, yf, A), P(w, yf, E)], 2.6, PALE);
      S.scaffold('y', -.9, .5, d.lim + .04, d.T * .9, true);
    } else S.scaffold('y', -.8, .3, d.cx + .07, h, true);
    for (const [x, y] of [[-1.05, 1.22], [-.8, 1.24]]) if (e === 4) block(x, y);
    if (stage === 1) for (const [x, y] of [[.3, 1.26], [.55, 1.3]]) if (e === 4) fallen(x, y);
    if (e === 5) { block(-1.3, 1.1); fallen(1.15, 1.2); }
  }, 1);
}

// ---------- dano ----------
export function danoTemplo(b, e, lvl, team, dark) {
  const d = T_[e], broken = e === 4 ? -.38 : -.24;
  if (lvl === 2) setColuna((x, y, z0, z1, r) => {
    if (x !== d.side || y !== broken) return column(x, y, z0, z1, r);
    drums(x, y, z0, (z1 - z0) * .34, r);   // coluna partida: sobra o toco e o capitel pendurado
    box(x - .09, x + .09, y - .09, y + .09, z1 - 5, z1, tone(MARBLE, .9));
  });
  temploEra(b, e, team, dark); setColuna(null);
  scene(b, () => {
    const [w, yb, yf] = d.ent, R = K.face('R', yb + .02, yf - .02, w - .02), L = K.face('L', -w + .02, w - .02, yf - .02), T = d.T;
    S.crack(R, R.len * .3, T, 13, lvl); S.crack(L, L.len * .8, T, 13, lvl);
    const Pd = K.face('R', yb, yf, e === 5 ? 1.28 : 1.26);
    S.crack(Pd, Pd.len * .7, e === 5 ? 6 : 0, e === 5 ? 13 : 8, lvl);
    const fis = (x, y, z0, n) => { const [a, b0] = P(x, y, z0); const q = Array.from({ length: n }, (_, i) => [a + (i % 2 ? .9 : -.7), b0 - i * 3.2]); pen(q, DARK, .9); };
    fis(d.side + d.r * .6, d.ys[1] + .03, d.F + 8, lvl === 1 ? 4 : 6); fis(d.xs[5] , d.yf + d.r, d.F + 20, lvl === 1 ? 3 : 5);
    if (lvl === 2) {
      S.crack(R, R.len * .75, T + 2, 11, 2);
      // falha no tímpano: tijolos de pedra caídos
      const E = T + 16, F = (u, v) => P(u / K.EDGE_PX, yf + .05, E + v);
      shape([F(-27, 2), F(-23, 2.6), F(-20, 1.6), F(-17, 4), F(-18.5, 6), F(-16, 8.4), F(-20, 9), F(-22, 7), F(-25.5, 6.6), F(-24, 4.4)], '#2b1c18', null, 1.1); for (const [u, v] of [[-30, 1.6], [-13, 2]]) shape([F(u, v), F(u + 4, v - .6), F(u + 4.6, v + 2), F(u + .8, v + 2.8)], tone(MARBLE, .95), null, 1);
      if (e === 5) { const M = K.face('R', -1.34, .84, 1.28); S.breach(M, 0, 1, 5, 9, 12, MARBLE); }
      lying(d.side + .22, broken - .12, d.side + .3, broken + .34); fallen(d.side + .34, broken + .56); fallen(d.side + .14, broken + .72, .8);
      acro(-.5, 1.3, 0, .9);   // acrotério caído
    }
    const n = lvl === 1 ? 6 : 14;
    for (let i = 0; i < n; i++) { const u = -1.2 + 2.4 * rnd(i * 7 + e), lim = d.lim + .04, q = i % 2 ? P(u, lim - .08 * rnd(i) - (e === 4 ? .06 : 0)) : P(lim - .08 * rnd(i), u); if (i % 3 === 2) S.shard(q[0], q[1], lvl > 1 ? 4.4 : 3.2, ROOF); else K.rock(q[0], q[1], lvl > 1 ? 3.2 : 2.3, MARBLE); }
  }, 1);
}

// ---------- ruína ----------
export function ruinaTemplo(b, e) {
  const d = T_[e], z = e === 5 ? 20 : 12;
  scene(b, () => {
    soil(1.66, { c: '#6f6352', k: .78, bits: 22 });
    if (e === 4) { for (let i = 0; i < 3; i++) { const g = (2 - i) * .1; box(-1.16 - g, 1.16 + g, -1.3 - g, .94 + g, i * 4, i * 4 + 4, i === 2 ? tone(MARBLE, .93) : tone(LIME, .93)); } }
    else { box(-1.36, 1.36, -1.42, .9, 0, 5, tone(LIME, .93), true); box(-1.28, 1.28, -1.34, .84, 5, 20, tone(MARBLE, .93), true); stair(5); }
    const rows = M => stones(M, 0, M.len, 0, 120, { row: 6, block: 10, all: .55 }), [y0, y1] = d.cy, t = .09, H = z + (d.T - d.F) * .75;
    S.course('L', -d.cx, d.cx * .55, y0 + t, t, S.steps(7, H, z + 6, 10), tone(e === 4 ? '#e4d5ae' : MARBLE, .86), rows);
    S.course('R', y0 + t, y1 - .3, -d.cx + t, t, S.steps(6, H * .85, z + 4, 8), tone(e === 4 ? '#e4d5ae' : MARBLE, .86), rows);
    const m = { wall: MARBLE, roof: ROOF, wood: '#5a3c2a' };
    // fustes partidos em alturas diferentes: de trás para a frente
    const alt = [.62, .14, .4, .1, .22, .12];
    d.ys.forEach((y, i) => drums(d.side, y, z, (d.T - d.F) * alt[i], d.r));
    drums(-d.side, d.ys[0], z, (d.T - d.F) * .8, d.r); drums(-d.side, d.ys[2], z, (d.T - d.F) * .3, d.r);
    ctx.save(); const up = z; ctx.translate(0, -up); S.heap(.05, -.3, .55, .75, m); ctx.restore();
    for (const [y, x0, x1] of [[-.55, -.2, .55], [-.05, .1, .7]]) { const a = P(x0, y, z + 14), q = P(x1, y + .3, z + 3); beam([a, q], 3, m.wood); pen([[a[0], a[1] - .8], [q[0], q[1] - .8]], tone(m.wood, 1.4), .8); }
    d.xs.forEach((x, i) => drums(x, d.yf, z, (d.T - d.F) * [.5, .12, .26, .08, .18, .34][i], d.r));
    // tambores e blocos do friso caídos, dentro e fora da base
    lying(-.6, .3, -.05, .5, z + 4); lying(.45, -.05, .85, .5, z + 4);
    for (const [x, y] of [[-.35, .15], [.3, .42], [.7, .6]]) fallen(x, y + 0);
    for (const [x, y] of [[-1.3, 1.22], [1.34, .3], [1.36, -.6], [.9, 1.3]]) fallen(x, y);
    lying(e === 4 ? -.9 : -1.4, 1.32, e === 4 ? -.3 : -1.1, 1.42);
    for (const [x, y] of [[.2, 1.4], [1.32, .85]]) { block(x, y); block(x + .12, y + .06, 0, tone(MARBLE, .9)); }
    acro(.55, 1.4, 0, 1); if (e === 5) statue(1.36, 1.1, 0);
    for (let i = 0; i < 22; i++) { const u = -1.35 + 2.7 * rnd(i * 5 + e), s = i % 2 ? P(u, d.lim + .1 - .2 * rnd(i)) : P(d.lim + .06 - .2 * rnd(i), u); if (i % 3) S.shard(s[0], s[1], 3.8, ROOF); else K.rock(s[0], s[1], 3, MARBLE); }
  }, 1);
}
