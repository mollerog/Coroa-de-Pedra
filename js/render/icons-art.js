// =====================================================================
// Ícones da interface redesenhados: armas, posturas, formações, comandos e
// recursos, em 128×128. O contorno escuro de fora e a luz da esquerda são
// postos em icons.js; aqui vão só as formas e os detalhes de dentro.
// Quem não está aqui usa o desenho de icons-base.js.
// =====================================================================
const TAU = Math.PI * 2, INK = '#2a1b13';
const STEEL = '#cdd4da', STEEL2 = '#8e979f', GOLD = '#e8b53a', GOLD2 = '#a9741a', WOOD = '#96643a', WOOD2 = '#6b4425', BLUE = '#2f66cf', BLUE2 = '#1f4796', RED = '#c23a2c', CREAM = '#f3e6c8';

const poly = (g, pts, c, w = 0, s = INK) => { g.beginPath(); pts.forEach(p => p.length > 2 ? g.quadraticCurveTo(...p) : g.lineTo(...p)); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (w) { g.strokeStyle = s; g.lineWidth = w; g.stroke(); } };
const line = (g, pts, c, w) => { g.beginPath(); pts.forEach((p, i) => !i ? g.moveTo(...p) : p.length > 2 ? g.quadraticCurveTo(...p) : g.lineTo(...p)); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const dot = (g, x, y, rx, ry, c, w = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = c; g.fill(); if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); } };
const turn = (g, x, y, a, fn, k = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); fn(); g.restore(); };

// ---------------------------------------------------------------- armas
function sword(g, x, y, a, k = 1) {
  turn(g, x, y, a, () => {
    poly(g, [[0, -60], [10, -44], [8.5, 14], [-8.5, 14], [-10, -44]], STEEL, 3);
    poly(g, [[0, -60], [10, -44], [8.5, 14], [0, 14]], STEEL2);
    line(g, [[0, -44], [0, 8]], 'rgba(255,255,255,.55)', 2.4);
    line(g, [[0, 20], [0, 44]], INK, 14); line(g, [[0, 20], [0, 44]], WOOD2, 9);
    for (const v of [27, 34, 41]) line(g, [[-4, v + 1.5], [4, v - 1.5]], '#c99a5e', 2.4);
    line(g, [[-23, 11], [0, 19, 23, 11]], INK, 14); line(g, [[-23, 11], [0, 19, 23, 11]], GOLD, 8.5);
    dot(g, 0, 52, 8, 8, GOLD, 3); dot(g, -2, 50, 2.6, 2.6, '#fff0b8');
  }, k);
}
function shield(g, x, y, k, c = BLUE, c2 = BLUE2, mark) {
  const S = [[-42, -46], [0, -56, 42, -46], [42, 4], [40, 38, 0, 58], [-40, 38, -42, 4]];
  turn(g, x, y, 0, () => {
    poly(g, S, GOLD, 3);
    g.save(); g.scale(0.84, 0.85); poly(g, S, c, 3); g.beginPath(); S.forEach(p => p.length > 2 ? g.quadraticCurveTo(...p) : g.lineTo(...p)); g.closePath(); g.clip();
    g.fillStyle = c2; g.fillRect(0, -70, 60, 140); if (mark) mark(); g.restore();
    for (const [u, v] of [[-37, -40], [37, -40], [0, 51]]) dot(g, u, v, 3, 3, '#fff0b8');
  }, k);
}
const crossMark = g => () => { g.fillStyle = CREAM; g.fillRect(-7, -60, 14, 120); g.fillRect(-50, -20, 100, 14); };
const spear = (g, x0, y0, x1, y1, k = 1) => {
  const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2;
  line(g, [[x0, y0], [x1, y1]], INK, 11 * k); line(g, [[x0, y0], [x1, y1]], WOOD, 6.5 * k);
  turn(g, x1, y1, a, () => { poly(g, [[0, -26], [11, -4], [4, 8], [-4, 8], [-11, -4]], STEEL, 3); poly(g, [[0, -26], [11, -4], [4, 8], [0, 8]], STEEL2); }, k);
};
// flecha deitada para a direita, centrada
function shaftArrow(g, L = 50) {
  line(g, [[-L, 0], [L - 14, 0]], INK, 9); line(g, [[-L, 0], [L - 14, 0]], WOOD, 5.5);
  poly(g, [[L + 6, 0], [L - 20, -13], [L - 14, 0], [L - 20, 13]], STEEL, 3); poly(g, [[L + 6, 0], [L - 14, 0], [L - 20, 13]], STEEL2);
  for (const s of [-1, 1]) poly(g, [[-L + 20, 0], [-L + 10, s * 13], [-L - 8, s * 13], [-L, 0]], s < 0 ? CREAM : '#cdbd98', 2.6);
}
function bow(g, x, h, bend) {
  line(g, [[x, 64 - h], [x + bend, 64 - h * 0.45, x + bend * 0.72, 64], [x + bend, 64 + h * 0.45, x, 64 + h]], INK, 13);
  line(g, [[x, 64 - h], [x + bend, 64 - h * 0.45, x + bend * 0.72, 64], [x + bend, 64 + h * 0.45, x, 64 + h]], WOOD, 8);
  line(g, [[x + bend * 0.76, 52], [x + bend * 0.76, 76]], WOOD2, 11);
  line(g, [[x, 64 - h], [x - 18, 64], [x, 64 + h]], CREAM, 2.8);
}
// medalha de melhoria: sinal de mais dourado
function plus(g) { dot(g, 101, 101, 22, 22, GOLD2, 3.5); dot(g, 101, 101, 17, 17, '#4a2c14'); line(g, [[91, 101], [111, 101]], '#ffd76a', 7); line(g, [[101, 91], [101, 111]], '#ffd76a', 7); }
function chevrons(g, n) { for (let k = 0; k < n; k++) { const p = [[74, 118 - k * 17], [95, 103 - k * 17], [116, 118 - k * 17]]; line(g, p, INK, 16); line(g, p, '#f3c338', 9.5); } }
function heart(g, x, y) {
  g.beginPath(); g.moveTo(x, y + 24); g.bezierCurveTo(x - 34, y + 2, x - 20, y - 26, x, y - 9); g.bezierCurveTo(x + 20, y - 26, x + 34, y + 2, x, y + 24); g.closePath();
  g.fillStyle = '#cf2f38'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke(); dot(g, x - 9, y - 6, 4.5, 3.4, '#ff9d98');
}

// ---------------------------------------------------------------- moedas e recursos
function coin(g, x, y, r) {   // moeda de frente, com a coroa cunhada
  dot(g, x, y, r, r, GOLD2, 3.5); dot(g, x - 1.5, y - 1.5, r * 0.88, r * 0.88, '#f0c23c'); g.beginPath(); g.arc(x, y, r * 0.68, 0, TAU); g.strokeStyle = GOLD2; g.lineWidth = 3; g.stroke();
  const k = r / 34; turn(g, x, y + 2 * k, 0, () => poly(g, [[-15, 11], [-17, -8], [-8, 0], [0, -14], [8, 0], [17, -8], [15, 11]], '#8a5a10'), k);
}
function trade(g, out) {
  coin(g, 76, 74, 38);
  const c = out ? '#6fbf4e' : '#e07a3c', d = out ? -1 : 1, x = out ? 58 : 2;   // vender: a seta sai da moeda; comprar: entra
  poly(g, [[x, 18], [x + d * 26, 18], [x + d * 26, 4], [x + d * 54, 28], [x + d * 26, 52], [x + d * 26, 38], [x, 38]].map(p => out ? p : [p[0], p[1]]), c, 4);
}
function pile(g) {
  const c = (x, y) => { dot(g, x, y + 8, 31, 12.5, GOLD2, 3.5); g.fillStyle = GOLD2; g.fillRect(x - 31, y, 62, 8); line(g, [[x - 31, y], [x - 31, y + 8]], INK, 3); line(g, [[x + 31, y], [x + 31, y + 8]], INK, 3); dot(g, x, y, 31, 12.5, '#f3c63e', 3); g.beginPath(); g.ellipse(x, y, 20, 7, 0, 0, TAU); g.strokeStyle = '#c08a1e'; g.lineWidth = 3; g.stroke(); };
  for (const y of [100, 86]) c(88, y);
  for (const y of [104, 90, 76, 62]) c(40, y);
  c(72, 48); dot(g, 60, 45, 8, 3, '#fff3bd');
}
function fruit(g) {
  line(g, [[66, 12], [58, 26, 62, 46]], WOOD2, 7);
  poly(g, [[66, 26], [82, 0, 116, 10], [106, 38, 66, 26]], '#5d9a3e', 3.5); line(g, [[70, 25], [90, 14, 108, 13]], '#2f5e25', 2.6);
  for (const [x, y, r] of [[36, 60, 22], [88, 58, 22], [62, 54, 20], [48, 92, 22], [80, 92, 22]]) { dot(g, x, y, r, r, '#c42a35', 3.5); g.beginPath(); g.arc(x, y, r - 3, 0.2, 1.7); g.strokeStyle = 'rgba(90,8,24,.55)'; g.lineWidth = 5; g.stroke(); dot(g, x - r * 0.35, y - r * 0.38, r * 0.28, r * 0.2, '#ffc4be'); }
}

// ---------------------------------------------------------------- gente (grupos e formações)
function pawn(g, x, y, k, c, c2) {   // peão: elmo e ombros
  turn(g, x, y, 0, () => {
    poly(g, [[-17, 24], [-19, 2, -7, -2], [7, -2], [19, 2, 17, 24]], c, 3.4); poly(g, [[4, -2], [7, -2], [19, 2, 17, 24], [6, 24]], c2);
    dot(g, 0, -13, 11.5, 12, STEEL, 3.4); line(g, [[-7, -11], [7, -11]], INK, 3.6); line(g, [[0, -24], [0, -12]], STEEL2, 3);
  }, k);
}
const KIND = [[RED, '#8c2219'], [BLUE, BLUE2], ['#b9a57e', '#83704c']];   // corpo a corpo, quem atira, cerco
const ranks = dots => g => { for (const [x, y, c] of dots) { poly(g, [[x - 8, y - 8], [x, y - 11, x + 8, y - 8], [x + 8, y + 1], [x + 7, y + 8, x, y + 11], [x - 7, y + 8, x - 8, y + 1]], KIND[c][0], 2.6); g.fillStyle = 'rgba(255,240,210,.55)'; g.fillRect(x - 5, y - 6.5, 3.4, 9); } };
const grid = (cols, rows, dx, dy, row = r => r) => Array.from({ length: cols * rows }, (_, i) => [64 + (i % cols - (cols - 1) / 2) * dx, 64 + ((i / cols | 0) - (rows - 1) / 2) * dy, row(i / cols | 0, i % cols)]);

const cloth = (g, x, y, w, h, c, c2) => { poly(g, [[x, y], [x + w * 0.35, y - 12, x + w * 0.62, y + 2], [x + w * 0.84, y + 10, x + w, y], [x + w * 0.9, y + h / 2], [x + w, y + h], [x + w * 0.84, y + h + 10, x + w * 0.62, y + h + 2], [x + w * 0.35, y + h - 12, x, y + h]], c, 3.5); line(g, [[x + w * 0.62, y + 6], [x + w * 0.6, y + h - 2]], c2, 6); };

export const ART_ICONS = {
  gold: pile, food: fruit,
  // Formações: escudinhos (vermelho = corpo a corpo, azul = quem atira, madeira = cerco)
  form_rect: ranks(grid(5, 3, 23, 30)),
  form_line: ranks(grid(5, 2, 23, 32)),
  form_column: ranks(grid(2, 4, 30, 28, r => r < 2 ? 0 : r < 3 ? 1 : 2)),
  form_box: ranks(grid(4, 4, 27, 28, (r, c) => r % 3 && c % 3 ? 1 : 0)),
  form_spread: ranks(grid(3, 3, 38, 40, r => r).map(([x, y, c], i) => [x + ((i / 3 | 0) % 2 ? 12 : -8), y, c])),
  // Ataque e posturas
  attack: g => { sword(g, 62, 62, -Math.PI / 4); sword(g, 66, 62, Math.PI / 4); },
  stance_agg: g => { sword(g, 42, 64, 0.34); for (const x of [70, 92]) { line(g, [[x, 40], [x + 20, 64], [x, 88]], INK, 16); line(g, [[x, 40], [x + 20, 64], [x, 88]], '#e5563f', 9.5); } },
  stance_def: g => shield(g, 64, 64, 1, BLUE, BLUE2, crossMark(g)),
  stance_hold: g => { spear(g, 92, 118, 92, 30, 1.1); shield(g, 50, 72, 0.84, BLUE, BLUE2, crossMark(g)); poly(g, [[4, 120], [14, 106, 40, 110], [80, 104, 122, 112], [126, 122, 110, 124], [16, 126]], '#7c6a4a', 3); },
  stance_none: g => { sword(g, 64, 64, -Math.PI / 4, 0.92); for (const [c, w] of [[INK, 17], ['#cf3a2e', 11]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(64, 64, 50, 0, TAU); g.moveTo(29, 99); g.lineTo(99, 29); g.stroke(); } },
  stop: g => shield(g, 64, 64, 1, RED, '#8c2219', () => { g.fillStyle = CREAM; g.beginPath(); g.roundRect(-29, -13, 58, 17, 4); g.fill(); }),
  // Ferreiro
  tech_melee: g => { sword(g, 56, 60, Math.PI / 5); plus(g); },
  tech_ranged: g => { turn(g, 58, 62, -Math.PI / 4, () => shaftArrow(g, 60)); plus(g); },
  tech_armor: g => {   // cota de malha
    poly(g, [[38, 14], [50, 26, 64, 26], [78, 26, 90, 14], [120, 40], [104, 60], [93, 52], [93, 112], [64, 120, 35, 112], [35, 52], [24, 60], [8, 40]], '#99a1a8', 3.5);
    g.save(); g.beginPath(); g.rect(37, 28, 54, 84); g.clip();
    for (let y = 34; y < 114; y += 9) for (let x = 36 + (y % 18 ? 5 : 0); x < 94; x += 10) { g.beginPath(); g.arc(x, y, 4.4, 0.2, Math.PI - 0.2); g.strokeStyle = '#4f575f'; g.lineWidth = 2.6; g.stroke(); }
    g.restore(); line(g, [[39, 16], [50, 27, 64, 27], [78, 27, 89, 16]], GOLD, 7); line(g, [[35, 84], [93, 84]], WOOD2, 9); dot(g, 64, 84, 6, 6, GOLD, 2.5); plus(g);
  },
  // ---------- Egito: ícones das pesquisas com nome próprio ----------
  eg_i_scales: g => {   // couraça de escamas de bronze
    const S = [[36, 16], [50, 28, 64, 28], [78, 28, 92, 16], [112, 34], [98, 52], [92, 114], [64, 120, 36, 114], [30, 52], [16, 34]];
    poly(g, S, GOLD2, 3.5); g.save(); g.beginPath(); S.forEach(p => p.length > 2 ? g.quadraticCurveTo(...p) : g.lineTo(...p)); g.closePath(); g.clip();
    for (let y = 30; y < 122; y += 11) for (let x = 14 + (y % 22 ? 6 : 0); x < 118; x += 12) { dot(g, x, y + 2, 7, 8, '#7a5212'); dot(g, x, y, 6.4, 7, GOLD); dot(g, x - 2, y - 2, 2, 2.4, '#fff0b8'); }
    g.restore(); line(g, [[36, 16], [50, 28, 64, 28], [78, 28, 92, 16]], CREAM, 7); line(g, [[32, 86], [96, 86]], BLUE, 9); plus(g);
  },
  eg_i_wheel: g => {   // roda de carro de seis raios
    const c = (r, w, s) => { g.beginPath(); g.arc(60, 64, r, 0, TAU); g.strokeStyle = s; g.lineWidth = w; g.stroke(); };
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, p = [[60, 64], [60 + Math.cos(a) * 44, 64 + Math.sin(a) * 44]]; line(g, p, INK, 11); line(g, p, WOOD, 6.5); }
    c(46, 17, INK); c(46, 11, WOOD); c(51, 3.5, GOLD); dot(g, 60, 64, 13, 13, GOLD, 3.5); dot(g, 57, 61, 4, 4, '#fff0b8'); chevrons(g, 1);
  },
  eg_i_canals: g => {   // terra regada por dois canais, com brotos
    poly(g, [[8, 64], [64, 26], [120, 64], [64, 108]], '#7a5530', 3.5);
    for (const d of [-18, 16]) { const p = [[36 + d, 48 - d * 0.7], [94 + d, 86 - d * 0.7]]; line(g, p, INK, 15); line(g, p, BLUE, 10); line(g, p, '#9fd3ee', 3); }
    for (const [x, y] of [[30, 64], [62, 44], [64, 66], [96, 62], [66, 90]]) { line(g, [[x, y + 4], [x - 7, y - 8]], '#6fbf4a', 5); line(g, [[x, y + 4], [x + 7, y - 9]], '#6fbf4a', 5); line(g, [[x, y + 4], [x, y - 12]], '#8fd65a', 5); }
  },
  eg_i_drum: g => {   // tambor de alarme com duas baquetas
    poly(g, [[28, 50], [100, 50], [112, 76, 96, 110], [64, 122, 32, 110], [16, 76, 28, 50]], WOOD, 3.5);
    for (let i = 0; i < 6; i++) line(g, [[30 + i * 14, 54], [37 + i * 14 - (i % 2) * 14, 106]], CREAM, 3.5);
    line(g, [[24, 58], [64, 70, 104, 58]], BLUE, 8); line(g, [[30, 106], [64, 118, 98, 106]], GOLD, 7);
    dot(g, 64, 48, 37, 15, CREAM, 3.5);
    for (const s of [-1, 1]) { const p = [[64 + s * 52, 6], [64 + s * 14, 42]]; line(g, p, INK, 12); line(g, p, WOOD2, 7); dot(g, 64 + s * 14, 42, 9, 9, CREAM, 3); }
  },
  eg_i_mirror: g => {   // espelho de bronze com reflexo
    line(g, [[64, 80], [64, 118]], INK, 19); line(g, [[64, 80], [64, 118]], WOOD2, 12);
    poly(g, [[46, 74], [64, 88, 82, 74], [78, 86], [64, 92, 50, 86]], GOLD2, 3);
    dot(g, 64, 46, 37, 33, GOLD, 4); dot(g, 64, 46, 27, 24, '#f7dd8a'); dot(g, 54, 37, 9, 7, '#fffbe6');
    for (const [a, b] of [[[108, 24], [122, 14]], [[112, 46], [126, 46]], [[106, 68], [120, 78]]]) line(g, [a, b], '#ffe27a', 6);
  },
  eg_i_deben: g => {   // pesos de pedra e argolas de cobre na balança de mão
    for (const [x, y] of [[82, 46], [96, 66]]) { g.beginPath(); g.arc(x, y, 20, 0, TAU); g.strokeStyle = INK; g.lineWidth = 14; g.stroke(); g.strokeStyle = '#d98a4a'; g.lineWidth = 8; g.stroke(); }
    for (const [x, y, k] of [[42, 96, 1.25], [88, 106, 0.8]]) turn(g, x, y, 0, () => { poly(g, [[-24, 16], [-26, -12, 0, -16], [26, -12, 24, 16]], STEEL2, 3.5); dot(g, -8, -4, 6, 4, STEEL); line(g, [[-8, 6], [8, 6]], INK, 3); }, k);
  },
  eg_i_yoke: g => {   // canga de madeira com dois cestos
    for (const x of [30, 98]) {
      for (const dx of [-20, 20]) line(g, [[x, 40], [x + dx, 76]], INK, 7), line(g, [[x, 40], [x + dx, 76]], '#e2c99a', 3.5);
      for (const [a, b, c] of [[-9, 72, '#d8323a'], [8, 72, '#e0b04a'], [0, 66, '#7fae4a']]) dot(g, x + a, b, 9, 9, c);
      poly(g, [[x - 23, 76], [x + 23, 76], [x + 15, 108], [x - 15, 108]], '#c9a15c', 4);
      line(g, [[x - 19, 92], [x + 19, 92]], '#8a6a32', 3.5);
    }
    line(g, [[10, 40], [64, 32, 118, 40]], INK, 17); line(g, [[10, 40], [64, 32, 118, 40]], '#c89c62', 10);
  },
  eg_i_donkey: g => {   // burro de perfil com o alforje
    for (const [x, x2] of [[30, 26], [46, 48], [72, 70], [86, 90]]) line(g, [[x, 82], [x2, 116]], INK, 13), line(g, [[x, 82], [x2, 114]], '#6f6862', 7);
    poly(g, [[78, 56], [88, 22], [106, 26], [122, 52], [114, 62], [98, 50], [92, 76]], '#8b837b', 4);
    for (const x of [90, 102]) poly(g, [[x, 26], [x - 6, 4], [x + 8, 20]], '#8b837b', 3.5);
    dot(g, 104, 36, 3, 3, INK);
    poly(g, [[18, 60], [36, 46, 70, 50], [94, 58], [92, 80], [64, 92, 24, 86]], '#8b837b', 4);
    for (const [a, c] of [[40, '#d8323a'], [56, '#e0b04a'], [70, '#7fae4a']]) dot(g, a, 48, 10, 10, c);
    poly(g, [[30, 56], [82, 56], [74, 96], [40, 96]], '#c9a15c', 4);
    line(g, [[34, 72], [79, 72]], '#8a6a32', 4); line(g, [[37, 85], [76, 85]], '#8a6a32', 4);
  },
  elitearmor: g => {   // peitoral de placa com friso dourado
    poly(g, [[34, 18], [48, 32, 64, 32], [80, 32, 94, 18], [112, 34], [104, 58, 100, 78], [94, 104, 64, 116], [34, 104, 28, 78], [24, 58, 16, 34]], STEEL, 3.5);
    poly(g, [[64, 32], [80, 32, 94, 18], [112, 34], [104, 58, 100, 78], [94, 104, 64, 116]], '#9aa4ad');
    line(g, [[36, 20], [48, 33, 64, 33], [80, 33, 92, 20]], GOLD, 7); line(g, [[64, 38], [64, 112]], GOLD, 5); line(g, [[29, 78], [64, 94, 99, 78]], GOLD, 5);
    for (const s of [-1, 1]) line(g, [[64 + s * 30, 44], [64 + s * 38, 62, 64 + s * 14, 72]], 'rgba(40,46,54,.6)', 3.5);
  },
  eliteblades: g => { sword(g, 52, 62, -0.32, 0.98); sword(g, 78, 62, 0.32, 0.98); },
  drill: g => { spear(g, 22, 118, 100, 30); shield(g, 50, 76, 0.72, BLUE, BLUE2, () => { for (const x of [-20, 2]) line(g, [[x, -20], [x + 18, 0], [x, 20]], '#ffd34e', 9); }); },
  longspear: g => { spear(g, 12, 118, 102, 26); heart(g, 90, 92); },
  longbow: g => { bow(g, 40, 58, 58); turn(g, 68, 64, 0, () => shaftArrow(g, 52)); },
  veteran: g => { bow(g, 40, 54, 56); turn(g, 68, 64, 0, () => shaftArrow(g, 52)); chevrons(g, 1); },
  relic: g => {   // Coletar relíquia: baú com tranca e brilho por cima
    for (const [x, y, k] of [[64, 24, 1], [24, 34, 0.5], [104, 34, 0.5]]) poly(g, [[x, y - 22 * k], [x + 5 * k, y - 5 * k], [x + 20 * k, y], [x + 5 * k, y + 5 * k], [x, y + 22 * k], [x - 5 * k, y + 5 * k], [x - 20 * k, y], [x - 5 * k, y - 5 * k]], '#ffe08a', 3 * k + 1);
    poly(g, [[14, 80], [14, 50, 40, 50], [88, 50], [114, 50, 114, 80]], WOOD, 4); poly(g, [[14, 80], [114, 80], [110, 116], [18, 116]], WOOD2, 4);
    line(g, [[24, 60], [104, 60]], 'rgba(255,220,170,.4)', 4); for (const x of [34, 94]) { line(g, [[x, 51], [x, 115]], INK, 14); line(g, [[x, 51], [x, 115]], GOLD, 8.5); }
    line(g, [[15, 80], [113, 80]], INK, 12); line(g, [[16, 80], [112, 80]], GOLD, 7); poly(g, [[53, 72], [75, 72], [73, 95], [64, 100, 55, 95]], '#ffe08a', 4); dot(g, 64, 82, 3.6, 3.6, INK); line(g, [[64, 83], [64, 90]], INK, 3.4);
  },
  revolt: g => {   // Revolução: forcado e tocha cruzados
    turn(g, 60, 66, 0.5, () => {
      line(g, [[0, 58], [0, -18]], INK, 14); line(g, [[0, 58], [0, -18]], WOOD, 9);
      for (const [c, w] of [[INK, 12], [STEEL, 6.5]]) { line(g, [[-22, -56], [-22, -26], [-22, -14, 0, -14], [22, -14, 22, -26], [22, -56]], c, w); line(g, [[0, -14], [0, -60]], c, w); }
    });
    turn(g, 68, 70, -0.55, () => {
      line(g, [[0, 54], [0, -6]], INK, 17); line(g, [[0, 54], [0, -6]], WOOD2, 12);
      poly(g, [[-15, -8], [-26, -34, -4, -66], [2, -48, 12, -52], [26, -30, 15, -8]], '#e8642a', 4); poly(g, [[-8, -10], [-12, -28, 0, -44], [12, -26, 8, -10]], '#ffd45a');
      poly(g, [[-15, -12], [15, -12], [12, 6], [-12, 6]], GOLD, 4);
    });
  },
  escort: g => {   // Função Escolta: escudo na frente do cajado do Monge
    line(g, [[90, 120], [90, 40]], INK, 13); line(g, [[90, 120], [90, 40]], WOOD, 8);
    for (const [c, w] of [[INK, 11], ['#5fd97a', 6]]) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(g, [[90, 34], [90 + Math.cos(a) * 27, 34 + Math.sin(a) * 27]], c, w); }
    dot(g, 90, 34, 14, 14, '#5fd97a', 4); dot(g, 86, 30, 5, 5, '#dcffe2'); shield(g, 48, 74, 0.86, BLUE, BLUE2, crossMark(g));
  },
  hunter: g => { bow(g, 34, 56, 56); turn(g, 66, 64, 0, () => shaftArrow(g, 54)); },
  heavysword: g => { sword(g, 60, 60, Math.PI / 4, 1.08); chevrons(g, 1); },
  tw_volley: g => { for (const y of [28, 64, 100]) turn(g, 66, y, -0.1, () => shaftArrow(g, 54), 0.98); },
  tw_pierce: g => { shield(g, 84, 64, 0.88, '#99a1a8', '#767f87'); poly(g, [[64, 46], [76, 56], [92, 44], [86, 62], [102, 72], [84, 74], [80, 90], [70, 76], [54, 82], [64, 66]], '#20140d'); turn(g, 48, 65, 0, () => shaftArrow(g, 44)); },
  bl_bolt: g => {
    line(g, [[10, 64], [78, 64]], INK, 21); line(g, [[10, 64], [78, 64]], WOOD, 15); line(g, [[16, 60], [76, 60]], '#c08a52', 3);
    poly(g, [[124, 64], [74, 28], [84, 64], [74, 100]], STEEL, 4); poly(g, [[124, 64], [84, 64], [74, 100]], STEEL2); for (const x of [26, 40]) line(g, [[x, 53], [x, 75]], '#5b636b', 6);
    for (const s of [-1, 1]) poly(g, [[34, 64 + s * 8], [20, 64 + s * 28], [2, 64 + s * 28], [10, 64 + s * 8]], RED, 3);
  },
  bl_rate: g => {   // feixe de corda torcida entre dois tornos
    for (const x of [26, 102]) { line(g, [[x, 14], [x, 114]], INK, 24); line(g, [[x, 14], [x, 114]], WOOD, 17); for (const y of [30, 98]) line(g, [[x - 9, y], [x + 9, y]], '#5b636b', 6); }
    for (let k = 0; k < 4; k++) { const y = 40 + k * 16; line(g, [[34, y], [94, y]], INK, 17); line(g, [[34, y], [94, y]], '#dcc48e', 12); for (let x = 40; x < 94; x += 11) line(g, [[x, y + 5], [x + 6, y - 5]], '#8d6c3c', 2.8); }
  },
  tw_rate: g => {   // ampulheta
    poly(g, [[38, 22], [90, 22], [88, 46, 70, 62], [70, 66], [88, 82, 90, 106], [38, 106], [40, 82, 58, 66], [58, 62], [40, 46, 38, 22]], '#d9e6ea', 3.5);
    poly(g, [[44, 38], [84, 38], [78, 50, 66, 60], [62, 60], [50, 50, 44, 38]], GOLD); poly(g, [[42, 102], [48, 84, 64, 80], [80, 84, 86, 102]], GOLD); line(g, [[64, 60], [64, 84]], GOLD, 3.5);
    for (const y of [18, 110]) { line(g, [[32, y], [96, y]], INK, 17); line(g, [[32, y], [96, y]], WOOD, 11); } for (const x of [32, 96]) line(g, [[x, 24], [x, 104]], WOOD2, 6);
  },
  // Avançar de era: coroa
  age: g => {
    poly(g, [[12, 40], [38, 66], [64, 20], [90, 66], [116, 40], [106, 104], [64, 116, 22, 104]], GOLD, 4); poly(g, [[64, 20], [90, 66], [116, 40], [106, 104], [64, 112]], 'rgba(150,92,10,.32)');
    line(g, [[22, 92], [64, 106, 106, 92]], GOLD2, 5); line(g, [[20, 80], [64, 92, 108, 80]], '#fbe08a', 4);
    for (const [x, y, c] of [[12, 38, RED], [64, 18, BLUE], [116, 38, RED]]) dot(g, x, y, 8, 8, c, 3.5);
    for (const [x, y, c] of [[40, 98, BLUE], [64, 102, RED], [88, 98, BLUE]]) dot(g, x, y, 5.5, 5.5, c, 2.6);
  },
  rally: g => { dot(g, 34, 116, 24, 7, '#6e8a3d', 3); line(g, [[32, 114], [32, 16]], INK, 14); line(g, [[32, 114], [32, 16]], WOOD, 8.5); cloth(g, 38, 24, 82, 44, BLUE, BLUE2); dot(g, 32, 12, 8, 8, GOLD, 3.5); },
  group: g => { pawn(g, 30, 54, 1.1, BLUE2, '#152f66'); pawn(g, 86, 54, 1.1, BLUE2, '#152f66'); pawn(g, 58, 82, 1.45, BLUE, BLUE2); dot(g, 102, 102, 22, 22, GOLD, 3.5); g.fillStyle = '#3a2209'; g.font = '700 32px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('I', 102, 104); },
  groupslot: g => { pawn(g, 32, 56, 1.15, BLUE2, '#152f66'); pawn(g, 96, 56, 1.15, BLUE2, '#152f66'); pawn(g, 64, 84, 1.5, BLUE, BLUE2); },
  lock: g => {
    line(g, [[38, 66], [38, 44], [38, 16, 64, 16], [90, 16, 90, 44], [90, 66]], INK, 21); line(g, [[38, 66], [38, 44], [38, 16, 64, 16], [90, 16, 90, 44], [90, 66]], '#aab3bb', 14);
    g.beginPath(); g.roundRect(20, 58, 88, 60, 9); g.fillStyle = GOLD; g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); line(g, [[28, 68], [100, 68]], '#fbe08a', 4); line(g, [[28, 109], [100, 109]], GOLD2, 5);
    dot(g, 64, 82, 9, 9, '#3a2209'); line(g, [[64, 84], [64, 102]], '#3a2209', 9);
  },
  // Comandos: traço grosso com contorno
  cancel: g => { for (const [c, w] of [[INK, 32], ['#cf3a2e', 23], ['#f08a72', 6]]) { const d = c === '#f08a72' ? -4 : 0; line(g, [[28 + d, 28 + d + 4], [100 + d, 100 + d + 4]], c, w); if (w > 6) line(g, [[100, 28], [28, 100]], c, w); } },
  confirm: g => { for (const [c, w] of [[INK, 32], ['#58a83e', 23]]) line(g, [[20, 68], [50, 98], [108, 30]], c, w); line(g, [[20, 62], [49, 90], [102, 28]], '#a8dd84', 5); },
  remove: g => { dot(g, 64, 64, 58, 58, '#a8281d', 4); g.beginPath(); g.arc(64, 64, 47, 0, TAU); g.strokeStyle = '#d9604c'; g.lineWidth = 5; g.stroke(); line(g, [[43, 43], [85, 85]], '#fff3e0', 17); line(g, [[85, 43], [43, 85]], '#fff3e0', 17); },
  rotate: g => { for (const [c, w] of [[INK, 27], [GOLD, 17]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(66, 66, 38, Math.PI * 0.98, Math.PI * 2.4); g.stroke(); } poly(g, [[2, 62], [54, 62], [28, 100]], GOLD, 5); line(g, [[42, 44], [52, 34, 68, 34]], '#fbe08a', 5); },
  clear: g => {   // o anel de seleção do jogo, cortado
    for (const [c, w] of [[INK, 18], ['#f6f1e2', 10]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(64, 70, 52, 30, 0, 0, TAU); g.stroke(); }
    line(g, [[24, 110], [104, 24]], INK, 22); line(g, [[24, 110], [104, 24]], '#cf3a2e', 13);
  },
  area: g => {
    for (const [c, w] of [[INK, 17], [CREAM, 9]]) for (const [x, y, a, b] of [[16, 22, 1, 1], [112, 22, -1, 1], [16, 106, 1, -1], [112, 106, -1, -1]]) line(g, [[x + a * 30, y], [x, y], [x, y + b * 28]], c, w);
    pawn(g, 64, 66, 1.35, BLUE, BLUE2);
  },
  menu: g => { for (const y of [28, 64, 100]) { line(g, [[24, y], [104, y]], INK, 24); line(g, [[24, y], [104, y]], '#e9d5a6', 16); line(g, [[26, y - 4], [102, y - 4]], '#fff6da', 3.5); } },
  sell: g => trade(g, true), buy: g => trade(g, false),
  // Economia
  builder: g => turn(g, 62, 66, -Math.PI / 4, () => {
    line(g, [[0, -12], [0, 58]], INK, 18); line(g, [[0, -12], [0, 58]], WOOD, 12); line(g, [[-3, 0], [-3, 54]], '#c08a52', 3);
    poly(g, [[-34, -48], [30, -48], [42, -36], [42, -22], [30, -12], [-34, -12]], '#8f989f', 4); poly(g, [[-34, -48], [30, -48], [40, -38], [-34, -38]], '#d6dce1'); line(g, [[-22, -47], [-22, -13]], '#5b636b', 4);
  }),
  herbs: g => {
    line(g, [[38, 122], [44, 74, 78, 20]], '#3f6e2c', 8);
    for (const [x, y, a, k] of [[40, 92, 2.5, 1], [58, 86, 0.1, 1], [46, 62, 2.7, 0.95], [70, 56, -0.1, 0.95], [58, 36, 2.8, 0.8], [80, 20, -0.9, 0.9]]) turn(g, x, y, a, () => { poly(g, [[0, 0], [16, -18, 38, 0], [16, 14, 0, 0]], '#6aa845', 3); line(g, [[4, 0], [30, 0]], '#37692a', 2.6); }, k);
    heart(g, 98, 94);
  },
  lookout: g => {
    for (const s of [-1, 1]) { line(g, [[64 + s * 14, 58], [64 + s * 26, 120]], INK, 12); line(g, [[64 + s * 14, 58], [64 + s * 26, 120]], WOOD, 7); } line(g, [[46, 100], [80, 76]], WOOD2, 5); line(g, [[82, 100], [48, 76]], WOOD2, 5);
    poly(g, [[34, 44], [94, 44], [90, 66], [38, 66]], '#a8744a', 3.5); for (const x of [48, 64, 80]) line(g, [[x, 46], [x, 64]], WOOD2, 2.6); for (const x of [42, 86]) line(g, [[x, 28], [x, 46]], WOOD2, 5);
    poly(g, [[64, 2], [76, 22, 104, 32], [24, 32], [52, 22, 64, 2]], '#b04a34', 3.5); line(g, [[108, 104], [108, 72]], INK, 14); poly(g, [[94, 76], [108, 56], [122, 76]], '#ffd34e', 3.5); line(g, [[108, 104], [108, 74]], '#ffd34e', 7);
  },
  hull: g => {
    line(g, [[64, 8], [64, 60]], WOOD2, 7); poly(g, [[70, 10], [106, 26, 104, 52], [70, 52]], CREAM, 3.5);
    poly(g, [[4, 54], [36, 68, 84, 64], [108, 62, 124, 44], [120, 88, 96, 106], [60, 114, 30, 106], [8, 90, 4, 54]], WOOD, 4); line(g, [[8, 62], [40, 76, 84, 72], [108, 70, 120, 56]], '#d2a05e', 6); for (const y of [86, 98]) line(g, [[18, y - 2], [60, y + 8, 108, y - 6]], WOOD2, 3.4);
  },
  hydrosaw: g => {
    for (let i = 0; i < 8; i++) turn(g, 48, 62, i * Math.PI / 4, () => { line(g, [[0, 0], [0, -40]], WOOD, 6); poly(g, [[-10, -50], [10, -50], [8, -38], [-8, -38]], WOOD2, 2.6); });
    g.beginPath(); g.arc(48, 62, 30, 0, TAU); g.strokeStyle = INK; g.lineWidth = 12; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 7; g.stroke(); dot(g, 48, 62, 8, 8, '#5b636b', 3);
    poly(g, [[0, 104], [16, 96, 32, 104], [48, 112, 64, 104], [80, 96, 92, 104], [92, 122], [0, 122]], '#4f9cc8', 3);
    turn(g, 98, 40, 0, () => { g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 20 : 29; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = STEEL; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); dot(g, 0, 0, 7, 7, STEEL2, 3); });
  },
  // Lampião: marca das dicas
  hint: g => {
    line(g, [[46, 24], [46, 4, 64, 4], [82, 4, 82, 24]], '#8e979f', 6); poly(g, [[64, 14], [84, 20, 92, 36], [36, 36], [44, 20, 64, 14]], '#5b636b', 3.5);
    poly(g, [[40, 38], [88, 38], [94, 100], [34, 100]], '#ffd76a', 3.5); poly(g, [[64, 50], [82, 74, 76, 88], [64, 98, 52, 88], [46, 74, 64, 50]], '#f08a2c'); dot(g, 64, 84, 6, 9, '#fff6cf');
    line(g, [[64, 38], [64, 48]], '#5b636b', 4); for (const s of [-1, 1]) line(g, [[64 + s * 25, 40], [64 + s * 29, 98]], '#5b636b', 7); line(g, [[32, 106], [96, 106]], INK, 18); line(g, [[32, 106], [96, 106]], '#5b636b', 11);
  },
};
