// Parte 19 do docs/jogo/16: Fortaleza de fronteira (Cidadela egípcia), lote 6x6. A Cidadela só existe nas Eras IV e V.
// Referência: fortalezas do Nilo na Núbia (Buhen): muralha grossa em talude, torres, portão em pilono.
// IV ocupa o miolo, com a obra em volta; V o lote inteiro.
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, cornice, door, win, hang, sunDisc, royalTiles, roofSlab, column } from './egypt-homes.js';
import { slits, bands, body, merlon, parapet } from './egypt-towers.js';

const { EDGE_PX, scene, P: Q, shape, pen, beam, tone, lit, lerp, soil, pad, pennant, stones, under } = K;
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', PALM = '#8a6236', DARK = '#2a1a10';

// Desenha uma peça centrada na origem no ponto (x, y) do lote
function at(x, y, fn) {
  const a = Q(x, y, 0), o = Q(0, 0, 0), c = dr.ctx;
  c.save(); c.translate(a[0] - o[0], a[1] - o[1]); fn(); c.restore();
}

// Lance de muralha entre duas torres. `axis` x (face esquerda) ou y (face direita); `p` = linha do meio; `t` = meia espessura.
// a0..a1 = encontro no pé; s = quanto a parede da torre recua até o alto do lance (as pontas acompanham o talude).
// `near` = lance da frente (ameias na borda de perto); os de trás levam as ameias na borda de longe.
function wall(axis, p, a0, a1, h, m, era, { t = 0.2, s = 0.02, near, paint } = {}) {
  const b = 0.07, out = p + t, inn = p - t, side = axis === 'x' ? 'L' : 'R';
  const T = (a, c, z) => axis === 'x' ? Q(a, c, z) : Q(c, a, z);
  const len = (a1 - a0) * EDGE_PX;
  const M = (u, z) => { const k = z / h, q = u / len; return T(lerp(a0 - s * k, a1 + s * k, axis === 'x' ? q : 1 - q), out - b * k, z); };
  shape([M(0, 0), M(len, 0), M(len, h), M(0, h)], tone(m.wall, lit(side) * (side === 'L' ? 1.04 : 1)), () => {
    stones(M, 0, len, 0, h, { row: 7.4, block: 14, ink: 0.16, all: 0.4 });
    paint?.(M, len, side);
    under(M, 0, len, h, 4, 0.2);
  }, 1.8);
  const A = a0 - s, B = a1 + s, o = out - b, i = inn + b;
  shape([T(A, o, h), T(B, o, h), T(B, i, h), T(A, i, h)], tone(m.wall, 1.1), null, 1.5);
  // ameias redondas, repartidas por igual
  const edge = near ? o : i + 0.06, L = (B - A) * EDGE_PX, n = Math.max(1, Math.floor(L / 14)), F = y => (u, z) => T(axis === 'x' ? A + u / EDGE_PX : B - u / EDGE_PX, y, z);
  for (let k = 0; k < n; k++) merlon(F(edge), F(edge - 0.06), L * (k + 0.5) / n, h, 8, 7, m.wall, side);
}

// Onde o dano aparece (rachaduras e fumaça): a torre da frente
const hurt = (b, E, w, h) => { if (dr.track.boxes) dr.track.boxes.push([b.x + 3 + E + w - 1.3, b.y + 3 + E + w - 1.3, 1.3, 1.3, h, 0]); };   // mainWall ignora caixa menor que 1,2 casa

// Torre quadrada em talude com parapeito. `extra(F, len)` decora as faces.
function tower(x, y, w, h, m, era, { flag, o, slit = true, hangs, n = 2, face = 'R' } = {}) {
  at(x, y, () => {
    const F = body(w, 0, h, 0.09, m, era, { paint: (M, len, side) => { bands(era)(M, len); if (slit && !(hangs && side === face)) slits(M, len, h * 0.5, side === 'L' ? [0.5] : [0.3, 0.7], 4); } });
    if (hangs) hang(F[face], F.len * 0.5, h - 9, 9, hangs, o.team, era === 5);
    cornice(-w + 0.09, w - 0.09, -w + 0.09, w - 0.09, h, m, { d: 6, o: 0.07, gold: era === 5, ring: true, slim: true });
    parapet(w - 0.04, h + 7, m.wall, { ph: 4, mh: 8, n }, flag && (() => beam([Q(0, 0, h + 7), Q(0, 0, h + 18)], 1.6, PALM)));
  });
  if (flag) pennant(Q(x, y, h + 17), 16, 18, o.team.c, o.team.d, era === 5, o.clock + x);
}

// Portão: corpo da porta um pouco saliente entre duas torres quadradas, mais altas que a muralha
const GATE = { w: 0.27, g: 0.42, cx: 0, out: 0.15, rec: 0.18 };   // rec: recuo da porta   // torres do portão: meia largura, meio vão e centro (mesma muralha dos dois lados)
function gatehouse(y, m, era, o, H) {
  const { w, g, cx, out, rec } = GATE, dh = era === 5 ? 34 : 29, h = H - 14, yy = y + out + w - rec, x0 = cx - g - 0.06, x1 = cx + g + 0.06;
  tower(cx - g - w, y + out, w, H, m, era, { o, slit: false, hangs: H - 27, n: 1, face: 'L' });
  const F = frustum(x0, x1, y - 0.3, yy, 0, h, 0.03, m.wall, { courses: true, paint: (M, len) => under(M, 0, len, h, 4, 0.2) });
  // a porta recua para as duas torres mostrarem a face do lado; o meio dela é o meio do que fica à vista
  const len = (x1 - x0) * EDGE_PX, mid = len / 2 - (rec / 2) * EDGE_PX - 0.6;
  door(F.L, mid, era === 5 ? 16 : 14, dh, m);
  if (era === 5) sunDisc(F.L, mid, dh + 15.5, 0.55);
  cornice(x0 + 0.03, x1 - 0.03, y - 0.27, yy - 0.03, h, m, { d: 5, o: 0.05, gold: era === 5, slim: true });
  tower(cx + g + w, y + out, w, H, m, era, { o, slit: false, hangs: H - 27, n: 1, face: 'L' });
}

// Muralha da frente em dois lances: o da esquerda termina na torre do portão e o da direita nasce da face dela,
// acompanhando o talude, como nas quinas. Por isso o da direita é desenhado DEPOIS do portão.
function frontWalls(y, a, H, gh, m, era, o) {
  const { w, g, cx } = GATE, opt = { near: true, paint: (M, len) => bands(era)(M, len) };
  const lean = 0.09 * H / gh;   // quanto a face da torre do portão recua até o alto da muralha
  wall('x', y, -a, cx - g - 2 * w, H, m, era, { ...opt, s: lean });
  gatehouse(y, m, era, o, gh);
  wall('x', y, cx + g + 2 * w, a, H, m, era, { ...opt, s: lean });
}

// Torreão do governador, no meio do pátio
function keep(x, y, w, h, m, era, o) {
  at(x, y, () => {
    const F = body(w, 0, h, 0.09, m, era, { paint: (M, len) => bands(era)(M, len) });
    for (const M of [F.L, F.R]) {
      for (const k of [0.2, 0.8]) win(M, F.len * k, h - 20, m, 5, 9);
      hang(M, F.len * 0.5, h - 6, 11, era === 5 ? 24 : 22, o.team, era === 5);
    }
    cornice(-w + 0.09, w - 0.09, -w + 0.09, w - 0.09, h, m, { d: 7, o: 0.09, gold: era === 5, ring: true, slim: true });
    const H = h + 8, v = w * 0.56, T = H + 28;
    parapet(w - 0.04, H, m.wall, { ph: 4, mh: 8, n: 4 }, () => {
      const G = body(v, H, T, 0.04, m, era, { paint: (M, len) => under(M, 0, len, T, 4, 0.2) });
      for (const M of [G.L, G.R]) for (const k of [0.3, 0.7]) win(M, G.len * k, H + 11, m, 4.6, 9);
      cornice(-v + 0.04, v - 0.04, -v + 0.04, v - 0.04, T, m, { d: 6, o: 0.07, gold: era === 5, ring: true, slim: true });
      parapet(v - 0.02, T + 6, m.wall, { ph: 2.5, mh: 6, n: 2, t: 0.05, d: 0.025 }, () => beam([Q(0, 0, T + 6), Q(0, 0, T + 24)], 1.8, PALM));
    });
  });
  const tip = h + 8 + 28 + 24;
  pennant(Q(x, y, tip - 1), 18, 24, o.team.c, o.team.d, era === 5, o.clock);
}

// Ponta dourada (benben) sobre uma base quadrada de meia largura k
function cap(k, z, hh) {
  const top = Q(0, 0, z + hh);
  shape([Q(-k, k, z), Q(k, k, z), top], tone('#f6c945', lit('L')), null, 1.7);
  shape([Q(k, k, z), Q(k, -k, z), top], tone('#f6c945', lit('R')), null, 1.7);
  pen([Q(k, k, z), top], '#fff0a8', 1.5);
}
// Torrinha de quina do palácio (Era V): nasce do terraço, por dentro do parapeito. Nunca vem do chão, para não
// ficar solta ao lado do prédio nem tapar a porta.
function turret(x, y, h0, h1, m) {
  const w = 0.17;
  at(x, y, () => {
    body(w, h0, h1, 0.02, m, 5, { paint: (M, len) => { slits(M, len, h1 - 9, [0.5]); under(M, 0, len, h1, 4, 0.2); } });
    cornice(-w + 0.02, w - 0.02, -w + 0.02, w - 0.02, h1, m, { d: 6, o: 0.05, gold: true, ring: true, slim: true });
    cap(w - 0.03, h1 + 6, 17);
  });
}
// Palácio do governador (Era V): bloco com torrinhas nas quinas, pórtico de colunas na entrada,
// segundo andar com galeria de janelas e a ponta dourada
function palace(x, y, m, o) {
  const w = 1.0, h = 62, c = 0.7, v = 0.5, H = h + 8, T = H + 34;
  at(x, y, () => {
    const F = body(w, 0, h, 0.09, m, 5, { paint: (M, len) => bands(5)(M, len) });
    for (const k of [0.34, 0.66]) win(F.L, F.len * k, h - 24, m, 5.4, 11);
    hang(F.L, F.len / 2, h - 6, 11, 34, o.team, true);
    sunDisc(F.R, F.len / 2, 43, 0.72);
    for (const k of [0.2, 0.8]) win(F.R, F.len * k, h - 14, m, 4.4, 7);
    cornice(-w + 0.09, w - 0.09, -w + 0.09, w - 0.09, h, m, { d: 7, o: 0.09, gold: true, ring: true, slim: true });
    parapet(w - 0.04, H, m.wall, { ph: 4, mh: 8, n: 5 }, () => {
      turret(-c, c, H, H + 26, m); turret(c, -c, H, H + 26, m);   // as duas quinas dos lados, simétricas na tela
      const G = body(v, H, T, 0.04, m, 5, { paint: (M, len) => under(M, 0, len, T, 4, 0.2) });
      for (const M of [G.L, G.R]) for (const k of [0.25, 0.5, 0.75]) win(M, G.len * k, H + 13, m, 5.4, 12);
      cornice(-v + 0.04, v - 0.04, -v + 0.04, v - 0.04, T, m, { d: 6, o: 0.07, gold: true, ring: true, slim: true });
      cap(v - 0.08, T + 6, 26);
      beam([Q(0, 0, T + 32), Q(0, 0, T + 42)], 1.8, PALM);
    });
    // entrada de lado (o portão do muro tapa a outra face): porta e pórtico de quatro colunas de papiro
    door(F.R, F.len / 2, 14, 22, m, { small: true });
    // as colunas ficam dos lados da porta NA TELA (nunca na frente dela): o pórtico anda `d` para compensar a perspectiva
    const d = 0.2;
    for (const k of [-0.37, 0.37]) column(w + d, k + d, 0, 32, m, 0.06);
    roofSlab(w - 0.05, w + d + 0.1, d - 0.47, d + 0.47, 31, 36, m, [TEAL, GOLD, RED, GOLD], true);
  });
  pennant(Q(x, y, T + 41), 18, 24, o.team.c, o.team.d, true, o.clock);
}
// Alojamento das elites, ao lado do palácio
function quarters(x0, x1, y0, y1, m, o) {
  const h = 40, F = frustum(x0, x1, y0, y1, 0, h, 0.06, m.wall, { courses: true, paint: (M, len) => under(M, 0, len, h, 4, 0.2) });
  // só janelas que aparecem inteiras: a face da frente fica atrás do portão
  for (const k of [0.3, 0.5]) win(F.R, (y1 - y0) * EDGE_PX * k, h - 13, m, 4.6, 7);
  cornice(x0 + 0.06, x1 - 0.06, y0 + 0.06, y1 - 0.06, h, m, { d: 6, o: 0.06, gold: true, ring: true, slim: true });
}

// Obra em volta da Era IV: pedra no trenó, pilha de tijolos e andaime
function sled(x, y, m) {
  for (const k of [-0.13, 0.13]) beam([Q(x - 0.34, y + k, 2), Q(x + 0.3, y + k, 2), Q(x + 0.42, y + k, 7)], 2.6, PALM);
  at(x, y, () => frustum(-0.22, 0.2, -0.16, 0.16, 3.5, 16, 0.02, m.wall, { paint: (M, len) => { pen([M(len * 0.55, 3.5), M(len * 0.55, 16)], '#dcc590', 1.6); pen([M(len * 0.2, 9), M(len * 0.35, 11)], 'rgba(90,60,30,.5)', 1); } }));
  pen([Q(x + 0.42, y + 0.13, 7), Q(x + 0.5, y + 0.14, 1), Q(x + 0.62, y + 0.1, 0.5), Q(x + 0.66, y - 0.06, 0.5)], '#dcc590', 1.4);
}
function bricks(x, y, m) {
  for (const [dx, dy, h0] of [[0, 0, 0], [0.24, 0, 0], [0.48, 0, 0], [0.12, 0, 5], [0.36, 0, 5], [0.24, 0, 10]])
    at(x + dx, y + dy, () => frustum(-0.11, 0.11, -0.12, 0.12, h0, h0 + 5, 0, m.low, { w: 1.3 }));
}

function fortress4(o) {
  const { m, b } = o, E = 2.0, w = 0.42, H = 30, TH = 48;
  soil(2.95, { c: '#9c7747', k: 0.66, bits: 30, sq: 0.3, wob: 0.01 }); pad(E + 0.5, m.floor, 0.2, 1.4);
  hurt(b, E, w, TH);
  const s = 0.09 * H / TH, a = E - w;
  tower(-E, -E, w, H, m, 4, { o, slit: false });   // baixa: senão as ameias dela se confundem com o torreão
  wall('x', -E, -a, a, H, m, 4, { s }); wall('y', -E, -a, a, H, m, 4, { s });
  keep(-0.15, -0.15, 0.7, 58, m, 4, o);
  tower(-E, E, w, TH, m, 4, { o, flag: true }); tower(E, -E, w, TH, m, 4, { o, flag: true });
  wall('y', E, -a, a, H, m, 4, { s, near: true, paint: (M, len) => { bands(4)(M, len); slits(M, len, 19, [0.2, 0.4, 0.6, 0.8], 4); } });
  frontWalls(E, a, H, 56, m, 4, o);
  tower(E, E, w, TH, m, 4, { o, hangs: 24 });
  // a obra em volta
  sled(2.75, -0.7, m); bricks(2.55, 0.5, m); sled(-1.5, 2.8, m); bricks(2.6, 1.55, m);
}

function fortress5(o) {
  const { m, b } = o, E = 2.45, w = 0.46, H = 36, TH = 62;
  soil(3.02, { c: '#9c7747', k: 0.7, bits: 30, sq: 0.2, wob: 0.01, fade: 0.94 });
  pad(2.9, m.floor, 0.22, 1.5); royalTiles(2.9, 0.22, m.floor);
  hurt(b, E, w, TH);
  const s = 0.09 * H / TH, a = E - w;
  tower(-E, -E, w, H - 12, m, 5, { o, slit: false });   // baixa: o palácio a esconde inteira
  wall('x', -E, -a, a, H, m, 5, { s }); wall('y', -E, -a, a, H, m, 5, { s });
  quarters(-2.12, -1.42, -0.25, 1.25, m, o);
  palace(-0.1, -0.55, m, o);   // tapa a torre baixa de trás; a entrada sai à direita da torre da frente
  tower(-E, E, w, TH, m, 5, { o, flag: true }); tower(E, -E, w, TH, m, 5, { o, flag: true });
  wall('y', E, -a, a, H, m, 5, { s, near: true, paint: (M, len) => { bands(5)(M, len); slits(M, len, 23, [0.1, 0.26, 0.42, 0.58, 0.74, 0.9], 4); } });
  frontWalls(E, a, H, 68, m, 5, o);
  tower(E, E, w, TH, m, 5, { o, hangs: 32 });
}

export const drawEgyptFortressArt = (b, era, team) => scene(b, () => (era >= 5 ? fortress5 : fortress4)({ b, team, m: mats(era >= 5 ? 5 : 4), clock: (b.id || 0) * 1.7 }));
