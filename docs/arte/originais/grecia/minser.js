// Mina (1x1, na jazida) e Serraria (2x2, nas árvores) gregas: primeira rodada, só volumes. Eras II–V.
import * as K from '/js/render/build-kit.js';
import { cam, G } from '/js/state.js';
import { setContext, style } from '/js/render/draw.js';
import { worldToScreen } from '/js/camera.js';
import { mass, ore, tracks, cart } from '/js/render/works-art.js';
import { walls, column, roof, acro, acroR } from '/amostra/casa.js';
import { friso, janela } from '/amostra/deposito.js';
import { TEAM_COLORS, TEAM_COLORS_DARK } from '/js/config.js';
const TEAM = TEAM_COLORS[0], DARK_T = TEAM_COLORS_DARK[0], GOLD = '#e9b93a', EP = K.EDGE_PX;
// disco do frontão, no plano da face ('L': y fixo; 'R': x fixo)
function disco(face, x, y, z, r) {
  const at = (q, a) => face === 'L' ? P(x + Math.cos(a) * q / EP, y, z + Math.sin(a) * q) : P(x, y + Math.cos(a) * q / EP, z + Math.sin(a) * q);
  for (const [q, c, w] of [[r, '#c8963c', 1.2], [r * .45, '#8a6428', 0]]) shape(Array.from({ length: 20 }, (_, i) => at(q, i * Math.PI / 10)), c, null, w);
}
// pano do time pendurado, num plano de face 'L' em y
function pano(x, y, z, w, len, gold) { const M = K.face('L', x - .2, x + .2, y); K.cloth(M, M.len / 2, z, w, len, TEAM, DARK_T, gold); }
const estandarte = (x, y, h, w, len) => K.standard(x, y, h, { team: TEAM, dark: DARK_T }, false, w, len);
const filete = (a, b) => { pen([a, b], '#2a1a12', 3.2); pen([a, b], GOLD, 1.8); };
// (sem toco: não cabia sem sobrepor)
const serragem = z => { for (const [x, y, rx] of [[.04, .56, 17], [-.2, .62, 8], [.3, .66, 7]]) oval(...P(x, y, z), rx, rx * .42, 'rgba(222,186,122,.6)'); };
const { P, scene, shape, pen, beam, oval, tone, flat, lit, soil, lathe, log } = K;
const STONE = '#bfb29a', WHITE = '#ebe2cc', B3 = '#d2b684', B4 = '#e4d5ae', MARBLE = '#eee4cc', ROOF = '#bd7744', WOOD = '#8a5a30', ROCK = '#94806a';
const top = (x0, x1, y0, y1, z, c) => shape([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], c, null, 1.4);
const caixa = (x0, x1, y0, y1, z0, z1, c, st) => { walls(x0, x1, y0, y1, z0, z1, c, st); top(x0, x1, y0, y1, z1, tone(c, 1.08)); };
const post = (x, y, z, h, r = .045) => lathe(x, y, [[z, r], [z + h, r * .9]], WOOD, null, 1.3);
// guindaste grego (geranos): duas pernas em A, roldana no alto, corda e a carga pendurada
function guindaste(x, y, h, carga, z0 = 0) {   // z0 = altura do piso onde os pés assentam
  const a = P(x - .18, y, z0), b = P(x + .18, y, z0), t = P(x, y, h), back = P(x, y - .28, z0);
  beam([back, t], 1.8, tone(WOOD, .8)); beam([a, t], 3, WOOD); beam([b, t], 3, WOOD);
  beam([P(x - .1, y, h * .5), P(x + .1, y, h * .5)], 2, WOOD);
  const p = P(x, y + .16, h - 2); beam([t, p], 2.4, WOOD); pen([p, P(x, y + .16, carga.z + 4)], '#3a2418', 1.2);
  oval(p[0], p[1] + 1, 2.4, 2.4, '#6b6f77', 1.2); carga.f(x, y + .16, carga.z);
}
// ---------- Mina ----------
const boca = (x0, x1, y, h) => { const M = K.face('L', x0, x1, y); shape([M(0, 0), M(M.len, 0), M(M.len, h), M(0, h)], '#1c1210', null, 1.3); };
function morro(k = 1, aberto) {
  mass(.08, -.36, 14 * k, 27 * k, tone(ROCK, .92), 1); mass(-.34, -.1, 12 * k, 22 * k, tone(ROCK, .96), 2);
  mass(-.1, -.12, 20 * k, 35 * k, ROCK, 3);
  if (aberto) mass(.1, -.3, 10 * k, 19 * k, tone(ROCK, 1.03), 4); else { mass(.27, -.2, 12 * k, 22 * k, tone(ROCK, 1.03), 4); mass(.38, .03, 8, 11, tone(ROCK, .98), 5); }
}
function saida() {   // trilho, carrinho e minério: o mesmo lugar em todas as eras
  const l = ore(false); tracks(-.03, .16, .68); cart(-.03, .54, l); l(.36, .2, 1, 2.6); l(.44, .3, 1, 2); l(.34, .34, 1, 1.7);
}
// portal saliente do morro: dois pés, verga e (opcional) frontão virado para a frente
function portal(c, o) {
  const x0 = -.34, x1 = .28, y0 = -.02, y1 = .15, h = o.h, w = o.w;
  boca(x0 + w, x1 - w, y1 - .1, h);
  if (o.col) { caixa(x0, x1, y0, y0 + .05, 0, h, tone(c, .9)); boca(x0 + .1, x1 - .1, y0 + .05, h - 3); column(x0 + .06, y1 - .02, 0, h, .06, c); column(x1 - .06, y1 - .02, 0, h, .06, c); }
  else { caixa(x0, x0 + w, y0, y1, 0, h, c, true); caixa(x1 - w, x1, y0, y1, 0, h, c, true); }
  caixa(x0 - .02, x1 + .02, y0, y1 + .02, h, h + 5, tone(c, 1.05));
}
const MINA = {
  2() {
    morro(); boca(-.24, .18, .13, 16);
    const M = K.face('L', -.24, .18, .14);
    for (const s of [0, M.len]) beam([M(s, 0), M(s, 16)], 3.6, WOOD);
    beam([M(-1.8, 17), M(M.len + 1.8, 17)], 4.4, tone(WOOD, 1.1));
    for (const [s, d] of [[0, 1], [M.len, -1]]) beam([M(s, 10), M(s + d * 5, 16)], 2, tone(WOOD, .9));
    { const l = M(M.len * .68, 11); pen([M(M.len * .68, 15), l], '#2a1a12', 1.2); oval(l[0], l[1], 1.3, 1.8, '#f2b84a', 1.1); }
    for (const p of [M(0, 17), M(M.len, 17)]) oval(...p, 1.1, 1.1, '#3a2418');
    saida(); K.pennant(P(-.1, -.12, 35), 14, 12, TEAM, DARK_T, false, 0);
  },
  3() { morro(); portal(B3, { h: 17, w: .11 }); shape([P(.29, -.03, 22), P(.29, .19, 22), P(.29, -.03, 28)], tone(B3, .72), null, 1.4); agua1(-.38, .32, -.04, .22, 28, 22); friso(K.face('L', -.36, .30, .17), 18, '#6e5432'); saida(); estandarte(.68, .1, 34, 8, 15); },
  4() {
    morro(1, true); portal(B4, { h: 19, w: .12 }); roof('y', -.02, .17, -.36, .30, 24, 11, { back: 0, wall: B4 });
    friso(K.face('L', -.36, .30, .17), 20, '#8a7450'); disco('L', -.03, .19, 28, 2.8);
    for (const x of [-.28, .22]) pano(x, .155, 17, 5, 11);
    saida(); guindaste(.68, -.12, 38, { z: 12, f: (x, y, z) => caixa(x - .06, x + .06, y - .06, y + .06, z, z + 6, '#a8743f') });
  },
  5() {
    morro(1.04, true); caixa(-.42, .36, -.02, .22, 0, 3, MARBLE);
    portal(MARBLE, { h: 23, w: .11, col: true }); caixa(-.36, .30, -.02, .17, 28, 31, MARBLE); roof('y', -.02, .17, -.36, .30, 31, 13, { wall: MARBLE });
    filete(P(-.36, .17, 29.5), P(.30, .17, 29.5)); disco('L', -.03, .19, 35.5, 3.2);
    acro(-.03, .19, 42, .7); for (const x of [-.4, .34]) acro(x, .19, 30.5, .5);
    for (const x of [-.28, .22]) pano(x, .2, 24, 5.4, 13, true);
    saida(); guindaste(.7, -.12, 48, { z: 15, f: (x, y, z) => caixa(x - .07, x + .07, y - .07, y + .07, z, z + 7, '#a8743f') });
  },
};
// ---------- Serraria ----------
// cavalete, tora e serra de quadro: o mesmo lugar em todas as eras
function serra(z = 0) {
  const y = .52, x0 = -.34, x1 = .42, m = .04;
  for (const x of [x0 + .14, x1 - .14]) { beam([P(x, y - .13, z), P(x, y + .05, z + 9)], 2.2, WOOD); beam([P(x, y + .13, z), P(x, y - .05, z + 9)], 2.2, WOOD); }
  beam([P(m, y - .2, z), P(m, y - .2, z + 26)], 2.6, WOOD);
  log(P(x0, y, z + 11), P(x1, y, z + 11), 4);
  pen([P(m, y, z + 24), P(m, y, z + 5)], '#2a1a12', 4.6); pen([P(m, y, z + 24), P(m, y, z + 5)], '#cfd5dc', 3);
  beam([P(m, y + .2, z), P(m, y + .2, z + 26)], 2.6, WOOD); beam([P(m, y - .22, z + 25), P(m, y + .22, z + 25)], 2.4, WOOD);
}
const toras = (x, y, z = 0) => { for (const [dy, h] of [[0, 3], [.17, 3], [.085, 7.6]]) log(P(x, y + dy, z + h), P(x + .5, y + dy, z + h), 3.2); };
const tabuas = (x, y, z = 0, n = 4) => { for (let i = 0; i < n; i++) caixa(x, x + .5 - (i % 2) * .03, y, y + .24, z + i * 2.4, z + i * 2.4 + 2.4, i % 2 ? '#d9b27c' : '#c99a5e'); };
const guardadas = z => { for (const [dy, h] of [[0, 3], [.18, 3], [.09, 8]]) log(P(-.55, -.42 + dy, z + h), P(.35, -.42 + dy, z + h), 3.2); };
function agua1(x0, x1, y0, y1, h1, h0) {   // água única caindo para a frente
  const q = [P(x0, y1, h0), P(x1, y1, h0), P(x1, y0, h1), P(x0, y0, h1)], ys = q.map(p => p[1]);
  shape(q, flat(ROOF, 1.02, Math.min(...ys), Math.max(...ys)), () => { for (let a = x0; a <= x1; a += .17) pen([P(a, y1, h0), P(a, y0, h1)], 'rgba(80,44,18,.55)', 1.1); }, 1.8);
}
const SER = {
  2() {
    soil(1.08, { c: '#8a6c42' });
    walls(-.8, .6, -.82, -.66, 0, 8, STONE, true); walls(-.8, .6, -.82, -.66, 8, 26, WHITE);
    post(.56, -.66, 0, 27); post(-.76, -.66, 0, 27); guardadas(0);
    post(-.76, -.02, 0, 27); post(.56, -.02, 0, 27);
    const a = roof('x', -.78, .58, -.74, .04, 27, 17, { wall: WHITE, over: .1 }).apex;
    serragem(0); serra(); toras(-.95, .6); tabuas(.42, .42);
    K.pennant([a[0], a[1] - 1], 15, 12, TEAM, DARK_T, false, 0);
  },
  3() {
    soil(1.1, { c: '#8a6c42' });
    walls(-.86, .62, -.88, -.7, 0, 34, B3, true);
    for (const x of [-.8, .56]) column(x, -.66, 0, 33, .07, B3);
    guardadas(0);
    for (const x of [-.8, -.12, .56]) column(x, .04, 0, 33, .08, B3);
    caixa(-.87, .63, -.02, .11, 33, 37, B3); walls(.5, .63, -.76, .11, 33, 37, B3);
    friso(K.face('L', -.87, .63, .11), 33.5, '#6e5432');
    roof('x', -.86, .63, -.82, .11, 37, 19, { wall: B3, over: .09 });
    disco('R', .65, -.355, 44, 4.6);
    serragem(0); serra(); toras(-.95, .6); tabuas(.42, .42, 0, 5); estandarte(.98, -.62, 42, 10, 20);
  },
  4() {
    soil(1.14, { c: '#8a6c42' }); K.pad(1, '#d9cdb0', 0, 1.6); caixa(-1, .98, -1, .98, 0, 3, B4);
    walls(-.9, .62, -.92, -.72, 3, 47, B4, true);
    for (const x of [-.82, .56]) column(x, -.68, 3, 45, .07, B4);
    guardadas(3);
    for (const x of [-.82, -.36, .1, .56]) column(x, .08, 3, 45, .08, B4);
    caixa(-.9, .64, .02, .16, 45, 50, B4); walls(.5, .64, -.8, .16, 45, 50, B4);
    friso(K.face('L', -.9, .64, .16), 46, '#8a7450');
    roof('y', -.86, .16, -.9, .64, 50, 26, { wall: B4, over: .09 });
    disco('L', -.13, .18, 60, 7);
    for (const x of [-.56, .36]) pano(x, .11, 45, 7, 19);
    serragem(3); serra(3); tabuas(.42, .46, 3, 6);
    toras(-.98, .62, 3); guindaste(.76, -.22, 56, { z: 24, f: (x, y, z) => log(P(x - .17, y, z), P(x + .17, y, z), 3.4) }, 3);
  },
  5() {
    soil(1.18, { c: '#8a6c42' }); K.pad(1, '#d9cdb0', 0, 1.6); caixa(-1.04, 1.02, -1.04, 1.02, 0, 4, MARBLE); caixa(-1.02, 1, -1.02, 1, 4, 8, MARBLE);
    // nave alta ao fundo e galpão da serra na frente dela
    walls(-.92, .66, -.96, -.5, 8, 72, MARBLE, true);
    roof('x', -.92, .66, -.96, -.5, 72, 20, { wall: MARBLE, over: .08 });
    disco('R', .68, -.73, 79, 4.6); acroR(.69, -.73, 90, .85); for (const y of [-1.02, -.44]) acroR(.69, y, 71, .65);
    { const M = K.face('R', -.96, -.5, .66); janela(M, M.len * .5, 50, 7, 11, MARBLE); }
    for (const x of [-.84, .58]) column(x, -.44, 8, 44, .065, MARBLE);
    guardadas(8);
    for (const x of [-.84, -.37, .11, .58]) column(x, .12, 8, 44, .08, MARBLE);
    caixa(-.92, .66, .06, .2, 44, 49, MARBLE); walls(.52, .66, -.5, .2, 44, 49, MARBLE);
    agua1(-.98, .72, -.5, .3, 62, 49);
    filete(P(-.97, .3, 49), P(.71, .3, 49)); filete(P(-.99, -.42, 72), P(.67, -.42, 72)); for (const y of [-.44]) acroR(.69, y, 71, .65);
    for (const x of [-.575, .375]) pano(x, .15, 40, 7, 18, true);
    serragem(8); serra(8); tabuas(.42, .46, 8, 7);
    toras(-.99, .62, 8); guindaste(.76, -.2, 68, { z: 32, f: (x, y, z) => log(P(x - .18, y, z), P(x + .18, y, z), 3.6) }, 8);
  },
};
export function prancha(tipo, jogo) {
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.title = false; G.egypt = null; G.cityTech = [{}, {}]; style.cache = false;
  const mina = tipo === 'mina', fn = mina ? MINA : SER, size = mina ? 1 : 2, cv = document.createElement('canvas');
  cv.width = jogo ? 1100 : 1800; cv.height = jogo ? 440 : 560;
  const c = cv.getContext('2d'); setContext(c); c.fillStyle = '#6f9444'; c.fillRect(0, 0, cv.width, cv.height);
  const label = (t, x, y, s = 22) => { c.font = `600 ${s}px sans-serif`; c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(t, x + 1, y + 1); c.fillStyle = '#fff'; c.fillText(t, x, y); };
  const draw = (tab, sz, sx, sy, era, z) => { cam.zoom = z; G.age = [era, era, era]; const b = { x: 40, y: 40, size: sz, ore: 'gold' }, p = worldToScreen(40 + sz / 2, 40 + sz / 2); c.save(); c.translate(sx - p[0], sy - p[1]); style.seed = 11 + era; scene(b, () => tab[era](), 1); c.restore(); };
  if (jogo) {
    label('Tamanho aproximado do jogo', 550, 30, 18);
    [2, 3, 4, 5].forEach((e, i) => { draw(MINA, 1, 150 + i * 260, 150, e, 1.5); draw(SER, 2, 150 + i * 260, 330, e, 1.5); label(['II', 'III', 'IV', 'V'][i], 150 + i * 260, 420, 16); });
  } else {
    label(mina ? 'Mina grega: com detalhes (time azul)' : 'Serraria grega: com detalhes (time azul)', 900, 40, 26);
    [2, 3, 4, 5].forEach((e, i) => { draw(fn, size, 250 + i * 435, mina ? 390 : 360, e, mina ? 5.2 : 2.9); label('Era ' + ['II', 'III', 'IV', 'V'][i], 250 + i * 435, 535); });
  }
  return cv.toDataURL('image/png');
}
