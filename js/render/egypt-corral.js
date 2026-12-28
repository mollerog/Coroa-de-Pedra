// Cercado egípcio, lote 5x5, Eras III a V. CANDIDATO: aguarda aprovação (não ligado na partida).
// Estábulo comprido no fundo, pátio murado com a porteira na face da esquerda e os animais guardados no meio.
// III abrigo de tijolo com esteios de palmeira · IV dois blocos e pavilhão com disco solar · V galeria de colunas e portões dourados.
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, cornice, hang, sunDisc, column, roofSlab, mast, royalTiles } from './egypt-homes.js';
import { drawPenned } from './units-art.js';
import { worldToScreen } from '../camera.js';

const { OUT, stones, scene, P: Q, shape, pen, beam, oval, tone, trace, soil, pad, standard, lathe, under, lit, EDGE_PX } = K;
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', DARK = '#2a1a10', HAY = '#dcb558', PALM = '#8a5a30', WATER = '#3f93ad';
const PEN = [[3.7, 2.3], [1.5, 2.6], [2.75, 3.1], [1.45, 4.0], [3.85, 3.85]];   // as mesmas vagas do Cercado medieval
const E = 2.32, BACK = -1.3, G0 = -0.7, G1 = 0.7, POST = 0.17, CAP = 0.128;
const front = (b, x0, y0, x1, y1, h) => { if (dr.track.boxes) dr.track.boxes.push([b.x + 2.5 + x0, b.y + 2.5 + y0, x1 - x0, y1 - y0, h, 0]); };

const bands = era => (M, len) => { if (era >= 4) for (const [h0, c] of [[2.4, RED], [5.4, TEAL], ...(era === 5 ? [[8.4, GOLD]] : [])]) shape([M(0, h0), M(len, h0), M(len, h0 + 2.4), M(0, h0 + 2.4)], c, null, .8); };
function block(x0, x1, y0, y1, h, m, era, b = .03) {
  const F = frustum(x0, x1, y0, y1, 0, h, b, m.wall, { courses: true, paint: (M, len) => { bands(era)(M, len); under(M, 0, len, h, 4, .18); } });
  cornice(x0 + b, x1 - b, y0 + b, y1 - b, h, m, { d: 6, o: .05, gold: era === 5, ring: true, slim: true });
  return { ...F, top: h + 6, len: (x1 - x0) * EDGE_PX, deep: (y1 - y0) * EDGE_PX };
}
// baia aberta: vão escuro com moldura, palha no chão e feno no fundo
function stall(M, s, w, h, m, gold) {
  const T = (a, h0, h1, c, lw) => shape([M(s - a, h0), M(s + a, h0), M(s + a, h1), M(s - a, h1)], c, null, lw);
  T(w / 2 + 2.4, 0, h + 3, m.trim, 1.5);
  shape([M(s - w / 2, 0), M(s + w / 2, 0), M(s + w / 2, h), M(s - w / 2, h)], DARK, () => {
    shape([M(s - w / 2, 0), M(s + w / 2, 0), M(s + w / 2, 6), M(s - w / 2, 7.5)], '#a07c3c', null, 0);
    for (let i = 0; i < w / 2.2; i++) pen([M(s - w / 2 + i * 2.2, 2 + i % 3), M(s - w / 2 + i * 2.2 + 2, 3.6 + i % 3)], '#e2c06a', .8);
  }, 1.2);
  beam([M(s - w / 2 - 2, h + 4.6), M(s + w / 2 + 2, h + 4.6)], 1.8, gold ? GOLD : PALM);
}
const haystack = (x, y, k = 1) => { beam([Q(x, y, 16 * k), Q(x, y, 26 * k)], 1.6, PALM);
  lathe(x, y, [[0, .27 * k], [7 * k, .3 * k], [15 * k, .2 * k], [23 * k, .03]], HAY, M => { for (let i = 0; i < 26; i++) { const s = ((i * 37) % 21) / 10.5 - 1, h = (i * 13) % 19; pen([M(s * 9 * k, h * k), M(s * 9.4 * k, (h + 3.4) * k)], i % 3 ? 'rgba(132,90,30,.6)' : '#f4d98c', .8); } }, 1.7); };
function trough(x0, x1, y0, y1, m) {
  frustum(x0, x1, y0, y1, 0, 7, .008, m.trim, { w: 1.4 });
  shape([Q(x0 + .06, y1 - .06, 7), Q(x1 - .06, y1 - .06, 7), Q(x1 - .06, y0 + .06, 7), Q(x0 + .06, y0 + .06, 7)], WATER, () => pen([Q(x0 + .1, y0 + .12, 7), Q(x0 + .1, y1 - .2, 7)], 'rgba(220,245,250,.75)', 1.2), 1);
}

// muro do pátio. `half`: 'back' (lado esquerdo), 'left' (frente até o 1º batente) ou 'right' (2º batente em diante)
function wall(m, h, half) {
  const t = .16, cap = tone(m.trim, 1.06), T = (x, y) => Q(x, y, h);
  const face = (pts, M, len, side) => shape(pts, tone(m.low, lit(side)), () => stones(M, 0, len, 0, h, { row: 3.6, block: 8, ink: .24, all: .7 }), 1.6);
  const fx = (x, a0, a1) => face([Q(x, a1, 0), Q(x, a0, 0), T(x, a0), T(x, a1)], (s, z) => Q(x, a1 - s / EDGE_PX, z), (a1 - a0) * EDGE_PX, 'R');
  const fy = (y, a0, a1) => face([Q(a0, y, 0), Q(a1, y, 0), T(a1, y), T(a0, y)], (s, z) => Q(a0 + s / EDGE_PX, y, z), (a1 - a0) * EDGE_PX, 'L');
  if (half === 'back') {
    fx(-E + t, BACK, E - t);
    trace([T(-E, BACK), T(-E + t, BACK), T(-E + t, E - t), T(-E, E)]); dr.ctx.fillStyle = cap; dr.ctx.fill();
    pen([T(-E + t, BACK), T(-E, BACK), T(-E, E)], OUT, 1.6); pen([T(-E + t, BACK), T(-E + t, E - t)], OUT, 1.6);
    return;
  }
  const g0 = G0 - POST, g1 = G1 + POST;
  if (half === 'left') {   // vai para longe da câmera: passa antes dos batentes
    fy(E, -E, g0);
    trace([T(-E, E), T(-E + t, E - t), T(g0, E - t), T(g0, E)]); dr.ctx.fillStyle = cap; dr.ctx.fill();
    pen([T(-E, E), T(g0, E)], OUT, 1.6); pen([T(-E + t, E - t), T(g0, E - t)], OUT, 1.6);
    return;
  }
  fy(E, g1, E); fx(E, BACK, E);   // vem para perto: encosta no batente por cima
  shape([T(g1, E), T(E, E), T(E, BACK), T(E - t, BACK), T(E - t, E - t), T(g1, E - t)], cap, null, 1.6);
}
// pilares da porteira: III toco de tijolo · IV pilar em talude · V pilar dourado; a porteira fica aberta para dentro
function gatePost(x, m, era) {
  const q = POST, h = era === 3 ? 17 : era === 4 ? 25 : 31;
  frustum(x - q, x + q, E - .25, E + .09, 0, h, .025, m.wall, { courses: era > 3, paint: (M, len) => bands(era)(M, len) });
  cornice(x - q + .025, x + q - .025, E - .225, E + .065, h, m, { d: 4, o: .045, gold: era === 5, ring: true, slim: true });
  return h + 4;
}
function leaf(x, dir) {   // folha de tábuas encostada para dentro
  const run = dir > 0 ? .12 : .02, P = (u, z) => Q(x + dir * run * u, E - .2 - (dir > 0 ? .62 : .95) * u, z);
  shape([P(0, 1), P(1, 1), P(1, 14), P(0, 14)], '#a8743f', () => { for (const u of [.25, .5, .75]) pen([P(u, 1), P(u, 14)], 'rgba(60,32,12,.6)', .9); pen([P(0, 3.5), P(1, 3.5)], '#c8862f', 1.6); pen([P(0, 11), P(1, 11)], '#c8862f', 1.6); }, 1.5);
}
function back(b, m, era, team) {
  soil(2.55, { c: '#9c7747', k: .62 });
  if (era >= 4) pad(2.43, m.floor, .08, 1.5);
  if (era === 5) royalTiles(2.43, .08, m.floor);
  if (era === 3) {   // um bloco baixo com três baias largas e toldo de junco sobre esteios
    front(b, -E, -E, E, BACK, 34);
    const F = block(-E, E, -E, BACK, 30, m, era);
    for (const u of [.23, .5, .77]) stall(F.L, F.len * u, 30, 18, m, false);
    wall(m, 8, 'back');
    // toldo de junco plano, visto na tela dentro da largura da parede (mesma regra das coberturas da V)
    const d = .48, y1 = BACK + d, x0 = -E + d;
    for (const x of [x0 + .04, -.55, .7, E - d]) beam([Q(x, y1 - .04, 0), Q(x, y1 - .04, 24)], 2.4, PALM);
    shape([Q(x0, BACK, 25), Q(E, BACK, 25), Q(E, y1, 25), Q(x0, y1, 25)], '#cfae66', () => { for (let x = x0 + .1; x < E; x += .16) pen([Q(x, BACK, 25), Q(x, y1, 25)], '#8f6f32', .7); }, 1.5);
    beam([Q(x0, y1, 24), Q(E, y1, 24)], 2.4, PALM);
  } else if (era === 4) {   // dois blocos e o pavilhão central mais alto
    front(b, -E, -E, E, BACK, 54);
    const L = block(-E, -.55, -E, BACK, 34, m, era, 0), P = block(-.55, .55, -E, BACK + .1, 50, m, era, 0), R = block(.55, E, -E, BACK, 34, m, era, 0);
    for (const F of [L, R]) for (const u of [.28, .72]) stall(F.L, F.len * u, 22, 20, m, false);
    stall(P.L, P.len / 2, 20, 27, m, false); sunDisc(P.L, P.len / 2, 41, .62);
    hang(R.R, R.deep * .5, 29, 12, 18, team, false);
    wall(m, 8, 'back');
  } else {   // galeria de colunas de papiro na frente do estábulo, pavilhão real no meio
    front(b, -E, -E, E, BACK, 72);
    const d = .36, y = BACK + d - .14;
    const canopy = (x0, x1) => {
      column(x0 + d + .13, y, 0, 36, m, .09, null, 4); column(x1 - d, y, 0, 36, m, .09, null, 4);   // o capitel some dentro da laje
      roofSlab(x0 + d, x1, BACK, BACK + d, 32, 37, m, [TEAL, RED], true);
    };
    // a ala esquerda e a cobertura dela vêm antes do pavilhão, que é mais próximo e corta a sobra da ponta
    const L = block(-E, -.6, -E, BACK, 46, m, era, 0); stall(L.L, L.len * .41, 20, 23, m, true); wall(m, 8, 'back'); canopy(-E, -.6);
    const P = block(-.6, .6, -E, BACK + .1, 66, m, era, 0), R = block(.6, E, -E, BACK, 46, m, era, 0); stall(R.L, R.len * .41, 20, 23, m, true);
    stall(P.L, P.len / 2, 24, 32, m, true); sunDisc(P.L, P.len / 2, 52, .7);
    // cobertura vista na tela dentro da largura da parede: a frente avança `d`, então a ponta esquerda recua o mesmo tanto.
    // Pilares inteiros por baixo: na ponta direita o recuo em x é `d`, porque recuar em x e em y por igual não anda na tela.
    canopy(.6, E);
    hang(R.R, R.deep * .5, 40, 11, 18, team, true);
  }
  trough(-2.04, -1.68, -.5, .6, m);
  haystack(-1.82, .76, .9); haystack(-1.5, .92, .64);
}
function fore(b, m, era, team) {
  wall(m, 8, 'left');
  leaf(G0 + .17, 1); leaf(G1 - .17, -1);
  gatePost(G0, m, era); gatePost(G1, m, era);
  wall(m, 8, 'right');
  if (era === 3) standard(-1.9, 1.72, 40, { team: team.c, dark: team.d }, false, 9, 17);
  else mast(-1.9, 1.72, era === 4 ? 52 : 62, team, era === 5, (b.id || 0) * 1.7);
}
const herd = b => (b.pen || []).map((t, i) => [t, i, ...PEN[i % PEN.length]]).sort((p, q) => p[2] + p[3] - q[2] - q[3]).forEach(([t, i, u, v]) => drawPenned(t, b.team, i, ...worldToScreen(b.x + u, b.y + v)));
export function drawEgyptCorralArt(b, era, team) {
  const e = Math.max(3, era), m = mats(e);
  scene(b, () => back(b, m, e, team)); herd(b); scene(b, () => fore(b, m, e, team));
}
