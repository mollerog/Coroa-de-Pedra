// =====================================================================
// ARTE DOS BARCOS E NAVIOS (padrão das construções e unidades: contorno fino, volume, luz da esquerda)
// Cada barco é um modelo só, em três dimensões, visto por qualquer lado: `aim(ângulo)` gira o modelo e
// `at(x, y, z)` projeta. Assim ele tem 16 direções sem desenho repetido e a luz fica sempre à esquerda da tela.
//   x = da popa (-) à proa (+), y = de través (+ é o lado de quem olha quando a proa aponta para a direita),
//   z = altura; tudo em px do zoom 1.
// Ordem: água, remos de lá, porão, convés com tudo do fundo para a frente, costado de cá, escudos e remos de cá.
// Cada quadro (barco, direção, fase) vai para o cache: campo novo lido pelo desenho TEM de entrar em `frameOf`.
// =====================================================================
import { TEAM_COLORS, TRANSPORT } from '../config.js';
import { G, cam, cityOn, shipTier } from '../state.js';
import { ctx, canvas, style } from './draw.js';
import { drawCached } from './cache.js';
import { OUT, GOLD, tone, lerp, shape, pen, beam, oval, trace } from './build-kit.js';

const PI = Math.PI, TAU = PI * 2, DIRS = 16, SKIN = '#e6bb91', STEEL = '#b9c0c8', CREAM = '#f3ead2', NET = '#d8c998';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), range = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n, i));

// ---------- direção ----------
// Só desenho, fora do save: para onde o barco andou por último (ou o alvo). Gira um passo de cada vez.
const wakes = new WeakMap();
const angleOf = (dx, dy) => Math.atan2(dx + dy, dx - dy), stepOf = a => ((Math.round(a / TAU * DIRS) % DIRS) + DIRS) % DIRS;
export function headingOf(u) {
  if (u.dir !== undefined) return u.dir;             // vitrine e ícones
  const rest = u.face < 0 ? 7 : 1;
  let w = wakes.get(u);
  if (!w) wakes.set(u, w = { x: u.x, y: u.y, dir: rest, want: rest, t: G.time });
  const dx = u.x - w.x, dy = u.y - w.y;
  if (u.walking) { if (Math.hypot(dx, dy) > 0.04) { w.want = stepOf(angleOf(dx, dy)); w.x = u.x; w.y = u.y; } }
  else {
    w.x = u.x; w.y = u.y;
    const t = u.state === 'attack' && u.target;
    if (t && !t.dead) { const s = (t.size || 0) / 2; w.want = stepOf(angleOf(t.x + s - u.x, t.y + s - u.y)); }
  }
  if (w.dir !== w.want && Math.abs(G.time - w.t) > 0.07) { w.dir = (w.dir + ((w.want - w.dir + DIRS) % DIRS <= DIRS / 2 ? 1 : DIRS - 1)) % DIRS; w.t = G.time; }
  return w.dir;
}

// ---------- projeção ----------
let C = 1, S = 0, near = true, ph = 0;
const aim = a => { C = Math.cos(a); S = Math.sin(a); };
let KK = 1;   // só o barco guardado no Porto grego é ampliado (o modelo, não o traço)
const at = (x, y, z) => [(x * C - y * S) * KK, ((x * S + y * C) / 2 - z) * KK];
const depth = (x, y) => x * S + y * C;
const light = (nx, ny) => { const X = nx * C - ny * S, n = Math.hypot(nx, ny) || 1; return 0.94 - 0.2 * X / n; };   // face virada para a esquerda da tela é a clara
const faces = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
const loop = n => Math.sin(TAU * (ph + n));

// ---------- casco ----------
// L meio comprimento, B meia largura, H borda, bow/stern = quanto a borda sobe nas pontas, tail = largura da popa (0 a 1), bul = altura da amurada
function hullOf({ L, B, H, bow = 5, stern = 4, tail = 0.55, bul = 3.5, full = 2.4 }) {
  const w = u => B * (u < 0 ? lerp(1, tail, (-u) ** 2.2) : (1 - u ** full) ** 0.85), z = u => H + (u > 0 ? bow * u ** 2.4 : stern * (-u) ** 2.2);
  // ponto do costado: t = 0 na linha d'água, 1 na borda
  const side = (s, u, t) => { const k = lerp(0.62, 1, t ** 0.6); return [L * u * lerp(0.86, 1, t), s * w(u) * k, z(u) * t]; };
  return { L, B, H, bul, w, z, side, p: (s, u, t) => at(...side(s, u, t)) };
}
const N = 18, U = i => -1 + 2 * i / N;
// Trechos do costado virados para quem olha
function runs(h, s) {
  const out = []; let r = null;
  for (let i = 0; i < N; i++) {
    const a = h.p(s, U(i), 1), b = h.p(s, U(i + 1), 1), c = h.p(s, U(i), 0);
    const see = i === N - 1 ? !!r : s > 0 ? faces(a, b, c) : faces(b, a, c);
    if (see) { if (!r) out.push(r = [i, i]); r[1] = i + 1; } else r = null;
  }
  return out;
}
const strip = (h, s, [i0, i1], t0, t1) => { const pts = []; for (let i = i0; i <= i1; i++) pts.push(h.p(s, U(i), t1)); for (let i = i1; i >= i0; i--) pts.push(h.p(s, U(i), t0)); return pts; };
const loopOf = (h, t, k = 1) => range(N, (_, i) => h.p(1, U(i), t)).concat(range(N, (_, i) => h.p(-1, U(N - i), t))).map(p => k === 1 ? p : [p[0] * k, p[1] * k]);

function sideNormal(h, s, u) { const e = 0.04, a = h.side(s, Math.max(-1, u - e), 1), b = h.side(s, Math.min(0.995, u + e), 1); return [-(b[1] - a[1]) * s, (b[0] - a[0]) * s]; }
function planks(h, s, run, o) {
  const [i0, i1] = run;
  shape(strip(h, s, run, 0, 1), o.wood, () => {
    for (let i = i0; i < i1; i++) {   // luz de cada pedaço conforme a curva
      const k = light(...sideNormal(h, s, (U(i) + U(i + 1)) / 2)), q = strip(h, s, [i, i + 1], 0, 1);
      trace(q); ctx.fillStyle = tone(o.wood, k); ctx.fill(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.8; ctx.stroke();
    }
    const row = (t0, t1, c) => { trace(strip(h, s, run, t0, t1)); ctx.fillStyle = c; ctx.fill(); };
    row(0, 0.26, 'rgba(24,14,22,.42)');
    if (o.band) row(o.band[0], o.band[1], o.color);
    if (near) for (const t of o.rows || [0.26, 0.44, 0.62]) pen(range(i1 - i0, (_, k) => h.p(s, U(i0 + k), t)), 'rgba(36,20,12,.5)', 0.8);
    if (o.gold) pen(range(i1 - i0, (_, k) => h.p(s, U(i0 + k), 0.8)), GOLD, 1.3);
    if (near) pen(range(i1 - i0, (_, k) => h.p(s, U(i0 + k), 0.9)), 'rgba(255,240,206,.3)', 1);
  }, 1.9);
}
const rim = (h, s, run, c) => beam(range(run[1] - run[0], (_, k) => h.p(s, U(run[0] + k), 1)), 1.5, c);

// Barco inteiro: `items` = [profundidade, desenho], tudo que fica de pé no convés
function vessel(h, o, items, sides = {}) {
  const vis = [1, -1].map(s => [s, runs(h, s)]), back = -S > 0.02;   // back = dá para ver a popa por fora
  sides.far && vis.forEach(([s]) => { if (s * C <= 0.05) sides.far(s); });
  if (sides.ram && S < 0.5) sides.ram();   // de perfil também por baixo: o esporão sai de dentro do casco
  // por dentro: a amurada de lá e o convés
  const gun = loopOf(h, 1);
  shape(gun, tone(o.wood, 0.62), () => {
    const d = u => h.z(u) - h.bul, dk = range(N, (_, i) => at(h.L * U(i) * 0.97, h.w(U(i)) * 0.95, d(U(i)))).concat(range(N, (_, i) => at(h.L * U(N - i) * 0.97, -h.w(U(N - i)) * 0.95, d(U(N - i)))));
    trace(dk); ctx.fillStyle = o.deck || '#c29a63'; ctx.fill();
    if (near) for (const y of [-0.6, -0.3, 0, 0.3, 0.6]) pen([at(-h.L, y * h.B, h.H - h.bul), at(h.L * 0.8, y * h.B, h.H - h.bul)], 'rgba(70,40,18,.35)', 0.7);
  }, 1.9);
  beam([...gun, gun[0]], 1.3, tone(o.rim || o.wood, 1.18));
  items.sort((a, b) => a[0] - b[0]).forEach(i => i[1]());
  // por fora: popa chata (se tem) e os costados virados para cá
  if (back && h.w(-1) > 1.5) {
    const q = [h.p(-1, -1, 1), h.p(1, -1, 1), h.p(1, -1, 0), h.p(-1, -1, 0)];
    shape(q, tone(o.wood, light(-1, 0)), () => { trace([lerpP(q[0], q[3], 0.74), lerpP(q[1], q[2], 0.74), q[2], q[3]]); ctx.fillStyle = 'rgba(24,14,22,.42)'; ctx.fill(); if (near) for (const t of [0.35, 0.55]) pen([lerpP(q[0], q[3], t), lerpP(q[1], q[2], t)], 'rgba(36,20,12,.5)', 0.8); if (o.gold) pen([lerpP(q[0], q[3], 0.2), lerpP(q[1], q[2], 0.2)], GOLD, 1.3); }, 1.9);
    beam([q[0], q[1]], 1.5, tone(o.rim || o.wood, 1.22));
  }
  vis.sort((a, b) => a[0] * C - b[0] * C).forEach(([s, rs]) => rs.forEach(r => {
    planks(h, s, r, o); rim(h, s, r, tone(o.rim || o.wood, 1.22));
    sides.near && sides.near(s, r);
  }));
  if (sides.ram && S >= 0.5) sides.ram();
  sides.near2 && vis.forEach(([s]) => { if (s * C > 0.05) sides.near2(s); });
}
const lerpP = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

// Mancha de contorno curvo (passa pelo meio de cada lado do polígono)
function soft(pts, color) {
  const q = pts.filter((_, i) => i % 3 === 0), m = q.length, c = i => lerpP(q[i % m], q[(i + 1) % m], 0.5);
  ctx.beginPath(); ctx.moveTo(...c(m - 1)); q.forEach((p, i) => ctx.quadraticCurveTo(p[0], p[1], ...c(i))); ctx.fillStyle = color; ctx.fill();
}
// Água: sombra, espuma em volta do casco e esteira
function water(h, moving) {
  const ring = g => [1, -1].flatMap(s => range(N, (_, i) => { const u = U(s > 0 ? i : N - i), [x, y] = h.side(s, u, 0); return at(x + g * u, y + s * g * (1 - 0.6 * Math.max(0, u) ** 3), 0); })), m = (g, dx, dy) => ring(g).map(p => [p[0] + dx, p[1] + dy]);
  soft(m(3, 5, 4), 'rgba(8,30,56,.34)');
  if (moving) {
    for (const s of [1, -1]) {   // bigode da proa, que abre para trás
      const pts = range(8, t => at(h.L * lerp(0.84, -1.5, t), s * (1.5 + h.B * (0.55 + t * 1.15) + Math.sin(TAU * (t * 2 + ph)) * 0.7), 0));
      ctx.globalAlpha = 0.5; pen(pts, '#ffffff', 1.7); ctx.globalAlpha = 1;
    }
    for (let i = 0; i < 4; i++) { const t = (i + ph) / 4, p = at(-h.L * (0.95 + t * 0.85), Math.sin(i * 2.4) * h.B * 0.35, 0); ctx.globalAlpha = 0.5 * (1 - t); oval(p[0], p[1], 3 + t * 4, 1.6 + t * 1.8, '#ffffff'); }
    ctx.globalAlpha = 1;
  }
  ctx.globalAlpha = 0.5; soft(m(4.6 + loop(0) * 0.6, 0, 0.8), '#ffffff'); ctx.globalAlpha = 1;
  soft(m(2.2, 0, 0.6), '#2f6a92');
}

// ---------- peças ----------
const post = (x, y, z0, z1, w, c) => beam([at(x, y, z0), at(x, y, z1)], w, c);
// Castelo: bloco de pé sobre a borda, entre u0 e u1, com parapeito; dentro() = quem está em cima
function castle(h, u0, u1, H, o, inside) {
  const n = 6, us = range(n, t => lerp(u0, u1, t)), k = 1.05, top = Math.max(h.z(u0), h.z(u1)) + H, rail = o.rail ?? 3.4, wide = u => Math.max(h.w(u) * k, 1);
  const ring = us.map(u => [h.L * u, wide(u), h.z(u)]).concat([...us].reverse().map(u => [h.L * u, -wide(u), h.z(u)]));
  const m = ring.length, up = z => ring.map(q => at(q[0], q[1], z));
  const walls = ring.map((a, i) => { const b = ring[(i + 1) % m], T0 = at(a[0], a[1], top + rail), T1 = at(b[0], b[1], top + rail), B0 = at(a[0], a[1], a[2] - 0.5), B1 = at(b[0], b[1], b[2] - 0.5); return { a, b, q: [T0, T1, B1, B0], see: faces(T0, T1, B1), k: light(-(b[1] - a[1]), b[0] - a[0]), d: depth((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; });
  shape(up(top + rail), tone(o.wood, 0.6), () => { trace(up(top)); ctx.fillStyle = '#b98f58'; ctx.fill(); }, 1.8);
  inside && inside(top);
  const seen = walls.filter(w => w.see).sort((a, b) => a.d - b.d);
  seen.forEach(w => { trace(w.q); ctx.strokeStyle = OUT; ctx.lineWidth = 1.9; ctx.stroke(); });
  seen.forEach(w => {
    trace(w.q); ctx.fillStyle = tone(o.wood, w.k); ctx.fill(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.7; ctx.stroke();
    const row = t => [lerpP(w.q[0], w.q[3], t), lerpP(w.q[1], w.q[2], t)], f = rail / (rail + H);
    if (o.color) { const [p, q] = row(0.04), [r, s] = row(f * 0.95); trace([p, q, s, r]); ctx.fillStyle = tone(o.color, w.k + 0.06); ctx.fill(); }
    if (near) pen(row(f), 'rgba(36,20,12,.55)', 0.9);
    pen(row(0), tone(o.gold ? GOLD : o.wood, o.gold ? 1 : 1.25), 1.5);
  });
  // janelas iluminadas: na popa e nos lados, uma por parede larga
  if (o.windows) seen.forEach(w => {
    const len = Math.hypot(w.a[0] - w.b[0], w.a[1] - w.b[1]), end = w.a[0] === w.b[0]; if (!end && len < 3) return;
    for (const t of end ? [0.28, 0.72] : [0.5]) {
      const e = end ? 0.09 : 0.2, f0 = (rail + H * 0.28) / (rail + H), f1 = (rail + H * 0.74) / (rail + H), P = (s, v) => lerpP(lerpP(w.q[0], w.q[1], s), lerpP(w.q[3], w.q[2], s), v);
      shape([P(t - e, f0), P(t + e, f0), P(t + e, f1), P(t - e, f1)], '#ffd97a', null, 1);
    }
  });
}
// Marinheiro: hat = 'straw' (pescador) | 'helm' | 'cap'
function sailor(x, y, z, color, { hat = 'helm', k = 1, arm } = {}) {
  const [px, py] = at(x, y, z), w = 2.3 * k, a = arm && arm(z + 5.4 * k), sh = [px, py - 5.6 * k];
  if (a) pen([sh, a], OUT, 1.3 * k + 1.3);   // contorno do braço por baixo do tronco: o ombro nasce do corpo
  shape([[px - w, py], [px - w * 1.05, py - 6 * k], [px - w * 0.6, py - 7.6 * k], [px + w * 0.6, py - 7.6 * k], [px + w * 1.05, py - 6 * k], [px + w, py]], color, () => oval(px + w, py - 3 * k, w * 0.7, 5 * k, 'rgba(20,14,30,.3)'), 1.5);
  if (a) { pen([sh, a], tone(color, 0.82), 1.3 * k); oval(a[0], a[1], 0.95 * k, 0.95 * k, SKIN, 0.7); }
  oval(px, py - 9.3 * k, 1.95 * k, 2.1 * k, SKIN, 1.4);
  if (hat === 'straw') { oval(px, py - 10.2 * k, 3.7 * k, 1.35 * k, '#e3c674', 1.2); oval(px, py - 11.1 * k, 1.9 * k, 1.3 * k, '#d8b765', 0.8); oval(px, py - 10.7 * k, 1.7 * k, 0.45 * k, '#9a6b30'); }
  else { ctx.beginPath(); ctx.ellipse(px, py - 9.7 * k, 2.15 * k, 2.1 * k, 0, PI, TAU); ctx.closePath(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = hat === 'helm' ? STEEL : color; ctx.fill(); oval(px - 0.7 * k, py - 10.8 * k, 0.6 * k, 0.5 * k, 'rgba(255,255,255,.6)'); }
}
// Pano que balança na ponta de um mastro
function streamer(p, w, hh, color) {
  const g = [], b = [], s = S > 0.4 || C >= -0.1 ? -1 : 1, d = C >= 0.1 ? -1 : C <= -0.1 ? 1 : s;   // vai para trás do barco
  for (let i = 0; i <= 6; i++) { const k = i / 6, y = Math.sin(TAU * (ph - k * 0.8)) * 1.6 * k + k * 1.2; g.push([p[0] + d * w * k, p[1] + y]); b.unshift([p[0] + d * w * k, p[1] + y + hh * (1 - k * 0.75)]); }
  shape(g.concat(b), color, () => pen(g.map(q => [q[0], q[1] + 0.8]), 'rgba(255,255,255,.35)', 1), 1.5);
}
// Direção do pano: a verga gira até mostrar a vela de frente (senão, de lado, viraria um risco)
function brace(a) { let g = ((a % PI) + PI) % PI; if (g > PI / 2) g -= PI; return clamp(g, -0.58, 0.58); }
// Vela quadrada: mastro em x, largura W, de z0 a z1; faixas na cor do time
function square(x, z0, z1, deck, W, color, bands) {
  const a = Math.atan2(S, C), g = brace(a + PI / 2), gx = Math.cos(g), gy = Math.sin(g), X = x * C, Y = x * S;
  let fx = -gy, fy = gx; if (fx * C + fy * S < 0) { fx = -fx; fy = -fy; }   // para onde o vento enche
  const Q = (s, t) => { const b = 5 * Math.sin(PI * clamp(t, 0, 1)) * (1 - 0.45 * (2 * s - 1) ** 2) + 1.4 + loop(0.1) * 0.5, w = W * lerp(1, 0.88, Math.sin(PI * t / 1.3)), e = (s - 0.5) * w; return [X + gx * e + fx * b, (Y + gy * e + fy * b) / 2 - lerp(z1, z0, t) + (t > 0.98 ? -Math.sin(PI * s) * 2 : 0)]; };
  const sheet = (t0, t1) => range(10, s => Q(s, t0)).concat(range(6, t => Q(1, lerp(t0, t1, t))), range(10, s => Q(1 - s, t1)), range(6, t => Q(0, lerp(t1, t0, t))));
  const mastFirst = fy > -0.05;   // o pano fica à frente do mastro quando o barco vem para cá
  const spar = () => { beam([[X, Y / 2 - deck], [X, Y / 2 - z1 - 5]], 2.1, '#7a5432'); };
  const cloth = () => {
    shape(sheet(0, 1), CREAM, () => {
      for (const [t0, t1] of bands) { trace(sheet(t0, t1)); ctx.fillStyle = color; ctx.fill(); }
      trace([Q(0.62, 0), ...range(8, t => Q(0.66 + 0.05 * Math.sin(PI * t), t)), Q(1.1, 1), Q(1.1, 0)]); ctx.fillStyle = 'rgba(30,20,48,.2)'; ctx.fill();
      pen(range(8, t => Q(0.14, t)), 'rgba(255,255,255,.4)', 2);
      if (near) for (const s of [0.36, 0.64]) pen(range(8, t => Q(s, t)), 'rgba(70,46,30,.28)', 0.6);
    }, 1.8);
    beam([[X - gx * (W / 2 + 1.5), (Y - gy * (W / 2 + 1.5)) / 2 - z1], [X + gx * (W / 2 + 1.5), (Y + gy * (W / 2 + 1.5)) / 2 - z1]], 1.9, '#8a6236');
  };
  if (mastFirst) { spar(); cloth(); } else { cloth(); spar(); }
  return [X, Y / 2 - z1 - 5];
}
// Vela latina: verga inclinada, baixa na proa e alta na popa
function lateen(x, z0, z1, deck, W, color, stripe = CREAM) {
  const a = Math.atan2(S, C), g0 = brace(a), dir = Math.cos(g0) * C + Math.sin(g0) * S < 0 ? -1 : 1, gx = Math.cos(g0) * dir, gy = Math.sin(g0) * dir, X = x * C, Y = x * S;
  const q = (e, z, b = 0) => [X + gx * e, (Y + gy * e) / 2 - z + b], fore = q(W * 0.62, z0 + 1), peak = q(-W * 0.34, z1 + 4), clew = q(-W * 0.62, z0);
  beam([[X, Y / 2 - deck], [X, Y / 2 - z1 + 3]], 2.1, '#7a5432');
  const bul = 3 + loop(0.2) * 0.6, d = gx > 0 ? -1 : 1, side = t => { const p = lerpP(peak, clew, t); return [p[0] + d * bul * Math.sin(PI * t), p[1]]; }, foot = t => { const p = lerpP(clew, fore, t); return [p[0], p[1] + 2 * Math.sin(PI * t)]; };
  shape([fore, peak, ...range(8, side), ...range(8, foot)], color, () => {
    trace([peak, ...range(8, side), lerpP(clew, fore, 0.42)]); ctx.fillStyle = 'rgba(24,14,40,.22)'; ctx.fill();
    pen([lerpP(clew, fore, 0.3), lerpP(peak, fore, 0.16)], stripe, 2.6);
    pen([lerpP(fore, peak, 0.06), lerpP(fore, peak, 0.94)].map(p => [p[0], p[1] + 2.4]), 'rgba(255,255,255,.3)', 1.6);
  }, 1.8);
  beam([lerpP(fore, peak, -0.06), lerpP(fore, peak, 1.06)], 1.8, '#8a6236');
  return [X, Y / 2 - z1 + 3];
}
const rope = (a, b) => near && pen([a, b], 'rgba(58,38,24,.75)', 0.7);
// Remos de um lado: rema = para a frente e para trás, saindo da água na volta
function oars(h, s, n, u0, u1, moving, reach) {
  const k = moving ? 1 : 0.15, a = TAU * ph, sw = Math.sin(a) * 3.4 * k, up = moving ? Math.max(0, Math.cos(a)) * 2.6 : 0;
  for (let i = 0; i < n; i++) {
    const u = lerp(u0, u1, i / (n - 1)), [x, y, z] = h.side(s, u, 0.5), p = at(x, y, z), q = at(x - 2 + sw, y + s * reach, up - 0.6);
    beam([p, q], 0.85, '#c9a46e'); beam([lerpP(p, q, 0.8), q], 1.6, '#dcbb84');
    if (moving && up < 0.4) { ctx.globalAlpha = 0.6; oval(q[0], q[1] + 0.5, 2.2, 0.9, '#ffffff'); ctx.globalAlpha = 1; }
  }
}
// Escudos pendurados na borda, colados à curva do casco
function shields(h, s, [i0, i1], n, u0, u1, color) {
  for (let i = 0; i < n; i++) {
    const u = lerp(u0, u1, i / (n - 1)), v = (u + 1) / 2 * N; if (v < i0 + 0.4 || v > i1 - 0.4) continue;
    const a = h.side(s, u - 0.03, 0.86), b = h.side(s, u + 0.03, 0.86), l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 + s * 0.8, cz = (a[2] + b[2]) / 2;
    const disc = r => range(16, t => at(cx + tx * r * Math.cos(t * TAU), cy + ty * r * Math.cos(t * TAU), cz + r * Math.sin(t * TAU))), odd = i % 2;
    shape(disc(2.6), odd ? CREAM : color, null, 1.5);
    if (near) { trace(disc(1.85)); ctx.strokeStyle = odd ? color : CREAM; ctx.lineWidth = 0.7; ctx.stroke(); }
    shape(disc(0.8), STEEL, null, 0.7);
  }
}
// Balista no castelo de proa
function ballista(x, z, iron, shot) {
  post(x, 0, z, z + 5, 2, '#6b4a2b');
  const r = shot ? -1.5 : 0, y = z + 5.6, arcs = range(8, t => { const v = t * 2 - 1; return at(x + 5 + r - 4.5 * v * v, v * 7.5, y + 0.8); });
  beam([at(x - 6 + r, 0, y), at(x + 8 + r, 0, y)], 2.3, '#8a5c34');
  beam(arcs, 1.7, iron ? STEEL : '#5a3b22');
  const nut = at(x + (shot ? 5 : -3) + r, 0, y + 0.8); pen([arcs[0], nut, arcs[8]], '#efe6cc', 0.7);
  if (!shot) { beam([nut, at(x + 11, 0, y + 1)], 0.9, '#d9c08a'); oval(...at(x + 11.6, 0, y + 1), 1.1, 0.9, STEEL, 0.6); }
}

// ---------- Barco de pesca ----------
// Era II canoa de tronco a remo; III e IV bote de tábuas com vela; V bote de convés, dourado e lanterna.
// Pesquisas: redes (rede a bordo), casco (mais largo), velas (maior, com vela de proa), arrasto (guincho e rede atrás)
const mx4 = k => 6 * k + 6;
function fishBoat(f, color) {
  const { era, nets, wide, sails, trawl, fish, fishing, moving } = f, big = era >= 3, top = era >= 5, four = era === 4;
  const h = hullOf(big ? { L: wide ? 20 : 17.5, B: wide ? 9 : 7.2, H: 6.6, bow: 5, stern: 2.4, tail: 0.62, bul: 3.4 } : { L: 15.5, B: wide ? 6.4 : 5.2, H: 4.8, bow: 3.2, stern: 2.6, tail: 0.12, bul: 2.8 });
  const wood = top ? '#6f4a2e' : big ? '#a87443' : '#9a7146', d = h.H - h.bul, k = h.L / 17.5, items = [], put = (x, y, fn) => items.push([depth(x, y), fn]);
  if (trawl && !fishing) netBehind(h);
  water(h, moving);
  if (fishing) netAside(h);
  ctx.translate(0, loop(0) * 0.6);
  // pescador na popa: rema na canoa, segura o leme no bote; pescando, puxa a rede
  const fx = big ? (trawl || top ? -9.6 : -11.5) * k : -7, row = Math.sin(TAU * ph) * (moving ? 3 : 0.5), s = C >= 0 ? 1 : -1;
  put(fx, 0, () => {
    const hand = fishing ? () => at(fx + 2, s * (h.B - 0.5), d + 6 + loop(0) * 1.2) : big ? () => at(fx - 3.4, 0, d + 5.4) : () => at(fx + 4 + row * 0.5, s * 2.4, d + 6.6);
    sailor(fx, 0, d, color, { hat: 'straw', k: 1.12, arm: hand });
  });
  if (!big) {
    items.push([99, () => { if (!fishing) { const m = at(fx + 4 + row * 0.5, s * 2.4, d + 6.6), b = at(fx + 7 + row, s * (h.B + 6), -0.8), a = lerpP(m, b, -0.13); late.push(() => { beam([a, b], 1.3, '#c9a46e'); beam([lerpP(a, b, 0.76), b], 2.6, '#dcbb84'); oval(m[0], m[1], 1.05, 1.05, SKIN, 0.7); }); } }]);
    put(3.5, 0, () => beam([at(3.5, -h.B * 0.85, h.H - 0.8), at(3.5, h.B * 0.85, h.H - 0.8)], 2, '#b98a55'));   // banco
  } else {
    const mx = 6 * k, z1 = sails ? 38 : 31;   // mastro para a proa: o pescador fica à vista
    put(mx, 0, () => {
      const T = at(mx, 0, z1 - 3), a = at(h.L + 4.5, 0, h.z(1) + 1.5), b = [T[0], T[1] + 3], c = at(mx + 3.5, C >= 0 ? 2 : -2, d + 9.5);
      const jib = () => {   // Velas de pano: gurupés e vela de proa, clara para não se confundir com a grande
        beam([at(h.L * 0.8, 0, h.z(0.8) - 1), at(h.L + 5, 0, h.z(1) + 1.5)], 1.6, '#8a6236');
        shape([a, b, c], CREAM, () => pen([lerpP(a, c, 0.5), lerpP(a, b, 0.6)], color, 2.4), 1.6);
      };
      if (sails && S < 0) jib();   // de costas, a de proa fica atrás da grande
      const head = lateen(mx, d + 9.5, z1, d, sails ? 24 : 19.5, color);
      rope(head, at(h.L * 0.94, 0, h.z(0.94)));
      if (sails && S >= 0) jib();
      streamer([head[0], head[1] - 1], 8, 3.6, color);
    });
    if (top) put(-h.L * 0.93, -h.B * 0.5, () => { const y = -h.B * 0.5; post(-h.L * 0.93, y, h.z(-0.93), h.z(-0.93) + 4, 1.2, '#7a5432'); const p = at(-h.L * 0.93, y, h.z(-0.93) + 5.6); oval(p[0], p[1], 4.2, 4, 'rgba(255,214,110,.28)'); oval(p[0], p[1], 1.9, 2.3, '#ffdf8a', 1.3); });
  }
  if (four) {
    put(h.L * 0.2, -h.B * 0.7, () => {   // varal de peixes secando
      const y = -h.B * 0.6, x0 = -1 * k, x1 = 4 * k; for (const x of [x0, x1]) post(x, y, d, d + 11, 1.1, '#7a5432'); beam([at(x0, y, d + 11), at(x1, y, d + 11)], 1.1, '#8a6236');
      for (let i = 0; i < 3; i++) { const q = at(lerp(x0 + 1, x1 - 1, i / 2), y, d + 8); oval(q[0], q[1], 1.3, 2.8, '#b9c6cf', 0.9); }
    });
    put(-h.L * 0.9, h.B * 0.5, () => { const y = h.B * 0.55, x = -h.L * 0.86; post(x, y, d, d + 17, 1.2, '#7a5432'); const p = at(x, y, d + 18); shape([p, [p[0] - 9, p[1] + 2.6 + loop(0.4)], [p[0], p[1] + 6]], color, null, 1.1); });
  }
  if (nets && !fishing) put(big ? 1 * k : 0, 0.1, () => netHeap(big ? 0.6 * k : 0.6, 0, d, big ? 0.9 : 0.66));
  put(big ? -4.6 * k : 7.5, 0.1, () => basket(big ? -4.6 * k : 7.5, 0, d, big ? 1 : 0.9, fish));
  if (trawl) put(-h.L * 0.78, 0.2, () => {   // guincho na popa
    const x = -h.L * 0.9, z = h.z(-0.9) - 1.5; for (const y of [-4, 4]) post(x, y, z - 1, z + 2.6, 1.3, '#6b4a2b');
    beam([at(x, -4, z + 1.6), at(x, 4, z + 1.6)], 2, '#a97c4c'); pen([at(x, -2, z + 1.6), at(x, 2, z + 1.6)], NET, 2.4);
  });
  late = [];
  vessel(h, { wood, rim: top ? '#8a5c38' : wood, gold: top, color, rows: big ? [0.26, 0.46, 0.66] : [0.3] }, items);
  if (big) { const p = at(-h.L, 0, h.z(-1) - 2.5), q = at(-h.L - 1.5, 0, -0.5); if (S < 0.5) beam([p, q], 1.9, '#7a5432'); }   // leme
  late.forEach(fn => fn());
}
let late = [];   // remo da canoa: por cima do costado
function mesh(pts) { shape(pts, NET, () => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), H = y1 - y0; for (let x = x0 - H; x < x1 + H; x += 2.6) { pen([[x, y0], [x + H, y1]], 'rgba(104,82,44,.6)', 0.5); pen([[x + H, y0], [x, y1]], 'rgba(104,82,44,.6)', 0.5); } }, 1.4); }
function netHeap(x, y, z, k) {
  const [a, b] = at(x, y, z); mesh([[-5, 0], [-5.2, -3], [-2.6, -5.4], [0.6, -4.8], [3.4, -5.2], [5.2, -2.4], [4.6, 0.4], [0, 1.4]].map(q => [a + q[0] * k, b + q[1] * k]));
  for (const [p, q] of [[-3.8, -1.2], [0, 0.1], [3.4, -1]]) oval(a + p * k, b + q * k, 1.1 * k, 1 * k, '#d9623a', 0.8);
}
function basket(x, y, z, k, fish) {
  const [a, b] = at(x, y, z), w = 4 * k;
  if (fish) for (let i = 0; i < Math.min(3, fish); i++) {   // peixes deitados por cima do cesto
    ctx.save(); ctx.translate(a + [0.6, -0.8, 0.3][i] * k, b - (4.8 + i * 1.9) * k); ctx.rotate([0.12, -0.16, 0.08][i]); ctx.scale(i % 2 ? -k : k, k);
    shape([[-5, -1.9], [-3.4, -0.2], [-5, 1.7], [-2.6, 0.9], [0.4, 1.7], [3.2, 1.1], [4.8, 0], [3.2, -1.2], [0.4, -1.7], [-2.6, -0.7]], ['#b9dbe6', '#e4f3f7', '#a5cddc'][i], () => pen([[-4, 1.4], [4, 1.4]], '#6f9db0', 1.1), 1.2); oval(3.2, -0.3, 0.45, 0.45, OUT);
    ctx.restore();
  }
  shape([[a - w, b - 4.6 * k], [a - w * 0.78, b], [a, b + 1 * k], [a + w * 0.78, b], [a + w, b - 4.6 * k], [a, b - 3.5 * k]], '#b98a4c', () => { oval(a + w * 0.9, b - 2 * k, w * 0.6, 4 * k, 'rgba(50,26,14,.35)'); if (near) pen([[a - w, b - 2.2 * k], [a, b - 1.2 * k], [a + w, b - 2.2 * k]], 'rgba(60,34,16,.6)', 0.7); }, 1.4);
}
// Rede na água: boias em arco. Pescando, ao lado; no arrasto, puxada pela popa
function floats(pts) { pts.forEach(p => { ctx.globalAlpha = 0.5; oval(p[0], p[1] + 0.9, 2.2, 0.9, '#fff'); ctx.globalAlpha = 1; oval(p[0], p[1], 1.35, 1.1, '#d9623a', 1); }); }
function netAside(h) {
  const s = C >= 0 ? 1 : -1, pts = range(8, t => at(lerp(h.L * 0.6, -h.L * 0.75, t), s * (h.B * 0.8 + Math.sin(PI * t) * (13 + loop(t) * 0.6)), 0));
  ctx.globalAlpha = 0.45; shape(pts, NET, null, 0); ctx.globalAlpha = 1; pen(pts, '#e8dcb4', 1); floats(pts.slice(1, -1));
}
function netBehind(h) {
  const a = at(-h.L, -3, 1), b = at(-h.L, 3, 1), pts = range(6, t => { const g = lerp(-PI / 2, PI / 2, t); return at(-h.L - 9 - 6 * Math.cos(g), 6.5 * Math.sin(g), 0); });
  ctx.globalAlpha = 0.5; shape(pts, NET, null, 0); ctx.globalAlpha = 1;
  pen([a, pts[0]], '#e8dcb4', 0.9); pen([b, pts[6]], '#e8dcb4', 0.9); pen(pts, '#e8dcb4', 1); floats(pts);
}

// ---------- Barco de pesca grego (aprovado em 01/01/2027): por ora só o casco a remo guardado no Porto ----------
// poste curvo da popa (volta para dentro) e roda de proa com o talha-mar
function grPost(h, s) {   // s = -1 popa, +1 proa
  const x = s * h.L, z = h.z(s) - 1.5, pts = s < 0 ? [[x, z - 2], [x - 2.4, z + 3.5], [x - 2.6, z + 8], [x - .4, z + 11], [x + 2.4, z + 10.4], [x + 3, z + 8.4]] : [[x - .4, z - 2], [x + 1.8, z + 3], [x + 1.8, z + 6.5], [x + .6, z + 8.5]];
  // curva lisa pelos pontos (Catmull-Rom)
  const P4 = [pts[0], ...pts, pts[pts.length - 1]], liso = [];
  for (let i = 1; i < P4.length - 2; i++) for (let j = 0; j < 6; j++) { const t = j / 6, c = n => .5 * (2 * P4[i][n] + (P4[i + 1][n] - P4[i - 1][n]) * t + (2 * P4[i - 1][n] - 5 * P4[i][n] + 4 * P4[i + 1][n] - P4[i + 2][n]) * t * t + (3 * P4[i][n] - P4[i - 1][n] - 3 * P4[i + 1][n] + P4[i + 2][n]) * t * t * t); liso.push([c(0), c(1)]); }
  liso.push(pts[pts.length - 1]);
  const p = liso.map(([a, b]) => at(a, 0, b));
  beam(p, 2.2, '#8a5c34');
}
// olho pintado na proa, deitado no costado
function grEye(h, s, [i0, i1]) {
  const u = .7; if ((u + 1) / 2 * N < i0 + .3 || (u + 1) / 2 * N > i1 - .3) return;
  const q = (du, t) => h.p(s, u + du, t), white = [q(-.14, .66), q(-.07, .93), q(.04, .92), q(.13, .66), q(.04, .4), q(-.07, .42)];
  shape(white, '#f6efdc', null, 1.1); const c = q(.02, .66); oval(c[0], c[1], 1.05 * KK ** .7, 1.15 * KK ** .7, '#231712'); pen([q(-.17, .92), q(-.04, 1.1), q(.1, .96)], '#231712', .9);
}
function grOar(h, s) {   // remo de governo, um de cada lado da popa
  const a = at(-h.L * .66, s * (h.w(-.66) + .6), h.H + 4), b = at(-h.L * .98, s * (h.w(-.98) + 4), -1);
  beam([a, b], 1.4, '#c9a46e'); beam([lerpP(a, b, .68), b], 3.4, '#b98a55');
}
// o barco da Era II guardado no galpão (ou encalhado): sem pescador, sem remos na água e sem espuma
// (sx, sy) no espaço da construção; k = escala; proa para a água (+y do mundo = direção 6 de 16)
export function barcoGrego(sx, sy, k = 2, tomba = 0) {
  const g = { L: 14, B: 5.2, H: 5, wood: '#9a7146' }, h = hullOf({ L: g.L, B: g.B, H: g.H, bow: 4.2, stern: 4.6, tail: .14, bul: 3 }), d = h.H - h.bul, items = [], put = (x, y, fn) => items.push([depth(x, y), fn]);
  near = true; ph = 0; aim(6 / DIRS * TAU);
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(tomba); KK = k;   // aumenta o modelo, não o traço
  grPost(h, -1);
  put(1, 0, () => beam([at(1, -h.B * .85, h.H - .8), at(1, h.B * .85, h.H - .8)], 2, '#b98a55'));
  put(-g.L * .4, 0, () => beam([at(-g.L * .4, -h.B * .8, h.H - .8), at(-g.L * .4, h.B * .8, h.H - .8)], 2, '#b98a55'));
  put(g.L * .5, .1, () => netHeap(g.L * .48, 0, d, 1));
  vessel(h, { wood: g.wood, rim: g.wood, color: '#000', rows: [.26, .46], band: null }, items, { far: s => grOar(h, s), near: (s, r) => grEye(h, s, r), near2: s => grOar(h, s) });
  grPost(h, 1);
  KK = 1; ctx.restore();
}

// ---------- Galé ----------
//   0 Galé: casco baixo e aberto, uma vela quadrada, arqueiros na proa
//   1 Galé de guerra: castelo de popa e de proa, balista, vela de três faixas
//   2 Galeaça: casco alto com friso dourado, castelo com janelas e lanterna, duas velas latinas, balista de aço
const GALLEYS = [
  { hull: { L: 25, B: 8, H: 7.4, bow: 5, stern: 6, tail: 0.4, bul: 3.6 }, wood: '#ab7643', oars: 6 },
  { hull: { L: 29, B: 9.4, H: 9.4, bow: 3, stern: 3, tail: 0.6, bul: 3.8 }, wood: '#8c5d36', oars: 7 },
  { hull: { L: 33, B: 11, H: 12, bow: 3, stern: 3, tail: 0.66, bul: 4 }, wood: '#704a2d', oars: 8 },
];
function galley(f, color) {
  const { tier, moving, shot, aiming, era } = f, two = era === 2, four = era >= 4, five = era >= 5, g = GALLEYS[tier], h = hullOf(g.hull), { L } = h, d = h.H - h.bul, items = [], put = (x, y, fn) => items.push([depth(x, y), fn]), o = { wood: two ? '#a8824f' : g.wood, rim: five ? GOLD : undefined, gold: tier === 2 || five, color, rows: tier === 2 ? [0.26, 0.42, 0.56] : [0.26, 0.5] };
  water(h, moving);
  ctx.translate(0, loop(0) * 0.6);
  // remadores: cabeças ao longo das duas bordas, que vão e vêm com o remo
  const u0 = tier ? -0.42 : -0.56, u1 = tier ? 0.4 : 0.5, sway = moving ? Math.sin(TAU * ph) * 1.3 : 0;
  for (const s of [1, -1]) for (let i = 0; i < g.oars - 1; i++) { const u = lerp(u0, u1, (i + 0.4) / (g.oars - 1)), x = L * u - 1 + sway, y = s * (h.w(u) - 3.4); put(x, y, () => { const p = at(x, y, h.H + 0.4); oval(p[0], p[1] + 1.6, 2, 2, tone(color, 0.8), 1.1); oval(p[0], p[1] - 1.2, 1.75, 1.8, SKIN, 1.1); ctx.beginPath(); ctx.ellipse(p[0], p[1] - 1.7, 1.75, 1.5, 0, PI, TAU); ctx.fillStyle = i % 2 ? '#8a5c38' : '#5a3a22'; ctx.fill(); }); }
  let head;
  if (tier === 0) {
    put(-1, 0, () => { head = square(-1, d + 11, 37, d, 23, color, [[0.3, 0.7]]); rope(head, at(L * 0.95, 0, h.z(0.95))); rope(head, at(-L * 0.9, 0, h.z(-0.9))); if (!two) streamer([head[0], head[1]], 10, 4.4, color); if (four) crowNest(head, color, five); });
    put(-L * 0.6, 0, () => sailor(-L * 0.6, 0, h.z(-0.6) - 3, color, {}));
    for (const y of [2.6, -2.6]) put(L * 0.62, y, () => archer(L * 0.64 - (y > 0 ? 0 : 6), y, h.z(0.6) - 3, color, shot, aiming));
    put(-L, 0, () => curl(-L * 1.0, h.z(-1) - 1, 0.8));
  } else {
    const st = [-1, -0.62], S2 = tier === 2;
    if (!S2) put(-1.5, 0, () => { head = square(-1.5, d + 12, 42, d, 27, color, [[0.05, 0.24], [0.42, 0.6], [0.78, 0.96]]); rope(head, at(L * 0.6, 0, h.z(0.6) + 5)); rope(head, at(-L * 0.7, 0, h.z(-0.7) + 6)); if (!two) streamer([head[0], head[1]], 11, 4.8, color); if (four) crowNest(head, color, five); });
    else { put(8, 0, () => { const q = lateen(8.5, d + 12, 40, d, 25, color); streamer([q[0], q[1] - 3], 9, 4, color); }); put(-9, 0, () => { const q = lateen(-9, d + 13, 48, d, 30, color); streamer([q[0], q[1] - 3], 11, 4.8, color); if (four) crowNest(q, color, five); }); }
    put(L * -0.86, 0, () => castle(h, st[0], st[1], S2 ? 9 : 5.5, { wood: tone(g.wood, 1.04), color: S2 ? null : color, gold: S2, windows: S2 }, z => {
      sailor(-L * 0.76, 0, z, color, {});
      const pole = at(-L * 0.95, 0, z), t = [pole[0], pole[1] - 15]; beam([pole, t], 1.3, '#7a5432'); streamer(t, 12, 6, color);
      if (S2) { const q = at(-L * 0.95, 5, z + 6); post(-L * 0.95, 5, z, z + 5, 1, '#7a5432'); oval(q[0], q[1], 4, 4, 'rgba(255,214,110,.3)'); oval(q[0], q[1], 1.9, 2.2, '#ffdf8a', 1.2); }
    }));
    put(L * 0.72, 0, () => castle(h, 0.5, 0.88, S2 ? 5 : 4, { wood: tone(g.wood, 1.04), color: S2 ? null : color, gold: S2, rail: 2.6 }, z => { const man = () => sailor(L * 0.53, 0, z, color, {}), gun = () => ballista(L * 0.72, z, S2, shot); if (S >= 0) { man(); gun(); } else { gun(); man(); } }));
  }
  eraGear(h, put, color, era, { mizzen: tier < 2 });
  const reach = 8 + tier;
  vessel(h, o, items, {
    far: s => oars(h, s, g.oars, u0, u1, moving, reach),
    near: (s, r) => { if (!two) shields(h, s, r, tier === 1 ? 4 : 5, u0 + 0.04, u1 - 0.04, color); if (Math.abs(C) <= 0.05) oars(h, s, g.oars, u0, u1, moving, reach); },
    near2: s => oars(h, s, g.oars, u0, u1, moving, reach),
    ram: two ? null : () => { const a = L * 0.84, b = L + 5 + tier; shape([at(a, -2.8, 3.4), at(a, 0, 5.6), at(b, 0, 2.6), at(b, 0, 0.4), at(a, 2.8, 0.2), at(a, -2.8, 0.2)], tier ? '#a9b0b8' : '#b98f4a', () => pen([at(a, 0, 3.6), at(b, 0, 2)], 'rgba(255,255,255,.5)', 1.1), 1.7); },
  });
}
// Arqueiro da proa. Arco armado: no tiro a flecha já saiu
function archer(x, y, z, color, shot, aiming) {
  if (!aiming) { sailor(x, y, z, color, { arm: () => at(x + 3.6, y, z + 4.6) }); beam(range(8, t => { const v = t * 2 - 1; return at(x + 3.6 - 2.2 * v * v, y, z + 5 + v * 4.6); }), 1, '#6b4326'); oval(...at(x + 3.6, y, z + 4.6), 0.95, 0.95, SKIN, 0.7); return; }   // de guarda: arco na mão
  sailor(x, y, z, color, { arm: Z => at(x + 5.4, y, Z + 1.2) });
  const g = z + 6.6, arc = range(8, t => { const v = t * 2 - 1; return at(x + 5.4 - 2.6 * v * v, y, g + v * 5); });
  beam(arc, 1.1, '#6b4326'); oval(...at(x + 5.4, y, g), 0.95, 0.95, SKIN, 0.7); const n = at(x + (shot ? 2.8 : 0), y, g); pen([arc[0], n, arc[8]], '#f3ead2', 0.6); if (!shot) beam([n, at(x + 7.5, y, g)], 0.7, '#d9c08a');
}
// Popa que se enrola para dentro
function curl(x, z, k) { beam(range(12, t => { const a = lerp(-0.4, 4.2, t), r = lerp(7, 2.4, t) * k; return at(x + 4.5 - Math.cos(a) * r, 0, z + 5 + Math.sin(a) * r * 1.05); }), 2.2 * k, '#c08a4c'); }

// ---------- navio de cerco ----------
//   0 Catapulta naval: casco largo, vela quadrada atrás e a catapulta no convés da proa
//   1 Navio-canhão: casco alto com friso dourado, castelo com janelas, vela latina e a bombarda na proa
const SIEGES = [
  { hull: { L: 30, B: 11, H: 9, bow: 3.4, stern: 3, tail: 0.66, bul: 3.4 }, wood: '#8f6038', oars: 5 },
  { hull: { L: 34, B: 12, H: 11, bow: 2.6, stern: 3, tail: 0.68, bul: 3.6 }, wood: '#6c4a30', oars: 6 },
];
// Bloco reto: só as faces viradas para quem olha
function block(x0, x1, y0, y1, z0, z1, c) {
  const P = (x, y, z) => at(x, y, z), ye = C >= 0 ? y1 : y0, xe = S >= 0 ? x1 : x0;
  if (Math.abs(S) > 0.02) shape([P(xe, y0, z1), P(xe, y1, z1), P(xe, y1, z0), P(xe, y0, z0)], tone(c, light(S >= 0 ? 1 : -1, 0) * 0.9), null, 1.4);
  if (Math.abs(C) > 0.02) shape([P(x0, ye, z1), P(x1, ye, z1), P(x1, ye, z0), P(x0, ye, z0)], tone(c, light(0, C >= 0 ? 1 : -1) * 0.9), null, 1.4);
  shape([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], tone(c, 1.18), null, 1.4);
}
// Contorno convexo de um punhado de pontos da tela
function hullPts(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = q => { const h = []; for (const v of q) { while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], v) <= 0) h.pop(); h.push(v); } h.pop(); return h; };
  return half(p).concat(half([...p].reverse()));
}
// Cano deitado ao longo do barco: parts = [x, raio] da culatra à boca; z(x) = altura do eixo
function barrel(parts, z, c, bands) {
  const ring = (x, r, n = 20) => range(n, t => at(x, r * Math.cos(t * TAU), z(x) + r * Math.sin(t * TAU)));
  const order = parts.slice(1).map((p, i) => [parts[i], p]); if (S < 0) order.reverse();
  for (const [a, b] of order) shape(hullPts([...ring(...a), ...ring(...b)]), c, null, 1.6);
  const seen = (x, r) => {   // só a metade que se vê
    const g0 = Math.atan2(0.5, C); return range(12, t => { const g = g0 + lerp(-PI / 2, PI / 2, t); return at(x, r * Math.cos(g), z(x) + r * Math.sin(g)); }); };
  const g = lerp(PI / 2, Math.atan2(0.5, C), 0.45); pen(parts.map(([x, r]) => at(x, r * 0.8 * Math.cos(g), z(x) + r * 0.8 * Math.sin(g))), 'rgba(255,255,255,.34)', 1.5);
  for (const [x, r] of bands) { pen(seen(x, r + 0.3), OUT, 2.6); pen(seen(x, r + 0.3), GOLD, 1.5); }
  const [mx, mr] = parts[parts.length - 1], [bx, br] = parts[0];
  if (S > 0.05) { shape(ring(mx, mr), tone(c, 1.3), null, 1.4); shape(ring(mx, mr * 0.6), '#15161a', null, 0); }
  else if (S < -0.05) { shape(ring(bx, br), tone(c, 1.12), null, 1.4); const k = at(bx - 1.6, 0, z(bx)); oval(k[0], k[1], 1.5, 1.5, tone(c, 1.3), 1.1); }
}
// Catapulta: stage 0 armada com a pedra, 1 recarregando, 2 acabou de atirar
function catapult(x, z, stage) {
  const top = z + 15, Y = 5.4, w = '#8a5c34', arm = [3.6, 3.2, 1.15][stage], long = 15.5, s = C >= 0 ? 1 : -1;
  const leg = y => { beam([at(x - 7.5, y, z + 1.6), at(x, y, top)], 1.9, tone(w, 0.86)); beam([at(x + 7.5, y, z + 1.6), at(x, y, top)], 1.9, w); beam([at(x - 4.2, y, z + 8), at(x + 4.2, y, z + 8)], 1.3, tone(w, 0.92)); oval(...at(x, y, top), 1.5, 1.5, STEEL, 1); };
  for (const y of [-Y * s, Y * s]) beam([at(x - 9.5, y, z + 1), at(x + 9.5, y, z + 1)], 2.2, tone(w, 0.8));
  for (const e of [-8.5, 8.5]) beam([at(x + e, -Y, z + 1), at(x + e, Y, z + 1)], 2, tone(w, 0.9));
  leg(-Y * s);
  const P = r => at(x + Math.cos(arm) * r, 0, top - 0.6 + Math.sin(arm) * r * 0.86), cup = P(long), tail = P(-5);
  const bar = () => { beam([P(-5), cup], 2.3, '#5f3e24'); beam([at(x, -Y, top), at(x, Y, top)], 1.7, '#6b4a2b'); };
  const weight = () => { const [a, b] = tail; shape([[a - 3.6, b - 1], [a + 3.6, b - 1], [a + 3, b + 6], [a - 3, b + 6]], '#565b63', () => { oval(a + 3, b + 3, 2, 6, 'rgba(20,14,30,.3)'); if (near) pen([[a - 3, b + 1.4], [a + 3, b + 1.4]], '#9aa1aa', 0.9); }, 1.5); };
  const bowl = () => { if (stage === 0) { oval(cup[0], cup[1] - 2.4, 3.1, 2.9, '#a7a39b', 1.4); oval(cup[0] - 0.9, cup[1] - 3.4, 1, 0.8, 'rgba(255,255,255,.5)'); } oval(cup[0], cup[1], 3.7, 2.1, '#7a5230', 1.4); };
  if (S >= 0) { bowl(); bar(); weight(); } else { weight(); bar(); bowl(); }
  leg(Y * s);
}
function siegeShip(f, color) {
  const { tier, moving, stage, era } = f, five = era >= 5, g = SIEGES[tier], h = hullOf(g.hull), { L } = h, d = h.H - h.bul, items = [], put = (x, y, fn) => items.push([depth(x, y), fn]);
  water(h, moving);
  ctx.translate(0, loop(0) * 0.6);
  const man = (x, y, o) => put(x, y, () => sailor(x, y, d, color, o));
  if (!tier) {
    put(-10, 0, () => { const q = square(-10, d + 14, 40, d, 23, color, [[0.05, 0.27], [0.5, 0.72]]); rope(q, at(-L * 0.9, 0, h.z(-0.9) + 6)); streamer([q[0], q[1]], 10, 4.4, color); if (five) crowNest(q, color, true); });
    put(9, 0, () => catapult(9, d, stage));
    man(22, 0, {});
  } else {
    put(-9, 0, () => { const q = lateen(-9, d + 14, 45, d, 27, color); streamer([q[0], q[1] - 3], 10, 4.4, color); if (five) crowNest(q, color, true); });
    put(14, 0, () => {
      const r = stage === 2 ? -3 : 0;
      for (const y of [-6.6, 6.6]) if (y * C < 0) block(3, 21, y - 1, y + 1, d, d + 2, '#7a5432');
      block(4 + r, 20 + r, -3.4, 3.4, d + 1, d + 5.4, '#8a5c34');
      barrel([[1 + r, 3.6], [4 + r, 4.4], [15 + r, 3.7], [27 + r, 3], [30 + r, 3.7]], x => d + 8.6 + (x - r - 4) * 0.13, '#4a4e57', [[6 + r, 4.3], [16 + r, 3.65]]);
      if (stage === 2) { const m = at(34 + r, 0, d + 12.6); ctx.globalAlpha = 0.85; for (const [a, b, q] of [[-3, -3, 4.4], [3.6, -4.4, 3.8], [4, 2, 3.4], [-3.6, 2, 3]]) oval(m[0] + a, m[1] + b, q, q * 0.8, '#e6e2da'); ctx.globalAlpha = 1; shape(range(16, (t, i) => [m[0] + Math.cos(t * TAU) * (i % 2 ? 2.6 : 6), m[1] + Math.sin(t * TAU) * (i % 2 ? 2.2 : 5)]), '#ffcf5a', null, 0.9); oval(m[0], m[1], 2, 1.7, '#fff6d8'); }
    });
    man(-4, 0, {});
  }
  put(L * -0.86, 0, () => castle(h, -1, -0.62, tier ? 8 : 4.6, { wood: tone(g.wood, 1.05), color: tier ? null : color, gold: !!tier, windows: !!tier }, z => {
    sailor(-L * 0.76, 0, z, color, {});
    const p = at(-L * 0.95, 0, z), t = [p[0], p[1] - 15]; beam([p, t], 1.3, '#7a5432'); streamer(t, 11, 5.4, color);
  }));
  if (five) eraGear(h, put, color, era, { mizzen: tier === 0 });
  const row = s => oars(h, s, g.oars, -0.5, 0.42, moving, 9);
  vessel(h, { wood: g.wood, rim: five ? GOLD : undefined, gold: !!tier || five, color, band: tier ? [0.6, 0.72] : [0.62, 0.84], rows: [0.26, 0.45] }, items, { far: row, near: (s, r) => { if (five) shields(h, s, r, 5, -0.46, 0.38, color); if (Math.abs(C) <= 0.05) row(1), row(-1); }, near2: row });
}

// ---------- Transporte ----------
//   0 barca aberta, uma vela   1 castelo de popa e duas velas   2 Nau: dois castelos, dourado e três mastros
// Bojudo e sem escudos: quem enche o porão é a tropa (`load` = quantos aparecem; vazio mostra o convés)
const CARGOS = [
  { hull: { L: 27, B: 11.5, H: 8.6, bow: 4.6, stern: 4.4, tail: 0.5, bul: 5 }, wood: '#a87443', oars: 4 },
  { hull: { L: 32, B: 13.5, H: 10.6, bow: 4, stern: 3, tail: 0.66, bul: 6 }, wood: '#8c5d36', oars: 5 },
  { hull: { L: 39, B: 15.5, H: 13.4, bow: 3, stern: 3, tail: 0.68, bul: 7 }, wood: '#704a2d', oars: 6 },
];
const HOLD = [[-11, 14, 10], [-15, 18, 14], [-18, 18, 18]].map(([x0, x1, n]) => {   // lugares de pé: duas filas, do meio para as pontas
  const m = n / 2, out = [1, -1].flatMap(s => range(m - 1, (t, i) => [lerp(x0, x1, t) + (i % 2 ? 0.8 : -0.8), s * (4.4 + (i % 2) * 0.8)]));
  return out.sort((a, b) => Math.abs(a[0]) - Math.abs(b[0]));
});
function cargoShip(f, color) {
  const { tier, moving, load, era } = f, four = era >= 4, five = era >= 5, g = CARGOS[tier], h = hullOf(g.hull), { L } = h, d = h.H - h.bul, k = [1, 1.12, 1.28][tier], items = [], put = (x, y, fn) => items.push([depth(x, y), fn]);
  water(h, moving);
  ctx.translate(0, loop(0) * 0.6);
  HOLD[tier].slice(0, load).forEach(([x, y], i) => put(x, y * k, () => sailor(x, y * k, d, color, { hat: i % 3 === 2 ? 'cap' : 'helm' })));
  const sq = (x, z0, z1, W, bands, s = 10) => put(x, 0, () => { const q = square(x, d + z0, z1, d, W, color, bands); streamer([q[0], q[1]], s, s * 0.44, color); if (four && x <= 0) crowNest(q, color, five); return q; });
  const two = [[0.3, 0.7]], three = [[0.05, 0.24], [0.42, 0.6], [0.78, 0.96]];
  if (!load) for (const x of [[-12, 10], [-12, 13], [-14, 16]][tier]) put(x, 0, () => beam([at(x, -h.B * 0.8, d + 1), at(x, h.B * 0.8, d + 1)], 1.8, '#a97c4c'));
  if (tier === 0) sq(0, 15, 41, 24, two);
  else if (tier === 1) { sq(11, 17, 42, 19, two, 8); sq(-10, 17, 47, 21, two); }
  else { sq(17, 20, 47, 20, three, 8); sq(-5, 20, 54, 23, three, 11); put(-26, 0, () => lateen(-26, h.H + 21, 48, h.H + 8, 14, color)); }
  if (tier === 0) { put(-L * 0.64, 0, () => sailor(-L * 0.64, 0, h.z(-0.64) - 3, color, { hat: 'straw' })); put(-L, 0, () => curl(-L, h.z(-1) - 1, 0.62)); }
  else put(L * -0.86, 0, () => castle(h, -1, tier === 2 ? -0.56 : -0.64, tier === 2 ? 9 : 6, { wood: tone(g.wood, 1.05), color: tier === 2 ? null : color, gold: tier === 2, windows: tier === 2 }, z => {
    if (tier === 1) sailor(-L * 0.78, 0, z, color, {}); else sailor(-L * 0.78, 6 * (C >= 0 ? 1 : -1), z, color, {});
    const p = at(-L * 0.95, 0, z), t = [p[0], p[1] - 14]; beam([p, t], 1.3, '#7a5432'); streamer(t, 12, 5.8, color);
  }));
  if (tier === 2) put(L * 0.76, 0, () => castle(h, 0.62, 0.9, 5, { wood: tone(g.wood, 1.05), gold: true }, z => sailor(L * 0.74, 0, z, color, {})));
  eraGear(h, put, color, era, { spur: false, mizzen: tier < 2 });
  if (five) for (const u of [-0.62, 0.62]) put(L * u, h.B, () => { const x = L * u, y = h.B * 0.7, z = h.z(u); post(x, y, z - 2, z + 6, 1.1, '#7a5432'); const q = at(x, y, z + 7.6); oval(q[0], q[1], 4.2, 4, 'rgba(255,214,110,.3)'); oval(q[0], q[1], 2, 2.4, '#ffdf8a', 1.2); });
  const row = s => oars(h, s, g.oars, -0.46, 0.44, moving, 8 + tier);
  vessel(h, { wood: g.wood, rim: five ? GOLD : undefined, gold: tier === 2 || five, color, band: tier === 2 ? [0.6, 0.72] : [0.6, 0.8], rows: [0.24, 0.42] }, items, { far: row, near: () => { if (Math.abs(C) <= 0.05) row(1), row(-1); }, near2: row });
}

// ---------- Navio de fogo ----------
//   0 casco alcatroado, um sifão com cabeça de dragão na proa, caldeira e potes de piche
//   1 maior: castelo de popa, proa chapeada de bronze, dragão de chifres dourados e caldeira com chaminé
const FIRES = [
  { hull: { L: 25, B: 8.4, H: 7.4, bow: 4, stern: 5, tail: 0.42, bul: 3.4 }, wood: '#584740', oars: 5 },
  { hull: { L: 30, B: 10, H: 10, bow: 3, stern: 3, tail: 0.62, bul: 3.8 }, wood: '#4b3a36', oars: 6 },
];
const BRONZE = '#c0803a', solid = (pts, c, k = 1.5) => shape(hullPts(pts.map(p => at(...p))), c, null, k);
// Labareda: base em p, altura H; lean = para onde a ponta cai
function tongue([x, y], w, H, lean = 0) {
  for (const [c, k] of [['#d9481c', 1], ['#ff9530', 0.7], ['#ffe07a', 0.4]]) {
    const W = w * k, h = H * k * (1 + loop(k) * 0.14), l = lean * k + loop(k * 0.6) * 0.8;
    ctx.beginPath(); ctx.moveTo(x - W, y); ctx.bezierCurveTo(x - W * 1.2, y - h * 0.5, x + l - W * 0.2, y - h * 0.6, x + l, y - h); ctx.bezierCurveTo(x + l + W * 0.4, y - h * 0.55, x + W * 1.2, y - h * 0.45, x + W, y); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  }
}
// Cabeça de dragão em cobre velho, boca aberta para a proa: (x, z) = nuca
const COPPER = '#4f9a80';
function dragon(x, z, k, horn, shot) {
  const P = (a, y, b) => [x + a * k, y * k, z + b * k], front = S >= -0.05, both = q => q.flatMap(([a, y, b]) => [P(a, y, b), P(a, -y, b)]);
  const jaw = () => {
    solid(both([[-1, 2.2, -2.8], [-1, 2.2, -0.6], [4, 1.9, -5], [4, 1.9, -3], [9.4, 1, -7.2], [9.8, 0.9, -5.8]]), tone(COPPER, 0.78));
    pen([at(...P(1, 0, -1.6)), at(...P(8.8, 0, -5.9))], '#8f2f22', 2 * k);
  };
  // crista de lâminas na nuca e chifres deitados para trás
  const crest = () => [[-1.4, 4, -5.2, 6.4], [-3.4, 1.4, -7.6, 2.6], [-4.4, -1.4, -8, -2]].forEach(([a, b, c, e]) => shape([at(...P(a, 0, b)), at(...P(c, 0, e)), at(...P(a - 1.6, 0, b - 2.8))], '#d9622e', null, 1.2));
  const horns = side => { for (const y of [-1, 1]) if (y * C * side >= 0) beam([at(...P(-0.6, y * 2.4, 3.2)), at(...P(-3.8, y * 4.4, 5.2)), at(...P(-8, y * 5.8, 6.4))], 1.5 * k, horn); };
  const skull = () => {
    const back = () => solid(both([[-3, 2.6, 2.6], [-3, 2.4, -2], [0.6, 2.8, 4.2], [3.4, 2.4, 4.4], [4.6, 2, 2.6], [4, 2.2, -0.8]]), COPPER, 1.7);
    const snout = () => {
      solid(both([[2.6, 2, 2.8], [2.6, 2.1, -1], [9.6, 1.5, 2.2], [11, 1.4, 1.4], [11.2, 1.3, -0.6]]), tone(COPPER, 1.08), 1.7);
      for (const y of [-1, 1]) if (front || y * C > 0.2) { const n = at(...P(10.2, y * 1.3, 2)); oval(n[0], n[1], 1.1 * k, 0.9 * k, tone(COPPER, 1.25), 0.9); }
      if (near) for (const y of [-1, 1]) if (y * C > -0.35) for (const t of [5, 7.4, 9.8]) shape([at(...P(t - 0.9, y * 1.6, -0.7)), at(...P(t + 0.9, y * 1.6, -0.7)), at(...P(t + 0.2, y * 1.5, -2.7))], '#fff6dc', null, 0.7);
    };
    if (front) { back(); snout(); } else { snout(); back(); }
    for (const y of [-1, 1]) if (front ? y * C > -0.35 : y * C > 0.2) {   // olho apertado sob a sobrancelha
      const e = at(...P(2.8, y * 2.5, 2.5)); oval(e[0], e[1], 1.35 * k, 0.95 * k, '#ffe07a', 0.9); oval(e[0], e[1], 0.4 * k, 0.8 * k, '#7a1c10');
      beam([at(...P(0.6, y * 2.7, 4)), at(...P(4.8, y * 2.2, 2.9))], 1 * k, horn);
    }
  };
  const mouth = () => { const m = at(...P(9.4, 0, -3)); oval(m[0], m[1], (shot ? 6.5 : 3.6) * k, (shot ? 5.5 : 3.2) * k, 'rgba(255,170,60,.35)'); tongue([m[0], m[1] + 1.6], (shot ? 3 : 1.5) * k, (shot ? 8 : 4.4) * k, C * (shot ? 6 : 1.6)); };
  if (front) { const ahead = Math.abs(C) < 0.5; crest(); horns(-1); if (ahead) horns(1); jaw(); skull(); if (!ahead) horns(1); mouth(); } else { mouth(); jaw(); horns(-1); skull(); crest(); horns(1); }
}
// Caldeira de pé no convés, com a boca acesa virada para quem olha
function boiler(x, z, r, H, stack) {
  const [a, b] = at(x, 0, z), t = b - H, e = r * 0.5;
  if (stack) { beam([[a, t], [a, t - 10]], 3.2, '#4a4e57'); oval(a, t - 11, 2.3, 1, '#2a2c33', 1); for (let i = 0; i < 3; i++) { const v = (i + ph) / 3; ctx.globalAlpha = 0.6 * (1 - v); oval(a - C * v * 9, t - 13 - v * 12, 2 + v * 3, 1.8 + v * 2.6, '#8d8a90'); } ctx.globalAlpha = 1; }
  shape(range(12, v => [a + r * Math.cos(v * PI), b + e * Math.sin(v * PI)]).concat(range(12, v => [a - r * Math.cos(v * PI), t - e * Math.sin(v * PI)])), BRONZE, () => {
    oval(a + r * 0.9, b - H / 2, r * 0.62, H, 'rgba(40,16,20,.34)'); oval(a - r * 0.5, b - H / 2, r * 0.16, H * 0.42, 'rgba(255,240,206,.5)');
    for (const q of [0.22, 0.86]) pen(range(10, v => [a - r * Math.cos(v * PI), b - H * q + e * Math.sin(v * PI)]), '#7a4a22', 1.4);
  }, 1.7);
  if (!stack) { oval(a, t, r * 0.92, e * 0.9, '#8a5526', 1.2); oval(a, t + 0.2, r * 0.6, e * 0.55, '#ff9530'); }
  oval(a, b - H * 0.44, 2.3, 2.2, '#3a1c16', 1); oval(a, b - H * 0.42, 1.6, 1.4 + loop(0.3) * 0.2, '#ff9530'); oval(a, b - H * 0.36, 0.9, 0.7, '#ffe07a');
}
function jar(x, y, z) { const [a, b] = at(x, y, z); oval(a, b - 2.6, 2.5, 2.8, '#a4532f', 1.4); oval(a - 0.8, b - 3.4, 0.7, 1, 'rgba(255,255,255,.4)'); oval(a, b - 5.2, 1.3, 0.8, '#1d1518', 0.9); }
// ---------- Navio de fogo da França ----------
// Braseiros de piche e uma lança comprida com gaiola em brasa na proa. O de dragão é dos Bizantinos (Debug civilizações).
function cage(p, k, shot) {
  const [x, y] = p;
  oval(x, y, (shot ? 7 : 5) * k, (shot ? 6 : 4.4) * k, 'rgba(255,170,60,.3)');
  tongue([x, y], 3 * k, (shot ? 13 : 8.5) * k, C * (shot ? 5 : 1.5));
  shape([[x - 3.6 * k, y - 2.4 * k], [x + 3.6 * k, y - 2.4 * k], [x + 2 * k, y + 2.6 * k], [x - 2 * k, y + 2.6 * k]], '#4a4e57', () => { for (const d of [-1.4, 1.4]) pen([[x + d * k, y - 2.4 * k], [x + d * 0.6 * k, y + 2.6 * k]], '#ff9530', 0.9); }, 1.2);
}
function frenchFireShip(f, color) {
  const { tier, moving, shot, era } = f, four = era >= 4, five = era >= 5, g = FIRES[tier], h = hullOf(g.hull), { L } = h, d = h.H - h.bul, items = [], put = (x, y, fn) => items.push([depth(x, y), fn]);
  water(h, moving);
  ctx.translate(0, loop(0) * 0.6);
  const m = tier ? -6 : -5;
  put(m, 0, () => { const q = square(m, d + 11, d + (tier ? 41 : 35), d, L * (tier ? 0.9 : 0.86), color, [[0.42, 0.58]]); streamer([q[0], q[1]], 11, 4.6, color); if (four) crowNest(q, color, five); });
  // carga de fogo: potes de piche e feixes de palha
  for (const [x, y] of tier ? [[-1, 5.4], [-1, -5.4], [-13, 5.2], [-13, -5.2]] : [[-1, 4.4], [-1, -4.4]]) put(x, y, () => jar(x, y, d));
  for (const y of tier ? [3.6, -3.6] : [0]) put(L * 0.3, y, () => { const [a, b] = at(L * 0.3, y, d); oval(a, b - 2.4, 4, 2.8, '#cda254', 1.4); pen([[a - 1.4, b - 5], [a - 1.4, b + 0.2]], '#8a6a2c', 1); pen([[a + 1.4, b - 5], [a + 1.4, b + 0.2]], '#8a6a2c', 1); tongue([a, b - 4], 1.8, 5.5, C); });
  put(L + 6, 0, () => {
    const z1 = h.z(0.96) + (tier ? 12 : 10), a = at(L * 0.5, 0, d + 3), b = at(L * 1.28, 0, z1);
    post(L * 0.86, 0, d, lerp(d + 3, z1, 0.47), 2.2, '#6b4a2b');
    beam([a, b], 2.3, '#7a5432'); cage([b[0], b[1] - 1.5], tier ? 1.2 : 1, shot);
  });
  for (const y of tier ? [6, -6] : [5]) put(L * 0.5, y, () => { const a = at(L * 0.5, y, d), q = [a[0], a[1] - 7]; beam([a, q], 1.4, '#4a4e57'); cage([q[0], q[1] - 2], 0.8, shot); });
  for (const y of tier ? [5.6, -5.6] : [4.6]) put(L * 0.32, y, () => sailor(L * 0.32, y, d, color, { arm: () => at(L * 0.44, y * 0.5, d + 8 + (moving ? 0 : loop(0.2) * 1.2)) }));
  if (tier) put(L * -0.86, 0, () => castle(h, -1, -0.62, 6.5, { wood: tone(g.wood, 1.15), gold: true, windows: true }, z => {
    sailor(-L * 0.76, 0, z, color, {});
    const p = at(-L * 0.95, 0, z), t = [p[0], p[1] - 14]; beam([p, t], 1.3, '#7a5432'); streamer(t, 11, 5.4, color);
  })); else { put(-L * 0.66, 0, () => sailor(-L * 0.66, 0, h.z(-0.66) - 3, color, {})); put(-L, 0, () => curl(-L, h.z(-1) - 1, 0.72)); }
  eraGear(h, put, color, era, { mizzen: false, prow: false });
  const row = s => oars(h, s, g.oars, -0.5, 0.36, moving, 8 + tier);
  vessel(h, { wood: g.wood, rim: five ? GOLD : four ? '#8f969e' : '#8a5c38', gold: !!tier || five, color, band: tier ? [0.56, 0.7] : [0.6, 0.84], rows: [0.26, 0.44] }, items, { far: row, near: () => { if (Math.abs(C) <= 0.05) row(1), row(-1); }, near2: row });
}
function fireShip(f, color) {
  if (f.fr) return frenchFireShip(f, color);
  const { tier, moving, shot, era } = f, four = era >= 4, five = era >= 5, g = FIRES[tier], h = hullOf(g.hull), { L } = h, d = h.H - h.bul, items = [], put = (x, y, fn) => items.push([depth(x, y), fn]);
  water(h, moving);
  ctx.translate(0, loop(0) * 0.6);
  const m = tier ? -7 : -8, x0 = L * 0.42, x1 = L * 0.96, z0 = d + 5, z1 = h.z(0.96) + (tier ? 7 : 5.5), k = tier ? 1.22 : 1;
  put(m, 0, () => { const q = lateen(m, d + 13, tier ? 45 : 38, d, tier ? 27 : 23, color, '#ffb13d'); streamer([q[0], q[1] - 2], 10, 4.4, color); if (four) crowNest(q, color, five); });
  put(tier ? 5 : 3.5, 0, () => boiler(tier ? 5 : 3.5, d, tier ? 5.4 : 4.4, tier ? 9.5 : 7.5, !!tier));
  for (const [x, y] of tier ? [[-1.5, 5.6], [-1.5, -5.6], [-14, 5.4], [-14, -5.4]] : [[-3, 4.4], [-3, -4.4]]) put(x, y, () => jar(x, y, d));
  // tubo e cabeça saem por cima da borda da proa (vindo para cá, a cabeça passa na frente do casco)
  const head = () => dragon(x1, z1, k * 1.12, tier ? GOLD : CREAM, shot);
  put(L * 0.8, 0, () => {
    const tube = () => { post(L * 0.72, 0, d, lerp(z0, z1, 0.55), 2.2, '#6b4a2b'); barrel([[x0, 2.7 * k], [x0 + 4, 2.2 * k], [x1, 2 * k]], x => lerp(z0, z1, (x - x0) / (x1 - x0)), COPPER, [[x0 + 5, 2.2 * k], [x1 - 3, 2 * k]]); };
    if (S < -0.05) head();
    tube();
  });
  for (const y of tier ? [5.6, -5.6] : [4.6]) put(x0 - 2, y, () => sailor(x0 - 2, y, d, color, { arm: () => at(x0 + 3, y * 0.4, z0 + 2 + (moving ? 0 : loop(0.2) * 1.2)) }));   // quem bombeia
  if (tier) put(L * -0.86, 0, () => castle(h, -1, -0.62, 6.5, { wood: tone(g.wood, 1.15), gold: true, windows: true }, z => {
    sailor(-L * 0.76, 0, z, color, {});
    const p = at(-L * 0.95, 0, z), t = [p[0], p[1] - 14]; beam([p, t], 1.3, '#7a5432'); streamer(t, 11, 5.4, color);
  })); else { put(-L * 0.66, 0, () => sailor(-L * 0.66, 0, h.z(-0.66) - 3, color, {})); put(-L, 0, () => curl(-L, h.z(-1) - 1, 0.72)); }
  eraGear(h, put, color, era, { mizzen: false, prow: false });
  if (four) for (const y of [-h.B * 0.7, h.B * 0.7]) put(-2, y, () => { post(-2, y, d, d + 9, 1.2, '#4a4e57'); const q = at(-2, y, d + 9); shape([[q[0] - 3.4, q[1] - 2.6], [q[0] + 3.4, q[1] - 2.6], [q[0] + 2, q[1] + 1.4], [q[0] - 2, q[1] + 1.4]], '#4a4e57', null, 1.2); tongue([q[0], q[1] - 2.6], 3, five ? 11 : 8, -1); });   // braseiros na borda
  const row = s => oars(h, s, g.oars, -0.5, 0.36, moving, 8 + tier);
  // chapas de bronze na proa, contra o próprio fogo
  const plate = (s, [i0, i1]) => { const a = Math.max(i0, tier ? 13 : 15); if (i1 - a < 1) return; const q = strip(h, s, [a, i1], tier ? 0.3 : 0.5, 0.94); shape(q, tone(BRONZE, light(...sideNormal(h, s, 0.8))), null, 1.1); if (near) for (let i = a; i < i1; i++) oval(...h.p(s, U(i + 0.5), 0.8), 0.55, 0.55, '#ffe2a0'); };
  vessel(h, { wood: g.wood, rim: five ? GOLD : four ? BRONZE : '#8a5c38', gold: !!tier || five, color, band: tier ? [0.56, 0.7] : [0.6, 0.84], rows: [0.26, 0.44] }, items, { far: row, near: (s, r) => { plate(s, r); if (Math.abs(C) <= 0.05) row(1), row(-1); }, near2: row });
  if (S >= -0.05) head();
}

// ---------- o que muda por era nos barcos medievais (a III é a publicada; a Catapulta naval, a IV) ----------
// Segundo mastro, menor, atrás do grande, com vela própria
function mizzen(h, color, x) {
  const d = h.H - h.bul, q = square(x, h.H + 8, h.H + 21, d, h.L * 0.34, color, [[0.3, 0.7]]);
  rope(q, at(-h.L * 0.94, 0, h.z(-0.94))); streamer([q[0], q[1]], 7, 3.2, color);
}
// Cesto de gávea com vigia, no topo do mastro (p = ponta do mastro na tela)
function crowNest(p, color, gold) {
  const x = p[0], y = p[1] - 1;
  oval(x, y - 7, 1.9, 2, SKIN, 1); oval(x, y - 9, 2.1, 1.4, color, 0.9);
  shape([[x - 4.6, y - 6], [x + 4.6, y - 6], [x + 3.4, y + 1], [x - 3.4, y + 1]], '#9a7146', () => pen([[x - 4.4, y - 3.4], [x + 4.4, y - 3.4]], gold ? GOLD : color, 1.6), 1.4);
}
// Estandarte de popa (V): haste dourada com pendão grande de duas pontas
function banner(h, color) {
  const x = -h.L * 0.9, z = h.z(-0.9) - 1, a = at(x, 0, z), b = [a[0], a[1] - 34];
  beam([a, b], 1.6, GOLD); oval(b[0], b[1] - 1.4, 1.9, 1.9, GOLD, 0.9);
  const w = loop(0.3) * 1.4, q = [[b[0], b[1] + 1], [b[0] - 15, b[1] + 3 + w], [b[0] - 11, b[1] + 8], [b[0] - 15, b[1] + 13 + w], [b[0], b[1] + 15]];
  shape(q, color, () => { pen([[b[0] - 7, b[1] + 3], [b[0] - 7, b[1] + 13]], GOLD, 2); pen([[b[0] - 11, b[1] + 8], [b[0] - 3, b[1] + 8]], GOLD, 2); }, 1.3);
}
// Esporão grande: ferro na IV, ouro com três pontas na V
function spur(h, gold) {
  const c = gold ? GOLD : '#a9b0b8', L = h.L;
  beam([at(L * 0.86, 0, 3), at(L + 11, 0, 1.8)], 3.4, c);
  if (gold) for (const y of [-3, 3]) beam([at(L * 0.94, y, 2.4), at(L + 8, y, 1.6)], 2, c);
  shape([at(L + 10, 0, 4.4), at(L + 16, 0, 1.8), at(L + 10, 0, -0.4)], c, null, 1.1);
}
// Pescoço de cisne dourado na proa (V)
function prow(h, gold = GOLD) {
  const L = h.L, z = h.z(1) - 1;
  beam([at(L * 0.9, 0, z), at(L + 4, 0, z + 5), at(L + 4.5, 0, z + 11), at(L + 1, 0, z + 14), at(L - 1.5, 0, z + 12)], 2.6, gold);
  const p = at(L - 1.5, 0, z + 12); oval(p[0], p[1], 2, 1.9, gold, 1);
}
// põe as peças da era: k diz o que cada barco usa (mizzen = segundo mastro, spur, prow, banner; o cesto vai na ponta do mastro)
function eraGear(h, put, color, era, k = {}) {
  if (era < 4) return;
  const top = era >= 5;
  if (k.mizzen !== false) { const x = -h.L * (k.at ?? 0.74); put(x, 0, () => mizzen(h, color, x)); }
  if (k.spur !== false) put(h.L + 9, 0, () => spur(h, top));
  if (top) { put(-h.L * 0.9, -0.3, () => banner(h, color)); if (k.prow !== false) put(h.L, 0.6, () => prow(h)); }
}

// ---------- Egito (Porto do Nilo): CANDIDATO, aguarda aprovação ----------
const LINEN = '#efe6cc', REED = '#c3ad55', TEAL = '#2f7f9a', RED = '#b5492f', HIDE = '#c08a5e';
// Tripulante: torso nu, saiote de linho, faixa na cor do time e lenço na cabeça
function nile(x, y, z, color, { k = 1, arm, cloth = LINEN } = {}) {
  const [px, py] = at(x, y, z), w = 2.2 * k, a = arm && arm(z + 5.4 * k), sh = [px, py - 5.8 * k];
  if (a) pen([sh, a], OUT, 1.3 * k + 1.3);
  shape([[px - w * 0.8, py - 3 * k], [px - w, py - 6.4 * k], [px - w * 0.6, py - 7.8 * k], [px + w * 0.6, py - 7.8 * k], [px + w, py - 6.4 * k], [px + w * 0.8, py - 3 * k]], HIDE, null, 1.4);
  shape([[px - w * 0.95, py - 3.6 * k], [px + w * 0.95, py - 3.6 * k], [px + w * 1.15, py], [px - w * 1.15, py]], LINEN, () => pen([[px - w * 1.2, py - 3.2 * k], [px + w * 1.2, py - 3.2 * k]], color, 1.8 * k), 1.4);
  if (a) { pen([sh, a], tone(HIDE, 0.9), 1.3 * k); oval(a[0], a[1], 0.95 * k, 0.95 * k, HIDE, 0.7); }
  oval(px, py - 9.4 * k, 1.9 * k, 2.05 * k, HIDE, 1.4);
  ctx.beginPath(); ctx.ellipse(px, py - 9.8 * k, 2.2 * k, 2 * k, 0, PI, TAU); ctx.closePath(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = cloth; ctx.fill();
  for (const d of [-1, 1]) beam([[px + d * 1.9 * k, py - 9.8 * k], [px + d * 2.2 * k, py - 7.4 * k]], 0.9, cloth);
}
// Vela do Nilo: larga e baixa, presa em cima e embaixo, em mastro de duas pernas
function nileSail(x, z0, z1, deck, W, color, bands) {
  const g = brace(Math.atan2(S, C) + PI / 2), gx = Math.cos(g), gy = Math.sin(g), X = x * C, Y = x * S;
  let fx = -gy, fy = gx; if (fx * C + fy * S < 0) { fx = -fx; fy = -fy; }
  const Q = (s, t) => { const b = 4 * Math.sin(PI * t) * (1 - 0.4 * (2 * s - 1) ** 2) + 1.2 + loop(0.1) * 0.4, e = (s - 0.5) * W * lerp(1, 0.94, t); return [X + gx * e + fx * b, (Y + gy * e + fy * b) / 2 - lerp(z1, z0, t)]; };
  const sheet = (t0, t1) => range(10, s => Q(s, t0)).concat(range(4, t => Q(1, lerp(t0, t1, t))), range(10, s => Q(1 - s, t1)), range(4, t => Q(0, lerp(t1, t0, t))));
  const spar = () => { for (const d of [-3, 3]) beam([at(x, d, deck), at(x, 0, z1 + 5)], 1.8, '#7a5432'); };
  const yard = (z, o) => beam([[X - gx * (W / 2 + o), (Y - gy * (W / 2 + o)) / 2 - z], [X + gx * (W / 2 + o), (Y + gy * (W / 2 + o)) / 2 - z]], 1.8, '#8a6236');
  const cloth = () => {
    shape(sheet(0, 1), LINEN, () => {
      for (const [t0, t1] of bands) { trace(sheet(t0, t1)); ctx.fillStyle = color; ctx.fill(); }
      trace([Q(0.64, 0), ...range(6, t => Q(0.68, t)), Q(1.1, 1), Q(1.1, 0)]); ctx.fillStyle = 'rgba(30,20,48,.18)'; ctx.fill();
      if (near) for (const s of [0.2, 0.4, 0.6, 0.8]) pen(range(6, t => Q(s, t)), 'rgba(110,80,46,.35)', 0.6);
    }, 1.8);
    yard(z1, 2); yard(z0, 1);
  };
  if (fy > -0.05) { spar(); cloth(); } else { cloth(); spar(); }
  return [X, Y / 2 - z1 - 5];
}
// Flor de papiro (popa) e botão de lótus (proa), no alto das pontas erguidas do casco
function umbel(x, z, k, gold) {
  const b = at(x, 0, z), m = at(x + 1.5 * k, 0, z + 6 * k), t = at(x + 5 * k, 0, z + 8.5 * k);
  beam([b, m, t], 2.4 * k, gold ? GOLD : REED);
  for (const [dx, dz] of [[2.5, 4.5], [5, 2.5], [5.2, -0.5]]) beam([t, at(x + (5 + dx) * k, 0, z + (8.5 + dz) * k)], 1.3 * k, gold ? GOLD : '#8f9a46');
  oval(t[0], t[1], 1.6 * k, 1.6 * k, RED, 0.9);
}
function lotus(x, z, k, gold) {
  const b = at(x, 0, z), t = at(x + 3 * k, 0, z + 7 * k);
  beam([b, t], 2.2 * k, gold ? GOLD : REED);
  const petal = (dx, h, w, c) => shape([[t[0] - 0.8 * k, t[1]], [t[0] + (dx - w) * k, t[1] - h * 0.55 * k], [t[0] + dx * 1.5 * k, t[1] - h * k], [t[0] + (dx + w) * k, t[1] - h * 0.55 * k], [t[0] + 0.8 * k, t[1]]], c, null, 1.1);
  petal(-2.4, 5, 1.6, gold ? GOLD : TEAL); petal(2.4, 5, 1.6, gold ? GOLD : TEAL); petal(0, 7.4, 1.8, gold ? '#ffe39a' : LINEN);
  oval(t[0], t[1], 1.7 * k, 1.2 * k, RED, 0.9);
}
// Olho pintado na proa, só no costado que se vê
function eye(h, s, run) {
  const u = 0.66, v = (u + 1) / 2 * N; if (v < run[0] + 1 || v > run[1] - 1) return;
  const P = (du, t) => h.p(s, u + du, t);
  shape([P(-0.09, 0.66), P(-0.03, 0.82), P(0.05, 0.82), P(0.11, 0.68), P(0.03, 0.56), P(-0.04, 0.56)], LINEN, null, 1);
  const c = P(0.01, 0.69); oval(c[0], c[1], 1.3, 1.4, OUT);
  pen([P(-0.12, 0.88), P(0, 0.94), P(0.12, 0.84)], OUT, 1.3); pen([P(0.01, 0.56), P(0.01, 0.38), P(-0.05, 0.36)], OUT, 1);
}
// Remo de leme, um de cada lado da popa: o do lado de lá entra antes do casco (aparece por trás), o de cá depois
function rudder(h, s) { const [x, y, z] = h.side(s, -0.72, 1), a = at(x + 2, y * 0.85, z + 3), b = at(x - 11, y + s * 3.5, -0.3); beam([a, b], 1.1, '#c9a46e'); beam([lerpP(a, b, 0.74), b], 2.2, '#dcbb84'); }
const sternOn = () => Math.abs(C) <= 0.05 && S < 0;   // popa virada para quem olha: os dois por cima
// ---------- o que muda por era (Galé e Navio de fogo: II, IV e V; a III é a publicada) ----------
// Disco solar no pano; a V ganha asas de ouro
function sunOnSail(x, z, gold) {
  if (Math.abs(S) < 0.12 && Math.abs(C) > 0.99) x += 2.5;
  const c = at(x + 2.4, 0, z);
  if (gold) for (const m of [-1, 1]) shape([[c[0] + m * 2, c[1] - 1.6], [c[0] + m * 9, c[1] - 3], [c[0] + m * 7, c[1]], [c[0] + m * 8.4, c[1] + 1.6], [c[0] + m * 2, c[1] + 1.4]], GOLD, null, 0.9);
  oval(c[0], c[1], 3.4, 3.4, GOLD, 1.2); oval(c[0], c[1], 1.8, 1.8, RED);
}
// Vela de proa (IV e V): muda a silhueta do barco
function foreSail(x, deck, H, W, color, gold) {
  const head = nileSail(x, deck + 7, deck + H, deck, W, color, gold ? [[0, 0.3], [0.7, 1]] : [[0.36, 0.64]]);
  streamer([head[0], head[1]], 7, 3.4, color);
}
// Esporão na linha-d'água: bronze na IV, ouro com três pontas na V
function ram(h, gold) {
  const c = gold ? GOLD : BRONZE_EG, L = h.L, base = at(L * 0.86, 0, 2.6), tip = at(L + 10, 0, 1.4);
  beam([base, tip], 3.2, c);
  if (gold) for (const y of [-2.6, 2.6]) beam([at(L * 0.96, y, 2), at(L + 7, y, 1.2)], 1.8, c);
  shape([at(L + 9, 0, 3.6), at(L + 14.5, 0, 1.4), at(L + 9, 0, -0.4)], c, null, 1.1);
}
// Estandarte de popa (V): haste dourada com leque na cor do time
function sternFan(h, color) {
  const x = -h.L * 0.9, z = h.z(-0.9) - 1, a = at(x, 0, z), b = at(x, 0, z + 24);
  beam([a, b], 1.4, GOLD);
  shape(range(10, t => [b[0] + Math.cos(PI + t * PI) * 6, b[1] + Math.sin(PI + t * PI) * 6]).concat([[b[0], b[1] + 1.4]]), color, () => { for (const k of [-1, 0, 1]) pen([b, [b[0] + k * 4, b[1] - 4.4]], GOLD, 0.9); }, 1.2);
  oval(b[0], b[1], 1.8, 1.8, GOLD, 0.9);
}
// Barco de pesca: II barco de papiro a remo; III e IV barco de madeira com vela; V dourado, com toldo
function egFish(f, color) {
  const { era, nets, wide, sails, trawl, fish, fishing, moving } = f, big = era >= 3, top = era >= 5, four = era === 4;
  const h = hullOf(big ? { L: wide ? 20 : 18, B: wide ? 8.6 : 6.8, H: 5.6, bow: 7, stern: 8, tail: 0.14, bul: 2.8 } : { L: 23, B: wide ? 5.6 : 4.6, H: 3.8, bow: 9, stern: 10, tail: 0.06, bul: 2 });
  const d = h.H - h.bul, k = h.L / 18, items = [], put = (x, y, fn) => items.push([depth(x, y), fn]);
  if (trawl && !fishing) netBehind(h);
  water(h, moving);
  if (fishing) netAside(h);
  ctx.translate(0, loop(0) * 0.6);
  const fx = big ? -9.5 * k : -12, row = Math.sin(TAU * ph) * (moving ? 3 : 0.5), s = C >= 0 ? 1 : -1;
  put(fx, 0, () => nile(fx, 0, d, color, { k: 1.12, arm: fishing ? () => at(fx + 2, s * (h.B - 0.5), d + 6 + loop(0) * 1.2) : big ? () => at(fx - 3.4, 0, d + 5.4) : () => at(fx + 4 + row * 0.5, s * 2.4, d + 6.6) }));
  if (!big) items.push([99, () => { if (!fishing) { const m = at(fx + 4 + row * 0.5, s * 2.4, d + 6.6), b = at(fx + 7 + row, s * (h.B + 6), -0.8), a = lerpP(m, b, -0.13); late.push(() => { beam([a, b], 1.3, '#c9a46e'); beam([lerpP(a, b, 0.76), b], 2.6, '#dcbb84'); oval(m[0], m[1], 1.05, 1.05, HIDE, 0.7); }); } }]);
  else {
    const mx = 4 * k, z1 = sails ? 34 : 28;
    put(mx, 0, () => { const head = nileSail(mx, d + 12, z1, d, sails ? 26 : 20, color, top ? [[0, 0.18], [0.82, 1]] : four ? [[0, 0.26], [0.74, 1]] : [[0.38, 0.62]]); if (four) sunOnSail(mx, d + 12 + (z1 - d - 12) * 0.5); rope(head, at(h.L * 0.9, 0, h.z(0.9))); rope(head, at(-h.L * 0.9, 0, h.z(-0.9))); streamer([head[0], head[1]], 8, 3.6, color); });
  }
  if (!big) put(11, 0, () => {   // segundo pescador, de arpão, na proa
    nile(11, 0, d, color, { arm: () => at(14, 0, d + 7) }); beam([at(12.5, 0, d + 1), at(16, 0, d + 17)], 0.9, '#6b4326'); pen([at(15.5, 0, d + 15), at(16.8, 0, d + 19)], STEEL, 1.4);
  });
  if (nets && !fishing) put(big ? 9 * k : -3, 0.1, () => netHeap(big ? 9 * k : -3, 0, d, big ? 0.8 : 0.66));
  put(big ? -3.6 * k : 4, 0.1, () => basket(big ? -3.6 * k : 4, 0, d, big ? 0.95 : 0.9, fish));
  if (trawl) put(-h.L * 0.78, 0.2, () => { const x = -h.L * 0.82, z = h.z(-0.82) - 1.5; for (const y of [-3.4, 3.4]) post(x, y, z - 1, z + 2.6, 1.3, '#6b4a2b'); beam([at(x, -3.4, z + 1.6), at(x, 3.4, z + 1.6)], 2, '#a97c4c'); pen([at(x, -2, z + 1.6), at(x, 2, z + 1.6)], NET, 2.4); });
  // IV: rede com boias de cabaça pendurada no costado que se vê
  const drape = sd => { const P = (u, t) => h.p(sd, u, t), top = [-0.62, -0.38, -0.14, 0.1, 0.34], sag = top.slice(1).map((u, i) => P((u + top[i]) / 2, 0.16));
    shape([...top.map(u => P(u, 1.04)), ...[3, 2, 1, 0].flatMap(i => [P(top[i + 1], 0.42), sag[i]]), P(top[0], 0.42)], 'rgba(236,222,170,.5)', () => { for (let u = -0.6; u < 0.34; u += 0.08) { pen([P(u, 1.04), P(u + 0.1, 0.1)], NET, 0.7); pen([P(u + 0.1, 1.04), P(u, 0.1)], NET, 0.7); } }, 1.1);
    pen(top.map(u => P(u, 1.04)), '#7a6a42', 1.4);
    top.forEach((u, i) => { const c = P(u, 0.4); oval(c[0], c[1] + 1, 2.1, 2.3, i % 2 ? color : LINEN, 1.1); }); };
  late = [];
  const wood = !big ? REED : top ? '#8a5c34' : '#b07a45';
  vessel(h, { wood, rim: big ? (top ? GOLD : four ? BRONZE_EG : '#8a5c38') : '#a8903c', deck: big ? undefined : '#a8913f', gold: top, color, band: big ? [0.62, 0.8] : null, rows: big ? [0.28, 0.46] : [0.24, 0.42, 0.62, 0.8] }, items, {
    far: sd => { if (big && !sternOn()) rudder(h, sd); },
    near2: sd => { if (four) drape(sd); if (big) rudder(h, sd); },
    near: (sd, r) => {
      if (!big) for (const u of [-0.72, -0.44, -0.16, 0.16, 0.44, 0.72]) { const v = (u + 1) / 2 * N; if (v > r[0] && v < r[1]) { beam([h.p(sd, u, 0.06), h.p(sd, u, 0.98)], 1.1, '#7a3b22'); } }
      else eye(h, sd, r);
    },
  });
  if (!big) for (const e of [1, -1]) {   // as duas pontas finas, erguidas e amarradas
    const z = h.z(e) - 1; beam([at(e * h.L * 0.96, 0, z), at(e * (h.L + 2.4), 0, z + 4), at(e * (h.L + 2.6), 0, z + 8)], 2.4, REED); beam([at(e * (h.L + 1.6), 0, z + 3), at(e * (h.L + 3), 0, z + 3.6)], 1.4, '#7a3b22');
  }
  else { if (sternOn()) for (const sd of [-1, 1]) rudder(h, sd); lotus(h.L * 0.98, h.z(1) - 1, top ? 0.85 : 0.72, top); curlBack(h.L, h.z(-1) - 1, top ? 0.8 : 0.66, top); }
  late.forEach(fn => fn());
}
// Popa alta que termina em flor de papiro, virada para dentro
function curlBack(L, z, k, gold) {
  const P = (dx, dz) => at(-L + dx * k, 0, z + dz * k), t = P(1, 13);
  beam([P(0, 0), P(-3.4, 5), P(-3, 10.5), t], 2.4 * k, gold ? GOLD : REED);
  for (const [dx, dz] of [[4.6, 3], [5.6, 0.5], [4.8, -2.4]]) beam([t, P(1 + dx, 13 + dz)], 1.3 * k, gold ? GOLD : '#8f9a46');
  oval(t[0], t[1], 1.5 * k, 1.5 * k, RED, 0.9);
}
// Galé do Nilo: 0 barco de guerra a remo · 1 com tablados fortificados e cabeça de leão na proa · 2 barco real dourado
const EG_GALLEYS = [
  { hull: { L: 26, B: 7.6, H: 6.4, bow: 7, stern: 9, tail: 0.14, bul: 3.2 }, wood: '#b07a45', oars: 6 },
  { hull: { L: 30, B: 9, H: 8.4, bow: 6, stern: 8, tail: 0.2, bul: 3.6 }, wood: '#9a6638', oars: 7 },
  { hull: { L: 34, B: 10.6, H: 10.6, bow: 7, stern: 9, tail: 0.24, bul: 3.8 }, wood: '#84552f', oars: 8 },
];
// Tablado com parapeito de vime (I) ou pintado (II); quem fica em cima vem em `inside`
const deckFort = (h, u0, u1, H, gold, color, inside) => castle(h, u0, u1, H, { wood: gold ? '#d9b981' : '#c9a05c', color, gold, rail: 3.2 }, inside);
function egGalley(f, color) {
  const { tier, moving, shot, aiming, era } = f, two = era === 2, four = era >= 4, five = era >= 5, g = EG_GALLEYS[tier], h = hullOf(g.hull), { L } = h, d = h.H - h.bul, items = [], put = (x, y, fn) => items.push([depth(x, y), fn]);
  water(h, moving);
  ctx.translate(0, loop(0) * 0.6);
  const u0 = tier ? -0.4 : -0.52, u1 = tier ? 0.38 : 0.48, sway = moving ? Math.sin(TAU * ph) * 1.3 : 0;
  for (const s of [1, -1]) for (let i = 0; i < g.oars - 1; i++) { const u = lerp(u0, u1, (i + 0.4) / (g.oars - 1)), x = L * u - 1 + sway, y = s * (h.w(u) - 3.2); put(x, y, () => { const p = at(x, y, h.H + 0.4); oval(p[0], p[1] + 1.6, 2, 2, HIDE, 1.1); oval(p[0], p[1] - 1.2, 1.75, 1.8, HIDE, 1.1); ctx.beginPath(); ctx.ellipse(p[0], p[1] - 1.7, 1.85, 1.6, 0, PI, TAU); ctx.fillStyle = i % 2 ? LINEN : color; ctx.fill(); }); }
  const archerAt = (x, y, z) => {   // arqueiro de Medjai: arco longo
    if (!aiming) { nile(x, y, z, color, { arm: () => at(x + 3.6, y, z + 4.6) }); beam(range(8, t => { const v = t * 2 - 1; return at(x + 3.6 - 2.4 * v * v, y, z + 5 + v * 5.4); }), 1, '#6b4326'); return; }
    nile(x, y, z, color, { arm: Z => at(x + 5.4, y, Z + 1.2) });
    const q = z + 6.6, arc = range(8, t => { const v = t * 2 - 1; return at(x + 5.4 - 2.8 * v * v, y, q + v * 5.6); });
    beam(arc, 1.1, '#6b4326'); const n = at(x + (shot ? 2.8 : 0), y, q); pen([arc[0], n, arc[8]], '#f3ead2', 0.6); if (!shot) beam([n, at(x + 7.5, y, q)], 0.7, '#d9c08a');
  };
  const mz = [34, 40, 46][tier] - (two ? 6 : 0), mx = (tier === 2 ? 3 : 0) - (four ? 4 : 0), nOars = g.oars - (two ? 2 : 0);
  put(mx, 0, () => { const head = nileSail(mx, d + [13, 15, 19][tier], mz, d, [28, 32, 38][tier] - (two ? 7 : 0), color, two ? [[0.45, 0.55]] : five ? [[0, 1]] : tier === 2 ? [[0, 0.14], [0.43, 0.57], [0.86, 1]] : tier || four ? [[0, 0.22], [0.78, 1]] : [[0.36, 0.64]]); rope(head, at(L * 0.82, 0, h.z(0.82))); rope(head, at(-L * 0.82, 0, h.z(-0.82))); if (!two) streamer([head[0], head[1]], 10 + tier, 4.4, color); if (four) sunOnSail(mx, d + (mz - d) * 0.56, five);
    if (tier === 2) { const p = at(mx, 0, mz + 7); oval(p[0], p[1], 2.4, 2.4, GOLD, 1); } });
  if (!tier) {
    put(-L * 0.62, 0, () => nile(-L * 0.62, 0, h.z(-0.62) - 3, color, {}));
    for (const y of [2.4, -2.4]) put(L * 0.6, y, () => archerAt(L * 0.62 - (y > 0 ? 0 : 6), y, h.z(0.6) - 3));
  } else {
    put(-L * 0.68, 0, () => deckFort(h, -0.82, -0.54, tier === 2 ? 8 : 5, tier === 2, color, z => {
      nile(-L * 0.68, 0, z, color, {});
      if (tier === 2) {   // quiosque do comandante: quatro colunas e teto de linho na cor do time
        const x0 = -L * 0.8, x1 = -L * 0.56, y = 5.4, t = z + 15, cols = [[x0, -y], [x1, -y], [x0, y], [x1, y]].sort((a, b) => depth(...a) - depth(...b));
        cols.forEach(([a, b]) => post(a, b, z, t, 1.5, GOLD));
        shape([at(x0 - 1.5, -y - 1.5, t), at(x1 + 1.5, -y - 1.5, t), at(x1 + 1.5, y + 1.5, t), at(x0 - 1.5, y + 1.5, t)], color, () => pen([at(x0 - 1.5, 0, t), at(x1 + 1.5, 0, t)], GOLD, 1.8), 1.6);
      }
    }));
    put(L * 0.64, 0, () => deckFort(h, 0.5, 0.76, tier === 2 ? 6 : 4, tier === 2, color, z => { archerAt(L * 0.58, 2.6, z); archerAt(L * 0.66, -2.6, z); }));
  }
  if (four) put(L * 0.34, 0.1, () => foreSail(L * 0.34, d, [22, 27, 30][tier], 15 + tier * 2, color, five));
  if (five) put(-L * 0.9, 0.1, () => sternFan(h, color));
  const reach = 8 + tier, bow = () => {   // proa com cabeça de leão (bronze; dourada no barco real)
    const c = tier === 2 ? GOLD : BRONZE_EG, z = h.z(1) - 2, neck = at(L * 0.94, 0, z - 1), m = at(L + 4, 0, z + 2.6);
    beam([neck, m], 3.4, c); lionHead(m[0], m[1], c);
  };
  if (four && S < 0) ram(h, five);
  if (tier && S < -0.3) bow();
  vessel(h, { wood: g.wood, rim: tier === 2 || five ? GOLD : four ? BRONZE_EG : '#8a5c38', gold: tier === 2 || five, color, band: two ? null : tier === 2 ? [0.56, 0.74] : [0.62, 0.8], rows: [0.26, 0.45] }, items, {
    far: s => { if (!sternOn()) rudder(h, s); oars(h, s, nOars, u0, u1, moving, reach); },
    near: (s, r) => { if (!two) eye(h, s, r); if (tier === 1 || (four && !tier)) shields(h, s, r, 4, u0 + 0.04, u1 - 0.04, color); if (Math.abs(C) <= 0.05) oars(h, s, nOars, u0, u1, moving, reach); },
    near2: s => { oars(h, s, nOars, u0, u1, moving, reach); rudder(h, s); },
  });
  if (sternOn()) for (const s of [-1, 1]) rudder(h, s);
  curlBack(L, h.z(-1) - 1, [0.8, 0.95, 1.1][tier] * (two ? 0.7 : 1), tier === 2 || five);
  if (four && S >= 0) ram(h, five);
  if (!tier) lotus(L * 0.98, h.z(1) - 1, two ? 0.65 : 0.85, five);
  else if (S >= -0.3) bow();
}
// Cabeça de leão da proa: perfil sereno (juba lisa, focinho curto, boca fechada); de frente e de costas quando o barco aponta para quem olha ou para longe
function lionHead(x, y, c) {
  const k = 1.12, side = C > 0.35 ? 1 : C < -0.35 ? -1 : 0, P = (a, b) => [x + a * k * (side || 1), y + b * k], round = (a, b, rx, ry, n = 20) => range(n, t => P(a + Math.cos(t * TAU) * rx, b + Math.sin(t * TAU) * ry));
  const ear = (a, b) => { shape(round(a, b, 1.2, 1.3, 10), c, null, 1); shape(round(a, b + 0.2, 0.5, 0.6, 8), tone(c, 0.6), null, 0); };
  const eye = (a, b) => { oval(...P(a, b), 0.95 * k, 0.7 * k, OUT); pen([P(a - 1.2, b - 1.1), P(a + 1.2, b - 0.9)], tone(c, 0.55), 0.9); };
  const dk = tone(c, 0.6), pale = tone(c, 1.25);
  // juba comprida, que desce até o peito, com mechas riscadas (é o que separa leão de urso)
  const lock = (a, b, x2, y2) => pen([P(a, b), P(x2, y2)], dk, 0.8);
  if (!side) {
    shape([P(0, -5.4), P(3.6, -4.4), P(5.6, -1.4), P(5.4, 2.4), P(3.4, 5.6), P(0, 7.4), P(-3.4, 5.6), P(-5.4, 2.4), P(-5.6, -1.4), P(-3.6, -4.4)], tone(c, 0.74), null, 1.3);
    for (const m of [-1, 1]) { ear(m * 3.1, -4.4); lock(m * 4, -2.4, m * 5.2, -1); lock(m * 3.9, 0.8, m * 5, 2.8); lock(m * 2.4, 4, m * 3, 5.8); }
    if (S < 0) { lock(0, -4, 0, 6); return; }
    shape([P(-2.7, -3), P(2.7, -3), P(3.3, -0.4), P(2.2, 2.6), P(0, 3.9), P(-2.2, 2.6), P(-3.3, -0.4)], c, null, 1);
    for (const m of [-1, 1]) { oval(...P(m * 1.5, -0.9), 0.75 * k, 0.6 * k, OUT); pen([P(m * 2.7, -1.6), P(m * 0.5, -2)], dk, 0.9); }
    pen([P(0, -2), P(0, 0.6)], tone(c, 0.82), 1.6);
    shape(round(0, 2.1, 2, 1.4, 12), pale, null, 0.6); shape([P(-1.1, 0.6), P(1.1, 0.6), P(0, 1.8)], OUT, null, 0); pen([P(0, 1.6), P(0, 2.5)], OUT, 0.6); pen([P(-1.3, 2.9), P(0, 2.4), P(1.3, 2.9)], OUT, 0.6);
    return;
  }
  shape([P(0.6, -5), P(-2.8, -4.8), P(-5.6, -2.2), P(-6.2, 1.4), P(-5, 4.6), P(-2, 6.8), P(1.4, 6), P(1.6, 2), P(1.2, -2)], tone(c, 0.74), null, 1.3);
  lock(-1.6, -4, -4.4, -2.6); lock(-2.2, -1.4, -5.2, 0.6); lock(-1.8, 1.6, -4.2, 3.8); lock(-0.4, 3.4, -1.8, 5.8);
  shape([P(-0.6, -3.3), P(2.2, -3.5), P(3.8, -2.2), P(5.8, -1.6), P(6.9, -0.8), P(6.8, 1.6), P(5.6, 2.6), P(3.6, 2.6), P(2, 3.6), P(0.2, 2.8), P(-0.9, 0)], c, null, 1.1);
  shape([P(4.4, 0.6), P(6.6, 0.5), P(6.5, 1.7), P(5.4, 2.4), P(4, 2.2)], pale, null, 0);
  ear(-0.9, -4); eye(2.1, -1.2);
  shape([P(5.8, -1.3), P(7.1, -0.7), P(6.3, 0.3)], OUT, null, 0);
  pen([P(6.2, 0.5), P(6, 1.4), P(4.4, 2), P(2.8, 1.6)], OUT, 0.7);
}
const BRONZE_EG = '#c0803a';
// Arqueiro de arco longo: pos = 0 descansando, 1 puxando, 2 acabou de soltar
function bowman(x, y, z, color, pos) {
  if (!pos) { nile(x, y, z, color, { arm: () => at(x + 3.6, y, z + 4.6) }); beam(range(8, t => { const v = t * 2 - 1; return at(x + 3.6 - 2.4 * v * v, y, z + 5 + v * 5.4); }), 1, '#6b4326'); return; }
  nile(x, y, z, color, { arm: Z => at(x + 5.4, y, Z + 2) });
  const q = z + 7.4, arc = range(8, t => { const v = t * 2 - 1; return at(x + 5.4 - 2.8 * v * v, y, q + v * 5.6); });
  beam(arc, 1.1, '#6b4326'); pen([arc[0], at(x + (pos === 1 ? 0 : 2.8), y, q), arc[8]], '#f3ead2', 0.6); if (pos === 1) beam([at(x, y, q), at(x + 7.5, y, q + 1.6)], 0.7, '#d9c08a');
}
// Torre em talude, de peça única (um só contorno): corpo, cornija aberta e parapeito de ameias redondas; `inside` = quem está em cima
function pylon(mid, hx, hy, d, z, wood, color, gold, inside) {
  const ring = (k, h) => [[1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => at(mid + a * hx * k, b * hy * k, h));
  const N4 = [[1, 0], [0, 1], [-1, 0], [0, -1]], seen = N4.map(([nx, ny]) => nx * S + ny * C > 0.02);
  const base = ring(1, d), neck = ring(0.8, z), lip = ring(0.98, z + 3.4), top = ring(0.98, z + 5.4);
  const face = (lo, hi, i) => [lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i]];
  const crenel = i => { const at4 = (r, t) => lerpP(r[i], r[(i + 1) % 4], t), up = [];   // ameias redondas no mesmo pano do parapeito
    for (let m = 1; m >= 0; m--) for (const [t, v] of [[1, 1], [0.72, 1], [0.66, 0], [0.34, 0], [0.28, 1], [0, 1]]) { const b = at4(top, (m + t) / 2); up.push([b[0], b[1] - v * 1.8]); }
    return [at4(lip, 0), at4(lip, 1), ...up]; };
  const k = i => light(N4[i][0], N4[i][1]), facing = N4.map(([nx, ny]) => nx * S + ny * C), front = facing.indexOf(Math.max(...facing));
  const solids = [];
  seen.forEach((v, i) => { if (v) solids.push([face(base, neck, i), tone(wood, k(i))], [face(neck, lip, i), tone(wood, k(i) * 1.12)], [crenel(i), tone(wood, k(i))]); });
  const back = seen.map((v, i) => v ? null : [crenel(i), tone(wood, 0.62)]).filter(Boolean);
  const paint = (list, under) => { for (const [q] of list) { trace(q); ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke(); } under && under(); for (const [q, c] of list) { trace(q); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 0.6; ctx.stroke(); } };
  paint(back);
  shape(lip, tone(wood, 0.55), null, 1);   // piso
  inside();
  paint(solids);
  seen.forEach((v, i) => {
    if (!v) return;
    const P = (t, h) => { const f = (h - d) / (z - d); return lerpP(lerpP(base[i], neck[i], f), lerpP(base[(i + 1) % 4], neck[(i + 1) % 4], f), t); }, H = z - d;
    for (const t of [0.2, 0.4, 0.6, 0.8]) pen([P(t, d), P(t, z)], 'rgba(60,34,18,.32)', 0.7);
    shape([P(0, z - 5.4), P(1, z - 5.4), P(1, z - 2.2), P(0, z - 2.2)], tone(color, k(i)), null, 0);
    for (const t of [0.27, 0.63]) shape([P(t, d + H * 0.34), P(t + 0.1, d + H * 0.34), P(t + 0.1, d + H * 0.52), P(t + 0.05, d + H * 0.58), P(t, d + H * 0.52)], '#2a1b13', null, 0);
    pen([neck[i], neck[(i + 1) % 4]], gold ? GOLD : tone(wood, 1.3), gold ? 1.8 : 1.2);
    pen([lip[i], lip[(i + 1) % 4]], gold ? GOLD : 'rgba(60,34,18,.7)', gold ? 1.6 : 0.9);
    if (gold && i === front) { const c = P(0.5, d + H * 0.74); for (const m of [-1, 1]) pen([c, [c[0] + m * 3.4, c[1] - 1.4]], GOLD, 1.5); oval(c[0], c[1], 1.7, 1.7, RED, 0.8); }
  });
  for (let i = 0; i < 4; i++) if (seen[i] && seen[(i + 1) % 4]) pen([base[(i + 1) % 4], neck[(i + 1) % 4], lip[(i + 1) % 4]], 'rgba(36,20,12,.6)', 1);   // quina
}
// Navio de cerco do Nilo: torre de arqueiros flutuante. 0 torre de madeira, 3 arqueiros · 1 torre mais alta, com dourado e disco alado, e um quarto arqueiro na proa
function egSiege(f, color) {
  const { tier, moving, stage, aiming, era } = f, five = era >= 5, g = SIEGES[tier], h = hullOf({ ...g.hull, bow: [6, 6][tier], stern: [8, 9][tier], tail: [0.34, 0.4][tier] }), { L } = h, d = h.H - h.bul, items = [], put = (x, y, fn) => items.push([depth(x, y), fn]);
  const pos = stage === 2 ? 2 : aiming && stage === 0 ? 1 : 0, s = C >= 0 ? 1 : -1, gold = !!tier || five;
  water(h, moving);
  ctx.translate(0, loop(0) * 0.6);
  put(-L * 0.52, 0, () => { const top = d + [40, 48][tier], head = nileSail(-L * 0.52, d + [15, 18][tier], top, d, [22, 26][tier], color, five ? [[0, 1]] : tier ? [[0, 0.22], [0.78, 1]] : [[0.36, 0.64]]); if (five) sunOnSail(-L * 0.52, d + (top - d) * 0.58, true); rope(head, at(-L * 0.86, 0, h.z(-0.86))); streamer([head[0], head[1]], 10 + tier, 4.6, color); });
  const mid = L * 0.16, z = d + [19, 25][tier], wood = gold ? '#d9b981' : '#b0804a';
  put(mid, 0, () => pylon(mid, L * 0.22, g.hull.B * 0.62, d, z, wood, color, gold, () => {
    for (const [a, b] of [[mid - 3, -3.6], [mid - 3, 3.6], [mid + 3, 0]].sort((a, b) => depth(...a) - depth(...b))) bowman(a, b, z + 5, color, pos);
  }));
  // V: baldaquino de ouro na cor do time por cima dos arqueiros
  if (five) put(mid, 0.3, () => { const x = L * 0.2, y = g.hull.B * 0.5, t = z + 27;
    for (const [a, b] of [[mid - x, -y], [mid + x, -y], [mid - x, y], [mid + x, y]].sort((p, q) => depth(...p) - depth(...q))) post(a, b, z + 4, t, 1.3, GOLD);
    const R = [at(mid - x - 2, -y - 1.5, t), at(mid + x + 2, -y - 1.5, t), at(mid + x + 2, y + 1.5, t), at(mid - x - 2, y + 1.5, t)], tip = at(mid, 0, t + 9);
    for (const i of [0, 1, 2, 3].sort((i, j) => (R[i][1] + R[(i + 1) % 4][1]) - (R[j][1] + R[(j + 1) % 4][1]))) shape([R[i], R[(i + 1) % 4], tip], i % 2 ? tone(color, 0.78) : color, () => pen([R[i], R[(i + 1) % 4]], GOLD, 2.2), 1.4);
    oval(tip[0], tip[1] - 1, 2.2, 2.2, GOLD, 1); });
  put(L * 0.66, 0, () => (tier ? bowman(L * 0.66, 0, h.z(0.66) - 4, color, pos) : nile(L * 0.66, 0, h.z(0.66) - 4, color, {})));
  put(-L * 0.74, 0, () => nile(-L * 0.74, 0, h.z(-0.74) - 3, color, {}));
  if (five) put(-L * 0.94, 0.2, () => sternFan(h, color));
  if (five && S < 0) ram(h, true);
  const row = sd => oars(h, sd, g.oars, -0.5, 0.42, moving, 9);
  vessel(h, { wood: g.wood, rim: gold ? GOLD : '#8a5c38', gold, color, band: gold ? [0.58, 0.74] : [0.62, 0.84], rows: [0.26, 0.45] }, items, {
    far: sd => { if (!sternOn()) rudder(h, sd); row(sd); },
    near: (sd, r) => { eye(h, sd, r); shields(h, sd, r, 4 + tier, -0.5, 0.36, color); if (Math.abs(C) <= 0.05) row(sd); },
    near2: sd => { row(sd); rudder(h, sd); },
  });
  if (sternOn()) for (const sd of [-1, 1]) rudder(h, sd);
  curlBack(L, h.z(-1) - 1, [0.9, 1.05][tier], gold);
  if (five && S >= 0) ram(h, true);
  lotus(L * 0.98, h.z(1) - 1, [0.9, 1.05][tier], gold);
}
// Jato de fogo que sai de m na direção (dx, dy) da tela, abrindo em leque e acabando em línguas
function jet([x, y], dx, dy, len, w) {
  const n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n;
  oval(x + ux * len * 0.6, y + uy * len * 0.6, len * 0.45, len * 0.45, 'rgba(255,170,60,.22)');
  for (const [c, kl, kw] of [['#d9481c', 1, 1], ['#ff9530', 0.76, 0.66], ['#ffe07a', 0.48, 0.34]]) {
    const L = len * kl * (1 + loop(kl) * 0.12), W = w * kw, P = (t, o) => [x + ux * L * t - uy * W * o, y + uy * L * t + ux * W * o];
    trace([P(0, 0.1), P(0.3, 0.55), P(0.62, 1 + loop(0.2) * 0.2), P(0.74, 0.55), P(0.94, 0.75 + loop(0.55) * 0.3), P(0.82, 0.18), P(1.06, loop(kl * 0.5) * 0.3), P(0.8, -0.22), P(0.9, -0.8 - loop(0.3) * 0.3), P(0.68, -0.55), P(0.55, -0.95), P(0.28, -0.5), P(0, -0.1)]);
    ctx.fillStyle = c; ctx.fill();
  }
}
// Naja (ureu) que cospe fogo, na proa: (x, y) = base do pescoço na tela
function cobra(x, y, k, c, gold, shot) {
  const side = C > 0.35 ? 1 : C < -0.35 ? -1 : 0, tilt = side ? S / 2 / Math.abs(C) : 0, belly = tone(c, 1.3), dk = tone(c, 0.6);
  // no perfil, a cabeça (a partir do pescoço) se inclina para onde o barco aponta
  const P = (a, b) => [x + a * k * (side || 1), y + (b + Math.max(0, a) * tilt * 0.6) * k], sun = () => { if (gold) { const d = P(side ? -0.4 : 0, -19); oval(d[0], d[1], 2.3 * k, 2.3 * k, RED, 1); oval(d[0] - 0.6, d[1] - 0.6, 0.8, 0.8, 'rgba(255,255,255,.5)'); } };
  const spit = m => jet(m, C, S / 2, (shot ? 19 : 8) * k, (shot ? 5 : 2.2) * k);
  if (!side) {   // de frente e de costas: o capelo aberto
    if (S < 0) spit(P(0, -15));
    sun();
    shape([P(-1.6, 0), P(-2.4, -5), P(-6.4, -8), P(-6, -11.8), P(-2.2, -14.4), P(2.2, -14.4), P(6, -11.8), P(6.4, -8), P(2.4, -5), P(1.6, 0)], c, null, 1.3);
    if (S >= 0) { shape([P(-1.4, -0.6), P(-2.2, -6), P(-3.8, -9), P(0, -10.6), P(3.8, -9), P(2.2, -6), P(1.4, -0.6)], belly, null, 0); for (const b of [-2.4, -4.6, -6.8]) pen([P(-1.8, b), P(1.8, b)], dk, 0.7); for (const m of [-1, 1]) oval(...P(m * 4, -10.4), 1.1 * k, 1.1 * k, dk); }
    shape([P(-2.8, -15.6), P(0, -17), P(2.8, -15.6), P(2.4, -12.6), P(0, -11.4), P(-2.4, -12.6)], c, null, 1.2);
    if (S >= 0) { for (const m of [-1, 1]) { oval(...P(m * 1.4, -15), 0.8 * k, 0.65 * k, OUT); pen([P(m * 2.6, -16), P(m * 0.5, -15.6)], dk, 0.9); } oval(...P(0, -12.8), 1.5 * k, 1.2 * k, '#5a140c'); spit(P(0, -12.6)); }
    return;
  }
  const neck = [P(0, 0), P(-2.2, -3), P(-2.6, -7), P(-1.4, -11), P(0.6, -14)];
  shape([P(-1.8, -3.4), P(-5.2, -7), P(-4.8, -11), P(-1.8, -14.6), P(0, -10.6), P(-1, -5.6)], c, null, 1.2); pen([P(-3.8, -6.6), P(-1.8, -9), P(-3.2, -11.2)], dk, 0.8);
  beam(neck, 3.6 * k, c); pen([P(1.1, -0.4), P(-0.6, -3.4), P(-1, -7), P(0, -10.6), P(1.2, -12.6)], belly, 1.4 * k);
  sun();
  shape([P(0.4, -13), P(3, -12), P(6, -10.6), P(5.4, -9.6), P(2.2, -10.4), P(-0.2, -11.8)], tone(c, 0.8), null, 1.1);   // queixo, boca aberta
  shape([P(1.2, -13.2), P(6.4, -13.8), P(5.6, -11.2)], '#5a140c', null, 0);
  shape([P(-1.4, -15.6), P(1.6, -17), P(4.4, -16), P(7, -14.6), P(6.6, -13.6), P(3.4, -13.4), P(1, -12.8), P(-1, -13)], c, null, 1.2);
  oval(...P(2.6, -15), 0.85 * k, 0.7 * k, OUT); pen([P(1, -16.4), P(3.8, -15.8)], dk, 1); shape([P(5, -13.6), P(6, -13.6), P(5.4, -12.2)], '#fff6dc', null, 0.5);
  spit(P(5.6, -12.2));
}
// Braseiro de bronze com brasas, no convés
function brazier(x, y, z, k) {
  const [a, b] = at(x, y, z), t = b - 5.5 * k;
  shape([[a - 1.4 * k, b], [a + 1.4 * k, b], [a + 4 * k, t], [a - 4 * k, t]], BRONZE_EG, () => oval(a + 3 * k, b - 2.6 * k, 2 * k, 5 * k, 'rgba(40,16,20,.34)'), 1.5);
  oval(a, t, 4.2 * k, 1.6 * k, '#8a5526', 1.2); oval(a, t, 3 * k, 1 * k, '#ff9530'); tongue([a, t + 0.4], 1.8 * k, 6 * k, -C * 1.5);
}
// Navio de fogo do Nilo: 0 casco alcatroado, naja de bronze e um braseiro · 1 maior, naja dourada com disco solar, dois braseiros e tablado na popa
function egFire(f, color) {
  const { tier, moving, shot, era } = f, four = era >= 4, five = era >= 5, g = FIRES[tier], h = hullOf({ ...g.hull, bow: [6, 6][tier], stern: [9, 8][tier], tail: [0.22, 0.34][tier] }), { L } = h, d = h.H - h.bul, items = [], put = (x, y, fn) => items.push([depth(x, y), fn]);
  water(h, moving);
  ctx.translate(0, loop(0) * 0.6);
  put(-4, 0, () => { const top = d + [37, 44][tier], head = nileSail(-4, d + [14, 17][tier], top, d, [24, 30][tier], five ? '#4a2b2b' : color, five ? [[0, 1]] : tier || four ? [[0, 0.22], [0.78, 1]] : [[0.36, 0.64]]); rope(head, at(-L * 0.82, 0, h.z(-0.82))); streamer([head[0], head[1]], 10, 4.4, color); if (four) sunOnSail(-4, d + (top - d) * 0.58, five); });
  if (four) put(L * 0.5, 0.1, () => foreSail(L * 0.5, d, [22, 27][tier], 14 + tier * 2, color, five));
  if (five) put(-L * 0.9, 0.1, () => sternFan(h, color));
  // IV e V: potes de fogo na amurada
  if (four) for (const u of five ? [-0.3, 0.02, 0.34] : [-0.2, 0.2]) for (const s of [1, -1]) put(L * u, s * h.w(u) * 0.92, () => brazier(L * u, s * h.w(u) * 0.86, h.H, 0.62));
  if (tier) for (const y of [-3.6, 3.6]) put(L * 0.34, y, () => brazier(L * 0.34, y, d, 1.05)); else put(L * 0.3, 0, () => brazier(L * 0.3, 0, d, 1));
  for (const [x, y] of tier ? [[1, 5.6], [1, -5.6], [-14, 5.4], [-14, -5.4]] : [[-1, 4.4], [-1, -4.4]]) put(x, y, () => jar(x, y, d));
  for (const y of tier ? [5, -5] : [4]) put(L * 0.58, y, () => nile(L * 0.56, y * 0.8, d, color, { arm: () => at(L * 0.7, y * 0.3, d + 7 + (moving ? 0 : loop(0.2))) }));
  if (!tier) put(-L * 0.66, 0, () => nile(-L * 0.66, 0, h.z(-0.66) - 3, color, {}));
  else put(-L * 0.76, 0, () => deckFort(h, -0.9, -0.6, 6, true, color, z => nile(-L * 0.75, 0, z, color, {})));
  const head = () => { const b = at(L * 0.92, 0, h.z(0.92) - 1); cobra(b[0], b[1], tier ? 1.25 : 1.05, tier ? GOLD : BRONZE_EG, !!tier, shot); };
  if (four && S < 0) ram(h, five);
  if (S < -0.3) head();
  const row = s => oars(h, s, g.oars, -0.5, 0.36, moving, 8 + tier);
  vessel(h, { wood: g.wood, rim: tier || five ? GOLD : four ? BRONZE_EG : '#8a5c38', gold: !!tier || five, color, band: tier ? [0.56, 0.72] : [0.6, 0.84], rows: [0.26, 0.44] }, items, {
    far: s => { if (!sternOn()) rudder(h, s); row(s); },
    near: (s, r) => { eye(h, s, r); if (Math.abs(C) <= 0.05) row(s); },
    near2: s => { row(s); rudder(h, s); },
  });
  if (sternOn()) for (const s of [-1, 1]) rudder(h, s);
  curlBack(L, h.z(-1) - 1, [0.8, 0.95][tier], !!tier || five);
  if (four && S >= 0) ram(h, five);
  if (S >= -0.3) head();
}
// Quiosque: quatro colunas douradas e teto de linho na cor do time
function kiosk(x0, x1, y, z, H, color) {
  const t = z + H, cols = [[x0, -y], [x1, -y], [x0, y], [x1, y]].sort((a, b) => depth(...a) - depth(...b));
  cols.forEach(([a, b]) => post(a, b, z, t, 1.5, GOLD));
  shape([at(x0 - 1.5, -y - 1.5, t), at(x1 + 1.5, -y - 1.5, t), at(x1 + 1.5, y + 1.5, t), at(x0 - 1.5, y + 1.5, t)], color, () => pen([at(x0 - 1.5, 0, t), at(x1 + 1.5, 0, t)], GOLD, 1.8), 1.6);
}
// Transporte do Nilo: 0 barcaça a remo e vela · 1 cargueiro com abrigo de linho na popa · 2 barcaça real com quiosque e tablado na proa
function egCargo(f, color) {
  const { tier, moving, load, era } = f, four = era >= 4, five = era >= 5, g = CARGOS[tier], h = hullOf({ ...g.hull, bow: [7, 7, 8][tier], stern: [9, 9, 10][tier], tail: [0.22, 0.34, 0.38][tier] }), { L } = h, d = h.H - h.bul, k = [1, 1.12, 1.28][tier], items = [], put = (x, y, fn) => items.push([depth(x, y), fn]);
  const wood = ['#b07a45', '#9a6638', '#84552f'][tier], gold = tier === 2 || five;
  water(h, moving);
  ctx.translate(0, loop(0) * 0.6);
  HOLD[tier].slice(0, load).forEach(([x, y], i) => put(x, y * k, () => nile(x, y * k, d, color, { cloth: i % 3 === 2 ? color : LINEN })));
  if (!load) for (const x of [[-11, 11], [-11, 14], [-13, 17]][tier]) put(x, 0, () => beam([at(x, -h.B * 0.75, d + 1), at(x, h.B * 0.75, d + 1)], 1.8, '#a97c4c'));
  put(0, 0, () => { const top = d + [39, 46, 54][tier], head = nileSail(0, d + [15, 18, 21][tier], top, d, [30, 38, 46][tier], color, five ? [[0, 1]] : gold ? [[0, 0.14], [0.43, 0.57], [0.86, 1]] : tier || four ? [[0, 0.22], [0.78, 1]] : [[0.36, 0.64]]); if (four) sunOnSail(0, d + (top - d) * 0.58, five); rope(head, at(L * 0.82, 0, h.z(0.82))); rope(head, at(-L * 0.82, 0, h.z(-0.82))); streamer([head[0], head[1]], 9 + tier, 4.4, color);
    if (tier === 2) { const p = at(0, 0, top + 7); oval(p[0], p[1], 2.4, 2.4, GOLD, 1); } });
  if (four) put(L * 0.5, 0.1, () => foreSail(L * 0.5, d, [24, 28, 32][tier], 16 + tier * 3, color, five));
  if (five) put(-L * 0.94, 0.2, () => sternFan(h, color));
  if (!tier) put(-L * 0.66, 0, () => nile(-L * 0.66, 0, h.z(-0.66) - 3, color, {}));
  else put(-L * 0.76, 0, () => deckFort(h, -0.92, -0.62, tier === 2 ? 8 : 5, gold, color, z => { nile(-L * 0.76, 0, z, color, {}); kiosk(-L * 0.88, -L * 0.66, h.B * 0.4, z, 15, color); }));
  if (tier === 2) put(L * 0.74, 0, () => deckFort(h, 0.62, 0.86, 5, true, color, z => nile(L * 0.73, 0, z, color, {})));
  if (four && S < 0) ram(h, five);
  const reach = 8 + tier, row = s => oars(h, s, g.oars, -0.46, 0.44, moving, reach);
  vessel(h, { wood, rim: gold ? GOLD : four ? BRONZE_EG : '#8a5c38', gold, color, band: gold ? [0.56, 0.74] : [0.62, 0.8], rows: [0.24, 0.42] }, items, {
    far: s => { if (!sternOn()) rudder(h, s); row(s); },
    near: (s, r) => { eye(h, s, r); if (four) shields(h, s, r, five ? 6 : 4, -0.5, 0.4, color); if (Math.abs(C) <= 0.05) row(s); },
    near2: s => { row(s); rudder(h, s); },
  });
  if (sternOn()) for (const s of [-1, 1]) rudder(h, s);
  curlBack(L, h.z(-1) - 1, [0.85, 1, 1.15][tier], gold);
  if (four && S >= 0) ram(h, five);
  lotus(L * 0.98, h.z(1) - 1, [0.85, 1, 1.15][tier], gold);
}

// ---------- quadros ----------
export const ART = { fishboat: fishBoat, galley, siegeship: siegeShip, transport: cargoShip, fireship: fireShip };
// Altura da barra de vida, acima do mastro
export function shipBar(u, era) {
  const f = frameOf(u, era);
  return f.tier !== undefined ? { galley: [52, 56, 65], siegeship: [55, 62], transport: [56, 62, 70], fireship: [54, 61] }[f.type][f.tier] : f.era < 3 ? 30 : f.sails ? 50 : 43;
}
const shown = new WeakMap(), alike = new Map();   // unidade -> chave da última imagem; e a última de cada tipo, time e direção
const EG_SHIPS = { fishboat: egFish, galley: egGalley, transport: egCargo, fireship: egFire, siegeship: egSiege };
const BOX = { fishboat: [46, 54, 46, 26], galley: [62, 78, 62, 36], siegeship: [66, 80, 66, 40], transport: [76, 90, 76, 46], fireship: [66, 80, 66, 40] };
function frameOf(u, era) {
  const moving = !!u.walking, n = moving ? 8 : 6, dir = headingOf(u), phase = Math.floor(((G.time * (moving ? 0.85 : 0.36) + (u.id || 0) * 0.37) % 1 + 1) % 1 * n) / n;
  const f = { type: u.type, dir, phase, moving };
  if (u.type === 'fishboat') { const on = t => cityOn(u.team, t); Object.assign(f, { era: era >= 5 ? 5 : era >= 4 ? 4 : era >= 3 ? 3 : 2, nets: on('nets'), wide: on('hull'), sails: on('sails'), trawl: on('trawl'), fish: Math.min(4, Math.ceil((u.carry || 0) / 6)), fishing: u.bs === 'fish' }); }
  else f.tier = u.tier ?? shipTier(u.team, u.type);
  if (u.type === 'transport') { const n = u.cargo ? u.cargo.length : 0, room = HOLD[f.tier].length; f.load = Math.min(room, Math.ceil(n / TRANSPORT.tiers[f.tier].cap * room)); }
  if (u.type === 'siegeship') f.stage = u.attackAnim > 0 ? 2 : u.cooldown > 1 ? 1 : 0;
  if (u.type === 'fireship') f.shot = u.attackAnim > 0 || (u.cooldown || 0) > 0;
  if (u.type === 'galley') Object.assign(f, { shot: u.attackAnim > 0 || (u.cooldown || 0) > 0.9, aiming: u.state === 'attack' || u.attackAnim > 0 || (u.cooldown || 0) > 0 });
  if (EG_SHIPS[u.type] && (u.egypt ?? G.civ?.[u.team] === 'egypt')) f.egy = 1;
  if (u.type === 'fireship' && !f.egy && u.look !== 'bizantinos') f.fr = 1;
  if (!f.egy && u.type !== 'fishboat') f.era = clamp(era || (u.type === 'siegeship' ? 4 : 3), 2, 5);
  if (f.egy) f.era = clamp(era || (u.type === 'siegeship' ? 4 : 3), 2, 5);
  if (f.egy && u.type === 'siegeship') f.aiming = u.state === 'attack' || u.attackAnim > 0 || (u.cooldown || 0) > 0;
  return f;
}
// Chamado pelo drawUnit sem transformação: (sx, sy) = ponto do barco na água, na tela
export function drawShip(u, era, sx, sy) {
  const f = frameOf(u, era), z = cam.zoom, flash = u.hitFlash > 0, color = flash ? '#ffffff' : TEAM_COLORS[u.team];
  const paint = () => {
    near = z >= 0.6; ph = f.phase; aim(f.dir / DIRS * TAU);
    ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); ctx.lineJoin = ctx.lineCap = 'round';
    try { (f.egy ? EG_SHIPS : ART)[f.type](f, color); } finally { ctx.restore(); }
  };
  if (!style.cache || ctx.canvas !== canvas) return paint();   // ícones: direto
  // Muitos navios virando juntos: quem não cabe no tempo deste quadro repete a imagem anterior dele
  // (ou a de um navio igual a ele, na mesma direção)
  const kin = [u.team, f.type, f.tier, f.dir, f.egy].join('|'), key = drawCached('ship|' + u.team + (flash ? '!' : '') + Object.values(f).join(), '', [sx, sy], BOX[f.type], paint, shown.get(u) || alike.get(kin));
  if (key) { shown.set(u, key); if (!flash) alike.set(kin, key); }
}
