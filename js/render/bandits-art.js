// =====================================================================
// ARTE DOS BANDIDOS que guardam as relíquias raras: seis figuras, sem cor de time.
// Mesmo corpo, passo e golpe das tropas (units-art.js); a silhueta diz quem é:
//   salteador (machado de duas mãos) · gatuno (capuz e dois punhais) · mateiro (arqueiro de capa verde)
//   brutamontes (grande, clava de cravos) · desertor (lança e escudo rachado) · mascarado (chapéu largo e besta)
// Nenhuma peça grande azul ou vermelha no guardião: essas cores são dos times (e só aparecem no recrutado).
// =====================================================================
import { G, cam } from '../state.js';
import { ctx, canvas, ellipse, style } from './draw.js';
import { drawCached } from './cache.js';
import { TAU, dot, fill, line, at } from './fauna-art.js';
import { OUT, SKIN, STEEL, STEEL_DK, EDGE, MAIL, WOOD, WOOD_LT, LEATHER, TORSO, TUNIC, near, setNear, tint, lerp, clamp, ease, part, stick, stride, humanLeg, arm, blow, slash, bow, sobreOmbro, grip } from './units-art.js';

const FACE = 'M-2.7-.8C-2.6-3-.8-3.9.8-3.8C2.5-3.6 3.3-2.2 3.2-.8L4 .5C4 .9 3.6 1.1 3.2 1.1C3.2 2.5 2.2 3.4 1 3.3C-1.2 3.2-2.8 1.5-2.7-.8Z';
// Recrutado (js/rendicao.js): uma peça de pano ou couro de cada um passa para a cor do time; guardião sem dono fica como é
let own = null;
const T = (c, k = 1) => own ? tint(own, k) : c;
const TAN = '#c98f63', PALE = '#e2b48c', RUST = '#a5683f', IRON = '#8d8f92';
// rosto: sobrancelha baixa (cara de poucos amigos)
function head(skin, brow = '#2f1d12') {
  part(FACE, skin, near && (() => ellipse(-1.6, 1.4, 1.9, 2.6, 'rgba(120,62,34,.35)')));
  dot(2, -0.4, 0.55, '#1d110a'); line('M.9-1.7L3-1.1', brow, 0.75);
}
const belt = (c = LEATHER, buckle = '#b98f45') => { line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', OUT, 2.2); line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', c, 1.4); dot(1.6, -0.7, 0.8, buckle); };
const patch = (x, y, c) => { if (near) at(x, y, 0.2, () => { fill('M-1.3-1.2L1.3-1L1.1 1.3L-1.2 1.1Z', c); line('M-1.3-1.2L1.3-1L1.1 1.3L-1.2 1.1Z', 'rgba(40,24,14,.65)', 0.35); }); };

// Golpe de cima para baixo: onde está a mão e o ângulo da arma
function chop(b, g) {
  const v = b.v;
  return { ang: v > 0 ? lerp(-0.5, 1.75, v) : lerp(-0.2, -0.95, -v) + g.sw * 0.06, hx: v > 0 ? lerp(-3.4, 4.6, v) : lerp(-4.6, -4.4, -v) + g.sw * 0.6, hy: v > 0 ? lerp(-13, -6.6, v) : lerp(-3.4, -12.4, -v) };
}
function lunge(g, b, u) {   // corpo vai junto com o golpe
  const l = Math.max(0, b.v) * 2.2;
  if (!u.walking && b.v) { g.f = [1.5 + l * 1.1, 0]; g.n = [-1.1 - Math.abs(b.v) * 1.6, 0]; g.y += Math.max(0, b.v) * 0.7; }
  return l;
}
const legs = (g, c, boot) => { humanLeg(true, g, tint(c, 0.7), tint(boot, 0.8)); humanLeg(false, g, c, boot); };

// ---------- 1. Salteador: barba cheia, colete de pele, machado de duas mãos ----------
function raider(u) {
  const g = stride(u), b = blow(u), l = lunge(g, b, u), sleeve = '#b7a27a';
  legs(g, '#5a4a38', '#3b2a1c');
  at(l, g.y, (u.walking ? 0.06 : 0) + b.v * 0.14, () => {
    const c = chop(b, g), rest = !b.v;
    const hx = rest ? 5 + g.sw * 0.5 : c.hx, hy = rest ? -2.4 : c.hy, ang = rest ? 0.34 : c.ang;   // parado: machado em pé na frente, sem tampar o rosto
    arm(3.2, -7.8, hx + Math.sin(ang) * 4.4, hy - Math.cos(ang) * 4.4, 1, tint(sleeve, 0.78), TAN);
    part(TUNIC, sleeve, () => { ellipse(4.6, -2, 1.7, 8, '#8c7850'); patch(-1.6, 1.6, '#8a7248'); patch(2.4, 2.4, '#99835a'); });
    // colete de pele, com a barra em pontas
    part('M-4.1-8C-3.2-9.8-1.6-10.2-.4-9.8L.4-1L-.6 1.4L-1.8.4L-2.8 1.8L-4.4.6C-4-2-4.8-5.4-4.1-8Z', '#6b4527', near && (() => line('M-3.4-7L-3.8-5.6M-1.8-7.4L-2.2-5.8M-3.2-4L-3.6-2.6M-1.4-4.2L-1.8-2.8M-2.6-1.2L-2.8.2M-1-1.6L-1.2-.2', '#97683d', 0.6)));
    part('M1.6-9.9C3.4-9.6 4.6-8.6 4.8-7C5-4.6 4.6-2 4.4.6L3.4 1.6L2.4.4C2-3 1.8-7 1.6-9.9Z', '#553620');
    belt('#3f2a1a');
    const cabeca = () => at(0.9, -13, b.v * -0.05, () => {
      head(TAN);
      part('M-2.4.4C-1 1 1.8.9 3.8.7C4.2 3 3 6.2.8 7C-1.6 6.2-3 3.4-2.4.4Z', '#2c1c14', near && (() => line('M-.4 2.4L.2 5.6M1.4 2.2L1.2 5.8M2.8 2L2 4.8', '#5b3c28', 0.5)));
      line('M1.6 1.5L3 1.4', '#8c4a3a', 0.6);
      part('M3.3-1.9C2.8-4.8.4-5.5-1.4-4.9C-3.6-4.2-3.9-1.9-3.2-.2C-2.8-1.4-1.6-2.2 3.3-1.9Z', T('#c9973c'), () => { ellipse(-1, -4.6, 2.4, 0.9, T('#e6bd66', 1.3)); if (near) for (const [x, y] of [[-2, -3], [0, -3.6], [1.8, -3]]) dot(x, y, 0.4, T('#7c5418', 1.7)); });   // lenço ocre
      part('M-3.2-1C-4.8-.8-6 .4-6.4 2C-5 1.6-4 1.4-3-.2Z', T('#c9973c'), null, 0.8);
    });
    cabeca();
    arm(-2.6, -7.6, hx, hy, 1, sleeve, TAN);
    sobreOmbro(-2.6, -7.6, cabeca);
    // ombro de pele
    part('M-5.4-6.2C-5.6-8.8-3.8-10.2-1.8-9.9C-.2-9.6.4-8.2.2-6.8L-1-5.8L-2-6.6L-3.2-5.4L-4.2-6.4Z', '#7d5230', () => ellipse(-2.9, -9, 1.6, 0.8, '#a87646'));
    at(hx, hy, ang, axe);
    grip(hx, hy, TAN); grip(hx + Math.sin(ang) * 4.4, hy - Math.cos(ang) * 4.4, TAN);
  });
}
function axe() {
  stick(0, 6, 0, -12, 1.35, WOOD_LT);
  part('M-.7-12.4L1-12.6C3-13.4 5-14.8 6.4-16.6C7.8-13 7.8-8 6.4-4.6C5-6.4 3-7.6 1-8L-.7-8Z', IRON, () => { ellipse(1.4, -10, 1.6, 4, '#6a6d70'); line('M6.4-16.6C7.8-13 7.8-8 6.4-4.6', EDGE, 1.4); if (near) line('M6.8-11.6L5.4-11.2', '#5a5d60', 0.6); });
  part('M-.8-12L-3.4-11.6L-3.4-8.8L-.8-8.4Z', '#6a6d70');
}

// ---------- 2. Gatuno: capuz, rosto coberto, dois punhais ----------
function sneak(u) {
  const g = stride(u), b = blow(u), l = lunge(g, b, u) * 1.5, coat = '#5b5166', sleeve = '#4b4356';
  g.y += u.walking ? 0.6 : 0.9;   // anda agachado
  legs(g, '#3f3a40', '#2b211c');
  at(l, g.y, 0.13 + b.v * 0.16, () => {
    const v = b.v, fx = v > 0 ? 8.2 : 6 + g.sw * 1.6, fy = v > 0 ? -5.4 : -5;
    arm(3.2, -7.6, fx, fy, 1, tint(sleeve, 0.8), LEATHER); at(fx, fy, v > 0 ? 1.4 : 0.85, dagger);
    part('M-3.6-8.4C-5.4-4-6.6.4-8.2 3.6L-5.8 3.2L-4.8 5L-3 3.6L-1.4 4.6C-1.8.4-1.6-4-1-8.6Z', '#453d50', near && (() => line('M-4-5L-5.6 2.8M-2.6-4L-3 3', '#332d3c', 0.6)));   // capa curta rasgada
    part(TUNIC, coat, () => { ellipse(-1.8, -8, 2.8, 1.8, '#7b6f8a'); ellipse(4.6, -2, 1.6, 8, '#3f3848'); patch(1.8, 2, '#76698a'); });
    line('M-3.4-8.2L3.7-2', OUT, 1.9); line('M-3.4-8.2L3.7-2', LEATHER, 1.2);
    belt('#2f2119'); at(-2, 0.6, 0.1, () => part('M-1.4-.6L1.4-.6L1.6 2.4C.6 3.2-.8 3.2-1.6 2.4Z', '#a8843f', near && (() => dot(0, 0.6, 0.4, '#5c4417'))));   // bolsa roubada
    const cabeca = () => at(1.1, -12.8, -0.06, () => {
      head(PALE);
      part('M-1.6.4C.4 .9 2.4.9 4.1.4C3.9 2.6 2.6 4 1 4C-.8 3.9-1.8 2.2-1.6.4Z', '#2f2a35', null, 0.7);   // pano no rosto
      part('M3.3-2.4C2.6-5 .4-5.9-1.6-5.2C-4-4.4-5-1.8-4.7 .8C-4.5 2.8-5 4-5.4 5.2C-3 6 .6 5.8 2.6 4.8C1.2 3.9 0 3-.3 1.4C-.8-.4.4-2 3.3-2.4Z', T(coat), () => { ellipse(-1.2, -4.6, 3, 1.1, T('#7b6f8a', 1.28)); ellipse(-4, 2.4, 1.5, 3, T('#3f3848', 0.7)); });
      part('M-3.4-3.6C-5.4-4.2-7-3.6-8-2.2C-6.4-2-5-1.4-4.2-.4Z', T(coat), null, 0.8);   // ponta caída do capuz
    });
    cabeca();
    const c = chop(b, g), hx = v ? c.hx : -5 - g.sw * 1.6, hy = v ? c.hy + 1 : -1, ang = v ? c.ang : 3.75;   // o de perto fica virado para trás
    if (v > 0) at(-0.6, -7.4, 0, () => slash(b.p, 14, -1.75, 0.2));
    arm(-2.6, -7.4, hx, hy, 1, sleeve, LEATHER); sobreOmbro(-2.6, -7.4, cabeca);
    at(hx, hy, ang, dagger); grip(hx, hy, LEATHER);
  });
}
function dagger() {
  part('M-1.1-1.2L-1-7.2L.2-10.4L1.2-7L1.1-1.2Z', STEEL, () => line('M-.7-1.4L-.6-7.6', EDGE, 0.7));
  line('M-2-1.1L2-1.1', OUT, 2); line('M-2-1.1L2-1.1', '#8b7340', 1.1); line('M0-.4L0 2', OUT, 2); line('M0-.4L0 2', LEATHER, 1.1);
}

// ---------- 3. Mateiro: arqueiro de capa verde com folhas ----------
const CLOAK = '#5d7036', CLOAK_HI = '#84994e', CLOAK_LO = '#3f4d25';
function woodsman(u) {
  const g = stride(u), fight = u.state === 'attack' && !u.walking, shot = u.attackAnim > 0, pull = fight && !shot ? ease(clamp(1.15 - u.cooldown / 1.4)) : 0, aim = fight || shot;
  if (aim) { g.f = [3.2, 0]; g.n = [-2.6, 0]; g.y += 0.5; }
  legs(g, '#6b5a3c', '#46331f');
  at(0, g.y, aim ? -0.05 : u.walking ? 0.05 : 0, () => {
    const bx = aim ? 9.6 : 7 + g.sw * 0.4, by = aim ? -8.8 : -3.4, nx = lerp(bx - 1.7, 1.6, pull);
    part('M-3.4-8.8C-5.4-4-6.6 1.4-7.4 6L-5.4 5L-4.4 7L-2.8 5.4L-1.2 6.6L-.4 4.4C-.6 0-.4-4.4 0-9Z', CLOAK, () => { ellipse(-4.6, -2, 1.4, 6, CLOAK_HI); if (near) line('M-3-5L-4 5M-1.6-4L-1.8 5', CLOAK_LO, 0.6); });
    at(-4.8, -5.2, -0.42, () => { line('M-1-6.4L-1.4-9.4M.4-6.4L.4-9.8M1.4-6.4L2-9', '#e9e0c4', 1); part('M-1.7-6.6L1.9-6.6L1.5 3.6L-1.3 3.6Z', '#5a3d25', () => line('M-2-5.2L2-5.2M-2 1.8L2 1.8', '#93683f', 0.8)); });
    arm(3.2, -7.8, bx, by, aim ? 0.6 : 1, '#8f7a4e', TAN);
    part(TUNIC, '#a78f5c', () => { ellipse(-1.8, -8, 2.8, 1.8, '#c7b07c'); ellipse(4.6, -2, 1.6, 8, '#7d6a40'); patch(1.4, 2.2, '#7d6a40'); });
    belt('#46331f');
    const gola = () => part('M-5-5.8C-4.8-8.8-2.8-10.4.4-10.4C3.4-10.3 5-8.8 5.4-6.2L4-6.6L3-5L1.4-6.2L0-4.6L-1.6-6L-3.2-4.6Z', T(CLOAK), () => { ellipse(-1.8, -9, 3, 1.3, T(CLOAK_HI, 1.28)); ellipse(5, -6.4, 1.4, 3, T(CLOAK_LO, 0.7)); });   // gola em pontas, como folhas
    gola();
    const cabeca = () => at(0.9, -13, 0, () => {
      head(TAN);
      part('M-.8 1.2C.8 1.8 2.4 1.7 3.7 1.2C3.8 2.8 2.8 4.4 1 4.6C-.4 4.4-1 2.8-.8 1.2Z', '#7a5230', null, 0.6);
      part('M3.2-2.5C2.6-5 .4-5.9-1.6-5.2C-4-4.4-4.8-1.8-4.5.8C-4.4 2.6-4.8 3.6-5.2 4.8C-2.6 5.8 1.4 5.6 3.6 4.7C2.2 3.8.8 3.1.2 1.5C-.3-.3.5-2.1 3.2-2.5Z', T(CLOAK), () => { ellipse(-1.2, -4.6, 3, 1.1, T(CLOAK_HI, 1.28)); ellipse(-3.8, 2.6, 1.5, 3, T(CLOAK_LO, 0.7)); });
      for (const [x, y, r] of [[-2.6, -5.2, -0.9], [-4.4, -3.2, -1.5], [-.4, -5.8, -0.4]]) at(x, y, r, () => part('M0 0C1.6-1 1.6-3 0-4.4C-1.6-3-1.6-1 0 0Z', '#93a94f', near && (() => line('M0-.4L0-3.6', CLOAK_LO, 0.4)), 0.7));   // folhas no capuz
    });
    cabeca();
    if (aim) arm(-2.4, -7.6, shot ? -1.6 : nx - 0.4, shot ? -9.4 : by, 1, '#a78f5c', TAN); else arm(-2.6, -7.6, -3.8 - g.sw * 1.8, 0.4, 1, '#a78f5c', TAN);
    sobreOmbro(-2.6, -7.6, () => { gola(); cabeca(); });
    if (shot) grip(-1.6, -9.4, TAN);
    at(bx, by, aim ? 0 : 0.32, () => bow(9.8, pull, aim ? [nx - bx, 0] : [-1.6, 0]));
    dot(bx, by, 1.4, OUT); dot(bx, by, 1.05, LEATHER);
    if (pull > 0.1) { stick(nx, by, nx + 10.4, by, 0.5, '#d8c08a'); at(nx, by, 0, () => part('M10.4-1.2L13.4 0L10.4 1.2Z', STEEL, null, 0.7)); grip(nx - 0.4, by, TAN); }
  });
}

// ---------- 4. Brutamontes: maior que todos, peito nu, clava de cravos ----------
function brute(u) {
  const g = stride(u), b = blow(u), l = lunge(g, b, u), S = '#d29a70', S_DK = '#a56d47';
  ctx.scale(1.26, 1.26);
  legs(g, '#6f5a42', '#3a281b');
  at(l, g.y, (u.walking ? 0.05 : 0) + b.v * 0.12, () => {
    const c = chop(b, g), rest = !b.v;
    arm(3.8, -7.6, 5.6 + g.sw * 1.8, -1.2, 1, S_DK, S_DK, 1.75);
    // tronco largo com barriga
    part('M-4.9-7.4C-4.4-9.6-2-10.2.4-10.2C3-10.2 5-9.2 5.4-7.2C5.8-5.4 6.4-3.4 6-1.4C5.4.2-3.4.4-4.4-.8C-4.8-3-5.4-5.2-4.9-7.4Z', S, () => {
      ellipse(-2, -8.4, 3, 1.6, '#eab98f'); ellipse(6, -3, 1.6, 5, S_DK); if (near) { line('M-1.8-5.8C-.4-5 1.4-5 3-5.8M.8-8.4L.7-5.4', S_DK, 0.6); line('M3.4-3.6L5-2.2', '#8c4a3a', 0.6); dot(1.8, -2.2, 0.4, S_DK); }
    });
    part('M-4.6-1.4C-2-.4 3.4-.4 6.1-1.8C6.6.8 6.4 2.6 6.2 4.2L4.4 3.2L3 4.8L1.2 3.4L-.6 5L-2.4 3.4L-4.6 4.6C-5 2.4-5 .6-4.6-1.4Z', T('#6d4a2c'), near && (() => line('M-3 .6L-3.2 2.6M0 1L0 3M3 .8L3.4 2.8', T('#97683d', 1.3), 0.6)));   // saiote de pele
    line('M-4.7-1.3C-2-.3 3.4-.3 6.1-1.7', OUT, 2.4); line('M-4.7-1.3C-2-.3 3.4-.3 6.1-1.7', '#3f2a1a', 1.6); dot(2.2, -0.6, 1.3, OUT); dot(2.2, -0.6, 0.95, IRON);
    line('M-4.2-8.8L5.6-2', OUT, own ? 3.2 : 2.2); line('M-4.2-8.8L5.6-2', T('#4d331f'), own ? 2.4 : 1.4); if (near) for (const [x, y] of [[-2, -7.3], [0.6, -5.5], [3.2, -3.7]]) dot(x, y, 0.5, '#c2a35c');
    at(1.1, -12.9, b.v * -0.05, () => {
      head(S);
      part('M-1.4.6C.4 1.4 2.2 1.3 3.9.8C4.4 3.2 3.4 5.4 1.8 6.6C1 6 .6 6 0 6.4C-1.4 5-2 2.8-1.4.6Z', '#a8562a', near && (() => line('M.6 2.6L.8 5M2.4 2.4L2 5', '#d17f45', 0.5)));
      line('M1.8 1.6L3.1 1.5', '#6e2f22', 0.6); if (near) line('M-.6-3L.6-.6', '#a0583f', 0.6);   // cicatriz
      ellipse(-0.6, -2.8, 1.1, 0.6, '#f0c6a0'); dot(-1.6, 0.8, 0.95, OUT); dot(-1.6, 0.8, 0.65, S); dot(-1.5, 2, 0.6, '#d9b04a');   // orelha com argola
    });
    const hx = rest ? -4.6 + g.sw * 0.6 : c.hx, hy = rest ? -2.4 : c.hy, ang = rest ? -0.5 : c.ang;
    if (b.v > 0) at(-0.6, -7.4, 0, () => slash(b.p, 20, -1.75, 0.2));
    arm(-3.4, -7.4, hx, hy, 1, S, S, 1.9);
    part('M-5.9-5.6C-6-8.4-4.2-10-2-9.8C-.4-9.5.2-8.2 0-6.6C-1.8-5.4-4.2-5-5.9-5.6Z', '#6a6d70', () => ellipse(-3.4, -8.8, 1.6, 0.9, '#a5a9ad'));   // ombreira de ferro
    part('M-4.6-8.8L-5.4-11.6L-3-9.7Z', STEEL, null, 0.8);
    at(hx, hy, ang, club); grip(hx, hy, S);
  });
}
function club() {
  part('M-.8 3.4L-1-3C-2.2-6-2.8-9.6-2.6-13C-1.6-15.2 1.8-15.2 2.8-13C3-9.4 2.2-6 1-3L.8 3.4Z', WOOD, () => { ellipse(-1.2, -11, 0.9, 4, '#a97c4c'); if (near) line('M.8-13L.6-6M-.4-9L-.4-3', '#4d331f', 0.5); });
  for (const [x, y, dx, dy] of [[-2.5, -12, -2.2, -0.8], [2.7, -12, 2.2, -0.8], [-2.3, -8.6, -2.2, 0], [2.4, -8.6, 2.2, 0], [0, -14.6, 0, -2.4]]) { line(`M${x} ${y}L${x + dx} ${y + dy}`, OUT, 1.9); line(`M${x} ${y}L${x + dx} ${y + dy}`, EDGE, 1); }
  line('M-2.3-6.2L2.2-6.2', OUT, 2); line('M-2.3-6.2L2.2-6.2', IRON, 1.2);
}

// ---------- 5. Desertor: elmo enferrujado, gambesão rasgado, lança e escudo rachado ----------
function deserter(u) {
  const g = stride(u), b = blow(u), l = lunge(g, b, u), sleeve = '#a2947a';
  legs(g, '#5f5a50', '#3b2d22');
  at(l, g.y, (u.walking ? 0.05 : 0) + b.v * 0.13, () => {
    const sx = 6.6 - Math.min(0, b.v) * 0.6 - Math.max(0, b.v) * 1.6, sy = -4.2 + g.sw * 0.4;
    arm(3.4, -7.8, sx - 1, sy, 1, tint(sleeve, 0.75), LEATHER);
    part('M-3.9-7.6C-3.4-9.3-1.6-9.9.4-9.9C2.6-9.9 4.2-9 4.5-7.4C4.8-5 4-2.8 3.9-1.2C4.4.6 4.9 1.8 5.2 3L3.6 4.8L2.4 3L.8 5.2L-.6 3.4L-2.4 5L-3.2 3L-4.9 3.6C-4.6 1.8-4 .4-3.7-1.2C-4-3-4.4-5.4-3.9-7.6Z', '#b3a487', () => { ellipse(4.6, -2, 1.7, 8, '#83765c'); if (near) line('M-2.6-9L-3.2 3.4M-.8-9.6L-1.2 4M1.2-9.6L1 4M3-9L3.2 3', '#83765c', 0.5); patch(-1.8, 1.4, '#6d6a60'); });
    part('M-3.8-7.6C-3.3-9.2-1.4-9.8.4-9.8C2.6-9.8 4-8.8 4.4-7.4C4.4-6 4.2-5 3.8-4.2L2.4-5L1.2-3.4L-.4-4.6L-2-3.2L-3.8-4.6Z', '#858077', near && (() => line('M-4-8L5-8M-4-6.8L5-6.8M-4-5.6L5-5.6M-4-4.4L4-4.4', RUST, 0.45)));   // resto de malha com ferrugem
    belt('#4b3526');
    const cabeca = () => at(0.9, -13, b.v * -0.06, () => {
      head(PALE); if (near) for (const [x, y] of [[0.4, 1.8], [1.4, 2.4], [2.4, 2], [0, 0.8], [1.8, 1.4]]) dot(x, y, 0.28, '#7a5a44');   // barba por fazer
      fill(HAIR_BACK, '#4b382a');
      part('M-3.1-2.2C-3-5-1-6.6.6-6.5C2.4-6.4 3.6-4.8 3.6-2.2Z', '#9a8574', () => { ellipse(3, -3.6, 1.7, 3, '#6e5a4c'); ellipse(-1.2, -4.8, 1, 1, '#c5b5a6'); fill('M.2-6.6L1.8-4.6L.8-3L2.6-2L3.8-4Z', RUST); });
      part('M-5.4-1C-3.8-2.9 4.2-3.2 6.2-1.6L5-.9L4.2-1.4L3-.5C.4-.3-3.6-.3-5.4-1Z', '#8f7a69', () => { ellipse(-3, -1, 1.8, 0.8, RUST); });
    });
    cabeca();
    at(sx, sy, 0.08 + g.sw * 0.03, brokenShield);
    const v = b.v, hit = v !== 0, r = Math.max(0, v), k = Math.max(0, -v), hx = hit ? 1 + r * 5.4 - k * 5 : -5.2 + g.sw * 0.5, hy = hit ? -5.6 : -3.2;
    arm(-2.6, -7.6, hx, hy, 1, sleeve, LEATHER);
    sobreOmbro(-2.6, -7.6, cabeca);
    at(hx, hy, hit ? 1.5 : 0.05 + g.sw * 0.02, () => {
      stick(0, 12, 0, -19, 1.15, WOOD); part('M-.8-18.4L-2.1-21.4L-.3-26.6L2-22L.7-18.4Z', IRON, () => { fill('M0-27L.2-18L3-18L3-24Z', '#6a6d70'); ellipse(-0.8, -20.6, 0.8, 1.2, RUST); });
      if (near) line('M-.9-15.4L.9-15M-.9-16.6L.9-16.2M-.9-17.6L.9-17.2', '#d8c08a', 0.7); part('M.4-16.4C2.4-16 3.4-14 2.8-11.6L1.8-12.8L1-11.4Z', T('#c9b48a'), null, 0.6);   // trapo amarrado
    });
    grip(hx, hy, LEATHER);
  });
}
const HAIR_BACK = 'M2.6-2.6C1.6-4.6-1.2-4.8-2.5-3.2C-3.8-1.6-3.8 1-3 3.2C-1.8 2.6-1.2 1-1.1-.2C-.4-.8 0-1.6 .1-2.4C1-2 1.8-2.2 2.6-2.6Z';
function brokenShield() {   // falta um pedaço em cima, tábuas à mostra
  const d = 'M-4.8-.6C-4.6-3.8-3-5.6-1.2-5.9L-.2-3.6L1-4.6L1.8-2.8L4-3.8C4.8-1.4 4.8 1.6 3.6 3.8C2 6.6-2 6.6-3.8 3.6C-4.6 2.2-4.9.8-4.8-.6Z';
  part(d, WOOD_LT, () => { if (own) fill('M-6-7L6-7L6 8L-6 8Z', own); fill('M-4-5L-2-6L-2 7L-4.4 5Z', T('#c0935f', 1.25)); fill('M2-6L5-4L5 5L2 7Z', T('#83592f', 0.72)); line('M-2-6L-2 7M.2-5L.2 7M2.2-5L2.2 7', '#5e3f24', 0.7); line('M-3.8 1.8L-1.4-1.6L-.4 1.2L2.6-1.2', '#4a2f1a', 0.8); }, 1.4);
  dot(0.1, 0.8, 1.6, OUT); dot(0.1, 0.8, 1.2, RUST); dot(-0.2, 0.4, 0.5, '#d29a70');
}

// ---------- 6. Mascarado: chapéu largo, lenço no rosto, casacão e besta ----------
function masked(u) {
  const g = stride(u), fight = u.state === 'attack' && !u.walking, shot = u.attackAnim > 0, aim = shot || (fight && u.cooldown < 0.9), load = fight && !aim;
  const coat = '#7b5a3a', hi = '#a07a52', lo = '#54391f';
  if (fight || shot) { g.f = [2.8, 0]; g.n = [-2.4, 0]; g.y += 0.4; }
  legs(g, '#4a4038', '#2e2119');
  at(shot ? -0.6 : 0, g.y, aim ? 0.02 : u.walking ? 0.05 : 0, () => {
    const hx = aim ? 7.6 : load ? 5 : 5.4, hy = aim ? -8.4 : load ? -1.6 : -4.2, ang = aim ? 0 : load ? 0.75 : -0.55;
    arm(3.2, -7.8, hx, hy, 1, lo, LEATHER);
    // casacão aberto até o joelho
    part('M-4.1-7.6C-3.6-9.4-1.6-10 .4-10C2.8-9.9 4.4-9 4.7-7.4C5-4.6 4.4-2.6 4.4-1C5.2 1.6 5.8 4 6 6.4C4.4 7.2 3 7.4 2 7.2L1-.6L-.6 7.4C-3 7.6-5 7.2-6.2 6.4C-5.6 3.6-4.6 1-4-1.2C-4.2-3-4.6-5.4-4.1-7.6Z', coat, () => { ellipse(-2, -8.4, 3, 1.8, hi); ellipse(-4.4, 2, 1.2, 5, hi); ellipse(5.4, 0, 1.6, 9, lo); if (near) line('M-2.6 1L-3.6 6.6M3 1L4 6.4', lo, 0.6); });
    if (near) for (const y of [-7, -5, -3]) dot(1, y, 0.5, '#d9b04a');
    belt('#33231a'); at(-2.8, 1, 0.1, () => { part('M-1.6-1L1.6-1L1.3 3.4L-1.3 3.4Z', '#4d331f'); line('M-.8-1.2L-.8-3M.6-1.2L.6-3.2', '#e0cfa4', 0.9); });   // virotes na cinta
    const cabeca = () => at(0.9, -13, aim ? 0.06 : 0, () => {
      head(TAN);
      fill(HAIR_BACK, '#2f2018');
      part('M-2.4.1C0 .8 2.4.7 4.2.2C4 2.8 2.6 4.4 1 5C-1 4.4-2.4 2.6-2.4.1Z', T('#d9c9a0'), () => { ellipse(-1, 1, 1.4, 0.8, T('#f2e7c8', 1.3)); line('M.6 1.4L1 4.4M2.4 1.2L2 3.6', '#9c8a60', 0.5); }, 0.8);
      part('M-2.4.2C-3.8.4-5.2 1.6-5.6 3.2C-4.2 3-3 2.4-2.2 1.4Z', T('#d9c9a0'), null, 0.8);
      part('M-3.2-2C-3.4-5.4-2-6.8.4-6.6C1.4-7 2.4-6.6 3-5.6C3.6-4.6 3.7-3.4 3.6-2.2Z', '#3f3128', () => { ellipse(-1, -5.8, 2.2, 1.1, '#6a5546'); });
      part('M-7.2-2.4C-5-3.6-3.4-3-.4-2.7C3-2.5 5.2-3.2 7.8-1.4C5.6-.2 3-.4.2-.8C-2.8-1.2-5-1-7.2-2.4Z', '#352820', () => line('M-7-2.4C-5-3.4-3.4-2.8-.4-2.5C3-2.3 5.2-3 7.6-1.5', '#6a5546', 0.7));
      line('M-3.1-3C-1-2.4 1.8-2.5 3.6-3', '#c9973c', 1);
    });
    cabeca();
    const tx = aim ? 0.2 : 1.3, ty = aim ? -7.4 : load ? -2.6 : -1.5;
    arm(-2.4, -7.6, tx, ty, 1, coat, LEATHER); sobreOmbro(-2.4, -7.6, cabeca);
    at(hx, hy, ang, () => crossbow(!shot && (!fight || aim)));
    grip(tx, ty, LEATHER); grip(hx, hy, LEATHER);
  });
}
function crossbow(ready) {
  stick(-8.4, 0.4, 7.4, 0, 2, WOOD); part('M-10 2.8L-9-.8L-6-.6L-6 1.6Z', '#5a3d25');
  const c = 'M4.4-7.4C7.2-4.6 7.6-2 7.4 0C7.6 2 7.2 4.6 4.4 7.4'; line(c, OUT, 2.6); line(c, WOOD_LT, 1.6);
  line(ready ? 'M4.4-7.4L-1.6 0L4.4 7.4' : 'M4.4-7.4L4.4 7.4', '#f1ead8', 0.6);
  if (ready) { line('M-1.6-.8L10-.8', OUT, 1.4); line('M-1.6-.8L10-.8', '#e0cfa4', 0.8); part('M9.6-2L13-.8L9.6.4Z', STEEL, null, 0.7); }
}

// ---------- tabela e quadro em cache ----------
export const BANDITS = {
  raider: { name: 'Salteador', art: raider }, sneak: { name: 'Gatuno', art: sneak }, woodsman: { name: 'Mateiro', art: woodsman, rng: true },
  brute: { name: 'Brutamontes', art: brute, big: 1.26 }, deserter: { name: 'Desertor', art: deserter }, masked: { name: 'Mascarado', art: masked, rng: true },
};
const STEPS = 12, V = 2.07, frac = v => v - Math.floor(v);
// u = { type, id, face, walking, state, attackAnim, cooldown }; (sx, sy) = pé na tela; `color` = cor do time, só no recrutado
export function drawBandit(u, sx, sy, color = null) {
  const B = BANDITS[u.type], z = cam.zoom, k = u.walking ? Math.floor(frac(G.time * V + u.id * 0.16) * STEPS) : 0, side = u.face < 0 ? -1 : 1;
  const f = { id: 0, walking: !!u.walking, state: u.state, attackAnim: 0, cooldown: 9 };
  if (u.attackAnim > 0) f.attackAnim = Math.ceil(Math.min(1, u.attackAnim / 0.3) * 8) / 8 * 0.3 - 0.01;
  else if (u.state === 'attack' && !u.walking) { const q = B.rng ? 0.14 : 0.07; f.cooldown = Math.min(B.rng ? 9 : 0.35, Math.max(0, Math.round((u.cooldown || 0) / q) * q)); }
  const sig = ['bd', u.type, f.walking ? 'w' + k : f.state === 'attack' ? 'a' : '', f.attackAnim.toFixed(2), f.cooldown.toFixed(2), z >= 0.7 ? 1 : 0, color || ''].join('|');
  const figure = () => { const now = G.time; G.time = k / STEPS / V; setNear(z >= 0.7); own = color; ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); B.art(f); ctx.restore(); own = null; G.time = now; };
  ctx.save();
  if (side < 0) { ctx.translate(sx * 2, 0); ctx.scale(-1, 1); }
  if (style.cache && ctx.canvas === canvas) drawCached(sig, '', [sx, sy], [30, 46, 46, 6].map(v => v * (B.big || 1)), figure, undefined, false, true); else figure();
  ctx.restore();
}
