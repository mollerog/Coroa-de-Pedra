// Tropas egípcias do pedido "três por construção" (28/12/2026). Aprovadas pelo Gabriel em 29/12/2026 (01h26 BRT).
import * as dr from './draw.js';
import { line, fill, at, dot, TAU } from './fauna-art.js';
import { part, stick, TORSO, arm, face, slash, OUT, GOLD } from './units-art.js';
import { human, hand, flap, kilt, belt, collar, sobre, torso, wig } from './egypt-troops-b.js';

const TAN = '#c98e5f', TAN_D = '#a26d44', LINEN = '#f2ead6', LINEN_D = '#cbbd9a', BRONZE = '#d9a344', BRONZE_L = '#f6d489', WOOD = '#7a5432', HAIR = '#1d130d';
const RED = '#b23a2b', RED_D = '#7d241b';
const E = (x, y, rx, ry, c) => { const g = dr.ctx; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = c; g.fill(); };

// ---------- peças das eras (III = o desenho aprovado; IV e V mudam a silhueta, não só a cor) ----------
const capa = (cor, borda, fim = 7, sway = 0) => part(`M-2.4-9C-6.4-8-8.6-2-${9.4 + sway} ${fim}C-7.4 ${fim + 1.8}-4.6 ${fim + 1.2}-3 ${fim - .4}L-1-3Z`, cor, () => { line(`M-4.4-6C-6.2-2-7 2-7.4 ${fim - .6}`, 'rgba(0,0,0,.22)', 1); line(`M-10 ${fim - 1.4}C-7.6 ${fim + .4}-5 ${fim}-3 ${fim - 1.8}`, borda, 1.1); }, .85);
const bracadeira = c => { line('M-4.6-6.2L-2-5.4', OUT, 2.6); line('M-4.6-6.2L-2-5.4', c, 1.6); };
const pluma = (x, y, a, h, c = '#fbf7ea') => at(x, y, a, () => part(`M0 0C-2.4-2.6-2.2-${h - 1.8} .8-${h}C2.6-${h - 2.2} 2.4-2.8 .8 0Z`, c, () => line(`M.6-.4C0-3 .2-${h - 3.2} .8-${h - 1}`, LINEN_D, .6), .75));
const colarLargo = (c, c2) => part('M-4.2-9.2C-2.4-4.4 2.8-3.8 5.2-8.8C4-10.4 2.4-10.8.4-10.8C-1.8-10.8-3.4-10.4-4.2-9.2Z', c, () => { line('M-3.4-8C-1.6-5.6 2.4-5.4 4.4-7.8', c2, 1); line('M-3-9.4C-1.2-7.6 2-7.4 3.8-9.2', c2, .7); }, .85);
const pele = () => part('M-4.4-8.8C-2-10.4 1.6-9.6 3-7.4C1.6-4.6 1-2.4 1.6 .6C-.2-.4-1.2 1-1.6 2.6C-2.8 .6-4 .2-5.4 .8C-4.4-2.4-5.2-6-4.4-8.8Z', '#e3b04e', () => { for (const [x, y] of [[-3, -7], [-.8, -6.2], [-2.6, -3.8], [0, -2.4], [-3.6, -1.2]]) dot(x, y, .7, '#4a2c14'); }, .85);

// ---------- Sacerdotisa de Sekhmet: vestido vermelho comprido, disco solar com a naja, sistro erguido (cura em área) ----------
const sistrum = () => {
  stick(0, 3.6, 0, -1.6, 1.1, GOLD);
  part('M-2.6-1.6C-3.6-6-2.4-9.4 0-9.4C2.4-9.4 3.6-6 2.6-1.6L1.6-1.6C2.4-5.4 1.6-8 0-8C-1.6-8-2.4-5.4-1.6-1.6Z', BRONZE, null, .7);
  line('M-2.6-6.2L2.6-6.2M-2.4-4L2.4-4', BRONZE_L, .7);
  for (const [x, y] of [[-3, -6.2], [3, -4]]) dot(x, y, .7, BRONZE_L);
};
const priestess = (o, color) => human(o, (v, g) => {
  const cast = v > 0 ? 1 : v < 0 ? .5 : 0, sway = o.walk != null ? g.sw * .7 : 0;
  const bx = 6.6 + cast, by = -5 - cast * 7, era = o.era || 3;
  if (era >= 5) capa(GOLD, color, 9.4, sway * .6);
  arm(3.4, -7.8, bx, by, 1, TAN_D, TAN_D, 1.25);
  at(bx, by, .15 + cast * .15, sistrum); hand(bx, by);
  if (cast > .7) for (const r of [3.4, 6, 8.6]) { const k = dr.ctx; k.beginPath(); k.arc(bx + 1, by - 6, r, -1.9, .3); k.strokeStyle = 'rgba(255,214,130,.9)'; k.lineWidth = 1; k.stroke(); }
  torso();
  part(`M-3.7-6.4L4.2-6.4C4.4-4 4-2.4 3.9-1.2C4.8 2 5.2 6 ${5.6 + sway * .4} 9.6C2.4 10.6-2 10.6-4.8 9.6C-4.6 5.6-4.4 2-3.7-1.2C-4-3-4-4.8-3.7-6.4Z`, RED, () => { fill('M1.4-7L7-7L7 11L1.4 11Z', 'rgba(60,8,4,.22)'); line('M-.8 0L-1.6 10M1.8 0L2.8 10', RED_D, .6); line('M-6 8.8L7 8.8', GOLD, 1.1); });
  belt(GOLD); flap(color);
  if (era >= 4) { line('M-4.4 4.2L5.2 4.2', GOLD, 1.3); line('M-4.4 5.8L5.4 5.8', color, 1); }
  const cabeca = () => at(.9, -13, v * -.04, () => {
    part('M-2-3.8C-5-2.8-4.6 1.4-4.4 4.8C-3.2 5.6-1.6 5.4-1 4.6L-.6-1Z', HAIR, null, .7);
    face();
    part('M-3.2-1C-4-4-1.6-5.4.8-5.2C3-5 4-3.4 3.6-2.2L1.6-2C.4-2.6-.6-1.8-1-.4C-1.2 1-1 2.4-1.6 3.8L-3 3.4Z', HAIR, null, .8);
    line('M-3-2.6C-1-3.6 1.6-3.6 3.6-2.4', color, 1.1);
    if (era >= 4) { pluma(-1.2, -7.2, -.3, era >= 5 ? 11 : 8.6); pluma(1.4, -7.4, .24, era >= 5 ? 11 : 8.6, era >= 5 ? BRONZE_L : '#fbf7ea'); }
    if (era >= 5) { line('M-4.6-9.4C-5.4-5-2-3.6.2-5.6C2.4-3.6 5.8-5 5-9.4', OUT, 2.4); line('M-4.6-9.4C-5.4-5-2-3.6.2-5.6C2.4-3.6 5.8-5 5-9.4', GOLD, 1.4); }
    dot(.2, -8, 2.9, OUT); dot(.2, -8, 2.3, '#e2553a'); E(-.5, -8.8, .9, .7, 'rgba(255,230,190,.75)');
    line('M2.6-6C4.4-6.4 3.6-8.4 4.8-9.2', OUT, 1.6); line('M2.6-6C4.4-6.4 3.6-8.4 4.8-9.2', GOLD, .9);
    dot(-.8, .7, .7, GOLD);
  });
  const gola = () => { if (era >= 4) colarLargo(era >= 5 ? GOLD : '#2f9f95', era >= 5 ? '#2f9f95' : LINEN); else collar(GOLD, color); };
  gola(); cabeca();
  const hx = -5.6 + cast * 1.4, hy = -2.4 - cast * 4.4;
  arm(-2.6, -7.6, hx, hy, 1, TAN, TAN, 1.25); sobre(() => { gola(); cabeca(); });
  if (era >= 4) bracadeira(era >= 5 ? GOLD : BRONZE);
  // ankh na mão da frente
  at(hx, hy, 0, () => { line('M0 0L0 5.6M-2 1.6L2 1.6', OUT, 2); line('M0 0L0 5.6M-2 1.6L2 1.6', GOLD, 1.1); const k = dr.ctx; k.beginPath(); k.ellipse(0, -2, 1.4, 1.9, 0, 0, TAU); k.lineWidth = 2; k.strokeStyle = OUT; k.stroke(); k.lineWidth = 1.1; k.strokeStyle = GOLD; k.stroke(); });
  hand(hx, hy);
}, { lean: -.02 });

// ---------- Sacerdote leitor: cabeça raspada, faixa branca atravessada no peito, papiro aberto; a maldição sai escura (enfraquece) ----------
const reader = (o, color) => human(o, (v, g) => {
  const cast = v > 0 ? 1 : v < 0 ? .5 : 0;
  const ax = 9.4, ay = -4.6 - cast * 1.4, era = o.era || 4;
  if (era >= 5) capa(LINEN, color, 8.6, o.walk != null ? g.sw * .8 : 0);
  arm(3.4, -7.8, ax, ay, 1, TAN_D, TAN_D);
  torso();
  part('M-3.8-2L4-2.2C4.6 1 5 4 5.4 7.6C2.6 8.6-2 8.6-4.8 7.6C-4.6 4-4.2 1-3.8-2Z', LINEN, () => { line('M-2.4-1L-3.2 9M0-1L.2 9M2.8-1L3.8 9', LINEN_D, .6); });
  const faixa = () => { line('M-3.6-8.8L4-2.4', OUT, 3.4); line('M-3.6-8.8L4-2.4', LINEN, 2.5); line('M-3.6-8.8L4-2.4', color, .7); };
  faixa(); belt(color); flap(color);
  if (era >= 5) { line('M-4.6 5.8L5.2 5.8', GOLD, 1.3); colarLargo(GOLD, '#2f9f95'); }
  const cabeca = () => at(.9, -13, .1 - cast * .14, () => { if (era >= 5) { pluma(-1.6, -4, -.34, 9.4); pluma(.8, -4.4, .12, 9.4); } face(); if (era >= 5) { line('M-3.4-2.2C-1.4-3.8 1.6-3.8 3.6-2.4', OUT, 2.4); line('M-3.4-2.2C-1.4-3.8 1.6-3.8 3.6-2.4', GOLD, 1.4); } else line('M-2.4-2.6C-1-4.4 1.4-4.4 2.8-3', 'rgba(120,70,40,.45)', .7); });
  cabeca();
  const hx = 1.4 - cast * 1.6, hy = -3 - cast * 7.4;   // lendo: as duas mãos no rolo; lançando: a mão da frente sobe
  // papiro aberto: folha clara com os dois cilindros deitados de pé nas pontas; lançando, desenrola pendurado da mão de trás
  const cil = (x, y0, y1) => { stick(x, y0, x, y1, 2.4, '#d8bd84'); dot(x, y0 - .9, .8, WOOD); dot(x, y1 + .9, .8, WOOD); };
  if (!cast) { part('M2.4-7L9.6-7.6C9-5.4 9-3 9.8-.6L2.6 0C3.2-2.4 3.2-4.8 2.4-7Z', '#fbf1cf', () => { for (const y of [-5.4, -3.8, -2.2]) line(`M4 ${y}L8.2 ${y - .4}`, '#8a3a2a', .5); }, .8); cil(2.4, -7, 0); cil(9.8, -7.6, -.6); }
  else { part(`M${ax - 1.8} ${ay}C${ax - .6} ${ay + 3} ${ax - 1.4} ${ay + 6} ${ax - 2.6} ${ay + 8.4}L${ax + 1.6} ${ay + 8}C${ax + 2.4} ${ay + 5} ${ax + 1.2} ${ay + 2} ${ax + 2} ${ay}Z`, '#fbf1cf', () => { for (const d of [2.4, 4, 5.6]) line(`M${ax - 1} ${ay + d}L${ax + 1} ${ay + d - .2}`, '#8a3a2a', .5); }, .8); stick(ax - 2.4, ay, ax + 2.6, ay - .3, 2.2, '#d8bd84'); }
  arm(-2.6, -7.6, hx, hy, 1, TAN, TAN); sobre(() => { faixa(); cabeca(); });
  hand(ax, ay); hand(hx, hy);
  if (cast > .7) for (const r of [3, 5.4]) { const k = dr.ctx; k.beginPath(); k.arc(hx + 3, hy - 4, r, -1.5, .5); k.strokeStyle = '#4a2a6a'; k.lineWidth = 1.3; k.stroke(); }
}, { lean: .02 });

// ---------- Porta-estandarte: haste alta com o leque de plumas na cor do time; machadinha curta na outra mão (aliados apanham menos) ----------
const standard = color => {
  stick(0, 10, 0, -22, 1.2, WOOD); line('M-1.4-12L1.4-12M-1.4-19L1.4-19', GOLD, 1.4);
  // leque: meia-lua de plumas, alternando a cor do time e o linho
  for (let i = 0; i < 7; i++) { const a0 = Math.PI + i * Math.PI / 7, a1 = a0 + Math.PI / 7; part(`M0-23L${(Math.cos(a0) * 8).toFixed(2)} ${(-23 + Math.sin(a0) * 8).toFixed(2)}Q${(Math.cos((a0 + a1) / 2) * 10).toFixed(2)} ${(-23 + Math.sin((a0 + a1) / 2) * 10).toFixed(2)} ${(Math.cos(a1) * 8).toFixed(2)} ${(-23 + Math.sin(a1) * 8).toFixed(2)}Z`, i % 2 ? LINEN : color, null, .7); }
  part('M-3-23.4C-2.4-21 2.4-21 3-23.4Z', BRONZE, null, .8); dot(0, -23.6, 1.2, BRONZE_L);
};
const bearer = (o, color) => human(o, (v, g) => {
  const hit = Math.max(0, v), wind = Math.max(0, -v);
  const sx = 7.4, sy = -4.4, era = o.era || 4;
  if (era >= 5) capa(color, GOLD, 8.4, o.walk != null ? g.sw * .8 : 0);
  const hx = v > 0 ? -2 + 8 * v : v < 0 ? -6.4 : -5.8, hy = v > 0 ? -9 + 5 * v : v < 0 ? -10 : -2.8, ang = v > 0 ? .5 + 1.2 * v : v < 0 ? -.7 : .5;
  arm(3.4, -7.8, sx - .6, sy, 1, TAN_D, TAN_D);
  torso();
  const couro = () => { line('M3.8-8.8L-3.6-2.4', OUT, 3); line('M3.8-8.8L-3.6-2.4', '#8a5c38', 2.1); };
  couro(); kilt(); flap(color); belt(GOLD);
  if (era >= 5) pele();
  const cabeca = () => at(.9, -13, v * -.06, () => { face(); wig(); line('M-3.4-2.2C-1.4-3.8 1.6-3.8 3.6-2.4', color, 1.4); part('M-1-4.6C-2-8-.4-10 1-10.4C.6-8.4 1.4-6.4.8-4.6Z', LINEN, null, .6); });
  collar(color, GOLD); cabeca();
  at(sx, sy, hit * .12 - wind * .06, () => standard(color)); hand(sx, sy);
  arm(-2.6, -7.6, hx, hy, 1, TAN, TAN); sobre(() => { couro(); cabeca(); });
  at(hx, hy, ang, () => { stick(0, 2.4, 0, -6, 1.1, WOOD); part('M-.4-6C2-7.6 4.2-6.6 4.4-4.2C3-4.8 1.4-4.4-.4-3.6Z', BRONZE, () => line('M1-6.4C2.8-6.4 3.8-5.6 4-4.6', BRONZE_L, .6), .8); });
  hand(hx, hy);
}, { wide: .4 });


// Corrida: passada larga, perna de trás chutada para o alto e o corpo subindo no meio do passo
const corrida = (g, p) => {
  const perna = q => { const c = Math.cos((q - .25) * TAU), s = Math.sin((q - .25) * TAU); return [c * 7.6, -(Math.max(0, -c) * 4.4 + Math.max(0, -s) * 2.6)]; };
  g.n = perna(p); g.f = perna(p + .5); g.sw = Math.cos((p - .25) * TAU); g.y -= Math.abs(Math.sin((p - .25) * TAU)) * 1.4;
};

// ---------- Corredor de biga: a pé atrás das bigas. Tronco nu, faixa com pena de avestruz, escudinho de couro nas costas e machadinha curva ----------
const couro = () => { part('M-7.6-9.4C-10.6-7.4-10.6-1.6-7.6 .4C-4.6-1.6-4.6-7.4-7.6-9.4Z', '#b98a55', () => { E(-8.6, -6.4, 1, 1.6, '#8a5c38'); E(-6.6, -2.8, .9, 1.3, '#8a5c38'); }, .85); dot(-7.6, -4.5, 1, BRONZE_L); };
const hatchet = color => {
  stick(0, 3.4, 0, -7.6, 1.15, WOOD);
  part('M-.6-8.2C2.6-10.6 6.4-9.2 6.6-5.6C5-6.8 3.4-6.6 2.6-5.2C2.2-6.4 1-6.6 .4-6.2Z', BRONZE, () => line('M.6-8.4C3-9.8 5.4-8.8 6.2-6.6', BRONZE_L, .6), .85);
  line('M-.9 1.4L.9 1.4', color, 1.3);
};
const runner = (o, color) => human(o, (v, g) => {
  const hit = Math.max(0, v), wind = Math.max(0, -v), run = o.walk != null ? g.sw : 0, era = o.era || 3;
  if (era >= 5) capa(color, GOLD, 4.6, run * 1.4 + (o.walk != null ? 2.4 : 0));
  couro();
  if (era >= 4) { const k = dr.ctx; k.beginPath(); k.ellipse(-7.6, -4.5, 3, 4.9, 0, 0, TAU); k.lineWidth = 1.2; k.strokeStyle = era >= 5 ? GOLD : BRONZE; k.stroke(); }
  const bx = 6.4 - run * 4.4 - wind * 2, by = -4.6 - wind - Math.abs(run) * 1.8;
  arm(3.4, -7.8, bx, by, 1, TAN_D, TAN_D, 1.3); hand(bx, by);
  torso(); line('M-3.6-8.6L3.8-2.6', '#6e4a2c', 1.6); kilt(); flap(color); belt(era >= 5 ? GOLD : '#8a5c38');
  if (era >= 4) { part('M-3.8-6.6L4.6-6.6L4.2-3.8L-3.6-3.8Z', era >= 5 ? BRONZE : '#8a5c38', () => { line('M-1.4-6.6L-1.4-3.8M1.6-6.6L1.6-3.8', 'rgba(40,20,5,.45)', .7); }, .85); dot(.4, -5.2, 1.2, era >= 5 ? GOLD : BRONZE_L); }
  const cabeca = () => at(.9, -13, v * -.05, () => {
    at(-1.6, -4.2, -.55 - run * .12, () => part('M0 0C-2.4-2.6-2.2-7 .8-8.8C2.6-6.6 2.4-2.8 .8 0Z', '#fbf7ea', () => line('M.6-.4C0-3 .2-5.6 .8-7.8', LINEN_D, .6), .75));
    if (era >= 4) pluma(.6, -4.4, -.05 - run * .12, 8, color);
    face(); wig(); line('M-3.6-2.2C-1.4-3.9 1.6-3.9 3.8-2.4', OUT, 2.4); line('M-3.6-2.2C-1.4-3.9 1.6-3.9 3.8-2.4', color, 1.4);
    part('M-3.4-2C-5.6-1.6-7.4-.4-8.2 1.6L-5.8 1C-4.8-.2-3.8-.8-3-1Z', color, null, .7);
    if (era >= 5) { dot(1, -3.4, 1.7, OUT); dot(1, -3.4, 1.2, GOLD); }
  });
  cabeca();
  const hx = v > 0 ? -4 + 11 * v : v < 0 ? -5 : -5.6 + run * 5, hy = v > 0 ? -5 : v < 0 ? -10.6 : -3 - Math.abs(run) * 1.6;
  const ang = v > 0 ? 1.5 : v < 0 ? -.55 : -2.25 + run * .2;
  arm(-2.6, -7.6, hx, hy, 1, TAN, TAN, 1.3); sobre(() => { line('M-3.6-8.6L3.8-2.6', '#6e4a2c', 1.6); cabeca(); });
  if (era >= 4) bracadeira(era >= 5 ? GOLD : BRONZE);
  if (hit) at(-.6, -8, 0, () => slash(.25, 18, -1.2, .4));
  at(hx, hy, ang, () => { if (era >= 5) dr.ctx.scale(1.02, 1.02); hatchet(color); if (era >= 5) part('M.6-8.2C-2.6-10.6-6.4-9.2-6.6-5.6C-5-6.8-3.4-6.6-2.6-5.2C-2.2-6.4-1-6.6-.4-6.2Z', GOLD, null, .85); }); hand(hx, hy);
}, { lean: o.walk != null ? .34 : .14, wide: o.walk != null ? 0 : .8, passada: corrida });

// ---------- Escaladores: escada ao ombro, rolo de corda no peito, adaga. Golpeando, a escada vai de pé no muro ----------
const ladder = (x0, y0, x1, y1, era = 3) => {
  const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0);
  at(x0, y0, a, () => {
    for (let x = 2.4; x < L - 1; x += 3.6) stick(x, -2.4, x, 2.4, .8, '#9a7048');
    for (const y of [-2.6, 2.6]) stick(0, y, L, y, 1.1, WOOD);
    if (era >= 4) for (const y of [-2.6, 2.6]) { const g = `M${L - .4} ${y}C${L + 3} ${y} ${L + 3.6} ${y + 3.2} ${L + 1} ${y + 3.6}`; line(g, OUT, 2.4); line(g, era >= 5 ? BRONZE_L : '#b9bcc0', 1.3); }
    if (era >= 5) for (const x of [L * .14, L * .86]) for (const y of [-2.6, 2.6]) stick(x - 1, y, x + 1, y, 1.5, BRONZE);
  });
};
const climber = (o, color) => human(o, (v, g) => {
  const up = v > 0 ? 1 : v < 0 ? .5 : 0;
  const bx = up ? 8.6 : 6.6, by = up ? -10 - up : -5, era = o.era || 3;
  if (era >= 5) capa(color, GOLD, 5.4, o.walk != null ? g.sw * .9 : 0);
  arm(3.4, -7.8, up ? 9.4 : bx, up ? -4 : by, 1, TAN_D, TAN_D);
  torso();
  if (era >= 4) part(TORSO, era >= 5 ? BRONZE : '#8a5c38', () => { if (era >= 5) for (const y of [-7.6, -5.4, -3.2]) for (let x = -3; x < 5; x += 2) line(`M${x} ${y}q1 1.4 2 0`, '#8a5c1e', .7); else for (const x of [-1.6, 1.2]) line(`M${x}-9L${x + .4}-2`, '#4a2f1c', .8); E(2.6, -5, 1.8, 3.6, 'rgba(30,12,4,.25)'); });
  kilt('#d8c9a2', '#a8946c'); flap(color); belt(era >= 5 ? GOLD : '#6e4a2c');
  for (const r of [3.2, 2.3, 1.4]) { const k = dr.ctx; k.beginPath(); k.ellipse(1.4, -6, r * .85, r, .5, 0, TAU); k.lineWidth = 1.5; k.strokeStyle = OUT; k.stroke(); k.lineWidth = .8; k.strokeStyle = '#d9b877'; k.stroke(); }
  line('M-1-1.6L-3.6 2.6', OUT, 2.4); line('M-1-1.6L-3.6 2.6', BRONZE_L, 1.1);
  const cabeca = () => at(.9, -13, -up * .18, () => { face(); wig();
    if (era >= 5) part('M.4-5.4C-.6-9.2-4.4-9.6-6.4-7C-4.6-7.4-3.6-6.6-3.2-5.2Z', color, null, .8);
    part(era >= 4 ? 'M-3.8 1.6C-5-3-2.6-6.6 1-6.4C3.4-6.2 4.6-4.4 4.4-2.4C2-3.6-.6-3.6-1.4-2.6C-1.8-1-1.6.6-2 2Z' : 'M-3.4-2.4C-3-5.8 2.6-6.4 4-2.6C1.6-3.8-1.2-3.8-3.4-2.4Z', era >= 5 ? BRONZE : '#a9773f', null, .8); line('M-3.4-2.4C-1.4-3.8 1.8-3.8 3.8-2.6', color, 1.2); });
  cabeca();
  if (up) { if (v > 0) ladder(2, 6, 17, -26, era); else ladder(7.6, 6, 11.2, -26, era); }
  const hx = 6, hy = -7.8;   // ao alcance do braço (mais longe, a mão sai solta dele) e abaixo do queixo
  if (up) { arm(-2.6, -7.6, hx, hy, 1, TAN, TAN); sobre(() => { cabeca(); }); hand(9.4, -4); hand(hx, hy); return; }
  // andando e parado: a escada vai no ombro da FRENTE, por cima do tronco, descendo para a frente sem tapar o rosto
  const sobe = o.walk != null ? g.sw * .5 : 0;
  hand(bx, by);
  ladder(-15, -14 + sobe, 14, -2.4 - sobe, era);
  arm(-2.6, -7.6, 3.6, -5.2, 1, TAN, TAN); hand(3.6, -5.2);
}, { wide: .4 });

export const TROOPS_E = { eg_priestess: priestess, eg_reader: reader, eg_bearer: bearer, eg_runner: runner, eg_climber: climber };
