// =====================================================================
// ARTE DAS ALDEIAS NEUTRAS (povo da mata): casa principal de toras com palha, duas choças redondas,
// totens, couros secando e fogueira, num lote 4x4. Usa as peças de build-kit.js.
// `k` = o que o jogador sabe: { owner: null | 0 | 1, ruined }. A bandeira só existe com aliança.
// =====================================================================
import { TEAM_COLORS, TEAM_COLORS_DARK } from '../config.js';
import { ctx } from './draw.js';
import { OUT, THATCH, LOGS, BEAM, P, R, arch, beam, bush, campfire, cone, face, gableRoof, lathe, log, oval, pen, pennant, rock, scene, shape, soil, stake, tone, under, wallFace } from './build-kit.js';
import { door } from './homes-art.js';
import { tiedHorse, yardGoat } from './units-art.js';

const HIDE = '#c49a6c', BONE = '#e8dfc4';

// Parede de toras deitadas com as pontas cruzadas nos cantos
const logWall = M => { for (let y = 4; y < 24; y += 4.6) { pen([M(0, y), M(M.len, y)], 'rgba(36,18,10,.65)', 1); pen([M(0, y + 1.6), M(M.len, y + 1.6)], 'rgba(255,224,170,.22)', 1); } };
function longhouse(k) {
  const x0 = -1.72, x1 = 0.02, y0 = -1.62, y1 = -0.34, h = 23;
  const FR = face('R', y0, y1, x1), FL = face('L', x0, x1, y1);
  for (const M of [FR, FL]) wallFace(M, 0, h, LOGS, () => { logWall(M); under(M, 0, M.len, h, 6, 0.32); });
  door(FL, FL.len * 0.56, 13, 18, { trim: k.owner === null ? undefined : TEAM_COLORS[k.owner] });
  for (const s of [FL.len * 0.2, FL.len * 0.86]) { shape(arch(FL, s, 7, 8, 15), BEAM, null, 1.2); shape(arch(FL, s, 4.4, 9, 14), '#2b1a16', null, 0.6); }
  for (let y = 3; y < h; y += 4.6) for (const [x, yy] of [[x1, y1], [x0, y1]]) { const p = P(x, yy, y); oval(p[0], p[1], 2.2, 2, '#d9b27c', 1.2); oval(p[0], p[1], 0.9, 0.8, '#9a6e44'); }
  const roof = gableRoof({ axis: 'x', a0: x0, a1: x1, b0: y0, b1: y1, h, H: 26, over: 0.08, sag: 1, up: 0, c: THATCH, kind: { straw: true, size: 4.4, row: 5, ink: 0.34 }, thick: 2.2, both: true, board: '#8a6436', gable: { c: LOGS, paint: G => { for (let y = h + 5; y < h + 26; y += 4.6) pen([G(-22, y), G(22, y)], 'rgba(36,18,10,.5)', 0.8); } } });
  // forquilhas curtas na cumeeira e a caveira pregada na parede do oitão
  for (const t of [roof.tip, roof.tail]) for (const d of [-1, 1]) beam([[t[0], t[1] + 1], [t[0] + d * 4, t[1] - 5]], 1.4, BEAM);
  const a = FR(FR.len * 0.64, h + 6);
  for (const d of [-1, 1]) { const horn = [a, [a[0] + d * 4.4, a[1] - 1], [a[0] + d * 6, a[1] - 6]]; pen(horn, OUT, 2.4); pen(horn, BONE, 1.3); }
  oval(a[0], a[1] + 0.6, 2, 2.6, BONE, 1.2);
  return roof;
}
function roundHut(x, y, r, h, H) {
  const M = lathe(x, y, [[0, r], [h, r * 0.96]], LOGS, m => {
    for (let s = -m.a; s <= m.a; s += 4.2) { pen([m(s, 0), m(s, h)], 'rgba(40,20,12,.6)', 0.9); pen([m(s + 1.4, 0), m(s + 1.4, h)], 'rgba(255,226,180,.2)', 1); }
    under(m, -m.a, m.a, h, 6, 0.36);
  });
  const s = M.at('L');
  shape(arch(M, s, 10, 0, 12), tone(BEAM, 1.1), null, 1.4); shape(arch(M, s, 7, 0, 10.4), '#2b1a16', null, 0.8);
  const top = cone(x, y, r, h, H, THATCH, { straw: true, size: 4, row: 4.6, ink: 0.34, prof: [[h - 3, r * 1.34], [h + H * 0.28, r * 0.88], [h + H * 0.66, r * 0.36], [h + H, 0.04]] });
  for (const d of [-1, 1]) beam([[top[0], top[1] + 3], [top[0] + d * 4, top[1] - 6]], 1.2, BEAM);
}
// Totem talhado: três caras empilhadas e asas no alto
function totem(x, y, hh, paint) {
  const [px, py] = P(x, y);
  oval(px + 4, py + 1, 8, 3, 'rgba(20,14,8,.28)');
  shape([[px - 4, py], [px - 3.6, py - hh], [px + 3.6, py - hh], [px + 4, py]], '#8a5c38', () => { pen([[px + 2.4, py], [px + 2.4, py - hh]], 'rgba(40,20,10,.55)', 2.4); }, 1.6);
  for (let i = 0; i < 3; i++) {
    const yy = py - 6 - i * (hh - 9) / 3;
    shape([[px - 4.6, yy - 7.4], [px + 4.6, yy - 7.4], [px + 3.8, yy], [px - 3.8, yy]], ['#a8743f', '#7a4a2c', '#b98a55'][i], null, 1.3);
    for (const d of [-1.9, 1.9]) oval(px + d, yy - 5, 1.1, 1, '#f1ead8', 0.9);
    pen([[px - 2.2, yy - 1.8], [px, yy - 2.8], [px + 2.2, yy - 1.8]], OUT, 1.1);
  }
  for (const d of [-1, 1]) shape([[px + d * 3, py - hh + 1], [px + d * 13, py - hh - 7], [px + d * 9, py - hh - 0.5], [px + d * 11, py - hh + 1.6], [px + d * 3.4, py - hh + 4]], paint, null, 1.3);
  shape([[px - 3.4, py - hh], [px, py - hh - 7], [px + 3.4, py - hh]], '#d9a441', null, 1.3);
}
function hideRack(x, y) {
  const a = P(x - 0.34, y + 0.24), b = P(x + 0.34, y - 0.24), H = 24;
  for (const p of [a, b]) beam([p, [p[0], p[1] - H]], 1.8, BEAM);
  beam([[a[0], a[1] - H + 2], [b[0], b[1] - H + 2]], 1.5, BEAM);
  const at = (t, h) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - h];
  shape([at(0.14, H - 4), at(0.5, H - 6), at(0.86, H - 4), at(0.74, 13), at(0.9, 4), at(0.62, 8), at(0.38, 8), at(0.1, 4), at(0.26, 13)], HIDE, () => { const p = at(0.45, 14); oval(p[0], p[1], 4, 3, tone(HIDE, 0.82)); }, 1.5);
  for (const t of [0.14, 0.86]) pen([at(t, H - 2), at(t, H - 4)], OUT, 1);
}
function ruins() {
  soil(1.9, { c: '#4e4238', k: 0.8, bits: 26 });
  for (const [x, y, h] of [[-1.62, -0.34, 17], [0.32, -0.34, 9], [0.32, -1.62, 22], [-1.62, -1.62, 13], [-0.6, -0.34, 6], [1.2, -0.6, 10], [1.4, -0.2, 6], [-1.1, 1.0, 9], [-0.6, 1.2, 5]]) stake(x, y, h, 2.8, '#3c3029');
  for (const [a, b, r] of [[[-1.4, -0.9], [-0.3, -0.5], 2.8], [[-0.9, -1.4], [0.1, -0.8], 2.4], [[0.8, -0.9], [1.5, -0.5], 2], [[-1.3, 1.0], [-0.5, 0.8], 2]]) log(P(a[0], a[1], 2), P(b[0], b[1], 3), r, '#43352c');
  for (let i = 0; i < 26; i++) { const p = P(-1.7 + R() * 3.4, -1.7 + R() * 3.2); rock(p[0], p[1], 1.6 + R() * 2.4, R() < 0.5 ? '#6d665e' : '#4a423c'); }
}

// ---------- povo da serra: casa de pedra com telhado de laje, duas cabanas de pedra, cabras ----------
const STONEW = '#a8a299', SLAB = '#687084';
const courses = (M, h) => { for (let y = 4.5, row = 0; y < h; y += 4.5, row++) { pen([M(0, y), M(M.len, y)], 'rgba(36,30,34,.55)', 0.9); for (let s = (row % 2 ? 4 : 9); s < M.len; s += 10) pen([M(s, y - 4.5), M(s, y)], 'rgba(36,30,34,.45)', 0.8); } };
function stoneHouse(k) {
  const x0 = -1.72, x1 = 0.02, y0 = -1.62, y1 = -0.34, h = 20;
  const FR = face('R', y0, y1, x1), FL = face('L', x0, x1, y1);
  for (const M of [FR, FL]) wallFace(M, 0, h, STONEW, () => { courses(M, h); under(M, 0, M.len, h, 5, 0.32); });
  door(FL, FL.len * 0.56, 12, 16, { trim: k.owner === null ? undefined : TEAM_COLORS[k.owner] });
  for (const s of [FL.len * 0.2, FL.len * 0.86]) { shape(arch(FL, s, 7, 7, 13), BEAM, null, 1.2); shape(arch(FL, s, 4.4, 8, 12), '#2b1a16', null, 0.6); }
  gableRoof({ axis: 'x', a0: x0, a1: x1, b0: y0, b1: y1, h, H: 19, over: 0.05, sag: 0, up: 0, c: SLAB, kind: { size: 9, row: 6, ink: 0.4 }, thick: 2.4, board: '#7d869a', gable: { c: STONEW, paint: G => { for (let y = h + 4.5; y < h + 19; y += 4.5) pen([G(-22, y), G(22, y)], 'rgba(36,30,34,.5)', 0.8); } } });
  const s = FR.len * 0.55, p = FR(s, h + 7); oval(p[0], p[1], 3, 3.4, '#2b1a16', 1.4);   // óculo do oitão
}
function stoneHut(x, y, r, h, H) {
  const M = lathe(x, y, [[0, r], [h, r * 0.92]], STONEW, m => {
    for (let yy = 4.5, row = 0; yy < h; yy += 4.5, row++) { pen([m(-m.a, yy), m(0, yy), m(m.a, yy)], 'rgba(36,30,34,.5)', 0.8); for (let s = -m.a + (row % 2 ? 2 : 7); s < m.a; s += 10) pen([m(s, yy - 4.5), m(s, yy)], 'rgba(36,30,34,.45)', 0.8); }
    under(m, -m.a, m.a, h, 5, 0.36);
  });
  const s = M.at('L');
  shape(arch(M, s, 10, 0, 11), tone(STONEW, 0.75), null, 1.4); shape(arch(M, s, 7, 0, 9.4), '#2b1a16', null, 0.8);
  const top = cone(x, y, r, h, H, SLAB, { size: 7, row: 5, ink: 0.4 });
  rock(top[0], top[1], 3, '#c3beb4');
}
// Marco de pedras empilhadas com pano do povo (ou do time) no mastro
function cairn(x, y, paint, hh) {
  const [px, py] = P(x, y);
  beam([[px, py - 6], [px, py - hh]], 1.6, BEAM);
  shape([[px + 1, py - hh], [px + 13, py - hh + 3], [px + 8, py - hh + 6], [px + 12, py - hh + 10], [px + 1, py - hh + 9]], paint, null, 1.3);
  for (const [dx, dy, r] of [[-5, -1, 4.6], [4, 0, 4.2], [-1, -4, 4], [1, -8.6, 3.2], [0, -12, 2.2]]) rock(px + dx, py + dy, r, '#9a958c');
}
function woodBlock(x, y) {
  const [px, py] = P(x, y);
  oval(px, py, 8, 4, 'rgba(20,14,8,.28)');
  shape([[px - 5, py - 1], [px - 5, py - 9], [px + 5, py - 9], [px + 5, py - 1]], '#8a5c38', null, 1.4); oval(px, py - 9, 5, 2.4, '#d9b27c', 1.3);
  beam([[px + 1, py - 9], [px + 9, py - 17]], 1.5, BEAM);
  shape([[px - 2, py - 8], [px + 2.4, py - 14], [px + 5, py - 11], [px + 2, py - 9]], '#b9bec6', null, 1.2);
}
function serra(v, k, team) {
  soil(1.95, { c: '#77695a', k: 0.6, bits: 30, fade: 0.82 });
  for (const [x, y, r] of [[-1.75, 0.3, 6], [-1.5, 0.6, 3.6], [1.75, -1.3, 5.4], [0.7, -1.75, 4.4], [1.9, -0.95, 3]]) { const p = P(x, y); rock(p[0], p[1] - r * 0.4, r); }
  stoneHouse(k);
  stoneHut(1.46, -0.3, 0.42, 14, 15);
  if (k.owner !== null) pennant(P(0.3, -0.06), 40, 18, team, TEAM_COLORS_DARK[k.owner], false, v.id % 7);
  stoneHut(-1.12, 0.78, 0.48, 15, 17);
  const [fx, fy] = P(0.16, 0.24);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; rock(fx + Math.cos(a) * 9, fy + Math.sin(a) * 4.6, 2.6, '#9a958c'); }
  log([fx - 6, fy + 1], [fx + 5, fy - 3], 1.6); log([fx - 5, fy - 3], [fx + 6, fy + 1], 1.6);
  campfire([fx, fy - 2], 0.8);
  woodBlock(1.24, 0.3);
  cairn(0.24, 1.42, team, 34);
  const g1 = P(0.9, 1.05), g2 = P(1.55, 0.75), coat = k.owner === null ? '#8c7a4a' : team;
  yardGoat(g2[0], g2[1], coat, -1); yardGoat(g1[0], g1[1], coat, 1);
  for (const [x, y] of [[-0.5, 1.65], [1.75, 1.2], [-1.7, 1.55]]) { const p = P(x, y); rock(p[0], p[1], 3.2); }
}

// ---------- povo da estepe: tendas redondas de feltro, cavalos e estandartes de crina ----------
const FELT = '#e4d9bd';
function yurt(x, y, r, h, H, band, big) {
  const M = lathe(x, y, [[0, r], [h, r * 0.98]], FELT, m => {
    for (let s = -m.a; s <= m.a; s += 9) pen([m(s, 0), m(s + 5, h * 0.66)], 'rgba(110,80,50,.35)', 0.8);
    for (const [yy, w] of [[h - 5, 4], [3, 2]]) shape([m(-m.a, yy), m(0, yy), m(m.a, yy), m(m.a, yy + w), m(0, yy + w), m(-m.a, yy + w)], yy > 5 ? band : '#8a5c38', null, 0.9);
    under(m, -m.a, m.a, h, 4, 0.3);
  });
  const s = M.at('L');
  shape(arch(M, s, big ? 14 : 10, 0, h - 5), tone(band, 0.85), null, 1.5); shape(arch(M, s, big ? 9 : 6, 0, h - 8), '#2b1a16', null, 0.8);
  const top = cone(x, y, r, h, H, '#d6c7a2', { size: 9, row: 30, ink: 0.18, prof: [[h - 2, r * 1.16], [h + H * 0.45, r * 0.74], [h + H * 0.86, r * 0.26], [h + H, r * 0.14]] });
  for (const d of [-1, 0, 1]) pen([[top[0], top[1] + 1], [top[0] + d * r * 24, top[1] + H * 0.85]], 'rgba(120,90,55,.6)', 1);
  oval(top[0], top[1], big ? 5 : 3.6, big ? 2.4 : 1.8, band, 1.4);
}
// Estandarte: lança alta com cauda de cavalo e tira de pano
function tug(x, y, hh, paint) {
  const [px, py] = P(x, y);
  oval(px + 2, py + 1, 6, 2.4, 'rgba(20,14,8,.28)');
  beam([[px, py], [px, py - hh]], 1.8, BEAM);
  shape([[px - 4, py - hh + 2], [px + 4, py - hh + 2], [px + 5.6, py - hh + 11], [px + 1.6, py - hh + 8], [px, py - hh + 13], [px - 2, py - hh + 8], [px - 5.6, py - hh + 11]], '#3a2a20', null, 1.2);
  shape([[px - 1.6, py - hh], [px, py - hh - 7], [px + 1.6, py - hh]], '#d9a441', null, 1.2);
  shape([[px + 1, py - hh + 14], [px + 15, py - hh + 17], [px + 9, py - hh + 19], [px + 14, py - hh + 23], [px + 1, py - hh + 21]], paint, null, 1.3);
}
function hitch(x, y) {
  const a = P(x - 0.34, y + 0.34), b = P(x + 0.34, y - 0.34);
  for (const p of [a, b]) beam([p, [p[0], p[1] - 15]], 1.8, BEAM);
  beam([[a[0], a[1] - 13], [b[0], b[1] - 13]], 1.6, BEAM);
}
function estepe(v, k, team) {
  soil(1.95, { c: '#9a8448', k: 0.56, bits: 36, fade: 0.82 });
  const band = k.owner === null ? '#a5532f' : team;
  yurt(-0.85, -0.98, 0.86, 20, 20, band, true);
  yurt(1.36, -0.46, 0.46, 15, 14, band);
  if (k.owner !== null) pennant(P(0.3, -0.1), 40, 18, team, TEAM_COLORS_DARK[k.owner], false, v.id % 7);
  yurt(-1.14, 0.8, 0.52, 15, 15, band);
  const [fx, fy] = P(0.16, 0.24);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; rock(fx + Math.cos(a) * 9, fy + Math.sin(a) * 4.6, 2.4, '#9a958c'); }
  log([fx - 6, fy + 1], [fx + 5, fy - 3], 1.6); log([fx - 5, fy - 3], [fx + 6, fy + 1], 1.6);
  campfire([fx, fy - 2], 0.8);
  const h1 = P(1.5, 0.36), h2 = P(0.86, 1.24);
  tiedHorse(h1[0], h1[1], 'cavalry', -1);
  hitch(1.12, 0.82);
  tiedHorse(h2[0], h2[1], 'roper', 1);
  tug(0.1, 1.5, 40, team); tug(1.8, -0.02, 34, team);
  for (const [x, y] of [[-0.5, 1.6], [1.6, 1.3]]) { const p = P(x, y); bush(p[0], p[1] - 2, 3.4); }
}

export const drawVillageArt = (v, k) => scene(v, () => {
  if (k.ruined) return ruins();
  const team = k.owner === null ? '#8c7a4a' : TEAM_COLORS[k.owner], dark = k.owner === null ? '#5e5030' : TEAM_COLORS_DARK[k.owner];
  if (v.type === 'serra') return serra(v, k, team);
  if (v.type === 'estepe') return estepe(v, k, team);
  soil(1.95, { c: '#80663f', k: 0.62, bits: 30, fade: 0.82 });
  for (const [x, y, r] of [[-1.75, 0.3, 3.4], [-1.5, 0.55, 2.4], [1.75, -1.3, 3.2], [0.7, -1.75, 2.8]]) { const p = P(x, y); bush(p[0], p[1] - r, r * 1.3); }
  longhouse(k);
  roundHut(1.46, -0.3, 0.42, 16, 19);
  if (k.owner !== null) pennant(P(0.3, -0.06), 40, 18, team, dark, false, v.id % 7);
  roundHut(-1.12, 0.78, 0.48, 17, 22);
  // fogueira no meio do terreiro
  const [fx, fy] = P(0.16, 0.24);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; rock(fx + Math.cos(a) * 9, fy + Math.sin(a) * 4.6, 2.6, '#9a958c'); }
  log([fx - 6, fy + 1], [fx + 5, fy - 3], 1.6); log([fx - 5, fy - 3], [fx + 6, fy + 1], 1.6);
  campfire([fx, fy - 2], 0.8);
  hideRack(1.3, 0.55);
  totem(0.2, 1.42, 32, team);
  totem(1.28, 1.14, 25, team);
  for (const [x, y] of [[-0.4, 1.6], [1.7, 0.95]]) log(P(x - 0.22, y, 2), P(x + 0.22, y - 0.16, 2), 2.4);
});
