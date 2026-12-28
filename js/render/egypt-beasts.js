// Casa das Feras egípcia (Eras IV e V), no lote 4x4 da Casa das Feras: leão, leopardo e urso (sem tigre).
// Recinto murado, casa das jaulas de teto plano e torre do tratador ao fundo, portão com torrinhas na frente.
// AINDA NÃO ligado ao jogo: aguarda o Gabriel aprovar o desenho (depois: obra, dano, ruína, ícone e Debug).
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, cornice, door, win, jar, palm, hang, enclosure, royalTiles, sunDisc } from './egypt-homes.js';
import { drawPenned, FIGURES } from './units-art.js';
import { worldToScreen } from '../camera.js';

const { OUT, EDGE_PX, scene, P: Q, shape, pen, beam, oval, tone, lit, stones, soil, pad, lerp, trace, lathe, lid } = K;
const RED = '#b5492f', TEAL = '#2f7f9a', GOLD = '#e9b93a', PALM = '#8a6236', DARK = '#1c120c', WATER = '#3f93ad', SAND = '#d9b777';
const BRONZE = ['#c08a4a', '#e9b93a'];   // grade: bronze na IV, dourada na V

// O leopardo guardado usa a figura da pantera (coleira e pano do time), com a pelagem dele
FIGURES.tameleopard ||= FIGURES.tamepanther;
const DEN = [[2.55, 2.15], [1.4, 2.42], [2.0, 3.1], [3.2, 3.1]];   // as mesmas vagas da Casa das Feras medieval
const herd = b => (b.pen || []).map((t, i) => [t, i, ...DEN[i % DEN.length]]).sort((p, q) => p[2] + p[3] - q[2] - q[3])
  .forEach(([t, i, u, v]) => drawPenned(t === 'tamepanther' ? 'tameleopard' : t, b.team, i, ...worldToScreen(b.x + u, b.y + v)));

export function drawEgyptBeastHouseArt(b, era, team, enemy) {
  const m = mats(era, enemy), kind = (b.pen || [])[0];
  scene(b, () => back(b, m, era, team, kind));
  herd(b);
  scene(b, () => fore(b, m, era, team, kind));
}

// ---------- fundo ----------
const E = 1.9, GAP = 0.34;
const wallH = era => era === 5 ? 12 : 10;
// o muro morre na face de fora de cada torrinha: o lance nunca passa por cima dela
const TW = 0.3, END = GAP - 0.04 + TW - 0.012;
const walls = (m, era) => enclosure(-E, E, -E, E, wallH(era), { low: m.low, trim: m.trim }, { closed: true, gap: [-END, END] });
function back(b, m, era, team, kind) {
  soil(2.1, { c: '#9c7747', k: 0.66 });
  pad(1.92, m.floor, 0.06, 1.4); if (era === 5) royalTiles(1.92, 0.06, m.floor);
  // areia do pátio: onde as feras andam
  const sand = [Q(-1.6, 1.62), Q(1.6, 1.62), Q(1.6, -0.62), Q(-1.6, -0.62)];
  shape(sand, SAND, () => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const p = Q(lerp(-1.45, 1.45, r()), lerp(-0.45, 1.5, r())); oval(p[0], p[1], 2.2, 0.9, i % 2 ? '#c29c60' : '#ebd09a'); } }, 1.4);
  walls(m, era).back();
  tower(m, era, team);
  (era === 5 ? greatDen : stoneDen)(m, era, team);
  trough(m, era, kind);
}
// Torre do tratador: quadrada, em talude, com porta, janela e o pano do time
function tower(m, era, team) {
  const x0 = -1.76, x1 = -1.04, y0 = -1.72, y1 = -0.82, h = era === 5 ? 62 : 57, b = 0.075;
  const { L, R } = frustum(x0, x1, y0, y1, 0, h, b, m.wall, { courses: true });
  const c = (x1 - x0) * EDGE_PX / 2;
  door(L, c, 9, 15, m, { small: true });
  win(L, c, 26.5, m, 6, 7);
  if (era === 5) { pen([L(0, h - 5), L(2 * c, h - 5)], GOLD, 1.8); pen([R(0, h - 5), R((y1 - y0) * EDGE_PX, h - 5)], GOLD, 1.8); }
  win(R, (y1 - y0) * EDGE_PX * 0.62, 27, m, 5, 7);
  hang(L, c, h - 6, 9, era === 5 ? 13 : 10, team, era === 5);
  cornice(x0 + b, x1 - b, y0 + b, y1 - b, h, m, { gold: era === 5, ring: era === 5 });
}
// Jaula: vão reto com batentes, verga, gola e grade de bronze; lá dentro, escuro (e às vezes um par de olhos)
function cage(M, s, w, h, m, era, eyes) {
  const T = (a, c, h0, h1, col, lw) => shape([M(s - a, h0), M(s + a, h0), M(s + c, h1), M(s - c, h1)], col, null, lw);
  const v = w / 2, g = BRONZE[era - 4];
  T(v + 2.8, v + 2.4, 0, h + 3, m.trim, 1.5);
  shape([M(s - v, 0), M(s + v, 0), M(s + v - 0.5, h), M(s - v + 0.5, h)], DARK, () => {
    shape([M(s - v, 0), M(s + v, 0), M(s + v, 2.6), M(s - v, 2.6)], '#8a6a38', null, 0);
    if (eyes) for (const d of [-1.4, 1.4]) oval(...M(s + d, h * 0.45), 0.9, 1.1, '#ffc83d');
    const n = Math.max(4, Math.round(w / 3.6));
    for (let i = 1; i < n; i++) { const x = s - v + w * i / n; pen([M(x, 0), M(x, h)], OUT, 2.1); pen([M(x, 0), M(x, h)], g, 1.1); }
    pen([M(s - v, h * 0.62), M(s + v, h * 0.62)], OUT, 2.3); pen([M(s - v, h * 0.62), M(s + v, h * 0.62)], g, 1.2);
  }, 1.3);
  T(v + 3.6, v + 3.6, h + 3, h + 5.4, m.trim, 1.2);
  T(v + 3, v + 4.6, h + 5.4, h + 9, m.trim, 1.2);
  for (let i = -2; i <= 2; i++) pen([M(s + i * (v + 2.6) / 2.6, h + 6), M(s + i * (v + 3.6) / 2.6, h + 8.4)], i % 2 ? RED : TEAL, 1.5);
}
const HX0 = -1.04, HX1 = 1.76, HY0 = -1.72, HY1 = -0.9;
// IV: casa das jaulas, um bloco só de teto plano com três vãos
function stoneDen(m, era, team) {
  const h = 34, b = 0.06, len = (HX1 - HX0) * EDGE_PX;
  const { L, R } = frustum(HX0, HX1, HY0, HY1, 0, h, b, m.wall, { courses: true });
  [0.19, 0.5, 0.81].forEach((t, i) => cage(L, len * t, 14, 19, m, era, i !== 1));
  for (const t of [0.345, 0.655]) hang(L, len * t, 25, 6, 13, team, false);
  const rl = (HY1 - HY0) * EDGE_PX; for (const t of [0.33, 0.68]) win(R, rl * t, 17, m, 5.4, 8);
  cornice(HX0 + b, HX1 - b, HY0 + b, HY1 - b, h, m);
}
// V: duas alas baixas e, no meio, um pilono com a jaula grande e o disco solar
function greatDen(m, era, team) {
  const b = 0.05, hw = 32, hp = 56, hg = 44, A = -0.34, B = 0.98, t = 0.3;
  const wing = (x0, x1, right) => {
    const { L, R } = frustum(x0, x1, HY0, HY1, 0, hw, b, m.wall, { courses: true }), len = (x1 - x0) * EDGE_PX;
    cage(L, len / 2 - (right ? -1 : 1.6), 11, 17, m, era, !right);
    if (right) win(R, (HY1 - HY0) * EDGE_PX / 2, 15, m, 5.4, 8);
    cornice(x0 + b, x1 - b, HY0 + b, HY1 - b, hw, m, { gold: true });
  };
  const tow = (x0, x1) => {
    const { L } = frustum(x0, x1, HY0, HY1 + 0.08, 0, hp, b, m.wall, { courses: true }), c = (x1 - x0) * EDGE_PX / 2;
    hang(L, c, hp - 8, 6.6, 20, team, true);
    cornice(x0 + b, x1 - b, HY0 + b, HY1 + 0.08 - b, hp, m, { gold: true, ring: true, o: 0.05 });
  };
  wing(HX0, A, false);
  tow(A, A + t);
  const x0 = A + t, x1 = B - t, len = (x1 - x0) * EDGE_PX;
  const { L } = frustum(x0, x1, HY0, HY1, 0, hg, 0, m.wall, { courses: true });
  cage(L, len / 2, 16, 23, m, era, true);
  sunDisc(L, len / 2, 38, 0.55);
  cornice(x0, x1, HY0 + b, HY1, hg, m, { gold: true, o: 0 });
  tow(B - t, B);
  wing(B, HX1, true);
}
// Cocho de pedra junto ao muro da esquerda, com a comida da espécie
function trough(m, era, kind) {
  frustum(-1.56, -1.24, -0.4, 0.2, 0, 6, 0.012, m.low, { w: 1.3, courses: true });
  shape([Q(-1.52, 0.16, 6), Q(-1.28, 0.16, 6), Q(-1.28, -0.36, 6), Q(-1.52, -0.36, 6)], '#4a2a1c', null, 1);
  if (kind === 'tamebear') for (const y of [-0.23, 0.02]) { const p = Q(-1.4, y, 7); shape([[p[0] + 4, p[1]], [p[0] + 8, p[1] - 3], [p[0] + 7.4, p[1] + 2.2]], '#7f9fb2', null, 1); oval(p[0], p[1], 5.4, 2.6, '#8fb0c2', 1.3); oval(p[0] - 3.4, p[1] - 0.6, 0.6, 0.6, '#1d1a1c'); }
  else for (const y of [-0.23, 0.02]) { const p = Q(-1.4, y, 7); oval(p[0], p[1], 5, 3.2, '#a63a30', 1.3); oval(p[0] - 1.4, p[1] - 0.9, 2, 1, '#e28a78'); beam([[p[0] + 4, p[1] - 0.6], [p[0] + 7.4, p[1] - 2.6]], 1.3, '#f1e8d2'); }
}

// ---------- pátio da espécie ----------
const rock = (x, y, rx, ry, h0, h1, c) => {
  const ring = (k, h) => Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2, j = 1 + 0.12 * Math.sin(i * 2.7); return Q(x + Math.cos(a) * rx * j * k, y + Math.sin(a) * ry * j * k, h); });
  const lo = ring(1, h0), hi = ring(0.86, h1);
  for (let i = 0; i < 9; i++) { const n = (i + 1) % 9, a = (i + 0.5) / 9 * Math.PI * 2; if (Math.cos(a) + Math.sin(a) > -0.35) shape([lo[i], lo[n], hi[n], hi[i]], tone(c, Math.sin(a) > Math.cos(a) ? 0.9 : 0.72), null, 1.3); }
  shape(hi, c, () => pen([Q(x - rx * 0.4, y, h1), Q(x + rx * 0.1, y - ry * 0.3, h1)], 'rgba(70,40,24,.4)', 0.9), 1.4);
};
const bone = (x, y, k) => { const [a, c] = Q(x, y, 1), q = [[a - 3.4, c + k], [a + 3.4, c - k]]; for (const [w, col] of [[3.4, OUT], [1.8, '#f1e8d2']]) { pen(q, col, w); for (const p of q) for (const d of [-0.9, 0.9]) oval(p[0], p[1] + d, w * 0.55, w * 0.5, col); } };
function acacia(x, y) {
  const P = (u, h) => { const p = Q(x, y, h); return [p[0] + u, p[1]]; };
  const limb = (pts, w) => { pen(pts, OUT, w + 2); pen(pts, '#7a5232', w); };
  limb([P(0, 0), P(1, 14), P(-1, 26), P(-3, 34)], 4.4); limb([P(0, 18), P(7, 27), P(12, 34)], 2.6); limb([P(0, 15), P(-10, 19), P(-17, 19)], 2.6);
  // carne pendurada no galho baixo
  const r = P(-14, 19), k = P(-14, 11); pen([r, k], '#dcc590', 1.1); oval(k[0], k[1] + 1.6, 2.7, 3.8, '#a63a30', 1.2); oval(k[0] - 0.8, k[1] + 0.6, 0.9, 1.4, '#e28a78');
  for (const [u, h, rx, ry, c] of [[-9, 37, 13, 5, '#5f8a35'], [12, 37, 12, 5, '#55802f'], [0, 41, 17, 6.4, '#6f9c3f']]) { const p = P(u, h); oval(p[0], p[1], rx, ry, c, 1.5); oval(p[0] - rx * 0.25, p[1] - ry * 0.35, rx * 0.5, ry * 0.35, tone(c, 1.18)); }
}
function basin(m, x0, x1, y0, y1) {
  frustum(x0, x1, y0, y1, 0, 4, 0.01, m.trim, { w: 1.4 });
  const a = 0.09; shape([Q(x0 + a, y1 - a, 4), Q(x1 - a, y1 - a, 4), Q(x1 - a, y0 + a, 4), Q(x0 + a, y0 + a, 4)], WATER, () => { for (const [u, v] of [[0.2, 0.35], [0.5, 0.7], [0.6, 0.3]]) { const xx = lerp(x0, x1, u), yy = lerp(y0, y1, v); pen([Q(xx, yy, 4), Q(xx + 0.16, yy - 0.08, 4)], '#a8dbef', 1.2); } }, 1.2);
}
const HABITAT = {
  // Leão: rocha de granito em dois degraus para tomar sol, ossos e a palmeira de sombra
  tamelion(m) { palm(-1.45, 0.62, 40, -3); rock(0.86, 1.08, 0.52, 0.34, 0, 6, m.granite); rock(1.02, 1.0, 0.3, 0.2, 6, 11, tone(m.granite, 1.1)); bone(-0.3, 1.05, 1.2); bone(-0.05, 1.18, -1); bone(1.2, 0.45, 1); },
  // Leopardo: acácia com a carne pendurada e um estrado de madeira para se deitar no alto
  tamepanther() {
    acacia(-1.4, 0.66);
    const x0 = 0.4, x1 = 1.3, y0 = 0.9, y1 = 1.38;
    for (const [x, y] of [[x0 + 0.06, y0 + 0.06], [x1 - 0.06, y0 + 0.06], [x0 + 0.06, y1 - 0.06], [x1 - 0.06, y1 - 0.06]]) beam([Q(x, y, 0), Q(x, y, 9)], 2.6, PALM);
    frustum(x0, x1, y0, y1, 8, 11, 0, '#b98552', { w: 1.3 });
    for (let t = x0 + 0.18; t < x1; t += 0.18) pen([Q(t, y0 + 0.02, 11), Q(t, y1 - 0.02, 11)], 'rgba(60,32,16,.55)', 0.9);
  },
  // Urso: tanque de pedra, tronco arranhado e os potes de mel
  tamebear(m) {
    lathe(-1.42, 0.64, [[0, 0.14], [4, 0.11], [24, 0.1]], '#7a5334', M => { for (const u of [-3, 0.5, 3.4]) pen([M(u, 3), M(u + 0.5, 22)], 'rgba(40,22,12,.5)', 0.8); for (const d of [-1.6, 0, 1.6]) pen([M(d - 1, 17), M(d + 1, 10)], '#e8c08a', 1.1); }, 1.6); lid(-1.42, 0.64, 0.1, 24, '#d6a86c', 1.3);
    basin(m, 0.3, 1.3, 0.8, 1.38);
    jar(1.32, 0.55, 1.05, '#c98a2e'); jar(1.36, 0.86, 0.8, '#c98a2e');
  },
  // vazia: tanque pequeno e o poste de amarrar
  none(m) { basin(m, 0.7, 1.3, 0.9, 1.34); beam([Q(-0.9, 0.6, 0), Q(-0.9, 0.6, 15)], 4, PALM); oval(...Q(-0.9, 0.6, 15), 2.6, 1.6, '#d6a86c', 1); },
};

// ---------- frente ----------
function fore(b, m, era, team, kind) {
  (HABITAT[kind] || HABITAT.none)(m);
  walls(m, era).front(() => gate(m, era, team));
}
// Portão: duas torrinhas em talude com a sua cornija e, entre elas, as folhas de grade
function gate(m, era, team) {
  const H = era === 5 ? 30 : 22, y1 = E + 0.08, y0 = E - 0.24, w = TW, g = BRONZE[era - 4];
  const turret = x0 => {
    const { L } = frustum(x0, x0 + w, y0, y1, 0, H, 0.03, m.wall, { courses: true }), c = w * EDGE_PX / 2;
    if (era === 5) sunDisc(L, c, H - 9, 0.34);
    else { pen([L(1, H - 4), L(2 * c - 1, H - 4)], RED, 1.8); pen([L(1, H - 7), L(2 * c - 1, H - 7)], TEAL, 1.8); }
    cornice(x0 + 0.03, x0 + w - 0.03, y0 + 0.03, y1 - 0.03, H, m, { d: 5, o: 0.04, gold: era === 5, ring: era === 5 });
  };
  turret(-GAP - w + 0.04);
  // grade
  const a = -GAP + 0.04, z = GAP - 0.04, y = E - 0.1, h = 15;
  for (let i = 0; i <= 8; i++) { const x = lerp(a, z, i / 8); pen([Q(x, y, 0.5), Q(x, y, h + (i === 4 ? 0 : 1.6))], OUT, 2.6); pen([Q(x, y, 0.5), Q(x, y, h + (i === 4 ? 0 : 1.6))], g, 1.4); }
  for (const k of [4, 12]) { pen([Q(a, y, k), Q(z, y, k)], OUT, 3); pen([Q(a, y, k), Q(z, y, k)], g, 1.7); }
  turret(GAP - 0.04);
}
