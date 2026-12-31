// Templo grego, VOLUMES das Eras IV e V (fora do jogo). A III aprovada (grecia.js) é a origem.
import * as K from '/js/render/build-kit.js';
import { ctx } from '/js/render/draw.js';
import { walls, roof, column, acro } from '/amostra/casa.js';
const { P, scene, shape, pen, tone, flat, lit, soil, under } = K;
const MARBLE = '#eee4cc', LIME = '#dcc79c', ROOF = '#bd7744', BAND = '#6d5a48', GOLD = '#e9b93a';
const lerp = (a, b, t) => a + (b - a) * t;
export const box = (x0, x1, y0, y1, h0, h1, c, st) => { walls(x0, x1, y0, y1, h0, h1, c, st); shape([P(x0, y0, h1), P(x1, y0, h1), P(x1, y1, h1), P(x0, y1, h1)], tone(c, 1.1), null, 1.7); };
export function frieze(x, y0, y1, T) {   // arquitrave, friso de tríglifos e cornija
  box(-x, x, y0, y1, T, T + 5, MARBLE);
  box(-x + .02, x - .02, y0 + .02, y1 - .02, T + 5, T + 13, tone(MARBLE, .95));
  for (const [side, a0, a1, at] of [['L', -x + .02, x - .02, y1 - .02], ['R', y0 + .02, y1 - .02, x - .02]]) {
    const N = K.face(side, a0, a1, at), n = Math.round(N.len / 12);
    for (let i = 0; i <= n; i++) { const s = lerp(2.4, N.len - 2.4, i / n); shape([N(s - 2, T + 5.4), N(s + 2, T + 5.4), N(s + 2, T + 12.6), N(s - 2, T + 12.6)], tone(BAND, lit(side)), null, .7); }
  }
  box(-x - .06, x + .06, y0 - .06, y1 + .06, T + 13, T + 16, MARBLE);
}
export function pediment(x, yf, E, A) {   // disco no tímpano (mesmo da III)
  const v = E + (A - E) * .4, F = (u, z) => P(u / K.EDGE_PX, yf + .02, v + z);
  for (const [r, c] of [[5.6, '#c8963c'], [2.4, '#8a6428']]) shape(Array.from({ length: 20 }, (_, i) => F(Math.cos(i * Math.PI / 10) * r, Math.sin(i * Math.PI / 10) * r)), c, null, 1.1);
}
// braseiro da III (mesmo desenho), em pedestal de altura h
export function brazier(x0, y0, z0, h, c, gilt) {
  box(x0 - .12, x0 + .12, y0 - .12, y0 + .12, z0, z0 + h, c); box(x0 - .15, x0 + .15, y0 - .15, y0 + .15, z0 + h, z0 + h + 3, gilt ? MARBLE : LIME);
  if (gilt) pen([P(x0 - .15, y0 + .15, z0 + h + 1.5), P(x0 + .15, y0 + .15, z0 + h + 1.5), P(x0 + .15, y0 - .15, z0 + h + 1.5)], GOLD, 1.4);
  const [x, y] = P(x0, y0, z0 + h + 3);
  for (const d of [-4, 0, 4]) K.beam([[x + d, y], [x + d * .5, y - 3.6]], 1.1, '#8f6426');
  shape([[x - 7, y - 7.4], [x - 5, y - 3.8], [x, y - 2.6], [x + 5, y - 3.8], [x + 7, y - 7.4]], '#c8963c', null, 1.3);
  K.oval(x, y - 7.4, 7, 2.6, '#f0cc7c', 1.2); K.oval(x, y - 7.4, 5.4, 1.8, '#5a2a14');
  K.campfire(P(x0, y0, z0 + h + 11), .78);
}
// estatueta (Vitória) chapada no plano do frontão, olhando para a frente do templo: u = ao longo da fachada, v = altura
export function statue(x, y, z) {
  const N = (u, v) => P(x + u / K.EDGE_PX, y, z + v);
  for (const s of [-1, 1]) shape([N(s * 1.5, 10), N(s * 10, 17), N(s * 9, 10), N(s * 2, 6)], tone(GOLD, s < 0 ? 1.1 : .9), null, 1.2);
  shape([N(-3.6, 0), N(3.6, 0), N(2, 11.5), N(-2, 11.5)], GOLD, null, 1.4);
  shape(Array.from({ length: 14 }, (_, i) => N(Math.cos(i * Math.PI / 7) * 2.7, 14.2 + Math.sin(i * Math.PI / 7) * 2.7)), tone(GOLD, 1.1), null, 1.2);
}
const cloth = (x0, x1, y, h, len, t, d, gold) => { const M = K.face('L', x0, x1, y); K.cloth(M, M.len / 2, h, 8.5, len, t, d, gold); };
// porta da cela: assentada no PISO (F), no centro da parede M. IV: bronze; V: bronze com moldura e cravos de ouro
function portal(M, F, w, h, ouro) {
  const m = M.len / 2, k = lit(M.side), Q = (d, z) => M(m + d, F + z), BR = ouro ? '#a9772f' : '#8f6233';
  shape([Q(-w / 2 - 3.4, 0), Q(w / 2 + 3.4, 0), Q(w / 2 + 2.2, h + 3.4), Q(-w / 2 - 2.2, h + 3.4)], tone(MARBLE, 1.05 * k), null, 1.4);
  shape([Q(-w / 2 - 4.4, h + 3.4), Q(w / 2 + 4.4, h + 3.4), Q(w / 2 + 4.4, h + 6), Q(-w / 2 - 4.4, h + 6)], tone(ouro ? GOLD : MARBLE, k), null, 1.3);
  shape([Q(-w / 2, 0), Q(w / 2, 0), Q(w / 2 - .9, h), Q(-w / 2 + .9, h)], tone(BR, k), () => {
    pen([Q(0, 0), Q(0, h)], '#3a2418', 1.2);
    for (const s of [-1, 1]) for (const [z0, z1] of [[.08, .46], [.54, .92]]) pen([Q(s * 1.8, h * z0), Q(s * (w / 2 - 2), h * z0), Q(s * (w / 2 - 2), h * z1), Q(s * 1.8, h * z1), Q(s * 1.8, h * z0)], ouro ? GOLD : 'rgba(255,214,150,.55)', .9);
    for (const s of [-1, 1]) K.oval(...Q(s * 2.6, h * .5), 1.2, 1.2, GOLD);
  }, 1.3);
}
// esculturas do frontão, chapadas no plano da fachada. u = ao longo (px), v = altura (px)
export function sculpture(w, yf, E, rise, e) {
  const half = w * K.EDGE_PX, N = (u, v) => P(u / K.EDGE_PX, yf + .03, E + v), c = e === 5 ? '#f4ead2' : '#efe3c2', g = e === 5 ? GOLD : '#c8963c';
  const head = (u, v, r) => shape(Array.from({ length: 12 }, (_, i) => N(u + Math.cos(i * Math.PI / 6) * r, v + Math.sin(i * Math.PI / 6) * r)), c, null, .9);
  for (const s of [-1, 1]) {   // figura deitada em cada canto, apoiada no cotovelo, e um escudo no vértice de fora
    const u = d => s * d;
    shape([N(u(half * .62), 1), N(u(half * .34), 1), N(u(half * .25), 6), N(u(half * .31), 7.4), N(u(half * .4), 3.8), N(u(half * .62), 2.6)], c, null, 1.1);
    head(u(half * .265), 9, 2.3);
    head(u(half * .7), 2.4, 1.6);
  }
  if (e === 4) return;
  // V: deusa de pé no meio, com escudo e lança, ladeada por dois sentados
  for (const s of [-1, 1]) { shape([N(s * 8, 1), N(s * 15, 1), N(s * 13.4, 9), N(s * 9.4, 9.4)], c, null, 1.1); head(s * 11.6, 11.6, 2.2); }
  shape([N(-4.6, 1), N(4.6, 1), N(2.6, 14), N(-2.6, 14)], c, () => pen([N(-1, 2), N(-.6, 9)], 'rgba(105,80,55,.5)', .7), 1.2);
  head(0, 16.4, 2.6);
  shape([N(-2.6, 18.4), N(0, 21), N(2.6, 18.4), N(0, 19)], g, null, .9);
  pen([N(5.4, 1), N(5.4, 18)], '#3a2418', 2.2); pen([N(5.4, 1), N(5.4, 18)], g, 1.1);
  shape(Array.from({ length: 14 }, (_, i) => N(-4.6 + Math.cos(i * Math.PI / 7) * 3.6, 7 + Math.sin(i * Math.PI / 7) * 3.6)), g, null, 1);
}
// métopas com relevo entre os tríglifos; na V, discos de ouro e filete dourado
export function metopes(x, y0, y1, T, e) {
  for (const [side, a0, a1, at] of [['L', -x + .02, x - .02, y1 - .02], ['R', y0 + .02, y1 - .02, x - .02]]) {
    const N = K.face(side, a0, a1, at), n = Math.round(N.len / 12), at_ = i => lerp(2.4, N.len - 2.4, i / n);
    for (let i = 0; i < n; i++) { const s = (at_(i) + at_(i + 1)) / 2;
      if (e === 5) K.oval(...N(s, T + 9), 2.2, 2.2, tone(GOLD, lit(side)), .9);
      else { pen([N(s - 1.6, T + 6.6), N(s, T + 10.8), N(s + 1.8, T + 7.4)], 'rgba(105,80,55,.75)', 1.1); K.oval(...N(s, T + 11), 1, 1, tone('#b9a078', lit(side)), 0); } }
    if (K.near) for (let i = 0; i <= n; i++) for (const d of [-.7, .7]) pen([N(at_(i) + d, T + 6), N(at_(i) + d, T + 12)], 'rgba(255,240,210,.45)', .5);
    if (e === 5) pen([N(0, T + 4.6), N(N.len, T + 4.6)], tone(GOLD, lit(side)), 1.4);
  }
}
// capitel com anel de ouro (V)
export function gilded(x, y, T, r) { pen([P(x - r, y + r * .5, T - 5), P(x, y + r, T - 5), P(x + r, y + r * .4, T - 5)], GOLD, 1.5); }
// losangos no piso do pódio (V)
export function paving(F) {
  for (let i = -9; i < 9; i++) for (let j = -10; j < 6; j++) { if ((i + j) % 2) continue; const x = i * .145, y = j * .135; if (x < -1.28 || x > 1.14 || y < -1.32 || y > .74) continue; K.trace([P(x, y, F), P(x + .145, y, F), P(x + .145, y + .135, F), P(x, y + .135, F)]); ctx.fillStyle = 'rgba(150,112,66,.28)'; ctx.fill(); }
}
let COL = column;   // o dano troca a coluna quebrada
export const setColuna = f => { COL = f || column; };
const ERA = {
  4(team, dark) {
    soil(1.6, { c: '#9c7c4c', k: .72 });
    for (let i = 0; i < 3; i++) { const g = (2 - i) * .1; box(-1.16 - g, 1.16 + g, -1.3 - g, .94 + g, i * 4, i * 4 + 4, i === 2 ? MARBLE : LIME); }
    const F = 12, T = 62, E = T + 16, A = E + 25;
    box(-.74, .74, -1.04, .46, F, T, '#e4d5ae', true);
    { const M = K.face('L', -.74, .74, .46); portal(M, F, 24, 36); under(M, 0, M.len, T, 10, .34); }
    for (const y of [-1.16, -.77, -.38, .01, .4]) COL(1.04, y, F, T, .068);
    for (const x of [-1.04, -.624, -.208, .208, .624, 1.04]) COL(x, .82, F, T, .068);
    for (const x of [-.832, .832]) cloth(x - .208, x + .208, .9, T - 1, 22, team, dark, false);
    frieze(1.16, -1.3, .94, T);
    roof('y', -1.36, .96, -1.2, 1.2, E, A - E, { wall: '#d9c49a', trim: MARBLE, over: .04, back: .02 });
    metopes(1.16, -1.3, .94, T, 4);
    pediment(1.2, .98, E, A);
    sculpture(1.2, .98, E, A - E, 4);
    acro(0, 1.0, A - .5, 1.15); acro(-1.2, 1.0, E - 1, .9); acro(1.2, 1.0, E - 1, .9);
    const [bx, by] = globalThis.FOGO === 'B' ? [1.36, 1.14] : [1.46, 1.24]; for (const x of [-bx, bx]) brazier(x, by, 0, 8, MARBLE, false);
  },
  5(team, dark) {
    soil(1.7, { c: '#9c7c4c', k: .72 });
    // pódio alto
    box(-1.36, 1.36, -1.42, .9, 0, 5, LIME, true);
    box(-1.28, 1.28, -1.34, .84, 5, 20, MARBLE, true);
    box(-1.32, 1.32, -1.38, .88, 20, 24, MARBLE);
    paving(24);
    const F = 24, T = 80, E = T + 16, A = E + 28;
    box(-.8, .8, -1.08, .26, F, T, '#eee4cc', true);
    { const M = K.face('L', -.8, .8, .26); portal(M, F, 26, 44, true); under(M, 0, M.len, T, 12, .34); }
    // uma fileira só: 6 na frente, com o vão do meio mais largo para a porta aparecer, e 5 na lateral
    for (const y of [-1.2, -.72, -.24, .24]) COL(1.14, y, F, T, .07);
    for (const x of [-1.14, -.8, -.46, .46, .8, 1.14]) COL(x, .72, F, T, .07);
    for (const y of [-1.2, -.72, -.24, .24]) gilded(1.14, y, T, .07);
    for (const x of [-1.14, -.8, -.46, .46, .8, 1.14]) gilded(x, .72, T, .07);
    for (const x of [-.97, .97]) cloth(x - .163, x + .163, .8, T - 1, 30, team, dark, true);
    frieze(1.22, -1.32, .82, T);
    for (const [y0, y1] of [[.83, .83]]) pen([P(-1.28, y1 + .06, T + 16), P(1.28, y0 + .06, T + 16)], GOLD, 2);
    roof('y', -1.38, .84, -1.26, 1.26, E, A - E, { wall: '#d9c49a', trim: MARBLE, over: .04, back: .02 });
    metopes(1.22, -1.32, .82, T, 5);
    sculpture(1.26, .86, E, A - E, 5);
    pen([P(-1.3, .88, E), P(0, .88, A), P(1.3, .88, E)], GOLD, 1.8);
    statue(0, .86, A + 1); acro(-1.27, .88, E - 1, 1); acro(1.27, .88, E - 1, 1);
    // escadaria central entre dois muretes que passam um pouco do último degrau. Ordem: murete de trás, escada, murete da frente
    const cheek = x => { box(x - .15, x + .15, .88, 1.46, 0, 20, MARBLE, true); brazier(x, 1.26, 20, 7, MARBLE, true); };
    cheek(-.72);
    for (let i = 0; i < 6; i++) box(-.57, .57, .88, 1.36 - i * .08, i * 4, i * 4 + 4, i % 2 ? MARBLE : LIME);
    cheek(.72);
  },
};
export const temploEra = (b, e, team, dark) => scene(b, () => ERA[e](team, dark), 1);
