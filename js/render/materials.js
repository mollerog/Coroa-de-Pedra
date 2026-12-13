// =====================================================================
// MATERIAIS: texturas procedurais desenhadas por cima das faces
// Cada face (parede ou água do telhado) recebe um desenho próprio do
// material, recortado no formato da face: fiadas de pedra, tábuas de
// madeira, manchas de reboco, costuras de lona, palha, telhas, ardósia.
// O desenho depende de uma semente tirada da posição no MUNDO (nunca da
// tela): a mesma parede sai sempre igual, em qualquer câmera ou zoom.
// Detalhe pequeno demais para aparecer (zoom longe) não é desenhado.
// =====================================================================

// Gerador pseudoaleatório determinístico (mulberry32)
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Semente a partir de números do mundo (posição, tamanho, altura)
export function seedOf(...v) {
  let h = 2166136261;
  for (const n of v) { h ^= Math.round(n * 100); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// Ponto (u ao longo da largura, v para cima) numa face vertical [bl, br, tr, tl]
const at = (f, u, v) => {
  const b = lerp(f[0], f[1], u), t = lerp(f[3], f[2], u);
  return lerp(b, t, v);
};

function clipTo(ctx, pts) {
  ctx.beginPath();
  pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  ctx.closePath();
  ctx.clip();
}

const INK = {
  stone: 'rgba(52,44,34,.30)', wood: 'rgba(48,30,14,.30)', plaster: 'rgba(90,72,48,.10)',
  canvas: 'rgba(110,90,60,.20)', thatch: 'rgba(70,48,18,.30)', tiles: 'rgba(40,14,10,.34)', slate: 'rgba(16,18,24,.36)',
};
const SHINE = { stone: 'rgba(255,250,235,.16)', tiles: 'rgba(255,200,170,.14)', slate: 'rgba(200,210,230,.10)', thatch: 'rgba(255,230,160,.12)' };

// Parede: f = [bl, br, tr, tl] (tela); h = altura em px do mundo; z = zoom
export function wallTexture(ctx, f, mat, z, seed, widthWorld) {
  const H = Math.abs(f[0][1] - f[3][1]) / z;          // altura da face em px do mundo
  const W = Math.hypot(f[1][0] - f[0][0], f[1][1] - f[0][1]) / z;   // largura em px do mundo
  if (H * z < 5 || W * z < 4) return;
  const r = rng(seed), lw = Math.max(0.6, 0.75 * z);
  ctx.save(); clipTo(ctx, f);
  ctx.lineWidth = lw; ctx.strokeStyle = INK[mat];
  ctx.beginPath();
  if (mat === 'stone') {
    const course = 6, rows = Math.max(1, Math.round(H / course));
    if (course * z < 2.4) { ctx.restore(); return; }
    const block = 11;
    for (let k = 1; k < rows; k++) {                    // juntas horizontais
      const a = at(f, 0, k / rows), b = at(f, 1, k / rows);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
    }
    for (let k = 0; k < rows; k++) {                    // juntas verticais, desencontradas
      const n = Math.max(1, Math.round(W / block)), off = (k % 2 ? 0.5 : 0) + (r() - 0.5) * 0.3;
      for (let i = 0; i < n; i++) {
        const u = (i + off) / n;
        if (u <= 0.02 || u >= 0.98) continue;
        const a = at(f, u, k / rows), b = at(f, u, (k + 1) / rows);
        ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
      }
    }
    ctx.stroke();
    // algumas pedras mais claras/escuras (variação natural)
    for (let k = 0; k < rows; k++) {
      if (r() > 0.45) continue;
      const n = Math.max(1, Math.round(W / block)), i = Math.floor(r() * n), u0 = i / n, u1 = (i + 1) / n;
      const p = [at(f, u0, k / rows), at(f, u1, k / rows), at(f, u1, (k + 1) / rows), at(f, u0, (k + 1) / rows)];
      ctx.fillStyle = r() < 0.5 ? 'rgba(255,248,230,.10)' : 'rgba(40,32,24,.10)';
      ctx.beginPath(); p.forEach((q, j) => j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.fill();
    }
  } else if (mat === 'wood') {
    const plank = 4.5, n = Math.max(1, Math.round(W / plank));
    if (plank * z < 2.2) { ctx.restore(); return; }
    for (let i = 1; i < n; i++) {
      const u = i / n, a = at(f, u, 0), b = at(f, u, 1);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
    }
    ctx.stroke();
    // veio: traços curtos e nós
    ctx.strokeStyle = 'rgba(60,36,16,.16)'; ctx.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const u = (Math.floor(r() * n) + 0.5) / n, v = r() * 0.8 + 0.1, a = at(f, u, v), b = at(f, u, Math.min(1, v + 0.12));
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
    }
    ctx.stroke();
  } else if (mat === 'plaster') {
    // reboco: manchas suaves e uma faixa de sujeira perto do chão
    for (let i = 0; i < 5; i++) {
      const c = at(f, r(), r() * 0.8 + 0.1);
      ctx.fillStyle = r() < 0.5 ? 'rgba(120,100,70,.07)' : 'rgba(255,255,245,.10)';
      ctx.beginPath(); ctx.ellipse(c[0], c[1], (3 + r() * 5) * z, (1.5 + r() * 2.5) * z, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (mat === 'canvas') {
    const seam = 9, n = Math.max(1, Math.round(W / seam));
    for (let i = 1; i < n; i++) {
      const a = at(f, i / n, 0), b = at(f, i / n, 1);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// Água de telhado: triângulo (beiral a-b, cume c) ou quadrilátero
// (beiral a-b, topo d-c). Fiadas paralelas ao beiral.
export function roofTexture(ctx, a, b, c, d, mat, z, seed) {
  const top = d || c;
  const slope = Math.hypot((a[0] + b[0]) / 2 - (top[0] + c[0]) / 2, (a[1] + b[1]) / 2 - (top[1] + c[1]) / 2) / z;
  const eave = Math.hypot(b[0] - a[0], b[1] - a[1]) / z;
  const gap = { thatch: 3.2, tiles: 4, slate: 3.4 }[mat] || 4;
  if (!INK[mat] || slope * z < 6 || gap * z < 2.2) return;
  const r = rng(seed), rows = Math.max(2, Math.round(slope / gap));
  const pts = d ? [a, b, c, d] : [a, b, c];
  ctx.save(); clipTo(ctx, pts);
  ctx.lineWidth = Math.max(0.6, (mat === 'thatch' ? 0.9 : 0.75) * z);
  ctx.strokeStyle = INK[mat];
  // posição na água: u ao longo do beiral, v rumo ao cume
  const P = (u, v) => lerp(lerp(a, b, u), d ? lerp(d, c, u) : c, v);
  ctx.beginPath();
  for (let k = 1; k < rows; k++) {
    const v = k / rows, p = P(0, v), q = P(1, v);
    ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
  }
  ctx.stroke();
  if (mat === 'tiles' || mat === 'slate') {            // juntas desencontradas
    const size = mat === 'tiles' ? 6 : 5;
    ctx.beginPath();
    for (let k = 0; k < rows; k++) {
      const v0 = k / rows, v1 = (k + 1) / rows, width = eave * (d ? 1 : 1 - v0), n = Math.max(1, Math.round(width / size));
      for (let i = 1; i < n + 1; i++) {
        const u = (i - (k % 2 ? 0.5 : 0)) / n;
        if (u <= 0.02 || u >= 0.98) continue;
        const p = P(u, v0), q = P(u, v1);
        ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
      }
    }
    ctx.stroke();
  } else if (mat === 'thatch') {                       // fios de palha descendo
    ctx.strokeStyle = 'rgba(80,56,20,.22)'; ctx.beginPath();
    const n = Math.round(eave * rows / 5);
    for (let i = 0; i < n; i++) {
      const u = r(), v = r() * 0.9, p = P(u, v), q = P(u, Math.max(0, v - 0.08));
      ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
    }
    ctx.stroke();
  }
  // brilho no beiral (a luz pega a borda)
  if (SHINE[mat]) {
    ctx.strokeStyle = SHINE[mat]; ctx.lineWidth = Math.max(0.8, 1.1 * z);
    const p = P(0, 0.06), q = P(1, 0.06);
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
  }
  ctx.restore();
}

// Oclusão de contato: a base da parede escurece onde encosta no chão
export function contactShade(ctx, f, z) {
  const H = Math.abs(f[0][1] - f[3][1]);
  if (H < 3) return;
  const band = v => [f[0], f[1], at(f, 1, v), at(f, 0, v)];
  const poly = p => { ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.fill(); };
  ctx.fillStyle = 'rgba(20,16,8,.10)'; poly(band(Math.min(1, 7 * z / H)));
  ctx.fillStyle = 'rgba(20,16,8,.12)'; poly(band(Math.min(1, 2.5 * z / H)));
}
