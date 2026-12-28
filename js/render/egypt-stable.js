// Parte 14 do docs/jogo/16: Estábulo de bigas, lote 3x3, uma versão por era (III a V).
// Prédio maciço com baias (cabeças para fora) e um curral murado com o carro guardado.
// III bloco simples · IV portão do carro no meio · V em L. Ainda NÃO ligado: aguarda a aprovação do Gabriel.
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, cornice, door, win, hang, sunDisc } from './egypt-homes.js';
import { horse, wheel } from './egypt-troops-b.js';
import { part, HORSE, HORSE_C, horseGait } from './units-art.js';
import { line, at, dot } from './fauna-art.js';

const { OUT, stones, scene, P: Q, shape, pen, beam, oval, tone, trace, soil, pad, standard, pennant, under, lit, EDGE_PX } = K;
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', WOOD = '#9a6a3a', BRONZE = '#c8862f', DARK = '#2a1a10';
const front = (b, x0, y0, x1, y1, h) => { if (dr.track.boxes) dr.track.boxes.push([b.x + 1.5 + x0, b.y + 1.5 + y0, x1 - x0, y1 - y0, h, 0]); };

function tiles(r, floor) {
  const p = pad(r - 0.04, 'rgba(0,0,0,0)', 0.1), n = Math.round((r - 0.04) * 2 / 0.24), t = (r - 0.04) * 2 / n, i0 = i => -r + 0.04 + i * t;
  dr.ctx.save(); trace(p); dr.ctx.clip();
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) shape([Q(i0(i), i0(j)), Q(i0(i + 1), i0(j)), Q(i0(i + 1), i0(j + 1)), Q(i0(i), i0(j + 1))], tone(floor, (i + j) % 2 ? 0.84 : 1.07), null, 0);
  for (let i = 1; i < n; i++) { pen([Q(i0(i), i0(0)), Q(i0(i), i0(n))], 'rgba(96,66,30,.45)', 0.7); pen([Q(i0(0), i0(i)), Q(i0(n), i0(i))], 'rgba(96,66,30,.45)', 0.7); }
  dr.ctx.restore();
}
function ground(era, m) {
  soil(1.62, { c: '#9c7747', k: 0.62 });
  if (era >= 4) pad(1.47, m.floor, 0.1, 1.5);
  if (era === 5) tiles(1.47, m.floor);
}
const bands = era => (M, len) => { if (era >= 4) for (const [h0, c] of [[2.4, RED], [5.4, TEAL], ...(era === 5 ? [[8.4, GOLD]] : [])]) shape([M(0, h0), M(len, h0), M(len, h0 + 2.4), M(0, h0 + 2.4)], c, null, 0.8); };
// Bloco de telhado plano com paredes inclinadas e a moldura em volta
function block(x0, x1, y0, y1, h, m, era, b = 0.03) {
  const F = frustum(x0, x1, y0, y1, 0, h, b, m.wall, { courses: true, paint: (M, len) => { bands(era)(M, len); under(M, 0, len, h, 4, 0.18); } });
  cornice(x0 + b, x1 - b, y0 + b, y1 - b, h, m, { d: 6, o: 0.05, gold: era === 5, ring: true, slim: true });
  return { ...F, top: h + 6, len: (x1 - x0) * EDGE_PX, deep: (y1 - y0) * EDGE_PX };
}

// Baia: vão escuro com verga pintada, meia porta de madeira e o cavalo olhando para fora
function bay(M, s, w, C, team, era) {
  const top = 29, T = (a, h0, h1, c, lw) => shape([M(s - a, h0), M(s + a, h0), M(s + a, h1), M(s - a, h1)], c, null, lw);
  T(w / 2 + 2, 0, top + 2, m_trim, 1.5);
  T(w / 2, 0, top, DARK, 1);
  T(w / 2 + 3, top + 2, top + 6, m_trim, 1.3);   // verga
  for (let i = -2; i <= 2; i++) pen([M(s + i * w / 5, top + 2.8), M(s + i * w / 5, top + 5.4)], i % 2 ? RED : era === 5 ? GOLD : TEAL, 1.7);
  const [x, y] = M(s - 1, 12), k = Math.min(0.98, w / 17);
  const c = dr.ctx;
  c.save();
  // dentro do vão (o pescoço não vaza pela parede); a cabeça pode passar para a direita
  trace([M(s - w / 2, 0), M(s + w / 2, 0), [M(s + w / 2, 0)[0] + 9, M(s + w / 2, 0)[1] - 10], [M(s + w / 2, 0)[0] + 9, M(s + w / 2, top)[1]], M(s + w / 2, top), M(s - w / 2, top)]); c.clip();
  at(x - 2.5 * k, y, 0, () => {
    c.scale(k, k);
    part(HORSE.neck, C.body);
    at(4, -9.4, 0.12, () => {
      part('M-.4-4C-2.6-8.6-1-12 2.4-13C3.4-9.8 2.8-6.6 1.2-3.6Z', team.c, () => line('M.2-4.4C.4-7.4 1-10 2.2-12', GOLD, .7), .8);
      part(HORSE.ear, C.body); part(HORSE.head, C.body, () => oval(7.6, 5, 2, 1.8, C.belly));
      dot(1.9, -.5, .8, '#140c08'); dot(7.7, 4, .45, '#1c110b'); line('M4.6-1L3.4 4.4M-1.6 1.8L4.2 2.6', GOLD, .7);
    });
    part(HORSE.mane, C.mane, null, .7);
  });
  c.restore();
  // meia porta
  T(w / 2, 0, 10.5, tone(WOOD, lit(M.side) * 1.04), 1.4);
  for (const d of [-w / 4, 0, w / 4]) pen([M(s + d, 0.8), M(s + d, 9.6)], 'rgba(60,32,12,.55)', 0.9);
  pen([M(s - w / 2, 8), M(s + w / 2, 8)], BRONZE, 1.4); pen([M(s - w / 2, 2.6), M(s + w / 2, 2.6)], BRONZE, 1.4);
}
let m_trim = '#f4e6c2';
// Portão do carro: duas folhas altas, com acabamento egípcio
function gate(M, s, w, h, m, era) {
  door(M, s, w, h, m, { small: true });
  if (era >= 4) for (const d of [-w / 4, w / 4]) for (const z of [5, h - 8]) { const p = M(s + d, z); oval(p[0], p[1], 1.4, 1.5, era === 5 ? GOLD : BRONZE, 0.8); }
}

// Carro de guerra guardado no curral, com o timão no chão
function parked(x, y, team, rich) {
  const [px, py] = Q(x, y), c = dr.ctx;
  c.save(); c.translate(px, py);
  oval(3, 0.5, 19, 4, 'rgba(40,25,5,.25)');
  c.save(); c.translate(-3, -9.4); wheel(0.7, true); c.restore();
  beam([[2, -9], [27, 0]], 1.8, '#8a5a30');
  shape([[-13, -9], [5, -9], [6, -14], [4, -20], [0, -19], [-3, -15], [-6, -12], [-13, -11.5]], team.c, () => { pen([[-12, -11], [-6, -13], [-2, -17.5], [3, -18.8]], GOLD, rich ? 2 : 1.3); oval(1, -13, 1.6, 2.1, BRONZE, 0.8); }, 1.4);
  beam([[-13, -9], [5, -9]], 1.8, BRONZE);
  c.translate(-6, -7); wheel(0.25, false);
  c.restore();
}
function yardHorse(x, y, C, team, face) {
  const [px, py] = Q(x, y), c = dr.ctx;
  c.save(); c.translate(px, py); c.scale(face, 1);
  oval(0, 0.4, 13, 3.4, 'rgba(40,25,5,.25)');
  horse(horseGait({ id: 0, walking: false }), C, team.c);
  c.restore();
}
function trough(x, y, m) {
  frustum(x - 0.3, x + 0.3, y - 0.12, y + 0.12, 0, 6, 0.008, m.trim, { w: 1.4 });
  shape([Q(x - 0.24, y + 0.07, 6), Q(x + 0.24, y + 0.07, 6), Q(x + 0.24, y - 0.07, 6), Q(x - 0.24, y - 0.07, 6)], '#3f93ad', () => pen([Q(x - 0.18, y - 0.02, 6), Q(x + 0.08, y - 0.02, 6)], 'rgba(220,245,250,.75)', 1.2), 1);
}
const flag = (b, x, y, h, team) => pennant(Q(x, y, h), 15, 15, team.c, team.d, false, (b.id || 0) * 1.7);

// Curral murado: cada lado nasce rente ao canto do prédio (nada passa por trás dele) e a ponta do vão é fechada.
// `yl` e `yr` = onde o muro esquerdo e o direito encostam no prédio; g0..g1 = vão do portão.
function yard(m, { x0, x1, yl, yr, y1, g0, g1, h }, inside) {
  const t = 0.16, cap = tone(m.trim, 1.06), T = (x, y) => Q(x, y, h);
  const faceX = (x, a0, a1) => wallFace([Q(x, a1, 0), Q(x, a0, 0), T(x, a0), T(x, a1)], (s, z) => Q(x, a1 - s / EDGE_PX, z), (a1 - a0) * EDGE_PX, 'R');
  const faceY = (y, a0, a1) => wallFace([Q(a0, y, 0), Q(a1, y, 0), T(a1, y), T(a0, y)], (s, z) => Q(a0 + s / EDGE_PX, y, z), (a1 - a0) * EDGE_PX, 'L');
  const wallFace = (pts, M, len, side) => shape(pts, tone(m.low, lit(side)), () => stones(M, 0, len, 0, h, { row: 3.6, block: 8, ink: 0.24, all: 0.7 }), 1.6);
  const fill = pts => { trace(pts); dr.ctx.fillStyle = cap; dr.ctx.fill(); };
  // muro esquerdo (antes do que há no pátio)
  faceX(x0 + t, yl, y1 - t);
  fill([T(x0, yl), T(x0 + t, yl), T(x0 + t, y1 - t), T(x0, y1)]);
  pen([T(x0, yl), T(x0, y1)], OUT, 1.6); pen([T(x0 + t, yl), T(x0 + t, y1 - t)], OUT, 1.6); pen([T(x0, yl), T(x0 + t, yl)], OUT, 1.6);
  inside();
  // frente, do lado esquerdo, com a ponta do vão fechada
  faceY(y1, x0, g0); faceX(g0, y1 - t, y1);
  fill([T(x0, y1), T(x0 + t, y1 - t), T(g0, y1 - t), T(g0, y1)]);
  pen([T(x0, y1), T(g0, y1), T(g0, y1 - t), T(x0 + t, y1 - t)], OUT, 1.6);
  // frente e lado direito, numa peça só
  faceY(y1, g1, x1); faceX(x1, yr, y1);
  shape([T(g1, y1), T(x1, y1), T(x1, yr), T(x1 - t, yr), T(x1 - t, y1 - t), T(g1, y1 - t)], cap, null, 1.6);
}

function stable(b, m, era, team) {
  m_trim = m.trim;
  ground(era, m);
  const C = HORSE_C;
  if (era === 3) {   // um bloco só: porta dos tratadores e três baias
    front(b, -1.28, -1.28, 1.28, -0.45, 46);
    const F = block(-1.28, 1.28, -1.28, -0.45, 42, m, era);
    door(F.L, 17, 11, 20, m, { small: true });
    bay(F.L, 37, 13, C.cavalry, team, era); bay(F.L, 52.5, 13, C.horsearcher, team, era); bay(F.L, 68, 13, C.lancer, team, era);
    win(F.R, F.deep * 0.3, 20, m, 5, 7); win(F.R, F.deep * 0.7, 20, m, 5, 7);
    flag(b, 0, -0.86, F.top, team);
    yard(m, { x0: -1.28, x1: 1.28, yl: -0.45, yr: -0.45, y1: 1.3, g0: -0.4, g1: 0.4, h: 7 }, () => {
      trough(0.56, -0.06, m); parked(0.4, 0.66, team); standard(-1.02, 0.02, 38, { team: team.c, dark: team.d }, false, 9, 17); yardHorse(-0.45, 0.74, C.cavalry, team, 1);
    });
    return;
  }
  if (era === 4) {   // portão do carro no meio, mais alto, e duas baias de cada lado
    front(b, -1.36, -1.28, 1.36, -0.45, 60);
    const L = block(-1.36, -0.36, -1.28, -0.45, 44, m, era, 0);
    const G = block(-0.36, 0.36, -1.28, -0.37, 60, m, era, 0);
    const R = block(0.36, 1.36, -1.28, -0.45, 44, m, era, 0);
    gate(G.L, G.len / 2 - 0.6, 14, 30, m, era); sunDisc(G.L, G.len / 2, 49, 0.55);
    bay(L.L, 12, 10.5, C.cavalry, team, era); bay(L.L, 26.5, 10.5, C.scout, team, era);
    bay(R.L, 8.5, 10.5, C.horsearcher, team, era); bay(R.L, 23, 10.5, C.lancer, team, era);
    hang(R.R, R.deep * 0.5, 37, 11, 19, team, false);
    flag(b, 0, -0.86, G.top, team);
    yard(m, { x0: -1.36, x1: 1.36, yl: -0.45, yr: -0.45, y1: 1.3, g0: -0.4, g1: 0.4, h: 7 }, () => {
      trough(0.6, -0.06, m); parked(0.42, 0.66, team); yardHorse(-0.34, 0.64, C.lancer, team, 1);
    });
    return;
  }
  // V: estábulo real em L, com o pavilhão na quina e baias nos dois lados do curral
  front(b, -1.34, -1.3, 1.34, -0.45, 84);
  const P = block(-1.34, -0.46, -1.3, -0.45, 78, m, era);
  const F = block(-0.46, 1.34, -1.3, -0.45, 48, m, era, 0);
  bay(F.L, 12, 12, C.cavalry, team, era); bay(F.L, 29, 12, C.lancer, team, era); bay(F.L, 46, 12, C.horsearcher, team, era);
  hang(F.R, F.deep * 0.5, 39, 11, 19, team, true);
  const W = block(-1.34, -0.46, -0.45, 0.72, 38, m, era, 0);
  bay(W.R, W.deep * 0.27, 13, C.scout, team, era); bay(W.R, W.deep * 0.73, 13, C.cavalry, team, era);
  door(W.L, W.len / 2 - 0.8, 10, 20, m, { small: true });
  hang(P.R, P.deep * 0.5, 75, 11, 16, team, true);
  flag(b, -0.9, -0.86, P.top, team);
  yard(m, { x0: -1.34, x1: 1.34, yl: 0.72, yr: -0.45, y1: 1.3, g0: -0.2, g1: 0.56, h: 7 }, () => {
    trough(0.66, -0.06, m); parked(0.48, 0.56, team, true); yardHorse(-0.02, 0.92, C.royalknight, team, 1);
  });
}

export const drawEgyptStableArt = (b, era, team) => { const e = Math.max(3, era); scene(b, () => stable(b, mats(e), e, team)); };
