// =====================================================================
// CHÃO
// O chão não muda durante a partida, então é desenhado UMA vez numa
// imagem fora da tela e depois só copiado a cada quadro (bem mais rápido).
// =====================================================================
import { MAP_SIZE as N, TILE_W, TILE_H } from '../config.js';
import { G, tileIndex, seededRandom, cam } from '../state.js';
import { worldToScreen } from '../camera.js';
import { ctx } from './draw.js';

let groundImage = null;

export function tileColor(i) {
  const v = G.shade[i];
  if (G.tile[i] === 1) return `hsl(${203 + v * 8},${50 + v * 10}%,${30 + v * 10}%)`;   // água
  if (G.tile[i] === 2) return `hsl(44,${40 + v * 10}%,${62 + v * 6}%)`;               // areia
  return `hsl(${88 + v * 22},${36 + v * 12}%,${30 + v * 12}%)`;                        // grama
}

export function buildGround() {
  const HW = TILE_W / 2, HH = TILE_H / 2;
  groundImage = document.createElement('canvas');
  groundImage.width = N * TILE_W;
  groundImage.height = N * TILE_H;
  const g = groundImage.getContext('2d'), ox = N * HW;

  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = tileIndex(x, y), cx = (x - y) * HW + ox, cy = (x + y) * HH;
    // losango (um pouco maior para não sobrar frestas)
    g.beginPath();
    g.moveTo(cx, cy - 0.6); g.lineTo(cx + HW + 0.6, cy + HH);
    g.lineTo(cx, cy + TILE_H + 0.6); g.lineTo(cx - HW - 0.6, cy + HH);
    g.closePath(); g.fillStyle = tileColor(i); g.fill();

    const r = seededRandom(i * 7919 + 13);
    if (G.tile[i] === 0) {
      // tufos de grama e florzinhas
      g.strokeStyle = 'rgba(20,50,15,.35)'; g.lineWidth = 1.2;
      for (let k = 0; k < 4; k++) {
        const px = cx + (r() - 0.5) * 36, py = cy + HH + (r() - 0.5) * 14;
        g.beginPath(); g.moveTo(px, py); g.lineTo(px + 1, py - 4); g.stroke();
      }
      if (r() < 0.08) {
        g.fillStyle = r() < 0.5 ? '#e9d36a' : '#e8e3d6';
        g.beginPath(); g.arc(cx + (r() - 0.5) * 30, cy + HH + (r() - 0.5) * 10, 1.6, 0, 7); g.fill();
      }
    }
    if (G.tile[i] === 1 && r() < 0.5) {
      // ondinhas
      g.strokeStyle = 'rgba(200,230,255,.28)'; g.lineWidth = 1.2;
      const px = cx + (r() - 0.5) * 26, py = cy + HH + (r() - 0.5) * 10;
      g.beginPath(); g.moveTo(px - 6, py); g.quadraticCurveTo(px, py - 3, px + 6, py); g.stroke();
    }
  }
}

export function drawGround() {
  const [ox, oy] = worldToScreen(0, 0), z = cam.zoom;
  ctx.drawImage(groundImage, ox - N * TILE_W / 2 * z, oy, N * TILE_W * z, N * TILE_H * z);
}
