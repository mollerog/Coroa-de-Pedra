// Bastião de arqueiros: substituto egípcio da Balista (Eras IV e V), lote 1x1. CANDIDATO: aguarda aprovação.
// Torreão REDONDO em talude (a Torre egípcia é quadrada), seteiras em três direções (como em Buhen),
// plataforma larga com ameias redondas e dois arqueiros compostos no alto.
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, hang, sunDisc, royalTiles } from './egypt-homes.js';
import { TROOPS_D } from './egypt-troops-d.js';

const { OUT, scene, P: Q, shape, pen, tone, soil, pad, pennant } = K;
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', DARK = '#2a1a10';
const K45 = 45.25;   // raio em casas → meia largura da elipse na tela

// ponto da elipse de raio r (casas) na altura h; a = 0 direita, PI/2 frente, PI esquerda
const at = (r, h, a) => { const c = Q(0, 0, h); return [c[0] + Math.cos(a) * r * K45, c[1] + Math.sin(a) * r * K45 / 2]; };
const arc = (r, h, a0, a1, n = 22) => Array.from({ length: n + 1 }, (_, i) => at(r, h, a0 + (a1 - a0) * i / n));
// parede curva em talude (só a metade da frente), com a luz pela esquerda
function drum(r0, r1, h0, h1, c, paint) {
  const pts = [...arc(r0, h0, 0, Math.PI), ...arc(r1, h1, Math.PI, 0)];
  shape(pts, c, () => {
    const g = dr.ctx, x0 = at(r0, h0, Math.PI)[0], x1 = at(r0, h0, 0)[0], l = g.createLinearGradient(x0, 0, x1, 0);
    l.addColorStop(0, 'rgba(26,22,38,.1)'); l.addColorStop(.22, 'rgba(255,246,222,.22)'); l.addColorStop(.55, 'rgba(26,22,38,.06)'); l.addColorStop(1, 'rgba(26,22,38,.4)');
    g.fillStyle = l; g.fillRect(x0 - 2, at(r0, h1, 0)[1] - 60, x1 - x0 + 4, 140);
    paint?.();
  }, 1.6);
}
const courses = (r0, r1, h0, h1, step = 5.4) => { for (let h = h0 + step, k = 0; h < h1 - 2; h += step, k++) {
  const r = r0 + (r1 - r0) * (h - h0) / (h1 - h0);
  pen(arc(r, h, 0, Math.PI), 'rgba(90,60,30,.34)', .9);
  for (let i = 0; i < 6; i++) { const a = (i + (k % 2 ? .7 : .25)) * Math.PI / 6; pen([at(r, h, a), at(r, h - step, a)], 'rgba(90,60,30,.28)', .8); }
} };
const band = (r, h, c, w = 2.4) => { pen(arc(r, h, .02, Math.PI - .02), c, w); };
// seteira: fenda alta com a base alargada (as três direções de Buhen, sem virar enfeite)
function loophole(r, h, a) {
  const [x, y] = at(r, h, a), s = Math.max(.5, Math.sin(a));
  shape([[x - 1.1 * s, y - 5], [x + 1.1 * s, y - 5], [x + 1.1 * s, y + 2], [x + 3 * s, y + 5], [x - 3 * s, y + 5], [x - 1.1 * s, y + 2]], DARK, null, .8);
}
function merlon(r, h, a, c, back) {
  const da = .2, p = (aa, z) => at(r, h + z, aa);
  const pts = [p(a - da, 0), p(a - da, 5), p(a - da * .6, 8), p(a, 9), p(a + da * .6, 8), p(a + da, 5), p(a + da, 0)];
  shape(pts, tone(c, back ? .86 : Math.cos(a) > .45 ? .8 : 1.08), null, 1.3);
}
function door(r, a, m) {
  const da = .25, p = (aa, z) => at(r - z * .0006, z, aa);
  shape([p(a - da, 0), p(a - da, 17), p(a + da, 17), p(a + da, 0)], m.trim, null, 1.4);
  shape([p(a - da * .62, 0), p(a - da * .62, 13.5), p(a + da * .62, 13.5), p(a + da * .62, 0)], '#3a2416', () => pen([p(a, 0), p(a, 13.5)], '#6b4428', 1.2), .9);
}
function archer(x, y, h, face, team) {
  const [cx, cy] = Q(x, y, h), g = dr.ctx;
  g.save(); g.translate(cx, cy + 3); g.scale(.86 * face, .86); TROOPS_D.eg_composite({ blow: -1 }, team.c); g.restore();
}

function bastion(o) {
  const { m, b, team, era, masonry } = o, five = era === 5;
  soil(.62, { c: '#9c7747', k: .66, bits: 7 }); pad(.49, m.floor, .06, 1.3); if (five) royalTiles(.49, .06, m.floor);
  if (dr.track.boxes) dr.track.boxes.push([b.x + .1, b.y + .1, .8, .8, 52, 0]);
  const R0 = .46, R1 = .37, H = 44;
  drum(R0, R1, 0, H, m.wall, () => {
    courses(R0, R1, 0, H);
    if (era === 4) { band(R0 - .022, 11, RED); band(R0 - .022, 14.4, TEAL); }
    else { band(R0 - .022, 11, RED); band(R0 - .022, 14.4, TEAL); band(R0 - .03, 17.8, GOLD); }
  });
  // alvenaria reforçada: o pé ganha um anel de granito na mesma inclinação
  if (masonry) { const hh = 6 + masonry * 2.4; drum(R0 + .02 + masonry * .006, R0 - .015, 0, hh, m.granite, () => { band(R0 + .012, hh / 2, 'rgba(60,25,15,.55)', 1); for (let i = 1; i < 8; i++) pen([at(R0 + .02, 0, i * Math.PI / 8), at(R0, hh, i * Math.PI / 8)], 'rgba(60,25,15,.5)', 1); }); }
  door(R0, Math.PI * .7, m);
  loophole(.415, 30, Math.PI * .84); loophole(.415, 30, Math.PI * .56); loophole(.415, 30, Math.PI * .16);
  const [bx, by] = at(.42, 33, Math.PI * .36);
  const M = (s, z) => [bx + s, by + s * .28 - (z - 33)];
  hang(M, 0, 33, five ? 11 : 9, five ? 20 : 17, team, five);
  if (five) sunDisc((s, z) => [at(.45, 0, Math.PI * .7)[0] + s - 0, at(.45, 0, Math.PI * .7)[1] - z], 0, 25, .36);
  // beiral largo: plataforma que avança sobre o torreão, apoiada em mísulas
  const RT = .47;
  for (let i = 0; i < 9; i++) { const a = (i + .5) * Math.PI / 9; pen([at(R1, H - 6, a), at(RT - .03, H + 1, a)], tone(m.trim, Math.cos(a) > .4 ? .62 : .85), 3); }
  drum(RT, RT, H, H + 6, m.trim, () => { if (five) band(RT, H + 3, GOLD, 1.8); });
  const T = H + 6, RP = RT - .025;
  shape(arc(RT, T, 0, Math.PI * 2, 44), tone(m.floor, .9), null, 1.4);
  // parapeito de trás, depois os arqueiros, depois a frente
  drumBack(RP, T, 4.5, m.wall);
  for (const i of [0, 1, 2, 3]) merlon(RP, T + 4.5, Math.PI * (1.14 + i * .24), m.wall, true);
  archer(.17, -.17, T, 1, team); archer(-.2, .2, T, -1, team);
  drum(RP, RP, T, T + 4.5, m.wall);
  for (const i of [0, 1, 2, 3, 4]) merlon(RP, T + 4.5, Math.PI * (.1 + i * .2), m.wall, false);
  pennant(Q(-.24, -.24, T + 4), 38, 15, team.c, team.d, five, o.clock);
}
function drumBack(r, h, ph, c) { shape([...arc(r, h, Math.PI, Math.PI * 2), ...arc(r, h + ph, Math.PI * 2, Math.PI)], tone(c, .8), null, 1.3); }

export const drawEgyptBastionArt = (b, era, team, { masonry = 0 } = {}) => scene(b, () => bastion({ b, era: Math.max(4, era), team, masonry, m: mats(Math.max(4, era)), clock: (b.id || 0) * 1.7 }));
