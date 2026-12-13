// =====================================================================
// PRIMITIVAS DE DESENHO
// Formas básicas usadas por todo o resto: polígono, caixa isométrica,
// telhado em pirâmide, elipse, bandeira e barra de vida.
// =====================================================================
import { cam } from '../state.js';
import { worldToScreen } from '../camera.js';

export const canvas = document.getElementById('game');
export let ctx = canvas.getContext('2d');
// Troca temporariamente onde se desenha (usado para gerar os ícones da interface)
export function setContext(c) { ctx = c; }

const raise = (p, k) => [p[0], p[1] - k];

export function poly(points, fill) {
  ctx.beginPath();
  points.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

// Losango no chão cobrindo o retângulo (x, y, w, d) do mundo
export function floor(x, y, w, d, fill) {
  poly([worldToScreen(x, y), worldToScreen(x + w, y), worldToScreen(x + w, y + d), worldToScreen(x, y + d)], fill);
}

// Caixa isométrica: base no retângulo (x, y, w, d), altura h em px.
// colors = [topo, face esquerda, face direita]. base = altura onde começa.
export function box(x, y, w, d, h, colors, base = 0) {
  const [top, left, right] = colors;
  const H = h * cam.zoom, B = base * cam.zoom;
  const n = worldToScreen(x, y), e = worldToScreen(x + w, y);
  const s = worldToScreen(x + w, y + d), wv = worldToScreen(x, y + d);
  poly([raise(wv, B), raise(s, B), raise(s, B + H), raise(wv, B + H)], left);
  poly([raise(s, B), raise(e, B), raise(e, B + H), raise(s, B + H)], right);
  poly([raise(n, B + H), raise(e, B + H), raise(s, B + H), raise(wv, B + H)], top);
}

// Telhado em pirâmide sobre (x, y, w, d), começando na altura base
export function pyramid(x, y, w, d, base, height, colorLeft, colorRight) {
  const B = base * cam.zoom;
  const n = raise(worldToScreen(x, y), B), e = raise(worldToScreen(x + w, y), B);
  const s = raise(worldToScreen(x + w, y + d), B), wv = raise(worldToScreen(x, y + d), B);
  const c = worldToScreen(x + w / 2, y + d / 2), apex = [c[0], c[1] - B - height * cam.zoom];
  poly([n, e, apex], colorRight); poly([wv, n, apex], colorLeft);
  poly([wv, s, apex], colorLeft); poly([s, e, apex], colorRight);
}

// Porta/abertura numa face frontal, entre os pontos do chão a e b
export function doorway(a, b, height, fill) {
  const pa = worldToScreen(...a), pb = worldToScreen(...b);
  poly([pa, pb, raise(pb, height * cam.zoom), raise(pa, height * cam.zoom)], fill);
}

export function flag(point, height, color, time) {
  const z = cam.zoom, [x, y] = point;
  ctx.strokeStyle = '#3b2a1a'; ctx.lineWidth = 1.5 * z;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - height * z); ctx.stroke();
  const wave = Math.sin(time * 4 + x) * 1.5 * z;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - height * z);
  ctx.lineTo(x + 12 * z, y - height * z + 3 * z + wave);
  ctx.lineTo(x, y - height * z + 7 * z);
  ctx.fill();
}

export function bar(cx, y, width, fraction, color) {
  ctx.fillStyle = 'rgba(0,0,0,.6)';
  ctx.fillRect(cx - width / 2 - 1, y - 1, width + 2, 5);
  ctx.fillStyle = color;
  ctx.fillRect(cx - width / 2, y, width * Math.max(0, fraction), 3);
}
