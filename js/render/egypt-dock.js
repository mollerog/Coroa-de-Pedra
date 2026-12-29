// Porto do Nilo (a Doca do Egito), lote 3x3, Eras II a V. CANDIDATO: aguarda aprovação, ainda não ligado ao jogo.
// Casa em terra, cais na beira e píer sobre a água, como a Doca medieval (o píer aponta para a água de verdade).
// II casa de barcos de tijolo cru · III armazém com quarto no terraço · IV armazém de pedra com dois portões e escada no cais
// V casa do porto com a torre de sinal (braseiro)
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, cornice, door, win, jar, hang, mast, sunDisc, royalTiles } from './egypt-homes.js';
import { boards, slab, pile, pillar, netRack, nursery } from './shore-art.js';
import { crate, sackAt } from './homes-art.js';

const { scene, P: Q, shape, pen, beam, oval, tone, trace, lathe, lid, soil, pad, standard, pennant, campfire, under, lerp, EDGE_PX } = K;
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', DARK = '#2a1a10', PALM = '#8a6236', PLANKS = '#b98d52', REED = '#c3ad55', ROPE = '#e0cfa4';
const Z = 4;   // altura do cais
const front = (b, x0, y0, x1, y1, h) => { if (dr.track.boxes) dr.track.boxes.push([b.x + 1.5 + x0, b.y + 1.5 + y0, x1 - x0, y1 - y0, h, 0]); };

// faixas pintadas no pé da parede (IV e V)
const bands = (era, M, len) => { if (era >= 4) for (const [h0, c] of [[2.6, RED], [5.6, TEAL], ...(era === 5 ? [[8.6, GOLD]] : [])]) shape([M(0, h0), M(len, h0), M(len, h0 + 2.4), M(0, h0 + 2.4)], c, null, .8); };
function block(x0, x1, y0, y1, h0, h, m, era, { b = .035, band = h0 === 0, paint } = {}) {
  const F = frustum(x0, x1, y0, y1, h0, h, b, m.wall, { courses: true, brick: era < 4, paint: (M, len, side) => { if (band) bands(era, M, len); under(M, 0, len, h, 4, .18); paint && paint(M, len, side); } });
  cornice(x0 + b, x1 - b, y0 + b, y1 - b, h, m, { d: 5, o: .05, gold: era === 5, ring: true, slim: true });
  return { ...F, len: (x1 - x0) * EDGE_PX, deep: (y1 - y0) * EDGE_PX, top: h + 5 };
}
// barco de papiro em terra: feixes amarrados, proa e popa erguidas (a proa para quem olha)
function skiff(x, y, k = 1) {
  const P = (a, b, h) => Q(x + a * k, y + b * k, h * k), n = 12, wide = t => .14 * Math.sin(Math.PI * t) ** .7, up = t => 5 + 11 * Math.abs(2 * t - 1) ** 3, low = t => .6 + 11 * (2 * t - 1) ** 6;
  const near_ = [], far = [], keel = [];
  for (let i = 0; i <= n; i++) { const t = i / n, v = (t - .5) * .95; near_.push(P(wide(t), v, up(t))); far.unshift(P(-wide(t), v, up(t))); keel.unshift(P(wide(t) * .45, v * .92, low(t))); }
  shape(near_.concat(keel), REED, () => { for (const d of [2.2, 4.4]) pen(near_.map(p => [p[0], p[1] + d * k]), 'rgba(92,72,22,.6)', .9); }, 1.8);
  shape(near_.concat(far), tone(REED, .55), () => { for (const t of [.34, .66]) beam([P(-wide(t), (t - .5) * .95, up(t)), P(wide(t), (t - .5) * .95, up(t))], 1.8, PLANKS); }, 1.4);
  for (const t of [.2, .4, .6, .8]) { const v = (t - .5) * .95; pen([P(wide(t), v, up(t)), P(wide(t) * .45, v * .92, low(t))], '#7a3b22', 1.5); }
  for (const t of [0, 1]) { const v = (t - .5) * .95; beam([P(0, v, up(t) - 2), P(0, v * 1.08, up(t) + 3)], 2.4, tone(REED, 1.1)); }
}
// feixes de papiro em pé, amarrados
function sheaf(x, y, k = 1) {
  const [a, b] = Q(x, y);
  for (const [dx, h] of [[-4, 17], [-1.4, 20], [1.4, 19], [4, 16]]) { beam([[a + dx * k * .5, b], [a + dx * k, b - h * k]], 1.6, '#8f9a46'); oval(a + dx * k, b - (h + 1.6) * k, 2.2 * k, 2.6 * k, '#cdbb62', 1); }
  beam([[a - 3.4 * k, b - 7 * k], [a + 3.4 * k, b - 7 * k]], 1.6, RED);
}
// cabeço de amarração, baixo, com o rolo de corda no pé
function bollard(x, y, era) {
  const [a, b] = Q(x, y, Z); oval(a, b, 6, 3.2, '#b99b62', 1.2); oval(a, b, 3.6, 1.9, '#8a6f40', .8);
  lathe(x, y, [[Z, .055], [Z + 4.5, .045], [Z + 6, .065]], era < 4 ? PALM : '#a98a5c', null, 1.3); lid(x, y, .065, Z + 6, era < 4 ? tone(PALM, 1.35) : '#cdb182', 1);
}
function pier(o, era, m, back) {
  const w = .42, a = back ? -3.2 : 1.45, e = back ? -1.45 : 3.2, h = era >= 4 ? 5 : 4, wood = era < 4, g = w + .05, foot = -4;
  const ys = [.1, .5, .95].map(t => lerp(back ? e : a, back ? a : e, t)).sort((p, q) => p - q);
  const put = (x, y, up) => { const q = Q(x, y, foot); oval(q[0], q[1], wood ? 4.6 : 6, wood ? 2 : 2.8, 'rgba(210,236,244,.45)'); wood ? pile(x, y, h + up, 3.8, PALM, foot) : pillar(x, y, h + up, m.low, foot); };
  for (const y of ys) put(-g, y, 7);
  if (wood) boards(-w, w, a, e, h, 'y', PLANKS); else slab(-w, w, a, e, h, m.low);
  for (const y of ys) {
    const tip = y === ys[back ? 0 : 2]; put(g, y, tip && era === 2 ? 11 : 7);
    if (tip && era === 2) pennant(Q(g, y, h + 11), 13, 15, o.team, o.dark, false, o.clock);
  }
}
function quay(era, m, back) {
  const a = back ? -1.45 : .5, e = back ? -.5 : 1.45;
  if (era < 4) {   // II terra apiloada com a borda de estacas; III muro de tijolo
    if (era === 2) boards(-1.45, 1.45, a, e, Z, 'x', PLANKS);
    else { frustum(-1.45, 1.45, a, e, 0, Z, 0, m.low, { courses: true, brick: true, tc: tone(m.floor, 1) }); for (let x = -1.16; x < 1.4; x += .29) pen([Q(x, a + .04, Z), Q(x, e - .04, Z)], 'rgba(96,66,30,.35)', .9); }
    if (!back) for (const x of [-1.38, -.93, .93, 1.38]) pile(x, e + .04, Z + 5, 3.6, PALM, -2);
    return;
  }
  slab(-1.45, 1.45, a, e, Z, m.low);
  if (back) return;
  for (const x of [-1.36, 1.36]) pillar(x, e + .04, Z + 5, m.low, -2);
  // escada do cais descendo para a água, dos dois lados do píer
  for (const s of [-1, 1]) for (const [i, h] of [[0, 2.4], [1, .6]]) { const x0 = s < 0 ? -1.2 : .6; frustum(x0, x0 + .6, e + i * .13, e + (i + 1) * .13, -3, h, 0, m.low, { tc: m.trim, w: 1.2 }); }
}
function goods(x, y, era, amph = true) {
  if (amph) for (const [dx, dy, k] of [[0, 0, 1.05], [.2, -.06, .9], [.12, .18, 1]]) jar(x + dx, y + dy, k);
  crate(x - .1, y + .3, .22, 8); sackAt(x + .24, y + .44, .7);
}

// II: casa de barcos de tijolo cru, o vão largo com o barco saindo
function boathouse(o, m, y0) {
  const x0 = -1.15, x1 = .4, y1 = y0 + 1.05, h = 24; front(o.b, x0, y0, x1, y1, h);
  const F = block(x0, x1, y0, y1, 0, h, m, 2), s = F.len / 2, bay = (w, t, c, lw) => shape([F.L(s - w, 0), F.L(s + w, 0), F.L(s + w, t), F.L(s - w, t)], c, null, lw);
  for (const t of [.3, .7]) win(F.R, F.deep * t, 9, m, 5, 7);
  bay(17, 19.5, m.trim, 1.5); bay(14, 17, DARK, 1.2); beam([F.L(s - 17, 18), F.L(s + 17, 18)], 2.6, PALM);
  const xm = (x0 + x1) / 2, clip = pts => { dr.ctx.save(); trace(pts); dr.ctx.clip(); skiff(xm, y1 + .16); dr.ctx.restore(); };
  clip([F.L(s - 14, 0), F.L(s + 14, 0), F.L(s + 14, 17), F.L(s - 14, 17)]); clip([F.L(-40, .6), F.L(F.len + 40, .6), F.L(F.len + 40, -60), F.L(-40, -60)]);
  for (const x of [x0 + .45, x0 + .85]) sheafRoof(x, y0 + .55, F.top);
}
// feixes de papiro deitados no terraço (secando)
function sheafRoof(x, y, h) { for (const [d, k] of [[0, 1.6], [.1, 1.6], [.05, 3.8]]) { beam([Q(x - .16, y + d, h + k), Q(x + .2, y + d, h + k)], 2.4, REED); beam([Q(x + .02, y + d, h + k - 1.4), Q(x + .02, y + d, h + k + 1.4)], 1, RED); } }
// III: armazém de tijolo com uma ala alta (celeiro) à esquerda e a porta no corpo baixo
function warehouse(o, m, y0) {
  const x0 = -1.22, xm = -.58, x1 = .45, y1 = y0 + 1.1, h = 29; front(o.b, x0, y0, x1, y1, 42);
  const A = block(x0, xm, y0, y1, 0, 42, m, 3);
  win(A.L, A.len / 2, 27, m, 6, 9);
  const F = block(xm, x1, y0, y1, 0, h, m, 3), s = F.len / 2;
  for (const t of [.3, .7]) win(F.R, F.deep * t, 12, m);
  door(F.L, s - 1.2, 12, 17, m, { small: true });
  for (const [dx, dy] of [[.34, .5], [.58, .56], [.44, .76]]) roofJar(xm + dx, y0 + dy, F.top);
}
function roofJar(x, y, h) { const [a, b] = Q(x, y, h); shape([[a - 2, b - 9], [a + 2, b - 9], [a + 4.4, b - 5], [a + 2.6, b], [a - 2.6, b], [a - 4.4, b - 5]], '#b06a3e', () => pen([[a - 5, b - 5], [a + 5, b - 5]], '#efe6cc', 1.2), 1.3); oval(a, b - 9.4, 2.6, 1.3, '#4a2a18', 1); }
// IV: armazém de pedra, duas torres baixas com porta e o corpo do meio com o pano do time
function doubleStore(o, m, y0) {
  const x0 = -1.3, a = -.66, c = -.08, x1 = .56, y1 = y0 + 1.12; front(o.b, x0, y0, x1, y1, 46);
  const tower = (p, q) => { const F = block(p, q, y0, y1, 0, 46, m, 4); door(F.L, F.len / 2 - 1, 11, 17, m, { small: true }); win(F.L, F.len / 2 - 1, 32, m, 5, 7); return F; };
  tower(x0, a);
  const F = block(a, c, y0, y1, 0, 33, m, 4); hang(F.L, F.len / 2, 29, 9, 20, { c: o.team, d: o.dark }, false);
  const R = tower(c, x1); for (const t of [.3, .7]) win(R.R, R.deep * t, 24, m, 6, 9);
}
// V: casa do porto (ala alta, corpo com o disco solar) e a torre de sinal com o braseiro
function harbour(o, m, y0) {
  const team = { c: o.team, d: o.dark }, x0 = -1.34, xm = -.78, x1 = .24, y1 = y0 + 1.08, h = 39; front(o.b, x0, y0, x1, y1, 52);
  const A = block(x0, xm, y0, y1, 0, 52, m, 5); win(A.L, A.len / 2 - 1, 18, m, 6, 10); win(A.L, A.len / 2 - 1, 36, m, 6, 9);
  const F = block(xm, x1, y0, y1, 0, h, m, 5), s = F.len / 2;
  door(F.L, s - 1.2, 13, 18, m, { small: true }); sunDisc(F.L, s - 1.2, 33, .5);
  const tx0 = .32, tx1 = 1.02, ty0 = y0 + .3, ty1 = y0 + 1, T = 72, b = .09; front(o.b, tx0, ty0, tx1, ty1, T);
  const K2 = frustum(tx0, tx1, ty0, ty1, 0, T, b, m.wall, { courses: true, paint: (M, len) => { bands(5, M, len); under(M, 0, len, T, 4, .2); } });
  const tl = (tx1 - tx0) * EDGE_PX;
  door(K2.L, tl / 2 - 1, 8, 13, m, { small: true }); win(K2.R, (ty1 - ty0) * EDGE_PX / 2, 42, m, 5, 9);
  hang(K2.L, tl / 2, 60, 8, 22, team, true);
  cornice(tx0 + b, tx1 - b, ty0 + b, ty1 - b, T, m, { d: 6, o: .06, gold: true, ring: true, slim: true });
  // braseiro de bronze no alto
  const cx = (tx0 + tx1) / 2, cy = (ty0 + ty1) / 2;
  lathe(cx, cy, [[T + 6, .08], [T + 9, .07], [T + 14, .17]], '#c8862f', null, 1.6); lid(cx, cy, .17, T + 14, '#4a2a18', 1.2); campfire(Q(cx, cy, T + 14), .8);
}

function port(o, era, back, tech) {
  const m = mats(era), y0 = back ? -.24 : -1.3, w = { team: o.team, dark: o.dark };
  soil(1.42, { c: '#9c7747', fade: .86 });
  if (era >= 4) pad(1.42, m.floor, .1, 1.5);
  if (era === 5) royalTiles(1.42, .1, m.floor);
  if (back && tech.nursery) nursery(-1.4, -.75, -3, -1.75);
  if (back) pier(o, era, m, true);
  quay(era, m, back);
  if (back) { for (const x of [-.72, .72]) bollard(x, -1.3, era); if (tech.nets) netRack(.6, 1.22, -.66, Z); sheaf(-1.2, -.72); }
  [boathouse, warehouse, doubleStore, harbour][era - 2](o, m, y0);
  const flagX = back ? 1.26 : -1.42, flagY = back ? -.28 : .24;
  if (era === 3) standard(back ? .82 : -1.44, back ? -.3 : .2, 40, w, false, 9, 18);
  if (era >= 4) mast(flagX, flagY, era === 4 ? 52 : 62, { c: o.team, d: o.dark }, era === 5, o.clock);
  if (back) { goods(.98, .34, era, false); return; }
  if (era === 2) sheaf(.86, -.6, 1.1);
  goods(era === 5 ? 1.06 : .86, era === 5 ? -.12 : -.72, era, era > 2);
  if (era > 2) skiff(1.14, .76, .76);
  for (const x of [-.72, .72]) bollard(x, 1.28, era);
  if (tech.nets) netRack(-1.3, -.66, .98, Z); else sheaf(-1.14, .9);
  pier(o, era, m, false);
  if (tech.nursery) nursery(.75, 1.4, 1.75, 3);
}

// Lado da água 0..3 (+x, +y, -x, -y), como na Doca medieval: os lados x são os lados y vistos no espelho
export const drawEgyptDockArt = (b, era, side, tech, team) => scene(b, () => port({ b, team: team.c, dark: team.d, clock: (b.id || 0) * 1.7 }, Math.max(2, era), side > 1, tech), side % 2 ? 1 : -1);
