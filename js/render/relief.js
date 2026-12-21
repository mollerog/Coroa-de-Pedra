// =====================================================================
// DESENHO DO RELEVO (ver js/relief.js)
// Duas fases (nível 1 e nível 2): paredões e rampas (por profundidade) -> topos
// (o próprio chão pronto, deslocado para cima e recortado) -> contornos.
// Quem fica atrás de um platô é desenhado antes da fase dele (renderer.js).
// =====================================================================
import { MAP_SIZE as N } from '../config.js';
import { G, cam, view } from '../state.js';
import { worldToScreen, screenToPlane } from '../camera.js';
import { REL_H, cornerH, hasRelief, lift, flatLevel, isRamp } from '../relief.js';
import { ctx } from './draw.js';
import { drawGroundLifted } from './ground.js';

const FACE_L = '#93826a', FACE_R = '#6b604f', LIP = '#5f5436', FOOT = 'rgba(30,22,10,.22)', RAMP = 'rgba(150,124,80,.92)', RAMP_GRASS = '#58803c';

// Casas visíveis (com folga para a altura)
function range() {
  const L = REL_H * cam.zoom;
  const pts = [[0, -8], [view.w, -8], [0, view.h + 2 * L + 8], [view.w, view.h + 2 * L + 8]].map(([a, b]) => screenToPlane(a, b));
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  return [Math.max(0, Math.floor(Math.min(...xs)) - 2), Math.min(N - 1, Math.ceil(Math.max(...xs)) + 2), Math.max(0, Math.floor(Math.min(...ys)) - 2), Math.min(N - 1, Math.ceil(Math.max(...ys)) + 2)];
}

const hashT = (x, y, k) => { let h = Math.imul(x * 73856093 ^ y * 19349663 ^ k * 83492791, 2654435761); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };

// ponto da tela do canto (x, y) na altura h (em níveis)
const P = (x, y, h, L) => { const [sx, sy] = worldToScreen(x, y); return [sx, sy - h * L]; };

function quad(a, b, c, d, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill();
}

const CUT = 0.45;   // quanto a quina do platô é cortada (arredondada)
const flatAt = (a, b) => a < 0 || b < 0 || a >= N || b >= N ? 0 : flatLevel(G.rel[b * N + a]);
const lowerAt = (a, b, hT) => { const f = flatAt(a, b); return f >= 0 && f < hT; };
// Quinas convexas do platô (duas vizinhas mais baixas em ângulo) são cortadas em diagonal
function cuts(x, y) {
  const hT = flatLevel(G.rel[y * N + x]);
  if (hT <= 0) return { T: false, R: false, B: false, L: false, hT };
  const inb = (a, b) => a >= 0 && b >= 0 && a < N && b < N;
  const lo = (a, b) => inb(a, b) && lowerAt(a, b, hT);
  return { hT, B: lo(x + 1, y) && lo(x, y + 1), R: lo(x + 1, y) && lo(x, y - 1), L: lo(x - 1, y) && lo(x, y + 1), T: lo(x - 1, y) && lo(x, y - 1) };
}
// Pontas de cada borda da casa, já com as quinas cortadas (pontos do mundo)
function edges(x, y, f) {
  const c = CUT;
  return {
    n: [f.T ? [x + c, y] : [x, y], f.R ? [x + 1 - c, y] : [x + 1, y]],
    e: [f.R ? [x + 1, y + c] : [x + 1, y], f.B ? [x + 1, y + 1 - c] : [x + 1, y + 1]],
    s: [f.L ? [x + c, y + 1] : [x, y + 1], f.B ? [x + 1 - c, y + 1] : [x + 1, y + 1]],
    w: [f.T ? [x, y + c] : [x, y], f.L ? [x, y + 1 - c] : [x, y + 1]],
  };
}
const FACE_M = '#7f7461';

// Face do paredão: de A (alto) até a casa vizinha B (mais baixa). e1/e2 = pontos do mundo da borda
function face(e1, e2, hA1, hA2, hB1, hB2, L, color, x, y, k, detail) {
  if (hA1 <= hB1 + 1e-3 && hA2 <= hB2 + 1e-3) return;
  const a = P(e1[0], e1[1], hA1, L), b = P(e2[0], e2[1], hA2, L), c = P(e2[0], e2[1], hB2, L), d = P(e1[0], e1[1], hB1, L);
  quad(a, b, c, d, color);
  if (!detail) return;
  // beiral de terra/raiz no alto, veios de rocha e sombra no pé
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const hh = Math.max(hA1 - hB1, hA2 - hB2, 0.5), lip = 0.16 / hh, foot = 0.2 / hh;   // beiral e pé com a mesma altura de antes
  ctx.fillStyle = LIP;
  const a2 = lerp(a, d, lip), b2 = lerp(b, c, lip);
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(b2[0], b2[1]); ctx.lineTo(a2[0], a2[1]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = FOOT;
  const d2 = lerp(d, a, foot), c2 = lerp(c, b, foot);
  ctx.beginPath(); ctx.moveTo(d[0], d[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(c2[0], c2[1]); ctx.lineTo(d2[0], d2[1]); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(40,32,20,.28)'; ctx.lineWidth = Math.max(1, cam.zoom * 1.2);
  for (let n = 0; n < 2; n++) {
    const t = 0.3 + 0.4 * hashT(x, y, k * 3 + n), u0 = hashT(x, y, k * 5 + n + 9) * 0.5, u1 = u0 + 0.3 + 0.2 * hashT(x, y, k * 7 + n);
    const p = lerp(lerp(a, d, t), lerp(b, c, t), u0), q = lerp(lerp(a, d, t), lerp(b, c, t), Math.min(1, u1));
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
  }
}

// Caminho dos topos de um nível, já na altura, para recortar o chão e a névoa.
// level 1: todo platô (inclusive a base do nível 2); level 2: só os topos do nível 2.
export function reliefTopsPath(L, r, level = 1) {
  const [x0, x1, y0, y1] = r || range(), path = new Path2D(), hh = level;
  const inSet = (x, y) => { const f = flatLevel(G.rel[y * N + x]); return level === 1 ? f >= 1 : f === 2; };
  for (let y = y0; y <= y1; y++) {
    let start = -1;
    for (let x = x0; x <= x1 + 1; x++) {
      const high = x <= x1 && inSet(x, y);
      if (high && start < 0) start = x;
      if (!high && start >= 0) {
        const a = P(start, y, hh, L), b = P(x, y, hh, L), c = P(x, y + 1, hh, L), d = P(start, y + 1, hh, L);
        path.moveTo(a[0], a[1]); path.lineTo(b[0], b[1]); path.lineTo(c[0], c[1]); path.lineTo(d[0], d[1]); path.closePath();
        const sign = Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
        for (let t = start; t < x; t++) {   // quinas cortadas: triângulo com a volta ao contrário tira a ponta
          const f = cuts(t, y);
          if (f.hT !== level) continue;
          const e = edges(t, y, f);
          const tri = [[f.T, [t, y], e.w[0], e.n[0]], [f.R, [t + 1, y], e.n[1], e.e[0]], [f.B, [t + 1, y + 1], e.e[1], e.s[1]], [f.L, [t, y + 1], e.s[0], e.w[1]]];
          for (const [on, v, p1, p2] of tri) {
            if (!on) continue;
            const A = P(p1[0], p1[1], hh, L), V = P(v[0], v[1], hh, L), B = P(p2[0], p2[1], hh, L);
            const ar = Math.sign((V[0] - A[0]) * (B[1] - A[1]) - (V[1] - A[1]) * (B[0] - A[0]));
            const [q1, q3] = ar === sign ? [B, A] : [A, B];
            path.moveTo(q1[0], q1[1]); path.lineTo(V[0], V[1]); path.lineTo(q3[0], q3[1]); path.closePath();
          }
        }
        start = -1;
      }
    }
  }
  return path;
}

function drawRamp(x, y, rel, h, L, z, dpr, detail) {
  const g0 = P(x, y, 0, L), g1 = P(x + 1, y, 0, L), g2 = P(x, y + 1, 0, L);
  const q0 = P(x, y, h[0], L), q1 = P(x + 1, y, h[1], L), q2 = P(x, y + 1, h[3], L);
  const u1 = [g1[0] - g0[0], g1[1] - g0[1]], u2 = [g2[0] - g0[0], g2[1] - g0[1]], v1 = [q1[0] - q0[0], q1[1] - q0[1]], v2 = [q2[0] - q0[0], q2[1] - q0[1]];
  const det = u1[0] * u2[1] - u1[1] * u2[0];
  const a = (v1[0] * u2[1] - v2[0] * u1[1]) / det, c = (v2[0] * u1[0] - v1[0] * u2[0]) / det;
  const b = (v1[1] * u2[1] - v2[1] * u1[1]) / det, d = (v2[1] * u1[0] - v1[1] * u2[0]) / det;
  const m = [a, b, c, d, q0[0] - (a * g0[0] + c * g0[1]), q0[1] - (b * g0[0] + d * g0[1])];
  const gx = [g0[0], g1[0], g2[0], g1[0] + u2[0]], gy = [g0[1], g1[1], g2[1], g1[1] + u2[1]];
  const corners = [[x, y, h[0]], [x + 1, y, h[1]], [x + 1, y + 1, h[2]], [x, y + 1, h[3]]];
  ctx.save();
  ctx.beginPath();
  corners.forEach(([wx, wy, hh], k) => { const q = P(wx, wy, hh, L); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
  ctx.closePath(); ctx.clip();
  drawGroundLifted(0, m, [Math.min(...gx) * dpr - 4, Math.min(...gy) * dpr - 4, Math.max(...gx) * dpr + 4, Math.max(...gy) * dpr + 4]);
  // dica de inclinação: mais escuro embaixo, mais claro em cima
  const cs = corners.map(([wx, wy, hh]) => ({ hh, q: P(wx, wy, hh, L) })), lo0 = Math.min(...h), hi0 = Math.max(...h);
  const avg = hh => { const t = cs.filter(c => c.hh === hh); return [t.reduce((s2, c) => s2 + c.q[0], 0) / t.length, t.reduce((s2, c) => s2 + c.q[1], 0) / t.length]; };
  const lo = avg(lo0), hi = avg(hi0), gr = ctx.createLinearGradient(lo[0], lo[1], hi[0], hi[1]);
  gr.addColorStop(0, 'rgba(20,28,10,.16)'); gr.addColorStop(1, 'rgba(255,245,180,.10)');
  ctx.fillStyle = gr; ctx.fillRect(Math.min(...cs.map(c => c.q[0])) - 2, Math.min(...cs.map(c => c.q[1])) - 2, 140 * z + 4, 100 * z + 4);
  ctx.restore();
}

// pass 1 = nível 0↔1 (e todo topo do nível 1); pass 2 = nível 1↔2
function drawPass(pass) {
  if (!hasRelief()) return;
  lift.px = 0;
  const z = cam.zoom, L = REL_H * z, r = range(), [x0, x1, y0, y1] = r, detail = z >= 0.4, dpr = view.dpr;
  const mine = hMax => (hMax > 1 ? 2 : 1) === pass;
  // 1. paredões (faces voltadas para a câmera) e rampas, de trás para a frente
  for (let d = x0 + y0; d <= x1 + y1; d++) for (let x = Math.max(x0, d - y1); x <= Math.min(x1, d - y0); x++) {
    const y = d - x, i = y * N + x, rel = G.rel[i];
    if (!rel) continue;
    const h = cornerH(i);
    if (isRamp(rel) && mine(Math.max(...h))) drawRamp(x, y, rel, h, L, z, dpr, detail);
    const f = cuts(x, y), ed = edges(x, y, f), hT = Math.max(...h);
    const E = (a, b) => (a < 0 || b < 0 || a >= N || b >= N) ? [0, 0, 0, 0] : cornerH(b * N + a);
    if (mine(hT)) {
      if (x + 1 < N) { const hb = E(x + 1, y); face(ed.e[0], ed.e[1], h[1], h[2], hb[0], hb[3], L, FACE_R, x, y, 1, detail); }
      if (y + 1 < N) { const hb = E(x, y + 1); face(ed.s[0], ed.s[1], h[3], h[2], hb[0], hb[1], L, FACE_L, x, y, 2, detail); }
      if (x === N - 1) face(ed.e[0], ed.e[1], h[1], h[2], 0, 0, L, FACE_R, x, y, 1, detail);   // beira do mapa
      if (y === N - 1) face(ed.s[0], ed.s[1], h[3], h[2], 0, 0, L, FACE_L, x, y, 2, detail);
      const nb = (a, b) => flatAt(a, b) < 0 ? hT : flatAt(a, b);
      if (f.B) face(ed.e[1], ed.s[1], hT, hT, Math.min(nb(x + 1, y), nb(x, y + 1)), Math.min(nb(x + 1, y), nb(x, y + 1)), L, FACE_M, x, y, 3, detail);
      if (f.R) face(ed.n[1], ed.e[0], hT, hT, Math.min(nb(x + 1, y), nb(x, y - 1)), Math.min(nb(x + 1, y), nb(x, y - 1)), L, '#82765f', x, y, 4, detail);
      if (f.L) face(ed.s[0], ed.w[1], hT, hT, Math.min(nb(x - 1, y), nb(x, y + 1)), Math.min(nb(x - 1, y), nb(x, y + 1)), L, '#8a7b65', x, y, 5, detail);
    }
  }
  // 2. topos: o chão pronto, mais alto, recortado nas casas altas
  ctx.save();
  ctx.clip(reliefTopsPath(L, r, pass));
  drawGroundLifted(Math.round(L * pass * dpr));
  ctx.fillStyle = pass === 1 ? 'rgba(255,240,170,.07)' : 'rgba(255,240,170,.13)'; ctx.fillRect(0, 0, view.w, view.h);   // topo mais claro que o chão baixo
  ctx.restore();
  // 3. contorno do topo (fio claro na frente, escuro atrás) e acabamento: capim no beiral, moitas e pedras no pé
  ctx.lineWidth = Math.max(1, z * 1.6);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const f = cuts(x, y);
    if (f.hT !== pass) continue;
    const ed = edges(x, y, f), hT = f.hT;
    const low = (a, b) => a < 0 || b < 0 || a >= N || b >= N || lowerAt(a, b, hT);
    const drop = (a, b) => { const v = flatAt(a, b); return v < 0 ? 0 : hT - v; };
    const seg = (pq, col, k, dh) => {
      const p = P(pq[0][0], pq[0][1], hT, L), q = P(pq[1][0], pq[1][1], hT, L);
      ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
      if (!detail || !k) return;   // k: só nas bordas com face (voltadas para a câmera)
      for (let n = 0; n < 3; n++) {
        const t = (n + 0.2 + 0.6 * hashT(x, y, k * 11 + n)) / 3, lx = p[0] + (q[0] - p[0]) * t, ly = p[1] + (q[1] - p[1]) * t;
        const rr0 = (2.5 + 3 * hashT(x, y, k * 13 + n)) * z;
        ctx.fillStyle = hashT(x, y, k * 17 + n) < 0.5 ? '#5f8f3c' : '#4d7a33';
        ctx.beginPath(); ctx.ellipse(lx, ly + 0.8 * z, rr0 * 1.2, rr0 * 0.7, 0, 0, 6.2832); ctx.fill();   // capim sobre o beiral
        const fy = ly + dh * L, rr = (3 + 4 * hashT(x, y, k * 19 + n)) * z;   // pé da parede
        if (hashT(x, y, k * 23 + n) < 0.4) { ctx.fillStyle = '#8b8577'; ctx.beginPath(); ctx.ellipse(lx, fy, rr * 0.7, rr * 0.45, 0, 0, 6.2832); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.ellipse(lx - rr * 0.15, fy - rr * 0.15, rr * 0.35, rr * 0.2, 0, 0, 6.2832); ctx.fill(); }
        else { ctx.fillStyle = hashT(x, y, k * 29 + n) < 0.5 ? '#3f6a2c' : '#4f7a35'; ctx.beginPath(); ctx.ellipse(lx, fy, rr * 1.3, rr * 0.6, 0, 0, 6.2832); ctx.fill(); }
      }
    };
    if (low(x + 1, y)) seg(ed.e, 'rgba(230,220,170,.45)', 1, drop(x + 1, y) || 1);
    if (low(x, y + 1)) seg(ed.s, 'rgba(230,220,170,.55)', 2, drop(x, y + 1) || 1);
    if (f.B) seg([ed.e[1], ed.s[1]], 'rgba(230,220,170,.5)', 3, 1);
    if (f.R) seg([ed.n[1], ed.e[0]], 'rgba(230,220,170,.45)', 4, 1);
    if (f.L) seg([ed.s[0], ed.w[1]], 'rgba(230,220,170,.5)', 5, 1);
    if (low(x - 1, y)) seg(ed.w, 'rgba(30,24,12,.4)', 0, 0);
    if (low(x, y - 1)) seg(ed.n, 'rgba(30,24,12,.4)', 0, 0);
    if (f.T) seg([ed.n[0], ed.w[0]], 'rgba(30,24,12,.4)', 0, 0);
  }
}
export const drawReliefA = () => drawPass(1);   // nível 1
export const drawReliefB = () => drawPass(2);   // nível 2
