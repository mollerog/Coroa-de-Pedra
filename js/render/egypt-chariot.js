// Parte 14 do docs/jogo/16: Biga de lanceiro (papel do Cavaleiro). Carro leve com dois homens: o condutor,
// com as rédeas e o escudo, e o lanceiro, com a lança longa. `pesada` = nível do Cavaleiro pesado.
// Ainda NÃO ligada no jogo: aguarda a aprovação do Gabriel.
import * as dr from './draw.js';
import { fill, line, clipped, at, dot, TAU } from './fauna-art.js';
import { part, stick, humanLeg, arm, grip, face, slash, HORSE, HORSE_C, horseGait, OUT, GOLD } from './units-art.js';
import { torso, kilt, belt, collar, wig, sobre, horse, wheel } from './egypt-troops-b.js';
import { G } from '../state.js';

const TAN = '#c98e5f', TAN_D = '#a26d44', LINEN = '#f2ead6', BRONZE = '#d9a344', BRONZE_L = '#f6d489', WOOD = '#7a5432';
const E = (x, y, rx, ry, c) => { const g = dr.ctx; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = c; g.fill(); };

// fileiras de escamas de bronze dentro de um recorte
const escamas = (x0, x1, y0, y1, step = 2.2) => { for (let r = 0, y = y0; y <= y1; y += step, r++) for (let x = x0 + (r % 2) * step / 2; x <= x1; x += step) { line(`M${x - step / 2} ${y}C${x - step / 2} ${y + step * .7} ${x + step / 2} ${y + step * .7} ${x + step / 2} ${y}`, '#8a5c1e', .55); E(x, y, .45, .45, BRONZE_L); } };
// manta de escamas do cavalo, peitoral e testeira (só a pesada)
const barda = color => neck => {
  neck(() => part('M-2.6-2C-1-4.6.4-7.4 1.8-9.6L6.4-8.4C6.6-5 5.6-.4 3.4 3.4C.6 3.4-2 1-2.6-2Z', BRONZE, () => escamas(-3, 7, -9, 4), .9));
  neck(() => at(4, -9.4, .1, () => part('M-1.4-3C.6-4 2.2-3 3.4-1.8L7.6 2.2L6.4 3.2C4 2 1.4 1-.4.6Z', BRONZE, () => line('M0-2.2L6.6 2.4', BRONZE_L, .8), .8)));
  part('M-9.4-18C-4-17 3-17 9-18.6C11.4-16 11.2-11.6 9.6-9C5-7.4-3-7.6-8.6-9C-10.4-12-10.4-15.4-9.4-18Z', BRONZE, () => { escamas(-10, 11, -17, -9, 2.4); line('M-10-9.6C-3-8 5-8 11-10', color, 2.4); line('M-10-17.6C-3-16.4 3-16.4 10-18', color, 1.6); }, 1);
};

const elmo = color => { part('M-3.4-1.6C-3.6-4.8-1.4-6.2.3-6.2C2.4-6.2 3.9-4.6 3.8-1.8C1.4-3-1.2-2.8-3.4-1.6Z', BRONZE, () => line('M-2.4-4C-.6-5.4 1.4-5.2 2.8-4.2', BRONZE_L, .7), .85); part('M-3.4-1.8C-4 .6-3.8 2.6-3 3.8L-1.2 3L-1.2-1.4Z', BRONZE, null, .7); part('M-.4-6.2C-1.4-8.6-3.4-9.4-5.2-8.8C-3.8-7.6-3-6-2.2-4.8Z', color, null, .7); };
const couraça = color => part('M-4.4-8.6C-2-10.4 2-10.2 4.6-8.6L4.6-2L-3.8-2Z', BRONZE, () => { escamas(-5, 6, -8.6, -2.6, 2); line('M-4-8.4C-1-6.8 2-6.8 4.4-8.4', color, 1.3); }, .9);

const man = (x, y, lean, body) => at(x, y, 0, () => {
  const gg = { y: -10.2, f: [3.2, 0], n: [-2.6, 0] };
  humanLeg(true, gg, TAN_D, '#6e4a2c'); humanLeg(false, gg, TAN, '#8a5e38');
  at(0, gg.y, lean, body);
});

const lanceChariot = pesada => (o, color) => {
  const g0 = G.time; G.time = o.walk != null ? o.walk / 2.55 : 1.2;
  const g = horseGait({ id: 0, walking: o.walk != null }), g2 = horseGait({ id: 3, walking: o.walk != null }); G.time = g0;
  const turn = o.walk != null ? o.walk * TAU * 5 / 6 : .3, bob = o.walk != null ? g.y * .4 : 0, v = o.blow || 0, hit = v > 0, wind = v < 0;
  const C = pesada ? HORSE_C.lancer : HORSE_C.cavalry, back = pesada ? HORSE_C.royalknight : { ...HORSE_C.cavalry, body: '#7a4a26', light: '#9a6a3c', belly: '#553318' };
  const couro = pesada ? { ...HORSE_C.cavalry, body: '#7a4a26', light: '#9a6a3c', belly: '#553318' } : back;
  E(0, .4, 29, 4.6, 'rgba(40,25,5,.25)');
  at(-15, -8.4, 0, () => wheel(turn + .4, true));
  at(15.5, -2.6, 0, () => horse(g2, couro, color, pesada && barda(color)));
  stick(-9, -9 + bob, 19, -14, 1.2, '#8a5a30');

  const roupa = (manto) => { torso(); kilt(); belt(color); if (pesada) couraça(color); else { line('M-3.8-8.4L4-2.6', OUT, 3); line('M-3.8-8.4L4-2.6', manto, 2.1); } };
  const cabeca = (atira) => at(.9, -13, atira ? v * -.05 : 0, () => { face(); wig(); if (pesada) elmo(color); else { line('M-3.4-2.2C-1.4-3.6 1.6-3.6 3.6-2.4', color, 1.5); dot(-3.2, -2.2, .9, GOLD); } });

  // lanceiro, atrás no carro
  const lx = hit ? 13.5 : wind ? -8.6 : -5.6, ly = hit ? -13 : wind ? -13.4 : -4.2, ang = hit ? 1.56 : wind ? 1.48 : -.05;
  const lanca = () => at(lx, ly, ang, () => {
    stick(0, 10, 0, -28, 1.3, '#c99a5c');
    part('M-2.4-27L2.4-27L0-35Z', pesada ? BRONZE_L : BRONZE, () => line('M0-28L0-33', '#fff2c8', .6), .8);
    part('M.6-25.6L9-24L6.6-22L9-19.8L.6-20Z', color, () => line('M1-22.8L6-22', GOLD, .8), .7);
  });
  man(-24, -8.8 + bob, hit ? .18 : wind ? -.12 : .03, () => {
    at(-4.6, -7, -.5, () => { for (const x of [-1.2, .4, 2]) { stick(x, -2, x, -9, .6, '#c99a5c'); part(`M${x - 1}-8.6L${x}-11.6L${x + 1}-8.6Z`, BRONZE, null, .5); } part('M-2.4-3L2.8-3L2 6.4L-1.6 6.4Z', '#7d5128', () => line('M-2-1L2.4-1', color, 1.4), .8); });
    arm(3.4, -7.8, hit ? 6 : 4, hit ? -7 : -4.4, 1, TAN_D, TAN_D);
    roupa(LINEN); cabeca(true);
  });

  // condutor, na frente: rédeas nas duas mãos e o escudo preso ao braço
  man(-11, -8.8 + bob, .12, () => {
    arm(3.4, -7.8, 8.2, -5.4, 1, TAN_D, TAN_D);
    roupa(color); collar(GOLD, color); cabeca(false);
    arm(-2.6, -7.6, 5.4, -3.6, 1, TAN, TAN); grip(5.4, -3.6, TAN); grip(8.2, -5.4, TAN_D);
  });

  // a lança e o braço do lanceiro passam na frente do condutor; no golpe, por cima dos cavalos também
  const golpe = () => at(-24, -8.8 + bob, 0, () => at(0, -10.2, hit ? .18 : wind ? -.12 : .03, () => {
    if (hit) at(8, -10.4, 0, () => slash(.25, 20, -.45, .45));
    lanca(); arm(-2.6, -7.6, lx, ly, wind ? -1 : 1, TAN, TAN); sobre(() => { if (pesada) couraça(color); cabeca(true); }); grip(lx, ly, TAN);
  }));

  if (!hit) golpe();
  // caixa do carro e o escudo pendurado na lateral
  at(0, bob, 0, () => {
    part('M-29-9.6L-4.4-9.6C-3.4-13-3.8-18-5.8-20.4C-9.4-19.8-12.6-17-14.4-14C-19-12.4-25-11.8-29-12Z', color, () => { line('M-28-11.2C-19-11.2-15-13.4-12.4-16C-10-18-8-19.2-5-19.4', pesada ? BRONZE_L : GOLD, pesada ? 2.2 : 1.3); if (pesada) { line('M-29-9.8L-4-9.8', BRONZE, 3); for (const x of [-26, -21, -12, -7]) dot(x, -10.6, .7, BRONZE_L); } }, 1);
    line('M-29-9.6L-4.4-9.6', OUT, 2.6); line('M-29-9.6L-4.4-9.6', BRONZE, 1.4);
    at(-8, -15, 0, () => { const r = pesada ? 5.4 : 4.4; const d = `M${-r * .72} ${r}L${-r * .72} ${-r * .4}C${-r * .72} ${-r * 1.5} ${r * .72} ${-r * 1.5} ${r * .72} ${-r * .4}L${r * .72} ${r}Z`;
      part(d, '#e8ddc2', () => { if (!pesada) { E(-1.2, -2, 1.3, 1.5, '#6a452a'); E(1.4, 2, 1.4, 1.8, '#6a452a'); } else { fill(d, BRONZE); escamas(-r, r, -r, r, 2.2); } }, 1); line(d, color, 1.2); dot(0, -.4, 1.3, OUT); dot(0, -.4, 1, BRONZE_L); });
    line('M-3.6-17C6-15 14-16 29-21', OUT, 1.2); line('M-3.6-17C6-15 14-16 29-21', '#4a2f1a', .6);   // rédeas
  });
  at(12, 0, 0, () => horse(g, C, color, pesada && barda(color)));
  at(-18, -7.4, 0, () => wheel(turn, false));
  if (hit) golpe();
};

export const CHARIOTS = { eg_lancechariot: lanceChariot(false), eg_lancechariot2: lanceChariot(true) };
