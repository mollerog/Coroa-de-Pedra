// Base grega, só volumes das Eras I a V (estudo de forma, fora do jogo)
import * as K from '/js/render/build-kit.js';
import { walls, roof, door, column, court, amphora } from '/amostra/casa.js';
const { P, scene, shape, pen, oval, tone, soil, campfire } = K;
import { ctx } from '/js/render/draw.js';
const STONE = '#bfb29a', OCHRE = '#ddc59a', B3 = '#d2b684', B4 = '#e4d5ae', WHITE = '#ebe2cc', MARBLE = '#eee4cc', ROOF = '#bd7744', THATCH = '#c2a05e', GOLD = '#e9b93a';
const face = (x0, x1, y1) => K.face('L', x0, x1, y1);
export function cone(x, y, r, h, H, c = ROOF) {
  const [ax, ay] = P(x, y, h + H), [cx, cy] = P(x, y, h), rx = r * K.RX, ry = rx / 2;
  const t = Math.asin(Math.min(.98, ry / H)), arc = [];   // tangentes do bico até a elipse: uma silhueta só
  for (let i = 0; i <= 40; i++) { const q = -t + (Math.PI + 2 * t) * i / 40; arc.push([cx + rx * Math.cos(q), cy + ry * Math.sin(q)]); }
  const g = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0); g.addColorStop(0, tone(c, 1.05)); g.addColorStop(1, tone(c, .72));
  shape([[ax, ay], ...arc], g, () => { for (let i = 1; i < 20; i++) { const q = Math.PI * i / 20; pen([[ax, ay], [cx + rx * Math.cos(q), cy + ry * Math.sin(q)]], 'rgba(70,30,14,.5)', 1.1); } }, 1.9);
}
function round(x, y, r, h, c) { K.lathe(x, y, [[0, r], [h, r]], c, null, 1.8); }
function altar(x, y) { walls(x - .16, x + .16, y - .16, y + .16, 0, 7, MARBLE); campfire(P(x, y, 9), 1); }
// porta que acompanha a parede redonda, virada como as portas da face esquerda
export function curveDoor(cx, cy, r, z, w, h, m = Math.PI / 2) {
  const at = (t, y) => P(cx + r * Math.cos(t), cy + r * Math.sin(t), y), a = w / r;
  const arc = y => Array.from({ length: 7 }, (_, i) => at(m + a - 2 * a * i / 6, y));
  shape([...arc(z), ...arc(z + h).reverse()], '#8a5a30', () => pen([at(m, z), at(m, z + h)], '#3a2418', 1.4), 1.7);
}
// tolo: o prédio redondo do conselho, que cresce a cada era
function tholos(cx, cy, o) {
  const { r, h, H, c, R = 0, n = 0, steps = [], upper, roofC = ROOF } = o, z = steps.length * 5;
  steps.forEach((s, i) => { const y = (i + 1) * 5; K.lathe(cx, cy, [[y - 5, s], [y, s]], c, null, 1.6); K.lid(cx, cy, s, y, tone(c, 1.04), 1.4); });
  const cols = Array.from({ length: n }, (_, i) => { const t = (i + .5) / n * Math.PI * 2; return [cx + R * Math.cos(t), cy + R * Math.sin(t)]; }).sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  cols.filter(p => p[0] + p[1] < cx + cy).forEach(([x, y]) => column(x, y, z, z + h, .085, c));
  K.lathe(cx, cy, [[z, r], [z + h + 4, r]], c, null, 1.8);
  curveDoor(cx, cy, r, z, .3, Math.min(30, h - 8));
  cols.filter(p => p[0] + p[1] >= cx + cy).forEach(([x, y]) => column(x, y, z, z + h, .085, c));
  let top = z + h;
  if (n) { K.lathe(cx, cy, [[top, R + .14], [top + 7, R + .14]], c, null, 1.7); top += 7; }
  cone(cx, cy, n ? R + .22 : r + .2, top, H, roofC);
  top += H;
  if (upper) { const y = top - H * .42; K.lathe(cx, cy, [[y, upper], [y + 18, upper]], c, null, 1.7); cone(cx, cy, upper + .14, y + 18, H * .5, roofC); top = y + 18 + H * .5; }
  return P(cx, cy, top);
}
const BASE = {
  // I: grande cabana redonda de barro e palha, celeiro e fogo sagrado
  1() {
    soil(2.05, { c: '#8a6c42' });
    tholos(.35, -.35, { r: 1.05, h: 28, H: 52, c: OCHRE, roofC: THATCH });
    round(-1.4, .75, .4, 18, OCHRE); cone(-1.4, .75, .52, 18, 24, THATCH);
    altar(.9, 1.4);
  },
  // II: a mesma sala em pedra e telha, com um anexo
  2() {
    soil(2.05, { c: '#8a6c42' });
    tholos(.55, -.35, { r: 1.15, h: 34, H: 50, c: STONE });
    walls(-1.9, -1.15, -.6, 1.25, 0, 8, STONE, true); walls(-1.9, -1.15, -.6, 1.25, 8, 26, WHITE);
    roof('y', -.6, 1.25, -1.9, -1.15, 26, 13);
    altar(1.1, 1.5);
  },
  // III: tolo com anel de colunas e duas alas baixas
  3() {
    soil(2.08, { c: '#8a6c42' });
    walls(-1.95, 1.95, -1.95, -1.35, 0, 30, B3, true); roof('x', -1.95, 1.95, -1.95, -1.35, 30, 14);
    walls(-1.95, -1.35, -1.35, 1.4, 0, 24, B3, true); roof('y', -1.35, 1.4, -1.95, -1.35, 24, 12, { back: 0, wall: B3 });
    tholos(.25, .25, { r: .78, R: 1.18, n: 8, h: 40, H: 40, c: B3, steps: [1.45] });
    altar(1.45, 1.65);
  },
  // IV: a tolo ganha um segundo andar e mais colunas; alas de dois andares
  4() {
    soil(2.1, { c: '#8a6c42' });
    walls(-1.95, 1.95, -1.95, -1.35, 0, 48, B4, true); roof('x', -1.95, 1.95, -1.95, -1.35, 48, 18);
    walls(-1.95, -1.35, -1.35, 1.5, 0, 34, B4, true); roof('y', -1.35, 1.5, -1.95, -1.35, 34, 14, { back: 0, wall: B4 });
    tholos(.25, .25, { r: .85, R: 1.28, n: 12, h: 48, H: 36, upper: .6, c: B4, steps: [1.56, 1.46] });
  },
  // V: mármore, três degraus, lanterna e remate dourado
  5() {
    soil(2.12, { c: '#8a6c42' });
    K.pad(2, '#d9cdb0', 0, 1.8);
    walls(-1.95, 1.95, -1.95, -1.35, 0, 62, MARBLE); roof('x', -1.95, 1.95, -1.95, -1.35, 62, 20);
    walls(-1.95, -1.35, -1.35, 1.7, 0, 42, MARBLE); roof('y', -1.35, 1.7, -1.95, -1.35, 42, 16, { back: 0, wall: MARBLE });
    const p = tholos(.25, .25, { r: .9, R: 1.34, n: 12, h: 58, H: 42, upper: .68, c: MARBLE, steps: [1.72, 1.62, 1.52] });
    oval(p[0], p[1] - 3, 5, 5, GOLD, 1.3);
  },
};
export function base(b, era) { scene(b, () => BASE[era](), 1); }
