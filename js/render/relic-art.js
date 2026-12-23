// =====================================================================
// ARTE DAS RELÍQUIAS: as dez relíquias, o baú, a toca dos animais, o acampamento dos bandidos e o pedestal da Capela
//   Relíquia: figura de ~16 px de altura com a origem no pé; serve no chão, no pedestal, na mão do Monge e no ícone.
//   Comum = prata, bronze e madeira, brilho claro. Rara = ouro e pedra preciosa, brilho dourado.
//   Baú, acampamento e pedestal usam as peças de build-kit.js (dentro de `scene`).
// =====================================================================
import { ctx, ellipse } from './draw.js';
import { dot, fill, line, at } from './fauna-art.js';
import { STEEL, STEEL_DK, EDGE, WOOD, WOOD_LT, LEATHER, part, stick, tint } from './units-art.js';
import { OUT, GOLD, GRAY, HONEY, P, R, barrel, beam, campfire, flat, lit, near, oval, pen, rock, sack, scene, shape, soil, stake, tone, log } from './build-kit.js';
import { block } from './trade-art.js';
import { crate } from './homes-art.js';

const GOLD_LT = '#ffe08a', GOLD_DK = '#a8741c', SILVER = '#cfd6dc', BRONZE = '#b77a3e', BRONZE_LT = '#e0a865';
const gem = (x, y, r, c) => { dot(x, y, r + 0.5, OUT); dot(x, y, r, c); dot(x - r * 0.3, y - r * 0.35, r * 0.38, '#fff'); };

const ART = {
  wheat() {   // feixe de espigas: grãos em pares e barbas finas
    for (const [a, k] of [[-0.62, 0.86], [0.62, 0.86], [-0.3, 0.98], [0.3, 0.98], [0, 1.08]]) at(0, -3.4, a, () => {
      ctx.scale(k, k); line('M0 3.4L0-6', OUT, 1.8); line('M0 3.4L0-6', '#c79a34', 1);
      line('M-.8-12L-1.8-15.6M.8-12L1.8-15.6M0-13L0-16.4', GOLD_DK, 0.55);
      const grains = c => { for (let i = 0; i < 4; i++) for (const d of [-1, 1]) at(d * 1.05, -6.2 - i * 1.75, d * 0.5, () => ellipse(0, 0, 1.05 + c, 1.6 + c, c ? OUT : i % 2 ? GOLD : '#f2c94c')); at(0, -13, 0, () => ellipse(0, 0, 0.95 + c, 1.6 + c, c ? OUT : GOLD_LT)); };
      grains(0.5); grains(0); if (near) for (let i = 0; i < 4; i++) dot(-1.3, -6.7 - i * 1.75, 0.35, '#fff0b8');
    });
    part('M-2.6-4.6C-1-3.8 1-3.8 2.6-4.6L2.4-2C.8-1.2-.8-1.2-2.4-2Z', '#8c5bb0', () => ellipse(-1, -3.6, 1, 0.6, '#b98ad8')); line('M1.6-2C2.8-1.4 3.4-.4 3.4.8', OUT, 1.9); line('M1.6-2C2.8-1.4 3.4-.4 3.4.8', '#8c5bb0', 1.1);
  },
  axe() {   // machado antigo de bronze, cravado num cepo
    part('M-5.4-3.4C-3-4.6 3-4.6 5.4-3.4L5 0C2.4 1-2.4 1-5 0Z', WOOD, () => { ellipse(0, -3.6, 5, 1, '#d9b27c'); line('M-3-2.4L-2.8 .6M1.4-2.4L1.4 .8', '#4d331f', 0.5); });
    at(-0.8, -3.6, 0.42, () => {
      stick(0, 1, 0, -12.6, 1.5, WOOD_LT); line('M-.9-3.4L.9-2.8M-.9-4.8L.9-4.2', '#e6d8b0', 0.8);
      part('M-1-12.6L1.4-12.8C3.4-13.4 4.8-14.4 5.8-15.8C7.2-12.8 7.2-8.4 5.8-5.4C4.6-7 3.2-7.8 1.4-8.2L-1-8.2C-2.2-8.6-3.4-9.4-4.2-10.4C-3.4-11.4-2.2-12.2-1-12.6Z', BRONZE, () => { ellipse(1, -11.6, 3.4, 1, BRONZE_LT); line('M5.8-15.8C7.2-12.8 7.2-8.4 5.8-5.4', BRONZE_LT, 1.3); line('M2.4-11.6C3.6-10.8 3.6-9.8 2.4-9.2C1.6-10 1.6-10.8 2.4-11.6', '#6d4520', 0.6); });
    });
  },
  chalice() {   // cálice de prata
    part('M-3.8-.6C-2.4-1.8-1.2-2.4-.9-3.8L-.8-6.8L.8-6.8L.9-3.8C1.2-2.4 2.4-1.8 3.8-.6C2.4.6-2.4.6-3.8-.6Z', SILVER, () => { ellipse(-1.8, -1.2, 1.2, 0.5, '#fff'); ellipse(3, -0.6, 1.4, 1.4, STEEL_DK); });
    dot(0, -5.2, 1.7, OUT); dot(0, -5.2, 1.25, SILVER);
    part('M-4.6-14.2C-4.6-10-3-6.8 0-6.6C3-6.8 4.6-10 4.6-14.2Z', SILVER, () => { ellipse(-2.8, -11.4, 0.9, 3, '#fff'); ellipse(4.2, -10, 1.6, 4, STEEL_DK); });
    ellipse(0, -14.2, 5.1, 1.7, OUT); ellipse(0, -14.2, 4.6, 1.3, SILVER); ellipse(0, -14, 3.7, 0.9, '#4fae74'); ellipse(-1, -14.2, 1.2, 0.3, '#b8f0cb');
    for (const x of [-2.6, 0, 2.6]) gem(x, -10.4 + Math.abs(x) * 0.1, 0.7, '#4fae74');
  },
  map() {   // pergaminho aberto entre dois rolos
    part('M-5.6-13C-2.4-12 2.4-14 5.6-13L5.4-2.4C2.4-3.2-2.4-1.4-5.4-2.2Z', '#ecd9a8', () => {
      ellipse(5, -8, 1.6, 6, '#cdb279'); fill('M-5-9C-3-10-1.6-9.4-1-7.6C-1.4-5.8-3.6-5.6-5.4-6Z', '#8fae62'); fill('M1.4-12C3-12 4.4-11 4.6-9.4C3-8.8 1.6-9.6 1.4-12Z', '#8fae62');
      ctx.setLineDash([1.1, 1]); line('M-3.4-4C-1-3.4 .4-5.4 .6-7.2', '#7a4a24', 0.8); ctx.setLineDash([]); line('M1.6-8L3.8-5.6M3.8-8L1.6-5.6', '#b04a2c', 1.1);
    });
    for (const [y, r] of [[-13.2, 0], [-2, 0]]) at(0, y, r, () => { part('M-6.4-1.3L6.4-1.3L6.4 1.3L-6.4 1.3Z', '#d8bf85', () => line('M-6-.7L6-.7', '#f7ebca', 0.7)); for (const x of [-7, 7]) { dot(x, 0, 1.5, OUT); dot(x, 0, 1.1, BRONZE); } });
  },
  hammer() {   // martelo do mestre, de pé, com cabeça gravada
    stick(0, -0.6, 0, -9.6, 1.9, WOOD_LT); line('M-1.1-2.4L1.1-1.8M-1.1-4L1.1-3.4M-1.1-5.6L1.1-5', LEATHER, 0.9); dot(0, -0.2, 1.6, OUT); dot(0, -0.2, 1.2, BRONZE);
    part('M-6-15.2C-4-15.8 4-15.8 6-15.2L6.4-9.6C4-9-4-9-6.4-9.6Z', SILVER, () => { ellipse(-1, -15, 5.4, 1, '#fff'); ellipse(6, -12, 1.4, 4, STEEL_DK); ellipse(0, -9.2, 6, 0.9, STEEL_DK); line('M-3.6-15.6L-3.8-9M3.6-15.6L3.8-9', BRONZE, 1.3); line('M0-14.2L1.6-12.4L0-10.6L-1.6-12.4Z', '#5f6870', 0.7); });
  },
  sword() {   // espada dourada fincada na pedra
    at(0, 0, 0, () => {
      line('M0-2.6L0-12', OUT, 3.6); line('M0-2.6L0-12', EDGE, 2.5); line('M.6-2.6L.6-12', STEEL_DK, 1); line('M-.1-4L-.1-11.6', GOLD, 0.6);
      line('M-4.6-12C-2.6-13-.8-12.6 0-12.6C.8-12.6 2.6-13 4.6-12', OUT, 3); line('M-4.6-12C-2.6-13-.8-12.6 0-12.6C.8-12.6 2.6-13 4.6-12', GOLD, 1.9); dot(-4.8, -11.8, 1.1, GOLD); dot(4.8, -11.8, 1.1, GOLD);
      line('M0-13.6L0-16.6', OUT, 2.8); line('M0-13.6L0-16.6', '#7b3fa0', 1.7); gem(0, -18, 1.5, '#e24a86'); 
    });
    part('M-5.8 .2C-5.6-2-3.8-3.8-1.6-3.6C.6-4.4 3.4-3.6 4.4-2.2C5.6-1.6 5.9-.4 5.6.4C2.4 1.4-3 1.4-5.8.2Z', '#9a958c', () => { ellipse(-2, -3, 2.6, 1, '#c6c1b6'); ellipse(4, 0, 2.4, 1.8, '#6b675f'); line('M0-3.4L.8-1.6L-.2 0', '#55524b', 0.6); });
  },
  shield() {   // escudo dourado com estrela
    const d = 'M-6-14.6C-3.6-14-1.4-14.6 0-16C1.4-14.6 3.6-14 6-14.6C6.6-8.6 4.6-3.2 0 0C-4.6-3.2-6.6-8.6-6-14.6Z', i = 'M-4.4-12.8C-2.6-12.6-1-13 0-13.8C1-13 2.6-12.6 4.4-12.8C4.7-8.2 3.2-4.4 0-2C-3.2-4.4-4.7-8.2-4.4-12.8Z';
    part(d, GOLD, () => { ellipse(-3.6, -13, 2.6, 2, GOLD_LT); ellipse(5.4, -7, 2, 7, GOLD_DK); }); part(i, '#2f8a83', () => { ellipse(-2.4, -11, 2, 3.4, '#58b9ae'); ellipse(3.6, -6, 1.6, 5, '#1f625d'); }, 0.7);
    part('M0-12L1.1-9.6L3.7-9.3L1.8-7.5L2.3-4.9L0-6.2L-2.3-4.9L-1.8-7.5L-3.7-9.3L-1.1-9.6Z', GOLD_LT, null, 0.7);
  },
  crown() {   // coroa sobre almofada
    part('M-6.6-1C-7.2-3.4-6.6-4.6-5.4-4.8C-2-5.6 2-5.6 5.4-4.8C6.6-4.6 7.2-3.4 6.6-1C4 .6-4 .6-6.6-1Z', '#7b3fa0', () => { ellipse(-2, -4.4, 3.4, 1, '#a86ccc'); ellipse(4, -0.8, 3, 1.4, '#55276f'); }); for (const x of [-6.9, 6.9]) { dot(x, -1, 1.1, OUT); dot(x, -1, 0.75, GOLD); }
    part('M-5.4-5.6L-6.4-13L-3.2-9.8L0-15L3.2-9.8L6.4-13L5.4-5.6C2.6-4.6-2.6-4.6-5.4-5.6Z', GOLD, () => { ellipse(-3.6, -8, 1, 3, GOLD_LT); ellipse(5, -8, 1.5, 4, GOLD_DK); line('M-5.6-7.2C-2.6-6.2 2.6-6.2 5.6-7.2', GOLD_DK, 0.7); });
    for (const [x, y] of [[-6.4, -13.4], [0, -15.6], [6.4, -13.4]]) { dot(x, y, 1.3, OUT); dot(x, y, 0.95, GOLD_LT); } gem(0, -8.8, 1.2, '#38a86a'); gem(-3.4, -8, 0.75, '#e24a86'); gem(3.4, -8, 0.75, '#e24a86');
  },
  banner() {   // estandarte de mão, roxo e ouro
    part('M-3-.4C-1.4-1.4 1.4-1.4 3-.4C1.6.7-1.6.7-3-.4Z', GOLD);
    stick(0, -1, 0, -17, 1.3, GOLD); part('M0-21.4L1.6-18.8L0-16.8L-1.6-18.8Z', GOLD_LT); stick(-5.4, -15.8, 5.4, -15.8, 1.2, GOLD); for (const x of [-5.8, 5.8]) { dot(x, -15.8, 1.2, OUT); dot(x, -15.8, 0.85, GOLD_LT); }
    part('M-4.6-15.2L4.6-15.2L4.4-4.4L2.2-6.2L0-3.6L-2.2-6.2L-4.4-4.4Z', '#7b3fa0', () => { ellipse(-3, -11, 1.3, 5, '#a86ccc'); ellipse(4.2, -10, 1.3, 6, '#55276f'); line('M-4.4-5L-2.2-6.9L0-4.4L2.2-6.9L4.4-5', GOLD, 0.9); });
    dot(0, -10.6, 2.3, GOLD); for (let i = 0; i < 8; i++) at(0, -10.6, i * Math.PI / 4, () => line('M0-2.8L0-4', GOLD, 0.8)); dot(-0.5, -11.1, 0.8, '#fff3c4');
  },
  scales() {   // balança
    part('M-4-.4C-2-1.8-1-2-.8-3.4L.8-3.4C1-2 2-1.8 4-.4C2 .8-2 .8-4-.4Z', GOLD, () => ellipse(-1.4, -1, 1.4, 0.5, GOLD_LT)); stick(0, -3, 0, -15.4, 1.4, GOLD); gem(0, -16.8, 1.3, '#38a86a');
    line('M-6.4-13C-4-14.8-1.8-14.4 0-14.4C1.8-14.4 4-14.8 6.4-13', OUT, 2.4); line('M-6.4-13C-4-14.8-1.8-14.4 0-14.4C1.8-14.4 4-14.8 6.4-13', GOLD, 1.4);
    for (const [x, y] of [[-6.4, 0], [6.4, 0]]) at(x, y, 0, () => { line('M0-13L-2.6-6.4M0-13L2.6-6.4', OUT, 0.8); part('M-3.4-6.6L3.4-6.6C3-4.4 1.6-3.6 0-3.6C-1.6-3.6-3-4.4-3.4-6.6Z', GOLD, () => ellipse(-1.4, -5.6, 1, 0.8, GOLD_LT)); if (x < 0) { dot(-0.9, -7.2, 1, OUT); dot(-0.9, -7.2, 0.7, GOLD_LT); dot(0.9, -7.3, 1, OUT); dot(0.9, -7.3, 0.7, GOLD_LT); } else part('M-1.8-6.8L-1.2-8.6L1-8.8L1.9-6.8Z', '#c4bcab', null, 0.7); });
  },
};
export const RELIC_ART = Object.keys(ART);
export const RARE = new Set(['sword', 'shield', 'crown', 'banner', 'scales']);
// Origem no pé, em px do zoom 1 (quem chama já pôs a escala)
export function drawRelic(id, glow = true) {
  if (glow) { const rare = RARE.has(id), c = rare ? '255,214,90' : '240,246,255'; for (const [r, a] of [[12, 0.1], [9, 0.14], [6, 0.18]]) ellipse(0, -8, r, r, `rgba(${c},${a})`); }
  ART[id]();
}

// Baú sem relíquia: um monte de ouro ou de comida (some quando é recolhido). Origem no meio da boca do baú
const TREASURE = {
  gold() {
    part('M-15-1.6C-11-6.4-5-9.4 0-9.6C6-9.4 11-5 15 .6C9 6.4 4 8 0 7.6C-6 6-11 2.6-15-1.6Z', GOLD_DK);
    for (const [x, y] of [[-11, -2], [-6.6, -4.6], [-1.6, -6.8], [3.6, -6], [8, -3], [11.4, 0.4], [-8, 0.4], [-3.4, -2.4], [1.6, -3], [6, -0.4], [-4.4, 3], [0.6, 1], [4.4, 3.4], [0.4, 5], [8.2, 2.4]]) { ellipse(x, y, 2.7, 1.9, OUT); ellipse(x, y, 2.25, 1.5, GOLD); ellipse(x - 0.3, y - 0.3, 1.3, 0.75, GOLD_LT); }
    at(-3.6, -7.4, -0.3, () => { ellipse(0, 0, 1.9, 2.6, OUT); ellipse(0, 0, 1.45, 2.1, GOLD_LT); }); gem(5.4, -7, 1.5, '#38a86a'); gem(-8.4, -3.8, 1.2, '#e24a86');
  },
  food() {
    part('M-14-.6C-11-4.6-5-7 0-7.2C6-7 11-4 14 .6C9 5.8 4 7.4 0 7C-6 5.6-11 2.6-14-.6Z', '#8a6535');
    part('M-12.4-3.4C-12.6-7.4-9-10.6-5.2-10.4C-1.6-10-.4-6.6-1.4-3.4C-4 .2-10 .4-12.4-3.4Z', '#c98a45', () => { ellipse(-8, -8, 3, 1.4, '#e8b46e'); line('M-9.6-9L-7.8-5.4M-6.2-10L-4.6-6', '#8a5426', 0.9); });   // pão
    part('M2.4-9.4L12.4-4.4L11.6 .8L2-3.6Z', '#f0cf62', () => { fill('M2.4-9.4L12.4-4.4L12.2-2.6L2.2-7.4Z', '#f9e59a'); dot(5, -4.4, 0.8, '#c9a03a'); dot(9, -2.4, 0.7, '#c9a03a'); });   // queijo
    for (const [x, y, c] of [[-6.4, 0.6, '#b9343f'], [-1.4, 3.6, '#7fae4a'], [3.8, 1.2, '#b9343f'], [-0.6, -2.6, '#7fae4a'], [6.8, 3, '#d9842f']]) { dot(x, y, 2.7, OUT); dot(x, y, 2.2, c); dot(x - 0.7, y - 0.8, 0.7, 'rgba(255,255,255,.6)'); line(`M${x} ${y - 2}L${x + 0.6} ${y - 3.4}`, '#4d331f', 0.7); }
  },
};
// ---------------------------------------------------------------- baú
// Arca de 0,62 x 0,4 casa com tampa redonda; `open` gira a tampa na dobradiça de trás. (wx, wy) = centro
const H1 = 39;   // px de altura de uma casa em pé
function chest(wx, wy, { open = false, rare = false, relic = null } = {}) {
  const w = 0.33, d = 0.2, h = 9, C = rare ? '#5b3222' : '#8a5c34', M = rare ? GOLD : '#83888d', back = wy - d;
  const lidPts = []; for (let i = 0; i <= 10; i++) { const t = Math.PI * i / 10; lidPts.push([d - d * Math.cos(t), 7.4 * Math.sin(t)]); }   // [distância da dobradiça, altura]
  const turn = open ? 1.95 : 0, spin = ([a, b]) => { const A = a * H1, c = Math.cos(turn), s = Math.sin(turn); return [back + (A * c - b * s) / H1, h + A * s + b * c]; };
  const L = lidPts.map(spin), at3 = (x, [y, q]) => P(wx + x, y, q);
  const lid = () => {
    if (!open) {
      const n = 10;   // tampa fechada: gomos da frente até o alto, e a ponta
      for (let i = n; i > 0; i--) { const a = L[i], b = L[i - 1]; const k = 0.78 + 0.4 * Math.sin(Math.PI * (i - 0.5) / n) ** 0.8; const q = [at3(-w, a), at3(w, a), at3(w, b), at3(-w, b)]; ctx.fillStyle = tone(C, k * lit('L')); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.7; ctx.beginPath(); q.forEach((p, j) => j ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      pen([at3(-w, L[3]), at3(w, L[3])], OUT, 1.3); ctx.lineCap = 'butt';
      for (const x of [-w + 0.045, 0, w - 0.045]) { pen(L.slice(3).map(p => at3(x, p)), OUT, 3.6); pen(L.slice(3).map(p => at3(x, p)), M, 2.3); }
      ctx.lineCap = 'round';
      shape(L.map(p => at3(w, p)), tone(C, 0.86 * lit('R')), () => pen(L.map(p => at3(w, p)), M, 2.6), 1.6);
      pen([at3(-w, L[10]), ...L.slice(4, 10).reverse().map(p => at3(-w, p)), at3(-w, L[3])], OUT, 1.5);
      pen([at3(-w, L[10]), at3(w, L[10])], OUT, 1.4);
      return;
    }
    shape([at3(-w, L[0]), at3(w, L[0]), at3(w, L[10]), at3(-w, L[10])], tone(C, 0.42), () => { pen([at3(-w, L[0]), at3(w, L[0])], 'rgba(0,0,0,.35)', 6); }, 3.2);   // por dentro
    pen([at3(-w, L[0]), at3(-w, L[10]), at3(w, L[10]), at3(w, L[0])], tone(C, 1.06), 2.2); for (const x of [-w, w]) for (const p of [L[10]]) { const q = at3(x, p); oval(q[0], q[1], 1.6, 1.6, M, 1); }
    shape(L.map(p => at3(w, p)), tone(C, 0.86 * lit('R')), () => pen(L.map(p => at3(w, p)), M, 2.4), 1.5);
  };
  { const p = P(wx, wy); oval(p[0] + 5, p[1] + 2, 20, 9, 'rgba(12,16,8,.28)'); }
  if (open) lid();
  if (open) {   // por dentro: forro e luz
    shape([P(wx - w, wy - d, h), P(wx + w, wy - d, h), P(wx + w, wy + d, h), P(wx - w, wy + d, h)], '#2a1712', () => { const p = P(wx, wy, h - 1); for (const [r, a] of [[16, 0.3], [11, 0.4], [6, 0.6]]) oval(p[0], p[1], r, r / 2, rare ? `rgba(255,206,80,${a})` : `rgba(255,240,190,${a})`); }, 1.6);
    if (relic) { const p = P(wx, wy, h); ctx.save(); ctx.translate(p[0], p[1] + 1); if (TREASURE[relic]) TREASURE[relic](); else drawRelic(relic); ctx.restore(); }
  }
  // corpo: frente (L) e lado (R), com cintas e cantoneiras
  for (const side of ['R', 'L']) {
    const F = side === 'L' ? (s, q) => P(wx - w + s * 2 * w, wy + d, q) : (s, q) => P(wx + w, wy + d - s * 2 * d, q), pts = [F(0, 0), F(1, 0), F(1, h), F(0, h)], ys = pts.map(p => p[1]);
    shape(pts, flat(C, lit(side), Math.min(...ys), Math.max(...ys)), () => {
      if (near) pen([F(0, h * 0.5), F(1, h * 0.5)], 'rgba(30,16,10,.5)', 0.8);
      for (const s of side === 'L' ? [0.06, 0.5, 0.94] : [0.08, 0.92]) { pen([F(s, 0), F(s, h)], OUT, 3.4); pen([F(s, 0), F(s, h)], tone(M, lit(side) < 1 ? 0.8 : 1), 2.1); }
      pen([F(0, h - 0.8), F(1, h - 0.8)], tone(M, lit(side) < 1 ? 0.8 : 1.1), 1.4); pen([F(0, 0.8), F(1, 0.8)], tone(M, lit(side) < 1 ? 0.7 : 0.9), 1.3);
    }, 1.8);
  }
  if (!open) { lid(); const p = P(wx, wy + d, h - 1); shape([[p[0] - 2.6, p[1] - 2], [p[0] + 2.6, p[1] - 2], [p[0] + 2.2, p[1] + 3], [p[0], p[1] + 4.2], [p[0] - 2.2, p[1] + 3]], rare ? GOLD_LT : SILVER, null, 1.4); oval(p[0], p[1] + 0.4, 0.8, 0.8, OUT); pen([[p[0], p[1] + 0.4], [p[0], p[1] + 2]], OUT, 0.8); }
}

const bone = (x, y, r, k = 1) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(k, k); for (const [c, g] of [[OUT, 1.1], ['#ece2c8', 0]]) { pen([[-4, 0], [4, 0]], c, 1.7 + g); for (const [a, b] of [[-4.4, -1], [-4.4, 1], [4.4, -1], [4.4, 1]]) oval(a, b, 1.25 + g / 2, 1.1 + g / 2, c); } ctx.restore(); };
function skull(x, y, k = 1) {   // caveira de boi
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  part('M-2.6-6C-5-6.4-6.8-7.8-7.4-10C-5-9.4-3.4-8.4-1.6-8.2L1.6-8.2C3.4-8.4 5-9.4 7.4-10C6.8-7.8 5-6.4 2.6-6L1.6-1C.8.2-.8.2-1.6-1Z', '#ece2c8', () => { dot(-1.5, -5.4, 0.9, OUT); dot(1.5, -5.4, 0.9, OUT); line('M-.5-1.6L-.6-.8M.5-1.6L.6-.8', OUT, 0.5); ellipse(2.6, -3, 1, 3, '#c9bd9c'); });
  ctx.restore();
}
// Toca: baú comum entre pedras, ossos e capim amassado (3x3)
export const drawDenArt = (b, o = {}) => scene(b, () => {
  soil(1.15, { c: '#7d7048', k: 0.55, bits: 22 });
  for (const [x, y, r, c] of [[-0.62, -0.5, 9, '#8f8a80'], [-0.2, -0.78, 11, '#99948a'], [0.3, -0.72, 8, '#878278'], [-0.86, -0.08, 6, '#99948a']]) { const p = P(x, y); rock(p[0], p[1], r, c); }
  chest(0, 0, { open: o.open, relic: o.relic });
  for (const [x, y, r, k] of [[0.62, 0.22, 0.4, 1], [0.44, 0.52, -0.7, 0.85], [-0.5, 0.6, 0.2, 0.95]]) bone(...P(x, y), r, k);
  skull(...P(-0.2, 0.86), 0.95);
});

// Tenda de couro remendado: cumeeira ao longo de x ou y, boca virada para quem olha
function tent(x, y, len, w, H, axis, c) {
  const Q = (a, e, q) => axis === 'y' ? P(x + e, y + a, q) : P(x + a, y + e, q), s = axis === 'y' ? 1 : -1, sag = 2.4;
  const near0 = axis === 'y' ? 'R' : 'L', end = axis === 'y' ? 'L' : 'R', side = [Q(0, w, 0), Q(len, w, 0), Q(len, w * 0.42, H * 0.5 - 1.6), Q(len, 0, H), Q(len / 2, 0, H - sag), Q(0, 0, H), Q(0, w * 0.42, H * 0.5 - 1.6)], ys = side.map(p => p[1]);
  shape(side, flat(c, lit(near0), Math.min(...ys), Math.max(...ys)), () => {
    pen([Q(len * 0.5, 0, H), Q(len * 0.5, w, 0)], tone(c, 0.6), 0.9); const a = Q(len * 0.26, w * 0.6, H * 0.36);
    shape([[a[0] - 5, a[1] - 3], [a[0] + 4, a[1] - 4.4], [a[0] + 5, a[1] + 3], [a[0] - 4, a[1] + 4]], tone(c, lit(near0) < 1 ? 0.62 : 0.8), null, 0.9); if (near) for (const [dx, dy] of [[-5, 0], [5, -1], [0, -3.6], [0, 3.6]]) pen([[a[0] + dx - 1, a[1] + dy - 0.8], [a[0] + dx + 1, a[1] + dy + 0.8]], '#e6d8b0', 0.8);
    pen([Q(0, w, 2.4), Q(len, w, 2.4)], tone(c, 0.55), 1.2);
  }, 2);
  const f = [Q(len, -w, 0), Q(len, -w * 0.42, H * 0.5 - 1.6), Q(len, 0, H), Q(len, w * 0.42, H * 0.5 - 1.6), Q(len, w, 0)], fy = f.map(p => p[1]);
  shape(f, flat(c, lit(end), Math.min(...fy), Math.max(...fy)), () => { shape([Q(len, -w * 0.42, 0), Q(len, -w * 0.1, H * 0.62), Q(len, w * 0.34, 0)], '#241711', null, 1.2); shape([Q(len, w * 0.34, 0), Q(len, -w * 0.1, H * 0.62), Q(len, w * 0.56, H * 0.16)], tone(c, 1.14), null, 1); }, 2);
  for (const a of [0, len]) { const p = Q(a, 0, H); beam([[p[0] - 1.6, p[1] + 1.6], [p[0] + 3 * s, p[1] - 5]], 1.5, '#7c5233'); beam([[p[0] + 1.6, p[1] + 1.6], [p[0] - 3 * s, p[1] - 5]], 1.5, '#8f6238'); }
}
// Acampamento (4x4): duas tendas, fogueira, estacas e o baú raro no meio
export const drawCampArt = (b, o = {}) => scene(b, () => {
  soil(1.75, { c: '#7f6a44', k: 0.7, bits: 34 });
  // cerca de estacas só nos dois lados de trás, amarrada por uma travessa
  for (const Q of [t => [-1.62, -1.62 + t * 1.5], t => [-1.62 + t * 1.5, -1.62]]) {
    beam([P(...Q(0.02), 10), P(...Q(1), 10)], 1.6, '#7c5233'); for (let i = Q(0.5)[0] === -1.62 ? 0 : 1; i < 6; i++) stake(...Q(i / 5.5), 17 + (i * 7 % 4), 2.6);
  }
  tent(0.02, -1.3, 0.95, 0.44, 34, 'y', '#a5835a'); tent(-1.35, 0.12, 0.95, 0.42, 31, 'x', '#8d7a5c');
  crate(0.9, -1.12, 0.3, 11); barrel(1.42, -0.62, 0.95); { const p = P(1.2, -0.38); sack(p[0], p[1], 0.9); }
  chest(0.42, 0.24, { rare: true, open: o.open, relic: o.relic });
  // fogueira com panela no tripé
  const f = P(0.3, 1.12); for (let i = 0; i < 9; i++) { const t = i / 9 * Math.PI * 2, p = [f[0] + Math.cos(t) * 10, f[1] + Math.sin(t) * 5]; oval(p[0], p[1], 2.6, 2, i % 2 ? '#8f8a80' : '#a5a096', 1.3); }
  log([f[0] - 6, f[1] + 1.4], [f[0] + 5, f[1] - 1], 1.7); log([f[0] + 6, f[1] + 1.4], [f[0] - 4, f[1] - 0.6], 1.7); campfire([f[0], f[1]], 0.95);
  { const a = P(-0.42, 1.36), c = P(1.24, 0.72); log([a[0] - 9, a[1] - 3], [a[0] + 7, a[1] + 4], 3); log([c[0] + 8, c[1] - 4], [c[0] - 7, c[1] + 3], 3); }
});

// ---------------------------------------------------------------- pedestal da Capela
// Dentro da `scene` da Capela. III: pedra bruta com tampo de madeira · IV: pedra lavrada · V: mármore cor de mel com friso de ouro
export function pedestal(wx, wy, era, relic) {
  const S = era === 5 ? HONEY : GRAY, r = 0.09, h = era === 3 ? 8.6 : era === 4 ? 10 : 11, q = (o, z, t, c) => block(wx - r - o, wy - r - o, 2 * (r + o), 2 * (r + o), z, t, c);
  { const p = P(wx, wy); oval(p[0] + 3, p[1] + 2, 9, 4, 'rgba(12,16,8,.22)'); }
  q(0.05, 0, 2, era === 3 ? '#99948a' : tone(S, 1.02)); q(-0.008, 2, h - 2, era === 3 ? '#a8a296' : S); q(0.035, h, 1.9, era === 3 ? '#8f6238' : tone(S, 1.14));
  if (era === 5) for (const k of ['L', 'R']) { const o = r + 0.035, a = k === 'L' ? [P(wx - o, wy + o, h + 1), P(wx + o, wy + o, h + 1)] : [P(wx + o, wy + o, h + 1), P(wx + o, wy - o, h + 1)]; pen(a, GOLD, 1); }
  const p = P(wx, wy, h + 1.9);
  if (relic) { ctx.save(); ctx.translate(p[0], p[1] + 1.4); ctx.scale(0.98, 0.98); drawRelic(relic); ctx.restore(); }
  else oval(p[0], p[1], 3, 1.5, 'rgba(60,46,34,.4)');   // vazio: a marca de onde ela fica
}
