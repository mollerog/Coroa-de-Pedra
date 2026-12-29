// Substitutos egípcios (docs/jogo/16, "Sem buraco"): Arqueiro composto (papel do Besteiro) e Fundeiro de chumbo
// (papel do Arcabuzeiro). Aprovados pelo Gabriel em 28/12/2026.
// o: { walk: 0..1 } andando; { blow: -1 } mirando; { blow: 1 } soltando; { heavy } com o Besteiro pesado
import * as dr from './draw.js';
import { line, at, dot, TAU } from './fauna-art.js';
import { part, stick, TORSO, humanLeg, stride, arm, grip, sobreOmbro, face, OUT, GOLD } from './units-art.js';
import { G } from '../state.js';

const TAN = '#c98e5f', TAN_D = '#a26d44', LINEN = '#f2ead6', LINEN_D = '#cbbd9a', BRONZE = '#d9a344', BRONZE_L = '#f6d489', BRONZE_D = '#9c6f24', WOOD = '#7a5432', HORN = '#4a2a1a', HIDE = '#9b6d42';
const E = (x, y, rx, ry, c) => { const g = dr.ctx; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = c; g.fill(); };

function human(o, body, { wide = 0, lean = 0 } = {}) {
  const g0 = G.time; G.time = o.walk != null ? o.walk / 2.07 : 1.2;
  const g = stride({ id: 0, walking: o.walk != null }); G.time = g0;
  if (o.walk == null) { g.f = [1.5 + wide, 0]; g.n = [-1.1 - wide, 0]; g.y += wide * .35; }
  E(0, .3, 6.5 + wide, 1.9, 'rgba(40,25,5,.3)');
  humanLeg(true, g, TAN_D, '#6e4a2c'); humanLeg(false, g, TAN, '#8a5e38');
  at(0, g.y, (o.walk != null ? .05 : 0) + lean, () => body(g));
}

// ---------- Arqueiro composto: couraça de escamas de bronze, gorro de couro, arco grande de pontas viradas ----------
const scales = (x0, x1, y0, rows) => { for (let r = 0; r < rows; r++) for (let x = x0 + (r % 2) * .9; x < x1; x += 1.8) {
  const y = y0 + r * 1.7; E(x, y + .35, .95, 1.1, BRONZE_D); E(x, y, .95, 1.05, BRONZE); E(x - .3, y - .3, .35, .35, BRONZE_L); } };
// arco composto: mais alto que o medjai e com as pontas viradas para a frente (lê como outra arma)
const compositeBow = (pull, color, era = 3) => {
  const R = 12.6, t = 1 - pull * .1, x = -1.8 - pull * 1.6;
  const d = `M${x + 2.6} ${-R * t - 1.2}C${x + .6} ${-R * t - .6} ${x} ${-R * t} ${x} ${-R * t + 1}C${x + 1.6} ${-R * .62} 4.2 -5 .2 0C4.2 5 ${x + 1.6} ${R * .62} ${x} ${R * t - 1}C${x} ${R * t} ${x + .6} ${R * t + .6} ${x + 2.6} ${R * t + 1.2}`;
  line(d, OUT, 2.7); line(d, era >= 5 ? '#8a5a1c' : HORN, 1.6); line(d, era >= 5 ? BRONZE_L : '#c08a50', .55);
  // pontas de bronze (IV) e de ouro com fita do time (V)
  if (era >= 4) for (const sy of [-1, 1]) { const px = x + 2.6, py = sy * (R * t + 1.2); dot(px, py, 1.3, OUT); dot(px, py, .9, era >= 5 ? GOLD : BRONZE); if (era >= 5) line(`M${px} ${py}q-2.6 ${-sy * .4}-3.6 ${-sy * 2.8}`, color, 1.1); }
  return [x, R * t - .6];
};
const composite = (o, color) => {
  const v = o.blow || 0, aim = v !== 0, pull = v < 0 ? 1 : 0, heavy = !!o.heavy, era = o.era || 3;   // III é a publicada; IV e V são CANDIDATAS
  human(o, g => {
    // capa curta na cor do time (Era V)
    if (era >= 5) part('M-2.4-9.4C-7-8.4-9.4-2-11.6 5.6C-8.6 7.6-5.8 6.8-4.2 5L-1.6-3Z', color, () => { line('M-4.6-6C-6.8-2-7.8 1-8.6 6', 'rgba(0,0,0,.22)', 1); line('M-12 4C-9 5.8-6.2 5.4-3.6 3.4', GOLD, 1.2); }, .9);
    const bx = aim ? 9.4 : 6.6, by = aim ? -9.2 : -3.4 + g.sw * .4;
    const hx = aim ? (pull ? .2 : -2.6) : -4.6 + g.sw * 1.4, hy = aim ? -9.2 : -1.4;
    // aljava grande de couro nas costas, flechas acima do ombro
    at(-4.6, -8, -.5, () => { for (const x of [-1.6, -.2, 1.2, 2.4]) { stick(x * .8, -3, x, -7.6, .55, '#e8d2a0'); part(`M${x - .9} -6.6L${x} -9.4L${x + .9} -6.6Z`, color, null, .5); }
      part('M-2.4-3.8L2.6-3.8L1.6 8L-1.6 8Z', HIDE, () => line('M-2.4-1.8L2.6-1.8M-1.8 4.6L1.8 4.6', GOLD, .9)); });
    arm(3.4, -7.8, aim ? bx + .4 : bx - .6, by, 1, TAN_D, TAN_D);
    part(TORSO, LINEN);
    const couraca = () => { part('M-4.4-8.8C-2.4-10.2 2.8-10.2 4.6-8.6L4.4-1.8L-4.2-1.6Z', BRONZE_D, () => scales(-4.6, 5.4, -8.6, 5), .95);
      line('M-4.2-8.8C-1.6-7.2 2-7 4.4-8.6', color, 1.5); };
    couraca();
    part('M-4-1.8L4.2-2C5 .2 5.6 2.6 6 5C2.6 6-2.2 6-5.2 5C-4.9 2.6-4.5.2-4-1.8Z', LINEN, () => { line('M-2.6-1L-3.6 5.6M0-1L0 6M3-1L4.2 5.6', LINEN_D, .6); line('M-6 4.4L7 4.4', color, 1.2); }, .95);
    if (heavy) part('M-4.2-1.8L4.3-2L5 2.4L-5 2.6Z', BRONZE_D, () => scales(-4.8, 5.6, -1, 2), .9);
    line('M-4.1-1.9L4.3-2', OUT, 2.3); line('M-4.1-1.9L4.3-2', HIDE, 1.4); dot(.8, -2, 1, GOLD);
    const cabeca = () => at(.9, -13, v < 0 ? -.05 : 0, () => { face();
      // gorro de couro justo com protetor de nuca e faixa do time
      part('M-3.4 2.6C-4.6-2-3.2-5.6.8-5.6C3.6-5.4 4.4-3.4 4-1.8L2-2.2C.6-2.6-.6-1.6-.8 0C-1 1.4-1.4 2.6-3.4 2.6Z', heavy ? BRONZE : HIDE, () => line('M-2.4-3.6C-1-5 1.4-5 2.8-3.8', heavy ? BRONZE_L : '#c99a62', .8), .9);
      line('M-3.4-2.2C-1.2-3.4 1.8-3.4 3.9-2.2', color, 1.5);
      // IV: pano de cabeça listrado caindo até o ombro; V: elmo de bronze com penacho
      if (era === 4) part('M-3.6-2.6C-3.8-6.4 2.8-7 4.2-3L2-2.6C.6-3-.6-2.2-.8-.6C-1 1.6-.6 3.6-.2 5.4L-4.4 5C-4.8 2.4-3.8 0-3.6-2.6Z', LINEN, () => { for (const y of [-4.4, -1.6, 1.2, 4]) line(`M-6 ${y}L5 ${y - .6}`, color, 1.2); }, .85);
      if (era >= 5) {
        part('M.2-6C-1-11.6-6-12.6-9.6-9C-7.8-9.4-6.6-8.8-6-7.8C-7.8-6.8-8.6-5.2-8.4-3.6C-6.2-6-3.4-6.2-.6-4.8Z', color, () => line('M-.8-6.2C-3-9.6-5.6-10-8-9', GOLD, .8), .8);
        part('M-3.6 2.4C-4.8-2.6-2.8-6.4.8-6.4C3.8-6.4 4.8-3.8 4.2-1.8L2-2.2C.6-2.6-.6-1.6-.8 0C-1 1.4-1.4 2.6-3.6 2.4Z', BRONZE, () => line('M-2.6-3.8C-1-5.6 1.6-5.6 3-4.2', BRONZE_L, .8), .9);
        line('M-3.6-2.2C-1.2-3.6 1.8-3.6 4-2.2', GOLD, 1.5); dot(1.4, -3.2, .9, color);
      }
    });
    cabeca();
    // ombreira de escamas (IV), de ouro na V
    const ombro = () => { if (era >= 4) part('M-5.4-8.2C-4.4-11.2-.6-11.2.8-8.6C.4-6.6-1-5.8-2.2-6.4C-3.4-6-5-6.6-5.4-8.2Z', era >= 5 ? GOLD : BRONZE, () => { scales(-5.4, 1.4, -9.4, 2); }, .85); };
    ombro();
    const sobre = () => sobreOmbro(-2.6, -7.6, () => { couraca(); cabeca(); ombro(); });
    if (aim) {
      at(bx, by, 0, () => {
        const [x, r] = compositeBow(pull, color, era), nx = pull ? hx - bx : x;
        line(`M${x} ${-r}L${nx} 0L${x} ${r}`, '#f1ead8', .6);
        if (pull) { stick(nx, 0, 4.2, 0, .55, '#e8d2a0'); part('M4-1.2L7.6 0L4 1.2Z', '#c6ccd3', null, .5); }
      });
      grip(bx, by, TAN_D); arm(-2.6, -7.6, hx, hy, 1, TAN, TAN); sobre();
    } else {
      at(bx, by, .14, () => { const [x, r] = compositeBow(0, color, era); line(`M${x} ${-r}L${x} ${r}`, '#f1ead8', .6); });
      grip(bx, by, TAN_D); arm(-2.6, -7.6, hx, hy, 1, TAN, TAN); sobre();
    }
  }, { wide: aim ? 1.4 : .4 });
};

// ---------- Fundeiro de chumbo: funda girando acima da cabeça, bolsa de balas, faixa na testa ----------
const bullet = (x, y, r = 1) => { E(x, y, r * 1.45, r, OUT); E(x, y, r * 1.1, r * .68, '#8e97a0'); E(x - r * .35, y - r * .25, r * .35, r * .2, '#dfe6ec'); };
const slinger = (o, color) => {
  const v = o.blow || 0, spin = v < 0, shot = v > 0;
  human(o, g => {
    const hx = spin ? -1.6 : shot ? 9 : -6 - g.sw * .8, hy = spin ? -19 : shot ? -8.2 : -1.8;
    const lx = spin ? 8.6 : shot ? -3.6 : 5 + g.sw, ly = spin ? -8.6 : shot ? -.6 : -.8;
    arm(3.4, -7.8, lx, ly, 1, TAN_D, TAN_D);
    part(TORSO, TAN, () => E(2.4, -5.4, 2, 3.4, 'rgba(120,70,40,.28)'));
    const alca = () => { line('M-3.6-8.8L3.8-2.6', OUT, 2.6); line('M-3.6-8.8L3.8-2.6', color, 1.8); };
    alca();
    part('M-3.8-2L4-2.2C4.8 0 5.2 1.8 5.4 3.6C2.4 4.8-2 4.8-4.8 3.8C-4.7 1.8-4.4 0-3.8-2Z', LINEN, () => line('M-2-1L-2.8 4.6M2-1L2.8 4.6', LINEN_D, .6), .95);
    line('M-3.8-1.9L4.1-2', OUT, 2.2); line('M-3.8-1.9L4.1-2', HIDE, 1.3);
    // bolsa de balas no quadril
    part('M2-1.6C4.6-2 6.6-.4 6.8 2C6.6 4.4 4.6 5.4 3 4.6C1.6 3.4 1.2 .4 2-1.6Z', HIDE, () => { line('M2 .2L6.6.6', color, 1.1); }, .9);
    bullet(3.4, -2, .85); bullet(5, -1.6, .85);
    const cabeca = () => at(.9, -13, v * -.08, () => { face();
      part('M-2.9-.6C-4-3.6-1.6-5.6 1-5.2C3-4.9 3.8-3.4 3.6-2.2L1.6-2C.6-2.6-.4-1.6-.8-.2C-1 1.4-.2 2.4-.6 3.2C-2 3.4-3.4 2.4-2.9-.6Z', '#1d130d');
      line('M-3.2-2.4C-1-3.8 1.8-3.8 3.7-2.6', OUT, 2.4); line('M-3.2-2.4C-1-3.8 1.8-3.8 3.7-2.6', color, 1.6);
      part(`M-3-2.4C-4.8-2.6-6.4-1-7 1.2C-5.6.8-4.2.2-3-.8Z`, color, null, .7); });
    cabeca();
    const sobre = () => sobreOmbro(-2.6, -7.6, () => { alca(); cabeca(); });
    if (spin) {
      // círculo do giro (atrás da mão) e a funda com a bala na ponta
      const k = dr.ctx; k.beginPath(); k.ellipse(hx, hy - 2.6, 10.5, 3.6, -.06, .5, TAU * .93); k.strokeStyle = 'rgba(255,246,214,.6)'; k.lineWidth = 1.1; k.stroke();
      line(`M${hx} ${hy}Q${hx - 5} ${hy - 1} ${hx - 10.2} ${hy - 2.6}`, OUT, 1.5); line(`M${hx} ${hy}Q${hx - 5} ${hy - 1} ${hx - 10.2} ${hy - 2.6}`, '#e2c790', .8);
      bullet(hx - 10.6, hy - 2.8, 1.3);
    }
    arm(-2.6, -7.6, hx, hy, spin ? -1 : 1, TAN, TAN); sobre();
    if (shot) { line(`M${hx} ${hy}C${hx + 4} ${hy + 1} ${hx + 5} ${hy + 6} ${hx + 2} ${hy + 9}`, OUT, 1.5); line(`M${hx} ${hy}C${hx + 4} ${hy + 1} ${hx + 5} ${hy + 6} ${hx + 2} ${hy + 9}`, '#e2c790', .8); line(`M${hx + 3} ${hy - 1}L${hx + 9} ${hy - 1.6}`, 'rgba(255,246,214,.7)', 1); bullet(hx + 11, hy - 1.8, 1.2); }
    else if (!spin) {   // parado ou andando: a funda dobrada pendurada na mão, com a bala no couro
      const d = `M${hx} ${hy}C${hx - 3} ${hy + 3} ${hx - 2.6} ${hy + 8} ${hx - .6} ${hy + 8}C${hx + 1.4} ${hy + 8} ${hx + 1.6} ${hy + 3} ${hx} ${hy}`;
      line(d, OUT, 1.6); line(d, '#e2c790', .85); bullet(hx - .6, hy + 8, 1.2);
    }
    grip(hx, hy, TAN); grip(lx, ly, TAN_D);
  }, { wide: spin || shot ? 1.6 : .5, lean: shot ? .12 : spin ? -.05 : 0 });
};

export const TROOPS_D = { eg_composite: composite, eg_slinger: slinger };
