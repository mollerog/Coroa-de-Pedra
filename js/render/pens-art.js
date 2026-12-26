// =====================================================================
// APRISCO (3x3, Eras II a V), CERCADO (5x5, III a V) e CASA DAS FERAS (4x4, IV e V), com as peças de build-kit.js
//   Aprisco: abrigo aberto com lã e palha, cerca baixa e cancela. II varas trançadas · III pedra seca · IV dois arcos · V três arcos com a torre da queijaria
//   Cercado: curral alto com o estábulo de boca larga. III oitão de enxaimel · IV salão de dois arcos · V salão com portal central
//   Casa das Feras: jaulas de arco gradeado, torre do tratador e arena de muro curvo com pontas de ferro
// Três camadas: fundo, os guardados (b.pen, nas mesmas vagas de sempre) e a frente, que passa por cima deles.
// =====================================================================
import { ctx, track } from './draw.js';
import { worldToScreen } from '../camera.js';
import { drawPenned } from './units-art.js';
import { BEAM, GOLD, GRAY, HONEY, LOGS, OUT, PLASTER, SLATE, THATCH, WARM, P, R, arch, ball, barrel, beam, bush, cloth, cone, face, gableRoof, lathe, lerp, lid, lit, near, oval, pen, pennant, scene, shape, soil, standard, stones, tone, trace, under, wallFace, windowAt } from './build-kit.js';
import { body, door, kit, planks, ridge } from './homes-art.js';
import { ring, roofOf } from './works-art.js';
import { block, paving, stoneOf } from './trade-art.js';
import { bale, boardOf, crest, dress, gableOf, glassOf, wallOf } from './army-art.js';

const FOLD = [[0.75, 1.75], [1.65, 1.6], [2.4, 1.95], [1.25, 2.2], [0.6, 2.45], [2.0, 2.4], [1.45, 2.58], [2.5, 1.5]];
const PEN = [[3.7, 2.3], [1.5, 2.6], [2.75, 3.1], [1.45, 4.0], [3.85, 3.85]];
const DEN = [[2.55, 2.15], [1.4, 2.42], [2.0, 3.1], [3.2, 3.1]];   // 3 e 4 só em save antigo
const herd = (b, slots) => (b.pen || []).map((t, i) => [t, i, ...slots[i % slots.length]]).sort((p, q) => p[2] + p[3] - q[2] - q[3]).forEach(([t, i, u, v]) => drawPenned(t, b.team, i, ...worldToScreen(b.x + u, b.y + v)));
const layers = (b, slots, back, fore) => { scene(b, () => back(kit(b))); herd(b, slots); scene(b, () => fore(kit(b))); };
export const drawFoldArt = (b, era) => layers(b, FOLD, o => fold(o, era), o => { foldYard(era, true); if (era === 3 && !o.b.icon) standard(-0.82, 1.46, 38, { team: o.team, dark: o.dark }, false, 8, 16); });
export const drawCorralArt = (b, era) => layers(b, PEN, o => corral(o, era), o => corralYard(o, era, true));
export const drawBeastHouseArt = (b, era) => layers(b, DEN, o => beasts(o, era), o => { (HABITAT[kindOf(b)] || none)(era); arenaFront(o, era); });

const front = (b, x0, y0, x1, y1, h) => { const c = b.size / 2; if (track.boxes) track.boxes.push([b.x + c + x0, b.y + c + y0, x1 - x0, y1 - y0, h, 0]); };
const roofKind = { size: 5.8, row: 4.8 };

// ================================================================ PEÇAS COMUNS
// Os quatro lados de um pátio com a entrada no meio da face esquerda. post(x, y, tipo) e run(lado, a0, a1, em)
function yard(E, gap, fore, post, run, leaf) {
  if (!fore) { post(-E, -E); run('L', -E, E, -E); run('R', -E, E, -E); return; }
  post(E, -E); post(-E, E); run('R', -E, E, E); run('L', -E, -gap, E); post(-gap, E, true); leaf(); post(gap, E, true); run('L', gap, E, E); post(E, E);   // do fundo para a frente: o lance que sai do pilar para cá passa na frente dele
}
// Porteira de tábuas em pé, presa de pilar a pilar por duas travessas com ferragem
function picket(x0, x1, y, h, n = 5) {
  const w = (x1 - x0) / n, c = '#b98a55', A = (x, k) => P(x, y, k);
  for (let i = 0; i < n; i++) { const a = x0 + w * i + 0.012, b = a + w - 0.024, t = h + 2.2 * Math.sin((i + 0.5) / n * Math.PI); shape([A(a, 1.2), A(b, 1.2), A(b, t), A((a + b) / 2, t + 1.4), A(a, t)], tone(c, i % 2 ? 1 : 1.08), null, 1.2); }
  for (const k of [h * 0.3, h * 0.78]) { beam([A(x0 + 0.03, k), A(x1, k)], 1.6, '#8a5f38'); pen([A(x0 + 0.05, k), A(x0 + 0.16, k)], '#3c3a42', 1.4); }
}
const stump = (x, y, h, w, c = LOGS) => { beam([P(x, y, 0), P(x, y, h)], w, c); const p = P(x, y, h); oval(p[0], p[1], w * 0.62, w * 0.42, tone(c, 1.35), 1.1); };
const plinth = (x, y, q, h, S, top) => { block(x - q, y - q, 2 * q, 2 * q, 0, h, S); block(x - q - 0.025, y - q - 0.025, 2 * q + 0.05, 2 * q + 0.05, h, 2, tone(S, 1.14)); if (top) ball(P(x, y, h + 4.2), 2, top); };
// Muro baixo: a face que se vê, o topo e, por cima, a tampa
function low(side, a0, a1, at, t, h, S, cap) {
  const w = a1 - a0, L = side === 'L'; block(L ? a0 : at - t / 2, L ? at - t / 2 : a0, L ? w : t, L ? t : w, 0, h, S);
  const M = face(side, a0, a1, at + t / 2); stones(M, 0, M.len, 0, h, { row: 4, block: 8, ink: 0.28 });
  if (cap) { const u = t + 0.04; block(L ? a0 : at - u / 2, L ? at - u / 2 : a0, L ? w : u, L ? u : w, h, 1.8, cap); }
}
// Boca aberta de um abrigo: moldura, escuro e o que há lá dentro
function mouth(M, s, w, h, frame, tip, inside, trim) {
  shape(arch(M, s, w + 5, 0, h + 2.8, tip), frame, null, 1.5); if (trim) shape(arch(M, s, w + 1.8, 0, h + 1), trim, null, 0.8);
  shape(arch(M, s, w, 0, h, tip), '#2a1b17', () => {
    const f = [M(s - w / 2 - 4, 0), M(s + w / 2 + 4, 0), M(s + w / 2 + 4, h * 0.2), M(s - w / 2 - 4, h * 0.2)]; trace(f); ctx.fillStyle = '#a07c3c'; ctx.fill();
    if (near) for (let i = 0; i < w * 0.7; i++) { const u = s + (R() - 0.5) * w, y = R() * h * 0.18; pen([M(u, y), M(u + 2.4, y + 0.8)], '#dcb964', 0.8); }
    inside && inside();
  }, 1.2);
}
const wool = (x, y, r) => bush(x, y, r, '#efe6d0');
// Cocho: tampo escuro, o que vai dentro e as faces da frente
function trough(x, y, w, d, h, c, fill, stone) {
  const r = (e, k) => [P(x + e, y + e, k), P(x + w - e, y + e, k), P(x + w - e, y + d - e, k), P(x + e, y + d - e, k)];
  for (const M of [face('R', y, y + d, x + w), face('L', x, x + w, y + d)]) wallFace(M, 0, h, c, () => stone ? stones(M, 0, M.len, 0, h, { row: 3.4, block: 7 }) : pen([M(0, h / 2), M(M.len, h / 2)], 'rgba(40,20,10,.5)', 0.8), 1.5);
  shape(r(0, h), tone(c, 1.25), null, 1.4); shape(r(0.05, h), fill, () => { if (fill === WATER) pen([P(x + 0.1, y + 0.14, h), P(x + 0.1, y + d * 0.6, h)], '#a8dbef', 1.2); }, 0.9);
}
const WATER = '#3f8fbd', HAY = '#dcb558';
// Manjedoura: caixa de tábuas com o feno por cima da beira
function manger(x, y, w, d, c, stone) {
  trough(x, y, w, d, 6, c, '#7a5a2a', stone); const n = Math.max(2, Math.round(d / 0.2));
  for (let i = 0; i < n; i++) { const p = P(x + w / 2, y + lerp(0.13, d - 0.13, i / (n - 1)), 8); bush(p[0], p[1], 5, HAY); }
  if (near) for (let i = 0; i < d * 44; i++) { const p = P(x + w * (0.2 + R() * 0.6), y + d * (0.1 + R() * 0.8), 7 + R() * 3), k = (R() - 0.5) * 3; pen([p, [p[0] + k, p[1] - 3]], i % 3 ? '#a87c30' : '#f6e0a0', 0.8); }   // palhas soltas, cada uma para um lado
 
}
// Meda de feno: cúpula redonda em volta de uma estaca
function stack(x, y, k = 1) {
  beam([P(x, y, 20 * k), P(x, y, 33 * k)], 2, LOGS);
  lathe(x, y, [[0, 0.3 * k], [8 * k, 0.33 * k], [18 * k, 0.24 * k], [28 * k, 0.03]], HAY, M => { if (near) for (let i = 0; i < 46; i++) { const s = (R() * 2 - 1) * M.a, h = R() * 25 * k; pen([M(s, h), M(s * 1.04, h + 3.4)], i % 3 ? 'rgba(132,90,30,.6)' : '#f4d98c', 0.8); } }, 1.8);
}
const straw = (n, x0, x1, y0, y1) => { if (near) for (let i = 0; i < n; i++) { const p = P(lerp(x0, x1, R()), lerp(y0, y1, R())), k = i % 3; if (k) pen([[p[0] - 2.6, p[1] + (k - 1.5)], [p[0] + 2.6, p[1] - (k - 1.5)]], '#dcc277', 0.9); else oval(p[0], p[1], 2.4, 1, 'rgba(70,46,24,.35)'); } };

// ================================================================ APRISCO
const DRY = '#b8ab93';
function foldYard(era, fore) {
  const E = 1.34, g = era === 2 ? 0.46 : 0.52, S = era === 3 ? DRY : stoneOf(era), q = 0.105, H = [0, 0, 11, 12, 14, 15][era];
  const post = (x, y, gate) => {
    if (era === 2) return stump(x, y, gate ? 15 : 12, gate ? 3.6 : 2.8);
    if (era === 3) { const h = gate ? 13 : 9; block(x - q, y - q, 2 * q, 2 * q, 0, h, S); const p = P(x, y, h + 1.4); oval(p[0], p[1], 5.2, 3.6, tone(S, 1.1), 1.5); return; }
    plinth(x, y, q, gate ? H : 9, S, gate && (era === 5 ? GOLD : '#c6ccd3'));
  };
  const run = (side, a0, a1, at) => {
    const pad = era === 2 ? 0.04 : q; a0 += pad; a1 -= pad;
    if (era === 2) return wattle(side, a0, a1, at);
    low(side, a0, a1, at, 0.14, era === 3 ? 6.4 : 5.6, S, era > 3 && tone(S, 1.14));
    if (era === 3) for (let n = Math.round((a1 - a0) / 0.13), i = 0; i < n; i++) { const a = lerp(a0, a1, (i + 0.5) / n), p = side === 'L' ? P(a, at, 7) : P(at, a, 7); oval(p[0], p[1], 3.5, 2.5 + (i % 3) * 0.35, tone(S, [1.12, 0.98, 1.05][i % 3]), 1.2); }
  };
  yard(E, g, fore, post, run, () => picket(-g + (era === 2 ? 0.05 : q), g - (era === 2 ? 0.05 : q), E, era === 2 ? 9.6 : 11));
}
// Varas trançadas entre estacas
function wattle(side, a0, a1, at) {
  const M = side === 'L' ? (a, h) => P(a, at, h) : (a, h) => P(at, a, h), n = Math.max(2, Math.round((a1 - a0) / 0.24)), st = (a1 - a0) / n;
  for (let k = 0; k < 5; k++) { const y = 1.4 + k * 1.75, pts = []; for (let i = 0; i <= n * 3; i++) pts.push(M(a0 + st * i / 3, y + Math.sin((i / 3 + k) * Math.PI) * 0.7)); beam(pts, 1.5, ['#8a6338', '#a87c4a', '#94693c'][k % 3]); }
  for (let i = 1; i < n; i++) beam([M(a0 + st * i, 0), M(a0 + st * i, 11)], 1.7, tone(LOGS, 1.1));
}
function fold(o, era) {
  soil(1.5, { c: era === 2 ? '#7f7a42' : '#85804c', fade: 0.84 }); straw(26, -1.1, 1.1, -0.1, 1.1);
  foldYard(era, false);
  const { b, team, dark, clock } = o, S = stoneOf(era), F = tone(S, 1.17), x0 = -1.18, x1 = [0, 0, 0.42, 0.42, 0.42, 0.24][era], y0 = -1.18, y1 = -0.36, h = [0, 0, 20, 23, 29, 28][era], H = [0, 0, 16, 16, 17, 16][era]; front(b, x0, y0, x1, y1, h);
  const [L, Rr] = body(x0, x1, y0, y1, 0, h, wallOf(era), M => M.side === 'L' && era === 3 ? stones(M, 0, M.len, 0, 1) : dress(M, h, era, 3)), m = L.len / 2;
  const bales = (s, k) => { const p = L(s - 3.4 * k, 4.4), q = L(s + 3.8 * k, 3.4); wool(p[0], p[1], 4 * k); wool(q[0], q[1], 3.6 * k); };
  if (era <= 3) for (const k of [-1, 1]) mouth(L, m + k * L.len * 0.235, L.len * 0.4, h - 5.4, BEAM, 0.45, () => bales(m + k * L.len * 0.235, 1));
  else if (era === 4) { for (const k of [-1, 1]) mouth(L, m + k * 15.4, 15.6, 17.4, F, 1, () => bales(m + k * 15.4, 0.9)); cloth(L, m, 19.4, 6.6, 13.5, team, dark); }
  else for (const k of [-1, 0, 1]) mouth(L, m + k * 16, 9.6, 17.4, F, 1.2, () => { const p = L(m + k * 16, 4.4); wool(p[0], p[1], 3.8); }, GOLD);
  if (era === 2) for (const [x, y] of [[x1, y0], [x0, y1], [x1, y1]]) beam([P(x, y, 0), P(x, y, h)], 2.5, LOGS);
  windowAt(Rr, Rr.len / 2, 5, 8, 15, { ...glassOf(era), cross: era > 2 });
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H, over: 0.12, sag: [0, 0, 1.8, 1.4, 1, 0.8][era], up: [0, 0, 2.6, 1.8, 1.4, 1][era], c: roofOf(era), thick: 2.6, board: boardOf(era), kind: roofKind, gable: gableOf(era, h, H, 17) }); crest(rf, era, team);
  if ((era === 2 && !b.icon) || (era === 3 && b.icon)) pennant([rf.ridge[4][0], rf.ridge[4][1]], 12, 15, team, dark, false, clock);
  if (era === 5) dairy(o, x1 + 0.17, (y0 + y1) / 2 + 0.03);
  manger(era === 5 ? 0.92 : 0.8, -1.06, 0.26, era === 5 ? 0.6 : 0.72, era >= 4 ? S : '#8f6238', era >= 4);
}
// Torre redonda da queijaria (V)
function dairy({ team, dark, clock }, x, y) {
  const S = HONEY, F = tone(S, 1.2), r = 0.27, T = 46;
  const M = lathe(x, y, [[0, r + 0.05], [4, r], [T, r - 0.02]], S, M => { stones(M, -M.a, M.a, 0, T); ring(M, 4, F, 2); ring(M, 21, GOLD, 1.5); under(M, -M.a, M.a, T, 6, 0.36); });
  door(M, M.at('R') * 0.25, 7, 11.6); windowAt(M, M.at('L') * 0.9, 3.6, 28, 34, { frame: F, glass: '#3a5fa6', cross: false }); cloth(M, M.at('R') * 0.25, 40, 6.4, 14, team, dark, true);
  const p = cone(x, y, r, T + 1, 24, SLATE, { size: 4.6, row: 4, rim: GOLD }); ball([p[0], p[1] - 1], 2);
}

// ================================================================ CERCADO
function corralYard(o, era, fore) {
  const E = 2.32, g = 0.8, S = stoneOf(era), rails = era === 3 ? LOGS : '#8a5f38', q = era === 5 ? 0.13 : 0.12;
  const post = (x, y, gate) => {
    if (era === 3) { stump(x, y, gate ? 27 : 17, gate ? 6 : 4.8); if (near) for (const h of [4.4, 9, 13.4]) pen([P(x - 0.035, y + 0.035, h - 0.6), P(x + 0.035, y - 0.035, h + 0.6)], '#d9c08c', 1.2); return; }
    plinth(x, y, gate ? q + 0.05 : q, gate ? 25 : 15, S, gate && (era === 5 ? GOLD : '#c6ccd3'));
    if (gate && era === 5) { const M = face('L', x - q - 0.05, x + q + 0.05, y + q + 0.05); pen([M(0, 20), M(M.len, 20)], GOLD, 1.4); }
  };
  const run = (side, a0, a1, at) => {
    const n = Math.max(1, Math.round((a1 - a0) / 0.92)), st = (a1 - a0) / n, A = (a, h) => side === 'L' ? P(a, at, h) : P(at, a, h);
    for (let i = 0; i < n; i++) {
      const u = a0 + st * i, v = u + st; if (era === 5) low(side, u + q, v - q, at, 0.13, 5.4, S, tone(S, 1.14));
      for (const h of era === 5 ? [9.4, 13] : [4.4, 9, 13.4]) beam([A(u + (i ? 0 : a0 === g ? 0.05 : 0) + (era === 3 ? 0.07 : q + 0.03), h), A(v, h)], 2.4, tone(rails, h > 11 ? 1.14 : 1));   // nasce na face do pilar; o seguinte cobre a ponta
      if (i < n - 1) side === 'L' ? post(v, at) : post(at, v);
    }
  };
  yard(E, g, fore, post, run, () => { const e = era === 3 ? 0.07 : q + 0.05; picket(-g + e, g - e, E, 16, 8); });
  if (fore && era === 3) { if (o.b.icon) { const p = P(-g, E, 27); pennant([p[0], p[1]], 12, 17, o.team, o.dark, false, o.clock); } else standard(-1.2, 2.44, 46, { team: o.team, dark: o.dark }, false, 10, 20); }
}
function corral(o, era) {
  soil(2.5, { c: era === 3 ? '#86683f' : '#8f7a54', fade: 0.88 }); straw(60, -2, 2, -0.3, 2);
  corralYard(o, era, false);
  [barn, twinStalls, greatStalls][era - 3](o, era);
  stack(1.02, -1.82, 1.05); if (era === 3) { bale(1.42, -1.98, 0.34, 0.26, 0, 8); bale(1.42, -1.66, 0.34, 0.26, 0, 8); bale(1.44, -1.83, 0.32, 0.26, 8, 8); } else stack(1.62, -1.76, 0.86);
  trough(1.68, -1.12, 0.34, 0.95, 7, era === 3 ? '#8f6238' : stoneOf(era), WATER, era > 3);
}
// III: celeiro de enxaimel com o oitão e a boca alta para a frente
function barn({ b, team }, era) {
  const x0 = -2.02, x1 = 0.02, y0 = -2.06, y1 = -0.68, h = 35, H = 31; front(b, x0, y0, x1, y1, h);
  const [L, Rr] = body(x0, x1, y0, y1, 0, h, PLASTER, M => dress(M, h, 3, M.side === 'L' ? 4 : 3)), m = L.len / 2, g = glassOf(3);
  for (const t of [1 / 6, 0.5, 5 / 6]) windowAt(Rr, Rr.len * t, 6, 13, 22, g);
  mouth(L, m, 35, 28.4, BEAM, 0.4);
  const rf = gableRoof({ axis: 'y', a0: y0, a1: y1, b0: x0, b1: x1, h, H, over: 0.13, sag: 1.6, up: 2.2, c: roofOf(3), thick: 3, board: BEAM, kind: { size: 6.2, row: 5.2 },
    gable: { c: PLASTER, paint: G => { for (const d of [-1, 1]) { beam([G(d * 34, h), G(d * 9, h + H * 0.7)], 1.7, BEAM); beam([G(d * 11, h), G(d * 11, h + 21)], 1.8, BEAM); } beam([G(-40, h + 0.8), G(40, h + 0.8)], 2.6, BEAM); beam([G(-16, h + 16.4), G(16, h + 16.4)], 1.8, BEAM); loft(G, h + 2.4); } } }); crest(rf, 3, team);
}
// Porta do palheiro no oitão, com o feno aparecendo
function loft(G, y) { const q = (a, k) => G(a, y + k); shape([q(-7, 0), q(-7, 12.6), q(7, 12.6), q(7, 0)], BEAM, null, 1.3); shape([q(-5.6, 0.8), q(-5.6, 11.2), q(5.6, 11.2), q(5.6, 0.8)], '#2a1a12', () => { for (const [a, k, r] of [[-3, 3, 3.6], [3, 2.6, 3.8], [0, 1.4, 4]]) { const p = q(a, k); bush(p[0], p[1], r, HAY); } if (near) for (let i = -4; i <= 4; i++) pen([q(i, 3 + (i & 1)), q(i * 1.2 + 0.8, 6.6)], '#a87c30', 0.7); }, 0.9); }
// IV: salão de pedra com duas bocas em arco
function twinStalls({ b, team, dark }, era) {
  const S = GRAY, F = tone(S, 1.17), x0 = -2.06, x1 = 0.44, y0 = -2.06, y1 = -0.74, h = 38, H = 25; front(b, x0, y0, x1, y1, h);
  const [L, Rr] = body(x0, x1, y0, y1, 0, h, S, M => stones(M, 0, M.len, 0, h), 6), m = L.len / 2;
  for (const t of [0.28, 0.72]) windowAt(Rr, Rr.len * t, 6, 13, 23, { frame: F });
  for (const k of [-1, 1]) mouth(L, m + k * 22, 26, 27.4, F, 1); cloth(L, m, 28, 9, 17, team, dark);
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H, over: 0.13, sag: 1.2, up: 1.6, c: SLATE, thick: 3, board: boardOf(4), kind: { size: 6.2, row: 5.2 }, gable: gableOf(4, h, H, 26, G => windowAt(G, 0, 5, h + 5, h + 12.4, { frame: F })) }); crest(rf, 4, team);
}
// V: salão de pedra lavrada com o portal alto no meio
function greatStalls({ b, team, dark }, era) {
  const S = HONEY, F = tone(S, 1.2), x0 = -2.06, x1 = 0.5, y0 = -2.06, y1 = -0.86, h = 38, H = 23, xm = (x0 + x1) / 2, g = { frame: F, glass: '#3a5fa6' }; front(b, x0, y0, x1, y1, h);
  const [L, Rr] = body(x0, x1, y0, y1, 0, h, S, M => { stones(M, 0, M.len, 0, h); pen([M(0, 30.6), M(M.len, 30.6)], GOLD, 1.6); }, 6), m = L.len / 2;
  for (const t of [0.28, 0.72]) windowAt(Rr, Rr.len * t, 6, 13, 24, g);
  for (const k of [-1, 1]) cloth(L, m + k * 35.4, 25.6, 8, 17, team, dark, true);
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H, over: 0.11, sag: 0.9, up: 1.2, c: SLATE, thick: 3, board: boardOf(5), kind: { size: 6.2, row: 5.2 }, gable: gableOf(5, h, H, 24) }); crest(rf, 5, team);
  const w = 0.55, yf = y1 + 0.16, t = 43, C = body(xm - w, xm + w, y1, yf, 0, t, S, M => { stones(M, 0, M.len, 0, t); pen([M(0, 37), M(M.len, 37)], GOLD, 1.6); }, 4)[0];
  mouth(C, C.len / 2, 26, 30, F, 1, null, GOLD);
  const r2 = gableRoof({ axis: 'y', a0: y1, a1: yf, b0: xm - w, b1: xm + w, h: t, H: 18, over: 0.09, sag: 0.3, up: 0.6, into: rf.at, c: SLATE, thick: 2.6, board: F, kind: { size: 5.4, row: 4.6 }, gable: { c: S, paint: G => { stones(G, -24, 24, t, t + 18); windowAt(G, 0, 4.6, t + 3, t + 9.6, { ...g, cross: false }); } } }); ridge(r2, tone(SLATE, 1.2), 2.2); ball([r2.tip[0], r2.tip[1] - 1.6], 2);
}

// ================================================================ CASA DAS FERAS
const IRON = '#30333b';
// Contorno da arena, cantos redondos: [x, y, normal x, normal y], do pé da torre (esquerda) à quina da casa (direita)
const AR = 1.74, RING = (() => {
  const r = 0.95, k = AR - r, out = [], add = (x, y, a) => out.push([x, y, Math.cos(a), Math.sin(a)]), side = (x0, y0, x1, y1, a) => { for (let i = 0; i < 8; i++) add(lerp(x0, x1, i / 8), lerp(y0, y1, i / 8), a); };
  const turn = (cx, cy, q, a0, a1) => { for (let i = 0; i <= 14; i++) { const a = lerp(a0, a1, i / 14); add(cx + q * Math.cos(a), cy + q * Math.sin(a), a); } };
  side(-AR, -0.86, -AR, k, Math.PI); turn(-k, k, r, Math.PI, Math.PI / 2); side(-k, AR, k, AR, Math.PI / 2); turn(k, k, r, Math.PI / 2, 0); side(AR, k, AR, -0.66, 0); add(AR, -0.72, 0);
  return out;
})(), isFront = p => p[2] + p[3] > 0.02, GAP = 0.58;
// Um trecho do muro curvo: a face (de fora na frente, de dentro no fundo), o topo e as pontas
function curved(pts, S, h) {
  const t = 0.115, fr = isFront(pts[pts.length >> 1]), at = (p, d, y) => P(p[0] + p[2] * d, p[1] + p[3] * d, y), d = fr ? t : -t, line = (q, y) => pts.map(p => at(p, q, y));
  shape(line(d, 0).concat(line(d, h).reverse()), S, () => {
    for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], v = P(p[2] + q[2], p[3] + q[3])[0] / 90 * (fr ? 1 : -1); trace([at(p, d, 0), at(q, d, 0), at(q, d, h), at(p, d, h)]); ctx.fillStyle = ctx.strokeStyle = tone(S, lerp(1.04, 0.66, Math.max(0, Math.min(1, 0.5 + v / 2)))); ctx.lineWidth = 0.6; ctx.fill(); ctx.stroke(); }
    if (!near) return; for (const y of [h / 3, h * 2 / 3]) pen(line(d, y), 'rgba(42,27,19,.26)', 0.7);
    for (let i = 0; i < pts.length; i++) for (let k = 0; k < 3; k++) if ((i + k) % 2) pen([at(pts[i], d, h * k / 3), at(pts[i], d, h * (k + 1) / 3)], 'rgba(42,27,19,.22)', 0.7);
  }, 1.8);
  // tampa sem traço nas pontas: os dois meios se emendam
  const cap = (a, c, y, col) => { shape(line(a, y).concat(line(c, y).reverse()), col, null, 0); for (const q of [a, c]) pen(line(q, y), OUT, 0.9); }; cap(-t - 0.02, t + 0.02, h, tone(S, 0.9)); cap(-t - 0.02, t + 0.02, h + 1.8, tone(S, 1.16));
  for (const p of pts) beam([at(p, 0, h + 2), at(p, 0, h + 8.4)], 0.9, IRON);
  pen(line(0, h + 5.4), OUT, 1.7); for (const p of pts) { const q = at(p, 0, h + 9.4); shape([[q[0] - 1.4, q[1] + 1.6], [q[0], q[1] - 2], [q[0] + 1.4, q[1] + 1.6]], '#565b66', null, 0.8); }
}
function beasts(o, era) {
  const S = stoneOf(era); soil(2, { c: '#8a7a58', fade: 0.86 });
  shape([...RING.map(p => P(p[0], p[1])), P(AR, -0.95), P(-AR, -0.95)], '#d3b377', () => {
    const rim = RING.map(p => P(p[0], p[1])); pen(rim, 'rgba(120,84,40,.4)', 13); pen(rim, 'rgba(120,84,40,.25)', 22);
    if (near) for (let i = 0; i < 42; i++) { const p = P((R() * 2 - 1) * 1.4, lerp(-0.5, 1.5, R())); if (i % 4) oval(p[0], p[1], 2.4, 1, i % 2 ? '#bf9d60' : '#e4c98f'); else for (const d of [-2, 0, 2]) pen([[p[0] + d, p[1]], [p[0] + d + 2.4, p[1] + 1.8]], '#a5824a', 0.8); }
  }, 0);
  curved(RING.filter(p => !isFront(p)), S, 10);
  keeper(o, -1.4, -0.85, 0.38, era === 5 ? 70 : 56, era);   // antes da casa: a parede dela nasce na curva da torre
  (era === 5 ? palaceDen : stoneDen)(o, S);
  // poste com corrente e a comida
  const kind = kindOf(o.b);
  if (kind === 'tamebear') clawed(-0.3, -0.12); else stump(-0.3, -0.12, 13, 3.8, '#7a5334');
  if (kind !== 'tamebear') { const a = P(-0.26, -0.04, 9), c = P(-0.62, 0.3, 0), m = [(a[0] + c[0]) / 2, c[1] - 1]; ctx.setLineDash([2, 1.4]); pen([a, m, c], '#6d737c', 1.5); ctx.setLineDash([]); oval(a[0], a[1], 1.6, 1.6, '#8b919b', 0.9); }
  trough(-1.61, 0.12, 0.3, 0.5, 5, era === 5 ? S : '#8f6238', '#5a2a22', era === 5);
  if (kind === 'tamebear') for (const [x, y] of [[-1.5, 0.24], [-1.44, 0.46]]) { const p = P(x, y, 6.6); shape([[p[0] + 4, p[1]], [p[0] + 8, p[1] - 3], [p[0] + 7.4, p[1] + 2.2]], '#7f9fb2', null, 1); oval(p[0], p[1], 5.4, 2.6, '#8fb0c2', 1.3); oval(p[0] - 0.6, p[1] + 0.8, 3.4, 1, '#dfe9ec'); oval(p[0] - 3.4, p[1] - 0.6, 0.6, 0.6, '#1d1a1c'); }   // urso: peixe
  else for (const [x, y, c] of [[-1.49, 0.26, '#a63a30'], [-1.44, 0.44, '#b8493c']]) { const p = P(x, y, 6.4); oval(p[0], p[1], 5, 3.2, c, 1.3); oval(p[0] - 1.4, p[1] - 0.9, 2, 1, '#e28a78'); beam([[p[0] + 4, p[1] - 0.6], [p[0] + 7.4, p[1] - 2.6]], 1.3, '#f1e8d2'); }
}
// ---------- o que o tratador montou no pátio para a espécie guardada; vazia, pátio padrão ----------
const kindOf = b => (b.pen || [])[0], none = () => {};
// Tronco grosso todo arranhado
function clawed(x, y) {
  lathe(x, y, [[0, 0.16], [4, 0.125], [23, 0.115]], '#7a5334', M => { for (let s = -M.a; s < M.a; s += 2.2) pen([M(s, 0), M(s + 0.4, 23)], 'rgba(40,22,12,.45)', 0.7); for (const [u, h] of [[-1.6, 16], [1.6, 10]]) for (const d of [-1.4, 0, 1.4]) pen([M(u + d - 0.8, h), M(u + d + 0.8, h - 5.4)], '#e8c08a', 1.1); }, 1.6);
  lid(x, y, 0.115, 23, '#d6a86c', 1.3); const p = P(x, y, 23); oval(p[0], p[1], 1.6, 1, '#b07f48');
}
const slab = (x, y, rx, ry, h, c) => { shape([...Array.from({ length: 13 }, (_, i) => { const a = -0.25 * Math.PI + i / 12 * Math.PI; return P(x + Math.cos(a) * rx, y + Math.sin(a) * ry, 0); }), ...Array.from({ length: 13 }, (_, i) => { const a = 0.75 * Math.PI - i / 12 * Math.PI; return P(x + Math.cos(a) * rx * 0.93, y + Math.sin(a) * ry * 0.93, h); })], tone(c, 0.78), null, 1.6); shape(disc(x, y, rx * 0.93, ry * 0.93, h), c, () => { if (near) for (const [u, v, q] of [[-0.4, 0.1, 0.5], [0.15, -0.35, 0.4]]) pen([P(x + u * rx, y + v * ry, h), P(x + (u + q) * rx, y + (v + 0.2) * ry, h)], 'rgba(60,44,34,.4)', 0.9); }, 1.5); };
const disc = (x, y, rx, ry, h) => Array.from({ length: 24 }, (_, i) => { const a = i / 12 * Math.PI, k = 1 + 0.06 * Math.sin(a * 3 + 1); return P(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k, h); });
const bone = (x, y, k) => { const [a, b] = P(x, y, 1), q = [[a - 3.4, b + k], [a + 3.4, b - k]]; for (const [w, c] of [[3.4, OUT], [1.8, '#f1e8d2']]) { pen(q, c, w); for (const p of q) for (const d of [-0.9, 0.9]) oval(p[0], p[1] + d, w * 0.55, w * 0.5, c); } };
const HABITAT = {
  // Urso: colmeia num toco e toras para rolar
  tamebear() {
    stump(1.32, 0.42, 7, 8, '#8a5f38'); const [x, y] = P(1.32, 0.42, 7);
    for (const [h, r] of [[1.6, 6.4], [5, 6], [8.2, 4.8], [11, 3]]) oval(x, y - h, r, 2.7, '#dba63f', 1.4);
    for (const [h, r] of [[2.2, 4], [5.6, 3.6], [8.8, 2.6]]) oval(x - 1.4, y - h, r * 0.55, 0.8, '#f3cf78');
    oval(x + 0.4, y - 3, 1.5, 1.5, '#3a2214'); if (near) for (const [u, v] of [[-9, -9], [8, -13], [10, -4]]) { oval(x + u, y + v, 1.2, 1, '#f0b428', 0.8); }
    for (const [d, h] of [[0, 2.6], [0.19, 2.6], [0.095, 6.6]]) { const a = P(0.2, 0.84 + d, h), c = P(0.78, 0.84 + d, h); beam([a, c], 5, '#8d6239'); oval(a[0], a[1], 2, 2.6, '#d6a86c', 1.1); oval(a[0], a[1], 0.9, 1.2, '#b07f48'); }
  },
  // Leão: laje de pedra para tomar sol e ossos
  tamelion() {
    slab(0.8, 0.84, 0.42, 0.36, 4.4, '#b9a27c'); slab(0.88, 0.76, 0.27, 0.23, 9.4, '#cbb48c');
    bone(0.02, 0.6, 1.2); bone(0.2, 0.62, -1); bone(1.4, 0.1, 1);
  },
  // Tigre: tanque de banho e touceira de bambu
  tametiger() {
    bamboo(1.42, 0.22);
    shape(disc(0.5, 0.86, 0.55, 0.44, 0), '#9b9384', null, 1.7); shape(disc(0.5, 0.86, 0.55, 0.44, 2.4), '#c3bbaa', null, 1.3);
    shape(disc(0.5, 0.86, 0.43, 0.33, 2.4), WATER, () => { for (const [u, v, w] of [[-0.16, 0.02, 0.2], [0.06, -0.1, 0.16], [0.08, 0.14, 0.14]]) pen([P(0.5 + u, 0.86 + v, 2), P(0.5 + u + w, 0.86 + v - w * 0.7, 2)], '#a8dbef', 1.2); }, 1.2);
  },
  // Pantera: árvore seca com a carne pendurada e um estrado alto
  tamepanther() {
    const B = '#6d5140', Q = (u, h) => { const p = P(1.34, -0.02, h); return [p[0] + u, p[1]]; }, limb = (pts, w) => { ctx.lineJoin = ctx.lineCap = 'round'; pen(pts, OUT, w + 2); pen(pts, B, w); pen(pts.map(p => [p[0] - w * 0.22, p[1]]), tone(B, 1.25), w * 0.25); };
    limb([Q(0, 18), Q(8, 25), Q(15, 26)], 2.6); limb([Q(0, 24), Q(-6, 31), Q(-7, 38)], 2.2); limb([Q(7, 25), Q(9, 33)], 1.5); limb([Q(0, 0), Q(0.6, 12), Q(-0.6, 24), Q(-2, 36)], 4.6);
    const r = Q(12.6, 25.4), m = Q(12.6, 17.6); pen([r, m], '#dcc590', 1.1); oval(m[0], m[1] + 1.6, 2.7, 3.8, '#a63a30', 1.2); oval(m[0] - 0.8, m[1] + 0.6, 0.9, 1.4, '#e28a78');
    for (const [x, y] of [[0.2, 1.1], [0.78, 0.72], [0.78, 1.1]]) beam([P(x, y, 0), P(x, y, 7)], 2, BEAM);
    for (const M of [face('R', 0.66, 1.16, 0.84), face('L', 0.14, 0.84, 1.16)]) wallFace(M, 7, 9.4, '#a97b4a', () => {}, 1.4);
    shape([P(0.14, 0.66, 9.4), P(0.84, 0.66, 9.4), P(0.84, 1.16, 9.4), P(0.14, 1.16, 9.4)], '#c49259', () => { for (const t of [0.79, 0.91, 1.03]) pen([P(0.14, t, 9.4), P(0.84, t, 9.4)], 'rgba(60,32,16,.5)', 0.8); }, 1.5);
  },
};
function bamboo(x, y) {
  for (const [u, k, h] of [[-5, -3, 23], [4.6, 2.6, 25], [-1.6, -0.8, 30], [1.8, 1.4, 21]]) {
    const a = P(x, y), p = [a[0] + u, a[1] + Math.abs(u) * 0.2], q = [p[0] + k, p[1] - h]; beam([p, q], 1.8, '#7fae45');
    for (let i = 1; i < 5; i++) { const t = i / 5, c = [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; pen([[c[0] - 1.2, c[1]], [c[0] + 1.2, c[1]]], '#cfe08e', 0.8); }
    for (const [d, e] of [[-6, 1.4], [6, 0.6], [-4.4, -4], [4, -4.6]]) shape([q, [q[0] + d * 0.5, q[1] + e * 0.5 - 1.5], [q[0] + d, q[1] + e], [q[0] + d * 0.45, q[1] + e * 0.5 + 0.9]], d < 0 ? '#8cc152' : '#6aa03c', null, 0.9);
  }
}
// Jaula: arco gradeado com um par de olhos no escuro
function cage(M, s, w, h, S, trim, eyes) {
  shape(arch(M, s, w + 6, 0, h + 3.4), tone(S, 1.15), () => { if (near) for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; pen([M(s + Math.cos(a) * w * 0.4, h - w / 2 + Math.sin(a) * w * 0.4), M(s + Math.cos(a) * w, h - w / 2 + Math.sin(a) * w)], 'rgba(42,27,19,.45)', 0.7); } }, 1.6);
  if (trim) shape(arch(M, s, w + 1.8, 0, h + 1), trim, null, 0.9);
  shape(arch(M, s, w, 0, h), '#17110f', () => {
    trace([M(s - w, 0), M(s + w, 0), M(s + w, 2.6), M(s - w, 2.6)]); ctx.fillStyle = '#7d6233'; ctx.fill();
    if (eyes != null) for (const d of [-1.3, 1.3]) { const p = M(s + eyes + d, 10); oval(p[0], p[1], 0.9, 1.1, '#ffc83d'); }
    for (let i = -3; i <= 3; i++) { const x = s + i * w / 6.6; pen([M(x, 0), M(x, h)], OUT, 2.1); pen([M(x, 0), M(x, h)], '#8b919b', 1.1); }
    for (const y of [h * 0.3, h * 0.66]) { pen([M(s - w / 2, y), M(s + w / 2, y)], OUT, 2.3); pen([M(s - w / 2, y), M(s + w / 2, y)], '#8b919b', 1.2); }
  }, 1.3);
}
// Torre redonda do tratador, na ponta esquerda da casa; porta, janela e estandarte no mesmo eixo
function keeper({ team, dark, clock }, x, y, r, T, era) {
  const S = stoneOf(era), rich = era === 5, F = tone(S, 1.17), g = { frame: F, glass: rich ? '#3a5fa6' : '#2b3350', cross: false }, c = M => M.at('L') * 0.62;
  const M = lathe(x, y, [[0, r + 0.07], [6, r + 0.01], [T, r - 0.03]], S, M => { stones(M, -M.a, M.a, 0, T); ring(M, 6, F, 2.2); if (rich) ring(M, 33, GOLD, 1.6); under(M, -M.a, M.a, T, 8, 0.36); });
  door(M, c(M), 9, 14.6, { trim: rich ? GOLD : undefined }); windowAt(M, c(M), 4.4, 21.4, rich ? 30 : 28, g); cloth(M, c(M), T - 6, 8.4, rich ? 22 : 16, team, dark, rich);
  const p = cone(x, y, r, T + 1, rich ? 36 : 30, SLATE, { size: 5.4, row: 4.6, rim: rich ? GOLD : undefined }); ball([p[0], p[1] - 1], 2, rich ? GOLD : '#c6ccd3');
}
const DX0 = -1.05, DX1 = 1.86, DY0 = -1.84, DY1 = -0.72;
// IV: casa de três jaulas
function stoneDen(o, S) {
  const { b, team, dark } = o, F = tone(S, 1.17), x0 = DX0, x1 = DX1, y0 = DY0, y1 = DY1, h = 33, H = 22; front(b, x0, y0, x1, y1, h);
  const [L, Rr] = body(x0, x1, y0, y1, 0, h, S, M => stones(M, 0, M.len, 0, h), 6), m = L.len / 2;
  for (const t of [0.28, 0.72]) windowAt(Rr, Rr.len * t, 5.4, 11, 20, { frame: F });
  for (const k of [-1, 0, 1]) cage(L, m + k * 33.4, 17, 20, S, null, k ? 0 : null); for (const k of [-1, 1]) cloth(L, m + k * 16.7, 23.6, 6.6, 14, team, dark);
  const rf = gableRoof({ a0: x0 + 0.08, a1: x1, b0: y0, b1: y1, h, H, over: 0.12, sag: 1.1, up: 1.5, c: SLATE, thick: 2.8, board: boardOf(4), kind: { size: 6, row: 5 }, gable: gableOf(4, h, H, 22) }); crest(rf, 4, team);
}
// V: a jaula do meio cresce num corpo avançado, com oitão
function palaceDen(o, S) {
  const { b, team } = o, F = tone(S, 1.2), x0 = DX0, x1 = DX1, y0 = DY0, y1 = DY1, h = 37, H = 21, xm = (x0 + x1) / 2; front(b, x0, y0, x1, y1, h);
  const [L, Rr] = body(x0, x1, y0, y1, 0, h, S, M => { stones(M, 0, M.len, 0, h); pen([M(0, 28.4), M(M.len, 28.4)], GOLD, 1.6); }, 6), m = L.len / 2;
  for (const t of [0.28, 0.72]) windowAt(Rr, Rr.len * t, 5.4, 11, 21, { frame: F, glass: '#3a5fa6' });
  for (const k of [-1, 1]) cage(L, m + k * 35.4, 17.6, 20, S, GOLD, 0);
  const rf = gableRoof({ a0: x0 + 0.08, a1: x1, b0: y0, b1: y1, h, H, over: 0.1, sag: 0.9, up: 1.1, c: SLATE, thick: 2.8, board: boardOf(5), kind: { size: 6, row: 5 }, gable: gableOf(5, h, H, 21) }); crest(rf, 5, team);
  const w = 0.44, yf = y1 + 0.16, t = 41, C = body(xm - w, xm + w, y1, yf, 0, t, S, M => { stones(M, 0, M.len, 0, t); pen([M(0, 34.6), M(M.len, 34.6)], GOLD, 1.6); }, 4)[0]; cage(C, C.len / 2, 19, 25, S, GOLD, 0);
  const r2 = gableRoof({ axis: 'y', a0: y1, a1: yf, b0: xm - w, b1: xm + w, h: t, H: 15, over: 0.08, sag: 0.3, up: 0.5, into: rf.at, c: SLATE, thick: 2.4, board: F, kind: { size: 5.2, row: 4.4 }, gable: { c: S, paint: G => { const p = G(0, t + 5); oval(p[0], p[1], 3.4, 3.6, GOLD, 1.1); oval(p[0], p[1], 2, 2.2, team, 0.7); } } }); ridge(r2, tone(SLATE, 1.2), 2.2); ball([r2.tip[0], r2.tip[1] - 1.6], 1.9);
}
// Frente da arena: o muro curvo dos dois lados do portão de ferro
function arenaFront({ team, dark, clock }, era) {
  const S = stoneOf(era), rich = era === 5, f = RING.filter(isFront), gate = p => p[3] > 0.99 && Math.abs(p[0]) < GAP, i = f.findIndex(gate), j = f.length - 1 - [...f].reverse().findIndex(gate);
  const end = x => [x, AR, 0, 1]; curved([RING[RING.indexOf(f[0]) - 1], ...f.slice(0, i), end(-GAP)], S, 10);   // começa no último ponto do fundo: sem fresta na emenda
  // portão de duas folhas, de face a face dos pilares, sobre uma soleira de pedra
  const e = GAP - 0.16, A = (x, h) => P(x, AR, h), top = x => 15 + 4.5 * Math.cos(x / e * Math.PI / 2);
  const leaf = () => {
    for (let k = -5; k <= 5; k++) { const x = k * e / 5.5; beam([A(x, 2.4), A(x, top(x))], 1.1, IRON); const p = A(x, top(x) + 1); shape([[p[0] - 1.4, p[1] + 1.6], [p[0], p[1] - 2.2], [p[0] + 1.4, p[1] + 1.6]], rich ? GOLD : '#565b66', null, 0.8); }
    for (const h of [3.6, 12.6]) beam([A(-e, h), A(e, h)], 1.7, '#454953'); for (const x of [-e + 0.03, 0, e - 0.03]) beam([A(x, 2.2), A(x, x ? 15 : 19.6)], 1.9, '#454953');
  };
  for (const x of [-GAP, GAP]) { if (x > 0) { block(-e, AR - 0.13, 2 * e, 0.26, 0, 1.8, tone(S, 1.06)); leaf(); } plinth(x, AR, 0.16, 24, S, rich ? GOLD : '#c6ccd3'); const M = face('L', x - 0.16, x + 0.16, AR + 0.16); cloth(M, M.len / 2, 21, 6, 13, team, dark, rich); }
  curved([end(GAP + 0.16), ...f.slice(j + 1).filter(p => p[0] > GAP + 0.18)], S, 10);   // sai do pilar para cá: por cima dele
}
