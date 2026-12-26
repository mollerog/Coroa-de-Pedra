// =====================================================================
// FERREIRO (Eras II a V), OFICINA DE CANTARIA (Eras III a V) e OFICINA DE CERCO (Eras III a V), com as peças de build-kit.js
//   Ferreiro: casa com porta e placa da bigorna; ao lado, telheiro aberto com a forja acesa e a chaminé; bigorna, rebolo e tina no pátio
//   Cantaria: casa de porta larga e, ao lado, coluna pronta, blocos cortados e o cavalete que ergue a pedra
//   Cerco: galpão de pedra com ala central de portão largo; no pátio, a máquina que está sendo montada, toras e munição
// A forma diz a função, o material diz a era.
// =====================================================================
import { ctx } from './draw.js';
import { BEAM, GOLD, GRAY, LOGS, EDGE_PX, OUT, P, arch, ball, barrel, beam, campfire, cloth, face, gableRoof, gateAt, lathe, lerp, lid, log, near, oval, pen, pennant, plume, rock, scene, shape, soil, standard, stones, tone, under, wallFace, windowAt } from './build-kit.js';
import { barnDoor, door, footing, front, kit, ridge } from './homes-art.js';
import { mass, ring, roofOf } from './works-art.js';
import { block, paving, rope, stoneOf } from './trade-art.js';
import { STEEL, boardOf, crest, disc, dress, gableOf, glassOf, wallOf } from './army-art.js';

const IRON = '#59606b';
const cap = era => era === 5 ? GOLD : '#c6ccd3';

// ================================================================ FERREIRO
export const drawBlacksmithArt = (b, era) => scene(b, () => smithy(kit(b), era));
function smithy({ b, team, dark, clock }, era) {
  if (era < 4) soil(1.04, { c: era === 2 ? '#75593a' : '#80705a', fade: 0.84 }); else paving(0.98, era);
  const x0 = -0.92, x1 = -0.04, y0 = -0.88, y1 = 0.12, h = [0, 0, 29, 30, 32, 40][era], H = [0, 0, 19, 20, 20, 20][era], W = glassOf(era), S = era < 4 ? GRAY : stoneOf(era), c = wallOf(era);
  front(b, x0, y0, x1, y1, h);
  const Rr = face('R', y0, y1, x1), L = face('L', x0, x1, y1), m = L.len / 2;
  wallFace(Rr, 0, h, c, () => { dress(Rr, h, era, 3); under(Rr, 0, Rr.len, h, 8, 0.36); });
  wallFace(L, 0, h, c, () => dress(L, h, era, 3));
  if (era === 2) footing(x0, x1, y0, y1, 12);
  shed(x1, 0.86, -0.78, 0.02, S, era);
  if (era < 4) door(L, m, 10, 15.6, { frame: tone(BEAM, 1.1), trim: era === 3 ? team : undefined }); else gateAt(L, m, 9.6, 15.4, { stone: S, wood: '#7d4a2a', trim: era === 5 ? GOLD : undefined });
  for (const k of [-1, 1]) if (era < 4) windowAt(L, m + k * 11.4, 3.6, 8.6, 14.4, W); else cloth(L, m + k * 11.2, era === 5 ? 29 : 25.4, 5.8, era === 5 ? 16.6 : 14, team, dark, era === 5);
  sign(L, m, era === 5 ? 27.6 : era === 4 ? 24 : 23, era);
  const rf = gableRoof({ axis: 'y', a0: y0, a1: y1, b0: x0, b1: x1, h, H, over: 0.12, sag: era === 2 ? 1.6 : 1.2, up: era === 2 ? 2.4 : 1.8, c: roofOf(era), thick: 2.6, board: boardOf(era), kind: { size: 5.6, row: 4.6 }, gable: gableOf(era, h, H, 16) });
  crest(rf, era, team); if (era === 2 || (era === 3 && b.icon)) pennant([rf.ridge[5][0], rf.ridge[5][1]], 13, 16, team, dark, false, clock);
  if (era === 3 && !b.icon) standard(-1.06, 0.92, 38, { team, dark }, false, 8, 16);
  grinder(-0.78, 0.66); barrel(1, -0.5, 0.9); anvil(0.82, 0.62, era);
}
// Placa redonda com a bigorna, em cima da porta
function sign(L, m, h, era) {
  const o = q => Array.from({ length: 18 }, (_, i) => L(m + Math.cos(i * Math.PI / 9) * q, h + Math.sin(i * Math.PI / 9) * q)), a = (x, y) => L(m + x, h + y);
  shape(o(4.6), era === 5 ? GOLD : '#8f8a80', null, 1.4); shape(o(3.6), '#f0e8d6', null, 0.7);
  shape([a(-3, 1.4), a(2.4, 1.4), a(2.4, 0), a(0.8, -0.3), a(0.8, -1.2), a(1.8, -2.2), a(-1.8, -2.2), a(-0.8, -1.2), a(-0.8, -0.2)], '#4a4650', null, 0);
}
// Telheiro aberto ao lado da casa: fornalha de pedra acesa, chaminé que sai pelo telhado e esteios
function shed(x0, x1, y0, y1, S, era) {
  const h = 26, H = 8, fx = 0.12, fz = 0.82, fy = -0.22, B = face('L', x0, x1, y0 + 0.04), wood = era === 5 ? '#8a5b36' : era === 2 ? LOGS : tone(BEAM, 1.25);
  wallFace(B, 0, h, S, () => stones(B, 0, B.len, 0, h), 1.6);
  const F = face('L', fx, fz, fy), G = face('R', y0 + 0.06, fy, fz), m = 8.2;   // boca à esquerda do esteio, para o fogo não ficar atrás dele
  const g = P(0.38, fy + 0.22), q = ctx.createRadialGradient(0, 0, 1, 0, 0, 20); q.addColorStop(0, 'rgba(255,158,64,.55)'); q.addColorStop(1, 'rgba(255,140,50,0)');
  ctx.save(); ctx.translate(g[0], g[1]); ctx.scale(1, 0.55); ctx.fillStyle = q; ctx.fillRect(-20, -20, 40, 40); ctx.restore();
  for (const M of [G, F]) wallFace(M, 0, h, S, () => stones(M, 0, M.len, 0, h, { row: 4.4, block: 7 }), 1.6);
  shape(arch(F, m, 13, 3, 16), tone(S, 1.16), null, 1.4); if (era === 5) shape(arch(F, m, 11.2, 3, 15), GOLD, null, 0.8);
  shape(arch(F, m, 10, 3.4, 14.2), '#2b1410', () => {
    const p = F(m, 7), r = ctx.createRadialGradient(p[0], p[1], 1, p[0], p[1], 8); r.addColorStop(0, '#ffb14a'); r.addColorStop(0.5, 'rgba(226,92,30,.75)'); r.addColorStop(1, 'rgba(120,34,16,0)'); ctx.fillStyle = r; ctx.fillRect(p[0] - 9, p[1] - 9, 18, 18);
    for (const [s, k, col] of [[-3, 1.7, '#c8421c'], [-0.8, 1.9, '#f07a26'], [1.4, 1.8, '#ffb545'], [3.4, 1.6, '#d9541f']]) { const o = F(m + s, 4.6); oval(o[0], o[1], k, k * 0.85, col, 0.8); }
  }, 1.2);
  campfire(F(m, 5), 0.34);
  stack(0.32, -0.6, h + 2, h + H + 27, S, era);
  for (const x of [lerp(x0, x1, 0.12), x1 - 0.03]) {   // esteios da frente
    if (era < 4) beam([P(x, y1 - 0.02), P(x, y1 - 0.02, h)], 3, wood);
    else lathe(x, y1 - 0.02, [[0, 0.09], [3, 0.07], [h - 4, 0.065], [h, 0.09]], S, M => { stones(M, -M.a, M.a, 3, h - 4, { row: 5, block: 6 }); if (era === 5) ring(M, h - 3, GOLD, 1); }, 1.5);
  }
  const rf = gableRoof({ a0: x0 + 0.1, a1: x1, b0: y0, b1: y1, h, H, over: 0.09, sag: 0.6, up: 0.8, c: roofOf(era), thick: 2.4, board: boardOf(era), kind: { size: 5.2, row: 4.2 }, gable: gableOf(era, h, H, 14) });
  ridge(rf, tone(roofOf(era), 1.16), 2.2); if (era > 2) ball([rf.tip[0], rf.tip[1] - 1.4], 1.5, cap(era));
}
// Chaminé: cano de pedra com boné; o telhado passa na frente do pé
function stack(x, y, h0, top, S, era) {
  const w = 0.2, box = (e, a, b, c, st) => { for (const M of [face('R', y - e, y + w + e, x + w + e), face('L', x - e, x + w + e, y + w + e)]) wallFace(M, a, b, c, st && (() => stones(M, 0, M.len, a, b, { row: 4, block: 6 })), 1.6); shape([P(x - e, y - e, b), P(x + w + e, y - e, b), P(x + w + e, y + w + e, b), P(x - e, y + w + e, b)], tone(c, 1.14), null, 1.5); };
  box(0, h0, top - 4, S, true); box(0.04, top - 4, top, era === 5 ? GOLD : tone(S, 1.08));
  const i = 0.03; shape([P(x + i, y + i, top), P(x + w - i, y + i, top), P(x + w - i, y + w - i, top), P(x + i, y + w - i, top)], '#241614', null, 1); plume(P(x + w / 2, y + w / 2, top + 2));
}
function anvil(x, y, era) {
  lathe(x, y, [[0, 0.15], [6, 0.135]], LOGS, m => { for (const s of [-4, 0, 4]) pen([m(s, 0), m(s, 6)], 'rgba(40,20,10,.4)', 0.7); }, 1.6); lid(x, y, 0.13, 6, '#d9b27c', 1.2);
  block(x - 0.08, y - 0.05, 0.16, 0.1, 6, 3, IRON);
  shape([P(x - 0.13, y - 0.07, 12.4), P(x - 0.32, y, 12), P(x - 0.13, y + 0.07, 9.4)], tone(IRON, 1.05), null, 1.4);
  block(x - 0.15, y - 0.07, 0.34, 0.14, 9, 3.6, '#737b87');
  const a = P(x + 0.02, y, 13); pen([a, [a[0] + 7, a[1] - 3.4]], OUT, 2.6); pen([a, [a[0] + 7, a[1] - 3.4]], '#a8743f', 1.4); beam([[a[0] - 1.6, a[1] - 1.6], [a[0] + 1.4, a[1] + 1.2]], 3, era === 5 ? GOLD : STEEL);
}
// Rebolo: pedra redonda no cavalete, com manivela
function grinder(x, y) {
  for (const d of [-0.09, 0.09]) for (const u of [-0.15, 0.15]) if (d < 0) beam([P(x + u, y + d), P(x + u * 0.3, y + d, 9)], 1.8, LOGS);
  shape(disc(x, y - 0.04, 9.4, 6.2), '#8d8a86', null, 1.6); shape(disc(x, y + 0.04, 9.4, 6.2), '#c5c0b8', () => { pen(disc(x, y + 0.04, 9.4, 4.4), 'rgba(80,74,70,.4)', 0.8); }, 1.5);
  for (const u of [-0.15, 0.15]) beam([P(x + u, y + 0.09), P(x + u * 0.3, y + 0.09, 9)], 1.8, LOGS);
  const p = P(x, y + 0.11, 9.4); oval(p[0], p[1], 1.6, 1.7, IRON, 1); pen([p, [p[0] + 3.4, p[1] - 3.4]], OUT, 2); pen([p, [p[0] + 3.4, p[1] - 3.4]], '#a8743f', 1);
}

// ================================================================ OFICINA DE CANTARIA
export const drawMasonryArt = (b, era) => scene(b, () => masonry(kit(b), era));
function masonry({ b, team, dark, clock }, era) {
  soil(1.04, { c: '#a39a86', k: 0.8, fade: 0.84 });
  const x0 = -0.92, x1 = 0.06, y0 = -0.9, y1 = 0.16, h = [0, 0, 0, 29, 31, 40][era], H = [0, 0, 0, 20, 20, 20][era], W = glassOf(era), S = stoneOf(era), c = wallOf(era), cut = era === 5 ? '#e6d6ae' : '#cfcac0';
  front(b, x0, y0, x1, y1, h);
  const Rr = face('R', y0, y1, x1), L = face('L', x0, x1, y1), m = L.len / 2;
  mass(0.66, -0.74, 16, 17, '#a8a193', 2); mass(0.36, -0.8, 11, 12, '#b3ac9d', 5);
  wallFace(Rr, 0, h, c, () => { dress(Rr, h, era, 3); under(Rr, 0, Rr.len, h, 8, 0.36); });
  windowAt(Rr, Rr.len * 0.42, 5, 9, 15.5, W); if (era === 5) windowAt(Rr, Rr.len * 0.42, 5, 22, 28.5, W);
  wallFace(L, 0, h, c, () => dress(L, h, era, 4));
  if (era === 3) door(L, m, 11, 16, { frame: tone(BEAM, 1.1), trim: team }); else gateAt(L, m, 10.4, 16, { stone: S, wood: '#7d4a2a', trim: era === 5 ? GOLD : undefined });
  for (const k of [-1, 1]) if (era === 3) windowAt(L, m + k * 12.4, 4, 9, 15, W); else cloth(L, m + k * 12.9, era === 5 ? 30 : 26, 6.2, era === 5 ? 17 : 14, team, dark, era === 5);
  emblem(L, m, era === 5 ? 28.4 : era === 4 ? 24.4 : 23, era);
  const rf = gableRoof({ axis: 'y', a0: y0, a1: y1, b0: x0, b1: x1, h, H, over: 0.13, sag: 1.2, up: 1.8, c: roofOf(era), thick: 2.6, board: boardOf(era), kind: { size: 5.6, row: 4.6 }, gable: gableOf(era, h, H, 18) });
  crest(rf, era, team); if (era === 2 || (era === 3 && b.icon)) pennant([rf.ridge[5][0], rf.ridge[5][1]], 13, 16, team, dark, false, clock);
  if (era === 3 && !b.icon) standard(-1.1, 0.98, 38, { team, dark }, false, 8, 16);
  lift(0.6, -0.3, cut, era);
  block(0.6, 0.22, 0.32, 0.22, 0, 6.4, cut); block(0.6, 0.48, 0.32, 0.22, 0, 6.4, cut); block(0.62, 0.35, 0.3, 0.22, 6.4, 6.4, cut);
  column(-0.64, 0.84, cut, era); bench(0.26, 0.66, cut);
}
// Compasso e esquadro sobre a porta, em pedra
function emblem(L, m, h, era) {
  const o = q => Array.from({ length: 18 }, (_, i) => L(m + Math.cos(i * Math.PI / 9) * q, h + Math.sin(i * Math.PI / 9) * q));
  shape(o(4.6), era === 5 ? GOLD : '#8f8a80', null, 1.4); shape(o(3.6), '#f0e8d6', null, 0.7);
  pen([L(m - 1.9, h - 2), L(m, h + 2.4), L(m + 1.9, h - 2)], '#4a4650', 1.2); pen([L(m - 1.8, h - 0.4), L(m, h - 2.2), L(m + 1.8, h - 0.4)], '#4a4650', 1);
}
// Cavalete de duas pernas em A, com corda e bloco
function lift(x, y, cut, era) {
  const top = 40, a = P(x - 0.02, y, top), wood = era === 5 ? '#8a5b36' : '#7c5233';
  beam([P(x - 0.3, y - 0.14), a], 2.5, wood); beam([P(x + 0.28, y - 0.14), a], 2.5, wood);
  const g = P(x - 0.02, y + 0.06, 17); rope(a, g); for (const u of [-0.13, 0.13]) rope(g, P(x - 0.02 + u, y + 0.06, 12)); block(x - 0.17, y - 0.04, 0.3, 0.2, 5, 7, cut);
  beam([P(x - 0.02, y + 0.42), a], 2.6, wood); oval(a[0], a[1] + 2.6, 2.4, 2.6, cap(era), 1.2); ball([a[0], a[1] - 1.6], 1.8, cap(era));
}
// Coluna pronta: base, fuste canelado e capitel
function column(x, y, cut, era) {
  block(x - 0.15, y - 0.15, 0.3, 0.3, 0, 3.6, cut);
  lathe(x, y, [[3.6, 0.13], [5.4, 0.135], [6.4, 0.112], [22, 0.1], [23.4, 0.11], [26, 0.13]], cut, m => { if (near) for (const s of [-4.4, -2.2, 0, 2.2, 4.4]) pen([m(s, 7), m(s, 22)], 'rgba(90,78,60,.5)', 0.8); ring(m, 6, 'rgba(90,78,60,.5)', 0.8); ring(m, 23, era === 5 ? GOLD : 'rgba(90,78,60,.55)', 1); }, 1.6);
  block(x - 0.14, y - 0.14, 0.28, 0.28, 26, 3, cut);
}
// Bancada com o bloco sendo talhado, maço e cinzel
function bench(x, y, cut) {
  for (const [u, v] of [[-0.18, -0.09], [0.18, -0.09], [-0.18, 0.09], [0.18, 0.09]]) beam([P(x + u, y + v), P(x + u, y + v, 6)], 1.8, LOGS);
  block(x - 0.23, y - 0.13, 0.46, 0.26, 6, 2, '#b98a55'); block(x - 0.17, y - 0.08, 0.2, 0.16, 8, 5, cut);
  const a = P(x + 0.13, y + 0.02, 8.6); beam([[a[0] - 1, a[1] - 0.4], [a[0] + 3.6, a[1] + 1.8]], 1.2, '#a8743f'); beam([[a[0] - 2, a[1] - 2], [a[0] - 0.6, a[1] + 1.2]], 2.8, '#8f6238');
  for (const [u, v, r] of [[-0.34, 0.16, 1.4], [0.3, 0.17, 1.2], [-0.06, 0.24, 1.5]]) rock(...P(x + u, y + v), r, cut);
}

// ================================================================ OFICINA DE CERCO
export const drawSiegeArt = (b, era) => scene(b, () => siege(kit(b), era));
function siege({ b, team, dark }, era) {
  if (era < 4) soil(1.42, { c: '#80705a', fade: 0.9 }); else paving(1.42, era);
  const x0 = -1.24, x1 = 1.2, y0 = -1.24, y1 = -0.1, h = era === 5 ? 42 : era === 4 ? 35 : 32, H = era < 4 ? 23 : 25, S = era < 4 ? GRAY : stoneOf(era), c0 = wallOf(era), W = glassOf(era), k = era < 4 ? BEAM : tone(S, 1.2);
  front(b, x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, h);
  const Rr = face('R', y0, y1, x1), L = face('L', x0, x1, y1), m = L.len / 2;
  wallFace(Rr, 0, h, c0, () => { dress(Rr, h, era, 3); under(Rr, 0, Rr.len, h, 7, 0.34); });
  if (era < 4) door(Rr, Rr.len / 2, 11, 17, { frame: tone(BEAM, 1.1), trim: team });
  else gateAt(Rr, Rr.len / 2, 11, 17, { stone: S, wood: '#7d4a2a', trim: era === 5 ? GOLD : undefined });
  if (era === 5) for (const t of [0.24, 0.76]) windowAt(Rr, Rr.len * t, 5, 25, 32, W);
  wallFace(L, 0, h, c0, () => { dress(L, h, era, 8); under(L, 0, L.len, h, 8, 0.36); });
  for (const d of [-1, 1]) { if (era < 4) windowAt(L, m + d * 37, 5, 10, 19, W); else if (era === 5) for (const v of [8.6, 22]) windowAt(L, m + d * 37, 5, v, v + 7.4, W); else cloth(L, m + d * 36.4, 21.6, 7.4, 14.6, team, dark); }
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H, over: 0.15, sag: 1.4, up: 2, c: roofOf(era), thick: 2.8, board: boardOf(era), kind: { size: 6, row: 5 }, gable: gableOf(era, h, H, 22) });
  crest(rf, era, team); if (era === 3 && b.icon) pennant([rf.ridge[5][0], rf.ridge[5][1]], 13, 16, team, dark, false, b.id * 1.7 || 0);
  // ala central: portão largo por onde saem as máquinas
  const px = 0.52, py = y1 + 0.2, ph = h - 1, pH = 22, F = face('L', -px, px, py), G = face('R', y1, py, px), gh = ph - 7.5, c = F.len / 2;
  wallFace(G, 0, gh, c0, () => { dress(G, gh, era, 1); under(G, 0, G.len, gh, 5, 0.34); }); wallFace(F, 0, ph, c0, () => dress(F, ph, era, 3));
  barnDoor(F, c, 21, 21, { frame: k, wood: '#7d4a2a', team: era === 5 ? GOLD : team });
  if (era === 5) for (const d of [-1, 1]) cloth(F, c + d * 11.4, 35.8, 5.6, 11, team, dark, true);
  gear((q, v) => F(c + q, v), era === 5 ? 30.6 : era === 4 ? 28.2 : 26.4, era);
  const pr = gableRoof({ axis: 'y', a0: y1, a1: py, b0: -px, b1: px, h: ph, H: pH, over: 0.1, sag: 0.5, up: 1, into: rf.at, both: true, c: roofOf(era), thick: 2.6, board: boardOf(era), kind: { size: 5.6, row: 4.6 }, gable: gableOf(era, ph, pH, 18) });
  ridge(pr, tone(roofOf(era), 1.2), 2.4); ball([pr.tip[0], pr.tip[1] - 1.6], 1.7, cap(era));
  if (era === 3 && !b.icon) standard(-1.36, 1.3, 46, { team, dark }, false, 10, 20);
  logs(-1.16, 0.62); if (era < 4) return ram(0.86, 0.96);
  shot(-0.12, 1.18, era);
  if (era === 5) bombard(0.94, 0.92); else catapult(0.94, 0.94);
}
// Aríete em montagem (Era III, a única máquina que se treina nela): tronco ferrado pendurado, telhado de couro só na metade de trás
function ram(x, y) {
  const w = '#a8743f', hide = '#a87b52', a = 0.46, d = 0.2, T = 24;
  for (const u of [-0.3, 0.3]) wheel(x + u, y - d, 4.6, '#6c727c');
  beam([P(x - a, y - d, 6), P(x + a, y - d, 6)], 2.8, tone(w, 0.8));
  for (const u of [-0.36, 0.32]) beam([P(x + u, y - d, 6), P(x + u, y, T)], 2.2, tone(w, 0.8));
  for (const u of [-a + 0.03, a - 0.03]) beam([P(x + u, y - d, 6), P(x + u, y + d, 6)], 2.6, w);
  log(P(x - 0.42, y, 12), P(x + 0.52, y, 12), 3.8, '#8f6238');
  for (const u of [-0.24, 0.2]) rope(P(x + u, y, T), P(x + u, y, 15));
  { const p = P(x + 0.55, y, 12); oval(p[0], p[1], 3.6, 4.4, '#7d868f', 1.4); oval(p[0] - 1, p[1] - 1.4, 1.2, 1.1, '#c6ccd3'); }
  for (const u of [-0.36, 0.32]) beam([P(x + u, y + d, 6), P(x + u, y, T)], 2.4, w);
  { const Q = (u, v) => P(x - 0.46 + u * 0.5, y + v * (d + 0.06), T + 1 - v * (T - 9) + (v === 1 ? (u * 8 % 2 < 1 ? 1.4 : -1.2) : 0));   // couro cru, de beirada irregular e remendado
    shape([Q(0, 0), Q(1, 0), ...Array.from({ length: 9 }, (_, i) => Q(1 - i / 8, 1))], '#c19468', () => { for (const [u, v, r, c] of [[0.24, 0.62, 3.6, '#8a6040'], [0.7, 0.3, 3.2, '#d8b488'], [0.82, 0.8, 2.8, '#8a6040']]) { const o = Q(u, v); oval(o[0], o[1], r, r * 0.8, c, 0); } pen([Q(0.5, 0), Q(0.46, 0.5), Q(0.54, 1)], '#4a2c18', 1); for (let k = 1; k < 8; k++) { const o = Q(0.48 + (k % 2) * 0.06, k / 8); pen([[o[0] - 1.6, o[1]], [o[0] + 1.6, o[1]]], '#4a2c18', 0.7); } }, 1.5); }
  beam([P(x - 0.46, y, T + 1), P(x + 0.4, y, T + 1)], 2.6, w);
  beam([P(x - a, y + d, 6), P(x + a, y + d, 6)], 2.8, w); for (const u of [-0.3, 0.3]) wheel(x + u, y + d + 0.05, 4.6, '#6c727c');
}
// Roda dentada em cima do portão
function gear(K, h, era) {
  const z = era === 5 ? 1 : 0.8, c = era === 5 ? GOLD : '#7b818a', at = (a, r) => K(Math.cos(a) * r, h + Math.sin(a) * r), pts = [];
  for (let i = 0; i < 32; i++) pts.push(at(i * Math.PI / 16, (i % 4 < 2 ? 5.2 : 4) * z)); shape(pts, c, null, 1.3);
  const q = K(0, h); oval(q[0], q[1], 1.7 * z, 1.9 * z, '#2b2320', 0.9);
}
// Toras empilhadas
function logs(x, y) {
  for (const [v, h] of [[0, 3], [0.19, 3], [0.38, 3], [0.095, 8], [0.285, 8], [0.19, 13]]) log(P(x, y + v, h), P(x + 0.56, y + v, h), 3, '#94683f');
}
function shot(x, y, era) { const c = era === 5 ? '#4a4d55' : '#aaa59b', d = 0.13; for (const [u, v, h] of [[0, 0, 2.6], [d, 0, 2.6], [0, d, 2.6], [d, d, 2.6], [d / 2, d / 2, 6.6]]) { const p = P(x + u, y + v, h); oval(p[0], p[1], 3, 3, c, 1.3); oval(p[0] - 1, p[1] - 1, 0.9, 0.8, tone(c, 1.5)); } }
function wheel(x, y, r, iron) {
  shape(disc(x, y - 0.05, r, r), '#4e3422', null, 1.4); shape(disc(x, y, r, r), iron, null, 1.3); shape(disc(x, y + 0.005, r, r - 1.2), '#a8743f', null, 0.7);
  for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + 0.3, q = d => P(x + Math.cos(a) * d / EDGE_PX, y + 0.01, r + Math.sin(a) * d); pen([q(-r + 1.4), q(r - 1.4)], '#5b3a22', 1); } const p = P(x, y + 0.02, r); oval(p[0], p[1], 1.4, 1.5, iron, 0.9);
}
// Catapulta quase pronta, apontada para fora
function catapult(x, y) {
  const w = '#a8743f', a = 0.42, d = 0.17;
  for (const u of [-0.28, 0.28]) wheel(x + u, y - d, 4.4, '#6c727c');
  beam([P(x - a, y - d, 6), P(x + a, y - d, 6)], 2.8, tone(w, 0.8));
  beam([P(x - 0.12, y - d, 6), P(x - 0.12, y - d, 20)], 2.6, tone(w, 0.85)); beam([P(x - 0.34, y - d, 6), P(x - 0.12, y - d, 16)], 1.8, tone(w, 0.8));
  for (const u of [-a + 0.03, a - 0.03]) beam([P(x + u, y - d, 6), P(x + u, y + d, 6)], 2.6, w);
  beam([P(x - 0.1, y, 7), P(x + 0.36, y, 21)], 2.8, '#c08c56'); const s = P(x + 0.38, y, 22); oval(s[0], s[1], 4.4, 3, '#6b4a2a', 1.5); oval(s[0], s[1] - 2, 3.1, 3, '#aaa59b', 1.3);
  beam([P(x - 0.12, y - d, 20), P(x - 0.12, y + d, 20)], 3, w); beam([P(x - 0.06, y - d, 7), P(x - 0.06, y + d, 7)], 3.2, '#dcc08a');
  beam([P(x - 0.34, y + d, 6), P(x - 0.12, y + d, 16)], 1.8, w); beam([P(x - 0.12, y + d, 6), P(x - 0.12, y + d, 20)], 2.6, w);
  beam([P(x - a, y + d, 6), P(x + a, y + d, 6)], 2.8, w); for (const u of [-0.28, 0.28]) wheel(x + u, y + d + 0.05, 4.4, '#6c727c');
}
// Bombarda de bronze no reparo
function bombard(x, y) {
  const w = '#96673e', d = 0.15, B = '#c98f3c', q = (u, h) => P(x + u, y, h);
  for (const u of [-0.24, 0.24]) wheel(x + u, y - d, 5, '#6c727c');
  for (const v of [-0.1, 0.1]) beam([P(x - 0.42, y + v, 6), P(x + 0.36, y + v, 7)], 3.4, tone(w, v < 0 ? 0.8 : 1));
  beam([q(-0.36, 11.4), q(-0.06, 12.4)], 11, B); beam([q(-0.06, 12.4), q(0.48, 14)], 8.6, B);
  pen([q(-0.34, 14.6), q(0.46, 16.4)], '#f3cf84', 1.4);
  for (const [u, r] of [[-0.2, 5.6], [0, 5.4], [0.24, 4.6]]) { const c = q(u, 12.6 + u * 3); pen([[c[0] + 1.4, c[1] - r], [c[0] - 1.4, c[1] + r]], OUT, 2.8); pen([[c[0] + 1.4, c[1] - r], [c[0] - 1.4, c[1] + r]], GOLD, 1.5); }
  const e = q(0.52, 14.2); oval(e[0], e[1], 4, 5, B, 1.5); oval(e[0] + 0.5, e[1], 2.4, 3.2, '#241614', 0.9);
  const f = q(-0.46, 11.2); oval(f[0], f[1], 2, 2.1, GOLD, 1.1);
  for (const u of [-0.24, 0.24]) wheel(x + u, y + d + 0.05, 5, '#6c727c');
}
