// Casa da Vida (a Biblioteca do Egito), Eras III a V, lote 2x2. CANDIDATA: ainda não aprovada pelo Gabriel.
// Perfil: docs/arte/civ/egito.md; vistoria: docs/arte/egito-vistoria.md.
// O que identifica: arquivo de nichos cheios de rolos, escriba sentado e o íbis de Thot.
// III sala de escrita com cobertura na frente · IV nave alta no meio, duas alas de arquivo e um íbis · V em escolha: A sala das colunas · B recinto murado com lago.
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { medidasCoberta } from '../coberta.js';
import { mats, frustum, cornice, door, win, jar, hang, coberta, royalTiles, enclosure } from './egypt-homes.js';

const { EDGE_PX, scene, P: Q, shape, pen, beam, oval, tone, lathe, lid, soil, pad, standard, under } = K;
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', DARK = '#2b1410', PAPYRUS = '#f3e2ac', SKIN = '#b8764a', LINEN = '#efe6cc';
const OT = 1.2;
const SAIDA = 0.26;
// onde a porta tem de ficar para cair no meio do vão dos pilares NA TELA (o pilar anda para a frente, a porta não)
const portaNoVao = (parede, yf, y1) => { const { pilares: [a, z] } = medidasCoberta(parede, yf, SAIDA, yf + 0.18, 0.06); return (a + z) / 2 - (yf + 0.18 - y1); };

const front = (b, x0, y0, x1, y1, h) => { if (dr.track.boxes) dr.track.boxes.push([b.x + 1 + x0, b.y + 1 + y0, x1 - x0, y1 - y0, h, 0]); };
function ground(era, m) {
  soil(1.06, { c: '#9c7747', k: 0.7 });
  if (era < 4) return;
  pad(0.98, m.floor, 0.1, 1.4);
  if (era === 5) royalTiles(0.98, 0.1, m.floor);
  for (let i = -3; i <= 3; i++) { pen([Q(i * 0.27, -0.94, 0.3), Q(i * 0.27, 0.94, 0.3)], 'rgba(110,80,40,.16)', 0.9); pen([Q(-0.94, i * 0.27, 0.3), Q(0.94, i * 0.27, 0.3)], 'rgba(110,80,40,.16)', 0.9); }
}
const bands = era => (M, len) => { if (era >= 4) for (const [h0, c] of [[2.6, RED], [5.8, TEAL], ...(era === 5 ? [[9, GOLD]] : [])]) shape([M(0, h0), M(len, h0), M(len, h0 + 2.5), M(0, h0 + 2.5)], c, null, 0.8); };
function block(x0, x1, y0, y1, h, m, era, b = 0.04) {
  const F = frustum(x0, x1, y0, y1, 0, h, b, m.wall, { courses: true, paint: (M, len) => { bands(era)(M, len); under(M, 0, len, h, 4, 0.18); } });
  cornice(x0 + b, x1 - b, y0 + b, y1 - b, h, m, { d: 5, o: 0.045, gold: era === 5, ring: true, slim: true });
  return { ...F, top: h + 5 };
}

// Arquivo na parede: moldura de pedra, prateleiras de madeira e as pontas dos rolos
function archive(M, s, h, cols, rows) {
  const cw = 5.6, ch = 5.6, w = cols * cw, t = rows * ch, a = s - w / 2;
  const box = (p, c, lw, k = 0) => shape([M(a - p, h - p), M(a + w + p, h - p), M(a + w + p, h + t + p + k), M(a - p, h + t + p + k)], c, null, lw);
  box(2.2, '#f4e6c2', 1.5, 0.8); box(0, DARK, 1);
  for (let j = 0; j < rows; j++) {
    pen([M(a, h + j * ch + 0.4), M(a + w, h + j * ch + 0.4)], '#a9794a', 1.3);
    for (let i = 0; i < cols; i++) {
      const cx = a + i * cw + cw / 2, cy = h + j * ch + 2.6;
      for (const [dx, dy] of (i + j) % 3 === 2 ? [[0, 0]] : [[-1.2, -0.1], [1.2, -0.1], [0, 1.7]]) {
        const p = M(cx + dx, cy + dy); oval(p[0], p[1], 1.35, 1.35, PAPYRUS, 0.7); oval(p[0], p[1], 0.45, 0.45, '#9a7040');
      }
    }
  }
}
// Pote alto com rolos de papiro em pé
function scrollJar(x, y, k = 1) {
  const tips = [[-2.6, 17, -1], [0.2, 20, 0], [2.8, 16.5, 1.2]];
  const [bx, by] = Q(x, y);
  for (const [dx, hh, lean] of tips) { beam([[bx + dx * k * 0.5, by - 9 * k], [bx + (dx + lean) * k, by - hh * k]], 2.4 * k, PAPYRUS); oval(bx + (dx + lean) * k, by - hh * k, 1.3 * k, 0.8 * k, '#c99c40', 0.6); }
  lathe(x, y, [[0, 0.05 * k], [3 * k, 0.085 * k], [9 * k, 0.09 * k], [11.5 * k, 0.075 * k]], '#b06a3e', M => pen([-3, -1, 1, 3].map(t => M(t * k, 7 * k)), LINEN, 1.2), 1.3);
}
// Escriba sentado de pernas cruzadas, com o papiro aberto no colo (de frente para nós)
function scribe(x, y) {
  const [cx, cy] = Q(x, y), at = (dx, dy) => [cx + dx, cy + dy];
  shape([at(-12, 1), at(0, -5), at(12, 1), at(0, 7)], '#c6a05e', () => { for (let i = -8; i <= 8; i += 4) pen([at(i - 3, -4), at(i + 3, 6)], 'rgba(90,60,25,.45)', 0.8); }, 1.2);
  shape([at(-8.5, 1), at(-6, -3), at(6, -3), at(8.5, 1), at(3, 3.6), at(-3, 3.6)], SKIN, null, 1.2);
  shape([at(-5.4, -3.6), at(5.4, -3.6), at(6.6, 0), at(-6.6, 0)], LINEN, null, 1.1);
  shape([at(-4.2, -3.4), at(-4.8, -10.5), at(-2, -12), at(2, -12), at(4.8, -10.5), at(4.2, -3.4)], SKIN, null, 1.2);
  shape([at(-4, -10), at(-4.8, -15), at(-3, -18.6), at(3, -18.6), at(4.8, -15), at(4, -10), at(2.4, -10.6), at(-2.4, -10.6)], '#241812', null, 1.1);
  oval(cx, cy - 14.4, 2.8, 3.2, SKIN, 0.9);
  for (const g of [-1, 1]) oval(cx + g * 1.1, cy - 14.8, 0.5, 0.5, DARK);
  beam([at(-4.2, -9.6), at(-5.6, -4.6), at(-2.4, -2.6)], 1.9, SKIN); beam([at(4.2, -9.6), at(5.6, -4.6), at(2.4, -2.6)], 1.9, SKIN);
  shape([at(-7.4, -3.4), at(7.4, -3.4), at(7.4, 0.2), at(-7.4, 0.2)], PAPYRUS, () => { pen([at(-5, -2.2), at(4, -2.2)], 'rgba(60,35,15,.7)', 0.6); pen([at(-5, -0.9), at(2, -0.9)], 'rgba(60,35,15,.7)', 0.6); }, 0.9);
  for (const g of [-1, 1]) oval(cx + g * 7.4, cy - 1.6, 1.2, 2.2, '#c99c40', 0.8);
}
// Íbis de Thot sobre o pedestal. `g` = lado para onde o bico aponta
function ibis(x, y, m, era, g = 1) {
  const gold = era === 5, INK = '#231c28';
  frustum(x - 0.11, x + 0.11, y - 0.11, y + 0.11, 0, 8, 0.02, gold ? m.trim : m.granite, { w: 1.4 });
  const [cx, cy] = Q(x, y, 8), at = (dx, dy) => [cx + dx * g, cy + dy];
  for (const d of [-1.4, 1.6]) { beam([at(d, -7), at(d - 0.6, -3.6), at(d, -0.6)], 0.8, INK); pen([at(d, -0.6), at(d + 2.4, -0.4)], INK, 1.2); }
  shape([at(-5, -9), at(-3, -13), at(1, -14.4), at(5, -13), at(5, -9.6), at(2, -6.8), at(-2, -6.8)], '#fdf8ea', null, 1.3);
  shape([at(-10, -6), at(-4.6, -11), at(-0.6, -9), at(-3, -7)], INK, null, 0.9);   // penas da cauda
  shape([at(2.4, -12.6), at(4.6, -16), at(4, -19), at(5.6, -21.4), at(8, -21), at(8.6, -19.6), at(6.2, -18.4), at(6.4, -16), at(5.4, -12.4)], INK, null, 0.9);   // pescoço e cabeça
  shape([at(7.6, -21.2), at(11, -19.6), at(12.8, -16.4), at(13, -12.6), at(11.6, -16), at(10, -18), at(7.8, -19.2)], gold ? GOLD : INK, null, 0.8);   // bico curvo
  oval(...at(7, -20.2), 0.6, 0.6, '#fdf8ea');
  if (gold) { oval(...at(5, -25), 2.4, 2.4, '#f4f1e4', 1); pen([at(2, -25.6), at(3, -23.2), at(5, -22.4), at(7, -23.2), at(8, -25.6)], GOLD, 1.3); }
}

// III: sala de escrita e, à direita, o arquivo baixo; na frente a cobertura onde o escriba trabalha
function eraIII(b, m, team) {
  const x0 = -0.92, x1 = 0.18, y0 = -0.88, y1 = -0.1, h = 44, len = (x1 - x0) * EDGE_PX;
  front(b, x0, y0, x1, y1, h);
  const F = block(x0, x1, y0, y1, h, m, 3);
  const yf = y1 - 0.03, parede = [x0 + 0.04, x1 - 0.04];
  door(F.L, (portaNoVao(parede, yf, y1) - x0) * EDGE_PX, 10, 18, m, { small: true });
  for (const u of [0.3, 0.7]) win(F.R, (y1 - y0) * EDGE_PX * u, 24, m, 4.4, 6);
  const W = block(0.22, 0.92, -0.82, -0.1, 28, m, 3);
  archive(W.L, 0.35 * EDGE_PX, 6, 3, 3);
  win(W.R, 0.36 * EDGE_PX, 13, m, 4.4, 6);
  coberta(parede, yf, m, { saida: SAIDA, h0: 32, r: 0.06, cores: [TEAL, RED] });
  standard(-0.88, 0.84, 36, { team: team.c, dark: team.d }, false, 8, 15);
  scribe(0.24, 0.78);
  scrollJar(0.66, 0.34, 0.85); jar(0.84, 0.54, 0.8);
}
// IV: nave alta no meio e duas alas de arquivo iguais, NA MESMA LINHA (pedido do Gabriel, 29/12)
function eraIV(b, m, team) {
  front(b, -0.92, -0.9, 0.92, -0.06, 56);
  const ala = x => { const A = block(x, x + 0.58, -0.66, -0.06, 30, m, 4); archive(A.L, 0.29 * EDGE_PX, 9, 2, 3); return A; };
  ala(-0.92);
  const F = block(-0.32, 0.32, -0.9, -0.06, 54, m, 4);
  const s = 0.32 * EDGE_PX - OT;
  door(F.L, s, 11, 20, m, {});
  for (const d of [-5.4, 5.4]) win(F.L, s + d + OT, 39, m, 4.4, 7);
  hang(F.R, 0.56 * EDGE_PX, 51, 8, 13, team, false);
  win(ala(0.34).R, 0.3 * EDGE_PX, 15, m, 4.4, 6);
  ibis(-0.1, 0.86, m, 4, 1);
  scrollJar(0.42, 0.9, 0.9);
  scribe(0.88, 0.66);
}
// Lua de Thot (disco e crescente) no plano da parede
function moon(M, s, h) {
  const ring = (r, dy, n = 14) => Array.from({ length: n }, (_, i) => M(s + Math.cos(i / n * Math.PI * 2) * r, h + dy + Math.sin(i / n * Math.PI * 2) * r));
  shape([M(s - 5.4, h + 1), M(s - 4, h - 2.6), M(s, h - 4.4), M(s + 4, h - 2.6), M(s + 5.4, h + 1), M(s + 2.8, h - 1.2), M(s, h - 1.8), M(s - 2.8, h - 1.2)], GOLD, null, 1);
  shape(ring(3, 1.6), '#f4f1e4', null, 1.1);
}
// V, opção A: sala das colunas. Corpo largo e simétrico, nave central levantada acima do telhado com janelas em grade
function eraVa(b, m, team) {
  front(b, -0.94, -0.9, 0.94, -0.12, 72);
  const w = 1.84, len = w * EDGE_PX;
  const H = block(-0.92, 0.92, -0.9, -0.12, 34, m, 5);
  const N = frustum(-0.46, 0.46, -0.78, -0.34, 39, 66, 0.03, m.wall, { courses: true, paint: (M, l) => under(M, 0, l, 66, 4, 0.18) });
  cornice(-0.43, 0.43, -0.75, -0.37, 66, m, { d: 5, o: 0.045, gold: true, ring: true, slim: true });
  const nl = 0.92 * EDGE_PX;
  for (const u of [0.16, 0.38, 0.62, 0.84]) win(N.L, u * nl, 43, m, 4.2, 8);
  hang(N.R, 0.22 * EDGE_PX, 61, 7, 16, team, true);
  door(H.L, len / 2 - OT, 11, 19, m, { small: true });
  for (const u of [0.19, 0.81]) archive(H.L, u * len, 9, 2, 3);
  win(H.R, 0.39 * EDGE_PX, 16, m, 4.4, 7);
  moon(N.L, nl / 2, 60);
  ibis(-0.2, 0.84, m, 5, 1);
  scribe(0.82, 0.62);
  scrollJar(0.42, 0.9, 0.9);
}
// Lago do íbis: borda de pedra, água, lótus e touceiras de papiro
function ibisPond(x0, x1, y0, y1, m) {
  shape([Q(x0, y1), Q(x1, y1), Q(x1, y0), Q(x0, y0)], m.trim, null, 1.5);
  const a = 0.07;
  shape([Q(x0 + a, y1 - a), Q(x1 - a, y1 - a), Q(x1 - a, y0 + a), Q(x0 + a, y0 + a)], '#3f93ad', () => pen([Q(x0 + 0.14, y0 + 0.18), Q(x1 - 0.16, y0 + 0.18)], 'rgba(220,245,250,.7)', 1.3), 1.2);
  for (const [u, v] of [[0.3, 0.7], [0.72, 0.38]]) { const p = Q(x0 + (x1 - x0) * u, y0 + (y1 - y0) * v); oval(p[0], p[1], 3.6, 1.9, '#4f8a3c', 0.9); oval(p[0] + 1, p[1] - 1.6, 1.5, 1.4, '#f4dbe4', 0.8); }
}
function reeds(x, y) {
  const [cx, cy] = Q(x, y);
  for (const [dx, h] of [[-4, 13], [0, 18], [4, 14]]) { beam([[cx + dx * 0.3, cy], [cx + dx, cy - h]], 1, '#4f8a3c'); for (const t of [-3, 0, 3]) pen([[cx + dx, cy - h], [cx + dx + t, cy - h - 3.6]], '#7fae4a', 1.2); }
}
// V, opção B: recinto murado. Sala alta no fundo, arquivo dos dois lados da porta e o lago do íbis no pátio
function eraVb(b, m, team) {
  front(b, -0.94, -0.94, 0.94, 0.94, 58);
  const yard = enclosure(-0.96, 0.96, -0.96, 0.96, 7, m, { closed: true, gap: [-0.24, 0.24] });
  yard.back();
  const w = 1.6, len = w * EDGE_PX;
  const T = block(-0.42, 0.42, -0.92, -0.58, 60, m, 5);
  for (const u of [0.25, 0.5, 0.75]) win(T.L, u * 0.84 * EDGE_PX, 48, m, 4.4, 7);
  const H = block(-0.8, 0.8, -0.78, -0.32, 36, m, 5);
  door(H.L, len / 2 - OT, 11, 20, m, { small: true });
  for (const u of [0.19, 0.81]) archive(H.L, u * len, 10, 2, 3);
  hang(H.R, 0.24 * EDGE_PX, 29, 7, 15, team, true);
  ibisPond(-0.74, -0.16, 0.08, 0.62, m);
  reeds(-0.66, 0.18);
  ibis(-0.42, 0.38, m, 5, 1);
  // a ponta do muro que aparece no vão do portão precisa de tampa, senão vira um buraco (cobrança do Gabriel, 29/12)
  yard.front(() => {
    const x = -0.24, ye = 0.96, yi = ye - 0.17, yt = ye - 0.035;
    shape([Q(x, ye, 0), Q(x, yi, 0), Q(x, yi, 7), Q(x, yt, 7)], tone(m.low, 0.72), null, 1.6);
  });
}
function library(b, era, team) {
  const m = mats(era);
  ground(era, m);
  [eraIII, eraIV, b.libV === 'b' ? eraVb : eraVa][era - 3](b, m, team);   // libV: só para comparar as opções da V
}
export const drawEgyptLibraryArt = (b, era, team) => scene(b, () => library(b, Math.max(3, era), team));
