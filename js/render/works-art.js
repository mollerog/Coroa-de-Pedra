// =====================================================================
// MOINHO, SERRARIA E MINA (Eras II a V), com as peças em curva de build-kit.js
//   Moinho: torre redonda; as velas crescem com as pesquisas (nível 1 a 3)
//   Serraria: telheiro aberto com a serra à vista (braçal, de quadro, com roda d'água)
//   Mina: morro de rocha com a boca do túnel, trilho e carrinho, na própria jazida
// A forma diz a função, o material diz a era.
// =====================================================================
import { ctx } from './draw.js';
import { roofTeam, BEAM, CANVAS, GOLD, GRAY, HONEY, LOGS, PLASTER, SLATE, TILE, WARM, EDGE_PX, OUT, P, R, arch, ball, beam, bush, cloth, cone, corbels, face, gableRoof, gateAt, lathe, lerp, lid, lit, log, near, oval, pad, pen, pennant, rock, scales, scene, shape, soil, standard, stones, tone, trace, under, wallFace, windowAt } from './build-kit.js';
import { BOARD, PLANK, SHINGLE, body, crate, door, footing, front, gableWall, kit, lash, planks, ridge, sackAt, timber } from './homes-art.js';

// Chão por era: terra que some na grama (II e III), calçada de pedra (IV e V)
const base = era => { if (era === 2) soil(1.02); else if (era === 3) soil(1.02, { c: '#8a7a58' }); else if (era === 4) pad(0.95, '#a39a86', 0.36, 1.2); else { pad(0.95, '#a3997c', 0.36, 1.2); pad(0.89, '#c9bd9c', 0.33); } };
export const roofOf = era => [0, 0, SHINGLE, TILE, SLATE, SLATE][era];
export const ring = (M, y, c, w) => pen(Array.from({ length: 13 }, (_, i) => M(lerp(-M.a, M.a, i / 12), y)), c, w);

// ================================================================ MOINHO
export const drawMillArt = (b, era, tier) => scene(b, () => (b.model ? postMill : mill)(kit(b), era, tier));
function mill({ b, team, dark, clock }, era, tier) {
  base(era);
  const x = -0.14, y = -0.14, r = 0.54, q = 0.37, H = [0, 0, 47, 51, 56, 60][era], S = era === 5 ? HONEY : GRAY;
  front(b, x - r * 0.7, y - r * 0.7, x + r * 0.7, y + r * 0.7, H);
  const prof = [[0, r * 1.05], [6, r], [H * 0.55, lerp(r, q, 0.6)], [H, q]];
  const M = lathe(x, y, prof, era === 2 ? PLANK : era === 3 ? PLASTER : S, m => {
    if (era === 2) {
      for (let s = -m.a; s <= m.a; s += 5) { pen([m(s, 0), m(s, H)], 'rgba(44,22,12,.5)', 0.8); pen([m(s + 1.4, 0), m(s + 1.4, H)], 'rgba(255,232,190,.2)', 0.8); }
      for (const h of [H * 0.36, H * 0.72]) { ring(m, h, OUT, 3.2); ring(m, h, BOARD, 2.1); }
    } else if (era === 3) {
      const c = BEAM, hs = [11, H * 0.52, H - 3], n = 6;
      for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { const a = lerp(-m.a, m.a, i / n), z = lerp(-m.a, m.a, (i + 1) / n); pen((i + k) % 2 ? [m(a, hs[k]), m(z, hs[k + 1])] : [m(z, hs[k]), m(a, hs[k + 1])], c, 1.4); }
      for (let i = 0; i <= n; i++) { const a = lerp(-m.a, m.a, i / n); pen([m(a, 8), m(a, H)], c, 1.8); }
      for (const h of hs) ring(m, h, c, 2.4);
      trace([...Array.from({ length: 13 }, (_, i) => m(lerp(-m.a, m.a, i / 12), 9)), ...Array.from({ length: 13 }, (_, i) => m(lerp(m.a, -m.a, i / 12), -3))]); ctx.fillStyle = tone(WARM, 0.92); ctx.fill(); stones(m, -m.a, m.a, 0, 9, { row: 4.6, block: 8 }); ring(m, 9, OUT, 1.2);
    } else {
      stones(m, -m.a, m.a, 0, H);
      ring(m, H * 0.4, tone(S, 1.22), 2.4); ring(m, H * 0.4 - 1.8, 'rgba(60,40,30,.4)', 0.9);
      if (era === 5) ring(m, H - 7, GOLD, 1.6);
      corbels(m, -m.a, m.a, H - 2, 5);
    }
    under(m, -m.a, m.a, H, 6, 0.34);
  });
  if (era === 2) for (let i = 0; i <= 12; i++) { const a = lerp(-0.95, 0.95, i / 12) * Math.PI / 2, d = r * 1.12, u = Math.sin(a + Math.PI / 4), v = Math.cos(a + Math.PI / 4); if (Math.abs(a + Math.PI / 4) > 0.3) { const p = P(x + u * d, y + v * d); rock(p[0], p[1], 2.8 + R(), i % 2 ? '#a09a90' : '#85807a'); } }
  // porta, janela e estandarte, um acima do outro, no eixo da face esquerda
  const s = M.at('L');
  if (era >= 4) gateAt(M, s, 9.4, 13, { stone: S, wood: '#7d4a2a', trim: era === 5 ? GOLD : undefined }); else door(M, s, 9.4, 14, { frame: tone(BEAM, 1.1), trim: era === 3 ? team : undefined });
  const W = { frame: era >= 4 ? tone(S, 1.15) : tone(BEAM, 1.1), glass: era === 5 ? '#3a5fa6' : era === 3 ? '#f2c766' : '#2b3350', cross: era >= 3, tip: era < 4 ? 0.7 : 1.2 };
  if (era >= 4) { cloth(M, s, H - 8, 8, 12.6, team, dark, era === 5); windowAt(M, s, 4.6, H * 0.4 + 2, H * 0.4 + 8, W); } else windowAt(M, s, 5.4, H * 0.57, H * 0.57 + 9, W);
  windowAt(M, M.at('R') * 1.1, 4.4, H * 0.16, H * 0.16 + 8, { ...W, cross: false });
  if (tier >= 2) millstone(x + r + 0.12, y + 0.42);
  // chapéu da torre
  const top = cone(x, y, q * 1.08, H, 23, roofOf(era), { size: 5.4, row: 4.4, rim: era === 5 ? GOLD : undefined, prof: [[H - 2.5, q * 1.36], [H + 6, q * 1.12], [H + 16, q * 0.52], [H + 23, 0.03]] });
  if (era === 2 || (era === 3 && b.icon)) pennant([top[0], top[1] + 1], 12, 14, team, dark, false, clock); else ball(top, 1.9, era !== 4 ? GOLD : '#c6ccd3');
  sails(x + q * 0.9, x + q * 1.36 + 0.12, y, H + 4, tier, team, era);
  if (era === 3 && !b.icon) standard(-0.82, 0.46, 38, { team, dark }, false, 8, 16);
  sackAt(-0.66, 0.68, 0.85); sackAt(-0.46, 0.76, 0.75); if (era >= 4) bush(...P(0.78, 0.4), 3.6); else sackAt(0.5, 0.72, 0.7);
}
// Saia de telha de quatro lados em volta da casinha (só as duas faces que se veem)
function skirt(x, y, a, c2, h0, h1, c, rim) {
  for (const side of ['R', 'L']) {
    const S = (u, v) => { const q = lerp(a, c2, v), t = q * (2 * u - 1), h = lerp(h0, h1, v); return side === 'L' ? P(x + t, y + q, h) : P(x + q, y - t, h); };
    const pts = [S(0, 0), S(1, 0), S(1, 1), S(0, 1)];
    shape([S(0, 0), S(1, 0), [S(1, 0)[0], S(1, 0)[1] + 2.2], [S(0, 0)[0], S(0, 0)[1] + 2.2]], tone(rim || c, 0.6 * lit(side)), null, 1.6);
    shape(pts, tone(c, lit(side)), () => { scales(S, 2 * a * EDGE_PX, 16, { size: 5, row: 4.4 }); pen([S(0, 0.05), S(1, 0.05)], rim || 'rgba(255,240,210,.35)', 1.5); }, 1.8);
  }
  pen([P(x + a, y + a, h0), P(x + c2, y + c2, h1)], tone(rim || c, 1.24), 1.8);
}
function postMill({ b, team, dark, clock }, era, tier) {
  base(era);
  const x = -0.12, y = -0.12, k = [0, 0, 19, 20, 22, 23][era], H = [0, 0, 47, 51, 55, 58][era], S = era === 5 ? HONEY : GRAY, stone = era >= 4, roof = roofOf(era);
  const w = 0.5, bc = era === 2 ? PLANK : era === 3 ? WARM : S;
  front(b, x - w, y - w, x + w, y + w, k);
  const [FL] = body(x - w, x + w, y - w, y + w, 0, k, bc, m => {
    if (era === 2) { for (let s = 5; s < m.len; s += 5) { pen([m(s, 0), m(s, k)], 'rgba(44,22,12,.5)', 0.8); pen([m(s + 1.4, 0), m(s + 1.4, k)], 'rgba(255,232,190,.2)', 0.8); } } else stones(m, 0, m.len, 0, k, era === 3 ? { row: 4.8, block: 8 } : undefined);
  }, 5);
  if (era === 2) for (const [u, v] of [[x + w, y - w], [x - w, y + w], [x + w, y + w]]) beam([P(u, v, 0), P(u, v, k)], 2.4, BOARD);
  if (era === 2) footing(x - w, x + w, y - w, y + w, 11);
  const s = FL.len / 2;
  if (stone) gateAt(FL, s, 9.4, 13, { stone: S, wood: '#7d4a2a', trim: era === 5 ? GOLD : undefined }); else door(FL, s, 9.4, 13, { frame: tone(BEAM, 1.1), trim: era === 3 ? team : undefined });
  if (tier >= 2) millstone(x + w + 0.18, y + 0.42);
  // saia de telha entre a base e a casinha
  skirt(x, y, w + 0.09, 0.38, k - 2, k + 8, roof, era === 5 ? GOLD : undefined);
  const x0 = x - 0.36, x1 = x + 0.36, y0 = y - 0.4, y1 = y + 0.4, h0 = k + 6, c = era === 2 ? PLANK : era === 5 ? HONEY : PLASTER;
  const [L] = body(x0, x1, y0, y1, h0, H, c, m => {
    if (era === 2) planks(m, h0 + 2, H, 3.6); else if (era === 5) { stones(m, 0, m.len, h0, H); pen([m(0, H - 3), m(m.len, H - 3)], GOLD, 1.6); } else timber(m, h0, H, 2);
  }, 5), m = L.len / 2;
  if (era === 2) for (const [u, v] of [[x1, y0], [x0, y1], [x1, y1]]) beam([P(u, v, h0), P(u, v, H)], 2.2, BOARD);
  if (stone) cloth(L, m * 0.8, H - 11.4, 7.6, 12.6, team, dark, era === 5); else windowAt(L, era === 3 ? m * 0.5 : m, 4.8, h0 + 6, h0 + 14, { frame: tone(BEAM, 1.1), glass: era === 3 ? '#f2c766' : '#2b3350', cross: era === 3, tip: 0.7 });
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h: H, H: 18, over: 0.12, sag: 1.2, up: 2, c: roof, thick: 2.6, board: era === 5 ? '#8a6b3c' : BEAM, kind: { size: 5.2, row: 4.4 }, gable: gableWall(era, H, 18, false) });
  ridge(rf, era === 2 ? roofTeam(team) : tone(roof, 1.17), era === 2 ? 3 : 2.4); if (era === 2) lash(rf); else for (const p of [rf.tip, rf.tail]) ball([p[0], p[1] - 1.6], 1.6, era === 4 ? '#c6ccd3' : GOLD);
  if (!stone && (era !== 3 || b.icon)) pennant([rf.ridge[4][0], rf.ridge[4][1]], 12, 14, team, dark, false, clock);
  sails(x1, x1 + 0.27, y, H + 2, tier, team, era);
  if (era === 3 && !b.icon) standard(-0.82, 0.46, 38, { team, dark }, false, 8, 16);
  sackAt(-0.68, 0.66, 0.85); sackAt(-0.48, 0.74, 0.75); if (stone) bush(...P(0.78, 0.4), 3.6); else sackAt(0.5, 0.72, 0.7);
}
// Mó de reserva encostada na torre
function millstone(x, y) {
  const [a, c] = P(x, y, 7); oval(a + 1.8, c - 0.6, 6, 7.6, '#8d877c', 1.6); oval(a, c, 6, 7.6, '#beb7a8', 1.4);
  if (near) for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2; pen([[a + Math.cos(t) * 2.4, c + Math.sin(t) * 3], [a + Math.cos(t + 0.35) * 5, c + Math.sin(t + 0.35) * 6.4]], 'rgba(60,50,44,.5)', 0.7); }
  oval(a, c, 1.5, 1.9, '#3a302a', 0.9);
}
// Velas de ripa e pano, no plano virado para a direita
function sails(x0, x, y, h, tier, team, era) {
  const L = [0, 30, 35, 40][tier], w = L * 0.25, k = lit('R') === 1 ? 1.08 : 0.94;
  const at = (a, r, d) => { const u = Math.cos(a) * r - Math.sin(a) * d, v = Math.sin(a) * r + Math.cos(a) * d; return P(x, y - u / EDGE_PX, h + v); };
  beam([P(x0, y, h), P(x, y, h)], 4, BOARD);
  for (let i = 0; i < 4; i++) {
    const a = 0.96 + i * Math.PI / 2, r0 = L * 0.24, edge = [at(a, r0, 0.6), at(a, r0, w * 0.8), at(a, lerp(r0, L, 0.5), w * 1.08), at(a, L, w), at(a, L, 0.6)];
    shape(edge, tone(CANVAS, k * (i % 2 ? 1 : 0.95)), () => {
      if (tier === 3) { shape([at(a, L * 0.84, 0), at(a, L * 0.84, w * 1.2), at(a, L + 1, w * 1.2), at(a, L + 1, 0)], team, null, 0); }
      for (let r = r0 + 5; r < L - 1; r += 5) pen([at(a, r, 0), at(a, r, w * 1.1)], 'rgba(94,61,38,.65)', 0.8);
      pen([at(a, r0, w * 0.52), at(a, L, w * 0.55)], 'rgba(94,61,38,.65)', 0.8);
      pen([at(a, r0, 1.6), at(a, L, 1.6)], 'rgba(60,34,20,.28)', 2);
    }, 1.5);
    beam([at(a, 0, 0), at(a, L + 1.4, 0)], 1.9, BOARD);
  }
  const c = P(x, y, h); oval(c[0], c[1], 3.4, 3.9, tier === 3 || era === 5 ? GOLD : '#8a5f3a', 1.5); oval(c[0] - 0.8, c[1] - 1, 1, 1.1, 'rgba(255,245,210,.75)');
}

// ================================================================ SERRARIA
export const drawSawmillArt = (b, era, tier) => scene(b, () => sawmill(kit(b), era, tier));
function sawmill({ b, team, dark, clock }, era, tier) {
  base(era);
  const x0 = -0.78, x1 = tier === 3 ? 0.46 : 0.62, y0 = -0.8, y1 = -0.04, h = 30, S = era === 5 ? HONEY : GRAY;
  soil(0.8, { c: '#c79c5c', k: era < 4 ? 0.55 : 0.7, sq: 0.7, bits: 0 });   // serragem
  // fundo baixo, atrás da serra
  const B = face('L', x0, x1, y0 + 0.07);
  wallFace(B, 0, 17, era === 2 ? PLANK : era === 3 ? PLASTER : S, () => { if (era === 2) planks(B, 1, 17, 3.8); else if (era === 3) timber(B, 0, 17, 4); else stones(B, 0, B.len, 0, 17); }, 1.6);
  const pole = (x, y) => {
    if (era < 4) { if (era === 3) lathe(x, y, [[0, 0.095], [4, 0.085]], WARM, null, 1.5); beam([P(x, y, era === 3 ? 4 : 0), P(x, y, h)], era === 3 ? 3.2 : 3.6, era === 3 ? tone(BEAM, 1.2) : LOGS); return; }
    lathe(x, y, [[0, 0.125], [3, 0.095], [h - 5, 0.09], [h - 2, 0.125], [h, 0.125]], S, m => { stones(m, -m.a, m.a, 3, h - 4, { row: 5, block: 6 }); if (era === 5) ring(m, h - 3.4, GOLD, 1); }, 1.6);
  };
  pole(x1, y0);
  // madeira guardada lá dentro
  for (const [d, k] of [[0, 2.8], [0.17, 2.8], [0.085, 7]]) log(P(x0 + 0.2, -0.5 + d, k), P(x1 - 0.16, -0.5 + d, k), 2.8);
  pole(x0, y1); pole(x1, y1);
  const F = face('L', x0, x1, y1 + 0.1);
  if (era >= 4) for (const s of [0, F.len]) cloth(F, s, h - 7, 6.6, 13, team, dark, era === 5);
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H: 17, over: 0.14, sag: era === 2 ? 2 : 1.5, up: era === 2 ? 2.6 : 2, c: roofOf(era), thick: 2.6, board: era === 2 ? BOARD : era === 5 ? '#8a6b3c' : BEAM, kind: { size: 5.2, row: 4.4 },
    gable: { c: era === 2 ? PLANK : era === 3 ? PLASTER : S, paint: G => {
      if (era === 2) for (let s = -20; s <= 20; s += 4) pen([G(s, h - 2), G(s, h + 20)], 'rgba(44,22,12,.5)', 0.8);
      else if (era === 3) { beam([G(0, h), G(0, h + 18)], 1.7, BEAM); beam([G(-10, h), G(0, h + 13)], 1.6, BEAM); beam([G(10, h), G(0, h + 13)], 1.6, BEAM); } else stones(G, -20, 20, h, h + 18);
      beam([G(-20, h + 0.6), G(20, h + 0.6)], 2.2, era >= 4 ? tone(S, 1.15) : BEAM); } } });
  if (era === 2) { ridge(rf, roofTeam(team), 3.2); lash(rf); } else { ridge(rf, tone(roofOf(era), era === 3 ? 1.14 : 1.2), 2.4); for (const p of [rf.tip, rf.tail]) ball([p[0], p[1] - 1.6], 1.6, era === 4 ? '#c6ccd3' : GOLD); }
  if (era === 2 || (era === 3 && b.icon)) pennant([rf.ridge[6][0], rf.ridge[6][1]], 13, 16, team, dark, false, clock);
  if (tier === 3) wheel(x1 + 0.27, -0.36, 13, era);
  saw(-0.66, 0.5, 0.34, tier);
  // toras à esquerda e tábuas empilhadas à direita, na frente
  for (const [d, k] of [[0, 2.6], [0.16, 2.6], [0.08, 6.6]]) log(P(-0.86, 0.72 + d, k), P(-0.26, 0.72 + d, k), 2.5);
  boards(0.14, 0.66, tier);
  if (era === 3 && !b.icon) standard(-0.98, 1.0, 38, { team, dark }, false, 8, 16);
}
// Cavalete, tora e serra: 1 serra braçal, 2 e 3 quadro de vaivém
function saw(x0, x1, y, tier) {
  for (const x of [x0 + 0.16, x1 - 0.16]) { beam([P(x, y - 0.14), P(x, y + 0.05, 8)], 1.9, BOARD); beam([P(x, y + 0.14), P(x, y - 0.05, 8)], 1.9, BOARD); }
  const m = (x0 + x1) / 2, steel = '#cfd5dc', teeth = (a, c, n) => { for (let i = 0; i < n; i++) { const p = [lerp(a[0], c[0], (i + 0.5) / n), lerp(a[1], c[1], (i + 0.5) / n)]; oval(p[0], p[1], 0.7, 0.7, '#5b626c'); } };
  if (tier > 1) for (const d of [-0.13]) beam([P(m, y + d * 1.3, 0), P(m, y + d * 1.3, 23)], 2.4, BOARD);
  log(P(x0, y, 10), P(x1, y, 10), 3.6);
  pen([P(x0 + 0.04, y, 13.2), P(m, y, 13.2)], '#e2c08c', 1.5);   // corte já feito
  if (tier === 1) {
    const a = P(m, y - 0.2, 17), c = P(m, y + 0.24, 12); pen([a, c], OUT, 4.6); pen([a, c], steel, 3.2); pen([[a[0], a[1] - 0.8], [c[0], c[1] - 0.8]], '#f4f7fa', 0.8); teeth([a[0], a[1] + 1.6], [c[0], c[1] + 1.6], 7);
    for (const p of [a, c]) beam([[p[0], p[1] - 3.4], [p[0], p[1] + 3]], 1.8, '#a97c4c');
  } else {
    const a = P(m, y, 22), c = P(m, y, 5); pen([a, c], OUT, 4.4); pen([a, c], steel, 3); pen([[a[0] - 0.7, a[1]], [c[0] - 0.7, c[1]]], '#f4f7fa', 0.8); teeth([a[0] + 1.6, a[1]], [c[0] + 1.6, c[1]], 8);
    beam([P(m, y + 0.17, 0), P(m, y + 0.17, 23)], 2.4, BOARD); for (const h of [4.4, 22.6]) beam([P(m, y - 0.2, h), P(m, y + 0.2, h)], 2.2, BOARD);
  }
}
function boards(x, y, tier) {
  for (let i = 0; i < 2 + tier; i++) { const h = i * 2.2, c = i % 2 ? '#d9b27c' : '#cc9f66', o = (i % 2) * 0.03; crateFlat(x + o, y - o, 0.62, 0.26, h, 2.2, c); }
}
function crateFlat(x, y, w, d, h, t, c) {
  for (const M of [face('R', y, y + d, x + w), face('L', x, x + w, y + d)]) wallFace(M, h, h + t, c, null, 1.4);
  shape([P(x, y, h + t), P(x + w, y, h + t), P(x + w, y + d, h + t), P(x, y + d, h + t)], tone(c, 1.18), () => { for (const k of [1 / 3, 2 / 3]) pen([P(x, y + d * k, h + t), P(x + w, y + d * k, h + t)], 'rgba(80,46,20,.55)', 0.8); }, 1.4);
}
// Roda d'água no oitão, com a calha embaixo
function wheel(x, y, r, era) {
  const pool = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return P(x + 0.02 + Math.cos(a) * 0.17, y + Math.sin(a) * 0.52); });
  shape(pool, '#2f7fae', () => { pen([P(x - 0.05, y - 0.4), P(x - 0.05, y + 0.4)], '#6db6d8', 2.2); pen([P(x + 0.08, y - 0.2), P(x + 0.08, y + 0.3)], 'rgba(226,246,255,.7)', 0.9); }, 1.6);
  const c = era === 5 ? '#a9784a' : '#8f6238', at = (a, q, d) => P(x + d, y - Math.cos(a) * q / EDGE_PX, r + 1 + Math.sin(a) * q), loop = (q, d) => Array.from({ length: 25 }, (_, i) => at(i / 24 * Math.PI * 2, q, d));
  beam([P(x - 0.42, y, r + 1), P(x, y, r + 1)], 3, BOARD);
  beam(loop(r - 1.6, -0.05), 1.8, tone(c, 0.74));
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.2; shape([at(a, r - 3.4, -0.06), at(a, r + 1, -0.06), at(a, r + 1, 0.06), at(a, r - 3.4, 0.06)], tone(c, 0.9), null, 1.2); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI + 0.3; beam([at(a, r - 2, 0.05), at(a + Math.PI, r - 2, 0.05)], 1.4, c); }
  beam(loop(r - 1.6, 0.05), 1.9, c);
  const p = P(x + 0.06, y, r + 1); oval(p[0], p[1], 2.4, 2.8, GOLD, 1.3);
  for (const [i, k] of [[-0.46, 2.6], [0.5, 3], [0.36, 2.2]]) rock(...P(x + 0.16, y + i), k, '#9a948a');
}

// ================================================================ MINA
export const drawMineArt = (b, era) => scene(b, () => mine(kit(b), era, b.ore === 'stone'));
function mine({ b, team, dark, clock }, era, grey) {
  soil(0.56, { c: grey ? '#7d7460' : '#80663f', bits: 8 });
  const ROCK = grey ? '#a5a096' : '#94806a', S = era === 5 ? HONEY : GRAY;
  // morro: pedras encaixadas, da mais funda para a da frente
  mass(0.1, -0.4, 13, 24, tone(ROCK, 0.92), 1); mass(-0.36, -0.12, 12, 21, tone(ROCK, 0.96), 2);
  const flagAt = P(-0.14, -0.14, 29); if (era !== 3 || b.icon) pennant(flagAt, 14, 14, team, dark, era >= 4, clock);
  mass(-0.12, -0.12, 19, 33, ROCK, 3); mass(0.26, -0.22, 12, 20, tone(ROCK, 1.03), 4); mass(0.38, 0.02, 7.5, 10, tone(ROCK, 0.98), 5);
  // veio à mostra: pepitas de tamanhos diferentes, saindo de uma fenda
  const lump = ore(grey);
  pen([P(0.13, -0.18, 21), P(0.19, -0.15, 16), P(0.27, -0.14, 13), P(0.3, -0.1, 6)], 'rgba(34,20,16,.65)', 2.4);
  lump(0.2, -0.15, 15.4, 1.7); lump(0.15, -0.17, 19, 2.6); lump(0.3, -0.1, 9.4, 3.2); lump(0.36, -0.07, 6, 1.9);
  // boca do túnel, virada para a esquerda, com escoras ou arco de pedra
  const y = 0.13, M = face('L', -0.3, 0.24, y), m = M.len / 2;
  if (era < 4) {
    if (era === 3) shape([M(m - 9.4, 0), M(m - 9.4, 4), M(m + 9.4, 4), M(m + 9.4, 0)], WARM, null, 1.4);
    shape([M(m - 6.6, 0), M(m - 6.6, 14), M(m + 6.6, 14), M(m + 6.6, 0)], '#1c1210', () => { const p = M(m + 1, 2); oval(p[0], p[1], 6, 4, 'rgba(255,160,70,.13)'); }, 1.2);
    const c = era === 3 ? tone(BEAM, 1.2) : LOGS; for (const d of [-7.4, 7.4]) beam([M(m + d, 0), M(m + d, 15)], 2.8, c); beam([M(m - 10, 15.6), M(m + 10, 15.6)], 3, tone(c, 1.1));
    if (era === 3) porch(m, M, 18, TILE);
  } else {
    shape(arch(M, m, 18.6, 0, 19), tone(S, 1.08), () => { if (near) for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; pen([M(m + Math.cos(a) * 5.6, 9.6 + Math.sin(a) * 5.6), M(m + Math.cos(a) * 11, 9.6 + Math.sin(a) * 11)], 'rgba(42,27,19,.45)', 0.7); } }, 1.6);
    if (era === 5) shape(arch(M, m, 13.4, 0, 16), GOLD, null, 0.9);
    shape(arch(M, m, 11.8, 0, 15), '#1c1210', () => { const p = M(m + 1, 2); oval(p[0], p[1], 6, 4, 'rgba(255,160,70,.13)'); }, 1);
    shape([M(m - 1.8, 14.4), M(m - 2.6, 19.4), M(m + 2.6, 19.4), M(m + 1.8, 14.4)], era === 5 ? GOLD : tone(S, 1.22), null, 1.2);
  }
  if (era >= 4) bush(...P(-0.5, -0.04), 2.8);
  // trilho e carrinho cheio, saindo do túnel: as rodas correm em cima dos trilhos
  const cx = -0.03; tracks(cx, y + 0.01, 0.62);
  cart(cx, 0.43, lump);
  lump(0.42, 0.24, 1, 2); lump(0.33, 0.33, 1, 1.5);
  if (era === 3 && !b.icon) standard(-0.62, 0.42, 36, { team, dark }, false, 8, 15);
}
function porch(m, M, h, c) {
  const a = M(m - 12, h - 2), b = M(m + 12, h - 2), up = 7, back = [M(m - 9, h + up), M(m + 9, h + up)];
  shape([a, b, back[1], back[0]], c, () => { for (let k = 1; k < 3; k++) pen([[lerp(a[0], back[0][0], k / 3), lerp(a[1], back[0][1], k / 3)], [lerp(b[0], back[1][0], k / 3), lerp(b[1], back[1][1], k / 3)]], 'rgba(36,18,16,.4)', 0.8); for (let i = 1; i < 6; i++) pen([M(m - 12 + i * 4, h - 2), M(m - 9 + i * 3, h + up)], 'rgba(36,18,16,.3)', 0.7); }, 1.6);
  pen([a, b], tone(c, 1.25), 1.2);
}
// Pedra grande, com topo claro e lado na sombra
export const mass = (x, y, w, h, c, v = 0) => {
  const [a, g] = P(x, y), at = ([u, k]) => [a + u * w, g + k * h], j = (u, k) => [u + Math.sin(u * 9 + k * 7 + v) * 0.05, k + Math.cos(u * 8 + v * 2) * 0.04];
  const side = [[-1, 0.02], [-1.02, -0.26], [-0.86, -0.46], [-0.82, -0.66], [-0.52, -0.8], [-0.36, -0.96], [0.04, -1.02], [0.3, -0.9], [0.56, -0.82], [0.7, -0.58], [0.92, -0.44], [1.02, -0.14], [0.98, 0.06], [0.5, 0.18], [0, 0.2], [-0.6, 0.16]].map(([u, k]) => at(j(u, k)));
  shape(side, c, () => {
    shape([[0.3, -1.1], [0.2, -0.72], [0.42, -0.5], [0.26, -0.2], [0.4, 0.3], [1.3, 0.3], [1.3, -1.1]].map(at), tone(c, 0.78), null, 0);
    shape([[0.7, -0.6], [0.6, -0.34], [0.78, -0.1], [0.7, 0.3], [1.3, 0.3], [1.3, -0.7]].map(at), tone(c, 0.64), null, 0);
    shape([[-0.84, -0.7], [-0.5, -0.6], [-0.3, -0.72], [0.02, -0.66], [0.2, -0.76], [0.34, -1.1], [-0.6, -1.1]].map(at), tone(c, 1.24), null, 0);
    if (near) for (const l of [[[-0.8, -0.44], [-0.56, -0.38], [-0.5, -0.2]], [[0.2, -0.72], [0.42, -0.5], [0.26, -0.2]], [[-0.3, -0.72], [-0.24, -0.56]]]) pen(l.map(at), 'rgba(40,24,20,.42)', 1);
  }, 1.8);
};
// Minério: pepita de ouro ou pedra clara
export const ore = grey => (x, y, h, r) => { const p = P(x, y, h); if (grey) { rock(p[0], p[1], r * 1.25, '#d3cec2'); return; } oval(p[0], p[1], r, r * 0.82, '#e8b02c', 1.4); oval(p[0] - r * 0.3, p[1] - r * 0.3, r * 0.42, r * 0.3, '#ffe88f'); oval(p[0] + r * 0.4, p[1] + r * 0.3, r * 0.36, r * 0.26, '#b97d18'); };
// Trilho ao longo de y
export function tracks(cx, y0, y1) {
  for (let y = y0 + 0.03; y < y1 - 0.02; y += 0.09) beam([P(cx - 0.15, y, 0), P(cx + 0.15, y, 0)], 1.2, BOARD);
  for (const d of [-RAIL, RAIL]) { pen([P(cx + d, y0, 1), P(cx + d, y1, 1)], OUT, 2.2); pen([P(cx + d, y0, 1.3), P(cx + d, y1, 1.3)], '#a3a9b2', 1.2); }
}
const RAIL = 0.095;   // meia bitola
// Caçamba aberta, mais larga em cima, com as 4 paredes: fundo, carga dentro, frente e borda por último
export function cart(x, y, lump) {
  const wd = '#96673e', iron = '#7b818a', h0 = 4.6, h1 = 11, at = (u, v, k, h) => P(x + u * lerp(0.095, 0.135, k), y + v * lerp(0.1, 0.145, k), h);
  const wheel = (u, v) => {   // roda de pé, virada para o lado, apoiada no trilho
    const o = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => i * Math.PI / 6), disc = (r, d) => o.map(a => P(x + u * RAIL + d, y + v * 0.075 + Math.cos(a) * r / EDGE_PX, 3.7 + Math.sin(a) * r));
    shape(disc(2.5, -0.02), '#3c4048', null, 1.2); shape(disc(2.5, 0.015), '#737983', null, 1); shape(disc(0.9, 0.02), '#d3d7dd', null, 0);
  };
  wheel(-1, -1); wheel(-1, 1);
  const box = (k, h) => [at(-1, -1, k, h), at(1, -1, k, h), at(1, 1, k, h), at(-1, 1, k, h)], lo = box(0, h0), hi = box(1, h1);
  // paredes do fundo, vistas por dentro
  shape([lo[0], lo[1], hi[1], hi[0]], tone(wd, 0.62), null, 1.2); shape([lo[0], lo[3], hi[3], hi[0]], tone(wd, 0.5), null, 1.2);
  pen([hi[3], hi[0], hi[1]], OUT, 2.4); pen([hi[3], hi[0], hi[1]], iron, 1.3);
  for (const [i, j, r] of [[-0.045, -0.055, 1.9], [0.05, -0.045, 1.8], [-0.04, 0.045, 1.9], [0.035, 0.03, 2.3]]) lump(x + i, y + j, 10.4, r);
  // paredes da frente, com tábuas e cantoneiras
  const wall = (a, b, c, d, side) => shape([a, b, c, d], tone(wd, side === 'L' ? lit('L') : lit('R')), () => { for (const k of [0.36, 0.7]) pen([[lerp(a[0], d[0], k), lerp(a[1], d[1], k)], [lerp(b[0], c[0], k), lerp(b[1], c[1], k)]], 'rgba(40,20,10,.5)', 0.7); }, 1.3);
  wheel(1, -1); wheel(1, 1);
  wall(lo[1], lo[2], hi[2], hi[1], 'R'); wall(lo[3], lo[2], hi[2], hi[3], 'L');
  pen([lo[2], hi[2]], iron, 1.2);
  pen([hi[3], hi[2], hi[1]], OUT, 2.8); pen([hi[3], hi[2], hi[1]], tone(iron, 1.25), 1.5);
}
