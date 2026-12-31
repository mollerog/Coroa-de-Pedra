// Quartel e Campo de arqueiros gregos (3x3), Eras II–V. Só volumes.
import * as K from '/js/render/build-kit.js';
import { cam, G } from '/js/state.js';
import { setContext, style, ctx } from '/js/render/draw.js';
import { worldToScreen } from '/js/camera.js';
import { walls, column, roof, door, acro, acroR, amphora } from '/amostra/casa.js';
import { verga, friso } from '/amostra/deposito.js';
import { TEAM_COLORS, TEAM_COLORS_DARK } from '/js/config.js';
import { janela } from '/amostra/deposito.js';
import { muroPatio } from '/amostra/muro.js';
const { P, scene, shape, pen, beam, oval, tone, flat, lit, soil, lathe, lerp } = K;
const STONE = '#bfb29a', WHITE = '#ebe2cc', B3 = '#d2b684', B4 = '#e4d5ae', MARBLE = '#eee4cc', ROOF = '#bd7744', WOOD = '#8a5a30', GOLD = '#e9b93a';
const COR = { 2: WHITE, 3: B3, 4: B4, 5: MARBLE }, BASE = { 2: STONE, 3: B3, 4: B4, 5: MARBLE };
const top = (x0, x1, y0, y1, z, c) => shape([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], c, null, 1.4);
const caixa = (x0, x1, y0, y1, z0, z1, c, st) => { walls(x0, x1, y0, y1, z0, z1, c, st); top(x0, x1, y0, y1, z1, tone(c, 1.08)); };
const post = (x, y, z, h, r = .035) => lathe(x, y, [[z, r], [h, r * .9]], WOOD, null, 1.3);
const trim = e => e === 2 ? '#9a7146' : tone(BASE[e], 1.08);
const juntas = (a, b) => { for (let t = a; t <= b; t += .34) { pen([P(t, a), P(t, b)], 'rgba(120,100,70,.22)', .9); pen([P(a, t), P(b, t)], 'rgba(120,100,70,.22)', .9); } };
const chao = e => { if (e < 4) soil(1.5, { c: '#8a6c42', fade: .86 }); else { K.pad(1.42, e === 5 ? '#e4dcc6' : '#d9cdb0', 0, 1.6); juntas(-1.36, 1.36); } };
function predio(axis, e, x0, x1, y0, y1, h, H) {   // corpo com base, parede e duas águas
  const c = COR[e]; walls(x0, x1, y0, y1, 0, 7, BASE[e], true); walls(x0, x1, y0, y1, 7, h, c, e > 2);
  return () => { axis === 'x' ? roof('x', x0, x1, y0, y1, h, H, { wall: c }) : roof('y', y0, y1, x0, x1, h, H, { wall: c });
    if (e === 5) axis === 'x' ? pen([P(x0 - .07, y1 + .07, h), P(x1 + .02, y1 + .07, h)], GOLD, 2) : pen([P(x1 + .07, y0 - .07, h), P(x1 + .07, y1 + .02, h)], GOLD, 2); };
}
const TEAM = TEAM_COLORS[0], DARK_T = TEAM_COLORS_DARK[0], EP = K.EDGE_PX;
const porta = (M, s, w, h, e) => {   // II madeira; III verga de pedra; IV–V porta escura com cravos de bronze/ouro
  door(M, s, w, h);
  verga(M, s, h + 2.6, w + 8, e === 2 ? '#9a7146' : tone(BASE[e], 1.1));
  if (e >= 4) for (const d of [-w * .26, w * .26]) for (const v of [5, h - 6]) oval(...M(s + d, v), .9, .9, GOLD);
};
const bandeira = p => K.pennant([p[0], p[1] - 1], 15, 12, TEAM, DARK_T, false, 0);
const estandarte = (x, y, h) => K.standard(x, y, h, { team: TEAM, dark: DARK_T }, false, 8, 16);
const pano = (M, s, z, w, len, e) => K.cloth(M, s, z, w, len, TEAM, DARK_T, e === 5);
function disco(face, x, y, z, rr) {   // no plano da face do frontão
  const at = (q, a) => face === 'L' ? P(x + Math.cos(a) * q / EP, y, z + Math.sin(a) * q) : P(x, y + Math.cos(a) * q / EP, z + Math.sin(a) * q);
  for (const [q, c, w] of [[rr, '#c8963c', 1.2], [rr * .45, '#8a6428', 0]]) shape(Array.from({ length: 20 }, (_, i) => at(q, i * Math.PI / 10)), c, null, w);
}
const filete = (a, b) => { pen([a, b], '#2a1a12', 3); pen([a, b], GOLD, 1.7); };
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
// telhadinho por baixo do telhado principal (mesma solução do Posto aprovado): nasce na beirada dele, termina nas mesmas pontas,
// lateral fechada sobre o pilar e moldura na beirada. eixo 'x' corre em x; 'y' corre em y. A = plano da parede na ponta
function telhadinho(axis, aTop, a0, A, wt, col, ht, hc, e, rente) {
  const c = COR[e], Q = (a, w, z) => axis === 'x' ? P(a, w, z) : P(w, a, z), a1 = rente ? A : A + .02, wf = col + .11, hf = hc + 4;
  const q = [Q(a0, wf, hf), Q(a1, wf, hf), Q(a1, wt, ht), Q(aTop, wt, ht)], ys = q.map(p => p[1]);
  shape(q, flat(ROOF, axis === 'x' ? 1.02 : .9, Math.min(...ys), Math.max(...ys)), () => { for (let a = a0; a <= a1; a += .17) pen([Q(a, wf, hf), Q(a, wt, ht)], 'rgba(70,30,14,.55)', 1.2); }, 1.8);
  shape([Q(a0, wf, hf), Q(a1, wf, hf), Q(a1, wf, hf - 2.5), Q(a0, wf, hf - 2.5)], tone(ROOF, .8), null, 1.2);
  const wm = col + .07;
  shape([Q(A, wt, hc), Q(A, wm, hc), Q(A, wm, lerp(hf, ht, (wf - wm) / (wf - wt))), Q(A, wt, ht)], tone(c, lit(axis === 'x' ? 'R' : 'L')), null, 1.4);
  beam([Q(a1, wt, ht), Q(a1, wf, hf - 1)], 2.4, tone(ROOF, .92));
  if (e === 5) pen([Q(a0, wf, hf - 1), Q(a1, wf, hf - 1)], GOLD, 2);
}

import { part, HORSE, HORSE_C, horseGait, tiedHorse } from '/js/render/units-art.js';
import { horse } from '/js/render/egypt-troops-b.js';
import { line, at, dot } from '/js/render/fauna-art.js';
const DARK = '#2a1a10';
const piso = e => chao(e);
// baia: vão escuro com verga, meia porta e o cavalo (o mesmo do jogo) olhando para fora
function baia(M, s, w, C, e) {
  const top = 24, tr = e === 2 ? '#9a7146' : tone(BASE[e], 1.1);
  const T = (a, h0, h1, c, lw) => shape([M(s - a, h0), M(s + a, h0), M(s + a, h1), M(s - a, h1)], c, null, lw);
  T(w / 2 + 2, 0, top + 2, tr, 1.5); T(w / 2, 0, top, DARK, 1); T(w / 2 + 3, top + 2, top + 5.5, tr, 1.3);
  const [x, y] = M(s - 1, 9), k = .82;
  ctx.save(); K.trace([M(s - w / 2, 0), M(s + w / 2, 0), [M(s + w / 2, 0)[0] + 9, M(s + w / 2, 0)[1] - 8], [M(s + w / 2, 0)[0] + 9, M(s + w / 2, top)[1]], M(s + w / 2, top), M(s - w / 2, top)]); ctx.clip();
  at(x - 2.5 * k, y, 0, () => {
    ctx.scale(k, k); part(HORSE.neck, C.body);
    at(4, -9.4, .12, () => { part(HORSE.ear, C.body); part(HORSE.head, C.body, () => oval(7.6, 5, 2, 1.8, C.belly)); dot(1.9, -.5, .8, '#140c08'); dot(7.7, 4, .45, '#1c110b'); line('M4.6-1L3.4 4.4M-1.6 1.8L4.2 2.6', GOLD, .7); });
    part(HORSE.mane, C.mane, null, .7);
  });
  ctx.restore();
  T(w / 2, 0, 8.5, tone(WOOD, lit(M.side) * 1.04), 1.4);
  for (const d of [-w / 4, 0, w / 4]) pen([M(s + d, .8), M(s + d, 7.8)], 'rgba(60,32,12,.55)', .9);
}
function cavalo(x, y, face = 1) { const [px, py] = P(x, y); tiedHorse(px, py, 'cavalry', face); }
function cocho(x, y, e) { caixa(x - .27, x + .27, y - .11, y + .11, 0, 7, BASE[e === 2 ? 2 : e], true); shape([P(x - .2, y + .06, 7), P(x + .2, y + .06, 7), P(x + .2, y - .06, 7), P(x - .2, y - .06, 7)], '#3f93ad', null, 1); }
function feno(x, y, z = 0) { caixa(x, x + .28, y, y + .2, z, z + 9, '#d0ab55'); for (const u of [.09, .19]) pen([P(x + u, y + .2, z), P(x + u, y + .2, z + 9), P(x + u, y, z + 9)], 'rgba(90,58,20,.65)', 1.2); }
export function estabulo(e) {
  piso(e); muroPatio(false);
  const x0 = -1.28, x1 = -.62, y1 = .82, h = e === 3 ? 38 : 46, c = COR[e], ya = e === 3 ? -1.25 : -.72;
  if (e >= 4) {   // prédio alto do palheiro nos fundos (IV: só o canto; V: de ponta a ponta)
    const H = e === 4 ? 66 : 76, bx = e === 4 ? x1 : 1.15, y0 = e === 4 ? -1.27 : -1.32, fim = predio('x', e, -1.3, bx, y0, ya, H, 14);
    const F = K.face('L', -1.3, bx, ya), R = K.face('R', y0, ya, bx);
    janela(R, R.len / 2, H - 19, 7, 11, trim(e));
    if (e === 5) { for (const t of [.4, .63, .86]) janela(F, F.len * t, H - 19, 6, 11, trim(e)); baia(F, F.len * .46, 13, HORSE_C.horsearcher, e); baia(F, F.len * .72, 13, HORSE_C.cavalry, e); }
    fim();
  }
  const teto = predio('y', e, x0, x1, ya, y1, h, 14);
  const S = K.face('R', ya, y1, x1), n = 3, cores = [HORSE_C.cavalry, HORSE_C.horsearcher, HORSE_C.lancer];
  for (let i = 0; i < n; i++) baia(S, S.len * (i + .5) / n, e === 3 ? 13.5 : 11.5, cores[i], e);
  { const F = K.face('L', x0, x1, y1); janela(F, F.len / 2, 16, 6, 9, trim(e)); }
  teto();
  if (e >= 4) {   // alpendre das baias, por baixo do telhado principal (padrão A)
    const col = x1 + .34, hc = 33;
    for (const y of [ya + (e === 4 ? .13 : .07), (ya + y1) / 2 + .04, y1 - .08]) column(col, y, 0, hc, .05, c);
    const fundo = e === 4 ? ya - .07 : ya;   // IV: termina na mesma ponta do telhado principal, cobrindo o capitel
    caixa(col - .055, col + .055, e === 4 ? ya + .09 : ya, y1, hc, hc + 4, c);
    telhadinho('y', fundo, fundo, y1, x1 + .07, col, h, hc, e, true);
    if (e === 5) acro((x0 + x1) / 2, y1 + .03, h + 14, .65);
  }
  disco('L', (x0 + x1) / 2, y1 + .03, h + 5, 2.6);
  if (e >= 4) { disco('R', e === 4 ? x1 + .03 : 1.18, (-1.32 + ya) / 2, (e === 4 ? 66 : 76) + 5, 2.6); const F = K.face('L', x0, x1, y1); for (const d of [-7.6, 7.6]) pano(F, F.len / 2 + d, 34, 5, 20, e); }
  if (e === 5) acroR(1.18, (-1.32 + ya) / 2, 90, .75);
  if (e === 3) { estandarte(-1.18, 1.14, 44); feno(.55, -1.2); feno(.86, -1.2); feno(.7, -1.18, 9); }
  cocho(.62, e === 5 ? -.3 : -.62, e);
  if (e === 4) { feno(.62, -1.2); feno(.92, -1.2); feno(.77, -1.18, 9); }
  cavalo(.45, .45, 1); feno(.9, .72); feno(-.8, 1.06);
  muroPatio(true);
}
// ---------- Oficina de cerco: galpão de portão alto, pátio aberto com a máquina em montagem ----------
export function roda(x, y, r, eixo = 'x') {
  const at3 = (q, a, z = r) => eixo === 'x' ? P(x + Math.cos(a) * q / EP, y, z + Math.sin(a) * q) : P(x, y + Math.cos(a) * q / EP, z + Math.sin(a) * q);
  const anel = q => Array.from({ length: 18 }, (_, i) => at3(q, i * Math.PI / 9));
  shape(anel(r), '#6e4524', null, 1.4); shape(anel(r * .68), '#b98a55', null, 1);
  for (let i = 0; i < 4; i++) pen([at3(r * .68, i * Math.PI / 4), at3(r * .68, i * Math.PI / 4 + Math.PI)], '#5a3a22', 1.3);
  const o = at3(0, 0); oval(o[0], o[1], 1.8, 1.8, '#c8963c', 1);
}
const viga = (a, b, w = 2.6, c = WOOD) => beam([P(...a), P(...b)], w, c);
function ariete(cx, cy) {
  const a = cx - .5, b = cx + .5, d = .2;
  for (const x of [a + .14, b - .14]) roda(x, cy - d, 7);
  viga([a, cy - d, 9], [b, cy - d, 9], 3); for (const x of [a + .06, b - .06]) { viga([x, cy - d, 9], [x, cy, 33], 2.4); }
  viga([a + .3, cy, 30], [a + .3, cy, 19], 1, '#6b4a2a'); viga([b - .3, cy, 30], [b - .3, cy, 19], 1, '#6b4a2a');
  viga([a - .02, cy, 17], [b + .2, cy, 17], 6, '#9a6a3a');
  const [hx, hy] = P(b + .24, cy, 17); oval(hx, hy, 4.2, 4.6, '#c8963c', 1.5);
  viga([a + .06, cy, 33], [b - .06, cy, 33], 2.4);
  viga([a, cy + d, 9], [b, cy + d, 9], 3); for (const x of [a + .06, b - .06]) viga([x, cy + d, 9], [x, cy, 33], 2.4);
  for (const x of [a + .14, b - .14]) roda(x, cy + d, 7);
}
function chassi(cx, cy, L, d, r) {
  const a = cx - L / 2, b = cx + L / 2;
  for (const x of [a + .1, b - .1]) roda(x, cy - d, r);
  viga([a, cy - d, r + 2], [b, cy - d, r + 2], 3.6);
  for (const x of [a + .04, cx, b - .04]) viga([x, cy - d, r + 2], [x, cy + d, r + 2], 3);
  return () => { viga([a, cy + d, r + 2], [b, cy + d, r + 2], 3.6); for (const x of [a + .1, b - .1]) roda(x, cy + d, r); };
}
function catapulta(cx, cy) {
  const d = .2, fim = chassi(cx, cy, .9, d, 7);
  for (const s of [-d, d]) { viga([cx + .1, cy + s, 9], [cx + .1, cy + s, 30], 3); viga([cx - .24, cy + s, 9], [cx + .1, cy + s, 26], 2.2); }
  viga([cx + .1, cy - d, 29], [cx + .1, cy + d, 29], 3.4);
  viga([cx + .2, cy, 14], [cx - .42, cy, 34], 3.4, '#9a6a3a');
  const [sx, sy] = P(cx - .44, cy, 35); oval(sx, sy, 6, 3.4, '#6e4524', 1.4); oval(sx, sy - 2.4, 3.6, 3.4, '#b7a78b', 1.3);
  fim();
}
function litobolo(cx, cy) {   // lançador de pedras de torção: duas torres de molas na frente e a calha inclinada
  const d = .24, fim = chassi(cx, cy, 1.05, d, 8);
  viga([cx - .1, cy, 10], [cx - .1, cy, 24], 3.6);
  viga([cx - .58, cy, 14], [cx + .5, cy, 30], 5, '#b98a55');   // calha inclinada
  const torre = o => { caixa(cx + .2, cx + .34, cy + o - .07, cy + o + .07, 12, 34, '#9a6a3a'); for (const z of [16, 29]) pen([P(cx + .2, cy + o + .07, z), P(cx + .34, cy + o + .07, z), P(cx + .34, cy + o - .07, z)], '#c8963c', 2.2); };
  torre(-.24); torre(.24);
  viga([cx + .27, cy - .3, 36], [cx + .27, cy + .3, 36], 3.4);
  for (const o of [-1, 1]) viga([cx + .27, cy + o * .24, 24], [cx + .08, cy + o * .46, 24], 3, '#6e4524');
  pen([P(cx + .08, cy - .46, 24), P(cx - .38, cy, 18), P(cx + .08, cy + .46, 24)], '#3a2418', 1.5);
  const [px, py] = P(cx - .36, cy, 21); oval(px, py, 4.6, 4.4, '#b7a78b', 1.3);
  fim();
}
function toras(x, y, e) { for (const [dy, z] of [[0, 3], [.15, 3], [.3, 3], [.075, 7.6], [.225, 7.6]]) K.log(P(x, y + dy, z), P(x + .55, y + dy, z), 3); }
function pedras(x, y) { for (const [dx, dy, z] of [[0, 0, 4], [.16, 0, 4], [.32, 0, 4], [.08, .12, 4], [.24, .12, 4], [.08, .04, 9.5], [.23, .04, 9.5]]) { const [a, b] = P(x + dx, y + dy, z); oval(a, b, 5, 4.6, '#b7a78b', 1.3); oval(a - 1.4, b - 1.4, 1.6, 1.3, '#cfc2a8'); } }
function guindaste(x, y, H, e) {
  viga([x - .2, y - .12, 0], [x, y, H], 3); viga([x + .2, y - .12, 0], [x, y, H], 3); viga([x, y + .2, 0], [x, y, H], 3);
  viga([x, y, H - 4], [x - .38, y + .14, H + 4], 2.6);
  const t = P(x - .38, y + .14, H + 4), g = P(x - .38, y + .14, H - 26);
  pen([t, g], '#3a2418', 1.4); oval(t[0], t[1] + 2, 2.6, 2.6, e === 5 ? GOLD : '#c8963c', 1.2);
  caixa(x - .48, x - .28, y + .06, y + .22, H - 34, H - 26, '#b7a78b');
}
function portao(M, s, w, h, e) {   // vão alto com as duas folhas abertas para fora do vão, na própria parede
  const tr = tone(BASE[e], 1.1), T = (a, b, h0, h1, c, lw) => shape([M(a, h0), M(b, h0), M(b, h1), M(a, h1)], c, null, lw);
  T(s - w / 2 - 2.5, s + w / 2 + 2.5, 0, h + 3, tr, 1.5); T(s - w / 2, s + w / 2, 0, h, DARK, 1.2);
  for (const d of [-w * .18, w * .2]) pen([M(s + d, 1), M(s + d, h - 3)], 'rgba(150,104,60,.55)', 2.4);
  pen([M(s - w / 2 + 1, h * .55), M(s + w / 2 - 1, h * .55)], 'rgba(150,104,60,.55)', 2.2);
  for (const [a, b] of [[s - w / 2, s - w * .28], [s + w * .28, s + w / 2]]) { T(a, b, 0, h - 1, tone(WOOD, lit(M.side)), 1.3); for (const z of [5, h - 7]) pen([M(a, z), M(b, z)], '#c8963c', 1.6); }
  verga(M, s, h + 3, w + 10, tr);
}
export function oficina(e) {
  piso(e);
  const x0 = -1.3, x1 = -.05, y0 = -1.3, y1 = -.2, h = { 3: 42, 4: 46, 5: 66 }[e], c = COR[e];
  const teto = predio('y', e, x0, x1, y0, y1, h, 17);
  const F = K.face('L', x0, x1, y1); portao(F, F.len / 2, 22, 31, e);
  if (e === 5) for (const t of [.2, .5, .8]) janela(F, F.len * t, 47, 6, 11, trim(e));
  if (e === 3) { const R = K.face('R', y0, y1, x1); janela(R, R.len * .3, 18, 7, 9, trim(e)); janela(R, R.len * .7, 18, 7, 9, trim(e)); }
  else if (e === 5) { const R = K.face('R', y0, y1, x1); for (const t of [.3, .7]) janela(R, R.len * t, 50, 6, 10, trim(e)); }
  teto();
  disco('L', (x0 + x1) / 2, y1 + .03, h + 6, 3);
  if (e >= 4) {   // telheiro lateral de bancada, por baixo do telhado principal (padrão A)
    const col = .48, hc = e === 4 ? 30 : 33, alto = e === 4 ? h : 46;
    const R = K.face('R', y0, y1, x1); portao(R, R.len / 2, 13, 22, e);
    caixa(.08, .26, -1.18, -.82, 0, 10, '#8a5a30'); caixa(.05, .29, -1.21, -.79, 10, 13, '#b98a55');
    for (let i = 0; i < 3; i++) column(col, lerp(y0 + .06, y1 - .08, i / 2), 0, hc, .058, c);
    caixa(col - .06, col + .06, y0, y1, hc, hc + 4, c);
    telhadinho('y', y0, y0, y1, x1 + (e === 5 ? .025 : .07), col, alto, hc, e, e === 5);
    for (const d of [-13.5, 13.5]) pano(F, F.len / 2 + d, 34, 5, 20, e);
  }
  if (e === 5) { filete(P(x1 + .08, y1 + .08, h), P(x1 + .08, y0 - .06, h)); acro((x0 + x1) / 2, y1 + .03, h + 17, .75); }
  guindaste(1.2, -1.08, e === 3 ? 56 : e === 4 ? 70 : 86, e);
  toras(-1.3, .25, e); if (e >= 4) toras(-1.3, .7, e);
  if (e === 3) { estandarte(-1.2, 1.15, 46); ariete(.62, .72); }
  else if (e === 4) catapulta(.66, .72); else litobolo(.64, .72);
  pedras(-.45, 1.0); if (e >= 4) pedras(1.05, -.2);
}
export function prancha(tipo, jogo) {
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.title = false; G.egypt = null; G.cityTech = [{}, {}]; style.cache = false;
  const q = tipo === 'estabulo', cv = document.createElement('canvas');
  cv.width = jogo ? 900 : 1500; cv.height = jogo ? 570 : 660;
  const c = cv.getContext('2d'); setContext(c); c.fillStyle = '#6f9444'; c.fillRect(0, 0, cv.width, cv.height);
  const label = (t, x, y, s = 22) => { c.font = `600 ${s}px sans-serif`; c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(t, x + 1, y + 1); c.fillStyle = '#fff'; c.fillText(t, x, y); };
  const draw = (fn, sx, sy, era, z) => { cam.zoom = z; G.age = [era, era, era]; const b = { x: 40, y: 40, size: 3 }, p = worldToScreen(41.5, 41.5); c.save(); c.translate(sx - p[0], sy - p[1]); style.seed = 11 + era; scene(b, () => fn(era), 1); c.restore(); };
  if (jogo) {
    
    [3, 4, 5].forEach((e, i) => { draw(estabulo, 160 + i * 290, 200, e, 1.5); draw(oficina, 160 + i * 290, 450, e, 1.5); label(['III', 'IV', 'V'][i], 160 + i * 290, 552, 16); });
    label('Tamanho aproximado do jogo (Estábulo em cima, Oficina de cerco embaixo)', 450, 24, 16);
  } else {
    label((q ? 'Estábulo grego' : 'Oficina de cerco grega') + ': só os volumes (time azul)', 750, 40, 26);
    [3, 4, 5].forEach((e, i) => { draw(q ? estabulo : oficina, 260 + i * 490, 450, e, 2.8); label('Era ' + ['III', 'IV', 'V'][i], 260 + i * 490, 635); });
  }
  return cv.toDataURL('image/png');
}
