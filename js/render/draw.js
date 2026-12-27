// =====================================================================
// PRIMITIVAS DE DESENHO
// Formas básicas usadas por todo o resto: polígono, caixa isométrica,
// telhado em pirâmide, elipse, bandeira e barra de vida.
// =====================================================================
import { cam, G } from '../state.js';
import { worldToScreen } from '../camera.js';
import { matOf, SIDE_SWAP } from './palette.js';
import { wallTexture, roofTexture, contactShade, seedOf } from './materials.js';

export const canvas = document.getElementById('game');
export let ctx = canvas.getContext('2d');
// Troca temporariamente onde se desenha (usado para gerar os ícones da interface)
export function setContext(c) { ctx = c; }

const raise = (p, k) => [p[0], p[1] - k];

// detail: desenha texturas e oclusão (desligado só em testes de custo)
// seed: semente da construção que está sendo desenhada (variação)
// flip: desenhando uma construção espelhada (poly troca as cores de face)
export const style = { detail: true, seed: 0, shadows: true, cache: true, flip: false, ridge: null, boxUnits: false, noUnits: false, noEffects: false };

// Partes animadas (bandeira, fogo, fumaça) de um desenho guardado em cache:
// enquanto live.rec existe, em vez de desenhar, guarda a chamada para
// repetir a cada quadro por cima da imagem guardada.
export const live = { rec: null };
export function animated(fn, ...args) {
  if (live.rec) { live.rec.push([fn, args]); return; }
  fn(...args);
}

// keep = não trocar a cor no espelho
export function poly(points, fill, keep) {
  if (style.flip && !keep) fill = SIDE_SWAP.get(fill) || fill;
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
// track.boxes: lista que guarda as caixas desenhadas (o dano procura nela a parede principal do prédio)
export const track = { boxes: null };
export function box(x, y, w, d, h, colors, base = 0) {
  if (track.boxes) track.boxes.push([x, y, w, d, h, base]);
  const [top, left, right] = colors;
  const z = cam.zoom, H = h * z, B = base * z;
  const n = worldToScreen(x, y), e = worldToScreen(x + w, y);
  const s = worldToScreen(x + w, y + d), wv = worldToScreen(x, y + d);
  const fl = [raise(wv, B), raise(s, B), raise(s, B + H), raise(wv, B + H)];
  const fr = [raise(s, B), raise(e, B), raise(e, B + H), raise(s, B + H)];
  poly(fl, left);
  poly(fr, right);
  if (style.detail && H >= 3) {
    const mat = colors.mat || matOf(top);
    if (mat) {
      const seed = seedOf(x, y, w, d, base, h) ^ style.seed;
      wallTexture(ctx, fl, mat, z, seed);
      wallTexture(ctx, fr, mat, z, seed + 7);
    }
    if (!base) { contactShade(ctx, fl, z); contactShade(ctx, fr, z); }
  }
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
  const mat = style.detail && matOf(colorLeft);
  if (mat) {   // só as duas águas da frente aparecem
    const seed = seedOf(x, y, w, d, base, height) ^ style.seed;
    roofTexture(ctx, wv, s, apex, null, mat, cam.zoom, seed);
    roofTexture(ctx, s, e, apex, null, mat, cam.zoom, seed + 3);
  }
}

// Telhado de duas águas: cumeeira ao longo de x (oitão na face direita) ou
// de y (oitão na face esquerda). end = cor da parede do oitão.
export function gable(x, y, w, d, base, height, colorLeft, colorRight, end, axis = 'x') {
  const B = base * cam.zoom, H = (base + height) * cam.zoom;
  const P = (wx, wy, k) => raise(worldToScreen(wx, wy), k);
  let back, front, tri, eave;
  if (axis === 'x') {
    const ym = y + d / 2, r0 = P(x, ym, H), r1 = P(x + w, ym, H);
    back = [P(x, y, B), P(x + w, y, B), r1, r0];
    front = [P(x, y + d, B), P(x + w, y + d, B), r1, r0]; eave = colorLeft;
    tri = [P(x + w, y, B), P(x + w, y + d, B), r1];
  } else {
    const xm = x + w / 2, r0 = P(xm, y, H), r1 = P(xm, y + d, H);
    back = [P(x, y, B), P(x, y + d, B), r1, r0];
    front = [P(x + w, y, B), P(x + w, y + d, B), r1, r0]; eave = colorRight;
    tri = [P(x, y + d, B), P(x + w, y + d, B), r1];
  }
  poly(back, eave); poly(front, eave);
  const mat = style.detail && matOf(colorLeft);
  if (mat) roofTexture(ctx, front[0], front[1], front[2], front[3], mat, cam.zoom, seedOf(x, y, w, d, base, height) ^ style.seed);
  poly(tri, end, axis === 'x');   // oitão: no espelho, a face direita (x) vira esquerda e já tem a cor clara
  if (style.ridge) {   // cor do time: faixa na cumeeira (só no telhado de duas águas)
    const r0 = front[3], r1 = front[2];
    ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r0[0], r0[1]); ctx.lineTo(r1[0], r1[1]);
    ctx.strokeStyle = 'rgba(20,14,8,.7)'; ctx.lineWidth = Math.max(2, 4.4 * cam.zoom); ctx.stroke();   // contorno: lê até na telha vermelha
    ctx.strokeStyle = style.ridge; ctx.lineWidth = Math.max(1.2, 2.8 * cam.zoom); ctx.stroke();
  }
  // beiral escuro marcando a borda do oitão
  ctx.strokeStyle = 'rgba(30,20,12,.55)'; ctx.lineWidth = Math.max(0.8, 1.1 * cam.zoom);
  ctx.beginPath(); ctx.moveTo(tri[0][0], tri[0][1]); ctx.lineTo(tri[2][0], tri[2][1]); ctx.lineTo(tri[1][0], tri[1][1]); ctx.stroke();
}

// Porta/abertura numa face frontal, entre os pontos do chão a e b
export function doorway(a, b, height, fill) {
  const pa = worldToScreen(...a), pb = worldToScreen(...b);
  poly([pa, pb, raise(pb, height * cam.zoom), raise(pa, height * cam.zoom)], fill);
}

export function flag(point, height, color, time) {
  if (live.rec) { live.rec.push([flagAt, [point, height, color, time - (G ? G.time : 0)]]); return; }
  const z = cam.zoom, [x, y] = point;
  ctx.strokeStyle = '#3b2a1a'; ctx.lineWidth = 1.5 * z;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - height * z); ctx.stroke();
  // Cor do time: flâmula 1,5× maior (antes 12×7) e com contorno, para ler de longe
  const wave = Math.sin(time * 4 + x) * 2 * z;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - height * z);
  ctx.lineTo(x + 18 * z, y - height * z + 5 * z + wave);
  ctx.lineTo(x, y - height * z + 10.5 * z);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,14,8,.55)'; ctx.lineWidth = Math.max(0.7, 0.9 * z); ctx.stroke();
}

// Bandeira guardada no cache: o tempo é relativo ao relógio atual
function flagAt(point, height, color, dt) { flag(point, height, color, (G ? G.time : 0) + dt); }

export function bar(cx, y, width, fraction, color) {
  ctx.fillStyle = 'rgba(0,0,0,.6)';
  ctx.fillRect(cx - width / 2 - 1, y - 1, width + 2, 5);
  ctx.fillStyle = color;
  ctx.fillRect(cx - width / 2, y, width * Math.max(0, fraction), 3);
}
