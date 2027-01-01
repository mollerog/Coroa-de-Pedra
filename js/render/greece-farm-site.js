// Obra da Lavoura e obra, dano e ruína do Moinho d'água gregos (só no Debug civilizações). A Lavoura dá para andar por cima: o jogo não desenha dano nem ruína nela.
import * as K from './build-kit.js';
import * as S from './site-art.js';
import { column } from './greece-casa.js';
import { sack } from './greece-store.js';
import { top, caixa, post, muroTras, muroFrente, cercaEspinho, oliveira, terra, OLIV, E, ampulheta, roda, canal, noPiso } from './greece-fields.js';
import { casca, vao, tesoura, corda, pilha, telhas, feixes, toras, rombo, quebrada, toco, tambor, viga, escombro, queimado, MAT, MUD, CLAY, PALE, WOOD } from './greece-city-site.js';
const { P, scene, shape, pen, beam, soil, tone, oval } = K;
const STONE = '#bfb29a', WHITE = '#ebe2cc', B3 = '#d2b684', B4 = '#e4d5ae', MARBLE = '#eee4cc', ROOF = '#bd7744', DRY = '#6a5a48';
const rnd = s => { s = Math.sin(s * 12.9898) * 43758.5453; return s - Math.floor(s); };

// ---------- Lavoura: a casa do canto cresce no mesmo lugar ----------
const CASA = { 2: [WHITE, 13, 7, 1], 3: [B3, 17, 9, 1.18], 4: [B4, 20, 10, 1.25], 5: [MARBLE, 36, 11, 1.25] };
function obraLavoura(e, etapa) {
  soil(1.04, { c: '#6f4e30', k: .9, sq: .2, bits: 0 });
  const [c, h, H, k] = CASA[e] || [], x0 = -.84, y0 = -.84;
  if (etapa === 0) {
    oliveira(...OLIV, e > 1 ? .7 + .1 * e : .65);
    corda([[-E, -E], [E, -E], [E, E], [-E, E]]);
    pilha(-.5, -.3, e === 1 ? MUD : MAT[e]); toras(-.1, .45); if (e === 1) feixes(-.5, .2); else telhas(-.5, .2); return;
  }
  const meia = etapa === 1;
  if (e === 1) {
    cercaEspinho([[-E, -E], [E, -E]], [[-E, -E], [-E, E]]);
    if (!meia) terra();
    for (const [x, y] of [[-.82, -.82], [-.42, -.82], [-.82, -.48], [-.42, -.48]]) post(x, y, y < -.6 ? 18 : 14);
    if (!meia) { for (const y of [-.82, -.48]) beam([P(-.86, y, y < -.6 ? 18 : 14), P(-.38, y, y < -.6 ? 18 : 14)], 2, PALE); for (let i = 0; i <= 3; i++) { const x = -.84 + i * .15; beam([P(x, -.86, 19), P(x, -.44, 15)], 1.6, PALE); } }
    oliveira(...OLIV, .65);
    cercaEspinho([[E, -E], [E, meia ? 0 : E]]); if (!meia) cercaEspinho([[-E, E], [-.22, E]]);
    feixes(-.5, -.15); toras(.1, .5); return;
  }
  muroTras(meia ? 5 : 9); if (!meia) terra();
  const x1 = x0 + .48 * k, y1 = y0 + .4 * k, alt = meia ? h * .55 : h;
  casca([x0, x1, y0, y1], alt, meia ? alt * .65 : alt, c, .06);
  { const M = K.face('L', x0, x1, y1); vao(M, M.len / 2, 0, 7, Math.min(13, alt - 3)); }
  if (!meia) tesoura('x', x0, x1, y0, y1, h, H, .9);
  S.scaffold('y', y0 + .05, y1 - .05, x1 + .05, alt * .85, false);
  oliveira(...OLIV, .7 + .1 * e);
  if (!meia) muroFrente(5);
  else {   // fiada baixa fechando o cercado, com o vão da entrada
    const c = '#ab9d83';
    S.course('R', -E, E, E, .1, [5, 5, 5, 5, 5], c, null); S.course('L', -E, -.36, E, .1, [5, 5], c, null); S.course('L', .36, E, E, .1, [5, 5], c, null);
  }
  pilha(-.15, -.6, MAT[e], meia ? 3 : 1); if (meia) telhas(-.5, .1); toras(.1, .5);
}

// ---------- Moinho ----------
const PISO = { 2: 0, 3: 0, 4: 3, 5: 8 };
const piso = e => {
  if (e === 4) { K.pad(1, '#d9cdb0', 0, 1.6); caixa(-1, .98, -1, .98, 0, 3, B4); }
  if (e === 5) { K.pad(1, '#d9cdb0', 0, 1.6); caixa(-1.04, 1.02, -1.04, 1.02, 0, 4, MARBLE); caixa(-1.02, 1, -1.02, 1, 4, 8, MARBLE); }
};
// casa do moinho por era: planta, altura, subida do telhado e cumeeira
const CORPO = { 2: [-.85, .1, -.82, -.1, 26, 13, 'y'], 3: [-.9, .2, -.88, -.15, 40, 14, 'x'], 4: [-.92, .12, -.9, 0, 54, 18, 'y'], 5: [-.94, .38, -.96, -.36, 94, 22, 'x'] };
const ALA5 = [-.94, .38, -.36, .66];   // corredor térreo da Era V
const COLS3 = [-.82, -.35, .12];
// aqueduto das Eras IV e V: poço, pilar, canal e roda
const AQ = { 4: { agua: [.5, .82, -.4, .9, 4], pilar: [.58, .74, -.86, -.68, 3, 48], canal: [.66, -.9, .08, 48, WOOD], roda: [.66, .22, 22, 18] }, 5: { agua: [.56, .93, -.62, 1, 9], pilar: [.66, .82, -1.0, -.84, 8, 66], canal: [.74, -1.01, .06, 66, MARBLE, '#e9b93a'], roda: [.74, .22, 32, 26] } };
const tanque = (e, c) => { const [x0, x1, y0, y1, z] = AQ[e].agua; top(x0, x1, y0, y1, z, c); };
function paredes(e, fr, meia) {
  const [x0, x1, y0, y1, h] = CORPO[e], z = PISO[e], c = e === 2 ? WHITE : MAT[e];
  noPiso(z, () => casca([x0, x1, y0, y1], (h - z) * fr, (h - z) * (meia ? fr * .65 : fr), c, .08));
}
function obraMoinho(e, etapa) {
  soil(e === 5 ? 1.16 : e === 4 ? 1.1 : e === 3 ? 1.08 : 1.04, { c: '#8a6c42', k: .82 });
  const m = MAT[e];
  if (etapa === 0) {
    const [x0, x1, y0, y1] = CORPO[e];
    corda([[x0 - .05, y0 - .05], [x1 + .05, y0 - .05], [x1 + .05, (e === 5 ? ALA5[3] : y1) + .05], [x0 - .05, (e === 5 ? ALA5[3] : y1) + .05]]);
    if (e >= 4) { const [a, b, c, d] = AQ[e].agua; corda([[a, c], [b, c], [b, d], [a, d]]); }
    pilha(-.7, .75, m); telhas(-.2, .72); toras(-.6, .9); ampulheta(.4, .45, .6, false); return;
  }
  const meia = etapa === 1, fr = meia ? .5 : 1, [x0, x1, y0, y1, h, H, eixo] = CORPO[e], z = PISO[e];
  piso(e);
  if (e >= 4) tanque(e, DRY);
  paredes(e, fr, meia);
  { const M = K.face('L', x0, x1, y1); if (e !== 5) vao(M, M.len / 2, z, 13, Math.min(e === 2 ? 18 : 23, (h - z) * fr - 3)); }
  if (e === 5 && !meia) { const M = K.face('L', x0, x1, y1); for (const t of [.29, .5, .71]) vao(M, M.len * t, 72, 6, 11); }
  if (!meia) tesoura(eixo, eixo === 'x' ? x0 : y0, eixo === 'x' ? x1 : y1, eixo === 'x' ? y0 : x0, eixo === 'x' ? y1 : x1, h, H, .85);
  if (e === 3) {
    COLS3.forEach((x, i) => { if (meia) toco(x, .2, 0, 10 + 5 * (i % 2), B3, .06); else column(x, .2, 0, 27, .06, B3); });
    if (!meia) { for (const y of [.15, .26]) beam([P(-.89, y, 29), P(.19, y, 29)], 4, B3); for (let i = 0; i <= 4; i++) { const x = -.88 + i * .265; beam([P(x, -.14, 38), P(x, .28, 30)], 1.8, PALE); } }
  }
  if (e === 5) {
    const [a, b, c, d] = ALA5, alt = meia ? 22 : 44;
    noPiso(8, () => casca(ALA5, alt, meia ? 14 : alt, MARBLE, .08));
    { const M = K.face('L', a, b, d); vao(M, M.len / 2, 8, 13, Math.min(22, alt - 3)); }
    if (!meia) tesoura('y', c, d, a, b, 52, 17, .8);
    S.scaffold('x', a + .05, a + .45, d + .04, alt + 8, true);
  }
  if (e >= 4) {
    const a = AQ[e], [px0, px1, py0, py1, pz0, pz1] = a.pilar, alto = meia ? pz0 + (pz1 - pz0) * .5 : pz1;
    caixa(px0, px1, py0, py1, pz0, alto, m, true);
    if (!meia) { canal(...a.canal); top(a.canal[0] - .06, a.canal[0] + .06, a.canal[1] + .02, a.canal[2], a.canal[3] + 6, DRY); roda(...a.roda); }
    S.crane(-.7, .55, (meia ? h * .6 : h) + 10, '#b7a78b');
    noPiso(z, () => { pilha(-.55, e === 5 ? .78 : .45, m, meia ? 3 : 1); ampulheta(-.05, .68, .65, false); });
  } else {
    S.scaffold('y', y0 + .06, y1 - .06, x1 + .06, h * fr * .88, e === 2);
    ampulheta(e === 2 ? .6 : .68, e === 2 ? .34 : .46, e === 2 ? .85 : 1, false);
    pilha(-.65, .45, m, meia ? 3 : 1); telhas(-.15, .5); toras(-.4, .75);
  }
}
// paredes à vista do Moinho pronto: [lado, a0, a1, at, altura, posição da rachadura]; e onde abrem os rombos do telhado
const FRENTE = {
  2: [['L', -.85, .1, -.1, 26, .14], ['R', -.82, -.1, .1, 26, .82], ['L', -.85, .1, -.1, 26, .86]],
  3: [['R', -.88, -.15, .2, 40, .2], ['R', -.88, -.15, .2, 40, .82], ['L', -.9, .2, -.15, 26, .16]],
  4: [['L', -.92, .12, 0, 52, .34], ['R', -.9, 0, .12, 52, .8], ['L', -.92, .12, 0, 52, .7]],
  5: [['L', -.94, .38, .66, 44, .34], ['R', -.96, -.36, .38, 88, .8], ['L', -.94, .38, -.36, 40, .2]],
};
const TELHADOS = { 2: [[-.6, -.4, 35], [-.2, -.25, 34]], 3: [[-.5, -.35, 50], [-.05, -.3, 50]], 4: [[-.62, -.35, 66], [-.18, -.55, 68]], 5: [[-.5, .2, 63], [-.3, -.55, 108]] };
export const telhadosMoinho = e => TELHADOS[e];
function cacos(e, n, raio, grave) {
  for (let i = 0; i < n; i++) { const u = -.85 + 1.4 * rnd(i * 7 + e), v = raio - .12 * rnd(i), p = i % 2 ? P(u, v) : P(-v, u); if (i % 3 === 0) K.rock(p[0], p[1], grave ? 3.2 : 2.3, e === 5 ? MARBLE : STONE); else S.shard(p[0], p[1], grave ? 4.2 : 3, ROOF); }
}
function danoMoinho(e, lvl) {
  const f = FRENTE[e], z = PISO[e];
  f.slice(0, lvl === 1 ? 2 : 3).forEach(([side, a0, a1, at, h, u]) => { const M = K.face(side, a0, a1, at); S.crack(M, M.len * u, z + h * .22, h * .45 * (lvl === 1 ? .8 : 1), lvl); });
  if (lvl === 2) {
    const [side, a0, a1, at, h] = f[0], M = K.face(side, a0, a1, at);
    S.breach(M, 0, 1, z, Math.min(9, M.len * .25), Math.min(15, h * .42), e === 2 ? '#d8bd8c' : MAT[e]);
    TELHADOS[e].forEach(([x, y, h2], i) => rombo(x, y, h2, i ? .9 : 1.15));
    noPiso(z, () => { quebrada(-.5, e === 5 ? .86 : .5, '#d9c79a'); viga([-.15, .8, 3], [.35, .9, 3]); if (e === 3) { tambor(.05, .52, B3, .062); tambor(.2, .38, B3, .062); } });
  }
  noPiso(z, () => cacos(e, lvl === 1 ? 5 : 13, e >= 4 ? .96 : .82, lvl > 1));
}
// roda caída, deitada no chão e quebrada
function rodaCaida(x, y, r) {
  const pt = (a, q) => P(x + Math.cos(a) * q, y + Math.sin(a) * q, 2.5), aro = q => Array.from({ length: 27 }, (_, i) => pt(.5 + i / 26 * Math.PI * 1.65, q));
  for (const [q, w] of [[r, 5], [r * .55, 3]]) { pen(aro(q), '#2a1a12', w + 1.6); pen(aro(q), '#8a5a30', w); }
  for (const a of [.7, 1.7, 2.7, 3.7, 4.7]) { pen([pt(a, 0), pt(a, r)], '#2a1a12', 3.6); pen([pt(a, 0), pt(a, r)], '#a8743f', 1.8); }
  oval(...pt(0, 0), 3.4, 2.2, '#5a3a20', 1.3);
}
function ruinaMoinho(e) {
  queimado(e >= 4 ? 1.14 : 1.06, e);
  const z = PISO[e], c = e === 2 ? WHITE : MAT[e], m = c === WHITE ? MUD : c, t = .09, [x0, x1, y0, y1, h] = CORPO[e], H = (h - z) * .75;
  const pinta = M => K.stones(M, 0, M.len, 0, 100, { row: 5, block: 9, all: .55 });
  const muro = (side, a0, a1, at, hi, lo, n) => S.course(side, a0, a1, at, t, S.steps(n, hi, lo, 8), m, pinta);
  piso(e);
  if (e >= 4) tanque(e, '#4d6f80');
  noPiso(z, () => {
    muro('L', x0, x1 - .05, y0 + t, H, H * .35, 6); muro('R', y0 + t, y1 - .1, x0 + t, H * .8, H * .25, 5);
    escombro((x0 + x1) / 2, (y0 + y1) / 2, .34, c);
    viga([x0 + .1, y1 - .15, H * .5], [x1 - .15, y0 + .15, 4]);
    muro('R', y1 - .3, y1, x1, 14, 6, 3); muro('L', x0, x0 + .35, y1, 8, 16, 3);
    if (e === 3) { COLS3.forEach((x, i) => toco(x, .2, 0, [20, 8, 13][i], B3, .06)); tambor(-.1, .55, B3, .062); tambor(.15, .68, B3, .062); }
    if (e === 5) { const [a, b, c2, d] = ALA5; muro('R', c2, d - .1, a + t, 22, 8, 5); escombro(-.3, .15, .34, c); muro('L', a, a + .4, d, 10, 18, 3); muro('R', d - .3, d, b, 16, 6, 3); }
  });
  if (e >= 4) {
    const [px0, px1, py0, py1, pz0, pz1] = AQ[e].pilar, X = AQ[e].roda[0];
    caixa(px0, px1, py0, py1, pz0, pz0 + (pz1 - pz0) * .55, m, true);
    viga([X, -.7, z + 24], [X - .02, .05, z + 3]);   // o canal partido
    rodaCaida(X - .03, .45, e === 5 ? .36 : .28);
  } else viga([.3, .75, 3], [.85, .55, 3]);
  // a mó é o que identifica o moinho: sobrevive
  noPiso(z, () => { ampulheta(e === 2 ? .6 : e === 3 ? .68 : -.45, e === 2 ? .34 : e === 3 ? .46 : e === 4 ? .55 : .8, e >= 4 ? .65 : e === 2 ? .85 : 1, false); quebrada(-.1, e >= 4 ? .8 : .6, '#d9c79a'); sack(-.75, e >= 4 ? .7 : .45, .8); });
  noPiso(z, () => cacos(e, 13, e >= 4 ? .96 : .86, false));
}

export const obraRoca = (b, era, etapa) => scene(b, () => (b.type === 'farm' ? obraLavoura : obraMoinho)(era, etapa));
export const danoRoca = (b, era, lvl) => scene(b, () => danoMoinho(era, lvl));
export const ruinaRoca = (f, era) => scene(f, () => ruinaMoinho(Math.max(2, era)));
