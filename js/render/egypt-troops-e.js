// Tropas egípcias do pedido "três por construção" (28/12/2026). CANDIDATAS: aguardam aprovação; nada no jogo usa.
import * as dr from './draw.js';
import { line, fill, at, dot, TAU } from './fauna-art.js';
import { part, stick, TORSO, arm, face, OUT, GOLD } from './units-art.js';
import { human, hand, flap, kilt, belt, collar, sobre, torso, wig } from './egypt-troops-b.js';

const TAN = '#c98e5f', TAN_D = '#a26d44', LINEN = '#f2ead6', LINEN_D = '#cbbd9a', BRONZE = '#d9a344', BRONZE_L = '#f6d489', WOOD = '#7a5432', HAIR = '#1d130d';
const RED = '#b23a2b', RED_D = '#7d241b';
const E = (x, y, rx, ry, c) => { const g = dr.ctx; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = c; g.fill(); };

// ---------- Sacerdotisa de Sekhmet: vestido vermelho comprido, disco solar com a naja, sistro erguido (cura em área) ----------
const sistrum = () => {
  stick(0, 3.6, 0, -1.6, 1.1, GOLD);
  part('M-2.6-1.6C-3.6-6-2.4-9.4 0-9.4C2.4-9.4 3.6-6 2.6-1.6L1.6-1.6C2.4-5.4 1.6-8 0-8C-1.6-8-2.4-5.4-1.6-1.6Z', BRONZE, null, .7);
  line('M-2.6-6.2L2.6-6.2M-2.4-4L2.4-4', BRONZE_L, .7);
  for (const [x, y] of [[-3, -6.2], [3, -4]]) dot(x, y, .7, BRONZE_L);
};
const priestess = (o, color) => human(o, (v, g) => {
  const cast = v > 0 ? 1 : v < 0 ? .5 : 0, sway = o.walk != null ? g.sw * .7 : 0;
  const bx = 6.6 + cast, by = -5 - cast * 7;
  arm(3.4, -7.8, bx, by, 1, TAN_D, TAN_D, 1.25);
  at(bx, by, .15 + cast * .15, sistrum); hand(bx, by);
  if (cast > .7) for (const r of [3.4, 6, 8.6]) { const k = dr.ctx; k.beginPath(); k.arc(bx + 1, by - 6, r, -1.9, .3); k.strokeStyle = 'rgba(255,214,130,.9)'; k.lineWidth = 1; k.stroke(); }
  torso();
  part(`M-3.7-6.4L4.2-6.4C4.4-4 4-2.4 3.9-1.2C4.8 2 5.2 6 ${5.6 + sway * .4} 9.6C2.4 10.6-2 10.6-4.8 9.6C-4.6 5.6-4.4 2-3.7-1.2C-4-3-4-4.8-3.7-6.4Z`, RED, () => { fill('M1.4-7L7-7L7 11L1.4 11Z', 'rgba(60,8,4,.22)'); line('M-.8 0L-1.6 10M1.8 0L2.8 10', RED_D, .6); line('M-6 8.8L7 8.8', GOLD, 1.1); });
  belt(GOLD); flap(color);
  const cabeca = () => at(.9, -13, v * -.04, () => {
    part('M-2-3.8C-5-2.8-4.6 1.4-4.4 4.8C-3.2 5.6-1.6 5.4-1 4.6L-.6-1Z', HAIR, null, .7);
    face();
    part('M-3.2-1C-4-4-1.6-5.4.8-5.2C3-5 4-3.4 3.6-2.2L1.6-2C.4-2.6-.6-1.8-1-.4C-1.2 1-1 2.4-1.6 3.8L-3 3.4Z', HAIR, null, .8);
    line('M-3-2.6C-1-3.6 1.6-3.6 3.6-2.4', color, 1.1);
    dot(.2, -8, 2.9, OUT); dot(.2, -8, 2.3, '#e2553a'); E(-.5, -8.8, .9, .7, 'rgba(255,230,190,.75)');
    line('M2.6-6C4.4-6.4 3.6-8.4 4.8-9.2', OUT, 1.6); line('M2.6-6C4.4-6.4 3.6-8.4 4.8-9.2', GOLD, .9);
    dot(-.8, .7, .7, GOLD);
  });
  collar(GOLD, color); cabeca();
  const hx = -5.6 + cast * 1.4, hy = -2.4 - cast * 4.4;
  arm(-2.6, -7.6, hx, hy, 1, TAN, TAN, 1.25); sobre(() => { collar(GOLD, color); cabeca(); });
  // ankh na mão da frente
  at(hx, hy, 0, () => { line('M0 0L0 5.6M-2 1.6L2 1.6', OUT, 2); line('M0 0L0 5.6M-2 1.6L2 1.6', GOLD, 1.1); const k = dr.ctx; k.beginPath(); k.ellipse(0, -2, 1.4, 1.9, 0, 0, TAU); k.lineWidth = 2; k.strokeStyle = OUT; k.stroke(); k.lineWidth = 1.1; k.strokeStyle = GOLD; k.stroke(); });
  hand(hx, hy);
}, { lean: -.02 });

// ---------- Sacerdote leitor: cabeça raspada, faixa branca atravessada no peito, papiro aberto; a maldição sai escura (enfraquece) ----------
const reader = (o, color) => human(o, (v, g) => {
  const cast = v > 0 ? 1 : v < 0 ? .5 : 0;
  const ax = 9.4, ay = -4.6 - cast * 1.4;
  arm(3.4, -7.8, ax, ay, 1, TAN_D, TAN_D);
  torso();
  part('M-3.8-2L4-2.2C4.6 1 5 4 5.4 7.6C2.6 8.6-2 8.6-4.8 7.6C-4.6 4-4.2 1-3.8-2Z', LINEN, () => { line('M-2.4-1L-3.2 9M0-1L.2 9M2.8-1L3.8 9', LINEN_D, .6); });
  const faixa = () => { line('M-3.6-8.8L4-2.4', OUT, 3.4); line('M-3.6-8.8L4-2.4', LINEN, 2.5); line('M-3.6-8.8L4-2.4', color, .7); };
  faixa(); belt(color); flap(color);
  const cabeca = () => at(.9, -13, .1 - cast * .14, () => { face(); line('M-2.4-2.6C-1-4.4 1.4-4.4 2.8-3', 'rgba(120,70,40,.45)', .7); });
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
  const sx = 7.4, sy = -4.4;
  const hx = v > 0 ? -2 + 8 * v : v < 0 ? -6.4 : -5.8, hy = v > 0 ? -9 + 5 * v : v < 0 ? -10 : -2.8, ang = v > 0 ? .5 + 1.2 * v : v < 0 ? -.7 : .5;
  arm(3.4, -7.8, sx - .6, sy, 1, TAN_D, TAN_D);
  torso();
  const couro = () => { line('M3.8-8.8L-3.6-2.4', OUT, 3); line('M3.8-8.8L-3.6-2.4', '#8a5c38', 2.1); };
  couro(); kilt(); flap(color); belt(GOLD);
  const cabeca = () => at(.9, -13, v * -.06, () => { face(); wig(); line('M-3.4-2.2C-1.4-3.8 1.6-3.8 3.6-2.4', color, 1.4); part('M-1-4.6C-2-8-.4-10 1-10.4C.6-8.4 1.4-6.4.8-4.6Z', LINEN, null, .6); });
  collar(color, GOLD); cabeca();
  at(sx, sy, hit * .12 - wind * .06, () => standard(color)); hand(sx, sy);
  arm(-2.6, -7.6, hx, hy, 1, TAN, TAN); sobre(() => { couro(); cabeca(); });
  at(hx, hy, ang, () => { stick(0, 2.4, 0, -6, 1.1, WOOD); part('M-.4-6C2-7.6 4.2-6.6 4.4-4.2C3-4.8 1.4-4.4-.4-3.6Z', BRONZE, () => line('M1-6.4C2.8-6.4 3.8-5.6 4-4.6', BRONZE_L, .6), .8); });
  hand(hx, hy);
}, { wide: .4 });

export const TROOPS_E = { eg_priestess: priestess, eg_reader: reader, eg_bearer: bearer };
