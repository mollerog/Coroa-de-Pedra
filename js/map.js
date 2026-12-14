// =====================================================================
// GERAÇÃO DO MAPA
// Cria lagos, florestas e recursos usando "ruído" (valores aleatórios
// suavizados), coloca os castelos e as unidades iniciais.
// Tipos de casa (G.tile): 0 = grama, 1 = água, 2 = areia
// =====================================================================
import { MAP_SIZE as N, START_RESOURCES } from './config.js';
import { setGame, G, tileIndex, inBounds, seededRandom } from './state.js';
import { addBuilding, addResource, addUnit } from './entities.js';
import { findPath } from './pathfinding.js';
import { spawnTileNear } from './buildings.js';
import { createAIState } from './enemy.js';

// Base: 4x4 casas. No mapa de 48, (7, 7) e (37, 37); nos maiores ela se
// afasta um pouco do canto. A do inimigo é o espelho da sua.
let PLAYER_KEEP = [7, 7], ENEMY_KEEP = [37, 37];

function newGameState(level) {
  return {
    time: 0,
    res: { ...START_RESOURCES },
    tile: new Uint8Array(N * N),        // tipo de terreno
    shade: new Float32Array(N * N),     // variação de cor da grama
    blocked: new Uint8Array(N * N),     // 1 = ninguém passa
    objectAt: new Array(N * N).fill(null), // construção/recurso em cada casa
    units: [], buildings: [], resources: [], effects: [], selection: [],
    ai: createAIState(level),            // estado do inimigo
    tech: [{ melee: 0, ranged: 0, armor: 0 }, { melee: 0, ranged: 0, armor: 0 }],  // pesquisas do Ferreiro por time
    cityTech: [{}, {}],                  // pesquisas da Base por time
    market: null,                        // preços do Mercado por time (ver marketPrice)
    age: [1, 1],                         // era de cada time (1 = Era do Acampamento)
    groups: {},                          // grupos de controle (Ctrl+1..9)
    over: false, nextId: 1,
    lastAlert: -99, placing: null, hover: null, wallDir: 0,
  };
}

// Ruído de valor: grade de números aleatórios interpolada suavemente
function makeNoise(rnd, gridSize) {
  const grid = [];
  for (let i = 0; i < (gridSize + 1) ** 2; i++) grid.push(rnd());
  const smooth = t => t * t * (3 - 2 * t);
  const at = (i, j) => grid[j * (gridSize + 1) + i];
  return (x, y) => {
    const fx = x / N * gridSize, fy = y / N * gridSize;
    const ix = Math.floor(fx), iy = Math.floor(fy);
    const u = smooth(fx - ix), v = smooth(fy - iy);
    return (at(ix, iy) * (1 - u) + at(ix + 1, iy) * u) * (1 - v) +
           (at(ix, iy + 1) * (1 - u) + at(ix + 1, iy + 1) * u) * v;
  };
}

// s = quantos mapas de 48 cabem de lado (1, 2 ou 4): lagos e matas
// mantêm o tamanho do mapa pequeno, só aparecem mais vezes
function layout() {
  const s = Math.max(1, Math.round(N / 48)), off = Math.round(7 * Math.sqrt(s));
  PLAYER_KEEP = [off, off]; ENEMY_KEEP = [N - 4 - off, N - 4 - off];
  return { s, near: off - 7 };   // near desloca o que fica perto da base do jogador
}
function distToBase(x, y) {
  return Math.min(...[PLAYER_KEEP, ENEMY_KEEP].map(b => Math.hypot(x + 0.5 - b[0] - 2, y + 0.5 - b[1] - 2)));
}

// Grupo de recursos perto de (cx, cy)
function placeCluster(rnd, type, cx, cy, count) {
  const spots = [];
  for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 4; x <= cx + 4; x++)
    if (inBounds(x, y)) spots.push([x, y, Math.hypot(x - cx, y - cy) + rnd() * 1.2]);
  spots.sort((a, b) => a[2] - b[2]);
  let placed = 0;
  for (const [x, y] of spots) {
    if (placed >= count) break;
    const i = tileIndex(x, y);
    if (G.blocked[i] || G.objectAt[i] || G.tile[i] === 1 || distToBase(x, y) < 5.1) continue;
    if (G.units.some(u => Math.floor(u.x) === x && Math.floor(u.y) === y)) continue;   // save antigo: ninguém fica preso
    addResource(type, x, y);
    placed++;
  }
}

// Jazidas de pedra: 4 blocos atrás de cada Base (do lado oposto ao ouro) e,
// em cada bloco de 48x48, 4 no meio, espelhadas como o ouro.
function addStone(rnd) {
  const { s, near } = layout();
  const mirror = v => N - 1 - v;
  const pair = (x, y, n) => { placeCluster(rnd, 'stone', x, y, n); placeCluster(rnd, 'stone', mirror(x), mirror(y), n); };
  pair(3 + near, 3 + near, 4);
  for (let by = 0; by < s; by++) for (let bx = 0; bx < s; bx++) {
    const k = by * s + bx, km = (s - 1 - by) * s + (s - 1 - bx);
    if (k > km) continue;
    pair(bx * 48 + 16, by * 48 + 28, 4);   // no bloco do meio o espelho cai no próprio bloco
  }
}

// Save de antes da pedra: põe as jazidas onde a casa estiver livre
export function addStoneToOldMap() { addStone(seededRandom(48)); }

// Tenta gerar um mapa. Devolve false se os dois castelos ficaram
// sem caminho entre si (aí o main.js tenta outra semente).
export function generateMap(seed, level = 'normal') {
  const rnd = seededRandom(seed);
  setGame(newGameState(level));
  const { s, near } = layout();

  const waterNoise = makeNoise(rnd, 6 * s);
  const forestNoise = makeNoise(rnd, 10 * s);
  const shadeNoise = makeNoise(rnd, 14 * s);

  // Água (longe das bases)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = tileIndex(x, y);
    G.shade[i] = shadeNoise(x, y);
    if (waterNoise(x, y) < 0.3 && distToBase(x, y) > 10) { G.tile[i] = 1; G.blocked[i] = 1; }
  }
  // Areia em volta da água
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = tileIndex(x, y);
    if (G.tile[i]) continue;
    const nearWater = [[1, 0], [-1, 0], [0, 1], [0, -1]]
      .some(([dx, dy]) => inBounds(x + dx, y + dy) && G.tile[tileIndex(x + dx, y + dy)] === 1);
    if (nearWater) G.tile[i] = 2;
  }
  // Florestas + árvores soltas
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (G.blocked[tileIndex(x, y)]) continue;
    const f = forestNoise(x, y);
    if (distToBase(x, y) > 7 && ((f > 0.63 && rnd() < 0.82) || rnd() < 0.014)) addResource('tree', x, y);
  }

  const cluster = (type, cx, cy, count) => placeCluster(rnd, type, cx, cy, count);
  // Perto do jogador e, espelhado, perto do inimigo (o mesmo para os dois: justo)
  const mirror = v => N - 1 - v;
  for (const [type, x0, y0, n] of [['berry', 13, 7, 6], ['gold', 6, 14, 5], ['tree', 15, 14, 16], ['tree', 3, 16, 8]]) {
    const x = x0 + near, y = y0 + near;
    cluster(type, x, y, n);
    cluster(type, mirror(x), mirror(y), n);
  }
  // No meio do mapa: o desenho do mapa de 48 repetido em cada bloco de
  // 48x48. Nos mapas maiores, cada bloco ganha o espelho do bloco oposto
  // (os dois lados ficam com o mesmo ouro e as mesmas frutas).
  const MID = [['gold', 24, 23, 6], ['gold', 10, 37, 5], ['gold', 37, 10, 5], ['berry', 22, 30, 5], ['berry', 30, 20, 5]];
  for (let by = 0; by < s; by++) for (let bx = 0; bx < s; bx++) {
    const k = by * s + bx, km = (s - 1 - by) * s + (s - 1 - bx);
    if (k > km) continue;   // o espelho já foi feito
    for (const [type, x0, y0, n] of MID) {
      const x = bx * 48 + x0, y = by * 48 + y0;
      cluster(type, x, y, n);
      if (k < km) cluster(type, mirror(x), mirror(y), n);
    }
  }
  addStone(rnd);   // por último: o resto do mapa sai igual ao de antes da pedra

  addBuilding('keep', ...PLAYER_KEEP, 0, 1);
  const camp = addBuilding('camp', ...ENEMY_KEEP, 1, 1);
  if (!findPath(PLAYER_KEEP[0] + 4, PLAYER_KEEP[1] + 2, camp)) return false;

  // Unidades iniciais: 3 aldeões para cada lado (começo igual para os dois)
  [[11.5, 8.5], [11.5, 9.5], [11.5, 10.5]].forEach(([x, y]) => addUnit('villager', x + near, y + near, 0));
  for (let i = 0; i < 3; i++) { const [x, y] = spawnTileNear(camp); addUnit('villager', x + 0.5, y + 0.5, 1); }
  // E um Explorador para cada lado
  addUnit('scout', 12.5 + near, 12.5 + near, 0);
  const [sx, sy] = spawnTileNear(camp); addUnit('scout', sx + 0.5, sy + 0.5, 1);
  return true;
}
