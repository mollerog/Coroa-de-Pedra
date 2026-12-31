// =====================================================================
// TORRE (Eras II a V), BALISTA (Eras IV e V) e TORRE DE VIGIA (Eras II a V), lote 1x1, com as peças de build-kit.js
//   Torre: baixa e larga, com galeria saliente. II toras · III pedra redonda e galeria de enxaimel · IV quadrada com ameias · V redonda com coruchéu
//   Balista: a mais grossa, sem telhado; no alto, a máquina sobre o eixo giratório. IV quadrada em talude · V redonda
//   Vigia: fina e alta, com mirante aberto. II pernas de tronco · III fuste de madeira sobre pedra · IV fuste de pedra e lanterna · V mirante com cúpula
// A forma diz a função, o material diz a era.
// =====================================================================
import { cityOn } from '../state.js';
import { ctx, track } from './draw.js';
import { BEAM, GOLD, GRAY, LOGS, EDGE_PX, OUT, P, P as at, PLASTER, SLATE, TILE, ball, beam, cloth, cone, corbels, crown, flat, lathe, lerp, lid, lit, near, oval, pen, pennant, rock, scales, scene, shape, slit, soil, standard, stones, tone, under, windowAt, gateAt } from './build-kit.js';
import { PLANK, SHINGLE, door, kit, planks } from './homes-art.js';
import { ring } from './works-art.js';
import { block, stoneOf } from './trade-art.js';
import { STEEL } from './army-art.js';

const CAPSTONE = '#d6cfbf', IRON = '#59606b';
const setup = b => ({ ...kit(b), slits: cityOn(b.team, 'arrowslits') });
export const drawTowerArt = (b, era, slope) => scene(b, () => era === 3 ? ped(setup(b), o => roundTower(o, slope)) : [logTower, roundTower, squareTower, spireTower][era - 2](setup(b), slope));
export const drawBallistaArt = (b, era, slope) => scene(b, () => (era < 5 ? bastion : drumBastion)(setup(b), slope));
export const drawWatchArt = (b, era) => scene(b, () => {
  const t = b.team, o = { ...kit(b), lift: cityOn(t, 'lookout') ? 7 : 0, bell: cityOn(t, 'bell'), scope: cityOn(t, 'spyglass') };
  if (era === 3) ped(o, millWatch); else [legsWatch, millWatch, lanternWatch, domeWatch][era - 2](o);
});
// Parede da frente para as rachaduras do dano (casas a partir do centro)
const front = (b, w, h, base = 0) => { if (track.boxes) track.boxes.push([b.x + 0.5 - w, b.y + 0.5 - w, 2 * w, 2 * w, h, base]); };

// ---------------------------------------------------------------- peças
// Corpo quadrado de meia largura w0 (pé) a w1 (alto). paint(M) pinta cada face; M(0, h) é a quina de trás da face L e a da frente da R
function prism(w0, w1, h0, h1, c, paint, lw = 1.8) {
  const w = h => lerp(w0, w1, (h - h0) / (h1 - h0)), len = 2 * Math.max(w0, w1) * EDGE_PX;
  for (const side of ['R', 'L']) {
    const M = (s, h) => { const q = w(h), t = q * (2 * s / len - 1); return side === 'L' ? P(t, q, h) : P(q, -t, h); };
    M.len = len; M.side = side;
    const pts = [M(0, h0), M(len, h0), M(len, h1), M(0, h1)], ys = pts.map(p => p[1]);
    shape(pts, flat(c, lit(side), Math.min(...ys), Math.max(...ys)), paint && (() => paint(M)), lw);
  }
}
const deck = (w, h, c, lw = 1.5) => shape([P(-w, -w, h), P(w, -w, h), P(w, w, h), P(-w, w, h)], c, null, lw);
// Telhado de quatro águas em curva, com o beiral que abre
export function hip(r, h, H, c, { trim, size = 5.4, row = 4.2, x = 0, y: y0 = 0 } = {}) {
  const P = (a, b, k) => at(a + x, b + y0, k);
  const drop = 2.6, q = v => r * (1 - v) * (1 + 0.16 * (1 - v)) / 1.16, y = v => lerp(h - drop, h + H, v), n = 10;
  const e = r, s = [P(-e, e, h - drop), P(e, e, h - drop), P(e, -e, h - drop)]; shape([...s, ...s.map(p => [p[0], p[1] + 2.2]).reverse()], tone(trim || c, 0.6), null, 1.6);
  for (const side of ['R', 'L']) {
    const S = (u, v) => { const w = q(v), t = w * (2 * u - 1); return side === 'L' ? P(t, w, y(v)) : P(w, -t, y(v)); };
    const pts = []; for (let i = 0; i <= n; i++) pts.push(S(0, i / n)); for (let i = n; i >= 0; i--) pts.push(S(1, i / n));
    shape(pts, flat(c, lit(side), S(0, 1)[1], S(0.5, 0)[1]), () => {
      scales(S, 2 * r * EDGE_PX, H + 8, { size, row, taper: v => Math.max(0.15, 1 - v) });
      pen([S(0, 0.03), S(1, 0.03)], 'rgba(255,240,210,.35)', 1.5);
    }, 1.8);
  }
  pen(Array.from({ length: n + 1 }, (_, i) => P(q(i / n), q(i / n), y(i / n))), tone(trim || c, 1.24), 1.8);   // espigão da frente
  return P(0, 0, h + H);
}
// Pé de pedra em rampa da Alvenaria reforçada
const taluS = (w, slope) => slope && prism(w + 0.07 + slope * 0.012, w + 0.01, 0, 4 + slope * 2.4, CAPSTONE, M => stones(M, 0, M.len, 0, 4 + slope * 2.4, { row: 5, block: 9 }), 1.6);
const taluR = (r, slope) => slope && lathe(0, 0, [[0, r + 0.07 + slope * 0.012], [4 + slope * 2.4, r + 0.01]], CAPSTONE, M => stones(M, -M.a, M.a, 0, 4 + slope * 2.4, { row: 5, block: 9 }), 1.6);
// Ameias quadradas: devolve as da frente, para o que fica no terraço ser desenhado antes delas
function teeth(w, h, mh, c) {
  deck(w, h, tone(c, 0.86));
  const t = 0.16, at = [-w, -t / 2, w - t], put = (x, y) => block(x, y, t, t, h, mh, c), back = [], fore = [];
  for (const y of at) for (const x of at) if (x !== at[1] || y !== at[1]) (x === at[2] || y === at[2] ? fore : back).push([x, y]);
  back.forEach(q => put(...q));
  return () => fore.sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(q => put(...q));
}
const flagAt = (p, o, gold) => { if (!o.noFlag) pennant(p, 13, 15, o.team, o.dark, gold, o.clock); };
// Era III: no lugar da bandeirinha, estandarte em pedestal ao lado (o ícone do menu não muda)
const ped = (o, draw) => { if (o.b.icon) return draw(o); draw({ ...o, noFlag: true }); standard(-0.54, 0.44, 36, o, false, 8, 15); };

// ================================================================ TORRE
function logTower(o, slope) {
  const { b, slits } = o, h = 27;
  soil(0.56, { c: '#75593a', k: 0.6, bits: 8 }); front(b, 0.31, h);
  if (slope) taluS(0.35, slope); else prism(0.39, 0.37, 0, 4, GRAY, M => stones(M, 0, M.len, 0, 4, { row: 4, block: 8 }), 1.5);
  prism(0.34, 0.3, 4, h, LOGS, M => {   // toras deitadas, com as pontas cruzando na quina
    for (let y = 4; y < h; y += 4.6) { pen([M(0, y), M(M.len, y)], 'rgba(36,18,10,.7)', 1); pen([M(0, y + 3), M(M.len, y + 3)], 'rgba(255,226,176,.28)', 1.2); }
    under(M, 0, M.len, h, 7, 0.4);
  });
  for (let y = 6.2, i = 0; y < h - 1; y += 4.6, i++) { const w = lerp(0.34, 0.3, y / h); for (const [x, z] of [[-w, w], [w, w], [w, -w]]) { const p = P(x, z, y); oval(p[0], p[1], 2.4, 2.4, i % 2 ? '#d9b27c' : '#cfa468', 1.2); } }
  const L = (s, y) => { const w = lerp(0.34, 0.3, (y - 4) / (h - 4)); return P(s / EDGE_PX, w + 0.005, y); }; L.side = 'L';
  door(L, 0, 7.6, 14, { frame: tone(BEAM, 1.1), trim: o.team });
  gallery(0.43, h, 12, PLANK, M => { planks(M, h, h + 12, 4); }, LOGS, slits, 18);
  for (const [x, z] of [[-0.38, 0.38], [0.38, -0.38], [0.38, 0.38]]) beam([P(x, z, h + 12), P(x, z, h + 25)], 2.4, tone(LOGS, 0.9));
  const tip = hip(0.5, h + 26, 18, SHINGLE); flagAt([tip[0], tip[1] + 2], o);
}
// Galeria saliente sobre mãos-francesas; o vão escuro em cima é por onde se atira
function gallery(w, h, t, c, paint, wood, slits, gap) {
  for (const x of [-0.24, 0, 0.24]) { beam([P(x, 0.3, h - 6), P(x, w - 0.02, h)], 1.8, tone(wood, 0.9)); beam([P(0.3, x, h - 6), P(w - 0.02, x, h)], 1.8, tone(wood, 0.72)); }
  if (gap) { deck(w - 0.01, h + t, '#2c1d15', 0); prism(w - 0.07, w - 0.07, h + t, h + t + gap - 4, '#2c1d15', null, 0); }
  prism(w, w, h, h + t, c, M => { paint(M); if (slits) for (const k of [0.27, 0.73]) slit(M, M.len * k, h + t / 2, 7); });
  for (const y of [h, h + t]) for (const [a, d] of [[P(-w, w, y), P(w, w, y)], [P(w, w, y), P(w, -w, y)]]) beam([a, d], 1.8, tone(wood, 1.12));
}
function roundTower(o, slope) {
  const { b, slits } = o, S = '#aaa294', h = 31, r = 0.33;
  soil(0.56, { c: '#80705a', k: 0.6, bits: 8 }); front(b, 0.24, h); taluR(r + 0.03, slope);
  const M = lathe(0, 0, [[0, r + 0.05], [6, r + 0.015], [h, r - 0.01]], S, m => { stones(m, -m.a, m.a, 0, h, { row: 6, block: 9.5, all: 0.75 }); under(m, -m.a, m.a, h, 8, 0.4); });
  door(M, M.at('L'), 7.6, 14, { frame: tone(BEAM, 1.1), trim: o.team });
  if (slits) { slit(M, M.at('L'), 23.4, 7.4); slit(M, M.at('R'), 19, 8.4); }
  const R1 = 0.4, y1 = h + 14;   // galeria redonda de enxaimel, sobre pontas de viga
  for (const a of [-1.15, -0.7, -0.24, 0.24, 0.7, 1.15]) { const p = M(a * M.top, h - 1.4), q = [p[0] + Math.sin(a) * 4, p[1] + Math.cos(a) * 2 - 1]; beam([[p[0], p[1] + 1.6], q], 2.4, tone(BEAM, 1.15)); }
  lathe(0, 0, [[h, R1], [y1, R1]], PLASTER, m => {
    const n = 7; for (let i = 0; i <= n; i++) { const s = lerp(-m.a, m.a, i / n); pen([m(s, h), m(s, y1)], tone(BEAM, 1.1), 2); }
    ring(m, h + 1, tone(BEAM, 1.1), 2.6); ring(m, h + 5.4, tone(BEAM, 1.05), 1.8);
    for (let i = 0; i < n; i++) { const s = lerp(-m.a, m.a, (i + 0.5) / n), q = 2.7; shape([m(s - q, h + 6.6), m(s + q, h + 6.6), m(s + q, h + 11.4), m(s - q, h + 11.4)], '#2b1c16', null, 0.8); if (slits) pen([m(s, h + 1.4), m(s, h + 4.6)], '#17100f', 1.3); }
    under(m, -m.a, m.a, y1, 4, 0.4);
  });
  lathe(0, 0, [[y1, 0.36], [y1 + 6, 0.36]], '#2b1c16', null, 0);
  const tip = cone(0, 0, 0.43, y1 + 4.4, 27, TILE, { size: 6 }); flagAt([tip[0], tip[1] + 2], o);
}
function squareTower(o, slope) {
  const { b, slits, team, dark } = o, S = GRAY, h = 42, w = 0.33, W = 0.415;
  soil(0.58, { c: '#a39a86', k: 0.7, bits: 6 }); front(b, w, h);
  if (slope) taluS(w + 0.03, slope); else prism(w + 0.07, w + 0.02, 0, 7, tone(S, 0.94), M => stones(M, 0, M.len, 0, 7, { row: 7, block: 10 }));
  prism(w, w - 0.01, slope ? 3 : 7, h, S, M => {
    stones(M, 0, M.len, 7, h, { row: 5.8, block: 10, all: 0.45 });
    for (let y = 8, i = 0; y < h - 5; y += 5.8, i++) for (const s of [0, M.len]) { const q = i % 2 ? 4.6 : 3, a = s ? s - q : 0; shape([M(a, y), M(a + q, y), M(a + q, y + 5.2), M(a, y + 5.2)], tone(S, 1.16 * lit(M.side)), null, 0.7); }   // cunhais
    under(M, 0, M.len, h, 7, 0.36);
    if (slits) for (const k of [0.3, 0.7]) slit(M, M.len * (M.side === 'L' ? k * 1.16 - 0.08 : k), 33, 7.4);
  });
  const L = (s, y) => P(s / EDGE_PX, w, y), Rr = (s, y) => P(w, s / EDGE_PX, y); L.side = 'L'; Rr.side = 'R';
  gateAt(L, 0, 7.4, 14, { stone: S, wood: '#7d4a2a' });
  cloth(Rr, 0, slits ? 23.6 : 33, 7.4, 14, team, dark);
  prism(w, W, h - 4, h + 1, S, M => { corbels(M, 0, M.len, h + 0.6, 5.2); }, 1.4);
  prism(W, W, h + 1, h + 6, S, M => stones(M, 0, M.len, h + 1, h + 6, { row: 5, block: 9 }));
  const fore = teeth(W, h + 6, 5.4, S);
  prism(0.23, 0.23, h + 6, h + 13, tone(S, 0.95), M => stones(M, 0, M.len, h + 6, h + 13, { row: 4, block: 7 }), 1.5);
  const tip = hip(0.33, h + 14, 19, SLATE); fore(); flagAt([tip[0], tip[1] + 2], o);
}
function spireTower(o, slope) {
  const { b, slits, team, dark } = o, S = stoneOf(5), h = 47, r = 0.31;
  soil(0.58, { c: '#c0b291', k: 0.7, bits: 6 }); front(b, 0.24, h); taluR(r + 0.04, slope);
  const M = lathe(0, 0, [[0, r + 0.08], [4, r + 0.05], [8, r + 0.02], [h - 6, r - 0.015], [h, r]], S, m => { stones(m, -m.a, m.a, 0, h, { row: 5.8, block: 10, all: 0.4 }); under(m, -m.a, m.a, h, 7, 0.34); ring(m, 27.4, '#a87a24', 2.8); ring(m, 27.8, GOLD, 1.6); });
  gateAt(M, M.at('L'), 7.4, 15, { stone: S, wood: '#7d4a2a', trim: GOLD });
  cloth(M, M.at('R'), 24.4, 7.4, 16, team, dark, true);
  if (slits) for (const s of [M.at('L'), 0, M.at('R')]) slit(M, s, 35, 7.6); else windowAt(M, 0, 3.8, 32, 38.4, { frame: tone(S, 1.15), glass: '#3a5fa6' });
  const W = 0.38; lathe(0, 0, [[h - 3, r], [h + 1.6, W], [h + 7, W]], S, m => { corbels(m, -m.a * 0.96, m.a * 0.96, h + 1.8, 5); ring(m, h + 3, GOLD, 1.3); });
  crown(0, 0, W, h + 7, 5.6, S, 10, 0.09);
  lathe(0, 0, [[h + 7, 0.23], [h + 18, 0.225]], S, m => { stones(m, -m.a, m.a, h + 7, h + 18, { row: 4, block: 7 }); for (const s of [m.at('L'), m.at('R')]) windowAt(m, s, 3, h + 10.5, h + 16, { frame: tone(S, 1.15), glass: '#3a5fa6', cross: false }); under(m, -m.a, m.a, h + 18, 3, 0.3); });
  const tip = cone(0, 0, 0.27, h + 19, 33, SLATE, { size: 5, rim: GOLD }); flagAt([tip[0], tip[1] + 3], o, true); ball([tip[0], tip[1] + 1], 1.8);
}

// ================================================================ BALISTA
function bastion(o, slope) {
  const { b, slits, team, dark } = o, S = GRAY, h = 47, w0 = 0.44, w = 0.375, W = 0.455;
  soil(0.62, { c: '#a39a86', k: 0.7, bits: 6 }); front(b, w, h - 8, 8); taluS(w0 - 0.02, slope);
  if (!slope) prism(w0 + 0.03, w0, 0, 5, tone(S, 0.9), M => stones(M, 0, M.len, 0, 5, { row: 5, block: 11 }));
  const at = y => lerp(w0, w, Math.min(1, (y - 5) / (h - 5)));
  prism(w0, w, 5, h, S, M => {
    stones(M, 0, M.len, 5, h, { row: 7, block: 13, all: 0.55 }); under(M, 0, M.len, h, 8, 0.36);
    for (const y of [24.5]) { pen([M(0, y), M(M.len, y)], 'rgba(42,27,19,.6)', 3.4); pen([M(0, y + 0.3), M(M.len, y + 0.3)], tone(S, 1.2 * lit(M.side)), 2.2); }
    if (slits) for (const k of [0.17, 0.83]) slit(M, M.len * k, 34, 8.6);
  });
  const L = (s, y) => P(s / EDGE_PX, at(y), y), Rr = (s, y) => P(at(y), -s / EDGE_PX, y); L.side = 'L'; Rr.side = 'R';
  gateAt(L, 0, 9, 15.6, { stone: S, wood: '#7d4a2a' }); slit(L, 0, 34, 8.6); cloth(Rr, 0, 42, 8.4, 14.6, team, dark);
  prism(w, W, h - 4, h + 1, S, M => corbels(M, 0, M.len, h + 0.6, 6), 1.4);
  prism(W, W, h + 1, h + 6, S, M => stones(M, 0, M.len, h + 1, h + 6, { row: 5, block: 11 }));
  const fore = teeth(W, h + 6, 5, S); mount(h + 6, false); fore(); machine(h + 6, false);
}
function drumBastion(o, slope) {
  const { b, slits, team, dark } = o, S = stoneOf(5), h = 50, r = 0.38, W = 0.455;
  soil(0.62, { c: '#c0b291', k: 0.7, bits: 6 }); front(b, 0.29, h - 8, 8); taluR(r + 0.05, slope);
  const M = lathe(0, 0, [[0, r + 0.08], [5, r + 0.06], [9, r + 0.03], [h - 8, r - 0.01], [h, r]], S, m => {
    stones(m, -m.a, m.a, 0, h, { row: 6.6, block: 12, all: 0.42 }); under(m, -m.a, m.a, h, 8, 0.34); ring(m, 26.4, '#a87a24', 3); ring(m, 26.8, GOLD, 1.8);
    if (slits) for (const s of [m.at('L') * 1.3, m.at('L') * 0.55, m.at('R') * 0.2]) slit(m, s, 35.4, 8.4);
  });
  gateAt(M, M.at('L'), 9, 16.4, { stone: S, wood: '#7d4a2a', trim: GOLD }); if (!slits) slit(M, M.at('L'), 35.4, 8.4);
  cloth(M, M.at('R'), 44, 8.4, 15.4, team, dark, true);
  lathe(0, 0, [[h - 3, r], [h + 1.6, W], [h + 7, W]], S, m => { corbels(m, -m.a * 0.97, m.a * 0.97, h + 1.8, 6); ring(m, h + 3.2, GOLD, 1.3); });
  crown(0, 0, W, h + 7, 5, S, 11, 0.1, true, () => mount(h + 7, true)); machine(h + 7, true);
}
// Disco giratório e pé, no piso: desenhar ANTES das ameias da frente
function mount(h, rich) {
  const w = '#a8743f';
  lathe(0, 0, [[h, 0.25], [h + 3.4, 0.24]], tone(w, 0.8), m => ring(m, h + 1.8, rich ? GOLD : IRON, 1.2), 1.5); lid(0, 0, 0.24, h + 3.4, tone(w, 1.08), 1.3);
  lathe(0, 0, [[h + 3.4, 0.11], [h + 14.6, 0.07]], tone(w, 0.85), null, 1.5);
}
// A máquina, acima das ameias: coronha, um arco só em curva, corda armada e o virote passando da boca
function machine(h, rich) {
  const w = '#a8743f', metal = rich ? GOLD : IRON, y = h + 15.6, Q = (a, d, e = 0) => P(a, d, y + e);
  beam([Q(-0.12, -0.42, 0.6), Q(0.12, -0.42, 0.6)], 1.8, metal);   // manivela
  beam([Q(0, -0.46), Q(0, 0.4)], 5.6, w); pen([Q(-0.03, -0.46, 1.7), Q(-0.03, 0.4, 1.7)], tone(w, 1.32), 1.4);
  const bow = Array.from({ length: 13 }, (_, i) => { const t = i / 6 - 1; return Q(t * 0.5, 0.33 - 0.36 * t * t, 2.4); }), nut = Q(0, -0.2, 3);
  for (const t of [bow[0], bow[12]]) { pen([t, nut], OUT, 2); pen([t, nut], '#f3e8cc', 1); }
  beam(bow, 3.8, rich ? '#8a4f2c' : '#7d5230'); pen(bow.map(p => [p[0], p[1] - 1.1]), 'rgba(255,220,170,.4)', 0.9);
  for (const k of [0, 12]) oval(bow[k][0], bow[k][1], 2, 2, metal, 1.1);
  beam([bow[5], bow[6], bow[7]], 4.6, metal);   // braçadeira do meio
  const tail = Q(0, -0.2, 3.8), A = Q(0, 0.52, 3.8), dx = A[0] - tail[0], dy = A[1] - tail[1], n = Math.hypot(dx, dy), F = (k, e) => [A[0] + dx / n * k - dy / n * e, A[1] + dy / n * k + dx / n * e];
  beam([tail, A], 1.8, '#e0bd88'); shape([F(7.4, 0), F(0, 3), F(1.4, 0), F(0, -3)], rich ? '#f0d27a' : STEEL, null, 1.3);
  for (const e of [-1, 1]) pen([F(-n + 5, 0), F(-n + 0.5, e * 2.6)], '#c8402f', 1.7);
}

// ================================================================ TORRE DE VIGIA
// Sino num braço à esquerda e luneta apoiada no parapeito da direita (pesquisas)
function gear(o, w, h, bw = w) {
  if (o.bell) {
    const a = P(-bw, bw, h + 3), e = [a[0] - 9, a[1]]; beam([a, e], 1.8, tone(BEAM, 1.2)); beam([[a[0], a[1] + 6], [e[0] + 3, e[1] + 0.6]], 1.4, tone(BEAM, 1.1));
    const x = e[0] + 1.6, y = e[1] + 2; shape([[x - 1.6, y], [x - 2.2, y + 4], [x - 3.8, y + 6.6], [x + 3.8, y + 6.6], [x + 2.2, y + 4], [x + 1.6, y]], GOLD, () => pen([[x - 1, y], [x - 1.6, y + 6]], '#fff0b8', 1.1), 1.4); oval(x, y + 7.6, 1.2, 1.2, '#6b4a1a', 0.8);
  }
  if (o.scope) { const p = P(w, w * 0.1, h + 6), d = [0.94, -0.3], at = k => [p[0] + d[0] * k, p[1] + d[1] * k]; beam([P(w, w * 0.1, h), p], 1.4, IRON); beam([at(-4), at(3)], 2.6, '#b07f2c'); beam([at(3), at(9)], 3.6, GOLD); oval(...at(9.8), 1.3, 2, '#bfe0f2', 1); }
}
function legsWatch(o) {
  const { b } = o, h = 47 + o.lift, w0 = 0.38, w = 0.25, leg = (x, y) => [P(x * w0, y * w0), P(x * w, y * w, h)], q = t => lerp(w0, w, t), c = LOGS;
  soil(0.56, { c: '#75593a', k: 0.6, bits: 8 }); front(b, 0.2, 10, h);
  const cross = (f, t0, t1, k) => { beam([f(-q(t0), t0), f(q(t1), t1)], 1.5, tone(c, k)); beam([f(q(t0), t0), f(-q(t1), t1)], 1.5, tone(c, k)); };
  const back1 = (a, t) => P(a, -q(t), h * t), back2 = (a, t) => P(-q(t), a, h * t), L = (a, t) => P(a, q(t), h * t), Rr = (a, t) => P(q(t), a, h * t);
  beam(leg(-1, -1), 3, tone(c, 0.68)); cross(back1, 0.1, 0.86, 0.6); cross(back2, 0.1, 0.86, 0.66);
  beam(leg(1, -1), 3.4, tone(c, 0.84)); beam(leg(-1, 1), 3.4, tone(c, 1.02));
  for (const t of [0.46]) { beam([Rr(-q(t), t), Rr(q(t), t)], 2, tone(c, 0.8)); beam([L(-q(t), t), L(q(t), t)], 2, tone(c, 1.05)); }
  cross(Rr, 0.06, 0.44, 0.78); cross(Rr, 0.5, 0.94, 0.78); cross(L, 0.5, 0.94, 1);
  ladder(0.53, 0.34, h);
  beam(leg(1, 1), 3.8, c);
  for (const [x, y] of [[-1, 1], [1, 1], [1, -1]]) { const p = P(x * w0, y * w0); rock(p[0], p[1] + 1.4, 3, '#9a948a'); }
  cabin(o, 0.33, h, PLANK, SHINGLE, M => planks(M, h, h + 8, 3.6), LOGS, 0.42, 16);
}
// Escada encostada na plataforma: o pé sai à frente da torre e os degraus acompanham a face (não a tela)
function ladder(y0, y1, h, d = 0.085) {
  const at = (s, t) => P(s, lerp(y0, y1, t), h * t);
  for (const s of [-d, d]) beam([at(s, 0), at(s, 1)], 1.3, '#b98a55');
  if (near) for (let i = 1; i < 13; i++) { const r = [at(-d, i / 13), at(d, i / 13)]; pen(r, OUT, 1.8); pen(r, '#c99a62', 0.9); }
}
// Mirante quadrado: parapeito, vão aberto com esteios e telhado de quatro águas
function cabin(o, w, h, c, roof, paint, wood, r, H, gold) {
  deck(w, h, tone(wood, 0.6)); prism(w - 0.05, w - 0.05, h + 7, h + 21, '#2c1d15', null, 0);
  beam([P(-w + 0.03, -w + 0.03, h + 8), P(-w + 0.03, -w + 0.03, h + 21)], 2, tone(wood, 0.7));
  prism(w, w, h, h + 8, c, paint);
  for (const y of [h, h + 8]) { beam([P(-w, w, y), P(w, w, y)], 1.8, tone(wood, 1.15)); beam([P(w, w, y), P(w, -w, y)], 1.8, tone(wood, 0.95)); }
  for (const [x, y] of [[-1, 1], [1, -1], [1, 1]]) beam([P(x * (w - 0.03), y * (w - 0.03), h + 8), P(x * (w - 0.03), y * (w - 0.03), h + 22)], 2.4, wood);
  const tip = hip(r, h + 23, H, roof, { size: 4.8, row: 3.8 }); gear(o, w, h + 3); flagAt([tip[0], tip[1] + 2], o, gold);
}
function millWatch(o) {   // fuste de madeira em talude sobre base de pedra, e cabine de enxaimel saliente
  const { b, team } = o, h = 48 + o.lift, S = '#aaa294', wood = tone(BEAM, 1.15);
  soil(0.56, { c: '#80705a', k: 0.6, bits: 8 }); front(b, 0.24, 30, 14);
  prism(0.36, 0.32, 0, 15, S, M => stones(M, 0, M.len, 0, 15, { row: 5, block: 9, all: 0.75 })); deck(0.32, 15, tone(S, 1.1));
  prism(0.28, 0.19, 15, h, PLASTER, M => {
    const y = t => lerp(15, h, t); for (const s of [0, M.len]) pen([M(s, 15), M(s, h)], wood, 4.6);
    for (const t of [0.02, 0.36, 0.68, 1]) pen([M(0, y(t)), M(M.len, y(t))], wood, 2);
    pen([M(0, y(0.02)), M(M.len, y(0.36))], wood, 1.6); pen([M(M.len, y(0.02)), M(0, y(0.36))], wood, 1.6); pen([M(0, y(0.36)), M(M.len, y(0.68))], wood, 1.6); pen([M(M.len, y(0.36)), M(0, y(0.68))], wood, 1.6);
    under(M, 0, M.len, h, 9, 0.4);
  });
  const L = (s, y) => P(s / EDGE_PX, lerp(0.36, 0.32, y / 15), y); L.side = 'L'; door(L, 0, 7, 12.6, { frame: wood, trim: team });
  for (const x of [-0.18, 0.18]) { beam([P(x, 0.19, h - 7), P(x, 0.31, h)], 1.8, wood); beam([P(0.19, x, h - 7), P(0.31, x, h)], 1.8, tone(BEAM, 0.9)); }
  cabin(o, 0.33, h, PLASTER, TILE, M => { for (let i = 0; i <= 4; i++) pen([M(M.len * i / 4, h), M(M.len * i / 4, h + 8)], wood, 1.8); pen([M(0, h), M(M.len / 4, h + 8)], wood, 1.4); pen([M(M.len, h), M(M.len * 0.75, h + 8)], wood, 1.4); }, wood, 0.42, 18);
}
// Fuste redondo e fino, com porta e janelinhas subindo em espiral
function shaft(o, S, r, h, rich) {
  soil(0.56, { c: rich ? '#c0b291' : '#a39a86', k: 0.7, bits: 6 }); front(o.b, r * 0.75, h - 6, 6);
  const M = lathe(0, 0, [[0, r + 0.12], [5, r + 0.08], [12, r + 0.02], [h * 0.6, r - 0.01], [h, r]], S, m => { stones(m, -m.a, m.a, 0, h, { row: 5.4, block: 9, all: rich ? 0.4 : 0.5 }); under(m, -m.a, m.a, h, 7, 0.36); if (rich) { ring(m, 24, '#a87a24', 2.6); ring(m, 24.4, GOLD, 1.4); } });
  gateAt(M, M.at('L') * 0.9, 6.4, 13, { stone: S, wood: '#7d4a2a', trim: rich ? GOLD : undefined });
  for (const [k, y] of rich ? [[0.9, 16], [0.1, 32]] : [[0.9, 19], [0.1, 31], [-0.7, 42]]) windowAt(M, M.at('R') * k, 2.6, y, y + 5, { frame: tone(S, 1.15), glass: rich ? '#3a5fa6' : '#2b3350', cross: false });
  return M;
}
function lanternWatch(o) {
  const S = GRAY, h = 55 + o.lift, r = 0.22, W = 0.33;
  shaft(o, S, r, h, false);
  lathe(0, 0, [[h - 4, r], [h + 1.4, W], [h + 7, W]], S, m => { corbels(m, -m.a * 0.96, m.a * 0.96, h + 1.4, 4.6); stones(m, -m.a, m.a, h + 2, h + 7, { row: 5, block: 8 }); });
  lid(0, 0, W, h + 7, tone(S, 1.14), 1.4); lid(0, 0, W - 0.06, h + 7, '#2c1f1c', 0.8);
  pillars(0.255, h + 7, h + 18, S, 2.6, false);
  const tip = cone(0, 0, 0.35, h + 19, 25, SLATE, { size: 5 }); gear(o, 0.28, h + 2.4, 0.225); flagAt([tip[0], tip[1] + 2], o);
}
// Colunas do mirante: fundo escuro, as de trás e as da frente
function pillars(r, h0, h1, S, w, rich) {
  lathe(0, 0, [[h0 + 0.5, r - 0.06], [h1 + 1, r - 0.06]], '#33262a', null, 0);
  for (const a of [-1.25, -0.62, 0, 0.62, 1.25]) { const x = Math.sin(a) * r * 45.25, y = Math.cos(a) * r * 22.6; beam([[x, y - h0], [x, y - h1]], w, tone(S, 1.12 - 0.28 * Math.max(0, Math.sin(a)))); if (rich) for (const q of [h0 + 1, h1 - 1.6]) beam([[x - 1.2, y - q], [x + 1.2, y - q]], 1.3, GOLD); }
}
function domeWatch(o) {
  const S = stoneOf(5), h = 60 + o.lift, r = 0.22, W = 0.35, { team, dark } = o;
  const M = shaft(o, S, r, h, true); cloth(M, 0, h - 6, 6, 12, team, dark, true);
  lathe(0, 0, [[h - 4, r], [h + 1.4, W], [h + 3.4, W]], S, m => { corbels(m, -m.a * 0.96, m.a * 0.96, h + 1.4, 4.6); ring(m, h + 2.6, GOLD, 1.3); });
  lid(0, 0, W, h + 3.4, tone(S, 1.14), 1.4);
  const rail = k => {   // balaústres em volta: a metade de trás antes das colunas (k = -1), a da frente depois
    const A = W - 0.02, at = (a, y) => [Math.sin(a) * A * 45.25, k * Math.cos(a) * A * 22.6 - y], c = tone(S, k < 0 ? 0.86 : 1.16);
    for (let i = 0; i <= 8; i++) { const a = lerp(-1.4, 1.4, i / 8); beam([at(a, h + 3.8), at(a, h + 8.6)], 1.4, c); }
    beam(Array.from({ length: 17 }, (_, i) => at(lerp(-Math.PI / 2, Math.PI / 2, i / 16), h + 9)), 1.8, c);
  };
  rail(-1); pillars(0.235, h + 3.4, h + 19, S, 2.6, true);
  rail(1);
  gear(o, 0.27, h + 5);
  lathe(0, 0, [[h + 18, 0.3], [h + 20.6, 0.3]], S, m => ring(m, h + 19.4, GOLD, 1.4), 1.6);
  lathe(0, 0, [[h + 20.6, 0.27], [h + 26, 0.268], [h + 32, 0.19], [h + 36, 0.07], [h + 37.6, 0.035]], SLATE, m => { for (const k of [-0.75, -0.4, 0, 0.4, 0.75]) pen([h + 20.6, h + 26, h + 31, h + 35, h + 37].map(y => m(k * m.a, y)), GOLD, 1); });   // cúpula com gomos
  const t = P(0, 0, h + 38.5); flagAt([t[0], t[1] + 1], o, true); ball(t, 2);
}
