// =====================================================================
// DOCA e POSTO AVANÇADO (Eras II a V), lote 3x3 (de -1,5 a 1,5 a partir do centro), com as peças de build-kit.js
//   Doca: casa em terra, cais na beira e píer sobre a água. II abrigo de canoa · III casa de enxaimel com sótão · IV armazém de dois arcos · V casa do porto com farol
//   Posto: casa de recebimento, depósito aberto e pátio cercado. II cabana de toras · III casa com varanda · IV casa de pedra com chaminé · V solar com oitão central
// O píer aponta sempre para a água de verdade (dockSide): o espelho do prédio não muda isso.
// =====================================================================
import { ctx, track } from './draw.js';
import { BEAM, GOLD, GRAY, LOGS, PLASTER, SLATE, WARM, P, R, arch, ball, barrel, beam, bush, cloth, cone, face, gableRoof, gateAt, lathe, lerp, lid, log, near, oval, pen, pennant, rampart, scene, shape, soil, stake, standard, stones, tone, trace, under, wallFace, windowAt } from './build-kit.js';
import { BOARD, PLANK, body, crate, door, kit, planks, ridge, sackAt } from './homes-art.js';
import { ring, roofOf } from './works-art.js';
import { block, paving, stoneOf } from './trade-art.js';
import { boardOf, crest, dress, gableOf, glassOf, wallOf } from './army-art.js';

// Lado da água 0..3 (+x, +y, -x, -y): os lados x são os lados y vistos no espelho
export const drawDockArt = (b, era, side, tech) => scene(b, () => dock(kit(b), era, side > 1, tech), side % 2 ? 1 : -1);
export const drawOutpostArt = (b, era, stockade) => scene(b, () => outpost(kit(b), era, stockade));
const front = (b, x0, y0, x1, y1, h) => { if (track.boxes) track.boxes.push([b.x + 1.5 + x0, b.y + 1.5 + y0, x1 - x0, y1 - y0, h, 0]); };
const roofKind = { size: 5.8, row: 4.8 };

// ================================================================ DOCA
// Tablado de tábuas atravessadas; `dir` = eixo em que ele corre
export function boards(x0, x1, y0, y1, h, dir, c = PLANK) {
  for (const M of [face('R', y0, y1, x1), face('L', x0, x1, y1)]) wallFace(M, h - 2.6, h, tone(c, 0.86), null, 1.6);
  shape([P(x0, y0, h), P(x1, y0, h), P(x1, y1, h), P(x0, y1, h)], tone(c, 1.1), () => {
    const n = Math.round((dir === 'x' ? x1 - x0 : y1 - y0) / 0.15);
    for (let i = 1; i < n; i++) { const t = i / n; pen(dir === 'x' ? [P(lerp(x0, x1, t), y0, h), P(lerp(x0, x1, t), y1, h)] : [P(x0, lerp(y0, y1, t), h), P(x1, lerp(y0, y1, t), h)], 'rgba(48,26,14,.45)', 0.9); }
  }, 1.7);
}
// Cais de pedra: bloco com a borda clara e as lajes marcadas
export function slab(x0, x1, y0, y1, h, S) {
  block(x0, y0, x1 - x0, y1 - y0, 0, h, S);
  shape([P(x0 + 0.07, y0 + 0.07, h), P(x1 - 0.07, y0 + 0.07, h), P(x1 - 0.07, y1 - 0.07, h), P(x0 + 0.07, y1 - 0.07, h)], tone(S, 1.02), () => {
    if (!near) return; const n = Math.round((x1 - x0) / 0.28), m = Math.round((y1 - y0) / 0.28), c = 'rgba(60,46,34,.28)';
    for (let j = 0; j <= m; j++) { const y = lerp(y0, y1, j / m); pen([P(x0, y, h), P(x1, y, h)], c, 0.8); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, (i + (j % 2) / 2) / n); pen([P(x, y, h), P(x, y + (y1 - y0) / m, h)], c, 0.8); } }
  }, 0.8);
}
// Estaca inteiriça, da água (ou de `h0`) até a ponta serrada
export const pile = (x, y, h, w = 3.4, c = LOGS, h0 = 0) => { beam([P(x, y, h0), P(x, y, h)], w, c); const p = P(x, y, h); oval(p[0], p[1], w * 0.62, w * 0.42, tone(c, 1.35), 1.1); };
// Pilar de pedra inteiriço, da água até o capitel
export const pillar = (x, y, h, S, h0 = 0) => { lathe(x, y, [[h0, 0.085], [h0 + 3, 0.07], [h - 2, 0.066], [h, 0.07]], tone(S, 0.94), M => { for (let k = h0 + 4; k < h - 1; k += 4) ring(M, k, 'rgba(42,27,19,.32)', 0.8); }, 1.6); lathe(x, y, [[h - 0.6, 0.095], [h + 1.6, 0.09]], tone(S, 1.16), null, 1.4); lid(x, y, 0.085, h + 1.6, tone(S, 1.26), 1); };

function pier(era, o, back) {
  const w = 0.42, a = back ? -3.2 : 1.45, e = back ? -1.45 : 3.2, h = era >= 4 ? 5 : 4, S = stoneOf(era), wood = era < 4;
  // pilares por fora do tablado: os de lá antes dele, os de cá por cima da beira, todos inteiros da água até o alto
  const g = w + 0.05, ys = [0.1, 0.5, 0.95].map(t => lerp(back ? e : a, back ? a : e, t)).sort((m, n) => m - n), foot = -4;
  const put = (x, y, up) => { const q = P(x, y, foot); oval(q[0], q[1], wood ? 4.6 : 6, wood ? 2 : 2.8, 'rgba(210,236,244,.45)'); wood ? pile(x, y, h + up, 3.6, LOGS, foot) : pillar(x, y, h + up, S, foot); };
  for (const y of ys) put(-g, y, 7);
  if (wood) boards(-w, w, a, e, h, 'y'); else slab(-w, w, a, e, h, S);
  for (const y of ys) {
    const tip = y === ys[back ? 0 : 2]; put(g, y, tip && wood ? 11 : 7); if (!tip) continue;
    const m = P(g, y, h + (wood ? 11 : 9)); if (era === 3 && !o.b.icon) continue;   // na III o time está no estandarte em terra
    if (era < 5) { pennant(m, 13, 15, o.team, o.dark, false, o.clock); continue; }
    lathe(g, y, [[h + 8, 0.045], [h + 17, 0.028]], '#4a4d57', null, 1.4); oval(m[0], m[1] - 11, 3, 3.6, '#ffe39a', 1.4); ball([m[0], m[1] - 15.6], 1.2);
  }
}
// Guindaste: mastro, lança sobre a água e a carga pendurada
function crane(x, y, dir, era) {
  const h = era >= 4 ? 34 : 28, z = 4, c = '#8a5c36', q = y + dir * 0.86;
  if (era >= 4) lathe(x, y, [[z, 0.15], [z + 5, 0.12]], stoneOf(era), null, 1.6);
  beam([P(x, y, z), P(x, y, z + h)], 3, c);
  beam([P(x, y - dir * 0.24, z + h - 4), P(x, q, z + h + 1)], 2.4, tone(c, 1.12)); beam([P(x, y, z + h * 0.5), P(x, y + dir * 0.44, z + h - 1.6)], 1.8, c);
  pen([P(x, q, z + h + 1), P(x, q, 17)], '#e0cfa4', 1); crate(x - 0.1, q - 0.1, 0.2, 7, 10);
  const p = P(x, q, z + h + 1); oval(p[0], p[1], 1.7, 1.7, '#5b5f69', 1);
}
// Redes de linho: varal com a rede em curva e as boias
export function netRack(x0, x1, y, z) {
  const h = z + 15, M = face('L', x0, x1, y), n = 8, low = i => z + 3.4 + Math.sin(i / n * Math.PI * 3) * 0.8, pts = [M(0, h)];
  for (let i = 0; i <= n; i++) pts.push(M(M.len * i / n, low(i))); pts.push(M(M.len, h));
  for (const x of [x0, x1]) beam([P(x, y, z), P(x, y, h + 2)], 2.2, LOGS);
  shape(pts, 'rgba(233,218,178,.55)', () => { for (let s = -14; s < M.len + 14; s += 3) { pen([M(s, z), M(s + 14, h)], 'rgba(70,48,28,.7)', 0.7); pen([M(s + 14, z), M(s, h)], 'rgba(70,48,28,.7)', 0.7); } }, 1.2);
  beam([M(-2, h), M(M.len + 2, h)], 1.8, tone(LOGS, 1.1));
  for (const i of [1, 3, 5, 7]) { const p = M(M.len * i / n, low(i)); oval(p[0], p[1], 1.6, 1.6, i % 4 === 1 ? '#c8503a' : '#e8d9ae', 1); }
}
// Viveiro: cercado de estacas dentro da água, com peixes
export function nursery(x0, x1, y0, y1) {
  shape([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], 'rgba(150,212,226,.35)', null, 0);
  const rail = (p, q) => { for (const h of [2.4, 6]) beam([P(...p, h), P(...q, h)], 1.2, tone(LOGS, 1.15)); };
  const posts = (p, q, n = 4) => { for (let i = 0; i <= n; i++) pile(lerp(p[0], q[0], i / n), lerp(p[1], q[1], i / n), 8, 2); };
  rail([x0, y0], [x1, y0]); posts([x0, y0], [x1, y0], 2); rail([x0, y0], [x0, y1]); posts([x0, y0], [x0, y1]);
  for (const [t, u, k] of [[0.4, 0.3, 1], [0.6, 0.55, -1], [0.35, 0.75, 1]]) { const p = P(lerp(x0, x1, t), lerp(y0, y1, u)); oval(p[0], p[1], 3, 1.4, '#e58a4a', 0.8); shape([[p[0] - k * 2.6, p[1]], [p[0] - k * 5, p[1] - 1.7], [p[0] - k * 5, p[1] + 1.5]], '#e58a4a', null, 0.7); }
  rail([x1, y0], [x1, y1]); posts([x1, y0], [x1, y1]); rail([x0, y1], [x1, y1]); posts([x0, y1], [x1, y1], 2);
}
// Canoa em terra, a proa para quem olha
function canoe(x, y) {
  const Q = (a, b, h) => P(x + a, y + b, h), n = 10, rim = [], keel = [];
  const wide = t => 0.13 * Math.sin(Math.PI * t) ** 0.6, up = t => 5 + 4 * (2 * t - 1) ** 2;
  for (let i = 0; i <= n; i++) { const t = i / n; rim.push(Q(wide(t), (t - 0.5) * 0.9, up(t))); keel.push(Q(wide(t) * 0.5, (t - 0.5) * 0.8, 0.6 + 5 * (2 * t - 1) ** 6)); }
  const far = []; for (let i = n; i >= 0; i--) { const t = i / n; far.push(Q(-wide(t), (t - 0.5) * 0.9, up(t))); }
  shape(rim.concat(keel.reverse()), '#8a5a34', () => pen(rim.map(p => [p[0], p[1] + 2.4]), 'rgba(50,26,14,.5)', 0.9), 1.8);
  shape(rim.concat(far), '#5a3a22', () => { for (const t of [0.35, 0.65]) pen([Q(-0.2, (t - 0.5) * 0.9, 5), Q(0.2, (t - 0.5) * 0.9, 5)], '#b98a55', 1.8); }, 1.5);
  pen(rim, '#c0905a', 1.1);
}

function dock(o, era, back, tech) {
  const S = stoneOf(era), z = 4;
  if (era < 4) soil(1.42, { c: era === 3 ? '#8a7a58' : undefined, fade: 0.86 }); else paving(1.42, era);
  if (back && tech.nursery) nursery(-1.4, -0.75, -3, -1.75);
  if (back) pier(era, o, back);
  const a = back ? -1.45 : 0.5, e = back ? -0.5 : 1.45, quay = () => {
    if (era < 4) { boards(-1.45, 1.45, a, e, z, 'x'); if (!back) for (const x of [-1.38, -0.93, 0.93, 1.38]) pile(x, e + 0.04, z + 5, 3.4, LOGS, -2); }
    else { slab(-1.45, 1.45, a, e, z, S); const M = face('L', -1.45, 1.45, e), N = face('R', a, e, 1.45); stones(M, 0, M.len, 0, z, { row: 4 }); stones(N, 0, N.len, 0, z, { row: 4 }); if (!back) for (const x of [-1.36, -0.93, 0.93, 1.36]) pillar(x, e + 0.04, z + 5, S, -2); }
  };
  quay();
  if (back) { crane(1.26, -1.16, -1, era); if (tech.nets) netRack(0.5, 1.12, -0.62, z); }
  const y0 = back ? -0.22 : -1.28; [canoeShed, netLoft, twinArches, lighthouse][era - 2](o, era, y0);
  if (era === 3 && !o.b.icon) standard(back ? 0.82 : -1.48, back ? -0.3 : 0.2, 38, o, false, 9, 18);   // no chão, entre a casa e o guindaste
  if (back) goods(1.04, 0, 0, era);
  else {
    if (era === 5) goods(1.12, -0.48, 0, era); else goods(1.0, -0.9, 0, era);   // na V, longe da porta do farol
    crane(-1.14, 0.94, 1, era); if (tech.nets) netRack(0.74, 1.36, 0.96, z);
    pier(era, o, back); if (tech.nursery) nursery(0.75, 1.4, 1.75, 3);
  }
}
function goods(x, y, h, era) { barrel(x + 0.28, y - 0.12, 0.72); crate(x - 0.05, y + 0.14, 0.24, 8, h); crate(x + 0.24, y + 0.2, 0.2, 6, h, '#a5774a'); if (era < 4) sackAt(x + 0.16, y + 0.66, 0.72); else barrel(x + 0.14, y + 0.66, 0.7); }

// II: abrigo de tábuas com a boca aberta e a canoa saindo
function canoeShed({ b, team, dark }, era, y0) {
  const x0 = -1.02, x1 = 0.34, y1 = y0 + 1.22, h = 20, H = 22; front(b, x0, y0, x1, y1, h);
  const [L, Rr] = body(x0, x1, y0, y1, 0, h, PLANK, M => planks(M, 0, h, 4)), m = L.len / 2;
  for (const t of [0.3, 0.7]) windowAt(Rr, Rr.len * t, 5, 7.5, 13.5, { frame: BEAM, tip: 0.5 });
  for (const [x, y] of [[x1, y0], [x0, y1], [x1, y1]]) beam([P(x, y, 0), P(x, y, h)], 2.4, BOARD);
  shape(arch(L, m, 27, 0, 18.4, 0.5), BEAM, null, 1.5); shape(arch(L, m, 23, 0, 16.4, 0.5), '#2b1a16', () => { const p = L(m, 2); oval(p[0], p[1], 15, 6, 'rgba(190,130,70,.3)'); }, 1);
  const rf = gableRoof({ axis: 'y', a0: y0, a1: y1, b0: x0, b1: x1, h, H, over: 0.13, sag: 1.8, up: 2.6, c: roofOf(2), thick: 2.8, board: BOARD, kind: roofKind,
    gable: gableOf(2, h, H, 28, G => { fishSign(G, -2.6, h + 7.2, team); }) });
  crest(rf, 2, team);
  // a canoa: o fundo dela só aparece pela boca do abrigo; o que está fora, da soleira para a frente
  const clip = pts => { ctx.save(); trace(pts); ctx.clip(); canoe((x0 + x1) / 2, y1 + 0.2); ctx.restore(); };
  clip(arch(L, m, 23, 0, 16.4, 0.5)); clip([L(-40, 1), L(L.len + 40, 1), L(L.len + 40, -60), L(-40, -60)]);
}
// Placa redonda com o peixe, na cor do time
function fishSign(G, s, y, team) {
  const p = G(s, y); oval(p[0], p[1], 5.2, 5.2, BEAM, 1.3); oval(p[0], p[1], 4.1, 4.1, team, 0.6);
  const q = (a, c) => G(s + a, y + c); shape([q(-2.8, 0), q(-1, 1.5), q(1.2, 0.3), q(2.8, 1.4), q(2.8, -1.4), q(1.2, -0.3), q(-1, -1.5)], '#f3ead2', null, 0.6);
}
// III: enxaimel sobre pedra, porta no meio e a janela do sótão por cima
function netLoft({ b, team }, era, y0) {
  const x0 = -1.24, x1 = 0.5, y1 = y0 + 1.12, h = 26, H = 20, xm = (x0 + x1) / 2; front(b, x0, y0, x1, y1, h);
  const [L, Rr] = body(x0, x1, y0, y1, 0, h, PLASTER, M => dress(M, h, 3, M.side === 'L' ? 5 : 3)), m = L.len / 2, g = glassOf(3);
  windowAt(Rr, Rr.len / 2, 6, 9, 17, g); for (const k of [-1, 1]) windowAt(L, m + k * 12.5 * 1.98, 5.4, 9, 15.4, g);
  door(L, m, 10, 14, { trim: team });
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H, over: 0.13, sag: 1.3, up: 1.8, c: roofOf(3), thick: 2.7, board: BEAM, kind: roofKind, gable: gableOf(3, h, H, 22) }); crest(rf, 3, team);
  // sótão: corpo que nasce na parede da frente, com janela
  const w = 0.3, yf = y1 + 0.1, l0 = 19, l1 = 35, D = body(xm - w, xm + w, y1 - 0.34, yf, l0, l1, PLASTER, M => { const c = tone(BEAM, 1.1); for (const s of [0, M.len]) beam([M(s, l0), M(s, l1)], 1.8, c); beam([M(0, l0 + 0.8), M(M.len, l0 + 0.8)], 2, c); beam([M(0, l1 - 0.8), M(M.len, l1 - 0.8)], 1.8, c); }, 3)[0];
  windowAt(D, D.len / 2, 7, l0 + 4, l1 - 3.4, g);
  const r2 = gableRoof({ axis: 'y', a0: y1 - 0.3, a1: yf, b0: xm - w, b1: xm + w, h: l1, H: 11, over: 0.08, sag: 0.2, up: 0.4, into: rf.at, c: roofOf(3), thick: 2.2, board: BEAM, kind: { size: 5, row: 4.2 }, gable: { c: PLASTER, paint: G => beam([G(0, l1), G(0, l1 + 11)], 1.6, BEAM) } }); ridge(r2, tone(roofOf(3), 1.14), 2);
}
// IV: armazém de pedra com dois portões em arco e o estandarte entre eles
function twinArches({ b, team, dark, clock }, era, y0) {
  const S = GRAY, F = tone(S, 1.17), x0 = -1.26, x1 = 0.52, y1 = y0 + 1.14, h = 33, H = 21; front(b, x0, y0, x1, y1, h);
  const [L, Rr] = body(x0, x1, y0, y1, 0, h, S, M => { stones(M, 0, M.len, 0, h); pen([M(0, 23), M(M.len, 23)], F, 1.8); }, 6), m = L.len / 2;
  for (const t of [0.28, 0.72]) windowAt(Rr, Rr.len * t, 5, 9, 18, { frame: F }); 
  for (const k of [-1, 1]) gateAt(L, m + k * 16.6, 13, 17, { stone: S, wood: '#7d4a2a' });
  cloth(L, m, 21, 7, 14.5, team, dark);
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H, over: 0.12, sag: 1, up: 1.4, c: SLATE, thick: 2.7, board: boardOf(4), kind: roofKind, gable: gableOf(4, h, H, 22, G => windowAt(G, 0, 4.4, h + 4, h + 10, { frame: F })) }); crest(rf, 4, team);
}
// V: casa do porto com friso dourado e o farol encostado no oitão
function lighthouse({ b, team, dark, clock }, era, y0) {
  const S = stoneOf(5), F = tone(S, 1.2), x0 = -1.3, x1 = 0.3, y1 = y0 + 1.1, h = 37, H = 19; front(b, x0, y0, x1, y1, h);
  const [L, Rr] = body(x0, x1, y0, y1, 0, h, S, M => { stones(M, 0, M.len, 0, h); pen([M(0, 22), M(M.len, 22)], GOLD, 1.6); }, 6), m = L.len / 2;
  gateAt(L, m, 10.6, 15.6, { stone: S, wood: '#7d4a2a', trim: GOLD }); for (const k of [-1, 1]) windowAt(L, m + k * 17.4, 7, 7, 17.6, { frame: F, glass: '#3a5fa6' });
  const rf = gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H, over: 0.1, sag: 0.8, up: 1, c: SLATE, thick: 2.7, board: boardOf(5), kind: roofKind, gable: gableOf(5, h, H, 20) }); crest(rf, 5, team);
  const x = x1 + 0.2, y = (y0 + y1) / 2 + 0.04, r = 0.3, T = 70;
  const M = lathe(x, y, [[0, r + 0.06], [5, r + 0.01], [T * 0.5, r - 0.03], [T, r - 0.05]], S, M => { stones(M, -M.a, M.a, 0, T); ring(M, 5, F, 2.2); ring(M, 40, GOLD, 1.6); under(M, -M.a, M.a, T, 6, 0.36); });
  door(M, M.at('R') * 0.6, 7, 12); windowAt(M, 0, 4.4, 26, 34, { frame: F, glass: '#3a5fa6' }); cloth(M, 0, 63, 7, 16, team, dark, true);
  lathe(x, y, [[T - 3, r - 0.05], [T, r + 0.06], [T + 3, r + 0.07]], F, null, 1.6); lid(x, y, r + 0.05, T + 3, tone(S, 0.8), 1.2);
  const K = lathe(x, y, [[T + 3, 0.19], [T + 16, 0.19]], '#ffdf8a', M => { const [a, c] = M(0, T + 9); oval(a, c, 5, 5.6, '#fff6d2'); for (const s of [-8, -4, 0, 4, 8]) pen([M(s, T), M(s, T + 17)], '#6b5a3a', 1.1); }, 1.6);
  const p = cone(x, y, 0.22, T + 18, 15, SLATE, { size: 4.4, row: 3.8, rim: GOLD, prof: [[T + 15, 0.29], [T + 22, 0.24], [T + 28, 0.12], [T + 33, 0.012]] });
  pennant([p[0], p[1] + 1], 12, 15, team, dark, true, clock);
}

// ================================================================ POSTO AVANÇADO
const E = 1.38;   // beira do pátio
// Cercas do pátio. `fore` = os dois lados da frente (desenhados por último); a entrada fica no meio da face da esquerda
function yard(era, fore, stock, team) {
  const gap = 0.32;
  if (stock && era < 4) {
    const run = (side, a0, a1, at) => { const n = Math.round((a1 - a0) / 0.125); for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), h = 17 + (i % 2 ? 1 : 0); side === 'L' ? stake(a, at, h, 2.5) : stake(at, a, h, 2.5); } const M = side === 'L' ? (a, h) => P(a, at, h) : (a, h) => P(at, a, h); for (const h of [5, 11]) pen([M(a0, h - 1), M(a1, h - 1)], '#dcc590', 1.2); };
    if (!fore) { run('L', -E, E, -E); run('R', -E, E, -E); return; }
    run('R', -E, E, E); run('L', -E, -gap - 0.12, E); gatePosts(gap, 25, era, team); run('L', gap + 0.12, E, E); return;
  }
  if (era >= 4) { stoneYard(era, fore, stock, team, gap); return; }
  const c = era === 2 ? LOGS : PLANK, low = (side, a0, a1, at) => {
    const M = (a, h) => side === 'L' ? P(a, at, h) : P(at, a, h), n = Math.max(1, Math.round((a1 - a0) / 0.42));
    for (const h of [3, 7]) beam([M(a0, h), M(a1, h)], 1.7, tone(c, 1.12)); for (let i = 0; i <= n; i++) beam([M(lerp(a0, a1, i / n), 0), M(lerp(a0, a1, i / n), 9.4)], 2.4, c);
  };
  if (!fore) { low('L', -E, E, -E); low('R', -E, E, -E); return; }
  low('R', -E, E, E); low('L', -E, -gap, E); gatePosts(gap, 15, era, team); low('L', gap, E, E);
}
// Muro de pedra: cada lance morre num pilarete de quina, então nunca há emenda de muro com muro
function stoneYard(era, fore, stock, team, gap) {
  const S = stoneOf(era), t = stock ? 0.2 : 0.12, q = stock ? 0.15 : 0.11, c = E - t / 2, h = stock ? 14 : 6, e = c - q, g = gap + 0.09;
  const post = (x, y) => { const k = stock ? 23 : 10; block(x - q, y - q, 2 * q, 2 * q, 0, k, S); if (stock) stones(face('L', x - q, x + q, y + q), 0, 2 * q * 35, 0, k, { row: 5, block: 8 }); block(x - q - 0.025, y - q - 0.025, 2 * q + 0.05, 2 * q + 0.05, k, 2, tone(S, 1.14)); };
  const run = (side, a0, a1, at) => {
    if (stock) { rampart(side, a0, a1, at + t / 2, t, h, S, { mh: 5, step: 0.32, edge: at < 0 ? 'far' : 'near' }); return; }
    const w = a1 - a0, u = t + 0.04; side === 'L' ? block(a0, at - t / 2, w, t, 0, h, S) : block(at - t / 2, a0, t, w, 0, h, S); side === 'L' ? block(a0, at - u / 2, w, u, h, 1.8, tone(S, 1.14)) : block(at - u / 2, a0, u, w, h, 1.8, tone(S, 1.14));
  };
  if (!fore) { post(-c, -c); run('L', -e, e, -c); run('R', -e, e, -c); return; }
  post(c, -c); post(-c, c); run('R', -e, e, c); run('L', -e, -g, c); gatePosts(gap, stock ? 25 : 15, era, team); run('L', gap + (stock ? 0.12 : 0.1), e, c); post(c, c);
}
function gatePosts(g, h, era, team) {
  const S = stoneOf(era);
  for (const x of [-g, g]) {
    if (era < 4) { beam([P(x, E, 0), P(x, E, h)], 3.6, LOGS); const p = P(x, E, h); oval(p[0], p[1], 2.2, 1.5, tone(LOGS, 1.35), 1.1); }
    else { const c = E - (h > 20 ? 0.1 : 0.06), q = h > 20 ? 0.12 : 0.1; block(x - q, c - q, 2 * q, 2 * q, 0, h, S); block(x - q - 0.02, c - q - 0.02, 2 * q + 0.04, 2 * q + 0.04, h, 2, tone(S, 1.14)); const p = P(x, c, h + 4.4); ball(p, 2, era === 5 ? GOLD : '#c6ccd3'); }
  }
  if (h > 20 && era < 4) { beam([P(-g - 0.1, E, h - 3), P(g + 0.1, E, h - 3)], 3, tone(LOGS, 1.1)); }
}
// Depósito aberto: quatro esteios, telhado e a carga dentro
function store(x0, y0, era) {
  const w = 0.78, d = 0.72, h = 17, c = era < 4 ? LOGS : tone(stoneOf(era), 1.05), x1 = x0 + w, y1 = y0 + d;
  const leg = (x, y) => era < 4 ? beam([P(x, y, 0), P(x, y, h)], 2.6, c) : lathe(x, y, [[0, 0.06], [2, 0.045], [h - 2, 0.04], [h, 0.06]], c, null, 1.4);
  leg(x1, y0); leg(x0, y1); barrel(x0 + 0.2, y0 + 0.24, 0.72); crate(x0 + 0.38, y0 + 0.1, 0.26, 8); crate(x0 + 0.42, y0 + 0.14, 0.18, 6, 8); sackAt(x0 + 0.26, y0 + 0.6, 0.72); sackAt(x0 + 0.52, y0 + 0.6, 0.72);
  leg(x1, y1);   // antes do telhado: o beiral passa na frente do alto dele
  gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h, H: 12, over: 0.1, sag: 0.8, up: 1, c: roofOf(era), thick: 2.4, board: boardOf(era), kind: { size: 5, row: 4.2 }, gable: { c: wallOf(era), paint: G => { if (era === 2) for (let s = -14; s <= 14; s += 4) pen([G(s, h - 2), G(s, h + 12)], 'rgba(44,22,12,.5)', 0.8); } } });
}
function well(x, y, era) {
  const S = era < 4 ? WARM : stoneOf(era);
  lathe(x, y, [[0, 0.18], [7, 0.17]], S, M => stones(M, -M.a, M.a, 0, 7, { row: 3.4, block: 5 }), 1.7); lid(x, y, 0.17, 7, tone(S, 1.15), 1.3); lid(x, y, 0.12, 7, '#20303c', 0.9);
  for (const k of [-1, 1]) beam([P(x + k * 0.15, y - k * 0.15, 6), P(x + k * 0.15, y - k * 0.15, 18)], 2, BEAM);
  beam([P(x - 0.15, y + 0.15, 15), P(x + 0.15, y - 0.15, 15)], 1.7, LOGS); pen([P(x, y, 15), P(x, y, 9)], '#e0cfa4', 1);
  const q = P(x, y, 9); shape([[q[0] - 2.2, q[1] - 3], [q[0] + 2.2, q[1] - 3], [q[0] + 1.6, q[1] + 1], [q[0] - 1.6, q[1] + 1]], '#a5774a', null, 1.2);
}
function outpost(o, era, stock) {
  if (era === 2) soil(1.5, { fade: 0.86 }); else if (era === 3) soil(1.5, { c: '#8a7a58', fade: 0.86 }); else paving(1.4, era);
  yard(era, false, stock, o.team);
  [logHall, porchHall, stoneHall, manorHall][era - 2](o, era);
  store(0.5, -1.1, era);
  if (era > 2 || o.b.icon) standard(-1.18, 0.86, [54, 58, 62, 66][era - 2], o, era === 5);
  if (era < 4) { for (const [d, k] of [[0, 2], [0.14, 2], [0.07, 5.2]]) log(P(-1.16, 0.28 + d, k), P(-0.8, 0.28 + d, k), 2); } else { bush(...P(-1.14, 0.3), 3.4); bush(...P(-1.14, 0.56), 2.8, '#5d8a3c'); }
  well(0.98, 0.44, era); crate(0.72, 0.92, 0.24, 8); sackAt(1.12, 1.02, 0.72);
  yard(era, true, stock, o.team);
}
const HX0 = -1.16, HX1 = 0.16, HY0 = -1.12, HY1 = -0.12;
// II: cabana de toras com as pontas cruzadas
function logHall({ b, team, dark, clock }) {
  const h = 24, H = 19; front(b, HX0, HY0, HX1, HY1, h);
  const [L, Rr] = body(HX0, HX1, HY0, HY1, 0, h, LOGS, M => { for (let y = 0; y < h; y += 4) { pen([M(0, y), M(M.len, y)], 'rgba(36,18,10,.7)', 1); pen([M(0, y + 2.7), M(M.len, y + 2.7)], 'rgba(255,226,176,.28)', 1.2); } }, 6), m = L.len / 2;
  for (const [x, y] of [[HX0, HY1], [HX1, HY1], [HX1, HY0]]) for (let k = 2; k < h - 1; k += 4) { const p = P(x, y, k); oval(p[0], p[1], 2, 2.1, '#d9b27c', 1.1); oval(p[0], p[1], 0.8, 0.9, '#a97c4c'); }
  windowAt(Rr, Rr.len / 2, 5.6, 7, 13.6, { frame: BEAM, tip: 0.5 }); door(L, m, 10, 13.4); for (const k of [-1, 1]) windowAt(L, m + k * 15, 4.8, 6.6, 12.6, { frame: BEAM, tip: 0.5, cross: false });
  const rf = gableRoof({ a0: HX0, a1: HX1, b0: HY0, b1: HY1, h, H, over: 0.13, sag: 1.8, up: 2.6, c: roofOf(2), thick: 2.8, board: BOARD, kind: roofKind, gable: gableOf(2, h, H, 20) }); crest(rf, 2, team);
  if (!b.icon) pennant([rf.ridge[6][0], rf.ridge[6][1]], 13, 16, team, dark, false, clock);
}
// III: casa de enxaimel com varanda de esteios
function porchHall({ b, team }) {
  const h = 29, H = 19, xm = (HX0 + HX1) / 2; front(b, HX0, HY0, HX1, HY1, h);
  const [L, Rr] = body(HX0, HX1, HY0, HY1, 0, h, PLASTER, M => dress(M, h, 3, M.side === 'L' ? 5 : 3)), m = L.len / 2, g = glassOf(3);
  windowAt(Rr, Rr.len / 2, 6, 9, 17, g); for (const k of [-1, 1]) windowAt(L, m + k * L.len * 0.4, 5, 9, 15.4, { ...g, cross: false }); door(L, m - 2.6, 9, 13.6, { trim: team });   // um pouco para o lado de quem olha: no meio do vão da varanda
  const rf = gableRoof({ a0: HX0, a1: HX1, b0: HY0, b1: HY1, h, H, over: 0.12, sag: 1.3, up: 1.8, c: roofOf(3), thick: 2.7, board: BEAM, kind: roofKind, gable: gableOf(3, h, H, 20) }); crest(rf, 3, team);
  const w = 0.36, y = HY1 + 0.2, t = 25; for (const x of [xm - w, xm + w]) beam([P(x, y, 0), P(x, y, t)], 2.6, BEAM); beam([P(xm - w - 0.04, y, t), P(xm + w + 0.04, y, t)], 2.6, BEAM);
  const r2 = gableRoof({ axis: 'y', a0: HY1, a1: y, b0: xm - w, b1: xm + w, h: t + 1, H: 12, over: 0.07, sag: 0.2, up: 0.4, into: rf.at, c: roofOf(3), thick: 2.2, board: BEAM, kind: { size: 5, row: 4.2 }, gable: { c: PLASTER } }); ridge(r2, tone(roofOf(3), 1.14), 2);
}
// IV: casa de pedra com chaminé no oitão de trás
function stoneHall({ b, team }) {
  const S = GRAY, F = tone(S, 1.17), h = 31, H = 20; front(b, HX0, HY0, HX1, HY1, h);
  const [L, Rr] = body(HX0, HX1, HY0, HY1, 0, h, S, M => stones(M, 0, M.len, 0, h), 6), m = L.len / 2;
  windowAt(Rr, Rr.len * 0.62, 5.4, 9, 19, { frame: F }); gateAt(L, m, 10, 14.6, { stone: S, wood: '#7d4a2a' }); for (const k of [-1, 1]) windowAt(L, m + k * 15.6, 4.6, 8, 16.4, { frame: F });
  const rf = gableRoof({ a0: HX0, a1: HX1, b0: HY0, b1: HY1, h, H, over: 0.12, sag: 1, up: 1.4, c: SLATE, thick: 2.7, board: BEAM, kind: roofKind, gable: gableOf(4, h, H, 20) }); crest(rf, 4, team);
  const cx = HX0 + 0.34, cy = (HY0 + HY1) / 2 + 0.16; lathe(cx, cy, [[h + 11, 0.1], [h + 27, 0.09], [h + 28, 0.125], [h + 31, 0.12]], S, K => stones(K, -K.a, K.a, h + 10, h + 31, { row: 3.4, block: 5 }), 1.6); lid(cx, cy, 0.075, h + 31, '#2a1a1c', 0.9);
}
// V: solar de dois andares com oitão central
function manorHall({ b, team }) {
  const S = stoneOf(5), F = tone(S, 1.2), h = 40, H = 19, xm = (HX0 + HX1) / 2; front(b, HX0, HY0, HX1, HY1, h);
  const [L, Rr] = body(HX0, HX1, HY0, HY1, 0, h, S, M => { stones(M, 0, M.len, 0, h); pen([M(0, 21), M(M.len, 21)], GOLD, 1.5); }, 6), m = L.len / 2, g = { frame: F, glass: '#3a5fa6' };
  for (const y of [7, 24]) { windowAt(Rr, Rr.len / 2, 5.4, y, y + 9, g); for (const k of [-1, 1]) windowAt(L, m + k * 17.4, 4.8, y, y + 8.4, g); }
  const rf = gableRoof({ a0: HX0, a1: HX1, b0: HY0, b1: HY1, h, H, over: 0.11, sag: 0.8, up: 1, c: SLATE, thick: 2.7, board: boardOf(5), kind: roofKind, gable: gableOf(5, h, H, 20) }); crest(rf, 5, team);
  // corpo central: avança da parede, com a porta embaixo e a janela em cima
  const w = 0.3, y = HY1 + 0.14, C = body(xm - w, xm + w, HY1, y, 0, h + 2, S, M => { stones(M, 0, M.len, 0, h + 2); pen([M(0, 21), M(M.len, 21)], GOLD, 1.5); }, 4)[0];
  gateAt(C, C.len / 2, 9, 14, { stone: S, wood: '#7d4a2a', trim: GOLD }); windowAt(C, C.len / 2, 6, 25, 35, g);
  const r2 = gableRoof({ axis: 'y', a0: HY1, a1: y, b0: xm - w, b1: xm + w, h: h + 2, H: 12, over: 0.08, sag: 0.2, up: 0.4, into: rf.at, c: SLATE, thick: 2.2, board: F, kind: { size: 5, row: 4.2 }, gable: { c: S } }); ridge(r2, tone(SLATE, 1.2), 2); ball([r2.tip[0], r2.tip[1] - 1.4], 1.7);
}
