// =====================================================================
// RELEVO (tipo de mapa Relevo)
// G.rel por casa (ver os códigos abaixo): topo anda e constrói, paredão bloqueia,
// rampa anda (só muralha/portão). 1 nível de altura = REL_H px.
// =====================================================================
import { MAP_SIZE as N } from './config.js';
import { G } from './state.js';

export const REL_H = 34;                   // px de um nível, no zoom 1
export const lift = { px: 0 };             // deslocamento vertical atual (lido por worldToScreen)

let cachedFor = null, cachedHas = false;
export function hasRelief() {
  if (!G || !G.rel) return false;
  if (cachedFor !== G.rel) { cachedFor = G.rel; cachedHas = G.rel.some(v => v); }
  return cachedHas;
}

// Códigos: 0 baixo · 1 topo nível 1 · 2 paredão nível 1 · 3 topo nível 2 · 8 paredão nível 2
//          4..7 rampa 0→1 · 9..12 rampa 1→2 (lado alto +x, −x, +y, −y)
export const isWall = r => r === 2 || r === 8;
export const isRamp = r => (r >= 4 && r <= 7) || (r >= 9 && r <= 12);
export const flatLevel = r => r === 0 ? 0 : r === 1 || r === 2 ? 1 : r === 3 || r === 8 ? 2 : -1;   // -1 = rampa

// Altura (0..2, em níveis) de um ponto do mundo
export function elevAt(x, y) {
  if (!hasRelief()) return 0;
  const ix = Math.floor(x), iy = Math.floor(y);
  if (ix < 0 || iy < 0 || ix >= N || iy >= N) return 0;
  const r = G.rel[iy * N + ix], f = flatLevel(r);
  if (f >= 0) return f;
  const lo = r <= 7 ? 0 : 1, k = r <= 7 ? r - 4 : r - 9, fx = x - ix, fy = y - iy;
  return lo + (k === 0 ? fx : k === 1 ? 1 - fx : k === 2 ? fy : 1 - fy);
}

// Alturas dos 4 cantos de uma casa [topo (x,y), direita (x+1,y), baixo (x+1,y+1), esquerda (x,y+1)]
export function cornerH(i) {
  const r = G.rel[i], f = flatLevel(r);
  if (f >= 0) return [f, f, f, f];
  const lo = r <= 7 ? 0 : 1, k = r <= 7 ? r - 4 : r - 9;
  const p = k === 0 ? [0, 1, 1, 0] : k === 1 ? [1, 0, 0, 1] : k === 2 ? [0, 0, 1, 1] : [1, 1, 0, 0];
  return p.map(v => lo + v);
}

// Ajusta a altura de desenho para uma entidade em (x, y) e devolve o px
export function setLiftAt(x, y, zoom) {
  lift.px = hasRelief() ? elevAt(x, y) * REL_H * zoom : 0;
  return lift.px;
}
export function clearLift() { lift.px = 0; }
