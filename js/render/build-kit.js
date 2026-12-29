// =====================================================================
// PEÇAS DE ARQUITETURA EM CURVA (padrão dos animais e das unidades)
// No lugar de caixas e pirâmides: torre redonda, telhado curvo, muralha com
// ameias arredondadas, janela em arco, pano com dobra. Tudo tem contorno fino
// por baixo e luz de um lado só (esquerda da TELA, também no espelho).
// Espaço: px no zoom 1, origem no centro do lote; (wx, wy) em casas a partir
// do centro, h = altura. Uma parede é uma função M(s, h) -> ponto, com s em px
// ao longo dela: pedra, porta, janela e estandarte servem na reta e na redonda.
// Só para desenho guardado em cache: usa degradês e centenas de traços.
// =====================================================================
import { cam, G } from '../state.js';
import { worldToScreen } from '../camera.js';
import { ctx, style, animated } from './draw.js';
import { rng } from './materials.js';

export const OUT = '#2a1b13', EDGE_PX = Math.hypot(32, 16), RX = 32 * Math.SQRT2, PI = Math.PI;
// Materiais comuns às construções (a era escolhe)
export const GRAY = '#b3afa8', HONEY = '#e6d4ab', WARM = '#cdc3ae', SLATE = '#56657f', TILE = '#b9683c', THATCH = '#cda254', LOGS = '#96683f', PLASTER = '#f0e4c8', BEAM = '#5e3d26', CANVAS = '#ece0c2', GOLD = '#e9b93a';
export const lerp = (a, b, t) => a + (b - a) * t;
let f = 1, org = [0, 0], late = [];
export let near = true;                       // de longe só a forma (textura viraria ruído)
export let R = Math.random;                   // sorteio com semente do prédio

// Cumeeira e telhado sem a cor do time (pedido do Gabriel 25/12); o ícone do menu continua como era
let isIcon = false;
export const roofTeam = (team, plain = '#8f6238') => isIcon ? team : plain;
export function scene(b, paint, face = style.flip ? -1 : 1) {   // face -1 = desenho no espelho
  isIcon = !!b.icon;
  const c = worldToScreen(b.x + b.size / 2, b.y + b.size / 2), z = cam.zoom;
  f = face; org = c; near = z >= 0.6; R = rng((style.seed ^ 0x51ed) >>> 0);
  ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(z, z); ctx.lineJoin = ctx.lineCap = 'round';
  late = [];
  try { paint(); } finally { ctx.restore(); }
  late.forEach(a => animated(...a));   // fora do espaço do prédio: a parte animada usa a tela
}
export const P = (wx, wy, h = 0) => [(wx - wy) * 32 * f, (wx + wy) * 16 - h];
export const toScreen = p => [org[0] + p[0] * cam.zoom, org[1] + p[1] * cam.zoom];   // para as partes animadas
export const lit = side => ((side === 'L') === (f === 1) ? 1 : 0.72);                // luz da face reta

// Clareia puxando para o creme, escurece puxando para o frio
const memo = new Map();
export function tone(c, k) {
  const id = c + k; let r = memo.get(id); if (r) return r;
  const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), to = k > 1 ? [255, 246, 222] : [26, 22, 38], t = k > 1 ? Math.min(1, k - 1) : 1 - k;
  r = '#' + v.map((n, i) => Math.round(lerp(n, to[i], t)).toString(16).padStart(2, '0')).join('');
  memo.set(id, r); return r;
}

// ---------- traço básico ----------
export function trace(pts, close = true) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); if (close) ctx.closePath(); }
export function shape(pts, color, paint, w = 2) {
  trace(pts);
  if (w) { ctx.strokeStyle = OUT; ctx.lineWidth = w; ctx.stroke(); }
  ctx.fillStyle = color; ctx.fill();
  if (paint) { ctx.save(); ctx.clip(); paint(); ctx.restore(); }
}
export function pen(pts, color, w) { trace(pts, false); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke(); }
export function beam(pts, w, color) { pen(pts, OUT, w + 1.3); pen(pts, color, w); }
export function oval(x, y, rx, ry, color, w = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, PI * 2);
  if (w) { ctx.strokeStyle = OUT; ctx.lineWidth = w; ctx.stroke(); }
  ctx.fillStyle = color; ctx.fill();
}
const grad = (x0, y0, x1, y1, stops) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([t, c]) => g.addColorStop(t, c)); return g; };
export const round = (x0, x1, c, k = 1) => grad(x0, 0, x1, 0, [[0, tone(c, 1.02 * k)], [0.22, tone(c, 1.16 * k)], [0.5, tone(c, 0.96 * k)], [0.85, tone(c, 0.66 * k)], [1, tone(c, 0.74 * k)]]);
export const flat = (c, k, y0, y1) => grad(0, y0, 0, y1, [[0, tone(c, 1.06 * k)], [0.55, tone(c, 0.98 * k)], [1, tone(c, 0.82 * k)]]);

// ---------- corpo redondo (torre, cone, barril, tenda) ----------
// prof = [[altura, raio em casas], ...] subindo; a silhueta passa em curva pelos pontos
function smooth(prof) {
  const n = prof.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((prof[i + 1][1] - prof[i][1]) / (prof[i + 1][0] - prof[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
  return h => {
    let i = 0; while (i < n - 2 && h > prof[i + 1][0]) i++;
    const H = prof[i + 1][0] - prof[i][0], t = Math.max(0, Math.min(1, (h - prof[i][0]) / H)), t2 = t * t, t3 = t2 * t;
    return prof[i][1] * (2 * t3 - 3 * t2 + 1) + m[i] * H * (t3 - 2 * t2 + t) + prof[i + 1][1] * (3 * t2 - 2 * t3) + m[i + 1] * H * (t3 - t2);
  };
}
export function lathe(wx, wy, prof, color, paint, w = 2) {
  const [cx, cy] = P(wx, wy), r = smooth(prof), h0 = prof[0][0], h1 = prof[prof.length - 1][0], n = 14, pts = [], g = prof[0][1] > 0.95 ? 40 : 12;   // corpo largo: mais pontos, para a curva não virar polígono
  const rx = h => Math.max(0, r(h)) * RX;
  for (let i = 0; i <= n; i++) { const h = lerp(h0, h1, i / n); pts.push([cx - rx(h), cy - h]); }
  for (let i = 1; i < 8; i++) { const a = PI + PI * i / 8; pts.push([cx + rx(h1) * Math.cos(a), cy - h1 + rx(h1) / 2 * Math.sin(a)]); }
  for (let i = n; i >= 0; i--) { const h = lerp(h0, h1, i / n); pts.push([cx + rx(h), cy - h]); }
  for (let i = 1; i < g; i++) { const a = PI * i / g; pts.push([cx + rx(h0) * Math.cos(a), cy - h0 + rx(h0) / 2 * Math.sin(a)]); }
  const top = Math.max(...prof.map(q => q[1])) * RX, base = prof[0][1] * RX || 1;
  // M: s em px medidos no raio de referência; s = 0 é a frente
  const M = (s, h) => { const a = s / top; return [cx + rx(h) * Math.sin(a) * f, cy + rx(h) / 2 * Math.cos(a) - h]; };
  M.a = top * PI / 2; M.len = top * PI; M.top = top; M.at = side => (side === 'L' ? -1 : 1) * top * PI / 4;   // frente da face esquerda/direita
  shape(pts, typeof color === 'string' ? round(cx - top, cx + top, color) : color, paint && (() => paint(M, base)), w);
  return M;
}
// Tampa (elipse) no alto de um corpo redondo
export function lid(wx, wy, r, h, color, w = 1.6) { const [x, y] = P(wx, wy, h); oval(x, y, r * RX, r * RX / 2, color, w); }

// ---------- parede reta ----------
// side 'L': face voltada para +y, de x0 a x1 em y; 'R': face voltada para +x, de y0 a y1 em x
export function face(side, a0, a1, at) {
  const M = (s, h) => { const t = s / EDGE_PX; return side === 'L' ? P(a0 + t, at, h) : P(at, a1 - t, h); };   // na R, s cresce para o fundo
  M.len = (a1 - a0) * EDGE_PX; M.side = side; return M;
}
export function wallFace(M, h0, h1, c, paint, w = 2, k = lit(M.side)) {
  const pts = [M(0, h0), M(M.len, h0), M(M.len, h1), M(0, h1)], ys = pts.map(p => p[1]);
  shape(pts, flat(c, k, Math.min(...ys), Math.max(...ys)), paint, w);
}

// ---------- pedra: cada bloco é um calombo de cantos moles, em fiadas tortas ----------
function soft(q, k = 0.3) {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const p = q[(i + 3) % 4], c = q[i], n = q[(i + 1) % 4], a = [lerp(c[0], p[0], k), lerp(c[1], p[1], k)], b = [lerp(c[0], n[0], k), lerp(c[1], n[1], k)];
    i ? ctx.lineTo(a[0], a[1]) : ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]);
  }
  ctx.closePath();
}
export function stones(M, s0, s1, h0, h1, { row = 6.4, block = 11, ink = 0.2, all = 0.5 } = {}) {
  if (!near) return;
  const n = Math.max(1, Math.round((h1 - h0) / row)), H = (h1 - h0) / n;
  for (let k = 0; k < n; k++) {
    let s = s0 - R() * block; const y0 = h0 + k * H;
    while (s < s1) {
      const w = block * (0.65 + R() * 0.75), a = Math.max(s0, s), b = Math.min(s1, s + w), j = () => (R() - 0.5) * 1;
      if (b - a > 2.5) {
        const q = [M(a + 0.5, y0 + 0.5 + j() * 0.5), M(b - 0.5, y0 + 0.5 + j() * 0.5), M(b - 0.5, y0 + H - 0.4 + j() * 0.5), M(a + 0.5, y0 + H - 0.4 + j() * 0.5)], t = R();
        if (t < all) {   // pedra que salta aos olhos
          soft(q); ctx.fillStyle = t < all * 0.5 ? 'rgba(255,248,226,.2)' : 'rgba(46,34,40,.12)'; ctx.fill();
          ctx.strokeStyle = `rgba(42,27,19,${ink * 1.5})`; ctx.lineWidth = 0.6; ctx.stroke();
          pen([q[3], q[2]], 'rgba(255,250,232,.28)', 0.6);
        } else if (t < all + 0.25) pen([q[1], q[2]], `rgba(42,27,19,${ink})`, 0.6);
        if (t > 0.35) pen([q[0], q[1]], `rgba(42,27,19,${ink})`, 0.6);
      }
      s += w;
    }
  }
}
// Sombra que um beiral ou parapeito joga na parede logo abaixo
export function under(M, s0, s1, h, d = 5, a = 0.3) {
  const n = 10, up = [], dn = [];
  for (let i = 0; i <= n; i++) { const s = lerp(s0, s1, i / n); up.push(M(s, h)); dn.unshift(M(s, h - d)); }
  trace(up.concat(dn)); ctx.fillStyle = `rgba(30,18,26,${a})`; ctx.fill();
}

// ---------- vãos ----------
export function arch(M, s, w, h0, h1, tip = 1) {
  const r = Math.min(w / 2 * tip * 1.15, h1 - h0), pts = [M(s - w / 2, h0)];
  for (let i = 0; i <= 8; i++) { const a = PI - PI * i / 8; pts.push(M(s + w / 2 * Math.cos(a), h1 - r + r * Math.sin(a))); }
  pts.push(M(s + w / 2, h0)); return pts;
}
export function windowAt(M, s, w, h0, h1, { frame = '#8f8270', glass = '#2b3350', cross = true, tip = 1.2 } = {}) {
  shape(arch(M, s, w + 2.4, h0 - 1, h1 + 1.2, tip), frame, null, 1.4);
  shape(arch(M, s, w, h0, h1, tip), glass, () => { if (near) { pen([M(s - w * 0.32, h0 + 1), M(s - w * 0.32, h1 - 2)], 'rgba(190,214,240,.5)', w * 0.22); } }, 0.8);
  if (cross && near) { pen([M(s, h0), M(s, h1)], frame, 0.8); pen([M(s - w / 2, lerp(h0, h1, 0.5)), M(s + w / 2, lerp(h0, h1, 0.5))], frame, 0.8); }
  pen([M(s - w / 2 - 1.8, h0 - 1.2), M(s + w / 2 + 1.8, h0 - 1.2)], tone(frame, 1.3), 1.3);   // peitoril
}
// Porta: aduelas de pedra em volta, folhas de tábua com ferragem (ou grade)
export function gateAt(M, s, w, h, { stone, wood = '#7a4f2c', grille = false, trim } = {}) {
  shape(arch(M, s, w + 6, 0, h + 3.4), tone(stone, 1.12), () => {
    if (near) for (let i = 0; i <= 10; i++) { const a = PI * i / 10; pen([M(s + Math.cos(a) * w * 0.4, h - w / 2 + Math.sin(a) * w * 0.4), M(s + Math.cos(a) * w, h - w / 2 + Math.sin(a) * w)], 'rgba(42,27,19,.45)', 0.7); }
  });
  if (trim) shape(arch(M, s, w + 1.8, 0, h + 1), trim, null, 1);
  shape(arch(M, s, w, 0, h), grille ? '#1c1418' : wood, () => {
    if (grille) {
      for (let i = -3; i <= 3; i++) pen([M(s + i * w / 6.4, h * 0.34), M(s + i * w / 6.4, h)], '#6d6a72', 1);
      for (const q of [0.5, 0.68, 0.86]) pen([M(s - w / 2, h * q), M(s + w / 2, h * q)], '#6d6a72', 0.9);
      return;
    }
    for (let i = -3; i <= 3; i++) pen([M(s + i * w / 7, 0), M(s + i * w / 7, h)], 'rgba(36,20,12,.55)', 0.7);
    for (const q of [0.28, 0.66]) pen([M(s - w / 2, h * q), M(s + w / 2, h * q)], '#3c3a42', 1.3);
    pen([M(s, 0), M(s, h)], '#24140c', 1);
    pen([M(s - w * 0.12, h * 0.44), M(s - w * 0.11, h * 0.44)], '#e9b93a', 1.8); pen([M(s + w * 0.12, h * 0.44), M(s + w * 0.13, h * 0.44)], '#e9b93a', 1.8);
  }, 1.4);
}
export function slit(M, s, h, len = 9) { beam([M(s, h - len / 2), M(s, h + len / 2)], 1.1, '#17100f'); if (near) pen([M(s - 1.6, h), M(s + 1.6, h)], '#17100f', 1.2); }

// Estandarte: pano com dobras, barra e ponta em rabo de andorinha
export function cloth(M, s, h, w, len, team, dark, gold) {
  const pts = [M(s - w / 2, h)];
  for (let i = 1; i <= 5; i++) pts.push(M(s - w / 2 + Math.sin(i * 1.4) * 0.35, h - len * i / 5));
  pts.push(M(s, h - len + w * 0.42)); for (let i = 5; i >= 0; i--) pts.push(M(s + w / 2 + Math.sin(i * 1.4 + 1) * 0.35, h - len * i / 5));
  shape(pts, team, () => {
    pen([M(s + w * 0.3, h), M(s + w * 0.24, h - len)], dark, w * 0.34);
    pen([M(s - w * 0.28, h), M(s - w * 0.2, h - len * 0.9)], 'rgba(255,255,255,.22)', w * 0.16);
    if (near) {   // coroa bordada
      const y = h - len * 0.48, k = w * 0.27; trace([M(s - k, y - k), M(s - k, y + k * 0.7), M(s - k * 0.45, y), M(s, y + k), M(s + k * 0.45, y), M(s + k, y + k * 0.7), M(s + k, y - k)]); ctx.fillStyle = gold ? '#f7d35a' : '#f3ead2'; ctx.fill();
    }
    pen([M(s - w / 2, h - len), M(s, h - len + w * 0.42), M(s + w / 2, h - len)], gold ? '#f0c440' : '#f3ead2', 1.5);
  }, 1.6);
  beam([M(s - w / 2 - 1.4, h + 0.4), M(s + w / 2 + 1.4, h + 0.4)], 1.5, gold ? '#e9b93a' : '#8a6236');
}

// Mastro com o estandarte do time: o que se vê de longe
export function standard(x, y, h, o, gold, w = 12, len = 24) {
  beam([P(x, y, 0), P(x, y, h)], 2.6, '#8a6236'); const M = face('L', x, x + 1, y); cloth(M, 0, h - 4, w, len, o.team, o.dark, gold); ball(P(x, y, h + 1.6), 2, gold ? GOLD : '#c9b48a');
}

// ---------- ameias ----------
// Coroa redonda: as de trás, o piso, as da frente. Cada dente tem face, topo e luz própria.
export function crown(wx, wy, r, h, mh, c, n = 12, depth = 0.1, back = true, inside) {   // inside(): o que fica no piso, atrás das ameias da frente
  const [cx, cy] = P(wx, wy), ro = r * RX, ri = (r - depth) * RX, d = PI / n * 0.62;
  const q = (rr, a, y) => [cx + rr * Math.sin(a), cy + rr / 2 * Math.cos(a) - y];
  const arc = (rr, a, y) => [-1, -0.5, 0, 0.5, 1].map(t => q(rr, a + t * d, y));
  const list = []; for (let i = 0; i < n; i++) list.push(-PI + (i + 0.5) * 2 * PI / n);
  list.sort((a, b) => Math.cos(a) - Math.cos(b));
  const tooth = a => {
    const far = Math.cos(a) < 0, k = far ? 0.7 : 1.02 - 0.36 * Math.max(-0.4, Math.sin(a)), rr = far ? ri : ro;
    shape(arc(rr, a, h - 0.5).concat(arc(rr, a, h + mh).reverse()), tone(c, k), null, 1.5);
    shape(arc(ro, a, h + mh).concat(arc(ri, a, h + mh).reverse()), tone(c, 1.2), null, 1.2);
  };
  if (back) list.filter(a => Math.cos(a) < 0).forEach(tooth);   // sob um cone as de trás só sobrariam na beirada
  oval(cx, cy - h, ro, ro / 2, tone(c, 1.05), 1.4); oval(cx, cy - h + 0.8, ri, ri / 2, tone(c, 0.72));
  if (inside) inside();
  list.filter(a => Math.cos(a) >= 0).forEach(tooth);
}
// Mata-cães: fileira de arquinhos escuros sob o parapeito saliente
export function corbels(M, s0, s1, h, step = 5) {
  if (!near) return;
  const n = Math.max(2, Math.round((s1 - s0) / step));
  for (let i = 0; i < n; i++) { const s = lerp(s0, s1, (i + 0.5) / n), w = (s1 - s0) / n * 0.62; trace(arch(M, s, w, h - 3.4, h)); ctx.fillStyle = 'rgba(28,17,22,.62)'; ctx.fill(); }
}
// Lance de muralha: face, passadiço e ameias na beira de fora (near = beira da frente)
export function rampart(side, a0, a1, at, thick, h, c, { edge = 'near', mh = 6, step = 0.36, paint, m0 = a0, m1 = a1 } = {}) {   // m0..m1 = trecho com ameias
  const M = face(side, a0, a1, at), Q = (a, d, y) => side === 'L' ? P(a, at - d, y) : P(at - d, a, y);
  wallFace(M, 0, h, c, () => { stones(M, 0, M.len, 0, h); under(M, 0, M.len, h, 3, 0.16); if (paint) paint(M); });
  shape([Q(a0, 0, h), Q(a1, 0, h), Q(a1, thick, h), Q(a0, thick, h)], tone(c, 1.1), () => pen([Q(a0, thick * 0.55, h), Q(a1, thick * 0.55, h)], tone(c, 0.86), 5), 1.6);
  const n = Math.max(1, Math.round((m1 - m0) / step)), st = (m1 - m0) / n, dp = 0.13, d0 = edge === 'near' ? -0.02 : thick - dp, k = lit(side), k2 = lit(side === 'L' ? 'R' : 'L');
  for (let i = 0; i < n; i++) {
    const u = m0 + st * (i + 0.2), v = u + st * 0.6, y = h + mh + (R() - 0.5) * 0.8, m = (u + v) / 2;
    shape([Q(v, d0, h), Q(v, d0 + dp, h), Q(v, d0 + dp, y), Q(v, d0, y)], tone(c, k2 * 0.98), null, 1.5);
    shape([Q(u, d0, h), Q(v, d0, h), Q(v, d0, y - 0.6), Q(m, d0, y + 0.5), Q(u, d0, y - 0.6)], tone(c, k * 1.02), null, 1.5);
    shape([Q(u, d0, y - 0.6), Q(m, d0, y + 0.5), Q(v, d0, y - 0.6), Q(v, d0 + dp, y - 0.6), Q(m, d0 + dp, y + 0.5), Q(u, d0 + dp, y - 0.6)], tone(c, 1.22), null, 1.2);
  }
  return M;
}

// ---------- telhados ----------
// Escamas (telha, ardósia, tabuinha) ou feixes (palha) sobre uma superfície S(u, v): u no beiral, v rumo ao alto
export function scales(S, len, rise, { size = 6, row = 4.4, ink = 0.42, taper = null, straw = false } = {}) {
  if (!near) return;
  const rows = Math.max(2, Math.round(rise / row));
  for (let k = 0; k < rows; k++) {
    const v = (k + 0.15) / rows, L = len * (taper ? taper(v) : 1), n = Math.max(2, Math.round(L / size)), off = k % 2 ? 0.5 : 0, dv = 0.8 / rows;
    ctx.beginPath();
    for (let i = -1; i < n; i++) {
      const u0 = (i + off) / n, u1 = (i + 1 + off) / n, um = (u0 + u1) / 2; if (u1 <= 0 || u0 >= 1) continue;
      const cl = u => Math.max(0, Math.min(1, u)), a = S(cl(u0), v + dv * 0.55), m = S(cl(um), v - dv * (straw ? 0.2 + R() * 0.7 : 0.45)), b = S(cl(u1), v + dv * 0.55);
      ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]);
      if (straw) { const t = S(cl(um), Math.min(1, v + dv * (0.6 + R()))); ctx.moveTo(m[0], m[1]); ctx.lineTo(t[0], t[1]); }
    }
    ctx.strokeStyle = `rgba(36,18,16,${ink})`; ctx.lineWidth = 0.75; ctx.stroke();
    for (let i = 0; i < n * 0.22; i++) {   // telhas soltas de outro tom
      const u = (Math.floor(R() * n) + 0.5 + off) / n, u2 = 0.42 / n; if (u > 0.97) continue;
      trace([S(u - u2, v + dv * 0.5), S(u, v - dv * 0.1), S(u + u2, v + dv * 0.5), S(u + u2, v + dv), S(u - u2, v + dv)]); ctx.fillStyle = R() < 0.55 ? 'rgba(255,238,205,.13)' : 'rgba(30,12,20,.16)'; ctx.fill();
    }
  }
}
// Cone de chapéu: beiral que abre, lombada curva
export function cone(wx, wy, r, h, H, c, opt = {}) {
  const prof = opt.prof || [[h - 3, r * 1.26], [h + H * 0.22, r * 0.84], [h + H * 0.58, r * 0.36], [h + H, 0.012]], rr = smooth(prof), h0 = prof[0][0], h1 = h + H, [cx, cy] = P(wx, wy);
  const [sx, sy] = P(wx, wy, h0); ctx.beginPath(); ctx.ellipse(sx, sy + 1.4, prof[0][1] * RX * 0.96, prof[0][1] * RX / 2, 0, 0, PI); ctx.fillStyle = 'rgba(24,14,20,.5)'; ctx.fill();
  lathe(wx, wy, prof, c, () => {
    const S = (u, v) => { const a = lerp(-PI / 2, PI / 2, u), y = lerp(h0, h1, v), q = Math.max(0, rr(y)) * RX; return [cx + q * Math.sin(a), cy + q / 2 * Math.cos(a) - y]; };
    scales(S, r * RX * PI * 0.62, h1 - h0, { ...opt, taper: v => Math.max(0.12, rr(lerp(h0, h1, v)) / prof[0][1]) });
    pen(Array.from({ length: 9 }, (_, i) => S(0.27, 0.08 + i * 0.1)), 'rgba(255,255,255,.2)', 2.4);
    pen(Array.from({ length: 13 }, (_, i) => S(i / 12, 0.015)), opt.rim || tone(c, 1.28), 1.6);
  });
  return P(wx, wy, h1);
}
export function ball(p, r = 2, c = '#e9b93a') { oval(p[0], p[1], r, r, c, 1.3); oval(p[0] - r * 0.3, p[1] - r * 0.35, r * 0.35, r * 0.3, '#fff3c4'); }

// Duas águas em curva: cumeeira que afunda no meio e sobe nas pontas, beiral que abre.
// Ao longo de a (a0..a1), largura b0..b1. axis 'x': água da frente na face L, oitão na R.
export function gableRoof({ axis = 'x', a0, a1, b0, b1, h, H, over = 0.16, sag = 2, up = 3, c, kind = {}, thick = 2.6, gable, board = '#6b452a', into, both, behind }) {
  const Q = (a, b, y) => axis === 'x' ? P(a, b, y) : P(b, a, y), bm = (b0 + b1) / 2, A0 = a0 - over, A1 = a1 + over, half = (b1 - b0) / 2 + over, drop = 3;
  const ridge = u => h + H + up * (2 * u - 1) ** 2 - sag * Math.sin(PI * u), conc = v => v * 0.72 + 0.28 * v * v;
  const start = v => into ? into(lerp(h - drop, h + H, conc(v))) : A0;   // telhadinho: começa onde encosta no telhado grande
  const S = (u, v) => Q(lerp(start(v), A1, u), bm + half * (1 - v), lerp(h - drop, ridge(u), conc(v))), B = v => Q(A1, bm - half * (1 - v), lerp(h - drop, ridge(1), conc(v)));
  const line = (fn, n = 12) => Array.from({ length: n + 1 }, (_, i) => fn(i / n)), side = axis === 'x' ? 'L' : 'R', end = axis === 'x' ? 'R' : 'L';
  // oitão (parede) com o que gable() pintar nele
  const G = (s, y) => Q(a1, bm + s / EDGE_PX, y), wall = [Q(a1, b1, h - 1), Q(a1, bm, h + H - 1), Q(a1, b0, h - 1)];
  if (gable) shape(wall, tone(gable.c, lit(end)), () => { G.side = end; gable.paint && gable.paint(G); trace([Q(a1, b1, h - 8), Q(a1, bm, h + H - 1), Q(a1, b0, h - 8), Q(a1, b0, h - 3), Q(a1, bm, h + H - 9), Q(a1, b1, h - 3)]); ctx.fillStyle = 'rgba(30,16,20,.28)'; ctx.fill(); });
  // telhadinho baixo (`both`): a água do outro lado também aparece para quem olha
  if (both) {
    const O = (u, v) => Q(lerp(start(v), A1, u), bm - half * (1 - v), lerp(h - drop, ridge(u), conc(v)));
    const o = line(u => O(u, 0)).concat(line(v => O(1, v)), line(u => O(1 - u, 1)), line(v => O(0, 1 - v))), yo = o.map(p => p[1]);
    shape(o, flat(c, 1.12, Math.min(...yo), Math.max(...yo)), () => scales(O, (A1 - A0) * EDGE_PX, Math.hypot(half * 16, H) * 1.05, kind));
  }
  behind && behind(S(0, 1));   // enfeite da ponta de trás: o telhado passa na frente dele
  const back = line(v => B(0.16 + 0.84 * v)); beam(back, thick, tone(board, lit(end) * 0.9));                      // tábua do oitão, lado de trás
  const eave = line(u => S(u, 0)), low = eave.map(p => [p[0], p[1] + thick]).reverse();
  shape(eave.concat(low), tone(c, 0.52 * lit(side)), null, 2);                                // espessura do beiral
  const pts = eave.concat(line(v => S(1, v)), line(u => S(1 - u, 1)), line(v => S(0, 1 - v))), ys = pts.map(p => p[1]);
  shape(pts, flat(c, lit(side), Math.min(...ys), Math.max(...ys)), () => {
    scales(S, (A1 - A0) * EDGE_PX, Math.hypot(half * 16, H) * 1.05, kind);
    pen(line(u => S(u, 0.03)), 'rgba(255,240,210,.35)', 1.6);
  });
  beam(line(v => S(1, v)), thick, tone(board, lit(end) * 1.1));
  // onde (em b) o telhado da frente passa por uma altura: serve de `into` para trapeira e pórtico
  const at = y => { let lo = 0, hi = 1; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; lerp(h - drop, h + H - sag, conc(m)) < y ? lo = m : hi = m; } return bm + half * (1 - lo); };
  return { S, at, ridge: line(u => S(u, 1)), tip: S(1, 1), tail: S(0, 1) };
}

// ---------- natureza e apetrechos ----------
export function bush(x, y, r, c = '#4c7c35') {
  const b = [[-0.7, 0, 0.6], [0.7, 0.05, 0.58], [0, -0.35, 0.75], [0.1, 0.15, 0.6]];
  b.forEach(([a, d, k]) => oval(x + a * r, y + d * r, k * r, k * r * 0.86, c, 1.8));
  b.forEach(([a, d, k]) => oval(x + a * r, y + d * r, k * r, k * r * 0.86, c));
  b.forEach(([a, d, k]) => { oval(x + a * r - k * r * 0.25, y + d * r - k * r * 0.3, k * r * 0.5, k * r * 0.36, tone(c, 1.18)); });
  oval(x + 0.35 * r, y + 0.35 * r, r * 0.6, r * 0.24, tone(c, 0.72));
}
export function ivy(M, s, h0, h1, w = 7) {
  if (!near) return;
  for (let i = 0; i < 26; i++) { const t = i / 26, y = lerp(h0, h1, t), p = M(s + (R() - 0.5) * w * (1.1 - t * 0.7), y); oval(p[0], p[1], 1.5 + R(), 1.2 + R() * 0.6, ['#3c662c', '#568a3a', '#76a84c'][i % 3]); }
}
export function rock(x, y, r, c = '#8f8a80') {
  shape([[x - r, y], [x - r * 0.75, y - r * 0.7], [x - r * 0.1, y - r], [x + r * 0.7, y - r * 0.6], [x + r, y], [x + r * 0.3, y + r * 0.3], [x - r * 0.6, y + r * 0.25]], c, () => { oval(x - r * 0.3, y - r * 0.7, r * 0.7, r * 0.4, tone(c, 1.25)); oval(x + r * 0.6, y + r * 0.1, r * 0.6, r * 0.5, tone(c, 0.7)); }, 1.6);
}
export function barrel(wx, wy, k = 1) {
  lathe(wx, wy, [[0, 0.1 * k], [5 * k, 0.135 * k], [10 * k, 0.1 * k]], '#94673a', M => { for (const y of [2.4, 7.6]) pen([-9, -4, 0, 4, 9].map(s => M(s * k * 1.2, y * k)), '#4a4650', 1.2); for (const s of [-4, 0, 4]) pen([M(s * k, 0), M(s * k, 5 * k), M(s * k, 10 * k)], 'rgba(40,22,12,.4)', 0.6); }, 1.8);
  lid(wx, wy, 0.095 * k, 10 * k, '#b98a55', 1.2);
}
export function sack(x, y, k = 1) {
  shape([[x - 4 * k, y], [x - 4.6 * k, y - 3.4 * k], [x - 2 * k, y - 6.4 * k], [x - 1.4 * k, y - 8 * k], [x + 1.4 * k, y - 8 * k], [x + 2 * k, y - 6.4 * k], [x + 4.6 * k, y - 3.2 * k], [x + 4 * k, y], [x, y + 1.2 * k]], '#c9ac78', () => { oval(x + 3 * k, y - 2 * k, 2.4 * k, 4 * k, '#a08255'); oval(x - 2 * k, y - 4 * k, 1.4 * k, 2 * k, '#e2caa0'); }, 1.7);
  pen([[x - 1.8 * k, y - 6.4 * k], [x + 1.8 * k, y - 6.4 * k]], '#6b4a2a', 1);
}
// Tora deitada, com o corte redondo à mostra na ponta de cá
export function log(p, q, r, c = '#8f6a43') {
  beam([p, q], r * 2, c); pen([[p[0], p[1] - r * 0.45], [q[0], q[1] - r * 0.45]], tone(c, 1.25), r * 0.5); pen([[p[0], p[1] + r * 0.6], [q[0], q[1] + r * 0.6]], tone(c, 0.72), r * 0.6);
  oval(q[0], q[1], r * 0.86, r, '#d9b27c', 1.2); if (near) { oval(q[0], q[1], r * 0.5, r * 0.6, '#b98a55'); oval(q[0], q[1], r * 0.24, r * 0.3, '#e2c08c'); }
}
// Estaca de tronco com ponta talhada
export function stake(wx, wy, h, r = 2.5, c = '#8f6a43') {
  const [x, y] = P(wx, wy), l = (R() - 0.5) * 1.4;
  shape([[x - r, y], [x - r + l * 0.6, y - h + 4], [x + l, y - h - 1.5], [x + r + l * 0.6, y - h + 4], [x + r, y], [x, y + r * 0.5]], c, () => {
    pen([[x - r * 0.45, y], [x - r * 0.45 + l * 0.6, y - h + 3]], tone(c, 1.22), r * 0.6); pen([[x + r * 0.8, y], [x + r * 0.8 + l * 0.6, y - h + 3]], tone(c, 0.66), r * 0.8);
    shape([[x - r - 1 + l * 0.6, y - h + 4], [x + l, y - h - 1.5], [x + r + 1 + l * 0.6, y - h + 4], [x + l * 0.6, y - h + 5.4]], '#d9b27c', null, 0);
    if (near) pen([[x + r * 0.1, y - h * 0.3], [x + r * 0.2, y - h * 0.55]], 'rgba(40,22,12,.5)', 0.6);
  }, 1.7);
}

// Terra batida que se desfaz na grama: camadas quase transparentes, da beirada para o meio,
// cada uma com o seu recorte. Cor da terra do próprio mapa (ground.js); nunca tem borda.
// `fade` = onde a terra já está cheia (perto de 1: transição estreita, para lote grande).
export function soil(r, { c = '#80663f', k = 0.72, sq = 0.62, wob = 0.05, bits = 14, fade = 0.7 } = {}) {
  const n = 11, m = 72, a0 = R() * 6, a1 = R() * 6, [cr, cg, cb] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), a = 1 - (1 - k) ** (1 / n);
  const at = (t, q) => { const u = Math.cos(t), v = Math.sin(t), e = 1 / (Math.abs(u) ** (2 / sq) + Math.abs(v) ** (2 / sq)) ** (sq / 2), d = r * q * e * (1 + wob * (Math.sin(t * 3 + a0) + 0.7 * Math.sin(t * 7 + a1 + q * 2) + 0.5 * Math.sin(t * 13 + a0 * 3 - q * 3))); return P(d * u, d * v); };
  ctx.fillStyle = `rgba(${cr},${cg},${cb},${a})`;
  for (let i = 0; i < n; i++) { trace(Array.from({ length: m }, (_, j) => at(j / m * PI * 2, lerp(1, fade, i / (n - 1))))); ctx.fill(); }
  if (!near) return;
  for (let i = 0; i < bits; i++) {   // pedrinhas no meio, tufos de grama invadindo a beirada
    const t = R() * PI * 2;
    if (i % 3 === 0) { const p = at(t, fade - 0.08 + R() * 0.2); oval(p[0], p[1], 0.9, 0.6, i % 2 ? '#8d826c' : '#5e4a2e'); }
    else { const p = at(t, fade + 0.04 + R() * (0.9 - fade)), h = 2.6 + R() * 2; for (const d of [-1.7, 0, 1.6]) pen([p, [p[0] + d, p[1] - h * (d ? 0.75 : 1)]], i % 2 ? 'rgba(34,70,24,.6)' : 'rgba(104,142,62,.7)', 0.9); }
  }
}

// Piso de cantos redondos e lados retos, paralelos às muralhas (praça, margem do fosso)
export function pad(r, c, rad = 0.4, w = 0) {
  const pts = [];
  [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([a, b, q]) => { for (let i = 0; i <= 8; i++) { const t = (q + i / 8) * PI / 2; pts.push(P(a * (r - rad) + rad * Math.cos(t), b * (r - rad) + rad * Math.sin(t))); } });
  shape(pts, c, null, w); return pts;
}

// ---------- partes animadas (coordenadas de tela, ver cache.js) ----------
export function pennant(p, height, w, color, dark, gold, clock) { late.push([wave, toScreen(p), height, w, color, dark, gold, clock]); }
function wave([x, y], height, w, color, dark, gold, clock) {
  const t = (G ? G.time : 0) * 4 + clock, z = cam.zoom, n = 8, hh = w * 0.56, up = [], dn = [];
  ctx.save(); ctx.translate(x, y); ctx.scale(z, z); ctx.lineCap = ctx.lineJoin = 'round';
  beam([[0, 0], [0, -height]], 1.5, '#8a6236'); oval(0, -height - 1, 1.7, 1.7, gold ? '#f0c440' : '#c9b48a', 1.1);
  for (let i = 0; i <= n; i++) { const k = i / n, d = Math.sin(t - k * 5) * 2 * k; up.push([k * w, -height + 1 + d]); dn.unshift([k * w, -height + 1 + d + hh * (1 - k * 0.28)]); }
  dn.splice(0, 1, [w, dn[0][1]], [w * 0.76, (up[n][1] + dn[0][1]) / 2]); up[n][0] = w;
  shape(up.concat(dn), color, () => { for (const k of [2, 5]) { const s = Math.cos(t - k / n * 5); pen([[k / n * w + 1, -height], [k / n * w + 1, -height + hh + 3]], s > 0 ? 'rgba(255,255,255,.22)' : dark, 3); } pen(up.map(q => [q[0], q[1] + 1.4]), gold ? '#f0c440' : '#f3ead2', 1.1); }, 1.7);
  ctx.restore();
}
export function campfire(p, k = 1) { late.push([blaze, toScreen(p), k]); }
// Parte animada de um desenho de fora do kit: fn recebe o ponto já na tela
export function later(fn, p, ...args) { late.push([fn, toScreen(p), ...args]); }
function blaze([x, y], k) {
  const t = (G ? G.time : 0) * 7; ctx.save(); ctx.translate(x, y); ctx.scale(cam.zoom * k, cam.zoom * k);
  oval(0, -1, 9, 4.5, 'rgba(255,170,60,.25)');
  for (const [c, s, o] of [['#d9481c', 1, 0], ['#ff9530', 0.72, 1.3], ['#ffe07a', 0.42, 2.2]]) for (const d of [-1, 1, 0]) {
    const H = (d ? 8 : 13) * s * (1 + Math.sin(t + d * 2 + o) * 0.16), q = d * 3 * s, l = Math.sin(t * 0.8 + d + o) * 1.4;
    ctx.beginPath(); ctx.moveTo(q - 3.4 * s, 0); ctx.bezierCurveTo(q - 4.4 * s, -H * 0.5, q - 0.6 * s + l, -H * 0.55, q + l, -H); ctx.bezierCurveTo(q + 1.6 * s + l, -H * 0.55, q + 4.6 * s, -H * 0.45, q + 3.4 * s, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  }
  ctx.restore();
}
// Fumaça da chaminé (fora do cache, como a fogueira)
export function plume(p) { late.push([puffs, toScreen(p)]); }
function puffs([x, y]) {
  const z = cam.zoom;
  for (let i = 0; i < 4; i++) {
    const t = ((G ? G.time : 0) * 0.45 + i / 4) % 1;
    ctx.fillStyle = `rgba(222,222,226,${0.5 * (1 - t) * Math.min(1, t * 6)})`; ctx.beginPath(); ctx.arc(x + (Math.sin(t * 5 + i) * 2.4 + t * 5) * z, y - t * 24 * z, (2.6 + t * 4.6) * z, 0, PI * 2); ctx.fill();
  }
}

// Torreão do Bastião egípcio (raio no pé, raio no alto, altura): o desenho pronto, a obra e a ruína usam os mesmos
export const DRUM = { R0: 0.46, R1: 0.37, H: 44 };
