// =====================================================================
// PONTES (padrão das construções: contorno fino, luz da esquerda)
// O mapa guarda a ponte em casas soltas (tile 4), que em rio torto formam uma escadinha.
// `findBridges` junta as casas vizinhas e acha a direção de travessia; o desenho é uma ponte só,
// reta, que cobre todas elas: pilares na água, tabuado, corrimão e um pilarete de pedra em cada ponta.
// Só desenho: por onde se anda continua sendo o tile. Fica nos blocos do chão (ground.js).
// Medidas em px do zoom 1; Q(u, v, h): u ao longo da travessia e v de lado (casas), h altura (px).
// O desenho antigo segue em drawBridgeTiles (Debug vitrine).
// =====================================================================
import { ctx, setContext } from './draw.js';
import { rng, seedOf } from './materials.js';
import { OUT, GRAY, lerp, shape, pen, beam, oval, tone, trace, round } from './build-kit.js';

const WOOD = '#a9794a', DARKWOOD = '#7b5232', RAIL = 9.5;

// Devolve uma ponte por grupo de casas: centro, direção, comprimento e largura
export function findBridges(tile, N, skip) {
  const seen = new Set(), out = [];
  const at = (x, y) => x < 0 || y < 0 || x >= N || y >= N ? -1 : tile[y * N + x];
  for (let i = 0; i < tile.length; i++) {
    if (tile[i] !== 4 || seen.has(i) || skip?.has(i)) continue;
    const cells = [], todo = [i], side = []; seen.add(i);
    while (todo.length) {
      const c = todo.pop(), x = c % N, y = (c / N) | 0; cells.push([x + 0.5, y + 0.5]);
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
        const t = at(x + a, y + b), k = (y + b) * N + x + a;
        if (t === 4) { if (!seen.has(k)) { seen.add(k); todo.push(k); } } else if (t >= 0) side.push([x + a + 0.5, y + b + 0.5, t === 1 ? 1 : -1]);   // água dos lados, terra nas pontas
      }
    }
    const cx = cells.reduce((s, p) => s + p[0], 0) / cells.length, cy = cells.reduce((s, p) => s + p[1], 0) / cells.length;
    // de lado = a direção em que a água se espalha mais que a terra
    let xx = 0, xy = 0, yy = 0; const nW = side.filter(p => p[2] > 0).length || 1, nT = side.length - nW || 1;
    for (const [x, y, s] of side) { const w = s > 0 ? 1 / nW : -1 / nT, a = x - cx, b = y - cy; xx += w * a * a; xy += w * a * b; yy += w * b * b; }
    const span = d => { const q = cells.map(p => (p[0] - cx) * d[0] + (p[1] - cy) * d[1]); return [Math.min(...q), Math.max(...q)]; };
    // e, perto dela, a que deixa a ponte mais estreita (menos tábua por cima da água que não se anda)
    const guess = 0.5 * Math.atan2(2 * xy, xx - yy); let v, best = Infinity;
    for (let k = -8; k <= 8; k++) { const th = guess + k * 0.055, d = [Math.cos(th), Math.sin(th)], [p, q] = span(d), w = q - p + Math.abs(k) * 0.012; if (w < best) { best = w; v = d; } }
    if (v[0] + v[1] < -1e-6) v = [-v[0], -v[1]];   // +v = lado de quem olha
    let u = [-v[1], v[0]]; if (u[0] - u[1] < 0) u = [-u[0], -u[1]];                       // +u = para a direita da tela
    const U = span(u), V = span(v), m = [(U[0] + U[1]) / 2, (V[0] + V[1]) / 2];
    out.push({ x: cx + u[0] * m[0] + v[0] * m[1], y: cy + u[1] * m[0] + v[1] * m[1], u, v, L: (U[1] - U[0]) / 2 + 0.85, B: (V[1] - V[0]) / 2 + 0.46, cells: cells.length });
  }
  return out;
}

export function drawBridge(g, toG, b, far) {
  const saved = ctx; setContext(g); g.save(); g.lineJoin = g.lineCap = 'round';
  try { paint(b, toG, far); } finally { g.restore(); setContext(saved); }
}
// Casas das cabeceiras: o chão mostra areia ali, para nenhum pilarete ficar dentro d'água
export const banks = b => [-1, 1].flatMap(s => [[-0.1, 1], [-0.1, 0.5], [-0.1, 0], [0.4, 0.55], [0.4, 0]].flatMap(([e, t]) => [t, -t].map(c =>
  [b.x + b.u[0] * (b.L + e) * s + b.v[0] * b.B * c, b.y + b.u[1] * (b.L + e) * s + b.v[1] * b.B * c])));
// O ponto (x, y) do mundo está debaixo do tabuado?
export const underBridge = (b, x, y) => Math.abs((x - b.x) * b.u[0] + (y - b.y) * b.u[1]) < b.L && Math.abs((x - b.x) * b.v[0] + (y - b.y) * b.v[1]) < b.B + 0.1;
// Retângulo que a ponte ocupa na imagem do chão
export function bridgeRect(toG, b) {
  const p = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => toG(b.x + b.u[0] * b.L * s + b.v[0] * b.B * t, b.y + b.u[1] * b.L * s + b.v[1] * b.B * t));
  const X = p.map(q => q[0]), Y = p.map(q => q[1]);
  return [Math.min(...X) - 24, Math.min(...Y) - 28, Math.max(...X) + 24, Math.max(...Y) + 28];
}

function paint(b, toG, far) {
  const { L, B, u, v } = b, R = rng(seedOf(b.x, b.y, 9));
  const arch = q => 4 * (1 - (q / L) ** 2);                    // lombada leve
  const Q = (a, c, h = 0) => { const p = toG(b.x + u[0] * a + v[0] * c, b.y + u[1] * a + v[1] * c); return [p[0], p[1] - h - arch(a)]; };
  const n = Math.max(6, Math.round(L * 2 / 0.19)), at = i => lerp(-L, L, i / n), edge = (c, h) => Array.from({ length: 17 }, (_, i) => Q(lerp(-L, L, i / 16), c, h));
  const wet = Math.max(0.5, L - 1.15);                          // até onde há água embaixo

  // terra pisada nas duas entradas, sem borda dura
  for (const s of [-1, 1]) { const [x, y] = Q(s * (L + 0.1), 0), r = B * 38; entrance(x, y, r); }
  // sombra na água e pilares de pedra
  const drop = c => edge(c, 0).map(([x, y], i) => { const k = 1 - Math.abs(i / 8 - 1) ** 5; return [x + 5 * k, y + 10 * k]; });
  trace([...drop(-B), ...drop(B).reverse()]); ctx.fillStyle = 'rgba(14,30,46,.34)'; ctx.fill();
  const piers = Math.max(1, Math.round(wet * 2 / 2.3));
  for (let i = 0; i < piers; i++) {
    const a = lerp(-wet, wet, (i + 0.5) / piers);
    for (const c of [-B + 0.12, B - 0.08]) {
      const [x, y] = Q(a, c, -3), w = 6.5, h = 15;
      oval(x + 1, y + h + 0.5, w + 5, 4.2, 'rgba(226,242,244,.5)');
      shape([[x - w, y], [x + w, y], [x + w + 1.2, y + h - 1], [x + w * 0.5, y + h + 2.4], [x - w * 0.5, y + h + 2.4], [x - w - 1.2, y + h - 1]], round(x - w, x + w, '#a39d94'), () => {
        if (far) return;
        for (const k of [0.36, 0.7]) pen([[x - w - 1, y + h * k], [x, y + h * k + 1.8], [x + w + 1, y + h * k]], 'rgba(52,44,46,.5)', 0.9);
        pen([[x - 1.5, y], [x - 1.5, y + h * 0.4]], 'rgba(52,44,46,.4)', 0.8); pen([[x + 2.5, y + h * 0.42], [x + 2.5, y + h * 0.74]], 'rgba(52,44,46,.4)', 0.8);
        oval(x - 1, y + h + 1, w + 2, 2.6, 'rgba(58,92,60,.55)');   // limo na linha d'água
      }, 2);
    }
  }
  // viga da frente e tabuado
  const near = edge(B, 0), low = edge(B, -5.5).reverse();
  shape([...near, ...low], tone(DARKWOOD, 0.82), () => { if (!far) pen(edge(B, -1.8), 'rgba(255,226,176,.22)', 0.9); }, 2);
  shape([...edge(-B, 0), ...near.slice().reverse()], WOOD, () => {
    for (let i = 0; i < n; i++) {
      const a0 = at(i), a1 = at(i + 1), p = [Q(a0, -B), Q(a1, -B), Q(a1, B), Q(a0, B)], k = 0.9 + R() * 0.24;
      shape(p, tone(WOOD, k), null, 0);
      if (far) continue;
      pen([p[0], p[3]], 'rgba(58,34,18,.62)', 1); pen([Q(a0 + 0.035, -B), Q(a0 + 0.035, B)], 'rgba(255,232,186,.26)', 0.8);
      if (R() < 0.45) { const c = lerp(-B, B * 0.5, R()), m = lerp(a0, a1, 0.6); pen([Q(m, c), Q(m, c + 0.3 + R() * 0.3)], 'rgba(70,42,22,.35)', 0.7); }   // veio
      for (const c of [-B + 0.16, B - 0.16]) { const q = Q((a0 + a1) / 2, c); oval(q[0], q[1], 0.75, 0.6, 'rgba(46,28,18,.75)'); }                      // prego
    }
    pen(edge(-B + 0.05, 0), 'rgba(30,18,12,.3)', 4);
  }, 2);

  // corrimão e pilaretes, do fundo para a frente; o corrimão nasce na face do pilarete
  const posts = Math.max(2, Math.round(L * 2 / 0.95)), items = [];
  for (const c of [-B, B]) {
    for (let i = 0; i <= posts; i++) {
      const a = lerp(-L, L, i / posts), end = i === 0 || i === posts, q = Q(a, c);
      items.push([q[1], end ? () => pillar(q, far) : () => beam([q, [q[0], q[1] - RAIL]], 2.6, DARKWOOD)]);
      if (i === posts) continue;
      const a1 = lerp(-L, L, (i + 1) / posts), mid = (Q(a, c)[1] + Q(a1, c)[1]) / 2, bar = h => [0, 0.5, 1].map(t => Q(lerp(a, a1, t), c, h));
      items.push([mid + 0.01, () => {
        if (!far) beam(bar(RAIL * 0.5), 1.3, tone(DARKWOOD, 1.05));
        beam(bar(RAIL), 2.4, tone(WOOD, 1.02)); pen(bar(RAIL + 0.7), 'rgba(255,236,196,.55)', 0.8);
      }]);
    }
  }
  items.sort((p, q) => p[0] - q[0]).forEach(p => p[1]());
}

function entrance(x, y, r) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.55);
  const g = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, r); g.addColorStop(0, 'rgba(142,118,80,.75)'); g.addColorStop(1, 'rgba(142,118,80,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
// Pilarete de pedra: base, corpo e capitel
function pillar([x, y], far) {
  const w = 4.6, h = 15;
  oval(x + 3, y + 2, 8, 3.4, 'rgba(20,16,24,.28)');
  const block = (r, y0, y1, k) => shape([[x - r, y0], [x - r, y1], [x, y1 - r * 0.42], [x + r, y1], [x + r, y0], [x, y0 + r * 0.42]], round(x - r, x + r, tone(GRAY, k)), null, 1.9);
  block(w + 1.4, y + 1.5, y - 2.5, 0.92); block(w, y - 2, y - h, 1);
  if (!far) for (const q of [0.35, 0.68]) pen([[x - w, y - h * q], [x, y - h * q + 1.9], [x + w, y - h * q]], 'rgba(52,44,46,.42)', 0.8);
  block(w + 1.2, y - h + 0.5, y - h - 3, 1.06);
  shape([[x - w - 1.2, y - h - 3], [x, y - h - 5.4], [x + w + 1.2, y - h - 3], [x, y - h - 0.6]], tone(GRAY, 1.24), null, 1.2);
}
