// =====================================================================
// DESENHO DAS CONSTRUÇÕES
// Cada construção é montada com caixas (box) e telhados (pyramid).
// =====================================================================
import { TEAM_COLORS, TEAM_COLORS_DARK, BUILDINGS } from '../config.js';
import { G, cam } from '../state.js';
import { worldToScreen } from '../camera.js';
import { ctx, box, pyramid, floor, flag, doorway } from './draw.js';

const STONE = ['#cbc5b6', '#a39d90', '#878175'];
const DARK_STONE = ['#a99a8d', '#7d6f63', '#665a50'];
const PLASTER = ['#e6dcc4', '#cdbf9f', '#ac9c7c'];
const WOOD = ['#b98a55', '#9a6c3c', '#7a5530'];
const SCAFFOLD = ['#c9a46e', '#9a7448', '#7e5d39'];
const SHADOW = 'rgba(0,0,0,.2)';

export function drawBuilding(b) {
  if (b.type === 'farm') return drawFarm(b);
  if (b.progress < 1) return drawConstruction(b);
  const draw = { keep: drawCastle, camp: drawCastle, house: drawHouse, store: drawStore, barracks: drawBarracks, stable: drawStable, blacksmith: drawBlacksmith, tower: drawTower }[b.type];
  draw(b);
}

function drawConstruction(b) {
  const { x, y, size } = b;
  floor(x, y, size, size, 'rgba(120,92,58,.75)');
  const h = 4 + b.progress * (size > 2 ? 24 : 16);
  box(x + 0.3, y + 0.3, size - 0.6, size - 0.6, h * b.progress, SCAFFOLD);
  // postes de andaime
  ctx.strokeStyle = '#5b3f22'; ctx.lineWidth = 2 * cam.zoom;
  [[x + 0.25, y + 0.25], [x + size - 0.25, y + 0.25], [x + 0.25, y + size - 0.25], [x + size - 0.25, y + size - 0.25]].forEach(p => {
    const [sx, sy] = worldToScreen(...p);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - (h + 8) * cam.zoom); ctx.stroke();
  });
}

function tower(x, y, height, stone, team) {
  box(x, y, 0.75, 0.75, height, stone);
  pyramid(x - 0.05, y - 0.05, 0.85, 0.85, height, 16, TEAM_COLORS[team], TEAM_COLORS_DARK[team]);
}

// Castelo (jogador) e Fortaleza (inimigo): muralha, torre central e 4 torres de canto.
// A ordem importa: desenha o que está atrás primeiro.
function drawCastle(b) {
  const { x, y, team } = b;
  const stone = b.type === 'camp' ? DARK_STONE : STONE;
  floor(x, y, 3, 3, SHADOW);
  tower(x + 0.1, y + 0.1, 44, stone, team);                        // torre do fundo
  box(x + 0.25, y + 0.25, 2.5, 2.5, 26, stone);                    // muralha
  for (let i = 0; i < 5; i++) {                                     // ameias
    box(x + 0.3 + i * 0.5, y + 2.55, 0.22, 0.2, 5, stone, 26);
    box(x + 2.55, y + 0.3 + i * 0.5, 0.2, 0.22, 5, stone, 26);
  }
  box(x + 1, y + 1, 1, 1, 54, stone);                              // torre central
  pyramid(x + 0.95, y + 0.95, 1.1, 1.1, 54, 20, TEAM_COLORS[team], TEAM_COLORS_DARK[team]);
  const [cx, cy] = worldToScreen(x + 1.5, y + 1.5);
  flag([cx, cy - 74 * cam.zoom], 16, TEAM_COLORS[team], G.time);
  doorway([x + 1.15, y + 2.75], [x + 1.85, y + 2.75], 14, '#2a221c'); // portão
  tower(x + 0.1, y + 2.15, 44, stone, team);                       // torres da frente
  tower(x + 2.15, y + 0.1, 44, stone, team);
  tower(x + 2.15, y + 2.15, 44, stone, team);
}

// Fazenda: terra arada com fileiras de plantação. A plantação fica mais
// baixa e amarelada conforme a comida acaba. Em obra, só aparece a terra.
function drawFarm(b) {
  const { x, y } = b, z = cam.zoom;
  const building = b.progress < 1;
  floor(x + 0.05, y + 0.05, 1.9, 1.9, building ? 'rgba(122,88,52,.75)' : '#7a5634');
  // cerquinha de madeira nas bordas
  ctx.strokeStyle = '#5b3f22'; ctx.lineWidth = 1.5 * z;
  const c = [worldToScreen(x + 0.05, y + 0.05), worldToScreen(x + 1.95, y + 0.05), worldToScreen(x + 1.95, y + 1.95), worldToScreen(x + 0.05, y + 1.95)];
  ctx.beginPath(); c.forEach((p, i) => i ? ctx.lineTo(p[0], p[1] - 3 * z) : ctx.moveTo(p[0], p[1] - 3 * z)); ctx.closePath(); ctx.stroke();
  // fileiras
  const rows = 6, grow = building ? b.progress : b.amount / BUILDINGS.farm.food;
  for (let r = 0; r < rows; r++) {
    const fy = y + 0.25 + r * 0.3;
    const a = worldToScreen(x + 0.2, fy), e = worldToScreen(x + 1.8, fy);
    ctx.strokeStyle = '#5e4128'; ctx.lineWidth = 2 * z;                    // sulco
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(e[0], e[1]); ctx.stroke();
    if (grow <= 0.02) continue;
    const h = (2 + grow * 6) * z;                                         // pés de trigo
    ctx.strokeStyle = grow > 0.35 ? '#c9b347' : '#a89a4a'; ctx.lineWidth = 1.3 * z;
    ctx.beginPath();
    for (let k = 0; k <= 8; k++) {
      const p = worldToScreen(x + 0.2 + k * 0.2, fy);
      ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + Math.sin(G.time * 2 + k + r) * 0.6 * z, p[1] - h);
    }
    ctx.stroke();
  }
}

function drawHouse(b) {
  const { x, y } = b;
  floor(x, y, 2, 2, SHADOW);
  box(x + 0.3, y + 0.3, 1.4, 1.4, 17, PLASTER);
  pyramid(x + 0.2, y + 0.2, 1.6, 1.6, 17, 18, '#b88d45', '#8c6a33');   // telhado de palha
  // faixa colorida do time em cima da porta
  doorway([x + 0.62, y + 1.71], [x + 1.28, y + 1.71], 15, TEAM_COLORS[b.team]);
  doorway([x + 0.75, y + 1.72], [x + 1.15, y + 1.72], 11, '#5a3d24');
  const [cx, cy] = worldToScreen(x + 1, y + 1);
  flag([cx, cy - 34 * cam.zoom], 9, TEAM_COLORS[b.team], G.time + b.id);
}

// Torre de vigia: fuste de pedra, ameias, telhado com a cor do time
function drawTower(b) {
  const { x, y, team } = b;
  floor(x, y, 1, 1, SHADOW);
  box(x + 0.15, y + 0.15, 0.7, 0.7, 40, STONE);
  box(x + 0.08, y + 0.08, 0.84, 0.84, 6, STONE, 40);               // plataforma
  for (const [i, j] of [[0.08, 0.08], [0.72, 0.08], [0.08, 0.72], [0.72, 0.72]])
    box(x + i, y + j, 0.2, 0.2, 5, STONE, 46);                      // ameias
  doorway([x + 0.35, y + 0.86], [x + 0.62, y + 0.86], 7, '#2a221c');   // seteira/porta
  pyramid(x + 0.05, y + 0.05, 0.9, 0.9, 51, 14, TEAM_COLORS[team], TEAM_COLORS_DARK[team]);
  const [cx, cy] = worldToScreen(x + 0.5, y + 0.5);
  flag([cx, cy - 66 * cam.zoom], 10, TEAM_COLORS[team], G.time + b.id);
}

function drawStore(b) {
  const { x, y } = b;
  floor(x, y, 2, 2, SHADOW);
  box(x + 0.25, y + 0.25, 1.5, 1.5, 13, WOOD);
  pyramid(x + 0.15, y + 0.15, 1.7, 1.7, 13, 10, '#6e5034', '#56402a');
  box(x + 1.75, y + 1.15, 0.22, 0.22, 7, SCAFFOLD);                    // caixotes
  box(x + 1.75, y + 1.45, 0.22, 0.22, 7, SCAFFOLD);
  doorway([x + 0.6, y + 1.75], [x + 1.3, y + 1.75], 10, '#3a2818');
}

function drawBarracks(b) {
  const { x, y, team } = b;
  floor(x, y, 3, 3, SHADOW);
  box(x + 0.3, y + 0.3, 2.4, 2.4, 22, ['#c3bba9', '#9e9684', '#7f7868']);
  pyramid(x + 0.2, y + 0.2, 2.6, 2.6, 22, 22, '#5d6876', '#47505c');
  doorway([x + 1.1, y + 2.7], [x + 1.9, y + 2.7], 15, '#2a221c');
  flag(worldToScreen(x + 2.85, y + 2.85), 34, TEAM_COLORS[team], G.time);
  // estandarte na parede
  const a = worldToScreen(x + 2.7, y + 1.2), c = worldToScreen(x + 2.7, y + 2), z = cam.zoom;
  ctx.fillStyle = TEAM_COLORS[team];
  ctx.beginPath(); ctx.moveTo(a[0], a[1] - 4 * z); ctx.lineTo(c[0], c[1] - 4 * z);
  ctx.lineTo(c[0], c[1] - 18 * z); ctx.lineTo(a[0], a[1] - 18 * z); ctx.fill();
}

// Estábulo: celeiro de madeira com portão largo, fardos de feno e cerca
function drawStable(b) {
  const { x, y, team } = b, z = cam.zoom;
  floor(x, y, 3, 3, SHADOW);
  box(x + 0.35, y + 0.35, 2.3, 2.1, 18, ['#b06a3c', '#8e5130', '#723f25']);      // celeiro vermelho
  pyramid(x + 0.25, y + 0.25, 2.5, 2.3, 18, 16, '#6e4a2c', '#553822');
  doorway([x + 1.0, y + 2.45], [x + 2.0, y + 2.45], 14, '#2a1c12');            // portão largo
  // X branco do portão
  const a = worldToScreen(x + 1.0, y + 2.45), c = worldToScreen(x + 2.0, y + 2.45);
  ctx.strokeStyle = '#e9e2cf'; ctx.lineWidth = 1.4 * z;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1] - 14 * z); ctx.moveTo(c[0], c[1]); ctx.lineTo(a[0], a[1] - 14 * z); ctx.stroke();
  // fardos de feno na frente
  box(x + 2.65, y + 1.0, 0.3, 0.45, 6, ['#e2c55a', '#c4a43c', '#a68a2e']);
  box(x + 2.65, y + 1.55, 0.3, 0.45, 6, ['#e2c55a', '#c4a43c', '#a68a2e']);
  box(x + 2.65, y + 1.25, 0.3, 0.45, 6, ['#e2c55a', '#c4a43c', '#a68a2e'], 6);
  flag(worldToScreen(x + 0.35, y + 2.45), 30, TEAM_COLORS[team], G.time);
}

// Ferreiro: oficina de pedra escura, chaminé com fumaça e bigorna na frente
function drawBlacksmith(b) {
  const { x, y, team } = b, z = cam.zoom;
  floor(x, y, 2, 2, SHADOW);
  box(x + 0.25, y + 0.25, 1.5, 1.5, 14, ['#8f8a82', '#6f6a63', '#59554f']);
  pyramid(x + 0.15, y + 0.15, 1.7, 1.7, 14, 10, '#4a4f57', '#3a3e45');
  box(x + 0.3, y + 0.3, 0.35, 0.35, 30, ['#7a5a48', '#5e4436', '#4a352a']);    // chaminé
  // fumaça subindo
  const [sx, sy] = worldToScreen(x + 0.47, y + 0.47);
  for (let i = 0; i < 3; i++) {
    const t = (G.time * 0.6 + i / 3) % 1;
    ctx.fillStyle = `rgba(200,200,200,${0.45 * (1 - t)})`;
    ctx.beginPath(); ctx.arc(sx + Math.sin(t * 6 + i) * 3 * z, sy - (34 + t * 22) * z, (3 + t * 4) * z, 0, Math.PI * 2); ctx.fill();
  }
  doorway([x + 0.7, y + 1.75], [x + 1.2, y + 1.75], 10, '#ff8a3a');            // brilho da forja
  // bigorna
  box(x + 1.82, y + 1.2, 0.14, 0.3, 4, ['#3c3f44', '#2c2e32', '#222427']);
  box(x + 1.78, y + 1.1, 0.22, 0.5, 2.5, ['#55595f', '#3c3f44', '#2c2e32'], 4);
  ctx.fillStyle = TEAM_COLORS[team];
  const p = worldToScreen(x + 1.75, y + 0.5);
  ctx.fillRect(p[0] - 1 * z, p[1] - 12 * z, 5 * z, 7 * z);                     // placa na cor do time
}
