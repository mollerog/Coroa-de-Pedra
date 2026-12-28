// Povo egípcio (parte 5): camponês e camponesa, parados e andando. CANDIDATO: aguarda aprovação do Gabriel.
import * as dr from './draw.js';
import { fill, line, clipped, at, dot, TAU } from './fauna-art.js';
import { part, humanLeg, stride, arm, sobreOmbro, face, OUT } from './units-art.js';
import { human } from './egypt-troops-a.js';
import { G } from '../state.js';

const TAN = '#c98e5f', TAN_D = '#a26d44', LINEN = '#f2ead6', LINEN_D = '#cbbd9a', HAIR = '#1d130d', STRAW = '#d8bd84';
const E = (x, y, rx, ry, c) => { const g = dr.ctx; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = c; g.fill(); };
const TORSO_M = 'M-3.9-7.6C-3.4-9.3-1.6-9.9.4-9.9C2.6-9.9 4.2-9 4.5-7.4C4.8-5 4.2-3 3.8-1.2L-3.6-1C-4-3-4.4-5.4-3.9-7.6Z';

// ---------- camponês: cabelo curto, faixa na testa, saiote curto, pano do time no ombro ----------
export const peasant = (o, color) => human(o, (v, g) => {
  const sw = g.sw;
  arm(3.2, -7.8, 3.6 + sw * 2.4, .4, 1, TAN_D, TAN_D);
  part(TORSO_M, TAN, () => { E(2.4, -5.4, 2, 3.4, 'rgba(120,70,40,.28)'); line('M.6-6.2C1.8-5.4 3-5.4 4-6', TAN_D, .55); });
  // saiote de linho com a ponta cruzada na frente
  part('M-3.8-2L4-2.2C4.8 0 5.4 2 5.6 3.6C2.4 4.8-2 4.8-4.8 3.6C-4.6 1.6-4.2 0-3.8-2Z', LINEN, () => { line('M2.8-2L.2 4.6', LINEN_D, .8); line('M-2.4-1L-3 4M4-1L4.6 3.6', LINEN_D, .55); });
  line('M-3.8-1.8L4.1-2', OUT, 2.4); line('M-3.8-1.8L4.1-2', color, 1.6);
  // pano do time atravessado do ombro ao quadril
  const pano = () => part('M-3.9-8.6C-2.8-10-1-10-.2-9.6L4.4-3L4.2-1.4L1.8-1.6Z', color, () => line('M-2.4-9L3.4-2', 'rgba(255,246,222,.55)', .6), .8);
  pano();
  const cabeca = () => at(.9, -13, v * -.05, () => { face();
    part('M-3.1.4C-4-3.4-1.6-5.4 1-5.1C3-4.8 3.8-3.4 3.6-2.2L1.6-2C.6-2.6-.4-1.6-.8-.2C-1.2 1-1.8 1.6-3.1.4Z', HAIR, null, .85);
    line('M-3.2-2.4C-1-3.6 1.8-3.6 3.6-2.4', OUT, 2.2); line('M-3.2-2.4C-1-3.6 1.8-3.6 3.6-2.4', color, 1.4); });
  cabeca();
  arm(-2.4, -7.6, -2.6 - sw * 2.6, .5, 1, TAN, TAN); sobreOmbro(-2.4, -7.6, () => { pano(); cabeca(); });
});

// ---------- camponesa: cabelo longo com faixa, vestido reto de linho até o tornozelo, xale do time ----------
export const peasantF = (o, color) => {
  const g0 = G.time; G.time = o.walk != null ? o.walk / 2.07 : 1.2;
  const g = stride({ id: 0, walking: o.walk != null }); G.time = g0;
  if (o.walk != null) for (const p of [g.n, g.f]) { p[0] *= .72; p[1] *= .5; }
  E(0, .3, 6.5, 1.9, 'rgba(40,25,5,.3)');
  const k = dr.ctx; k.save(); k.beginPath(); k.rect(-20, g.y + 7.4, 40, 20); k.clip();   // só os pés aparecem abaixo da barra
  humanLeg(true, g, TAN_D, '#6e4a2c'); humanLeg(false, g, TAN, '#8a5e38'); k.restore();
  at(0, g.y, o.walk != null ? .04 : 0, () => {
    const sw = g.sw, s = Math.round(sw * 2) / 2 * .7;
    arm(3.2, -7.8, 3.6 + sw * 2, .4, 1, TAN_D, TAN_D);
    const cabelo = () => part('M2.6-4.6C.4-6.4-3.4-5.6-4.2-2.6C-4.8 0-4.4 2.6-5 5C-3.6 6-1.6 5.6-.8 4.4C-1.4 2.4-1 .6-.2-.8C.4-2 1.6-2.4 3.4-2.2Z', HAIR, () => line('M-3-3C-3.8-.6-3.2 2-3.6 4.4', '#4a3020', .6), .85);
    at(.9, -13, 0, cabelo);
    // vestido (túnica justa) do peito ao tornozelo, sempre em pé
    part(TORSO_M, TAN, () => E(2.4, -5.4, 2, 3.4, 'rgba(120,70,40,.28)'));
    part(`M-3.6-5.8C-1.4-6.6 2-6.6 4.3-5.8C4.2-3.4 3.4-2.2 3.4-1C4.2 1.8 ${4.2 + s} 4.6 ${4.6 + s} 8C2 9-1.8 9 ${-4.6 + s} 8C${-4.4 + s} 4.8-4.4 2-3.6-1C-3.6-2.6-4-4-3.6-5.8Z`, LINEN, () => {
      E(5, 1.6, 1.7, 8, 'rgba(150,130,90,.35)'); line(`M.4 1L${.2 + s} 8`, LINEN_D, .55); line(`M-5 7C-2 8.2 2 8.2 ${5 + s} 6.8`, color, 1.5); });
    line('M-2.6-5.8L-1.8-9.4M2.8-6L2.6-9.6', OUT, 2); line('M-2.6-5.8L-1.8-9.4M2.8-6L2.6-9.6', LINEN, 1.1);
    line('M-3.6-1.2C-1.2-.4 1.4-.4 3.5-1.4', OUT, 2.4); line('M-3.6-1.2C-1.2-.4 1.4-.4 3.5-1.4', color, 1.6);
    part('M-.4-1L1.8-1.2L2.4 4.6L-.6 4.8Z', color, () => line('M-.6 3.6L2.4 3.4', '#e9b93a', .8), .7);   // ponta da faixa
    // xale nos ombros
    const xale = () => part('M-4.4-7C-3.6-9.8-1-10.4.4-9.2C1.6-10.4 4-9.8 4.8-7.2C2.8-6.4 1.4-7.2.4-8C-.8-6.8-2.6-6.2-4.4-7Z', color, () => line('M-3.8-7.4C-2.4-7-1-7.6.2-8.6', 'rgba(255,246,222,.55)', .6), .8);
    xale();
    const cabeca = () => at(.9, -13, 0, () => { face();
      part('M-2.8-.8C-3.4-4-1-5.4 1.2-5C3-4.6 3.8-3.2 3.4-2L1.8-2.4C.8-3-.4-2.6-1-1.6C-1.4-.4-1.4 1-1 2.4L-2.8 2Z', HAIR, null, .8);
      line('M-3.4-2.4C-1.4-4 1.6-4 3.5-2.8', OUT, 2.2); line('M-3.4-2.4C-1.4-4 1.6-4 3.5-2.8', color, 1.4); });
    cabeca();
    arm(-2.4, -7.6, -2.6 - sw * 2.2, .5, 1, TAN, TAN); sobreOmbro(-2.4, -7.6, () => { xale(); cabeca(); });
  });
};
