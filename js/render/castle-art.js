// =====================================================================
// O CASTELO (Base) NAS 5 ERAS, com as peças em curva de build-kit.js
//   I Acampamento do chefe · II Salão de toras · III Prefeitura com torre
//   do sino · IV Fortaleza · V Castelo real
// Mesmo lote 4x4 de sempre. A Base inimiga antiga (`camp`) usa pedra escura.
// =====================================================================
import { TEAM_COLORS, TEAM_COLORS_DARK } from '../config.js';
import { G, cityOn } from '../state.js';
import { track, ctx } from './draw.js';
import { scene, P, tone, trace, shape, pen, beam, oval, lathe, lid, face, wallFace, stones, under, arch, windowAt, gateAt, slit, cloth, crown, corbels, rampart, cone, ball, gableRoof, bush, ivy, rock, barrel, sack, log, stake, ground, pennant, campfire, near, R, OUT, lerp } from './build-kit.js';

const GRAY = '#b3afa8', HONEY = '#e6d4ab', DARK = '#8f8084', WARM = '#cdc3ae', SLATE = '#56657f', TILE = '#b9683c', THATCH = '#cda254', LOGS = '#96683f', PLASTER = '#f0e4c8', BEAM = '#5e3d26', CANVAS = '#ece0c2', GOLD = '#e9b93a';
const stoneOf = (b, c) => (b.type === 'camp' ? DARK : c);
const hasSlits = b => cityOn(b.team, 'arrowslits');
// Parede da frente para as rachaduras do dano (casas a partir do centro)
const front = (b, x0, y0, x1, y1, h, base = 0) => { if (track.boxes) track.boxes.push([b.x + 2 + x0, b.y + 2 + y0, x1 - x0, y1 - y0, h, base]); };

export function drawCastleArt(b, era) {
  const c = { b, team: TEAM_COLORS[b.team], dark: TEAM_COLORS_DARK[b.team], clock: (b.id || 0) * 1.7, slits: hasSlits(b) };
  scene(b, () => [camp, hall, town, fortress, castle][era - 1](c));
}

// ---------------------------------------------------------------- Era I
function camp({ team, dark, clock }) {
  ground(1.86, 'rgba(126,98,60,.55)', 0.05, 0.8); ground(1.5, 'rgba(150,118,74,.6)', 0.07, 0.9);
  // paliçada baixa e torta atrás do acampamento
  for (let i = 0; i < 9; i++) stake(-1.82 + (i % 2) * 0.05, 0.9 - i * 0.3, 15 + (i * 7 % 5), 2.7);
  for (let i = 0; i < 9; i++) stake(-1.5 + i * 0.3, -1.82 + (i % 2) * 0.05, 15 + (i * 5 % 6), 2.7);
  pen([P(-1.8, 1, 8), P(-1.8, -1.6, 8)], '#cdb07a', 1.3); pen([P(-1.6, -1.8, 8), P(1, -1.8, 8)], '#cdb07a', 1.3);
  // barraca pequena de couro, ao fundo
  tent(0.98, -0.98, 0.52, 25, '#b58a5c', null);
  // pilha de toras
  for (const [d, h] of [[0, 2.6], [0.17, 2.6], [0.34, 2.6], [0.085, 6.6], [0.255, 6.6], [0.17, 10.4]]) log(P(-1.5, 0.72 + d, h), P(-0.85, 0.72 + d, h), 2.6);
  // a tenda do chefe
  bigTent(-0.12, -0.12, team, dark);
  // varal de escudos e lanças
  beam([P(1.5, -0.3), P(1.5, -0.3, 17)], 1.8, LOGS); beam([P(1.5, 0.5), P(1.5, 0.5, 17)], 1.8, LOGS); beam([P(1.5, -0.4, 15), P(1.5, 0.6, 15)], 1.6, '#a97c4c');
  for (const [q, c] of [[-0.12, team], [0.3, '#c9a35e']]) { const [x, y] = P(1.54, q, 9.5); oval(x, y, 5, 5.8, '#6b452a', 1.8); oval(x, y, 4, 4.8, c); pen([[x - 3.6, y], [x + 3.6, y]], 'rgba(255,255,255,.3)', 0.8); oval(x, y, 1.4, 1.6, '#c6ccd3', 1); }
  barrel(1.32, 1.02); barrel(1.56, 0.86, 0.86);
  const [sx, sy] = P(1.0, 1.32); sack(sx, sy); sack(sx + 8, sy + 2, 0.85);
  // fogueira com panela no tripé
  const F = [0.35, 1.5], [fx, fy] = P(...F);
  oval(fx, fy, 10.5, 5.2, '#3d2c22');
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; rock(fx + 10.5 * Math.cos(a), fy + 5.2 * Math.sin(a) + 1, 2.3, i % 2 ? '#a29c92' : '#857f77'); }
  pen([[fx - 6, fy + 1.5], [fx + 6, fy - 2]], '#5a3a22', 2.6); pen([[fx - 6, fy - 2], [fx + 6, fy + 1.5]], '#6b452a', 2.6);
  campfire([fx, fy], 0.95);
  // estandarte do time
  pennant(P(-1.05, 1.62), 36, 21, team, dark, false, clock);
  rock(P(-1.05, 1.62)[0] - 3, P(-1.05, 1.62)[1] + 1, 3.4); rock(P(-1.05, 1.62)[0] + 3, P(-1.05, 1.62)[1] + 1.6, 2.8);
}
// Barraca de couro em cone, com varas cruzadas saindo no alto
function tent(wx, wy, r, H, c) {
  const [x, y] = P(wx, wy);
  for (const d of [-4.5, 0, 4.5]) beam([[x + d * 0.2, y - H + 5], [x + d, y - H - 6]], 1.4, LOGS);
  lathe(wx, wy, [[0, r], [H * 0.4, r * 0.56], [H, 0.05]], c, M => { for (const s of [-16, -8, 8, 16]) pen([M(s, 0), M(s, H * 0.5), M(s, H)], 'rgba(50,26,14,.35)', 0.8); });
  const [px, py] = P(wx + r * 0.36, wy + r * 0.64); trace([[px - 5, py + 1], [px + 1, py - H * 0.62], [px + 5, py + 2]]); ctx.fillStyle = '#2f1d16'; ctx.fill();
}
function bigTent(wx, wy, team, dark) {
  const r = 1.0, h = 18, H = 64, [cx, cy] = P(wx, wy);
  // cordas e estacas
  for (const [a, d] of [[-1.35, 0.1], [-1.0, 0.95], [-0.2, 1.42], [1.42, -0.2], [0.95, -1.0]]) { const g = P(wx + a, wy + d), t = P(wx + a * 0.72, wy + d * 0.72, h + 2); pen([t, g], '#d8c79c', 0.9); beam([[g[0] - 0.6, g[1] + 1], [g[0] + 0.8, g[1] - 3.4]], 1.5, LOGS); }
  // varas do mastro
  for (const d of [-7, -2, 6]) beam([[cx + d * 0.15, cy - H + 4], [cx + d, cy - H - 8 + Math.abs(d) * 0.3]], 1.7, LOGS);
  const W = lathe(wx, wy, [[0, r * 0.96], [h * 0.5, r * 0.93], [h + 2, r * 0.92]], CANVAS, M => {
    for (let s = -M.a; s <= M.a; s += 9) pen([M(s, 0), M(s + 0.6, h * 0.5), M(s, h + 2)], 'rgba(96,70,40,.3)', 0.9);
    under(M, -M.a, M.a, h + 2, 5, 0.28);
  });
  // saia da cobertura, com barra na cor do time
  const T = lathe(wx, wy, [[h - 1, r * 1.16], [h + 10, r * 0.82], [h + 25, r * 0.42], [H, 0.07]], CANVAS, M => {
    const n = 9; for (let i = -n; i <= n; i++) { const s = i / n * M.a; pen([M(s, h - 1), M(s, h + 6), M(s, h + 14), M(s, h + 22), M(s, H)], i % 2 ? 'rgba(96,70,40,.34)' : 'rgba(255,250,232,.4)', i % 2 ? 1 : 1.6); }
    const ring = y => Array.from({ length: 21 }, (_, i) => M(lerp(-M.a, M.a, i / 20), y));
    pen(ring(h + 3.4), team, 5); pen(ring(h + 0.8), dark, 1.2); pen(ring(h + 6.2), '#f6ecd2', 1);
    // remendo costurado
    const q = [M(24, h + 9), M(33, h + 9), M(31, h + 15), M(23.5, h + 14.5)]; trace(q); ctx.fillStyle = '#c9a877'; ctx.fill(); pen([...q, q[0]], 'rgba(60,34,18,.6)', 0.7);
  });
  // babado do beiral
  for (let i = -8; i < 8; i++) { const M = T, a = i / 8 * M.a, d = (i + 1) / 8 * M.a, p = M(a, h - 1), m = M((a + d) / 2, h - 6), q = M(d, h - 1); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(m[0], m[1], q[0], q[1]); ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.stroke(); ctx.fillStyle = i % 2 ? team : '#f1e6ca'; ctx.fill(); }
  // amarração de couro no alto
  lathe(wx, wy, [[H - 7, 0.17], [H - 2, 0.1], [H + 1, 0.12]], '#8a5f3a', null, 1.8);
  // entrada: aba aberta para o lado, escuro morno dentro
  const s = W.at('L'), D = (a, y) => W(s + a, y);
  shape([D(-10, 0), D(-8, 11), D(0, 24), D(8, 11), D(10, 0)], '#2b1a16', () => { const p = D(1, 1); oval(p[0], p[1], 7, 6, 'rgba(255,160,70,.35)'); }, 1.8);
  shape([D(-10.5, -0.5), D(-8.5, 11), D(-0.5, 25), D(-6, 13), D(-15, 5)], '#fbf2da', () => pen([D(-14, 5), D(-7, 13), D(-1, 24)], team, 2.4), 1.6);
  shape([D(10.5, -0.5), D(8.5, 11), D(0.5, 25), D(7, 13), D(16, 5)], tone(CANVAS, 0.88), () => pen([D(15, 5), D(8, 13), D(1, 24)], team, 2.4), 1.6);
}

// ---------------------------------------------------------------- Era II
// Paliçada de troncos amarrados: um lado do lote (de trás ou da frente)
function fence(side, at, a0, a1, h = 17) {
  const Q = (a, y) => side === 'L' ? P(a, at, y) : P(at, a, y), n = Math.round((a1 - a0) / 0.155);
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); side === 'L' ? stake(a, at, h + R() * 3, 2.7, LOGS) : stake(at, a, h + R() * 3, 2.7, tone(LOGS, 0.9)); }
  for (const y of [4, h * 0.65]) { beam([Q(a0, y), Q(a1, y)], 1.4, '#7a5432'); if (near) for (let i = 0; i <= n; i += 2) { const p = Q(lerp(a0, a1, i / n), y); pen([[p[0] - 1, p[1] - 1.4], [p[0] + 1, p[1] + 1.4]], '#dcc590', 0.9); } }
}
function hall({ b, team, dark, clock }) {
  ground(1.94, 'rgba(128,100,62,.6)', 0.02, 0.4); ground(1.4, 'rgba(154,122,78,.6)', 0.06, 0.8);
  fence('R', -1.84, -1.84, 1.84); fence('L', -1.84, -1.84, 1.84);
  for (const [d, h] of [[0, 2.8], [0.18, 2.8], [0.09, 7]]) log(P(-1.5, -1.35 + d, h), P(-0.8, -1.35 + d, h), 2.8);
  const x0 = -1.32, x1 = 1.2, y0 = -0.98, y1 = 0.74, h = 21, HR = 38;
  front(b, x0, y0, x1, y1, h);
  // paredes: toras deitadas sobre pedras
  const wall = (M, s) => { for (let k = 0; k < 5; k++) { const y = 4.5 + k * 3.8; pen([M(0, y), M(M.len, y)], tone(LOGS, 1.2 * s), 1); pen([M(0, y - 2), M(M.len, y - 2)], 'rgba(40,20,12,.6)', 0.9); if (near) for (let i = 0; i < 6; i++) { const q = R() * M.len; pen([M(q, y - 0.8), M(q + 4 + R() * 5, y - 0.8)], 'rgba(50,26,14,.35)', 0.5); } } };
  const FL = face('L', x0, x1, y1), FR = face('R', y0, y1, x1);
  wallFace(FR, 0, h, LOGS, () => { wall(FR, 0.9); under(FR, 0, FR.len, h, 3); }); wallFace(FL, 0, h, LOGS, () => { wall(FL, 1); under(FL, 0, FL.len, h, 5, 0.4); });
  for (const M of [FL, FR]) for (let s = 1; s < M.len; s += 6 + R() * 2) { const p = M(s, 0); if (M === FL && Math.abs(s - FL.len * 0.5) < 9) continue; rock(p[0], p[1] + 0.8, 3.6 + R(), R() < 0.5 ? '#a09a90' : '#85807a'); }
  // pontas das toras cruzadas na quina
  for (let k = 0; k < 5; k++) { const y = 4.2 + k * 3.8, p = P(x1 + 0.05, y1 + 0.02, y); oval(p[0] - 2.6, p[1], 2, 2, '#d9b27c', 1.3); oval(p[0] - 2.6, p[1], 0.8, 0.8, '#a97c4c'); const q = P(x1 + 0.02, y1 + 0.05, y - 1.6); oval(q[0] + 2.6, q[1], 1.9, 2, '#c39a66', 1.3); oval(q[0] + 2.6, q[1], 0.8, 0.8, '#8a6236'); }
  windowAt(FR, FR.len * 0.3, 5, 7, 14, { frame: BEAM, tip: 0.5 }); windowAt(FR, FR.len * 0.7, 5, 7, 14, { frame: BEAM, tip: 0.5 });
  // telhado de palha em curva, com oitão de tábuas
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H: HR, over: 0.18, sag: 4, up: 8, c: THATCH, thick: 3.8, board: '#7d4f2c', kind: { straw: true, size: 4.6, row: 5.4, ink: 0.34 },
    gable: { c: '#a5774a', paint: G => { for (let s = -30; s <= 30; s += 4.6) pen([G(s, h - 2), G(s, h + HR)], 'rgba(44,22,12,.5)', 0.8); pen([G(-30, h + 1), G(30, h + 1)], '#6b452a', 2.4); const p = G(0, h + 14); oval(p[0], p[1], 4.6, 6, '#6b452a', 1.5); oval(p[0], p[1], 3, 4.2, '#25161a'); pen([[p[0], p[1] - 4], [p[0], p[1] + 4]], '#6b452a', 1); } } });
  // cumeeira amarrada: faixa do time presa por varas
  pen(rf.ridge, OUT, 7); pen(rf.ridge, team, 5.2); pen(rf.ridge.map(p => [p[0], p[1] - 1.4]), tone(team, 1.25), 1.2);
  for (let i = 1; i < 12; i += 1) { const p = rf.ridge[i]; beam([[p[0] - 2.6, p[1] + 4.4], [p[0] + 2, p[1] - 4]], 1.2, '#a97c4c'); }
  // cabeças de dragão cruzadas nas pontas
  for (const t of [rf.tip, rf.tail]) { for (const [k, q] of [[1, '#7d4f2c'], [-1, '#935f36']]) beam([[5, 7], [2.4, 1], [-0.6, -4], [-3.4, -8.6], [-6, -11.4], [-8.6, -12], [-10.6, -10.4], [-10.8, -8.4]].map(([a, d]) => [t[0] + a * k, t[1] + d]), 2.4, q); }
  // varanda da entrada: telhadinho próprio sobre postes entalhados
  const px = -0.06, pw = 0.42, py = y1 + 0.42;
  const D = face('L', px - pw, px + pw, y1), mid = D.len / 2;
  shape(arch(D, mid, 17, 0, 18), BEAM, null, 1.6); shape(arch(D, mid, 13, 0, 15.6), '#8a5830', () => { for (const s of [-4, -1.4, 1.4, 4]) pen([D(mid + s, 0), D(mid + s, 16)], 'rgba(36,18,10,.6)', 0.7); pen([D(mid - 7, 5), D(mid + 7, 5)], '#3c3a42', 1.3); pen([D(mid - 7, 11), D(mid + 7, 11)], '#3c3a42', 1.3); const k = D(mid + 3, 7.6); oval(k[0], k[1], 1.1, 1.1, GOLD, 0.8); }, 1.4);
  gableRoof({ axis: 'y', a0: y1 - 0.12, a1: py, b0: px - pw, b1: px + pw, h: 20, H: 17, over: 0.1, sag: 1, up: 2, c: THATCH, thick: 2.6, board: team, kind: { straw: true, size: 4, row: 5, ink: 0.34 }, gable: { c: '#a5774a', paint: G => { const p = G(0, 26); oval(p[0], p[1], 2.6, 2.8, GOLD, 1.2); } } });
  for (const x of [px - pw + 0.02, px + pw - 0.02]) { beam([P(x, py), P(x, py, 20)], 2.6, '#a06d3f'); beam([P(x, py, 7), P(x, py, 9)], 3.6, team); }
  // escudos na parede
  for (const [s, c] of [[13, team], [26, '#e9dcba'], [FL.len - 26, '#e9dcba'], [FL.len - 13, team]]) { const [x, y] = FL(s, 10.5); oval(x, y, 4.3, 5, '#5f3d25', 1.7); oval(x, y, 3.5, 4.2, c); pen([[x, y - 4], [x, y + 4]], c === team ? '#f0e6cc' : team, 1.6); oval(x, y, 1.3, 1.5, '#cfd4da', 1); }
  barrel(1.42, 0.5); const [sx, sy] = P(1.5, 0.05); sack(sx + 1, sy + 2, 0.9);
  pennant([rf.ridge[6][0], rf.ridge[6][1]], 21, 22, team, dark, false, clock);
  // frente: paliçada com vão de portão entre dois mourões
  fence('R', 1.84, -1.84, 1.84, 12);
  fence('L', 1.84, -1.84, -0.55, 12); fence('L', 1.84, 0.5, 1.84, 12);
  for (const x of [-0.5, 0.44]) { stake(x, 1.86, 29, 3.6, '#7d5230'); const p = P(x, 1.86, 17); pen([[p[0] - 3.6, p[1]], [p[0] + 3.6, p[1] + 1]], team, 3.4); }
}

// ---------------------------------------------------------------- Era III
function town({ b, team, dark, clock, slits }) {
  const S = stoneOf(b, WARM);
  // praça de pedra irregular
  const edge = ground(1.93, '#8d8676', 0.012, 0.36); pen([...edge, edge[0]], 'rgba(42,27,19,.55)', 1.2); ground(1.88, '#b9b09b', 0.012, 0.36);
  if (near) for (let i = 0; i < 190; i++) { const x = (R() - 0.5) * 3.6, y = (R() - 0.5) * 3.6, [px, py] = P(x, y); oval(px, py, 3 + R() * 2.4, 1.5 + R(), ['rgba(255,248,226,.3)', 'rgba(70,56,50,.16)', 'rgba(140,124,104,.35)'][i % 3]); }
  bush(...P(-1.62, 0.95), 6); bush(...P(1.0, -1.66), 6.4, '#557f38');
  // torre do sino, redonda, atrás
  const tx = -1.05, ty = -1.05, TH = 76;
  const T = lathe(tx, ty, [[0, 0.58], [8, 0.5], [TH - 12, 0.46], [TH - 7, 0.54], [TH, 0.54]], S, M => { stones(M, -M.a, M.a, 0, TH - 12); stones(M, -M.a, M.a, TH - 7, TH, { row: 7 }); under(M, -M.a, M.a, TH, 5, 0.35); corbels(M, -M.a, M.a, TH - 7, 5.4); });
  const bell = side => { const s = T.at(side); shape(arch(T, s, 11, TH - 31, TH - 14), tone(S, 1.15), null, 1.4); shape(arch(T, s, 8, TH - 30, TH - 15.4), '#221620', () => { const p = T(s, TH - 23); shape([[p[0] - 3.2, p[1] + 3.4], [p[0] - 2, p[1] - 1], [p[0] - 1, p[1] - 3.4], [p[0] + 1, p[1] - 3.4], [p[0] + 2, p[1] - 1], [p[0] + 3.2, p[1] + 3.4]], GOLD, () => pen([[p[0] - 1, p[1] - 2], [p[0] - 1.4, p[1] + 3]], '#fff0b8', 1), 1.2); oval(p[0], p[1] + 4, 1, 1, '#8a5f1c'); }, 1); };
  bell('L'); bell('R');
  const top = cone(tx, ty, 0.54, TH, 34, team, { rim: tone(team, 1.3) });
  ball(top, 2.2); pennant([top[0], top[1]], 17, 22, team, dark, false, clock);
  // corpo: térreo de pedra, andar de enxaimel que avança sobre a rua
  const x0 = -1.38, x1 = 1.36, y0 = -0.72, y1 = 1.02, h1 = 17, h2 = 38, ov = 0.1;
  front(b, x0, y0, x1, y1, h1);
  const FL = face('L', x0, x1, y1), FR = face('R', y0, y1, x1);
  wallFace(FR, 0, h1, S, () => { stones(FR, 0, FR.len, 0, h1); under(FR, 0, FR.len, h1, 4, 0.4); });
  wallFace(FL, 0, h1, S, () => { stones(FL, 0, FL.len, 0, h1); under(FL, 0, FL.len, h1, 5, 0.4); });
  const m = FL.len / 2;
  for (const s of [14, 30, FL.len - 30, FL.len - 14]) windowAt(FL, s, 7, 3.6, 12, { frame: tone(S, 1.14), glass: '#3b4a6e' });
  for (const s of [13, 31, 49]) windowAt(FR, s, 7, 3.6, 12, { frame: tone(S, 0.95), glass: '#2f3c5c' });
  // andar de cima
  const UL = face('L', x0 - ov, x1 + ov, y1 + ov), UR = face('R', y0 - ov, y1 + ov, x1 + ov);
  const timber = (M, bays) => {
    const c = tone(BEAM, M === UL ? 1.12 : 0.92), w = M.len / bays;
    for (let i = 0; i < bays; i++) { const s = i * w; ctx.beginPath(); for (const [p, q, r] of [[M(s + 1, h1 + 1), M(s + w * 0.2, h2 - 8), M(s + w * 0.5, h2 - 1)], [M(s + w - 1, h1 + 1), M(s + w * 0.8, h2 - 8), M(s + w * 0.5, h2 - 1)]]) { ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(q[0], q[1], r[0], r[1]); } if (i % 2 === 0 || bays < 5) { ctx.strokeStyle = OUT; ctx.lineWidth = 2.7; ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 1.7; ctx.stroke(); } }
    for (let i = 0; i <= bays; i++) beam([M(i * w, h1), M(i * w, h2)], 2.2, c);
    beam([M(0, h1 + 1), M(M.len, h1 + 1)], 2.8, c); beam([M(0, h2 - 1.4), M(M.len, h2 - 1.4)], 2.4, c);
  };
  wallFace(UR, h1, h2, PLASTER, () => { timber(UR, 4); under(UR, 0, UR.len, h2, 4, 0.3); });
  wallFace(UL, h1, h2, PLASTER, () => { timber(UL, 6); under(UL, 0, UL.len, h2, 6, 0.32); });
  for (let s = 3; s < UL.len; s += 9.4) { const p = UL(s, h1), q = [p[0], p[1] + 2.6]; beam([p, q], 2.4, tone(BEAM, 1.2)); }
  for (let s = 5; s < UR.len; s += 9.4) { const p = UR(s, h1), q = [p[0], p[1] + 2.6]; beam([p, q], 2.4, BEAM); }
  const uw = UL.len / 6; for (const i of [1, 4]) windowAt(UL, uw * (i + 0.5), 8, h1 + 5, h2 - 4, { frame: tone(BEAM, 1.1), glass: '#f2c766', tip: 0.6 });
  const rw = UR.len / 4; for (const i of [1, 2]) windowAt(UR, rw * (i + 0.5), 7, h1 + 5, h2 - 4, { frame: BEAM, glass: '#d9a44c', tip: 0.6 });
  // floreiras
  if (near) for (const [M, s] of [[UL, uw * 1.5], [UL, uw * 4.5]]) { beam([M(s - 5, h1 + 3), M(s + 5, h1 + 3)], 2, '#7d4f2c'); for (let i = -4; i <= 4; i += 2) { const p = M(s + i, h1 + 5); oval(p[0], p[1], 1.6, 1.3, i % 4 ? '#5d9040' : '#e2574c'); } }
  // telhado grande de telha, com trapeira e chaminé
  const chim = (x, y, y0h, h) => { const M = lathe(x, y, [[y0h, 0.13], [h - 3, 0.12], [h - 2, 0.17], [h, 0.16]], '#a9604a', K => stones(K, -K.a, K.a, y0h, h, { row: 3.6, block: 6 }), 1.8); lid(x, y, 0.1, h, '#2a1a1c', 1); return M; };
  chim(0.55, -0.35, h2 + 16, h2 + 44);
  const rf = gableRoof({ a0: x0 - ov, a1: x1 + ov, b0: y0 - ov, b1: y1 + ov, h: h2, H: 34, over: 0.13, sag: 3, up: 3, c: TILE, thick: 3, board: BEAM, kind: { size: 6, row: 4.6 },
    gable: { c: PLASTER, paint: G => { for (const s of [-14, 0, 14]) beam([G(s, h2 - 2), G(s, h2 + 34)], 2, BEAM); beam([G(-34, h2 + 11), G(34, h2 + 11)], 2.2, BEAM); beam([G(-24, h2), G(0, h2 + 30)], 2, BEAM); beam([G(24, h2), G(0, h2 + 30)], 2, BEAM); G.len = 0; windowAt(G, 0, 7, h2 + 3, h2 + 14, { frame: BEAM, glass: '#d9a44c', tip: 0.7 }); } } });
  pen(rf.ridge, OUT, 4.6); pen(rf.ridge, tone(TILE, 1.14), 3); if (near) for (const p of rf.ridge) oval(p[0], p[1] - 0.6, 2, 1.5, tone(TILE, 1.22), 0.8);
  ball([rf.tip[0], rf.tip[1] - 2], 2); ball([rf.tail[0], rf.tail[1] - 2], 2);
  for (const x of [-0.72, 0.72]) gableRoof({ axis: 'y', a0: 0.35, a1: 0.86, b0: x - 0.2, b1: x + 0.2, h: h2 + 11, H: 12, over: 0.07, sag: 0.4, up: 0.6, c: TILE, thick: 1.8, board: BEAM, kind: { size: 5, row: 4 }, gable: { c: PLASTER, paint: G => { const a = G(-5, h2 - 2), z = G(5, h2 - 2); trace([a, z, G(5, h2 + 12), G(-5, h2 + 12)]); ctx.fillStyle = PLASTER; ctx.fill(); shape(arch(G, 0, 5.4, h2 + 8, h2 + 17, 1), '#f2c766', null, 1.3); } } });
  // pórtico com telhadinho do time e escadaria
  for (let i = 3; i > 0; i--) { const w = 0.34 + i * 0.07, y = y1 + 0.12 + i * 0.11; shape([P(-w, y1, 5.4 - i * 1.5), P(-w, y, 5.4 - i * 1.5), P(w, y, 5.4 - i * 1.5), P(w, y1, 5.4 - i * 1.5)], tone(S, 1.14), null, 1.5); const M = face('L', -w, w, y); wallFace(M, 3.9 - i * 1.5 < 0 ? 0 : 3.9 - i * 1.5, 5.4 - i * 1.5, S, null, 1.2); }
  gateAt(FL, m, 14, 19, { stone: S, wood: '#7d4a2a', trim: team });
  gableRoof({ axis: 'y', a0: y1, a1: y1 + 0.4, b0: -0.42, b1: 0.42, h: 23, H: 15, over: 0.08, sag: 0.6, up: 1.4, c: team, thick: 2.4, board: '#8a5a34', kind: { size: 5, row: 4.4 }, gable: { c: PLASTER, paint: G => { const p = G(0, 28); oval(p[0], p[1], 3, 3.2, GOLD, 1.3); oval(p[0], p[1], 1.2, 1.3, dark); } } });
  for (const x of [-0.38, 0.38]) beam([P(x, y1 + 0.38), P(x, y1 + 0.38, 23)], 2.6, '#8a5a34');
  if (slits) { for (const s of [m - 28, m + 28]) slit(FL, s, 8, 9); slit(FR, 22, 8, 9); slit(FR, 40, 8, 9); slit(T, T.at('L'), 24); slit(T, T.at('R'), 24); }
  ivy(FL, 4, 0, 26, 10);
  // vida na praça: poço, barris, moita e lampião
  well(-1.45, 1.52); bush(...P(1.72, 0.1), 5.6); bush(...P(1.75, -0.35), 4.6, '#5d8a3c'); barrel(1.02, 1.5); barrel(1.26, 1.5, 0.86); const [sx, sy] = P(1.14, 1.72); sack(sx, sy, 0.8);
}
function well(wx, wy) {
  const [x, y] = P(wx, wy);
  lathe(wx, wy, [[0, 0.24], [7, 0.22]], WARM, M => stones(M, -M.a, M.a, 0, 7, { row: 3.5, block: 6 }), 1.8); lid(wx, wy, 0.22, 7, '#d8cdb6', 1.4); lid(wx, wy, 0.15, 7, '#23303f', 1);
  beam([[x - 8.4, y - 5], [x - 8.4, y - 22]], 1.8, LOGS); beam([[x + 8.4, y - 5], [x + 8.4, y - 22]], 1.8, LOGS); beam([[x - 8, y - 17], [x + 8, y - 17]], 1.5, '#a97c4c'); pen([[x + 1, y - 17], [x + 1, y - 9]], '#dcc590', 0.9);
  cone(wx, wy, 0.27, 21, 11, TILE, { row: 4, size: 5 });
}

// ---------------------------------------------------------------- Era IV
function drum(x, y, r, h, S, { mh = 6.5, team, dark, slits, n = 11, moss = false, banners = 'LR', gold = false } = {}) {
  const M = lathe(x, y, [[0, r * 1.2], [9, r * 1.03], [h - 11, r * 0.96], [h - 5, r * 1.14], [h, r * 1.14]], S, m => {
    stones(m, -m.a, m.a, 0, h - 11); stones(m, -m.a, m.a, h - 5, h, { row: 5 }); under(m, -m.a, m.a, h - 5, 5, 0.34); corbels(m, -m.a, m.a, h - 5);
    if (moss && near) for (let i = 0; i < 16; i++) { const p = m((R() - 0.5) * m.len * 0.9, R() * R() * 13); oval(p[0], p[1], 2 + R() * 2, 1 + R(), i % 2 ? 'rgba(92,128,60,.6)' : 'rgba(118,150,76,.5)'); }
  });
  crown(x, y, r * 1.14, h, mh, S, n);
  for (const s of banners) cloth(M, M.at(s) * 0.98, h - 10.5, 8, 19, team, dark, gold);
  if (slits) for (const s of ['L', 'R']) slit(M, M.at(s), h - 37, 9);
  return M;
}
function fortress({ b, team, dark, clock, slits }) {
  const S = stoneOf(b, GRAY), W = 26, E = 1.5, t = 0.3;
  ground(1.99, 'rgba(94,84,62,.62)', 0.02, 0.36); ground(1.62, '#a39a86', 0.02, 0.4);
  if (near) for (let i = 0; i < 90; i++) { const [px, py] = P((R() - 0.5) * 3, (R() - 0.5) * 3); oval(px, py, 3 + R() * 3, 1.4 + R(), i % 2 ? 'rgba(255,248,226,.18)' : 'rgba(60,48,46,.16)'); }
  const o = { team, dark, slits, moss: true };
  drum(-E, -E, 0.42, 32, S, { ...o, banners: '' });
  rampart('L', -E, E, -E + t, t, W, S, { edge: 'far' }); rampart('R', -E, E, -E + t, t, W, S, { edge: 'far' });
  drum(E, -E, 0.42, 43, S, o); drum(-E, E, 0.42, 43, S, o);
  // menagem redonda com galeria de madeira e cone na cor do time
  const kx = -0.26, ky = -0.26, r = 0.86, H = 58;
  const K = lathe(kx, ky, [[0, r * 1.1], [12, r], [H, r * 0.95]], S, M => { stones(M, -M.a, M.a, 0, H); under(M, -M.a, M.a, H, 9, 0.42); });
  for (const [s, y] of [[-26, 32], [-8, 40], [10, 32], [27, 40]]) windowAt(K, s, 5, y - 5, y + 5, { frame: tone(S, 1.15), cross: false });
  gateAt(K, -6, 11, 18, { stone: S });
  const g0 = H - 5, g1 = H + 9;
  for (let i = -5; i <= 5; i++) { const s = i / 5.4 * K.a, a = K(s, g0 - 8), q = K(s, g0 + 1); beam([a, [lerp(K(0, 0)[0], q[0], 1.13), q[1] + 1]], 1.9, BEAM); }
  const HB = lathe(kx, ky, [[g0, r * 1.15], [g1 - 2, r * 1.15], [g1, r * 0.9]], '#9a6c42', M => { for (let s = -M.a; s < M.a; s += 4.6) pen([M(s, g0), M(s, g1)], 'rgba(40,20,12,.55)', 0.8); under(M, -M.a, M.a, g1, 4, 0.4); for (let i = -4; i <= 4; i++) { const s = i / 4.6 * M.a; trace([M(s - 2.6, g0 + 6), M(s + 2.6, g0 + 6), M(s + 2.6, g0 + 9.6), M(s - 2.6, g0 + 9.6)]); ctx.fillStyle = '#23151a'; ctx.fill(); } });
  pen(Array.from({ length: 21 }, (_, i) => HB(lerp(-HB.a, HB.a, i / 20), g0 + 1)), '#6b452a', 2.2);
  const top = cone(kx, ky, r, g1, 47, team, { rim: tone(team, 1.3), size: 7, row: 5 });
  ball(top, 2.3, '#c6ccd3'); pennant(top, 21, 25, team, dark, false, clock);
  // frente
  front(b, -E, -E, E, E, W);
  const M = rampart('R', -E, E, E, t, W, S); ivy(M, 34, 0, 22, 14);
  cloth(M, M.len * 0.36, W - 1, 9, 19, team, dark); cloth(M, M.len * 0.62, W - 1, 9, 19, team, dark);
  rampart('L', -E, E, E, t, W, S);
  // portaria: duas torrinhas e a grade levadiça no meio
  const G1 = face('L', -0.42, 0.42, E + 0.12); wallFace(G1, 0, 34, S, () => { stones(G1, 0, G1.len, 0, 34); under(G1, 0, G1.len, 34, 5, 0.3); }); corbels(G1, 0, G1.len, 32);
  gateAt(G1, G1.len / 2, 14, 21, { stone: S, grille: true });
  for (const x of [-0.5, 0.5]) { const Q = lathe(x, E + 0.1, [[0, 0.3], [7, 0.25], [31, 0.24], [35, 0.3], [39, 0.3]], S, m => { stones(m, -m.a, m.a, 0, 31, { block: 9 }); corbels(m, -m.a, m.a, 35, 4); }); crown(x, E + 0.1, 0.3, 39, 5, S, 8, 0.08); cloth(Q, Q.at('L'), 29, 6.4, 15, team, dark); }
  if (slits) { for (const s of [20, 88]) slit(M, s, 13); const L = face('L', -E, E, E); slit(L, 21, 13); slit(L, L.len - 21, 13); }
  drum(E, E, 0.46, 41, S, o);
  for (const [x, y, q] of [[-1.05, 1.86, 4], [-1.18, 1.94, 2.8], [1.9, -0.75, 4.2], [1.92, -0.5, 3], [1.95, 1.02, 3.4]]) rock(...P(x, y), q, '#9d988f'); bush(...P(1.92, 0.72), 5); bush(...P(0.95, 1.95), 4.6, '#5d8a3c');
}

// ---------------------------------------------------------------- Era V
function spire(x, y, r, h, H, S, o, { banner = 'LR', wins = true, roof = SLATE } = {}) {
  const M = lathe(x, y, [[0, r * 1.2], [10, r], [h - 13, r * 0.94], [h - 6, r * 1.2], [h, r * 1.2]], S, m => {
    stones(m, -m.a, m.a, 0, h - 13); corbels(m, -m.a, m.a, h - 6, 4.8); under(m, -m.a, m.a, h - 6, 4, 0.26);
    const ring = y2 => Array.from({ length: 21 }, (_, i) => m(lerp(-m.a, m.a, i / 20), y2)); pen(ring(h - 3), GOLD, 2.2); pen(ring(h - 4.4), 'rgba(80,46,14,.6)', 0.8); pen(ring(h * 0.42), tone(S, 1.2), 2); pen(ring(h * 0.42 - 1.6), 'rgba(60,40,30,.35)', 0.9);
  });
  if (wins) for (const s of ['L', 'R']) windowAt(M, M.at(s), r * 11, h - 30 - r * 6, h - 15, { frame: tone(S, 1.15), cross: false });
  for (const s of banner) cloth(M, M.at(s), h * 0.42 - 2, 7.6, 17, o.team, o.dark, true);
  if (o.slits) for (const s of ['L', 'R']) slit(M, M.at(s) * 0.45, h * 0.62, 8);
  crown(x, y, r * 1.2, h, 4.6, S, 10, 0.08, false);
  const top = cone(x, y, r * 1.06, h + 5, H, roof, { rim: GOLD });
  ball(top, 2); pen([[top[0], top[1] - 2], [top[0], top[1] - 7]], GOLD, 1.3); return M;
}
function castle({ b, team, dark, clock, slits }) {
  const S = stoneOf(b, HONEY), o = { team, dark, slits }, E = 1.38, t = 0.3, W = 27;
  // fosso de margem mole
  const bank = ground(1.99, '#8f8468', 0.006, 0.3); pen([...bank, bank[0]], 'rgba(42,27,19,.6)', 1.3); ground(1.93, '#2f7fae', 0.008, 0.3);
  if (near) { ground(1.84, '#4a9cc6', 0.012, 0.32); for (let i = 0; i < 46; i++) { const k = i % 4, q = (R() - 0.5) * 3.4, [x, y] = P(...[[q, 1.83], [1.83, q], [q, -1.8], [-1.8, q]][k]); pen([[x - 3.5, y], [x, y - 0.9], [x + 3.5, y]], 'rgba(226,246,255,.6)', 0.9); } }
  const isle = ground(1.68, '#a3997c', 0.012, 0.34); pen([...isle, isle[0]], 'rgba(42,27,19,.5)', 1.1); ground(1.62, '#c9bd9c', 0.012, 0.34);
  spire(-E, -E, 0.36, 66, 34, S, o, { banner: '' });
  rampart('L', -E, E, -E + t, t, W, S, { edge: 'far' }); rampart('R', -E, E, -E + t, t, W, S, { edge: 'far' });
  spire(E, -E, 0.35, 60, 32, S, o); spire(-E, E, 0.35, 60, 32, S, o);
  // palácio: bloco alto com torreões nas quinas
  const k0 = -0.86, k1 = 0.62, KH = 60;
  const KL = face('L', k0, k1, k1), KR = face('R', k0, k1, k1);
  const band = (M, y) => { pen([M(0, y), M(M.len, y)], tone(S, 1.2), 2.2); pen([M(0, y - 1.7), M(M.len, y - 1.7)], 'rgba(60,40,30,.4)', 0.9); };
  wallFace(KR, 0, KH, S, () => { stones(KR, 0, KR.len, 0, KH); band(KR, 34); under(KR, 0, KR.len, KH, 4, 0.25); }); corbels(KR, 0, KR.len, KH - 1);
  wallFace(KL, 0, KH, S, () => { stones(KL, 0, KL.len, 0, KH); band(KL, 34); under(KL, 0, KL.len, KH, 4, 0.25); }); corbels(KL, 0, KL.len, KH - 1);
  for (const M of [KL, KR]) { for (const s of [0.27, 0.73]) windowAt(M, M.len * s, 6.4, 38, 53, { frame: tone(S, 1.16 * (M === KR ? 0.86 : 1)), glass: '#3a5fa6' }); cloth(M, M.len / 2, 55, 11, 26, team, dark, true); }
  // torre central: tambor alto que nasce do palácio, cone do time e coroa
  const cx = -0.12, cy = -0.12, r = 0.58, T0 = KH - 2, T1 = 100;
  shape([P(k0, k0, KH), P(k1, k0, KH), P(k1, k1, KH), P(k0, k1, KH)], tone(S, 1.08), null, 1.6);
  const turret = (x, y, h) => { const r2 = 0.2, M = lathe(x, y, [[KH - 24, 0.03], [KH - 15, r2], [h - 5, r2], [h - 2, r2 * 1.2], [h, r2 * 1.2]], S, m => { stones(m, -m.a, m.a, KH - 15, h - 5, { block: 8 }); pen([m(-m.a, h - 1), m(-m.a / 2, h - 1), m(0, h - 1), m(m.a / 2, h - 1), m(m.a, h - 1)], GOLD, 1.6); }); shape(arch(M, 0, 3, h - 16, h - 8, 1.2), '#2b3350', null, 1.1); ball(cone(x, y, r2 * 1.12, h, 21, SLATE, { rim: GOLD, size: 5, row: 4 }), 1.7); };
  turret(k0, k0, KH + 16);
  const D = lathe(cx, cy, [[T0, r * 1.06], [T0 + 8, r], [T1 - 14, r * 0.96], [T1 - 6, r * 1.2], [T1, r * 1.2]], S, m => { stones(m, -m.a, m.a, T0, T1 - 13); corbels(m, -m.a, m.a, T1 - 6); under(m, -m.a, m.a, T1 - 6, 5, 0.3); const ring = y => Array.from({ length: 21 }, (_, i) => m(lerp(-m.a, m.a, i / 20), y)); pen(ring(T1 - 2.6), GOLD, 2.4); });
  for (const s of [-24, -8, 8, 24]) windowAt(D, s, 5.6, T1 - 31, T1 - 17, { frame: tone(S, 1.14), glass: '#3a5fa6', cross: false });
  crown(cx, cy, r * 1.2, T1, 5.4, S, 13, 0.09, false);
  turret(k1, k0, KH + 13); turret(k0, k1, KH + 13);
  const top = cone(cx, cy, r * 1.05, T1 + 5, 44, team, { rim: GOLD, size: 7, row: 5 });
  royalCrown(top); pennant([top[0], top[1] - 10], 25, 26, team, dark, true, clock);
  turret(k1, k1, KH + 11);
  // frente
  front(b, -E, -E, E, E, W);
  const M = rampart('R', -E, E, E, t, W, S, { paint: m => pen([m(0, W - 4), m(m.len, W - 4)], GOLD, 1.3) });
  cloth(M, M.len * 0.37, W - 3, 9, 19, team, dark, true); cloth(M, M.len * 0.63, W - 3, 9, 19, team, dark, true); ivy(M, 21, 0, 17, 9);
  const L = rampart('L', -E, E, E, t, W, S, { paint: m => pen([m(0, W - 4), m(m.len, W - 4)], GOLD, 1.3) });
  if (slits) { slit(M, 18, 14); slit(M, M.len - 20, 14); slit(L, 19, 14); slit(L, L.len - 19, 14); }
  // ponte em arco e portaria
  const br = (x, y) => P(x, y, 3.4 - (y - 1.5) * (y - 1.5) * 9), yy = [1.48, 1.6, 1.72, 1.84, 1.96, 2.06];
  shape([...yy.map(y => br(-0.27, y)), ...yy.slice().reverse().map(y => br(0.27, y))], '#a9784a', () => { for (let y = 1.48; y < 2.1; y += 0.075) pen([br(-0.3, y), br(0.3, y)], 'rgba(44,22,12,.6)', 0.9); }, 1.9);
  for (const x of [-0.29, 0.29]) beam(yy.map(y => { const p = br(x, y); return [p[0], p[1] - 5]; }), 1.5, '#8a5a34');
  const g = face('L', -0.36, 0.36, E + 0.12); wallFace(g, 0, 38, S, () => { stones(g, 0, g.len, 0, 38); pen([g(0, 31), g(g.len, 31)], GOLD, 1.6); });
  gateAt(g, g.len / 2, 13.5, 22, { stone: S, grille: true, trim: GOLD });
  gableRoof({ axis: 'y', a0: E - 0.24, a1: E + 0.12, b0: -0.36, b1: 0.36, h: 38, H: 15, over: 0.06, sag: 0, up: 0, c: SLATE, thick: 2, board: GOLD, kind: { size: 5, row: 4 }, gable: { c: S, paint: G => { const p = G(0, 43); oval(p[0], p[1], 3, 3.3, team, 1.2); oval(p[0], p[1], 1.3, 1.4, '#f7e6a8'); } } });
  for (const x of [-0.46, 0.46]) { const Q = lathe(x, E + 0.12, [[0, 0.25], [7, 0.2], [38, 0.19], [42, 0.24], [45, 0.24]], S, m => { stones(m, -m.a, m.a, 0, 38, { block: 8 }); pen([m(-m.a, 43), m(-m.a / 2, 43), m(0, 43), m(m.a / 2, 43), m(m.a, 43)], GOLD, 1.7); }); cloth(Q, Q.at('L') * 0.7, 34, 6, 15, team, dark, true); ball(cone(x, E + 0.12, 0.235, 45, 21, SLATE, { rim: GOLD, size: 5, row: 4 }), 1.7); }
  spire(E, E, 0.36, 48, 30, S, o);
  if (near) for (const [x, y] of [[-1.0, 1.84], [-0.9, 1.88], [1.86, 0.4], [1.88, 0.52], [1.84, -0.7]]) { const p = P(x, y); oval(p[0], p[1], 3, 1.6, '#5d9a48', 0.9); oval(p[0] + 0.8, p[1] - 0.8, 1, 0.8, '#f4c9d6'); }
}
function royalCrown([x, y]) {
  shape([[x - 8, y + 2], [x - 9.5, y - 8], [x - 4.8, y - 3.6], [x, y - 11], [x + 4.8, y - 3.6], [x + 9.5, y - 8], [x + 8, y + 2], [x, y + 4]], '#f3c838', () => { pen([[x + 5, y + 4], [x + 7, y - 6]], '#b8811c', 4); pen([[x - 8, y + 0.4], [x, y + 2.2], [x + 8, y + 0.4]], '#fff0b0', 1.2); }, 2);
  for (const [a, b] of [[-9.5, -8.6], [0, -11.6], [9.5, -8.6]]) oval(x + a, y + b, 1.6, 1.6, '#fff0b0', 1.1);
  oval(x, y - 2, 1.5, 1.7, '#d8323a', 0.9);
}
