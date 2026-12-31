// Forja (Ferreiro, 2x2, Eras II–V) e Santuário (Capela, 2x2, Eras III–V) gregos. Aprovados em 31/12/2026, só no Debug civilizações.
// Obra, dano e ruína em greece-craft-site.js.
import * as K from './build-kit.js';
import { walls, column, roof, door, acro } from './greece-casa.js';
import { verga, janela } from './greece-store.js';
import { box, brazier } from './greece-temple-late.js';
import { pedestal } from './relic-art.js';
import { TEAM_COLORS, TEAM_COLORS_DARK } from '../config.js';
const { P, scene, shape, pen, beam, oval, tone, flat, lit, soil, lathe, lerp } = K;
const STONE = '#bfb29a', WHITE = '#ebe2cc', B3 = '#d2b684', B4 = '#e4d5ae', MARBLE = '#eee4cc', LIME = '#dcc79c', ROOF = '#bd7744', WOOD = '#8a5a30', GOLD = '#e9b93a', CLAY = '#b98a62', DARK = '#2c1c14';
const COR = { 2: WHITE, 3: B3, 4: B4, 5: MARBLE }, BASE = { 2: STONE, 3: B3, 4: B4, 5: MARBLE };
let TEAM, DK;   // cores do time de quem está sendo desenhado
const viga = (a, b, w = 2.6, c = WOOD) => beam([P(...a), P(...b)], w, c);
const trim = e => e === 2 ? '#9a7146' : tone(BASE[e], 1.08);
const chao = e => { if (e < 4) soil(1.04, { c: '#8a6c42', fade: .86 }); else K.pad(.98, e === 5 ? '#e4dcc6' : '#d9cdb0', 0, 1.6); };
const estandarte = (x, y, h) => K.standard(x, y, h, { team: TEAM, dark: DK }, false, 8, 16);
const pano = (M, s, z, w, len, e) => K.cloth(M, s, z, w, len, TEAM, DK, e === 5);
const filete = (a, b) => { pen([a, b], '#2a1a12', 3); pen([a, b], GOLD, 1.7); };
function telhadinho(a0, A, wt, col, ht, hc, e) {   // o mesmo da Oficina de cerco aprovada (corre em y)
  const c = COR[e], Q = (a, w, z) => P(w, a, z), a1 = A + .02, wf = col + .11, hf = hc + 4;
  const q = [Q(a0, wf, hf), Q(a1, wf, hf), Q(a1, wt, ht), Q(a0, wt, ht)], ys = q.map(p => p[1]);
  shape(q, flat(ROOF, .9, Math.min(...ys), Math.max(...ys)), () => { for (let a = a0; a <= a1; a += .17) pen([Q(a, wf, hf), Q(a, wt, ht)], 'rgba(70,30,14,.55)', 1.2); }, 1.8);
  shape([Q(a0, wf, hf), Q(a1, wf, hf), Q(a1, wf, hf - 2.5), Q(a0, wf, hf - 2.5)], tone(ROOF, .8), null, 1.2);
  const wm = col + .07;
  shape([Q(A, wt, hc), Q(A, wm, hc), Q(A, wm, lerp(hf, ht, (wf - wm) / (wf - wt))), Q(A, wt, ht)], tone(c, lit('L')), null, 1.4);
  beam([Q(a1, wt, ht), Q(a1, wf, hf - 1)], 2.4, tone(ROOF, .92));
  if (e === 5) pen([Q(a0, wf, hf - 1), Q(a1, wf, hf - 1)], GOLD, 2);
}
// ---------- Ferreiro ----------
function forja(x, y, z2, e) {   // forja de alvenaria: fornalha larga, coifa e o mesmo cano da chaminé subindo para dentro do telhado
  const c = e === 2 ? STONE : BASE[e], w = .17, v = .09, z0 = 10, z1 = 16;
  box(x - w, x + w, y - w, y + w, 0, z0, c, true);
  const q = [P(x - .11, y + w, 1), P(x + .09, y + w, 1), P(x + .09, y + w, 6), P(x - .01, y + w, 9), P(x - .11, y + w, 6)];
  shape(q, DARK, () => { const [a, b] = P(x - .01, y + w, 3); oval(a, b, 4.6, 3, '#f07a26'); oval(a, b + .5, 2.4, 1.6, '#ffc24a'); }, 1.3);
  shape([P(x - w, y + w, z0), P(x + w, y + w, z0), P(x + v, y + v, z1), P(x - v, y + v, z1)], tone(c, lit('L')), null, 1.6);
  shape([P(x + w, y + w, z0), P(x + w, y - w, z0), P(x + v, y - v, z1), P(x + v, y + v, z1)], tone(c, lit('R')), null, 1.6);
  walls(x - v, x + v, y - v, y + v, z1, z2, c, true);
}
function chamine(x, y, z0, z1, e) {
  const c = e === 2 ? STONE : BASE[e]; box(x - .09, x + .09, y - .09, y + .09, z0, z1, c, true); box(x - .12, x + .12, y - .12, y + .12, z1, z1 + 4, e === 5 ? MARBLE : tone(c, 1.05));
  K.plume(P(x, y, z1 + 7));
}
function bigorna(x, y, e) {
  lathe(x, y, [[0, .1], [7, .09]], WOOD, null, 1.5); K.lid(x, y, .088, 7, '#d9b27c', 1.1);
  box(x - .06, x + .06, y - .04, y + .04, 7, 10, '#59606b'); box(x - .14, x + .14, y - .055, y + .055, 10, 13, e === 5 ? '#8b939e' : '#737b87');
}
function tina(x, y, e) { const c = e === 2 ? STONE : BASE[e]; box(x - .15, x + .15, y - .1, y + .1, 0, 8, c, true); shape([P(x - .11, y - .06, 8), P(x + .11, y - .06, 8), P(x + .11, y + .06, 8), P(x - .11, y + .06, 8)], '#3f93ad', null, 1); }
function escudo(x, y, z, r, c) { const at = (q, a) => P(x + Math.cos(a) * q / K.EDGE_PX, y, z + Math.sin(a) * q); for (const [q, f, w] of [[r, '#c8963c', 1.4], [r * .68, c, 1], [r * .22, '#f0cc7c', .8]]) shape(Array.from({ length: 18 }, (_, i) => at(q, i * Math.PI / 9)), f, null, w); }
function cavalete(x0, x1, y, n, e) {
  for (const x of [x0, x1]) viga([x, y, 0], [x, y, 20], 2.4);
  viga([x0 - .03, y, 18], [x1 + .03, y, 18], 2.2);
  for (let i = 0; i < n; i++) escudo(lerp(x0, x1, (i + .5) / n), y + .03, 10, 7, TEAM);
}
function ferreiro(e) {
  chao(e);
  const x0 = -.92, x1 = -.02, y0 = -.9, y1 = .05, h = { 2: 28, 3: 34, 4: 44, 5: 56 }[e], H = 13, c = COR[e];
  walls(x0, x1, y0, y1, 0, 6, BASE[e], true); walls(x0, x1, y0, y1, 6, h, c, e > 2);
  const F = K.face('L', x0, x1, y1), m = F.len / 2;
  door(F, m, 11, 19); verga(F, m, 21.6, 19, trim(e));
  if (e === 3) janela(K.face('R', y0, y1, x1), 8, 19, 6, 8, trim(e));
  if (e === 5) for (const t of [.22, .5, .78]) janela(F, F.len * t, 39, 6, 10, trim(e));
  if (e >= 4) for (const d of [-10.5, 10.5]) pano(F, m + d, e === 4 ? 36 : 32, 5, e === 4 ? 20 : 18, e);
  roof('y', y0, y1, x0, x1, h, H, { wall: c });
  { const cx = (x0 + x1) / 2; for (const [r, f, w] of [[2.8, '#c8963c', 1.1], [1.2, '#8a6428', 0]]) shape(Array.from({ length: 16 }, (_, i) => P(cx + Math.cos(i * Math.PI / 8) * r / K.EDGE_PX, y1 + .03, h + 5.6 + Math.sin(i * Math.PI / 8) * r)), f, null, w); }
  if (e === 5) { filete(P(x1 + .08, y1 + .08, h), P(x1 + .08, y0 - .06, h)); acro((x0 + x1) / 2, y1 + .03, h + H, .75); }
  // telheiro da forja, encostado na lateral
  const col = e >= 4 ? .76 : .68, hc = { 2: 24, 3: 27, 4: 29, 5: 32 }[e], ht = e >= 4 ? (e === 4 ? 40 : 42) : h - (e === 2 ? 0 : 2);

  forja(.18, -.24, hc + 2, e);
  const poste = y => e === 2 ? lathe(col, y, [[0, .045], [hc, .04]], WOOD, null, 1.4) : column(col, y, 0, hc, .058, c);
  for (const y of e >= 4 ? [y0 + .08, -.42, -.02] : [y0 + .08, -.02]) poste(y);
  if (e >= 3) box(col - .06, col + .06, y0, y1, hc, hc + 4, c); else viga([col, y0, hc + 2], [col, y1, hc + 2], 3);
  telhadinho(y0, y1, x1 + .07, col, ht, hc, e);
  chamine(.18, -.24, ht - 6, ht + (e === 2 ? 12 : 16), e);
  // terreiro
  bigorna(.12, .48, e); tina(.86, .26, e);
  if (e >= 3) cavalete(-.82, -.2, .62, e >= 4 ? 3 : 2, e);
  if (e === 2) for (const [y, z] of [[.5, 2.5], [.64, 2.5], [.57, 6.5]]) K.log(P(-.78, y, z), P(-.4, y, z), 2.4);
  if (e === 3) estandarte(-.96, .9, 38);
}
// ---------- Santuário (Capela): recinto sagrado a céu aberto com tholos redondo, oliveira e altar ----------
const EP = K.EDGE_PX, RAD = Math.PI / 180;
export const muroSagrado = (e, h = 9) => {   // só os fundos, UMA peça, quina em meia-esquadria
  const c = e === 5 ? '#d9d0bb' : '#b7a78b', t = .1, A = -.96, B = .96;
  for (const [side, a0, a1, at] of [['L', A + t, B, A + t], ['R', A + t, B, A + t]]) { const M = K.face(side, a0, a1, at), q = [M(0, 0), M(M.len, 0), M(M.len, h), M(0, h)]; shape(q, tone(c, lit(side)), () => K.stones(M, 0, M.len, 0, h, { row: 4.5, block: 9, all: .55 }), 1.6); }
  for (const [side, at] of [['L', B], ['R', B]]) { const M = K.face(side, A, A + t, at); shape([M(0, 0), M(M.len, 0), M(M.len, h), M(0, h)], tone(c, lit(side)), () => K.stones(M, 0, M.len, 0, h, { row: 4.5, block: 9, all: .55 }), 1.6); }
  shape([P(A, A, h), P(B, A, h), P(B, A + t, h), P(A + t, A + t, h), P(A + t, B, h), P(A, B, h)], tone(c, 1.08), null, 1.6);
};
export function oliveira(x, y, k) {
  lathe(x, y, [[0, .085 * k], [6 * k, .05 * k], [17 * k, .04 * k]], '#7a6248', null, 1.4);
  const [a, b] = P(x, y, 22 * k);
  for (const [dx, dy, r, c] of [[-8, 3, 8, '#6f8453'], [8, 2, 8, '#778c5a'], [0, -4, 10, '#8a9f6c'], [1, 5, 7, '#66794c']]) oval(a + dx * k, b + dy * k, r * k, r * .8 * k, c, 1.3);
  for (const [dx, dy] of [[-10, 0], [-4, -7], [3, -9], [7, -2], [10, 3], [-2, 5], [4, 3]]) pen([[a + (dx - 1.6) * k, b + (dy + .8) * k], [a + (dx + 1.6) * k, b + (dy - .8) * k]], '#b4c492', 1);
}
function tripe(x, y, z, k = 1) {
  const [a, b] = P(x, y, z);
  for (const d of [-4, 0, 4]) beam([[a + d * k, b], [a + d * .6 * k, b - 9 * k]], 1.3, '#8f6426');
  shape([[a - 6 * k, b - 12 * k], [a - 4 * k, b - 8 * k], [a + 4 * k, b - 8 * k], [a + 6 * k, b - 12 * k]], '#c8963c', null, 1.3);
  oval(a, b - 12 * k, 6 * k, 2 * k, '#f0cc7c', 1.1);
}
function disco3(x, y, r, z0, z1, c) { lathe(x, y, [[z0, r], [z1, r]], c, null, 1.6); K.lid(x, y, r - .012, z1, tone(c, 1.1), 1.2); }
function cone3(x, y, r, h, H, e) {   // telhado redondo: contorno = beiral inteiro + bico, telhas saindo do bico
  const apex = P(x, y, h + H), eave = Array.from({ length: 48 }, (_, i) => { const a = i * 7.5 * RAD; return P(x + r * Math.cos(a), y + r * Math.sin(a), h - 1); });
  const all = [...eave, apex].sort((p, q) => p[0] - q[0] || p[1] - q[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = list => { const out = []; for (const p of list) { while (out.length > 1 && turn(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop(); out.push(p); } return out.slice(0, -1); };
  const hull = [...half(all), ...half([...all].reverse())], ys = hull.map(p => p[1]);
  shape(hull, flat(ROOF, 1.03, Math.min(...ys), Math.max(...ys)), () => {
    shape([apex, [apex[0] + 90, apex[1] - 40], [apex[0] + 90, apex[1] + 80], [apex[0] + 6, apex[1] + 80]], 'rgba(60,25,12,.2)', null, 0);
    for (let a = -90; a < 270; a += 20) pen([P(x + r * Math.cos(a * RAD), y + r * Math.sin(a * RAD), h - 1), apex], 'rgba(70,30,14,.55)', 1.2);
  }, 1.8);
  pen(Array.from({ length: 25 }, (_, i) => { const a = (-45 + i * 7.5) * RAD; return P(x + r * Math.cos(a), y + r * Math.sin(a), h - 1); }), e === 5 ? GOLD : tone(ROOF, .8), e === 5 ? 2 : 2.4);
}
function sagrado(e) {
  soil(1.04, { c: '#8a6c42', fade: .86 });
  if (e >= 4) K.pad(.96, e === 5 ? '#e4dcc6' : '#d9cdb0', 0, 1.6);
  muroSagrado(e);
  oliveira(.8, -.72, { 3: 1.15, 4: 1.35, 5: 1.5 }[e]);
  const x = -.06, y = -.06, R = .7, c = COR[e], n = { 3: 8, 4: 10, 5: 10 }[e], H = { 3: 30, 4: 36, 5: 40 }[e];
  disco3(x, y, R + .18, 0, 4, e === 5 ? MARBLE : LIME); disco3(x, y, R + .09, 4, 8, e === 3 ? LIME : MARBLE);
  let F = 8; if (e === 5) { disco3(x, y, R + .04, 8, 12, MARBLE); F = 12; }
  const T = F + H, cols = Array.from({ length: n }, (_, i) => (45 + 180 / n + i * 360 / n) * RAD).sort((p, q) => (Math.cos(p) + Math.sin(p)) - (Math.cos(q) + Math.sin(q)));
  const col = a => column(x + R * Math.cos(a), y + R * Math.sin(a), F, T, .062, c);
  cols.filter(a => Math.cos(a) + Math.sin(a) < 0).forEach(col);
  if (e === 3) { disco3(x, y, .22, F, F + 5, LIME); tripe(x, y, F + 5, 1.7); }
  else {
    const r = .46;
    lathe(x, y, [[F, r], [T, r]], c, M => K.stones(M, -M.a, M.a, F, T, { row: 6, block: 9, all: .55 }), 1.7);
    const q = (d, z, k = r) => P(x + k * Math.cos((45 + d) * RAD), y + k * Math.sin((45 + d) * RAD), z);
    shape([q(-20, F), q(20, F), q(20, F + H * .68), q(0, F + H * .72), q(-20, F + H * .68)], MARBLE, null, 1.4);
    shape([q(-15, F), q(15, F), q(15, F + H * .62), q(0, F + H * .65), q(-15, F + H * .62)], e === 5 ? '#a9772f' : '#8f6233', () => pen([q(0, F), q(0, F + H * .63)], '#3a2418', 1.2), 1.3);
    for (const d of [-5, 5]) oval(...q(d, F + H * .32), 1.1, 1.1, GOLD);
  }
  cols.filter(a => Math.cos(a) + Math.sin(a) >= 0).forEach(col);
  lathe(x, y, [[T, R + .09], [T + 8, R + .09]], c, null, 1.7);
  for (let a = -35; a <= 125; a += 20) { const p = z => P(x + (R + .09) * Math.cos(a * RAD), y + (R + .09) * Math.sin(a * RAD), z); pen([p(T + 2.5), p(T + 7)], '#6d5a48', 2.6); }
  if (e === 5) pen(Array.from({ length: 13 }, (_, i) => { const a = (-45 + i * 15) * RAD; return P(x + (R + .09) * Math.cos(a), y + (R + .09) * Math.sin(a), T + 1); }), GOLD, 1.8);
  if (e < 5) { cone3(x, y, R + .16, T + 9, e === 3 ? 22 : 27, e); const h = T + 9 + (e === 3 ? 22 : 27); if (e === 3) { const [a, b] = P(x, y, h + 2); oval(a, b + 1, 2.4, 2.8, '#c8963c', 1.2); } else tripe(x, y, h - 2, .8); }
  else {   // V: telhado em dois andares com lanterna de colunas
    cone3(x, y, R + .16, T + 9, 17, e);
    const d0 = T + 19, d1 = d0 + 14, r = .34;
    disco3(x, y, r + .05, d0, d0 + 3, MARBLE); lathe(x, y, [[d0 + 3, r - .08], [d1, r - .08]], '#8d7d68', null, 1.4);
    for (const a of [-45, 0, 45, 90, 135]) column(x + r * Math.cos(a * RAD), y + r * Math.sin(a * RAD), d0 + 3, d1, .038, MARBLE);
    disco3(x, y, r + .06, d1, d1 + 4, MARBLE); cone3(x, y, r + .1, d1 + 5, 16, e); tripe(x, y, d1 + 19, .85);
  }
  if (e >= 4) for (const d of [-36, 36]) {   // panos do time pendurados do friso, um de cada lado da porta
    const a = (45 + d) * RAD, k = R + .13, M = (s, z) => P(x + k * Math.cos(a) + s / EP * Math.sin(a), y + k * Math.sin(a) - s / EP * Math.cos(a), z); M.side = 'L';
    pano(M, 0, T + 1, 6, e === 4 ? 22 : 26, e);
  }
  if (e === 3) estandarte(-.68, .74, 40);
  if (e === 5) { box(-.77, -.59, .65, .83, 0, 8, MARBLE); column(-.68, .74, 8, 32, .055, MARBLE); tripe(-.68, .74, 32, .8); }
  // fogo: o mesmo braseiro em pedestal já aprovado no Templo grego
  brazier(.94, .24, 0, 8, e === 3 ? STONE : BASE[e], e === 5);
}
const pintar = (b, fn) => { TEAM = TEAM_COLORS[b.team]; DK = TEAM_COLORS_DARK[b.team]; scene(b, fn); };
export function forjaGrega(b, era) { pintar(b, () => ferreiro(era)); }
// pedestais de relíquia: um de cada lado da porta, para fora dos degraus; só aparecem com relíquia
const SPOTS = [[-.34, .92], [.92, -.34]];
export function santuarioGrego(b, era) { pintar(b, () => { sagrado(era); SPOTS.forEach(([x, y], i) => { if (b.relics && b.relics[i]) pedestal(x, y, era, b.relics[i]); }); }); }
