// =====================================================================
// CAPELA e BIBLIOTECA (Eras III a V, lote 2x2) e TEMPLO (Eras IV e V, lote 3x3), com as peças de build-kit.js
//   Capela: III de enxaimel com campanário de madeira na cumeeira · IV de pedra com a torre do sino na frente · V rotunda de cúpula com pórtico
//   Biblioteca: os livros aparecem nas janelas. III salão de enxaimel · IV frontão em degraus · V salão com pórtico de colunas e lanterna de vidro
//   Templo: catedral de duas torres. IV românica (arcos redondos, torres baixas) · V gótica (ogivas, agulhas, arcobotantes)
// A forma diz a função, o material diz a era.
// =====================================================================
import { BEAM, GOLD, GRAY, HONEY, PLASTER, SLATE, TILE, EDGE_PX, OUT, P, R, arch, ball, beam, bush, cloth, cone, corbels, face, flat, gableRoof, gateAt, lathe, lerp, lid, lit, near, oval, pad, pen, pennant, scales, scene, shape, soil, standard, stones, tone, trace, under, wallFace, windowAt } from './build-kit.js';
import { ctx } from './draw.js';
import { body, crate, door, front, kit, ridge, timber } from './homes-art.js';
import { ring, roofOf } from './works-art.js';
import { block, paving, stoneOf } from './trade-art.js';
import { dress, gableOf } from './army-art.js';
import { hip } from './tower-art.js';
import { pedestal } from './relic-art.js';

export const drawChapelArt = (b, era) => scene(b, () => { [woodChapel, towerChapel, rotunda][era - 3](kit(b)); SPOTS.forEach(([x, y], i) => { if (b.relics && b.relics[i]) pedestal(x, y, era, b.relics[i]); }); });
const SPOTS = [[-0.64, 0.66], [0.64, 0.66]];   // um pedestal de cada lado da porta, para fora; só aparece com relíquia
export const drawLibraryArt = (b, era) => scene(b, () => [bookHall, stepHall, portico][era - 3](kit(b)));
export const drawTempleArt = (b, era) => scene(b, () => temple(kit(b), era));

// ---------------------------------------------------------------- peças
const TINT = ['#3f74c8', '#c8402f', '#e8b02c', '#3f9a6a', '#7d52a8'], SPINE = ['#a8362c', '#2f5ea6', '#d3a13a', '#3f7d4c', '#7a4a8c', '#e4d3a8'];
const cross = (p, k, c) => { beam([p, [p[0], p[1] - 10 * k]], 1.8 * k, c); beam([[p[0] - 3.4 * k, p[1] - 6.6 * k], [p[0] + 3.4 * k, p[1] - 6.6 * k]], 1.8 * k, c); };
// Arco em ogiva: dois arcos que se encontram em ponta
function ogive(M, s, w, h0, h1) {
  const r = Math.min(w * 0.95, h1 - h0), y = h1 - r, k = w / 2, up = Array.from({ length: 6 }, (_, i) => { const t = i / 5; return [k * (1 - t ** 1.9), y + r * Math.sin(t * Math.PI / 2) ** 0.92]; });
  return [M(s - k, h0), ...up.map(([a, q]) => M(s - a, q)), ...up.reverse().map(([a, q]) => M(s + a, q)), M(s + k, h0)];
}
// Vitral: moldura de pedra e losangos de cor com chumbo escuro
function vitral(M, s, w, h0, h1, frame, form = arch) {
  shape(form(M, s, w + 2.6, h0 - 1, h1 + 1.4), frame, null, 1.4);
  shape(form(M, s, w, h0, h1), '#2f4f96', () => {
    const q = Math.max(2.4, w / 2), n = Math.ceil((h1 - h0) / q); let i = Math.floor(R() * 5);
    for (let y = 0; y < n; y++) for (const d of [-1, 0]) { trace([M(s + d * w / 2, h0 + y * q), M(s + (d + 1) * w / 2, h0 + y * q), M(s + (d + 1) * w / 2, h0 + (y + 1) * q), M(s + d * w / 2, h0 + (y + 1) * q)]); ctx.fillStyle = TINT[(i += 2) % 5]; ctx.fill(); }
    if (near) { pen([M(s, h0), M(s, h1)], '#241a22', 0.8); for (let y = 1; y < n; y++) pen([M(s - w / 2, h0 + y * q), M(s + w / 2, h0 + y * q)], '#241a22', 0.7); pen([M(s - w * 0.3, h0 + 1), M(s - w * 0.3, h1 - 2)], 'rgba(255,255,255,.35)', 0.9); }
  }, 0.9);
  pen([M(s - w / 2 - 1.8, h0 - 1.2), M(s + w / 2 + 1.8, h0 - 1.2)], tone(frame, 1.2), 1.3);
}
const hoop = (M, s, h, r, n = 28) => Array.from({ length: n }, (_, i) => M(s + Math.cos(i * 2 * Math.PI / n) * r, h + Math.sin(i * 2 * Math.PI / n) * r));
// Rosácea: gomos de vidro em volta do miolo
function rose(M, s, h, r, frame, n = 10) {
  shape(hoop(M, s, h, r + 2), frame, null, 1.5);
  shape(hoop(M, s, h, r), '#2f4f96', () => {
    const at = (a, q) => M(s + Math.cos(a) * q, h + Math.sin(a) * q);
    for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, e = (i + 1) * 2 * Math.PI / n; trace([M(s, h), at(a, r * 1.1), at(e, r * 1.1)]); ctx.fillStyle = TINT[i % 5]; ctx.fill(); }
    for (let i = 0; i < n; i++) pen([M(s, h), at(i * 2 * Math.PI / n, r)], frame, 1);
    if (r > 5) pen([...hoop(M, s, h, r * 0.62), M(s + r * 0.62, h)], frame, 0.9);
  }, 1);
  shape(hoop(M, s, h, r * 0.28, 12), GOLD, null, 0.8);
}
const bell = ([x, y], k = 1) => { shape([[x - 1.2 * k, y], [x - 1.8 * k, y + 3 * k], [x - 3 * k, y + 5.4 * k], [x + 3 * k, y + 5.4 * k], [x + 1.8 * k, y + 3 * k], [x + 1.2 * k, y]], GOLD, null, 1.1); oval(x, y + 6 * k, 0.9 * k, 0.9 * k, '#6b4a1a', 0.6); };
function belfry(M, s, w, h0, h1, frame, form = arch, k = 0) { shape(form(M, s, w + 2.4, h0 - 0.8, h1 + 1.3), frame, null, 1.2); shape(form(M, s, w, h0, h1), '#241a20', null, 0.8); if (k) bell(M(s, h1 - 1.6), k); }
// Torrinha montada na cumeeira: a parede de baixo segue a queda das duas águas
function saddle(axis, a0, bm, w, hr, dr, h1, c, paint) {
  const Q = (a, b, y) => axis === 'x' ? P(a, b, y) : P(b, a, y), end = axis === 'x' ? 'R' : 'L', side = axis === 'x' ? 'L' : 'R', k = w * EDGE_PX;
  const dir = axis === 'x' ? -1 : 1, E = (s, y) => Q(a0 + w, bm + dir * s / EDGE_PX, y), S = (s, y) => Q(a0 - dir * s / EDGE_PX, bm + w, y); E.side = end; S.side = side;
  const A = [side, S, [S(-k, hr - dr), S(k, hr - dr), S(k, h1), S(-k, h1)]], B = [end, E, [E(-k, hr - dr), E(0, hr), E(k, hr - dr), E(k, h1), E(-k, h1)]];
  for (const [f, M, pts] of [A, B]) { const ys = pts.map(p => p[1]); shape(pts, flat(c, lit(f), Math.min(...ys), Math.max(...ys)), () => paint(M, k), 1.7); }
}
// Janela alta com as estantes de dentro à mostra
export function shelves(M, s, w, h0, h1, frame, form = arch) {
  shape(form(M, s, w + 3, h0 - 1.2, h1 + 1.6), frame, null, 1.5);
  shape(form(M, s, w, h0, h1), '#5a3a22', () => {
    for (let y = h0; y < h1; y += 5.4) {
      for (let a = -w / 2 + 0.3; a < w / 2 - 0.6;) { const t = 1.3 + R() * 0.9, q = 3 + R() * 1.4; trace([M(s + a, y + 0.7), M(s + a + t, y + 0.7), M(s + a + t, y + 0.7 + q), M(s + a, y + 0.7 + q)]); ctx.fillStyle = SPINE[Math.floor(R() * 6)]; ctx.fill(); a += t + 0.25; }
      pen([M(s - w / 2, y), M(s + w / 2, y)], '#d9a860', 1.1);
    }
    pen([M(s - w * 0.36, h0), M(s - w * 0.2, h1)], 'rgba(255,240,200,.22)', w * 0.16);
  }, 1);
  pen([M(s, h0), M(s, h1)], frame, 1.1); pen([M(s - w / 2 - 2, h0 - 1.4), M(s + w / 2 + 2, h0 - 1.4)], tone(frame, 1.2), 1.4);
}
// Livro aberto na parede (o emblema da casa) ou em cima da mesa
export function book(M, s, h, k, cover) {
  const Q = (a, y) => M(s + a * k, h + y * k);
  shape([Q(-5.6, -2.6), Q(-0.4, -3.6), Q(0.4, -3.6), Q(5.6, -2.6), Q(5.6, 3.4), Q(0, 2.2), Q(-5.6, 3.4)], cover, null, 1.3);
  for (const d of [-1, 1]) shape([Q(0, -2.6), Q(d * 4.8, -1.8), Q(d * 4.8, 3.4), Q(d * 2.4, 3.6), Q(0, 2.6)], '#f6ecd0', () => { if (near) for (const y of [0.1, 1.6]) pen([Q(d * 1.2, y), Q(d * 4, y + 0.5)], 'rgba(90,60,40,.6)', 0.7); }, 0.8);
}
export const flatBook = (x, y, h, k, cover) => book((a, u) => P(x + a / EDGE_PX, y - u / EDGE_PX, h), 0, 0, k, cover);
export const pile = (x, y, h, n, c) => { for (let i = 0; i < n; i++) block(x - 0.07 + (i % 2) * 0.012, y - 0.05, 0.14, 0.11, h + i * 2, 2, SPINE[(c + i) % 5]); };
// Mesa de leitura
export function desk(x, y, era) {
  const w = 0.42, d = 0.22, c = '#8f6238'; for (const [a, e] of [[0.03, d - 0.03], [w - 0.03, 0.03], [w - 0.03, d - 0.03]]) beam([P(x + a, y + e), P(x + a, y + e, 7)], 2, tone(c, 0.85));
  block(x, y, w, d, 7, 1.8, c); flatBook(x + 0.15, y + 0.11, 9, 0.78, era === 5 ? '#2f5ea6' : '#a8362c'); pile(x + 0.33, y + 0.11, 8.8, 2, 1);
}
const steps = (x0, x1, y, S, n = 3) => { for (let i = 0; i < n; i++) block(x0, y, x1 - x0, 0.1 * (n - i), 2 * i, 2, tone(S, 1.08)); };
// Contraforte: pilar encostado na parede, com a ponta em rampa (o lado da rampa também é fechado)
function buttress(x, y, o, z, S) {
  const t = 0.05, k = (a, e, q) => P(x + a, y + e, q), Rr = face('R', y - t, y + t, x + o), L = face('L', x, x + o, y + t);
  wallFace(Rr, 0, z, S, () => stones(Rr, 0, Rr.len, 0, z, { row: 6, block: 7 }), 1.7);
  shape([k(o, t, z), k(o, -t, z), k(0, -t, z + 6), k(0, t, z + 6)], tone(S, 1.2 * lit('R')), null, 1.5);
  shape([k(0, t, 0), k(o, t, 0), k(o, t, z), k(0, t, z + 6)], tone(S, lit('L')), () => stones(L, 0, L.len, 0, z, { row: 6, block: 7 }), 1.7);
}
const herbs = list => list.forEach(([x, y, r], i) => { bush(...P(x, y), r, ['#5d8a3c', '#4c7c35'][i % 2]); if (near) { const p = P(x, y); for (const [a, d] of [[-1.6, -1.8], [1.4, -2.2], [0, -0.4]]) oval(p[0] + a, p[1] + d, 0.9, 0.9, i % 2 ? '#e9d34f' : '#e6e0f2', 0.5); } });

// ================================================================ CAPELA
function woodChapel({ b, team, dark, clock }) {
  soil(1.02, { c: '#8a7a58' }); const x0 = -0.5, x1 = 0.5, y0 = -0.78, y1 = 0.46, h = 27, H = 26; front(b, x0, y0, x1, y1, h);
  const [L, Rr] = body(x0, x1, y0, y1, 0, h, PLASTER, M => dress(M, h, 3, M.side === 'L' ? 4 : 4), 6), m = L.len / 2;
  for (const t of [0.125, 0.375, 0.625, 0.875]) vitral(Rr, Rr.len * t, 4.4, 9, 18.6, tone(BEAM, 1.1));
  door(L, m, 8.6, 16, { frame: tone(BEAM, 1.1), trim: team });
  const rf = gableRoof({ axis: 'y', a0: y0, a1: y1, b0: x0, b1: x1, h, H, over: 0.12, sag: 1, up: 1.6, c: TILE, thick: 2.6, board: BEAM, kind: { size: 5.4, row: 4.4 }, gable: { c: PLASTER, paint: G => {
    for (const d of [-1, 1]) beam([G(d * 11.4, h), G(d * 5, h + 13.4)], 1.6, BEAM); beam([G(-22, h + 0.6), G(22, h + 0.6)], 2.2, BEAM); rose(G, 0, h + 6.8, 3.1, tone(BEAM, 1.15), 8); } } });
  ridge(rf, tone(TILE, 1.14), 2.4);
  const hr = h + H - 0.6, w = 0.155; saddle('y', 0.12, 0, w, hr, 6.4, hr + 18, '#a5774a', (M, k) => { for (const s of [-k + 1, k - 1]) pen([M(s, hr - 8), M(s, hr + 18)], BEAM, 2.2); pen([M(-k, hr + 2.4), M(k, hr + 2.4)], BEAM, 1.8); belfry(M, 0, 5.4, hr + 4, hr + 13, tone(BEAM, 1.1), arch, 0.8); });
  const t = hip(0.25, hr + 20, 17, TILE, { y: 0.12, size: 4.4, row: 3.6 }); cross([t[0], t[1] + 1], 1, '#d9b27c');
  if (!b.icon) standard(-0.94, 0.86, 38, { team, dark }, false, 8, 16);
  herbs([[0.74, -0.44, 3.2], [0.76, -0.14, 3], [0.74, 0.16, 3.3], ...(b.relics && b.relics[0] ? [] : [[-0.66, 0.66, 3]])]); if (b.icon) pennant([rf.ridge[1][0], rf.ridge[1][1]], 14, 16, team, dark, false, clock);
}
function towerChapel({ b, team, dark }) {
  pad(0.95, '#a39a86', 0.36, 1.2); const S = GRAY, F = tone(S, 1.16), x0 = -0.43, x1 = 0.43, y0 = -0.82, y1 = 0.2, h = 29, H = 24; front(b, x0, y0, x1, y1, h);
  const [L, Rr] = body(x0, x1, y0, y1, 0, h, S, M => stones(M, 0, M.len, 0, h), 6);
  for (const y of [-0.13, -0.55]) vitral(Rr, (y1 - y) * EDGE_PX + 1.6, 5.4, 9, 20, F);
  const rf = gableRoof({ axis: 'y', a0: y0, a1: y1, b0: x0, b1: x1, h, H, over: 0.02, sag: 1, up: 1.4, c: SLATE, thick: 2.2, board: F, kind: { size: 5.4, row: 4.4 }, gable: gableOf(4, h, H, 18) }); ridge(rf, tone(SLATE, 1.2), 2.2);
  for (const y of [-0.76, -0.34, 0.08]) buttress(x1, y, 0.1, 14, S);
  // torre do sino na frente, com a porta
  const w = 0.3, a0 = y1, a1 = a0 + 2 * w, T = 61, cy = (a0 + a1) / 2;
  const [TL, TR] = body(-w, w, a0, a1, 0, T, S, M => { stones(M, 0, M.len, 0, T); pen([M(0, 3.6), M(M.len, 3.6)], F, 2.2); for (const y of [23, 43]) { pen([M(0, y - 1.2), M(M.len, y - 1.2)], 'rgba(42,27,19,.4)', 1); pen([M(0, y), M(M.len, y)], F, 2); } }, 4), m = TL.len / 2;
  gateAt(TL, m, 8, 15.4, { stone: S, wood: '#7d4a2a' }); cloth(TL, m, 40, 7, 13, team, dark); vitral(TR, m, 4.6, 27.6, 37.6, F);
  for (const M of [TR, TL]) belfry(M, m, 7.4, 46, 56.6, F, arch, 1.05);
  const t = hip(w + 0.1, T + 2, 27, SLATE, { y: cy, size: 5, row: 4 }); cross([t[0], t[1] + 1], 1.05, '#ded8c8');
  herbs([[-0.78, 0.7, 3.4], [0.66, 0.5, 3.4]].filter((_, i) => !(b.relics && b.relics[i])));
}
function rotunda({ b, team, dark }) {
  pad(0.95, '#a3997c', 0.36, 1.2); pad(0.89, '#c9bd9c', 0.33); const S = HONEY, F = tone(S, 1.18), Y = -0.12, r = 0.7, h = 25; front(b, -0.5, Y - 0.5, 0.5, Y + 0.5, h);
  const arc = (M, y, c, w) => ring(M, y, c, w);
  const A = lathe(0, Y, [[0, r + 0.05], [3.6, r + 0.05], [4, r], [h, r]], S, M => { stones(M, -M.a, M.a, 4, h); arc(M, 3.8, F, 2); arc(M, h - 2.4, GOLD, 1.5); under(M, -M.a, M.a, h, 5, 0.34); });
  cloth(A, A.at('R') * (b.relics && b.relics[1] ? 0.5 : 0.32), 20.6, 7, 13, team, dark, true);
  for (const k of [1, 1.62]) vitral(A, A.at('R') * k, 5, 8.6, 18.6, F);
  for (const k of [1.62]) vitral(A, A.at('L') * k, 5, 8.6, 18.6, F);
  // telhado em anel da nave baixa, tambor com janelas e cúpula de gomos
  const hem = cone(0, Y, r * 0.86, h + 1, 22, SLATE, { size: 5.4, row: 4, prof: [[h - 1.6, r + 0.09], [h + 5, r - 0.08], [h + 11, 0.46], [h + 12, 0.44]] }), q = 0.44, d0 = h + 9, d1 = h + 24;
  lathe(0, Y, [[d0, q], [d1, q]], S, M => { stones(M, -M.a, M.a, d0, d1, { row: 5, block: 9 }); for (const s of [-1.25, -0.63, 0, 0.63, 1.25]) windowAt(M, s * M.a * 0.62, 3.6, d0 + 3.6, d1 - 3.4, { frame: F, glass: '#3a5fa6', cross: false }); under(M, -M.a, M.a, d1, 3, 0.3); });
  lathe(0, Y, [[d1 - 0.6, q + 0.05], [d1 + 2, q + 0.05]], S, M => arc(M, d1 + 0.8, GOLD, 1.4), 1.6);
  lathe(0, Y, [[d1 + 2, q], [d1 + 9, q * 0.96], [d1 + 17, q * 0.74], [d1 + 22, q * 0.42], [d1 + 24, 0.1]], SLATE, M => { for (const k of [-0.8, -0.42, 0, 0.42, 0.8]) pen([2, 7, 12, 17, 21, 24].map(y => M(k * M.a, d1 + y)), GOLD, 1.2); });
  const z = d1 + 23; lathe(0, Y, [[z, 0.1], [z + 7, 0.1]], S, M => { for (const s of [-2.4, 2.4]) belfry(M, s, 1.6, z + 1.4, z + 5.6, F); }, 1.4); cross(cone(0, Y, 0.11, z + 7, 7, GOLD, { size: 9, row: 9 }), 1, GOLD);
  // pórtico
  const w = 0.29, y0 = 0.46, y1 = 0.72, ph = 23, pH = 12, out = 0.06;
  const rr = q => lerp(r + 0.09, 0.46, Math.max(0, Math.min(1, (q - h + 1.6) / 12.6))), meet = q => { const x = (w + out) * (1 - Math.max(0, Math.min(1, (q - ph + 3) / (pH + 3)))); return Y + Math.sqrt(Math.max(0.04, rr(q) ** 2 - x * x)) - 0.03; };   // onde o telhadinho encosta no telhado redondo
  const dressing = M => { stones(M, 0, M.len, 0, ph); pen([M(0, 3.6), M(M.len, 3.6)], F, 2); }, K = face('R', 0.52, y1, w), L = face('L', -w, w, y1);
  shape([K(0, 0), K(K.len, 0), K(K.len, 15), K(0, 21)], flat(S, lit('R'), K(0, 21)[1], K(0, 0)[1]), () => dressing(K));   // o lado acaba embaixo do beiral redondo
  wallFace(L, 0, ph, S, () => { dressing(L); under(L, 0, L.len, ph, 3, 0.3); }); const m = L.len / 2, D = (a, y) => L(a, y + 4); D.side = 'L';
  gateAt(D, m, 8, 12, { stone: S, wood: '#7d4a2a', trim: GOLD }); steps(-0.21, 0.21, y1, S, 2);
  const pr = gableRoof({ axis: 'y', a0: y0, a1: y1, b0: -w, b1: w, h: ph, H: pH, over: out, sag: 0, up: 0, into: meet, c: SLATE, thick: 2.2, board: F, kind: { size: 4.8, row: 4 }, gable: { c: S } }); ridge(pr, tone(SLATE, 1.2), 2); ball([pr.tip[0], pr.tip[1] - 1.4], 1.6);
  [-0.58, 0.58].forEach((x, i) => { if (b.relics && b.relics[i]) return; const p = P(x, 0.72); block(x - 0.07, 0.65, 0.14, 0.14, 0, 5, S); bush(p[0], p[1] - 6, 3.2, '#4c7c35'); });
}

// ================================================================ BIBLIOTECA
function bookHall({ b, team, dark, clock }) {
  soil(1.02, { c: '#8a7a58' }); const x0 = -0.8, x1 = 0.8, y0 = -0.8, y1 = 0.12, h = 30, H = 21, fr = tone(BEAM, 1.15); front(b, x0, y0, x1, y1, h);
  const [L, Rr] = body(x0, x1, y0, y1, 0, h, PLASTER, M => dress(M, h, 3, M.side === 'L' ? 6 : 2), 8), m = L.len / 2;
  shelves(Rr, Rr.len / 2, 11, 8.4, 20, fr); for (const d of [-1, 1]) shelves(L, m + d * 19.4, 10.4, 8.4, 20, fr);
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H, over: 0.14, sag: 1.4, up: 2, c: TILE, thick: 2.7, board: BEAM, kind: { size: 5.6, row: 4.6 }, gable: gableOf(3, h, H, 17) }); ridge(rf, tone(TILE, 1.14), 2.4);
  for (const p of [rf.tip, rf.tail]) ball([p[0], p[1] - 1.6], 1.6);
  // frente saliente com a porta e o livro da casa
  const w = 0.24, y2 = y1 + 0.2, ph = h + 2, [, G] = [0, face('R', y1, y2, w)]; wallFace(G, 0, h - 7, PLASTER, () => { dress(G, h - 7, 3, 1); under(G, 0, G.len, h - 7, 4, 0.34); });
  const F = face('L', -w, w, y2); wallFace(F, 0, ph, PLASTER, () => dress(F, ph, 3, 1)); door(F, F.len / 2, 8.4, 14, { frame: fr, trim: team }); book(F, F.len / 2, 22.4, 0.9, '#a8362c');
  const pr = gableRoof({ axis: 'y', a0: y1, a1: y2, b0: -w, b1: w, h: ph, H: 13, over: 0.09, sag: 0.3, up: 0.7, into: rf.at, both: true, c: TILE, thick: 2.3, board: BEAM, kind: { size: 5, row: 4.2 }, gable: { c: PLASTER, paint: K => { beam([K(0, ph), K(0, ph + 13)], 1.6, BEAM); beam([K(-14, ph + 0.6), K(14, ph + 0.6)], 2, BEAM); } } }); ridge(pr, tone(TILE, 1.16), 2.1);
  if (b.icon) pennant([rf.ridge[9][0], rf.ridge[9][1]], 14, 17, team, dark, false, clock);
  if (!b.icon) standard(-0.98, 0.9, 38, { team, dark }, false, 8, 16);
  desk(-0.84, 0.44, 3); crate(0.66, 0.5, 0.24, 7); pile(0.78, 0.62, 7, 2, 0); pile(0.4, 0.74, 0, 3, 2);
}
// Frontão em degraus: a parede da frente sobe mais que o telhado
function stepHall({ b, team, dark }) {
  pad(0.95, '#a39a86', 0.36, 1.2); const S = GRAY, F = tone(S, 1.17), x0 = -0.62, x1 = 0.62, y0 = -0.8, y1 = 0.44, h = 41, H = 24; front(b, x0, y0, x1, y1, h);
  const Rr = face('R', y0, y1, x1); wallFace(Rr, 0, h, S, () => { stones(Rr, 0, Rr.len, 0, h); under(Rr, 0, Rr.len, h, 6, 0.34); pen([Rr(0, 21.6), Rr(Rr.len, 21.6)], F, 1.8); });
  for (const t of [0.2, 0.5, 0.8]) { shelves(Rr, Rr.len * t, 7, 5.4, 17, F); windowAt(Rr, Rr.len * t, 5, 24, 31, { frame: F, glass: '#f2c766' }); }
  gableRoof({ axis: 'y', a0: y0, a1: y1 - 0.1, b0: x0, b1: x1, h, H, over: 0.08, sag: 0.8, up: 1, c: SLATE, thick: 2.6, board: BEAM, kind: { size: 5.6, row: 4.6 } });
  const n = 4, st = (x1 - x0) / 2 / (n + 0.45), top = i => h + 5 + i * 6.2, d = 0.13, q = [];   // perfil dos degraus, da esquerda para a direita
  for (let i = 0; i <= n; i++) { const x = x0 + i * st, e = i === n ? -x : x + st; q.push([x, e, top(i)]); } for (let i = n - 1; i >= 0; i--) q.push([-x0 - (i + 1) * st, -x0 - i * st, top(i)]);
  for (const [a, e, y] of q) shape([P(a, y1, y), P(e, y1, y), P(e, y1 - d, y), P(a, y1 - d, y)], tone(S, 1.24), null, 1.4);
  for (let i = n - 1; i >= 0; i--) { const e = -x0 - i * st, lo = i ? top(i - 1) : 0; shape([P(e, y1, lo), P(e, y1 - d, lo), P(e, y1 - d, top(i)), P(e, y1, top(i))], tone(S, lit('R')), null, 1.4); }
  { const e = -x0 - n * st; shape([P(e, y1, top(n - 1)), P(e, y1 - d, top(n - 1)), P(e, y1 - d, top(n)), P(e, y1, top(n))], tone(S, lit('R')), null, 1.4); }
  const L = face('L', x0, x1, y1), m = L.len / 2, out = [P(x0, y1), ...q.flatMap(([a, e, y]) => [P(a, y1, y), P(e, y1, y)]), P(x1, y1)], ys = out.map(p => p[1]);
  shape(out, flat(S, lit('L'), Math.min(...ys), Math.max(...ys)), () => { stones(L, 0, L.len, 0, top(n)); pen([L(0, 21.6), L(L.len, 21.6)], F, 1.8); pen([L(0, 20.4), L(L.len, 20.4)], 'rgba(42,27,19,.4)', 0.9); }, 1.9);
  gateAt(L, m, 9, 14.6, { stone: S, wood: '#7d4a2a' }); for (const k of [-1, 1]) { shelves(L, m + k * 14.4, 6.8, 5.4, 17, F); cloth(L, m + k * 14.4, 38, 6.4, 13, team, dark); }
  shelves(L, m, 11, 25.4, 40, F); book(L, m, 50.4, 1.1, '#a8362c'); const t = P(0, y1 - d / 2, top(n)); ball([t[0], t[1] - 1.6], 2, '#c6ccd3');
  desk(-0.76, 0.58, 4); pile(0.74, 0.62, 0, 3, 1); bush(...P(0.82, 0.1), 3.2); bush(...P(0.82, -0.2), 2.8, '#5d8a3c');
}
function portico({ b, team, dark, clock }) {
  pad(0.95, '#a3997c', 0.36, 1.2); pad(0.89, '#c9bd9c', 0.33); const S = HONEY, F = tone(S, 1.18), x0 = -0.82, x1 = 0.82, y0 = -0.82, y1 = 0.14, h = 39, H = 20; front(b, x0, y0, x1, y1, h);
  const [L, Rr] = body(x0, x1, y0, y1, 0, h, S, M => { stones(M, 0, M.len, 0, h); pen([M(0, 3.4), M(M.len, 3.4)], F, 2); pen([M(0, 22), M(M.len, 22)], GOLD, 1.5); }, 7), m = L.len / 2;
  for (const t of [0.27, 0.73]) { shelves(Rr, Rr.len * t, 7.4, 7, 18.4, F); windowAt(Rr, Rr.len * t, 5, 25.4, 32, { frame: F, glass: '#3a5fa6' }); }
  { const s = m + 22.6; shelves(L, s, 7.2, 7, 18.4, F); windowAt(L, s, 5, 24.4, 30, { frame: F, glass: '#3a5fa6' }); }   // do outro lado a varanda cobre a parede
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H, over: 0.12, sag: 1, up: 1.4, c: SLATE, thick: 2.7, board: '#8a6b3c', kind: { size: 5.6, row: 4.6 }, gable: gableOf(5, h, H, 18, G => { const p = G(-1, h + 5.4); oval(p[0], p[1], 2.4, 2.9, F, 1); oval(p[0], p[1], 1.4, 1.7, '#3a5fa6'); }) }); ridge(rf, tone(SLATE, 1.2), 2.4);
  for (const p of [rf.tip, rf.tail]) ball([p[0], p[1] - 1.6], 1.8);
  // lanterna de vidro na cumeeira, para a luz da sala de leitura
  const hr = h + H - 1, bm = (y0 + y1) / 2; saddle('x', 0, bm, 0.17, hr, 6, hr + 15.4, S, (M, k) => { shape([M(-k + 1.6, hr + 2.6), M(k - 1.6, hr + 2.6), M(k - 1.6, hr + 12.4), M(-k + 1.6, hr + 12.4)], '#f7d987', () => { for (const s of [-k / 3, k / 3]) pen([M(s, hr), M(s, hr + 13)], '#8a6b3c', 0.9); pen([M(-k, hr + 7), M(k, hr + 7)], '#8a6b3c', 0.8); }, 1); });
  const t = hip(0.24, hr + 17, 12, SLATE, { x: 0, y: bm, trim: GOLD, size: 4.4, row: 3.6 }); pennant([t[0], t[1] + 1.5], 11, 14, team, dark, true, clock); ball([t[0], t[1] + 0.4], 1.7);
  // varanda aberta: piso, porta na parede da casa, quatro colunas e frontão com o livro dourado
  const w = 0.47, y2 = 0.45, b0 = 6, ch = 29; block(-w - 0.05, y1, 2 * w + 0.1, y2 - y1 + 0.05, 0, 6, tone(S, 1.04)); for (let i = 0; i < 2; i++) block(-0.3, y2 + 0.05, 0.6, 0.2 - i * 0.1, 2 * i, 2, tone(S, 1.08));
  // a porta fica no fundo, um pouco para o lado de quem olha: no meio exato da parede, a coluna a taparia
  const D = (s, y) => L(s, y + b0), ds = m - 0.23 * EDGE_PX; D.side = 'L'; gateAt(D, ds, 7.8, 13.4, { stone: S, wood: '#7d4a2a', trim: GOLD });
  const sh = m + w * EDGE_PX; shape([D(m - w * EDGE_PX, 0), D(sh, 0), D(sh, ch), D(m - w * EDGE_PX, ch)], 'rgba(42,27,19,.26)', null, 0);
  shape([P(-w, y1, b0), P(w, y1, b0), P(w, y1 + 0.14, b0), P(-w, y1 + 0.14, b0)], 'rgba(42,27,19,.2)', null, 0);
  const col = (x, y) => lathe(x, y, [[b0, 0.056], [b0 + 1.8, 0.046], [b0 + ch - 2.4, 0.038], [b0 + ch, 0.06]], F, null, 1.5);
  for (const x of [-0.43, -0.3, 0.3, 0.43]) col(x, y2 - 0.02);
  const e0 = b0 + ch, e1 = e0 + 4; body(-w - 0.03, w + 0.03, y1 + 0.13, y2 + 0.02, e0, e1, S, M => pen([M(0, e0 + 1.9), M(M.len, e0 + 1.9)], GOLD, 1.5), 0);
  const pr = gableRoof({ axis: 'y', a0: y1, a1: y2 + 0.02, b0: -w - 0.03, b1: w + 0.03, h: e1, H: 15, over: 0.02, sag: 0.2, up: 0.4, into: rf.at, c: SLATE, thick: 2.4, board: F, kind: { size: 5, row: 4.2 }, gable: { c: S, paint: G => book(G, -0.6, e1 + 4.2, 0.74, GOLD) } }); ridge(pr, tone(SLATE, 1.2), 2.1); ball([pr.tip[0], pr.tip[1] - 1.4], 1.7);
  desk(-0.92, 0.48, 5); pile(0.72, 0.68, 0, 3, 1); bush(...P(0.8, 0.4), 3);
}

// ================================================================ TEMPLO
function temple({ b, team, dark }, era) {
  const V = era === 5, S = stoneOf(era), F = V ? tone(S, 1.2) : tone(S, 1.17), form = V ? ogive : arch, rf = roofOf(era);
  paving(1.42, era); const nx = 0.6, ax = 0.98, y0 = -1.1, y1 = 0.98, h = V ? 52 : 46, H = V ? 30 : 24, ah = V ? 26 : 25, up = ah + 13, tw = 0.3, tx = 0.78, ty = y1 - 0.18, T = V ? 84 : 72;
  front(b, -tx - tw + 0.5, ty - tw + 0.5, tx + tw + 0.5, ty + tw + 0.5, 40);
  const tower = x => bellTower(x, ty, tw, T, S, F, form, V, team, dark);
  tower(-tx);
  // nave alta: parede com janelas em cima, telhado e fachada
  const N = face('R', y0, y1, nx); wallFace(N, 0, h, S, () => { stones(N, 0, N.len, up, h); under(N, 0, N.len, h, 5, 0.34); });
  const bays = [0.08, -0.36, -0.8].map(y => y - 0.02), at = (M, y) => (M.hi - y) * EDGE_PX; N.hi = y1; for (const y of bays) vitral(N, at(N, y), 4.4, up + 1.4, h - 5, F, form);
  const L = face('L', -nx, nx, y1), m = L.len / 2; wallFace(L, 0, h, S, () => stones(L, 0, L.len, 0, h, { all: 0.4 }));
  const roof = gableRoof({ axis: 'y', a0: y0, a1: y1, b0: -nx, b1: nx, h, H, over: 0.05, sag: 0.8, up: 1, c: rf, thick: 2.6, board: V ? F : BEAM, kind: { size: 5.8, row: 4.8 }, gable: { c: S, paint: G => { stones(G, -22, 22, h, h + H); if (V) vitral(G, 0, 4.6, h + 5, h + 17, F, form); else for (const s of [-4.4, 0, 4.4]) belfry(G, s, 2.4, h + 3, h + (s ? 9 : 12), F); } } });
  ridge(roof, V ? GOLD : tone(rf, 1.2), 2.4); cross([roof.tip[0], roof.tip[1] + 0.6], V ? 1.1 : 1, V ? GOLD : '#ded8c8');
  if (V) { const hr = h + H - 1; saddle('y', -0.5, 0, 0.12, hr, 5, hr + 8, S, (M) => belfry(M, 0, 3.4, hr + 0.6, hr + 6.4, F, form)); const t = hip(0.17, hr + 9, 26, rf, { y: -0.5, trim: GOLD, size: 4, row: 4 }); ball([t[0], t[1]], 1.7); }
  rose(L, m, V ? 39 : 36, V ? 9 : 6.6, F, V ? 12 : 8);
  const D = (a, y) => L(a, y + 6); D.side = 'L';
  for (let i = 0; i < 3; i++) shape(form(D, m, 21 - i * 4, 0, 20.6 - i * 2.2), i === 1 ? tone(S, 0.82) : i ? V ? GOLD : F : F, null, 1.3);   // portal em arcos recuados
  if (V) { shape(ogive(D, m, 9.6, 0, 14.6), '#7d4a2a', () => { for (const s of [-3.2, -1.6, 1.6, 3.2]) pen([D(m + s, 0), D(m + s, 15)], 'rgba(36,20,12,.55)', 0.7); for (const y of [5, 9.6]) pen([D(m - 5, y), D(m + 5, y)], '#3c3a42', 1.3); pen([D(m, 0), D(m, 15)], '#24140c', 1.1); for (const s of [-1.3, 1.3]) { const p = D(m + s, 7.6); oval(p[0], p[1], 0.9, 0.9, GOLD, 0.5); } }, 1.3); } else gateAt(D, m, 9, 13, { stone: S, wood: '#7d4a2a' });
  // nave lateral, mais baixa, com contrafortes
  const y2 = ty - tw, A = face('R', y0, y2, ax); A.hi = y2; wallFace(A, 0, ah, S, () => { stones(A, 0, A.len, 0, ah); under(A, 0, A.len, ah, 5, 0.34); pen([A(0, 3.4), A(A.len, 3.4)], F, 1.8); });
  for (const y of bays) vitral(A, at(A, y) + 2, 5.4, 8, 19.4, F, form);
  const Q = (u, v) => P(lerp(ax + 0.08, nx, v), lerp(y2, y0 - 0.06, u), lerp(ah - 2, up, v)), eave = [Q(0, 0), Q(1, 0), Q(1, 1), Q(0, 1)];
  shape([Q(0, 0), Q(1, 0), ...[Q(1, 0), Q(0, 0)].map(p => [p[0], p[1] + 2.4])], tone(rf, 0.5), null, 1.8);
  shape(eave, flat(rf, lit('R'), Q(1, 1)[1], Q(0, 0)[1]), () => { scales(Q, (y2 - y0) * EDGE_PX, 17, { size: 5.8, row: 4.6 }); pen([Q(0, 0.05), Q(1, 0.05)], 'rgba(255,240,210,.35)', 1.6); }, 1.9);
  for (const y of [-1.04, -0.6, -0.16, 0.28]) {
    if (V) {   // arcobotante: topo reto e barriga em arco, do pilar até a parede alta
      const q = (x, z) => P(x, y, z), n = 10, a = [ax, 25], c = [lerp(ax, nx, 0.3), 38], e = [nx, 38], under = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, k = 1 - t; return q(k * k * a[0] + 2 * k * t * c[0] + t * t * e[0], k * k * a[1] + 2 * k * t * c[1] + t * t * e[1]); });
      shape([q(nx, 46), q(ax, 35.4), ...under], tone(S, 0.96), () => pen([q(nx, 45), q(ax, 34.4)], tone(S, 1.2), 1.6), 1.6);
    }
    if (!V) { buttress(ax, y, 0.1, 14, S); continue; }
    body(ax, ax + 0.13, y - 0.05, y + 0.05, 0, 35, S, M => stones(M, 0, M.len, 0, 35, { row: 6, block: 7 }), 0); pinnacle(ax + 0.065, y, 0.06, 35, 10);
  }
  // a torre da esquerda passa na frente do beiral da fachada (só a parte que sai dela)
  const f = Math.sign(P(1, 0)[0]), cut = P(-tx + tw, y1)[0], far = cut - 200 * f; ctx.save(); trace([[cut, 200], [cut, -200], [far, -200], [far, 200]]); ctx.clip(); tower(-tx); ctx.restore();
  steps(-0.36, 0.36, y1, S, 3); tower(tx);
}
const pinnacle = (x, y, r, h, H, c = GOLD) => { const t = hip(r + 0.02, h + 1, H, c, { x, y, size: 20, row: 20 }); return t; };
function bellTower(x, y, w, T, S, F, form, V, team, dark) {
  const f1 = T * 0.34, f2 = T * 0.66, FS = body(x - w, x + w, y - w, y + w, 0, T, S, M => {
    stones(M, 0, M.len, 0, T, { all: 0.42 }); pen([M(0, 3.6), M(M.len, 3.6)], F, 2.2); for (const q of [f1, f2]) { pen([M(0, q - 1.4), M(M.len, q - 1.4)], 'rgba(42,27,19,.4)', 1); pen([M(0, q), M(M.len, q)], F, 2.2); }
    if (V) for (const s of [1.6, M.len - 1.6]) pen([M(s, 4), M(s, T)], tone(S, 1.12 * lit(M.side)), 3);
  }, 4), m = FS[0].len / 2;
  for (const M of FS) {
    vitral(M, m, 5.6, 9, f1 - 4, F, form);
    if (V) for (const s of [-4.4, 4.4]) belfry(M, m + s, 4.6, f2 + 4, T - 5, F, form, 0.62); else { for (const s of [-4.6, 4.6]) belfry(M, m + s, 5, f2 + 4, T - 6, F, form, 0.7); corbels(M, 0, M.len, T - 0.6, 4.4); }
  }
  cloth(FS[0], m, f2 - 4.4, 7.4, 16, team, dark, V); if (V) vitral(FS[1], m, 5, f1 + 6, f2 - 6, F, form); else { const q = FS[1]; belfry(q, m, 4.4, f1 + 6, f2 - 7, F, form); }
  body(x - w - 0.03, x + w + 0.03, y - w - 0.03, y + w + 0.03, T, T + 3.4, V ? S : tone(S, 1.06), M => V && pen([M(0, T + 1.7), M(M.len, T + 1.7)], GOLD, 1.5), 0);
  if (!V) { const t = hip(w + 0.09, T + 6, 17, SLATE, { x, y, size: 5.2, row: 4.2 }); ball([t[0], t[1] - 0.4], 1.9, '#c6ccd3'); return; }
  shape([P(x - w, y - w, T + 3.4), P(x + w, y - w, T + 3.4), P(x + w, y + w, T + 3.4), P(x - w, y + w, T + 3.4)], tone(S, 0.8), null, 1);
  const c = w - 0.05; pinnacle(x - c, y - c, 0.06, T + 3.4, 11); const t = hip(w - 0.04, T + 6, 38, SLATE, { x, y, trim: GOLD, size: 5, row: 4.4 }); for (const [a, e] of [[c, -c], [-c, c], [c, c]]) pinnacle(x + a, y + e, 0.06, T + 3.4, 11); cross([t[0], t[1] + 1], 0.9, GOLD);
}
