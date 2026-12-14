// =====================================================================
// CÂMERA E CONVERSÃO DE COORDENADAS
// O mundo usa coordenadas de "casa" (x, y). A tela é isométrica:
// cada casa vira um losango. Estas funções convertem entre os dois.
// =====================================================================
import { MAP_SIZE, TILE_W, TILE_H } from './config.js';
import { cam, view } from './state.js';

const HW = TILE_W / 2, HH = TILE_H / 2;

// Mundo (casas) -> tela (pixels)
export function worldToScreen(tx, ty) {
  return [
    ((tx - ty) * HW - cam.x) * cam.zoom + view.w / 2,
    ((tx + ty) * HH - cam.y) * cam.zoom + view.h / 2,
  ];
}

// Tela (pixels) -> mundo (casas, com fração)
export function screenToWorld(sx, sy) {
  const ix = (sx - view.w / 2) / cam.zoom + cam.x;
  const iy = (sy - view.h / 2) / cam.zoom + cam.y;
  return [(ix / HW + iy / HH) / 2, (iy / HH - ix / HW) / 2];
}

// Limites do zoom. O mínimo depende da tela: afastar mais do que o mapa
// ocupa só mostraria o preto em volta.
export const ZOOM_MAX = 1.8;
export function zoomMin() {
  const fit = Math.max(view.w / (MAP_SIZE * TILE_W), view.h / (MAP_SIZE * TILE_H));
  return Math.max(0.45, Math.min(1, fit));
}
export const clampZoom = z => Math.max(zoomMin(), Math.min(ZOOM_MAX, z));

// Mantém o centro da tela dentro do losango do mapa, afastado das bordas
// por uma margem que cresce com a área visível: no canto do mapa (minimapa,
// teclado ou arrasto) a tela fica quase toda no mapa, sem o preto de fora.
const EDGE_PX = 2 * HW * HH / Math.hypot(HW, HH);   // distância na tela de 1 casa até a borda
export function clampCamera() {
  const ext = (view.w / 2 * HH + view.h / 2 * HW) / Math.hypot(HW, HH) / cam.zoom;   // meia tela na direção da borda
  const M = Math.min(MAP_SIZE * 0.3, Math.max(2, ext * 0.6 / EDGE_PX));
  let tx = (cam.x / HW + cam.y / HH) / 2, ty = (cam.y / HH - cam.x / HW) / 2;
  tx = Math.max(M, Math.min(MAP_SIZE - M, tx));
  ty = Math.max(M, Math.min(MAP_SIZE - M, ty));
  cam.x = (tx - ty) * HW;
  cam.y = (tx + ty) * HH;
}

export function centerOn(tx, ty) {
  cam.x = (tx - ty) * HW;
  cam.y = (tx + ty) * HH;
  clampCamera();
}

// Zoom mantendo fixo o ponto da tela (sx, sy)
export function zoomAt(sx, sy, newZoom) {
  const before = screenToWorld(sx, sy);
  cam.zoom = clampZoom(newZoom);
  const after = screenToWorld(sx, sy);
  cam.x += ((before[0] - before[1]) - (after[0] - after[1])) * HW;
  cam.y += ((before[0] + before[1]) - (after[0] + after[1])) * HH;
  clampCamera();
}
