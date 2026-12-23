// =====================================================================
// BARCOS E NAVIOS ANTIGOS (até a v0.112.0): só para "Barcos antigos", no Debug vitrine.
// No jogo valem os de ships-art.js. Chamado pelo drawUnit quando a unidade tem `look: 'antigo'`.
// =====================================================================
import { G, cam, cityOn } from '../state.js';
import { ctx, ellipse, poly } from './draw.js';
import { shade } from './palette.js';
import { circle, line } from './sprites.js';

const SKIN = '#e3b98f';

// Barco de pesca: 3 visuais (Eras I–II canoa com remo, III–IV barco de vela e rede, V casco reforçado com lanterna).
// Proa para a direita (a unidade vira para a esquerda com scale(-1, 1)); cor do time na vela/flâmula.
function drawFishBoat(u, color, era) {
  const bob = Math.sin(G.time * 2.2 + (u.id || 0)) * 0.8 + (u.walking ? Math.sin(G.time * 7 + (u.id || 0)) * 0.5 : 0);
  ctx.globalAlpha = 0.5; ellipse(0, 2, 17, 6.5, '#ffffff'); ctx.globalAlpha = 1;
  ellipse(0, 2.5, 13, 4, 'rgba(10,40,70,.35)');
  if (u.walking) { ctx.globalAlpha = 0.4; ellipse(-15, 2.5, 7, 2.5, '#ffffff'); ctx.globalAlpha = 1; }
  ctx.translate(0, bob);
  const nets = cityOn(u.team, 'nets'), wide = cityOn(u.team, 'hull'), sails = cityOn(u.team, 'sails');   // pesquisas da Doca
  const big = era >= 3, top = era >= 5, L = (big ? 15 : 12) + (wide ? 2 : 0), hw = wide ? 1.8 : 0, hull = top ? '#5a3f2a' : big ? '#8a6038' : '#a3815a';
  poly([[-L, -5], [L + 4, -8], [L - 1, 2.5 + hw], [-L + 3, 3.5 + hw]], shade(hull, 0.62));        // casco (lado de baixo)
  poly([[-L, -5], [L + 4, -8], [L + 1, -4.5], [-L + 2, -2]], shade(hull, 1.12));        // borda de cima
  if (top) poly([[-L + 1, -3.4], [L + 2, -5.6], [L + 1.4, -4.4], [-L + 1.6, -2.6]], '#d8b25a');   // friso dourado
  if (!big) {   // canoa: remo na água
    ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-2, -7); ctx.lineTo(4 + Math.sin(G.time * 4 + (u.id || 0)) * (u.walking ? 2 : 0.6), 4); ctx.stroke();
    poly([[3, 3], [6.4, 4], [4.4, 6.4]], '#6a4a2a');
    poly([[L + 4, -8], [L + 7, -11], [L + 4, -6]], shade(hull, 1.05));                   // proa levantada
  } else {      // mastro, vela com a cor do time, rede
    ctx.strokeStyle = '#5a4128'; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(2, -4); ctx.lineTo(2, -26); ctx.stroke();
    if (sails) {   // Velas de pano: mastro mais alto, vela maior e uma vela de proa
      ctx.beginPath(); ctx.moveTo(2, -26); ctx.lineTo(2, -31); ctx.stroke();
      poly([[2.6, -30], [2.6, -9], [15, -11]], color); poly([[2.6, -30], [2.6, -9], [5.4, -9.4]], shade(color, 0.78));
      poly([[L + 2, -9], [3.6, -27], [3.6, -11]], shade(color, 1.12));
    } else { poly([[2.6, -25], [2.6, -9], [13, -11]], color); poly([[2.6, -25], [2.6, -9], [5, -9.4]], shade(color, 0.78)); }
    poly([[-L + 1, -4], [-6, -6], [-6, -1], [-L + 3, 1]], '#d6c9a2');                     // rede
    if (top) { circle(-L + 1, -9, 1.7, '#ffe9a0'); ctx.strokeStyle = '#d8b25a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-L + 1, -4); ctx.lineTo(-L + 1, -8); ctx.stroke(); }
    else poly([[2, -26], [2, -21.5], [-4, -23.8]], color);
  }
  if (cityOn(u.team, 'trawl')) {   // Pesca de arrasto: guincho na popa e rede puxada atrás
    poly([[-L + 1, -3], [-L - 7, -1], [-L - 11, 2.5], [-L - 4, 4]], '#cdbf94'); poly([[-L - 3, -0.6], [-L - 7, 2.5]], '#8a7a54');
    ctx.strokeStyle = '#8a7a54'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-L - 2, 0.2); ctx.lineTo(-L - 8, -0.2); ctx.moveTo(-L - 2, 2.2); ctx.lineTo(-L - 9, 2); ctx.stroke();
    poly([[-L + 1, -9], [-L + 5, -9], [-L + 5, -4.5], [-L + 1, -4.5]], '#4a3622'); circle(-L + 3, -9.5, 2.2, '#7a6040');
  }
  if (nets && !big) poly([[-L + 1, -4.5], [-5, -6.5], [-5, -1.5], [-L + 3, 0.5]], '#d6c9a2');   // canoa: rede de linho a bordo
  if (u.carry > 0) for (let k = 0; k < Math.min(4, 1 + Math.floor(u.carry / 5)); k++) ellipse(-5 + k * 3.4, -5.5 - (k % 2), 2.6, 1.1, k % 2 ? '#9fc7d6' : '#d9eef5');   // peixe a bordo
}

// Galé: navio de guerra a remo e vela, um desenho por nível (não por era). Proa com esporão para a direita.
//   0 Galé: casco baixo, uma vela quadrada, escudos na borda
//   1 Galé de guerra: casco mais alto, castelo de proa com balista, vela maior com faixa
//   2 Galeaça: casco de dois andares, castelo de popa, duas velas latinas e dourado discreto
const HULLS = [
  { L: 21, h: 8,  wood: '#94683c', oars: 5 },
  { L: 25, h: 10, wood: '#7d5531', oars: 6 },
  { L: 29, h: 13, wood: '#6a472b', oars: 7 },
];
function drawGalley(u, color, tier) {
  const { L, h, wood, oars } = HULLS[tier], id = u.id || 0, t = G.time;
  const bob = Math.sin(t * 1.9 + id) * 0.7, row = u.walking ? t * 5 + id : 0.6;
  shipWater(u, L);
  ctx.translate(0, bob);
  const lit = shade(wood, 1.18), mid = shade(wood, 0.92), dark = shade(wood, 0.6), deck = shade('#c29a63', 0.92);
  // convés (visto de cima) e borda de trás
  poly([[-L, -h - 2], [L - 2, -h - 3], [L + 4, -h - 5], [L - 3, -h + 1.5], [-L + 2, -h + 2.5]], deck);
  line(-L, -h - 2, L + 3, -h - 4.6, dark, 1.4);
  // mastros e velas ficam atrás da borda da frente
  const wind = Math.sin(t * 1.6 + id) * 0.8;
  if (tier === 0) mast(-1, -h, 27, color, 17, wind, false);
  else if (tier === 1) mast(-3, -h, 32, color, 21, wind, true);
  else { lateen(8, -h, 28, color, 15, wind); lateen(-8, -h, 35, color, 19, wind); }
  // castelo de popa
  const sternH = [4, 7, 11][tier];
  poly([[-L - 1, -h - 1], [-L + 8, -h], [-L + 8, -h - sternH], [-L - 2.5, -h - sternH - 2]], mid);
  poly([[-L - 2.5, -h - sternH - 2], [-L + 8, -h - sternH], [-L + 7, -h - sternH - 2.4], [-L - 1.5, -h - sternH - 4]], lit);
  if (tier === 2) { for (const x of [-L + 0.6, -L + 3.8]) { ctx.fillStyle = '#ffdf8a'; ctx.fillRect(x, -h - 8, 1.9, 3); } line(-L - 2.2, -h - sternH - 1.6, -L + 8, -h - sternH + 0.4, '#d8b25a', 1.2); }
  // costado: luz em cima, sombra embaixo
  poly([[-L - 1, -h - 1], [L - 1, -h + 0.5], [L + 5, -h - 4], [L + 1, 0.5], [-L + 5, 2.6], [-L + 1, 0]], mid);
  poly([[-L - 1, -h - 1], [L - 1, -h + 0.5], [L + 5, -h - 4], [L + 4, -h - 1.4], [L - 1, -h + 3], [-L - 0.6, -h + 1.6]], lit);
  poly([[-L + 0.6, -2], [L + 1.8, -1.8], [L + 1, 0.5], [-L + 5, 2.6], [-L + 1, 0]], dark);
  if (tier === 2) { line(-L - 0.4, -h + 4.6, L + 2, -h + 5.6, '#d8b25a', 1.1); line(-L, -4.4, L + 2.2, -3.8, shade(wood, 0.72), 1); }
  // esporão na linha d'água
  poly([[L + 1.4, -3.4], [L + 9 + tier, -1.4], [L + 1, 0.4]], tier ? '#9aa1a8' : '#8d7a55');
  // escudos na borda, na cor do time com umbo claro
  const n = 4 + tier;
  for (let k = 0; k < n; k++) {
    const x = -L + 12 + k * (L * 2 - 20) / (n - 1), y = -h + 2.3 + (tier ? 0.4 : 0);
    circle(x + 0.4, y + 0.5, 2.7, 'rgba(20,14,8,.45)'); circle(x, y, 2.5, k % 2 ? '#efe4c8' : color); circle(x - 0.2, y - 0.2, 0.8, k % 2 ? color : '#efe4c8');
  }
  const near = cam.zoom >= 0.7;   // de longe saem as pás dos remos e a tripulação
  shipOars(u, L, oars, row, near);
  // proa: castelo com balista (níveis 1 e 2)
  if (tier) {
    const fx = L - 10, fy = -h - 4;
    poly([[fx, -h + 0.6], [L + 1, -h - 1], [L + 1.6, fy - 2], [fx, fy]], mid); poly([[fx, fy], [L + 1.6, fy - 2], [L, fy - 3.8], [fx + 1, fy - 2]], lit);
    const k = u.attackAnim > 0 ? 1.6 : 0;
    line(fx + 2 - k, fy - 4, fx + 11 - k, fy - 6, '#4b3420', 1.8);
    ctx.strokeStyle = tier === 2 ? '#c4cad1' : '#6b4a2b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(fx + 6 - k, fy - 10); ctx.quadraticCurveTo(fx + 11 - k, fy - 5.6, fx + 7 - k, fy - 1.4); ctx.stroke();
  } else if (u.attackAnim > 0) { line(L - 8, -h - 9, L - 1, -h - 10, '#6b4a2b', 1.2); }
  // tripulação no convés
  if (near) for (const x of tier === 2 ? [-L + 3, 0, L - 14] : [-L + 4, L - 12]) { const y = x < -L + 6 ? -h - sternH - 3 : -h - 0.5; ctx.fillStyle = color; ctx.fillRect(x - 1.6, y - 5, 3.4, 5); circle(x, y - 6.6, 1.7, SKIN); }
  sternFlag(L, h + sternH, color, id);
}
// Partes comuns aos navios de guerra: sombra na água, espuma do casco e esteira
function shipWater(u, L) {
  ellipse(3, 3, L + 3, 7.5, 'rgba(10,40,70,.34)');
  ctx.globalAlpha = 0.45; ellipse(0, 2.2, L + 1, 5.6, '#ffffff'); ctx.globalAlpha = 1;
  ellipse(0, 1.6, L - 1, 4.6, 'rgba(24,72,104,.75)');
  if (u.walking) { ctx.globalAlpha = 0.4; ellipse(-L - 5, 2.4, 9, 2.6, '#ffffff'); ellipse(L + 5, 1.5, 4, 1.6, '#ffffff'); ctx.globalAlpha = 1; }
}
// remos: entram e saem da água
function shipOars(u, L, oars, row, near) {
  ctx.lineCap = 'round';
  for (let k = 0; k < oars; k++) {
    const x = -L + 9 + k * (L * 2 - 17) / (oars - 1), a = Math.sin(row + k * 0.16) * (u.walking ? 3.4 : 0.8);
    line(x, -3.4, x - 4 + a, 5.4 - Math.max(0, Math.cos(row)) * (u.walking ? 1.6 : 0), '#c9a46e', 1.1);
    if (near) ellipse(x - 4 + a, 5.4 - Math.max(0, Math.cos(row)) * (u.walking ? 1.6 : 0), 1.5, 0.8, '#e2c793');
  }
}
// flâmula na popa (top = altura do castelo de popa)
function sternFlag(L, top, color, id) {
  line(-L - 1, -top - 3, -L - 2, -top - 13, '#4b3420', 1.1);
  const w = Math.sin(G.time * 4 + id) * 1.2;
  poly([[-L - 2, -top - 13], [-L - 11, -top - 11 + w], [-L - 1.6, -top - 8.4]], color);
}
// Navio de cerco: casco largo e pesado, vela só na popa, a máquina domina o convés da frente.
//   0 Catapulta naval: casco claro, plataforma de tábuas com a catapulta
//   1 Navio-canhão: casco escuro com cintas de ferro, amurada fechada e um canhão grande na proa
const SIEGE_HULLS = [{ L: 26, h: 10, wood: '#8a6038', oars: 5 }, { L: 29, h: 13, wood: '#5b3f2a', oars: 6 }];
function drawSiegeShip(u, color, tier) {
  const { L, h, wood, oars } = SIEGE_HULLS[tier], id = u.id || 0, t = G.time, near = cam.zoom >= 0.7;
  shipWater(u, L);
  ctx.translate(0, Math.sin(t * 1.5 + id) * 0.6);
  const lit = shade(wood, 1.2), mid = shade(wood, 0.94), dark = shade(wood, 0.6), iron = '#4a4e55';
  // convés
  poly([[-L, -h - 3], [L - 4, -h - 4], [L + 3, -h - 4], [L - 3, -h + 1.5], [-L + 2, -h + 2.5]], shade('#c29a63', 0.92));
  line(-L, -h - 3, L + 2, -h - 4.6, dark, 1.6);
  // mastro na popa, vela recolhida para trás da máquina
  if (tier) lateen(-L + 13, -h - 2, 33, color, 18, Math.sin(t * 1.6 + id) * 0.8);
  else mast(-L + 12, -h - 1, 29, color, 17, Math.sin(t * 1.6 + id) * 0.8, true);
  // castelo de popa
  const S = [6, 9][tier];
  poly([[-L - 1, -h - 1], [-L + 9, -h], [-L + 9, -h - S], [-L - 2.5, -h - S - 2]], mid);
  poly([[-L - 2.5, -h - S - 2], [-L + 9, -h - S], [-L + 8, -h - S - 2.4], [-L - 1.5, -h - S - 4]], lit);
  if (tier) for (const x of [-L + 1, -L + 4.6]) { ctx.fillStyle = '#ffdf8a'; ctx.fillRect(x, -h - 6.6, 2, 3); }
  // a máquina fica no convés, atrás da borda da frente
  const shot = u.attackAnim > 0;
  ctx.save();
  if (!tier) {
    ctx.translate(8, -h);
    poly([[-13, 1], [13, 0], [12, -3], [-12, -2.2]], '#a67c4a'); ctx.fillStyle = '#6b4a2b'; ctx.fillRect(-12, -1.4, 24, 1.4);   // plataforma
    line(-7, -2, 2, -17, '#5f4125', 2.6); line(10, -2, 2, -17, '#7a5530', 2.6); line(-4, -7, 7.6, -7, '#7a5530', 1.8);             // cavalete
    ctx.translate(2, -16); ctx.rotate(shot ? -1.9 : u.cooldown > 1 ? -0.2 : -0.5);
    line(-17, 0, 7, 0, '#5a3b22', 3); ctx.fillStyle = '#4b4038'; ctx.fillRect(4.5, -1, 6, 6.5);                                   // braço e contrapeso
    ellipse(-17, -1.6, 4, 2.4, '#4b3420'); if (!shot) circle(-17, -3.8, 2.8, '#9a9288');                                          // concha e pedra
  } else {
    ctx.translate(10 - (shot ? 3 : 0), -h - 3);
    ctx.fillStyle = '#6b4a2b'; ctx.beginPath(); ctx.roundRect(-10, -4, 17, 6, 1.5); ctx.fill();                                  // carreta
    ctx.rotate(-0.12);
    ctx.fillStyle = '#33363b'; ctx.beginPath(); ctx.roundRect(-13, -12, 31, 9, 3.6); ctx.fill();                                   // cano
    ctx.fillStyle = '#5c6168'; ctx.fillRect(-10, -11.4, 26, 2);                                                                    // brilho em cima
    ctx.fillStyle = '#d8b25a'; for (const x of [-8, 2, 13]) ctx.fillRect(x, -12.6, 2.4, 10.2);                                     // aros de bronze
    circle(18, -7.5, 3.6, '#141618');
    if (u.attackAnim > 0.15) { circle(24, -7.8, 5.5, '#ffb347'); circle(23, -7.8, 3, '#fff1c4'); }
  }
  ctx.restore();
  // costado
  poly([[-L - 1, -h - 1], [L - 1, -h + 0.5], [L + 4, -h - 3], [L + 2, 0.5], [-L + 5, 2.8], [-L + 1, 0]], mid);
  poly([[-L - 1, -h - 1], [L - 1, -h + 0.5], [L + 4, -h - 3], [L + 3.4, -h - 0.4], [L - 1, -h + 3.2], [-L - 0.6, -h + 1.8]], lit);
  poly([[-L + 0.6, -2], [L + 2.4, -1.8], [L + 2, 0.5], [-L + 5, 2.8], [-L + 1, 0]], dark);
  // faixa do time no costado e cintas de ferro (Navio-canhão)
  poly([[-L - 0.4, -h + 2.6], [L - 1, -h + 4], [L + 3, -h + 1], [L + 2.7, -h + 3], [L - 1, -h + 6.4], [-L, -h + 5]], color);
  if (tier) for (const x of [-L + 7, -4, L - 11]) line(x, -h + 0.6, x + 0.6, 1.4, iron, 2);
  else for (const x of [-L + 8, 0, L - 8]) line(x, -h + 0.6, x + 0.4, 1.2, dark, 1.2);
  shipOars(u, L, oars, u.walking ? t * 4 + id : 0.6, near);
  if (near) for (const x of [-L + 4, -6]) { const y = x < -L + 6 ? -h - S - 3 : -h - 0.5; ctx.fillStyle = color; ctx.fillRect(x - 1.6, y - 5, 3.4, 5); circle(x, y - 6.6, 1.7, SKIN); }
  sternFlag(L, h + S, color, id);
}
// Mastro com vela quadrada enfunada: metade clara (luz da esquerda), metade em sombra
function mast(x, y, H, color, W, wind, band) {
  line(x, y, x, y - H, '#4b3420', 2);
  const top = y - H + 3, bot = y - 6, a = x - W / 2, b = x + W / 2, belly = 4 + wind;
  ctx.fillStyle = shade('#efe4c8', 0.86); ctx.beginPath(); ctx.moveTo(a, top + 1); ctx.lineTo(b, top - 1); ctx.quadraticCurveTo(b + belly, (top + bot) / 2, b - 1, bot - 1); ctx.quadraticCurveTo(x + belly, bot + 2.4, a + 1, bot + 1); ctx.quadraticCurveTo(a + belly, (top + bot) / 2, a, top + 1); ctx.fill();
  ctx.fillStyle = '#f6eed8'; ctx.beginPath(); ctx.moveTo(a, top + 1); ctx.lineTo(x, top); ctx.quadraticCurveTo(x + belly, (top + bot) / 2, x, bot + 0.8); ctx.lineTo(a + 1, bot + 1); ctx.quadraticCurveTo(a + belly, (top + bot) / 2, a, top + 1); ctx.fill();
  // faixas na cor do time
  for (const [f, k] of band ? [[0.12, 0.2], [0.44, 0.24], [0.78, 0.18]] : [[0.3, 0.4]]) {
    const y0 = top + (bot - top) * f, y1 = y0 + (bot - top) * k, bend = v => belly * 2 * v * (1 - v);
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(a + bend(f), y0 + 0.8); ctx.lineTo(b + bend(f), y0 - 0.8); ctx.lineTo(b + bend(f + k), y1 - 0.8); ctx.lineTo(a + bend(f + k), y1 + 0.8); ctx.fill();
  }
  line(a - 1.5, top + 1.2, b + 1.5, top - 1.2, '#5a3f26', 1.8);
  poly([[x, y - H - 4], [x - 7, y - H - 2.4], [x, y - H]], color);
}
// Mastro com vela latina (triangular), na cor do time com barra clara
function lateen(x, y, H, color, W, wind) {
  line(x, y, x, y - H, '#4b3420', 2);
  const p = [x - W * 0.75, y - 7], q = [x + W * 0.45, y - H - 3], r = [x + W * 0.62, y - 6], b = 3 + wind;
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.quadraticCurveTo(r[0] + b, (q[1] + r[1]) / 2, ...r); ctx.quadraticCurveTo((p[0] + r[0]) / 2, y - 3.5, ...p); ctx.fill();
  ctx.fillStyle = shade(color === '#fff' ? '#ffffff' : color, 0.76); ctx.beginPath(); ctx.moveTo(...q); ctx.quadraticCurveTo(r[0] + b, (q[1] + r[1]) / 2, ...r); ctx.lineTo(r[0] - W * 0.34, r[1] + 0.8); ctx.fill();
  line(p[0] + W * 0.36, p[1] + 0.9, q[0] - W * 0.06, q[1] + 7, '#efe4c8', 2);
  line(p[0] - 1, p[1] + 1.4, q[0] + 1.4, q[1] - 2.4, '#5a3f26', 1.8);
}
// Transporte: casco largo e redondo, borda alta, sem arma; a carga aparece no convés (mais cheio, mais cabeças).
//   0 Transporte: barcaça de um mastro   1 Transporte grande: dois mastros   2 Nau: casco alto com castelos e dourado
const CARGO_HULLS = [{ L: 24, h: 10, wood: '#9a7346', oars: 4 }, { L: 28, h: 12, wood: '#86603a', oars: 5 }, { L: 32, h: 15, wood: '#6f4c2e', oars: 5 }];
function drawTransport(u, color, tier) {
  const { L, h, wood, oars } = CARGO_HULLS[tier], id = u.id || 0, t = G.time, near = cam.zoom >= 0.7, wind = Math.sin(t * 1.4 + id) * 0.8;
  shipWater(u, L);
  ctx.translate(0, Math.sin(t * 1.4 + id) * 0.6);
  const lit = shade(wood, 1.2), mid = shade(wood, 0.95), dark = shade(wood, 0.6);
  // porão aberto entre a borda de trás e a da frente
  poly([[-L, -h - 4], [L - 3, -h - 5], [L + 3, -h - 6], [L - 2, -h + 1], [-L + 2, -h + 2]], '#5a4027');
  line(-L, -h - 4, L + 2, -h - 6, lit, 2);
  if (tier === 0) mast(-3, -h, 30, color, 20, wind, false);
  else if (tier === 1) { mast(-11, -h, 33, color, 19, wind, true); mast(11, -h, 29, color, 17, wind, true); }
  else { mast(-13, -h, 36, color, 20, wind, true); mast(8, -h, 39, color, 23, wind, true); lateen(25, -h, 24, color, 12, wind); }
  // carga: cabeças em fila, na cor do time (de longe, só os vultos)
  const n = Math.min(9, Math.ceil((u.cargo ? u.cargo.length : 0) / 3 + 0.4 * !!(u.cargo && u.cargo.length)));
  for (let k = 0; k < n; k++) { const x = -L + 9 + k * (L * 2 - 18) / 8, y = -h - 0.5 - (k % 2) * 1.6; ctx.fillStyle = color; ctx.fillRect(x - 2, y - 4, 4, 5); circle(x, y - 5.6, 1.9, k % 3 ? '#b9bec4' : SKIN); }
  // castelo de popa (e de proa na Nau)
  const S = [4, 7, 11][tier];
  poly([[-L - 1, -h - 1], [-L + 8, -h], [-L + 8, -h - S], [-L - 2, -h - S - 2]], mid); poly([[-L - 2, -h - S - 2], [-L + 8, -h - S], [-L + 7, -h - S - 2.4], [-L - 1, -h - S - 4]], lit);
  if (tier === 2) {
    poly([[L - 9, -h], [L + 1, -h - 1], [L + 3, -h - 9], [L - 9, -h - 7]], mid); poly([[L - 9, -h - 7], [L + 3, -h - 9], [L + 1, -h - 11], [L - 8, -h - 9]], lit);
    for (const x of [-L + 1, -L + 4.4]) { ctx.fillStyle = '#ffdf8a'; ctx.fillRect(x, -h - 8, 2, 3); }
  }
  // costado bojudo: três tábuas e a faixa do time
  poly([[-L - 1, -h - 1], [L - 2, -h + 0.5], [L + 4, -h - 5], [L + 2.4, -2], [L - 4, 2.6], [-L + 6, 3.4], [-L + 0.6, 0]], mid);
  poly([[-L - 1, -h - 1], [L - 2, -h + 0.5], [L + 4, -h - 5], [L + 3.6, -h - 1.6], [L - 2, -h + 4], [-L - 0.6, -h + 2.4]], lit);
  poly([[-L + 0.4, -2.4], [L + 2, -2.4], [L - 4, 2.6], [-L + 6, 3.4], [-L + 0.6, 0]], dark);
  poly([[-L - 0.6, -h + 2.6], [L - 2, -h + 4.2], [L + 3.4, -h - 1], [L + 3.2, -h + 0.8], [L - 2, -h + 6.4], [-L - 0.4, -h + 4.6]], color);
  if (tier === 2) line(-L, -h + 5.6, L - 2, -h + 7.4, '#d8b25a', 1.1);
  for (const x of [-L + 9, -2, L - 11]) line(x, -h + 0.6, x + 0.5, 2.4, dark, 1.2);
  shipOars(u, L, oars, u.walking ? t * 4 + id : 0.6, near);
  if (near) { const x = -L + 3, y = -h - S - 3; ctx.fillStyle = color; ctx.fillRect(x - 1.6, y - 5, 3.4, 5); circle(x, y - 6.6, 1.7, SKIN); }   // timoneiro
  sternFlag(L, h + S, color, id);
}

// Com a origem no barco e o zoom já aplicado
export function drawOldShip(u, color, era) {
  if (u.face < 0) ctx.scale(-1, 1);
  if (u.type === 'fishboat') drawFishBoat(u, color, era);
  else ({ galley: drawGalley, siegeship: drawSiegeShip, transport: drawTransport })[u.type](u, color, u.tier || 0);
}
