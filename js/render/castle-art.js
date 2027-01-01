// =====================================================================
// O CASTELO (Base) NAS 5 ERAS, com as peças em curva de build-kit.js
//   I Acampamento do chefe · II Salão de toras · III Prefeitura com torre
//   do sino · IV Fortaleza · V Castelo real
// Mesmo lote 4x4 de sempre. A Base do Vermelho (`camp`) é igual: só o time muda.
// =====================================================================
import { TEAM_COLORS, TEAM_COLORS_DARK } from '../config.js';
import { G, cityOn } from '../state.js';
import { track, ctx } from './draw.js';
import { roofTeam, BEAM, CANVAS, GOLD, GRAY, HONEY, LOGS, PLASTER, SLATE, THATCH, TILE, WARM, EDGE_PX, OUT, P, R, arch, ball, barrel, beam, bush, campfire, cloth, cone, corbels, crown, face, gableRoof, gateAt, ivy, lathe, lerp, lid, log, near, oval, pad, pen, pennant, rampart, rock, sack, scene, shape, slit, standard, soil, stake, stones, tone, trace, under, wallFace, windowAt } from './build-kit.js';

const hasSlits = b => cityOn(b.team, 'arrowslits');
// Parede da frente para as rachaduras do dano (casas a partir do centro)
const front = (b, x0, y0, x1, y1, h, base = 0) => { if (track.boxes) track.boxes.push([b.x + 2 + x0, b.y + 2 + y0, x1 - x0, y1 - y0, h, base]); };

export function drawCastleArt(b, era) {
  const c = { b, team: TEAM_COLORS[b.team], dark: TEAM_COLORS_DARK[b.team], clock: (b.id || 0) * 1.7, slits: hasSlits(b) };
  // o salão com cabeças de dragão (Era II) é dos Vikings; a França usa a vila (acampamento que cresceu)
  scene(b, () => [camp, b.look === 'viking' ? hall : manor, town, fortress, castle][era - 1](c));
}

// ---------------------------------------------------------------- Era I
function camp({ team, dark, clock }) {
  soil(2, { fade: 0.76, k: 0.8, bits: 44 }); soil(1.3, { c: '#957a50', k: 0.5, sq: 0.8, bits: 0 });   // mais pisada no meio
  // paliçada baixa e torta atrás do acampamento (acaba antes das toras e da barraca)
  for (let i = 0; i < 8; i++) stake(-1.84 + (i % 2) * 0.05, 0.42 - i * 0.29, 15 + (i * 7 % 5), 2.7);
  for (let i = 0; i < 7; i++) stake(-1.55 + i * 0.29, -1.84 + (i % 2) * 0.05, 15 + (i * 5 % 6), 2.7);
  pen([P(-1.82, 0.42, 8), P(-1.82, -1.61, 8)], '#cdb07a', 1.3); pen([P(-1.55, -1.82, 8), P(0.19, -1.82, 8)], '#cdb07a', 1.3);
  // cada peça no seu canto: barraca à direita, toras à esquerda, tenda no meio
  tent(1.3, -1.32, 0.46, 25, '#b58a5c', null);
  for (const [d, h] of [[0, 2.6], [0.17, 2.6], [0.34, 2.6], [0.085, 6.6], [0.255, 6.6], [0.17, 10.4]]) log(P(-1.78, 0.82 + d, h), P(-1.24, 0.82 + d, h), 2.6);
  bigTent(-0.14, -0.14, team, dark, clock);
  // varal de escudos
  beam([P(1.62, 0.12), P(1.62, 0.12, 17)], 1.8, LOGS); beam([P(1.62, 0.92), P(1.62, 0.92, 17)], 1.8, LOGS); beam([P(1.62, 0.02, 15), P(1.62, 1.02, 15)], 1.6, '#a97c4c');
  for (const [q, c] of [[0.34, team], [0.7, '#c9a35e']]) { const [x, y] = P(1.66, q, 8.5); oval(x, y, 4.6, 5.4, '#6b452a', 1.8); oval(x, y, 3.7, 4.5, c); pen([[x - 3.3, y], [x + 3.3, y]], 'rgba(255,255,255,.3)', 0.8); oval(x, y, 1.3, 1.5, '#c6ccd3', 1); }
  barrel(1.42, 1.42); const [sx, sy] = P(0.98, 1.5); sack(sx, sy); sack(sx + 9, sy + 3, 0.85);
  // fogueira
  const F = [0.12, 1.62], [fx, fy] = P(...F);
  oval(fx, fy, 10.5, 5.2, '#3d2c22');
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; rock(fx + 10.5 * Math.cos(a), fy + 5.2 * Math.sin(a) + 1, 2.3, i % 2 ? '#a29c92' : '#857f77'); }
  pen([[fx - 6, fy + 1.5], [fx + 6, fy - 2]], '#5a3a22', 2.6); pen([[fx - 6, fy - 2], [fx + 6, fy + 1.5]], '#6b452a', 2.6);
  campfire([fx, fy], 0.95);
}
// Barraca de couro em cone, com varas cruzadas saindo no alto
function tent(wx, wy, r, H, c) {
  const [x, y] = P(wx, wy);
  for (const d of [-4.5, 0, 4.5]) beam([[x + d * 0.2, y - H + 5], [x + d, y - H - 6]], 1.4, LOGS);
  lathe(wx, wy, [[0, r], [H * 0.4, r * 0.56], [H, 0.05]], c, M => { for (const s of [-16, -8, 8, 16]) pen([M(s, 0), M(s, H * 0.5), M(s, H)], 'rgba(50,26,14,.35)', 0.8); });
  const [px, py] = P(wx + r * 0.36, wy + r * 0.64); trace([[px - 5, py + 1], [px + 1, py - H * 0.62], [px + 5, py + 2]]); ctx.fillStyle = '#2f1d16'; ctx.fill();
}
function bigTent(wx, wy, team, dark, clock) {
  const r = 0.92, h = 18, H = 64, [cx, cy] = P(wx, wy);
  // cordas e estacas
  for (const [a, d] of [[-0.42, 1.24], [1.24, -0.42]]) { const g = P(wx + a, wy + d), t = P(wx + a * 0.72, wy + d * 0.72, h + 2); pen([t, g], '#d8c79c', 0.9); beam([[g[0] - 0.6, g[1] + 1], [g[0] + 0.8, g[1] - 3.4]], 1.5, LOGS); }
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
  pennant([cx, cy - H - 1], 20, 22, team, dark, false, clock);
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
  soil(2.02, { fade: 0.86, k: 0.8, sq: 0.22, wob: 0.015, bits: 44 }); soil(1.6, { c: '#957a50', k: 0.5, sq: 0.6, bits: 0 });
  fence('R', -1.84, -1.84, 1.84); fence('L', -1.84, -1.84, 1.84);
  for (const [d, h] of [[0, 2.8], [0.18, 2.8], [0.09, 7]]) log(P(-1.5, -1.35 + d, h), P(-0.8, -1.35 + d, h), 2.8);
  const x0 = -1.26, x1 = 1.26, y0 = -0.98, y1 = 0.74, h = 30, HR = 35;
  front(b, x0, y0, x1, y1, h);
  // paredes: toras deitadas sobre pedras
  const wall = (M, s, up = 0) => { for (let k = 0; k < 7; k++) { const y = 4.5 + up + k * 3.8; pen([M(0, y), M(M.len, y)], tone(LOGS, 1.2 * s), 1); pen([M(0, y - 2), M(M.len, y - 2)], 'rgba(40,20,12,.6)', 0.9); if (near) for (let i = 0; i < 6; i++) { const q = R() * M.len; pen([M(q, y - 0.8), M(q + 4 + R() * 5, y - 0.8)], 'rgba(50,26,14,.35)', 0.5); } } };
  const FL = face('L', x0, x1, y1), FR = face('R', y0, y1, x1);
  wallFace(FR, 0, h, LOGS, () => { wall(FR, 0.9, 1.9); under(FR, 0, FR.len, h, 3); }); wallFace(FL, 0, h, LOGS, () => { wall(FL, 1); under(FL, 0, FL.len, h, 8, 0.4); });
  const mid = FL.len / 2, stone = p => rock(p[0], p[1] + 0.8, 3.6 + R(), R() < 0.5 ? '#a09a90' : '#85807a');
  // pontas das toras passando das quinas: as da frente saem para a direita, as do lado para a esquerda
  const r = 1.8, e = 0.05, out = 0.1;
  for (let k = 0; k < 7; k++) {
    const y = 4.4 + k * 3.8, z = y + 1.9;
    log(P(x1, y0 + e, y), P(x1 + out, y0 + e, y), r); log(P(x0 + e, y1, z), P(x0 + e, y1 + out, z), r);
    log(P(x1, y1 - e, y), P(x1 + out, y1 - e, y), r); if (k < 6) log(P(x1 - e, y1, z), P(x1 - e, y1 + out, z), r);
  }
  // pedras do alicerce: por fora da casa, por cima das toras
  const SR = face('R', y0, y1, x1 + 0.1), SL = face('L', x0, x1, y1 + 0.1);
  for (let s = SR.len; s > 6; s -= 6 + R() * 1.6) stone(SR(s, 0));
  for (let d = mid + 1; d > 12; d -= 6.6) stone(SL(mid - d, 0));
  for (let d = 13; d < mid - 2; d += 6.6) stone(SL(mid + d, 0));
  // e uma maior ao pé de cada ponta de tora
  for (const [x, y, q, k] of [[x0 + e, y1 + 0.13, 4.6, '#8f8a82'], [x1 + 0.13, y0 + e, 4.6, '#8f8a82'], [x1 - 0.06, y1 + 0.13, 5, '#8f8a82'], [x1 + 0.13, y1 - 0.06, 5, '#85807a'], [x1 + 0.12, y1 + 0.12, 4.8, '#a8a299']]) { const n = P(x, y); rock(n[0], n[1], q, k); }
  windowAt(FR, FR.len * 0.3, 5, 7, 14, { frame: BEAM, tip: 0.5 }); windowAt(FR, FR.len * 0.7, 5, 7, 14, { frame: BEAM, tip: 0.5 });
  // cabeças de dragão: tábuas cruzadas no plano do oitão (inclinam com a perspectiva)
  const dragon = t => { for (const [k, q] of [[1, '#7d4f2c'], [-1, '#935f36']]) beam([[5, 7], [2.4, 1], [-0.6, -4], [-3.4, -8.6], [-6, -11.4], [-8.6, -12], [-10.6, -10.4], [-10.8, -8.4]].map(([a, d]) => [t[0] - a * k * 0.9, t[1] + d + a * k * 0.45]), 2.4, q); };
  // telhado de palha em curva, com oitão de tábuas
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H: HR, over: 0.14, sag: 4, up: 8, behind: t => dragon([t[0] - 1, t[1] - 0.5]), c: THATCH, thick: 3.8, board: '#7d4f2c', kind: { straw: true, size: 4.6, row: 5.4, ink: 0.34 },
    gable: { c: '#a5774a', paint: G => { for (let s = -30; s <= 30; s += 4.6) pen([G(s, h - 2), G(s, h + HR)], 'rgba(44,22,12,.5)', 0.8); pen([G(-30, h + 1), G(30, h + 1)], '#6b452a', 2.4); const p = G(0, h + 14); oval(p[0], p[1], 4.6, 6, '#6b452a', 1.5); oval(p[0], p[1], 3, 4.2, '#25161a'); pen([[p[0], p[1] - 4], [p[0], p[1] + 4]], '#6b452a', 1); } } });
  // cumeeira amarrada: faixa do time presa por varas
  pen(rf.ridge, OUT, 7); pen(rf.ridge, roofTeam(team), 5.2); pen(rf.ridge.map(p => [p[0], p[1] - 1.4]), tone(roofTeam(team), 1.25), 1.2);
  for (let i = 1; i < 12; i += 1) { const p = rf.ridge[i]; beam([[p[0] - 2.6, p[1] + 4.4], [p[0] + 2, p[1] - 4]], 1.2, '#a97c4c'); }
  dragon(rf.tip);
  // entrada no meio da parede, com telhadinho baixo de duas águas saindo do beiral
  const D = FL;
  shape(arch(D, mid, 16, 0, 18.5), BEAM, null, 1.6); shape(arch(D, mid, 12, 0, 16), '#8a5830', () => { for (const s of [-4, -1.4, 1.4, 4]) pen([D(mid + s, 0), D(mid + s, 17)], 'rgba(36,18,10,.6)', 0.7); pen([D(mid - 7, 5), D(mid + 7, 5)], '#3c3a42', 1.3); pen([D(mid - 7, 11), D(mid + 7, 11)], '#3c3a42', 1.3); const k = D(mid + 3, 7.6); oval(k[0], k[1], 1.1, 1.1, GOLD, 0.8); }, 1.4);
  gableRoof({ axis: 'y', a0: y1, a1: y1 + 0.24, b0: -0.38, b1: 0.68, h: 31, H: 7, over: 0.05, sag: 0, up: 0, into: rf.at, both: true, c: THATCH, thick: 2.6, board: roofTeam(team), kind: { straw: true, size: 4, row: 5, ink: 0.34 }, gable: { c: '#a5774a', paint: G => { const p = G(0, 33); oval(p[0], p[1], 2, 2.1, GOLD, 1.2); } } });
  // escudos na parede: dois de cada lado, iguais
  for (const [d, c] of [[19, '#e9dcba'], [33, team]]) for (const s of [mid - d, mid + d]) { const [x, y] = FL(s, 11); oval(x, y, 4.3, 5, '#5f3d25', 1.7); oval(x, y, 3.5, 4.2, c); pen([[x, y - 4], [x, y + 4]], c === team ? '#f0e6cc' : team, 1.6); oval(x, y, 1.3, 1.5, '#cfd4da', 1); }
  barrel(-1.5, 1.12); const [sx, sy] = P(-1.28, 1.26); sack(sx + 1, sy + 2, 0.9);
  pennant([rf.ridge[6][0], rf.ridge[6][1]], 21, 22, team, dark, false, clock);
  // frente: paliçada com vão de portão entre dois mourões
  fence('R', 1.84, -1.84, 1.84, 12);
  fence('L', 1.84, -1.84, -0.56, 12); fence('L', 1.84, 0.56, 1.84, 12);
  for (const x of [-0.5, 0.5]) { stake(x, 1.86, 29, 3.6, '#7d5230'); const p = P(x, 1.86, 17); pen([[p[0] - 3.6, p[1]], [p[0] + 3.6, p[1] + 1]], team, 3.4); }
}

// Era II da França: o acampamento vira vila. Da Era I ficam o chão de terra, a paliçada, a fogueira,
// a barraca de couro, o varal de escudos e as toras; da III já vêm a torre atrás e a casa comprida na frente.
function manor({ b, team, dark, clock }) {
  soil(2.02, { fade: 0.82, k: 0.8, sq: 0.32, wob: 0.02, bits: 44 }); soil(1.55, { c: '#957a50', k: 0.5, sq: 0.7, bits: 0 });
  fence('R', -1.84, -1.84, 1.84, 15); fence('L', -1.84, -1.84, 1.84, 15);
  // torre de vigia de toras, no lugar da torre do sino
  const tx0 = -1.5, tx1 = -0.7, ty0 = -1.5, ty1 = -0.7, TH = 56, TG = 69, ov = 0.1;
  const planks = (M, a, z) => { for (let s = 4; s < M.len; s += 4.4) pen([M(s, a), M(s, z)], 'rgba(40,20,12,.5)', 0.8); };
  const TL = face('L', tx0, tx1, ty1), TR = face('R', ty0, ty1, tx1);
  wallFace(TR, 0, TH, LOGS, () => { planks(TR, 0, TH); under(TR, 0, TR.len, TH, 5, 0.4); }); wallFace(TL, 0, TH, LOGS, () => { planks(TL, 0, TH); under(TL, 0, TL.len, TH, 6, 0.4); });
  for (const M of [TL, TR]) { beam([M(1, 0), M(1, TH)], 2.6, BEAM); beam([M(M.len - 1, 0), M(M.len - 1, TH)], 2.6, BEAM); beam([M(1, 30), M(M.len - 1, TH - 3)], 1.6, BEAM); }
  const GL = face('L', tx0 - ov, tx1 + ov, ty1 + ov), GR = face('R', ty0 - ov, ty1 + ov, tx1 + ov);
  for (const M of [GR, GL]) { wallFace(M, TH, TG, tone(LOGS, 1.12), () => { planks(M, TH, TG); for (const q of [0.28, 0.72]) shape(arch(M, M.len * q, 5, TH + 3, TG - 1), '#2b1a16', null, 0.9); }); beam([M(0, TH + 1), M(M.len, TH + 1)], 2.4, BEAM); }
  cloth(GL, 0, TH - 1, 9, 20, team, dark);
  gableRoof({ a0: tx0 - ov, a1: tx1 + ov, b0: ty0 - ov, b1: ty1 + ov, h: TG, H: 20, over: 0.13, sag: 2, up: 3, c: THATCH, thick: 2.8, board: '#7d4f2c', kind: { straw: true, size: 4, row: 4.6, ink: 0.34 }, gable: { c: LOGS, paint: G => beam([G(0, TG), G(0, TG + 18)], 1.6, BEAM) } });
  // barraca de couro que sobrou do acampamento
  tent(1.28, -1.3, 0.44, 25, '#b58a5c');
  // casa comprida: soco de pedra, reboco com vigas e telhado de palha (a prefeitura da Era III começa aqui)
  const x0 = -1.12, x1 = 0.92, y0 = -0.62, y1 = 0.62, h = 26;
  front(b, x0, y0, x1, y1, h);
  const FL = face('L', x0, x1, y1), FR = face('R', y0, y1, x1);
  const wall = (M, bays) => {
    wallFace(M, 0, 6, '#9a948a', () => stones(M, 0, M.len, 0, 6, { row: 3.2, block: 7 }));
    wallFace(M, 6, h, PLASTER, () => under(M, 0, M.len, h, 6, 0.36));
    const w = M.len / bays;
    for (let i = 0; i <= bays; i++) beam([M(Math.max(1, Math.min(M.len - 1, i * w)), 6), M(Math.max(1, Math.min(M.len - 1, i * w)), h)], 2.2, BEAM);
    beam([M(0, 7), M(M.len, 7)], 2.4, BEAM); beam([M(0, h - 1.4), M(M.len, h - 1.4)], 2.2, BEAM);
    beam([M(1, 7), M(w - 1, h - 2)], 1.6, BEAM); beam([M(M.len - 1, 7), M(M.len - w + 1, h - 2)], 1.6, BEAM);
  };
  wall(FR, 3); wall(FL, 4);
  for (const s of [FR.len / 2]) windowAt(FR, s, 7, 10, 19, { frame: BEAM, glass: '#d9a44c', tip: 0.6 });
  const chim = lathe(0.5, -0.3, [[h + 14, 0.13], [h + 34, 0.12], [h + 36, 0.16], [h + 38, 0.15]], '#9a948a', K => stones(K, -K.a, K.a, h + 14, h + 38, { row: 3.6, block: 6 }), 1.8); lid(0.5, -0.3, 0.1, h + 38, '#2a1a1c', 1);
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H: 30, over: 0.15, sag: 3, up: 5, c: THATCH, thick: 3.6, board: '#7d4f2c', kind: { straw: true, size: 4.6, row: 5.2, ink: 0.34 },
    gable: { c: PLASTER, paint: G => { beam([G(-26, h + 2), G(26, h + 2)], 2.2, BEAM); beam([G(0, h), G(0, h + 30)], 2, BEAM); } } });
  pen(rf.ridge, OUT, 4.4); pen(rf.ridge, '#8a6436', 2.8);
  pennant([rf.tip[0], rf.tip[1]], 20, 24, team, dark, false, clock);
  // porta no eixo, com telhadinho
  const mid = FL.len / 2;
  shape(arch(FL, mid, 15, 0, 19), BEAM, null, 1.6); shape(arch(FL, mid, 11, 0, 16.5), '#8a5830', () => { for (const s of [-3.6, -1.2, 1.2, 3.6]) pen([FL(mid + s, 0), FL(mid + s, 17)], 'rgba(36,18,10,.6)', 0.7); pen([FL(mid - 6, 6), FL(mid + 6, 6)], '#3c3a42', 1.3); const k = FL(mid + 3, 8); oval(k[0], k[1], 1.1, 1.1, GOLD, 0.8); }, 1.4);
  for (const s of [mid - 17, mid + 17]) { const [x, y] = FL(s, 14); oval(x, y, 4.3, 5, '#5f3d25', 1.7); oval(x, y, 3.5, 4.2, team); pen([[x, y - 4], [x, y + 4]], '#f0e6cc', 1.6); oval(x, y, 1.3, 1.5, '#cfd4da', 1); }
  // terreiro: toras, varal de escudos, barris e a mesma fogueira
  for (const [d, q] of [[0, 2.6], [0.17, 2.6], [0.085, 6.4]]) log(P(-1.74, 0.5 + d, q), P(-1.14, 0.5 + d, q), 2.6);
  beam([P(1.62, 0.12), P(1.62, 0.12, 17)], 1.8, LOGS); beam([P(1.62, 0.92), P(1.62, 0.92, 17)], 1.8, LOGS); beam([P(1.62, 0.02, 15), P(1.62, 1.02, 15)], 1.6, '#a97c4c');
  for (const [q, c] of [[0.34, team], [0.7, '#c9a35e']]) { const [x, y] = P(1.66, q, 8.5); oval(x, y, 4.6, 5.4, '#6b452a', 1.8); oval(x, y, 3.7, 4.5, c); pen([[x - 3.3, y], [x + 3.3, y]], 'rgba(255,255,255,.3)', 0.8); oval(x, y, 1.3, 1.5, '#c6ccd3', 1); }
  barrel(1.4, 1.4); const [sx, sy] = P(1.0, 1.52); sack(sx, sy); sack(sx + 9, sy + 3, 0.85);
  const [fx, fy] = P(0.8, 1.22);
  oval(fx, fy, 10.5, 5.2, '#3d2c22');
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; rock(fx + 10.5 * Math.cos(a), fy + 5.2 * Math.sin(a) + 1, 2.3, i % 2 ? '#a29c92' : '#857f77'); }
  pen([[fx - 6, fy + 1.5], [fx + 6, fy - 2]], '#5a3a22', 2.6); pen([[fx - 6, fy - 2], [fx + 6, fy + 1.5]], '#6b452a', 2.6);
  campfire([fx, fy], 0.95);
  // frente: paliçada com portão
  fence('R', 1.84, -1.84, 1.84, 11);
  fence('L', 1.84, -1.84, -0.56, 11); fence('L', 1.84, 0.56, 1.84, 11);
  for (const x of [-0.5, 0.5]) { stake(x, 1.86, 24, 3.6, '#7d5230'); const p = P(x, 1.86, 15); pen([[p[0] - 3.6, p[1]], [p[0] + 3.6, p[1] + 1]], team, 3.4); }
}

// ---------------------------------------------------------------- Era III
function town({ b, team, dark, clock, slits }) {
  const S = WARM;
  // praça de pedra irregular
  pad(1.93, '#8d8676', 0.5, 1.6); pad(1.86, '#b9b09b', 0.46);
  if (near) for (let i = 0; i < 190; i++) { const x = (R() - 0.5) * 3.6, y = (R() - 0.5) * 3.6, [px, py] = P(x, y); oval(px, py, 3 + R() * 2.4, 1.5 + R(), ['rgba(255,248,226,.3)', 'rgba(70,56,50,.16)', 'rgba(140,124,104,.35)'][i % 3]); }
  bush(...P(-1.62, 0.95), 6); bush(...P(1.0, -1.66), 6.4, '#557f38');
  // torre do sino, redonda, atrás
  const tx = -1.05, ty = -1.05, TH = 90;
  const T = lathe(tx, ty, [[0, 0.58], [8, 0.5], [TH - 12, 0.46], [TH - 7, 0.54], [TH, 0.54]], S, M => { stones(M, -M.a, M.a, 0, TH - 12); stones(M, -M.a, M.a, TH - 7, TH, { row: 7 }); under(M, -M.a, M.a, TH, 5, 0.35); corbels(M, -M.a, M.a, TH - 7, 5.4); });
  const bell = side => { const s = T.at(side); shape(arch(T, s, 11, TH - 31, TH - 14), tone(S, 1.15), null, 1.4); shape(arch(T, s, 8, TH - 30, TH - 15.4), '#221620', () => { const p = T(s, TH - 23); shape([[p[0] - 3.2, p[1] + 3.4], [p[0] - 2, p[1] - 1], [p[0] - 1, p[1] - 3.4], [p[0] + 1, p[1] - 3.4], [p[0] + 2, p[1] - 1], [p[0] + 3.2, p[1] + 3.4]], GOLD, () => pen([[p[0] - 1, p[1] - 2], [p[0] - 1.4, p[1] + 3]], '#fff0b8', 1), 1.2); oval(p[0], p[1] + 4, 1, 1, '#8a5f1c'); }, 1); };
  bell('L'); bell('R');
  const top = cone(tx, ty, 0.54, TH, 32, b.icon ? team : TILE, { rim: tone(b.icon ? team : TILE, 1.3) });
  ball(top, 2.2); if (b.icon) pennant([top[0], top[1]], 17, 22, team, dark, false, clock);
  // corpo: térreo de pedra, andar de enxaimel que avança sobre a rua
  const x0 = -1.37, x1 = 1.37, y0 = -0.72, y1 = 1.02, h1 = 26, h2 = 45, ov = 0.1;
  front(b, x0, y0, x1, y1, h1);
  const FL = face('L', x0, x1, y1), FR = face('R', y0, y1, x1);
  wallFace(FR, 0, h1, S, () => { stones(FR, 0, FR.len, 0, h1); under(FR, 0, FR.len, h1, 4, 0.4); });
  wallFace(FL, 0, h1, S, () => { stones(FL, 0, FL.len, 0, h1); under(FL, 0, FL.len, h1, 5, 0.4); });
  const m = FL.len / 2;
  for (const s of [m - 38, m - 21, m + 21, m + 38]) windowAt(FL, s, 7, 4.6, 13.4, { frame: tone(S, 1.14), glass: '#3b4a6e' });
  for (const s of [13, 31, 49]) windowAt(FR, s, 7, 4.6, 13.4, { frame: tone(S, 0.95), glass: '#2f3c5c' });
  // andar de cima
  const UL = face('L', x0 - ov, x1 + ov, y1 + ov), UR = face('R', y0 - ov, y1 + ov, x1 + ov);
  const timber = (M, bays) => {
    const c = tone(BEAM, M === UL ? 1.12 : 0.92), w = M.len / bays;
    for (let i = 0; i < bays; i++) { const s = i * w; ctx.beginPath(); for (const [p, q, r] of [[M(s + 1, h1 + 1), M(s + w * 0.2, h2 - 8), M(s + w * 0.5, h2 - 1)], [M(s + w - 1, h1 + 1), M(s + w * 0.8, h2 - 8), M(s + w * 0.5, h2 - 1)]]) { ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(q[0], q[1], r[0], r[1]); } if (i === 0 || i === bays - 1) { ctx.strokeStyle = OUT; ctx.lineWidth = 2.7; ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 1.7; ctx.stroke(); } }
    for (let i = 0; i <= bays; i++) beam([M(i * w, h1), M(i * w, h2)], 2.2, c);
    beam([M(0, h1 + 1), M(M.len, h1 + 1)], 2.8, c); beam([M(0, h2 - 1.4), M(M.len, h2 - 1.4)], 2.4, c);
  };
  wallFace(UR, h1, h2, PLASTER, () => { timber(UR, 4); under(UR, 0, UR.len, h2, 4, 0.3); });
  wallFace(UL, h1, h2, PLASTER, () => { timber(UL, 6); under(UL, 0, UL.len, h2, 6, 0.32); });
  // cachorros do balanço: ficam acima das janelas do térreo, iguais dos dois lados
  for (const d of [14, 30, 47]) for (const k of [-1, 1]) { const p = UL(UL.len / 2 + d * k, h1); beam([p, [p[0], p[1] + 2]], 2.4, tone(BEAM, 1.2)); }
  for (const s of [4, 22, 40, 58]) { const p = UR(s, h1); beam([p, [p[0], p[1] + 2]], 2.4, BEAM); }
  const uw = UL.len / 6; for (const i of [1, 4]) windowAt(UL, uw * (i + 0.5), 8, h1 + 5, h2 - 4, { frame: tone(BEAM, 1.1), glass: '#f2c766', tip: 0.6 });
  const rw = UR.len / 4; for (const i of [1, 2]) windowAt(UR, rw * (i + 0.5), 7, h1 + 5, h2 - 4, { frame: BEAM, glass: '#d9a44c', tip: 0.6 });
  // floreiras
  if (near) for (const [M, s] of [[UL, uw * 1.5], [UL, uw * 4.5]]) { beam([M(s - 5, h1 + 3), M(s + 5, h1 + 3)], 2, '#7d4f2c'); for (let i = -4; i <= 4; i += 2) { const p = M(s + i, h1 + 5); oval(p[0], p[1], 1.6, 1.3, i % 4 ? '#5d9040' : '#e2574c'); } }
  // telhado grande de telha, com trapeira e chaminé
  const chim = (x, y, y0h, h) => { const M = lathe(x, y, [[y0h, 0.13], [h - 3, 0.12], [h - 2, 0.17], [h, 0.16]], '#a9604a', K => stones(K, -K.a, K.a, y0h, h, { row: 3.6, block: 6 }), 1.8); lid(x, y, 0.1, h, '#2a1a1c', 1); return M; };
  chim(0.86, -0.35, h2 + 16, h2 + 44);
  const rf = gableRoof({ a0: x0 - ov, a1: x1 + ov, b0: y0 - ov, b1: y1 + ov, h: h2, H: 34, over: 0.13, sag: 3, up: 3, c: TILE, thick: 3, board: BEAM, kind: { size: 6, row: 4.6 },
    gable: { c: PLASTER, paint: G => { for (const s of [-14, 0, 14]) beam([G(s, h2 - 2), G(s, h2 + 34)], 2, BEAM); beam([G(-34, h2 + 11), G(34, h2 + 11)], 2.2, BEAM); beam([G(-24, h2), G(0, h2 + 30)], 2, BEAM); beam([G(24, h2), G(0, h2 + 30)], 2, BEAM); G.len = 0; windowAt(G, 0, 7, h2 + 3, h2 + 14, { frame: BEAM, glass: '#d9a44c', tip: 0.7 }); } } });
  pen(rf.ridge, OUT, 4.6); pen(rf.ridge, tone(TILE, 1.14), 3); if (near) for (const p of rf.ridge) oval(p[0], p[1] - 0.6, 2, 1.5, tone(TILE, 1.22), 0.8);
  ball([rf.tip[0], rf.tip[1] - 2], 2); ball([rf.tail[0], rf.tail[1] - 2], 2);
  for (const x of [-0.72, 0.72]) gableRoof({ axis: 'y', a0: 0.35, a1: 0.86, into: rf.at, b0: x - 0.2, b1: x + 0.2, h: h2 + 11, H: 12, over: 0.07, sag: 0.4, up: 0.6, c: TILE, thick: 1.8, board: BEAM, kind: { size: 5, row: 4 }, gable: { c: PLASTER, paint: G => { const a = G(-5, h2 - 2), z = G(5, h2 - 2); trace([a, z, G(5, h2 + 12), G(-5, h2 + 12)]); ctx.fillStyle = PLASTER; ctx.fill(); shape(arch(G, 0, 5.4, h2 + 8, h2 + 17, 1), '#f2c766', null, 1.3); } } });
  // porta sobre dois degraus e telhadinho do time, tudo no eixo da fachada
  const w = 0.36, c = 0.06, rise = 2.2, run = 0.1;   // três degraus iguais, da mesma largura
  for (let i = 3; i > 0; i--) {
    const y = y1 + i * run, top = (4 - i) * rise;
    wallFace(face('R', y1, y, c + w), top - rise, top, S, null, 1.1); wallFace(face('L', c - w, c + w, y), top - rise, top, tone(S, 0.94), null, 1.1);
    shape([P(c - w, y1, top), P(c - w, y, top), P(c + w, y, top), P(c + w, y1, top)], tone(S, 1.2), null, 1.1);
  }
  const step = (s, y) => FL(s, y + 3 * rise); step.side = 'L'; step.len = FL.len;
  gateAt(step, m, 12, 12.8, { stone: S, wood: '#7d4a2a', trim: team });
  gableRoof({ axis: 'y', a0: y1 + ov, a1: y1 + ov + 0.1, b0: -0.25, b1: 0.49, h: 35, H: 7, over: 0.06, sag: 0, up: 0, into: () => y1 + ov, both: true, c: b.icon ? team : TILE, thick: 2.2, board: b.icon ? tone(team, 0.92) : BEAM, kind: { size: 5, row: 4 }, gable: { c: PLASTER, paint: G => { const p = G(0, 37); oval(p[0], p[1], 1.9, 2, GOLD, 1.1); } } });
  if (slits) { for (const s of [m - 29.5, m + 29.5]) slit(FL, s, 8, 9); slit(FR, 22, 8, 9); slit(FR, 40, 8, 9); slit(T, T.at('L'), 24); slit(T, T.at('R'), 24); }
  ivy(FL, 0.5, 0, 22, 6);
  // vida na praça: poço, barris, moita e lampião
  well(-1.45, 1.52); bush(...P(1.72, 0.1), 5.6); bush(...P(1.75, -0.35), 4.6, '#5d8a3c'); barrel(1.02, 1.5); barrel(1.26, 1.5, 0.86); const [sx, sy] = P(1.14, 1.72); sack(sx, sy, 0.8);
  if (!b.icon) standard(-1.74, 1.82, 54, { team, dark }, false);
}
function well(wx, wy) {
  const [x, y] = P(wx, wy);
  lathe(wx, wy, [[0, 0.24], [7, 0.22]], WARM, M => stones(M, -M.a, M.a, 0, 7, { row: 3.5, block: 6 }), 1.8); lid(wx, wy, 0.22, 7, '#d8cdb6', 1.4); lid(wx, wy, 0.15, 7, '#23303f', 1);
  beam([[x - 8.4, y - 5], [x - 8.4, y - 22]], 1.8, LOGS); beam([[x + 8.4, y - 5], [x + 8.4, y - 22]], 1.8, LOGS); beam([[x - 8, y - 17], [x + 8, y - 17]], 1.5, '#a97c4c'); pen([[x + 1, y - 17], [x + 1, y - 9]], '#dcc590', 0.9);
  cone(wx, wy, 0.27, 21, 11, TILE, { row: 4, size: 5 });
}

// ---------------------------------------------------------------- Eras IV e V
// Encaixe: a muralha sai do meio para a FRENTE das torres (face `d` à frente do eixo).
// Ordem: torres dos lados, muralha, portaria e, por último, a torre da frente.
// `joined` recorta a ponta da muralha na curva da parede da torre (perfil `prof`), com
// sombra de contato: ela nasce de dentro da torre em vez de parecer encostada por cima.
export function joined(side, x0, a1, F, t, W, S, prof, opt) {
  const d = opt?.d ?? F + x0, rad = y => { let i = 1; while (i < prof.length - 1 && prof[i][0] < y) i++; const [y0, r0] = prof[i - 1], [y1, r1] = prof[i]; return lerp(r0, r1, Math.max(0, Math.min(1, (y - y0) / (y1 - y0)))); };
  const at = y => { const a = x0 + Math.sqrt(rad(y) ** 2 - d * d); return side === 'L' ? P(a, F, y) : P(F, a, y); };
  const curve = Array.from({ length: 10 }, (_, i) => at(i / 9 * W)), up = at(W), far = side === 'L' ? P(a1, F, 0) : P(F, a1, 0);
  ctx.save(); trace([...curve, [up[0], up[1] - 40], [far[0], up[1] - 40], [far[0], far[1] + 1.2], [curve[0][0], curve[0][1] + 1.2]]); ctx.clip();
  const M = rampart(side, x0 + Math.sqrt(rad(W) ** 2 - (d - t) ** 2) - 0.02, a1, F, t, W, S, opt);
  pen(curve, 'rgba(40,24,20,.16)', 9); pen(curve, 'rgba(40,24,20,.2)', 4.5); pen(curve, OUT, 2.2);
  ctx.restore(); return M;
}
function drum(x, y, r, h, S, { mh = 6.5, team, dark, slits, n = 11, flagged = true } = {}) {
  const M = lathe(x, y, [[0, r * 1.14], [9, r * 1.02], [h - 11, r * 0.98], [h - 5, r * 1.14], [h, r * 1.14]], S, m => {
    stones(m, -m.a, m.a, 0, h - 11); stones(m, -m.a, m.a, h - 5, h, { row: 5 }); under(m, -m.a, m.a, h - 5, 5, 0.34); corbels(m, -m.a, m.a, h - 5);
    if (near) for (let i = 0; i < 16; i++) { const p = m((R() - 0.5) * m.len * 0.9, R() * R() * 11); oval(p[0], p[1], 2 + R() * 2, 1 + R(), i % 2 ? 'rgba(92,128,60,.6)' : 'rgba(118,150,76,.5)'); }
  });
  crown(x, y, r * 1.14, h, mh, S, n);
  if (flagged) cloth(M, 0, h - 11, 10, 20, team, dark);   // um estandarte só, de frente
  if (slits) for (const s of ['L', 'R']) slit(M, M.at(s) * 0.92, h - 20, 9);
  return M;
}
// Portaria: o pano do portão passa pelo eixo das duas torrinhas, que ficam afastadas o
// bastante para nenhuma cobrir a porta vista na diagonal
const GATE = 0.11;   // a torrinha da frente cobre um pedaço do pano: o arco vai para o meio do que sobra à vista
function gatehouse(gx, gy, gap, r, H, S, { trim, top, tower }) {
  const M = face('L', gx - gap, gx + gap, gy), m = M.len / 2 - GATE * EDGE_PX;
  tower(gx - gap, gy);
  wallFace(M, 0, H, S, () => { stones(M, 0, M.len, 0, H, { block: 8 }); if (trim) pen([M(0, H - 3), M(M.len, H - 3)], trim, 1.6); });
  gateAt(M, m, 10.6, 20, { stone: S, grille: true, trim });
  if (top) top(M, m);
  shape([P(gx - gap, gy, H), P(gx + gap, gy, H), P(gx + gap, gy - 0.24, H), P(gx - gap, gy - 0.24, H)], tone(S, 1.15), null, 1.5);
  for (let i = 0; i < 3; i++) { const s = m + (i - 1) * 7.4; shape([M(s - 2.4, H), M(s + 2.4, H), M(s + 2.4, H + 5), M(s - 2.4, H + 5)], tone(S, 1.06), null, 1.5); }
  wallFace(face('R', gy - 0.24, gy, gx + gap), 0, H, S, null, 1.5);
  tower(gx + gap, gy);
}
function fortress({ b, team, dark, clock, slits }) {
  const S = GRAY, W = 26, E = 1.52, t = 0.3, r = 0.4, F = E + r * 0.25;
  soil(2.03, { c: '#7a6846', fade: 0.84, k: 0.8, sq: 0.36, wob: 0.025, bits: 44 }); pad(1.5, '#a39a86', 0.3);
  if (near) for (let i = 0; i < 70; i++) { const [px, py] = P((R() - 0.5) * 2.5, (R() - 0.5) * 2.5); oval(px, py, 3 + R() * 3, 1.4 + R(), i % 2 ? 'rgba(255,248,226,.18)' : 'rgba(60,48,46,.16)'); }
  const o = { team, dark, slits };
  drum(-E, -E, r, 32, S, { ...o, flagged: false });
  rampart('L', -E, E, -E + t, t, W, S, { edge: 'far' }); rampart('R', -E, E, -E + t, t, W, S, { edge: 'far' });
  // menagem redonda com galeria de madeira e cone na cor do time
  const kx = -0.26, ky = -0.26, kr = 0.84, H = 60;
  const K = lathe(kx, ky, [[0, kr * 1.1], [12, kr], [H, kr * 0.96]], S, M => { stones(M, -M.a, M.a, 0, H); under(M, -M.a, M.a, H - 5, 5, 0.3); });
  for (const s of [-24, 0, 24]) windowAt(K, s, 6, 32, 44, { frame: tone(S, 1.15), cross: false });   // três janelas na mesma altura
  const g0 = H - 4, g1 = H + 9, ring = (M, y) => Array.from({ length: 21 }, (_, i) => M(lerp(-M.a, M.a, i / 20), y));
  const HB = lathe(kx, ky, [[g0 - 5, kr * 0.97], [g0, kr * 1.08], [g1 - 2, kr * 1.08], [g1, kr * 0.9]], '#9a6c42', M => { for (let s = -M.a; s < M.a; s += 4.6) pen([M(s, g0 - 5), M(s, g0), M(s, g1)], 'rgba(40,20,12,.55)', 0.8); under(M, -M.a, M.a, g1, 4, 0.4); trace([...ring(M, g0), ...ring(M, g0 - 5).reverse()]); ctx.fillStyle = 'rgba(40,20,14,.38)'; ctx.fill(); pen(ring(M, g0 + 0.6), '#5e3d26', 2.2); });
  const top = cone(kx, ky, kr, g1, 47, roofTeam(team, SLATE), { rim: tone(roofTeam(team, SLATE), 1.3), size: 7, row: 5 });
  ball(top, 2.3, '#c6ccd3'); pennant(top, 21, 25, team, dark, false, clock);
  drum(-E, E, r, 43, S, o); drum(E, -E, r, 43, S, o);
  front(b, -F, -F, F, F, W);
  const prof = [[0, r * 1.14], [9, r * 1.02], [32, r * 0.98]];
  joined('L', -E, E, F, t, W, S, prof);
  const M = joined('R', -E, E, F, t, W, S, prof), at = y => (E - y) * EDGE_PX;
  for (const y of [0.4, -0.44]) cloth(M, at(y), W - 2, 9, 18, team, dark);
  if (slits) for (const y of [-0.02, -0.84]) slit(M, at(y), 14);
  ivy(M, at(0.86), 0, 20, 9);
  gatehouse(0.07, F + 0.13, 0.57, 0.145, 30, S, { tower: (x, y) => { const q = 0.145; lathe(x, y, [[0, q * 1.18], [6, q], [33, q], [37, q * 1.22], [41, q * 1.22]], S, m => { stones(m, -m.a, m.a, 0, 33, { block: 8 }); corbels(m, -m.a, m.a, 37, 4); }); crown(x, y, q * 1.22, 41, 4.4, S, 8, 0.06); } });
  drum(E, E, r, 41, S, o);
  for (const [x, y, q] of [[1.92, -0.62, 4], [1.94, -0.42, 2.8], [1.93, 0.62, 3.2]]) rock(...P(x, y), q, '#9d988f'); bush(...P(1.9, 0.4), 4.6);
}

function spire(x, y, r, h, H, S, o, { plain = false } = {}) {
  const ring = (m, y2) => Array.from({ length: 21 }, (_, i) => m(lerp(-m.a, m.a, i / 20), y2)), mid = h - 32;
  const M = lathe(x, y, [[0, r * 1.14], [10, r], [h - 13, r * 0.98], [h - 6, r * 1.18], [h, r * 1.18]], S, m => {
    stones(m, -m.a, m.a, 0, h - 13); corbels(m, -m.a, m.a, h - 6, 4.8); under(m, -m.a, m.a, h - 6, 4, 0.26);
    pen(ring(m, h - 3), GOLD, 2.2); pen(ring(m, h - 4.4), 'rgba(80,46,14,.6)', 0.8);
    if (!plain) { pen(ring(m, mid), tone(S, 1.2), 2); pen(ring(m, mid - 1.6), 'rgba(60,40,30,.35)', 0.9); }
  });
  if (!plain) { windowAt(M, 0, 5, mid + 4, mid + 16, { frame: tone(S, 1.15), cross: false }); if (mid > 24) cloth(M, 0, mid - 3, 8.6, 18, o.team, o.dark, true); }
  if (o.slits) for (const s of ['L', 'R']) slit(M, M.at(s) * 0.95, mid + 9, 8);
  crown(x, y, r * 1.18, h, 4.6, S, 10, 0.08, false);
  const top = cone(x, y, r * 1.05, h + 5, H, SLATE, { rim: GOLD });
  ball(top, 2); pen([[top[0], top[1] - 2], [top[0], top[1] - 7]], GOLD, 1.3); return M;
}
function castle({ b, team, dark, clock, slits }) {
  const S = HONEY, o = { team, dark, slits }, E = 1.42, t = 0.3, W = 27, r = 0.33, F = E + r * 0.25;
  // fosso: margens retas, paralelas à muralha
  pad(1.99, '#8f8468', 0.5, 1.6); pad(1.92, '#2f7fae', 0.46); pad(1.82, '#4a9cc6', 0.42);
  if (near) for (let i = 0; i < 26; i++) { const q = (i % 13) / 12 * 3 - 1.5 + (R() - 0.5) * 0.12, [x, y] = i < 13 ? P(q, 1.78 + R() * 0.08) : P(1.78 + R() * 0.08, q); pen([[x - 3.2, y], [x, y - 0.9], [x + 3.2, y]], 'rgba(226,246,255,.6)', 0.9); }
  pad(1.64, '#a3997c', 0.3, 1.5); pad(1.59, '#c9bd9c', 0.28);
  spire(-E, -E, r, 60, 30, S, o, { plain: true });
  rampart('L', -E, E, -E + t, t, W, S, { edge: 'far' }); rampart('R', -E, E, -E + t, t, W, S, { edge: 'far' });
  // palácio com torreões que nascem do chão nas quinas
  const k0 = -0.84, k1 = 0.56, KH = 60;
  const KL = face('L', k0, k1, k1), KR = face('R', k0, k1, k1);
  const band = (M, y) => { pen([M(0, y), M(M.len, y)], tone(S, 1.2), 2.2); pen([M(0, y - 1.7), M(M.len, y - 1.7)], 'rgba(60,40,30,.4)', 0.9); };
  const turret = (x, y, h) => { const q = 0.19, M = lathe(x, y, [[0, q], [h - 5, q], [h - 2, q * 1.2], [h, q * 1.2]], S, m => { stones(m, -m.a, m.a, 0, h - 5, { block: 8 }); pen([-1, -0.5, 0, 0.5, 1].map(a => m(m.a * a, h - 1)), GOLD, 1.6); }); shape(arch(M, 0, 3.4, h - 17, h - 8, 1.2), '#2b3350', null, 1.1); ball(cone(x, y, q * 1.12, h, 21, SLATE, { rim: GOLD, size: 5, row: 4 }), 1.7); };
  turret(k0, k0, KH + 16);
  for (const M of [KR, KL]) { wallFace(M, 0, KH, S, () => { stones(M, 0, M.len, 0, KH); band(M, 33); under(M, 0, M.len, KH, 4, 0.25); }); corbels(M, 0, M.len, KH - 1); }
  for (const M of [KL, KR]) { const c = M.len / 2 + (M === KL ? 2.6 : -2.6); for (const s of [-11.8, 11.8]) windowAt(M, c + s, 6, 38, 52, { frame: tone(S, M === KR ? 0.98 : 1.16), glass: '#3a5fa6' }); cloth(M, c, 55, 9.6, 24, team, dark, true); }
  shape([P(k0, k0, KH), P(k1, k0, KH), P(k1, k1, KH), P(k0, k1, KH)], tone(S, 1.08), null, 1.6);
  // torre central: tambor alto que nasce do palácio, cone do time e coroa
  const cx = -0.14, cy = -0.14, c = 0.56, T0 = KH, T1 = 100;
  const D = lathe(cx, cy, [[T0, c * 1.06], [T0 + 8, c], [T1 - 14, c * 0.97], [T1 - 6, c * 1.2], [T1, c * 1.2]], S, m => { stones(m, -m.a, m.a, T0, T1 - 13); corbels(m, -m.a, m.a, T1 - 6); under(m, -m.a, m.a, T1 - 6, 5, 0.3); pen(Array.from({ length: 21 }, (_, i) => m(lerp(-m.a, m.a, i / 20), T1 - 2.6)), GOLD, 2.4); });
  for (const s of [-17, 0, 17]) windowAt(D, s, 6, T1 - 32, T1 - 17, { frame: tone(S, 1.14), glass: '#3a5fa6', cross: false });
  crown(cx, cy, c * 1.2, T1, 5.4, S, 13, 0.09, false);
  turret(k1, k0, KH + 13); turret(k0, k1, KH + 13);
  const top = cone(cx, cy, c * 1.05, T1 + 5, 44, roofTeam(team, SLATE), { rim: GOLD, size: 7, row: 5 });
  royalCrown(top); pennant([top[0], top[1] - 10], 25, 26, team, dark, true, clock);
  spire(-E, E, r, 58, 31, S, o); spire(E, -E, r, 58, 31, S, o);
  front(b, -F, -F, F, F, W);
  const prof = [[0, r * 1.14], [10, r], [45, r * 0.98]], gild = m => pen([m(0, W - 4), m(m.len, W - 4)], GOLD, 1.3);
  joined('L', -E, E, F, t, W, S, prof, { paint: gild });
  const M = joined('R', -E, E, F, t, W, S, prof, { paint: gild }), at = y => (E - y) * EDGE_PX;
  for (const y of [0.4, -0.44]) cloth(M, at(y), W - 5, 9, 16, team, dark, true);
  if (slits) for (const y of [-0.02, -0.84]) slit(M, at(y), 13);
  ivy(M, at(0.88), 0, 17, 8);
  const gx = 0.07, gy = F + 0.11;
  gatehouse(gx, gy, 0.55, 0.14, 31, S, { trim: GOLD, tower: (x, y) => { const q = 0.14; lathe(x, y, [[0, q * 1.18], [6, q], [36, q], [40, q * 1.22], [43, q * 1.22]], S, m => { stones(m, -m.a, m.a, 0, 36, { block: 8 }); pen([-1, -0.5, 0, 0.5, 1].map(a => m(m.a * a, 41.4)), GOLD, 1.7); }); ball(cone(x, y, q * 1.12, 43, 19, SLATE, { rim: GOLD, size: 5, row: 4 }), 1.7); } });
  // ponte de tábuas, na largura do portão
  const yy = [0, 0.2, 0.4, 0.6, 0.8, 1].map(k => lerp(gy + 0.02, 2.04, k)), br = (x, y) => P(gx - GATE + x, y, 2.6 * Math.sin((y - gy) / (2.04 - gy) * Math.PI)), deck = [...yy.map(y => br(-0.23, y)), ...yy.slice().reverse().map(y => br(0.23, y))];
  shape(deck.map(p => [p[0], p[1] + 2]), '#6b452a', null, 1.9); shape(deck, '#a9784a', () => { for (let y = gy; y < 2.06; y += 0.075) pen([br(-0.3, y), br(0.3, y)], 'rgba(44,22,12,.6)', 0.9); pen(yy.map(y => br(-0.2, y)), '#c99a63', 1.5); pen(yy.map(y => br(0.2, y)), '#c99a63', 1.5); }, 1.4);
  spire(E, E, r, 46, 27, S, o);
  if (near) for (const [x, y] of [[1.74, 0.3], [1.78, 0.44], [1.76, -0.9]]) { const p = P(x, y); oval(p[0], p[1], 3, 1.6, '#5d9a48', 0.9); oval(p[0] + 0.8, p[1] - 0.8, 1, 0.8, '#f4c9d6'); }
}
function royalCrown([x, y]) {
  shape([[x - 8, y + 2], [x - 9.5, y - 8], [x - 4.8, y - 3.6], [x, y - 11], [x + 4.8, y - 3.6], [x + 9.5, y - 8], [x + 8, y + 2], [x, y + 4]], '#f3c838', () => { pen([[x + 5, y + 4], [x + 7, y - 6]], '#b8811c', 4); pen([[x - 8, y + 0.4], [x, y + 2.2], [x + 8, y + 0.4]], '#fff0b0', 1.2); }, 2);
  for (const [a, b] of [[-9.5, -8.6], [0, -11.6], [9.5, -8.6]]) oval(x + a, y + b, 1.6, 1.6, '#fff0b0', 1.1);
  oval(x, y - 2, 1.5, 1.7, '#d8323a', 0.9);
}
