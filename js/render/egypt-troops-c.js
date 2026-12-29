// Parte 18 do docs/jogo/16: Sumo sacerdote (papel do Sacerdote medieval). Aprovado pelo Gabriel (28/12/2026).
// Desenhado por drawFigure (units-art.js), como as máquinas de cerco do Egito.
// Cabeça raspada, faixa de ouro com duas plumas altas, manto longo plissado, capa na cor do time e cetro com o disco solar.
import * as dr from './draw.js';
import { fill, line, at, dot, TAU } from './fauna-art.js';
import { part, stick, TORSO, humanLeg, stride, arm, grip, sobreOmbro, face, OUT, GOLD } from './units-art.js';
import { G } from '../state.js';

const TAN = '#c98e5f', TAN_D = '#a26d44', LINEN = '#f2ead6', LINEN_D = '#cbbd9a', TEAL = '#2f7f9a', FEATHER = '#fbf6e6';
const E = (x, y, rx, ry, c) => { const g = dr.ctx; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = c; g.fill(); };
const ROBE = 'M-3.8-2.4L4-2.4C4.6 1 5.2 4.4 5.6 7.6C2.6 8.8-2.4 8.8-5.4 7.8C-4.9 4.6-4.6 1.6-3.8-2.4Z';

// o: { walk: 0..1 } andando; { cast: 0..1 } convertendo
const highPriest = (o, color) => {
  const era = o.era || 4;   // IV é a publicada; V é CANDIDATA
  const g0 = G.time; G.time = o.walk != null ? o.walk / 2.07 : 1.2;
  const g = stride({ id: 0, walking: o.walk != null }); G.time = g0;
  const on = o.cast != null, glow = on ? 1 + Math.sin(o.cast * TAU) * 0.25 : 0.5;
  E(0, .3, 6.8, 1.9, 'rgba(40,25,5,.3)');
  humanLeg(true, g, TAN_D, '#8a6a2c'); humanLeg(false, g, TAN, '#b98f2c');
  at(0, g.y, o.walk != null ? .04 : on ? -.03 : 0, () => {
    // Era V: disco solar com raios atrás da cabeça
    if (era >= 5) at(.6, -15.4, 0, () => { for (let i = 0; i < 12; i++) at(0, 0, i * TAU / 12, () => part('M-1.1-6.6L0-9.6L1.1-6.6Z', GOLD, null, .6)); dot(0, 0, 7.4, OUT); dot(0, 0, 6.7, GOLD); dot(0, 0, 4.8, '#f6d489'); });
    // capa do time pelas costas, até a panturrilha (na V, até o chão, com barra de lótus)
    if (era >= 5) part('M-3.4-9.4C-7.4-7-9.4 1-11.8 10C-8 11.6-4 11-2 9.4C-2.4 2-1.6-4 .4-9.6Z', color, () => { line('M-11.2 8C-8 9.6-5 9.2-2 7.4', GOLD, 1.8); for (const x of [-9, -6.4, -3.8]) { dot(x, 6.2 + (x + 6.4) * -.1, 1, GOLD); } line('M-6.4-4C-7.6 0-8.4 4-9.4 8', 'rgba(0,0,0,.22)', 1.2); }, 1);
    else    part('M-3.4-9.4C-6.6-7-7.6 0-8.8 8.6C-6.4 9.8-3.6 9.4-2 8.4C-2.4 2-1.6-4 .4-9.6Z', color, () => { line('M-7.8 6.4C-6 7.3-4 7.2-2.2 6.4', GOLD, 1.3); line('M-5.6-4C-6.2 0-6.4 4-6.8 8', 'rgba(0,0,0,.22)', 1.2); }, 1);
    const fx = on ? 9.4 : 4.6 + (o.walk != null ? g.sw : 0), fy = on ? -10.4 - glow : -1.4;
    arm(3.4, -7.8, fx, fy, 1, TAN_D, TAN_D);
    if (on) { dot(fx + 1.4, fy - 1.8, 2.6 + glow * 1.8, 'rgba(255,214,90,.35)'); dot(fx + 1.4, fy - 1.8, 1.6, 'rgba(255,214,90,.95)'); }
    part(TORSO, TAN, () => E(2.4, -5.4, 2, 3.4, 'rgba(120,70,40,.28)'));
    // manto longo plissado, com a faixa da frente na cor do time
    part(ROBE, LINEN, () => { line('M-2.4-1.6L-3.6 8.2M-.6-1.6L-1 8.6M2.6-1.6L3.4 8.4M4 1L4.8 7.8', LINEN_D, .6); line('M-6.4 7C-2.6 8.2 2.8 8.2 6.4 6.8', GOLD, 1.3); });
    part('M.2-2L2.8-2L3.4 7.4L0 7.6Z', color, () => { line('M0 6.2L3.4 6', GOLD, 1.2); dot(1.6, 3, .8, GOLD); }, .8);
    line('M-3.9-2.2L4.1-2.4', OUT, 2.4); line('M-3.9-2.2L4.1-2.4', GOLD, 1.5); dot(1.4, -2.3, 1.1, TEAL);
    const topo = () => {
      // colar largo de ouro e faiança
      part('M-4.2-8.8C-2.4-4.4 3-4 5-8.6C4-9.8 2.4-10.2.4-10.2C-1.6-10.2-3.2-9.8-4.2-8.8Z', GOLD, () => { line('M-3.4-7.8C-1.4-5.4 2.6-5.2 4.3-7.6', TEAL, 1); line('M-2.6-8.8C-1-7.4 2-7.2 3.4-8.6', color, 1); }, .9);
      at(.9, -13, on ? -.08 : 0, () => {
        // as duas plumas altas, retas e juntas, riscadas (lê como coroa, não como orelha); depois o rosto e a faixa
        for (const x of [-2.2, .5]) { const d = `M${x}-3.6L${x}-12.4C${x}-15.4 ${x + 2.7}-15.4 ${x + 2.7}-12.4L${x + 2.7}-3.6Z`; part(d, FEATHER, () => { for (const y of [-6.4, -9, -11.6]) line(`M${x - .2} ${y}L${x + 2.9} ${y}`, x < 0 ? TEAL : color, 1.1); }, .8); }
        face();
        line('M-2.6-2.4C-1-4.4 1.8-4.4 3.3-2.6', OUT, 2.4); line('M-2.6-2.4C-1-4.4 1.8-4.4 3.3-2.6', GOLD, 1.5);
        dot(2.7, -3.4, .9, TEAL); dot(-.8, .7, .8, GOLD);
      });
    };
    // Era V: pele de leopardo do sumo sacerdote cruzada no peito
    const pele = () => { if (era >= 5) part('M-4.4-8.6C-2.4-10-.4-9.6.6-8.6C2-6 3.4-4 4.8-2.4C4.2-.8 3.8.6 4 2.2L2.6 1.2L2 3L1 1C-.8-.4-2.4-2-3.6-.6C-4.6-3.4-5-6.2-4.4-8.6Z', '#dfa646', () => { for (const [x, y] of [[-3, -7], [-1.2, -8], [-.8, -5], [-3, -3.4], [1.2, -3.4], [2.8, -1.4], [2, .8]]) E(x, y, .8, .65, '#4a2a10'); }, .85); };
    pele();
    topo();
    // cetro de ouro com o disco solar entre dois chifres
    const hx = -6.2 + (o.walk != null ? g.sw * .4 : 0), hy = on ? -5.6 : -3.2;
    arm(-2.6, -7.6, hx, hy, 1, TAN, TAN); sobreOmbro(-2.6, -7.6, () => { pele(); topo(); });
    at(hx, hy, on ? -.05 : .02, () => {
      stick(0, 13.5, 0, -19, 1.1, GOLD);
      if (on) dot(0, -23.6, 5 + glow * 2.4, `rgba(255,214,90,${0.18 + glow * 0.2})`);
      part('M-.8-19C-4.6-19.6-5.6-23.6-4-27.2C-3.6-23.6-2.4-21.6 0-21.2C2.4-21.6 3.6-23.6 4-27.2C5.6-23.6 4.6-19.6 .8-19Z', GOLD, null, .8);
      dot(0, -24.2, 2.9, OUT); dot(0, -24.2, 2.3, '#e2552f'); dot(-.6, -24.8, .9, '#ffb27a');
      line('M-1.3-18.6L1.3-18.6', color, 1.6);
    });
    grip(hx, hy, TAN);
  });
};

// u = a unidade já no quadro do cache (units-art.js): o relógio é o do quadro
export const drawHighPriest = (u, color, era) => highPriest({ era, walk: u.walking ? G.time * 2.07 : null, cast: u.working ? G.time * 10 / TAU % 1 : null }, color);
