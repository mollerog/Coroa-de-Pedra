// Biblioteca (2x2, III–V) e Taverna (3x3, II–V) gregas. SÓ VOLUMES. Usa as peças já publicadas.
import * as K from '/js/render/build-kit.js';
import { cam, G } from '/js/state.js';
import { setContext, style, ctx } from '/js/render/draw.js';
import { worldToScreen } from '/js/camera.js';
import { walls, column, roof, door, win, amphora, acro } from '/js/render/greece-casa.js';
import { TEAM_COLORS, TEAM_COLORS_DARK } from '/js/config.js';
import { janela, verga, friso } from '/js/render/greece-store.js';
const { P, scene, shape, pen, beam, oval, tone, flat, lit, soil, lathe, lerp } = K;
const STONE = '#bfb29a', WHITE = '#ebe2cc', B3 = '#d2b684', B4 = '#e4d5ae', MARBLE = '#eee4cc', ROOF = '#bd7744', WOOD = '#8a5a30', GOLD = '#e9b93a';
const COR = { 2: WHITE, 3: B3, 4: B4, 5: MARBLE }, BASE = { 2: STONE, 3: B3, 4: B4, 5: MARBLE };
const TEAM = TEAM_COLORS[0], DARK = TEAM_COLORS_DARK[0];
const top = (x0, x1, y0, y1, z, c) => shape([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], c, null, 1.4);
const caixa = (x0, x1, y0, y1, z0, z1, c, st) => { walls(x0, x1, y0, y1, z0, z1, c, st); top(x0, x1, y0, y1, z1, tone(c, 1.08)); };
const post = (x, y, z, h, r = .035) => lathe(x, y, [[z, r], [h, r * .9]], WOOD, null, 1.3);
const juntas = (a, b) => { for (let t = a; t <= b; t += .34) { pen([P(t, a), P(t, b)], 'rgba(120,100,70,.22)', .9); pen([P(a, t), P(b, t)], 'rgba(120,100,70,.22)', .9); } };
const chao = (e, r) => { if (e < 4) soil(r, { c: '#8a6c42', fade: .86 }); else { K.pad(r - .08, e === 5 ? '#e4dcc6' : '#d9cdb0', 0, 1.6); juntas(-(r - .14), r - .14); } };
const piso = (r, z, c) => { caixa(-r, r, -r, r, 0, z, c); };
const bandeira = p => K.pennant([p[0], p[1] - 1], 15, 12, TEAM, DARK, false, 0);
const estandarte = (x, y, h) => K.standard(x, y, h, { team: TEAM, dark: DARK }, false, 8, 16);
const pano = (M, s, z, w, len, e) => K.cloth(M, s, z, w, len, TEAM, DARK, e === 5);
const gold = (a, b) => { pen([a, b], '#2a1a12', 3); pen([a, b], GOLD, 1.7); };
const TRIM = e => e === 2 ? '#9a7146' : tone(BASE[e], 1.1);
const jan = (M, s, z, w, h, e) => janela(M, s, z, w, h, TRIM(e));
const porta = (M, w, h, e) => { door(M, M.len / 2, w, h); verga(M, M.len / 2, h + 2.6, w + 8, TRIM(e)); if (e >= 4) for (const d of [-w * .26, w * .26]) for (const v of [5, h - 6]) oval(...M(M.len / 2 + d, v), .9, .9, GOLD); };
// telhado baixo apoiado em pilares (padrão A aprovado): nasce na parede, lateral fechada, moldura na beirada
function telhadinho(a0, A, wt, col, ht, hc, e) {
  const c = COR[e], Q = (a, w, z) => P(a, w, z), a1 = A + .02, wf = col + .11, hf = hc + 4;
  const q = [Q(a0, wf, hf), Q(a1, wf, hf), Q(a1, wt, ht), Q(a0, wt, ht)], ys = q.map(p => p[1]);
  shape(q, flat(ROOF, 1.02, Math.min(...ys), Math.max(...ys)), () => { for (let a = a0; a <= a1; a += .17) pen([Q(a, wf, hf), Q(a, wt, ht)], 'rgba(70,30,14,.55)', 1.2); }, 1.8);
  shape([Q(a0, wf, hf), Q(a1, wf, hf), Q(a1, wf, hf - 2.5), Q(a0, wf, hf - 2.5)], tone(ROOF, .8), null, 1.2);
  const wm = col + .07;
  shape([Q(A, wt, hc), Q(A, wm, hc), Q(A, wm, lerp(hf, ht, (wf - wm) / (wf - wt))), Q(A, wt, ht)], tone(c, lit('R')), null, 1.4);
  beam([Q(a1, wt, ht), Q(a1, wf, hf - 1)], 2.4, tone(ROOF, .92));
  if (e === 5) gold(Q(a0, wf, hf - 1), Q(a1, wf, hf - 1));
}
// armário de rolos visto pelo vão aberto: a marca da Biblioteca
export function estante(M, s, w, h, e) {
  const F = (d, z) => M(s + d, z);
  shape([F(-w / 2 - 1.8, 0), F(w / 2 + 1.8, 0), F(w / 2 + 1.8, h + 2.4), F(-w / 2 - 1.8, h + 2.4)], tone(e === 5 ? '#d9cba8' : '#dcc79c', lit(M.side)), null, 1.3);
  shape([F(-w / 2, 0), F(w / 2, 0), F(w / 2, h), F(-w / 2, h)], '#3a2418', () => {
    for (let z = 2; z < h - 3; z += 5.2) {
      pen([F(-w / 2, z), F(w / 2, z)], '#b98a55', 1.4);
      for (let d = -w / 2 + 2.2; d < w / 2 - 1; d += 3.3) { const [a, b] = F(d, z + 2.3); oval(a, b, 1.5, 1.5, '#efe0bb', .8); oval(a, b, .4, .4, '#8a4f2a'); if ((Math.round(d + z * 3) % 3) === 0) pen([[a, b + 1.2], [a + .4, b + 3.4]], z > 10 ? '#a3402c' : '#3f6b4a', 1.1); }
    }
  }, 1.3);
}
function mesaRolos(x, y) {
  for (const [dx, dy] of [[0, .16], [.34, .16], [.34, 0]]) post(x + dx, y + dy, 0, 8, .025);
  caixa(x - .04, x + .38, y - .04, y + .2, 8, 10.5, '#b98a55');
  for (const [u, v] of [[.06, .03], [.16, .09]]) beam([P(x + u, y + v, 12), P(x + u + .14, y + v, 12)], 3.4, '#efe0bb');
  oval(...P(x + .3, y + .1, 12), 1.8, 1.8, '#efe0bb', .9);
}
export function banco(x0, x1, y) { for (const x of [x0 + .04, x1 - .04]) post(x, y + .05, 0, 5, .025); caixa(x0, x1, y, y + .11, 5, 7, '#a8743f'); }
export function atena(x, y) {
  caixa(x - .12, x + .12, y - .12, y + .12, 0, 9, '#d9cdb0', true);
  lathe(x, y, [[9, .095], [16, .065], [23, .05], [28, .07], [31, .03]], MARBLE, null, 1.4);
  const [a, b] = P(x, y, 35);
  pen([P(x + .13, y, 9), P(x + .13, y, 45)], '#2a1a12', 2.6); pen([P(x + .13, y, 9), P(x + .13, y, 45)], GOLD, 1.3);
  beam([P(x, y, 27), P(x + .13, y, 26)], 2.4, '#e3d8bd');
  oval(a, b, 3.4, 3.8, MARBLE, 1.3);
  shape([[a - 3.8, b], [a - 3, b - 4.6], [a, b - 6], [a + 3, b - 4.6], [a + 3.8, b], [a + 2, b - 2.4], [a - 2, b - 2.4]], GOLD, null, 1.1);
  beam([[a, b - 5.6], [a, b - 7.4]], 1.4, GOLD);
  shape([[a - 3.6, b - 6.4], [a - 2, b - 9], [a + 1, b - 9.4], [a + 3.4, b - 7.6], [a + 4.4, b - 3.8], [a + 2.4, b - 6], [a, b - 7]], TEAM, null, 1.1);
}
const EP = K.EDGE_PX;
// disco no plano do frontão ('L' = face da frente, 'R' = lateral), com a coruja de Atena
function disco(face, x, y, z, rr, coruja) {
  const Q = (u, v) => face === 'L' ? P(x + u / EP, y, z + v) : P(x, y - u / EP, z + v);
  const roda = (q, c, w) => shape(Array.from({ length: 20 }, (_, i) => Q(Math.cos(i * Math.PI / 10) * q, Math.sin(i * Math.PI / 10) * q)), c, null, w);
  roda(rr, '#c8963c', 1.2);
  if (!coruja) { roda(rr * .45, '#8a6428', 0); return; }
  const k = rr / 4.6, f = pts => shape(pts.map(([u, v]) => Q(u * k, v * k)), '#5a3c18', null, 0);
  f([[-2.2, 2.6], [-2.8, 4], [-1, 3.2], [1, 3.2], [2.8, 4], [2.2, 2.6], [2.4, -.6], [1, -3], [-1, -3], [-2.4, -.6]]);
  for (const u of [-1.1, 1.1]) { oval(...Q(u * k, 1.4 * k), 1 * k, 1 * k, '#f2d98c', 0); oval(...Q(u * k, 1.4 * k), .4 * k, .4 * k, '#2a1a12', 0); }
}
// busto de autor num pilar (Pérgamo tinha bustos de Homero e Heródoto)
export function busto(x, y, e) {
  const c = e === 5 ? MARBLE : '#d9cdb0';
  caixa(x - .06, x + .06, y - .06, y + .06, 0, 12, c);
  lathe(x, y, [[12, .07], [15, .055], [16, .025]], MARBLE, null, 1.2);
  const [a, b] = P(x, y, 19.5);
  oval(a, b, 2.8, 3.3, MARBLE, 1.1);
  shape([[a - 2.6, b + .6], [a - 1.6, b + 4.2], [a + 1.6, b + 4.2], [a + 2.6, b + .6]], tone(MARBLE, .86), null, .8);
  pen([[a - 2.6, b - 1.4], [a, b - 3.4], [a + 2.6, b - 1.4]], '#8a7a5c', 1.2);
}
export function cesto(x, y) {   // cesto de rolos em pé
  for (const [dx, dy, h] of [[-.03, -.01, 17], [.03, -.02, 15], [0, .02, 14]]) { beam([P(x + dx, y + dy, 5), P(x + dx, y + dy, h)], 2.6, '#efe0bb'); oval(...P(x + dx, y + dy, h), 1.3, .8, '#8a4f2a', 0); }
  lathe(x, y, [[0, .07], [9, .095], [10, .1]], '#b0854e', M => { for (const h of [3, 6]) pen([M(-4, h), M(0, h - .4), M(4, h)], 'rgba(70,45,20,.6)', .9); }, 1.4);
}
const triglifos = (x0, x1, y, z, c) => friso(K.face('L', x0, x1, y), z + .5, tone(c, .55));
export function biblioteca(e) {
  const c = COR[e];
  const corpo = (x0, x1, y0, y1, h) => { walls(x0, x1, y0, y1, 0, 7, BASE[e], true); walls(x0, x1, y0, y1, 7, h, c, true); };
  chao(e, 1.08);
  if (e === 3) {
    corpo(-.86, .86, -.9, -.24, 42);
    { const M = K.face('L', -.86, .86, -.24); porta(M, 12, 24, e); for (const t of [.2, .8]) estante(M, M.len * t, 14, 24, e); }
    { const M = K.face('R', -.9, -.24, .86); jan(M, M.len / 2, 22, 6, 9, e); }
    roof('x', -.86, .86, -.9, -.24, 42, 13, { wall: c, trim: tone(ROOF, .92) });
    for (const x of [-.78, -.3, .3, .78]) column(x, .3, 0, 32, .06, c);
    caixa(-.86, .86, .24, .36, 32, 36, c); triglifos(-.86, .86, .36, 32, c);
    telhadinho(-.93, .86, -.17, .3, 42, 32, e);
    disco('R', .87, -.57, 46.5, 3.8, true);
    mesaRolos(-.3, .66); cesto(.24, .5); banco(.38, .8, .68);
    estandarte(-.98, .78, 40);
    return;
  }
  piso(1, 4, e === 5 ? '#e4dcc6' : '#d9cdb0');
  ctx.save(); ctx.translate(0, -4);   // tudo assentado em cima do piso
  const h = e === 4 ? 42 : 60;
  corpo(-.9, .12, -.9, -.26, h);
  { const M = K.face('L', -.9, .12, -.26); for (const t of [.27, .73]) estante(M, M.len * t, 14, 24, e);
    if (e === 5) for (const t of [.27, .73]) estante(M, M.len * t, 12, 16, e); }
  const col = .24;
  if (e === 4) {
    for (const x of [-.82, -.4, .02]) column(x, col, 0, 32, .06, c);
    caixa(-.9, .12, col - .06, col + .06, 32, 36, c); triglifos(-.9, .12, col + .06, 32, c);
    roof('x', -.9, .12, -.9, -.26, h, 12, { wall: c, trim: tone(ROOF, .92) });
    telhadinho(-.97, .12, -.19, col, h, 32, e);
  } else {
    for (const x of [-.82, -.4, .02]) column(x, col, 0, 25, .06, c);
    caixa(-.9, .12, -.26, col + .06, 25, 29, c);
    // galeria de cima: as estantes do 2º andar ficam atrás das colunas
    { const M = K.face('L', -.9, .12, -.26); for (const t of [.27, .73]) { const N = (s, z) => M(s, z + 29); N.len = M.len; N.side = M.side; estante(N, M.len * t, 13, 22, e); } }
    for (const x of [-.82, -.4, .02]) column(x, col, 29, 56, .048, c);
    caixa(-.9, .12, col - .06, col + .06, 56, 60, c); triglifos(-.9, .12, col + .06, 56, c); gold(P(-.9, col + .06, 30), P(.12, col + .06, 30));
    roof('x', -.9, .12, -.9, col + .06, 60, 13, { wall: c, trim: tone(ROOF, .92) });
    gold(P(-.97, col + .13, 60), P(.14, col + .13, 60));
  }
  // sala principal: mais alta, frontão virado para a frente
  const H1 = e === 4 ? 52 : 72;
  corpo(.12, .92, -.9, .36, H1);
  { const M = K.face('L', .12, .92, .36); porta(M, 14, 27, e); if (e === 5) for (const t of [.25, .75]) jan(M, M.len * t, 40, 6, 9, e); }
  { const M = K.face('R', -.9, .36, .92); for (const t of [.22, .78]) jan(M, M.len * t, e === 4 ? 24 : 40, 6, 9, e); pano(M, M.len / 2, e === 4 ? 38 : 50, 10, e === 4 ? 24 : 32, e); }
  roof('y', -.9, .36, .12, .92, H1, 13, { wall: c, trim: tone(ROOF, .92) });
  disco('L', .52, .37, H1 + 4.8, 3.8, true);
  if (e === 5) { gold(P(.99, -.97, H1), P(.99, .38, H1)); acro(.52, .43, H1 + 13, 1); acro(.1, .43, H1, .7); acro(.93, .43, H1, .7); atena(-.84, .76); busto(-.36, .6, e); mesaRolos(.25, .68); cesto(.8, .6); }
  else { busto(-.92, .76, e); mesaRolos(-.5, .68); cesto(-.06, .48); banco(.26, .8, .68); }
  ctx.restore();
}
// ---------- Taverna (kapeleion): casa de venda aberta para a rua, poço para gelar o vinho, ânforas, mesas sob a parreira ----------
export function poco(x, y, e) {
  lathe(x, y, [[0, .17], [10, .17], [12, .185]], e < 4 ? STONE : MARBLE, M => { pen([M(-7, 5), M(7, 5)], 'rgba(75,55,32,.4)', .9); for (const t of [-4, 2]) pen([M(t, 0), M(t, 5)], 'rgba(75,55,32,.4)', .9); }, 1.6);
  oval(...P(x, y, 12), 6, 3, '#2a1c14', 1.2);
  for (const t of [-4.5, 0, 4.5]) { const [a, b] = P(x, y, 12); pen([[a + t, b + (t ? 1.6 : 3)], [a + t * 1.25, b + (t ? 2.9 : 5)]], 'rgba(75,55,32,.55)', .9); }
  for (const d of [-.17, .17]) post(x + d, y - d, 0, 27, .028);
  beam([P(x - .19, y + .19, 26), P(x + .19, y - .19, 26)], 2.4, WOOD);
  pen([P(x, y, 26), P(x, y, 17)], '#5a4020', 1.2);
  lathe(x, y, [[13, .045], [18, .06]], '#a8743f', null, 1.2);
}
function mesa(x, y) {
  banco(x - .06, x + .42, y - .17);
  for (const [dx, dy] of [[.04, .14], [.32, .14], [.32, .02]]) post(x + dx, y + dy, 0, 9, .028);
  caixa(x, x + .36, y, y + .18, 9, 11.5, '#c9bda2');   // tampo de pedra clara
  for (const [u, v] of [[.08, .05], [.17, .13]]) { lathe(x + u, y + v, [[11.5, .022], [13.5, .012], [16, .036]], '#8a4a2a', null, 1); const [a, b] = P(x + u, y + v, 15.4); for (const d of [-2.6, 2.6]) pen([[a + d * .5, b + 1.6], [a + d, b - .4], [a + d * .55, b - .8]], '#2a1a12', .9); }
  lathe(x + .28, y + .08, [[11.5, .03], [14, .05], [18, .028], [20, .036]], '#b4653a', M => pen([M(-3, 15), M(3, 15)], '#3a2418', 1.2), 1.1);
  banco(x - .06, x + .42, y + .24);
}
function parreira(e) {
  const x0 = -1.34, x1 = -.54, y0 = .14, y1 = .98, h = 23, p = e < 4 ? (x, y) => post(x, y, 0, h, .035) : (x, y) => column(x, y, 0, h, .045, COR[e]);
  const folha = (a, b, r, c) => { shape([[a - r * .3, b - r * .75], [a + r * .35, b - r * .8], [a + r * .95, b - r * .35], [a + r, b + r * .25], [a + r * .45, b + r * .65], [a, b + r * .5], [a - r * .5, b + r * .65], [a - r, b + r * .2], [a - r * .9, b - r * .4]], c, null, .8); pen([[a, b + r * .45], [a, b - r * .45]], 'rgba(40,60,20,.55)', .6); };
  const folhas = lista => { for (const [x, y] of lista) { const [a, b] = P(x, y, h + 3); [[-5, 1, 3.4], [0, -2.5, 3.8], [4.5, .5, 3.4], [-2, 3, 3], [2.5, 3.2, 2.8], [1, 0, 3.6]].forEach(([dx, dy, r], i) => folha(a + dx, b + dy, r, ['#557f2e', '#6f9a3c', '#638c34'][i % 3])); } };
  const tronco = (x, y) => { const pts = Array.from({ length: 11 }, (_, i) => { const [a, b] = P(x, y, h * i / 10); return [a + Math.sin(i * 1.7) * 1.3, b]; }); pen(pts, '#2a1a12', 2.2); pen(pts, '#7a5a34', 1); };
  p(x0, y0); p(x1, y0); p(x0, y1);
  mesa(-1.12, .48);
  p(x1, y1); tronco(x0, y1);
  for (const y of [y0, y1]) beam([P(x0 - .05, y, h), P(x1 + .05, y, h)], 2.6, WOOD);
  for (const x of [x0, (x0 + x1) / 2, x1]) beam([P(x, y0 - .05, h + 2), P(x, y1 + .05, h + 2)], 2, WOOD);
  folhas([[x0, y0], [-.94, y0], [x1, y0], [x0, .56], [x1, .6], [-.94, y1]]);
  for (const [x, y] of [[-1.14, y1], [x1, .8]]) { const [a, b] = P(x, y, h - 2); for (const [dx, dy] of [[0, 0], [-1.6, 0], [1.6, 0], [-.8, 2.2], [.8, 2.2], [0, 4.2]]) oval(a + dx, b + dy, 1.4, 1.4, '#6d3f73', .7); }
}
function escudos(x, y, e) {
  for (const [dx, cor] of [[0, TEAM], [.2, '#c8963c']]) { const [a, b] = P(x + dx, y, 9); pen([P(x + dx - .05, y, 0), P(x + dx + .02, y, 22)], '#b98a55', 2); oval(a, b, 5.4, 6.4, e === 5 ? GOLD : '#c8963c', 1.4); oval(a, b, 3.8, 4.6, cor, 1); oval(a, b, 2.4, 2.9, '#efe4c6', .8); oval(a, b, 1.1, 1.3, cor, 0);
    const p = P(x + dx + .02, y, 22); shape([[p[0], p[1] - 6], [p[0] + 2, p[1] - 1.5], [p[0], p[1] + 1], [p[0] - 2, p[1] - 1.5]], '#d9a84a', null, 1); }
}
export function taverna(e) {
  const c = COR[e];
  chao(e, 1.5);
  const x0 = -.6, x1 = 1.06, yb = -1.34, yf = -.46, h = e < 4 ? 32 : 58, col = -.06, hc = e === 2 ? 24 : 26;
  walls(x0, x1, yb, yf, 0, 7, BASE[e], true); walls(x0, x1, yb, yf, 7, h, c, e > 2);
  { const M = K.face('L', x0, x1, yf);   // loja aberta no meio, janelas dos lados
    const s = M.len / 2, F = (d, z) => M(s + d, z);
    shape([F(-14, 0), F(14, 0), F(14, 22), F(-14, 22)], tone(e === 2 ? '#9a7146' : '#dcc79c', lit('L')), null, 1.4);
    shape([F(-12, 0), F(12, 0), F(12, 20), F(-12, 20)], '#3a2418', () => { for (const d of [-7, 0, 7]) { const [a, b] = F(d, 2); shape([[a - 1, b], [a - 3.4, b - 6], [a - 1.4, b - 11], [a - 1.4, b - 13], [a + 1.4, b - 13], [a + 1.4, b - 11], [a + 3.4, b - 6], [a + 1, b]], '#8a4f2e', null, 1); } }, 1.3);
    verga(M, s, 22, 34, TRIM(e));
    for (const t of [.15, .85]) jan(M, M.len * t, 11, 6, 8, e);
    if (e >= 4) for (const t of [.15, .5, .85]) jan(M, M.len * t, 43, 6, 9, e);
  }
  { const M = K.face('R', yb, yf, x1); jan(M, M.len / 2, 12, 6, 8, e); if (e >= 4) { jan(M, M.len / 2, 40, 6, 9, e); for (const t of [.2, .8]) pano(M, M.len * t, 54, 8, e === 5 ? 18 : 22, e); } }
  const r = roof('x', x0, x1, yb, yf, h, e < 4 ? 14 : 15, { wall: c, trim: tone(ROOF, .92) });
  if (e === 5) gold(P(x0 - .07, yf + .07, h), P(x1 + .02, yf + .07, h));
  // alpendre da loja
  for (const x of [x0 + .08, x0 + .5, x1 - .5, x1 - .08]) e < 3 ? post(x, col, 0, hc, .04) : column(x, col, 0, hc, .052, c);
  telhadinho(x0 - .07, x1, yf + .07, col, e < 4 ? h : 36, hc, e);
  disco('R', x1 + .01, (yb + yf) / 2, h + (e < 4 ? 5 : 5.4), 3.6, false);
  if (e === 2) bandeira(r.apex);
  const ala = e === 5;
  if (ala) {   // ala de cômodos à direita
    const a0 = .36, a1 = 1.04, b0 = -.5, b1 = .34;
    walls(a0, a1, b0, b1, 0, 7, BASE[e], true); walls(a0, a1, b0, b1, 7, 28, c, true);
    { const M = K.face('L', a0, a1, b1); porta(M, 9, 20, e); }
    { const M = K.face('R', b0, b1, a1); for (const t of [.28, .72]) jan(M, M.len * t, 12, 6, 8, e); }
    roof('y', b0, b1, a0, a1, 28, 9, { wall: c, trim: tone(ROOF, .92) });
    acro((a0 + a1) / 2, b1 + .07, 37, .8);
  }
  // ânforas de vinho em pé, em fila à direita
  for (const y of ala ? [-1.18, -.92, -.66] : [-1.18, -.92, -.66, -.4, -.14]) amphora(1.34, y, 1);
  if (ala) for (const y of [-.34, -.1, .14]) amphora(1.38, y, 1);
  { const fim = ala ? .14 : -.14, xr = ala ? 1.46 : 1.43;
    beam([P(xr, -1.28, 7.5), P(xr, fim + .1, 7.5)], 2.2, WOOD);
    for (const y of [-1.28, fim + .1]) post(xr, y, 0, 10, .028); }
  if (e === 3) estandarte(-1.36, -.3, 40);
  if (e === 2) mesa(-1.12, .48); else parreira(e);
  escudos(.66, 1.12, e);
  poco(.1, 1.22, e);
}
export function prancha(tipo) {
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.title = false; G.egypt = null; G.cityTech = [{}, {}]; style.cache = false;
  const jogo = tipo === 'jogo', lib = tipo === 'bib', cv = document.createElement('canvas');
  cv.width = jogo ? 1100 : lib ? 1200 : 1800; cv.height = jogo ? 540 : 560;
  const c = cv.getContext('2d'); setContext(c); c.fillStyle = '#6f9444'; c.fillRect(0, 0, cv.width, cv.height);
  const label = (t, x, y, s = 22) => { c.font = `600 ${s}px sans-serif`; c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(t, x + 1, y + 1); c.fillStyle = '#fff'; c.fillText(t, x, y); };
  const draw = (fn, size, sx, sy, era, z) => { cam.zoom = z; G.age = [era, era, era]; const b = { x: 40, y: 40, size }, p = worldToScreen(40 + size / 2, 40 + size / 2); c.save(); c.translate(sx - p[0], sy - p[1]); style.seed = 11 + era; scene(b, () => fn(era), 1); c.restore(); };
  const R = { 2: 'II', 3: 'III', 4: 'IV', 5: 'V' };
  if (jogo) {
    label('Tamanho aproximado do jogo (Taverna em cima, Biblioteca embaixo)', 550, 24, 16);
    [2, 3, 4, 5].forEach((e, i) => { draw(taverna, 3, 150 + i * 265, 180, e, 1.4); if (e > 2) draw(biblioteca, 2, 150 + i * 265, 420, e, 1.4); label(R[e], 150 + i * 265, 522, 16); });
  } else if (lib) {
    label('Biblioteca grega: com detalhes (time azul)', 600, 40, 26);
    [3, 4, 5].forEach((e, i) => { draw(biblioteca, 2, 210 + i * 390, 360, e, 2.7); label('Era ' + R[e], 210 + i * 390, 535); });
  } else {
    label('Taverna grega: com detalhes (time azul)', 900, 40, 26);
    [2, 3, 4, 5].forEach((e, i) => { draw(taverna, 3, 230 + i * 447, 340, e, 2.35); label('Era ' + R[e], 230 + i * 447, 535); });
  }
  return cv.toDataURL('image/png');
}
