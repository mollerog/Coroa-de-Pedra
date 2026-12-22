// =====================================================================
// ARTE DA CAÇA: veado, javali, lobo e a carcaça (tudo por código, como o resto)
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

const TAU = Math.PI * 2;
const dot = (x, y, r, c) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = c; ctx.fill(); };
const paths = {};
const P = d => paths[d] || (paths[d] = new Path2D(d));
const fill = (d, c) => { ctx.fillStyle = c; ctx.fill(P(d)); };
const line = (d, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(P(d)); };
const at = (x, y, r, fn) => { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); fn(); ctx.restore(); };
const clipped = (d, fn) => { ctx.save(); ctx.clip(P(d)); fn(); ctx.restore(); };

// ---------- pernas ----------
// Onde está a pata na fase p (0–1): apoiada vai para trás, no ar volta para a frente
function paw(p, reach, lift, stance) {
  p = ((p % 1) + 1) % 1;
  if (p < stance) return [reach * (1 - 2 * p / stance), 0];
  const q = (p - stance) / (1 - stance);
  return [reach * (2 * q - 1), -Math.sin(q * Math.PI) * lift];
}
function limb(x0, y0, x1, y1, w0, w1) {
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
  ctx.moveTo(x0 + nx * w0, y0 + ny * w0); ctx.lineTo(x1 + nx * w1, y1 + ny * w1);
  ctx.arc(x1, y1, w1, a + Math.PI / 2, a - Math.PI / 2, true);
  ctx.lineTo(x0 - nx * w0, y0 - ny * w0); ctx.closePath();
}
// bend: 1 = dobra para trás (jarrete), -1 = para a frente (joelho da frente)
function leg(hx, hy, fx, fy, bend, L, color, foot, outline) {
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

const SIZE = { deer: 0.86, boar: 0.92, wolf: 0.88 };
const ART = { deer: drawDeer, boar: drawBoar, wolf: drawWolf };
const COLOR = { deer: DEER_C, boar: BOAR_C, wolf: WOLF_C };
const WHITE = { body: '#fff', light: '#fff', belly: '#fff', leg: '#fff', farLeg: '#ddd', hoof: '#fff', line: '#fff', dark: '#eee' };   // clarão ao levar golpe

export function drawAnimal(a) {
  const [sx, sy] = worldToScreen(a.x, a.y);
  ctx.save(); ctx.translate(sx, sy); ctx.scale(cam.zoom, cam.zoom);
  if (G.selection.includes(a)) { ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 0, 15, 7, 0, 0, TAU); ctx.stroke(); }
  if (cam.zoom < FAR_ZOOM) { ellipse(0, -7, 8, 3.6, a.hitFlash > 0 ? '#fff' : COLOR[a.type].body); ctx.restore(); return; }
  ellipse(2, -1, 12.5, 3.4, 'rgba(12,16,8,.32)');
  ctx.scale(a.face < 0 ? -SIZE[a.type] : SIZE[a.type], SIZE[a.type]);
  if (a.attackAnim > 0) ctx.translate(Math.sin(a.attackAnim / 0.3 * Math.PI) * 3, 0);   // bote
  ART[a.type](a, a.hitFlash > 0 ? WHITE : null);
  ctx.restore();
}

// ---------- carcaça ----------
// O bicho deitado de lado, com as pernas estendidas. Conforme a carne sai, aparecem a carne e as costelas; estragando,
// escurece, esverdeia e junta mosca.
const LYING = {
  deer: { S: DEER, dy: 9.2, neck: [6.4, -13, 1.05], head: [3.6, -10.6, 0.35] },
  boar: { S: BOAR, dy: 4.6, head: [8.6, -8, 0.42] },
  wolf: { S: WOLF, dy: 7.2, neck: [6, -10.6, 0.75], head: [5, -5.6, 0.1] },
};
export function drawCarcass(r) {
  const type = LYING[r.from] ? r.from : 'deer', { S, dy, neck, head } = LYING[type], base = COLOR[type];
  const left = Math.min(1, r.amount / (ANIMALS[type].food || 100)), rot = Math.min(1, (r.rotT || 0) / FAUNA.rot), dim = rot > 0.5 ? 0.72 : 0.92;
  const c = k => shade(base[k], dim), at1 = fn => neck ? at(neck[0], neck[1], neck[2], fn) : fn(), at2 = fn => at1(() => at(head[0], head[1], head[2], fn));
  ellipse(1.5, 0.6, 14, 4.8, 'rgba(12,16,8,.32)');
  if (rot < 0.5) ellipse(3, 2, 7, 2, 'rgba(110,22,16,.45)');
  ctx.save(); ctx.scale(SIZE[type], SIZE[type]); ctx.translate(-1.5, dy);
  ctx.translate(0, -6); ctx.scale(1, 0.84); ctx.translate(0, 6);
  // pernas esticadas para a frente do desenho
  const cut = (L, k) => ({ ...L, up: L.up * k, low: L.low * k }), F = cut(S.fore, 0.68), H = cut(S.hind, 0.68), y0 = -dy;
  const hy = type === 'boar' ? -7 : type === 'wolf' ? -9 : -11.4, fx = F.x, hx = H.x;
  const legs = out => {
    leg(hx + 2.4, hy, hx + 8.6, y0 + 1.6, 1, H, c('farLeg'), c('hoof'), out); leg(fx + 1, hy, fx + 7.6, y0 + 1, -1, F, c('farLeg'), c('hoof'), out);
    leg(hx + 0.4, hy, hx + 5.4, y0 + 4.2, 1, H, c('leg'), c('hoof'), out); leg(fx - 1, hy, fx + 4, y0 + 4, -1, F, c('leg'), c('hoof'), out);
  };
  if (S.crest) { line(S.crest, c('line'), 0.6); fill(S.crest, c('dark')); }
  if (type !== 'boar') { const t = fn => type === 'wolf' ? at(-9, -11, 0.5, fn) : fn(); t(() => { line(S.tail, c('line'), 1.1); fill(S.tail, type === 'deer' ? '#e9dcc2' : c('body')); }); }
  line(S.trunk, c('line'), 0.85); if (neck) at1(() => line(S.neck, c('line'), 0.85)); at2(() => line(S.head, c('line'), 0.85)); legs(c('line'));
  legs();
  fill(S.trunk, c('body'));
  clipped(S.trunk, () => {
    ellipse(0, type === 'boar' ? -4.4 : -7.6, 9.5, 2.4, c('belly'));
    ellipse(-2, type === 'boar' ? -15 : -16.4, 9, 2.4, c(type === 'wolf' ? 'dark' : 'light'));
    if (left < 0.85) {   // carne à mostra, cresce com a coleta
      const k = Math.min(1, (0.85 - left) / 0.55), y = type === 'boar' ? -9.6 : type === 'wolf' ? -10.8 : -13;
      ellipse(-0.4, y, 3 + 5 * k, 1.8 + 2.4 * k, shade('#8e2b22', rot > 0.5 ? 0.6 : 1)); ellipse(-1, y - 0.6, 2 + 4 * k, 0.9 + 1.4 * k, shade('#b8483a', rot > 0.5 ? 0.6 : 1));
      if (k > 0.4) for (let i = -2; i <= 2; i++) { ctx.strokeStyle = '#ecdfc6'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(i * 1.9, y - 2.9 * k); ctx.quadraticCurveTo(i * 1.9 - 1.3, y, i * 1.9 - 0.2, y + 2.9 * k); ctx.stroke(); }
    }
    if (rot > 0.5) { ctx.fillStyle = `rgba(92,112,52,${(rot - 0.5) * 0.8})`; ctx.fillRect(-14, -22, 28, 24); }
  });
  if (neck) at1(() => { fill(S.neck, c('body')); clipped(S.neck, () => ellipse(type === 'wolf' ? 4.6 : 5, type === 'wolf' ? 1.4 : -4, type === 'wolf' ? 3 : 1.8, 6, c('belly'))); });
  at2(() => {
    fill(S.head, c('body')); clipped(S.head, () => ellipse(4, type === 'boar' ? 5.4 : 2.6, 5, 1.6, c('belly')));
    line(S.ear, c('line'), 0.8); fill(S.ear, c('dark'));
    if (type === 'deer') at(0.6, -2.6, -0.1, () => { line(S.horn, c('line'), 1.9); line(S.horn, '#dcc89c', 1.05); });
    if (type === 'boar') { line(S.tusk, c('line'), 0.8); fill(S.tusk, '#f1e8d0'); ellipse(10.5, 2.8, 1.1, 2, '#9a6a64'); line('M2.6-1.4L4-1', '#120a05', 0.6); }
    else { dot(type === 'deer' ? 7.2 : 8.4, 0.7, 0.75, '#17120f'); line('M1.3-.7L2.7-.5', '#120a05', 0.55); }   // olho fechado
  });
  ctx.restore();
  if (rot > 0.45) for (let i = 0; i < 4; i++) { const t = G.time * 4 + i * 1.7 + r.x; dot(Math.cos(t) * 8, -10 + Math.sin(t * 1.3) * 4, 0.6, '#1b1b1b'); }   // moscas
}
