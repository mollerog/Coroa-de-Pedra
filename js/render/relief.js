// =====================================================================
// DESENHO DO RELEVO (ver js/relief.js)
// Ordem: paredões e rampas (por profundidade) -> topos dos platôs (o próprio
// chão pronto, deslocado para cima e recortado) -> contornos.
// Quem fica atrás de um platô é desenhado antes disto (renderer.js).
// =====================================================================
import { MAP_SIZE as N } from '../config.js';
import { G, cam, view } from '../state.js';
import { worldToScreen, screenToPlane } from '../camera.js';
import { REL_H, cornerH, hasRelief, lift } from '../relief.js';
import { ctx } from './draw.js';
import { drawGroundLifted } from './ground.js';

const FACE_L = '#93826a', FACE_R = '#6b604f', LIP = '#5f5436', FOOT = 'rgba(30,22,10,.22)', RAMP = 'rgba(150,124,80,.92)', RAMP_GRASS = '#58803c';

// Casas visíveis (com folga para a altura)
function range() {
  const L = REL_H * cam.zoom;
  const pts = [[0, -8], [view.w, -8], [0, view.h + L + 8], [view.w, view.h + L + 8]].map(([a, b]) => screenToPlane(a, b));
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  return [Math.max(0, Math.floor(Math.min(...xs)) - 2), Math.min(N - 1, Math.ceil(Math.max(...xs)) + 2), Math.max(0, Math.floor(Math.min(...ys)) - 2), Math.min(N - 1, Math.ceil(Math.max(...ys)) + 2)];
}

const hashT = (x, y, k) => { let h = Math.imul(x * 73856093 ^ y * 19349663 ^ k * 83492791, 2654435761); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };

// ponto da tela do canto (x, y) na altura h (0..1)
const P = (x, y, h, L) => { const [sx, sy] = worldToScreen(x, y); return [sx, sy - h * L]; };

function quad(a, b, c, d, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill();
}

const CUT = 0.45;   // quanto a quina do platô é cortada (arredondada)
const lowAt = (a, b) => a >= 0 && b >= 0 && a < N && b < N && G.rel[b * N + a] === 0;
// Quinas convexas do platô (duas vizinhas baixas em ângulo) são cortadas em diagonal
function cuts(x, y) {
  const rel = G.rel[y * N + x];
  if (rel !== 1 && rel !== 2) return { T: false, R: false, B: false, L: false };
  return { B: lowAt(x + 1, y) && lowAt(x, y + 1), R: lowAt(x + 1, y) && lowAt(x, y - 1), L: lowAt(x - 1, y) && lowAt(x, y + 1), T: lowAt(x - 1, y) && lowAt(x, y - 1) };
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
  ctx.fillStyle = LIP;
  const a2 = lerp(a, d, 0.16), b2 = lerp(b, c, 0.16);
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(b2[0], b2[1]); ctx.lineTo(a2[0], a2[1]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = FOOT;
  const d2 = lerp(d, a, 0.2), c2 = lerp(c, b, 0.2);
  ctx.beginPath(); ctx.moveTo(d[0], d[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(c2[0], c2[1]); ctx.lineTo(d2[0], d2[1]); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(40,32,20,.28)'; ctx.lineWidth = Math.max(1, cam.zoom * 1.2);
  for (let n = 0; n < 2; n++) {
    const t = 0.3 + 0.4 * hashT(x, y, k * 3 + n), u0 = hashT(x, y, k * 5 + n + 9) * 0.5, u1 = u0 + 0.3 + 0.2 * hashT(x, y, k * 7 + n);
    const p = lerp(lerp(a, d, t), lerp(b, c, t), u0), q = lerp(lerp(a, d, t), lerp(b, c, t), Math.min(1, u1));
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
  }
}

// Caminho dos topos (corridas de casas altas por linha, já na altura), para recortar o chão e a névoa
export function reliefTopsPath(L, r) {
  const [x0, x1, y0, y1] = r || range(), path = new Path2D();
  for (let y = y0; y <= y1; y++) {
    let start = -1;
    for (let x = x0; x <= x1 + 1; x++) {
      const high = x <= x1 && (G.rel[y * N + x] === 1 || G.rel[y * N + x] === 2);
      if (high && start < 0) start = x;
      if (!high && start >= 0) {
        const a = P(start, y, 1, L), b = P(x, y, 1, L), c = P(x, y + 1, 1, L), d = P(start, y + 1, 1, L);
        path.moveTo(a[0], a[1]); path.lineTo(b[0], b[1]); path.lineTo(c[0], c[1]); path.lineTo(d[0], d[1]); path.closePath();
        const sign = Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
        for (let t = start; t < x; t++) {   // quinas cortadas: triângulo com a volta ao contrário tira a ponta
          const f = cuts(t, y), e = edges(t, y, f);
          const tri = [[f.T, [t, y], e.w[0], e.n[0]], [f.R, [t + 1, y], e.n[1], e.e[0]], [f.B, [t + 1, y + 1], e.e[1], e.s[1]], [f.L, [t, y + 1], e.s[0], e.w[1]]];
          for (const [on, v, p1, p2] of tri) {
            if (!on) continue;
            const A = P(p1[0], p1[1], 1, L), V = P(v[0], v[1], 1, L), B = P(p2[0], p2[1], 1, L);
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

export function drawRelief() {
  if (!hasRelief()) return;
  lift.px = 0;
  const z = cam.zoom, L = REL_H * z, r = range(), [x0, x1, y0, y1] = r, detail = z >= 0.4;
  // 1. paredões (faces voltadas para a câmera) e rampas, de trás para a frente
  for (let d = x0 + y0; d <= x1 + y1; d++) for (let x = Math.max(x0, d - y1); x <= Math.min(x1, d - y0); x++) {
    const y = d - x, i = y * N + x, rel = G.rel[i];
    if (!rel) continue;
    const h = cornerH(i);
    if (rel >= 4) {   // rampa: o próprio chão (mesma textura), inclinado
      const g0 = P(x, y, 0, L), g1 = P(x + 1, y, 0, L), g2 = P(x, y + 1, 0, L);
      const q0 = P(x, y, h[0], L), q1 = P(x + 1, y, h[1], L), q2 = P(x, y + 1, h[3], L);
      const u1 = [g1[0] - g0[0], g1[1] - g0[1]], u2 = [g2[0] - g0[0], g2[1] - g0[1]], v1 = [q1[0] - q0[0], q1[1] - q0[1]], v2 = [q2[0] - q0[0], q2[1] - q0[1]];
      const det = u1[0] * u2[1] - u1[1] * u2[0];
      const a = (v1[0] * u2[1] - v2[0] * u1[1]) / det, c = (v2[0] * u1[0] - v1[0] * u2[0]) / det;
      const b = (v1[1] * u2[1] - v2[1] * u1[1]) / det, d = (v2[1] * u1[0] - v1[1] * u2[0]) / det;
      const m = [a, b, c, d, q0[0] - (a * g0[0] + c * g0[1]), q0[1] - (b * g0[0] + d * g0[1])];
      const dpr = view.dpr, gx = [g0[0], g1[0], g2[0], g1[0] + u2[0]], gy = [g0[1], g1[1], g2[1], g1[1] + u2[1]];
      ctx.save();
      ctx.beginPath();
      [[x, y, h[0]], [x + 1, y, h[1]], [x + 1, y + 1, h[2]], [x, y + 1, h[3]]].forEach(([wx, wy, hh], k) => { const q = P(wx, wy, hh, L); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
      ctx.closePath(); ctx.clip();
      drawGroundLifted(0, m, [Math.min(...gx) * dpr - 4, Math.min(...gy) * dpr - 4, Math.max(...gx) * dpr + 4, Math.max(...gy) * dpr + 4]);
      // dica de inclinação: mais escuro embaixo, mais claro em cima, fio nas laterais
      const cs = [[x, y, h[0]], [x + 1, y, h[1]], [x + 1, y + 1, h[2]], [x, y + 1, h[3]]].map(([wx, wy, hh]) => ({ hh, q: P(wx, wy, hh, L) }));
      const avg = hh => { const t = cs.filter(c => c.hh === hh); return [t.reduce((a, c) => a + c.q[0], 0) / t.length, t.reduce((a, c) => a + c.q[1], 0) / t.length]; };
      const lo = avg(0), hi = avg(1), gr = ctx.createLinearGradient(lo[0], lo[1], hi[0], hi[1]);
      gr.addColorStop(0, 'rgba(20,28,10,.16)'); gr.addColorStop(1, 'rgba(255,245,180,.10)');
      ctx.fillStyle = gr; ctx.fillRect(Math.min(...cs.map(c => c.q[0])) - 2, Math.min(...cs.map(c => c.q[1])) - 2, 140 * z + 4, 100 * z + 4);
      ctx.restore();
    }
    const f = cuts(x, y), ed = edges(x, y, f);
    if (x + 1 < N) { const hb = cornerH(i + 1); face(ed.e[0], ed.e[1], h[1], h[2], hb[0], hb[3], L, FACE_R, x, y, 1, detail); }
    if (y + 1 < N) { const hb = cornerH(i + N); face(ed.s[0], ed.s[1], h[3], h[2], hb[0], hb[1], L, FACE_L, x, y, 2, detail); }
    if (x === N - 1) face(ed.e[0], ed.e[1], h[1], h[2], 0, 0, L, FACE_R, x, y, 1, detail);   // beira do mapa
    if (y === N - 1) face(ed.s[0], ed.s[1], h[3], h[2], 0, 0, L, FACE_L, x, y, 2, detail);
    if (f.B) face(ed.e[1], ed.s[1], 1, 1, 0, 0, L, FACE_M, x, y, 3, detail);
    if (f.R) face(ed.n[1], ed.e[0], 1, 1, 0, 0, L, '#82765f', x, y, 4, detail);
    if (f.L) face(ed.s[0], ed.w[1], 1, 1, 0, 0, L, '#8a7b65', x, y, 5, detail);
  }
  // 2. topos: o chão pronto, mais alto, recortado nas casas altas
  ctx.save();
  ctx.clip(reliefTopsPath(L, r));
  drawGroundLifted(Math.round(L * view.dpr));
  ctx.fillStyle = 'rgba(255,240,170,.07)'; ctx.fillRect(0, 0, view.w, view.h);   // topo um pouco mais claro que o chão baixo
  ctx.restore();
  // 3. contorno do topo (fio claro na frente, escuro atrás) e acabamento natural: capim no beiral, moitas e pedras no pé
  ctx.lineWidth = Math.max(1, z * 1.6);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const rel = G.rel[y * N + x];
    if (rel !== 1 && rel !== 2) continue;
    const f = cuts(x, y), ed = edges(x, y, f);
    const low = (a, b) => a < 0 || b < 0 || a >= N || b >= N || G.rel[b * N + a] === 0;
    const seg = (pq, col, k) => {
      const p = P(pq[0][0], pq[0][1], 1, L), q = P(pq[1][0], pq[1][1], 1, L);
      ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
      if (!detail || !k) return;   // k: só nas bordas com face (voltadas para a câmera)
      for (let n = 0; n < 3; n++) {   // capim no beiral e moita/pedra no pé, em posições sorteadas
        const t = (n + 0.2 + 0.6 * hashT(x, y, k * 11 + n)) / 3, lx = p[0] + (q[0] - p[0]) * t, ly = p[1] + (q[1] - p[1]) * t;
        const r = (2.5 + 3 * hashT(x, y, k * 13 + n)) * z;
        ctx.fillStyle = hashT(x, y, k * 17 + n) < 0.5 ? '#5f8f3c' : '#4d7a33';
        ctx.beginPath(); ctx.ellipse(lx, ly + 0.8 * z, r * 1.2, r * 0.7, 0, 0, 6.2832); ctx.fill();   // capim sobre o beiral
        const fy = ly + L, rr = (3 + 4 * hashT(x, y, k * 19 + n)) * z;   // pé da parede
        if (hashT(x, y, k * 23 + n) < 0.4) { ctx.fillStyle = '#8b8577'; ctx.beginPath(); ctx.ellipse(lx, fy, rr * 0.7, rr * 0.45, 0, 0, 6.2832); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.ellipse(lx - rr * 0.15, fy - rr * 0.15, rr * 0.35, rr * 0.2, 0, 0, 6.2832); ctx.fill(); }
        else { ctx.fillStyle = hashT(x, y, k * 29 + n) < 0.5 ? '#3f6a2c' : '#4f7a35'; ctx.beginPath(); ctx.ellipse(lx, fy, rr * 1.3, rr * 0.6, 0, 0, 6.2832); ctx.fill(); }
      }
    };
    if (low(x + 1, y)) seg(ed.e, 'rgba(230,220,170,.45)', 1);
    if (low(x, y + 1)) seg(ed.s, 'rgba(230,220,170,.55)', 2);
    if (f.B) seg([ed.e[1], ed.s[1]], 'rgba(230,220,170,.5)', 3);
    if (f.R) seg([ed.n[1], ed.e[0]], 'rgba(230,220,170,.45)', 4);
    if (f.L) seg([ed.s[0], ed.w[1]], 'rgba(230,220,170,.5)', 5);
    if (low(x - 1, y)) seg(ed.w, 'rgba(30,24,12,.4)', 0);
    if (low(x, y - 1)) seg(ed.n, 'rgba(30,24,12,.4)', 0);
    if (f.T) seg([ed.n[0], ed.w[0]], 'rgba(30,24,12,.4)', 0);
  }
}
