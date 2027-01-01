// Obra, dano e ruína do Mercado, Posto de fronteira, Quartel e Campo de arqueiros gregos (só no Debug civilizações).
// Um roteiro só: cada prédio diz onde ficam os corpos, as colunas e o que o identifica.
import * as K from './build-kit.js';
import * as S from './site-art.js';
import { column, amphora } from './greece-casa.js';
import { sack } from './greece-store.js';
import { muroPatio } from './greece-wall.js';
import { banca, balanca } from './greece-market.js';
import { lancas, alvo, fardo, arcos } from './greece-military.js';
import { casca, vao, tesoura, corda, pilha, telhas, toras, rombo, quebrada, toco, tambor, viga, escombro, queimado, MAT, MUD, PALE, WOOD } from './greece-city-site.js';
import { caixa, post } from './greece-mining.js';
const { P, scene, shape, pen, beam, soil, tone, oval, log } = K;
const STONE = '#bfb29a', WHITE = '#ebe2cc', MARBLE = '#eee4cc', ROOF = '#bd7744';
const rnd = s => { s = Math.sin(s * 12.9898) * 43758.5453; return s - Math.floor(s); };
const cor = e => (e === 2 ? WHITE : MAT[e]);
const juntas = () => { for (let t = -1.36; t <= 1.36; t += .34) { pen([P(t, -1.36), P(t, 1.36)], 'rgba(120,100,70,.22)', .9); pen([P(-1.36, t), P(1.36, t)], 'rgba(120,100,70,.22)', .9); } };
const chao = e => { if (e < 4) soil(1.5, { c: '#8a6c42', fade: .86 }); else { K.pad(1.42, e === 5 ? '#e4dcc6' : '#d9cdb0', 0, 1.6); juntas(); } };

// corpo: planta, altura da parede, subida do telhado, direção da cumeeira
const V = (x0, x1, y0, y1, h, H, axis = 'x') => ({ v: { x0, x1, y0, y1, h, H, axis } });
const C = (pts, h) => ({ cols: pts.map(([x, y]) => ({ x, y, h })) });
const fila = (x0, x1, y, n) => Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * i / (n - 1), y]);
const filaY = (x, y0, y1, n) => Array.from({ length: n }, (_, i) => [x, y0 + (y1 - y0) * i / (n - 1)]);

const PLANTA = {
  market: e => {
    if (e === 2) return [V(-.75, .55, -1.3, -.65, 30, 14)];
    if (e === 3) return [V(-1.05, .95, -1.32, -.85, 46, 14), C(fila(-.98, .88, -.45, 4), 33)];
    const p = e === 4 ? 48 : 58, m = e === 4 ? 50 : 76;
    return [V(-1.33, -.81, -1.32, -.5, p, 12, 'y'), V(-.81, .81, -1.32, -.85, m, 14), C(fila(-.69, .69, -.5, 4), 32), V(.81, 1.33, -1.32, -.5, p, 12, 'y')];
  },
  outpost: e => {
    const t = { 2: 44, 3: 58, 4: 72, 5: 70 }[e], h = { 2: 24, 3: 34, 4: 40, 5: 56 }[e];
    const casa = V(-.14, 1.14, -1.2, e === 2 ? -.55 : -.62, h, e === 2 ? 14 : 15);
    const torre = e === 2 ? { mirante: t } : V(-1.18, -.46, -1.18, -.46, t, 0);
    return [torre, casa, ...(e === 2 ? [] : [C(fila(-.06, 1.06, -.24, e === 3 ? 3 : 4), e === 5 ? 28 : e === 4 ? 27 : 22)])];
  },
  barracks: e => {
    if (e < 4) return [V(-1.15, 1.15, -1.25, -.66, e === 2 ? 27 : 40, 14), ...(e === 3 ? [C(fila(-1.07, 1.05, -.3, 4), 27)] : [])];
    if (e === 4) return [V(-1.25, 1.15, -1.25, -.66, 46, 15), C(fila(-.58, 1.05, -.3, 4), 33), V(-1.25, -.66, -.66, .5, 46, 15, 'y')];
    return [V(-1.3, 1.15, -1.25, -.66, 68, 16), C(fila(-.58, 1.05, -.3, 4), 27), V(-1.3, -.66, -.66, .5, 42, 14, 'y')];
  },
  archery: e => {
    const y0 = e < 4 ? -1.25 : -.7, h = { 2: 26, 3: 36, 4: 40, 5: 60 }[e];
    return [...(e >= 4 ? [V(-1.3, -.62, -1.32, -.7, e === 4 ? 60 : 82, 14)] : []), V(-1.3, -.72, y0, .45, h, e === 2 ? 13 : 14, 'y'),
      ...(e >= 3 ? [C(filaY(-.34, y0 + .08, .35, 3), e === 3 ? 24 : 27)] : [])];
  },
};
const MURADO = { market: false, outpost: true, barracks: true, archery: false };

// ---------- o que identifica cada prédio ----------
const MERCADORIA = {
  market(e, fase) {
    const bancas = [[-.98, .38, 'vasos', '#c99a45'], [1.04, .3, 'frutas', '#b98a62'], [.42, 1.12, 'frutas', '#9c8a52']];
    if (fase === 'obra') { for (const [x, y] of bancas.slice(0, 2)) { for (const u of [-.31, .31]) for (const d of [-.2, .2]) post(x + u, y + d, 0, d < 0 ? 24 : 18, .035); caixa(x - .27, x + .27, y - .12, y + .2, 0, 9, cor(e)); } toras(.15, 1.05); return; }
    if (fase === 'dano') { banca(-.98, .38, e, '#c99a45', 'vasos'); quebrada(-.5, .82); viga([.6, .9, 3], [1.1, .72, 3]); return; }
    // ruína: bancas derrubadas, toldo no chão, balança tombada
    for (const [x, y, , c] of bancas) { shape([P(x - .34, y - .1), P(x + .22, y - .22), P(x + .36, y + .16), P(x - .18, y + .24)], c, () => pen([P(x - .05, y - .16), P(x + .1, y + .2)], '#efe4c6', 5), 1.6); viga([x - .3, y + .28, 3], [x + .28, y - .05, 12]); post(x - .31, y - .2, 0, 9, .035); }
    beam([P(-.2, .5, 3), P(.3, .36, 5)], 2.6, WOOD); const [a, b] = P(.34, .35, 3); oval(a, b, 5, 2.4, '#c8963c', 1.2);
    quebrada(-.6, .9); quebrada(.75, .75, '#d6b47c'); sack(-.74, 1.05, .7); sack(1.18, .8, .8);
  },
  outpost(e, fase) {
    const logs = () => { for (const [d, z] of [[0, 2.4], [.14, 2.4], [.07, 6.4]]) log(P(-1.18, .2 + d, z), P(-.78, .2 + d, z), 2.6); };
    if (fase === 'obra') { logs(); pilha(-1.12, .66, '#b7a78b'); sack(.84, .22, .8); return; }
    if (fase === 'dano') { quebrada(.5, .72, '#d6b47c'); viga([-.2, .9, 3], [.4, .8, 3]); return; }
    logs(); sack(.6, .3, .95); sack(.86, .56, .7); quebrada(.35, .75, '#d6b47c'); quebrada(-.5, .9, '#d6b47c');
  },
  barracks(e, fase) {
    const escudo = (x, y) => { const [a, b] = P(x, y, 1.5); oval(a, b, 7.4, 4.2, e === 5 ? '#e9b93a' : '#c8963c', 1.5); oval(a, b, 5.4, 3, '#8f6426', 1); };
    const lanca = (a, b) => { pen([P(...a, 2), P(...b, 2)], '#2a1a12', 2.6); pen([P(...a, 2), P(...b, 2)], '#b98a55', 1.3); };
    if (fase === 'obra') { lancas(e < 4 ? -1.12 : -1.22, e < 4 ? -.5 : -.74, e < 4 ? .7 : .9); return; }
    if (fase === 'dano') { escudo(.55, .95); lanca([.1, .85], [.75, .62]); return; }
    for (const x of [-1.1, -.55]) post(x, .8, 0, 7); lanca([-1.15, .95], [-.35, .72]); lanca([-.9, 1.05], [-.4, .5]); lanca([.1, .9], [.8, .55]);
    escudo(.85, .85); escudo(1.1, .55); escudo(.35, .55);
  },
  archery(e, fase) {
    const anteparo = (alto, quebra) => { if (e < 3) return; const z = { 3: 14, 4: 20, 5: 24 }[e] * alto; if (quebra) { S.course('L', -.2, 1.32, -1.18, .12, S.steps(6, z, z * .3, 7), MAT[e], null); return; } caixa(-.2, 1.32, -1.3, -1.18, 0, z, MAT[e], true); };
    if (fase === 'obra') { anteparo(e === 2 ? 0 : .6); for (const x of [.02, .55, 1.08]) for (const d of [-.1, .1]) beam([P(x + d, -.76), P(x, -.84, 17)], 1.8, WOOD); pilha(.8, .2, MAT[e]); return; }
    if (fase === 'dano') { for (const [a, b] of [[[.2, .2], [.7, .45]], [[.5, .75], [.95, .55]]]) { pen([P(...a, 2), P(...b, 2)], '#2a1a12', 2.2); pen([P(...a, 2), P(...b, 2)], '#b98a55', 1.1); } return; }
    anteparo(1, true); alvo(.55, -.82);
    for (const x of [.05, 1.05]) { const [a, b] = P(x, -.55, 2); oval(a, b, 10, 5.6, '#d6b47c', 1.4); oval(a, b, 6.4, 3.6, '#efe4c6', 1); oval(a, b, 3.2, 1.8, '#a8433a', 1); beam([P(x - .2, -.75, 2), P(x + .15, -.4, 2)], 1.8, WOOD); }
    fardo(1.0, .2); amphora(-.5, .72, .7); quebrada(.2, .9);
    for (const [a, b] of [[[.1, .2], [.6, .4]], [[.4, .6], [.9, .35]], [[-.1, .55], [.3, .95]]]) { pen([P(...a, 2), P(...b, 2)], '#2a1a12', 2.2); pen([P(...a, 2), P(...b, 2)], '#b98a55', 1.1); }
  },
};

// trechos baixos na frente: fecham o cercado quando a frente ainda não subiu (ou já caiu), com o vão da entrada
function baixo() {
  const c = '#b7a78b', B = 1.38;
  S.course('R', -B, B, B, .11, [5, 5, 5, 5, 5, 5], c, null); S.course('L', -B, -.42, B, .11, [5, 5, 5], c, null); S.course('L', .52, B, B, .11, [5, 5, 5], c, null);
}
// ---------- obra ----------
// torre de vigia de madeira do Posto II
function mirante(alto, pronto) {
  const x0 = -1.18, x1 = -.46;
  for (const [x, y] of [[x0, x0], [x1, x0], [x0, x1], [x1, x1]]) post(x, y, 0, alto, .055);
  beam([P(x0, x1, 0), P(x1, x1, alto * .8)], 2.4, WOOD); beam([P(x1, x0, 0), P(x1, x1, alto * .8)], 2.4, WOOD);
  if (pronto) caixa(x0 - .06, x1 + .06, x0 - .06, x1 + .06, alto, alto + 4, '#a8743f');
}
function obra(type, e, etapa) {
  const plano = PLANTA[type](e), c = cor(e), m = MAT[e];
  chao(e);
  if (etapa === 0) {
    for (const p of plano) if (p.v) corda([[p.v.x0 - .03, p.v.y0 - .03], [p.v.x1 + .03, p.v.y0 - .03], [p.v.x1 + .03, p.v.y1 + .03], [p.v.x0 - .03, p.v.y1 + .03]]);
    if (type === 'outpost' && e === 2) corda([[-1.18, -1.18], [-.46, -1.18], [-.46, -.46], [-1.18, -.46]]);
    pilha(-.7, .55, m); pilha(-.35, .85, m, 2); telhas(.25, .45); toras(.45, .85); return;
  }
  const meia = etapa === 1;
  if (MURADO[type]) muroPatio(false);
  let primeiro = null;
  for (const p of plano) {
    if (p.mirante) { mirante(meia ? p.mirante * .55 : p.mirante, !meia); if (!meia) for (const [x, y] of [[-1.18, -1.18], [-.46, -1.18], [-1.18, -.46], [-.46, -.46]]) post(x, y, 48, 16, .035); }
    else if (p.v) {
      const { x0, x1, y0, y1, h, H, axis } = p.v, alto = meia ? h * .5 : h;
      primeiro ||= p.v;
      casca([x0, x1, y0, y1], alto, meia ? alto * .65 : alto, c, .08);
      { const M = K.face('L', x0, x1, y1); vao(M, M.len / 2, 0, Math.min(12, M.len * .45), Math.min(21, alto - 3)); }
      if (!meia) {
        if (H) tesoura(axis, axis === 'x' ? x0 : y0, axis === 'x' ? x1 : y1, axis === 'x' ? y0 : x0, axis === 'x' ? y1 : x1, h, H, .85);
        else { for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) post(x, y, h, 18, .04); beam([P(x0, y1, h + 18), P(x1, y1, h + 18), P(x1, y0, h + 18)], 2.4, PALE); }
      }
    } else p.cols.forEach(({ x, y, h }, i) => { if (meia) toco(x, y, 0, 8 + 5 * (i % 3), m, .058); else { column(x, y, 0, h, .058, c); } });
    if (!meia && p.cols) { const a = p.cols[0], b = p.cols[p.cols.length - 1]; beam([P(a.x, a.y, a.h + 2), P(b.x, b.y, b.h + 2)], 4, m); }
  }
  const p = primeiro;
  S.scaffold('y', p.y0 + .06, p.y1 - .04, p.x1 + .06, (meia ? p.h * .5 : p.h) * .9, p.y1 - p.y0 > .55);
  if (e >= 4) S.crane(-.2, .2, (meia ? p.h * .6 : p.h) + 8, '#b7a78b');
  MERCADORIA[type](e, 'obra');
  pilha(-.45, .7, m, meia ? 3 : 1); telhas(.15, .55);
  if (MURADO[type]) { if (meia) baixo(); else muroPatio(true); }
}

// ---------- dano ----------
// paredes à vista do prédio pronto: [lado, a0, a1, at, altura, posição]; telhados onde abrem os rombos e nasce o fogo
const FRENTE = {
  market: { 2: [['L', -.75, .55, -.65, 30, .48], ['R', -1.3, -.65, .55, 30, .8]], 3: [['R', -1.32, -.85, .95, 46, .5], ['L', -1.05, .95, -.85, 32, .34]], 4: [['R', -1.32, -.5, 1.33, 48, .4], ['L', -1.33, -.81, -.5, 48, .16]], 5: [['R', -1.32, -.5, 1.33, 58, .4], ['L', -.81, .81, -.85, 72, .3]] },
  outpost: { 2: [['R', -1.2, -.55, 1.14, 24, .5], ['L', -.14, 1.14, -.55, 22, .9]], 3: [['L', -1.18, -.46, -.46, 54, .3], ['R', -1.2, -.62, 1.14, 34, .5]], 4: [['L', -1.18, -.46, -.46, 64, .2], ['R', -1.2, -.62, 1.14, 40, .5]], 5: [['L', -1.18, -.46, -.46, 62, .2], ['R', -1.2, -.62, 1.14, 52, .5]] },
  barracks: { 2: [['L', -1.15, 1.15, -.66, 27, .3], ['R', -1.25, -.66, 1.15, 27, .5]], 3: [['R', -1.25, -.66, 1.15, 40, .5], ['L', -1.15, 1.15, -.66, 26, .2]], 4: [['L', -1.25, -.66, .5, 44, .2], ['R', -1.25, -.66, 1.15, 44, .5]], 5: [['L', -1.3, -.66, .5, 40, .2], ['R', -1.25, -.66, 1.15, 64, .5]] },
  archery: { 2: [['L', -1.3, -.72, .45, 26, .2], ['R', -1.25, .45, -.72, 24, .18]], 3: [['L', -1.3, -.72, .45, 34, .2], ['R', -1.25, .45, -.72, 22, .2]], 4: [['L', -1.3, -.72, .45, 38, .2], ['R', -1.32, -.7, -.62, 56, .5]], 5: [['L', -1.3, -.72, .45, 56, .2], ['R', -1.32, -.7, -.62, 78, .5]] },
};
const TETO = {
  market: { 2: [[-.35, -.8, 39], [.2, -.75, 37]], 3: [[-.55, -.95, 53], [.4, -.7, 42]], 4: [[-1.1, -.8, 56], [.3, -.95, 58]], 5: [[-1.1, -.8, 66], [.3, -.95, 84]] },
  outpost: { 2: [[.3, -.75, 31], [-.72, -.6, 74]], 3: [[.3, -.75, 42], [-.75, -.6, 88]], 4: [[.3, -.75, 48], [-.75, -.6, 105]], 5: [[.3, -.75, 64], [-.75, -.6, 112]] },
  barracks: { 2: [[-.5, -.8, 36], [.5, -.8, 36]], 3: [[-.5, -.8, 49], [.5, -.5, 38]], 4: [[.3, -.8, 56], [-.85, -.1, 57]], 5: [[.3, -.8, 80], [-.85, -.1, 52]] },
  archery: { 2: [[-.9, -.6, 35], [-.9, 0, 35]], 3: [[-.85, -.6, 46], [-.85, 0, 46]], 4: [[-.85, -.2, 50], [-.9, -1.0, 70]], 5: [[-.85, -.2, 70], [-.9, -1.0, 92]] },
};
export const telhadosPatio = (type, e) => TETO[type][e];
function dano(type, e, lvl) {
  const f = FRENTE[type][e], c = cor(e);
  f.forEach(([side, a0, a1, at, h, u], i) => {
    const M = K.face(side, a0, a1, at), len = h * .45 * (lvl === 1 ? .8 : 1);
    S.crack(M, M.len * u, h * (i ? .3 : .42), len, lvl);
    if (lvl === 2) S.crack(M, M.len * (u > .5 ? u - .3 : u + .3), h * .15, len * .7, lvl);
  });
  rombo(...TETO[type][e][0], lvl === 1 ? .8 : 1.35);
  if (lvl === 2) {
    const [side, a0, a1, at, h] = f[0], M = K.face(side, a0, a1, at);
    S.breach(M, 0, 1, 0, Math.min(10, M.len * .25), Math.min(16, h * .45), e === 2 ? '#d8bd8c' : MAT[e]);
    rombo(...TETO[type][e][1], 1.1);
    MERCADORIA[type](e, 'dano');
    if (e >= 3) { tambor(-.05, .22, c, .065); tambor(.16, .32, c, .065); }
  }
  for (let i = 0, n = lvl === 1 ? 7 : 20; i < n; i++) {
    const x = -1.1 + 2.2 * rnd(i * 7 + e), y = -.15 + .5 * rnd(i * 3 + 1), p = P(x, y);
    if (i % 3 === 0) K.rock(p[0], p[1], lvl > 1 ? 3.2 : 2.3, e === 5 ? MARBLE : STONE); else S.shard(p[0], p[1], lvl > 1 ? 4.2 : 3, ROOF);
  }
}

// ---------- ruína ----------
function ruina(type, e) {
  const plano = PLANTA[type](e), c = cor(e), m = c === WHITE ? MUD : c, t = .1;
  queimado(1.5, e);
  if (MURADO[type]) { muroPatio(false); baixo(); }
  const pinta = M => K.stones(M, 0, M.len, 0, 100, { row: 5, block: 9, all: .55 });
  const muro = (side, a0, a1, at, hi, lo, n) => S.course(side, a0, a1, at, t, S.steps(n, hi, lo, 8), m, pinta);
  for (const p of plano) {
    if (p.mirante) { for (const [x, y, h] of [[-1.18, -1.18, 30], [-.46, -1.18, 14], [-1.18, -.46, 18], [-.46, -.46, 8]]) post(x, y, 0, h, .055); viga([-1.15, -.5, 22], [-.2, -.35, 3]); viga([-1.1, -1.1, 26], [-.5, -.2, 3]); }
    else if (p.v) {
      const { x0, x1, y0, y1, h, H } = p.v, w = x1 - x0, d = y1 - y0, n = a => Math.max(3, Math.round(a / .24));
      // a torre do Posto continua alta: é o que o identifica
      const alt = H ? h * .72 : h * .85;
      muro('L', x0, x1 - w * .08, y0 + t, alt, alt * .35, n(w)); muro('R', y0 + t, y1 - d * .1, x0 + t, alt * .85, alt * .25, n(d));
      escombro((x0 + x1) / 2, (y0 + y1) / 2, Math.min(w, d, 1) * .55, c);
      viga([x0 + .1, y1 - .1, alt * .5], [x1 - .1, y0 + .1, 4]);
      muro('R', y1 - d * .3, y1, x1, Math.min(16, h * .35), 6, 3); muro('L', x0, x0 + w * .3, y1, 7, Math.min(18, h * .4), 3);
    } else { p.cols.forEach(({ x, y, h }, i) => toco(x, y, 0, h * [.75, .25, .5, .35][i % 4], c, .058)); const a = p.cols[0]; tambor(a.x + .25, a.y + .2, c, .062); tambor(a.x + .45, a.y + .32, c, .062); }
  }
  MERCADORIA[type](e, 'ruina');
  for (let i = 0; i < 26; i++) {
    const x = -1.2 + 2.4 * rnd(i * 5 + e), y = -.35 + 1.4 * rnd(i * 11 + 3), p = P(x, y);
    if (i % 4 === 3) K.rock(p[0], p[1], 2.8, e === 5 ? MARBLE : STONE); else S.shard(p[0], p[1], 3.4, ROOF);
  }
}

export const obraPatio = (b, era, etapa) => scene(b, () => obra(b.type, era, etapa));
export const danoPatio = (b, era, lvl) => scene(b, () => dano(b.type, era, lvl));
export const ruinaPatio = (f, era) => scene(f, () => ruina(f.type, Math.max(2, era)));
