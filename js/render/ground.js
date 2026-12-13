// =====================================================================
// CHÃO
// O chão não muda durante a partida, então é desenhado UMA vez numa
// imagem fora da tela e depois só copiado a cada quadro (bem mais rápido).
// =====================================================================
import { MAP_SIZE as N, TILE_W, TILE_H } from '../config.js';
import { G, tileIndex, seededRandom, cam } from '../state.js';
import { worldToScreen } from '../camera.js';
import { ctx, style } from './draw.js';
import { isStatic, shadowRect, bakeShadows } from './shadows.js';

let groundImage = null;
// Chão com as sombras assadas das coisas paradas (árvores, seus prédios
// prontos). Quando uma delas some/aparece, só aquele pedaço é refeito.
let litImage = null, litKey = '', litCasters = new Map(), litShadows = null;

export function tileColor(i) {
  const v = G.shade[i];
  if (G.tile[i] === 1) return `hsl(${203 + v * 8},${50 + v * 10}%,${30 + v * 10}%)`;   // água
  if (G.tile[i] === 2) return `hsl(44,${40 + v * 10}%,${62 + v * 6}%)`;               // areia
  return `hsl(${88 + v * 22},${36 + v * 12}%,${30 + v * 12}%)`;                        // grama
}

export function buildGround() {
  const HW = TILE_W / 2, HH = TILE_H / 2;
  groundImage = document.createElement('canvas');
  litImage = null; litKey = ''; litCasters = new Map();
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

function casterKey(e) {
  return e.kind === 'r' ? 'r' + e.id : 'b' + e.id + e.type + (e.era || (G.age ? G.age[e.team] : 1));
}

function updateLit() {
  const rise = G.wallRise && (G.wallRise[0] > 0 ? 'r' : '');
  const key = G.resources.length + '|' + G.buildings.length + '|' + G.buildings.reduce((a, b) => a + (b.progress >= 1 ? 1 : 0), 0) + '|' + (G.age ? G.age[0] : 1) + rise + '|' + style.shadows;
  if (litImage && key === litKey && litShadows === style.shadows) return;
  litKey = key;
  const ox = N * TILE_W / 2;
  const now = new Map();
  if (style.shadows) {
    for (const r of G.resources) if (!r.dead && isStatic(r)) now.set(casterKey(r), r);
    for (const b of G.buildings) if (!b.dead && isStatic(b)) now.set(casterKey(b), b);
  }
  const full = !litImage || litShadows !== style.shadows;
  if (!litImage) {
    litImage = document.createElement('canvas');
    litImage.width = groundImage.width; litImage.height = groundImage.height;
  }
  const g = litImage.getContext('2d');
  let rect = null;
  if (!full) {
    const grow = (e) => {
      const r = shadowRect(e, ox);
      rect = rect ? [Math.min(rect[0], r[0]), Math.min(rect[1], r[1]), Math.max(rect[2], r[2]), Math.max(rect[3], r[3])] : r;
    };
    for (const [k, e] of litCasters) if (!now.has(k)) grow(e);
    for (const [k, e] of now) if (!litCasters.has(k)) grow(e);
  }
  litCasters = now; litShadows = style.shadows;
  if (!full && !rect) return;
  const R = full ? [0, 0, litImage.width, litImage.height] : rect.map((v, i) => i < 2 ? Math.floor(v) : Math.ceil(v));
  const w = R[2] - R[0], h = R[3] - R[1];
  if (w <= 0 || h <= 0) return;
  g.save();
  g.beginPath(); g.rect(R[0], R[1], w, h); g.clip();
  g.clearRect(R[0], R[1], w, h);
  g.drawImage(groundImage, R[0], R[1], w, h, R[0], R[1], w, h);
  if (style.shadows) bakeShadows(g, ox, now.values(), full ? null : R);
  g.restore();
}

export function drawGround() {
  if (!groundImage) return;
  updateLit();
  const [ox, oy] = worldToScreen(0, 0), z = cam.zoom;
  ctx.drawImage(litImage, ox - N * TILE_W / 2 * z, oy, N * TILE_W * z, N * TILE_H * z);
}
