// =====================================================================
// MERCADO (Eras II a V), POÇO DE OURO E PEDREIRA PROFUNDA (Eras IV e V), com as peças de build-kit.js
//   Mercado: salão aberto no fundo e duas barracas de toldo na frente
//   Poço de ouro: castelete com a roda no alto do poço, casa do guincho, trilho e carrinho
//   Pedreira profunda: cava em degraus, guindaste com um bloco pendurado e a casa do guincho
// A forma diz a função, o material diz a era.
// =====================================================================
import { ctx } from './draw.js';
import { BEAM, CANVAS, GOLD, GRAY, HONEY, LOGS, PLASTER, WARM, EDGE_PX, OUT, P, R, arch, ball, barrel, beam, bush, cloth, corbels, face, gableRoof, gateAt, lathe, lerp, lid, lit, near, oval, pad, pen, pennant, rock, scene, shape, soil, stones, tone, trace, under, wallFace, windowAt } from './build-kit.js';
import { BOARD, PLANK, crate, front, kit, lash, planks, ridge, sackAt, timber } from './homes-art.js';
import { cart, mass, ore, ring, roofOf, tracks } from './works-art.js';

export const stoneOf = era => era === 5 ? HONEY : GRAY;
// Praça calçada, com algumas lajes marcadas
export function paving(r, era) {
  if (era === 4) pad(r, '#a39a86', 0.36, 1.2); else { pad(r, '#a3997c', 0.36, 1.2); pad(r - 0.06, '#c9bd9c', 0.33); }
  if (!near) return;
  for (let i = 0; i < r * 14; i++) { const x = (R() * 2 - 1) * (r - 0.35), y = (R() * 2 - 1) * (r - 0.35), w = 0.13 + R() * 0.08; pen([P(x, y), P(x + w, y), P(x + w, y + w * 0.8), P(x, y + w * 0.8), P(x, y)], era === 4 ? 'rgba(60,54,44,.2)' : 'rgba(110,84,40,.22)', 0.8); }
}

// ================================================================ MERCADO
export const drawMarketArt = (b, era) => scene(b, () => market(kit(b), era));
function market({ b, team, dark, clock }, era) {
  if (era === 2) soil(1.5); else if (era === 3) soil(1.5, { c: '#8a7a58' }); else paving(1.42, era);
  hall({ b, team, dark, clock }, era);
  if (era >= 4) cross(-0.2, 0.1, era); else sackAt(-0.12, 0.42, 0.85);
  if (era > 2) barrel(1.26, -0.06, 0.95); sackAt(1.3, 0.2, 0.8);
  stall(-0.88, 0.8, team, '#f4ecd8', era, ['#c8402f', '#e8b02c', '#6d9a3a']);
  stall(0.9, 0.8, era === 2 ? '#c99a45' : '#d9a43c', '#f4ecd8', era, ['#b7793f', '#e3c9a0', '#8d4a6a']);
  crate(-0.12, 1.0, 0.28, 9); sackAt(0.22, 1.2, 0.95); sackAt(0.0, 1.32, 0.8);
}
// Salão do fundo: três vãos na frente, balcão com mercadoria dentro
function hall({ b, team, dark, clock }, era) {
  const x0 = -1.22, x1 = 1.12, y0 = -1.24, y1 = -0.42, h = [0, 0, 29, 31, 34, 36][era], S = stoneOf(era);
  const L = face('L', x0, x1, y1), Rr = face('R', y0, y1, x1), n = 3, bay = L.len / n;
  front(b, x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, h);   // front() conta a partir do meio de um lote 2x2
  const goods = (M, s0, s1, hh) => { const c = ['#c8402f', '#e8b02c', '#6d9a3a', '#e3c9a0', '#b7793f']; for (let s = s0, i = 0; s <= s1; s += 4.6, i++) { const p = M(s, hh); oval(p[0], p[1], 2.3, 1.9, c[i % 5], 1.1); } };
  if (era >= 4) {   // arcada de pedra
    const vault = (M, s, w, top) => { shape(arch(M, s, w + 6.4, 0, top + 3), tone(S, 1.14), null, 1.2); shape(arch(M, s, w, 0, top), '#2c1d18', () => { const p = M(s, 9); oval(p[0], p[1], w * 0.6, 7, 'rgba(255,176,84,.3)'); wallFace(M, 0, 8, '#7d5535', () => pen([M(0, 7), M(M.len, 7)], '#b98a56', 1.8), 0); goods(M, s - w / 2 + 3, s + w / 2 - 2, 9.4); }, 1.4); };
    wallFace(Rr, 0, h, S, () => stones(Rr, 0, Rr.len, 0, h)); vault(Rr, Rr.len / 2, 14, 22);
    wallFace(L, 0, h, S, () => stones(L, 0, L.len, 0, h)); for (let i = 0; i < n; i++) vault(L, bay * (i + 0.5), 16.5, 22);
    for (let i = 1; i < n; i++) cloth(L, bay * i, h - 7.5, 6.4, 13, team, dark, era === 5);
    for (const M of [Rr, L]) under(M, 0, M.len, h, 7, 0.34);
  } else {
    const B = face('L', x0, x1, y0 + 0.06), wall = era === 2 ? PLANK : PLASTER, post = era === 2 ? LOGS : tone(BEAM, 1.2);
    wallFace(B, 0, h, wall, () => era === 2 ? planks(B, 1, h, 4) : timber(B, 0, h, 6), 1.6);
    const pole = (x, y) => { if (era === 3) lathe(x, y, [[0, 0.1], [4, 0.09]], WARM, null, 1.5); beam([P(x, y, era === 3 ? 4 : 0), P(x, y, h)], 3.6, post); };
    pole(x1, y0);
    const C = face('L', x0 + 0.14, x1 - 0.14, y1 - 0.1), CR = face('R', y0 + 0.24, y1 - 0.1, x1 - 0.14);   // balcão comprido
    for (const M of [CR, C]) wallFace(M, 0, 9, era === 2 ? '#a2703f' : PLASTER, () => era === 2 ? planks(M, 0, 9, 3) : timber(M, 0, 9, Math.max(1, Math.round(M.len / 12))), 1.5);
    shape([P(x0 + 0.1, y0 + 0.24, 9), P(x1 - 0.1, y0 + 0.24, 9), P(x1 - 0.1, y1 - 0.06, 9), P(x0 + 0.1, y1 - 0.06, 9)], '#c08c56', null, 1.5);
    goods(C, 4, C.len - 3, 11.6);
    for (let i = 0; i <= n; i++) pole(lerp(x0, x1, i / n), y1);
    for (let i = 0; i < n; i++) for (const [a, z] of [[0, 0.24], [1, 0.76]]) beam([L(bay * (i + a), h - 10), L(bay * (i + z), h - 1)], 1.7, tone(post, 0.92));
  }
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H: [0, 0, 17, 20, 22, 23][era], over: 0.14, sag: era === 2 ? 2 : 1.5, up: era === 2 ? 3 : 2, c: roofOf(era), thick: 2.7, board: era === 2 ? BOARD : era === 5 ? '#8a6b3c' : BEAM, kind: { size: 5.6, row: 4.8 },
    gable: { c: era === 2 ? PLANK : era === 3 ? PLASTER : S, paint: G => {
      const H = [0, 0, 17, 20, 22, 23][era];
      if (era === 2) for (let s = -20; s <= 20; s += 4) pen([G(s, h - 2), G(s, h + 20)], 'rgba(44,22,12,.5)', 0.8);
      else if (era === 3) { beam([G(0, h), G(0, h + H)], 1.7, BEAM); beam([G(-11, h), G(0, h + H - 6)], 1.6, BEAM); beam([G(11, h), G(0, h + H - 6)], 1.6, BEAM); } else { stones(G, -20, 20, h, h + H); const p = G(0, h + H * 0.42); oval(p[0], p[1], 3.2, 3.6, tone(S, 1.2), 1.1); oval(p[0], p[1], 1.9, 2.2, era === 5 ? '#3a5fa6' : '#2b3350'); }
      beam([G(-20, h + 0.6), G(20, h + 0.6)], 2.2, era >= 4 ? tone(S, 1.15) : BEAM); } } });
  if (era === 2) { ridge(rf, team, 3.2); lash(rf); } else { ridge(rf, tone(roofOf(era), era === 3 ? 1.14 : 1.2), 2.4); for (const p of [rf.tip, rf.tail]) ball([p[0], p[1] - 1.6], 1.7, era === 4 ? '#c6ccd3' : GOLD); }
  if (era < 4) pennant([rf.ridge[6][0], rf.ridge[6][1]], 14, 18, team, dark, false, clock);
}
// Barraca: balcão, quatro esteios e toldo listrado que cai para a frente, com babado
function stall(x, y, c1, c2, era, wares) {
  const w = 0.4, d = 0.27, hb = 24, hf = 17.5, wood = era === 2 ? LOGS : tone(BEAM, 1.25), S = stoneOf(era);
  for (const u of [-1, 1]) beam([P(x + u * (w - 0.04), y - d, 0), P(x + u * (w - 0.04), y - d, hb)], 2, wood);
  const L = face('L', x - w, x + w, y + d + 0.16), Rr = face('R', y - 0.08, y + d + 0.16, x + w), c = era === 2 ? '#a2703f' : era === 3 ? PLASTER : S;
  for (const M of [Rr, L]) wallFace(M, 0, 7.5, c, () => era === 2 ? planks(M, 0, 7.5, 2.6) : era === 3 ? timber(M, 0, 7.5, M === L ? 3 : 1) : stones(M, 0, M.len, 0, 7.5, { row: 3.8, block: 7 }), 1.5);
  const e = 0.03, at = (u, v) => P(x + u * (w + e), lerp(y - 0.08, y + d + 0.16 + e, v), 8.2);
  shape([at(-1, 0), at(1, 0), at(1, 1), at(-1, 1)], '#c08c56', null, 1.5);
  for (let i = 0; i < 3; i++) {   // caixas de mercadoria
    const u0 = -0.94 + i * 0.64, u1 = u0 + 0.6, q = [at(u0, 0.34), at(u1, 0.34), at(u1, 0.94), at(u0, 0.94)];
    shape(q.map(p => [p[0], p[1] - 1]), '#7a4d2b', null, 1);
    for (const [a, z, r] of [[0.25, 0.5, 1.9], [0.72, 0.48, 1.9], [0.48, 0.72, 2.1]]) { const p = at(lerp(u0, u1, a), z); oval(p[0], p[1] - 2, r, r * 0.86, wares[i], 0.9); oval(p[0] - 0.5, p[1] - 2.6, 0.6, 0.45, 'rgba(255,255,255,.5)'); }
  }
  for (const u of [-1, 1]) beam([P(x + u * (w - 0.04), y + d, 8), P(x + u * (w - 0.04), y + d, hf)], 2, wood);
  // toldo
  const W = w + 0.07, y0 = y - d - 0.07, y1 = y + d + 0.09, n = 6, top = (t, v) => P(x + lerp(-W, W, t), lerp(y0, y1, v), lerp(hb + 1, hf, v) - Math.sin(v * Math.PI) * 0.8);
  shape([top(1, 0), top(1, 0.5), top(1, 1), P(x + W, y1, hf - 4), P(x + W, lerp(y0, y1, 0.5), (hb + hf) / 2 - 4), P(x + W, y0, hb - 3)], tone(c1, lit('R') * 0.92), null, 1.5);   // aba do lado
  shape([top(0, 0), top(1, 0), top(1, 0.5), top(1, 1), top(0, 1), top(0, 0.5)], c1, () => {
    for (let i = 1; i < n; i += 2) shape([top(i / n, 0), top((i + 1) / n, 0), top((i + 1) / n, 0.5), top((i + 1) / n, 1), top(i / n, 1), top(i / n, 0.5)], c2, null, 0);
    pen([top(0, 0.03), top(1, 0.03)], 'rgba(255,255,255,.4)', 1.6); pen([top(0, 0.93), top(1, 0.93)], 'rgba(50,24,20,.16)', 2.4);
  }, 1.6);
  for (let i = 0; i < n; i++) {
    const a = top(i / n, 1), z = top((i + 1) / n, 1), m = [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2 + 5.4];
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0], a[1] + 2.4); ctx.quadraticCurveTo(m[0], m[1] + 1.8, z[0], z[1] + 2.4); ctx.lineTo(z[0], z[1]); ctx.closePath();
    ctx.fillStyle = tone(i % 2 ? c2 : c1, lit('L') === 1 ? 0.95 : 0.84); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.stroke();
  }
}
// Cruzeiro do mercado: degraus redondos, coluna e remate
function cross(x, y, era) {
  const S = stoneOf(era), plain = [[0, 3, 0.3], [3, 6, 0.21]];
  for (const [h0, h1, r] of plain) { lathe(x, y, [[h0, r], [h1, r]], S, null, 1.5); lid(x, y, r, h1, tone(S, 1.16), 1.4); }
  lathe(x, y, [[6, 0.1], [9, 0.065], [22, 0.055], [24, 0.1], [26, 0.1]], tone(S, 1.05), m => ring(m, 23, era === 5 ? GOLD : tone(S, 0.8), 1), 1.5);
  ball(P(x, y, 28.6), 3, era === 5 ? GOLD : '#c6ccd3');
}

// ================================================================ CASA DO GUINCHO (Poço e Pedreira)
function hut({ b, team, dark }, x0, x1, y0, y1, era) {
  const S = stoneOf(era), h = era === 5 ? 28 : 26, L = face('L', x0, x1, y1), Rr = face('R', y0, y1, x1);
  front(b, x0, y0, x1, y1, h);
  for (const M of [Rr, L]) wallFace(M, 0, h, S, () => { stones(M, 0, M.len, 0, h); if (era === 5) pen([M(0, 3), M(M.len, 3)], tone(S, 1.2), 2); under(M, 0, M.len, h, 6, 0.34); });
  gateAt(L, L.len / 2, 9.6, 14, { stone: S, wood: '#7d4a2a', trim: era === 5 ? GOLD : undefined });
  cloth(Rr, Rr.len / 2, h - 8, 7.6, 12.6, team, dark, era === 5);
  const H = 13, rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H, over: 0.1, sag: 1, up: 1.4, c: roofOf(era), thick: 2.4, board: era === 5 ? '#8a6b3c' : BEAM, kind: { size: 5, row: 4.2 }, gable: { c: S, paint: G => { stones(G, -16, 16, h, h + H); beam([G(-16, h + 0.6), G(16, h + 0.6)], 1.8, tone(S, 1.15)); } } });
  ridge(rf, tone(roofOf(era), 1.2), 2.2); for (const p of [rf.tip, rf.tail]) ball([p[0], p[1] - 1.4], 1.5, era === 5 ? GOLD : '#c6ccd3');
}
export const rope = (a, c, w = 1) => { pen([a, c], OUT, w + 0.8); pen([a, c], '#c9ab76', w * 0.7); };

// ================================================================ POÇO DE OURO
export const drawDeepMineArt = (b, era) => scene(b, () => deepMine(kit(b), era));
function deepMine(k, era) {
  const S = stoneOf(era), gold = ore(false), wood = era === 5 ? '#8a5b36' : '#7c5233';
  soil(1.04, { c: '#80663f' });
  mass(-0.5, -0.66, 15, 16, '#8f7c66', 1); mass(-0.18, -0.74, 13, 20, '#94806a', 3); mass(-0.76, -0.42, 9, 9, '#94806a', 4);   // rocha tirada do poço
  gold(-0.2, -0.6, 7, 2.4); gold(-0.5, -0.52, 5, 2.8); gold(-0.36, -0.5, 3, 1.8);
  // poço: anel de pedra e o buraco
  const x = 0.34, y = -0.12, r = 0.33, top = 46;
  const A = 0.56, B = 0.17, on = (u, v, t) => P(x + u * lerp(A, B, t), y + v * lerp(A, B, t), top * t);
  const leg = (u, v) => { beam([on(u, v, 0), on(u, v, 1)], 3, wood); if (era === 5) lathe(x + u * A, y + v * A, [[0, 0.075], [5, 0.06]], S, null, 1.3); };
  const tie = (a, c, t, w = 1.9) => beam([on(...a, t), on(...c, t)], w, wood), W = [-1, 0], N = [0, -1], E = [1, 0], F = [0, 1];   // fundo: W e N; frente: F e E
  leg(...W); leg(...N); tie(W, N, 0.42);
  lathe(x, y, [[0, r], [7, r * 0.96]], S, m => stones(m, -m.a, m.a, 0, 7, { row: 3.6, block: 7 }), 1.8);
  lid(x, y, r * 0.96, 7, tone(S, 1.16), 1.6); lid(x, y, r * 0.72, 7, '#170f0c', 1.4);
  // roda no alto, corda e balde de minério
  hut(k, -0.92, -0.3, 0.08, 0.68, era);
  const hub = top + 6, q = 8.4, hx = x - 0.12, at = (a, d, z = 0) => P(hx + Math.cos(a) * d / EDGE_PX, y + z, hub + Math.sin(a) * d), loop = (d, z) => Array.from({ length: 25 }, (_, i) => at(i / 24 * Math.PI * 2, d, z));
  tie(W, N, 1, 2.2); tie(W, F, 0.42); tie(N, E, 0.42);
  rope(P(-0.34, 0.16, 24), at(Math.PI * 0.72, q));
  rope(at(0, q), P(hx + q / EDGE_PX, y, 26)); bucket(hx + q / EDGE_PX, y, 17, gold);
  beam(loop(q, -0.03), 2, '#565c66'); beam(loop(q, 0.03), 2, '#8a919c');
  for (let i = 0; i < 4; i++) beam([at(i * Math.PI / 4, q - 1, 0.03), at(i * Math.PI / 4 + Math.PI, q - 1, 0.03)], 1.1, '#8a919c');
  const c = at(0, 0, 0.05); oval(c[0], c[1], 2.4, 2.6, GOLD, 1.2);
  leg(...F); leg(...E); tie(F, E, 0.42); tie(W, F, 1, 2.2); tie(N, E, 1, 2.2); tie(F, E, 1, 2.4);
  tracks(0.02, 0.47, 1); cart(0.02, 0.73, gold);
  gold(0.5, 0.62, 1, 2.2); gold(0.6, 0.54, 1, 1.6);
  // A perna de trás do castelete leva a bandeirinha do time (o ícone do menu fica como estava)
  if (era === 4 && !k.b.icon) pennant(on(...N, 1), 13, 15, k.team, k.dark, false, k.clock);
  if (era === 5 && !k.b.icon) pennant(on(...N, 1), 13, 15, k.team, k.dark, true, k.clock);
}
function bucket(x, y, h, lump) {
  const a = P(x, y, h + 9); rope([a[0], a[1]], P(x - 0.09, y, h + 5)); rope([a[0], a[1]], P(x + 0.09, y, h + 5));
  lathe(x, y, [[h - 3, 0.075], [h + 5, 0.11]], '#96673e', m => { for (const v of [h - 0.6, h + 3]) ring(m, v, '#7b818a', 1.2); }, 1.4); lid(x, y, 0.11, h + 5, '#4a2f1c', 1.2); lump(x, y, h + 6, 2.4);
}

// ================================================================ PEDREIRA PROFUNDA
export const drawDeepQuarryArt = (b, era) => scene(b, () => quarry(kit(b), era));
const ROCKY = '#bdb5a5';
export function block(x, y, w, d, h, t, c = '#d8d1c1') {   // bloco talhado
  for (const M of [face('R', y, y + d, x + w), face('L', x, x + w, y + d)]) wallFace(M, h, h + t, c, () => { if (near) pen([M(1.4, h + t - 1.6), M(M.len - 1.4, h + t - 1.6)], 'rgba(255,255,255,.35)', 0.8); }, 1.5);
  shape([P(x, y, h + t), P(x + w, y, h + t), P(x + w, y + d, h + t), P(x, y + d, h + t)], tone(c, 1.12), null, 1.5);
}
function quarry(k, era) {
  const S = stoneOf(era), wood = era === 5 ? '#8a5b36' : '#7c5233';
  soil(1.04, { c: '#8f866f' });
  mass(-0.72, -0.72, 13, 14, '#a8a092', 2); mass(-0.46, -0.84, 9, 9, '#a8a092', 4);
  hut(k, -0.2, 0.44, -0.96, -0.4, era);
  // cava: degraus que descem, com as paredes do fundo à mostra; a beira da frente recorta
  const x0 = -0.9, y0 = -0.32, n = 1.24, rim = [], j = i => Math.sin(i * 5.3) * 0.04;
  for (const [ax, ay, bx, by] of [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]]) for (let t = 0; t < 1; t += 0.2) { const cut = t === 0 ? 0.05 : 0, u = lerp(ax, bx, t), v = lerp(ay, by, t); rim.push(P(x0 + (lerp(u, 0.5, cut)) * n + j(rim.length), y0 + lerp(v, 0.5, cut) * n + j(rim.length + 7))); }
  shape(rim, ROCKY, () => {
    let from = 0;
    for (const [a, h, c] of [[0.1, 9, 1], [0.27, 18, 0.88], [0.45, 26, 0.74]]) {
      const xa = x0 + a * n, ya = y0 + a * n, x1 = x0 + n * 1.1, y1 = y0 + n * 1.1, q = era === 5 ? '#cbbd9b' : ROCKY;
      const wall = (p, r, kk) => shape([[...p, -from], [...r, -from], [...r, -h], [...p, -h]].map(v => P(...v)), tone(q, kk * c), () => { const m = -lerp(from, h, 0.5); pen([P(...p, m), P(...r, m)], 'rgba(50,40,34,.3)', 0.8); for (let i = 1; i < 10; i++) { const t = i / 10 + j(i * 3) * 0.6, g = v => P(lerp(p[0], r[0], t), lerp(p[1], r[1], t), v); pen(i % 2 ? [g(-from), g(m)] : [g(m), g(-h)], 'rgba(50,40,34,.34)', 0.8); } }, 1.5);
      wall([xa, ya], [xa, y1], lit('R') * 0.92); wall([xa, ya], [x1, ya], lit('L') * 0.92);
      shape([[xa, ya], [x1, ya], [x1, y1], [xa, y1]].map(v => P(...v, -h)), tone(q, 1.12 * c), null, 1.5); from = h;
    }
    for (const [u, v, h, q] of [[0.2, 0.8, 9, 2.6], [0.17, 0.5, 9, 1.9], [0.78, 0.2, 9, 2.2], [0.36, 0.62, 18, 2.2]]) rock(...P(x0 + u * n, y0 + v * n, -h), q, '#d2cabb');
    for (const d of [-0.05, 0.05]) beam([P(x0 + 0.38 * n + d, y0 + 0.24 * n, -9), P(x0 + 0.38 * n + d, y0 + 0.06 * n, 3)], 1.2, wood);   // escada
    for (let i = 1; i < 5; i++) beam([P(x0 + 0.38 * n - 0.05, y0 + lerp(0.24, 0.06, i / 5) * n, lerp(-9, 3, i / 5)), P(x0 + 0.38 * n + 0.05, y0 + lerp(0.24, 0.06, i / 5) * n, lerp(-9, 3, i / 5))], 0.8, wood);
    const w = -26; block(x0 + 0.66 * n, y0 + 0.56 * n, 0.2, 0.16, w, 5, '#cfc8b8');
    trace(rim); ctx.strokeStyle = 'rgba(30,20,16,.35)'; ctx.lineWidth = 7; ctx.stroke();
  }, 2.2);
  for (const [u, v, r] of [[-0.98, 0.1, 3.4], [-0.94, 0.72, 2.8], [-0.4, 0.98, 3], [0.1, 0.97, 2.4], [0.4, 0.82, 3], [-0.7, -0.36, 2.8]]) rock(...P(u, v), r, '#b0a99a');
  // blocos prontos
  block(0.52, 0.42, 0.36, 0.24, 0, 6.5); block(0.52, 0.7, 0.36, 0.24, 0, 6.5); block(0.55, 0.55, 0.34, 0.24, 6.5, 6.5);
  // guindaste: mastro com escoras, braço sobre a cava e um bloco pendurado
  const mx = 0.86, my = 0.02, top = 48, tip = P(-0.24, 0.26, 52), m = v => P(mx, my, v);
  const stay = (u, v) => beam([P(mx + u, my + v), m(15)], 2, wood);
  stay(-0.24, 0); stay(0, -0.2);
  if (era === 5) lathe(mx, my, [[0, 0.1], [5, 0.09]], S, null, 1.5);
  beam([m(era === 5 ? 5 : 0), m(top)], 3.6, wood); stay(0, 0.26); stay(0.2, 0);
  beam([m(top - 20), [lerp(m(top)[0], tip[0], 0.5), lerp(m(top - 8)[1], tip[1], 0.5)]], 2.2, wood);
  beam([m(top - 8), tip], 3, wood); rope(m(top), tip);
  const g = [tip[0], tip[1] + 2]; oval(g[0], g[1], 2.6, 2.8, era === 5 ? GOLD : '#8a919c', 1.3);
  const hang = P(-0.24, 0.26, 26); rope([g[0], g[1] + 2], hang); for (const u of [-0.12, 0.12]) rope(hang, P(-0.24 + u, 0.26, 20));
  block(-0.38, 0.16, 0.28, 0.2, 13, 7);
  ball(m(top + 2), 2, era === 5 ? GOLD : '#c6ccd3');
  // O mastro do guindaste leva a bandeirinha do time (Era IV: o estandarte da casa do guincho quase não se lê; o ícone do menu fica como estava)
  if (era === 4 && !k.b.icon) pennant(m(top + 3), 13, 15, k.team, k.dark, false, k.clock);
  if (era === 5 && !k.b.icon) pennant(m(top + 3), 13, 15, k.team, k.dark, true, k.clock);
}
