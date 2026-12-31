// Cidadão e Cidadã gregos (amostra): roupa e cabeça por cima das MESMAS poses do aldeão.
import { ellipse } from '/js/render/draw.js';
import { line, at } from '/js/render/fauna-art.js';
import { part, face, tint, OUT } from '/js/render/units-art.js';
const SKIN = '#d9a374', SKIN_D = '#b07c52', LINEN = '#efe6cf', LINEN_D = '#c2b28c', WOOL = '#cdb487', WOOL_D = '#9c8259', HAIR = '#33200f', GOLD = '#e9b93a', FELT = '#a8805a';
const TORSO = 'M-3.9-7.6C-3.4-9.3-1.6-9.9.4-9.9C2.6-9.9 4.2-9 4.5-7.4C4.8-5 4.2-3 3.8-1.2L-3.6-1C-4-3-4.4-5.4-3.9-7.6Z';
const band = (d, c) => { line(d, OUT, 2.4); line(d, c, 1.6); };
const chest = () => part(TORSO, SKIN, () => ellipse(2.4, -5.4, 2, 3.4, 'rgba(120,70,40,.26)'));
// manto preso no ombro, atrás das costas
const cloak = (color, era) => part('M-.4-9.8C-4.4-10-6.2-7.6-6.6-4C-7.2-.4-7.4 2.6-8.2 5.2C-6 6-4 5.4-2.8 4C-2.4.4-1.8-4-.4-9.8Z', color, () => { line('M-4-7C-5-3-5.4 1-6 4.4', tint(color, .66), .8); if (era >= 5) line('M-8 4C-6 4.8-4.4 4.4-3 3', GOLD, 1.1); }, .9);
export const GREEK = {
  skin: SKIN, legs: SKIN, foot: era => era === 1 ? '#9a6a46' : '#7a4f30', metal: '#c8963c', shine: '#f0cc7c',
  shoulder() {},
  body(fem, color, lean, sw, era) {
    const dk = tint(color, .66);
    if (!fem) {
      if (era >= 4) cloak(color, era);
      chest();
      const c = era <= 2 ? WOOL : LINEN, d = era <= 2 ? WOOL_D : LINEN_D;
      // túnica de um ombro só (éxomis); da Era IV em diante, quíton nos dois ombros
      if (era === 1) part('M-3.8-2.2L4-2.4C4.6-.6 5.2 1.4 5.2 2.8L2.4 2.2L.6 3.4L-1.6 2.4L-4.6 3C-4.6 1.4-4.2-.4-3.8-2.2Z', c, () => line('M-2-1L-2.4 2M2-1.4L2.6 1.8', d, .6));
      else {
        part(era >= 4 ? 'M-3.9-7.6C-3.4-9.3-1.6-9.9.4-9.9C2.6-9.9 4.2-9 4.5-7.4C4.8-5 4-2.8 3.9-1.2C4.6.8 5.4 2.6 5.8 4.6C2.6 5.8-2.4 5.8-5.2 4.6C-4.8 2.6-4.2.6-3.7-1.2C-4-3-4.4-5.4-3.9-7.6Z'
          : 'M-3.7-8.6C-2.4-10-1-9.9 0-9.6C1.2-7.4 2.8-5.8 4.4-5.4C4.4-4 4-2.4 3.9-1.2C4.4.6 5.2 2.2 5.4 3.8C2.4 5-2.2 5-5 3.8C-4.6 2-4.2.4-3.7-1.2C-4-3.4-4.4-6.6-3.7-8.6Z', c, () => { for (const x of [-2.6, .2, 3]) line(`M${x * .8}-.6L${x * 1.3} 5`, d, .55); ellipse(5.4, 1.6, 1.4, 7, 'rgba(120,90,50,.25)'); });
        line('M-5 3.8C-2.2 5 2.4 5 5.6 3.8', era >= 5 ? GOLD : color, era >= 3 ? 1.5 : 1.1);
      }
      band('M-3.8-1.8L4.1-2', color);
      if (era === 2 || era === 3) part('M-1.4-1.8L1-1.9L1.4 3L-1 3.2Z', color, null, .7);   // ponta da faixa
      if (era === 3) part('M-3.9-8.4C-2.8-9.8-1.2-10-.2-9.6L4.4-3L4.2-1.4L1.8-1.6Z', color, () => line('M-2.6-8.8L3.2-2', tint(color, 1.25), .6), .8);   // himácio atravessado
      if (era >= 4) { line('M-2.6-9C-1-6 1.4-5.4 3.6-8.6', era >= 5 ? GOLD : color, 1.3); ellipse(-2.8, -8.4, 1.3, 1.3, era >= 5 ? GOLD : '#c8963c'); }
      return;
    }
    const s = Math.round(sw * 2) / 2 * .7, c = era <= 2 ? WOOL : LINEN, d = era <= 2 ? WOOL_D : LINEN_D;
    if (era >= 4) at(0, 0, -lean, () => cloak(color, era));
    chest();
    at(0, 0, -lean, () => part(`M-3.9-7.8C-1.6-9.4 2.2-9.4 4.4-7.8C4.2-5 3.4-3 3.4-1C4.4 1.8 ${4.4 + s} 4.6 ${4.8 + s} 8C2 9-1.8 9 ${-4.8 + s} 8C${-4.6 + s} 4.8-4.6 2-3.6-1C-3.6-3-4.2-5.4-3.9-7.8Z`, c, () => {
      ellipse(5, 1.6, 1.7, 8, 'rgba(120,90,50,.25)'); for (const x of [-2.4, .2, 2.6]) line(`M${x * .5} 0L${x * 1.3 + s} 8`, d, .55);
      if (era >= 2) line(`M-5 7C-2 8.2 2 8.2 ${5 + s} 6.8`, era >= 5 ? GOLD : color, 1.6); }));
    // peplo: a dobra de cima cai até a cintura (Era II em diante)
    if (era >= 2) part('M-3.8-8C-1.6-9.4 2.2-9.4 4.4-8C4.4-5.6 4.2-4 4.2-2.6C2-1.4-1.6-1.4-3.8-2.6C-3.8-4.4-4-6-3.8-8Z', era === 3 || era === 2 ? tint(color, 1.05) : c, () => line('M-3.6-3.2C-1.4-2.2 2-2.2 4-3.2', era >= 5 ? GOLD : era >= 4 ? color : LINEN, 1), .8);
    band('M-3.6-1.2C-1.2-.4 1.4-.4 3.5-1.4', era === 1 ? color : era >= 5 ? GOLD : era >= 4 ? color : '#8a5e38');
  },
  head(fem, color, era) {
    if (fem) {
      face();
      part('M-2.8-.8C-3.4-4-1-5.4 1.2-5C3-4.6 3.8-3.2 3.4-2L1.8-2.4C.8-3-.4-2.6-1-1.6C-1.4-.4-1.4 1-1 2.4L-2.8 2Z', HAIR, null, .8);
      part('M-2.8-3.4C-4.6-4.6-6.8-3.2-6.4-.8C-6 1.2-3.8 1.4-2.6 0Z', HAIR, () => line('M-5.4-2C-4.6-.8-3.6-.6-3-1', '#5a3a22', .6), .85);   // coque
      if (era >= 4) part('M-3.2-1.8C-3.8-5.4-.6-6.6 1.6-5.8C3.2-5.2 3.8-4 3.6-2.8C1.2-4-1.4-3.4-2 -1.4C-2.6.8-3.4 2.4-5.2 3.4C-6.4 1-6-2.6-3.2-1.8Z', era >= 5 ? '#f4eedd' : LINEN, () => line('M-5.4 1C-4.4 1.2-3.4.4-3-1', LINEN_D, .6), .85);   // véu
      band('M-3.3-2.6C-1.4-4.2 1.6-4.2 3.5-2.9', color);
      if (era >= 5) { line('M-3-3.8C-1-5.4 1.6-5.4 3.4-4', GOLD, 1.2); for (const x of [-1.4, .4, 2.2]) line(`M${x}-4.8L${x + .1}-6.2`, GOLD, .8); }
      return;
    }
    face(HAIR);
    part('M-3.1.6C-4-3.4-1.6-5.4 1-5.1C3-4.8 3.8-3.4 3.6-2.2L1.6-2C.6-2.6-.4-1.6-.8-.2C-1.2 1-1.8 1.8-3.1.6Z', HAIR, null, .85);
    if (era <= 2) { band('M-3.2-2.4C-1-3.8 1.8-3.8 3.6-2.4', color); return; }
    if (era === 3) {   // pétaso: chapéu de viajante, aba larga e copa baixa
      part('M-2.8-3.4C-2.6-6.6 2.6-6.8 3.2-3.6Z', FELT, () => ellipse(-1, -5, 2, 1, tint(FELT, 1.3)), .85);
      part('M-6-3C-3.4-5 4-5.4 6.6-3.6C4.4-2.2-3.4-1.8-6-3Z', FELT, () => ellipse(1, -2.6, 5.6, .7, tint(FELT, .75)), .85);
      line('M-2.8-3.9C-.6-4.6 1.6-4.6 3.2-4', color, 1.2);
      return;
    }
    // pilo: gorro cônico de feltro (IV), de bronze com aro dourado (V)
    part('M-3.4-2C-3-5.6-1.2-8.6.4-8.8C2.4-8.4 3.8-5.2 3.8-2.4C1.4-3.4-1.2-3.2-3.4-2Z', era >= 5 ? '#c8963c' : FELT, () => ellipse(-1.2, -5.4, 1, 2.4, era >= 5 ? '#f0cc7c' : tint(FELT, 1.3)), .9);
    band('M-3.4-2.2C-1.2-3.4 1.6-3.6 3.8-2.6', color);
    if (era >= 5) { line('M-3.4-3.2C-1.2-4.4 1.6-4.6 3.7-3.6', GOLD, .9); ellipse(.4, -9, 1, 1, GOLD); }
  },
};
