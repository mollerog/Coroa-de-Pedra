// Muro de pátio grego (pedra seca). Toda construção grega com cercado usa ESTA função: nada de muro em tiras soltas.
import * as K from '/js/render/build-kit.js';
import { walls } from '/amostra/casa.js';
const { P, shape, pen, tone, flat, lit } = K;
const caixa = (x0, x1, y0, y1, z0, z1, c, st) => { walls(x0, x1, y0, y1, z0, z1, c, st); shape([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], tone(c, 1.08), null, 1.4); };
// muro baixo de pedra seca: UMA peça, quinas em meia-esquadria; na entrada ele morre na face do pilar
export function muroPatio(frente) {
  const c = '#b7a78b', h = 8, t = .11, A = -1.38, B = 1.38, g0 = -.27, g1 = .37, P0 = .15;
  const face = (side, a0, a1, at) => {
    const M = K.face(side, a0, a1, at), pts = [M(0, 0), M(M.len, 0), M(M.len, h), M(0, h)], ys = pts.map(p => p[1]);
    shape(pts, flat(c, lit(side), Math.min(...ys), Math.max(...ys)), () => K.stones(M, 0, M.len, 0, h, { row: 4, block: 9, all: .55 }), 1.6);
  };
  const tampo = pts => shape(pts.map(([x, y]) => P(x, y, h)), tone(c, 1.08), null, 1.6);
  if (!frente) {
    face('L', A + t, B - t, A + t); face('R', A + t, B - t, A + t);
    tampo([[A, A], [B, A], [B - t, A + t], [A + t, A + t], [A + t, B - t], [A, B]]);
    return;
  }
  // ordem de profundidade: trecho da esquerda, pilares, e SÓ DEPOIS o trecho da direita (ele fica na frente da face do pilar e nasce nela)
  const pilar = x => {
    const y0 = B - t - .02, y1 = B + .02; caixa(x, x + P0, y0, y1, 0, 13, c);
    for (const z of [4.4, 8.8]) pen([P(x, y1, z), P(x + P0, y1, z), P(x + P0, y0, z)], 'rgba(75,55,32,.32)', 1);
    caixa(x - .015, x + P0 + .015, y0 - .015, y1 + .015, 13, 15.5, tone(c, 1.08));
  };
  face('L', A, g0 - P0 + .02, B);
  tampo([[A, B], [A + t, B - t], [g0 - P0 + .02, B - t], [g0 - P0 + .02, B]]);
  pilar(g0 - P0); pilar(g1);
  face('L', g1 + P0, B, B); face('R', A, B, B);
  tampo([[B, A], [B, B], [g1 + P0, B], [g1 + P0, B - t], [B - t, B - t], [B - t, A + t]]);
}
