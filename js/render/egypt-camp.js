// Acampamento de estrangeiros (substituto egípcio da Taverna), lote 3x3, uma versão por era (II a V).
// Líbios, núbios e cananeus acampados a serviço do Egito. A cerca de escudos vem dos relevos do
// acampamento de Ramsés II em Kadesh. Desenho ainda NÃO ligado ao jogo: aguarda aprovação do Gabriel.
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, cornice, door, win, jar, hang, column, sunDisc, royalTiles, enclosure } from './egypt-homes.js';

const { OUT, EDGE_PX, scene, P: Q, shape, pen, beam, oval, tone, lathe, lid, lerp, soil, pad, pennant, standard, under, campfire, lit } = K;
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', LINEN = '#efe6cc', WOOD = '#9a6a3a', HIDE = '#d9b98a', HIDE_D = '#8f6234', BRONZE = '#c8862f', DARK = '#2b1a10';
const front = (b, x0, y0, x1, y1, h) => { if (dr.track.boxes) dr.track.boxes.push([b.x + 1.5 + x0, b.y + 1.5 + y0, x1 - x0, y1 - y0, h, 0]); };

function ground(era, m) {
  soil(1.62, { c: '#9c7747', k: 0.66 });
  if (era < 4) return;
  pad(1.47, m.floor, 0.1, 1.5);
  if (era === 5) royalTiles(1.47, 0.1, m.floor);
}

// ---------- as três tendas ----------
const rod = (a, b, w, c) => beam([Q(...a), Q(...b)], w, c);
const shadow = (x, y, rx) => oval(...Q(x, y), rx, rx * 0.45, 'rgba(40,25,5,.22)');
// CANANEUS: tenda de lã listrada, cumeeira no eixo x, boca aberta na ponta de cá
function canaanTent(x, y, w, d, h, team, gold) {
  const x0 = x - w, x1 = x + w, y0 = y - d, y1 = y + d, r = [x0 + 0.04, y, h], s = [x1 - 0.04, y, h];
  shadow(x, y + 0.04, (w + d) * 34);
  const R = (a, b, c) => [Q(...a), Q(...b), Q(...c)];
  shape(R([x0, y0, 0], [x0, y1, 0], r), tone('#c9a76a', 0.7), null, 1.4);
  // água da frente
  const slope = [Q(x0, y1), Q(x1, y1), Q(...s), Q(...r)];
  shape(slope, '#e3cfa0', () => {
    const stripe = (u, v, c) => shape([Q(lerp(x0, x1, u), y1), Q(lerp(x0, x1, v), y1), Q(lerp(r[0], s[0], v), y, h), Q(lerp(r[0], s[0], u), y, h)], c, null, 0);
    stripe(0.1, 0.22, RED); stripe(0.34, 0.4, TEAL); stripe(0.56, 0.68, RED); stripe(0.8, 0.86, TEAL);
    pen([Q(x0, y1 - d * 0.08, h * 0.08), Q(x1, y1 - d * 0.08, h * 0.08)], gold ? GOLD : '#7a5432', 2);
  }, 1.7);
  // boca da tenda (empena da direita)
  const g = [Q(x1, y1, 0), Q(x1, y0, 0), Q(...s)];
  shape(g, tone('#e3cfa0', 0.74), () => { shape([Q(x1, y + d * 0.55), Q(x1, y - d * 0.55), Q(x1, y, h * 0.66)], DARK, null, 1); }, 1.7);
  shape([Q(x1, y + d * 0.55), Q(x1, y + d * 0.02, 0), Q(x1, y, h * 0.66)], team.c, null, 1.1);   // aba da entrada na cor do time
  rod(r, s, 2.2, WOOD);
  for (const [px, py] of [[x0, y], [x1, y]]) { const p = Q(px, py, h); beam([p, [p[0], p[1] - 4]], 1.6, WOOD); oval(p[0], p[1] - 5, 1.6, 1.6, gold ? GOLD : BRONZE, 0.9); }
  for (const [a, b] of [[[x0, y1], [x0 - 0.13, y1 + 0.13]], [[x1, y1], [x1 + 0.13, y1 + 0.13]]]) { pen([Q(a[0], a[1], h * 0.08), Q(...b)], '#e8d8a8', 1); oval(...Q(...b), 1.4, 0.9, WOOD, 0.7); }
}
// NÚBIOS: cabana em cúpula de esteiras trançadas (como as das aldeias do sul), porta baixa e pele pendurada
function nubianHut(x, y, rad, h, team, gold) {
  shadow(x, y + 0.04, rad * 52);
  lathe(x, y, [[0, rad * 0.96], [h * 0.35, rad], [h * 0.68, rad * 0.82], [h * 0.9, rad * 0.45], [h, rad * 0.1]], '#c79a5a', M => {
    const a = M.a ?? 20;
    for (const z of [h * 0.22, h * 0.5, h * 0.74]) pen([-1, -0.6, -0.2, 0.2, 0.6, 1].map(t => M(t * a, z)), z > h * 0.4 && z < h * 0.6 ? team.c : '#7a4f28', z > h * 0.4 && z < h * 0.6 ? 3.2 : 1.6);
    for (let t = -0.9; t <= 0.9; t += 0.22) pen([M(t * a, 0), M(t * a * 0.92, h * 0.45), M(t * a * 0.4, h * 0.95)], 'rgba(100,60,25,.45)', 0.9);
  }, 1.7);
  lid(x, y, rad * 0.12, h, '#7a4f28', 1);
  const [px, py] = Q(x, y, h); beam([[px, py], [px, py - 6]], 1.6, WOOD); oval(px, py - 7, 1.9, 1.9, gold ? GOLD : '#f3ead2', 0.9);
  // porta baixa em arco, virada para a frente-esquerda
  const R = rad * 32 * Math.SQRT2, [cx, cy] = Q(x, y), dx = cx - R * 0.34, by = cy + R * 0.47;
  shape([[dx - 6.6, by - 1.4], [dx - 6.6, by - 11], [dx - 3.6, by - 16], [dx + 0.6, by - 16.6], [dx + 4.6, by - 13], [dx + 6.2, by - 7], [dx + 6.2, by + 1.6]], DARK, null, 1.5);
  pen([[dx - 8, by - 1], [dx - 8, by - 11], [dx - 4.4, by - 17.6], [dx + 1, by - 18.4], [dx + 6, by - 14], [dx + 7.8, by - 7], [dx + 7.8, by + 2]], '#e3c486', 1.8);
}
// LÍBIOS: tenda baixa e comprida de couro, de cumeeira cedida entre duas varas, com a aba da frente
// levantada em dois esteios, manchas de boi e plumas de avestruz
function libyanTent(x, y, w, d, h, team, gold) {
  const x0 = x - w, x1 = x + w, y0 = y - d, y1 = y + d, n = 18;
  shadow(x, y + 0.05, (w + d) * 36);
  const lift = u => Math.pow(Math.sin(Math.PI * (0.02 + u * 0.96)), 0.4) * (1 - 0.24 * Math.exp(-(((u - 0.5) / 0.17) ** 2)));
  const line = (yy, k) => Array.from({ length: n + 1 }, (_, i) => Q(lerp(x0, x1, i / n), yy, lift(i / n) * h * k));
  const ridge = line(y, 1.08), eave = line(y1, 0.62), back = line(y0, 0.62);
  // pano de trás, depois a parede da frente, a empena e a água da frente por cima
  shape([...back, ...ridge.slice().reverse()], tone(HIDE, 0.74), null, 1.5);
  shape([Q(x1, y1), eave[n], ridge[n], back[n], Q(x1, y0)], tone(HIDE, 0.66), null, 1.5);
  shape([Q(x0, y1), ...eave, Q(x1, y1)], tone(HIDE, 0.84), () => shape([Q(lerp(x0, x1, 0.2), y1, 0), Q(lerp(x0, x1, 0.22), y1, h * 0.7), Q(lerp(x0, x1, 0.78), y1, h * 0.7), Q(lerp(x0, x1, 0.8), y1, 0)], DARK, null, 1.2), 1.6);
  const roof = [...eave, ...ridge.slice().reverse()];
  shape(roof, HIDE, () => {
    for (const [u, v, r] of [[0.14, 0.45, 3.6], [0.33, 0.7, 2.8], [0.45, 0.25, 3.8], [0.68, 0.6, 4.2], [0.85, 0.3, 3]]) { const i = Math.round(u * n), a = eave[i], c = ridge[i]; oval(lerp(a[0], c[0], v), lerp(a[1], c[1], v), r, r * 0.66, HIDE_D); }
    for (const u of [0.28, 0.72]) { const i = Math.round(u * n); pen([eave[i], ridge[i]], 'rgba(90,55,25,.55)', 1); }
    pen(eave.map(p => [p[0], p[1] - 2.2]), team.c, 3.2);
  }, 1.6);
  for (const u of [0.24, 0.76]) {
    const i = Math.round(u * n), a = ridge[i], top = [a[0], a[1] - 6];
    beam([a, top], 1.8, WOOD); feather(top[0], top[1], u < 0.5 ? -0.3 : 0.3); if (gold) oval(top[0], top[1] + 1, 1.8, 1.8, GOLD, 0.9);
    rod([lerp(x0, x1, u), y1 + 0.02, 0], [lerp(x0, x1, u), y1 + 0.02, lift(u) * h * 0.62], 1.6, WOOD);
  }
}
// Pluma de avestruz: curva e farta, com a ponta caindo (não uma ponta de lança)
function feather(x, y, lean) {
  const d = lean < 0 ? -1 : 1;
  const pts = [[0, 1], [-1.6, -3], [-1.6, -7.4], [0.6, -10.6], [3.8, -11.6], [6.6, -10], [8, -6.4], [6, -7.2], [6.4, -4.6], [4.4, -6], [4, -3], [2.4, -4.6], [1.8, -1]].map(([u, v]) => [x + u * d, y + v]);
  shape(pts, '#fbf6e6', () => pen([[x, y], [x + 0.6 * d, y - 6], [x + 3.4 * d, y - 9.4], [x + 6.6 * d, y - 8]], '#b9ab8a', 0.9), 1.2);
}

// ---------- o que se vê no pátio ----------
// Escudo egípcio fincado no chão (topo redondo), no plano M, de face para fora
function shield(M, s, w, h, team, k = 0) {
  const v = w / 2, pts = [M(s - v, 0), M(s + v, 0)];
  for (let i = 0; i <= 8; i++) { const a = i * Math.PI / 8; pts.push(M(s + Math.cos(a) * v, h - v + Math.sin(a) * v)); }
  const skin = ['#e8ddc2', '#d9bd8a', '#e8ddc2'][k % 3];
  shape(pts, skin, () => {
    for (const [u, z] of [[-0.3, 0.7], [0.4, 0.34], [-0.2, 0.14]]) { const p = M(s + u * v * (k % 2 ? -1 : 1), z * h); oval(p[0], p[1], 1.6, 2, '#6a452a'); }
  }, 1.4);
  pen([...pts, pts[0]], team.c, 1.4);
  const c = M(s, h * 0.55); oval(c[0], c[1], 1.7, 1.9, BRONZE, 0.9);
}
// Cerca de escudos ao longo de um lado: de (ax,ay) a (bx,by)
function shieldRow(ax, ay, bx, by, team, h = 17) {
  const len = Math.hypot(bx - ax, by - ay) * EDGE_PX, n = Math.max(1, Math.round(len / 10)), w = len / n;
  const M = (s, z) => Q(lerp(ax, bx, s / len), lerp(ay, by, s / len), z);
  for (let i = 0; i < n; i++) shield(M, w * (i + 0.5), w + 0.4, h + (i % 2), team, i);
}
// Lingotes/anéis de ouro (o pagamento), balança pequena e o papiro do escriba sobre esteira
function payTable(x, y) {
  shape([Q(x - 0.34, y + 0.24, 0.5), Q(x + 0.34, y + 0.24, 0.5), Q(x + 0.34, y - 0.22, 0.5), Q(x - 0.34, y - 0.22, 0.5)], '#cfae66', () => { for (let u = x - 0.3; u < x + 0.34; u += 0.08) pen([Q(u, y - 0.22, 0.5), Q(u, y + 0.24, 0.5)], 'rgba(100,70,30,.45)', 0.8); }, 1.2);
  for (const [u, v] of [[-0.2, -0.1], [0.2, -0.1], [-0.2, 0.1], [0.2, 0.1]]) rod([x + u, y + v, 0], [x + u, y + v, 8], 1.8, '#7a5432');
  frustum(x - 0.25, x + 0.25, y - 0.15, y + 0.15, 8, 10, 0, WOOD, { w: 1.3 });
  shape([Q(x - 0.2, y - 0.08, 10.2), Q(x - 0.02, y - 0.08, 10.2), Q(x - 0.02, y + 0.1, 10.2), Q(x - 0.2, y + 0.1, 10.2)], '#f6ecd0', () => { for (const v of [-0.03, 0.03]) pen([Q(x - 0.17, y + v, 10.3), Q(x - 0.05, y + v, 10.3)], '#8a7350', 0.7); }, 0.9);
  for (const [u, v, z] of [[0.08, 0.04, 10.6], [0.15, -0.02, 10.6], [0.1, -0.06, 10.6], [0.11, 0, 12.6]]) { const [a, c] = Q(x + u, y + v, z); dr.ctx.beginPath(); dr.ctx.ellipse(a, c, 2.6, 1.5, 0, 0, 7); dr.ctx.lineWidth = 2.4; dr.ctx.strokeStyle = OUT; dr.ctx.stroke(); dr.ctx.lineWidth = 1.3; dr.ctx.strokeStyle = GOLD; dr.ctx.stroke(); }
}
// Armas dos três povos num cavalete: machado cananeu, maça núbia, bastão de arremesso líbio e arco
function weapons(x, y) {
  for (const u of [-0.36, 0.36]) { rod([x + u, y - 0.1, 0], [x + u, y, 15], 1.8, WOOD); rod([x + u, y + 0.1, 0], [x + u, y, 15], 1.8, WOOD); }
  rod([x - 0.42, y, 15], [x + 0.42, y, 15], 2, WOOD);
  const at = u => [Q(x + u, y + 0.12, 0.5), Q(x + u, y + 0.01, 21)];
  { const [a, b] = at(-0.24); beam([a, b], 1.5, '#c99a5c'); shape([[b[0] - 1, b[1] - 2], [b[0] + 6, b[1] - 3.4], [b[0] + 7, b[1] + 2], [b[0] + 3, b[1] + 0.6], [b[0] + 1, b[1] + 3.6], [b[0] - 1, b[1] + 2]], BRONZE, null, 1.1); }
  { const [a, b] = at(-0.07); beam([a, b], 1.6, '#6d4426'); oval(b[0], b[1] - 2, 3.4, 4.2, '#8d8a86', 1.3); oval(b[0] - 1, b[1] - 3.4, 1, 1.4, '#c9c6c0'); }
  { const [a, b] = at(0.1); beam([a, b, [b[0] + 4.6, b[1] - 4.6], [b[0] + 8, b[1] - 3]], 2.2, '#b98752'); }
  { const [a, b] = at(0.27); const c = [(a[0] + b[0]) / 2 + 6, (a[1] + b[1]) / 2 - 2]; pen([a, [b[0], b[1] - 5]], '#f3ead2', 0.8); beam([a, [c[0] - 2, c[1] + 8], c, [c[0] - 1, c[1] - 8], [b[0], b[1] - 5]], 1.5, '#a8602f'); }
}
const beer = (x, y) => { jar(x, y, 1.15); jar(x + 0.17, y - 0.02, 0.9, '#8f5433'); jar(x + 0.07, y + 0.14, 0.8, '#c7824a'); };
function fire(x, y, s = 1) {
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; if (Math.sin(a) <= 0) { const [p, q] = Q(x, y); oval(p + Math.cos(a) * 9, q + Math.sin(a) * 4.6, 2.6, 2, '#9b9082', 1); } }
  oval(...Q(x, y), 6.5, 3.2, '#3a2a1e');
  for (const d of [-0.11, 0.11]) rod([x - 0.11, y - d, 1.5], [x + 0.11, y + d, 1.5], 2.6, '#6b4426');
  campfire(Q(x, y, 2), 0.8 * s);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; if (Math.sin(a) > 0) { const [p, q] = Q(x, y); oval(p + Math.cos(a) * 9, q + Math.sin(a) * 4.6, 2.6, 2, '#aca190', 1); } }
}
const stand = (x, y, team) => standard(x, y, 40, { team: team.c, dark: team.d }, false, 9, 18);
function pedestal(x, y, era) {
  if (era > 3) return;
  lathe(x, y, [[0, 0.13], [4, 0.11]], '#e6cd98', null, 1.4); lid(x, y, 0.11, 4, '#f4e6c2', 1);
}

// ---------- as quatro eras ----------
// II: acampamento de chegada — as três tendas em meia-lua, fogueira no meio, sem cerca
function era2(b, m, team) {
  front(b, -1.25, -1.2, 1.2, -0.4, 36);
  pennant(Q(-0.02, -1.22), 46, 17, team.c, team.d, false, (b.id || 0) * 1.7);
  canaanTent(-0.68, -0.78, 0.5, 0.36, 33, team);
  nubianHut(0.7, -0.72, 0.43, 34, team);
  libyanTent(-0.74, 0.42, 0.46, 0.26, 24, team);
  weapons(0.96, 0.02);
  fire(-0.04, 0.16);   // a chama é desenhada por cima de tudo: nada pode ficar atrás dela
  payTable(0.66, 0.84);
  beer(-0.72, 1.06);
}
// III: acampamento de campanha — cerca de escudos em volta e estandarte; pátio folgado
function era3(b, m, team) {
  front(b, -1.2, -1.2, 1.2, -0.3, 40);
  const r = 1.36;
  shieldRow(-r, -r, r, -r, team); shieldRow(-r, -r, -r, r, team);
  canaanTent(-0.66, -0.78, 0.48, 0.34, 33, team);
  nubianHut(0.64, -0.72, 0.42, 37, team);
  libyanTent(-0.74, 0.34, 0.44, 0.25, 24, team);
  fire(0.08, 0.12);
  payTable(0.74, 0.62);
  shieldRow(r, -r, r, r, team, 12);
  shieldRow(-r, r, -0.3, r, team, 12); shieldRow(0.36, r, r, r, team, 12);
  pedestal(1.2, -1.14, 3); stand(1.2, -1.14, team);
}
// Casa dos capitães: bloco de telhado plano com a porta, pano do time e escudos pendurados
function captains(x0, x1, y0, y1, h, m, era, team) {
  const F = frustum(x0, x1, y0, y1, 0, h, 0.05, m.wall, { courses: true, paint: (M, len) => { for (const [z, c] of [[2.4, RED], [5.4, TEAL], ...(era === 5 ? [[8.4, GOLD]] : [])]) shape([M(0, z), M(len, z), M(len, z + 2.4), M(0, z + 2.4)], c, null, 0.8); under(M, 0, len, h, 4, 0.18); } });
  cornice(x0 + 0.05, x1 - 0.05, y0 + 0.05, y1 - 0.05, h, m, { d: 6, o: 0.055, gold: era === 5, ring: true, slim: true });
  return { ...F, top: h + 6, len: (x1 - x0) * EDGE_PX, deep: (y1 - y0) * EDGE_PX };
}
// Muro do recinto (IV e V): o mesmo das construções do jogo (enclosure), numa peça só
const WR = 1.38;
const wall = (m, H, gap) => enclosure(-WR, WR, -WR, WR, H, m, { closed: true, gap });
const cornerFlags = (b, H, h, w, team, gold) => { for (const [x, y, c] of [[-WR + 0.08, WR - 0.08, 0], [WR - 0.08, -WR + 0.08, 1]]) pennant(Q(x, y, H), h, w, team.c, team.d, gold, (b.id || 0) + c); };
// IV: quartel dos estrangeiros — casa dos capitães ao fundo e as tendas no pátio; sem fogueira
function era4(b, m, team) {
  front(b, -1.2, -1.28, 0.5, -0.5, 46);
  const H = 10, g0 = -0.3, g1 = 0.36, E = wall(m, H, [g0, g1]);
  E.back();
  const F = captains(-1.14, 0.3, -1.2, -0.58, 44, m, 4, team), cm = F.len / 2 - 1.2;
  door(F.L, cm, 12, 19, m, { small: true });
  for (const d of [-17, 17]) shield((s, z) => F.L(s, z + 16), cm + d, 11, 16, team);
  win(F.R, F.deep / 2, 22, m, 5, 8);
  pennant(Q(-0.42, -0.9, F.top), 15, 15, team.c, team.d, false, (b.id || 0) * 1.7);
  nubianHut(0.82, -0.6, 0.4, 34, team);
  canaanTent(-0.68, 0.22, 0.44, 0.32, 31, team);
  weapons(0.9, 0.12);
  payTable(0.56, 0.72);
  beer(-0.94, 0.66);
  E.front(() => {   // ponta do muro à vista no vão
    shape([Q(g0, WR, 0), Q(g0, WR - 0.17, 0), Q(g0, WR - 0.17, H), Q(g0, WR - 0.035, H)], tone(m.low, lit('R')), null, 1.6);
  });
  cornerFlags(b, H, 24, 16, team, false);
}
// Salão da Era V: um volume só. O térreo recua e forma o pórtico, com um pilar em cada canto; a verga tem
// a mesma largura da construção e fica no plano da parede de cima (nada sai para fora).
function hall5(m, team) {
  const x0 = -1.2, x1 = 0.36, y0 = -1.22, yf = -0.52, yr = -0.78, H = 62, b = 0.05, at = h => b * h / H, lo = 31, hi = 36;
  const bands = (M, len) => { for (const [z, c] of [[2.4, RED], [5.4, TEAL], [8.4, GOLD]]) shape([M(0, z), M(len, z), M(len, z + 2.4), M(0, z + 2.4)], c, null, 0.8); };
  // térreo recuado, na sombra
  const G = frustum(x0, x1, y0, yr, 0, lo, at(lo), m.wall, { courses: true, paint: (M, len) => { bands(M, len); under(M, 0, len, lo, 12, 0.34); } });
  const px = [x0 + 0.13, x1 - 0.27], py = yf - 0.09, mid = (px[0] + px[1]) / 2;   // simétricos NA TELA, um em cada canto
  door(G.L, (mid + yr - py - (x0 + at(lo))) * EDGE_PX, 12, 20, m, { small: true });   // no meio dos pilares, na tela
  for (const x of px) column(x, py, 0, lo + 4, m, 0.085, undefined, 6);
  // verga pintada, da largura da construção
  frustum(x0 + at(lo), x1 - at(lo), y0 + at(lo), yf - at(lo), lo, hi, 0, m.trim, { paint: (M, len, side) => { if (side === 'L') for (let q = 4, i = 0; q < len; q += 6, i++) pen([M(q, lo + 1), M(q, hi - 1)], i % 2 ? RED : TEAL, 2.2); pen([M(0, hi), M(len, hi)], GOLD, 1.8); } });
  // andar de cima
  const a = at(hi), U = frustum(x0 + a, x1 - a, y0 + a, yf - a, hi, H, b - a, m.wall, { courses: true, paint: (M, len) => under(M, 0, len, H, 4, 0.18) });
  cornice(x0 + b, x1 - b, y0 + b, yf - b, H, m, { d: 6, o: 0.055, gold: true, ring: true, slim: true });
  const cm = (x1 - x0 - 2 * a) * EDGE_PX / 2;
  sunDisc(U.L, cm, 52, 0.5);
  for (const d of [-18, 18]) hang(U.L, cm + d, 57, 9, 16, team, true);
}
// V: aquartelamento real — salão com pórtico e portão entre dois pilonos ligados ao muro
function era5(b, m, team) {
  front(b, -1.2, -1.22, 0.36, -0.52, 62);
  const H = 12, w = 0.28, gl = -0.44, gr = 0.54, E = wall(m, H, [gl + 0.03, gr]);
  E.back();
  hall5(m, team);
  nubianHut(0.84, -0.62, 0.4, 36, team, true);
  canaanTent(-0.68, 0.22, 0.44, 0.32, 33, team, true);
  weapons(0.9, 0.12);
  payTable(0.6, 0.7);
  // pilonos: atravessam o muro, que entra neles pelos dois lados
  E.front(() => {
    for (const px of [gl, gr - w]) {
      const P = frustum(px, px + w, WR - 0.24, WR + 0.05, 0, 27, 0.035, m.wall, { courses: true, paint: (M, len) => { shape([M(0, 2.6), M(len, 2.6), M(len, 5), M(0, 5)], RED, null, 0.8); shape([M(0, 5.8), M(len, 5.8), M(len, 8.2), M(0, 8.2)], TEAL, null, 0.8); } });
      cornice(px + 0.035, px + w - 0.035, WR - 0.205, WR + 0.015, 27, m, { d: 5, o: 0.04, gold: true, ring: true, slim: true });
      // topo cheio (sem o rebaixo de terraço, que numa torrinha parecia chaminé)
      shape([Q(px + 0.005, WR + 0.045, 32), Q(px + w - 0.005, WR + 0.045, 32), Q(px + w - 0.005, WR - 0.235, 32), Q(px + 0.005, WR - 0.235, 32)], tone(m.trim, 1.12), null, 1.3);
      hang(P.L, w / 2 * EDGE_PX, 23, 5.4, 12, team, true);
    }
  });
  cornerFlags(b, H, 26, 17, team, true);
}
const ERAS = [era2, era3, era4, era5];
export const drawEgyptCampArt = (b, era, team) => { const e = Math.min(5, Math.max(2, era)), m = mats(e); scene(b, () => { ground(e, m); ERAS[e - 2](b, m, team); }); };
