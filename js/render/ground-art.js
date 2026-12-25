// ---------------------------------------------------------------------
// Enfeites do chão: linha da margem, ondas, capim, flores, pedrinhas, juncos,
// vitórias-régias, arbustos e samambaias. Só desenho, dentro dos blocos do
// chão (ground.js), por isso não custa nada por quadro. Regra: contraste baixo
// e capim em moitas, com áreas limpas entre elas, para não esconder as unidades.
// O desenho antigo (até a v0.115.0) está em ground-old.js.
// ---------------------------------------------------------------------
import { rng } from './materials.js';

const INK = '#22301c', TAU = Math.PI * 2;

// Crista de marola: um traço só, ondulado, mais alto de um lado
function crest(p, x, y, l, h) { p.moveTo(x - l, y + h * 0.5); p.bezierCurveTo(x - l * 0.55, y - h * 1.1, x - l * 0.1, y - h * 0.9, x + l * 0.15, y - h * 0.1); p.bezierCurveTo(x + l * 0.4, y + h * 0.6, x + l * 0.7, y + h * 0.4, x + l, y - h * 0.2); }

// ---------------------------------------------------------------- margem
// Curvas de nível da água dentro de uma casa (n x n quadradinhos)
const EDGE = [[], [[3, 0]], [[0, 1]], [[3, 1]], [[1, 2]], [[3, 0], [1, 2]], [[0, 2]], [[3, 2]], [[2, 3]], [[2, 0]], [[0, 3], [1, 2]], [[2, 1]], [[1, 3]], [[1, 0]], [[0, 3]], []];
function contour(path, V, n, x, y, level, toG, keep) {
  const at = (i, j) => V[j * (n + 1) + i];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1);
    const k = (a > level) | (b > level) << 1 | (c > level) << 2 | (d > level) << 3;
    if (!k || k === 15) continue;
    const cut = e => { const t = (p, q) => (level - p) / (q - p); return e === 0 ? [i + t(a, b), j] : e === 1 ? [i + 1, j + t(b, c)] : e === 2 ? [i + t(d, c), j + 1] : [i, j + t(a, d)]; };
    for (const [p, q] of EDGE[k]) {
      const u = cut(p), v = cut(q), X = x + (u[0] + v[0]) / 2 / n, Y = y + (u[1] + v[1]) / 2 / n;
      if (keep && !keep(X, Y)) continue;
      path.moveTo(...toG(x + u[0] / n, y + u[1] / n)); path.lineTo(...toG(x + v[0] / n, y + v[1] / n));
    }
  }
}

// ---------------------------------------------------------------- peças em pé
// Lâminas de folha saindo do mesmo pé; `tips` = [dx, dy] da ponta de cada uma
function blades(g, x, y, tips, w, dark, light) {
  const leaf = ([dx, dy], k) => { g.moveTo(x - w * k, y); g.quadraticCurveTo(x + dx * 0.2 - w * k, y + dy * 0.6, x + dx, y + dy); g.quadraticCurveTo(x + dx * 0.45 + w * k, y + dy * 0.5, x + w * k, y); };
  if (dark) { g.beginPath(); for (const t of tips) leaf(t, 1); g.strokeStyle = dark; g.lineWidth = 1.1; g.stroke(); }
  tips.forEach((t, i) => { g.beginPath(); leaf(t, 1); g.fillStyle = light[i % light.length]; g.fill(); });
}

const shade = (g, x, y, rx, ry) => { g.fillStyle = 'rgba(18,24,14,.26)'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };

function pebble(g, r, x, y, s, c) {   // pedrinha facetada: contorno, corpo, face clara
  const n = 7, a0 = r() * TAU, P = Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU, d = s * (0.82 + r() * 0.36); return [x + Math.cos(a) * d * 1.15, y - s * 0.35 + Math.sin(a) * d * 0.72]; });
  shade(g, x + s * 0.5, y + s * 0.3, s * 1.35, s * 0.5);
  const go = () => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); };
  go(); g.strokeStyle = 'rgba(42,34,28,.8)'; g.lineWidth = 1.1; g.lineJoin = 'round'; g.stroke(); g.fillStyle = c[0]; g.fill();
  g.save(); go(); g.clip(); g.fillStyle = c[1]; g.beginPath(); g.ellipse(x - s * 0.4, y - s * 0.75, s * 0.95, s * 0.6, -0.4, 0, TAU); g.fill(); g.restore();
}

function shrub(g, r, x, y, s) {   // moita baixa: três ou quatro massas de folhas
  const L = [[-0.75, -0.3, 0.62], [0.8, -0.3, 0.58], [0.05, -0.75, 0.74], [0.1, -0.2, 0.7]].map(([a, b, q]) => [x + a * s * (0.9 + r() * 0.25), y + b * s, q * s]);
  const lobes = ([cx, cy, q]) => { const n = 8; g.moveTo(cx + q, cy); for (let i = 1; i <= n; i++) { const a = i / n * TAU, m = a - Math.PI / n; g.quadraticCurveTo(cx + Math.cos(m) * q * 1.25, cy + Math.sin(m) * q * 1.05, cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.85); } };
  shade(g, x + s * 0.4, y + 0.6, s * 1.6, s * 0.5);
  g.beginPath(); L.forEach(lobes); g.strokeStyle = INK; g.lineWidth = 1.7; g.stroke();
  const base = r() < 0.5 ? [52, 104, 46] : [64, 112, 48], col = k => `rgb(${base.map(v => v * k | 0)})`;
  L.forEach((l, i) => {
    g.beginPath(); lobes(l); g.fillStyle = col(i === 1 ? 0.74 : i === 3 ? 0.9 : 1); g.fill();
    g.fillStyle = col(1.32); g.beginPath();
    for (let k = 0; k < 3; k++) { const px = l[0] - l[2] * (0.1 + r() * 0.5), py = l[1] - l[2] * (0.1 + r() * 0.5); g.moveTo(px + 1, py); g.ellipse(px, py, 1, 0.6, -0.5, 0, TAU); }
    g.fill();
  });
}

function fern(g, r, x, y, s) {   // samambaia: frondes em leque, com folíolos
  shade(g, x + 1, y + 0.4, s * 0.9, s * 0.28);
  g.lineCap = 'round';
  for (const [k, c] of [[-1, '#2c6a30'], [1, '#27602c'], [-0.5, '#3a7d38'], [0.55, '#327234'], [0, '#458a3e']]) {
    const dx = k * s + (r() - 0.5) * 1.5, h = s * (0.95 - Math.abs(k) * 0.55), q = t => [x + dx * t, y - h * Math.sin(t * 2.1) / 0.94];
    g.strokeStyle = c; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, y);
    for (let t = 0.2; t <= 1; t += 0.2) g.lineTo(...q(t));
    for (let t = 0.25; t < 1; t += 0.15) { const [a, b] = q(t), w = 1.9 * (1.15 - t); g.moveTo(a - w * 0.5, b - w); g.lineTo(a, b); g.lineTo(a + w * 0.5, b + w * 0.9); }
    g.stroke();
  }
}

function reeds(g, r, x, y) {   // junco com espigas marrons
  const n = 5 + Math.floor(r() * 3), tips = Array.from({ length: n }, (_, i) => [((i + 0.5) / n - 0.5) * 13 + (r() - 0.5) * 2, -8 - r() * 6]);
  g.fillStyle = 'rgba(12,40,50,.25)'; g.beginPath(); g.ellipse(x + 1, y + 0.6, 7, 2.2, 0, 0, TAU); g.fill();
  blades(g, x, y, tips, 1.1, '#24381e', ['#5c8b3c', '#4a7a36', '#6f9c46']);
  for (let k = 0, m = 1 + Math.floor(r() * 2); k < m; k++) {
    const dx = (k ? 3.4 : -2) + (r() - 0.5) * 2, h = 13 + r() * 4, tx = x + dx, ty = y - h;
    g.lineCap = 'round';
    g.strokeStyle = '#4b6b33'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x + dx * 0.3, y); g.quadraticCurveTo(tx, y - h * 0.5, tx, ty); g.stroke();
    g.strokeStyle = '#2a1b13'; g.lineWidth = 3; g.beginPath(); g.moveTo(tx, ty + 1); g.lineTo(tx, ty + 5); g.stroke();
    g.strokeStyle = '#7d4c2a'; g.lineWidth = 1.8; g.stroke();
  }
}

function lily(g, r, x, y, s, bloom) {   // folha boiando, com o corte, e às vezes a flor
  const a = r() * TAU;
  g.fillStyle = 'rgba(8,36,52,.3)'; g.beginPath(); g.ellipse(x + 0.8, y + 1, s, s * 0.5, 0, 0, TAU); g.fill();
  g.save(); g.translate(x, y); g.scale(1, 0.52);
  g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, s, a + 0.25, a + TAU - 0.25); g.closePath();
  g.strokeStyle = '#1f4630'; g.lineWidth = 1; g.stroke(); g.fillStyle = r() < 0.5 ? '#4f9145' : '#5f9c4a'; g.fill();
  g.beginPath(); for (const q of [1.2, 2.2, 3.1, 4.1, 5]) { g.moveTo(0, 0); g.lineTo(Math.cos(a + q) * s * 0.8, Math.sin(a + q) * s * 0.8); }
  g.strokeStyle = 'rgba(190,225,140,.35)'; g.lineWidth = 0.7; g.stroke(); g.restore();
  if (!bloom) return;
  g.fillStyle = '#f3dbe6'; g.strokeStyle = 'rgba(110,50,80,.7)'; g.lineWidth = 0.6;
  for (const [dx, dy] of [[-1.9, -0.6], [1.9, -0.6], [-1, -1.8], [1, -1.8], [0, -0.6]]) { g.beginPath(); g.ellipse(x + dx, y + dy - 0.8, 1, 1.5, dx * 0.3, 0, TAU); g.stroke(); g.fill(); }
  g.fillStyle = '#e8b93f'; g.beginPath(); g.arc(x, y - 1.7, 0.7, 0, TAU); g.fill();
}

function flowers(g, r, x, y) {   // tufo de flores com cabinho; nunca vermelho nem amarelo (frutas, ouro)
  const c = ['#f4f1e6', '#cbb4e8', '#a5c8f0'][Math.floor(r() * 3)], n = 3 + Math.floor(r() * 4);
  const L = Array.from({ length: n }, () => [x + (r() - 0.5) * 12, y + (r() - 0.5) * 5, 2 + r() * 2.2]).sort((a, b) => a[1] - b[1]);
  g.strokeStyle = 'rgba(34,74,28,.8)'; g.lineWidth = 0.8; g.beginPath(); for (const [a, b, h] of L) { g.moveTo(a, b); g.lineTo(a, b - h); g.moveTo(a, b - 0.4); g.lineTo(a + 1.3, b - 1.4); } g.stroke();
  for (const [a, b, h] of L) {
    g.fillStyle = 'rgba(30,40,30,.45)'; g.beginPath(); g.arc(a, b - h, 1.75, 0, TAU); g.fill();
    g.fillStyle = c; g.beginPath(); for (let i = 0; i < 5; i++) { const q = i / 5 * TAU; g.moveTo(a + 1.5, b - h); g.arc(a + Math.cos(q) * 0.85, b - h + Math.sin(q) * 0.7, 0.72, 0, TAU); } g.fill();
    g.fillStyle = '#d9a93c'; g.beginPath(); g.arc(a, b - h, 0.5, 0, TAU); g.fill();
  }
}

function branch(g, r, x, y) {   // galho caído
  const a = r() * 0.9 - 0.45, s = r() < 0.5 ? -1 : 1, q = (t, o = 0) => [x + s * Math.cos(a) * t, y + Math.sin(a) * t * 0.6 - o];
  const l = 3.6 + r() * 2.8, k = r() * 2.6 - 1.3, t = r() * 2 - 1, two = r() < 0.4;
  const line = () => { g.beginPath(); g.moveTo(...q(-l)); g.quadraticCurveTo(...q(0, k), ...q(l, 0.4)); g.moveTo(...q(t, k * 0.5)); g.lineTo(...q(t + 2.6, k + 2.4)); if (two) { g.moveTo(...q(t - 1.8, k * 0.4)); g.lineTo(...q(t - 0.2, k * 0.4 - 2.2)); } };
  g.lineCap = 'round'; line(); g.strokeStyle = '#2a1b13'; g.lineWidth = 2.4; g.stroke(); line(); g.strokeStyle = '#8c6841'; g.lineWidth = 1.2; g.stroke();
}

function shell(g, r, x, y) {   // concha ou estrela-do-mar, só em praia
  if (r() < 0.6) {
    g.beginPath(); g.moveTo(x, y + 1); g.arc(x, y, 2.1, Math.PI * 0.95, Math.PI * 2.05); g.closePath();
    g.strokeStyle = 'rgba(80,50,40,.8)'; g.lineWidth = 0.9; g.stroke(); g.fillStyle = r() < 0.5 ? '#f0ddd0' : '#e6c0ae'; g.fill();
    g.beginPath(); for (const d of [-1.1, 0, 1.1]) { g.moveTo(x, y + 0.8); g.lineTo(x + d, y - 1.5); } g.lineWidth = 0.4; g.stroke();
  } else {
    const a = r() * TAU, w = () => { g.beginPath(); for (let i = 0; i < 5; i++) { const q = a + i / 5 * TAU; g.moveTo(x, y); g.lineTo(x + Math.cos(q) * 2.7, y + Math.sin(q) * 1.7); } };
    g.lineCap = 'round'; w(); g.strokeStyle = 'rgba(90,40,24,.8)'; g.lineWidth = 2.1; g.stroke(); w(); g.strokeStyle = '#d98a5c'; g.lineWidth = 1.2; g.stroke();
  }
}

// ---------------------------------------------------------------- tudo de um pedaço do chão
// `tiles` = casas [x, y] a desenhar; `q` = consultas ao terreno (ground.js)
export function drawNature(g, tiles, q, z, toG) {
  const far = z < 0.62, n = far ? 3 : 5;
  const foam = new Path2D(), foamHi = new Path2D(), foam2 = new Path2D(), wet = new Path2D(), wave = new Path2D(), dune = new Path2D(), grassD = new Path2D(), grassL = new Path2D(), grit = new Path2D(), dry = new Path2D();
  const up = [];   // peças em pé, de trás para a frente: [y, desenho]
  for (const [x, y] of tiles) {
    const t = q.tile(x, y), r = rng(q.seed * 31 + x * 7919 + y * 104729);
    const pt = () => { const wx = x + r(), wy = y + r(); return [wx, wy, ...toG(wx, wy)]; };
    const put = (gy, fn, ...a) => { const s = 1 + Math.floor(r() * 1e6); up.push([gy, () => fn(g, rng(s), ...a)]); };
    if (q.shore(x, y)) {
      const V = new Float32Array((n + 1) * (n + 1));
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) V[j * (n + 1) + i] = q.water(x + i / n, y + j / n);
      contour(wet, V, n, x, y, 0.465, toG);
      contour(foam, V, n, x, y, 0.51, toG);
      contour(foamHi, V, n, x, y, 0.505, toG, (a, b) => q.noise(a * 0.9, b * 0.9, 75) > 0.46);   // a espuma engrossa em alguns trechos
      contour(foam2, V, n, x, y, 0.62, toG, (a, b) => q.noise(a * 1.1, b * 1.1, 71) > 0.44);
      if (!far && q.calm(x, y)) for (let k = 0; k < 9; k++) {   // juncos: só na beira de água parada, em touceiras
        const [wx, wy, gx, gy] = pt(), w = q.water(wx, wy);
        if (w > 0.45 && w < 0.57 && q.noise(wx * 0.32, wy * 0.32, 73) > 0.6) put(gy, reeds, gx, gy);
      }
    }
    if (t === 4) continue;
    const desert = q.desert(x, y);
    if (t === 1) {
      const [wx, wy, gx, gy] = pt(), w = q.water(wx, wy);
      if (w > 0.68 && q.noise(wx * 0.22, wy * 0.22, 77) > 0.42) {   // marola: uma crista larga e outra menor atrás
        const L = 6 + r() * 7;
        crest(wave, gx, gy, L, 1.5); if (!far && r() < 0.5) crest(wave, gx + 3 + r() * 5, gy + 3.6, L * 0.6, 1.2);
      }
      if (!far && q.still(x, y) && q.noise(x * 0.4, y * 0.4, 79) > 0.6) for (let k = 0; k < 3; k++) {
        const [a, b, u, v] = pt(), e = q.water(a, b);
        if (e > 0.62 && e < 0.92) put(v, lily, u, v, 3 + r() * 2.2, r() < 0.25);
      }
      continue;
    }
    // capim: a moita cresce onde o ruído manda; no resto a grama fica limpa
    for (let k = 0; k < (far ? 3 : 7); k++) {
      const [wx, wy, gx, gy] = pt(), s = q.kind(wx, wy);
      if (s === 'grass') {
        const d = q.noise(wx * 0.55, wy * 0.55, 81);
        if (d < 0.42 + r() * 0.2) continue;
        const h = (2.6 + r() * 2.4) * (0.7 + d * 0.6), p = r() < 0.6 ? grassD : grassL, m = far ? 2 : 3 + Math.floor(r() * 2);
        for (let i = 0; i < m; i++) { const f = (i + 0.5) / m - 0.5, bx = gx + f * 4.4; p.moveTo(bx, gy + Math.abs(f)); p.quadraticCurveTo(bx + f * 1.5, gy - h * 0.6, bx + f * 6 + 0.6, gy - h * (1 - Math.abs(f) * 0.7)); }
      } else if (s === 'sand' && !far) {
        if (q.noise(wx * 0.3, wy * 0.3, 83) > 0.62 && r() < 0.32) {   // marcas do vento, duas ou três juntas
          const L = 8 + r() * 8;
          for (let i = 0, m = 2 + (r() < 0.4); i < m; i++) { const a = gx + i * 4, b = gy + i * 3.6, l = L * (1 - i * 0.25); dune.moveTo(a - l, b + 0.6); dune.bezierCurveTo(a - l * 0.4, b - 2, a + l * 0.3, b + 1.4, a + l, b - 0.6); }
        }
      } else if (s === 'dirt' && !far && r() < 0.5) { grit.moveTo(gx + 1.1, gy); grit.ellipse(gx, gy, 0.8 + r() * 0.6, 0.5 + r() * 0.3, 0, 0, TAU); }
    }
    if (far) continue;
    if (q.dense(x, y)) {   // mata fechada: mato entre os troncos, para não parecer que dá para passar
      for (const [a, b] of [[0.98, 0.5], [0.5, 0.98], [0.95, 0.95]]) { const [u, v] = toG(x + a + (r() - 0.5) * 0.2, y + b + (r() - 0.5) * 0.2); put(v, shrub, u, v, 5.5 + r() * 2.5); }
      continue;
    }
    const [wx, wy, gx, gy] = pt(), s = q.kind(wx, wy), roll = r(), edge = q.woods(x, y), free = q.free(x, y);
    if (edge >= 2 && s === 'grass') {   // beira da mata
      if (r() < 0.2 + edge * 0.05) put(gy, shrub, gx, gy, 3.6 + r() * 2);
      const [a, b, u, v] = pt();
      if (r() < 0.45 && q.kind(a, b) === 'grass') put(v, fern, u, v, 5.5 + r() * 2);
    }
    if (s === 'grass') {
      if (roll < 0.032) put(gy, flowers, gx, gy);
      else if (roll < 0.055) stones(gx, gy, 1.3, ['#8f8c84', '#bdb9ae']);
      else if (roll < 0.066 && free) stones(gx, gy, 2.7, ['#85898a', '#b1b5b2']);
      else if (roll < 0.075) put(gy, branch, gx, gy);
    } else if (s === 'sand') {
      const beach = !desert && q.water(wx, wy) > 0.12;
      if (roll < 0.03) stones(gx, gy, 1.4, desert ? ['#a5815a', '#d0ad80'] : ['#9d9484', '#cbc3b1']);
      else if (roll < 0.075 && beach && q.salt(x, y)) put(gy, shell, gx, gy);
      else if (roll < (desert ? 0.036 : 0.083)) put(gy, branch, gx, gy);
      else if (desert && roll < 0.17 && q.noise(wx * 0.3, wy * 0.3, 85) > 0.5) {   // tufo seco
        for (let i = 0; i < 5; i++) { const f = i / 4 - 0.5, h = 5 + r() * 2.5; dry.moveTo(gx + f * 3, gy); dry.quadraticCurveTo(gx + f * 5, gy - h * 0.7, gx + f * 12, gy - h * (1 - Math.abs(f) * 0.8)); }
      }
    } else if (s === 'dirt' && roll < 0.1) stones(gx, gy, 1.4, ['#84745c', '#ad9a7a']);
    function stones(sx, sy, size, c) { for (let k = 0, m = 1 + Math.floor(r() * 3); k < m; k++) { const a = sx + (k ? (r() - 0.5) * size * 6.5 : 0), b = sy + (k ? (r() - 0.5) * size * 2.4 : 0); put(b, pebble, a, b, size * (k ? 0.65 : 1) * (0.85 + r() * 0.4), c); } }
  }
  g.lineCap = g.lineJoin = 'round';
  const ink = (p, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); };
  ink(wet, 'rgba(120,98,62,.32)', 3.2);        // areia molhada
  ink(foam, 'rgba(120,190,196,.55)', 4.6);     // água rasa clareando
  ink(foam, 'rgba(240,248,244,.5)', 1.1); ink(foamHi, 'rgba(246,251,247,.75)', 2);   // espuma na beira
  ink(foam2, 'rgba(226,244,246,.34)', 1.2);    // a onda seguinte, falhada
  ink(wave, 'rgba(206,232,248,.24)', 1.1);
  ink(dune, 'rgba(126,98,56,.2)', 1.4);
  g.fillStyle = 'rgba(66,48,30,.5)'; g.fill(grit);
  ink(grassD, 'rgba(24,60,20,.36)', 1.1); ink(grassL, 'rgba(160,198,96,.36)', 1.1);
  ink(dry, 'rgba(92,70,34,.75)', 1.1);
  up.sort((a, b) => a[0] - b[0]); for (const u of up) u[1]();
}

// ---------------------------------------------------------------- brilho animado
// Uma crista que abre e some; `list` = [x na tela, y na tela, força 0..1]
export function drawGlints(ctx, list, z) {
  ctx.lineCap = 'round'; ctx.lineWidth = 1.3 * z;
  for (const strong of [false, true]) {
    ctx.beginPath();
    for (const [x, y, k] of list) {
      if (k > 0.55 !== strong) continue;
      const L = (3 + k * 6) * z, h = 1.4 * z;
      crest(ctx, x, y, L, h);
    }
    ctx.strokeStyle = strong ? 'rgba(238,249,255,.5)' : 'rgba(225,243,252,.24)'; ctx.stroke();
  }
}
