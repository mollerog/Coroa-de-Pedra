// Parte 17 do docs/jogo/16: Oficina de cerco egípcia, lote 3x3, uma versão por era (III a V).
// Carpintaria de guerra: oficina de telhado plano atrás, pátio aberto com toras, cavalete e a máquina em montagem.
// III armação do abrigo de sapadores · IV portão entre duas torres e armação da torre de assalto · V nave alta e guindaste.
// Aprovada pelo Gabriel em 28/12 (v0.193.0).
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, cornice, door, win, hang, sunDisc, royalTiles } from './egypt-homes.js';
import { wheel } from './egypt-troops-b.js';

const { OUT, EDGE_PX, scene, P: Q, shape, pen, beam, oval, tone, soil, pad, standard, pennant, under, lerp } = K;
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', WOOD = '#9a6a3a', CEDAR = '#a5623a', PALE = '#d3a76b', REED = '#bd9a52', BRONZE = '#c8862f';
const front = (b, x0, y0, x1, y1, h) => { if (dr.track.boxes) dr.track.boxes.push([b.x + 1.5 + x0, b.y + 1.5 + y0, x1 - x0, y1 - y0, h, 0]); };

function ground(era, m) {
  soil(1.62, { c: '#9c7747', k: 0.66 });
  if (era < 4) return;
  pad(1.47, m.floor, 0.1, 1.5);
  if (era === 5) royalTiles(1.47, 0.1, m.floor);
}
const bands = era => (M, len) => { if (era >= 4) for (const [h0, c] of [[2.4, RED], [5.4, TEAL], ...(era === 5 ? [[8.4, GOLD]] : [])]) shape([M(0, h0), M(len, h0), M(len, h0 + 2.4), M(0, h0 + 2.4)], c, null, 0.8); };
function block(x0, x1, y0, y1, h, m, era, b = 0.03) {
  const F = frustum(x0, x1, y0, y1, 0, h, b, m.wall, { courses: true, paint: (M, len) => { bands(era)(M, len); under(M, 0, len, h, 4, 0.18); } });
  cornice(x0 + b, x1 - b, y0 + b, y1 - b, h, m, { d: 6, o: 0.05, gold: era === 5, ring: true, slim: true });
  return { ...F, top: h + 6, len: (x1 - x0) * EDGE_PX, deep: (y1 - y0) * EDGE_PX };
}
// Portão largo por onde saem as máquinas: duas folhas altas com cintas
function gate(M, s, w, h, m, era) {
  door(M, s, w, h, m, { small: true });
  for (const z of [6, h - 9]) pen([M(s - w / 2 + 2.6, z), M(s + w / 2 - 2.6, z)], era === 5 ? GOLD : BRONZE, 1.6);
}

// ---------- o pátio de carpintaria ----------
const rod = (a, b, w, c) => beam([Q(...a), Q(...b)], w, c);
// Tora de cedro deitada no eixo x, com os anéis na ponta
function trunk(x0, x1, y, z, r, c = CEDAR) {
  rod([x0, y, z], [x1, y, z], r * 2, c);
  pen([Q(x0 + 0.04, y, z + r * 0.45), Q(x1 - 0.06, y, z + r * 0.45)], tone(c, 1.3), 1);
  const [px, py] = Q(x1, y, z); oval(px, py, r * 0.8, r * 1.05, PALE, 1.2); oval(px, py, r * 0.38, r * 0.5, tone(PALE, 0.8));
}
function logPile(x0, x1, y) {
  for (const x of [x0 + 0.12, x1 - 0.18]) rod([x, y - 0.3, 0.8], [x, y + 0.14, 0.8], 2.4, '#6d4426');   // calços
  trunk(x0, x1, y - 0.22, 4.4, 3.4, tone(CEDAR, 0.88)); trunk(x0 + 0.03, x1 - 0.02, y, 4.4, 3.4);
  trunk(x0 + 0.01, x1 - 0.04, y - 0.11, 9.8, 3.3, tone(CEDAR, 1.08));
}
// Cavalete com a viga sendo lavrada e o enxó de bronze cravado
function trestle(x, y) {
  const leg = u => { rod([u - 0.09, y + 0.07, 0], [u, y, 9], 2, WOOD); rod([u + 0.09, y - 0.07, 0], [u, y, 9], 2, tone(WOOD, 0.8)); };
  oval(...Q(x, y), 17, 6, 'rgba(40,25,5,.2)');
  leg(x - 0.26); leg(x + 0.26);
  rod([x - 0.46, y, 11.4], [x + 0.46, y, 11.4], 4.6, PALE);
  pen([Q(x - 0.42, y, 12.8), Q(x + 0.42, y, 12.8)], '#f3d8a6', 1.1);
  const [ax, ay] = Q(x + 0.12, y, 13.6);
  beam([[ax, ay], [ax + 6, ay - 8]], 1.6, '#6d4426'); shape([[ax - 3, ay - 0.6], [ax + 1.6, ay - 2.6], [ax + 3, ay + 1], [ax - 1.2, ay + 2.4]], BRONZE, null, 1.1);
  for (const [dx, dy] of [[-0.2, 0.2], [0.02, 0.24], [0.26, 0.17]]) oval(...Q(x + dx, y + dy), 2.2, 1, PALE, 0.6);   // lascas
}
// Roda pronta, em pé
function spare(x, y, k = 0.9) {
  const [px, py] = Q(x, y), c = dr.ctx;
  oval(px + 1, py, 8, 2.4, 'rgba(40,25,5,.25)');
  c.save(); c.translate(px, py - 8 * k); c.scale(k, k); wheel(0.45, false); c.restore();
}
// Armação do abrigo de sapadores: arcos amarrados, cumeeira e meia esteira já posta
function shelterFrame(x, y) {
  const xs = [-0.36, -0.12, 0.12, 0.36].map(d => x + d), h = 27, w = 0.3;
  const arc = u => [[u, y - w, 0], [u, y - w, h * 0.62], [u, y - w * 0.55, h * 0.93], [u, y, h], [u, y + w * 0.55, h * 0.93], [u, y + w, h * 0.62], [u, y + w, 0]].map(p => Q(...p));
  oval(...Q(x, y), 20, 9, 'rgba(40,25,5,.2)');
  rod([x - 0.4, y - w, 1.4], [x + 0.4, y - w, 1.4], 2, tone(WOOD, 0.85));
  for (const u of xs) beam(arc(u), 2.6, '#c89c62');
  // esteira já amarrada em metade do comprimento, do chão à cumeeira (lado de trás primeiro)
  const a = arc(xs[0]), m = arc(xs[2]);
  for (let j = 0; j < 6; j++) shape([a[j], a[j + 1], m[j + 1], m[j]], tone('#cfae66', [0.72, 0.86, 1.08, 1.12, 0.96, 0.84][j]), null, 0.6);
  for (const t of [0.25, 0.5, 0.75]) pen(a.map((p, j) => [lerp(p[0], m[j][0], t), lerp(p[1], m[j][1], t)]), '#8f6f32', 0.8);
  pen(a, OUT, 1.6); pen(m, OUT, 1.6); beam(m, 2.6, '#c89c62');
  beam(arc(xs[3]), 2.6, '#c89c62');
  rod([x - 0.4, y, h], [x + 0.4, y, h], 2.2, WOOD);
  rod([x - 0.4, y + w, 1.4], [x + 0.4, y + w, 1.4], 2, WOOD);
}
// Armação da torre de assalto: quatro esteios inclinados, travessas, contraventos e a escada
function towerFrame(x, y, h) {
  const a = 0.27, b = 0.18, at = (sx, sy, z) => { const r = lerp(a, b, z / h); return [x + sx * r, y + sy * r, z]; };
  oval(...Q(x, y), 22, 11, 'rgba(40,25,5,.22)');
  const levels = [2, h * 0.36, h * 0.68, h];
  rod(at(-1, -1, 0), at(-1, -1, h), 2.2, tone(WOOD, 0.8));
  for (const z of levels.slice(1)) { rod(at(-1, -1, z), at(1, -1, z), 1.6, tone(WOOD, 0.8)); rod(at(-1, -1, z), at(-1, 1, z), 1.6, tone(WOOD, 0.8)); }
  rod(at(1, -1, 0), at(1, -1, h), 2.4, WOOD); rod(at(-1, 1, 0), at(-1, 1, h), 2.4, '#b98752');
  // piso do primeiro andar, já assentado
  const z1 = levels[1]; shape([at(-1, 1, z1), at(1, 1, z1), at(1, -1, z1), at(-1, -1, z1)].map(p => Q(...p)), PALE, null, 1.3);
  rod(at(-1, 1, 2), at(1, 1, z1), 1.3, '#b98752'); rod(at(1, 1, 2), at(1, -1, z1), 1.3, WOOD);
  rod(at(1, 1, 0), at(1, 1, h), 2.6, '#c89c62');
  for (const z of levels) { rod(at(-1, 1, z), at(1, 1, z), 2, '#c89c62'); rod(at(1, -1, z), at(1, 1, z), 2, WOOD); }
}
// Guindaste de mastro: esteios em A, lança e uma viga içada pela corda
function crane(x, y, h) {
  rod([x - 0.2, y - 0.04, 0], [x, y, h], 2.6, tone(WOOD, 0.85)); rod([x + 0.2, y - 0.04, 0], [x, y, h], 2.6, WOOD); rod([x, y + 0.22, 0], [x, y, h], 2.8, '#b98752');
  const tip = [x + 0.34, y + 0.34, h + 3];
  rod([x - 0.08, y - 0.08, h - 1], tip, 2.4, WOOD);
  const [tx, ty] = Q(...tip);
  pen([[tx, ty], [tx, ty + h - 14]], OUT, 1.8); pen([[tx, ty], [tx, ty + h - 14]], '#e3cf9a', 0.8);
  beam([[tx - 12, ty + h - 8], [tx + 12, ty + h - 20]], 4.6, PALE);
  pen([[tx - 8, ty + h - 10.4], [tx, ty + h - 14], [tx + 8, ty + h - 17.6]], '#e3cf9a', 1);
  oval(...Q(x, y, h), 2.6, 2.6, '#6d4426', 1);
}

function shop(b, m, era, team) {
  const flag = (x, y, h) => pennant(Q(x, y, h), 15, 15, team.c, team.d, false, (b.id || 0) * 1.7);
  ground(era, m);
  if (era === 3) {   // oficina fechada à esquerda, galpão aberto de madeira à direita
    front(b, -1.32, -1.3, 1.32, -0.42, 46);
    const F = block(-1.32, 0.22, -1.3, -0.42, 40, m, era);
    gate(F.L, F.len * 0.6, 20, 27, m, era);
    win(F.L, F.len * 0.18, 20, m, 6, 8);
    // galpão: telhado plano de junco sobre quatro esteios
    const post = (x, y) => { rod([x, y, 0], [x, y, 27], 2.8, WOOD); oval(...Q(x, y, 1), 3, 1.6, m.trim, 1); };
    post(0.34, -1.2); post(1.24, -1.2);
    trunk(0.42, 1.16, -0.98, 3.4, 2.8); trunk(0.46, 1.2, -0.8, 3.4, 2.8, tone(CEDAR, 1.1));
    post(0.34, -0.48); post(1.24, -0.48);
    frustum(0.26, 1.34, -1.28, -0.4, 27, 31, 0, REED, { paint: (M, len) => { for (let s = 3; s < len; s += 4) pen([M(s, 27.4), M(s, 30.6)], '#8f6f32', 0.8); }, tc: '#cfae66' });
    for (let y = -1.14; y < -0.42; y += 0.18) pen([Q(0.3, y, 31), Q(1.3, y, 31)], 'rgba(110,80,30,.55)', 1);
    if (!b.icon) standard(-1.16, 0.06, 38, { team: team.c, dark: team.d }, false, 9, 17);
    logPile(0.62, 1.36, 0.3);
    trestle(-0.92, 0.94);
    shelterFrame(0.22, 0.94);
    spare(1.2, 0.84);
    return;
  }
  if (era === 4) {   // portão das máquinas entre duas torres
    front(b, -1.24, -1.16, 1.12, -0.42, 62);
    const T1 = block(-1.24, -0.7, -1.12, -0.42, 64, m, era, 0);
    const G = block(-0.7, 0.54, -1.12, -0.48, 46, m, era, 0);
    gate(G.L, G.len / 2 - 0.6, 24, 31, m, era); sunDisc(G.L, G.len / 2, 42.5, 0.36);
    const T2 = block(0.54, 1.08, -1.12, -0.42, 64, m, era, 0);
    hang(T1.L, T1.len / 2, 50, 11, 20, team, false); hang(T2.L, T2.len / 2, 50, 11, 20, team, false);
    win(T2.R, T2.deep * 0.5, 34, m, 5, 8);
    flag(0.82, -0.78, T2.top);
    logPile(0.66, 1.38, 0.2);
    spare(1.16, 0.72);
    towerFrame(-0.72, 0.58, 46);
    trestle(0.3, 0.98);
    return;
  }
  // V: oficina real, com a nave alta no meio, o portão grande e o guindaste
  front(b, -1.36, -1.2, 1.2, -0.34, 66);
  const L = block(-1.36, -0.7, -1.08, -0.46, 40, m, era, 0);
  const N = block(-0.7, 0.44, -1.18, -0.36, 64, m, era, 0);
  gate(N.L, N.len / 2 - 0.6, 24, 34, m, era); sunDisc(N.L, N.len / 2, 53, 0.6);
  const R = block(0.44, 1.16, -1.08, -0.46, 40, m, era, 0);
  hang(L.L, L.len / 2, 31, 11, 19, team, true); hang(R.L, R.len / 2, 31, 11, 19, team, true);
  hang(N.R, N.deep * 0.5, 60, 11, 17, team, true);
  win(R.R, R.deep * 0.5, 20, m, 5, 8);
  flag(-0.13, -0.78, N.top);
  logPile(0.72, 1.42, 0.2);
  towerFrame(-0.86, 0.46, 50);
  trestle(-0.14, 1.14);
  crane(1.08, 1.06, 30);
}

export const drawEgyptSiegeShopArt = (b, era, team) => { const e = Math.max(3, era); scene(b, () => shop(b, mats(e), e, team)); };
