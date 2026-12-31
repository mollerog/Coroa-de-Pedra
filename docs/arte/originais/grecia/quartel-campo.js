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
// telhado de uma água: borda alta (a0..a1 em wb, altura hb) descendo para a borda baixa (wf, hf). eixo 'x': corre em x; 'y': corre em y
function agua(axis, a0, a1, wb, wf, hb, hf) {
  const Q = (a, w, h) => axis === 'x' ? P(a, w, h) : P(w, a, h), q = [Q(a0, wf, hf), Q(a1, wf, hf), Q(a1, wb, hb), Q(a0, wb, hb)], ys = q.map(p => p[1]);
  shape(q, flat(ROOF, axis === 'x' ? 1.02 : .9, Math.min(...ys), Math.max(...ys)), () => { for (let a = a0; a <= a1; a += .17) pen([Q(a, wf, hf), Q(a, wb, hb)], 'rgba(70,30,14,.55)', 1.2); }, 1.8);
  shape([Q(a0, wf, hf), Q(a1, wf, hf), Q(a1, wf, hf - 2.5), Q(a0, wf, hf - 2.5)], tone(ROOF, .8), null, 1.2);
}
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
// ---------- Quartel: salão comprido no fundo, pátio de treino murado na frente ----------
// escudo redondo (áspis) num cavalete
function aspis(x, y, e) { post(x, y, 0, 10); const [a, b] = P(x, y + .03, 11); oval(a, b, 6.4, 7.4, e === 5 ? GOLD : '#c8963c', 1.5); oval(a, b, 4.8, 5.6, TEAM, 1); oval(a, b, 1.8, 2.1, e === 5 ? GOLD : '#efe4c6', 1); }
function lancas(x0, x1, y) {
  for (const x of [x0, x1]) post(x, y, 0, 11);
  for (let i = 0; i < 5; i++) { const x = lerp(x0 + .08, x1 - .08, i / 4), a = P(x, y + .08), c = P(x, y - .02, 22); beam([a, c], 1.1, '#b98a55'); shape([[c[0], c[1] - 6], [c[0] + 2, c[1] - 1.6], [c[0], c[1] + 1], [c[0] - 2, c[1] - 1.6]], '#d9a84a', null, 1); }
  beam([P(x0, y, 9.5), P(x1, y, 9.5)], 2, WOOD);
}
function boneco(x, y, k = .58) {   // boneco de treino: estaca com pé em cruz, corpo de palha amarrado, cabeça de saco e elmo velho de bronze
  const [px, py] = P(x, y), a = 0, b = 0, Q = (dx, h) => [dx, -h], PALHA = '#d2ac5c', CORDA = '#6b4a2a';
  ctx.save(); ctx.translate(px, py); ctx.scale(k, k);   // cabe abaixo da verga da porta
  for (const [dx, dy] of [[-6, -1], [6, 2]]) beam([Q(dx, -dy), Q(0, 3)], 2.6, WOOD);
  beam([Q(0, 1), Q(0, 14)], 3.2, WOOD);
  const tufo = (dx, h, vx, vy, n = 5) => { for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) * 1.5, fim = Q(dx + vx + (vy ? t : 0), h + vy + (vx ? t : 0)); pen([Q(dx, h), fim], '#7a5a24', 1.7); pen([Q(dx, h), fim], '#e9cd82', .8); } };
  tufo(0, 15, 0, -5, 7);
  beam([Q(-11, 24), Q(11, 24)], 2.4, WOOD);
  for (const d of [-1, 1]) { beam([Q(d * 4, 24.2), Q(d * 9, 24)], 4.6, PALHA); tufo(d * 9.5, 24, d * 4, 0, 4); pen([Q(d * 8, 27), Q(d * 8, 21)], CORDA, 1.3); }
  const tronco = [Q(-4.6, 14), Q(-6.2, 18), Q(-6.4, 24), Q(-4, 27.5), Q(4, 27.5), Q(6.4, 24), Q(6.2, 18), Q(4.6, 14)];
  shape(tronco, PALHA, () => {
    shape([Q(1.5, 13), Q(7, 13), Q(7, 28), Q(1.5, 28)], 'rgba(120,80,30,.28)', null, 0);
    for (const dx of [-4.4, -2.2, 0, 2.2, 4.4]) { pen([Q(dx * .9, 14), Q(dx, 27)], 'rgba(122,90,36,.6)', .7); pen([Q(dx * .9 + 1, 15), Q(dx + 1, 25)], 'rgba(255,233,170,.55)', .6); }
  }, 1.5);
  for (const h of [16.5, 22]) pen([Q(-6.2, h + .6), Q(0, h - .8), Q(6.2, h + .6)], CORDA, 1.6);
  pen([Q(-4, 27), Q(5, 17.5)], CORDA, 1.1); pen([Q(4, 27), Q(-5, 17.5)], CORDA, 1.1);
  tufo(0, 28, 0, -2.5, 4);
  oval(a, b - 31.5, 4.2, 4.4, '#d9c08a', 1.4);
  pen([Q(-2.6, 28), Q(2.6, 28)], CORDA, 1.5);
  // elmo: calota e nasal de bronze
  shape([Q(-4.8, 31.5), Q(-4.6, 35), Q(-2.4, 37.3), Q(0, 38), Q(2.4, 37.3), Q(4.6, 35), Q(4.8, 31.5), Q(2.2, 29.6), Q(1.4, 33), Q(-1.4, 33), Q(-2.2, 29.6)], '#c8963c', () => pen([Q(-2.8, 36), Q(-3.6, 33)], '#f0d58a', 1), 1.3);
  beam([Q(0, 33.6), Q(0, 30.4)], 1.2, '#c8963c');
  // crina presa numa base, caindo para trás (mesma ideia do elmo do Hoplita)
  beam([Q(0, 37.5), Q(0, 39.5)], 1.6, '#c8963c');
  shape([Q(-5.5, 39), Q(-4, 43), Q(-.5, 44.6), Q(3.5, 43.6), Q(6.6, 40.5), Q(8, 34.5), Q(5.2, 37.6), Q(2.8, 39.8), Q(-1, 40.2)], TEAM, () => { for (const d of [-3, -.5, 2, 4.5]) pen([Q(d, 40), Q(d + 1.4, 43.6)], 'rgba(10,30,90,.45)', .8); }, 1.3);
  ctx.restore();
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
function portico(e, x0, x1, yb, h, hc, n) {
  const c = COR[e], yf = yb + .36;
  for (let i = 0; i < n; i++) column(lerp(x0 + .08, x1 - .1, i / (n - 1)), yf, 0, hc, .058, c);
  caixa(x0, x1, yf - .06, yf + .06, hc, hc + 4, c); friso(K.face('L', x0, x1, yf + .06), hc + .5, tone(BASE[e], .6));
  // IV e V: o canto de cima nasce no encontro das beiradas (rincão), sem subir por cima do braço
  telhadinho('x', e === 4 ? x0 + .07 : e === 5 ? x0 : x0 - .07, e > 3 ? x0 : x0 - .07, x1, yb + (e === 5 ? .025 : .07), yf, h, hc, e, e === 5);
}
// Era III do Quartel: telhado em DOIS caimentos, peça única (mesmas telhas, mesma moldura, dobra na beirada da parede)
let VAR = 'A';
const DOIS = { A: { h: 40, H: 13, hf: 31, hc: 27 }, B: { h: 46, H: 13, hf: 28, hc: 24 } };   // A: baixo mais deitado; B: baixo mais em pé
function telhadoCorrido(x0, x1, y0, y1, { h, H, hf, hc }) {
  const c = COR[3], a0 = x0 - .07, a1 = x1 + .02, b0 = y0 - .07, b1 = y1 + .07, ym = (b0 + b1) / 2, R = h + H, k = H / (b1 - ym);
  const col = y1 + .36, wf = col + .11, wm = col + .07, low = w => h - (h - hf) * (w - b1) / (wf - b1);
  for (let i = 0; i < 4; i++) column(lerp(x0 + .08, x1 - .1, i / 3), col, 0, hc, .058, c);
  caixa(x0, x1, col - .06, col + .06, hc, hc + 4, c); friso(K.face('L', x0, x1, col + .06), hc + .5, tone(BASE[3], .6));
  const agua = (wa, ha, wb, hb, f) => { const q = [P(a0, wa, ha), P(a1, wa, ha), P(a1, wb, hb), P(a0, wb, hb)], ys = q.map(p => p[1]);
    shape(q, flat(ROOF, f, Math.min(...ys), Math.max(...ys)), () => { for (let a = a0; a <= a1; a += .18) { pen([P(a, wa, ha), P(a, wb, hb)], 'rgba(70,30,14,.55)', 1.2); pen([P(a + .04, wa, ha), P(a + .04, wb, hb)], 'rgba(255,224,185,.36)', .8); } }, 1.8); };
  agua(b0, h, ym, R, .85); agua(b1, h, ym, R, 1.05); agua(wf, hf, b1, h, VAR === 'A' ? 1.14 : .93);
  pen([P(a0, b1, h), P(a1, b1, h)], '#3a2418', 1.8);   // a dobra
  shape([P(a0, wf, hf), P(a1, wf, hf), P(a1, wf, hf - 2.5), P(a0, wf, hf - 2.5)], tone(ROOF, .8), null, 1.2);
  shape([P(x1, b0, h), P(x1, b1, h), P(x1, ym, R)], tone(c, lit('R')), null, 1.4);   // frontão
  shape([P(x1, y1, hc), P(x1, wm, hc), P(x1, wm, low(wm)), P(x1, b1, h), P(x1, y1, h)], tone(c, lit('R')), null, 1.4);   // lateral fechada sobre o pilar
  beam([P(a1, b0, h), P(a1, ym, R), P(a1, b1, h), P(a1, wf, hf - 1)], 2.2, tone(ROOF, .92));
  beam([P(a1, b0, h), P(a1, b1, h)], 2.1, tone(ROOF, .92));
  beam([P(a0, ym, R), P(a1, ym, R)], 1.8, tone(ROOF, .9));
}
// Era IV: a mesma dobra do padrão A, continuando o telhado em L (mesmas telhas do lroof). Canto esquerdo nasce no rincão
function abaL(x0, x1, y1) {
  const c = COR[4], h = 46, hf = 37, hc = 33, b1 = -.58, col = y1 + .36, wf = col + .11, wm = col + .07, a1 = x1 + .02, low = w => h - (h - hf) * (w - b1) / (wf - b1);
  for (let i = 0; i < 4; i++) column(lerp(x0 + .08, x1 - .1, i / 3), col, 0, hc, .058, c);
  caixa(x0, x1, col - .06, col + .06, hc, hc + 4, c); friso(K.face('L', x0, x1, col + .06), hc + .5, tone(BASE[4], .6));
  const q = [P(x0, wf, hf), P(a1, wf, hf), P(a1, b1, h), P(x0 + .08, b1, h)], ys = q.map(p => p[1]);
  shape(q, flat(ROOF, 1.14, Math.min(...ys), Math.max(...ys)), () => { for (let a = -1.32; a <= a1; a += .2) pen([P(a, wf, hf), P(a, b1, h)], 'rgba(70,30,14,.55)', 1.2); }, 1.8);
  shape([P(x0, wf, hf), P(a1, wf, hf), P(a1, wf, hf - 2.5), P(x0, wf, hf - 2.5)], tone(ROOF, .8), null, 1.2);
  pen([P(x0 + .08, b1, h), P(a1 - .05, b1, h)], '#3a2418', 1.8);   // a dobra
  shape([P(x1, y1, hc), P(x1, wm, hc), P(x1, wm, low(wm)), P(x1, b1, h), P(x1, y1, h)], tone(c, lit('R')), null, 1.4);
  beam([P(a1, -.95, h + 15), P(a1, b1, h), P(a1, wf, hf - 1)], 2.2, tone(ROOF, .92));
  beam([P(a1, -1.32, h), P(a1, b1, h)], 2.1, tone(ROOF, .92));
}
function quartel(e) {
  chao(e); muroPatio(false);
  const x0 = e < 4 ? -1.15 : -.65, x1 = 1.15, y0 = -1.25, y1 = -.66;
  if (e < 4) {
    const h = e === 2 ? 27 : DOIS[VAR].h, teto = predio('x', e, x0, x1, y0, y1, h, 14), M = K.face('L', x0, x1, y1);
    porta(M, M.len / 2, 12, e === 2 ? 19 : 21, e);
    if (e === 2) for (const t of [.18, .82]) janela(M, M.len * t, 11, 6, 8, trim(e));
    if (e === 2) { teto(); bandeira(P(0, (y0 + y1) / 2, h + 14)); } else { telhadoCorrido(x0, x1, y0, y1, DOIS[VAR]); disco('R', x1 + .03, (y0 + y1) / 2, DOIS[VAR].h + 5, 2.6); }
  } else if (e === 4) {   // braço lateral: um telhado só, em L
    const h = 46; walls(-1.25, 1.15, -1.25, -.66, 0, 7, BASE[e], true); walls(-1.25, 1.15, -1.25, -.66, 7, h, COR[e], true);
    walls(-1.25, -.66, -.66, .5, 0, 7, BASE[e], true); walls(-1.25, -.66, -.66, .5, 7, h, COR[e], true);
    { const M = K.face('L', -.66, 1.15, -.66); porta(M, M.len / 2, 12, 22, e); }
    { const M = K.face('R', -.66, .5, -.66); porta(M, M.len / 2, 10, 21, e); janela(M, M.len / 2, 31, 6, 8, trim(e)); }
    { const M = K.face('L', -1.25, -.66, .5); janela(M, M.len / 2, 28, 6, 9, trim(e)); }
    lroof(-1.25, -.66, 1.15, .5, -.66, h, 15, COR[e]);
    abaL(-.66, 1.15, -.66);
    disco('R', 1.18, -.95, h + 5, 2.8); disco('L', -.955, .55, h + 5, 2.8);
    { const M = K.face('L', -1.25, -.66, .5); pano(M, M.len / 2, 23, 8, 15, e); }
    { const M = K.face('R', -1.25, -.66, 1.15); pano(M, M.len / 2, 38, 8, 20, e); }
  } else {   // o fundo sobe um andar, de ponta a ponta; o braço térreo encosta na frente dele
    const h = 68, teto = predio('x', e, -1.3, x1, y0, y1, h, 16), M = K.face('L', -.66, x1, y1);
    porta(M, M.len / 2, 12, 23, e); for (const t of [.18, .5, .82]) janela(M, M.len * t, 49, 6, 11, trim(5));
    teto();
    walls(-1.3, -.66, y1, .5, 0, 7, BASE[e], true); walls(-1.3, -.66, y1, .5, 7, 42, COR[e], true);
    { const F = K.face('R', y1, .5, -.66); porta(F, F.len / 2, 10, 22, e); }
    { const F = K.face('L', -1.3, -.66, .5); janela(F, F.len / 2, 24, 6, 10, trim(5)); }
    portico(e, -.66, x1, y1, 42, 27, 4);
    roof('y', y1, .5, -1.3, -.66, 42, 14, { wall: COR[e], back: 0 });
    filete(P(-.59, y1, 42), P(-.59, .52, 42));
    disco('L', -.98, .55, 47, 2.6); disco('R', x1 + .03, (y0 + y1) / 2, h + 6, 2.8);
    acro(-.98, .53, 56, .7); acroR(x1 + .03, (y0 + y1) / 2, h + 16, .75);
    { const M = K.face('L', -1.3, -.66, .5); pano(M, M.len / 2, 20, 8, 15, e); }
    { const M = K.face('R', y0, y1, x1); pano(M, M.len / 2, 56, 9, 28, e); }
  }
  if (e === 3) estandarte(-1.16, .12, 46);
  boneco(e < 4 ? -.75 : .32, e < 4 ? .05 : .72); lancas(e < 4 ? -1.12 : -1.22, e < 4 ? -.5 : -.74, e < 4 ? .7 : .9); aspis(.85, .85, e); aspis(1.12, .62, e);
  muroPatio(true);
}
// ---------- Campo de arqueiros: casa de oitão à esquerda, raia com três alvos à direita ----------
function alvo(x, y) {
  for (const d of [-.1, .1]) beam([P(x + d, y + .06), P(x, y - .02, 17)], 1.8, WOOD);
  beam([P(x, y - .16), P(x, y - .02, 17)], 1.6, WOOD);
  for (const [r, c] of [[9, '#d6b47c'], [7, '#efe4c6'], [4.6, '#a8433a'], [2.2, '#e9b93a']]) shape(Array.from({ length: 22 }, (_, i) => P(x + Math.cos(i * Math.PI / 11) * r / K.EDGE_PX, y + .06, 14 + Math.sin(i * Math.PI / 11) * r)), c, null, 1.2);
}
function fardo(x, y) { caixa(x, x + .26, y, y + .18, 0, 8, '#c2a05e'); for (const u of [.08, .18]) pen([P(x + u, y + .18), P(x + u, y + .18, 8), P(x + u, y, 8)], 'rgba(90,58,20,.6)', 1.2); }
function arco(a, b) {   // arco grego curvo: dois braços arqueados, pontas viradas para fora, punho amarrado e corda
  const Q = (dx, h) => [a + dx, b - h];
  const bz = (p0, p1, p2, p3) => Array.from({ length: 9 }, (_, i) => { const t = i / 8, u = 1 - t; return [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]); });
  const cima = bz(Q(-1.2, 10), Q(-7, 12.5), Q(-3.6, 19), Q(1.2, 19)), baixo = bz(Q(-1.2, 10), Q(-7, 7.5), Q(-3.6, 1), Q(1.2, 1));
  const forma = [...baixo.slice().reverse(), ...cima.slice(1)];
  pen([Q(1.2, 1), Q(1.2, 19)], '#2a1b13', 1.5); pen([Q(1.2, 1), Q(1.2, 19)], '#f3ead2', .7);
  beam([Q(3.6, -.2), ...forma, Q(3.6, 20.2)], 1.7, '#b9793c');
  pen([Q(-1.3, 8.4), Q(-1.3, 11.6)], '#5a3a22', 2.6);
}
function arcos(x, y) {   // suporte com três arcos pendurados
  for (const u of [0, .66]) post(x + u, y, 0, 19); beam([P(x, y, 18), P(x + .66, y, 18)], 2, WOOD);
  for (const u of [.14, .34, .54]) { const [a, b] = P(x + u, y + .04, 1); arco(a, b); }
}
// flecha cravada: a ponta some dentro do alvo (furo escuro); para fora ficam a haste e as penas
function flecha(x, y, z, sobe) {
  const e = P(x, y, z), c = P(x - .02, y + .36, z + sobe), L = t => [lerp(e[0], c[0], t), lerp(e[1], c[1], t)];
  const dx = c[0] - e[0], dy = c[1] - e[1], n = Math.hypot(dx, dy), N = (t, q) => { const p = L(t); return [p[0] - dy / n * q, p[1] + dx / n * q]; };
  oval(e[0], e[1], 1.4, 1.2, '#2a1b13');
  beam([e, c], 1, '#b98a55');
  for (const q of [-1, 1]) shape([L(.58), N(.72, q * 2.6), N(1.06, q * 2.6), L(.92)], q < 0 ? '#f3ead2' : '#d9cba6', null, .8);
}
function campo(e) {
  chao(e);
  const x0 = -1.3, x1 = -.72, y0 = e < 4 ? -1.25 : -.7, y1 = .45, h = { 2: 26, 3: 36, 4: 40, 5: 60 }[e], c = COR[e];
  if (e >= 3) {   // parede de anteparo atrás dos alvos
    const z = { 3: 14, 4: 20, 5: 24 }[e]; caixa(-.2, 1.32, -1.3, -1.18, 0, z, BASE[e] , true);
    caixa(-.22, 1.34, -1.32, -1.16, z, z + 3, tone(BASE[e], 1.06));
    if (e === 5) pen([P(-.22, -1.16, z), P(1.34, -1.16, z), P(1.34, -1.32, z)], GOLD, 2);
  }
  if (e >= 4) {   // pavilhão alto nos fundos, frontão virado para a raia
    const H = e === 4 ? 60 : 82, fim = predio('x', e, x0, -.62, -1.32, -.7, H, 14), F = K.face('R', -1.32, -.7, -.62), E = K.face('L', x0, -.62, -.7);
    janela(F, F.len / 2, H - 17, 7, 10, trim(e)); janela(E, E.len / 2, H - 17, 6, 10, trim(e)); fim();
  }
  const teto = predio('y', e, x0, x1, y0, y1, h, e === 2 ? 13 : 14);
  { const M = K.face('L', x0, x1, y1); if (e === 5) { janela(M, M.len / 2, 44, 6, 11, trim(e)); janela(M, M.len / 2, 17, 6, 10, trim(e)); } else janela(M, M.len / 2, e === 2 ? 11 : 17, 6, 9, trim(e)); }
  { const M = K.face('R', y0, y1, x1); porta(M, M.len / 2, 11, e === 2 ? 19 : 21, e); if (e === 5) for (const t of [.2, .5, .8]) janela(M, M.len * t, 45, 6, 11, trim(e)); }
  teto();
  if (e >= 3) {   // galeria aberta no lado da raia, por baixo do telhado principal, mesmas pontas
    const xf = -.34, hc = e === 3 ? 24 : 27, alto = e === 5 ? 41 : h, n = 3;
    for (let i = 0; i < n; i++) column(xf, lerp(y0 + .08, y1 - .1, i / (n - 1)), 0, hc, .058, c);
    caixa(xf - .06, xf + .06, y0, y1, hc, hc + 4, c);
    const a0 = e > 3 ? y0 : y0 - .07;
    telhadinho('y', a0, a0, y1, x1 + (e === 5 ? .025 : .07), xf, alto, hc, e, e === 5);
  }
  if (e === 2) bandeira(P((x0 + x1) / 2, (y0 + y1) / 2, h + 13));
  if (e >= 3) {
    disco('L', (x0 + x1) / 2, y1 + .03, h + 5, 2.6);
  }
  if (e >= 4) { const M = K.face('L', x0, x1, y1); for (const d of [-7.6, 7.6]) pano(M, M.len / 2 + d, e === 5 ? 34 : 34, 5, e === 5 ? 22 : 18, e);
    disco('R', -.59, -1.01, (e === 4 ? 60 : 82) + 5, 2.6); }
  if (e === 5) { acro((x0 + x1) / 2, y1 + .03, h + 14, .7); acroR(-.59, -1.01, 82 + 14, .7); }
  for (const x of [.02, .55, 1.08]) alvo(x, -.82);
  for (const [x, z, sobe] of [[.02, 15, 1], [.55, 13, -1], [.55, 18, 2], [1.08, 14, 0]]) flecha(x, -.76, z, sobe);
  fardo(1.0, .2); fardo(1.04, .46); arcos(.18, .9);
  amphora(-.5, .72, .85);
  if (e === 3) estandarte(-1.18, 1.05, 44);
  for (const x of [-.55, -.1]) post(x, 1.12, 0, 9); beam([P(-.55, 1.12, 8), P(-.1, 1.12, 8)], 1.8, WOOD);   // baliza de tiro
}
export function prancha(tipo, jogo) {
  VAR = tipo === 'B' ? 'B' : 'A';
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.title = false; G.egypt = null; G.cityTech = [{}, {}]; style.cache = false;
  const ab = tipo === 'ab', q = tipo === 'quartel', cv = document.createElement('canvas');
  cv.width = ab ? 1200 : jogo ? 1100 : 1900; cv.height = jogo ? 540 : 640;
  const c = cv.getContext('2d'); setContext(c); c.fillStyle = '#6f9444'; c.fillRect(0, 0, cv.width, cv.height);
  const label = (t, x, y, s = 22) => { c.font = `600 ${s}px sans-serif`; c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(t, x + 1, y + 1); c.fillStyle = '#fff'; c.fillText(t, x, y); };
  const draw = (fn, sx, sy, era, z) => { cam.zoom = z; G.age = [era, era, era]; const b = { x: 40, y: 40, size: 3 }, p = worldToScreen(41.5, 41.5); c.save(); c.translate(sx - p[0], sy - p[1]); style.seed = 11 + era; scene(b, () => fn(era), 1); c.restore(); };
  if (ab) {
    label('Quartel III: dois caimentos (time azul)', 600, 40, 26);
    ['A', 'B'].forEach((v, i) => { VAR = v; draw(quartel, 310 + i * 580, 430, 3, 2.9); label(v === 'A' ? 'A: parte de baixo mais deitada' : 'B: parte de baixo mais em pé', 310 + i * 580, 615); });
  } else if (jogo) {
    label('Tamanho aproximado do jogo (Quartel em cima, Campo embaixo)', 550, 24, 16);
    [2, 3, 4, 5].forEach((e, i) => { draw(quartel, 150 + i * 265, 170, e, 1.5); draw(campo, 150 + i * 265, 420, e, 1.5); label(['II', 'III', 'IV', 'V'][i], 150 + i * 265, 522, 16); });
  } else {
    label((q ? 'Quartel grego' : 'Campo de arqueiros grego') + ': com detalhes (time azul)', 950, 40, 26);
    [2, 3, 4, 5].forEach((e, i) => { draw(q ? quartel : campo, 255 + i * 465, 430, e, 2.6); label('Era ' + ['II', 'III', 'IV', 'V'][i], 255 + i * 465, 615); });
  }
  return cv.toDataURL('image/png');
}
