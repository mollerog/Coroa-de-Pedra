// =====================================================================
// ARTE DA CAÇA: veado, javali, lobo, coelho, gazela, alce, camelo, búfalo, urso, leão, tigre, pantera, elefante, javali jovem, ovelha, cabra, crocodilo e a carcaça (tudo por código, como o resto)
// Cada animal olha para a direita; `face` < 0 espelha. Luz do alto à esquerda.
// Unidade = px no zoom 1, com a origem no chão. As silhuetas são curvas (Path2D)
// feitas uma vez; o contorno escuro é traçado antes, por baixo de todas as partes.
// Pernas: a pata anda num ciclo (chão → ar) e o joelho sai da conta das duas metades.
// =====================================================================
import { ANIMALS, FAUNA } from '../config.js';
import { G, cam, tileIndex } from '../state.js';
import { worldToScreen } from '../camera.js';
import { ctx, ellipse } from './draw.js';
import { shade } from './palette.js';

export const TAU = Math.PI * 2;
export const dot = (x, y, r, c) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = c; ctx.fill(); };
const paths = {};
export const P = d => paths[d] || (paths[d] = new Path2D(d));
export const fill = (d, c) => { ctx.fillStyle = c; ctx.fill(P(d)); };
export const line = (d, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(P(d)); };
export const at = (x, y, r, fn) => { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); fn(); ctx.restore(); };
export const clipped = (d, fn) => { ctx.save(); ctx.clip(P(d)); fn(); ctx.restore(); };

// ---------- pernas ----------
// Onde está a pata na fase p (0–1): apoiada vai para trás, no ar volta para a frente
export function paw(p, reach, lift, stance) {
  p = ((p % 1) + 1) % 1;
  if (p < stance) return [reach * (1 - 2 * p / stance), 0];
  const q = (p - stance) / (1 - stance);
  return [reach * (2 * q - 1), -Math.sin(q * Math.PI) * lift];
}
export function limb(x0, y0, x1, y1, w0, w1) {
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
  ctx.moveTo(x0 + nx * w0, y0 + ny * w0); ctx.lineTo(x1 + nx * w1, y1 + ny * w1);
  ctx.arc(x1, y1, w1, a + Math.PI / 2, a - Math.PI / 2, true);
  ctx.lineTo(x0 - nx * w0, y0 - ny * w0); ctx.closePath();
}
// bend: 1 = dobra para trás (jarrete), -1 = para a frente (joelho da frente)
export function leg(hx, hy, fx, fy, bend, L, color, foot, outline) {
  const dx = fx - hx, dy = fy - hy, a = L.up, b = L.low, d = Math.min(a + b - 0.05, Math.hypot(dx, dy)) || 1;
  const k = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - k * k)), ux = dx / d, uy = dy / d;
  const jx = hx + ux * k - uy * h * bend, jy = hy + uy * k + ux * h * bend;
  ctx.beginPath(); limb(hx, hy, jx, jy, L.w0, L.w1); limb(jx, jy, fx, fy - (L.pad ? 1.4 : L.casco || L.bota || L.unha ? 1.9 : 0.6), L.w1, L.w2);
  if (outline === 'forma') return;   // só o caminho, para recortar
  if (L.pad) { ctx.moveTo(fx + L.toe * 0.45 + L.w2 + 0.5, fy - 1.1); ctx.ellipse(fx + L.toe * 0.45, fy - 1.1, L.w2 + 0.5, 1.2, 0, 0, TAU, true); }   // pata macia: sola larga no lugar do casco
  // casco: parede que abre para baixo, pinça à frente, sola chata e a coroa clara onde o pelo acaba
  const x0 = fx - L.w2, x1 = fx + L.w2, casco = () => { ctx.beginPath(); ctx.moveTo(x0 + 0.05, fy - 1.8); ctx.lineTo(x1 + 0.05, fy - 1.8); ctx.quadraticCurveTo(x1 + 0.4, fy - 0.9, x1 + 0.8, fy - 0.15); ctx.quadraticCurveTo(x1 + 0.8, fy, x1 + 0.5, fy); ctx.lineTo(x0 - 0.15, fy); ctx.quadraticCurveTo(x0 - 0.35, fy, x0 - 0.3, fy - 0.25); ctx.quadraticCurveTo(x0 - 0.2, fy - 1.1, x0 + 0.05, fy - 1.8); ctx.closePath(); };
  const bota = () => { ctx.beginPath(); ctx.moveTo(x0, fy - 2.5); ctx.lineTo(x1, fy - 2.5); ctx.quadraticCurveTo(x1 + 0.05, fy - 1.6, x1 + 0.7, fy - 1.4); ctx.quadraticCurveTo(x1 + L.toe + 0.3, fy - 1.1, x1 + L.toe + 0.2, fy - 0.35); ctx.quadraticCurveTo(x1 + L.toe + 0.15, fy, x1 + L.toe - 0.4, fy); ctx.lineTo(x0 - 0.1, fy); ctx.quadraticCurveTo(x0 - 0.45, fy - 0.1, x0 - 0.35, fy - 0.8); ctx.quadraticCurveTo(x0 - 0.2, fy - 1.5, x0, fy - 2.5); ctx.closePath(); };
  if (L.unha) {   // elefante: coluna que alarga num pé redondo, com três unhas apoiadas na sola
    const x0 = fx - (L.pe || L.w2), x1 = fx + (L.pe || L.w2), pe = () => { ctx.beginPath(); ctx.moveTo(x0 + 0.1, fy - 2.6); ctx.lineTo(x1 - 0.1, fy - 2.6); ctx.quadraticCurveTo(x1 + 0.2, fy - 1.3, x1 + 0.6, fy - 0.7); ctx.quadraticCurveTo(x1 + 0.9, fy, x1 + 0.1, fy); ctx.lineTo(x0 - 0.1, fy); ctx.quadraticCurveTo(x0 - 0.8, fy, x0 - 0.5, fy - 0.8); ctx.quadraticCurveTo(x0, fy - 1.5, x0 + 0.1, fy - 2.6); ctx.closePath(); };
    if (outline) { ctx.strokeStyle = outline; ctx.lineWidth = 0.8; ctx.lineJoin = 'round'; ctx.stroke(); pe(); ctx.stroke(); return; }
    ctx.fillStyle = color; ctx.fill(); pe(); ctx.fill();
    if (L.unha === 2) {   // camelo: almofada larga partida em dois dedos
      ctx.fillStyle = foot; ctx.beginPath(); ctx.moveTo(x0 - 0.5, fy - 0.75); ctx.quadraticCurveTo((x0 + x1) / 2, fy - 1.25, x1 + 0.65, fy - 0.75); ctx.quadraticCurveTo(x1 + 0.85, fy, x1 + 0.1, fy); ctx.lineTo(x0 - 0.1, fy); ctx.quadraticCurveTo(x0 - 0.75, fy, x0 - 0.5, fy - 0.75); ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(fx + 0.55, fy - 1.3); ctx.lineTo(fx + 0.75, fy); ctx.stroke(); return;
    }
    ctx.fillStyle = foot; for (const k of [0.34, 0.64, 0.93]) { ctx.beginPath(); ctx.ellipse(x0 + (x1 - x0) * k + 0.15, fy - 0.12, 0.62, 0.95, 0, Math.PI, TAU); ctx.fill(); }
    return;
  }
  if (outline && L.bota) { ctx.strokeStyle = outline; ctx.lineWidth = 0.8; ctx.lineJoin = 'round'; ctx.stroke(); bota(); ctx.lineWidth = 0.75; ctx.stroke(); return; }
  if (outline) { ctx.strokeStyle = outline; ctx.lineWidth = 0.8; ctx.lineJoin = 'round'; ctx.stroke(); if (L.casco) { casco(); ctx.lineWidth = 0.65; ctx.stroke(); } return; }
  ctx.fillStyle = color; ctx.fill();
  if (L.pad) { ctx.strokeStyle = foot; ctx.lineWidth = 0.5; ctx.lineCap = 'round'; ctx.beginPath(); for (const k of [0.15, 0.95]) { ctx.moveTo(fx + L.toe * 0.45 + L.w2 * k, fy - 1.3); ctx.lineTo(fx + L.toe * 0.45 + L.w2 * k + 0.15, fy - 0.35); } ctx.stroke(); return; }
  if (L.bota) { bota(); ctx.fillStyle = foot; ctx.fill(); ctx.lineCap = 'round'; ctx.strokeStyle = '#1d130d'; ctx.lineWidth = 0.45; ctx.beginPath(); ctx.moveTo(x0 - 0.1, fy - 0.25); ctx.lineTo(x1 + L.toe - 0.1, fy - 0.25); ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,215,.35)'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(x1 + 0.5, fy - 1.1); ctx.quadraticCurveTo(x1 + L.toe - 0.1, fy - 0.95, x1 + L.toe - 0.1, fy - 0.6); ctx.stroke(); return; }
  if (L.casco) { casco(); ctx.fillStyle = foot; ctx.fill(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,240,215,.4)'; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(x0 + 0.25, fy - 1.65); ctx.lineTo(x1, fy - 1.65); ctx.stroke(); return; }
  ctx.fillStyle = foot; ctx.beginPath(); ctx.moveTo(fx - L.w2 - 0.2, fy - 1.5); ctx.lineTo(fx + L.w2, fy - 1.5); ctx.lineTo(fx + L.w2 + L.toe, fy); ctx.lineTo(fx - L.w2 - 0.2, fy); ctx.fill();
}

// Passo do bicho: fase, corrida, balanço do corpo e as quatro patas
function gait(a, S) {
  const run = a.walking && (a.state === 'flee' || a.state === 'chase'), t = G.time * (run ? 2.6 : 1.25) + a.id * 0.37;
  const g = { run, walk: a.walking, t, bob: 0, tilt: 0 };
  // ordem: trás de longe, frente de longe, trás de perto, frente de perto
  const ph = run ? [0, 0.5, 0.1, 0.6] : [0.5, 0.75, 0, 0.25];
  g.feet = ph.map((p, i) => a.walking ? paw(t + p, S.reach * (run ? 2 : 1), run ? 4.2 : 2, run ? 0.4 : 0.62) : [[0.8, -0.7, -0.5, 0.4][i], 0]);
  if (run) { g.bob = -1 - Math.sin(t * TAU) * 1.3; g.tilt = Math.cos(t * TAU) * 0.07; }
  else if (a.walking) g.bob = -Math.abs(Math.sin(t * TAU)) * 0.5;
  else g.bob = Math.sin(G.time * 1.8 + a.id) * 0.12;   // respiração
  g.y = g.bob - (S.lift || 0);
  return g;
}
function legsOf(g, S, C, far, outline, only) {   // only: 0 = só as de trás, 1 = só as da frente
  for (const i of far ? [0, 1] : [2, 3]) {
    if (only !== undefined && i % 2 !== only) continue;
    const hind = i % 2 === 0, L = hind ? S.hind : S.fore, off = far ? 1.6 : 0, [fx, fy] = g.feet[i];
    leg(L.x + off, L.y + g.bob, L.x + off + L.foot + fx, fy - (far ? 1.1 : 0), hind ? 1 : -1, L, far ? C.farLeg : L.unha ? C.body : C.leg, far && C.farHoof || C.hoof, outline);
  }
}
// Pasta de cabeça baixa de vez em quando, parado (0 = em pé, 1 = pastando)
function grazing(a) {
  if (a.walking || a.state !== 'idle') return 0;
  const c = Math.sin(G.time * 0.35 + a.id * 1.7);
  return Math.max(0, Math.min(1, (c - 0.1) * 5));
}

// ---------- veado ----------
const DEER = {
  reach: 3,
  lift: 2.2,
  hind: { x: -7.4, y: -13.4, foot: -0.6, up: 6.4, low: 7.7, w0: 2.1, w1: 0.75, w2: 0.5, toe: 0.5, casco: true },
  fore: { x: 6.2, y: -12.8, foot: 0.3, up: 6, low: 7, w0: 1.5, w1: 0.7, w2: 0.5, toe: 0.5, casco: true },
  trunk: 'M-11-14.4C-11-17.2-7.6-18.2-4.4-17.6C-1.4-17-.4-16.6 2-17C4.4-17.6 6.4-18.6 8-18C10-17 10.4-13.6 9.6-11.6C8.6-9.4 6-8.8 3.6-8.9C0-9-3-9.8-5.2-10.4C-6.6-8.6-9.4-8.4-10.4-10.4C-11-11.8-11.2-13.2-11-14.4Z',
  neck: 'M-3.2-1.6C-1.4-3.8.6-7 1.6-10.4L5.6-9C5.4-5.4 5-1.6 3.6 2.6C2.6 5-.6 4.8-2 2.4Z',
  head: 'M-2.2-1.2C-1.6-3.2.8-3.6 2.4-2.6C4-1.8 5.8-.6 7.4.4C8.2 1 7.9 2.1 6.9 2.2C5 2.3 3 2.3 1.4 2.1C-.6 1.9-2.6.8-2.2-1.2Z',
  ear: 'M-.9-2.2C-2.6-2.6-4.6-4.2-5.4-6C-3.2-6.2-.8-5 .3-3Z',
  horn: 'M0 0C-2.6-2.4-3.8-6-2.2-10.4M-2.2-2.8C-.6-3.6 1-3.8 2.4-5.2M-3-5.4C-1.4-6.4.6-6.8 1.6-8.8M-2.8-8C-4.2-8.6-5-9.8-5.2-11.4',
  tail: 'M-10.4-16.4C-12.4-16.2-13.2-14-12.8-11.8C-11.6-12-10.4-13-10-14.4Z',
};
const DEER_C = { body: '#a9683a', light: '#c98a55', belly: '#e2c49a', leg: '#8f5530', farLeg: '#5f3a22', hoof: '#2a1c14', line: '#55331d', dark: '#6e4225' };

function drawDeer(a, W) {
  const S = DEER, C = W || DEER_C, g = gait(a, S), gz = grazing(a), stag = a.id % 3 !== 0;
  const nk = g.run ? 0.34 + Math.sin(g.t * TAU) * 0.08 : gz * 1.75 + (a.walking ? Math.sin(g.t * TAU * 2) * 0.04 : 0), hd = g.run ? -0.2 : -gz * 0.75 + 0.18;
  const neck = fn => at(6.6, -14.4, nk, fn), head = fn => neck(() => at(3.6, -10.6, hd, fn));
  const horns = far => at(0.6 + (far ? 1 : 0), -2.6, far ? 0.22 : -0.05, () => { line(S.horn, C.line, 1.9); line(S.horn, W ? '#fff' : far ? '#a08a66' : '#e4d0a4', 1.05); });
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true);
  if (stag) at(0, g.y, g.tilt, () => head(() => horns(true)));
  legsOf(g, S, C, false, C.line);
  at(0, g.y, g.tilt, () => { line(S.tail, C.line, 1.1); line(S.trunk, C.line, 0.85); neck(() => line(S.neck, C.line, 0.85)); head(() => { line(S.ear, C.line, 1); line(S.head, C.line, 0.85); }); });
  legsOf(g, S, C, false);
  at(0, g.y, g.tilt, () => {
    fill(S.tail, W ? '#fff' : '#f3e8d2');
    fill(S.trunk, C.body);
    const pelo = () => {
      ellipse(-0.5, -8.2, 9, 2.5, C.belly);
      ellipse(-1.6, -17.6, 9.6, 2.5, C.light);
      ellipse(-11.4, -12.6, 2.4, 3.4, '#ead4ad');                       // espelho claro da garupa
      ellipse(9.6, -10.4, 3.4, 4.6, 'rgba(70,34,14,.22)');              // sombra do peito
      for (const [x, y] of [[-7, -15.2], [-4.4, -14], [-2, -15], [0.6, -13.8], [3, -15], [-5.6, -12.6], [-1, -12.4]]) dot(x, y, 0.42, 'rgba(244,222,184,.75)');   // pintas
    };
    if (!W) clipped(S.trunk, pelo);
    coxasUnidas(S, g, C, g.tilt, g.y, () => { if (!W) pelo(); });   // pata numa peça só com o corpo
    neck(() => { fill(S.neck, C.body); if (!W) clipped(S.neck, () => { ellipse(5, -4, 1.8, 7, C.belly); ellipse(-1.6, -5, 1.5, 6, C.light); }); });
    head(() => {
      fill(S.head, C.body);
      if (!W) { clipped(S.head, () => { ellipse(4.2, 2.6, 4, 1.5, C.belly); ellipse(0.4, -3, 2.6, 1, C.light); }); }
      dot(7.2, 0.9, 0.8, W ? '#fff' : '#20140e');                       // nariz
      if (!W) { dot(2, -0.7, 0.72, '#1a0f08'); dot(1.8, -0.95, 0.22, '#fff'); }
      fill(S.ear, C.dark); if (!W) at(-0.5, -0.6, 0, () => { ctx.scale(0.62, 0.62); fill(S.ear, '#d9a98a'); });
      if (stag) horns(false);
    });
  });
}

// ---------- javali ----------
const BOAR = {
  reach: 2.2,
  hind: { x: -7, y: -8.4, foot: -0.6, up: 4.6, low: 4.8, w0: 2.5, w1: 1.15, w2: 0.8, toe: 0.4, casco: true },
  fore: { x: 4.6, y: -7.6, foot: 0.3, up: 4, low: 4.2, w0: 2, w1: 1.1, w2: 0.8, toe: 0.4, casco: true },
  trunk: 'M-11.4-9.6C-11.6-13-8.4-14.6-4.6-15C-1-15.6 2.4-18 6-17.4C9.4-16.6 11-13.4 10.8-10C10.4-6 7.4-4 4-3.9C0-3.7-4-4.2-7-4.8C-10-5.2-11.4-7.2-11.4-9.6Z',
  crest: 'M-9-13.6L-9.2-14.8L-8-14.5L-8-15.6L-6.6-15L-6.4-16.2L-5.2-15.2L-4.8-16.6L-3.6-15.5L-3.2-17L-2-15.9L-1.4-17.7L-.2-16.4L.4-18.4L1.6-17.2L2.4-19.2L3.6-17.8L4.6-19.6L5.6-17.8L6.8-19.2L7.4-17.4L8.8-18.2L9-16.2L10.4-16.4L10.4-13L2-14Z',
  head: 'M-3.6-4.4C-1-6.2 2-5 4-3.2C6-1.6 8.4-.2 10.2 1C11.2 1.8 11.2 4.2 10 4.7C8 5.2 6.4 4.9 4.6 5.4C1.6 6.2-2 5.4-3.6 3Z',
  jaw: 'M1 4.6C3.6 5.4 6 4.6 8.6 4.6C7.4 6.4 3.4 7 1 5.8Z',
  ear: 'M-1.8-3.6C-3.2-5.4-3.4-8-2.6-9.8C-.8-8.8.8-6.6 1-4.2Z',
  tusk: 'M6-.2C7.4 0 8.6 1.6 8 4.4C7.2 5 6.2 4.8 6 4.2C7 3.2 6.8 1.4 6-.2Z',
  tail: 'M-11-11.4C-13-11.6-13.4-9.4-12.8-7.4',
};
const BOAR_C = { body: '#5b4232', light: '#80624a', belly: '#3c2a20', leg: '#3f2d22', farLeg: '#271b14', hoof: '#120c08', line: '#271a12', dark: '#2c1e16' };

function drawBoar(a, W) {
  const S = BOAR, C = W || BOAR_C, g = gait(a, S), gz = grazing(a), hit = a.attackAnim > 0 ? Math.sin(a.attackAnim / 0.3 * Math.PI) : 0;
  const rot = (g.run ? 0.12 : 0.16) + gz * 0.32 - hit * 0.55, head = fn => at(9.6, -10.6, rot, fn);
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true);
  legsOf(g, S, C, false, C.line);
  at(0, g.y, g.tilt * 0.8, () => {
    line(S.tail, C.line, 1.4); line(S.crest, C.line, 0.6); line(S.trunk, C.line, 0.95); head(() => { line(S.head, C.line, 0.95); line(S.ear, C.line, 1.1); });
    fill(S.crest, C.dark);
  });
  legsOf(g, S, C, false);
  at(0, g.y, g.tilt * 0.8, () => {
    fill(S.trunk, C.body);
    const pelo = () => {
      ellipse(-0.6, -4.2, 11, 2.7, C.belly);
      ellipse(-6.4, -13.6, 5.6, 2.4, C.light); ellipse(3.4, -15.6, 5.4, 2.8, C.light);
      ellipse(10.6, -9, 2.8, 5, 'rgba(20,10,4,.35)');                   // pescoço na sombra da cabeça
      line('M-9-11L-10-8.6M-6.6-11.6L-7.6-9M-4-11.8L-5-9.2M-1.6-12.4L-2.6-9.6M1-13L0-10M3.6-13L2.6-9.6M6-12.6L5-9M-5.4-8.4L-6.2-6.4M-.4-8.8L-1.2-6.6M3.6-8.6L2.8-6.2', 'rgba(30,18,10,.55)', 0.6);   // pelo grosso
      line('M-7.8-12.4L-8.8-10M-2.8-13L-3.8-10.6M2.2-14.4L1.2-11.4M4.8-14.4L3.8-11.4', 'rgba(170,134,100,.6)', 0.5);
    };
    if (!W) clipped(S.trunk, pelo);
    coxasUnidas(S, g, C, g.tilt * 0.8, g.y, () => { if (!W) pelo(); });   // pata numa peça só com o corpo
    head(() => {
      fill(S.jaw, C.dark);
      fill(S.head, C.body);
      if (!W) clipped(S.head, () => { ellipse(1.4, -4.6, 5, 1.9, C.light); ellipse(2.4, 5.6, 7, 1.9, C.belly); line('M-1.6 1L-2.4 3.6M.4 1.4L-.2 3.8', 'rgba(30,18,10,.5)', 0.6); });
      ctx.save(); ctx.translate(10.5, 2.8); ctx.rotate(0.12); ellipse(0, 0, 1.15, 2.1, W ? '#fff' : '#b9807a'); if (!W) { dot(0.2, -0.8, 0.36, '#4a2622'); dot(0.2, 0.8, 0.36, '#4a2622'); } ctx.restore();   // focinho
      line(S.tusk, C.line, 0.8); fill(S.tusk, W ? '#fff' : '#f6eed6');
      if (!W) { dot(3.2, -1.2, 0.72, '#120a05'); dot(3.4, -1.4, 0.26, a.state === 'chase' ? '#ff7a3a' : '#e9c46a'); }
      fill(S.ear, C.dark); if (!W) at(-0.7, -1.6, 0, () => { ctx.scale(0.58, 0.62); fill(S.ear, '#8d6656'); });
    });
  });
}

// ---------- lobo ----------
const WOLF = {
  reach: 3,
  lift: 0.8,
  hind: { x: -6.8, y: -10, foot: -0.7, up: 5.2, low: 5.4, w0: 2.7, w1: 1.35, w2: 1.05, toe: 1.2, pad: true },
  fore: { x: 5, y: -9.4, foot: 0.3, up: 4.6, low: 4.95, w0: 2.2, w1: 1.3, w2: 1.05, toe: 1.2, pad: true },
  trunk: 'M-9.8-12.2C-9.2-14.4-6-14.6-3-14.2C0-14 2-14.6 4.6-15.6C7.4-16 9.4-13.6 9.2-10.6C8.6-7.4 6.6-6 4.4-6.1C1.4-6.4-1.8-8-4-8.6C-5.4-6.8-8.6-6.4-9.6-8.6C-10.2-10-10.2-11.2-9.8-12.2Z',
  neck: 'M-4.6-2.6C-2.6-4.4 0-6.4 3-7.2L6.6-2.6C6.2-1 6.4 0 5 1.2L5.2 2.6L3.6 2.8L3.4 4.6L1.6 4.4L.8 6.2C-2 5.4-4.4 1.8-4.6-2.6Z',
  head: 'M-3.6-.6C-3.2-3-.4-3.7 1.6-3C2.8-2.6 3.2-1.9 4-1.6L7.6-1.1C8.7-.8 8.8 1.1 7.8 1.6L4.6 2.5C2.6 3.7-.6 3.9-2.2 3C-3.5 2.2-3.8.9-3.6-.6Z',
  jaw: 'M1.4 2.4L7.4 1.6C6.8 2.7 4.2 3.9 1.8 3.7Z',
  ear: 'M-2.2-1.8C-2.7-3.6-2.5-4.8-2-6C-.7-5.2.4-3.9.8-2.4Z',
  tail: 'M.8-1.6C-1.6-2-4-.8-5.4 1.4C-6.8 3.6-7.2 6-6.4 8.6C-4.6 8.4-2.6 6.8-1.6 4.6C-.8 3-.2 2 1 1.6Z',
};
const WOLF_C = { body: '#7f8187', light: '#a9abad', belly: '#d3cec3', leg: '#8d8c8b', farLeg: '#4a4b51', hoof: '#26272b', line: '#33353c', dark: '#4b4e57' };

function drawWolf(a, W) {
  const S = WOLF, C = W || WOLF_C, g = gait(a, S), bite = a.attackAnim > 0 || a.state === 'chase', snap = a.attackAnim > 0 ? 0.5 : bite ? 0.28 : 0;
  const low = g.run ? 0.24 : a.walking ? 0.16 : a.state === 'chase' ? 0.2 : 0;
  const neck = fn => at(6, -12, low, fn), head = fn => neck(() => at(5, -5.6, -low * 0.7 + (a.walking ? 0 : Math.sin(G.time * 0.7 + a.id) * 0.06), fn));
  const tail = fn => at(-9, -12, g.run ? 0.95 + Math.sin(g.t * TAU) * 0.15 : 0.1 + Math.sin(G.time * 2 + a.id) * 0.07, fn);
  const dorso = lombo([6, -12], low, [1, -14.3], [4.6, -15.6], [3.2, -7], [6.6, -2.4], [6, -8], [[6.2, -1], [6.4, 0], [5, 1.2], [5.2, 2.6], [3.6, 2.8], [3.4, 4.6], [1.6, 4.4], [.8, 6.2]]);
  const sombraPescoco = () => { ellipse(4.6, 1.4, 3.2, 5, C.belly); ellipse(-1.8, -5.6, 4.6, 2, C.dark); line('M-2-2.4L-2.8 0M0-3L-.6-.4M1.8-2.6L1.2 0M-.6 1L-1 3M1.4 1.2L1 3.4', C.dark, 0.6); };
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true);
  at(0, g.y, g.tilt, () => tail(() => { line(S.tail, C.line, 0.85); fill(S.tail, C.body); if (!W) clipped(S.tail, () => { ellipse(-6.2, 7.6, 2.4, 2.6, C.dark); ellipse(-3.6, -0.6, 3.6, 1, C.dark); }); }));
  legsOf(g, S, C, false, C.line);
  at(0, g.y, g.tilt, () => { line(S.trunk, C.line, 0.85); contornaLombo(dorso, C.line, 0.85); head(() => { at(2.4, -0.5, 0.1, () => line(S.ear, C.line, 1)); line(S.ear, C.line, 1.1); at(1.4, 2.2, snap, () => { ctx.translate(-1.4, -2.2); line(S.jaw, C.line, 1); }); line(S.head, C.line, 0.85); }); });
  legsOf(g, S, C, false);
  at(0, g.y, g.tilt, () => {
    pintaLombo(dorso, C.body, 6, -12, low, W ? null : sombraPescoco);
    fill(S.trunk, C.body);
    const pelo = () => {
      ellipse(0, -6.6, 9, 2.6, C.belly);
      ellipse(-1.6, -14.8, 9.4, 2.7, C.dark);                           // manta escura no lombo
      line('M-2.2-12.6L-3.2-11M.4-12.8L-.6-11.2M2.8-13L1.8-11.4', C.dark, 0.7);
      line('M-1.2-10.2L-2.2-8.8M1.4-10L.4-8.4', C.light, 0.6);
    };
    if (!W) clipped(S.trunk, pelo);
    if (W) coxasUnidas(S, g, C, g.tilt, g.y, () => {}); else coxaCheia(S, g, C, g.tilt, g.y, [1.6, 1.5]);   // pata numa peça só com o corpo
    if (!W) { ctx.save(); ctx.clip(new Path2D(dorso)); at(6, -12, low, sombraPescoco); ctx.restore(); }   // peito claro e riscos do pelo por cima do tronco
    head(() => {
      at(2.4, -0.5, 0.1, () => fill(S.ear, C.dark));                    // orelha de lá
      if (snap) { at(1.4, 2.2, snap, () => { ctx.translate(-1.4, -2.2); fill(S.jaw, W ? '#fff' : C.belly); }); if (!W) { fill(`M2.6 2L7.6 1.4L${snap > 0.4 ? '6.4 4.2' : '6.8 3'}Z`, '#7c1f1e'); line('M7 1.4L6.8 2.5M5.6 1.7L5.5 2.6', '#fff', 0.55); } }
      fill(S.head, C.body);
      if (!W) clipped(S.head, () => { ellipse(4.4, 2.4, 5.4, 1.7, C.belly); ellipse(-1.6, 2.2, 2, 1.7, C.belly); ellipse(-0.2, -3.2, 3.2, 1.3, C.dark); line('M3.6-1.6L7.2-1', C.dark, 0.7); });
      dot(8, -0.3, 0.8, W ? '#fff' : '#131417');
      if (!W) { ellipse(1.9, -0.7, 0.85, 0.6, '#15161a'); dot(2, -0.75, 0.42, a.state === 'chase' ? '#ffb01f' : '#e8c34a'); }
      fill(S.ear, C.body); if (!W) at(-0.4, -1.1, 0, () => { ctx.scale(0.55, 0.62); fill(S.ear, '#3a3134'); });
    });
  });
}

// ---------- gazela ----------
const GAZELLE = {
  reach: 3.4,
  lift: 2.2,
  hind: { x: -6.6, y: -13.2, foot: -0.6, up: 6.3, low: 7.7, w0: 1.8, w1: 0.62, w2: 0.42, toe: 0.45, casco: true },
  fore: { x: 5.8, y: -12.6, foot: 0.3, up: 5.9, low: 7, w0: 1.3, w1: 0.58, w2: 0.42, toe: 0.45, casco: true },
  trunk: 'M-10-14.6C-9.8-17-7-17.9-4-17.2C-1-16.6 1-16.6 3-17C5-17.6 7-18.1 8.5-17.1C9.9-15.9 9.7-13 8.7-11.4C7.5-10 5.4-9.7 3-9.9C0-10.2-3-11-5-11.4C-6.2-9.8-8.6-9.6-9.4-11.2C-10-12.4-10.2-13.4-10-14.6Z',
  neck: 'M-2.6-1.6C-1-4 .8-7.4 1.7-11L4.9-9.8C4.7-6 4.3-2 3 1.9C2 4-.6 3.7-1.7 1.8Z',
  head: 'M-2-1.1C-1.5-2.9.6-3.2 2-2.4C3.7-1.6 5.2-.5 6.5.5C7.2 1.1 6.9 1.9 6 2C4.4 2.1 2.6 2 1.2 1.8C-.6 1.6-2.3.7-2-1.1Z',
  ear: 'M-.8-1.9C-2.6-2.1-4.7-3.4-5.7-5.1C-3.4-5.5-.9-4.6.3-2.6Z',
  horn: 'M0 0C-.8-2.8-3-4.8-3.4-7.6C-3.6-9.8-2.4-11.2-1.2-12',
  tail: 'M-9.6-15.8C-11.4-15.4-12-13.4-11.6-11C-10.6-11-9.6-13-9.4-14.4Z',
};
const GAZELLE_C = { body: '#c98f4e', light: '#e2b272', belly: '#f7eedb', leg: '#d3a062', farLeg: '#8d6335', hoof: '#2b1d14', line: '#5b3a1c', dark: '#4a2c17' };

function drawGazelle(a, W) {
  const S = GAZELLE, C = W || GAZELLE_C, g = gait(a, S), gz = grazing(a);
  const nk = g.run ? 0.3 + Math.sin(g.t * TAU) * 0.08 : gz * 1.72 + (a.walking ? Math.sin(g.t * TAU * 2) * 0.05 : 0), hd = g.run ? -0.12 : -gz * 0.7 + 0.14;
  const neck = fn => at(6.2, -14.4, nk, fn), head = fn => neck(() => at(3.3, -10.9, hd, fn));
  const horn = far => at(0.5 + (far ? 1.1 : 0), -2.3, far ? 0.2 : -0.06, () => { line(S.horn, C.line, 1.9); line(S.horn, W ? '#fff' : far ? '#6e5945' : '#47352a', 1.15); if (!W && !far) line('M-1.4-3L-.5-3.3M-2.5-4.7L-1.6-5.2M-3.5-6.6L-2.5-6.9M-3.7-8.6L-2.8-8.6', '#c9b08a', 0.5); });
  const flick = Math.sin(G.time * 5 + a.id) > 0.55 ? 0.5 : 0;   // rabinho que não para
  const tail = fn => at(-9.6, -15, flick + (g.run ? 0.9 : 0), () => { ctx.translate(9.6, 15); fn(); });
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true);
  at(0, g.y, g.tilt, () => head(() => horn(true)));
  legsOf(g, S, C, false, C.line);
  at(0, g.y, g.tilt, () => { tail(() => line(S.tail, C.line, 0.9)); line(S.trunk, C.line, 0.85); neck(() => line(S.neck, C.line, 0.85)); head(() => { line(S.ear, C.line, 1); line(S.head, C.line, 0.85); }); });
  legsOf(g, S, C, false);
  at(0, g.y, g.tilt, () => {
    tail(() => fill(S.tail, W ? '#fff' : '#2e1f16'));
    fill(S.trunk, C.body);
    const pelo = () => {
      ellipse(-1, -17.8, 9, 2, C.light);
      line('M-11-9.6C-5-11.4 1-10.2 9.6-10.6', C.belly, 3.2);
      line('M-6.6-12.5C-3-12.7 2-11.9 8.8-13.2', C.dark, 1.7);              // faixa escura do flanco
      ellipse(-10.4, -12.4, 2, 3.6, C.belly);                               // garupa branca
      line('M-8.4-15.6C-8-14-8-12.6-8.4-11', C.dark, 0.6);
    };
    if (!W) clipped(S.trunk, pelo);
    coxasUnidas(S, g, C, g.tilt, g.y, () => { if (!W) pelo(); });   // a frente fica assim
    if (!W) coxaCheia(S, g, C, g.tilt, g.y, [1.55, 0], 1, [2]);   // pata numa peça só com o corpo
    neck(() => { fill(S.neck, C.body); if (!W) clipped(S.neck, () => { ellipse(4.5, -4, 1.4, 7.5, C.belly); ellipse(-1.2, -5.4, 1.2, 6, C.light); }); });
    head(() => {
      fill(S.head, C.body);
      if (!W) clipped(S.head, () => { ellipse(3, 2.4, 4.4, 1.2, C.belly); line('M.6-2.2L5.6 .1', C.belly, 0.8); line('M1.8-.6L5.6 1.1', C.dark, 0.85); });   // máscara: branco e risco escuro
      dot(6.3, 1.1, 0.68, W ? '#fff' : '#1f130c');
      if (!W) { dot(1.6, -0.8, 0.72, '#170d07'); dot(1.4, -1.05, 0.22, '#fff'); }
      fill(S.ear, C.body); if (!W) at(-0.5, -0.5, 0, () => { ctx.scale(0.64, 0.6); fill(S.ear, '#f0d3bb'); });
      horn(false);
    });
  });
}

// ---------- alce ----------
const MOOSE = {
  reach: 3.4,
  hind: { x: -8.2, y: -15.6, foot: -0.6, up: 7.6, low: 8.6, w0: 3, w1: 1.15, w2: 0.8, toe: 0.7, casco: true },
  fore: { x: 6.6, y: -15.2, foot: 0.3, up: 7.2, low: 8.3, w0: 2.4, w1: 1.1, w2: 0.8, toe: 0.7, casco: true },
  trunk: 'M-12-17.4C-12.2-20.8-9.2-22.3-5.6-22C-2.4-21.8-.4-23 2.4-25C5.4-27 9.4-26 10.8-22.4C11.8-19.2 11-15 8.8-13C6.4-11.2 3.4-11.4 0-12C-4-12.6-6.4-12.6-8.4-12.2C-11-12-11.9-14.6-12-17.4Z',
  neck: 'M-5.2-3.8C-2.6-5.6 1-7 4-7.4L7.2-2C6.4 1.2 4.4 4.6 1.6 6.6C-1.8 7.6-5-.6-5.2-3.8Z',
  head: 'M-3-2.2C-1.8-4.2 1-4.2 3.2-2.9C5.8-1.5 8.2 0 10.2 1.6C12.4 3.2 13 6 11.5 7.3C9.8 8.4 8.2 7 6.8 5.6C4.4 4.4 1 4.2-1.2 3.1C-3.3 2-3.9-.5-3-2.2Z',
  bell: 'M-.6 2.8C-.8 5.6-.2 8.2.8 9.8C2.2 8.4 3.2 6 3.4 3.8Z',
  ear: 'M-1.4-2.4C-3.4-2.4-5.6-3.4-6.8-5C-4.6-5.8-1.6-5.2-.2-3.2Z',
  // galhada em pá, a marca do bicho
  horn: 'M.7 .3C-.9 .4-2.6-.3-3.8-1.8C-6.2-2.6-9-4.6-10.4-7.8C-10.8-9-10.4-9.9-9.7-9.5C-9.2-9-8.9-8.3-8.4-7.8C-8.8-9.4-9.2-11-8.7-12.4C-8.3-13.2-7.6-12.9-7.4-12.1C-7.1-11-6.8-9.9-6.3-9C-6.2-10.8-6.1-12.6-5.3-13.8C-4.7-14.4-4.1-13.9-4.1-13C-4.1-11.7-4.1-10.5-3.9-9.4C-3.3-10.8-2.7-12.2-1.8-12.8C-1.1-13.1-.7-12.4-.8-11.6C-1.1-9-1.4-6.6-2-4.6C-1.7-3.6-1.2-3-.5-2.8C.5-3.2 1.2-4.4 1.6-6C1.9-6.9 2.8-6.8 2.8-5.9C2.8-5 2.6-4.2 2.3-3.5C3.1-3.9 3.9-4.6 4.6-5.2C5.4-5.6 5.8-4.8 5.4-4.1C4.4-2.3 2.6-.4 .7 .3Z',
  tail: 'M-11.4-19.6C-13-19.2-13.4-17.4-13-15.8C-12-16-11.2-17-11-18Z',
};
const MOOSE_C = { body: '#54392a', light: '#7a583f', belly: '#392619', leg: '#a08a70', farLeg: '#665543', hoof: '#17100b', line: '#24170f', dark: '#3a261a' };

function drawMoose(a, W) {
  const S = MOOSE, C = W || MOOSE_C, g = gait(a, S), gz = grazing(a), hit = a.attackAnim > 0 ? Math.sin(a.attackAnim / 0.3 * Math.PI) : 0;
  const nk = (g.run ? 0.34 : 0.06) + gz * 0.95 + hit * 0.3 + (a.walking && !g.run ? Math.sin(g.t * TAU * 2) * 0.03 : 0), hd = g.run ? 0.24 : gz * 0.35 + 0.1 - hit * 0.2;
  const neck = fn => at(9, -20.4, nk, fn), head = fn => neck(() => at(5, -4.6, hd, fn));
  const horn = far => at(far ? 1.8 : 0, -2.8, far ? 0.55 : 0.08, () => {
    line(S.horn, C.line, 1.1); fill(S.horn, W ? '#fff' : far ? '#a08a63' : '#dcc594');
    if (!W && !far) clipped(S.horn, () => { line('M-3.6-1.4C-6-2.2-8.8-4.2-10.2-7.4', 'rgba(104,74,40,.5)', 1.2); line('M-2.2-4.8C-3.4-5.6-4.6-6.6-6.2-7.2', 'rgba(104,74,40,.4)', 0.6); line('M-1.2-12C-1.5-9.4-1.9-7-2.6-5', '#f4e6c2', 0.9); });
  });
  const dorso = lombo([9, -20.4], nk, [1, -22], [6, -26.6], [3.6, -6], [6, 2], [6, -13]);
  const sombraPescoco = () => { ellipse(-1, -5.8, 5, 1.8, C.light); ellipse(4.4, 3.4, 3, 4.4, C.belly); line('M-2.4-2.2L-3 .6M.4-2.8L-.2 .4M3-3L2.6 0M0 2.2L-.3 4.6', 'rgba(24,14,8,.45)', 0.65); };
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true);
  at(0, g.y, g.tilt * 0.6, () => head(() => horn(true)));
  legsOf(g, S, C, false, C.line);
  at(0, g.y, g.tilt * 0.6, () => { line(S.tail, C.line, 1); line(S.trunk, C.line, 0.95); contornaLombo(dorso, C.line, 0.95); head(() => { line(S.bell, C.line, 1); line(S.ear, C.line, 1.1); line(S.head, C.line, 0.95); }); });
  legsOf(g, S, C, false);
  at(0, g.y, g.tilt * 0.6, () => {
    fill(S.tail, C.dark);
    pintaLombo(dorso, C.body, 9, -20.4, nk, W ? null : sombraPescoco);
    fill(S.trunk, C.body);
    const pelo = () => {
      ellipse(-1, -11.8, 11, 2.8, C.belly);
      ellipse(-6, -21.8, 6, 1.9, C.light); ellipse(5.4, -25, 5, 2.4, C.light);
      ellipse(11, -16.6, 3, 5.6, 'rgba(18,9,4,.32)');
      line('M-9.6-19L-10.4-16.6M-7-19.4L-7.8-17M-4.2-19.4L-5-17M-1.4-20L-2.2-17.4M1.4-21L.6-18M4.2-21.8L3.4-18.4M7-21.8L6.2-18.4M-5.8-16L-6.6-14M-.2-16.4L-1-14.2M4.8-16.8L4-14.4', 'rgba(24,14,8,.45)', 0.65);   // pelo grosso
    };
    if (!W) clipped(S.trunk, pelo);
    if (W) coxasUnidas(S, g, C, g.tilt * 0.6, g.y, () => {}); else coxaCheia(S, g, C, g.tilt * 0.6, g.y, [1.6, 1.6]);   // pata numa peça só com o corpo
    head(() => {
      fill(S.bell, C.dark);
      fill(S.head, C.body);
      if (!W) clipped(S.head, () => { ellipse(1.6, -3.2, 4.4, 1.4, C.light); ellipse(11, 5.4, 3.2, 3.2, '#8a7260'); ellipse(3, 4.6, 5, 1.3, C.belly); });   // focinho largo e claro
      if (!W) { ellipse(10.9, 3.9, 0.75, 0.5, '#1b100a'); line('M8.2 5.9C9.4 6.8 10.6 7 11.6 6.6', '#2c1c12', 0.55); dot(1.9, -0.9, 0.8, '#120a05'); dot(1.7, -1.2, 0.26, a.state === 'chase' ? '#ff7a3a' : '#fff'); }
      fill(S.ear, C.body); if (!W) at(-1, -0.9, 0, () => { ctx.scale(0.6, 0.6); fill(S.ear, '#a9897a'); });
      horn(false);
    });
  });
}

// ---------- camelo selvagem (duas corcovas) ----------
const CAMEL = {
  reach: 3.6,
  hind: { x: -7.6, y: -16, foot: -0.6, up: 7.9, low: 8.8, w0: 3.6, w1: 1.45, w2: 1.05, pe: 1.5, toe: 1, unha: 2 },
  fore: { x: 6.6, y: -15.4, foot: 0.3, up: 7.4, low: 8.5, w0: 3, w1: 1.4, w2: 1.05, pe: 1.5, toe: 1, unha: 2 },
  trunk: 'M-11.6-17C-11.9-19.4-10.8-21.2-9.2-21.8C-8.2-23.8-7.4-28-5.2-28.2C-3-28.2-2.6-24-1.2-22.6C0-22 1-22.4 1.8-23.8C2.6-26 3.4-29 5.4-29C7.6-28.8 7.8-24.4 9-22.2C10.8-20.6 11.6-18 10.8-15.6C9.8-13 7-12.2 4-12.4C0-12.6-3.4-13.6-6.4-13.4C-9.8-12.6-11.4-14.8-11.6-17Z',
  tuft1: 'M-8.2-24.6C-8-27.2-7-29-5.2-29.2C-3.4-29.2-2.6-27-2.2-24.6L-2.9-25.3L-3.5-23.4L-4.4-24.8L-5.2-22.8L-6-24.7L-6.9-23.2L-7.4-25.1Z',
  tuft2: 'M2.1-25.2C2.6-28 3.6-29.8 5.4-30C7.2-30 8-27.6 8.5-25L7.8-25.7L7.1-23.8L6.2-25.2L5.4-23.2L4.5-25.1L3.6-23.7L3-25.6Z',
  neck: 'M-4.4-4C-2-1.8.8-1.2 2.8-2.8C4.8-4.8 4.4-9 4.8-13L8.6-12.2C9.2-8 10.4-2.4 8.4 1.8C6.4 5.6 2 7-1.6 5.4C-4.6 3.8-5.4-1-4.4-4Z',
  mane: 'M9.3-5C10.2-1.6 9.6 1.4 8 3.6L7.4 5.2L6.4 4.4L5.2 6L4.2 4.8C6.6 3 8.4 0 9.3-5Z',
  head: 'M-2.8-.8C-2.5-3-.4-3.7 1.6-3.1C3.6-2.5 5.4-2 7.2-1.6C9.2-1 9.5 1.4 8.2 2.6C7 3.4 5.2 2.9 3.8 2.7C1.6 3.3-.8 3.2-2 2.2C-2.9 1.4-3 .2-2.8-.8Z',
  ear: 'M-1.7-2.3C-2.9-3.1-3.6-4.4-3.4-5.8C-1.8-5.5-.6-4.2-.4-2.7Z',
  tail: 'M-11.2-18.6C-13.2-18-13.6-15-13-11.6',
};
const CAMEL_C = { body: '#c49a62', light: '#dfbd88', belly: '#a0784a', leg: '#b78c57', farLeg: '#7b5b38', hoof: '#4a3524', line: '#5a3f24', dark: '#7c5530' };

// `dress` (como no elefante): body = sobre o tronco, antes do pescoço; head = sobre a cabeça
export function drawCamel(a, W, dress) {
  const S = CAMEL, C = W || CAMEL_C, g = gait(a, S), gz = grazing(a), hit = a.attackAnim > 0 ? Math.sin(a.attackAnim / 0.3 * Math.PI) : 0;
  const nk = (g.run ? 0.42 : 0) + gz * 0.62 + hit * 0.4 + (a.walking && !g.run ? Math.sin(g.t * TAU) * 0.06 : 0), hd = (g.run ? -0.3 : 0) - gz * 0.1 + 0.06;
  const neck = fn => at(8.8, -17.6, nk, fn), head = fn => neck(() => at(6.6, -12.6, hd, fn));
  const chew = a.walking || gz ? 0 : Math.max(0, Math.sin(G.time * 3 + a.id)) * 0.5;   // ruminando
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true);
  legsOf(g, S, C, false, C.line);
  at(0, g.y, g.tilt * 0.6, () => { line(S.tail, C.line, 1.9); dot(-13, -11, 1.5, C.line); line(S.tuft1, C.line, 0.9); line(S.tuft2, C.line, 0.9); line(S.trunk, C.line, 0.95); neck(() => { line(S.mane, C.line, 0.9); line(S.neck, C.line, 0.95); }); head(() => { line(S.ear, C.line, 1); line(S.head, C.line, 0.95); }); });
  legsOf(g, S, C, false);
  at(0, g.y, g.tilt * 0.6, () => {
    line(S.tail, C.body, 1); dot(-13, -11, 1, C.dark);
    fill(S.trunk, C.body);
    coxasUnidas(CAMEL, g, C, g.tilt * 0.6, g.y, () => {});
    if (!W) clipped(S.trunk, () => {
      ellipse(-0.6, -12.6, 11, 2.6, C.belly);
      ellipse(-6.4, -24.6, 1.6, 3.6, C.light); ellipse(4, -25.2, 1.6, 3.8, C.light); ellipse(-9, -20.4, 3, 1.6, C.light);
      ellipse(-2.4, -23.6, 1.5, 3.6, 'rgba(92,58,26,.35)'); ellipse(8.2, -24, 1.5, 3.8, 'rgba(92,58,26,.35)');   // lado de sombra das corcovas
      ellipse(11, -16.4, 2.6, 4.6, 'rgba(92,58,26,.28)');
      line('M-8.6-18.6L-9.2-16.4M-5.8-19L-6.4-16.8M-3-18.8L-3.6-16.6M0-19L-.6-16.8M3-19.4L2.4-17M6-19.4L5.4-17', 'rgba(104,68,34,.45)', 0.6);
    });
    fill(S.tuft1, C.dark); fill(S.tuft2, C.dark);
    neck(() => { fill(S.mane, C.dark); fill(S.neck, C.body); if (!W) clipped(S.neck, () => { line('M5.3-11.8C5-7.6 4.8-4.4 3-2.2C1.4-.8-.6-.8-2.4-2', C.light, 1.1); line('M8.7-9C9.4-4 9.6 0 7.4 3C5.4 5.2 2 5.6-.6 4.4', 'rgba(92,58,26,.25)', 1.2); }); });
    if (dress) dress.body();   // o pano e o cavaleiro ficam por cima da raiz do pescoço
    head(() => {
      fill(S.head, C.body);
      if (!W) clipped(S.head, () => { ellipse(1.6, -3, 3.6, 1.1, C.light); ellipse(7.6, 2 + chew, 2.6, 1.6, C.light); ellipse(0.4, 3, 3, 1, C.belly); });
      if (!W) { line(`M5.8 1.5C6.8 ${1.9 + chew} 7.8 ${1.7 + chew} 8.6 1.1`, '#5a3a22', 0.5); line('M7.4-.7L8.4-.3', '#3a2414', 0.6); dot(2, -0.9, 0.72, '#180e07'); line('M1-1.5C1.6-2 2.4-2 3-1.4', '#7c5530', 0.75); if (a.state === 'chase') dot(2.1, -0.8, 0.28, '#ff7a3a'); }   // pálpebra pesada
      line('M-2-2.6L-1.4-4.4M-.8-3.2L-.2-4.8M.4-3.3L1.2-4.6', C.line, 1.5); line('M-2-2.6L-1.4-4.4M-.8-3.2L-.2-4.8M.4-3.3L1.2-4.6', C.dark, 0.9);   // topete
      fill(S.ear, C.body); if (!W) at(-0.8, -1.4, 0, () => { ctx.scale(0.55, 0.6); fill(S.ear, C.belly); });
      if (dress) dress.head();
    });
    if (dress && dress.front) dress.front();   // a arma do cavaleiro passa na frente da cabeça do bicho
  });
}

// ---------- coelho ----------
// Pequeno: anda aos saltos (o corpo estica no ar) e, parado, às vezes fica em pé para olhar.
const RABBIT = {
  body: 'M-5.8-2.4C-6.2-5.8-3.6-7.7-.6-7.2C2-6.8 4-5.6 4.4-3.6C4.6-1.8 3.2-.8 1-.7L-3.6-.6C-5-.6-5.7-1.3-5.8-2.4Z',
  haunch: 'M-5.4-1.6C-5.6-4.4-3.6-5.6-1.8-5C-.2-4.4.2-2.4-.8-1C-2-.2-5-.2-5.4-1.6Z',
  head: 'M-2.5-.3C-2.3-2.5-.2-3.3 1.5-2.7C3-2.1 4.1-.8 4.1.3C4.1 1.6 2.6 2.2.8 2.1C-1 2-2.5 1.3-2.5-.3Z',
  ear: 'M-.9-2C-2.7-4-3.5-7.2-2.9-9.4C-1.2-8.8.5-5.4.7-2.4Z',
};
const RABBIT_C = { body: '#9a7a58', light: '#bd9d76', belly: '#e8dcc4', leg: '#8a6b4b', farLeg: '#5f4831', hoof: '#6e5439', line: '#4a3421', dark: '#6b5038' };

function drawRabbit(a, W) {
  const S = RABBIT, C = W || RABBIT_C, run = a.walking && (a.state === 'flee' || a.state === 'chase'), t = G.time * (run ? 3.4 : 2) + a.id * 0.37;
  const q = t % 1, hop = a.walking ? Math.sin(q * Math.PI) : 0, y = -hop * (run ? 5.4 : 2.6), air = a.walking ? Math.sin(q * Math.PI) : 0, tilt = a.walking ? (q - 0.45) * (run ? 0.7 : 0.4) : 0;
  const up = !a.walking && Math.sin(G.time * 0.5 + a.id * 2.3) > 0.45 ? 1 : 0;   // em pé, de olho
  const sx = 1 + air * (run ? 0.18 : 0.08), body = fn => at(0, y, tilt - up * 0.5, () => { ctx.scale(sx, 2 - sx); if (up) ctx.translate(-0.8, -0.6); fn(); });
  const head = fn => body(() => at(3.6, -6, up * 0.45 + (a.walking ? -tilt * 0.6 : Math.sin(G.time * 6 + a.id) * 0.02), fn)), ears = run ? -0.75 : a.walking ? -0.35 : 0;
  const foot = (far, out) => {   // pata de trás: apoiada no chão, estica para trás no salto
    const x = -2.2 - air * (run ? 4.4 : 2.2) + (far ? 1.2 : 0), fy = y * (air > 0.2 ? 0.75 : 0) - (far ? 0.6 : 0);
    at(x, fy, air * (run ? 0.75 : 0.4), () => { const d = 'M-2.4-1.3C-.6-2 1.8-1.5 3-.5L3 0L-2.4 0Z'; if (out) line(d, C.line, 0.9); else fill(d, far ? C.farLeg : C.leg); });
  };
  const hand = (far, out) => {
    const x0 = 2.6 + (far ? 0.9 : 0), x1 = up ? 4.4 : 2.9 + air * (run ? 4 : 2) + (far ? 0.9 : 0), y0 = up ? -5.4 : -2.4 + y, y1 = up ? -3.6 : -0.3 + y * 0.9 - (far ? 0.5 : 0);
    ctx.strokeStyle = out ? C.line : far ? C.farLeg : C.leg; ctx.lineWidth = out ? 2.4 : 1.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  };
  for (const o of [true, false]) { foot(true, o); hand(true, o); }
  body(() => { dot(-5.8, -3.8, 2, C.line); line(S.body, C.line, 0.9); });
  foot(false, true); hand(false, true);   // contorno das patas de perto antes do corpo: saem de dentro dele
  head(() => { at(0.9, 0.2, ears + 0.16, () => { line(S.ear, C.line, 0.9); fill(S.ear, C.dark); }); at(0, 0, ears, () => line(S.ear, C.line, 0.9)); line(S.head, C.line, 0.9); });
  body(() => {
    dot(-5.8, -3.8, 1.55, '#fff');                                         // rabo de algodão
    fill(S.body, C.body);
    if (!W) { clipped(S.body, () => { ellipse(0.6, -0.8, 5, 1.6, C.belly); ellipse(-1.2, -7.2, 4.6, 1.5, C.light); ellipse(3.8, -2.8, 1.6, 2, C.belly); }); fill(S.haunch, C.light); clipped(S.haunch, () => ellipse(-2, -1.2, 4, 2.6, C.body)); line('M-4.6-4C-3.6-5.4-1.2-5.2-.4-3.2', C.dark, 0.45); }
  });
  foot(false); hand(false);
  head(() => {
    fill(S.head, C.body);
    if (!W) clipped(S.head, () => { ellipse(1.6, 2.2, 3, 1.1, C.belly); ellipse(0, -2.8, 2.4, 0.9, C.light); });
    dot(4, 0, 0.5, W ? '#fff' : '#b5706a');
    if (!W) { dot(1.4, -0.6, 0.72, '#150c06'); dot(1.2, -0.85, 0.24, '#fff'); }
    at(0, 0, ears, () => { fill(S.ear, C.body); if (!W) at(-0.3, -1, 0, () => { ctx.scale(0.55, 0.78); fill(S.ear, '#d8a596'); }); });
  });
}

// ---------- felinos: leão (macho com juba, fêmea sem), tigre e pantera ----------
// Corpo comprido e baixo, ombro alto, patas largas e rabo longo; a pelagem e a cabeça é que mudam.
const CAT = {
  reach: 3.4,
  hind: { x: -8.6, y: -11.2, foot: -0.7, up: 5.8, low: 6, w0: 3, w1: 1.35, w2: 1.1, toe: 1.4, pad: true },
  fore: { x: 6.8, y: -10.6, foot: 0.4, up: 5.2, low: 5.6, w0: 2.5, w1: 1.4, w2: 1.15, toe: 1.4, pad: true },
  trunk: 'M-12.4-13.4C-12.2-15.8-9.8-16.8-6.8-16.4C-3.8-16-1.2-15 1.4-15.4C3.8-15.9 5.4-17.8 7.8-17.4C10.6-16.8 11.8-13.8 11-10.6C10.3-7.7 8-6.4 5.4-6.4C2-6.6-2-7.9-5-8.6C-6.8-6.6-9.8-6.4-11.4-8.6C-12.4-10-12.6-11.8-12.4-13.4Z',
  neck: 'M-4.6-2.8C-2-4.6 1-5.6 3.8-5.4L6.6.4C5.6 3.4 2.6 5.6-.6 5.4C-3.4 4.2-5 .4-4.6-2.8Z',
  head: 'M-4.2-.6C-4.3-3.6-2-5.1.6-4.7C2.5-4.4 3.5-3.3 4.2-2.1C5.8-2 7-1.1 7.2.2C7.4 1.8 6.4 3 4.6 3.2C3 4.1.4 4.5-1.6 3.7C-3.6 2.9-4.2 1.2-4.2-.6Z',
  jaw: 'M.6 2.6L6.6 2.2C6.2 4 3.6 5 .8 4.6Z',
  ear: 'M-2.7-3.3C-3.5-4.9-3.1-6.4-1.9-6.6C-.6-6.6.2-5.4.1-3.9Z',
  tail: 'M0 0C-3.2.4-5 3-5.4 6C-5.7 8.4-7.2 9.8-9.4 8.8',
  mane: 'M-1.6-7.4C.4-8.4 2.6-7.4 3.4-5.4L2.2-4.4C1.6-2.6 1.6-.4 2 1.6C2.4 3.4 3 4.4 3.2 5.8L1.6 6.2L1.8 8.4L-.4 8L-1 10.6L-2.8 9.2L-4.4 11L-5.4 8.6L-7.6 9L-7.6 6.4L-9.8 5.6L-8.8 3.2L-10.6 1.4L-9 -.6L-9.8-3L-7.6-3.8L-7.2-6.2L-4.8-6L-3.6-8Z',
};
const LION_C = { body: '#cf9f58', light: '#e6c283', belly: '#f0dcb2', leg: '#c4924c', farLeg: '#86612f', hoof: '#6b4a24', line: '#5c3d1b', dark: '#6a3f1c' };
const TIGER_C = { body: '#d9812f', light: '#eda052', belly: '#f8ead0', leg: '#d07a2c', farLeg: '#8a4e1c', hoof: '#5c3416', line: '#4a2710', dark: '#24150d' };
const PANTHER_C = { body: '#2f3038', light: '#50525e', belly: '#23242b', leg: '#2a2b33', farLeg: '#191a20', hoof: '#101116', line: '#0b0c10', dark: '#1a1b21' };
// Leopardo do Egito (Casa das Feras egípcia): a mesma fera da pantera, de pelo dourado e rosetas abertas
const LEOPARD_C = { body: '#dba94a', light: '#efc878', belly: '#f6e7c4', leg: '#cf9b40', farLeg: '#8d6426', hoof: '#5c3c17', line: '#4a2d10', dark: '#2a1a0c' };
const ROSETTES = [[-10, -13.2], [-8.6, -15.4], [-7.2, -12], [-6, -14.6], [-4.4, -10.6], [-3.6, -13.6], [-1.6, -11.8], [-0.8, -14.2], [1.4, -12.8], [2, -9.6], [3.8, -15], [4.4, -11.6], [6.4, -13.6], [6.8, -10], [8.6, -15.6], [9.4, -12.2], [-9.4, -10], [-2.6, -9]];
const rosette = (x, y, r) => { ctx.fillStyle = 'rgba(160,98,32,.75)'; ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = LEOPARD_C.dark; ctx.lineWidth = 0.55; for (const [a, b] of [[0.2, 1.7], [2.3, 3.8], [4.3, 5.7]]) { ctx.beginPath(); ctx.arc(x, y, r, a, b); ctx.stroke(); } };
// Listra que afina: sai de (x, y0) com largura w e termina em ponta
function stripe(x, y0, y1, w, bend) {
  const m = (y0 + y1) / 2;
  ctx.beginPath(); ctx.moveTo(x - w, y0); ctx.quadraticCurveTo(x - w * 0.6 + bend, m, x + bend * 0.6, y1); ctx.quadraticCurveTo(x + w * 0.6 + bend, m, x + w, y0); ctx.fill();
}
const STRIPES = [[-10.4, -17, -10.6, 0.8, -1], [-8, -17.4, -11.6, 0.75, -0.9], [-5.6, -17, -10.8, 0.75, -0.6], [-3.2, -16.6, -11.4, 0.7, -0.5], [-0.8, -16.2, -10.2, 0.75, 0], [1.6, -16.4, -11.2, 0.7, 0.4], [4, -17.4, -10.6, 0.75, 0.7], [6.4, -18.4, -11.4, 0.8, 0.8], [8.8, -18, -10.6, 0.7, 0.9]];
const UNDER = [[-9.2, -7, -10, 0.55, -0.4], [-2, -6.8, -10, 0.5, 0.2], [2.8, -5.8, -9.4, 0.55, 0.3], [7.6, -5.8, -9.2, 0.55, 0.4]];

// Pescoço que continua o lombo: nasce no dorso, desce até a cabeça e volta pela garganta ao peito.
// Vai por baixo do tronco, então não aparece emenda nem calombo, e a armadura fica por cima dele.
function lombo(origem, giro, dorso, alto, topo, garganta, peito, franja) {   // franja: pontas de pelo no peito, no referencial do pescoço
  const c = Math.cos(giro), sn = Math.sin(giro), r = ([x, y]) => [origem[0] + x * c - y * sn, origem[1] + x * sn + y * c], T = r(topo), G2 = r(garganta), f = v => v.toFixed(2);
  return `M${dorso[0]} ${dorso[1]}C${alto[0]} ${alto[1]} ${f(T[0] - 3)} ${f(T[1] - 0.4)} ${f(T[0])} ${f(T[1])}L${f(G2[0])} ${f(G2[1])}${franja ? franja.map(p => { const q = r(p); return `L${f(q[0])} ${f(q[1])}`; }).join('') + `L${peito[0]} ${peito[1]}` : `C${f(G2[0] - 2)} ${f(G2[1] + 2)} ${peito[0] + 2} ${peito[1]} ${peito[0]} ${peito[1]}`}L${dorso[0]} ${peito[1]}Z`;
}
// Traça (contorno) ou pinta esse pescoço; as sombras continuam no referencial do pescoço
function pintaLombo(d, cor, ox, oy, giro, sombras) {
  ctx.fillStyle = cor; ctx.fill(new Path2D(d));
  if (sombras) { ctx.save(); ctx.clip(new Path2D(d)); at(ox, oy, giro, sombras); ctx.restore(); }
}
const contornaLombo = (d, cor, w) => { ctx.strokeStyle = cor; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(new Path2D(d)); };

export const isLioness = a => a.type === 'lion' && a.id % 2 === 0;
// Fera exausta (a.down, js/feras.js): deitada sobre as patas, cabeça baixa, respirando fundo
function lieDown(a, g, by) {
  g.y += by; g.bob += by + Math.sin(G.time * 3 + a.id) * 0.35; g.feet = [[4.4, 0], [5.6, 0], [3, 0], [6.6, 0]];
}
export function drawCat(a, W, kind, dress) {
  const S = CAT, C = W || COLOR[kind], male = kind === 'lion' && a.id % 2 === 1, g = gait(a, S), chase = a.state === 'chase';
  const snap = a.attackAnim > 0 ? 0.55 : chase ? 0.26 : 0, hunt = !a.walking && !chase && kind !== 'lion' && a.state !== 'tame' ? 1 : 0;   // tigre e pantera parados: agachados, de tocaia
  if (a.down) lieDown(a, g, 5.2);
  else if (hunt) { g.y += 2.2; g.bob += 2.2; g.feet = [[3, 0], [2.8, 0], [1.6, 0], [3.8, 0]]; }
  const low = a.down ? 0.55 : g.run ? 0.2 : a.walking ? 0.14 : hunt * 0.3, neck = fn => at(8.4, -13.8, low, fn), head = fn => neck(() => at(5, -2.6, -low * 0.8 + (a.walking ? 0 : Math.sin(G.time * 0.6 + a.id) * 0.05), fn));
  const liso = kind !== 'lion', dorso = liso ? lombo([8.4, -13.8], low, [1.5, -14.6], [5.5, -18], [4.6, -3.9], [5, 2.4], [5, -8]) : null;   // o leão fica como estava: a juba cobre
  const sombraPescoco = () => { ellipse(3.4, 4.6, 4.4, 2.8, C.belly); ellipse(-0.6, -4.8, 4.4, 1.6, C.light); if (kind === 'tiger') { ctx.fillStyle = C.dark; stripe(-2.4, -5.4, 1.6, 0.75, 0.6); stripe(0.4, -6, 2.4, 0.75, 0.7); } };
  const sway = Math.sin(G.time * (hunt ? 2.6 : 1.5) + a.id), tail = fn => at(-11.6, -14, g.run ? 0.75 + Math.sin(g.t * TAU) * 0.18 : hunt * 0.45 + sway * 0.12, fn);
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true);
  at(0, g.y, g.tilt, () => tail(() => {
    line(S.tail, C.line, 2.9); line(S.tail, C.body, 1.9);
    if (kind === 'lion') { ellipse(-9.4, 8.7, 2, 1.5, C.line); ellipse(-9.4, 8.7, 1.5, 1.05, C.dark); }
    else if (kind === 'tiger' && !W) { line('M-3.4 1.2L-2.6 2.6M-5.6 3.8L-3.9 4.2M-6.2 6.6L-4.6 6.8', C.dark, 0.9); line('M-6.6 8.6C-7.4 9.2-8.4 9.2-9.4 8.8', C.dark, 1.8); }
  }));
  legsOf(g, S, C, false, C.line);
  at(0, g.y, g.tilt, () => {
    line(S.trunk, C.line, 0.95); if (liso) contornaLombo(dorso, C.line, 0.95); else neck(() => line(S.neck, C.line, 0.95));
    head(() => { if (male) line(S.mane, C.line, 1.1); at(2.6, -0.2, 0.12, () => line(S.ear, C.line, 1)); line(S.ear, C.line, 1.1); at(0.6, 2.4, snap, () => { ctx.translate(-0.6, -2.4); line(S.jaw, C.line, 1); }); line(S.head, C.line, 0.95); });
  });
  legsOf(g, S, C, false);
  at(0, g.y, g.tilt, () => {
    if (liso) pintaLombo(dorso, C.body, 8.4, -13.8, low, W ? null : sombraPescoco);
    fill(S.trunk, C.body);
    const pelo = () => {
      ellipse(0, -6.6, 11, 2.6, C.belly);
      ellipse(-6.4, -16.8, 6.4, 1.9, C.light); ellipse(6.8, -17.2, 4.6, 2.2, C.light);
      ellipse(-8.6, -11, 3.2, 3.6, kind === 'panther' ? 'rgba(96,100,120,.28)' : 'rgba(255,236,190,.18)');   // músculo da coxa e do ombro
      ellipse(7, -12, 2.8, 3.8, kind === 'panther' ? 'rgba(96,100,120,.28)' : 'rgba(255,236,190,.18)');
      if (kind === 'tiger') { ctx.fillStyle = C.dark; for (const s of STRIPES) stripe(...s); for (const s of UNDER) stripe(...s); }
      if (kind === 'panther') { ctx.strokeStyle = 'rgba(112,116,138,.4)'; ctx.lineWidth = 0.45; for (const [x, y] of [[-9, -13.6], [-6.4, -14.4], [-6, -11.8], [-3.4, -13.4], [-0.6, -13.6], [-2, -11], [1.8, -12.6], [4.4, -14.6], [4.2, -11], [7.6, -14.8], [1, -9.6]]) { ctx.beginPath(); ctx.arc(x, y, 0.75, 0.3, 5); ctx.stroke(); } }   // rosetas que só aparecem na luz
      if (kind === 'leopard') for (const [x, y] of ROSETTES) rosette(x, y, 0.95);
      if (kind === 'lion') line('M-9.6-9.8C-8.4-8.6-6.8-8.4-5.6-9M4-9.4C4.6-8 6-7.4 7.4-7.6', 'rgba(110,70,26,.4)', 0.6);
    };
    if (!W) clipped(S.trunk, pelo);
    if (!a.down) coxasUnidas(S, g, C, g.tilt, g.y, () => { if (!W) pelo(); });   // pata numa peça só com o corpo
    if (kind === 'tiger' && !W) at(0, -g.y, 0, () => { for (const i of [2, 3]) {   // listras nas pernas de perto
      const L = i === 2 ? S.hind : S.fore, [fx, fy] = g.feet[i], x = L.x + L.foot + fx * 0.6;
      if (!g.run) line(`M${x - 1.3} ${fy - 4.6}L${x + 0.6} ${fy - 4.2}M${x - 1.5} ${fy - 6.4}L${x + 0.8} ${fy - 6}`, C.dark, 0.7);
    } });
    if (dress?.body) dress.body();
    neck(() => {
      if (!liso) { fill(S.neck, C.body); if (!W) clipped(S.neck, sombraPescoco); }
      if (dress?.neck && !liso) dress.neck();
    });
    head(() => {
      if (male) {
        fill(S.mane, C.dark);
        if (!W) { clipped(S.mane, () => { ellipse(-1, -1, 6.4, 6.6, '#8f5a28'); line('M-3-6.4L-5.6-7M-5.4-3.6L-8.8-3.4M-6-.4L-9.8.6M-5.8 2.6L-8.6 5M-4 4.8L-5.4 8.6M-1.6 5.6L-2 9.4M.4 5L.8 7.8', '#b9803e', 0.7); }); line('M-6.8-4.8C-8-2-8 2-6.2 5.2C-4.8 7.4-3 8.4-1.4 8.6', 'rgba(46,24,8,.45)', 0.6); }
      }
      at(2.6, -0.2, 0.12, () => fill(S.ear, C.dark));                   // orelha de lá
      if (snap) {
        at(0.6, 2.4, snap, () => { ctx.translate(-0.6, -2.4); fill(S.jaw, W ? '#fff' : C.belly); });
        if (!W) { fill(`M2 2.3L6.8 1.9L${snap > 0.4 ? '5.4 5' : '6 3.4'}Z`, '#7c1f1e'); line('M6.2 2L6 3.5M4.8 2.3L4.7 3.2', '#fff', 0.65); }
      }
      fill(S.head, C.body);
      if (!W) clipped(S.head, () => {
        ellipse(5, 2.6, 3.4, 1.9, kind === 'panther' ? '#3d3f4a' : C.belly); ellipse(-0.6, -4.6, 3.4, 1.3, C.light);   // focinho claro
        if (kind !== 'panther') { ellipse(2.2, -2.1, 1.3, 0.7, C.belly); ellipse(-1.8, 3.6, 2.6, 1.3, C.belly); }
        if (kind === 'tiger') { ctx.fillStyle = C.dark; stripe(-0.8, -5.4, -2.6, 0.45, 0.2); stripe(0.8, -5.4, -3, 0.4, 0.2); line('M-4.4-1.4L-1.9-.7M-4.4.6L-1.6.9M-3.8 2.5L-1.2 2.3', C.dark, 0.7); }
        if (kind === 'leopard') for (const [x, y] of [[-2.8, -2.6], [-0.4, -3.2], [1.8, -3.4], [-2.6, 0.6], [-1, 2.2], [-0.4, -1.2]]) rosette(x, y, 0.55);
        line('M4 1.9C5 2.3 6.2 2.2 7 1.7', kind === 'panther' ? '#0b0c10' : C.dark, 0.45);
      });
      fill('M6-.9C6.8-1 7.4-.5 7.3.2C6.8.6 6.2.4 6-.1Z', W ? '#fff' : kind === 'panther' ? '#0a0a0d' : '#7a3a30');     // nariz
      if (!W) { ellipse(2.3, -1, 0.95, 0.62, '#140c08'); dot(2.45, -1.05, 0.46, chase ? '#ffb01f' : kind === 'panther' ? '#b9e04a' : '#e6b43c'); line('M3 .9L4.6.7', 'rgba(20,12,8,.3)', 0.35); }
      fill(S.ear, C.body); if (!W) at(-0.6, -1.5, 0, () => { ctx.scale(0.58, 0.62); fill(S.ear, kind === 'panther' ? '#4a3c40' : '#7a4c34'); });
      if (dress?.head && !liso) dress.head();
    });
    if (liso) { if (dress?.neck) neck(() => dress.neck()); if (dress?.head) head(() => dress.head()); }   // coleira por cima da cabeça
  });
}

// ---------- urso-pardo ----------
const BEAR = {
  reach: 2.8,
  hind: { x: -7.6, y: -10, foot: -0.6, up: 5.2, low: 5.4, w0: 3.8, w1: 2.2, w2: 1.6, toe: 1.7, pad: true },
  fore: { x: 6.4, y: -10, foot: 0.4, up: 5, low: 5.4, w0: 3.4, w1: 2.1, w2: 1.6, toe: 1.7, pad: true },
  trunk: 'M-12.4-12.6C-12.8-16.6-10-19.2-6.4-19.4C-3.4-19.6-1.2-18.8 1.4-19.8C4-21 7-21.6 9.2-19.8C11.6-17.8 12.4-13.8 11.4-10.4C10.4-7 7.6-5.6 4-5.7C.6-5.8-3-6.2-6-5.8C-9.6-5.6-12-8.2-12.4-12.6Z',
  neck: 'M-5-4C-2.4-5.6 1-5.4 4-4.2L6.2 1.8C4.8 5.2 1.6 6.8-1.6 6.6C-4.4 4.8-5.6-.6-5-4Z',
  head: 'M-4.2-1C-4-4.2-1.6-5.7 1.2-5.1C3.2-4.6 4-3 5.2-2.2C7.2-1.9 9-1.2 9.3.1C9.6 1.8 8.6 2.9 7 3C4.8 3.2 3 4.5.6 4.6C-2.4 4.5-4.4 2-4.2-1Z',
  jaw: 'M1.4 2.8L8 2.4C7.4 4.2 4.4 5.4 1.6 5Z',
  ear: 'M-3-3.6C-4.1-5.2-3.6-6.9-2.1-7C-.6-7.1.3-5.6 0-4.1Z',
};
const BEAR_C = { body: '#77492a', light: '#a06c40', belly: '#50301c', leg: '#5d3821', farLeg: '#3b2314', hoof: '#d9c7a4', line: '#331c0f', dark: '#4a2b18' };

export function drawBear(a, W, dress) {
  const S = BEAR, C = W || BEAR_C, g = gait(a, S), gz = grazing(a), hit = a.attackAnim > 0 ? Math.sin(a.attackAnim / 0.3 * Math.PI) : 0, snap = hit ? 0.5 : a.state === 'chase' ? 0.24 : 0;
  // golpe: ergue a frente do corpo e desce a pata
  const up = fn => hit ? at(-7.6, -9.6, -0.42 * hit, () => { ctx.translate(7.6, 9.6); fn(); }) : fn();
  if (a.down) lieDown(a, g, 4.6);
  if (hit) { g.feet[1] = [4 + 3 * hit, -5 * hit]; g.feet[3] = [5 + 4 * hit, -8 * hit]; }
  const limbs = (far, out) => { legsOf(g, S, C, far, out, 0); up(() => legsOf(g, S, C, far, out, 1)); };
  const low = a.down ? 0.5 : (g.run ? 0.24 : 0.12) + gz * 0.55, neck = fn => at(8.8, -15.8, low, fn), head = fn => neck(() => at(5, -1, gz * 0.3 - low * 0.3, fn));
  const body = fn => up(() => at(0, g.y, g.tilt * 0.8, fn));
  const dorso = lombo([8.8, -15.8], low, [1, -18], [5.5, -22.2], [3.6, -4.6], [5, 2.6], [5, -9]);
  const sombraPescoco = () => { ellipse(-0.6, -4.8, 4.6, 1.8, C.light); line('M-2.4-2L-3 .8M.4-2.6L-.2.4M3-2.4L2.6.4M-.8 2L-1.2 4.4M1.8 2L1.4 4.2', 'rgba(44,22,10,.5)', 0.7); };
  limbs(true, C.line); limbs(true); limbs(false, C.line);
  body(() => {
    dot(-12.2, -14, 1.9, C.line); line(S.trunk, C.line, 1); contornaLombo(dorso, C.line, 1);
    head(() => { at(2.8, 0, 0.12, () => line(S.ear, C.line, 1)); line(S.ear, C.line, 1.1); at(1.4, 2.6, snap, () => { ctx.translate(-1.4, -2.6); line(S.jaw, C.line, 1); }); line(S.head, C.line, 1); });
  });
  limbs(false);
  body(() => {
    dot(-12.2, -14, 1.45, C.dark);
    pintaLombo(dorso, C.body, 8.8, -15.8, low, W ? null : sombraPescoco);
    fill(S.trunk, C.body);
    const pelo = () => {
      ellipse(0, -5.8, 11.4, 2.8, C.belly);
      ellipse(-6, -19.4, 6, 2.4, C.light); ellipse(6, -21, 5.4, 3, C.light);
      ellipse(11.6, -12.6, 2.6, 5.6, 'rgba(30,14,6,.3)');
      line('M-10-15L-10.8-12.4M-7.4-16L-8.2-13.4M-4.6-16.2L-5.4-13.6M-1.8-16L-2.6-13.4M1-16.6L.2-13.8M3.8-17.4L3-14.4M6.6-17.4L5.8-14.4M-8.8-11.4L-9.6-9M-5.8-11.6L-6.6-9.2M-2.8-11.4L-3.6-9M.2-11.6L-.6-9.2M3.2-12L2.4-9.4M6.2-12L5.4-9.4', 'rgba(44,22,10,.5)', 0.7);   // pelo
      line('M-8.6-17.4L-9.4-15.4M-3.2-17.8L-4-15.8M2.4-18.4L1.6-16.2M5.2-19.6L4.4-17.2', 'rgba(206,154,104,.55)', 0.6);
    };
    if (!W) clipped(S.trunk, pelo);
    if (!a.down && !hit) coxasUnidas(S, g, C, g.tilt * 0.8, g.y, () => { if (!W) pelo(); });   // pata numa peça só com o corpo
    head(() => {
      at(2.8, 0, 0.12, () => fill(S.ear, C.dark));
      if (snap) {
        at(1.4, 2.6, snap, () => { ctx.translate(-1.4, -2.6); fill(S.jaw, C.dark); });
        if (!W) { fill(`M2.8 2.6L8.2 2.2L${snap > 0.4 ? '6.8 5.4' : '7.4 3.8'}Z`, '#7c1f1e'); line('M7.4 2.3L7.2 3.7M5.8 2.6L5.7 3.6', '#fff', 0.65); }
      }
      fill(S.head, C.body);
      if (!W) clipped(S.head, () => { ellipse(7, 1.4, 3.8, 2.3, '#b98d62'); ellipse(-0.4, -5, 3.6, 1.3, C.light); ellipse(-1.4, 4.2, 3.4, 1.4, C.belly); line('M5.2 2C6.4 2.5 7.6 2.4 8.8 1.8', C.dark, 0.5); });
      ellipse(8.5, -0.5, 1.05, 0.8, W ? '#fff' : '#17100c');
      if (!W) { dot(2.7, -1.5, 0.7, '#120a05'); dot(2.9, -1.7, 0.24, a.state === 'chase' ? '#ff7a3a' : '#fff'); }
      fill(S.ear, C.body); if (!W) at(-0.7, -1.7, 0, () => { ctx.scale(0.56, 0.6); fill(S.ear, C.dark); });
    });
    // adereços passam por cima da cabeça e do corpo
    if (dress?.body) dress.body();
    neck(() => { if (dress?.neck) dress.neck(); });
    if (dress?.head) head(() => dress.head());
  });
}

// ---------- búfalo (bisão): corcova alta, capa escura na frente, cabeça baixa ----------
const BUFFALO = {
  reach: 2.8,
  hind: { x: -8.6, y: -12.6, foot: -0.6, up: 6.2, low: 6.8, w0: 2.9, w1: 1.25, w2: 0.95, toe: 0.6, casco: true },
  fore: { x: 6.4, y: -11, foot: 0.3, up: 5.4, low: 6, w0: 2.7, w1: 1.3, w2: 0.95, toe: 0.6, casco: true },
  trunk: 'M-12.8-14C-13-16.8-10.8-18.2-7.8-18.4C-4.8-18.8-2.8-21-.2-23.4C2.8-25.8 7.4-26 10-23.2C12.2-20.6 12.6-15.8 11.2-12.2C9.8-9 6.6-7.8 3.2-8C-.8-8.2-4-9.6-7-10C-9.4-9-12.2-10-12.8-14Z',
  coat: 'M-2.8-21.4C0-24.8 3.8-26.8 7.6-25.6C11.6-24 13.4-18.4 12.6-13L11.6-9.4L10.2-5.8L9-7.8L7.6-4.6L6.2-7L4.8-4.8L3.6-7.4L1.8-6.2L.8-9.2L-1.2-9.4L-.8-12.2L-2.8-13.4L-1.8-16L-3.8-17.6L-2.4-19.2Z',
  head: 'M-4.4-4.4C-2.4-6.8 1.4-7 3.8-5.2C6.2-3.2 7.6 0 8.2 3.2C8.6 5.8 7.2 7.3 5 7.3C2.6 7.3.4 6-1.6 4.6C-4.2 2.8-5.4-2-4.4-4.4Z',
  beard: 'M-1.4 3.8L-.6 7.4L.4 8.2L1 11L2.2 9.2L3.2 10.8L4 8.2L5 7Z',
  wool: 'M-5.4-3.4C-5.4-7.2-1.2-9 2-7.6C4.6-6.4 5.4-4 4.6-1.8L3.4-3L2.6-.4L1.2-2.2L.2 .8L-1.2-1.2L-2.4 1.4L-3.6-.4L-5 .8Z',
  horn: 'M-.4-6.2C1.4-6.4 2.6-7 2.8-8.4C3-9.6 2.6-10.6 1.8-11.4C4-11.4 5.6-9.8 5.6-7.6C5.6-5 3.2-3.4 .4-3.6Z',
  ear: 'M-1.8-3.4C-3.2-5.4-5.6-5.8-7.4-4.6C-6.2-2.6-3.8-1.6-1.6-1.6Z',
  tail: 'M-12.2-16C-14-15.6-14.4-12.8-13.8-9.6',
};
const BUFFALO_C = { body: '#80573a', light: '#a67a52', belly: '#5a3b26', leg: '#46301f', farLeg: '#2d1e13', hoof: '#14100c', line: '#2a190e', dark: '#432a1a' };

export function drawBuffalo(a, W, dress) {
  const S = BUFFALO, C = W || BUFFALO_C, g = gait(a, S), gz = grazing(a), hit = a.attackAnim > 0 ? Math.sin(a.attackAnim / 0.3 * Math.PI) : 0;
  const rot = (g.run ? 0.3 : 0.05) + gz * 0.42 + (a.attackAnim > 0 ? 0.35 - hit * 0.8 : 0) + (a.walking && !g.run ? Math.sin(g.t * TAU * 2) * 0.03 : 0);
  const head = fn => at(11.2, -14.6 + gz * 2.4, rot, fn);
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true); legsOf(g, S, C, false, C.line);
  const body = fn => at(0, g.y, g.tilt * 0.7, fn);
  body(() => { line(S.tail, C.line, 1.8); ellipse(-13.8, -8.6, 1.3, 2, C.line); line(S.trunk, C.line, 1); });
  legsOf(g, S, C, false);
  body(() => {
    line(S.tail, C.body, 0.95); ellipse(-13.8, -8.6, 0.85, 1.55, C.dark);
    line(S.coat, C.line, 0.9); head(() => { line(S.beard, C.line, 0.9); line(S.head, C.line, 1); line(S.wool, C.line, 0.9); });
    fill(S.trunk, C.body);
    const pelo = () => {
      ellipse(-3, -9, 10, 2.3, C.belly); ellipse(-8, -18.8, 5.4, 2, C.light);
      ellipse(-3.4, -14.4, 2.2, 5.6, 'rgba(34,18,8,.22)');
      line('M-10.6-15.4L-11.2-13.2M-8.2-15.8L-8.8-13.4M-5.8-16L-6.4-13.4M-9.4-12.6L-10-11M-6.6-12.6L-7.2-10.8', 'rgba(50,28,14,.45)', 0.6);
    };
    if (!W) clipped(S.trunk, pelo);
    coxasUnidas(S, g, C, g.tilt * 0.7, g.y, () => { if (!W) pelo(); });   // pata numa peça só com o corpo
    fill(S.coat, C.dark);
    if (!W) clipped(S.coat, () => {
      ellipse(3.6, -25.4, 6.4, 2.6, '#6e4a2e');                         // luz na corcova
      line('M-.6-20.6L-1.4-17.4M1.8-21.8L1-18.4M4.4-22.4L3.6-18.8M7-22.2L6.2-18.6M9.4-20.8L8.8-17.4M0-16L-.8-13M2.6-17L1.8-13.6M5.4-17.2L4.6-13.6M8-16.4L7.2-13M2-11.8L1.4-9M4.8-12L4.2-8.6M7.6-11.4L7-8M10-12L9.4-8.6', '#5d3e27', 0.9);
      line('M.6-19.6L-.2-16.6M5.8-20.2L5-17M3.8-14.6L3-11.6M9-14.4L8.4-11.4', 'rgba(20,10,4,.5)', 0.8);
      ellipse(12, -15, 2.6, 6, 'rgba(14,7,3,.4)');
    });
    if (dress) dress.body();
    head(() => {
      fill(S.beard, W ? '#fff' : '#24160d');
      fill(S.head, W ? '#fff' : '#4d3321');
      if (!W) clipped(S.head, () => { ellipse(6.8, 5.4, 2.8, 2.8, '#2b1d15'); ellipse(4.8, -2.6, 2, 3.2, '#6b4a32'); });
      if (!W) { ellipse(7.4, 4, 0.6, 0.45, '#0c0705'); line('M4.6 6C5.6 6.5 6.8 6.4 7.8 5.8', '#150c07', 0.45); }
      at(3, -2.2, 0, () => { ctx.scale(0.82, 0.82); line(S.horn, C.line, 0.95); fill(S.horn, W ? '#fff' : '#8d7f63'); });   // chifre de lá, por trás do topete
      fill(S.wool, W ? '#fff' : '#34200f'); if (!W) clipped(S.wool, () => { ellipse(-0.6, -7.8, 4.4, 1.7, '#62422a'); line('M-3.4-5L-3.8-1.6M-1-5.6L-1.2-2M1.4-5.4L1.4-2.6M3.2-4.6L3.4-2.4', '#523622', 0.7); });
      line(S.ear, C.line, 0.9); fill(S.ear, W ? '#fff' : C.body); if (!W) clipped(S.ear, () => { ellipse(-4.8, -3.4, 2, 0.9, '#2a190e'); });   // orelha na frente do topete
      line(S.horn, C.line, 0.95); fill(S.horn, W ? '#fff' : '#d8caa4'); if (!W) clipped(S.horn, () => { ellipse(2.4, -11.2, 2.4, 1.6, '#3a3028'); ellipse(1.4, -4, 3.4, 1.1, '#a8966f'); });
      if (!W) { dot(3.9, -0.2, 0.75, '#0e0704'); dot(4.1, -0.4, 0.27, a.state === 'chase' ? '#ff7a3a' : '#f3e4c4'); }
      if (dress?.head) dress.head();
    });
  });
}

// ---------- boi do Nilo: o do carro de bois do Egito (sem corcova nem juba; chifres em lira) ----------
const OX = { ...BUFFALO,
  trunk: 'M-12.6-14.2C-13-17.6-10.4-19.2-7-18.8C-3-18.4 1-19 5-20.8C8.8-21.8 11.6-19.6 12.2-16C12.6-12 10.6-8.8 7-8.4C3-8-1-9.6-4.4-9.8C-7.6-9.6-11.6-9.8-12.6-14.2Z',
  neck: 'M6.6-20C10-21.6 13-18.6 15-15.6L13.6-9.8C11.4-9 8.6-9.6 7-11Z',
  head: 'M-3.6-4.2C-1.6-6.2 1.6-6 3.4-4.4C5.6-2.4 6.8.4 7.4 3C7.8 5.2 6.4 6.4 4.4 6.2C2.4 6 .6 5-1 3.6C-3.4 1.6-4.6-1.8-3.6-4.2Z',
  horn: 'M-.6-5.6C1.8-7 3.4-8.8 3-11.2C2.8-12.8 1.8-13.8.8-14.2C3.6-14.6 5.6-12.4 5.4-10C5.2-7.2 3-5.2.8-4.2Z',
};
const OX_C = { body: '#e3cfa9', light: '#f6ead0', belly: '#c3a77c', leg: '#cdb58a', farLeg: '#8f7854', hoof: '#3a2c1e', line: '#4a3421', dark: '#8a5a34' };
export function drawNileOx(a, W, dress) {
  const S = OX, C = W || OX_C, g = gait(a, S), rot = 0.12 + (a.walking ? Math.sin(g.t * TAU * 2) * 0.04 : 0);
  const head = fn => at(13.4, -14.4, rot, fn), body = fn => at(0, g.y, g.tilt * 0.7, fn);
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true); legsOf(g, S, C, false, C.line);
  body(() => { line(S.tail, C.line, 1.8); ellipse(-13.8, -8.6, 1.3, 2, C.line); line(S.trunk, C.line, 1); line(S.neck, C.line, 1); });
  legsOf(g, S, C, false);
  body(() => {
    line(S.tail, C.body, 0.95); ellipse(-13.8, -8.6, 0.85, 1.55, C.dark);
    head(() => { line(S.head, C.line, 1); });
    fill(S.neck, C.body); fill(S.trunk, C.body);
    const malhas = () => { ellipse(-2, -8.6, 10, 2.6, C.belly); ellipse(-6, -18.4, 6, 2, C.light); ellipse(2.4, -16.4, 3.6, 2.8, C.dark); ellipse(5.2, -13.6, 2.2, 1.8, C.dark); ellipse(-9.4, -12.6, 2.4, 2.2, C.dark); };
    if (!W) clipped(S.trunk, malhas);
    coxasUnidas(S, g, C, g.tilt * 0.7, g.y, () => { if (!W) malhas(); });
    if (dress) dress.body();
    head(() => {
      at(-2.6, -0.4, -0.35, () => { ctx.scale(0.86, 0.86); line(S.horn, C.line, 0.95); fill(S.horn, W ? '#fff' : '#9a8a6c'); });   // chifre de lá
      fill(S.head, C.body);
      if (!W) clipped(S.head, () => { ellipse(6.6, 5, 2.8, 2.6, '#8a6a52'); ellipse(1, -3.4, 2.4, 2.6, C.dark); });
      line(S.horn, C.line, 1); fill(S.horn, W ? '#fff' : '#efe2c0'); if (!W) clipped(S.horn, () => ellipse(2, -14, 2.6, 1.8, '#4a3a2a'));
      line(S.ear, C.line, 0.9); fill(S.ear, W ? '#fff' : C.body);
      if (!W) { dot(3.2, -0.6, 0.75, '#1a0f07'); dot(6.4, 3.6, 0.55, '#2a190e'); line('M4 5C5 5.5 6 5.4 6.8 4.8', '#3a2414', 0.45); }
      if (dress?.head) dress.head();
    });
  });
}

// ---------- burro do Nilo: o do carro de burro do Egito (orelhas compridas, crina curta, risca da cruz) ----------
const DONKEY = { ...BUFFALO,
  hind: { x: -7.4, y: -13, foot: -0.6, up: 6.4, low: 7.2, w0: 2.5, w1: 0.95, w2: 0.75, toe: 0.5, casco: true },
  fore: { x: 6, y: -12.4, foot: 0.3, up: 6, low: 6.8, w0: 2.1, w1: 0.95, w2: 0.75, toe: 0.5, casco: true },
  trunk: 'M-10.8-15.2C-10.8-18.4-8.6-19.8-5.6-19.2C-2-18.4 2-18.4 5.4-19.8C8.6-20.6 10.6-18.2 10.6-15C10.6-11.8 8.6-10.2 5.6-10.2C2-10-2-11-4.6-11C-7.6-10.8-10.6-11.6-10.8-15.2Z',
  neck: 'M4.8-18.6L10.2-25.4L13.4-24L12-18.4L10-12.6C8.2-12 6.4-13 5.4-14.4Z',
  mane: 'M4.6-19L9.8-26.6L11-25.2L6.6-18.4Z',
  head: 'M-2.4-3C-.6-4.8 2-4.4 3.4-2.8L7 1.8C8.2 3.4 7.4 5.4 5.4 5.4C3.6 5.4 2.4 4.4 1.4 3L-1.6 1.6C-3.2.4-3.4-1.6-2.4-3Z',
  ear: 'M-1.4-3.4C-3.4-6.4-3.6-9.6-2.6-12C-.8-10.4.6-7 .8-4Z',
  tail: 'M-10.4-17C-12.4-16.4-12.8-13.6-12.4-10.6',
};
const DONKEY_C = { body: '#9b9288', light: '#bcb3a6', belly: '#e6dccb', leg: '#857c72', farLeg: '#575049', hoof: '#2e241b', line: '#35291f', dark: '#4f4237' };
export function drawNileDonkey(a, W, dress) {
  const S = DONKEY, C = W || DONKEY_C, g = gait(a, S), nod = a.walking ? Math.sin(g.t * TAU * 2) * 0.05 : 0;
  const head = fn => at(11.6, -23.4, 0.14 + nod, fn), body = fn => at(0, g.y, g.tilt * 0.7, fn);
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true); legsOf(g, S, C, false, C.line);
  body(() => { line(S.tail, C.line, 1.7); ellipse(-12.4, -9.6, 1.4, 2.4, C.line); line(S.trunk, C.line, 1); line(S.neck, C.line, 1); line(S.mane, C.line, 0.9); });
  legsOf(g, S, C, false);
  body(() => {
    line(S.tail, C.body, 0.9); ellipse(-12.4, -9.6, 0.95, 2, C.dark);
    head(() => { line(S.head, C.line, 1); });
    fill(S.mane, C.dark); fill(S.neck, C.body); fill(S.trunk, C.body);
    const pelo = () => { ellipse(-1, -10.2, 9, 2.4, C.belly); ellipse(-5, -18.8, 4.6, 1.6, C.light); };
    if (!W) clipped(S.trunk, pelo);
    coxasUnidas(S, g, C, g.tilt * 0.7, g.y, () => { if (!W) pelo(); });
    if (!W) line('M6.2-18.4C7.4-16 7.4-14 6.6-12', C.dark, 1);   // risca da cruz
    if (dress) dress.body();
    head(() => {
      at(2.2, 0.4, 0.3, () => { line(S.ear, C.line, 0.95); fill(S.ear, W ? '#fff' : '#77706a'); });   // orelha de lá
      fill(S.head, C.body);
      if (!W) clipped(S.head, () => ellipse(6.2, 4, 2.8, 2.6, C.belly));
      line(S.ear, C.line, 0.95); fill(S.ear, W ? '#fff' : C.body);
      if (!W) { at(-0.4, -1.4, 0, () => { ctx.scale(0.55, 0.75); fill(S.ear, '#4f4237'); }); dot(1.4, -0.6, 0.7, '#140d07'); dot(5.6, 3.4, 0.5, '#2a190e'); line('M3.6 4.4C4.6 5 5.6 4.9 6.4 4.3', '#3a2414', 0.45); }
      if (dress?.head) dress.head();
    });
  });
}

// ---------- elefante (asiático): testa alta, dorso arqueado, tromba que não para ----------
const ELEPHANT = {
  reach: 2.6,
  hind: { x: -8.2, y: -13.4, foot: 0, up: 6.6, low: 7, w0: 4.2, w1: 2.9, w2: 2.6, toe: 0.5, unha: true },
  fore: { x: 6.4, y: -13.4, foot: 0.2, up: 6.6, low: 7, w0: 3.9, w1: 2.8, w2: 2.6, toe: 0.5, unha: true },
  trunk: 'M-12.8-15C-13.2-19.4-10.8-22.6-6.6-23.8C-2-25 3-24.8 7-22.8C10.4-21 11.6-17 11-13.4C10.2-9.8 7.4-8.7 4-8.7C.6-8.7-4-8.3-7.4-8.9C-10.8-9.5-12.5-11.6-12.8-15Z',
  head: 'M-4.6-3C-4.6-6.4-2.4-8.8.4-8.6C2-8.4 2.8-7.4 3.8-6.6C5.6-5.6 6.4-3.4 6.5-1C6.6 1.4 6.2 3.2 5.2 4.6C3.4 6.2.4 6-1.6 4.6C-4 2.8-4.8.2-4.6-3Z',
  ear: 'M-.8-5C-3.6-6.8-7-5.6-7.8-2.4C-8.4.8-7.2 4.8-5 6.8C-4 7.4-3.4 6-2.6 4.8C-1.4 3.4-.6 1.8-.2-.2C.2-2.2.2-3.8-.8-5Z',
  tusk: 'M2.8 4C4.6 6.8 7.8 7.6 11.2 5.4C9.8 8.8 4.8 9.6 1.8 5.8Z',
  tail: 'M-12.4-18.6C-14.2-17.6-14.4-13.6-13.6-10',
};
const ELEPHANT_C = { body: '#8b8680', light: '#aea89f', belly: '#6a6560', leg: '#7c7771', farLeg: '#514d49', hoof: '#cfc5b2', farHoof: '#8d867a', line: '#35312e', dark: '#5d5854' };

// Tromba: curva de 4 pontos que afina; `rings` = rugas
function snout(p, C, out, W) {
  const L = [], R = [], n = 12;
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t, q = k => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k], d = k => 3 * u * u * (p[1][k] - p[0][k]) + 6 * u * t * (p[2][k] - p[1][k]) + 3 * t * t * (p[3][k] - p[2][k]);
    const m = Math.hypot(d(0), d(1)) || 1, w = 2.7 - 1.75 * t, nx = -d(1) / m * w, ny = d(0) / m * w;
    L.push([q(0) + nx, q(1) + ny]); R.push([q(0) - nx, q(1) - ny]);
  }
  ctx.beginPath(); [...L, ...R.reverse()].forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
  if (out) { ctx.strokeStyle = C.line; ctx.lineWidth = 0.9; ctx.lineJoin = 'round'; ctx.stroke(); return; }
  ctx.fillStyle = C.body; ctx.fill(); if (W) return;
  R.reverse(); ctx.strokeStyle = 'rgba(40,36,33,.4)'; ctx.lineWidth = 0.4; ctx.beginPath();
  for (let i = 3; i < n; i++) { ctx.moveTo(...L[i]); ctx.lineTo((L[i][0] + R[i][0]) / 2, (L[i][1] + R[i][1]) / 2 + 0.3); }
  ctx.stroke();
}
// `dress` veste o elefante do time (units-art.js): body = entre o tronco e a cabeça; head = sobre a testa; ivory = nas presas
// Coxa cheia (perna fina em corpo alto): larga no quadril, afina até a junta, sem contorno sobre o tronco,
// e passa do tom do corpo ao da perna, para a pata nascer do bicho em vez de parecer espetada por baixo.
function coxaCheia(S, g, C, giro, sobe, larg, desce = 0, so = [2, 3]) {   // so: quais pernas (2 = trás)   // desce: começa a cor mais baixo, para não apagar faixa do flanco
  ctx.save(); ctx.rotate(-giro); ctx.translate(0, -sobe);
  const m = new DOMMatrix().translate(0, sobe).rotate(giro * 180 / Math.PI), fora = new Path2D(); fora.rect(-60, -60, 120, 120); fora.addPath(new Path2D(S.trunk), m);
  const formas = so.map(i => {
    const hind = i === 2, L = hind ? S.hind : S.fore, [fx, fy] = g.feet[i], hx = L.x, hy = L.y + g.bob, x = L.x + L.foot + fx, bend = hind ? 1 : -1;
    const dx = x - hx, dy = fy - hy, d = Math.min(L.up + L.low - 0.05, Math.hypot(dx, dy)) || 1, k = (L.up * L.up - L.low * L.low + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L.up * L.up - k * k));
    const jx = hx + dx / d * k - dy / d * h * bend, jy = hy + dy / d * k + dx / d * h * bend, A = L.w0 * larg[hind ? 0 : 1], w = L.w1, p = new Path2D();
    p.moveTo(hx - A, hy - 2); p.quadraticCurveTo(hx - A * 0.2, hy - 5, hx + A, hy - 2); p.bezierCurveTo(hx + A * 0.8, hy + 1.2, jx + w, jy - 3.4, jx + w, jy);
    p.quadraticCurveTo(jx, jy + w * 1.1, jx - w, jy); p.bezierCurveTo(jx - w, jy - 3.4, hx - A * 0.8, hy + 1.2, hx - A, hy - 2); p.closePath();
    const lados = new Path2D(); lados.moveTo(hx + A, hy - 2); lados.bezierCurveTo(hx + A * 0.8, hy + 1.2, jx + w, jy - 3.4, jx + w, jy); lados.moveTo(hx - A, hy - 2); lados.bezierCurveTo(hx - A * 0.8, hy + 1.2, jx - w, jy - 3.4, jx - w, jy);
    return { p, lados, hy, jy };
  });
  ctx.save(); ctx.clip(fora, 'evenodd'); ctx.strokeStyle = C.line; ctx.lineWidth = 0.8; ctx.lineJoin = 'round'; for (const f of formas) ctx.stroke(f.lados); if (so.length > 1) legsOf(g, S, C, false, C.line); ctx.restore();
  if (so.length > 1) legsOf(g, S, C, false);
  for (const f of formas) {
    const y0 = f.hy - 4 + desce * 3.6, gr = ctx.createLinearGradient(0, y0, 0, f.jy + 1), at3 = y => Math.max(0, Math.min(1, (y - y0) / (f.jy + 1 - y0)));
    gr.addColorStop(0, C.body + '00'); gr.addColorStop(at3(f.hy - 0.5 + desce * 2), C.body); gr.addColorStop(at3(f.hy + 3), C.body); gr.addColorStop(1, C.leg);
    ctx.fillStyle = gr; ctx.fill(f.p);
  }
  ctx.restore();
}
// Coxas de perto numa peça só com o corpo: o contorno do tronco não atravessa a pata (mesma ideia do cavalo).
function coxasUnidas(S, g, C, giro, sobe, sombras) {
  ctx.save(); ctx.rotate(-giro); ctx.translate(0, -sobe);
  const m = new DOMMatrix().translate(0, sobe).rotate(giro * 180 / Math.PI), T = new Path2D(S.trunk), fora = new Path2D(), dentro = new Path2D();
  fora.rect(-60, -60, 120, 120); fora.addPath(T, m); dentro.addPath(T, m);
  ctx.save(); ctx.clip(fora, 'evenodd'); legsOf(g, S, C, false, C.line); ctx.restore();
  legsOf(g, S, C, false);
  ctx.clip(dentro);
  for (const i of [2, 3]) {
    const L = i % 2 ? S.fore : S.hind, [fx, fy] = g.feet[i];
    ctx.save(); leg(L.x, L.y + g.bob, L.x + L.foot + fx, fy, i % 2 ? -1 : 1, L, C.body, C.hoof, 'forma'); ctx.clip();
    at(0, sobe, giro, () => { fill(S.trunk, C.body); clipped(S.trunk, sombras); }); ctx.restore();
  }
  ctx.restore();
}
export function drawElephant(a, W, dress) {
  const S = ELEPHANT, C = W || ELEPHANT_C, g = gait(a, S), hit = a.attackAnim > 0 ? Math.sin(a.attackAnim / 0.3 * Math.PI) : 0, mad = a.state === 'chase' || a.mad ? 1 : 0;
  const sw = Math.sin(a.phase ?? G.time * 1.3 + a.id), flap = 1 - 0.13 * (1 + Math.sin(a.phase !== undefined ? a.phase * 2 : G.time * (g.run ? 7 : 2.1) + a.id)) + mad * 0.12, eat = grazing(a);
  const head = fn => at(10.2, -19.4, (g.run ? 0.1 : 0) - hit * 0.32 + (a.walking ? Math.sin(g.t * TAU) * 0.03 : 0), fn);
  // solta → leva comida à boca → erguida no ataque
  const P = [[4.4, 0.6], [8.8 + sw * 0.4, 6], [6 + sw * 1.2, 12.4], [8.6 + sw * 1.6, 15.6]], E = [[4.4, 0.6], [10, 7], [9, 14], [4.4, 8.4]], U = [[4.4, 0.6], [12, 4], [14.4, -3], [11, -7.6]];
  const k = Math.max(hit, mad * 0.45), T = P.map((p, i) => [0, 1].map(j => (p[j] * (1 - eat) + E[i][j] * eat) * (1 - k) + U[i][j] * k));
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true); legsOf(g, S, C, false, C.line);
  const body = fn => at(0, g.y * 0.6, g.tilt * 0.45, fn);
  body(() => { line(S.tail, C.line, 1.7); ellipse(-13.5, -9, 1.1, 1.9, C.line); line(S.trunk, C.line, 0.9); });
  legsOf(g, S, C, false);
  body(() => {
    line(S.tail, C.body, 0.9); ellipse(-13.5, -9, 0.7, 1.45, '#2d2926');
    fill(S.trunk, C.body);
    const sombras = () => { if (W) return;
      ellipse(-0.6, -8.8, 12, 2.8, C.belly); ellipse(-3, -24.4, 9.4, 2.6, C.light);
      ellipse(-9, -14.6, 3.4, 5, 'rgba(210,204,194,.16)'); ellipse(10.4, -15, 3.4, 7, 'rgba(30,26,24,.3)');
    };
    clipped(S.trunk, sombras);
    coxasUnidas(ELEPHANT, g, C, g.tilt * 0.45, g.y * 0.6, () => { if (W) return; ellipse(-3, -24.4, 9.4, 2.6, C.light); ellipse(-9, -14.6, 3.4, 5, 'rgba(210,204,194,.16)'); });
    if (!W) clipped(S.trunk, () => {
      line('M-11-18.4C-10.4-17-10.4-15.6-11-14M-5.4-13.4C-4.8-12.2-4.8-11.2-5.4-10M-2.4-20C-1.4-17-1.4-14.4-2.2-12M1-20.4C1.8-18 1.8-15.6 1.2-13.4M4.2-14.4C4.8-13 4.8-11.6 4.2-10.4M-6.8-20.4C-6.2-19-6.2-17.6-6.8-16.4', 'rgba(50,45,42,.38)', 0.5);   // dobras da pele
    });
    if (dress) dress.body();
    head(() => {
      snout(T, C, true); line(S.tusk, C.line, 0.9); line(S.head, C.line, 0.9);
      at(1.4, 0.2, 0, () => fill(S.tusk, W ? '#fff' : '#cbbd9a'));         // presa de lá
      snout(T, C, false, W);
      fill(S.head, C.body);
      if (!W) clipped(S.head, () => { ellipse(0.6, -8, 4.4, 1.9, C.light); ellipse(1, 5.4, 4.6, 1.8, C.belly); ellipse(4.6, -2.8, 1.8, 2.6, 'rgba(190,184,174,.25)'); line('M5-.6L6.6-1M4.6.8L6.4.7', 'rgba(40,36,33,.4)', 0.4); });
      fill(S.tusk, W ? '#fff' : '#f3ead0'); if (dress && dress.ivory) dress.ivory();
      if (dress && dress.head) dress.head();
      if (!W) { ellipse(2.8, -1.6, 1.1, 0.85, 'rgba(40,36,33,.35)'); dot(2.9, -1.6, 0.6, '#120d0a'); dot(3.05, -1.75, 0.2, mad ? '#ff7a3a' : '#fff'); }
      at(-1.2, 0, 0, () => { ctx.scale(flap, 1); line(S.ear, C.line, 0.95); fill(S.ear, C.dark === '#eee' ? C.dark : '#7d7873'); if (!W) clipped(S.ear, () => { ellipse(-6.6, 3.4, 2.4, 5, 'rgba(196,150,138,.4)'); ellipse(-3, -5.4, 3.6, 1.3, C.light); line('M-1.4-1.6C-3.6-1.4-5.4 0-6.4 2M-1.6.6C-3 1.4-4.2 2.8-4.8 4.6', 'rgba(50,45,42,.35)', 0.45); }); });
    });
  });
}

// ---------- javali jovem: listrado, sem presas ----------
const PIGLET = {
  reach: 2.2,
  hind: { x: -5.8, y: -7.6, foot: -0.5, up: 4, low: 4.5, w0: 2.5, w1: 1.15, w2: 0.85, toe: 0.4, casco: true },
  fore: { x: 4.2, y: -7.2, foot: 0.3, up: 3.8, low: 4.1, w0: 2.1, w1: 1.1, w2: 0.85, toe: 0.4, casco: true },
  trunk: 'M-9.4-8.8C-9.6-12.4-6.6-14.6-3-14.9C.8-15.2 4.4-15 6.8-13.4C9-11.6 9.6-8.4 8.4-6C7-3.9 3.6-3.4.4-3.4C-3.4-3.3-9-3.6-9.4-8.8Z',
  head: 'M-3.8-3.4C-1.8-6 1.8-5.6 3.8-3.6C5.2-2.2 7-1.2 8.2 0C9.2 1.1 9 3.1 7.8 3.6C5.6 4.4 3.4 5.2 1 5C-2 4.8-4.8 1-3.8-3.4Z',
  ear: 'M-1.8-3.8C-3.6-5.4-4-7.8-3.2-9.4C-1.2-8.8.9-6.8 1-4.4Z',
  tail: 'M-9-10.4C-10.8-11-11.6-9.6-10.8-8.6C-10.2-8-9.8-8.8-10.4-9.4',
};
const PIGLET_C = { body: '#a87245', light: '#c8945f', belly: '#d9b78a', leg: '#8a5b37', farLeg: '#5b3b23', hoof: '#2a1a10', line: '#4a2d18', dark: '#6b4427' };

function drawPiglet(a, W) {
  const S = PIGLET, C = W || PIGLET_C, g = gait(a, S), gz = grazing(a), head = fn => at(7.2, -10.2, (g.run ? 0.02 : 0.1) + gz * 0.42, fn), flap = g.run ? Math.sin(g.t * TAU) * 0.25 : 0;
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true); legsOf(g, S, C, false, C.line);
  at(0, g.y, g.tilt, () => { line(S.tail, C.line, 1.3); line(S.trunk, C.line, 1); head(() => { line(S.head, C.line, 1); line(S.ear, C.line, 1.1); }); });
  legsOf(g, S, C, false);
  at(0, g.y, g.tilt, () => {
    fill(S.trunk, C.body);
    const pelo = () => {
      ellipse(-0.6, -3.6, 9, 2, C.belly);
      line('M-9.6-11.6C-5-14.4 1.6-14.8 8.4-12.6', C.dark, 1.5);
      line('M-10-9.4C-5-12.4 2-12.8 9.4-10.4M-10-6.8C-5-9 2-9.4 9-7.6', '#f0d9ab', 1.15);   // listras claras ao longo do corpo
      line('M-10-8.1C-5-10.7 2-11.1 9.4-9', C.dark, 1.1);
      ellipse(9.4, -8, 2, 4.4, 'rgba(60,32,12,.25)');
    };
    if (!W) clipped(S.trunk, pelo);
    coxasUnidas(S, g, C, g.tilt, g.y, () => { if (!W) pelo(); });   // pata numa peça só com o corpo
    head(() => {
      fill(S.head, C.body);
      if (!W) clipped(S.head, () => { ellipse(0.4, -4.8, 4, 1.4, C.light); ellipse(2.4, 4.8, 5.4, 1.4, C.belly); line('M-3.4.8C-1.6 1.8.6 1.6 2 .8', '#f0d9ab', 0.8); });
      at(8.2, 1.9, 0.12, () => { ellipse(0, 0, 0.95, 1.65, W ? '#fff' : '#c98a80'); if (!W) { dot(0.15, -0.6, 0.3, '#5a2f28'); dot(0.15, 0.6, 0.3, '#5a2f28'); } });
      if (!W) { dot(2.9, -1.2, 0.95, '#120a05'); dot(2.6, -1.55, 0.34, '#fff'); }
      at(-1, -4, flap, () => { ctx.translate(1, 4); fill(S.ear, C.dark); if (!W) at(-0.7, -1.5, 0, () => { ctx.scale(0.58, 0.62); fill(S.ear, '#d49d7e'); }); });
    });
  });
}

// ---------- ovelha ----------
const SHEEP = {
  reach: 2,
  hind: { x: -6, y: -7.4, foot: -0.4, up: 3.8, low: 4.2, w0: 1.8, w1: 0.95, w2: 0.75, toe: 0.4, casco: true },
  fore: { x: 4.4, y: -7.2, foot: 0.3, up: 3.7, low: 4, w0: 1.6, w1: 0.9, w2: 0.75, toe: 0.4, casco: true },
  trunk: 'M-9.6-6.4C-11.6-7-12-9.6-10.4-10.6C-11.6-12.6-9.6-15-7.6-14.2C-7-16.4-4-16.8-2.8-15.2C-1.6-17-1.2-17 .6-16.6C2-16.4 2.6-15.8 2.8-14.8C4.8-16 7.6-14.8 7.4-12.6C9.4-12 9.6-9.4 8.2-8.4C8.4-6.4 6.4-5 4.6-5.8C3.4-4.2 1-4.2 0-5.4C-1.4-4-3.8-4.2-4.8-5.6C-6.4-4.4-9-4.8-9.6-6.4Z',
  curls: 'M-8.6-11.4C-7.8-12.6-6.2-12.2-6-11M-4.4-13.4C-3.6-14.6-2-14.2-1.8-13M.4-13.2C1.2-14.4 2.8-14 3-12.8M-7.4-8C-6.6-9.2-5-8.8-4.8-7.6M-3-9.8C-2.2-11-.6-10.6-.4-9.4M1.4-9C2.2-10.2 3.8-9.8 4-8.6M5-11.2C5.6-12.2 6.8-11.8 7-10.8M-1.4-6.8C-.8-7.8.6-7.6.8-6.6',
  head: 'M-2.6-2C-1.4-3.6 1-3.4 2.4-2.2C3.8-1 5.2.5 5.9 1.8C6.4 3 5.4 3.9 4.2 3.8C2.6 3.8.4 3.4-1 2.4C-2.6 1.2-3.2-.8-2.6-2Z',
  cap: 'M-3.8-.4C-5-1.8-4.2-3.8-2.8-3.8C-2.4-5.4-.2-5.6.6-4.4C2.2-4.6 2.8-2.8 1.8-2C1.2-1.2.2-1.4-.4-.8C-1.2.4-3 .8-3.8-.4Z',
  ear: 'M-.8-1.8C-2.4-2.2-4.4-1.4-5.2.4C-3.6 1.2-1.4.6-.2-.8Z',
  horn: 'M-.6-2.8C-3-4.8-5.6-2.6-4.8 0C-4.2 2-1.6 2.2-1.2.4C-1-.6-2-1.2-2.8-.8',
  tail: 'M-9.8-11C-11.8-10.8-12.4-8.6-11.8-6.6C-10.4-6.8-9.6-8.2-9.4-9.6Z',
};
const SHEEP_C = { body: '#e6dcc4', light: '#f9f3e2', belly: '#b9ac8f', leg: '#5a4a3e', farLeg: '#3a2f28', hoof: '#1c1512', line: '#5d4f3f', dark: '#4e4037' };

export function drawSheep(a, W, dress) {
  const S = SHEEP, C = W || SHEEP_C, g = gait(a, S), gz = grazing(a), ram = a.id % 4 === 0;
  const head = fn => at(7.6 - gz * 0.6, -11.6 + gz * 5.4, (g.run ? -0.1 : 0.12) + gz * 0.62 + (a.walking ? Math.sin(g.t * TAU) * 0.05 : gz * Math.sin(G.time * 5 + a.id) * 0.05), fn);
  const body = fn => at(0, g.y, g.tilt, fn);
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true); legsOf(g, S, C, false, C.line);
  body(() => { line(S.tail, C.line, 1); line(S.trunk, C.line, 1); });
  legsOf(g, S, C, false);
  body(() => {
    fill(S.tail, C.body); fill(S.trunk, C.body);
    const pelo = () => {
      ellipse(-1, -5, 11, 2.7, C.belly); ellipse(8.4, -8.6, 2.4, 4.2, 'rgba(96,80,56,.28)');
      ellipse(-3, -15.6, 8, 2.8, C.light); ellipse(-7.4, -12.6, 2.6, 1.6, C.light); ellipse(4.6, -14, 2.6, 1.2, C.light);
      line(S.curls, 'rgba(128,110,80,.55)', 0.65);                          // cachos da lã
    };
    if (!W) clipped(S.trunk, pelo);
    coxasUnidas(S, g, C, g.tilt, g.y, () => { if (!W) pelo(); });   // pata numa peça só com o corpo
    if (dress && dress.body) dress.body();
    head(() => {
      line(S.ear, C.line, 1); line(S.head, C.line, 0.9); line(S.cap, C.line, 0.9);
      fill(S.head, W ? '#fff' : C.dark);
      if (!W) { clipped(S.head, () => { ellipse(1.6, -2.6, 3, 0.9, '#6d5c50'); ellipse(5, 2.8, 1.9, 1.3, '#6d5c50'); }); line('M5.4 1.8L5 2.2', '#17100c', 0.6); dot(1.7, -0.5, 0.72, '#f1e2b8'); dot(1.9, -0.5, 0.42, '#120b07'); }
      fill(S.cap, C.body); if (!W) clipped(S.cap, () => { ellipse(-1, -4.2, 2.6, 1, C.light); line('M-3-1.6C-2.6-2.4-1.6-2.4-1.4-1.6M-.6-2.8C-.2-3.4.8-3.2.8-2.6', 'rgba(128,110,80,.55)', 0.5); });
      fill(S.ear, W ? '#fff' : C.dark); if (!W) at(-1, 0, 0, () => { ctx.scale(0.6, 0.55); fill(S.ear, '#a57d6c'); });
      if (ram) { line(S.horn, C.line, 2.5); line(S.horn, W ? '#fff' : '#c9b083', 1.6); if (!W) line('M-2.4-4.4L-2-3.2M-4.4-3.2L-3.4-2.4M-5.2-.8L-4-.8M-4.2 1.4L-3.4.4', 'rgba(92,70,40,.7)', 0.45); }
      if (dress && dress.head) dress.head();
    });
  });
}

// ---------- cabra (cabra-montesa: chifre em arco e barbicha) ----------
const GOAT = {
  reach: 2.6,
  lift: 0.6,
  hind: { x: -6.6, y: -10.6, foot: -0.5, up: 5, low: 6, w0: 2, w1: 0.85, w2: 0.6, toe: 0.4, casco: true },
  fore: { x: 5.2, y: -10, foot: 0.3, up: 4.8, low: 5.5, w0: 1.6, w1: 0.8, w2: 0.6, toe: 0.4, casco: true },
  trunk: 'M-9.8-12.4C-10-14.8-7.6-16-4.6-15.6C-1.6-15.2 1.2-15.4 3.8-16.2C6.6-17 8.8-15.8 9-13C9.2-10.2 7.8-8 5.4-7.4C2-6.8-1.4-6.8-4.4-7.8C-6.2-7.2-9-7.4-9.6-9.8Z',
  neck: 'M-3-1.6C-1.4-3.6 0-6 .8-8.8L4.8-7.4C4.8-4 4.6-.8 3.2 2.4C2 4.4-1 4-2.2 2Z',
  head: 'M-2.4-1.4C-1.6-3.2.8-3.3 2.3-2.3C3.9-1.1 5.5.1 6.8 1.2C7.6 2 7.1 3.1 6 3.1C4.2 3.2 2.4 3 .9 2.4C-.9 1.8-2.9.4-2.4-1.4Z',
  beard: 'M2 2.4C1.8 4.4 2.4 6.2 3.4 7.6C4.6 6 5 4.4 4.8 2.8Z',
  horn: 'M-.9-.4C-1-3.6-3-7-7.4-8.6C-4-9.2.8-6.4 1.7-1Z',
  ear: 'M-.6-1.4C-2.4-2.2-4.4-1.8-5.6-.5C-4.2.2-2 .5-.3-.3Z',
  tail: 'M-9-13.8C-10.8-14.6-11.9-16.6-11.4-18.2C-9.8-17.8-8.2-16.2-8-14.4Z',
};
const GOAT_C = { body: '#9c8468', light: '#c0a888', belly: '#e4d8c0', leg: '#4b3b2f', farLeg: '#2f251e', hoof: '#15100c', line: '#3f3023', dark: '#4a392c' };

export function drawGoat(a, W, dress) {
  const S = GOAT, C = W || GOAT_C, g = gait(a, S), gz = grazing(a);
  const nk = (g.run ? 0.3 : 0.1) + gz * 1.45 + (a.walking && !g.run ? Math.sin(g.t * TAU * 2) * 0.05 : 0), hd = g.run ? -0.2 : 0.1 - gz * 0.55;
  const neck = fn => at(6.4, -13.2, nk, fn), head = fn => neck(() => at(2.9, -8.4, hd, fn)), body = fn => at(0, g.y, g.tilt, fn);
  const horn = far => at(far ? 1.1 : 0, -2.1, far ? 0.16 : 0, () => { line(S.horn, C.line, 0.95); fill(S.horn, W ? '#fff' : far ? '#6d5c45' : '#a08a66'); if (!W && !far) line('M-1.2-2.6L.8-3.2M-2.1-4.4L-.2-5.6M-3.6-6.2L-1.9-7.4M-5.2-7.6L-4.2-8.4', '#5c4b35', 0.55); });
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true);
  body(() => head(() => horn(true)));
  legsOf(g, S, C, false, C.line);
  body(() => { line(S.tail, C.line, 1); line(S.trunk, C.line, 0.9); neck(() => line(S.neck, C.line, 0.9)); });
  legsOf(g, S, C, false);
  body(() => {
    fill(S.tail, C.dark); fill(S.trunk, C.body);
    const pelo = () => {
      ellipse(-0.4, -7, 9.4, 2.2, C.belly); ellipse(-2, -14.4, 8, 1.8, C.light);
      line('M-10-14.6C-7-16.4-3-15.9 0-15.6C3-15.8 6-17 9-15.4', C.dark, 1.3);   // risca escura do lombo
      line('M-7.6-9.4C-4-8.8 2-8.8 7-9.4', C.dark, 0.9);
      line('M7.6-15.4C6.4-13 6.2-10.4 6.8-8', C.dark, 1.2);                       // faixa da espádua
      line('M-7.4-12.4L-8-10.8M-5-12.4L-5.6-10.6M-2.4-12.2L-3-10.4M.2-12.4L-.4-10.6M2.8-12.8L2.2-11', 'rgba(70,52,34,.45)', 0.55);
    };
    if (!W) clipped(S.trunk, pelo);
    coxasUnidas(S, g, C, g.tilt, g.y, () => { if (!W) pelo(); });   // pata numa peça só com o corpo
    neck(() => { fill(S.neck, C.body); if (!W) clipped(S.neck, () => { ellipse(4.6, -2.6, 1.5, 6, C.belly); line('M.6-9C-.4-6-1.6-3.4-3.4-1.6', C.dark, 1); }); });
    if (dress && dress.body) dress.body();
    head(() => {
      line(S.beard, C.line, 0.9); line(S.ear, C.line, 0.9); line(S.head, C.line, 0.9);
      fill(S.beard, W ? '#fff' : C.dark); fill(S.head, C.body);
      if (!W) { clipped(S.head, () => { ellipse(5.8, 2.4, 2, 1.2, C.belly); line('M.4-2.8L5.8 1', C.light, 1); line('M1.2.4L4.6 1.8', C.dark, 0.8); }); dot(6.6, 1.7, 0.55, '#1b120c'); dot(1.7, -0.6, 0.75, '#e8c25a'); line('M1.2-.6L2.2-.6', '#160d07', 0.55); }
      horn(false);
      fill(S.ear, C.body); if (!W) at(-1, -0.4, 0, () => { ctx.scale(0.62, 0.5); fill(S.ear, '#c79a86'); });
      if (dress && dress.head) dress.head();
    });
  });
}

// ---------- crocodilo ----------
// Na água só o dorso e a cabeça passam da linha d'água; de tocaia, quase só os olhos (ver `wetOf`).
const CROC = {
  reach: 2,
  lift: 2.8,
  hind: { x: -6.2, y: -5.8, foot: -1.8, up: 3.9, low: 3.6, w0: 2.1, w1: 1.3, w2: 0.95, toe: 1.9, pad: true },
  fore: { x: 6, y: -5.7, foot: 1.6, up: 3.6, low: 3.4, w0: 1.8, w1: 1.2, w2: 0.9, toe: 1.9, pad: true },
  trunk: 'M-10-5C-7.4-7.8-2.6-8.5 2-8C6-7.7 9.4-7.4 11.2-6C12-4.4 11.2-2.4 9.4-1.8C5.4-.9-3-.7-8-1.6C-10.6-2.2-11-3.8-10-5Z',
  tail: 'M2.4-3C-1-3.3-6.6-2.7-11-.8C-13.6.4-15.8 1.8-17.4 3.1C-15.6 3.4-13.4 3.2-11 2.9C-6.4 2.7-1.4 3 2 2.2Z',
  fin: 'M.4-3L-.6-4.7L-2-3.1L-3.2-4.9L-4.6-2.8L-6-4.5L-7.2-2.2L-8.8-3.8L-9.8-1.3L-11.4-2.5L-12.2-.2L-13.8-1L-14.4 1.1L-15.6.9L-16.4 2.4L-10 2L0-1Z',
  scute: 'M-9.4-5.2L-8.6-7.7L-7.2-6.7L-6-8.9L-4.6-7.4L-3.4-9.5L-2-7.8L-.8-9.7L.8-7.8L2-9.5L3.6-7.7L4.8-9L6.4-7.3L7.6-8.4L9-6.8L9.4-5.4Z',
  head: 'M-3.2-1.8C-2.4-3.4-.6-3.8 1-3.4C1.6-4.7 3.4-4.8 4.2-3.4C6.4-2.5 9.4-1.8 12-1.6C12.9-2.5 14.6-2.3 15-1.1C15.3 0 14.6.8 13.6.8L2.4 1.3C-.2 1.6-3.6 1-3.2-1.8Z',
  jaw: 'M-2.6.4C0 .9 8 .6 14 .6C14.7 1.2 14 2.1 13 2.1C9 2.7 4 3.4.4 3C-1.8 2.7-3.2 1.6-2.6.4Z',
};
const CROC_C = { body: '#69783f', light: '#93a25c', belly: '#d2c88f', leg: '#586736', farLeg: '#37421f', hoof: '#d9d0a4', line: '#262d16', dark: '#46532a' };
const wetOf = a => !a.dry && G.tile?.[tileIndex(Math.floor(a.x), Math.floor(a.y))] === 1;   // está na água?

const CROC_ALPHA_C = { body: '#2b2e30', light: '#565c5e', belly: '#8d8775', leg: '#222527', farLeg: '#141617', hoof: '#cfc8ae', line: '#08090a', dark: '#16181a' };

// Domado (Egito): manta e colar largo na cor do time, debrum dourado; o crocodilo leva o brinco de ouro dos de Sobek
const OURO = '#e8b93c', OURO_ESC = '#8a6216';
const enfeite = (d, cor, w = 0.7) => { line(d, OURO_ESC, w + 0.7); fill(d, cor); line(d, OURO, w); };
function drawCroc(a, W, pal = CROC_C, sulco = '38,46,20') {
  const S = CROC, C = W || pal, g = gait(a, S), wet = wetOf(a), hit = a.attackAnim > 0 ? Math.sin(a.attackAnim / 0.3 * Math.PI) : 0;
  const lurk = wet && !a.walking && a.state !== 'chase', deep = wet ? (lurk ? 4.6 : 2.4) : 0, open = hit ? 0.62 * hit + 0.1 : a.state === 'chase' ? 0.26 : 0;
  const sway = Math.sin(a.walking ? g.t * TAU : G.time * 0.8 + a.id), t = G.time + a.id;
  const body = fn => at(0, deep + (wet ? 0 : g.y), 0, fn), tail = fn => at(-9, -4.2, sway * (a.walking ? 0.1 : 0.03), () => { ctx.scale(1 - 0.05 * sway, 1); fn(); });
  const head = fn => at(11, -4, -hit * 0.24 - (open ? 0.05 : 0), fn);
  if (wet) {   // sombra debaixo d'água, linha d'água e anéis; o resto do corpo é cortado nela
    ellipse(-1, 1.2, 21, 4.4, 'rgba(8,38,52,.4)');
    ctx.strokeStyle = 'rgba(222,243,248,.5)'; ctx.lineWidth = 0.7;
    for (const k of [0, 0.5]) { const q = (t * (a.walking ? 1.3 : 0.4) + k) % 1; ctx.globalAlpha = (1 - q) * 0.8; ctx.beginPath(); ctx.ellipse(0, 0.6, 17 + q * 9, 3.6 + q * 3, 0, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.save(); ctx.beginPath(); ctx.rect(-40, -40, 80, 40.4); ctx.clip();
  } else { legsOf(g, S, C, true, C.line); legsOf(g, S, C, true); legsOf(g, S, C, false, C.line); }
  const inteiro = !!a.dress;
  const boca = fn => at(-1.6, 0.8, open, () => { ctx.translate(1.6, -0.8); fn(); });
  body(() => {
    tail(() => { line(S.fin, C.line, 0.7); line(S.tail, C.line, 0.9); }); line(S.scute, C.line, 0.7); line(S.trunk, C.line, 0.9);
    if (inteiro) head(() => { boca(() => line(S.jaw, C.line, 0.9)); line(S.head, C.line, 0.9); });
  });
  if (!wet) legsOf(g, S, C, false);
  body(() => {
    tail(() => { fill(S.fin, C.dark); fill(S.tail, C.body); if (!W) clipped(S.tail, () => { ellipse(-6, 3.4, 12, 1.3, C.belly); line('M-1-3L-1.4 2.4M-3.6-3L-4 2.4M-6.2-2.6L-6.6 2.4M-8.8-1.8L-9 2.4M-11.4-.8L-11.4 2.6', `rgba(${sulco},.45)`, 0.8); }); });
    fill(S.scute, C.dark); fill(S.trunk, C.body);
    if (!W) clipped(S.trunk, () => {
      ellipse(0, -1, 11.4, 1.7, C.belly); ellipse(-0.6, -7.4, 9.6, 1.5, C.light);
      line('M-8-5.6L-7.4-3M-5.4-6.2L-4.8-3M-2.8-6.4L-2.2-3M-.2-6.4L.4-3M2.4-6.4L3-3M5-6.2L5.6-3M7.6-5.8L8-3.2', `rgba(${sulco},.42)`, 0.8);   // placas do couro
      line('M-9-4.4L9.6-4.6', `rgba(${sulco},.25)`, 0.5);
    });
    if (a.dress && !W) {   // xairel comprido, acompanhando o dorso da anca até a nuca (sem corte atravessado)
      const pano = 'M-12.4-3.6C-8.6-7.2-3.4-8.4 2-8.2C6-8 9.4-7.4 12-6L11.6-3.8C8-5.2 4.4-5.6 1-5.4C-3.6-5.2-8-4.4-12-2.2Z';
      const barra = 'M11.6-3.8C8-5.2 4.4-5.6 1-5.4C-3.6-5.2-8-4.4-12-2.2';
      fill(pano, a.dress); line(barra, OURO_ESC, 1.5); line(barra, OURO, 0.85);
      for (const [x, y] of [[-7.6, -5.2], [-3.4, -6.4], [1, -6.8], [5.4, -6.6]]) dot(x, y, 0.55, OURO);
      if (a.era >= 5) for (const [x, y] of [[-8.6, -6.6], [-4.4, -7.8], [0, -8.2], [4.4, -8], [8.4, -7]]) { const d = `M${x - 1.2} ${y}L${x + .2} ${y - 3}L${x + 1.4} ${y}Z`; line(d, C.line, 1.1); fill(d, OURO); }
    }
    if (!wet && !inteiro) legsOf({ ...g, bob: 0 }, S, C, false, undefined, 1);
    head(() => {
      const jaw = boca;
      jaw(() => { if (!inteiro) line(S.jaw, C.line, 0.9); fill(S.jaw, W ? '#fff' : C.belly); });
      if (open && !W) { ctx.fillStyle = '#8c2a26'; ctx.beginPath(); ctx.moveTo(-1.4, 0.9); ctx.lineTo(12.6, 0.8); ctx.lineTo(-1.6 + 13 * Math.cos(open), 0.6 + 13 * Math.sin(open)); ctx.fill(); jaw(() => line('M4 .6L4.5-.7L5 .6M6.6 .6L7.1-.7L7.6 .6M9.2 .6L9.7-.7L10.2 .6M11.6 .6L12-.6L12.5 .6', '#fff', 0.6)); }
      if (!inteiro) line(S.head, C.line, 0.9);
      fill(S.head, C.body);
      if (!W) {
        clipped(S.head, () => { ellipse(5, 1.4, 10, 0.9, C.belly); ellipse(1, -3.6, 4, 0.9, C.light); ellipse(9.4, -1.9, 4.4, 0.6, C.light); line('M4.8-1.4L5.4-.4M7.4-1L8-.2M10-.8L10.6 0', `rgba(${sulco},.45)`, 0.6); });
        line('M3.4.9L3.8 2L4.2.9M6 .8L6.4 1.9L6.8.8M8.6.7L9 1.8L9.4.7M11 .7L11.4 1.7L11.8.7M12.8.7L13.1 1.5L13.4.7', '#f6f0dc', 0.55);   // dentes de fora
        if (a.dress) {
          ctx.strokeStyle = OURO; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(3, -1.2, 0.95, 0, TAU); ctx.stroke();   // brinco
          if (a.era >= 5) {   // V: testeira de ouro com penacho
            line('M0-3.6L5.6-2.2', OURO_ESC, 2.4); line('M0-3.6L5.6-2.2', OURO, 1.5);
            for (const [d, c] of [['M.6-3.8C-1.4-7-.6-10 1.8-11.4C1.6-9 2.4-7 2.4-4.2Z', a.dress], ['M2-3.8C2.6-7 4.4-8.8 6.6-8.6C5.2-7.2 4.2-5.6 3.8-3.4Z', '#f3ead2']]) { line(d, C.line, 1.2); fill(d, c); }
          }
        }
        dot(13.8, -1.6, 0.4, '#1a1f0c'); ellipse(2.6, -3.3, 1, 0.95, pal === CROC_C ? '#d9b53a' : '#e0542a'); line('M2.7-4L2.7-2.6', '#120f05', 0.55);
      }
    });
  });
  if (wet) { ctx.restore(); ctx.strokeStyle = 'rgba(226,245,250,.75)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-15, 0.7); ctx.quadraticCurveTo(-6, 1.7 + sway * 0.3, 2, 0.7); ctx.moveTo(lurk ? 8 : 5, 0.8); ctx.quadraticCurveTo(14, 1.6, 23, 0.4); ctx.stroke(); }
}
// Crocodilo morto: de lado na margem, sem a pose comum (corpo comprido demais)
function drawCrocCarcass(r, rot) {
  const boss = r.from === 'crocalpha', left = Math.min(1, r.amount / ANIMALS[r.from].food), c = k => shade((boss ? CROC_ALPHA_C : CROC_C)[k], rot > 0.5 ? 0.7 : 0.92), S = CROC, z = SIZE[r.from];
  ellipse(0, 0.6, 21, 5, 'rgba(12,16,8,.32)'); if (rot < 0.5) ellipse(3, 2.4, 8, 2, 'rgba(110,22,16,.45)');
  ctx.save(); ctx.scale(z, z); ctx.translate(-1, 1.4);
  const legs = 'M-6-3L-9 .8M-4-2.4L-5.4 2M5-3L3.4 1.4M7-2.6L9.4 1.4', tail = fn => at(-9, -4.2, -0.12, fn), head = fn => at(11, -3.4, 0.2, fn);
  line(legs, c('line'), 3.2); tail(() => { line(S.fin, c('line'), 0.7); line(S.tail, c('line'), 0.9); }); line(S.scute, c('line'), 0.7); line(S.trunk, c('line'), 0.9);
  line(legs, c('leg'), 2); tail(() => { fill(S.fin, c('dark')); fill(S.tail, c('body')); clipped(S.tail, () => ellipse(-6, 3.2, 12, 1.5, c('belly'))); }); fill(S.scute, c('dark')); fill(S.trunk, c('body'));
  clipped(S.trunk, () => {
    ellipse(0, -0.6, 11.4, 2.4, c('belly')); ellipse(-0.6, -7.4, 9.6, 1.5, c('light')); line('M-8-5.6L-7.4-3.4M-5.4-6.2L-4.8-3.6M5-6.2L5.6-3.4M7.6-5.8L8-3.4', 'rgba(38,46,20,.42)', 0.8);
    if (left < 0.85) { const k = Math.min(1, (0.85 - left) / 0.55), m = rot > 0.5 ? 0.6 : 1; ellipse(-0.4, -4.4, 3 + 4.6 * k, 1.4 + 1.6 * k, shade('#8e2b22', m)); ellipse(-0.8, -4.8, 2 + 3.8 * k, 0.8 + 0.9 * k, shade('#b8483a', m)); if (k > 0.4) for (let i = -2; i <= 2; i++) line(`M${i * 1.9 - 0.4}-6.6C${i * 1.9 - 1.5}-5 ${i * 1.9 - 1.3}-3.6 ${i * 1.9 - 0.4}-2.4`, '#ecdfc6', 0.7); }
    if (rot > 0.5) { ctx.fillStyle = `rgba(92,112,52,${(rot - 0.5) * 0.8})`; ctx.fillRect(-14, -12, 28, 14); }
  });
  head(() => { at(-1.6, 0.8, 0.14, () => { ctx.translate(1.6, -0.8); line(S.jaw, c('line'), 0.9); fill(S.jaw, c('belly')); }); line(S.head, c('line'), 0.9); fill(S.head, c('body')); clipped(S.head, () => ellipse(5, 1.4, 10, 0.9, c('belly'))); line('M3.4.9L3.8 2L4.2.9M6 .8L6.4 1.9L6.8.8M8.6.7L9 1.8L9.4.7M11 .7L11.4 1.7L11.8.7', '#efe7cf', 0.55); line('M1.8-3L3.4-3', '#120a05', 0.6); });
  ctx.restore();
  if (rot > 0.45) for (let i = 0; i < 4; i++) { const t = G.time * 4 + i * 1.7 + r.x; dot(Math.cos(t) * 8, -9 + Math.sin(t * 1.3) * 4, 0.6, '#1b1b1b'); }
}

// ---------- zebra (mapa do Nilo) ----------
const ZEBRA = {
  reach: 3.4, lift: 2.2,
  hind: { x: -7.4, y: -12.2, foot: -0.6, up: 6.2, low: 6.8, w0: 2.9, w1: 1.2, w2: 0.9, toe: 0.7, casco: true },
  fore: { x: 6, y: -11.6, foot: 0.3, up: 5.6, low: 6.5, w0: 2.2, w1: 1.15, w2: 0.9, toe: 0.7, casco: true },
  trunk: 'M-11-13.6C-11.2-17.2-8.2-18.4-5-17.6C-2.2-16.8 0-16.4 2.6-16.8C5-17.6 7.8-18 9.4-16.2C10.8-14.2 10.6-10.8 9-9C7-7.2 4.4-7.2 1.8-7.4C-1.6-7.6-4-8.4-5.8-8.8C-7.8-7.8-10-8.4-10.6-10.4C-11-11.6-11-12.6-11-13.6Z',
  neck: 'M-3.0 -0.7C-1.3 -3.2 0.2 -6.4  1.8 -9.1C3.0 -10.8  4.6 -10.8  5.5 -9.4C5.9 -7.5  5.5 -5.4  4.9 -3.2C4.2 -0.9  3.3 1.7  1.8 4.0C-0.2 5.2 -3.1 3.0 -3.0 -0.7Z',
  mane: 'M4.4 -10.4L3.7 -12.6L2.6 -11.0L1.7 -12.4L0.9 -10.0L-0.3 -10.8L-0.7 -8.3L-1.9 -8.5L-1.9 -6.0L-3.2 -5.7L-2.9 -3.4L-4.0 -2.0L-2.9 -0.6C-1.4 -3.0 0.1 -6.3  1.7 -8.9C2.7 -10.2  3.5 -10.7  4.4 -10.4Z',
  head: 'M-2.8-1.4C-2-3.6.6-3.8 2.4-2.6C4.4-1.2 6.4.8 8.2 2.6C9.3 3.9 8.8 5.8 7.4 6.2C6 6.4 5 5.8 4 4.9C2.4 4 .4 3.9-1.2 2.9C-2.8 1.9-3.3.2-2.8-1.4Z',
  ear: 'M-1.4-2.6C-2.4-4.8-2.2-6.8-.8-8.2C.8-6.8 1.4-4.6.9-2.7Z',
  tail: 'M-10.6-15.6C-12.6-15.4-13.4-12.8-13.2-9.6',
};
const ZEBRA_C = { body: '#f1ead9', light: '#fffaec', belly: '#d8cfba', leg: '#f1ead9', farLeg: '#a89f8c', hoof: '#201a16', line: '#2b2521', dark: '#241f1d' };
const RISCO = '#2a2421';

function drawZebra(a, W) {
  const S = ZEBRA, C = W || ZEBRA_C, g = gait(a, S), gz = grazing(a);
  const nk = g.run ? 0.34 + Math.sin(g.t * TAU) * 0.08 : gz * 1.6 + (a.walking ? Math.sin(g.t * TAU * 2) * 0.04 : 0), hd = g.run ? -0.15 : -gz * 0.6 + 0.12;
  const neck = fn => at(7.4, -14.4, nk, fn), head = fn => neck(() => at(4, -9, hd, fn));
  // listras das canelas: faixas curtas recortadas na própria perna
  const meias = (far, only) => { if (W) return; for (const i of far ? [0, 1] : [2, 3]) {
    if (only !== undefined && i !== only) continue;
    const hind = i % 2 === 0, L = hind ? S.hind : S.fore, off = far ? 1.6 : 0, [fx, fy] = g.feet[i], x = L.x + off + L.foot + fx, y = fy - (far ? 1.1 : 0);
    ctx.save(); leg(L.x + off, L.y + g.bob, x, y, hind ? 1 : -1, L, RISCO, RISCO, 'forma'); ctx.clip();
    ctx.strokeStyle = far ? '#1b1716' : RISCO; ctx.lineWidth = 0.7; ctx.beginPath();
    for (let k = 0; k < 5; k++) { const q = 0.14 + k * 0.19, cx = x + (L.x + off - x) * q, cy = y - 1.6 + (L.y + g.bob - y) * q; ctx.moveTo(cx - 3, cy - 0.4); ctx.lineTo(cx + 3, cy + 0.5); }
    ctx.stroke(); ctx.restore();
  } };
  // silhueta única (tronco + crina + pescoço + cabeça) no referencial do corpo: é o recorte das listras
  const mN = new DOMMatrix().translate(7.4, -14.4).rotate(nk * 180 / Math.PI), mH = mN.translate(4, -9).rotate(hd * 180 / Math.PI);
  const N = (x, y) => { const q = mN.transformPoint({ x, y }); return [q.x, q.y]; }, H = (x, y) => { const q = mH.transformPoint({ x, y }); return [q.x, q.y]; };
  // uma parte por recorte: juntas num recorte só, contornos em sentidos opostos abriam buracos
  const parte = (d, m) => { const q = new Path2D(); q.addPath(P(d), m || new DOMMatrix()); return q; };
  const corpo = [parte(S.trunk), parte(S.mane, mN), parte(S.neck, mN)], rosto = parte(S.head, mH), atras = parte('M-9-12L3 -12L3 8L-9 8Z', mH), frente = parte('M4-12L18-12L18 12L4 12Z', mH);
  // cada listra sai da borda de cima e desce até a outra borda; o ângulo vai virando aos poucos da garupa ao pescoço, então não se cruzam
  const gN = nk * 180 / Math.PI, gH = gN + hd * 180 / Math.PI;
  const LISTRAS = [[[-9.4, -18.6], 118], [[-5.8, -19], 110], [[-2, -18.4], 100], [[1.6, -18.6], 86],
    [N(-4.4, -3.6), 66 + gN * 0.3], [N(-2.8, -7), 48 + gN * 0.5], [N(-1.2, -10.4), 40 + gN * 0.6], [N(.8, -13.4), 36 + gN * 0.7]];
  const risco = ([x, y], ang, len, w) => { const c = Math.cos(ang * Math.PI / 180), k = Math.sin(ang * Math.PI / 180); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x - c * 2, y - k * 2); ctx.quadraticCurveTo(x + c * len / 2 + k * 0.9, y + k * len / 2 - c * 0.9, x + c * len, y + k * len); ctx.stroke(); };
  const listras = () => {
    ctx.strokeStyle = RISCO; ctx.lineCap = 'round';
    for (const q of corpo) { ctx.save(); ctx.clip(q); for (const [t, ang] of LISTRAS) risco(t, ang, 19, 1.6); ctx.restore(); }
    ctx.save(); ctx.clip(rosto);
    ctx.save(); ctx.clip(atras); for (const [t, ang] of LISTRAS.slice(-3)) risco(t, ang, 19, 1.45); ctx.restore();   // o pescoço segue até a nuca
    ctx.clip(frente); for (const x of [4.8, 6.8]) risco(H(x, -3.6 + x * 0.35), 108 + gH, 10, 0.75);
    ctx.restore();
  };
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true); meias(true);
  // contorno de tudo (pernas de perto inclusive) por baixo; o preenchimento cobre as emendas de dentro
  legsOf(g, S, C, false, C.line);
  at(0, g.y, g.tilt, () => {
    line(S.tail, C.line, 1.8); ellipse(-13.2, -8.4, 1.2, 2.3, C.line); line(S.trunk, C.line, 1);
    neck(() => { line(S.mane, C.line, 1); line(S.neck, C.line, 1); }); head(() => { line(S.ear, C.line, 1.1); line(S.head, C.line, 1); });
  });
  at(0, g.y, g.tilt, () => {
    line(S.tail, C.body, 0.9); ellipse(-13.2, -8.4, 0.85, 1.9, W ? '#fff' : RISCO);
    fill(S.trunk, C.body); if (!W) clipped(S.trunk, () => ellipse(-0.5, -6.8, 9, 2.2, C.belly));
    neck(() => { fill(S.mane, C.body); fill(S.neck, C.body); }); head(() => fill(S.head, C.body));
  });
  legsOf(g, S, C, false);
  ctx.save(); ctx.beginPath(); ctx.rect(-40, -8.6, 80, 14); ctx.clip(); meias(false); ctx.restore();   // canelas de perto
  at(0, g.y, g.tilt, () => {
    if (W) return head(() => fill(S.ear, C.body));
    neck(() => { clipped(S.mane, () => line(S.neck, C.body, 0.9)); clipped(S.neck, () => line(S.mane, C.body, 0.9)); });   // some com o fio entre a crina e o pescoço
    listras();
    head(() => {
      clipped(S.head, () => ellipse(8, 4.6, 3, 2.8, '#2f2825'));
      ellipse(1.5, -0.6, 1.15, 1.05, C.body); ellipse(1.5, -0.6, 0.85, 0.8, '#140d08'); dot(1.75, -0.85, 0.24, '#fff'); dot(7.9, 3.9, 0.5, '#0c0807');
      fill(S.ear, C.body); at(-0.2, -0.8, 0, () => { ctx.scale(0.62, 0.7); ctx.translate(0, -1.8); fill(S.ear, '#5a4a42'); }); clipped(S.ear, () => ellipse(-0.6, -8, 2, 1.6, RISCO));
    });
  });
}

// ---------- hipopótamo (mapa do Nilo): barril, pernas curtas, cabeçorra; na água só o lombo, os olhos e as orelhas ----------
const HIPPO = {
  reach: 2.2, lift: 1.6,
  hind: { x: -10, y: -9.6, foot: -0.4, up: 4.6, low: 5, w0: 4.6, w1: 2.9, w2: 2.3, toe: 0, unha: true, pe: 2.9 },
  fore: { x: 6.4, y: -9.2, foot: 0.3, up: 4.4, low: 4.8, w0: 4, w1: 2.8, w2: 2.3, toe: 0, unha: true, pe: 2.9 },
  trunk: 'M-16.4-13C-16.2-20 -10.8-23.4-4.6-23C-1 -22.8 2-21.6 5-21.8C9.6-22.4 13-19.4 13.6-15C14.2-10 11.4-6 6.6-5.4C2-4.8-2.6-4.4-7-5C-12.6-5.6-16.4-8-16.4-13Z',
  head: 'M-4.6-4.4C-3.4-7.2-1.4-7.8.2-6.8C1-8.2 3.2-8.2 4-6.4C5.6-4.4 8-3.8 9.8-4.4C11.4-6 14.4-5.6 15.2-3.4C16.6-1.4 16.6 2.2 14.8 3.6C11.8 5 7.6 4.4 4.6 4.6C1 5.4-3.2 4.4-4.8 1.4C-5.6-.4-5.4-2.6-4.6-4.4Z',
  jaw: 'M-2.8 2.6C1 4.4 6 3.6 10 3.8C12.2 3.8 14 3.4 14.6 3.2C15 5.6 13.4 7.4 10.6 7.4C7 7.6 3.4 7.8 .6 7.2C-2 6.6-3.2 4.8-2.8 2.6Z',
  ear: 'M-2-6.6C-3.6-8.2-3.6-10.2-2.2-10.8C-.8-10.4 0-8.8 0-7Z',
  tail: 'M-15.8-16C-17.6-15.2-18-13-17.4-11',
};
const HIPPO_C = { body: '#7a6a6b', light: '#998788', belly: '#ae8680', leg: '#6b5b5d', farLeg: '#473b3e', hoof: '#d8c8b4', line: '#31272a', dark: '#53454a' };

function drawHippo(a, W) {
  const S = HIPPO, C = W || HIPPO_C, g = gait(a, S), wet = wetOf(a), hit = a.attackAnim > 0 ? Math.sin(a.attackAnim / 0.3 * Math.PI) : 0;
  const t = G.time + a.id, mad = a.state === 'chase', calm = wet && !a.walking && !mad && !hit;
  const deep = wet ? (calm ? 15.5 : hit || mad ? 4.5 : 9) : 0, open = hit ? 0.25 + 0.75 * hit : mad ? 0.42 : 0;
  const head = fn => at(12.4, -15.4 - open * 2.4 - (calm ? 0.6 : 0), -open * 0.38 + (g.run ? 0.16 : a.walking ? 0.1 + Math.sin(g.t * TAU) * 0.03 : calm ? 0 : 0.14), fn);
  const body = fn => at(0, deep + (wet ? 0 : g.y * 0.6), g.tilt * 0.4, fn);
  if (wet) {
    ellipse(1, 1, 22, 5.6, 'rgba(8,38,52,.4)');
    ctx.strokeStyle = 'rgba(222,243,248,.5)'; ctx.lineWidth = 0.7;
    for (const k of [0, 0.5]) { const q = (t * (a.walking ? 1.1 : 0.35) + k) % 1; ctx.globalAlpha = (1 - q) * 0.8; ctx.beginPath(); ctx.ellipse(1, 0.6, 19 + q * 9, 4.6 + q * 3, 0, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.save(); ctx.beginPath(); ctx.rect(-50, -60, 100, 60.4); ctx.clip();
  } else { legsOf(g, S, C, true, C.line); legsOf(g, S, C, true); legsOf(g, S, C, false, C.line); }
  body(() => { line(S.tail, C.line, 2); line(S.trunk, C.line, 1); });
  if (!wet) legsOf(g, S, C, false);
  body(() => {
    line(S.tail, C.body, 1.1); fill(S.trunk, C.body);
    const couro = () => { if (W) return;
      ellipse(-5, -21.6, 8.6, 2.6, C.light); ellipse(12, -12, 3, 7, 'rgba(40,24,32,.28)');
      line('M-10.6-10C-9.6-8.6-9.8-7.4-10.8-6.4M5.4-10.4C6.4-9 6.2-7.6 5.2-6.6M8.4-20C10-18 10.6-15.6 10.2-13', 'rgba(50,32,42,.38)', 0.6);
    };
    clipped(S.trunk, () => { if (!W) ellipse(-1, -4.6, 12, 2.6, C.belly); couro(); });
    if (!wet) coxasUnidas(S, g, C, g.tilt * 0.4, g.y * 0.6, couro);
    if (a.dress && !W) {
      clipped(S.trunk, () => {
        const barra = 'M-11.6-12.4Q-8.4-9.6-4.6-10.6Q-1-9.4 3.4-12';
        fill('M-11.4-30L2.6-30L3.4-12Q-1-9.4-4.6-10.6Q-8.4-9.6-11.6-12.4Z', a.dress);
        ellipse(-4.6, -21.4, 6.4, 1.8, 'rgba(255,255,255,.2)');
        line(barra, OURO_ESC, 2.7); line(barra, OURO, 1.7);
        line('M-11.2-15Q-4.6-12.4 3-14.6', OURO, 0.8);
        line('M-11.4-30L-11.6-12.4M2.6-30L3.4-12', OURO, 1.2);
      });
      line(S.trunk, C.line, 0.4);
    }
  });
  at(0, deep + (wet ? 0 : g.y * 0.6), 0, () => head(() => {
    const jaw = fn => at(-2.4, 2.4, open, () => { ctx.translate(2.4, -2.4); fn(); });
    // o fundo da boca vai por baixo da mandíbula e da cabeça e entra nas duas: não sobra fresta
    const m = new DOMMatrix().translate(-2.4, 2.4).rotate(open * 180 / Math.PI).translate(2.4, -2.4), J = (x, y) => { const q = m.transformPoint({ x, y }); return `${q.x} ${q.y}`; };
    const mid = () => { const q = m.transformPoint({ x: 14.6, y: 5 }); return `${((15 + q.x) / 2) * 0.76 - 0.6} ${((1.4 + q.y) / 2) * 0.86 + 0.34}`; };   // borda de fora curvada para dentro
    const goela = open && !W ? new Path2D(`M-3.4 0L15 1.4Q${mid()} ${J(14.6, 5)}Q${J(8, 6.6)} ${J(-2, 5)}Z`) : null;
    if (goela) {
      ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.lineJoin = 'round'; ctx.stroke(goela); ctx.fillStyle = '#a8454f'; ctx.fill(goela);
    }
    jaw(() => { line(S.jaw, C.line, 1); fill(S.jaw, C.body); if (!W) clipped(S.jaw, () => ellipse(5, 8, 9, 1.4, C.dark)); });
    if (goela) {
      ctx.save(); ctx.clip(goela); jaw(() => ellipse(5.4, 2.6, 5.4, 1.7, '#c9707a')); ctx.restore();   // língua deitada na mandíbula
      jaw(() => { line('M11.6 4.2C12.4 2.6 12.4 1 11.8-.4M7.8 4.4L8.2 2', '#3a2a20', 1.9); line('M11.6 4.2C12.4 2.6 12.4 1 11.8-.4M7.8 4.4L8.2 2', '#f6efdb', 1.1); });
      line('M13.2 2.6L12.9 6', '#3a2a20', 1.9); line('M13.2 2.6L12.9 6', '#f6efdb', 1.1);
    }
    line(S.ear, C.line, 1.1); line(S.head, C.line, 1);
    fill(S.head, C.body);
    if (!W) {
      clipped(S.head, () => { ellipse(.6, -6.6, 4, 1.5, C.light); ellipse(12.4, -4.6, 3.4, 1.3, C.light); ellipse(2.4, -5.2, 2.6, 2, 'rgba(208,140,134,.6)'); });
      ellipse(14, -3.6, 1, 0.75, '#2c1d24'); ellipse(10.8, -4.2, 0.75, 0.6, '#2c1d24');
      ellipse(2.4, -5.4, 0.95, 0.8, '#e8dccb'); dot(2.65, -5.35, 0.6, mad ? '#8c2416' : '#140d0a'); line('M.6-7.2C2-6.8 3.2-6.2 4.4-5.6', C.line, 1);
    }
    if (a.dress && !W) {
      clipped(S.head, () => { const c = 'M-1.6-8Q-4.6-2.4-2 5'; line(c, OURO_ESC, 3.8); line(c, OURO, 2.9); line(c, a.dress, 1.4); });   // colar
      enfeite('M.4-6.6C2-7.6 3.6-7.6 4.6-6.2L5.6-5C3.8-5.6 2-5.8 .2-5.2Z', a.dress, 0.6);   // testeira
      dot(3.2, -6.6, 0.8, OURO);
      if (a.era >= 5) for (const [d, c] of [['M1-7.2C-1.4-11-.4-14.6 2.4-16C2.2-13.4 3.2-11 3.4-7.4Z', a.dress], ['M3-7.4C3.6-11 5.8-13 8.4-12.6C6.6-11 5.4-9 5-6.6Z', '#f3ead2']]) { line(d, C.line, 1.2); fill(d, c); }
    }
    fill(S.ear, C.body); if (!W) at(-1.8, -8.8, -0.2, () => ellipse(0, 0, 0.7, 1.25, '#c98d87'));
  }));
  if (wet) { ctx.restore(); ctx.strokeStyle = 'rgba(226,245,250,.75)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-17, 0.7); ctx.quadraticCurveTo(-7, 1.9, 4, 0.8); ctx.moveTo(8, 0.9); ctx.quadraticCurveTo(17, 1.8, 27, 0.5); ctx.stroke(); }
}

export const SIZE = { crocalpha: 1.34, zebra: 0.98, hippo: 1.16, deer: 0.86, boar: 0.92, wolf: 0.88, rabbit: 0.95, gazelle: 0.8, moose: 1.08, camel: 1.04, buffalo: 1.12, bear: 1.1, lion: 1.02, tiger: 1.04, panther: 0.94, leopard: 0.94, piglet: 0.6, elephant: 1.62, sheep: 0.84, goat: 0.88, crocodile: 1.02 };
const cat = kind => (a, W) => drawCat(a, W, kind);
const ART = { deer: drawDeer, boar: drawBoar, wolf: drawWolf, rabbit: drawRabbit, gazelle: drawGazelle, moose: drawMoose, camel: drawCamel, buffalo: drawBuffalo, bear: drawBear, lion: cat('lion'), tiger: cat('tiger'), panther: cat('panther'), leopard: cat('leopard'), piglet: drawPiglet, elephant: drawElephant, sheep: drawSheep, goat: drawGoat, crocodile: drawCroc, zebra: drawZebra, hippo: drawHippo, crocalpha: (a, W) => drawCroc(a, W, CROC_ALPHA_C, '150,160,160') };
const COLOR = { deer: DEER_C, boar: BOAR_C, wolf: WOLF_C, rabbit: RABBIT_C, gazelle: GAZELLE_C, moose: MOOSE_C, camel: CAMEL_C, buffalo: BUFFALO_C, bear: BEAR_C, lion: LION_C, tiger: TIGER_C, panther: PANTHER_C, leopard: LEOPARD_C, piglet: PIGLET_C, elephant: ELEPHANT_C, sheep: SHEEP_C, goat: GOAT_C, crocodile: CROC_C, zebra: ZEBRA_C, hippo: HIPPO_C, crocalpha: CROC_ALPHA_C };
const SHADE = { crocalpha: 1.8, zebra: 1.05, hippo: 1.55, rabbit: 0.5, gazelle: 0.9, moose: 1.2, camel: 1.16, buffalo: 1.3, bear: 1.25, lion: 1.12, tiger: 1.12, panther: 1.02, leopard: 1.02, piglet: 0.6, elephant: 1.85, sheep: 0.85, goat: 0.85, crocodile: 1.4 };   // tamanho da sombra e do anel (1 = veado)
export const WHITE = { body: '#fff', light: '#fff', belly: '#fff', leg: '#fff', farLeg: '#ddd', hoof: '#fff', line: '#fff', dark: '#eee' };   // clarão ao levar golpe

// No Egito a pantera é o leopardo (mesma fera, outra pelagem); a selvagem segue o lado do jogador
const coat = (type, civ = G.civ?.[0]) => type === 'panther' && civ === 'egypt' ? 'leopard' : type;
export function drawAnimal(a) {
  const type = coat(a.type, a.civ);
  const [sx, sy] = worldToScreen(a.x, a.y);
  const k = SHADE[type] || 1;
  ctx.save(); ctx.translate(sx, sy); ctx.scale(cam.zoom, cam.zoom);
  if (G.selection.includes(a)) { ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 0, 15 * k, 7 * k, 0, 0, TAU); ctx.stroke(); }
  if ((a.type !== 'crocodile' && a.type !== 'crocalpha') || !wetOf(a)) ellipse(2 * k, -1, 12.5 * k, 3.4 * k, 'rgba(12,16,8,.32)');
  ctx.scale(a.face < 0 ? -SIZE[type] : SIZE[type], SIZE[type]);
  if (a.attackAnim > 0) ctx.translate(Math.sin(a.attackAnim / 0.3 * Math.PI) * 3, 0);   // bote
  ART[type](a, a.hitFlash > 0 ? WHITE : null);
  ctx.restore();
}

// Crocodilo e hipopótamo domados (unidades): o mesmo bicho, com os arreios na cor do time
export function drawSwimmer(u, color, dry) {
  drawAnimal({ id: u.id, type: u.type === 'tamecroc' ? 'crocodile' : 'hippo', x: u.x, y: u.y, face: u.face || 1, walking: u.walking,
    state: u.state === 'attack' && !u.walking ? 'chase' : 'idle', attackAnim: u.attackAnim, hitFlash: u.hitFlash, dress: color, dry, era: u.era || (G.age ? G.age[u.team] : 1) });
}
// A isca no chão: um naco de carne, ou um feixe de capim e juncos para o hipopótamo
export function drawBait(x, y, plants) {
  const [sx, sy] = worldToScreen(x, y);
  ctx.save(); ctx.translate(sx, sy); ctx.scale(cam.zoom, cam.zoom);
  ellipse(0, 0.6, 7, 2.6, 'rgba(12,16,8,.3)');
  if (plants) {
    for (const [d, c] of [['M-6 0Q-2-6 5-7', '#4c6a2a'], ['M-5 1Q0-4 7-4', '#7d9a3e'], ['M-6-1Q-1-8 2-10', '#8fae4c'], ['M-4 1Q2-2 6-1', '#5f7f31']]) { line(d, '#26330f', 2.4); line(d, c, 1.4); }
    line('M-2.6-.4L-.8-3.8', '#7a5a2c', 1.6);
  } else {
    const d = 'M-5-1.4C-5.6-4.6-1.6-6.4 1.6-5.6C5.4-5 6.4-2 4.6-.4C2 1.4-3.6 1.4-5-1.4Z';
    line(d, '#3a1510', 1.2); fill(d, '#b4453a'); ellipse(-1, -3.8, 2.4, 1, '#d9776a'); line('M2.2-3.4L6.6-5.4', '#3a1510', 2.6); line('M2.2-3.4L6.6-5.4', '#efe4cb', 1.4); dot(6.9, -5.6, 1.1, '#efe4cb');
  }
  ctx.restore();
}

// ---------- carcaça ----------
// O bicho deitado de lado, com as pernas estendidas. Conforme a carne sai, aparecem a carne e as costelas; estragando,
// escurece, esverdeia e junta mosca.
const LYING = {
  // dy = quanto desce; hip = altura das pernas; belly/back = luz de baixo e do lombo; meat = altura da carne; bib = mancha clara do pescoço
  deer: { S: DEER, dy: 9.2, neck: [6.4, -13, 1.05], head: [3.6, -10.6, 0.35], hip: -11.4, belly: -7.6, back: -16.4, meat: -13, bib: [5, -4, 1.8] },
  boar: { S: BOAR, dy: 4.6, head: [8.6, -8, 0.42], hip: -7, belly: -4.4, back: -15, meat: -9.6 },
  wolf: { S: WOLF, dy: 7.2, neck: [6, -10.6, 0.75], head: [5, -5.6, 0.1], hip: -9, belly: -7.6, back: -16.4, meat: -10.8, bib: [4.6, 1.4, 3] },
  gazelle: { S: GAZELLE, dy: 9.8, neck: [6, -13.2, 1.1], head: [3.3, -10.9, 0.3], hip: -11.8, belly: -9.4, back: -17.4, meat: -13.6, bib: [4.5, -4, 1.4] },
  moose: { S: MOOSE, dy: 12, neck: [8.6, -18.4, 0.7], head: [5, -4.6, 0.1], hip: -14.4, belly: -11.8, back: -23, meat: -17.4, bib: [4.4, 3.4, 2.6] },
  camel: { S: CAMEL, dy: 12.6, neck: [8.4, -16, 1.2], head: [6.6, -12.6, -0.5], hip: -14.8, belly: -12.8, back: -21, meat: -17.6, bib: [8, -6, 1.2] },
  buffalo: { S: BUFFALO, dy: 8.6, head: [10.4, -12.4, 0.5], hip: -10.4, belly: -8.4, back: -18.4, meat: -13.6, mx: -6.4 },
  bear: { S: BEAR, dy: 6, neck: [8.4, -14, 0.5], head: [5, -1, 0.1], hip: -8.4, belly: -6, back: -19.4, meat: -12 },
  lion: { S: CAT, dy: 7, neck: [8, -12, 0.6], head: [5, -2.6, 0.1], hip: -9.4, belly: -6.8, back: -16.6, meat: -11.6, bib: [3.4, 6, 3] },
  tiger: { S: CAT, dy: 7, neck: [8, -12, 0.6], head: [5, -2.6, 0.1], hip: -9.4, belly: -6.8, back: -16.6, meat: -11.6, bib: [3.4, 6, 3] },
  panther: { S: CAT, dy: 7, neck: [8, -12, 0.6], head: [5, -2.6, 0.1], hip: -9.4, belly: -6.8, back: -16.6, meat: -11.6, bib: [3.4, 6, 3] },
  zebra: { S: ZEBRA, dy: 9, neck: [7.4, -14.4, 1.0], head: [4, -9, 0.3], hip: -11, belly: -8, back: -16.4, meat: -12 },
  hippo: { S: HIPPO, dy: 5, head: [12.4, -14, 0.45], hip: -8, belly: -5.4, back: -21, meat: -13, mx: -3 },
  piglet: { S: PIGLET, dy: 4, head: [6.6, -8.2, 0.4], hip: -6.2, belly: -3.8, back: -14, meat: -8.6 },
  elephant: { S: ELEPHANT, dy: 9.4, head: [9.8, -16, 0.55], hip: -11.6, belly: -9.2, back: -24, meat: -15.6, mx: -3 },
  sheep: { S: SHEEP, dy: 4.4, head: [8, -8.4, 0.5], hip: -6.2, belly: -4.8, back: -15.4, meat: -9.8 },
  goat: { S: GOAT, dy: 7.2, neck: [6.4, -12, 0.95], head: [2.9, -8.4, 0.2], hip: -9.4, belly: -7, back: -14.6, meat: -11.2, bib: [4.6, -2.6, 1.4] },
};
LYING.leopard = LYING.panther;
const FELINE = ['lion', 'tiger', 'panther', 'leopard'];
// Coelho morto: pequeno demais para o desenho comum
function drawRabbitCarcass(r, rot) {
  const C = k => shade(RABBIT_C[k], rot > 0.5 ? 0.7 : 0.95), S = RABBIT, left = r.amount / ANIMALS.rabbit.food;
  ellipse(0.6, 0.4, 7, 2.6, 'rgba(12,16,8,.32)');
  ctx.save(); ctx.scale(SIZE.rabbit, SIZE.rabbit * 0.82); ctx.translate(-0.6, 1.4);
  const feet = 'M-4-1.2L-7.6 .6M-3-.9L-6 1.4M2.6-1.2L5 1.2M1.4-.9L3.2 1.6', head = fn => at(4.4, -2.6, 0.5, fn);
  line(feet, C('line'), 2.3); dot(-5.8, -3.4, 1.9, C('line')); line(S.body, C('line'), 0.9); head(() => { at(0, 0, -1, () => line(S.ear, C('line'), 0.9)); line(S.head, C('line'), 0.9); });
  line(feet, C('leg'), 1.4); dot(-5.8, -3.4, 1.45, '#efe7d8'); fill(S.body, C('body'));
  clipped(S.body, () => { ellipse(0.4, -0.8, 5, 1.6, C('belly')); ellipse(-1.2, -7.2, 4.6, 1.4, C('light')); if (left < 0.8) ellipse(-0.8, -4, 2.8, 1.7, '#a63c30'); if (rot > 0.5) { ctx.fillStyle = `rgba(92,112,52,${(rot - 0.5) * 0.8})`; ctx.fillRect(-8, -9, 16, 10); } });
  head(() => { fill(S.head, C('body')); clipped(S.head, () => ellipse(1.6, 2.2, 3, 1.1, C('belly'))); line('M.8-.6L2-.3', '#150c06', 0.55); at(0, 0, -1, () => { fill(S.ear, C('body')); at(-0.3, -1, 0, () => { ctx.scale(0.55, 0.78); fill(S.ear, C('light')); }); }); });
  ctx.restore();
}
export function drawCarcass(r) {
  const rot = Math.min(1, (r.rotT || 0) / FAUNA.rot);
  if (r.from === 'rabbit') return drawRabbitCarcass(r, rot);
  if (r.from === 'crocodile' || r.from === 'crocalpha') return drawCrocCarcass(r, rot);
  const from = coat(r.from), type = LYING[from] ? from : 'deer', { S, dy, neck, head, hip: hy, belly, back, meat, bib, mx = 0 } = LYING[type], base = COLOR[type], big = SHADE[type] || 1;
  const left = Math.min(1, r.amount / (ANIMALS[r.from]?.food || 100)), dim = rot > 0.5 ? 0.72 : 0.92;
  const c = k => shade(base[k], dim), at1 = fn => neck ? at(neck[0], neck[1], neck[2], fn) : fn(), at2 = fn => at1(() => at(head[0], head[1], head[2], fn));
  ellipse(1.5, 0.6, 14 * big, 4.8 * big, 'rgba(12,16,8,.32)');
  if (rot < 0.5) ellipse(3 * Math.min(1, big), 2 * Math.min(1, big), 7 * Math.min(1, big), 2 * Math.min(1, big), 'rgba(110,22,16,.45)');
  ctx.save(); ctx.scale(SIZE[type], SIZE[type]); ctx.translate(-1.5, dy);
  ctx.translate(0, -6); ctx.scale(1, 0.84); ctx.translate(0, 6);
  // pernas esticadas para a frente do desenho
  const cut = (L, k) => ({ ...L, up: L.up * k, low: L.low * k }), F = cut(S.fore, 0.68), H = cut(S.hind, 0.68), y0 = -dy;
  const fx = F.x, hx = H.x;
  const legs = out => {
    leg(hx + 2.4, hy, hx + 8.6, y0 + 1.6, 1, H, c('farLeg'), c('hoof'), out); leg(fx + 1, hy, fx + 7.6, y0 + 1, -1, F, c('farLeg'), c('hoof'), out);
    leg(hx + 0.4, hy, hx + 5.4, y0 + 4.2, 1, H, c('leg'), c('hoof'), out); leg(fx - 1, hy, fx + 4, y0 + 4, -1, F, c('leg'), c('hoof'), out);
  };
  if (S.crest) { line(S.crest, c('line'), 0.6); fill(S.crest, c('dark')); }
  if (S.tuft1) for (const t of [S.tuft1, S.tuft2]) line(t, c('line'), 0.9);
  if (type === 'camel' || type === 'buffalo' || type === 'elephant' || type === 'zebra' || type === 'hippo') { line(S.tail, c('line'), 1.8); line(S.tail, c('body'), 1); }
  else if (FELINE.includes(type)) at(-11.4, -11.4, 0.35, () => { line(S.tail, c('line'), 2.9); line(S.tail, c('body'), 1.9); if (type === 'lion') ellipse(-9.4, 8.7, 1.6, 1.1, c('dark')); if (type === 'tiger') line('M-3.4 1.2L-2.6 2.6M-5.6 3.8L-3.9 4.2M-6.2 6.6L-4.6 6.8', c('dark'), 0.9); });
  else if (type === 'bear') dot(-12.2, -14, 1.7, c('dark'));
  else if (type !== 'boar' && type !== 'piglet') { const t = fn => type === 'wolf' ? at(-9, -11, 0.5, fn) : fn(); t(() => { line(S.tail, c('line'), 1.1); fill(S.tail, type === 'deer' ? '#e9dcc2' : type === 'gazelle' ? '#2e1f16' : c('body')); }); }
  line(S.trunk, c('line'), 0.85); if (neck) at1(() => line(S.neck, c('line'), 0.85)); at2(() => line(S.head, c('line'), 0.85)); legs(c('line'));
  legs();
  fill(S.trunk, c('body'));
  clipped(S.trunk, () => {
    ellipse(0, belly, 9.5, 2.4, c('belly'));
    if (type === 'gazelle') line('M-6.6-12.5C-3-12.7 2-11.9 8.8-13.2', c('dark'), 1.6);
    ellipse(-2, back, 9, 2.4, c(type === 'wolf' ? 'dark' : 'light'));
    if (type === 'zebra') line('M-7-19L-9.4-5M-3-19L-4.6-5M1-19L.2-5M5-19L5.6-5', shade(RISCO, dim), 1.5);
    if (type === 'sheep') line(S.curls, 'rgba(128,110,80,.5)', 0.65);
    if (type === 'tiger') { ctx.fillStyle = c('dark'); for (const q of STRIPES) stripe(...q); }
    if (type === 'leopard') for (const [x, y] of ROSETTES) rosette(x, y, 0.95);
    if (type === 'piglet') line('M-10-9.4C-5-12.4 2-12.8 9.4-10.4M-10-6.8C-5-9 2-9.4 9-7.6', shade('#f0d9ab', dim), 1.1);
    if (left < 0.85) {   // carne à mostra, cresce com a coleta
      const k = Math.min(1, (0.85 - left) / 0.55), y = meat;
      ellipse(mx - 0.4, y, 3 + 5 * k, 1.8 + 2.4 * k, shade('#8e2b22', rot > 0.5 ? 0.6 : 1)); ellipse(mx - 1, y - 0.6, 2 + 4 * k, 0.9 + 1.4 * k, shade('#b8483a', rot > 0.5 ? 0.6 : 1));
      if (k > 0.4) for (let i = -2; i <= 2; i++) { ctx.strokeStyle = '#ecdfc6'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(mx + i * 1.9, y - 2.9 * k); ctx.quadraticCurveTo(mx + i * 1.9 - 1.3, y, mx + i * 1.9 - 0.2, y + 2.9 * k); ctx.stroke(); }
    }
    if (rot > 0.5) { ctx.fillStyle = `rgba(92,112,52,${(rot - 0.5) * 0.8})`; ctx.fillRect(-14, -30, 28, 32); }
  });
  if (S.tuft1) for (const t of [S.tuft1, S.tuft2]) fill(t, c('dark'));
  if (S.coat) { line(S.coat, c('line'), 0.9); fill(S.coat, c('dark')); clipped(S.coat, () => { ellipse(3.6, -25.4, 6.4, 2.6, shade('#6e4a2e', dim)); line('M1.8-21.8L1-18.4M4.4-22.4L3.6-18.8M7-22.2L6.2-18.6M2.6-17L1.8-13.6M5.4-17.2L4.6-13.6M8-16.4L7.2-13', shade('#5d3e27', dim), 0.9); }); }
  if (neck) at1(() => { fill(S.neck, c('body')); clipped(S.neck, () => { if (bib) ellipse(bib[0], bib[1], bib[2], FELINE.includes(type) ? 2.6 : 6, c('belly')); if (type === 'zebra') line('M-10-2.6L10-4.2M-10-6.4L10-8M-10-10L10-11.6', shade(RISCO, dim), 1.3); if (type === 'tiger') { ctx.fillStyle = c('dark'); stripe(-2.4, -5.4, 1.6, 0.75, 0.6); stripe(0.4, -6, 2.4, 0.75, 0.7); } }); });
  at2(() => {
    if (type === 'lion' && !r.lioness) { line(S.mane, c('line'), 1.1); fill(S.mane, c('dark')); clipped(S.mane, () => ellipse(-1, -1, 6.4, 6.6, shade('#8f5a28', dim))); line(S.head, c('line'), 0.9); }
    if (type === 'buffalo') { line(S.beard, c('line'), 0.9); fill(S.beard, '#24160d'); line(S.head, c('line'), 0.9); }
    if (type === 'elephant') { const T = [[4.4, 0.6], [8, 5], [9.6, 8.4], [14.6, 6.6]], K = { line: c('line'), body: c('body') }; snout(T, K, true); snout(T, K, false); line(S.head, c('line'), 0.9); }
    fill(S.head, type === 'buffalo' ? shade('#4d3321', dim) : type === 'sheep' ? c('dark') : c('body')); clipped(S.head, () => ellipse(4, type === 'boar' ? 5.4 : 2.6, 5, 1.6, type === 'sheep' ? c('dark') : c('belly')));
    if (S.cap) { line(S.cap, c('line'), 0.9); fill(S.cap, c('body')); }
    if (type === 'goat') { line(S.beard, c('line'), 0.8); fill(S.beard, c('dark')); at(0, -2.1, 0.1, () => { line(S.horn, c('line'), 0.95); fill(S.horn, shade('#a08a66', dim)); }); }
    line(S.ear, c('line'), 0.8); fill(S.ear, c('dark'));
    if (type === 'zebra') { clipped(S.head, () => ellipse(8, 4.6, 3, 2.8, '#2f2825')); clipped(S.head, () => line('M2-4L1 4M4.6-2L3.6 4', shade(RISCO, dim), 0.8)); line('M1.3-.7L2.7-.5', '#120a05', 0.55); return; }
    if (type === 'hippo') { ellipse(14, -3.6, 1, 0.75, '#2c1d24'); line('M1.6-5.4L3.4-5.2', '#120a05', 0.7); return; }
    if (type === 'buffalo') { fill(S.wool, shade('#34200f', dim)); line(S.horn, c('line'), 0.95); fill(S.horn, shade('#cfc09c', dim)); }
    if (type === 'elephant') { line(S.tusk, c('line'), 0.9); fill(S.tusk, '#eee4ca'); line('M2.2-1.6L3.8-1.4', '#120a05', 0.55); return; }
    if (type === 'tiger') line('M-4.4-1.4L-1.9-.7M-4.4.6L-1.6.9M-3.8 2.5L-1.2 2.3', c('dark'), 0.7);
    if (type === 'bear') clipped(S.head, () => ellipse(7, 1.4, 3.8, 2.3, shade('#b98d62', dim)));
    if (type === 'piglet') { ellipse(8.2, 1.9, 0.9, 1.6, '#a8766c'); line('M2.2-1.2L3.6-.9', '#120a05', 0.6); return; }
    if (type === 'gazelle') at(0.5, -2.3, 0, () => { line(S.horn, c('line'), 1.9); line(S.horn, '#47352a', 1.1); });
    if (type === 'moose') at(0, -2.8, 0.15, () => { line(S.horn, c('line'), 1.1); fill(S.horn, shade('#dcc594', dim)); });
    if (type === 'deer') at(0.6, -2.6, -0.1, () => { line(S.horn, c('line'), 1.9); line(S.horn, '#dcc89c', 1.05); });
    if (type === 'boar') { line(S.tusk, c('line'), 0.8); fill(S.tusk, '#f1e8d0'); ellipse(10.5, 2.8, 1.1, 2, '#9a6a64'); line('M2.6-1.4L4-1', '#120a05', 0.6); }
    else { const n = { deer: [7.2, 0.7], gazelle: [6.3, 1.1], moose: [11, 4], camel: [8.4, 0], buffalo: [7.4, 4], bear: [8.6, -0.4], lion: [6.8, -0.2], tiger: [6.8, -0.2], panther: [6.8, -0.2], leopard: [6.8, -0.2], sheep: [5.4, 2], goat: [6.6, 1.7] }[type] || [8.4, 0.7]; dot(n[0], n[1], type === 'camel' ? 0.4 : 0.75, '#17120f'); line('M1.3-.7L2.7-.5', '#120a05', 0.55); }   // olho fechado
  });
  ctx.restore();
  if (rot > 0.45) for (let i = 0; i < 4; i++) { const t = G.time * 4 + i * 1.7 + r.x; dot(Math.cos(t) * 8, -10 + Math.sin(t * 1.3) * 4, 0.6, '#1b1b1b'); }   // moscas
}
