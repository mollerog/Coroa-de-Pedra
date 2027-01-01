// Marmoraria (a Cantaria, 2x2, III–V) e Porto (a Doca, 3x3, II–V) gregos. detalhados.
import * as K from '/js/render/build-kit.js';
import { cam, G } from '/js/state.js';
import { setContext, style, ctx } from '/js/render/draw.js';
import { worldToScreen } from '/js/camera.js';
import { walls, column, roof, door, win, amphora, acro } from '/js/render/greece-casa.js';
import { TEAM_COLORS, TEAM_COLORS_DARK } from '/js/config.js';
import { barcoSeco } from '/amostra/barco-gr.js';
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
const porta = (M, w, h, e) => { door(M, M.len / 2, w, h); if (e >= 4) for (const d of [-w * .26, w * .26]) for (const v of [5, h - 6]) oval(...M(M.len / 2 + d, v), .9, .9, GOLD); };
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
function atena(x, y) {
  caixa(x - .12, x + .12, y - .12, y + .12, 0, 9, '#d9cdb0', true);
  lathe(x, y, [[9, .095], [16, .065], [23, .05], [28, .07], [31, .03]], MARBLE, null, 1.4);
  const [a, b] = P(x, y, 35);
  pen([P(x + .13, y, 9), P(x + .13, y, 45)], '#2a1a12', 2.6); pen([P(x + .13, y, 9), P(x + .13, y, 45)], GOLD, 1.3);
  beam([P(x, y, 27), P(x + .13, y, 26)], 2.4, '#e3d8bd');
  oval(a, b, 3.4, 3.8, MARBLE, 1.3);
  shape([[a - 3.8, b], [a - 3, b - 4.6], [a, b - 6], [a + 3, b - 4.6], [a + 3.8, b], [a + 2, b - 2.4], [a - 2, b - 2.4]], GOLD, null, 1.1);
  shape([[a - 3.4, b - 5], [a - 1, b - 10], [a + 4, b - 9], [a + 6.4, b - 3], [a + 2.6, b - 6.2]], TEAM, null, 1.1);
}

const banco = (x0, x1, y) => { for (const x of [x0 + .04, x1 - .04]) post(x, y + .05, 0, 5, .025); caixa(x0, x1, y, y + .11, 5, 7, '#a8743f'); };
const bloco = (x, y, w, d, h, c = '#d9d2c0', z = 0) => caixa(x, x + w, y, y + d, z, z + h, c);
const tambor = (x, y, h, r = .1, z = 0, c = MARBLE) => { lathe(x, y, [[z, r], [z + h, r]], c, M => { for (const t of [-5, -1.5, 2, 5]) pen([M(t, 0), M(t, h)], 'rgba(120,105,80,.35)', .8); }, 1.4); const q = P(x, y, z + h); oval(q[0], q[1], r * 45, r * 22, tone(c, 1.06), 1.1); };
const capitel = (x, y, z = 0) => { lathe(x, y, [[z, .07], [z + 5, .12]], MARBLE, null, 1.3); caixa(x - .13, x + .13, y - .13, y + .13, z + 5, z + 8, MARBLE); };
// guindaste grego: duas pernas, sarilho, roldana e o bloco pendurado
// guindaste grego (géranos): duas pernas em A, sarilho, roldana no topo, estai preso atrás e o bloco içado
export function guindaste(x, y, h) {
  const pes = [[x - .18, y + .18], [x + .18, y - .18]], topo = [x + .09, y + .09], apex = P(...topo, h);
  const perna = (f, t) => P(lerp(f[0], topo[0], t), lerp(f[1], topo[1], t), h * t);
  const corda = (pts, w = 1.3) => { pen(pts, '#3a2616', w + 1.4); pen(pts, '#e0cfa4', w); };
  // estai até a estaca de trás
  const est = P(x - .24, y - .24, 0); corda([apex, est], .9); beam([est, P(x - .23, y - .23, 6)], 2.4, tone(WOOD, .85));
  for (const f of pes) { beam([P(...f, 0), perna(f, 1.06)], 3.4, f === pes[0] ? WOOD : tone(WOOD, .88)); const [a, b] = P(...f, 0); oval(a, b + .5, 3.6, 1.8, tone(WOOD, .7), 1.1); }
  beam([perna(pes[0], .62), perna(pes[1], .62)], 2.4, tone(WOOD, 1.15));
  // sarilho: tambor com a corda enrolada e alavancas nas pontas
  const a = perna(pes[0], .24), b = perna(pes[1], .24), no = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  beam([no(-.12), no(1.12)], 4.6, tone(WOOD, 1.25));
  for (let t = .36; t <= .66; t += .075) pen([[no(t)[0] - .6, no(t)[1] - 2.6], [no(t)[0] + .6, no(t)[1] + 2.6]], '#e0cfa4', 1.5);
  for (const t of [-.12, 1.12]) { const [c, d] = no(t); pen([[c - 3.4, d - 4], [c + 3.4, d + 4]], '#3a2616', 2.6); pen([[c + 3, d - 3.4], [c - 3, d + 3.4]], '#3a2616', 2.6); }
  // roldana, cordas e o bloco de mármore pendurado
  const r = [apex[0], apex[1] + 5];
  corda([[r[0] - 2.6, r[1]], no(.5)], 1);
  const z = 9, alt = 9, gancho = P(...topo, z + alt + 9);
  corda([[r[0] + 2.6, r[1]], gancho]);
  oval(r[0], r[1], 3.6, 3.6, '#8a5a30', 1.3); oval(r[0], r[1], 1, 1, '#3a2616', 0);
  bloco(topo[0] - .11, topo[1] - .08, .22, .16, alt, MARBLE, z);
  for (const [dx, dy] of [[-.11, .08], [.11, .08], [.11, -.08]]) corda([gancho, P(topo[0] + dx, topo[1] + dy, z + alt)], .8);
}
const lasca = (x, y, k = 1) => { const [a, b] = P(x, y); shape([[a - 3 * k, b], [a - 1 * k, b - 2.6 * k], [a + 3 * k, b - .6 * k], [a + k, b + 1.4 * k]], '#f1ead8', null, .8); };
// corda de navio enrolada: voltas empilhadas, trançado à vista e ponta solta (ate = [x, y] de onde ela é amarrada)
const ESC = '#3a2616', CORDA = '#d9bd80';
const cabo = pts => { pen(pts, ESC, 3.9); pen(pts, CORDA, 2.3); for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 3)); for (let k = 0; k < n; k++) { const t = (k + .5) / n, cx = ax + (bx - ax) * t, cy = ay + (by - ay) * t; pen([[cx - .7, cy + 1], [cx + .7, cy - 1]], '#8c6c3a', .7); } } };
const rolo = (x, y, z = 0, ate = null) => {
  const [a, b] = P(x, y, z), volta = (rx, h) => cabo(Array.from({ length: 19 }, (_, i) => { const t = i / 18 * Math.PI * 2; return [a + Math.cos(t) * rx, b - h + Math.sin(t) * rx * .5]; }));
  oval(a, b, 9.6, 4.8, 'rgba(40,25,12,.28)', 0);
  volta(8.6, .6); volta(8, 2.8); volta(7.4, 5); volta(4.4, 5);
  if (ate) { const [c, d] = P(ate[0], ate[1], z + 4.5); cabo([[a + 1, b - 1.5], [(a + c) / 2, (b + d) / 2 + 3.5], [c, d]]); cabo([[c - 3.4, d - .8], [c, d + .9], [c + 3.4, d - .8]]); }
  else cabo([[a + 7, b], [a + 11, b + 3.5], [a + 15, b + 3]]);
};
// remo deitado: punho, cabo longo e pá larga pintada
const remo = (x, y0, y1, z = 1.5) => {
  const pa = y1 - .3, q = (dx, y) => P(x + dx, y, z);
  beam([q(0, y0), q(0, pa + .03)], 2.2, '#c69a62');
  beam([q(-.035, y0), q(.035, y0)], 2, '#8a5a30');
  shape([q(-.018, pa), q(-.062, pa + .08), q(-.062, y1 - .05), q(-.03, y1), q(.03, y1), q(.062, y1 - .05), q(.062, pa + .08), q(.018, pa)], '#c08c50', () => { shape([q(-.07, y1 - .11), q(.07, y1 - .11), q(.07, y1 - .065), q(-.07, y1 - .065)], '#a8432c', null, 0); pen([q(0, pa + .02), q(0, y1 - .13)], 'rgba(70,45,20,.6)', 1); }, 1.3);
};
const maco = (x, y, z) => { const [a, b] = P(x, y, z); beam([[a - 6, b + 1], [a + 2, b - 2]], 1.8, '#a8743f'); shape([[a + 1, b - 5], [a + 6, b - 3], [a + 5, b + 1], [a, b - 1]], '#8a5a30', null, 1); pen([[a - 7, b - 3], [a - 1, b + 3]], '#4d525c', 1.8); };
const cesto = (x, y, peixe = true) => { lathe(x, y, [[0, .075], [7, .105]], '#b98d52', M => { for (const h of [2, 4.4]) pen([M(-5, h), M(5, h)], 'rgba(70,45,20,.55)', .9); }, 1.3); const [a, b] = P(x, y, 7); oval(a, b, 4.8, 2.4, '#5a3c22', 1); if (peixe) for (const [dx, dy] of [[-1.8, -.6], [1.4, -1.2], [.4, .6]]) oval(a + dx, b + dy, 2.4, 1, '#b9c4cc', .6); };
// desenhada antes dos galpões: a proa do barco passa na frente dela
function redeSecando() {
  // rede de pesca secando na beira esquerda
  const x = -1.34, h = 18, ys = [.14, .62];
  for (const y of ys) post(x, y, 0, h + 2, .022);
  const q = [P(x, ys[0], h), P(x, ys[1], h), P(x, ys[1], 4), P(x, (ys[0] + ys[1]) / 2, 7), P(x, ys[0], 4)];
  shape(q, 'rgba(233,218,178,.5)', () => { for (let t = -1; t < 1.6; t += .11) { pen([P(x, ys[0] + t * .48, 2), P(x, ys[0] + (t + .4) * .48, h)], 'rgba(70,48,28,.7)', .6); pen([P(x, ys[0] + (t + .4) * .48, 2), P(x, ys[0] + t * .48, h)], 'rgba(70,48,28,.7)', .6); } }, 1.1);
  beam([P(x, ys[0] - .04, h), P(x, ys[1] + .04, h)], 1.8, WOOD);
  for (const t of [.25, .6, .9]) { const [a, b] = P(x, lerp(ys[0], ys[1], t), 5); oval(a, b, 1.7, 1.7, '#d98a4a', .8); }
}
function utensiliosPorto(e) {
  // dois remos deitados, cordas enroladas nos cantos (fora das rampas) e cestos de peixe
  remo(1.16, -.24, .58); remo(1.34, -.18, .64);
  rolo(-1.31, .94, 0, [-1.34, 1.28]); rolo(1.29, .96, 0, [1.28, 1.28]);
  cesto(e < 4 ? .48 : .84, .56); if (e >= 3) cesto(e < 4 ? .68 : .66, .74, e > 3);
}
function lascas() {
  // lascas de pedra onde se trabalha
  for (const [x, y, k] of [[-.52, .66, 1], [-.4, .52, .7], [-.34, .68, 1.1], [.0, .58, .8], [.24, .88, 1], [-.1, .84, .7], [-.86, .74, .9], [-.68, .78, .6], [.2, .56, .6]]) lasca(x, y, k);
}
function utensiliosMarm(e) {
  maco(-.68, .52, 10); 
  rolo(.92, .44);
  
  // estátua ainda no talhe, sobre o bloco (IV)
  if (e === 4) { lathe(.6, .92, [[9, .075], [15, .06], [19, .07], [21, .03]], '#d9d2c0', null, 1.3); const [a, b] = P(.6, .92, 24); oval(a, b, 3, 3.4, '#e6dfcd', 1.2); }
}
export function marmoraria(e) {
  const c = COR[e];
  chao(e, 1.04);
  if (e > 3) ctx.save(), ctx.translate(0, -3);
  const corpo = (x0, x1, y0, y1, h) => { walls(x0, x1, y0, y1, 0, 7, BASE[e], true); walls(x0, x1, y0, y1, 7, h, c, true); };
  // III: casa baixa com alpendre. IV e V: salão alto com frontão à esquerda + ala com alpendre (V: ala de 2 andares)
  const salao = e > 3, x0 = salao ? -.34 : -.9, x1 = salao ? .3 : .16, yb = -.94, yf = -.3, h = e === 5 ? 60 : 38, col = 0, hc = 28;
  if (salao) {
    const H = e === 5 ? 72 : 52;
    corpo(-.96, -.34, yb, .02, H);
    { const M = K.face('L', -.96, -.34, .02); porta(M, 11, 24, e); win(M, M.len / 2, e === 5 ? 46 : 33, 6, 9); }
    roof('y', yb, .02, -.96, -.34, H, 13, { wall: c, trim: tone(ROOF, .92) });
    if (e === 5) { acro(-.65, .09, H + 13, 1); gold(P(-1.02, .09, H), P(-.65, .09, H + 13)); gold(P(-.65, .09, H + 13), P(-.28, .09, H)); }
  }
  corpo(x0, x1, yb, yf, h);
  { const M = K.face('L', x0, x1, yf); if (!salao) { porta(M, 12, 23, e); for (const t of [.18, .82]) win(M, M.len * t, 12, 6, 8); } else { win(M, M.len / 2, 12, 7, 9); if (e === 5) win(M, M.len / 2, 44, 6, 9); } }
  { const M = K.face('R', yb, yf, x1); win(M, M.len / 2, e === 5 ? 42 : 20, 6, 9); if (e >= 4) pano(M, M.len / 2, e === 5 ? 36 : 34, 9, 22, e); }
  roof('x', x0, x1, yb, yf, h, 12, { wall: c, trim: tone(ROOF, .92), back: salao ? 0 : undefined });   // mesma largura do telhadinho: as duas águas emendam
  if (e === 5) gold(P(x0, yf + .07, h), P(x1 + .02, yf + .07, h));
  for (const x of [x0 + .08, x1 - (salao ? .08 : .02)]) column(x, col, 0, hc, .055, c);
  telhadinho(salao ? x0 : x0 - .07, x1, yf + .07, col, e === 5 ? 40 : h, hc, e);
  // pátio: tambores de coluna, blocos e capitel
  lascas();
  if (e === 3) estandarte(-.98, .86, 40);
  guindaste(.8, -.28, e === 3 ? 40 : e === 4 ? 44 : 48);
  bloco(-.8, .44, .3, .22, 10); bloco(-.64, .48, .2, .16, 8, '#d9d2c0', 10);
  if (e >= 4) tambor(.3, .46, 15, .11); else tambor(.3, .46, 9, .11);
  tambor(.46, .68, 8, .11);
  if (e >= 4) capitel(-.5, .82);
  if (e === 5) { tambor(.3, .46, 8, .095, 15); atena(.56, .92); } else bloco(.5, .84, .24, .2, 9);
  utensiliosMarm(e);
  if (e > 3) ctx.restore();
}
// ---------- Porto: casa em terra, galpões de navio (neosoikoi) com rampa, cais e píer ----------
const Z = 0;   // um piso só: chão da casa, cais e píer no mesmo nível
const quad = (pts, c, st, lw = 1.6) => shape(pts.map(p => P(...p)), c, st, lw);
function tabua(x0, x1, y0, y1, h, c, dir = 'y') {
  walls(x0, x1, y0, y1, h - 3, h, tone(c, .85), false);
  quad([[x0, y0, h], [x1, y0, h], [x1, y1, h], [x0, y1, h]], tone(c, 1.08), () => { for (let t = dir === 'y' ? y0 : x0; t < (dir === 'y' ? y1 : x1); t += .16) pen(dir === 'y' ? [P(x0, t, h), P(x1, t, h)] : [P(t, y0, h), P(t, y1, h)], 'rgba(48,26,14,.4)', .9); });
}
// casco em terra, popa para dentro do galpão e proa (com o olho pintado) para a água
export function casco(x, y0, y1, k = 1) {
  const n = 12, lado = [], quilha = [], outro = [], w = t => .2 * k * Math.sin(Math.PI * (.08 + .84 * t)) ** .7, up = t => 10 * k + 7 * k * Math.abs(2 * t - 1) ** 3, z = () => Z + 2;
  for (let i = 0; i <= n; i++) { const t = i / n, y = lerp(y0, y1, t); lado.push(P(x + w(t), y, z(t) + up(t))); outro.unshift(P(x - w(t), y, z(t) + up(t))); quilha.unshift(P(x + w(t) * .35, y, z(t))); }
  shape(lado.concat(outro), '#5a3a22', null, 1.4);
  shape(lado.concat(quilha), '#8a5a30', () => pen(lado.map(p => [p[0], p[1] + 3.4]), '#e9d9ae', 1.6), 1.8);
  const o = P(x + w(.86) * .95, lerp(y0, y1, .86), z(.86) + 6 * k); oval(o[0], o[1], 2.6, 2, '#f4efe0', 1); oval(o[0], o[1], 1, 1, '#1c1410');
  beam([P(x, y1, z(1) + up(1)), P(x, y1 + .1, z(1) + up(1) + 7)], 2.6, '#8a5a30');
}
// um galpão: parede do fundo, pilares, rampa, casco e telhado de duas águas com o frontão para a água
export function galpao(x0, x1, e, h, navio = true) {
  const yb = -1.36, yf = .02, c = COR[e], xm = (x0 + x1) / 2;
  walls(x0, x1, yb, yb + .14, 0, h, tone(c, .8), e > 2);
  const p = e === 2 ? (x, y) => post(x, y, 0, h, .045) : (x, y) => column(x, y, 0, h, .052, c);
  quad([[x0 + .1, yb + .14, Z + 2], [x1 - .1, yb + .14, Z + 2], [x1 - .1, yf + .14, Z + 2], [x0 + .1, yf + .14, Z + 2]], '#6a533a', null, 1);
  for (const y of [-.72, yf - .04]) p(x0 + .06, y);
  if (navio) barcoSeco(...P(xm, -.16, Z + 2), 2);
  for (const y of [-.72, yf - .04]) p(x1 - .06, y);
  beam([P(x0, yf, h), P(x1, yf, h)], 3, e === 2 ? WOOD : c);
  const r = roof('y', yb, yf, x0, x1, h, 12, { wall: c, trim: tone(ROOF, .92) });
  if (e === 5) { gold(P(x0 - .06, yf + .07, h), P(xm, yf + .07, h + 12)); gold(P(xm, yf + .07, h + 12), P(x1 + .06, yf + .07, h)); acro(xm, yf + .07, h + 12, .8); }
  return r;
}
// a rampa é rente ao piso e termina exatamente na borda da frente do píer (y = 1.45)
function rampa(x0, x1, e) { quad([[x0, .06, Z], [x1, .06, Z], [x1, 1.45, Z], [x0, 1.45, Z]], e < 4 ? '#b9a078' : tone(BASE[e], .92), () => { for (let y = .4; y < 1.4; y += .36) pen([P(x0, y, Z), P(x1, y, Z)], 'rgba(70,45,20,.35)', 2.4); }); }
function amarra(x, y) { lathe(x, y, [[Z, .055], [Z + 5, .045], [Z + 7, .065]], WOOD, null, 1.3); }
function anforas(x, y) { for (const [dx, dy] of [[0, 0], [.2, -.04], [.08, .18]]) amphora(x + dx, y + dy, 1); }
export function cais(e) {
  soil(1.42, { c: '#9c7747', fade: .86 });
  // IV–V: uma laje única, da casa à beira d'água, sem degrau
  // borda do cais
  if (e < 4) tabua(-1.45, 1.45, .72, 1.45, Z, '#b98d52', 'x');
  else { caixa(-1.45, 1.45, -1.45, 1.45, -4, Z, BASE[e]);
    // a faixa da frente também é píer: mesmas listras e mesma posição do tablado de madeira
    for (let t = -1.45 + .16; t < 1.42; t += .16) pen([P(t, .72, Z), P(t, 1.45, Z)], 'rgba(90,65,35,.45)', 1.1);
    pen([P(-1.45, .72, Z), P(1.45, .72, Z)], 'rgba(60,40,20,.75)', 1.4); }
}
export function pier(e, g = 1, estacas = false) {
  // píer à direita da rampa, sobre a água
  const px = e < 4 ? .6 : .86, w = .3, y1 = 1.45 + 1.65 * g;
  const est = (x, y) => e < 4 ? post(x, y, -6, Z + 7, .05) : bloco(x - .055, y - .055, .11, .11, 15, BASE[e], -6);
  // IV–V: pilares quadrados AO LADO do píer (por fora da borda), em pares, mesmo topo
  const pilar = (x, y) => bloco(x - .065, y - .065, .13, .13, Z + 13, BASE[e], -6);
  const pe = e < 4 ? est : pilar, ys = [1.8, 2.41, 3.02].filter(y => y < y1 + .05 || estacas), fora = e < 4 ? .05 : .065;
  for (const y of ys) pe(px - w - fora, y);
  if (e < 4) tabua(px - w, px + w, 1.45, y1, Z, '#b98d52'); else { caixa(px - w, px + w, 1.45, y1, Z - 4, Z, BASE[e]); for (let t = 1.45 + .16; t < y1 - .04; t += .16) pen([P(px - w, t, Z), P(px + w, t, Z)], 'rgba(90,65,35,.45)', 1.1); }
  // junção píer do rio / terra: uma peça só, sem emenda, com as listras dos dois lados completas (todas as eras)
  { const j = e < 4 ? '#b98d52' : BASE[e], cor = e < 4 ? 'rgba(48,26,14,.4)' : 'rgba(90,65,35,.45)', x0 = px - w + .006, x1 = px + w - .006;
    quad([[x0, 1.37, Z], [x1, 1.37, Z], [x1, 1.54, Z], [x0, 1.54, Z]], tone(j, 1.08), null, 0);
    for (let t = -1.45 + .16; t < 1.42; t += .16) if (t > x0 && t < x1) pen([P(t, 1.36, Z), P(t, 1.45, Z)], cor, 1.1);
    pen([P(x0, 1.45, Z), P(x1, 1.45, Z)], cor, 1.1); }
  for (const y of ys) pe(px + w + fora, y);
}
export function porto(e) {
  const c = COR[e];
  // água na frente (o caso mais comum; as outras três posições entram no detalhamento)
  quad([[-1.9, 1.3, -4], [1.9, 1.3, -4], [1.9, 3.5, -4], [-1.9, 3.5, -4]], '#3d86a8', () => { for (let y = 1.8; y < 3.4; y += .45) for (let x = -1.5; x < 1.5; x += .8) pen([P(x, y, -4), P(x + .3, y - .1, -4)], 'rgba(220,242,250,.5)', 1.2); }, 0);
  cais(e);
  const B = e === 2 ? [[-1.26, -.18]] : e === 3 ? [[-1.28, -.14]] : [[-1.36, -.5], [-.44, .42]];
  const h = e === 2 ? 28 : e === 3 ? 32 : 34;
  for (const [a, b] of B) rampa(a + .18, b - .18, e);
  redeSecando();
  B.forEach(([a, b], i) => galpao(a, b, e, h, true));
  // casa do porto, à direita
  const x0 = e < 4 ? .12 : .62, x1 = e < 4 ? 1.12 : 1.34, yb = -1.34, yf = -.46, H = e === 2 ? 28 : e === 3 ? 38 : e === 4 ? 44 : 64;
  walls(x0, x1, yb, yf, 0, 7, BASE[e], true); walls(x0, x1, yb, yf, 7, H, c, e > 2);
  { const M = K.face('L', x0, x1, yf);   // porta e janela no meio exato da parede; nada na frente dela
    porta(M, e < 4 ? 11 : 10, e < 4 ? 19 : 21, e); if (e >= 4) win(M, M.len / 2, e === 5 ? 44 : 30, 6, 8); }
  { const M = K.face('R', yb, yf, x1); if (e < 4) for (const t of [.3, .72]) win(M, M.len * t, 11, 6, 8); else win(M, M.len / 2, 12, 6, 8); if (e >= 4) pano(M, M.len / 2, e === 5 ? 56 : 38, 10, e === 5 ? 28 : 22, e); }
  const r = roof('x', x0, x1, yb, yf, H, 12, { wall: c, trim: tone(ROOF, .92) });
  if (e === 2) bandeira(r.apex);
  if (e === 5) {
    gold(P(x0 - .07, yf + .07, H), P(x1 + .02, yf + .07, H)); acro((x0 + x1) / 2, (yb + yf) / 2, H + 12, 1);
  }
  anforas(e < 4 ? .22 : .58, .42);
  if (e >= 3) { bloco(e < 4 ? 1.02 : 1.08, .42, .24, .22, 9, '#b98d52', 0); }
  if (e === 3) estandarte(1.46, -1.34, 40);
  pier(e);
  for (const x of [-1.34, 1.28]) amarra(x, 1.28);
  utensiliosPorto(e);
}
export function prancha(tipo) {
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.title = false; G.egypt = null; G.cityTech = [{}, {}]; style.cache = false;
  const jogo = tipo === 'jogo', mar = tipo === 'marm', cv = document.createElement('canvas');
  cv.width = jogo ? 1200 : mar ? 1200 : 1800; cv.height = jogo ? 620 : mar ? 560 : 640;
  const c = cv.getContext('2d'); setContext(c); c.fillStyle = '#6f9444'; c.fillRect(0, 0, cv.width, cv.height);
  const label = (t, x, y, s = 22) => { c.font = `600 ${s}px sans-serif`; c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(t, x + 1, y + 1); c.fillStyle = '#fff'; c.fillText(t, x, y); };
  const draw = (fn, size, sx, sy, era, z) => { cam.zoom = z; G.age = [era, era, era]; const b = { x: 40, y: 40, size }, p = worldToScreen(40 + size / 2, 40 + size / 2); c.save(); c.translate(sx - p[0], sy - p[1]); style.seed = 11 + era; scene(b, () => fn(era), 1); c.restore(); };
  const R = { 2: 'II', 3: 'III', 4: 'IV', 5: 'V' };
  if (jogo) {
    label('Tamanho aproximado do jogo (Porto em cima, Marmoraria embaixo)', 600, 24, 16);
    [2, 3, 4, 5].forEach((e, i) => { draw(porto, 3, 180 + i * 290, 140, e, 1.4); if (e > 2) draw(marmoraria, 2, 160 + i * 290, 500, e, 1.4); label(R[e], 160 + i * 290, 600, 16); });
  } else if (mar) {
    label('Marmoraria grega (a Cantaria): detalhados, time azul', 600, 40, 26);
    [3, 4, 5].forEach((e, i) => { draw(marmoraria, 2, 210 + i * 390, 370, e, 2.7); label('Era ' + R[e], 210 + i * 390, 535); });
  } else {
    label('Porto grego (a Doca): detalhados, time azul', 900, 40, 26);
    [2, 3, 4, 5].forEach((e, i) => { draw(porto, 3, 250 + i * 435, 260, e, 2.1); label('Era ' + R[e], 230 + i * 435, 615); });
  }
  return cv.toDataURL('image/png');
}
