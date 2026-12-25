// =====================================================================
// CIDADELA (6x6, Eras IV e V) e os 3 MONUMENTOS (6x6, Era V), com as peças de build-kit.js
//   Cidadela: praça-forte de torres quadradas e um donjon de quatro torreões. IV só o miolo 4x4, com a obra em volta · V o lote inteiro
//   Abundância: fonte redonda com a cornucópia, abraçada por uma colunata em meia-lua aberta para quem olha
//   Guerra: forte de pedra escura com braseiros e a espada gigante cravada no morro
//   Saber: salão de estantes, torre em andares redondos e a cúpula do observatório
// =====================================================================
import { ctx, track } from './draw.js';
import { BEAM, EDGE_PX, GOLD, GRAY, HONEY, LOGS, OUT, P, R, RX, SLATE, arch, ball, barrel, beam, bush, campfire, cloth, cone, corbels, crown, face, flat, gableRoof, gateAt, lathe, lerp, lid, lit, near, oval, pad, pen, pennant, rampart, rock, scene, shape, soil, stones, tone, trace, under, wallFace, windowAt } from './build-kit.js';
import { body, crate, kit, ridge, sackAt } from './homes-art.js';
import { ring } from './works-art.js';
import { block, paving, stoneOf } from './trade-art.js';
import { STEEL, bale, boardOf, crest, gableOf, post, shield, spears } from './army-art.js';
import { hip } from './tower-art.js';
import { joined } from './castle-art.js';
import { book, desk, shelves } from './faith-art.js';

export const drawCitadelArt = (b, era, masonry = 0) => scene(b, () => citadel(kit(b), era, masonry));
const CAPSTONE = '#d6cfbf';
// Pé de pedra em rampa da Alvenaria reforçada num pano de muralha (a mesma pedra clara das Torres e muralhas)
// Rampa do pé de uma torre quadrada
const skirtOf = (x, y, q, slope) => prism(x, y, q + 0.11 + slope * 0.02, q + 0.015, 0, 4 + slope * 1.7, CAPSTONE, M => stones(M, 0, M.len, 0, 4 + slope * 1.7, { row: 4, block: 9 }), 1.5);
function talus(side, a0, a1, at, h, out, k0 = 0) {
  const M = (s, y) => { const a = a0 + s / EDGE_PX, d = at + out * (1 - y / h); return side === 'L' ? P(a, d, y) : P(d, a, y); };
  M.len = (a1 - a0) * EDGE_PX; M.side = side;
  shape([M(k0 * EDGE_PX, 0), M(M.len, 0), M(M.len, h), M(0, h)], tone(CAPSTONE, 0.95 * lit(side)), () => stones(M, 0, M.len, 0, h, { row: 4, block: 9 }), 1.5);
}
export const drawMonumentArt = b => scene(b, () => ({ mon_abund: abundance, mon_guerra: war, mon_saber: wisdom }[b.type])(kit(b)));

const front = (b, x0, y0, x1, y1, h, base = 0) => { if (track.boxes) track.boxes.push([b.x + 3 + x0, b.y + 3 + y0, x1 - x0, y1 - y0, h, base]); };

// ================================================================ PEÇAS
// Corpo quadrado em (x, y), de meia largura w0 no pé a w1 no alto
function prism(x, y, w0, w1, h0, h1, c, paint, lw = 1.7) {
  const w = h => lerp(w0, w1, (h - h0) / (h1 - h0)), len = 2 * Math.max(w0, w1) * EDGE_PX, out = [];
  for (const side of ['R', 'L']) {
    const M = (s, h) => { const q = w(h), t = q * (2 * s / len - 1); return side === 'L' ? P(x + t, y + q, h) : P(x + q, y - t, h); };
    M.len = len; M.side = side; const pts = [M(0, h0), M(len, h0), M(len, h1), M(0, h1)], ys = pts.map(p => p[1]);
    shape(pts, flat(c, lit(side), Math.min(...ys), Math.max(...ys)), paint && (() => paint(M)), lw); out.unshift(M);
  }
  return out;   // [L, R]
}
const top = (x, y, w, h, c, lw = 1.5) => shape([P(x - w, y - w, h), P(x + w, y - w, h), P(x + w, y + w, h), P(x - w, y + w, h)], c, null, lw);
// Ameias em volta de um terraço quadrado; devolve as da frente, para desenhar por cima do que fica no terraço
function merlons(x, y, w, h, mh, c, n = 3) {
  top(x, y, w, h, tone(c, 0.84)); const t = 0.15, at = Array.from({ length: n }, (_, i) => lerp(-w, w - t, i / (n - 1))), back = [], fore = [];
  for (const [i, a] of at.entries()) for (const [j, d] of at.entries()) if (i === 0 || j === 0 || i === n - 1 || j === n - 1) (i === n - 1 || j === n - 1 ? fore : back).push([x + a, y + d]);
  const put = l => l.sort((a, d) => a[0] + a[1] - d[0] - d[1]).forEach(([a, d]) => block(a, d, t, t, h, mh, c));
  put(back); return () => put(fore);
}
const quoins = (M, h0, h1, S) => { for (let y = h0, i = 0; y < h1 - 5; y += 6, i++) for (const s of [0, M.len]) { const q = i % 2 ? 5 : 3.2, a = s ? s - q : 0; shape([M(a, y), M(a + q, y), M(a + q, y + 5.4), M(a, y + 5.4)], tone(S, 1.16 * lit(M.side)), null, 0.7); } };
const band = (M, y, S, rich) => { pen([M(0, y - 1.7), M(M.len, y - 1.7)], 'rgba(60,40,30,.4)', 0.9); pen([M(0, y), M(M.len, y)], rich ? GOLD : tone(S, 1.2), rich ? 1.7 : 2.2); };
// Ponto numa roda deitada: a = 0 é a frente, r em casas
const wheel = (r, a, h) => { const s = r / Math.SQRT2; return P(s * (Math.sin(a) + Math.cos(a)), s * (Math.cos(a) - Math.sin(a)), h); };
const spot = (r, a) => { const s = r / Math.SQRT2; return [s * (Math.sin(a) + Math.cos(a)), s * (Math.cos(a) - Math.sin(a))]; };
// Degrau redondo: aro e tampo
function disk(r, h0, h1, c, trim) { lathe(0, 0, [[h0, r], [h1, r]], c, M => { stones(M, -M.a, M.a, h0, h1, { row: h1 - h0, block: 15, all: 0.3 }); if (trim) ring(M, h1 - 1, trim, 1.4); }, 1.7); lid(0, 0, r, h1, tone(c, 1.12), 1.5); }
// Plataforma quadrada de degraus, com lajes marcadas no alto
function dais(c, trim, list) {
  soil(3, { c: '#8a7a58', fade: 0.94, k: 0.6, sq: 0.2, wob: 0.01, bits: 26 });
  let h = 0; for (const [r, t] of list) {
    for (const M of [face('R', -r, r, r), face('L', -r, r, r)]) wallFace(M, h, h + t, c, () => { stones(M, 0, M.len, h, h + t, { row: t, block: 17, all: 0.3 }); if (trim) pen([M(0, h + t - 1), M(M.len, h + t - 1)], trim, 1.2); }, 1.6);
    h += t; top(0, 0, r, h, tone(c, 1.1), 1.5);
  }
  if (near) { const r = list.at(-1)[0], n = Math.round(r / 0.29); for (let i = 1; i < n; i++) { const a = lerp(-r, r, i / n); pen([P(a, -r, h), P(a, r, h)], 'rgba(70,44,24,.13)', 0.8); pen([P(-r, a, h), P(r, a, h)], 'rgba(70,44,24,.13)', 0.8); } }
  return h;
}
// Cúpula dourada de gomos, com aro e ponteira
function dome(x, y, r, h, c = '#dca52f', H = r * 38) {
  lathe(x, y, [[h - 2.4, r + 0.05], [h + 0.6, r + 0.05]], tone(c, 0.9), null, 1.6);
  lathe(x, y, [[h + 0.6, r], [h + H * 0.34, r * 0.97], [h + H * 0.68, r * 0.7], [h + H * 0.9, r * 0.34], [h + H, 0.05]], c, M => {
    for (const k of [-0.8, -0.42, 0, 0.42, 0.8]) pen([0, 0.2, 0.4, 0.6, 0.78, 0.92, 1].map(t => M(k * M.a, h + 0.6 + t * (H - 0.6))), 'rgba(110,62,10,.5)', 1.1);
    pen([0.12, 0.3, 0.5, 0.68].map(t => M(-0.6 * M.a * Math.sign(P(1, 0)[0]), h + t * H)), 'rgba(255,248,206,.75)', Math.max(1.6, r * 6));
  });
  return P(x, y, h + H);
}

// Encontro da rampa do pano (chanfrada em `k0`) com a rampa da torre do canto em (x, y): as duas se cortam numa linha só
function miter(side, a0, at, h, out, k0, x, y, q, slope) {
  const Q = (a, d, k) => side === 'L' ? P(a, d, k) : P(d, a, k), high = Q(a0, at, h);
  ctx.save(); trace([Q(a0 + k0, at + out, -3), high, Q(a0, at, h + 14), Q(a0 - 1.5, at, h + 14), Q(a0 - 1.5, at + 1, -20)]); ctx.clip(); skirtOf(x, y, q, slope); ctx.restore();
}

// ================================================================ CIDADELA
// Torre quadrada: pé em rampa, cunhais, parapeito saliente com ameias e telhado de quatro águas atrás delas
function bastion(x, y, q, h, S, o, rich, flagged = true, slope = 0) {
  prism(x, y, q + 0.08, q + 0.01, 0, 9, tone(S, 0.95), M => stones(M, 0, M.len, 0, 9, { row: 5 }));
  const [L, Rr] = prism(x, y, q, q, 9, h, S, M => { stones(M, 0, M.len, 9, h); quoins(M, 10, h - 4, S); if (rich) band(M, h * 0.5, S, true); under(M, 0, M.len, h - 1, 7, 0.34); });
  for (const M of flagged ? [Rr] : [L, Rr]) windowAt(M, M.len / 2, 4.2, 14, rich ? 23 : 21, { frame: tone(S, 1.15), glass: rich ? '#3a5fa6' : '#2b3350', cross: false });
  prism(x, y, q, q + 0.09, h - 5, h, S, M => corbels(M, 0, M.len, h - 0.6, 5.2), 1.4);
  prism(x, y, q + 0.09, q + 0.09, h, h + 6, S, M => { stones(M, 0, M.len, h, h + 6, { row: 6 }); if (rich) pen([M(0, h + 3), M(M.len, h + 3)], GOLD, 1.5); });
  if (slope) skirtOf(x, y, q, slope);
  if (flagged) cloth(L, L.len / 2, h - 5.6, 8.6, rich ? 22 : 18, o.team, o.dark, rich);
  const fore = merlons(x, y, q + 0.09, h + 6, 5, S);
  prism(x, y, q - 0.1, q - 0.1, h + 6, h + 13, tone(S, 0.95), M => stones(M, 0, M.len, h + 6, h + 13, { row: 4, block: 7 }), 1.5);
  const t = hip(q + 0.02, h + 14, rich ? 30 : 21, SLATE, { x, y, trim: rich ? GOLD : undefined }); fore(); ball([t[0], t[1] - 0.4], 2, rich ? GOLD : '#c6ccd3');
}
// Torreão redondo das quinas do donjon: nasce do chão e passa do telhado
function turret(x, y, r, h, S, rich) {
  // o soco do castelo (5 px de altura, 0,05 de aba) dá a volta no torreão: as duas bases são uma só
  lathe(x, y, [[0, r + 0.05], [5, r + 0.05]], tone(S, 0.97), m => stones(m, -m.a, m.a, 0, 5, { row: 5 })); lid(x, y, r + 0.05, 5, tone(S, 1.14), 1.3);
  const M = lathe(x, y, [[5, r], [h * 0.3, r], [h * 0.6, r], [h - 9, r], [h - 6, r], [h - 2, r * 1.22], [h, r * 1.22]], S, m => { stones(m, -m.a, m.a, 5, h - 5, { block: 8 }); corbels(m, -m.a, m.a, h - 2, 4); if (rich) { ring(m, h - 0.8, GOLD, 1.6); ring(m, 27, GOLD, 1.5); } else ring(m, 25, tone(S, 1.2), 2); });
  windowAt(M, 0, 3.2, h - 19, h - 10, { frame: tone(S, 1.15), glass: rich ? '#3a5fa6' : '#2b3350', cross: false });
  const t = cone(x, y, r * 1.12, h, rich ? 27 : 21, SLATE, { rim: rich ? GOLD : undefined, size: 5, row: 4 }); ball(t, 1.8, rich ? GOLD : '#c6ccd3');
}
// Torreão de quina, desenhado depois do castelo: só fica de fora o pedaço que a parede cobre (ela nasce da frente da curva)
function embedded(x, y, r, wall, h, draw) {
  const Q = (d, s, k) => wall === 'R' ? P(x + d, y + s, k) : P(x + s, y + d, k), lip = Math.sqrt((r + 0.05) ** 2 - 0.05 ** 2);
  const curve = [Q(0.05, lip, 0), Q(0.05, lip, 5), Q(0, r, 5.4), Q(0, r, h)], arc = Array.from({ length: 7 }, (_, i) => { const a = Math.PI / 4 * i / 6; return Q(-r * Math.sin(a), r * Math.cos(a), h); });
  const c = P(x, y), u = Math.sign(arc[6][0] - c[0]), up = c[1] - 200;
  pen(curve, 'rgba(40,24,20,.16)', 8); pen(curve, 'rgba(40,24,20,.2)', 4);
  ctx.save(); trace([...curve, ...arc, [c[0] + u * 60, arc[6][1]], [c[0] + u * 60, up], [c[0] - u * 60, up], [c[0] - u * 60, c[1] + 40], [curve[0][0], c[1] + 40]]); ctx.clip(); draw(); ctx.restore(); pen([...curve, ...arc], OUT, 1.05);
}
function donjon(o, x, y, w, S, rich) {
  const { b, team, dark, clock } = o, h = rich ? 56 : 50, r = rich ? 0.24 : 0.19, F = tone(S, 1.17), g = rich ? '#3a5fa6' : '#2b3350'; front(b, x - w, y - w, x + w, y + w, h);
  // assentado no pátio: sombra de contato em volta e soco na parede
  for (const [k, al] of [[0.3, 0.13], [0.2, 0.16], [0.1, 0.22]]) { const c = `rgba(44,30,30,${al})`, e = w + k; shape([P(x - e, y - e), P(x + e, y - e), P(x + e, y + e), P(x - e, y + e)], c, null, 0); }
  if (rich) turret(x - w, y - w, r, h + 14, S, rich);   // na IV o telhado cobre o torreão de trás
  prism(x, y, w + 0.05, w + 0.05, 0, 5, tone(S, 0.97), M => stones(M, 0, M.len, 0, 5, { row: 5 })); top(x, y, w + 0.05, 5, tone(S, 1.14), 1.3);
  const [L, Rr] = prism(x, y, w, w, 5, h, S, M => { stones(M, 0, M.len, 5, h); band(M, rich ? 27 : 25, S, rich); under(M, 0, M.len, h, 6, 0.34); }), m = L.len / 2, d = 15.2;
  for (const k of [-1, 1]) { windowAt(Rr, m + k * 7.6, 6, 8, 18.6, { frame: F, glass: g }); if (!rich) continue; /* na IV os torreões cobrem as pontas da parede */ windowAt(Rr, m + k * d, 5.6, 32, 43, { frame: F, glass: g }); windowAt(L, m + k * d, 5.6, 32, 43, { frame: F, glass: g }); }
  for (const M of [L, Rr]) cloth(M, m, h - 5.6, 9.4, 18, team, dark, rich);
  if (rich) for (const k of [-1, 1]) shield(L, m + k * 15, 16.5, 4.2, team);
  const D = (s, q) => L(s, q + 5); D.side = 'L'; gateAt(D, m, 9.6, 16, { stone: S, wood: '#7d4a2a', trim: rich ? GOLD : team });
  for (let i = 0; i < 3; i++) block(x - 0.26, y + w, 0.52, 0.3 - i * 0.09, i * 1.7, 1.7, tone(S, 1.1));
  for (const M of [L, Rr]) corbels(M, 0, M.len, h - 0.6, 5);
  const fore = merlons(x, y, w + 0.03, h, 5, S, 5);
  let t;
  if (rich) {   // segundo andar recuado, com galeria de janelas e telhado alto
    const v = w - 0.3, h2 = h + 34, U = prism(x, y, v, v, h, h2, S, M => { stones(M, 0, M.len, h, h2); band(M, h2 - 4, S, true); under(M, 0, M.len, h2, 5, 0.34); quoins(M, h, h2 - 6, S); });
    for (const M of U) for (const k of [-1, 0, 1]) windowAt(M, M.len / 2 + k * 11.4, 5, h + 9, h + 23, { frame: F, glass: g });
    t = hip(v + 0.1, h2 + 1, 42, SLATE, { x, y, trim: GOLD, size: 6, row: 4.8 });
  } else t = hip(w - 0.1, h + 2, 42, SLATE, { x, y, size: 6, row: 4.8 });
  fore(); for (const [a, c, k] of [[x + w, y - w, 'R'], [x - w, y + w, 'L']]) embedded(a, c, r, k, h, () => turret(a, c, r, h + 12, S, rich));
  turret(x + w, y + w, r, h + 8, S, rich);
  pennant([t[0], t[1] + 1], 20, 24, team, dark, rich, clock); ball(t, 2.3, rich ? GOLD : '#c6ccd3');
}
// Andaime de obra: dois quadros de varas amarradas com pranchas
function scaffold(x, y, h, axis = 'x', len = 0.9) {
  const Q = (a, d, k) => axis === 'x' ? P(x + a, y + d, k) : P(x + d, y + a, k), c = '#b98a55';
  for (const d of [0, 0.26]) for (const a of [0, len]) beam([Q(a, d, 0), Q(a, d, h + 3)], 1.9, d ? c : tone(c, 0.86));
  beam([Q(0, 0.26, 2), Q(len, 0.26, h * 0.5)], 1.2, tone(c, 0.9));
  for (const k of [h * 0.5, h]) { const q = [Q(-0.08, -0.03, k), Q(len + 0.08, -0.03, k), Q(len + 0.08, 0.3, k), Q(-0.08, 0.3, k)]; shape(q.map(p => [p[0], p[1] + 1.6]), tone(c, 0.7), null, 1.4); shape(q, tone(c, 1.1), () => pen([Q(-0.08, 0.13, k), Q(len + 0.08, 0.13, k)], 'rgba(44,22,12,.5)', 0.8), 1.2); }
}
const cut = (x, y, n = 3) => { const c = '#bdb8ae'; block(x, y, 0.3, 0.22, 0, 5, c); if (n > 1) block(x + 0.33, y + 0.02, 0.3, 0.22, 0, 5, tone(c, 0.95)); if (n > 2) block(x + 0.15, y + 0.01, 0.3, 0.22, 5, 5, c); };
// Muralha com portão numa peça só: as duas torrinhas ficam DENTRO da linha do muro (eixo d atrás da face).
// Da esquerda para a direita, cada trecho nasce recortado na curva da torrinha anterior e termina atrás da seguinte.
function gateWall({ to, F, t, W, S, x, g, q, gh, th, hw, H, trim, paint, start, tower, foot = 0, skirt }) {
  const d = q * 0.2, A = x - g, B = x + g, fl = h => q * (h < 9 ? lerp(1.26, 1.04, h / 9) : h < 16 ? lerp(1.04, 1, (h - 9) / 7) : 1), side = 1.414 * q;
  const seg = (x0, x1, h, end, opt) => {
    const at = y => P(x0 + Math.sqrt(fl(y) ** 2 - d * d), F, y), curve = Array.from({ length: 12 }, (_, i) => at(i / 11 * h)), a0 = Math.atan2(d, Math.sqrt(q * q - d * d));
    const arc = Array.from({ length: 9 }, (_, i) => { const a = lerp(a0, -Math.PI / 4, i / 8); return P(x0 + q * Math.cos(a), F - d + q * Math.sin(a), h); }), up = arc[8], far = P(x1, F, 0), top = P(x1, F, h);
    ctx.save(); trace([...curve, ...arc, [up[0], up[1] - 60], [far[0], up[1] - 60], [far[0], Math.max(far[1], top[1]) + 1.4], [curve[0][0], curve[0][1] + 1.4]]); ctx.clip();
    const M = rampart('L', x0, x1, F, t, h, S, { m0: x0 + d + side + 0.03, m1: end, paint, ...opt }); pen(curve, 'rgba(40,24,20,.16)', 9); pen(curve, 'rgba(40,24,20,.2)', 4.5); pen([...curve.slice(-1), ...arc, [up[0], up[1] - Math.min(14, th - h - 9)]], OUT, 1.8); pen(curve, OUT, 2.2); ctx.restore(); return M;
  };
  const lathed = a => { lathe(a, F - d, [[0, q * 1.26], [9, q * 1.04], [16, q], [th * 0.6, q], [th - 10, q], [th - 6, q], [th - 2, q * 1.22], [th, q * 1.22]], S, m => { stones(m, -m.a, m.a, 0, th - 6, { block: 8 }); corbels(m, -m.a, m.a, th - 3, 4); if (trim === GOLD) ring(m, th - 1, GOLD, 1.5);
    if (foot) {   // reforço: o próprio pé da torrinha vira pedra clara
      const k = Array.from({ length: 13 }, (_, i) => (i / 6 - 1) * 1.04), up = k.map(v => m(v * m.a, foot));
      shape([...up, ...k.map(v => m(v * m.a, -3)).reverse()], tone(CAPSTONE, 0.9), () => stones(m, -m.a, m.a, 0, foot, { row: 4, block: 7 }), 0); pen(up, OUT, 1.2);
    }
  }); tower(a, F - d, q, th); };
  start(A, A + d - side - 0.02); lathed(A);
  const M = seg(A, B, gh, B + d - side - 0.03, { step: 0.24, mh: 5, paint: paint && (m => pen([m(0, gh - 4), m(m.len, gh - 4)], GOLD, 1.4)) });
  gateAt(M, (q + 2 * g + d - side) / 2 * EDGE_PX, hw, H, { stone: S, grille: true, trim }); lathed(B);
  seg(B, to, W, to);
  if (skirt) {   // rampa do pano depois do portão: passa por trás do pé da torrinha, como do outro lado. O pano cobre
    // o fuste deste lado, então o pé é redesenhado até `lado`, o espelho da beirada que aparece no outro
    const junta = Array.from({ length: 9 }, (_, i) => P(B + Math.sqrt(fl(i / 8 * foot) ** 2 - d * d), F, i / 8 * foot)), low = junta[0], high = junta[8], far = P(to + 0.3, F, 0), dir = Math.sign(far[0] - low[0]);
    ctx.save(); trace([...junta, [high[0], high[1] - 8], [far[0], high[1] - 60], [far[0], far[1] + 30], [low[0], low[1] + 30]]); ctx.clip(); skirt.right(B); ctx.restore();
    const [cx, cy] = P(B, F - d), lado = Array.from({ length: 9 }, (_, i) => { const h = i / 8 * foot, r = fl(h) * RX, x = high[0] + dir * (fl(h) - fl(foot)) * RX; return [x, cy - h + Math.sqrt(Math.max(0, r * r - (x - cx) ** 2)) / 2]; }), pe = lado[0], alto = lado[8];
    const dentro = junta.map(p => [p[0] - dir * 2, p[1]]), topo = alto[1] - 2;
    ctx.save(); trace([...dentro, [dentro[8][0], topo], [alto[0], topo], ...[...lado].reverse(), [pe[0], pe[1] + 8], [dentro[0][0], pe[1] + 8]]); ctx.clip(); lathed(B); ctx.restore();
    pen(lado, OUT, 1.5);
  }
}
function citadel(o, era, masonry) {
  const { b, team } = o, V = era === 5, S = stoneOf(era), E = V ? 2.4 : 1.5, q = V ? 0.46 : 0.36, t = V ? 0.34 : 0.28, W = V ? 27 : 23, F = E + q - 0.12, h = V ? 46 : 38, a = E - q;
  const slope = V ? 0 : masonry, th = 4 + slope * 1.7, out = 0.07 + slope * 0.02;   // reforço: por ora só na Era IV
  if (V) { soil(3.02, { c: '#8a7a58', fade: 0.94, k: 0.7, sq: 0.2, wob: 0.01, bits: 30 }); paving(E, 5); }
  else {
    soil(2.1, { c: '#7a6846', fade: 0.86, k: 0.8, sq: 0.3, wob: 0.02, bits: 40 }); paving(E, 4);
  }
  bastion(-E, -E, q, h, S, o, V, false, slope);
  rampart('L', -a, a, -E + t, t, W, S, { edge: 'far' }); rampart('R', -a, a, -E + t, t, W, S, { edge: 'far' });
  if (V) spears(-2.0, -1.45, 0.05, 5);
  donjon(o, V ? -0.3 : 0.1, V ? -0.3 : 0.1, V ? 0.92 : 0.66, S, V);
  if (V) {   // alojamento dos campeões, encostado no muro do fundo e à frente do torreão
    const x0 = 0.9, x1 = 1.68, y0 = -1.98, y1 = -1.1, H = 26, [L] = body(x0, x1, y0, y1, 0, H, S, M => stones(M, 0, M.len, 0, H)), m = L.len / 2;
    windowAt(L, m, 5.4, 8, 18, { frame: tone(S, 1.16), glass: '#3a5fa6' });
    crest(gableRoof({ a0: x0, a1: x1, b0: y0, b1: y1, h: H, H: 18, over: 0.1, sag: 0.6, up: 1, c: SLATE, thick: 2.5, board: boardOf(5), kind: { size: 5.6, row: 4.6 }, gable: gableOf(5, H, 18, 17) }), 5, team);
  }
  if (V) { post(-1.9, 1.0, team, 5, false); post(1.25, 0.2, team, 5); barrel(1.65, -0.55, 0.9); }
  bastion(-E, E, q, h, S, o, V, true, slope); bastion(E, -E, q, h, S, o, V, true, slope);
  front(b, -F, -F, F, F, W);
  const gild = M => V && pen([M(0, W - 4), M(M.len, W - 4)], GOLD, 1.4), M = rampart('R', -a, a, F, t, W, S, { paint: gild });
  const k0 = 0.095 + slope * 0.02, a0 = -a + 0.015;   // onde a rampa do pano encontra a da torre do canto
  if (slope) { talus('R', a0, a, F, th, out, k0); miter('R', a0, F, th, out, k0, E, -E, q, slope); }
  for (const k of V ? [0.2, 0.5, 0.8] : [0.5]) cloth(M, M.len * k, slope ? W - 3 : W - 5, 9, V ? 16 : slope ? 12 : 14, team, o.dark, V);
gateWall({ to: a, F, t, W, S, x: V ? -0.45 : -0.04, g: V ? 0.58 : 0.52, q: V ? 0.2 : 0.17, gh: V ? 34 : 29, th: V ? 48 : 41, hw: V ? 11.4 : 9.6, H: V ? 22 : 19, foot: slope && th, trim: V ? GOLD : team, paint: V && gild, start: (x1, m1) => { rampart('L', -a, x1, F, t, W, S, { paint: gild, m1 }); if (slope) { talus('L', a0, x1, F, th, out, k0); miter('L', a0, F, th, out, k0, -E, E, q, slope); } },   // a torrinha é desenhada depois: a rampa passa por trás dela
    skirt: slope ? { out, right: x => talus('L', x, a, F, th, out) } : null,
    tower: (x, y, r, h) => ball(cone(x, y, r * 1.14, h, V ? 23 : 18, SLATE, { rim: V ? GOLD : undefined, size: 5, row: 4 }), 1.7, V ? GOLD : '#c6ccd3') });
  bastion(E, E, q, h - 2, S, o, V, true, slope);
  if (!V) { cut(-2.2, 2.35); scaffold(2.35, -1.0, 17, 'y'); cut(2.35, 0.9, 2); cut(1.3, 2.4); barrel(0.9, 2.55, 0.9); }
}

// ================================================================ ABUNDÂNCIA
const MARBLE = '#efe5cf', WATER = '#4fa9d4';
const FRUIT = [['#cf3a34', 1], ['#e8962a', 1.05], ['#7fb23f', 0.95], ['#d9c13f', 0.9], ['#cf3a34', 0.9]];
const facing = () => Math.sign(P(1, 0)[0] - P(0, 0)[0]);   // -1 = desenho no espelho
const fruit = (x, y, r, c) => { oval(x, y, r, r, c, 1.4); oval(x - r * 0.32 * Math.sign(ctx.getTransform().a), y - r * 0.36, r * 0.34, r * 0.28, 'rgba(255,255,255,.6)'); };
function ear(p, q) { beam([p, q], 1, '#caa03c'); const a = Math.atan2(q[1] - p[1], q[0] - p[0]); for (let i = 0; i < 4; i++) for (const d of [-0.6, 0.6]) { const k = 2 + i * 2.6; ctx.save(); ctx.translate(q[0] + Math.cos(a) * k, q[1] + Math.sin(a) * k); ctx.rotate(a + d); oval(1.4, 0, 2.3, 1.2, '#f0c955', 0.9); ctx.restore(); } }
// A cornucópia: chifre em curva, de pontinha enrolada e boca larga cheia de frutas
function cornucopia([x, y]) {
  const n = 22, sp = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = lerp(3.5, -0.42, t), r = lerp(9, 24, t ** 0.8); return [x - 3 + Math.cos(a) * r + t * 5, y - 15 - Math.sin(a) * r * 0.78 + t * 4, lerp(1.2, 11.5, t ** 1.15)]; });
  const nrm = sp.map((p, i) => { const a = sp[Math.max(0, i - 1)], c = sp[Math.min(n, i + 1)], d = Math.hypot(c[0] - a[0], c[1] - a[1]); return [-(c[1] - a[1]) / d, (c[0] - a[0]) / d]; });
  const L = sp.map((p, i) => [p[0] + nrm[i][0] * p[2], p[1] + nrm[i][1] * p[2]]), Q = sp.map((p, i) => [p[0] - nrm[i][0] * p[2], p[1] - nrm[i][1] * p[2]]);
  shape([...L, ...Q.slice().reverse()], '#e2ab33', () => {
    pen(sp.map((p, i) => [p[0] + nrm[i][0] * p[2] * 0.7, p[1] + nrm[i][1] * p[2] * 0.7]), 'rgba(130,74,14,.45)', 7); pen(sp.map((p, i) => [p[0] - nrm[i][0] * p[2] * 0.45, p[1] - nrm[i][1] * p[2] * 0.45]), 'rgba(255,246,196,.75)', 3);
    for (let i = 3; i < n; i += 3) pen([L[i], sp[Math.min(n, i + 1)], Q[i]], 'rgba(120,68,12,.65)', 1.2);
  }, 2.2);
  ball(sp[0], 2.4);
  const [mx, my, mr] = sp[n], a = Math.atan2(sp[n][1] - sp[n - 2][1], sp[n][0] - sp[n - 2][0]);
  ctx.save(); ctx.translate(mx, my); ctx.rotate(a); oval(0, 0, 5, mr + 1.4, '#f4cd5c', 1.8); oval(0.6, 0, 3.4, mr - 1, '#6d3f12', 1); ctx.restore();
  for (const [u, v] of [[-7, -14], [4, -17], [13, -11]]) ear([mx, my - 2], [mx + u, my + v]);
  for (const [u, v, r, k] of [[-6, -5, 4.6, 0], [2.4, -7.4, 4.8, 1], [9, -3, 4.6, 2], [-1.6, 1, 5, 3], [6, 4.4, 5, 4], [-8, 5.6, 4.4, 1], [-1.4, 9, 4.6, 0], [12, 8.6, 4, 3]]) fruit(mx + u, my + v, r, FRUIT[k][0]);
  for (const [u, v] of [[3, 9], [6.4, 9.6], [9, 12.4], [4.4, 12.4], [7, 15.4], [2.4, 15], [5, 18]]) fruit(mx + u, my + v, 2.2, '#7a4a9c');
}
function abundance(o) {
  const { b, team, dark } = o, S = MARBLE, F = tone(S, 1.16); let h = dais(S, GOLD, [[2.92, 5]]); front(b, -1.7, -1.7, 1.7, 1.7, 14);
  const planter = (x, y) => { block(x - 0.27, y - 0.27, 0.54, 0.54, 5, 8, S); const p = P(x, y, 15); bush(p[0], p[1] - 3, 9.4, '#4c7c35'); for (const [u, v, k] of [[-5, -4, 0], [2, -8, 1], [6, -2, 0], [-1, 0, 3]]) fruit(p[0] + u, p[1] + v - 3, 2, FRUIT[k][0]); };
  const garden = (x, y) => { const q = [0.42, 0.62, 0.82, 1.02], a = Math.sign(x), d = Math.sign(y); for (const e of q) { bed(x - a * e, y + d * 0.04, e); } for (const e of q) bed(x + a * 0.04, y - d * e, e + 1); };
  const bed = (x, y, k) => { const p = P(x, y, 7); bush(p[0], p[1], 4.6, '#5d8a3c'); for (const [u, v] of [[-2, -2.4], [1.8, -1.6], [0, -4]]) oval(p[0] + u, p[1] + v, 1.2, 1.1, ['#e2574c', '#f0c955', '#f3ead2'][Math.round(k * 10) % 3], 0.6); };
  garden(-2.5, -2.5); planter(-2.5, -2.5);
  disk(2.55, 5, 9, S); disk(2.3, 9, 13, S, GOLD); h = 13;
  // colunata em meia-lua: banco e cerca-viva, colunas, arquitrave vista por dentro
  const A0 = 1.72, r0 = 2.0, n = 9, H = 60, ang = i => Math.PI + lerp(-A0 + 0.32, A0 - 0.32, i / (n - 1)) * 0.98;
  const arc = (r, k, y) => Array.from({ length: 41 }, (_, i) => wheel(r, Math.PI + lerp(-k, k, i / 40), y));
  const kk = Math.PI - 1.62;
  for (let i = 0; i <= 26; i++) { const p = wheel(2.12, Math.PI + lerp(-kk, kk, i / 26), h + 5); bush(p[0], p[1], 5, i % 2 ? '#4c7c35' : '#5d8a3c'); }
  shape([...arc(1.94, kk, h), ...arc(1.94, kk, h + 7).reverse()], tone(S, 0.86), null, 1.6); shape([...arc(1.94, kk, h + 7), ...arc(1.8, kk, h + 7).reverse()], tone(S, 1.1), null, 1.4); shape([...arc(1.8, kk, h), ...arc(1.8, kk, h + 7).reverse()], tone(S, 0.94), null, 1.4);
  const column = (a, r = 0.1) => { const [x, y] = spot(r0, a); lathe(x, y, [[h, r * 1.7], [h + 3, r * 1.6], [h + 4, r * 1.12], [h + 9, r * 1.08], [h + 24, r * 1.02], [H - 11, r * 0.94], [H - 6, r * 0.92], [H - 3, r * 1.1], [H, r * 1.8]], S, M => { for (const k of [-0.5, 0, 0.5]) pen([M(k * M.a * 0.7, h + 5), M(k * M.a * 0.7, H - 6)], 'rgba(90,60,30,.28)', 0.9); ring(M, H - 2, GOLD, 1.8); }, 1.6); };
  const as = Array.from({ length: n }, (_, i) => Math.PI + lerp(-kk + 0.12, kk - 0.12, i / (n - 1))).sort((p, q) => Math.cos(p) - Math.cos(q));
  as.forEach(a => column(a));
  const t = 9, ro = 2.17, ri = 1.83; shape([...arc(ri, kk, H), ...arc(ri, kk, H + t).reverse()], tone(S, 0.95), () => { pen(arc(ri, kk, H + 2), GOLD, 1.6); pen(arc(ri, kk, H + t - 1.4), 'rgba(70,40,20,.3)', 1.2); for (let i = 0; i < 40; i += 2) { const p = wheel(ri, Math.PI + lerp(-kk, kk, (i + 1) / 40), H + 5); oval(p[0], p[1], 1.4, 1.2, 'rgba(120,80,40,.4)'); } }, 1.8);
  shape([...arc(ro, kk, H + t), ...arc(ri, kk, H + t).reverse()], F, () => pen(arc((ro + ri) / 2, kk, H + t), tone(S, 0.92), 3), 1.7);
  for (const s of [-1, 1]) { const a = Math.PI + s * kk; shape([wheel(ri, a, H), wheel(ro, a, H), wheel(ro, a, H + t), wheel(ri, a, H + t)], tone(S, s * P(1, 0)[0] > 0 ? 0.92 : 0.92), null, 1.7); }
  as.forEach(a => { if (Math.cos(a) < -0.2) { const p = wheel(r0, a, H + t); oval(p[0], p[1] - 1, 3, 1.8, S, 1.4); ball([p[0], p[1] - 4.6], 3); } });
  // fonte: tanque largo, haste torneada e taça alta com a cornucópia
  lathe(0, 0, [[h, 1.5], [h + 3, 1.44], [h + 8, 1.44], [h + 11, 1.54]], S, M => { stones(M, -M.a, M.a, h, h + 9, { row: 9, block: 13, all: 0.3 }); ring(M, h + 9.4, GOLD, 1.7); }); const w0 = h + 11; lid(0, 0, 1.54, w0, F); lid(0, 0, 1.36, w0, tone(WATER, 0.72), 1.5);
  { const [x, y] = P(0, 0, w0 - 2.4); ctx.save(); ctx.beginPath(); ctx.ellipse(x, y + 2.4 - 2.4, 1.36 * RX, 1.36 * RX / 2, 0, 0, 7); ctx.clip(); oval(x, y + 1.4, 1.36 * RX, 1.36 * RX / 2, WATER); for (const r of [0.55, 0.85, 1.12]) { ctx.beginPath(); ctx.ellipse(x, y + 1, r * RX, r * RX / 2, 0, 0.3 + r, 2.4 + r); ctx.strokeStyle = 'rgba(226,246,255,.65)'; ctx.lineWidth = 1.2; ctx.stroke(); } for (const [u, v] of [[-38, 8], [30, 14], [-14, 19], [44, 0], [8, 22]]) { const X = x + u * facing(); oval(X, y + v, 4.6, 2.1, '#5d9a48', 0.9); if (u > 0) oval(X + 1, y + v - 1.2, 1.5, 1.2, '#f6cadb', 0.6); } ctx.restore(); }
  lathe(0, 0, [[w0 - 1, 0.34], [w0 + 4, 0.22], [w0 + 10, 0.13], [w0 + 15, 0.17], [w0 + 20, 0.5], [w0 + 25, 0.74]], S, M => { ring(M, w0 + 23.6, GOLD, 1.7); for (const k of [-0.6, -0.3, 0, 0.3, 0.6]) pen([M(k * M.a, w0 + 16), M(k * M.a, w0 + 20), M(k * M.a, w0 + 22)], 'rgba(90,60,30,.3)', 1); });
  const w1 = w0 + 25; lid(0, 0, 0.74, w1, F); lid(0, 0, 0.62, w1, WATER, 1.3);
  for (const a of [-1.35, -0.85, -0.35, 0.35, 0.85, 1.35]) { const p = wheel(0.72, a, w1), q = wheel(1.0, a, w0 - 1), c = [lerp(p[0], q[0], 0.85), lerp(p[1], q[1], 0.2)], l = Array.from({ length: 9 }, (_, i) => { const u = i / 8, v = 1 - u; return [v * v * p[0] + 2 * u * v * c[0] + u * u * q[0], v * v * p[1] + 2 * u * v * c[1] + u * u * q[1]]; }); pen(l, 'rgba(120,196,230,.85)', 3.6); pen(l, 'rgba(236,250,255,.95)', 1.5); oval(q[0], q[1], 6, 2.6, 'rgba(240,252,255,.75)'); }
  lathe(0, 0, [[w1 - 1, 0.42], [w1 + 5, 0.38], [w1 + 8, 0.46]], S, M => ring(M, w1 + 7, GOLD, 1.4), 1.6); lid(0, 0, 0.46, w1 + 8, F, 1.4);
  { const c = P(0, 0, w1 + 8), d = facing();
    for (const [u, v, q, k] of [[-13, -2, 4.6, 2], [-5, -5, 5, 0], [4, -4, 5, 3], [-8, 2.6, 5, 1], [1, 4, 5.2, 4], [-16, 3, 4, 3]]) fruit(c[0] + u * d, c[1] + v - 2, q, FRUIT[k][0]);
    ctx.save(); ctx.translate(c[0] - 12 * d, c[1] + 1); ctx.scale(1.36 * d, 1.36); cornucopia([0, 1]); ctx.restore(); }
  // pilares da ponta da colunata: estandarte do time e feixe de trigo dourado
  for (const s of [-1, 1]) { const [x, y] = spot(r0, s * 1.5), T = H + t + 1, M = lathe(x, y, [[h, 0.31], [h + 5, 0.26], [T - 5, 0.24], [T - 2, 0.31], [T, 0.31]], S, m => { stones(m, -m.a, m.a, h + 5, T - 5, { row: 7, all: 0.3 }); ring(m, T - 1, GOLD, 2); ring(m, h + 4, 'rgba(70,40,20,.35)', 1); }); lid(x, y, 0.31, T, F); cloth(M, 0, T - 8, 11, 28, team, dark, true);
    const p = P(x, y, T); lathe(x, y, [[T, 0.17], [T + 3, 0.15]], GOLD, null, 1.4); for (const d of [-7, 7, -3.6, 3.6, 0]) ear([p[0] + d * 0.25, p[1] - 3], [p[0] + d, p[1] - 15 + Math.abs(d) * 0.5]); beam([[p[0] - 2.6, p[1] - 8], [p[0] + 2.6, p[1] - 8]], 2, team); }
  // um canto só com a colheita do dia: é o que muda de lado no espelho, junto com a cornucópia
  { const full = (x, y, k) => { crate(x, y, 0.4, 9, 5, '#b98a55'); const p = P(x, y, 14); for (const [u, v, q] of [[-7, -1, 3.6], [0, -4.4, 3.6], [7, -1, 3.6], [-3.4, 1.4, 3.8], [3.6, 1.6, 3.8], [0, -1, 3.8]]) fruit(p[0] + u, p[1] + v, q, FRUIT[(k + Math.abs(Math.round(u + v))) % 5][0]); };
    const p = P(-2.6, 2.0, 5); for (const d of [-9, 9, -5, 5, 0]) ear([p[0] + d * 0.3, p[1]], [p[0] + d, p[1] - 21 + Math.abs(d) * 0.5]); beam([[p[0] - 3.4, p[1] - 9], [p[0] + 3.4, p[1] - 9]], 2.4, team);
    full(-2.72, 2.36, 3); full(-2.2, 2.4, 1); }
  for (const [x, y] of [[2.5, -2.5], [2.5, 2.5]]) { garden(x, y); planter(x, y); }
}

// ================================================================ GUERRA
const IRONSTONE = '#8d8791';
// Espada cravada: lâmina de duas faces com sulco, guarda em curva, punho de couro e rubi no pomo
function sword([x, y], H) {
  const g = y - H, w0 = 6.6, w1 = 9.4;
  shape([[x - w0, y], [x - w1, g], [x + w1, g], [x + w0, y]], '#dfe6ee', () => {
    trace([[x, y], [x, g], [x + w1, g], [x + w0, y]]); ctx.fillStyle = '#9aa6b4'; ctx.fill();
    shape([[x - 2, y], [x - 2.6, g + 2], [x + 2.6, g + 2], [x + 2, y]], '#b9c4d0', null, 0); pen([[x - 2, y], [x - 2.6, g]], '#7b8796', 1); pen([[x + 2.6, g], [x + 2, y]], '#eef3f8', 1);
    pen([[x - w1 + 1.4, g], [x - w0 + 1.2, y]], '#ffffff', 1.6); trace([[x - 12, y - 30], [x + 12, y - 42], [x + 12, y - 48], [x - 12, y - 36]]); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fill();
    trace([[x - 12, y - H * 0.62], [x + 12, y - H * 0.62 - 12], [x + 12, y - H * 0.62 - 15], [x - 12, y - H * 0.62 - 3]]); ctx.fill();
  }, 2.4);
  const c = [[-32, -9], [-30, -2], [-22, 3.4], [-10, 5], [-6, 9], [0, 11], [6, 9], [10, 5], [22, 3.4], [30, -2], [32, -9], [26, -8], [20, -4.4], [9, -4.6], [0, -5.6], [-9, -4.6], [-20, -4.4], [-26, -8]];
  shape(c.map(([a, d]) => [x + a, g + d]), GOLD, () => { pen([[x - 30, g - 6], [x - 20, g - 1.6], [x, g - 2.6], [x + 20, g - 1.6]], '#fff0b4', 1.8); pen([[x - 28, g + 1], [x - 10, g + 5], [x + 10, g + 5], [x + 30, g]], '#a8701a', 2.4); }, 2.3);
  for (const d of [-32, 32]) ball([x + d, g - 9], 4); oval(x, g + 2, 4, 4, '#a8701a', 1); oval(x, g + 2, 3, 3, '#c8313a'); oval(x - 1, g + 1, 1, 0.9, '#ffd4d0');
  shape([[x - 3.6, g - 4], [x - 4.4, g - 15], [x - 3.4, g - 27], [x + 3.4, g - 27], [x + 4.4, g - 15], [x + 3.6, g - 4]], '#6b3a28', () => { for (let i = 0; i < 8; i++) pen([[x - 5, g - 5 - i * 3.2], [x + 5, g - 8 - i * 3.2]], i % 2 ? '#a2674a' : '#3c1f18', 1.3); pen([[x + 3, g], [x + 3, g - 28]], 'rgba(30,12,10,.4)', 2); }, 2);
  ball([x, g - 33], 7); oval(x, g - 33, 3.6, 3.6, '#c8313a', 1); oval(x - 1.2, g - 34.2, 1.2, 1, '#ffd4d0');
}
function drum(x, y, r, h, S, o, lampAt) {
  const M = lathe(x, y, [[0, r * 1.22], [10, r * 1.04], [h - 12, r * 0.92], [h - 5, r * 1.14], [h, r * 1.14]], S, m => { stones(m, -m.a, m.a, 0, h - 11); corbels(m, -m.a, m.a, h - 5); under(m, -m.a, m.a, h - 5, 6, 0.36); ring(m, h - 2.4, GOLD, 1.6); });
  crown(x, y, r * 1.14, h, 7, S, 10, 0.1, true, lampAt && (() => {   // braseiro de ferro no meio do terraço
    lathe(x, y, [[h, 0.16], [h + 5, 0.09], [h + 10, 0.24], [h + 13, 0.27]], '#4a4650', m => ring(m, h + 12, GOLD, 1.3), 1.6); lid(x, y, 0.27, h + 13, '#2b1a16', 1.3); const p = P(x, y, h + 13); oval(p[0], p[1], 8.6, 4, '#d9581c');
  }));
  cloth(M, 0, h - 11, 11, 24, o.team, o.dark, true); if (lampAt) lampAt.push(P(x, y, h + 13));
}
function war(o) {
  const { b, team, dark } = o, S = IRONSTONE, F = tone(S, 1.18), lamps = [], E = 2.28, r = 0.47, t = 0.34, W = 22, Fr = E + r * 0.25;
  dais(S, null, [[2.94, 4]]); front(b, -Fr, -Fr, Fr, Fr, W);
  ctx.save(); ctx.translate(0, -4);
  drum(-E, -E, r, 50, S, o, null);   // sem fogo: fica atrás da espada
  const prof = [[0, r * 1.22], [10, r * 1.04], [40, r * 0.92]]; for (const s of 'LR') joined(s, -E, E, -E + t, t, W, S, prof, { edge: 'far', d: t });   // nascem da curva da torre do fundo, sem ponta solta
  // o morro: três tambores de pedra com escudos, rochas e a espada
  const tier = (q, h0, h1, n, k) => { const M = lathe(0, 0, [[h0, q * 1.04], [h1 - 3, q], [h1 - 2, q * 1.03], [h1, q * 1.03]], S, m => { stones(m, -m.a, m.a, h0, h1 - 3); ring(m, h1 - 1, GOLD, 1.6); }); lid(0, 0, q * 1.03, h1, tone(S, 1.14)); for (let i = 0; i < n; i++) shield(M, lerp(-0.62, 0.62, i / (n - 1)) * M.a, (h0 + h1) / 2 - 1.4, k, i % 2 ? '#b98a2c' : team); };
  tier(1.5, 0, 13, 6, 4.6); tier(1.12, 13, 25, 4, 4.4); disk(0.76, 25, 31, S, GOLD);
  // troféus: lanças e estandartes fincados dos dois lados
  for (const s of [-1, 1]) for (const [a, d, h] of [[0.98, 17, 48], [0.98, 7, 54]]) { const p = wheel(a, s * 1.45, 25), q = [p[0] + s * P(1, 0)[0] / 32 * d, p[1] - h]; beam([p, q], 1.8, '#8a6236'); const u = Math.atan2(q[1] - p[1], q[0] - p[0]); ctx.save(); ctx.translate(...q); ctx.rotate(u); shape([[9, 0], [1, -3.2], [-1, 0], [1, 3.2]], STEEL, () => pen([[0, -1], [8, 0]], '#fff', 1), 1.4); ctx.restore(); }
  const c = P(0, 0, 31); for (const [u, v, k] of [[-15, -3, 7], [14, -4, 7.4], [-5, -7, 6], [6, -7, 6]]) rock(c[0] + u, c[1] + v, k, '#7c7680');
  sword([c[0], c[1] - 1], 106); for (const [u, v, k] of [[-10, 4, 7], [9, 5, 7.6], [0, 7, 6.4], [-19, 3, 4.6], [19, 3, 4.4]]) rock(c[0] + u, c[1] + v, k, k > 7 ? '#8f8994' : '#837d88');
  drum(-E, E, r, 52, S, o, lamps); drum(E, -E, r, 52, S, o, lamps);
  const gild = m => pen([m(0, W - 4), m(m.len, W - 4)], GOLD, 1.3);
  const M = joined('R', -E, E, Fr, t, W, S, prof, { paint: gild }), at = y => (E - y) * EDGE_PX;
  for (const y of [0.9, 0.05, -0.8]) shield(M, at(y), 10.4, 5.4, team);
  gateWall({ to: E, F: Fr, t, W, S, x: 0, g: 0.6, q: 0.2, gh: 31, th: 45, hw: 10.6, H: 20.6, trim: GOLD, paint: gild, start: (x1, m1) => joined('L', -E, x1, Fr, t, W, S, prof, { paint: gild, m1 }), tower: (x, y, q, h) => crown(x, y, q * 1.22, h, 4.8, S, 8, 0.06) });
  drum(E, E, r, 46, S, o, lamps); ctx.restore();
  for (const p of lamps) campfire([p[0], p[1] - 4], 1);
}

// ================================================================ SABER
const CLAY = '#dcb48a';
function armillary([x, y], r) {
  beam([[x, y], [x, y - 5]], 2.2, GOLD); const c = [x, y - 5 - r], loop = (rx, ry, a, w) => { for (const [col, l] of [[OUT, w + 1.4], [GOLD, w]]) { ctx.beginPath(); ctx.ellipse(c[0], c[1], rx, ry, a, 0, 7); ctx.strokeStyle = col; ctx.lineWidth = l; ctx.stroke(); } };
  loop(r * 0.34, r, 0, 1.5); loop(r, r * 0.34, 0.42, 1.7); oval(c[0], c[1], r * 0.3, r * 0.3, '#4a86c8', 1.3); oval(c[0] - 1, c[1] - 1, 1.1, 1, '#e4f2ff'); loop(r, r, 0, 2); beam([[c[0] - r * 0.75, c[1] + r * 0.95], [c[0] + r * 0.75, c[1] - r * 0.95]], 1.1, '#fff0b8');
}
function wisdom(o) {
  const { b, team, dark, clock } = o, S = CLAY, F = tone(S, 1.24), G = '#3a5fa6', w = 1.86, h = 52; dais(S, GOLD, [[2.92, 5], [2.62, 4]]); front(b, -w, -w, w, w, h);
  ctx.save(); ctx.translate(0, -9);
  const corner = (x, y) => { const r = 0.4, T = h + 13, M = lathe(x, y, [[0, r * 1.1], [5, r], [T - 4, r * 0.97], [T - 1, r * 1.12], [T, r * 1.12]], S, m => { stones(m, -m.a, m.a, 0, T - 4); ring(m, 4, F, 2); ring(m, 25, GOLD, 1.7); }); windowAt(M, 0, 5, 9, 20, { frame: F, glass: G }); windowAt(M, 0, 4.6, 32, 43, { frame: F, glass: G, cross: false }); const t = dome(x, y, r * 1.02, T + 2.4); beam([t, [t[0], t[1] - 5]], 1.3, GOLD); ball([t[0], t[1] - 6], 2); };
  corner(-w, -w);
  const [L, Rr] = body(-w, w, -w, w, 0, h, S, M => { stones(M, 0, M.len, 0, h, { all: 0.35 }); pen([M(0, 3.6), M(M.len, 3.6)], F, 2.4); pen([M(0, h - 6), M(M.len, h - 6)], GOLD, 1.8); pen([M(0, h - 7.6), M(M.len, h - 7.6)], 'rgba(70,40,20,.35)', 0.9); }, 5), m = L.len / 2;
  const pilaster = (M, s) => { shape([M(s - 2.6, 0), M(s + 2.6, 0), M(s + 2.6, h - 7), M(s - 2.6, h - 7)], tone(S, 1.14 * lit(M.side)), null, 1.3); for (const y of [2.4, h - 8]) pen([M(s - 3.4, y), M(s + 3.4, y)], F, 2); };
  // centradas no trecho de parede que se vê entre as torres (a da frente cobre mais que a do lado)
  for (const [M, list] of [[Rr, [-33.5, -7.5, 18.5, 44.5]], [L, [-46, 39]]]) for (const d of list) shelves(M, m + d, 8.4, 8, 35, F);
  for (const d of [-20.5, 5.5, 31.5]) pilaster(Rr, m + d); for (const d of [-27.6, 27.6]) pilaster(L, m + d);
  // estandartes do time nas três pilastras da parede do lado (na da frente o pórtico tamparia o par)
  for (const d of [-20.5, 5.5, 31.5]) cloth(Rr, m + d, h - 9, 9, 26, team, dark, true);
  body(-w - 0.05, w + 0.05, -w - 0.05, w + 0.05, h, h + 3, F, () => {}, 0); top(0, 0, w + 0.05, h + 3, tone(S, 1.1)); const z = h + 3;
  // terraço com balaustrada; a torre sobe em três andares redondos de arcos
  const rail = (side, at) => { const Q = (a, y) => side === 'L' ? P(a, at, y) : P(at, a, y); for (let a = -w + 0.21; a < w - 0.1; a += 0.17) beam([Q(a, z), Q(a, z + 6)], 1.7, tone(S, side === 'L' ? 1.16 : 1)); beam([Q(-w + 0.1, z + 7), Q(w - 0.1, z + 7)], 2.4, F); };
  rail('L', -w); rail('R', -w);
  let y = z; for (const [r, H, n] of [[1.2, 25, 7], [0.93, 23, 5], [0.68, 20, 5]]) {
    const y0 = y, y1 = y + H; lathe(0, 0, [[y0, r * 1.05], [y0 + 3, r], [y1 - 4, r * 0.98], [y1 - 1, r * 1.09], [y1 + 1.6, r * 1.09]], S, M => {
      stones(M, -M.a, M.a, y0, y1 - 4, { all: 0.35 }); under(M, -M.a, M.a, y1 - 3, 4, 0.3); ring(M, y0 + 2.4, 'rgba(70,40,20,.3)', 1);
      for (let i = 0; i < n; i++) { const a = lerp(-0.98, 0.98, i / (n - 1)) * (n > 5 ? 1.16 : 1.05), s = a * M.top, q = (n > 5 ? 7 : 6.4) * Math.max(0.6, Math.cos(a) ** 0.3); windowAt(M, s, q, y0 + 5, y1 - 7, { frame: F, glass: G, cross: r > 1 }); }
      ring(M, y1 + 0.2, GOLD, 2.2);
    }); lid(0, 0, r * 1.09, y1 + 1.6, tone(S, 1.14)); y = y1 + 1.6;
  }
  // cúpula com a fenda aberta, a luneta e a esfera armilar no alto
  lathe(0, 0, [[y, 0.62], [y + 4, 0.62]], F, null, 1.5); const D = y + 6, r = 0.64, t = dome(0, 0, r, D, '#dca52f', 28), f = P(1, 0)[0] / 32, k = f * 9;
  shape([[k - 3.4, 12 - D - 1], [k - 3.8, 6 - D - 9], [k * 0.6 - 2.4, -D - 23], [k * 0.6 + 2.6, -D - 23], [k + 4.2, 6 - D - 9], [k + 3.8, 12 - D - 1]], '#2a1c2c', null, 1.4);
  { const p = [k, -D - 3], q = [k + f * 21, -D - 20]; beam([p, q], 5, '#a8762a'); pen([[p[0], p[1] - 1.4], [q[0], q[1] - 1.4]], '#f7dc8c', 1.4); beam([[lerp(p[0], q[0], 0.62), lerp(p[1], q[1], 0.62)], q], 6.6, GOLD); oval(q[0], q[1], 2.6, 3.4, '#bfe0f6', 1.3); }
  armillary(t, 10);
  // torres dos lados um passo à frente da parede: parede e grade chegam por trás e somem no contorno da torre
  rail('L', w); rail('R', w); corner(-w, w + 0.3); corner(w + 0.3, -w); corner(w, w);
  // pórtico no meio da frente: degraus, quatro colunas e o livro dourado no frontão
  const py = w + 0.36, pw = 0.6, ch = 28, Dn = (s, q) => L(s, q + 5); Dn.side = 'L'; block(-pw - 0.05, w, 2 * pw + 0.1, 0.42, 0, 5, F);
  shape([L(m - pw * EDGE_PX, 5), L(m + pw * EDGE_PX, 5), L(m + pw * EDGE_PX, 34), L(m - pw * EDGE_PX, 34)], 'rgba(42,27,19,.26)', null, 0);
  gateAt(Dn, m - 0.27 * EDGE_PX, 10.6, 16.6, { stone: S, wood: '#7d4a2a', trim: GOLD });
  for (const x of [-pw + 0.04, -pw + 0.2, pw - 0.2, pw - 0.04]) lathe(x, py, [[5, 0.075], [7, 0.06], [5 + ch - 3, 0.05], [5 + ch, 0.08]], F, null, 1.5);
  const e = 5 + ch; body(-pw - 0.05, pw + 0.05, w, py + 0.07, e, e + 5, S, M => pen([M(0, e + 2.6), M(M.len, e + 2.6)], GOLD, 1.8), 0);
  const pr = gableRoof({ axis: 'y', a0: w, a1: py + 0.07, b0: -pw - 0.05, b1: pw + 0.05, h: e + 5, H: 18, over: 0.03, sag: 0, up: 0, into: () => w, c: SLATE, thick: 2.6, board: F, kind: { size: 5, row: 4.2 }, gable: { c: S, paint: g => book(g, -0.4, e + 11, 0.9, GOLD) } }); ridge(pr, GOLD, 2); ball([pr.tip[0], pr.tip[1] - 1.8], 2.1);
  desk(0.86, 2.3, 5);
  // relógio de sol e mesa de leitura no adro, canteiros nas quinas
  for (const [x, y] of [[2.36, 1.1], [2.36, -1.1], [-1.1, 2.36], [2.36, 0.72], [2.36, -0.72]]) bush(...P(x, y), 4.4, '#5d8a3c');
  { const [x, y] = [2.3, 0]; lathe(x, y, [[0, 0.16], [3, 0.09], [9, 0.08], [11, 0.2], [13, 0.2]], F, null, 1.5); lid(x, y, 0.2, 13, '#f7ecd0', 1.3); const p = P(x, y, 13); shape([[p[0] - 5, p[1] + 1], [p[0] + 3, p[1] + 1], [p[0] + 3, p[1] - 6]], GOLD, null, 1.2); }
  ctx.restore();
}
