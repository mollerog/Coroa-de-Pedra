// =====================================================================
// ARTE DAS UNIDADES (padrão dos animais, ver fauna-art.js): silhueta em curvas,
// contorno fino por baixo, joelho e cotovelo calculados, arma presa à mão.
// A figura olha para a direita, em três quartos: a mão da ARMA é a de perto
// (na frente do corpo, o golpe sempre aparece) e a do ESCUDO é a de longe.
// O tronco tem a origem no quadril: serve igual a pé e montado.
// Uma tropa = um `kit` (elmo, proteção, escudo, arma) por era e nível (`tierOf`).
// =====================================================================
import { hoplite } from './greece-temple.js';
import { EGYPT_PEOPLE } from './egypt-people.js';
import { GREEK } from './greece-people.js';
import { drawSapperShelter, drawAssaultTower } from './egypt-engines.js';
import { drawEgyptCamel, drawEgyptOxCart, drawEgyptDonkeyCart, drawEgyptElephant } from './egypt-mounts.js';
import { drawHighPriest } from './egypt-troops-c.js';
import { TEAM_COLORS, TEAM_COLORS_DARK, UNITS, CARRY_CAPACITY, WHEELBARROW } from '../config.js';
import { G, cam, cityOn, troopTier } from '../state.js';
import { ctx, canvas, ellipse, style } from './draw.js';
import { drawCached } from './cache.js';
import { shade } from './palette.js';
import { drawNileDonkey, TAU, dot, fill, line, at, clipped, paw, limb, leg, drawBear, drawBuffalo, drawCamel, drawCat, drawElephant, drawGoat, drawSheep, SIZE, WHITE } from './fauna-art.js';
import { toolOf, chargeUp, drawHaulAntigo } from './sprites.js';
import { french } from '../civ.js';
import { drawRelic } from './relic-art.js';
import { MERCS, FRANCE_MERCS, PRETO } from './merc-art.js';
import { EGYPT_MERCS } from './egypt-mercs.js';

export const OUT = '#2a1b13', SKIN = '#e6bb91', SKIN_DK = '#c48f66', HAIR = '#5a3a22';
export const STEEL = '#c6ccd3', STEEL_DK = '#8b939c', EDGE = '#f3f6f8', MAIL = '#8d949c', WOOD = '#7a5432', WOOD_LT = '#a97c4c', LEATHER = '#6e4a2c', GOLD = '#e9b93a';
const cache = {};
export const tint = (c, k) => cache[c + k] || (cache[c + k] = shade(c, k));
export const lerp = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), ease = t => t * t * (3 - 2 * t);
export let near = true;   // de perto (zoom ≥ 0,7): textura e enfeites; de longe só a forma
export const setNear = v => { near = v; };   // quem desenha figura fora daqui (bandits-art.js)

// peça = contorno por baixo + cor + pintura recortada na silhueta
export function part(d, color, paint, w = 0.95) { line(d, OUT, w); fill(d, color); if (paint) clipped(d, paint); }
export function stick(x0, y0, x1, y1, w, color) {
  ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
  ctx.strokeStyle = OUT; ctx.lineWidth = w + 0.9; ctx.stroke(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
}

// Nível da tropa (0, 1, 2): `u.tier` manda (vitrine e ícones); senão, a pesquisa
const tierOf = u => u.tier ?? troopTier(u.team, u.type);

// ---------- corpo ----------
export const TORSO = 'M-3.9-7.6C-3.4-9.3-1.6-9.9.4-9.9C2.6-9.9 4.2-9 4.5-7.4C4.8-5 4.2-3 3.8-1.2L-3.6-1C-4-3-4.4-5.4-3.9-7.6Z';
export const TUNIC = 'M-3.9-7.6C-3.4-9.3-1.6-9.9.4-9.9C2.6-9.9 4.2-9 4.5-7.4C4.8-5 4-2.8 3.9-1.2C4.4.6 4.9 1.8 5.2 3C2.6 4.1-2.4 4.2-4.9 3.2C-4.6 1.8-4 .4-3.7-1.2C-4-3-4.4-5.4-3.9-7.6Z';
const LONG = 'M-3.7-1.2L3.9-1.2C4.6.8 5.1 2.8 5.3 4.5C2.6 5.6-2.4 5.7-5 4.7C-4.7 2.8-4.2.6-3.7-1.2Z';                       // saia comprida da cota
const TABARD = 'M-2.6-9.6C-.6-10.2 2-10.1 3.5-9.2C3.4-6 3-3.4 3-1.2C3.3.6 3.7 2.2 3.9 3.7C2 4.3-1 4.4-2.7 4C-2.5 2.4-2.2 1-2.2-1.2C-2.2-4-2.8-7-2.6-9.6Z';
const FACE = 'M-2.7-.8C-2.6-3-.8-3.9.8-3.8C2.5-3.6 3.3-2.2 3.2-.8L4 .5C4 .9 3.6 1.1 3.2 1.1C3.2 2.5 2.2 3.4 1 3.3C-1.2 3.2-2.8 1.5-2.7-.8Z';
export const HAIRD = 'M2.6-2.6C1.6-4.6-1.2-4.8-2.5-3.2C-3.8-1.6-3.4 1-2.4 2.4C-1.6 2.2-1.2 1-1.1-.2C-.4-.8 0-1.6 .1-2.4C1-2 1.8-2.2 2.6-2.6Z';

const LEG_N = { up: 5, low: 5.2, w0: 2, w1: 1.5, w2: 1.25, toe: 1.7 }, LEG_F = { ...LEG_N, w0: 1.8, w1: 1.35, w2: 1.15 };
const HIP = -10.6;

// passo: devolve a altura do quadril e os dois pés
export function stride(u) {
  const t = G.time * 2.07 + u.id * 0.16;   // mesmo ritmo do desenho antigo (13 rad/s)
  if (u.walking) return { t, y: HIP + 0.8 - Math.abs(Math.sin(t * TAU)) * 1.2, n: paw(t, 4.7, 3, 0.55), f: paw(t + 0.5, 4.7, 3, 0.55), sw: Math.cos(t * TAU) };
  return { t, y: HIP + Math.sin(G.time * 1.9 + u.id) * 0.12, n: [-1.1, 0], f: [1.5, 0], sw: 0 };
}
export function humanLeg(far, g, pants, boot) {
  const L = { ...(far ? LEG_F : LEG_N), bota: true }, hx = far ? 1.5 : -1.1, [fx, fy] = far ? g.f : g.n, y = g.y + 0.6;
  const X = hx * 0.4 + fx, Y = fy - (far ? 0.7 : 0);
  leg(hx, y, X, Y, -1, L, pants, boot, OUT); leg(hx, y, X, Y, -1, L, pants, boot);
  // cano da bota
  ctx.strokeStyle = boot; ctx.lineWidth = L.w2 * 2; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(X, Y - 0.8); ctx.lineTo(X - (u0(fx)) * 0.5, Y - 3); ctx.stroke();
  line(`M${X - u0(fx) * 0.5 - L.w2} ${Y - 3}L${X - u0(fx) * 0.5 + L.w2} ${Y - 3}`, tint(boot, 1.5), 0.55);   // boca do cano
}
const u0 = v => Math.max(-1, Math.min(1, v / 4));

// braço: ombro → cotovelo → mão. bend 1 = cotovelo para trás e para baixo
// PADRÃO DE TODA UNIDADE (docs/arte/PADRAO.md): o braço nasce do tronco e o pé é a bota com sola. Aqui é automático.
// À mão, em cada figura: a arma é desenhada DEPOIS do braço (com `grip`) e o que cai no ombro volta por cima (`sobreOmbro`).
let RAIZ_TRONCO;
export function arm(sx, sy, hx, hy, bend, sleeve, glove, w = 1.45, len = 1) {
  const dx = hx - sx, dy = hy - sy, a = 4.5 * len, b = 4.6 * len, d = Math.min(a + b - 0.05, Math.hypot(dx, dy)) || 1, ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
  const k = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - k * k)), jx = sx + ux * k - uy * h * bend, jy = sy + uy * k + ux * h * bend;
  const X = sx + ux * d, Y = sy + uy * d;
  const shape = () => { ctx.beginPath(); limb(sx, sy, jx, jy, w + 0.15, w); limb(jx, jy, X, Y, w, w * 0.8); ctx.moveTo(sx + w, sy); ctx.arc(sx, sy, w + 0.15, 0, TAU, true);
    { ctx.moveTo(sx + w + 0.4, sy - 0.1); ctx.quadraticCurveTo(sx + 1.7, sy - 2, sx - 0.2, sy - 2.2); ctx.quadraticCurveTo(sx - w + 0.1, sy - 2.1, sx - w - 0.15, sy); ctx.closePath(); } };   // ombro: sobe até a gola, sem ponta redonda
  const contorno = fora => { ctx.save(); if (fora) { ctx.beginPath(); ctx.rect(sx - 60, sy - 60, 120, 120); fora(); ctx.clip('evenodd'); } shape(); ctx.strokeStyle = OUT; ctx.lineWidth = 0.9; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); };
  {   // contorno some só na raiz do ombro E em cima do tronco: contra o fundo o desenho continua fechado
    contorno(() => ctx.arc(sx, sy, w + 1.9, 0, TAU));
    RAIZ_TRONCO ||= new Path2D(TORSO); const fora = new Path2D(); fora.rect(sx - 60, sy - 60, 120, 120); fora.addPath(RAIZ_TRONCO); ctx.save(); ctx.clip(fora, 'evenodd'); contorno(); ctx.restore();
  }
  shape(); ctx.fillStyle = sleeve; ctx.fill();
  dot(X, Y, 1.5, OUT); dot(X, Y, 1.15, glove);
  return [X, Y];
}

// mão por cima do cabo: nas tropas do conserto a arma é desenhada DEPOIS do braço, nunca por trás dele
export const grip = (x, y, glove) => { dot(x, y, 1.5, OUT); dot(x, y, 1.15, glove); };
// o que cai sobre o ombro (capuz, cota, cabelo, lenço) passa por cima do braço: redesenha a cabeça só na área do ombro
export function sobreOmbro(sx, sy, cabeca) { ctx.save(); ctx.beginPath(); ctx.arc(sx, sy, 3.4, 0, TAU); ctx.clip(); cabeca(); ctx.restore(); }
export function face(beard) {
  part(FACE, SKIN, near && (() => { ellipse(-1.6, 1.4, 1.9, 2.6, 'rgba(150,88,52,.35)'); if (beard) fill('M-1.6 .8C0 1.4 1.8 1.6 3.4 1.2L3.4 4L-1.6 4Z', beard); }));
  dot(2, -0.5, 0.55, '#22140c');
  if (near) line('M1.2-1.6C1.8-1.9 2.4-1.9 2.8-1.6', HAIR, 0.55);
}

// ---------- elmos e chapéus (origem = centro da cabeça) ----------
export const HATS = {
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
  band(c) {   // Escaramuçador II: cabelo solto e faixa do time amarrada atrás
    face(); fill(HAIRD, HAIR);
    part('M3-2.4C2.8-5 .6-5.9-1.4-5.2C-3.8-4.4-4.6-1.8-3.8.8C-3.4 2-2.6 2.2-1.8 1.8C-1.6 0-1-1.6 .4-2.4Z', HAIR, () => ellipse(-1.4, -4.4, 2.2, 1, tint(HAIR, 1.5)));
    part('M-3.8-2.2C-5.4-1.8-6.6-.8-7.4.8C-5.8.8-4.6.2-3.6-.8Z', c, null, 0.8);
    line('M-4-1.9C-2-3.4.8-3.7 3.2-3', OUT, 2.3); line('M-4-1.9C-2-3.4.8-3.7 3.2-3', c, 1.5);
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
    HATS.helm.body(gold);
  },
  morion(c, gold) {   // Arcabuzeiro: crista alta e aba em bico
    face(HAIR);
    part('M-3.1-2.2C-3-5-1.2-6.4.6-6.4C2.6-6.3 3.6-4.6 3.6-2.2Z', STEEL, () => { ellipse(3, -3.6, 1.6, 3, STEEL_DK); ellipse(-1.2, -4.6, 1, 1.2, EDGE); });
    part('M-2.6-4.8C-1.6-8.8 2.4-9 3.4-4.8C2-6.6-.8-6.8-2.6-4.8Z', gold ? GOLD : STEEL_DK);
    part('M-6-3.2C-3.6-1.4 3.8-1.6 7-3.8C5.6-.6-3.8-.2-6-3.2Z', STEEL, () => ellipse(0.6, -0.8, 5, 0.6, STEEL_DK));
    part('M-2.6-3.6C-4.4-6.4-7-6.6-8.4-5C-7-4.8-5-3.8-3.2-2.4Z', c);
  },
  crest(c) {   // Campeão: elmo fechado, coroa dourada e penacho alto do time
    part('M-.4-5.2C-2-10-6.4-10.6-8.6-7C-9.2-4-8.6-1.4-7.6 1C-6.2-2.4-3.8-4-1.4-3.8Z', c, () => line('M-1.4-5.4C-4-8.6-7-6-7.8-1.4', GOLD, 0.9));
    HATS.helm.body(true);
    part('M-3-2.6L-3.2-5L-1.6-3.8L.2-5.8L1.6-4L3.6-5.2L3.9-2.6Z', GOLD);
  },
  great(c, gold) {   // Templário: elmo cilíndrico de topo chato, com a cruz da viseira em latão
    part('M-3.4 3.6C-3.9 .4-3.8-3-3.4-5.4C-1.4-6.2 2-6.2 3.9-5.3C4.4-3 4.5 .4 4.1 3.8C1.8 4.7-1.4 4.6-3.4 3.6Z', STEEL, () => { ellipse(-3.4, -0.6, 1.3, 5.4, STEEL_DK); ellipse(-0.8, -2.4, 0.8, 2.6, EDGE); if (near) line('M-3.6 1C-1 1.8 2 1.8 4.2 1.2', STEEL_DK, 0.6); });
    part('M-3.4-5.4C-1.6-6.8 2.2-6.8 3.9-5.3C2-4.5-1.6-4.5-3.4-5.4Z', tint(STEEL, 1.08), null, 0.7);
    const b = gold ? GOLD : '#c99a4b'; line('M-.2-1.3L4.6-1.2M2.4-4.6L2.3 4', OUT, 2); line('M-.2-1.3L4.6-1.2M2.4-4.6L2.3 4', b, 1.2); line('M.2-1.3L1.7-1.25M3.1-1.2L4.2-1.2', '#17191c', 0.8);
    if (near) for (const y of [0.9, 2.2]) { dot(3.4, y, 0.32, '#17191c'); dot(1.2, y, 0.32, '#17191c'); }
    if (gold) { line('M-3.6-3.8C-1.4-3.1 2-3.1 4.1-3.8', OUT, 1.7); line('M-3.6-3.8C-1.4-3.1 2-3.1 4.1-3.8', GOLD, 1); }
  },
  mitre() {   // Sacerdote
    face(); fill('M-2.8-1.6C-3.2 .4-2.8 1.6-2.2 2.6C-1.6 1.6-1.6 0-1.2-1.4Z', '#cfc9bd');
    part('M-3.2-1.8C-4.2-5.4-2.6-9.6.4-13C3.4-9.8 4.8-5.6 3.8-2Z', '#f4eedd', () => { fill('M.5-13L.5-1L5-1L5-9Z', '#d8cfb8'); line('M.4-13L.4-2M-2.6-7.4L3.8-7.4', GOLD, 1); });
    line('M-3.2-2.2L3.8-2.4', OUT, 2.1); line('M-3.2-2.2L3.8-2.4', GOLD, 1.3);
  },
  monk() {   // Monge: tonsura, cabelo e barba brancos
    face();
    part('M-.4 .9C1 1.6 2.4 1.5 3.6 1.1C3.8 3.6 3 6.6 1.2 8.6C-.8 7-2 4.4-2.2 1.6Z', '#efebe0', () => line('M.4 2.6L.8 7M2 2.4L1.8 6', '#c9c3b4', 0.5));
    part('M-2.4-3C-3.8-1.6-3.6.8-2.4 2.2C-1.6 1.6-1.4.4-1.2-.6C.2-1.6 1.8-2 3.2-2C2.8-3.4-.8-4.2-2.4-3Z', '#efebe0');
    line('M-2.6-2.4C-.6-3 1.6-3 3.2-2.4', GOLD, 0.9);
  },
  coif(c) {   // Espadachim III / Cavaleiro II–III: touca de malha e elmo redondo com penacho
    face(HAIR);
    part('M-2.8-3L.8-2.4C.2-.4.4 1.6 1.4 3.2L3 4.6C.6 5.6-2.6 5.4-4.4 4.4C-3.8 2-4.4-.6-2.8-3Z', MAIL, near && (() => line('M-3.4 0L-.2 .2M-3.4 1.6L.2 1.8M-3.8 3.2L1.4 3.4', '#666d75', 0.45)));
    part('M-3.4-1.9C-3.6-4.6-1.6-6-.1-5.9C2.4-5.9 3.8-4.2 3.8-2.1Z', STEEL, () => { ellipse(3.2, -3.4, 1.5, 2.6, STEEL_DK); ellipse(-1.2, -4.6, 1.2, 0.9, EDGE); });
    line('M-3.4-2L3.8-2.2', OUT, 1.4); line('M-3.4-2L3.8-2.2', STEEL_DK, 0.7);
    part('M-.4-5.8C-.4-8-2.4-9.4-4.8-9C-4.4-7.6-3-6.4-1.4-5.6Z', c);
  },
};

HATS.helm.body = gold => {
  part('M-3.2 3.2C-4-.6-3.6-3.4-2-4.8C-.4-5.8 2-5.6 3.2-4C4-2.8 4-1.4 4-.4L3.4 3.4C1.4 4.3-1.6 4.1-3.2 3.2Z', STEEL, () => { ellipse(-3, 1, 1.3, 4, STEEL_DK); ellipse(-0.6, -3.8, 1.6, 1, EDGE); });
  line('M.8-1.1L4-.9', '#17191c', 1); line('M2.9-.8L2.7 2.6', gold ? GOLD : STEEL_DK, 0.7);
  if (gold) line('M-3-1.8C-1-2.4 2-2.6 3.8-2.4', GOLD, 0.8);
};

// ---------- Era V medieval: elmos, capas e armas de forma própria (as eras anteriores não mudam) ----------
const medV = (u, era) => era >= 5 && u.civ !== 'egypt';
HATS.sallet = c => {   // celada: cauda comprida na nuca, fenda dos olhos e pluma deitada
  face(); part('M-1-5.6C-3-10-7-10.6-10.4-7.6C-7.6-7.8-6-7-5.2-5.6C-6.6-5.4-8-4.2-8.6-2.4C-5.8-3.8-3.6-3.4-2-3Z', c, () => ellipse(-5, -7.6, 2.4, 1, tint(c, 1.3)), .9);
  part('M-7.8 2.4C-5.6 1-4.2-1.6-3.6-3.8C-2.4-6.6 1-7.2 3-5.6C4.4-4.4 4.8-2.6 4.8-.4L1.2 0L-.4-1C-1.6 1.4-4.2 3-7.8 2.4Z', STEEL, () => { ellipse(-4, 0, 1.4, 3, STEEL_DK); ellipse(-.4, -4.8, 1.8, 1, EDGE); });
  line('M-.2-1.8L4.8-1.9', '#17191c', 1.1); line('M-3.4-3.4C-1-4.6 2-4.6 4.2-3.4', GOLD, .9);
  part('M-1.6 3.6L4 2.4L3.6 5.6L.2 6.2Z', STEEL, () => ellipse(1.6, 5.4, 2.4, .7, STEEL_DK), .9);   // babeira
};
HATS.armet = c => {   // elmo fechado redondo com penacho alto em leque
  part('M-.8-6C-4-8-4.6-13-1.6-15.6C-1.6-13-.6-12 .4-12C.2-14.6 2-16.6 4.6-16.4C3.2-14.6 3.4-13 4.2-12C5.4-12.8 6.8-12.8 7.8-11.8C5.6-10.8 4.4-8.8 2.4-6Z', c, () => { line('M.4-6.6C-1.6-9-2-12-1.4-14.4M1.4-6.6C1-10 2-13.6 4-15.6', tint(c, 1.35), .8); }, .9);
  part('M-3.6 3.4C-4.4-.6-4-4-2.2-5.4C-.4-6.6 2.4-6.4 3.8-4.8C4.8-3.4 4.8-1.8 4.6-.6L6 1.2L4 4C1.4 5-1.6 4.8-3.6 3.4Z', STEEL, () => { ellipse(-3.2, 1, 1.4, 4.4, STEEL_DK); ellipse(-.6, -4.2, 1.8, 1.1, EDGE); });
  line('M.6-1.4L4.6-1.2', '#17191c', 1.1); line('M-3.8 1.6C-1 2.8 2.6 2.6 5.6 1', GOLD, 1); line('M-2.4-5.2C0-6.6 2.4-6.2 3.8-4.6', GOLD, 1); if (near) for (const y of [.4, 2.9]) dot(3, y, .35, '#17191c');
};
HATS.barbute = c => {   // barbuta: abertura em T e crista atravessada
  part('M-6.4-4.4C-6.4-11.4 6.4-11.4 6.6-4.4C4-6.4 2-6.8.2-6.8C-1.8-6.8-3.8-6.4-6.4-4.4Z', c, () => { line('M-4.6-5.6L-5.2-8.6M-2-6.6L-2.2-9.6M.6-6.8L.6-9.8M3-6.6L3.6-9.4', tint(c, .7), .8); ellipse(-2.4, -8.4, 2.4, 1, tint(c, 1.3)); }, .9);
  part('M-3.8 4.6C-4.6 .4-4.2-3.4-2.4-5.2C-.6-6.6 2.2-6.6 3.8-5C5-3.6 5-.6 4.6 4.2L2.2 4.8L2.2 .2L4-.4L4-1.6L-.2-1.6L0 .2L1 .4L.6 4.8Z', STEEL, () => { ellipse(-3.4, 1, 1.4, 5, STEEL_DK); ellipse(-.8, -4.2, 1.8, 1.1, EDGE); });
  line('M-4-2.6C-1.4-3.6 2-3.6 4.6-2.8', GOLD, 1); dot(2, -3.8, .9, GOLD);
};
HATS.horned = () => {   // elmo cilíndrico com dois chifres
  for (const d of ['M-2.6-4.4C-6.4-4.4-9-7.6-8.4-12.4C-7-9-4.6-7.4-1.6-7Z', 'M3-4.4C6.6-4.6 9-7.8 8.6-12.6C7-9.2 4.8-7.6 2-7Z']) part(d, '#f2e9d2', () => ellipse(0, -5, 9, 2, '#b9a67a'), .9);
  part('M-3.4 3.6C-3.9 .4-3.8-3-3.4-5.4C-1.4-7.4 2-7.4 3.9-5.3C4.4-3 4.5 .4 4.1 3.8C1.8 4.7-1.4 4.6-3.4 3.6Z', STEEL_DK, () => { ellipse(-2, -2.6, 1.2, 4, STEEL); ellipse(4.2, 0, 1.2, 4, '#2b2f34'); });
  line('M-.4-1.4L4.6-1.3', '#17191c', 1.3); line('M-3.6-3.6C-1.4-2.8 2-2.8 4.1-3.6', GOLD, 1.2); line('M2.2-6.6L2.3 4', GOLD, 1);
};
HATS.hounskull = c => {   // França: bacinete de bico, com pluma do time
  part('M-1-6.8C-2.6-11.4-6.8-12.2-9.8-9.4C-7.2-9.6-5.6-8.6-4.6-7C-6-7-7.6-5.8-8.4-3.8C-6-4.6-3.6-4.4-2-4Z', c, () => ellipse(-4.6, -9, 2.2, 1, tint(c, 1.3)), .9);
  part('M-3.8 3.8C-4.4-.6-4-4.4-1.8-6.4C.2-8 2.6-7.6 3.6-5.6L4 -2L3 4.4C.8 5.2-1.8 5-3.8 3.8Z', STEEL, () => { ellipse(-2.4, 0, 1, 4, STEEL_DK); ellipse(-.4, -5.4, 1.4, 1.2, EDGE); });
  part('M1.6-3.6L4-3.4L8.8.2L4.6 2.6L2 2.2Z', STEEL, () => { ellipse(4.4, 1.6, 4, 1, STEEL_DK); line('M3-2.6L7.4.2', EDGE, .8); }, 1);   // viseira em bico
  line('M2-2.4L5.4-1.4', '#17191c', 1.1); for (const [x, y] of [[4.6, .6], [5.8, .4]]) dot(x, y, .45, '#17191c');
  line('M-3.8-2.8C-1.4-4 1.4-4.2 3.4-3.6', GOLD, 1.3); dot(1.4, -1.6, 1, GOLD);
};
HATS.greathelm = c => {   // França: grande elmo de topo chato, cruz dourada e paquife do time
  part('M-3-5C-6.6-4.6-8.4-1.6-9.4 2.4C-7.4.8-6 .8-5 1.6C-5-.8-4-1.8-2.8-2.2Z', c, null, .9);
  part('M-3.8-6.4L4-6.8L4.8 3.6C2 5-1.4 4.8-3.8 3.4Z', STEEL, () => { ellipse(-2.6, 0, 1, 5, STEEL_DK); ellipse(-.8, -4.2, .8, 2, EDGE); });
  line('M-3.8-6.4L4-6.8', GOLD, 1.4); line('M1.8-6.6L2.4 4.2', GOLD, 1.4); line('M-3.6-1.6L4.4-2', GOLD, 1.4);
  line('M-.6-1L1.2-1.1M3.2-1.2L4.4-1.3', '#17191c', 1.2); for (const [x, y] of [[3.4, 1], [3.8, 2.4]]) dot(x, y, .45, '#17191c');
};
HATS.crowned = c => {   // Arqueiro real V: capacete coroado com duas plumas compridas
  face(HAIR); part('M-1-5.4C-3.6-10.4-9-11-12.6-6.4C-9.6-7.4-7.6-6.6-6.4-5.2C-8-4.6-9.6-3.2-10-1C-7-3-4.2-3.2-2.2-2.8Z', '#f3ead2', () => ellipse(-6, -5.4, 4, 1.2, '#cfc4a8'), .9);
  part('M.6-6C-.6-10.8-4.4-13-8-11.6C-5.6-11-4.2-9.4-3.4-7.8C-2.6-6.4-1.2-5.8.6-5.8Z', c, null, .9);
  part('M-3.2-2.2C-3.2-5.4-1-7 .8-6.9C2.8-6.8 4.2-5.2 4.1-2.2Z', STEEL, () => { ellipse(3.2, -3.8, 1.6, 3, STEEL_DK); ellipse(-1.2, -5, 1, 1.3, EDGE); });
  part('M-3.6-2L-4-6L-2-4.2L-.2-7.4L1.6-4.6L3.8-6.8L4.4-2.2Z', GOLD, () => ellipse(.4, -2.6, 4, .8, '#c99a2e'), .9); dot(.2, -3.6, .9, c);
};
export function mantleV(color, sw, len = 0, fur) {   // capa comprida presa nos ombros, barra de ouro
  const x = -10.4 - len - sw;
  part(`M1-9.8C-4-9.8-6.4-7.6-7-4.6C-8 .4-9 5 ${x} 9.6L${x + 3} 8.6L${x + 3.6} 10.8L${x + 6.6} 9.2L-2.2 10.4L-.4-2Z`, color, () => { line('M-4.8-4C-6 1-7 5-8.2 9M-3-3C-3.8 2-4.4 6-4.6 9.8', tint(color, .66), .9); line(`M${x + .4} 8.6L${x + 3} 7.6L${x + 3.8} 9.6L${x + 6.6} 8L-2.2 9`, GOLD, 1.3); }, 1);
  if (fur) part('M2-10.4C-3-11-6.6-9-7.4-5.8C-6-6.6-5.2-5.4-4.4-6C-3.6-5-2.6-6.4-1.6-5.8C-.8-7.4.8-8.6 2.2-8.8Z', fur, () => { for (const [px, py] of [[-4.6, -8], [-2, -8.8], [-5.6, -6.8]]) line(`M${px} ${py}l.6 1.4`, '#3a3028', .8); }, .9);
}
export function tassets() { for (const x of [-3.6, -.2, 3.2]) part(`M${x - 1.6}-.2L${x + 1.6}-.2L${x + 1.9} 4.2L${x} 5.6L${x - 1.9} 4.2Z`, STEEL, () => { ellipse(x + 1.4, 2, .8, 3, STEEL_DK); line(`M${x - 1.7} 2L${x + 1.7} 2`, STEEL_DK, .5); }, .8); line('M-5.4 4.4L-3.6 5.4M1.4 5.4L4.6 4.6', GOLD, .8); }
function towerShield(color) {   // escudo alto de ponta embaixo
  const d = 'M-4.8-8C-1.6-9.8 1.8-9.8 5-8L5.2 4.8L.2 11.4L-5 4.8Z';
  line(d, OUT, 2.6); line(d, GOLD, 1.6); fill(d, color);
  clipped(d, () => { ellipse(-3, -3, 1.8, 7, tint(color, 1.25)); ellipse(4.8, 0, 1.6, 10, tint(color, .7)); line('M-6-2L.2 3L6-2', GOLD, 1.8); line('M.2-10L.2 12', GOLD, .9); });
  dot(.2, -4.4, 1.8, OUT); dot(.2, -4.4, 1.3, STEEL); dot(.2, -4.4, .5, GOLD);
}
function warHammer() {   // Maceiro V: martelo de guerra com bico (origem = mão de perto)
  stick(0, 7, 0, -13, 1.4, '#4a3020'); line('M0 2.4L0 6', LEATHER, 2); line('M0-9L0-13', STEEL_DK, 2);
  part('M1.4-20L8.6-20.8L8.6-10.6L1.4-11.6Z', STEEL, () => { fill('M6.4-22L10-22L10-9L6.4-9Z', STEEL_DK); line('M3.4-20L3.4-11.8', GOLD, 1.2); ellipse(2.6, -18.6, .9, 2.4, EDGE); });
  part('M-1.4-18L-4.6-17L-8.6-15.4L-4.6-14L-1.4-13.6Z', STEEL, () => ellipse(-4, -16.4, 2.6, .7, EDGE), .9);
  part('M-1.8-20.4L1.8-20.4L1.8-11.4L-1.8-11.4Z', STEEL_DK, null, .8);
  part('M-1.2-18.6L0-24L1.2-18.6Z', STEEL, null, .7); line('M-1.8-12.4L1.8-12.4', GOLD, 1.6);
}

// ---------- proteção (tronco) ----------
const golaR = color => part('M-3.6-8.6C-1.4-10.2 2.6-10.2 4.2-8.4C3.6-6.4 1.8-5.6 .2-5.6C-1.6-5.6-3-6.6-3.6-8.6Z', color, () => ellipse(-1.2, -9, 2.4, 1.1, hiOf(color)), 0.8);   // gola larga do time (montado leve)
function torso(kind, team, color, era) {
  if (kind.endsWith('R')) {   // montado: sem saia, o tabardo acaba na cintura
    const p = kind === 'plateR', c = p ? STEEL : kind === 'leatherR' ? '#8a5c38' : MAIL;
    part(TORSO, c, kind === 'leatherR' ? () => { ellipse(-1.8, -8, 3, 2, '#b07c50'); ellipse(4.4, -4, 1.7, 6, '#5c3a22'); } : p ? () => ellipse(4.4, -4, 1.7, 5, STEEL_DK) : near && mesh);
    if (kind !== 'leatherR') part('M-2.6-9.6C-.6-10.2 2-10.1 3.5-9.2C3.4-6 3-3.4 3.2.4L-2.4.6C-2.2-4-2.8-7-2.6-9.6Z', color, () => { ellipse(-1.4, -8.4, 2.2, 1.8, tint(color, 1.28)); ellipse(3.4, -3, 1.2, 6, tint(color, 0.68)); }, 0.7);
    if (kind === 'leatherR') golaR(color);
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
const hiOf = c => tint(c, 1.28);
const mesh = () => line('M-5-8L5-8M-5-6.6L5-6.6M-5-5.2L5-5.2M-5-3.8L5-3.8M-5 .6L6 .6M-5 2L6 2M-5 3.4L6 3.4M-5 4.8L6 4.8', '#6c737b', 0.4);
const pauldronL = c => part('M-5-6.4C-5-8.8-3.4-9.7-1.9-9.4C-.6-9.1-.1-8 0-6.6C-1.8-5.7-3.6-5.7-5-6.4Z', c, () => ellipse(-2.9, -8.5, 1.4, 0.8, hiOf(c)));
export function pauldron(era) { part('M-5.2-6.4C-5.2-8.8-3.6-9.8-2-9.5C-.6-9.2 0-8 0-6.6C-1.8-5.6-3.8-5.6-5.2-6.4Z', STEEL, () => ellipse(-3, -8.6, 1.4, 0.8, EDGE), 0.9); if (era >= 5) line('M-5-6.5C-3.6-5.8-1.8-5.8-.2-6.7', GOLD, 0.7); }

// ---------- Templário: capa, cota branca com a cruz do time e escudo alto ----------
const LINEN = '#f1ebdc', COTE = 'M-3.7-7.9C-3.2-9.4-1.5-9.9.4-9.9C2.6-9.9 4.1-9.1 4.4-7.6C4.6-5.2 4.1-2.8 4-1.2C4.8 1.4 5.5 4 5.8 6.4C4.6 7.2 3.2 7.6 1.8 7.7L1.2 4.6L.2 7.8C-1.9 7.8-3.9 7.5-5.4 6.8C-5.1 4.2-4.4 1.2-3.7-1.2C-4-3.4-4.2-6-3.7-7.9Z';
const cross = (x, y, w, h, c, k = 1.5) => line(`M${x} ${y - h}L${x} ${y + h}M${x - w} ${y}L${x + w} ${y}`, c, k);
function cloak(color, sw, gold) { const x = -9.6 - sw * 0.8, d = new Path2D(`M-1.6-9.7C-4.2-9.6-5.6-7.8-6.2-5C-7.2-1 ${x} 4.6 ${x - 0.6} 9C${x + 2.6} 10.4-4 10.2-2 9.4L1-6Z`); ctx.lineJoin = 'round'; ctx.strokeStyle = OUT; ctx.lineWidth = 1.9; ctx.stroke(d); ctx.fillStyle = tint(color, 0.8); ctx.fill(d); line(`M-5-5C-6 0-7.4 5-8 9.4M-3.4-4C-4 1-5 6-5.4 9.8`, tint(color, 0.58), 0.8); line(`M${x - 0.4} 8.6C${x + 2.6} 9.9-4 9.7-2 9`, gold ? GOLD : LINEN, 1); }
function templarBody(color, era) {
  part(LONG, MAIL, near && mesh);
  part(COTE, LINEN, () => { ellipse(-2, -8.6, 2.6, 1.6, '#fffdf5'); ellipse(5, -1, 1.5, 9, '#c9bfa8'); if (near) line('M-2.6 1L-3.6 7M3 1L4 7', '#cbc2ab', 0.7); cross(0.5, -5.2, 2.5, 3.2, color); if (era >= 5) line('M-5.6 6.5C-3.6 7.3-1.6 7.5.2 7.5M1.8 7.4C3.4 7.3 4.8 6.8 6 6.1', GOLD, 1); }, 0.9);
  line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', OUT, 2); line('M-3.7-1.1C-1.4-.4 1.8-.4 3.9-1.2', LEATHER, 1.2); dot(1.6, -0.7, 0.75, GOLD);
}
function templarShield(color, era) {
  const d = 'M-4.6-6.6C-2-7.8 2.2-7.8 4.8-6.6C5.2-1.4 3.4 5 .4 9.4C-2.8 5.2-4.8-1.2-4.6-6.6Z', rim = era >= 5 ? GOLD : STEEL_DK;
  line(d, OUT, 2.6); line(d, rim, 1.6); fill(d, LINEN);
  clipped(d, () => { ellipse(-2.6, -4, 2, 5, '#fffdf5'); ellipse(4.6, 1, 1.8, 9, '#c9bfa8'); line('M.2-9L.3 11M-6-2.6L6-2.6', color, 2.3); });
  dot(0.2, -2.6, 1.6, OUT); dot(0.2, -2.6, 1.15, rim);
}

// ---------- Guarda (escolta dos aldeões): escudo de tábuas do tamanho do corpo, porrete e corneta ----------
function doorShield(color, era) {
  const d = 'M-5-7.4C-2.4-8.8 2.8-8.8 5.4-7.4L5.2 8C2.6 9.2-2.2 9.2-4.8 8Z', rim = era >= 5 ? GOLD : era >= 4 ? STEEL : era === 3 ? STEEL_DK : LEATHER;
  line(d, OUT, 2.8); line(d, rim, 1.7); fill(d, WOOD_LT);
  clipped(d, () => {
    ellipse(5, 1, 1.9, 11, tint(WOOD_LT, 0.7)); if (near) line('M-2.4-9L-2.4 10M.3-9L.3 10M3-9L3 10', tint(WOOD_LT, 0.6), 0.6);
    fill('M-6-4.6L6-4.6L6 4.4L-6 4.4Z', color); fill('M-6-4.6L-1.6-4.6L-3 4.4L-6 4.4Z', tint(color, 1.25)); fill('M4-4.6L6-4.6L6 4.4L4 4.4Z', tint(color, 0.7));
    line('M-6-4.6L6-4.6M-6 4.4L6 4.4', '#ece2c8', 0.9);
  });
  if (near) for (const y of [-6.3, 6.3]) for (const x of [-3.2, 0.3, 3.6]) dot(x, y, 0.55, era >= 5 ? GOLD : era >= 3 ? EDGE : STEEL_DK);
  // casinha: quem ele protege
  line('M-2.8 .2L.3-2.8L3.4 .2M-1.8 0L-1.8 2.9L2.4 2.9L2.4 0', OUT, 2.1); line('M-2.8 .2L.3-2.8L3.4 .2M-1.8 0L-1.8 2.9L2.4 2.9L2.4 0', '#fff3d6', 1.1);
}
function club(era) {
  if (era >= 4) {   // maça de ferro com abas
    stick(0, 3.4, 0, -8.6, 1.1, WOOD); const m = era >= 5 ? GOLD : STEEL_DK;
    part('M-1.4-8.4L-3.7-10.4L-3.7-13L-1.2-15.4L1.2-15.4L3.7-13L3.7-10.4L1.4-8.4Z', STEEL, () => { line('M0-15.4L0-8.4M-2-14.4L-2-9M2-14.4L2-9', STEEL_DK, 0.7); ellipse(-2.4, -12, 0.7, 1.8, EDGE); }); dot(0, -16, 1.2, OUT); dot(0, -16, 0.8, m); return;
  }
  part('M-.9 3.4L-1.2-4C-2.6-7.6-3-12-2-14.6C-.8-15.9 1.2-15.9 2.2-14.4C3-11.8 2.6-7.6 1.2-4L.9 3.4Z', WOOD_LT, () => ellipse(2, -10, 1.1, 6, tint(WOOD_LT, 0.68)));
  if (era === 3) { line('M-2.4-7.8L2.4-7.8M-2.7-12.6L2.6-12.6', OUT, 2); line('M-2.4-7.8L2.4-7.8M-2.7-12.6L2.6-12.6', STEEL, 1.2); }
  if (near) for (const [x, y] of [[-1.2, -13.8], [1, -11], [-1, -9.6]]) dot(x, y, 0.5, era === 3 ? EDGE : '#7a5630');
}
// Maceiro: maça pesada de abas, de duas mãos (origem = mão de perto; aponta para cima)
function mace(gold) {
  stick(0, 7, 0, -12, 1.4, WOOD); line('M0 2.4L0 6', LEATHER, 2);
  part('M-2-11.4L-5.4-13.6L-5.8-17.4L-2.6-20.4L2.6-20.4L5.8-17.4L5.4-13.6L2-11.4Z', STEEL, () => { line('M0-20.4L0-11.4M-3-19.4L-3-12.4M3-19.4L3-12.4', STEEL_DK, 0.9); ellipse(-3.8, -16, 0.9, 2.6, EDGE); });
  part('M-1.1-20.2L0-23.4L1.1-20.2Z', gold ? GOLD : STEEL, null, 0.7);
  line('M-2.4-11.2L2.4-11.2', OUT, 2.4); line('M-2.4-11.2L2.4-11.2', gold ? GOLD : STEEL_DK, 1.4);
}
function horn(era) {   // corneta de alarme, pendurada nas costas
  line('M-3.4-8.6L3.4-1.8', OUT, 1.6); line('M-3.4-8.6L3.4-1.8', LEATHER, 1);
  part('M-2.6-2.4C-4.8-.8-7-1.4-8-3.8C-8.7-5.6-9.6-6.2-10.8-5.8C-10.6-2-8 2.2-4.8 1.8C-3.4 1.6-2.4 0-2-1.4Z', '#e9dcb8', () => ellipse(-5.6, 1.2, 3, 1, '#b9a67a'), 0.9);
  line('M-10.7-6L-8.2-4.6', era >= 5 ? GOLD : STEEL_DK, 1.2);
}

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
function spear(tier, color, E, ext = 0) {
  const top = [-21, -27, -25][tier] - ext;
  stick(0, 12.5, 0, top, 1.15, WOOD_LT);
  if (tier === 2) {   // alabarda: machado, gancho e ponta
    part(`M.4-24L.4-17.4C2.6-17.2 4.6-16 5.4-14.8C6.4-17.8 6.2-21.6 4.8-24.4C3.6-23.2 2-22.6 .4-22.4Z`, STEEL, () => line('M5.4-14.8C6.4-17.8 6.2-21.6 4.8-24.4', EDGE, 1));
    part('M-.4-21.4L-4-20.2L-.4-18.6Z', STEEL_DK); part('M-1-24.4L0-31.6L1-24.4Z', STEEL);
  } else {
    const s = tier ? 1.15 : 1;
    at(0, top, 0, () => { ctx.scale(s, s); part('M-.7.6L-1.9-2.6L0-7.4L1.9-2.6L.7.6Z', E ? E.metal : STEEL, () => fill('M0-8L0 1L3 1L3-4Z', E ? '#a8761f' : STEEL_DK)); });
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
export function slash(p, r0, a0, a1) {
  if (p <= 0 || p >= 1) return;
  ctx.globalAlpha = 0.5 * (1 - p); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r0, a0, a1); ctx.arc(-2.6, 1.2, r0 * 0.86, a1, a0, true); ctx.fill(); ctx.globalAlpha = 1;
}

// Golpe: 0 = guarda, −1 = armado (recuo antes de bater), 1 = no alvo.
// O dano sai quando attackAnim nasce (0,3 s): a arma já está no alvo no 1º quadro e volta devagar.
export function blow(u) {
  if (u.attackAnim > 0) { const p = 1 - u.attackAnim / 0.3; return { v: p < 0.1 ? 1 : lerp(1, 0.1, ease((p - 0.1) / 0.9)), p }; }
  if (u.state === 'attack' && !u.walking && u.cooldown < 0.35) return { v: -ease(clamp(1 - u.cooldown / 0.35)), p: 0 };
  return { v: 0, p: 0 };
}

// ---------- tropas a pé ----------
const pants = '#6b5641', BOOT = '#3d291b';
function kitOf(u, era) {
  if (u.type === 'templar' && era <= 3) return { armor: 'mail', hat: 'kettle', shield: 'cross', sleeve: MAIL, templar: true, plain: true };   // III: sem capa nem elmo fechado
  if (u.type === 'templar') return { armor: era >= 5 ? 'plate' : 'mail', hat: 'great', shield: 'cross', sleeve: era >= 5 ? STEEL : MAIL, templar: true };
  if (medV(u, era) && ['soldier', 'swordsman', 'warden', 'maceman'].includes(u.type)) return { armor: 'plate', sleeve: STEEL, v5: true, ...{ soldier: { hat: 'sallet', shield: tierOf(u) === 2 ? null : 'tower' }, swordsman: { hat: 'armet', shield: 'tower' }, warden: { hat: 'barbute', shield: 'door', warden: true }, maceman: { hat: u.fr ? 'hounskull' : 'horned', mace: true } }[u.type] };
  if (u.type === 'warden') return { armor: ['padded', 'padded', 'padded', 'mail', 'mail'][era - 1], hat: era <= 2 ? 'hood' : 'kettle', shield: 'door', sleeve: era <= 3 ? '#cbb68c' : MAIL, warden: true };
  if (u.type === 'soldier') return { armor: ['padded', 'padded', 'mail', 'plate', 'plate'][era - 1], hat: ['leather', 'leather', 'nasal', 'bascinet', 'bascinet'][era - 1], shield: tierOf(u) === 2 ? null : era <= 2 ? 'round' : era === 3 ? 'kite' : 'heater', sleeve: ['#cbb68c', '#cbb68c', MAIL, STEEL, STEEL][era - 1] };
  if (u.type === 'maceman') return { armor: era >= 4 ? 'plate' : 'mail', hat: era <= 3 ? 'kettle' : 'helm', sleeve: era >= 4 ? STEEL : MAIL, mace: true };
  if (u.type === 'champion' && era <= 3) return { armor: 'mail', hat: 'nasal', shield: 'kite', sleeve: MAIL, blade: 1.28, big: 1.22 };   // versão mais simples
  if (u.type === 'champion') return { armor: 'plate', hat: 'crest', shield: 'heater', sleeve: STEEL, blade: 1.5, big: 1.22, gold: true };
  if (u.type === 'swordsman') return { armor: era <= 3 ? 'mail' : 'plate', hat: era <= 3 ? 'coif' : 'helm', shield: era <= 3 ? 'round' : 'heater', sleeve: era <= 3 ? MAIL : STEEL };
  return { armor: 'tunic', hat: era <= 3 ? 'hood' : 'kettle', sleeve: era >= 4 ? MAIL : '#d9c79c' };
}

function drawInfantry(u, color, era) {
  const K = kitOf(u, era), g = stride(u), b = blow(u), paragon = K.gold && era >= 5; if (K.gold) era = 5;   // Campeão: IV = o de sempre; V manto, elmo alado e tabardo
  const tier = tierOf(u), spearman = u.type === 'soldier', plate = K.armor === 'plate';
  const legC = plate ? STEEL_DK : era === 3 ? '#5f5a55' : pants, boot = plate ? '#5d646c' : BOOT, glove = plate ? STEEL : K.armor === 'mail' ? LEATHER : SKIN;
  const lunge = Math.max(0, b.v) * 2.2;
  if (!u.walking && b.v) { g.f = [1.5 + lunge * 1.1, 0]; g.n = [-1.1 - Math.abs(b.v) * 1.6, 0]; g.y += Math.max(0, b.v) * 0.7; }
  const lean = (u.walking ? 0.05 : 0) + b.v * 0.13;
  const cavaleiroV = K.templar && medV(u, era), sopro = u.walking ? 1.6 + Math.abs(g.sw) * 0.6 : 0;
  if (cavaleiroV) at(lunge, g.y, lean, () => mantleV(LINEN, sopro, 1.6));
  else if (K.templar && !K.plain) at(lunge, g.y, lean, () => cloak(color, u.walking ? 1.4 + Math.abs(g.sw) * 0.5 : 0, era >= 5));
  if (K.v5) at(lunge, g.y, lean, () => mantleV(u.type === 'maceman' ? '#5a4a3c' : color, sopro, u.type === 'swordsman' ? 1.4 : -1.2, u.type === 'maceman' ? '#cfc4b0' : u.type === 'warden' ? '#8d7a62' : null));
  if (paragon) at(lunge, g.y, lean, () => cope(color, (u.walking ? 2 + Math.abs(g.sw) * 0.6 : 1.2)));
  humanLeg(true, g, tint(legC, 0.7), tint(boot, 0.8)); humanLeg(false, g, legC, boot);
  at(lunge, g.y, lean, () => {
    const two = spearman && tier === 2, sx = 6.6 - Math.min(0, b.v) * 0.6 - Math.max(0, b.v) * 1.6, sy = -4.4 + g.sw * 0.4;
    // Maça de duas mãos. Parada: no ombro. Em combate: mão da frente mais adiante no cabo e a de trás na ponta, cotovelos para baixo.
    const M = K.mace && (() => {
      const ang = b.v > 0 ? lerp(-0.6, 2, b.v) : lerp(-0.95, -0.7, -b.v) + g.sw * 0.05;
      const hx = b.v > 0 ? lerp(-0.6, 6.8, b.v) : b.v ? lerp(1.4, -0.6, -b.v) : 1.4 + g.sw * 0.5, hy = b.v > 0 ? lerp(-12, -5.4, b.v) : lerp(-4.2, -11.6, -b.v);
      return { ang, hx, hy, fx: hx - Math.sin(ang) * 4.6, fy: hy + Math.cos(ang) * 4.6 };
    })(), maoM = K.mace && b.v && glove === LEATHER ? SKIN : glove;   // luva marrom some no cabo de madeira
    if (M) { if (b.v) arm(3.4, -7.8, M.hx, M.hy, M.hx >= 3.4 ? 1 : -1, tint(K.sleeve, 0.85), maoM); }
    else if (!two) arm(3.4, -7.8, sx - 1, sy, 1, tint(K.sleeve, 0.75), glove);
    else if (!b.v) arm(3.4, -7.8, 4.4 + g.sw * 2, 0.2, 1, tint(K.sleeve, 0.75), glove);
    if (K.templar) templarBody(color, era); else torso(K.armor, u.team, color, era);
    if (K.v5) tassets();
    if (cavaleiroV) cross(-6.4 - sopro * .4, 3, 1.8, 2.6, color, 1.3);
    if (K.warden) horn(era);
    if (paragon) part('M-3.2-8.4L3.8-8.4L5 4.6L1 7.4L-3.4 4.8Z', color, () => { line('M-3.2 3.8L1 6.2L4.8 3.6', GOLD, 1.4); dot(.6, -3, 2.2, GOLD); dot(.6, -3, 1, color); line('M-3.8-.8L4.4-1', GOLD, 1.6); }, 1);
    const cabeca = () => at(0.9, -13, b.v * -0.06, () => {
      HATS[K.hat](color, era >= 5);
      if (cavaleiroV) { part('M-2.4-5.8C-6-8-6.6-12-4.8-14.6C-3.8-12.4-2.8-11.6-1.6-11.6C-2-14.4-.4-16.4 1.8-16.6C1-14.4 1.4-12.8 2.4-12C3.4-13.8 5.4-14.2 7-13C4.8-11.8 4-9 3.6-5.8C1.6-6.8-.4-6.8-2.4-5.8Z', LINEN, () => line('M-1-6.6C-3-8.6-4-11-4.4-13M.6-6.8L.8-15M2.2-6.6C3-9.4 4.4-11.8 6-12.6', '#c9bfa8', .7), .9); line('M-3.2-5.4C-1-6.6 2-6.6 4-5.4', GOLD, 1.6); dot(.4, -5.8, 1.2, color); }   // leque de plumas brancas
      if (paragon) for (const [x, r, k] of [[-2.6, -.75, 1], [3.2, .35, .8]]) at(x, -3.4, r, () => { ctx.scale(k, k); part('M-1 0C-4.6-3-5.4-7.6-4.6-11C-3.2-9-1.8-8.4-.8-8.6C-1.6-6.8-.6-6 .6-6.2C0-4.6.6-3.6 1.4-3.4L1.2 0Z', '#f6f0e0', () => { line('M-.2-.6C-2.4-3-3.4-6-3.8-9', GOLD, .9); }, .9); });   // asas do elmo
    });
    cabeca();
    // Templário sem ombreira (Era IV): o manto da capa cobre o ombro
    const sobre = () => { sobreOmbro(-2.6, -7.6, cabeca); if (K.templar && !plate && !K.plain) part('M.6-9.8C-2.6-10.3-4.6-9-5.2-6.6C-5.4-5.6-5-4.8-4.4-4.6C-3-5.6-1-6 .2-7C1-7.8 1.2-9 .6-9.8Z', tint(color, 0.8), () => line('M-4.6-5.4C-3-6.4-1.2-6.8 0-7.8', LINEN, 0.8)); };
    if (!two && !K.mace) at(sx, sy, -0.04 + g.sw * 0.03, () => { const k = K.big || (!spearman && tier ? 1.15 : 1); ctx.scale(k, k); if (K.templar) templarShield(color, era); else if (K.warden) at(0.7, 2.1, 0, () => { ctx.scale(0.92, 0.92); doorShield(color, era); }); else if (K.shield === 'tower') towerShield(color); else shield(K.shield, color, era); });
    if (K.mace) {
      // parado e andando: apoiada no ombro, a cabeça atrás (o rosto fica livre)
      const { ang, hx, hy, fx, fy } = M;
      if (b.v > 0) at(-0.6, -7.4, 0, () => slash(b.p, 27, -1.75, 0.2));
      if (!b.v) { arm(3.4, -7.8, fx, fy, 1, tint(K.sleeve, 0.85), glove); arm(-2.6, -7.6, hx, hy, 1, K.sleeve, glove); }
      else arm(-2.6, -7.6, fx, fy, fx >= -2.6 ? 1 : -1, K.sleeve, maoM);
      sobre(); if (plate) pauldron(era);
      at(hx, hy, ang, () => K.v5 ? warHammer() : mace(era >= 5));
      grip(fx, fy, maoM); grip(hx, hy, maoM);
    } else if (spearman) {
      const hit = b.v !== 0, reach = Math.max(0, b.v), back = Math.max(0, -b.v);
      const hx = hit ? 1 + reach * 5.4 - back * 5 : -5.2 + g.sw * 0.5, hy = hit ? -5.6 : -3.2, ang = hit ? 1.5 : 0.03 + g.sw * 0.02;
      
      if (two && hit) arm(3.4, -7.8, hx + 5, hy - 0.4, 1, tint(K.sleeve, 0.85), glove);   // alabarda: as duas mãos na haste
      arm(-2.6, -7.6, hx, hy, 1, K.sleeve, glove);
      sobre(); if (plate) pauldron(era);
      at(hx, hy, ang, () => { const ext = K.v5 && !two ? 7 : 0; spear(tier, color, null, ext); if (ext) { part('M-.4-27C3-28 6-27.6 9-25.6L6.4-24L9.4-22C6-20.8 3-21.2-.4-22Z', color, () => line('M0-24.4L7-24.2', GOLD, 1.1), .9); line('M-3-27.6L3-27.6', GOLD, 1.4); } });   // V: flâmula grande e travessa
      grip(hx, hy, glove); if (two && hit) grip(hx + 5, hy - 0.4, glove);
    } else {
      const ang = b.v > 0 ? lerp(-0.5, 1.75, b.v) : lerp(-0.22, -0.95, -b.v) + g.sw * 0.06;
      const hx = b.v > 0 ? lerp(-3.4, 4.6, b.v) : lerp(-5, -4.6, -b.v) + g.sw * 0.6, hy = b.v > 0 ? lerp(-13, -6.6, b.v) : lerp(-3, -12.4, -b.v);
      if (b.v > 0) at(-0.6, -7.4, 0, () => slash(b.p, K.blade ? 26 : 20, -1.75, 0.2));
      if (K.warden) {   // porrete é grosso: passa na frente do braço, e só a mão fecha por cima do cabo
        arm(-2.6, -7.6, hx, hy, 1, K.sleeve, glove); sobre(); at(hx, hy, ang, () => club(era)); dot(hx, hy, 1.95, OUT); dot(hx, hy, 1.4, glove);
      } else {
        arm(-2.6, -7.6, hx, hy, 1, K.sleeve, glove);
        sobre(); if (plate) pauldron(era);
        if (paragon) at(-2.6, -8, 0, () => part('M-3.6 1C-3.8-2.6-1-4 1.4-3.4C3.4-2.8 4-.8 3.6 1.4C1.4 0-1.4 0-3.6 1Z', GOLD, () => line('M-3 .2C-1-1.4 1.4-1.4 3.2.2', '#fff2c8', .8), .9));
        at(hx, hy, ang, () => sword(K.blade || (tier ? 1.22 : 1), era >= 5));
        grip(hx, hy, glove);
      }
    }
    if (plate && K.warden) pauldron(era);
  });
}

// ---------- arqueiro ----------
// Parado segura o arco baixo; em combate vira de lado, estica o braço do arco e puxa a corda até o rosto.
export function bow(R, pull, nock) {
  const t = 1 - pull * 0.12, d = `M${-1.6 - pull * 1.4} ${-R * t}C${1.2} ${-R * 0.72} ${1.5} -2 .2 0C${1.5} 2 ${1.2} ${R * 0.72} ${-1.6 - pull * 1.4} ${R * t}`;
  const c = new Path2D(d);   // muda a cada quadro: fora do cache de caminhos
  ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = OUT; ctx.lineWidth = 2.3; ctx.stroke(c); ctx.strokeStyle = WOOD_LT; ctx.lineWidth = 1.35; ctx.stroke(c);
  ctx.strokeStyle = '#f1ead8'; ctx.lineWidth = 0.55; ctx.beginPath(); ctx.moveTo(-1.6 - pull * 1.4, -R * t); ctx.lineTo(nock[0], nock[1]); ctx.lineTo(-1.6 - pull * 1.4, R * t); ctx.stroke();
}
function drawBowman(u, color, era) {
  const royal = u.type === 'royalarcher', K = royal ? { armor: 'plate', hat: 'crest', sleeve: STEEL } : kitOf(u, era), g = stride(u), tier = tierOf(u), R = royal ? 16 : u.franco ? 12.6 : [9, 11.2, 13.8][tier], dark = royal ? color : TEAM_COLORS_DARK[u.team];
  const novice = !royal && era === 2, franco = u.franco, a5 = medV(u, era) && !franco;
  const fight = u.state === 'attack' && !u.walking, shot = u.attackAnim > 0, pull = fight && !shot ? ease(clamp(1.15 - u.cooldown / UNITS[royal ? 'royalarcher' : 'archer'].cd)) : 0;
  if (fight || shot) { g.f = [3.2, 0]; g.n = [-2.6, 0]; g.y += 0.5; }
  humanLeg(true, g, tint(pants, 0.7), tint(BOOT, 0.8)); humanLeg(false, g, pants, BOOT);
  const vento = u.walking ? 1.4 + Math.abs(g.sw) * 0.5 : 0;
  if (a5) at(0, g.y, 0, () => mantleV(royal ? color : TEAM_COLORS_DARK[u.team], vento, royal ? 1.6 : -2.4, royal ? '#f3ead2' : null));
  else if (royal) at(0, g.y, 0, () => cloak(color, vento, true));
  at(0, g.y, fight || shot ? -0.05 : u.walking ? 0.05 : 0, () => {
    // aljava nas costas
    if (!novice) at(-4.4, -5.4, -0.42, () => { line('M-1-6.4L-1.4-9.4M.4-6.4L.4-9.8M1.4-6.4L2-9', tier ? GOLD : '#f1ead8', tier ? 1.2 : 0.9); part('M-1.7-6.6L1.9-6.6L1.5 3.6L-1.3 3.6Z', LEATHER, () => { line('M-2-5.2L2-5.2M-2 1.8L2 1.8', '#a97c4c', 0.8); }); });
    const aim = fight || shot, bx = aim ? 9.6 : 7 + g.sw * 0.4, by = aim ? -8.8 : -3.4;
    const nx = lerp(bx - 1.7, 1.6, pull), ny = by;
    arm(3.2, -7.8, bx, by, aim ? 0.6 : 1, tint(K.sleeve, 0.78), SKIN);
    torso(K.armor, u.team, color, era);
    if (novice) { line('M-4-1L4.2-1.4', '#b98f55', 1.6); at(-3.6, 1.6, -.5, () => { line('M-.6-2.6L-.9-5.6M.6-2.6L1.2-5.4', '#f1ead8', .9); part('M-1.5-3L1.6-3L1.2 3L-1 3Z', '#8a6440', null, .8); }); }   // II: poucas flechas na cintura
    if (a5 && !royal) { part('M-3.8-7.8C-3.2-9.4-1.4-10 .4-10C2.6-10 4-9 4.4-7.6C4.8-4 5-1 5.4 3.6L1.6 5L.2 2.6L-1.4 5L-4.8 3.4C-4.4 0-4-4-3.8-7.8Z', '#4f3a52', () => { ellipse(-1.8, -8, 2.6, 1.6, '#75597a'); line('M-4.6 2.6L-1.4 4.2M1.6 4.2L5.2 2.8', GOLD, 1); if (near) for (const y of [-6.4, -4, -1.6, .8]) for (const x of [-2.4, 0, 2.4]) dot(x, y, .5, GOLD); }); line('M-1.6-9.6L.6-7.2L2.8-9.6', color, 1.8); }   // V: brigantina cravejada
    if (franco) francoBody(color, era);
    if (tier && !a5 && !franco) {   // veterano em diante: colete de couro cravejado e ombreira
      part('M-3.8-7.6C-3.3-9.2-1.4-9.8.4-9.8C2.6-9.8 4-8.8 4.4-7.4C4.6-5 4.2-3 3.8-1.2L-3.6-1C-4-3.4-4.3-5.4-3.8-7.6Z', '#9a6a40', () => { ellipse(-1.8, -8, 2.6, 1.6, '#c08c5a'); ellipse(4.4, -4, 1.6, 6, '#6b4526'); });
      if (near) for (const y of [-7.4, -5.2, -3]) for (const x of [-2.4, 0.2, 2.6]) dot(x, y, 0.42, tier === 2 ? EDGE : GOLD);
      line('M-1.4-9.6L.6-7.4L2.6-9.6', color, 1.7);
    }
    if (near) line('M-3.4-8.4L3.6-2', OUT, 1.6); line('M-3.4-8.4L3.6-2', LEATHER, 1);
    const cabeca = () => at(0.9, -13, 0, () => { if (franco) HATS.francsallet(color, era >= 5); else if (a5) HATS[royal ? 'crowned' : 'sallet'](color, true); else HATS[novice ? 'band' : K.hat](novice ? color : dark, royal || era >= 5); if (tier && !a5 && !franco) part('M-1.6-4.2C-3-7.4-5.6-9.4-8.8-9.2C-8-6.6-5.4-4.4-2.4-3.2Z', tier === 2 ? '#fff6e0' : color, null, 0.8); });
    cabeca();
    if (aim) arm(-2.4, -7.6, shot ? -1.6 : nx - 0.4, shot ? -9.4 : ny, 1, K.sleeve, SKIN);
    else arm(-2.6, -7.6, -3.8 - g.sw * 1.8, 0.4, 1, K.sleeve, SKIN);
    sobreOmbro(-2.6, -7.6, cabeca);
    if (shot) grip(-1.6, -9.4, SKIN);   // a mão que soltou a corda fica na frente do capuz
    if (royal) pauldron(5);
    if (tier && !franco) pauldronL(tier === 2 ? STEEL : '#8a5c38');
    const Rb = novice ? R * .84 : a5 ? R * 1.14 : R;
    at(bx, by, aim ? 0 : 0.32, () => { bow(Rb, pull, aim ? [nx - bx, 0] : [-1.6, 0]); if (royal) { dot(-1.6, -Rb, 1.3, GOLD); dot(-1.6, Rb, 1.3, GOLD); } if (a5) for (const k of [-1, 1]) { line(`M-1.6 ${k * Rb}q-3.4 ${k * .4}-3.2 ${k * 3}`, OUT, 2.2); line(`M-1.6 ${k * Rb}q-3.4 ${k * .4}-3.2 ${k * 3}`, GOLD, 1.2); line(`M.6 ${k * 3.4}L1.4 ${k * 6}`, GOLD, 1.6); } });
    dot(bx, by, 1.4, OUT); dot(bx, by, 1.05, LEATHER);
    if (pull > 0.1) { stick(nx, ny, nx + 10.4, ny, 0.5, '#d8c08a'); at(nx, ny, 0, () => part('M10.4-1.2L13.4 0L10.4 1.2Z', STEEL, null, 0.7)); grip(nx - 0.4, ny, SKIN); }
  });
}

// ---------- Franco-arqueiro (3º nível do arqueiro da França): ordenança de 1448 ----------
// Jaque acolchoado, cota nas mangas, huca na cor do time com a cruz branca, celada aberta e espada na cinta
function francoBody(color, era) {
  const five = era >= 5;
  part('M-3.9-7.8C-3.3-9.4-1.4-10 .4-10C2.6-10 4-9 4.5-7.6C4.9-4.4 4.6-1.6 5.2 3.4C2 4.8-1.8 4.8-5 3.4C-4.4 .2-4.2-4-3.9-7.8Z', '#d8c7a0', () => { ellipse(4.6, -2, 1.5, 7, '#a8956c'); for (const x of [-2.8, -.9, 1, 2.9]) line(`M${x} -9L${x * 1.12} 4.4`, '#8f7c55', .55); });   // jaque
  part('M-2.7-9.5L-.9-9.8L.5-8L2-9.8L3.5-9.3C3.7-5 3.7-1 4.1 4.6L.6 5.4L-3.4 4.6C-3-.8-3-5.2-2.7-9.5Z', color, () => { ellipse(-1.8, -6, 1.4, 4, tint(color, 1.25)); ellipse(3.8, -1, 1.2, 7, tint(color, .68)); if (five) line('M-3.5 3.9L.6 4.7L4.2 3.9', GOLD, 1.1); }, .85);   // huca
  line('M.5-6.6L.5-1.4M-1.5-4.6L2.6-4.6', '#f6f1e2', 1.25);   // cruz branca
  line('M-3.4 .3C-1.2 1 1.6 1 4 .1', OUT, 1.9); line('M-3.4 .3C-1.2 1 1.6 1 4 .1', five ? GOLD : LEATHER, 1.1);
  at(-3.4, 1, .62, () => { part('M-1-.4L1-.4L.5 9.6L-.4 10.4Z', '#5a3a24', () => line('M-1 7.6L1 7.6', five ? GOLD : STEEL, .9), .8); line('M-2.2-.6L2.2-.6', OUT, 2); line('M-2.2-.6L2.2-.6', STEEL, 1.1); line('M0-1L0-3.4', OUT, 1.9); line('M0-1L0-3.4', LEATHER, 1); dot(0, -3.8, 1, OUT); dot(0, -3.8, .65, five ? GOLD : STEEL); });   // espada
}
HATS.francsallet = (c, gold) => {   // celada aberta: copa redonda com crista baixa e aba curta caída na nuca
  face(HAIR);
  part('M-6.6 0C-4.6-.8-4-2.4-3.6-4C-2.6-7 1.4-7.6 3.2-5.4C4-4.4 4.2-3.4 4.4-2.4L6-1.8L5.4-1L3.2-1.5C.8-1.8-1.4-1.6-2.6-.2C-3.6 .8-5 1.2-6.6 0Z', STEEL, () => { ellipse(3.4, -3.4, 1.4, 2.4, STEEL_DK); ellipse(-1, -5.2, 1.5, 1.1, EDGE); ellipse(-4.6, .2, 2.2, .8, STEEL_DK); });
  line('M-2.4-5.6C-.6-7.4 1.8-7.2 3-5.6', STEEL_DK, .7);
  line('M-3.4-2.2C-.8-3 2-3 4.3-2.4', gold ? GOLD : STEEL_DK, .9);
  if (gold) part('M-.4-6.8C-1.6-9.4-4-10.4-6.4-9.2C-4.6-9-3.2-8-2.4-6.6C-1.8-5.8-1-6-.4-6.8Z', c, null, .8);
};

// ---------- Escaramuçador ----------
// Dardos nas costas e um na mão, broquel pequeno e pouca roupa: em combate arma o braço atrás da cabeça e arremessa.
function javelin() {   // origem = mão; aponta para cima
  stick(0, 8, 0, -12, 0.8, '#c89c62'); part('M-1.3-11.6L0-16.4L1.3-11.6L0-10.6Z', STEEL, null, 0.8);
}
function drawSkirmisher(u, color, era) {
  const g = stride(u), shot = u.attackAnim > 0, fight = u.state === 'attack' && !u.walking, p = shot ? 1 - u.attackAnim / 0.3 : 0;
  const wind = fight && !shot ? ease(clamp(1.3 - u.cooldown / (UNITS.skirmisher.cd * 0.5))) : 0, sleeve = era >= 4 ? MAIL : SKIN;
  if (shot) { g.f = [4.4, 0]; g.n = [-3.2, 0]; g.y += 0.9; } else if (fight) { g.f = [2.8, 0]; g.n = [-2.8, 0]; g.y += 0.4; }
  humanLeg(true, g, tint(pants, 0.7), tint(BOOT, 0.8)); humanLeg(false, g, pants, BOOT);
  const k5 = medV(u, era);
  if (k5) at(0, g.y, 0, () => mantleV(TEAM_COLORS_DARK[u.team], u.walking ? 1.4 + Math.abs(g.sw) * .5 : 0, -3));
  at(0, g.y, shot ? 0.2 - p * 0.1 : -wind * 0.16 + (u.walking ? 0.07 : 0), () => {
    at(-4.2, -3.6, -0.3, () => {
      if (k5) for (const [x, a] of [[-2.8, -.3], [2.8, .3]]) at(x, 0, a, () => { stick(0, 4, 0, -15, .8, '#c89c62'); part('M-1.3-14.4L0-19.4L1.3-14.4Z', STEEL, null, .7); part('M.4-14L6-12.8L.4-10.6Z', color, null, .7); });   // feixe de dardos nas costas
      for (const [x, a] of [[-1.4, -0.13], [0, 0], [1.4, 0.13]]) at(x, 0, a, () => { stick(0, 4, 0, -14, 0.7, '#c89c62'); part('M-1.1-13.4L0-17.4L1.1-13.4Z', STEEL, null, 0.7); });
      part('M-2.4-4L2.4-4L1.8 4.6L-1.8 4.6Z', LEATHER, () => line('M-3-2.4L3-2.4M-3 2.6L3 2.6', era >= 5 ? GOLD : '#a97c4c', 0.8));
    });
    const sx = shot ? 3.4 : fight ? 7.4 : 6, sy = (shot ? -3.6 : fight ? -7 : -4) + g.sw * 0.4;
    arm(3.4, -7.8, sx - 1, sy, 1, tint(sleeve, 0.78), SKIN);
    torso('tunic', u.team, color, era);
    if (era >= 3) part('M-3.8-7.6C-3.3-9.2-1.4-9.8.4-9.8C2.6-9.8 4-8.8 4.4-7.4C4.6-5 4.2-3 3.8-1.2L-3.6-1C-4-3.4-4.3-5.4-3.8-7.6Z', '#9a6a40', () => { ellipse(-1.8, -8, 2.6, 1.6, '#c08c5a'); ellipse(4.4, -4, 1.6, 6, '#6b4526'); if (era >= 5) line('M-4-2.4L5-2.6', GOLD, 0.9); });   // colete de couro
    line('M-3.4-8.4L3.6-2', OUT, 1.7); line('M-3.4-8.4L3.6-2', '#ece2c8', 1);
    const cabeca = () => at(0.9, -13, 0, () => {
      HATS[k5 ? 'barbute' : era >= 4 ? 'kettle' : era === 3 ? 'leather' : 'band'](color, era >= 5);
      if (era >= 3 && !k5) part('M-1.6-4.2C-3-7-5.2-8.6-7.8-8.4C-7-6-5-4.2-2.4-3.2Z', color, null, 0.8);   // pena
    });
    cabeca();
    if (k5) tassets();
    at(sx, sy, 0, () => { ctx.scale(0.8, 0.72); shield('round', color, era); if (k5) { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; dot(Math.cos(a) * 4, Math.sin(a) * 5.1, .7, GOLD); } part('M-1.4-1L0-4.4L1.4-1L4.6 0L1.4 1L0 4.4L-1.4 1L-4.6 0Z', GOLD, null, .7); } });
    // mão do dardo: ao lado do corpo, atrás da cabeça, e solta na frente
    const hx = shot ? lerp(7.6, 2, ease(p)) : lerp(-5 + g.sw * 0.8, -6.4, wind), hy = shot ? lerp(-10.6, -3.4, ease(p)) : lerp(-3, -13, wind);
    arm(-2.6, -7.6, hx, hy, wind > 0.4 ? -1 : 1, sleeve, SKIN);
    sobreOmbro(-2.6, -7.6, cabeca);
    if (!shot) { at(hx, hy, lerp(0.1 + g.sw * 0.04, 1.42, wind), javelin); grip(hx, hy, SKIN); }
  });
}

// ---------- Emboscador (povo da mata) ----------
// Capuz de couro verde, capa de folhas, rosto coberto até o nariz e arco curto; a cor do time fica na túnica.
const LEAF = ['#5d7f34', '#7a9a3f', '#43602a'];
const leafAt = (x, y, r, k) => at(x, y, r, () => part('M0-2.3C1.6-1.4 1.8 .8 0 2.6C-1.8 .8-1.6-1.4 0-2.3Z', LEAF[k % 3], null, 0.6));
function drawAmbusher(u, color, era) {
  const g = stride(u), fight = u.state === 'attack' && !u.walking, shot = u.attackAnim > 0, aim = fight || shot, poor = era <= 2, big = era >= 4, top = era >= 5;
  const pull = fight && !shot ? ease(clamp(1.15 - u.cooldown / UNITS.ambusher.cd)) : 0;
  if (aim) { g.f = [3.4, 0]; g.n = [-2.8, 0]; g.y += 1.3; }   // agachado, um pé à frente
  humanLeg(true, g, tint('#54482f', 0.7), tint(BOOT, 0.8)); humanLeg(false, g, '#54482f', BOOT);
  at(0, g.y, aim ? 0.04 : u.walking ? 0.09 : 0, () => {
    // capa de folhas nas costas e aljava
    if (top) part('M-3-9.6C-7-7-9.4-1-11.4 7L-8.8 5.6L-7.4 8.4L-5 5.8L-2.6 7.2C-2 2-1.4-5-.2-9.4Z', color, () => ellipse(-7.6, 0, 1.6, 6, tint(color, 0.72)));   // forro do time
    if (big) { part('M-3-9.6C-6.6-7.6-8.8-2-9.6 6L-7.4 4.2L-6.2 6.8L-4.4 4L-2.6 5.4C-2 0-1.6-6-.6-9.2Z', '#4c6b2c'); for (const [x, y, r, k] of [[-6.2, -6, 1, 0], [-7.6, -2, .5, 1], [-5.4, -1.6, .9, 2], [-8.4, 2, .3, 0], [-6.2, 2.6, .7, 1], [-4, 2.2, .2, 2]]) leafAt(x, y, r, k); }
    else if (!poor) part('M-3-9.4C-5.4-7.6-6.8-3.4-7 2.6L-5 1.2L-3.8 3.4L-2.2 1.4C-2-2.6-1.6-6.4-.6-9Z', '#4c6b2c');
    if (!poor) for (const [x, y, r, k] of [[-4.6, -5.8, 0.7, 1], [-5.6, -2, 0.4, 0], [-4, -0.2, 0.2, 2], [-6, 1, 0.5, 1]]) leafAt(x, y, r, k);
    at(-3.8, -5.6, -0.6, () => { line('M-.8-6L-1.2-9M.8-6L1-9.4', '#e8dfc4', 1); part('M-1.5-6.2L1.7-6.2L1.3 2.6L-1.1 2.6Z', LEATHER, null, 0.8); });
    const bx = aim ? 9.4 : 6.6 + g.sw * 0.4, by = aim ? -8.6 : -3.2, nx = lerp(bx - 1.7, 1.6, pull);
    arm(3.2, -7.8, bx, by, aim ? 0.6 : 1, tint('#7a6a45', 0.8), SKIN);
    torso('tunic', u.team, color, era);
    if (near) line('M-3.4-8.4L3.6-2', OUT, 1.6); line('M-3.4-8.4L3.6-2', LEATHER, 1);
    const folhas = () => { if (poor) return; for (const [x, y, r, k] of [[-3.4, -8.8, 1.1, 0], [-1.4, -9.6, 0.5, 1], [3.4, -8.8, -1, 2], ...(big ? [[-5, -7.4, 1.5, 1], [-2.6, -7, .8, 2], [1.4, -9.8, -.4, 0], [5, -7.2, -1.5, 1]] : [])]) leafAt(x, y, r, k); };   // folhas nos ombros
    folhas();
    const cabeca = () => at(0.9, -13, 0, () => {
      face();
      if (!poor) part('M-2.4 1.2C-.4.4 2 .4 3.6 1L3.2 3.6C1.6 4.6-.4 4.6-1.6 3.6Z', '#3f4f28', null, 0.8);   // pano no rosto
      if (poor) { part('M3.4-2.2C3-4.6 1-5.8-1.2-5.2C-3.4-4.4-4.2-2-4 .6C-3.9 2.4-4.4 3.2-4.8 4C-3 4.8-.6 4.6.4 3.6C-.4 1.6-1 -.6 .6-1.8C1.6-2.4 2.6-2.4 3.4-2.2Z', '#8a6e48', () => ellipse(-1, -4.2, 2.8, 1.1, '#ab8d63')); return; }
      if (top) { part('M-2.4-5.4C-4.4-9.4-7-11-10-10.8C-8-9-6.4-6.8-4.4-4Z', '#f3ead2', () => line('M-8.6-10C-6.8-8.4-5.4-6.6-4.2-4.8', '#8a6440', .8), .9); part('M-.6-5.8C-1-9.8-3-12.4-5.8-13.4C-4.6-11-3.6-8.6-2.8-5.2Z', color, null, .9); }   // duas penas
      part('M3.6-2.2C3.2-4.8 1-6.2-1.2-5.6C-3.8-4.8-5.6-2.8-8.2-2.6C-6-1.4-5 .4-4.6 2.2C-3.8 3.6-2.8 4-1.8 3.6C-1.6 1.2-1 -1 .6-1.9C1.6-2.4 2.6-2.4 3.6-2.2Z', '#55702f', () => { ellipse(-1, -4.6, 3, 1.2, '#7d9b48'); });
      leafAt(-4.4, -2.6, 1.9, 1); leafAt(-2.6, -4.6, 2.5, 0);
      if (big) { leafAt(-.2, -5.8, 3.3, 2); leafAt(-6.2, -2, 1.2, 2); leafAt(-4, .8, .6, 0); }
      if (top) line('M3.4-2.4C2.6-4.6 1-5.8-1-5.4', GOLD, 1.1);
    });
    cabeca();
    if (aim) arm(-2.4, -7.6, shot ? -1.6 : nx - 0.4, shot ? -9.2 : by, 1, '#7a6a45', SKIN);
    else arm(-2.6, -7.6, -3.8 - g.sw * 1.8, 0.4, 1, '#7a6a45', SKIN);
    sobreOmbro(-2.6, -7.6, () => { folhas(); cabeca(); });
    if (shot) grip(-1.6, -9.2, SKIN);
    at(bx, by, aim ? 0 : 0.32, () => { const h = poor ? 6.8 : big ? 10.4 : 8.4; bow(h, pull, aim ? [nx - bx, 0] : [-1.6, 0]); if (top) for (const y of [-h, h]) dot(-1.4, y * .96, 1.1, GOLD); });
    dot(bx, by, 1.4, OUT); dot(bx, by, 1.05, LEATHER);
    if (pull > 0.1) { stick(nx, by, nx + 10, by, 0.5, '#d8c08a'); at(nx, by, 0, () => part('M10-1.2L13 0L10 1.2Z', STEEL, null, 0.7)); grip(nx - 0.4, by, SKIN); }
  });
}

// ---------- Quebra-escudo (povo da serra) ----------
// Machado grande de duas mãos, barba ruiva comprida, manto de pele cinza; a cor do time fica na túnica.
// O machado é desenhado depois dos dois braços (só as mãos por cima do cabo): a lâmina nunca some atrás do corpo.
function axe(gold, poor) {
  if (poor) { stick(0, 5, 0, -12.4, 1.4, WOOD); part('M.4-12.2L2.4-12.4L5.8-13.6C6.8-11.4 6.8-9.4 5.8-7.4L2.4-8.8L.4-8.8Z', STEEL_DK, () => line('M5.8-13.4C6.8-11.4 6.8-9.4 5.8-7.6', EDGE, 1.1)); return; }   // machado de lenhador
  if (gold) part('M-.6-13.4C-3.2-16.4-6.8-15.6-8.4-13C-7.2-11-7.2-8.6-8.6-6.4C-5.6-6-2.8-7.8-.6-9.4Z', STEEL, () => { line('M-8.2-13C-7-11-7-8.6-8.4-6.6', EDGE, 1.1); line('M-5.6-12.6L-1.6-11', GOLD, 1.2); });
  stick(0, 5, 0, -14, 1.5, gold ? '#6e4a2c' : WOOD); if (gold) { dot(0, -15, 1.5, GOLD); line('M-1 4L1 4', GOLD, 1.6); line('M2.6-12.4L6-11', GOLD, 1.2); }
  part('M.4-13.4C3-16.4 6.6-15.6 8.2-13C7-11 7-8.6 8.4-6.4C5.4-6 2.6-7.8 .4-9.4Z', STEEL, () => { line('M8-13C6.8-11 6.8-8.6 8.2-6.6', EDGE, 1.1); ellipse(2, -11, 1.4, 3, STEEL_DK); });
  if (!gold) part('M-.4-12.8L-3.2-11.4L-.4-10Z', STEEL_DK, null, 0.8);
}
function drawCleaver(u, color, era) {
  const g = stride(u), b = blow(u), lunge = Math.max(0, b.v) * 2.2, sleeve = era >= 4 ? MAIL : SKIN, five = era >= 5, poor = era <= 2;
  if (!u.walking && b.v) { g.f = [1.6 + lunge, 0]; g.n = [-1.4 - Math.abs(b.v) * 1.4, 0]; g.y += Math.max(0, b.v) * 0.8; }
  humanLeg(true, g, tint('#5a5550', 0.7), tint(BOOT, 0.8)); humanLeg(false, g, '#5a5550', BOOT);
  at(lunge, g.y, (u.walking ? 0.06 : 0) + b.v * 0.16, () => {
    if (five) part('M-2.6-9.8C-8-8-10.6-1-12 8L-9.4 6.4L-8 9.2L-5.4 6.4L-3 7.8C-2.6 2-2.2-4-.8-9.4Z', color, () => { ellipse(-8, 0, 1.6, 6, tint(color, 0.72)); line('M-11.6 7L-9.4 5.4L-8 8.2L-5.4 5.4L-3.2 6.6', GOLD, 1.3); });   // capa longa
    if (!poor) part('M-2.6-9.8C-6.2-8.6-7.8-4.6-7.4.8L-5.6-.8L-4.6 1.6L-3 .2C-3-3.2-2.4-6.8-1-9.2Z', five ? '#4d382a' : '#8d8a86', () => ellipse(-5.6, -3, 1.2, 4, five ? '#6e5240' : '#b4b0aa'));   // manto de pele
    const swing = b.v !== 0;
    const ang = b.v > 0 ? lerp(-0.6, 2.1, b.v) : swing ? lerp(0.5, -0.9, -b.v) : (u.fr && five ? -1.15 : 0.55) + g.sw * 0.06;   // França: parado, machado para trás
    const hx = b.v > 0 ? lerp(-2, 5.4, b.v) : swing ? lerp(1.4, -3, -b.v) : u.fr && five ? 0.4 : 1.4, hy = b.v > 0 ? lerp(-13, -4.6, b.v) : swing ? lerp(-4.6, -12.6, -b.v) : (u.fr && five ? -5.6 : -4.2) + g.sw * 0.4;
    const fx = hx - Math.sin(ang) * 3.4, fy = hy + Math.cos(ang) * 3.4;   // mão de trás, mais perto da ponta do cabo
    arm(3.4, -7.8, hx, hy, 1, tint(sleeve, 0.75), SKIN);
    torso('tunic', u.team, color, era);
    if (era >= 3) line('M-3.4-8.4L3.6-2', LEATHER, 1.4);
    const gola = () => { if (poor) return; if (five) { part('M-5.4-6C-5.8-10.2-2-12 1.4-11.6C4.6-11 6-9 5.8-6.4L4-7.4L2.8-5.6L1.2-7.6L-.6-5.8L-2.2-7.4L-3.8-5.4Z', '#4d382a', () => ellipse(-1.6, -10.2, 3, 1.2, '#6e5240')); dot(2.2, -8, 1.3, GOLD); } else part('M-4-8C-3-10.6.8-11 3.8-9.8C3.4-8.6 2-8 .4-8.4C-1-7.4-2.8-7-4-8Z', '#a5a19b'); };   // gola de pele
    gola();
    const cabeca = () => at(0.9, -13, b.v * -0.06, () => {
      face();
      part('M-.6.8C1 0 2.8.2 4 .8C4.4 3.2 3.4 6 1.8 7.4C1 6-.2 6.2-.8 4.8C-1.6 3.4-1.4 1.8-.6.8Z', '#b4552a', () => line('M1.6 1.6L1.8 6', '#d8794a', 0.7), 0.8);   // barba
      if (five && u.fr) {   // França: chapéu de ferro de aba larga com penacho
        part('M-.6-6C-2.6-10.8-6.6-11.8-9.6-9C-7-9.2-5.4-8.2-4.4-6.6C-6-6.6-7.6-5.4-8.4-3.4C-6-4.2-3.4-4-1.8-3.4Z', color, () => ellipse(-4.4, -8.6, 2.2, 1, tint(color, 1.3)), .9);
        at(0, -1.7, 0, () => {
          part('M-3.2-2.4C-3.2-6-1-7.8.8-7.7C2.8-7.6 4.2-6 4.1-2.4Z', STEEL, () => { ellipse(3.2, -4, 1.6, 3, STEEL_DK); ellipse(-1.2, -5.6, 1, 1.3, EDGE); });
          part('M-6.4-1C-4.6-3.6 4.6-3.8 7-1.4C4.6-.2-4.2 0-6.4-1Z', STEEL, () => ellipse(.6, -.5, 6, .8, STEEL_DK));
          line('M-3.2-3.1C-1-2.4 2-2.5 4-3.1', GOLD, 1.3);
        });
      } else if (five) {   // elmo de chifres
        part('M-2.4-4.6C-6-5.6-8-8.6-7.4-12.6C-5.6-9.6-3.6-8-.8-7.2Z', '#f0e6cc', () => line('M-7-11C-5.8-8.8-4-7.4-2-6.6', GOLD, 1), 0.9);
        part('M2.8-5.6C6-7 7.4-10 6.4-13.6C5.2-11 3.6-9.2 1.4-8Z', '#f0e6cc', null, 0.9);
        part('M-3.6-1.6C-3.6-5.4-1.4-7.6.8-7.6C3.2-7.4 4.6-5 4.4-1.8L2.6-2C1.4-3.6-1-3.4-2-1.8Z', STEEL, () => { ellipse(3.4, -4, 1.4, 3, STEEL_DK); ellipse(-1.2, -5.2, .9, 1.6, EDGE); });
        line('M-3.6-2.2L4.4-2.4', OUT, 2.2); line('M-3.6-2.2L4.4-2.4', GOLD, 1.4); line('M3.4-2.4L3.8.8', OUT, 1.8); line('M3.4-2.4L3.8.8', GOLD, 1);
      } else if (era >= 4) HATS.nasal(color, false);
      else if (poor) { part('M-3.4-1C-4-4.6-1.4-6.4 1-6.2C3.4-6 4.4-4.4 4-2.4C2-3.2 .2-2.8-.8-1.6C-1.6-.6-1.8 .6-2.6 1.6C-3.2 .8-3.4 0-3.4-1Z', '#b4552a', () => ellipse(-.6, -4.8, 2.4, .9, '#d8794a')); line('M-3.4-2.8C-1-4 1.8-4 4-3.2', OUT, 2); line('M-3.4-2.8C-1-4 1.8-4 4-3.2', color, 1.2); }
      else part('M-3.8-1.6C-3.8-5.6-1.4-7 .8-6.8C3.2-6.6 4.4-4.6 4.2-2.2C1.6-3.4-1.2-3.2-3.8-1.6Z', '#6d4a30', () => line('M.4-6.6L.2-2.8', '#3f2a1a', 0.8));
    });
    cabeca();
    if (b.v > 0) at(-0.6, -7.4, 0, () => slash(b.p, 23, -1.75, 0.4));
    arm(-2.6, -7.6, fx, fy, 1, sleeve, SKIN);
    sobreOmbro(-2.6, -7.6, () => { gola(); cabeca(); });
    if (five) { dot(-6 + lunge * 0, -8.6, 2.6, OUT); dot(-6, -8.6, 2, STEEL); dot(-6.5, -9.1, .7, EDGE); }
    at(hx, hy, ang, () => { ctx.scale(five ? 1.18 : 1.05, five ? 1.18 : 1.05); axe(five, poor); });
    if (u.fr && five && !swing) cabeca();
    for (const [x, y] of [[hx, hy], [fx, fy]]) { dot(x, y, 1.7, OUT); dot(x, y, 1.2, SKIN); }
  });
}

// ---------- aldeão e aldeã ----------
// `u.fem` = aldeã (alternam ao nascer, ver addUnit): vestido comprido com avental e cabelo no lugar do chapéu. Só desenho.
const BODICE = 'M-3.5-7.7C-3-9.3-1.4-9.9.4-9.9C2.4-9.9 3.8-9.1 4.1-7.7C4.7-6.5 4.9-5.4 4.3-4.2C3.7-3.2 3.1-2.2 3-1.1L-2.9-.9C-2.9-2.6-3.7-5-3.5-7.7Z';
const LOCKS = 'M3.1-2.3C2.6-4.9.3-5.6-1.5-5C-4-4.1-4.5-1.4-3.8 1C-3.4 2.5-2.5 2.9-1.6 2.6C-1.3 .2-.4-1.6 1.2-2.5C2-2.6 2.6-2.5 3.1-2.3Z', FHAIR = '#8a4b26';
const lash = () => { if (near) { line('M1.6-.7L.8-1.2', '#22140c', 0.5); line('M1.7 1.5C2.1 2 2.6 2 3 1.5', '#b3493f', 0.6); } };
const locks = () => part(LOCKS, FHAIR, near && (() => line('M-3.4-1.8C-2.4-3.8-.4-4.6 1.4-4.2', tint(FHAIR, 1.4), 0.8)));
function braid(tie) {   // trança caída nas costas
  const d = 'M-3.2 1.4C-4.8 3.2-5.2 5.6-4.8 8.4';
  line(d, OUT, 3.2); line(d, FHAIR, 2.2); if (near) line('M-4.9 3.2L-3.4 3.8M-5.6 5L-4 5.4M-5.8 6.8L-4.2 7', tint(FHAIR, 0.62), 0.55);
  dot(-4.8, 8.2, 1.35, OUT); dot(-4.8, 8.2, 0.95, tie);
}
const FEM_HATS = [
  c => { braid(c); face(); lash(); locks(); line('M-3.9-1.6C-2-3.2.8-3.6 3-2.9', OUT, 1.7); line('M-3.9-1.6C-2-3.2.8-3.6 3-2.9', c, 1); },   // I: trança e faixa
  c => {   // II: lenço amarrado atrás
    braid(c); face(); lash(); locks();
    part('M-3.6.6C-5-.2-6.6.2-7.4 1.6C-6.2 1.8-5.4 2.2-4.8 3C-4.2 2.4-3.6 1.6-3.6.6Z', '#efe3c2', null, 0.8);
    part('M3.4-2.2C3-5.2.6-6.1-1.4-5.5C-4.2-4.6-4.9-1.8-4.2.8C-3.6 1.4-2.8 1-2.6.4C-2-1.4.4-2.6 3.4-2.2Z', '#efe3c2', () => { ellipse(-3.8, -0.4, 1.4, 2.6, '#cdbb90'); line('M-4.4.2C-3-2.6.4-3.8 3.6-3.2', c, 0.9); });
  },
  c => {   // III: véu de linho até o ombro
    face(); lash();
    part('M3.4-2.4C3-5.4.4-6.2-1.6-5.5C-4.4-4.6-4.9-1.8-4.7 1C-4.6 3.4-5.4 5-6 6.6C-3.4 7.6-.6 7-.2 5.4C.4 4.6.4 3.8-.4 2.8C-1.6 1-1-1.8 3.4-2.4Z', '#f3ecda', () => { ellipse(-4.4, 3, 1.6, 4.4, '#cfc4a8'); if (near) line('M-2.6-1C-2.8 1.6-2.8 4-3.4 6.6', '#cfc4a8', 0.6); });
    line('M-4.4-2C-2.6-3.6.6-4.1 3.3-3.3', c, 1);
  },
  c => { bun(STEEL); face(); lash(); locks(); cap(c, '#efe3c2'); },   // IV: coque e touca do time
  c => { bun(GOLD); face(); lash(); locks(); cap(c, GOLD); },         // V: a mesma, debruada de ouro
];
function bun(net) { dot(-4.4, 0.4, 2.7, OUT); dot(-4.4, 0.4, 2.25, FHAIR); if (near) line('M-6.2-.6L-3 1.8M-6.4 1L-3.4-1.2', net, 0.5); }
function cap(c, trim) {
  part('M2.4-3.2C2.2-5.8.2-6.6-1.6-6.1C-3.8-5.5-4.9-3.6-4.8-1.6C-2.8-3 .2-3.6 2.4-3.2Z', c, () => ellipse(-1.6, -5.6, 2.2, 1, hiOf(c)));
  line('M-4.8-1.6C-2.8-3 .2-3.6 2.5-3.2', trim, 0.9);
}
// Saia sempre em pé, mesmo com o tronco inclinado; a barra acompanha o passo
function dress(color, era, lean, sw) {
  const s = Math.round(sw * 2) / 2 * 0.9, lo = tint(color, 0.68);
  at(0, 0, -lean, () => {
    part(`M-3-1.6L3.1-1.7C4 1 5 4 ${5.9 + s} 7.2C2.6 8.8-2.8 8.9 ${-6 + s} 7.4C-5.2 4.2-3.8 1.2-3-1.6Z`, color, () => {
      ellipse(-3.2, 2, 1.6, 5, hiOf(color)); ellipse(6.2 + s, 4, 1.7, 7, lo); if (near) line('M-2.4 1L-3.8 8', lo, 0.6);
      line(`M${-6.4 + s} 6.5C-2.8 7.9 2.6 7.8 ${6.4 + s} 6.2`, era >= 5 ? GOLD : lo, era >= 5 ? 1.2 : 0.8);
    });
    part(`M-.8-1.4L3-1.5C3.5 1.2 ${4 + s * 0.6} 3.4 ${4.3 + s * 0.8} 5.4C2.8 6.2.6 6.3 ${-1.2 + s * 0.6} 6C-1 3.4-1 1-.8-1.4Z`, era === 1 ? '#d9c79c' : '#f1e8d2', () => ellipse(4.6 + s * 0.7, 3, 1.1, 5, era === 1 ? '#b8a273' : '#cfc3a4'), 0.7);   // avental
  });
  part(BODICE, color, () => { ellipse(-1.6, -8.4, 2.6, 1.7, hiOf(color)); ellipse(4.6, -3, 1.4, 6, lo); if (era >= 3 && near) line('M.6-6.6L2.6-5.8M.6-4.8L2.4-4M2.6-6.6L.6-5.8M2.4-4.8L.6-4', era >= 5 ? GOLD : '#f1e8d2', 0.5); });
  line('M-1.4-9.7C-.4-8 1.4-8 2.6-9.6', '#f1e8d2', 0.9);   // gola
  line('M-3-1.2C-1.2-.6 1.4-.6 3.1-1.3', OUT, 1.9); line('M-3-1.2C-1.2-.6 1.4-.6 3.1-1.3', era === 1 ? '#d8c08a' : LEATHER, 1.1);
}
const VCLOTH = ['#e0cfa4', '#d8c59a'];
// Aldeão com carga: ao golpear (caça ou defesa) ela some das mãos; parado, fica pousada no chão. O saldo não muda.
const strikes = u => !u.working && (u.attackAnim > 0 || (u.state === 'attack' && !u.walking));
const rests = u => !!u.carry && !u.working && !u.walking && u.state === 'idle';
function drawVillager(u, color, era) {
  const E = u.civ === 'egypt' ? EGYPT_PEOPLE : u.civ === 'greek' ? GREEK : null;   // lado Egito: mesmas poses, roupa e cabeça de egypt-people.js
  const g = stride(u), dark = u.hitFlash > 0 ? '#fff' : TEAM_COLORS_DARK[u.team], skin = E ? E.skin : SKIN, sleeve = E ? E.skin : era >= 3 ? dark : VCLOTH[era - 1];
  const haul = hauls(u), kind = u.working ? toolOf(u) : null, load = u.carry && !u.working && !haul && !strikes(u) && !rests(u) ? u.carryType : null;
  const t = G.time + u.id * 0.37, legC = E ? E.legs : era === 1 ? '#9a8262' : pants, boot = E ? E.foot(era) : era === 1 ? '#8a6a45' : BOOT;
  const b = blow(u), fight = !kind && !load && (b.v !== 0 || strikes(u));
  if (rests(u) && !haul) grounded(u.carryType);
  const S = { axe: 11, pick: 7, hammer: 13, sickle: 9, basket: 6 }[kind] || 0, swing = Math.sin(t * S);   // 1 = ferramenta no alvo
  if (kind) { g.f = [2.8, 0]; g.n = [-2, 0]; g.y += 0.5 + (kind === 'sickle' || kind === 'basket' ? 1.4 : 0); }
  if (u.fem && u.walking) for (const p of [g.n, g.f]) { p[0] *= E ? 0.72 : 0.62; p[1] *= E ? 0.5 : 0.45; }
  ctx.save();
  if (u.fem) { ctx.beginPath(); ctx.rect(-20, g.y + (E ? 7.4 : 6), 40, 20); ctx.clip(); }   // o joelho não fura a saia: só aparece o que passa da barra
  humanLeg(true, g, tint(legC, 0.72), tint(boot, 0.8)); humanLeg(false, g, legC, boot);
  ctx.restore();
  const lean = kind === 'sickle' || kind === 'basket' ? 0.42 + swing * 0.05 : kind ? 0.12 + swing * 0.13 : load ? 0.1 : u.walking ? 0.05 : 0;
  at(0, g.y, lean, () => {
    const cabeca = () => at(0.9, -13, -lean * 0.5, () => E ? E.head(u.fem, color, era) : u.fem ? FEM_HATS[era - 1](color) : HATS[era === 2 ? 'leather' : era <= 2 ? 'straw' : era === 3 ? 'hood' : 'felt'](era === 3 ? '#8c7556' : color, era >= 5));
    const armsF = (x, y) => arm(3.2, -7.8, x, y, 1, tint(sleeve, 0.78), skin), armN = (x, y) => { arm(-2.4, -7.6, x, y, 1, sleeve, skin); if (!load && (E || !(u.fem && era <= 2))) sobreOmbro(-2.4, -7.6, E ? () => { if (era === 3) E.shoulder(u.fem, color); cabeca(); } : cabeca); /* a trança das eras I e II passa por trás */ };
    const canga = E && haul && !u.haulOld && !fight && !(u.haul ? u.haul === 'cart' : cityOn(u.team, 'cart'));   // a canga fica nos ombros também parado
    if (load === 'wood') { }   // vai no ombro, por cima
    else if (!kind && !canga && (!haul || fight || rests(u)) && !load) armsF(3.6 + g.sw * 2.4, 0.4);
    if (E) E.body(u.fem, color, lean, g.sw, era); else if (u.fem) dress(color, era, lean, g.sw); else torso('tunic', u.team, color, era);
    if (era === 2 && !u.fem && !E) { part('M-2.2-6.6L3.2-6.8L3.4-1.4L4.6 5L1.4 6.2L-2.6 5.2L-1.8-1.2Z', '#9a6a40', () => { ellipse(3.8, 0, 1.2, 7, '#6b4526'); line('M-2 1.6L4 1.4', '#6b4526', .7); }, .9); line('M-2.2-6.6L-3.2-9M3.2-6.8L3.6-8.8', LEATHER, 1); }   // II: avental de couro
    if (near && era >= 2 && !u.fem && !E) part('M-3.9-.2L-1.5 .1L-1.4 2.8C-2.2 3.5-3.6 3.3-4.2 2.6Z', LEATHER);   // bolsa
    if (era >= 5 && !u.fem && !E) line('M-4.9 2.7C-2.4 3.7 2.6 3.6 5.2 2.5', GOLD, 0.9);
    cabeca();
    if (load) { carry(load, u, armsF, armN); return; }
    if (canga || haul && !fight && !rests(u)) {
      if (!E || u.haulOld) { armsF(6, -1.4); armN(4.6, -0.6); }
      else if (u.haul ? u.haul === 'cart' : cityOn(u.team, 'cart')) { armsF(3.6 + g.sw * 2.4, 0.4); armN(-4.6, -2.2); }   // puxa o burro pela corda
      else { armsF(7.2, -7.4); armN(4.6, -7.2); }   // as duas mãos na canga
      return;
    }
    if (fight) {   // caça e defesa: lança curta de caçador
      const v = b.v, hx = 1 + Math.max(0, v) * 5 + Math.min(0, v) * 4, hy = -5.4;
      armN(hx, hy); at(hx, hy, 1.45, () => { ctx.scale(0.72, 0.72); spear(0, color, E); }); grip(hx, hy, skin); return;
    }
    if (!kind) { armN(-2.6 - g.sw * 2.6, 0.5); return; }
    if (kind === 'basket') {
      at(5.4, 1.4, -lean, () => { part('M-3.4-1.6L3.4-1.6L2.4 2.6L-2.4 2.6Z', '#b98f55', near && (() => line('M-3.4 0L3.4 0M-3 1.4L3 1.4', '#8a6535', 0.6))); for (const [x, y] of [[-2, -2], [0, -2.6], [2, -2], [-1, -1.8], [1, -1.8]]) dot(x, y, 1, '#d8323a'); });
      armsF(5.6, 0.6); armN(5 + swing * 1.8, -4.4 - swing * 1.4); return;
    }
    // machado, picareta: as duas mãos no cabo; martelo e foice: a mão de perto
    const w = (swing + 1) / 2, two = kind === 'axe' || kind === 'pick', ang = kind === 'sickle' ? 1.5 + swing * 0.5 : lerp(kind === 'pick' ? -0.9 : -0.6, kind === 'hammer' ? 1.35 : 1.6, w);
    const hx = kind === 'sickle' ? 5.2 + swing * 1.2 : lerp(-0.4, 4.4, w), hy = kind === 'sickle' ? -1.4 : lerp(two ? -9 : -11.6, two ? -5 : -5.6, w);
    if (two) armsF(hx + Math.sin(ang) * 4, hy - Math.cos(ang) * 4); else armsF(5.6, -2.4);
    armN(hx, hy);
    at(hx, hy, ang, () => tool(kind, u.team, E));
    grip(hx, hy, skin); if (two) grip(hx + Math.sin(ang) * 4, hy - Math.cos(ang) * 4, skin);
  });
}
function tool(kind, team, E) {
  const steel = E ? E.metal : STEEL, edge = E ? E.shine : EDGE;   // Egito: ferramenta de bronze
  if (kind === 'sickle') { stick(0, 1.4, 0, -2.6, 1.1, WOOD_LT); line('M0-2.8C-2.6-4.6-2.4-9 1.6-9.4C4-9.4 5.4-8 5.8-6', OUT, 2.2); line('M0-2.8C-2.6-4.6-2.4-9 1.6-9.4C4-9.4 5.4-8 5.8-6', steel, 1.2); return; }
  const big = kind === 'pick' && cityOn(team, 'mining'), top = kind === 'hammer' ? -8 : big ? -13.4 : -12;
  stick(0, 2.6, 0, top, 1.15, WOOD_LT);
  at(0, top, 0, () => {
    if (kind === 'axe') { part('M-.6-.8L1-1C2.6-1.4 4-2.4 5-3.6C6-1 6 2 5 4.4C3.8 3.2 2.4 2.4 1 2.2L-.6 2Z', steel, () => line('M5-3.6C6-1 6 2 5 4.4', edge, 1.3)); if (cityOn(team, 'axe')) part('M.6-.8L-1-1C-2.6-1.4-4-2.4-5-3.6C-6-1-6 2-5 4.4C-3.8 3.2-2.4 2.4-1 2.2L.6 2Z', steel); }
    else if (kind === 'pick') { ctx.scale(big ? 1.2 : 1, big ? 1.2 : 1); part('M-6 2.8C-4.6-.4-2.4-1.6 0-1.6C2.4-1.6 4.6-.4 6 2.8C3.8 1.2 2 .7 0 .7C-2 .7-3.8 1.2-6 2.8Z', big ? steel : E ? E.metal : '#9aa1a9'); }
    else part('M-3.2-1.6L3.4-1.6L3.4 1.6L-3.2 1.6Z', E ? E.metal : '#a3aab1', () => ellipse(0, -1.4, 3.6, 0.7, edge));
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

// Carga pousada no chão, atrás do pé: toras, saco de ouro, bloco de pedra ou cesto de comida
function grounded(type) {
  at(-10, 0, 0, () => {
    if (type === 'wood') for (const [x, y, c] of [[0, -1.4, '#8a5f38'], [0.8, -3.6, '#9b6d42']]) at(x, y, 0, () => { part('M-5-1.3L4.6-1.3C6-1.3 6 1.3 4.6 1.3L-5 1.3C-6-1-6-1-5-1.3Z', c, () => line('M-5-.6L4-.6', tint(c, 1.35), 0.6)); ellipse(4.8, 0, 0.9, 1.2, '#e2bd86'); });
    else if (type === 'gold') { part('M-4 .4C-5.4-3-3.4-5.4-.8-5.8L0-7.2L1.4-5.8C3.8-5 4.6-2 3.6 .4C1.6 1.4-2 1.4-4 .4Z', '#c7a876', () => ellipse(-1.6, -3.6, 2.2, 1.8, '#e2c99a')); for (const [x, y] of [[4.4, 0], [3, 1], [-3.6, 1.2]]) { dot(x, y, 1.35, OUT); dot(x, y, 1, '#f5c623'); } }
    else if (type === 'stone') part('M-4.4-3.8L1-4.6L4-3L3.8 .6L-1.6 1.4L-4.4-.4Z', '#c4bcab', () => { fill('M-1.4-2.4L4.4-3.4L4.4 1L-1.6 2Z', '#988f80'); fill('M-5-4L1-5L4.4-3L-1.4-2Z', '#ded7c7'); });
    else { for (const [x, y, c] of [[-2.4, -3.8, '#d8323a'], [0, -4.6, '#e0b04a'], [2.2, -3.8, '#d8323a'], [-1.2, -5.2, '#7fae4a']]) { dot(x, y, 1.9, OUT); dot(x, y, 1.5, c); } part('M-4.2-3.2L4-3.2L2.8 1.2L-3 1.2Z', '#b98f55', near && (() => line('M-4-1.6L3.8-1.6M-3.4-.2L3.4-.2', '#8a6535', 0.6))); }
  });
}

// ---------- Carrinho de mão e Carroça (pesquisas da Base) ----------
// O Carrinho vai empurrado na frente; a Carroça (que o substitui) vem puxada atrás. O monte cresce com a carga (`n` 1 a 4).
// `rest` = solto no chão (aldeão parado ou golpeando): a Carroça baixa os varais.
function heap(type, x0, x1, y, n) {
  const w = x1 - x0, xs = [0.28, 0.72, 0.5, 0.5], ys = [0, 0, -2.6, -4.8];
  for (let i = 0; i < n; i++) {
    const x = x0 + w * xs[i], yy = y + ys[i];
    if (type === 'wood') for (const [dx, dy, c] of [[-0.6, -1, '#8a5f38'], [0.8, -3, '#9b6d42']]) at(x + dx, yy + dy, i % 2 ? 0.08 : -0.06, () => { const h = w * 0.3; part(`M${-h}-1.2L${h}-1.2C${h + 1.4}-1.2 ${h + 1.4} 1.2 ${h} 1.2L${-h} 1.2C${-h - 1}-1-${h + 1}-1 ${-h}-1.2Z`, c, () => line(`M${-h}-.5L${h - 1}-.5`, tint(c, 1.35), 0.6), 0.7); ellipse(h + 0.2, 0, 0.8, 1.1, '#e2bd86'); });
    else if (type === 'gold') at(x, yy, 0, () => { part('M-3.4.6C-4.6-2.4-3-4.6-.8-5L0-6.4L1.2-5C3.2-4.4 4.2-2 3.2.6Z', '#c7a876', () => ellipse(-1.4, -3, 1.8, 1.5, '#e2c99a'), 0.7); for (const [a, b] of [[-3.2, 0], [2.8, -0.4], [0.2, 0.2]]) { dot(a, b, 1.5, OUT); dot(a, b, 1.1, '#f5c623'); dot(a - 0.3, b - 0.4, 0.45, '#fff3b0'); } });
    else if (type === 'stone') at(x, yy, i % 2 ? 0.1 : -0.08, () => part('M-3.6-3.2L1-4L3.6-2.8L3.4.6L-1.4 1.2L-3.6-.2Z', '#c4bcab', () => { fill('M-1.2-2L4-3L4 1L-1.4 1.6Z', '#988f80'); fill('M-4-3.4L1-4.4L4-2.8L-1.2-1.8Z', '#ded7c7'); }, 0.7));
    else at(x, yy, 0, () => { for (const [a, b, r, c] of [[-2, -1.2, 2, '#d8323a'], [1.8, -0.9, 2.3, '#e08a34'], [0.2, -3.2, 1.8, '#d8323a'], [3, -3, 1.3, '#7fae4a'], [-3, -3, 1.3, '#7fae4a']]) { dot(a, b, r + 0.45, OUT); dot(a, b, r, c); dot(a - r * 0.3, b - r * 0.4, r * 0.3, tint(c, 1.35)); } });
  }
}
function barrow(type, color, n, turn) {
  line('M4.4-11.4L17-3.8', OUT, 2.4); line('M4.4-11.4L17-3.8', WOOD_LT, 1.4);   // varal até o eixo
  line('M9.4-7L8.2-.4', OUT, 2.4); line('M9.4-7L8.2-.4', WOOD, 1.4);             // pé
  heap(type, 7.6, 18.6, -11.6, n);
  part('M6.2-12.2L20.2-11.6L17-5.6L9.4-6.2Z', WOOD_LT, () => {
    fill('M5-8.4L21-7.8L21-4L5-4Z', WOOD);
    if (near) line('M10-12L11.2-6M13.6-11.8L13.8-6M17.2-11.6L16.2-5.8', '#5a3b22', 0.6);
    line('M7-9.6L19.4-9', color, 1.5);
  });
  line('M5.9-12.3L20.4-11.7', OUT, 2); line('M5.9-12.3L20.4-11.7', STEEL_DK, 1);   // aro de ferro
  wheel(17, -4, 3.8, turn);
}
function wagon(type, color, n, turn, rest) {
  wheel(-13.6, -7.4, 6, turn, true);
  const tip = rest ? 'L2-1' : 'L4.8-11.2';
  line('M-8-10.4' + tip, OUT, 2.6); line('M-8-10.4' + tip, WOOD_LT, 1.6);        // varais
  heap(type, -25.4, -8.6, -15.4, n);
  part('M-27.4-16.4L-6.6-16.4L-7.8-8L-26-8Z', WOOD_LT, () => {
    fill('M-29-10.8L-5-10.8L-5-6L-29-6Z', WOOD); line('M-28-13.6L-6-13.6', '#5a3b22', 0.7);
    if (near) line('M-21.6-16L-21.4-8M-12.4-16L-12.6-8', '#5a3b22', 0.6);
  });
  part('M-22-16.8L-13-16.8L-13.4-10.4L-15.4-11.6L-17.5-10.2L-19.6-11.6L-21.6-10.4Z', color, () => line('M-23-15.2L-12-15.2', '#ece2c8', 1), 0.8);   // pano do time
  for (const x of [-27, -7]) { stick(x, -8.4, x, -18, 1.7, WOOD); dot(x, -18, 1.1, STEEL_DK); }
  wheel(-17, -6.4, 6.6, turn);
}
// ---------- Egito: Canga com cestos (nível 1) e Burro com alforjes (nível 2), no lugar do Carrinho e da Carroça ----------
const REED = '#c9a15c', REED_D = '#8a6a32';
function hamper(x, y, color, type, n) {   // cesto de junco; `y` = boca do cesto
  if (n) at(x, y - 0.4, 0, () => { ctx.scale(0.72, 0.72); heap(type, -5.6, 5.6, 0, n); });
  part(`M${x - 4.6} ${y}L${x + 4.6} ${y}L${x + 3.2} ${y + 5.2}C${x + 1.4} ${y + 6} ${x - 1.4} ${y + 6} ${x - 3.2} ${y + 5.2}Z`, REED, () => { for (const h of [2.4, 4.2]) line(`M${x - 5} ${y + h}L${x + 5} ${y + h}`, REED_D, 0.6); line(`M${x - 5} ${y + 0.9}L${x + 5} ${y + 0.9}`, color, 1.5); }, 0.9);
}
// no ombro quando anda; parado ou lutando, fica no chão atrás dele
function yoke(type, color, n, k, rest, skin, hip) {
  const a = Math.ceil(n / 2), b = Math.floor(n / 2);
  if (rest) {   // na luta, pousada inteira atrás dele: a vara deitada sobre os dois cestos, amarrada neles
    hamper(-24, -5.8, color, type, a); hamper(-11, -5.8, color, type, b);
    line('M-29-6.4L-6-6.4', OUT, 3); line('M-29-6.4L-6-6.4', WOOD_LT, 1.8);
    for (const x of [-24, -11]) for (const dx of [-3, 3]) line(`M${x + dx} -7.4L${x + dx} -5.2`, '#ece2c8', 1);
    return;
  }
  // a vara vai nos ombros (`hip` = altura do quadril naquele passo); os cestos pendem na altura do joelho
  const top = hip - 7.2, y = -8.2 + [0, 0.5, 0, -0.5][k];
  for (const [x, m] of [[-13, b], [13, a]]) {
    hamper(x, y, color, type, m);
    for (const dx of [-4.4, 4.4]) { const d = `M${x} ${top}L${x + dx} ${y}`; line(d, OUT, 1.9); line(d, '#ece2c8', 0.9); }
  }
  const pole = `M-14.4 ${top - 0.6}C-8 ${top + 0.6} 8 ${top + 0.6} 14.4 ${top - 0.6}`;
  line(pole, OUT, 3); line(pole, WOOD_LT, 1.8);
  grip(4.6, top + 0.3, skin); grip(7.2, top + 0.2, skin);
}
function packDonkey(type, color, n, k, rest, team) {
  const walking = !rest, s = 0.8, x = rest ? -27 : -25;
  if (walking) { line(`M${x + 14} -14.6C${x + 17} -8 -9 -4-4.6-2.4`, OUT, 2); line(`M${x + 14} -14.6C${x + 17} -8 -9 -4-4.6-2.4`, '#d3bd8e', 0.9); }
  at(x, 0, 0, () => {
    ctx.scale(s, s);
    drawNileDonkey({ walking, phase: k / 4 * TAU, state: 'tame', team, id: 0, hitFlash: 0, x: 0, y: 0 }, null, {
      body() {
        heap(type, -10, 5, -20.4, n);
        part('M-8-20.4C-4-19.4 0-19.6 3.6-20.4C4.6-17 4.4-14 3-11.4C-1-10.6-5-10.8-8.4-11.8C-9-14.6-8.8-17.6-8-20.4Z', color, () => line('M-10-13.4L5-13', '#ece2c8', 1), 0.9);
        line('M-6-19.6L-5-14M1-19.6L0-14', OUT, 1.6); line('M-6-19.6L-5-14M1-19.6L0-14', '#d3bd8e', 0.7);
        part('M-8.6-15.4L3.6-15.4L1.8-7.8C-.6-6.8-4.6-6.8-6.8-7.8Z', REED, () => { for (const h of [-12.8, -10.4]) line(`M-10 ${h}L5 ${h}`, REED_D, 0.7); line('M-10-14.4L5-14.4', REED_D, 1.2); }, 0.9);
        line('M8.6-20.6C10-18 10-15 8.6-12.4', color, 1.3);
      },
    });
  });
}
function paintHaul(u, sx, sy, front) {
  const cart = u.haul ? u.haul === 'cart' : cityOn(u.team, 'cart');
  const egypt = !u.haulOld && (u.civ ?? G.civ?.[u.team]) === 'egypt';
  if (cart === front) return;   // canga (como o carrinho) por cima; burro (como a carroça) por trás
  const cap = CARRY_CAPACITY + (cityOn(u.team, 'wheelbarrow') ? WHEELBARROW.carry : 0) + (cart ? WHEELBARROW.carry : 0);
  const n = Math.max(1, Math.min(4, Math.round(u.carry / cap * 4))), z = cam.zoom, hit = strikes(u), rest = hit || rests(u);
  const k = u.walking && !rest ? Math.floor(frac(G.time * 9 * SPOKES / TAU + u.id * 0.16) * 4) : 0, turn = k / 4 * TAU / SPOKES;
  // parado, o veículo fica um pouco afastado; na luta o Carrinho fica para trás, para não tampar a lança
  const dx = cart ? (rest ? -2 : 0) : hit ? -26 : rest ? 3 : 0;
  if (egypt) {
    const step = rest || !u.walking ? 0 : Math.floor(frac(G.time * 2.07 + u.id * 0.16) * 4), still = rest || !u.walking, team = TEAM_COLORS[u.team];
    const paint = () => { near = z >= 0.7; ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); if (cart) packDonkey(u.carryType, team, n, step, still, u.team); else yoke(u.carryType, team, n, step, hit, EGYPT_PEOPLE.skin, stride(u).y); ctx.restore(); };
    if (!style.cache || ctx.canvas !== canvas) return paint();
    const box = cart ? [40, 34, 2, 4] : hit ? [32, 18, 0, 4] : [20, 24, 20, 4];
    return drawCached(['haul-eg', cart ? 'd' : 'y', u.team, u.carryType, n, step, hit ? 1 : 0, rest ? 1 : 0, still ? 1 : 0, z >= 0.7 ? 1 : 0].join('|'), '', [sx, sy], box, paint, undefined, false, true);
  }
  const figure = () => { near = z >= 0.7; ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); ctx.translate(dx, 0); if (u.haulOld) drawHaulAntigo(u, front, cart); else if (cart) wagon(u.carryType, TEAM_COLORS[u.team], n, turn, rest); else barrow(u.carryType, TEAM_COLORS[u.team], n, turn); ctx.restore(); };
  if (!style.cache || ctx.canvas !== canvas) return figure();
  const box = cart ? [32, 30, 7, 3] : [Math.max(2, 2 - dx), 26, Math.max(2, 24 + dx), 3];
  drawCached(['haul', cart ? 'c' : 'b', u.team, u.carryType, n, k, rest ? 1 : 0, u.haulOld ? 1 : 0, dx, z >= 0.7 ? 1 : 0].join('|'), '', [sx, sy], box, figure, undefined, false, true);
}

// ---------- cavalo ----------
export const HORSE = {
  reach: 3.6,
  hind: { x: -7.6, y: -13, foot: -0.6, up: 6.6, low: 7.2, w0: 2.9, w1: 1.2, w2: 0.9, toe: 0.7, casco: true },
  fore: { x: 6.4, y: -12.4, foot: 0.3, up: 6, low: 6.9, w0: 2.1, w1: 1.15, w2: 0.9, toe: 0.7, casco: true },
  trunk: 'M-11.4-14.4C-11.4-17.6-8.6-18.8-5.4-18.2C-2.6-17.6 0-17.2 2.8-17.6C5.4-18.4 8.2-18.8 9.8-17C11.4-15 11-11.6 9.4-9.8C7.4-8.2 4.6-8.4 2-8.6C-1.4-8.8-4-9.4-6-9.6C-8-8.6-10.4-9.2-11-11.2C-11.4-12.4-11.4-13.4-11.4-14.4Z',
  neck: 'M-4.4-1.2C-2.4-3.4-.6-7 1.2-9.8C2.4-11.4 4.6-11.2 6-9.6C6.8-7.6 6.6-5.4 6-3C5.4-.6 4.6 2.2 2.8 4.4C.2 5.4-4 2.6-4.4-1.2Z',
  mane: 'M3.4-11.4C1-11.6-.6-9.4-2-6.8C-3-4.8-4.4-3-6.2-1.8C-5.2-1-4.4-1.2-3.6-1.6L-3.2.4C-2-.6-1.4-1.6-.8-2.8L.2-1.2C1-3.4 1.4-5.2 2.2-7C2.8-8.4 3.8-9.8 4.6-10.6Z',
  head: 'M-2.8-1.4C-2-3.6.6-3.8 2.4-2.6C4.4-1.2 6.6 1 8.4 3C9.3 4.2 8.8 6 7.4 6.3C6 6.5 5 5.8 4 4.9C2.4 4 .4 3.9-1.2 2.9C-2.8 1.9-3.3.2-2.8-1.4Z',
  ear: 'M-1.2-2.6C-1.6-4.4-1.2-5.8-.2-6.9C.8-5.6 1.2-4.2.8-2.6Z',
  tail: 'M-10.4-16.8C-13.4-17.4-15.4-14.4-15.4-10.8C-15.4-8-16.2-6-17.2-4.6C-14.4-4.4-12.4-6.4-11.8-9C-11.4-11.2-11.2-13-10-14.2Z',
};
export const HORSE_C = {
  cavalry: { body: '#93602f', light: '#bd8549', belly: '#6d4522', leg: '#7a4e28', farLeg: '#4a2f1a', hoof: '#1d130d', mane: '#33211a' },       // castanho
  scout: { body: '#c89c5e', light: '#e4c088', belly: '#a27a45', leg: '#ad8450', farLeg: '#6d5230', hoof: '#2a1c12', mane: '#f0e2c0' },          // baio claro, crina branca
  horsearcher: { body: '#b5713a', light: '#dc9a5a', belly: '#8a5228', leg: '#9b5f30', farLeg: '#5f3a1e', hoof: '#21150e', mane: '#6d3a1c' },   // alazão
  roper: { body: '#b9a37e', light: '#ded0ac', belly: '#94805c', leg: '#8f7a55', farLeg: '#55472f', hoof: '#241a10', mane: '#2b211a' },         // baio amarelo, crina escura
  lancer: { body: '#4b3529', light: '#71523f', belly: '#33231a', leg: '#3f2c22', farLeg: '#251811', hoof: '#120b07', mane: '#16100d' },         // murzelo
  royalknight: { body: '#e4ded2', light: '#ffffff', belly: '#b9b1a2', leg: '#cfc7b8', farLeg: '#8d8577', hoof: '#3a322a', mane: '#f8f4ea' },    // branco
};
const CLOTH_LONG = 'M-8.6-18C-4-17.2 3-17.2 6.4-18.2C7.6-14 7.6-9 6.6-4.6C2.4-3.4-5-3.4-9.2-4.8C-10-9.4-9.6-14-8.6-18Z', CLOTH_SMALL = 'M-5.6-18.4C-2.6-17.6 1.6-17.4 4.6-18.4C5.2-16 5.2-13.6 4.8-11.4C1.6-10.4-3.4-10.6-6-11.6C-6.4-14-6.2-16.2-5.6-18.4Z';
const CLOTH = 'M-6.6-18.4C-3-17.6 2-17.4 5.6-18.4C6.4-15 6.4-11.4 5.8-7.6C2-6.6-4.2-6.8-7.2-7.8C-7.6-11.6-7.4-15.2-6.6-18.4Z';
export function horseGait(u) {
  const t = G.time * 2.55 + u.id * 0.16, run = u.walking, ph = [0, 0.5, 0.1, 0.6];
  return { t, run, y: run ? -0.8 - Math.sin(t * TAU) * 1.2 : 0, tilt: run ? Math.cos(t * TAU) * 0.055 : 0, feet: ph.map((p, i) => run ? paw(t + p, 7, 4.4, 0.42) : [[0.9, -0.6, -0.6, 0.5][i], 0]) };
}
export function horseLegs(g, C, far) {
  for (const out of [OUT, null]) for (const i of far ? [0, 1] : [2, 3]) {
    const L = i % 2 ? HORSE.fore : HORSE.hind, o = far ? 1.7 : 0, [fx, fy] = g.feet[i];
    leg(L.x + o, L.y + g.y, L.x + o + L.foot + fx, fy - (far ? 1.1 : 0), i % 2 ? -1 : 1, L, far ? C.farLeg : C.leg, C.hoof, out);
  }
}
// a coxa de perto sai do tronco: sem o contorno do corpo cortando a pata. `sombras` = as mesmas do tronco
export function coxas(g, C, sombras) {
  ctx.save(); ctx.rotate(-g.tilt); ctx.translate(0, -g.y);
  const T = new Path2D(HORSE.trunk), m = new DOMMatrix().translate(0, g.y).rotate(g.tilt * 180 / Math.PI), fora = new Path2D(), dentro = new Path2D();
  fora.rect(-60, -60, 120, 120); fora.addPath(T, m); dentro.addPath(T, m);
  const pata = (i, out) => { const L = i % 2 ? HORSE.fore : HORSE.hind, [fx, fy] = g.feet[i]; leg(L.x, L.y + g.y, L.x + L.foot + fx, fy, i % 2 ? -1 : 1, L, C.leg, C.hoof, out); };
  ctx.save(); ctx.clip(fora, 'evenodd'); pata(2, OUT); pata(3, OUT); ctx.restore();
  pata(2); pata(3);
  ctx.clip(dentro);
  for (const i of [2, 3]) { ctx.save(); pata(i, 'forma'); ctx.clip(); at(0, g.y, g.tilt, () => { fill(HORSE.trunk, C.body); clipped(HORSE.trunk, sombras); }); ctx.restore(); }
  ctx.restore();
}
function drawRider(u, color, era) {
  const type = u.type, royal = type === 'royalknight', scout = type === 'scout', bowman = type === 'horsearcher', roper = type === 'roper', lance = royal || type === 'lancer';
  const C = HORSE_C[type], S = HORSE, g = horseGait(u), b = blow(u), tier = royal ? 1 : type === 'cavalry' ? tierOf(u) : 0, gold = royal || era >= 5, plate = royal || (era >= 4 && !scout && !bowman);
  const r5 = medV(u, era) && (type === 'cavalry' || type === 'lancer' || type === 'horsearcher');
  const sc1 = scout && era <= 1, sc4 = scout && era === 4, sc5 = scout && era >= 5;
  const barde = royal ? '#e2b647' : STEEL, bardeHi = royal ? '#fbe29a' : EDGE, bardeDk = royal ? '#9c7420' : STEEL_DK;
  ellipse(0, 0, 13, 4.4, 'rgba(0,0,0,.22)');
  const nod = g.run ? 0.26 + Math.sin(g.t * TAU) * 0.09 : Math.sin(G.time * 1.9 + u.id) * 0.04;
  const neck = fn => at(8, -15.6, nod, fn), head = fn => neck(() => at(4, -9.4, g.run ? -0.12 : 0.1, fn));
  horseLegs(g, C, true);
  at(0, g.y, g.tilt, () => at(-10, -16, g.run ? 0.5 + Math.sin(g.t * TAU) * 0.18 : Math.sin(G.time * 1.9 + u.id + 1) * 0.07, () => { ctx.translate(10, 16); part(S.tail, C.mane); }));
  horseLegs(g, C, false);
  at(0, g.y, g.tilt, () => {
    neck(() => line(S.neck, OUT, 0.95));
    part(S.trunk, C.body, () => { ellipse(0, -8.2, 11, 2.4, C.belly); ellipse(-7, -17.6, 5, 2, C.light); ellipse(8, -17, 3, 1.8, C.light); });
    coxas(g, C, () => { ellipse(0, -8.2, 11, 2.4, C.belly); ellipse(-7, -17.6, 5, 2, C.light); ellipse(8, -17, 3, 1.8, C.light); });
    neck(() => {
      fill(S.neck, C.body); clipped(S.neck, () => { ellipse(5.8, -3, 1.5, 7, C.light); });
      if (tier) { part('M-2.8-2C-1-4.4.4-7.4 1.8-9.6L6.4-8.4C6.6-5 5.6-.4 3.4 3.4C.6 3.4-2 1-2.8-2Z', barde, () => { ellipse(5.6, -3, 1.6, 7, bardeHi); line('M-3-1.6L6 1.4M-1.2-4.2L7-1.8M.4-7L7.4-5', bardeDk, 0.8); }); if (gold) line('M-2.4-1.4C-1 1 1.4 2.8 3.4 3', GOLD, 0.8); }
    });
    head(() => {
      part(S.ear, C.body);
      part(S.head, C.body, () => { ellipse(1.4, -2.4, 3.6, 1.1, C.light); ellipse(7.6, 5, 2, 1.8, C.belly); });
      if (tier) part('M-1.6-2.8C.4-4 2.2-3 3.4-1.8L7.6 2.2L6.4 3.2C4 2 1.4 1-.6.6Z', barde, () => line('M0-2L6.6 2.6', bardeHi, 0.9), 0.8);
      if (royal) part('M-.6-3.4C-1.8-6.6-.6-9.4 1.8-10.6C2.6-8 2-5.4.8-3.4Z', color);
      dot(1.9, -0.5, 0.75, '#140c08'); dot(1.7, -0.75, 0.22, '#fff'); dot(7.7, 4, 0.4, '#1c110b');
      line('M4.6-1L3.4 4.4M-1.6 1.8L4.2 2.6', OUT, 0.75); if (near) line('M3.9 3.2C1-.2-2 6-6 8', '#4a2f1a', 0.6);   // cabresto e rédea
    });
    neck(() => part(S.mane, C.mane, null, 0.7));
    // manta do time
    const hem = royal ? 'M-9.6-6C-5-4.6 2.4-4.6 7-5.8' : scout ? 'M-6.4-12.6C-3-11.6 1.6-11.4 5-12.4' : 'M-7.6-9C-4-8 2-7.8 6.2-8.8';
    if (r5) {   // V: caparazão comprido cobrindo a garupa, com barra recortada de ouro
      part('M-12.6-15.4C-12.4-19 -9-20.4-5-19.6L5-18.4C7.4-18.8 9.6-17.8 10.6-15.6L10.4-4.4L7.6-6.2L5-3.8L2-6L-1-3.8L-4-6L-7-3.8L-10-6L-13.4-3.6C-13.8-8 -13.6-12 -12.6-15.4Z', bowman ? TEAM_COLORS_DARK[u.team] : color, () => { ellipse(-7, -15, 3.4, 4, tint(color, 1.25)); ellipse(8.6, -10, 1.6, 7, tint(color, .7)); line('M10.2-5.8L7.6-7.6L5-5.2L2-7.4L-1-5.2L-4-7.4L-7-5.2L-10-7.4L-13.2-5.2', GOLD, 1.5); if (lance) for (const x of [-9, -3, 6.4]) { line(`M${x} -13.4V-9M${x - 2} -11.2H${x + 2}`, '#f1ead8', 1.2); } else for (const x of [-9.4, -5, -.6, 3.8, 8]) dot(x, -10, .9, GOLD); }, 1);
    } else if (!sc1) part(royal ? CLOTH_LONG : scout ? CLOTH_SMALL : CLOTH, color, () => { ellipse(-4, -15, 3, 4, tint(color, 1.25)); ellipse(5.8, -11, 1.8, 7, tint(color, 0.7)); line(hem, gold ? GOLD : '#ece2c8', royal ? 1.8 : 1.1); if (royal) for (const [x, y] of [[-6, -9], [5, -9], [-6.6, -14]]) dot(x, y, 0.9, GOLD); });
    if (tier) part('M5-17.6C7.4-18.8 10-18 10.8-16C11.4-13.2 10.8-10.8 9.4-9C7.6-8 6-8.2 5-8.8C5.8-11.6 5.8-14.6 5-17.6Z', barde, () => { ellipse(9.8, -15, 1.4, 3, bardeHi); line('M5-13.6L11-14.4M5-10.8L11-11.6', bardeDk, 0.7); });
    if (r5) head(() => { part('M-1.6-2.8C.4-4.4 2.6-3.2 3.8-1.8L8 2.6L6.6 3.8C4.2 2.4 1.4 1.4-.6.8Z', STEEL, () => line('M0-2L7 3', EDGE, .9), .9); part('M.8-3.2C-1.6-6 -1.4-10 1-11.6C1.2-9.6 2-9 3-9C3-11 4.4-12 6-11.6C4.6-10.2 4.6-8.4 5-7.4C3.8-7.6 3-5.6 2.6-3.4Z', lance ? '#f3ead2' : color, null, .9); line('M.6-3.2L3.2-3', GOLD, 1.3); dot(1.9, -.5, .75, '#140c08'); });
    part('M-5.4-18.6C-5.6-20.4-4.8-21-4-20.6C-2-19 1.6-19 3-20.4C3.8-20.8 4.4-20 4-18.6C1.4-17.2-3-17.2-5.4-18.6Z', LEATHER);   // sela
    if (sc4) at(-7.4, -18.4, -0.15, () => { part('M-3.6-2.2C-1-3.4 2-3.2 3.4-1.8C3.6 0 3 1.6 1.8 2.2C-.6 2.6-2.8 2.2-3.8.8Z', '#a9825a', () => ellipse(0, 1, 3.6, 1, '#7a5432')); line('M-1.4-3L-1.4 2.4M1.2-2.8L1.2 2.4', color, 1.2); });   // rolo de viagem
    // cavaleiro: perna no estribo e tronco
    const hipY = -19 - (g.run ? Math.max(0, Math.sin(g.t * TAU + 1)) * 0.7 : 0), light = (scout && !sc5) || roper || (bowman && era <= 3);
    const sleeve = plate ? STEEL : sc1 ? SKIN : sc5 ? MAIL : scout ? '#d9c79c' : light ? '#d9c79c' : MAIL, glove = plate ? STEEL : LEATHER, legC = plate ? STEEL_DK : light ? pants : '#5f5a55', bootC = plate ? '#5d646c' : BOOT, RL = { ...LEG_N, up: 5.6, low: 6, bota: true };
    leg(-0.6, hipY + 0.6, 2.8, -8.4, -1, RL, legC, bootC, OUT); leg(-0.6, hipY + 0.6, 2.8, -8.4, -1, RL, legC, bootC);
    const couch = lance && (u.charged || b.v > 0);
    at(-0.4, hipY, (g.run ? 0.12 : 0) + (couch ? 0.12 : 0) + (bowman ? 0 : b.v * 0.16), () => {
      ctx.scale(0.95, 0.95);
      const cabeca = () => at(0.9, -13, 0, () => {
        if (sc1) {   // sem capuz: cabelo solto e tira do time
          face(); part('M-3.4-.6C-4-4.4-1.4-6 1-5.8C3.2-5.6 4.2-4 3.8-2.2C2-3 .2-2.6-.8-1.6C-1.6-.6-2 1.4-3 2.6C-3.6 1.6-3.4.6-3.4-.6Z', '#6b4a2c', () => ellipse(-.6, -4.6, 2.4, .9, '#8d6b4b'));
          line('M-3.4-2.6C-1-3.8 1.6-3.8 3.8-3', OUT, 2); line('M-3.4-2.6C-1-3.8 1.6-3.8 3.8-3', color, 1.2); return;
        }
        if (scout && era === 2) {   // gorro de couro com aba do time, sem capuz
          face(); fill(HAIRD, HAIR);
          part('M-3.4-1.8C-3.6-5.6-1-7.2 1.2-7C3.4-6.8 4.4-4.8 4-2.4Z', '#8a5c38', () => ellipse(-.6, -5.4, 2.4, 1.2, '#b07c50'));
          part('M-3.8-2.4C-1-4.2 2.4-4.4 5.8-2.6L4.4-1.2C2-2.4-1-2.2-3.6-.8Z', color, null, .9); return;
        }
        if (sc4) {   // chapéu de aba larga com pena do time
          face(); fill(HAIRD, HAIR);
          part('M-1.6-4.6C-3.6-8.6-6.4-9.8-9.4-9C-7-7.8-5.6-6-4.4-3.4Z', color, null, .9);
          part('M-3-2.6C-3-5.8-1-7.2 1-7C3-6.8 4-5.2 3.8-2.6Z', '#7a5432', () => ellipse(-.6, -5.8, 2.4, 1.1, '#9a7248'));
          part('M-6.8-1.4C-4.6-3.6 4.6-4 7.4-2C5-.6-4-.2-6.8-1.4Z', '#8a6440', () => ellipse(1, -.8, 6, .8, '#5c3f26')); line('M-3-3.2C-1-2.6 2-2.7 3.8-3.2', color, 1.3); return;
        }
        if (sc5) {   // chapéu de ferro com penacho alto
          face(); fill(HAIRD, HAIR);
          part('M-.6-6C-2.6-10.8-6.6-11.8-9.6-9C-7-9.2-5.4-8.2-4.4-6.6C-6-6.6-7.6-5.4-8.4-3.4C-6-4.2-3.4-4-1.8-3.4Z', color, () => ellipse(-4.4, -8.6, 2.2, 1, tint(color, 1.3)), .9);
          part('M-3.2-2.4C-3.2-5.6-1-7.2.8-7.1C2.8-7 4.2-5.4 4.1-2.4Z', STEEL, () => { ellipse(3.2, -4, 1.6, 3, STEEL_DK); ellipse(-1.2, -5.2, 1, 1.3, EDGE); });
          part('M-6.2-.8C-4.4-3.4 4.4-3.6 6.8-1.2C4.6 0-4 .2-6.2-.8Z', STEEL, () => ellipse(.6, -.3, 6, .8, STEEL_DK));
          line('M-3.2-2.9C-1-2.2 2-2.3 4-2.9', GOLD, 1.3); return;
        }
        if (r5) { HATS[lance && !u.fr ? 'horned' : bowman ? 'sallet' : 'armet'](color, true); if (lance) part('M.4-7C-1.6-11 .4-15.4 3.6-16.4C2.6-14.4 3.4-12.8 5-13C4.4-11.2 3.4-9 2.6-7Z', color, null, .9); return; }
        HATS[royal ? 'crest' : scout ? 'hood' : bowman ? (era <= 3 ? 'hood' : 'kettle') : era <= 3 ? 'coif' : 'helm'](scout ? color : bowman ? TEAM_COLORS_DARK[u.team] : color, gold);
      });
      const body = () => { torso(plate ? 'plateR' : light ? 'leatherR' : 'mailR', u.team, color, era); cabeca(); };
      const sobre = (gola = true) => sobreOmbro(-2.6, -7.6, () => { if (gola && light && !plate) golaR(color); cabeca(); });   // gola e capuz por cima do braço
      if (bowman) {
        const fight = u.state === 'attack' && !g.run, shot = u.attackAnim > 0, pull = fight && !shot ? ease(clamp(1.15 - u.cooldown / UNITS.horsearcher.cd)) : 0, aim = fight || shot, bx = aim ? 9.4 : 6.6, by = aim ? -9 : -4.6, nx = lerp(bx - 1.7, 1.6, pull);
        at(-4.4, -4.6, -0.42, () => { line('M-1-6.4L-1.4-9.4M.4-6.4L.4-9.8M1.4-6.4L2-9', '#f1ead8', 0.9); part('M-1.7-6.6L1.9-6.6L1.5 3.6L-1.3 3.6Z', LEATHER); });
        if (r5) mantleV(color, g.run ? 3.4 : .6, -3.4);
        arm(3.2, -7.8, bx, by, 0.7, tint(sleeve, 0.78), SKIN); body(); if (r5) { tassets(); pauldron(5); }
        if (aim) arm(-2.4, -7.6, shot ? -1.6 : nx - 0.4, shot ? -9.6 : by, 1, sleeve, SKIN); else arm(-2.6, -7.6, 1.6, -1.8, 1, sleeve, SKIN);
        sobre(!aim); if (shot) grip(-1.6, -9.6, SKIN); if (!aim) grip(1.6, -1.8, SKIN);
        at(bx, by, aim ? 0 : 0.4, () => bow(8.4, pull, aim ? [nx - bx, 0] : [-1.6, 0])); dot(bx, by, 1.4, OUT); dot(bx, by, 1.05, LEATHER);
        if (pull > 0.1) { stick(nx, by, nx + 10.4, by, 0.5, '#d8c08a'); at(nx, by, 0, () => part('M10.4-1.2L13.4 0L10.4 1.2Z', STEEL, null, 0.7)); grip(nx - 0.4, by, SKIN); }
        return;
      }
      if (roper) {   // Laçador: gorro de pele, corda enrolada na mão de perto e o laço girando antes de lançar
        const fight = u.state === 'attack' && !g.run, shot = u.attackAnim > 0, spin = fight && !shot && u.cooldown < UNITS.roper.cd * 0.6;
        if (era >= 4) part(era >= 5 ? 'M-2.6-9.8C-7-8.6-11.4-5-15 1.4L-12 .6L-10.6 3.4L-7.8 .8L-5 2.2C-4-1.6-2.6-6 .4-9.6Z' : 'M-2.6-9.6C-6-8.4-8.4-5.6-9.8-1.4L-7.6-2L-6.2 0L-4-1.6C-3-4.4-1.8-7 .4-9.4Z', era >= 5 ? color : '#8a5c38', () => { if (era >= 5) line('M-14.4 .9L-12 0L-10.4 2.6L-7.8 0L-5.2 1.4', GOLD, 1.2); });   // capa
        arm(3.4, -7.8, 6.6, -3, 1, tint(sleeve, 0.75), glove);
        torso('leatherR', u.team, color, era);
        const gorro = () => at(0.9, -13, 0, () => { face();
          if (era <= 2) {   // II: cabelo solto e tira do time
            part('M-3.6-.6C-4.2-4.6-1.4-6.4 1.2-6.2C3.6-6 4.6-4.2 4.2-2.2C2.2-3 .2-2.6-.8-1.4C-1.8-.4-2.2 2-3.6 3.4C-4.2 2-3.6.8-3.6-.6Z', '#3f2a1a', () => ellipse(-.4, -5, 2.4, .9, '#6b4a2c'));
            line('M-3.6-2.8C-1-4.2 2-4.2 4.2-3.2', OUT, 2.2); line('M-3.6-2.8C-1-4.2 2-4.2 4.2-3.2', color, 1.4); return;
          }
          fill(HAIRD, HAIR);
          if (era === 4) {   // IV: chapéu de couro de aba larga
            part('M-2.4-4.4C-4.6-8.4-7.4-9.4-10-8.4C-7.8-7.4-6.4-5.6-5-3Z', color, null, .9);
            part('M-3-2.6C-3.2-6.4-1-8.2 1.2-8C3.4-7.8 4.4-5.8 4-2.6Z', '#6d4a30', () => ellipse(-.4, -6.4, 2.2, 1.2, '#8d6b4b'));
            part('M-7.4-1.2C-5-3.8 5-4.2 8-2C5.4-.4-4.6 0-7.4-1.2Z', '#7a5432', () => ellipse(1, -.8, 6.4, .8, '#543820')); line('M-3-3.4C-1-2.8 2-2.9 3.8-3.4', color, 1.4); return;
          }
          if (era >= 5) {   // V: chapéu escuro com três plumas e broche
            part('M-1.6-5.4C-4.4-10.8-8.8-11.4-11.4-8C-9-8.4-7.4-7.4-6.2-5.6C-5-4.4-3.8-4.2-2.6-4.4Z', color, null, .9);
            part('M-.6-6C-1.8-11.4-5.4-13.4-8.4-12.2C-6-11.4-4.6-10-3.8-8.2C-3.2-6.8-2-6-.6-6Z', '#f3ead2', null, .9);
            part('M.8-6.2C.6-11 2.6-13.8 5.6-13.8C4-11.8 3.4-9.4 3.6-6Z', color, null, .9);
            part('M-3.4-2.6C-3.4-6.2-1-7.8 1.2-7.6C3.6-7.4 4.6-5.4 4.2-2.6Z', '#2f2a35', () => ellipse(-.4, -6, 2.4, 1.2, '#554c60'));
            part('M-6.6-1.6C-4.4-3.8 4.6-4.2 7.2-2.2C5-.8-4-.4-6.6-1.6Z', '#2f2a35', null, .9); line('M-3.2-3.6C-1-3 2-3.1 4-3.6', GOLD, 1.5); dot(1.6, -4.6, 1.2, GOLD); return;
          }
          part('M-3.6-2.2C-3.6-6.4-1-7.6 1-7.4C3.6-7.2 4.6-5 4.4-2.6C2-4-1-4-3.6-2.2Z', '#8a6440', () => ellipse(1, -6.4, 3, 1.2, '#b58c5c')); part('M-4.4-2.6C-2-4.4 2.4-4.6 5-3C4.6-1.8 3.8-1.6 3-2C1-2.8-1.6-2.6-3.4-1C-4.2-1.2-4.6-1.8-4.4-2.6Z', '#d8c4a0'); part('M-2.4-6.8C-4-9.8-6-10.4-8-10C-6.6-8.4-5.6-6.2-3.6-5Z', color, null, 0.8); });
        gorro();
        const hx = shot ? 8.4 : spin ? -2.4 : -4.6, hy = shot ? -8 : spin ? -14 : -3.2;
        arm(-2.6, -7.6, hx, hy, spin ? -1 : 1, sleeve, glove);
        sobreOmbro(-2.6, -7.6, () => { if (!shot) golaR(color); gorro(); }); grip(hx, hy, glove);   // braço esticado passa na frente da gola
        const rope = (d, w = 1) => { line(d, OUT, 1.5 + w); line(d, '#e2c68c', w); };
        if (spin) rope(`M${hx} ${hy}L-2-20C-12-20-13-27-3-27C8-27 9-20-2-20`, 1.1);
        else if (!shot) rope(`M${hx - 2.6} ${hy + 1}a3 3.6 0 1 0 6 0a3 3.6 0 1 0 -6 0M${hx - 1.6} ${hy + 1.4}a2 2.6 0 1 0 4 0`);
        return;
      }
      if (r5) mantleV(bowman ? color : lance ? '#f3ead2' : color, g.run ? 3.4 : .6, -3.4);
      if (sc4 || sc5) part(sc5 ? 'M-2.6-9.8C-7-8.6-11.4-5-15.6 1.4L-12.4.6L-11 3.4L-8 .8L-5 2.2C-4-1.6-2.6-6 .4-9.6Z' : 'M-2.6-9.6C-6-8.4-8.4-5.6-9.8-1.4L-7.6-2L-6.2 0L-4-1.6C-3-4.4-1.8-7 .4-9.4Z', sc5 ? color : tint(color, 0.85), () => { ellipse(sc5 ? -8 : -5.6, -3.4, 1.4, 5, tint(color, 0.7)); if (sc5) line('M-15 .9L-12.4 0L-11 2.6L-8 0L-5.2 1.4', GOLD, 1.2); });   // capa ao vento
      arm(3.4, -7.8, 6.6, -3, 1, tint(sleeve, 0.75), glove);
      body();
      if (sc4) at(-1, -2.4, 0.4, () => { part('M-4.4-.6C-2 2 2 2.2 4.4-.4L3.8-2C1.6-.2-1.4-.2-3.6-1.8Z', '#efe6d0', () => line('M2.4-1.2L3 .8', GOLD, 1.2), .9); });   // trompa de chifre
      if (lance || scout) {   // lança: em pé; baixa quando a carga está pronta ou no golpe
        const v = b.v, low = couch || v !== 0, hx = low ? 0.6 + Math.max(0, v) * 4 + Math.min(0, v) * 3 : -4.8, hy = low ? -4.6 : -3.4;
        if (lance) at(5.8, -4.6, 0, () => { const k = royal ? 0.82 : 0.68; ctx.scale(k, k); shield('heater', color, gold ? 5 : 4); });
        arm(-2.6, -7.6, hx, hy, 1, sleeve, glove);
        sobre(); if (plate) pauldron(gold ? 5 : era);
        at(hx, hy, low ? 1.5 : -0.06, () => {
          if (sc1) { stick(0, 9, 0, -22, 1.3, WOOD_LT); part('M-1.5-21.4L0-27L1.5-21.4Z', '#8d8a86', null, .8); line('M-1.2-20.6L1.2-21.6M-1.2-21.6L1.2-20.6', LEATHER, .9); return; }
          if (sc5) { ctx.scale(0.8, 0.8); spear(0, color); part('M.6-22L13-19.6L9-17.4L13-14.8L.6-13Z', color, () => line('M1-17.4L9-17.4', GOLD, 1.3)); dot(0, -13, 1.3, GOLD); return; }
          if (scout) { ctx.scale(0.8, 0.8); spear(0, color); if (era >= 3) part('M.6-19L8-17.6L6-16L8-14.2L.6-14Z', color); return; }
          if (r5) { stick(0, 10, 0, -29, 1.7, '#efe6d0'); line('M-.8 8L.8 4M-.8 0L.8-4M-.8-8L.8-12M-.8-16L.8-20', color, 1.1); part('M-3.4-1L0-5L3.4-1L1.4 1.6L-1.4 1.6Z', GOLD); part('M-2-28.6L0-36L2-28.6Z', STEEL); part('M.8-28L15-26.4L9.6-23.8L15-21L.8-19.4Z', color, () => { line('M1-23.8L9-23.8', GOLD, 1.6); line('M4-27V-20.4', '#f1ead8', 1.2); }); return; }
          stick(0, 10, 0, -29, 1.5, royal ? '#efe6d0' : WOOD_LT); if (royal) line('M-.7 8L.7 4M-.7 0L.7-4M-.7-8L.7-12M-.7-16L.7-20', color, 0.9);
          part('M-2.4-2.4L2.4-2.4L1 1L-1 1Z', gold ? GOLD : STEEL_DK);   // guarda-mão
          part('M-1.6-28.6L0-35L1.6-28.6Z', STEEL); part('M.6-27.6L10-25.8L7.6-23.6L10-21.2L.6-21Z', color, near && (() => line('M1-24.4L7-23.8', gold ? GOLD : '#ece2c8', 0.9)));
        });
        grip(hx, hy, glove); return;
      }
      const ang = b.v > 0 ? lerp(-0.6, 2, b.v) : lerp(-0.15, -1, -b.v), hx = b.v > 0 ? lerp(-4, 3.4, b.v) : -5, hy = b.v > 0 ? lerp(-12.6, -4.4, b.v) : lerp(-4.6, -12.4, -b.v);
      if (b.v > 0) at(-0.6, -7.4, 0, () => slash(b.p, 21, -1.75, 0.45));
      arm(-2.6, -7.6, hx, hy, 1, sleeve, glove);
      sobre(); if (plate) pauldron(era);
      at(hx, hy, ang, () => sword(1.15, gold)); grip(hx, hy, glove);
    });
  });
}

// ---------- besta e arcabuz ----------
function drawShooter(u, color, era) {
  const gun = u.type === 'arquebus', g = stride(u), tier = tierOf(u), cd = UNITS[u.type].cd, shot = u.attackAnim > 0, fight = u.state === 'attack' && !u.walking, aim = shot || (fight && u.cooldown < cd * 0.45), load = fight && !aim;
  const c3 = !gun && era <= 3 && !tier, c5 = !gun && medV(u, era);
  const armor = gun ? 'tunic' : c5 ? 'plate' : tier ? 'mail' : era >= 4 ? 'mail' : 'padded', sleeve = gun ? TEAM_COLORS_DARK[u.team] : armor === 'plate' ? STEEL : armor === 'mail' ? MAIL : '#cbb68c', kick = shot ? (u.attackAnim / 0.3) * 1.6 : 0;
  if (fight || shot) { g.f = [3, 0]; g.n = [-2.6, 0]; g.y += 0.5; }
  humanLeg(true, g, tint(pants, 0.7), tint(BOOT, 0.8)); humanLeg(false, g, pants, BOOT);
  at(-kick, g.y, aim ? 0.02 : load ? 0.16 : u.walking ? 0.05 : 0, () => {
    if (c5) at(-6.8, -3, .08, () => {   // V: pavês grande de topo em bico, pintado
      const d = 'M-4.6-8C-2.4-9.6-1-10.6 0-13C1-10.6 2.4-9.6 4.6-8L4.8 8.4C2 9.8-2 9.8-4.8 8.4Z';
      line(d, OUT, 2.6); line(d, GOLD, 1.6); fill(d, color); clipped(d, () => { ellipse(-3, -2, 1.6, 8, tint(color, 1.25)); ellipse(4.6, 0, 1.4, 9, tint(color, .7)); line('M0-12L0 9', GOLD, 2); line('M-5-5L5 5M5-5L-5 5', '#f1ead8', 1); }); dot(0, 0, 2.2, OUT); dot(0, 0, 1.6, GOLD);
    });
    else if (!gun && !c3) at(-5.4, -3.4, 0.1, () => {   // pavês nas costas: a marca do Besteiro de longe
      const d = 'M-3-8C-1.4-9.2 1.6-9.2 3-8L3.2 6.6C1.4 7.6-1.4 7.6-3.2 6.6Z', k = tier ? 1.16 : 1; ctx.scale(k, k);
      line(d, OUT, 2.2); line(d, tier ? GOLD : '#ece2c8', 1.3); fill(d, color); clipped(d, () => { ellipse(-2, -4, 1.4, 6, tint(color, 1.25)); line('M0-9L0 7M-4-2L4-2', tier ? GOLD : '#ece2c8', 1.1); });
    });
    const hx = aim ? 7.6 : load ? 5 : 5.4, hy = aim ? -8.6 : load ? -1.6 : -4.4, ang = aim ? 0 : load ? 0.75 : u.walking ? -0.5 : -0.62;
    arm(3.2, -7.8, hx, hy, 1, tint(sleeve, 0.78), gun ? SKIN : LEATHER);
    torso(armor, u.team, color, gun ? 5 : era);
    if (c3) { at(-3.6, 1.8, -.35, () => part('M-2-3L2-3L1.6 3.4L-1.6 3.4Z', LEATHER, () => line('M-1-3L-1-5.4M.6-3L1-5.6', '#e0cfa4', .9), .9)); }   // III: só a bolsa de virotes
    if (c5) tassets();
    if (gun) { line('M-3.4-8.4L3.8-1.6', OUT, 1.9); line('M-3.4-8.4L3.8-1.6', LEATHER, 1.2); if (near) for (const [x, y] of [[-1.8, -6], [0.2, -4.2], [2.2, -2.4]]) part(`M${x - 0.7} ${y}L${x + 0.7} ${y}L${x + 0.7} ${y + 2}L${x - 0.7} ${y + 2}Z`, '#d8c08a', null, 0.6); }   // bandoleira com cargas
    const cabeca = () => at(0.9, -13, aim ? 0.06 : 0, () => HATS[gun ? 'morion' : c5 ? 'sallet' : c3 ? 'leather' : tier ? 'bascinet' : 'kettle'](color, era >= 5));
    cabeca();
    const tx = aim ? 0.2 : load ? 1.2 : 1.4, ty = aim ? -7.6 : load ? -2.6 : -1.6, mao = gun ? SKIN : LEATHER;
    arm(-2.4, -7.6, tx, ty, 1, sleeve, mao);
    sobreOmbro(-2.4, -7.6, cabeca);
    if (c5) pauldron(5); else if (!gun && tier) pauldronL(STEEL);
    at(hx, hy, ang, () => {
      if (gun) {
        stick(-3, 0.2, 13, 0.2, 1.7, WOOD); part('M-9.4 2.6L-8.4-.4L-2-1L-2 1.4L-5.6 1.8Z', WOOD_LT); stick(-2, -1, 16.4, -1, 1.2, '#565c64'); line('M-1-1.4L15-1.4', '#9aa1a9', 0.5); part('M-2.4-1.4L-1.4-4L-.4-3.6L-.6-1.4Z', '#b98f45', null, 0.6);
        if (shot && u.attackAnim > 0.14) part('M17-1L20-4L20.6-2L25-1L20.6.2L20 2Z', '#ffd35a', () => ellipse(18.6, -1, 2, 1.2, '#fff6cf'));   // a fumaça é efeito (shots-art.js)
        else if (shot) { ctx.globalAlpha = 0.45; dot(20, -4, 3.2, '#eee'); dot(24, -6, 3.8, '#e4e4e4'); ctx.globalAlpha = 1; }
      } else {
        const ready = !shot && (!fight || aim), k = tier ? 1.18 : 1; ctx.scale(k, k);
        stick(-8.4, 0.4, 7.4, 0, 2, WOOD_LT); part('M-10 2.8L-9-.8L-6-.6L-6 1.6Z', WOOD);
        if (c5) { line('M-9.2 1.4a1.7 1.7 0 1 0 .2 0M-9.2 3L-11 4.6', OUT, 1.9); line('M-9.2 1.4a1.7 1.7 0 1 0 .2 0M-9.2 3L-11 4.6', GOLD, .9); line('M9-2.4C11.6-2.4 11.6 2.4 9 2.4', OUT, 2); line('M9-2.4C11.6-2.4 11.6 2.4 9 2.4', GOLD, 1); }   // manivela e estribo
        const c = `M4.4-7.4C7.2-4.6 7.6-2 7.4 0C7.6 2 7.2 4.6 4.4 7.4`; line(c, OUT, 2.5); line(c, tier ? STEEL : '#9aa1a9', 1.5);   // arco de aço
        line(ready ? 'M4.4-7.4L-1.6 0L4.4 7.4' : 'M4.4-7.4L4.4 7.4', '#f1ead8', 0.6);
        if (ready) { line('M-1.6-.8L10-.8', OUT, 1.4); line('M-1.6-.8L10-.8', '#e0cfa4', 0.8); part('M9.6-2L13-.8L9.6.4Z', STEEL, null, 0.7); }
      }
    });
    grip(tx, ty, mao); grip(hx, hy, mao);
  });
}

// ---------- Monge e Sacerdote ----------
const ROBE = 'M-3.9-7.6C-3.4-9.3-1.6-9.9.4-9.9C2.6-9.9 4.2-9 4.5-7.4C4.8-4 5-1 5.7 3C6.2 6 6.6 7.6 6.7 9C3 10.4-3.4 10.6-6.6 9.2C-6.2 6-5.2 2-4.3-1.4C-4.2-4-4.5-5.6-3.9-7.6Z';
// Roupa por era (medieval): Monge III = o desenho de sempre; IV escapulário longo do time e cruz celta; V hábito claro, capuz e capa de ouro.
// Sacerdote IV = o de sempre; V mitra alta dourada, capa arrastando e cruz de duas traves.
function cope(color, len) {
  part(`M-2.6-9.6C-5.6-8.6-7.2-4-8.6 1C-${9.4 + len} 6-${10 + len} 9-${10.6 + len} 10.6C-8 11.6-5 11-3 10L-.6-4Z`, color, () => { line('M-5.6-5C-7 0-8 5-9.4 10', 'rgba(0,0,0,.24)', 1); line(`M-${10.6 + len} 9C-8 10-5.4 9.6-3.2 8.6`, GOLD, 1.8); line('M-2.8-9.4C-4.4-4-4.4 3-4.2 10', GOLD, 1.3); }, 1);
}
function celticCross(glow, rgb, gold) {
  dot(0, -24, 5 + glow * 2.2, `rgba(${rgb},${0.18 + glow * 0.2})`);
  const k = ctx, ring = (w, c) => { k.beginPath(); k.arc(0, -24, 4.6, 0, TAU); k.lineWidth = w; k.strokeStyle = c; k.stroke(); };
  ring(2.8, OUT); ring(1.5, gold ? GOLD : '#c9c4b8');
  const c = 'M0-31.6L0-17M-6.8-24L6.8-24'; line(c, OUT, 3); line(c, gold ? GOLD : '#c9c4b8', 1.7); dot(0, -24, 2.2, OUT); dot(0, -24, 1.6, '#5fd97a');
  if (gold) for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; line(`M${Math.cos(a) * 5.6} ${-24 + Math.sin(a) * 5.6}L${Math.cos(a) * 8.4} ${-24 + Math.sin(a) * 8.4}`, GOLD, 1.2); }
}
function drawCleric(u, color, era) {
  if (u.relic) return carryRelic(u, color);
  if (u.type === 'confessor' || u.type === 'preacher') return drawFriar(u, color, era);
  if (u.civ === 'egypt' && u.type === 'priest') return drawHighPriest(u, color, era);
  const priest = u.type === 'priest', g = stride(u), on = u.working, glow = on ? 1 + Math.sin(G.time * 10) * 0.25 : 0.5, rgb = priest ? '255,214,90' : '120,255,140';
  const up = priest ? era >= 5 : era >= 4, top = era >= 5, novice = priest && era <= 3, cloth = priest ? (novice ? '#d8ccab' : '#efe8d6') : up ? (top ? '#e8dfc8' : '#4a3322') : '#6a4a33';
  humanLeg(true, g, '#3a2a20', '#2a1c14'); humanLeg(false, g, '#4a3628', priest ? '#5b2f78' : '#6e4a2c');
  at(0, g.y, u.walking ? 0.04 : 0, () => {
    const hx = -5.6 + g.sw * 0.4, hy = on ? -5.4 : -3.4, fx = on ? 8.4 : 4.6 + g.sw, fy = on ? -9.4 : -1.6;
    if (up && (priest || top)) cope(color, priest ? 2.4 : 0);
    arm(3.4, -7.6, fx, fy, 1, tint(cloth, 0.8), SKIN, 1.7);
    if (on) { dot(fx + 1.4, fy - 1.6, 2.6 + glow * 1.8, `rgba(${rgb},.35)`); dot(fx + 1.4, fy - 1.6, 1.6, `rgba(${rgb},.9)`); }
    part(ROBE, cloth, () => { ellipse(5.4, 1, 2.2, 11, tint(cloth, 0.7)); line('M-2 0L-3 9M.6 0L.8 10M3 0L4.2 9', tint(cloth, 0.76), 0.7); line('M-7 8.2C-3 9.8 3 9.6 7 8', novice ? '#8a6a45' : GOLD, 1.1); });
    if (novice) { line('M-4.2-.8C-1.6 0 2-.1 4.9-1', OUT, 2.1); line('M-4.2-.8C-1.6 0 2-.1 4.9-1', '#6b3a8c', 1.3); }   // Sacerdote III: só o cíngulo roxo
    else if (priest) {   // capa roxa aberta na frente, com barra dourada
      part('M-3.8-8.4C-2.6-9.8-1-9.8-.4-9.4C-1-4-1.8 3-2.8 10C-5 10-6.8 9.6-7.6 9C-6.8 4-5.2-1-4.4-4.6C-4.4-6-4.4-7.4-3.8-8.4Z', '#6b3a8c', () => { ellipse(-4.4, -6, 1.6, 4, '#8d58b0'); line('M-.6-9.4C-1.2-4-2 3-3 10', GOLD, 1.3); line('M-8 8.4L-2.6 9.2', GOLD, 1.2); });
      part('M2.4-9.6C3.8-9.2 4.6-8.2 4.7-7C5-3 6 3 7.2 8.8C6.4 9.4 5.2 9.7 4.2 9.8C3.6 3 3-3 2.4-9.6Z', '#4d2768', () => line('M2.4-9.6C3 -3 3.6 3 4.2 10', GOLD, 1.2));
    } else if (up) {   // escapulário comprido do time, com barra e cruz
      part('M-1.6-8.6L3.4-8.6C3.8-3 4.4 3 5 9.4C3 10 .4 10.1-1.8 9.6C-2 3-2-3-1.6-8.6Z', top ? '#fbf6e8' : color, () => { const c = top ? GOLD : LINEN; line('M-1.8 8L5 7.8', c, 1.6); line('M1.3-3.4L1.6 3M-.4-1.4L3.4-1.4', top ? color : LINEN, 1.6); if (top) { line('M-1.4-8.4L-1.6 9', GOLD, 1); line('M3.4-8.4L4.8 9', GOLD, 1); } }, 1);
      if (!top) at(-4.4, 1.4, 0.1, () => part('M-2.6-2.4L2.4-2.4L2.4 3.2L-2.6 3.2Z', '#7a2f24', () => { line('M-1.4-2.4L-1.4 3.2', '#e6d8b0', .8); line('M.6-1L.6 1.8M-.6.2L1.8.2', GOLD, .8); }, .9));   // livro na cintura
    } else { line('M-4.2-.8C-1.6 0 2-.1 4.9-1', OUT, 1.9); line('M-4.2-.8C-1.6 0 2-.1 4.9-1', '#e6d8b0', 1.1); line('M2.4-.4L2.8 4.6', '#e6d8b0', 1); }   // corda
    arm(-2.6, -7.4, hx, hy, 1, cloth, SKIN, 1.7);
    part('M-5.2-5C-5-8.4-3-10.2.4-10.3C3.6-10.2 5.2-8.4 5.6-5.2C3.6-3.8 1.8-3.4.4-3C-1.4-3.4-3.6-3.8-5.2-5Z', color, () => { ellipse(-1.6, -8.8, 3, 1.6, hiOf(color)); ellipse(5, -5.6, 1.6, 4, tint(color, 0.7)); if (priest && !novice) line('M-5.4-5.2C-3.6-4-1.4-3.6.4-3.2C1.8-3.6 3.6-4 5.8-5.4', GOLD, 1); });   // murça ou capa curta do time
    at(0.9, -13.2, 0, () => {
      if (novice) {   // cabelo curto e solidéu
        face(); fill('M-2.8-1.6C-3.2 .4-2.8 1.6-2.2 2.6C-1.6 1.6-1.6 0-1.2-1.4Z', '#8a7a68');
        part('M-3.2-1.8C-3-4.4-1.2-5.8.8-5.8C2.8-5.8 3.9-4.4 3.8-2.4C1.6-3.2-1-3-3.2-1.8Z', '#6b3a8c', () => ellipse(-.6, -4.4, 1.6, .8, '#8d58b0'), .9);
      } else HATS[priest ? 'mitre' : 'monk']();
      if (priest && up) {   // mitra alta, toda dourada, com a pedra do time
        part('M-3.4-2C-4.8-7-2.6-13.4.4-18C3.6-13.6 5.4-7.4 4-2.2Z', GOLD, () => { fill('M.5-18L.5-1L6-1L6-11Z', '#c99a2e'); line('M.4-17L.4-2.6M-3-9L4.6-9', '#fff2c8', 1.3); dot(.4, -9, 1.8, color); });
        line('M-3.4-2.4L4-2.6', OUT, 2.4); line('M-3.4-2.4L4-2.6', color, 1.4);
      } else if (!priest && top) part('M-4.4 2.6C-5.8-3-3-7.4 1-7.2C4.2-7 5.6-4.8 5-2.2L3-2.6C1.4-3.6-.6-3-1.2-1.2L-1.6 2Z', '#e8dfc8', () => line('M-4.6 1C-4.6-3.4-1.4-6 2.2-5.8', GOLD, 1.2), 1);   // capuz
    });
    at(hx, hy, 0.02, () => {
      stick(0, 13, 0, -20, up ? 1.6 : 1.3, (priest && !novice) || (up && top) ? GOLD : WOOD_LT);
      if (priest && up) {   // cruz de duas traves
        dot(0, -26, 5 + glow * 2.6, `rgba(${rgb},${0.18 + glow * 0.2})`); const c = 'M0-19L0-34M-4.4-30L4.4-30M-6-25L6-25'; line(c, OUT, 3.2); line(c, GOLD, 1.9); dot(0, -34.6, 1.8, OUT); dot(0, -34.6, 1.2, '#fff2c8');
      } else if (up) celticCross(glow, rgb, top);
      else if (novice) { dot(0, -22.6, 3.4 + glow * 2, `rgba(${rgb},${0.14 + glow * 0.18})`); const c = 'M0-19L0-27M-3.2-24.4L3.2-24.4'; line(c, OUT, 2.6); line(c, WOOD_LT, 1.5); }
      else if (priest) { dot(0.8, -23.4, 4 + glow * 2.4, `rgba(${rgb},${0.16 + glow * 0.2})`); const c = 'M0-19.6C-1.6-23-.8-27 2.2-27C5-26.8 5.4-23 2.8-22.6C1.4-22.6 1.2-24 2-24.6'; line(c, OUT, 2.8); line(c, GOLD, 1.7); }
      else { dot(0, -23.6, 5 + glow * 2.2, `rgba(${rgb},${0.18 + glow * 0.2})`); const c = 'M0-30.2L0-17M-6.4-23.6L6.4-23.6M-4.6-28.2L4.6-19M4.6-28.2L-4.6-19'; line(c, OUT, 2.3); line(c, '#5fd97a', 1.3); dot(0, -23.6, 3.9, OUT); dot(0, -23.6, 3.4, '#5fd97a'); dot(-0.4, -24, 1.8, '#dcffe2'); }
    });
    grip(hx, hy, SKIN);
  });
}

// Confessor e Pregador mudam de roupa a cada era (pedido do Gabriel, 29/12: pareciam sempre o mesmo).
// Confessor III: capuz curto pardo e corda; IV: manto negro comprido; V: manto branco com ouro e turíbulo grande.
// Pregador IV: hábito cinza, tonsura sem barba, cruz de madeira; V: chapéu de aba larga, hábito preto e branco e estandarte.
const CONF = { 3: { cloth: '#cbbd9a', dk: '#7d6446', trim: '#a97c4c', metal: '#b57f45' }, 4: { cloth: '#e8e0cc', dk: '#2c2530', trim: '#c6ccd3', metal: '#c6ccd3' }, 5: { cloth: '#3a3242', dk: '#f1ebdc', trim: GOLD, metal: GOLD } };
function drawFriar(u, color, era) {
  const conf = u.type === 'confessor', g = stride(u), say = u.attackAnim > 0, high = era >= 5;
  const { cloth, dk, trim, metal } = conf ? CONF[Math.max(3, Math.min(5, era))] : high ? { cloth: '#efe9d8', dk: '#26222a', trim: GOLD, metal: GOLD } : { cloth: '#8b877e', dk: '#55514a', trim: '#b9a67a', metal: WOOD_LT };
  humanLeg(true, g, '#3a2a20', '#2a1c14'); humanLeg(false, g, '#4a3628', '#6e4a2c');
  at(0, g.y, u.walking ? 0.04 : 0, () => {
    const hx = -5.6 + g.sw * 0.4, hy = say ? -8.4 : -3.8, fx = conf ? 7.4 + g.sw : say ? 7.6 : 6, fy = conf ? -5 : say ? -10.4 : -4.6;
    if (!conf && high) at(-3, 0, 0, () => {   // estandarte pendurado atrás, com a cruz
      stick(-3, 12, -3, -28, 1.3, WOOD); stick(-10, -25, 4, -25, 1, WOOD); dot(-3, -29.4, 1.8, OUT); dot(-3, -29.4, 1.2, GOLD);
      part('M-10-25L4-25L4-8L-3-11.6L-10-8Z', color, () => { line('M-3-23L-3-14M-6.6-20L.6-20', GOLD, 1.8); line('M-10-9L-3-12.6L4-9', GOLD, 1); }, 0.9);
    });
    arm(3.4, -7.6, fx, fy, 1, tint(cloth, 0.8), SKIN, 1.7);
    part(ROBE, cloth, () => { ellipse(5.4, 1, 2.2, 11, tint(cloth, 0.7)); line('M-2 0L-3 9M.6 0L.8 10M3 0L4.2 9', tint(cloth, 0.76), 0.7); line('M-7 8.2C-3 9.8 3 9.6 7 8', trim, high ? 1.8 : 1.1); });
    if (conf && era >= 4) part('M-3.8-8.4C-2.6-9.8-1-9.8-.4-9.4C-1-4-1.8 3-2.8 10C-5.4 10.4-8 9.8-9.2 9C-8 4-5.8-1-4.6-4.6C-4.6-6-4.4-7.4-3.8-8.4Z', dk, () => { ellipse(-5, -5, 1.6, 4, tint(dk, high ? 0.86 : 1.5)); if (high) line('M-.6-9.4C-1.2-4-2 3-3 10M-9 8.6L-3 9.4', GOLD, 1.4); });
    if (!conf && high) part('M-3.8-8.4C-2.6-9.8-1-9.8-.4-9.4C-1-4-1.8 3-2.8 10C-5 10-6.8 9.6-7.6 9C-6.8 4-5.2-1-4.4-4.6C-4.4-6-4.4-7.4-3.8-8.4Z', dk, () => line('M-.6-9.4C-1.2-4-2 3-3 10', GOLD, 1.3));
    if (conf && era === 3) { line('M-4.2-.8C-1.6 0 2-.1 4.9-1', OUT, 1.9); line('M-4.2-.8C-1.6 0 2-.1 4.9-1', '#e6d8b0', 1.2); line('M2.4-.4L2.8 5.6', '#e6d8b0', 1.1); dot(2.8, 6, 0.9, '#e6d8b0'); }   // corda com nó
    else { line('M-1.8-9.4L-.6 6.4M2.2-9.6L3.4 6.2', OUT, 2.6); line('M-1.8-9.4L-.6 6.4M2.2-9.6L3.4 6.2', color, 1.8); line('M-4.2-.8C-1.6 0 2-.1 4.9-1', OUT, 1.9); line('M-4.2-.8C-1.6 0 2-.1 4.9-1', trim, 1.1); }
    arm(-2.6, -7.4, hx, hy, 1, conf && era === 3 ? cloth : dk, SKIN, 1.7);
    // murça (na Era III a cor do time entra na gola, porque não há estola)
    part(high && conf ? 'M-6.4-4C-6-8.4-3.4-10.4.4-10.5C4.2-10.4 6.2-8.4 6.8-4C4.4-2.4 2.2-2 .4-1.4C-1.8-2-4.4-2.4-6.4-4Z' : 'M-5.2-5C-5-8.4-3-10.2.4-10.3C3.6-10.2 5.2-8.4 5.6-5.2C3.6-3.8 1.8-3.4.4-3C-1.4-3.4-3.6-3.8-5.2-5Z', dk, () => { ellipse(-1.6, -8.8, 3, 1.6, tint(dk, high && conf ? 1.05 : 1.5)); line(high && conf ? 'M-6.4-4.2C-4.4-2.6-1.8-2.2.4-1.6C2.2-2.2 4.4-2.6 6.8-4.2' : 'M-5.4-5.2C-3.6-4-1.4-3.6.4-3.2C1.8-3.6 3.6-4 5.8-5.4', trim, high ? 1.8 : 1); });
    if (conf && era === 3) { line('M-3.6-9.2L1-5.4L4.4-9', OUT, 2.4); line('M-3.6-9.2L1-5.4L4.4-9', color, 1.6); }
    at(0.9, -13.2, 0, () => {
      if (conf) {
        HATS.hood(dk);
        if (high) { line('M3-2.7C2.4-4.9.4-5.4-1.4-4.8C-3.6-4-4.4-1.8-4.2.6', GOLD, 1.2); dot(0.4, -6.4, 1.3, OUT); dot(0.4, -6.4, 0.9, GOLD); }
      } else {
        face(); fill(HAIRD, HAIR); dot(-0.2, -3.4, 2.1, SKIN); line('M-2.8-2.2C-1-3 1.4-3.2 3-2.4', HAIR, 1.2);   // tonsura, sem barba
        if (high) { part('M-3-2.6C-2.8-6-1-7.2.8-7C2.8-6.8 4-5 3.8-2.6Z', dk, () => line('M-3-3.4L3.8-3.4', color, 1.4)); part('M-7.4-1.8C-4.6-4.4 5.2-4.8 8.4-2.4C5.4-.8-4.4-.4-7.4-1.8Z', dk, () => line('M-6-1.8C-2-2.8 3-3 7-2.2', GOLD, 0.8)); line('M-5.4-1C-6 2-5.4 4-4.6 5.6', GOLD, 0.8); dot(-4.6, 6.2, 1.1, GOLD); }
      }
    });
    if (conf) {   // turíbulo balançando, com fumaça
      const sw = u.walking ? g.sw * 1.6 : 0, cx = hx - 1.6 + sw, cy = hy + 9, r = era === 3 ? 0.78 : high ? 1.3 : 1;
      line(`M${hx} ${hy}L${cx - 1.6 * r} ${cy - 1.6}M${hx} ${hy}L${cx + 1.6 * r} ${cy - 1.6}`, OUT, 0.8);
      dot(cx - 1, cy - 4.4, 1.5 * r, 'rgba(235,235,235,.55)'); dot(cx - 2.6, cy - 7.4, 2 * r, 'rgba(235,235,235,.35)'); dot(cx - 1.4, cy - 11, 2.4 * r, 'rgba(235,235,235,.2)');
      dot(cx, cy, 3 * r, OUT); dot(cx, cy, 2.3 * r, metal); dot(cx - 0.6, cy - 0.7, 0.8 * r, '#fff1c0'); line(`M${cx - 2.4 * r} ${cy}L${cx + 2.4 * r} ${cy}`, OUT, 0.7);
      if (high) part(`M${cx - 1.6} ${cy - 3.4}L${cx} ${cy - 6}L${cx + 1.6} ${cy - 3.4}Z`, GOLD, null, 0.7);
      grip(hx, hy, SKIN);
      const cross = high ? 'M0-9L0 4M-3.4-5.6L3.4-5.6M-2-8L2-3.2M2-8L-2-3.2' : 'M0-5L0 3.4M-2.2-2.6L2.2-2.6';
      at(fx, fy, -0.08, () => { line(cross, OUT, 2.4); line(cross, era === 3 ? WOOD_LT : metal, 1.3); }); grip(fx, fy, SKIN);
    } else {
      at(hx, hy, say ? -0.12 : 0.02, () => {
        if (high) { grip(0, 0, SKIN); return; }
        stick(0, 12, 0, -22, 1.2, WOOD_LT);
        line('M0-28L0-21M-3.2-25.4L3.2-25.4', OUT, 2.8); line('M0-28L0-21M-3.2-25.4L3.2-25.4', metal, 1.6);
        part('M.8-19L8-17L.8-14Z', color, null, 0.8);
      });
      grip(hx, hy, SKIN);
      at(fx, fy, -0.2, () => { part('M-3.6-3.2L0-2.2L3.6-3.2L3.6 1.6L0 2.8L-3.6 1.6Z', high ? GOLD : '#f4efe0', () => line('M0-2.2L0 2.8M-2.8-1.4L-1-.9M-2.8 0L-1 .5M1-.9L2.8-1.4M1 .5L2.8 0', '#8a7a60', 0.5)); }); grip(fx, fy + 2.2, SKIN);
    }
  });
}

// Monge com a relíquia: as duas mãos num tampo acolchoado na frente do corpo e o cajado preso nas costas
function carryRelic(u, color) {
  const g = stride(u), cloth = '#6a4a33';
  humanLeg(true, g, '#3a2a20', '#2a1c14'); humanLeg(false, g, '#4a3628', '#6e4a2c');
  at(0, g.y, u.walking ? 0.03 : -0.02, () => {
    at(-3.4, -5, -0.42, () => { stick(0, 13, 0, -16, 1.2, WOOD_LT); const c = 'M0-24.6L0-14M-5-19.6L5-19.6M-3.6-23.2L3.6-16M3.6-23.2L-3.6-16'; line(c, OUT, 2.2); line(c, '#5fd97a', 1.2); dot(0, -19.6, 3, OUT); dot(0, -19.6, 2.5, '#5fd97a'); });
    arm(3.4, -7.4, 11, -1.8, 1, tint(cloth, 0.8), SKIN, 1.7);
    part(ROBE, cloth, () => { ellipse(5.4, 1, 2.2, 11, tint(cloth, 0.7)); line('M-2 0L-3 9M.6 0L.8 10M3 0L4.2 9', tint(cloth, 0.76), 0.7); line('M-7 8.2C-3 9.8 3 9.6 7 8', GOLD, 1.1); });
    line('M-4.2-.8C-1.6 0 2-.1 4.9-1', OUT, 1.9); line('M-4.2-.8C-1.6 0 2-.1 4.9-1', '#e6d8b0', 1.1);
    arm(-2.4, -7.2, 7.8, -1, 1, cloth, SKIN, 1.7);
    part('M-5.2-5C-5-8.4-3-10.2.4-10.3C3.6-10.2 5.2-8.4 5.6-5.2C3.6-3.8 1.8-3.4.4-3C-1.4-3.4-3.6-3.8-5.2-5Z', color, () => { ellipse(-1.6, -8.8, 3, 1.6, hiOf(color)); ellipse(5, -5.6, 1.6, 4, tint(color, 0.7)); });
    at(0.9, -13.2, 0, HATS.monk);
    at(10.4, -2.4, 0, () => { ctx.scale(0.88, 0.88); part('M-5.6-1.4C-3-2.4 3-2.4 5.6-1.4C6.2 0 6 1.2 5.2 1.8C2.6 2.4-2.6 2.4-5.2 1.8C-6 1.2-6.2 0-5.6-1.4Z', color, () => { ellipse(-1.4, -1.2, 3.4, 0.7, hiOf(color)); line('M-5.4 1.2C-2.4 1.9 2.4 1.9 5.4 1.2', GOLD, 0.8); }); at(0, -1, 0, () => { ctx.scale(0.84, 0.84); drawRelic(u.relic); }); });
    grip(7.8, -1, SKIN);
  });
}

// ---------- cerco: as rodas giram com o passo ----------
const SPOKES = 6;
function wheel(x, y, r, turn, far) {
  const w = far ? 0.7 : 1; dot(x, y, r + 0.5, OUT); dot(x, y, r, tint('#8a5f38', w)); dot(x, y, r - 1.4, tint('#4b3524', w));
  for (let i = 0; i < SPOKES; i++) { const a = turn + i * TAU / SPOKES; ctx.strokeStyle = tint(WOOD_LT, w); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 0.8), y + Math.sin(a) * (r - 0.8)); ctx.stroke(); }
  dot(x, y, 1.5, OUT); dot(x, y, 1.1, tint('#aab1b8', w));
}
const beam = (x0, y0, x1, y1, w, c = WOOD_LT) => stick(x0, y0, x1, y1, w, c);
function drawEngine(u, color, era) {
  if (u.civ === 'egypt' && u.type === 'catapult') return drawAssaultTower(u, color, era);
  const turn = u.walking ? G.time * WHEEL : 0.3, jolt = u.walking ? Math.sin(turn * SPOKES) * 0.35 : 0, shot = u.attackAnim > 0, p = shot ? 1 - u.attackAnim / 0.3 : 0;
  ctx.scale(1.3, 1.3); ellipse(0, 0, 15, 4.6, 'rgba(0,0,0,.25)');
  if (u.type === 'catapult') {
    const heavy = cityOn(u.team, 'counterweight');
    if (medV(u, era)) stick(8, -9.6 + jolt, 16.4, -20 + jolt, 1.3, tint('#8a6238', 0.65));
    wheel(-6, -5, 4.2, turn, true); wheel(10, -5, 4.2, turn, true);
    at(0, jolt, 0, () => {
      beam(-9, -8.6, 13, -8.6, 2, tint(WOOD_LT, 0.65));                                                  // longarina de trás
      beam(-3.6, -8.6, 3.2, -24, 1.8, tint(WOOD_LT, 0.65)); beam(9, -8.6, 3.2, -24, 1.8, tint(WOOD_LT, 0.65));
      // braço: carregado para trás; solta no golpe e volta devagar
      const a = shot ? lerp(1.15, 0.95, p) : u.cooldown > 1 ? 0.35 : -0.5;
      at(1.4, -22, a, () => {
        beam(-17, 0, 8, 0, 2.2, '#9b6d42'); if (near) line('M-12-1.2L-12 1.2M-6-1.2L-6 1.2M-1-1.4L-1 1.4', '#e0cfa4', 1);
        part('M-21.4-2.6C-20.8 1.6-15.4 1.8-14.4-2.4L-15.6-2.8C-17-.6-19-.6-20.2-2.8Z', '#5a3b22');
        if (!shot && u.cooldown <= 1) { dot(-17.8, -3.2, 2.9, OUT); dot(-17.8, -3.2, 2.45, '#a39b8f'); dot(-18.6, -4, 0.9, '#d3ccbf'); }
        at(7.4, 0, -a, () => { const k = heavy ? 1.45 : 1; ctx.scale(k, k); line('M-2 2.2L0-.6L2 2.2', OUT, 1.6); line('M-2 2.2L0-.6L2 2.2', '#d9c79c', 0.7); part('M-3 2L3 2L2.4 7L-2.4 7Z', '#6b4a33', () => { ellipse(-1.8, 4, 1, 3, '#8d6546'); line('M-3 3.6L3 3.6M-3 5.6L3 5.6', heavy ? STEEL : '#3a3d42', 0.8); }); });
      });
      beam(-6, -7, 1.2, -23.6, 2); beam(7.4, -7, 1.2, -23.6, 2); beam(-2.6, -14.4, 4.6, -14.4, 1.5); dot(1.3, -22.2, 1.9, OUT); dot(1.3, -22.2, 1.4, STEEL);
      part('M-14-9L13-9L13-5.4L-14-5.4Z', WOOD_LT, () => { fill('M-15-6.6L14-6.6L14-5L-15-5Z', '#7a5432'); if (near) line('M-8-9L-8-5.4M3-9L3-5.4', '#5a3b22', 0.7); });
      part('M-5.6-9.6L5-9.6L5-3.4L2.3-5L-.3-3.4L-2.9-5L-5.6-3.4Z', color, () => { ellipse(-3.6, -8.6, 2.4, 1.4, hiOf(color)); line('M-6-8.6L6-8.6', gold(era), 0.9); });   // pano do time
    });
    wheel(-9.4, -4.4, 4.6, turn); wheel(8.4, -4.4, 4.6, turn);
    if (medV(u, era)) at(0, jolt, 0, () => {   // V: mantelete chapeado na frente e estandarte atrás
      stick(-12.6, -9, -12.6, -38, 1.5, WOOD_LT); part('M-12.6-38L-24-36L-20-33L-23.4-28.6L-12.6-29.6Z', color, () => { line('M-13-33.8L-21-33.2', GOLD, 1.4); }, .9); dot(-12.6, -39, 1.6, GOLD);
      // virado para a frente (+x): de lado só aparecem a borda curva e uma fatia da face, que foge para o fundo
      stick(3.6, -8.2, 12.6, -17.6, 1.3, '#8a6238');   // escora do lado de cá
      part('M9.2-3.4Q15.6-12 9.8-22.4L12.4-23Q18.2-12 11.6-2.6Z', '#4b3524', null, .9);
      const d = 'M11.6-2.6Q18.2-12 12.4-23L16.8-26Q22.6-15 16-5.6Z';
      part(d, '#9b6d42', () => {
        line('M13.1-3.6Q19.7-13 13.9-24M14.6-4.6Q21.2-14 15.4-25', '#5a3b22', .6);   // frestas das tábuas
        fill('M13.6-13.4L22-19L22-13L14.6-8.6Z', color);
        for (const [x, y] of [[14.1, -7.2], [14.5, -17.8]]) { line(`M${x - 1} ${y + .7}L${x + 5} ${y - 3.3}`, OUT, 2.4); line(`M${x - 1} ${y + .7}L${x + 5} ${y - 3.3}`, STEEL, 1.4); }
      });
      line('M12.4-23L16.8-26', gold(era), 1.6); line('M11.6-2.6Q18.2-12 12.4-23', gold(era), .8);
    });
  } else {
    wheel(6, -5.4, 4.6, turn, true);
    at(shot ? -3.4 * (1 - p) : 0, jolt, 0, () => {
      part('M-17-3.4L-14.6-7L4-11.4L8-8.6L6-5.6L-13-1.8Z', WOOD_LT, () => { fill('M-18-2L7-7.4L7-4L-13-.6Z', '#7a5432'); });   // carreta inclinada até o chão
      at(1, -12.4, -0.16, () => {
        part('M-11-4.4C-13-4-13.4 3.8-11 4.2L-4 4L13 3L13-3.2L-4-4.2Z', '#4a5058', () => { ellipse(-2, -3, 13, 1.3, '#8b949e'); ellipse(0, 3.6, 14, 1.4, '#2b2f34'); });
        for (const x of [-8.6, -2.6, 4]) part(`M${x}-4.9L${x + 1.9}-4.9L${x + 1.9} 4.6L${x} 4.6Z`, era >= 5 ? GOLD : '#78818a', null, 0.8);
        part('M12-4.4L15-4.4L15 4.2L12 4.2Z', '#6a727b'); ellipse(15, -0.1, 1.4, 3, '#121416'); dot(-13, 0, 1.6, OUT); dot(-13, 0, 1.1, '#78818a');
        if (shot && p < 0.55) { part('M15.2-.2L20-5L21-2.2L27.4-.4L21 1.6L20 4.4Z', '#ffc14a', () => ellipse(18.6, -0.2, 3, 1.8, '#fff3c4')); }
      });
      part('M-6.4-10.4L2.6-12L3.4-5.6L.6-6.6L-1.2-4.8L-3.2-6L-5.4-4Z', color, () => { ellipse(-4, -9.8, 2.6, 1.3, hiOf(color)); line('M-6.6-9.2L3.4-11', gold(era), 0.9); });
    });
    wheel(1.4, -5.2, 5.2, turn);
  }
}
// Aríete: tronco pendurado por cordas dentro de uma cabana com rodas. Telhado: III couro cru, IV tábuas com cintas de ferro,
// V chapas. Ponta: III e IV ferro liso, V cabeça de carneiro. O tronco recua antes do golpe (cooldown ≤ 1) e avança batendo.
const SLOPE = 'M-20.5-13.4L13-13.4C13.6-18.6 14.8-23.4 17-28.4L-14.6-28.4C-17.4-23.6-19.4-18.6-20.5-13.4Z', GABLE = 'M12.4-14C13.2-19 14.6-23.8 17-28.8C19.6-25 21.6-20.6 22.6-16.4Z', MOUTH = 'M12.6-15L21-17L20.6-7.6L13-5.6Z';
const RAM_SIZE = 1.5;   // cabem 4 soldados dentro
function drawRam(u, color, era) {
  if (u.civ === 'egypt') return drawSapperShelter(cityOn(u.team, 'royalsappers') ? { ...u, heavy: true } : u, color, era);
  const turn = u.walking ? G.time * WHEEL : 0.3, jolt = u.walking ? Math.sin(turn * SPOKES) * 0.35 : 0, shot = u.attackAnim > 0, p = shot ? 1 - u.attackAnim / 0.3 : 0;
  const sw = shot ? lerp(-6, 7, Math.min(1, p * 2.2)) * (p > 0.6 ? lerp(1, 0.4, (p - 0.6) / 0.4) : 1) : u.state === 'attack' && u.cooldown <= 1 ? -6 : 0;   // balanço do tronco
  ctx.scale(RAM_SIZE, RAM_SIZE); ellipse(1, 0, 19, 5, 'rgba(0,0,0,.25)');
  wheel(-9.4, -6, 4.2, turn, true); wheel(15, -6, 4.2, turn, true);
  at(0, jolt, 0, () => {
    beam(-12, -9.4, 19, -9.4, 2, tint(WOOD_LT, 0.6)); beam(19.4, -9, 19.8, -16.4, 1.8, tint(WOOD_LT, 0.65)); beam(-14, -9, -14.6, -18, 1.8, tint(WOOD_LT, 0.65));
    fill('M-18-14.6L14-14.6L14-8L-16-8Z', '#2b1c12');   // sombra por dentro
    // frente fechada: boca escura, travessa embaixo e empena de tábuas; o tronco sai pela boca, por cima de tudo isso
    part(MOUTH, '#2b1c12'); beam(20.6, -8, 21, -16.6, 1.6, tint(WOOD_LT, 0.75)); beam(14, -6.6, 20.8, -8.4, 2, tint(WOOD_LT, 0.8));
    part(GABLE, era >= 5 ? STEEL_DK : tint(WOOD_LT, 0.78), near && (() => line('M15.2-29L15-13M17.4-29L17.4-13M19.6-29L19.8-13', era >= 5 ? '#59626b' : '#5a3b22', 0.6)));
    line('M17-28.4C19.4-24.8 21.4-20.6 22.4-16.4', OUT, 2.6); line('M17-28.4C19.4-24.8 21.4-20.6 22.4-16.4', era >= 5 ? GOLD : WOOD_LT, 1.6);
    // tronco, cordas e ponta
    const cord = x => { stick(x, -19, x + 1 + sw, -12.6, 0.9, '#d9c79c'); };
    cord(-10); cord(8);
    at(sw, 0, 0, () => {
      part('M-17-14.4L21-14.4L21-8.6L-17-8.6C-18.6-10-18.6-13-17-14.4Z', '#8f6238', () => { ellipse(2, -13.6, 21, 1.2, '#b98a55'); ellipse(2, -8.8, 21, 1.4, '#5f3e22'); if (near) line('M-12-11.4L-3-11M2-12L12-11.6', '#6b4526', 0.6); });
      for (const x of [-9, 9]) part(`M${x - 1}-14.9L${x + 1.4}-14.9L${x + 1.4}-8.1L${x - 1}-8.1Z`, '#d9c79c', null, 0.7);
      at(21, -11.5, 0, () => (era >= 5 ? ramHead : ironHead)(era));
    });
    // cabana
    beam(-17.4, -8, -18.4, -15, 2); beam(13, -8, 13.6, -15, 2); beam(-2.4, -8, -2.4, -14, 1.7);
    part('M-19-9L15-9L15-5.4L-19-5.4Z', WOOD_LT, () => { fill('M-20-6.7L16-6.7L16-5L-20-5Z', WOOD); if (near) line('M-11-9L-11-5.4M5-9L5-5.4', '#5a3b22', 0.7); });
    roof(era);
    part('M-7.6-28.6L4.4-28.6C3-24.4 2.2-20.4 1.8-15.6L-1.2-17.6L-4.4-15L-7.4-17.6L-10.6-15.6C-10-20.2-9-24.4-7.6-28.6Z', color, () => { ellipse(-4.6, -26.6, 4, 2.4, hiOf(color)); ellipse(2.8, -20, 1.6, 6, tint(color, 0.72)); line('M-11.4-18.8L-7.4-20L-4.4-17.4L-1.2-20L2.6-18', gold(era), 1); });   // pano do time
    beam(-15, -28.4, 17.4, -28.4, 1.9, era >= 5 ? GOLD : '#8a5f38');   // cumeeira
  });
  wheel(-12.6, -4.8, 4.8, turn); wheel(9, -4.8, 4.8, turn);
}
function roof(era) {
  if (era >= 5) part(SLOPE, STEEL, () => { fill('M-22-17.6L14-17.6L14-13L-22-13Z', STEEL_DK); if (near) { line('M-19.6-18.2L13.6-18.2M-17.6-23.4L15-23.4', '#59626b', 0.8); line('M-13-28L-15.6-18.4M-3-28L-4-13.4M7-28L5.6-13.4M-9-23.4L-11-13.4M2-23.4L1-13.4M11.6-23.4L9.6-13.4', '#707a84', 0.6); for (let i = 0; i < 9; i++) dot(-18 + i * 3.8, -14.7, 0.5, EDGE); } });
  else if (era === 4) part(SLOPE, '#9b6d42', () => { fill('M-22-17L14-17L14-13L-22-13Z', '#7a5432'); if (near) line('M-19.4-18.6L13.4-18.6M-17.6-23.4L15-23.4', '#5a3b22', 0.7); line('M-12.4-28.4C-14.4-23.6-15.8-18.6-16.6-13.4M12.6-28.4C11-23.6 9.8-18.6 9.2-13.4', '#4a4f55', 2); });
  else part('M-20.8-13C-18.6-12-16.4-13.6-14-12.6C-11-11.6-8.6-13.6-5.6-12.6C-2-11.4 1-13.6 4.4-12.6C7.4-11.8 10-13.4 13-12.8C13.6-18.6 14.8-23.4 17-28.4L-14.6-28.4C-17.4-23.6-19.4-18.6-20.8-13Z', '#a87b52', () => {   // couros costurados
    ellipse(-14, -24, 5, 4, '#c19468'); ellipse(9.6, -17, 5, 4.4, '#8a6040'); ellipse(-13, -15, 6, 2.6, '#8a6040'); if (near) { line('M-10-28.4C-12.6-23-12-18-13.8-12.6M6.4-28.4C5.4-23 6-18 4.4-12.6', '#5a3b22', 0.8); line('M-12.4-23.6L-10-23M-13.4-18.6L-10.8-18.2M4.4-23.6L6.8-23M4-18.4L6.4-18', '#e6d3ac', 0.6); }
  });
}
function ironHead(era) {
  part('M-3-3.6L1.4-3.6C4.4-3.4 6-1.8 6-.2C6 1.6 4.4 3.2 1.4 3.4L-3 3.4Z', '#7d868f', () => { ellipse(0.6, -2.4, 3.6, 1, EDGE); ellipse(1, 2.8, 4, 1.2, '#4a5058'); });
  part('M-4-4L-2.4-4L-2.4 3.8L-4 3.8Z', era >= 4 ? STEEL : '#59626b', null, 0.7);
}
function ramHead() {   // cabeça de carneiro
  part('M-3.4-3.6C-.6-4.8 2.4-4.6 4.4-2.8C6.4-1.4 8.2.6 8.6 2.4C8.4 4 6.6 4.4 4.8 3.8C2 3.8-1 4-3.4 3.6Z', STEEL, () => { ellipse(2, -3.6, 4, 1, EDGE); ellipse(2, 3.8, 5, 1.2, STEEL_DK); });
  dot(4.4, -0.9, 0.6, '#17191c'); if (near) line('M7 2.6L8.4 2.2', '#17191c', 0.6);
  const horn = 'M1.8-3.4C-1.6-5-3.8-2.4-2.6.4C-1.6 2.6 1.4 2.6 1.9.6C2.2-.8.8-1.6-.2-.8'; line(horn, OUT, 2.9); line(horn, GOLD, 1.9);
  part('M-4.8-4L-3.4-4L-3.4 3.8L-4.8 3.8Z', GOLD, null, 0.7);
}
const gold = era => era >= 5 ? GOLD : '#ece2c8', WHEEL = 6;

// ---------- elefante do time ----------
// Domesticado: manta, faixa na testa e argola, nas cores do time. De guerra: caparazão, torre de madeira com lanceiro e condutor
// no pescoço; Encouraçado (nível 1) = testeira e fileiras de placas; Real (nível 2) = também ponteiras de aço nas presas.
const MANTLE = 'M-6.4-24.4C-2.6-25.4 2-25.4 5-24.1C5.8-20.6 5.8-17.4 5.2-14.6C1.4-13.4-3.4-13.4-6.8-14.6C-7.4-18-7.2-21.4-6.4-24.4Z';
const CAPARISON = 'M-11-21.2C-7-25-2-25.6 3-25.2C6-24.6 8-23.6 9.4-21.4C9.8-17 9.4-12.6 8.4-8.4C6.4-7-8.4-6.6-11.6-8.6C-12.6-13-12.4-17.6-11-21.2Z';
const HEADBAND = 'M.2-8.7C1.8-8.5 2.8-7.4 3.8-6.6C4.8-6 5.5-5 6-3.9L4.6-3C3.4-4.8 1.6-6-.6-6.6Z', HEADPLATE = 'M-.6-8.7C1.6-8.8 2.8-7.4 3.8-6.6C5.6-5.6 6.5-3.4 6.6-1C6.7 .8 6.5 2.2 6 3.4L4.6 2.2C4.6-.4 3.6-2.6 1.2-3.8C-.2-4.8-1-6.4-.6-8.7Z';
const TUSK_TIP = 'M6.6 6.9C8.2 6.9 9.8 6.4 11.4 5.2L14.6 2.6C13.4 6.4 10.4 8.6 6.9 8.9Z';
function drawMount(f, color, era) {
  if (f.type === 'warelephant' && f.civ === 'egypt') return drawEgyptElephant(f, color, era);
  const war = f.type === 'warelephant', W = f.hitFlash ? WHITE : null, k = SIZE.elephant, trim = era >= 5 ? GOLD : '#ece2c8', plates = f.tier > 0, iron = f.tier > 1;
  const hi = tint(color, 1.25), lo = tint(color, 0.7), b = blow(f);
  const man = (x, y, r, fn) => at(x, y, r, () => { ctx.scale(1 / k, 1 / k); fn(); });   // gente na escala das tropas
  ctx.scale(k, k);
  if (f.attackAnim > 0) ctx.translate(Math.sin(f.attackAnim / 0.3 * Math.PI) * 2, 0);
  drawElephant(f, W, {
    body() {
      if (!war) {
        if (era >= 4) part('M-11-21.2C-7-25-2-25.6 3-25.2C6-24.6 8-23.6 9.4-21.4C9.8-17 9.4-12.6 8.4-8.4L6-10L3.4-7.8L.6-10L-2.4-7.8L-5.4-10L-8.6-8L-11.6-9.6C-12.6-13.6-12.4-17.6-11-21.2Z', color, () => { ellipse(-5, -22, 6, 5, hi); ellipse(9, -14, 2.4, 9, lo); line('M-12-12C-7-10.4 5-10.6 9.4-12', trim, 1.3); if (era >= 5) { line('M-12-17C-6-15 5-15.4 9.6-17', GOLD, 1.1); for (const x of [-8, -3, 2, 7]) dot(x, -13.6, 1, GOLD); } }, .8);
        if (era >= 5) {   // V: palanquim vazio com dossel
          part('M-9-25L4-25L3-30.6L-8-30.6Z', '#9b6d42', () => line('M-9-27.6H4', GOLD, 1), .8);
          for (const x of [-7.6, 2.6]) stick(x, -30.6, x, -42, 1.1, GOLD);
          part('M-11-41L-2.6-48L6-41L3.6-39.4L1-41L-2.4-39.4L-5.8-41L-8.6-39.4Z', color, () => { line('M-10.6-41H5.6', GOLD, 1.3); fill('M-2.6-48L6-41L0-40.6Z', lo); }, .9); dot(-2.6, -49, 1.3, GOLD);
        }
        part(MANTLE, color, () => { ellipse(-3.6, -22, 3.4, 5, hi); ellipse(5.4, -18, 1.8, 7, lo); line('M-7-16.2C-3.4-15-1.4-14.9 5.4-16.2', trim, 1); }, 0.7);
        line('M6.8-23.2C9-19.4 8.4-13.6 5.4-9.4', OUT, 1.9); line('M6.8-23.2C9-19.4 8.4-13.6 5.4-9.4', color, 1.2); dot(6.6, -10.8, 1, OUT); dot(6.6, -10.8, 0.7, GOLD);   // coleira
        return;
      }
      // a torre primeiro (a manta cobre o pé dela); o lanceiro fica dentro
      const tower = fn => at(-2.6, 0, 0, fn);
      tower(() => {
      line('M-9.4-29.6L-9.4-43', OUT, 1.2); line('M-9.4-29.6L-9.4-43', WOOD_LT, 0.7);
      part('M-9.4-43L-18.6-41.6L-16.4-39L-18.6-36.2L-9.4-35.8Z', color, () => { line('M-9.4-40.8L-18-39.6', hi, 1.4); line('M-19-36L-9-35.6', trim, 0.9); }, 0.7);
      part('M-7.8-34L4-34L4-26L-7.8-26Z', '#5a3b22');   // lado de lá, por dentro
      const reach = Math.max(0, b.v), back = Math.max(0, -b.v);
      man(-2.4, -32.6, reach * 0.25, () => {
        arm(3.4, -7.8, 6.4 + reach * 3, -4, 1, tint(era >= 5 ? STEEL : MAIL, 0.75), LEATHER);
        torso(era >= 5 ? 'plateR' : 'mailR', f.team, color, era); const cabeca = () => at(0.9, -13, 0, () => HATS[era >= 5 ? 'helm' : 'coif'](color, era >= 5)); cabeca();
        const hx = b.v ? 2 + reach * 5 - back * 4 : -4.6, hy = b.v ? -5.4 : -4;
        arm(-2.6, -7.6, hx, hy, 1, era >= 5 ? STEEL : MAIL, LEATHER); sobreOmbro(-2.6, -7.6, cabeca);
        at(hx, hy, b.v ? 1.95 : 0.06, () => { ctx.scale(0.86, 0.86); spear(0, color); }); grip(hx, hy, LEATHER);
      });
      });
      part(CAPARISON, color, () => {
        ellipse(-5, -22, 6, 5, hi); ellipse(9, -14, 2.4, 9, lo);
        if (plates) for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const x = -12.6 + i * 2.7 + (r % 2) * 1.3, y = -18.6 + r * 2.7; dot(x, y + 0.35, 1.75, STEEL_DK); dot(x, y, 1.6, STEEL); if (near) dot(x - 0.5, y - 0.5, 0.45, EDGE); }
        line('M-13-10.2C-8-8.4 5-8.6 9.6-10', color, 2.6); line('M-13-9.2C-8-7.4 5-7.6 9.6-9', trim, 1.1);
        if (!plates) for (const [x, y] of [[-8.6, -15], [-2, -13.4], [4.6, -15]]) { dot(x, y, 1.5, trim); dot(x, y, 0.8, lo); }
      }, 0.8);
      tower(() => {
      part('M-8.6-32.4L5-32.4L4.2-23.6L-7.8-23.6Z', '#9b6d42', () => {   // face da torre
        fill('M-9-26.6L6-26.6L6-23L-9-23Z', '#7a5432'); if (near) line('M-6.2-33L-5.6-23M-3-33L-2.8-23M.2-33L.1-23M3-33L2.6-23', '#5a3b22', 0.45);
        if (era >= 5) line('M-9-28.4L6-28.4', GOLD, 0.8);
      }, 0.8);
      line('M-9.2-32.6L5.6-32.6', OUT, 2.2); line('M-9.2-32.6L5.6-32.6', era >= 5 ? GOLD : WOOD_LT, 1.4);
      if (era >= 5) {   // V: cobertura em pavilhão sobre quatro postes, com mastro e bandeira
        for (const x of [-8.4, 4.6]) stick(x, -32.6, x, -53, 1.1, WOOD_LT);
        part('M-12.6-51.6L-2-61.4L8.8-51.6L6-49.4L3.4-51.4L.8-49.4L-2-51.4L-4.6-49.4L-7.4-51.4L-10-49.4Z', color, () => { fill('M-2-61.4L9-51.6L2-51Z', tint(color, .7)); line('M-12-51.8L8.4-51.8', GOLD, 1.3); line('M-2-61L-6.4-51.6M-2-61L2.6-51.6', GOLD, .8); });
        stick(-2, -61, -2, -70, 1, WOOD_LT); part('M-2-70L-13-68.4L-9.4-66.2L-12.4-63.4L-2-64.2Z', color, () => line('M-2.4-67L-9-66.4', GOLD, 1.2), .9); dot(-2, -71, 1.4, GOLD);
      }
      for (const x of [-6.4, -1.8, 2.8]) { dot(x, -29.4, 1.55, OUT); dot(x, -29.4, 1.25, color); dot(x, -29.4, 0.45, trim); }   // escudos na borda
      line('M-6.6-23.4C-7.6-18-7.4-12-6.4-8.2M3.4-23.4C4.4-18 4.2-12 3.4-8.2', OUT, 1.5); line('M-6.6-23.4C-7.6-18-7.4-12-6.4-8.2M3.4-23.4C4.4-18 4.2-12 3.4-8.2', LEATHER, 0.9);   // cintas
      });
      man(6.6, -26, 0.1, () => {   // condutor
        const L = { ...LEG_N, up: 5.4, low: 5.4, bota: true }; leg(0, 0.4, 3.4, 9, -1, L, pants, BOOT, OUT); leg(0, 0.4, 3.4, 9, -1, L, pants, BOOT);
        torso('leatherR', f.team, color, era); const cabeca = () => at(0.9, -13, 0, () => HATS.hood(lo)); cabeca();
        arm(-2.4, -7.6, 6.4, -3.6, 1, '#d9c79c', SKIN); sobreOmbro(-2.4, -7.6, cabeca);
        at(6.4, -3.6, 0.9, () => { stick(0, 3, 0, -9, 1.1, WOOD_LT); line('M0-9C2.6-9.4 3.4-7.4 2.2-6', OUT, 1.9); line('M0-9C2.6-9.4 3.4-7.4 2.2-6', STEEL, 1.1); });
        grip(6.4, -3.6, SKIN);
      });
    },
    ivory() { if (iron) { part(TUSK_TIP, STEEL, () => line('M7 7.2C10 7 12 5.4 14 3.2', EDGE, 0.7), 0.7); line('M6.4 6.6L6.8 9', OUT, 1.6); line('M6.4 6.6L6.8 9', GOLD, 0.9); } },
    head() {
      if (!war && era >= 4) { part(HEADPLATE, era >= 5 ? GOLD : color, () => line('M3.4-6.6C5-4.4 5.6-1 5.4 3', era >= 5 ? '#c99a2e' : trim, .8), .7); if (era >= 5) beastPlume(1.4, -8.6, color, 1.1); return; }
      if (war && plates) { part(HEADPLATE, STEEL, () => { ellipse(1, -7.6, 2.4, 1.2, EDGE); line('M3.4-6.6C5-4.4 5.6-1 5.4 3', STEEL_DK, 0.6); }, 0.7); dot(3.4, -5, 0.9, color); }
      else part(HEADBAND, color, () => line('M-.6-6.4C1.8-5.8 3.6-4.6 4.8-2.8', trim, 0.7), 0.6);
      if (war) part('M1.6-8.2C1.2-10 2.2-11.8 4.2-12.4C4.6-10.6 4.2-8.8 3-7.4Z', color, () => line('M2.2-8L3.8-11.8', hi, 0.6), 0.7);   // penacho
    },
  });
}

// ---------- camelo do time ----------
// Domesticado: xairel entre as corcovas, cabresto e argola nas cores do time. De guerra: manta comprida com franja,
// cavaleiro sentado entre as corcovas, lança comprida (abaixa no golpe) e escudo redondo.
const CAMEL_SMALL = 'M-3-24.2C-1.6-21.8.6-21.8 2.6-24C3.8-20 3.8-16.4 3-12.8C.8-12-2-12-4-12.8C-4.6-16.4-4.2-20.4-3-24.2Z';
const CAMEL_LONG = 'M-9.4-20.8C-6-22.6-2.8-23-1-22C1-21.6 5.4-22.6 8.8-20.8C9.8-17 9.6-13 8.8-9.4C4-7.8-4.6-7.8-9.6-9.6C-10.4-13.4-10.4-17.4-9.4-20.8Z';
const beastCoat = f => f.hitFlash ? WHITE : null;
// Camelo V: flâmula nas costas do cavaleiro
function backBanner(color) {
  stick(-5.6, -1, -9.4, -22, 1.1, WOOD_LT); part('M-9.4-22L-19-20.4L-15.6-18L-18.6-14.6L-8.4-15.6Z', color, () => { line('M-9-19L-16-18.4', GOLD, 1.3); }, .9); dot(-9.6, -23, 1.3, GOLD);
}
function drawCamelMount(f, color, era) {
  if (f.type === 'warcamel' && f.civ === 'egypt') return drawEgyptCamel(f, color, era);
  const war = f.type === 'warcamel', c5 = war && era >= 5, trim = era >= 5 ? GOLD : '#ece2c8', hi = tint(color, 1.25), lo = tint(color, 0.7), b = blow(f);
  ctx.scale(SIZE.camel, SIZE.camel);
  let frente = null;
  drawCamel(f, beastCoat(f), {
    body() {
      if (!war && era >= 4) {   // IV: manta larga e alforjes; V: caparazão com barra de ouro
        part(CAMEL_LONG, color, () => { ellipse(-5, -18, 3.4, 5, hi); ellipse(8, -14, 1.8, 7, lo); line('M-10-11.6C-5-9.8 4-9.8 9.2-11.4', trim, 1.2); if (era >= 5) { line('M-9.8-15.6C-4-14 4-14 9.6-15.4', GOLD, 1.1); for (const x of [-6, -1, 4]) dot(x, -12.6, 1, GOLD); } }, .8);
        if (near && era >= 5) line('M-8.6-9.2L-8.8-6.6M-5.6-8.4L-5.8-5.8M-2.6-8L-2.6-5.4M.4-8L.6-5.4M3.4-8.2L3.6-5.6M6.4-8.8L6.8-6.2', GOLD, 0.9);
        for (const [x, y] of [[-7, -17.4], [4.6, -17.4]]) part(`M${x - 2.8} ${y}L${x + 2.8} ${y}L${x + 2.2} ${y + 5.6}L${x - 2.2} ${y + 5.6}Z`, '#9a6a40', () => { line(`M${x - 3} ${y + 1.8}H${x + 3}`, '#6b4526', 1.2); dot(x, y + 2.6, .7, GOLD); }, .8);
        if (era >= 5) part('M-6-23C-4-27.4 3-27.4 5-23C2-21.6-3-21.6-6-23Z', '#f3ead2', () => line('M-5.4-23.4C-1.4-22 1.6-22 4.6-23.4', GOLD, 1.1), .8);   // fardo de seda
        return;
      }
      if (!war) { part(CAMEL_SMALL, color, () => { ellipse(-1.6, -19, 1.4, 4, hi); line('M-4.2-14.6C-2-13.8.8-13.8 3.2-14.6', trim, 1); }, 0.7); return; }
      part(CAMEL_LONG, color, () => { ellipse(-5, -18, 3.4, 5, hi); ellipse(8, -14, 1.8, 7, lo); line('M-10-11.6C-5-9.8 4-9.8 9.2-11.4', trim, 1.2); for (const [x, y] of [[-6.6, -15], [5.8, -15]]) { dot(x, y, 1.3, trim); dot(x, y, 0.6, lo); } }, 0.8);
      if (c5) { for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const x = -8 + i * 2.5 + (r % 2) * 1.2, y = -18.4 + r * 2.5; dot(x, y + .3, 1.5, STEEL_DK); dot(x, y, 1.3, STEEL); } line('M-9.8-13C-4-11.2 4-11.2 9.4-12.8', GOLD, 1.4); }
      if (near) line('M-8.6-9.2L-8.8-7.4M-5.6-8.4L-5.8-6.6M-2.6-8L-2.6-6.2M.4-8L.6-6.2M3.4-8.2L3.6-6.4M6.4-8.8L6.8-7', trim, 0.8);   // franja
      part('M-3.6-23.8C-3.4-25.2-2.4-25.2-1.6-24.4C-.4-23.6 1-23.6 2-24.4C2.8-25 3.6-24.8 3.8-23.4C2.6-20.8-2.4-20.8-3.6-23.8Z', LEATHER);   // sela no vão das corcovas
      const plate = era >= 4, sleeve = plate ? MAIL : '#d9c79c', RL = { ...LEG_N, up: 5.6, low: 6, bota: true };
      leg(0.2, -23.4, 3.4, -13.6, -1, RL, pants, BOOT, OUT); leg(0.2, -23.4, 3.4, -13.6, -1, RL, pants, BOOT);
      const low = b.v !== 0;
      at(0.1, -23.8, (f.walking ? 0.1 : 0) + b.v * 0.14, () => {
        if (c5) { mantleV(color, f.walking ? 3 : .6, -3.4); backBanner(color); }
        arm(3.4, -7.8, 6.6, -3.4, 1, tint(sleeve, 0.75), LEATHER); at(6.2, -4.6, 0, () => { ctx.scale(0.8, 0.8); shield('round', color, era); });
        torso(plate ? 'mailR' : 'leatherR', f.team, color, era); const cabeca = () => at(0.9, -13, 0, () => HATS[c5 ? 'armet' : plate ? 'coif' : 'hood'](color, era >= 5)); cabeca();
        const hx = low ? 0.6 + Math.max(0, b.v) * 5 + Math.min(0, b.v) * 3 : -4.8, hy = low ? -5 : -3.6;
        arm(-2.6, -7.6, hx, hy, 1, sleeve, LEATHER); sobreOmbro(-2.6, -7.6, cabeca);
        const lanca = () => { at(hx, hy, low ? 1.75 : -0.06, () => { stick(0, 9, 0, -24, 1.3, WOOD_LT); part('M-1.6-23.4L0-30.4L1.6-23.4L0-22Z', STEEL); if (!low) part('M.6-21.4L8-20L6-18L8-15.6L.6-15.4Z', color, near && (() => line('M1-18.4L6-18', trim, 0.8)), 0.7); });
          grip(hx, hy, LEATHER); };
        if (low) frente = () => at(0.1, -23.8, (f.walking ? 0.1 : 0) + b.v * 0.14, lanca); else lanca();
      });
    },
    front() { if (frente) frente(); },
    head() {   // cabresto, borla e argola
      line('M3.8-2.6L3 3M-1.6 1.6L3.2 1.4', OUT, 1.6); line('M3.8-2.6L3 3M-1.6 1.6L3.2 1.4', color, 1);
      if (!war && era >= 5) beastPlume(-.2, -3.4, color, .9);
      if (c5) { part('M-1.4-3C.6-4.6 3-3.2 4.4-1.6L6.6 1.4L4.6 2.6C2.8.8.8.2-1 .2Z', STEEL, () => line('M0-2.4L5.4 1', GOLD, 1), .9); part('M-.4-3.6C-3-6.4-3-10.6-.6-12.4C-.2-10.4.8-9.8 1.8-9.8C1.8-11.6 3.2-12.6 4.8-12.2C3.6-10.8 3.4-9 3.8-7.8C2.6-8 1.8-6 1.6-3.8Z', color, null, .9); line('M-.6-3.4L2.2-3.4', GOLD, 1.3); }
      dot(3.2, 3.2, 0.9, OUT); dot(3.2, 3.2, 0.6, GOLD); if (war) { line('M3.2 3.6L2.8 6.6', OUT, 1.8); line('M3.2 3.6L2.8 6.6', color, 1.1); }
    },
  });
}

// ---------- búfalo do time e Carro de bois ----------
const OX_CLOTH = 'M-8.6-18.8C-6.4-19.2-4.6-19.8-3-21.2C-1.8-17.4-2-13.4-3-10C-5-9.4-7.4-9.8-9.2-10.4C-9.8-13.4-9.6-16.4-8.6-18.8Z';
function drawOx(f, color, era) {
  if (f.type === 'donkeycart') return drawEgyptDonkeyCart(f, color, era);
  if (f.type === 'oxcart' && f.civ === 'egypt') return drawEgyptOxCart(f, color, era);
  const cart = f.type === 'oxcart', trim = era >= 5 ? GOLD : '#ece2c8', turn = f.walking ? G.time * 1.25 * TAU / SPOKES * 2 : 0.3;
  const ox = () => { ctx.save(); ctx.scale(SIZE.buffalo, SIZE.buffalo); drawBuffalo(f, beastCoat(f), {
    body() {
      if (cart) { part('M-2.4-22.6C-.8-19.4-.8-13-2-8.8L-4.2-9.4C-3.2-13-3.4-18.4-4.6-20.8Z', LEATHER, null, 0.7); line('M-3-15.4L-15-13.2', OUT, 2.2); line('M-3-15.4L-15-13.2', WOOD_LT, 1.4); return; }   // peitoral e varal
      if (era >= 4) part('M-11-18.8C-7-21-4-22-1.6-23C.4-18 .2-12 -1-7L-3-8.4L-5.2-6.6L-7.4-8.6L-9.6-7L-11.4-9C-12.4-12.4-12.2-15.8-11-18.8Z', color, () => { ellipse(-7.4, -16, 2, 5, tint(color, 1.25)); line('M-11.6-10.6C-8-9.2-4-9.2-1-10.4', trim, 1.3); if (era >= 5) { line('M-11.6-15C-8-13.6-4-13.8-.4-15.4', GOLD, 1.1); for (const x of [-8.6, -5.2, -2]) dot(x, -12.4, .9, GOLD); } }, .8);
      part(OX_CLOTH, color, () => { ellipse(-7.4, -16, 1.6, 4, tint(color, 1.25)); line('M-9.8-11.8C-7.4-11-5-10.8-2.4-11.6', trim, 1.1); }, 0.7);
    },
    head: cart || era < 4 ? null : () => {   // IV: ponteiras no chifre; V: testeira de ouro e penacho
      for (const [x, y] of [[.9, -14.1]]) { dot(x, y, 1.6, OUT); dot(x, y, 1.1, era >= 5 ? GOLD : STEEL); }
      line('M2.8-12.4C4.2-13 5-11.8 5.2-10.4', era >= 5 ? GOLD : STEEL, 1.4);
      if (era >= 5) { part('M1-5C3.4-5 5-3 5.6-.6L3.8.4C3.2-1.6 2-2.8.2-3Z', GOLD, null, .8); beastPlume(-1.4, -7.6, color, 1.1); }
    },
  }); ctx.restore(); };
  if (!cart) { ox(); return; }
  at(-19, 0, 0, () => {   // caixa do carro, carregada
    wheel(1.6, -8, 7, turn, true);
    beam(12, -13.6, 22, -14.8, 1.6);
    for (const [x, y, r, c] of [[-7, -21, 4.2, '#c9ab74'], [0, -22.4, 4.6, '#d8bd88'], [6.6, -21, 4, '#b99a64']]) { ellipse(x, y, r + 0.5, r * 0.9 + 0.5, OUT); ellipse(x, y, r, r * 0.9, c); ellipse(x - 1, y - 1.4, r * 0.5, r * 0.35, tint(c, 1.18)); }   // sacos
    if (near) line('M0-26.4L0-28M6.6-24.6L6.8-26M-7-24.8L-7.2-26.2', '#7a5432', 1.2);
    part('M-13.6-20.6L13.4-20.6L12-10.4L-12-10.4Z', WOOD_LT, () => {
      fill('M-15-13.4L15-13.4L15-9L-15-9Z', '#7a5432'); line('M-14-17L14-17', '#7a5432', 0.8);
      if (near) line('M-8.6-21L-8-10M-3-21L-2.8-10M3-21L2.8-10M8.6-21L8-10', '#5a3b22', 0.6);
    });
    part('M-7.6-21L7.6-21L7.2-13.6L3.6-15L0-13.2L-3.6-15L-7.2-13.6Z', color, () => { ellipse(-4.4, -19.8, 3, 1.6, tint(color, 1.25)); line('M-8-19.4L8-19.4', trim, 1); }, 0.8);   // pano do time
    if (era === 4) {   // IV: toldo de lona sobre a carga
      for (const x of [-11.4, 11.4]) line(`M${x} -20L${x} -30`, OUT, 2.4), line(`M${x} -20L${x} -30`, WOOD_LT, 1.4);
      part('M-14-27C-12-36-4-39 0-39C6-39 13-36 14.6-27C10-29 6-28 3-26.6C0-29-4-29-6.6-26.6C-9-28.4-11.6-28.8-14-27Z', '#e8dcc0', () => { fill('M4-40L16-30L14-26L6-28Z', '#c9bb9a'); line('M-6.6-27C-7-33-4-38-.6-38.8M3-26.8C3.6-33 2-37.6 0-38.8', '#a8987a', 0.8); line('M-13-29C-6-33 6-33 13.6-29', color, 2.4); });
    }
    if (era >= 5) {   // V: toldo do time com franja dourada e lanterna
      for (const x of [-12.4, 12.4]) line(`M${x} -20L${x} -33`, OUT, 2.6), line(`M${x} -20L${x} -33`, GOLD, 1.5);
      part('M-15-31L-8-40L8-40L15.4-31L11.6-28.6L7.8-31L4-28.6L0-31L-4-28.6L-7.8-31L-11.6-28.6Z', color, () => { fill('M3-40L9-40L16-31L11-29Z', tint(color, 0.72)); line('M-14.6-31.4L15-31.4', GOLD, 1.6); line('M-2.6-40L-4-29M4-40L6.4-29', GOLD, 0.9); });
      dot(0, -41.4, 2, OUT); dot(0, -41.4, 1.4, GOLD);
      line('M13-33L17-31L17-28', OUT, 1.4); dot(17, -26.4, 3.6, 'rgba(255,214,110,.35)'); dot(17, -26.4, 2.2, OUT); dot(17, -26.4, 1.6, '#ffdf8a');
    }
    wheel(-1.6, -7.2, 7.2, turn);
    if (era >= 5) { ctx.strokeStyle = GOLD; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(-1.6, -7.2, 6.4, 0, TAU); ctx.stroke(); }
    if (era === 4) { ctx.strokeStyle = '#9aa0a8'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(-1.6, -7.2, 6.4, 0, TAU); ctx.stroke(); }
  });
  at(9, 0, 0, ox);
}

// ---------- enfeites por era dos animais domados ----------
function beastPlume(x, y, color, k = 1) {
  at(x, y, 0, () => { ctx.scale(k, k); part('M0 0C-1.6-3-1-6 1.6-7.4C1.4-5.6 2.2-5 3.2-5C3.2-6.6 4.6-7.4 6-7C4.6-6 4.2-4.6 4.4-3.4C3.2-3.6 2-2.4 1.6.2Z', color, () => line('M.6-1C0-3 .2-4.8 1-6', 'rgba(255,255,255,.4)', .6), .8); line('M-.6.2L2.4 0', GOLD, 1.2); });
}

// ---------- ovelha e cabra do time ----------
// Pano do time no lombo, coleira e sino. Paradas, pastam (como as selvagens).
const FLOCK_CLOTH = { tamesheep: 'M-5.2-15.6C-3.4-17.2.2-17.4 2.2-15.6C3.4-12.6 3.2-9.4 2.2-6.4C.2-5.2-3-5.2-5-6.4C-6.2-9.4-6.2-12.8-5.2-15.6Z', tamegoat: 'M-5.4-16C-2.6-15.6.4-15.7 2.6-16.2C3.6-13.2 3.4-10 2.6-7C0-6.4-3-6.8-5-7.6C-6-10.4-6-13.4-5.4-16Z' };
function drawFlock(f, color, era) {
  const sheep = f.type === 'tamesheep', k = SIZE[sheep ? 'sheep' : 'goat'], trim = era >= 5 ? GOLD : '#ece2c8';
  ctx.scale(k, k);
  (sheep ? drawSheep : drawGoat)(f, beastCoat(f), {
    body() {
      if (era <= 2) {   // II: só a corda no pescoço e uma tira do time
        const d = sheep ? 'M6-14.6C8-12.4 8-9 5.8-6.4' : 'M3-16C4.8-13 4.6-10 3-7.6';
        line(d, OUT, 2); line(d, '#c9a96a', 1.1);
        part(sheep ? 'M6-7.4L4.4-3.6L6.2-4.2L7.4-3.4L7.2-7Z' : 'M3.2-8.6L1.8-4.8L3.4-5.4L4.6-4.6L4.4-8.2Z', color, null, .7); return;
      }
      if (era >= 4) {   // IV: manta comprida com franja; V: caparazão de ouro
        const d = sheep ? 'M-8.4-14C-6-18 1-18.4 4-16C5.4-12 5-7.6 4-4.4L2-5.6L0-3.6L-2-5.4L-4.2-3.4L-6.2-5.4L-8.6-4.2C-9.6-7.4-9.6-11-8.4-14Z' : 'M-8.6-15.4C-5.4-16.8 1-16.6 4-17C5.4-13 5-8.6 4-5.4L2-6.6L0-4.6L-2-6.4L-4.2-4.4L-6.2-6.4L-8.6-5.2C-9.8-8.4-9.8-12.2-8.6-15.4Z';
        part(d, color, () => { ellipse(-5, -13, 2, 3.6, tint(color, 1.25)); ellipse(3, -9, 1.4, 5, tint(color, .7)); line('M-9-7.4C-5-6 1-6 4.6-7.2', trim, 1.3); if (era >= 5) { line('M-9.4-12C-5-10.6 1-10.6 5-12', GOLD, 1); for (const x of [-5.6, -2.2, 1.2]) { line(`M${x} -15.4L${x} -12.6`, '#f1ead8', .8); line(`M${x - 1.3} -14H${x + 1.3}`, '#f1ead8', .8); } } }, .8);
      }
      part(FLOCK_CLOTH[f.type], color, () => { ellipse(-3.8, -13, 1.4, 3, tint(color, 1.25)); line(sheep ? 'M-6-8C-3.4-6.6.2-6.6 3-8' : 'M-6-9.2C-3.4-8.2.4-8 3.2-8.8', trim, 1); }, 0.7);
      if (sheep) { line('M6-14.6C8-12.4 8-9 5.8-6.4', OUT, 2.4); line('M6-14.6C8-12.4 8-9 5.8-6.4', color, 1.6); dot(6.6, -5.6, 1.25, OUT); dot(6.6, -5.6, 0.85, GOLD); }
    },
    head() { if (era >= 4 && sheep) { line('M-1.6 3C.8 4.4 2.6 3.8 3.8 2.6', OUT, 2.2); line('M-1.6 3C.8 4.4 2.6 3.8 3.8 2.6', LEATHER, 1.4); dot(1.2, 5, 1.5, OUT); dot(1.2, 5, 1.1, GOLD); }
      if (era >= 5) beastPlume(-.4, -3.4, color, .85);
      if (!sheep) { if (era <= 2) return; line('M-2.6-1.8C-2.2.6-1.2 2.4.6 3.2', OUT, 2); line('M-2.6-1.8C-2.2.6-1.2 2.4.6 3.2', color, 1.3); dot(0.2, 4.2, 1.1, OUT); dot(0.2, 4.2, 0.75, GOLD); } },
  });
}

// ---------- feras do time ----------
// Domada: manta curta e coleira grossa de couro com argola. De guerra: manta de couro e malha com peitoral, coleira de
// cravos e testeira de aço (dourada na Era V). O Leão leva a juba por cima da coleira; Tigre e Pantera, manta justa.
const PELT = {
  cat: 'M-5.6-16.6C-3-15.8-.4-15.5 1.8-15.8C2.5-12.8 2.3-9.8 1.4-7.2C-1-6.6-3.4-7.2-5.2-8.4C-6-11-6.2-14-5.6-16.6Z',
  catWar: 'M-9.4-17C-5.8-16.6-1.4-15.2 1.4-15.8C3.6-16.4 5.2-17.6 7-17.5C8.2-13.6 7.6-9.4 5.8-6C1.6-5.6-3.4-7-7.8-7.8C-9.6-10.6-10-14-9.4-17Z',
  bear: 'M-5.8-19.6C-3-19.4-.6-19.2 1.8-20.2C2.6-16 2.4-11.6 1.4-7.4C-1.2-6.8-3.8-7-5.6-7.8C-6.6-11.6-6.6-15.8-5.8-19.6Z',
  bearWar: 'M-10-18.4C-6-20-2-19.2 1.4-20C4-21.2 6.4-21.8 8.4-20.4C9.4-15.4 9-10 7.2-6.4C2-5.2-4.6-6-9.4-7C-11-10.6-11.2-14.8-10-18.4Z',
};
function drawFera(f, color, era) {
  const war = f.type.startsWith('war'), base = f.type.replace(/^(war|tame)/, ''), kind = base === 'panther' && (f.civ ?? G.civ?.[f.team]) === 'egypt' ? 'leopard' : base, bear = kind === 'bear', trim = era >= 5 ? GOLD : '#ece2c8', metal = era >= 5 ? GOLD : STEEL;
  const hi = tint(color, 1.25), lo = tint(color, 0.7), k = SIZE[kind], u = { ...f, id: 1 };   // id ímpar = leão de juba
  ctx.scale(k, k);
  if (f.attackAnim > 0) ctx.translate(Math.sin(f.attackAnim / 0.3 * Math.PI) * 3, 0);   // bote
  const dress = {
    body() {
      if (!war && era >= 5) { part(bear ? 'M-10.6-18C-7-20.8 0-20.4 3.6-20.2C4.8-15.4 4.4-9.6 3-4.4L1-6L-1.6-4L-4-6.2L-6.6-4.2L-8.6-6.4L-10.8-5.4C-12-9.6-12-14.4-10.6-18Z' : 'M-9.8-15C-7-17.4 0-16.4 3-16C4.2-12.6 3.8-8.4 2.8-4.6L1-6L-1.4-4.2L-3.6-6L-6-4.4L-8-6.2L-10-5.4C-11-8.4-11-12-9.8-15Z', color, () => { ellipse(-5, -13, 2.4, 4, hi); ellipse(2, -9, 1.6, 6, lo); line(bear ? 'M-11-8C-6-6.4 0-6.6 3.8-8' : 'M-10-7.8C-6-6.4 0-6.6 3.4-8', GOLD, 1.4); for (const x of [-7, -3, 1]) dot(x, bear ? -12 : -10.6, .9, GOLD); }, .8); return; }
      if (!war) { part(PELT[bear ? 'bear' : 'cat'], color, () => { ellipse(-4, bear ? -16.4 : -14, 1.5, 3.6, hi); line(bear ? 'M-7-9.4C-4-8.4-1-8.4 2.4-9' : 'M-6.6-9.8C-4-8.6-1-8.2 2.4-8.8', trim, 1.1); }, 0.7); return; }
      const y = bear ? -2.6 : 0;
      part(PELT[bear ? 'bearWar' : 'catWar'], color, () => {
        ellipse(-6, -14.4 + y, 3, 3, hi); ellipse(6.6, -10, 1.8, 5, lo);
        if (bear) { ctx.fillStyle = STEEL_DK; ctx.fillRect(-7.6, -17.4, 13, 6.6); if (near) for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const x = -7 + i * 2 + (r % 2), yy = -16.6 + r * 2.1; dot(x, yy, 1.15, '#6b737c'); dot(x - 0.15, yy - 0.2, 0.9, STEEL); } line('M-8-17.6L6-17.6M-8-10.6L6-10.6', trim, 0.9); }   // urso: chapa de escamas no lombo
        line(bear ? 'M-11.4-8.6C-5-7.2 3-7 8.4-8.2' : 'M-10.4-9.6C-6-8.6-1-7.2 6.8-7.6', trim, 1.2);
        if (!bear) for (const [px, py] of [[-6.4, -12.4], [-1.6, -11.6], [3.4, -11.8]]) { dot(px, py, 1.15, trim); dot(px, py, 0.55, lo); }
      }, 0.8);
      if (era >= 5) for (const x of (bear ? [-8, -4, 0, 4] : [-7, -3.4, .2, 3.8])) part(`M${x - 1.6} ${bear ? -19 : -16}L${x - .4} ${bear ? -24.4 : -21}L${x + 1.6} ${bear ? -19 : -16}Z`, GOLD, () => line(`M${x} ${bear ? -23 : -20}V${bear ? -19 : -16}`, '#fff3c4', .6), .7);   // V: crista de pontas no lombo
      if (kind === 'lion') { line('M6.6-17C9-13.8 8.4-9.4 5.8-6.4', OUT, 2.4); line('M6.6-17C9-13.8 8.4-9.4 5.8-6.4', LEATHER, 1.6); }   // peitoral só no leão: nos outros a coleira já é a faixa
    },
    neck() {
      if (kind === 'lion') return;   // a juba cobre
      const d = war ? (bear ? 'M1.9-2.4C3-.4 2.9 1.8 1.9 3.8' : 'M1.6-2.8C2.6-1 2.4 1 1.4 2.8') : bear ? 'M1.2-5C3.4-1.6 3 3 .8 6.4' : 'M.8-5.4C2.8-2 2.4 2.4.4 5.2', p = war ? (bear ? [[2.5, -0.5], [2.45, 1.9]] : [[2.1, -1.1], [2, 1.1]]) : bear ? [[2.4, -2.4], [2.9, 0.6], [2.4, 3.6]] : [[2, -2.6], [2.2, 0], [1.6, 2.6]];
      line(d, OUT, war ? 2.3 : 3.4); line(d, war ? LEATHER : color, war ? 1.4 : 2.4);
      if (war) for (const [x, y] of p) { line(`M${x} ${y}L${x + 1} ${y - 0.15}`, OUT, 1.15); line(`M${x} ${y}L${x + 0.95} ${y - 0.15}`, metal, 0.65); }   // cravos
      else { const [x, y] = [bear ? 0.8 : 0.4, bear ? 6.8 : 5.8]; dot(x, y, 1.3, OUT); dot(x, y, 0.9, GOLD); }
    },
    head() {
      if (era >= 5 && kind !== 'lion') beastPlume(bear ? -.6 : -.4, bear ? -5.6 : -5, war ? '#f3ead2' : color, bear ? 1.1 : .95);
      else if (era >= 5) beastPlume(1, -6.6, war ? '#f3ead2' : color, 1.05);
      if (war) {
        part(bear ? 'M-1.4-5.5C1.4-5.9 3.6-4.4 5.4-2.4L8-1.9L7.6-.9L4.4-1C2.6-2.8.6-3.4-1.6-3.2Z' : 'M-1.3-5C1.2-5.4 3.2-4.2 4.3-2.4L6-1.8L5.6-1L3.6-1.2C2.2-2.6.4-3.2-1.5-3Z', metal, () => line(bear ? 'M-1-5C1.6-5 3.6-3.8 5.2-2.2' : 'M-.8-4.6C1.4-4.6 3-3.6 4.2-2', era >= 5 ? '#fff3c4' : EDGE, 0.5), 0.7);
        if (near) dot(bear ? 2 : 1.4, bear ? -4 : -3.7, 0.7, color);
      } else if (kind === 'lion') { line('M4.6 3.2C2.6 4.6 0 4.8-1.8 3.8', OUT, 1.9); line('M4.6 3.2C2.6 4.6 0 4.8-1.8 3.8', color, 1.2); dot(1.6, 5.2, 1.1, OUT); dot(1.6, 5.2, 0.75, GOLD); }   // focinheira do time
    },
  };
  if (bear) drawBear(u, beastCoat(f), dress); else drawCat(u, beastCoat(f), kind, dress);
}

// Guardado no Cercado ou no Aprisco (small: pasta, cada um numa pose): parado, dentro do cache do prédio (render/buildings.js)
export function drawPenned(type, team, i, sx, sy) {
  const small = FIGURES[type] === drawFlock, now = G.time, u = { type, team, id: i, state: small ? 'idle' : 'tame', phase: i * 1.3, tier: 0, cooldown: 9, attackAnim: 0 };
  G.time = 0; near = cam.zoom >= 0.7;
  ctx.save(); ctx.translate(sx, sy); ctx.scale(cam.zoom * (i % 2 ? -0.86 : 0.86), cam.zoom * 0.86);
  const fera = FIGURES[type] === drawFera;
  ellipse(0, 0, small ? 10 : fera ? 13 : 21, small ? 3 : fera ? 4 : 6, 'rgba(12,16,8,.28)'); FIGURES[type](u, TEAM_COLORS[team], 3);
  ctx.restore(); G.time = now;
}

const drawMercFig = (u, color, era) => u.civ === 'egypt' ? EGYPT_MERCS[u.type](u, color, era) : ((u.fr && FRANCE_MERCS[u.type]) || MERCS[u.type])(u, color, era);   // mercenários: desenho próprio (merc-art.js)
export const FIGURES = { axeman: drawMercFig, slinger: drawMercFig, paveser: drawMercFig, greatsword: drawMercFig, blackknight: drawMercFig, villager: drawVillager, soldier: drawInfantry, maceman: drawInfantry, royalarcher: drawBowman, confessor: drawCleric, preacher: drawCleric, swordsman: drawInfantry, templar: drawInfantry, warden: drawInfantry, archer: drawBowman, skirmisher: drawSkirmisher, cavalry: drawRider, scout: drawRider, horsearcher: drawRider, lancer: drawRider, royalknight: drawRider, ambusher: drawAmbusher, cleaver: drawCleaver, roper: drawRider,
  champion: drawInfantry, crossbow: drawShooter, arquebus: drawShooter, healer: drawCleric, priest: drawCleric, catapult: drawEngine, bombard: drawEngine, ram: drawRam, tameelephant: drawMount, warelephant: drawMount, tamecamel: drawCamelMount, warcamel: drawCamelMount, tamebuffalo: drawOx, oxcart: drawOx, donkeycart: drawOx, tamesheep: drawFlock, tamegoat: drawFlock,
  tamebear: drawFera, tamelion: drawFera, tametiger: drawFera, tamepanther: drawFera, warbear: drawFera, warlion: drawFera, wartiger: drawFera, warpanther: drawFera };

// ---------- quadros guardados ----------
// Desenhar em curvas custa ~10× o boneco antigo. Por isso cada pose vira um quadro
// guardado (cache.js) e todas as tropas iguais carimbam o mesmo: passo em 12 quadros,
// golpe em 8. `frameOf` reduz a unidade ao que o desenho lê; campo novo lido por um
// desenho daqui TEM de entrar na `sig`, senão a figura sai com a pose de outra.
const TOOL_RATE = { axe: 11, pick: 7, hammer: 13, sickle: 9, basket: 6 }, STEPS = 12, IDLE = 1.9;
const hauls = u => !!u.carry && !u.working && (u.haul || cityOn(u.team, 'wheelbarrow') || cityOn(u.team, 'cart'));   // u.haul: Debug vitrine
const VTECH = ['axe', 'mining', 'bowsaw', 'wheelbarrow', 'cart'];
const frac = v => v - Math.floor(v);
function frameOf(u, era) {
  const beast = [drawMount, drawCamelMount, drawOx, drawFlock, drawFera].includes(FIGURES[u.type]), horse = !!HORSE_C[u.type] || u.type === 'blackknight', cleric = u.type === 'healer' || u.type === 'priest' || u.type === 'confessor' || u.type === 'preacher', siege = u.type === 'catapult' || u.type === 'bombard' || u.type === 'ram', carried = u.type === 'ram' && (u.civ ?? G.civ?.[u.team]) === 'egypt', shoots = UNITS[u.type].rng > 1 && !siege && !cleric, kind = u.type === 'villager' && u.working ? toolOf(u) : null;
  const f = { type: u.type, team: u.team, id: 0, fem: !!u.fem, tier: tierOf(u), walking: !!u.walking, working: !!kind || (cleric && !!u.working), state: u.state, gatherType: u.gatherType, carry: u.carry ? 1 : 0, carryType: u.carry ? u.carryType : null, hitFlash: u.hitFlash > 0 ? 1 : 0, attackAnim: 0, cooldown: 9 };
  let k = 0, T = 0;
  if (beast) {   // passo em 12 quadros; parado, tromba e orelha num vaivém de 16
    const small = FIGURES[u.type] === drawFlock, graze = small && !f.walking, fera = FIGURES[u.type] === drawFera, trunk = FIGURES[u.type] === drawMount || fera, gallop = (u.type === 'warcamel' || fera && !UNITS[u.type].tamed) && f.walking, v = gallop ? 2.6 : f.walking ? 1.25 : graze ? 0.35 / TAU : fera ? 1.5 / TAU : 0.2, n = f.walking ? STEPS : graze ? 24 : trunk ? 16 : 1; k = Math.floor(frac(G.time * v + u.id * 0.16) * n);
    T = f.walking || graze ? k / n / v : 0; f.id = small ? 1 : 0; f.phase = k / n * TAU; f.state = f.state === 'attack' ? 'attack' : graze ? 'idle' : 'tame'; f.mad = f.state === 'attack' && !f.walking; if (gallop) f.state = 'flee';   // galope = corrida do bicho
  }
  else if (siege && !(carried && f.walking)) { if (f.walking) { const v = WHEEL * SPOKES / TAU; k = Math.floor(frac(G.time * v + u.id * 0.16) * 6); T = k / 6 / v; } }   // a roda se repete a cada raio
  else if (f.walking) { const v = horse ? 2.55 : 2.07; k = Math.floor(frac(G.time * v + u.id * 0.16) * STEPS); T = k / STEPS / v; }
  else if (kind) { const v = TOOL_RATE[kind] / TAU; k = Math.floor(frac((G.time + u.id * 0.37) * v) * STEPS); T = k / STEPS / v; }
  else if (cleric && u.working) { const v = 10 / TAU; k = Math.floor(frac(G.time * v + u.id * 0.16) * 8); T = k / 8 / v; }
  else if (horse) { const v = IDLE / TAU; k = Math.floor(frac(G.time * v + u.id * 0.16) * 8); T = k / 8 / v; }
  if (u.attackAnim > 0) f.attackAnim = Math.ceil(Math.min(1, u.attackAnim / 0.3) * 8) / 8 * 0.3 - 0.01;
  else if (u.type === 'catapult') f.cooldown = u.cooldown > 1 ? 3 : 0;
  else if (u.type === 'ram') f.cooldown = u.state === 'attack' && u.cooldown <= 1 ? 0 : 3;
  else if (siege) f.cooldown = 0;
  else if (u.state === 'attack' && !u.walking) {   // recarga: só o que muda a pose (recuo antes do golpe, corda puxada)
    const q = shoots ? UNITS[u.type].cd / 10 : 0.07;
    f.cooldown = Math.min(shoots ? 9 : 0.35, Math.max(0, Math.round(u.cooldown / q) * q));
  }
  f.haul = u.haul; f.haulOld = u.haulOld; f.era = era;
  if (french(u) && (FRANCE_MERCS[f.type] || ['maceman', 'lancer', 'cleaver'].includes(f.type))) f.fr = 1;
  if (f.type === 'archer' && f.tier === 2 && u.look !== 'ingleses') f.franco = 1;   // Franco-arqueiro (França); o do arco longo é o dos Ingleses
  f.rest = u.type === 'villager' && rests(u) ? 1 : 0;
  f.relic = u.relic || '';
  f.civ = u.civ ?? ((['villager', 'ram', 'catapult', 'priest', 'warcamel', 'oxcart', 'warelephant', 'tamepanther', 'warpanther'].includes(u.type) || UNITS[u.type].merc) && G.civ?.[u.team] === 'egypt' ? 'egypt' : '');
  if (u.type === 'catapult') f.heavy = cityOn(u.team, 'counterweight') ? 1 : 0;
  f.charged = UNITS[u.type].charge && chargeUp(u) ? 1 : 0;
  const tech = u.type === 'villager' ? VTECH.map(t => cityOn(u.team, t) ? 1 : 0).join('') : u.type === 'catapult' ? +cityOn(u.team, 'counterweight') : '';
  f.sig = ['uf', f.type, f.fem ? 'f' : '', f.team, era, f.tier, f.walking ? 'w' : kind || (f.working && 'c') || (f.state === 'attack' ? 'a' : ''), k, f.attackAnim.toFixed(2), f.cooldown.toFixed(2), f.carryType, f.rest, f.haul, f.haulOld ? 1 : 0, f.hitFlash, f.charged, f.relic, f.civ, f.franco, f.fr, tech, cam.zoom >= 0.7 ? 1 : 0].join('|');
  f.T = T; return f;
}
const greekHoplite = f => f.civ === 'greek' && f.type === 'soldier';   // o Hoplita, ainda só no Debug civilizações
// caixa do quadro em px do mundo [esquerda, cima, direita, baixo]: cabe a arma na pose mais aberta
function boxOf(f) {
  const hit = f.attackAnim > 0 || f.state === 'attack';
  if (greekHoplite(f)) return [24, 52, 34, 8];
  if (f.civ === 'egypt' && UNITS[f.type].merc) return { axeman: [26, 46, 28, 8], slinger: [22, 44, 44, 8], paveser: [24, 42, 48, 8], greatsword: hit ? [34, 56, 40, 8] : [24, 52, 22, 8], blackknight: hit ? [54, 62, 44, 10] : [44, 52, 46, 10] }[f.type];   // Egito (egypt-mercs.js): o carro é bem mais largo
  if (f.type === 'blackknight') return hit ? [36, 70, 42, 8] : [26, f.fr ? 60 : 56, 28, 8];
  if (f.type === 'greatsword') return hit ? [44, 60, 46, 8] : [24, f.fr ? 52 : 44, 28, 8];
  if (f.type === 'axeman') return hit ? [30, 46, 32, 8] : [20, 40, 22, 8];
  if (f.type === 'slinger') return [28, 48, 34, 8];
  if (f.type === 'paveser') return [20, 40, 36, 8];
  if (f.type === 'warelephant') return [36, f.era >= 5 ? 122 : 100, 56, 8];
  if (f.type === 'tameelephant') return [28, f.era >= 5 ? 86 : 48, 46, 8];
  if (f.era >= 5 && f.civ !== 'egypt' && ['soldier', 'swordsman', 'templar'].includes(f.type)) return hit ? [28, 48, 46, 8] : [24, 46, 20, 8];   // Era V: plumas, flâmula e capa
  if (FIGURES[f.type] === drawFera) return f.type.endsWith('bear') ? (hit ? [24, 44, 36, 6] : [20, 32, 26, 6]) : [30, 36, 32, 6];
  if (f.type === 'tamecamel') return [22, 42, 28, 6];
  if (f.type === 'warcamel') return hit ? [30, 64, 54, 6] : [26, 72, 34, 6];
  if (f.type === 'tamebuffalo') return [22, 36, 28, 6];
  if (f.type === 'tamesheep' || f.type === 'tamegoat') return [18, 30, 22, 5];
  if (f.type === 'oxcart') return [50, 54, 42, 6];
  if (f.type === 'donkeycart') return [46, 58, 40, 6];
  if (f.civ === 'egypt' && f.type === 'ram') return [36, 54, 80, 12];
  if (f.civ === 'egypt' && f.type === 'catapult') return [36, 104, 36, 10];
  if (f.type === 'catapult' || f.type === 'bombard') return [32, 58, 44, 9];
  if (f.type === 'ram') return [40, 54, 62, 12];
  if (f.type === 'lancer' || f.type === 'royalknight') return hit || f.charged ? [22, 46, 46, 6] : f.fr ? [24, 62, 24, 6] : [20, 62, 20, 6];
  if (f.type === 'scout') return hit ? [22, 44, 34, 6] : [20, 50, 20, 6];
  if (f.type === 'horsearcher') return [20, 46, 26, 6];
  if (f.type === 'roper') return [28, 62, 40, 6];
  if (HORSE_C[f.type]) return hit ? [28, 50, 28, 6] : [20, 46, 20, 6];
  if (f.type === 'soldier') return hit ? [24, 34, 46, 6] : [16, f.tier ? 50 : 44, 14, 6];
  if (f.type === 'champion') return hit ? [36, 52, 36, 6] : [19, 44, 17, 6];
  if (f.type === 'arquebus') return hit ? [16, 36, 40, 6] : [15, 38, 24, 6];
  if (f.type === 'crossbow') return [17, 36, 25, 6];
  if (f.relic) return [24, 48, 30, 6];
  if (f.type === 'healer' || f.type === 'priest') return [17, 54, 17, 6];
  if (f.type === 'maceman') return hit ? [34, 56, 38, 6] : [20, 48, 18, 6];
  if (f.type === 'royalarcher') return [20, 46, 30, 6];
  if (f.type === 'confessor') return [18, 40, 18, 6];
  if (f.type === 'preacher') return [28, 60, 24, 6];
  if (f.type === 'templar') return hit ? [28, 44, 28, 6] : [18, 38, 16, 6];
  if (f.type === 'swordsman' || f.type === 'warden') return hit ? [28, 44, 28, 6] : [15, 36, 15, 6];
  if (f.type === 'archer') return f.era >= 5 ? [20, 40, 26, 8] : [15, 36, 24, 6];
  if (f.type === 'ambusher') return [17, 36, 24, 6];
  if (f.type === 'cleaver') return hit ? [30, 48, 32, 6] : [f.fr ? 28 : 17, 42, 22, 6];
  if (f.type === 'skirmisher') return hit ? [28, 40, 24, 6] : [18, 38, 18, 6];
  return f.working || hit ? [18, 38, 32, 6] : [16, 34, 15, 6];
}
// Chamado pelo drawUnit sem transformação: (sx, sy) = pé da figura na tela
export function drawFigure(u, color, era, sx, sy) {
  const f = frameOf(u, era), z = cam.zoom, k = UNITS[u.type].elite ? 1.2 : 1, side = u.face < 0 ? -1 : 1, haul = u.type === 'villager' && hauls(u);
  const paint = fn => { ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); fn(); ctx.restore(); };
  const figure = () => { const now = G.time; G.time = f.T; near = z >= 0.7; paint(() => { if (k > 1) ctx.scale(k, k); if (greekHoplite(f)) hoplite(color, f.walking ? 'walk' : f.attackAnim > 0 ? 'strike' : f.state === 'attack' ? 'ready' : 'idle', null); else FIGURES[f.type](f, color, era); }); G.time = now; };
  ctx.save();
  if (u.hid) ctx.globalAlpha = 0.5;   // Tigre e Pantera de guerra escondidos: você os vê, o inimigo não
  if (side < 0) { ctx.translate(sx * 2, 0); ctx.scale(-1, 1); }
  if (haul) paintHaul(u, sx, sy, false);
  if (style.cache && ctx.canvas === canvas) drawCached(f.sig, '', [sx, sy], boxOf(f).map(v => v * k), figure, undefined, false, true); else figure();   // ícones: direto
  if (haul) paintHaul(u, sx, sy, true);
  ctx.restore();
}

// ---------- bichos do terreiro (aldeias da serra e da estepe) ----------
export function tiedHorse(x, y, coat, side = 1) {
  const C = HORSE_C[coat], g = horseGait({ type: 'cavalry', walking: false, id: 0, x: 0, y: 0, state: 'idle' });
  ctx.save(); ctx.translate(x, y); ctx.scale(side, 1); near = true;
  ellipse(0, 0, 13, 4.4, 'rgba(0,0,0,.22)');
  horseLegs(g, C, true); at(-10, -16, 0, () => { ctx.translate(10, 16); part(HORSE.tail, C.mane); }); horseLegs(g, C, false);
  at(8, -15.6, 0.42, () => {
    line(HORSE.neck, OUT, 0.95); fill(HORSE.neck, C.body);
    at(4, -9.4, 0.3, () => { part(HORSE.ear, C.body); part(HORSE.head, C.body, () => ellipse(7.6, 5, 2, 1.8, C.belly)); dot(1.9, -0.5, 0.75, '#140c08'); });
    part(HORSE.mane, C.mane, null, 0.7);
  });
  part(HORSE.trunk, C.body, () => { ellipse(0, -8.2, 11, 2.4, C.belly); ellipse(-7, -17.6, 5, 2, C.light); });
  ctx.restore();
}
export function yardGoat(x, y, color, side = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(side, 1); near = true;
  drawFlock({ type: 'tamegoat', team: 0, id: 0, state: 'idle', walking: false, phase: 0, x: 0, y: 0, hitFlash: 0, T: 0 }, color, 3);
  ctx.restore();
}
