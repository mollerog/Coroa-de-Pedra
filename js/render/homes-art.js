// =====================================================================
// CASA, DEPÓSITO E FAZENDA nas 5 eras, com as peças em curva de build-kit.js
//   Casa: oitão com a porta virado para a frente (cabana redonda na Era I)
//   Depósito: galpão deitado, portão largo no meio e a carga do lado de fora
//   Fazenda: roça com a bandeirinha do time na entrada; a cerca diz a era
// Lote 2x2: casas de -1 a 1 a partir do centro.
// =====================================================================
import { TEAM_COLORS, TEAM_COLORS_DARK } from '../config.js';
import { G, cam } from '../state.js';
import { track, ctx, animated } from './draw.js';
import { roofTeam, BEAM, GOLD, GRAY, HONEY, LOGS, PLASTER, SLATE, THATCH, TILE, WARM, EDGE_PX, OUT, P, R, arch, ball, barrel, beam, bush, cloth, cone, corbels, face, gableRoof, gateAt, ivy, lathe, lerp, lid, lit, log, near, oval, pad, pen, pennant, rock, sack, scales, scene, shape, soil, stake, standard, stones, toScreen, tone, trace, under, wallFace, windowAt } from './build-kit.js';

export const PLANK = '#a5774a', BOARD = '#7d4f2c', SHINGLE = '#8a6038';
// Parede da frente para as rachaduras do dano (casas a partir do centro)
export const front = (b, x0, y0, x1, y1, h) => { if (track.boxes) track.boxes.push([b.x + 1 + x0, b.y + 1 + y0, x1 - x0, y1 - y0, h, 0]); };
export const kit = b => ({ b, team: TEAM_COLORS[b.team], dark: TEAM_COLORS_DARK[b.team], clock: (b.id || 0) * 1.7 });
// Casa: três modelos da mesma família (`b.model`): 0 = oitão na frente, 1 = com puxado do lado, 2 = deitada, com a entrada saliente
export const drawHouseArt = (b, era) => scene(b, () => b.model === 1 ? (era === 1 ? (b.look === 'gemeas' ? twinHut : strawHouse) : annexHouse)(kit(b), era) : b.model === 2 ? (era === 1 ? longHut : longHouse)(kit(b), era) : [hut, cottage, timbered, townhouse, manor][era - 1](kit(b)));
export const drawStoreArt = (b, era) => scene(b, () => b.model ? (era === 1 ? tent : sideStore)(kit(b), era) : [shed, barn, storehouse, stoneStore, warehouse][era - 1](kit(b)));

// ---------- peças comuns ----------
// Tábuas deitadas (parede de madeira)
export const planks = (M, h0, h1, step = 4) => { for (let y = h0 + step; y < h1; y += step) { pen([M(0, y), M(M.len, y)], 'rgba(44,22,12,.5)', 0.8); pen([M(0, y - 1), M(M.len, y - 1)], 'rgba(255,232,190,.22)', 0.7); if (near) for (let i = 0; i < 2; i++) { const s = R() * M.len; pen([M(s, y), M(s, y - step)], 'rgba(44,22,12,.45)', 0.7); } } };
// Enxaimel: esteios, travessas e mãos-francesas em curva nos vãos das pontas
export function timber(M, h0, h1, bays, c = tone(BEAM, M.side === 'L' ? 1.12 : 0.92)) {
  const w = M.len / bays;
  for (const [i, k] of [[0, 1], [bays - 1, -1]]) { const s = k > 0 ? 0 : M.len, a = M(s + k, h0 + 1), q = M(s + k * w * 0.25, h1 - 7), e = M(s + k * w * 0.62, h1 - 1); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(q[0], q[1], e[0], e[1]); ctx.strokeStyle = c; ctx.lineWidth = 1.7; ctx.stroke(); }
  for (let i = 0; i <= bays; i++) beam([M(i * w, h0), M(i * w, h1)], 1.9, c);
  beam([M(0, h0 + 1), M(M.len, h0 + 1)], 2.3, c); beam([M(0, h1 - 1), M(M.len, h1 - 1)], 2.1, c);
}
// Corpo de duas faces: a do lado (R) e a da frente (L)
export function body(x0, x1, y0, y1, h0, h1, c, paint, shade = 4) {
  const FL = face('L', x0, x1, y1), FR = face('R', y0, y1, x1);
  for (const M of [FR, FL]) wallFace(M, h0, h1, c, () => { paint(M); under(M, 0, M.len, h1, shade, 0.3); });
  return [FL, FR];
}
// Pedras de alicerce, por fora da parede; `gap` = vão da porta (em px a partir do meio)
export function footing(x0, x1, y0, y1, gap) {
  const SR = face('R', y0, y1, x1 + 0.05), SL = face('L', x0, x1, y1 + 0.05), m = SL.len / 2;
  const put = p => rock(p[0], p[1] + 0.6, 2.9 + R() * 0.8, R() < 0.5 ? '#a09a90' : '#85807a');
  for (let s = SR.len; s >= 0; s -= 5.4) put(SR(s, 0));
  for (let d = gap; d <= m + 1; d += 5.4) { put(SL(m - d, 0)); put(SL(m + d, 0)); }
}
function chimney(x, y, h0, h, c = '#a9604a') {
  lathe(x, y, [[h0, 0.1], [h - 3, 0.09], [h - 2, 0.13], [h, 0.12]], c, K => stones(K, -K.a, K.a, h0, h, { row: 3.4, block: 5 }), 1.7); lid(x, y, 0.075, h, '#2a1a1c', 0.9);
}
// Porta de tábuas com moldura; `trim` = cor do time em volta
export function door(M, s, w, h, { frame = BEAM, wood = '#8a5830', trim } = {}) {
  shape(arch(M, s, w + 4, 0, h + 2.4), frame, null, 1.5);
  if (trim) shape(arch(M, s, w + 1.6, 0, h + 0.9), trim, null, 0.8);
  shape(arch(M, s, w, 0, h), wood, () => { for (const d of [-0.28, 0, 0.28]) pen([M(s + d * w, 0), M(s + d * w, h)], 'rgba(36,18,10,.6)', 0.7); for (const q of [0.3, 0.68]) pen([M(s - w / 2, h * q), M(s + w / 2, h * q)], '#3c3a42', 1.1); const k = M(s + w * 0.26, h * 0.46); oval(k[0], k[1], 0.9, 0.9, GOLD, 0.7); }, 1.2);
}
// Portão largo de duas folhas com travessas em X (galpão)
export function barnDoor(M, s, w, h, { frame = BEAM, wood = '#8a5830', team } = {}) {
  const Q = (a, y) => M(s + a, y), k = w / 2;
  shape([Q(-k - 2.2, 0), Q(-k - 2.2, h + 2.4), Q(k + 2.2, h + 2.4), Q(k + 2.2, 0)], frame, null, 1.5);
  if (team) shape([Q(-k - 0.8, 0), Q(-k - 0.8, h + 1.1), Q(k + 0.8, h + 1.1), Q(k + 0.8, 0)], team, null, 0.7);
  shape([Q(-k, 0), Q(-k, h), Q(k, h), Q(k, 0)], wood, () => { for (let i = -4; i <= 4; i++) pen([Q(i * k / 4.5, 0), Q(i * k / 4.5, h)], 'rgba(36,18,10,.45)', 0.6); }, 1.1);
  for (const d of [-1, 1]) {
    const a = d * 0.8, b = d * (k - 0.8), c = tone(wood, 1.28);
    pen([Q(a, 1), Q(b, 1), Q(b, h - 1), Q(a, h - 1), Q(a, 1)], c, 1.3); pen([Q(a, 1), Q(b, h - 1)], c, 1.1); pen([Q(a, h - 1), Q(b, 1)], c, 1.1);
  }
  pen([Q(0, 0), Q(0, h)], '#24140c', 1.2);
}
export function crate(x, y, w = 0.24, h = 8, base = 0, c = '#b98a55') {
  for (const M of [face('R', y, y + w, x + w), face('L', x, x + w, y + w)]) wallFace(M, base, base + h, c, () => { pen([M(0, base + h / 2), M(M.len, base + h / 2)], 'rgba(60,32,16,.5)', 0.7); pen([M(1, base + 1), M(M.len - 1, base + h - 1)], tone(c, 1.25), 1.2); }, 1.6);
  shape([P(x, y, base + h), P(x + w, y, base + h), P(x + w, y + w, base + h), P(x, y + w, base + h)], tone(c, 1.2), () => pen([P(x + w / 2, y, base + h), P(x + w / 2, y + w, base + h)], 'rgba(60,32,16,.45)', 0.7), 1.5);
}
export const sackAt = (x, y, k = 0.8) => { const [a, c] = P(x, y); sack(a, c, k); };
// Cumeeira: faixa grossa com contorno (time na Era II, telha depois)
export const ridge = (rf, c, w = 3) => { pen(rf.ridge, OUT, w + 1.7); pen(rf.ridge, c, w); pen(rf.ridge.map(p => [p[0], p[1] - w * 0.3]), tone(c, 1.25), w * 0.3); };
export const lash = rf => { for (let i = 1; i < 12; i += 2) { const p = rf.ridge[i]; beam([[p[0] - 1.8, p[1] + 3], [p[0] + 1.4, p[1] - 2.8]], 1, '#a97c4c'); } };
const flowers = (M, s, h) => { beam([M(s - 4.2, h), M(s + 4.2, h)], 1.8, BOARD); if (near) for (let i = -3; i <= 3; i += 2) { const p = M(s + i, h + 2); oval(p[0], p[1], 1.4, 1.2, Math.abs(i) === 1 ? '#e2574c' : '#5d9040'); } };

// ================================================================ CASA
// Era I: cabana redonda de troncos em pé com chapéu de palha
function hut({ b, team, dark, clock }) {
  soil(1.02);
  const r = 0.58, h = 23, H = 27, y = -0.06; front(b, -0.4, -0.46, 0.4, 0.36, h);
  for (const [d, k] of [[0, 2], [0.13, 2], [0.065, 5]]) log(P(0.62, -0.62 + d, k), P(0.92, -0.62 + d, k), 1.9);
  const M = lathe(0, y, [[0, r], [h * 0.6, r * 0.97], [h, r * 0.96]], LOGS, m => {
    for (let s = -m.a; s <= m.a; s += 4.4) { pen([m(s, 0), m(s, h)], 'rgba(40,20,12,.6)', 0.9); pen([m(s + 1.5, 0), m(s + 1.5, h)], 'rgba(255,226,180,.2)', 1); }
    for (const q of [5, 14]) pen(Array.from({ length: 15 }, (_, i) => m(lerp(-m.a, m.a, i / 14), q)), '#dcc590', 1.1);
    under(m, -m.a, m.a, h, 7, 0.38);
  });
  const s = M.at('L');
  shape(arch(M, s, 13, 0, 14.6), tone(BEAM, 1.1), null, 1.5); shape(arch(M, s, 9.6, 0, 12.6), '#2b1a16', () => { const p = M(s, 1); oval(p[0], p[1], 6, 5, 'rgba(255,160,70,.35)'); }, 1);
  shape([M(s - 4.6, 11), M(s - 4.6, 1), M(s - 1.6, 1.4), M(s - 0.4, 7), M(s + 1.4, 12.2), M(s - 2, 12.8)], team, () => pen([M(s - 2.6, 1), M(s - 1.6, 12)], dark, 1.1), 1.1);
  const w = M.at('R'); shape(arch(M, w, 7, 6, 13), BEAM, null, 1.2); shape(arch(M, w, 4.4, 7, 12), '#2b1a16', null, 0.6);
  const top = cone(0, y, r, h, H, THATCH, { straw: true, size: 4.4, row: 5, ink: 0.34, prof: [[h - 3, r * 1.3], [h + H * 0.25, r * 0.86], [h + H * 0.62, r * 0.38], [h + H, 0.05]] });
  lathe(0, y, [[h + H - 5, 0.13], [h + H - 1, 0.07], [h + H + 2, 0.09]], '#8a5f3a', null, 1.5);
  pennant([top[0], top[1] - 1], 12, 15, team, dark, false, clock);
  sackAt(0.5, 0.78); sackAt(-0.78, 0.55, 0.7);
}
// Era II: chalé de tábuas sobre pedras, telhado de palha com a cumeeira do time
function cottage({ b, team, dark, clock }) {
  soil(1.02);
  const x0 = -0.56, x1 = 0.56, y0 = -0.74, y1 = 0.56, h = 18; front(b, x0, y0, x1, y1, h);
  const [FL, FR] = body(x0, x1, y0, y1, 0, h, PLANK, M => planks(M, 2, h, 3.6)), m = FL.len / 2;
  for (const [x, y] of [[x1, y0], [x0, y1], [x1, y1]]) beam([P(x, y, 1), P(x, y, h)], 2.2, BOARD);
  footing(x0, x1, y0, y1, 11.5);
  for (const q of [0.3, 0.7]) windowAt(FR, FR.len * q, 5, 7, 13.4, { frame: BEAM, tip: 0.5 });
  door(FL, m, 9.4, 13);
  for (const d of [-13.6, 13.6]) windowAt(FL, m + d, 4, 7, 12, { frame: BEAM, tip: 0.5, cross: false });
  const rf = gableRoof({ axis: 'y', a0: y0, a1: y1, b0: x0, b1: x1, h, H: 24, over: 0.13, sag: 2.4, up: 4, c: THATCH, thick: 3, board: BOARD, kind: { straw: true, size: 4.4, row: 5, ink: 0.34 },
    gable: { c: PLANK, paint: G => { for (let s = -24; s <= 24; s += 4) pen([G(s, h - 2), G(s, h + 24)], 'rgba(44,22,12,.5)', 0.8); beam([G(-24, h), G(24, h)], 2, BEAM); const p = G(0, h + 8.5); oval(p[0], p[1], 3, 3.8, BEAM, 1.2); oval(p[0], p[1], 1.9, 2.7, '#25161a'); } } });
  ridge(rf, roofTeam(team), 3.4); lash(rf);
  pennant([rf.ridge[5][0], rf.ridge[5][1]], 13, 15, team, dark, false, clock);
  barrel(0.88, -0.42, 0.72); sackAt(-0.74, 0.8, 0.7);
}
// Era III: enxaimel sobre pedra, telha, chaminé e floreira
function timbered({ b, team, dark, clock }) {
  soil(1.02, { c: '#8a7a58' });
  const x0 = -0.58, x1 = 0.58, y0 = -0.74, y1 = 0.56, k = 5, h = 26, H = 23; front(b, x0, y0, x1, y1, h);
  const FLs = body(x0 - 0.03, x1 + 0.03, y0, y1 + 0.03, 0, k, WARM, M => stones(M, 0, M.len, 0, k, { row: 5, block: 8 }), 0);
  const [FL, FR] = body(x0, x1, y0, y1, k, h, PLASTER, M => timber(M, k, h, M.side === 'L' ? 4 : 4)), m = FL.len / 2;
  const w = FR.len / 4; for (const i of [1, 2]) windowAt(FR, w * (i + 0.5), 6, k + 3.4, h - 9.6, { frame: BEAM, glass: '#d9a44c', tip: 0.6 });
  const S = (s, y) => FLs[0](s + 1, y); door(S, m, 9.6, 14.6, { frame: tone(BEAM, 1.1), trim: team });
  for (const d of [-14.4, 14.4]) windowAt(FL, m + d, 4.6, k + 4.4, h - 7, { frame: tone(BEAM, 1.1), glass: '#f2c766', tip: 0.6, cross: false });
  for (const d of [-14.4, 14.4]) flowers(FL, m + d, k + 2);
  const rf = gableRoof({ axis: 'y', a0: y0, a1: y1, b0: x0, b1: x1, h, H, over: 0.13, sag: 1.6, up: 2, c: TILE, thick: 2.6, board: BEAM, kind: { size: 5.4, row: 4.4 },
    gable: { c: PLASTER, paint: G => { beam([G(-24, h), G(24, h)], 2.2, BEAM); beam([G(-13, h), G(0, h + 20)], 1.7, BEAM); beam([G(13, h), G(0, h + 20)], 1.7, BEAM); beam([G(0, h + 13), G(0, h + H)], 1.8, BEAM); windowAt(G, -0.6, 4.8, h + 2.6, h + 9.6, { frame: BEAM, glass: '#f2c766', tip: 0.7 }); } } });
  ridge(rf, tone(TILE, 1.14), 2.4); ball([rf.tip[0], rf.tip[1] - 1.6], 1.6);
  chimney(0.3, -0.44, h + 8, h + 31);
  if (b.icon) pennant([rf.ridge[9][0], rf.ridge[9][1]], 13, 15, team, dark, false, clock);
  bush(...P(0.84, -0.2), 4); bush(...P(0.86, 0.12), 3.4, '#5d8a3c');
  if (!b.icon) standard(-0.8, 0.8, 38, { team, dark }, false, 8, 16);
}
// Era IV: térreo de pedra, andar de enxaimel avançado, ardósia e estandarte
function townhouse({ b, team, dark }) {
  pad(0.95, '#a39a86', 0.36, 1.2);
  const x0 = -0.58, x1 = 0.58, y0 = -0.74, y1 = 0.54, h1 = 23, h2 = 46, ov = 0.07, H = 22; front(b, x0, y0, x1, y1, h1);
  const [FL, FR] = body(x0, x1, y0, y1, 0, h1, GRAY, M => stones(M, 0, M.len, 0, h1), 5), m = FL.len / 2;
  for (const q of [0.28, 0.72]) windowAt(FR, FR.len * q, 5, 7, 15, { frame: tone(GRAY, 0.95), glass: '#2f3c5c' });
  gateAt(FL, m, 9, 12.4, { stone: GRAY, wood: '#7d4a2a' });
  for (const d of [-14.6, 14.6]) windowAt(FL, m + d, 4, 6, 14.4, { frame: tone(GRAY, 1.14), glass: '#3b4a6e', cross: false });
  const [UL, UR] = body(x0 - ov, x1 + ov, y0 - ov, y1 + ov, h1, h2, PLASTER, M => timber(M, h1, h2, M.side === 'L' ? 3 : 4)), u = UL.len / 2;
  for (const [M, n] of [[UL, 4], [UR, 4]]) for (let i = 0; i < n; i++) { const p = M(lerp(4, M.len - 4, i / (n - 1)), h1); beam([p, [p[0], p[1] + 1.6]], 2, BEAM); }
  const w = UR.len / 4; for (const i of [1, 2]) windowAt(UR, w * (i + 0.5), 6, h1 + 3.4, h2 - 9.6, { frame: BEAM, glass: '#d9a44c', tip: 0.6 });
  windowAt(UL, u, 7, h1 + 4.6, h2 - 6, { frame: tone(BEAM, 1.1), glass: '#f2c766', tip: 0.6 });
  const c = UL.len / 6; for (const s of [c, UL.len - c]) cloth(UL, s, h2 - 2.6, 7, 13, team, dark);
  const rf = gableRoof({ axis: 'y', a0: y0 - ov, a1: y1 + ov, b0: x0 - ov, b1: x1 + ov, h: h2, H, over: 0.12, sag: 1.4, up: 2, c: SLATE, thick: 2.6, board: BEAM, kind: { size: 5.4, row: 4.4 },
    gable: { c: PLASTER, paint: G => { beam([G(-26, h2), G(26, h2)], 2.2, BEAM); beam([G(-13, h2), G(0, h2 + 19)], 1.7, BEAM); beam([G(13, h2), G(0, h2 + 19)], 1.7, BEAM); beam([G(0, h2), G(0, h2 + H)], 1.8, BEAM); } } });
  ridge(rf, tone(SLATE, 1.2), 2.4); ball([rf.tip[0], rf.tip[1] - 1.6], 1.7, '#c6ccd3');
  chimney(0.32, -0.46, h2 + 8, h2 + 30, GRAY);
  bush(...P(0.84, -0.1), 3.8); bush(...P(0.85, 0.16), 3.1, '#5d8a3c'); barrel(-0.7, 0.8, 0.68);
}
// Torre redonda embutida na casa: só aparece o que fica para fora da parede do lado (x1) e
// acima do telhado (`at` = onde ele passa em cada altura), com sombra de contato no encontro.
function embed(X, Y, r, { x1, over, h, at }, draw) {
  const y = d => Y + Math.sqrt(Math.max(0, r * r - (d - X) ** 2)), a = P(x1, y(x1)), xe = Math.min(x1 + over, X + r * 0.98), e = P(xe, y(xe), h - 3), line = [];
  for (let i = 0; i <= 12; i++) {   // curva do telhado: da ponta do beiral até a lateral da torre
    const x = lerp(xe, X - r * Math.SQRT1_2, i / 12); let lo = h - 3, hi = h + 40; for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; at(m) > x ? lo = m : hi = m; } line.push(P(x, y(x), lo));
  }
  const f = Math.sign(P(1, 0)[0]), side = Math.abs(e[0] - a[0]), seam = [[a[0], a[1] + 0.6], [a[0], e[1] + 3 + side / 2], [e[0], e[1] + 3], e, ...line], end = seam[seam.length - 1];
  ctx.save(); const shade = [[a[0], a[1] - 5], ...seam.slice(1)]; pen(shade, 'rgba(40,24,20,.18)', 8); pen(shade, 'rgba(40,24,20,.22)', 4.4);
  trace([...seam, [end[0] - 9 * f, end[1]], [end[0] - 9 * f, end[1] - 90], [a[0] + 90 * f, end[1] - 90], [a[0] + 90 * f, a[1] + 40], [a[0], a[1] + 40]]); ctx.clip();
  draw(); ctx.restore(); pen(seam, OUT, 1.5);
}
// Era V: sobrado de pedra clara com torreão redondo embutido na quina de trás
function manor({ b, team, dark }) {
  pad(0.95, '#a3997c', 0.36, 1.2); pad(0.89, '#c9bd9c', 0.33);
  const x0 = -0.62, x1 = 0.5, y0 = -0.66, y1 = 0.54, h1 = 19, h2 = 43, H = 23; front(b, x0, y0, x1, y1, h2);
  const [FL, FR] = body(x0, x1, y0, y1, 0, h2, HONEY, M => { stones(M, 0, M.len, 0, h2); pen([M(0, h1), M(M.len, h1)], tone(HONEY, 1.2), 2.2); pen([M(0, h1 - 1.7), M(M.len, h1 - 1.7)], 'rgba(60,40,30,.4)', 0.9); pen([M(0, h2 - 3), M(M.len, h2 - 3)], GOLD, 1.6); }, 3), m = FL.len / 2;
  for (const q of [0.2, 0.52]) { windowAt(FR, FR.len * q, 5, 5, 12.6, { frame: tone(HONEY, 0.98), glass: '#3a5fa6' }); windowAt(FR, FR.len * q, 5.4, h1 + 3.4, h2 - 10.4, { frame: tone(HONEY, 0.98), glass: '#3a5fa6' }); }
  gateAt(FL, m, 9.4, 13, { stone: HONEY, wood: '#7d4a2a', trim: GOLD });
  for (const d of [-14, 14]) windowAt(FL, m + d, 4, 5, 12.6, { frame: tone(HONEY, 1.16), glass: '#3a5fa6', cross: false });
  windowAt(FL, m, 6.4, h1 + 3.6, h2 - 5, { frame: tone(HONEY, 1.16), glass: '#3a5fa6' });
  for (const d of [-12.4, 12.4]) cloth(FL, m + d, h2 - 5, 7.4, 14, team, dark, true);
  const rf = gableRoof({ axis: 'y', a0: y0, a1: y1, b0: x0, b1: x1, h: h2, H, over: 0.11, sag: 1.2, up: 2, c: SLATE, thick: 2.6, board: '#8a6b3c', kind: { size: 5.4, row: 4.4 },
    gable: { c: HONEY, paint: G => { stones(G, -24, 24, h2, h2 + H); const p = G(-0.6, h2 + 7.4); oval(p[0], p[1], 3.4, 4.1, tone(HONEY, 1.2), 1.2); oval(p[0], p[1], 2.2, 2.8, '#3a5fa6', 0.8); pen([[p[0], p[1] - 3.2], [p[0], p[1] + 3.2]], tone(HONEY, 1.2), 0.8); pen([[p[0] - 2.4, p[1]], [p[0] + 2.4, p[1]]], tone(HONEY, 1.2), 0.8); } } });
  ridge(rf, tone(SLATE, 1.2), 2.4); ball([rf.tip[0], rf.tip[1] - 1.8], 1.8);
  // Torreão: a parede e o telhado entram nele. O eixo fica atrás da parede do lado, e as
  // faixas da casa (andar e dourado) dão a volta na torre na mesma altura.
  const q = 0.26, T = 61, X = 0.42, Y = -0.63;
  embed(X, Y, q, { x1, over: 0.11, h: h2, at: rf.at }, () => {
    const M = lathe(X, Y, [[0, q * 1.1], [5, q], [T - 6, q], [T - 3, q * 1.17], [T, q * 1.17]], HONEY, t => {
      const ring = (y, c, w) => pen([-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map(a => t(t.a * a, y)), c, w);
      stones(t, -t.a, t.a, 0, T - 6, { block: 8 }); ring(h1, tone(HONEY, 1.2), 2.2); ring(h1 - 1.7, 'rgba(60,40,30,.4)', 0.9); ring(h2 - 3, GOLD, 1.6); ring(T - 1.4, GOLD, 1.6); corbels(t, -t.a, t.a, T - 3, 4);
    });
    for (const [y0, y1] of [[5, 12.6], [h1 + 3.4, h2 - 8]]) windowAt(M, M.at('R') * 0.86, 4, y0, y1, { frame: tone(HONEY, 1.1), glass: '#3a5fa6', cross: false });
  });
  ball(cone(X, Y, q * 1.12, T, 21, roofTeam(team, SLATE), { rim: GOLD, size: 5, row: 4 }), 1.7);
  bush(...P(0.8, 0.16), 3.6); bush(...P(0.82, 0.44), 3.1, '#5d8a3c');
}

// ---------- modelos 1 e 2 da Casa ----------
const glassOf = era => era === 3 ? '#f2c766' : era === 4 ? '#3b4a6e' : '#3a5fa6';
const roofC = era => [0, 0, THATCH, TILE, SLATE, SLATE][era], boardC = era => era === 2 ? BOARD : era === 5 ? '#8a6b3c' : BEAM;
const scale = era => era === 2 ? { straw: true, size: 4.4, row: 5, ink: 0.34 } : { size: 5.4, row: 4.4 };
// Janela da era, em qualquer parede
const pane = (M, s, w, h0, h1, era, cross = false) => windowAt(M, s, w, h0, h1, era <= 3 ? { frame: tone(BEAM, M.side === 'L' ? 1.1 : 1), tip: 0.5, cross, ...(era === 3 && { glass: M.side === 'L' ? '#f2c766' : '#d9a44c' }) } : { frame: tone(era === 4 ? GRAY : HONEY, M.side === 'L' ? 1.15 : 0.97), glass: glassOf(era), cross });
// Paredes do térreo no material da era, até a altura h
function walls(era, x0, x1, y0, y1, h, bays = 3, gap = 0) {
  if (era === 2) {
    const F = body(x0, x1, y0, y1, 0, h, PLANK, M => planks(M, 2, h, 3.6));
    for (const [x, y] of [[x1, y0], [x0, y1], [x1, y1]]) beam([P(x, y, 1), P(x, y, h)], 2.2, BOARD);
    footing(x0, x1, y0, y1, gap); return F;
  }
  if (era === 3) {
    body(x0 - 0.02, x1 + 0.03, y0, y1 + 0.03, 0, 5, WARM, M => stones(M, 0, M.len, 0, 5, { row: 5, block: 8 }), 0);
    return body(x0, x1, y0, y1, 5, h, PLASTER, M => timber(M, 5, h, M.side === 'L' ? bays : Math.max(2, Math.round(M.len / 12))));
  }
  return body(x0, x1, y0, y1, 0, h, era === 4 ? GRAY : HONEY, M => stones(M, 0, M.len, 0, h), 4);
}
const entry = (era, M, s, team) => era === 2 ? door(M, s, 9.4, 13) : era === 3 ? door(M, s, 9.6, 14.6, { frame: tone(BEAM, 1.1), trim: team }) : gateAt(M, s, 9, 12.6, { stone: era === 4 ? GRAY : HONEY, wood: '#7d4a2a', ...(era === 5 && { trim: GOLD }) });
const plot = era => era <= 3 ? soil(1.02, era === 3 ? { c: '#8a7a58' } : {}) : (pad(0.95, era === 4 ? '#a39a86' : '#a3997c', 0.36, 1.2), era === 5 && pad(0.89, '#c9bd9c', 0.33));
// Oitão: tábuas (II), enxaimel (III e IV) ou pedra com óculo (V)
export const gableWall = (era, h, H, eye = true) => ({ c: era === 2 ? PLANK : era === 5 ? HONEY : PLASTER, paint: G => {
  if (era === 2) { for (let s = -28; s <= 28; s += 4) pen([G(s, h - 2), G(s, h + H)], 'rgba(44,22,12,.5)', 0.8); beam([G(-28, h), G(28, h)], 2, BEAM); }
  else if (era === 5) stones(G, -28, 28, h, h + H);
  else { beam([G(-28, h), G(28, h)], 2.2, BEAM); beam([G(0, h), G(0, h + H)], 1.8, BEAM); const k = H * 0.62; beam([G(-k * 0.8, h), G(0, h + k)], 1.6, BEAM); beam([G(k * 0.8, h), G(0, h + k)], 1.6, BEAM); }
  if (eye && (era === 2 || era === 5)) { const p = G(-0.4, h + H * 0.34), c = era === 5 ? tone(HONEY, 1.2) : BEAM; oval(p[0], p[1], 3, 3.7, c, 1.2); oval(p[0], p[1], 1.9, 2.5, era === 5 ? '#3a5fa6' : '#25161a'); }
} });
const topping = (era, rf, team, w = 2.4) => { ridge(rf, era === 2 ? roofTeam(team) : tone(roofC(era), era === 3 ? 1.14 : 1.2), era === 2 ? w + 0.8 : w); if (era === 2) lash(rf); else ball([rf.tip[0], rf.tip[1] - 1.6], w * 0.68, era === 4 ? '#c6ccd3' : GOLD); };
// Telhado de uma água encostado na parede do lado: cai de (xa, h1) para (xb, h0)
function penthouse(era, xa, xb, y0, y1, h0, h1, c = roofC(era), kind = scale(era)) {
  const o = 0.08, S = (u, v) => P(lerp(xb + 0.1, xa, v), lerp(y1 + o, y0 - o, u), lerp(h0 - 2, h1, v * 0.8 + v * v * 0.2)), line = fn => Array.from({ length: 9 }, (_, i) => fn(i / 8));
  const eave = line(u => S(u, 0)); shape(eave.concat(eave.map(p => [p[0], p[1] + 2.4]).reverse()), tone(c, 0.5 * lit('R')), null, 1.8);
  shape(eave.concat(line(v => S(1, v)), line(u => S(1 - u, 1)), line(v => S(0, 1 - v))), tone(c, lit('R')), () => { scales(S, (y1 - y0) * EDGE_PX, Math.hypot((xb - xa) * 16, h1 - h0) * 1.1, kind); pen(line(u => S(u, 0.04)), 'rgba(255,240,210,.35)', 1.4); });
  beam(line(v => S(0, v)), 2.4, tone(boardC(era), 1.05));
}
// Modelo 1: casa estreita e um puxado baixo no lado direito
function annexHouse({ b, team, dark, clock }, era) {
  plot(era);
  const x0 = -0.74, x1 = 0.24, xw = 0.7, y0 = -0.72, y1 = 0.56, yw = 0.3, low = [0, 0, 22, 27, 23, 43][era], top = era === 4 ? 46 : low, H = 22, hw = era === 2 ? 12 : 14; front(b, x0, y0, x1, y1, low);
  let [FL, FR] = walls(era, x0, x1, y0, y1, low, 3, 10.5); const m = FL.len / 2;
  entry(era, era === 3 ? (s, y) => FL(s, y).map((v, i) => v + (i ? 0.5 : 0)) : FL, m, team);
  if (era === 5) { for (const M of [FR, FL]) { pen([M(0, 19), M(M.len, 19)], tone(HONEY, 1.2), 2.2); pen([M(0, 40), M(M.len, 40)], GOLD, 1.6); } pane(FL, m, 6, 23.6, 34, 5, true); }
  let ov = 0;
  if (era === 4) {   // andar de enxaimel avançado
    ov = 0.06; [FL, FR] = body(x0 - ov, x1 + ov, y0 - ov, y1 + ov, low, top, PLASTER, M => timber(M, low, top, M.side === 'L' ? 3 : 4));
    windowAt(FL, FL.len / 2, 6.4, low + 4.6, top - 6, { frame: tone(BEAM, 1.1), glass: '#f2c766', tip: 0.6 });
  }
  // puxado: fica por baixo do beiral (e do andar de cima)
  const hi = era >= 4 ? 21 : Math.min(low - 3, hw + 10), W = face('L', x1, xw, yw), S = face('R', y0 + 0.1, yw, xw), wc = [0, 0, PLANK, PLASTER, GRAY, HONEY][era];
  wallFace(S, 0, hw, wc, () => { era === 2 ? planks(S, 2, hw, 3.6) : era === 3 ? timber(S, 0, hw, 3) : stones(S, 0, S.len, 0, hw); under(S, 0, S.len, hw, 4, 0.3); });
  shape([W(0, 0), W(W.len, 0), W(W.len, hw), W(0, hi)], tone(wc, lit('L')), () => { era === 2 ? planks(W, 2, hi, 3.6) : era === 3 ? 0 : stones(W, 0, W.len, 0, hi); });
  if (era === 3) { beam([W(1, 0), W(1, hi)], 1.8, tone(BEAM, 1.1)); beam([W(W.len - 0.6, 0), W(W.len - 0.6, hw)], 1.8, tone(BEAM, 1.1)); beam([W(0, 1), W(W.len, 1)], 2.2, tone(BEAM, 1.1)); }
  pane(W, W.len * 0.44, 4.4, 4.6, 10.6, era);
  penthouse(era, x1, xw, y0 + 0.1, yw, hw, hi);
  // no alto, por cima do puxado
  if (era === 5) for (const q of [0.3, 0.7]) pane(FR, FR.len * q, 5, 24.6, 32.4, 5, true);
  if (era === 4) for (const q of [0.3, 0.7]) windowAt(FR, FR.len * q, 5.4, low + 4, top - 10.4, { frame: BEAM, glass: '#d9a44c', tip: 0.6 });
  if (era >= 4) for (const d of [-1, 1]) cloth(FL, FL.len / 2 + d * 11.6, top - (era === 5 ? 5.4 : 3), 6, 13, team, dark, era === 5);
  const rf = gableRoof({ axis: 'y', a0: y0 - ov, a1: y1 + ov, b0: x0 - ov, b1: x1 + ov, h: top, H, over: 0.12, sag: 1.6, up: era === 2 ? 3.4 : 2, c: roofC(era), thick: 2.7, board: boardC(era), kind: scale(era), gable: gableWall(era, top, H) });
  topping(era, rf, team);
  if (era >= 3) chimney(0, -0.4, top + 8, top + 28, era === 3 ? undefined : era === 4 ? GRAY : HONEY);
  if (era === 2 || (era === 3 && b.icon)) pennant([rf.ridge[era === 2 ? 5 : 9][0], rf.ridge[era === 2 ? 5 : 9][1]], 13, 15, team, dark, false, clock);
  if (era === 2) { for (const [d, k] of [[0, 2], [0.13, 2], [0.065, 5]]) log(P(0.84 + d, -0.1, k), P(0.84 + d, 0.2, k), 1.9); sackAt(-0.62, 0.8, 0.7); } else { bush(...P(0.86, -0.36), 3.6); bush(...P(0.86, -0.08), 3, '#5d8a3c'); if (era === 3) barrel(-0.72, 0.82, 0.66); }
  if (era === 3 && !b.icon) standard(-0.96, 0.98, 38, { team, dark }, false, 8, 16);
}
// Modelo 2: casa deitada, com a entrada num corpo saliente no meio
function longHouse({ b, team, dark, clock }, era) {
  plot(era);
  const x0 = -0.76, x1 = 0.7, y0 = -0.6, y1 = 0.36, py = 0.58, pw = 0.29, cx = (x0 + x1) / 2, low = [0, 0, 19, 27, 22, 43][era], top = era === 4 ? 45 : low, H = 21; front(b, x0, y0, x1, y1, low);
  let [FL, FR] = walls(era, x0, x1, y0, y1, low, 5, 12);
  const m = FL.len / 2, s = m + 18.6, era5 = era === 5;
  if (era5) for (const M of [FR, FL]) { pen([M(0, 19), M(M.len, 19)], tone(HONEY, 1.2), 2.2); pen([M(0, 40), M(M.len, 40)], GOLD, 1.6); }
  const y = era === 2 ? 3.4 : era === 3 ? 8.4 : 5;   // só do lado que se vê: o outro fica atrás da entrada
  pane(FL, s, 4.6, y, y + (era === 2 ? 5.6 : 7), era); if (era5) pane(FL, s, 4.8, 23, 31.6, 5, true);
  pane(FR, FR.len / 2, 5.4, era === 2 ? 6 : y, era === 2 ? 13.6 : y + 7.6, era); if (era5) pane(FR, FR.len / 2, 5.4, 23, 32, 5, true);
  let ov = 0;
  if (era === 4) {
    ov = 0.05; const [UL, UR] = body(x0 - ov, x1 + ov, y0 - ov, y1 + ov, low, top, PLASTER, M => timber(M, low, top, M.side === 'L' ? 6 : 3)), g = { frame: tone(BEAM, 1.1), glass: '#f2c766', tip: 0.6, cross: false };
    windowAt(UL, s + 1.6, 4.8, low + 3.8, top - 11, g); windowAt(UR, UR.len / 2, 5.6, low + 5, top - 7, { ...g, glass: '#d9a44c' });
  }
  const rf = gableRoof({ axis: 'x', a0: x0 - ov, a1: x1 + ov, b0: y0 - ov, b1: y1 + ov, h: top, H, over: 0.12, sag: 1.6, up: era === 2 ? 3.2 : 2, c: roofC(era), thick: 2.7, board: boardC(era), kind: scale(era), gable: gableWall(era, top, H, era !== 5) });
  topping(era, rf, team);
  if (era >= 3) chimney(0.42, -0.22, top + 9, top + 30, era === 3 ? undefined : era === 4 ? GRAY : HONEY);
  // corpo da entrada, com o telhadinho nascendo do telhado grande
  const eh = top + (era === 2 ? 1 : 2), eH = 14, wall = era === 4 ? GRAY : null;
  const [EL] = walls(era, cx - pw, cx + pw, y1, py, era === 4 ? low : eh, 2, 9), e = EL.len / 2;
  let U = EL; if (wall) [U] = body(cx - pw, cx + pw, y1, py, low, eh, PLASTER, M => timber(M, low, eh, M.side === 'L' ? 2 : 1));
  entry(era, EL, e, team);
  if (era5) { pen([EL(0, 19), EL(EL.len, 19)], tone(HONEY, 1.2), 2); }
  if (era >= 4) cloth(U, e, eh - 5.4, 7.4, era5 ? 15 : 13.4, team, dark, era5);
  const pr = gableRoof({ axis: 'y', a0: y1, a1: py, b0: cx - pw, b1: cx + pw, h: eh, H: eH, over: 0.08, sag: 0.4, up: 0.8, into: rf.at, both: true, c: roofC(era), thick: 2.3, board: boardC(era), kind: era === 2 ? scale(2) : { size: 5, row: 4.2 }, gable: gableWall(era, eh, eH, false) });
  ridge(pr, era === 2 ? roofTeam(team) : tone(roofC(era), era === 3 ? 1.14 : 1.2), 2.2); if (era > 2) ball([pr.tip[0], pr.tip[1] - 1.4], 1.5, era === 4 ? '#c6ccd3' : GOLD);
  if (era === 2 || (era === 3 && b.icon)) pennant([rf.ridge[2][0], rf.ridge[2][1]], 13, 15, team, dark, false, clock);
  if (era === 2) { barrel(0.88, -0.3, 0.72); sackAt(-0.66, 0.66, 0.7); } else { bush(...P(0.86, -0.3), 3.8); bush(...P(0.87, 0), 3.2, '#5d8a3c'); if (era === 3) sackAt(-0.66, 0.68, 0.66); else barrel(-0.66, 0.66, 0.66); }
  if (era === 3 && !b.icon) standard(-0.96, 0.98, 38, { team, dark }, false, 8, 16);
}
// Era I, modelo 1: casa de oitão de palha, com parede alta e o beiral por cima dela
function strawHouse({ b, team, dark, clock }) {
  soil(1.02);
  const x0 = -0.66, x1 = 0.54, y0 = -0.72, y1 = 0.48, h = 18, H = 30; front(b, x0, y0, x1, y1, h + 8);
  for (const [d, k] of [[0, 2], [0.12, 2], [0.06, 5]]) log(P(0.82 + d, -0.46, k), P(0.82 + d, -0.04, k), 1.9);   // pilha deitada ao longo da parede, fora do beiral
  const [FL] = body(x0, x1, y0, y1, 0, h, LOGS, M => { for (let s = 3; s < M.len; s += 4.4) pen([M(s, 0), M(s, h)], 'rgba(40,20,12,.6)', 0.9); }, 0);
  const rf = gableRoof({ axis: 'y', a0: y0, a1: y1, b0: x0, b1: x1, h, H, over: 0.09, sag: 2.2, up: 4, c: THATCH, thick: 3.2, board: '#8a5f3a', kind: { straw: true, size: 4.4, row: 5, ink: 0.34 },
    gable: { c: LOGS, paint: G => { for (let s = -26; s <= 26; s += 4.4) pen([G(s, h - 2), G(s, h + H)], 'rgba(40,20,12,.6)', 0.9); beam([G(-26, h + 9), G(26, h + 9)], 2, '#8a5f3a'); beam([G(-24, h), G(24, h)], 2.4, tone(BEAM, 1.1)); const p = G(0, h + 17); oval(p[0], p[1], 2.8, 3.4, BEAM, 1.2); oval(p[0], p[1], 1.8, 2.4, '#25161a'); } } });
  const s = FL.len / 2, M = (q, y) => FL(s + (q - s) * 1.12, y * 1.12);   // porta um pouco maior que a das cabanas
  shape(arch(M, s, 13, 0, 14.6), tone(BEAM, 1.1), null, 1.5); shape(arch(M, s, 9.6, 0, 12.6), '#2b1a16', () => { const p = M(s, 1); oval(p[0], p[1], 6, 5, 'rgba(255,160,70,.35)'); }, 1);
  shape([M(s - 4.6, 11), M(s - 4.6, 1), M(s - 1.6, 1.4), M(s - 0.4, 7), M(s + 1.4, 12), M(s - 2, 12.6)], team, () => pen([M(s - 2.6, 1), M(s - 1.6, 12)], dark, 1.1), 1.1);
  ridge(rf, tone(THATCH, 0.8), 3); lash(rf);
  for (const k of [-1, 1]) beam([P((x0 + x1) / 2, y1 + 0.05, h + H - 1), P((x0 + x1) / 2 + k * 0.13, y1 + 0.05, h + H + 9)], 2, '#8a5f3a');   // pontas cruzadas da cumeeira
  pennant([rf.ridge[5][0], rf.ridge[5][1]], 13, 15, team, dark, false, clock);
  sackAt(-0.78, 0.7); sackAt(0.66, 0.62, 0.7);
}
// Modelo 1 até a v0.136.0 (`look: 'gemeas'`, só na vitrine): duas cabanas redondas geminadas, a de trás menor
function twinHut({ b, team, dark, clock }) {
  soil(1.02);
  const round = (x, y, r, h, H) => {
    const M = lathe(x, y, [[0, r], [h * 0.6, r * 0.97], [h, r * 0.96]], LOGS, m => {
      for (let s = -m.a; s <= m.a; s += 4.4) { pen([m(s, 0), m(s, h)], 'rgba(40,20,12,.6)', 0.9); pen([m(s + 1.5, 0), m(s + 1.5, h)], 'rgba(255,226,180,.2)', 1); }
      for (const q of [5, h - 9]) pen(Array.from({ length: 15 }, (_, i) => m(lerp(-m.a, m.a, i / 14), q)), '#dcc590', 1.1);
      under(m, -m.a, m.a, h, 7, 0.38);
    });
    return [M, () => { const t = cone(x, y, r, h, H, THATCH, { straw: true, size: 4.4, row: 5, ink: 0.34, prof: [[h - 3, r * 1.3], [h + H * 0.25, r * 0.86], [h + H * 0.62, r * 0.38], [h + H, 0.05]] }); lathe(x, y, [[h + H - 5, 0.12], [h + H - 1, 0.065], [h + H + 2, 0.08]], '#8a5f3a', null, 1.4); return t; }];
  };
  const [N, roofN] = round(0.42, -0.42, 0.36, 15, 18), w = N.at('R'); shape(arch(N, w, 6.4, 4, 10), BEAM, null, 1.2); shape(arch(N, w, 4, 5, 9), '#2b1a16', null, 0.6); roofN();
  front(b, -0.52, -0.3, 0.2, 0.42, 21);
  const [M, roofM] = round(-0.18, 0.1, 0.52, 21, 25), s = M.at('L');
  shape(arch(M, s, 13, 0, 14.4), tone(BEAM, 1.1), null, 1.5); shape(arch(M, s, 9.6, 0, 12.4), '#2b1a16', () => { const p = M(s, 1); oval(p[0], p[1], 6, 5, 'rgba(255,160,70,.35)'); }, 1);
  shape([M(s - 4.6, 11), M(s - 4.6, 1), M(s - 1.6, 1.4), M(s - 0.4, 7), M(s + 1.4, 12), M(s - 2, 12.6)], team, () => pen([M(s - 2.6, 1), M(s - 1.6, 12)], dark, 1.1), 1.1);
  const t = roofM(); pennant([t[0], t[1] - 1], 12, 15, team, dark, false, clock);
  for (const [d, k] of [[0, 2], [0.13, 2], [0.065, 5]]) log(P(0.56, 0.3 + d, k), P(0.86, 0.3 + d, k), 1.9);
}
// Era I, modelo 2: cabana comprida de toras deitadas, com telhado de palha
function longHut({ b, team, dark, clock }) {
  soil(1.02);
  const x0 = -0.72, x1 = 0.68, y0 = -0.56, y1 = 0.46, h = 24, H = 22; front(b, x0, y0, x1, y1, h);
  const [FL, FR] = body(x0, x1, y0, y1, 0, h, LOGS, M => { for (let y = 0; y < h; y += 4.25) { pen([M(0, y), M(M.len, y)], 'rgba(40,20,12,.7)', 1); pen([M(0, y + 2.6), M(M.len, y + 2.6)], 'rgba(255,226,180,.24)', 1.2); } }, 6), m = FL.len / 2;
  for (let k = 2.1; k < h; k += 4.25) { const p = P(x1 + 0.03, y1 + 0.03, k), q = P(x0 - 0.02, y1 + 0.03, k); for (const e of [q, p, P(x1 + 0.03, y0 - 0.03, k)]) { oval(e[0], e[1], 2.1, 2.2, '#d9b27c', 1.3); if (near) oval(e[0], e[1], 1, 1.1, '#b98a55'); } }
  shape(arch(FL, m, 13, 0, 14.2), tone(BEAM, 1.1), null, 1.5); shape(arch(FL, m, 9.6, 0, 12.2), '#2b1a16', () => { const p = FL(m, 1); oval(p[0], p[1], 6, 5, 'rgba(255,160,70,.35)'); }, 1);
  shape([FL(m - 4.6, 11), FL(m - 4.6, 1), FL(m - 1.6, 1.4), FL(m - 0.4, 7), FL(m + 1.4, 11.8), FL(m - 2, 12.4)], team, () => pen([FL(m - 2.6, 1), FL(m - 1.6, 12)], dark, 1.1), 1.1);
  shape(arch(FR, FR.len / 2, 7, 5.4, 12), BEAM, null, 1.2); shape(arch(FR, FR.len / 2, 4.4, 6.4, 11), '#2b1a16', null, 0.6);
  const rf = gableRoof({ axis: 'x', a0: x0, a1: x1, b0: y0, b1: y1, h, H, over: 0.09, sag: 2.4, up: 3.4, c: THATCH, thick: 3.2, board: '#8a5f3a', kind: scale(2), gable: { c: tone(LOGS, 1.05), paint: G => { for (let s = -24; s <= 24; s += 4.4) pen([G(s, h - 2), G(s, h + H)], 'rgba(40,20,12,.6)', 0.9); beam([G(-24, h), G(24, h)], 2.2, '#8a5f3a'); } } });
  ridge(rf, tone(THATCH, 0.8), 3); lash(rf);
  pennant([rf.ridge[6][0], rf.ridge[6][1]], 12, 15, team, dark, false, clock);
  sackAt(-0.62, 0.72); sackAt(-0.44, 0.78, 0.7);
}

// ================================================================ DEPÓSITO
// Era I: alpendre aberto de palha com a carga à vista
function shed({ b, team, dark, clock }) {
  soil(1.02);
  const x0 = -0.8, x1 = 0.8, y0 = -0.62, y1 = 0.5, h = 25, post = (x, y) => beam([P(x, y), P(x, y, h + 1)], 3, LOGS);
  soil(0.82, { c: '#46301e', k: 0.5, bits: 0 });
  post(x0, y0); post(0, y0); post(x1, y0);
  for (const y of [5, 11]) beam([P(x0, y0, y), P(x1, y0, y)], 1.8, tone(LOGS, 0.8));
  for (const [d, k] of [[0, 2.4], [0.15, 2.4], [0.3, 2.4], [0.075, 6], [0.225, 6], [0.15, 9.4]]) log(P(-0.72, -0.46 + d, k), P(-0.12, -0.46 + d, k), 2.3);
  crate(0.06, -0.4, 0.26, 8); crate(0.4, -0.42, 0.26, 8); crate(0.22, -0.4, 0.24, 7, 8);
  barrel(0.52, 0.12, 0.85); sackAt(-0.48, 0.32); sackAt(-0.24, 0.36, 0.9); sackAt(0.1, 0.3, 0.85);
  for (const x of [x0, x1]) { post(x, y1); const p = P(x, y1, 10); pen([[p[0] - 2.2, p[1]], [p[0] + 2.2, p[1]]], team, 3); }
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H: 18, over: 0.13, sag: 2.4, up: 3.4, c: THATCH, thick: 3.2, board: BOARD, both: false, kind: { straw: true, size: 4.4, row: 5, ink: 0.34 },
    gable: { c: PLANK, paint: G => { for (let s = -24; s <= 24; s += 4) pen([G(s, h - 2), G(s, h + 20)], 'rgba(44,22,12,.5)', 0.8); beam([G(-24, h), G(24, h)], 2, BEAM); } } });
  ridge(rf, tone(THATCH, 0.8), 3); lash(rf);
  pennant([rf.ridge[6][0], rf.ridge[6][1]], 13, 16, team, dark, false, clock);
  sackAt(-0.62, 0.84); crate(0.5, 0.66, 0.24, 7);
}
// Galpões das Eras II e III: corpo deitado, portão no meio, oitão com janelinha
function barn({ b, team, dark, clock }) {
  soil(1.02);
  const x0 = -0.78, x1 = 0.74, y0 = -0.64, y1 = 0.5, h = 26; front(b, x0, y0, x1, y1, h);
  const [FL, FR] = body(x0, x1, y0, y1, 0, h, PLANK, M => planks(M, 2, h, 3.8), 6), m = FL.len / 2;
  for (const [x, y] of [[x1, y0], [x0, y1], [x1, y1]]) beam([P(x, y, 1), P(x, y, h)], 2.2, BOARD);
  footing(x0, x1, y0, y1, 14);
  windowAt(FR, FR.len / 2, 6, 7, 14, { frame: BEAM, tip: 0.5 });
  barnDoor(FL, m, 19, 13.4, {});
  for (const d of [-19.6, 19.6]) windowAt(FL, m + d, 4.6, 6.4, 12, { frame: BEAM, tip: 0.5, cross: false });
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H: 19, over: 0.13, sag: 2, up: 2.6, c: SHINGLE, thick: 2.8, board: BOARD, kind: { size: 5, row: 4.6 },
    gable: { c: PLANK, paint: G => { for (let s = -24; s <= 24; s += 4) pen([G(s, h - 2), G(s, h + 22)], 'rgba(44,22,12,.5)', 0.8); beam([G(-24, h), G(24, h)], 2, BEAM); const p = G(0, h + 8); oval(p[0], p[1], 2.8, 3.6, BEAM, 1.2); oval(p[0], p[1], 1.8, 2.5, '#25161a'); } } });
  ridge(rf, roofTeam(team), 3.2); lash(rf);
  pennant([rf.ridge[6][0], rf.ridge[6][1]], 13, 16, team, dark, false, clock);
  cargo(0);
}
// Carga na frente, longe do portão, e no lado direito
function cargo(k) {
  crate(0.86 - 0.02, -0.5, 0.2, 7); if (k) barrel(0.92, -0.12, 0.74); else crate(0.84, -0.22, 0.2, 6);
  sackAt(-0.72, 0.8, 0.85); sackAt(-0.54, 0.86, 0.7); 
}
function storehouse({ b, team, dark, clock }) {
  soil(1.02, { c: '#8a7a58' });
  const x0 = -0.78, x1 = 0.72, y0 = -0.64, y1 = 0.5, k = 5, h = 29, H = 19; front(b, x0, y0, x1, y1, h);
  const FLs = body(x0, x1 + 0.03, y0, y1 + 0.03, 0, k, WARM, M => stones(M, 0, M.len, 0, k, { row: 5, block: 8 }), 0);
  const [FL, FR] = body(x0, x1, y0, y1, k, h, PLASTER, M => timber(M, k, h, M.side === 'L' ? 5 : 3), 5), m = FL.len / 2;
  windowAt(FR, FR.len / 2, 6.4, k + 6, h - 8, { frame: BEAM, glass: '#2b3350', tip: 0.6 });
  barnDoor((s, y) => FLs[0](s, y), m, 19, 14.4, { frame: tone(BEAM, 1.1), team });
  const w = FL.len / 5; for (const i of [0.5, 4.5]) windowAt(FL, w * i, 4.6, k + 4, k + 11, { frame: tone(BEAM, 1.1), tip: 0.6, cross: false });
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H, over: 0.13, sag: 1.6, up: 2, c: TILE, thick: 2.6, board: BEAM, kind: { size: 5.4, row: 4.4 },
    gable: { c: PLASTER, paint: G => { beam([G(-24, h), G(24, h)], 2.2, BEAM); beam([G(-12, h), G(0, h + 17)], 1.7, BEAM); beam([G(12, h), G(0, h + 17)], 1.7, BEAM); beam([G(0, h), G(0, h + H)], 1.7, BEAM); } } });
  ridge(rf, tone(TILE, 1.14), 2.4); for (const p of [rf.tip, rf.tail]) ball([p[0], p[1] - 1.6], 1.6);
  if (b.icon) pennant([rf.ridge[6][0], rf.ridge[6][1]], 13, 16, team, dark, false, clock);
  cargo(1);
  if (!b.icon) standard(-0.96, 0.98, 38, { team, dark }, false, 8, 16);
}
// Guincho do sótão no oitão: a porta e a viga saem da parede, por trás da tábua do telhado
function hoist(x, y, h, c) {
  const M = face('R', y - 0.3, y + 0.3, x), s = M.len / 2;
  shape([M(s - 3.6, h), M(s - 3.6, h + 8), M(s + 3.6, h + 8), M(s + 3.6, h)], c, null, 1.2); shape([M(s - 2.5, h), M(s - 2.5, h + 7), M(s + 2.5, h + 7), M(s + 2.5, h)], '#2a1a16', null, 0.7);
  beam([P(x, y, h + 12), P(x + 0.34, y, h + 12)], 2.2, BOARD);
}
// ponta da viga, corda e saco: já para fora do beiral, na frente de tudo
function hoistLoad(x, y, h, rope) {
  beam([P(x + 0.2, y, h + 12), P(x + 0.34, y, h + 12)], 2.2, BOARD); const e = P(x + 0.31, y, h + 12);
  oval(e[0], e[1] + 2, 1.5, 1.5, '#8d8f96', 0.9); pen([[e[0], e[1] + 3], [e[0], e[1] + 3 + rope]], '#dcc590', 1); sack(e[0], e[1] + 8.4 + rope, 0.64);
}
function stoneStore(o) { bigStore(o, GRAY, 30, false); }
function warehouse(o) { bigStore(o, HONEY, 39, true); }
function bigStore({ b, team, dark }, S, h, rich) {
  if (rich) { pad(0.96, '#a3997c', 0.34, 1.2); pad(0.9, '#c9bd9c', 0.32); } else pad(0.96, '#a39a86', 0.34, 1.2);
  const x0 = -0.8, x1 = 0.62, y0 = -0.66, y1 = 0.5, H = 19, L = { frame: tone(S, 1.15), glass: rich ? '#3a5fa6' : '#2b3350' }, D = { ...L, frame: tone(S, 0.97) }; front(b, x0, y0, x1, y1, h);
  const [FL, FR] = body(x0, x1, y0, y1, 0, h, S, M => {
    stones(M, 0, M.len, 0, h);
    if (rich) { pen([M(0, 18.4), M(M.len, 18.4)], tone(S, 1.2), 2.2); pen([M(0, 16.8), M(M.len, 16.8)], 'rgba(60,40,30,.4)', 0.9); pen([M(0, h - 3), M(M.len, h - 3)], GOLD, 1.6); }
  }, 5), m = FL.len / 2;
  // contrafortes nas quinas: pedra maior, alternada
  for (const [M, s, d] of [[FL, 0, 1], [FL, FL.len, -1], [FR, 0, 1], [FR, FR.len, -1]]) for (let i = 0; i < h / 5 - 1; i++) { const w = i % 2 ? 5 : 3.4, y = i * 5; shape([M(s, y), M(s + d * w, y), M(s + d * w, y + 4.6), M(s, y + 4.6)], tone(S, lit(M.side) * 1.14), null, 0.6); }
  for (const q of [0.3, 0.7]) windowAt(FR, FR.len * q, 5, 6, 13.4, D);
  if (rich) for (const q of [0.3, 0.7]) windowAt(FR, FR.len * q, 5, 20.6, 25.8, D);
  gateAt(FL, m, 17, rich ? 13.4 : 14.4, { stone: S, wood: '#7d4a2a', trim: rich ? GOLD : undefined });
  if (rich) { for (const d of [-7.6, 7.6]) windowAt(FL, m + d, 5, 20.6, 26.8, L); for (const d of [-19, 19]) { cloth(FL, m + d, h - 11, 7.4, 13, team, dark, true); windowAt(FL, m + d, 4.4, 5, 11, { ...L, cross: false }); } }
  else for (const d of [-18.6, 18.6]) cloth(FL, m + d, h - 11, 7.6, 13, team, dark);
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H, over: 0.12, sag: 1.4, up: 2, c: SLATE, thick: 2.6, board: rich ? '#8a6b3c' : BEAM, kind: { size: 5.4, row: 4.4 }, behind: () => hoist(x1, (y0 + y1) / 2, h + 1, tone(S, 0.97)),
    gable: { c: S, paint: G => stones(G, -24, 24, h, h + H) } });
  ridge(rf, tone(SLATE, 1.2), 2.4); for (const p of [rf.tip, rf.tail]) ball([p[0], p[1] - 1.6], 1.7, rich ? GOLD : '#c6ccd3');
  hoistLoad(x1, (y0 + y1) / 2, h + 1, rich ? 2 : 5);
  cargo2();
}
function cargo2() { sackAt(-0.74, 0.82, 0.85); sackAt(-0.56, 0.88, 0.7); crate(0.7, -0.66, 0.2, 7); barrel(0.84, -0.26, 0.74); }

// Modelo 1: oitão na frente com o portão, e a carga debaixo de um telheiro aberto do lado
function sideStore({ b, team, dark, clock }, era) {
  plot(era);
  const x0 = -0.78, x1 = 0.3, xw = 0.8, y0 = -0.76, y1 = 0.56, ys = 0.4, h = [0, 0, 27, 30, 30, 39][era], H = 21, hw = 18.4, hi = 24.6, tiles = era === 2 ? [SHINGLE, { size: 5, row: 4.6 }] : [roofC(era), scale(era)], S = era === 4 ? GRAY : HONEY, wood = era <= 3; front(b, x0, y0, x1, y1, h);
  const [FL, FR] = walls(era, x0, x1, y0, y1, h, 4, 14), m = FL.len / 2;
  if (wood) barnDoor(era === 3 ? (s, y) => FL(s, y).map((v, i) => v + (i ? 0.5 : 0)) : FL, m, 18, era === 2 ? 13.4 : 14.4, era === 3 ? { frame: tone(BEAM, 1.1), team } : {});
  else gateAt(FL, m, 16, 13.4, { stone: S, wood: '#7d4a2a', trim: era === 5 ? GOLD : undefined });
  if (era === 5) { for (const M of [FR, FL]) { pen([M(0, 22.4), M(M.len, 22.4)], tone(S, 1.2), 2.2); pen([M(0, h - 3), M(M.len, h - 3)], GOLD, 1.6); } pane(FL, m, 6, 25, 32.4, 5, true); }
  if (!wood) for (const d of [-1, 1]) cloth(FL, m + d * 13, h - (era === 5 ? 5 : 3), 6.4, 13, team, dark, era === 5);
  // telheiro: a carga fica entre a parede e os esteios
  crate(0.4, -0.64, 0.27, 8); crate(0.42, -0.3, 0.27, 8); barrel(0.62, 0.1, 0.9); sackAt(0.44, 0.34, 0.85);
  const c = wood ? tone(BEAM, 1.25) : BEAM;
  for (const y of [y0 + 0.08, (y0 + ys) / 2 + 0.04, ys]) { if (!wood) lathe(xw, y, [[0, 0.062], [4, 0.052]], S, null, 1.3); beam([P(xw, y, wood ? 0 : 3.6), P(xw, y, hw)], 2.4, c); }
  beam([P(xw, y0, hw - 0.6), P(xw, ys, hw - 0.6)], 2, c); beam([P(x1, ys, hi - 1.4), P(xw, ys, hw - 0.6)], 1.8, c);
  penthouse(era, x1, xw, y0 + 0.04, ys, hw, hi, ...tiles);
  const g = gableWall(era, h, H, false), rf = gableRoof({ axis: 'y', a0: y0, a1: y1, b0: x0, b1: x1, h, H, over: 0.12, sag: 1.8, up: era === 2 ? 3 : 2, c: tiles[0], thick: 2.7, board: boardC(era), kind: tiles[1], gable: { ...g, paint: G => { g.paint(G); loft(G, h, era); } } });
  topping(era, rf, team);
  if (era === 2 || (era === 3 && b.icon)) pennant([rf.ridge[6][0], rf.ridge[6][1]], 13, 16, team, dark, false, clock);
  sackAt(-0.76, 0.82, 0.8); sackAt(-0.6, 0.88, 0.66);
  if (era === 3 && !b.icon) standard(-0.96, 0.98, 38, { team, dark }, false, 8, 16);
}
// Portinhola do sótão no meio do oitão
function loft(G, h, era) {
  const c = era <= 3 ? tone(BEAM, 1.1) : era === 4 ? BEAM : tone(HONEY, 1.18), Q = (a, y) => G(a * 0.86 - 1, h + y * 0.8);
  shape([Q(-4.4, 1.6), Q(-4.4, 11), Q(4.4, 11), Q(4.4, 1.6)], c, null, 1.2); shape([Q(-3, 2.6), Q(-3, 9.8), Q(3, 9.8), Q(3, 2.6)], '#8a5830', () => { pen([Q(-3, 2.6), Q(3, 9.8)], '#b07c48', 1); pen([Q(-3, 9.8), Q(3, 2.6)], '#b07c48', 1); }, 0.8);
  pen([Q(0, 2.6), Q(0, 9.8)], '#24140c', 1);
}
// Modelo 1 na Era I: alpendre de palha virado de frente
function tent({ b, team, dark, clock }) {
  soil(1.02); soil(0.82, { c: '#46301e', k: 0.5, bits: 0 });
  const x0 = -0.58, x1 = 0.58, y0 = -0.78, y1 = 0.6, h = 23, post = (x, y) => beam([P(x, y), P(x, y, h + 1)], 3, LOGS);
  post(x0, y0); post(x1, y0); for (const y of [5, 11]) beam([P(x0, y0, y), P(x1, y0, y)], 1.8, tone(LOGS, 0.8));
  post(x0, (y0 + y1) / 2);
  for (const [d, k] of [[0, 2.4], [0.15, 2.4], [0.3, 2.4], [0.075, 6], [0.225, 6], [0.15, 9.4]]) log(P(-0.4 + d, -0.62, k), P(-0.4 + d, -0.06, k), 2.3);
  crate(0.18, -0.58, 0.28, 8); crate(0.18, -0.22, 0.28, 8); crate(0.2, -0.4, 0.24, 7, 8);
  barrel(0.3, 0.32, 0.85); sackAt(-0.34, 0.26); sackAt(-0.12, 0.34, 0.9);
  post(x1, (y0 + y1) / 2);
  for (const x of [x0, x1]) { post(x, y1); const p = P(x, y1, 10); pen([[p[0] - 2.2, p[1]], [p[0] + 2.2, p[1]]], team, 3); }
  const rf = gableRoof({ axis: 'y', a0: y0, a1: y1, b0: x0, b1: x1, h, H: 20, over: 0.13, sag: 2.4, up: 3.4, c: THATCH, thick: 3.2, board: BOARD, kind: { straw: true, size: 4.4, row: 5, ink: 0.34 },
    gable: { c: PLANK, paint: G => { for (let s = -24; s <= 24; s += 4) pen([G(s, h - 2), G(s, h + 20)], 'rgba(44,22,12,.5)', 0.8); beam([G(-24, h), G(24, h)], 2, BEAM); } } });
  ridge(rf, tone(THATCH, 0.8), 3); lash(rf);
  pennant([rf.ridge[6][0], rf.ridge[6][1]], 13, 16, team, dark, false, clock);
  sackAt(-0.8, 0.72); crate(0.76, 0.3, 0.2, 7);
}

// ================================================================ FAZENDA
// Fica em cache por degraus de crescimento (`grow` 0 a 6); só algumas espigas e a
// bandeirinha balançam, por cima. Muitas fazendas iguais dividem a mesma imagem.
export function drawFarmArt(b, era, { grow, plow, rot, near4, door }) {
  const team = TEAM_COLORS[b.team], dark = TEAM_COLORS_DARK[b.team], done = b.progress >= 1, sway = [], J = (i, j) => near4[(j + 1) * 4 + i + 1] === '1', joined = near4.includes('1'), lines = edges(J, era < 4 ? 0.93 : 0.92);
  scene(b, () => {
    if (era < 4) soil(1.04, { c: '#6f4e30', k: 0.95, sq: 0.2, wob: 0.012, bits: 0 }); else pad(0.95, plow ? '#6a4629' : '#7b5534', 0.12);
    if (joined) path(J);
    pad(0.9, plow ? '#7a5230' : '#8a623c', 0.1);
    fence(era, false, lines, joined, door);
    // portão dos fundos (B ou L): o mourão do time fica atrás da plantação, então entra antes dela
    const d0 = door[0], post = d0 && (DOOR[d0][0] === 'L' ? [-0.2, DOOR[d0][1] * 0.93] : [DOOR[d0][1] * 0.93, -0.2]);
    const behind = !!d0 && DOOR[d0][1] < 0 && era < 4, marker = () => {
      if (done && d0 && era === 3 && !b.icon) standard(...post, 34, { team, dark }, false, 8, 15);
      else if (done && d0) {   // time: bandeirinha no mourão da entrada (nada com forma de gente, que se confundiria com aldeão)
        if (era < 4) lathe(...post, [[0, 0.06], [11, 0.052]], LOGS, null, 1.5);
        const p = era < 4 ? P(...post, 10) : doorAt(d0, 0.92, -GAP, 11); pennant(p, 11, 12, team, dark, era === 5, 0);
      }
    };
    if (behind) marker();
    const N = 6, g = grow / 6;
    for (let r = 0; r < N; r++) {
      const y = -0.7 + r * 0.28, line = (d, h) => Array.from({ length: 9 }, (_, i) => { const x = lerp(-0.8, 0.8, i / 8); return P(x, y + d + Math.sin(i * 1.3 + r) * 0.008, h); });
      pen(line(0.07, 0), plow ? 'rgba(48,28,16,.75)' : 'rgba(60,36,20,.5)', plow ? 4.4 : 3); pen(line(0, 1.2), plow ? '#9a6c42' : '#9c7046', plow ? 4 : 3);   // sulco e leiva
      if (plow) pen(line(-0.03, 2.4), 'rgba(255,226,176,.35)', 1);
      if (!grow) continue;
      if (rot && r % 2) for (let i = 0; i < 7; i++) cabbage(...P(-0.72 + i * 0.24, y, 1), 1.9 + g * 2, b.model === 1);
      else if (b.model === 1) carrots(y, g); else if (b.model === 2) tomatoes(y, g, r); else wheat(y, g, r, sway);
    }
    fence(era, true, lines, joined, door);
    if (!behind) marker();
  });
  if (sway.length && near) animated(breeze, sway, (b.x + b.y) * 0.7);
}
// Rotação de culturas: repolho entre as fileiras (roxo na roça de cenoura, para não sumir no verde da rama)
function cabbage(x, y, r, red) {
  const [a, b, c, d] = red ? ['#6d3f78', '#9a62a4', '#b27fba', '#d9b3dc'] : ['#4c8038', '#7cb052', '#92c266', '#b4d88a'];
  oval(x, y - r * 0.4, r * 1.25, r, a, 1.1); oval(x - r * 0.45, y - r * 0.6, r * 0.6, r * 0.55, b); oval(x + r * 0.35, y - r * 0.75, r * 0.55, r * 0.45, c); oval(x, y - r * 0.5, r * 0.4, r * 0.34, d);
}
// Fileira de cenoura: rama que se abre em leque e o ombro laranja saindo da terra
function carrots(y, g) {
  const n = 7, h = 3 + g * 4, rama = new Path2D(), brilho = new Path2D(), pes = [];
  for (let i = 0; i < n; i++) {
    const [x, y0] = P(-0.72 + i * 0.24, y + (R() - 0.5) * 0.03, 1), root = g > 0.3 ? 1.3 + g * 1.9 : 0; pes.push([x, y0, root]);
    for (let k = -2; k <= 2; k++) {
      const s = 0.88 + R() * 0.24, tx = x + k * (0.9 + g * 1.1) * s, ty = y0 - root - h * s * (1 - Math.abs(k) * 0.17), q = k === -1 || k === 0 ? brilho : null;
      rama.moveTo(x, y0 - root); rama.quadraticCurveTo(x + k * 0.5, ty + 1, tx, ty);
      if (q) { q.moveTo(x + k * 0.3, y0 - root - h * 0.35); q.quadraticCurveTo(x + k * 0.5, ty + 1.4, tx, ty + 0.5); }
    }
  }
  ctx.lineCap = 'round'; ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke(rama); ctx.strokeStyle = '#4f8a35'; ctx.lineWidth = 1.8; ctx.stroke(rama); ctx.strokeStyle = '#93c956'; ctx.lineWidth = 0.9; ctx.stroke(brilho);
  for (const [x, y0, r] of pes) if (r) { oval(x, y0 - r * 0.45, r, r * 0.95, '#ee7f24', 1.2); oval(x - r * 0.35, y0 - r * 0.7, r * 0.35, r * 0.3, '#ffc07a'); }
}
// Fileira de tomate: moita redonda amarrada numa estaca, com os frutos à vista
function tomatoes(y, g, r) {
  const n = 6, h = 3 + g * 6;
  for (let i = 0; i < n; i++) {
    const [x, y0] = P(-0.72 + i * 0.288, y + (R() - 0.5) * 0.03, 0.8), w = 1.9 + g * 2.9;
    beam([[x, y0], [x + 0.4, y0 - 5 - h * 0.85]], 1.1, '#b98a55');
    oval(x, y0 - h * 0.45, w, h * 0.5, '#4f9038', 1.2); oval(x - w * 0.3, y0 - h * 0.62, w * 0.55, h * 0.28, '#74b64c'); if (near) oval(x + w * 0.35, y0 - h * 0.78, w * 0.3, h * 0.12, '#9ad267');
    if (g < 0.3) continue;
    const c = g < 0.5 ? '#c9a03a' : '#e03a24', q = 0.8 + g * 0.75;   // pouco crescida: ainda amarelando
    for (const [a, b] of (i + r) % 2 ? [[-0.5, 0.28], [0.45, 0.42], [-0.12, 0.72]] : [[0.48, 0.24], [-0.45, 0.5], [0.2, 0.72]]) { oval(x + a * w, y0 - h * b, q, q, c, 0.9); if (near) oval(x + a * w - q * 0.3, y0 - h * b - q * 0.35, q * 0.35, q * 0.3, '#ffb39a'); }
  }
}
// Fileira de trigo: touceiras de topo redondo, hastes que se abrem e espigas pendendo
function wheat(y, g, r, sway) {
  const h = 3.5 + g * 6.5, n = 8, c = g > 0.35 ? '#d9ae45' : '#b99a48', pts = [], w = 1.6 / n;
  for (let i = 0; i < n; i++) for (const [d, k] of [[0.04, 0.62], [0.25, 0.95], [0.5, 1.04], [0.75, 0.95], [0.96, 0.62]]) pts.push(P(-0.8 + (i + d) * w, y, h * k * (0.92 + R() * 0.16)));
  pts.push(P(0.8, y + 0.03, 0.4), P(-0.8, y + 0.03, 0.4));
  shape(pts, tone(c, 0.9), () => { const a = P(-0.8, y, 1), b = P(0.8, y, 1); pen([a, b], tone(c, 0.6), h * 0.55); }, 1.5);
  // tudo do mesmo tom num traçado só: a roça tem centenas de espigas
  const path = () => new Path2D(), light = path(), deep = path(), ears = path(), shine = path();
  for (let i = 0; i < n; i++) {
    const x = -0.8 + (i + 0.5) * w, b = P(x, y, 0.8);
    for (let k = -2; k <= 2; k++) {
      const t = P(x + k * 0.042, y, h * (1.02 - Math.abs(k) * 0.09 + R() * 0.1)), q = k % 2 ? light : deep; q.moveTo(b[0] + k * 0.7, b[1]); q.lineTo(t[0], t[1]);
      if (!near || k % 2) continue;
      if (k === 0 && (i + r) % 3 === 0) { sway.push([...toScreen(t), i + r]); continue; }   // esta balança
      ears.moveTo(t[0], t[1]); ears.ellipse(t[0], t[1], 1.15, 2.3, k * 0.22, 0, Math.PI * 2); shine.moveTo(t[0], t[1]); shine.ellipse(t[0] - 0.35, t[1] - 0.6, 0.4, 0.9, k * 0.22, 0, Math.PI * 2);
    }
  }
  ctx.lineWidth = 0.8; ctx.strokeStyle = tone(c, 0.72); ctx.stroke(deep); ctx.strokeStyle = tone(c, 1.2); ctx.stroke(light);
  ctx.strokeStyle = OUT; ctx.stroke(ears); ctx.fillStyle = tone(c, 1.34); ctx.fill(ears); ctx.fillStyle = '#fbe9a8'; ctx.fill(shine);
}
function breeze(pts, k) {
  const z = cam.zoom, t = (G ? G.time : 0) * 2 + k; ctx.beginPath();
  for (const [x, y, i] of pts) { const d = Math.sin(t + i) * 1.3 * z; ctx.moveTo(x, y + 1.2 * z); ctx.lineTo(x + d, y - 1.5 * z); }
  ctx.lineCap = 'round'; ctx.strokeStyle = OUT; ctx.lineWidth = 2.8 * z; ctx.stroke(); ctx.strokeStyle = '#ecd08a'; ctx.lineWidth = 1.8 * z; ctx.stroke();
}
// Fazendas do mesmo jogador encostadas formam uma roça só: cerca apenas por fora, trilha de terra entre elas e
// entrada só onde a frente está livre. J(i, j) = há fazenda nessa casa em volta (o lote é 0..1, em volta é -1 e 2).
// Devolve os lances de cerca [lado, linha, início, fim], já esticados até o encontro com os da vizinha
export function edges(J, C) {
  const out = [], d = 1 - C;
  for (const [side, o] of [['L', -1], ['R', -1], ['L', 2], ['R', 2]]) {
    const at = (k, q) => side === 'L' ? J(k, q) : J(q, k), row = o < 0 ? 0 : 1, line = o < 0 ? -C : C, end = k => !at(k, row) ? C : at(k, o) ? 1 + d : 1;   // quina, canto para dentro ou seguindo reto
    const f0 = !at(0, o), f1 = !at(1, o);
    if (f0 || f1) out.push([side, line, f0 ? -end(-1) : -d, f1 ? end(2) : d]);
  }
  return out;
}
// Portões (porta.js), um texto com os lados: F frente, B fundo, R e L os outros dois → [eixo do lance, sinal da linha]
const DOOR = { F: ['L', 1], B: ['L', -1], R: ['R', 1], L: ['R', -1] };
// Abre o vão dos portões nos lances daqueles lados, se o lance estiver inteiro livre
const onDoor = (l, k) => l[0] === DOOR[k][0] && l[1] > 0 === DOOR[k][1] > 0;
const split = (lines, gap, doors) => lines.flatMap(l => [...doors].some(k => onDoor(l, k)) && l[2] < -0.5 && l[3] > 0.5 ? [[l[0], l[1], l[2], -gap], [l[0], l[1], gap, l[3]]] : [l]);
// Ponto da porteira no lote
const doorAt = (door, d, a = 0, h = 0) => DOOR[door][0] === 'L' ? P(a, DOOR[door][1] * d, h) : P(DOOR[door][1] * d, a, h);
// Trilha de terra batida nas beiradas encostadas em outra fazenda
function path(J) {
  const c = '#a07a4e', q = (x0, y0, x1, y1) => { trace([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)]); ctx.fillStyle = c; ctx.fill(); }, e = 1.02;
  for (const k of [0, 1]) for (const [o, s] of [[-1, -1], [2, 1]]) {
    const a = k ? 0 : -0.93, b = k ? 0.93 : 0;
    if (J(k, o)) q(a, s * 0.85, b, s * e);
    if (J(o, k)) q(s * 0.85, a, s * e, b);
    const t = k ? 1 : -1; if (J(k, o) && J(k ? 2 : -1, k === (o > 0 ? 1 : 0) ? k : o > 0 ? 1 : 0)) q(t * 0.85, s * 0.85, t * e, s * e);
  }
}
const DOOR_GAP = 0.22;   // meio vão do portão de estacas
// Cerca: lados de trás antes da plantação, os da frente depois, com um vão de entrada
function fence(era, isFront, lines, joined, door) {
  if (era >= 4) { mureta(isFront, era === 5 ? HONEY : GRAY, era === 5, (joined || door !== 'F') && lines, door); return; }
  const sides = split(lines.filter(l => l[1] > 0 === isFront), DOOR_GAP, door);
  const at = (side, d, a, h) => side === 'L' ? P(a, d, h) : P(d, a, h);
  for (const [side, d, a0, a1] of sides) {
    const len = a1 - a0, n = Math.max(1, Math.round(len / (era === 3 ? 0.17 : 0.36))), Q = (t, h) => at(side, d, lerp(a0, a1, t), h);
    const put = i => side === 'L' ? stake(lerp(a0, a1, i / n), d, 7.5 + R(), 1.5) : stake(d, lerp(a0, a1, i / n), 7.5 + R(), 1.5);
    if (era === 1) {   // estacas e corda bamba
      for (let i = 0; i <= n; i++) put(i);
      for (let i = 0; i < n; i++) { const p = Q(i / n, 6), q = Q((i + 1) / n, 6), m = Q((i + 0.5) / n, 3.6); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(m[0], m[1], q[0], q[1]); ctx.strokeStyle = OUT; ctx.lineWidth = 1.7; ctx.stroke(); ctx.strokeStyle = '#dcc590'; ctx.lineWidth = 0.9; ctx.stroke(); }
    } else if (era === 2) {   // varas
      for (let i = 0; i <= n; i++) put(i);
      for (const h of [2.6, 5.6]) beam([Q(0, h), Q(1, h)], 1.3, '#a97c4c');
    } else {   // ripas de ponta redonda
      for (const h of [2.4, 5]) beam([Q(0, h), Q(1, h)], 1, '#8a5f3a');
      for (let i = 0; i <= n; i++) beam([Q(i / n, 0), Q(i / n, 7)], 1.8, tone('#c79a62', lit(side)));
    }
  }
  // mourões altos nos dois lados de cada portão, para o vão aparecer
  for (const k of door) if (DOOR[k][1] > 0 === isFront) for (const a of [-DOOR_GAP, DOOR_GAP]) lathe(...(DOOR[k][0] === 'L' ? [a, DOOR[k][1] * 0.93] : [DOOR[k][1] * 0.93, a]), [[0, 0.065], [13, 0.055]], LOGS, null, 1.5);
}
// Mureta de pedra (Eras IV e V): uma peça só que dá a volta na roça, com as quinas em curva.
// `rim` = beirada arredondada, em sentido horário na tela; ângulo = para onde a parede olha.
const GAP = 0.23;   // meio vão da entrada
const rim = (A, r, sx, sy, a0, a1) => Array.from({ length: 7 }, (_, i) => { const a = lerp(a0, a1, i / 6) * Math.PI / 180; return [sx * (A - r) + Math.cos(a) * r, sy * (A - r) + Math.sin(a) * r]; });
function mureta(isFront, c, rich, lines, door) {
  const h = 5.4, O = 0.985, I = 0.875, ro = 0.17, ri = 0.06, G = GAP;
  // parede em pé ao longo de um caminho, pedras seguindo a curva
  const wall = path => {
    const at = [0]; for (let i = 1; i < path.length; i++) at.push(at[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]) * EDGE_PX);
    const len = at[at.length - 1], M = (s, y) => { let i = 1; while (i < path.length - 1 && at[i] < s) i++; const t = (s - at[i - 1]) / (at[i] - at[i - 1] || 1), p = path[i - 1], q = path[i]; return P(lerp(p[0], q[0], t), lerp(p[1], q[1], t), y); };
    shape([...path.map(p => P(...p, 0)), ...path.slice().reverse().map(p => P(...p, h))], tone(c, lit('L')), () => {
      for (let i = 1; i < path.length; i++) {   // luz conforme o lado para onde o trecho olha
        const [p, q] = [path[i - 1], path[i]], dx = Math.abs(q[0] - p[0]), dy = Math.abs(q[1] - p[1]), k = dy / (dx + dy || 1);
        trace([P(...p, -1), P(...p, h + 1), P(...q, h + 1), P(...q, -1)]); ctx.fillStyle = tone(c, lerp(lit('L'), lit('R'), k)); ctx.fill(); pen([P(...p, 0), P(...p, h)], ctx.fillStyle, 0.5);
      }
      M.len = len; stones(M, 0, len, 0, h, { row: 2.7, block: 6, all: 0.7 });
    }, 1.5);
  };
  // topo liso: só as duas beiradas ganham contorno, para as metades emendarem sem risco
  const cope = (outer, inner, ends) => { trace([...outer.map(p => P(...p, h)), ...inner.slice().reverse().map(p => P(...p, h))]); ctx.fillStyle = tone(c, 1.2); ctx.fill(); for (const l of [outer, inner]) pen(l.map(p => P(...p, h)), OUT, 1.3); for (const [p, q] of ends) pen([P(...p, h), P(...q, h)], OUT, 1.3); };
  const C = 0.92, T = 0.055, K = 0.85, prof = [[0, 0.128 * K], [2.4, 0.1 * K], [8.4, 0.098 * K], [9.4, 0.13 * K], [11, 0.13 * K]];
  const post = (x, y, ball1 = true) => {
    lathe(x, y, prof, c, m => { stones(m, -m.a, m.a, 0, 8.4, { row: 2.8, block: 5, all: 0.7 }); under(m, -m.a, m.a, 9.2, 2, 0.3); if (rich) pen([-1, -0.5, 0, 0.5, 1].map(a => m(m.a * a, 10.2)), GOLD, 1); }, 1.5);
    lid(x, y, 0.13 * K, 11, tone(c, 1.2), 1.2); if (ball1) ball(P(x, y, 12.2), 1.7, rich ? tone(c, 1.12) : c);
  };
  // onde a mureta sai do pilar: `d` = distância do meio da parede, `y` = altura
  const out = (d, y) => { const r = y < 2.4 ? lerp(prof[0][1], prof[1][1], y / 2.4) : prof[1][1]; return Math.sqrt(Math.max(0, r * r - d * d)); };
  // Trecho reto que nasce num pilar e vem na direção de quem olha: o pilar é desenhado ANTES
  // e a parede passa na frente dele, cortada na curva do pilar. No outro fim, o pilar vem depois.
  const arm = (side, line, a0, a1, vee) => {
    const Q = (a, d, y) => side === 'L' ? P(a, line + d, y) : P(line + d, a, y), M = face(side, a0, a1, line + T), hs = [0, 0.8, 1.6, 2.4, h], ds = [1, 0.5, 0, -0.5, -1].map(k => k * T);
    const seam = hs.map(y => Q(a0 + (vee ? T : out(T, y)), T, y)),   // em V, os dois muros se fecham num vinco reto
      arc = ds.map(d => Q(a0 + out(d, h), d, h));
    shape([...seam, Q(a1, T, h), Q(a1, T, 0)], tone(c, lit(side)), () => { stones(M, 0, M.len, 0, h, { row: 2.7, block: 6, all: 0.7 }); for (const w of [6, 3]) pen(seam, 'rgba(40,24,20,.2)', w); }, 1.5);
    shape([...arc, Q(a1, -T, h), Q(a1, T, h)], tone(c, 1.2), () => pen(arc, 'rgba(40,24,20,.28)', 3), 1.3);
  };
  if (lines) {   // encostada em outra: pilar em cada ponta de lance
    const segs = split(lines.filter(l => l[1] > 0 === isFront), GAP, door), pt = (l, a) => l[0] === 'L' ? [a, l[1]] : [l[1], a];
    // canto em V para quem olha (dividido com a vizinha): só a de trás desenha o pilar; repetir na outra cobriria o muro dela
    const at = (l, a) => l[1] > 0 && Math.abs(l[2] - a) < 1e-6, near = C - 1, far = C - 2;
    for (const l of segs) if (!at(l, far)) post(...pt(l, l[2]));
    for (const l of segs) arm(...l, at(l, near) || at(l, far));
    for (const l of segs) post(...pt(l, l[3]), !(l[3] === -GAP && onDoor(l, door[0])));   // só o pilar da bandeira fica sem bola
    return;
  }
  if (rich) {
    if (!isFront) { post(-C, -C); arm('L', -C, -C, C); arm('R', -C, -C, C); return; }
    post(-C, C); post(C, -C); post(GAP, C);
    arm('L', C, -C, -GAP); arm('L', C, GAP, C); arm('R', C, -C, C);
    post(-GAP, C, false); post(C, C); return;
  }
  if (!isFront) {
    const ring = (A, r) => [...rim(A, r, -1, 1, 135, 180), ...rim(A, r, -1, -1, 180, 270), ...rim(A, r, 1, -1, 270, 315)];
    wall(ring(I, ri)); cope(ring(O, ro), ring(I, ri), []); return;
  }
  const y = 0.79, start = [2, 1, 0, -1, -2].map(k => { const v = lerp(I, O, (k + 2) / 4); return [G + out(v - C, h), v]; });   // as metades da frente entram um pouco nas de trás, já depois da quina
  post(G, C);
  wall([...rim(O, ro, 1, -1, -45, 0), ...rim(O, ro, 1, 1, 0, 90), start[0]]); wall([[-G, O], ...rim(O, ro, -1, 1, 90, 135)]);
  cope([[y, -O], ...rim(O, ro, 1, -1, -90, 0), ...rim(O, ro, 1, 1, 0, 90), ...start], [[y, -I], ...rim(I, ri, 1, -1, -90, 0), ...rim(I, ri, 1, 1, 0, 90), start[4]], []);
  cope([[-G, O], ...rim(O, ro, -1, 1, 90, 180), [-O, y]], [[-G, I], ...rim(I, ri, -1, 1, 90, 180), [-I, y]], []);
  post(-G, C, false);
}
