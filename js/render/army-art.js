// =====================================================================
// QUARTEL, CAMPO DE ARQUEIROS (Eras II a V) E ESTÁBULO (Eras III a V), com as peças de build-kit.js
//   Quartel: salão comprido com pórtico no meio; na frente, lanças no cavalete e poste de treino
//   Campo de arqueiros: casa de oitão com o alvo do time, galeria aberta com os arcos e três alvos
//   Estábulo: celeiro de portão largo, baias com os cavalos na janela e cercado com feno e cocho
// A forma diz a função, o material diz a era.
// =====================================================================
import { ctx } from './draw.js';
import { roofTeam, BEAM, GOLD, GRAY, HONEY, LOGS, PLASTER, WARM, EDGE_PX, OUT, P, R, arch, ball, barrel, beam, bush, cloth, cone, corbels, face, gableRoof, gateAt, lathe, lerp, lit, near, oval, pen, pennant, scene, shape, slit, soil, standard, stones, tone, trace, under, wallFace, windowAt } from './build-kit.js';
import { BOARD, PLANK, barnDoor, door, footing, front, kit, lash, planks, ridge, timber } from './homes-art.js';
import { ring, roofOf } from './works-art.js';
import { paving, stoneOf } from './trade-art.js';

export const STEEL = '#c9d0d8';
export const ground = era => { if (era === 2) soil(1.5, { fade: 0.8 }); else if (era === 3) soil(1.5, { c: '#8a7a58', fade: 0.8 }); else paving(1.42, era); };
export const glassOf = era => ({ frame: era >= 4 ? tone(stoneOf(era), 1.15) : tone(BEAM, 1.1), glass: era === 5 ? '#3a5fa6' : era === 3 ? '#f2c766' : '#2b3350', cross: era >= 3, tip: era < 4 ? 0.7 : 1.2 });
export const wallOf = era => era === 2 ? PLANK : era === 3 ? PLASTER : stoneOf(era);
export const boardOf = era => era === 2 ? BOARD : era === 5 ? '#8a6b3c' : BEAM;
// Parede da era: tábuas, enxaimel sobre alicerce de pedra ou pedra
export function dress(M, h, era, bays) {
  if (era === 2) planks(M, 0, h, 4);
  else if (era === 3) { shape([M(0, 0), M(M.len, 0), M(M.len, 5), M(0, 5)], tone(WARM, lit(M.side)), () => stones(M, 0, M.len, 0, 5, { row: 5, block: 8 }), 1.2); timber(M, 5, h, bays); }
  else { stones(M, 0, M.len, 0, h); if (era === 5) { pen([M(0, 3.4), M(M.len, 3.4)], tone(stoneOf(5), 1.2), 2); pen([M(0, 1.8), M(M.len, 1.8)], 'rgba(60,40,30,.35)', 0.8); } }
}
// Oitão da era
export const gableOf = (era, h, H, w, extra) => ({ c: wallOf(era), paint: G => {
  if (era === 2) for (let s = -w; s <= w; s += 4) pen([G(s, h - 2), G(s, h + H)], 'rgba(44,22,12,.5)', 0.8);
  else if (era === 3) { beam([G(0, h), G(0, h + H)], 1.7, BEAM); for (const d of [-1, 1]) beam([G(d * w * 0.55, h), G(0, h + H * 0.72)], 1.6, BEAM); } else stones(G, -w, w, h, h + H);
  beam([G(-w, h + 0.6), G(w, h + 0.6)], 2.2, era >= 4 ? tone(stoneOf(era), 1.15) : BEAM); extra && extra(G);
} });
export function crest(rf, era, team, w = 2.4) {
  if (era === 2) { ridge(rf, roofTeam(team), 3.2); lash(rf); return; }
  ridge(rf, tone(roofOf(era), era === 3 ? 1.14 : 1.2), w); for (const p of [rf.tip, rf.tail]) ball([p[0], p[1] - 1.6], 1.7, era === 4 ? '#c6ccd3' : GOLD);
}
// Escudo redondo pendurado na parede
export function shield(M, s, h, r, team) {
  const o = q => Array.from({ length: 16 }, (_, i) => M(s + Math.cos(i * Math.PI / 8) * q, h + Math.sin(i * Math.PI / 8) * q));
  shape(o(r), '#8a5f3a', null, 1.5); shape(o(r * 0.8), team, () => pen([M(s, h - r), M(s, h + r)], '#f3ead2', r * 0.4), 0.8); const p = M(s, h); oval(p[0], p[1], r * 0.28, r * 0.3, '#d8dde3', 0.9);
}
export const disc = (x, y, h, r, d = 0) => Array.from({ length: 20 }, (_, i) => P(x + Math.cos(i * Math.PI / 10) * r / EDGE_PX, y + d, h + Math.sin(i * Math.PI / 10) * r));

// ================================================================ QUARTEL
export const drawBarracksArt = (b, era) => scene(b, () => barracks(kit(b), era));
function barracks({ b, team, dark, clock }, era) {
  ground(era);
  const x0 = -1.2, x1 = 1.2, y0 = -1.22, y1 = -0.02, h = [0, 0, 29, 31, 33, 42][era], H = [0, 0, 21, 23, 24, 24][era], W = glassOf(era), S = stoneOf(era), S2 = wallOf(era);
  front(b, x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, h);
  const Rr = face('R', y0, y1, x1), L = face('L', x0, x1, y1), m = L.len / 2;
  wallFace(Rr, 0, h, S2, () => { dress(Rr, h, era, 3); under(Rr, 0, Rr.len, h, 6, 0.34); });
  for (const t of [1 / 6, 0.5, 5 / 6]) { windowAt(Rr, Rr.len * t, 5, 9, 16, W); if (era === 5) windowAt(Rr, Rr.len * t, 5, 23, 30, W); }
  wallFace(L, 0, h, S2, () => { dress(L, h, era, 8); under(L, 0, L.len, h, 8, 0.36); });
  for (const k of [-1, 1]) {   // de cada lado do pórtico: janela e escudo ou estandarte (na Era V, as torres levam o estandarte e a janela fica na ala)
    if (era === 5) { for (const y of [9, 22]) windowAt(L, m + k * 38.4, 3.8, y, y + 7, W); continue; }
    windowAt(L, m + k * 25, 5.4, 9, 16, W);
    if (era < 4) shield(L, m + k * 35.4, 12.5, 4.2, team); else cloth(L, m + k * 35, 20.5, 7.4, 14, team, dark);
  }
  if (era === 5) { gateAt(L, m - 0.6, 9, 15.5, { stone: S, wood: '#7d4a2a', trim: GOLD }); windowAt(L, m - 0.6, 4.8, 23, 30, W); }
  if (era === 2) footing(x0, x1, y0, y1, 13);
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H, over: 0.15, sag: era === 2 ? 2 : 1.4, up: era === 2 ? 3 : 2, c: roofOf(era), thick: 2.8, board: boardOf(era), kind: { size: 5.8, row: 4.8 }, gable: gableOf(era, h, H, 24) });
  crest(rf, era, team);
  // Era V: duas torres de portaria saindo da parede, uma de cada lado do portão
  if (era === 5) for (const x of [-0.62, 0.62]) turret(x, y1, h, rf.at, team, dark); else porch(b, era, y1, h, rf, team);
  if (era === 2 || (era === 3 && b.icon)) pennant([rf.ridge[8][0], rf.ridge[8][1]], 14, 18, team, dark, false, clock);
  spears(-1.18, -0.54, 1.1, era); post(0.88, 1.14, team, era);
  if (era === 3 && !b.icon) standard(-1.2, 1.36, 46, { team, dark }, false, 10, 20);
}
// Pórtico das Eras II a IV
function porch(b, era, y1, h, rf, team) {
  const W = glassOf(era), S = stoneOf(era), S2 = wallOf(era);
  // pórtico no meio, com a porta: nasce da parede e do telhado grande
  const px = 0.27, py = y1 + 0.18, ph = h - 1, pH = 14, gh = ph - 7.5, F = face('L', -px, px, py), G = face('R', y1, py, px);
  wallFace(G, 0, gh, S2, () => { dress(G, gh, era, 1); under(G, 0, G.len, gh, 5, 0.34); });   // o lado para embaixo do beiral grande
  wallFace(F, 0, ph, S2, () => dress(F, ph, era, 2));
  if (era >= 4) { gateAt(F, F.len / 2, 10.5, 17, { stone: S, wood: '#7d4a2a' }); } else door(F, F.len / 2, 11, 17, { frame: tone(BEAM, 1.1), trim: era === 3 ? team : undefined });
  const pr = gableRoof({ axis: 'y', a0: y1, a1: py, b0: -px, b1: px, h: ph, H: pH, over: 0.09, sag: 0.4, up: 0.8, into: rf.at, both: true, c: roofOf(era), thick: 2.4, board: boardOf(era), kind: { size: 5, row: 4.2 },
    gable: gableOf(era, ph, pH, 11, K => { if (era === 4) { const p = K(0, ph + 4.6); oval(p[0], p[1], 2.6, 3, tone(S, 1.2), 1); oval(p[0], p[1], 1.4, 1.7, '#2b3350'); } }) });
  if (era === 2) ridge(pr, roofTeam(team), 2.6); else { ridge(pr, tone(roofOf(era), 1.18), 2.2); ball([pr.tip[0], pr.tip[1] - 1.4], 1.6, era === 4 ? '#c6ccd3' : GOLD); }
}
// Torre da Era V, metade dentro da parede: a parede, o beiral e o telhado passam na frente dela do lado de trás
function turret(X, y1, h, at, team, dark) {
  const r = 0.2, Y = y1 + 0.05, top = h + 21, over = 0.15, f = Math.sign(P(1, 0)[0]), k = tone(HONEY, 1.2), x = y => X + Math.sqrt(Math.max(0, r * r - (y - Y) ** 2));
  const a = P(x(y1), y1), e = P(x(y1 + over), y1 + over, h - 3), line = [];
  for (let i = 0; i <= 12; i++) {   // encontro com o telhado: da ponta do beiral até a lateral da torre
    const y = lerp(y1 + over, Y - r * Math.SQRT1_2, i / 12); let lo = h - 3, hi = h + 30; for (let n = 0; n < 14; n++) { const q = (lo + hi) / 2; at(q) > y ? lo = q : hi = q; } line.push(P(x(y), y, lo));
  }
  const u = P(x(y1), y1 + over, h - 5.8), seam = [a, [a[0], u[1]], [e[0], e[1] + 2.8], e, ...line], z = seam[seam.length - 1];
  const [cx, cy] = P(X, Y), w = r * EDGE_PX * 1.262; for (const [t, q] of [[6, 0.13], [3, 0.18]]) { pen([[cx - f * w, cy], [cx - f * w, cy - h - 8]], `rgba(40,24,20,${q})`, t); pen([...seam, [z[0], z[1] - 4]], `rgba(40,24,20,${q})`, t + 2); }
  ctx.save(); trace([...seam, [z[0] + 12 * f, z[1]], [z[0] + 12 * f, z[1] - 90], [a[0] - 90 * f, z[1] - 90], [a[0] - 90 * f, a[1] + 40], [a[0], a[1] + 40]]); ctx.clip();
  const M = lathe(X, Y, [[0, r * 1.05], [3.4, r * 1.05], [3.8, r], [top - 7, r], [top - 4, r * 1.16], [top, r * 1.16]], HONEY, m => {
    stones(m, -m.a, m.a, 4, top - 7); ring(m, 3.4, k, 2); ring(m, h + 3, k, 2); ring(m, top - 4, GOLD, 1.2); under(m, -m.a, m.a, top, 4, 0.3);
  });
  windowAt(M, 0, 4.8, h + 7, h + 14, glassOf(5)); cloth(M, 0, h - 9.5, 5.6, 16, team, dark, true);
  ball(cone(X, Y, r * 1.16, top, 21, roofOf(5), { size: 5.2, row: 4.4, rim: GOLD }), 1.7, GOLD); ctx.restore(); pen(seam, OUT, 1.5);
}
// Cavalete com lanças em pé
export function spears(x0, x1, y, era) {
  const wood = era >= 4 ? '#6e4a2c' : LOGS;
  for (const x of [x0, x1]) { beam([P(x, y - 0.12), P(x, y, 13)], 1.9, wood); beam([P(x, y + 0.12), P(x, y, 13)], 1.9, wood); }
  beam([P(x0 - 0.05, y, 4), P(x1 + 0.05, y, 4)], 1.7, wood);
  for (let i = 0; i < 5; i++) {
    const x = lerp(x0 + 0.08, x1 - 0.08, i / 4), a = P(x, y + 0.09), c = P(x, y - 0.03, 26); beam([a, c], 1.1, '#b98a55');
    shape([[c[0], c[1] - 6], [c[0] + 1.9, c[1] - 1.6], [c[0], c[1] + 1], [c[0] - 1.9, c[1] - 1.6]], STEEL, () => pen([[c[0] - 0.4, c[1] - 5], [c[0] - 0.4, c[1]]], '#f4f7fa', 0.7), 1);
  }
  beam([P(x0 - 0.05, y, 13), P(x1 + 0.05, y, 13)], 2, wood);
}
// Poste de treino: tronco enrolado em corda, com escudo, e a mesa de espadas ao lado
export function post(x, y, team, era, rack = true) {
  beam([P(x, y), P(x, y, 21)], 4.4, LOGS); for (const h of [15, 17, 19]) pen([[P(x, y, h)[0] - 2.4, P(x, y, h)[1] - 0.6], [P(x, y, h)[0] + 2.4, P(x, y, h)[1] + 0.6]], '#dcc08a', 1.3);
  shape(disc(x, y + 0.09, 9, 5.4), '#8a5f3a', null, 1.6); shape(disc(x, y + 0.1, 9, 4.3), team, () => { pen([P(x, y + 0.1, 4), P(x, y + 0.1, 14)], '#f3ead2', 1.5); pen([P(x - 0.14, y + 0.1, 9), P(x + 0.14, y + 0.1, 9)], '#f3ead2', 1.5); }, 0.9); const p = P(x, y + 0.1, 9); oval(p[0], p[1], 1.3, 1.4, '#d8dde3', 0.9);
  if (!rack) return;   // espadas fincadas num cepo
  const cx = x + 0.3, cy = y - 0.18; lathe(cx, cy, [[0, 0.13], [6, 0.12]], LOGS, null, 1.5); const [a, c] = P(cx, cy, 6); oval(a, c, 5.2, 2.7, '#d9b27c', 1.2);
  for (const d of [-2.2, 2]) { pen([[a + d, c], [a + d * 1.6, c - 11]], OUT, 2.8); pen([[a + d, c], [a + d * 1.6, c - 9]], STEEL, 1.6); pen([[a + d * 1.5 - 2.2, c - 9], [a + d * 1.5 + 2.2, c - 9]], era === 5 ? GOLD : '#6b4a2a', 1.5); }
}

// ================================================================ CAMPO DE ARQUEIROS
export const drawArcheryArt = (b, era) => scene(b, () => archery(kit(b), era));
function archery({ b, team, dark, clock }, era) {
  soil(1.5, { c: era === 2 ? '#80663f' : '#8a7a58', fade: 0.8 });
  const x0 = -1.22, x1 = -0.3, y0 = -1.22, y1 = -0.08, h = [0, 0, 30, 32, 34, 40][era], H = [0, 0, 19, 20, 20, 21][era], W = glassOf(era), S = stoneOf(era), c = wallOf(era);
  front(b, x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, h);
  const Rr = face('R', y0, y1, x1), L = face('L', x0, x1, y1), m = L.len / 2;
  wallFace(Rr, 0, h, c, () => { dress(Rr, h, era, 3); under(Rr, 0, Rr.len, h, 8, 0.36); });
  gallery(x1, 1.24, y0 + 0.04, -0.46, era);
  wallFace(L, 0, h, c, () => dress(L, h, era, 3));
  if (era >= 4) gateAt(L, m, 9.4, 15, { stone: S, wood: '#7d4a2a', trim: era === 5 ? GOLD : undefined }); else door(L, m, 9.6, 15, { frame: tone(BEAM, 1.1), trim: era === 3 ? team : undefined });
  for (const k of [-1, 1]) if (era < 4) windowAt(L, m + k * 11.6, 3.8, 8, 14, W); else cloth(L, m + k * 12, era === 5 ? 28 : 25, 6, era === 5 ? 17 : 14, team, dark, era === 5);
  // o alvo do time em cima da porta
  const eh = [0, 0, 23.6, 25.6, 26, 29][era], er = [0, 0, 4, 4.4, 4.6, 5.4][era], o = q => Array.from({ length: 18 }, (_, i) => L(m + Math.cos(i * Math.PI / 9) * q, eh + Math.sin(i * Math.PI / 9) * q));
  shape(o(er), era === 5 ? GOLD : '#8a5f3a', null, 1.4); shape(o(er * 0.8), '#f3ead2', null, 0.7); shape(o(er * 0.54), team, null, 0); shape(o(er * 0.22), '#f3ead2', null, 0);
  const rf = gableRoof({ axis: 'y', a0: y0, a1: y1, b0: x0, b1: x1, h, H, over: 0.14, sag: era === 2 ? 1.6 : 1.2, up: era === 2 ? 2.6 : 1.8, c: roofOf(era), thick: 2.7, board: boardOf(era), kind: { size: 5.6, row: 4.6 },
    gable: gableOf(era, h, H, 17) });
  crest(rf, era, team); if (era === 2 || (era === 3 && b.icon)) pennant([rf.ridge[5][0], rf.ridge[5][1]], 13, 17, team, dark, false, clock);
  if (era === 3 && !b.icon) standard(-1.32, 0.34, 46, { team, dark }, false, 10, 20);
  quiver(0.68, -0.26); bales(1.14, 0.4);
  for (const [x, n] of [[-0.98, 2], [-0.2, 3], [0.58, 1]]) target(x, 0.86, n, team);
  ;
}
// Galeria aberta, encostada na casa: esteios, parede do fundo com os arcos pendurados
function gallery(x0, x1, y0, y1, era) {
  const h = era === 5 ? 25 : 23, H = 9, S = stoneOf(era), B = face('L', x0, x1, y0 + 0.05), post = era === 2 ? LOGS : tone(BEAM, 1.2);
  wallFace(B, 0, h, wallOf(era), () => dress(B, h, era, 4), 1.6);
  const pole = (x, y, cap = 0.12) => {
    if (era < 4) { if (era === 3) lathe(x, y, [[0, 0.1], [4, 0.09]], WARM, null, 1.5); beam([P(x, y, era === 3 ? 4 : 0), P(x, y, h - (cap < 0.1 ? 4 : 0))], 3.4, post); return; }
    lathe(x, y, [[0, 0.12], [3, 0.09], [h - 5, 0.085], [h - 2, cap], [h, cap]], S, m => { stones(m, -m.a, m.a, 3, h - 4, { row: 5, block: 6 }); if (era === 5 && cap > 0.1) ring(m, h - 3.4, GOLD, 1); }, 1.6);
  };
  pole(x1 - 0.05, y0 + 0.06, 0.08);   // o de trás fica por baixo do telhado
  // bancada com feixes de flechas
  const T = face('L', x0 + 0.04, x1 - 0.16, y1 - 0.16), TR = face('R', y0 + 0.3, y1 - 0.16, x1 - 0.16); for (const M of [TR, T]) wallFace(M, 0, 7, era < 4 ? '#a2703f' : S, () => era < 4 ? planks(M, 0, 7, 2.6) : stones(M, 0, M.len, 0, 7, { row: 3.6, block: 8 }), 1.5);
  shape([P(x0 + 0.04, y0 + 0.3, 7), P(x1 - 0.13, y0 + 0.3, 7), P(x1 - 0.13, y1 - 0.13, 7), P(x0 + 0.04, y1 - 0.13, 7)], '#c08c56', null, 1.4);
  for (let i = 0; i < 3; i++) { const s = T.len * (0.2 + i * 0.3); for (let k = -2; k <= 2; k++) { pen([T(s + k * 1.2, 7), T(s + k * 1.6, 15)], '#8a6236', 0.9); const p = T(s + k * 1.6, 15.4); oval(p[0], p[1], 1, 1.6, k % 2 ? '#f3ead2' : '#c8402f', 0.7); } beam([T(s - 2.6, 10), T(s + 2.6, 10)], 1.3, '#6b4a2a'); }
  for (let i = 1; i <= 3; i++) pole(lerp(x0, x1, i / 3), y1);
  const rf = gableRoof({ a0: x0 + 0.1, a1: x1, b0: y0, b1: y1, h, H, over: 0.1, sag: 0.8, up: 1, c: roofOf(era), thick: 2.5, board: boardOf(era), kind: { size: 5.2, row: 4.2 }, gable: gableOf(era, h, H, 14) });
  ridge(rf, tone(roofOf(era), 1.16), 2.2); if (era > 2) ball([rf.tip[0], rf.tip[1] - 1.4], 1.5, era === 4 ? '#c6ccd3' : GOLD);
}
// Alvo de palha no cavalete, com flechas fincadas
function target(x, y, n, team) {
  beam([P(x, y - 0.3), P(x, y - 0.04, 21)], 1.9, LOGS);
  for (const u of [-0.2, 0.2]) beam([P(x + u, y), P(x + u * 0.25, y, 23)], 2.1, LOGS);
  const h = 14; shape(disc(x, y - 0.02, h, 8.2), '#a88242', null, 1.6); shape(disc(x, y + 0.06, h, 8.2), '#dcb866', () => { if (near) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; pen([P(x + Math.cos(a) * 0.17, y + 0.06, h + Math.sin(a) * 6.1), P(x + Math.cos(a) * 0.22, y + 0.06, h + Math.sin(a) * 8)], 'rgba(110,74,24,.6)', 0.8); } }, 1.6);
  for (const [r, c] of [[6, '#f3ead2'], [4.3, team], [2.7, '#f3ead2'], [1.2, '#e9b93a']]) shape(disc(x, y + 0.065, h, r), c, null, r === 6 ? 0.8 : 0);
  for (const [u, v] of [[0.04, 1.5], [-0.09, -2.2], [0.1, -3.6]].slice(0, n)) { const a = P(x + u, y + 0.07, h + v), c = P(x + u, y + 0.3, h + v + 2.6); pen([a, c], OUT, 1.9); pen([a, c], '#c99a5c', 0.9); oval(c[0], c[1], 1.3, 1.1, '#f3ead2', 0.8); }
}
// Fardos de feno
export function bale(x, y, w, d, h, t = 7) {
  for (const M of [face('R', y, y + d, x + w), face('L', x, x + w, y + d)]) wallFace(M, h, h + t, '#d9b25c', () => { if (near) for (let s = 1.5; s < M.len; s += 2.2) { const q = h + 1 + R() * (t - 3); pen([M(s, q), M(s + 1.6, q + 1)], 'rgba(120,80,24,.55)', 0.7); } for (const k of [0.28, 0.72]) pen([M(M.len * k, h), M(M.len * k, h + t)], '#8a5a2c', 1); }, 1.5);
  shape([P(x, y, h + t), P(x + w, y, h + t), P(x + w, y + d, h + t), P(x, y + d, h + t)], '#ecca78', () => { for (const k of [0.28, 0.72]) pen([P(x + w * k, y, h + t), P(x + w * k, y + d, h + t)], '#8a5a2c', 1); }, 1.5);
}
function bales(x, y) { bale(x - 0.1, y - 0.12, 0.3, 0.22, 0); bale(x - 0.1, y + 0.13, 0.3, 0.22, 0); bale(x - 0.08, y, 0.28, 0.22, 7); }
// Barril de flechas
function quiver(x, y) { const a = P(x, y, 9); for (const [d, k] of [[-3, 9], [-1.4, 11], [0.4, 10], [2, 11.4], [3.2, 8.6]]) { pen([a, [a[0] + d * 1.3, a[1] - k]], OUT, 1.7); pen([a, [a[0] + d * 1.3, a[1] - k]], '#c99a5c', 0.8); oval(a[0] + d * 1.3, a[1] - k, 1.2, 1.7, k > 10 ? '#c8402f' : '#f3ead2', 0.8); } barrel(x, y, 0.9); }

// ================================================================ ESTÁBULO
export const drawStableArt = (b, era) => scene(b, () => stable(kit(b), era));
const BARN = '#a56541';
function stable({ b, team, dark, clock }, era) {
  if (b.piso && era >= 4) paving(1.42, era);   // proposta: calçada na IV e V, como no Quartel
  else soil(1.5, { c: era === 3 ? '#80663f' : '#8a7a58', fade: 0.8 });
  const x0 = -1.24, x1 = 0.2, y0 = -1.24, y1 = 0.72, h = [0, 0, 0, 31, 32, 40][era], H = [0, 0, 0, 26, 26, 26][era], S = stoneOf(era), c = era === 3 ? BARN : S, wood = era === 5 ? '#8a5b36' : LOGS;
  front(b, x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, h);
  const Rr = face('R', y0, y1, x1), L = face('L', x0, x1, y1), m = L.len / 2;
  const wall = M => { if (era > 3) return dress(M, h, era, 4); shape([M(0, 0), M(M.len, 0), M(M.len, 4.6), M(0, 4.6)], tone(WARM, lit(M.side)), () => stones(M, 0, M.len, 0, 4.6, { row: 4.6, block: 8 }), 1.2); for (let s = 3.4; s < M.len; s += 3.8) { pen([M(s, 5), M(s, h)], 'rgba(44,18,10,.5)', 0.8); pen([M(s + 1.1, 5), M(s + 1.1, h)], 'rgba(255,226,190,.18)', 0.7); } beam([M(0, 0), M(0, h)], 2, tone(BEAM, 1.15)); beam([M(M.len, 0), M(M.len, h)], 2, tone(BEAM, 1.15)); };
  fence([[x1 + 0.06, y0 + 0.02], [1.32, y0 + 0.02]], wood);
  wallFace(Rr, 0, h, c, () => { wall(Rr); under(Rr, 0, Rr.len, h, 8, 0.36); });
  const coat = ['#8a5632', '#e8e0d2', '#4a3a36']; for (let i = 2; i >= 0; i--) box(Rr, Rr.len * (i + 0.5) / 3, coat[i], era);
  wallFace(L, 0, h, c, () => wall(L));
  barnDoor(L, m, 21, 19, { frame: era === 5 ? tone(HONEY, 1.16) : era === 4 ? tone(GRAY, 1.16) : BEAM, wood: '#7d4a2a', team: era === 3 ? team : era === 5 ? GOLD : undefined });
  for (const k of [-1, 1]) { windowAt(L, m + k * 18.6, 4.8, era === 3 ? 9 : 6, era === 3 ? 16 : 12.5, glassOf(era)); if (era > 3) cloth(L, m + k * 18.6, era === 5 ? 31 : 26.5, 6.6, era === 5 ? 15 : 11, team, dark, era === 5); }
  if (era === 5) for (const d of [-6.4, 6.4]) windowAt(L, m + d, 5, 25.5, 32.5, glassOf(5));
  const rf = gableRoof({ axis: 'y', a0: y0, a1: y1, b0: x0, b1: x1, h, H, over: 0.09, sag: 1.6, up: 2, c: roofOf(era), thick: 2.8, board: boardOf(era), kind: { size: 6, row: 5 },
    gable: gableOf(era === 3 ? 2 : era, h, H, 27, G => {   // porta do palheiro, com feno
      const q = (a, y) => G(a, h + y); shape([q(-6, 1.6), q(-6, 12), q(4.4, 12), q(4.4, 1.6)], boardOf(era), null, 1.3); shape([q(-4.6, 2), q(-4.6, 10.8), q(3, 10.8), q(3, 2)], '#2a1a12', () => { const p = q(-0.8, 2); oval(p[0], p[1], 5, 4.6, '#d9b25c'); if (near) for (let i = -3; i <= 3; i++) pen([q(i, 3), q(i * 1.3, 7)], '#a87c30', 0.7); }, 0.9);
    }) });
  crest(rf, era, team); if (era === 2 || (era === 3 && b.icon)) pennant([rf.ridge[4][0], rf.ridge[4][1]], 13, 18, team, dark, false, clock);
  if (era === 3 && !b.icon) standard(-1.22, 1.22, 46, { team, dark }, false, 10, 20);
  trough(0.78, -0.72); bales(0.82, 0.42);
  fence([[1.32, y0 + 0.02], [1.32, 1.2], [0.36, 1.2]], wood);   // a cerca da frente passa por cima do cocho e do feno
}
// Baia: meia porta com o cavalo olhando para fora
function box(M, s, coat, era) {
  const w = 12, top = 20, fr = era >= 4 ? tone(stoneOf(era), 1.15) : tone(BEAM, 1.2), k = P(1, 0)[0] > 0 ? 1 : -1;
  shape(arch(M, s, w + 3.4, 0, top + 2, era >= 4 ? 1 : 0.35), fr, null, 1.4); shape(arch(M, s, w, 0, top, era >= 4 ? 1 : 0.35), '#241712', null, 1);
  const [x, y] = M(s - 0.8, 7.4), q = ([a, c]) => [x + a * k, y + c], mane = coat === '#4a3a36' ? '#1f1614' : tone(coat, 0.55);
  shape([[-5.6, 6], [-5.4, -3], [-3.4, -8.4], [0.6, -10], [4, -5], [4, 6]].map(q), tone(coat, 0.86), () => pen([[-5, 5], [-4.6, -3], [-2.4, -8]].map(q), mane, 3), 1.4);   // pescoço, dentro da baia
  shape([M(s - w / 2, 0), M(s - w / 2, 9), M(s + w / 2, 9), M(s + w / 2, 0)], tone('#8a5830', lit(M.side)), () => { pen([M(s - w / 2, 1), M(s + w / 2, 8)], '#c99a62', 1.2); pen([M(s - w / 2, 8), M(s + w / 2, 1)], '#c99a62', 1.2); }, 1.2);
  beam([M(s - w / 2 - 0.6, 9), M(s + w / 2 + 0.6, 9)], 1.5, '#b98a55');
  // a cabeça sai por cima da meia porta
  shape([[-2.8, -6], [-1.8, -10], [-0.4, -13.4], [1.2, -10.4], [4.2, -8.2], [9.8, -1.4], [10.4, 1.4], [8.6, 3.2], [6, 2.4], [3.4, -1.2], [0, -2.6]].map(q), coat, () => {
    pen([[-2.4, -6], [-1.4, -10.4], [2, -8.8]].map(q), mane, 2.2); const n = q([9.2, 1.4]); oval(n[0], n[1], 2.4, 2.4, tone(coat, 0.74), 0); pen([[5.6, -6.6], [4, -0.6]].map(q), '#6b2f1c', 1);
  }, 1.5);
  const e = q([2.4, -6.2]), n = q([9, 0.6]); oval(e[0], e[1], 0.9, 1, '#1a100c', 0); oval(n[0], n[1], 0.55, 0.6, '#1a100c', 0);
}
// Cerca de duas travessas
function fence(pts, c) {
  for (let i = 1; i < pts.length; i++) {
    const [a, z] = [pts[i - 1], pts[i]], n = Math.max(1, Math.round(Math.hypot(z[0] - a[0], z[1] - a[1]) / 0.42)), at = t => [lerp(a[0], z[0], t), lerp(a[1], z[1], t)];
    for (const h of [4, 8.4]) beam([P(...a, h), P(...z, h)], 1.5, tone(c, 1.12));
    for (let k = 0; k <= n; k++) { const p = at(k / n); beam([P(...p), P(...p, 11)], 2.3, c); }
  }
}
// Cocho com água
function trough(x, y) {
  const w = 0.24, d = 0.6; for (const M of [face('R', y, y + d, x + w), face('L', x, x + w, y + d)]) wallFace(M, 0, 6, '#8f6238', () => pen([M(0, 3), M(M.len, 3)], 'rgba(40,20,10,.5)', 0.8), 1.5);
  const r = (e, h) => [P(x + e, y + e, h), P(x + w - e, y + e, h), P(x + w - e, y + d - e, h), P(x + e, y + d - e, h)]; shape(r(0, 6), '#b98a55', null, 1.4); shape(r(0.045, 6), '#3f8fbd', () => pen([P(x + 0.09, y + 0.12, 6), P(x + 0.09, y + 0.36, 6)], '#a8dbef', 1.1), 0.9);
}
