// =====================================================================
// OURO, PEDRA, FRUTAS E CARDUME no padrão das árvores e das construções:
// contorno fino por baixo, luz da esquerda, rocha em planos com quina.
// Espaço: px no zoom 1, origem no centro da casa. `stage` 3 (cheia) a 0
// (quase no fim); `alt` escolhe a forma A ou B. Jazida e fruta ficam em
// cache; o cardume se mexe e é desenhado direto (por isso é econômico).
// O desenho antigo segue em sprites.js (`look: 'antigo'`, Debug vitrine).
// =====================================================================
import { ctx } from './draw.js';
import { rng, seedOf } from './materials.js';
import { lerp, oval, pen, shape, tone } from './build-kit.js';
import { crown, seedTrees } from './trees-art.js';

const TAU = Math.PI * 2;
let R = Math.random;
const some = (a, b) => a + (b - a) * R();
function inked(seed, fn) { R = rng(seed); ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; try { fn(); } finally { ctx.restore(); } }
const ground = (rx, y = 1) => oval(1.5, y, rx, rx * 0.4, 'rgba(20,16,24,.3)');

// ---------- rocha: silhueta torta, quatro planos (alto, esquerda, frente, direita) ----------
// Devolve U(u, v): ponto da rocha, u de -1 a 1 na largura e v de 0 (chão) a 1 (topo)
const HILL = [[-1, 0], [-0.93, 0.46], [-0.56, 0.84], [-0.04, 1], [0.44, 0.83], [0.88, 0.42], [1, 0], [0.48, -0.2], [-0.4, -0.22]];
const SLAB = [[-1, 0], [-1, 0.66], [-0.72, 0.9], [0.08, 1], [0.7, 0.93], [0.98, 0.7], [1, 0.02], [0.36, -0.26], [-0.5, -0.2]];
function boulder(x, y, w, h, c, paint, form = HILL) {
  const U = (u, v) => [x + u * w, y - v * (v < 0 ? w * 0.9 : h)], S = form.map(([u, v], i) => U(u + (i % 3 ? some(-0.05, 0.05) : 0), v + (v > 0.1 ? some(-0.05, 0.05) : 0)));
  const slab = form === SLAB, a = U(-0.3 + some(-0.06, 0.06), slab ? 0.72 : 0.6), b = U(0.36 + some(-0.06, 0.06), slab ? 0.68 : 0.5);
  shape(S, tone(c, 0.9), () => {
    const face = (p, k) => shape(p, tone(c, k), null, 0);
    face([S[0], S[1], S[2], a, S[8]], 1.06); face([S[2], S[3], S[4], b, a], 1.26); face([a, b, S[7], S[8]], 0.9); face([b, S[4], S[5], S[6], S[7]], 0.64);
    for (let i = 0; i < w * 0.7; i++) { const u = some(-0.85, 0.7), v = some(0, 0.85), p = U(u, v), l = some(0.8, 2); pen([p, [p[0] + l, p[1] + some(-0.8, 0.8)]], R() < 0.5 ? 'rgba(255,246,222,.3)' : 'rgba(40,26,24,.26)', 0.7); }
    pen([S[2], a, b, S[4]], 'rgba(255,248,226,.55)', 0.8); pen([a, S[8]], 'rgba(255,248,226,.32)', 0.7); pen([b, S[7]], 'rgba(40,26,24,.4)', 0.7);
    if (paint) paint(U);
  }, 1.9);
  return U;
}
const chip = (x, y, r, c) => { const p = [[x - r, y], [x - r * 0.5, y - r * 0.85], [x + r * 0.45, y - r * 0.8], [x + r, y - r * 0.05], [x + r * 0.2, y + r * 0.45]]; shape(p, tone(c, 0.72), () => shape([p[0], p[1], p[2], [x + r * 0.1, y - r * 0.15], [x - r * 0.1, y + r * 0.45]], tone(c, 1.16), null, 0), 1.5); };

// ---------- ouro: pepita facetada e veio que corre pela rocha ----------
function nugget(x, y, r) {
  const n = 7, a0 = R(), p = Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU, d = r * some(0.86, 1.12); return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.88]; });
  shape(p, '#e2a51f', () => { oval(x + r * 0.45, y + r * 0.5, r * 0.95, r * 0.7, '#b27612'); oval(x - r * 0.25, y - r * 0.25, r * 0.7, r * 0.6, '#f8cf46'); oval(x - r * 0.4, y - r * 0.42, r * 0.3, r * 0.24, '#fff6cf'); }, 1.5);
}
function vein(U, pts, w = 2.2) { const q = pts.map(([u, v]) => U(u, v)); pen(q, 'rgba(70,40,14,.75)', w + 1.3); pen(q, '#d99a1c', w); pen(q.map(([x, y]) => [x - 0.3, y - 0.5]), '#ffdf6e', w * 0.42); }

const ORE = '#977650';
export function drawGoldArt(stage, alt) {
  inked(seedOf(stage, alt, 31), () => {
    const g = (list) => list.forEach(([x, y, r]) => nugget(x, y, r));
    ground([9, 13, 16, 18][stage]);
    if (!alt) {           // A: monte largo
      if (stage === 3) boulder(-3, -5, 11, 21, ORE, U => vein(U, [[-0.5, 0.75], [-0.1, 0.62], [0.1, 0.8], [0.5, 0.6]]));
      if (stage >= 2) boulder(8.5, -1, 8.5, 13 + stage, ORE, U => vein(U, [[-0.3, 0.8], [0.1, 0.5], [0.3, 0.2]]));
      if (stage >= 1) boulder(-8, 0, 8.5, 9 + stage * 1.6, ORE, U => vein(U, [[-0.8, 0.3], [-0.3, 0.45], [0, 0.2], [0.5, 0.3]]));
      boulder(stage ? 2 : 0, 4, [8.5, 8, 8, 8.5][stage], [7.5, 7, 8, 9][stage], ORE, U => vein(U, [[-0.6, 0.5], [-0.1, 0.3], [0.4, 0.5]], 1.8));
      g([[-2, 1.5, 2.3], [4.5, 0, 2], [-10.5, -4.5, 2.4], [-5.5, -8, 2.1], [9, -8, 2.4], [12.5, -3, 2], [-3.5, -19, 2.5], [4, -14.5, 2.2]].slice(0, 2 + stage * 2));
    } else {              // B: duas pontas altas
      if (stage >= 2) boulder(-6, -3, 7.6, 20 + stage * 2, ORE, U => vein(U, [[-0.2, 0.9], [-0.35, 0.62], [0, 0.4], [-0.2, 0.15]]));
      if (stage >= 1) boulder(6.5, -2, 7.6, [0, 13, 17, 20][stage], ORE, U => vein(U, [[0, 0.88], [-0.2, 0.6], [0.2, 0.42], [0, 0.15]]));
      if (stage === 3) boulder(13, 1.5, 5, 8, ORE);
      boulder(stage ? -5 : 0, 3.6, [8.5, 8.5, 8, 9][stage], [7.5, 8, 7, 8][stage], ORE, U => vein(U, [[-0.6, 0.35], [-0.1, 0.55], [0.4, 0.3]], 1.8));
      g([[-6, 0.5, 2.4], [0, 2.6, 2], [6, -7, 2.6], [8.5, -1, 2], [-8, -14, 2.5], [-3.5, -9, 2], [7, -17, 2.3], [-11.5, -5, 2]].slice(0, 2 + stage * 2));
    }
    // ao pé: lascas da rocha já quebrada e pepitas soltas
    for (const [x, y, r] of [[-13, 4, 1.9], [11.5, 5, 2.2], [-8.5, 7, 1.6]].slice(0, stage === 3 ? 1 : 3)) chip(x, y, r, ORE);
    if (stage >= 1) { nugget(alt ? -14.5 : 14.5, 3.5, 1.7); nugget(alt ? -11.5 : 11.8, 5.6, 1.4); } else nugget(8.5, 3, 1.5);
  });
}

// ---------- pedra: laje clara de pedreira, com fiadas, rachadura e blocos já talhados ----------
const QUARRY = '#bdb6a8';
const crack = (U, pts, w = 1) => { const q = pts.map(([u, v]) => U(u, v)); pen(q, 'rgba(58,46,42,.75)', w); pen(q.map(([x, y]) => [x + 0.5, y + 0.8]), 'rgba(255,250,236,.45)', 0.6); };
function cube(x, y, w) {   // bloco talhado, no ângulo do chão
  const h = w * 0.95, A = [x - w, y], B = [x, y + w * 0.5], C = [x + w, y], D = [x, y - w * 0.5], up = ([a, b]) => [a, b - h];
  shape([A, B, C, up(C), up(D), up(A)], tone(QUARRY, 0.98), () => {
    shape([B, C, up(C), up(B)], tone(QUARRY, 0.68), null, 0); shape([up(A), up(B), up(C), up(D)], tone(QUARRY, 1.3), null, 0);
    pen([up(A), up(B), up(C)], 'rgba(255,252,240,.8)', 0.7); pen([up(B), B], 'rgba(50,40,38,.45)', 0.7);
    for (const t of [0.3, 0.62]) pen([[lerp(A[0], B[0], t), lerp(A[1], B[1], t) - h * 0.72], [lerp(A[0], B[0], t) - 0.5, lerp(A[1], B[1], t) - h * 0.3]], 'rgba(60,48,44,.4)', 0.6);   // cinzel
  }, 1.7);
}
export function drawStoneArt(stage, alt) {
  inked(seedOf(stage, alt, 57), () => {
    ground([9, 13, 16, 18][stage]);
    const slab = (x, y, w, h, paint) => boulder(x, y, w, h, QUARRY, paint, SLAB);
    if (!alt) {           // A: paredão baixo em degraus
      if (stage >= 2) slab(-3, -4, 10.5, 15 + stage * 2, U => { crack(U, [[-0.95, 0.42], [-0.3, 0.38], [0.4, 0.3], [1, 0.42]]); crack(U, [[0.1, 0.7], [0.2, 0.32]]); });
      if (stage >= 1) slab(7, -0.5, 8, 9 + stage * 1.6, U => crack(U, [[-0.4, 0.72], [-0.1, 0.42], [-0.25, 0.1]]));
      if (stage === 3) slab(-11, 0, 5.5, 11, U => crack(U, [[-0.9, 0.36], [0, 0.3], [0.8, 0.36]]));
      slab(stage ? -3 : 0, 3, [8.5, 8.5, 7.5, 7.5][stage], [8, 7.5, 7, 7.5][stage], U => crack(U, [[-0.5, 0.7], [-0.2, 0.3], [0.1, 0]]));
    } else {              // B: laje alta com o topo quebrado
      if (stage >= 1) slab(-4.5, -2.5, 8.6, [0, 15, 20, 25][stage], U => { crack(U, [[-0.95, 0.55], [-0.2, 0.46], [0.3, 0.52]]); crack(U, [[-0.2, 0.46], [0, 0.2], [-0.2, 0]]); });
      if (stage >= 2) slab(6.5, -1, 7.2, 10 + stage * 2, U => crack(U, [[-0.3, 0.75], [0.1, 0.45], [0, 0.1]]));
      if (stage === 3) boulder(13.5, 2, 4.6, 7.5, QUARRY);
      slab(stage ? 1 : 0, 3.4, [8.8, 7.5, 7, 7][stage], [7.5, 6.5, 6.5, 7][stage]);
    }
    const s = alt ? -1 : 1;
    [[11 * s, 5, 3.4], [-11 * s, 5.4, 3], [5 * s, 7.4, 2.7], [14.5 * s, 1.5, 2.4]].slice(0, 1 + stage).sort((a, b) => a[1] - b[1]).forEach(q => cube(...q));
    if (stage < 3) for (const [x, y, r] of [[-6 * s, 7, 1.6], [-13 * s, 1.5, 1.8], [10 * s, -1, 1.5]].slice(0, 3 - stage)) chip(x, y, r, QUARRY);
  });
}

// ---------- frutas: moita de folha escura, cachos graúdos; n = cachos que restam (1 a 6) ----------
export function drawBerryArt(n, alt) {
  inked(seedOf(3, alt, 83), () => {
    seedTrees(seedOf(5, alt, 83));
    ground(alt ? 14 : 11);
    const c = '#3d7a3c', o = { leaf: 1.5, dense: 1.9 };
    if (alt) crown([[-10.5, -4, 4.8], [-4, -9, 5.4], [4.5, -9.4, 5.4], [11, -4.4, 4.8], [-4.4, -2.6, 4.8], [4, -2.4, 5]], c, o);      // B: larga e baixa
    else crown([[0, -17.5, 5.4], [-6, -12.6, 5.4], [6, -12.8, 5.4], [-6.6, -5, 5], [6.8, -5, 5], [0, -7, 5.8]], c, o);                // A: alta e redonda
    const at = alt ? [[-10.5, -4.6], [4.6, -10], [-3.6, -2], [11, -4.4], [-4.4, -10], [4.4, -2.2]] : [[-6.4, -4.6], [5.6, -13.4], [0.4, -7.4], [-5.4, -13], [7, -4.8], [0.4, -18.4]];
    for (const [x, y] of at.slice(0, n)) {
      for (const k of [-1, 1]) shape([[x, y - 2.4], [x + k * 2.6, y - 4.4], [x + k * 4.4, y - 2.8], [x + k * 2.4, y - 1.6]], tone('#6da544', k < 0 ? 1.12 : 0.9), null, 1.1);
      for (const [a, b] of [[-1.6, -0.5], [1.6, -0.4], [0, 1.6]]) {
        oval(x + a, y + b, 1.7, 1.7, '#cf2b35', 1.3); oval(x + a + 0.4, y + b + 0.5, 1.1, 1, '#9a1826'); oval(x + a - 0.2, y + b - 0.2, 1.1, 1.05, '#e2434a'); oval(x + a - 0.6, y + b - 0.7, 0.48, 0.4, '#ffd9d0');
      }
    }
  });
}

// ---------- cardume: peixes sob a água, um deles salta de tempos em tempos ----------
const BODY = new Path2D('M7 0C5.4 -2.7 1.6 -3.4 -2 -2C-3.6 -1.3 -4.8 -.7 -5.6 -.4L-5.6 .4C-4.8 .8 -3.6 1.4 -2 2C1.6 3.2 5.4 2.6 7 0Z');
const BELLY = new Path2D('M6.8 .3C5.2 2.5 1.6 3 -2 1.9C-3.4 1.4 -4.6 .9 -5.4 .4C-2 1 3 1.2 6.8 .3Z'), TAIL = new Path2D('M.6 0L-3.6 -3.2C-2.8 -1.2 -2.8 1.2 -3.6 3.2Z'), FIN = new Path2D('M-1.6 -2.2C-.6 -4.6 1.6 -5 2.4 -4.8C1.8 -3.8 2 -3.2 2.6 -2.8Z');
const COATS = [['#6fa3bd', '#e6f3f5'], ['#d98a4e', '#fbe3bd'], ['#7fb3a8', '#e9f5e4']];
function fish(x, y, dir, turn, wag, [back, belly], k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * k, k); ctx.rotate(turn);
  const tail = fn => { ctx.save(); ctx.translate(-5.4, 0); ctx.scale(0.75 + 0.35 * Math.cos(wag), 1); fn(TAIL); ctx.restore(); };
  ctx.strokeStyle = '#12303f'; ctx.lineWidth = 1.7; const s = p => ctx.stroke(p), f = p => ctx.fill(p);
  tail(s); s(FIN); s(BODY); ctx.fillStyle = tone(back, 0.78); tail(f); f(FIN); ctx.fillStyle = back; f(BODY); ctx.fillStyle = belly; f(BELLY);
  pen([[-3, -1.2], [0.6, -2], [4, -1.5]], 'rgba(255,255,255,.55)', 0.8); pen([[3.4, -1.7], [2.8, 0], [3.4, 1.6]], 'rgba(18,48,63,.5)', 0.7);
  oval(5, -0.5, 0.75, 0.75, '#12222c'); oval(5.2, -0.8, 0.25, 0.25, '#ffffff');
  ctx.restore();
}
const ring = (x, y, r, a) => { ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.45, 0, 0, TAU); ctx.strokeStyle = '#eaf8fb'; ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = 1; };
export function drawFishArt(r, time) {
  const n = r.amount > 230 ? 3 : r.amount > 110 ? 2 : 1, off = r.x * 1.7 + r.y, t = time * 1.1 + off;
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
  oval(0, 1, 17, 8, 'rgba(8,40,64,.3)');
  const jump = (time / 7 + off * 0.37) % 1 * 7, leap = jump < 1 ? jump : -1;   // 1 s de salto a cada 7 s
  const slot = [[-6, -3], [6.5, 0.5], [-3, 5]];
  for (let i = 0; i < n; i++) {
    const p = t + i * 2.1, x = slot[i][0] + Math.sin(p) * 4, y = slot[i][1] + Math.sin(p * 2) * 0.8, dir = Math.cos(p) >= 0 ? 1 : -1;
    if (i === 0 && leap >= 0) continue;
    ctx.globalAlpha = 0.35; oval(x + 1, y + 3.4, 6.4, 1.8, '#06283c'); ctx.globalAlpha = 0.9;
    fish(x, y, dir, 0.06 * Math.sin(p * 3), time * 9 + i, COATS[i]); ctx.globalAlpha = 1;
  }
  const w = (time * 0.4 + off) % 1; ring(0, 1, 7 + w * 11, 0.4 * (1 - w));
  for (let k = 0; k < 3; k++) { const p = (time * 0.6 + k * 0.33 + r.x * 0.1) % 1; ctx.globalAlpha = 0.8 * (1 - p); ctx.beginPath(); ctx.arc(Math.sin(k * 2.3 + r.y) * 9, 3 - p * 9, 0.9 + p * 0.9, 0, TAU); ctx.strokeStyle = '#eaf8fb'; ctx.lineWidth = 0.8; ctx.stroke(); }
  ctx.globalAlpha = 1;
  if (leap >= 0) {
    const d = r.y % 2 ? 1 : -1, x = lerp(-9, 9, leap) * d;
    ring(-9 * d, 0, 3 + leap * 7, 0.8 * (1 - leap)); if (leap > 0.8) ring(9 * d, 0, 3 + (leap - 0.8) * 20, 0.8);
    fish(x, -Math.sin(leap * Math.PI) * 15, d, lerp(-0.95, 0.95, leap), time * 16, COATS[0]);
    for (const [a, b] of [[-2, 5], [0, 7], [2.4, 4]]) oval(-9 * d + a * (1 + leap * 2), -Math.sin(Math.min(1, leap * 1.6) * Math.PI) * b, 0.8, 0.9, 'rgba(234,248,251,.85)');
  }
  ctx.restore();
}
