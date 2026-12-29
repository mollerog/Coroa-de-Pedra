// Povo egípcio (parte 5): roupa e cabeça do camponês e da camponesa. CANDIDATO: aguarda aprovação do Gabriel.
// Não é uma figura à parte: `drawVillager` (units-art.js) usa estas peças por cima das MESMAS poses do aldeão
// (parado, andando, cortar, minerar, construir, colher, carregar, carrinho, carroça e caça).
import { ellipse } from './draw.js';
import { line, at } from './fauna-art.js';
import { part, face, OUT } from './units-art.js';

const TAN = '#c98e5f', TAN_D = '#a26d44', LINEN = '#f2ead6', LINEN_D = '#cbbd9a', HAIR = '#1d130d', SHINE = 'rgba(255,246,222,.55)';
const TORSO_M = 'M-3.9-7.6C-3.4-9.3-1.6-9.9.4-9.9C2.6-9.9 4.2-9 4.5-7.4C4.8-5 4.2-3 3.8-1.2L-3.6-1C-4-3-4.4-5.4-3.9-7.6Z';
const chest = () => part(TORSO_M, TAN, () => { ellipse(2.4, -5.4, 2, 3.4, 'rgba(120,70,40,.28)'); line('M.6-6.2C1.8-5.4 3-5.4 4-6', TAN_D, .55); });
const band = (d, color) => { line(d, OUT, 2.4); line(d, color, 1.6); };
// pano do time que cai no ombro: atravessado no camponês, xale na camponesa (volta por cima do braço)
function shoulder(fem, color) {
  if (fem) part('M-4.4-7C-3.6-9.8-1-10.4.4-9.2C1.6-10.4 4-9.8 4.8-7.2C2.8-6.4 1.4-7.2.4-8C-.8-6.8-2.6-6.2-4.4-7Z', color, () => line('M-3.8-7.4C-2.4-7-1-7.6.2-8.6', SHINE, .6), .8);
  else part('M-3.9-8.6C-2.8-10-1-10-.2-9.6L4.4-3L4.2-1.4L1.8-1.6Z', color, () => line('M-2.4-9L3.4-2', SHINE, .6), .8);
}

export const EGYPT_PEOPLE = {
  skin: TAN, legs: TAN, boot: '#8a5e38', metal: '#d9a344', shine: '#f6d489', shoulder,
  // tronco e roupa. `lean` = inclinação do corpo (o vestido fica sempre em pé); `sw` = balanço do passo
  body(fem, color, lean, sw) {
    if (!fem) {
      chest();
      part('M-3.8-2L4-2.2C4.8 0 5.4 2 5.6 3.6C2.4 4.8-2 4.8-4.8 3.6C-4.6 1.6-4.2 0-3.8-2Z', LINEN, () => { line('M2.8-2L.2 4.6', LINEN_D, .8); line('M-2.4-1L-3 4M4-1L4.6 3.6', LINEN_D, .55); });
      band('M-3.8-1.8L4.1-2', color);
      return shoulder(false, color);
    }
    const s = Math.round(sw * 2) / 2 * .7;
    at(.9, -13, 0, () => part('M2.6-4.6C.4-6.4-3.4-5.6-4.2-2.6C-4.8 0-4.4 2.6-5 5C-3.6 6-1.6 5.6-.8 4.4C-1.4 2.4-1 .6-.2-.8C.4-2 1.6-2.4 3.4-2.2Z', HAIR, () => line('M-3-3C-3.8-.6-3.2 2-3.6 4.4', '#4a3020', .6), .85));   // cabelo atrás do ombro
    chest();
    at(0, 0, -lean, () => part(`M-3.6-5.8C-1.4-6.6 2-6.6 4.3-5.8C4.2-3.4 3.4-2.2 3.4-1C4.2 1.8 ${4.2 + s} 4.6 ${4.6 + s} 8C2 9-1.8 9 ${-4.6 + s} 8C${-4.4 + s} 4.8-4.4 2-3.6-1C-3.6-2.6-4-4-3.6-5.8Z`, LINEN, () => {
      ellipse(5, 1.6, 1.7, 8, 'rgba(150,130,90,.35)'); line(`M.4 1L${.2 + s} 8`, LINEN_D, .55); line(`M-5 7C-2 8.2 2 8.2 ${5 + s} 6.8`, color, 1.5); }));
    line('M-2.6-5.8L-1.8-9.4M2.8-6L2.6-9.6', OUT, 2); line('M-2.6-5.8L-1.8-9.4M2.8-6L2.6-9.6', LINEN, 1.1);
    band('M-3.6-1.2C-1.2-.4 1.4-.4 3.5-1.4', color);
    part('M-.4-1L1.8-1.2L2.4 4.6L-.6 4.8Z', color, () => line('M-.6 3.6L2.4 3.4', '#e9b93a', .8), .7);   // ponta da faixa
    shoulder(true, color);
  },
  // cabeça (origem = centro)
  head(fem, color) {
    face();
    if (fem) part('M-2.8-.8C-3.4-4-1-5.4 1.2-5C3-4.6 3.8-3.2 3.4-2L1.8-2.4C.8-3-.4-2.6-1-1.6C-1.4-.4-1.4 1-1 2.4L-2.8 2Z', HAIR, null, .8);
    else part('M-3.1.4C-4-3.4-1.6-5.4 1-5.1C3-4.8 3.8-3.4 3.6-2.2L1.6-2C.6-2.6-.4-1.6-.8-.2C-1.2 1-1.8 1.6-3.1.4Z', HAIR, null, .85);
    band(fem ? 'M-3.4-2.4C-1.4-4 1.6-4 3.5-2.8' : 'M-3.2-2.4C-1-3.6 1.8-3.6 3.6-2.4', color);
  },
};
