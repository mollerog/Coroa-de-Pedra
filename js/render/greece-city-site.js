// Obra, dano e ruína do Armazém e do Pritaneu gregos (só no Debug civilizações). Mesmo método da Casa, do Templo e do Santuário.
import * as K from './build-kit.js';
import * as S from './site-art.js';
import { ctx } from './draw.js';
import { column } from './greece-casa.js';
import { sack } from './greece-store.js';
const { P, scene, shape, pen, beam, oval, tone, lit, stones, soil, lathe, lid, trace, stake, OUT } = K;
const OCHRE = '#ddc59a', STONE = '#bfb29a', WHITE = '#ebe2cc', B3 = '#d2b684', B4 = '#e4d5ae', MARBLE = '#eee4cc';
const ROOF = '#bd7744', THATCH = '#c2a05e', WOOD = '#8a5a30', PALE = '#c69a62', DARK = '#2c1c14', CLAY = '#6f5a3c', MUD = '#c89a66', GOLD = '#e9b93a';
export { MUD, CLAY, PALE, WOOD };
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = s => { s = Math.sin(s * 12.9898) * 43758.5453; return s - Math.floor(s); };

// ---------- peças comuns ----------
const pedra = M => stones(M, 0, M.len, 0, 100, { row: 5, block: 9, all: .55 });
const adobe = M => { for (let z = 4, k = 0; z < 100; z += 4, k++) { pen([M(0, z), M(M.len, z)], 'rgba(95,55,28,.38)', .8); for (let s = k % 2 ? 4 : 9; s < M.len; s += 10) pen([M(s, z - 4), M(s, z)], 'rgba(95,55,28,.32)', .7); } };
const barro = c => (c === OCHRE || c === WHITE ? adobe : pedra);
const cru = c => (c === OCHRE || c === WHITE ? MUD : c);   // em obra o reboco ainda não existe
// parede subindo em degraus: fundo por dentro, depois a frente
export function casca([x0, x1, y0, y1], hi, lo, c, t = .09) {
  const m = cru(c), p = barro(c), n = a => Math.max(3, Math.round(a / .24)), st = (a, p0, p1) => S.steps(n(a), p0, p1, 0), w = x1 - x0, d = y1 - y0;
  shape([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], CLAY, null, 1.2);
  S.course('L', x0, x1, y0 + t, t, st(w, hi, hi), tone(m, .86), p);
  S.course('R', y0 + t, y1, x0 + t, t, st(d, hi, hi), tone(m, .86), p);
  S.course('R', y0, y1, x1, t, st(d, lo, hi), m, p);
  S.course('L', x0, x1, y1, t, st(w, hi, lo), m, p);
}
// vão já aberto, com verga; z0 = altura do piso
export function vao(M, s, z, w, h) {
  shape([M(s - w / 2 - 1.4, z), M(s + w / 2 + 1.4, z), M(s + w / 2 + 1.4, z + h + 1.8), M(s - w / 2 - 1.4, z + h + 1.8)], tone(PALE, lit(M.side)), null, 1.2);
  shape([M(s - w / 2, z), M(s + w / 2, z), M(s + w / 2, z + h), M(s - w / 2, z + h)], DARK, null, .7);
}
// armação de duas águas (axis = direção da cumeeira)
export function tesoura(axis, a0, a1, b0, b1, h, H, k = .8) {
  const Q = (a, b, z) => axis === 'x' ? P(a, b, z) : P(b, a, z), m = (b0 + b1) / 2, n = Math.max(3, Math.round((a1 - a0) / .3)), L = Math.max(1, Math.round(n * k)), A = i => lerp(a0, a1, i / n);
  for (let i = 0; i <= L; i++) beam([Q(A(i), b0 - .07, h - 1), Q(A(i), m, h + H)], 1.6, tone(PALE, .78));
  beam([Q(a0 - .04, m, h + H), Q(A(L) + .04, m, h + H)], 2.4, tone(PALE, 1.1));
  for (let i = 0; i <= L; i++) beam([Q(A(i), b1 + .07, h - 1), Q(A(i), m, h + H)], 1.8, PALE);
}
export function corda(q) {   // marcação: risco no chão, estacas e corda
  trace(q.map(p => P(...p))); ctx.strokeStyle = 'rgba(58,40,24,.75)'; ctx.lineWidth = 5; ctx.stroke();
  const t = i => { const [x, y] = P(...q[i % q.length]); return [x, y - 7]; }, ordem = q.map((p, i) => i).sort((i, j) => q[i][0] + q[i][1] - q[j][0] - q[j][1]);
  stake(...q[ordem[0]], 9, 1.7);
  for (let i = 0; i < q.length; i++) { pen([t(i), t(i + 1)], OUT, 1.7); pen([t(i), t(i + 1)], '#e6cf9c', .9); }
  for (const i of ordem.slice(1)) stake(...q[i], 9, 1.7);
}
function cubo(x, y, z, c) {
  shape([P(x, y + .11, z), P(x + .15, y + .11, z), P(x + .15, y + .11, z + 4.6), P(x, y + .11, z + 4.6)], tone(c, lit('L')), null, 1.2);
  shape([P(x + .15, y + .11, z), P(x + .15, y, z), P(x + .15, y, z + 4.6), P(x + .15, y + .11, z + 4.6)], tone(c, lit('R')), null, 1.2);
  shape([P(x, y, z + 4.6), P(x + .15, y, z + 4.6), P(x + .15, y + .11, z + 4.6), P(x, y + .11, z + 4.6)], tone(c, 1.14), null, 1.2);
}
export const pilha = (x, y, c, n = 3) => { cubo(x, y, 0, c); if (n > 1) cubo(x + .17, y, 0, c); if (n > 2) cubo(x + .08, y, 4.6, c); };
export const telhas = (x, y) => { for (let j = 0; j < 4; j++) { const a = x + j * .085; shape([P(a, y, 0), P(a + .075, y, 0), P(a + .075, y + .2, 2.6), P(a, y + .2, 2.6)], tone(ROOF, j % 2 ? 1.08 : .92), null, 1.2); } };
export const feixes = (x, y) => { for (let i = 0; i < 3; i++) K.log(P(x, y + i * .08, 2.4), P(x + .36, y + i * .08, 2.4), 2.6, THATCH); };
export const toras = (x, y) => { for (let i = 0; i < 3; i++) K.log(P(x, y + i * .09, 3), P(x + .55, y + i * .09, 3), 2.6); };
const cobertura = (x, y, e) => (e === 1 ? feixes(x, y) : telhas(x, y));
export const MAT = { 1: OCHRE, 2: STONE, 3: B3, 4: B4, 5: MARBLE };
const material = (x, y, e, n) => pilha(x, y, e === 1 ? MUD : MAT[e], n);
// buraco no telhado, com ripas
export function rombo(x, y, z, k = 1) {
  const q = [P(x, y, z), P(x + .1 * k, y - .08 * k, z + 2), P(x + .2 * k, y - .02 * k, z - 1), P(x + .17 * k, y + .13 * k, z - 4), P(x + .03 * k, y + .14 * k, z - 3)];
  shape(q, DARK, () => { pen([q[0], q[3]], PALE, 1.5); pen([q[1], q[4]], PALE, 1.2); }, 1.3);
}
function cacos(e, n, raio, grave, cx = 0) {
  for (let i = 0; i < n; i++) {
    const u = cx - .8 + 1.7 * rnd(i * 7 + e), v = raio - .12 * rnd(i), p = i % 2 ? P(u, v) : P(v, u);
    if (i % 3 === 0) K.rock(p[0], p[1], grave ? 3.2 : 2.3, e === 1 ? MUD : e === 5 ? MARBLE : STONE);
    else if (e === 1) S.plankAt(p[0], p[1], 5, rnd(i * 3) * 3, THATCH, 1.9);
    else S.shard(p[0], p[1], grave ? 4.2 : 3, ROOF);
  }
}
// ânfora quebrada: fundo de pé, gargalo solto e cacos
export function quebrada(x, y, c = '#b4653a') {
  const [a, b] = P(x, y);
  shape([[a - 7, b - 2], [a - 4, b - 6.4], [a + 1, b - 7], [a + 4.4, b - 5.4], [a + 2.6, b - 3.6], [a + 5, b - 2], [a + 3, b - .4], [a + 4, b + 1], [a - 1, b + 1.6], [a - 5, b + .6]], c, () => oval(a + 3, b - 2.6, 1.7, 3.6, '#3a2418'), 1.5);
  S.shard(a - 9, b + 3, 2.4, c); S.shard(a + 7, b + 3, 2.2, c);
}
export const toco = (x, y, z0, z1, c, r = .062) => { lathe(x, y, [[z0, r], [z1, r * .94]], c, null, 1.4); lid(x, y, r * .86, z1, tone(c, 1.14), 1.1); };
export const tambor = (x, y, c, r = .07) => toco(x, y, 0, 5.5, c, r);
const poste = (x, y, h) => lathe(x, y, [[0, .05], [h, .045]], WOOD, null, 1.4);
export const viga = (a, b) => beam([P(...a), P(...b)], 3, '#5a3c2a');
export const escombro = (x, y, r, c, k = .85) => S.heap(x, y, r, k, { wall: cru(c), roof: ROOF, wood: '#5a3c2a' });
const chao = r => soil(r, { c: '#8a6c42', k: .82 });
export const queimado = (r, e) => soil(r, { c: e >= 4 ? '#6f6352' : '#54402e', k: .8, bits: 14 });

// ================= ARMAZÉM (2x2) =================
const piso = e => { if (e === 4) laje(0, 4, B4); if (e === 5) { laje(0, 4, MARBLE); laje(4, 8, MARBLE, .99); } };
function laje(z0, z1, c, r = 1) {
  for (const [side, M] of [['L', K.face('L', -r, r, r)], ['R', K.face('R', -r, r, r)]]) shape([M(0, z0), M(M.len, z0), M(M.len, z1), M(0, z1)], tone(c, lit(side)), null, 1.5);
  shape([P(-r, -r, z1), P(r, -r, z1), P(r, r, z1), P(-r, r, z1)], tone(c, 1.05), null, 1.4);
}
// ala dos fundos e ala do lado (IV e V) e as colunas em L
const FUNDO = [-.97, .92, -.97, -.45], LADO = [-.97, -.45, -.45, .92], XS = [-.1, .24, .9];
const GAL = [...XS.map(x => [x, -.1]), ...XS.slice(1).map(x => [-.1, x])].sort((a, b) => a[0] + a[1] - b[0] - b[1]);
const COLUNAS3 = [-.83, -.34, .34, .83];
const pisoDe = e => (e === 5 ? 8 : e === 4 ? 4 : 0);

function obraDeposito(e, etapa) {
  chao(e >= 4 ? 1.12 : 1.04);
  const pisa = pisoDe(e);
  if (etapa === 0) {
    if (e === 1) corda([[-.9, -.85], [.9, -.85], [.9, .1], [-.9, .1]]);
    else if (e === 2) corda([[-.9, -.85], [.92, -.85], [.92, .1], [-.9, .1]]);
    else if (e === 3) corda([[-.95, -.92], [.95, -.92], [.95, .22], [-.95, .22]]);
    else corda([[-1, -1], [1, -1], [1, 1], [-1, 1]]);
    material(-.6, .5, e); cobertura(.3, .5, e); toras(-.1, .74); return;
  }
  const meia = etapa === 1;
  if (e === 1) {
    casca([-.86, .86, -.8, -.7], meia ? 20 : 35, meia ? 12 : 35, OCHRE, .05);
    const postes = [[-.75, -.3, 29], [.75, -.3, 29], [-.75, .02, 26], [.75, .02, 26]];
    for (const [x, y, h] of postes) poste(x, y, meia ? h * .6 : h);
    if (!meia) {   // terças e caibros ainda sem palha
      beam([P(-.86, -.3, 30), P(.86, -.3, 30)], 2.4, PALE); beam([P(-.86, .02, 27), P(.86, .02, 27)], 2.4, PALE);
      for (let i = 0; i <= 5; i++) { const x = -.84 + i * .336; beam([P(x, -.8, 36), P(x, .08, 28)], 1.8, PALE); }
    }
    material(-.35, .45, e, meia ? 3 : 1); feixes(.35, .45); return;
  }
  if (e === 2) {
    const h = meia ? 14 : 26;
    casca([-.85, .35, -.8, .05], h, meia ? 9 : h, WHITE);
    { const M = K.face('L', -.85, .35, .05); vao(M, M.len / 2, 0, 12, Math.min(19, h - 2)); }
    if (!meia) tesoura('y', -.8, .05, -.85, .35, h, 13);
    for (const y of [-.75, 0]) poste(.82, y, meia ? 9 : 15);
    if (!meia) { beam([P(.82, -.83, 16), P(.82, .08, 16)], 2.2, PALE); for (let i = 0; i <= 3; i++) { const y = -.8 + i * .28; beam([P(.35, y, 22), P(.9, y, 16)], 1.8, PALE); } }
    S.scaffold('x', -.75, -.25, .11, h * .85, true);
    material(-.5, .55, e, meia ? 3 : 1); telhas(.3, .5); toras(-.2, .76); return;
  }
  if (e === 3) {
    const h = meia ? 24 : 45;
    casca([-.9, .9, -.88, -.22], h, meia ? 16 : h, B3);
    { const M = K.face('L', -.9, .9, -.22); vao(M, M.len / 2, 0, 20, Math.min(25, h - 3)); }
    if (!meia) tesoura('x', -.9, .9, -.88, -.22, h, 14);
    COLUNAS3.forEach((x, i) => { if (meia) toco(x, .1, 0, 9 + 5 * (i % 2), B3, .07); else column(x, .1, 0, 31, .07, B3); });
    if (!meia) {   // arquitrave assentada e caibros da galeria
      for (const y of [.02, .18]) beam([P(-.9, y, 33), P(.9, y, 33)], 4, B3);
      beam([P(.9, .02, 33), P(.9, .18, 33)], 4, B3);
      for (let i = 0; i <= 6; i++) { const x = -.88 + i * .293; beam([P(x, -.2, 44), P(x, .22, 35)], 1.8, PALE); }
    }
    S.scaffold('y', -.8, -.3, .96, h * .85, false);
    material(-.5, .55, e, meia ? 3 : 1); telhas(.3, .55); toras(-.1, .8); return;
  }
  // IV e V: piso, as duas alas e a colunata em L
  piso(e);
  ctx.save(); ctx.translate(0, -pisa);
  const alto = e === 4 ? 48 : 46, sobre = e === 4 ? alto : 84, h = meia ? alto * .5 : alto;
  casca(FUNDO, meia ? sobre * .38 : sobre, meia ? sobre * .28 : sobre, MAT[e]);
  { const M = K.face('L', -.45, .92, -.45); vao(M, M.len / 2, 0, 13, Math.min(20, sobre * .38 - 2)); }
  if (!meia) {
    const M = K.face('L', -.97, .92, -.45);
    if (e === 5) for (const x of [-.65, -.03, .59]) vao(M, (x + .97) * K.EDGE_PX, 60, 9, 12);
    tesoura('x', -.97, .92, -.97, -.45, sobre, e === 5 ? 19 : 16);
  }
  for (const [x, y] of GAL.filter(([x, y]) => y < 0)) { if (meia) toco(x, y, 0, 12, MAT[e], .052); else column(x, y, 0, alto - 5, .052, MAT[e]); }
  casca(LADO, h, meia ? h * .7 : h, MAT[e]);
  { const M = K.face('R', -.45, .92, -.45); vao(M, M.len / 2, 0, 13, Math.min(20, h - 3)); }
  GAL.filter(([x, y]) => y >= 0).forEach(([x, y], i) => { if (meia) toco(x, y, 0, 9 + 6 * (i % 2), MAT[e], .052); else column(x, y, 0, alto - 5, .052, MAT[e]); });
  if (!meia) {
    tesoura('y', -.45, .92, -.97, -.45, alto, 16);
    for (const y of [-.1, .24, .58, .9]) beam([P(-.45, y, alto), P(-.08, y, alto)], 2, PALE);
    beam([P(-.1, -.1, alto - 1), P(-.1, .94, alto - 1)], 3, PALE); beam([P(-.1, -.1, alto - 1), P(.94, -.1, alto - 1)], 3, PALE);
  }
  S.scaffold('y', -.92, -.5, .98, (meia ? sobre * .36 : sobre) * .9, false);
  S.scaffold('x', -.92, -.52, .98, h * .85, true);
  S.crane(.72, .3, (meia ? 40 : sobre) + 6, '#b7a78b');
  ctx.restore();
  ctx.save(); ctx.translate(0, -pisa); material(.15, .6, e, meia ? 3 : 1); telhas(.5, .35); ctx.restore();
}
// paredes à vista do Armazém pronto: [lado, a0, a1, at, altura, posição da rachadura]. Na Era I não há parede à vista (só o telhado).
const DFRENTE = {
  1: [],
  2: [['L', -.85, .35, .05, 22, .14], ['L', -.85, .35, .05, 22, .86]],
  3: [['R', -.88, -.22, .9, 45, .2], ['R', -.88, -.22, .9, 45, .85], ['L', -.9, .9, -.22, 28, .36]],
  4: [['L', -.97, -.45, .92, 46, .16], ['R', -.97, -.45, .92, 46, .82], ['R', -.45, .92, -.45, 40, .88]],
  5: [['L', -.97, -.45, .92, 48, .16], ['R', -.97, -.45, .92, 82, .82], ['R', -.45, .92, -.45, 44, .88]],
};
const DTELHADO = { 1: [[-.5, -.45, 34], [.3, -.25, 32]], 2: [[-.6, -.35, 35], [-.1, -.5, 37]], 3: [[-.5, -.4, 56], [.4, -.35, 54]], 4: [[-.75, .15, 66], [.25, -.6, 66]], 5: [[-.75, .25, 66], [.2, -.6, 106]] };
function danoDeposito(e, lvl) {
  const f = DFRENTE[e];
  f.slice(0, lvl === 1 ? 2 : 3).forEach(([side, a0, a1, at, h, u]) => { const M = K.face(side, a0, a1, at); S.crack(M, M.len * u, pisoDe(e) + h * .3, h * .45 * (lvl === 1 ? .8 : 1), lvl); });
  if (e === 1) { rombo(...(lvl === 1 ? [.3, -.25, 32] : [-.5, -.45, 34]), lvl === 1 ? .7 : 1.4); if (lvl === 2) { rombo(.3, -.25, 32, 1.1); S.plankAt(...P(.75, .22, 5), 18, 1.1, WOOD, 3); } }
  if (lvl === 2) {
    if (e > 1) {
      const [side, a0, a1, at, h] = f[0], M = K.face(side, a0, a1, at);
      S.breach(M, 0, 1, pisoDe(e), Math.min(9, M.len * .3), Math.min(14, h * .45), MAT[e]);
      DTELHADO[e].forEach(([x, y, z], i) => rombo(x, y, z, i ? .9 : 1.15));
    }
    ctx.save(); ctx.translate(0, -pisoDe(e)); quebrada(.55, .6); viga([.05, .74, 3], [.6, .86, 3]);
    if (e === 3) { tambor(.72, .5, B3); tambor(.84, .34, B3); }
    if (e >= 4) tambor(.82, .6, MAT[e], .058);
    ctx.restore();
  }
  cacos(e, lvl === 1 ? 5 : 13, e >= 4 ? 1.02 : .86, lvl > 1);
}
function ruinaDeposito(e) {
  queimado(e >= 4 ? 1.14 : 1.06, e);
  const t = .1, c = e === 1 ? OCHRE : e === 2 ? WHITE : MAT[e], m = cru(c), p = barro(c);
  const muro = (side, a0, a1, at, hi, lo, n = 5) => S.course(side, a0, a1, at, t, S.steps(n, hi, lo, 8), m, p);
  if (e === 1) {
    muro('L', -.86, .7, -.7, 26, 8, 7);
    escombro(-.2, -.3, .45, c);
    poste(-.75, -.3, 17); S.plankAt(...P(.4, -.15), 20, .4, '#5a3c2a', 3); poste(.75, .02, 8); viga([-.6, -.6, 18], [.1, .25, 3]); viga([.1, -.55, 12], [.8, .1, 3]);
    feixes(-.75, .45); feixes(.1, .6);
  } else if (e === 2) {
    muro('L', -.85, .35, -.71, 22, 10); muro('R', -.71, -.1, -.76, 20, 7, 4);
    escombro(-.25, -.35, .45, c);
    viga([-.75, -.2, 14], [.3, -.6, 3]); poste(.82, -.75, 13); poste(.82, 0, 6);
    muro('R', -.5, .05, .35, 12, 5, 3); muro('L', -.85, -.4, .05, 6, 13, 3);
    viga([.4, .25, 3], [.95, .5, 3]);
  } else if (e === 3) {
    muro('L', -.9, .75, -.78, 38, 14, 8); muro('R', -.78, -.3, -.8, 34, 12, 4);
    escombro(-.15, -.45, .55, c);
    viga([-.75, -.3, 22], [.35, -.75, 4]);
    muro('R', -.6, -.22, .9, 18, 8, 3); muro('L', -.9, -.45, -.22, 10, 17, 3);
    COLUNAS3.forEach((x, i) => toco(x, .1, 0, [19, 7, 11, 27][i], B3, .07));
    tambor(-.05, .45, B3); tambor(.25, .55, B3);
  } else {
    piso(e);
    ctx.save(); ctx.translate(0, -pisoDe(e));
    const alto = e === 5 ? 62 : 40;
    muro('L', -.97, .8, -.87, alto, alto * .3, 9); muro('R', -.87, .8, -.87, alto * .75, 10, 7);
    muro('R', -.87, -.45, .92, alto * .4, alto * .18, 3);
    escombro(-.35, -.55, .5, c);
    if (e === 5) viga([-.75, -.5, 30], [.5, -.75, 4]);
    GAL.filter(([x, y]) => y < 0).forEach(([x, y], i) => toco(x, y, 0, [24, 9, 15][i % 3], MAT[e], .052));
    muro('R', -.1, .9, -.45, 17, 6, 5); muro('L', -.97, -.45, .92, 9, 18, 3);
    escombro(-.65, .25, .3, c);
    GAL.filter(([x, y]) => y >= 0).forEach(([x, y], i) => toco(x, y, 0, [8, 20][i % 2], MAT[e], .052));
    tambor(.62, .2, MAT[e], .055); tambor(.5, .42, MAT[e], .055);
    ctx.restore();
  }
  // a mercadoria é o que identifica o armazém: vasos quebrados e um inteiro
  ctx.save(); ctx.translate(0, -pisoDe(e));
  sack(.18, .36, .85); quebrada(.5, .6, '#d6b47c'); quebrada(.76, .24);
  ctx.restore();
  cacos(e, 14, e >= 4 ? 1.02 : .9, false);
}

// ================= PRITANEU (4x4) =================
const C = .22, L0 = -1.96, L1 = -.9, E = 1.82;
const FUNDOK = [L0, E, L0, L1], LADOK = [L0, L1, L1, E];
const ARCO = { 3: [-40, -19, 2, 24, 66, 88, 109, 130], 4: [-32, -16, 0, 16, 31, 59, 74, 90, 106, 122], 5: [-32, -16, 0, 16, 31, 59, 74, 90, 106, 122] };
// r e h da sala redonda, H do cone, R das colunas, z do último degrau, cor, altura e telhado das alas
const KEEP = {
  1: { r: 1.14, h: 30, H: 48, c: OCHRE, a: 20, A: 15, st: [] },
  2: { r: 1.16, h: 36, H: 44, c: STONE, ac: WHITE, a: 26, A: 14, st: [] },
  3: { r: 1.08, h: 40, H: 42, R: 1.34, c: B3, a: 30, A: 15, st: [1.46] },
  4: { r: 1.1, h: 50, H: 40, R: 1.36, c: B4, a: 40, A: 16, st: [1.54, 1.46], up: .76 },
  5: { r: 1.1, h: 66, H: 42, R: 1.36, c: MARBLE, a: 56, A: 17, st: [1.57, 1.51, 1.45], up: .84 },
};
const em = (a, r, z) => P(C + r * Math.cos(a), C + r * Math.sin(a), z);
const frente = a => Math.cos(a) + Math.sin(a) >= 0;
const colunasK = e => (ARCO[e] || []).map(g => g * Math.PI / 180).map(a => [C + KEEP[e].R * Math.cos(a), C + KEEP[e].R * Math.sin(a)]).sort((p, q) => p[0] + p[1] - q[0] - q[1]);
const atras = ([x, y]) => x + y < 2 * C;
// degrau: redondo na frente, reto até a parede do L (o mesmo contorno da Base pronta)
function degrau(rad, y, c) {
  const pts = [[L1, L1], [C + rad, L1], ...Array.from({ length: 25 }, (_, k) => { const t = Math.PI / 2 * k / 24; return [C + rad * Math.cos(t), C + rad * Math.sin(t)]; }), [L1, C + rad]], edge = [];
  for (let k = 1; k < pts.length - 1; k++) {
    const [ax, ay] = pts[k], [bx, by] = pts[k + 1], nx = by - ay, ny = ax - bx;
    if (nx + ny <= 0) continue;
    const q = [P(ax, ay, y - 5), P(bx, by, y - 5), P(bx, by, y), P(ax, ay, y)], col = tone(c, lerp(1, .72, Math.max(0, Math.min(1, nx / (Math.hypot(nx, ny) || 1)))));
    shape(q, col, null, 0); pen([q[2], q[3]], col, .6); edge.push([q[0], q[1]]);
  }
  for (const l of edge) pen(l, OUT, 1.1);
  shape(pts.map(([a, b]) => P(a, b, y)), tone(c, 1.04), null, 1.4);
}
// parede redonda em gomos (trás primeiro); alt(i) = altura de cada um
function cela(r, z0, alt, c, n = 24) {
  const t = .09, ordem = Array.from({ length: n }, (_, i) => i).sort((i, j) => Math.cos((i + .5) * 2 * Math.PI / n - Math.PI / 4) - Math.cos((j + .5) * 2 * Math.PI / n - Math.PI / 4));
  shape(Array.from({ length: 32 }, (_, i) => em(i * Math.PI / 16, r, z0)), CLAY, null, 1.2);
  for (const i of ordem) {
    const a0 = i * 2 * Math.PI / n, a1 = (i + 1) * 2 * Math.PI / n, am = (a0 + a1) / 2 - Math.PI / 4, f = Math.cos(am) > 0, q = f ? r : r - t, z = z0 + alt(i);
    shape([em(a0, q, z0), em(a1, q, z0), em(a1, q, z), em(a0, q, z)], tone(cru(c), f ? .82 + .24 * Math.max(0, Math.sin(am)) : .66), () => { for (let y = z0 + 6; y < z; y += 6) pen([em(a0, q, y), em(a1, q, y)], 'rgba(80,55,32,.4)', .8); }, 0);
    if (f) pen([em(a0, q, z0), em(a1, q, z0)], OUT, 1.6);
    shape([em(a0, r, z), em(a1, r, z), em(a1, r - t, z), em(a0, r - t, z)], tone(cru(c), 1.14), null, 1.2);
  }
}
// porta da sala redonda (vão aberto), de frente a 45°
function vaoRedondo(r, z, h, largo = .3) {
  const m = Math.PI / 4, d = largo / r;
  const faixa = (rr, dd, y1, col) => shape([em(m + dd, rr, z), em(m, rr, z), em(m - dd, rr, z), em(m - dd, rr, y1), em(m, rr, y1), em(m + dd, rr, y1)], col, null, 1.3);
  faixa(r + .01, d * 1.25, z + h + 2.5, tone(PALE, 1.05)); faixa(r + .02, d, z + h, DARK);
}
const aroColunas = (e, z0, z1, filtro, alturas) => colunasK(e).filter(filtro).forEach(([x, y], i) => { if (alturas) toco(x, y, z0, z0 + alturas[i % alturas.length], KEEP[e].c, .085); else column(x, y, z0, z1, .085, KEEP[e].c); });
// armação do telhado redondo
function armacaoCone(r, z, H) {
  const apex = P(C, C, z + H), aro = Array.from({ length: 16 }, (_, i) => (i * 22.5 + 11) * Math.PI / 180).sort((p, q) => Math.cos(p) + Math.sin(p) - Math.cos(q) - Math.sin(q));
  for (const a of aro.filter(a => !frente(a))) beam([em(a, r, z), apex], 1.8, tone(PALE, .78));
  for (const a of aro.filter(frente)) beam([em(a, r, z), apex], 2, PALE);
  pen(Array.from({ length: 33 }, (_, i) => em(i * Math.PI / 16, r * .55, z + H * .45)), tone(PALE, .9), 1.8);
}
function obraPritaneu(e, etapa) {
  const k = KEEP[e], z = k.st.length * 5;
  soil(2.08, { c: '#8a6c42', k: .82 });
  if (etapa === 0) {
    corda([[L0 - .03, L0 - .03], [E + .03, L0 - .03], [E + .03, L1 + .03], [L1 + .03, L1 + .03], [L1 + .03, E + .03], [L0 - .03, E + .03]]);
    const rr = k.st[0] || k.r;
    corda(Array.from({ length: 16 }, (_, i) => [C + rr * Math.cos(i * Math.PI / 8), C + rr * Math.sin(i * Math.PI / 8)]));
    material(1.5, 1.2, e); material(1.15, 1.6, e); cobertura(1.6, -.6, e); toras(-.5, 1.75); return;
  }
  const meia = etapa === 1, ac = k.ac || k.c, ah = meia ? k.a * .55 : k.a;
  casca(FUNDOK, ah, meia ? ah * .65 : ah, ac, .11);
  { const M = K.face('R', L0, L1, E); vao(M, M.len / 2, 4, 8, Math.min(10, ah - 7)); }
  if (!meia) tesoura('x', (L0 + L1) / 2, E, L0, L1, ah, k.A, .85);
  casca(LADOK, ah, meia ? ah * .65 : ah, ac, .11);
  { const M = K.face('L', L0, L1, E); vao(M, M.len / 2, 0, 13, Math.min(24, ah - 3)); }
  if (!meia) {   // as duas águas se encontram no canto, com o espigão
    const q = (L0 + L1) / 2;
    tesoura('y', q, E, L0, L1, ah, k.A, .85);
    beam([P(L0 - .05, L0 - .05, ah - 1), P(q, q, ah + k.A)], 2, PALE);
  }
  k.st.forEach((s, i) => degrau(s, (i + 1) * 5, k.c));
  const hc = meia ? k.h * .45 : k.h + 4, topo = z + k.h;
  aroColunas(e, z, topo, atras, meia && [12, 20, 16]);
  cela(k.r, z, i => meia ? hc * [1, .8, .92, .7][i % 4] : hc, k.c);
  vaoRedondo(k.r, z, Math.min(30, (meia ? hc * .7 : k.h - 9)));
  aroColunas(e, z, topo, p => !atras(p), meia && [9, 18, 24, 13, 20]);
  if (!meia) {
    if (k.R) {   // anel de arquitrave e o vão escuro por dentro
      lathe(C, C, [[topo, k.R + .15], [topo + 7, k.R + .15]], k.c, null, 1.7); lid(C, C, k.R + .14, topo + 7, tone(k.c, 1.06), 1.2); lid(C, C, k.r - .08, topo + 7, '#3a2a20', 1);
      armacaoCone(k.R + .12, topo + 7, k.H);
    } else armacaoCone(k.r + .14, topo + 4, k.H);
  }
  S.scaffold('y', C - .55, C + .55, C + (k.st[0] || k.r) + .12, (meia ? z + hc : topo) * .9, false);
  S.scaffold('x', .7, 1.6, L1 + .12, ah * .85, true);
  if (e >= 3) S.crane(-.45, 1.55, topo + (meia ? 0 : 30), '#b7a78b');
  material(1.55, 1.35, e, meia ? 3 : 1); material(1.2, 1.72, e, meia ? 3 : 2); cobertura(1.62, -.55, e); toras(-.3, 1.82);
}
// telhados do L e do cone por era: onde abrem os rombos e nasce o fogo
const topoK = e => { const k = KEEP[e]; return k.st.length * 5 + k.h + (k.R ? 7 : 0); };
const coneK = (e, ang, f) => { const k = KEEP[e], rr = k.R ? k.R + .21 : k.r + .16, a = ang * Math.PI / 180, q = rr * (1 - f); return [C + q * Math.cos(a), C + q * Math.sin(a), topoK(e) + k.H * f]; };
export const telhadosPritaneu = e => { const k = KEEP[e]; return [coneK(e, 75, .35), [1.1, -1.2, k.a + k.A * .6], [-1.2, 1.0, k.a + k.A * .6]]; };
export const telhadosDeposito = e => DTELHADO[e];
function danoPritaneu(e, lvl) {
  const k = KEEP[e], z = k.st.length * 5, rr = k.r + .005;
  const Mr = Object.assign((s, h) => em(Math.PI / 4 - s / (rr * 40), rr, h), { side: 'L', len: rr * 90 });   // a parede redonda
  const paredes = [[K.face('R', L0, L1, E), .3, 4, k.a * .6], [K.face('L', L0, L1, E), .82, k.a * .25, k.a * .55], [Mr, 0, z + 2, k.h * .5]];
  paredes.slice(0, lvl === 1 ? 2 : 3).forEach(([M, u, h, len], i) => S.crack(M, i === 2 ? 26 : M.len * u, h, len * (lvl === 1 ? .8 : 1), lvl));
  if (lvl === 2) {
    const c = e === 1 ? '#d8bd8c' : k.c;
    S.breach(K.face('L', L0, L1, E), 0, 1, 0, 11, Math.min(18, k.a * .55), c);
    S.breach(K.face('R', L0, L1, E), 0, 1, 0, 10, Math.min(16, k.a * .5), c);
    for (const [x, y, h] of telhadosPritaneu(e)) rombo(x, y, h, 1.7);
    rombo(...coneK(e, 20, .2), 1.2);
    viga([.9, 1.8, 3], [1.75, 1.5, 3]); viga([1.75, -.2, 3], [1.6, .6, 3]); quebrada(1.55, 1.25);
    if (e >= 3) { tambor(1.4, 1.5, k.c, .095); tambor(1.72, 1.18, k.c, .095); tambor(1.15, 1.78, k.c, .095); }
  }
  for (let i = 0, n = lvl === 1 ? 9 : 22; i < n; i++) {
    const a = (-35 + 160 * rnd(i * 7 + e)) * Math.PI / 180, d = (k.st[0] || k.r) + .18 + .3 * rnd(i), [x, y] = em(a, d, 0);
    if (i % 3 === 0) K.rock(x, y, lvl > 1 ? 3.6 : 2.6, e === 1 ? MUD : e === 5 ? MARBLE : STONE); else if (e === 1) S.plankAt(x, y, 5.5, rnd(i * 3) * 3, THATCH, 2); else S.shard(x, y, lvl > 1 ? 4.6 : 3.4, ROOF);
  }
}
function ruinaPritaneu(e) {
  const k = KEEP[e], z = k.st.length * 5, ac = k.ac || k.c, m = cru(ac), p = barro(ac), t = .12;
  queimado(2.1, e);
  const muro = (side, a0, a1, at, hi, lo, n) => S.course(side, a0, a1, at, t, S.steps(n, hi, lo, 8), m, p);
  muro('L', L0, E - .35, L0 + t, k.a * .95, k.a * .3, 14); muro('R', L0 + t, E - .5, L0 + t, k.a * .9, k.a * .25, 12);
  escombro(-.7, -1.4, .6, ac); escombro(-1.4, .4, .55, ac);
  viga([-1.6, -1.2, k.a * .6], [.2, -1.7, 4]); viga([-1.75, -.2, k.a * .55], [-1.1, 1.3, 4]);
  muro('L', .6, E, L1, k.a * .18, k.a * .45, 5); muro('R', L0 + .25, L1, E, k.a * .55, k.a * .2, 4);
  muro('R', .5, E, L1, k.a * .2, k.a * .4, 5); muro('L', L0 + .2, L1, E, k.a * .35, k.a * .6, 4);
  k.st.forEach((s, i) => degrau(s, (i + 1) * 5, e === 5 ? '#d9d0bb' : k.c));
  aroColunas(e, z, 0, atras, [34, 12, 22].map(v => v * (e === 5 ? 1.3 : 1)));
  cela(k.r, z, i => Math.max(5, k.h * [.62, .5, .36, .24, .16, .2, .3, .46][i % 8] - 3 * rnd(i)), k.c);
  escombro(C + .05, C + .1, .65, k.c); viga([C - .6, C - .3, z + 22], [C + .5, C + .55, z + 5]);
  aroColunas(e, z, 0, q => !atras(q), [10, 22, 7, 30, 13].map(v => v * (e === 5 ? 1.3 : 1)));
  if (e >= 3) { tambor(1.45, 1.35, k.c, .095); tambor(1.7, 1.0, k.c, .095); tambor(1.1, 1.72, k.c, .095); tambor(1.72, 1.62, k.c, .095); }
  else { viga([.8, 1.65, 3], [1.65, 1.3, 3]); }
  // o braseiro do conselho, tombado: é o que identifica o Pritaneu
  { const [a, b] = P(1.75, -.3, 4); oval(a, b, 10, 5.6, '#8f6426', 1.5); oval(a - 2, b, 6, 3.4, '#3a2418'); pen([[a + 8, b - 2], [a + 17, b - 6]], '#6f4a1c', 2); pen([[a + 7, b + 3], [a + 16, b + 3]], '#6f4a1c', 2); }
  if (e === 5) {   // a estátua dourada caída
    const [a, b] = P(1.25, 1.5, 3);
    shape([[a - 12, b - 3], [a + 4, b - 6], [a + 6, b], [a - 10, b + 3]], GOLD, null, 1.3); oval(a + 11, b - 2, 3.4, 3.2, GOLD, 1.2); pen([[a - 16, b + 6], [a + 14, b + 5]], '#7a5520', 1.8);
  }
  quebrada(1.9, -1.2); quebrada(-1.0, 1.9);
  for (let i = 0; i < 26; i++) {
    const a = (-40 + 170 * rnd(i * 5 + e)) * Math.PI / 180, [x, y] = em(a, (k.st[0] || k.r) + .12 + .42 * rnd(i), 0);
    if (i % 4 === 3) K.rock(x, y, 3, cru(k.c)); else if (e === 1) S.plankAt(x, y, 5.5, rnd(i) * 3, THATCH, 2); else S.shard(x, y, 4, ROOF);
  }
}

export const obraCidade = (b, era, etapa) => scene(b, () => (b.type === 'keep' ? obraPritaneu : obraDeposito)(era, etapa));
export const danoCidade = (b, era, lvl) => scene(b, () => (b.type === 'keep' ? danoPritaneu : danoDeposito)(era, lvl));
export const ruinaCidade = (f, era) => scene(f, () => (f.type === 'keep' ? ruinaPritaneu : ruinaDeposito)(era));
