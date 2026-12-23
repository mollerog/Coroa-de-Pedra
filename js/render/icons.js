// =====================================================================
// ÍCONES DA INTERFACE
// Os ícones de unidades, construções e recursos são gerados com os
// MESMOS desenhos do mapa (sprites.js / buildings.js), então o botão
// mostra exatamente o que aparece no jogo, na cor do seu time.
// Os ícones de ação (atacar, parar, cancelar...) são desenhados aqui.
// Cada ícone vira uma imagem PNG (data URL) de 128×128, gerada uma vez.
// =====================================================================
import { DEF, RESOURCES, TROOPS } from '../config.js';
import { G, cam, view, shipTier, troopTier } from '../state.js';
import { ctx, setContext } from './draw.js';
import { drawUnit, drawResource } from './sprites.js';
import { drawBuilding } from './buildings.js';

const SIZE = 128;
// Moeda de ouro com seta (vender: seta para fora; comprar: seta para dentro)
function coinArrow(g, out) {
  g.fillStyle = '#e7b53c'; g.strokeStyle = '#7a5a12'; g.lineWidth = 6;
  g.beginPath(); g.arc(out ? 80 : 48, 70, 34, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = '#7a5a12'; g.font = 'bold 40px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', out ? 80 : 48, 72);
  g.fillStyle = out ? '#7fe07a' : '#ff8a5a'; g.strokeStyle = '#1b2a14'; g.lineWidth = 4;
  const x = out ? 8 : 86, d = out ? 1 : -1;
  g.beginPath(); g.moveTo(x, 26); g.lineTo(x + 26 * d, 26); g.lineTo(x + 26 * d, 14); g.lineTo(x + 44 * d, 34); g.lineTo(x + 26 * d, 54); g.lineTo(x + 26 * d, 42); g.lineTo(x, 42); g.closePath();
  g.fill(); g.stroke();
}
export const ICONS = {};

// <img> pronto para colocar no HTML
// 'keep' vira o desenho da Base na sua era atual (keep1..keep5)
export const icon = (name, cls = 'ic') => {
  if (name === 'keep' && G && G.age) name = 'keep' + G.age[0];
  if (name === 'galley' && G) name = ['galley', 'wargalley', 'galleass'][shipTier(0)];   // o nível atual da sua Galé
  if (TROOPS[name] && G && troopTier(0, name)) name += '_' + troopTier(0, name);   // tropa que evoluiu: o desenho do nível atual
  if (name === 'siegeship' && G && shipTier(0, 'siegeship')) name = 'cannonship';
  if (name === 'transport' && G) name = ['transport', 'transport2', 'transport3'][shipTier(0, 'transport')];
  return ICONS[name] ? `<img class="${cls}" src="${ICONS[name]}" alt="" draggable="false">` : '';
};

// Desenha "draw" numa tela grande, acha onde ficou o desenho e
// recorta/centraliza num quadrado de 128×128
function fromSprite(draw, zoom) {
  const big = document.createElement('canvas');
  big.width = big.height = 512;
  const c = big.getContext('2d');
  // "ctx" é uma ligação viva: guarda o valor atual antes de trocar
  const saved = { ctx, cx: cam.x, cy: cam.y, z: cam.zoom, w: view.w, h: view.h, time: G.time, sel: G.selection };
  try {
    setContext(c);
    view.w = 512; view.h = 640;                  // centro do mundo cai em (256, 320)
    cam.x = 0; cam.y = 0; cam.zoom = zoom;
    G.time = 0.3; G.selection = [];
    draw();
  } finally {
    setContext(saved.ctx);
    cam.x = saved.cx; cam.y = saved.cy; cam.zoom = saved.z;
    view.w = saved.w; view.h = saved.h; G.time = saved.time; G.selection = saved.sel;
  }
  // caixa do que foi desenhado
  const data = c.getImageData(0, 0, 512, 512).data;
  let x0 = 512, y0 = 512, x1 = 0, y1 = 0;
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    if (data[(y * 512 + x) * 4 + 3] < 40) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const out = document.createElement('canvas');
  out.width = out.height = SIZE;
  if (x1 <= x0) return out.toDataURL();
  const w = x1 - x0 + 1, h = y1 - y0 + 1, pad = SIZE * 0.06;
  const k = Math.min((SIZE - pad * 2) / w, (SIZE - pad * 2) / h);
  const oc = out.getContext('2d');
  oc.imageSmoothingQuality = 'high';
  oc.drawImage(big, x0, y0, w, h, (SIZE - w * k) / 2, (SIZE - h * k) / 2, w * k, h * k);
  return out.toDataURL();
}

// O mundo (0,0) fica no centro; estas posições caem perto do meio da tela grande
const unitIcon = (type, tier, fem) => fromSprite(() => drawUnit({
  id: 1, type, tier, fem, team: 0, x: 1, y: 1, face: 1, hp: 1, maxHp: 1, state: 'idle',
  walking: false, working: false, hitFlash: 0, attackAnim: 0, carry: 0,
}), 4);
const buildingIcon = (type, era) => {
  const d = DEF[type];
  // Muralha/portão: o ícone mostra um trecho ligado dos dois lados
  const links = d.wall || d.gate ? [true, true, false, false] : undefined;
  return fromSprite(() => drawBuilding({
    id: 1, type, team: 0, era, links, x: -d.size / 2, y: -d.size / 2, size: d.size, progress: 1,
    walkable: !!d.walkable, amount: d.food || 0, hp: 1, maxHp: 1, queue: [], pen: d.pen && [d.pen.takes[0], d.pen.takes[0]],
  }), 1.6);
};
const resourceIcon = (type, id = 1) => fromSprite(() => drawResource({ id, type, x: 0, y: 0, size: 1, amount: RESOURCES[type].amount, species: 'oak' }), 4);

// Cabeça de elefante de frente (ícones do Cercado); iron = presas grandes de aço
function eleHead(g, iron) {
  const sh = (c, fn, w = 5) => { g.beginPath(); fn(); g.fillStyle = c; g.fill(); g.strokeStyle = '#35312e'; g.lineWidth = w; g.stroke(); };
  for (const s of [-1, 1]) sh('#7d7873', () => { g.moveTo(64 + s * 16, 26); g.bezierCurveTo(64 + s * 40, 6, 64 + s * 62, 22, 64 + s * 58, 50); g.bezierCurveTo(64 + s * 54, 78, 64 + s * 34, 84, 64 + s * 20, 66); });
  for (const s of [-1, 1]) sh(iron ? '#dfe6ec' : '#f3ead0', () => { const L = iron ? 34 : 22; g.moveTo(64 + s * 12, 70); g.quadraticCurveTo(64 + s * 22, 70 + L, 64 + s * (iron ? 48 : 36), 66 + L); g.quadraticCurveTo(64 + s * 34, 60 + L * 0.6, 64 + s * 26, 66); }, 4);
  sh('#9a948d', () => { g.moveTo(40, 30); g.bezierCurveTo(44, 8, 84, 8, 88, 30); g.bezierCurveTo(92, 52, 84, 66, 76, 72); g.bezierCurveTo(74, 92, 76, 104, 84, 112); g.bezierCurveTo(76, 122, 58, 118, 55, 100); g.bezierCurveTo(54, 88, 54, 80, 52, 72); g.bezierCurveTo(44, 66, 36, 52, 40, 30); });
  g.fillStyle = '#17110d'; for (const x of [50, 78]) { g.beginPath(); g.arc(x, 48, 4.5, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = 'rgba(40,36,33,.5)'; g.lineWidth = 3; for (const y of [80, 90, 100]) { g.beginPath(); g.moveTo(56, y); g.lineTo(68, y + 2); g.stroke(); }
}

// ---------- ícones de ação (desenhados à mão, em 128×128) ----------
function drawn(paint) {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  const g = c.getContext('2d');
  g.lineCap = 'round'; g.lineJoin = 'round';
  paint(g);
  return c.toDataURL();
}
function stroke(g, color, width, pts) {
  g.strokeStyle = color; g.lineWidth = width;
  g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
}

// Espada inclinada (lâmina, guarda, cabo, pomo). angle em radianos.
function sword(g, angle) {
  g.save(); g.translate(64, 64); g.rotate(angle);
  g.fillStyle = '#dfe3e8'; g.beginPath(); g.moveTo(0, -54); g.lineTo(7, -44); g.lineTo(7, 14); g.lineTo(-7, 14); g.lineTo(-7, -44); g.closePath(); g.fill();
  g.fillStyle = '#a9b0b8'; g.fillRect(0, -46, 7, 60);                 // lado sombreado da lâmina
  g.fillStyle = '#c9a24a'; g.beginPath(); g.roundRect(-20, 14, 40, 9, 4); g.fill();   // guarda
  g.fillStyle = '#6b4a2b'; g.fillRect(-5, 23, 10, 22);                 // cabo
  g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(0, 50, 7, 0, Math.PI * 2); g.fill();  // pomo
  g.restore();
}

// Flecha inclinada com ponta de ferro e penas
function arrow(g) {
  g.save(); g.translate(64, 64); g.rotate(-Math.PI / 4);
  g.fillStyle = '#8a5a2b'; g.fillRect(-50, -4, 84, 8);                                   // haste
  g.fillStyle = '#c9ced4'; g.beginPath(); g.moveTo(54, 0); g.lineTo(30, -16); g.lineTo(34, 0); g.lineTo(30, 16); g.closePath(); g.fill();
  g.fillStyle = '#7d848c'; g.beginPath(); g.moveTo(54, 0); g.lineTo(34, 0); g.lineTo(30, 16); g.closePath(); g.fill();
  g.fillStyle = '#e9e2cf'; g.beginPath(); g.moveTo(-54, 0); g.lineTo(-40, -16); g.lineTo(-30, -16); g.lineTo(-40, 0); g.lineTo(-30, 16); g.lineTo(-40, 16); g.closePath(); g.fill();
  g.restore();
}
// "+" dourado no canto: indica melhoria
// Coração vermelho (pesquisas que dão vida)
function heart(g, x, y) {
  g.fillStyle = '#d8323a'; g.strokeStyle = '#f3e9cf'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(x, y + 22); g.bezierCurveTo(x - 30, y + 2, x - 18, y - 22, x, y - 8); g.bezierCurveTo(x + 18, y - 22, x + 30, y + 2, x, y + 22); g.closePath(); g.fill(); g.stroke();
}
// Divisas douradas (nível da tropa) no canto de baixo
function rank(g, n) {
  g.lineJoin = 'round'; g.lineCap = 'round';
  for (let k = 0; k < n; k++) for (const [c, w] of [['#3b2c10', 15], ['#f5c623', 9]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(76, 118 - k * 17); g.lineTo(96, 104 - k * 17); g.lineTo(116, 118 - k * 17); g.stroke(); }
}
function plus(g) {
  g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(100, 100, 24, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e7b53c'; g.fillRect(86, 95, 28, 10); g.fillRect(95, 86, 10, 28);
}

// Formação: pontinhos no desenho de cada uma (vermelho = corpo a corpo, azul = quem atira, cinza = cerco)
function formationIcon(g, dots) {
  for (const [x, y, c] of dots) { g.fillStyle = ['#d9553f', '#4b86ea', '#c9ced4'][c]; g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.fill(); }
}
const grid = (cols, rows, x0, y0, gap, row = r => r) => {
  const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push([x0 + c * gap, y0 + r * gap, row(r)]);
  return out;
};

// Livro aberto com pena (Copistas)
function bookIcon(g) {
  g.fillStyle = '#7a2f2f'; g.beginPath(); g.moveTo(10, 44); g.lineTo(64, 56); g.lineTo(118, 44); g.lineTo(118, 104); g.lineTo(64, 116); g.lineTo(10, 104); g.closePath(); g.fill();
  g.fillStyle = '#f1e6c6'; g.strokeStyle = '#5a4a2a'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(16, 46); g.lineTo(62, 56); g.lineTo(62, 108); g.lineTo(16, 98); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(112, 46); g.lineTo(66, 56); g.lineTo(66, 108); g.lineTo(112, 98); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#8a7a56'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(22, 58 + i * 10); g.lineTo(56, 65 + i * 10); g.moveTo(72, 65 + i * 10); g.lineTo(106, 58 + i * 10); g.stroke(); }
  g.fillStyle = '#f8f4e8'; g.strokeStyle = '#3d3d3d'; g.lineWidth = 3; g.beginPath(); g.moveTo(62, 90); g.lineTo(104, 22); g.lineTo(112, 28); g.lineTo(70, 98); g.closePath(); g.fill(); g.stroke();   // pena
}
function faithShield(g) {
  g.fillStyle = '#6a3d8f'; g.strokeStyle = '#e7b53c'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(22, 24); g.lineTo(106, 24); g.lineTo(106, 66); g.quadraticCurveTo(106, 102, 64, 120); g.quadraticCurveTo(22, 102, 22, 66); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#f8f0d8'; g.fillRect(57, 36, 14, 66); g.fillRect(40, 52, 48, 14);
}
const ACTION_ICONS = {
  form_rect: g => formationIcon(g, grid(5, 3, 24, 40, 20, r => Math.min(r, 2))),
  form_line: g => formationIcon(g, grid(6, 2, 14, 54, 20)),
  form_column: g => formationIcon(g, grid(2, 5, 54, 24, 20, r => r < 2 ? 0 : r < 4 ? 1 : 2)),
  form_box: g => formationIcon(g, grid(5, 5, 24, 24, 20).map(([x, y]) => {
    const ring = Math.max(Math.abs(x - 64), Math.abs(y - 64));
    return [x, y, ring > 30 ? 0 : ring > 0 ? 1 : 2];
  })),
  form_spread: g => formationIcon(g, grid(3, 3, 24, 30, 36, r => Math.min(r, 2)).map(([x, y, c], i) => [x + (Math.floor(i / 3) % 2 ? 18 : 0), y, c])),
  // Pesquisas do Ferreiro
  tech_melee: g => { sword(g, Math.PI / 5); plus(g); },
  tech_ranged: g => { arrow(g); plus(g); },
  tech_armor: g => {                          // cota de malha
    g.fillStyle = '#8c9196';
    g.beginPath(); g.moveTo(40, 14); g.lineTo(88, 14); g.lineTo(116, 40); g.lineTo(100, 56); g.lineTo(92, 48); g.lineTo(92, 114);
    g.lineTo(36, 114); g.lineTo(36, 48); g.lineTo(28, 56); g.lineTo(12, 40); g.closePath(); g.fill();
    g.fillStyle = '#6f757b';
    for (let y = 26; y < 112; y += 10) for (let x = 40 + (y % 20 ? 5 : 0); x < 90; x += 10) { g.beginPath(); g.arc(x, y, 2.6, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#16261b'; g.beginPath(); g.arc(64, 14, 13, 0, Math.PI); g.fill();     // gola
    plus(g);
  },
  attack: g => { sword(g, -Math.PI / 4); sword(g, Math.PI / 4); },
  // Posturas: avançar (espada e setas), defender (escudo), manter (lança fincada), sem ataque (espada riscada)
  stance_agg: g => { sword(g, -0.5); g.strokeStyle = '#e0503c'; g.lineWidth = 9; g.lineCap = 'round'; [[78, 70], [96, 70]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y - 22); g.lineTo(x + 18, y); g.lineTo(x, y + 22); g.stroke(); }); },
  stance_def: g => {
    g.fillStyle = '#2f5fb8'; g.strokeStyle = '#e9e2cf'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(24, 24); g.lineTo(104, 24); g.lineTo(104, 66); g.quadraticCurveTo(104, 100, 64, 118); g.quadraticCurveTo(24, 100, 24, 66); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e9e2cf'; g.fillRect(58, 34, 12, 70); g.fillRect(36, 54, 56, 12);
  },
  stance_hold: g => {
    g.fillStyle = '#8a5a2b'; g.fillRect(60, 12, 8, 90);
    g.fillStyle = '#c9ced4'; g.beginPath(); g.moveTo(64, 2); g.lineTo(74, 24); g.lineTo(54, 24); g.closePath(); g.fill();
    g.fillStyle = '#9a9488'; [[28, 104, 34], [58, 108, 40], [92, 104, 30]].forEach(([x, y, w]) => { g.beginPath(); g.roundRect(x, y - 10, w, 20, 6); g.fill(); });
  },
  stance_none: g => { sword(g, -Math.PI / 4); g.strokeStyle = '#d8323a'; g.lineWidth = 11; g.beginPath(); g.arc(64, 64, 46, 0, Math.PI * 2); g.moveTo(32, 96); g.lineTo(96, 32); g.stroke(); },
  // Avançar de era: coroa dourada com pedras
  age: g => {
    g.fillStyle = '#b8860b';
    g.beginPath(); g.moveTo(14, 96); g.lineTo(20, 34); g.lineTo(44, 62); g.lineTo(64, 22); g.lineTo(84, 62); g.lineTo(108, 34); g.lineTo(114, 96); g.closePath(); g.fill();
    g.fillStyle = '#f5c623';
    g.beginPath(); g.moveTo(20, 92); g.lineTo(25, 44); g.lineTo(45, 68); g.lineTo(64, 32); g.lineTo(83, 68); g.lineTo(103, 44); g.lineTo(108, 92); g.closePath(); g.fill();
    g.fillStyle = '#c99a22'; g.fillRect(14, 92, 100, 16);
    [[20, 34], [64, 22], [108, 34]].forEach(([x, y]) => { g.fillStyle = '#f5c623'; g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.fill(); });
    [[40, 100, '#c8372d'], [64, 100, '#2f6fd6'], [88, 100, '#c8372d']].forEach(([x, y, c]) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill(); });
  },
  // Ponto de reunião: bandeira azul num mastro
  rally: g => {
    g.fillStyle = '#6b4a2b'; g.fillRect(30, 12, 10, 104);
    g.fillStyle = '#2f6fd6'; g.beginPath(); g.moveTo(40, 16); g.quadraticCurveTo(76, 6, 112, 26); g.lineTo(112, 66); g.quadraticCurveTo(76, 48, 40, 60); g.closePath(); g.fill();
    g.fillStyle = '#e7b53c'; g.beginPath(); g.arc(35, 12, 7, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(35, 116, 22, 7, 0, 0, Math.PI * 2); g.fill();
  },
  // Carrinho de mão: caixa de madeira, roda e cabos
  wheelbarrow: g => {
    g.lineCap = 'round';
    g.strokeStyle = '#5a3a1c'; g.lineWidth = 9; g.beginPath(); g.moveTo(30, 66); g.lineTo(112, 48); g.stroke();   // cabos
    g.fillStyle = '#a8743c'; g.strokeStyle = '#5a3a1c'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(14, 46); g.lineTo(84, 46); g.lineTo(74, 82); g.lineTo(28, 82); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e7b53c'; g.beginPath(); g.ellipse(48, 46, 30, 8, 0, Math.PI, 0); g.fill();                  // carga de ouro
    g.fillStyle = '#3b2a1a'; g.beginPath(); g.arc(40, 96, 17, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#9aa0a6'; g.beginPath(); g.arc(40, 96, 7, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#5a3a1c'; g.lineWidth = 7; g.beginPath(); g.moveTo(66, 82); g.lineTo(72, 108); g.stroke();   // pé
  },
  // Cantaria: Alvenaria reforçada (muro de blocos com coração) e Argamassa rápida (colher de pedreiro sobre um bloco)
  tech_masonry: g => {
    g.fillStyle = '#9aa0a6'; g.strokeStyle = '#4a4f55'; g.lineWidth = 4;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const x = 12 + c * 36 + (r % 2 ? -18 : 0); g.beginPath(); g.rect(x, 24 + r * 22, 34, 20); g.fill(); g.stroke(); }
    heart(g, 96, 96);
  },
  mortar: g => {
    g.fillStyle = '#9aa0a6'; g.strokeStyle = '#4a4f55'; g.lineWidth = 4; g.beginPath(); g.rect(16, 78, 70, 32); g.fill(); g.stroke();
    g.fillStyle = '#b9a98a'; g.fillRect(16, 70, 70, 10);
    g.save(); g.translate(78, 40); g.rotate(Math.PI / 5);
    g.fillStyle = '#8a5a2b'; g.fillRect(-5, 14, 10, 40);
    g.fillStyle = '#c9ced4'; g.beginPath(); g.moveTo(0, -34); g.lineTo(20, 14); g.lineTo(-20, 14); g.closePath(); g.fill(); g.stroke();
    g.restore();
  },
  // Machado duplo: cabo e lâmina dos dois lados
  axe: g => {
    g.save(); g.translate(64, 64); g.rotate(-Math.PI / 5);
    g.fillStyle = '#8a5a2b'; g.fillRect(-6, -40, 12, 96);
    g.fillStyle = '#c9ced4'; g.strokeStyle = '#4a4f55'; g.lineWidth = 4;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -38); g.quadraticCurveTo(s * 50, -50, s * 46, -8); g.quadraticCurveTo(s * 26, -16, 0, -10); g.closePath(); g.fill(); g.stroke(); }
    g.restore();
  },
  // Picareta (Mineração) com uma pepita
  pick: g => {
    g.fillStyle = '#e7b53c'; g.strokeStyle = '#7a5a12'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(80, 104); g.lineTo(98, 86); g.lineTo(118, 96); g.lineTo(112, 116); g.lineTo(88, 118); g.closePath(); g.fill(); g.stroke();
    g.save(); g.translate(56, 60); g.rotate(Math.PI / 4);
    g.fillStyle = '#8a5a2b'; g.fillRect(-6, -18, 12, 78);
    g.fillStyle = '#9aa0a6'; g.strokeStyle = '#4a4f55'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-52, -6); g.quadraticCurveTo(0, -40, 52, -6); g.quadraticCurveTo(0, -24, -52, -6); g.closePath(); g.fill(); g.stroke();
    g.restore();
  },
  // Arado: lâmina de ferro puxando um sulco na terra
  plow: g => {
    g.fillStyle = '#7a5634'; g.beginPath(); g.ellipse(64, 104, 54, 14, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#5a3a1c'; g.lineWidth = 4; [80, 100].forEach(y => { g.beginPath(); g.moveTo(20, y + 8); g.lineTo(108, y); g.stroke(); });
    g.strokeStyle = '#8a5a2b'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(20, 26); g.lineTo(70, 76); g.stroke();
    g.beginPath(); g.moveTo(14, 40); g.lineTo(34, 20); g.stroke();
    g.fillStyle = '#c9ced4'; g.strokeStyle = '#4a4f55'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(62, 70); g.lineTo(104, 76); g.lineTo(82, 98); g.closePath(); g.fill(); g.stroke();
  },
  // Carroça: caixa maior com duas rodas
  cart: g => {
    g.fillStyle = '#a8743c'; g.strokeStyle = '#5a3a1c'; g.lineWidth = 5;
    g.beginPath(); g.roundRect(14, 40, 92, 40, 4); g.fill(); g.stroke();
    g.fillStyle = '#c99a5e'; g.fillRect(14, 40, 92, 10);
    g.fillStyle = '#e7b53c'; g.beginPath(); g.ellipse(46, 40, 24, 9, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#7fbf4a'; g.beginPath(); g.ellipse(80, 40, 18, 8, 0, Math.PI, 0); g.fill();
    g.strokeStyle = '#5a3a1c'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(106, 70); g.lineTo(124, 78); g.stroke();
    for (const x of [36, 84]) { g.fillStyle = '#3b2a1a'; g.beginPath(); g.arc(x, 92, 17, 0, Math.PI * 2); g.fill(); g.fillStyle = '#9aa0a6'; g.beginPath(); g.arc(x, 92, 6, 0, Math.PI * 2); g.fill(); }
  },
  // Seteiras: muro de pedra com fenda e flecha saindo
  arrowslits: g => {
    g.fillStyle = '#cbc5b6'; g.strokeStyle = '#6f6a60'; g.lineWidth = 4; g.beginPath(); g.roundRect(18, 20, 64, 96, 4); g.fill(); g.stroke();
    [[18, 44], [18, 70], [18, 96]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 64, y); g.stroke(); });
    g.fillStyle = '#1c140c'; g.fillRect(44, 34, 10, 54);
    g.strokeStyle = '#5a3a1c'; g.lineWidth = 6; g.beginPath(); g.moveTo(50, 60); g.lineTo(118, 40); g.stroke();
    g.fillStyle = '#c9ced4'; g.beginPath(); g.moveTo(124, 38); g.lineTo(106, 36); g.lineTo(112, 50); g.closePath(); g.fill();
  },
  // Serra de arco
  saw: g => {
    g.strokeStyle = '#8a5a2b'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(20, 84); g.quadraticCurveTo(64, 10, 108, 84); g.stroke();
    g.fillStyle = '#c9ced4'; g.strokeStyle = '#4a4f55'; g.lineWidth = 3; g.beginPath(); g.moveTo(20, 84);
    for (let x = 20; x <= 108; x += 8) { g.lineTo(x + 4, 96); g.lineTo(x + 8, 88); }
    g.lineTo(108, 84); g.closePath(); g.fill(); g.stroke();
  },
  // Poço escorado: boca de túnel com vigas e ouro
  shaft: g => {
    g.fillStyle = '#7d6a4c'; g.beginPath(); g.moveTo(8, 116); g.lineTo(30, 30); g.lineTo(98, 30); g.lineTo(120, 116); g.closePath(); g.fill();
    g.fillStyle = '#1c140c'; g.beginPath(); g.moveTo(36, 116); g.lineTo(44, 56); g.lineTo(84, 56); g.lineTo(92, 116); g.closePath(); g.fill();
    g.fillStyle = '#8a5a2b'; g.fillRect(34, 50, 12, 66); g.fillRect(82, 50, 12, 66); g.fillRect(28, 42, 72, 14);
    g.fillStyle = '#f5c623'; [[56, 104], [70, 98], [64, 110]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill(); });
  },
  // Treino de recrutas: lança e escudo cruzados com uma estrela de velocidade
  drill: g => {
    g.strokeStyle = '#8a5a2b'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(22, 112); g.lineTo(104, 20); g.stroke();
    g.fillStyle = '#c9ced4'; g.beginPath(); g.moveTo(112, 10); g.lineTo(94, 22); g.lineTo(106, 32); g.closePath(); g.fill();
    g.fillStyle = '#2f5fd0'; g.strokeStyle = '#e9e2cf'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(44, 46); g.lineTo(80, 58); g.quadraticCurveTo(78, 100, 44, 118); g.quadraticCurveTo(12, 100, 10, 58); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#f5c623'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('»', 44, 84);
  },
  // Arqueiro longo
  longbow: g => {
    g.strokeStyle = '#8a5a2b'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(38, 8); g.quadraticCurveTo(110, 64, 38, 120); g.stroke();
    g.strokeStyle = '#e9e2cf'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(38, 8); g.lineTo(38, 120); g.stroke();
    g.strokeStyle = '#5a3a1c'; g.lineWidth = 5; g.beginPath(); g.moveTo(14, 64); g.lineTo(118, 64); g.stroke();
    g.fillStyle = '#c9ced4'; g.beginPath(); g.moveTo(124, 64); g.lineTo(106, 56); g.lineTo(106, 72); g.closePath(); g.fill();
  },
  // Ferradura
  horseshoe: g => {
    g.strokeStyle = '#4a4f55'; g.lineWidth = 26; g.lineCap = 'butt'; g.beginPath(); g.arc(64, 60, 34, Math.PI * 0.85, Math.PI * 2.15); g.stroke();
    g.strokeStyle = '#c9ced4'; g.lineWidth = 18; g.beginPath(); g.arc(64, 60, 34, Math.PI * 0.85, Math.PI * 2.15); g.stroke();
    g.fillStyle = '#4a4f55'; for (let k = 0; k < 6; k++) { const a = Math.PI * (0.95 + k * 0.22); g.beginPath(); g.arc(64 + Math.cos(a) * 34, 60 + Math.sin(a) * 34, 3, 0, Math.PI * 2); g.fill(); }
  },
  // Ervas medicinais: raminho verde e uma cruz
  herbs: g => {
    g.strokeStyle = '#3d7a34'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(40, 118); g.quadraticCurveTo(50, 70, 76, 30); g.stroke();
    g.fillStyle = '#6fbf4a'; [[52, 86, -0.6], [66, 62, 0.7], [58, 52, -0.8], [76, 36, 0.4], [46, 100, 0.8]].forEach(([x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2); g.fill(); g.restore(); });
    g.fillStyle = '#e9e2cf'; g.fillRect(92, 66, 10, 36); g.fillRect(79, 79, 36, 10);
  },
  // Rotação de culturas: dois canteiros (trigo e verde) com seta circular
  rotation: g => {
    g.fillStyle = '#d9b44a'; g.beginPath(); g.roundRect(10, 62, 52, 54, 6); g.fill();
    g.fillStyle = '#6fbf4a'; g.beginPath(); g.roundRect(66, 62, 52, 54, 6); g.fill();
    g.strokeStyle = 'rgba(60,40,10,.45)'; g.lineWidth = 4;
    for (const x of [22, 36, 50]) { g.beginPath(); g.moveTo(x, 70); g.lineTo(x, 108); g.stroke(); }
    for (const x of [78, 92, 106]) { g.beginPath(); g.moveTo(x, 70); g.lineTo(x, 108); g.stroke(); }
    g.strokeStyle = '#f3e9cf'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.arc(64, 46, 30, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.fillStyle = '#f3e9cf'; g.beginPath(); g.moveTo(104, 40); g.lineTo(84, 34); g.lineTo(98, 58); g.closePath(); g.fill();
  },
  // Serra de vaivém: moldura de madeira com a lâmina de dentes sobre um tronco
  pitsaw: g => {
    g.fillStyle = '#8a5a30'; g.beginPath(); g.roundRect(14, 84, 100, 26, 8); g.fill();
    g.strokeStyle = '#4a3320'; g.lineWidth = 4; g.strokeRect(34, 22, 60, 62);
    g.fillStyle = '#c9ced3'; g.beginPath(); g.moveTo(52, 26); g.lineTo(52, 84);
    for (let y = 84; y > 30; y -= 8) { g.lineTo(60, y - 4); g.lineTo(52, y - 8); }
    g.closePath(); g.fill();
    g.fillStyle = '#6b6f73'; g.fillRect(30, 18, 68, 8);
  },
  // Templo: Fervor (chama dourada), Devoção (escudo com cruz; II ganha estrela)
  fervor: g => {
    g.fillStyle = '#d9572b'; g.beginPath(); g.moveTo(66, 8); g.bezierCurveTo(74, 40, 108, 54, 100, 90); g.bezierCurveTo(94, 116, 36, 120, 28, 88); g.bezierCurveTo(24, 64, 46, 58, 48, 36); g.bezierCurveTo(60, 44, 66, 30, 66, 8); g.closePath(); g.fill();
    g.fillStyle = '#ffd65a'; g.beginPath(); g.moveTo(66, 48); g.bezierCurveTo(70, 68, 88, 74, 84, 94); g.bezierCurveTo(78, 112, 48, 112, 44, 92); g.bezierCurveTo(42, 78, 62, 72, 66, 48); g.closePath(); g.fill();
  },
  devotion: g => { faithShield(g); },
  devotion2: g => {
    faithShield(g);
    g.fillStyle = '#e7b53c'; g.strokeStyle = '#7a5a12'; g.lineWidth = 3; g.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 8 : 18, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(102 + r * Math.cos(a), 26 + r * Math.sin(a)); }
    g.closePath(); g.fill(); g.stroke();
  },
  // Copistas: livro aberto com pena (II: ganha uma estrela dourada)
  copyist: g => { bookIcon(g); },
  copyist2: g => {
    bookIcon(g);
    g.fillStyle = '#e7b53c'; g.strokeStyle = '#7a5a12'; g.lineWidth = 3; g.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 16, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(100 + r * Math.cos(a), 30 + r * Math.sin(a)); }
    g.closePath(); g.fill(); g.stroke();
  },
  // Letras de câmbio: pergaminho enrolado com selo e moeda
  exchange: g => {
    g.fillStyle = '#e9dcb8'; g.strokeStyle = '#6b5a36'; g.lineWidth = 4;
    g.beginPath(); g.rect(22, 30, 70, 62); g.fill(); g.stroke();
    g.fillStyle = '#cdb98a'; g.beginPath(); g.ellipse(22, 61, 8, 31, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = '#6b5a36'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(40, 44 + i * 12); g.lineTo(80, 44 + i * 12); g.stroke(); }
    g.fillStyle = '#e7b53c'; g.strokeStyle = '#7a5a12'; g.lineWidth = 4; g.beginPath(); g.arc(94, 92, 22, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#7a5a12'; g.fillRect(90, 80, 8, 24);
  },
  // Estacada: cerca de estacas pontiagudas
  stockade: g => {
    g.fillStyle = '#8a6a43'; for (let i = 0; i < 5; i++) { const x = 14 + i * 22; g.fillRect(x, 50, 14, 62); g.beginPath(); g.moveTo(x, 50); g.lineTo(x + 7, 28); g.lineTo(x + 14, 50); g.closePath(); g.fill(); }
    g.fillStyle = '#5e4228'; g.fillRect(8, 74, 112, 8);
  },
  // Couraça de elite: peitoral com friso dourado
  elitearmor: g => {
    g.fillStyle = '#aeb6bf'; g.beginPath(); g.moveTo(34, 24); g.lineTo(94, 24); g.lineTo(104, 50); g.lineTo(90, 112); g.lineTo(38, 112); g.lineTo(24, 50); g.closePath(); g.fill();
    g.strokeStyle = '#e7b53c'; g.lineWidth = 7; g.beginPath(); g.moveTo(64, 28); g.lineTo(64, 108); g.moveTo(32, 56); g.lineTo(96, 56); g.stroke();
  },
  // Lâminas de elite: espada longa com punho dourado
  eliteblades: g => {
    g.fillStyle = '#dfe4e8'; g.beginPath(); g.moveTo(64, 8); g.lineTo(76, 28); g.lineTo(72, 88); g.lineTo(56, 88); g.lineTo(52, 28); g.closePath(); g.fill();
    g.fillStyle = '#e7b53c'; g.fillRect(34, 88, 60, 10); g.fillRect(58, 98, 12, 22);
  },
  // Atalaia alta: torre fina com cabine e seta para o alto
  lookout: g => {
    g.fillStyle = '#8f8a80'; g.fillRect(52, 50, 24, 62);
    g.fillStyle = '#a8794a'; g.fillRect(40, 30, 48, 22);
    g.fillStyle = '#7a3b2e'; g.beginPath(); g.moveTo(34, 32); g.lineTo(64, 8); g.lineTo(94, 32); g.closePath(); g.fill();
    g.strokeStyle = '#f3e9cf'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(100, 92); g.lineTo(100, 60); g.moveTo(90, 70); g.lineTo(100, 58); g.lineTo(110, 70); g.stroke();
  },
  // Torre: Guarnição treinada (ampulheta e flecha), Ponta perfurante (ponta com armadura furada), Salva cerrada (três flechas)
  tw_rate: g => {
    g.fillStyle = '#a8794a'; g.fillRect(34, 14, 60, 10); g.fillRect(34, 104, 60, 10);
    g.fillStyle = '#f3e9cf'; g.beginPath(); g.moveTo(40, 24); g.lineTo(88, 24); g.lineTo(64, 64); g.closePath(); g.fill();
    g.fillStyle = '#d9a93a'; g.beginPath(); g.moveTo(64, 64); g.lineTo(90, 104); g.lineTo(38, 104); g.closePath(); g.fill();
  },
  tw_pierce: g => {
    g.fillStyle = '#9aa3ab'; g.beginPath(); g.roundRect(60, 24, 52, 80, 8); g.fill();
    g.fillStyle = '#4a4f55'; g.beginPath(); g.arc(86, 64, 12, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#dfe4e8'; g.beginPath(); g.moveTo(8, 64); g.lineTo(46, 50); g.lineTo(46, 78); g.closePath(); g.fill();
    g.fillRect(44, 60, 40, 8);
  },
  tw_volley: g => {
    g.fillStyle = '#dfe4e8'; g.strokeStyle = '#8a5a2b'; g.lineWidth = 5; g.lineCap = 'round';
    for (const y of [34, 64, 94]) { g.beginPath(); g.moveTo(14, y + 8); g.lineTo(90, y); g.stroke(); g.beginPath(); g.moveTo(112, y - 2); g.lineTo(88, y - 10); g.lineTo(88, y + 10); g.closePath(); g.fill(); }
  },
  // Balista: Torção reforçada (corda torcida), Virote de ponta larga, Armação de ferro (quadro de ferro)
  bl_rate: g => {
    g.strokeStyle = '#e8d9a8'; g.lineWidth = 8; g.lineCap = 'round';
    for (let a = 0; a < 3; a++) { g.beginPath(); g.moveTo(24, 30 + a * 36); g.bezierCurveTo(50, 10 + a * 36, 80, 52 + a * 36, 104, 30 + a * 36); g.stroke(); }
  },
  bl_bolt: g => {
    g.fillStyle = '#8a5a2b'; g.fillRect(10, 58, 70, 12);
    g.fillStyle = '#dfe4e8'; g.beginPath(); g.moveTo(120, 64); g.lineTo(76, 30); g.lineTo(84, 64); g.lineTo(76, 98); g.closePath(); g.fill();
  },
  bl_frame: g => {
    g.strokeStyle = '#6b727a'; g.lineWidth = 12; g.strokeRect(24, 24, 80, 80);
    g.strokeStyle = '#d9a93a'; g.lineWidth = 6; g.beginPath(); g.moveTo(24, 24); g.lineTo(104, 104); g.moveTo(104, 24); g.lineTo(24, 104); g.stroke();
  },
  // Sino de alarme: sino dourado com badalo
  bell: g => {
    g.fillStyle = '#4a3320'; g.fillRect(24, 14, 80, 10);
    g.fillStyle = '#d9a93a'; g.beginPath(); g.moveTo(40, 92); g.quadraticCurveTo(40, 30, 64, 28); g.quadraticCurveTo(88, 30, 88, 92); g.closePath(); g.fill();
    g.fillRect(34, 90, 60, 10);
    g.fillStyle = '#6b4a2b'; g.beginPath(); g.arc(64, 108, 8, 0, Math.PI * 2); g.fill();
  },
  // Luneta: tubo de latão com lente
  spyglass: g => {
    g.fillStyle = '#6b4a2b'; g.beginPath(); g.roundRect(14, 72, 44, 22, 6); g.fill();
    g.fillStyle = '#d9a93a'; g.beginPath(); g.roundRect(54, 66, 34, 30, 6); g.fill();
    g.fillStyle = '#b98a2a'; g.beginPath(); g.roundRect(84, 58, 28, 46, 6); g.fill();
    g.fillStyle = '#9fd3ee'; g.beginPath(); g.ellipse(110, 81, 6, 18, 0, 0, Math.PI * 2); g.fill();
  },
  // Serra hidráulica: roda d'água com lâmina circular
  hydrosaw: g => {
    g.strokeStyle = '#4a3320'; g.lineWidth = 8; g.beginPath(); g.arc(46, 70, 34, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 5; for (let a = 0; a < 8; a++) { g.beginPath(); g.moveTo(46, 70); g.lineTo(46 + Math.cos(a * Math.PI / 4) * 38, 70 + Math.sin(a * Math.PI / 4) * 38); g.stroke(); }
    g.fillStyle = '#5aa6d6'; g.fillRect(8, 98, 64, 14);
    g.fillStyle = '#c9ced3'; g.strokeStyle = '#4a4f55'; g.lineWidth = 3; g.beginPath(); g.arc(98, 44, 22, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#4a4f55'; for (let a = 0; a < 10; a++) { g.beginPath(); g.arc(98 + Math.cos(a * Math.PI / 5) * 22, 44 + Math.sin(a * Math.PI / 5) * 22, 4, 0, Math.PI * 2); g.fill(); }
  },
  // Galerias: boca de túnel escorada com a luz ao fundo
  galleries: g => {
    g.fillStyle = '#8f7b5c'; g.beginPath(); g.moveTo(8, 116); g.lineTo(8, 70); g.quadraticCurveTo(64, -10, 120, 70); g.lineTo(120, 116); g.closePath(); g.fill();
    g.fillStyle = '#2b2118'; g.beginPath(); g.moveTo(30, 116); g.lineTo(30, 76); g.quadraticCurveTo(64, 20, 98, 76); g.lineTo(98, 116); g.closePath(); g.fill();
    g.strokeStyle = '#8a5a30'; g.lineWidth = 7; g.beginPath(); g.moveTo(30, 116); g.lineTo(30, 76); g.moveTo(98, 116); g.lineTo(98, 76); g.moveTo(26, 78); g.lineTo(102, 78); g.stroke();
    g.fillStyle = '#e7b53c'; g.beginPath(); g.arc(64, 100, 6, 0, Math.PI * 2); g.fill();
  },
  // Veio rico: rocha cortada por um veio de ouro
  richvein: g => {
    g.fillStyle = '#8f8a80'; g.beginPath(); g.moveTo(10, 108); g.lineTo(22, 50); g.lineTo(60, 22); g.lineTo(104, 40); g.lineTo(120, 108); g.closePath(); g.fill();
    g.strokeStyle = '#4a4f55'; g.lineWidth = 4; g.stroke();
    g.strokeStyle = '#f0c040'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(26, 96); g.lineTo(52, 66); g.lineTo(66, 80); g.lineTo(100, 44); g.stroke();
    g.fillStyle = '#fff3b0'; for (const [x, y] of [[52, 66], [100, 44], [34, 88]]) { g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill(); }
  },
  // Pesquisas da Doca: rede de linho, casco largo, vela de pano
  nets: g => {
    g.strokeStyle = '#6a4a28'; g.lineWidth = 5; g.beginPath(); g.moveTo(20, 20); g.lineTo(108, 20); g.stroke();
    g.strokeStyle = '#d6c9a2'; g.lineWidth = 3;
    for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(20 + i * 11, 20); g.lineTo(26 + i * 9, 100); g.stroke(); }
    for (let j = 1; j <= 5; j++) { g.beginPath(); g.moveTo(22 + j * 1, 20 + j * 16); g.lineTo(106 - j * 1.5, 20 + j * 16); g.stroke(); }
    g.fillStyle = '#9fc7d6'; g.beginPath(); g.ellipse(64, 96, 12, 5, 0, 0, Math.PI * 2); g.fill();
  },
  hull: g => {
    g.fillStyle = '#6b4a2c'; g.strokeStyle = '#3a2818'; g.lineWidth = 4; g.beginPath(); g.moveTo(6, 56); g.lineTo(122, 48); g.lineTo(104, 100); g.lineTo(26, 104); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#a3815a'; g.beginPath(); g.moveTo(6, 56); g.lineTo(122, 48); g.lineTo(118, 62); g.lineTo(10, 70); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#e7b53c'; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 38); g.lineTo(12, 38); g.moveTo(26, 28); g.lineTo(26, 48); g.stroke();
  },
  nursery: g => {
    g.fillStyle = '#9fc7d6'; g.beginPath(); g.ellipse(64, 80, 54, 26, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#6a4a28'; g.lineWidth = 6; g.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = 64 + Math.cos(a) * 44, y = 80 + Math.sin(a) * 20; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 26); g.stroke(); }
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(64, 78, 14, 6, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(78, 78); g.lineTo(90, 70); g.lineTo(90, 86); g.fill();
  },
  trawl: g => {
    g.fillStyle = '#6b4a2c'; g.beginPath(); g.moveTo(8, 30); g.lineTo(60, 30); g.lineTo(52, 62); g.lineTo(14, 62); g.closePath(); g.fill();
    g.strokeStyle = '#d6c9a2'; g.lineWidth = 3; g.fillStyle = 'rgba(214,201,162,.35)';
    g.beginPath(); g.moveTo(50, 40); g.lineTo(122, 28); g.lineTo(122, 110); g.lineTo(46, 70); g.closePath(); g.fill(); g.stroke();
    for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(50 + i * 14, 38 - i * 2); g.lineTo(46 + i * 15, 70 + i * 8); g.stroke(); }
    g.fillStyle = '#d9eef5'; for (const [x, y] of [[96, 70], [106, 86], [90, 90]]) { g.beginPath(); g.ellipse(x, y, 7, 3, 0.3, 0, Math.PI * 2); g.fill(); }
  },
  sails: g => {
    g.strokeStyle = '#5a4128'; g.lineWidth = 5; g.beginPath(); g.moveTo(52, 12); g.lineTo(52, 100); g.stroke();
    g.fillStyle = '#efe4c8'; g.strokeStyle = '#6a4a28'; g.lineWidth = 3; g.beginPath(); g.moveTo(56, 14); g.lineTo(56, 84); g.lineTo(108, 76); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(48, 28); g.lineTo(48, 84); g.lineTo(20, 80); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#8a6038'; g.beginPath(); g.moveTo(14, 92); g.lineTo(114, 88); g.lineTo(98, 112); g.lineTo(28, 114); g.closePath(); g.fill();
  },
  // Mó de pedra: disco de moinho com furo e sulcos
  millstone: g => {
    g.fillStyle = '#8f8a80'; g.beginPath(); g.ellipse(64, 76, 52, 28, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c9c3b3'; g.strokeStyle = '#4a4f55'; g.lineWidth = 4; g.beginPath(); g.ellipse(64, 66, 52, 28, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = '#8f8a80'; g.lineWidth = 3; for (let a = 0; a < 6; a++) { g.beginPath(); g.moveTo(64 + Math.cos(a) * 12, 66 + Math.sin(a) * 6); g.lineTo(64 + Math.cos(a) * 44, 66 + Math.sin(a) * 23); g.stroke(); }
    g.fillStyle = '#4a4f55'; g.beginPath(); g.ellipse(64, 66, 9, 5, 0, 0, Math.PI * 2); g.fill();
  },
  // Moinho de vento: quatro velas em cruz
  windmill: g => {
    g.fillStyle = '#c9c3b3'; g.strokeStyle = '#4a4f55'; g.lineWidth = 4; g.beginPath(); g.moveTo(48, 118); g.lineTo(54, 62); g.lineTo(74, 62); g.lineTo(80, 118); g.closePath(); g.fill(); g.stroke();
    for (let i = 0; i < 4; i++) {
      g.save(); g.translate(64, 56); g.rotate(Math.PI / 4 + i * Math.PI / 2);
      g.fillStyle = '#efe4c8'; g.strokeStyle = '#6a4a28'; g.lineWidth = 3; g.fillRect(6, -9, 44, 14); g.strokeRect(6, -9, 44, 14);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(52, 0); g.stroke(); g.restore();
    }
    g.fillStyle = '#d4a93a'; g.beginPath(); g.arc(64, 56, 7, 0, Math.PI * 2); g.fill();
  },
  // Piqueiro: lança comprida com coração (vida)
  longspear: g => {
    g.strokeStyle = '#8a5a2b'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(14, 118); g.lineTo(108, 16); g.stroke();
    g.fillStyle = '#c9ced4'; g.strokeStyle = '#4a4f55'; g.lineWidth = 3; g.beginPath(); g.moveTo(122, 4); g.lineTo(98, 16); g.lineTo(110, 28); g.closePath(); g.fill(); g.stroke();
    heart(g, 88, 88);
  },
  // Cavaleiro pesado: manta do cavalo (pano com franja) e coração
  barding: g => {
    g.fillStyle = '#2f5fd0'; g.strokeStyle = '#e9e2cf'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(10, 30); g.lineTo(96, 30); g.lineTo(104, 92); g.lineTo(14, 92); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#f5c623'; for (let x = 18; x < 100; x += 14) { g.beginPath(); g.moveTo(x, 92); g.lineTo(x + 7, 106); g.lineTo(x + 14, 92); g.fill(); }
    g.fillStyle = '#9aa0a6'; g.fillRect(10, 30, 86, 12);
    heart(g, 96, 92);
  },
  // Alabardeiro: haste com machado e ponta
  halberd: g => {
    g.strokeStyle = '#8a5a2b'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(24, 120); g.lineTo(84, 28); g.stroke();
    g.fillStyle = '#c9ced4'; g.strokeStyle = '#4a4f55'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(102, 2); g.lineTo(76, 26); g.lineTo(92, 36); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(72, 38); g.lineTo(88, 50); g.quadraticCurveTo(104, 66, 118, 60); g.quadraticCurveTo(112, 92, 78, 90); g.quadraticCurveTo(84, 70, 64, 56); g.closePath(); g.fill(); g.stroke();
    rank(g, 2);
  },
  // Arqueiro veterano: arco curto e divisas
  veteran: g => {
    g.strokeStyle = '#8a5a2b'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(46, 12); g.quadraticCurveTo(108, 54, 46, 98); g.stroke();
    g.strokeStyle = '#e9e2cf'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(46, 12); g.lineTo(46, 98); g.stroke();
    g.strokeStyle = '#5a3a1c'; g.lineWidth = 5; g.beginPath(); g.moveTo(22, 54); g.lineTo(112, 54); g.stroke();
    g.fillStyle = '#c9ced4'; g.beginPath(); g.moveTo(122, 54); g.lineTo(104, 46); g.lineTo(104, 62); g.closePath(); g.fill();
    rank(g, 1);
  },
  // Espadachim pesado: espada larga e divisas
  heavysword: g => {
    g.fillStyle = '#d3d8dd'; g.strokeStyle = '#4a4f55'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(112, 10); g.lineTo(106, 36); g.lineTo(60, 84); g.lineTo(44, 68); g.lineTo(90, 20); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#e9b93a'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(34, 62); g.lineTo(66, 94); g.stroke();
    g.strokeStyle = '#5a3b22'; g.lineWidth = 12; g.beginPath(); g.moveTo(44, 84); g.lineTo(22, 106); g.stroke();
    rank(g, 1);
  },
  // Besteiro pesado: besta de aço e divisas
  heavycrossbow: g => {
    g.strokeStyle = '#5a3b22'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(18, 104); g.lineTo(88, 34); g.stroke();
    g.strokeStyle = '#9aa0a6'; g.lineWidth = 10; g.beginPath(); g.moveTo(44, 18); g.quadraticCurveTo(98, 24, 106, 80); g.stroke();
    g.strokeStyle = '#e9e2cf'; g.lineWidth = 3; g.beginPath(); g.moveTo(44, 18); g.lineTo(56, 66); g.lineTo(106, 80); g.stroke();
    g.fillStyle = '#c9ced4'; g.beginPath(); g.moveTo(116, 8); g.lineTo(90, 18); g.lineTo(106, 34); g.closePath(); g.fill();
    rank(g, 1);
  },
  // Contrapeso: braço de catapulta com o peso e seta de alcance
  counterweight: g => {
    g.fillStyle = '#7a5634'; g.fillRect(16, 100, 70, 12); g.fillRect(44, 66, 12, 40);
    g.strokeStyle = '#8a5a2b'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(22, 88); g.lineTo(96, 22); g.stroke();
    g.fillStyle = '#5c6066'; g.strokeStyle = '#33373c'; g.lineWidth = 4; g.beginPath(); g.roundRect(8, 78, 30, 26, 3); g.fill(); g.stroke();
    g.strokeStyle = '#f3e9cf'; g.lineWidth = 6; g.beginPath(); g.moveTo(84, 70); g.lineTo(118, 70); g.stroke();
    g.fillStyle = '#f3e9cf'; g.beginPath(); g.moveTo(126, 70); g.lineTo(110, 60); g.lineTo(110, 80); g.closePath(); g.fill();
  },
  // Mercado: vender (moeda saindo) e comprar (moeda entrando)
  sell: g => coinArrow(g, true),
  buy: g => coinArrow(g, false),
  // Coletor (profissão): cesto de vime com frutas
  gatherer: g => {
    g.strokeStyle = '#6b4a2a'; g.lineWidth = 7; g.beginPath(); g.arc(64, 62, 38, Math.PI, 0); g.stroke();
    for (const [x, y, c] of [[42, 58, '#d8343c'], [64, 50, '#e2b93b'], [86, 58, '#d8343c'], [54, 60, '#5fa83a'], [75, 60, '#c42a35']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#b07c3f'; g.beginPath(); g.moveTo(20, 62); g.lineTo(108, 62); g.lineTo(95, 108); g.lineTo(33, 108); g.closePath(); g.fill();
    g.strokeStyle = '#7d5527'; g.lineWidth = 4;
    for (const y of [76, 91]) { g.beginPath(); g.moveTo(25, y); g.lineTo(103, y); g.stroke(); }
    for (const x of [44, 64, 84]) { g.beginPath(); g.moveTo(x, 64); g.lineTo(64 + (x - 64) * 0.8, 107); g.stroke(); }
    g.fillStyle = '#d09a55'; g.beginPath(); g.roundRect(15, 58, 98, 10, 4); g.fill();
  },
  // Construtor: martelo
  builder: g => {
    g.save(); g.translate(64, 64); g.rotate(-Math.PI / 4);
    g.fillStyle = '#8a5a2b'; g.fillRect(-6, -10, 12, 66);
    g.fillStyle = '#9aa0a6'; g.beginPath(); g.roundRect(-30, -36, 60, 28, 5); g.fill();
    g.fillStyle = '#c9ced4'; g.fillRect(-30, -36, 60, 9);
    g.restore();
  },
  // Caçador: arco com flecha
  hunter: g => {
    g.strokeStyle = '#8a5a2b'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.arc(46, 64, 44, -1.15, 1.15); g.stroke();
    g.strokeStyle = '#e9e1cc'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(46 + 44 * Math.cos(-1.15), 64 + 44 * Math.sin(-1.15)); g.lineTo(46 + 44 * Math.cos(1.15), 64 + 44 * Math.sin(1.15)); g.stroke();
    g.strokeStyle = '#6b4a2a'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(24, 64); g.lineTo(112, 64); g.stroke();
    g.fillStyle = '#c9ced4'; g.beginPath(); g.moveTo(122, 64); g.lineTo(104, 54); g.lineTo(104, 74); g.closePath(); g.fill();
  },
  // Domesticador: cabeça de elefante com laço
  tamer: g => { eleHead(g); g.strokeStyle = '#5b3a1a'; g.lineWidth = 11; g.beginPath(); g.ellipse(60, 96, 44, 15, -0.12, 0, Math.PI * 2); g.stroke(); g.strokeStyle = '#e0b566'; g.lineWidth = 6; g.stroke(); },
  // Adestramento: elefante e relógio
  taming: g => { eleHead(g);
    g.fillStyle = '#f3e9cf'; g.strokeStyle = '#5b3a1a'; g.lineWidth = 6; g.beginPath(); g.arc(98, 98, 24, 0, Math.PI * 2); g.fill(); g.stroke();
    g.lineWidth = 5; g.beginPath(); g.moveTo(98, 84); g.lineTo(98, 98); g.lineTo(108, 104); g.stroke(); },
  // Couraça de elefante: testeira de aço
  elearmor: g => { eleHead(g);
    g.fillStyle = '#c6ccd3'; g.strokeStyle = '#4b525a'; g.lineWidth = 5; g.beginPath(); g.moveTo(44, 18); g.quadraticCurveTo(64, 8, 84, 18); g.lineTo(80, 62); g.lineTo(64, 78); g.lineTo(48, 62); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e9b93a'; for (const [x, y] of [[54, 28], [74, 28], [64, 62]]) { g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill(); } },
  // Presas de ferro: ponteiras de aço
  tusks: g => { eleHead(g, true); },
  // Grupo: três pessoinhas (a da frente maior) com um "1" dourado
  group: g => { ACTION_ICONS.groupslot(g);
    g.fillStyle = '#f5c623'; g.beginPath(); g.arc(100, 26, 20, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3a2a08'; g.font = 'bold 28px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1', 100, 28);
  },
  groupslot: g => {
    const person = (x, y, s, fill) => {
      g.fillStyle = fill; g.beginPath(); g.arc(x, y - 26 * s, 11 * s, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.roundRect(x - 17 * s, y - 12 * s, 34 * s, 36 * s, 12 * s); g.fill();
    };
    person(34, 70, 0.85, '#1d4b9a'); person(94, 70, 0.85, '#1d4b9a'); person(64, 84, 1.05, '#4b86ea');
  },
  // Cadeado (item bloqueado pela era)
  lock: g => {
    g.strokeStyle = '#c9ced4'; g.lineWidth = 14; g.beginPath(); g.arc(64, 54, 26, Math.PI, 0); g.lineTo(90, 64); g.moveTo(38, 54); g.lineTo(38, 64); g.stroke();
    g.fillStyle = '#e7b53c'; g.beginPath(); g.roundRect(24, 60, 80, 58, 10); g.fill();
    g.fillStyle = '#4a3410'; g.beginPath(); g.arc(64, 84, 8, 0, Math.PI * 2); g.fill(); g.fillRect(60, 84, 8, 18);
  },
  // Parar: escudo com uma barra (a tropa "segura" posição)
  stop: g => {
    g.fillStyle = '#2f5fd0'; g.strokeStyle = '#e9e2cf'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(64, 10); g.lineTo(110, 26); g.quadraticCurveTo(108, 88, 64, 118); g.quadraticCurveTo(20, 88, 18, 26); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e9e2cf'; g.beginPath(); g.roundRect(38, 56, 52, 14, 5); g.fill();
  },
  cancel: g => { stroke(g, '#8a1d14', 26, [[30, 30], [98, 98]]); stroke(g, '#8a1d14', 26, [[98, 30], [30, 98]]);
                 stroke(g, '#ff6a55', 16, [[30, 30], [98, 98]]); stroke(g, '#ff6a55', 16, [[98, 30], [30, 98]]); },
  // Girar: seta em arco
  rotate: g => {
    g.lineCap = 'round';
    for (const [c, w] of [['#1d3b5a', 22], ['#9fd2ff', 12]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(64, 68, 36, Math.PI * 0.95, Math.PI * 2.3); g.stroke(); }
    g.fillStyle = '#9fd2ff'; g.strokeStyle = '#1d3b5a'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(8, 60); g.lineTo(52, 60); g.lineTo(30, 96); g.closePath(); g.stroke(); g.fill();
  },
  confirm: g => { stroke(g, '#1f5a2a', 26, [[24, 66], [52, 94], [106, 34]]); stroke(g, '#7fe07a', 16, [[24, 66], [52, 94], [106, 34]]); },
  // Desselecionar: o anel de seleção do jogo, cortado
  clear: g => {
    g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.beginPath(); g.ellipse(64, 70, 50, 28, 0, 0, Math.PI * 2); g.stroke();
    stroke(g, '#8a1d14', 20, [[22, 108], [106, 24]]); stroke(g, '#ff6a55', 11, [[22, 108], [106, 24]]);
  },
  // Selecionar área: retângulo tracejado com cantos marcados
  area: g => {
    g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.setLineDash([14, 10]); g.strokeRect(18, 24, 92, 80); g.setLineDash([]);
    g.fillStyle = '#e7b53c'; [[18, 24], [110, 24], [18, 104], [110, 104]].forEach(([x, y]) => g.fillRect(x - 8, y - 8, 16, 16));
  },
  menu: g => { g.fillStyle = '#e8ecdf'; [34, 60, 86].forEach(y => { g.beginPath(); g.roundRect(20, y - 6, 88, 13, 6); g.fill(); }); },
  // Fila: X pequeno usado em cima dos itens da fila
  remove: g => {
    g.fillStyle = '#c0392b'; g.beginPath(); g.arc(64, 64, 58, 0, Math.PI * 2); g.fill();
    stroke(g, '#ffffff', 18, [[40, 40], [88, 88]]); stroke(g, '#ffffff', 18, [[88, 40], [40, 88]]);
  },
};

export function buildIcons() {
  for (const t of ['villager', 'scout', 'soldier', 'swordsman', 'archer', 'crossbow', 'cavalry', 'horsearcher', 'lancer', 'champion', 'royalknight', 'healer', 'priest', 'catapult', 'bombard', 'arquebus', 'tameelephant', 'warelephant', 'tamecamel', 'warcamel', 'tamebuffalo', 'oxcart', 'tamesheep', 'tamegoat', 'tamebear', 'tamelion', 'tametiger', 'tamepanther', 'warbear', 'warlion', 'wartiger', 'warpanther', 'fishboat']) ICONS[t] = unitIcon(t);
  ICONS.villagerf = unitIcon('villager', undefined, true);   // aldeã (painel da selecionada)
  for (const [t, { techs }] of Object.entries(TROOPS)) techs.forEach((_, k) => { ICONS[t + '_' + (k + 1)] = unitIcon(t, k + 1); });
  ['galley', 'wargalley', 'galleass'].forEach((k, tier) => { ICONS[k] = unitIcon('galley', tier); });
  ['transport', 'transport2', 'transport3'].forEach((k, tier) => { ICONS[k] = unitIcon('transport', tier); });
  ['siegeship', 'cannonship'].forEach((k, tier) => { ICONS[k] = unitIcon('siegeship', tier); });   // também são os ícones das pesquisas da Doca
  // Ícone com era fixa (a primeira em que o prédio aparece, a partir da II, a mais legível pequena)
  const ICON_ERA = { corral: 3, beasthouse: 4, fold: 2, citadel: 5, mon_abund: 5, mon_guerra: 5, mon_saber: 5, house: 2, store: 2, farm: 2, palisade: 2, gate: 2, widegate: 2, mine: 2, market: 2, mill: 2, sawmill: 2, dock: 2, barracks: 2, archery: 2, blacksmith: 2, masonry: 3, library: 3, tower: 2, watch: 2, outpost: 2, wall: 3, stonegate: 3, widestonegate: 3, stable: 3, chapel: 3, temple: 4, deepmine: 4, deepquarry: 4, siege: 4, stonetower: 4 };
  for (let era = 1; era <= 5; era++) ICONS['keep' + era] = buildingIcon('keep', era);
  for (const t of ['keep', 'house', 'farm', 'store', 'tower', 'watch', 'outpost', 'barracks', 'archery', 'stable', 'corral', 'beasthouse', 'fold', 'blacksmith', 'masonry', 'library', 'mon_abund', 'mon_guerra', 'mon_saber', 'palisade', 'gate', 'wall', 'stonegate', 'chapel', 'temple', 'stonetower', 'siege', 'mine', 'market', 'mill', 'sawmill', 'dock', 'deepmine', 'deepquarry', 'citadel', 'widegate', 'widestonegate']) ICONS[t] = buildingIcon(t, ICON_ERA[t]);
  ICONS.wood = resourceIcon('tree', 1);     // árvore redonda
  ICONS.stone = resourceIcon('stone', 1);   // bloco de pedreira (cinza-areia)
  // Ouro: pilha de moedas (não confunde com pedra)
  ICONS.gold = drawn(g => {
    const coin = (x, y) => {
      g.fillStyle = '#a8740f'; g.beginPath(); g.ellipse(x, y + 7, 34, 13, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f5c623'; g.beginPath(); g.ellipse(x, y, 34, 13, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#c8901a'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, 23, 8, 0, 0, Math.PI * 2); g.stroke();
    };
    [[44, 100], [44, 86], [44, 72], [84, 102], [84, 88], [62, 56], [62, 42]].forEach(([x, y]) => coin(x, y));
    g.fillStyle = '#fff6c4'; g.beginPath(); g.ellipse(52, 38, 9, 3.5, -0.3, 0, Math.PI * 2); g.fill();
  });
  // Comida: cacho de frutas vermelhas grandes com folha
  ICONS.food = drawn(g => {
    g.fillStyle = '#3d8340'; g.beginPath(); g.ellipse(70, 26, 26, 12, -0.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#5a3d24'; g.lineWidth = 6; g.beginPath(); g.moveTo(62, 22); g.lineTo(60, 44); g.stroke();
    [[40, 70], [84, 70], [62, 96], [62, 56]].forEach(([x, y]) => {
      g.fillStyle = '#9e1f26'; g.beginPath(); g.arc(x + 3, y + 3, 24, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#d8323a'; g.beginPath(); g.arc(x, y, 22, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffb3b0'; g.beginPath(); g.arc(x - 8, y - 8, 6, 0, Math.PI * 2); g.fill();
    });
  });
  for (const [name, paint] of Object.entries(ACTION_ICONS)) ICONS[name] = drawn(paint);
}
