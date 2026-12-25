// =====================================================================
// PLATÔS, PAREDÕES E RAMPAS no padrão das rochas e das construções:
// contorno fino, luz da esquerda, pedra em blocos, capim caindo no beiral.
// O mapa guarda o relevo em casas (G.rel), que em diagonal formam uma escadinha. Aqui o contorno
// de cada platô vira uma curva só, sempre DENTRO das casas de paredão (que ninguém pisa): por onde
// se anda, altura e colisão não mudam. Encostado numa rampa ou na beira do mapa, segue a casa exata.
// Espaço: px do zoom 1 a partir do canto (0, 0) do mapa. O relevo não muda na partida, então o
// desenho fica guardado em blocos: camada 0 = atrás dos topos (paredão, trilha), 1 = por cima (beira).
// Quem monta a cena é relief.js. O desenho antigo segue em relief-old.js (Debug vitrine).
// =====================================================================
import { MAP_SIZE as N } from '../config.js';
import { G, cam, view } from '../state.js';
import { worldToScreen } from '../camera.js';
import { REL_H, cornerH, flatLevel, isRamp } from '../relief.js';
import { ctx, setContext } from './draw.js';
import { groundAt, groundStats } from './ground.js';
import { rng, seedOf } from './materials.js';
import { free } from './cache.js';
import { OUT, lerp, shape, pen, oval, tone, trace, bush } from './build-kit.js';

const SUB = 4, ROCK = ['#a89a84', '#9c8f7c', '#b0a592', '#97886f'], GAP = '#3b3029', EARTH = '#77593a', BLOCK = 512;
const at = (x, y, h = 0) => [(x - y) * 32, (x + y) * 16 - h * REL_H];
const old = i => G.oldRelief?.has(i);                        // Debug vitrine: casas que ficam com o desenho antigo
const relAt = (x, y) => x < 0 || y < 0 || x >= N || y >= N || old(y * N + x) ? 0 : G.rel[y * N + x];
const high = (x, y, lvl) => { const r = relAt(x, y); return lvl === 1 ? flatLevel(r) >= 1 || r >= 9 : flatLevel(r) === 2; };
const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const turf = (x, y, k = 1) => hex(groundAt(x, y).c.map(v => v * k));

// ---------- contorno ----------
// Voltas do nível, com o platô à direita de quem anda. Ponto: x, y, nx, ny (para fora), hb (altura do que
// está embaixo) e ramp (encosta numa rampa)
function outline(lvl) {
  const from = new Map(), key = (x, y) => y * (N + 1) + x, loops = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!high(x, y, lvl)) continue;
    [[x, y, x + 1, y, 0, -1, 3, 2], [x + 1, y, x + 1, y + 1, 1, 0, 0, 3], [x + 1, y + 1, x, y + 1, 0, 1, 1, 0], [x, y + 1, x, y, -1, 0, 2, 1]].forEach(([ax, ay, bx, by, nx, ny, ca, cb]) => {
      const X = x + nx, Y = y + ny;
      if (high(X, Y, lvl)) return;
      const r = relAt(X, Y), h = isRamp(r) ? cornerH(Y * N + X) : null, f = Math.max(0, flatLevel(r));
      const e = { ax, ay, bx, by, nx, ny, cell: y * N + x, h0: h ? h[ca] : f, h1: h ? h[cb] : f, ramp: !!h, edge: X < 0 || Y < 0 || X >= N || Y >= N };
      const k = key(ax, ay); from.set(k, [...(from.get(k) || []), e]);
    });
  }
  for (const list of from.values()) for (const first of list) {
    if (first.used) continue;
    const pts = [];
    for (let e = first; e && !e.used;) {
      e.used = true;
      for (let k = 0; k < SUB; k++) { const t = k / SUB; pts.push({ x: lerp(e.ax, e.bx, t), y: lerp(e.ay, e.by, t), hb: lerp(e.h0, e.h1, t), ramp: e.ramp, pin: e.edge || (e.ramp && lerp(e.h0, e.h1, t) > lvl - 0.55) }); }
      const next = (from.get(key(e.bx, e.by)) || []).filter(q => !q.used);
      e = next.find(q => q.cell === e.cell) || next[0];
    }
    loops.push(soften(pts, lvl));
  }
  return loops;
}
function soften(p, lvl) {
  const n = p.length, q = (i) => p[((i % n) + n) % n], G5 = [0.16, 0.15, 0.13, 0.1, 0.07, 0.04, 0.015], sum = G5[0] + 2 * G5.slice(1).reduce((a, b) => a + b);
  const s = p.map((_, i) => { let x = 0, y = 0; for (let k = -6; k <= 6; k++) { const w = G5[Math.abs(k)] / sum, o = q(i + k); x += o.x * w; y += o.y * w; } return [x, y]; });
  const S = i => s[((i % n) + n) % n];
  const out = p.map((o, i) => {
    let near = 5; for (let k = -4; k <= 4; k++) if (q(i + k).pin || (k <= 0 && q(i + k - 1).pin)) near = Math.min(near, Math.abs(k));
    const w = near / 5, a = S(i - 1), b = S(i + 1), tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, nx = ty / l, ny = -tx / l;
    const wob = Math.sin(s[i][0] * 2.3 + s[i][1] * 1.1 + lvl) * 0.06 + Math.sin(s[i][0] * 0.9 - s[i][1] * 3.1) * 0.05, d = 0.3 + wob;
    return { ...o, x: lerp(o.x, s[i][0] - nx * d, w), y: lerp(o.y, s[i][1] - ny * d, w) };
  });
  out.forEach((o, i) => { const a = out[(i - 1 + n) % n], b = out[(i + 1) % n], tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1; o.nx = ty / l; o.ny = -tx / l; });
  return out;
}

// ---------- peças ----------
let R = Math.random;
const some = (a, b) => a + (b - a) * R();
function glow(x, y, r, c, a) {   // mancha que se desfaz
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.5);
  const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.55, `rgba(${c},${a * 0.8})`); g.addColorStop(1, `rgba(${c},0)`);
  ctx.fillStyle = g; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore();
}
function boulder(x, y, w, h, k = 1) {
  const U = (u, v) => [x + u * w + (v > 0.1 ? some(-0.05, 0.05) * w : 0), y - v * h], S = [U(-1, 0), U(-0.92, 0.5), U(-0.5, 0.9), U(0.1, 1), U(0.7, 0.74), U(1, 0.1), U(0.5, -0.2), U(-0.4, -0.22)], a = U(-0.25, 0.58), b = U(0.4, 0.46), c = tone(ROCK[(R() * 4) | 0], k);
  shape(S, tone(c, 0.9), () => {
    const f = (p, m) => shape(p, tone(c, m), null, 0);
    f([S[0], S[1], S[2], a, S[7]], 1.08); f([S[2], S[3], S[4], b, a], 1.26); f([a, b, S[6], S[7]], 0.92); f([b, S[4], S[5], S[6]], 0.66);
    pen([S[2], a, b, S[4]], 'rgba(255,248,226,.5)', 0.8);
  }, 1.9);
}
function tuft(x, y, c, k = 1) { for (const [d, l] of [[-2.2, 4], [-0.6, 6], [1, 5], [2.4, 3.6]]) pen([[x + d * 0.6 * k, y], [x + d * 1.5 * k, y - l * k]], c, 1.2); }

// Paredão: blocos de pedra em fiadas tortas, terra e capim no beiral
function cliff(p) {
  const T = p.map(o => at(o.x, o.y, o.ht)), H = p.map(o => (o.ht - o.hb) * REL_H), acc = [0];
  for (let i = 1; i < T.length; i++) acc.push(acc[i - 1] + Math.hypot(T[i][0] - T[i - 1][0], (T[i][1] - T[i - 1][1]) * 0.8));
  const len = acc[acc.length - 1];
  const spot = s => { let i = 1; while (i < acc.length - 1 && acc[i] < s) i++; const t = Math.max(0, Math.min(1, (s - acc[i - 1]) / (acc[i] - acc[i - 1] || 1))), j = i - 1; return { x: lerp(T[j][0], T[i][0], t), y: lerp(T[j][1], T[i][1], t), h: lerp(H[j], H[i], t), nx: lerp(p[j].nx - p[j].ny, p[i].nx - p[i].ny, t) }; };
  const V = (s, v) => { const q = spot(s); return [q.x, q.y + q.h * v]; };
  const F = T.map((t, i) => [t[0], t[1] + H[i]]), e = T.length - 1;
  trace([...T, ...F.slice().reverse()]); ctx.fillStyle = GAP; ctx.fill();
  pen([...(p[0].tip ? [T[0]] : []), ...F, ...(p[e].tip ? [T[e]] : [])], OUT, 2.4);   // contorno sem riscar a emenda entre dois trechos
  // rocha: lascas de larguras bem diferentes, com a fenda entre elas inclinada (bloco igual ao vizinho vira muro de pedreiro)
  const cracks = [[0, 0]];
  for (let s = 0; s < len;) { let w = R() < 0.3 ? some(8, 12) : some(15, 32); if (len - s - w < 9) w = len - s; s += w; cracks.push([s, s >= len - 0.1 ? 0 : some(-4.5, 4.5)]); }
  for (let n = 0; n < cracks.length - 1; n++) {
    const [s0, l0] = cracks[n], [s1, l1] = cracks[n + 1], w = s1 - s0, mid = spot((s0 + s1) / 2), k = lerp(1.1, 0.68, Math.max(0, Math.min(1, (mid.nx + 1.1) / 2.2)));
    const X = (u, v) => V(lerp(s0 + l0 * (v - 0.5) * 2 + 0.6, s1 + l1 * (v - 0.5) * 2 - 0.6, u), v);
    const c0 = ROCK[(R() * 4) | 0], split = mid.h < 15 || w < 12.5 ? null : some(0.36, 0.7), tilt = some(-0.13, 0.13);
    const part = (tl, tr, bl, br, out) => {   // alturas (0 a 1) dos quatro cantos
      const c = tone(c0, k * some(0.93, 1.07)), r = Math.min(0.2, 2.6 / w), m = some(0.3, 0.7);
      const top = [X(0, tl + 0.1), X(r, tl), X(m, lerp(tl, tr, m) + some(-0.05, 0.03)), X(1 - r, tr), X(1, tr + 0.1)], bot = [X(1, br - 0.1), X(1 - r, br), X(some(0.35, 0.65), lerp(bl, br, 0.5) + some(-0.03, 0.05)), X(r, bl), X(0, bl - 0.12)];
      if (out) for (const q of bot.slice(1, 4)) q[1] += out;
      const e = some(0.1, 0.2), A = X(some(0.2, 0.32), tl + e), B = X(some(0.6, 0.76), tr + e + 0.02), C = X(some(0.62, 0.8), br - some(0.06, 0.16)), D = X(some(0.12, 0.3), bl - some(0.04, 0.14));
      shape([...top, ...bot], c, () => {
        const f = (q, t) => shape(q, tone(c, t), null, 0);
        f([top[0], top[1], A, D, bot[3], bot[4]], 1.07); f([top[0], top[1], top[2], top[3], B, A], 1.24); f([top[3], top[4], bot[0], bot[1], C, B], 0.7); f([D, C, bot[1], bot[2], bot[3]], 0.84);
        pen([top[0], A, B, top[4]], 'rgba(255,248,226,.4)', 0.8);
        if (w > 17) { const q = lerp(0.35, 0.55, R()), g0 = lerp(tl, bl, 0.35), g1 = lerp(tl, bl, 0.8); pen([X(q, g0), X(q + some(-0.1, 0.1), (g0 + g1) / 2), X(q + some(-0.08, 0.14), g1)], 'rgba(40,28,22,.36)', 0.9); }
      }, 0);
    };
    if (!split) part(0.06, 0.06, 1.04, 1.04, 1.4);
    else { part(0.06, 0.06, split - tilt - 0.02, split + tilt - 0.02, 0); part(split - tilt + 0.02, split + tilt + 0.02, 1.04, 1.04, some(0.6, 2.4)); }
  }
  // pé mais escuro
  trace([...p.map((o, i) => V(acc[i], 0.72)), ...p.map((o, i) => V(acc[i], 1.06)).reverse()]); ctx.fillStyle = 'rgba(34,24,30,.2)'; ctx.fill();
  // beiral: terra e capim em gomos, da cor do chão de cima
  const lobes = [], hang = v => Math.min(1, spot(v).h / 14);
  for (let s = 0; s < len;) { let w = some(6, 12); if (len - s - w < 4) w = len - s; lobes.push([s, s + w, some(5.5, 9.5)]); s += w; }
  const skirt = (d, k) => { ctx.beginPath(); T.forEach((t, i) => i ? ctx.lineTo(t[0], t[1] - 2) : ctx.moveTo(t[0], t[1] - 2)); for (const [a, b, l] of lobes.slice().reverse()) { const e = spot(b), m = spot((a + b) / 2), f = spot(a); ctx.lineTo(e.x, e.y + (2.4 + d) * hang(b)); ctx.quadraticCurveTo(m.x, m.y + (l * k * 1.5 + d) * hang((a + b) / 2), f.x, f.y + (2.4 + d) * hang(a)); } ctx.closePath(); };
  const g = p[p.length >> 1], green = turf(g.x - g.nx * 0.4, g.y - g.ny * 0.4, 0.96);
  skirt(3.4, 1); ctx.fillStyle = tone(EARTH, 0.78); ctx.fill();
  skirt(0, 1); ctx.strokeStyle = tone(green, 0.45); ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = green; ctx.fill();
  for (const [a, b, l] of lobes) if (R() < 0.75) { const s = some(a + 1.5, b - 1.5), q = spot(s); pen([[q.x, q.y - 0.5], [q.x + some(-1, 1), q.y + l * 0.6 * hang(s)]], tone(green, R() < 0.5 ? 1.16 : 0.74), 1.1); }
}
// Pé do paredão: pedras caídas, moita e capim
function rubble(p) {
  for (const o of p) {
    if ((o.ht - o.hb) < 0.6 || o.ramp) continue;
    const r = R(); if (r > 0.42) continue;
    const [x, y] = at(o.x, o.y, o.hb), dx = some(-4, 4), dy = some(1.5, 5);
    if (r < 0.17) { oval(x + dx + 2, y + dy + 0.6, 6, 2.4, 'rgba(24,20,14,.28)'); boulder(x + dx, y + dy, some(3, 5.6), some(4, 7.5), 0.98); }
    else if (r < 0.23) bush(x + dx, y + dy, some(4, 5.6), tone(turf(o.x + o.nx, o.y + o.ny), 0.86));
    else tuft(x + dx, y + dy + 1, turf(o.x + o.nx, o.y + o.ny, R() < 0.5 ? 0.62 : 1.2));
  }
}
// Beira de trás: o platô esconde o paredão, então só a borda de capim conta que o chão acaba ali
function brink(p) {
  const T = p.map(o => at(o.x, o.y, o.ht));
  const c = turf(p[0].x - p[0].nx * 0.5, p[0].y - p[0].ny * 0.5, 0.5);
  pen(T, c, 2); pen(T.map(q => [q[0], q[1] + 1.7]), tone(c, 1.4), 1);
  p.forEach((o, i) => { const r = R(), [x, y] = T[i]; if (r < 0.5) tuft(x + some(-3, 3), y + 1.5, turf(o.x - o.nx, o.y - o.ny, r < 0.3 ? 0.55 : 1.12), 0.85); else if (r < 0.57) boulder(x, y + 2, some(3, 5), some(3.6, 6)); });
}

// ---------- rampas: três casas lado a lado viram uma subida só ----------
function ramps(lvl) {
  const out = [], lo = lvl === 1 ? 4 : 9, seen = new Set();
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const r = relAt(x, y);
    if (r < lo || r > lo + 3 || seen.has(y * N + x)) continue;
    const along = r - lo < 2, k = r - lo; let n = 0;                     // k: lado alto em +x, −x, +y, −y
    while (relAt(along ? x : x + n, along ? y + n : y) === r) { seen.add(along ? (y + n) * N + x : y * N + x + n); n++; }
    // W(a, t): a de lado (0..n), t subindo (0 = pé, 1 = topo)
    const W = (a, t) => along ? [k === 0 ? x + t : x + 1 - t, y + a] : [x + a, k === 2 ? y + t : y + 1 - t];
    out.push({ n, W, lo: lvl - 1, front: k === 1 || k === 3, S: (a, t) => { const w = W(a, t); return at(w[0], w[1], lvl - 1 + Math.max(0, Math.min(1, t))); } });
  }
  return out;
}
const DIRT = '150,122,80';
const inMap = h => { trace([at(0, 0, h), at(N, 0, h), at(N, N, h), at(0, N, h)]); ctx.clip(); };
function trail({ n, S, front, lo }) {   // terra pisada, do chão até o alto, e degraus de laje meio enterrados
  inMap(lo);
  for (let t = -1.1; t < 0; t += 0.25) { const [x, y] = S(n / 2 + Math.sin(t * 3) * 0.12, t); glow(x, y, 50 + t * 14, DIRT, 0.42 + t * 0.26); }
  if (!front) return;
  for (let t = 0; t <= 1.01; t += 0.14) for (const a of [0.24, 0.4, 0.6, 0.76]) { const [x, y] = S(n * a + some(-0.12, 0.12), t); glow(x, y, some(24, 31), DIRT, 0.42); }
  for (let i = 0; i < 26; i++) { const [x, y] = S(n * some(0.16, 0.84), some(-0.35, 1)); oval(x, y, some(0.8, 1.8), some(0.6, 1.1), R() < 0.6 ? 'rgba(84,62,36,.6)' : 'rgba(206,184,142,.6)'); }
  const slab = (a, t, w) => {   // laje solta, de contorno torto, com a frente aparecendo
    const top = Array.from({ length: 8 }, (_, i) => { const g = i / 8 * Math.PI * 2 + 0.35, r = some(0.74, 1.16), v = S(a + Math.cos(g) * w * r, t + Math.sin(g) * 0.115 * r); return [v[0], v[1] - 2]; }), c = tone(ROCK[(R() * 4) | 0], some(0.96, 1.08)), [x, y] = S(a, t);
    oval(x + 1.5, y + 3, w * 34, w * 34 * 0.42, 'rgba(54,38,20,.32)');
    shape(top.map(v => [v[0], v[1] + 3]), tone(c, 0.62), null, 2.2); shape(top, tone(c, 1.1), () => pen(top.slice(4, 7).map(v => [v[0] + 0.8, v[1] + 0.9]), 'rgba(255,250,232,.5)', 0.9), 1.6);
  };
  [0.93, 0.66, 0.39, 0.12].forEach((t, i) => { for (let a = n * (i % 2 ? 0.27 : 0.34) + some(-0.08, 0.08); a < n * 0.76;) { const w = some(0.2, 0.33); slab(a, t + some(-0.05, 0.05), w); a += w + some(0.36, 0.6); } });
}
function mouth({ n, S, W, front, lo }) {   // por cima dos topos: trilha que continua e pedras que marcam a entrada
  ctx.save(); inMap(lo + 1);
  for (let t = 1.05; t < 2; t += 0.25) { const [x, y] = S(n / 2, t); glow(x, y, 50 - (t - 1) * 18, DIRT, 0.4 - (t - 1) * 0.24); }
  ctx.restore();
  const stones = front ? [[-0.12, 1.02, 0.8], [n + 0.12, 1.02, 0.8], [-0.16, -0.06, 1.15], [n + 0.16, -0.06, 1.15]] : [[-0.42, 0.62, 0.9, 1], [n + 0.42, 0.62, 0.9, 1]];
  for (const [a, t, k, up] of stones.sort((p, q) => S(p[0], p[1])[1] - S(q[0], q[1])[1])) {
    const w = W(a, t), [x, y] = up ? at(w[0], w[1], lo + 1) : S(a, t); oval(x + 4, y + 2, 12 * k, 4.6 * k, 'rgba(24,20,14,.3)');
    boulder(x + 5 * k, y + 1, 5.5 * k, 8 * k); boulder(x - 2 * k, y + 2.5, 7.5 * k, 13 * k); boulder(x + 3 * k, y + 5 * k, 4 * k, 5 * k);
  }
}

// ---------- montagem ----------
let built = null;
function plan() {
  if (built && built.rel === G.rel && built.gen === groundStats.gen) return built;
  if (built) built.done.forEach(e => free(e.c));
  built = { rel: G.rel, gen: groundStats.gen, tops: [], items: new Map(), done: new Map(), px: 0 };
  for (const lvl of [1, 2]) {
    const loops = outline(lvl), path = new Path2D(), add = (layer, z, pts, m, draw) => {
      const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), b = [Math.min(...X) - m, Math.min(...Y) - m, Math.max(...X) + m, Math.max(...Y) + m], it = { z, b, draw, seed: seedOf(Math.round(pts[0][0]), Math.round(pts[0][1]), layer * 7 + lvl) };
      for (let j = Math.floor(b[1] / BLOCK); j <= Math.floor(b[3] / BLOCK); j++) for (let i = Math.floor(b[0] / BLOCK); i <= Math.floor(b[2] / BLOCK); i++) { const k = `${lvl},${layer},${i},${j}`; if (!built.items.has(k)) built.items.set(k, []); built.items.get(k).push(it); }
    };
    for (const loop of loops) {
      loop.forEach((o, i) => { o.ht = lvl; const [x, y] = at(o.x, o.y, lvl); i ? path.lineTo(x, y) : path.moveTo(x, y); }); path.closePath();
      const n = loop.length, kind = o => o.ht - o.hb < 0.02 ? 0 : o.nx + o.ny > 0.04 ? 1 : 2;   // 0 emenda com a rampa, 1 paredão à vista, 2 beira de trás
      let s0 = loop.findIndex((o, i) => kind(o) !== kind(loop[(i + n - 1) % n])); if (s0 < 0) s0 = 0;
      for (let i = 0; i < n;) {
        const k = kind(loop[(s0 + i) % n]); let e = i; while (e < n && kind(loop[(s0 + e) % n]) === k) e++;
        const run = Array.from({ length: e - i + 1 }, (_, j) => loop[(s0 + i + j) % n]);
        if (k) {
          run[0] = { ...run[0], tip: true }; run[run.length - 1] = { ...run[run.length - 1], tip: true };
          const T = run.map(o => at(o.x, o.y, lvl)), F = run.map(o => at(o.x, o.y, o.hb));
          // sombra no chão: colada no pé; do lado direito (longe da luz) é mais larga
          if (k === 1) add(0, -1e9, F, 40, () => { for (const [w, a] of [[22, 0.09], [13, 0.12], [6, 0.16]]) pen(F.map((q, j) => [q[0] + Math.max(0, run[j].nx - run[j].ny) * w * 0.35, q[1] + 1]), `rgba(20,22,10,${a})`, w); });
          else { add(0, -1e9, T, 30, () => { for (const [w, a] of [[26, 0.07], [14, 0.1]]) pen(T.map((q, j) => [q[0] + Math.max(0, run[j].nx - run[j].ny) * 5, q[1]]), `rgba(20,22,10,${a})`, w); }); }
          for (let j = 0; j < run.length - 1; j += 16) {
            const part = run.slice(j, run.length - j <= 22 ? run.length : j + 17), pts = [...T.slice(j, j + part.length), ...F.slice(j, j + part.length)], z = part.reduce((s, o) => s + (o.x + o.y) * 16, 0) / part.length;
            if (k === 1) { add(0, z, pts, 16, () => cliff(part)); add(0, z + 0.5, pts, 20, () => rubble(part)); } else add(1, z, pts, 16, () => brink(part));
            if (part.length !== 17) break;
          }
        }
        i = e;
      }
    }
    for (const r of ramps(lvl)) {
      const c = [[-0.5, -1.4], [r.n + 0.5, -1.4], [r.n + 0.5, 2.2], [-0.5, 2.2]].map(q => r.S(...q));
      add(0, -1e8, c, 40, () => trail(r)); add(1, c[0][1], c, 40, () => mouth(r));
    }
    built.tops[lvl] = path;
  }
  for (const list of built.items.values()) list.sort((a, b) => a.z - b.z);
  return built;
}

// Topos do nível na tela (recorte do chão e da névoa)
export function topsPath(lvl) {
  const path = new Path2D(), [ox, oy] = worldToScreen(0, 0), z = cam.zoom;
  path.addPath(plan().tops[lvl], new DOMMatrix([z, 0, 0, z, ox, oy]));
  return path;
}

const STEPS = [0.3, 0.42, 0.6, 0.85, 1.2, 1.7, 2.4];
let frame = 0;
function bake(key, i, j, s) {
  const c = document.createElement('canvas'); c.width = c.height = Math.ceil(BLOCK * s);
  const g = c.getContext('2d'), saved = ctx; setContext(g);
  g.scale(s, s); g.translate(-i * BLOCK, -j * BLOCK); g.lineJoin = g.lineCap = 'round';
  try { for (const it of plan().items.get(key)) { R = rng(it.seed); g.save(); it.draw(); g.restore(); } } finally { setContext(saved); }
  return c;
}
export function drawCliffs(lvl, layer) {
  const p = plan(), z = cam.zoom, want = z * view.dpr, s = STEPS.find(v => v >= want * 0.96) || 2.4, [ox, oy] = worldToScreen(0, 0), t0 = performance.now();
  if (lvl === 1 && !layer) frame++;
  for (let j = Math.floor(-oy / z / BLOCK); j <= Math.floor((view.h - oy) / z / BLOCK); j++) for (let i = Math.floor(-ox / z / BLOCK); i <= Math.floor((view.w - ox) / z / BLOCK); i++) {
    const key = `${lvl},${layer},${i},${j}`;
    if (!p.items.has(key)) continue;
    let e = p.done.get(key);
    // zoom novo: usa o bloco que já existe até sobrar tempo no quadro para refazer
    if (!e || (e.s !== s && performance.now() - t0 < 4)) { if (e) { p.px -= e.c.width ** 2; free(e.c); } e = { s, c: bake(key, i, j, s) }; p.px += e.c.width ** 2; p.done.set(key, e); }
    e.used = frame;
    ctx.drawImage(e.c, ox + i * BLOCK * z, oy + j * BLOCK * z, BLOCK * z, BLOCK * z);
  }
  if (p.px > 2.4e7) for (const [k, e] of [...p.done].sort((a, b) => a[1].used - b[1].used)) { if (p.px < 1.8e7 || e.used >= frame - 1) break; p.px -= e.c.width ** 2; p.done.delete(k); free(e.c); }
}
