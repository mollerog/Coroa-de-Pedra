// Parte 17 do docs/jogo/16: cerco egípcio. Abrigo de sapadores (papel do Aríete) e Torre de assalto
// (papel da Catapulta). Mesma assinatura das máquinas de units-art.js: (u, cor, era), pé em (0,0), virado para a direita.
// AINDA NÃO APROVADO nem ligado ao jogo.
import * as dr from './draw.js';
import { fill, line, clipped, at, dot, TAU } from './fauna-art.js';
import { part, stick, humanLeg, arm, grip, face, bow, near, tint, OUT, GOLD } from './units-art.js';
import { torso, belt, wig, wheel } from './egypt-troops-b.js';
import { G } from '../state.js';

const TAN = '#c98e5f', TAN_D = '#a26d44', LINEN = '#f2ead6', BRONZE = '#d9a344', BRONZE_L = '#f6d489', WOOD = '#8a5a30', WOOD_L = '#c89c62', WOOD_D = '#5d3b22';
const E = (x, y, rx, ry, c) => { const g = dr.ctx; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = c; g.fill(); };
const roll = u => u.walking ? G.time * 6 : .3;
const strike = u => { const shot = u.attackAnim > 0, p = shot ? 1 - u.attackAnim / .3 : 0;
  return shot ? -7 + 15 * Math.min(1, p * 2.2) - (p > .6 ? (p - .6) / .4 * 5 : 0) : u.state === 'attack' && u.cooldown <= 1 ? -7 : 0; };

// ================================================================ ABRIGO DE SAPADORES
// Cobertura abaulada carregada a pé, com a vara longa saindo pela frente. III esteira de junco · IV couro de boi · V escamas de bronze
const HULL = 'M-19-8C-19-21-11-30 0-30C12-30 19.4-21 19.6-8Z';
const MOUTH = 'M-7-8C-7-19-1-26 6-26C13.4-26 18.6-19 19-8Z';   // do lado direito a boca encosta na borda: uma linha só
const PESSOA = .72;   // gente na escala das tropas (a máquina é desenhada ampliada)
const HIP_Y = -10.2 * PESSOA;
// Cada sapador é uma pessoa inteira: os pés ficam embaixo do próprio tronco. Os dois carregam o abrigo e empunham a vara
function sapper(x, phase, walking, color, hands) {
  const t = walking ? G.time * 2.07 + phase : 0, s = walking ? Math.sin(t * TAU) * 3.6 : 0, up = walking ? Math.max(0, Math.cos(t * TAU)) * 1.8 : 0, up2 = walking ? Math.max(0, -Math.cos(t * TAU)) * 1.8 : 0;
  const g = { y: -10.2, f: [1.5 + s, -up], n: [-1.1 - s, -up2] };
  at(x, 0, 0, () => {
    dr.ctx.scale(PESSOA, PESSOA);
    humanLeg(true, g, tint(TAN, .72), '#4a2f1a'); humanLeg(false, g, TAN, '#8a5e38');
    at(0, g.y, 0, () => {
      arm(3.4, -7.8, hands[0][0], hands[0][1], 1, TAN_D, TAN_D);
      torso(); part('M-3.8-2L4-2.2C4.8 0 5.2 2 5.6 4C2.6 5-2 5-4.8 4C-4.6 2-4.4 0-3.8-2Z', '#d9caa2', null, .8); belt(color);
      at(.9, -13, 0, () => { face(); wig(); line('M-3.4-2.2C-1.4-3.6 1.6-3.6 3.6-2.4', color, 1.6); });
      arm(-2.6, -7.6, hands[1][0], hands[1][1], 1, TAN, TAN);
    });
  });
}
// borda fundida na silhueta: a mesma peça em toda a volta, sem ponta solta
const rim = (d, c) => clipped(d, () => { line(d, OUT, 4.8); line(d, c, 3.4); });
const RIM = era => era >= 5 ? GOLD : era === 4 ? WOOD : '#a9794a';
function skin(era, color) {
  if (era >= 5) part(HULL, BRONZE, () => {
    E(-11, -24, 10, 5, '#e8bb62'); E(13, -13, 8, 9, 'rgba(90,50,10,.35)');
    if (near) for (let r = 0, y = -28; y <= -9; y += 3, r++) for (let x = -24 + (r % 2) * 1.6; x <= 20; x += 3.2) { line(`M${x - 1.6} ${y}C${x - 1.6} ${y + 2.6} ${x + 1.6} ${y + 2.6} ${x + 1.6} ${y}`, '#8a5c1e', .6); dot(x, y + .3, .45, BRONZE_L); }
  }, 1.2);
  else if (era === 4) part(HULL, '#b98752', () => {   // couros de boi malhados, costurados
    E(-18, -18, 5.4, 6.6, '#f0e2c4'); E(-2, -28, 5, 3, '#6d4426'); E(-11, -11, 4, 2.6, '#6d4426'); E(16, -18, 3, 5, '#6d4426'); E(10, -27, 4, 3, '#f0e2c4'); E(14, -12, 7, 8, 'rgba(70,35,10,.28)');
    if (near) { line('M-8.4-30C-10.4-24-8.4-16-9.4-9', '#4a2a18', .7); for (let y = -24; y < -9; y += 3.4) line(`M-10.8 ${y}L-7.8 ${y + .6}`, '#f0e2c4', .6); }
  }, 1.2);
  else part(HULL, '#cfae66', () => {   // esteiras de junco amarradas em feixes
    E(-10, -23, 8, 5, '#e6cb86'); E(14, -13, 8, 9, 'rgba(90,55,10,.3)');
    if (near) for (let x = -22; x <= 18; x += 2.6) line(`M${x * .55} -31C${x * .92} -25 ${x} -18 ${x} -8`, '#8f6f32', .55);
    line('M-26-18C-12-23 10-23 21-18', '#7a5432', 1.5);
  }, 1.2);
}
export function drawSapperShelter(u, color, era) {
  const walking = !!u.walking, jolt = walking ? Math.abs(Math.sin(G.time * 2.07 * TAU)) * .7 : 0, sw = strike(u);
  const POLE = -13, TILT = .12, yAt = x => POLE - (x - 8) * TILT;   // eixo da vara
  const men = [[-.4, .5], [9.8, 0]].map(([x, phase]) => {
    const h = [6.4, 1.4].map(d => { const wx = x + d * PESSOA + sw * .22; return [(wx - x) / PESSOA, (yAt(wx) + jolt - HIP_Y) / PESSOA]; });
    return { x, phase, h };
  });
  dr.ctx.save(); dr.ctx.scale(1.5, 1.5); E(1, 0, 23, 4.8, 'rgba(40,25,5,.27)');
  at(0, -jolt, 0, () => {
    skin(era, color);
    part(MOUTH, '#241509', null, 1.1);
    rim(HULL, RIM(era)); line(HULL, OUT, .95);   // borda única em toda a volta, por cima da pele e da boca
    // pano do time, na parte de trás
    part('M-15.4-23.4C-13.8-24.6-12.2-25.4-10.4-25.6C-10-22.2-10-18.8-9.8-15.6L-11.4-17L-12.8-15.4L-14.2-17L-15.8-15.8C-15.4-18.2-15.2-21-15.4-23.4Z', color, () => { E(-13.8, -22.4, 1, 2.4, 'rgba(255,255,255,.24)'); line('M-17-19L-14.2-20.6L-12.6-18.8L-11-20.6L-9-19.4', era >= 5 ? GOLD : '#f3ead2', .9); }, .95);
  });
  men.forEach(m => sapper(m.x, m.phase, walking, color, m.h));
  // a vara sai de dentro do abrigo e passa pela frente dos dois; o cabo de trás some no escuro da boca
  at(0, -jolt, 0, () => {
    const inside = new Path2D(); inside.addPath(new Path2D(MOUTH)); inside.rect(9, -60, 80, 70);
    dr.ctx.save(); dr.ctx.clip(inside);
    at(8, POLE, -Math.atan(TILT), () => at(sw, 0, 0, () => {
      stick(-18, 0, 24, 0, 2, WOOD_L); if (near) for (const x of [13, 18]) line(`M${x}-1.2L${x} 1.2`, WOOD_D, 1.1);
      if (era >= 5) {   // cabeça de falcão em bronze
        part('M23-2.8C26.4-4.6 30.6-4 32.4-1.4C33.6.2 33.8 2 32.6 3.2C32 1.8 31 1.6 29.8 2.2C28 3.2 25 3 23 2.6Z', BRONZE, () => { E(27, -2.6, 4, 1.1, BRONZE_L); line('M28.6-.8C28 1 27.2 1.6 25.8 2.2', WOOD_D, .8); });
        dot(29.4, -1.2, .75, OUT);
      } else if (era === 4) part('M23-2.6L27-2.6L32-4L33.4.2L32 4.2L27 2.6L23 2.6Z', BRONZE, () => line('M31.4-3L32.4 0L31.4 3', BRONZE_L, .9));   // cinzel largo
      else part('M23-2.2L26-2.4L33 0L26 2.4L23 2.2Z', BRONZE, () => line('M26-.6L31 0', BRONZE_L, .8));   // ponta
    }));
    dr.ctx.restore();
  });
  // as mãos por cima do cabo
  for (const m of men) for (const [i, [hx, hy]] of m.h.entries()) grip(m.x + hx * PESSOA, HIP_Y + hy * PESSOA - jolt, i ? TAN : TAN_D);
  dr.ctx.restore();
}

// ================================================================ TORRE DE ASSALTO
// Torre de madeira de faces inclinadas, sobre rodas, com arqueiros no alto. `u.heavy` = pesquisa que no medieval é o
// Contrapeso: blindagem de bronze e um segundo posto de tiro no meio. Era V: dourado e toldo de linho.
function archer(x, y, pull, aim, color, k = 1) {
  at(x, y, 0, () => {
    dr.ctx.scale(k, k);
    const bx = aim ? 8 : 6.4, by = aim ? -9.6 : -5.4, hx = aim ? bx - 1.6 - pull * 6 : -.6, hy = aim ? -9.6 : -3;
    arm(3.4, -7.8, bx, by, 1, TAN_D, TAN_D); torso(); belt(color);
    const cab = () => at(.9, -13, 0, () => { face(); wig(); line('M-3.4-2.2C-1.4-3.6 1.6-3.6 3.6-2.4', color, 1.6); });
    cab(); arm(-2.6, -7.6, hx, hy, 1, TAN, TAN);
    at(bx, by, aim ? 0 : .42, () => bow(8, pull, aim ? [-pull * 6 - 1.6, 0] : [-1.6, 0])); grip(bx, by, TAN_D);
    if (pull > .1) { const nx = bx - 1.6 - pull * 6; stick(nx, by, nx + 10, by, .5, '#e8d2a0'); part(`M${nx + 10} ${by - 1.1}L${nx + 12.8} ${by}L${nx + 10} ${by + 1.1}Z`, '#c6ccd3', null, .5); }
    grip(hx, hy, TAN);
  });
}
const BODY = 'M-14-9L14-9L10.6-46L-10.6-46Z';
export function drawAssaultTower(u, color, era) {
  const turn = roll(u), jolt = u.walking ? Math.sin(turn * 6) * .35 : 0, heavy = !!u.heavy, shot = u.attackAnim > 0;
  const pull = shot ? 0 : u.state === 'attack' && !u.walking ? (u.cooldown > 1 ? .35 : 1) : 0, aim = shot || pull > 0;
  dr.ctx.save(); dr.ctx.scale(1.3, 1.3); E(1, 0, 23, 5, 'rgba(40,25,5,.27)');
  at(-7, -8.4, 0, () => wheel(turn, true)); at(15, -8.4, 0, () => wheel(turn, true));
  at(0, jolt, 0, () => {
    // escada atrás
    stick(-19, -5, -10.4, -45, 1.4, WOOD_D); stick(-15.4, -4, -8, -44, 1.4, WOOD_D); for (let i = 1; i < 8; i++) { const k = i / 8; stick(-19 + 8.6 * k, -5 - 40 * k, -15.4 + 7.4 * k, -4 - 40 * k, .8, WOOD_L); }
    // corpo: tábuas, frente coberta
    part(BODY, WOOD_L, () => {
      fill('M3-9L14-9L10.6-46L2.2-46Z', '#9b6d42');   // face da frente, na sombra
      if (near) { for (const x of [-9.4, -5, -.6]) line(`M${x}-9L${x * .76}-46`, WOOD_D, .6); }
      line('M3-9L2.2-46', OUT, 1);
      for (const y of [-21, -34]) { line(`M-16 ${y}L16 ${y}`, OUT, 2.8); line(`M-16 ${y}L16 ${y}`, WOOD, 1.7); }
      if (heavy) {   // blindagem de bronze na frente
        fill('M3-9L14-9L10.6-46L2.2-46Z', BRONZE);
        for (let r = 0, y = -44; y <= -10; y += 3.2, r++) for (let x = 3.6 + (r % 2) * 1.5; x <= 14; x += 3) { line(`M${x - 1.5} ${y}C${x - 1.5} ${y + 2.6} ${x + 1.5} ${y + 2.6} ${x + 1.5} ${y}`, '#8a5c1e', .6); dot(x, y + .3, .4, BRONZE_L); }
        line('M3-9L2.2-46', OUT, 1);
      } else {   // couro cru na frente
        fill('M3-9L14-9L11.8-33L2.4-33Z', '#b98752'); E(9, -27, 3, 4, '#f0e2c4'); E(6.4, -15, 3, 3.6, '#6d4426'); if (near) line('M2.6-21L13-21', '#4a2a18', .7); line('M2.4-33L11.8-33', OUT, .9);
      }
    }, 1.3);
    // seteira do meio, com arqueiro (só a reforçada)
    if (heavy) {
      part('M-9.4-32.4L-1-32.4L-1-23L-9.4-23Z', '#241509', null, 1.3);
      dr.ctx.save(); dr.ctx.beginPath(); dr.ctx.rect(-9.4, -32.4, 22, 9.4); dr.ctx.clip(); archer(-5.6, -21.8, pull, aim, color, .66); dr.ctx.restore();
      line('M-10.2-22.8L-.2-22.8', OUT, 2.4); line('M-10.2-22.8L-.2-22.8', WOOD_L, 1.3);
    }
    // pano do time pendurado
    const py = heavy ? -44.4 : -32;
    part(heavy ? `M-7.6 ${py}L.4 ${py}L.8 ${py + 10}L-2 ${py + 8.4}L-3.8 ${py + 10.4}L-5.8 ${py + 8.4}L-8 ${py + 10}Z` : `M-8.4 ${py}L-.6 ${py}L0 ${py + 17}L-2.6 ${py + 14.6}L-4.6 ${py + 17.6}L-6.8 ${py + 14.6}L-9.4 ${py + 17}Z`, color, () => { E(-6, py + 4, 1.8, 4, 'rgba(255,255,255,.22)'); line(`M-10 ${py + (heavy ? 6 : 11)}L2 ${py + (heavy ? 6 : 11)}`, era >= 5 ? GOLD : '#f3ead2', 1.1); });
    // plataforma, arqueiros e parapeito
    part('M-13-48.6L13.4-48.6L12.4-45L-12-45Z', WOOD, () => line('M-13-47.6L13-47.6', WOOD_L, .8), 1.2);
    if (era >= 5) {   // toldo de linho em dois esteios, atrás dos arqueiros
      stick(-11, -48, -11, -71, 1.3, WOOD); stick(11, -48, 11, -71, 1.3, WOOD);
    }
    archer(-7, -50.6, pull, aim, color, .8); archer(1, -50.6, pull, aim, color, .8); archer(8, -50.6, pull, aim, color, .8);
    if (era >= 5) part('M-14-71.6C-6-74.4 6-74.4 14-71.6L14-68.4C6-70.6-6-70.6-14-68.4Z', LINEN, () => { for (let x = -11; x <= 11; x += 5.5) line(`M${x}-76L${x}-66`, color, 2); line('M-14-69.2C-6-71.4 6-71.4 14-69.2', GOLD, 1.1); }, 1.2);
    // parapeito: tábuas com escudos; a reforçada tem merlões de bronze arredondados
    part('M-13.6-55.6L13.8-55.6L13.2-48.4L-13-48.4Z', heavy ? '#a9794a' : WOOD_L, () => { fill('M4-56L15-56L15-48L4-48Z', 'rgba(60,32,10,.28)'); if (near) for (let x = -10; x < 13; x += 3.4) line(`M${x}-56L${x}-48`, WOOD_D, .55); }, 1.2);
    line('M-14-55.6L14.2-55.6', OUT, 2.6); line('M-14-55.6L14.2-55.6', era >= 5 ? GOLD : heavy ? BRONZE : WOOD_L, 1.5);
    for (const x of [-8.4, 0, 8.4]) part(`M${x - 3} -54.4L${x + 3} -54.4C${x + 3}-50 ${x + 1.8}-47.6 ${x}-46.6C${x - 1.8}-47.6 ${x - 3}-50 ${x - 3}-54.4Z`, x === 0 ? (heavy ? BRONZE : '#f0e2c4') : color, () => { dot(x, -51.4, 1.1, x === 0 ? color : GOLD); }, .9);
    // viga de baixo
    part('M-16-10.4L16-10.4L16-7L-16-7Z', WOOD, () => line('M-16-9.4L16-9.4', WOOD_L, .8), 1.2);
    if (era >= 5) { line('M-10.6-45L-14-10.4', GOLD, 1.1); line('M10.6-45L14-10.4', GOLD, 1.1); }
  });
  at(-12, -7, 0, () => wheel(turn, false)); at(10, -7, 0, () => wheel(turn, false));
  dr.ctx.restore();
}
