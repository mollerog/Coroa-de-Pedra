// =====================================================================
// DESENHO DAS SERRAS E RAVINAS (dados em ../serra.js)
// Cada serra ou fenda é pintada uma vez numa imagem (em px do zoom 1) quando aparece na tela.
// A montanha é um campo de altura pintado ponto a ponto e cortado em fatias por profundidade,
// para a tropa passar na frente e atrás.
// =====================================================================
import { MAP_SIZE as N } from '../config.js';
import { G, cam, view } from '../state.js';
import { worldToScreen } from '../camera.js';
import { OUT, tone, bush } from './build-kit.js';
import { groundAt, groundStats } from './ground.js';
import { drawResourceCached } from './sprites.js';

let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const some = (a, b) => a + (b - a) * rnd();
const at = (x, y) => y * N + x;
const iso = (x, y) => [(x - y) * 32, (x + y) * 16];   // px do zoom 1

// ---------- contorno suave de uma máscara (em casas) ----------
function loops(m) {
  const from = new Map(), key = (x, y) => y * (N + 1) + x, out = [];
  const on = (x, y) => x >= 0 && y >= 0 && x < N && y < N && m[at(x, y)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!on(x, y)) continue;
    for (const [ax, ay, bx, by, nx, ny] of [[x, y, x + 1, y, 0, -1], [x + 1, y, x + 1, y + 1, 1, 0], [x + 1, y + 1, x, y + 1, 0, 1], [x, y + 1, x, y, -1, 0]]) {
      if (on(x + nx, y + ny)) continue;
      const k = key(ax, ay); from.set(k, [...(from.get(k) || []), { ax, ay, bx, by }]);
    }
  }
  for (const list of from.values()) for (const first of list) {
    let p = [];
    for (let e = first; e && !e.used;) { e.used = true; p.push([e.ax, e.ay]); e = (from.get(key(e.bx, e.by)) || []).find(q => !q.used); }
    if (p.length < 4) continue;
    for (let pass = 0; pass < 4; pass++) p = p.map((a, i) => { const b = p[(i + 1) % p.length], c = p[(i + p.length - 1) % p.length]; return [(2 * a[0] + b[0] + c[0]) / 4, (2 * a[1] + b[1] + c[1]) / 4]; });
    out.push(p.map(([x, y]) => [x + 0.18 * Math.sin(x * 2.9 + y * 1.7) + 0.1 * Math.sin(y * 5.3), y + 0.18 * Math.sin(y * 3.1 - x * 1.3) + 0.1 * Math.sin(x * 4.7)]));
  }
  return out;
}
const path = (ctx, ls, dx = 0, dy = 0) => { ctx.beginPath(); for (const l of ls) { l.forEach(([x, y], i) => i ? ctx.lineTo(x + dx, y + dy) : ctx.moveTo(x + dx, y + dy)); ctx.closePath(); } };
const dot = (ctx, x, y, rx, ry, color, w = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); if (w) { ctx.strokeStyle = OUT; ctx.lineWidth = w; ctx.stroke(); } ctx.fillStyle = color; ctx.fill(); };

// pedra solta: facetas, luz da esquerda
function rock(ctx, x, y, r, c = '#a89a84') {
  const p = [[-r, 0], [-r * 0.7, -r * 0.65], [-r * 0.1, -r * 0.95], [r * 0.65, -r * 0.6], [r, 0], [r * 0.4, r * 0.25], [-r * 0.5, r * 0.22]].map(([a, b]) => [x + a, y + b]);
  ctx.beginPath(); p.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath();
  ctx.strokeStyle = OUT; ctx.lineWidth = Math.max(1, r * 0.18); ctx.stroke(); ctx.fillStyle = c; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = tone(c, 0.72); ctx.fillRect(x + r * 0.15, y - r, r, r * 1.4);
  ctx.fillStyle = tone(c, 1.22); ctx.fillRect(x - r, y - r, r * 0.9, r * 0.45);
  ctx.restore();
}

// ---------- ravina (no chão) ----------
// contorno reamostrado e quebrado, para a borda parecer rocha partida
function jag(loop) {
  const out = [];
  loop.forEach((a, i) => {
    const b = loop[(i + 1) % loop.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 0.42));
    for (let k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  });
  return out.map(([x, y]) => [x + 0.16 * (hash(x * 3, y * 3) - 0.5) * 2, y + 0.16 * (hash(y * 5, x * 5) - 0.5) * 2]);
}
const hash = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
function drawRavine(ctx, R) {
  const z = 1, D = 78, ls = R.loops.map(l => l.map(([x, y]) => iso(x, y))), seen = () => true;
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
  path(ctx, ls); ctx.strokeStyle = 'rgba(128,104,66,.40)'; ctx.lineWidth = 24 * z; ctx.stroke();
  ctx.strokeStyle = 'rgba(138,110,72,.85)'; ctx.lineWidth = 10 * z; ctx.stroke();
  path(ctx, ls); ctx.fillStyle = '#15100e'; ctx.fill(); ctx.clip();
  // paredes: uma coluna de pedra por trecho da borda, do fundo para a frente
  const cols = [];
  ls.forEach((l, li) => {
    const w = R.loops[li];
    for (let i = 0; i < l.length; i++) {
      const a = l[i], b = l[(i + 1) % l.length], A = w[i], B = w[(i + 1) % w.length];
      const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, dx = B[0] - A[0], dy = B[1] - A[1];
      if (dx - dy <= 0.001 || !(seen(a) || seen(b))) continue;   // só a parede do fundo aparece
      cols.push({ a, b, y: (a[1] + b[1]) / 2, h: hash(mx, my), lit: (dy - dx) / (Math.hypot(dx, dy) || 1), tilt: dy / (Math.hypot(dx, dy) || 1) });
    }
  });
  cols.sort((p, q) => p.y - q.y);
  const quad = (a, b, y0, y1, k0, color) => { ctx.beginPath(); ctx.moveTo(a[0], a[1] + y0); ctx.lineTo(b[0], b[1] + y0); ctx.lineTo(b[0] + k0, b[1] + y1); ctx.lineTo(a[0] + k0, a[1] + y1); ctx.closePath(); ctx.fillStyle = color; ctx.fill(); };
  for (const c of cols) {
    const base = c.tilt > 0.25 ? '#8a735a' : c.tilt < -0.25 ? '#b59a75' : '#a18766';
    const h1 = D * (0.18 + 0.12 * c.h), h2 = D * (0.46 + 0.2 * hash(c.h, 3)), h3 = D * (0.74 + 0.22 * hash(c.h, 7)), k = (c.h - 0.5) * 7 * z;
    quad(c.a, c.b, 0, D * 1.15, 0, '#231a15');
    quad(c.a, c.b, 0, h3, k, tone(base, 0.52));
    quad(c.a, c.b, 0, h2, k * 0.6, tone(base, 0.74));
    quad(c.a, c.b, 0, h1, 0, tone(base, 1.02 + 0.16 * c.h));
    ctx.strokeStyle = 'rgba(40,26,18,.75)'; ctx.lineWidth = 1.3 * z;
    ctx.beginPath(); ctx.moveTo(c.a[0], c.a[1] + h1); ctx.lineTo(c.b[0], c.b[1] + h1); ctx.stroke();
    if (c.h > 0.45) { ctx.beginPath(); ctx.moveTo(c.a[0], c.a[1] + 2 * z); ctx.lineTo(c.a[0] + k * 0.4, c.a[1] + h2); ctx.lineTo(c.a[0] + k, c.a[1] + h3); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,236,196,.4)'; ctx.beginPath(); ctx.moveTo(c.a[0], c.a[1] + 2.5 * z); ctx.lineTo(c.b[0], c.b[1] + 2.5 * z); ctx.stroke();
  }
  // escuridão subindo do fundo
  for (const [k, al] of [[0.62, 0.3], [0.86, 0.45], [1.1, 0.75]]) { path(ctx, ls, 0, D * k); ctx.fillStyle = `rgba(14,10,12,${al})`; ctx.fill(); }
  // pedras caídas e um fio de água lá embaixo
  seed = 41;
  for (const l of ls) for (let i = 0; i < l.length; i += 5) { const [x, y] = l[i], r = some(4, 9) * z, dx = some(-8, 8) * z; if (seen(l[i])) rock(ctx, x + dx, y + D * 1.03, r, '#4a3d34'); }
  path(ctx, ls, 0, D * 1.22); ctx.fillStyle = '#17242b'; ctx.fill();
  ctx.restore();
  // beiral: contorno firme, capim caindo e blocos soltos
  path(ctx, ls); ctx.strokeStyle = OUT; ctx.lineWidth = 2.4 * z; ctx.lineJoin = 'round'; ctx.stroke();
  for (let li = 0; li < ls.length; li++) for (let i = 0; i < ls[li].length; i++) {
    const p = ls[li][i]; if (!seen(p)) continue;
    const [x, y] = p, [wx, wy] = R.loops[li][i], h = hash(wx, wy);
    if (h < 0.3) { ctx.beginPath(); for (const [a, b] of [[-4, 6], [-1, 9], [3, 7]]) { ctx.moveTo(x + a * 0.6 * z, y - 2 * z); ctx.lineTo(x + a * z, y + b * z); } ctx.strokeStyle = h < 0.15 ? '#5d8f36' : '#456f2b'; ctx.lineWidth = 2.2 * z; ctx.stroke(); }
    else if (h > 0.88) rock(ctx, x + (h - 0.94) * 90 * z, y + 2 * z, (3 + (h - 0.88) * 60) * z);
  }
}

// ---------- montanha: relevo liso pintado ponto a ponto, na pedra e no capim do jogo ----------
const K = 1.25;   // pixels da imagem por px do zoom 1
// a pedra em blocos se repete: calculada uma vez num ladrilho, senão cada ponto custa 9 sorteios
const TILE = 256;
let stones = null;
function stoneTile(cw, ch) {
  const nx = Math.round(TILE / cw), ny = Math.round(TILE / ch), gap = new Float32Array(TILE * TILE), id = new Float32Array(TILE * TILE), n2 = new Float32Array(TILE * TILE);
  const wrap = (v, n) => ((v % n) + n) % n;
  for (let py = 0; py < TILE; py++) for (let px = 0; px < TILE; px++) {
    const qx = (px + (vnoise(px / 19, py / 19) - 0.5) * 12) * nx / TILE, qy = (py + (vnoise(px / 17 + 5, py / 17) - 0.5) * 10) * ny / TILE;
    const i = Math.floor(qx), j = Math.floor(qy); let d1 = 9, d2 = 9, who = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const wi = wrap(i + a, nx), wj = wrap(j + b, ny), d = Math.hypot(i + a + hash(wi, wj) - qx, j + b + hash(wj + 31, wi) - qy);
      if (d < d1) { d2 = d1; d1 = d; who = hash(wi + 7, wj + 3); } else if (d < d2) d2 = d;
    }
    const k = py * TILE + px; gap[k] = d2 - d1; id[k] = who; n2[k] = vnoise(px / 6.25, py / 6.25);
  }
  return { gap, id, n2, cw, ch };
}
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = t => t * t * (3 - 2 * t), fx = f(x - i), fy = f(y - j); return (hash(i, j) * (1 - fx) + hash(i + 1, j) * fx) * (1 - fy) + (hash(i, j + 1) * (1 - fx) + hash(i + 1, j + 1) * fx) * fy; };
const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const ROCKS = ['#54453c', '#766555', '#998873', '#b5a68d', '#cfc2a6'].map(rgb), SNOWS = ['#8f9bb5', '#b4bfd2', '#d6dce6', '#edeff0', '#fbfaf4'].map(rgb), INK = rgb(OUT);
function ramp(T, l) { const v = clamp((l - 0.22) / 0.66) * (T.length - 1), i = Math.min(T.length - 2, Math.floor(v)); return mixc(T[i], T[i + 1], ease(0.36, 0.64, v - i)); }   // tons chapados com passagem curta

function* paint(G0) {
  const { u0, u1, s0, s1, height, mult } = G0, TOP = 110 + 110 * mult, X0 = Math.floor(u0 * 32 * K), W = Math.ceil((u1 - u0) * 32 * K) + 1, Y0 = Math.floor((s0 * 16 - TOP) * K), Hh = Math.ceil((s1 - s0) * 16 * K + (TOP + 10) * K);
  const col = new Float32Array(W * Hh * 4), dep = new Float32Array(W * Hh).fill(-1), hgt = new Float32Array(W * Hh);
  const cw = 17 * K * (0.6 + 0.4 * mult), ch = 21 * K * mult * 1.4;
  stones ||= new Map();
  let T = stones.get(mult);
  if (!T) stones.set(mult, T = stoneTile(cw, ch));
  // chão por baixo do capim: lido em quartos de casa
  const grass = new Map(), grassAt = (x, y) => { const k = Math.floor(y * 4) * 4096 + Math.floor(x * 4); let g = grass.get(k); if (!g) grass.set(k, g = groundAt(x, y).c.slice()); return g; };
  for (let X = 0; X < W; X++) {
    if (X % 4 === 3) yield;
    const u = (X0 + X) / (32 * K);
    let top = Hh;
    for (let s = s1; s >= s0 && top > 0; s -= 1 / (16 * K)) {
      const x = (s + u) / 2, y = (s - u) / 2, h = height(x, y), Y = Math.round((s * 16 - h) * K) - Y0;
      if (Y >= top) continue;
      if (h <= 0.3) { top = Math.min(top, Y); continue; }
      const e = 0.13, hx = (height(x + e, y) - height(x - e, y)) / (2 * e), hy = (height(x, y + e) - height(x, y - e)) / (2 * e);
      const len = Math.hypot(hx, hy, 45), light = (0.66 * hx - 0.38 * hy + 0.65 * 45) / len, steep = Math.hypot(hx, hy) / 45;
      const n1 = vnoise(x * 1.7, y * 1.7), ledge = vnoise(x * 2.2 + 4, y * 2.2);
      for (let yy = Math.max(0, Y); yy < Math.min(top, Hh); yy++) {
        const px = X0 + X, py = Y0 + yy, t = ((py & 255) << 8) | (px & 255), n2 = T.n2[t];
        const gap = T.gap[t], id = T.id[t];
        let c = ramp(ROCKS, light + (id - 0.5) * 0.13 + (n2 - 0.5) * 0.07);
        const crack = (1 - ease(0.03, 0.13, gap)) * ease(0.55, 1.05, steep);
        c = mixc(c, INK, crack * 0.4 / mult);
        if (mult > 1) { c = mixc(c, ramp(ROCKS, light + 0.22), ease(0.55, 0.85, vnoise(px / (9 * K), py / (60 * K))) * 0.55); if (vnoise(px / (40 * K), (py + 12 * vnoise(px / (30 * K), 0) * K) / (9 * K)) > 0.72) c = mixc(c, INK, 0.08); }
        if (gap > 0.13 && gap < 0.24 && steep > 0.6 && (py % (21 * K)) < 7 * K) c = mixc(c, ROCKS[4], 0.2);   // quina clara do bloco
        const snowH = 68 * mult + 20 * (n1 - 0.5) + 8 * (n2 - 0.5);
        if (h > snowH) c = ramp(SNOWS, light + (n2 - 0.5) * 0.05);
        else if (h > snowH - 2.5) c = mixc(c, INK, 0.25);
        // capim do próprio chão subindo as encostas e nos degraus
        const green = h < 16 + 30 * (n1 - 0.3) + 8 * (n2 - 0.5) || (h < 50 * mult && steep < 0.62 && ledge > 0.56);
        if (green && h <= snowH) { const g = grassAt(x, y), k = 0.62 + 0.55 * clamp(light) + (n2 - 0.5) * 0.22 + (hash(px >> 1, py >> 1) - 0.5) * 0.12; c = [g[0] * k, g[1] * k, g[2] * k]; }
        const i = yy * W + X;
        col[i * 4] = c[0]; col[i * 4 + 1] = c[1]; col[i * 4 + 2] = c[2]; col[i * 4 + 3] = clamp(h / 9) * 255; dep[i] = s; hgt[i] = h;
      }
      top = Y;
    }
  }
  yield;
  // contorno fino: na silhueta e onde uma encosta passa na frente de outra
  const R = Math.round(1.5 * K), ink = new Float32Array(W * Hh);
  for (let y = R; y < Hh; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    if (dep[i] < 0 || hgt[i] < 9) continue;
    for (const j of [i - R * W, i - 1 - W, i + 1 - W]) if (dep[j] < 0) ink[i] = 1; else if (dep[i] - dep[j] > 0.85) ink[i] = Math.max(ink[i], 0.65);
  }
  for (let i = 0; i < W * Hh; i++) if (ink[i]) { const c = mixc([col[i * 4], col[i * 4 + 1], col[i * 4 + 2]], INK, ink[i]); col[i * 4] = c[0]; col[i * 4 + 1] = c[1]; col[i * 4 + 2] = c[2]; col[i * 4 + 3] = 255; }
  yield;
  // fatias por profundidade, para a tropa passar na frente e atrás
  const bands = new Map();
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (dep[i] < 0) continue; const k = Math.floor(dep[i]); let b = bands.get(k); if (!b) bands.set(k, b = { x0: x, x1: x, y0: y, y1: y, px: [] }); b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x); b.y0 = Math.min(b.y0, y); b.y1 = Math.max(b.y1, y); b.px.push(i); }
  return [...bands].map(([k, b]) => {
    const c = document.createElement('canvas'); c.width = b.x1 - b.x0 + 1; c.height = b.y1 - b.y0 + 2;
    const g = c.getContext('2d'), img = g.createImageData(c.width, c.height);
    for (const i of b.px) { const x = i % W - b.x0, y = (i - i % W) / W - b.y0; for (const yy of [y, y + 1]) { const o = (yy * c.width + x) * 4; if (yy === y || !img.data[o + 3]) for (let n = 0; n < 4; n++) img.data[o + n] = col[i * 4 + n]; } }
    g.putImageData(img, 0, 0);
    const uMid = (X0 + (b.x0 + b.x1) / 2) / (32 * K), sMid = k + 0.5;
    const left = (X0 + b.x0) / K, top = (Y0 + b.y0) / K, w = c.width / K, h = c.height / K;
    return { kind: 'pm', x: (sMid + uMid) / 2, y: (sMid - uMid) / 2, box: [left, top, w, h], draw: ctx => blit(ctx, c, left, top, w, h) };
  });
}


const blit = (ctx, c, x, y, w, h) => { const z = cam.zoom, [ox, oy] = worldToScreen(0, 0); ctx.drawImage(c, ox + x * z, oy + y * z, w * z, h * z); };
// retângulo em px do zoom 1 aparece na tela?
function onScreen([x, y, w, h]) {
  const z = cam.zoom, [ox, oy] = worldToScreen(0, 0);
  return ox + x * z < view.w && oy + y * z < view.h && ox + (x + w) * z > 0 && oy + (y + h) * z > 0;
}
function boxOfCells(cells, up, down) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const i of cells) { const [x, y] = iso(i % N, Math.floor(i / N)); x0 = Math.min(x0, x - 32); x1 = Math.max(x1, x + 32); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 32); }
  return [x0 - 40, y0 - up, x1 - x0 + 80, y1 - y0 + up + down];
}
const maskOf = cells => { const m = new Uint8Array(N * N); for (const i of cells) m[i] = 1; return m; };

function components() {
  const seen = new Uint8Array(N * N), list = [];
  for (let i0 = 0; i0 < N * N; i0++) {
    if (seen[i0] || !G.serra[i0]) continue;
    const h = G.serra[i0], cells = [i0]; seen[i0] = 1;
    for (let k = 0; k < cells.length; k++) {
      const x = cells[k] % N, y = (cells[k] - x) / N;
      for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        const j = at(a, b);
        if (a >= 0 && b >= 0 && a < N && b < N && !seen[j] && G.serra[j] === h) { seen[j] = 1; cells.push(j); }
      }
    }
    list.push({ h, cells });
  }
  return list;
}

// Relevo de uma montanha: picos sorteados dentro das casas dela, cortados na borda
function shapeOf({ h: casas, cells }) {
  const m = maskOf(cells), mult = casas / 3, half = { 3: 1.6, 6: 2.1, 9: 2.6 }[casas], soft = Math.min(1.5, half / 1.414 * 0.85);
  // distância de cada centro de casa até a borda (em casas), lida com interpolação
  const dist = new Map();
  const inner = (x, y) => x >= 0 && y >= 0 && x < N && y < N && m[at(x, y)];
  const d = (x, y) => {
    const k = y * (N + 2) + x; let v = dist.get(k);
    if (v === undefined) {
      if (!inner(x, y)) v = -0.5;
      else { v = 4; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (!inner(x + i, y + j)) v = Math.min(v, Math.hypot(i, j) - 0.5); }
      dist.set(k, v);
    }
    return v;
  };
  const edgeAt = (x, y) => {
    const ax = x - 0.5, ay = y - 0.5, i = Math.floor(ax), j = Math.floor(ay), fx = ax - i, fy = ay - j;
    return (d(i, j) * (1 - fx) + d(i + 1, j) * fx) * (1 - fy) + (d(i, j + 1) * (1 - fx) + d(i + 1, j + 1) * fx) * fy;
  };
  const peaks = [], gap = casas === 9 ? 2.2 : 3.2;
  const order = cells.map(i => [i, d(i % N, Math.floor(i / N)) + hash(i, casas)]).sort((a, b) => b[1] - a[1]);
  for (const [i] of order) {
    const x = i % N + 0.5, y = Math.floor(i / N) + 0.5;
    if (peaks.some(p => Math.hypot(p.x - x, p.y - y) < gap)) continue;
    const k = peaks.length;
    peaks.push({ x, y, h: casas * 32 * [1, 0.82, 0.9, 1.05][k % 4] + 6 * hash(k, 9), r: 3.2 + 0.35 * casas + hash(k + 5, i), a: hash(k, 21) * 6 });
  }
  // contrafortes: picos menores encostados nos grandes, para a serra alta não virar muro
  if (mult > 1) for (const [k, q] of [...peaks].entries()) for (const [side, f] of [[1, 0.55], [-1, 0.38]]) {
    const o = (hash(k, 40 + side) - 0.5) * 2.4 + side * 1.1;
    peaks.push({ x: q.x + o * 0.7 + side * 0.45, y: q.y - o * 0.7 + side * 0.45, h: q.h * (f + 0.14 * hash(k + side, 31)), r: q.r * 0.55, a: hash(k, 51) * 6 });
  }
  const exact = (x0, y0) => {
    const edge = edgeAt(x0, y0) + (vnoise(x0 * 0.9, y0 * 0.9) - 0.5) * 0.7;
    if (edge <= 0) return 0;
    // o ponto é entortado por ruído: as encostas viram curvas, não cones
    const x = x0 + (vnoise(x0 * 0.55 + 3, y0 * 0.55) - 0.5) * 1.5, y = y0 + (vnoise(x0 * 0.55, y0 * 0.55 + 8) - 0.5) * 1.5;
    let sum = Math.exp(30 * ease(0, soft * 1.2, edge) / 9);
    for (const p of peaks) {
      const dx = x - p.x, dy = y - p.y;
      if (Math.abs(dx) > p.r * 1.2 || Math.abs(dy) > p.r * 1.2) continue;
      const r = Math.hypot(dx, dy), R = p.r * (1 + 0.2 * Math.sin(Math.atan2(dy, dx) * 5 + p.a));
      if (r < R) sum += Math.exp(p.h * Math.pow(1 - r / R, 1.15) / 9);
    }
    let h = 9 * Math.log(sum);   // união macia: picos ligados por selas redondas
    const gully = 1 - Math.abs(2 * vnoise(x * 1.25, y * 1.25) - 1);
    h *= 0.86 + 0.14 * (1 - gully * gully) + 0.06 * vnoise(x * 2.6, y * 2.6);
    if (mult > 1) { const rib = 1 - Math.abs(2 * vnoise((x - y) * 1.1, (x + y) * 0.25) - 1); h *= 1 - 0.09 * mult * rib * rib * rib + 0.05 * mult * vnoise((x - y) * 0.6, 3); }
    return h * ease(0, soft, edge);
  };
  let u0 = 1e9, u1 = -1e9, s0 = 1e9, s1 = -1e9;
  for (const i of cells) { const x = i % N, y = Math.floor(i / N); u0 = Math.min(u0, x - y - 1); u1 = Math.max(u1, x - y + 1); s0 = Math.min(s0, x + y); s1 = Math.max(s1, x + y + 2); }
  const STEP = 8, bx = cells.map(i => i % N), by = cells.map(i => Math.floor(i / N));
  const x0 = Math.min(...bx) - 1, y0 = Math.min(...by) - 1, w = (Math.max(...bx) + 2 - x0) * STEP + 1, hh = (Math.max(...by) + 2 - y0) * STEP + 1;
  const grid = new Float32Array(w * hh).fill(-1);
  const get = (i, j) => { const k = j * w + i; let v = grid[k]; if (v < 0) grid[k] = v = exact(x0 + i / STEP, y0 + j / STEP); return v; };
  const height = (x, y) => {
    const ax = (x - x0) * STEP, ay = (y - y0) * STEP, i = Math.floor(ax), j = Math.floor(ay);
    if (i < 0 || j < 0 || i >= w - 1 || j >= hh - 1) return 0;
    const fx = ax - i, fy = ay - j;
    return (get(i, j) * (1 - fx) + get(i + 1, j) * fx) * (1 - fy) + (get(i, j + 1) * (1 - fx) + get(i + 1, j + 1) * fx) * fy;
  };
  return { u0, u1, s0: s0 - 0.5, s1: s1 + 0.5, height, mult };
}

// ---------- o que está montado para o mapa atual ----------
let built = null;
function build() {
  if (!G.serraOn) return null;
  if (built && built.serra === G.serra && built.gen === groundStats.gen) return built;
  const trees = G.resources.filter(r => r.type === 'tree');
  built = { serra: G.serra, gen: groundStats.gen, list: components().map(c => {
    const cells = c.cells, up = c.h === 1 ? 20 : c.h * 32 * 1.25 + 60;
    return { ...c, loops: loops(maskOf(cells)), box: boxOfCells(cells, up, c.h === 1 ? 20 : 40), trees, ground: null, items: null, shape: null };
  }) };
  return built;
}

// chão da serra: a fenda inteira, ou a terra revirada ao pé da montanha
function groundImage(c) {
  const [x, y, w, h] = c.box, cv = document.createElement('canvas'), k = 1.25;
  cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
  const g = cv.getContext('2d');
  g.scale(k, k); g.translate(-x, -y);
  if (c.h === 1) { seed = 41; drawRavine(g, { loops: c.loops.map(jag) }); }
  else {
    const ls = c.loops.map(l => l.map(([a, b]) => iso(a, b)));
    g.lineJoin = 'round';
    for (const [lw, a] of [[34, 0.16], [20, 0.24], [9, 0.35]]) { path(g, ls); g.strokeStyle = `rgba(112,104,62,${a})`; g.lineWidth = lw; g.stroke(); }
    path(g, ls); g.fillStyle = '#6d7344'; g.fill();
  }
  return cv;
}

// o mato do jogo no pé da serra: árvores iguais às do mapa, moitas e pedras
function foot(c, shape) {
  const out = [];
  for (const i of c.cells) {
    const x = i % N, y = Math.floor(i / N), h = shape.height(x + 0.5, y + 0.5), q = hash(x * 1.7, y * 2.3);
    if (h > 24) continue;
    const e = q < 0.16 && c.trees.length ? { tree: { ...c.trees[Math.floor(hash(x, y) * c.trees.length)], x, y }, x: x + 0.5, y: y + 0.5 }
      : q < 0.36 ? { bush: 5 + 14 * (q - 0.16), x: x + hash(y, x), y: y + hash(x + 9, y) }
      : q < 0.52 ? { stone: 5 + 30 * (q - 0.36), x: x + hash(y, x + 4), y: y + hash(x, y + 4) } : null;
    if (!e) continue;
    const [px, py] = iso(e.x, e.y);
    out.push({ kind: 'pm', x: e.x, y: e.y, box: [px - 40, py - 100, 80, 120], draw(ctx) {
      if (e.tree) return drawResourceCached(e.tree);
      const z = cam.zoom, [sx, sy] = worldToScreen(e.x, e.y);
      ctx.save(); ctx.translate(sx, sy - h * 0.7 * z); ctx.scale(z, z); ctx.lineJoin = 'round';
      if (e.bush) bush(0, -e.bush * 0.5, e.bush); else { rock(ctx, 0, 0, e.stone); rock(ctx, e.stone * 1.1, e.stone * 0.3, e.stone * 0.6, '#9c8f7c'); }
      ctx.restore();
    } });
  }
  return out;
}

// No chão, antes das tropas
export function drawSerraGround(ctx) {
  const B = build();
  if (B) for (const c of B.list) if (onScreen(c.box)) blit(ctx, c.ground || (c.ground = groundImage(c)), ...c.box);
}
// A serra é pintada aos poucos (até BUDGET ms por quadro), para não travar o jogo; as da tela primeiro.
// Enquanto não fica pronta aparece só o pé dela no chão.
const BUDGET = 12;
function* prepare(c) {
  const shape = c.shape = shapeOf(c);
  const bands = yield* paint(shape);
  c.items = [...bands, ...foot(c, shape)];
}
function paintSome(B) {
  const end = performance.now() + BUDGET;
  while (performance.now() < end) {
    const c = B.list.find(c => c.h > 1 && !c.items && onScreen(c.box)) || B.list.find(c => c.h > 1 && !c.items);
    if (!c) return;
    c.job ||= prepare(c);
    while (performance.now() < end && !c.job.next().done);
  }
}
// O que entra na fila de desenho, na ordem de profundidade
export function serraItems() {
  const B = build(), out = [];
  if (!B) return out;
  paintSome(B);
  for (const c of B.list) if (c.items && onScreen(c.box)) for (const p of c.items) if (onScreen(p.box)) out.push([p.x + p.y, p]);
  return out;
}
// Falta pintar alguma serra? (testes e imagens)
export const serraPending = () => !!built && built.list.some(c => c.h > 1 && !c.items);
// (x, y) está escondido atrás de alguma montanha?
export function behindSerra(x, y) {
  if (!built) return false;
  for (const c of built.list) {
    if (!c.items) continue;
    for (let t = 0.25; t <= c.h * 1.2; t += 0.35) if (c.shape.height(x + t, y + t) > t * 32 + 12) return true;
  }
  return false;
}
