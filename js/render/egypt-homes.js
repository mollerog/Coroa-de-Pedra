// Parte 8 do docs/jogo/16): Casa do governador egípcia, uma versão por era, no lote 4x4 da Base.
// Perfil: docs/arte/civ/egito.md (paredes inclinadas, telhado plano, cornija em gola, altura atrás).
// Aprovado pelo Gabriel (27/12/2026); no jogo desde a v0.184.0.
import { medidasCoberta } from '../coberta.js';
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { cam, G } from '../state.js';

const { OUT, EDGE_PX, scene, P: Q, shape, pen, beam, oval, flat, tone, stones, under, lit, soil, pad, pennant, standard, trace, lathe, lid, lerp, cloth, later, toScreen } = K;

const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', LINEN = '#efe6cc', REED = '#bd9a52', PALM = '#8a6236', DARK = '#3a2314', LEAF = '#4f8a3c';
// Material de cada era. `k` escurece a base inimiga (mesma forma, pedra mais escura, como no medieval).
export function mats(era, enemy) {
  const k = enemy ? 0.86 : 1, m = c => tone(c, k);
  return {
    wall: m(era <= 2 ? '#c9915a' : era === 3 ? '#dfbd85' : era === 4 ? '#ead29e' : '#f1dfb4'),
    low: m(era <= 3 ? '#c08a55' : '#d9b981'),
    trim: m(era <= 2 ? '#dbae78' : '#f4e6c2'),
    floor: m(era <= 2 ? '#bd9260' : era === 3 ? '#cfae74' : '#dcc08a'),
    granite: m('#b06a52'),
  };
}

// ---------- peças ----------
// Volume de faces inclinadas (talude): o topo entra `b` casas de cada lado
export function frustum(x0, x1, y0, y1, h0, h1, b, c, { courses, brick, paint, top = true, w = 1.8, tc } = {}) {
  const at = h => b * (h - h0) / (h1 - h0 || 1);
  const L = (s, h, len = (x1 - x0) * EDGE_PX) => Q(lerp(x0 + at(h), x1 - at(h), s / len), y1 - at(h), h);
  const R = (s, h, len = (y1 - y0) * EDGE_PX) => Q(x1 - at(h), lerp(y1 - at(h), y0 + at(h), s / len), h);
  for (const [M, len, side] of [[L, (x1 - x0) * EDGE_PX, 'L'], [R, (y1 - y0) * EDGE_PX, 'R']]) {
    const pts = [M(0, h0), M(len, h0), M(len, h1), M(0, h1)], ys = pts.map(p => p[1]);
    shape(pts, flat(c, lit(side) * (side === 'L' ? 1.04 : 1), Math.min(...ys), Math.max(...ys)), () => {
      if (courses) stones(M, 0, len, h0, h1, { row: brick ? 4.6 : 7.4, block: brick ? 8 : 14, ink: brick ? 0.24 : 0.16, all: brick ? 0.7 : 0.4 });
      if (paint) paint(M, len, side);
    }, w);
  }
  if (top) shape([Q(x0 + b, y1 - b, h1), Q(x1 - b, y1 - b, h1), Q(x1 - b, y0 + b, h1), Q(x0 + b, y0 + b, h1)], tone(tc || c, 1.13), null, 1.5);
  return { L, R };
}
// Coroamento egípcio: toro (moldura roliça) e a gola que abre para fora, com riscos pintados
export function cornice(x0, x1, y0, y1, h, m, { d = 6, o = 0.07, paint = true, gold, ring, slim = true } = {}) {   // slim: sem o toro roliço, friso pintado inteiro à vista
  const top = h + d;
  const faces = [
    [[Q(x0, y1, h), Q(x1, y1, h), Q(x1 + o, y1 + o, top), Q(x0 - o, y1 + o, top)], 'L', u => [Q(lerp(x0, x1, u), y1, h + 1), Q(lerp(x0 - o, x1 + o, u), y1 + o, top - 1)], (x1 - x0)],
    [[Q(x1, y1, h), Q(x1, y0, h), Q(x1 + o, y0 - o, top), Q(x1 + o, y1 + o, top)], 'R', u => [Q(x1, lerp(y1, y0, u), h + 1), Q(x1 + o, lerp(y1 + o, y0 - o, u), top - 1)], (y1 - y0)],
  ];
  for (const [pts, side, rib, len] of faces) shape(pts, tone(m.trim, lit(side) * 1.02), () => {
    if (!paint) return;
    const n = Math.max(3, Math.round(len * EDGE_PX / 4.6));
    if (!slim) { for (let i = 1; i < n; i++) pen(rib(i / n), [TEAL, m.trim, RED, m.trim][i % 4], 2.3); return; }
    for (let i = 0; i < n; i++) { const [a, b] = rib((i + 0.22) / n), [c, d] = rib((i + 0.78) / n); shape([a, c, d, b], i % 2 ? RED : TEAL, null, 0.5); }
  }, 1.5);
  shape([Q(x0 - o, y1 + o, top), Q(x1 + o, y1 + o, top), Q(x1 + o, y0 - o, top), Q(x0 - o, y0 - o, top)], tone(m.trim, 1.12), null, 1.5);
  if (gold) pen([Q(x0 - o, y1 + o, top - 0.6), Q(x1 + o, y1 + o, top - 0.6), Q(x1 + o, y0 - o, top - 0.6), ...(ring ? [Q(x0 - o, y0 - o, top - 0.6), Q(x0 - o, y1 + o, top - 0.6)] : [])], GOLD, 1.8);
  // piso do terraço, rebaixado dentro da mureta
  shape([Q(x0 + 0.07, y1 - 0.07, top), Q(x1 - 0.07, y1 - 0.07, top), Q(x1 - 0.07, y0 + 0.07, top), Q(x0 + 0.07, y0 + 0.07, top)], tone(m.floor, 1.02), null, 1);
  if (!slim) beam([Q(x0, y1, h), Q(x1, y1, h), Q(x1, y0, h)], 2.3, gold ? GOLD : m.trim);
}
// Porta reta com batentes de pedra, verga e gola (nunca arco)
export function door(M, s, w, h, m, { frame = true, small } = {}) {   // small: acabamento de cima mais estreito e baixo
  const T = (a, b, h0, h1, c, lw = 1.4) => shape([M(s - a, h0), M(s + a, h0), M(s + b, h1), M(s - b, h1)], c, null, lw);
  const v = w / 2;
  if (frame) T(v + 3.6, v + 3, 0, h + 4, m.trim, 1.6);
  T(v, v - 0.6, 0, h, '#6d4426', 1.3);
  T(v - 2, v - 2.4, 0, h - 2, '#2e1b10', 0.8);
  pen([M(s, 0), M(s, h - 2)], 'rgba(255,220,170,.22)', 0.9);
  if (frame) {
    const [a, b, c, top] = small ? [3.3, 2.8, 4, h + 8.6] : [4.4, 3.6, 6, h + 10.4], y = small ? h + 5.6 : h + 6.4;
    T(v + a, v + a, h + 4, y, m.trim, 1.3);
    T(v + b, v + c, y, top, m.trim, 1.3);
    for (let i = -2; i <= 2; i++) pen([M(s + i * (v + b - 0.6) / 2.8, y + 0.6), M(s + i * (v + c - 1) / 2.8, top - 0.4)], i % 2 ? RED : TEAL, small ? 1.3 : 1.6);
  }
}
// Janela pequena e alta, com grade de pedra
export function win(M, s, h, m, w = 6, t = 8) {
  shape([M(s - w / 2 - 1.4, h - 1.4), M(s + w / 2 + 1.4, h - 1.4), M(s + w / 2 + 1.4, h + t + 1.6), M(s - w / 2 - 1.4, h + t + 1.6)], m.trim, null, 1.2);
  shape([M(s - w / 2, h), M(s + w / 2, h), M(s + w / 2, h + t), M(s - w / 2, h + t)], DARK, null, 0.8);
  for (const d of [-w / 6, w / 6]) pen([M(s + d, h), M(s + d, h + t)], m.trim, 1);
}
// n janelas repartidas por igual numa face de `casas` de largura
export const winRow = (M, casas, h, n, m, w, t) => { for (let i = 1; i <= n; i++) win(M, casas * EDGE_PX * i / (n + 1), h, m, w, t); };
export const slitRow = (M, len, h, n) => { for (let i = 0; i < n; i++) { const s = len * (i + 0.5) / n; beam([M(s, h - 4.5), M(s, h + 4.5)], 1.2, '#1f140d'); } };
// Coluna de papiro: base, fuste com cinta e capitel em sino, e o ábaco
// Laje do pórtico: verga pintada e o teto plano com as juntas das pedras
export function roofSlab(x0, x1, y0, y1, h0, h1, m, colors, gold) {
  frustum(x0, x1, y0, y1, h0, h1, 0, m.trim, { tc: tone(m.floor, 0.96), paint: (M, len, side) => { if (side === 'L') for (let s = 4, i = 0; s < len; s += 6, i++) pen([M(s, h0 + 1), M(s, h1 - 1)], colors[i % colors.length], 2.2); if (gold) pen([M(0, h1), M(len, h1)], GOLD, 1.8); } });
  for (let x = x0 + 0.3; x < x1 - 0.1; x += 0.3) pen([Q(x, y0 + 0.04, h1), Q(x, y1 - 0.04, h1)], 'rgba(90,60,30,.4)', 1);
}
// Pilares do pórtico: `n` colunas em y, com a mesma folga das duas pontas da frente da laje (x0..x1, fundo y0,
// borda y1, face de baixo na altura h). Como a vista é isométrica, a folga é medida na tela, não no lote.
// O recorte segue a borda de baixo da laje: nada do capitel pode aparecer na frente dela nem pelos lados.
export function portico(x0, x1, y0, y, y1, h, n, m, r, e = 0.22) {
  const a = x0 - (y1 - y) + e, b = x1 - (y1 - y) - e, c = dr.ctx;
  c.save();
  trace([Q(x0 - 1, y1, h), Q(x1, y1, h), Q(x1, y0, h), Q(x1 + 1, y0, h), Q(x1 + 1, y0, -40), Q(x0 - 1, y1, -40)]); c.clip();
  for (let i = 0; i < n; i++) column(lerp(a, b, i / (n - 1)), y, 0, h + 6, m, r, undefined, 7);
  c.restore();
}
// COBERTURA EM PILARES encostada numa parede: a peça única para construção nova (tests/node/coberta.test.mjs
// recusa telhadinho desenhado à mão). `parede` = [x0, x1] do bloco de trás; a largura sai dela. Ver js/coberta.js.
export function coberta(parede, fundo, m, { saida = 0.3, yPilar = fundo + 0.18, h0 = 32, h1 = h0 + 5, r = 0.09, folga = 0.2, desce = 4, cores, ouro, liso = null } = {}) {
  const g = medidasCoberta(parede, fundo, saida, yPilar, r, folga);
  for (const x of g.pilares) column(x, yPilar, 0, h0 + 4, m, r, liso, desce);
  roofSlab(g.x0, g.x1, g.y0, g.y1, h0, h1, m, cores, ouro);
  return g;
}
export function column(x, y, h0, h1, m, r = 0.085, plain, drop = 0) {   // drop: quanto a pintura desce quando o topo some na laje
  lathe(x, y, [[h0, r * 1.25], [h0 + 2, r * 0.8], [h0 + (h1 - h0) * 0.35, r * 0.95], [h1 - 8, r * 0.72], [h1 - 3, r * 1.35], [h1 - 1.6, r * 1.42]], plain || m.trim, M => {
    if (!plain) for (const [dh, c] of [[9, TEAL], [11.4, GOLD], [13.6, RED]]) pen([-4, -2, 0, 2, 4].map(t => M(t, h1 - drop - dh)), c, 1.7);
  }, 1.3);
  lid(x, y, r * 1.4, h1 - 1.6, tone(plain || m.trim, 1.1), 1);
  if (!plain) frustum(x - r * 0.95, x + r * 0.95, y - r * 0.95, y + r * 0.95, h1 - 1.6, h1 + 1, 0, m.trim, { w: 1 });
}
export function jar(x, y, k = 1, c = '#b06a3e') {
  lathe(x, y, [[0, 0.045 * k], [3 * k, 0.085 * k], [8 * k, 0.095 * k], [11 * k, 0.045 * k], [13.5 * k, 0.06 * k]], c, M => pen([-3, -1, 1, 3].map(t => M(t * k, 7 * k)), LINEN, 1.3), 1.3);
  lid(x, y, 0.05 * k, 13.5 * k, '#4a2a18', 1);
}
export function palm(x, y, h, lean = 3) {
  const [bx, by] = Q(x, y), top = [bx + lean, by - h];
  const trunk = [[bx - 2.6, by], [bx - 1.6 + lean * 0.3, by - h * 0.5], [top[0] - 1.5, top[1]], [top[0] + 1.5, top[1]], [bx + 1.8 + lean * 0.3, by - h * 0.5], [bx + 2.6, by]];
  shape(trunk, '#9a7040', () => { for (let k = 4; k < h; k += 4) pen([[bx - 4 + lean * k / h, by - k], [bx + 4 + lean * k / h, by - k - 1.4]], 'rgba(60,35,15,.55)', 1); }, 1.6);
  const leaf = (dx, dy, c) => { const [cx, cy] = top, ex = cx + dx, ey = cy + dy, mx = cx + dx * 0.55, my = cy + dy * 0.2 - 8;
    shape([[cx, cy - 1], [mx, my - 2.6], [ex, ey], [mx + dx * 0.04, my + 3.4], [cx, cy + 2]], c, () => pen([[cx, cy], [mx, my + 0.4], [ex, ey]], 'rgba(230,245,190,.6)', 0.9), 1.3); };
  leaf(-13, -4, tone(LEAF, 0.82)); leaf(12, -5, tone(LEAF, 0.82)); leaf(-2, -13, LEAF);
  leaf(-15, 6, LEAF); leaf(15, 5, tone(LEAF, 1.08)); leaf(-7, -10, tone(LEAF, 1.1)); leaf(8, -10, LEAF);
  oval(top[0] - 2, top[1] + 3, 1.9, 2.4, '#a8552c', 1); oval(top[0] + 2, top[1] + 3.4, 1.9, 2.4, '#b8662f', 1);
}
function pond(x0, x1, y0, y1, m) {
  shape([Q(x0, y1), Q(x1, y1), Q(x1, y0), Q(x0, y0)], m.trim, null, 1.6);
  const a = 0.08; shape([Q(x0 + a, y1 - a), Q(x1 - a, y1 - a), Q(x1 - a, y0 + a), Q(x0 + a, y0 + a)], '#3f93ad', () => pen([Q(x0 + 0.14, y0 + 0.2), Q(x1 - 0.2, y0 + 0.2)], 'rgba(220,245,250,.7)', 1.4), 1.2);
  for (const [u, v] of [[0.3, 0.65], [0.7, 0.4]]) { const p = Q(lerp(x0, x1, u), lerp(y0, y1, v)); oval(p[0], p[1], 4, 2.1, LEAF, 0.9); oval(p[0] + 1, p[1] - 1.8, 1.7, 1.5, '#f4dbe4', 0.8); }
}
// Muro do recinto: uma peça só, com os quatro cantos em meia-esquadria. `back()` desenha o fundo e a
// esquerda (antes do que há no pátio) e `front()` a direita e a frente (depois). Sem `closed`, a frente
// fica aberta: os dois lados entram por dentro do pilono. `gap` = vão do portão na frente.
export function enclosure(x0, x1, y0, y1, h, m, { closed, gap } = {}) {   // front(portão): desenha os batentes no meio
  const t = 0.17, b = 0.035, X0 = x0 + b, X1 = x1 - b, Y0 = y0 + b, Y1 = closed ? y1 - b : y1, ix0 = x0 + t, ix1 = x1 - t, iy0 = y0 + t, iy1 = closed ? y1 - t : y1;
  const T = (x, y) => Q(x, y, h), cap = tone(m.trim, 1.06);
  // topo: preenche o polígono e contorna só as bordas compridas (nunca a emenda)
  const top = (poly, lines) => { trace(poly); dr.ctx.fillStyle = cap; dr.ctx.fill(); for (const l of lines) pen(l, OUT, 1.6); };
  const face = (pts, M, len, side) => { const ys = pts.map(p => p[1]);
    shape(pts, flat(m.low, lit(side), Math.min(...ys), Math.max(...ys)), () => stones(M, 0, len, 0, h, { row: 4.6, block: 8, ink: 0.24, all: 0.7 }), 1.6); };
  return {
    back() {
      face([Q(ix0, iy0, 0), Q(ix0, iy1, 0), T(ix0, iy1), T(ix0, iy0)], (s, hh) => Q(ix0, lerp(iy1, iy0, s / ((iy1 - iy0) * EDGE_PX)), hh), (iy1 - iy0) * EDGE_PX, 'R');
      face([Q(ix0, iy0, 0), Q(ix1, iy0, 0), T(ix1, iy0), T(ix0, iy0)], (s, hh) => Q(ix0 + s / EDGE_PX, iy0, hh), (ix1 - ix0) * EDGE_PX, 'L');
      const lc = closed ? [T(X0, Y1), T(ix0, iy1)] : [T(X0, y1), T(ix0, y1)];
      top([lc[0], T(X0, Y0), T(X1, Y0), T(ix1, iy0), T(ix0, iy0), lc[1]], [[lc[0], T(X0, Y0), T(X1, Y0)], [lc[1], T(ix0, iy0), T(ix1, iy0)]]);
    },
    front(gate) {
      const right = () =>   // face de fora da direita (talude)
      face([Q(x1, Y1 + (closed ? b : 0), 0), Q(x1, y0, 0), T(X1, Y0), T(X1, Y1)], (s, hh) => { const k = hh / h, ya = (closed ? y1 : Y1) - b * k; return Q(x1 - b * k, lerp(ya, y0 + b * k, s / ((y1 - y0) * EDGE_PX)), hh); }, (y1 - y0) * EDGE_PX, 'R');
      if (!closed) { right(); top([T(X1, Y0), T(X1, y1), T(ix1, y1), T(ix1, iy0)], [[T(X1, Y0), T(X1, y1)], [T(ix1, iy0), T(ix1, y1)]]); return; }
      const run = (a0, a1, t0, t1) => face([Q(a0, y1, 0), Q(a1, y1, 0), T(t1, Y1), T(t0, Y1)], (s, hh) => Q(a0 + s / EDGE_PX, y1 - b * hh / h, hh), (a1 - a0) * EDGE_PX, 'L');
      const [g0, g1] = gap || [x1, x1];
      // quem vai para longe da câmera (esquerda) passa antes do portão; quem vem para perto (direita), depois
      run(x0, g0, X0, g0);
      top([T(X0, Y1), T(g0, Y1), T(g0, iy1), T(ix0, iy1)], [[T(X0, Y1), T(g0, Y1)], [T(ix0, iy1), T(g0, iy1)]]);
      if (gate) gate();
      run(g1, x1, g1, X1); right();
      pen([T(g1, Y1), T(g1, iy1)], OUT, 1.4);
      top([T(g1, Y1), T(X1, Y1), T(X1, Y0), T(ix1, iy0), T(ix1, iy1), T(g1, iy1)], [[T(g1, Y1), T(X1, Y1), T(X1, Y0)], [T(g1, iy1), T(ix1, iy1), T(ix1, iy0)]]);
    },
  };
}
// Pano do mastro, preso direto nele (sem haste própria), balançando
function mastFlag([x, y], w, color, dark, gold, clock) {
  const c = dr.ctx, t = (G ? G.time : 0) * 4 + clock, n = 8, up = [], dn = [];
  for (let i = 0; i <= n; i++) { const k = i / n, d = Math.sin(t - k * 5) * 2 * k; up.push([k * w, 1 + d]); dn.unshift([k * w, 10 + d - k * 2.4]); }
  dn.splice(0, 1, [w, dn[0][1]], [w * 0.76, (up[n][1] + dn[0][1]) / 2]);
  c.save(); c.translate(x, y); c.scale(cam.zoom, cam.zoom); c.lineCap = c.lineJoin = 'round';
  shape(up.concat(dn), color, () => { for (const k of [2, 5]) { const s = Math.cos(t - k / n * 5); pen([[k / n * w + 1, -2], [k / n * w + 1, 13]], s > 0 ? 'rgba(255,255,255,.22)' : dark, 2.4); } }, 1.5);
  pen(up.map(([a, b]) => [a, b + 2]), gold ? GOLD : '#f3ead2', 1.3);
  c.restore();
}
// Pé do mastro: um disco baixo de pedra, sem enfeite
function mastFoot(x, y) { lathe(x, y, [[0, 0.095], [4, 0.085]], '#e6cd98', null, 1.4); lid(x, y, 0.085, 4, '#f4e6c2', 1.1); }
function mastFootRich(x, y) {   // Era V: pé robusto, em dois degraus e com a faixa pintada
  lathe(x, y, [[0, 0.125], [3, 0.12]], '#d9bd87', null, 1.4); lid(x, y, 0.12, 3, '#eed9a8', 1.1);
  lathe(x, y, [[3, 0.082], [4.5, 0.09], [8, 0.055]], '#e6cd98', M => pen([-4, -2, 0, 2, 4].map(t => M(t, 4.6)), TEAL, 1.6), 1.3); lid(x, y, 0.055, 8, '#f4e6c2', 1);
}
// Mastro na frente do pilono, com a bandeira do time
export function mast(x, y, h, team, gold, clock) {
  (gold ? mastFootRich : mastFoot)(x, y);
  beam([Q(x, y, gold ? 8 : 4), Q(x, y, h)], 2.2, PALM);
  oval(...Q(x, y, h + 1), 2.2, 2.2, GOLD, 1);
  later(mastFlag, Q(x, y, h - 1), 15, team.c, team.d, gold, clock);
}
// Estandarte do time pendurado na parede (Eras IV e V)
export function hang(M, s, h, w, len, team, gold) { cloth(M, s, h, w, len, team.c, team.d, gold); beam([M(s - w / 2 - 1.5, h + 0.5), M(s + w / 2 + 1.5, h + 0.5)], 1.5, gold ? GOLD : PALM); }

// ---------- fogueira da Era I ----------
// Roda de pedras com cinza e lenha cruzada; as chamas e as pedras da frente vão na parte animada, para o fogo ficar DENTRO da roda
const STONES = Array.from({ length: 10 }, (_, i) => { const a = (i + 0.5) / 10 * Math.PI * 2; return [Math.cos(a) * 12, Math.sin(a) * 6, 3.4 + (i * 7 % 3) * 0.45, i % 3]; }).sort((a, b) => a[1] - b[1]);
function ringStone(c, x, y, r, k) {
  const body = ['#9b9082', '#aca190', '#8a8075'][k];
  c.beginPath(); c.ellipse(x, y - 1.2, r, r * 0.72, 0, 0, Math.PI * 2); c.fillStyle = body; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.1; c.stroke();
  c.beginPath(); c.ellipse(x - r * 0.2, y - 2.1, r * 0.55, r * 0.3, 0, 0, Math.PI * 2); c.fillStyle = '#cfc5b2'; c.fill();
}
function flames([x, y]) {
  const c = dr.ctx, t = (G ? G.time : 0) * 6;
  c.save(); c.translate(x, y); c.scale(cam.zoom, cam.zoom); c.lineJoin = c.lineCap = 'round';
  const glow = c.createRadialGradient(0, -5, 1, 0, -5, 20); glow.addColorStop(0, 'rgba(255,190,80,.42)'); glow.addColorStop(1, 'rgba(255,150,40,0)');
  c.fillStyle = glow; c.beginPath(); c.arc(0, -5, 20, 0, Math.PI * 2); c.fill();
  // uma chama cheia em três camadas, com duas línguas menores
  const tongue = (dx, w, h, color, o, line) => {
    const s = Math.sin(t + o) * 1.5, H = h * (1 + Math.sin(t * 1.3 + o * 2) * 0.1);
    c.beginPath(); c.moveTo(dx, -0.5);
    c.bezierCurveTo(dx - w * 1.25, -1, dx - w, -H * 0.5, dx + s, -H);
    c.bezierCurveTo(dx + w * 0.35, -H * 0.62, dx + w * 1.3, -H * 0.42, dx + w * 0.8, -H * 0.16);
    c.quadraticCurveTo(dx + w * 0.5, -0.2, dx, -0.5);
    if (line) { c.strokeStyle = '#7a2a12'; c.lineWidth = 1.5; c.stroke(); }
    c.fillStyle = color; c.fill();
  };
  tongue(-4.2, 3.4, 10, '#e2551c', 2.1, true); tongue(4.4, 3.2, 9, '#e2551c', 4.2, true); tongue(0, 6, 18, '#e2551c', 0, true);
  tongue(-2.6, 2.2, 6.5, '#ff9a2e', 2.6); tongue(0.3, 4.2, 12.5, '#ff9a2e', 0.5);
  tongue(0.2, 2.4, 7.5, '#ffe58a', 1.1);
  for (let i = 0; i < 3; i++) { const u = (t * 0.09 + i / 3) % 1; c.fillStyle = `rgba(255,214,110,${1 - u})`; c.fillRect(Math.sin(u * 9 + i * 2) * 3.5, -15 - u * 13, 1.4, 1.4); }
  for (const [sx, sy, r, k] of STONES) if (sy > 0) ringStone(c, sx, sy, r, k);
  c.restore();
}
function hearth(x, y) {
  const [cx, cy] = Q(x, y);
  oval(cx, cy, 13, 6.5, '#4a3a2c', 1.2); oval(cx, cy, 8, 3.8, '#2f241c');
  for (const [sx, sy, r, k] of STONES) if (sy <= 0) ringStone(dr.ctx, cx + sx, cy + sy, r, k);
  for (const [dx, dy] of [[9, 3.5], [9, -3.5]]) { beam([[cx - dx, cy - 1 - dy], [cx + dx, cy - 1 + dy]], 3, '#6b4426'); oval(cx - dx, cy - 1 - dy, 1.5, 1.5, '#d9ab6c', 0.8); }
  later(flames, Q(x, y, 1.5));
}

// Piso da Era V: quadriculado, em lajes de dois tons
export function royalTiles(r, rad, floor) {
  const p = pad(r - 0.04, 'rgba(0,0,0,0)', rad), n = Math.round((r - 0.04) * 2 / 0.24), t = (r - 0.04) * 2 / n, at = i => -r + 0.04 + i * t;
  dr.ctx.save(); trace(p); dr.ctx.clip();
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) shape([Q(at(i), at(j)), Q(at(i + 1), at(j)), Q(at(i + 1), at(j + 1)), Q(at(i), at(j + 1))], tone(floor, (i + j) % 2 ? 0.84 : 1.07), null, 0);
  for (let i = 1; i < n; i++) { pen([Q(at(i), at(0)), Q(at(i), at(n))], 'rgba(96,66,30,.45)', 0.7); pen([Q(at(0), at(i)), Q(at(n), at(i))], 'rgba(96,66,30,.45)', 0.7); }
  dr.ctx.restore();
}
// ---------- as cinco eras ----------
// Era I: pavilhão de linho do governador, quebra-vento de juncos, jarros e fogueira
function era1(b, m, team, enemy) {
  soil(2.05, { c: '#9c7747', k: 0.66 });
  const reed = (x0, y0, x1, y1) => {   // esteira de juncos em pé, com amarração
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.11);
    for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n), h = 13 + ((i * 7) % 4);
      beam([Q(x, y, 0), Q(x, y, h)], 2.2, tone(REED, (enemy ? 0.82 : 1) * (i % 2 ? 1.02 : 0.86))); oval(...Q(x, y, h + 1), 1.3, 2.2, tone('#d9bd74', enemy ? 0.82 : 1), 0.8); }
    for (const h of [4, 10]) beam([Q(x0, y0, h), Q(x1, y1, h)], 1, '#6d4a26');
  };
  reed(-1.75, -1.75, 1.3, -1.75); reed(-1.75, -1.65, -1.75, 1.1);
  const linen = tone(LINEN, enemy ? 0.82 : 1), x0 = -1.05, x1 = 0.75, y0 = -0.95, y1 = 0.45;
  // pano do fundo e dos lados (o lado direito fica meio enrolado)
  shape([Q(x0, y0, 0), Q(x1, y0, 0), Q(x1, y0, 24), Q(x0, y0, 24)], tone(linen, 0.66), null, 1.6);
  shape([Q(x0, y0, 0), Q(x0, y1, 0), Q(x0, y1, 22), Q(x0, y0, 24)], tone(linen, 0.8), () => { for (const u of [0.3, 0.65]) pen([Q(x0, lerp(y0, y1, u), 0), Q(x0, lerp(y0, y1, u), 23)], 'rgba(120,90,50,.35)', 1.2); }, 1.6);
  shape([Q(x0 + 0.15, y1 - 0.1), Q(x1 - 0.2, y1 - 0.1), Q(x1 - 0.2, y0 + 0.2), Q(x0 + 0.15, y0 + 0.2)], '#a0482f', () => { for (const u of [0.25, 0.5, 0.75]) pen([Q(lerp(x0 + 0.15, x1 - 0.2, u), y0 + 0.2), Q(lerp(x0 + 0.15, x1 - 0.2, u), y1 - 0.1)], GOLD, 1.3); }, 1.2);
  // banco baixo do governador
  frustum(-0.5, 0.1, -0.7, -0.35, 0, 7, 0.02, '#8a5a30', { w: 1.3, tc: '#c23b32' });
  const post = (x, y, h) => { beam([Q(x, y, 0), Q(x, y, h)], 2.8, '#a9794a'); };
  post(x0, y0, 24); post(x1, y0, 24); post(x0, y1, 23); post(x1, y1, 23);   // todos por baixo do pano
  // toldo com barriga, listrado na beira
  const roof = [Q(x0 - 0.12, y0 - 0.12, 26), Q((x0 + x1) / 2, y0 - 0.06, 23), Q(x1 + 0.12, y0 - 0.12, 26), Q(x1 + 0.06, (y0 + y1) / 2, 23), Q(x1 + 0.14, y1 + 0.14, 25), Q((x0 + x1) / 2, y1 + 0.08, 21), Q(x0 - 0.14, y1 + 0.14, 25), Q(x0 - 0.06, (y0 + y1) / 2, 23)];
  shape(roof, linen, () => { for (const u of [0.22, 0.5, 0.78]) pen([Q(lerp(x0, x1, u), y0 - 0.1, 24.5), Q(lerp(x0, x1, u), (y0 + y1) / 2, 23), Q(lerp(x0, x1, u), y1 + 0.12, 23)], 'rgba(120,90,50,.4)', 1.4);
    pen([Q(x0 - 0.1, y1 - 0.02, 24), Q((x0 + x1) / 2, y1 - 0.06, 21.5), Q(x1 + 0.1, y1 - 0.02, 24)], TEAL, 3); }, 2);
  // babado da frente na cor do time
  for (let i = 0; i < 8; i++) { const u = i / 8, v = (i + 1) / 8, h = t => 25 - 4 * Math.sin(Math.PI * t); const a = lerp(x0 - 0.14, x1 + 0.14, u), c = lerp(x0 - 0.14, x1 + 0.14, v);
    shape([Q(a, y1 + 0.14, h(u)), Q(c, y1 + 0.14, h(v)), Q((a + c) / 2, y1 + 0.14, (h(u) + h(v)) / 2 - 6)], i % 2 ? team.c : linen, null, 1); }
  pennant(Q(x0 + 0.1, y0 + 0.1, 25), 24, 17, team.c, team.d, false, b.id || 0);
  // tenda menor de esteira, feixes, jarros e fogueira
  frustum(0.95, 1.75, -1.55, -0.65, 0, 15, 0.12, tone('#c6a05e', enemy ? 0.82 : 1), { top: true, paint: (M, len) => { for (let s = 3; s < len; s += 3.4) pen([M(s, 0), M(s, 15)], 'rgba(90,60,25,.4)', 0.9); } });
  door((s, h) => Q(0.95 + 0.06 + s / EDGE_PX, -0.68, h), 12, 9, 9, m, { frame: false });
  jar(1.25, 0.05); jar(1.52, 0.2, 0.8, '#8f5433'); jar(1.3, 0.4, 0.62);
  for (const [dy, h] of [[0, 2], [0.14, 2], [0.07, 6]]) K.log(Q(-1.6, 1.2 + dy, h), Q(-1.0, 1.2 + dy, h), 2.3, '#b59a58');
  hearth(0.62, 1.28);
  palm(-1.55, 0.35, 40, -4);
}
// Era II: casa de tijolo cru com varanda de madeira, celeiro de cúpula e quintal murado
function era2(b, m, team) {
  soil(2.22, { c: '#9c7747', k: 0.66 });
  const yard = enclosure(-1.85, 1.85, -1.85, 1.85, 13, m, { closed: true, gap: [-0.52, 0.66] });
  yard.back();
  palm(-1.35, -1.35, 52, -5);
  // casa principal
  const house = frustum(-0.95, 1.15, -1.5, 0.05, 0, 30, 0.07, m.wall, { courses: true, brick: true });
  cornice(-0.88, 1.08, -1.43, -0.02, 30, m, { d: 3.5, o: 0.04, paint: false });
  for (const s of [12, 56]) win(house.L, s, 17, m, 6, 7);
  win(house.R, 16, 17, m, 6, 7); win(house.R, 40, 17, m, 6, 7);
  door(house.L, 34, 11, 17, m, {});
  // quarto no alto, atrás
  const up = frustum(-0.85, 0.05, -1.42, -0.75, 33.5, 47, 0.04, m.wall, { courses: true, brick: true });
  cornice(-0.81, 0.01, -1.38, -0.79, 47, m, { d: 3, o: 0.04, paint: false });
  win(up.L, 14, 37, m, 6, 6);
  pennant(Q(-0.45, -1.1, 50), 22, 17, team.c, team.d, false, b.id || 0);
  // toldo de junco no terraço: quatro pés dentro da laje, sem sobrar para fora
  const post = (x, y, t) => beam([Q(x, y, 33.5), Q(x, y, t)], 2, PALM);
  post(0.3, -1.2, 45); post(0.92, -1.2, 45); post(0.3, -0.55, 43);
  shape([Q(0.24, -1.26, 45), Q(0.98, -1.26, 45), Q(0.98, -0.49, 43), Q(0.24, -0.49, 43)], REED, () => { for (let u = 0.1; u < 1; u += 0.11) pen([Q(lerp(0.24, 0.98, u), -1.26, 45), Q(lerp(0.24, 0.98, u), -0.49, 43)], 'rgba(90,60,25,.55)', 1); }, 1.6);
  post(0.92, -0.55, 43); beam([Q(0.24, -0.49, 43), Q(0.98, -0.49, 43)], 1.8, PALM);
  // varanda na frente da porta: duas colunas de madeira e esteira
  for (const x of [-0.55, 0.65]) column(x, 0.45, 0, 22, m, 0.075, '#b98552');
  shape([Q(-0.72, 0.02, 25), Q(0.82, 0.02, 25), Q(0.82, 0.55, 22.5), Q(-0.72, 0.55, 22.5)], REED, () => { for (let u = 0.07; u < 1; u += 0.08) pen([Q(lerp(-0.72, 0.82, u), 0.02, 25), Q(lerp(-0.72, 0.82, u), 0.55, 22.5)], 'rgba(90,60,25,.5)', 1); }, 1.7);
  beam([Q(-0.72, 0.55, 22.5), Q(0.82, 0.55, 22.5)], 2, PALM);
  // celeiro de cúpula e jarros
  lathe(-1.25, 0.55, [[0, 0.33], [10, 0.34], [19, 0.27], [25, 0.14], [27, 0.05]], m.trim, M => { for (const h of [9, 17]) pen([-12, -6, 0, 6, 12].map(t => M(t, h)), 'rgba(110,70,30,.45)', 1.1); }, 1.7);
  door((s, h) => Q(-1.33 + s / EDGE_PX, 0.89, h), 3, 6, 6, m, { frame: false });
  oval(...Q(-1.25, 0.55, 27.5), 3.4, 2, '#8a5a30', 1.1);
  jar(1.45, -0.55); jar(1.55, -0.3, 0.8, '#8f5433'); jar(1.4, 0, 0.7);
  // palmeira encostada no muro da direita: o muro passa na frente do tronco
  palm(1.63, 0.66, 36, 5);
  const jamb = x => frustum(x - 0.14, x + 0.14, 1.62, 1.94, 0, 22, 0.02, m.wall, { courses: true, brick: true });
  yard.front(() => { jamb(-0.52); jamb(0.52); });
  // verga inteiriça apoiada nos dois batentes, com a gola egípcia
  frustum(-0.66, 0.66, 1.65, 1.92, 22, 27, 0, m.wall, { courses: true, brick: true });
  cornice(-0.66, 0.66, 1.65, 1.92, 27, m, { d: 4, o: 0.05, paint: false });
}
// Disco solar com asas, pintado NO plano da parede (segue a inclinação dela)
export function sunDisc(M0, s, h, k = 0.8) {   // k encolhe o disco para não entrar na cornija
  const M = (a, z) => M0(s + (a - s) * k, h + (z - h) * k);
  for (const g of [-1, 1]) {
    shape([M(s, h + 1.5), M(s + g * 6, h + 4), M(s + g * 14, h + 4.5), M(s + g * 11.5, h + 1), M(s + g * 8, h - 1.5), M(s + g * 3, h - 2)], TEAL, null, 1.1);
    pen([M(s + g * 3, h + 0.6), M(s + g * 12, h + 2.8)], GOLD, 0.9); pen([M(s + g * 3, h - 0.8), M(s + g * 8.5, h + 0.2)], '#cfe8ee', 0.8);
  }
  const ring = r => Array.from({ length: 14 }, (_, i) => M(s + Math.cos(i / 14 * Math.PI * 2) * r, h + Math.sin(i / 14 * Math.PI * 2) * r));
  shape(ring(4), GOLD, null, 1.3); shape(ring(1.8), RED, null, 0.7);
}
// Pilono: duas torres inclinadas e o portal entre elas
function pylon(m, y0, y1, outer, inner, h, gate, { paint, gold, slits, team, banners, courses = true } = {}) {
  const tower = (x0, x1) => {
    const F = frustum(x0, x1, y0, y1, 0, h, 0.11, m.wall, { courses, paint: (M, len, side) => {
      if (paint) for (const [h0, c, d] of [[3, RED, 3], [6.6, TEAL, 2.6]]) shape([M(0, h0), M(len, h0), M(len, h0 + d), M(0, h0 + d)], c, null, 0.8);
      under(M, 0, len, h, 5, 0.22);
    } });
    cornice(x0 + 0.11, x1 - 0.11, y0 + 0.11, y1 - 0.11, h, m, { d: Math.round(h * 0.12) + 1, o: 0.08, gold });
    const len = (x1 - x0) * EDGE_PX;
    if (banners) hang(F.L, len / 2, h - 7, 11, h * 0.52, team, gold);
    if (slits && !banners) slitRow(F.L, len, h * 0.62, 2);
    return F;
  };
  tower(-outer, -inner);
  // portal: verga mais baixa que as torres; as beiras seguem a inclinação delas
  const M = (s, hh) => Q(-inner + s / EDGE_PX, y1 - 0.09, hh), len = 2 * inner * EDGE_PX, k = 0.11 * gate / h, yf = y1 - 0.09;
  shape([Q(-inner, yf, 0), Q(inner, yf, 0), Q(inner + k + 0.03, yf, gate), Q(-inner - k, yf, gate)], tone(m.low, 1.03), () => stones((s, hh) => Q(-inner - k + s / EDGE_PX, yf, hh), 0, len + 2 * k * EDGE_PX, 0, gate, { row: 7.4, block: 14, ink: 0.16, all: 0.4 }), 1.6);
  door(M, len / 2, Math.min(16, len - 6), gate - 11, m);
  cornice(-inner - k + 0.03, inner + k, y0 + 0.14, yf, gate, m, { d: 4, o: 0.04, gold });
  if (paint) sunDisc(M, len / 2, gate - 5.8, 0.68);
  tower(inner, outer);
}
// Era III: residência de arenito com pilono baixo, pátio, pórtico de colunas e o salão atrás
function era3(b, m, team, slits) {
  soil(2.26, { c: '#9c7747', k: 0.66 });
  pad(2.04, m.floor, 0.12, 1.6);   // governador é importante: piso já na Era III
  const yard = enclosure(-1.8, 1.8, -1.85, 1.38, 15, m);
  yard.back();
  palm(-1.4, -1.35, 58, -5);
  // salão ao fundo
  const hall = frustum(-1.05, 1.25, -1.6, -0.45, 0, 42, 0.08, m.wall, { courses: true, paint: (M, len) => under(M, 0, len, 42, 6, 0.24) });
  cornice(-0.97, 1.17, -1.52, -0.53, 42, m);
  const loft = frustum(-0.55, 0.65, -1.45, -0.85, 48, 62, 0.04, m.wall, { courses: true });
  cornice(-0.51, 0.61, -1.41, -0.89, 62, m, { d: 4, o: 0.05 });
  winRow(loft.L, 1.2, 51, 3, m, 4, 6);
  winRow(hall.R, 1.15, 27, 2, m, 6, 8);
  if (slits) { slitRow(hall.R, 1.15 * EDGE_PX, 14, 3); }
  // pórtico de quatro colunas com a porta atrás
  door(hall.L, 1.15 * EDGE_PX, 13, 20, m);
  portico(-0.95, 1.15, -0.45, -0.08, 0.08, 29, 4, m);
  roofSlab(-0.95, 1.15, -0.45, 0.08, 29, 34, m, [TEAL, RED]);
  sunDisc(hall.L, 1.15 * EDGE_PX, 35.5, 0.72);
  jar(1.48, -0.1); jar(1.52, 0.2, 0.75, '#8f5433');
  pond(-1.45, -0.55, 0.35, 1.0, m);
  yard.front();
  if (slits) slitRow((s, h) => Q(1.785, 1.2 - s / EDGE_PX, h), 2.9 * EDGE_PX, 9, 5);
  pylon(m, 1.2, 1.72, 1.89, 0.45, 40, 29, { slits, paint: true });
  standard(-1.72, 1.98, 46, { team: team.c, dark: team.d }, false, 12, 24);
}
// Era IV: palácio de calcário com pilono alto, mastros, colunata no pátio e salão de dois andares
function era4(b, m, team, slits) {
  soil(2.3, { c: '#9c7747', k: 0.6 });
  pad(2.09, m.floor, 0.1, 1.8);
  const yard = enclosure(-1.9, 1.9, -1.92, 1.36, 22, m);
  yard.back();
  const hall = frustum(-1.3, 1.3, -1.7, -0.5, 0, 52, 0.09, m.wall, { courses: true, paint: (M, len) => { under(M, 0, len, 52, 7, 0.24); for (const [h, c] of [[4, RED], [8, TEAL]]) shape([M(0, h), M(len, h), M(len, h + 3), M(0, h + 3)], c, null, 0.8); } });
  cornice(-1.21, 1.21, -1.61, -0.59, 52, m);
  const top = frustum(-0.75, 0.75, -1.55, -0.85, 59, 80, 0.06, m.wall, { courses: true });
  cornice(-0.69, 0.69, -1.49, -0.91, 80, m, { d: 5 });
  winRow(top.L, 1.5, 64, 3, m, 6, 9);
  winRow(top.R, 0.7, 64, 1, m, 6, 9);
  winRow(hall.R, 1.2, 34, 2, m, 6, 9);
  if (slits) { slitRow(hall.R, 1.2 * EDGE_PX, 20, 3); }
  door(hall.L, 1.3 * EDGE_PX, 15, 24, m);
  portico(-1.2, 1.2, -0.5, -0.15, 0, 34, 4, m, 0.095);
  roofSlab(-1.2, 1.2, -0.5, 0, 34, 40, m, [TEAL, RED]);
  sunDisc(hall.L, 1.3 * EDGE_PX, 45);
  palm(-1.05, 0.55, 40, -3); palm(1.05, 0.55, 44, 4);
  yard.front();
  if (slits) slitRow((s, h) => Q(1.88, 1.15 - s / EDGE_PX, h), 2.9 * EDGE_PX, 13, 5);
  pylon(m, 1.15, 1.74, 1.98, 0.48, 54, 36, { paint: true, slits, team, banners: true });
  if (slits) for (const x of [-1.2, 1.2]) slitRow((s, h) => Q(x - 0.45 + s / EDGE_PX, 1.72, h), 0.9 * EDGE_PX, 14, 2);
  for (const [x, c] of [[-1.55, 0], [-0.72, 1], [0.72, 2], [1.55, 3]]) mast(x, 1.86, 68, team, false, (b.id || 0) + c);
}
// Era V: palácio do governador com pilono dourado, salão alto em três níveis e tronco de luz no alto
function era5(b, m, team, slits) {
  soil(2.32, { c: '#9c7747', k: 0.6 });
  pad(2.11, m.floor, 0.1, 1.8);
  royalTiles(2.11, 0.1, m.floor);
  const yard = enclosure(-1.92, 1.92, -1.96, 1.34, 28, m);
  yard.back();
  const hall = frustum(-1.45, 1.45, -1.76, -0.5, 0, 60, 0.1, m.wall, { courses: true, paint: (M, len) => { under(M, 0, len, 60, 8, 0.24); for (const [h, c] of [[4, RED], [8, TEAL], [12, GOLD]]) shape([M(0, h), M(len, h), M(len, h + 3), M(0, h + 3)], c, null, 0.8); } });
  cornice(-1.35, 1.35, -1.66, -0.6, 60, m, { gold: true });
  const mid = frustum(-0.95, 0.95, -1.62, -0.85, 67, 92, 0.07, m.wall, { courses: true });
  cornice(-0.88, 0.88, -1.55, -0.92, 92, m, { d: 5, gold: true });
  winRow(mid.L, 1.9, 73, 4, m, 6, 11);
  winRow(mid.R, 0.77, 73, 1, m, 7, 11);
  const tp = frustum(-0.42, 0.42, -1.5, -1.0, 98, 112, 0.04, m.wall, { courses: true });
  cornice(-0.38, 0.38, -1.46, -1.04, 112, m, { d: 4, gold: true });
  { const c = tp.L(0.42 * EDGE_PX, 105); oval(c[0], c[1], 5.2, 5.2, GOLD, 1.5); oval(c[0] - 1.4, c[1] - 1.6, 1.6, 1.4, '#fff3c4'); }
  winRow(hall.R, 1.26, 38, 2, m, 7, 11);
  if (slits) slitRow(hall.R, 1.26 * EDGE_PX, 22, 3);
  door(hall.L, 1.45 * EDGE_PX, 17, 28, m);
  portico(-1.36, 1.36, -0.5, -0.18, -0.04, 39, 6, m, 0.095, 0.2);
  roofSlab(-1.36, 1.36, -0.5, -0.04, 39, 46, m, [TEAL, GOLD, RED, GOLD], true);
  sunDisc(hall.L, 1.45 * EDGE_PX, 52);
  pond(-0.95, -0.4, 0.25, 0.9, m); pond(0.4, 0.95, 0.25, 0.9, m);
  palm(-1.02, 0.42, 58, -4); palm(1.3, 0.55, 50, 5);
  yard.front();
  if (slits) slitRow((s, h) => Q(1.9, 1.12 - s / EDGE_PX, h), 2.9 * EDGE_PX, 17, 5);
  pylon(m, 1.12, 1.76, 2.0, 0.5, 66, 42, { paint: true, gold: true, slits, team, banners: true });
  if (slits) for (const x of [-1.22, 1.22]) slitRow((s, h) => Q(x - 0.45 + s / EDGE_PX, 1.74, h), 0.9 * EDGE_PX, 18, 2);
  for (const [x, c] of [[-1.6, 0], [-0.75, 1], [0.75, 2], [1.6, 3]]) mast(x, 1.9, 82, team, true, (b.id || 0) + c);
}

const ERAS = [era1, era2, era3, era4, era5];
// b como no jogo (x, y, size 4, type 'keep' ou 'camp', team, flip); team = { c, d } cores do time
export function drawGovernorArt(b, era, team, slits) {
  const enemy = b.type === 'camp', m = mats(era, enemy);
  // parede da frente para as rachaduras do dano (casas do mapa); o fundo "falso" de 0,9 casa mantém a face da frente
  const w = GOVERNOR_WALL[era - 1];
  if (w && dr.track.boxes) dr.track.boxes.push([b.x + w[0], b.y + w[1] + w[3] - 0.9, w[2], 0.9, w[4], 0]);
  scene(b, () => {
    if (era === 1) era1(b, m, team, enemy);
    else if (era === 2) era2(b, m, team);
    else ERAS[era - 1](b, m, team, slits && era >= 3);
  });
}
// Altura de cada era (fogo do dano)
export const GOVERNOR_TOP = [44, 68, 80, 96, 122];
// Parede da frente para o dano: [recuo x, y, largura, fundo, altura] em casas do lote (a torre direita do pilono)
export const GOVERNOR_WALL = [null, [1.05, 0.5, 2.1, 1.55, 28], [2.5, 3.2, 1.2, 0.46, 34], [2.55, 3.15, 1.3, 0.5, 46], [2.57, 3.12, 1.3, 0.55, 56]];
