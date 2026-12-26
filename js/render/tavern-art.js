// =====================================================================
// TAVERNA (Eras II a V): contrata mercenários. Peças de build-kit.js.
//   Era II: casa de tábuas com alpendre · III: sobrado de enxaimel com varanda · IV: térreo de pedra e trapeiras · V: pedra clara, arcada e dourado
//   Em todas: placa com a caneca, pilha de barris, mesa com canecas e a mesa do contrato (bolsa de ouro e papel).
// =====================================================================
import { ctx } from './draw.js';
import { BEAM, GOLD, GRAY, HONEY, LOGS, PLASTER, WARM, THATCH, EDGE_PX, OUT, P, arch, ball, barrel, beam, cloth, corbels, face, gableRoof, gateAt, lathe, lerp, lid, lit, near, oval, pen, pennant, plume, scene, shape, standard, stones, tone, under, wallFace, windowAt } from './build-kit.js';
import { PLANK, BOARD, door, footing, front, kit, lash, planks, ridge, timber } from './homes-art.js';
import { roofOf } from './works-art.js';
import { block, stoneOf } from './trade-art.js';
import { STEEL, boardOf, crest, disc, gableOf, glassOf, ground } from './army-art.js';

export const drawTavernArt = (b, era) => scene(b, () => tavern(kit(b), era));
const cap = era => era === 5 ? GOLD : era === 4 ? '#c6ccd3' : GOLD;
function tavern({ b, team, dark, clock }, era) {
  ground(era);
  const x0 = -1.24, x1 = 0.56, y0 = -1.22, y1 = -0.06, h1 = era === 2 ? 30 : 28.5, h = [0, 0, 36, 54, 55, 57][era], H = [0, 0, 25, 22, 23, 23][era], S = stoneOf(era), W = glassOf(era), m = (x1 - x0) * EDGE_PX / 2;
  front(b, x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, h);
  const Rr = face('R', y0, y1, x1), L = face('L', x0, x1, y1), low = era === 2 ? PLANK : era === 3 ? WARM : S, hi = era === 5 ? S : PLASTER;
  const wall = (M, bays) => {
    if (era === 2) { wallFace(M, 0, h, PLANK, () => { planks(M, 0, h, 4); under(M, 0, M.len, h, 7, 0.36); }); return; }
    wallFace(M, 0, h, low, () => { stones(M, 0, M.len, 0, h1); if (era === 5) stones(M, 0, M.len, h1, h); under(M, 0, M.len, h, 7, 0.34); });
    if (era < 5) wallFace(M, h1, h, hi, () => { timber(M, h1, h, bays); under(M, 0, M.len, h, 6, 0.3); }); else { pen([M(0, h1), M(M.len, h1)], tone(S, 1.2), 2.2); pen([M(0, h1 - 1.7), M(M.len, h1 - 1.7)], 'rgba(60,40,30,.4)', 0.9); }
  };
  const warm = { ...W, frame: tone(BEAM, 1.1), glass: '#f2c766', tip: 0.7 }, up = era === 5 ? { ...W, glass: '#f2c766' } : warm, dn = era === 2 ? { ...W, glass: '#f2c766' } : era === 3 ? warm : { ...W, glass: '#f2c766' };
  // lado
  wall(Rr, 4);
  for (const q of era === 2 ? [0.3, 0.7] : [0.25, 0.75]) windowAt(Rr, Rr.len * q, 5, 9, 16.5, dn);
  if (era > 2) for (const q of [0.375, 0.625]) windowAt(Rr, Rr.len * q, 5.4, h1 + 8, h1 + 17, up);
  // frente
  wall(L, 6);
  if (era === 2) footing(x0, x1, y0, y1, 11);
  kegs(1.04, -1.14, -0.5, era);
  if (era >= 4) gateAt(L, m, 10.6, 16.4, { stone: S, wood: '#7d4a2a', trim: era === 5 ? GOLD : undefined }); else door(L, m, 11, 16.4, { frame: tone(BEAM, 1.1), trim: era === 3 ? team : undefined });
  for (const k of [-1, 1]) { windowAt(L, m + k * 15.6, 5.4, 8.4, 15.6, dn); if (era > 2) { windowAt(L, m + k * 15.6, 5.4, h1 + 8.6, h1 + 16.6, up); } }
  if (era > 2) shape(arch(L, m, 10.6, h1, h1 + 18.4), era === 5 ? tone(S, 1.15) : tone(BEAM, 1.1), null, 1.4), shape(arch(L, m, 7.8, h1, h1 + 16.8), '#8a5830', () => { pen([L(m, h1), L(m, h1 + 16.8)], 'rgba(36,18,10,.7)', 0.9); }, 1);   // porta da varanda
  stackAt(0.12, -0.92, h, h + H + 12, era);   // atrás da cumeeira: o telhado passa na frente do pé
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H, over: 0.15, sag: era === 2 ? 2.4 : 1.5, up: era === 2 ? 3.4 : 2, c: era === 2 ? THATCH : roofOf(era), thick: 2.9, board: boardOf(era), kind: era === 2 ? { straw: true, size: 4.6, row: 5, ink: 0.34 } : { size: 5.8, row: 4.8 }, gable: gableOf(era === 4 ? 3 : era, h, H, 23, era === 2 ? undefined : G => windowAt(G, -0.6, 4.6, h + 3.4, h + 10, up)) });
  crest(rf, era, team);
  if (era >= 4) for (const x of [lerp(x0, x1, 0.24), lerp(x0, x1, 0.76)]) dormer(x, y1 - 0.12, rf, h, era, team, up);
  if (era === 2) lean(x0, x1, y1, L, team, era); else balcony(x0, x1, y1, h1, era, team, dark, m);
  if (era === 2 || (era === 3 && b.icon)) pennant([rf.ridge[2][0], rf.ridge[2][1]], 14, 18, team, dark, false, clock);
  // pátio
  if (era === 3 && !b.icon) standard(-1.45, 1.38, 46, { team, dark }, false, 10, 20);
  contract(0.98, 0.16, era);
  feast(0.62, 0.92, era);
  sign(-1.2, 1.12, team, era);
}
// Três esteios: o do meio fica entre a porta e a janela da esquerda, para a porta aparecer inteira (d = distância da parede)
const posts = (x0, x1, d) => [x0 + 0.09, (x0 + x1) / 2 - 0.29 + d, x1 - 0.08];
// Alpendre da Era II: telhadinho de tabuinha sobre quatro esteios
function lean(x0, x1, y1, L, team) {
  const y = y1 + 0.24, hb = 30, hf = 26.5, Q = (u, v) => P(lerp(x0 + 0.02, x1 - 0.02, u), lerp(y + 0.07, y1, v), lerp(hf - 1, hb, v));
  for (const x of posts(x0, x1, y - y1)) beam([P(x, y), P(x, y, hf)], 3, LOGS);
  beam([P(x0 + 0.02, y, hf), P(x1 - 0.02, y, hf)], 2.4, LOGS);
  shape([Q(0, 0), Q(1, 0), Q(1, 1), Q(0, 1)], tone('#8a6038', lit('L')), () => { if (near) for (const v of [0.34, 0.67]) { pen([Q(0, v), Q(1, v)], 'rgba(36,18,16,.5)', 0.9); pen([Q(0, v - 0.05), Q(1, v - 0.05)], 'rgba(255,236,200,.2)', 0.8); } if (near) for (let i = 1; i < 18; i++) for (let k = 0; k < 3; k++) { const u = (i + (k % 2) * 0.5) / 18; pen([Q(u, k / 3), Q(u, (k + 1) / 3)], 'rgba(36,18,16,.38)', 0.7); } pen([Q(0, 0.04), Q(1, 0.04)], 'rgba(255,240,210,.35)', 1.4); }, 2);
  const e = [Q(0, 0), Q(1, 0)]; shape([...e, [e[1][0], e[1][1] + 2.4], [e[0][0], e[0][1] + 2.4]], tone('#8a6038', 0.55), null, 1.6);
}
// Varanda: piso saliente sobre esteios, guarda-corpo e os panos do time
function balcony(x0, x1, y1, h1, era, team, dark, m) {
  const y = y1 + 0.3, S = stoneOf(era), wood = era === 5 ? '#8a5b36' : tone(BEAM, 1.25), a = x0 + 0.04, z = x1 - 0.04, F = face('L', a, z, y), G = face('R', y1, y, z), top = h1 + 7.4, pp = posts(x0, x1, 0.26), n = 2;
  const px = i => pp[i];
  for (let i = 0; i <= n; i++) {
    if (era < 4) { lathe(px(i), y - 0.04, [[0, 0.09], [3.6, 0.08]], WARM, null, 1.4); beam([P(px(i), y - 0.04, 3.6), P(px(i), y - 0.04, h1 - 3)], 3, wood); for (const d of [-1, 1]) if (px(i) + d * 0.2 > a && px(i) + d * 0.2 < z) beam([P(px(i), y - 0.04, h1 - 9), P(px(i) + d * 0.13, y - 0.04, h1 - 3)], 1.6, wood); }
    else lathe(px(i), y - 0.05, [[0, 0.1], [3, 0.075], [h1 - 7, 0.068], [h1 - 3, 0.11]], S, M => { stones(M, -M.a, M.a, 3, h1 - 6, { row: 5, block: 6 }); if (era === 5) pen([-1, -0.5, 0, 0.5, 1].map(t => M(t * M.a, h1 - 6)), GOLD, 1.3); }, 1.6);
  }
  // piso
  for (const M of [G, F]) wallFace(M, h1 - 3, h1, era >= 4 ? tone(S, 1.06) : wood, () => { if (era < 4 && near) for (let s = 5; s < M.len; s += 9) pen([M(s, h1 - 3), M(s, h1)], 'rgba(30,14,8,.5)', 0.8); }, 1.6);
  shape([P(a, y1, h1), P(z, y1, h1), P(z, y, h1), P(a, y, h1)], tone(era >= 4 ? S : wood, era >= 4 ? 1.12 : 1.18), () => { if (near && era < 4) for (let v = a + 0.16; v < z; v += 0.16) pen([P(v, y1, h1), P(v, y, h1)], 'rgba(30,14,8,.45)', 0.7); }, 1.4);
  // guarda-corpo: a ponta de lá, a de cá e a frente
  const rail = M => { const k = Math.max(2, Math.round(M.len / 5.6)); for (let i = 0; i <= k; i++) beam([M(M.len * i / k, h1), M(M.len * i / k, top)], i % k ? 1.2 : 2.2, era === 5 ? tone(S, 1.1) : wood); beam([M(0, top), M(M.len, top)], 2, era === 5 ? GOLD : tone(wood, 1.15)); };
  rail(face('R', y1, y, a)); rail(G); rail(F);
  const f = F.len / 2; for (const k of [-1, 1]) cloth(F, f + k * 26, top - 0.6, 8, 13.6, team, dark, era === 5);
}
// Trapeira: janelinha que sai do telhado
function dormer(x, yf, rf, h, era, team, up) {
  let lo = h - 3, hi = h + 30; for (let i = 0; i < 16; i++) { const q = (lo + hi) / 2; rf.at(q) > yf ? lo = q : hi = q; }
  const hb = lo, w = 0.17, ph = hb + 11, F = face('L', x - w, x + w, yf), S = stoneOf(era), c = era === 5 ? S : PLASTER, bk = rf.at(ph);
  shape([P(x + w, yf, hb - 1), P(x + w, yf, ph), P(x + w, bk, ph)], tone(c, lit('R')), null, 1.6);
  wallFace(F, hb, ph, c, () => { if (era === 5) stones(F, 0, F.len, hb, ph); else { beam([F(0, hb), F(0, ph)], 1.7, BEAM); beam([F(F.len, hb), F(F.len, ph)], 1.7, BEAM); } }, 1.6);
  windowAt(F, F.len / 2, 4.8, hb + 2.4, ph - 0.6, { ...up, cross: true });
  const r = gableRoof({ axis: 'y', a0: yf - 0.3, a1: yf, b0: x - w, b1: x + w, h: ph, H: 8, over: 0.07, sag: 0.3, up: 0.6, into: rf.at, both: true, c: roofOf(era), thick: 2, board: boardOf(era), kind: { size: 4.6, row: 3.8 }, gable: { c } });
  ridge(r, tone(roofOf(era), 1.2), 1.9); ball([r.tip[0], r.tip[1] - 1.2], 1.3, cap(era));
}
function stackAt(x, y, h0, h, era) {
  const c = era < 4 ? (era === 2 ? '#8f8a80' : '#a9604a') : stoneOf(era);
  lathe(x, y, [[h0, 0.13], [h - 4, 0.12], [h - 3, 0.16], [h, 0.155]], c, K => stones(K, -K.a, K.a, h0, h, { row: 3.6, block: 5 }), 1.7); lid(x, y, 0.1, h, '#2a1a1c', 0.9); plume(P(x, y, h + 1));
}
// Pilha de barris deitados, com torneira
function kegs(x, ya, yb, era) {
  const r = 7.6, d = r * 2 / EDGE_PX * 1.02, keg = (cx, h, c) => {
    const all = Array.from({ length: 15 }, (_, i) => i / 14), rr = t => r * (0.86 + 0.14 * Math.sin(Math.PI * t)), at = (t, k = 0) => disc(cx, lerp(ya, yb, t), h, rr(t) + k);
    for (const t of all) shape(at(t, 0.9), OUT, null, 0);
    for (const t of all) shape(at(t), tone(c, 0.8), null, 0);
    for (const t of all) { const p = P(cx + 0.03, lerp(ya, yb, t), h + rr(t) * 0.55); oval(p[0], p[1], r * 0.62, r * 0.4, tone(c, 1.05)); }
    for (const t of [0.12, 0.38, 0.72, 0.94]) { const q = disc(cx, lerp(ya, yb, t), h, rr(t)); pen(q.slice(-4).concat(q.slice(0, 12)), '#565560', 1.5); }
    shape(at(1), '#c4935a', () => { if (near) for (const u of [-0.5, 0, 0.5]) { const a = P(cx + u * d * 0.5, yb, h - r), e = P(cx + u * d * 0.5, yb, h + r); pen([a, e], 'rgba(60,32,16,.5)', 0.8); } }, 1.5);
    pen([...disc(cx, yb, h, r * 0.8), disc(cx, yb, h, r * 0.8)[0]], era === 5 ? GOLD : '#565560', 1.3);
    const p = P(cx, yb + 0.02, h - 2.6); beam([p, [p[0] - 0.6, p[1] + 3.4]], 1.5, GOLD); oval(p[0], p[1] - 0.6, 1.3, 1.2, GOLD, 0.8);
  };
  const w = tone(BEAM, 1.2); for (const y of [ya + 0.14, yb - 0.08]) beam([P(x - d * 1.05, y, 1), P(x + d * 1.05, y, 1)], 2.2, w);
  keg(x - d / 2, r + 1.6, '#96673c'); keg(x + d / 2, r + 1.6, '#a06f42'); keg(x, r + 1.6 + r * 1.74, '#9a6b3e');
}
function mug(x, y, h, k = 1) {
  const [a, c] = P(x, y, h); pen([[a + 2 * k, c - 1 * k], [a + 4 * k, c - 1.4 * k], [a + 3.8 * k, c - 3.8 * k], [a + 1.8 * k, c - 4 * k]], OUT, 1.9 * k); pen([[a + 2 * k, c - 1 * k], [a + 4 * k, c - 1.4 * k], [a + 3.8 * k, c - 3.8 * k], [a + 1.8 * k, c - 4 * k]], '#b98a55', 0.9 * k);
  shape([[a - 2.2 * k, c - 5 * k], [a - 1.9 * k, c], [a, c + 0.7 * k], [a + 1.9 * k, c], [a + 2.2 * k, c - 5 * k]], '#a8743f', () => pen([[a - 1 * k, c - 5 * k], [a - 0.9 * k, c]], '#d3a468', 0.9 * k), 1.1);
  oval(a, c - 5.2 * k, 2.4 * k, 1.4 * k, '#fff6de', 0.9);
}
const table = (x, y, w, d, h, c) => { for (const [u, v] of [[0.04, 0.04], [w - 0.04, 0.04], [0.04, d - 0.04], [w - 0.04, d - 0.04]]) beam([P(x + u, y + v), P(x + u, y + v, h)], 1.9, tone(c, 0.8)); block(x, y, w, d, h, 1.8, c); };
// Mesa comprida, dois bancos, canecas e um pernil
function feast(x, y, era) {
  const c = era === 5 ? '#b07a45' : '#a2703f';
  table(x - 0.4, y - 0.36, 0.8, 0.13, 5, tone(c, 0.92));
  table(x - 0.44, y - 0.16, 0.88, 0.32, 9, c);
  mug(x - 0.3, y - 0.04, 10.8, 0.95); mug(x + 0.3, y + 0.06, 10.8, 0.95); mug(x + 0.12, y - 0.08, 10.8, 0.95);
  const [a, q] = P(x - 0.06, y + 0.04, 10.8); oval(a, q, 5, 2.6, '#e8e0cd', 1.1); oval(a - 0.4, q - 1.8, 3.2, 2.2, '#b5672f', 1.1); oval(a - 1.2, q - 2.4, 1.3, 0.8, '#dc9455'); beam([[a + 2.4, q - 2.2], [a + 4.6, q - 3.2]], 1.1, '#f3ead2');
  table(x - 0.4, y + 0.27, 0.8, 0.13, 5, tone(c, 1.05));
}
// Mesa do contrato: papel, pena e bolsa de ouro, com o cepo das armas ao lado
function contract(x, y, era) {
  table(x - 0.2, y - 0.17, 0.42, 0.34, 9, era === 5 ? '#b07a45' : '#a2703f');
  shape([P(x - 0.15, y - 0.06, 10.9), P(x + 0.04, y - 0.06, 10.9), P(x + 0.04, y + 0.14, 10.9), P(x - 0.15, y + 0.14, 10.9)], '#f6ecd0', () => { for (const v of [0, 0.05]) pen([P(x - 0.11, y + v, 11), P(x, y + v, 11)], '#8a7350', 0.7); }, 1); const s = P(x - 0.01, y + 0.1, 11); oval(s[0], s[1], 1.1, 0.8, '#c8402f');
  const [a, c] = P(x + 0.13, y, 10.8); shape([[a - 3.4, c], [a - 3.6, c - 2.8], [a - 1.4, c - 5], [a - 2, c - 6.6], [a + 2, c - 6.6], [a + 1.4, c - 5], [a + 3.6, c - 2.8], [a + 3.4, c], [a, c + 1]], '#9a6a3a', () => oval(a - 1.4, c - 2.8, 1.2, 1.6, '#c99458'), 1.4); pen([[a - 1.4, c - 5], [a + 1.4, c - 5]], GOLD, 1.1);
  for (const [u, v] of [[-4.6, 1.6], [-2, 2.8], [1, 3]]) oval(a + u, c + v, 1.5, 1, GOLD, 0.9);
}
// Placa: poste com braço, tábua pendurada e a caneca sobre a cor do time
function sign(x, y, team, era) {
  const S = stoneOf(era), wood = era === 5 ? '#8a5b36' : era === 2 ? LOGS : tone(BEAM, 1.25), top = 42, ax = x + 0.52;
  if (era > 2) lathe(x, y, [[0, 0.13], [4, 0.11]], era === 3 ? WARM : S, null, 1.5);
  beam([P(x, y, era > 2 ? 4 : 0), P(x, y, top)], 3.4, wood); beam([P(x, y, top - 4), P(ax + 0.02, y, top - 4)], 2.4, wood); beam([P(x, y, top - 14), P(x + 0.2, y, top - 4.4)], 1.7, wood); ball(P(x, y, top + 1.8), 2, cap(era));
  const cx = x + 0.29, h = top - 17, M = (s, v) => P(cx + s / EDGE_PX, y + 0.02, v); for (const s of [-5, 5]) pen([M(s, h + 8), M(s, top - 5)], OUT, 1.5), pen([M(s, h + 8), M(s, top - 5)], era === 5 ? GOLD : '#8a919c', 0.8);
  const bd = q => [M(-8 + q, h + 8 - q), M(8 - q, h + 8 - q), M(8 - q, h - 5 + q * 0.4), M(0, h - 9.4 + q), M(-8 + q, h - 5 + q * 0.4)];
  shape(bd(0), era === 5 ? GOLD : '#8a5f3a', null, 1.7); shape(bd(1.5), team, null, 0.8);
  // caneca
  pen([M(3, h + 1.6), M(5.4, h + 1), M(5.2, h - 3), M(3, h - 3.4)], OUT, 2.4); pen([M(3, h + 1.6), M(5.4, h + 1), M(5.2, h - 3), M(3, h - 3.4)], '#f3d28a', 1.2);
  shape([M(-3.6, h + 3), M(3.2, h + 3), M(2.8, h - 5), M(-3.2, h - 5)], '#f0b83c', () => { pen([M(-1.6, h + 3), M(-1.4, h - 5)], '#ffe7a0', 1.2); pen([M(1.4, h + 3), M(1.2, h - 5)], '#c98a22', 1); }, 1.2);
  for (const [s, v, r] of [[-3, 3.6, 1.9], [0, 4.6, 2.3], [2.8, 3.6, 1.9]]) { const p = M(s, h + v); oval(p[0], p[1], r, r * 0.9, '#fffaf0', 1); } for (const [s, v, r] of [[-3, 3.4, 1.6], [0, 4.2, 2], [2.8, 3.4, 1.6]]) { const p = M(s, h + v); oval(p[0], p[1], r, r * 0.9, '#fffaf0'); }
}
