// ---------------------------------------------------------------------
// Enfeites do chão até a v0.115.0, só no Debug vitrine (casas de
// `G.oldGround`). Os atuais: ground-art.js.
// ---------------------------------------------------------------------
import { rng } from './materials.js';

export function drawOldNature(g, tiles, q, z, toG) {
  const far = z < 0.62;
  const P = { tuftD: new Path2D(), tuftL: new Path2D(), sand: new Path2D(), wave: new Path2D(), stick: new Path2D() };
  const dots = [];   // [x, y, r, cor]
  const shrubs = [], ferns = [], rocks = [];
  for (const [x, y] of tiles) {
    const t = q.tile(x, y), r = rng(q.seed * 31 + x * 7919 + y * 104729);
    const pt = () => { const wx = x + 0.1 + r() * 0.8, wy = y + 0.1 + r() * 0.8; return [wx, wy, ...toG(wx, wy)]; };
    if (t === 1) {                                   // água: ondinhas paradas
      if (r() < 0.55) {
        const [wx, wy, gx, gy] = pt();
        if (q.kind(wx, wy) === 'water') { P.wave.moveTo(gx - 6, gy); P.wave.quadraticCurveTo(gx, gy - 3, gx + 6, gy); }
      }
      continue;
    }
    if (t === 4) continue;
    const tufts = far ? 2 : 6;
    for (let k = 0; k < tufts; k++) {
      const [wx, wy, gx, gy] = pt(), s = q.kind(wx, wy);
      if (s === 'grass') {
        const p = r() < 0.6 ? P.tuftD : P.tuftL, h = 3 + r() * 3;
        p.moveTo(gx - 2, gy); p.lineTo(gx - 3, gy - h * 0.8);
        p.moveTo(gx, gy); p.lineTo(gx + 0.5, gy - h);
        p.moveTo(gx + 2, gy); p.lineTo(gx + 3.2, gy - h * 0.7);
      } else if (s === 'sand' && !far && r() < 0.35) {
        P.sand.moveTo(gx - 4, gy); P.sand.quadraticCurveTo(gx, gy - 1.5, gx + 4, gy);
      } else if (s === 'dirt' && !far && r() < 0.4) {
        dots.push([gx, gy, 0.9 + r() * 0.8, 'rgba(70,54,34,.55)']);
      }
    }
    if (far) continue;
    // borda da floresta: arbustos baixos e samambaias (verdes, sem fruto: não parecem recurso)
    {
      const n = q.woods(x, y);
      if (n >= 2 && r() < 0.35 + n * 0.08) {
        const [wx, wy, gx, gy] = pt();
        if (q.kind(wx, wy) === 'grass') shrubs.push([gx, gy, 2.6 + r() * 2.2, r()]);
        if (r() < 0.5) { const [, , fx, fy] = pt(); ferns.push([fx, fy, r()]); }
      }
    }
    // flores (brancas, lilás, azuis), pedrinhas e gravetos: raros
    const roll = r();
    if (roll < 0.06) {
      const [wx, wy, gx, gy] = pt();
      if (q.kind(wx, wy) === 'grass') {
        const col = ['#f1efe6', '#c9b3e6', '#9cc3ef'][Math.floor(r() * 3)];
        for (let k = 0; k < 3; k++) dots.push([gx + (r() - 0.5) * 7, gy + (r() - 0.5) * 3, 1.15, col]);
      }
    } else if (roll < 0.1) {
      const [, , gx, gy] = pt();
      for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) {
        const ox = (r() - 0.5) * 8, oy = (r() - 0.5) * 3, rr = 1.2 + r() * 1.3;
        dots.push([gx + ox + 0.4, gy + oy + 0.5, rr, 'rgba(40,36,30,.35)']);
        dots.push([gx + ox, gy + oy, rr, '#9c978c']);
        dots.push([gx + ox - rr * 0.3, gy + oy - rr * 0.35, rr * 0.4, '#c8c3b6']);
      }
    } else if (roll < 0.112) {
      // pedra de enfeite maior: cinza-fria com musgo (o ouro é ocre e tem brilho amarelo)
      const [wx, wy, gx, gy] = pt();
      if (q.kind(wx, wy) === 'grass' && q.free(x, y)) rocks.push([gx, gy, 3 + r() * 2.5, r()]);
    } else if (roll < 0.125) {
      const [wx, wy, gx, gy] = pt();
      if (q.kind(wx, wy) !== 'water') { const a = r() * 3.1; P.stick.moveTo(gx - Math.cos(a) * 4, gy - Math.sin(a) * 2); P.stick.lineTo(gx + Math.cos(a) * 4, gy + Math.sin(a) * 2); }
    }
  }
  g.lineCap = 'round';
  g.lineWidth = 1.1; g.strokeStyle = 'rgba(22,52,16,.42)'; g.stroke(P.tuftD);
  g.strokeStyle = 'rgba(150,190,90,.35)'; g.stroke(P.tuftL);
  g.strokeStyle = 'rgba(150,126,80,.35)'; g.stroke(P.sand);
  g.lineWidth = 1.1; g.strokeStyle = 'rgba(210,235,255,.18)'; g.stroke(P.wave);
  g.lineWidth = 1.3; g.strokeStyle = 'rgba(92,66,38,.8)'; g.stroke(P.stick);
  for (const [x, y, rr, col] of dots) { g.fillStyle = col; g.beginPath(); g.arc(x, y, rr, 0, 6.283); g.fill(); }
  // samambaias: leque de traços verdes
  g.lineWidth = 1; g.strokeStyle = 'rgba(40,92,36,.85)'; g.beginPath();
  for (const [x, y, a] of ferns) for (let k = -2; k <= 2; k++) { const t = k * 0.42 + (a - 0.5) * 0.3; g.moveTo(x, y); g.quadraticCurveTo(x + Math.sin(t) * 4, y - 4, x + Math.sin(t) * 7, y - 3 + Math.abs(k)); }
  g.stroke();
  // arbustos baixos: corpo escuro, luz em cima à esquerda
  for (const [x, y, s, a] of shrubs) {
    const c = a < 0.5 ? [48, 98, 44] : [58, 108, 48];
    g.fillStyle = 'rgba(16,26,10,.28)'; g.beginPath(); g.ellipse(x + s * 0.6, y + 0.6, s * 1.3, s * 0.5, 0, 0, 6.283); g.fill();
    g.fillStyle = `rgb(${c[0] * 0.75},${c[1] * 0.75},${c[2] * 0.75})`; g.beginPath(); g.ellipse(x + 0.6, y - s * 0.45, s * 1.1, s * 0.7, 0, 0, 6.283); g.fill();
    g.fillStyle = `rgb(${c})`; g.beginPath(); g.ellipse(x - 0.3, y - s * 0.7, s * 0.85, s * 0.55, 0, 0, 6.283); g.fill();
    g.fillStyle = `rgb(${c[0] * 1.35},${c[1] * 1.3},${c[2] * 1.3})`; g.beginPath(); g.ellipse(x - s * 0.4, y - s * 0.95, s * 0.4, s * 0.26, 0, 0, 6.283); g.fill();
  }
  // pedras de enfeite: duas faces (luz à esquerda) e um pouco de musgo
  for (const [x, y, s, a] of rocks) {
    g.fillStyle = 'rgba(16,26,10,.3)'; g.beginPath(); g.ellipse(x + s * 0.7, y + 0.5, s * 1.4, s * 0.45, 0, 0, 6.283); g.fill();
    const top = y - s * (1.1 + a * 0.4);
    g.fillStyle = '#7d817f'; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x - s * 0.7, top + s * 0.3); g.lineTo(x + s * 0.1, top); g.lineTo(x + s, y - s * 0.3); g.lineTo(x + s * 0.6, y + s * 0.2); g.closePath(); g.fill();
    g.fillStyle = '#a3a7a3'; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x - s * 0.7, top + s * 0.3); g.lineTo(x + s * 0.1, top); g.lineTo(x - s * 0.05, y - s * 0.25); g.closePath(); g.fill();
    g.fillStyle = 'rgba(70,110,50,.7)'; g.beginPath(); g.ellipse(x - s * 0.25, top + s * 0.35, s * 0.4, s * 0.18, -0.3, 0, 6.283); g.fill();
  }
}
