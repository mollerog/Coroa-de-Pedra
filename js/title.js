// =====================================================================
// CENA DA TELA DE INÍCIO
// Uma "maquete" montada com os desenhos do próprio jogo: o seu castelo
// (Era V) no meio do mapa, o exército em formação, aldeões trabalhando e, lá no
// fundo, a fortaleza vermelha. A câmera desliza devagar entre os dois.
// Nada disso é uma partida: a lógica do jogo não roda aqui.
// =====================================================================
import { G, cam, view, tileIndex, inBounds } from './state.js';
import { generateMap } from './map.js';
import { DEF, setMapSize } from './config.js';
import { addBuilding, addUnit, removeResource, kill } from './entities.js';
import { initFog } from './fog.js';
import { buildGround } from './render/ground.js';

const FAR = [7, 7];      // a fortaleza inimiga (longe, no alto da tela)
let patrol = [], t0 = 0;

// Tira árvores/ouro/frutas de um retângulo (para caber o que vamos pôr)
function clear(x, y, w, h) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
    if (!inBounds(i, j)) continue;
    const o = G.objectAt[tileIndex(i, j)];
    if (o && o.kind === 'r') removeResource(o);
  }
}
const free = (x, y, s = 1) => {
  for (let j = y; j < y + s; j++) for (let i = x; i < x + s; i++)
    if (!inBounds(i, j) || G.blocked[tileIndex(i, j)]) return false;
  return true;
};
function put(type, x, y, team = 0) {
  const s = DEF[type].size;
  clear(x, y, s, s);
  if (free(x, y, s)) addBuilding(type, x, y, team, 1);
}

export function setupTitleScene() {
  setMapSize(48);   // a cena de fundo é sempre no mapa pequeno
  for (const seed of [7, 19, 31, 43, 58, 71, 86, 97]) if (generateMap(seed, 'normal')) break;
  initFog(false);
  G.title = true;
  G.age = [5, 4];
  G.units = [];
  // A base de baixo (canto do mapa) sai; o seu castelo vai para o meio,
  // onde o mapa é largo (sem o vazio da borda na tela)
  const corner = G.buildings.find(b => b.x !== FAR[0]), far = G.buildings.find(b => b.x === FAR[0]);
  corner.type = 'house'; kill(corner);
  far.type = 'camp'; far.team = 1;
  // Sem água no meio (o terreno da cena)
  for (let y = 10; y < 32; y++) for (let x = 10; x < 32; x++) {
    const i = tileIndex(x, y);
    if (G.tile[i]) { G.tile[i] = 0; G.blocked[i] = 0; }
  }
  clear(19, 19, 12, 12);
  clear(11, 11, 9, 9);
  addBuilding('keep', 22, 22, 0, 1);
  // Muralha com portões e torres na frente do castelo
  put('stonetower', 20, 20);
  for (let k = 21; k <= 26; k++) { put(k === 23 ? 'stonegate' : 'wall', k, 20); put(k === 23 ? 'stonegate' : 'wall', 20, k); }
  put('stonetower', 27, 20); put('stonetower', 20, 27);
  put('house', 27, 23); put('house', 23, 27); put('chapel', 27, 26);
  // Exército em formação, de frente para o inimigo (diagonal para cima)
  const rows = [
    ['cavalry', 'soldier', 'soldier', 'soldier', 'soldier', 'cavalry'],
    ['archer', 'arquebus', 'archer', 'archer', 'arquebus', 'archer'],
    ['healer', 'catapult', 'bombard', 'catapult', 'healer'],
  ];
  rows.forEach((row, r) => row.forEach((type, c) => {
    const side = (c - (row.length - 1) / 2) * 1.0, back = r * 1.15;
    const u = addUnit(type, 16.8 + side + back * 0.7, 16.8 - side + back * 0.7, 0);
    u.face = c < row.length / 2 ? -1 : 1;
  }));
  // Batedores que vão e voltam na frente da formação
  patrol = [addUnit('cavalry', 14, 14, 0), addUnit('cavalry', 13, 15, 0)];
  // Aldeões trabalhando perto do castelo
  for (const [x, y] of [[26.5, 21.4], [21.4, 26.5], [29.5, 25.5]]) { const v = addUnit('villager', x, y, 0); v.working = true; }

  // Lado inimigo: torres e algumas tropas em volta da fortaleza
  clear(5, 5, 6, 6);
  put('tower', 12, 8, 1); put('tower', 8, 12, 1);
  for (let k = 0; k < 6; k++) { const e = addUnit(k % 2 ? 'archer' : 'soldier', 10.6 + (k % 3) * 0.8 - Math.floor(k / 3) * 0.5, 11.4 - (k % 3) * 0.8 - Math.floor(k / 3) * 0.5, 1); e.face = -1; }

  buildGround();
  t0 = 0;
  cam.zoom = view.w < 700 ? 0.7 : 0.9;
  updateTitle(0);
}

// A cada quadro: tempo (bandeiras, fogo), batedores e câmera
export function updateTitle(dt) {
  t0 += dt;
  G.time += dt;
  G.effects = [];
  patrol.forEach((u, i) => {
    const a = t0 * 0.25 + i * Math.PI, s = Math.sin(a);
    u.x = 14.3 + i * 0.6 + s * 3; u.y = 14.3 - i * 0.6 - s * 3;
    u.face = Math.cos(a) > 0 ? 1 : -1;
    u.walking = true;
  });
  // Câmera: do seu castelo até perto da fortaleza e volta (bem devagar).
  // No computador o menu fica à esquerda: a cena vai para a direita.
  const k = (1 - Math.cos(t0 * 2 * Math.PI / 90)) / 2;
  const cx = 22 - k * 11 + Math.sin(t0 * 0.07) * 1.2, cy = 22 - k * 11 - Math.sin(t0 * 0.07) * 1.2;
  const shift = view.w >= 800 ? view.w * 0.2 / cam.zoom : 0;
  cam.x = (cx - cy) * 32 - shift;
  cam.y = (cx + cy) * 16 + (view.w < 800 ? 40 / cam.zoom : 0);
}
