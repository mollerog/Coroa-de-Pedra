// =====================================================================
// ARTE DA CAÇA: veado, javali, lobo e a carcaça (tudo por código, como o resto)
// Cada animal olha para a direita; `face` < 0 espelha. Luz do alto à esquerda.
// =====================================================================
import { ANIMALS, FAR_ZOOM, FAUNA } from '../config.js';
import { G, cam } from '../state.js';
import { worldToScreen } from '../camera.js';
import { ctx, ellipse, poly } from './draw.js';
import { shade } from './palette.js';

const dot = (x, y, r, c) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); };
const bar = (x0, y0, x1, y1, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };

// Pernas: quatro traços que balançam em pares opostos quando anda
function legs(a, color, len, spread, swing) {
  const run = a.state === 'flee' || a.state === 'chase', k = a.walking ? Math.sin(G.time * (run ? 17 : 9) + a.id) * swing * (run ? 1.4 : 1) : 0;
  for (const [x, s] of [[-spread, 1], [-spread + 2.2, -1], [spread - 2.2, -1], [spread, 1]]) bar(x, -len + 1, x + k * s, 0, color, 1.7);
}

function drawDeer(a, hit) {
  const body = hit || '#a8733f', dark = hit || '#7d5129', belly = hit || '#d9b98a';
  legs(a, dark, 8, 6, 3);
  ellipse(0, -11, 9.5, 4.8, body);
  ellipse(-1, -9.2, 7.5, 2.6, belly);
  ellipse(-2, -13.2, 6, 2, shade(body, 1.18));
  poly([[6, -13], [9.5, -20], [12, -19.4], [8, -10]], body);   // pescoço
  ellipse(11.5, -20.2, 3.4, 2.2, body);                         // cabeça
  poly([[13, -19.6], [15.6, -19], [13.4, -18.4]], dark);       // focinho
  dot(12, -20.8, 0.55, '#1c120a');
  poly([[9.6, -21.4], [8.4, -24.4], [10.8, -22.2]], dark);     // orelha
  if (a.id % 3 !== 0) { bar(10.4, -22, 9.2, -27, '#e6d7b8', 1.1); bar(9.8, -25, 12, -27.4, '#e6d7b8', 0.9); bar(9.8, -24.2, 7.6, -26.6, '#e6d7b8', 0.9); }   // galhada
  poly([[-9, -13], [-11.4, -14.4], [-9.4, -10.8]], '#f1ead8');  // rabo
}

function drawBoar(a, hit) {
  const body = hit || '#5a4636', dark = hit || '#3a2d22', light = hit || '#7b6350';
  legs(a, dark, 6, 5.5, 2.4);
  ellipse(0, -9, 10.5, 6, body);
  ellipse(-1.4, -12.6, 9, 3, light);                              // lombo
  for (let i = -3; i <= 3; i++) bar(i * 2.4, -14.2, i * 2.4 + 0.6, -16.2, dark, 1);   // cerdas
  poly([[7, -13], [13.6, -9], [13.6, -5.4], [7, -4.4]], body);    // cabeça cunha
  ellipse(14.2, -7, 2, 2.4, '#c78a86');                           // focinho
  bar(12.4, -5.6, 14.8, -8.4, '#f3ecd8', 1.3);                    // presa
  dot(11, -9.4, 0.7, '#e9d35a');
  poly([[8.6, -13], [9.4, -16], [11, -13]], dark);                // orelha
  bar(-10, -9.6, -12, -8, dark, 1.4);
}

function drawWolf(a, hit) {
  const body = hit || '#7c8088', dark = hit || '#4e525a', light = hit || '#a6abb3';
  legs(a, dark, 8, 5.5, 3);
  ellipse(0, -11, 9.4, 4.4, body);
  ellipse(-1, -13.4, 7.2, 2, dark);                               // sela escura
  ellipse(-1, -8.8, 6.6, 2.2, light);
  poly([[6.4, -13], [10, -16.4], [11.4, -13.4], [8, -9.4]], body);
  ellipse(11.2, -15, 3.6, 2.6, body);                             // cabeça
  poly([[12.6, -15.6], [16.6, -14.4], [12.8, -13]], light);       // focinho
  if (a.attackAnim > 0 || a.state === 'chase') poly([[13.2, -13.6], [15.8, -13.2], [13.6, -12.2]], '#8a1f20');   // boca aberta
  dot(11.4, -15.8, 0.6, a.state === 'chase' ? '#ffc23a' : '#e7d56a');
  poly([[9.6, -16.6], [9.6, -20], [11.8, -17.2]], dark);          // orelhas
  poly([[-8.6, -12.4], [-14.6, -9.4], [-13.2, -14.6]], dark);     // rabo
}

const ART = { deer: drawDeer, boar: drawBoar, wolf: drawWolf };
const SIZE = { deer: 1.05, boar: 0.95, wolf: 0.95 };

export function drawAnimal(a) {
  const [sx, sy] = worldToScreen(a.x, a.y);
  ctx.save(); ctx.translate(sx, sy); ctx.scale(cam.zoom, cam.zoom);
  if (G.selection.includes(a)) { ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2); ctx.stroke(); }
  if (cam.zoom < FAR_ZOOM) { ellipse(0, -5, 6, 3.2, a.hitFlash > 0 ? '#fff' : { deer: '#a8733f', boar: '#5a4636', wolf: '#7c8088' }[a.type]); ctx.restore(); return; }
  ellipse(0, 0, 10, 3.6, 'rgba(0,0,0,.3)');
  if (a.face < 0) ctx.scale(-1, 1);
  const s = SIZE[a.type] || 1;
  ctx.scale(s, s);
  if (a.attackAnim > 0) ctx.translate(Math.sin(a.attackAnim / 0.3 * Math.PI) * 3, 0);   // bote
  if (a.walking) ctx.translate(0, -Math.abs(Math.sin(G.time * 12 + a.id)) * 0.9);
  ART[a.type](a, a.hitFlash > 0 ? '#fff' : null);
  ctx.restore();
}

// Carcaça: o bicho deitado; escurece e junta mosca quando está estragando
export function drawCarcass(r) {
  const k = 0.6 + 0.4 * Math.min(1, r.amount / (ANIMALS[r.from]?.food || 100)), rot = Math.min(1, (r.rotT || 0) / FAUNA.rot);
  const base = { deer: '#a8733f', boar: '#5a4636', wolf: '#7c8088' }[r.from] || '#8a6a4a';
  const body = rot > 0.5 ? shade(base, 0.72) : shade(base, 0.9);
  ellipse(0, 1, 12 * k, 4.6 * k, 'rgba(0,0,0,.28)');
  ctx.save(); ctx.scale(k, k);
  ellipse(0, -3.4, 9.6, 4.2, body);
  ellipse(-1, -5.6, 7, 1.8, shade(body, 1.16));
  ellipse(10, -3, 3, 2, body);                                      // cabeça caída
  for (const [x, y, x2, y2] of [[-4, -1, -6.4, 2.8], [2, -0.4, 1.2, 3.6], [-6, -5.6, -9, -9.8], [3, -6, 5.6, -10]]) bar(x, y, x2, y2, shade(body, 0.7), 1.5);
  if (r.from === 'deer') bar(11, -4.4, 10.6, -8, '#e6d7b8', 1);
  if (r.from === 'boar') bar(11.6, -2.4, 13.6, -5, '#f3ecd8', 1.2);
  if (rot > 0.5) ellipse(0, -3.6, 8, 3.4, `rgba(96,120,60,${(rot - 0.5) * 0.7})`);   // esverdeada
  ctx.restore();
  if (rot > 0.45) for (let i = 0; i < 3; i++) { const t = G.time * 4 + i * 2.1 + r.x; dot(Math.cos(t) * 6, -9 + Math.sin(t * 1.3) * 3, 0.8, '#222'); }   // moscas
}
