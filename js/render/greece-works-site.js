// Obra, dano e ruína da Mina e da Carpintaria gregas (só no Debug civilizações). O morro da Mina é pedra: fica em todas as fases.
import * as K from './build-kit.js';
import * as S from './site-art.js';
import { ore, tracks, cart } from './works-art.js';
import { column } from './greece-casa.js';
import { boca, caixa, post, toras, tabuas, guardadas, morro, saida, serra, guindaste } from './greece-mining.js';
import { casca, tesoura, corda, pilha, telhas, rombo, toco, tambor, viga, escombro, queimado, MAT, MUD, WOOD, PALE } from './greece-city-site.js';
import { noPiso } from './greece-fields.js';
const { P, scene, shape, pen, beam, soil, tone, oval, log } = K;
const STONE = '#bfb29a', WHITE = '#ebe2cc', B3 = '#d2b684', B4 = '#e4d5ae', MARBLE = '#eee4cc', ROOF = '#bd7744', ROCK = '#94806a';
const rnd = s => { s = Math.sin(s * 12.9898) * 43758.5453; return s - Math.floor(s); };
const pedras = (lista, c = ROCK) => { for (const [x, y, r] of lista) K.rock(...P(x, y), r, tone(c, .9 + .2 * rnd(x * 31 + y * 17))); };

// ---------- Mina (1x1) ----------
const VAOM = { 2: 16, 3: 17, 4: 19, 5: 23 };
const LARG = { 3: .11, 4: .12, 5: .11 };
const PEDRA = { 3: B3, 4: B4, 5: MARBLE };
const pes = (e, h0, h1) => {   // os dois pés do portal, na altura pedida
  const w = LARG[e], c = PEDRA[e];
  if (e === 5) { caixa(-.42, .36, -.02, .22, 0, 3, MARBLE); column(-.28, .13, 3, 3 + h0, .06, c); column(.22, .13, 3, 3 + h1, .06, c); return; }
  caixa(-.34, -.34 + w, -.02, .15, 0, h0, c, true); caixa(.28 - w, .28, -.02, .15, 0, h1, c, true);
};
function obraMina(e, etapa) {
  morro(etapa === 0 ? (e === 5 ? 1.04 : 1) : e === 5 ? 1.04 : 1, e >= 4);
  if (etapa === 0) {
    corda([[-.4, .05], [.34, .05], [.34, .3], [-.4, .3]]);
    if (e === 2) { log(P(-.3, .38, 3), P(.15, .38, 3), 2.4); log(P(-.3, .46, 3), P(.15, .46, 3), 2.4); } else pilha(-.3, .38, MAT[e]);
    return;
  }
  const meia = etapa === 1, h = VAOM[e];
  boca(-.23, .17, .08, meia ? h * .6 : h);
  if (e === 2) {
    const M = K.face('L', -.24, .18, .14), alt = meia ? 10 : 16;
    for (const s of [0, M.len]) beam([M(s, 0), M(s, alt)], 3.6, WOOD);
    if (!meia) for (const [s, d] of [[0, 1], [M.len, -1]]) beam([M(s, 10), M(s + d * 5, 16)], 2, tone(WOOD, .9));
    log(P(-.34, .44, 3), P(.1, .44, 3), 2.4);
  } else {
    pes(e, meia ? h * .45 : h, meia ? h * .7 : h);
    if (!meia) beam([P(-.36, .1, h + 2), P(.3, .1, h + 2)], 4, tone(PALE, 1.05));   // verga sendo assentada
    S.scaffold('x', -.36, -.06, .2, meia ? h * .6 : h + 3, true);
    pilha(.34, .34, MAT[e], meia ? 3 : 1);
    if (e >= 4) guindaste(.68, -.12, e === 5 ? 48 : 38, { z: meia ? 8 : h + 6, f: (x, y, z) => caixa(x - .06, x + .06, y - .06, y + .06, z, z + 6, MAT[e]) });
  }
  const l = ore(false); if (!meia) tracks(-.03, .22, .68); l(.4, .24, 1, 2.4); l(.34, .34, 1, 1.7);
}
// rachaduras na rocha, sobre o morro
const fenda = pts => { pen(pts.map(p => P(...p)), '#2a1a12', 2.2); pen(pts.map(([x, y, z]) => P(x + .015, y, z)), 'rgba(255,236,200,.4)', .8); };
function danoMina(e, lvl) {
  fenda([[-.28, -.06, 27], [-.2, 0, 20], [-.26, .03, 13]]);
  if (e === 2) { pen([P(-.14, .14, 18), P(-.1, .14, 15), P(-.12, .14, 13)], '#1c1210', 1.6); }
  else { const M = K.face('L', -.34, .28, .17); S.crack(M, 4, 2, VAOM[e] * .7, lvl); if (lvl === 2) S.crack(M, M.len - 4, 4, VAOM[e] * .6, lvl); }
  pedras([[-.38, .24, 2.4], [-.3, .34, 1.8], [.42, .14, 2]]);
  if (lvl < 2) return;
  fenda([[.14, -.18, 25], [.2, -.1, 18], [.15, -.06, 11]]);
  pedras([[-.16, .17, 4.6], [-.06, .19, 3.6], [-.2, .24, 3], [-.4, .36, 3.4], [.44, .02, 3], [-.1, .28, 2.4]]);
  viga([-.34, .12, VAOM[e] + 2], [.2, .36, 3]);
  if (e >= 3) tambor(.38, .38, PEDRA[e], .06);
}
function ruinaMina(e) {
  queimado(.62, e);
  morro(e === 5 ? 1.04 : 1, e >= 4);
  boca(-.22, .16, .1, 9);
  fenda([[-.28, -.06, 27], [-.2, 0, 20], [-.26, .03, 13]]); fenda([[.14, -.18, 25], [.2, -.1, 18], [.15, -.06, 11]]);
  if (e === 2) { post(-.24, .14, 0, 11, .04); viga([.18, .14, 6], [-.12, .34, 3]); viga([-.3, .3, 3], [.1, .5, 3]); }
  else {
    const w = LARG[e], c = PEDRA[e];
    if (e === 5) { caixa(-.42, .36, -.02, .22, 0, 3, MARBLE); toco(-.28, .13, 3, 13, c, .06); toco(.22, .13, 3, 8, c, .06); }
    else { caixa(-.34, -.34 + w, -.02, .15, 0, 10, c, true); caixa(.28 - w, .28, -.02, .15, 0, 6, c, true); }
    viga([-.4, .42, 3], [.06, .5, 3]);
    tambor(.4, .36, c, .06); tambor(-.4, .26, c, .06);
  }
  pedras([[-.14, .16, 5], [-.02, .15, 4.4], [.08, .18, 3.6], [-.18, .25, 3.4], [-.02, .27, 4], [.14, .28, 2.8], [-.34, .4, 2.4], [.3, .24, 2.2]]);
  tracks(-.03, .34, .68); { const l = ore(false); l(.4, .5, 1, 2.6); l(.3, .58, 1, 1.9); l(.46, .38, 1, 1.6); }
  pedras([[.16, .52, 2]], '#8a6a48');
}

// ---------- Carpintaria (2x2) ----------
const PISO = { 2: 0, 3: 0, 4: 3, 5: 8 };
const piso = e => {
  if (e === 4) { K.pad(1, '#d9cdb0', 0, 1.6); caixa(-1, .98, -1, .98, 0, 3, B4); }
  if (e === 5) { K.pad(1, '#d9cdb0', 0, 1.6); caixa(-1.04, 1.02, -1.04, 1.02, 0, 4, MARBLE); caixa(-1.02, 1, -1.02, 1, 4, 8, MARBLE); }
};
const FUNDO = { 2: [-.8, .6, -.82, -.66, 26], 3: [-.86, .62, -.88, -.7, 34], 4: [-.9, .62, -.92, -.72, 47], 5: [-.92, .66, -.96, -.5, 72] };
// colunas (ou esteios) da frente e o alto delas
const FRONTE = { 2: { xs: [-.76, .56], y: -.02, h: 27 }, 3: { xs: [-.8, -.12, .56], y: .04, h: 33, r: .08 }, 4: { xs: [-.82, -.36, .1, .56], y: .08, h: 45, r: .08 }, 5: { xs: [-.84, -.37, .11, .58], y: .12, h: 44, r: .08 } };
const pilar = (e, x, y, h, r = .07) => { if (e === 2) post(x, y, 0, h); else column(x, y, PISO[e], h, r, MAT[e]); };
function obraCarpintaria(e, etapa) {
  soil(e === 5 ? 1.18 : e === 4 ? 1.14 : 1.09, { c: '#8a6c42', k: .82 });
  const [x0, x1, y0, y1, h] = FUNDO[e], f = FRONTE[e], z = PISO[e];
  if (etapa === 0) {
    corda([[x0 - .05, y0 - .05], [x1 + .05, y0 - .05], [x1 + .05, f.y + .12], [x0 - .05, f.y + .12]]);
    toras(-.85, .45); pilha(.35, .5, MAT[e]); telhas(-.1, .7); return;
  }
  const meia = etapa === 1, c = e === 2 ? WHITE : MAT[e];
  piso(e);
  noPiso(z, () => casca([x0, x1, y0, y1], (h - z) * (meia ? .5 : 1), (h - z) * (meia ? .35 : 1), c, .08));
  for (const x of [f.xs[0], f.xs[f.xs.length - 1]]) pilar(e, x, -.66 + (e === 5 ? .22 : 0), meia ? z + (f.h - z) * .45 : f.h);
  if (!meia) guardadas(z);
  f.xs.forEach((x, i) => { if (meia) { if (e === 2) post(x, f.y, 0, 9 + 5 * (i % 2)); else toco(x, f.y, z, z + 10 + 6 * (i % 2), MAT[e], f.r); } else pilar(e, x, f.y, f.h, f.r); });
  if (!meia) {   // vigamento e armação do telhado
    const yf = f.y + .02, xa = f.xs[0] - .06, xb = f.xs[f.xs.length - 1] + .07, t = f.h + 2;
    for (const p of [[P(xa, yf, t), P(xb, yf, t)], [P(xa, y1, t), P(xb, y1, t)], [P(xb, y1, t), P(xb, yf, t)]]) beam(p, 4, e === 2 ? PALE : MAT[e]);
    if (e === 4) tesoura('y', -.86, .16, -.9, .64, 50, 26, .8);
    else if (e === 5) { tesoura('x', -.92, .66, -.96, -.5, 72, 20, .8); for (let i = 0; i <= 6; i++) { const x = -.9 + i * .25; beam([P(x, -.5, 62), P(x, .28, 49)], 1.8, PALE); } }
    else tesoura('x', x0, x1, y0, f.y + .02, f.h + (e === 3 ? 4 : 0), e === 3 ? 19 : 17, .85);
    serra(z);
  }
  if (e === 2) S.scaffold('y', -.62, -.15, .72, meia ? 13 : 26, false);
  else S.scaffold('y', -.62, -.1, f.xs[f.xs.length - 1] + .18, meia ? (h - z) * .5 + z : f.h, false);
  if (e >= 4) guindaste(.76, -.22, e === 5 ? 68 : 56, { z: meia ? 14 : e === 5 ? 44 : 34, f: (x, y, zz) => log(P(x - .17, y, zz), P(x + .17, y, zz), 3.4) }, z);
  noPiso(z, () => { toras(-.92, .55); tabuas(.4, .46, 0, meia ? 2 : 4); });
}
const TELHADOS = { 2: [[-.45, -.2, 33], [.2, -.28, 34]], 3: [[-.5, -.2, 44], [.15, -.3, 46]], 4: [[.25, -.55, 66], [.28, -.1, 66]], 5: [[-.5, -.05, 56], [.15, -.1, 57]] };
export const telhadosCarpintaria = e => TELHADOS[e];
function danoCarpintaria(e, lvl) {
  const f = FRONTE[e], z = PISO[e], [x0, x1, y0, y1, h] = FUNDO[e];
  { const M = K.face('R', y0, y1, x1); S.crack(M, M.len * .5, z + 4, (h - z) * .4 * (lvl === 1 ? .8 : 1), lvl); }
  // trincas nas colunas (ou esteios) da frente
  for (const [i, x] of f.xs.entries()) if (i === 1 || lvl === 2 && i === 2) { const q = f.y + (f.r || .045); pen([P(x + .02, q, z + f.h * .22), P(x - .02, q, z + f.h * .34), P(x + .015, q, z + f.h * .44), P(x - .01, q, z + f.h * .56)], '#2a1a12', 1.7); }
  rombo(...TELHADOS[e][0], lvl === 1 ? .75 : 1.25);
  if (lvl === 2) {
    rombo(...TELHADOS[e][1], 1);
    noPiso(z, () => { viga([-.2, .82, 3], [.4, .7, 3]); log(P(-.6, .34, 3), P(-.15, .62, 3), 3); if (e >= 3) { tambor(.02, .78, MAT[e], .065); tambor(.2, .86, MAT[e], .065); } });
  }
  noPiso(z, () => { for (let i = 0, n = lvl === 1 ? 5 : 13; i < n; i++) { const u = -.85 + 1.5 * rnd(i * 7 + e), v = .92 - .16 * rnd(i), p = i % 2 ? P(u, v) : P(v, u); if (i % 3 === 0) K.rock(p[0], p[1], 2.4, e === 5 ? MARBLE : STONE); else S.shard(p[0], p[1], lvl > 1 ? 4 : 3, ROOF); } });
}
function ruinaCarpintaria(e) {
  queimado(e >= 4 ? 1.16 : 1.08, e);
  const [x0, x1, y0, y1, h] = FUNDO[e], f = FRONTE[e], z = PISO[e], c = e === 2 ? WHITE : MAT[e], m = c === WHITE ? MUD : c, t = .1, H = (h - z) * .8;
  const pinta = M => K.stones(M, 0, M.len, 0, 100, { row: 5, block: 9, all: .55 });
  piso(e);
  noPiso(z, () => {
    S.course('L', x0, x1 - .1, y0 + t, t, S.steps(8, H, H * .3, 8), m, pinta);
    S.course('R', y0 + t, y1 + .16, x0 + t, t, S.steps(3, H * .5, H * .25, 6), m, pinta);
    escombro(-.2, -.45, .45, c);
    viga([-.7, -.6, H * .5], [.3, -.05, 4]); viga([.55, -.65, H * .35], [-.1, .1, 4]);
  });
  f.xs.forEach((x, i) => { const alt = [18, 7, 26, 11][i % 4] * (e >= 4 ? 1.25 : 1); if (e === 2) post(x, f.y, 0, alt * .7); else toco(x, f.y, z, z + alt, MAT[e], f.r); });
  noPiso(z, () => {
    if (e >= 3) { tambor(-.4, .3, c, .065); tambor(.35, .28, c, .065); }
    // a serra partida, as toras e a serragem identificam a carpintaria
    for (const [x, y, rx] of [[.04, .56, 17], [-.2, .62, 8], [.3, .66, 7]]) oval(...P(x, y), rx, rx * .42, 'rgba(222,186,122,.6)');
    for (const x of [-.2, .28]) { beam([P(x, .39), P(x, .57, 9)], 2.2, WOOD); beam([P(x, .65), P(x, .47, 9)], 2.2, WOOD); }
    log(P(-.34, .52, 11), P(.42, .52, 4), 4);
    pen([P(-.5, .3, 2), P(-.08, .32, 2)], '#2a1a12', 4.6); pen([P(-.5, .3, 2), P(-.08, .32, 2)], '#cfd5dc', 3);
    toras(-.95, .62); tabuas(.46, .44, 0, 2);
    for (let i = 0; i < 12; i++) { const u = -.85 + 1.6 * rnd(i * 5 + e), v = .92 - .2 * rnd(i), p = i % 2 ? P(u, v) : P(v, u); if (i % 4 === 3) K.rock(p[0], p[1], 2.4, e === 5 ? MARBLE : STONE); else S.shard(p[0], p[1], 3.4, ROOF); }
  });
}

export const obraOficina = (b, era, etapa) => scene(b, () => (b.type === 'mine' ? obraMina : obraCarpintaria)(era, etapa));
export const danoOficina = (b, era, lvl) => scene(b, () => (b.type === 'mine' ? danoMina : danoCarpintaria)(era, lvl));
export const ruinaOficina = (f, era) => scene(f, () => (f.type === 'mine' ? ruinaMina : ruinaCarpintaria)(Math.max(2, era)));
