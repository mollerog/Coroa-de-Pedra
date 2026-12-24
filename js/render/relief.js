// =====================================================================
// DESENHO DO RELEVO (ver js/relief.js)
// Duas fases (nível 1 e nível 2): rampas (o chão inclinado) -> paredões e trilhas (cliff-art.js, já
// prontos em blocos) -> topos (o próprio chão, deslocado para cima e recortado) -> beiras.
// Quem fica atrás de um platô é desenhado antes da fase dele (renderer.js).
// =====================================================================
import { MAP_SIZE as N } from '../config.js';
import { G, cam, view } from '../state.js';
import { worldToScreen, screenToPlane } from '../camera.js';
import { REL_H, cornerH, hasRelief, lift } from '../relief.js';
import { ctx } from './draw.js';
import { drawGroundLifted } from './ground.js';
import { drawCliffs, topsPath } from './cliff-art.js';
import { drawOldRelief } from './relief-old.js';

// Casas visíveis (com folga para a altura)
function range() {
  const L = REL_H * cam.zoom;
  const pts = [[0, -8], [view.w, -8], [0, view.h + 2 * L + 8], [view.w, view.h + 2 * L + 8]].map(([a, b]) => screenToPlane(a, b));
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  return [Math.max(0, Math.floor(Math.min(...xs)) - 2), Math.min(N - 1, Math.ceil(Math.max(...xs)) + 2), Math.max(0, Math.floor(Math.min(...ys)) - 2), Math.min(N - 1, Math.ceil(Math.max(...ys)) + 2)];
}

// ponto da tela do canto (x, y) na altura h (em níveis)
const P = (x, y, h, L) => { const [sx, sy] = worldToScreen(x, y); return [sx, sy - h * L]; };

// Rampa que sobe para longe de quem olha: o chão inclinado. A que sobe para cá fica escondida atrás do topo
function drawRamp(x, y, h, L, z, dpr) {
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

// Topos de um nível, já na altura, para recortar o chão e a névoa (o nível 1 inclui a base do 2)
export const reliefTopsPath = (L, r, level = 1) => topsPath(level);

function drawPass(pass) {   // 1 = nível 0↔1; 2 = nível 1↔2
  if (!hasRelief()) return;
  lift.px = 0;
  const z = cam.zoom, L = REL_H * z, [x0, x1, y0, y1] = range(), dpr = view.dpr, lo = pass === 1 ? 4 : 9;
  if (G.oldRelief) drawOldRelief(pass);   // Debug vitrine
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * N + x, r = G.rel[i];
    if ((r === lo + 1 || r === lo + 3) && !G.oldRelief?.has(i)) drawRamp(x, y, cornerH(i), L, z, dpr);
  }
  drawCliffs(pass, 0);
  ctx.save();
  ctx.clip(topsPath(pass));
  drawGroundLifted(Math.round(L * pass * dpr));
  ctx.fillStyle = pass === 1 ? 'rgba(255,240,170,.07)' : 'rgba(255,240,170,.13)'; ctx.fillRect(0, 0, view.w, view.h);   // topo mais claro que o chão baixo
  ctx.restore();
  drawCliffs(pass, 1);
}
export const drawReliefA = () => drawPass(1);
export const drawReliefB = () => drawPass(2);
