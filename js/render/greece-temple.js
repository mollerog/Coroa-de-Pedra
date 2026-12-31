// AMOSTRA de estilo grego (fora do jogo): templo (Era III) e hoplita. Usa as peças do próprio jogo.
import * as K from './build-kit.js';
import { part, stick, humanLeg, stride, arm, face, grip, tint, OUT } from './units-art.js';
import { line, fill, clipped, dot, limb } from './fauna-art.js';
import { ellipse, ctx } from './draw.js';
import { G } from '../state.js';

const { P, scene, shape, pen, beam, oval, tone, flat, lit, stones, under, soil, trace } = K;
const MARBLE = '#eadfc4', LIME = '#dcc79c', ROOF = '#bd7744', DARK = '#3a2418', BAND = '#6b4a38', GOLD = '#e9b93a';
const lerp = (a, b, t) => a + (b - a) * t;

function box(x0, x1, y0, y1, h0, h1, c, st) {
  const L = [P(x0, y1, h0), P(x1, y1, h0), P(x1, y1, h1), P(x0, y1, h1)], R = [P(x1, y1, h0), P(x1, y0, h0), P(x1, y0, h1), P(x1, y1, h1)];
  for (const [pts, side] of [[L, 'L'], [R, 'R']]) {
    const ys = pts.map(p => p[1]);
    shape(pts, flat(c, lit(side), Math.min(...ys), Math.max(...ys)), st ? () => { const M = K.face(side, side === 'L' ? x0 : y0, side === 'L' ? x1 : y1, side === 'L' ? y1 : x1); stones(M, 0, M.len, h0, h1, { row: 6, block: 14, all: .25 }); } : null, 1.7);
  }
  shape([P(x0, y1, h1), P(x1, y1, h1), P(x1, y0, h1), P(x0, y0, h1)], tone(c, 1.1), null, 1.5);
}
// coluna dórica: sem base, fuste que afina, caneluras, capitel (coxim + ábaco)
function column(x, y, h0, h1) {
  const H = h1 - h0;
  K.lathe(x, y, [[h0, .082], [h0 + H * .4, .078], [h1 - 5, .060], [h1 - 2.6, .090]], MARBLE, M => {
    for (const s of [-2.2, .2, 2.4]) pen([M(s, h0 + 1), M(s * .8, h1 - 6)], 'rgba(105,80,55,.42)', .8);
    pen([-6, -3, 0, 3, 6].map(s => M(s, h1 - 5.2)), 'rgba(80,55,35,.55)', .8);
  }, 1.6);
  box(x - .09, x + .09, y - .09, y + .09, h1 - 2.6, h1, MARBLE);
}
export function temple(b, team, dark) {
  scene(b, () => {
    soil(1.55, { c: '#9c7c4c', k: .72 });
    // três degraus (crepidoma)
    for (let i = 0; i < 3; i++) { const g = (2 - i) * .11; box(-.95 - g, .95 + g, -1.3 - g, .86 + g, i * 4, i * 4 + 4, i === 2 ? MARBLE : LIME); }
    const F = 12, T = 52;
    // cela (parede recuada) e porta
    box(-.62, .62, -1.08, .42, F, T, LIME, true);
    const M = K.face('L', -.62, .62, .42), m = M.len / 2;
    shape([M(m - 13, F), M(m + 13, F), M(m + 11.8, F + 30), M(m - 11.8, F + 30)], tone(MARBLE, 1.05), null, 1.4);
    shape([M(m - 10.5, F), M(m + 10.5, F), M(m + 9.6, F + 27), M(m - 9.6, F + 27)], '#8a5a30', () => { pen([M(m, F), M(m, F + 25)], DARK, 1); for (const h of [7, 16]) for (const s of [-7, -3, 3, 7]) dot_(M(m + s, F + h)); }, 1.3);
    under(M, 0, M.len, T, 9, .34);
    // colunas: lado direito de trás para a frente, depois a fachada
    for (const y of [-1.18, -.71, -.24, .23]) column(.82, y, F, T);
    for (const x of [-.82, -.29, .29, .82]) column(x, .73, F, T);
    // arquitrave e friso de tríglifos
    box(-.95, .95, -1.3, .86, T, T + 5, MARBLE);
    box(-.93, .93, -1.28, .84, T + 5, T + 13, tone(MARBLE, .95));
    const tri = (side, a0, a1, at, n) => { const N = K.face(side, a0, a1, at); for (let i = 0; i <= n; i++) { const s = lerp(2.4, N.len - 2.4, i / n); shape([N(s - 2, T + 5.4), N(s + 2, T + 5.4), N(s + 2, T + 12.6), N(s - 2, T + 12.6)], tone(BAND, lit(side)), null, .7); if (K.near) for (const d of [-.7, .7]) pen([N(s + d, T + 6), N(s + d, T + 12)], 'rgba(255,240,210,.45)', .5); } };
    tri('L', -.93, .93, .84, 6); tri('R', -1.28, .84, .93, 7);
    box(-1.0, 1.0, -1.36, .92, T + 13, T + 16, MARBLE);
    // telhado de duas águas baixo, fileiras de telha com antefixas
    const E = T + 16, A = E + 22, xe = 1.02, yf = .93, yb = -1.38;
    const water = sx => {
      const pts = [P(sx * xe, yf, E), P(sx * xe, yb, E), P(0, yb, A), P(0, yf, A)], ys = pts.map(p => p[1]);
      shape(pts, flat(ROOF, sx > 0 ? .9 : 1.1, Math.min(...ys), Math.max(...ys)), () => {
        for (let i = 0; i <= 13; i++) { const y = lerp(yb, yf, i / 13); pen([P(sx * xe, y, E), P(0, y, A)], 'rgba(70,30,14,.55)', 1.3); pen([P(sx * xe, y + .045, E), P(0, y + .045, A)], 'rgba(255,224,185,.38)', .8); }
        for (const t of [.34, .67]) pen([P(sx * xe * (1 - t), yb, lerp(E, A, t)), P(sx * xe * (1 - t), yf, lerp(E, A, t))], 'rgba(70,30,14,.25)', .7);
      }, 2);
    };
    water(-1); water(1);
    beam([P(0, yb, A), P(0, yf, A)], 2, tone(ROOF, .9));
    // frontão: tímpano, emblema e moldura inclinada
    const F_ = (u, v) => P(u / K.EDGE_PX, yf, E + v);
    const meio = 1.04 * K.EDGE_PX, alto = A - E + .5, lado = Math.hypot(meio, alto + .5);
    const ri = meio * alto / (meio + lado), k = (ri - 2.8) / ri;   // moldura de 2,8 px nos três lados
    shape([F_(-meio, -.5), F_(meio, -.5), F_(0, alto - .5)], tone(MARBLE, .98), null, 1.8);
    shape([[-meio, -.5], [meio, -.5], [0, alto - .5]].map(([u, v]) => F_(u * k, ri + (v - ri) * k)), '#c9ab7e', null, .9);
    const disco = (raio, cor, w) => shape(Array.from({ length: 20 }, (_, i) => F_(Math.cos(i * Math.PI / 10) * raio, ri - .7 + Math.sin(i * Math.PI / 10) * raio)), cor, null, w);
    disco((ri - 2.8) * .62, "#c8963c", 1.2); disco((ri - 2.8) * .28, "#8a6428", 0);
    beam([P(-1.04, yf, E - .5), P(0, yf, A), P(1.04, yf, E - .5)], 2.8, MARBLE);
    beam([P(-1.02, yf, E - .5), P(1.02, yf, E - .5)], 2.4, MARBLE);
    // acrotérios
    // palmeta chapada no plano do frontão: u = ao longo da fachada (px), h = altura (px)
    const acro = (x, y, h, k) => {
      const N = (u, v) => P(x + u * k / K.EDGE_PX, y, h + v * k);
      for (const a of [-1.25, -.62, 0, .62, 1.25]) {
        const dx = Math.sin(a), dy = Math.cos(a), L = 8.6 - Math.abs(a) * 1.6, w = 1.25;
        const q = (d, o) => N(dx * d + dy * o, 1.6 + dy * d - dx * o);
        shape([q(1, -.5), q(L * .6, -w), q(L * .9, -w * .7), q(L, 0), q(L * .9, w * .7), q(L * .6, w), q(1, .5)], GOLD, null, 1);
      }
      shape([N(-3.4, 0), N(3.4, 0), N(2.6, 2.4), N(0, 3.4), N(-2.6, 2.4)], tone(GOLD, .9), null, 1.1);
    };
    acro(0, yf, A - 2.6, 1.15); acro(-1.0, yf, E - 3.2, .9); acro(1.0, yf, E - 3.2, .9);
    // altar de pedra à esquerda, fora da frente da porta
    box(1.1, 1.4, 1.1, 1.4, 0, 8, MARBLE); box(1.06, 1.44, 1.06, 1.44, 8, 11, LIME);
    { const [x, y] = P(1.25, 1.25, 11);
      for (const d of [-4, 0, 4]) beam([[x + d, y], [x + d * .5, y - 3.6]], 1.1, '#8f6426');
      shape([[x - 7, y - 7.4], [x - 5, y - 3.8], [x, y - 2.6], [x + 5, y - 3.8], [x + 7, y - 7.4]], '#c8963c', () => oval(x + 4, y - 5, 3, 3, '#8f6426'), 1.3);
      oval(x, y - 7.4, 7, 2.6, '#f0cc7c', 1.2); oval(x, y - 7.4, 5.4, 1.8, '#5a2a14');
      K.log([x - 4, y - 7.2], [x + 3, y - 8.6], 1, '#6b4426'); K.log([x + 4, y - 7.2], [x - 3, y - 8.8], 1, '#6b4426');
      K.campfire(P(1.25, 1.25, 19), .78); }
    K.standard(-1.44, .92, 38, { team, dark }, false, 9, 18);
  });
}
const dot_ = p => oval(p[0], p[1], .8, .8, GOLD);

// ---------- hoplita (Era III): elmo coríntio, couraça de linho, grevas, áspide e lança ----------
const SKIN = '#dfae80', LINEN = '#efe6cf', BRONZE = '#c8963c', BRONZE_D = '#8f6426', BRONZE_L = '#f0cc7c', WOOD = '#a97c4c';
function helm(color) {
  // crina na cor do time
  part('M-6.6 1.6C-8.6-5.4-4.4-10.6.6-10.4C3.6-10.2 5.4-8.4 5.8-6.4C3.6-6 2-5 .4-4.6C-1.6-4.2-2.8-2.4-2.8 .4Z', color, () => { for (const d of ['M-5.8-1.4L-4-2.4', 'M-6-4.4L-3.8-4.4', 'M-4.4-7.6L-2.8-6', 'M-1-9.4L-.6-7.6', 'M2.6-9.4L2-7.8']) line(d, tint(color, .66), .7); line('M-5.6-3C-4.8-7-1.6-9.4 2-9.2', tint(color, 1.35), .8); }, .95);
  part('M-3.4 3.6C-3.8.6-3.8-3-2.6-4.6C-1-6.4 2.4-6.4 3.8-4.4C4.6-3.2 4.6-1.8 4.6-.8L4.2 3.8L2.2 4.2L2.3 .6L.2 1.6L.4 3.8C-1 4.4-2.4 4.2-3.4 3.6Z', BRONZE, () => { ellipse(-2.8, .4, 1.3, 4.2, BRONZE_D); ellipse(-.6, -3.8, 1.9, 1.2, BRONZE_L); });
  part('M-3.9-1.6C-4-5-1.6-7.2 1.2-7.1C2.6-7 3.6-6.4 4.3-5.3L3.2-4.5C2.4-5.4 1.6-5.7 .6-5.7C-1.4-5.6-2.6-4-2.6-1.4Z', BRONZE_D, () => line('M-3.2-2.6C-2.8-5 -1-6.5 1.6-6.4', BRONZE_L, .5), .7);
  line('M1-1.5L4.4-1.4', '#1c120c', 1.3); line('M3.2-1.2L3.2 3.4', '#1c120c', 1.1); line('M2.2-2.6L4.6-2.4', BRONZE_L, .7);
}
function aspis(x, y, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(.93, .93);
  ellipse(0, 0, 6.1, 7.2, OUT); ellipse(0, 0, 5.6, 6.7, BRONZE); ellipse(1, 0, 4.6, 6, BRONZE_D); ellipse(0, 0, 4.4, 5.5, color);
  ellipse(-1.3, -2, 2, 2.4, tint(color, 1.25));
  // emblema original: sol de oito pontas
  for (let i = 0; i < 8; i++) { const a = Math.PI * i / 4; line(`M0 0L${(Math.cos(a) * 2.9).toFixed(2)} ${(Math.sin(a) * 3.5).toFixed(2)}`, LINEN, .9); }
  dot(0, 0, 1.3, LINEN);
  line('M-4.4-4C-2.8-6.2 0-7 2-6.4', BRONZE_L, .8);
  ctx.restore();
}
function spear(x, y, ang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  stick(0, 13, 0, -24, 1.15, WOOD);
  part('M-.6-23.4L-1.5-25.8L0-29.8L1.5-25.8L.6-23.4Z', '#c6ccd3', () => fill('M0-31L0-23L3-23L3-29Z', '#8b939c'));
  part('M-.8 12.6L0 16L.8 12.6Z', BRONZE, null, .7);
  ctx.restore();
}
// caneleira que veste a canela: mesmo joelho do passo (conta de `leg`), do joelho até dentro da boca da bota
function greave(far, g) {
  const [fx, fy] = far ? g.f : g.n, hx = far ? 1.5 : -1.1, hy = g.y + .6, X = hx * .4 + fx, Y = fy - (far ? .7 : 0);
  const up = 5, low = 5.2, dx = X - hx, dy = Y - hy, d = Math.min(up + low - .05, Math.hypot(dx, dy)) || 1, k = (up * up - low * low + d * d) / (2 * d), h = Math.sqrt(Math.max(0, up * up - k * k)), ux = dx / d, uy = dy / d;
  const jx = hx + ux * k + uy * h, jy = hy + uy * k - ux * h;   // joelho
  const ax = X, ay = Y - 2.4, w0 = far ? 1.45 : 1.6, w1 = far ? 1.3 : 1.42, cor = far ? BRONZE_D : BRONZE;
  const caminho = () => { ctx.beginPath(); limb(ax, ay, jx, jy, w1, w0); };
  caminho(); ctx.strokeStyle = OUT; ctx.lineWidth = .9; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = cor; ctx.fill();
  const nx = -(ay - jy), ny = ax - jx, n = Math.hypot(nx, ny) || 1, o = (t, e) => `${(lerp(jx, ax, t) + nx / n * e).toFixed(2)} ${(lerp(jy, ay, t) + ny / n * e).toFixed(2)}`;
  line(`M${o(.15, .4)}L${o(.92, .4)}`, far ? BRONZE : BRONZE_L, .55);   // friso de luz
  line(`M${o(1, w1)}L${o(1, -w1)}`, OUT, .7);
}
// pose: 'idle' | 'walk' | 'ready' | 'strike'
export function hoplite(color, pose = 'idle', t = .12) {
  if (t !== null) G.time = t;   // null: quem chama já pôs o relógio do quadro
  const g = stride({ walking: pose === 'walk', id: 1 });
  humanLeg(true, g, SKIN, '#8a5e38'); greave(true, g);
  humanLeg(false, g, SKIN, '#8a5e38'); greave(false, g);
  ctx.save(); ctx.translate(0, g.y); ctx.rotate(pose === 'strike' ? .2 : pose === 'ready' ? -.06 : pose === 'walk' ? .06 : 0);
  // manto curto atrás
  part('M-2.8-9C-6-8-7-4-7.6 2.6C-5.6 3.6-4 3.2-3 2.4C-2.8-2-2.4-6-1.4-8.6Z', tint(color, .8), () => line('M-5.6-4L-6.2 2.6', tint(color, .6), .8));
  const head = () => { ctx.save(); ctx.translate(.8, -13); face(); helm(color); ctx.restore(); };
  // túnica do time + couraça de linho com pteruges
  part('M-3.9-2L4-2.2C4.8 0 5.2 2 5.4 3.6C2.4 4.8-2 4.8-4.8 3.6C-4.6 1.6-4.2 0-3.9-2Z', color, () => line('M.2-1.6L-.2 4.6', tint(color, .66), .7));
  part('M-3.9-7.6C-3.4-9.3-1.6-9.9.4-9.9C2.6-9.9 4.2-9 4.5-7.4C4.8-5 4.2-3 3.8-1.2L-3.6-1C-4-3-4.4-5.4-3.9-7.6Z', LINEN, () => { ellipse(4.4, -4, 1.7, 5, '#bfae86'); line('M-3.8-6.2C-1 -5 2-5 4.6-6.4', BRONZE, 1.3); line('M-2.8-9.6L-1.6-6M3-9.4L2.4-6', '#a8915f', .8); });
  for (const x of [-3, -1, 1, 3]) part(`M${x - .9}-1.2L${x + .9}-1.2L${x + 1.1} 1.6L${x - .9} 1.7Z`, LINEN, null, .55);
  line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', OUT, 2); line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', BRONZE, 1.2);
  head();
  // braço da lança (de perto): erguida parada; no combate, golpe por cima do ombro
  const over = pose === 'ready' || pose === 'strike';
  const hx = pose === 'strike' ? 7 : pose === 'ready' ? -3.4 : -3.8, hy = pose === 'strike' ? -10.6 : pose === 'ready' ? -12.6 : -3.4;
  const ang = pose === 'strike' ? 1.62 : pose === 'ready' ? 1.5 : -.08;
  if (!over) { const [X, Y] = arm(-2.6, -7.4, hx, hy, 1, color, SKIN); spear(X, Y, ang); grip(X, Y, SKIN); }
  // escudo (braço de longe), na frente do tronco
  aspis(pose === 'strike' ? 6.4 : 5.4, pose === 'ready' ? -5.2 : -4, color);
  if (over) { const [X, Y] = arm(-2.6, -7.8, hx, hy, pose === 'strike' ? 1 : -1, color, SKIN); spear(X, Y, ang); grip(X, Y, SKIN); }
  ctx.restore();
}
