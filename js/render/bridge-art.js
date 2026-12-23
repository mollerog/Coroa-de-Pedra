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

const WOOD = '#a9794a', DARKWOOD = '#7b5232', RAIL = 9.5, DEEP = 11, BODY = 0.13, FOOT = 0.175;   // BODY e FOOT: meia largura do pilarete e do soco (casas)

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
// Onde o pé de cada pilarete toca o chão (DEEP px abaixo do tabuado)
export const feet = b => [-1, 1].flatMap(s => [-1, 1].map(c => [b.x + b.u[0] * (b.L - FOOT) * s + b.v[0] * b.B * c + DEEP / 32, b.y + b.u[1] * (b.L - FOOT) * s + b.v[1] * b.B * c + DEEP / 32]));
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
  // alicerce dos pilaretes: antes do tabuado, para o do fundo sumir atrás dele
  const E = L - FOOT;
  for (const c of [-B, B]) for (const s of [-1, 1]) footing(Q(s * E, c), u, v, R, far);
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

  // corrimão e pilaretes, do fundo para a frente. O pilarete segue a direção da ponte, fecha a ponta da viga e do
  // tabuado, e o corrimão termina na FACE dele (nunca no meio)
  const F = E - BODY, posts = Math.max(2, Math.round(F * 2 / 0.95)), items = [];
  for (const c of [-B, B]) {
    for (const s of [-1, 1]) { const q = Q(s * E, c); items.push([q[1], () => pillar(q, u, v, far, c > 0 ? -6 : 0)]); }
    for (let i = 0; i < posts; i++) {
      const a = lerp(-F, F, i / posts), a1 = lerp(-F, F, (i + 1) / posts), q = Q(a, c), bar = h => [0, 0.5, 1].map(t => Q(lerp(a, a1, t), c, h));
      if (i) items.push([q[1], () => beam([q, [q[0], q[1] - RAIL]], 2.6, DARKWOOD)]);
      items.push([(q[1] + Q(a1, c)[1]) / 2 + 0.01, () => {
        ctx.lineCap = 'butt';   // corta rente na pedra
        if (!far) beam(bar(RAIL * 0.5), 1.3, tone(DARKWOOD, 1.05));
        beam(bar(RAIL), 2.4, tone(WOOD, 1.02)); pen(bar(RAIL + 0.7), 'rgba(255,236,196,.55)', 0.8);
        ctx.lineCap = 'round';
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
// Bloco quadrado virado como a ponte, da altura h0 à h1
const up = (p, h) => [p[0], p[1] - h];
function block([x, y], u, v, far, r, h0, h1, k, joints) {
  // quatro quinas na tela, a partir da mais perto de quem olha: [frente, direita, fundo, esquerda]
  const p = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const X = (u[0] * a + v[0] * b) * r, Y = (u[1] * a + v[1] * b) * r; return [x + (X - Y) * 32, y + (X + Y) * 16]; });
  const m = p.reduce((q, w, i) => w[1] > p[q][1] ? i : q, 0), n = p[(m + 1) % 4], o = p[(m + 3) % 4], [f, d, b, e] = n[0] > o[0] ? [p[m], n, p[(m + 2) % 4], o] : [p[m], o, p[(m + 2) % 4], n];
  const top = [f, d, b, e].map(q => up(q, h1)), c = tone(GRAY, k);
  shape([up(e, h0), up(f, h0), up(d, h0), top[1], top[2], top[3]], c, () => {
    const face = (q, w, l) => { shape([up(q, h0), up(w, h0), up(w, h1), up(q, h1)], tone(c, l), null, 0); if (!far) for (const h of joints || []) pen([up(q, h), up(w, h)], 'rgba(52,44,46,.42)', 0.8); };
    face(e, f, 1.08); face(f, d, 0.74); shape(top, tone(c, 1.24), null, 0);
    pen([top[3], top[0], top[1]], 'rgba(255,250,232,.55)', 0.8);
  }, 2);
}
// Pilarete de pedra: soco, corpo e capitel. h0 = até onde o soco desce (o da frente fecha a ponta da viga)
function pillar(q, u, v, far, h0) {
  block(q, u, v, far, FOOT, h0, 2.5, 0.92); block(q, u, v, far, BODY, 2.5, 14.5, 1, [6.5, 10.5]); block(q, u, v, far, FOOT, 14.5, 17.5, 1.05);
}
// Alicerce: o pilarete não flutua. Sombra colada no pé e pedras soltas em volta; a margem avança até ali (`feet`)
function footing(q, u, v, R, far) {
  const x = q[0], y = q[1] + DEEP;
  oval(x + 3, y + 1.5, 15, 6.2, 'rgba(40,28,20,.4)');
  block(q, u, v, far, FOOT + 0.035, -DEEP, 0.5, 0.8, [-5.5]);
  for (const [a, b, r] of [[-10.5, 1.5, 3.6], [-4.5, 5.4, 3], [4.5, 5.6, 3.7], [11, 2, 3.2]]) {
    const X = x + a + R() - 0.5, Y = y + b, k = 0.86 + R() * 0.2, w = r * 1.15;
    shape([[X - w, Y + r * 0.3], [X - w * 0.7, Y - r * 0.6], [X + w * 0.1, Y - r * 0.95], [X + w * 0.85, Y - r * 0.45], [X + w, Y + r * 0.35], [X, Y + r * 0.7]], tone(GRAY, k * 0.84), () => shape([[X - w, Y + r * 0.2], [X - w * 0.7, Y - r * 0.7], [X + w * 0.1, Y - r], [X + w * 0.2, Y - r * 0.1], [X - w * 0.2, Y + r * 0.5]], tone(GRAY, k * 1.12), null, 0), 1.6);
  }
}
