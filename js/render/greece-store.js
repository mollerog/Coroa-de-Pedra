// Depósito grego (2x2), primeira rodada: só volumes, nas cores de cada era da Base
import * as K from './build-kit.js';
import { ctx } from './draw.js';
import { TEAM_COLORS, TEAM_COLORS_DARK } from '../config.js';
let TEAM, DARK_T;   // cores do time de quem está sendo desenhado
import { walls, column, door, win, roof, amphora, acro, acroR } from './greece-casa.js';
const { P, scene, shape, pen, oval, tone, flat, lit, soil } = K;
const lerp = (a, b, t) => a + (b - a) * t;
const OCHRE = '#ddc59a', STONE = '#bfb29a', WHITE = '#ebe2cc', B3 = '#d2b684', B4 = '#e4d5ae', MARBLE = '#eee4cc', ROOF = '#bd7744', THATCH = '#c2a05e', WOOD = '#8a5a30';
// água única: sai da parede (w0, h1) e desce até a frente (w1, h0). eixo 'y' = parede de fundo; 'x' = parede lateral
function agua(axis, a0, a1, w0, w1, h1, h0, c = ROOF) {
  const Q = (a, w, h) => axis === 'y' ? P(a, w, h) : P(w, a, h), pts = [Q(a0, w1, h0), Q(a1, w1, h0), Q(a1, w0, h1), Q(a0, w0, h1)], ys = pts.map(p => p[1]), T = c === THATCH;
  shape(pts, flat(c, axis === 'y' ? 1.02 : .9, Math.min(...ys), Math.max(...ys)), () => { for (let a = a0; a <= a1; a += T ? .1 : .18) pen([Q(a, w1, h0), Q(a, w0, h1)], T ? 'rgba(90,58,20,.5)' : 'rgba(70,30,14,.55)', T ? .8 : 1.2); }, 1.8);
  shape([Q(a0, w1, h0), Q(a1, w1, h0), Q(a1, w1, h0 - 2.5), Q(a0, w1, h0 - 2.5)], tone(c, .8), null, 1.2);
}
const post = (x, y, h) => K.lathe(x, y, [[0, .05], [h, .045]], WOOD, null, 1.4);
// vaso de guardar (cerâmica clara): bojo com volume, faixas pintadas, boca e duas alças
export const sack = (x, y, k = 1) => {
  const [a, b] = P(x, y), q = (dx, dy) => [a + dx * k, b - dy * k];
  for (const d of [-1, 1]) { const alca = [q(d * 1.8, 12.4), q(d * 4.6, 13), q(d * 6.4, 11), q(d * 6, 8.6), q(d * 4, 7.6)]; pen(alca, '#2a1a12', 2.5 * k); pen(alca, '#c2935a', 1.1 * k); }
  K.lathe(x, y, [[0, .065 * k], [1.5 * k, .085 * k], [6 * k, .132 * k], [9 * k, .112 * k], [11 * k, .062 * k], [12.6 * k, .06 * k], [14 * k, .085 * k]], '#d6b47c', M => {
    for (const [h, w, c] of [[3.6, 1.4, '#8a4f2a'], [7.4, 2.2, '#8a4f2a'], [8.9, .7, '#3a2418']]) pen([-5.6, -3, 0, 3, 5.6].map(t => M(t, h * k)), c, w * k);
    pen([M(-3.2, 5.4 * k), M(-3, 8.6 * k)], 'rgba(255,240,205,.5)', 1 * k);   // brilho
  }, 1.5);
  oval(...q(0, 14), 3.8 * k, 1.7 * k, '#e2c592', 1.2); oval(...q(0, 14), 2.4 * k, .9 * k, '#4a2c18');
};
const logs = (x, y) => { for (const [dy, z] of [[0, 2], [.13, 2], [.065, 5.6]]) K.log(P(x, y + dy, z), P(x + .38, y + dy, z), 2.3); };
// pedra talhada: fosca, arestas meio gastas, talhe de cinzel e um veio; duas lascas no chão
const bloco = (x, y) => {
  const w = .23, d = .2, h = 9, X = x + w, Y = y + d, C = '#b7a78b';
  const A = P(x, Y, .8), B = P(X - .015, Y, 0), C2 = P(X, Y - .02, .5), D = P(X, y, .4);
  const E = P(x, Y - .012, h - .5), F = P(X - .012, Y - .012, h), G = P(X, y + .012, h - .7), H = P(x + .015, y + .01, h + .3);
  const talhe = (p, list, c) => { for (const [u, v, du, dv] of list) pen([P(...p(u, v)), P(...p(u + du, v + dv))], c, 1); };
  shape([A, B, F, E], tone(C, .98), () => {
    talhe((u, v) => [x + w * u, Y, h * v], [[.12, .72, .16, -.2], [.24, .8, .14, -.18], [.62, .34, .14, -.18], [.74, .4, .12, -.16]], 'rgba(75,55,32,.38)');
    pen([P(x, Y, h * .42), P(x + w * .34, Y, h * .36), P(x + w * .5, Y, h * .5), P(x + w, Y, h * .44)], 'rgba(120,92,58,.3)', 1.4);
  }, 1.5);
  shape([B, C2, D, G, F], tone(C, .74), () => {
    talhe((u, v) => [X, Y - d * u, h * v], [[.2, .75, .14, -.2], [.34, .82, .12, -.18], [.6, .4, .12, -.18]], 'rgba(45,32,18,.34)');
    pen([P(X, Y, h * .44), P(X, Y - d * .5, h * .54), P(X, y, h * .42)], 'rgba(70,52,30,.28)', 1.4);
  }, 1.5);
  shape([E, F, G, H], tone(C, 1.14), () => talhe((u, v) => [x + w * u, y + d * v, h], [[.2, .3, .12, .1], [.55, .6, .14, .08], [.7, .24, .08, .1]], 'rgba(110,90,62,.36)'), 1.4);
  for (const [dx, dy, r] of [[w + .03, d - .03, 1.7], [w + .07, d - .12, 1]]) {
    const [a, b] = P(x + dx, y + dy);
    shape([[a - r * 1.5, b], [a - r * .4, b - r * 1.5], [a + r * 1.4, b - r * .5], [a + r * .6, b + r * .5]], tone(C, .92), null, 1.1);
  }
};
// lingote: base maior que o topo, com o topo afundado e brilho
const lingote = (x, y, z) => {
  const w = .2, d = .085, h = 4.4, i = .022, GOLD = '#e9b93a';
  const B = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]].map(([a, b]) => P(a, b, z));
  const T = [[x + i, y + i], [x + w - i, y + i], [x + w - i, y + d - i], [x + i, y + d - i]].map(([a, b]) => P(a, b, z + h));
  shape([B[3], B[2], T[2], T[3]], tone(GOLD, .96), null, 1.1);
  shape([B[2], B[1], T[1], T[2]], tone(GOLD, .72), null, 1.1);
  shape(T, tone(GOLD, 1.18), null, 1.1);
  pen([P(x + i + .02, y + d / 2, z + h), P(x + w - i - .02, y + d / 2, z + h)], 'rgba(190,130,20,.8)', 1.1);
  pen([T[3], T[2]], '#fff3c4', .9);
};
// um telhado só dobrando no canto: (o, o) é o canto de fora, i a face de dentro
function lroof(o0, i0, ex, ey, ix, h, H, wall) {
  const e = .07, m = (o0 + i0) / 2, mx = (o0 + ix) / 2, o = o0 - e, i = i0 + e, j = ix + e, a = ex + .02, b = ey + .02, R = h + H;
  const water = (pts, k, axis) => {
    const sp = pts.map(p => P(...p)), ys = sp.map(p => p[1]);
    shape(sp, flat(ROOF, k, Math.min(...ys), Math.max(...ys)), () => {
      const eave = axis === 'x' ? pts[0][1] : pts[pts.length - 1][0], ridge = axis === 'x' ? m : mx;
      for (let t = o; t <= (axis === 'x' ? a : b); t += .2) pen([axis === 'x' ? P(t, eave, h) : P(eave, t, h), axis === 'x' ? P(t, ridge, R) : P(ridge, t, R)], 'rgba(70,30,14,.55)', 1.2);
    }, 1.8);
  };
  water([[o, o, h], [a, o, h], [a, m, R], [mx, m, R]], .85, 'x');
  water([[o, o, h], [mx, m, R], [mx, b, R], [o, b, h]], 1.08, 'y');
  water([[j, i, h], [a, i, h], [a, m, R], [mx, m, R]], 1.05, 'x');
  water([[mx, m, R], [mx, b, R], [j, b, h], [j, i, h]], .9, 'y');
  for (const [tri, side] of [[[P(a, o, h), P(a, i, h), P(a, m, R)], 'R'], [[P(o, b, h), P(j, b, h), P(mx, b, R)], 'L']]) {
    shape(tri, tone(wall, lit(side)), null, 1.4); K.beam([tri[0], tri[2], tri[1], tri[0]], 2.1, tone(ROOF, .92));
  }
  K.beam([P(a, m, R), P(mx, m, R), P(mx, b, R)], 1.8, tone(ROOF, .9));
  pen([P(mx, m, R), P(j, i, h)], 'rgba(60,25,12,.8)', 1.8);
}
const laje = (x0, x1, y0, y1, z, hh, c) => { walls(x0, x1, y0, y1, z, z + hh, c); shape([P(x0, y0, z + hh), P(x1, y0, z + hh), P(x1, y1, z + hh), P(x0, y1, z + hh)], tone(c, 1.05), null, 1.4); };
// colunas em L: as da ala dos fundos e, espelhadas, as da ala do lado (a do canto uma vez só), de trás para a frente
const colunasL = xs => [...xs.map(x => [x, -.1]), ...xs.slice(1).map(x => [-.1, x])].sort((a, b) => a[0] + a[1] - b[0] - b[1]);
const beirais = (z0, z1, c) => { walls(-.1, .92, -.17, -.03, z0, z1, c); walls(-.17, -.03, -.1, .92, z0, z1, c); };
// pátio: a mercadoria e o ouro à vista
function patio(z) {
  ctx.save(); ctx.translate(0, -z);   // tudo assentado em cima do piso, nunca atravessando o degrau
  for (const [dx, dy, k] of [[0, 0, 0], [0, .115, 0], [.004, .058, 4.4]]) lingote(.3 + dx, .15 + dy, k);
  for (const [x, y, k] of [[.7, .24, .9], [.82, .4, .75]]) amphora(x, y, k);
  logs(.08, .66); bloco(.66, .68); sack(.14, .36, .9);
  ctx.restore();
}
// frontãozinho cruzado: nasce na beirada da galeria e a cumeeira entra no telhado de trás (encontro em rincão)
function empena(cx, w, yf, z, H, wall) {
  const A = P(cx, yf, z + H), B = P(cx, -.29, z + H);
  for (const [d, k] of [[-1, 1.1], [1, .86]]) {
    const q = [P(cx + d * w, yf, z), A, B, P(cx + d * w * .36, -.17, z + 9)], ys = q.map(p => p[1]);
    shape(q, flat(ROOF, k, Math.min(...ys), Math.max(...ys)), () => { for (let y = yf - .08; y > -.3; y -= .1) pen([P(cx, y, z + H), P(cx + d * w, y, z)], 'rgba(70,30,14,.55)', 1.2); }, 1.7);
  }
  const tri = [P(cx - w, yf, z), P(cx + w, yf, z), A];
  shape(tri, tone(wall, lit('L')), null, 1.4);
  K.beam([tri[0], tri[2], tri[1], tri[0]], 2.1, tone(ROOF, .92));
  K.beam([A, B], 1.8, tone(ROOF, .9));
}
const XS = [-.1, .24, .9];   // colunas das galerias das Eras IV e V
// porta das Eras IV e V: assenta no piso (não no chão lá embaixo), baixa e com verga, para a parede aparecer em volta
export function porta(M, piso, c, folha) {
  const N = (s, z) => M(s, z + piso), s = M.len / 2; N.len = M.len; N.side = M.side;
  door(N, s, 12, 20);
  shape([N(s - 6, 0), N(s + 6, 0), N(s + 6, 20), N(s - 6, 20)], tone(folha, lit(M.side)), () => pen([N(s, 0), N(s, 20)], '#3a2418', 1.1), 1.3);
  for (const d of [-3.6, -1.4, 1.4, 3.6]) for (const z of [5, 15]) oval(...N(s + d, z), .75, .75, '#e9b93a');
  shape([N(s - 10, 22.6), N(s + 10, 22.6), N(s + 10, 26), N(s - 10, 26)], tone(c, lit(M.side) * 1.08), null, 1.2);
}
// desenha de trás para a frente: cada item é [x, y, função]
const porProfundidade = itens => itens.sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(([x, y, f]) => f(x, y));
// janela com verga e peitoril, no material da era
export function janela(M, s, z, w, h, t) {
  win(M, s, z, w, h);
  for (const [y, e, th] of [[z + h + 1, 2.4, 2.2], [z - 3, 1.8, 1.8]]) shape([M(s - w / 2 - e, y), M(s + w / 2 + e, y), M(s + w / 2 + e, y + th), M(s - w / 2 - e, y + th)], tone(t, lit(M.side)), null, 1);
}
export const verga = (M, s, z, w, t) => shape([M(s - w / 2, z), M(s + w / 2, z), M(s + w / 2, z + 3.2), M(s - w / 2, z + 3.2)], tone(t, lit(M.side)), null, 1.2);
// triglifos: pares de riscos no friso, ao longo de uma face
export const friso = (M, z, ink) => { for (let s = 4; s < M.len - 3; s += 8) for (const d of [-1.3, 1.3]) pen([M(s + d, z), M(s + d, z + 3)], ink, 1); };
const DEP = {
  1() {
    soil(1.02, { c: '#8a6c42' });
    walls(-.86, .86, -.8, -.7, 0, 35, OCHRE);
    { const M = K.face('L', -.86, .86, -.7); for (let s = 2; s < M.len; s += M.len / 4 - .5) pen([M(s, 0), M(s, 35)], '#7a5532', 2.2); }
    porProfundidade([...[-.75, .75].flatMap(x => [[x, -.3, (a, b) => post(a, b, 29)], [x, .02, (a, b) => post(a, b, 26)]]),
      [-.45, -.45, sack], [-.2, -.5, (a, b) => sack(a, b, .85)], [.35, -.45, (a, b) => amphora(a, b, .9)], [.55, -.42, (a, b) => amphora(a, b, .75)]]);
    agua('y', -.86, .86, -.8, .08, 36, 28, THATCH);
    logs(-.7, .48); sack(.5, .5); bloco(.62, .1);
    K.pennant(P(0, -.8, 37), 17, 13, TEAM, DARK_T, false, 0);
  },
  2() {
    soil(1.04, { c: '#8a6c42' });
    const x0 = -.85, x1 = .35, y0 = -.8, y1 = .05, h = 26;
    walls(x0, x1, y0, y1, 0, 7, STONE, true); walls(x0, x1, y0, y1, 7, h, WHITE);
    { const M = K.face('L', x0, x1, y1); door(M, M.len / 2, 17, 19); verga(M, M.len / 2, 21.5, 25, '#9a7146'); }
    const r = roof('y', y0, y1, x0, x1, h, 13, { wall: WHITE });
    porProfundidade([[.82, y0 + .05, (a, b) => post(a, b, 15)], [.82, y1 - .05, (a, b) => post(a, b, 15)],
      [.55, -.55, sack], [.6, -.3, (a, b) => amphora(a, b, .9)], [.62, -.1, (a, b) => amphora(a, b, .75)]]);
    agua('x', y0 - .03, y1 + .03, x1, .9, 22, 16);
    logs(-.75, .5); bloco(.3, .45); bloco(.55, .52); sack(.75, .3, .85);
    K.pennant([r.apex[0], r.apex[1] - 1], 17, 13, TEAM, DARK_T, false, 0);
  },
  3() {
    soil(1.06, { c: '#8a6c42' });
    const x0 = -.9, x1 = .9, y0 = -.88, y1 = -.22, h = 45;
    walls(x0, x1, y0, y1, 0, h, B3, true);
    { const M = K.face('L', x0, x1, y1); door(M, M.len / 2, 20, 25); verga(M, M.len / 2, 28, 28, tone(B3, 1.08)); }
    { const M = K.face('R', y0, y1, x1); janela(M, M.len / 2, 28, 7, 8, tone(B3, 1.08)); }
    roof('x', x0, x1, y0, y1, h, 14, { wall: B3 });
    sack(-.78, -.06); amphora(.5, -.03, .85); amphora(.7, -.02, .7);
    for (const x of [x0 + .07, -.34, .34, x1 - .07]) column(x, .1, 0, 31, .07, B3);
    walls(x0, x1, .02, .18, 31, 35, B3); friso(K.face('L', x0, x1, .18), 31.5, tone(B3, .6));
    agua('y', x0 - .07, x1 + .07, -.17, .22, 44, 35);
    empena(0, .42, .24, 35, 14, B3);
    K.standard(-.93, .55, 44, { team: TEAM, dark: DARK_T }, false, 9, 18);
    logs(-.55, .66); bloco(.45, .62); bloco(.7, .56); sack(.05, .68);
  },
  4() {
    soil(1.12, { c: '#8a6c42' });
    laje(-1, 1, -1, 1, 0, 4, B4);
    // um andar só, em L: duas alas largas sob um telhado só, com a galeria afastada da parede
    const h = 52;
    walls(-.97, .92, -.97, -.45, 4, h, B4, true);
    { const M = K.face('R', -.97, -.45, .92); janela(M, M.len / 2, 38, 8, 9, tone(B4, 1.06)); K.cloth(M, M.len / 2, 32, 8, 20, TEAM, DARK_T, false); }
    walls(-.97, -.45, -.45, .92, 4, h, B4, true);
    { const M = K.face('L', -.97, -.45, .92); janela(M, M.len / 2, 38, 8, 9, tone(B4, 1.06)); K.cloth(M, M.len / 2, 32, 8, 20, TEAM, DARK_T, false); }
    for (const side of ['L', 'R']) { const M = K.face(side, -.45, .92, -.45); porta(M, 4, B4, '#96692f'); }
    for (const [x, y] of colunasL(XS)) column(x, y, 4, h - 5, .052, B4);
    beirais(h - 5, h, B4);
    friso(K.face('L', -.1, .92, -.03), h - 4, tone(B4, .6)); friso(K.face('R', -.1, .92, -.03), h - 4, tone(B4, .55));
    lroof(-.97, -.03, .92, .92, -.03, h, 16, B4);
    patio(4);
  },
  5() {
    soil(1.14, { c: '#8a6c42' }); K.pad(1, '#d9cdb0', 0, 1.6);
    laje(-1, 1, -1, 1, 0, 4, MARBLE); laje(-.99, .99, -.99, .99, 4, 4, MARBLE);
    const b = 8, h = 54, H2 = 92, GOLD = '#e9b93a';
    for (let t = -.66; t < .9; t += .33) { pen([P(t, -.03, 8), P(t, .99, 8)], 'rgba(120,100,70,.28)', .9); pen([P(-.03, t, 8), P(.99, t, 8)], 'rgba(120,100,70,.28)', .9); }
    // ala dos fundos, de dois andares (sem pilar em cima)
    walls(-.97, .92, -.97, -.45, b, H2, MARBLE, true);
    { const M = K.face('R', -.97, -.45, .92); janela(M, M.len / 2, 68, 9, 12, MARBLE); K.cloth(M, M.len / 2, 46, 9, 28, TEAM, DARK_T, true); }
    { const M = K.face('L', -.45, .92, -.45); porta(M, 8, MARBLE, '#a9782f'); }
    { const M = K.face('L', -.97, .92, -.45); for (const x of [-.65, -.03, .59]) janela(M, (x + .97) * K.EDGE_PX, 72, 9, 12, MARBLE); }
    for (const x of XS) column(x, -.1, b, h - 5, .052, MARBLE);
    walls(-.45, .92, -.45, -.03, h - 5, h, MARBLE);
    shape([P(-.45, -.45, h), P(.92, -.45, h), P(.92, -.03, h), P(-.45, -.03, h)], tone(MARBLE, 1.04), null, 1.4);   // terraço sobre a galeria
    pen([P(-.1, -.03, h - 2.5), P(.92, -.03, h - 2.5)], GOLD, 2.2);
    { const M = K.face('L', -.97, .92, -.45); pen([M(0, H2 - 3), M(M.len, H2 - 3)], GOLD, 2.2); }
    roof('x', -.97, .92, -.97, -.45, H2, 19, { wall: MARBLE });
    for (const [y, z, k] of [[-.71, H2 + 19, 1], [-1.0, H2 + 1, .75], [-.42, H2 + 1, .75]]) acroR(.95, y, z, k);
    // ala térrea do lado, encostada no sobrado
    walls(-.97, -.45, -.45, .92, b, h, MARBLE, true);
    { const M = K.face('L', -.97, -.45, .92); K.cloth(M, M.len / 2, 46, 9, 28, TEAM, DARK_T, true); }
    { const M = K.face('R', -.45, .92, -.45); porta(M, 8, MARBLE, '#a9782f'); }
    for (const y of XS) column(-.1, y, b, h - 5, .052, MARBLE);
    walls(-.17, -.03, -.1, .92, h - 5, h, MARBLE); pen([P(-.03, -.03, h - 2.5), P(-.03, .92, h - 2.5)], GOLD, 2.2);
    roof('y', -.45, .92, -.97, -.03, h, 16, { wall: MARBLE });
    for (const [x, z, k] of [[-.5, h + 16, 1], [-1.0, h + 1, .75], [0, h + 1, .75]]) acro(x, .95, z, k);
    patio(8);
  },
};
export function deposito(b, era) { TEAM = TEAM_COLORS[b.team]; DARK_T = TEAM_COLORS_DARK[b.team]; scene(b, () => DEP[era]()); }
