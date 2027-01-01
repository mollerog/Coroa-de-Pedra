// MERCENÁRIOS da Taverna: figura própria, com a cor do time em peças grandes. Mesmo corpo, passo e golpe das tropas.
import { G } from '../state.js';
import { ctx, ellipse } from './draw.js';
import { TAU, dot, fill, line, at, clipped } from './fauna-art.js';
import { OUT, STEEL, STEEL_DK, EDGE, WOOD_LT, LEATHER, GOLD, TUNIC, near, tint, lerp, part, stick, stride, humanLeg, arm, blow, slash, sobreOmbro, HORSE, HATS, horseGait, horseLegs, coxas } from './units-art.js';

const TAN = '#dba67c', TAN_DK = '#b07a55', BLOND = '#d9a441', BLOND_HI = '#f3cd77', BLOND_LO = '#a8752a', FUR = '#8b8078', FUR_HI = '#b9afa4', FUR_LO = '#5d544e';
// Machadeiro: elmo de óculos, barba loira em trança, pele de lobo, escudo nas costas e um machado em cada mão
function axeman(u, C, era = 3) {
  const g = stride(u), b = blow(u), v = b.v, l = Math.max(0, v) * 2.4, poor = era <= 2, mail = era >= 4, top = era >= 5, axe = () => hatchet(era);
  if (!u.walking && v) { g.f = [1.5 + l * 1.1, 0]; g.n = [-1.1 - Math.abs(v) * 1.6, 0]; g.y += Math.max(0, v) * 0.7; }
  humanLeg(true, g, '#4f3e2e', '#3a2a1e'); humanLeg(false, g, '#6b563f', '#513c2a');
  at(l, g.y, (u.walking ? 0.05 : 0) + v * 0.14, () => {
    if (top) part('M-2.6-9.6C-7-7-8.6-1-11 6.4L-8.4 5.6L-7.4 8L-5 6L-3 7C-2.4 1-1.6-4 .4-9.4Z', C, () => { ellipse(-7, -1, 1.6, 6, tint(C, 0.72)); line('M-10.6 5.6L-8.4 4.6L-7.4 7L-5 5L-3.2 6', GOLD, 1.2); });   // capa longa
    // escudo redondo nas costas
    if (!poor) at(-5.6, -5.4, -0.12, () => {
      ellipse(0, 0, 5.2, 6.6, OUT); ellipse(0, 0, 4.7, 6.1, WOOD_LT); ellipse(0, 0, 4, 5.4, C); ellipse(-1.2, -2, 1.8, 2.2, tint(C, 1.28));
      if (near) line('M-3.8-1.8L-.4 0L-3.6 2.4M-.4-5.2L-.4 5.2', '#f0e6cc', 0.8);
      if (mail) { ellipse(0, 0, 2, 2.4, OUT); ellipse(0, 0, 1.5, 1.9, top ? GOLD : STEEL); }
    });
    // mão de longe: machado erguido à frente
    const fx = v > 0 ? lerp(5.6, 7.6, v) : 6.4 + g.sw * 1.3, fy = v > 0 ? -3.4 : -3.8, fa = v > 0 ? 0.95 : 0.5 + Math.min(0, v) * 0.5;
    arm(3.3, -7.6, fx, fy, 1, TAN_DK, LEATHER, 1.55); if (!poor) at(fx, fy, fa, axe); else dot(fx, fy, 1.4, TAN_DK);
    // túnica do time com barra clara
    part(TUNIC, C, () => { ellipse(-1.8, -8, 3, 2, tint(C, 1.28)); ellipse(4.6, -2, 1.7, 8, tint(C, 0.68)); line('M-5 2.6C-2.4 3.6 2.6 3.5 5.4 2.4', '#f0e6cc', 1.3); if (near) line('M-2 .6L-2.4 2.4M.6 .8L.6 2.8M2.8 .6L3.4 2.2', tint(C, 0.62), 0.6); });
    if (mail) part('M-5.2 2.2C-2.4 3.4 2.8 3.3 5.6 2L6 5.6C3 6.8-2 6.8-5.6 5.8Z', STEEL_DK, () => { if (near) line('M-4 3.6L-4 5.4M-1.6 4L-1.6 6M.8 4L.8 6M3.2 3.6L3.4 5.6', EDGE, 0.6); }, 0.9);   // barra da cota de malha
    if (top) line('M-4.6-7.4L4.6-2', GOLD, 1.5);
    line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', OUT, 2.7); line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', LEATHER, 1.8); dot(1.6, -0.7, 1.25, OUT); dot(1.6, -0.7, 0.95, GOLD);
    // pele de lobo nos ombros, em pontas (IV e V: urso escuro, maior)
    if (mail) part('M-6.8-4.6C-7-9.4-3.4-11.6.4-11.6C4.2-11.5 6.8-9.4 7-5L5.4-5.6L5-3L3.4-4.6L2.2-2.4L.4-4.2L-1.2-2.2L-2.6-4.4L-4.2-2.6L-5-4.8Z', top ? '#e4ded2' : '#4d382a', () => { ellipse(-2, -10, 3.6, 1.4, top ? '#fdfaf2' : '#6e5240'); ellipse(6, -7, 1.6, 3.6, top ? '#b3aa9c' : '#32231a'); if (near) line('M-4.4-8.4L-5-6M-2-9L-2-6M0-8.6L0-5.6M2.2-9L2.4-6M4.4-8L5-5.8', top ? '#9d9486' : '#2a1c14', 0.6); });
    else if (!poor) part('M-5.6-5.6C-5.8-8.8-3-10.6.4-10.6C3.6-10.5 5.6-8.8 5.8-6L4.6-6.4L4.2-4.6L2.8-5.8L1.8-3.8L.4-5.2L-.8-3.4L-2-5.2L-3.2-3.8L-4-5.6Z', FUR, () => { ellipse(-2, -9.4, 3.4, 1.3, FUR_HI); ellipse(5.2, -7, 1.5, 3, FUR_LO); if (near) line('M-3.8-8L-4.2-6.4M-2-8.4L-2-6.8M0-8L0-6.2M2-8.2L2.2-6.4M3.8-7.6L4.2-6.2', FUR_LO, 0.55); });
    const cabeca = () => at(0.9, -13.2, v * -0.05, () => {
      part('M-2.7-.8C-2.6-3-.8-3.9.8-3.8C2.5-3.6 3.3-2.2 3.2-.8L4 .5C4 .9 3.6 1.1 3.2 1.1C3.2 2.5 2.2 3.4 1 3.3C-1.2 3.2-2.8 1.5-2.7-.8Z', TAN);
      if (poor) part('M-3-1.6C-5 .4-5 3.4-3.6 5.4C-2.6 4-1.6 2.4-1.2-.4Z', BLOND, null, 0.8);   // cabelo solto
      part('M-3-1.4C-4.2.4-4.4 2.6-3.8 4.6C-2.8 4.2-2 3-1.6 1.2L-1.4-1.2Z', BLOND, null, 0.8);
      dot(2.1, -0.2, 0.5, '#1d110a');
      // barba em trança (na II, curta)
      if (poor) part('M-1.8.6C-.4 1.5 2 1.4 3.8 1C4 3 3 4.6 1.4 4.8C-.6 4.4-1.8 2.8-1.8.6Z', BLOND, () => ellipse(-.4, 2.2, .9, 1.6, BLOND_HI), 0.85);
      else part('M-1.8.4C-.4 1.3 2 1.2 3.8.8C4.3 2.8 3.6 4.6 2.4 5.6L2 7.6L1 9L.2 7.6L-.2 5.8C-1.6 4.6-2.2 2.4-1.8.4Z', BLOND, () => { ellipse(-0.4, 2.2, 0.9, 1.8, BLOND_HI); ellipse(3.6, 3.2, 0.9, 2.6, BLOND_LO); if (near) line('M.8 2.4L1 5M2.2 2.2L1.8 4.8', BLOND_LO, 0.5); });
      if (!poor) { line('M-.2 5.9L2.4 5.9', OUT, 1.6); line('M-.1 5.9L2.3 5.9', GOLD, 0.9); }
      if (top) { line('M.2 7.6L2 7.6', OUT, 1.5); line('M.3 7.6L1.9 7.6', GOLD, 0.9); } line('M1.7 1.7L3 1.6', '#94503a', 0.6);
      if (poor) {   // sem elmo: cabelo e tira de couro do time
        part('M-3.2-1C-3.6-4.2-1.4-5.8.8-5.6C3-5.4 4-4 3.6-2.2C2-3 .2-2.6-.8-1.6C-1.6-.6-1.8.6-2.4 1.2C-3 .4-3.2-.2-3.2-1Z', BLOND, () => ellipse(-.6, -4.4, 2.4, .9, BLOND_HI));
        line('M-3.2-2.6C-1-3.8 1.6-3.8 3.7-3', OUT, 2); line('M-3.2-2.6C-1-3.8 1.6-3.8 3.7-3', C, 1.2);
        return;
      }
      if (mail) part('M-3.6-1.4C-5 1-5 4-3.6 5.6C-2 4.6-1.2 2.6-1.4-.8Z', STEEL_DK, () => { if (near) line('M-4 1.4L-2 1.4M-3.8 3.2L-2.2 3.2', EDGE, 0.5); }, 0.85);   // malha na nuca
      if (top) {   // asas de ferro e penacho do time
        part('M-2.6-5.6C-5.6-7.4-7-10.6-6.2-13.4C-5-10.8-3.2-9.4-.8-8.4C-.6-7-1.4-6-2.6-5.6Z', '#f0ead8', () => line('M-5.8-11.8C-4.6-9.6-3-8.2-1.2-7.2', GOLD, 1), 0.9);
        part('M.2-7C-.6-10.6 2-13 5.6-12.4C3.6-11 2.8-9.4 3-6.6Z', C, () => ellipse(1.6, -10.6, 1, 2, tint(C, 1.3)), 0.9);
      }
      if (mail && !top) part('M-4.6-2C-6-8.6-1.6-12.4 3-11C5-10.2 6-8.6 6.4-6.6C3.8-7.8 1-8 -1-6.4C-2.4-5-3.2-3.4-3.2-1.4Z', C, () => { ellipse(-1.6, -9, 2.2, 1.2, tint(C, 1.3)); if (near) line('M-3.8-4L-2.8-6M-3.6-6.8L-1.6-8.4M-1.6-9.4L.8-10M1.2-10.2L3.6-9.4', tint(C, 0.62), 0.7); }, 0.9);   // IV: crina do time, de frente a trás
      // elmo cônico com óculos de ferro
      part('M-3.4-1.4C-3.2-4.4-1-6.4.5-7.6C2.2-6.4 3.8-4.4 3.9-1.6Z', STEEL, () => { fill('M.8-8L4.6-1L2-1.4Z', STEEL_DK); ellipse(-1.2, -4, 0.7, 1.7, EDGE); });
      line('M.5-7.4L.9-1.7', OUT, 1.7); line('M.5-7.4L.9-1.7', '#b98f45', 1); line('M-3.4-1.6L3.9-1.8', OUT, 2.2); line('M-3.4-1.6L3.9-1.8', top ? GOLD : '#b98f45', top ? 1.7 : 1.3);
      if (near) { line('M.7-1.2C.4 .7 1.4 1.2 2.3 1.1C3.4 1 3.9 .1 3.7-1.3', OUT, 1.5); line('M.7-1.2C.4 .7 1.4 1.2 2.3 1.1C3.4 1 3.9 .1 3.7-1.3', '#b98f45', 0.8); }   // aro em volta do olho
    });
    cabeca();
    // mão de perto: o golpe
    const hx = v > 0 ? lerp(-3.4, 4.8, v) : lerp(-5.4 - g.sw * 1.2, -4.2, -v), hy = v > 0 ? lerp(-13, -6.4, v) : lerp(-1.6, -12.6, -v), ang = v > 0 ? lerp(-0.5, 1.7, v) : lerp(-0.62, -0.95, -v);
    if (v > 0) at(-0.6, -7.4, 0, () => slash(b.p, 16, -1.75, 0.2));
    arm(-2.8, -7.4, hx, hy, 1, TAN, LEATHER, 1.65);
    if (near) { ellipse(-3.4, -5.8, 0.9, 0.6, '#efc39c'); }
    if (top) part('M-6-5.4C-6-9-4-10.8-2-10.6C0-10.4 1-9 .8-6.6C-1.4-5.4-4-5-6-5.4Z', STEEL, () => { ellipse(-3, -9, 1.8, .9, EDGE); line('M-5.8-5.6C-3.8-5.2-1.4-5.6.6-6.8', GOLD, 1.1); });
    else if (mail) part('M-6-5.6C-6-9-4-10.6-2-10.3C-.4-10 .4-8.8.2-6.8L-1.2-5L-2.4-6.6L-3.4-4.4L-4.4-6.2Z', '#4d382a', () => ellipse(-3.2, -9.2, 1.8, .9, '#6e5240'), 0.9);
    else if (!poor) part('M-5.7-5.8C-5.8-8.6-4.2-10.2-2-9.9C-.6-9.6 0-8.4-.2-6.8L-1.2-5.6L-2.2-6.6L-3.2-5L-4.2-6.4Z', FUR, () => ellipse(-3.2, -9, 1.6, 0.8, FUR_HI), 0.85);
    sobreOmbro(-2.8, -7.4, cabeca);   // elmo, barba e trança caem sobre o ombro
    // a arma vai na frente do braço e do ombro, com a mão por cima do cabo; parado, a lâmina aponta para fora
    at(hx, hy, ang, () => { if (!v) ctx.scale(-1, 1); axe(); });
    dot(hx, hy, 1.7, OUT); dot(hx, hy, 1.25, LEATHER);
  });
}
function hatchet(era = 3) {   // machado de barba: lâmina que desce (II: machadinha de lenhador; IV e V: duas lâminas)
  if (era <= 2) { stick(0, 3, 0, -7.6, 1.15, WOOD_LT); part('M-.8-8.6L1.2-8.8L3.8-9.6C4.4-8 4.4-6.4 3.8-4.8L1.2-5.8L-.8-5.8Z', STEEL_DK, () => line('M3.9-9.4C4.4-8 4.4-6.4 3.8-5', EDGE, 1)); return; }
  if (era >= 4) part('M-.8-9L-2.4-10C-4-10.6-4.8-11.4-5.4-12.2C-6.4-9.6-6-6.4-5-4.4C-4-5.8-2.6-6.4-.8-6.4Z', STEEL, () => { line('M-5.4-12C-6.4-9.6-6-6.4-5-4.6', EDGE, 1.2); if (era >= 5) line('M-4-9.6L-1.6-8', GOLD, 1); });
  stick(0, 3, 0, era >= 4 ? -10.6 : -8.6, 1.15, era >= 5 ? '#6e4a2c' : WOOD_LT); if (era >= 5) { line('M-.8 2.6L.8 2.6', GOLD, 1.4); dot(0, -11, 1, GOLD); } if (near) line('M-.7 1.6L.7 1.2M-.7 .4L.7 0', LEATHER, 0.8);
  part('M-.8-9.2L1-9.4C2.6-9.8 4-10.8 5-12C6-9.4 5.8-5.6 4.6-3C3.8-4.6 2.6-5.6 1-6L-.8-6Z', STEEL, () => { ellipse(1.2, -7.8, 1.2, 2.6, STEEL_DK); line('M5-12C6-9.4 5.8-5.6 4.6-3', EDGE, 1.4); });
  if (era >= 5) line('M1.2-8.4C2.8-8.4 3.8-9.2 4.6-10.4', GOLD, 1);
  if (era < 4) part('M-.8-9L-2-8.6L-2-6.6L-.8-6.2Z', STEEL_DK, null, 0.7);
}
// Fundeiro: cabelo ruivo em rabo, faixa do time na testa, pintura no rosto, saco de pedras e a funda
const RED = '#b9582c', RED_HI = '#e08a4c', HIDE = '#a9825a';
function slinger(u, C, era = 3) {
  const g = stride(u), fight = u.state === 'attack' && !u.walking, shot = u.attackAnim > 0, spin = fight && !shot && u.cooldown < 0.9, poor = era <= 2, armor = era >= 4, top = era >= 5, coat = armor ? (top ? '#8a8f96' : '#6e4a2c') : HIDE;
  if (spin || shot) { g.f = [3, 0]; g.n = [-2.6, 0]; g.y += 0.4; }
  humanLeg(true, g, '#57493a', '#3a2a1e'); humanLeg(false, g, '#75624a', '#513c2a');
  at(shot ? 0.6 : 0, g.y, shot ? 0.12 : spin ? -0.08 : u.walking ? 0.06 : 0, () => {
    // capa curta do time nas costas (II: sem capa; V: longa, com barra dourada)
    if (top) part('M-3.2-9C-7-5.6-8.4 0-10.4 7L-8 6L-6.6 8.6L-4.4 6.6L-2.4 7.4C-2.4 2-1.6-4-.6-9Z', C, () => { ellipse(-6.6, 0, 1.4, 6, tint(C, 0.74)); line('M-10 6.2L-8 5L-6.6 7.6L-4.4 5.6L-2.6 6.4', GOLD, 1.2); });
    else if (!poor) part('M-3.2-9C-5.6-6-6.4-1-7.6 3.6L-5.6 2.8L-4.8 4.8L-3 3.4L-1.6 4C-1.4 0-1.2-5-.6-9Z', tint(C, 0.82), () => { ellipse(-4.8, -2, 1.2, 5, C); if (near) line('M-3.4-5L-4.6 3', tint(C, 0.6), 0.6); });
    // mão de longe: segura uma pedra, pronta
    const fx = spin ? 7.4 : shot ? 3.4 : 5.8 + g.sw * 1.2, fy = spin ? -8.4 : shot ? -1.6 : -3.4;
    arm(3.3, -7.6, fx, fy, 1, TAN_DK, LEATHER, 1.4); stone(fx + 0.6, fy - 1.2);
    part(TUNIC, poor ? TAN : coat, () => { ellipse(-1.8, -8, 3, 2, poor ? '#efc39c' : top ? '#c3c9d0' : armor ? '#96704a' : '#c9a579'); ellipse(4.6, -2, 1.7, 8, poor ? TAN_DK : top ? '#5d636b' : armor ? '#4a2f1a' : '#7d5e3e');
      if (poor) fill('M-6-1.4C-2 0 3-.2 7-2L7 6L-6 6Z', '#a9825a');   // peito nu e saiote de couro
      if (top && near) for (const y of [-6.4, -4, -1.6]) line(`M-4 ${y}q1 1.4 2 0q1 1.4 2 0q1 1.4 2 0q1 1.4 2 0`, '#5d636b', 0.6);
      else if (armor && near) for (const [x, y] of [[-3, -6], [0, -5.6], [3, -6], [-2.4, -2.6], [.8, -2.2], [3.6, -2.8]]) dot(x, y, .65, '#d9c48a'); line('M-5 2.6C-2.4 3.6 2.6 3.5 5.4 2.4', C, 2); if (near && !armor) line('M-2 .4L-2.4 2M.8 .6L.8 2.4', '#7d5e3e', 0.6); });
    if (!poor) { line('M-3.4-9L3.6-1.6', OUT, 2.6); line('M-3.4-9L3.6-1.6', C, 1.8); }
    if (armor) { line('M3.4-9L-3.4-1.6', OUT, 2.4); line('M3.4-9L-3.4-1.6', top ? GOLD : LEATHER, 1.5); }   // tira do saco, na cor do time
    line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', OUT, 2.4); line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', LEATHER, 1.6);
    at(0.9, -13.2, shot ? 0.08 : 0, () => {
      if (!poor) part('M-2.6-2C-5-1.6-6.8.6-7 4C-6.8 5.6-6 6.4-4.8 7C-5 4.6-4.2 2.6-2.4 1.4Z', RED, () => ellipse(-4.8, .6, .8, 2.4, RED_HI), 0.85);   // rabo de cavalo
      part('M-2.7-.8C-2.6-3-.8-3.9.8-3.8C2.5-3.6 3.3-2.2 3.2-.8L4 .5C4 .9 3.6 1.1 3.2 1.1C3.2 2.5 2.2 3.4 1 3.3C-1.2 3.2-2.8 1.5-2.7-.8Z', TAN);
      dot(2.1, -0.3, 0.55, '#1d110a'); line('M1.1-1.6L3.1-1.2', '#5a2a16', 0.7); if (!poor) line('M.6 .9L2.6 .7', tint(C, 0.8), 0.9);
      if (armor) { line('M.4 2L2.6 1.8', tint(C, 0.8), 0.8); } line('M1.8 2.1L3 2', '#8c4a3a', 0.55);
      part('M-3.1-1C-3.6-4-1.4-5.4.8-5.2C2.8-5 3.9-3.8 3.6-2.4C2-3 .2-2.6-.6-1.6C-1.4-.6-1.4.8-2.4 1.4C-3 .6-3.1-.2-3.1-1Z', RED, () => ellipse(-0.6, -4.2, 2.4, 0.9, RED_HI));
      if (top) {   // gorro de ferro com pele e três penas
        part('M-1.6-6.6C-4-9.4-6.4-10-9-9.2C-7-8-5.6-6.4-4.2-4.2Z', C, null, 0.8);
        part('M-.2-7.2C-1.6-10.4-3.6-12.2-6-12.6C-4.6-11-3-9-2.4-6.4Z', '#f3ead2', null, 0.8);
        part('M-3.4-2C-3.4-5.4-1.2-7.2.8-7.2C3-7 4.2-5.2 4-2.4Z', STEEL, () => { ellipse(3, -4, 1.4, 2.6, STEEL_DK); ellipse(-1.2, -5, 1, 1.2, EDGE); });
        line('M-3.6-2.4C-1-3.6 1.6-3.6 4.2-2.8', OUT, 3); line('M-3.6-2.4C-1-3.6 1.6-3.6 4.2-2.8', '#8b8078', 2.2); dot(1.4, -5.2, 1, GOLD);
      } else if (armor) {   // capuz do time, com ponta caída
        part('M-3.2.8C-5-3.4-3-6.8 1-6.6C4.2-6.4 5-4 4.2-2L2.6-2.4C1-3.4-.8-2.8-1.4-1L-1.2 2.4Z', C, () => { ellipse(-1, -5, 2, .9, tint(C, 1.28)); line('M-3.6-1C-3.4-4 .4-6 3.6-4.4', tint(C, 0.66), 0.6); });
        part('M-3-4.6C-5.4-5-7-3-7.4 0C-5.8-1.4-4.6-1.6-3.6-1.4Z', tint(C, 0.8), null, 0.8);
      }
      if (poor || armor) return;
      line('M-3.1-2.4C-1-3.6 1.6-3.6 3.6-2.8', OUT, 2.2); line('M-3.1-2.4C-1-3.6 1.6-3.6 3.6-2.8', C, 1.4);
      part('M-3-2.6C-4.4-3-5.6-2.4-6.4-1C-5-1.2-4-1-3.2-1.4Z', C, null, 0.7);
    });
    if (armor) at(-3.8, .6, .15, () => part('M-1.8-1.4L1.8-1.4C2.6.4 2.4 2.4 1.4 3.2C0 3.8-1.6 3.4-2.2 2.4C-2.6 1-2.4 0-1.8-1.4Z', '#5a3d25', () => line('M-2 0L2 0', top ? GOLD : C, 1), 0.9));   // segundo bornal
    if (top) part('M-6-5.8C-5.8-9-3.8-10.4-1.8-10.2C0-10 1-8.6.8-7C-1.6-5.8-4-5.4-6-5.8Z', '#8b8078', () => ellipse(-3, -9, 1.8, .9, '#b9afa4'), 0.9);
    // saco de pedras na cintura
    at(2.4, 0.8, -0.1, () => { part('M-2-1.6L2-1.6C3 .6 3 2.6 1.8 3.6C.4 4.4-1.4 4.2-2.4 3.2C-3 1.8-2.8 .2-2-1.6Z', '#7a5432', () => ellipse(-1, .4, 1, 1.4, '#a97c4c'), 0.9); stone(-0.8, -2); stone(1, -1.8); });
    // mão de perto e a funda, sempre na frente
    const hx = spin ? 0.6 : shot ? 8.2 : -4.6 - g.sw * 1.4, hy = spin ? -19 : shot ? -9.4 : -1.6;
    arm(-2.6, -7.6, hx, hy, spin ? -1 : 1, TAN, armor ? (top ? STEEL : '#4a2f1a') : LEATHER, 1.5);
    if (spin) {
      const a = (1 - u.cooldown / 0.9) * 9 + 0.6, px = hx + Math.cos(a) * 9, py = hy + Math.sin(a) * 3.6;
      ctx.globalAlpha = 0.55; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.ellipse(hx, hy, 9, 3.6, 0, a - 2.6, a - 0.3); ctx.stroke(); ctx.globalAlpha = 1;
      sling(hx, hy, px, py, true);
    } else if (shot) { sling(hx, hy, hx + 5, hy + 4.6, false); const k = 1 - u.attackAnim / 0.3; line(`M${hx + 4 + k * 7} ${hy - 1.6}L${hx + 8 + k * 7} ${hy - 1.8}`, 'rgba(255,255,255,.6)', 0.9); stone(hx + 9 + k * 7, hy - 1.8); }
    else sling(hx, hy, hx - 0.6 - g.sw * 1.6, hy + 7.4, true);
    dot(hx, hy, 1.5, OUT); dot(hx, hy, 1.1, LEATHER);
  });
}
const stone = (x, y) => { dot(x, y, 1.35, OUT); dot(x, y, 0.95, '#a9adb0'); dot(x - 0.3, y - 0.3, 0.35, '#e4e7e9'); };
function sling(hx, hy, px, py, loaded) {   // dois cordões e a bolsa de couro
  for (const d of [-0.9, 0.9]) { line(`M${hx} ${hy}L${px + d} ${py}`, OUT, 1.3); line(`M${hx} ${hy}L${px + d} ${py}`, '#e0cfa4', 0.6); }
  part(`M${px - 1.9} ${py - .4}C${px - 1.2} ${py + 2} ${px + 1.2} ${py + 2} ${px + 1.9} ${py - .4}Z`, '#6e4a2c', null, 0.7);
  if (loaded) stone(px, py);
}
// Paveseiro: celada de aço com cauda, gambesão, besta e o pavês (escudo do tamanho do corpo) na cor do time
function paveser(u, C, era = 3) {
  const g = stride(u), fight = u.state === 'attack' && !u.walking, shot = u.attackAnim > 0, aim = shot || (fight && u.cooldown < 0.9), load = fight && !aim, iv = era >= 4, top = era >= 5;
  if (fight || shot) { g.f = [2.6, 0]; g.n = [-2.8, 0]; g.y += 0.8; }
  humanLeg(true, g, '#4a4a52', '#2e2620'); humanLeg(false, g, '#66666f', '#43362c');
  at(shot ? -0.7 : 0, g.y, u.walking ? 0.05 : 0, () => {
    const lift = u.walking ? -1.6 - Math.abs(g.sw) * 0.6 : 0, foot = -g.y - 0.3 + lift;   // parado, o pavês apoia no chão
    arm(3.3, -7.6, 7.2, -3 + lift, 1, '#8b7a5c', LEATHER, 1.4);
    part(TUNIC, '#bfa97f', () => { ellipse(-1.8, -8, 3, 2, '#dcc89c'); ellipse(4.6, -2, 1.7, 8, '#8f7b58'); if (near) line('M-2.6-9L-3.4 3M-.8-9.6L-1.4 3.4M1.2-9.6L1 3.4M3-9L3.4 3', '#8f7b58', 0.5); });
    if (iv && !top) part('M-4.4-8.6C-2-10 2.4-10 4.8-8.4L4.4-.8C1.6.4-1.8.4-4.2-.6Z', C, () => { ellipse(4, -4, 1.2, 4, tint(C, 0.7)); if (near) for (const y of [-7, -4.4, -1.8]) for (const x of [-2.8, -.2, 2.4]) dot(x, y, .55, EDGE); });   // brigantina
    if (top) { part('M-4.4-8.6C-2-10 2.4-10 4.8-8.4L4.6-2C3 .2 .6 1 -.6 1C-2.4.4-3.8-.6-4.2-1.8Z', STEEL, () => { ellipse(3.8, -4, 1.4, 4, STEEL_DK); ellipse(-2, -6.4, 1, 1.8, EDGE); line('M.2-9.4L.4.6', STEEL_DK, .8); line('M-4.2-8.4C-2 -9.8 2.4-9.8 4.6-8.2', GOLD, 1.2); }); }   // peitoral
    line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', OUT, 2.4); line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', LEATHER, 1.6);
    at(-3.4, 1, 0.15, () => { part('M-1.8-1L1.8-1L1.4 4.4L-1.4 4.4Z', '#5a3d25', () => line('M-2 .6L2 .6', C, 1.2), 0.9); line('M-.8-1.2L-.8-3.4M.8-1.2L.8-3.6', '#f3ead2', 1.1); });   // virotes
    at(0.9, -13, shot ? -0.05 : 0, () => {
      part('M-2.7-.8C-2.6-3-.8-3.9.8-3.8C2.5-3.6 3.3-2.2 3.2-.8L4 .5C4 .9 3.6 1.1 3.2 1.1C3.2 2.5 2.2 3.4 1 3.3C-1.2 3.2-2.8 1.5-2.7-.8Z', TAN);
      part('M-1.8 1C0 2 2.4 1.9 3.8 1.2C3.8 3 2.6 4.4 1 4.6C-.8 4.2-1.8 2.8-1.8 1Z', '#3b2a1e', null, 0.7);
      dot(2, -0.2, 0.55, '#1d110a');
      if (iv && !top) {   // chapéu de ferro de aba larga
        part('M-3.2-2.4C-3.2-5.6-1-7.2.8-7.1C2.8-7 4.2-5.4 4.1-2.4Z', STEEL, () => { ellipse(3.2, -4, 1.6, 3, STEEL_DK); ellipse(-1.2, -5.2, 1, 1.3, EDGE); line('M.6-7L.8-2.6', STEEL_DK, .9); });
        part('M-6.4-.8C-4.6-3.4 4.6-3.6 7-1.2C4.8 0-4.2.2-6.4-.8Z', STEEL, () => ellipse(.6, -.3, 6, .8, STEEL_DK));
        line('M-3.2-2.9C-1-2.2 2-2.3 4-2.9', C, 1.3);
        return;
      }
      if (top) {   // elmo fechado, crista dourada e plumas do time
        part('M-1-6C-3-10.4-7-11-10-8.4C-7.4-8.6-5.4-7.6-4.6-6C-6.4-6-8-5-8.8-3C-6.4-3.8-3.6-3.6-2-3Z', C, () => ellipse(-4.6, -8, 2.4, 1, tint(C, 1.3)), 0.9);
        part('M-3.4 3.4C-4.2-.6-3.8-5.4.8-6.4C3.8-6.2 4.8-3.6 4.6-1L5.2 1.6L3 3.8C.8 4.6-1.6 4.4-3.4 3.4Z', STEEL, () => { ellipse(-2.8, -.6, 1.2, 4, STEEL_DK); ellipse(-.6, -3.8, 1, 1.8, EDGE); });
        line('M.2-1.4L4.8-1.2', OUT, 1.5); line('M-2.8-4.6C-.8-6.8 2-6.8 4-4.6', GOLD, 1.3); dot(1, 1.4, .5, STEEL_DK); dot(2.8, 1.6, .5, STEEL_DK);
        return;
      }
      part('M-3.6-1C-3.8-4.6-1.2-6.4.8-6.2C3.2-6 4.6-3.8 4.4-1.4L2.2-1.6C-.4-1.4-2.4-.6-3.6.6L-6.4 1.6C-5.4.4-4.4-.4-3.6-1Z', STEEL, () => { ellipse(3.4, -3, 1.4, 3, STEEL_DK); ellipse(-1, -4.6, 1.2, 1.3, EDGE); });
      line('M.6-1.9L4.4-1.8', OUT, 1.1);
      part('M-.6-6C-2-8.6-5-9-7-7.2C-5-7.2-3.6-6.2-2.4-4.6Z', C, null, 0.8);
    });
    if (top) part('M-5.8-5.6C-6-9.2-3.8-10.8-1.6-10.4C.4-10 1.2-8.6 1-6.6C-1.4-5.4-3.8-5.2-5.8-5.6Z', STEEL, () => { ellipse(-3.2, -9, 1.8, .9, EDGE); line('M-5.6-5.8C-3.6-5.4-1.2-5.8.8-6.8', GOLD, 1.1); });
    // pavês: cobre pernas e barriga; a besta passa por cima dele
    const d = top ? `M4.8-9.6L4.8-13L7-13L7-11.2L8.6-11.2L8.6-13.6L10.8-13.6L10.8-11.2L12.4-11.2L12.4-13L14.6-13L14.6-9.6L14 ${foot - 2}L9.8 ${foot + 1}L5.4 ${foot - 2}Z`   // V: topo em ameias e pé em ponta
      : iv ? `M4.8-8L9.6-13.4L14.6-8L14 ${foot - 1.4}C11.8 ${foot + .4} 7.8 ${foot + .4} 5.4 ${foot - 1.4}Z`   // IV: mais alto, em bico
      : `M5.2-7.6C7-10.4 12-10.4 14-7.6L13.6 ${foot - 1.4}C11.6 ${foot + .4} 8 ${foot + .4} 5.8 ${foot - 1.4}Z`;
    line(d, OUT, 2.8); line(d, STEEL_DK, 1.8); fill(d, C);
    line(`M9.6-9.4L9.8 ${foot - .4}`, tint(C, 1.3), 2.2); line(`M12.6-7L12.4 ${foot - 2}`, tint(C, 0.66), 1.6);
    if (top) { line(d, GOLD, 1.3); fill('M6.6-6L8.2-3.6L9.7-7L11.2-3.6L13-6L12.4-.6L7.2-.6Z', GOLD); line('M7.4 1.6L12.2 1.6', GOLD, 1.6); }
    else if (iv) { line('M9.7-9L9.7 2.6M6.8-4.6L12.6-4.6', '#f3ead2', 2); dot(9.7, -4.6, 1.8, OUT); dot(9.7, -4.6, 1.3, STEEL); }
    else fill('M7.4-2.6L8.8-.8L9.7-3L10.8-.8L12.2-2.6L11.8 1.6L7.8 1.6Z', '#f3ead2');
    if (near) for (const y of [-6.6, foot - 2.6]) for (const x of [7, 12.4]) dot(x, y, 0.55, EDGE);
    // mão de perto e a besta, sempre na frente
    const hx = aim ? 4.4 : load ? 2.6 : -5.4 - g.sw * 0.6, hy = aim ? -10.6 : load ? -4 : -3.6, ang = aim ? 0 : load ? 1.3 : -1.75;
    arm(-2.6, -7.6, hx, hy, 1, top ? STEEL : iv ? tint(C, 0.9) : '#bfa97f', LEATHER, 1.5);
    at(hx, hy, ang, () => { ctx.scale(0.85, 0.85); crossbow(!shot && (!fight || aim)); });
    dot(hx, hy, 1.5, OUT); dot(hx, hy, 1.1, LEATHER);
    if (shot) { const k = 1 - u.attackAnim / 0.3; line(`M${13 + k * 8} ${hy - .7}L${18 + k * 8} ${hy - .7}`, '#f3ead2', 0.9); }
  });
}
function crossbow(ready) {
  stick(-7, 0.4, 7.4, 0, 2, WOOD_LT);
  const c = 'M4.4-7C7.2-4.4 7.6-2 7.4 0C7.6 2 7.2 4.4 4.4 7'; line(c, OUT, 2.8); line(c, STEEL, 1.6);
  line(ready ? 'M4.4-7L-1.6 0L4.4 7' : 'M4.4-7L4.4 7', '#f1ead8', 0.7);
  if (ready) { line('M-1.6-.8L9.6-.8', OUT, 1.5); line('M-1.6-.8L9.6-.8', '#e0cfa4', 0.8); part('M9.2-2L12.6-.8L9.2.4Z', STEEL, null, 0.7); }
}
// Montante: boina larga com duas plumas, mangas bufantes e uma perna na cor do time, peitoral de aço e a espada de duas mãos
function greatsword(u, C, era = 4) {
  const top = era >= 5;
  const g = stride(u), b = blow(u), v = b.v, l = Math.max(0, v) * 2.6, hit = v !== 0;
  if (!u.walking) { g.f = hit ? [2 + l, 0] : [2.6, 0]; g.n = hit ? [-2.6 - Math.abs(v), 0] : [-2.6, 0]; }
  humanLeg(true, g, '#3b332c', '#241a14'); humanLeg(false, g, C, '#3d291b');
  at(l, g.y, (u.walking ? 0.05 : 0) + v * 0.15, () => {
    // mão: parado, a espada fica de ponta no chão à frente; andando, atravessada; no golpe, da nuca até a frente
    const rest = !hit && !u.walking;
    const hx = hit ? (v > 0 ? lerp(-3, 6, v) : lerp(4, -3, -v)) : rest ? 7.4 : 3.4, hy = hit ? (v > 0 ? lerp(-13, -5.4, v) : lerp(-3, -12, -v)) : rest ? -6.6 : -3.4;
    const ang = hit ? (v > 0 ? lerp(-0.7, 1.75, v) : lerp(0.75, -0.95, -v)) : rest ? Math.PI : 0.7;
    const h2x = hx - Math.sin(ang) * 3.4, h2y = hy + Math.cos(ang) * 3.4;
    const puff = (x, y, r) => { dot(x, y, r + 0.6, OUT); dot(x, y, r, C); dot(x - 0.6, y - 0.7, r * 0.45, tint(C, 1.35)); if (near) line(`M${x - 1} ${y - 1.6}L${x - .6} ${y + 1.8}M${x + 1} ${y - 1.6}L${x + 1.3} ${y + 1.6}`, '#f3ead2', 0.7); };
    if (top) part('M-2.6-9.6C-7.4-7.6-9.6-1-11.8 7.2L-9 5.8L-7.6 8.6L-5.2 6L-2.8 7.4C-2.4 2-1.8-4-.2-9.4Z', C, () => { ellipse(-7.6, 0, 1.6, 6, tint(C, 0.72)); line('M-11.4 6.2L-9 4.8L-7.6 7.6L-5.2 5L-3 6.4', GOLD, 1.3); });   // capa longa
    arm(3.4, -7.8, h2x, h2y, 1, tint(C, 0.7), LEATHER, 1.6);
    part(TUNIC, '#4a3a2c', () => ellipse(4.6, -2, 1.7, 8, '#2f241a'));
    part('M-3.9-7.6C-3.4-9.3-1.6-9.9.4-9.9C2.6-9.9 4.2-9 4.5-7.4C4.8-5 4.2-3 3.8-1.6L-3.4-1.4C-3.8-3.4-4.4-5.4-3.9-7.6Z', STEEL, () => { ellipse(4.4, -4, 1.7, 5, STEEL_DK); ellipse(-2, -7.4, 1.4, 1.8, EDGE); line('M1-9.6L1.4-1.6', STEEL_DK, 0.7); if (top) { line('M-4-7.8C-1.6-9.4 2.6-9.4 4.6-7.6', GOLD, 1.3); fill('M.9-7L2.6-4.6L.9-2.4L-.8-4.6Z', GOLD); } });
    if (top) part('M-4-2L4.2-2.2L5 3C3.4 3.8 2 3.6 1 2C-.2 3.8-2.4 4-4.4 3Z', STEEL, () => { line('M-4.2 2.8C-2.4 3.8-.2 3.6 1 1.8C2 3.4 3.4 3.6 4.8 2.8', GOLD, 1.1); }, .9);   // coxotes
    line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', OUT, 2.6); line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', LEATHER, 1.8); dot(1.6, -0.7, 0.9, GOLD);
    at(0.9, -13, v * -0.05, () => {
      part('M-2.7-.8C-2.6-3-.8-3.9.8-3.8C2.5-3.6 3.3-2.2 3.2-.8L4 .5C4 .9 3.6 1.1 3.2 1.1C3.2 2.5 2.2 3.4 1 3.3C-1.2 3.2-2.8 1.5-2.7-.8Z', TAN);
      if (top) {   // elmo fechado com três plumas
        part('M-2.4-5C-5.6-11.4-11-11.6-12.8-7C-10.4-8.6-8.4-8-7-6C-6-4.6-4.4-4.2-3-4.6Z', C, () => line('M-3.4-5.4C-6-9.6-9-9.8-11.6-7.4', tint(C, 1.4), .8), .9);
        part('M-1-6C-2.6-12-7-13.8-10-12.2C-7.4-11.8-5.6-10.4-4.8-8.4C-4-6.8-2.8-6-1-6Z', '#f3ead2', null, .9);
        part('M.6-6.4C.4-11.6 2.8-14.4 6-14.2C4.2-12.4 3.6-10 3.6-6.2Z', C, null, .9);
        part('M-3.6 3.4C-4.4-.6-4-5.4.8-6.4C4-6.2 5-3.6 4.8-1L5.6 1.4L3.2 4C1 4.8-1.6 4.6-3.6 3.4Z', STEEL, () => { ellipse(-3, -.6, 1.2, 4, STEEL_DK); ellipse(-.6, -3.8, 1, 1.8, EDGE); });
        line('M.2-1.2L5-1', OUT, 1.6); line('M-3-3.6C-1-5 2.4-5.2 4.6-3.4', GOLD, 1.3); line('M-3.4 3.4C-1.4 4.6 1.2 4.6 3.4 3.8', GOLD, 1.2); dot(1.2, 1.6, .5, STEEL_DK); dot(3, 1.8, .5, STEEL_DK);
        return;
      }
      part('M-3-1.6C-4 .6-3.8 2.6-3 4C-2 3-1.6 1.4-1.4-.8Z', '#4b3524', null, 0.7);
      part('M.2 1.6C1.6 1.2 3 1.4 4.4 2.2C3.2 2.2 2.6 2.8 2.2 2.6C1.4 2.8.8 2.4.2 1.6Z', '#4b3524', null, 0.6);   // bigode
      dot(2.1, -0.3, 0.55, '#1d110a');
      // plumas e boina
      part('M-2.6-4C-5-9.4-10-9.6-11.6-5.4C-9.4-6.8-7.6-6.4-6.4-4.6C-5.4-3.4-4-3-2.6-4Z', C, () => line('M-3-4.4C-5.6-7.8-8.4-8-10.6-5.8', tint(C, 1.4), 0.8), 0.9);
      part('M-1.8-4.6C-2.6-9.6-6.4-11.4-9-10C-6.6-9.6-5-8.4-4.4-6.4C-3.8-5-3-4.4-1.8-4.6Z', '#f3ead2', null, 0.9);
      part('M-6-2.6C-5.4-5.6-2-6.6 1.4-6.4C5-6.2 7.2-4.6 6.6-2.8C3.6-1.8-2.4-1.6-6-2.6Z', '#2f2a35', () => ellipse(-0.6, -5.2, 3.6, 1.1, '#554c60'));
      line('M-4.6-2.6C-1.4-1.9 2.6-2 5.4-2.8', C, 1.2);
    });
    if (v > 0) at(-0.6, -7.4, 0, () => slash(b.p, 27, -1.9, 0.7));   // golpe largo: pega vários
    arm(-2.6, -7.6, hx, hy, 1, C, LEATHER, 1.7);
    if (top) for (const [x, y, r] of [[-3.4, -7.6, 3.2], [3.8, -8.4, 2.4]]) { dot(x, y, r + .6, OUT); dot(x, y, r, STEEL); dot(x - .7, y - .8, r * .45, EDGE); line(`M${x - r} ${y + 1}Q${x} ${y + r + .8} ${x + r} ${y + 1}`, GOLD, 1.2); }
    else { puff(-3.4, -7.4, 2.7); puff(3.6, -8.2, 1.9); }
    // a espada vai na frente de tudo, com as duas mãos no cabo
    at(hx, hy, ang, top ? flamberge : bigSword);
    for (const [x, y] of [[h2x, h2y], [hx, hy]]) { dot(x, y, 1.6, OUT); dot(x, y, 1.2, LEATHER); }
  });
}
function flamberge() {   // V: lâmina ondulada com guarda dourada
  line('M0-1L0 5.6', OUT, 2.6); line('M0-1L0 5.6', '#7a2f24', 1.6); dot(0, 6.4, 2, OUT); dot(0, 6.4, 1.5, GOLD);
  part('M-1.5-1.8L-1.5-5.2L-3.4-6.8L-1.4-7.6C-2.8-9-.4-10.4-1.6-12C-3-13.6-.4-14.8-1.4-16.8L0-21L1.4-16.8C.4-15.2 3-13.8 1.6-12.2C.4-10.6 2.8-9.2 1.4-7.6L3.4-6.8L1.5-5.2L1.5-1.8Z', STEEL, () => { line('M-.4-2L-.3-18', EDGE, 0.9); line('M.7-2L.6-18', STEEL_DK, 0.7); });
  line('M-5.6-2.6C-3.6-.8-1.6-1.4 0-1.4C1.6-1.4 3.6-.8 5.6-2.6', OUT, 3); line('M-5.6-2.6C-3.6-.8-1.6-1.4 0-1.4C1.6-1.4 3.6-.8 5.6-2.6', GOLD, 1.8); dot(0, -1.4, 1.2, '#c0392b');
}
function bigSword() {
  line('M0-1L0 5.6', OUT, 2.6); line('M0-1L0 5.6', LEATHER, 1.6); dot(0, 6.4, 1.7, OUT); dot(0, 6.4, 1.2, GOLD);
  part('M-1.5-1.8L-1.5-5.2L-2.8-6.4L-1.5-7.4L-1.4-16.4L0-19.6L1.4-16.4L1.5-7.4L2.8-6.4L1.5-5.2L1.5-1.8Z', STEEL, () => { line('M-.7-2L-.6-17', EDGE, 0.9); line('M.6-2L.5-17', STEEL_DK, 0.7); });
  line('M-4.8-1.4L4.8-1.4', OUT, 2.8); line('M-4.8-1.4L4.8-1.4', '#b98f45', 1.7); dot(-4.8, -1.4, 1, GOLD); dot(4.8, -1.4, 1, GOLD);
}
// Cavaleiro negro: cavalo negro com testeira de ferro, armadura negra, elmo de chifres e mangual; o time vai no manto, na pluma e no escudo
const NIGHT = '#3b3f4a', NIGHT_HI = '#7d8596', NIGHT_DK = '#23262e';
export const PRETO = { body: '#35302f', light: '#5c5452', belly: '#1f1b1b', leg: '#2e2929', farLeg: '#1a1717', hoof: '#0d0b0b', mane: '#141112' };
const DRAPE = 'M-11.2-16.8C-6-15.6 2-15.8 7.2-17.4C9-13.4 9.4-8.6 8.8-3.6L6.6-6L4.6-2.8L2.2-5.6L-.2-2.4L-2.6-5.4L-5.2-2.4L-7.4-5.6L-10.6-3C-11.8-7.4-12-12.4-11.2-16.8Z';
function blackknight(u, C) {
  const S = HORSE, H = PRETO, g = horseGait(u), b = blow(u), v = b.v;
  ellipse(0, 0, 13.6, 4.6, 'rgba(0,0,0,.24)');
  const nod = g.run ? 0.26 + Math.sin(g.t * TAU) * 0.09 : Math.sin(G.time * 1.9 + u.id) * 0.04;
  const neck = fn => at(8, -15.6, nod, fn), head = fn => neck(() => at(4, -9.4, g.run ? -0.12 : 0.1, fn));
  horseLegs(g, H, true);
  at(0, g.y, g.tilt, () => at(-10, -16, g.run ? 0.5 + Math.sin(g.t * TAU) * 0.18 : 0.06, () => { ctx.translate(10, 16); part(S.tail, H.mane); }));
  horseLegs(g, H, false);
  at(0, g.y, g.tilt, () => {
    neck(() => line(S.neck, OUT, 0.95));
    part(S.trunk, H.body, () => { ellipse(-7, -17.6, 5, 2, H.light); ellipse(8, -17, 3, 1.8, H.light); });
    coxas(g, H, () => { ellipse(-7, -17.6, 5, 2, H.light); ellipse(8, -17, 3, 1.8, H.light); });
    neck(() => {
      fill(S.neck, H.body);
      part('M-2.8-2C-1-4.4.4-7.4 1.8-9.6L6.4-8.4C6.6-5 5.6-.4 3.4 3.4C.6 3.4-2 1-2.8-2Z', NIGHT, () => { ellipse(5.6, -3, 1.4, 7, NIGHT_HI); line('M-3-1.6L6 1.4M-1.2-4.2L7-1.8M.4-7L7.4-5', NIGHT_DK, 0.9); });
    });
    head(() => {
      part(S.ear, H.body);
      part(S.head, H.body, () => ellipse(7.6, 5, 2, 1.8, H.belly));
      part('M-1.8-3C.4-4.2 2.4-3 3.6-1.8L8 2.4L6.6 3.6C4.2 2.2 1.4 1.2-.8.8Z', NIGHT, () => line('M0-2.4L7 2.6', NIGHT_HI, 1), 0.8);
      part('M1.6-3.2L4.4-7.6L3.8-2.2Z', STEEL, null, 0.7);   // esporão na testa
      dot(1.9, -0.5, 0.8, '#e0492e'); dot(7.7, 4, 0.4, '#000');
      line('M4.6-1L3.4 4.4M-1.6 1.8L4.2 2.6', OUT, 0.8); if (near) line('M3.9 3.2C1-.2-2 6-6 8', LEATHER, 0.6);
    });
    neck(() => part(S.mane, H.mane, null, 0.7));
    // manto do time, comprido e rasgado em pontas
    part(DRAPE, C, () => { ellipse(-5, -13, 3, 4, tint(C, 1.25)); ellipse(7.8, -9, 1.8, 8, tint(C, 0.66)); line('M-12-13.6C-6-12.4 2-12.6 10-14', NIGHT_DK, 1.4); if (near) line('M-6-12L-6.4-4M.4-12L.2-4', tint(C, 0.7), 0.7); });
    part('M5-17.6C7.4-18.8 10-18 10.8-16C11.4-13.2 10.8-10.8 9.4-9C7.6-8 6-8.2 5-8.8C5.8-11.6 5.8-14.6 5-17.6Z', NIGHT, () => { ellipse(9.8, -15, 1.3, 3, NIGHT_HI); line('M5-13.6L11-14.4M5-10.8L11-11.6', NIGHT_DK, 0.8); });
    part('M-6-18.6C-6.2-21.4-4.8-22-4-21.2C-2-19.4 1.6-19.4 3.2-21C4-21.6 4.6-20.6 4.2-18.6C1.4-17.2-3-17.2-6-18.6Z', NIGHT_DK);   // sela
    const hipY = -19.4 - (g.run ? Math.max(0, Math.sin(g.t * TAU + 1)) * 0.7 : 0), RL = { up: 5.6, low: 6, w0: 2.3, w1: 1.5, w2: 1.3, toe: 2 };
    const thigh = () => { line(`M-.6 ${hipY + .6}L3.8 ${hipY + 5}L2.8-8.6L5.4-8.2`, OUT, 4.2); line(`M-.6 ${hipY + .6}L3.8 ${hipY + 5}L2.8-8.6`, NIGHT, 2.8); line('M2.8-8.6L5.4-8.2', NIGHT_DK, 2.6); dot(3.8, hipY + 5, 1.5, NIGHT_HI); };
    thigh();
    at(-0.4, hipY, (g.run ? 0.12 : 0) + v * 0.18, () => {
      const hx = v > 0 ? lerp(-2, 7, v) : lerp(3.6, -3, -v), hy = v > 0 ? lerp(-15, -6, v) : lerp(-2.4, -14, -v);
      arm(3.4, -7.8, 7.4, -2.6, 1, NIGHT_DK, NIGHT_DK, 1.7);
      // peitoral negro
      part('M-3.9-7.6C-3.4-9.3-1.6-9.9.4-9.9C2.6-9.9 4.2-9 4.5-7.4C4.8-5 4.2-3 3.8-1.2L-3.6-1C-4-3-4.4-5.4-3.9-7.6Z', NIGHT, () => { ellipse(4.6, -4, 1.6, 5, NIGHT_DK); ellipse(-2, -7.4, 1.3, 1.9, NIGHT_HI); line('M1-9.6L1.4-1.4', NIGHT_HI, 0.6); });
      line('M-3.6-1.4C-1.4-.7 1.8-.7 3.8-1.5', OUT, 2.6); line('M-3.6-1.4C-1.4-.7 1.8-.7 3.8-1.5', C, 1.7);
      // elmo fechado com chifres e pluma do time
      const elmo = () => at(0.9, -13, v * -0.06, () => {
        part('M-1.6-5C-3-10.4-8.6-11.8-12-8.2C-9-8.8-7.2-8-6.4-6.2C-8-6-9-5-9.4-3.4C-7-4.6-4.6-4.4-2.4-3Z', C, () => line('M-2.4-5.4C-5-9-8.6-9.6-11-8', tint(C, 1.4), 0.8), 0.9);
        part('M-3.4-2.4C-3.2-5.4-1-6.6 1-6.4C3.2-6.2 4.4-4.6 4.4-2.4L4.6 2.6C3 3.8-1.4 4-3 2.8Z', NIGHT, () => { ellipse(-1.4, -3.6, 1, 2.4, NIGHT_HI); ellipse(4, 0, 1, 4, NIGHT_DK); });
        line('M.4-1.4L4.4-1.2', OUT, 1.8); dot(2.6, -1.3, 0.55, '#ff8a4a'); if (near) for (const y of [1, 2.2]) dot(3, y, 0.35, '#000');
        part('M-1.4-5.4C-3-7.4-3.2-9.6-2-11.4C-1.8-9.2-.6-7.8 1-6.4Z', '#e9e1cc', null, 0.8);
        part('M2.4-5.8C4.6-6.6 6.2-8.4 6-11C7.6-8.8 7-5.8 4.2-4.2Z', '#e9e1cc', null, 0.8);
      });
      elmo();
      if (v > 0) at(-0.6, -7.4, 0, () => slash(b.p, 22, -1.75, 0.5));
      // escudo pontudo do time no braço de trás
      at(-4.8, -4.6, -0.1, () => { const d = 'M-3.6-5L3.6-5L3.4 1C2.6 3.8 1 5.4 0 6.2C-1 5.4-2.6 3.8-3.4 1Z'; line(d, OUT, 2.4); line(d, STEEL_DK, 1.4); fill(d, C); clipped(d, () => { ellipse(-2, -2, 1.2, 3, tint(C, 1.28)); fill('M-4-1.6L4-1.6L4 .6L-4 .6Z', NIGHT_DK); }); });
      // braço de perto e o mangual, sempre na frente
      arm(-2.6, -7.6, hx, hy, 1, NIGHT, NIGHT_DK, 1.8);
      sobreOmbro(-2.6, -7.6, elmo);
      part('M-5.6-6C-5.8-9.2-3.8-10.6-1.8-10.2C-.2-9.8.6-8.4.4-6.8C-1.6-5.6-3.8-5.6-5.6-6Z', NIGHT, () => ellipse(-3.2, -9, 1.6, .9, NIGHT_HI), 0.9);
      part('M-4.6-9.4L-6.4-12.8L-2.8-10.2Z', STEEL, null, 0.7);
      const ha = v > 0 ? lerp(-0.6, 1.5, v) : lerp(1.95, -0.9, -v), tx = hx + Math.sin(ha) * 6.4, ty = hy - Math.cos(ha) * 6.4;
      const ca = v > 0 ? lerp(-1.5, 2.1, v) : v < 0 ? lerp(3.1, -1.9, -v) : 3.05 + (g.run ? Math.sin(g.t * TAU) * 0.3 : 0);
      const bx = tx + Math.sin(ca) * 6.2, by = ty - Math.cos(ca) * 6.2;
      at(hx, hy, ha, () => stick(0, 2.4, 0, -6.4, 1.4, WOOD_LT));
      line(`M${tx} ${ty}L${bx} ${by}`, OUT, 1.9); line(`M${tx} ${ty}L${bx} ${by}`, STEEL_DK, 0.9); if (near) for (const k of [0.3, 0.6]) dot(lerp(tx, bx, k), lerp(ty, by, k), 0.6, EDGE);
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8, c = Math.cos(a), s = Math.sin(a); line(`M${bx + c * 1.8} ${by + s * 1.8}L${bx + c * 4} ${by + s * 4}`, OUT, 1.7); line(`M${bx + c * 1.8} ${by + s * 1.8}L${bx + c * 3.6} ${by + s * 3.6}`, STEEL, 0.7); }
      dot(bx, by, 2.8, OUT); dot(bx, by, 2.2, '#8b939c'); dot(bx - 0.7, by - 0.7, 0.8, EDGE);
      dot(hx, hy, 1.7, OUT); dot(hx, hy, 1.25, NIGHT);
    });
  });
}
export const MERCS = { axeman, slinger, paveser, greatsword, blackknight };

// ---------- Mercenários da França (candidatos): Coustillier, Voulgier e Gendarme ----------
const WHITE = '#f6f1e2', BRIG_BELT = 'M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', SKINF = '#e8b98f';
const COTE = 'M-3.9-7.8C-3.3-9.4-1.4-10 .4-10C2.6-10 4-9 4.5-7.6C4.9-4.4 4.6-1.6 5.2 3.2C2 4.6-1.8 4.6-5 3.2C-4.4 .2-4.2-4-3.9-7.8Z';
const belt = gold => { line(BRIG_BELT, OUT, 2.4); line(BRIG_BELT, gold ? GOLD : LEATHER, 1.5); };
const cross = (x, y, k = 1) => { line(`M${x} ${y - 2.6 * k}L${x} ${y + 2.8 * k}M${x - 2 * k} ${y - .6 * k}L${x + 2 * k} ${y - .6 * k}`, WHITE, 1.25 * k); };
const studs = (c, ys) => { if (near) for (const y of ys) for (const x of [-2.8, -.2, 2.4]) dot(x, y, .5, c); };
// Coustillier: o auxiliar do homem de armas. Coustille (faca-espada larga) e broquel; II pano acolchoado, III jaque com a cor do time,
// IV brigandina e celada, V placas nas pernas, friso dourado e pluma
function coustille(era) {
  const long = era >= 4 ? 13.6 : 11.6;
  part(`M-1.1-1.4L-1.7-${long - 3}L.4-${long + 1.4}L1.6-${long - 2.4}L1.1-1.4Z`, STEEL, () => { line(`M-1-1.6L-1.4-${long - 3}`, EDGE, .9); line(`M.5-1.6L.7-${long - 2.6}`, STEEL_DK, .7); });
  line('M-3-1.2L3-1.2', OUT, 2.4); line('M-3-1.2L3-1.2', era >= 5 ? GOLD : STEEL_DK, 1.4);
  line('M0-.4L0 2.6', OUT, 2.1); line('M0-.4L0 2.6', LEATHER, 1.2); dot(0, 3.2, 1.2, OUT); dot(0, 3.2, .85, era >= 5 ? GOLD : STEEL);
}
function buckler(C, era) {
  ellipse(0, 0, 4.4, 4.8, OUT); ellipse(0, 0, 3.9, 4.3, era >= 4 ? STEEL : WOOD_LT); ellipse(0, 0, 3, 3.4, C); ellipse(-1, -1.2, 1.2, 1.4, tint(C, 1.3));
  dot(0, 0, 1.6, OUT); dot(0, 0, 1.15, era >= 5 ? GOLD : STEEL);
}
function coustillier(u, C, era = 3) {
  const g = stride(u), b = blow(u), v = b.v, l = Math.max(0, v) * 2.4, iv = era >= 4, top = era >= 5;
  if (!u.walking && v) { g.f = [1.6 + l, 0]; g.n = [-2 - Math.abs(v), 0]; g.y += Math.max(0, v) * .6; }
  humanLeg(true, g, iv ? STEEL_DK : '#4f3e2e', '#3a2a1e'); humanLeg(false, g, top ? STEEL : iv ? '#8f969e' : era === 2 ? '#9a8262' : '#6b563f', '#513c2a');
  at(l, g.y, (u.walking ? .05 : 0) + v * .14, () => {
    const sleeve = iv ? STEEL_DK : era === 3 ? '#8b9199' : '#cbb68c';
    arm(3.3, -7.6, v > 0 ? 6.4 : 7 + g.sw * 1.2, v > 0 ? -4.6 : -4.2, 1, tint(sleeve, .8), LEATHER, 1.5);
    const hx = v > 0 ? lerp(-3.4, 5, v) : lerp(-5 - g.sw * 1.2, -4, -v), hy = v > 0 ? lerp(-13, -6, v) : lerp(-2, -12.4, -v), ang = v > 0 ? lerp(-.5, 1.75, v) : lerp(-.6, -.9, -v);
    if (era <= 2) part(TUNIC, '#d8c7a0', () => { ellipse(4.6, -2, 1.7, 8, '#a8956c'); for (const x of [-2.8, -.9, 1, 2.9]) line(`M${x} -9L${x * 1.12} 4.4`, '#8f7c55', .55); line('M-5 2.6C-2.4 3.6 2.6 3.5 5.4 2.4', C, 2.2); });
    else if (era === 3) { part(COTE, '#d8c7a0', () => { ellipse(4.6, -2, 1.5, 7, '#a8956c'); for (const x of [-2.8, -.9, 1, 2.9]) line(`M${x} -9L${x * 1.12} 4.4`, '#8f7c55', .55); }); part('M-2.7-9.5L-.9-9.8L.5-8L2-9.8L3.5-9.3C3.7-5 3.7-2 3.9 1L.6 1.6L-3.2 1C-3-3-3-5.2-2.7-9.5Z', C, () => { ellipse(-1.8, -6, 1.4, 4, tint(C, 1.25)); ellipse(3.8, -2, 1.2, 6, tint(C, .68)); }, .85); cross(.5, -4.4, .85); }
    else { part(COTE, C, () => { ellipse(-1.8, -6.4, 1.6, 4, tint(C, 1.25)); ellipse(4.6, -2, 1.6, 8, tint(C, .66)); studs(top ? GOLD : EDGE, [-7, -4.6, -2.2]); if (top) line('M-4.8 2.6C-1.8 3.8 2 3.8 5 2.6', GOLD, 1.2); }); line('M-4.2 2.8L5 2.8', STEEL_DK, .6); }
    belt(top);
    const cabeca = () => at(.9, -13.2, v * -.05, () => {
      if (era <= 2) HATS.leather(C); else if (era === 3) HATS.kettle(C); else HATS.francsallet(C, top);
      if (era === 3) line('M-3.2-2.8C-1-2.2 2-2.3 3.6-2.8', C, 1.1);
    });
    cabeca();
    at(6.8 + (v > 0 ? -.4 : g.sw * 1.2), v > 0 ? -4.6 : -4.2, 0, () => buckler(C, era));
    if (v > 0) at(-.6, -7.4, 0, () => slash(b.p, 17, -1.75, .3));
    arm(-2.8, -7.4, hx, hy, 1, sleeve, LEATHER, 1.6);
    if (iv) part('M-6-5.4C-6-9-4-10.8-2-10.6C0-10.4 1-9 .8-6.6C-1.4-5.4-4-5-6-5.4Z', STEEL, () => { ellipse(-3, -9, 1.8, .9, EDGE); if (top) line('M-5.8-5.6C-3.8-5.2-1.4-5.6.6-6.8', GOLD, 1.1); });
    sobreOmbro(-2.8, -7.4, cabeca);
    at(hx, hy, ang, () => coustille(era)); dot(hx, hy, 1.7, OUT); dot(hx, hy, 1.25, LEATHER);
  });
}
// Voulgier: a voulge é uma lâmina estreita e comprida, de um gume, no alto da haste (não é a alabarda)
function voulge(top) {
  stick(0, 12, 0, -19, 1.25, WOOD_LT);
  part('M-1.2-18L-1.4-26C-1-29.6 .6-32.4 2.4-34.6C3.4-30.4 3.6-25 2.6-20.4L1.2-18Z', STEEL, () => { line('M2.4-34C3.4-30 3.4-25 2.4-20.4', EDGE, 1.1); line('M-.6-19L-.8-28', STEEL_DK, .8); });
  part('M-1.2-23L-4.4-24.4L-1.3-25.4Z', STEEL_DK, null, .7);   // espigão nas costas
  line('M-1.8-18L1.8-18', OUT, 3); line('M-1.8-18L1.8-18', top ? GOLD : STEEL_DK, 1.8);
}
function voulgier(u, C, era = 4) {
  const g = stride(u), b = blow(u), v = b.v, l = Math.max(0, v) * 2.6, top = era >= 5, hit = v !== 0;
  if (!u.walking) { g.f = hit ? [2 + l, 0] : [2.6, 0]; g.n = hit ? [-2.6 - Math.abs(v), 0] : [-2.6, 0]; }
  humanLeg(true, g, '#3b3f4a', '#241a14'); humanLeg(false, g, top ? STEEL : '#8f969e', '#3d291b');
  at(l, g.y, (u.walking ? .05 : 0) + v * .15, () => {
    const hx = hit ? (v > 0 ? lerp(-2, 6, v) : lerp(4, -2, -v)) : 5.6 + g.sw * .5, hy = hit ? (v > 0 ? lerp(-12, -5, v) : lerp(-4, -11, -v)) : -4.6;
    const ang = hit ? (v > 0 ? lerp(-.6, 1.8, v) : lerp(.2, -.8, -v)) : .12, h2x = hx - Math.sin(ang) * 5, h2y = hy + Math.cos(ang) * 5;
    arm(3.4, -7.8, h2x, h2y, 1, STEEL_DK, LEATHER, 1.6);
    part(COTE, '#5a6069', () => { ellipse(4.6, -2, 1.6, 8, '#3b3f4a'); if (near) for (const y of [-7, -4.6, -2.2, .2, 2.4]) line(`M-4 ${y}q1 1.2 2 0q1 1.2 2 0q1 1.2 2 0q1 1.2 2 0`, '#8f969e', .5); });   // cota
    part('M-2.9-9.6L-.9-9.9L.5-8L2.1-9.9L3.7-9.3C4-5 3.9-1 4.4 4.2L.6 5L-3.6 4.2C-3.2-1-3.2-5.2-2.9-9.6Z', C, () => { ellipse(-1.8, -6, 1.5, 4.4, tint(C, 1.25)); ellipse(3.9, -1, 1.2, 7, tint(C, .68)); if (top) line('M-3.6 3.5L.6 4.3L4.4 3.5', GOLD, 1.1); }, .85);   // huca
    cross(.5, -4.6); belt(top);
    const cabeca = () => at(.9, -13, v * -.05, () => { HATS.francsallet(C, top); part('M-2 3.6L3.8 2.4L3.6 5.4L0 6.2Z', STEEL, () => ellipse(1.4, 5.4, 2.4, .7, STEEL_DK), .9); });   // celada e babeira
    cabeca();
    if (v > 0) at(-.6, -7.4, 0, () => slash(b.p, 30, -1.8, .5));
    arm(-2.6, -7.6, hx, hy, 1, top ? STEEL : STEEL_DK, LEATHER, 1.7);
    part('M-5.8-5.6C-6-9.2-3.8-10.8-1.6-10.4C.4-10 1.2-8.6 1-6.6C-1.4-5.4-3.8-5.2-5.8-5.6Z', STEEL, () => { ellipse(-3.2, -9, 1.8, .9, EDGE); if (top) line('M-5.6-5.8C-3.6-5.4-1.2-5.8.8-6.8', GOLD, 1.1); });
    sobreOmbro(-2.6, -7.6, cabeca);
    at(hx, hy, ang, () => voulge(top));
    for (const [x, y] of [[h2x, h2y], [hx, hy]]) { dot(x, y, 1.6, OUT); dot(x, y, 1.2, LEATHER); }
  });
}
// Gendarme: homem de armas a cavalo, em arnês branco, lança com flâmula; o cavalo leva a cobertura do time com a cruz branca
const RUCO = { body: '#d8d2c6', light: '#f2eee4', belly: '#b3aa99', leg: '#c3bcae', farLeg: '#8d8576', hoof: '#3a342c', mane: '#8f887a' };
function lance(C, top) {
  stick(0, 7, 0, -27, 1.5, '#c89c62'); part('M-1.5-26.6L0-33L1.5-26.6Z', STEEL, null, .8);
  part('M-3-1.6L3-1.6L1.4-4.4L-1.4-4.4Z', STEEL, null, .8);   // arandela
  part('M.6-25.4L10-23.8L6.6-21.8L9.6-19.4L.6-19.6Z', C, () => line('M3.4-25L3.4-19.8M1-22.6L7-22.4', WHITE, 1.1), .9);
  if (top) line('M0-9L0-16', GOLD, 1.6);
}
function gendarme(u, C, era = 5) {
  const S = HORSE, H = RUCO, g = horseGait(u), b = blow(u), v = b.v, top = era >= 5;
  ellipse(0, 0, 13.6, 4.6, 'rgba(0,0,0,.24)');
  const nod = g.run ? .26 + Math.sin(g.t * TAU) * .09 : Math.sin(G.time * 1.9 + u.id) * .04;
  const neck = fn => at(8, -15.6, nod, fn), head = fn => neck(() => at(4, -9.4, g.run ? -.12 : .1, fn));
  horseLegs(g, H, true);
  at(0, g.y, g.tilt, () => at(-10, -16, g.run ? .5 + Math.sin(g.t * TAU) * .18 : .06, () => { ctx.translate(10, 16); part(S.tail, H.mane); }));
  horseLegs(g, H, false);
  at(0, g.y, g.tilt, () => {
    neck(() => line(S.neck, OUT, .95));
    part(S.trunk, H.body, () => ellipse(-7, -17.6, 5, 2, H.light));
    coxas(g, H, () => ellipse(-7, -17.6, 5, 2, H.light));
    neck(() => {
      fill(S.neck, H.body);
      part('M-2.8-2C-1-4.4.4-7.4 1.8-9.6L6.4-8.4C6.6-5 5.6-.4 3.4 3.4C.6 3.4-2 1-2.8-2Z', C, () => { ellipse(5.6, -3, 1.4, 7, tint(C, .66)); if (top) line('M-2.4-1.6C-.4 1.6 1.6 2.6 3.4 3', GOLD, 1.2); });
    });
    head(() => {
      part(S.ear, H.body);
      part(S.head, H.body, () => ellipse(7.6, 5, 2, 1.8, H.belly));
      part('M-1.8-3C.4-4.2 2.4-3 3.6-1.8L8 2.4L6.6 3.6C4.2 2.2 1.4 1.2-.8.8Z', STEEL, () => { line('M0-2.4L7 2.6', EDGE, .9); if (top) line('M-1.4 0L6 3', GOLD, .8); }, .8);   // testeira
      dot(1.9, -.5, .75, '#140c08');
      if (near) line('M3.9 3.2C1-.2-2 6-6 8', LEATHER, .6);
    });
    neck(() => part(S.mane, H.mane, null, .7));
    part(DRAPE, C, () => { ellipse(-5, -13, 3, 4, tint(C, 1.25)); ellipse(7.8, -9, 1.8, 8, tint(C, .66)); line('M-12-13.6C-6-12.4 2-12.6 10-14', top ? GOLD : WHITE, 1.3); if (near) line('M-6-12L-6.4-4M.4-12L.2-4', tint(C, .7), .7); });
    cross(-6.6, -10.4, 1.35); cross(4.6, -10.6, 1.35);
    part('M-6-18.6C-6.2-21.4-4.8-22-4-21.2C-2-19.4 1.6-19.4 3.2-21C4-21.6 4.6-20.6 4.2-18.6C1.4-17.2-3-17.2-6-18.6Z', '#6a3b28');   // sela
    const hipY = -19.4 - (g.run ? Math.max(0, Math.sin(g.t * TAU + 1)) * .7 : 0);
    line(`M-.6 ${hipY + .6}L3.8 ${hipY + 5}L2.8-8.6L5.4-8.2`, OUT, 4.2); line(`M-.6 ${hipY + .6}L3.8 ${hipY + 5}L2.8-8.6`, STEEL, 2.8); line('M2.8-8.6L5.4-8.2', STEEL_DK, 2.6); dot(3.8, hipY + 5, 1.5, EDGE);
    at(-.4, hipY, (g.run ? .12 : 0) + v * .16, () => {
      // lança: parada em pé; no golpe, deitada e empurrada à frente
      const hx = v > 0 ? lerp(1, 8, v) : lerp(4.6, -1, -v), hy = v > 0 ? -5 : -5.4, la = v > 0 ? lerp(.5, 1.52, v) : lerp(.14, 1.2, -v);
      arm(3.4, -7.8, 7.4, -2.6, 1, STEEL_DK, STEEL_DK, 1.7);
      part('M-3.9-7.6C-3.4-9.3-1.6-9.9.4-9.9C2.6-9.9 4.2-9 4.5-7.4C4.8-5 4.2-3 3.8-1.2L-3.6-1C-4-3-4.4-5.4-3.9-7.6Z', STEEL, () => { ellipse(4.6, -4, 1.6, 5, STEEL_DK); ellipse(-2, -7.4, 1.3, 1.9, EDGE); if (top) line('M-3.6-6.6C-1-5.4 2-5.4 4.4-6.8', GOLD, 1); });
      belt(top);
      const elmo = () => at(.9, -13, v * -.06, () => {
        part('M-1-6C-4-8-4.6-13-1.6-15.6C-1.6-13-.6-12 .4-12C.2-14.6 2-16.6 4.6-16.4C3.2-14.6 3.4-13 4.2-12C5.4-12.8 6.8-12.8 7.8-11.8C5.6-10.8 4.4-8.8 2.4-6Z', C, () => line('M.4-6.6C-1.6-9-2-12-1.4-14.4M1.4-6.6C1-10 2-13.6 4-15.6', tint(C, 1.35), .8), .9);
        if (top) part('M-2.4-5C-5.4-9.4-9-9.6-11-6.4C-8.6-7.4-7-6.8-6-5.4C-5-4.4-3.8-4-2.4-5Z', WHITE, null, .8);
        part('M-3.6 3.4C-4.4-.6-4-4-2.2-5.4C-.4-6.6 2.4-6.4 3.8-4.8C4.8-3.4 4.8-1.8 4.6-.6L6 1.2L4 4C1.4 5-1.6 4.8-3.6 3.4Z', STEEL, () => { ellipse(-3.2, 1, 1.4, 4.4, STEEL_DK); ellipse(-.6, -4.2, 1.8, 1.1, EDGE); });
        line('M.6-1.4L4.6-1.2', '#17191c', 1.1); if (top) line('M-3.8 1.6C-1 2.8 2.6 2.6 5.6 1', GOLD, 1);
      });
      elmo();
      if (v > 0) at(-.6, -7.4, 0, () => slash(b.p, 20, -.5, .5));
      arm(-2.6, -7.6, hx, hy, 1, STEEL, STEEL_DK, 1.8);
      sobreOmbro(-2.6, -7.6, elmo);
      part('M-5.6-6C-5.8-9.2-3.8-10.6-1.8-10.2C-.2-9.8.6-8.4.4-6.8C-1.6-5.6-3.8-5.6-5.6-6Z', STEEL, () => { ellipse(-3.2, -9, 1.6, .9, EDGE); if (top) line('M-5.4-6.2C-3.6-5.8-1.6-6.2.2-7', GOLD, 1); }, .9);
      at(hx, hy, la, () => lance(C, top));
      dot(hx, hy, 1.7, OUT); dot(hx, hy, 1.25, STEEL_DK);
    });
  });
}
export const FRANCE_MERCS = { axeman: coustillier, greatsword: voulgier, blackknight: gendarme };
