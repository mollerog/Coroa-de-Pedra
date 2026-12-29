// =====================================================================
// CÂMERA E CONVERSÃO DE COORDENADAS
// O mundo usa coordenadas de "casa" (x, y). A tela é isométrica:
// cada casa vira um losango. Estas funções convertem entre os dois.
// =====================================================================
import { MAP_SIZE, TILE_W, TILE_H, ZOOM_FLOOR } from './config.js';
import { cam, view } from './state.js';
import { lift, hasRelief, elevAt, REL_H } from './relief.js';

const HW = TILE_W / 2, HH = TILE_H / 2;

// Espelho horizontal da tela em torno de x = mirror.ax (null = desligado).
// Ligado só enquanto se desenha uma construção espelhada.
export const mirror = { ax: null };

// Mundo (casas) -> tela (pixels)
export function worldToScreen(tx, ty) {
  const sx = ((tx - ty) * HW - cam.x) * cam.zoom + view.w / 2;
  return [
    mirror.ax === null ? sx : 2 * mirror.ax - sx,
    ((tx + ty) * HH - cam.y) * cam.zoom + view.h / 2 - lift.px,   // lift.px: altura do relevo (só o desenho a mexe)
  ];
}

// Igual, mas já na altura do relevo naquele ponto (para ler a posição de uma unidade/prédio na tela)
export function worldToScreenH(tx, ty) {
  const s = worldToScreen(tx, ty);
  return hasRelief() ? [s[0], s[1] - elevAt(tx, ty) * REL_H * cam.zoom + lift.px] : s;
}

// Tela (pixels) -> mundo (casas, com fração)
export function screenToWorld(sx, sy) {
  if (hasRelief()) {   // com relevo: o ponto pode estar num platô (mais alto na tela); testa o platô primeiro
    const L = REL_H * cam.zoom;
    let w = screenToPlane(sx, sy + 2 * L);
    if (elevAt(w[0], w[1]) >= 1.999) return w;   // topo do nível 2
    w = screenToPlane(sx, sy + L);
    let h = elevAt(w[0], w[1]);
    if (h >= 0.999 && h <= 1.001) return w;      // topo do nível 1
    if (h < 0.999) { w = screenToPlane(sx, sy); h = elevAt(w[0], w[1]); }
    for (let k = 0; k < 5 && h > 0.001; k++) { w = screenToPlane(sx, sy + h * L); h = elevAt(w[0], w[1]); }   // rampa
    return w;
  }
  return screenToPlane(sx, sy);
}
export function screenToPlane(sx, sy) {   // sem relevo (chão plano)
  const ix = (sx - view.w / 2) / cam.zoom + cam.x;
  const iy = (sy - view.h / 2) / cam.zoom + cam.y;
  return [(ix / HW + iy / HH) / 2, (iy / HH - ix / HW) / 2];
}

// Limites do zoom. O mínimo depende da tela: afastar mais do que o mapa
// ocupa só mostraria o preto em volta. O piso vem do tamanho do mapa
// (ZOOM_FLOOR: 0,45 no pequeno, mais longe no médio e no grande).
export const ZOOM_MAX = 1.8;
export function zoomMin() {
  const fit = Math.max(view.w / (MAP_SIZE * TILE_W), view.h / (MAP_SIZE * TILE_H));
  return Math.max(ZOOM_FLOOR, Math.min(1, fit));
}
export const clampZoom = z => Math.max(zoomMin(), Math.min(ZOOM_MAX, z));

// Limita a câmera ao mapa:
// 1) o centro da tela fica dentro do losango (clique no canto do minimapa não
//    leva para o vazio);
// 2) a tela não passa do retângulo em volta do losango, mas consegue chegar
//    até a ponta de cima, de baixo e dos lados (cada borda da tela encosta na ponta).
export function clampCamera() {
  let tx = (cam.x / HW + cam.y / HH) / 2, ty = (cam.y / HH - cam.x / HW) / 2;
  tx = Math.max(0, Math.min(MAP_SIZE, tx));
  ty = Math.max(0, Math.min(MAP_SIZE, ty));
  cam.x = (tx - ty) * HW;
  cam.y = (tx + ty) * HH;
  const hw = view.w / 2 / cam.zoom, hh = view.h / 2 / cam.zoom;
  const W = MAP_SIZE * HW, H = MAP_SIZE * TILE_H;   // meia largura e altura do losango
  cam.x = hw >= W ? 0 : Math.max(-W + hw, Math.min(W - hw, cam.x));
  cam.y = hh * 2 >= H ? H / 2 : Math.max(hh, Math.min(H - hh + view.cover / cam.zoom, cam.y));   // com painel por cima, dá para descer mais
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
