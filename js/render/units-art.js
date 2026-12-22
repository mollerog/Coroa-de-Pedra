// =====================================================================
// ARTE DAS UNIDADES (padrão dos animais, ver fauna-art.js): silhueta em curvas,
// contorno fino por baixo, joelho e cotovelo calculados, arma presa à mão.
// A figura olha para a direita, em três quartos: a mão da ARMA é a de perto
// (na frente do corpo, o golpe sempre aparece) e a do ESCUDO é a de longe.
// O tronco tem a origem no quadril: serve igual a pé e montado.
// Uma tropa = um `kit` (elmo, proteção, escudo, arma) por era e nível (`tierOf`).
// =====================================================================
import { TEAM_COLORS, TEAM_COLORS_DARK, UNITS } from '../config.js';
import { G, cam, cityOn } from '../state.js';
import { ctx, canvas, ellipse, style } from './draw.js';
import { drawCached } from './cache.js';
import { shade } from './palette.js';
import { TAU, dot, fill, line, at, clipped, paw, limb, leg } from './fauna-art.js';
import { toolOf, drawHaul } from './sprites.js';

const OUT = '#2a1b13', SKIN = '#e6bb91', SKIN_DK = '#c48f66', HAIR = '#5a3a22';
const STEEL = '#c6ccd3', STEEL_DK = '#8b939c', EDGE = '#f3f6f8', MAIL = '#8d949c', WOOD = '#7a5432', WOOD_LT = '#a97c4c', LEATHER = '#6e4a2c', GOLD = '#e9b93a';
const cache = {};
const tint = (c, k) => cache[c + k] || (cache[c + k] = shade(c, k));
const lerp = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), ease = t => t * t * (3 - 2 * t);
let near = true;   // de perto (zoom ≥ 0,7): textura e enfeites; de longe só a forma

// peça = contorno por baixo + cor + pintura recortada na silhueta
function part(d, color, paint, w = 0.95) { line(d, OUT, w); fill(d, color); if (paint) clipped(d, paint); }
function stick(x0, y0, x1, y1, w, color) {
  ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
  ctx.strokeStyle = OUT; ctx.lineWidth = w + 0.9; ctx.stroke(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
}

// Nível da tropa (0, 1, 2): `u.tier` manda (vitrine e ícones); senão, a pesquisa
const TIER_TECH = { soldier: 'longspear', archer: 'longbow', cavalry: 'barding' };
const tierOf = u => u.tier ?? (TIER_TECH[u.type] && cityOn(u.team, TIER_TECH[u.type]) ? 1 : 0);

// ---------- corpo ----------
const TORSO = 'M-3.9-7.6C-3.4-9.3-1.6-9.9.4-9.9C2.6-9.9 4.2-9 4.5-7.4C4.8-5 4.2-3 3.8-1.2L-3.6-1C-4-3-4.4-5.4-3.9-7.6Z';
const TUNIC = 'M-3.9-7.6C-3.4-9.3-1.6-9.9.4-9.9C2.6-9.9 4.2-9 4.5-7.4C4.8-5 4-2.8 3.9-1.2C4.4.6 4.9 1.8 5.2 3C2.6 4.1-2.4 4.2-4.9 3.2C-4.6 1.8-4 .4-3.7-1.2C-4-3-4.4-5.4-3.9-7.6Z';
const LONG = 'M-3.7-1.2L3.9-1.2C4.6.8 5.1 2.8 5.3 4.5C2.6 5.6-2.4 5.7-5 4.7C-4.7 2.8-4.2.6-3.7-1.2Z';                       // saia comprida da cota
const TABARD = 'M-2.6-9.6C-.6-10.2 2-10.1 3.5-9.2C3.4-6 3-3.4 3-1.2C3.3.6 3.7 2.2 3.9 3.7C2 4.3-1 4.4-2.7 4C-2.5 2.4-2.2 1-2.2-1.2C-2.2-4-2.8-7-2.6-9.6Z';
const FACE = 'M-2.7-.8C-2.6-3-.8-3.9.8-3.8C2.5-3.6 3.3-2.2 3.2-.8L4 .5C4 .9 3.6 1.1 3.2 1.1C3.2 2.5 2.2 3.4 1 3.3C-1.2 3.2-2.8 1.5-2.7-.8Z';
const HAIRD = 'M2.6-2.6C1.6-4.6-1.2-4.8-2.5-3.2C-3.8-1.6-3.4 1-2.4 2.4C-1.6 2.2-1.2 1-1.1-.2C-.4-.8 0-1.6 .1-2.4C1-2 1.8-2.2 2.6-2.6Z';

const LEG_N = { up: 5, low: 5.2, w0: 2, w1: 1.5, w2: 1.25, toe: 1.7 }, LEG_F = { ...LEG_N, w0: 1.8, w1: 1.35, w2: 1.15 };
const HIP = -10.6;

// passo: devolve a altura do quadril e os dois pés
function stride(u) {
  const t = G.time * 2.07 + u.id * 0.16;   // mesmo ritmo do desenho antigo (13 rad/s)
  if (u.walking) return { t, y: HIP + 0.8 - Math.abs(Math.sin(t * TAU)) * 1.2, n: paw(t, 4.7, 3, 0.55), f: paw(t + 0.5, 4.7, 3, 0.55), sw: Math.cos(t * TAU) };
  return { t, y: HIP + Math.sin(G.time * 1.9 + u.id) * 0.12, n: [-1.1, 0], f: [1.5, 0], sw: 0 };
}
function humanLeg(far, g, pants, boot) {
  const L = far ? LEG_F : LEG_N, hx = far ? 1.5 : -1.1, [fx, fy] = far ? g.f : g.n, y = g.y + 0.6;
  const X = hx * 0.4 + fx, Y = fy - (far ? 0.7 : 0);
  leg(hx, y, X, Y, -1, L, pants, boot, OUT); leg(hx, y, X, Y, -1, L, pants, boot);
  // cano da bota
  ctx.strokeStyle = boot; ctx.lineWidth = L.w2 * 2; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(X, Y - 0.8); ctx.lineTo(X - (u0(fx)) * 0.5, Y - 3); ctx.stroke();
}
const u0 = v => Math.max(-1, Math.min(1, v / 4));

// braço: ombro → cotovelo → mão. bend 1 = cotovelo para trás e para baixo
function arm(sx, sy, hx, hy, bend, sleeve, glove, w = 1.45) {
  const dx = hx - sx, dy = hy - sy, a = 4.5, b = 4.6, d = Math.min(a + b - 0.05, Math.hypot(dx, dy)) || 1, ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
  const k = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - k * k)), jx = sx + ux * k - uy * h * bend, jy = sy + uy * k + ux * h * bend;
  const X = sx + ux * d, Y = sy + uy * d;
  ctx.beginPath(); limb(sx, sy, jx, jy, w + 0.15, w); limb(jx, jy, X, Y, w, w * 0.8); ctx.moveTo(sx + w, sy); ctx.arc(sx, sy, w + 0.15, 0, TAU, true);
  ctx.strokeStyle = OUT; ctx.lineWidth = 0.9; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = sleeve; ctx.fill();
  dot(X, Y, 1.5, OUT); dot(X, Y, 1.15, glove);
  return [X, Y];
}

function face(beard) {
  part(FACE, SKIN, near && (() => { ellipse(-1.6, 1.4, 1.9, 2.6, 'rgba(150,88,52,.35)'); if (beard) fill('M-1.6 .8C0 1.4 1.8 1.6 3.4 1.2L3.4 4L-1.6 4Z', beard); }));
  dot(2, -0.5, 0.55, '#22140c');
  if (near) line('M1.2-1.6C1.8-1.9 2.4-1.9 2.8-1.6', HAIR, 0.55);
}

// ---------- elmos e chapéus (origem = centro da cabeça) ----------
const HATS = {
  straw() {
    face(); fill(HAIRD, HAIR);
    part('M-3-2.4C-2.6-5.6-.8-6.4.6-6.3C2.4-6.2 3.4-4.8 3.6-2.4Z', '#d8b765');
    part('M-6.2-1.3C-4-3.2 4.6-3.7 7-1.9C5-.9-3.8-.5-6.2-1.3Z', '#e3c674', () => ellipse(1, -0.8, 6, 0.8, '#b58f45'));
    if (near) line('M-2.8-3C-.6-2.4 2-2.5 3.5-3', '#8a5a2b', 0.8);
  },
  hood(c) {
    face();
    part('M3-2.7C2.4-4.9.4-5.4-1.4-4.8C-3.6-4-4.4-1.8-4.2.6C-4.1 2.4-4.8 3.4-5.2 4.6C-2.6 5.6 1.6 5.6 4 4.6C2.6 3.8 1 3.2.4 1.6C-.2-.2.6-2 3-2.7Z', c, () => { ellipse(-1, -4.4, 3.4, 1.2, tint(c, 1.3)); ellipse(-3.8, 2.6, 1.6, 3, tint(c, 0.7)); });
  },
  felt(c, gold) {
    face(); fill(HAIRD, HAIR);
    part('M-3-2.3C-3-5.2-1.6-6.6.6-6.2C2.6-6.4 3.6-4.6 3.5-2.3Z', '#6a4e36', () => ellipse(-0.6, -5.8, 2.6, 1.2, '#8d6b4b'));
    part('M-5.4-1.2C-3.6-3.2 4-3.4 6-2C4.4-.8-3.6-.4-5.4-1.2Z', '#5a412c');
    line('M-2.9-2.9C-.8-2.2 2-2.4 3.4-2.9', gold ? GOLD : '#c9b48a', 0.8);
    if (near) { line('M-1.6-3.6C-3.4-5.4-5.2-6.6-6.8-6.8', OUT, 1.5); line('M-1.6-3.6C-3.4-5.4-5.2-6.6-6.8-6.8', gold ? GOLD : '#efe6d0', 0.8); }
  },
  leather() {
    face(HAIR);
    part('M-3.1.8C-3.8-2.8-2-5.2.6-5.1C2.8-5 3.7-3.4 3.5-1.9L.6-1.7L.2 1.4L-1.8 2Z', '#80573a', () => { ellipse(-0.6, -4.4, 2.6, 1.1, '#a97c55'); });
    if (near) line('M.6-5C.8-3.8 .8-2.8.6-1.8M-3.2-1.8L3.4-2', '#4f3320', 0.6);
  },
  nasal() {
    face(HAIR);
    part('M-3.2 3.2C-4.2 0-3.6-2.6-2.6-3.2L3.4-2.4L1.2-1.8C.6 0 .8 1.8 1.2 3.6Z', MAIL);
    part('M-3.4-1.7C-3-4.4-.6-6.6.6-7.8C2-6.4 3.6-4.2 3.8-1.9Z', STEEL, () => { fill('M.8-8L4.4-1L1.8-1.6Z', STEEL_DK); ellipse(-1.2, -4.2, 0.7, 1.8, EDGE); });
    line('M-3.4-1.8L3.8-2', OUT, 1.5); line('M-3.4-1.8L3.8-2', STEEL_DK, 0.8); line('M3.3-2L3.8.6', OUT, 1.5); line('M3.3-2L3.8.6', STEEL, 0.8);
  },
  kettle(c, gold) {   // chapéu de ferro
    face(); fill(HAIRD, HAIR);
    part('M-3.1-2.2C-3-5-1-6.6.6-6.5C2.4-6.4 3.6-4.8 3.6-2.2Z', STEEL, () => { ellipse(3, -3.6, 1.7, 3, STEEL_DK); ellipse(-1.2, -4.8, 1, 1.2, EDGE); });
    part('M-5.4-1C-3.8-2.9 4.2-3.2 6.2-1.6C4.4-.5-3.6-.2-5.4-1Z', STEEL, () => ellipse(0.6, -0.7, 5.4, 0.7, STEEL_DK));
    if (gold) line('M-3-2.8C-1-2.2 2-2.3 3.5-2.8', GOLD, 0.8);
  },
  bascinet(c, gold) {   // Lanceiro IV–V: elmo pontudo com viseira de bico
    part('M-3.4 3.4C-4.6 1-4.2-2.6-2.6-4.4C-1.6-5.6-1-6.4-.6-7.2C1.4-6.2 3.6-4.2 3.6-1.6L3 3.6C1 4.4-1.8 4.2-3.4 3.4Z', STEEL, () => { ellipse(-3.4, 1, 1.4, 4, STEEL_DK); ellipse(-0.6, -4, 1, 1.8, EDGE); });
    part('M.4-2.4L3.6-2.2L6 1C5 2.2 3.6 2.9 1.6 3C.6 1.4.2-.6.4-2.4Z', tint(STEEL, 1.06), () => fill('M1.4 3.2L6.2.8L5 3.4Z', STEEL_DK));
    line('M1.6-.9L4.2-.7', '#17191c', 0.8); if (near) { dot(3, 1.2, 0.3, '#17191c'); dot(4.1, 1.2, 0.3, '#17191c'); }
    if (gold) line('M-3.6 2.4C-1.6 3.2 1 3.4 3 2.8', GOLD, 0.8);
  },
  helm(c, gold) {   // Espadachim: elmo fechado com penacho do time
    part('M-.6-5C-2.6-8.2-6-7.6-7.4-4.4C-7.6-2.4-7.2-.8-6.6.4C-5.6-2.4-3.4-3.6-1.6-3.6Z', c, near && (() => line('M-1.6-5C-4-6.4-6-4.4-6.8-1', tint(c, 1.35), 0.8)));
    part('M-3.2 3.2C-4-.6-3.6-3.4-2-4.8C-.4-5.8 2-5.6 3.2-4C4-2.8 4-1.4 4-.4L3.4 3.4C1.4 4.3-1.6 4.1-3.2 3.2Z', STEEL, () => { ellipse(-3, 1, 1.3, 4, STEEL_DK); ellipse(-0.6, -3.8, 1.6, 1, EDGE); });
    line('M.8-1.1L4-.9', '#17191c', 1); line('M2.9-.8L2.7 2.6', gold ? GOLD : STEEL_DK, 0.7);
    if (gold) line('M-3-1.8C-1-2.4 2-2.6 3.8-2.4', GOLD, 0.8);
  },
  coif(c) {   // Espadachim III / Cavaleiro II–III: touca de malha e elmo redondo com penacho
    face(HAIR);
    part('M-2.8-3L.8-2.4C.2-.4.4 1.6 1.4 3.2L3 4.6C.6 5.6-2.6 5.4-4.4 4.4C-3.8 2-4.4-.6-2.8-3Z', MAIL, near && (() => line('M-3.4 0L-.2 .2M-3.4 1.6L.2 1.8M-3.8 3.2L1.4 3.4', '#666d75', 0.45)));
    part('M-3.4-1.9C-3.6-4.6-1.6-6-.1-5.9C2.4-5.9 3.8-4.2 3.8-2.1Z', STEEL, () => { ellipse(3.2, -3.4, 1.5, 2.6, STEEL_DK); ellipse(-1.2, -4.6, 1.2, 0.9, EDGE); });
    line('M-3.4-2L3.8-2.2', OUT, 1.4); line('M-3.4-2L3.8-2.2', STEEL_DK, 0.7);
    part('M-.4-5.8C-.4-8-2.4-9.4-4.8-9C-4.4-7.6-3-6.4-1.4-5.6Z', c);
  },
};

// ---------- proteção (tronco) ----------
function torso(kind, team, color, era) {
  if (kind.endsWith('R')) {   // montado: sem saia, o tabardo acaba na cintura
    const p = kind === 'plateR', c = p ? STEEL : MAIL;
    part(TORSO, c, p ? () => ellipse(4.4, -4, 1.7, 5, STEEL_DK) : near && mesh);
    part('M-2.6-9.6C-.6-10.2 2-10.1 3.5-9.2C3.4-6 3-3.4 3.2.4L-2.4.6C-2.2-4-2.8-7-2.6-9.6Z', color, () => { ellipse(-1.4, -8.4, 2.2, 1.8, tint(color, 1.28)); ellipse(3.4, -3, 1.2, 6, tint(color, 0.68)); }, 0.7);
    line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', OUT, 2); line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', era >= 5 ? GOLD : LEATHER, 1.2);
    return;
  }
  const hi = tint(color, 1.28), lo = tint(color, 0.68), gold = era >= 5;
  const cloth = () => { ellipse(-1.8, -8.4, 3, 1.8, hi); ellipse(4.6, -2, 1.6, 8, lo); if (near) line('M-2 1L-2.6 4.6M.6 1L.6 5M2.6 .8L3.4 4.4', lo, 0.6); };
  if (kind === 'tunic') {   // aldeão e arqueiro
    part(TUNIC, color, cloth);
  } else if (kind === 'padded') {
    part(TUNIC, '#cbb68c', () => { ellipse(4.6, -2, 1.7, 8, '#a08a62'); if (near) line('M-2.6-9L-3.4 4.6M-.8-9.6L-1.4 5M1.2-9.6L1 5M3-9L3.4 4.6', '#92794f', 0.5); });
    part(TABARD, color, cloth, 0.7);
  } else if (kind === 'mail') {
    part(LONG, MAIL, near && mesh); part(TORSO, MAIL, near && mesh);
    part(TABARD, color, cloth, 0.7);
  } else {   // placa
    part(LONG, MAIL, near && mesh);
    part(TORSO, STEEL, () => { ellipse(4.4, -4, 1.7, 5, STEEL_DK); ellipse(-2, -7.4, 1.4, 1.6, EDGE); });
    part(TABARD, color, () => { cloth(); if (gold) line('M-2.8 3.6C-1 4.2 2 4.1 4 3.3', GOLD, 1.1); }, 0.7);
  }
  const belt = kind === 'tunic' && era === 1 ? '#d8c08a' : LEATHER;
  line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', OUT, 2); line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', belt, 1.2);
  if (era >= 3) dot(1.6, -0.7, 0.75, GOLD);
}
const mesh = () => line('M-5-8L5-8M-5-6.6L5-6.6M-5-5.2L5-5.2M-5-3.8L5-3.8M-5 .6L6 .6M-5 2L6 2M-5 3.4L6 3.4M-5 4.8L6 4.8', '#6c737b', 0.4);
function pauldron(era) { part('M-5.2-6.4C-5.2-8.8-3.6-9.8-2-9.5C-.6-9.2 0-8 0-6.6C-1.8-5.6-3.8-5.6-5.2-6.4Z', STEEL, () => ellipse(-3, -8.6, 1.4, 0.8, EDGE), 0.9); if (era >= 5) line('M-5-6.5C-3.6-5.8-1.8-5.8-.2-6.7', GOLD, 0.7); }

// ---------- escudos (origem = mão de longe) ----------
function shield(kind, color, era) {
  if (kind === 'round') {
    ellipse(0, 0, 4.9, 6, OUT); ellipse(0, 0, 4.4, 5.5, WOOD_LT); ellipse(0.1, 0, 3.6, 4.7, color); ellipse(-1, -1.8, 1.8, 2, tint(color, 1.25));
    if (near) line('M.2-4.6L.2 4.6M-3.4 0L3.6 0', tint(color, 0.7), 0.6);
    dot(0.2, 0, 1.6, OUT); dot(0.2, 0, 1.2, STEEL); return;
  }
  const d = kind === 'kite' ? 'M-4-4.4C-2.6-6.6 2.6-6.6 4.2-4.6C4.4-.4 2.8 4.4.6 8.2C-2.2 4.6-4-.2-4-4.4Z' : 'M-4.2-5.4C-1.6-4.8 1.6-4.8 4.4-5.6C4.8-.6 3.4 3.8.4 6.6C-2.8 4-4.4-.4-4.2-5.4Z';
  line(d, OUT, 2.4); line(d, era >= 5 ? GOLD : '#ece2c8', 1.5); fill(d, color);
  clipped(d, () => { ellipse(-2.4, -3, 2.2, 4, tint(color, 1.25)); ellipse(4, 1, 1.8, 7, tint(color, 0.7)); line(kind === 'kite' ? 'M.2-6L.4 8M-4-2L4.4-2' : 'M-4.6-4L.4 .8L5-4.2', era >= 5 ? GOLD : '#ece2c8', 1.1); });
}

// ---------- armas (origem = mão; a arma aponta para cima) ----------
function spear(tier, color) {
  const top = [-21, -27, -25][tier];
  stick(0, 12.5, 0, top, 1.15, WOOD_LT);
  if (tier === 2) {   // alabarda: machado, gancho e ponta
    part(`M.4-24L.4-17.4C2.6-17.2 4.6-16 5.4-14.8C6.4-17.8 6.2-21.6 4.8-24.4C3.6-23.2 2-22.6 .4-22.4Z`, STEEL, () => line('M5.4-14.8C6.4-17.8 6.2-21.6 4.8-24.4', EDGE, 1));
    part('M-.4-21.4L-4-20.2L-.4-18.6Z', STEEL_DK); part('M-1-24.4L0-31.6L1-24.4Z', STEEL);
  } else {
    const s = tier ? 1.15 : 1;
    at(0, top, 0, () => { ctx.scale(s, s); part('M-.7.6L-1.9-2.6L0-7.4L1.9-2.6L.7.6Z', STEEL, () => fill('M0-8L0 1L3 1L3-4Z', STEEL_DK)); });
    if (tier) part(`M-.5 ${top + 2.4}L-7.4 ${top + 3.6}L-5.4 ${top + 5.2}L-7.4 ${top + 7}L-.5 ${top + 7.2}Z`, color);
  }
}
function sword(k, gold) {
  at(0, 0, 0, () => {
    ctx.scale(k, k);
    part('M-1.05-1.4L-.95-14.4L0-17L.95-14.4L1.05-1.4Z', STEEL, () => line('M-.8-1.4L-.7-15', EDGE, 0.8));
    line('M-2.9-1.3L2.9-1.3', OUT, 2.3); line('M-2.9-1.3L2.9-1.3', gold ? GOLD : '#b98f45', 1.3);
    line('M0-.4L0 2.6', OUT, 2.1); line('M0-.4L0 2.6', LEATHER, 1.2); dot(0, 3.2, 1.2, OUT); dot(0, 3.2, 0.85, gold ? GOLD : '#b98f45');
  });
}
// rastro do golpe: meia-lua clara que some depressa
function slash(p, r0, a0, a1) {
  if (p <= 0 || p >= 1) return;
  ctx.globalAlpha = 0.5 * (1 - p); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r0, a0, a1); ctx.arc(-2.6, 1.2, r0 * 0.86, a1, a0, true); ctx.fill(); ctx.globalAlpha = 1;
}

// Golpe: 0 = guarda, −1 = armado (recuo antes de bater), 1 = no alvo.
// O dano sai quando attackAnim nasce (0,3 s): a arma já está no alvo no 1º quadro e volta devagar.
function blow(u) {
  if (u.attackAnim > 0) { const p = 1 - u.attackAnim / 0.3; return { v: p < 0.1 ? 1 : lerp(1, 0.1, ease((p - 0.1) / 0.9)), p }; }
  if (u.state === 'attack' && !u.walking && u.cooldown < 0.35) return { v: -ease(clamp(1 - u.cooldown / 0.35)), p: 0 };
  return { v: 0, p: 0 };
}

// ---------- tropas a pé ----------
const pants = '#6b5641', BOOT = '#3d291b';
function kitOf(u, era) {
  if (u.type === 'soldier') return { armor: ['padded', 'padded', 'mail', 'plate', 'plate'][era - 1], hat: ['leather', 'leather', 'nasal', 'bascinet', 'bascinet'][era - 1], shield: tierOf(u) === 2 ? null : era <= 2 ? 'round' : era === 3 ? 'kite' : 'heater', sleeve: ['#cbb68c', '#cbb68c', MAIL, STEEL, STEEL][era - 1] };
  if (u.type === 'swordsman') return { armor: era <= 3 ? 'mail' : 'plate', hat: era <= 3 ? 'coif' : 'helm', shield: era <= 3 ? 'round' : 'heater', sleeve: era <= 3 ? MAIL : STEEL };
  return { armor: 'tunic', hat: era <= 3 ? 'hood' : 'kettle', sleeve: era >= 4 ? MAIL : '#d9c79c' };
}

function drawInfantry(u, color, era) {
  const K = kitOf(u, era), g = stride(u), b = blow(u), tier = tierOf(u), spearman = u.type === 'soldier', plate = K.armor === 'plate';
  const legC = plate ? STEEL_DK : era === 3 ? '#5f5a55' : pants, boot = plate ? '#5d646c' : BOOT, glove = plate ? STEEL : K.armor === 'mail' ? LEATHER : SKIN;
  const lunge = Math.max(0, b.v) * 2.2;
  if (!u.walking && b.v) { g.f = [1.5 + lunge * 1.1, 0]; g.n = [-1.1 - Math.abs(b.v) * 1.6, 0]; g.y += Math.max(0, b.v) * 0.7; }
  humanLeg(true, g, tint(legC, 0.7), tint(boot, 0.8)); humanLeg(false, g, legC, boot);
  at(lunge, g.y, (u.walking ? 0.05 : 0) + b.v * 0.13, () => {
    const two = spearman && tier === 2, sx = 6.6 - Math.min(0, b.v) * 0.6 - Math.max(0, b.v) * 1.6, sy = -4.4 + g.sw * 0.4;
    if (!two) arm(3.4, -7.8, sx - 1, sy, 1, tint(K.sleeve, 0.75), glove);
    else if (!b.v) arm(3.4, -7.8, 4.4 + g.sw * 2, 0.2, 1, tint(K.sleeve, 0.75), glove);
    torso(K.armor, u.team, color, era);
    at(0.9, -13, b.v * -0.06, () => HATS[K.hat](color, era >= 5));
    if (!two) at(sx, sy, -0.04 + g.sw * 0.03, () => shield(K.shield, color, era));
    if (spearman) {
      const hit = b.v !== 0, reach = Math.max(0, b.v), back = Math.max(0, -b.v);
      const hx = hit ? 1 + reach * 5.4 - back * 5 : -5.2 + g.sw * 0.5, hy = hit ? -5.6 : -3.2, ang = hit ? 1.5 : 0.03 + g.sw * 0.02;
      
      if (two && hit) arm(3.4, -7.8, hx + 5, hy - 0.4, 1, tint(K.sleeve, 0.85), glove);   // alabarda: as duas mãos na haste
      at(hx, hy, ang, () => spear(tier, color));
      arm(-2.6, -7.6, hx, hy, 1, K.sleeve, glove);
    } else {
      const ang = b.v > 0 ? lerp(-0.5, 1.75, b.v) : lerp(-0.22, -0.95, -b.v) + g.sw * 0.06;
      const hx = b.v > 0 ? lerp(-3.4, 4.6, b.v) : lerp(-5, -4.6, -b.v) + g.sw * 0.6, hy = b.v > 0 ? lerp(-13, -6.6, b.v) : lerp(-3, -12.4, -b.v);
      if (b.v > 0) at(-0.6, -7.4, 0, () => slash(b.p, 20, -1.75, 0.2));
      at(hx, hy, ang, () => sword(tier ? 1.18 : 1, era >= 5));
      arm(-2.6, -7.6, hx, hy, 1, K.sleeve, glove);
    }
    if (plate) pauldron(era);
  });
}

// ---------- arqueiro ----------
// Parado segura o arco baixo; em combate vira de lado, estica o braço do arco e puxa a corda até o rosto.
function bow(R, pull, nock) {
  const t = 1 - pull * 0.12, d = `M${-1.6 - pull * 1.4} ${-R * t}C${1.2} ${-R * 0.72} ${1.5} -2 .2 0C${1.5} 2 ${1.2} ${R * 0.72} ${-1.6 - pull * 1.4} ${R * t}`;
  const c = new Path2D(d);   // muda a cada quadro: fora do cache de caminhos
  ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = OUT; ctx.lineWidth = 2.3; ctx.stroke(c); ctx.strokeStyle = WOOD_LT; ctx.lineWidth = 1.35; ctx.stroke(c);
  ctx.strokeStyle = '#f1ead8'; ctx.lineWidth = 0.55; ctx.beginPath(); ctx.moveTo(-1.6 - pull * 1.4, -R * t); ctx.lineTo(nock[0], nock[1]); ctx.lineTo(-1.6 - pull * 1.4, R * t); ctx.stroke();
}
function drawBowman(u, color, era) {
  const K = kitOf(u, era), g = stride(u), tier = tierOf(u), R = [9, 11, 13][tier], dark = TEAM_COLORS_DARK[u.team];
  const fight = u.state === 'attack' && !u.walking, shot = u.attackAnim > 0, pull = fight && !shot ? ease(clamp(1.15 - u.cooldown / UNITS.archer.cd)) : 0;
  if (fight || shot) { g.f = [3.2, 0]; g.n = [-2.6, 0]; g.y += 0.5; }
  humanLeg(true, g, tint(pants, 0.7), tint(BOOT, 0.8)); humanLeg(false, g, pants, BOOT);
  at(0, g.y, fight || shot ? -0.05 : u.walking ? 0.05 : 0, () => {
    // aljava nas costas
    at(-4.4, -5.4, -0.42, () => { line('M-1-6.4L-1.4-9.4M.4-6.4L.4-9.8M1.4-6.4L2-9', '#f1ead8', 0.9); part('M-1.7-6.6L1.9-6.6L1.5 3.6L-1.3 3.6Z', LEATHER, () => { line('M-2-5.2L2-5.2M-2 1.8L2 1.8', '#a97c4c', 0.8); }); });
    const aim = fight || shot, bx = aim ? 9.6 : 7 + g.sw * 0.4, by = aim ? -8.8 : -3.4;
    const nx = lerp(bx - 1.7, 1.6, pull), ny = by;
    arm(3.2, -7.8, bx, by, aim ? 0.6 : 1, tint(K.sleeve, 0.78), SKIN);
    torso(K.armor, u.team, color, era);
    if (near) line('M-3.4-8.4L3.6-2', OUT, 1.6); line('M-3.4-8.4L3.6-2', LEATHER, 1);
    at(0.9, -13, 0, () => HATS[K.hat](dark, era >= 5));
    at(bx, by, aim ? 0 : 0.32, () => bow(R, pull, aim ? [nx - bx, 0] : [-1.6, 0]));
    dot(bx, by, 1.4, OUT); dot(bx, by, 1.05, LEATHER);
    if (pull > 0.1) { stick(nx, ny, nx + 10.4, ny, 0.5, '#d8c08a'); at(nx, ny, 0, () => part('M10.4-1.2L13.4 0L10.4 1.2Z', STEEL, null, 0.7)); }
    if (aim) arm(-2.4, -7.6, shot ? -1.6 : nx - 0.4, shot ? -9.4 : ny, 1, K.sleeve, SKIN);
    else arm(-2.6, -7.6, -3.8 - g.sw * 1.8, 0.4, 1, K.sleeve, SKIN);
  });
}

// ---------- aldeão ----------
const VCLOTH = ['#e0cfa4', '#d8c59a'];
function drawVillager(u, color, era) {
  const g = stride(u), dark = u.hitFlash > 0 ? '#fff' : TEAM_COLORS_DARK[u.team], sleeve = era >= 3 ? dark : VCLOTH[era - 1];
  const haul = hauls(u), kind = u.working ? toolOf(u) : null, load = u.carry && !u.working && !haul ? u.carryType : null;
  const t = G.time + u.id * 0.37, legC = era === 1 ? '#9a8262' : pants, boot = era === 1 ? '#8a6a45' : BOOT;
  const S = { axe: 11, pick: 7, hammer: 13, sickle: 9, basket: 6 }[kind] || 0, swing = Math.sin(t * S);   // 1 = ferramenta no alvo
  if (kind) { g.f = [2.8, 0]; g.n = [-2, 0]; g.y += 0.5 + (kind === 'sickle' || kind === 'basket' ? 1.4 : 0); }
  humanLeg(true, g, tint(legC, 0.72), tint(boot, 0.8)); humanLeg(false, g, legC, boot);
  const lean = kind === 'sickle' || kind === 'basket' ? 0.42 + swing * 0.05 : kind ? 0.12 + swing * 0.13 : load ? 0.1 : u.walking ? 0.05 : 0;
  at(0, g.y, lean, () => {
    const armsF = (x, y) => arm(3.2, -7.8, x, y, 1, tint(sleeve, 0.78), SKIN), armN = (x, y) => arm(-2.4, -7.6, x, y, 1, sleeve, SKIN);
    if (load === 'wood') { }   // vai no ombro, por cima
    else if (!kind && !haul && !load) armsF(3.6 + g.sw * 2.4, 0.4);
    torso('tunic', u.team, color, era);
    if (near && era >= 2) part('M-3.9-.2L-1.5 .1L-1.4 2.8C-2.2 3.5-3.6 3.3-4.2 2.6Z', LEATHER);   // bolsa
    if (era >= 5) line('M-4.9 2.7C-2.4 3.7 2.6 3.6 5.2 2.5', GOLD, 0.9);
    at(0.9, -13, -lean * 0.5, () => HATS[era <= 2 ? 'straw' : era === 3 ? 'hood' : 'felt'](era === 3 ? '#8c7556' : color, era >= 5));
    if (load) { carry(load, u, armsF, armN); return; }
    if (haul) { armsF(6, -1.4); armN(4.6, -0.6); return; }
    if (!kind) { armN(-2.6 - g.sw * 2.6, 0.5); return; }
    if (kind === 'basket') {
      at(5.4, 1.4, -lean, () => { part('M-3.4-1.6L3.4-1.6L2.4 2.6L-2.4 2.6Z', '#b98f55', near && (() => line('M-3.4 0L3.4 0M-3 1.4L3 1.4', '#8a6535', 0.6))); for (const [x, y] of [[-2, -2], [0, -2.6], [2, -2], [-1, -1.8], [1, -1.8]]) dot(x, y, 1, '#d8323a'); });
      armsF(5.6, 0.6); armN(5 + swing * 1.8, -4.4 - swing * 1.4); return;
    }
    // machado, picareta: as duas mãos no cabo; martelo e foice: a mão de perto
    const w = (swing + 1) / 2, two = kind === 'axe' || kind === 'pick', ang = kind === 'sickle' ? 1.5 + swing * 0.5 : lerp(kind === 'pick' ? -0.9 : -0.6, kind === 'hammer' ? 1.35 : 1.6, w);
    const hx = kind === 'sickle' ? 5.2 + swing * 1.2 : lerp(-0.4, 4.4, w), hy = kind === 'sickle' ? -1.4 : lerp(two ? -9 : -11.6, two ? -5 : -5.6, w);
    if (two) armsF(hx + Math.sin(ang) * 4, hy - Math.cos(ang) * 4); else armsF(5.6, -2.4);
    at(hx, hy, ang, () => tool(kind, u.team));
    armN(hx, hy);
  });
}
function tool(kind, team) {
  if (kind === 'sickle') { stick(0, 1.4, 0, -2.6, 1.1, WOOD_LT); line('M0-2.8C-2.6-4.6-2.4-9 1.6-9.4C4-9.4 5.4-8 5.8-6', OUT, 2.2); line('M0-2.8C-2.6-4.6-2.4-9 1.6-9.4C4-9.4 5.4-8 5.8-6', STEEL, 1.2); return; }
  const big = kind === 'pick' && cityOn(team, 'mining'), top = kind === 'hammer' ? -8 : big ? -13.4 : -12;
  stick(0, 2.6, 0, top, 1.15, WOOD_LT);
  at(0, top, 0, () => {
    if (kind === 'axe') { part('M-.6-.8L1-1C2.6-1.4 4-2.4 5-3.6C6-1 6 2 5 4.4C3.8 3.2 2.4 2.4 1 2.2L-.6 2Z', STEEL, () => line('M5-3.6C6-1 6 2 5 4.4', EDGE, 1.3)); if (cityOn(team, 'axe')) part('M.6-.8L-1-1C-2.6-1.4-4-2.4-5-3.6C-6-1-6 2-5 4.4C-3.8 3.2-2.4 2.4-1 2.2L.6 2Z', STEEL); }
    else if (kind === 'pick') { ctx.scale(big ? 1.2 : 1, big ? 1.2 : 1); part('M-6 2.8C-4.6-.4-2.4-1.6 0-1.6C2.4-1.6 4.6-.4 6 2.8C3.8 1.2 2 .7 0 .7C-2 .7-3.8 1.2-6 2.8Z', big ? STEEL : '#9aa1a9'); }
    else part('M-3.2-1.6L3.4-1.6L3.4 1.6L-3.2 1.6Z', '#a3aab1', () => ellipse(0, -1.4, 3.6, 0.7, EDGE));
  });
}
// Carga na mão: tora no ombro, saco de ouro nas costas, cesto de comida e bloco de pedra nos braços
function carry(type, u, armF, armN) {
  if (type === 'wood') {
    const saw = cityOn(u.team, 'bowsaw');
    at(-0.4, -9.8, -0.12, () => { for (const [y, c] of [[-1.6, '#8a5f38'], [1, '#9b6d42']]) { ctx.save(); ctx.translate(0, y); if (saw) part('M-9-1.2L9-1.2L9 1.2L-9 1.2Z', c === '#8a5f38' ? '#c99a62' : '#dcb27a'); else { part('M-9-1.4L8.6-1.4C10-1.4 10 1.4 8.6 1.4L-9 1.4C-10-1-10-1-9-1.4Z', c, () => line('M-9-.7L8-.7', tint(c, 1.35), 0.6)); ellipse(8.8, 0, 0.9, 1.3, '#e2bd86'); } ctx.restore(); } });
    armN(1.6, -9.4); return;
  }
  if (type === 'gold') {
    part('M-9.6-1.6C-10.6-5.4-8.4-9-5-9.4L-3.4-10.6L-1.8-9.2C-1.6-5.6-2-2.4-3.4-.4C-5.4 .8-8.6.6-9.6-1.6Z', '#c7a876', () => { ellipse(-6.6, -7, 2.4, 2, '#e2c99a'); ellipse(-4, -1.4, 4, 1.6, '#9a7d4f'); });
    for (const [x, y] of [[-4.6, -10.4], [-3, -11], [-2, -10]]) { dot(x, y, 1.35, OUT); dot(x, y, 1, '#f5c623'); }
    armN(-2, -9.6); return;
  }
  armF(6.8, -2);
  if (type === 'stone') part('M2.4-6.8L7.6-7.6L10.2-6L10-1.6L4.8-.6L2.4-2.2Z', '#c4bcab', () => { fill('M5-5.4L10.4-6.4L10.4-1L5 0Z', '#988f80'); fill('M2-6.8L7.6-8L10.4-6L5-5.2Z', '#ded7c7'); });
  else { for (const [x, y, c] of [[4, -5.4, '#d8323a'], [6.4, -6.2, '#e0b04a'], [8.6, -5.4, '#d8323a'], [5.2, -6.8, '#7fae4a']]) { dot(x, y, 1.9, OUT); dot(x, y, 1.5, c); } part('M2.2-4.8L10.4-4.8L9.2-.4L3.4-.4Z', '#b98f55', near && (() => line('M2.4-3.2L10.2-3.2M3-1.8L9.8-1.8', '#8a6535', 0.6))); }
  armN(4.2, -1);
}

// ---------- cavalo ----------
const HORSE = {
  reach: 3.6,
  hind: { x: -7.6, y: -13, foot: -0.6, up: 6.6, low: 7.2, w0: 2.9, w1: 1.2, w2: 0.9, toe: 0.7 },
  fore: { x: 6.4, y: -12.4, foot: 0.3, up: 6, low: 6.9, w0: 2.1, w1: 1.15, w2: 0.9, toe: 0.7 },
  trunk: 'M-11.4-14.4C-11.4-17.6-8.6-18.8-5.4-18.2C-2.6-17.6 0-17.2 2.8-17.6C5.4-18.4 8.2-18.8 9.8-17C11.4-15 11-11.6 9.4-9.8C7.4-8.2 4.6-8.4 2-8.6C-1.4-8.8-4-9.4-6-9.6C-8-8.6-10.4-9.2-11-11.2C-11.4-12.4-11.4-13.4-11.4-14.4Z',
  neck: 'M-4.4-1.2C-2.4-3.4-.6-7 1.2-9.8C2.4-11.4 4.6-11.2 6-9.6C6.8-7.6 6.6-5.4 6-3C5.4-.6 4.6 2.2 2.8 4.4C.2 5.4-4 2.6-4.4-1.2Z',
  mane: 'M3.4-11.4C1-11.6-.6-9.4-2-6.8C-3-4.8-4.4-3-6.2-1.8C-5.2-1-4.4-1.2-3.6-1.6L-3.2.4C-2-.6-1.4-1.6-.8-2.8L.2-1.2C1-3.4 1.4-5.2 2.2-7C2.8-8.4 3.8-9.8 4.6-10.6Z',
  head: 'M-2.8-1.4C-2-3.6.6-3.8 2.4-2.6C4.4-1.2 6.6 1 8.4 3C9.3 4.2 8.8 6 7.4 6.3C6 6.5 5 5.8 4 4.9C2.4 4 .4 3.9-1.2 2.9C-2.8 1.9-3.3.2-2.8-1.4Z',
  ear: 'M-1.2-2.6C-1.6-4.4-1.2-5.8-.2-6.9C.8-5.6 1.2-4.2.8-2.6Z',
  tail: 'M-10.4-16.8C-13.4-17.4-15.4-14.4-15.4-10.8C-15.4-8-16.2-6-17.2-4.6C-14.4-4.4-12.4-6.4-11.8-9C-11.4-11.2-11.2-13-10-14.2Z',
};
const HORSE_C = {
  cavalry: { body: '#93602f', light: '#bd8549', belly: '#6d4522', leg: '#7a4e28', farLeg: '#4a2f1a', hoof: '#1d130d', mane: '#33211a' },
};
const CLOTH = 'M-6.6-18.4C-3-17.6 2-17.4 5.6-18.4C6.4-15 6.4-11.4 5.8-7.6C2-6.6-4.2-6.8-7.2-7.8C-7.6-11.6-7.4-15.2-6.6-18.4Z';
function horseGait(u) {
  const t = G.time * 2.55 + u.id * 0.16, run = u.walking, ph = [0, 0.5, 0.1, 0.6];
  return { t, run, y: run ? -0.8 - Math.sin(t * TAU) * 1.2 : 0, tilt: run ? Math.cos(t * TAU) * 0.055 : 0, feet: ph.map((p, i) => run ? paw(t + p, 7, 4.4, 0.42) : [[0.9, -0.6, -0.6, 0.5][i], 0]) };
}
function horseLegs(g, C, far) {
  for (const out of [OUT, null]) for (const i of far ? [0, 1] : [2, 3]) {
    const L = i % 2 ? HORSE.fore : HORSE.hind, o = far ? 1.7 : 0, [fx, fy] = g.feet[i];
    leg(L.x + o, L.y + g.y, L.x + o + L.foot + fx, fy - (far ? 1.1 : 0), i % 2 ? -1 : 1, L, far ? C.farLeg : C.leg, C.hoof, out);
  }
}
function drawRider(u, color, era) {
  const C = HORSE_C[u.type], S = HORSE, g = horseGait(u), b = blow(u), tier = tierOf(u), plate = era >= 4, gold = era >= 5;
  ellipse(0, 0, 13, 4.4, 'rgba(0,0,0,.22)');
  const nod = g.run ? 0.26 + Math.sin(g.t * TAU) * 0.09 : Math.sin(G.time * 1.9 + u.id) * 0.04;
  const neck = fn => at(8, -15.6, nod, fn), head = fn => neck(() => at(4, -9.4, g.run ? -0.12 : 0.1, fn));
  horseLegs(g, C, true);
  at(0, g.y, g.tilt, () => at(-10, -16, g.run ? 0.5 + Math.sin(g.t * TAU) * 0.18 : Math.sin(G.time * 1.9 + u.id + 1) * 0.07, () => { ctx.translate(10, 16); part(S.tail, C.mane); }));
  horseLegs(g, C, false);
  at(0, g.y, g.tilt, () => {
    neck(() => line(S.neck, OUT, 0.95));
    part(S.trunk, C.body, () => { ellipse(0, -8.2, 11, 2.4, C.belly); ellipse(-7, -17.6, 5, 2, C.light); ellipse(8, -17, 3, 1.8, C.light); });
    neck(() => {
      fill(S.neck, C.body); clipped(S.neck, () => { ellipse(5.8, -3, 1.5, 7, C.light); });
      if (tier) { part('M-2.8-2C-1-4.4.4-7.4 1.8-9.6L6.4-8.4C6.6-5 5.6-.4 3.4 3.4C.6 3.4-2 1-2.8-2Z', STEEL, () => { ellipse(5.6, -3, 1.6, 7, EDGE); line('M-3-1.6L6 1.4M-1.2-4.2L7-1.8M.4-7L7.4-5', STEEL_DK, 0.8); }); if (gold) line('M-2.4-1.4C-1 1 1.4 2.8 3.4 3', GOLD, 0.8); }
    });
    head(() => {
      part(S.ear, C.body);
      part(S.head, C.body, () => { ellipse(1.4, -2.4, 3.6, 1.1, C.light); ellipse(7.6, 5, 2, 1.8, C.belly); });
      if (tier) part('M-1.6-2.8C.4-4 2.2-3 3.4-1.8L7.6 2.2L6.4 3.2C4 2 1.4 1-.6.6Z', STEEL, () => line('M0-2L6.6 2.6', EDGE, 0.9), 0.8);
      dot(1.9, -0.5, 0.75, '#140c08'); dot(1.7, -0.75, 0.22, '#fff'); dot(7.7, 4, 0.4, '#1c110b');
      line('M4.6-1L3.4 4.4M-1.6 1.8L4.2 2.6', OUT, 0.75); if (near) line('M3.9 3.2C1-.2-2 6-6 8', '#4a2f1a', 0.6);   // cabresto e rédea
    });
    neck(() => part(S.mane, C.mane, null, 0.7));
    // manta do time
    part(CLOTH, color, () => { ellipse(-4, -15, 3, 4, tint(color, 1.25)); ellipse(5.6, -11, 1.8, 7, tint(color, 0.7)); line('M-7.6-9C-4-8 2-7.8 6.2-8.8', gold ? GOLD : '#ece2c8', 1.1); });
    if (tier) part('M5-17.6C7.4-18.8 10-18 10.8-16C11.4-13.2 10.8-10.8 9.4-9C7.6-8 6-8.2 5-8.8C5.8-11.6 5.8-14.6 5-17.6Z', STEEL, () => { ellipse(9.8, -15, 1.4, 3, EDGE); line('M5-13.6L11-14.4M5-10.8L11-11.6', STEEL_DK, 0.7); });
    part('M-5.4-18.6C-5.6-20.4-4.8-21-4-20.6C-2-19 1.6-19 3-20.4C3.8-20.8 4.4-20 4-18.6C1.4-17.2-3-17.2-5.4-18.6Z', LEATHER);   // sela
    // cavaleiro: perna no estribo e tronco
    const hipY = -19 - (g.run ? Math.max(0, Math.sin(g.t * TAU + 1)) * 0.7 : 0), sleeve = plate ? STEEL : MAIL, glove = plate ? STEEL : LEATHER;
    leg(-0.6, hipY + 0.6, 2.8, -8.4, -1, { ...LEG_N, up: 5.6, low: 6 }, plate ? STEEL_DK : '#5f5a55', plate ? '#5d646c' : BOOT, OUT);
    leg(-0.6, hipY + 0.6, 2.8, -8.4, -1, { ...LEG_N, up: 5.6, low: 6 }, plate ? STEEL_DK : '#5f5a55', plate ? '#5d646c' : BOOT);
    at(-0.4, hipY, (g.run ? 0.12 : 0) + b.v * 0.16, () => {
      ctx.scale(0.95, 0.95);
      arm(3.4, -7.8, 6.6, -3, 1, tint(sleeve, 0.75), glove);
      torso(plate ? 'plateR' : 'mailR', u.team, color, era);
      at(0.9, -13, 0, () => HATS[era <= 3 ? 'coif' : 'helm'](color, gold));
      const ang = b.v > 0 ? lerp(-0.6, 2, b.v) : lerp(-0.15, -1, -b.v), hx = b.v > 0 ? lerp(-4, 3.4, b.v) : -5, hy = b.v > 0 ? lerp(-12.6, -4.4, b.v) : lerp(-4.6, -12.4, -b.v);
      if (b.v > 0) at(-0.6, -7.4, 0, () => slash(b.p, 21, -1.75, 0.45));
      at(hx, hy, ang, () => sword(1.15, gold));
      arm(-2.6, -7.6, hx, hy, 1, sleeve, glove);
      if (plate) pauldron(era);
    });
  });
}

export const FIGURES = { villager: drawVillager, soldier: drawInfantry, swordsman: drawInfantry, archer: drawBowman, cavalry: drawRider };

// ---------- quadros guardados ----------
// Desenhar em curvas custa ~10× o boneco antigo. Por isso cada pose vira um quadro
// guardado (cache.js) e todas as tropas iguais carimbam o mesmo: passo em 12 quadros,
// golpe em 8. `frameOf` reduz a unidade ao que o desenho lê; campo novo lido por um
// desenho daqui TEM de entrar na `sig`, senão a figura sai com a pose de outra.
const TOOL_RATE = { axe: 11, pick: 7, hammer: 13, sickle: 9, basket: 6 }, STEPS = 12, IDLE = 1.9;
const hauls = u => !!u.carry && !u.working && (cityOn(u.team, 'wheelbarrow') || cityOn(u.team, 'cart'));
const VTECH = ['axe', 'mining', 'bowsaw', 'wheelbarrow', 'cart'];
const frac = v => v - Math.floor(v);
function frameOf(u, era) {
  const horse = u.type === 'cavalry', kind = u.type === 'villager' && u.working ? toolOf(u) : null;
  const f = { type: u.type, team: u.team, id: 0, tier: tierOf(u), walking: !!u.walking, working: !!kind, state: u.state, gatherType: u.gatherType, carry: u.carry ? 1 : 0, carryType: u.carry ? u.carryType : null, hitFlash: u.hitFlash > 0 ? 1 : 0, attackAnim: 0, cooldown: 9 };
  let k = 0, T = 0;
  if (f.walking) { const v = horse ? 2.55 : 2.07; k = Math.floor(frac(G.time * v + u.id * 0.16) * STEPS); T = k / STEPS / v; }
  else if (kind) { const v = TOOL_RATE[kind] / TAU; k = Math.floor(frac((G.time + u.id * 0.37) * v) * STEPS); T = k / STEPS / v; }
  else if (horse) { const v = IDLE / TAU; k = Math.floor(frac(G.time * v + u.id * 0.16) * 8); T = k / 8 / v; }
  if (u.attackAnim > 0) f.attackAnim = Math.ceil(Math.min(1, u.attackAnim / 0.3) * 8) / 8 * 0.3 - 0.01;
  else if (u.state === 'attack' && !u.walking) {   // recarga: só o que muda a pose (recuo antes do golpe, corda puxada)
    const q = u.type === 'archer' ? UNITS.archer.cd / 10 : 0.07;
    f.cooldown = Math.min(u.type === 'archer' ? 9 : 0.35, Math.max(0, Math.round(u.cooldown / q) * q));
  }
  const tech = u.type === 'villager' ? VTECH.map(t => cityOn(u.team, t) ? 1 : 0).join('') : '';
  f.sig = ['uf', f.type, f.team, era, f.tier, f.walking ? 'w' : kind || (f.state === 'attack' ? 'a' : ''), k, f.attackAnim.toFixed(2), f.cooldown.toFixed(2), f.carryType, f.hitFlash, tech, cam.zoom >= 0.7 ? 1 : 0].join('|');
  f.T = T; return f;
}
// caixa do quadro em px do mundo [esquerda, cima, direita, baixo]: cabe a arma na pose mais aberta
function boxOf(f) {
  const hit = f.attackAnim > 0 || f.state === 'attack';
  if (f.type === 'cavalry') return hit ? [28, 50, 28, 6] : [20, 46, 20, 6];
  if (f.type === 'soldier') return hit ? [24, 34, 46, 6] : [16, f.tier ? 50 : 44, 14, 6];
  if (f.type === 'swordsman') return hit ? [28, 44, 28, 6] : [15, 36, 15, 6];
  if (f.type === 'archer') return [15, 36, 24, 6];
  return f.working ? [17, 38, 23, 6] : [16, 34, 15, 6];
}
// Chamado pelo drawUnit sem transformação: (sx, sy) = pé da figura na tela
export function drawFigure(u, color, era, sx, sy) {
  const f = frameOf(u, era), z = cam.zoom, side = u.face < 0 ? -1 : 1, haul = u.type === 'villager' && hauls(u);
  const paint = fn => { ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); fn(); ctx.restore(); };
  const figure = () => { const now = G.time; G.time = f.T; near = z >= 0.7; paint(() => FIGURES[f.type](f, color, era)); G.time = now; };
  ctx.save();
  if (side < 0) { ctx.translate(sx * 2, 0); ctx.scale(-1, 1); }
  if (haul) paint(() => drawHaul(u, false));
  if (style.cache && ctx.canvas === canvas) drawCached(f.sig, '', [sx, sy], boxOf(f), figure); else figure();   // ícones: direto
  if (haul) paint(() => drawHaul(u, true));
  ctx.restore();
}
