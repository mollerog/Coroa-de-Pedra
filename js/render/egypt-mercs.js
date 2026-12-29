// Estrangeiros do Acampamento (mercenários do lado Egito). Mesmos papéis e regras dos mercenários medievais:
//   axeman → machadeiro cananeu · slinger → lançador líbio · paveser → dardeiro cananeu de escudo grande
//   greatsword → maceiro núbio · blackknight → carro cananeu
// Aprovado pelo Gabriel em 28/12.
import { G } from '../state.js';
import * as dr from './draw.js';
import { fill, line, clipped, at, dot, TAU } from './fauna-art.js';
import { OUT, GOLD, TUNIC, near, tint, lerp, part, stick, stride, humanLeg, arm, blow, slash, sobreOmbro, HORSE, horseGait, grip } from './units-art.js';
import { horse, wheel } from './egypt-troops-b.js';

const E = (x, y, rx, ry, c) => { const g = dr.ctx; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = c; g.fill(); };
const BRONZE = '#d9a344', BRONZE_L = '#f6d489', BRONZE_D = '#a8782c', WOOD = '#b98752', LEATHER = '#7a5432', LINEN = '#f2ead6', LINEN_D = '#cbbd9a', RED = '#b5492f', TEAL = '#2f7f9a', FEATHER = '#fbf6e6';
// pele e cabelo de cada povo
const CAN = { skin: '#d09a68', dark: '#a8744a', hair: '#2a1a10' };
const LIB = { skin: '#dcab7e', dark: '#b38058', hair: '#5a2f1a' };
const NUB = { skin: '#8a5636', dark: '#66391f', hair: '#1a100a' };
const HEAD = 'M-2.7-.8C-2.6-3-.8-3.9.8-3.8C2.5-3.6 3.3-2.2 3.2-.8L4 .5C4 .9 3.6 1.1 3.2 1.1C3.2 2.5 2.2 3.4 1 3.3C-1.2 3.2-2.8 1.5-2.7-.8Z';
const head = P => { part(HEAD, P.skin); dot(2.1, -0.3, 0.55, '#1d110a'); if (near) line('M1.2-1.6L3-1.4', P.hair, 0.6); };
const chest = (P, color = P.skin) => part(TUNIC, color, () => { E(3.6, -4, 1.7, 6, 'rgba(60,30,10,.24)'); });
const belt = c => { line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', OUT, 2.5); line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', c, 1.6); };
const hand = (x, y, P) => grip(x, y, P.skin);
// lança de arremesso com ponta de bronze e amarra do time
export function javelin(C, len = 24) {
  stick(0, len * 0.42, 0, -len * 0.58, 0.95, '#c99a5c');
  const t = -len * 0.58; part(`M-1.5 ${t + .6}L0 ${t - 5.2}L1.5 ${t + .6}L0 ${t + 2}Z`, BRONZE, () => line(`M0 ${t - 4}L0 ${t}`, BRONZE_L, 0.6), 0.8);
  line(`M-1.2 ${t + 3}L1.2 ${t + 3}`, C, 1.8);
}

// ---------- machadeiro cananeu: cabelo farto com faixa, barba curta, lã listrada com franja e machado de bronze ----------
// lâmina "bico de pato": larga, de ponta redonda, com dois furos
function duckAxe(era = 3) {
  // IV e V: segundo gume atrás do cabo (machado de dois lados); na V, lâminas douradas
  if (era >= 4) part('M-.6-11.2C-3.2-12.4-5.6-11-5.8-8.4C-6-6.2-4-5.2-2.2-5.4L-.6-6.4Z', era >= 5 ? GOLD : BRONZE, () => line('M-1.6-10.8C-3.6-11.2-4.8-10-5.2-8.4', BRONZE_L, .8));
  stick(0, 4, 0, -10, 1.2, WOOD); if (near) line('M-.8 2.4L.8 2M-.8 1L.8 .6', LEATHER, 0.8);
  part('M-.8-11.4L1.4-11.6C4.6-11.8 7-10.4 7.2-8C7.4-5.4 5-4 2.6-4.6L.9-6L-.8-6Z', BRONZE, () => { E(2.2, -8.8, 0.9, 1.3, '#4a2a10'); E(4.4, -8, 0.9, 1.3, '#4a2a10'); line('M1.4-11C4.4-11.2 6.4-10 6.6-8', BRONZE_L, 1); });
}
function axeman(u, C, era = 3) {
  const g = stride(u), b = blow(u), v = b.v, l = Math.max(0, v) * 2.4;
  if (!u.walking && v) { g.f = [1.5 + l * 1.1, 0]; g.n = [-1.1 - Math.abs(v) * 1.6, 0]; g.y += Math.max(0, v) * 0.7; }
  humanLeg(true, g, CAN.dark, '#6e4a2c'); humanLeg(false, g, CAN.skin, '#8a5e38');
  at(l, g.y, (u.walking ? 0.05 : 0) + v * 0.14, () => {
    // escudo pequeno nas costas, couro com bossa (III em diante); aro de bronze na IV e na V
    if (era >= 3) at(-5.6, -5.4, -0.12, () => { part('M-4-4C-4-7.4 4-7.4 4-4L4 5.6L-4 5.6Z', '#c99a5c', () => { E(2.4, 0, 2, 7, 'rgba(60,30,10,.3)'); line('M-4-3.4L4-3.4M-4 3.4L4 3.4', C, 1.4); if (era >= 4) line('M-4-4C-4-7.4 4-7.4 4-4L4 5.6L-4 5.6Z', era >= 5 ? GOLD : BRONZE, 2.2); }, 1); E(0, 0, era >= 4 ? 2.1 : 1.5, era >= 4 ? 2.1 : 1.5, era >= 5 ? GOLD : BRONZE); });
    const fx = 6.2 + g.sw * 1.2, fy = -3.2;
    arm(3.3, -7.6, fx, fy, 1, CAN.dark, CAN.dark, 1.55);
    chest(CAN, era <= 2 ? CAN.skin : LINEN);
    // corselete de couro (IV) e de escamas de bronze (V)
    const colete = () => { if (era >= 4) part('M-4.2-8.4C-2-10 2.2-9.8 4.6-8.4L4.4-4L-4-3.4Z', era >= 5 ? BRONZE : LEATHER, () => { if (era >= 5) for (let r = 0, y = -8; y < -3.4; y += 1.9, r++) for (let x = -4 + (r % 2); x < 5; x += 2) E(x, y, .8, .8, BRONZE_L); else { line('M-4-6.2L5-6.6', '#5a3a22', .9); E(.6, -6.4, 1.6, 1.6, BRONZE); } }, .9); };
    // manto enrolado em faixas coloridas, com franja
    // II: saiote simples de linho cru, sem as faixas nem a franja
    if (era <= 2) part('M-3.8-1.6L4-1.8C4.8 0 5.4 2 5.8 4C2.6 5-2 5-5 4C-4.8 2-4.4 0-3.8-1.6Z', '#d3bd8e', () => { line('M-1.6-1L-2.4 4.6M2-1L3 4.4', '#a8915f', .7); line('M-6 3L7 2.8', C, 1.4); });
    else {
      part('M-4.2-4.6C-1-3 2.4-4.6 4.4-6.4L4.6-2.4C5.2 0 5.8 2.6 6 4.6C2.6 5.8-2.4 5.8-5.6 4.6C-5 1.6-4.6-1.6-4.2-4.6Z', RED, () => { line('M-6-1.8C-1 .6 3-1 6-3.6', era >= 5 ? GOLD : TEAL, 2); line('M-6 1.8C-1 3.8 3 2.6 7 .6', C, 2.4); E(5, 1, 1.6, 6, 'rgba(60,20,10,.22)'); });
      for (let x = -5; x <= 5.4; x += 1.3) line(`M${x} ${4.9 + (1 - (x / 5.6) ** 2) * 0.7}L${x - .2} ${7 + (1 - (x / 5.6) ** 2) * 0.7}`, era >= 5 ? GOLD : LINEN_D, 0.7);
    }
    colete();
    belt(C);
    const cabeca = () => at(0.9, -13.2, v * -0.05, () => {
      part('M-2.6-2.4C-5-2-5.8 1.4-4.6 3.6C-3 4.4-1.4 3.4-1.2 1.4L-1-1.4Z', CAN.hair, null, 0.85);   // cabelo em coque na nuca
      head(CAN);
      part('M-1.6 1.2C.2 2 2.4 1.9 3.8 1.2C3.8 3.2 2.6 4.8 1.2 5C-.4 4.4-1.6 3-1.6 1.2Z', CAN.hair, null, 0.7);
      part('M-3.3-1C-4-4.4-1.4-5.8 1-5.4C3-5 3.9-3.8 3.6-2.2C2-3 .2-2.6-.6-1.6C-1.4-.6-1.4.6-2.4 1C-3 .4-3.3-.2-3.3-1Z', CAN.hair, () => line('M-1.6-4.4C0-5 1.8-4.6 2.8-3.8', '#6b4a32', 0.7));
      line('M-3.2-2.6C-1-3.8 1.6-3.8 3.6-2.9', OUT, 2.2); line('M-3.2-2.6C-1-3.8 1.6-3.8 3.6-2.9', C, 1.4);
      // IV: capacete de couro com crista do time; V: elmo cônico de bronze com rabo de crina
      if (era >= 4) {
        if (era >= 5) part('M-.2-8C-2-11.4-6.4-10.6-7.6-6C-7.8-3.4-7-1.8-6.4-.6C-6-3.6-4.8-6-2-6.4Z', C, () => line('M-1-8.4C-3.6-10-5.6-8.6-6.6-5.6', GOLD, .7), .8);
        else part('M-2.4-5.4C-1.6-8.6 2.4-8.8 3-5.6L1.4-6.2L-.6-6.2Z', C, null, .75);
        part(era >= 5 ? 'M-3.4-1.8C-3.8-5.4-1.6-7.4.4-9.6C1.8-7.4 4.2-5.4 3.8-2.4C1.4-3.6-1-3.6-3.4-1.8Z' : 'M-3.4-1.8C-3.8-5-1.4-6.4.6-6.4C2.8-6.4 4.2-4.8 3.8-2.4C1.4-3.6-1-3.6-3.4-1.8Z', era >= 5 ? BRONZE : LEATHER, () => line('M-2.4-4C-.8-5.6 1.4-5.6 2.8-4.2', era >= 5 ? BRONZE_L : '#c99a62', .8), .85);
        line('M-3.3-2.2C-1-3.8 1.6-3.8 3.7-2.6', era >= 5 ? GOLD : C, 1.4);
      }
    });
    cabeca();
    const hx = v > 0 ? lerp(-3.4, 4.8, v) : lerp(-5.4 - g.sw * 1.2, -4.2, -v), hy = v > 0 ? lerp(-13, -6.4, v) : lerp(-1.6, -12.6, -v), ang = v > 0 ? lerp(-0.5, 1.7, v) : lerp(-0.62, -0.95, -v);
    if (v > 0) at(-0.6, -7.4, 0, () => slash(b.p, 17, -1.75, 0.2));
    arm(-2.8, -7.4, hx, hy, 1, CAN.skin, CAN.skin, 1.65);
    line('M-4.6-6.4L-1.4-5.8', C, 1.4);   // braçadeira do time
    sobreOmbro(-2.8, -7.4, () => { colete(); cabeca(); });
    at(hx, hy, ang, () => { if (!v) dr.ctx.scale(-1, 1); duckAxe(era); });
    hand(hx, hy, CAN);
  });
}

// ---------- lançador líbio: trança lateral, duas plumas, barba em ponta, manto aberto e bastão de arremesso ----------
export function throwStick(C, era = 3) {
  part('M-1.2 3.4C-2-2-.6-6.4 3-9.6C5-11.2 7.6-11 8.6-9.6C6.4-9.4 4.6-8.6 3.4-7C1.6-4.4 1.2-1 1.4 3.2C.6 4.2-.6 4.4-1.2 3.4Z', era >= 5 ? GOLD : WOOD, () => { line('M-.2 2C-.6-2 .6-6 4.4-9.2', era >= 5 ? BRONZE_L : '#e2bd85', 0.7); if (era >= 4) line('M2.6-9.2L4.4-7.6M5.6-10.8L6.4-8.8', BRONZE_D, 1.3); }, 0.9);
  line('M-1.1 1L1.3.8', C, 1.6);
}
function slinger(u, C, era = 3) {
  const g = stride(u), fight = u.state === 'attack' && !u.walking, shot = u.attackAnim > 0, wind = fight && !shot && u.cooldown < 0.9;
  if (wind || shot) { g.f = [3, 0]; g.n = [-2.6, 0]; g.y += 0.4; }
  humanLeg(true, g, LIB.dark, '#6e4a2c'); humanLeg(false, g, LIB.skin, '#8a5e38');
  at(shot ? 0.6 : 0, g.y, shot ? 0.12 : wind ? -0.1 : u.walking ? 0.06 : 0, () => {
    const fx = wind ? 8 : shot ? 2.6 : 5.8 + g.sw * 1.2, fy = wind ? -9 : shot ? -1.6 : -3.4;
    arm(3.3, -7.6, fx, fy, 1, LIB.dark, LIB.dark, 1.4);
    chest(LIB);
    // saiote curto de linho e bolsa de couro
    part('M-3.8-1.6L4-1.8C4.6 0 5.2 2 5.4 3.8C2.4 4.8-2 4.8-5 3.8C-4.8 2-4.4.2-3.8-1.6Z', LINEN, () => line('M-.6-1L-1 5M2.8-1L4 4.6', LINEN_D, 0.6));
    // manto longo na cor do time, preso num só ombro (o da frente), aberto (III em diante); na V, até o chão
    const manto = () => era >= 3 && part('M-4-9.2C-2-10.4 0-10 .8-9C.4-6 .6-2 1.6 2C2 4.6 2 6.8 1.4 8.6C-1.6 9.6-5 9.2-7.2 7.8C-6.4 3-5.8-4-4-9.2Z', C, () => {
      E(-1, 1, 1.6, 9, tint(C, 0.72)); line('M-7 6C-4 7.6-1 7.6 2 6.6', LINEN, 1.1);
      for (const [x, y] of [[-4.6, -4], [-2.6, -.4], [-5, 2.6], [-2.4, 4.4], [-.8-1, -6.4]]) { line(`M${x - 1} ${y}L${x} ${y - 1.2}L${x + 1} ${y}L${x} ${y + 1.2}Z`, era >= 4 ? GOLD : LINEN, era >= 4 ? 0.8 : 0.55); }
      if (era >= 4) line('M-4-9.2C-5.8-4-6.4 3-7.2 7.8', GOLD, 1.6);
    });
    // V: capa comprida atrás do manto
    if (era >= 5) part('M-3.6-9C-7.6-6-9.6 2-12.4 10.4C-9.4 12-6.4 11.2-4.6 9.4L-3 0Z', tint(C, 0.75), () => line('M-11.8 8.6C-9 10-6.4 9.4-4.4 7.4', GOLD, 1.4), .9);
    manto(); belt(era >= 5 ? GOLD : LEATHER);
    // IV: peitoral de couro com disco; V: disco de bronze grande
    const peito = () => { if (era >= 4) { line('M-2.4-9L1.4-5.6M4-8.6L1.4-5.6', era >= 5 ? GOLD : LEATHER, 1.2); dot(1.4, -5, era >= 5 ? 2.5 : 1.9, OUT); dot(1.4, -5, era >= 5 ? 2 : 1.4, era >= 5 ? GOLD : BRONZE); dot(.9, -5.5, .6, BRONZE_L); } };
    peito();
    const cabeca = () => at(0.9, -13.2, shot ? 0.08 : 0, () => {
      head(LIB);
      part('M-1.2 1.6C.6 2.2 2.4 2 3.6 1.4C3.6 3.4 3.2 5.2 3.4 6.8C1.6 5.8-.6 4-1.2 1.6Z', LIB.hair, null, 0.7);   // barba em ponta
      part('M-3.1-.8C-3.6-4.2-1.2-5.6 1-5.2C3-4.8 3.9-3.6 3.6-2.2C2-2.8.4-2.6-.6-1.6C-1.4-.8-1.8.2-2.6.4Z', LIB.hair);
      part('M-1.6-1.4C-3.4-.6-4 1.6-3.6 3.4C-4.4 4.6-4 6.4-2.6 6.8C-1.4 6-1.6 4.6-2 3.4C-1.2 2-1 .2-.4-1.2Z', LIB.hair, () => line('M-3.6 3.2L-1.8 3.6M-3.8 5L-2 5.2', '#a86a3a', 0.6), 0.8);   // trança lateral
      // penas: uma na II, duas na III, três na IV; na V, quatro e mais altas
      if (era >= 4) line('M-3.2-2.6C-1-4 1.8-4 3.7-2.8', era >= 5 ? GOLD : C, 1.6);
      for (const [a, x] of era === 2 ? [[-0.2, 0]] : era === 4 ? [[-1.05, -2.2], [-0.45, -.8], [0.15, 1]] : era >= 5 ? [[-1.3, -2.4], [-0.8, -1.4], [-0.3, 0], [0.25, 1.4]] : [[-0.55, -1.4], [0.1, 0.8]]) at(x, -4.8, a, () => part('M-.5 0C-1.8-2.6-1.6-5.6.2-7.4C1.8-7.8 3-7 3.4-5.6C2.2-5.9 1.6-5.4 1.8-4.6C.8-3.6.8-1.8.5 0Z', era >= 5 && x > -2 && x < 1 ? C : FEATHER, () => line('M0 0C-.4-2.6 0-5 1.8-6.6', era >= 5 ? GOLD : '#b9ab8a', 0.6), 0.8));
    });
    cabeca();
    const hx = wind ? -6 : shot ? 9 : -4.6 - g.sw * 1.4, hy = wind ? -14.6 : shot ? -9 : -2;
    arm(-2.6, -7.6, hx, hy, wind ? -1 : 1, LIB.skin, LIB.skin, 1.5);
    sobreOmbro(-2.6, -7.6, () => { manto(); peito(); cabeca(); });
    if (era >= 4) line(`M${hx * .5 - 2.6} ${hy * .5 - 4.6}l2.4 1.4`, era >= 5 ? GOLD : BRONZE, 1.8);
    if (shot) {
      const k = 1 - u.attackAnim / 0.3; line(`M${hx + 2 + k * 6} ${hy - 1}C${hx + 6 + k * 6} ${hy - 4} ${hx + 8 + k * 8} ${hy - 2} ${hx + 9 + k * 8} ${hy}`, 'rgba(255,255,255,.55)', 1.1);
      at(hx + 9 + k * 8, hy - 1, k * 9, () => throwStick(C, era));
    } else { at(hx, hy, wind ? -0.9 : 0.35, () => throwStick(C, era)); hand(hx, hy, LIB); }
    if (shot) hand(hx, hy, LIB);
  });
}

// ---------- dardeiro cananeu: capacete de couro, couraça acolchoada, escudo grande e azagaias ----------
function paveser(u, C, era = 3) {
  const g = stride(u), fight = u.state === 'attack' && !u.walking, shot = u.attackAnim > 0, aim = shot || (fight && u.cooldown < 0.9);
  if (fight || shot) { g.f = [2.6, 0]; g.n = [-2.8, 0]; g.y += 0.8; }
  humanLeg(true, g, CAN.dark, '#4a3424'); humanLeg(false, g, CAN.skin, '#6e4a2c');
  at(shot ? 0.5 : 0, g.y, u.walking ? 0.05 : shot ? 0.08 : 0, () => {
    const lift = u.walking ? -1.6 - Math.abs(g.sw) * 0.6 : 0, foot = -g.y - 0.3 + lift;
    // azagaias de reserva nas costas
    for (const [x, a] of [[-4.8, -0.8], [-3.6, -0.55]]) at(x, -7, a, () => javelin(C, 20));
    arm(3.3, -7.6, 7.6, -3 + lift, 1, CAN.dark, CAN.dark, 1.4);
    chest(CAN, era === 2 ? CAN.skin : '#b98752');
    // couraça de couro com fileiras costuradas e saiote listrado; II sem couraça; IV com placas de bronze; V de escamas
    const couraca = () => { if (era >= 4) part('M-4.2-8.4C-2-10 2.2-9.8 4.6-8.4L4.4-2.2L-4-2Z', era >= 5 ? BRONZE : '#8a5c34', () => { if (era >= 5) for (let r = 0, y = -8; y < -2.2; y += 1.9, r++) for (let x = -4 + (r % 2); x < 5; x += 2) E(x, y, .8, .8, BRONZE_L); else for (const x of [-2.4, .4, 3.2]) { E(x, -6.4, 1.2, 1.5, BRONZE); E(x - .3, -6.9, .45, .45, BRONZE_L); } }, .9); };
    if (era === 2) line('M-3.6-8.6L3.8-2.4', LEATHER, 1.8);
    else if (near && era === 3) line('M-4-6.4L4.6-6.6M-4-4L4.4-4.2', '#8a5c34', 0.9);
    couraca();
    part('M-3.8-1.6L4-1.8C4.6 0 5.2 2.2 5.4 4.2C2.4 5.4-2 5.4-5 4.2C-4.8 2.2-4.4.2-3.8-1.6Z', LINEN, () => { line('M-6 1.2L7 1', RED, 1.4); line('M-6 3.8L7 3.6', TEAL, 1.4); });
    belt(C);
    const cabeca = () => at(0.9, -13, shot ? -0.05 : 0, () => {
      head(CAN);
      part('M-1.6 1.2C.2 2 2.4 1.9 3.8 1.2C3.8 3.4 2.8 5.2 1.2 5.6C-.6 4.8-1.6 3.2-1.6 1.2Z', CAN.hair, null, 0.7);
      // II: só o cabelo e a faixa; III: capacete de couro; IV: de bronze com protetor; V: cônico, com penacho
      if (era === 2) {
        part('M-3.3-1C-4-4.4-1.4-5.8 1-5.4C3-5 3.9-3.8 3.6-2.2C2-3 .2-2.6-.6-1.6C-1.4-.6-1.4.6-2.4 1C-3 .4-3.3-.2-3.3-1Z', CAN.hair);
        line('M-3.2-2.6C-1-3.8 1.6-3.8 3.6-2.9', OUT, 2.2); line('M-3.2-2.6C-1-3.8 1.6-3.8 3.6-2.9', C, 1.4); return;
      }
      if (era >= 5) part('M.4-9C-1-13-6-12.8-8.4-8.4C-6.6-9-5.4-8.4-5-7.4C-6.8-6.4-7.6-4.8-7.4-3.2C-5.2-6-2.8-6.2-.2-5.6Z', C, () => line('M0-9C-2.2-11.4-4.8-11.4-6.8-9', GOLD, .8), .8);
      part(era >= 5 ? 'M-3.4-1C-3.8-4.6-2-6.8.6-10C2-7.8 4.6-5.6 4.2-1.8C2-2.8-.4-2.4-1.4-1C-2-.2-2.2 1.4-3.4 2.2C-4 1-3.4 0-3.4-1Z' : 'M-3.4-1C-3.8-4.8-1.2-6.4.8-6.2C3.2-6 4.4-4 4.2-1.8C2-2.8-.4-2.4-1.4-1C-2-.2-2.2 1.4-3.4 2.2C-4 1-3.4 0-3.4-1Z', era >= 4 ? BRONZE : '#a9794a', () => { line('M-3-3.4C-.6-4.6 1.8-4.6 4-3.2', era >= 5 ? GOLD : C, 1.5); E(2.8, -2.6, 1.2, 2.6, 'rgba(60,30,10,.25)'); });
      if (era >= 4) part('M-3.4-1.2C-4.2 1-4 3-3.2 4.4L-1.4 3.4L-1.4-1Z', era >= 5 ? BRONZE : '#8a5c34', null, .7);
      if (era === 3) part('M-.2-6.2C-.8-8.4-2.4-9.2-4.2-8.8C-2.8-8-2.2-6.8-1.4-5.6Z', C, null, 0.7);
      if (era === 4) part('M-.2-6.2C-1.2-10-4.4-10.6-6.6-8.4C-4.8-8.8-3.4-7.8-2.6-5.8Z', C, null, 0.7);
      if (era < 5) { dot(0.6, -6.4, 1.1, OUT); dot(0.6, -6.4, 0.75, BRONZE); }
    });
    cabeca();
    // escudo grande de topo redondo, na cor do time
    const d = `M5.2-6.6C5.6-12 13.4-12 13.8-6.6L13.6 ${foot - 0.6}L5.6 ${foot - 0.6}Z`;
    // II: escudo de vime sem aro de metal; IV: aro de bronze grosso e travessas; V: aro de ouro e sol
    line(d, OUT, era >= 4 ? 4 : 2.8); line(d, era === 2 ? '#8a5c34' : era >= 5 ? GOLD : era === 4 ? BRONZE : BRONZE_D, era >= 4 ? 2.8 : 1.8); fill(d, era === 2 ? '#c99a5c' : C);
    if (era === 2) clipped(d, () => { for (let y = -10; y < foot; y += 2.2) line(`M4 ${y}L15 ${y + .4}`, '#9a7038', .8); line(`M4-3.4L15-3.4`, C, 3); E(12.8, -2, 2.4, 12, 'rgba(60,30,10,.22)'); });
    else {
      clipped(d, () => { E(12.8, -2, 2.4, 12, tint(C, 0.7)); E(6.6, -4, 1.2, 9, tint(C, 1.3)); line(`M4-6.4L15-6.4M4 ${foot - 4}L15 ${foot - 4}`, era >= 4 ? BRONZE : LINEN, era >= 4 ? 2.2 : 1.4); if (era >= 4) line(`M9.5-12L9.5 ${foot}`, era >= 5 ? GOLD : BRONZE, 1.4); });
      if (era >= 5) for (let i = 0; i < 8; i++) at(9.5, -2.4, i * TAU / 8, () => part('M-.9-2.6L0-5.2L.9-2.6Z', BRONZE_L, null, .5));
      const r = era >= 4 ? 2.8 : 2.1; E(9.5, -2.4, r, r, OUT); E(9.5, -2.4, r - .5, r - .5, era >= 5 ? GOLD : BRONZE); E(9.1, -2.8, 0.55, 0.55, BRONZE_L);
      if (near) for (const [x, y] of [[7, -8], [12, -8], [7, foot - 2.2], [12, foot - 2.2]]) dot(x, y, 0.55, BRONZE_L);
    }
    // mão de perto: a azagaia por cima do ombro, sempre na frente
    const hx = aim ? (shot ? 5.6 : -5.6) : -5.4 - g.sw * 0.6, hy = aim ? (shot ? -12.4 : -13.6) : -3.6, ang = aim ? (shot ? 1.66 : 1.5) : 0;
    arm(-2.6, -7.6, hx, hy, aim && !shot ? -1 : 1, CAN.skin, CAN.skin, 1.5);
    sobreOmbro(-2.6, -7.6, () => { couraca(); cabeca(); });
    if (shot) {
      const k = 1 - u.attackAnim / 0.3; line(`M${8 + k * 7} ${hy}L${15 + k * 7} ${hy + .3}`, 'rgba(255,255,255,.6)', 1);
      at(18 + k * 8, hy + 0.4, 1.66, () => javelin(C, 18));
    } else at(hx, hy, ang, () => javelin(C));
    hand(hx, hy, CAN);
  });
}

// ---------- maceiro núbio: pele de leopardo, argola, pluma e a grande maça de pedra nas duas mãos ----------
function mace(C, era = 3) {
  // V: pontas de bronze na cabeça dourada
  if (era >= 5) for (const d of ['M-3.6-23L-8-24.4L-4-20Z', 'M3.6-23L8-24.4L4-20Z', 'M-1.6-25.4L0-30L1.6-25.4Z']) part(d, BRONZE_L, null, .7);
  stick(0, 7, 0, -17, 2, '#7a4f2c'); line('M-1.3 2.4L1.3 2.4M-1.3 4L1.3 4M-1.3.8L1.3.8', C, 1.1);
  part('M-4.2-19.4C-4.8-23.6-2-26 .2-25.8C3-25.6 4.8-23 4.2-19.6C3.6-17 1.8-16 0-16C-2.2-16-3.8-17.2-4.2-19.4Z', era >= 5 ? GOLD : '#8d8a86', () => { E(-1.6, -23, 1.3, 1.8, era >= 5 ? BRONZE_L : '#c9c6c0'); E(2.8, -19, 1.6, 3, era >= 5 ? BRONZE_D : '#62605c'); });
  if (era >= 3) { line('M-4.3-20.4C-1.4-19 1.6-19 4.4-20.4', OUT, 1.9); line('M-4.3-20.4C-1.4-19 1.6-19 4.4-20.4', BRONZE, 1.1); }
  if (era >= 4) { line('M-3.6-23.6C-1.2-22.4 1.4-22.4 3.8-23.6', OUT, 1.9); line('M-3.6-23.6C-1.2-22.4 1.4-22.4 3.8-23.6', era >= 5 ? C : BRONZE, 1.1); }
}
function greatsword(u, C, era = 3) {
  const g = stride(u), b = blow(u), v = b.v, l = Math.max(0, v) * 2.6, hit = v !== 0;
  if (!u.walking) { g.f = hit ? [2 + l, 0] : [2.8, 0]; g.n = hit ? [-2.8 - Math.abs(v), 0] : [-2.8, 0]; }
  humanLeg(true, g, NUB.dark, '#4a2f1a'); humanLeg(false, g, NUB.skin, '#6e4a2c');
  at(l, g.y, (u.walking ? 0.05 : 0) + v * 0.16, () => {
    // parado: a maça em pé, com o cabo no chão; andando: no ombro; golpe: de trás da nuca até a frente
    const rest = !hit && !u.walking;
    const hx = hit ? (v > 0 ? lerp(-3, 6.4, v) : lerp(4, -3, -v)) : rest ? 7.6 : 1.4, hy = hit ? (v > 0 ? lerp(-13.6, -5, v) : lerp(-3, -12.4, -v)) : rest ? -6.4 : -5;
    const ang = hit ? (v > 0 ? lerp(-0.7, 1.8, v) : lerp(0.75, -0.95, -v)) : rest ? 0.04 : -0.75;
    const h2x = hx - Math.sin(ang) * 4, h2y = hy + Math.cos(ang) * 4;
    // IV: pele de leopardo caindo pelas costas; V: até o chão, com barra
    if (era >= 4) part(era >= 5 ? 'M-2.6-9.4C-7.6-7-9.6 1-12 9.6C-9.4 11.4-6 11-3.8 9L-2-1Z' : 'M-2.6-9.4C-6.6-7.4-8-1-9 4.6C-7.2 6.2-4.8 5.8-3.4 4.4L-2-2Z', '#dfa646', () => { for (const [x, y] of [[-5, -5], [-6.6, -1.4], [-4.6, .4], [-7.4, 2.6], [-5.6, 4], [-8.8, 6.4], [-6, 8]]) { E(x, y, 0.95, 0.8, '#4a2a10'); E(x + .15, y, 0.35, 0.28, '#b97c2a'); } if (era >= 5) line('M-11.6 8C-9 9.6-6.4 9.2-3.8 7.4', C, 1.8); }, .9);
    arm(3.4, -7.8, h2x, h2y, 1, NUB.dark, NUB.dark, 1.9);
    // tronco largo
    at(0, 0, 0, () => { dr.ctx.scale(1.14, 1.04); chest(NUB); });
    line('M-1 -8C.6-6.8 2.4-6.8 3.8-8', NUB.dark, 0.7);
    // saiote de couro com aba na cor do time
    part('M-4.2-1.8L4.4-2C5 .2 5.8 2.6 6 4.8C2.6 6-2.2 6-5.6 4.8C-5.2 2.6-4.8.2-4.2-1.8Z', '#b98752', () => { E(4.8, 1, 1.6, 5, 'rgba(60,30,10,.28)'); if (near) line('M-3.4 0L-4.2 5M-1 0L-1.2 5.6M3.4 0L4.4 5', '#8a5c34', 0.6); });
    part('M0-1.6L3.4-1.6L4.2 7L.2 7.4Z', C, () => line('M0 5.6L4.4 5.4', LINEN, 1.1), 0.85);
    belt(C); dot(1.6, -0.7, 1.1, OUT); dot(1.6, -0.7, 0.8, GOLD);
    // pele de leopardo a tiracolo (III em diante); colar de ouro na V
    const colar = () => { if (era >= 5) part('M-3.4-8.8C-1.6-5.8 2.4-5.4 4.4-8.6C3.4-9.8 2-10.2.2-10.2C-1.4-10.2-2.6-9.8-3.4-8.8Z', GOLD, () => line('M-2.6-8C-.8-6.4 2.2-6.2 3.6-8', C, 1.1), .8); };
    const pele = () => era >= 3 && part('M-4.6-8.8C-3-10.6-.4-10.4.6-9.4C1.6-6.8 3-4.4 4.6-2.4L2.4-1.6C.6-3.6-1.4-4.4-3.4-4.2C-4.8-5.4-5-7.2-4.6-8.8Z', '#dfa646', () => { for (const [x, y] of [[-3.2, -7.8], [-1, -8.8], [-1.6, -5.8], [.6, -4.6], [-3.6, -5.4], [2.4, -3]]) { E(x, y, 0.95, 0.8, '#4a2a10'); E(x + .15, y, 0.35, 0.28, '#b97c2a'); } });
    pele(); colar();
    const cabeca = () => at(0.9, -13.4, v * -0.05, () => {
      head(NUB);
      part('M-3-.8C-3.4-4-1.2-5.2 1-5C3-4.8 3.8-3.4 3.4-2C2-2.8.4-2.6-.6-1.6C-1.4-.6-1.8.6-2.6.8Z', NUB.hair, () => { if (near) for (const [x, y] of [[-1.6, -3.6], [.2, -4.2], [1.8, -3.6], [-2.2, -1.8]]) dot(x, y, 0.5, '#4a3020'); });
      line('M-3-2.4C-1-3.8 1.6-3.8 3.4-2.8', OUT, 2); line('M-3-2.4C-1-3.8 1.6-3.8 3.4-2.8', C, 1.3);
      // penas: uma (III), duas (IV), três altas (V); a II vai sem
      for (const [x, a] of era === 2 ? [] : era === 3 ? [[-1.6, -0.6]] : era === 4 ? [[-2.2, -.95], [-.4, -.2]] : [[-2.4, -1.1], [-1, -.5], [.8, .05]]) at(x, -4, a, () => part('M-.5 0C-1.6-2.6-1.4-5.4.2-7C1.6-7.2 2.6-6.4 2.8-5.2C1.8-5.4 1.2-4.8 1.4-4C.6-3 .6-1.6.5 0Z', era >= 5 && x === -1 ? C : FEATHER, null, 0.8));
      dr.ctx.beginPath(); dr.ctx.arc(-0.8, 1.8, 1.3, 0, TAU); dr.ctx.strokeStyle = OUT; dr.ctx.lineWidth = 1.3; dr.ctx.stroke(); dr.ctx.strokeStyle = GOLD; dr.ctx.lineWidth = 0.7; dr.ctx.stroke();
    });
    cabeca();
    if (v > 0) at(-0.6, -7.4, 0, () => slash(b.p, 27, -1.9, 0.7));
    arm(-2.8, -7.6, hx, hy, 1, NUB.skin, NUB.skin, 2);
    if (era >= 3) line('M-4.8-6L-1.4-5.4', GOLD, era >= 4 ? 2.2 : 1.2);
    sobreOmbro(-2.8, -7.6, () => { pele(); colar(); cabeca(); });
    at(hx, hy, ang, () => mace(C, era));
    hand(h2x, h2y, NUB); hand(hx, hy, NUB);
  });
}

// ---------- carro cananeu: parelha negra com manta de escamas, condutor e guerreiro com espada-foice ----------
const PRETO = { body: '#3a302c', light: '#5c4c44', belly: '#241c1a', leg: '#2e2522', farLeg: '#1c1614', hoof: '#0e0a08', mane: '#14100e' };
const FUNDO = { body: '#2c2422', light: '#463a34', belly: '#1a1412', leg: '#221b19', farLeg: '#15100f', hoof: '#0e0a08', mane: '#0e0a08' };
const escamas = (x0, x1, y0, y1, step = 2.2) => { for (let r = 0, y = y0; y <= y1; y += step, r++) for (let x = x0 + (r % 2) * step / 2; x <= x1; x += step) { line(`M${x - step / 2} ${y}C${x - step / 2} ${y + step * .7} ${x + step / 2} ${y + step * .7} ${x + step / 2} ${y}`, '#8a5c1e', .55); E(x, y, .45, .45, BRONZE_L); } };
const barda = (C, era = 3) => neck => {
  // II: sem couraça, só o peitoral de pano; IV: crista de pano na cabeça; V: penacho alto de plumas
  if (era === 2) { part('M-9.4-18C-4-17 3-17 9-18.6C11.4-16 11.2-11.6 9.6-9C5-7.4-3-7.6-8.6-9C-10.4-12-10.4-15.4-9.4-18Z', C, () => line('M-10-13.6C-3-12.4 5-12.4 11-14', LINEN, 1.4), 1); return; }
  if (era >= 4) neck(() => at(4.6, -11.4, .1, () => { for (const [a, c] of era >= 5 ? [[-.7, C], [0, FEATHER], [.6, C]] : [[-.3, C]]) at(0, 0, a, () => part('M-1 0C-2.6-2.8-2.2-6 0-7.8C2.2-6 2.6-2.8 1 0Z', c, () => line('M0-1L0-6.4', era >= 5 ? GOLD : LINEN, .7), .8)); }));
  neck(() => part('M-2.6-2C-1-4.6.4-7.4 1.8-9.6L6.4-8.4C6.6-5 5.6-.4 3.4 3.4C.6 3.4-2 1-2.6-2Z', BRONZE, () => escamas(-3, 7, -9, 4), .9));
  part('M-9.4-18C-4-17 3-17 9-18.6C11.4-16 11.2-11.6 9.6-9C5-7.4-3-7.6-8.6-9C-10.4-12-10.4-15.4-9.4-18Z', C, () => { if (era >= 5) line('M-10-8.6C-3-7.2 5-7.2 11-9', GOLD, 2); escamas(-10, 11, -13, -9, 2.4); line('M-10-13.6C-3-12.4 5-12.4 11-14', LINEN, 1.4); line('M-10-17.6C-3-16.4 3-16.4 10-18', GOLD, 1.3); }, 1);
};
function sickle(C) {   // espada-foice: cabo reto e lâmina curva
  stick(0, 2.6, 0, -4, 1.4, '#5a3a22');
  part('M-.8-4L1-4.4C1.4-7 3.6-8.4 5.6-10.4C8-13 7.6-17 4.6-19.6C7-19.4 10-16.6 10-13C10-8.8 6.4-6.4 3-4.8L1.2-3Z', BRONZE, () => line('M4.8-19C8-17 9.4-15 9.2-12.4C8.6-9 6-7 3-5.6', BRONZE_L, 0.9), 0.9);
  line('M-1.4-4L1.4-4.2', C, 1.8);
}
function blackknight(u, C, era = 3) {
  const g = horseGait(u), g2 = horseGait({ ...u, id: (u.id || 0) + 3 }), b = blow(u), v = b.v;
  const turn = u.walking ? g.t * TAU * 2 : 0.3, bob = u.walking ? g.y * 0.4 : 0;
  E(0, 0.4, 30, 4.8, 'rgba(40,25,5,.26)');
  at(-15, -8.6, 0, () => wheel(turn + 0.4, true));
  at(15.5, -2.6, 0, () => horse(g2, FUNDO, C, barda(C, era)));
  // IV e V: manto do guerreiro ao vento, atrás do carro; na V mais longo, com ouro
  if (era >= 4) at(-24, -19 + bob, 0, () => part(era >= 5 ? 'M-1-8C-8-8.6-12-5-19-6C-16-2.4-17 .6-20 3.4C-13 3-7 1-1 0Z' : 'M-1-8C-6-8.4-9-5.6-13-5.8C-11.4-3-11.8-1.4-13.6.6C-9 .6-5-.4-1-1Z', C, () => { line('M-3-6C-8-5 -12-3-17-3', 'rgba(0,0,0,.22)', 1); if (era >= 5) line('M-19-5.4C-15.4-1.8-16 .2-18.6 2.8', GOLD, 1.3); }, .9));
  stick(-9, -9 + bob, 19, -14, 1.2, '#5a3a22');
  const man = (x, y, lean, body, pernas = true) => at(x, y, 0, () => {
    const gg = { y: -10.2, f: [3.2, 0], n: [-2.6, 0] };
    if (pernas) { humanLeg(true, gg, CAN.dark, '#4a3424'); humanLeg(false, gg, CAN.skin, '#6e4a2c'); }
    at(0, gg.y, lean, body);
  });
  const barba = () => part('M-1.6 1.2C.2 2 2.4 1.9 3.8 1.2C3.8 3.6 2.8 5.8 1.2 6.4C-.6 5.4-1.6 3.4-1.6 1.2Z', CAN.hair, null, 0.7);
  let braco = null;
  const golpe = (couraca, cabeca) => {
    if (v > 0) at(-0.6, -7.4, 0, () => slash(b.p, 22, -1.8, 0.5));
    arm(-2.8, -7.4, hx, hy, 1, CAN.skin, CAN.skin, 1.7);
    line('M-4.6-6.2L-1.4-5.6', BRONZE, 1.6);
    sobreOmbro(-2.8, -7.4, () => { couraca(); cabeca(); });
    at(hx, hy, ang, () => sickle(C));
    hand(hx, hy, CAN);
  };
  // guerreiro de couraça de escamas, atrás no carro
  const hx = v > 0 ? lerp(-3, 6, v) : lerp(-7, -6, -v), hy = v > 0 ? lerp(-16, -14.6, v) : lerp(-3.4, -14, -v), ang = v > 0 ? lerp(-0.6, 0.95, v) : lerp(-0.6, -1, -v);
  man(-24, -8.8 + bob, v > 0 ? 0.16 : v < 0 ? -0.12 : 0.02, () => {
    arm(3.4, -7.8, 7, -5, 1, CAN.dark, CAN.dark, 1.6);
    // II: só a tira de couro no peito; III em diante: couraça de escamas; V: com ombreira dourada
    const couraca = () => { if (era === 2) { line('M-3.8-8.4L4-2.6', OUT, 2.8); line('M-3.8-8.4L4-2.6', LEATHER, 1.9); return; }
      part('M-4.4-8.6C-2-10.4 2-10.2 4.6-8.6L4.8-1.4L-4-1.4Z', BRONZE, () => { escamas(-5, 6, -8.6, -2, 2); line('M-4-8.4C-1-6.8 2-6.8 4.4-8.4', C, 1.5); E(4, -4, 1.6, 6, 'rgba(80,45,10,.25)'); }, 0.95);
      if (era >= 5) part('M-5.6-8.2C-4.6-11.4-.6-11.4.8-8.6C.4-6.6-1-5.8-2.2-6.4C-3.4-6-5-6.6-5.6-8.2Z', GOLD, () => line('M-5-8C-3-9.6-1-9.4.6-7.8', BRONZE_L, .9), .85); };
    chest(CAN); couraca();
    part('M-4-1.8L4.4-2C5 .4 5.6 2.6 5.8 4.6C2.4 5.6-2 5.6-5.2 4.6C-4.8 2.4-4.4.2-4-1.8Z', C, () => { line('M-6 3.2L7 3', LINEN, 1.2); E(4.6, 1, 1.6, 5, tint(C, 0.7)); });
    belt(LEATHER);
    const cabeca = () => at(0.9, -13.2, v * -0.05, () => {
      head(CAN); barba();
      if (era === 2) { part('M-3.3-1C-4-4.4-1.4-5.8 1-5.4C3-5 3.9-3.8 3.6-2.2C2-3 .2-2.6-.6-1.6C-1.4-.6-1.4.6-2.4 1C-3 .4-3.3-.2-3.3-1Z', CAN.hair); line('M-3.2-2.6C-1-3.8 1.6-3.8 3.6-2.9', OUT, 2.2); line('M-3.2-2.6C-1-3.8 1.6-3.8 3.6-2.9', C, 1.4); return; }
      if (era >= 5) for (const d of ['M-2.4-4.6C-6-5.6-6.6-9-5-11.4C-4.8-8.8-3.6-7.4-1.2-6.8Z', 'M2.6-4.8C6.2-5.8 6.8-9.2 5.2-11.6C5-9 3.8-7.6 1.4-7Z']) part(d, '#f1e6c8', null, .75);
      part('M-3.4-1.2C-3.8-4.8-1.4-6.6.6-6.8C3-6.6 4.4-4.4 4.2-1.8C2-3-.4-2.6-1.4-1.2C-2 0-2 1.6-3.2 2.8C-4 1.4-3.4 0-3.4-1.2Z', BRONZE, () => { line('M-2.4-4C-.6-5.6 1.6-5.4 3-4.4', BRONZE_L, 0.8); line('M-3.4-2.4C-1-3.6 1.8-3.6 4.2-2.6', BRONZE_D, 1); }, 0.9);
      part('M.2-6.8C-.8-10-4-10.6-6.2-8.6C-4.6-8.8-3.4-8-2.8-6.6C-2-5.8-1-6 .2-6.8Z', C, () => line('M-.2-7.2C-1.4-9-3.4-9.6-5-8.8', tint(C, 1.4), 0.7), 0.8);
      dot(0.6, -7, 1.1, OUT); dot(0.6, -7, 0.75, GOLD);
    });
    cabeca();
    if (v <= 0) golpe(couraca, cabeca);
    else braco = () => man(-24, -8.8 + bob, 0.16, () => golpe(couraca, cabeca), false);   // no golpe, braço e lâmina passam na frente do condutor
  });
  // condutor, na frente, com as rédeas
  man(-11.5, -8.8 + bob, 0.14, () => {
    arm(3.4, -7.8, 8.4, -5.6, 1, CAN.dark, CAN.dark);
    chest(CAN, LINEN);
    part('M-3.8-1.8L4-2C4.6.2 5.2 2.4 5.4 4.4C2.4 5.4-2 5.4-5 4.4C-4.8 2.4-4.4.2-3.8-1.8Z', RED, () => line('M-6 2L7 1.8', TEAL, 1.6));
    line('M-3.8-8.4L4-2.6', OUT, 3); line('M-3.8-8.4L4-2.6', C, 2.1); belt(C);
    const cabeca = () => at(0.9, -13, 0, () => {
      part('M-2.6-2.4C-5-2-5.8 1.4-4.6 3.6C-3 4.4-1.4 3.4-1.2 1.4L-1-1.4Z', CAN.hair, null, 0.85);
      head(CAN); barba();
      part('M-3.3-1C-4-4.4-1.4-5.8 1-5.4C3-5 3.9-3.8 3.6-2.2C2-3 .2-2.6-.6-1.6C-1.4-.6-1.4.6-2.4 1C-3 .4-3.3-.2-3.3-1Z', CAN.hair);
      line('M-3.2-2.6C-1-3.8 1.6-3.8 3.6-2.9', OUT, 2.2); line('M-3.2-2.6C-1-3.8 1.6-3.8 3.6-2.9', C, 1.4);
    });
    cabeca();
    arm(-2.6, -7.6, 6.2, -3.4, 1, CAN.skin, CAN.skin);
    sobreOmbro(-2.6, -7.6, cabeca);
    hand(6.2, -3.4, CAN); hand(8.4, -5.6, CAN);
  });
  // caixa do carro: baixa, de frente alta, com rodelas de bronze
  at(0, bob, 0, () => {
    part('M-24-9.6L-7-9.6C-5.6-13.4-6-18.6-8.4-21C-11.6-20.4-13.4-17.6-14.4-14.6L-24-13.4Z', era === 2 ? '#8a6238' : era >= 5 ? '#d9a344' : '#4a3424', () => {
      if (era === 2) { for (let x = -23; x < -5; x += 2.6) line(`M${x}-9L${x + 3}-21`, '#5a3f22', .8); line('M-24-12C-17-12.4-13-13.6-7-15', C, 2.4); return; }
      line('M-24-12C-17-12.4-13-13.6-7-15', C, 3); line('M-23-14C-18-14-13-16-8-20', GOLD, 1.1);
      for (const x of [-20, -15, -10]) { E(x, -11, 1.3, 1.3, BRONZE); E(x - .35, -11.4, .45, .45, BRONZE_L); }
    }, 1);
    line('M-24-9.6L-7-9.6', OUT, 2.6); line('M-24-9.6L-7-9.6', era === 2 ? '#c99a5c' : era >= 5 ? BRONZE_L : BRONZE, 1.4);
    // IV e V: escudo redondo do time preso à lateral do carro
    if (era >= 4) { const r = era >= 5 ? 5.4 : 4.6; dot(-17.5, -12.4, r + .8, OUT); dot(-17.5, -12.4, r, era >= 5 ? GOLD : BRONZE); dot(-17.5, -12.4, r - 1.4, C); dot(-17.5, -12.4, 1.4, era >= 5 ? BRONZE_L : GOLD); }
    line('M-4-14C6-17 16-17 29-21', OUT, 1.2); line('M-4-14C6-17 16-17 29-21', '#4a2f1a', 0.6);
  });
  at(12, 0, 0, () => horse(g, PRETO, C, barda(C, era)));
  at(-16, -7.6, 0, () => wheel(turn, false));
  if (braco) braco();
}

export const EGYPT_MERCS = { axeman, slinger, paveser, greatsword, blackknight };
export const EGYPT_MERC_NAMES = { axeman: 'Machadeiro cananeu', slinger: 'Lançador líbio', paveser: 'Dardeiro cananeu', greatsword: 'Maceiro núbio', blackknight: 'Carro cananeu' };
