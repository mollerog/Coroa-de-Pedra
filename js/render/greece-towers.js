// Torre e Torre de vigia gregas (1x1), Eras II–V. Cópia de docs/arte/originais/grecia/torres.js e torre-det.js (branch arte/grecia).
import * as K from './build-kit.js';
import { walls, column, roof, door, acro } from './greece-casa.js';
import { janela, verga, friso } from './greece-store.js';
import { TEAM_COLORS, TEAM_COLORS_DARK } from '../config.js';
const { P, scene, shape, pen, beam, oval, tone, flat, lit, stones, soil, lathe, lid } = K;
const STONE = '#bfb29a', WHITE = '#ebe2cc', B3 = '#d2b684', B4 = '#e4d5ae', MARBLE = '#eee4cc', ROOF = '#bd7744', WOOD = '#8a5a30', PLANK = '#a8743f', DARK = '#2c1c14', GOLD = '#e9b93a', BRONZE = '#9a6a2c';
const lerp = (a, b, t) => a + (b - a) * t;
const top = (w, z, c) => shape([P(-w, -w, z), P(w, -w, z), P(w, w, z), P(-w, w, z)], c, null, 1.4);
export const caixa = (w, z0, z1, c, st) => { walls(-w, w, -w, w, z0, z1, c, st); top(w, z1, tone(c, 1.08)); };
// corpo quadrado em talude
function talude(w0, w1, h0, h1, c) {
  for (const side of ['L', 'R']) {
    const M = (s, h) => { const w = lerp(w0, w1, (h - h0) / (h1 - h0)), t = w * (2 * s / M.len - 1); return side === 'L' ? P(t, w, h) : P(w, -t, h); };
    M.len = 2 * w0 * K.EDGE_PX; M.side = side;
    const pts = [M(0, h0), M(M.len, h0), M(M.len, h1), M(0, h1)], ys = pts.map(p => p[1]);
    shape(pts, flat(c, lit(side), Math.min(...ys), Math.max(...ys)), () => stones(M, 0, M.len, h0, h1, { row: 5.2, block: 10, all: .55 }), 1.8);
  }
}
export const face = (side, w) => K.face(side, -w, w, w);
function hip(w, h, H) {
  const t = P(0, 0, h + H);
  for (const [p, q, k] of [[[-w, -w], [w, -w], .8], [[-w, -w], [-w, w], 1.1], [[w, -w], [w, w], .88], [[-w, w], [w, w], 1.06]]) {
    const A = P(p[0], p[1], h), B = P(q[0], q[1], h), ys = [A[1], B[1], t[1]];
    shape([A, B, t], flat(ROOF, k, Math.min(...ys), Math.max(...ys)), () => { for (let i = 1; i < 6; i++) pen([[lerp(A[0], B[0], i / 6), lerp(A[1], B[1], i / 6)], t], 'rgba(70,30,14,.5)', 1); }, 1.7);
  }
  oval(t[0], t[1], 2.4, 2.4, tone(ROOF, .9), 1.2);
}
// ameias largas em volta do terraço; `dentro` fica no piso, atrás das da frente
function ameias(w, z, mh, c, dentro) {
  const t = .13, pos = [-w, -t / 2, w - t], back = [], fore = [];
  for (const y of pos) for (const x of pos) if (x !== pos[1] || y !== pos[1]) if (x === pos[0] || y === pos[0] || x === pos[2] || y === pos[2]) (x === pos[2] || y === pos[2] ? fore : back).push([x, y]);
  const put = ([x, y]) => { walls(x, x + t, y, y + t, z, z + mh, c); shape([P(x, y, z + mh), P(x + t, y, z + mh), P(x + t, y + t, z + mh), P(x, y + t, z + mh)], tone(c, 1.12), null, 1.2); };
  const ord = l => l.sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(put);
  ord(back); dentro && dentro(); ord(fore);
}
const porta = (w, W, H, piso = 0) => { const M = face('L', w); door(piso ? Object.assign((s, z) => M(s, z + piso), M) : M, M.len / 2, W, H); };

// ---------- Vigia: redonda, fina e alta ----------
const tambor = (r0, r1, h0, h1, c, row = 5) => lathe(0, 0, [[h0, r0], [h1, r1]], c, m => stones(m, -m.a, m.a, h0, h1, { row, block: 9, all: .55 }), 1.8);
let T = null;   // cores do time no desenho detalhado (null = só volumes)
const bronze = (M, s, W, H) => { const q = (w, h, c, ln) => shape([M(s - w / 2, 0), M(s + w / 2, 0), M(s + w / 2, h), M(s - w / 2, h)], c, null, ln);
  q(W + 3.6, H + 2.6, '#dcc79c', 1.4); q(W, H, '#9a6a2c', 1.2); pen([M(s, 0), M(s, H)], DARK, 1); for (const u of [.25, .5, .75]) for (const d of [-.25, .25]) oval(...M(s + d * W, H * u), .8, .8, GOLD); };
function portaRedonda(r, h0, h1, c, W = 6.5, H = 13) {
  const m = tambor(r, r * .98, h0, h1, c); const M = Object.assign((s, z) => m(s, z + h0), { side: 'L' }); (T && h0 >= 6 ? bronze : door)(M, m.at('L') * .8, W, H); return m;
}
// janela na parede redonda: moldura, verga e peitoril seguem a curva
function janelaRedonda(m, s0, z, w, h, c) {
  const faixa = (a, b, z0, z1, cor, ln) => { const xs = Array.from({ length: 7 }, (_, i) => lerp(a, b, i / 6)); shape([...xs.map(x => m(x, z0)), ...xs.reverse().map(x => m(x, z1))], cor, null, ln); };
  faixa(s0 - w / 2 - 1.2, s0 + w / 2 + 1.2, z - 1.2, z + h + 1.2, tone(c, .95), 1.2);
  faixa(s0 - w / 2, s0 + w / 2, z, z + h, DARK, .9);
  pen([m(s0, z), m(s0, z + h)], WOOD, 1.1);
}
const anel = (n, r, fase = 0) => Array.from({ length: n }, (_, i) => { const a = fase + i * 2 * Math.PI / n; return [Math.cos(a) * r, Math.sin(a) * r]; }).sort((a, b) => a[0] + a[1] - b[0] - b[1]);
// vão escuro por dentro da colunata (como no medieval): dá a entender a saída para a galeria
function interior(r, h0, h1) { lathe(0, 0, [[h0 + .5, r], [h1, r]], '#33262a', null, 0); }
// telhado grego redondo: baixo, telhas retas descendo do bico (nada de escamas)
function coneTelha(r, h, H) {
  const n = 16, v = Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n; return [Math.cos(a) * r, Math.sin(a) * r]; }), t = P(0, 0, h + H);
  const fs = v.map((a, i) => [a, v[(i + 1) % n]]).sort((u, w) => u[0][0] + u[0][1] + u[1][0] + u[1][1] - w[0][0] - w[0][1] - w[1][0] - w[1][1]);
  for (const [a, b] of fs) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, m = Math.hypot(mx, my), A = P(...a, h), B = P(...b, h); shape([A, B, t], tone(ROOF, luz(mx / m, my / m) + .08), () => pen([A, t], 'rgba(70,30,14,.55)', 1.1), .5); if (mx + my > -.05) pen([A, B], '#2a1b13', 1.2); }
  oval(t[0], t[1] - 1, 2.4, 2.4, tone(ROOF, .9), 1.2);
}
// octógono: faces visíveis de um prisma (Era V)
const OCT = r => Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return [Math.cos(a) * r, Math.sin(a) * r]; });
const luz = (nx, ny) => .72 + .28 * Math.max(0, Math.min(1, (ny - nx) / 1.4 + .5));
export function octo(r, h0, h1, c, st) {
  const v = OCT(r);
  for (let i = 0; i < 8; i++) {
    const a = v[i], b = v[(i + 1) % 8], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, n = Math.hypot(mx, my);
    if (mx + my <= .001) continue;
    // face ordenada da esquerda para a direita na tela
    const [p, q] = a[0] - a[1] < b[0] - b[1] ? [a, b] : [b, a], len = Math.hypot(q[0] - p[0], q[1] - p[1]) * K.EDGE_PX;
    const M = (s, h) => P(lerp(p[0], q[0], s / len), lerp(p[1], q[1], s / len), h); M.len = len;
    shape([M(0, h0), M(len, h0), M(len, h1), M(0, h1)], tone(c, luz(mx / n, my / n)), st ? () => stones(M, 0, len, h0, h1, { row: 5, block: 8, all: .5 }) : null, 1.6);
  }
}
export const octoTopo = (r, h, c) => shape(OCT(r).map(([x, y]) => P(x, y, h)), c, null, 1.4);
function octoTelhado(r, h, H) {
  const v = OCT(r), t = P(0, 0, h + H);
  const faces = v.map((a, i) => [a, v[(i + 1) % 8]]).sort((u, w) => u[0][0] + u[0][1] + u[1][0] + u[1][1] - w[0][0] - w[0][1] - w[1][0] - w[1][1]);
  for (const [a, b] of faces) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, n = Math.hypot(mx, my), A = P(...a, h), B = P(...b, h); shape([A, B, t], tone(ROOF, luz(mx / n, my / n) + .06), () => pen([[(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], t], 'rgba(70,30,14,.5)', 1), 1.5); }
  oval(t[0], t[1] - 1, 2.6, 2.6, GOLD, 1.2);
}
const VIGIA = {
  2() {   // soco redondo de pedra e mirante de madeira em cima
    soil(.6, { c: '#8a6c42' });
    portaRedonda(.3, 0, 21, STONE, 6.5, 13); lid(0, 0, .29, 21, tone(STONE, 1.1), 1.4);
    const legs = anel(4, .27, Math.PI / 4);   // fundo, dois lados e frente
    const up = ([x, y]) => [x * .72, y * .72];
    // escada ATRÁS (lado oposto à porta): alçapão no topo da base e subida até a plataforma
    shape([P(-.1, -.25, 21), P(.08, -.25, 21), P(.08, -.13, 21), P(-.1, -.13, 21)], DARK, null, 1.2);
    beam([P(...legs[0], 21), P(...up(legs[0]), 66)], 3, tone(WOOD, .8));
    { const d = .085, at = (x, t) => P(x, lerp(-.22, -.24, t), lerp(21, 66, t));
      for (const x of [-.01 - d, -.01 + d]) beam([at(x, 0), at(x, 1)], 1.4, tone('#b98a55', .9));
      for (let i = 1; i < 10; i++) { const r = [at(-.01 - d, i / 10), at(-.01 + d, i / 10)]; pen(r, '#2a1b13', 1.9); pen(r, tone('#c99a62', .92), 1); } }
    for (const l of legs.slice(1, 3)) beam([P(...l, 21), P(...up(l), 66)], 3, WOOD);
    for (const l of legs.slice(1, 3)) beam([P(...l, 26), P(...up(legs[3]), 62)], 2, tone(WOOD, .85));
    beam([P(...legs[3], 21), P(...up(legs[3]), 66)], 3.2, WOOD);
    caixa(.25, 66, 70, PLANK);
    const p = .21;
    // guarda-corpo nos quatro lados: os dois de trás (vistos por dentro) antes dos pilares
    for (const [u, v] of [[[-.25, -.25], [.25, -.25]], [[-.25, -.25], [-.25, .25]]]) { shape([P(...u, 70), P(...v, 70), P(...v, 76), P(...u, 76)], tone(PLANK, .68), null, 1.4); beam([P(...u, 76), P(...v, 76)], 1.8, WOOD); }
    beam([P(-p, -p, 70), P(-p, -p, 86)], 2.4, tone(WOOD, .85));
    for (const [x, y] of [[-p, p], [p, -p]]) beam([P(x, y, 70), P(x, y, 86)], 2.4, WOOD);
    walls(-.25, .25, -.25, .25, 70, 76, PLANK);
    beam([P(p, p, 70), P(p, p, 86)], 2.6, WOOD);
    coneTelha(.36, 86, 13);
  },
  3() {   // fuste redondo de pedra, galeria de madeira
    soil(.6, { c: '#8a6c42' });
    const m = portaRedonda(.26, 0, 64, B3); K.slit(m, m.at('R') * .5, 28, 8); K.slit(m, m.at('L') * .2, 48, 8);
    lathe(0, 0, [[64, .34], [68, .34]], PLANK, null, 1.5); lid(0, 0, .34, 68, tone(PLANK, 1.1), 1.4);
    const ps = anel(6, .28, Math.PI / 6);
    const post = p => lathe(...p, [[68, .036], [89, .032]], WOOD, null, 1.3);
    const volta = (a0, z) => Array.from({ length: 17 }, (_, i) => { const a = a0 + i * Math.PI / 16; return P(Math.cos(a) * .33, Math.sin(a) * .33, z); });
    shape([...volta(3 * Math.PI / 4, 68), ...volta(3 * Math.PI / 4, 73).reverse()], tone(PLANK, .68), null, 1.4);   // guarda-corpo de trás
    ps.forEach(post);
    // guarda-corpo só na metade da frente, para o vão continuar aberto
    const arco = z => Array.from({ length: 17 }, (_, i) => { const a = -Math.PI / 4 + i * Math.PI / 16; return P(Math.cos(a) * .33, Math.sin(a) * .33, z); });
    shape([...arco(68), ...arco(73).reverse()], tone(PLANK, .95), null, 1.4);
    for (const q of arco(68).filter((_, i) => i % 3 === 1)) pen([q, [q[0], q[1] - 5]], 'rgba(36,20,12,.5)', 1);
    coneTelha(.39, 89, 14);
  },
  4() {   // mais alta, balcão de pedra sobre cachorros e colunas
    soil(.62, { c: '#8a6c42' });
    lathe(0, 0, [[0, .32], [6, .31]], B4, m => stones(m, -m.a, m.a, 0, 6, { row: 6, block: 10 }), 1.6); lid(0, 0, .31, 6, tone(B4, 1.1), 1.2);
    const m = portaRedonda(.26, 6, 66, B4, 6.5, 14); janelaRedonda(m, m.at('R') * .4, 38, 5.5, 9, B4); K.slit(m, m.at('L') * .2, 52, 8);
    if (T) for (const k of ['L', 'R']) K.cloth(m, m.at(k) * .9, 36, 7, 11, T[0], T[1]);
    lathe(0, 0, [[61, .26], [67, .35], [71, .35]], B4, m2 => { K.corbels(m2, -m2.a * .95, m2.a * .95, 67, 5); }, 1.6); lid(0, 0, .35, 71, tone(B4, 1.1), 1.4);
    interior(.21, 71, 94);
    for (const [x, y] of anel(7, .28, Math.PI / 4)) if (x + y > -.1) column(x, y, 71, 93, .048, B4);
    lathe(0, 0, [[93, .33], [96, .33]], B4, null, 1.5);
    coneTelha(.38, 96, 15);
  },
  5() {   // octogonal de mármore (Torre dos Ventos) com coroa de colunas
    soil(.66, { c: '#8a6c42' });
    octo(.43, 0, 3, MARBLE); octoTopo(.43, 3, tone(MARBLE, 1.08)); octo(.39, 3, 6, MARBLE); octoTopo(.39, 6, tone(MARBLE, 1.08));
    octo(.31, 6, 70, MARBLE, true);
    { const y = .31 * Math.cos(Math.PI / 8), M = K.face('L', -.1, .1, y); (T ? bronze : door)(Object.assign((s, z) => M(s, z + 6), M), M.len / 2, 6.5, 15); if (T) K.cloth(M, M.len / 2, 41, 7, 14, T[0], T[1], true); }
    { const x = .31 * Math.cos(Math.PI / 8), M = K.face('R', -.1, .1, x); janela(M, M.len / 2, 42, 4.5, 8, '#c9b98f'); if (T) K.cloth(M, M.len / 2, 38, 7, 14, T[0], T[1], true); }
    octo(.37, 70, 75, MARBLE); octoTopo(.37, 75, tone(MARBLE, 1.1));
    { const v = OCT(.37); for (let i = 0; i < 8; i++) { const a = v[i], b = v[(i + 1) % 8]; if (a[0] + a[1] + b[0] + b[1] > 0) { pen([P(...a, 72.5), P(...b, 72.5)], '#2a1a12', 3); pen([P(...a, 72.5), P(...b, 72.5)], GOLD, 1.7); } } }
    octo(.22, 75, 98, '#33262a');
    for (const [x, y] of anel(8, .29, Math.PI / 8)) if (x + y > -.1) column(x, y, 75, 97, .046, MARBLE);
    octo(.35, 97, 101, MARBLE); octoTelhado(.39, 101, 20);
  },
};
export const vigiaGrega = (b, e) => scene(b, () => {
  T = [TEAM_COLORS[b.team], TEAM_COLORS_DARK[b.team]]; VIGIA[e]();
  if (e === 2) K.pennant(P(0, 0, 100), 15, 11, T[0], T[1], false, 0);
  if (e === 3) K.standard(-.56, .5, 40, { team: T[0], dark: T[1] }, false, 8, 16);
  T = null;
});
// ---------- Torre ----------
const filete = (w, z) => { for (const [a, b] of [[[-w, w], [w, w]], [[w, w], [w, -w]]]) { pen([P(...a, z), P(...b, z)], '#2a1a12', 3); pen([P(...a, z), P(...b, z)], GOLD, 1.7); } };
// porta no centro da face L, a partir do piso z
function portaTorre(w, W, H, z, moldura, folha, bronze) {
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
const fendas = (w, z, len = 8) => { for (const s of ['L', 'R']) K.slit(face(s, w), w * K.EDGE_PX, z, len); };
const panos = (w, h, W, len, t, d, gold) => { for (const s of ['L', 'R']) { const M = face(s, w); K.cloth(M, M.len / 2, h, W, len, t, d, gold); } };

const DET = {
  2(t, d) {
    soil(.66, { c: '#8a6c42' }); const w = .34;
    walls(-w, w, -w, w, 0, 13, STONE, true); walls(-w, w, -w, w, 13, 34, WHITE);
    portaTorre(w, 8, 15, 0, tone(PLANK, 1.05), WOOD);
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
    talude(.39, .34, 0, 42, B3); portaTorre(.376, 8, 15, 0, ink, WOOD);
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
    talude(.38, .35, 4, 48, B4); portaTorre(.373, 8, 13, 4, ink, BRONZE, true);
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
    talude(.38, .35, 6, 54, MARBLE); portaTorre(.373, 9, 14, 6, ink, BRONZE, true);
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
export const torreGrega = (b, e) => scene(b, () => DET[e](TEAM_COLORS[b.team], TEAM_COLORS_DARK[b.team]));

