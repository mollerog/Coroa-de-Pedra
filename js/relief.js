// =====================================================================
// RELEVO (tipo de mapa Relevo)
// G.rel por casa: 0 = chão baixo, 1 = topo de platô (anda e constrói),
// 2 = paredão (borda do platô: ninguém passa), 4..7 = rampa (anda, só
// muralha/portão) com o lado ALTO em +x, -x, +y, -y.
// A altura é só desenho e clique (sem bônus de combate): 1 nível = REL_H px.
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

// Altura (0..1) de um ponto do mundo
export function elevAt(x, y) {
  if (!hasRelief()) return 0;
  const ix = Math.floor(x), iy = Math.floor(y);
  if (ix < 0 || iy < 0 || ix >= N || iy >= N) return 0;
  const r = G.rel[iy * N + ix];
  if (r === 0) return 0;
  if (r < 4) return 1;
  const fx = x - ix, fy = y - iy;
  return r === 4 ? fx : r === 5 ? 1 - fx : r === 6 ? fy : 1 - fy;
}

// Alturas dos 4 cantos de uma casa [topo (x,y), direita (x+1,y), baixo (x+1,y+1), esquerda (x,y+1)]
export function cornerH(i) {
  const r = G.rel[i];
  if (r === 0) return [0, 0, 0, 0];
  if (r < 4) return [1, 1, 1, 1];
  return r === 4 ? [0, 1, 1, 0] : r === 5 ? [1, 0, 0, 1] : r === 6 ? [0, 0, 1, 1] : [1, 1, 0, 0];
}

// Ajusta a altura de desenho para uma entidade em (x, y) e devolve o px
export function setLiftAt(x, y, zoom) {
  lift.px = hasRelief() ? elevAt(x, y) * REL_H * zoom : 0;
  return lift.px;
}
export function clearLift() { lift.px = 0; }
