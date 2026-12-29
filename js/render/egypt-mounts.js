// Cercado egípcio: Camelo de guerra, Carro de bois (boi do Nilo, sem doma) e Elefante de guerra ptolemaico.
// Aprovados pelo Gabriel em 28/12/2026 (com o Carro de burro). Mesma assinatura das montarias de units-art.js: (f, cor, era),
// pé em (0,0), virado para a direita. f.tier do elefante: 0 guerra · 1 encouraçado · 2 real.
import * as dr from './draw.js';
import { fill, line, clipped, at, dot, TAU, drawCamel, drawElephant, drawNileOx, drawNileDonkey, SIZE } from './fauna-art.js';
import { part, stick, TORSO, arm, grip, sobreOmbro, face, blow, near, tint, OUT, GOLD } from './units-art.js';
import { wheel } from './egypt-troops-b.js';
import { G } from '../state.js';

const TAN = '#c98e5f', TAN_D = '#a26d44', LINEN = '#f2ead6', LINEN_D = '#cbbd9a', BRONZE = '#d9a344', BRONZE_L = '#f6d489', BRONZE_D = '#9c6f24', WOOD = '#8a5a30', WOOD_L = '#c89c62', WOOD_D = '#5d3b22', HIDE = '#9b6d42', PALM = '#2f8a7a';
const E = (x, y, rx, ry, c) => { const g = dr.ctx; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = c; g.fill(); };
const cord = (d, c, w = 1.1) => { line(d, OUT, w + .8); line(d, c, w); };

// pano de cabeça listrado (nemes curto) e gorro de couro
const cloth = color => { part('M-3.2-.4C-4.4-4-1.8-5.8.8-5.6C3.2-5.4 4.4-3.8 4-2L1.8-2.2C.4-2.4-.4-1.4-.6 0L-.2 4.6L-4 4.2C-4.2 2.4-3.8 1-3.2-.4Z', LINEN, () => {
  for (const y of [-4, -1.6, .8, 3]) line(`M-5 ${y + .6}L4.6 ${y - .4}`, color, .8); }, .9); line('M-2.8-2.6C-.8-3.8 2-3.8 3.9-2.4', GOLD, .9); };
const cap = color => { part('M-3.4 2.4C-4.6-2-3-5.6.8-5.6C3.6-5.4 4.4-3.4 4-1.8L2-2.2C.6-2.6-.6-1.6-.8 0C-1 1.4-1.4 2.4-3.4 2.4Z', HIDE, null, .9); line('M-3.4-2.2C-1.2-3.4 1.8-3.4 3.9-2.2', color, 1.5); };
// escudo egípcio: base reta, topo redondo
const shieldEg = color => part('M-4.4 6L-4.4-3C-4.4-7.4 4.4-7.4 4.4-3L4.4 6Z', color, () => { line('M-3-2.6C-3-5.8 3-5.8 3-2.6', '#f2ead6', .9); dot(0, 0, 1.6, OUT); dot(0, 0, 1.15, GOLD); line('M-4.4 4L4.4 4', GOLD, 1); }, 1);

// homem sentado ou em pé, do quadril (0,0) para cima
function crew(color, { head = cloth, scale = 1, back = TAN_D, scales = false } = {}, arms) {
  part(TORSO, TAN, () => E(2.4, -5.4, 2, 3.4, 'rgba(120,70,40,.28)'));
  const couro = () => { if (scales) part('M-4.4-8.8C-2.4-10.2 2.8-10.2 4.6-8.6L4.4-1.8L-4.2-1.6Z', BRONZE, () => { for (let y = -8.4; y < -1.6; y += 1.7) for (let x = -4; x < 4.6; x += 1.8) line(`M${x - .9} ${y}C${x - .9} ${y + 1.4} ${x + .9} ${y + 1.4} ${x + .9} ${y}`, BRONZE_D, .45); }, .95);
    cord('M-3.6-8.8L3.8-2.4', color, 1.6); };
  couro();
  part('M-3.8-2L4-2.2C4.8 0 5.2 1.4 5.4 2.8C2.4 4-2 4-4.8 3C-4.7 1.4-4.4 0-3.8-2Z', LINEN, () => line('M-2-1L-2.8 3.8M2-1L2.8 3.8', LINEN_D, .6), .95);
  cord('M-3.8-1.9L4.1-2', HIDE, 1.3);
  const cabeca = () => at(.9, -13, 0, () => { face(); head(color); });
  cabeca();
  arms(() => sobreOmbro(-2.6, -7.6, () => { couro(); cabeca(); }), back);
}
// perna de quem monta: coxa para a frente, canela descendo
const riderLeg = (hx, hy) => { const d = `M${hx} ${hy}L${hx + 4.6} ${hy + 3.4}L${hx + 3.4} ${hy + 10}`; line(d, OUT, 3.8); line(d, TAN, 2.7); line(`M${hx} ${hy}L${hx + 2.8} ${hy + 2.1}`, LINEN, 3); cord(`M${hx + 3.3} ${hy + 10}L${hx + 5.6} ${hy + 10.2}`, '#6e4a2c', 1.3); };
const spearBlade = (len, color, pen) => { stick(0, 9, 0, -len, 1.25, WOOD_L); part(`M0 ${-len - 8}C2.4 ${-len - 4.6} 2 ${-len - 2} 0 ${-len}C-2 ${-len - 2}-2.4 ${-len - 4.6} 0 ${-len - 8}Z`, BRONZE, () => line(`M0 ${-len - 7}L0 ${-len - .6}`, BRONZE_L, .6));
  if (pen) part(`M.6 ${-len + 2}L7.4 ${-len + 3.4}L5.4 ${-len + 5.2}L7.4 ${-len + 7}L.6 ${-len + 7.6}Z`, color, null, .7); };

// ================================================================ CAMELO DE GUERRA
const CLOTH = 'M-9.4-20.8C-6-22.6-2.8-23-1-22C1-21.6 5.4-22.6 8.8-20.8C9.8-17 9.6-13 8.8-9.4C4-7.8-4.6-7.8-9.6-9.6C-10.4-13.4-10.4-17.4-9.4-20.8Z';
export function drawEgyptCamel(f, color, era) {
  const b = blow(f), gold = era >= 5;
  dr.ctx.scale(SIZE.camel, SIZE.camel);
  let frente = null;
  drawCamel(f, f.hitFlash ? '#fff' : null, {
    body() {
      // xairel: pano do time com barrado de linho, faixas egípcias e borlas
      part(CLOTH, color, () => { E(-5, -18, 3.4, 5, tint(color, 1.25)); E(8, -14, 1.8, 7, tint(color, .7));
        fill('M-11-13.6L10-13.6L10-7L-11-7Z', LINEN); for (let x = -10; x < 10; x += 2.6) fill(`M${x}-13L${x + 1.3}-13L${x + 1.3}-9L${x}-9Z`, x % 5.2 ? PALM : color);
        line('M-11-13.6L10-13.6', gold ? GOLD : BRONZE, 1.1); }, .8);
      for (const x of [-8, -3, 2, 7]) { line(`M${x} -8.6L${x - .2} -6`, OUT, 1.6); line(`M${x} -8.6L${x - .2} -6`, gold ? GOLD : LINEN, .9); dot(x - .2, -5.6, 1, color); }
      part('M-3.6-23.8C-3.4-25.2-2.4-25.2-1.6-24.4C-.4-23.6 1-23.6 2-24.4C2.8-25 3.6-24.8 3.8-23.4C2.6-20.8-2.4-20.8-3.6-23.8Z', HIDE);
      riderLeg(.2, -23.2);
      const low = b.v !== 0;
      at(.1, -23.8, (f.walking ? .1 : 0) + b.v * .14, () => {
        arm(3.4, -7.8, 6.6, -3.4, 1, TAN_D, TAN_D); at(6.6, -4.4, 0, () => { dr.ctx.scale(.85, .85); shieldEg(color); });
        crew(color, { scales: era >= 4, head: era >= 5 ? cloth : era === 4 ? cap : cloth }, sobre => {
          const hx = low ? .6 + Math.max(0, b.v) * 5 + Math.min(0, b.v) * 3 : -4.8, hy = low ? -5 : -3.6;
          arm(-2.6, -7.6, hx, hy, 1, TAN, TAN); sobre();
          const lanca = () => { at(hx, hy, low ? 1.75 : -.06, () => spearBlade(22, color, false)); grip(hx, hy, TAN); };
          if (low) frente = () => at(.1, -23.8, (f.walking ? .1 : 0) + b.v * .14, lanca); else lanca();
        });
      });
    },
    front() { if (frente) frente(); },
    head() {
      cord('M3.8-2.6L3 3M-1.6 1.6L3.2 1.4', color, 1);
      // penacho de duas plumas (chefe de tropa egípcia) e borla
      if (era >= 4) for (const [x, r] of [[-1.4, -.35], [.6, .1]]) at(x, -3.4, r, () => part('M-.9 0C-2.4-3-1.8-6.4 0-7.4C1.8-6.4 2.4-3 .9 0Z', r < 0 ? LINEN : color, () => line('M0-.6L0-6.6', GOLD, .5), .7));
      dot(3.2, 3.2, .9, OUT); dot(3.2, 3.2, .6, GOLD); cord('M3.2 3.6L2.8 6.8', color, 1.1); dot(2.8, 7.4, 1.2, color);
    },
  });
}

// ================================================================ CARRO DE BOIS
// Eras IV e V (o carro existe desde a III): penacho no animal.
const plume = (x, y, color, gold) => at(x, y, 0, () => { for (const r of [-.45, .35]) at(0, 0, r, () => part('M-.9 0C-2.4-3-1.8-6.4 0-7.4C1.8-6.4 2.4-3 .9 0Z', r < 0 ? LINEN : color, () => line('M0-.6L0-6.6', GOLD, .5), .7));
  dot(0, 0, 1.5, OUT); dot(0, 0, 1.05, gold ? GOLD : BRONZE); });
// O carro moderniza: III = o publicado (2 rodas de madeira); IV = aro de bronze, taipais altos e toldo de linho;
// V = carroça de 4 rodas, mais comprida, toldo duplo do time com franja de ouro.
const rimmed = (turn, dark) => { wheel(turn, dark); const k = dr.ctx; k.beginPath(); k.arc(0, 0, 7, 0, TAU); k.lineWidth = 1.2; k.strokeStyle = dark ? BRONZE_D : BRONZE; k.stroke(); };
const axle = (x, y, turn, dark, k = 1) => at(x, y, 0, () => { dr.ctx.scale(k, k); rimmed(turn, dark); });
const canopy = (x0, x1, foot, top, color, gold) => {
  for (const x of [x0 + 1.4, x1 - 1.4]) cord(`M${x} ${foot}L${x} ${top + 2}`, WOOD, 1.3);
  const d = `M${x0 - 1.6} ${top + 3}C${x0 + 2} ${top - 4} ${x1 - 2} ${top - 4} ${x1 + 1.6} ${top + 3}C${x1 - 4} ${top + 1} ${x0 + 4} ${top + 1} ${x0 - 1.6} ${top + 3}Z`;
  part(d, gold ? color : LINEN, () => { for (let x = x0 + 2; x < x1; x += 5) line(`M${x} ${top - 6}L${x - .6} ${top + 4}`, gold ? LINEN : color, 2); }, 1);
  if (gold) { line(`M${x0 - 1} ${top + 2.6}C${x0 + 4} ${top + .8} ${x1 - 4} ${top + .8} ${x1 + 1} ${top + 2.6}`, GOLD, 1.6);
    for (let x = x0 + 2; x < x1; x += 3.6) dot(x, top + 3, .8, GOLD);
    const mid = (x0 + x1) / 2; dot(mid, top - 3.4, 1.8, OUT); dot(mid, top - 3.4, 1.3, GOLD); }
};
// caixa dos carros modernizados: taipais altos com ripas, pano do time no costado
const bed = (x0, x1, y0, y1, color, gold) => {
  part(`M${x0} ${y0 - 2}C${x0 + 3} ${y0 + 1} ${x0 + 6} ${y0} ${x0 + 9} ${y0}L${x1 - 9} ${y0}C${x1 - 6} ${y0} ${x1 - 3} ${y0 + 1} ${x1} ${y0 - 2}L${x1 - 2} ${y1}L${x0 + 2} ${y1}Z`, WOOD_L, () => {
    fill(`M${x0 - 2} ${y1 - 3}L${x1 + 2} ${y1 - 3}L${x1 + 2} ${y1 + 2}L${x0 - 2} ${y1 + 2}Z`, '#7a5432');
    for (let x = x0 + 5; x < x1 - 2; x += 5) line(`M${x} ${y0}L${x} ${y1}`, WOOD_D, .7);
    line(`M${x0} ${y0 + 3.4}L${x1} ${y0 + 3.4}`, BRONZE_D, 1.2); }, 1);
  cord(`M${x0} ${y0 - 2}C${x0 + 3} ${y0 + 1} ${x0 + 6} ${y0} ${x0 + 9} ${y0}L${x1 - 9} ${y0}C${x1 - 6} ${y0} ${x1 - 3} ${y0 + 1} ${x1} ${y0 - 2}`, gold ? GOLD : BRONZE, 1.4);
  const mid = (x0 + x1) / 2;
  part(`M${mid - 6.6} ${y0}L${mid + 6.6} ${y0}L${mid + 6.2} ${y1 - 1.4}L${mid - 6.2} ${y1 - 1.4}Z`, color, () => { line(`M${mid - 7} ${y0 + 2}L${mid + 7} ${y0 + 2}`, LINEN, .9); line(`M${mid - 7} ${y1 - 2.8}L${mid + 7} ${y1 - 2.8}`, gold ? GOLD : BRONZE, .9); }, .8);
};
const amphora = (x, y, k = 1) => at(x, y, 0, () => { dr.ctx.scale(k, k); part('M-1.4-7.6L1.4-7.6L1.2-6C3.6-4.6 3.8-1.6 2 1.4L.6 3.4L-.6 3.4L-2 1.4C-3.8-1.6-3.6-4.6-1.2-6Z', '#b96a3c', () => { E(1.6, -1, 1.4, 4, 'rgba(70,25,8,.3)'); line('M-4-3.2L4-3.2', LINEN, .9); }, .9); cord('M-1.6-7.6L1.6-7.6', '#8a4a28', 1); });
const sheaf = (x, y, r) => at(x, y, r, () => { part('M-2.4 4L-1.4-1L-4-7C-1-9 2-9 4-7L1.4-1L2.4 4Z', '#e3bc55', () => { for (const x of [-2.4, -.6, 1.2, 2.8]) line(`M${x * .4} -1L${x} -8.4`, '#a8812c', .5); }, .9); cord('M-1.8-1L1.8-1', HIDE, 1); });
export function drawEgyptOxCart(f, color, era) {
  const turn = f.walking ? G.time * 1.25 * TAU / 6 * 2 : .3, gold = era >= 5;
  const ox = () => { dr.ctx.save(); dr.ctx.scale(SIZE.buffalo, SIZE.buffalo); drawNileOx(f, f.hitFlash ? '#fff' : null, {
    body() {
      // manta curta do time no lombo e canga de madeira na frente da cernelha
      part('M-6.4-19C-3.4-18.6-.8-18.8 1.6-19.6C2.6-16.4 2.4-13.2 1.4-10.8C-1.4-10-4.6-10.4-7-11.4C-7.6-14-7.4-16.6-6.4-19Z', color, () => { E(-4.6, -16, 1.6, 4, tint(color, 1.25)); line('M-8-13L3-12.4', LINEN, 1.1); line('M-8-11.4L3-10.8', gold ? GOLD : BRONZE, .8); }, .8);
      cord('M9.4-21.6C11.2-18.6 11.4-15 10-10.6', WOOD_L, 1.7);
      cord('M9.8-15.6L-13-13', WOOD_L, 1.5);
    },
    head: era >= 4 && !f.hitFlash ? () => plume(-.2, -5.6, color, gold) : null,
  }); dr.ctx.restore(); };
  const cargo = () => { sheaf(-8.6, -22.4, -.25); sheaf(-4, -23.6, .05); amphora(1.8, -21.4, 1.05); amphora(6.4, -21, .95); sheaf(10, -21.6, .3); };
  if (era >= 4) at(-19, 0, 0, () => {
    const big = era >= 5, x0 = big ? -27 : -15, x1 = 15;
    if (big) E(-14.6, 1, 14, 4.2, 'rgba(40,25,5,.28)');   // sombra das rodas de trás
    for (const x of big ? [-17.2, 8.8] : [1.8]) axle(x, -8, turn, true);
    cord('M10-13.4L23-14.6', WOOD_L, 1.5);
    if (big) { at(-12, 0, 0, cargo); amphora(12, -21, .9); } else cargo();
    canopy(x0 + 1, x1 - 1, -21, -37, color, gold);
    bed(x0, x1, -21, -10.4, color, gold);
    for (const x of big ? [-20.8, 5.2] : [-1.8]) axle(x, -7.2, turn, false);
  });
  else at(-19, 0, 0, () => {
    wheel2(1.8, -8, turn, true);
    cord('M10-13.4L23-14.6', WOOD_L, 1.5);
    // carga: ânforas e feixes de trigo (acima da borda da caixa)
    sheaf(-8.6, -22.4, -.25); sheaf(-4, -23.6, .05); amphora(1.8, -21.4, 1.05); amphora(6.4, -21, .95); sheaf(10, -21.6, .3);
    // caixa baixa de bordas curvas, o desenho das carroças dos relevos
    part('M-14.8-21.6C-12-18.6-9-19.4-6-19.4L6-19.4C9-19.4 12-18.6 14.6-21.6L12.4-10.4L-12.4-10.4Z', WOOD_L, () => {
      fill('M-16-13.2L16-13.2L16-9L-16-9Z', '#7a5432'); line('M-15-16.4L15-16.4', '#7a5432', .7);
      for (const x of [-9, -3, 3, 9]) line(`M${x}-19.4L${x}-10`, WOOD_D, .7); }, 1);
    cord('M-14.6-21.4C-12-18.6-9-19.4-6-19.4L6-19.4C9-19.4 12-18.6 14.4-21.4', gold ? GOLD : WOOD, 1.3);
    part('M-6.6-19.4L6.6-19.4L6.2-12.4L-6.2-12.4Z', color, () => { E(-3.6, -18, 2.6, 1.6, tint(color, 1.25)); line('M-7-17.4L7-17.4', LINEN, .9); line('M-7-13.6L7-13.6', gold ? GOLD : BRONZE, .9); }, .8);
    wheel2(-1.8, -7.2, turn, false);
  });
  at(9, 0, 0, ox);
}
const wheel2 = (x, y, turn, dark) => at(x, y, 0, () => wheel(turn, dark));   // roda de 6 raios, a mesma das bigas

// carro de burro: o mesmo tipo de carro, menor e mais leve, com cestos e uma ânfora; burro com cabresto do time
const basket = (x, y) => at(x, y, 0, () => { part('M-3.4-3.6L3.4-3.6L2.4 3L-2.4 3Z', '#c9a15c', () => { for (const h of [-1.6, .6]) line(`M-4 ${h}L4 ${h}`, '#8a6a32', .6); }, .9); for (const [dx, dy] of [[-1.6, -4.2], [1.4, -4.4], [0, -5.6]]) { dot(dx, dy, 1.6, OUT); dot(dx, dy, 1.15, '#9a3f5c'); } });
export function drawEgyptDonkeyCart(f, color, era) {
  const turn = f.walking ? G.time * 1.6 * TAU / 6 * 2 : .3, gold = era >= 5;
  const donkey = () => { dr.ctx.save(); dr.ctx.scale(1.08, 1.08); drawNileDonkey(f, f.hitFlash ? '#fff' : null, {
    body() {
      part('M-5-18.8C-2-18.2 .6-18.4 2.8-19C3.6-16.2 3.4-13.6 2.4-11.4C-.4-10.8-3.2-11-5.6-11.8C-6-14.2-5.8-16.6-5-18.8Z', color, () => { E(-3.4, -16, 1.4, 3.4, tint(color, 1.25)); line('M-7-13.4L4-12.8', LINEN, 1); line('M-7-12L4-11.4', gold ? GOLD : BRONZE, .7); }, .8);
      cord('M8.6-20.6C10-18 10-15 8.6-12.4', color, 1.3);
      cord('M8.8-15.2L-12-12.4', WOOD_L, 1.2);
    },
    head: era >= 4 && !f.hitFlash ? () => at(3, -2.6, .5, () => { dr.ctx.scale(.62, .62); plume(0, 0, color, gold); }) : null,
  }); dr.ctx.restore(); };
  const cargo = () => { basket(-5.6, -19.4); amphora(.8, -19.6, .85); basket(6.6, -19.4); };
  if (era >= 4) at(-17, 0, 0, () => {
    const big = era >= 5, x0 = big ? -23 : -12, x1 = 12;
    if (big) E(-13, 1, 11.6, 3.8, 'rgba(40,25,5,.28)');
    for (const x of big ? [-14.6, 7] : [1.6]) axle(x, -7, turn, true, .88);
    cord('M9-11.6L21-13', WOOD_L, 1.3);
    if (big) { at(-11, 0, 0, cargo); amphora(9, -19.6, .75); } else cargo();
    canopy(x0 + 1, x1 - 1, -18, -35, color, gold);
    bed(x0, x1, -18, -9.4, color, gold);
    for (const x of big ? [-17.8, 3.8] : [-1.6]) axle(x, -6.4, turn, false, .88);
  });
  else at(-17, 0, 0, () => {
    wheel3(1.6, -7, turn, true);
    cord('M9-11.6L21-13', WOOD_L, 1.3);
    basket(-5.6, -19.4); amphora(.8, -19.6, .85); basket(6.6, -19.4);
    part('M-11.8-18.2C-9.6-16-7-16.6-5-16.6L5-16.6C7-16.6 9.6-16 11.8-18.2L10-9.4L-10-9.4Z', WOOD_L, () => {
      fill('M-13-11.6L13-11.6L13-8L-13-8Z', '#7a5432'); for (const x of [-7, -2.4, 2.4, 7]) line(`M${x}-16.6L${x}-9`, WOOD_D, .7); }, 1);
    cord('M-11.6-18C-9.6-16-7-16.6-5-16.6L5-16.6C7-16.6 9.6-16 11.6-18', gold ? GOLD : WOOD, 1.1);
    part('M-5.2-16.6L5.2-16.6L4.8-10.8L-4.8-10.8Z', color, () => { line('M-6-14.8L6-14.8', LINEN, .8); line('M-6-11.8L6-11.8', gold ? GOLD : BRONZE, .8); }, .8);
    wheel3(-1.6, -6.4, turn, false);
  });
  at(8, 0, 0, donkey);
}
const wheel3 = (x, y, turn, dark) => at(x, y, 0, () => { dr.ctx.scale(.88, .88); wheel(turn, dark); });

// ================================================================ ELEFANTE DE GUERRA (ptolemaico)
const CAPARISON = 'M-11-21.2C-7-25-2-25.6 3-25.2C6-24.6 8-23.6 9.4-21.4C9.8-17 9.4-12.6 8.4-8.4C6.4-7-8.4-6.6-11.6-8.6C-12.6-13-12.4-17.6-11-21.2Z';
const HEADPLATE = 'M-.6-8.7C1.6-8.8 2.8-7.4 3.8-6.6C5.6-5.6 6.5-3.4 6.6-1C6.7 .8 6.5 2.2 6 3.4L4.6 2.2C4.6-.4 3.6-2.6 1.2-3.8C-.2-4.8-1-6.4-.6-8.7Z';
const TUSK_TIP = 'M6.6 6.9C8.2 6.9 9.8 6.4 11.4 5.2L14.6 2.6C13.4 6.4 10.4 8.6 6.9 8.9Z';
export function drawEgyptElephant(f, color, era) {
  const k = SIZE.elephant, plates = f.tier > 0, royal = f.tier > 1, gold = royal || era >= 5, trim = gold ? GOLD : BRONZE, b = blow(f);
  const man = (x, y, r, fn) => at(x, y, r, () => { dr.ctx.scale(1 / k, 1 / k); fn(); });
  dr.ctx.scale(k, k);
  if (f.attackAnim > 0) dr.ctx.translate(Math.sin(f.attackAnim / .3 * Math.PI) * 2, 0);
  const reach = Math.max(0, b.v), back = Math.max(0, -b.v);
  drawElephant(f, f.hitFlash ? '#fff' : null, {
    body() {
      // estandarte com o disco solar atrás da torre
      cord('M-12-29L-12-47', WOOD_L, .8);
      part('M-12-44.6L-20.4-43.4L-18.4-40.6L-20.4-37.8L-12-37Z', color, () => line('M-21-38.4L-11-37.6', trim, 1), .7);
      dot(-12, -48, 2.4, OUT); dot(-12, -48, 1.8, GOLD); dot(-12, -48, .8, '#c2452a');
      // fundo da torre e os dois soldados dentro dela
      part('M-10.6-37.6L5.4-37.6L5.4-26L-10.6-26Z', WOOD_D);
      man(-7.4, -36, 0, () => crew(color, { head: cap, scales: plates }, sobre => {   // arqueiro
        arm(3.4, -7.8, 9, -9, 1, TAN_D, TAN_D); arm(-2.6, -7.6, -1.6, -9.6, 1, TAN, TAN); sobre();
        const d = 'M7.6-18.4C10.6-15.4 11.6-12 9.6-9C11.6-6 10.6-2.6 7.6.4'; cord(d, '#6e4a2a', 1.2); line('M7.6-18.4L-1.4-9.4L7.6.4', '#f1ead8', .5); stick(-1.4, -9.4, 12.6, -9.2, .55, '#e8d2a0'); part('M12.4-10.4L15.6-9.2L12.4-8Z', '#c6ccd3', null, .5); grip(9.4, -9, TAN_D); grip(-1.6, -9.4, TAN);
      }));
      man(1.4, -36.4, reach * .25, () => crew(color, { head: cloth, scales: plates }, sobre => {   // lanceiro
        const hx = b.v ? 2 + reach * 5 - back * 4 : -4.6, hy = b.v ? -5.4 : -4;
        arm(3.4, -7.8, 6.6 + reach * 3, -4, 1, TAN_D, TAN_D); arm(-2.6, -7.6, hx, hy, 1, TAN, TAN); sobre();
        at(hx, hy, b.v ? 1.95 : .06, () => spearBlade(20, color, false)); grip(hx, hy, TAN);
      }));
      // manta: pano do time (encouraçado: escamas de bronze; real: escamas douradas), barrado egípcio
      part(CAPARISON, color, () => {
        E(-5, -22, 6, 5, tint(color, 1.25)); E(9, -14, 2.4, 9, tint(color, .7));
        if (plates) for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const x = -12.6 + i * 2.7 + (r % 2) * 1.3, y = -19 + r * 2.5; dot(x, y + .35, 1.7, royal ? '#a8761c' : BRONZE_D); dot(x, y, 1.55, royal ? GOLD : BRONZE); if (near) dot(x - .5, y - .5, .45, BRONZE_L); }
        else {   // disco solar alado no flanco
          for (const s of [-1, 1]) at(-3.6, -16.6, 0, () => { dr.ctx.scale(s, 1); part('M1.4-1.4C4-3.2 6.6-3.4 8.6-2.6L7.4-.8L5.6-.6L4.8 1L3 .6L1.4 1.6Z', LINEN, () => line('M2 -.6L7.6-2.2M2 .6L5-.2', trim, .6), .7); });
          dot(-3.6, -16.6, 2.6, OUT); dot(-3.6, -16.6, 2.1, GOLD); dot(-3.6, -16.6, 1, '#c2452a'); }
        fill('M-13-11.6L11-11.6L11-7.6L-13-7.6Z', LINEN); for (let x = -12; x < 10; x += 2.6) fill(`M${x}-11L${x + 1.3}-11L${x + 1.3}-8L${x}-8Z`, (x + 12) % 5.2 < 2 ? PALM : color);
        line('M-13-11.8L11-11.8', trim, 1.1); }, .8);
      // torre: parede de madeira pintada, cornija egípcia no alto e escudos pendurados
      part('M-11.4-34L6.2-34L5.2-23.4L-10.4-23.4Z', '#b98752', () => { fill('M-12-26.6L7-26.6L7-23L-12-23Z', WOOD);
        for (const x of [-7.6, -2.8, 2]) line(`M${x} -34L${x} -23`, WOOD_D, .55); line('M-12-28L7-28', color, 1.4); }, .9);
      part('M-13.4-37.4C-11.6-36.6-11.2-35.6-11.4-33.8L6.2-33.8C6-35.6 6.4-36.6 8.2-37.4Z', LINEN, () => { for (let x = -11; x < 7; x += 2.2) line(`M${x} -37L${x + .2} -34`, x % 4.4 ? color : PALM, .9); }, .9);
      cord('M-13.4-37.4L8.2-37.4', trim, 1.3);
      for (const x of [-7.4, -.2]) at(x, -29.6, 0, () => { dr.ctx.scale(.56, .56); shieldEg(color); });
      // cintas que prendem a torre
      cord('M-9.4-23.4C-10.4-18-10.2-13-9.4-9', HIDE, .9); cord('M4.2-23.4C5.2-18 5-13 4.2-9', HIDE, .9);
      // condutor no pescoço
      man(9, -25, .1, () => { riderLeg(0, .4); crew(color, { head: cloth }, sobre => {
        arm(-2.4, -7.6, 6.4, -3.6, 1, TAN, TAN); sobre();
        at(6.4, -3.6, .9, () => { stick(0, 3, 0, -9, 1.1, WOOD_L); cord('M0-9C2.6-9.4 3.4-7.4 2.2-6', BRONZE, 1.1); });
        grip(6.4, -3.6, TAN);
      }); });
    },
    ivory() { if (royal) part(TUSK_TIP, GOLD, () => line('M7 7.2C10 7 12 5.4 14 3.2', BRONZE_L, .7), .7); cord('M6.4 6.6L6.8 9', trim, .9); },
    head() {
      // testeira: disco solar com a serpente (uraeus); encouraçado e real ganham a chapa de bronze ou ouro
      if (plates) part(HEADPLATE, royal ? GOLD : BRONZE, () => { E(1, -7.6, 2.4, 1.2, BRONZE_L); line('M3.4-6.6C5-4.4 5.6-1 5.4 3', BRONZE_D, .6); }, .7);
      else part('M.2-8.7C1.8-8.5 2.8-7.4 3.8-6.6C4.8-6 5.5-5 6-3.9L4.6-3C3.4-4.8 1.6-6-.6-6.6Z', color, () => line('M-.6-6.4C1.8-5.8 3.6-4.6 4.8-2.8', trim, .7), .6);
      dot(3.6, -7.6, 2.2, OUT); dot(3.6, -7.6, 1.7, GOLD); dot(3.6, -7.6, .9, '#c2452a');
      cord('M4.8-6.4C6.4-6.6 5.6-8.4 6.8-9.4', GOLD, .7);
    },
  });
}
