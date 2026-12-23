// =====================================================================
// TIROS E EFEITOS ANTIGOS (até a v0.115.0): só para a seção "Tiros e pontes" do Debug vitrine.
// No jogo valem os de shots-art.js. Chamado quando o efeito tem `look: 'antigo'`.
// =====================================================================
import { cam } from '../state.js';
import { worldToScreen } from '../camera.js';
import { ctx, ellipse } from './draw.js';

const HEIGHT = { stonetower: 60, tower: 40, galley: 16 };   // altura da flecha na saída (o resto: 14)

export function drawOldShot(f, k) {
  const z = cam.zoom;
  if (f.kind === 'rock' || f.kind === 'ball') {   // pedra em arco alto / bala rasante
    const x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k;
    const [px, py] = worldToScreen(x, y), lift = (f.kind === 'rock' ? 70 : 14) * Math.sin(k * Math.PI) * z + 10 * z * (1 - k);
    ellipse(px, py - lift, (f.kind === 'rock' ? 4 : 3) * z, (f.kind === 'rock' ? 3.5 : 3) * z, f.kind === 'rock' ? '#7d756a' : '#222');
  }
  if (f.kind === 'tracer') {
    const [ax, ay] = worldToScreen(f.x0, f.y0), [bx, by] = worldToScreen(f.x1, f.y1);
    ctx.strokeStyle = `rgba(255,230,150,${1 - k})`; ctx.lineWidth = 1.2 * z;
    ctx.beginPath(); ctx.moveTo(ax, ay - 16 * z); ctx.lineTo(bx, by - 12 * z); ctx.stroke();
  }
  if (f.kind === 'smoke') {
    const [x, y] = worldToScreen(f.x, f.y), r = (f.small ? 5 : 10) * z * (0.6 + k);
    ellipse(x, y - (f.small ? 18 : 14) * z - 10 * z * k, r, r * 0.8, `rgba(225,225,220,${0.75 * (1 - k)})`);
  }
  if (f.kind === 'arrow') {
    const x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k;
    const p = worldToScreen(x, y), q = worldToScreen(x - (f.x1 - f.x0) * 0.08, y - (f.y1 - f.y0) * 0.08);
    const lift = ((HEIGHT[f.from] || 14) * (1 - k) + Math.sin(k * Math.PI) * 16) * z;   // arco da flecha
    ctx.strokeStyle = '#2b1d10'; ctx.lineWidth = 1.6 * z;
    ctx.beginPath(); ctx.moveTo(p[0], p[1] - lift); ctx.lineTo(q[0], q[1] - lift); ctx.stroke();
  }
  if (f.kind === 'dust') {
    const [x, y] = worldToScreen(f.x, f.y);
    ellipse(x, y - 20 * z * k, 40 * z * (0.5 + k), 20 * z * (0.5 + k), `rgba(90,80,70,${0.6 * (1 - k)})`);
  }
}
