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
// porta da cela: assentada no PISO (F), no centro da parede M
function portal(M, F, w, h) {
  const m = M.len / 2, k = lit(M.side), Q = (d, z) => M(m + d, F + z);
  shape([Q(-w / 2 - 3, 0), Q(w / 2 + 3, 0), Q(w / 2 + 1.8, h + 3), Q(-w / 2 - 1.8, h + 3)], tone(MARBLE, 1.05 * k), null, 1.4);
  shape([Q(-w / 2, 0), Q(w / 2, 0), Q(w / 2 - .9, h), Q(-w / 2 + .9, h)], tone('#8a5a30', k), () => { pen([Q(0, 0), Q(0, h)], '#3a2418', 1); for (const z of [.25, .55]) for (const d of [-.32, -.14, .14, .32]) K.oval(...Q(d * w, h * z), .9, .9, GOLD); }, 1.3);
}
let COL = column;   // o dano troca a coluna quebrada
export const setColuna = f => { COL = f || column; };
const ERA = {
  4(team, dark) {
    soil(1.6, { c: '#9c7c4c', k: .72 });
    for (let i = 0; i < 3; i++) { const g = (2 - i) * .1; box(-1.16 - g, 1.16 + g, -1.3 - g, .94 + g, i * 4, i * 4 + 4, i === 2 ? MARBLE : LIME); }
    const F = 12, T = 62, E = T + 16, A = E + 25;
    box(-.74, .74, -1.04, .46, F, T, LIME, true);
    { const M = K.face('L', -.74, .74, .46); portal(M, F, 24, 36); under(M, 0, M.len, T, 10, .34); }
    for (const y of [-1.16, -.77, -.38, .01, .4]) COL(1.04, y, F, T, .068);
    for (const x of [-1.04, -.624, -.208, .208, .624, 1.04]) COL(x, .82, F, T, .068);
    for (const x of [-.832, .832]) cloth(x - .208, x + .208, .9, T - 1, 22, team, dark, false);
    frieze(1.16, -1.3, .94, T);
    roof('y', -1.36, .96, -1.2, 1.2, E, A - E, { wall: '#d9c49a', trim: MARBLE, over: .04, back: .02 });
    pediment(1.2, .98, E, A);
    acro(0, 1.0, A - .5, 1.15); acro(-1.2, 1.0, E - 1, .9); acro(1.2, 1.0, E - 1, .9);
    const [bx, by] = globalThis.FOGO === 'B' ? [1.36, 1.14] : [1.46, 1.24]; for (const x of [-bx, bx]) brazier(x, by, 0, 8, MARBLE, false);
  },
  5(team, dark) {
    soil(1.7, { c: '#9c7c4c', k: .72 });
    // pódio alto
    box(-1.36, 1.36, -1.42, .9, 0, 5, LIME, true);
    box(-1.28, 1.28, -1.34, .84, 5, 20, MARBLE, true);
    box(-1.32, 1.32, -1.38, .88, 20, 24, MARBLE);
    const F = 24, T = 80, E = T + 16, A = E + 28;
    box(-.8, .8, -1.08, .26, F, T, LIME, true);
    { const M = K.face('L', -.8, .8, .26); portal(M, F, 26, 44); under(M, 0, M.len, T, 12, .34); }
    // uma fileira só: 6 na frente, com o vão do meio mais largo para a porta aparecer, e 5 na lateral
    for (const y of [-1.2, -.72, -.24, .24]) COL(1.14, y, F, T, .07);
    for (const x of [-1.14, -.8, -.46, .46, .8, 1.14]) COL(x, .72, F, T, .07);
    for (const x of [-.97, .97]) cloth(x - .163, x + .163, .8, T - 1, 30, team, dark, true);
    frieze(1.22, -1.32, .82, T);
    for (const [y0, y1] of [[.83, .83]]) pen([P(-1.28, y1 + .06, T + 16), P(1.28, y0 + .06, T + 16)], GOLD, 2);
    roof('y', -1.38, .84, -1.26, 1.26, E, A - E, { wall: '#d9c49a', trim: MARBLE, over: .04, back: .02 });
    pediment(1.26, .86, E, A);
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
