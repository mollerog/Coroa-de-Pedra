// =====================================================================
// ARTE DA CAÇA: veado, javali, lobo, coelho, gazela, alce, camelo e a carcaça (tudo por código, como o resto)
// Cada animal olha para a direita; `face` < 0 espelha. Luz do alto à esquerda.
// Unidade = px no zoom 1, com a origem no chão. As silhuetas são curvas (Path2D)
// feitas uma vez; o contorno escuro é traçado antes, por baixo de todas as partes.
// Pernas: a pata anda num ciclo (chão → ar) e o joelho sai da conta das duas metades.
// =====================================================================
import { ANIMALS, FAR_ZOOM, FAUNA } from '../config.js';
import { G, cam } from '../state.js';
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
  ctx.beginPath(); limb(hx, hy, jx, jy, L.w0, L.w1); limb(jx, jy, fx, fy - 0.6, L.w1, L.w2);
  if (outline) { ctx.strokeStyle = outline; ctx.lineWidth = 0.8; ctx.lineJoin = 'round'; ctx.stroke(); return; }
  ctx.fillStyle = color; ctx.fill();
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
function legsOf(g, S, C, far, outline) {
  for (const i of far ? [0, 1] : [2, 3]) {
    const hind = i % 2 === 0, L = hind ? S.hind : S.fore, off = far ? 1.6 : 0, [fx, fy] = g.feet[i];
    leg(L.x + off, L.y + g.bob, L.x + off + L.foot + fx, fy - (far ? 1.1 : 0), hind ? 1 : -1, L, far ? C.farLeg : C.leg, C.hoof, outline);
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
  hind: { x: -7.4, y: -13.4, foot: -0.6, up: 6.4, low: 7.7, w0: 2.1, w1: 0.75, w2: 0.5, toe: 0.5 },
  fore: { x: 6.2, y: -12.8, foot: 0.3, up: 6, low: 7, w0: 1.5, w1: 0.7, w2: 0.5, toe: 0.5 },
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
    if (!W) clipped(S.trunk, () => {
      ellipse(-0.5, -8.2, 9, 2.5, C.belly);
      ellipse(-1.6, -17.6, 9.6, 2.5, C.light);
      ellipse(-11.4, -12.6, 2.4, 3.4, '#ead4ad');                       // espelho claro da garupa
      ellipse(9.6, -10.4, 3.4, 4.6, 'rgba(70,34,14,.22)');              // sombra do peito
      for (const [x, y] of [[-7, -15.2], [-4.4, -14], [-2, -15], [0.6, -13.8], [3, -15], [-5.6, -12.6], [-1, -12.4]]) dot(x, y, 0.42, 'rgba(244,222,184,.75)');   // pintas
    });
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
  hind: { x: -7, y: -8.4, foot: -0.6, up: 4.6, low: 4.8, w0: 2.5, w1: 1.15, w2: 0.8, toe: 0.4 },
  fore: { x: 4.6, y: -7.6, foot: 0.3, up: 4, low: 4.2, w0: 2, w1: 1.1, w2: 0.8, toe: 0.4 },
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
    if (!W) clipped(S.trunk, () => {
      ellipse(-0.6, -4.2, 11, 2.7, C.belly);
      ellipse(-6.4, -13.6, 5.6, 2.4, C.light); ellipse(3.4, -15.6, 5.4, 2.8, C.light);
      ellipse(10.6, -9, 2.8, 5, 'rgba(20,10,4,.35)');                   // pescoço na sombra da cabeça
      line('M-9-11L-10-8.6M-6.6-11.6L-7.6-9M-4-11.8L-5-9.2M-1.6-12.4L-2.6-9.6M1-13L0-10M3.6-13L2.6-9.6M6-12.6L5-9M-5.4-8.4L-6.2-6.4M-.4-8.8L-1.2-6.6M3.6-8.6L2.8-6.2', 'rgba(30,18,10,.55)', 0.6);   // pelo grosso
      line('M-7.8-12.4L-8.8-10M-2.8-13L-3.8-10.6M2.2-14.4L1.2-11.4M4.8-14.4L3.8-11.4', 'rgba(170,134,100,.6)', 0.5);
    });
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
  hind: { x: -6.8, y: -10, foot: -0.7, up: 5.2, low: 5.4, w0: 2.1, w1: 0.95, w2: 0.75, toe: 1.1 },
  fore: { x: 5, y: -9.4, foot: 0.3, up: 4.6, low: 4.95, w0: 1.6, w1: 0.9, w2: 0.75, toe: 1.1 },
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
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true);
  at(0, g.y, g.tilt, () => tail(() => { line(S.tail, C.line, 0.85); fill(S.tail, C.body); if (!W) clipped(S.tail, () => { ellipse(-6.2, 7.6, 2.4, 2.6, C.dark); ellipse(-3.6, -0.6, 3.6, 1, C.dark); }); }));
  legsOf(g, S, C, false, C.line);
  at(0, g.y, g.tilt, () => { line(S.trunk, C.line, 0.85); neck(() => line(S.neck, C.line, 0.85)); head(() => { at(2.4, -0.5, 0.1, () => line(S.ear, C.line, 1)); line(S.ear, C.line, 1.1); at(1.4, 2.2, snap, () => { ctx.translate(-1.4, -2.2); line(S.jaw, C.line, 1); }); line(S.head, C.line, 0.85); }); });
  legsOf(g, S, C, false);
  at(0, g.y, g.tilt, () => {
    fill(S.trunk, C.body);
    if (!W) clipped(S.trunk, () => {
      ellipse(0, -6.6, 9, 2.6, C.belly);
      ellipse(-1.6, -14.8, 9.4, 2.7, C.dark);                           // manta escura no lombo
      line('M-7-12.4L-8-10.8M-4.4-12.6L-5.4-11M-1.8-12.6L-2.8-11M.8-12.8L-.2-11.2M3.2-13.2L2.2-11.4', C.dark, 0.7);
      line('M-5.6-10L-6.6-8.6M-2-10.2L-3-8.8M1.6-10L.6-8.4M4.4-10.6L3.4-9', C.light, 0.6);
    });
    neck(() => { fill(S.neck, C.body); if (!W) clipped(S.neck, () => { ellipse(4.6, 1.4, 3.2, 5, C.belly); ellipse(-1.8, -5.6, 4.6, 2, C.dark); line('M-2-2.4L-2.8 0M0-3L-.6-.4M1.8-2.6L1.2 0M-.6 1L-1 3M1.4 1.2L1 3.4', C.dark, 0.6); }); });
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
  hind: { x: -6.6, y: -13.2, foot: -0.6, up: 6.3, low: 7.7, w0: 1.8, w1: 0.62, w2: 0.42, toe: 0.45 },
  fore: { x: 5.8, y: -12.6, foot: 0.3, up: 5.9, low: 7, w0: 1.3, w1: 0.58, w2: 0.42, toe: 0.45 },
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
    if (!W) clipped(S.trunk, () => {
      ellipse(-1, -17.8, 9, 2, C.light);
      line('M-11-9.6C-5-11.4 1-10.2 9.6-10.6', C.belly, 3.2);
      line('M-6.6-12.5C-3-12.7 2-11.9 8.8-13.2', C.dark, 1.7);              // faixa escura do flanco
      ellipse(-10.4, -12.4, 2, 3.6, C.belly);                               // garupa branca
      line('M-8.4-15.6C-8-14-8-12.6-8.4-11', C.dark, 0.6);
    });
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
  hind: { x: -8.2, y: -15.6, foot: -0.6, up: 7.6, low: 8.6, w0: 3, w1: 1.15, w2: 0.8, toe: 0.7 },
  fore: { x: 6.6, y: -15.2, foot: 0.3, up: 7.2, low: 8.3, w0: 2.4, w1: 1.1, w2: 0.8, toe: 0.7 },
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
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true);
  at(0, g.y, g.tilt * 0.6, () => head(() => horn(true)));
  legsOf(g, S, C, false, C.line);
  at(0, g.y, g.tilt * 0.6, () => { line(S.tail, C.line, 1); line(S.trunk, C.line, 0.95); neck(() => line(S.neck, C.line, 0.95)); head(() => { line(S.bell, C.line, 1); line(S.ear, C.line, 1.1); line(S.head, C.line, 0.95); }); });
  legsOf(g, S, C, false);
  at(0, g.y, g.tilt * 0.6, () => {
    fill(S.tail, C.dark);
    fill(S.trunk, C.body);
    if (!W) clipped(S.trunk, () => {
      ellipse(-1, -11.8, 11, 2.8, C.belly);
      ellipse(-6, -21.8, 6, 1.9, C.light); ellipse(5.4, -25, 5, 2.4, C.light);
      ellipse(11, -16.6, 3, 5.6, 'rgba(18,9,4,.32)');
      line('M-9.6-19L-10.4-16.6M-7-19.4L-7.8-17M-4.2-19.4L-5-17M-1.4-20L-2.2-17.4M1.4-21L.6-18M4.2-21.8L3.4-18.4M7-21.8L6.2-18.4M-5.8-16L-6.6-14M-.2-16.4L-1-14.2M4.8-16.8L4-14.4', 'rgba(24,14,8,.45)', 0.65);   // pelo grosso
    });
    neck(() => { fill(S.neck, C.body); if (!W) clipped(S.neck, () => { ellipse(-1, -5.8, 5, 1.8, C.light); ellipse(4.4, 3.4, 3, 4.4, C.belly); line('M-2.4-2.2L-3 .6M.4-2.8L-.2 .4M3-3L2.6 0M0 2.2L-.3 4.6', 'rgba(24,14,8,.45)', 0.65); }); });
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
  hind: { x: -7.6, y: -16, foot: -0.6, up: 7.9, low: 8.8, w0: 2.7, w1: 1.15, w2: 0.75, toe: 1 },
  fore: { x: 6.6, y: -15.4, foot: 0.3, up: 7.4, low: 8.5, w0: 2.1, w1: 1.15, w2: 0.75, toe: 1 },
  trunk: 'M-11.6-17C-11.9-19.4-10.8-21.2-9.2-21.8C-8.2-23.8-7.4-28-5.2-28.2C-3-28.2-2.6-24-1.2-22.6C0-22 1-22.4 1.8-23.8C2.6-26 3.4-29 5.4-29C7.6-28.8 7.8-24.4 9-22.2C10.8-20.6 11.6-18 10.8-15.6C9.8-13 7-12.2 4-12.4C0-12.6-3.4-13.6-6.4-13.4C-9.8-12.6-11.4-14.8-11.6-17Z',
  tuft1: 'M-8.2-24.6C-8-27.2-7-29-5.2-29.2C-3.4-29.2-2.6-27-2.2-24.6L-2.9-25.3L-3.5-23.4L-4.4-24.8L-5.2-22.8L-6-24.7L-6.9-23.2L-7.4-25.1Z',
  tuft2: 'M2.1-25.2C2.6-28 3.6-29.8 5.4-30C7.2-30 8-27.6 8.5-25L7.8-25.7L7.1-23.8L6.2-25.2L5.4-23.2L4.5-25.1L3.6-23.7L3-25.6Z',
  neck: 'M-3.2-2.8C-.4-1.4 1.9-1.6 3.2-4.2C4.5-6.8 4.3-10 4.7-13L8.7-12C9-7.8 8.9-3.4 6.9.3C5 3.4 1.2 4.8-1.2 3.6C-3.2 2.2-3.9-.4-3.2-2.8Z',
  mane: 'M8.6-11C9.4-7.6 9.4-3.4 7.6.4L7.8 2.4L6.2 1.8L5.8 4.2L4.2 3.2L3 5.2L1.8 3.8C5-.4 6.6-5 6.6-10.6Z',
  head: 'M-2.8-.8C-2.5-3-.4-3.7 1.6-3.1C3.6-2.5 5.4-2 7.2-1.6C9.2-1 9.5 1.4 8.2 2.6C7 3.4 5.2 2.9 3.8 2.7C1.6 3.3-.8 3.2-2 2.2C-2.9 1.4-3 .2-2.8-.8Z',
  ear: 'M-1.7-2.3C-2.9-3.1-3.6-4.4-3.4-5.8C-1.8-5.5-.6-4.2-.4-2.7Z',
  tail: 'M-11.2-18.6C-13.2-18-13.6-15-13-11.6',
};
const CAMEL_C = { body: '#c49a62', light: '#dfbd88', belly: '#a0784a', leg: '#b78c57', farLeg: '#7b5b38', hoof: '#4a3524', line: '#5a3f24', dark: '#7c5530' };

function drawCamel(a, W) {
  const S = CAMEL, C = W || CAMEL_C, g = gait(a, S), gz = grazing(a), hit = a.attackAnim > 0 ? Math.sin(a.attackAnim / 0.3 * Math.PI) : 0;
  const nk = (g.run ? 0.42 : 0) + gz * 0.8 + hit * 0.4 + (a.walking && !g.run ? Math.sin(g.t * TAU) * 0.06 : 0), hd = (g.run ? -0.3 : 0) - gz * 0.1 + 0.06;
  const neck = fn => at(8.8, -17.6, nk, fn), head = fn => neck(() => at(6.6, -12.6, hd, fn));
  const chew = a.walking || gz ? 0 : Math.max(0, Math.sin(G.time * 3 + a.id)) * 0.5;   // ruminando
  legsOf(g, S, C, true, C.line); legsOf(g, S, C, true);
  legsOf(g, S, C, false, C.line);
  at(0, g.y, g.tilt * 0.6, () => { line(S.tail, C.line, 1.9); dot(-13, -11, 1.5, C.line); line(S.tuft1, C.line, 0.9); line(S.tuft2, C.line, 0.9); line(S.trunk, C.line, 0.95); neck(() => { line(S.mane, C.line, 0.9); line(S.neck, C.line, 0.95); }); head(() => { line(S.ear, C.line, 1); line(S.head, C.line, 0.95); }); });
  legsOf(g, S, C, false);
  at(0, g.y, g.tilt * 0.6, () => {
    line(S.tail, C.body, 1); dot(-13, -11, 1, C.dark);
    fill(S.trunk, C.body);
    if (!W) clipped(S.trunk, () => {
      ellipse(-0.6, -12.6, 11, 2.6, C.belly);
      ellipse(-6.4, -24.6, 1.6, 3.6, C.light); ellipse(4, -25.2, 1.6, 3.8, C.light); ellipse(-9, -20.4, 3, 1.6, C.light);
      ellipse(-2.4, -23.6, 1.5, 3.6, 'rgba(92,58,26,.35)'); ellipse(8.2, -24, 1.5, 3.8, 'rgba(92,58,26,.35)');   // lado de sombra das corcovas
      ellipse(11, -16.4, 2.6, 4.6, 'rgba(92,58,26,.28)');
      line('M-8.6-18.6L-9.2-16.4M-5.8-19L-6.4-16.8M-3-18.8L-3.6-16.6M0-19L-.6-16.8M3-19.4L2.4-17M6-19.4L5.4-17', 'rgba(104,68,34,.45)', 0.6);
    });
    fill(S.tuft1, C.dark); fill(S.tuft2, C.dark);
    neck(() => { fill(S.mane, C.dark); fill(S.neck, C.body); if (!W) clipped(S.neck, () => { line('M4.8-12.6C4.6-8 4-4.4 1.6-2', C.light, 1.3); line('M8.6-11C8.9-6 7.8-1 4-.4', 'rgba(92,58,26,.35)', 1.6); }); });
    head(() => {
      fill(S.head, C.body);
      if (!W) clipped(S.head, () => { ellipse(1.6, -3, 3.6, 1.1, C.light); ellipse(7.6, 2 + chew, 2.6, 1.6, C.light); ellipse(0.4, 3, 3, 1, C.belly); });
      if (!W) { line(`M5.8 1.5C6.8 ${1.9 + chew} 7.8 ${1.7 + chew} 8.6 1.1`, '#5a3a22', 0.5); line('M7.4-.7L8.4-.3', '#3a2414', 0.6); dot(2, -0.9, 0.72, '#180e07'); line('M1-1.5C1.6-2 2.4-2 3-1.4', '#7c5530', 0.75); if (a.state === 'chase') dot(2.1, -0.8, 0.28, '#ff7a3a'); }   // pálpebra pesada
      line('M-2-2.6L-1.4-4.4M-.8-3.2L-.2-4.8M.4-3.3L1.2-4.6', C.line, 1.5); line('M-2-2.6L-1.4-4.4M-.8-3.2L-.2-4.8M.4-3.3L1.2-4.6', C.dark, 0.9);   // topete
      fill(S.ear, C.body); if (!W) at(-0.8, -1.4, 0, () => { ctx.scale(0.55, 0.6); fill(S.ear, C.belly); });
    });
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
  head(() => { at(0.9, 0.2, ears + 0.16, () => { line(S.ear, C.line, 0.9); fill(S.ear, C.dark); }); at(0, 0, ears, () => line(S.ear, C.line, 0.9)); line(S.head, C.line, 0.9); });
  body(() => {
    dot(-5.8, -3.8, 1.55, '#fff');                                         // rabo de algodão
    fill(S.body, C.body);
    if (!W) { clipped(S.body, () => { ellipse(0.6, -0.8, 5, 1.6, C.belly); ellipse(-1.2, -7.2, 4.6, 1.5, C.light); ellipse(3.8, -2.8, 1.6, 2, C.belly); }); fill(S.haunch, C.light); clipped(S.haunch, () => ellipse(-2, -1.2, 4, 2.6, C.body)); line('M-4.6-4C-3.6-5.4-1.2-5.2-.4-3.2', C.dark, 0.45); }
  });
  foot(false, true); hand(false, true); foot(false); hand(false);
  head(() => {
    fill(S.head, C.body);
    if (!W) clipped(S.head, () => { ellipse(1.6, 2.2, 3, 1.1, C.belly); ellipse(0, -2.8, 2.4, 0.9, C.light); });
    dot(4, 0, 0.5, W ? '#fff' : '#b5706a');
    if (!W) { dot(1.4, -0.6, 0.72, '#150c06'); dot(1.2, -0.85, 0.24, '#fff'); }
    at(0, 0, ears, () => { fill(S.ear, C.body); if (!W) at(-0.3, -1, 0, () => { ctx.scale(0.55, 0.78); fill(S.ear, '#d8a596'); }); });
  });
}

const SIZE = { deer: 0.86, boar: 0.92, wolf: 0.88, rabbit: 0.95, gazelle: 0.8, moose: 1.08, camel: 1.04 };
const ART = { deer: drawDeer, boar: drawBoar, wolf: drawWolf, rabbit: drawRabbit, gazelle: drawGazelle, moose: drawMoose, camel: drawCamel };
const COLOR = { deer: DEER_C, boar: BOAR_C, wolf: WOLF_C, rabbit: RABBIT_C, gazelle: GAZELLE_C, moose: MOOSE_C, camel: CAMEL_C };
const SHADE = { rabbit: 0.5, gazelle: 0.9, moose: 1.2, camel: 1.16 };   // tamanho da sombra e do anel (1 = veado)
const WHITE = { body: '#fff', light: '#fff', belly: '#fff', leg: '#fff', farLeg: '#ddd', hoof: '#fff', line: '#fff', dark: '#eee' };   // clarão ao levar golpe

export function drawAnimal(a) {
  const [sx, sy] = worldToScreen(a.x, a.y);
  const k = SHADE[a.type] || 1;
  ctx.save(); ctx.translate(sx, sy); ctx.scale(cam.zoom, cam.zoom);
  if (G.selection.includes(a)) { ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 0, 15 * k, 7 * k, 0, 0, TAU); ctx.stroke(); }
  if (cam.zoom < FAR_ZOOM) { ellipse(0, -7 * k, 8 * k, 3.6 * k, a.hitFlash > 0 ? '#fff' : COLOR[a.type].body); ctx.restore(); return; }
  ellipse(2 * k, -1, 12.5 * k, 3.4 * k, 'rgba(12,16,8,.32)');
  ctx.scale(a.face < 0 ? -SIZE[a.type] : SIZE[a.type], SIZE[a.type]);
  if (a.attackAnim > 0) ctx.translate(Math.sin(a.attackAnim / 0.3 * Math.PI) * 3, 0);   // bote
  ART[a.type](a, a.hitFlash > 0 ? WHITE : null);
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
};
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
  const type = LYING[r.from] ? r.from : 'deer', { S, dy, neck, head, hip: hy, belly, back, meat, bib } = LYING[type], base = COLOR[type], big = SHADE[type] || 1;
  const left = Math.min(1, r.amount / (ANIMALS[type].food || 100)), dim = rot > 0.5 ? 0.72 : 0.92;
  const c = k => shade(base[k], dim), at1 = fn => neck ? at(neck[0], neck[1], neck[2], fn) : fn(), at2 = fn => at1(() => at(head[0], head[1], head[2], fn));
  ellipse(1.5, 0.6, 14 * big, 4.8 * big, 'rgba(12,16,8,.32)');
  if (rot < 0.5) ellipse(3, 2, 7, 2, 'rgba(110,22,16,.45)');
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
  if (type === 'camel') { line(S.tail, c('line'), 1.8); line(S.tail, c('body'), 1); }
  else if (type !== 'boar') { const t = fn => type === 'wolf' ? at(-9, -11, 0.5, fn) : fn(); t(() => { line(S.tail, c('line'), 1.1); fill(S.tail, type === 'deer' ? '#e9dcc2' : type === 'gazelle' ? '#2e1f16' : c('body')); }); }
  line(S.trunk, c('line'), 0.85); if (neck) at1(() => line(S.neck, c('line'), 0.85)); at2(() => line(S.head, c('line'), 0.85)); legs(c('line'));
  legs();
  fill(S.trunk, c('body'));
  clipped(S.trunk, () => {
    ellipse(0, belly, 9.5, 2.4, c('belly'));
    if (type === 'gazelle') line('M-6.6-12.5C-3-12.7 2-11.9 8.8-13.2', c('dark'), 1.6);
    ellipse(-2, back, 9, 2.4, c(type === 'wolf' ? 'dark' : 'light'));
    if (left < 0.85) {   // carne à mostra, cresce com a coleta
      const k = Math.min(1, (0.85 - left) / 0.55), y = meat;
      ellipse(-0.4, y, 3 + 5 * k, 1.8 + 2.4 * k, shade('#8e2b22', rot > 0.5 ? 0.6 : 1)); ellipse(-1, y - 0.6, 2 + 4 * k, 0.9 + 1.4 * k, shade('#b8483a', rot > 0.5 ? 0.6 : 1));
      if (k > 0.4) for (let i = -2; i <= 2; i++) { ctx.strokeStyle = '#ecdfc6'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(i * 1.9, y - 2.9 * k); ctx.quadraticCurveTo(i * 1.9 - 1.3, y, i * 1.9 - 0.2, y + 2.9 * k); ctx.stroke(); }
    }
    if (rot > 0.5) { ctx.fillStyle = `rgba(92,112,52,${(rot - 0.5) * 0.8})`; ctx.fillRect(-14, -30, 28, 32); }
  });
  if (S.tuft1) for (const t of [S.tuft1, S.tuft2]) fill(t, c('dark'));
  if (neck) at1(() => { fill(S.neck, c('body')); clipped(S.neck, () => ellipse(bib[0], bib[1], bib[2], 6, c('belly'))); });
  at2(() => {
    fill(S.head, c('body')); clipped(S.head, () => ellipse(4, type === 'boar' ? 5.4 : 2.6, 5, 1.6, c('belly')));
    line(S.ear, c('line'), 0.8); fill(S.ear, c('dark'));
    if (type === 'gazelle') at(0.5, -2.3, 0, () => { line(S.horn, c('line'), 1.9); line(S.horn, '#47352a', 1.1); });
    if (type === 'moose') at(0, -2.8, 0.15, () => { line(S.horn, c('line'), 1.1); fill(S.horn, shade('#dcc594', dim)); });
    if (type === 'deer') at(0.6, -2.6, -0.1, () => { line(S.horn, c('line'), 1.9); line(S.horn, '#dcc89c', 1.05); });
    if (type === 'boar') { line(S.tusk, c('line'), 0.8); fill(S.tusk, '#f1e8d0'); ellipse(10.5, 2.8, 1.1, 2, '#9a6a64'); line('M2.6-1.4L4-1', '#120a05', 0.6); }
    else { const n = { deer: [7.2, 0.7], gazelle: [6.3, 1.1], moose: [11, 4], camel: [8.4, 0] }[type] || [8.4, 0.7]; dot(n[0], n[1], type === 'camel' ? 0.4 : 0.75, '#17120f'); line('M1.3-.7L2.7-.5', '#120a05', 0.55); }   // olho fechado
  });
  ctx.restore();
  if (rot > 0.45) for (let i = 0; i < 4; i++) { const t = G.time * 4 + i * 1.7 + r.x; dot(Math.cos(t) * 8, -10 + Math.sin(t * 1.3) * 4, 0.6, '#1b1b1b'); }   // moscas
}
