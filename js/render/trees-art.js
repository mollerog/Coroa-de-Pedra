// =====================================================================
// ÁRVORES no padrão das construções e dos animais: contorno fino por baixo,
// luz da esquerda, tronco com raiz e casca, copa em massas de folhas.
// Espaço: px no zoom 1, origem no pé da árvore. Cada espécie tem 4 variações
// de silhueta própria; o sorteio usa a semente da variação (flora.js), então
// a imagem é sempre a mesma e o cache guarda uma por (espécie, variação).
// Só para desenho em cache: usa degradês e centenas de traços.
// O desenho antigo segue em sprites.js (`look: 'antigo'`, Designs antigos).
// =====================================================================
import { ctx } from './draw.js';
import { rng } from './materials.js';
import { treeShape } from './flora.js';
import { beam, lerp, oval, pen, round, shape, tone, trace } from './build-kit.js';

const PI = Math.PI, TAU = PI * 2, INK = '#17231a', BARK = '#7a5232';
let R = Math.random;
export const seedTrees = s => { R = rng(s); };   // quem usa `crown` fora daqui escolhe a semente
const some = (a, b) => a + (b - a) * R();

export function drawTreeArt(species, v) {
  R = rng(treeShape(species, v).seed);
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
  try { ART[species](v % 4); } finally { ctx.restore(); }
}
// Folha: clareia para o amarelo (o creme das paredes deixaria a copa esbranquiçada), escurece como o resto
const memo = new Map();
function green(c, k) {
  if (k <= 1) return tone(c, k);
  const id = c + k; let r = memo.get(id); if (r) return r;
  r = '#' + [1, 3, 5].map((i, j) => Math.round(lerp(parseInt(c.slice(i, i + 2), 16), [226, 236, 112][j], Math.min(1, (k - 1) * 0.95))).toString(16).padStart(2, '0')).join('');
  memo.set(id, r); return r;
}
const leafy = (pts, color, paint, w) => { trace(pts); ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.stroke(); shape(pts, color, paint, 0); };   // forma de folhagem: contorno verde-escuro
const ground = (rx, x = 1) => oval(x, 1, rx, rx * 0.36, 'rgba(20,16,24,.3)');

// ---------- tronco: base que se abre em raízes, casca em riscos; [bx, h] = ponta ----------
function trunk(h, w0, w1, bx = 0, c = BARK, x = 0) {
  const side = k => [[x + k * (w0 + 2.4), 0.8], [x + k * w0 * 0.95, -1.4], [x + k * w0 * 0.72 + bx * 0.02, -5], [x + k * lerp(w0, w1, 0.65) * 0.8 + bx * 0.35, -h * 0.55], [x + k * w1 + bx, -h]];
  shape([...side(-1), ...side(1).reverse(), [x + w0 * 0.45, 0.4], [x + 0.5, 2], [x - w0 * 0.5, 0.5]], round(x - w0, x + w0 + bx * 0.5, c), () => {
    for (let i = 0; i < 5; i++) { const s = some(-0.7, 0.8), a = some(0, 0.5), b = a + some(0.2, 0.45), q = t => [x + s * lerp(w0, w1, t) * 0.8 + bx * t * t, -h * t]; pen([q(a), q((a + b) / 2), q(b)], s < -0.1 ? 'rgba(255,226,180,.3)' : 'rgba(30,14,10,.42)', 0.7); }
  }, 1.8);
}

// ---------- copa: massas de folhas [x, y, raio, achatamento] ----------
function lump(x, y, r, k, thorny) {   // massa de borda recortada em folhas (thorny: em pontas secas)
  const p = new Path2D();
  if (thorny) {
    const n = Math.round(r * 2.6) + 4;
    for (let i = 0; i < n * 2; i++) { const a = i / n * PI, d = i % 2 ? r * 0.8 : r * some(1, 1.32); p.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d * k); }
    p.closePath(); return p;
  }
  const n = Math.max(7, Math.round(r * 1.25)), a0 = R() * TAU;
  for (let i = 0; i <= n; i++) {
    const a = a0 + i / n * TAU, m = a - Math.PI / n;
    if (!i) p.moveTo(x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94 * k);
    else p.quadraticCurveTo(x + Math.cos(m) * r * 1.2, y + Math.sin(m) * r * 1.2 * k, x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94 * k);
  }
  return p;
}
export function crown(list, c, { leaf = 1.5, dense = 1.5, thorny = false } = {}) {
  const xs = list.flatMap(b => [b[0] - b[2], b[0] + b[2]]), ys = list.flatMap(b => [b[1] - b[2], b[1] + b[2]]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const all = list.map(([x, y, r, k = 1]) => [x, y, r, k, lump(x, y, r, k, thorny)]).sort((a, b) => a[1] - b[1]);
  ctx.strokeStyle = INK; ctx.lineWidth = 2; for (const b of all) ctx.stroke(b[4]);
  for (const b of all) {
    const [x, y, r, k, path] = b;
    const lum = 1.02 - 0.2 * ((x - x0) / (x1 - x0) - 0.5) - 0.2 * ((y - y0) / (y1 - y0) - 0.5);   // o conjunto também tem lado claro
    const g = ctx.createRadialGradient(x - r * 0.42, y - r * 0.5 * k, r * 0.08, x - r * 0.1, y - r * 0.1 * k, r * 1.2);
    g.addColorStop(0, green(c, 1.2 * lum)); g.addColorStop(0.45, green(c, 0.98 * lum)); g.addColorStop(1, tone(c, 0.6 * lum));
    ctx.strokeStyle = 'rgba(14,30,20,.38)'; ctx.lineWidth = 0.9; ctx.stroke(path);   // separa uma massa da outra
    ctx.fillStyle = g; ctx.fill(path);
    for (let i = 0; i < r * dense * (k < 1 ? 1.3 : 1); i++) {
      const a = R() * TAU, d = Math.sqrt(R()) * r * 0.84, u = Math.cos(a) * d, w = Math.sin(a) * d * k, up = (u * 0.6 + w / k) / r;
      ctx.beginPath(); ctx.ellipse(x + u, y + w, leaf * some(0.8, 1.15), leaf * 0.5, some(-0.9, 0.7), 0, TAU);
      ctx.fillStyle = up < 0.1 ? green(c, (1.34 - up * 0.1) * lum) : tone(c, 0.68 * lum); ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1;
    }
  }
}

// ================================================================ CARVALHO
function oak(v) {
  const c = ['#3f8038', '#4a8a3a', '#3a7a3c', '#447f33'][v];
  ground([8, 11, 9, 7][v]);
  if (v === 0) {        // redondo
    trunk(18, 3.2, 2.2);
    crown([[0, -33, 8], [-8, -28, 7.4], [8.5, -28, 7.4], [-9, -20.5, 6], [9.5, -20.5, 6], [0, -23, 8.4]], c);
  } else if (v === 1) { // velho e largo: tronco grosso que se abre em galhos
    trunk(22, 4.6, 2.6, 0);
    beam([[-1.5, -10], [-7, -15], [-13, -18]], 2.4, BARK); beam([[1.5, -10], [7, -15], [13, -19]], 2.4, tone(BARK, 0.8));
    crown([[-4, -33, 8], [6, -33, 8], [-13, -28, 7.6], [15, -28, 7.6], [-19, -21.5, 5.6], [20, -21.5, 5.6], [-8, -23, 7], [9, -23, 7], [0, -26, 7]], c);
  } else if (v === 2) { // duas copas, uma baixa e outra alta
    trunk(27, 3.5, 1.7, 2.6);
    beam([[-0.5, -10], [-6, -15], [-10, -19]], 2.2, BARK); beam([[2, -20], [6, -25], [9, -29]], 1.8, tone(BARK, 0.85));
    crown([[-12, -25, 6.4], [-16.5, -20.5, 5], [-8, -20, 5.6]], c);
    crown([[7, -39, 7], [0, -34, 6.6], [14, -33, 6.6], [7, -30, 7.6]], c);
  } else {              // alto, tronco torto à mostra
    trunk(30, 3, 1.9, 3);
    beam([[1, -17], [-3, -20], [-6, -22]], 1.6, BARK);
    crown([[-7, -23.5, 3.6], [-9.5, -21, 2.8]], c, { leaf: 1.3 });
    crown([[4, -50, 6.4], [-1.5, -44, 6.4], [9, -43, 6.4], [-2, -36, 5.4], [9, -35, 5.4], [3.5, -38, 6.8]], c);
  }
}

// ================================================================ PINHEIRO
// Saias de galhos caídos, de baixo para cima; a borda termina em pontas
function pine(v) {
  const [h, w, n, tw] = [[33, 9, 3, 2], [47, 12, 5, 2.6], [61, 10, 7, 2.4], [44, 17, 4, 3.6]][v], c = ['#448457', '#3a7a52', '#377355', '#407f50'][v];
  ground(w * 0.75); trunk(12, tw, tw * 0.8, 0, '#6b4529');
  const lean = [0.8, -0.6, 0.5, 0][v], y0 = -7;
  for (let i = 0; i < n; i++) {
    const f = i / n, yb = y0 - (h - 13) * Math.pow(f, 0.94), W = w * (1 - f * 0.74), yt = i === n - 1 ? -h : yb - (h - 9) / n - 6, x = lean * f, m = Math.max(5, Math.round(W * 0.8)) | 1;
    const pts = [[x, yt], [x - W * 0.2, lerp(yt, yb, 0.45)], [x - W * 0.55, lerp(yt, yb, 0.8)], [x - W, yb + 0.6]];
    for (let j = 1; j < m * 2; j++) { const t = j / m - 1, e = Math.sqrt(1 - t * t) * W * 0.26; pts.push([x + t * W * 0.97, yb + e + (j % 2 ? -2.2 : 0.8 + R())]); }
    pts.push([x + W, yb + 0.6], [x + W * 0.55, lerp(yt, yb, 0.8)], [x + W * 0.2, lerp(yt, yb, 0.45)]);
    if (i) { ctx.save(); ctx.translate(0.8, 2.4); shape(pts, 'rgba(8,20,22,.34)', null, 0); ctx.restore(); }   // sombra na saia de baixo
    leafy(pts, round(x - W, x + W, tone(c, 0.94 + f * 0.16)), () => {
      const k = Math.round(W * 1.7);
      for (let j = 0; j < k; j++) {
        const t = lerp(-0.92, 0.92, (j + R() * 0.7) / k), a = some(0.3, 0.7), b = a + some(0.2, 0.32), q = s => [x + t * W * s * s * 1.02 , lerp(yt, yb + Math.sqrt(1 - t * t) * W * 0.24, s)];
        pen([q(a), q((a + b) / 2), q(b)], t < 0.05 ? 'rgba(196,232,176,.34)' : 'rgba(6,22,24,.36)', 0.8);
      }
    }, 1.7);
  }
}

// ================================================================ BÉTULA
function birchTrunk(h, w, bx, x = 0) {
  trunk(h, w, w * 0.65, bx, '#e4dfd2', x);
  for (let y = 4; y < h - 1; y += some(3, 4.6)) { const t = y / h, k = R() < 0.5 ? -1 : 1, cx = x + bx * t * t, s = w * 0.72; pen([[cx + k * s, -y], [cx + k * s * some(-0.3, 0.35), -y - 0.4]], '#40372f', some(0.8, 1.4)); }
}
function birch(v) {
  const c = ['#7fae43', '#6fa53e', '#78a840', '#87ac42'][v], o = { leaf: 1.25, dense: 2.1 };
  ground([5, 6, 6, 8][v]);
  if (v === 0) {        // nova
    birchTrunk(20, 1.6, 0.6);
    crown([[0.6, -33, 4.8], [-3.6, -27.5, 5], [4.6, -27, 5], [0.4, -22.5, 5.4]], c, o);
  } else if (v === 1) { // oval, com galhos pendentes
    birchTrunk(26, 1.9, -0.6);
    beam([[0, -15], [-4, -19]], 1, '#cfc8b8'); beam([[0, -17], [4.5, -21]], 1, '#b3ab9b');
    crown([[-0.6, -45, 5.6], [-5.6, -38.5, 6], [5, -38, 6], [-7.4, -29, 5], [7.4, -28.5, 5], [-8.6, -22, 3], [8.8, -21.5, 3], [0, -30, 6.6]], c, o);
  } else if (v === 2) { // alta e fina, em andares
    birchTrunk(44, 1.9, 1);
    crown([[-4.6, -25, 4], [5.8, -29.5, 4.2]], c, o);
    crown([[1, -56, 4.8], [-3.4, -49.5, 5.2], [5.4, -48, 5.2], [-4, -40, 5.2], [5.4, -38.5, 5], [0.8, -43, 5.4]], c, o);
  } else {              // dois troncos da mesma raiz
    birchTrunk(27, 1.6, -7, -1.5); birchTrunk(30, 1.7, 6, 2);
    crown([[-9, -37, 5], [-13, -30.5, 4.8], [-6, -28.5, 5.4]], c, o);
    crown([[8, -44, 5.4], [3, -38, 5.4], [13, -36.5, 5.2], [8, -32, 5.8]], c, o);
  }
}

// ================================================================ ACÁCIA
// Copas chatas em camadas, na ponta de galhos que se abrem em leque
function acacia(v) {
  const c = ['#8a9f45', '#7f9a42', '#929f48', '#869c3e'][v], b = '#80583a', o = { leaf: 1.2, dense: 2 };
  const flat = (x, y, w) => {   // uma copa: base reta, topo ondulado
    const n = Math.max(3, Math.round(w / 3.6)), l = [];
    for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) * 2 - 1 : 0; l.push([x + t * (w - 4), y - 3.4 * (1 - t * t) + some(-0.4, 0.4), 5.4 - 1.5 * t * t, 0.62]); }
    for (let i = 0; i < n - 1; i++) { const t = (i + 0.5) / (n - 1) * 2 - 1; l.push([x + t * (w - 5), y + 1.6, 4.6 - t * t, 0.5]); }
    crown(l, c, o);
  };
  const fork = (x, y, tips) => tips.forEach(([u, w], i) => beam([[x, y], [lerp(x, u, 0.45), lerp(y, w, 0.62)], [u, w]], 1.7, tone(b, i % 2 ? 0.8 : 1)));
  ground([8, 11, 7, 9][v]);
  if (v === 0) { trunk(14, 2.6, 1.7, 0.5, b); fork(0.5, -13, [[-11, -23], [11, -23], [-3, -25], [5, -25]]); flat(0, -27, 19); }
  else if (v === 1) { trunk(10, 3.4, 2.3, -1, b); fork(-1, -9, [[-16, -18], [15, -18], [-7, -20], [6, -20]]); flat(0, -22, 25); }
  else if (v === 2) { trunk(23, 2.4, 1.5, 4, b); fork(4, -22, [[-4, -33], [13, -33], [4, -35]]); flat(4.5, -37, 14); beam([[2, -15], [-4, -19], [-9, -20]], 1.4, b); flat(-10, -22, 8); }
  else { trunk(15, 2.8, 1.8, 0, b); fork(0, -14, [[8, -28], [15, -28], [2, -29]]); beam([[0, -11], [-6, -15], [-12, -18]], 1.8, b); flat(7, -32, 16); flat(-12, -20, 11); }
}

// ================================================================ PALMEIRA
function palmTrunk(h, bend, x = 0) {
  const X = t => x + bend * t * t, n = Math.round(h / 3.6), W = t => lerp(2.8, 1.6, t);
  const L = [], Q = []; for (let i = 0; i <= n; i++) { const t = i / n, w = W(t) + (i ? 0 : 1); L.push([X(t) - w, -h * t + (i ? 0 : 1)]); if (i) L.push([X(t) - w - 0.6, -h * t - 0.6]); Q.push([X(t) + w, -h * t + (i ? 0 : 1)]); if (i) Q.push([X(t) + w + 0.6, -h * t - 0.6]); }
  shape([...L, ...Q.reverse()], round(Math.min(x, X(1)) - 2.5, Math.max(x, X(1)) + 2.5, '#a37c4e'), () => {
    for (let i = 1; i < n; i++) { const t = i / n, w = W(t) + 0.6; pen([[X(t) - w, -h * t - 0.4], [X(t), -h * t + 1], [X(t) + w, -h * t - 0.4]], 'rgba(48,26,14,.55)', 0.8); pen([[X(t) - w, -h * t + 0.6], [X(t) - w * 0.1, -h * t + 1.9]], 'rgba(255,232,186,.35)', 0.7); }
  }, 1.8);
  return [X(1), -h];
}
// Folha arqueada: nervura no meio e folíolos em pente dos dois lados
function frond([cx, cy], a, l, k, c = '#4f9440') {
  const ex = cx + Math.cos(a) * l, ey = cy + Math.sin(a) * l * 0.5 + Math.abs(Math.cos(a)) * l * 0.5, qx = cx + Math.cos(a) * l * 0.55, qy = cy + Math.sin(a) * l * 0.75 - 5;
  const at = s => [(1 - s) * (1 - s) * cx + 2 * s * (1 - s) * qx + s * s * ex, (1 - s) * (1 - s) * cy + 2 * s * (1 - s) * qy + s * s * ey];
  const n = 9, A = [], B = [];
  for (let i = 0; i <= n * 2; i++) {
    const s = i / (n * 2), p = at(s), q = at(Math.min(1, s + 0.04)), z = at(Math.max(0, s - 0.04)), d = Math.hypot(q[0] - z[0], q[1] - z[1]) || 1, nx = -(q[1] - z[1]) / d, ny = (q[0] - z[0]) / d;
    const w = Math.sin(Math.PI * Math.min(1, 0.12 + s * 0.88)) * 3.5 * (i % 2 ? 0.5 : 1.12), b = i % 2 ? 0 : 1.2;   // os folíolos apontam para a ponta
    A.push([p[0] + nx * w + (q[0] - z[0]) / d * b, p[1] + ny * w + (q[1] - z[1]) / d * b]); B.push([p[0] - nx * w + (q[0] - z[0]) / d * b, p[1] - ny * w + (q[1] - z[1]) / d * b]);
  }
  const mid = Array.from({ length: 9 }, (_, i) => at(i / 8));
  leafy([...A, ...B.reverse()], green(c, k), null, 1.6);
  shape([...mid, ...(Math.cos(a) < 0 ? A : B).slice().reverse()], tone(c, k * 0.76), null, 0);   // metade de baixo na sombra
  pen(mid, green(c, Math.min(1.4, k * 1.3)), 0.8);
}
function palmHead(p, l) {
  for (const a of [-1.95, -1.2, -1.57]) frond(p, a + some(-0.08, 0.08), l * 0.78, 0.74);                    // as de trás
  for (const a of [-2.5, -0.62]) frond(p, a + some(-0.08, 0.08), l * 0.95, a < -1.6 ? 1.02 : 0.84);
  for (const a of [-3.02, -0.1]) frond(p, a + some(-0.06, 0.06), l, a < -1.6 ? 1.12 : 0.9);
  for (const [x, y] of [[-2, 2.2], [2.1, 2.4], [0, 3.4]]) { oval(p[0] + x, p[1] + y, 1.8, 1.9, '#7a4d2a', 1.3); oval(p[0] + x - 0.5, p[1] + y - 0.6, 0.5, 0.5, 'rgba(255,226,180,.6)'); }
  for (const a of [2.6, 0.5]) frond(p, a, l * 0.6, a > 1.6 ? 1.18 : 0.96);                                    // as da frente, curtas
}
function palm(v) {
  ground([6, 6, 6, 8][v]);
  if (v === 3) { const a = palmTrunk(29, -9, -2), b = palmTrunk(41, 7, 2); palmHead(a, 14); palmHead(b, 17); }   // duas da mesma raiz
  else palmHead(palmTrunk([40, 30, 49][v], [6, -6, 2.5][v]), [20, 18, 20][v]);
}

// ================================================================ ARBUSTO SECO
function scrub(v) {
  const c = ['#a99b4c', '#9c9a52', '#b09a50', '#a3944a'][v], b = '#77583a', o = { leaf: 1.2, dense: 1.8, thorny: true };
  const twig = (pts, w = 1.1) => beam(pts, w, b);
  const blades = (x, n, h) => { for (let i = 0; i < n; i++) { const t = i / (n - 1) * 2 - 1, k = h * (1 - t * t * 0.4) * some(0.85, 1.1); shape([[x + t * 2.6 - 0.9, 0.6], [x + t * 5 - 0.2, -k * 0.6], [x + t * 8.5, -k], [x + t * 5 + 0.9, -k * 0.5], [x + t * 2.6 + 0.9, 0.6]], tone('#c9b465', t < 0 ? 1.08 : 0.84), null, 1.3); } };
  ground([10, 13, 7, 10][v]);
  if (v === 0) {        // moita redonda, gravetos saindo pelo alto
    for (const x of [-9, -3, 4, 10]) twig([[x * 0.2, 0], [x * 0.7, -9], [x, -17 + Math.abs(x) * 0.35]]);
    crown([[-4, -12, 3.6], [2, -13.4, 3.8], [7, -10.5, 3.6], [-9, -8, 3.5], [11.5, -6.4, 3.3], [-1, -8.6, 3.9], [5, -6.4, 3.7], [-11.5, -4, 3], [-5.5, -4.6, 3.6], [0.5, -3.6, 3.2]], c, o);
  } else if (v === 1) { // rasteira e larga
    for (const x of [-15, -5, 6, 16]) twig([[x * 0.5, 0], [x * 0.85, -5], [x, -10]], 1);
    crown([[-9, -6.4, 3.2], [-3, -7.8, 3.4], [4, -7.4, 3.4], [10, -6, 3.2], [-15, -4, 3], [16, -3.8, 3], [-11, -3, 2.9], [-5.5, -3.6, 3.2], [1, -3.8, 3.3], [7, -3.2, 3.1], [12, -2.8, 2.7]], c, o);
  } else if (v === 2) { // galhos retorcidos quase sem folha
    trunk(8, 2, 1.3, 0.5, b);
    twig([[0.4, -7], [-4, -12], [-4.5, -17], [-8, -21]], 1.6); twig([[0.6, -7], [4, -11], [7, -17], [6.5, -22]], 1.6); twig([[-4, -12], [-9, -14]]); twig([[5, -13], [11, -15.5]]); twig([[-0.5, -8], [1, -15], [-0.5, -20]]);
    for (const q of [[-9, -21.5, 3], [6.5, -23, 3.2], [-10.5, -14, 2.3], [12, -16, 2.5], [-0.5, -20.5, 2.5]]) crown([[q[0] - q[2] * 0.7, q[1] + 0.6, q[2] * 0.72], [q[0] + q[2] * 0.7, q[1] + 0.4, q[2] * 0.72], [q[0], q[1] - 1, q[2] * 0.8]], c, o);
  } else {              // moita pequena com capim seco ao lado
    blades(7, 7, 14);
    for (const x of [-12, -6, 0]) twig([[-6 + x * 0.05, 0], [-6 + (x + 6) * 0.7, -8], [x, -14]], 1);
    crown([[-7, -10.5, 3.6], [-11.5, -7.5, 3.3], [-2.5, -8, 3.4], [-13, -3.8, 2.9], [-7.4, -5.6, 3.6], [-1, -4, 3], [-9, -3, 2.9], [-4.4, -3, 2.9]], c, o);
  }
}
const ART = { oak, pine, birch, acacia, palm, scrub };
