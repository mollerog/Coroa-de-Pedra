// Tropas egípcias, lote 2 (aprovado pelo Gabriel em 26/12/2026). Só a arena do Debug expansão usa.
import { manta, penacho, pescoco, leque } from './egypt-chariot.js';
import { eraManto, scaleCorselet } from './egypt-troops-a.js';
import * as dr from './draw.js';
import { fill, line, clipped, at, dot, TAU } from './fauna-art.js';
import { part, stick, TORSO, humanLeg, stride, arm, grip, sobreOmbro, face, slash, bow, HORSE, HORSE_C, horseGait, horseLegs, coxas, OUT, SKIN, GOLD } from './units-art.js';
import { G } from '../state.js';

const TAN = '#c98e5f', TAN_D = '#a26d44', LINEN = '#f2ead6', LINEN_D = '#cbbd9a', BRONZE = '#d9a344', BRONZE_L = '#f6d489', BRONZE_D = '#9c6f24', WOOD = '#7a5432', HAIR = '#1d130d';
const E = (x, y, rx, ry, c) => { const g = dr.ctx; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = c; g.fill(); };
export const wig = () => part('M-2.9-.6C-4-3.6-1.6-5.6 1-5.2C3-4.9 3.8-3.4 3.6-2.2L1.6-2C.6-2.6-.4-1.6-.8-.2C-1 1.4-.2 2.4-.6 3.2C-2 3.4-3.4 2.4-2.9-.6Z', HAIR);
export const torso = () => part(TORSO, TAN, () => { E(2.4, -5.4, 2, 3.4, 'rgba(120,70,40,.28)'); line('M.6-6.2C1.8-5.4 3-5.4 4-6', TAN_D, .55); });
export const kilt = (c = LINEN, d = LINEN_D) => part('M-3.8-2L4-2.2C4.8 0 5.4 2 5.8 4.2C2.6 5.2-2 5.2-5 4.2C-4.8 2-4.4 0-3.8-2Z', c, () => line('M-2.6-1L-3.6 5M-.6-1L-1 5.4M3-1L4.2 5', d, .6));
export const flap = color => part('M.4-1.6L3.2-1.6L4 5.4L.2 5.6Z', color, () => line('M.4 4.4L4 4.2', GOLD, 1), .8);
export const belt = c => { line('M-3.8-1.8L4.1-2', OUT, 2.2); line('M-3.8-1.8L4.1-2', c, 1.3); };
export const collar = (c, stripe) => part('M-3.2-8.8C-1.6-6.2 2.2-5.8 4.2-8.6C3.4-9.6 2.2-10 .4-10C-1.4-10-2.6-9.6-3.2-8.8Z', c, () => line('M-2.6-8.2C-1-6.8 2-6.6 3.6-8.2', stripe, .9), .8);
export const hand = (x, y) => grip(x, y, TAN);
export const sobre = fn => sobreOmbro(-2.6, -7.6, fn);

export function human(o, body, { lean = 0, wide = 0, legs = [TAN_D, TAN], boots = ['#6e4a2c', '#8a5e38'], passada } = {}) {
  const g0 = G.time; G.time = o.walk != null ? o.walk / 2.07 : 1.2;
  const g = stride({ id: 0, walking: o.walk != null }); G.time = g0;
  if (passada && o.walk != null) passada(g, o.walk);
  const v = o.blow || 0, lunge = Math.max(0, v) * 2.2;
  if (o.walk == null && wide) { g.f = [1.5 + wide, 0]; g.n = [-1.1 - wide, 0]; g.y += wide * .35; }
  if (v) { g.f = [1.5 + lunge * 1.1 + wide, 0]; g.n = [-1.1 - Math.abs(v) * 1.6 - wide, 0]; g.y += Math.max(0, v) * .7; }
  E(0, .3, 6.5 + wide, 1.9, 'rgba(40,25,5,.3)');
  humanLeg(true, g, legs[0], boots[0]); humanLeg(false, g, legs[1], boots[1]);
  at(lunge, g.y, (o.walk != null ? .05 : 0) + lean + v * .12, () => body(v, g));
}

// ---------- 7. Escorpião do deserto (Seth): couraça em placas, pinça de bronze na mão de trás, haste de ferrão que passa por cima da cabeça ----------
const SHELL = '#8a3524', SHELL_D = '#56200f', SHELL_L = '#c0683f';
const claw = open => {   // pinça numa peça só, na cor da couraça: a garra nasce da manopla
  part(`M-2.6-1.9C.4-2.4 1.4-4 3.8-4.4C6.4-4.8 8.4-3.4 9-${1 + open * .5}C7-2.2 5.4-2 4.4-1.2L2.8 0L4.4 1.2C5.4 2 6.6 2 8.2 ${1 + open * .5}C7.6 3.4 5.8 4.4 3.8 4C1.6 3.6 .4 2.2-2.6 1.9Z`, SHELL, () => { line('M0-1.8C1.6-3 3.4-3.8 6-3.4', SHELL_L, .8); line('M.6-2.2L.6 2.2', SHELL_D, .9); }, .85);
};
const sting = color => {   // haste e ferrão: um contorno só, com os gomos riscados por dentro
  stick(0, 8, 0, -9, 1.15, '#4a2f1c');
  const P = [[0, -8], [-3.4, -22], [10, -25], [12.6, -16.4]], at3 = (t, k) => { const u = 1 - t; return u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]; };
  const pts = [...Array(21)].map((_, i) => { const t = i / 20, x = at3(t, 0), y = at3(t, 1), e = Math.min(t, .98), dx = at3(e + .02, 0) - at3(e, 0), dy = at3(e + .02, 1) - at3(e, 1), L = Math.hypot(dx, dy) || 1, w = 1.7 - t * .7 + Math.abs(Math.sin(t * Math.PI * 5)) * .45; return { x, y, nx: -dy / L * w, ny: dx / L * w }; });
  const d = 'M' + pts.map(p => `${p.x + p.nx} ${p.y + p.ny}`).join('L') + 'L' + pts.slice().reverse().map(p => `${p.x - p.nx} ${p.y - p.ny}`).join('L') + 'Z';
  part(d, SHELL, () => { for (const i of [4, 8, 12, 16]) { const p = pts[i]; line(`M${p.x + p.nx * 2} ${p.y + p.ny * 2}L${p.x - p.nx * 2} ${p.y - p.ny * 2}`, SHELL_D, .8); } line('M' + pts.map(p => `${p.x + p.nx * .4} ${p.y + p.ny * .4}`).join('L'), SHELL_L, .6); }, .9);
  at(P[3][0], P[3][1], 0, () => part('M-1.4-.6C-2.4 1.8-1 3.6 .6 3.8C1.2 5.6 .4 7.2-2 8.8C2 8 3.2 5.8 2.6 3.4C3.2 2 2.6 .2 1.4-.6Z', SHELL, () => { line('M.4 3.8L3 3.4', SHELL_D, .8); fill('M.6 3.8C1.2 5.6 .4 7.2-2 8.8C2 8 3.2 5.8 2.6 3.4Z', '#2a120c'); }, .85));
  line('M-1-7.4L1-7.4M-1-6L1-6', color, 1.2);
};
const scorpion = (o, color) => human(o, (v, g) => {
  const hit = Math.max(0, v), wind = Math.max(0, -v);
  const cx = 7.6 + hit * 2.4 - wind * 1.6, cy = -5 - wind * 1.2;
  arm(3.4, -7.8, cx, cy, 1, TAN_D, TAN_D, 1.7);
  torso();
  const placas = () => part(TORSO, SHELL, () => { for (const y of [-7.4, -5, -2.6]) { line(`M-5 ${y}C-1 ${y + 1.6} 2 ${y + 1.6} 6 ${y - .4}`, SHELL_D, 1); line(`M-4 ${y - .9}C-1 ${y + .4} 2 ${y + .4} 5 ${y - 1.2}`, SHELL_L, .5); } E(2.8, -5, 1.8, 4, 'rgba(30,8,4,.3)'); });
  placas();
  kilt('#3b2a22', '#21150f'); flap(color); belt(BRONZE);
  const cabeca = () => at(.9, -13, v * -.06, () => { face(); part('M-3.6 2.8C-4.8-1.6-3.4-5.6.8-5.6C3.4-5.6 4.8-3.8 4.6-2L2.6-2C1.2-3-.4-2.2-.8-.8C-1.2.8-.8 2.2-1.4 3.6Z', SHELL, () => { line('M-4-2.4C-1-3.6 1.6-3.8 5-2.8M-4.4 .2C-3-.8-2-1.2-.8-1.2', SHELL_D, .8); }, .9); line('M-3.2-2.4C-1-3.6 1.8-3.6 3.6-2.6', color, 1.2); });
  cabeca();
  at(cx, cy, .06, () => claw(v > 0 ? -1.6 : v < 0 ? 1.4 : .4));
  const hx = v > 0 ? -5 + 7 * v : -5.8 - wind * .8, hy = v > 0 ? -4.6 : -3.4, ang = v > 0 ? .75 * v : v < 0 ? -.45 : (o.walk != null ? g.sw * .04 : 0);
  arm(-2.6, -7.6, hx, hy, 1, TAN, TAN, 1.7); sobre(() => { placas(); cabeca(); });
  part('M-5.4-7.6C-5.2-10.4-2.2-10.8-.4-9.4C-.8-7.2-2.8-6-5-6Z', SHELL, () => line('M-5-8C-3.6-9.4-2-9.6-.8-9', SHELL_L, .6), .85);   // ombreira na frente do braço
  if (v > 0) at(-.6, -9, 0, () => slash(.25, 22, -1.4, .2));
  at(hx, hy, ang, () => sting(color)); hand(hx, hy);
}, { wide: 1, boots: ['#3b2a22', '#4a352a'] });

// ---------- 8. Corneteiro de guerra (Sekhmet): trombeta reta com flâmula, faixa laranja, porrete curto na mão de trás ----------
const SK = '#d9772b';
const trumpet = (color, era) => {
  if (era >= 5) {
    dr.ctx.save(); dr.ctx.scale(.86, .86);
    part('M0-.8C7-.6 13 1 16.6-2.6C18.8-5 18.8-8.4 16.4-11.4L25.6-15.4C28.4-9 27.6-2.4 22.6 1.8C16.6 6.6 8 2.4 0 .8Z', GOLD, () => { line('M2 0C9 .6 15.4 2.6 19.6-1.6C22-4.4 22.4-8 21-12', '#fff2c8', .8); for (const [a, b, c, d] of [[8, -2, 8, 4], [15.6, -3, 20, 1], [17.4, -9, 24.6, -10]]) line(`M${a} ${b}L${c} ${d}`, BRONZE_D, 1.1); }, .9);
    at(21, -13.4, -.4, () => { E(0, 0, 5.2, 1.9, OUT); E(0, 0, 4.4, 1.2, '#5d3b22'); });
    line('M-.6-1.2L-.6 1.2M3.6-1L3.6 1', OUT, 1.2);
    part('M5 1.4L13 2.6L12 12L9.4 10L6 12.4Z', color, () => { line('M5.4 3.6L13 4.6', GOLD, 1); line('M5 10.4L13 10.4', GOLD, 2.4); dot(9, 7, 1.5, GOLD); }, .8);
    dr.ctx.restore(); return;
  }
  if (era >= 4) {
    part('M0-.8L15-1.4C17.4-1.8 19.6-3.4 22.4-5.4L22.4 5.4C19.6 3.4 17.4 1.8 15 1.4L0 .8Z', '#e3c27a', () => line('M0-.4L16-.8L22-4', '#fff2c8', .7), .9);
    at(22.4, 0, 0, () => { E(0, 0, 1.8, 5.4, OUT); E(0, 0, 1.1, 4.6, '#5d3b22'); });
    line('M-.6-1.2L-.6 1.2M5.4-1.2L5.4 1.2M11-1.4L11 1.4', BRONZE_D, 1.6);
    part('M6 1L15 1.4L14.2 9.4L11 7.6L7.4 9.8Z', color, () => line('M6.4 3L15 3.4', GOLD, 1), .8);
    return;
  }
  part('M0-.7L11.6-.9C13-1.2 14.6-2.2 17-3.4L17 3.4C14.6 2.2 13 1.2 11.6 .9L0 .7Z', era >= 5 ? GOLD : '#e3c27a', () => line('M0-.3L12-.4L17-2.6', '#fff2c8', .6), .8);
  line('M-.6-1.1L-.6 1.1M4.4-.9L4.4 .9', OUT, 1.1);
  part('M7 .8L12 .8L11.4 6.4L9.4 5L7.4 6.6Z', color, () => line('M7.4 2.2L11.6 2.2', GOLD, .8), .7);
};
// Roupa do Corneteiro: III = a publicada; IV nemes listrado, couraça e saia comprida; V capuz de leoa (Sekhmet) e escamas de ouro
const LION = '#d9a04c', MANE = '#9a5a22';
const longSkirt = (color, gold) => { part('M-3.9-2L4.1-2.2C4.8 1 5.8 4 6.6 7.8C3 9.2-2.4 9.2-5.8 7.8C-5 4-4.6 1-3.9-2Z', LINEN, () => { line('M-2.4-1L-4 9M0-1L-.4 9.4M2.6-1L3.8 9', LINEN_D, .6); line('M-7 6.6C-2 8.2 3 8.2 8 6.4', gold ? GOLD : color, 1.8); }, .95);
  part('M.2-1.6L3.4-1.6L4.4 8L0 8.4Z', color, () => line('M0 6.6L5 6.2', GOLD, gold ? 1.8 : 1), .8); };
const nemes = color => { part('M-3.2-.4C-4.4-4-1.8-5.8.8-5.6C3.2-5.4 4.4-3.8 4-2L1.8-2.2C.4-2.4-.4-1.4-.6 0L-.2 4.6L-4.4 4.4C-4.6 2.4-3.8 1-3.2-.4Z', LINEN, () => { for (const y of [-4, -1.6, .8, 3]) line(`M-5 ${y + .6}L4.6 ${y - .4}`, color, .9); }, .9); line('M-2.8-2.6C-.8-3.8 2-3.8 3.9-2.4', GOLD, 1.1); };
const lionHood = () => {
  part('M-4-3C-7.6-.6-7.8 4.6-5.8 8C-3.4 7.4-1.2 5.2-.6 2.4L-.6-1.4Z', MANE, () => line('M-6 1L-3 2.4M-6 4L-3.2 4.8', '#6e3d14', .7), .9);
  part('M-4.6-1C-5.4-5.4-2-7.8 1.4-7.4C4.2-7.2 6.4-5.6 6.8-3.6L5.4-2.4L4.6-3.2L3.8-1.8C1.6-3-.6-2.8-1.4-1.4L-2 1.6L-4.4 1Z', LION, () => { E(-1, -5.6, 2.6, 1, '#f0c57c'); dot(3.2, -4.8, .7, OUT); line('M5-4.4L6.8-3.6', OUT, .8); }, .95);
  part('M-2.6-6.6L-2.8-9.8L.2-7.4Z', LION, null, .8);
  for (const x of [4.2, 5.4]) line(`M${x}-2.6L${x - .1}-1.3`, '#f6f0e0', .8);
};
const bugler = (o, color) => human(o, (v, g) => {
  const era = o.era || 3, play = o.play || 0, hit = Math.max(0, v), up = o.raise || 0;
  const bx = hit ? 11.4 : 7.6 + (v < 0 ? -3.4 : 0), by = hit ? -6.4 : -3 - (v < 0 ? 5 : 0);
  arm(3.4, -7.8, bx, by, 1, TAN_D, TAN_D);
  eraManto(color, era);   // IV capa curta, V capa longa com barra de ouro
  torso();
  const faixa = () => {
    if (era >= 5) scaleCorselet(color); else if (era >= 4) part('M-4.2-8.5C-2.4-10 2.8-10 4.4-8.3L4.3-1.8L-4.1-1.6Z', LINEN, () => line('M-2.6-9L-2.2-2M0-9.4L.2-2M2.6-9L2.6-2', LINEN_D, .6), .95);
    line('M-3.8-8.4L4-2.6', OUT, 3.2); line('M-3.8-8.4L4-2.6', SK, 2.3); if (era >= 4) dot(.4, -5.4, 1.7, era >= 5 ? GOLD : BRONZE);
  };
  if (era >= 4) { faixa(); longSkirt(color, era >= 5); belt(era >= 5 ? GOLD : SK); }
  else { faixa(); kilt(); flap(color); belt(SK); }
  const topo = () => { collar(era >= 5 ? GOLD : SK, color); at(.9, -13, play ? -.12 : 0, () => { face();
    if (era >= 5) lionHood(); else if (era >= 4) nemes(color); else { wig(); line('M-3.4-2.2C-1.4-3.8 1.6-3.8 3.6-2.4', SK, 1.4); }
    if (play) E(1.6, 1.2, 1.3, 1.1, '#d99a68'); }); };
  topo();
  at(bx, by, hit ? 1.25 : v < 0 ? -.6 : .5, () => { stick(0, 2, 0, -4.8, 1.1, WOOD); part('M-1.7-4.6C-2.2-7-1-8.2 0-8.2C1-8.2 2.2-7 1.7-4.6Z', '#8f8a80', () => E(-.5, -6.8, .6, .8, '#c9c4b8'), .8); }); hand(bx, by);
  const hx = play ? 6.2 : up ? 1.6 : -5.8, hy = play ? -10.6 : up ? -5.4 : -3, ang = play ? -.06 : up ? -.5 : -1.85;
  arm(-2.6, -7.6, hx, hy, 1, TAN, TAN); sobre(() => { faixa(); topo(); });
  if (play) { at(4.3, -11, -.06, () => trumpet(color, era)); for (const r of [3, 5.6, 8.2]) { const k = dr.ctx; k.beginPath(); k.arc(era >= 5 ? 30 : era >= 4 ? 29 : 21, era >= 5 ? -19 : -12, r, -.75, .75); k.strokeStyle = 'rgba(255,248,220,.9)'; k.lineWidth = 1; k.stroke(); } }
  else at(hx, hy, ang, () => at(-2.2, 0, 0, () => trumpet(color, era)));
  if (hit) at(-.6, -6, 0, () => slash(.25, 17, -.5, .5));
  hand(hx, hy);
}, { wide: .3 });

// ---------- 9. Guarda sherden (Hórus): elmo de chifres com disco, couraça de faixas, escudo redondo e espada longa ----------
export const roundShield = color => {
  dot(0, 0, 7, OUT); dot(0, 0, 6.3, BRONZE); dot(0, 0, 5.2, color);
  E(1.6, 0, 3, 4.8, 'rgba(0,0,0,.15)');
  dot(0, 0, 2, OUT); dot(0, 0, 1.6, BRONZE_L);
  for (let i = 0; i < 8; i++) dot(Math.cos(i * TAU / 8) * 3.9, Math.sin(i * TAU / 8) * 3.9, .6, BRONZE_L);
};
const longSword = () => {
  stick(0, 2.6, 0, -1, 1.2, '#5d3b22'); dot(0, 3.4, 1, GOLD);
  part('M-2.4-1L2.4-1L1.7-3L1.1-14L0-17.6L-1.1-14L-1.7-3Z', '#d9a344', () => line('M0-2L0-15.6', BRONZE_L, .7), .8);
};
const sherden = (o, color) => human(o, (v, g) => {
  const era = o.era || 4;   // IV é a publicada; V é CANDIDATA
  const hit = Math.max(0, v), wind = Math.max(0, -v), guard = o.guard || 0;
  const sx = 9.6 + guard * .8, sy = -3.4 - guard * 3.4;
  // manto na cor do time, com barra de ouro (Era V)
  if (era >= 5) part('M-2-9.4C-6.6-8-8.8-1-11.4 8.6C-8.4 10.8-5.4 10-3.6 8L-1.4-2Z', color, () => { line('M-4.6-6C-6.6-1-7.4 3-8 9', 'rgba(0,0,0,.22)', 1); line('M-12 7C-9 9.2-6 8.6-3 6.4', GOLD, 1.2); }, .9);
  arm(3.4, -7.8, sx - 1, sy, 1, TAN_D, TAN_D);
  const couraca = () => part(TORSO, '#e4d6b0', () => { for (const y of [-6.6, -4.4, -2.2]) line(`M-5 ${y}C-1 ${y + 1.4} 2 ${y + 1.4} 6 ${y - .4}`, '#a8904f', 1); E(2.8, -5, 1.8, 4, 'rgba(90,60,20,.22)'); });
  const armadura = () => {
    couraca();
    if (era < 5) return;
    part('M-4-8.4C-1.8-10 2-9.8 4.4-8.4L4.2-2.2L-3.6-2Z', BRONZE, () => { for (let r = 0, y = -8; y < -2; y += 1.9, r++) for (let x = -4 + (r % 2); x < 5; x += 2) E(x, y, .8, .8, BRONZE_L); }, .9);
  };
  const ombreira = () => { if (era >= 5) part('M-5.6-8.2C-4.6-11.4-.6-11.4.8-8.6C.4-6.6-1-5.8-2.2-6.4C-3.4-6-5-6.6-5.6-8.2Z', BRONZE, () => { line('M-5-8C-3-9.6-1-9.4.6-7.8', BRONZE_L, .9); dot(-2.6, -8.6, .8, GOLD); }, .85); };
  armadura(); kilt('#e9dfc6', '#b9aa80'); flap(color); belt(era >= 5 ? GOLD : '#8a5c38');
  const cabeca = () => at(.9, -13, v * -.06, () => {
    face('#6b3f22');
    line('M1.4 1.2C2.6 1 3.8 1.6 4.4 3', '#4a2a14', 1.1);
    // penacho na cor do time correndo para trás (Era V)
    if (era >= 5) part('M.4-7.4C-1-12.8-6.6-13.6-10.6-9.4C-8.6-10-7-9.4-6.4-8.2C-8.4-7.2-9.4-5.4-9.2-3.6C-6.8-6.4-3.6-6.6-.4-5.8Z', color, () => line('M-.6-7.4C-3-10.6-6-11-8.6-9.8', GOLD, .8), .8);
    for (const d of ['M-2.4-3.4C-6-4.4-6.6-7.8-5-10.2C-4.8-7.6-3.6-6.2-1.2-5.6Z', 'M2.6-3.6C6.2-4.6 6.8-8 5.2-10.4C5-7.8 3.8-6.4 1.4-5.8Z']) part(d, '#f1e6c8', null, .75);
    stick(.1, -5.4, .1, -8, .8, BRONZE); dot(.1, -9, 2, OUT); dot(.1, -9, 1.5, BRONZE_L);
    part('M-3.4-1.6C-3.6-4.8-1.4-6.2.3-6.2C2.4-6.2 3.9-4.6 3.8-1.8C1.4-3-1.2-2.8-3.4-1.6Z', BRONZE, () => line('M-2.4-4C-.6-5.4 1.4-5.2 2.8-4.2', BRONZE_L, .7), .85);
    part('M-3.4-1.8C-4 .4-3.8 2.2-3 3.4L-1.4 2.6L-1.2-1.4Z', BRONZE, null, .7);
    if (era >= 5) line('M-3.4-2.2C-1.2-3.4 1.6-3.4 3.8-2.4', GOLD, 1.3);
  });
  cabeca(); ombreira();
  at(sx, sy, .02, () => { dr.ctx.scale(.9, .9);
    // Era V: escudo com pontas e aro de ouro
    if (era >= 5) for (let i = 0; i < 8; i++) at(0, 0, i * TAU / 8 + .4, () => part('M-1.2-6.4L0-9.4L1.2-6.4Z', BRONZE_L, null, .7));
    roundShield(color);
    if (era >= 5) { const k = dr.ctx; k.beginPath(); k.arc(0, 0, 5.6, 0, TAU); k.lineWidth = 1.2; k.strokeStyle = GOLD; k.stroke(); }
  });
  const hx = v > 0 ? -3 + 8 * v : v < 0 ? -6 : -6.2, hy = v > 0 ? -10 + 5 * v : v < 0 ? -9.6 : -2.8, ang = v > 0 ? .4 + 1.3 * v : v < 0 ? -.75 : -.3;
  arm(-2.6, -7.6, hx, hy, 1, TAN, TAN); sobre(() => { armadura(); cabeca(); ombreira(); });
  if (v > 0) at(-.6, -7.4, 0, () => slash(.25, era >= 5 ? 25 : 23, -1.6, .25));
  at(hx, hy, ang, () => { if (era >= 5) { dr.ctx.scale(1.12, 1.12); } longSword(); if (era >= 5) { stick(-3.2, -1.2, 3.2, -1.2, .9, GOLD); line('M-.9-4L.9-4', color, 1.6); } }); hand(hx, hy);
}, { wide: .7 });

// ---------- 10. Biga batedora (Hórus): carro leve de duas rodas, dois cavalos, arqueiro em pé com as rédeas na cintura ----------
const PALE = { body: '#8b5a30', light: '#b07c48', belly: '#63401f', leg: '#75491f', farLeg: '#45290f', hoof: '#1d130d', mane: '#2b1a10' };
export function horse(g, C, color, armor) {
  horseLegs(g, C, true);
  at(0, g.y, g.tilt, () => at(-10, -16, g.run ? .5 : 0, () => { dr.ctx.translate(10, 16); part(HORSE.tail, C.mane); }));
  horseLegs(g, C, false);
  const nod = g.run ? .26 : .02, neck = fn => at(8, -15.6, nod, fn), sombras = () => { E(0, -8.2, 11, 2.4, C.belly); E(-7, -17.6, 5, 2, C.light); E(8, -17, 3, 1.8, C.light); };
  at(0, g.y, g.tilt, () => {
    neck(() => line(HORSE.neck, OUT, .95));
    part(HORSE.trunk, C.body, sombras); coxas(g, C, sombras);
    neck(() => { fill(HORSE.neck, C.body); clipped(HORSE.neck, () => E(5.8, -3, 1.5, 7, C.light)); });
    neck(() => at(4, -9.4, g.run ? -.12 : .1, () => {
      part('M-.4-4C-2.6-8.6-1-12 2.4-13C3.4-9.8 2.8-6.6 1.2-3.6Z', color, () => line('M.2-4.4C.4-7.4 1-10 2.2-12', GOLD, .7), .8);   // penacho do time
      part(HORSE.ear, C.body); part(HORSE.head, C.body, () => { E(1.4, -2.4, 3.6, 1.1, C.light); E(7.6, 5, 2, 1.8, C.belly); });
      dot(1.9, -.5, .75, '#140c08'); dot(7.7, 4, .4, '#1c110b'); line('M4.6-1L3.4 4.4M-1.6 1.8L4.2 2.6', OUT, .75); line('M4.6-1L3.4 4.4M-1.6 1.8L4.2 2.6', GOLD, .4);
    }));
    neck(() => part(HORSE.mane, C.mane, null, .7));
    if (armor) return armor(neck);
    part('M-6-17.8C-2.6-17.2 2-17 5.6-18.4C6.4-15 6-12 5-10C1-9.2-3.6-9.4-6.6-10.6C-7-13.4-6.8-15.8-6-17.8Z', color, () => line('M-7-12C-3-11 2-11 6-12', GOLD, 1.1), .9);
  });
}
export const wheel = (turn, dark) => {
  const k = dr.ctx, ring = (r, w, c) => { k.beginPath(); k.arc(0, 0, r, 0, TAU); k.lineWidth = w; k.strokeStyle = c; k.stroke(); };
  ring(7, 2.6, OUT); ring(7, 1.5, dark ? '#5d3b22' : '#8a5a30');
  for (let i = 0; i < 6; i++) { const a = turn + i * TAU / 6; stick(0, 0, Math.cos(a) * 6.2, Math.sin(a) * 6.2, .7, dark ? '#6e4a2c' : '#c89c62'); }
  dot(0, 0, 1.9, OUT); dot(0, 0, 1.4, BRONZE);
};
// uma versão por era (III a V): a III é a publicada; IV e V são CANDIDATAS (enfeites de egypt-chariot.js)
const chariot = (o, color) => {
  const era = o.era || 3;
  const arreio = neck => { pescoco(color, era)(neck); penacho(color, era)(neck); };
  const cavalo = (gait, coat, x, y) => at(x, y, 0, () => { horse(gait, coat, color, era >= 4 && arreio); if (era >= 4) at(0, gait.y, 0, manta(color, era)); });
  const g0 = G.time; G.time = o.walk != null ? o.walk / 2.55 : 1.2;
  const g = horseGait({ id: 0, walking: o.walk != null }), g2 = horseGait({ id: 3, walking: o.walk != null }); G.time = g0;
  const turn = o.walk != null ? o.walk * TAU * 5 / 6 : .3, bob = o.walk != null ? g.y * .4 : 0, pull = o.pull || 0, aim = o.pull != null;
  E(0, .4, 29, 4.6, 'rgba(40,25,5,.25)');
  at(-13, -8.4, 0, () => wheel(turn + .4, true));
  cavalo(g2, PALE, 15.5, -2.6);
  stick(-9, -9 + bob, 19, -14, 1.2, '#8a5a30');   // timão
  if (era >= 5) leque(color, -23, -10 + bob);
  // arqueiro em pé
  at(-16, -8.6 + bob, 0, () => {
    const gg = { y: -10.2, f: [3.2, 0], n: [-2.6, 0] };
    humanLeg(true, gg, TAN_D, '#6e4a2c'); humanLeg(false, gg, TAN, '#8a5e38');
    at(0, gg.y, .06, () => {
      const bx = aim ? 9.2 : 7, by = aim ? -9.4 : -4.4, hx = aim ? bx - 1.6 - pull * 6.6 : -1, hy = aim ? -9.4 : -1.6;
      at(-4.6, -8, -.45, () => { for (const x of [-1.1, .2, 1.4]) { stick(x, -3, x, -7, .5, '#e8d2a0'); part(`M${x - .9}-6L${x}-8.6L${x + .9}-6Z`, color, null, .5); } part('M-2-3.6L2-3.6L1.4 7L-1.4 7Z', '#7d5128', () => line('M-2-1.6L2-1.6', GOLD, .8)); });
      arm(3.4, -7.8, bx, by, 1, TAN_D, TAN_D);
      torso(); kilt(); belt(color);
      const topo = () => { if (era >= 4) collar(era >= 5 ? GOLD : '#2f9f95', era >= 5 ? '#2f9f95' : '#f2ead6'); else collar(GOLD, color); at(.9, -13, 0, () => { face(); wig(); line('M-3.4-2.2C-1.4-3.6 1.6-3.6 3.6-2.4', color, 1.4); dot(-3.2, -2.2, .9, GOLD); if (era >= 5) line('M-3-3.4C-1-4.8 1.6-4.8 3.4-3.6', GOLD, 1); }); };
      topo();
      arm(-2.6, -7.6, hx, hy, 1, TAN, TAN); sobre(topo);
      at(bx, by, aim ? 0 : .5, () => bow(8.2, pull, aim ? [-pull * 6.6 - 1.6, 0] : [-1.6, 0])); grip(bx, by, TAN_D);
      if (pull > .1) { const nx = bx - 1.6 - pull * 6.6; stick(nx, by, nx + 10.4, by, .5, '#e8d2a0'); at(nx, by, 0, () => part('M10.4-1.1L13 0L10.4 1.1Z', '#c6ccd3', null, .5)); }
      grip(hx, hy, TAN);
    });
  });
  // caixa do carro: leve, baixa, com a frente curva
  at(0, bob, 0, () => {
    part('M-23-9.6L-7.4-9.6C-6.4-13-6.8-17.4-8.8-19.6C-12.4-19-14.6-16.4-15.4-13.6C-17.6-12-20.4-11.6-23-11.8Z', color, () => { line('M-22-11C-17-11 -15-13 -13.6-15.4C-12.4-17.4-10.4-18.4-8-18.6', GOLD, 1.3); E(-10.4, -13.4, 1.5, 2, BRONZE); }, 1);
    if (era >= 4) {   // parapeito alto com frisos; na Era V, dourado e com o disco solar alado
      part('M-23-11.8C-20.4-11.6-17.6-12-15.4-13.6C-14.6-16.4-12.4-19-8.8-19.6L-7.6-26C-13-25.6-16.6-22-18.2-17.6C-20-16-22-15.6-23.6-18Z', era >= 5 ? GOLD : BRONZE, () => line('M-22-14C-17-14.6-16-17-14.6-20C-12.6-22.4-10.6-23.6-8.4-24', era >= 5 ? color : '#f6d489', 1), .9);
      for (let x = -22; x < -9; x += 3) { fill(`M${x}-12.6h1.6v2h-1.6Z`, '#2f9f95'); fill(`M${x + 1.5}-12.6h1.5v2h-1.5Z`, '#a8432e'); }
      if (era >= 5) at(-15.6, -15.6, 0, () => { for (const s of [-1, 1]) part(`M0 0C${s * 2}-2 ${s * 4.6}-1.8 ${s * 6.4}-.3C${s * 4.6} .6 ${s * 2.3} 1.2 0 1.1Z`, GOLD, null, .7); dot(0, .2, 1.7, OUT); dot(0, .2, 1.3, '#e8663a'); });
    }
    line('M-23-9.6L-7.4-9.6', OUT, 2.6); line('M-23-9.6L-7.4-9.6', BRONZE, 1.4);
    line('M-12-20C2-18 12-17 29-21', OUT, 1.2); line('M-12-20C2-18 12-17 29-21', '#4a2f1a', .6);   // rédeas
  });
  cavalo(g, HORSE_C.horsearcher, 12, 0);
  at(-16, -7.4, 0, () => wheel(turn, false));
};

export const TROOPS_B = { eg_scorpion: scorpion, eg_bugler: bugler, eg_sherden: sherden, eg_chariot: chariot };
