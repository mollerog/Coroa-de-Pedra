// Fazenda e Moinho gregos (2x2), primeira rodada: só volumes, nas cores de cada era
import * as K from './build-kit.js';
import { ctx } from './draw.js';
import { TEAM_COLORS, TEAM_COLORS_DARK } from '../config.js';
import { walls, column, door, win, roof } from './greece-casa.js';
import { acro, acroR, amphora } from './greece-casa.js';
import { sack, porta, verga, friso, janela } from './greece-store.js';
const { P, scene, shape, pen, oval, tone, flat, lit, soil, lathe } = K;
let TEAM, DARK_T;   // cores do time de quem está sendo desenhado
const STONE = '#bfb29a', WHITE = '#ebe2cc', B3 = '#d2b684', B4 = '#e4d5ae', MARBLE = '#eee4cc', ROOF = '#bd7744', THATCH = '#c2a05e', WOOD = '#8a5a30', GOLD = '#e9b93a';
export const top = (x0, x1, y0, y1, z, c) => shape([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], c, null, 1.4);
export const caixa = (x0, x1, y0, y1, z0, z1, c, st) => { walls(x0, x1, y0, y1, z0, z1, c, st); top(x0, x1, y0, y1, z1, tone(c, 1.08)); };
export const post = (x, y, h) => lathe(x, y, [[0, .045], [h, .04]], WOOD, null, 1.3);
export function agua(x0, x1, y0, y1, h1, h0, c) {   // água única caindo para a frente
  const q = [P(x0, y1, h0), P(x1, y1, h0), P(x1, y0, h1), P(x0, y0, h1)], ys = q.map(p => p[1]);
  shape(q, flat(c, 1.02, Math.min(...ys), Math.max(...ys)), () => { for (let a = x0; a <= x1; a += c === THATCH ? .1 : .17) pen([P(a, y1, h0), P(a, y0, h1)], 'rgba(80,44,18,.5)', 1); }, 1.8);
}
// ---------- Fazenda ----------
// espiga: grãos em escama e barbas, com uma folha
function espiga(a, b) {
  pen([[a - 1, b + 5], [a - 4.5, b + 1]], '#9a8a32', 1.1);
  for (const dx of [-2.4, 0, 2.4]) pen([[a + dx * .5, b - 2], [a + dx, b - 7]], '#c99a34', .7);
  oval(a, b, 1.9, 3.4, '#e0b64a', 1);
  for (const dy of [-1.6, .2, 2]) pen([[a - 1.5, b + dy], [a, b + dy - 1.1], [a + 1.5, b + dy]], '#a9772a', .7);
  oval(a - .6, b - 1.6, .6, .9, '#f8e08c');
}
// saco de farinha/grão: pano com boca amarrada, dobras e sombra
function saco(x, y, k = 1) {
  const [a, b] = P(x, y), q = (dx, dy) => [a + dx * k, b - dy * k];
  shape([q(-5.6, 0), q(-6.4, 4), q(-4.4, 8.6), q(-1.6, 10), q(-3.4, 12.6), q(0, 11.6), q(3.4, 12.8), q(1.6, 10), q(4.6, 8.4), q(6.4, 3.6), q(5.4, -.4), q(0, -1.6)], '#d9c79a', () => shape([q(1.4, -2), q(2.6, 4), q(1.6, 9.6), q(8, 9), q(8, -2)], 'rgba(120,92,52,.35)', null, 0), 1.4);
  pen([q(-1.9, 9.9), q(1.9, 9.9)], '#8a5a30', 1.6);
  pen([q(-3.6, 6.4), q(-2.6, 2.4)], 'rgba(255,244,214,.6)', 1.1);
}
// a terra arada vai primeiro; depois o que fica atrás; por último as espigas que estão na frente (brotam do chão e passam por cima do pé das coisas)
const CANTOS = [[-.82, .82, .1, .82], [-.02, .82, -.8, .1]];
export function terra() {
  shape([[-.82, .1], [-.02, .1], [-.02, -.8], [.82, -.8], [.82, .82], [-.82, .82]].map(q => P(...q)), '#5e4128', null, 1.6);
  for (const [x0, x1, y0, y1] of CANTOS) for (let y = y0 + .07; y < y1 - .03; y += .19) pen([P(x0 + .03, y + .045), P(x1 - .03, y + .045)], 'rgba(40,22,10,.6)', 2.6);
}
function espigas(quais) {
  const pes = [];
  for (const [x0, x1, y0, y1] of CANTOS) for (let y = y0 + .07; y < y1 - .03; y += .19) {
    const n = Math.round((x1 - x0 - .12) / .155);
    for (let i = 0; i <= n; i++) { const x = x0 + .06 + (x1 - x0 - .12) * i / n; if (Math.hypot(x - OLIV[0], y - OLIV[1]) > .13 && quais(x + y)) pes.push([x, y]); }
  }
  for (const [x, y] of pes.sort((a, b) => a[0] + a[1] - b[0] - b[1])) { pen([P(x, y), P(x + .01, y, 3)], '#8a6a22', 1.3); espiga(...P(x + .012, y, 4)); }
}
const VAO = .235;
export const cercaPau = (a, b) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / VAO)); for (let i = 0; i <= n; i++) post(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, 8); pen([P(...a, 6), P(...b, 6)], '#2a1a12', 3); pen([P(...a, 6), P(...b, 6)], '#a8743f', 1.6); };
function eira(x, y, r, c) {
  const [a, b] = P(x, y);
  oval(a, b, r * 45, r * 22.5, tone(c, .9), 1.5); oval(a, b - 1, r * 39, r * 19.5, tone(c, 1.06), 1);
  for (const q of [-.6, 0, .6]) pen([[a - r * 36 * Math.cos(q), b - 1 + r * 36 * Math.sin(q) / 2], [a + r * 36 * Math.cos(q), b - 1 - r * 36 * Math.sin(q) / 2]], 'rgba(110,85,50,.4)', .9);
  for (const [dx, dy, k] of [[-6, -1, 1], [6, 2, .75]]) { shape([[a + dx - 8 * k, b + dy], [a + dx - 4 * k, b + dy - 6 * k], [a + dx, b + dy - 9 * k], [a + dx + 4 * k, b + dy - 6 * k], [a + dx + 8 * k, b + dy], [a + dx, b + dy + 3 * k]], '#e0b64a', null, 1.2); pen([[a + dx - 3 * k, b + dy - 3 * k], [a + dx, b + dy - 7 * k]], '#f6dc8a', 1.2); }
}
export function oliveira(x, y, k = 1) {
  lathe(x, y, [[0, .075 * k], [5 * k, .045 * k], [13 * k, .035 * k]], '#7a6248', null, 1.3);
  const [a, b] = P(x, y, 17 * k);
  for (const [dx, dy, r, c] of [[-7, 2, 7, '#6f8453'], [7, 1, 7, '#778c5a'], [0, -4, 9, '#8a9f6c'], [1, 4, 6, '#66794c']]) oval(a + dx * k, b + dy * k, r * k, r * .8 * k, c, 1.3);
  for (const [dx, dy] of [[-9, 0], [-4, -6], [2, -8], [6, -2], [9, 3], [-2, 5], [3, 2]]) pen([[a + (dx - 1.6) * k, b + (dy + .8) * k], [a + (dx + 1.6) * k, b + (dy - .8) * k]], '#b4c492', 1);
  for (const [dx, dy] of [[-6, 3], [4, -3], [1, 6], [8, 0], [-3, -2]]) oval(a + dx * k, b + dy * k, 1.1 * k, 1.4 * k, '#3f4a2a');
  
}
// Evolução: cada coisa nasce num lugar e fica nele. Canto de trás esquerdo: a casa (sombra > casinha > casa > casa com alpendre > torre).
// Canto de trás direito: a oliveira, que cresce. Frente esquerda: a eira (desde a II). Entre casa e oliveira: a parreira (desde a III).
export const E = .94, T = .1, G0 = -.22, G1 = .22, PEDRA = '#ab9d83', PW = .14;
function face(side, a0, a1, at, h) {
  const M = K.face(side, a0, a1, at), q = [M(0, 0), M(M.len, 0), M(M.len, h), M(0, h)], ys = q.map(p => p[1]);
  shape(q, flat(PEDRA, lit(side), Math.min(...ys), Math.max(...ys)), () => K.stones(M, 0, M.len, 0, h, { row: 4.4, block: 7.5, all: .7 }), 1.6);
}
const capa = (pts, h) => shape(pts.map(([x, y]) => P(x, y, h)), tone(PEDRA, 1.12), null, 1.6);
export function muroTras(h) {   // peça única, quinas em meia-esquadria
  face('L', -E + T, E - T, -E + T, h); face('R', -E + T, E - T, -E + T, h);
  capa([[-E, E], [-E, -E], [E, -E], [E - T, -E + T], [-E + T, -E + T], [-E + T, E - T]], h);
}
function pilar(x0, x1) {
  const p = .035;
  caixa(x0, x1, E - T - p, E + p, 0, 14, PEDRA, true);
  caixa(x0 - .02, x1 + .02, E - T - p - .02, E + p + .02, 14, 17, tone(PEDRA, 1.08));
}
export function muroFrente(h, panos) {
  const a = G0 - PW, b = G1 + PW;
  face('L', -E, a, E, h);
  capa([[-E, E], [-E + T, E - T], [a, E - T], [a, E]], h);
  pilar(a, G0); pilar(G1, b);
  if (panos) for (const [x0, x1] of [[a, G0], [G1, b]]) { const M = K.face('L', x0, x1, E + .035); K.cloth(M, M.len / 2, 13.5, 4.4, 10, TEAM, DARK_T, panos === 'ouro'); }
  face('L', b, E, E, h); face('R', -E, E, E, h);
  capa([[b, E], [b, E - T], [E - T, E - T], [E - T, -E + T], [E, -E], [E, E]], h);
}
export function cercaEspinho(...lances) {
  const pes = new Map(), espinhos = [];
  for (const [a, b] of lances) {
    pen([P(...a, 6), P(...b, 6)], '#2a1a12', 3); pen([P(...a, 6), P(...b, 6)], '#a8743f', 1.6);
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / VAO));
    for (let i = 0; i <= n; i++) { const p = [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]; pes.set(p.map(v => v.toFixed(2)).join(), p); if (i < n) espinhos.push([a[0] + (b[0] - a[0]) * (i + .5) / n, a[1] + (b[1] - a[1]) * (i + .5) / n]); }
  }
  for (const [x, y] of espinhos) { const [X, Y] = P(x, y, 8); for (const [dx, dy] of [[-4, -4], [4, -3], [0, -6]]) pen([[X, Y], [X + dx, Y + dy]], '#6b4a2a', 1.2); }
  for (const p of [...pes.values()].sort((a, b) => a[0] + a[1] - b[0] - b[1])) post(...p, 8);
}
function parreira(x0, x1, y0, y1, h, c, col) {   // latada plana junto ao muro da direita
  const pe = (x, y) => col ? column(x, y, 0, h, .04, c) : post(x, y, h);
  pe(x0, y0); pe(x1, y0); pe(x0, y1); pe(x1, y1);
  shape([P(x0 - .03, y0 - .03, h + 1), P(x1 + .03, y0 - .03, h + 1), P(x1 + .03, y1 + .03, h + 1), P(x0 - .03, y1 + .03, h + 1)], '#5f8a3e', () => {
    for (let y = y0, j = 0; y <= y1; y += .09, j++) for (let x = x0; x <= x1; x += .1) oval(...P(x + (j % 2) * .04, y, h + 1), 3.6, 2.2, (j + Math.round(x * 10)) % 2 ? '#74a34b' : '#4f7a34');
  }, 1.6);
  for (const t of [.2, .5, .8]) { const [a, b] = P(x0 - .03 + (x1 - x0) * t, y1 + .03, h + 1); oval(a, b + 3.4, 1.5, 2.2, '#7a3f78', 1); }
}
function casa(c, h, H, k) {   // casa do canto: cresce no mesmo lugar
  const x0 = -.84, y0 = -.84, x1 = x0 + .48 * k, y1 = y0 + .4 * k;
  walls(x0, x1, y0, y1, 0, h, c, true);
  const madeira = c === WHITE, t = madeira ? '#9a7146' : tone(c, 1.08), hp = Math.min(13, h - 6);
  { const M = K.face('L', x0, x1, y1); door(M, M.len / 2, 7, hp); verga(M, M.len / 2, hp + 2.4, 13, t); }
  { const M = K.face('R', y0, y1, x1); janela(M, M.len / 2, Math.max(5, h - 12), 5, 6, t); }
  return roof('x', x0, x1, y0, y1, h, H, { wall: c });
}
export const OLIV = [.6, -.6];
const FAZ = {
  1() {
    soil(1.04, { c: '#6f4e30', k: .95, sq: .2, bits: 0 });
    cercaEspinho([[-E, -E], [E, -E]], [[-E, -E], [-E, E]]); terra();
    for (const [x, y] of [[-.82, -.82], [-.42, -.82], [-.82, -.48], [-.42, -.48]]) post(x, y, y < -.6 ? 18 : 14);
    agua(-.87, -.37, -.87, -.43, 19, 15, THATCH);
    
    espigas(d => d <= 0); oliveira(...OLIV, .65); espigas(d => d > 0);
    cercaEspinho([[E, -E], [E, E]], [[-E, E], [G0, E]], [[G1, E], [E, E]]);
    
    K.pennant(P(-.62, -.65, 21), 14, 12, TEAM, DARK_T, false, 0);
  },
  2() {
    soil(1.04, { c: '#6f4e30', k: .95, sq: .2, bits: 0 });
    muroTras(9); terra(); const r = casa(WHITE, 13, 7, 1); espigas(d => d <= 0); oliveira(...OLIV, .85); espigas(d => d > 0);
    muroFrente(9);
    K.pennant([r.apex[0], r.apex[1] - 1], 14, 12, TEAM, DARK_T, false, 0);
  },
  3() {
    soil(1.05, { c: '#6f4e30', k: .95, sq: .2, bits: 0 });
    muroTras(9); terra(); casa(B3, 17, 9, 1.18); K.standard(-.82, -.16, 38, { team: TEAM, dark: DARK_T }, false, 8, 15); 
    espigas(d => d <= 0); oliveira(...OLIV, 1); espigas(d => d > 0);
    muroFrente(9);
  },
  4() {
    soil(1.06, { c: '#6f4e30', k: .95, sq: .2, bits: 0 });
    muroTras(9); terra(); casa(B4, 20, 10, 1.25); post(-.81, -.17, 13.5); post(-.28, -.17, 13.5); agua(-.85, -.23, -.34, -.14, 18, 14, ROOF);
    
    espigas(d => d <= 0); oliveira(...OLIV, 1.15); espigas(d => d > 0);
    muroFrente(9, 'pano');
  },
  5() {
    soil(1.08, { c: '#6f4e30', k: .95, sq: .2, bits: 0 });
    muroTras(9); terra(); casa(MARBLE, 36, 11, 1.25); { const M = K.face('L', -.84, -.24, -.34); for (const t of [.27, .73]) win(M, M.len * t, 24, 6, 8); } column(-.81, -.17, 0, 14, .04, MARBLE); column(-.28, -.17, 0, 14, .04, MARBLE); agua(-.85, -.23, -.34, -.14, 18, 14, ROOF);
    for (const [y, z, k] of [[-.59, 47, .8], [-.84, 37, .6], [-.34, 37, .6]]) acroR(-.22, y, z, k);
    pen([P(-.89, -.27, 36), P(-.23, -.27, 36)], GOLD, 2.2);
    
    espigas(d => d <= 0); oliveira(...OLIV, 1.3); espigas(d => d > 0);
    muroFrente(9, 'ouro');
  },
};
// ---------- Moinho ----------
// moinho de ampulheta: base cônica, cintura e funil; com a trave de girar
export function ampulheta(x, y, k, trave) {
  if (trave) { pen([P(x, y + .34, 17 * k), P(x, y - .34, 17 * k)], '#2a1a12', 4.6); pen([P(x, y + .34, 17 * k), P(x, y - .34, 17 * k)], '#9a7146', 2.8); }
  lathe(x, y, [[0, .22 * k], [3 * k, .2 * k], [11 * k, .1 * k]], '#a39a8a', null, 1.5);
  lathe(x, y, [[10 * k, .11 * k], [15 * k, .08 * k], [23 * k, .17 * k]], '#c4bbaa', null, 1.5);
  oval(...P(x, y, 23 * k), .17 * k * 42, .17 * k * 21, '#d8d0c0', 1.3); oval(...P(x, y, 23 * k), .1 * k * 42, .1 * k * 21, '#e0b64a', 1);
}
// roda d'água no plano x = X: centro (y, z), raio em px
// roda d'água redonda (pedido dele), com a espessura puxada para o lado do muro
export function roda(X, y, z, r) {
  const pt = (a, q, d = 0) => P(X - d * .12, y + Math.cos(a) * q / K.EDGE_PX, z + Math.sin(a) * q);
  const anel = (q, d) => Array.from({ length: 33 }, (_, i) => pt(i / 32 * Math.PI * 2, q, d));
  pen(anel(r, 1), '#2a1a12', 6.6); pen(anel(r, 1), '#5e3b1f', 4.6);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + .2; pen([pt(a, r, 1), pt(a, r, 0)], '#2a1a12', 3.4); pen([pt(a, r, 1), pt(a, r, 0)], '#6e4726', 1.8); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; pen([pt(a, 0), pt(a, r)], '#2a1a12', 3.6); pen([pt(a, 0), pt(a, r)], '#a8743f', 1.8); }
  for (const [q, w] of [[r, 5], [r * .55, 3]]) { pen(anel(q, 0), '#2a1a12', w + 1.6); pen(anel(q, 0), '#8a5a30', w); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + .2; pen([pt(a, r), pt(a, r + 3.4)], '#2a1a12', 4); pen([pt(a, r), pt(a, r + 3)], '#a8743f', 2); }
  oval(...pt(0, 0), 3, 3.4, '#5a3a20', 1.3);
}
// canal que termina em cima da roda: a água sai da boca dele, cai no alto do aro e desce pela frente
export function canal(X, y0, ym, z, c, borda) {
  caixa(X - .1, X + .1, y0, ym, z, z + 6, c);
  top(X - .06, X + .06, y0 + .02, ym, z + 6, '#5d9bc4');
  if (borda) for (const dx of [-.1, .1]) pen([P(X + dx, y0, z + 6), P(X + dx, ym, z + 6)], borda, 2);
  const M = K.face('L', X - .06, X + .06, ym); shape([M(0, z + 2), M(M.len, z + 2), M(M.len, z + 6), M(0, z + 6)], '#6fb3dd', null, 1.2);
}
function queda(X, yc, zc, r, ym, zm, ztanque) {
  const R = r + 2.5, A = Math.asin(Math.max(-.96, (ztanque + 1 - zc) / R));
  const rim = a => P(X, yc + Math.cos(a) * R / K.EDGE_PX, zc + Math.sin(a) * R);
  const jorro = [P(X, ym, zm), P(X, (ym + yc) / 2 + .02, zm - 1.5), ...Array.from({ length: 17 }, (_, i) => rim(Math.PI * .5 - (Math.PI * .5 - A) * i / 16))];
  pen(jorro, '#2a1a12', 7); pen(jorro, '#6fb3dd', 5.2); pen(jorro, '#e6f6ff', 1.5);
  const pe = yc + Math.cos(A) * R / K.EDGE_PX;
  for (const [dx, dy, q] of [[0, 0, 3.6], [.03, -.08, 2.3], [-.02, .08, 2.1]]) oval(...P(X + dx, pe + dy, ztanque), q, q * .6, '#e6f6ff', 1);
}
// objetos em cima do piso: na altura dele, nunca atravessando o degrau
export function noPiso(z, f) { ctx.save(); ctx.translate(0, -z); f(); ctx.restore(); }
export const agua_ = (x0, x1, y0, y1, z) => top(x0, x1, y0, y1, z, '#5d9bc4');
const MOI = {
  2() {
    soil(1.04, { c: '#8a6c42' });
    walls(-.85, .1, -.82, -.1, 0, 7, STONE, true); walls(-.85, .1, -.82, -.1, 7, 26, WHITE);
    { const M = K.face('L', -.85, .1, -.1); door(M, M.len / 2, 13, 18); verga(M, M.len / 2, 20.6, 20, '#9a7146'); }
    { const M = K.face('R', -.82, -.1, .1); janela(M, M.len / 2, 12, 6, 7, '#9a7146'); }
    const r = roof('y', -.82, -.1, -.85, .1, 26, 13, { wall: WHITE });
    ampulheta(.6, .34, .85, true);
    saco(-.78, .16); saco(-.55, .24, .85); sack(.34, -.4, .9);
    K.pennant([r.apex[0], r.apex[1] - 1], 17, 13, TEAM, DARK_T, false, 0);
  },
  3() {
    soil(1.08, { c: '#8a6c42' });
    walls(-.9, .2, -.88, -.15, 0, 40, B3, true);
    { const M = K.face('L', -.9, .2, -.15); door(M, M.len / 2, 16, 23); verga(M, M.len / 2, 26, 24, tone(B3, 1.08)); }
    { const M = K.face('R', -.88, -.15, .2); janela(M, M.len / 2, 24, 7, 8, tone(B3, 1.08)); }
    saco(-.68, .03); saco(-.5, .08, .85);
    for (const x of [-.82, -.35, .12]) column(x, .2, 0, 27, .06, B3);
    walls(-.89, .19, .13, .27, 27, 31, B3); friso(K.face('L', -.89, .19, .27), 27.5, tone(B3, .6));
    agua(-.97, .22, -.15, .3, 37, 29, ROOF);
    roof('x', -.9, .2, -.88, -.15, 40, 14, { wall: B3 });
    ampulheta(.68, .46, 1, true);
    sack(.4, -.35, .95);
    K.standard(-.94, .62, 44, { team: TEAM, dark: DARK_T }, false, 9, 18);
  },
  4() {
    soil(1.1, { c: '#8a6c42' }); K.pad(1, '#d9cdb0', 0, 1.6);
    caixa(-1, .98, -1, .98, 0, 3, B4);
    walls(-.92, .12, -.9, .0, 3, 54, B4, true);
    { const M = K.face('L', -.92, .12, 0); porta(M, 3, B4, '#96692f'); janela(M, M.len / 2, 35, 7, 8, tone(B4, 1.06)); for (const t of [.14, .86]) K.cloth(M, M.len * t, 49, 6, 18, TEAM, DARK_T, false); }
    roof('y', -.9, 0, -.92, .12, 54, 18, { wall: B4 });
    agua_(.5, .82, -.4, .9, 4);
    caixa(.58, .74, -.86, -.68, 3, 48, B4, true); canal(.66, -.9, .08, 48, WOOD);   // canal sobre um pilar, até em cima da roda
    roda(.66, .22, 22, 18); queda(.66, .22, 22, 18, .08, 52, 4);
    noPiso(3, () => { saco(-.78, .22); ampulheta(-.55, .55, .85, false); });
    noPiso(3, () => { saco(-.76, .7, .85); sack(-.32, .76, .85); amphora(-.04, .66, .9); });
  },
  5() {
    soil(1.16, { c: '#8a6c42' }); K.pad(1, '#d9cdb0', 0, 1.6);
    caixa(-1.04, 1.02, -1.04, 1.02, 0, 4, MARBLE); caixa(-1.02, 1, -1.02, 1, 4, 8, MARBLE);
    // no fundo, os andares
    walls(-.94, .38, -.96, -.36, 8, 94, MARBLE, true);
    { const M = K.face('L', -.94, .38, -.36); for (const t of [.29, .5, .71]) janela(M, M.len * t, 72, 6, 11, MARBLE); for (const t of [.09, .91]) K.cloth(M, M.len * t, 89, 7, 23, TEAM, DARK_T, true); pen([M(0, 63), M(M.len, 63)], GOLD, 2.2); }
    { const M = K.face('R', -.96, -.36, .38); janela(M, M.len * .5, 70, 7, 11, MARBLE); }
    roof('x', -.94, .38, -.96, -.36, 94, 22, { wall: MARBLE });
    for (const [y, z, k] of [[-.66, 116, 1], [-.98, 95, .7], [-.34, 95, .7]]) acroR(.41, y, z, k);
    // à frente, o corredor, encostado no fundo e ocupando até o aqueduto
    walls(-.94, .38, -.36, .66, 8, 52, MARBLE, true);
    { const M = K.face('L', -.94, .38, .66); porta(M, 8, MARBLE, '#a9782f'); for (const t of [.17, .83]) janela(M, M.len * t, 27, 7, 10, MARBLE); pen([M(0, 49), M(M.len, 49)], GOLD, 2); }
    roof('y', -.36, .66, -.94, .38, 52, 17, { wall: MARBLE });
    for (const [x, z, k] of [[-.28, 69, .9], [-.98, 53, .65]]) acro(x, .69, z, k);
    // canal e a roda grande
    agua_(.56, .93, -.62, 1, 9);
    caixa(.66, .82, -1.0, -.84, 8, 66, MARBLE, true); canal(.74, -1.01, .06, 66, MARBLE, GOLD);
    roda(.74, .22, 32, 26); queda(.74, .22, 32, 26, .06, 70, 9);
    noPiso(8, () => { ampulheta(-.74, .8, .65, false); saco(-.32, .83, .8); amphora(-.1, .83, .8); });
  },
};
export function fazenda(b, era) { TEAM = TEAM_COLORS[b.team]; DARK_T = TEAM_COLORS_DARK[b.team]; scene(b, () => FAZ[era]()); }
export function moinho(b, era) { TEAM = TEAM_COLORS[b.team]; DARK_T = TEAM_COLORS_DARK[b.team]; scene(b, () => MOI[era]()); }
