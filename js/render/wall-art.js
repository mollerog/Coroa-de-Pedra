// =====================================================================
// PALIÇADA, MURALHA E PORTÕES em curva (redesenho, fase 6; peças de build-kit.js)
// Cada casa desenha só a sua fatia e o contorno NÃO fecha onde há vizinha, para o
// trecho ler como peça única: reta contínua, torrinha (pedra) ou mourão (madeira)
// nas quinas, cruzamentos e pontas. Tudo que cruza a divisa (fiadas, ameias,
// travessas, arco do portão largo) usa a mesma grade nas duas casas.
//   Q(a, d, h): a = posição ao longo da linha (-0,5 a 0,5), d = para o lado de quem olha
// Na diagonal: 'e' corre de lado a lado na tela (de frente para quem olha: usa as mesmas funções, com
// a casa 1,41 vez mais comprida); 'v' corre de cima a baixo (vista de topo: funções spine*)
// =====================================================================
import { TEAM_COLORS, TEAM_COLORS_DARK } from '../config.js';
import { ctx } from './draw.js';
import { BEAM, EDGE_PX, GOLD, GRAY, HONEY, OUT, P, R, SLATE, TILE, beam, cloth, cone, corbels, crown, flat, lathe, lerp, lid, lit, near, oval, pen, pennant, scene, shape, standard, stones, tone, under, windowAt } from './build-kit.js';

const FIELD = '#aaa294', IRON = '#5b606c', CAPSTONE = '#d6cfbf';
const stoneFor = era => era >= 5 ? HONEY : era === 4 ? GRAY : FIELD;
const WOODS = [0, '#8a6440', '#946c43', '#8a623d', '#7f5a3a', '#8c6440'];
const ROW = era => era === 3 ? { row: 5.6, block: 8.5, all: 0.75 } : { row: 5.6, block: 10, all: 0.45 };
const D2 = Math.SQRT1_2;
const LINES = {
  x: (a, d, h = 0) => P(a, d, h), y: (a, d, h = 0) => P(d, a, h),
  e: (a, d, h = 0) => P(a + d * D2, -a + d * D2, h), v: (a, d, h = 0) => P(a - d * D2, a + d * D2, h),
};
const line = ax => LINES[ax];
const SIDE = { x: 'L', y: 'R', e: 'L', v: 'L' }, FACE = 0.9;      // FACE: luz de quem está de frente, entre a L e a R
const lum = ax => ax === 'e' || ax === 'v' ? FACE : lit(SIDE[ax]), lumEnd = ax => ax === 'e' || ax === 'v' ? FACE : lit(ax === 'x' ? 'R' : 'L');
const PX = { x: EDGE_PX, y: EDGE_PX, e: 64, v: 32 };             // px de uma casa ao longo da linha
const SC = ax => ax === 'e' || ax === 'v' ? D2 : 1;             // largura que não pode esticar com a diagonal
const TEETH = { x: [-1 / 3, 0, 1 / 3], e: [-0.375, -0.125, 0.125, 0.375] }; TEETH.y = TEETH.x; TEETH.v = TEETH.e;
const spot = (ax, a) => ax === 'x' ? [a, 0] : ax === 'y' ? [0, a] : ax === 'e' ? [a, -a] : [a, a];
// Era III: estandarte em pedestal no chão, ao lado do mourão de começo, fora do vão
function gateStandard(ax, a, team, dark) {
  const d = 0.45, k = d * D2, [x, y] = ax === 'x' ? [a, d] : ax === 'y' ? [d, a] : ax === 'e' ? [a + k, k - a] : [a - k, a + k];
  standard(x, y, 34, { team, dark }, false, 8, 15);
}
const EPS = 0.014;                                     // sobra que esconde a emenda entre duas casas
// Face da frente como parede M(s, h) do kit, com s = 0 em `a0`
function frontOf(ax, a0, a1, d) { const Q = line(ax), M = (s, h) => Q(a0 + s / PX[ax], d, h); M.len = (a1 - a0) * PX[ax]; M.side = SIDE[ax]; M.ax = ax; return M; }
// Luz da parede só pela altura (perpendicular à linha do chão): sem degrau de tom entre duas casas
function wash(ax, p, h, c, k) {
  const l = h * 0.8, n = ax === 'x' ? -0.5 : ax === 'y' ? 0.5 : 0, g = ctx.createLinearGradient(p[0], p[1], p[0] + l * n, p[1] + l);
  g.addColorStop(0, tone(c, 1.06 * k)); g.addColorStop(0.55, tone(c, 0.98 * k)); g.addColorStop(1, tone(c, 0.82 * k)); return g;
}
const fillFace = (pts, c, k, paint) => { const ys = pts.map(p => p[1]); shape(pts, flat(c, k, Math.min(...ys), Math.max(...ys)), paint, 0); };

// ---------- pedra ----------
const T = 0.2, HT = [0, 0, 0, 20, 24, 28], TR = 0.3;                        // meia espessura, altura e raio da torrinha
const BEND = { r: 0.34, at: 0.11 };                     // quina entre um trecho reto e um na diagonal: torrinha mais larga e puxada para quem olha
const OUTW = 0.05;                                     // quanto o parapeito da Era V avança
// Lance reto de a0 a a1. open0/open1 = continua na casa vizinha; arc = nasce da curva da torrinha
function lance(ax, a0, a1, c, { h, era, open0, open1, arc, teeth = true, slope = 0, t = T, gap }) {
  const Q = line(ax), k = lum(ax), k2 = lumEnd(ax), e0 = open0 ? EPS : 0, e1 = open1 ? EPS : 0, A = a0 - e0, B = a1 + e1;
  const ring = (d, r) => arc.at + Math.sqrt(Math.max(0, r * r - (d - arc.at) ** 2)), from = d => arc ? ring(d, arc.r + (arc.at && d < 0 ? 0.03 : 0)) : A;   // na quina com diagonal, a beira de trás some sob a coroa
  // alicerce em rampa: baixo na IV e V, alto e claro com a Alvenaria reforçada
  const foot = slope ? 5 + slope * 2 : era >= 4 ? 4 : 0, out = slope ? 0.09 : 0.04; let foot0 = Q(from(t), t, 0);
  const wall = [Q(from(t), t, foot), Q(B, t, foot), Q(B, t, h), Q(from(t), t, h)];
  if (foot) {
    const s0 = arc ? Math.min(0.5, ring(t + out, arc.r + (slope ? 0.1 : 0.05))) : A;
    foot0 = Q(s0, t + out, 0);
    shape([Q(s0, t + out, 0), Q(B, t + out, 0), Q(B, t, foot), Q(from(t), t, foot)], tone(slope ? CAPSTONE : c, 0.93 * k), null, 0);
    if (near) for (let i = 0; i < 3; i++) { const a = -0.36 + i / 3 + 0.03; if (a > s0 && a < B) pen([Q(a, t + out, 0.5), Q(a, t, foot)], 'rgba(42,27,19,.3)', 0.7); }
    pen([Q(s0, t + out, 0), Q(B, t + out, 0)], OUT, 1.3); pen([Q(from(t), t, foot), Q(B, t, foot)], 'rgba(42,27,19,.55)', 0.8);
  }
  shape(wall, wash(ax, Q(B, t, h), h, c, k), () => {
    const M = frontOf(ax, arc ? 0 : a0, a1, t); stones(M, arc ? from(t) * PX[ax] : 0, M.len, foot, h, ROW(era));
    under(M, 0, M.len + 1, h - (era >= 5 && teeth ? 6.6 : 0.4), 3, 0.17);
  }, 0);
  if (!foot) pen([Q(arc ? ring(t, arc.r + 0.03) : A, t, 0), Q(B, t, 0)], OUT, 1.3);
  if (arc && arc.at) pen([foot0, Q(from(t), t, foot), Q(from(t), t, h)], OUT, 1.1);   // onde o lance sai da curva da torrinha
  if (era >= 5 && teeth) {   // parapeito saliente sobre uma fileira de arquinhos (mata-cães)
    const M = frontOf(ax, a0, a1, t + 0.01), s0 = arc ? from(t) * PX[ax] : 0, st = M.len / Math.round((a1 - a0) * 6 / SC(ax));
    for (let q = st / 2; q < M.len; q += st) if (q > s0) shape([M(q - st * 0.32, h - 7), M(q - st * 0.32, h - 4), M(q, h - 2.8), M(q + st * 0.32, h - 4), M(q + st * 0.32, h - 7)], 'rgba(28,17,22,.6)', null, 0);
    shape([Q(from(t), t + OUTW, h - 3.4), Q(B, t + OUTW, h - 3.4), Q(B, t + OUTW, h), Q(from(t), t + OUTW, h)], tone(c, 1.08 * k), null, 0);
    pen([Q(from(t), t + OUTW, h - 3.4), Q(B, t + OUTW, h - 3.4)], OUT, 1);
  }
  // topo: passadiço
  const top = []; const tf = era >= 5 && teeth ? t + OUTW : t; for (const d of [tf, t / 2, 0, -t / 2, -t]) top.push(Q(from(d), d, h));
  top.push(Q(B, -t, h), Q(B, tf, h));
  shape(top, tone(c, 0.93), () => pen([Q(A, 0, h), Q(B, 0, h)], tone(c, 1.06), 4.5), 0);
  pen([Q(from(-t), -t, h), Q(B, -t, h)], OUT, 1.2); pen([Q(from(t), tf, h), Q(B, tf, h)], 'rgba(42,27,19,.7)', 0.9);
  if (!open1) {   // ponta à vista
    const o = foot ? out : 0, e = [Q(a1, t, h), Q(a1, t, foot), Q(a1, t + o, 0), Q(a1, -t - o, 0), Q(a1, -t, foot), Q(a1, -t, h)];
    fillFace(e, c, k2); pen([...e, e[0]], OUT, 1.1);
  }
  if (!open0 && !arc) pen([Q(a0, t + (foot ? out : 0), 0), Q(a0, t, foot), Q(a0, t, h), Q(a0, -t, h)], OUT, 1.2);
  if (!teeth) return;
  if (era === 3) { fence(ax, from(-t), B, -t, h); fence(ax, from(t), B, t + 0.015, h, true); return; }
  for (const d0 of [-t, tf - 0.1]) for (const m of TEETH[ax]) if (m - 0.09 >= from(d0 + 0.05) - 0.02 && m + 0.09 <= a1 + 0.01 && !(gap && d0 > 0 && m > 0.2)) merlon(ax, m, d0, h, c, era);
}
// Parapeito de tábuas da Era III, preso na pedra por escoras
function fence(ax, a0, a1, d, h, front) {
  const Q = line(ax), c = '#8f673f', k = lum(ax), y = h + 6.6;
  if (front) for (const m of TEETH[ax]) if (m > a0 && m < a1) beam([Q(m, d - 0.01, h - 4.6), Q(m, d + 0.03, h + 1)], 1.8, tone(c, 0.72));
  shape([Q(a0, d, h - 0.6), Q(a1, d, h - 0.6), Q(a1, d, y), Q(a0, d, y)], tone(c, (front ? 1 : 0.72) * k), () => {
    if (near) for (let i = -9; i <= 9; i++) { const m = i / 18; if (m > a0 && m < a1) pen([Q(m, d, h - 0.6), Q(m, d, y)], 'rgba(36,20,12,.5)', 0.7); }
  }, 0);
  pen([Q(a0, d, h - 0.6), Q(a1, d, h - 0.6)], OUT, 1);
  rail(Q, a0, a1, d, y, 1.8, tone(c, 0.82));
}
// Ameia: um dente da grade de 3 por casa
function merlon(ax, m, d0, h, c, era, w = 0.1, mh = 6) {
  if (ax === 'v') return spineTooth(m, d0, h, c, era, w, mh);
  w *= SC(ax);
  if (era >= 5) return swallow(ax, m, d0, h, c, w, mh + 1.6);
  const Q = line(ax), u = m - w, v = m + w, d1 = d0 + 0.1, y = h + mh, k = lum(ax), k2 = lumEnd(ax);
  shape([Q(v, d1, h), Q(v, d0, h), Q(v, d0, y), Q(v, d1, y)], tone(c, k2 * 0.98), null, 1.5);
  shape([Q(u, d1, h), Q(v, d1, h), Q(v, d1, y - 0.5), Q(m, d1, y + (era === 3 ? 0.8 : 0.3)), Q(u, d1, y - 0.5)], tone(c, k * 1.03), null, 1.5);
  shape([Q(u, d1, y - 0.5), Q(m, d1, y + 0.4), Q(v, d1, y - 0.5), Q(v, d0, y - 0.5), Q(m, d0, y + 0.4), Q(u, d0, y - 0.5)], tone(c, 1.24), null, 1.2);
}
// Ameia da Era V: duas pontas com um corte no meio
function swallow(ax, m, d0, h, c, w, mh) {
  const Q = line(ax), u = m - w, v = m + w, d1 = d0 + 0.1, y = h + mh, k = lum(ax), k2 = lumEnd(ax), top = [[u, y], [m, y - 3.4], [v, y]];
  shape([Q(v, d1, h), Q(v, d0, h), Q(v, d0, y), Q(v, d1, y)], tone(c, k2 * 0.98), null, 1.5);
  shape([...top.map(([a, q]) => Q(a, d1, q)), ...top.map(([a, q]) => Q(a, d0, q)).reverse()], tone(c, 1.24), null, 1.3);
  shape([Q(u, d1, h), Q(v, d1, h), ...top.map(([a, q]) => Q(a, d1, q)).reverse()], tone(c, k * 1.04), null, 1.4);
}
// Torrinha das quinas, cruzamentos e pontas
// Traço em escadinha: quina atrás de quina pediria uma torre por casa; ali vai só um arredondado na altura da muralha
function bend(c, era, h, slope, rising) {
  const r = 0.25, foot = slope ? 5 + slope * 2 : 4;
  lathe(0, 0, [[0, r + (slope ? 0.1 : era >= 4 ? 0.05 : 0.03)], [foot, r + 0.012], [h, r]], c, M => { stones(M, -M.a, M.a, foot, h, ROW(era)); if (slope) trace2(M, foot); under(M, -M.a, M.a, h, 3, 0.17); });
  if (rising) return lid(0, 0, r, h, tone(c, 1.12));
  if (era > 3) return crown(0, 0, r + 0.04, h, era >= 5 ? 7 : 6, c, 7, 0.09);
  lathe(0, 0, [[h - 0.6, r + 0.02], [h + 6.6, r + 0.02]], '#8f673f', M => { for (let i = -4; i <= 4; i++) pen([M(i * M.a / 4.5, h), M(i * M.a / 4.5, h + 6.6)], 'rgba(36,20,12,.5)', 0.7); }, 1.6);
  lid(0, 0, r + 0.02, h + 6.6, '#a87c4e', 1.4); lid(0, 0, r - 0.045, h + 6, '#5a3f28', 0.8);
}
function turret(c, era, h, slope, rising, { r: TR, at }, blind) {
  const top = rising ? h + 3 : h + (era === 3 ? 10 : era === 4 ? 7 : 13), foot = slope ? 5 + slope * 2 : 4, out = slope ? 0.1 : era >= 4 ? 0.05 : 0.03;
  lathe(at, at, [[0, TR + out], [foot, TR + 0.012], [top - 5, TR], [top, TR + (rising ? 0 : 0.035)]], c, M => {
    stones(M, -M.a, M.a, foot, top - (rising ? 0 : 5), ROW(era));
    if (slope) { trace2(M, foot); }
    if (rising) return;
    pen([-3, -2, -1, 0, 1, 2, 3].map(i => M(i * M.a / 3, top - 5)), 'rgba(42,27,19,.5)', 1);
    if (era >= 4) corbels(M, -M.a * 0.9, M.a * 0.9, top - 0.6, 4.6);
    if (blind) return era === 3 ? under(M, -M.a, M.a, top, 4, 0.3) : undefined;   // o lance que vem para cá tampa as seteiras
    const y = era >= 5 ? 17 : 11; for (const s of ['L', 'R']) { const q = M.at(s); if (era === 3) windowAt(M, q, 3, h - 1, h + 5, { frame: '#7a5a38', cross: false }); else beam([M(q, y), M(q, y + 7.5)], 1.2, '#17100f'); }
    if (era === 3) under(M, -M.a, M.a, top, 4, 0.3);
  });
  if (rising) lid(at, at, TR, top, tone(c, 1.12));
  else if (era === 3) return () => { cone(at, at, TR + 0.07, top - 1, 17, TILE); const p = P(at, at, top + 16.5); oval(p[0], p[1], 1.5, 1.5, '#8a6236', 1); };   // o beiral cobre o começo do parapeito: vem depois dos lances
  else if (era >= 5) { crown(at, at, TR + 0.035, top, 4.6, c, 9, 0.09); cone(at, at, TR - 0.05, top + 1, 21, SLATE); const p = P(at, at, top + 22.5); oval(p[0], p[1], 1.8, 1.8, GOLD, 1.1); }
  else crown(at, at, TR + 0.035, top, 5.4, c, 9, 0.09);
}
// Alvenaria reforçada na torrinha: cinta clara no pé
function trace2(M, foot) {
  const n = 12, lo = [], up = []; for (let i = 0; i <= n; i++) { const s = lerp(-M.a, M.a, i / n); lo.push(M(s, 0)); up.unshift(M(s, foot)); }
  shape(lo.concat(up), 'rgba(222,215,199,.75)', null, 0); pen(up, 'rgba(42,27,19,.55)', 0.8);
}
// Rachadura e buraco no alto da parede (dano)
function crack(ax, a, h, t, lvl) {
  const Q = line(ax), n = 5, top = h * 0.92, len = h * (lvl > 1 ? 0.8 : 0.5), pts = [];
  for (let i = 0; i <= n; i++) pts.push(Q(a + (i % 2 ? 0.045 : -0.035) * (0.6 + R() * 0.7) + i * 0.012, t + 0.004, top - len * i / n));
  pen(pts, '#2a1b16', lvl > 1 ? 1.5 : 1.1); pen(pts.map(p => [p[0] + 0.9, p[1] + 0.5]), 'rgba(255,244,220,.35)', 0.6);
  pen([pts[2], Q(a + 0.11, t + 0.004, top - len * 0.62)], '#2a1b16', 1.1);
  if (lvl > 1) { pen([pts[3], Q(a - 0.1, t + 0.004, top - len * 0.82)], '#2a1b16', 1.1); }
}

// ---------- na diagonal, de cima a baixo na tela ----------
// Daqui só se vê o topo do trecho e a ponta mais perto; o resto fica atrás da casa seguinte
const S = LINES.v, WIDE = 32 * Math.SQRT2;                         // px de uma casa de largura
function spineFront(a, w) { const M = (s, h) => S(a, w - s / WIDE, h); M.len = 2 * w * WIDE; M.side = 'L'; M.ax = 'e'; return M; }
// Bloco reto: topo e frente
function spineBox(a0, a1, w, h0, h1, c, paint, lw = 1.4) {
  shape([S(a0, w, h1), S(a0, -w, h1), S(a1, -w, h1), S(a1, w, h1)], tone(c, 1.12), null, lw);
  const M = spineFront(a1, w); shape([M(0, h0), M(M.len, h0), M(M.len, h1), M(0, h1)], flat(c, FACE, M(0, h1)[1], M(0, h0)[1]), paint && (() => paint(M)), lw);
}
function spine(a0, a1, c, { h, era, open0, open1, arc, teeth = true, slope = 0 }) {
  const e0 = open0 ? EPS : 0, e1 = open1 ? EPS : 0, A = a0 - e0, B = a1 + e1, foot = slope ? 5 + slope * 2 : era >= 4 ? 4 : 0, out = slope ? 0.09 : 0.04;
  const from = d => arc ? arc.at + Math.sqrt(Math.max(0, arc.r ** 2 - d * d)) * D2 : A, w = era >= 5 && teeth ? T + OUTW : T;
  for (const s of [1, -1]) if (foot) shape([S(from(T), s * (T + out), 0), S(B, s * (T + out), 0), S(B, s * T, foot), S(from(T), s * T, foot)], tone(slope ? CAPSTONE : c, s > 0 ? 0.95 : 0.78), null, 1);
  const top = []; for (const k of [1, 0.6, 0, -0.6, -1]) top.push(S(from(w * k), w * k, h));
  top.push(S(B, -w, h), S(B, w, h));
  shape(top, tone(c, 0.93), () => pen([S(A, 0, h), S(B, 0, h)], tone(c, 1.06), 7), 0);
  for (const s of [1, -1]) pen([S(from(w), s * w, h), S(B, s * w, h)], OUT, 1.2);
  if (!open1) {
    const M = spineFront(a1, T), F = foot ? T + out : T;
    shape([S(a1, F, 0), S(a1, -F, 0), S(a1, -T, foot), S(a1, -T, h), S(a1, T, h), S(a1, T, foot)], flat(c, FACE, S(a1, 0, h)[1], S(a1, 0, 0)[1]), () => { stones(M, 0, M.len, foot, h, ROW(era)); under(M, 0, M.len, h, 3, 0.17); }, 1.4);
    if (w > T) spineBox(a1 - 0.02, a1, w, h - 3.4, h, c, null, 1);
  }
  if (!open0 && !arc) pen([S(a0, w, h), S(a0, -w, h)], OUT, 1.2);
  if (!teeth) return;
  if (era === 3) {   // parapeito de tábuas visto de topo: duas travessas e a ponta das tábuas
    for (const s of [1, -1]) { shape([S(from(w), s * w, h), S(B, s * w, h), S(B, s * (w - 0.05), h), S(from(w), s * (w - 0.05), h)], 'rgba(24,14,10,.28)', null, 0); rail(S, from(w), B, s * w, h + 6.6, 3, '#9a7046'); if (!open1) beam([S(a1, s * w, h), S(a1, s * w, h + 6.6)], 2.6, '#8f673f'); }
    return;
  }
  for (const m of TEETH.v) if (m - 0.07 >= from(w - 0.05) - 0.02 && m + 0.07 <= a1 + 0.01) for (const d of [w - 0.1, -w]) spineTooth(m, d, h, c, era);
}
// Ameia vista pela ponta
function spineTooth(m, d0, h, c, era, w = 0.1, mh = 6) {
  const a0 = m - w * D2, a1 = m + w * D2, y = h + mh + (era >= 5 ? 1.6 : 0), q = [d0 + 0.1, d0];
  shape([S(a0, q[0], y), S(a0, q[1], y), S(a1, q[1], y), S(a1, q[0], y)], tone(c, 1.24), null, 1.2);
  if (era >= 5) pen([S(m, q[0], y), S(m, q[1], y)], 'rgba(42,27,19,.7)', 1.4);   // o corte do meio
  shape([S(a1, q[0], h), S(a1, q[1], h), S(a1, q[1], y), S(a1, q[0], y)], tone(c, FACE), null, 1.4);
}
function spineFooting(ax, a0, a1, era, end) {
  const t = 0.13, c = stoneFor(era), h = 5;
  shape([S(a0, t, h), S(a0, -t, h), S(a1, -t, h), S(a1, t, h)], tone(c, 1.1), null, 0);
  for (const s of [1, -1]) pen([S(a0, s * t, h), S(a1, s * t, h)], OUT, 1.1);
  const M = spineFront(a1, t); if (end) shape([M(0, 0), M(M.len, 0), M(M.len, h), M(0, h)], tone(c, FACE), () => stones(M, 0, M.len, 0, h, { row: 5, block: 7, all: 0.8 }), 1.3);
  else shape([M(0, 0), M(M.len, 0), M(M.len, h), M(0, h)], tone(c, FACE), null, 0);
}
// Portão visto pela ponta: um pilar atrás do outro e a passagem de lado; o de madeira, aberto, mostra as folhas de frente
function spineGate({ stone, era, open, lo, hi, wide, mid, slope, team, dark, clock, b }) {
  const rising = !!b.wallH, c = stone ? stoneFor(era) : WOODS[era], roofed = !stone && era >= 3, base = stone ? (slope ? 5 + slope * 2 : era >= 4 ? 4 : 0) : era >= 3 ? 5 : 0;
  const H = stone ? b.wallH || (wide ? 34 : 31) + (era >= 5 ? 3 : 0) : roofed ? (wide ? 25 : 23.5) : wide ? 22 : 20, A = lo ? -0.4 : -0.5 - EPS, B = hi ? 0.4 : 0.5 + EPS, w = stone ? 0.2 : 0.1;
  const leaves = a => {   // folha aberta: sai para a direita, de frente para quem olha
    const l = wide ? 0.44 : 0.34, y = H - 3, M = (s, q) => S(a, -s / WIDE, q); M.len = l * WIDE; M.ax = 'e';
    planks(M, y, tone(c, 0.96), null, era); pen([M(0, 0), M(M.len, 0), M(M.len, y), M(0, y)], OUT, 1.2);
  };
  const pillar = (a0, a1) => {
    if (!stone && !roofed) return corner(S, (a0 + a1) / 2, era, base, H + 9, wide ? 4.6 : 4.1, era === 1 ? [10.5, H - 0.5] : [], spot('v', (a0 + a1) / 2));
    const pw = stone ? 0.27 : 0.11, ph = stone ? rising ? H : H + 6 : H;
    if (base) spineBox(a0 - 0.02, a1 + 0.02, pw + (slope ? 0.08 : 0.04), 0, base, stone ? slope ? CAPSTONE : c : stoneFor(era), null, 1.2);
    spineBox(a0, a1, pw, base, ph, tone(c, stone ? 1 : 1.06), stone ? M => stones(M, 0, M.len, base, ph, { ...ROW(era), block: 7 }) : M => { for (const q of [0.4, 0.72]) pen([M(0, H * q), M(M.len, H * q)], era >= 4 ? '#5b606c' : '#3c3a42', 1.7); });
    if (!stone || rising) return;
    spineBox(a0 - 0.03, a1 + 0.03, pw + 0.035, ph, ph + 2.6, era >= 5 ? '#d9b45a' : c, null, 1.3);
    if (era === 4) { for (const a of [a0 + 0.02, a1 - 0.02]) for (const d of [pw - 0.065, -0.05, -pw - 0.035]) spineTooth(a, d, ph + 2.6, c, era, 0.06, 5.2); return; }
    const rf = era === 3 ? TILE : SLATE, m = (a0 + a1) / 2, o = pw + 0.035, r1 = S(m, pw * 0.45, ph + 12), r2 = S(m, -pw * 0.45, ph + 12);
    shape([S(a1 + 0.03, o, ph + 2.6), S(a1 + 0.03, -o, ph + 2.6), r2, r1], tone(rf, 0.98), null, 1.5); pen([r1, r2], tone(rf, 1.3), 1.8);
  };
  const far = [-0.5, stone ? -0.34 : -0.4], close = [stone ? 0.34 : 0.4, 0.5];
  if (!stone && !roofed) { far[0] = -0.42; far[1] = -0.3; close[0] = 0.3; close[1] = 0.42; }
  if (roofed && lo) spineFooting('v', -0.5, -0.4, era);
  if (open && lo && !stone) leaves(far[1] + 0.02);
  if (lo) pillar(...far);
  if (open && hi && !stone) leaves(close[0]);
  if (stone) {   // passadiço por cima da passagem
    spineBox(A, B, w, H - 6, H, tone(c, 0.84), null, 0);
    for (const s of [1, -1]) pen([S(A, s * w, H), S(B, s * w, H)], OUT, 1.2);
    if (!rising) {
      if (era === 3) for (const s of [1, -1]) rail(S, A, B, s * w, H + 6.6, 3, '#9a7046');
      else for (const m of wide ? TEETH.v : [-0.13, 0.13]) if (m > A && m < B) for (const d of [w - 0.1, -w]) spineTooth(m, d, H, c, era, 0.09, 5);
    }
  } else rail(S, A, B, 0, H, 4.4, tone(c, 0.85));
  if (hi) pillar(...close);
  if (roofed) {
    const rc = era === 3 ? TILE : SLATE, a0 = lo ? -0.5 : -0.5 - EPS, a1 = hi ? 0.5 : 0.5 + EPS, d = 0.24, y0 = H + 2.4, y1 = H + 12, trim = era >= 5 ? '#b98f45' : BEAM;
    if (hi) shape([S(a1 - 0.03, d - 0.04, y0), S(a1 - 0.03, -d + 0.04, y0), S(a1 - 0.03, 0, y1 - 1)], tone(c, 0.86), null, 1.2);
    for (const s of [1, -1]) {
      shape([S(a0, s * d, y0), S(a1, s * d, y0), S(a1, 0, y1), S(a0, 0, y1)], tone(rc, s > 0 ? 1.04 : 0.78), () => { if (near) for (let i = 1; i < 6; i++) { const a = -0.5 + i / 6; pen([S(a, s * d, y0), S(a, 0, y1)], 'rgba(32,20,24,.45)', 0.8); } }, 0);
      pen([S(a0, s * d, y0), S(a1, s * d, y0)], OUT, 1.3);
      if (hi) beam([S(a1, s * d, y0), S(a1, 0, y1)], 1.7, trim);
      if (lo) pen([S(a0, s * d, y0), S(a0, 0, y1)], OUT, 1.2);
    }
    rail(S, a0, a1, 0, y1 + 0.2, 2.3, tone(rc, 1.2));
  }
  if (era === 3 && !b.icon) { if (lo && !rising) gateStandard('v', -0.42, team, dark); }
  else if (!stone && !roofed) { if (lo && !rising) pennant(S((far[0] + far[1]) / 2, 0, H + 8), 13, 13, team, dark, false, clock); }
  else if (mid && !rising) pennant(S(0, 0, roofed ? H + 12 : H + 1), 15, 14, team, dark, era >= 5, clock);
}

// ---------- madeira ----------
function pole(Q, a, d, h0, h1, r, c, iron, cut) {
  const [x, y] = Q(a, d, h0), h = h1 - h0, l = (R() - 0.5) * 1.1, tip = iron ? IRON : '#dcb780';
  if (cut) {   // estaca quebrada
    shape([[x - r, y], [x - r, y - h * 0.5], [x - r * 0.3, y - h * 0.62], [x + r * 0.2, y - h * 0.46], [x + r, y - h * 0.56], [x + r, y], [x, y + r * 0.5]], c, () => pen([[x + r * 0.8, y], [x + r * 0.8, y - h]], tone(c, 0.66), r * 0.8), 1.6);
    pen([[x - r * 0.7, y - h * 0.5], [x + r * 0.6, y - h * 0.5]], '#dcb780', 1.2); return;
  }
  shape([[x - r, y], [x - r + l * 0.5, y - h + r * 1.7], [x + l, y - h - 1], [x + r + l * 0.5, y - h + r * 1.7], [x + r, y], [x, y + r * 0.5]], c, () => {
    pen([[x - r * 0.45, y], [x - r * 0.45 + l * 0.5, y - h]], tone(c, 1.2), r * 0.6); pen([[x + r * 0.8, y], [x + r * 0.8 + l * 0.5, y - h]], tone(c, 0.66), r * 0.8);
    shape([[x - r - 1 + l * 0.5, y - h + r * 1.7], [x + l, y - h - 1.5], [x + r + 1 + l * 0.5, y - h + r * 1.7], [x + l * 0.5, y - h + r * 1.7 + 1.4]], tip, null, 0);
  }, 1.6);
}
// Travessa ao longo da linha; as pontas morrem na divisa e a vizinha continua dali
function rail(Q, a0, a1, d, h, w, c) {
  ctx.save(); const cap = (col, ww, o = 0) => { ctx.beginPath(); const p = Q(a0, d, h), q = Q(a1, d, h); ctx.moveTo(p[0], p[1] + o); ctx.lineTo(q[0], q[1] + o); ctx.lineCap = 'butt'; ctx.strokeStyle = col; ctx.lineWidth = ww; ctx.stroke(); };
  cap(OUT, w + 1.3); cap(c, w); cap(tone(c, 1.25), w * 0.3, -w * 0.25); ctx.restore();
}
// Cinta em volta de um mourão, justa na largura dele: corda (voltas) ou ferro
function bandAt(Q, a, d, h, r, iron) {
  const [x, y] = Q(a, d, h), t = iron ? 1.3 : 2.1, arc = o => Array.from({ length: 9 }, (_, i) => { const k = Math.PI * i / 8; return [x - r * Math.cos(k), y + o + r * 0.5 * Math.sin(k)]; });
  shape(arc(-t).concat(arc(t).reverse()), iron ? '#5b606c' : '#d2b67c', () => { if (iron) pen(arc(-t + 0.8), 'rgba(220,226,240,.5)', 0.6); else for (const o of [-0.7, 0.7]) pen(arc(o), 'rgba(70,44,22,.65)', 0.6); }, 1.1);
}
// Sombra de contato: assenta a madeira no chão
function contact(Q, a0, a1) { shape([Q(a0, 0.13), Q(a1, 0.13), Q(a1, -0.04), Q(a0, -0.04)], 'rgba(34,26,14,.26)', null, 0); }
// Soco de pedra baixo, da Era III em diante
function footing(ax, a0, a1, era, end) {
  const t = 0.13;
  const Q = line(ax), c = stoneFor(era), h = 5, k = lum(ax);
  shape([Q(a0, t, h), Q(a1, t, h), Q(a1, -t, h), Q(a0, -t, h)], tone(c, 1.1), null, 0); pen([Q(a0, -t, h), Q(a1, -t, h)], OUT, 1.1);
  shape([Q(a0, t, 0), Q(a1, t, 0), Q(a1, t, h), Q(a0, t, h)], wash(ax, Q(a1, t, h), h, c, k), () => { const M = frontOf(ax, a0, a1, t); stones(M, 0, M.len, 0, h, { row: 5, block: 7, all: 0.8 }); }, 0);
  pen([Q(a0, t, 0), Q(a1, t, 0)], OUT, 1.3); pen([Q(a0, t, h), Q(a1, t, h)], 'rgba(42,27,19,.6)', 0.8);
  if (end) { shape([Q(a1, t, 0), Q(a1, -t, 0), Q(a1, -t, h), Q(a1, t, h)], tone(c, lumEnd(ax)), null, 1.2); pen([Q(a0, t, 0), Q(a0, t, h), Q(a0, -t, h)], OUT, 1.1); }
}
function palisade(era, L, real, straight, variant, lvl, stair, grow = 1) {   // grow < 1 = em obra: as estacas ainda baixas vão subindo, a travessa vem no fim
  const c = WOODS[era], iron = era >= 4, base = era >= 3 ? 5 : 0, [xm, xp, ym, yp, em, ep, vm, vp] = L, r = era === 1 ? 2.75 : 2.5, PR = 4.4;
  const rails = era === 1 ? [11.4, 9.6] : [base + 4.5, base + 11], D = 0.09, edge = D + (PR + 0.6) / 32;   // edge: onde a travessa encosta na beira do mourão
  const arm = (ax, a0, a1, { lone, tall } = {}) => {
    const Q = line(ax), as = [], n = ax === 'e' || ax === 'v' ? 12 : 8, L0 = n - 1;
    if (base) (ax === 'v' ? spineFooting : footing)(ax, a0 - (a0 === -0.5 && !lone ? EPS : 0), a1 + (a1 === 0.5 && !lone ? EPS : 0), era, lone); else contact(Q, a0, a1);
    for (let i = 0; i < n; i++) { const a = -0.5 + (i + 0.5) / n; if (a > a0 && a < a1) as.push(a); }
    // estaca mais grossa e alta a cada quatro casas: nasce na própria fila, atrás das travessas
    as.forEach((a, i) => { const big = tall && i === n / 2, low = grow < 1 && (i + 0.5) / as.length > grow * 1.25 ? 0.42 : 1; pole(Q, a, era === 1 && !big ? (R() - 0.5) * 0.05 : 0, base ? base - 1.5 : 0, ((big ? 22.5 : 17) + base * 0.6 + R() * (era === 1 ? 4.5 : 1.6) * (big ? 0.2 : 1)) * low, big ? 3.3 : r, tone(c, 0.93 + R() * 0.16), iron, lvl && (i === 2 || lvl > 1 && i === 5)); });
    const s = lone ? as[0] - r / 32 + D : a0 === -0.5 ? a0 - 0.02 : ax === 'e' || ax === 'v' ? a0 : edge, e = lone ? as[L0] + r / 32 + D : a1 === 0.5 ? a1 + 0.02 : a1;
    if (grow < 0.85) return;
    for (const h of rails) rail(Q, s, e, D, h, era === 1 ? 1.4 : 2.3, era === 1 ? '#cdb27a' : tone(c, 0.74));
    if (era > 1 && near) for (const a of as) if (a - D > (a0 === -0.5 ? -1 : 0.16) && Math.round(a * 16) % 4 === 1) for (const h of rails) { const p = Q(a, D, h); oval(p[0], p[1], 0.9, 0.9, iron ? '#c9ccd4' : '#3d2a1b'); }
  };
  const post = () => corner(line('x'), 0, era, base, (stair ? 20 : 24) + base * 0.5, PR - (stair ? 0.8 : 0), era === 1 ? [10.5] : iron && !stair ? rails : [], [0, 0]);
  if (straight) return arm(straight, -0.5, 0.5, { lone: !real.some(Boolean), tall: variant === 0 });
  if (vm) arm('v', -0.5, 0); if (xm) arm('x', -0.5, 0); if (ym) arm('y', -0.5, 0); if (em) arm('e', -0.5, 0); if (ep) arm('e', 0, 0.5);
  post();
  if (xp) arm('x', base ? 0.12 : 0.1, 0.5); if (yp) arm('y', base ? 0.12 : 0.1, 0.5); if (vp) arm('v', 0.09, 0.5);
}
// Mourão de quina, ponta ou portão: no chão (I e II) ou num pé de pedra da altura do soco (III+)
function corner(Q, a, era, base, h, r, bands, at, flatTop) {
  const c = WOODS[era], iron = era >= 4;
  if (base) { const s = stoneFor(era), k = (r + 3) / 45; lathe(...at, [[0, k + 0.012], [base + 0.6, k]], s, M => stones(M, -M.a, M.a, 0, base, { row: 5, block: 6 }), 1.5); lid(...at, k, base + 0.6, tone(s, 1.12), 1); }
  else { const p = Q(a, 0, 0); oval(p[0], p[1] + 0.6, r + 2.6, r * 0.5 + 1.2, 'rgba(34,26,14,.3)'); }
  if (flatTop) lathe(...at, [[base, r / 45], [h, r / 45]], tone(c, 1.05), null, 1.6);
  else pole(Q, a, 0, base, h, r, tone(c, 1.05), iron);
  for (const y of bands) bandAt(Q, a, 0, y, r, iron);
}

// ---------- paliçada e muralha ----------
// L = ligações usadas no desenho; real = há mesmo vizinha daquele lado (senão a ponta fecha)
export function drawWallArt(b, era, L, real, { stone, slope = 0, lvl = 0, variant = 0, stair = false, grow = 1 }) {
  scene(b, () => {
    const [xm, xp, ym, yp, em, ep, vm, vp] = L, n = L.filter(Boolean).length, straight = n === 2 && ['x', 'y', 'e', 'v'].find((_, i) => L[2 * i] && L[2 * i + 1]);
    if (!stone) return palisade(era, L, real, straight, variant, lvl, stair, grow);
    const c = stoneFor(era), rising = !!b.wallH, h = b.wallH || HT[Math.max(3, era)], o = { h, era, slope, teeth: !rising, gap: lvl > 1 && variant % 2 === 0 };   // muito ferida: falta uma ameia
    if (straight) {
      const ax = straight, i = 2 * 'xyev'.indexOf(ax), r0 = real[i], r1 = real[i + 1];
      if (ax === 'v') return spine(-0.5, 0.5, c, { ...o, open0: r0, open1: r1 });
      lance(ax, -0.5, 0.5, c, { ...o, open0: r0, open1: r1 });
      if (!rising) {   // ritmo ao longo da linha: III escora de madeira, IV seteira, V pilastra e estandarte
        const M = frontOf(ax, -0.5, 0.5, T), m = M.len / 2, Q = line(ax);
        if (era === 4 && variant % 2 === 0) { beam([M(m, 9), M(m, 16.5)], 1.2, '#17100f'); if (near) pen([M(m - 1.7, 13), M(m + 1.7, 13)], '#17100f', 1.2); }
        if (era >= 5 && variant % 2) { const w = 0.085 * SC(ax), d = T + 0.06, y = h - 7.4, k = lum(ax); shape([Q(w, d, 0), Q(w, T, 0), Q(w, T, y + 1), Q(w, d, y - 1)], tone(c, lumEnd(ax)), null, 1.2); shape([Q(-w, d, 0), Q(w, d, 0), Q(w, d, y - 1), Q(w, T, y + 1), Q(-w, T, y + 1), Q(-w, d, y - 1)], tone(c, 1.05 * k), null, 1.2); }
        if (era >= 5 && variant === 0) cloth(M, m, h - 8, 8, 13, TEAM_COLORS[b.team], TEAM_COLORS_DARK[b.team], true);
        if (era >= 5 && variant === 2) { beam([M(m, 9), M(m, 17)], 1.2, '#17100f'); if (near) pen([M(m - 1.7, 13), M(m + 1.7, 13)], '#17100f', 1.2); }
      }
      if (lvl) crack(ax, [0.3, -0.24, 0.2, -0.32][variant], h, T, lvl);
      return;
    }
    const arc = (em || ep || vm || vp) && (xp || yp) ? BEND : { r: TR, at: 0 };
    if (vm) spine(-0.5, 0, c, { ...o, open0: true, open1: true });
    if (xm) lance('x', -0.5, 0, c, { ...o, open0: true, open1: true }); if (ym) lance('y', -0.5, 0, c, { ...o, open0: true, open1: true });
    if (em) lance('e', -0.5, 0, c, { ...o, open0: true, open1: true }); if (ep) lance('e', 0, 0.5, c, { ...o, open0: true, open1: true });
    const roof = stair ? bend(c, era, h, slope, rising) : turret(c, era, h, slope, rising, arc, vp);
    if (xp) lance('x', 0, 0.5, c, { ...o, arc, open1: true }); if (yp) lance('y', 0, 0.5, c, { ...o, arc, open1: true });
    if (vp) spine(0, 0.5, c, { ...o, arc, open1: true });
    if (roof) roof();
    if (lvl) { if (xp) crack('x', 0.38, h, T, lvl); if (yp) crack('y', 0.38, h, T, lvl); if (!xp && !yp) { const q = [P(0.2, 0.23, 24), P(0.24, 0.2, 18), P(0.19, 0.24, 13), P(0.24, 0.2, 7)]; pen(q, '#2a1b16', lvl > 1 ? 1.9 : 1.3); } }
  });
}

// ---------- portões ----------
// lo/hi = tem pilar no começo/fim (portão largo: só nas casas das pontas); mid = casa do meio
export function drawGateArt(b, era, { stone, ax, open, lo, hi, wide, mid, slope = 0, lvl = 0 }) {
  const team = TEAM_COLORS[b.team], dark = TEAM_COLORS_DARK[b.team];
  scene(b, () => (ax === 'v' ? spineGate : stone ? stoneGate : woodGate)({ stone, b, era, Q: line(ax), ax, open, lo, hi, wide, mid, slope, lvl, team, dark, clock: b.id || 0 }));
}
// Portão de madeira em obra: mourões, depois a verga escorada; as folhas esperam deitadas
export function drawGateSiteArt(b, era, { ax, lo, hi, wide, grow }) {
  scene(b, () => {
    const Q = line(ax), c = WOODS[era], base = era >= 3 ? 5 : 0, H = (wide ? 25 : 23) * Math.min(1, 0.4 + grow), pa = 0.38, A = lo ? -pa : -0.5 - EPS, B = hi ? pa : 0.5 + EPS;
    contact(Q, lo ? -0.5 : A, hi ? 0.5 : B);
    const post = a => { if (grow < 0.75) beam([Q(a, 0.3, 0), Q(a, 0, H * 0.6)], 1.4, '#b98a55'); corner(Q, a, era, base, H, 4.2, era === 1 ? [10.5] : [], spot(ax, a), true); };
    if (lo) post(A);
    if (grow > 0.3) for (let i = 0; i < 3; i++) { const d = -0.12 + i * 0.12; beam([Q(A + 0.12, d, 2), Q(B - 0.12, d, 2)], 3, tone(c, 1.12 + i * 0.04)); }
    if (grow > 0.55) rail(Q, A, B, 0, H - 1, 3.8, tone(c, 0.86));
    if (hi) post(B);
  });
}
// Altura do vão em `a`: arco junto de cada pilar, reto no meio do portão largo
function vault(a, u0, u1, lo, hi, top, rise, reach) {
  const d = Math.min(lo ? a - u0 : 9, hi ? u1 - a : 9), t = Math.max(0, 1 - Math.max(0, d) / reach);
  return top - rise * (1 - Math.sqrt(1 - t * t));
}
function planks(M, h, c, split, era, bands = [0.24, 0.68]) {
  shape([M(0, 0), M(M.len, 0), M(M.len, h), M(0, h)], wash(M.ax, M(M.len, h), h, c, lum(M.ax)), () => {
    for (let s = 0; s < M.len; s += 3.4) pen([M(s, 0), M(s, h)], 'rgba(36,20,12,.5)', 0.7);
    for (const q of bands) { pen([M(0, h * q), M(M.len, h * q)], era >= 3 ? '#3c3a42' : tone(c, 0.66), era >= 3 ? 1.6 : 2.4); }
    if (split != null) { pen([M(split, 0), M(split, h)], '#24140c', 1.2); for (const o of [-2.4, 2.4]) oval(...M(split + o, h * 0.54), 1.1, 1.1, era >= 5 ? GOLD : '#c9ccd4', 0.8); }
  }, 0);
  pen([M(0, 0), M(M.len, 0)], OUT, 1.2);
}
function stoneGate({ b, era, Q, ax, open, lo, hi, wide, mid, slope, lvl, team, dark, clock }) {
  const c = stoneFor(era), rising = !!b.wallH, h = b.wallH || (wide ? 34 : 31) + (era >= 5 ? 3 : 0), PT = 0.27, t = 0.2, w = (wide ? 0.27 : 0.21) * SC(ax), k = lum(ax), k2 = lumEnd(ax);
  const u0 = lo ? -0.5 + w : -0.5, u1 = hi ? 0.5 - w : 0.5, top = wide ? 22 : 18.5, foot = slope ? 5 + slope * 2 : era >= 4 ? 4 : 0, e0 = lo ? 0 : EPS, e1 = hi ? 0 : EPS;
  const pier = (a0, a1, last) => {
    const ph = rising ? h : h + 6, M = frontOf(ax, a0, a1, PT);
    fillFace([Q(a1, PT, 0), Q(a1, -PT, 0), Q(a1, -PT, ph), Q(a1, PT, ph)], c, k2, () => { const N = (s, y) => Q(a1, PT - s / EDGE_PX, y); stones(N, 0, 2 * PT * EDGE_PX, 0, ph, ROW(era)); });
    pen([Q(a1, PT, 0), Q(a1, -PT, 0), Q(a1, -PT, ph)], OUT, 1.2);
    shape([Q(a0, PT, 0), Q(a1, PT, 0), Q(a1, PT, ph), Q(a0, PT, ph)], flat(c, k, Q(a0, PT, ph)[1], Q(a0, PT, 0)[1]), () => stones(M, 0, M.len, foot, ph, { ...ROW(era), block: 7 }), 1.6);
    if (foot) { const fc = slope ? CAPSTONE : c, o = slope ? 0.08 : 0.04; shape([Q(a1 + o, PT + o, 0), Q(a1 + o, -PT, 0), Q(a1, -PT, foot), Q(a1, PT, foot)], tone(fc, k2), null, 1.3); shape([Q(ax === 'e' ? a0 - o : a0, PT + o, 0), Q(a1 + o, PT + o, 0), Q(a1, PT, foot), Q(a0, PT, foot)], tone(fc, k), null, 1.3); }
    if (rising) return shape([Q(a0, PT, ph), Q(a1, PT, ph), Q(a1, -PT, ph), Q(a0, -PT, ph)], tone(c, 1.12), null, 1.4);
    // capitel e coruchéu baixo de quatro águas (ardósia ou telha): marca o portão de longe
    const o = 0.035, cap = [Q(a0 - o, PT + o, ph), Q(a1 + o, PT + o, ph), Q(a1 + o, -PT - o, ph), Q(a0 - o, -PT - o, ph)], up = p => [p[0], p[1] - 2.6];
    shape(ax === 'e' ? [cap[0], cap[1], up(cap[1]), up(cap[0])] : [cap[0], cap[1], cap[2], up(cap[2]), up(cap[1]), up(cap[0])], era >= 5 ? '#d9b45a' : tone(c, 1.12 * k), null, 1.5);
    if (era === 4) { shape(cap.map(up), tone(c, 0.9), null, 1.2); for (const d0 of [-PT - o, -0.05, PT + o - 0.1]) for (const m of d0 === -0.05 ? [a1 - 0.03] : [a0 + 0.03, a1 - 0.03]) merlon(ax, m, d0, ph + 2.6, c, era, 0.06, 5.2); return; }   // pilar com ameias
    const m = (a0 + a1) / 2, rf = era === 3 ? TILE : SLATE, r1 = Q(m, PT * 0.45, ph + 12), r2 = Q(m, -PT * 0.45, ph + 12);
    if (ax === 'e') { const g = (a1 - a0) * 0.22, p1 = Q(m - g, 0, ph + 12), p2 = Q(m + g, 0, ph + 12); shape([up(cap[0]), up(cap[1]), p2, p1], tone(rf, 0.98), null, 1.5); return pen([p1, p2], tone(rf, 1.3), 1.8); }
    shape([up(cap[1]), up(cap[2]), r2, r1], tone(rf, k2), null, 1.5); shape([up(cap[0]), up(cap[1]), r1], tone(rf, 1.06 * k), null, 1.5);
    pen([r1, r2], tone(rf, 1.3), 1.8);
  };
  // chão do vão
  shape([Q(u0 - e0, t, 0), Q(u1 + e1, t, 0), Q(u1 + e1, -t, 0), Q(u0 - e0, -t, 0)], era >= 5 ? '#b3a27c' : '#8d8475', null, 0);
  if (lo) pier(-0.5, u0);
  if (lo && !rising) shape([Q(u0, t, 0), Q(u0, -0.08, 0), Q(u0, -0.08, top), Q(u0, t, top)], 'rgba(24,14,18,.45)', null, 0);
  const A = u0 - e0, B = u1 + e1, V = a => vault(a, u0, u1, lo, hi, top, wide ? 9 : 8.5, wide ? 0.42 : (u1 - u0) / 2), n = 14, arcs = [];
  for (let i = 0; i <= n; i++) { const a = lerp(A, B, i / n); arcs.push(Q(a, t, Math.min(h, V(a)))); }
  if (!open) { const M = frontOf(ax, A, B, 0.1); planks(M, Math.min(h, top), '#7d4a2a', mid ? (0 - A) * PX[ax] : null, era); }
  else {   // grade erguida
    const lowest = top - 8.5; for (let s = Math.ceil(A * 8) / 8; s <= B + 0.001; s += 0.125) if (s > u0 && s < u1) beam([Q(s, 0.1, lowest), Q(s, 0.1, top)], 1, '#77747c');
    rail(Q, A, B, 0.1, top - 4.5, 1.1, '#77747c');
  }
  if (h > top) {   // parede sobre o arco
    shape([...arcs, Q(B, t, h), Q(A, t, h)], wash(ax, Q(B, t, h), h, c, k), () => {
      const M = frontOf(ax, u0, u1, t); stones(M, 0, M.len, top - 9, h, { ...ROW(era), block: 8 });
      pen(arcs, tone(c, 1.2), 5); pen(arcs.map(p => [p[0], p[1] - 2.8]), 'rgba(42,27,19,.4)', 0.7);
      if (near) for (let i = 1; i < n; i += 2) pen([arcs[i], [arcs[i][0], arcs[i][1] - 2.6]], 'rgba(42,27,19,.4)', 0.7);
    }, 0);
    pen(arcs, OUT, 1.3);
    if (era >= 5 && !rising) rail(Q, A, B, t + 0.01, h - 1.4, 2, tone(c, 1.14));
    shape([Q(A, t, h), Q(B, t, h), Q(B, -t, h), Q(A, -t, h)], tone(c, 0.93), null, 0);
    pen([Q(A, -t, h), Q(B, -t, h)], OUT, 1.2); pen([Q(A, t, h), Q(B, t, h)], 'rgba(42,27,19,.7)', 0.9);
    if (!rising) {
      const grid = wide ? [-1 / 3, 0, 1 / 3] : [-0.17, 0.17];
      if (era === 3) { fence(ax, A, B, -t, h); fence(ax, A, B, t + 0.015, h, true); }
      else for (const d0 of [-t, t - 0.1]) for (const m of grid) if (m - 0.09 >= u0 - 0.03 && m + 0.09 <= u1 + 0.03) merlon(ax, m, d0, h, c, era, 0.09, 5);
      if (mid && era >= 4) { const M = frontOf(ax, -0.5, 0.5, t + 0.012); cloth(M, M.len / 2, h - 0.8, wide ? 8 : 6.6, wide ? 9.6 : 8.6, team, dark, era >= 5); }
    }
  }
  if (hi) pier(u1, 0.5);
  if (era === 3 && !b.icon) { if (lo && !rising) gateStandard(ax, -0.42, team, dark); }
  else if (mid && era < 4 && !rising) pennant(Q(0, 0, h), 15, 14, team, dark, false, clock);
  if (lvl && (hi || lo)) crack(ax, hi ? u1 + w * 0.45 : u0 - w * 0.5, h, PT, lvl);
}
// Portão com telhado (Era III+): batentes quadrados, verga e mãos-francesas num quadro só, no mesmo
// plano; a folha encaixa dentro dele e as ferragens seguem da folha para o batente
function frame({ era, Q, ax, open, lo, hi, wide, mid, c, H1, u0, u1, swing }) {
  const w = (wide ? 0.095 : 0.08) * SC(ax), F = 0.09, IN = 0.045, k = lum(ax), k2 = lumEnd(ax), wood = tone(c, 1.06), base = 5, st = stoneFor(era);
  const A = lo ? u0 + w : -0.5 - EPS, B = hi ? u1 - w : 0.5 + EPS, top = H1 - 3.4, straps = [top * 0.4, top * 0.72], strap = era >= 4 ? '#5b606c' : '#3c3a42';
  const slab = (a0, a1, d, h0, h1, col, lw = 1.3, back = -d) => {   // bloco reto: lado, topo e frente
    shape([Q(a1, d, h0), Q(a1, back, h0), Q(a1, back, h1), Q(a1, d, h1)], tone(col, k2), null, lw);
    shape([Q(a0, d, h1), Q(a1, d, h1), Q(a1, back, h1), Q(a0, back, h1)], tone(col, 1.12), null, lw);
    shape([Q(a0, d, h0), Q(a1, d, h0), Q(a1, d, h1), Q(a0, d, h1)], tone(col, k), null, lw);
  };
  const jamb = (a, first) => {
    if (first) footing(ax, -0.5, a, era); else footing(ax, a, 0.5 + EPS, era);   // o soco da paliçada chega até o batente
    slab(a - w - 0.025, a + w + 0.025, F + 0.04, 0, base, st, 1.3, ax === 'e' ? F : undefined);
    slab(a - w, a + w, F, base, H1, wood);
    if (near) { const M = frontOf(ax, a - w, a + w, F); pen([M(M.len * 0.38, base + 1), M(M.len * 0.38, H1 - 1)], tone(c, 0.8), 0.6); }
    for (const h of straps) if (h > base) { const e = a + w; pen([Q(a - w + 0.01, F, h), Q(e, F, h), Q(e, 0, h)], strap, 1.7); }
  };
  if (open) { if (lo) swing(A + 0.03); if (hi) swing(B + 0.02); }
  shape([Q(A, F, 0), Q(B, F, 0), Q(B, -F, 0), Q(A, -F, 0)], tone(st, 0.9), null, 0); pen([Q(A, F, 0), Q(B, F, 0)], OUT, 1);   // soleira
  if (lo) jamb(u0, true);
  if (!open) {
    planks(frontOf(ax, A, B, IN), top, tone(c, 0.92), mid ? (0 - A) * PX[ax] : null, era, [0.4, 0.72]);
    shape([Q(A, IN, top), Q(B, IN, top), Q(B, IN, top - 3), Q(A, IN, top - 3)], 'rgba(24,14,10,.3)', null, 0);   // sombra da verga na folha
    if (lo) shape([Q(A, IN, 0), Q(A + 0.045, IN, 0), Q(A + 0.045, IN, top), Q(A, IN, top)], 'rgba(24,14,10,.25)', null, 0);
  }
  if (hi) jamb(u1, false);
  // verga de batente a batente e uma mão-francesa em cada canto
  const a0 = lo ? u0 - w : A, a1 = hi ? u1 + w : B;
  shape([Q(a0, F, top), Q(a1, F, top), Q(a1, F, H1), Q(a0, F, H1)], tone(c, 0.98 * k), null, 0);
  pen([Q(a0, F, top), Q(a1, F, top)], OUT, 1.1); if (lo) pen([Q(a0, F, top), Q(a0, F, H1)], OUT, 1.1); if (hi) pen([Q(a1, F, top), Q(a1, F, H1)], OUT, 1.1);
  const r = wide ? 0.2 : 0.11, y = wide ? 7 : 4.6;
  if (lo) beam([Q(A, F, top - y), Q(A + r, F, top + 0.6)], 2, wood);
  if (hi) beam([Q(B, F, top - y), Q(B - r, F, top + 0.6)], 2, wood);
}
function woodGate({ b, era, Q, ax, open, lo, hi, wide, mid, lvl, team, dark, clock }) {
  const c = WOODS[era], iron = era >= 4, base = era >= 3 ? 5 : 0, roofed = era >= 3, H1 = roofed ? (wide ? 25 : 23.5) : wide ? 22 : 20, r = wide ? 4.6 : 4.1, pa = 0.5 - (roofed ? (wide ? 0.095 : 0.08) * SC(ax) - 0.01 : (r - 1.4) / (ax === 'e' ? 64 : 32));   // a beira do pilar encosta na última estaca da cerca vizinha
  const u0 = lo ? -pa : -0.5, u1 = hi ? pa : 0.5, A = lo ? u0 : -0.5 - EPS, B = hi ? u1 : 0.5 + EPS, leaf = H1 - (roofed ? 3 : 2);
  const post = a => corner(Q, a, era, base, roofed ? H1 + 1 : H1 + 9, r, era === 1 ? [10.5, H1 - 0.5] : iron ? [base + 4.5, base + 11] : [], spot(ax, a), roofed);
  const swing = a => {   // folha aberta para dentro
    const l = wide ? 0.44 : 0.34, pts = [Q(a, 0, 0.5), Q(a, -l, 0.5), Q(a, -l, leaf), Q(a, 0, leaf)];
    shape(pts, tone(c, lumEnd(ax) * 0.9), () => { for (let i = 1; i < 4; i++) pen([Q(a, -l * i / 4, 0), Q(a, -l * i / 4, leaf)], 'rgba(36,20,12,.5)', 0.7); for (const q of [0.24, 0.72]) pen([Q(a, 0, leaf * q), Q(a, -l, leaf * q)], era >= 3 ? '#3c3a42' : tone(c, 0.6), 1.7); }, 1.6);
  };
  if (roofed) frame({ era, Q, ax, open, lo, hi, wide, mid, c, H1, u0, u1, swing });
  else {
    if (open) { if (lo) swing(u0 + 0.05); if (hi) swing(u1 + 0.03); }
    contact(Q, lo ? -0.5 : A, hi ? 0.5 : B);
    // folhas e verga entre os mourões: eles vêm depois e cobrem as pontas dos dois lados
    if (!open) planks(frontOf(ax, A, B, 0), leaf, tone(c, 0.96), mid ? (0 - A) * PX[ax] : null, era);
    rail(Q, A, B, 0, H1, 3.8, tone(c, 0.8));
    if (lo) post(u0); if (hi) post(u1);
  }
  if (roofed) {   // telhadinho ao longo da verga
    const rc = era === 3 ? TILE : SLATE, a0 = lo ? -0.5 : -0.5 - EPS, a1 = hi ? 0.5 : 0.5 + EPS, y0 = H1 + 2.4, y1 = H1 + 12, d = 0.24, S = (a, v) => Q(a, d * (1 - v), lerp(y0, y1, v) - Math.sin(v * Math.PI) * 0.9);
    if (hi) shape([Q(a1 - 0.03, d - 0.04, y0), Q(a1 - 0.03, -d + 0.04, y0), Q(a1 - 0.03, 0, y1 - 1)], tone(c, 0.7), null, 1.2);
    fillFace([S(a0, 0), S(a1, 0), S(a1, 0.5), S(a1, 1), S(a0, 1), S(a0, 0.5)], rc, lum(ax), () => {
      if (near) for (let q = 0; q < 3; q++) for (let i = -1; i < 7; i++) {
        const m = -0.5 + (i + (q % 2 ? 1 : 0.5)) / 6, v = (q + 0.1) / 3; ctx.beginPath();
        const l = S(m - 1 / 12, v + 0.17), o = S(m, v - 0.05), g = S(m + 1 / 12, v + 0.17); ctx.moveTo(...l); ctx.quadraticCurveTo(o[0], o[1] + 1, ...g); ctx.strokeStyle = 'rgba(32,20,24,.5)'; ctx.lineWidth = 0.9; ctx.stroke();
      }
    });
    rail(Q, a0, a1, d, y0 - 0.4, 1.7, era >= 5 ? '#b98f45' : BEAM);
    rail(Q, a0, a1, 0, y1 + 0.2, 2.3, tone(rc, 1.2));
    if (lo) pen([S(a0, 0), S(a0, 0.5), S(a0, 1)], OUT, 1.2);
    if (hi) { beam([S(a1, 0), S(a1, 0.5), S(a1, 1)], 1.7, era >= 5 ? '#b98f45' : BEAM); beam([S(a1, 1), Q(a1, -d, y0)], 1.4, era >= 5 ? '#8a6b3c' : tone(BEAM, 0.8)); }
  }
  if (era === 3 && !b.icon) { if (lo) gateStandard(ax, -0.42, team, dark); }
  else if (!roofed && !b.icon) { if (lo) pennant(Q(u0, 0, H1 + 8), 13, 13, team, dark, false, clock); }   // ícone do menu não muda
  else if (mid) pennant(Q(0, 0, roofed ? H1 + 12 : H1 + 1), wide ? 16 : 14, wide ? 16 : 14, team, dark, era >= 5, clock);
  if (lvl && !open && (mid || lvl > 1)) {   // tábuas lascadas
    const M = frontOf(ax, 0, 0.5, 0.012), s0 = mid ? 4.2 : -3, w = lvl > 1 ? 3 : 1.3, y = leaf * 0.42;
    shape([M(s0 - w * 0.5, y - 4), M(s0 + w * 0.4, y - 5.5), M(s0 + w, y - 1), M(s0 + w * 0.5, y + 2.5), M(s0 + w * 0.8, y + 6), M(s0, y + 4), M(s0 - w * 0.6, y + 7), M(s0 - w, y + 1)], '#1c100c', null, 0);
    pen([M(s0 - w, y + 1), M(s0 - w * 0.6, y + 7), M(s0, y + 4)], '#d9b27c', 0.8);
  }
}
