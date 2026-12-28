// Parte 13 do docs/jogo/16: Forja de bronze (Eras II a V) e Santuário (Eras III a V), lote 2x2.
// Perfil: docs/arte/civ/egito.md. Piso pela proposta em avaliação: terra batida até a III, pedra na IV e V.
// Aprovados pelo Gabriel (28/12/2026). A Forja I usa a II e o Santuário I–II usa a III. Obra, dano e ruína em site-art.js (EG_PLAN).
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, cornice, door, win, jar, hang, column, roofSlab, sunDisc, royalTiles } from './egypt-homes.js';
import { pedestal } from './relic-art.js';

const { OUT, EDGE_PX, scene, P: Q, shape, pen, beam, oval, tone, lathe, lid, lerp, trace, soil, pad, pennant, standard, under, rock } = K;
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', PALM = '#8a6236', DARK = '#2b1410';
const BRONZE = '#c8862f', COPPER = '#c9743a', WOOD = '#a9794a', CLAY = '#b9764a';
const OT = 1.2;   // o centro exato de porta parece torto na vista inclinada

// ---------- peças ----------
const front = (b, x0, y0, x1, y1, h) => { if (dr.track.boxes) dr.track.boxes.push([b.x + 1 + x0, b.y + 1 + y0, x1 - x0, y1 - y0, h, 0]); };
function ground(b, era, m) {
  if (b.piso && era <= 3 && b.type !== 'chapel') return void soil(1.06, { c: '#9c7747', k: 0.7 });   // proposta; o Santuário (importante) mantém o piso na III
  soil(1.06, { c: '#9c7747', k: 0.7 });
  if (era < 4) return;
  pad(0.98, m.floor, 0.1, 1.4);
  if (b.piso && era === 5) royalTiles(0.98, 0.1, m.floor);
  for (let i = -3; i <= 3; i++) { pen([Q(i * 0.27, -0.94, 0.3), Q(i * 0.27, 0.94, 0.3)], 'rgba(110,80,40,.16)', 0.9); pen([Q(-0.94, i * 0.27, 0.3), Q(0.94, i * 0.27, 0.3)], 'rgba(110,80,40,.16)', 0.9); }
}
const bands = era => (M, len) => { if (era >= 4) for (const [h0, c] of [[2.6, RED], [5.8, TEAL], ...(era === 5 ? [[9, GOLD]] : [])]) shape([M(0, h0), M(len, h0), M(len, h0 + 2.5), M(0, h0 + 2.5)], c, null, 0.8); };
const moldD = era => era === 2 ? 3.5 : 5;
// Bloco de telhado plano: paredes inclinadas e a moldura da era
function block(x0, x1, y0, y1, h, m, era, b = 0.04) {
  const F = frustum(x0, x1, y0, y1, 0, h, b, m.wall, { courses: true, brick: era === 2, paint: (M, len) => { bands(era)(M, len); under(M, 0, len, h, 4, 0.18); } });
  cornice(x0 + b, x1 - b, y0 + b, y1 - b, h, m, { d: moldD(era), o: era === 2 ? 0.025 : 0.045, paint: era >= 3, gold: era === 5, ring: true, slim: true });
  return { ...F, top: h + moldD(era) };
}
// Colunas recortadas na borda de baixo da laje
function columns(xs, y, x0, x1, y0, y1, h, m, rad) {
  const c = dr.ctx; c.save();
  trace([Q(x0 - 1, y1, h), Q(x1, y1, h), Q(x1, y0, h), Q(x1 + 1, y0, h), Q(x1 + 1, y0, -40), Q(x0 - 1, y1, -40)]); c.clip();
  for (const x of xs) column(x, y, 0, h + 6, m, rad, undefined, 7);
  c.restore();
}

// ================================================================ FORJA
// Khopesh pendurado no plano M: cabo, haste e a lâmina em foice
function khopesh(M, s, h) {
  const p = (a, b) => M(s + a, h + b);
  oval(...p(0, 8.6), 1, 1, '#4a2a18', 0.6);
  beam([p(0, 7.4), p(0, 2.6)], 1.7, '#6d4426');
  shape([p(-0.8, 2.8), p(0.8, 2.8), p(1, -0.6), p(3.2, -2.4), p(3.8, -5.2), p(2.6, -8), p(-0.2, -9), p(1.4, -6.6), p(1.8, -4.6), p(0.8, -3), p(-1, -1.2)], BRONZE, null, 1.1);
}
// Lingote de cobre em forma de couro, encostado em pé
function ingot(x, y, k = 1) {
  const M = (s, z) => Q(x + s * k / EDGE_PX, y, z * k);
  shape([M(-6, 13), M(-3, 11.6), M(3, 11.6), M(6, 13), M(4.6, 8.5), M(4.6, 5), M(6, 0), M(3, 1.6), M(-3, 1.6), M(-6, 0), M(-4.6, 5), M(-4.6, 8.5)], COPPER, () => pen([M(-3, 9), M(1.5, 9.4)], '#f0b07a', 1.2), 1.4);
}
// Fole de pote: dois discos de barro com couro, pisados, e o cano de junco até a fornalha
function bellows(x, y, to) {
  beam([Q(x, y, 4), Q(...to, 5)], 1.6, '#bd9a52');
  lathe(x, y, [[0, 0.085], [5, 0.075]], CLAY, null, 1.3); lid(x, y, 0.075, 5, '#8f5433', 1);
  const [px, py] = Q(x, y, 6); oval(px, py, 3.6, 2, '#d9bd87', 1); oval(px, py - 1, 1.3, 1, '#6d4426', 0.6);
}
// Fornalha de chão com o cadinho incandescente
function hearthPot(x, y) {
  const [cx, cy] = Q(x, y);
  oval(cx, cy + 1, 13, 6.5, '#4a3a2c', 1.2);
  for (let i = 0; i < 9; i++) { const a = Math.PI + (i + 0.5) / 9 * Math.PI; rock(cx + Math.cos(a) * 11, cy + Math.sin(a) * 5.5, 2.8, CLAY); }
  lathe(x, y, [[1, 0.075], [5, 0.1], [8, 0.085]], '#6f4a36', null, 1.3); lid(x, y, 0.085, 8, '#f07a26', 1.1);
  const p = Q(x, y, 8); oval(p[0], p[1], 2, 1, '#ffd36a');
  K.campfire(Q(x, y, 8), 0.34);
  for (let i = 0; i < 9; i++) { const a = (i + 0.5) / 9 * Math.PI; rock(cx + Math.cos(a) * 11, cy + 1 + Math.sin(a) * 5.5, 2.8, CLAY); }
}
// Forno de barro em cúpula, boca para a frente e a fumaça saindo por cima
function domeKiln(x, y, r, H) {
  lathe(x, y, [[0, r], [H * 0.45, r * 0.96], [H * 0.72, r * 0.72], [H * 0.9, r * 0.44], [H, r * 0.2], [H + 4, r * 0.22]], CLAY, M => { for (const h of [H * 0.3, H * 0.6]) pen([-1, -0.6, -0.2, 0.2, 0.6, 1].map(t => M(t * M.a, h)), 'rgba(80,40,20,.35)', 1); }, 1.8);
  lid(x, y, r * 0.22, H + 4, DARK, 1.1);
  mouth(x + r * 0.2, y + r * 0.92, 7, 11);
  K.plume(Q(x, y, H + 7));
}
// Boca acesa, no plano de frente
function mouth(x, y, w, h) {
  const M = (s, z) => Q(x + s / EDGE_PX, y, z), v = w / 2;
  const arc = [M(-v, 0.5), M(v, 0.5), M(v, h * 0.6), M(v * 0.6, h * 0.92), M(0, h), M(-v * 0.6, h * 0.92), M(-v, h * 0.6)];
  shape(arc, DARK, () => { const p = M(0, 2); oval(p[0], p[1], w * 0.7, h * 0.45, 'rgba(240,122,38,.85)'); oval(p[0], p[1] + 0.5, w * 0.4, h * 0.24, '#ffc35a'); }, 1.5);
}
// Chaminé de pedra inclinada, com a gola da era e a fornalha embaixo
function chimney(x0, x1, y0, y1, h, m, era) {
  const b = 0.07, F = frustum(x0, x1, y0, y1, 0, h, b, m.low, { courses: true, paint: (M, len) => { bands(era)(M, len); under(M, 0, len, h, 3, 0.2); } });
  cornice(x0 + b, x1 - b, y0 + b, y1 - b, h, m, { d: 4.5, o: 0.04, gold: era === 5, ring: true, slim: true });
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  lid(cx, cy, 0.1, h + 5, DARK, 1.2); K.plume(Q(cx, cy, h + 8));
  return F;
}
// Bigorna de pedra com o martelo e a lâmina em trabalho
function stoneAnvil(x, y) {
  frustum(x - 0.11, x + 0.11, y - 0.08, y + 0.08, 0, 8, 0.015, '#8d8a86', { w: 1.5 });
  beam([Q(x - 0.08, y, 9.4), Q(x + 0.08, y + 0.01, 9.4)], 1.8, BRONZE);
  beam([Q(x + 0.02, y - 0.02, 10), Q(x + 0.2, y - 0.08, 15)], 1.6, WOOD);
  rock(...Q(x + 0.02, y - 0.02, 11.4), 2.6, '#5d5a58');
}
function forge(b, era, team) {
  const m = mats(era);
  ground(b, era, m);
  const v = era === 5;
  const x0 = -0.94, x1 = -0.2, y0 = -0.86, y1 = 0.02, h = [0, 0, 24, 31, 35, 37][era], len = (x1 - x0) * EDGE_PX, rw = (y1 - y0) * EDGE_PX;
  front(b, x0, y0, x1, y1, h);
  // oficina, à esquerda; a fornalha fica à direita, sem passar por cima da moldura dela
  if (v) block(x0, x1, y0, -0.46, 54, m, era);   // Era V: salão alto atrás
  const F = block(x0, x1, v ? -0.46 : y0, y1, h, m, era);
  const fw = v ? (y1 + 0.46) * EDGE_PX : rw;
  if (era === 2) {
    door(F.L, len / 2 - OT, 9, 14, m, { frame: false });
    win(F.R, rw * 0.5, 9, m, 5, 6);
    pennant(Q(-0.57, -0.42, F.top), 14, 14, team.c, team.d, false, (b.id || 0) * 1.7);
  } else if (era === 3) {
    door(F.L, len / 2 - OT, 9, 15, m, { small: true });
    khopesh(F.R, rw * 0.32, 14); khopesh(F.R, rw * 0.68, 14);
  } else {   // IV e V: pórtico de dois pilares, do tamanho exato da fachada
    const yf = y1 + 0.24, yc = yf - 0.07, ph = 27, xd = (x0 + x1) / 2 - (yc - y1);
    door(F.L, (xd - x0) * EDGE_PX, 9, 15, m, { small: true });
    for (const u of [0.3, 0.7]) khopesh(F.R, fw * u, 18);
    columns([x0 + 0.1, x1 - 0.1], yc, x0, x1, y1, yf, ph, m, 0.065);
    roofSlab(x0, x1, y1, yf, ph, ph + 4.5, m, v ? [TEAL, GOLD, RED, GOLD] : [TEAL, RED], v);
  }
  if (era === 2) domeKiln(0.64, -0.5, 0.31, 27);
  else {
    const H = [0, 0, 0, 40, 46, 54][era], C = chimney(0.42, 0.94, -0.82, -0.3, H, m, era);
    mouth(0.66, -0.295, 9, 14);
    if (era === 3) win(C.R, 0.26 * EDGE_PX, 20, m, 4, 6);
    else hang(C.R, 0.26 * EDGE_PX, H - 7, 9, v ? 22 : 18, team, v);
  }
  if (era === 3) standard(-0.92, 0.8, 36, { team: team.c, dark: team.d }, false, 8, 15);
  // pátio de trabalho na frente
  stoneAnvil(-0.68, 0.7);
  bellows(-0.02, 0.5, [0.34, 0.52]); bellows(0.12, 0.74, [0.44, 0.62]);
  hearthPot(0.44, 0.55);
  ingot(0.88, 0.36); if (era >= 4) ingot(0.92, 0.08, 0.85);
}

// ================================================================ SANTUÁRIO
// Mesa de oferendas: pé de pedra, tampo e os pães e lótus por cima
function offering(x, y, m, era) {
  lathe(x, y, [[0, 0.075], [2, 0.045], [9, 0.035], [11, 0.09]], era === 5 ? GOLD : m.trim, null, 1.3);
  lid(x, y, 0.09, 11, era === 5 ? '#f6d36a' : '#fbf0d0', 1.1);
  const p = Q(x, y, 12.4); oval(p[0] - 2.4, p[1], 2, 1.5, '#d99a4a', 0.9); oval(p[0] + 2.2, p[1] + 0.3, 1.8, 1.4, '#c8402f', 0.9); oval(p[0], p[1] - 1.4, 1.6, 1.8, '#f4dbe4', 0.8);
}
// Estrado baixo com a rampa curta na frente da porta
function dais(x0, x1, y0, y1, h, m, xr) {
  frustum(x0, x1, y0, y1, 0, h, 0.015, m.trim, { w: 1.5, tc: tone(m.floor, 1.03) });
  const a = xr - 0.17, z = xr + 0.17, y2 = y1 + 0.24;
  shape([Q(a, y1, h), Q(z, y1, h), Q(z, y2, 0), Q(a, y2, 0)], tone(m.trim, 1.02), () => { for (let t = 0.2; t < 1; t += 0.2) pen([Q(a, lerp(y1, y2, t), h * (1 - t)), Q(z, lerp(y1, y2, t), h * (1 - t))], 'rgba(110,70,30,.45)', 1); }, 1.5);
  shape([Q(z, y1, 0), Q(z, y1, h), Q(z, y2, 0)], tone(m.trim, 0.72), null, 1.3);
}
function sanctuary(b, era, team) {
  const m = mats(era);
  ground(b, era, m);
  let spots;
  if (era === 3) {   // capela de uma cela sobre um estrado
    const x0 = -0.5, x1 = 0.46, y0 = -0.82, y1 = -0.02, h = 34, len = (x1 - x0) * EDGE_PX, xd = (x0 + x1) / 2 - 0.03;
    front(b, x0, y0, x1, y1, h + 4);
    dais(-0.72, 0.68, -0.92, 0.2, 4, m, xd);
    const F = frustum(x0, x1, y0, y1, 4, h + 4, 0.07, m.wall, { courses: true, paint: (M, l) => under(M, 0, l, h + 4, 4, 0.18) });
    cornice(x0 + 0.07, x1 - 0.07, y0 + 0.07, y1 - 0.07, h + 4, m, { d: 7, o: 0.09, gold: false, ring: true, slim: true });
    const up = (s, hh) => F.L(s, hh + 4); up.side = 'L';
    door(up, len / 2 - OT, 11, 18, m, {});
    win(F.R, (y1 - y0) * EDGE_PX * 0.5, 19, m, 5, 7);
    standard(-0.86, 0.14, 38, { team: team.c, dark: team.d }, false, 8, 16);
    spots = [[0.12, 0.9], [0.9, 0.12]];
  } else {   // IV e V: pilono em miniatura na frente da cela
    const v = era === 5, th = v ? 58 : 48, ch = v ? 40 : 33, yb = -0.34, yf = 0.04;
    front(b, -0.82, -0.86, 0.82, yf, th);
    if (v) {   // cela alta atrás, com o disco solar
      const C = block(-0.44, 0.44, -0.9, -0.3, 52, m, era);
      for (const u of [0.3, 0.7]) win(C.R, 0.52 * EDGE_PX * u, 36, m, 4.4, 6.5);
    } else block(-0.44, 0.44, -0.86, -0.3, 30, m, era);
    const tower = x => {
      const T = block(x, x + 0.46, yb, yf, th, m, era, 0.06), s = 0.23 * EDGE_PX;
      hang(T.L, s, th - 5, 8, v ? 26 : 21, team, v);
      return T;
    };
    tower(-0.88);
    // portal entre as duas torres, do tamanho do vão
    const G = frustum(-0.42, 0.42, yb + 0.06, yf - 0.06, 0, ch, 0, m.trim, { courses: true });
    cornice(-0.39, 0.39, yb + 0.08, yf - 0.08, ch, m, { d: 4.5, o: 0.03, gold: v, ring: true, slim: true });
    const sd = 0.42 * EDGE_PX - 1.6;
    door(G.L, sd, 10, v ? 19 : 17, m, { small: true });
    sunDisc(G.L, sd, v ? 34 : 28, v ? 0.55 : 0.42);
    tower(0.42);
    spots = [[0.12, 0.9], [0.9, 0.12]];
  }
  // como na Capela: a relíquia toma o lugar do enfeite (aqui, a mesa de oferendas)
  spots.forEach(([x, y], i) => b.relics && b.relics[i] ? pedestal(x, y, era, b.relics[i]) : offering(x, y, m, era));
}

export const drawEgyptForgeArt = (b, era, team) => scene(b, () => forge(b, Math.max(2, era), team));
export const drawEgyptSanctuaryArt = (b, era, team) => scene(b, () => sanctuary(b, Math.max(3, era), team));
