// Mercado (3x3) e Posto avançado (3x3) gregos, Eras II–V. Primeira rodada: só volumes.
import * as K from '/js/render/build-kit.js';
import { cam, G } from '/js/state.js';
import { setContext, style } from '/js/render/draw.js';
import { worldToScreen } from '/js/camera.js';
import { walls, column, roof, amphora, win } from '/amostra/casa.js';
import { sack, janela, verga, porta, friso } from '/amostra/deposito.js';
import { muroPatio } from '/amostra/muro.js';
import { door, acro, acroR } from '/amostra/casa.js';
import { TEAM_COLORS, TEAM_COLORS_DARK } from '/js/config.js';
const TEAM = TEAM_COLORS[0], DARK_T = TEAM_COLORS_DARK[0], GOLD = '#e9b93a', EP = K.EDGE_PX;
let ERA = 2;
const filete = (a, b) => { pen([a, b], '#2a1a12', 3.2); pen([a, b], GOLD, 1.8); };
const bandeira = p => K.pennant([p[0], p[1] - 1], 15, 12, TEAM, DARK_T, false, 0);
const estandarte = (x, y, h) => K.standard(x, y, h, { team: TEAM, dark: DARK_T }, false, 8, 16);
function pano(M, s, z, w, len) { K.cloth(M, s, z, w, len, TEAM, DARK_T, ERA === 5); }
const trim = e => e === 2 ? '#9a7146' : tone(BASE[e], 1.08);
// disco do frontão, no plano da face ('L': y fixo; 'R': x fixo)
function disco(face, x, y, z, rr) {
  const at = (q, a) => face === 'L' ? P(x + Math.cos(a) * q / EP, y, z + Math.sin(a) * q) : P(x, y + Math.cos(a) * q / EP, z + Math.sin(a) * q);
  for (const [q, c, w] of [[rr, '#c8963c', 1.2], [rr * .45, '#8a6428', 0]]) shape(Array.from({ length: 20 }, (_, i) => at(q, i * Math.PI / 10)), c, null, w);
}
const { P, scene, shape, pen, beam, oval, tone, flat, lit, soil, lathe, log, lerp } = K;
const STONE = '#bfb29a', WHITE = '#ebe2cc', B3 = '#d2b684', B4 = '#e4d5ae', MARBLE = '#eee4cc', ROOF = '#bd7744', WOOD = '#8a5a30';
const COR = { 2: WHITE, 3: B3, 4: B4, 5: MARBLE }, BASE = { 2: STONE, 3: B3, 4: B4, 5: MARBLE };
const top = (x0, x1, y0, y1, z, c) => shape([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], c, null, 1.4);
const caixa = (x0, x1, y0, y1, z0, z1, c, st) => { walls(x0, x1, y0, y1, z0, z1, c, st); top(x0, x1, y0, y1, z1, tone(c, 1.08)); };
const post = (x, y, z, h, r = .035) => lathe(x, y, [[z, r], [h, r * .9]], WOOD, null, 1.3);
function agua(x0, x1, yb, yf, hb, hf) {   // água única caindo para a frente
  const q = [P(x0, yf, hf), P(x1, yf, hf), P(x1, yb, hb), P(x0, yb, hb)], ys = q.map(p => p[1]);
  shape(q, flat(ROOF, 1.02, Math.min(...ys), Math.max(...ys)), () => { for (let a = x0; a <= x1; a += .17) pen([P(a, yf, hf), P(a, yb, hb)], 'rgba(70,30,14,.55)', 1.2); }, 1.8);
  shape([P(x0, yf, hf), P(x1, yf, hf), P(x1, yf, hf - 2.5), P(x0, yf, hf - 2.5)], tone(ROOF, .8), null, 1.2);
}
function hip(x0, x1, y0, y1, h, H) {
  const e = .08, a = x0 - e, b = x1 + e, c = y0 - e, d = y1 + e, t = P((x0 + x1) / 2, (y0 + y1) / 2, h + H);
  for (const [p, q, k] of [[[a, c], [b, c], .8], [[a, c], [a, d], 1.1], [[b, c], [b, d], .88], [[a, d], [b, d], 1.06]]) {
    const A = P(p[0], p[1], h), B = P(q[0], q[1], h), ys = [A[1], B[1], t[1]];
    shape([A, B, t], flat(ROOF, k, Math.min(...ys), Math.max(...ys)), () => { for (let i = 1; i < 6; i++) pen([[lerp(A[0], B[0], i / 6), lerp(A[1], B[1], i / 6)], t], 'rgba(70,30,14,.5)', 1); }, 1.7);
  }
}
const endR = (x, yb, yf, hb, hf, c, z = 0) => shape([P(x, yb, z), P(x, yf, z), P(x, yf, hf), P(x, yb, hb)], tone(c, lit('R')), null, 1.6);
const chao = e => { if (e < 4) soil(1.5, { c: '#8a6c42', fade: .86 }); else { K.pad(1.42, e === 5 ? '#e4dcc6' : '#d9cdb0', 0, 1.6); juntas(-1.36, 1.36, 0); } };
const juntas = (a, b, z) => { for (let t = a; t <= b; t += .34) { pen([P(t, a, z), P(t, b, z)], 'rgba(120,100,70,.22)', .9); pen([P(a, t, z), P(b, t, z)], 'rgba(120,100,70,.22)', .9); } };
const logs = (x, y) => { for (const [dy, z] of [[0, 2.4], [.14, 2.4], [.07, 6.4]]) log(P(x, y + dy, z), P(x + .4, y + dy, z), 2.6); };
const pedra = (x, y, h) => { caixa(x, x + .2, y, y + .18, 0, h, '#b7a78b'); for (const [u, z] of [[.05, h * .7], [.12, h * .35]]) pen([P(x + u, y + .18, z), P(x + u + .05, y + .18, z - 1.8)], 'rgba(75,55,32,.45)', 1); pen([P(x + .2, y + .12, h * .6), P(x + .2, y + .06, h * .35)], 'rgba(45,32,18,.4)', 1); };
const pedras = (x, y) => { pedra(x, y, 8); pedra(x + .24, y + .05, 7); };

// ---------- Mercado ----------
// banca: balcão, quatro esteios e toldo plano caindo para a frente. Mesmo lugar em todas as eras.
function banca(x, y, e, cor, itens) { banca0(x, y, e, cor, itens); bainha(x, y, e, cor); }
function banca0(x, y, e, cor, itens) {
  const w = .31, d = .2, hb = 24, hf = 18, c = e === 2 ? '#a8743f' : BASE[e];
  for (const u of [-1, 1]) post(x + u * w, y - d, 0, hb);
  caixa(x - w + .04, x + w - .04, y - d + .08, y + d, 0, 9, c, e > 2);
  if (itens === 'vasos') for (const [a, b] of [[-.18, .02], [.04, .06], [.22, .02]]) { K.shape; const p = P(x + a, y + b, 9); oval(p[0], p[1] - 5, 3.6, 5, '#b4653a', 1.3); oval(p[0], p[1] - 10.5, 1.8, 1, '#4a2c18'); }
  else for (const [a, b, k] of [[-.2, .02, '#c8a24a'], [-.08, .1, '#c8a24a'], [.08, .02, '#8d5a6a'], [.2, .1, '#6d8a3a']]) { const p = P(x + a, y + b, 9); oval(p[0], p[1] - 2, 3, 2.6, k, 1.1); }
  for (const u of [-1, 1]) post(x + u * w, y + d, 0, hf);
  const W = w + .06, q = [P(x - W, y - d - .05, hb), P(x + W, y - d - .05, hb), P(x + W, y + d + .05, hf), P(x - W, y + d + .05, hf)];
  shape(q, cor, () => { for (let i = 1; i < 6; i += 2) shape([0, 1].flatMap(k => k ? [P(x - W + 2 * W * (i + 1) / 6, y + d + .05, hf), P(x - W + 2 * W * i / 6, y + d + .05, hf)] : [P(x - W + 2 * W * i / 6, y - d - .05, hb), P(x - W + 2 * W * (i + 1) / 6, y - d - .05, hb)]), '#efe4c6', null, 0); }, 1.7);
}
// acabamento do toldo por era: III franja, IV bainha, V filete dourado
function bainha(x, y, e, cor) {
  const W = .37, yf = y + .25, hf = 18;
  if (e >= 3) for (let i = 0; i < 6; i++) { const u = x - W + 2 * W * i / 6, v = x - W + 2 * W * (i + 1) / 6, a = P(u, yf, hf), b = P(v, yf, hf), m = P((u + v) / 2, yf, hf - 4.4); shape([a, b, m], i % 2 ? '#efe4c6' : cor, null, 1); }
  if (e === 4) pen([P(x - W, yf, hf), P(x + W, yf, hf)], '#8a5a30', 1.8);
  if (e === 5) filete(P(x - W, yf, hf), P(x + W, yf, hf));
}
function balanca(x, y, e) {
  const z = e > 3 ? 4 : 0, c = e < 4 ? WOOD : BASE[e];
  if (e > 3) caixa(x - .14, x + .14, y - .14, y + .14, 0, 4, c);
  beam([P(x, y, z), P(x, y, z + 20)], 2.6, WOOD);
  const a = P(x - .2, y + .2, z + 19), b = P(x + .2, y - .2, z + 19); beam([a, b], 2.2, WOOD);
  for (const p of [a, b]) { for (const d of [-4, 4]) pen([p, [p[0] + d, p[1] + 9]], '#3a2418', .9); oval(p[0], p[1] + 9.6, 5, 2.4, '#c8963c', 1.2); }
  oval(a[0], a[1] + 8, 2.2, 1.8, '#8d5a6a', 1); oval(b[0], b[1] + 8, 1.8, 2, '#6b6f77', 1); oval(...P(x, y, z + 21), 2, 2, '#c8963c', 1.2);
}
// vão de loja: moldura, fundo escuro, balcão de pedra com vasos (dá a função do prédio)
function loja(M, s, w, h, c, z = 0) {
  const R = (a0, a1, b0, b1, cor) => shape([M(s + a0, z + b0), M(s + a1, z + b0), M(s + a1, z + b1), M(s + a0, z + b1)], cor, null, 1.2);
  R(-w / 2 - 2, w / 2 + 2, 0, h + 2.6, tone(c, 1.08)); R(-w / 2, w / 2, 0, h, '#3a2418');
  pen([M(s - w / 2, z + 13.5), M(s + w / 2, z + 13.5)], '#8a5a30', 1.8);
  for (const d of [-w * .28, 0, w * .28]) { const p = M(s + d, z + 14); oval(p[0], p[1] - 2, 1.8, 2.4, d ? '#d6b47c' : '#b4653a', 1); }
  R(-w / 2, w / 2, 0, 7, tone('#a8743f', lit(M.side)));
  pen([M(s - w / 2, z + 7), M(s + w / 2, z + 7)], '#e0b985', 1.2);
  for (const d of [-w * .24, w * .2]) { const p = M(s + d, z + 7); oval(p[0], p[1] - 4, 2.8, 4, '#b4653a', 1.2); oval(p[0], p[1] - 8.4, 1.4, .8, '#4a2c18'); }
}
function portaVao(M, s, w, h, c, z = 0) {
  door(Object.assign((u, v) => M(u, v + z), { side: M.side, len: M.len }), s, w, h);
  if (ERA === 2) verga(M, s, z + h + 2.6, w + 8, '#9a7146');
  else verga(M, s, z + h + 2.6, w + 8, tone(BASE[ERA], 1.1));
  if (ERA >= 4) for (const d of [-w * .26, w * .26]) for (const v of [5, h - 6]) oval(...M(s + d, z + v), .8, .8, GOLD);
}
// corpo fechado com paredes nas quatro faces e telhado de duas águas
function corpo(e, x0, x1, y0, y1, h, H, antes) {   // antes(): o que fica por baixo do beiral
  const c = COR[e];
  walls(x0, x1, y0, y1, 0, 7, BASE[e], true); walls(x0, x1, y0, y1, 7, h, c, e > 2);
  if (antes) antes();
  roof('x', x0, x1, y0, y1, h, H, { wall: c });
  if (e >= 3) disco('R', x1 + .03, (y0 + y1) / 2, h + H * .36, 2.6);
  if (e === 5) { filete(P(x0 - .07, y1 + .07, h), P(x1 + .02, y1 + .07, h)); acroR(x1 + .03, (y0 + y1) / 2, h + H, .7); }
}
// varanda na frente do corpo: colunas sustentando um telhado que sai da parede
function varanda(e, x0, x1, yb, yf, n, h, alto = h + 12) {
  const c = COR[e];
  for (let i = 0; i < n; i++) column(lerp(x0 + .07, x1 - .07, i / (n - 1)), yf, 0, h, .058, c);
  caixa(x0, x1, yf - .06, yf + .06, h, h + 4, c);
  if (e >= 3) friso(K.face('L', x0, x1, yf + .06), h + .5, tone(BASE[e], .6));
  agua(x0 - .05, x1 + .05, yb, yf + .12, alto, h + 4);
  if (e === 5) filete(P(x0 - .05, yf + .12, h + 3), P(x1 + .05, yf + .12, h + 3));
}
function lojas(e, x0, x1, y1, ts) {
  const M = K.face('L', x0, x1, y1);
  for (const [t, tipo] of ts) (tipo === 'porta' ? portaVao : loja)(M, M.len * t, tipo === 'porta' ? 11 : 17, tipo === 'porta' ? 21 : 19, COR[e]);
}
const lado = (e, x1, y0, y1, z) => { const M = K.face('R', y0, y1, x1); janela(M, M.len / 2, z, 6, 8, trim(e)); };
// pavilhão fechado da ponta, com o frontão virado para a frente
function pavilhao(e, x0, x1, h) {
  const c = COR[e], y0 = -1.32, y1 = -.5;
  walls(x0, x1, y0, y1, 0, 7, BASE[e], true); walls(x0, x1, y0, y1, 7, h, c, true);
  roof('y', y0, y1, x0, x1, h, 12, { wall: c });
  const M = K.face('L', x0, x1, y1); portaVao(M, M.len / 2, 9, 21, c);
  pano(M, M.len / 2, h - 3, 8, e === 5 ? 22 : 16);
  const xm = (x0 + x1) / 2; disco('L', xm, y1 + .03, h + 4.2, 2.4);
  if (e === 5) { filete(P(x1 + .07, y0 - .07, h), P(x1 + .07, y1 + .02, h)); acro(xm, y1 + .03, h + 12, .7); for (const x of [x0 - .05, x1 + .05]) acro(x, y1 + .03, h + 1, .45); }
  lado(e, x1, y0, y1, 31);
}
const MERC = {
  2() {   // uma loja: porta e balcão
    corpo(2, -.75, .55, -1.3, -.65, 30, 14);
    lojas(2, -.75, .55, -.65, [[.27, 'porta'], [.7, 'loja']]); lado(2, .55, -1.3, -.65, 13);
    bandeira(P(-.1, -.975, 44));
  },
  3() {   // o mesmo prédio, maior, com varanda de colunas
    corpo(3, -1.05, .95, -1.32, -.85, 46, 14, () => {
      lojas(3, -1.05, .95, -.85, [[.2, 'loja'], [.5, 'porta'], [.8, 'loja']]); lado(3, .95, -1.32, -.85, 30);
      varanda(3, -1.05, .95, -.85, -.45, 4, 33, 45);
    });
  },
  4() {   // ganha dois pavilhões fechados nas pontas
    pavilhao(4, -1.33, -.81, 48);
    corpo(4, -.81, .81, -1.32, -.85, 50, 14);
    lojas(4, -.81, .81, -.85, [[.2, 'loja'], [.5, 'porta'], [.8, 'loja']]);
    varanda(4, -.76, .76, -.85, -.5, 4, 32);
    pavilhao(4, .81, 1.33, 48);
  },
  5() {   // o corpo do meio ganha segundo andar, com janelas
    pavilhao(5, -1.33, -.81, 58);
    corpo(5, -.81, .81, -1.32, -.85, 76, 15);
    lojas(5, -.81, .81, -.85, [[.2, 'loja'], [.5, 'porta'], [.8, 'loja']]);
    { const M = K.face('L', -.81, .81, -.85); for (const t of [.2, .4, .6, .8]) janela(M, M.len * t, 54, 6, 11, trim(5)); }
    varanda(5, -.76, .76, -.85, -.5, 4, 32);
    pavilhao(5, .81, 1.33, 58);
  },
};
function mercado(e) {
  ERA = e; chao(e); MERC[e]();
  banca(-.98, .38, e, '#c99a45', 'vasos');
  balanca(.05, .42, e);
  banca(1.04, .3, e, '#b98a62', 'frutas');
  sack(-.74, 1.0, .75); sack(-.54, 1.14, .6);
  if (e === 3) estandarte(-1.24, 1.02, 42);
  
  banca(.42, 1.12, e, '#9c8a52', 'frutas');
  sack(1.16, .84, .9); sack(1.24, .66, .75);
}
// ---------- Posto avançado ----------
function torre(e) {
  const x0 = -1.18, x1 = -.46, y0 = -1.18, y1 = -.46, ym = (y0 + y1) / 2, xm = (x0 + x1) / 2;
  if (e === 2) {   // mirante de madeira
    for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) post(x, y, 0, 44, .055);
    // travas: mesma inclinação do traço dele (opção A), paradas na base da plataforma e desenhadas antes dela
    { const t = 44 / 68, u = 44 / 50; beam([P(x0, y1, 0), P(lerp(x0, x1, t), y1, 44)], 2.4, WOOD); beam([P(x1, y1, 0), P(x1, lerp(y1, y0, u), 44)], 2.4, WOOD); }
    caixa(x0 - .06, x1 + .06, y0 - .06, y1 + .06, 44, 48, '#a8743f');
    for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) post(x, y, 48, 68);
    for (const [a, b] of [[[x0, y1], [x1, y1]], [[x1, y1], [x1, y0]]]) beam([P(...a, 56), P(...b, 56)], 2, WOOD);
    hip(x0, x1, y0, y1, 68, 14); bandeira(P(xm, ym, 82)); return;
  }
  const c = BASE[e], h = { 3: 58, 4: 72, 5: 70 }[e];
  walls(x0, x1, y0, y1, 0, h, c, true);
  { const L = K.face('L', x0, x1, y1), R = K.face('R', y0, y1, x1), t = trim(e);
    portaVao(L, L.len / 2, 9, 18, c);
    if (e === 3) { janela(L, L.len / 2, 36, 5, 8, t); janela(R, R.len / 2, 40, 5, 8, t); }
    else { janela(L, L.len / 2, 32, 5, 7, t); pano(L, L.len / 2, h - 5, 9, 20); pano(R, R.len / 2, h - 5, 9, 20); }
    if (e === 5) { pen([L(0, 27), L(L.len, 27)], GOLD, 1.8); pen([R(0, 27), R(R.len, 27)], GOLD, 1.8); }
    else if (e === 4) { pen([L(0, 27), L(L.len, 27)], tone(c, .8), 2); pen([R(0, 27), R(R.len, 27)], tone(c, .7), 2); } }
  caixa(x0 - .06, x1 + .06, y0 - .06, y1 + .06, h, h + 5, c);
  if (e === 5) { filete(P(x0 - .06, y1 + .06, h + 2.5), P(x1 + .06, y1 + .06, h + 2.5)); filete(P(x1 + .06, y1 + .06, h + 2.5), P(x1 + .06, y0 - .06, h + 2.5)); }
  if (e === 3) { for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) post(x, y, h + 5, h + 22); hip(x0, x1, y0, y1, h + 22, 14); return; }
  const h2 = h + (e === 4 ? 22 : 30);
  for (const [x, y] of [[x0 + .06, y0 + .06], [x1 - .06, y0 + .06], [x0 + .06, y1 - .06], [(x0 + x1) / 2, y1 - .06], [x1 - .06, (y0 + y1) / 2], [x1 - .06, y1 - .06]]) column(x, y, h + 5, h2, e === 4 ? .058 : .065, c);
  caixa(x0, x1, y0, y1, h2, h2 + 5, c); if (e === 5) filete(P(x0, y1, h2 + 2.5), P(x1, y1, h2 + 2.5)); hip(x0, x1, y0, y1, h2 + 5, 17);
  if (e === 5) K.ball(P(xm, ym, h2 + 24), 2.6, GOLD);
}
function casaPosto(e) {
  const c = COR[e], x0 = -.14, x1 = 1.14, y0 = -1.2, y1 = e === 2 ? -.55 : -.62, h = { 2: 24, 3: 34, 4: 40, 5: 56 }[e];
  if (e === 5) caixa(x0 - .07, x1 + .07, y0 - .06, -.14, 0, 4, c);
  walls(x0, x1, y0, y1, 0, 7, BASE[e], true); walls(x0, x1, y0, y1, 7, h, c, e > 2);
  const telhado = () => roof('x', x0, x1, y0, y1, h, e === 2 ? 14 : 15, { wall: c });
  const M = K.face('L', x0, x1, y1), piso = e === 5 ? 4 : 0;
  if (e === 2) { door(M, M.len / 2, 9, 15); verga(M, M.len / 2, 17.6, 17, '#9a7146'); for (const t of [.2, .8]) janela(M, M.len * t, 10, 5, 6, '#9a7146'); lado(2, x1, y0, y1, 11); telhado(); return; }
  portaVao(M, M.len / 2, 9, e === 3 ? 16 : 18, c, piso);
  for (const t of [.17, .83]) janela(M, M.len * t, 11 + piso, 5, 7, trim(e));
  lado(e, x1, y0, y1, e === 5 ? 36 : 16);
  const yc = -.24, hc = e === 5 ? 28 : e === 4 ? 27 : 22, z = e === 5 ? 4 : 0, n = e === 3 ? 3 : 4;
  for (let i = 0; i < n; i++) column(lerp(x0 + .08, x1 - .08, i / (n - 1)), yc, z, hc, .058, c);
  caixa(x0, x1, yc - .07, yc + .07, hc, hc + 4, c);
  if (e === 5) agua(x0 - .05, x1, y1, yc + .13, Math.min(hc + 10, h - 3), hc + 4);   // V: encosta na parede do 2º andar
  else agua(x0 - .07, x1 + .02, y1 + .07, yc + .13, h, hc + 4);   // III e IV: mesmas pontas do telhado principal
  { // lateral da varanda fechada: tampão sobre o pilar e moldura na beirada, como no frontão
    const X = e === 5 ? x1 - .025 : x1 + .02, yt = e === 5 ? y1 + .025 : y1 + .07, ht = e === 5 ? Math.min(hc + 10, h - 3) : h, yb = yc + .13;
    shape([P(x1, yt, hc), P(x1, yc + .07, hc), P(x1, yc + .07, lerp(hc + 4, ht, (yb - yc - .07) / (yb - yt))), P(x1, yt, ht)], tone(c, lit('R')), null, 1.4);
    beam([P(X, yt, ht), P(X, yb, e === 5 ? hc + 4 : hc + 3)], e === 5 ? 3 : 2.4, tone(ROOF, .92));
  }
  if (e === 5) filete(P(x0 - .05, yc + .13, hc + 3), P(x1, yc + .13, hc + 3));
  telhado();
  disco('R', x1 + .03, (y0 + y1) / 2, h + 5.4, 2.6);
  if (e === 5) { filete(P(x0 - .07, y1 + .07, h), P(x1 + .02, y1 + .07, h)); acroR(x1 + .03, (y0 + y1) / 2, h + 15, .75); for (const y of [y0 - .05, y1 + .05]) acroR(x1 + .03, y, h + 1, .45); }
}
function posto(e) {
  ERA = e; chao(e); muroPatio(false); torre(e); casaPosto(e);
  logs(-1.18, .2); pedras(-1.12, .66);
  sack(.6, .3, .95); sack(.84, .22, .8); sack(.86, .56, .7);
  if (e === 3) estandarte(.72, .9, 37);
  muroPatio(true);
}
export function prancha(tipo, jogo, trava) {
  G.trava = trava;
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.title = false; G.egypt = null; G.cityTech = [{}, {}]; style.cache = false;
  const m = tipo === 'mercado', cv = document.createElement('canvas');
  cv.width = jogo ? 1100 : 1900; cv.height = jogo ? 540 : 640;
  const c = cv.getContext('2d'); setContext(c); c.fillStyle = '#6f9444'; c.fillRect(0, 0, cv.width, cv.height);
  const label = (t, x, y, s = 22) => { c.font = `600 ${s}px sans-serif`; c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(t, x + 1, y + 1); c.fillStyle = '#fff'; c.fillText(t, x, y); };
  const draw = (fn, sx, sy, era, z) => { cam.zoom = z; G.age = [era, era, era]; const b = { x: 40, y: 40, size: 3 }, p = worldToScreen(41.5, 41.5); c.save(); c.translate(sx - p[0], sy - p[1]); style.seed = 11 + era; scene(b, () => fn(era), 1); c.restore(); };
  if (jogo) {
    label('Tamanho aproximado do jogo (Mercado em cima, Posto embaixo)', 550, 24, 16);
    [2, 3, 4, 5].forEach((e, i) => { draw(mercado, 150 + i * 265, 160, e, 1.5); draw(posto, 150 + i * 265, 420, e, 1.5); label(['II', 'III', 'IV', 'V'][i], 150 + i * 265, 522, 16); });
  } else {
    label((m ? 'Mercado grego' : 'Posto avançado grego') + ': com detalhes (time azul)', 950, 40, 26);
    [2, 3, 4, 5].forEach((e, i) => { draw(m ? mercado : posto, 255 + i * 465, 430, e, 2.6); label('Era ' + ['II', 'III', 'IV', 'V'][i], 255 + i * 465, 615); });
  }
  return cv.toDataURL('image/png');
}
