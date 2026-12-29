// Povo egípcio (parte 5): roupa e cabeça do camponês e da camponesa. Uma roupa por era (I a V):
// a Era III é o desenho publicado; I, II, IV e V são CANDIDATOS e aguardam aprovação do Gabriel.
// Não é uma figura à parte: `drawVillager` (units-art.js) usa estas peças por cima das MESMAS poses do aldeão
// (parado, andando, cortar, minerar, construir, colher, carregar, carrinho, carroça e caça).
import { ellipse } from './draw.js';
import { line, at } from './fauna-art.js';
import { part, face, OUT } from './units-art.js';

const TAN = '#c98e5f', TAN_D = '#a26d44', LINEN = '#f2ead6', LINEN_D = '#cbbd9a', HAIR = '#1d130d', SHINE = 'rgba(255,246,222,.55)';
const TORSO_M = 'M-3.9-7.6C-3.4-9.3-1.6-9.9.4-9.9C2.6-9.9 4.2-9 4.5-7.4C4.8-5 4.2-3 3.8-1.2L-3.6-1C-4-3-4.4-5.4-3.9-7.6Z';
const chest = () => part(TORSO_M, TAN, () => { ellipse(2.4, -5.4, 2, 3.4, 'rgba(120,70,40,.28)'); line('M.6-6.2C1.8-5.4 3-5.4 4-6', TAN_D, .55); });
const band = (d, color) => { line(d, OUT, 2.4); line(d, color, 1.6); };
const RAW = '#d3bd8e', RAW_D = '#a8915f', GOLD = '#f2c14e', TEAL = '#2f9f95';
// gola larga: faiança na Era IV, ouro e faiança na Era V
const usekh = era => part('M-3.2-8.8C-1.6-6 2.2-5.6 4.2-8.6C3.4-9.6 2.2-10 .4-10C-1.4-10-2.6-9.6-3.2-8.8Z', era >= 5 ? GOLD : TEAL, () => line('M-2.6-8.1C-1-6.6 2-6.4 3.6-8.1', era >= 5 ? TEAL : LINEN, .9), .8);
// pano do time que cai no ombro: atravessado no camponês, xale na camponesa (volta por cima do braço)
function shoulder(fem, color) {
  if (fem) part('M-4.4-7C-3.6-9.8-1-10.4.4-9.2C1.6-10.4 4-9.8 4.8-7.2C2.8-6.4 1.4-7.2.4-8C-.8-6.8-2.6-6.2-4.4-7Z', color, () => line('M-3.8-7.4C-2.4-7-1-7.6.2-8.6', SHINE, .6), .8);
  else part('M-3.9-8.6C-2.8-10-1-10-.2-9.6L4.4-3L4.2-1.4L1.8-1.6Z', color, () => line('M-2.4-9L3.4-2', SHINE, .6), .8);
}

export const EGYPT_PEOPLE = {
  skin: TAN, legs: TAN, foot: era => era === 1 ? '#a8714a' : '#8a5e38', metal: '#d9a344', shine: '#f6d489', shoulder,
  // tronco e roupa. `lean` = inclinação do corpo (o vestido fica sempre em pé); `sw` = balanço do passo
  body(fem, color, lean, sw, era = 3) {
    if (!fem) {
      // Era V: manto curto de linho nas costas, preso pela gola, com barra de ouro e do time
      if (era >= 5) part('M-.6-9.6C-4.6-10-6.4-7.4-6.8-4C-7.4-.4-7.6 2.4-8.4 5C-6 5.8-4 5.2-2.8 3.8C-2.4.4-2-4-.6-9.6Z', LINEN, () => { line('M-8 3.6C-6 4.4-4.4 4-3 2.8', color, 1.8); line('M-8.2 5C-6.2 5.6-4.4 5.2-3 4', GOLD, 1); line('M-3.6-8C-5-4-5.4 0-6.2 3', LINEN_D, .7); }, .9);
      chest();
      if (era >= 5) band('M-4.6-5.4L-1.8-5.8', GOLD);   // bracelete
      if (era === 1) {   // pano cru enrolado, curto, com cordão do time
        part('M-3.8-2L4-2.2C4.6-.6 5 .8 4.8 2.2L2.6 1.6L1 2.8L-1.4 1.8L-4.4 2.4C-4.4 1-4.1-.4-3.8-2Z', RAW, () => line('M-2-1L-2.4 2M2-1.2L2.4 1.6', RAW_D, .6));
        band('M-3.8-1.8L4.1-2', color); line('M3-1.8L3.8 1.6', color, 1.1);
        return;
      }
      if (era >= 4) {   // saiote pregueado até o joelho, com aba do time na frente
        part('M-3.8-2L4-2.2C4.8 0 5.6 3 6 5.8C2.6 7-2 7-5.2 5.8C-5 3-4.4 0-3.8-2Z', LINEN, () => { for (const x of [-3.2, -1.4, .4, 2.2, 3.8]) line(`M${x * .75}-1.6L${x * 1.35} 6.6`, LINEN_D, .5); line('M-6 4.8C-2 6 2.4 6 6.4 4.8', era >= 5 ? GOLD : LINEN_D, era >= 5 ? 1.1 : .6); });
        band('M-3.8-1.8L4.1-2', era >= 5 ? GOLD : color);
        part('M0-1.6L2.8-1.8L3.8 6.2L-.2 6.4Z', color, () => line('M0 5.2L3.6 5', GOLD, 1), .8);
        usekh(era);
        return;
      }
      part('M-3.8-2L4-2.2C4.8 0 5.4 2 5.6 3.6C2.4 4.8-2 4.8-4.8 3.6C-4.6 1.6-4.2 0-3.8-2Z', LINEN, () => { line('M2.8-2L.2 4.6', LINEN_D, .8); line('M-2.4-1L-3 4M4-1L4.6 3.6', LINEN_D, .55); });
      band('M-3.8-1.8L4.1-2', color);
      return era === 3 ? shoulder(false, color) : undefined;
    }
    const s = Math.round(sw * 2) / 2 * .7;
    at(.9, -13, 0, () => part('M2.6-4.6C.4-6.4-3.4-5.6-4.2-2.6C-4.8 0-4.4 2.6-5 5C-3.6 6-1.6 5.6-.8 4.4C-1.4 2.4-1 .6-.2-.8C.4-2 1.6-2.4 3.4-2.2Z', HAIR, () => line('M-3-3C-3.8-.6-3.2 2-3.6 4.4', '#4a3020', .6), .85));   // cabelo atrás do ombro
    chest();
    const cloth = era === 1 ? RAW : LINEN, fold = era === 1 ? RAW_D : LINEN_D;
    at(0, 0, -lean, () => part(`M-3.6-5.8C-1.4-6.6 2-6.6 4.3-5.8C4.2-3.4 3.4-2.2 3.4-1C4.2 1.8 ${4.2 + s} 4.6 ${4.6 + s} 8C2 9-1.8 9 ${-4.6 + s} 8C${-4.4 + s} 4.8-4.4 2-3.6-1C-3.6-2.6-4-4-3.6-5.8Z`, cloth, () => {
      ellipse(5, 1.6, 1.7, 8, 'rgba(150,130,90,.35)'); line(`M.4 1L${.2 + s} 8`, fold, .55); if (era >= 2) line(`M-5 7C-2 8.2 2 8.2 ${5 + s} 6.8`, era >= 5 ? GOLD : color, 1.5);
      if (era >= 4) for (const x of [-2.2, 2.6]) line(`M${x * .6} 0L${x + s} 8`, fold, .5); }));
    line('M-2.6-5.8L-1.8-9.4M2.8-6L2.6-9.6', OUT, 2); line('M-2.6-5.8L-1.8-9.4M2.8-6L2.6-9.6', cloth, 1.1);
    band('M-3.6-1.2C-1.2-.4 1.4-.4 3.5-1.4', color);
    if (era >= 2) part('M-.4-1L1.8-1.2L2.4 4.6L-.6 4.8Z', color, () => line('M-.6 3.6L2.4 3.4', '#e9b93a', .8), .7);   // ponta da faixa
    if (era >= 4) usekh(era);
    if (era === 3) shoulder(true, color);
  },
  // cabeça (origem = centro)
  head(fem, color, era = 3) {
    face();
    if (era >= 4 && !fem) {   // pano de cabeça liso, amarrado na nuca (não é o nemes real)
      part('M-3.2-1.8C-3.6-5-1-6 1.4-5.6C3.4-5.2 4.2-3.6 3.8-2.2C1.4-3.2-.4-2.6-1-1C-1.4.8-1.6 2.4-3 3.6C-4.6 3.2-5.4 1.6-4.4.4C-3.6 0-3.2-.8-3.2-1.8Z', LINEN, () => line('M-2.8 1.6L-4.6 2.4', LINEN_D, .6), .85);
      band('M-3.3-2.4C-1-3.9 1.8-3.9 3.7-2.5', color);
      if (era >= 5) line('M-3-3.2C-1-4.5 1.6-4.5 3.4-3.2', GOLD, .9);
      return;
    }
    if (fem) part('M-2.8-.8C-3.4-4-1-5.4 1.2-5C3-4.6 3.8-3.2 3.4-2L1.8-2.4C.8-3-.4-2.6-1-1.6C-1.4-.4-1.4 1-1 2.4L-2.8 2Z', HAIR, null, .8);
    else part('M-3.1.4C-4-3.4-1.6-5.4 1-5.1C3-4.8 3.8-3.4 3.6-2.2L1.6-2C.6-2.6-.4-1.6-.8-.2C-1.2 1-1.8 1.6-3.1.4Z', HAIR, null, .85);
    if (fem && era === 4) part('M-3.2-1.6C-3.6-5-1-6 1.2-5.6C3-5.2 4-3.8 3.6-2.4C1-3.4-1.4-2.8-1.8-1C-2 .6-2.2 2-3.4 3C-4.6 2-4-.2-3.2-1.6Z', LINEN, () => line('M-2.4-4C-.6-5.2 1.4-5 2.8-4', LINEN_D, .6), .85);   // lenço de linho
    if (era === 1 && !fem) { line('M-3.2-2.4C-1-3.6 1.8-3.6 3.6-2.4', color, 1.2); return; }
    band(fem ? 'M-3.4-2.4C-1.4-4 1.6-4 3.5-2.8' : 'M-3.2-2.4C-1-3.6 1.8-3.6 3.6-2.4', color);
    if (fem && era >= 5) {   // diadema de ouro com flor de lótus
      line('M-3.2-3.4C-1-5 1.6-5 3.4-3.8', GOLD, 1.2);
      part('M1.6-4.6C.4-6 .8-7.4 1.4-8.2C2-7.4 2.4-7 2.6-8.4C3.4-7.6 3.8-6 3-4.6Z', TEAL, () => line('M2.2-5L2.2-6.8', GOLD, .6), .6);
    }
  },
};
