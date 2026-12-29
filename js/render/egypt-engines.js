// Parte 17 do docs/jogo/16: cerco egípcio. Abrigo de sapadores (papel do Aríete) e Torre de assalto
// (papel da Catapulta). Mesma assinatura das máquinas de units-art.js: (u, cor, era), pé em (0,0), virado para a direita.
// Aprovados pelo Gabriel em 28/12 (v0.193.0). Quem chama é drawRam e drawEngine (units-art.js), no lado Egito.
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
const HULL = 'M-19-8C-19.6-20-12-29.4-1-29.6C9-29.8 15.6-25 17.4-18C18-15 18-11 17.6-8Z';
const MOUTH = 'M17.6-8C18-11 18-15 17.4-18C16.6-21.4 14.6-24.6 11.4-27C6.6-26 3.6-21 3.4-14L3.6-8Z';
const PESSOA = .72;   // gente na escala das tropas (a máquina é desenhada ampliada)
const FRENTE = 9.6;
function sapper(x, phase, walking, far) {
  const t = walking ? G.time * 2.07 + phase : 0, s = walking ? Math.sin(t * TAU) * 3.6 : 0, lift = walking ? Math.max(0, Math.cos(t * TAU)) * 1.8 : 0, lift2 = walking ? Math.max(0, -Math.cos(t * TAU)) * 1.8 : 0;
  const g = { y: -10.2, f: [1.5 + s, -lift], n: [-1.1 - s, -lift2] };
  at(x, far ? -1.1 : 0, 0, () => { dr.ctx.scale(PESSOA, PESSOA); humanLeg(true, g, tint(TAN, far ? .6 : .72), '#4a2f1a'); humanLeg(false, g, tint(TAN, far ? .72 : 1), far ? '#5d3b22' : '#8a5e38'); part('M-3.6-11.6L3.8-11.6L4.8-6.4L-4.4-6.4Z', far ? '#a8966f' : '#d9caa2', null, .8); });
}
function skin(era, color) {
  if (era >= 5) return part(HULL, BRONZE, () => {
    E(-9, -24, 9, 5, '#e8bb62'); E(11, -13, 8, 9, 'rgba(90,50,10,.35)');
    if (near) for (let r = 0, y = -28; y <= -9; y += 3, r++) for (let x = -19 + (r % 2) * 1.6; x <= 18; x += 3.2) { line(`M${x - 1.6} ${y}C${x - 1.6} ${y + 2.6} ${x + 1.6} ${y + 2.6} ${x + 1.6} ${y}`, '#8a5c1e', .6); dot(x, y + .3, .45, BRONZE_L); }
  }, 1.2);
  if (era === 4) return part(HULL, '#b98752', () => {   // couros de boi malhados, costurados
    E(-12, -20, 5.4, 6.6, '#f0e2c4'); E(-1, -26, 4.2, 3, '#6d4426'); E(5.6, -15, 4.6, 5.4, '#f0e2c4'); E(-7, -10.6, 4, 2.6, '#6d4426'); E(13, -22, 3, 4, '#6d4426'); E(12, -12, 7, 8, 'rgba(70,35,10,.28)');
    if (near) { for (const x of [-8.5, 2]) line(`M${x}-29C${x - 2}-22 ${x + 1}-15 ${x - 1}-9`, '#4a2a18', .7); for (let y = -26; y < -9; y += 3.4) { line(`M-10 ${y}L-7.4 ${y + .6}`, '#f0e2c4', .6); line(`M.6 ${y}L3.2 ${y + .6}`, '#4a2a18', .6); } }
  }, 1.2);
  return part(HULL, '#cfae66', () => {   // esteiras de junco amarradas em feixes
    E(-10, -23, 8, 5, '#e6cb86'); E(12, -13, 8, 9, 'rgba(90,55,10,.3)');
    if (near) for (let x = -17; x <= 17; x += 2.6) line(`M${x * .55} -30C${x * .92} -24 ${x} -17 ${x} -8`, '#8f6f32', .55);
    for (const y of [-21.6, -14]) line(`M-21 ${y + 1.4}C-8 ${y - 1.8} 8 ${y - 1.8} 20 ${y + 1.4}`, '#7a5432', 1.5);
  }, 1.2);
}
export function drawSapperShelter(u, color, era) {
  const walking = !!u.walking, jolt = walking ? Math.abs(Math.sin(G.time * 2.07 * TAU)) * .7 : 0, sw = strike(u);
  dr.ctx.save(); dr.ctx.scale(1.5, 1.5); E(1, 0, 23, 4.8, 'rgba(40,25,5,.27)');
  at(0, -jolt, 0, () => {
    part('M-17-19L16-19L17-8L-18-8Z', '#2b1a0e', null, .6);   // sombra por dentro
  });
  sapper(-13.6, 0, walking); sapper(-5.9, .5, walking); sapper(1.8, .25, walking); sapper(FRENTE, .75, walking);
  at(0, -jolt, 0, () => {
    skin(era, color);
    clipped(HULL, () => part(MOUTH, '#241509', null, 1.1));   // a boca não passa da cobertura
    // arco de madeira da boca e varas da armação
    clipped(HULL, () => { line('M3.6-8C3.2-17 6-24.6 11.4-27.4', OUT, 2.6); line('M3.6-8C3.2-17 6-24.6 11.4-27.4', era >= 5 ? GOLD : WOOD_L, 1.4); });   // o aro termina dentro da cobertura
    line(HULL, OUT, .95);
    if (era >= 5) { clipped(HULL, () => { line(HULL, OUT, 4.4); line(HULL, GOLD, 3.2); }); line(HULL, OUT, .95); }
    // Sapadores reais (melhoria da Era V, candidata): crista de ouro colada no alto e escudos baixos do time no flanco
    if (u.heavy) {
      part('M-14-25.4L-12.4-28.6L-10-27.6L-8.4-31L-5.6-29.6L-3-32.6L-.6-30.2L2.6-32.4L4.2-29.6L7.6-31L8.6-27.6L11.4-28L10.8-25.8C6-29 2-29.8-1-29.6C-6-29.6-10.4-28-14-25.4Z', GOLD, null, .8);
      for (const x of [-14.2, -8, -1.8]) part(`M${x - 2.8}-8L${x - 2.8}-13C${x - 2.8}-17.4 ${x + 2.8}-17.4 ${x + 2.8}-13L${x + 2.8}-8Z`, BRONZE_L, () => { dot(x, -12, 2, OUT); dot(x, -12, 1.4, color); }, .95);
    }
    // sapador da frente, dentro da boca, empunhando a vara com as duas mãos
    const h1 = [6.4 + sw * .3, -5.4 - sw * .04], h2 = [.6 + sw * .3, -4.4];
    at(FRENTE, -9, 0, () => {
      dr.ctx.scale(PESSOA, PESSOA);
      arm(3.4, -7.8, h1[0], h1[1], 1, TAN_D, TAN_D);
      torso(); belt(color);
      at(.9, -13, 0, () => { face(); wig(); line('M-3.4-2.2C-1.4-3.6 1.6-3.6 3.6-2.4', color, 1.6); });
      arm(-2.6, -7.6, h2[0], h2[1], 1, TAN, TAN);
    });
    // a vara sai de dentro do abrigo e passa na frente do homem; o cabo de trás some no escuro da boca
    dr.ctx.save(); dr.ctx.beginPath(); dr.ctx.rect(4.7, -60, 90, 70); dr.ctx.clip();
    at(8, -13.2, -.13, () => at(sw, 0, 0, () => {
      stick(-6, 0, 24, 0, 2, WOOD_L); if (near) for (const x of [9, 16]) line(`M${x}-1.2L${x} 1.2`, WOOD_D, 1.1);
      if (era >= 5) {   // cabeça de falcão em bronze
        part('M23-2.8C26.4-4.6 30.6-4 32.4-1.4C33.6.2 33.8 2 32.6 3.2C32 1.8 31 1.6 29.8 2.2C28 3.2 25 3 23 2.6Z', BRONZE, () => { E(27, -2.6, 4, 1.1, BRONZE_L); line('M28.6-.8C28 1 27.2 1.6 25.8 2.2', WOOD_D, .8); });
        dot(29.4, -1.2, .75, OUT);
      } else if (era === 4) part('M23-2.6L27-2.6L32-4L33.4.2L32 4.2L27 2.6L23 2.6Z', BRONZE, () => line('M31.4-3L32.4 0L31.4 3', BRONZE_L, .9));   // cinzel largo
      else part('M23-2.2L26-2.4L33 0L26 2.4L23 2.2Z', BRONZE, () => line('M26-.6L31 0', BRONZE_L, .8));   // ponta
    }));
    dr.ctx.restore();
    at(FRENTE, -9, 0, () => { dr.ctx.scale(PESSOA, PESSOA); grip(h1[0], h1[1], TAN_D); grip(h2[0], h2[1], TAN); });
    // barra de baixo (por onde carregam) e o pano do time
    part('M-20-9.6L18.6-9.6L18.6-6.8L-20-6.8Z', era >= 5 ? '#a9794a' : WOOD, () => line('M-20-8.8L18-8.8', WOOD_L, .7));
    part('M-10.6-25.4C-8-26.4-4.6-26.6-1.8-26.2C-1-22.4-1.2-18.4-1-14.6L-3.4-16L-5.8-14L-8.2-16L-10.4-14.4C-10.2-18-10.2-22-10.6-25.4Z', color, () => { E(-7.6, -22.6, 1.6, 3, 'rgba(255,255,255,.24)'); line('M-11-18L-8.2-19.4L-5.8-17.6L-3.4-19.4L-.8-18', era >= 5 ? GOLD : '#f3ead2', 1.1); }, .95);
  });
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
