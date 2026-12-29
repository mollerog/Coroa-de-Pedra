// Parte 16 do docs/jogo/16: Cerca de junco, Muralha e portões egípcios, uma versão por era.
// Cada casa desenha só a sua fatia, com as mesmas ligações da muralha medieval (wall-art.js):
//   Q(a, d, h): a = posição ao longo da linha (-0,5 a 0,5), d = para o lado de quem olha
//   L = [xm, xp, ym, yp, em, ep, vm, vp]
// Muralha: paredes em talude, ameias redondas (as da Torre egípcia) e torrinha quadrada nos nós.
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, sunDisc, hang } from './egypt-homes.js';
import { TEAM_COLORS, TEAM_COLORS_DARK } from '../config.js';

const { OUT, scene, P, shape, pen, beam, oval, tone, lerp, stones, under, pennant, standard, cloth } = K;
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', PALM = '#8a6236', REED = '#c4a057', LINEN = '#efe6cc', DARK = '#2a1a10', WOOD = '#96683f';
const D2 = Math.SQRT1_2, EPS = 0.014;
const W = {
  x: (a, d) => [a, d], y: (a, d) => [d, a],
  e: (a, d) => [a + d * D2, -a + d * D2], v: (a, d) => [a - d * D2, a + d * D2],
};
// 'E' = a deitada espelhada: o braço que sai do nó para o outro lado, com a mesma curva do começo
W.E = (a, d) => W.e(-a, d);
const line = ax => { const f = W[ax], Q = (a, d, h = 0) => P(...f(a, d), h); Q.ax = ax; return Q; };
const LEN = { x: 36, y: 36, e: 64, E: 64, v: 32 };                     // px de uma casa ao longo da linha
const SC = ax => ax === 'e' || ax === 'E' || ax === 'v' ? D2 : 1;
const TEETH = { x: [-0.25, 0.25], e: [-1 / 3, 0, 1 / 3] }; TEETH.y = TEETH.x; TEETH.E = TEETH.e; TEETH.v = [-0.3, 0.02, 0.34];
const spot = (ax, a) => W[ax](a, 0);
// Luz pela direção da face no chão: de frente-esquerda 1, frente-direita 0,72
const light = (nx, ny) => Math.min(1.05, 0.86 + 0.14 * (ny - nx));

// ---------- o volume básico: prisma sobre um polígono do chão, com talude ----------
// base e top = [[wx, wy]...] na mesma ordem. Só as faces viradas para quem olha são desenhadas.
// line(i) = a aresta i ganha contorno nas quinas (falso na emenda entre duas casas)
function prism(base, top, h0, h1, c, { paint, edge = () => true, hide = () => false, cap = 1.12, lw = 1.5 } = {}) {
  const n = base.length, area = pts => pts.reduce((s, p, i) => { const q = pts[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  if (area(base) > 0) { base = [...base].reverse(); top = [...top].reverse(); const e = edge, h = hide; edge = i => e((2 * n - 2 - i) % n); hide = i => h((2 * n - 2 - i) % n); }
  const B = base.map(p => P(p[0], p[1], h0)), T = top.map(p => P(p[0], p[1], h1));
  for (let i = 0; i < n; i++) {
    if (hide(i)) continue;
    const j = (i + 1) % n, face = [B[i], B[j], T[j], T[i]];
    if (face.reduce((s, p, k) => { const q = face[(k + 1) % 4]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) >= -1) continue;
    const dx = base[j][0] - base[i][0], dy = base[j][1] - base[i][1], l = Math.hypot(dx, dy) || 1;
    let nx = -dy / l, ny = dx / l; if (nx * (base[i][0] + base[j][0]) + ny * (base[i][1] + base[j][1]) < nx * sum(base, 0) * 2 / n + ny * sum(base, 1) * 2 / n) { nx = -nx; ny = -ny; }
    const k = light(nx, ny), ys = face.map(p => p[1]);
    const len = Math.hypot(B[j][0] - B[i][0], B[j][1] - B[i][1]);
    const M = (s, h) => { const u = s / (len || 1), v = (h - h0) / (h1 - h0 || 1); return P(lerp(lerp(base[i][0], base[j][0], u), lerp(top[i][0], top[j][0], u), v), lerp(lerp(base[i][1], base[j][1], u), lerp(top[i][1], top[j][1], u), v), h); };
    M.len = len;
    shape(face, K.flat(c, k, Math.min(...ys), Math.max(...ys)), paint && (() => paint(M, len, i)), 0);
    pen([face[0], face[1]], OUT, lw); pen([face[3], face[2]], OUT, lw * 0.75);
    if (edge((i + n - 1) % n)) pen([face[0], face[3]], OUT, lw);
    if (edge((i + 1) % n)) pen([face[1], face[2]], OUT, lw);
  }
  if (cap) { shape(T, tone(c, cap), null, 0); for (let i = 0; i < n; i++) if (edge(i)) pen([T[i], T[(i + 1) % n]], OUT, lw * 0.85); }
}
const sum = (pts, k) => pts.reduce((s, p) => s + p[k], 0);
// Trecho ao longo da linha: meia espessura t0 no pé e t1 no alto. end0/end1 = a ponta fica à vista
function slab(ax, a0, a1, t0, t1, h0, h1, c, { end0, end1, arc, ...o } = {}) {
  const f = W[ax], q = t => [f(a0, t), f(a1, t), f(a1, -t), f(a0, -t)];
  if (arc) return prism(curved(ax, a1, t0, arc(h0)), curved(ax, a1, t1, arc(h1)), h0, h1, c, { edge: i => i === 1 ? !!end1 : i < 3, hide: i => i >= 3, ...o });
  // arestas: 0 = lado da frente, 1 = ponta a1, 2 = lado de trás, 3 = ponta a0
  prism(q(t0), q(t1), h0, h1, c, { edge: i => i === 1 ? !!end1 : i === 3 ? !!end0 : true, ...o });
}
// Bloco quadrado alinhado ao lote (torrinha, batente)
const sq = (x, y, w) => [[x - w, y + w], [x + w, y + w], [x + w, y - w], [x - w, y - w]];
const block = (x, y, w0, w1, h0, h1, c, o) => prism(sq(x, y, w0), sq(x, y, w1), h0, h1, c, o);

// ---------- o nó (torrinha ou mourão) ----------
// Um padrão só (decisão do Gabriel): toda torrinha e todo mourão são redondos e recebem a muralha
// em qualquer ângulo sem quina sobrando.
// Planta de um lance que sai de um nó redondo de raio r: o começo acompanha a curva
const ring = (ax, d, r) => Math.sqrt(Math.max(0, r * r - d * d)) / (ax === 'e' || ax === 'E' || ax === 'v' ? Math.SQRT2 : 1);
const curved = (ax, a1, t, r) => [W[ax](ring(ax, t, r), t), W[ax](a1, t), W[ax](a1, -t), W[ax](ring(ax, -t, r), -t),
  ...[-0.66, -0.33, 0, 0.33, 0.66].map(k => W[ax](ring(ax, k * t, r), k * t))];

// ---------- ameias redondas ----------
// Meia-lua de pé: no plano da linha; na diagonal que desce (v) ela vira de través, para não sumir
function merlon(ax, a, d, h, c, mh = 6, w = 0.085) {
  const f = W[ax], across = ax === 'v';
  w *= across ? 0.62 : SC(ax);
  const at = (s, z, back) => across ? P(...f(a - back, d + s), z) : P(...f(a + s, d - back), z);
  const out = back => [at(-w, h, back), at(-w, h + mh * 0.55, back), at(-w * 0.62, h + mh * 0.92, back), at(0, h + mh, back), at(w * 0.62, h + mh * 0.92, back), at(w, h + mh * 0.55, back), at(w, h, back)];
  shape(out(across ? 0.1 : 0.065), tone(c, 1.16), null, 1.3);
  shape(out(0), tone(c, across ? 0.95 : K.lit(ax === 'y' ? 'R' : 'L') * 1.04), null, 1.3);
}

// =============================================================== MURALHA
export const WALL_H = [0, 0, 0, 22, 25, 28];
const TB = 0.23, TT = 0.18;                                       // meia espessura no pé e no alto
const stoneRows = era => era === 3 ? { row: 5, block: 9, ink: 0.24, all: 0.75 } : era === 4 ? { row: 6, block: 12, ink: 0.18, all: 0.45 } : { row: 7.2, block: 15, ink: 0.13, all: 0.35 };
// Faixas pintadas junto ao alto (IV e V)
function bands(era, M, len, h) {
  if (era < 4) return;
  const list = era === 4 ? [[h - 7.5, RED], [h - 5, TEAL]] : [[h - 9.8, RED], [h - 7.3, TEAL], [h - 4.8, GOLD]];
  for (const [z, col] of list) shape([M(-1, z), M(len + 1, z), M(len + 1, z + 2.4), M(-1, z + 2.4)], col, null, 0);
  pen([M(0, list[0][0]), M(len, list[0][0])], 'rgba(42,27,19,.5)', 0.8);
}
// Alvenaria reforçada: pé de granito na mesma inclinação (como na Torre)
const footH = slope => 5 + slope * 2.4;
function granite(ax, a0, a1, m, slope, ends) {   // ends leva também a curva do começo
  if (!slope) return;
  const H = footH(slope), e = 0.035 + slope * 0.008;
  slab(ax, a0, a1, TB + e, TB + 0.012, 0, H, m.granite, { ...ends, cap: 0, lw: 1.3, paint: (M, len) => {
    pen([M(0, H / 2), M(len, H / 2)], 'rgba(60,25,15,.5)', 1);
    for (let s = 6; s < len; s += 12) pen([M(s, 0), M(s, H / 2)], 'rgba(60,25,15,.5)', 1);
    for (let s = 12; s < len; s += 12) pen([M(s, H / 2), M(s, H)], 'rgba(60,25,15,.5)', 1);
    pen([M(0, H - 1), M(len, H - 1)], 'rgba(255,220,190,.55)', 1.1);
  } });
}
// Lance reto de a0 a a1. open = continua na casa vizinha (sem ponta)
function lance(ax, a0, a1, o, { open0, open1 }) {
  const { h, era, m, slope, teeth, gap, arc } = o, c = m.wall, A = a0 - (open0 ? EPS : 0), B = a1 + (open1 ? EPS : 0), Q = line(ax), ends = { end0: !open0, end1: !open1, arc };
  const from = d => arc ? ring(ax, d, arc(h)) : A;
  const top = t => arc ? curved(ax, B, t, arc(h)).map(p => P(...p, h)) : [Q(A, t, h), Q(B, t, h), Q(B, -t, h), Q(A, -t, h)];
  const merlons = d => { if (teeth) for (const k of TEETH[ax]) if (k > (arc ? from(d) + 0.02 : a0 - 0.01) && k < a1 + 0.01 && !(gap && d > 0 && k > 0.2)) merlon(ax, k, d, h, c); };
  slab(ax, A, B, TB, TT, 0, h, c, { ...ends, cap: 0, paint: (M, len) => { stones(M, 0, len, 0, h, stoneRows(era)); bands(era, M, len, h); under(M, 0, len, h, 3, 0.2); } });
  if (era >= 4 && !slope) slab(ax, A, B, TB + 0.03, TB + 0.015, 0, 4, m.granite, { ...ends, cap: 0, lw: 1.2 });
  granite(ax, a0 - (open0 ? EPS : 0), B, m, slope, ends);
  // passadiço
  shape(top(TT), tone(c, 0.9), null, 0);
  merlons(-TT + 0.065);
  pen([Q(from(-TT), -TT, h), Q(B, -TT, h)], OUT, 1.2); pen([Q(from(TT), TT, h), Q(B, TT, h)], OUT, 1.2);
  if (arc && ax !== 'v') pen([P(...W[ax](ring(ax, TB, arc(0)), TB), 0), Q(from(TT), TT, h)], OUT, 1.3);   // onde o lance sai da curva
  if (!open0) pen([Q(a0, TT, h), Q(a0, -TT, h)], OUT, 1.2);
  if (!open1) pen([Q(a1, TT, h), Q(a1, -TT, h)], OUT, 1.2);
  // beirada de pedra clara na frente, que na V é a gola dourada
  if (teeth && era >= 4) {
    slab(ax, A, B, TT, TT + 0.045, h - 2.6, h + 0.4, m.trim, { ...ends, cap: 0, lw: 1.1 });
    if (era >= 5) pen([Q(from(TT + 0.045), TT + 0.045, h), Q(B, TT + 0.045, h)], GOLD, 1.3);
  }
  merlons(TT);
}
// Torrinha dos nós (quinas, cruzamentos e pontas). `small` = quina de escadinha, na altura da muralha
const RB = 0.36, RT = 0.31;
function roundTower(o, small) {
  const { h, era, m, slope, rising } = o, c = m.wall, r0 = small ? 0.3 : RB, r1 = small ? 0.25 : RT, H = rising ? h + 1 : small ? h : h + 9;
  const band = (M, z0, z1, col) => { const n = 12, lo = [], up = []; for (let i = 0; i <= n; i++) { const q = lerp(-M.a, M.a, i / n); lo.push(M(q, z0)); up.unshift(M(q, z1)); } shape(lo.concat(up), col, null, 0); };
  // o pé (granito na IV e V, maior com a Alvenaria) entra no próprio perfil e é pintado por cima, sem tampa
  const g = slope ? footH(slope) : era >= 4 ? 4 : 0, e = slope ? 0.04 + slope * 0.008 : 0.025;
  K.lathe(0, 0, g ? [[0, r0 + e], [g, r0 - (r0 - r1) * g / H + 0.006], [H, r1]] : [[0, r0], [H, r1]], c, M => {
    stones(M, -M.a, M.a, 0, H, stoneRows(era));
    if (g) {
      band(M, -3, g, m.granite); band(M, g - 1, g, 'rgba(255,220,190,.55)');
      if (slope) {
        band(M, g / 2 - 0.5, g / 2 + 0.5, 'rgba(60,25,15,.5)');
        for (let i = -2; i <= 2; i++) pen([M(i * M.a / 3, 0), M(i * M.a / 3, g / 2)], 'rgba(60,25,15,.5)', 1);
        for (let i = -2; i < 2; i++) pen([M((i + 0.5) * M.a / 3, g / 2), M((i + 0.5) * M.a / 3, g)], 'rgba(60,25,15,.5)', 1);
      }
    }
    if (!rising && era === 4) { band(M, H - 7.5, H - 5.1, RED); band(M, H - 5, H - 2.6, TEAL); }
    if (!rising && era >= 5) { band(M, H - 9.8, H - 7.4, RED); band(M, H - 7.3, H - 4.9, TEAL); band(M, H - 4.8, H - 2.4, GOLD); }
    under(M, -M.a, M.a, H, 3, 0.2);
    if (small || rising) return;
    if (era >= 5) sunDisc((q, z) => M(q, z), 0, H - 16, 0.28);
    else { beam([M(0, H - 17), M(0, H - 10)], 1.3, DARK); if (era === 3) pen([M(-1.6, H - 13.5), M(1.6, H - 13.5)], DARK, 1.1); }
  }, 2.8);
  if (rising) return K.lid(0, 0, r1, H, tone(c, 1.1), 1.4);
  let top = H, r = r1;
  if (era >= 4 && !small) {
    r = r1 + 0.05; top = H + 5;
    K.lathe(0, 0, [[H, r1], [top, r]], m.trim, M => { for (let i = -7; i <= 7; i++) pen([M(i * M.a / 8, H + 0.8), M(i * M.a / 7.6, top - 0.6)], i % 2 ? RED : TEAL, 1.9); }, 1.3);
    K.lid(0, 0, r, top, era >= 5 ? GOLD : tone(m.trim, 1.12), 1.3);
    K.lid(0, 0, r - 0.04, top, tone(m.floor, 1.02), 0.8);
  } else K.lid(0, 0, r1, H, tone(c, 1.08), 1.4);
  const q = r - 0.055, list = [];
  for (const ax of ['x', 'y', 'e', 'v']) list.push([ax, 0, -q], [ax, 0, q]);
  const depth = ([ax, a, d]) => { const [i, j] = W[ax](a, d); return i + j; };
  for (const [ax, a, d] of list.sort((p, n) => depth(p) - depth(n))) merlon(ax, a, d, top, c, 6, 0.065);
}
// Rachadura no alto da parede (dano)
function crack(ax, a, h, lvl) {
  const Q = line(ax), top = h * 0.92, len = h * (lvl > 1 ? 0.8 : 0.5), pts = [];
  for (let i = 0; i <= 5; i++) pts.push(Q(a + (i % 2 ? 0.05 : -0.035) + i * 0.012, lerp(TT, TB, len * i / 5 / h) + 0.004, top - len * i / 5));
  pen(pts, DARK, lvl > 1 ? 1.6 : 1.1); pen(pts.map(p => [p[0] + 0.9, p[1] + 0.5]), 'rgba(255,240,210,.4)', 0.6);
}

export function drawEgyptWallArt(b, era, L, real, { stone, slope = 0, lvl = 0, variant = 0, stair = false, grow = 1 }) {
  scene(b, () => {
    const [xm, xp, ym, yp, em, ep, vm, vp] = L, n = L.filter(Boolean).length, straight = n === 2 && ['x', 'y', 'e', 'v'].find((_, i) => L[2 * i] && L[2 * i + 1]);
    if (!stone) return fence(b, era, L, real, straight, variant, lvl, stair, grow);
    const e = Math.max(3, era), m = mats(e), rising = !!b.wallH, h = b.wallH || WALL_H[e];
    const o = { h, era: e, m, slope, rising, teeth: !rising, gap: lvl > 1 && variant % 2 === 0 };
    if (straight) {
      const ax = straight, i = 2 * 'xyev'.indexOf(ax);
      lance(ax, -0.5, 0.5, o, { open0: real[i], open1: real[i + 1] });
      if (!rising && ax !== 'v') {   // ritmo ao longo da linha: contraforte, seteira e, na V, o pano do time
        const Q = line(ax), at = z => lerp(TB, TT, z / h), M = (s, z) => Q(s / LEN[ax], at(z) + 0.004, z), z = h - (e >= 4 ? 17 : 14);
        if (variant === 3 || e === 3 && variant === 0) { beam([M(0, z), M(0, z + 7)], 1.3, DARK); pen([M(-1.7, z + 3.5), M(1.7, z + 3.5)], DARK, 1.1); }
        if (e >= 5 && variant === 0) hang(M, 0, h - 10, 8, 13, { c: teamOf(b)[0], d: teamOf(b)[1] }, true);
      }
      if (lvl) crack(ax, [0.3, -0.24, 0.2, -0.32][variant], h, lvl);
      return;
    }
    const arc = stair ? z => 0.3 - 0.05 * z / h : z => RB - (RB - RT) * z / (h + 9);
    const arm = (ax, a0, a1, open0, open1, round) => lance(ax, a0, a1, round ? { ...o, arc: round } : o, { open0, open1 });
    // de trás para a frente: braços que vão para longe, a torrinha, braços que vêm para perto
    if (vm) arm('v', -0.5, 0, true, true);
    if (xm) arm('x', -0.5, 0, true, true); if (ym) arm('y', -0.5, 0, true, true);
    roundTower(o, stair);
    // a deitada sai dos lados da torre: vem depois dela e começa na curva, para a parede entrar no corpo
    if (em) arm('E', 0, 0.5, true, true, arc); if (ep) arm('e', 0, 0.5, true, true, arc);
    const from = 0.27;
    if (xp) arm('x', from, 0.5, true, true, arc); if (yp) arm('y', from, 0.5, true, true, arc); if (vp) arm('v', stair ? 0.19 : 0.23, 0.5, true, true, arc);
    if (lvl) { if (xp) crack('x', 0.4, h, lvl); if (yp) crack('y', 0.4, h, lvl); if (!xp && !yp) { const q = [P(0.12, 0.31, h), P(0.18, 0.31, h - 8), P(0.11, 0.32, h - 14), P(0.17, 0.33, h - 20)]; pen(q, DARK, lvl > 1 ? 1.8 : 1.2); } }
  });
}
const teamOf = b => [TEAM_COLORS[b.team], TEAM_COLORS_DARK[b.team]];

// =============================================================== CERCA DE JUNCO
// I junco torto amarrado com corda · II feixes aparados com travessas de palmeira · III sobre rodapé de
// tijolo, com esteira trançada · IV rodapé de pedra, friso "kheker" (feixes em ponta) pintado ·
// V pedra clara, kheker com ouro e mourões em coluna de papiro
const BASE_H = [0, 0, 0, 5, 6, 6], FH = [0, 17, 18, 16, 16, 17];
const baseMat = (era, m) => era === 3 ? m.wall : era === 4 ? '#d9bb85' : '#efdcae';
function stalk(x, y, h, r, c, tuft, lean = 0) {
  shape([[x - r, y], [x - r * 0.7 + lean, y - h], [x + r * 0.7 + lean, y - h], [x + r, y], [x, y + r * 0.5]], c, () => pen([[x + r * 0.5, y], [x + r * 0.5 + lean, y - h]], tone(c, 0.68), r * 0.7), 1.3);
  if (tuft) shape([[x + lean - r * 0.5, y - h], [x + lean - r * 1.7, y - h - 3.4], [x + lean, y - h - 2.4], [x + lean + r * 1.7, y - h - 3.6], [x + lean + r * 0.5, y - h]], tuft, null, 1);
}
function rope(Q, a0, a1, d, h, c, w = 1.6) { beam([Q(a0, d, h), Q(a1, d, h)], w, c); }
// kheker: o feixe amarrado que se abre e fecha em ponta
function kheker(x, t, i, era) {
  shape([[x - 1.2, t], [x - 2.6, t - 3], [x, t - 7.4], [x + 2.6, t - 3], [x + 1.2, t]], i % 2 ? (era >= 5 ? '#2b6f8c' : TEAL) : RED, null, 1.1);
  oval(x, t, 2, 1.2, era >= 5 ? GOLD : '#e8d9a8', 0.9);
  if (era >= 5) oval(x, t - 7.2, 1.2, 1.2, GOLD, 0.8);
}
// Um pedaço da cerca ao longo da linha
function panel(ax, a0, a1, o, lone, noFoot) {
  const { era, m, grow } = o, Q = line(ax), base = BASE_H[era], h = FH[era] * Math.min(1, 0.35 + grow), ends = { end0: lone || a0 > -0.49, end1: lone || a1 < 0.49 };
  const A = a0 - (!ends.end0 ? EPS : 0), B = a1 + (!ends.end1 ? EPS : 0);
  if (noFoot) {} else if (base) slab(ax, A, B, 0.13, 0.11, 0, base, baseMat(era, m), { ...ends, lw: 1.3, paint: (M, len) => stones(M, 0, len, 0, base, era === 3 ? { row: 2.6, block: 6, ink: 0.3, all: 0.8 } : { row: 6, block: 11 }) });
  else shape([Q(a0, 0.13), Q(a1, 0.13), Q(a1, -0.05), Q(a0, -0.05)], 'rgba(34,26,14,.24)', null, 0);
  if (era === 5) pen([Q(A, 0.112, base - 0.8), Q(B, 0.112, base - 0.8)], GOLD, 1.3);
  const step = (ax === 'e' || ax === 'E' ? 0.062 : ax === 'v' ? 0.11 : 0.1), list = [];
  for (let a = -0.5 + step / 2; a < 0.5; a += step) if (a > a0 && a < a1) list.push(a);
  if (era === 3 && ax !== 'v') {   // esteira trançada, esticada entre os paus
    const M = (s, z) => Q(a0 + s / LEN[ax], 0.02, z), len = (a1 - a0) * LEN[ax], y1 = base + h - 2;
    shape([M(0, base), M(len, base), M(len, y1), M(0, y1)], K.flat(REED, ax === 'y' ? 0.8 : 1, M(0, y1)[1], M(0, base)[1]), () => {
      for (let s = -20; s < len + 20; s += 5) { pen([M(s, base), M(s + 11, y1)], 'rgba(96,62,22,.6)', 1); pen([M(s + 11, base), M(s, y1)], 'rgba(255,235,180,.45)', 1); }
    }, 0);
    for (const z of [base + 1.5, y1]) rope(Q, a0, a1, 0.03, z, tone(PALM, ax === 'y' ? 0.8 : 1), 2.2);
    return;
  }
  list.forEach((a, i) => {
    const [x, y] = Q(a, era === 1 ? (K.R() - 0.5) * 0.05 : 0, base), low = grow < 1 && (i + 0.5) / list.length > grow * 1.25 ? 0.45 : 1;
    if (o.lvl && (i === 2 || o.lvl > 1 && i === 5)) return stalk(x, y, h * 0.45, 1.9, REED, null, 1.5);
    const jit = era === 1 ? K.R() * 5 - 1 : era === 2 ? K.R() * 1.4 : 0;
    stalk(x, y, (h + jit) * low, ax === 'v' ? 2.1 : 1.9, tone(REED, 0.9 + K.R() * 0.18 - (era === 1 ? 0.04 : 0)), era === 1 ? (i % 2 ? '#b9b25a' : '#d6c67c') : null, era === 1 ? (K.R() - 0.5) * 3 : 0);
    if (era >= 4) kheker(x, y - h * low, i, era);
  });
  if (grow < 0.85) return;
  const D = 0.075, z0 = base + h * 0.28, z1 = base + h * (era === 1 ? 0.62 : 0.8);
  if (era === 1) rope(Q, A, B, D, base + h * 0.55, '#8a6236', 1.2);
  else if (era === 2) for (const z of [z0, z1]) rope(Q, A, B, D, z, PALM, 2.4);
  else if (era === 3) for (const z of [z0, z1]) rope(Q, A, B, D, z, PALM, 2.2);
  else { rope(Q, A, B, D, z1, era >= 5 ? GOLD : RED, 2); rope(Q, A, B, D, z0, era >= 5 ? '#2b6f8c' : TEAL, 2); }
}
// Mourão: feixe amarrado (I–II), pilar de tijolo (III), coluna de papiro (IV–V)
function post(o, x, y, h) {
  const { era, m } = o, [sx, sy] = P(x, y);
  oval(sx, sy + 0.6, 7, 3.4, 'rgba(34,26,14,.28)');
  if (era <= 2) {
    for (const [dx, k] of [[-2.6, 0.78], [2.6, 0.86], [0, 1]]) stalk(sx + dx, sy + (dx ? -0.6 : 0.8), h - (dx ? 2 : 0), 2.3, tone(REED, k), era === 1 ? '#c9bd66' : null);
    for (const z of era === 1 ? [h * 0.6] : [h * 0.28, h * 0.74]) beam([[sx - 4.6, sy - z], [sx, sy - z + 1.8], [sx + 4.6, sy - z]], 1.6, era === 1 ? '#7a5530' : PALM);
    if (era === 2) shape([[sx - 2.6, sy - h], [sx - 4.6, sy - h - 5], [sx, sy - h - 3], [sx + 4.6, sy - h - 5], [sx + 2.6, sy - h]], '#8fa04a', null, 1.2);
    return;
  }
  if (era === 3) {
    K.lathe(x, y, [[0, 0.17], [h, 0.135]], m.wall, M => stones(M, -M.a, M.a, 0, h, { row: 3.4, block: 7, ink: 0.3, all: 0.75 }), 1.5);
    K.lathe(x, y, [[h, 0.155], [h + 2.6, 0.155]], m.trim, null, 1.2); K.lid(x, y, 0.155, h + 2.6, tone(m.trim, 1.1), 1.2);
    return;
  }
  const c = baseMat(era, m), r = 0.1;
  K.lathe(x, y, [[0, 0.175], [BASE_H[era], 0.155]], c, null, 1.3); K.lid(x, y, 0.155, BASE_H[era], tone(c, 1.12), 1.1);
  K.lathe(x, y, [[BASE_H[era], r * 0.95], [h * 0.45, r], [h - 3, r * 0.75], [h + 2, r * 1.45], [h + 3.5, r * 1.5]], m.trim, M => {
    for (const [z, col] of [[h - 3.6, TEAL], [h - 6, era >= 5 ? GOLD : '#e8d9a8'], [h - 8.4, RED]]) pen([-4, -2, 0, 2, 4].map(t => M(t, z)), col, 1.7);
  }, 1.4);
  K.lid(x, y, r * 1.5, h + 3.5, era >= 5 ? GOLD : tone(m.trim, 1.1), 1.1);
}
// Rodapé + base do mourão numa peça só (III a V, em qualquer posição): primeiro se risca tudo, depois se
// pinta por cima, e os riscos que cairiam entre uma parte e outra somem. Na ponta que segue para a
// casa vizinha não há risco.
const AT = -0.03;   // o mourão recua um pouco para a base não saltar da linha do rodapé
const AXES = ['x', 'y', 'e', 'v'];
// arms = [[eixo, sentido (1 ou -1), segue para a vizinha]]
function fusedFoot(o, arms) {
  const { era, m } = o, b = BASE_H[era], c = baseMat(era, m), R = era === 3 ? 0.19 : 0.182, [cx, cy] = W.e(0, AT);
  const faces = [], tops = [], lines = [];
  // as faces que se veem de um prisma baixo; far(i) = o vértice i está na ponta que segue adiante
  const solid = (base, top, far, k0) => {
    const n = base.length, area = base.reduce((t, p, i) => { const q = base[(i + 1) % n]; return t + p[0] * q[1] - q[0] * p[1]; }, 0);
    const idx = [...Array(n).keys()]; if (area > 0) idx.reverse();
    const B = idx.map(i => P(...base[i])), T = idx.map(i => P(...top[i], b)), mid = [0, 1].map(k => base.reduce((t, p) => t + p[k], 0) / n);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, pts = [B[i], B[j], T[j], T[i]];
      if (pts.reduce((t, p, q) => { const r = pts[(q + 1) % 4]; return t + p[0] * r[1] - r[0] * p[1]; }, 0) >= -1) continue;
      const u = base[idx[i]], v = base[idx[j]], dx = v[0] - u[0], dy = v[1] - u[1], l = Math.hypot(dx, dy) || 1;
      let nx = -dy / l, ny = dx / l; if (nx * (u[0] + v[0] - 2 * mid[0]) + ny * (u[1] + v[1] - 2 * mid[1]) < 0) { nx = -nx; ny = -ny; }
      const len = Math.hypot(B[j][0] - B[i][0], B[j][1] - B[i][1]);
      faces.push({ pts, len, k: k0 || light(nx, ny), M: (s, z) => { const q = s / (len || 1), h = z / b; return P(lerp(lerp(u[0], v[0], q), lerp(top[idx[i]][0], top[idx[j]][0], q), h), lerp(lerp(u[1], v[1], q), lerp(top[idx[i]][1], top[idx[j]][1], q), h), z); } });
      const I = far(idx[i]), J = far(idx[j]);
      if (!(I && J)) lines.push([B[i], B[j]], [T[i], T[j]]);
      if (!I) lines.push([B[i], T[i]]); if (!J) lines.push([B[j], T[j]]);
    }
    tops.push({ pts: T, edges: T.map((p, i) => far(idx[i]) && far(idx[(i + 1) % n]) ? null : [p, T[(i + 1) % n]]).filter(Boolean) });
  };
  for (const [ax, dir, goes] of arms) {
    const f = W[ax], end = dir * (0.5 + (goes ? EPS : 0)), q = t => [f(0, t), f(end, t), f(end, -t), f(0, -t)];
    solid(q(0.13), q(0.11), i => goes && (i === 1 || i === 2));
  }
  const ring = r => Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  solid(ring(R), ring(R - 0.012), () => false, 0.86);
  for (const [p, q] of lines) pen([p, q], OUT, 2);
  for (const t of tops) for (const e of t.edges) pen(e, OUT, 2);
  const row = era === 3 ? { row: 2.6, block: 6, ink: 0.3, all: 0.8 } : { row: 6, block: 11 };
  for (const f of faces) { const ys = f.pts.map(p => p[1]); shape(f.pts, K.flat(c, f.k, Math.min(...ys), Math.max(...ys)), () => stones(f.M, 0, f.len, 0, b, row), 0); }
  for (const t of tops) shape(t.pts, tone(c, 1.12), null, 0);
  // o friso do rodapé segue até encostar na base, sem passar entre os dois
  for (const [ax, dir] of arms) if (ax !== 'v') pen([P(...W[ax](dir * 0.16, 0.11), b), P(...W[ax](dir * (0.5 + EPS), 0.11), b)], OUT, 1.2);
}
// Fuste que sai da base fundida: sem risco no pé
function shaft(o, x, y, h) {
  const { era, m } = o, b = BASE_H[era];
  if (era === 3) {
    const M = K.lathe(x, y, [[b, 0.16], [h, 0.135]], m.wall, M => stones(M, -M.a, M.a, b, h, { row: 3.4, block: 7, ink: 0.3, all: 0.75 }), 0);
    for (const s of [-M.a, M.a]) pen([M(s, b), M(s, h)], OUT, 0.9);
    K.lathe(x, y, [[h, 0.155], [h + 2.6, 0.155]], m.trim, null, 1.2); K.lid(x, y, 0.155, h + 2.6, tone(m.trim, 1.1), 1.2);
    return;
  }
  const r = 0.1;
  K.lathe(x, y, [[b, r * 0.95], [h * 0.45, r], [h - 3, r * 0.75], [h + 2, r * 1.45], [h + 3.5, r * 1.5]], m.trim, M => {
    for (const [z, col] of [[h - 3.6, TEAL], [h - 6, era >= 5 ? GOLD : '#e8d9a8'], [h - 8.4, RED]]) pen([-4, -2, 0, 2, 4].map(t => M(t, z)), col, 1.7);
  }, 1.4);
  K.lid(x, y, r * 1.5, h + 3.5, era >= 5 ? GOLD : tone(m.trim, 1.1), 1.1);
}
function fence(b, era, L, real, straight, variant, lvl, stair, grow) {
  const [xm, xp, ym, yp, em, ep, vm, vp] = L, o = { era, m: mats(era), grow, lvl };
  const H = (stair ? 18 : 21) + BASE_H[era] * 0.6 + (era >= 3 ? 1 : 0);
  if (straight) {
    const has = variant === 0 && grow >= 1 && !(lvl > 1);
    if (has && era >= 3) {
      const i = 2 * AXES.indexOf(straight);
      fusedFoot(o, [[straight, -1, real[i]], [straight, 1, real[i + 1]]]);
      panel(straight, -0.5, 0.5, o, !real.some(Boolean), true);
      shaft(o, ...W.e(0, AT), H - 2);
    } else {
      panel(straight, -0.5, 0.5, o, !real.some(Boolean));
      if (has) post(o, ...spot(straight, 0.0), H - 2);
    }
    return;
  }
  // III a V: rodapé e base do mourão saem prontos numa peça só; depois vêm esteiras, travessas e o fuste
  const fused = era >= 3, h = H * Math.min(1, 0.4 + grow), s = era <= 2 ? 0.1 : 0.155;
  if (fused) fusedFoot(o, L.map((on, i) => on && [AXES[i >> 1], i % 2 ? 1 : -1, true]).filter(Boolean));
  if (vm) panel('v', -0.5, 0, o, false, fused); if (xm) panel('x', -0.5, 0, o, false, fused); if (ym) panel('y', -0.5, 0, o, false, fused);
  if (em) panel('e', -0.5, 0, o, false, fused); if (ep) panel('e', 0, 0.5, o, false, fused);
  if (fused) shaft(o, ...W.e(0, AT), h); else post(o, 0, 0, h);
  if (xp) panel('x', s, 0.5, o, false, fused); if (yp) panel('y', s, 0.5, o, false, fused); if (vp) panel('v', era <= 2 ? s : 0.11, 0.5, o, false, fused);
}

// =============================================================== PORTÕES
// lo/hi = tem pilar no começo/fim (portão largo: só nas casas das pontas); mid = casa do meio
export function drawEgyptGateArt(b, era, { stone, ax, open, lo, hi, wide, mid, slope = 0, lvl = 0 }) {
  scene(b, () => (stone ? pylonGate : reedGate)({ b, era: Math.max(stone ? 3 : 2, era), ax, open, lo, hi, wide, mid, slope, lvl, team: teamOf(b), Q: line(ax) }));
}
// Estandarte no chão (Era III), ao lado do mourão do começo, fora do vão
function gateStandard(ax, a, [team, dark]) {
  const d = 0.46, [x, y] = W[ax](a, d);
  standard(x, y, 34, { team, dark }, false, 8, 15);
}
// Folhas de madeira fechadas, na frente M
function leaves(Q, A, B, d, h, c, era, split) {
  const F = (a, z) => Q(a, d, z), n = Math.round((B - A) * LEN[Q.ax] / 3.6);
  shape([F(A, 0), F(B, 0), F(B, h), F(A, h)], K.flat(c, Q.ax === 'y' ? 0.76 : 1, F(B, h)[1], F(A, 0)[1]), () => {
    for (let i = 1; i < n; i++) pen([F(lerp(A, B, i / n), 0), F(lerp(A, B, i / n), h)], 'rgba(36,20,12,.55)', 0.8);
  }, 1.4);
  for (const q of [0.22, 0.74]) {
    beam([F(A, h * q), F(B, h * q)], 1.5, era >= 5 ? GOLD : era === 4 ? '#c8862f' : PALM);
    if (era >= 4 && K.near) for (let a = A + 0.07; a < B - 0.04; a += 0.13) oval(...F(a, h * q), 1, 1, era >= 5 ? '#fff0b0' : '#f0c077');
  }
  if (split != null) { pen([F(split, 0), F(split, h)], DARK, 1.4); for (const e of [-0.06, 0.06]) oval(...F(split + e, h * 0.5), 1.3, 1.3, GOLD, 0.8); }
}
// Folha aberta: encostada no batente, para dentro do vão (vista de quina)
function swung(Q, a, h, c, len) {
  const F = (d, z) => Q(a, d, z);
  shape([F(0.08, 0.5), F(-len, 0.5), F(-len, h), F(0.08, h)], tone(c, 0.72), () => { for (let i = 1; i < 3; i++) pen([F(lerp(0.08, -len, i / 3), 0), F(lerp(0.08, -len, i / 3), h)], 'rgba(36,20,12,.55)', 0.8); for (const q of [0.22, 0.74]) pen([F(0.08, h * q), F(-len, h * q)], '#3c2a1c', 1.6); }, 1.5);
}
// Gola egípcia sobre um trecho da linha: abre para fora, com riscos pintados
function gola(ax, a0, a1, t, h, m, gold, ends) {
  slab(ax, a0, a1, t, t + 0.06, h, h + 5.5, m.trim, { ...ends, cap: 1.1, lw: 1.3, paint: (M, len) => { for (let s = 2.4, i = 0; s < len; s += 4, i++) pen([M(s, h + 0.8), M(s, h + 4.8)], i % 2 ? RED : TEAL, 1.9); } });
  if (gold) pen([line(ax)(a0, t + 0.06, h + 5), line(ax)(a1, t + 0.06, h + 5)], GOLD, 1.5);
}
// Portão de pedra: dois pilonos em talude, verga com gola e porta de madeira (nunca arco)
// O portão é a própria muralha com um vão: mesma face, mesma altura de passadiço, mesmas faixas e ameias
// (Gabriel: "tem que ser integrado, não uma coisa por trás da outra"). Os pilonos só ressaltam um pouco.
function pylonGate({ b, era, ax, open, lo, hi, wide, mid, slope, lvl, team, Q }) {
  const m = mats(era), c = m.wall, rising = !!b.wallH, h = b.wallH || WALL_H[era], H = rising ? h : h + 7;
  const w = (wide ? 0.2 : 0.16) * SC(ax), u0 = lo ? -0.5 + w : -0.5, u1 = hi ? 0.5 - w : 0.5, top = h - (era >= 5 ? 10 : era === 4 ? 8 : 6);
  const A = u0 - (lo ? 0 : EPS), B = u1 + (hi ? 0 : EPS), th = z => lerp(TB, TT, z / h), E = 0.03;
  const face = (M, len, z0) => { stones(M, 0, len, z0, h, stoneRows(era)); if (!rising) bands(era, M, len, h); };
  const pier = (a0, a1) => {
    slab(ax, a0, a1, TB + E, th(H) + E, 0, H, c, { end0: true, end1: true, cap: 0, paint: (M, len) => { face(M, len, 0); under(M, 0, len, h, 3, 0.2); } });
    if (slope) slab(ax, a0, a1, TB + E + 0.035 + slope * 0.008, TB + E + 0.012, 0, footH(slope), m.granite, { end0: true, end1: true, cap: 0, lw: 1.3 });
    else if (era >= 4) slab(ax, a0, a1, TB + E + 0.03, TB + E + 0.015, 0, 4, m.granite, { end0: true, end1: true, cap: 0, lw: 1.2 });
    if (rising) return;
    if (era >= 4) gola(ax, a0, a1, th(H) + E, H, m, era >= 5, { end0: true, end1: true });
    else slab(ax, a0, a1, th(H) + E + 0.02, th(H) + E + 0.02, H, H + 3, m.trim, { end0: true, end1: true, lw: 1.2 });
  };
  shape([Q(A, TB, 0), Q(B, TB, 0), Q(B, -TB, 0), Q(A, -TB, 0)], era >= 5 ? '#cbb27c' : '#a98d62', null, 0);   // soleira
  if (lo) pier(-0.5, u0);
  if (open) { if (lo) swung(Q, A + 0.03, top - 1, WOOD, wide ? 0.3 : 0.24); if (hi) swung(Q, u1 - 0.03, top - 1, WOOD, wide ? 0.3 : 0.24); }
  else leaves(Q, A, B, 0.16, top, WOOD, era, mid ? 0 : null);
  // o alto da muralha continua por cima do vão
  slab(ax, A, B, th(top), TT, top, h, c, { cap: 0, paint: (M, len) => { face(M, len, top); under(M, 0, len, h, 3, 0.2); } });
  pen([Q(A, th(top), top), Q(B, th(top), top)], OUT, 1.6);
  shape([Q(A, TT, h), Q(B, TT, h), Q(B, -TT, h), Q(A, -TT, h)], tone(c, 0.9), null, 0);
  const teeth = d => { if (!rising) for (const k of TEETH[ax]) if (k > (lo ? u0 + 0.02 : -0.51) && k < (hi ? u1 - 0.02 : 0.51)) merlon(ax, k, d, h, c); };
  teeth(-TT + 0.065);
  pen([Q(A, -TT, h), Q(B, -TT, h)], OUT, 1.2); pen([Q(A, TT, h), Q(B, TT, h)], OUT, 1.2);
  if (!rising && era >= 4) {
    slab(ax, A, B, TT, TT + 0.045, h - 2.6, h + 0.4, m.trim, { cap: 0, lw: 1.1 });
    if (era >= 5) pen([Q(A, TT + 0.045, h), Q(B, TT + 0.045, h)], GOLD, 1.3);
  }
  teeth(TT);
  if (hi) pier(u1, 0.5);
  if (!rising) {
    if (hi && era >= 4 && ax !== 'v') {   // estandarte na face do pilono mais perto
      const a = (u1 + 0.5) / 2, M = (s, z) => Q(a + s / LEN[ax], th(z) + E + 0.004, z);
      hang(M, 0, H - 9, 6, 12, { c: team[0], d: team[1] }, era >= 5);
    }
    if (era === 3 && !b.icon) { if (lo) gateStandard(ax, -0.42, team); }
    else if (mid && (era < 4 || ax === 'v')) pennant(Q(0, 0, h + 4), 15, 14, team[0], team[1], era >= 5, b.id || 0);
  }
  if (lvl && (hi || lo)) crack(ax, hi ? u1 + w * 0.45 : u0 - w * 0.5, H, lvl);
}
// Portão da cerca: II troncos de palmeira e esteira de junco · III batentes de tijolo ·
// IV batentes de pedra com coluna · V dourado. Aberto: a esteira enrola sob a verga (II) ou as folhas viram
// Portão da cerca (III a V): é a própria cerca com uma porta. Batentes finos na espessura do rodapé, e a
// travessa de cima e o friso kheker continuam por cima do vão, na mesma altura
function fenceDoor({ b, era, ax, open, lo, hi, wide, mid, lvl, team, Q }) {
  const m = mats(era), base = BASE_H[era], h = FH[era], z1 = base + h * 0.8, H = base + h, c = baseMat(era, m);
  const r = (wide ? 0.07 : 0.06) * SC(ax), u0 = lo ? -0.5 + 2 * r : -0.5, u1 = hi ? 0.5 - 2 * r : 0.5, A = lo ? u0 : -0.5 - EPS, B = hi ? u1 : 0.5 + EPS;
  const jamb = (a0, a1) => {
    slab(ax, a0, a1, 0.135, 0.11, 0, H, c, { end0: true, end1: true, paint: (M, len) => {
      if (era === 3) return stones(M, 0, len, 0, H, { row: 3.4, block: 7, ink: 0.3, all: 0.75 });
      pen([M(0, base), M(len, base)], 'rgba(42,27,19,.6)', 1);
    } });
    slab(ax, a0, a1, 0.13, 0.13, H, H + 2.6, era >= 5 ? GOLD : m.trim, { end0: true, end1: true, lw: 1.2 });
  };
  shape([Q(A, 0.13), Q(B, 0.13), Q(B, -0.08), Q(A, -0.08)], 'rgba(34,26,14,.24)', null, 0);
  if (lo) jamb(-0.5, u0);
  if (open) { if (lo) swung(Q, A + 0.02, z1 - 1, WOOD, wide ? 0.3 : 0.24); if (hi) swung(Q, B - 0.02, z1 - 1, WOOD, wide ? 0.3 : 0.24); }
  else leaves(Q, A, B, 0.06, z1, era >= 4 ? '#8a5a30' : WOOD, era, mid ? 0 : null);
  if (era === 3) rope(Q, A, B, 0.075, z1 + 1, PALM, 3.2);
  else {
    slab(ax, A, B, 0.085, 0.085, z1, H, c, { cap: 1.1, lw: 1.2, paint: (M, len) => { for (let s = 3, i = 0; s < len; s += 5, i++) pen([M(s, z1 + 1), M(s, H - 1)], i % 2 ? RED : TEAL, 2); } });
    if (era >= 5) pen([Q(A, 0.087, H - 0.6), Q(B, 0.087, H - 0.6)], GOLD, 1.3);
    const step = ax === 'e' ? 0.062 : ax === 'v' ? 0.11 : 0.1;
    let i = 0;
    for (let a = -0.5 + step / 2; a < 0.5; a += step, i++) if (a > A + 0.02 && a < B - 0.02) kheker(...Q(a, 0, H), i, era);
  }
  if (hi) jamb(u1, 0.5);
  if (era === 3 && !b.icon) { if (lo) gateStandard(ax, -0.42, team); }
  else if (mid) pennant(Q(0, 0, H + 4), wide ? 16 : 14, wide ? 16 : 14, team[0], team[1], era >= 5, b.id || 0);
  if (lvl && !open && (mid || lvl > 1)) pen([Q(0.04, 0.07, z1 * 0.8), Q(0.11, 0.07, z1 * 0.55), Q(0.06, 0.07, z1 * 0.4), Q(0.13, 0.07, z1 * 0.15)], '#1c100c', 1.8);
}
function reedGate({ b, era, ax, open, lo, hi, wide, mid, lvl, team, Q }) {
  if (era >= 3) return fenceDoor({ b, era, ax, open, lo, hi, wide, mid, lvl, team, Q });
  const m = mats(era), H = (wide ? 25 : 23.5) + (era >= 4 ? 1 : 0), r = (wide ? 0.11 : 0.095) * SC(ax);
  const u0 = lo ? -0.5 + r : -0.5, u1 = hi ? 0.5 - r : 0.5, A = lo ? u0 : -0.5 - EPS, B = hi ? u1 : 0.5 + EPS, top = H - 5, o = { era, m };
  const jamb = a => {
    const [x, y] = spot(ax, a);
    if (era === 2) {   // tronco de palmeira, com os anéis e o tufo
      const [sx, sy] = P(x, y);
      oval(sx, sy + 0.6, 7, 3.4, 'rgba(34,26,14,.28)');
      stalk(sx, sy, H + 2, wide ? 4 : 3.4, '#9a7040');
      for (let z = 4; z < H; z += 4) pen([[sx - 3, sy - z], [sx + 3, sy - z - 1.4]], 'rgba(60,35,15,.6)', 1);
      shape([[sx - 2.6, sy - H - 2], [sx - 8, sy - H - 5], [sx - 3, sy - H - 6], [sx, sy - H - 10], [sx + 3, sy - H - 6], [sx + 8, sy - H - 5], [sx + 2.6, sy - H - 2]], '#5f8f3a', null, 1.3);
      return;
    }
    post(o, x, y, H + (era >= 4 ? 5 : 1));
  };
  shape([Q(A, 0.13), Q(B, 0.13), Q(B, -0.08), Q(A, -0.08)], 'rgba(34,26,14,.24)', null, 0);
  const C = A + (lo ? 0.04 : 0), D = B - (hi ? 0.04 : 0);
  if (era === 2) {
    const M = (a, z) => Q(a, 0, z), y0 = open ? top - 5 : 0.5;
    shape([M(C, y0), M(D, y0), M(D, top), M(C, top)], K.flat(REED, ax === 'y' ? 0.78 : 1, M(D, top)[1], M(C, y0)[1]), () => {
      for (let a = C; a < D; a += 0.075) pen([M(a, y0), M(a, top)], 'rgba(96,62,22,.65)', 1);
    }, 1.4);
    if (!open) { for (const z of [top * 0.28, top * 0.74]) beam([M(C, z), M(D, z)], 1.5, PALM); if (mid) pen([M((C + D) / 2, 0), M((C + D) / 2, top)], DARK, 1.4); }
    else beam([M(C, y0), M(D, y0)], 4.4, tone(REED, 0.86));   // o rolo
  } else if (open) { if (lo) swung(Q, C, top, WOOD, wide ? 0.34 : 0.28); if (hi) swung(Q, D, top, WOOD, wide ? 0.34 : 0.28); }
  else leaves(Q, C, D, 0, top, era >= 4 ? '#8a5a30' : WOOD, era, mid ? 0 : null);
  // verga
  if (era === 2) { beam([Q(A, 0, H - 2), Q(B, 0, H - 2)], 4.4, '#9a7040'); for (let a = A + 0.1; a < B; a += 0.16) pen([Q(a, 0, H + 0.2), Q(a + 0.02, 0, H - 4)], 'rgba(60,35,15,.6)', 1); }
  else {
    const c = era === 3 ? m.wall : baseMat(era, m);
    slab(ax, A, B, 0.09, 0.09, top, H, c, { lw: 1.3, paint: (M, len) => { if (era >= 4) for (let s = 3, i = 0; s < len; s += 5, i++) pen([M(s, top + 1), M(s, H - 1)], i % 2 ? RED : TEAL, 2); } });
    gola(ax, A, B, 0.09, H - 0.2, m, era >= 5, {});
    const z = H + 5.3, t = 0.08;   // topo da verga em laje, com as juntas (não um bloco liso)
    shape([Q(A, t, z), Q(B, t, z), Q(B, -t, z), Q(A, -t, z)], tone(m.floor, ax === 'v' ? 0.82 : 0.96), null, 0.9);
    for (let a = A + 0.16; a < B - 0.04; a += 0.2) pen([Q(a, t, z), Q(a, -t, z)], 'rgba(90,60,30,.5)', 1);
    if (mid && era >= 5 && ax !== 'v') sunDisc((s, z) => Q(s / LEN[ax], 0.095, z), 0, H - 2.6, 0.24);
  }
  if (lo) jamb(u0);
  if (hi) jamb(u1);
  if (era === 3 && !b.icon) { if (lo) gateStandard(ax, -0.42, team); }
  else if (era < 3 && !b.icon) { if (lo) { const [x, y] = spot(ax, u0); pennant(P(x, y, H + 10), 13, 13, team[0], team[1], false, b.id || 0); } }
  else if (mid) pennant(Q(0, 0, H + 6), wide ? 16 : 14, wide ? 16 : 14, team[0], team[1], era >= 5, b.id || 0);
  if (lvl && !open && (mid || lvl > 1)) pen([Q(0.04, 0.02, top * 0.7), Q(0.11, 0.02, top * 0.5), Q(0.06, 0.02, top * 0.36), Q(0.13, 0.02, top * 0.15)], '#1c100c', 1.8);
}

// Obra do portão da cerca: os batentes sobem, as folhas esperam deitadas no chão e a travessa vem por último.
// (O portão de pedra sobe com a muralha: pylonGate com wallH.)
export function drawEgyptGateSiteArt(b, era, { ax, lo, hi, wide, grow }) {
  scene(b, () => {
    const e = Math.max(2, era), m = mats(e), Q = line(ax), base = BASE_H[e], full = base + FH[e], H = full * Math.min(1, 0.3 + grow);
    const r = (wide ? 0.07 : 0.06) * SC(ax), u0 = lo ? -0.5 + 2 * r : -0.5, u1 = hi ? 0.5 - 2 * r : 0.5, A = lo ? u0 : -0.5 - EPS, B = hi ? u1 : 0.5 + EPS;
    const jamb = (a, a0, a1) => {
      if (grow < 0.75) beam([Q(a, 0.3, 0), Q(a, 0.04, H * 0.7)], 1.4, '#b98a55');   // escora
      if (e === 2) { const [sx, sy] = Q(a, 0); oval(sx, sy + 0.6, 7, 3.4, 'rgba(34,26,14,.28)'); return stalk(sx, sy, H + 2, wide ? 4 : 3.4, '#9a7040'); }
      slab(ax, a0, a1, 0.135, 0.11, 0, H, baseMat(e, m), { end0: true, end1: true, paint: (M, len) => stones(M, 0, len, 0, H, e === 3 ? { row: 3.4, block: 7, ink: 0.3, all: 0.75 } : { row: 6, block: 11 }) });
    };
    shape([Q(A, 0.13), Q(B, 0.13), Q(B, -0.08), Q(A, -0.08)], 'rgba(34,26,14,.24)', null, 0);
    if (lo) jamb(u0, -0.5, u0);
    if (grow > 0.3) for (let i = 0; i < 3; i++) { const d = -0.1 + i * 0.11; beam([Q(A + 0.1, d, 2), Q(B - 0.1, d, 2)], 3, tone(e === 2 ? REED : WOOD, 0.95 + i * 0.06)); }
    if (grow > 0.65) beam([Q(A, 0, H - 2), Q(B, 0, H - 2)], 3.2, e === 2 ? '#9a7040' : PALM);
    if (hi) jamb(u1, u1, 0.5);
  });
}
