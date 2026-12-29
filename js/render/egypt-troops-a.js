// Tropas egípcias, lote 1 (aprovado pelo Gabriel em 26/12/2026). Só a arena do Debug expansão usa.
import * as dr from './draw.js';
import { fill, line, clipped, at, dot, TAU } from './fauna-art.js';
import { part, stick, TORSO, humanLeg, stride, arm, grip, sobreOmbro, face, slash, OUT, SKIN, GOLD } from './units-art.js';
import { G } from '../state.js';

const TAN = '#c98e5f', TAN_D = '#a26d44', LINEN = '#f2ead6', LINEN_D = '#cbbd9a', BRONZE = '#d9a344', BRONZE_L = '#f6d489', WOOD = '#7a5432', HAIR = '#1d130d';
const E = (x, y, rx, ry, c) => { const g = dr.ctx; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = c; g.fill(); };
const SKULL = 'M-3-.6C-3.2-3.6-1-4.8.8-4.7C2.8-4.5 3.6-2.6 3.4-1L1.8-2C.4-2.4-.6-1.6-1 0C-1.2 1-1 1.8-1.4 2.2C-2.4 1.8-2.9.8-3-.6Z';   // cabelo curto
const wig = () => part('M-2.9-.6C-4-3.6-1.6-5.6 1-5.2C3-4.9 3.8-3.4 3.6-2.2L1.6-2C.6-2.6-.4-1.6-.8-.2C-1 1.4-.2 2.4-.6 3.2C-2 3.4-3.4 2.4-2.9-.6Z', HAIR);
const torso = () => part(TORSO, TAN, () => { E(2.4, -5.4, 2, 3.4, 'rgba(120,70,40,.28)'); line('M.6-6.2C1.8-5.4 3-5.4 4-6', TAN_D, .55); line('M1-4.6L1-2', TAN_D, .5); });
const kilt = (c = LINEN, d = LINEN_D) => part('M-3.8-2L4-2.2C4.8 0 5.4 2 5.8 4.2C2.6 5.2-2 5.2-5 4.2C-4.8 2-4.4 0-3.8-2Z', c, () => line('M-2.6-1L-3.6 5M-.6-1L-1 5.4M3-1L4.2 5', d, .6));
const flap = color => part('M.4-1.6L3.2-1.6L4 5.4L.2 5.6Z', color, () => line('M.4 4.4L4 4.2', GOLD, 1), .8);
const belt = c => { line('M-3.8-1.8L4.1-2', OUT, 2.2); line('M-3.8-1.8L4.1-2', c, 1.3); };
const collar = (c, stripe) => part('M-3.2-8.8C-1.6-6.2 2.2-5.8 4.2-8.6C3.4-9.6 2.2-10 .4-10C-1.4-10-2.6-9.6-3.2-8.8Z', c, () => line('M-2.6-8.2C-1-6.8 2-6.6 3.6-8.2', stripe, .9), .8);
const hand = (x, y) => grip(x, y, TAN);
const sobre = fn => sobreOmbro(-2.6, -7.6, fn);

// esqueleto comum: sombra, pernas, corpo inclinado; `body(v, g)` desenha do quadril para cima
function human(o, body, { lean = 0, wide = 0, legs = [TAN_D, TAN], boots = ['#6e4a2c', '#8a5e38'] } = {}) {
  const g0 = G.time; G.time = o.walk != null ? o.walk / 2.07 : 1.2;
  const g = stride({ id: 0, walking: o.walk != null }); G.time = g0;
  const v = o.blow || 0, lunge = Math.max(0, v) * 2.2;
  if (o.walk == null && wide) { g.f = [1.5 + wide, 0]; g.n = [-1.1 - wide, 0]; g.y += wide * .35; }
  if (v) { g.f = [1.5 + lunge * 1.1 + wide, 0]; g.n = [-1.1 - Math.abs(v) * 1.6 - wide, 0]; g.y += Math.max(0, v) * .7; }
  E(0, .3, 6.5 + wide, 1.9, 'rgba(40,25,5,.3)');
  humanLeg(true, g, legs[0], boots[0]); humanLeg(false, g, legs[1], boots[1]);
  at(lunge, g.y, (o.walk != null ? .05 : 0) + lean + v * .12, () => body(v, g));
}

// ---------- 1. Sacerdote sem: cabeça raspada, pele de leopardo, saiote longo, bastão de lótus e incensário ----------
const sem = (o, color) => human(o, (v, g) => {
  const era = o.era || 3;
  const cast = v > 0 ? 1 : v < 0 ? .5 : 0;
  // manto longo de linho atrás (Era V)
  if (era >= 5) part('M-2-9.4C-6.4-8.6-8.4-2-10 9C-7 10.6-4 9.8-2.6 8L-1-2Z', LINEN, () => { line('M-4-6C-6-1-6.6 4-7 9', LINEN_D, .7); line('M-10.4 7.8C-7.6 9.4-5 9-2.4 7.2', color, 1.6); line('M-10.4 6C-7.6 7.6-5 7.2-2.4 5.4', GOLD, .7); }, .9);
  // braço de trás com o incensário (cura)
  const ix = 8.2 + cast * .6, iy = -5 - cast * 3.6;
  arm(3.4, -7.8, ix, iy, 1, TAN_D, TAN_D);
  at(ix, iy, 0, () => { part('M-2-.6L2.2-.6C1.8 1.4-1.4 1.4-2-.6Z', BRONZE, null, .8); E(0, -1.3, 1.3, .9, '#e8663a');
    for (const [x, y, r] of [[.6, -3.4, 1.1], [-.4, -5.6, 1.4], [.8, -8, 1.7]].slice(0, 2 + (cast > 0))) E(x, y, r, r, 'rgba(235,240,230,.75)'); });
  torso();
  part('M-3.8-2L4-2.2C4.6 1 5 5 5.6 9C2.6 10-2 10-4.8 9C-4.6 5-4.2 1-3.8-2Z', LINEN, () => { line('M-2.4-1L-3.2 10M0-1L.2 10M2.8-1L3.8 10', LINEN_D, .6); line('M-6 8.2L7 8.2', color, 1.1); });
  const pele = () => part('M-4.2-8.6C-2.6-10.4 0-10 1-9C2.4-6 3.8-3.6 4.8-1.4C4.4.6 4 2.4 4.4 4.4L2.8 3.6L2.2 5.6L1 3.2C-1.4 2.8-3.4 1.8-4.6 3.2L-4.4.4C-5.2-2.6-5.2-6-4.2-8.6Z', '#dfa646', () => {
    E(2.6, -1, 2.6, 4, 'rgba(120,70,20,.3)');
    for (const [x, y] of [[-3, -7], [-1, -8.6], [-.4, -5.4], [-3.2, -3.6], [1.4, -3], [-1.4, -1], [2.8, .4], [-3.4, .6], [.8, 1.6], [3, 3]]) { E(x, y, .85, .7, '#4a2a10'); E(x + .15, y, .3, .25, '#b97c2a'); }
  });
  // cabeça do leopardo pendurada na cintura (IV e V); na V, com a estrela de ouro
  const cabecaPele = () => { if (era < 4) return; at(3.4, .4, .15, () => {
    for (const x of [-2, 2]) part(`M${x - 1.1}-1.6L${x}-3.8L${x + 1.1}-1.6Z`, '#dfa646', null, .7);
    part('M-2.8-1C-2.8-3 2.8-3 2.8-1C2.8 1 1.4 3.2 0 3.4C-1.4 3.2-2.8 1-2.8-1Z', '#e8b85a', () => { dot(-1.1, -.6, .6, '#1d130d'); dot(1.1, -.6, .6, '#1d130d'); E(0, 2, 1.3, 1, '#f2ead6'); dot(0, 1.4, .55, '#4a2a10'); for (const [x, y] of [[-1.9, 1], [1.9, 1], [0, -2]]) dot(x, y, .4, '#4a2a10'); }, .8);
    if (era >= 5) dot(0, -1.9, .8, GOLD);
  }); };
  pele(); cabecaPele();
  belt(color); dot(.8, -1.9, 1.1, GOLD);
  const topo = () => { if (era >= 5) collar('#2e5f9e', GOLD); else collar(GOLD, color); at(.9, -13, v * -.05, () => { face(); line('M-2.4-2.6C-1-4.4 1.4-4.4 2.8-3', 'rgba(120,70,40,.45)', .7); dot(-.8, .6, .7, GOLD);
    // mecha lateral trançada, marca do sacerdote sem (IV e V)
    if (era >= 4) part('M-.6-3.4C-3.4-4.2-5.2-1.8-5.6 1.4C-5.8 3.6-5.2 5.4-3.8 6C-2.8 5.4-3 3.8-3.2 2.4C-3.2.4-2.2-1.4-.4-2Z', HAIR, () => { for (const y of [0, 2.2, 4.2]) line(`M-6.4 ${y}L-2.4 ${y + .6}`, era >= 5 ? GOLD : color, era >= 5 ? .9 : .7); }, .85);
  }); };
  topo();
  // bastão com flor de lótus na mão da frente
  const hx = -6, hy = -3 + (o.walk != null ? g.sw * .5 : 0), ang = v * .12;
  arm(-2.6, -7.6, hx, hy, 1, TAN, TAN); sobre(() => { pele(); topo(); });
  at(hx, hy, ang, () => { stick(0, 9, 0, -15, .9, WOOD);
    if (era >= 4) for (const d of ['M0-13C-2.6-12-3.8-9-3.4-5.6', 'M0-13C2.2-11.6 3-9.4 2.4-7']) { line(d, OUT, 2.2); line(d, color, 1.3); }
    // Era V: disco do sol atrás do lótus, como um resplendor
    if (era >= 5) { dot(0, -19.4, 5.4, OUT); dot(0, -19.4, 4.7, GOLD); dot(0, -19.4, 3.4, BRONZE_L); }
 for (const [d, c] of [['M0-15C-3.6-15.4-4.4-17.4-4.4-19C-2.4-18.4-.8-17.4 0-15Z', '#3f7fb8'], ['M0-15C3.6-15.4 4.4-17.4 4.4-19C2.4-18.4 .8-17.4 0-15Z', '#3f7fb8'], ['M0-15C-2.8-16.6-2.8-19.4-2-21.2C-.6-19.6 .2-17.4 0-15Z', '#6fbbe4'], ['M0-15C2.8-16.6 2.8-19.4 2-21.2C.6-19.6-.2-17.4 0-15Z', '#6fbbe4'], ['M0-15C-1.4-17.6-1.2-20.4 0-22.4C1.2-20.4 1.4-17.6 0-15Z', '#cfeaf7']]) part(d, c, null, .6); line('M-1.2-14.6L1.2-14.6', color, 1.5); });
  hand(hx, hy);
}, { lean: -.02 });

// escamas de bronze (couraça das tropas evoluídas)
const BRONZE_D = '#8f6420';
const scales = (x0, x1, y0, rows) => { for (let r = 0; r < rows; r++) for (let x = x0 + (r % 2) * .9; x < x1; x += 1.8) { const y = y0 + r * 1.7; E(x, y + .35, .95, 1.1, BRONZE_D); E(x, y, .95, 1.05, BRONZE); E(x - .3, y - .3, .35, .35, BRONZE_L); } };
export const scaleCorselet = color => part('M-4.3-8.6C-2.4-10.2 2.8-10.2 4.5-8.4L4.3-1.8L-4.1-1.6Z', BRONZE_D, () => { scales(-4.6, 5.4, -8.6, 5); line('M-4.4-2.4L4.6-2.6', color, 1.1); }, .95);
// couraça de linho acolchoado com disco de bronze
const linenCorselet = color => part('M-4.2-8.5C-2.4-10 2.8-10 4.4-8.3L4.3-1.8L-4.1-1.6Z', LINEN, () => { line('M-2.6-9L-2.2-2M0-9.4L.2-2M2.6-9L2.6-2', LINEN_D, .6); line('M-4.4-3L4.6-3.2', color, 1.4); E(1.2, -6, 1.5, 1.5, BRONZE); E(.8, -6.4, .55, .55, BRONZE_L); }, .95);
// elmo de bronze com aro dourado e penacho na cor do time
const bronzeHelm = color => {
  part('M-1.6-4.6C-3.6-8.6-6-9.4-8-8.4C-6.6-6.6-5.4-4.4-3-3Z', color, null, .7);
  part('M-3.4-1.4C-3.8-5.6-1-7 1-6.8C3.4-6.4 4.2-4.2 3.8-2.4C1.4-3.2-.6-3-1.4-1.6L-1.6 1.6L-3 1.4Z', BRONZE, () => { E(.2, -5.2, 1.5, .9, BRONZE_L); }, .85);
  line('M-3.3-2.4C-1.2-3.8 1.8-3.8 3.9-2.7', GOLD, 1);
};
// escudo do Guarda real: campo na cor do time, aro e disco dourados
const royalShield = color => {
  const d = 'M-4.8 8.6L-4.8-4C-4.8-9.4-2.6-12 0-12C2.6-12 4.8-9.4 4.8-4L4.8 8.6Z';
  part(d, color, () => { fill('M1-13L6-13L6 10L1 10Z', 'rgba(0,0,0,.18)'); line('M-6 3.6L6 3.6M-6 6L6 6', LINEN, .9); }, 1.1);
  line(d, BRONZE, 1.6); E(0, -3.4, 2.4, 2.4, GOLD); E(0, -3.4, 1.2, 1.2, BRONZE_D); E(-.7, -4.4, .55, .55, BRONZE_L);
};

// ---------- 2. Lanceiro do Nilo: lança longa e escudo grande de couro de vaca ----------
const bigShield = color => {
  const d = 'M-4.8 8.6L-4.8-4C-4.8-9.4-2.6-12 0-12C2.6-12 4.8-9.4 4.8-4L4.8 8.6Z';
  part(d, '#e8ddc2', () => {
    E(-1.6, -6, 2.4, 2, '#5a3a22'); E(2.4, -1, 2, 2.8, '#5a3a22'); E(-2.4, 4.4, 2.2, 2.4, '#5a3a22'); E(2, 7.4, 1.8, 1.4, '#5a3a22');
    fill('M1-13L6-13L6 10L1 10Z', 'rgba(0,0,0,.16)');
  }, 1.1);
  line(d, color, 1.5); E(0, -3.4, 1.7, 1.7, BRONZE); E(-.4, -3.8, .6, .6, BRONZE_L);
};
// camada da era (III é a publicada): manto curto na IV, longo com barra de ouro na V; braçadeiras e grevas na IV e V
export const eraManto = (color, era) => {
  if (era === 4) part('M-2-9.4C-5.6-8.4-7.4-4-8.6 1.4C-6.6 2.8-4.6 2.4-3.4 1L-1.6-3Z', color, () => line('M-8.8.2C-7 1.4-5.2 1.2-3.4-.4', GOLD, 1), .9);
  if (era >= 5) part('M-2-9.4C-6.6-8-8.8-1-11.4 8.6C-8.4 10.8-5.4 10-3.6 8L-1.4-2Z', color, () => { line('M-4.6-6C-6.6-1-7.4 3-8 9', 'rgba(0,0,0,.22)', 1); line('M-12 7C-9 9.2-6 8.6-3 6.4', GOLD, 1.4); line('M-12 5C-9 7-6.2 6.6-3.4 4.6', GOLD, .6); }, .9);
};
// barra do saiote e cinto com pingente (IV e V)
export const eraSaiote = (color, era) => {
  if (era < 4) return;
  line('M-4.8 3.6C-2 4.8 2.4 4.8 5.6 3.4', era >= 5 ? GOLD : color, era >= 5 ? 1.8 : 1.5);
  if (era >= 5) for (const x of [-2.6, 4]) { line(`M${x} -1.4L${x} 1.4`, GOLD, .9); dot(x, 2.2, .9, GOLD); }
};
const lancer = (o, color) => human(o, (v, g) => {
  const era = o.era || 3;
  const sx = 7.8, sy = -1.4;
  eraManto(color, era);
  arm(3.4, -7.8, sx - 1, sy, 1, TAN_D, TAN_D);
  const tier = o.tier || 0;   // 0 Lanceiro do Nilo · 1 Lança longa · 2 Guarda real
  const topo = () => { if (era > 2) collar(era >= 5 ? GOLD : color, era >= 5 ? color : GOLD); at(.9, -13, v * -.06, () => {
    face();
    if (tier === 2) return bronzeHelm(color);
    wig(); line('M-3.4-2.2C-1.4-3.6 1.6-3.6 3.6-2.4', color, 1.3);
    if (tier) { part('M-3.4-2.6C-3.4-5.6-1-6.4.8-6.2C3-5.8 3.8-4.4 3.8-2.8C1.4-3.8-1-3.8-3.4-2.6Z', '#a8703c', () => line('M-2-4.8C0-5.8 2-5.4 3.2-4.4', '#c99a62', .7), .8); }
  }); };
  torso(); if (era === 2) kilt('#d3bd8e', '#a8915f'); else { kilt(); flap(color); } belt(era === 2 ? '#8a5c38' : GOLD); eraSaiote(color, era);
  if (tier === 1) linenCorselet(color); if (tier === 2) scaleCorselet(color);
  topo();
  at(sx, sy, .06, () => { dr.ctx.scale(.86, .86); (tier === 2 ? royalShield : bigShield)(color); });
  // lança: erguida em guarda; no golpe baixa e estoca para a frente
  const thrust = v > 0, hx = thrust ? 1 + 4 * v : v < 0 ? -7 : -6.4, hy = thrust ? -4.6 : -3.6, ang = thrust ? 1.5 : v < 0 ? 1.45 : -.06;
  arm(-2.6, -7.6, hx, hy, 1, TAN, TAN); sobre(topo);
  if (era >= 4) line(`M${-2.6 + (hx + 2.6) * .5 - 1.4} ${-7.6 + (hy + 7.6) * .5 - .4}l2.8 1`, era >= 5 ? GOLD : BRONZE, 2);
  at(hx, hy, ang, () => {
    const top = tier ? -28 : -22;
    stick(0, 10, 0, top, tier ? 1.05 : .95, WOOD);
    at(0, top + 22, 0, () => {
      if (tier === 2) part('M.4-21.4L5.6-23C7.4-20.4 7.4-16.6 5.6-14L.4-15.6L.4-17C2.4-17.2 3.4-17.8 3.4-18.6C3.4-19.4 2.4-20 .4-20Z', BRONZE, () => line('M5.6-22C6.8-20 6.8-17 5.6-15', BRONZE_L, .7), .85);   // lâmina de machado épsilon
      if (tier) part('M-.8-21.6C-3.6-23.8-2.8-27.6 0-31.6C2.8-27.6 3.6-23.8 .8-21.6Z', BRONZE, () => line('M0-30L0-22', BRONZE_L, .7), .85);
      else part('M-.7-21.6C-2.6-23.6-2-26.4 0-29.4C2-26.4 2.6-23.6 .7-21.6Z', BRONZE, () => line('M0-28L0-22', BRONZE_L, .6), .8);
      line('M-1-21L1-21', color, 1.8);
      if (tier) part('M-.6-20.4L-4.6-17.6L-3-16.8L-4.2-15L-.6-17.4Z', color, null, .65);   // flâmula
    });
  });
  hand(hx, hy);
}, { wide: .4, boots: (o.era || 3) === 2 ? ['#a26d44', '#c98e5f'] : (o.era || 3) >= 4 ? ['#9c6f24', (o.era || 3) >= 5 ? '#e7b84a' : '#d9a344'] : undefined });

// ---------- 3. Arpoador dos pântanos: faixa de junco, arpão farpado nas duas mãos, rolo de corda ----------
const harpoon = color => {
  stick(-10, 0, 10, 0, .95, WOOD);
  part('M9.6-.7L12-1L12.4-3L14.4-.9L17.4 0L14.4.9L12.4 3L12 1L9.6.7Z', '#e8e0cc', () => line('M10 0L16 0', '#b7ac90', .5), .75);
  line('M7-1.1L7 1.1M8.4-1.1L8.4 1.1', color, 1);
};
// uma roupa por era (II a V): a III é a publicada; II, IV e V são CANDIDATAS
const harpooner = (o, color) => human(o, (v, g) => {
  const era = o.era || 3;
  const thr = Math.max(0, v), wind = Math.max(0, -v);
  const fx = 6 + thr * 5 - wind * 4, fy = -4.6 - thr * 2.6, bx = -5 + thr * 6 - wind * 3.4, by = -3.4 - thr * 1.6;
  // arpões de reserva nas costas: um feixe na Era IV, um leque dentro da aljava de junco na V
  if (era >= 4) at(-3.4, -6, -.42, () => {
    for (const x of era >= 5 ? [-2.4, 0, 2.4] : [-1, 1.4]) { stick(x * .5, 4, x, -13, .65, WOOD); part(`M${x - 1.1}-12.6L${x}-17L${x + 1.1}-12.6L${x + .2}-13.6Z`, era >= 5 ? BRONZE_L : '#e8e0cc', null, .6); }
    if (era >= 5) part('M-3-4.6L3-4.6L2.2 5.4L-2.2 5.4Z', '#c9a86a', () => { line('M-3-2.6L3-2.6', color, 1.6); line('M-2.4 3L2.4 3', color, 1.2); }, .85);
  });
  arm(3.4, -7.8, fx, fy, 1, TAN_D, TAN_D);
  torso();
  const alca = () => {
    if (era === 2) return;
    line('M-3.6-8.6L3.8-2.4', OUT, era >= 4 ? 3.4 : 2.4); line('M-3.6-8.6L3.8-2.4', era >= 4 ? '#5f7a3c' : '#c9a86a', era >= 4 ? 2.5 : 1.5);
    if (era >= 5) collar(GOLD, '#2f9f95');
  };
  if (era >= 3) alca();
  if (era === 2) kilt('#d3bd8e', '#a8915f'); else kilt(era >= 5 ? LINEN : '#8a9a52', era >= 5 ? LINEN_D : '#66753a');
  flap(color); belt(era >= 5 ? GOLD : '#c9a86a');
  // rolo de corda no quadril
  for (const [r, w, c] of [[2.3, 2, OUT], [2.3, 1.1, '#d8bd84'], [1.1, .7, '#d8bd84']]) { const k = dr.ctx; k.beginPath(); k.ellipse(-3.6, .8, r * .85, r, 0, 0, TAU); k.lineWidth = w; k.strokeStyle = c; k.stroke(); }
  const cabeca = () => at(.9, -13, v * -.06, () => { face(); wig();
    if (era === 2) { line('M-3.4-2.2C-1.4-3.8 1.6-3.8 3.6-2.4', color, 1.4); return; }
    if (era >= 4) part('M-3.2-1.8C-3.6-5-1-6 1.4-5.6C3.4-5.2 4.2-3.6 3.8-2.2C1.4-3.2-.4-2.6-1-1C-1.4.8-1.6 2.4-3 3.6C-4.6 3.2-5.4 1.6-4.4.4C-3.6 0-3.2-.8-3.2-1.8Z', LINEN, null, .85);
    part('M-3.4-2.4C-1.4-4.2 1.8-4.2 3.8-2.6L3.6-1.4C1.6-2.8-1.2-2.8-3.2-1.2Z', era >= 5 ? GOLD : '#b7c768', null, .7);
    for (const [x, a] of era >= 5 ? [[-3.2, -1], [-2.6, -.6], [-1.8, -.2], [-.8, .15]] : [[-3, -.7], [-2, -.25]]) at(x, -3, a, () => part('M-.7 0C-1.4-3 -.4-4.6 .2-5.4C.8-3.6 1.2-2 .6 0Z', era >= 5 && a > -.3 ? color : '#8fae4a', null, .6)); });
  cabeca();
  const ang = Math.atan2(fy - by, fx - bx) - (o.walk != null ? 0 : 0);
  line(`M-3.6 1.6C0 6 6 3 ${(fx + 2).toFixed(1)} ${(fy + .6).toFixed(1)}`, OUT, 1.4); line(`M-3.6 1.6C0 6 6 3 ${(fx + 2).toFixed(1)} ${(fy + .6).toFixed(1)}`, '#d8bd84', .7);
  arm(-2.6, -7.6, bx, by, 1, TAN, TAN); sobre(() => { alca(); cabeca(); });
  at(bx, by, ang, () => at((fx - bx) / 2 + thr * 2, 0, 0, () => harpoon(color)));
  hand(fx, fy); hand(bx, by);
}, { wide: .8, lean: .06, boots: (o.era || 3) === 2 ? ['#8a5836', '#a8714a'] : undefined });

// ---------- 4. Escudeiro de Sobek: escudo-torre de couro de crocodilo, capuz verde, maça curta ----------
const CROC = '#5f7a3c', CROC_L = '#87a356', CROC_D = '#3f5328';
const tower = (color, era = 3) => {
  const d = 'M-5.6 10L-5.8-4.6C-5.8-8.4-3-10.6 0-10.6C3-10.6 5.8-8.4 5.6-4.6L5.4 10C2 11.4-2.2 11.4-5.6 10Z';
  part(d, CROC, () => {
    for (let r = 0; r < 5; r++) for (let c = -2; c <= 2; c++) { const x = c * 3.2 + (r % 2 ? 1.6 : 0), y = -7.4 + r * 4.1; E(x, y, 1.5, 1.8, CROC_D); E(x - .25, y - .45, 1.05, 1.15, CROC_L); }
    fill('M1.4-12L8-12L8 13L1.4 13Z', 'rgba(20,30,10,.22)');
  }, 1.2);
  line(d, era >= 5 ? GOLD : BRONZE, era >= 4 ? 2 : 1.1);
  if (era >= 4) for (const [x, y] of [[-4, -6.6], [3.8, -6.6], [-3.8, 8.2], [3.6, 8.2]]) { dot(x, y, 1.1, OUT); dot(x, y, .75, BRONZE_L); }
  // crocodilo de Sobek em relevo dourado, de focinho para cima (Era V)
  if (era >= 5) { part('M0-9.4C1.2-8 1.4-6.2 1.2-4.6L3.4-3.2L1.4-2.6L1.4 2.6L3.4 4.2L1.2 4.4C1 6.6 .4 8.6-1.6 10C-.6 8-.8 6-1.2 4.4L-3.4 4.2L-1.4 2.6L-1.4-2.6L-3.4-3.2L-1.2-4.6C-1.4-6.2-1.2-8 0-9.4Z', '#e7b84a', () => line('M0-6L0 6', '#a87a22', .7), .8); }
  if (era < 5) part('M-5.7-1.8L5.6-1.8L5.6 1.8L-5.7 1.8Z', color, () => line('M-6-.3L6-.3', GOLD, .8), .7);
  E(0, -.3, 2, 2, BRONZE); E(-.5, -.8, .7, .7, BRONZE_L);
};
const shieldman = (o, color) => human(o, (v, g) => {
  const era = o.era || 3;
  // rabo de crocodilo caindo das costas, preso ao capuz (Era V)
  if (era >= 5) part('M-2-8.6C-6.6-7-8.4-2-9 3C-9.6 6.4-10.6 8.4-12.4 9.4C-9.4 10.4-6.6 9-5.6 6.4C-4.6 3-4.4-1-1.6-3Z', CROC, () => { for (const [x, y] of [[-5, -5], [-6.6, -2], [-7.2, 1.4], [-7.6, 4.8], [-8.8, 7.6]]) { E(x, y, 1.3, 1, CROC_D); E(x + .2, y - .3, .8, .6, CROC_L); } }, .9);
  const push = Math.max(0, v) * 2, sx = 6.6 + push, sy = -.6;
  arm(3.4, -7.8, sx - 1, sy, 1, TAN_D, TAN_D);
  torso(); kilt(era >= 5 ? LINEN : '#d9cfae', era >= 5 ? LINEN_D : '#b3a57e'); if (era >= 4) flap(color); belt(era >= 5 ? GOLD : color);
  // couraça de couro de crocodilo (IV), com placas de bronze (V)
  const couraca = () => { if (era >= 4) part('M-4-8.4C-1.8-10 2-9.8 4.4-8.4L4.2-2.2L-3.6-2Z', era >= 5 ? BRONZE : CROC, () => { for (let r = 0, y = -8; y < -2; y += 1.9, r++) for (let x = -4 + (r % 2); x < 5; x += 2) E(x, y, .8, .8, era >= 5 ? BRONZE_L : CROC_L); }, .9); };
  couraca();
  const topo = () => { collar(BRONZE, color); at(.9, -13, v * -.05, () => { face();
    part('M-3.4 2.8C-4.8-1.4-3.4-5.4.6-5.6C3.2-5.6 4.6-3.8 4.6-2L6-1.2L3.4-.8C2-2.6.2-2.4-.6-1C-1.2.6-.8 2.2-1.2 3.6Z', CROC, () => { for (const [x, y] of [[-1.8, -3.4], [.6, -4.2], [2.6, -3.4], [-2.6, -.8], [-2.4, 1.6]]) E(x, y, .8, .7, CROC_L); }, .9);
    // IV e V: o capuz vira a cabeça do crocodilo, com o focinho avançando sobre a testa
    if (era >= 4) { part('M0-5C2.6-6.6 5.4-5.8 9-3.8C9.6-3 9-2.2 8-2.4C6-3 4.4-2.8 3-2C1.8-3 .8-4 0-5Z', CROC, () => line('M2-4.6C4.4-5 6.4-4.4 8.6-3.2', CROC_L, .7), .85); for (const x of [4.6, 6, 7.4]) part(`M${x - .5}-2.7L${x}-1.3L${x + .5}-2.7Z`, '#f4efe0', null, .4); dot(2.2, -5.6, 1.2, OUT); dot(2.2, -5.6, .8, '#f2c53d'); }
    // Era V: coroa de Sobek (duas plumas e o disco do sol)
    if (era >= 5) at(0, 1.7, 0, () => {
      for (const sx of [-1, 1]) part(`M-.4-6.4L${-.4 + sx * 2.8}-7.2C${-.4 + sx * 3.4}-11 ${-.4 + sx * 3}-14 ${-.4 + sx * 1.6}-15.6C${-.4 + sx * .5}-15 -.4-14 -.4-13Z`, '#f1e6c8', () => { for (const y of [-12.8, -10.6]) line(`M-4 ${y}L3.4 ${y}`, color, 1.2); }, .7);
      line('M-6-6.2C-4.4-7.8-2.4-5.8-.4-6.8C1.6-5.8 3.6-7.8 5.2-6.2', OUT, 2); line('M-6-6.2C-4.4-7.8-2.4-5.8-.4-6.8C1.6-5.8 3.6-7.8 5.2-6.2', GOLD, 1.1);
      dot(-.4, -8.4, 2.4, OUT); dot(-.4, -8.4, 1.9, GOLD); dot(-1, -9, .6, BRONZE_L);
    });
  }); };
  topo();
  // maça na mão da frente (desce no golpe), por fora do escudo
  const hx = v > 0 ? -3 + 4 * v : v < 0 ? -6.4 : -6.6, hy = v > 0 ? -9 + 3 * v : v < 0 ? -9 : -2.4, ang = v > 0 ? .9 : v < 0 ? -.7 : -.35;
  at(sx, sy, .02, () => tower(color, era));
  if (v > 0) at(-.6, -7.4, 0, () => slash(.25, 17, -1.6, .1));
  arm(-2.6, -7.6, hx, hy, 1, TAN, TAN); sobre(topo);
  at(hx, hy, ang, () => { stick(0, 2.4, 0, -6.6, 1.15, WOOD);
    if (era >= 5) for (const d of ['M-2-10L-4.6-11.4L-2.2-8Z', 'M2-10L4.6-11.4L2.2-8Z', 'M-1-11L0-14.2L1-11Z']) part(d, BRONZE_L, null, .7);
    part('M-2.2-7.2C-2.8-10-1.2-11.4 0-11.4C1.2-11.4 2.8-10 2.2-7.2C1-6.2-1-6.2-2.2-7.2Z', era >= 5 ? GOLD : era >= 4 ? BRONZE : '#8f8a80', () => { E(-.7, -9.6, .8, 1, era >= 4 ? BRONZE_L : '#c9c4b8'); line('M-3-7.8L3-7.8', era >= 4 ? '#7a5a22' : BRONZE, 1.2); }, .85); });
  hand(hx, hy);
}, { wide: .9 });

// ---------- 5. Machadeiro de Seth: corpulento, cabelo ruivo (cor de Seth), machado de bronze nas duas mãos ----------
const axe = color => {
  stick(0, 4, 0, -15, 1.25, '#5d3b22');
  // machado de "épsilon": lâmina com dois recortes, presa ao cabo em três pontos
  part('M.4-16C4.6-17 8-14.4 8-11C8-7.6 5-5 .4-5.4L.4-7C2.8-6.6 4.4-7.6 4.2-9C3-9.6 1.6-9.6 .6-10.4L.6-11C1.6-11.8 3-11.8 4.2-12.4C4.4-13.8 2.8-14.8 .4-14.4Z', '#b9792f', () => line('M1-15.4C4.8-15.8 7-13.6 7.1-11C7.1-8.4 5-6.3 2-6.2', BRONZE_L, .9), .9);
  line('M-1-4.6L1-4.6M-1-3L1-3', color, 1.1); dot(0, -15.8, .9, GOLD);
};
const axeman = (o, color) => human(o, (v, g) => {
  const hit = Math.max(0, v), wind = Math.max(0, -v);
  const hx = -4.6 + hit * 8 - wind * 1.6, hy = -1.4 - wind * 7.2 + hit * .4, kx = 3 + hit * 5 - wind * 4.8, ky = -4 - wind * 7.6 + hit * .8;
  const ang = v > 0 ? 1.85 : v < 0 ? -.35 : 1.22;
  arm(3.4, -7.8, kx, ky, 1, TAN_D, TAN_D, 1.8);
  at(0, 0, 0, () => { dr.ctx.save(); dr.ctx.translate(0, -1); dr.ctx.scale(1.16, 1.04); dr.ctx.translate(0, 1); torso(); dr.ctx.restore(); });
  const alcas = () => { line('M-4-8.6L4-3M4.2-8.4L-3.8-2.8', OUT, 2.4); line('M-4-8.6L4-3M4.2-8.4L-3.8-2.8', '#7a2f22', 1.5); E(.1, -5.8, 1.5, 1.5, BRONZE); };
  alcas();
  kilt('#8c3b2a', '#632619'); flap(color); belt('#3a241a');
  const cabeca = () => at(.9, -13, v * -.06, () => { face('#a84a24'); part('M-3-.2C-4.6-4-2-6.4.8-6C3.2-5.8 4.4-3.8 4-2.2L2-2.2C.8-3-.6-2-1-.4C-1.4 1.6-2.4 3-4.4 3.6C-3.6 2-3.4 1-3 -.2Z', '#b9491f', () => line('M-2.6-3.6C-1-5 1.4-5 3-4', '#e07a34', .8), .85); line('M-3.2-2.4C-1-3.6 1.8-3.6 3.6-2.6', color, 1.2); });
  cabeca();
  arm(-2.6, -7.6, hx, hy, 1, TAN, TAN, 1.8); sobre(() => { alcas(); cabeca(); });
  if (v > 0) at(0, -6, 0, () => slash(.25, 19, -1.5, .5));
  at(hx, hy, ang, () => axe(color));
  hand(kx, ky); hand(hx, hy);
}, { wide: 1.2, boots: ['#4a2f1c', '#5d3b22'] });

// ---------- 6. Duas adagas: inclinada para a frente, faixa na cor do time esvoaçando ----------
const dagger = () => { stick(0, 1.8, 0, -.6, 1.1, '#6e4a2c'); stick(-1.4, -.8, 1.4, -.8, .8, GOLD); part('M-1-1.2C-1.6-4.6-.4-7.4 2.6-9.4C2.4-6.6 1.8-4.4 1-1.2Z', '#dfe3e6', () => line('M0-2C-.2-4.4 .4-6.4 1.8-8', '#fff', .5), .8); };
// uma roupa por era (II a V): a III é a publicada; II, IV e V são CANDIDATAS
const blades = (o, color) => human(o, (v, g) => {
  const era = o.era || 3;
  const faca = era === 2 ? () => { stick(0, 1.6, 0, -.6, 1.1, '#6e4a2c'); part('M-.9-.8C-1.4-3.4-.4-5 1.6-6.4C1.6-4.6 1.2-2.8 .9-.8Z', '#a9a296', () => line('M0-1.4C-.1-3 .2-4.4 1-5.4', '#d8d3c8', .5), .8); } : dagger;
  const hit = Math.max(0, v), wind = Math.max(0, -v);
  const fx = 8 - hit * 3 + wind * .6, fy = -8.6 + hit * 2 - wind, nx = -5 + hit * 12 - wind * 1.6, ny = -2.6 - hit * 4.4;
  // faixa da cintura esvoaçando atrás
  const sw = o.walk != null ? g.sw * 1.6 : .4;
  if (era >= 3) part(`M-3-2.6C-6-3 -8 ${-1.6 + sw} -11.4 ${-3 + sw}C-9.6 ${.4 + sw} -7 ${.6 + sw} -3.4-.4Z`, color, () => { if (era >= 5) line(`M-4-.8C-7 ${-.4 + sw} -9 ${-1.4 + sw} -11 ${-2.8 + sw}`, GOLD, 1); }, .8);
  if (era >= 4) part(`M-2.8-8.6C-6-9.4 -8.6 ${-8 + sw} -12.4 ${-9.4 + sw}C-10.6 ${-6 + sw} -7.6 ${-5.4 + sw} -3.4-6Z`, color, () => { if (era >= 5) line(`M-4-7C-7 ${-7 + sw} -9.4 ${-7.6 + sw} -11.6 ${-9 + sw}`, GOLD, 1); }, .8);
  arm(3.4, -7.8, fx, fy, 1, TAN_D, TAN_D);
  at(fx, fy, v > 0 ? 1.3 : .55, faca); hand(fx, fy);
  torso();
  const alca = () => { line('M3.8-8.6L-3.6-2.4', OUT, 2.2); line('M3.8-8.6L-3.6-2.4', '#c7772e', 1.4); };
  // corselete de couro na Era IV, de escamas de bronze na V
  const colete = () => { if (era >= 4) part('M-4-8.4C-1.8-10 2-9.8 4.4-8.4L4.2-2.2L-3.6-2Z', era >= 5 ? BRONZE : '#8a5e38', () => { if (era >= 5) for (let r = 0, y = -8; y < -2; y += 1.9, r++) for (let x = -4 + (r % 2); x < 5; x += 2) { E(x, y, .8, .8, BRONZE_L); } else line('M-3.6-5.2C-1-4.2 2-4.2 4.2-5.4', '#5d3b22', .9); line('M-4-8.2C-1-6.8 2-6.8 4.2-8.2', color, 1.3); }, .9); };
  colete();
  if (era === 3) alca();
  if (era === 2) kilt(); else part('M-3.8-2L4-2.2C4.8-.4 5 1.4 5 2.8L2 2L.8 4.4L-1 1.8L-4.6 3C-4.6 1.4-4.2-.4-3.8-2Z', '#e0a24a', () => line('M-2-1L-2.6 3M2.4-1L3 2', '#a86a22', .6), .95);
  belt(era >= 5 ? GOLD : color);
  const topo = () => { if (era >= 3) collar(era >= 5 ? '#2f9f95' : GOLD, era >= 5 ? GOLD : color); at(.9, -13, v * -.06, () => { face();
    if (era === 2) wig(); else part('M-3-.4C-4.4-4-1.8-5.8 1-5.4C3-5.2 3.8-3.6 3.6-2.2L1.6-2C.6-2.8-.4-1.8-.8-.4C-1.2 1.8-2.6 3.8-5.6 4.4C-4 2.6-3.4 1.2-3-.4Z', HAIR, null, .85);
    if (era >= 4) part('M-3.2-2C-3.2-4.8-.8-6 1.4-5.6C3.2-5.2 4-3.8 3.8-2.6C1.4-3.6-1-3.6-3.2-2Z', era >= 5 ? GOLD : BRONZE, () => line('M-2.2-4C-.6-5.2 1.4-5 2.8-4', BRONZE_L, .7), .85);
    if (era >= 5) at(-1.6, -4.8, -.55, () => part('M-.8.4C-2.8-2.6-2.4-6.6.2-8.6C2.2-6.8 2.2-3 .8.4Z', color, () => line('M0 0L.1-6.8', GOLD, .6), .75));
    line('M-3.2-2.6C-1-3.8 1.8-3.8 3.6-2.6', color, 1.3); }); };
  topo();
  if (v > 0) at(-.6, -7.4, 0, () => slash(.25, 14, -.9, .6));
  arm(-2.6, -7.6, nx, ny, 1, TAN, TAN); sobre(() => { colete(); if (era === 3) alca(); topo(); });
  at(nx, ny, v > 0 ? 1.55 : v < 0 ? -1.3 : -.9, faca); hand(nx, ny);
}, { wide: 1.3, lean: .16, boots: (o.era || 3) === 2 ? ['#8a5836', '#a8714a'] : undefined });

// ---------- Batedor: corredor a pé com lança leve e odre. Uma roupa por era: a III é a publicada; I, II, IV e V são CANDIDATAS ----------
const scout = (o, color) => {
  const era = o.era || 3, run = o.walk != null, v = o.blow || 0, hit = Math.max(0, v), wind = Math.max(0, -v);
  const g0 = G.time; G.time = run ? o.walk / 2.07 : 1.2; const g = stride({ id: 0, walking: run }); G.time = g0;
  if (run) { for (const p of [g.n, g.f]) { p[0] *= 1.45; p[1] *= 1.9; } g.y -= .5; }
  if (v) { g.f = [2.4 + hit * 2.4, 0]; g.n = [-2 - wind * 1.6, 0]; g.y += hit * .8; }
  E(0, .3, 6.5, 1.9, 'rgba(40,25,5,.3)');
  humanLeg(true, g, TAN_D, era === 1 ? '#8a5836' : '#6e4a2c'); humanLeg(false, g, TAN, era === 1 ? '#a8714a' : '#8a5e38');
  at(hit * 2.4, g.y, (run ? .24 : .03) + v * .14, () => {
    // capa: caída nas costas parado, voando atrás na corrida
    const fly = run ? 1 : hit, s = run ? g.sw * 1.2 : 0;
    const d = fly ? `M-1-9.6C-6-10.6 -10 ${-8 + s} -15 ${-8.4 + s}C-13.4 ${-5.6 + s} -10.6 ${-4.4 + s} -8.6 ${-3.6 + s}C-6.4 -3 -4 -3.6 -2.6-4.6Z`
      : 'M-.6-9.8C-4.4-10 -5.8-7 -6.2-3.6C-6.8 0 -7.2 2.6 -8 5C-5.6 5.6 -3.6 5 -2.6 3.6C-2.2 .4 -2 -4 -.6-9.8Z';
    if (era >= 3) part(d, color, () => { if (era >= 4) line(fly ? `M-14.6 ${-8.2 + s}C-12.8 ${-5.6 + s} -10.4 ${-4.4 + s} -8.6 ${-3.8 + s}` : 'M-7.6 4.2C-5.6 4.8 -3.8 4.4 -2.8 3', era >= 5 ? GOLD : LINEN, 1.3); line(fly ? `M-2-7.6C-6 -7.6 -9 ${-6 + s} -13 ${-7 + s}` : 'M-3.4-7C-4.6-3 -5.2 1 -6 4', 'rgba(20,10,30,.28)', 1.3); }, .9);
    if (era === 4) at(-6.8, -5.4, -.35, () => part('M-3.4 4.4L-3.4-1.6C-3.4-4.8-1.8-6 0-6C1.8-6 3.4-4.8 3.4-1.6L3.4 4.4Z', '#e8ddc2', () => { E(-1, -2, 1.5, 1.7, '#5a3a22'); E(1.4, 2, 1.4, 1.6, '#5a3a22'); line('M-3.4 4.4L-3.4-1.6C-3.4-4.8-1.8-6 0-6C1.8-6 3.4-4.8 3.4-1.6L3.4 4.4', color, 1.6); E(0, -.6, 1.1, 1.1, BRONZE); }, 1));   // escudo de couro nas costas
    // braço de trás: balança correndo, firma a lança no golpe
    const bx = run ? 3.6 + g.sw * 3.4 : v ? 6.6 + hit * 4 - wind * 4 : 4.2, by = run ? -1.6 : v ? -4.8 : .2;
    arm(3.4, -7.8, bx, by, 1, TAN_D, TAN_D);
    torso(); if (era === 1) kilt('#d3bd8e', '#a8915f'); else kilt(); belt(color);
    if (era === 2) part('M-3.9-8.6C-2.8-10-1-10-.2-9.6L4.4-3L4.2-1.4L1.8-1.6Z', color, () => line('M-2.4-9L3.4-2', 'rgba(255,246,222,.5)', .6), .8);
    if (era >= 4) flap(color);
    const alca = () => {
      line('M3.8-8.6L-3.4-2.4', OUT, 2.4); line('M3.8-8.6L-3.4-2.4', '#8a5e38', 1.5);
      if (era >= 5) collar(GOLD, '#2f9f95');
    };
    alca();
    // odre de água no quadril
    part('M-4.6-1.8C-6.8-.6 -7.2 2.8 -5.2 4C-3.2 4.6 -2 2.8 -2.4 1C-2.8-.4 -3.6-1 -3.6-2Z', '#9b6d42', () => E(-5.4, .8, .8, 1.4, '#c99a62'), .85);
    const cabeca = () => at(.9, -13, run ? -.2 : 0, () => { face(); wig();
      const t = run ? g.sw * .6 : 0;
      if (era >= 3) part('M-3.2-2.2C-3.2-5 -.8-6 1.4-5.6C3.2-5.2 4-3.8 3.8-2.6C1.4-3.6 -1-3.6 -3.2-2.2Z', LINEN, null, .85);
      if (era >= 5) at(-1.2, -5, -.35, () => part('M-.8.4C-3-3-2.6-7.4.2-9.6C2.4-7.6 2.4-3.4.8.4Z', LINEN, () => { line('M0 0L.1-7.6', LINEN_D, .6); E(.2, -8, 1.6, 1.3, color); }, .75));   // pluma de mensageiro
      part(`M-3-2.6C-5-3 -6.6 ${-1.6 + t} -7.6 ${.6 + t}C-6 ${.4 + t} -4.6 ${-.4 + t} -3-1Z`, color, null, .8);
      line('M-3.3-2.5C-1-3.9 1.8-3.9 3.7-2.6', OUT, 2.2); line('M-3.3-2.5C-1-3.9 1.8-3.9 3.7-2.6', color, 1.4);
      if (era >= 5) line('M-3-3.3C-1-4.6 1.6-4.6 3.4-3.4', GOLD, .8); });
    cabeca();
    // lança leve: apoiada no chão parado, deitada correndo, estocando no golpe
    const hx = run ? -1.4 - g.sw * 2 : v ? 1 + 5 * hit - 4 * wind : -6.6, hy = run ? -.8 : v ? -4.8 : -3, ang = run ? 1.32 : v ? 1.48 : -.04;
    arm(-2.4, -7.6, hx, hy, 1, TAN, TAN); sobre(() => { alca(); cabeca(); });
    at(hx, hy, ang, () => { stick(0, run || v ? 7 : 10, 0, -16, .8, WOOD);
      if (era === 1) part('M-.8-15.6L0-20.4L.8-15.6Z', '#a9794a', null, .7);   // ponta de madeira endurecida no fogo
      else part('M-.6-15.8C-2.2-17.6 -1.6-20 0-22.4C1.6-20 2.2-17.6 .6-15.8Z', BRONZE, () => line('M0-21.4L0-16.4', BRONZE_L, .5), .75);
      if (era >= 5) part('M.4-15.2L7.4-14L5.4-12.2L7-10.2L.4-10.8Z', color, () => line('M1-13L5-12.6', GOLD, .8), .7);   // flâmula
      line('M-.9-15.2L.9-15.2', color, 1.6); });
    hand(hx, hy);
  });
};

export const TROOPS_A = { eg_scout: scout, eg_sem: sem, eg_lancer: lancer, eg_harpoon: harpooner, eg_shield: shieldman, eg_axe: axeman, eg_blades: blades };
