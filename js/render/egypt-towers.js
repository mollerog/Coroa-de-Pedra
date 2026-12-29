// Parte 15 do docs/jogo/16: Torre e Vigia egípcias (Eras II a V), lote 1x1. A Era I usa a II.
// Torre: maciça, paredes em talude, ameias redondas (as das fortalezas egípcias), telhado plano.
// Vigia: fina e alta, mirante aberto. Pesquisas: Seteiras e Alvenaria na Torre; Atalaia, Sino (tambor) e Luneta (espelho de bronze) na Vigia.
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, cornice, door, win, hang, column, roofSlab, sunDisc, royalTiles } from './egypt-homes.js';

const { OUT, EDGE_PX, scene, P: Q, shape, pen, beam, oval, tone, lit, lerp, soil, pad, pennant, standard, under, stones, rock } = K;
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', PALM = '#8a6236', REED = '#bd9a52', LINEN = '#efe6cc', DARK = '#2a1a10', BRONZE = '#c8862f';

export const front = (b, w, h, base = 0) => { if (dr.track.boxes) dr.track.boxes.push([b.x + 0.5 - w, b.y + 0.5 - w, 2 * w, 2 * w, h, base]); };
const flagAt = (o, h) => pennant(Q(0, 0, h), 14, 15, o.team.c, o.team.d, o.era === 5, o.clock);
const ground = (era, m) => {
  soil(0.6, { c: '#9c7747', k: 0.66, bits: 7 });
  if (era >= 4) pad(0.49, m.floor, 0.06, 1.3);
  if (era === 5) royalTiles(0.49, 0.06, m.floor);
};
export const slits = (M, len, h, ks, a = 4) => { for (const k of ks) { beam([M(len * k, h - a), M(len * k, h + a)], 1.3, DARK); pen([M(len * k - 1.6, h), M(len * k + 1.6, h)], DARK, 1.1); } };
export const bands = era => (M, len) => { if (era >= 4) for (const [h0, c] of [[5, RED], [8.2, TEAL], ...(era === 5 ? [[11.4, GOLD]] : [])]) shape([M(0, h0), M(len, h0), M(len, h0 + 2.4), M(0, h0 + 2.4)], c, null, 0.8); };
// Corpo quadrado em talude, de meia largura w (no pé) e recuo b no alto
export function body(w, h0, h1, b, m, era, { brick, paint } = {}) {
  const F = frustum(-w, w, -w, w, h0, h1, b, m.wall, { courses: true, brick, paint: (M, len, side) => { paint?.(M, len, side); under(M, 0, len, h1, 4, 0.2); } });
  return { ...F, len: 2 * w * EDGE_PX };
}
// Alvenaria reforçada: o pé da torre ganha blocos grandes de granito, na mesma inclinação da parede (sem saia solta).
// A porta é desenhada depois, por cima, para o reforço não a cortar.
function talude(w, lvl, m) {
  if (!lvl) return;
  const H = 5 + lvl * 2.6, e = 0.025 + lvl * 0.008, W = w + e, top = w - 0.008;
  frustum(-W, W, -W, W, 0, H, W - top, m.granite, { top: false, paint: (M, len) => {
    const mid = H / 2;
    pen([M(0, mid), M(len, mid)], 'rgba(60,25,15,.5)', 1);
    for (let i = 1; i < 3; i++) pen([M(len * i / 3, 0), M(len * i / 3, mid)], 'rgba(60,25,15,.5)', 1);
    for (let i = 0; i < 3; i++) pen([M(len * (i + 0.5) / 3, mid), M(len * (i + 0.5) / 3, H)], 'rgba(60,25,15,.5)', 1);
    pen([M(0, H - 1.2), M(len, H - 1.2)], 'rgba(255,220,190,.55)', 1.2);
  } });
}
// Porta da torre: com o reforço, o batente acompanha a saliência do pé
function gate2(F, w, lvl, width, h, m) {
  if (!lvl) return door(F.L, F.len / 2 - 1.2, width, h, m, { small: true });
  const out = w + 0.03 + lvl * 0.008, inn = w - 0.02, M = (s, z) => Q(s / EDGE_PX - w, lerp(out, inn, Math.min(1, z / (h + 9))), z);
  door(M, F.len / 2 - 1.2, width, h, m, { small: true });
}

// Uma ameia redonda no plano M (topo em meia-lua), com a espessura aparecendo atrás
export function merlon(M, B, s, h, wd, mh, c, side) {
  const outline = F => [F(s - wd / 2, h), F(s - wd / 2, h + mh - wd / 2), F(s - wd * 0.33, h + mh - wd * 0.13), F(s, h + mh), F(s + wd * 0.33, h + mh - wd * 0.13), F(s + wd / 2, h + mh - wd / 2), F(s + wd / 2, h)];
  shape(outline(B), tone(c, 1.14), null, 1.3);
  shape(outline(M), tone(c, lit(side) * 1.03), null, 1.3);
}
// Parapeito com ameias: peça única com as quinas em meia-esquadria; lados de trás, piso, o que fica em cima e frente
export function parapet(w, h, c, { ph = 4, mh = 6.5, n = 2, t = 0.07, d = 0.04 } = {}, inside) {
  const L = y => (s, z) => Q(-w + s / EDGE_PX, y, z), R = x => (s, z) => Q(x, w - s / EDGE_PX, z), len = 2 * w * EDGE_PX;
  const gap = len * 0.44 / (n + 1), wd = len * 0.56 / n, T = (x, y) => Q(x, y, h + ph), i = w - t;
  const face = (M, side) => shape([M(0, h), M(len, h), M(len, h + ph), M(0, h + ph)], tone(c, lit(side)), null, 1.4);
  const teeth = (M, B, side) => { for (let k = 0; k < n; k++) merlon(M, B, gap + wd / 2 + k * (wd + gap), h + ph, wd, mh, c, side); };
  const cap = pts => shape(pts, tone(c, 1.12), null, 1.3);
  shape([Q(-w, -w, h), Q(w, -w, h), Q(w, w, h), Q(-w, w, h)], tone(c, 0.84), null, 1.4);
  // trás: face de dentro, topo em L e as ameias
  shape([Q(-i, -i, h), Q(w, -i, h), Q(w, -i, h + ph), Q(-i, -i, h + ph)], tone(c, lit('L')), null, 1.4);
  shape([Q(-i, w, h), Q(-i, -i, h), Q(-i, -i, h + ph), Q(-i, w, h + ph)], tone(c, lit('R')), null, 1.4);
  cap([T(-w, -w), T(w, -w), T(w, -i), T(-i, -i), T(-i, w), T(-w, w)]);
  teeth(L(-i), L(-i - d), 'L'); teeth(R(-i), R(-i - d), 'R');
  inside?.();
  // frente: faces de fora, topo em L e as ameias
  face(L(w), 'L'); face(R(w), 'R');
  cap([T(-w, w), T(w, w), T(w, -w), T(i, -w), T(i, i), T(-w, i)]);
  teeth(L(w), L(w - d), 'L'); teeth(R(w), R(w - d), 'R');
}
// Pontas de viga sob um balcão
const joists = (M, len, h, n = 4) => { for (let i = 0; i < n; i++) { const p = M(len * (i + 0.5) / n, h); oval(p[0], p[1], 1.9, 1.9, '#d9b27c', 1.1); } };
// Balcão de tiro saliente, do tamanho de uma porta, numa das faces (IV)
function hoard(side, at, h, m) {
  const d = 0.1, a = 0.15;
  const box = side === 'L' ? [-a, a, at - 0.02, at + d] : [at - 0.02, at + d, -a, a];
  for (const k of [-0.1, 0.1]) beam(side === 'L' ? [Q(k, at - 0.02, h - 7), Q(k, at + d, h)] : [Q(at - 0.02, k, h - 7), Q(at + d, k, h)], 2.2, tone(PALM, lit(side)));
  const F = frustum(...box, h, h + 10, 0, m.trim, { w: 1.5 });
  const M = F[side], len = 2 * a * EDGE_PX;
  slits(M, len, h + 5, [0.5]);
  cornice(...box, h + 10, m, { d: 3, o: 0.025, paint: false, slim: true });
}

// Tampo liso da cobertura do quiosque (sem traço solto em cima)
const top = (W, h, m) => shape([Q(-W, -W, h), Q(W, -W, h), Q(W, W, h), Q(-W, W, h)], tone(m.floor, 1.02), null, 1.5);

// ================================================================ TORRE
// II: tijolo cru, parapeito simples e abrigo de junco no alto
function tower2(o) {
  const { m, b } = o, h = 36, w = 0.34;
  ground(2, o.m); front(b, 0.24, h - 4);
  const F = body(w, 0, h, 0.045, m, 2, { brick: true, paint: (M, len, side) => { if (o.slits) side === 'L' ? slits(M, len, 26.5, [0.27, 0.7], 2.8) : slits(M, len, 20, [0.14, 0.86], 3.4); joists(M, len, h - 3.5); } });
  talude(w, o.slope, m); gate2(F, w, o.slope, 8, 14, m);
  win(F.R, F.len * 0.5, 17, m, 4.4, 6);
  parapet(w - 0.02, h, m.wall, { ph: 4, mh: 7, n: 2 }, () => {
    for (const [x, y] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) beam([Q(x, y, h), Q(x, y, h + 23)], 2, PALM);
  });
  const z = h + 23, mat = [Q(-0.25, 0.25, z), Q(0.25, 0.25, z), Q(0.25, -0.25, z), Q(-0.25, -0.25, z)];
  shape(mat.map(p => [p[0], p[1] + 2.6]), tone(REED, 0.62), null, 1.5);
  shape(mat, REED, () => { for (let k = -0.22; k < 0.25; k += 0.06) pen([Q(k, -0.25, z), Q(k, 0.25, z)], 'rgba(90,60,20,.55)', 1); for (const y of [-0.11, 0.11]) pen([Q(-0.25, y, z), Q(0.25, y, z)], PALM, 1.6); }, 1.5);
  flagAt(o, z);
}
// III: arenito, com o balcão de tiro corrido no alto, sobre vigas
function tower3(o) {
  const { m, b } = o, h = 40, w = 0.32, W = 0.39;
  ground(3, o.m); front(b, 0.23, h - 6);
  const F = body(w, 0, h, 0.05, m, 3, { paint: (M, len, side) => { if (o.slits) side === 'L' ? slits(M, len, 29, [0.27, 0.7], 2.8) : slits(M, len, 23, [0.14, 0.86], 3.6); } });
  talude(w, o.slope, m); gate2(F, w, o.slope, 8.4, 15, m);
  win(F.R, F.len * 0.5, 19, m, 4.6, 6.4);
  for (const k of [-0.2, 0, 0.2]) { beam([Q(k, w - 0.05, h - 8), Q(k, W - 0.01, h)], 2.2, PALM); beam([Q(w - 0.05, k, h - 8), Q(W - 0.01, k, h)], 2.2, tone(PALM, 0.75)); }
  frustum(-W, W, -W, W, h, h + 4, 0, PALM, { w: 1.5, paint: (M, len) => joists(M, len, 2 + h, 5) });
  parapet(W, h + 4, m.wall, { ph: 7, mh: 7.5, n: 3, d: 0.035 });
  if (!o.b.icon) standard(-0.54, 0.44, 36, { team: o.team.c, dark: o.team.d }, false, 8, 15);
}
// IV: maior, faixas pintadas, balcõezinhos de tiro nas duas faces, cornija e ameias
function tower4(o) {
  const { m, b, team } = o, h = 50, w = 0.35;
  ground(4, o.m); front(b, 0.25, h - 8);
  const F = body(w, 0, h, 0.055, m, 4, { paint: (M, len, side) => { bands(4)(M, len); if (o.slits && side === 'R') slits(M, len, 21, [0.12, 0.88], 3.6); } });
  talude(w, o.slope, m); gate2(F, w, o.slope, 8.6, 15.5, m);
  hang(F.R, F.len * 0.5, 24, 8, 13, team, false);
  hoard('L', w - 0.045, 35, m); hoard('R', w - 0.045, 35, m);
  cornice(-w + 0.055, w - 0.055, -w + 0.055, w - 0.055, h, m, { d: 7, o: 0.07, ring: true, slim: true });
  parapet(w - 0.02, h + 7, m.wall, { ph: 4, mh: 8, n: 2 }, () => beam([Q(0, 0, h + 7), Q(0, 0, h + 15)], 1.6, PALM));
  flagAt(o, h + 13);
}
// V: dois corpos (o baluarte largo e o torreão), cornijas douradas, disco solar e dois panos
function tower5(o) {
  const { m, b, team } = o, h = 42, w = 0.37;
  ground(5, o.m); front(b, 0.27, h - 4);
  const F = body(w, 0, h, 0.055, m, 5, { paint: (M, len, side) => { bands(5)(M, len); if (o.slits && side === 'R') for (const z of [21, 32]) slits(M, len, z, [0.13, 0.87], 3.4); } });
  talude(w, o.slope, m); gate2(F, w, o.slope, 9, 16, m);
  sunDisc(F.L, F.len / 2 - 1.2, 33, 0.5);
  hang(F.R, F.len * 0.5, 37, 9, 19, team, true);
  cornice(-w + 0.055, w - 0.055, -w + 0.055, w - 0.055, h, m, { d: 6, o: 0.065, gold: true, ring: true, slim: true });
  const H = h + 6, v = 0.19, T = 76;
  parapet(w - 0.015, H, m.wall, { ph: 3, mh: 7, n: 3, d: 0.035 }, () => {
    const G = body(v, H, T, 0.03, m, 3, { paint: (M, len, side) => { if (o.slits && side === 'L') slits(M, len, H + 16, [0.5]); } });
    if (!o.slits) win(G.L, G.len * 0.5, H + 14, m, 4, 7);
    hang(G.R, G.len * 0.5, T - 3, 7, 15, team, true);
    cornice(-v + 0.03, v - 0.03, -v + 0.03, v - 0.03, T, m, { d: 5, o: 0.055, gold: true, ring: true, slim: true });
    parapet(v - 0.01, T + 5, m.wall, { ph: 2.5, mh: 5.5, n: 2, t: 0.05, d: 0.025 });
  });
  flagAt(o, T + 8);
}

// ================================================================ VIGIA
// Sino = tambor de alarme pendurado num braço à esquerda; Luneta = espelho de bronze para sinais, à direita
function gear(o, w, h) {
  if (o.bell) {
    const a = Q(-w, w, h + 15), e = [a[0] - 9, a[1] - 1];
    beam([a, e], 1.8, PALM); beam([[a[0], a[1] + 8], [e[0] + 4, e[1] + 0.5]], 1.3, PALM);
    pen([[e[0] + 1.5, e[1]], [e[0] + 1.5, e[1] + 3]], OUT, 1.1);
    const x = e[0] + 1.5, y = e[1] + 8.5;
    shape([[x - 3, y - 5.5], [x + 3, y - 5.5], [x + 4.6, y], [x + 3, y + 5.5], [x - 3, y + 5.5], [x - 4.6, y]], '#a8552c', () => { pen([[x - 3, y - 5], [x + 2.6, y + 5]], LINEN, 0.9); pen([[x + 3, y - 5], [x - 2.6, y + 5]], LINEN, 0.9); }, 1.4);
    oval(x, y - 5.5, 3, 1.3, LINEN, 1);
  }
  if (o.scope) {
    const p = Q(w, -w * 0.15, h + 3), q = [p[0] + 9, p[1] - 2];
    beam([p, q], 1.5, PALM); oval(q[0], q[1] - 3.6, 3.6, 4.4, BRONZE, 1.4); oval(q[0] - 0.9, q[1] - 4.8, 1.5, 2.2, '#ffe9ad');
  }
}
function ladder(at, t0, t1, w = 0.075) {
  for (const s of [-w, w]) beam([at(s, t0), at(s, t1)], 1.4, '#b98a55');
  for (let i = 1; i < 12; i++) { const t = lerp(t0, t1, i / 12); beam([at(-w, t), at(w, t)], 0.8, '#c99a62'); }
}
const rail = (w, h, c, n = 4) => {
  const side = (a, b) => { beam([a(0, h + 7), a(1, h + 7)], 1.7, c); for (let i = 0; i <= n; i++) beam([a(i / n, h), a(i / n, h + 7)], 1.3, c); };
  return { back: () => { side((t, z) => Q(lerp(-w, w, t), -w, z)); side((t, z) => Q(-w, lerp(-w, w, t), z)); }, fore: () => { side((t, z) => Q(lerp(-w, w, t), w, z)); side((t, z) => Q(w, lerp(-w, w, t), z)); } };
};
// II: quatro troncos de palmeira abertos no pé, travados em X, e esteira de junco por cima
function watch2(o) {
  const { b } = o, h = 48 + o.lift, w0 = 0.36, w = 0.22, q = t => lerp(w0, w, t), leg = (x, y) => [Q(x * w0, y * w0), Q(x * w, y * w, h)];
  ground(2, o.m); front(b, 0.2, 10, h - 8);
  const L = (a, t) => Q(a, q(t), h * t), R = (a, t) => Q(q(t), a, h * t), B1 = (a, t) => Q(a, -q(t), h * t), B2 = (a, t) => Q(-q(t), a, h * t);
  const cross = (f, t0, t1, k) => { beam([f(-q(t0), t0), f(q(t1), t1)], 1.5, tone(PALM, k)); beam([f(q(t0), t0), f(-q(t1), t1)], 1.5, tone(PALM, k)); };
  beam(leg(-1, -1), 3, tone(PALM, 0.7)); cross(B1, 0.08, 0.92, 0.62); cross(B2, 0.08, 0.92, 0.68);
  beam(leg(1, -1), 3.4, tone(PALM, 0.86)); beam(leg(-1, 1), 3.4, PALM);
  cross(R, 0.08, 0.92, 0.82); cross(L, 0.08, 0.92, 1);
  ladder((a, t) => Q(a, q(t) + 0.08, h * t), 0, 0.98);
  beam(leg(1, 1), 3.8, tone(PALM, 1.08));
  for (const [x, y] of [[-1, 1], [1, 1], [1, -1]]) { const p = Q(x * w0, y * w0); rock(p[0], p[1] + 1.4, 3, '#b9996a'); }
  const W = 0.3, r = rail(W, h + 3, tone(PALM, 1.12));
  frustum(-W, W, -W, W, h, h + 3, 0, PALM, { w: 1.5, tc: '#b98a55' });
  r.back();
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) beam([Q(x * 0.25, y * 0.25, h + 3), Q(x * 0.25, y * 0.25, h + 22)], 1.9, PALM);
  r.fore(); gear(o, W, h + 3);
  const mat = z => [Q(-0.34, 0.34, z), Q(0.34, 0.34, z), Q(0.34, -0.34, z), Q(-0.34, -0.34, z)];
  shape(mat(h + 22).map(p => [p[0], p[1] + 2.8]), tone(REED, 0.62), null, 1.5);
  shape(mat(h + 22), REED, () => { for (let k = -0.3; k < 0.34; k += 0.065) pen([Q(k, -0.34, h + 22), Q(k, 0.34, h + 22)], 'rgba(90,60,20,.55)', 1); }, 1.5);
  flagAt(o, h + 22);
}
// III: fuste fino de tijolo, plataforma de madeira e toldo de linho
function watch3(o) {
  const { b, m } = o, h = 52 + o.lift, w = 0.24;
  ground(3, o.m); front(b, 0.17, h - 10);
  const F = body(w, 0, h, 0.065, m, 3, { brick: true });
  door(F.L, F.len / 2 - 0.9, 6.6, 13, m, { small: true });
  win(F.R, F.len * 0.5, 27 + o.lift / 2, m, 3.4, 5);
  const W = 0.31;
  for (const k of [-0.12, 0.12]) { beam([Q(k, w - 0.08, h - 9), Q(k, W - 0.02, h)], 2.2, PALM); beam([Q(w - 0.08, k, h - 9), Q(W - 0.02, k, h)], 2.2, tone(PALM, 0.75)); }
  frustum(-W, W, -W, W, h, h + 4, 0, PALM, { w: 1.5, tc: '#b98a55' });
  const r = rail(W - 0.015, h + 4, tone(PALM, 1.15));
  r.back();
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) beam([Q(x * 0.25, y * 0.25, h + 4), Q(x * 0.25, y * 0.25, h + 25)], 1.9, PALM);
  r.fore(); gear(o, W, h + 4);
  const top = h + 25, V = 0.32, cl = [Q(-V, V, top), Q(V, V, top), Q(V, -V, top), Q(-V, -V, top)];
  shape([cl[0], cl[1], cl[2], [cl[2][0], cl[2][1] + 4], [cl[1][0], cl[1][1] + 4], [cl[0][0], cl[0][1] + 4]], tone(LINEN, 0.66), null, 1.4);
  shape(cl, LINEN, () => { for (const k of [-0.16, 0.16]) pen([Q(k, -V, top), Q(k, V, top)], RED, 2.4); }, 1.4);
  if (!o.b.icon) standard(-0.54, 0.44, 36, { team: o.team.c, dark: o.team.d }, false, 8, 15);
}
// IV: pilar de arenito com cornija, quiosque de quatro colunas de papiro e laje plana
function watch4(o) {
  const { b, m, team } = o, h = 56 + o.lift, w = 0.25;
  ground(4, o.m); front(b, 0.18, h - 10);
  const F = body(w, 0, h, 0.06, m, 4, { paint: bands(4) });
  door(F.L, F.len / 2 - 0.9, 6.8, 13.5, m, { small: true });
  win(F.L, F.len * 0.5, 34 + o.lift / 2, m, 3, 5);
  hang(F.R, F.len * 0.5, h - 6, 7, 17, team, false);
  cornice(-w + 0.06, w - 0.06, -w + 0.06, w - 0.06, h, m, { d: 8, o: 0.12, ring: true, slim: true });
  const H = h + 8, W = 0.25, r = rail(W + 0.03, H, m.trim, 3);
  r.back();
  column(-W + 0.05, -W + 0.05, H, H + 20, m, 0.045); column(W - 0.05, -W + 0.05, H, H + 20, m, 0.045); column(-W + 0.05, W - 0.05, H, H + 20, m, 0.045); column(W - 0.05, W - 0.05, H, H + 20, m, 0.045);
  r.fore(); gear(o, W + 0.03, H);
  const T = W + 0.065;
  roofSlab(-T, T, -T, T, H + 20, H + 25, m, [TEAL, RED]); top(T, H + 25, m);
  flagAt(o, H + 25);
}
// V: pilar mais alto, friso dourado, disco solar, quiosque de colunas com cobertura em dois degraus e disco de ouro no alto
function watch5(o) {
  const { b, m, team } = o, h = 62 + o.lift, w = 0.27;
  ground(5, o.m); front(b, 0.19, h - 10);
  const F = body(w, 0, h, 0.07, m, 5, { paint: bands(5) });
  door(F.L, F.len / 2 - 0.9, 7, 14, m, { small: true });
  sunDisc(F.L, F.len / 2 - 0.9, 31, 0.42);
  hang(F.L, F.len / 2 - 0.9, h - 6, 6.4, 15, team, true);
  hang(F.R, F.len * 0.5, h - 6, 7, 21, team, true);
  cornice(-w + 0.07, w - 0.07, -w + 0.07, w - 0.07, h, m, { d: 9, o: 0.14, gold: true, ring: true, slim: true });
  const H = h + 9, W = 0.27, r = rail(W + 0.03, H, GOLD, 4);
  r.back();
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) column(x * (W - 0.05), y * (W - 0.05), H, H + 21, m, 0.05);
  r.fore(); gear(o, W + 0.03, H);
  const T = W + 0.065;
  roofSlab(-T, T, -T, T, H + 21, H + 25, m, [TEAL, GOLD, RED, GOLD], true); top(T, H + 25, m);
  cornice(-0.23, 0.23, -0.23, 0.23, H + 25, m, { d: 5, o: 0.055, gold: true, ring: true, slim: true });
  flagAt(o, H + 30);
}

const setup = (b, era, team, extra) => ({ b, era, team, m: mats(era), clock: (b.id || 0) * 1.7, ...extra });
export const drawEgyptTowerArt = (b, era, team, slope = 0, seteiras = false) => scene(b, () => [tower2, tower3, tower4, tower5][Math.max(2, era) - 2](setup(b, Math.max(2, era), team, { slope, slits: seteiras })));
export const drawEgyptWatchArt = (b, era, team, { lift = 0, bell = false, scope = false } = {}) => scene(b, () => [watch2, watch3, watch4, watch5][Math.max(2, era) - 2](setup(b, Math.max(2, era), team, { lift, bell, scope })));
