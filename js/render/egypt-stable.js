// Parte 14 do docs/jogo/16: Estábulo de bigas, lote 3x3, uma versão por era (III a V).
// Baias abertas com pilares e um cocho por baia (como nos estábulos de Pi-Ramsés) e o carro guardado no pátio.
// Piso: III terra batida, IV pedra lisa, V quadriculado. Ainda NÃO ligado no jogo: aguarda a aprovação do Gabriel.
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, cornice, door, win, jar, column, roofSlab, sunDisc } from './egypt-homes.js';
import { horse, wheel } from './egypt-troops-b.js';
import { HORSE_C, horseGait } from './units-art.js';

const { scene, P: Q, shape, pen, beam, oval, tone, lerp, trace, soil, pad, standard, pennant, under, EDGE_PX } = K;
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', PALM = '#8a6236', WOOD = '#a9794a', BRONZE = '#c8862f';

const front = (b, x0, y0, x1, y1, h) => { if (dr.track.boxes) dr.track.boxes.push([b.x + 1.5 + x0, b.y + 1.5 + y0, x1 - x0, y1 - y0, h, 0]); };
function tiles(r, floor) {
  const p = pad(r - 0.04, 'rgba(0,0,0,0)', 0.1), n = Math.round((r - 0.04) * 2 / 0.24), t = (r - 0.04) * 2 / n, at = i => -r + 0.04 + i * t;
  dr.ctx.save(); trace(p); dr.ctx.clip();
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) shape([Q(at(i), at(j)), Q(at(i + 1), at(j)), Q(at(i + 1), at(j + 1)), Q(at(i), at(j + 1))], tone(floor, (i + j) % 2 ? 0.84 : 1.07), null, 0);
  for (let i = 1; i < n; i++) { pen([Q(at(i), at(0)), Q(at(i), at(n))], 'rgba(96,66,30,.45)', 0.7); pen([Q(at(0), at(i)), Q(at(n), at(i))], 'rgba(96,66,30,.45)', 0.7); }
  dr.ctx.restore();
}
function ground(era, m) {
  soil(1.62, { c: '#9c7747', k: 0.62 });
  if (era === 4) pad(1.47, m.floor, 0.1, 1.5);
  if (era === 5) { pad(1.47, m.floor, 0.1, 1.5); tiles(1.47, m.floor); }
}
const bands = era => (M, len) => { if (era >= 4) for (const [h0, c] of [[2.6, RED], [5.8, TEAL], ...(era === 5 ? [[9, GOLD]] : [])]) shape([M(0, h0), M(len, h0), M(len, h0 + 2.5), M(0, h0 + 2.5)], c, null, 0.8); };
function wall(x0, x1, y0, y1, h, m, era, shade) {
  return frustum(x0, x1, y0, y1, 0, h, 0.012, m.wall, { courses: true, paint: (M, len) => { bands(era)(M, len); if (shade) under(M, 0, len, h, 12, 0.4); } });
}
// Cavalo parado na baia, com a manta do time; face: 1 olha para a direita da tela, -1 para a esquerda
function stallHorse(x, y, C, team, face = 1, s = 0.95) {
  const [px, py] = Q(x, y), c = dr.ctx;
  c.save(); c.translate(px, py); c.scale(s * face, s);
  oval(0, 0.4, 12, 3, 'rgba(40,25,5,.25)');
  horse(horseGait({ id: 0, walking: false }), C, team.c);
  c.restore();
}
// Cocho de pedra com feno
function manger(x, y, m) {
  frustum(x - 0.13, x + 0.13, y - 0.07, y + 0.07, 0, 5, 0, m.trim, { w: 1.3 });
  const p = Q(x, y, 5.4); oval(p[0], p[1], 5.4, 2.6, '#cfa94c', 1);
  for (const d of [-3, -1, 1, 3]) pen([[p[0] + d, p[1]], [p[0] + d * 1.3, p[1] - 3]], '#a87c30', 0.9);
}
function sheaves(x, y) {
  for (const [dx, dy] of [[-0.09, -0.05], [0.11, 0], [0.01, 0.12]]) {
    const a = Q(x + dx, y + dy), t = [a[0], a[1] - 13];
    shape([[a[0] - 5, a[1]], [a[0] - 2, a[1] - 7], [a[0] - 5.4, t[1]], [a[0] + 5.4, t[1]], [a[0] + 2, a[1] - 7], [a[0] + 5, a[1]]], '#d6b257', () => { for (const d of [-2.5, 0, 2.5]) pen([[a[0] + d * 1.6, a[1]], [a[0] + d * 0.4, a[1] - 7], [a[0] + d * 1.8, t[1]]], '#9a7528', 0.8); }, 1.3);
    beam([[a[0] - 2.8, a[1] - 7], [a[0] + 2.8, a[1] - 7]], 1.6, '#7a4a26');
  }
}
// Tanque de água de pedra
function basin(x, y, m) {
  frustum(x - 0.28, x + 0.28, y - 0.13, y + 0.13, 0, 6, 0.008, m.trim, { w: 1.4, top: true });
  shape([Q(x - 0.22, y + 0.08, 6), Q(x + 0.22, y + 0.08, 6), Q(x + 0.22, y - 0.08, 6), Q(x - 0.22, y - 0.08, 6)], '#3f93ad', () => pen([Q(x - 0.16, y - 0.02, 6), Q(x + 0.08, y - 0.02, 6)], 'rgba(220,245,250,.75)', 1.2), 1);
}
// Carro de guerra guardado: sem cavalos, o timão apoiado no chão
function parked(x, y, team, rich) {
  const [px, py] = Q(x, y), c = dr.ctx;
  c.save(); c.translate(px, py); c.scale(0.92, 0.92);
  oval(2, 0.5, 20, 4, 'rgba(40,25,5,.25)');
  c.save(); c.translate(-3, -9.4); wheel(0.7, true); c.restore();
  beam([[2, -9], [30, 0]], 1.8, '#8a5a30'); beam([[28, -3], [31, 2]], 1.6, '#8a5a30');
  shape([[-13, -9], [5, -9], [6, -14], [4, -20], [0, -19], [-3, -15], [-6, -12], [-13, -11.5]], team.c, () => { pen([[-12, -11], [-6, -13], [-2, -17.5], [3, -18.8]], GOLD, rich ? 2 : 1.3); oval(1, -13, 1.6, 2.1, BRONZE, 0.8); }, 1.4);
  beam([[-13, -9], [5, -9]], 1.8, BRONZE);
  c.translate(-6, -7); wheel(0.25, false);
  c.restore();
}
// Arreios pendurados na parede
function tack(M, s, h) {
  beam([M(s - 7, h), M(s + 7, h)], 1.4, PALM);
  for (const d of [-4, 4]) { const [x, y] = M(s + d, h - 5); const c = dr.ctx; c.beginPath(); c.ellipse(x, y, 3, 4.4, 0, 0, Math.PI * 2); c.lineWidth = 2.4; c.strokeStyle = '#2a1b13'; c.stroke(); c.lineWidth = 1.2; c.strokeStyle = '#9a6a38'; c.stroke(); }
}
const flag = (b, x, y, h, team) => pennant(Q(x, y, h), 15, 15, team.c, team.d, false, (b.id || 0) * 1.7);
function mastPed(x, y, team, era) {
  if (era === 3) return standard(x, y, 38, { team: team.c, dark: team.d }, false, 8, 16);
  frustum(x - 0.1, x + 0.1, y - 0.1, y + 0.1, 0, 5, 0.01, '#e6cd98', { w: 1.3 });
  if (era === 5) frustum(x - 0.07, x + 0.07, y - 0.07, y + 0.07, 5, 9, 0.008, '#f4e6c2', { w: 1.2, paint: (M, len) => pen([M(0, 7), M(len, 7)], RED, 1.6) });
  standard(x, y, era === 5 ? 46 : 42, { team: team.c, dark: team.d }, era === 5, 9, 18);
}
// Colunas recortadas pela borda de baixo da laje
function columns(pts, x0, x1, y0, y1, h, m, rad) {
  const c = dr.ctx; c.save();
  trace([Q(x0 - 1, y1, h), Q(x1, y1, h), Q(x1, y0, h), Q(x1 + 1, y0, h), Q(x1 + 1, y0, -40), Q(x0 - 1, y1, -40)]); c.clip();
  for (const [x, y] of pts) column(x, y, 0, h + 6, m, rad, undefined, 7);
  c.restore();
}
// pilar quadrado de arenito (Era III)
const pillar = (x, y, h, m) => frustum(x - 0.065, x + 0.065, y - 0.065, y + 0.065, 0, h, 0.01, m.trim, { courses: true, w: 1.5 });

// Ala do fundo: parede, baias com um cavalo cada, pilares e a laje
function stalls(x0, x1, y0, y1, h, m, era, team, coats, fecha) {
  wall(x0, x1, y0, y0 + 0.11, h, m, era, true);
  if (fecha) wall(x0, x0 + 0.11, y0 + 0.1, y1 - 0.02, h, m, era, true);   // ponta de fora fechada
  const n = coats.length, w = (x1 - x0) / n;
  coats.forEach((C, i) => {
    if (!C) return;   // baia escondida pela outra ala: fica vazia, sem perna cortada
    const cx = x0 + w * (i + 0.5);
    stallHorse(cx - 0.3, y1 - 0.2, C, team);
    manger(cx + 0.12, y1 - 0.14, m);
  });
  const yc = y1 - 0.07, pts = Array.from({ length: n + 1 }, (_, i) => [lerp(x0 + 0.08, x1 - 0.08, i / n), yc]);
  if (era === 3) pts.forEach(([x, y]) => pillar(x, y, h, m));
  else columns(pts, x0, x1, y0, y1, h, m, 0.07);
  roofSlab(x0, x1, y0 - 0.02, y1, h, h + (era === 5 ? 7 : 5), m, era === 5 ? [TEAL, GOLD, RED, GOLD] : [TEAL, RED], era === 5);
}
// Ala lateral (Era V): a mesma baia virada para o pátio (+x)
function sideStalls(x0, x1, y0, y1, h, m, era, team, coats) {
  wall(x0, x0 + 0.11, y0, y1, h, m, era, true);
  const n = coats.length, w = (y1 - y0) / n;
  coats.forEach((C, i) => {
    const cy = y0 + w * (i + 0.5);
    stallHorse(x1 - 0.22, cy + 0.14, C, team, 1, 0.88);
    manger(x1 - 0.13, cy - 0.16, m);
  });
  const xc = x1 - 0.07;
  columns(Array.from({ length: n + 1 }, (_, i) => [xc, lerp(y0 + 0.08, y1 - 0.08, i / n)]), x0, x1, y0, y1, h, m, 0.07);
  roofSlab(x0 - 0.02, x1, y0, y1, h, h + 7, m, [TEAL, GOLD, RED, GOLD], true);
}
// Quarto de arreios: bloco fechado com porta, moldura e panos do time
function room(x0, x1, y0, y1, h, m, era, team) {
  const F = frustum(x0, x1, y0, y1, 0, h, 0.05, m.wall, { courses: true, paint: (M, len, side) => { bands(era)(M, len); under(M, 0, len, h, 4, 0.18); } });
  cornice(x0 + 0.05, x1 - 0.05, y0 + 0.05, y1 - 0.05, h, m, { d: 6, o: 0.055, gold: era === 5, ring: true, slim: true });
  return { ...F, top: h + 6, len: (x1 - x0) * EDGE_PX, deep: (y1 - y0) * EDGE_PX };
}

function stable(b, m, era, team) {
  ground(era, m);
  const C = [HORSE_C.cavalry, HORSE_C.horsearcher, HORSE_C.lancer, HORSE_C.scout];
  if (era === 3) {   // três baias de arenito e o quarto de arreios baixo
    front(b, -1.25, -1.22, 1.25, -0.4, 40);
    const R = room(-1.25, -0.6, -1.22, -0.36, 46, m, era, team);
    door(R.L, R.len / 2 - 1.2, 10, 18, m, { small: true });
    flag(b, -0.95, -0.82, R.top, team);
    stalls(-0.56, 1.3, -1.24, -0.2, 48, m, era, team, C.slice(0, 2));
    basin(0.55, 0.85, m); parked(-0.6, 0.62, team); sheaves(1.1, 0.3); jar(-1.24, 0.1, 0.9); mastPed(-1.22, 1.2, team, era);
    return;
  }
  if (era === 4) {   // pavilhão dos arreios alto no meio e uma baia de colunas de cada lado
    front(b, -0.48, -1.22, 0.48, -0.28, 66);
    stalls(-1.34, -0.47, -1.24, -0.16, 50, m, era, team, [C[0]], true);
    const R = room(-0.47, 0.47, -1.26, -0.24, 68, m, era, team), s = R.len / 2 - 1.2;
    door(R.L, s, 11, 20, m, { small: true });
    sunDisc(R.L, s + 1.2, 50, 0.7);
    flag(b, 0, -0.75, R.top, team);
    stalls(0.47, 1.34, -1.24, -0.16, 50, m, era, team, [C[2]]);
    basin(0.6, 0.95, m); parked(-0.5, 0.66, team); sheaves(1.14, 0.3); jar(-1.25, 0.2, 0.9); jar(-1.12, 0.36, 0.7, '#8f5433'); mastPed(-1.2, 1.18, team, era);
    return;
  }
  // V: estábulo real em L, com o pavilhão dos arreios na quina e baias nas duas alas
  front(b, -1.27, -1.27, 1.27, -0.45, 58);
  stalls(-0.57, 1.33, -1.3, -0.3, 52, m, era, team, [null, C[2]]);
  const R = room(-1.3, -0.55, -1.3, -0.5, 68, m, era, team);   // pavilhão da quina: entra-se por dentro das alas (porta aqui ficaria escondida)
  for (const d of [-0.5, 0.5]) win(R.R, R.deep * (0.5 + d * 0.45), 54, m, 5, 7);
  sideStalls(-1.32, -0.42, -0.46, 1.0, 52, m, era, team, [C[3], C[1]]);
  flag(b, -0.92, -0.9, R.top, team);
  parked(0.25, 0.45, team, true); basin(0.45, 1.08, m); sheaves(1.16, 0.3); jar(1.18, 0.92, 0.9); jar(1.02, 1.08, 0.7, '#8f5433'); mastPed(-1.2, 1.32, team, era);
}

export const drawEgyptStableArt = (b, era, team) => { const e = Math.max(3, era); scene(b, () => stable(b, mats(e), e, team)); };
