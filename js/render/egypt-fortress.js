// Parte 19 do docs/jogo/16: Fortaleza de fronteira (Cidadela egípcia), lote 6x6. A Cidadela só existe nas Eras IV e V.
// Referência: fortalezas do Nilo na Núbia (Buhen): muralha grossa em talude, torres, portão em pilono e antemuro baixo
// com bastiões redondos. IV ocupa o miolo, com a obra em volta; V o lote inteiro.
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, cornice, door, win, hang, sunDisc, royalTiles } from './egypt-homes.js';
import { front, slits, bands, body, merlon, parapet } from './egypt-towers.js';

const { EDGE_PX, scene, P: Q, shape, pen, beam, tone, lit, lerp, soil, pad, pennant, lathe, lid, stones, under } = K;
const PALM = '#8a6236', DARK = '#2a1a10';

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
const GATE = { w: 0.27, g: 0.3, cx: -0.16, out: 0.15 };   // torres do portão: meia largura, meio vão e centro (mesma muralha NA TELA dos dois lados)
function gatehouse(y, m, era, o, H) {
  const { w, g, cx, out } = GATE, dh = era === 5 ? 34 : 29, h = H - 14, yy = y + out + w - 0.02, x0 = cx - g - 0.06, x1 = cx + g + 0.06;
  tower(cx - g - w, y + out, w, H, m, era, { o, slit: false, hangs: H - 27, n: 1, face: 'L' });
  const F = frustum(x0, x1, y - 0.3, yy, 0, h, 0.03, m.wall, { courses: true, paint: (M, len) => under(M, 0, len, h, 4, 0.2) });
  const len = (x1 - x0) * EDGE_PX;
  door(F.L, len / 2 - 0.8, era === 5 ? 16 : 14, dh, m);
  if (era === 5) sunDisc(F.L, len / 2 - 0.8, dh + 15.5, 0.55);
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
      if (era === 5) {   // ponta dourada (benben) no alto
        const z = T + 6, k = v - 0.08, top = Q(0, 0, z + 26);
        shape([Q(-k, k, z), Q(k, k, z), top], tone('#f6c945', lit('L')), null, 1.7);
        shape([Q(k, k, z), Q(k, -k, z), top], tone('#f6c945', lit('R')), null, 1.7);
        pen([Q(k, k, z), top], '#fff0a8', 1.5);
        beam([top, Q(0, 0, z + 38)], 1.8, PALM);
      } else parapet(v - 0.02, T + 6, m.wall, { ph: 2.5, mh: 6, n: 2, t: 0.05, d: 0.025 }, () => beam([Q(0, 0, T + 6), Q(0, 0, T + 24)], 1.8, PALM));
    });
  });
  const tip = era === 5 ? h + 8 + 28 + 6 + 38 : h + 8 + 28 + 24;
  pennant(Q(x, y, tip - 1), 18, 24, o.team.c, o.team.d, era === 5, o.clock);
}

// Bastião redondo do antemuro (Era V)
function bastion(x, y, m) {
  const h = 14, r = 0.28;
  const M = lathe(x, y, [[0, r + 0.05], [h, r]], m.low, M => { stones(M, -M.a, M.a, 0, h, { row: 4.6, block: 8, ink: 0.24, all: 0.7 }); for (const s of [-9, 0, 9]) beam([M(s, 6), M(s, 12)], 1.2, DARK); }, 1.7);
  lathe(x, y, [[h, r + 0.04], [h + 4, r + 0.04]], m.trim, null, 1.5);
  lid(x, y, r + 0.04, h + 4, tone(m.floor, 0.86), 1.4);
  // ameias redondas em volta do terraço, as de trás primeiro
  for (const a of [180, 120, 240, 60, 300, 0]) {
    const t = a * Math.PI / 180, u = (r - 0.02) * Math.SQRT1_2, px = x + u * (Math.sin(t) + Math.cos(t)), py = y + u * (Math.cos(t) - Math.sin(t)), [cx, cy] = Q(px, py, h + 4);
    shape([[cx - 3.4, cy], [cx - 3.4, cy - 3.4], [cx - 2, cy - 5.6], [cx, cy - 6.4], [cx + 2, cy - 5.6], [cx + 3.4, cy - 3.4], [cx + 3.4, cy]], tone(m.trim, a > 20 && a < 340 ? 0.9 : 1.05), null, 1.3);
  }
}
// Antemuro: lance baixo e fino
function curb(axis, p, a0, a1, m) {
  const h = 11, t = 0.08, side = axis === 'x' ? 'L' : 'R', T = (a, c, z) => axis === 'x' ? Q(a, c, z) : Q(c, a, z), len = (a1 - a0) * EDGE_PX;
  const M = (u, z) => T(axis === 'x' ? a0 + u / EDGE_PX : a1 - u / EDGE_PX, p + t - 0.03 * z / h, z);
  shape([M(0, 0), M(len, 0), M(len, h), M(0, h)], tone(m.low, lit(side)), () => stones(M, 0, len, 0, h, { row: 4.6, block: 8, ink: 0.24, all: 0.7 }), 1.6);
  shape([T(a0, p + t - 0.03, h), T(a1, p + t - 0.03, h), T(a1, p - t, h), T(a0, p - t, h)], tone(m.trim, 1.06), null, 1.4);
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
  front(b, E + w, H);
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
  const { m, b } = o, E = 2.05, w = 0.46, H = 36, TH = 62, R = 2.68;
  soil(3.02, { c: '#9c7747', k: 0.7, bits: 30, sq: 0.2, wob: 0.01, fade: 0.94 });
  pad(2.9, m.floor, 0.22, 1.5); royalTiles(2.9, 0.22, m.floor);
  front(b, E + w, H);
  const s = 0.09 * H / TH, a = E - w;
  // antemuro de trás
  curb('x', -R, -R, R, m); curb('y', -R, -R, R, m);
  bastion(-R, -R, m); bastion(0, -R, m); bastion(-R, 0, m); bastion(R, -R, m); bastion(-R, R, m);
  tower(-E, -E, w, H, m, 5, { o, slit: false });
  wall('x', -E, -a, a, H, m, 5, { s }); wall('y', -E, -a, a, H, m, 5, { s });
  keep(-0.2, -0.2, 0.9, 66, m, 5, o);
  tower(-E, E, w, TH, m, 5, { o, flag: true }); tower(E, -E, w, TH, m, 5, { o, flag: true });
  wall('y', E, -a, a, H, m, 5, { s, near: true, paint: (M, len) => { bands(5)(M, len); slits(M, len, 23, [0.12, 0.31, 0.5, 0.69, 0.88], 4); } });
  frontWalls(E, a, H, 68, m, 5, o);
  tower(E, E, w, TH, m, 5, { o, hangs: 32 });
  // antemuro da frente, aberto diante do portão
  curb('y', R, -R, R, m); bastion(R, 0, m);
  curb('x', R, -R, -2, m); curb('x', R, 2, R, m);
  bastion(-2, R, m); bastion(2, R, m);   // afastados do portão, para não tapar o encaixe da muralha
  bastion(R, R, m);
}

export const drawEgyptFortressArt = (b, era, team) => scene(b, () => (era >= 5 ? fortress5 : fortress4)({ b, team, m: mats(era >= 5 ? 5 : 4), clock: (b.id || 0) * 1.7 }));
