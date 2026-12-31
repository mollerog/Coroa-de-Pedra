// Casa grega, Eras I a V (amostra fora do jogo). Segue docs/arte/grecia-vistoria.md.
import * as K from '/js/render/build-kit.js';
import { enclosure } from '/js/render/egypt-homes.js';
import { ctx } from '/js/render/draw.js';
const { P, scene, shape, pen, beam, oval, tone, flat, lit, stones, under, soil, trace } = K;
const WHITE = '#ebe2cc', OCHRE = '#ddc59a', STONE = '#bfb29a', LIME = '#dcc79c', MARBLE = '#eee4cc', ROOF = '#bd7744', THATCH = '#c2a05e', WOOD = '#8a5a30', DARK = '#3a2418', GOLD = '#e9b93a';
// pedra de muro e base por era: II rústica cinza, III calcário ocre, IV calcário claro, V mármore
const BASE3 = '#d2b684', BASE4 = '#e4d5ae';
const lerp = (a, b, t) => a + (b - a) * t, EP = K.EDGE_PX;

export function walls(x0, x1, y0, y1, h0, h1, c, st) {
  for (const [side, a0, a1, at] of [['L', x0, x1, y1], ['R', y0, y1, x1]]) {
    const M = K.face(side, a0, a1, at), pts = [M(0, h0), M(M.len, h0), M(M.len, h1), M(0, h1)], ys = pts.map(p => p[1]);
    shape(pts, flat(c, lit(side), Math.min(...ys), Math.max(...ys)), st ? () => stones(M, 0, M.len, h0, h1, { row: 4.6, block: 9, all: .55 }) : null, 1.7);
  }
}
// duas águas retas, frontão rente à parede. axis 'y': cumeeira em y, frontão em +y; 'x': cumeeira em x, frontão em +x
export function roof(axis, a0, a1, b0, b1, h, H, o = {}) {
  const c = o.c || ROOF, e = o.over ?? .07, Q = (a, b, z) => axis === 'x' ? P(a, b, z) : P(b, a, z), bm = (b0 + b1) / 2;
  const A0 = a0 - (o.back ?? e), A1 = a1 + .02, B0 = b0 - e, B1 = b1 + e, len = (A1 - A0) * EP;
  const water = (b, k) => {
    const pts = [Q(A0, b, h), Q(A1, b, h), Q(A1, bm, h + H), Q(A0, bm, h + H)], ys = pts.map(p => p[1]);
    shape(pts, flat(c, k, Math.min(...ys), Math.max(...ys)), () => {
      const n = Math.max(2, Math.round(len / (o.thatch ? 3.4 : 6.5)));
      for (let i = 0; i <= n; i++) { const a = lerp(A0, A1, i / n); pen([Q(a, b, h), Q(a, bm, h + H)], o.thatch ? 'rgba(90,58,20,.45)' : 'rgba(70,30,14,.55)', o.thatch ? .8 : 1.2); if (!o.thatch) pen([Q(a + .04, b, h), Q(a + .04, bm, h + H)], 'rgba(255,224,185,.36)', .8); }
      if (o.thatch) for (const t of [.3, .65]) pen([Q(A0, lerp(b, bm, t), h + H * t), Q(A1, lerp(b, bm, t), h + H * t)], 'rgba(90,58,20,.55)', 1.3);
    }, 1.8);
  };
  water(B0, axis === 'x' ? .85 : 1.08); water(B1, axis === 'x' ? 1.05 : .9);
  const G = axis === 'x' ? 'R' : 'L', trim = o.trim || tone(c, .92);   // moldura no tom do próprio telhado (só nas casas)
  shape([Q(A1, B0, h), Q(A1, B1, h), Q(A1, bm, h + H)], tone(o.wall || WHITE, lit(G)), null, 1.4);
  beam([Q(A1, B0, h), Q(A1, bm, h + H), Q(A1, B1, h), Q(A1, B0, h)], 2.1, trim);
  beam([Q(A0, bm, h + H), Q(A1, bm, h + H)], 1.8, tone(c, .9));
  return { apex: Q((A0 + A1) / 2, bm, h + H) };
}
// muro do pátio: UMA peça, vertical, quina em meia-esquadria, rente às paredes da casa. left = fecha também o lado esquerdo
export function court(x0, x1, y0, y1, h, c, o = {}) {
  const t = .11, cap = tone(ROOF, 1.05), Y = y1 - t, X = x1 - t;
  y0 += .024;   // compensa meio traço: a ponta do muro cai em cima da quina da casa, sem dentinho
  const face = (side, a0, a1, at) => {
    const M = K.face(side, a0, a1, at), pts = [M(0, 0), M(M.len, 0), M(M.len, h), M(0, h)], ys = pts.map(p => p[1]);
    shape(pts, flat(c, lit(side), Math.min(...ys), Math.max(...ys)), () => stones(M, 0, M.len, 0, h, { row: 4.6, block: 9, all: .55 }), 1.6);
  };
  const top = pts => shape(pts.map(([x, y]) => P(x, y, h)), cap, null, 1.6);
  if (o.from !== undefined) {   // o lance depois do portão morre NA face dele
    face('L', o.from, x1, y1); face('R', y0, y1, x1);
    top([[o.from, Y], [X, Y], [X, y0], [x1, y0], [x1, y1], [o.from, y1]]);
    return;
  }
  if (o.left) face('R', y0, Y, x0 + t);
  if (!o.gap) {
    face('L', x0, x1, y1); face('R', y0, y1, x1);
    top([[x0, Y], [X, Y], [X, y0], [x1, y0], [x1, y1], [x0, y1]]);
    return;
  }
  const [g0, g1] = o.gap;
  face('L', x0, g0, y1); face('R', Y, y1, g0);
  top(o.left ? [[x0, y0], [x0 + t, y0], [x0 + t, Y], [g0, Y], [g0, y1], [x0, y1]] : [[x0, Y], [g0, Y], [g0, y1], [x0, y1]]);
  face('L', g1, x1, y1); face('R', y0, y1, x1);
  top([[g1, Y], [X, Y], [X, y0], [x1, y0], [x1, y1], [g1, y1]]);
}
// portão: trecho mais alto do próprio muro, com porta e capa de telha
function gate(g0, g1, y1, c, h = 19) {
  const y0 = y1 - .11, Y = y1;
  walls(g0, g1, y0, Y, 0, h, c);
  const M = K.face('L', g0, g1, Y); door(M, M.len / 2, 7.5, h - 4);
  // capa de telha reta, rente ao portão
  const a0 = g0, a1 = g1, b0 = y0, b1 = Y;
  walls(a0, a1, b0, b1, h, h + 3, ROOF);
  shape([P(a0, b0, h + 3), P(a1, b0, h + 3), P(a1, b1, h + 3), P(a0, b1, h + 3)], tone(ROOF, 1.08), () => { for (let i = 1; i < 5; i++) { const a = lerp(a0, a1, i / 5); pen([P(a, b0, h + 3), P(a, b1, h + 3)], 'rgba(70,30,14,.55)', 1); } }, 1.6);
}
// porta no CENTRO da parede M (ou em s), com marco e folhas de tábua
export function door(M, s, w, h) {
  const F = (d, z) => M(s + d, z);
  shape([F(-w / 2 - 2, 0), F(w / 2 + 2, 0), F(w / 2 + 2, h + 2.6), F(-w / 2 - 2, h + 2.6)], tone(LIME, 1.02 * lit(M.side)), null, 1.4);
  shape([F(-w / 2, 0), F(w / 2, 0), F(w / 2, h), F(-w / 2, h)], tone(WOOD, lit(M.side)), () => { for (const d of [-.25, .25]) pen([F(d * w, 0), F(d * w, h)], 'rgba(36,20,12,.45)', .7); pen([F(0, 0), F(0, h)], DARK, 1); }, 1.3);
  for (const d of [-1.4, 1.4]) oval(...F(d, h * .46), .8, .8, GOLD);
}
export function win(M, s, z, w = 6, h = 6) {
  const F = (d, y) => M(s + d, y);
  shape([F(-w / 2 - 1, z - 1), F(w / 2 + 1, z - 1), F(w / 2 + 1, z + h + 1), F(-w / 2 - 1, z + h + 1)], tone(WOOD, lit(M.side)), null, 1.1);
  shape([F(-w / 2, z), F(w / 2, z), F(w / 2, z + h), F(-w / 2, z + h)], '#2c1c14', () => pen([F(0, z), F(0, z + h)], tone(WOOD, 1.2), .9), .7);
}
// coluna dórica do padrão aprovado, em qualquer altura
export function column(x, y, h0, h1, r = .065, c = MARBLE) {
  const H = h1 - h0;
  K.lathe(x, y, [[h0, r], [h0 + H * .4, r * .95], [h1 - 3.6, r * .74], [h1 - 2, r * 1.1]], c, M => { for (const s of [-1.5, .4, 2]) pen([M(s, h0 + 1), M(s * .8, h1 - 4)], 'rgba(105,80,55,.42)', .7); }, 1.5);
  const q = r * 1.15, T = z => [P(x - q, y + q, z), P(x + q, y + q, z), P(x + q, y - q, z)];
  shape([...T(h1 - 2), ...T(h1).reverse()], tone(c, .95), null, 1.3);
}
export function amphora(x, y, k = 1) {
  const [a, b] = P(x, y);
  shape([[a - 1.2 * k, b], [a - 4 * k, b - 6 * k], [a - 3.2 * k, b - 10 * k], [a - 1.4 * k, b - 11.4 * k], [a - 1.6 * k, b - 14 * k], [a + 1.6 * k, b - 14 * k], [a + 1.4 * k, b - 11.4 * k], [a + 3.2 * k, b - 10 * k], [a + 4 * k, b - 6 * k], [a + 1.2 * k, b]], '#b4653a', () => { oval(a + 2.6 * k, b - 6 * k, 2 * k, 5 * k, '#8a4524'); pen([[a - 4 * k, b - 8 * k], [a + 4 * k, b - 8 * k]], '#3a2418', 1.6 * k); }, 1.5);
}
// palmeta no plano do frontão da frente (mesma do templo, menor)
export function acro(x, y, h, k) {
  const N = (u, v) => P(x + u * k / EP, y, h + v * k);
  for (const a of [-1.2, -.6, 0, .6, 1.2]) { const dx = Math.sin(a), dy = Math.cos(a), L = 7.6 - Math.abs(a) * 1.4, q = (d, o) => N(dx * d + dy * o, 1.4 + dy * d - dx * o); shape([q(1, -.5), q(L * .6, -1.2), q(L, 0), q(L * .6, 1.2), q(1, .5)], GOLD, null, .9); }
  shape([N(-3, 0), N(3, 0), N(2.2, 2), N(0, 2.9), N(-2.2, 2)], tone(GOLD, .9), null, 1);
}
const flagAt = (p, team, dark, gold) => K.pennant(p, 15, 11, team, dark, gold, 0);
const hang = (M, s, h, w, len, team, dark, gold) => K.cloth(M, s, h, w, len, team, dark, gold);

// ala esquerda das Eras III–V: cumeeira abaixo do beiral do fundo, termina NA parede do fundo
function wing(x0, x1, yb, yf, h, H, c, socle, o = {}) {
  if (socle) { walls(x0, x1, yb, yf, 0, 6, socle, true); walls(x0, x1, yb, yf, 6, h, c); } else walls(x0, x1, yb, yf, 0, h, c, o.stones);
  { const M = K.face('L', x0, x1, yf); win(M, M.len / 2, 6, 6, 6); }
  { const M = K.face('R', yb, yf, x1); door(M, M.len / 2, 9, h - 3); }
  roof('y', yb, yf, x0, x1, h, H, { back: 0, wall: c, trim: o.trim });
}
function jars(x, y) { amphora(x, y, .9); amphora(x + .2, y - .03, .7); }

// telhado de quatro águas da torre
function hip(x0, x1, y0, y1, h, H) {
  const e = .07, a = x0 - e, b = x1 + e, c = y0 - e, d = y1 + e, top = P((x0 + x1) / 2, (y0 + y1) / 2, h + H);
  for (const [p, q, k] of [[[a, c], [b, c], .8], [[a, c], [a, d], 1.1], [[b, c], [b, d], .88], [[a, d], [b, d], 1.06]]) {
    const A = P(p[0], p[1], h), B = P(q[0], q[1], h), ys = [A[1], B[1], top[1]];
    shape([A, B, top], flat(ROOF, k, Math.min(...ys), Math.max(...ys)), () => { for (let i = 1; i < 6; i++) pen([[lerp(A[0], B[0], i / 6), lerp(A[1], B[1], i / 6)], top], 'rgba(70,30,14,.5)', 1); }, 1.7);
  }
  oval(top[0], top[1], 2.2, 2.2, tone(ROOF, .9));
}
// palmeta no plano do frontão da direita
export function acroR(x, y, h, k) {
  const N = (u, v) => P(x, y - u * k / EP, h + v * k);
  for (const a of [-1.2, -.6, 0, .6, 1.2]) { const dx = Math.sin(a), dy = Math.cos(a), L = 7.6 - Math.abs(a) * 1.4, q = (d, o) => N(dx * d + dy * o, 1.4 + dy * d - dx * o); shape([q(1, -.5), q(L * .6, -1.2), q(L, 0), q(L * .6, 1.2), q(1, .5)], GOLD, null, .9); }
  shape([N(-3, 0), N(3, 0), N(2.2, 2), N(0, 2.9), N(-2.2, 2)], tone(GOLD, .9), null, 1);
}
const CASA = {
  // I: casa de barro sobre pedra, palha, forno de barro e lenha no terreiro
  1(team, dark) {
    soil(1.02, { c: '#8a6c42' });
    const x0 = -.66, x1 = .5, yb = -.66, yf = .08, h = 20;
    walls(x0, x1, yb, yf, 0, 6, STONE, true); walls(x0, x1, yb, yf, 6, h, OCHRE);
    { const M = K.face('L', x0, x1, yf); door(M, M.len / 2, 11, 16); under(M, 0, M.len, h, 6, .3); }
    { const M = K.face('R', yb, yf, x1); win(M, M.len / 2, 9, 6, 6); }
    const r = roof('x', x0, x1, yb, yf, h, 17, { c: THATCH, thatch: true, wall: OCHRE, trim: '#a8804a', over: .09 });
    // forno de barro
    K.lathe(-.5, .56, [[0, .2], [5, .19], [9, .13], [11, .04]], '#b98a62', null, 1.6);
    shape([P(-.5, .76), P(-.4, .73), P(-.4, .73, 5), P(-.45, .755, 6.5), P(-.5, .76, 5)], DARK, null, .8);
    for (const [y, z] of [[.34, 0], [.48, 0], [.41, 3.4]]) K.log([...P(.44, y, z + 2)], [...P(.76, y, z + 2)], 2.2);
    jars(.72, -.14);
    flagAt([r.apex[0], r.apex[1] - 1], team, dark);
  },
  // II: casa de telha sobre base de pedra, com o primeiro pátio murado (entrada aberta)
  2(team, dark) {
    soil(1.04, { c: '#8a6c42' });
    const x0 = -.78, x1 = .78, yb = -.8, yf = -.14, h = 23;
    walls(x0, x1, yb, yf, 0, 7, STONE, true); walls(x0, x1, yb, yf, 7, h, WHITE);
    { const M = K.face('L', x0, x1, yf); door(M, M.len / 2, 11, 18); for (const t of [.2, .8]) win(M, M.len * t, 11, 6, 6); under(M, 0, M.len, h, 6, .3); }
    { const M = K.face('R', yb, yf, x1); win(M, M.len / 2, 11, 6, 6); }
    const r = roof('x', x0, x1, yb, yf, h, 12, { wall: WHITE });
    court(x0, x1, yf, .76, 9, STONE, { left: true, gap: [-.2, .24] });
    jars(-.52, .08);   // depois do muro: o vaso fica NA FRENTE dele
    flagAt([r.apex[0], r.apex[1] - 1], team, dark);
  },
  // III: duas alas e pátio fechado por muro com portão
  3(team, dark) {
    soil(1.06, { c: '#8a6c42' });
    walls(-.9, .9, -.9, -.36, 0, 6, BASE3, true); walls(-.9, .9, -.9, -.36, 6, 29, WHITE);
    { const M = K.face('L', -.9, .9, -.36); for (const t of [.5, .76]) win(M, M.len * t, 16, 6, 6); }
    { const M = K.face('R', -.9, -.36, .9); win(M, M.len / 2, 16, 6, 6); }
    roof('x', -.9, .9, -.9, -.36, 29, 11);
    wing(-.9, -.34, -.36, .82, 16, 10, WHITE, BASE3);
    jars(.08, -.15);
    court(-.34, .9, -.36, .82, 11, BASE3);
    gate(.3, .6, .82, BASE3);
    court(-.34, .9, -.36, .82, 11, BASE3, { from: .6 });
    K.standard(-.99, .97, 36, { team, dark }, false, 8, 16);
  },
  // IV: casa de pátio com torre (pyrgos) no canto do fundo
  4(team, dark) {
    soil(1.08, { c: '#8a6c42' });
    walls(-.9, .3, -.9, -.36, 0, 6, BASE4, true); walls(-.9, .3, -.9, -.36, 6, 34, WHITE);
    { const M = K.face('L', -.9, .3, -.36); for (const x of [-.2, .06]) { win(M, (x + .9) * EP, 23, 6, 6.5); win(M, (x + .9) * EP, 9, 6, 6); } }
    roof('x', -.9, .3, -.9, -.36, 34, 11, { over: .05 });
    // torre
    walls(.3, .9, -.9, -.3, 0, 6, BASE4, true); walls(.3, .9, -.9, -.3, 6, 56, BASE4, true);
    { const M = K.face('L', .3, .9, -.3); win(M, M.len / 2, 42, 6, 8); win(M, M.len / 2, 25, 5, 6); }
    { const M = K.face('R', -.9, -.3, .9); win(M, M.len / 2, 42, 6, 8); hang(M, M.len / 2, 34, 9, 16, team, dark); }
    hip(.3, .9, -.9, -.3, 56, 15);
    wing(-.9, -.34, -.36, .82, 16, 10, WHITE, BASE4);
    jars(.02, -.14);
    court(-.34, .9, -.3, .82, 11, BASE4, {});
    gate(.3, .6, .82, BASE4);
    court(-.34, .9, -.3, .82, 11, BASE4, { from: .6 });
  },
  // V: mansão de mármore ocupando o lote inteiro: sobrado, colunata, ala e pátio fechado por mureta no limite
  5(team, dark) {
    soil(1.12, { c: '#8a6c42' });
    K.pad(1, '#d9cdb0', 0, 1.6);
    for (let i = -5; i <= 7; i++) for (let j = -4; j <= 7; j++) { const u = i * .125, v = j * .125; if (u < -.62 || u > .8 || v < -.42 || v > .8 || (i + j) % 2) continue; trace([P(u, v), P(u + .125, v), P(u + .125, v + .125), P(u, v + .125)]); ctx.fillStyle = 'rgba(120,86,52,.4)'; ctx.fill(); }
    walls(-1, 1, -1, -.42, 0, 57, MARBLE);
    { const M = K.face('L', -1, 1, -.42); door(M, (.19 + 1) * EP, 14, 24); for (const x of [-.66, -.24, .18, .6]) win(M, (x + 1) * EP, 44, 6, 8); }
    { const M = K.face('R', -1, -.42, 1); win(M, M.len / 2, 44, 6, 8); hang(M, M.len / 2, 36, 10, 18, team, dark, true); }
    roof('x', -1, 1, -1, -.42, 57, 13, { wall: MARBLE, over: .05 });
    acroR(1.03, -.71, 70.5, 1); acroR(1.03, -1.01, 57.5, .72); acroR(1.03, -.41, 57.5, .72);
    wing(-1, -.6, -.42, 1, 14, 9, MARBLE, null);
    for (const px of [-.46, .13, .86]) column(px, -.12, 0, 30, .062);
    walls(-.6, 1, -.2, -.06, 30, 34, MARBLE);
    { const y0 = -.42, y1 = -.03, pts = [P(-.62, y1, 34), P(1.02, y1, 34), P(1.02, y0, 41), P(-.62, y0, 41)];
      shape(pts, tone(ROOF, 1.02), () => { for (let i = 0; i <= 14; i++) { const a = lerp(-.62, 1.02, i / 14); pen([P(a, y1, 34), P(a, y0, 41)], 'rgba(70,30,14,.55)', 1.2); } }, 1.8); }
    K.lathe(.0, .46, [[0, .17], [4, .19], [5, .19]], MARBLE, null, 1.5); K.lid(.0, .46, .13, 5, '#6fb4c9', 1.2);
    for (const [x, y] of [[.56, .3]]) { amphora(x, y, .75); K.bush(...P(x, y, 13), 6); }
    court(-.6, 1, -.42, 1, 7, MARBLE, { gap: [.0, .42] });
  },
};
export function casa(b, era, team, dark) { scene(b, () => CASA[era](team, dark), 1); }
