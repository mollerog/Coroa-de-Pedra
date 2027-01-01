// =====================================================================
// GERAÇÃO DO MAPA
// Cria lagos, florestas e recursos usando "ruído" (valores aleatórios
// suavizados), coloca os castelos e as unidades iniciais.
// Tipos de casa (G.tile): 0 = grama, 1 = água, 2 = areia, 4 = ponte (andável)
// =====================================================================
import { MAP_SIZE as N, START_RESOURCES } from './config.js';
import { setGame, G, tileIndex, inBounds, seededRandom } from './state.js';
import { isWall } from './relief.js';
import { carveSerra } from './serra.js';
import { addBuilding, addResource, addUnit } from './entities.js';
import { findPath } from './pathfinding.js';
import { createAIState } from './enemy.js';

// Base: 4x4 casas. No mapa de 48, (7, 7) e (37, 37); nos maiores ela se
// afasta um pouco do canto. A do inimigo é o espelho da sua.
let PLAYER_KEEP = [7, 7], ENEMY_KEEP = [37, 37];

export function newGameState(level) {
  return {
    time: 0,
    res: { ...START_RESOURCES },
    tile: new Uint8Array(N * N),        // tipo de terreno
    shade: new Float32Array(N * N),     // variação de cor da grama
    civ: ['medieval', 'medieval'],      // civilização de cada lado (CIVS, config.js)
    lane: null,                         // Floresta densa: passagens reservadas (ver passagem.js)
    serra: new Uint8Array(N * N),       // montanhas e ravinas (ver serra.js)
    serraOn: false,
    rel: new Uint8Array(N * N),         // relevo (ver relief.js): 0 baixo, 1 topo de platô, 2 paredão, 4..7 rampa
    blocked: new Uint8Array(N * N),     // 1 = ninguém passa
    objectAt: new Array(N * N).fill(null), // construção/recurso em cada casa
    units: [], buildings: [], resources: [], fauna: [], effects: [], selection: [],   // fauna = caça (js/fauna.js)
    ai: createAIState(level),            // estado do inimigo
    tech: [{ melee: 0, ranged: 0, armor: 0, masonry: 0 }, { melee: 0, ranged: 0, armor: 0, masonry: 0 }],  // pesquisas do Ferreiro por time
    cityTech: [{}, {}],                  // pesquisas da Base por time
    market: null,                        // preços do Mercado por time (ver marketPrice)
    age: [1, 1],                         // era de cada time (1 = Era do Acampamento)
    groups: {},                          // grupos de controle (Ctrl+1..9)
    over: false, nextId: 1,
    lastAlert: -99, placing: null, hover: null, wallDir: 0,
  };
}

// Ruído de valor: grade de números aleatórios interpolada suavemente
export function makeNoise(rnd, gridSize) {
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

// Versão do gerador: muda quando a mesma semente passa a gerar outro mapa
// (os mapas salvos guardam a versão e avisam quando ela é antiga).
// Justo 4, Livre 5: os tipos sem relevo próprio passaram a poder sortear platôs.
export const mapGen = fair => fair ? 6 : 7;

// Tipos de mapa. Lagos é o mapa de sempre (mesma semente, mesmo mapa): não
// mexa nos números dele. Os outros só mudam a receita (água, mata).
//   waterGrid: manchas de água por lado (x s); water: limiar do ruído (menor = menos água)
//   forestGrid/forest: o mesmo para a mata; stray: árvores soltas
export const MAP_TYPES = {
  lakes:  { name: 'Lagos',   hint: 'o mapa de sempre', letter: '',  waterGrid: 6,  water: 0.3,  forestGrid: 10, forest: 0.63, stray: 0.014 },
  plains: { name: 'Planície', hint: 'aberto, poucas poças e matas', letter: 'A', waterGrid: 8, water: 0.17, minLake: 15, forestGrid: 10, forest: 0.76, stray: 0.004 },
  // Deserto pobre: chão de areia com manchas de grama, quase sem água (oásis), mata só em
  // bolsões e recursos poucos e mais longe (perto da Base ainda sobra o mínimo para jogar).
  desert: { name: 'Deserto', hint: 'areia, recursos poucos e longe', letter: 'D', waterGrid: 14, water: 0.035, forestGrid: 10, forest: 0.72, stray: 0.004,
    dry: 0.27, dryGrid: 5, minGrass: 25, oasis: 0.5,
    near: [['berry', 15, 7, 4], ['gold', 6, 18, 4], ['tree', 19, 17, 12], ['tree', 3, 19, 6]],
    mid: [['gold', 24, 23, 4], ['gold', 10, 37, 3], ['berry', 22, 30, 3]],
    midExtra: [['gold', 37, 10, 3], ['berry', 25, 17, 3]],
    stone: [3, 2] },
  // Rio: um rio atravessa o mapa no meio, entre as bases, com meandros (o mesmo rio gira
  // em meia volta sobre si, então os dois lados são iguais). As pontes (tile 4) já vêm
  // no mapa, em pares espelhados. Poças pequenas no resto.
  river: { name: 'Rio', hint: 'rio com pontes no meio', letter: 'R', waterGrid: 9, water: 0.1, minLake: 5, forestGrid: 10, forest: 0.68, stray: 0.006, river: true },
  // Relevo: platôs de 1 nível (grandes e pequenos) com paredão em volta e rampas; entre eles ficam
  // ravinas. Altura também muda o dano (HEIGHT em config.js). Ver relief.js. Simétrico no Justo.
  hills: { name: 'Relevo', hint: 'platôs, paredões e rampas', letter: 'H', waterGrid: 8, water: 0.12, minLake: 10, forestGrid: 10, forest: 0.7, stray: 0.006,
    relief: { grid: 3, big: 0.64, smallGrid: 7, small: 0.83, up: { grid: 4, big: 0.45, smallGrid: 9, small: 0.7 } } },
  // Montanhas e Ravinas: a serra (ou a fenda) vem sempre; nos outros, em 2 de cada 10 partidas (rangeDraw)
  mountains: { name: 'Montanhas', hint: 'serras: dá a volta, ou atira por cima se o alcance deixar', letter: 'Y', range: 'mtn', waterGrid: 8, water: 0.1, minLake: 10, forestGrid: 10, forest: 0.7, stray: 0.006 },
  ravines: { name: 'Ravinas', hint: 'fendas: só o tiro atravessa', letter: 'K', range: 'rav', waterGrid: 8, water: 0.1, minLake: 10, forestGrid: 10, forest: 0.7, stray: 0.006 },
  // Floresta densa: mata fechada (ninguém atravessa) com clareiras ligadas por passagens estreitas. `woods` em casas:
  // raio da clareira da Base, meia largura da passagem, raio das outras clareiras; extra = chance de cada passagem além das necessárias.
  forest: { name: 'Floresta densa', hint: 'mata fechada, poucas passagens', letter: 'F', waterGrid: 9, water: 0.11, minLake: 5, forestGrid: 10, forest: 2, stray: 0,
    woods: { base: 11, pass: 1.5, glade: 4, extra: 0.35, hidden: { sizes: [[2.3, 3], [2.3, 2], [1.5, 2]], gold: 4, base: 14, gap: 12, pairs: { 48: 1, 96: 3, 192: 10 } } },
    mid: [['gold', 24, 23, 6], ['gold', 10, 37, 5], ['berry', 20, 27, 5]], midExtra: [['gold', 37, 10, 5], ['berry', 27, 20, 5]] },
  // Nilo: rio largo entre as Bases, em faixas: margem verde, savana (só no desenho, render/ground.js) e
  // deserto atrás das Bases (areia). Só 2 pontes, perto das pontas: o trecho do meio fica livre para os barcos
  // (barco não passa por ponte). No 192 são 4. Simétrico no Justo.
  nile:   { name: 'Nilo', hint: 'rio largo, savana e deserto', letter: 'V', waterGrid: 14, water: 0.02, minLake: 8, forestGrid: 10, forest: 0.68, stray: 0.01, river: true, nile: true,
    mid: [['gold', 15, 19, 4], ['gold', 6, 28, 4], ['berry', 12, 22, 5]], midExtra: [['gold', 28, 8, 4], ['berry', 22, 12, 4]] },
  // MAR: no menu é uma opção só ("Mar"), e a forma é sorteada (seaDraw). Água que nasce na BORDA do mapa (nunca cercada de terra: isso
  // seria lago). Cinco formas pré-definidas, todas giradas em meia volta no Justo.
  // `sea` = forma; `beach` = largura máxima da praia de areia. Só o que a Base alcança a pé
  // continua terra (o resto vira mar: sem ilha inalcançável enquanto não há barco de transporte).
  // Mar de lado: modelo novo, sorteado pela semente. Cada uma das 4 bordas pode ter mar, ou não (até nenhum
  // mar), de tamanho pequeno, médio ou grande, no meio da borda e nunca na quina; mais lagos e rios.
  sea_edge: { name: 'Mar de lado', hint: 'mar pelas laterais, às vezes nenhum', letter: 'S', sea: 'edge', beach: 3, lake: 0.012, rivers: true, waterGrid: 14, water: 0, forestGrid: 10, forest: 0.64, stray: 0.008 },
  // Mar solto: sorteado pela semente (1 a 3 trechos de mar, cantos livres e bordas), SEM espelho:
  // um lado pode ter mais mar que o outro. O terreno Justo continua espelhando só matas e recursos.
  sea_free: { name: 'Mar solto', hint: 'canto e/ou lateral, sem espelho', letter: 'M', sea: 'free', beach: 3, lake: 0.012, waterGrid: 14, water: 0, forestGrid: 10, forest: 0.64, stray: 0.008 },
  sea_corner: { name: 'Canto', hint: 'mar nos dois cantos livres', letter: 'C', sea: 'corner', beach: 3, lake: 0.012, waterGrid: 14, water: 0, forestGrid: 10, forest: 0.64, stray: 0.008 },
  sea_side: { name: 'Lateral', hint: 'mar nas bordas, largo ao fundo', letter: 'B', sea: 'side', beach: 3, lake: 0.012, waterGrid: 14, water: 0, forestGrid: 10, forest: 0.64, stray: 0.008 },
  sea_strait: { name: 'Estreito', hint: 'duas baías quase se encontram', letter: 'E', sea: 'strait', beach: 3, lake: 0.012, waterGrid: 14, water: 0, forestGrid: 10, forest: 0.64, stray: 0.008 },
  // Litoral: dois mares iguais (giro de meia volta), cada um costeando uma borda desde perto de uma Base até perto da
  // outra. Distâncias em CASAS (não em fração do mapa): nos três tamanhos as duas Bases têm o mesmo mar por perto.
  sea_coast: { name: 'Litoral', hint: 'mar perto das duas Bases: bom para navios', letter: 'T', sea: 'coast', beach: 2, lake: 0.005, waterGrid: 14, water: 0, forestGrid: 10, forest: 0.64, stray: 0.008 },
  sea_peninsula: { name: 'Península', hint: 'terra em faixa, mar e ilhas', letter: 'N', sea: 'peninsula', beach: 3, lake: 0.012, islands: 0.66, waterGrid: 14, water: 0, forestGrid: 10, forest: 0.66, stray: 0.008 },
  // Ilhas: cada Base na sua ilha e, no mar entre elas, ilhas sem dono com ouro, pedra e frutas. As Bases NÃO se
  // alcançam a pé: só com Transporte (js/transporte.js). Mais ouro e frutas em casa, porque não há meio do mapa para buscar.
  sea_isles: { name: 'Ilhas', hint: 'cada Base na sua ilha: só se chega de Transporte', letter: 'I', sea: 'isles', isles: true, beach: 2, waterGrid: 14, water: 0, forestGrid: 10, forest: 0.62, stray: 0.012, mid: [], midExtra: [], stone: [5, 0] },
};
export const DEFAULT_TYPE = 'lakes';

// "Mar" no menu: não é um tipo de mapa, é o sorteio entre as formas de mar, todas em qualquer
// tamanho e terreno (decisão do Gabriel, 25/12, mesmo com a IA sem Doca onde o mar fica longe).
export const SEA_PICK = 'sea';
export const SEA_DRAW = Object.keys(MAP_TYPES).filter(k => MAP_TYPES[k].sea && !MAP_TYPES[k].isles);
// A forma sai da semente: o mesmo número com "Mar" no menu dá sempre o mesmo mapa
export const pickSea = seed => SEA_DRAW[seed % SEA_DRAW.length];
// Nome para mostrar: a forma do mar não aparece para o jogador
export const typeName = type => { const T = MAP_TYPES[type] || MAP_TYPES[DEFAULT_TYPE]; return T.sea && !T.isles ? 'Mar' : T.name; };

// O mesmo grupo em (x, y) e no ponto espelhado (giro de meia volta no
// centro): cada casa só entra se a espelhada também puder, então os dois
// lados ficam iguais casa por casa. No terreno Livre, cada lado é sorteado (placeApart).
let KEEPOUT = null;   // casas junto das pontes do Rio: sem recurso nem árvore (null nos outros tipos)
function placePair(rnd, type, cx, cy, count) {
  if (!G.map.fair) return placeApart(rnd, type, cx, cy, count);
  const spots = [];
  for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 4; x <= cx + 4; x++)
    if (inBounds(x, y)) spots.push([x, y, Math.hypot(x - cx, y - cy) + rnd() * 1.2]);
  spots.sort((a, b) => a[2] - b[2]);
  const free = (x, y) => { const i = tileIndex(x, y);
    return !G.blocked[i] && !G.objectAt[i] && G.tile[i] !== 1 && !(KEEPOUT && KEEPOUT[i]) && distToBase(x, y) >= 5.1 && !G.units.some(u => Math.floor(u.x) === x && Math.floor(u.y) === y); };
  let placed = 0;
  for (const [x, y] of spots) {
    if (placed >= count) break;
    const mx = N - 1 - x, my = N - 1 - y;
    if (!free(x, y) || !free(mx, my)) continue;
    addResource(type, x, y); addResource(type, mx, my);
    placed++;
  }
}

// ---------- Livre: nada em par, mas parecido para os dois ----------
// Cada lado sorteia o próprio lugar, com a mesma quantidade e distâncias A PÉ parecidas. Perto da Base: a distância
// pedida, em qualquer direção. No resto: qualquer lugar da metade de cada um. `apart.failed` = um grupo não coube.
const LOOSE = { wood: 1.25, walk: 1.2, woodR: 18 };   // diferença máxima aceita entre os lados (evenEnough)
let apart = null;
const keeps = () => [PLAYER_KEEP, ENEMY_KEEP].map(k => [k[0] + 2, k[1] + 2]);
function walkFrom([kx, ky]) {   // casas a pé, sem diagonal, desde a Base (−1 = não chega)
  const d = new Int32Array(N * N).fill(-1), q = [];
  const visit = (x, y, v) => { if (inBounds(x, y) && !G.blocked[tileIndex(x, y)] && d[tileIndex(x, y)] < 0) { d[tileIndex(x, y)] = v; q.push(x, y); } };
  for (let i = -1; i <= 4; i++) for (const [x, y] of [[i, -1], [i, 4], [-1, i], [4, i]]) visit(kx - 2 + x, ky - 2 + y, 0);
  for (let h = 0; h < q.length; h += 2) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) visit(q[h] + dx, q[h + 1] + dy, d[tileIndex(q[h], q[h + 1])] + 1);
  return d;
}
// As `count` casas livres mais juntas em volta de (cx, cy); null se não couber um grupo junto (`spread` casas)
function groupAt(rnd, cx, cy, count, side, spread = 3.6) {
  const K = keeps()[side], out = [];
  for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 4; x <= cx + 4; x++) {
    if (!inBounds(x, y)) continue;
    const i = tileIndex(x, y), sx = side ? K[0] - 1 - x : x - K[0], sy = side ? K[1] - 1 - y : y - K[1];
    if (G.blocked[i] || G.objectAt[i] || G.tile[i] === 1 || (KEEPOUT && KEEPOUT[i]) || apart.walk[side][i] < 0 || distToBase(x, y) < 5.1) continue;
    if (sx >= 0 && sy >= -2 && Math.hypot(sx, sy) < 6) continue;   // frente da Base: é onde nascem os aldeões e o Explorador
    out.push([x, y, Math.hypot(x - cx, y - cy) + rnd() * 1.2]);
  }
  out.sort((a, b) => a[2] - b[2]);
  return out.length >= count && out[count - 1][2] <= spread ? out.slice(0, count) : null;
}
function placeApart(rnd, type, cx, cy, count) {
  if (count < 1 || apart.failed) return;
  if (!apart.walk) apart.walk = keeps().map(walkFrom);
  const K = keeps(), d0 = Math.hypot(cx - K[0][0], cy - K[0][1]), near = d0 < 16, isles = MAP_TYPES[G.map.type].isles;
  let ref = null;
  for (const side of [0, 1]) {
    // Ilhas: o ponto do desenho está na ilha da Base ou numa sem dono?
    const [px, py] = side ? [N - 1 - cx, N - 1 - cy] : [cx, cy], home = isles && nearby(px, py, 3, i => apart.walk[side][i] >= 0);
    let ok = null;
    for (let t = 0; t < 4000 && !ok; t++) {
      const slack = 1 + t / 1500;
      let x, y;
      if (near) {
        const a = rnd() * Math.PI * 2, d = d0 * (0.94 + rnd() * 0.12);
        x = Math.round(K[side][0] + Math.cos(a) * d); y = Math.round(K[side][1] + Math.sin(a) * d);
      } else if (isles) {   // Ilhas: na mesma ilha do desenho, em volta do ponto dele
        const j = () => Math.round((rnd() * 2 - 1) * Math.min(6, 2 + t / 100));
        x = px + j(); y = py + j();
      } else { x = Math.floor(rnd() * N); y = Math.floor(rnd() * N); }
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      const own = apart.walk[side][tileIndex(x, y)], foe = apart.walk[1 - side][tileIndex(x, y)];
      if (near ? own < 0 || own > d0 * 1.6 * slack : !isles && (own < 20 || own > foe)) continue;
      if (apart.groups.some(g => Math.hypot(g[0] - x, g[1] - y) < (near ? 5 : isles ? 2 : g[2] === type ? 9 : 6) / slack)) continue;
      if (!near && !isles && ref && (Math.abs(own - ref[0]) > ref[0] * 0.1 * slack || Math.abs(foe - ref[1]) > ref[1] * 0.15 * slack)) continue;
      ok = isles && !near ? looseGroup(rnd, x, y, count, i => apart.walk[side][i] >= 0 === home) : groupAt(rnd, x, y, count, side);
      if (ok) { apart.groups.push([x, y, type]); ref = ref || [own, foe]; }
    }
    if (!ok) { apart.failed = true; return; }
    for (const [x, y] of ok) addResource(type, x, y);
  }
}
function nearby(cx, cy, r, test) {
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (inBounds(x, y) && test(tileIndex(x, y))) return true;
  return false;
}
// Lugar aonde não se chega a pé (ilha sem dono, clareira escondida): só vale caber
function looseGroup(rnd, cx, cy, count, also = () => true) {
  const out = [];
  for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 4; x <= cx + 4; x++)
    if (inBounds(x, y) && !G.blocked[tileIndex(x, y)] && !G.objectAt[tileIndex(x, y)] && G.tile[tileIndex(x, y)] !== 1 && distToBase(x, y) >= 5.1 && also(tileIndex(x, y))) out.push([x, y, Math.hypot(x - cx, y - cy) + rnd() * 1.2]);
  out.sort((a, b) => a[2] - b[2]);
  return out.length >= count ? out.slice(0, count) : null;
}
// Livre: recusa o mapa que saiu muito melhor para um lado (madeira perto da Base, caminho até ouro, frutas e pedra)
const ratio = (a, b) => Math.max(a, b) / Math.max(1, Math.min(a, b));
// `coming` = árvores que ainda vão entrar perto de cada Base (conferir cedo poupa montar o resto de um mapa ruim)
const evenWood = (coming = 0) => ratio(...keeps().map(k => coming + G.resources.filter(r => r.type === 'tree' && Math.hypot(r.x + 0.5 - k[0], r.y + 0.5 - k[1]) < LOOSE.woodR).length)) <= LOOSE.wood;
function evenEnough() {
  if (!evenWood()) return false;
  const K = keeps();
  if (MAP_TYPES[G.map.type].isles) return true;   // o resto da ilha já sai com a mesma quantidade
  const walk = K.map(walkFrom);   // de novo: agora com as árvores e os recursos no lugar
  return ['gold', 'berry', 'stone'].every(type => ratio(...walk.map(d => {
    const far = G.resources.filter(r => r.type === type).map(r => {
      const around = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => inBounds(r.x + a, r.y + b)).map(([a, b]) => d[tileIndex(r.x + a, r.y + b)]).filter(v => v >= 0);
      return around.length ? Math.min(...around) : 3 * N;
    }).sort((a, b) => a - b);
    const mine = far.slice(0, far.length >> 1);   // a metade mais perto: a que esse lado vai colher
    return mine.reduce((sum, v) => sum + v, 0) / mine.length;
  })) <= LOOSE.walk);
}

// Jazidas de pedra: 4 blocos atrás de cada Base (do lado oposto ao ouro) e,
// em cada bloco de 48x48, 4 no meio, espelhadas como o ouro.
function addStone(rnd, T = {}) {
  const { s, near } = layout();
  const [back, mid] = T.stone || [4, 4];
  const pair = (x, y, n) => placePair(rnd, 'stone', x, y, n);
  pair(3 + near, 3 + near, back);
  for (let by = 0; by < s; by++) for (let bx = 0; bx < s; bx++) {
    const k = by * s + bx, km = (s - 1 - by) * s + (s - 1 - bx);
    if (k > km) continue;
    pair(bx * 48 + 16, by * 48 + 28, mid);   // no bloco do meio o espelho cai no próprio bloco
  }
}

// Relevo: platôs onde o ruído passa do limiar (grande e pequeno), sem vãos de 1 casa nem pontas finas.
// Borda do platô = paredão (rel 2, bloqueado); dentro, topo (rel 1). Rampas de 3 casas cortam o paredão
// (rel 4..7); todo topo separado precisa de rampa, senão vira rocha maciça. No Justo o sorteio da rampa
// usa a casa "dona" (src) e entra em pares, então os dois lados ficam iguais.
const DIRS4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const hash2 = (x, y, s) => { let h = Math.imul(x * 374761393 ^ y * 668265263 ^ s, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function morph(a, grow) {   // dilata (grow) ou erode 3x3; fora do mapa conta como vazio
  const out = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let any = false, all = true;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const v = inBounds(x + dx, y + dy) && a[tileIndex(x + dx, y + dy)];
      if (v) any = true; else all = false;
    }
    out[tileIndex(x, y)] = grow ? +any : +all;
  }
  return out;
}
function components(test) {   // componentes 4-conectados das casas que passam em test(i)
  const id = new Int32Array(N * N).fill(-1), list = [];
  for (let i0 = 0; i0 < N * N; i0++) {
    if (id[i0] >= 0 || !test(i0)) continue;
    const q = [i0]; id[i0] = list.length;
    for (let h = 0; h < q.length; h++) {
      const i = q[h], x = i % N, y = (i - x) / N;
      for (const [dx, dy] of DIRS4) {
        if (!inBounds(x + dx, y + dy)) continue;
        const j = tileIndex(x + dx, y + dy);
        if (id[j] < 0 && test(j)) { id[j] = list.length; q.push(j); }
      }
    }
    list.push(q);
  }
  return { id, list };
}
// 2º nível: dentro do topo do 1º (a 3+ casas da beira e das rampas), um platô mais alto com paredão (8),
// topo (3) e rampas 1→2 (códigos 9..12). Ruído próprio (não mexe nos sorteios do resto). Devolve as casas de rampa.
function carveUpper(salt, fair, src, U) {
  const rnd = seededRandom((salt ^ 0x5bd1e995) >>> 0), s = N / 48;
  const big = makeNoise(rnd, U.grid * s), small = makeNoise(rnd, U.smallGrid * s);
  let base = new Uint8Array(N * N);
  for (let i = 0; i < N * N; i++) base[i] = G.rel[i] === 1 ? 1 : 0;
  for (let k = 0; k < 2; k++) base = morph(base, false);   // 2 casas de margem
  let high = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const [sx, sy] = src(x, y);
    if (base[tileIndex(x, y)] && (big(sx, sy) > U.big || small(sx, sy) > U.small)) high[tileIndex(x, y)] = 1;
  }
  high = morph(morph(high, false), true);
  for (const q of components(i => high[i]).list) if (q.length < 14) for (const i of q) high[i] = 0;
  const isHigh = (x, y) => inBounds(x, y) && high[tileIndex(x, y)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!high[tileIndex(x, y)]) continue;
    let rim = false;
    for (let dy = -1; dy <= 1 && !rim; dy++) for (let dx = -1; dx <= 1; dx++) if (!isHigh(x + dx, y + dy)) { rim = true; break; }
    G.rel[tileIndex(x, y)] = rim ? 8 : 3;
  }
  for (const q of components(i => G.rel[i] === 3).list) if (q.length < 4) for (const i of q) G.rel[i] = 8;
  const comps = components(i => G.rel[i] === 3);
  const cands = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (const [dx, dy] of DIRS4) {
    const px = Math.abs(dy), py = Math.abs(dx);
    let ok = true, comp = -1;
    for (let k = -1; k <= 1 && ok; k++) {
      const tx = x + k * px, ty = y + k * py, ox = tx + dx, oy = ty + dy, ix = tx - dx, iy = ty - dy;
      if (!inBounds(tx, ty) || !inBounds(ox, oy) || !inBounds(ix, iy)) { ok = false; break; }
      if (G.rel[tileIndex(tx, ty)] !== 8 || G.rel[tileIndex(ox, oy)] !== 1 || G.rel[tileIndex(ix, iy)] !== 3) { ok = false; break; }
      const c = comps.id[tileIndex(ix, iy)];
      if (comp >= 0 && c !== comp) ok = false; comp = c;
    }
    if (ok) { const [cx, cy] = src(x, y); cands.push({ x, y, dx, dy, comp, score: hash2(cx, cy, salt + 77 + dx * 7 + dy * 13), mx: N - 1 - x, my: N - 1 - y }); }
  }
  cands.sort((a, b) => a.score - b.score || a.x - b.x || a.y - b.y);
  const taken = [], hasRamp = new Set(), used = [];
  const far = (c, others) => others.every(o => Math.max(Math.abs(o.x - c.x), Math.abs(o.y - c.y)) >= 9);
  const find = (x, y, dx, dy) => cands.find(c => c.x === x && c.y === y && c.dx === dx && c.dy === dy);
  for (const c of cands) {
    if (hasRamp.has(c.comp)) continue;
    const group = fair ? [c, find(c.mx, c.my, -c.dx, -c.dy)] : [c];
    if (group.some(g => !g) || !group.every(g => far(g, taken))) continue;
    if (group.length === 2 && group[0] !== group[1] && Math.max(Math.abs(group[0].x - group[1].x), Math.abs(group[0].y - group[1].y)) < 9) continue;
    for (const g of group) { taken.push(g); hasRamp.add(g.comp); }
  }
  for (const t of taken) {
    const code = t.dx === -1 ? 9 : t.dx === 1 ? 10 : t.dy === -1 ? 11 : 12;
    for (let k = -1; k <= 1; k++) { const i = tileIndex(t.x + k * Math.abs(t.dy), t.y + k * Math.abs(t.dx)); G.rel[i] = code; used.push(i); }
  }
  // topo alto sem rampa = rocha maciça
  const ramped = new Set(taken.map(t => t.comp));
  comps.list.forEach((q, k) => { if (!ramped.has(k)) for (const i of q) G.rel[i] = 8; });
  return used;
}
// Relevo solto: nos outros tipos de mapa, 6 em cada 10 partidas têm um ou poucos platôs de 1 nível
// (`max` pedaços por tamanho; no Justo contam os dois lados). Sorteio à parte: água, mata e rio não mudam.
const EXTRA = { chance: 0.6, grid: 4, big: 0.66, smallGrid: 8, small: 0.8, max: { 1: 2, 2: 4, 4: 8 }, size: { 1: 150, 2: 260, 4: 420 } };
// A semente diz se o mapa tem relevo; se não couber, ela é recusada (findMap procura outra do mesmo sorteio).
export const wantsRelief = seed => seededRandom((seed ^ 0x51ab3c7) >>> 0)() < EXTRA.chance;
const takesRelief = T => !T.relief && !T.woods && !T.isles;   // Floresta densa (mata fechada) e Ilhas (pouca terra) ficam sem
// Nos mapas gerais, 2 em cada 10 partidas têm montanha ou ravina (metade cada)
export function rangeDraw(seed) {
  const r = seededRandom((seed ^ 0x6d2b79f) >>> 0)();
  return r < 0.1 ? 'mtn' : r < 0.2 ? 'rav' : null;
}
const takesRange = T => !T.range && !T.relief && !T.woods && !T.isles;
function addSerra(seed, s, kind, fair, typed) {
  const pairs = typed ? { 1: 1, 2: 2, 4: 4 }[s] : { 1: 1, 2: 1, 4: 2 }[s];
  const rnd = seededRandom((seed ^ 0x3c6ef35) >>> 0);
  if (!carveSerra(rnd, { kind, fair, pairs, distToBase, start: [PLAYER_KEEP[0] + 4, PLAYER_KEEP[1] + 2], keepout: KEEPOUT })) return false;
  G.serraOn = true;
  const keep = KEEPOUT = KEEPOUT ? KEEPOUT.slice() : new Uint8Array(N * N);   // sem recurso nem árvore no pé
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (G.serra[tileIndex(x, y)])
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (inBounds(x + dx, y + dy)) keep[tileIndex(x + dx, y + dy)] = 1;
  return true;
}
function optionalRelief(seed, s, fair, src) {
  const rnd = seededRandom((seed ^ 0x2f6e2b1) >>> 0);
  const blocked = G.blocked.slice(), keep = KEEPOUT;
  if (!carveRelief(rnd, s, fair, src, { ...EXTRA, max: EXTRA.max[s], size: EXTRA.size[s] }) || !G.rel.some(v => v >= 4)) {   // não coube: fica plano
    G.rel.fill(0); G.blocked.set(blocked); KEEPOUT = keep; return false;
  }
  if (keep) keep.forEach((v, i) => { if (v) KEEPOUT[i] = 1; });
  return true;
}
function carveRelief(rnd, s, fair, src, R) {
  const big = makeNoise(rnd, R.grid * s), small = makeNoise(rnd, R.smallGrid * s), salt = Math.floor(rnd() * 1e9);
  let high = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const [sx, sy] = src(x, y);
    if (!G.tile[tileIndex(x, y)] && (big(sx, sy) > R.big || small(sx, sy) > R.small)) high[tileIndex(x, y)] = 1;
  }
  high = morph(morph(high, true), false);    // fecha vãos de 1 casa
  high = morph(morph(high, false), true);    // tira pontas finas
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {   // longe das Bases e da água (2 casas)
    const i = tileIndex(x, y);
    if (!high[i]) continue;
    let bad = distToBase(x, y) < 14;
    for (let dy = -2; dy <= 2 && !bad; dy++) for (let dx = -2; dx <= 2; dx++)
      if (inBounds(x + dx, y + dy) && (G.tile[tileIndex(x + dx, y + dy)] === 1 || (R.max && G.tile[tileIndex(x + dx, y + dy)] === 4))) { bad = true; break; }
    if (bad || (R.max && KEEPOUT && KEEPOUT[i])) high[i] = 0;
  }
  for (const q of components(i => high[i]).list) if (q.length < 40) for (const i of q) high[i] = 0;   // platô pequeno demais
  if (R.max) {   // relevo solto: sorteia poucos pedaços, não grandes (no Justo, cada um com o seu espelho)
    // os lagos dos mapas de mar não são espelhados: no Justo só sobe o que cabe dos dois lados
    if (fair) for (let i = 0; i < N * N >> 1; i++) high[i] = high[N * N - 1 - i] = high[i] & high[N * N - 1 - i];
    for (const q of components(i => high[i]).list) if (q.length < 40 || q.length > R.size) for (const i of q) high[i] = 0;
    const C = components(i => high[i]), keep = new Set();
    for (const k of C.list.map((_, k) => [rnd(), k]).sort((a, b) => a[0] - b[0]).map(v => v[1])) {
      const group = new Set(fair ? [k, C.id[N * N - 1 - C.list[k][0]]] : [k]);
      group.delete(-1);
      if (!keep.has(k) && keep.size + group.size <= R.max) for (const g of group) keep.add(g);
    }
    C.list.forEach((q, k) => { if (!keep.has(k)) for (const i of q) high[i] = 0; });
  }
  const near8 = (x, y, f) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && f(x + dx, y + dy)) return true; return false; };
  const isHigh = (x, y) => inBounds(x, y) && high[tileIndex(x, y)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = tileIndex(x, y);
    if (high[i]) G.rel[i] = near8(x, y, (a, b) => !isHigh(a, b)) ? 2 : 1;
  }
  // topos separados (4-conectados): pequenos demais viram rocha maciça
  const top = components(i => G.rel[i] === 1);
  for (const q of top.list) if (q.length < 6) for (const i of q) G.rel[i] = 2;
  const comps = components(i => G.rel[i] === 1);
  // candidatas a rampa: 3 casas de paredão em fila, com chão baixo livre à frente e o topo atrás
  const cands = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (const [dx, dy] of DIRS4) {
    const px = Math.abs(dy), py = Math.abs(dx);   // perpendicular
    let ok = true, comp = -1;
    for (let k = -1; k <= 1 && ok; k++) {
      const tx = x + k * px, ty = y + k * py, ox = tx + dx, oy = ty + dy, ix = tx - dx, iy = ty - dy;
      if (!inBounds(tx, ty) || !inBounds(ox, oy) || !inBounds(ix, iy)) { ok = false; break; }
      const o = tileIndex(ox, oy), t = tileIndex(tx, ty), n = tileIndex(ix, iy);
      if (G.rel[t] !== 2 || G.rel[o] !== 0 || G.blocked[o] || G.tile[o] === 1 || G.rel[n] !== 1) { ok = false; break; }
      const c = comps.id[n];
      if (comp >= 0 && c !== comp) ok = false; comp = c;
    }
    if (ok) { const [cx, cy] = src(x, y); cands.push({ x, y, dx, dy, comp, score: hash2(cx, cy, salt + dx * 7 + dy * 13), mx: N - 1 - x, my: N - 1 - y }); }
  }
  cands.sort((a, b) => a.score - b.score || a.x - b.x || a.y - b.y);
  const taken = [];   // rampas aceitas (centros)
  const used = new Set(), hasRamp = new Set();
  const far = (c, others) => others.every(o => Math.max(Math.abs(o.x - c.x), Math.abs(o.y - c.y)) >= 9);
  const find = (x, y, dx, dy) => cands.find(c => c.x === x && c.y === y && c.dx === dx && c.dy === dy);
  const accept = c => {
    const group = fair ? [c, find(c.mx, c.my, -c.dx, -c.dy)] : [c];
    if (group.some(g => !g)) return false;                 // sem par espelhado: ignora (no Justo)
    if (!group.every(g => far(g, taken))) return false;
    if (group.length === 2 && group[0] !== group[1] && Math.max(Math.abs(group[0].x - group[1].x), Math.abs(group[0].y - group[1].y)) < 9) return false;
    for (const g of group) { taken.push(g); hasRamp.add(g.comp); }
    return true;
  };
  for (const c of cands) if (!hasRamp.has(c.comp)) accept(c);   // 1 por topo
  for (const c of cands) if (c.score < 0.1) accept(c);            // algumas a mais
  for (const t of taken) {
    const code = t.dx === -1 ? 4 : t.dx === 1 ? 5 : t.dy === -1 ? 6 : 7;   // lado alto = o oposto da saída
    for (let k = -1; k <= 1; k++) {
      const tx = t.x + k * Math.abs(t.dy), ty = t.y + k * Math.abs(t.dx), i = tileIndex(tx, ty);
      G.rel[i] = code; used.add(i);
    }
  }
  // topo sem rampa = rocha maciça
  const fin = components(i => G.rel[i] === 1);
  const ramped = new Set();
  for (const i of used) { const x = i % N, y = (i - x) / N; for (const [dx, dy] of DIRS4) if (inBounds(x + dx, y + dy) && G.rel[tileIndex(x + dx, y + dy)] === 1) ramped.add(fin.id[tileIndex(x + dx, y + dy)]); }
  fin.list.forEach((q, k) => { if (!ramped.has(k)) for (const i of q) G.rel[i] = 2; });
  if (R.up) for (const i of carveUpper(salt, fair, src, R.up)) used.add(i);
  if (R.max) for (const q of components(i => G.rel[i]).list) if (!q.some(i => G.rel[i] >= 4)) for (const i of q) G.rel[i] = 0;   // sem rampa: some, não vira rocha
  KEEPOUT = new Uint8Array(N * N);
  for (const i of used) { const x = i % N, y = (i - x) / N; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (inBounds(x + dx, y + dy)) KEEPOUT[tileIndex(x + dx, y + dy)] = 1; }
  const reach = () => {   // casas que a Base do jogador alcança a pé
    const seen = new Uint8Array(N * N), q = [PLAYER_KEEP[0] + 4, PLAYER_KEEP[1] + 2];
    seen[tileIndex(q[0], q[1])] = 1;
    for (let h = 0; h < q.length; h += 2) for (const [dx, dy] of DIRS4) {
      const x = q[h] + dx, y = q[h + 1] + dy;
      if (!inBounds(x, y) || seen[tileIndex(x, y)] || G.blocked[tileIndex(x, y)]) continue;
      seen[tileIndex(x, y)] = 1; q.push(x, y);
    }
    return seen;
  };
  const before = R.max ? reach() : null;
  for (let i = 0; i < N * N; i++) if (isWall(G.rel[i])) G.blocked[i] = 1;
  // o que a Base do jogador não alcança a pé (poço cercado de paredão, topo isolado) vira rocha maciça
  const seen = reach();
  // relevo solto: não pode fechar NENHUMA passagem (nada que se alcançava a pé deixa de se alcançar), senão o mapa sai plano
  if (before) return before.every((v, i) => !v || seen[i] || G.blocked[i]);
  if (!seen[tileIndex(ENEMY_KEEP[0] + 1, ENEMY_KEEP[1] + 1)]) return false;   // sem caminho: o gerador recusa a semente adiante
  for (let i = 0; i < N * N; i++) if (!seen[i] && !G.blocked[i]) { G.rel[i] = G.rel[i] === 3 || G.rel[i] >= 9 ? 8 : 2; G.blocked[i] = 1; }
  return true;
}

// Floresta densa. Clareiras nos lugares das jazidas (repetidas em cada bloco de 48), ligadas por passagens entre vizinhas:
// as necessárias para tudo se alcançar, mais algumas (W.extra), e pelo menos 2, afastadas, saindo de cada Base. Preenche G.lane e
// devolve as casas abertas; o resto vira árvore. No Justo tudo sai em pares girados de meia volta.
const GLADES = [[24, 24], [10, 37], [18, 28], [38, 11], [30, 20]];
function carveWoods(rnd, s, fair, W) {
  const open = new Uint8Array(N * N), wob = makeNoise(rnd, 16 * s), c = PLAYER_KEEP[0] + 2, nodes = [];
  const bases = [[c, c], [N - c, N - c]], spots = [bases[0]];
  for (let by = 0; by < s; by++) for (let bx = 0; bx < s; bx++) for (const [x, y] of GLADES) spots.push([bx * 48 + x, by * 48 + y]);
  const same = (p, q) => p[0] === q[0] && p[1] === q[1], turn = p => [N - p[0], N - p[1]];
  for (const p of spots) {
    if (p !== bases[0] && bases.some(b => Math.hypot(p[0] - b[0], p[1] - b[1]) <= W.base + 3)) continue;
    for (const q of [p, turn(p)]) if (!nodes.some(o => same(o, q))) nodes.push(q);
  }
  const twin = nodes.map(p => nodes.findIndex(o => same(o, turn(p)))), B = twin[0];
  const d2 = (a, b) => (nodes[a][0] - nodes[b][0]) ** 2 + (nodes[a][1] - nodes[b][1]) ** 2;
  // vizinhas: nenhuma outra clareira dentro do círculo que tem as duas nas pontas (passagens não se cruzam)
  const edges = [];
  for (let a = 0; a < nodes.length; a++) for (let b = a + 1; b < nodes.length; b++)
    if (nodes.every((_, k) => k === a || k === b || d2(a, k) + d2(b, k) >= d2(a, b))) edges.push({ a, b, r: rnd() });
  edges.sort((p, q) => p.r - q.r);
  const up = nodes.map((_, i) => i), root = i => up[i] === i ? i : (up[i] = root(up[i]));
  const used = new Map();
  const use = (a, b) => {
    const k = Math.min(a, b) + ',' + Math.max(a, b);
    if (used.has(k)) return;
    used.set(k, [a, b]); up[root(a)] = root(b);
  };
  const link = ({ a, b }) => { use(a, b); if (fair) use(twin[a], twin[b]); };
  for (const e of edges) if (root(e.a) !== root(e.b) || rnd() < W.extra) link(e);
  // saídas da Base: pelo menos duas em direções afastadas (> 30°), senão viram uma passagem só; se faltar, abre até a clareira mais perto que sirva
  const dir = (k, o) => Math.atan2(nodes[o][1] - nodes[k][1], nodes[o][0] - nodes[k][0]);
  const apart = (a, b) => Math.cos(a - b) < Math.cos(Math.PI / 6);
  for (const k of [0, B]) {
    const exits = [...used.values()].filter(e => e.includes(k)).map(([a, b]) => dir(k, a === k ? b : a));
    if (exits.some(v => exits.some(w => apart(v, w)))) continue;
    const b = nodes.map((_, i) => i).filter(i => i !== k && exits.some(v => apart(v, dir(k, i)))).sort((p, q) => d2(k, p) - d2(k, q))[0];
    if (b !== undefined) link({ a: k, b });
  }

  G.lane = new Uint8Array(N * N);
  const disk = (cx, cy, r, lane) => {
    for (let y = Math.max(1, Math.floor(cy - r - 2)); y <= Math.min(N - 2, cy + r + 2); y++) for (let x = Math.max(1, Math.floor(cx - r - 2)); x <= Math.min(N - 2, cx + r + 2); x++) {
      const n = fair && x + y > N - 1 ? wob(N - 1 - x, N - 1 - y) : wob(x, y);
      if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) >= r + (n - 0.5) * r * 0.35) continue;
      const i = tileIndex(x, y);
      open[i] = 1;
      if (lane) G.lane[i] = distToBase(x, y) < 7 ? 1 : 2;
    }
  };
  for (const [a, b] of used.values()) {
    const p = nodes[a], q = nodes[b], L = Math.hypot(q[0] - p[0], q[1] - p[1]), bend = (wob(p[0], q[1]) - 0.5) * 14;
    if (fair && twin[a] < a && twin[b] !== a) continue;   // a girada sai do espelho, no fim
    for (let t = 0; t <= L; t += 0.5) {
      const u = t / L, k = Math.sin(Math.PI * u) * bend;
      disk(p[0] + (q[0] - p[0]) * u - (q[1] - p[1]) / L * k, p[1] + (q[1] - p[1]) * u + (q[0] - p[0]) / L * k, W.pass, true);
    }
  }
  nodes.forEach((p, k) => disk(p[0], p[1], k === 0 || k === B ? W.base : W.glade, false));
  if (fair) for (let i = 0; i < N * N; i++) {
    const j = N * N - 1 - i;
    if (open[i]) open[j] = 1;
    if (G.lane[i]) G.lane[j] = G.lane[i];
  }
  return open;
}

// Clareiras escondidas: ouro no meio da mata, sem ligação com nenhuma passagem (`wall` casas de árvore em volta, ou mais);
// só se chega cortando. No Justo, em pares girados (devolve os centros de um lado); no Livre, uma de cada lado, sorteada
// à parte, a uma distância parecida da Base (devolve todas).
function hideGlades(rnd, open, H, fair) {
  const R = Math.ceil(H.r + H.wall) + 1, spots = [], done = [];
  const fits = (cx, cy) => {
    if (distToBase(cx, cy) < H.base) return false;
    for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) {
      if (Math.hypot(x - cx, y - cy) >= H.r + H.wall + 0.5) continue;
      if (!inBounds(x, y) || open[tileIndex(x, y)] || G.tile[tileIndex(x, y)] === 1) return false;
    }
    return true;
  };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (fits(x, y) && (!fair || fits(N - 1 - x, N - 1 - y))) spots.push([x, y, rnd()]);
  spots.sort((a, b) => a[2] - b[2]);
  if (!fair) {
    const K = keeps(), away = (p, k) => Math.hypot(p[0] - K[k][0], p[1] - K[k][1]), side = p => away(p, 0) <= away(p, 1) ? 0 : 1;
    const clear = (p, ...more) => [...done, ...more].every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) >= H.gap);
    for (const a of spots) {
      if (done.length >= 2 * H.pairs[N]) break;
      if (side(a) || !clear(a)) continue;
      const b = spots.find(p => side(p) && Math.abs(away(p, 1) - away(a, 0)) <= away(a, 0) * 0.15 && clear(p, a));
      if (b) done.push(a, b);
    }
  } else for (const [x, y] of spots) {
    if (done.length >= H.pairs[N]) break;
    if (Math.hypot(2 * x - N + 1, 2 * y - N + 1) < H.gap || done.some(([a, b]) => Math.min(Math.hypot(a - x, b - y), Math.hypot(N - 1 - a - x, N - 1 - b - y)) < H.gap)) continue;
    done.push([x, y]);
  }
  for (const [cx, cy] of done) for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++)
    if (Math.hypot(x - cx, y - cy) <= H.r) { open[tileIndex(x, y)] = 1; if (fair) open[tileIndex(N - 1 - x, N - 1 - y)] = 1; }
  return done;
}

// Código do mapa, por exemplo "P-J-482913": tamanho (P/M/G = 48/96/192),
// terreno (J = Justo, L = Livre) e semente. O mesmo código gera o mesmo mapa
// (na mesma versão do gerador).
const SIZE_LETTER = { 48: 'P', 96: 'M', 192: 'G' };
// Lagos não leva letra (os códigos de antes continuam valendo); os outros
// tipos levam a sua antes da semente, por exemplo "P-J-A-482913".
const TYPE_LETTERS = Object.fromEntries(Object.entries(MAP_TYPES).filter(([, t]) => t.letter).map(([k, t]) => [t.letter, k]));
export const mapCode = m => m ? `${SIZE_LETTER[m.size] || 'P'}-${m.fair ? 'J' : 'L'}-${(MAP_TYPES[m.type] || {}).letter ? MAP_TYPES[m.type].letter + '-' : ''}${m.seed}` : '';
// Lê um código digitado. Só o número também vale (com o tamanho e o terreno
// escolhidos no menu). Devolve null se não deu para ler.
export function parseMapCode(text, size, fair, type = DEFAULT_TYPE) {
  const t = String(text || '').trim().toUpperCase().replace(/\s+/g, '');
  let m = t.match(/^([PMG])-?([JL])-?(?:([A-Z])-?)?(\d{1,9})$/);
  if (m && (!m[3] || TYPE_LETTERS[m[3]]))
    return { size: +Object.keys(SIZE_LETTER).find(k => SIZE_LETTER[k] === m[1]), fair: m[2] === 'J', type: m[3] ? TYPE_LETTERS[m[3]] : DEFAULT_TYPE, seed: +m[4] };
  m = t.match(/^\d{1,9}$/);
  return m ? { size, fair, type, seed: +t } : null;
}

// Save de antes da pedra: põe as jazidas onde a casa estiver livre
export function addStoneToOldMap() { addStone(seededRandom(48)); }

// Rio com pontes. Cada rio tem eixo girado de th: a corre ao longo dele e b o cruza; o giro de meia volta
// leva (a, b) em (−a, −b). Como mid(a) é ímpar e half(a) é par, o rio de deslocamento +off espelha o de −off
// (é assim que o Justo tem rios extras em par). Pontes: faixa |a − a0| ≤ bw sobre o rio.
function makeRiver(rnd, f, th, off, wide = 3.2) {
  const A1 = (1.8 + rnd() * 1.6) * f, k1 = Math.PI * 2 / ((22 + rnd() * 10) * f);
  const A2 = (0.6 + rnd() * 0.8) * f, k2 = Math.PI * 2 / ((9 + rnd() * 5) * f);
  const W0 = wide * f, W1 = (0.5 + rnd() * 0.6) * f, k3 = Math.PI * 2 / ((26 + rnd() * 12) * f);
  return { th, off, A1, k1, A2, k2, W0, W1, k3 };
}
function riverAt(r, c, x, y) {   // { a, in }: coordenada ao longo do rio e se a casa é de rio
  const cs = Math.cos(r.th), sn = Math.sin(r.th);
  const a = (x - y) * cs + (x + y - c) * sn, b = (x + y - c) * cs - (x - y) * sn;
  const mid = r.A1 * Math.sin(r.k1 * a) + r.A2 * Math.sin(r.k2 * a), half = r.W0 + r.W1 * Math.cos(r.k3 * a);
  return { a, in: Math.abs(b - r.off - mid) <= half };
}
function carveRiver(rnd, s, fair, nile = false) {
  const f = Math.sqrt(s), c = N - 1;
  // rio do meio (o mesmo de antes: mesma ordem de sorteios)
  const main = makeRiver(rnd, f, 0, 0, nile ? 7.5 : 3.2);
  main.th = (rnd() * 2 - 1) * 0.7;
  main.off = fair ? 0 : (rnd() * 2 - 1) * (nile ? 0.04 : 0.22) * N;
  const nb = s === 1 ? 2 : s === 2 ? 3 : 5, jit = (rnd() - 0.5) * 0.06 * N;
  const fr = nile ? (s >= 4 ? [0.18, 0.4] : [0.36]) : nb === 2 ? [0.27] : nb === 3 ? [0.3] : [0.2, 0.42];
  const mainCenters = nb % 2 && !nile ? [0] : [];
  for (const q of fr) mainCenters.push(Math.round(q * N + jit), -Math.round(q * N + jit));
  const rivers = [{ r: main, centers: mainCenters }];
  // mapa grande: rios extras que obrigam a atravessar ponte. Justo: par espelhado (±off, pontes ±a0).
  // Livre: cada modo sorteia quem é cortado: os dois lados, só o Azul, só o Vermelho ou um canto que não afeta as Bases.
  if (s >= 4 && !nile) {
    const extra = (th, off, n) => {
      const r = makeRiver(rnd, f, th, off), cs = [];
      for (let k = 0; k < n; k++) cs.push(Math.round((k / n * 0.7 - 0.3 + rnd() * 0.1) * N));
      return { r, centers: cs };
    };
    const base = c - 2 * (PLAYER_KEEP[0] + 2), tilt = () => main.th + (rnd() - 0.5) * 0.5;
    const offOf = th => (0.5 + rnd() * 0.15) * base * Math.cos(th);   // entre o meio e a Base, fora do alcance dela
    if (fair) {
      const e = extra(tilt(), 0, 3); e.r.off = offOf(e.r.th);
      const m = { r: { ...e.r, off: -e.r.off }, centers: e.centers.map(v => -v) };
      rivers.push(e, m);
    } else {
      const mode = Math.floor(rnd() * 4);   // 0 os dois, 1 só Azul, 2 só Vermelho, 3 canto
      const mk = sign => { const th = tilt(), e = extra(th, 0, 3); e.r.off = sign * offOf(th); return e; };
      if (mode === 0) rivers.push(mk(1), mk(-1));
      else if (mode === 1) rivers.push(mk(-1));
      else if (mode === 2) rivers.push(mk(1));
      else { const th = Math.PI / 2 + (rnd() - 0.5) * 0.3, e = extra(th, 0, 2); e.r.off = (rnd() < 0.5 ? 1 : -1) * (0.5 + rnd() * 0.1) * c; rivers.push(e); }
    }
  }
  KEEPOUT = new Uint8Array(N * N);
  for (const { r, centers } of rivers) {
    const bw = 1 + 0.5 * Math.abs(Math.sin(2 * r.th));   // meia largura da ponte: mais larga na diagonal da grade
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const q = riverAt(r, c, x, y);
      if (!q.in || distToBase(x, y) <= 10) continue;
      const i = tileIndex(x, y);
      if (centers.some(v0 => Math.abs(q.a - v0) <= bw)) {
        G.tile[i] = 4; G.blocked[i] = 0;   // ponte: anda (mesmo sobre uma poça), não constrói (só muralha e portão)
        for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) if (inBounds(x + k, y + j)) KEEPOUT[tileIndex(x + k, y + j)] = 1;
      } else if (G.tile[i] !== 4) { G.tile[i] = 1; G.blocked[i] = 1; }
    }
  }
}

// Mar. Água de verdade = tile 1 (bloqueada, como no lago); "mar" é a água ligada à borda do
// mapa, "lago" a que não toca a borda. Devolve 1 nas casas de mar (não é guardada no save:
// refaz-se do tile quando preciso, p.ex. para a pesca).
export function computeSea() {
  const sea = new Uint8Array(N * N), q = [];
  const push = (x, y) => { const i = tileIndex(x, y); if (G.tile[i] === 1 && !sea[i]) { sea[i] = 1; q.push(x, y); } };
  for (let k = 0; k < N; k++) { push(k, 0); push(k, N - 1); push(0, k); push(N - 1, k); }
  for (let h = 0; h < q.length; h += 2) {
    const x = q[h], y = q[h + 1];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (inBounds(x + dx, y + dy)) push(x + dx, y + dy);
  }
  return sea;
}

// Forma do mar numa casa. (u, v) em 0..1 já no triângulo do Azul (u + v < 1): a Base do Azul
// fica perto de (0, 0) e os cantos livres em (0, 1) e (1, 0). n = ruído grosso, m = ruído fino.
const sstep = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
function seaAt(kind, u, v, n, m) {
  n -= 0.5; m -= 0.5;
  const corner = Math.min(Math.hypot(u, 1 - v), Math.hypot(1 - u, v));
  if (kind === 'corner') return corner < 0.36 + n * 0.2 + m * 0.07;
  if (kind === 'strait') {   // canal ao longo da diagonal livre, largo na boca (cantos) e fechado no meio (istmo)
    const a = Math.abs(u - v), d = (1 - u - v) / Math.SQRT2;
    return a > 0.34 && d < 0.17 * sstep(0.34, 0.9, a) + n * 0.07 + m * 0.03;
  }
  if (kind === 'side') {
    const w = 0.13 * sstep(0.3, 0.75, Math.hypot(u, v));
    return Math.min(u, v) < w * (1 + n * 1.2) + m * 0.04 * (w > 0.02 ? 1 : 0);
  }
  if (kind === 'peninsula') return Math.abs(u - v) > 0.36 + n * 0.2 + m * 0.1;
  return false;
}

// Litoral. s = casas ao longo da borda a partir da quina da Base mais perto; d = casas até a borda. O mar começa logo
// depois da Base (COAST_START casas do centro dela), estreito, e alarga até a quina livre.
const COAST_START = 10;
function coastAt(x, y, n, m) {
  const c = PLAYER_KEEP[0] + 2, wide = Math.min(30, 0.2 * N), w0 = Math.max(6, c - 7);
  for (const [s, d] of [[y, x], [x, y], [N - 1 - y, N - 1 - x], [N - 1 - x, N - 1 - y]]) {
    const t = (s - c - COAST_START) / (N - c - COAST_START);
    if (t < 0) continue;
    const w = w0 + (wide - w0) * sstep(0.05, 0.85, t);
    if (d < Math.max(5, w * (1 + (n - 0.5) * 0.5)) + (m - 0.5) * 2.5) return true;
  }
  return false;
}

// Ilhas. Tudo em casas, por tamanho de mapa: gap = de x + y = N − 1 (a diagonal livre) até a costa de cada ilha;
// cut = quanto a ilha se afasta dos cantos livres; neutral = ilhas sem dono [distância do meio ao longo da diagonal
// livre, em fração do caminho até o canto, raio]. (x, y) já na metade do Azul; n, m = ruído grosso e fino.
const ISLES = {
  1: { gap: 7, cut: 17, neutral: [[0.8, 4.8]] },
  2: { gap: 19, cut: 31, neutral: [[0.8, 8], [0, 6.5]] },
  4: { gap: 38, cut: 54, neutral: [[0.82, 13], [0.42, 9], [0, 13]] },
};
const isleSpots = s => ISLES[s].neutral.flatMap(([f, r]) => (f ? [1, -1] : [0]).map(k => { const c = (N - 1) / 2, d = k * f * (N - 1) / 2; return [c - d, c + d, r]; }));
function isleAt(s, x, y, n, m) {   // terra?
  const I = ISLES[s], w = (n - 0.5) * 7 * Math.sqrt(s) + (m - 0.5) * 3;
  for (const [cx, cy, r] of isleSpots(s)) if (Math.hypot(x - cx, y - cy) < r * (1 + (m - 0.5) * 0.35 + (n - 0.5) * 0.2)) return true;
  if (N - 1 - (x + y) < I.gap + w * 0.7) return false;
  if (Math.min(Math.hypot(x, N - 1 - y), Math.hypot(N - 1 - x, y)) < I.cut + w * 0.8) return false;
  return s === 1 || Math.min(x, y) >= 1 + n * 3.5 * Math.sqrt(s) || distToBase(x, y) < 12;   // nos maiores, mar também por trás
}
// Recursos das ilhas: um segundo ouro e frutas em casa, e as ilhas sem dono (as do meio valem mais: servem aos dois)
function isleResources(rnd, s) {
  const at = f => Math.round(f * N), pair = (t, x, y, n) => placePair(rnd, t, x, y, n);
  pair('gold', at(0.17), at(0.48), 4); pair('berry', at(0.38), at(0.29), 5);
  if (s > 1) { pair('gold', at(0.46), at(0.17), 5); pair('stone', at(0.3), at(0.4), 4); pair('berry', at(0.14), at(0.33), 5); }
  if (s > 2) { pair('gold', at(0.33), at(0.33), 6); pair('gold', at(0.13), at(0.3), 5); pair('stone', at(0.45), at(0.26), 4); pair('berry', at(0.25), at(0.45), 5); }
  for (const [cx, cy, r] of isleSpots(s)) {
    if (cx > cy) continue;   // a espelhada vem junto
    const half = cx === cy ? 0.5 : 1, k = r > 10 ? 1.6 : 1, x = Math.round(cx), y = Math.round(cy), n = v => Math.max(2, Math.round(v * half * k));
    pair('gold', x - 1, y - 1, n(5)); pair('stone', x + 1, y + 1, n(4)); pair('berry', x, y, n(3));
  }
}

// Mar solto: sorteia 1 a 3 trechos. Canto = só os cantos livres (esquerda e direita da tela);
// lado = trecho de uma das 4 bordas, que nunca chega à ponta onde fica uma Base.
function planFreeSea(rnd) {
  const r = rnd(), count = r < 0.45 ? 1 : r < 0.85 ? 2 : 3, used = new Set(), list = [];
  for (let tries = 0; list.length < count && tries < 20; tries++) {
    if (rnd() < 0.4) {
      const c = rnd() < 0.5 ? [0, 1] : [1, 0], key = 'c' + c;
      if (used.has(key)) continue;
      used.add(key); list.push({ k: 'corner', cx: c[0], cy: c[1], R: 0.28 + rnd() * 0.17 });
    } else {
      const e = Math.floor(rnd() * 4), key = 'e' + e;
      if (used.has(key)) continue;
      used.add(key);
      // s corre ao longo da borda; a ponta da Base fica em s = 0 (bordas 0 e 1) ou s = 1 (bordas 2 e 3)
      const lo = e < 2 ? 0.28 : 0, hi = e < 2 ? 1 : 0.72, len = Math.min(hi - lo, 0.4 + rnd() * 0.45);
      let s0 = lo + rnd() * (hi - lo - len);
      if (rnd() < 0.5) s0 = e < 2 ? hi - len : lo;   // encosta no canto livre
      list.push({ k: 'side', e, s0, s1: s0 + len, W: 0.1 + rnd() * 0.14, freeLo: e >= 2 && s0 <= lo + 1e-6, freeHi: e < 2 && s0 + len >= hi - 1e-6 });
    }
  }
  return list;
}
// Mar de lado: cada borda sorteia nenhum / pequeno / médio / grande; o trecho fica no meio da borda (longe das quinas)
function planEdgeSea(rnd) {
  const list = [];
  for (let e = 0; e < 4; e++) {
    const r = rnd();
    if (r < 0.32) continue;
    const size = r < 0.57 ? 0 : r < 0.82 ? 1 : 2;   // 0 pequeno, 1 médio, 2 grande
    const len = [0.2 + rnd() * 0.1, 0.34 + rnd() * 0.16, 0.55 + rnd() * 0.2][size], W = [0.06 + rnd() * 0.04, 0.1 + rnd() * 0.07, 0.17 + rnd() * 0.08][size];
    const lo = e < 2 ? 0.3 : 0.1, hi = e < 2 ? 0.9 : 0.7;   // a ponta da Base fica de fora; a quina livre também
    const room = Math.max(0, hi - lo - len), s0 = lo + rnd() * room;
    list.push({ k: 'side', e, s0, s1: s0 + Math.min(len, hi - lo), W, freeLo: false, freeHi: false });
  }
  return list;
}
function freeSeaAt(list, u, v, n, m) {
  n -= 0.5; m -= 0.5;
  for (const f of list) {
    if (f.k === 'corner') { if (Math.hypot(u - f.cx, v - f.cy) < f.R + n * 0.2 + m * 0.07) return true; continue; }
    const d = f.e === 0 ? u : f.e === 1 ? v : f.e === 2 ? 1 - u : 1 - v, sp = f.e === 0 || f.e === 2 ? v : u;
    const t = (f.freeLo ? 1 : sstep(0, 0.16, sp - f.s0)) * (f.freeHi ? 1 : sstep(0, 0.16, f.s1 - sp));
    if (t > 0 && d < f.W * t * (1 + n * 1.2) + m * 0.04 * (t > 0.2 ? 1 : 0)) return true;
  }
  return false;
}

// Lago pequeno demais vira terra: toda massa de água (4 vizinhos) com menos de `min` casas some.
// O espelho do Justo continua igual, porque as massas também são espelhadas.
function dropSmallLakes(min) {
  const seen = new Uint8Array(N * N);
  for (let y0 = 0; y0 < N; y0++) for (let x0 = 0; x0 < N; x0++) {
    const i0 = tileIndex(x0, y0);
    if (G.tile[i0] !== 1 || seen[i0]) continue;
    const q = [i0]; seen[i0] = 1;
    for (let h = 0; h < q.length; h++) {
      const x = q[h] % N, y = (q[h] - x) / N;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (!inBounds(nx, ny)) continue;
        const j = tileIndex(nx, ny);
        if (G.tile[j] === 1 && !seen[j]) { seen[j] = 1; q.push(j); }
      }
    }
    if (q.length < min) for (const i of q) { G.tile[i] = 0; G.blocked[i] = 0; }
  }
}

// Mancha de grama (4 vizinhos) com menos de `min` casas vira areia
// Distância (em passos) de cada casa até a água ou ponte mais próxima
export function waterSteps() {
  const d = new Uint16Array(N * N).fill(999), q = [];
  for (let i = 0; i < N * N; i++) if (G.tile[i] === 1 || G.tile[i] === 4) { d[i] = 0; q.push(i); }
  for (let h = 0; h < q.length; h++) {
    const i = q[h], x = i % N, y = (i - x) / N;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (inBounds(x + dx, y + dy)) { const j = tileIndex(x + dx, y + dy); if (d[j] > d[i] + 1) { d[j] = d[i] + 1; q.push(j); } }
  }
  return d;
}
// Nilo: areia longe do rio (atrás das Bases), nunca em cima delas; a borda é irregular
// Gira o chão e os recursos em quartos de volta (`turned` leva o canto de um quadrado de lado `size` ao lugar novo)
function turnMap(turned) {
  const at = i => { const [x, y] = turned(i % N, (i / N) | 0, 1); return tileIndex(x, y); };
  for (const k of ['tile', 'shade', 'blocked', 'objectAt', 'rel']) {
    const old = G[k].slice();
    for (let i = 0; i < N * N; i++) G[k][at(i)] = old[i];
  }
  for (const r of G.resources) [r.x, r.y] = turned(r.x, r.y, r.size);
}
// rampa girada um quarto de volta: o lado alto vai de +x para +y, de +y para −x, e assim por diante
const TURN_RAMP = { 4: 6, 6: 5, 5: 7, 7: 4, 9: 11, 11: 10, 10: 12, 12: 9 };
function nileDesert(rnd, s, src) {
  const d = waterSteps(), noise = makeNoise(rnd, 9 * s), far = 11.5 * Math.sqrt(s);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = tileIndex(x, y);
    if (!G.tile[i] && distToBase(x, y) > 9 && d[i] + (noise(...src(x, y)) - 0.5) * 10 > far) G.tile[i] = 2;
  }
}
function fillSmallGrass(min) {
  const seen = new Uint8Array(N * N);
  for (let y0 = 0; y0 < N; y0++) for (let x0 = 0; x0 < N; x0++) {
    const i0 = tileIndex(x0, y0);
    if (G.tile[i0] !== 0 || seen[i0]) continue;
    const q = [i0]; seen[i0] = 1;
    for (let h = 0; h < q.length; h++) {
      const x = q[h] % N, y = (q[h] - x) / N;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (!inBounds(nx, ny)) continue;
        const j = tileIndex(nx, ny);
        if (G.tile[j] === 0 && !seen[j]) { seen[j] = 1; q.push(j); }
      }
    }
    if (q.length < min) for (const i of q) G.tile[i] = 2;
  }
}

// Tenta gerar um mapa. Devolve false se os dois castelos ficaram
// sem caminho entre si (aí o main.js tenta outra semente).
// fair = terreno Justo: água e matas da metade do Vermelho são o espelho
// das da metade do Azul, e todo recurso sai em par. Sem ele (Livre), cada lado sai do
// acaso, e devolve false também se um lado ficou bem melhor que o outro (evenEnough).
// Procura um mapa a partir de `first` (até `tries` sementes). Na partida (`loose`) o sorteio do relevo é o da
// primeira semente: as que caem no outro lado do sorteio são puladas, senão os mapas com relevo, que são
// recusados mais vezes, sairiam menos de 6 em 10. Se nenhum servir, sai um plano. Devolve quantas sementes
// andou (0 = a primeira serviu). `accept` recusa um mapa pronto.
export function findMap(first, level, fair, type, loose, tries, accept = () => true) {
  const T = MAP_TYPES[type] || MAP_TYPES[DEFAULT_TYPE];
  // o que a primeira semente sorteou (relevo, serra): só servem as sementes com o mesmo sorteio
  const draw = s => `${takesRelief(T) && wantsRelief(s)}${takesRange(T) && rangeDraw(s)}`;
  if (T.relief || T.range) tries *= 5;   // o 3º andar e a serra cabem em menos sementes no Pequeno
  const want = draw(first);
  for (const rolled of loose ? [true, false] : [false])
    for (let i = 0, n = 0; n < tries && i < tries * 10; i++) {
      const seed = (first + i) % 1e9;
      if (rolled && draw(seed) !== want) continue;
      n++;
      if (generateMap(seed, level, fair, type, rolled) && accept()) return i;
    }
  return -1;
}
// `loose` = vale o sorteio do relevo solto (só a partida de verdade pede; tutorial, vitrine e título ficam planos)
export function generateMap(seed, level = 'normal', fair = true, type = DEFAULT_TYPE, loose = false) {
  const T = MAP_TYPES[type] || MAP_TYPES[DEFAULT_TYPE];
  const rnd = seededRandom(seed);
  setGame(newGameState(level));
  G.map = { seed, size: N, fair, gen: mapGen(fair), type: T === MAP_TYPES.lakes ? 'lakes' : type };
  const { s, near } = layout();
  // casa "dona" do sorteio: no Justo, a metade do Vermelho copia a do Azul
  const src = (x, y) => !fair || x + y < N - 1 || (x + y === N - 1 && x <= y) ? [x, y] : [N - 1 - x, N - 1 - y];

  KEEPOUT = null; apart = { walk: null, groups: [], failed: false };
  const waterNoise = makeNoise(rnd, T.waterGrid * s);
  const forestNoise = makeNoise(rnd, T.forestGrid * s);
  const shadeNoise = makeNoise(rnd, 14 * s);
  const dryNoise = T.dry ? makeNoise(rnd, (T.dryGrid || 8) * s) : null;   // só o Deserto

  // Água (longe das bases)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = tileIndex(x, y);
    G.shade[i] = shadeNoise(x, y);
    if (waterNoise(...src(x, y)) < T.water && distToBase(x, y) > 10) { G.tile[i] = 1; G.blocked[i] = 1; }
  }
  if (T.minLake) dropSmallLakes(T.minLake);
  let hidden = null, hiddenRnd = null;
  const glades = T.woods ? carveWoods(rnd, s, fair, T.woods) : null;
  if (glades) {
    for (let i = 0; i < N * N; i++) if (glades[i] && G.tile[i] === 1) { G.tile[i] = 0; G.blocked[i] = 0; }
    dropSmallLakes(T.minLake);   // o que a passagem deixou de um lago cortado
    KEEPOUT = G.lane;
    hiddenRnd = seededRandom(seed + 7919);   // sorteio à parte: o resto do mapa sai igual com ou sem elas
    const H = T.woods.hidden;
    for (const [r, wall] of H.sizes) if (!hidden || !hidden.length) hidden = hideGlades(hiddenRnd, glades, { ...H, r, wall }, fair);   // mata apertada: uma menor
  }
  if (T.river) carveRiver(rnd, s, fair, T.nile);
  // tipo Relevo: 2º e 3º andar sempre. Sem platô com rampa ou sem 3º andar: próxima semente
  if (T.relief) { carveRelief(rnd, s, fair, src, T.relief); if (!G.rel.some(v => v >= 4) || !G.rel.includes(3)) return false; }
  // Mar: forma pelo ruído na casa "dona" (no Justo o Vermelho é o giro do Azul); depois só
  // fica terra o que a Base alcança a pé, e a praia de areia cresce em volta
  if (T.sea) {
    const coarse = makeNoise(rnd, 5 * s), fine = makeNoise(rnd, 12 * s), beachNoise = makeNoise(rnd, 16 * s), edgeNoise2 = makeNoise(rnd, 28 * s);
    const plan = T.sea === 'free' ? planFreeSea(rnd) : T.sea === 'edge' ? planEdgeSea(rnd) : null;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const [sx, sy] = src(x, y), i = tileIndex(x, y);
      if (plan) {   // solto: coordenadas e ruído da própria casa, nada de espelho
        if (distToBase(x, y) > 10 && freeSeaAt(plan, (x + 0.5) / N, (y + 0.5) / N, coarse(x, y), fine(x, y))) { G.tile[i] = 1; G.blocked[i] = 1; }
        continue;
      }
      if (T.sea === 'coast') { if (distToBase(x, y) > 10 && coastAt(x, y, coarse(sx, sy), fine(sx, sy))) { G.tile[i] = 1; G.blocked[i] = 1; } continue; }
      if (T.isles) {   // Livre: a ilha do Vermelho é a do Azul girada, só o ruído da costa é outro
        const [ix, iy] = sx + sy > N - 1 ? [N - 1 - sx, N - 1 - sy] : [sx, sy];
        if (distToBase(x, y) > 10 && !isleAt(s, ix, iy, coarse(sx, sy), fine(sx, sy))) { G.tile[i] = 1; G.blocked[i] = 1; }
        continue;
      }
      let u = (sx + 0.5) / N, v = (sy + 0.5) / N;
      if (u + v > 1) { u = 1 - u; v = 1 - v; }   // Livre: a forma do Vermelho é a do Azul girada, só o ruído é outro
      if (distToBase(x, y) > 10 && seaAt(T.sea, u, v, coarse(sx, sy), fine(sx, sy))) { G.tile[i] = 1; G.blocked[i] = 1; }
    }
    // água que não toca a borda seria lago: vira terra (o mar é só o que vem da borda)
    const edgeSea = computeSea();
    for (let i = 0; i < N * N; i++) if (G.tile[i] === 1 && !edgeSea[i]) { G.tile[i] = 0; G.blocked[i] = 0; }
    // lagos pequenos em terra, redondos e irregulares (elipse inclinada com a borda mexida por ruído),
    // longe do mar, da borda e das Bases; sem espelho (decisão do Gabriel: lagos e ilhas soltos)
    if (T.lake) {
      const edgeNoise = makeNoise(rnd, 28 * s), count = T.sea === 'edge' ? Math.round(N * N * T.lake * 1.4 / 28 * rnd() * 2.4) : Math.max(1, Math.round(N * N * T.lake * 1.4 / 28));
      const nearSea = (x, y) => { for (let j = -4; j <= 4; j++) for (let k = -4; k <= 4; k++) if (inBounds(x + k, y + j) && edgeSea[tileIndex(x + k, y + j)]) return true; return false; };
      const carve = (cx, cy, a, b, ang) => {
        const R = Math.ceil(Math.max(a, b) * 1.5), c = Math.cos(ang), sn = Math.sin(ang);
        const cells = [];
        for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
          if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || distToBase(x, y) <= 10 || nearSea(x, y)) continue;
          const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * c + dy * sn) / a, v = (-dx * sn + dy * c) / b;
          if (u * u + v * v < 1 + (edgeNoise(x, y) - 0.5) * 0.9) cells.push(tileIndex(x, y));
        }
        if (cells.length >= 14) for (const i of cells) { G.tile[i] = 1; G.blocked[i] = 1; }
        return cells.length >= 14 ? cells.length : 0;
      };
      for (let k = 0, feitos = 0; feitos < count && k < count * 12; k++) {   // tenta até achar lugar (o resto do mapa ocupa muito)
        const cx = 8 + rnd() * (N - 16), cy = 8 + rnd() * (N - 16), a = 3 + rnd() * 2.6, b = a * (0.5 + rnd() * 0.4), ang = rnd() * Math.PI;
        if (!carve(cx, cy, a, b, ang)) continue;
        feitos++;
      }
    }
    // rios sinuosos: saem da beira do mar e entram na terra por um caminho de passos curtos com curva sorteada,
    // estreitos (~2 casas), terminam num lagozinho ou somem; soltos (sem espelho) e nunca perto das Bases
    const riv = new Uint8Array(N * N);
    if (T.rivers) {
      const shore = [];
      for (let y = 4; y < N - 4; y++) for (let x = 4; x < N - 4; x++) {
        if (G.tile[tileIndex(x, y)] === 1 || distToBase(x, y) <= 14) continue;
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => edgeSea[tileIndex(x + dx, y + dy)])) shore.push([x, y]);
      }
      const stamp = (px, py, r) => {
        for (let y = Math.floor(py - r - 1); y <= py + r + 1; y++) for (let x = Math.floor(px - r - 1); x <= px + r + 1; x++) {
          if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || distToBase(x, y) <= 10) continue;
          if (Math.hypot(x + 0.5 - px, y + 0.5 - py) <= r) { const i = tileIndex(x, y); if (G.tile[i] !== 1) riv[i] = 1; }
        }
      };
      const nRivers = rnd() < 0.5 ? 1 : 2, f = Math.sqrt(s);
      for (let k = 0; k < nRivers && shore.length; k++) {
        const [sx0, sy0] = shore[Math.floor(rnd() * shore.length)];
        const tx = 8 + rnd() * (N - 16), ty = 8 + rnd() * (N - 16);
        let px = sx0 + 0.5, py = sy0 + 0.5, ang = Math.atan2(ty - py, tx - px);
        const len = (16 + rnd() * 18) * f * 1.6, w0 = 1.0 + rnd() * 0.5;
        let ok = true, walked = 0;
        for (let st = 0; st < len / 0.7; st++) {
          ang += (rnd() - 0.5) * 0.9 + 0.12 * Math.sin(st * 0.18 + k);   // curva sorteada, com onda lenta
          px += Math.cos(ang) * 0.7; py += Math.sin(ang) * 0.7; walked += 0.7;
          if (px < 3 || py < 3 || px > N - 3 || py > N - 3 || distToBase(px, py) <= 12) { ok = walked > 8; break; }
          stamp(px, py, (w0 * (1 - 0.35 * walked / len)) * 0.9);
        }
        if (ok && rnd() < 0.65) {   // lagozinho na ponta do rio
          const a = 2.2 + rnd() * 1.6, b = a * (0.6 + rnd() * 0.3), an = rnd() * Math.PI, c = Math.cos(an), sn = Math.sin(an);
          for (let y = Math.floor(py - 6); y <= py + 6; y++) for (let x = Math.floor(px - 6); x <= px + 6; x++) {
            if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || distToBase(x, y) <= 10 || G.tile[tileIndex(x, y)] === 1) continue;
            const dx = x + 0.5 - px, dy = y + 0.5 - py, u = (dx * c + dy * sn) / a, v = (-dx * sn + dy * c) / b;
            if (u * u + v * v < 1 + (edgeNoise2(x, y) - 0.5) * 0.8) riv[tileIndex(x, y)] = 1;
          }
        }
      }
      for (let i = 0; i < N * N; i++) if (riv[i]) { G.tile[i] = 1; G.blocked[i] = 1; }
    }
    const seen = new Uint8Array(N * N), q = [PLAYER_KEEP[0] + 4, PLAYER_KEEP[1] + 2];
    if (T.isles) {   // ficam as duas ilhas das Bases (separadas) e as sem dono com 20+ casas; ilhota menor vira mar
      const c = components(i => G.tile[i] !== 1), mine = c.id[tileIndex(q[0], q[1])], foe = c.id[tileIndex(ENEMY_KEEP[0] + 1, ENEMY_KEEP[1] + 1)];
      if (mine === foe) return false;
      c.list.forEach((l, k) => { if (k !== mine && k !== foe && l.length < 20) for (const i of l) { G.tile[i] = 1; G.blocked[i] = 1; } });
      q.length = 0;
    } else seen[tileIndex(q[0], q[1])] = 1;
    for (let h = 0; h < q.length; h += 2) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = q[h] + dx, y = q[h + 1] + dy;
      if (!inBounds(x, y) || seen[tileIndex(x, y)] || G.tile[tileIndex(x, y)] === 1) continue;
      seen[tileIndex(x, y)] = 1; q.push(x, y);
    }
    if (!T.isles && !seen[tileIndex(ENEMY_KEEP[0] + 1, ENEMY_KEEP[1] + 1)]) return false;   // as Bases não se alcançam a pé
    if (!T.isles) for (let i = 0; i < N * N; i++) if (!seen[i] && G.tile[i] !== 1) { G.tile[i] = 1; G.blocked[i] = 1; }
    // ilhas pequenas no mar (decoração por ora: sem barco de transporte ninguém chega; sem árvore nem recurso)
    if (T.islands) {
      const isleNoise = makeNoise(rnd, 9 * s), isle = [], seaNow = computeSea();
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        if (G.tile[tileIndex(x, y)] !== 1 || isleNoise(x, y) < T.islands || !seaNow[tileIndex(x, y)] || x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
        let open = true;
        for (let j = -3; j <= 3 && open; j++) for (let k = -3; k <= 3; k++) if (!inBounds(x + k, y + j) || G.tile[tileIndex(x + k, y + j)] !== 1) { open = false; break; }
        if (open) isle.push(tileIndex(x, y));
      }
      KEEPOUT = new Uint8Array(N * N);
      for (const i of isle) { G.tile[i] = 0; G.blocked[i] = 0; KEEPOUT[i] = 1; }
    }
    const seaFinal = computeSea(); for (let i = 0; i < N * N; i++) if (riv[i]) seaFinal[i] = 0;   // praia larga só no mar; lago leva a faixa de 1 casa de sempre
    if (T.sea === 'free') { let w = 0; for (let i = 0; i < N * N; i++) if (seaFinal[i]) w++; if (w < N * N * 0.07) return false; }   // mar pequeno demais: próxima semente
    // praia: até T.beach casas de areia em volta do mar, a borda de fora irregular
    const dist = new Uint8Array(N * N).fill(9);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (G.tile[tileIndex(x, y)] === 1) continue;
      let d = 9;
      for (let j = -T.beach; j <= T.beach && d > 1; j++) for (let k = -T.beach; k <= T.beach; k++)
        if (inBounds(x + k, y + j) && G.tile[tileIndex(x + k, y + j)] === 1 && (seaFinal[tileIndex(x + k, y + j)] || Math.abs(k) + Math.abs(j) === 1)) d = Math.min(d, Math.max(Math.abs(k), Math.abs(j)));
      dist[tileIndex(x, y)] = d;
    }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = tileIndex(x, y), d = dist[i];
      if (d <= T.beach && beachNoise(...src(x, y)) > [0, 0, 0.4, 0.65][d]) G.tile[i] = 2;
    }
  }
  // Deserto: areia onde o ruído seco passa do limiar (a água já está marcada)
  if (dryNoise) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = tileIndex(x, y);
    if (!G.tile[i] && dryNoise(...src(x, y)) > T.dry) G.tile[i] = 2;
  }
  // Areia em volta da água
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = tileIndex(x, y);
    if (G.tile[i]) continue;
    const nearWater = [[1, 0], [-1, 0], [0, 1], [0, -1]]
      .some(([dx, dy]) => inBounds(x + dx, y + dy) && G.tile[tileIndex(x + dx, y + dy)] === 1);
    if (nearWater) G.tile[i] = 2;
  }
  if (T.nile) nileDesert(rnd, s, src);
  if (T.minGrass) fillSmallGrass(T.minGrass);   // Deserto: cada mancha de grama tem no mínimo `minGrass` casas
  if (loose && takesRelief(T) && wantsRelief(seed) && !optionalRelief(seed, s, fair, src)) return false;
  const range = T.range || (loose && takesRange(T) && rangeDraw(seed));
  if (range && !addSerra(seed, s, range, fair, !!T.range)) return false;
  if (glades) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = tileIndex(x, y); if (!glades[i] && G.tile[i] !== 1) addResource('tree', x, y); }
  if (hidden) for (const [x, y] of hidden) {
    if (fair) placePair(hiddenRnd, 'gold', x, y, T.woods.hidden.gold);
    else for (const [gx, gy] of looseGroup(hiddenRnd, x, y, T.woods.hidden.gold) || []) addResource('gold', gx, gy);
  }
  // Florestas + árvores soltas (no Justo, a árvore da casa espelhada vem junto)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const [sx, sy] = src(x, y);
    if (sx !== x || sy !== y) continue;   // metade copiada: feita junto com a dona
    const f = forestNoise(x, y), tree = (f > T.forest && rnd() < 0.82) || rnd() < T.stray;
    if (!tree) continue;
    for (const [tx, ty] of fair ? [[x, y], [N - 1 - x, N - 1 - y]] : [[x, y]])
      if (!G.blocked[tileIndex(tx, ty)] && !(KEEPOUT && KEEPOUT[tileIndex(tx, ty)]) && distToBase(tx, ty) > 7) addResource('tree', tx, ty);
  }

  // Deserto: palmeiras na margem da água (no Justo, a espelhada vem junto)
  if (T.oasis) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const [sx, sy] = src(x, y);
    if (sx !== x || sy !== y || G.tile[tileIndex(x, y)] === 1) continue;
    const wet = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([dx, dy]) => inBounds(x + dx, y + dy) && G.tile[tileIndex(x + dx, y + dy)] === 1);
    if (!wet || rnd() > T.oasis) continue;
    for (const [tx, ty] of fair ? [[x, y], [N - 1 - x, N - 1 - y]] : [[x, y]])
      if (!G.objectAt[tileIndex(tx, ty)] && !G.blocked[tileIndex(tx, ty)] && distToBase(tx, ty) > 7) addResource('tree', tx, ty);
  }

  // Perto do jogador e, espelhado, perto do inimigo (o mesmo para os dois: justo)
  const nearList = T.near || [['berry', 13, 7, 6], ['gold', 6, 14, 5], ['tree', 15, 14, 16], ['tree', 3, 16, 8]];
  if (!fair && !evenWood(nearList.reduce((sum, [type, , , n]) => sum + (type === 'tree' ? n : 0), 0))) return false;
  for (const [type, x0, y0, n] of nearList)
    placePair(rnd, type, x0 + near, y0 + near, n);
  // No meio do mapa: o desenho do mapa de 48 repetido em cada bloco de
  // 48x48, e cada bloco ganha o espelho do bloco oposto (os dois lados ficam
  // com o mesmo ouro e as mesmas frutas). As moitas (22, 30) e (25, 17) são
  // espelho uma da outra; o ouro do centro vira 3 + 3 espelhados.
  const MID = T.mid || [['gold', 24, 23, 6], ['gold', 10, 37, 5], ['berry', 22, 30, 5]];
  for (let by = 0; by < s; by++) for (let bx = 0; bx < s; bx++) {
    const k = by * s + bx, km = (s - 1 - by) * s + (s - 1 - bx);
    if (k > km) continue;   // o espelho já foi feito
    for (const [type, x0, y0, n] of MID) {
      const x = bx * 48 + x0, y = by * 48 + y0;
      placePair(rnd, type, x, y, k === km && type === 'gold' && n === MID[0][3] && type === MID[0][0] ? Math.ceil(n / 2) : n);
      // bloco espelho de si mesmo (só no 48): o par já cobre os dois lados
    }
    if (k < km) for (const [type, x0, y0, n] of T.midExtra || [['gold', 37, 10, 5], ['berry', 25, 17, 5]]) placePair(rnd, type, bx * 48 + x0, by * 48 + y0, n);
  }
  if (T.isles) isleResources(rnd, s);
  addStone(rnd, T);   // por último: o resto do mapa sai igual ao de antes da pedra

  // Nilo: gira o mapa pronto 0, 90, 180 ou 270° (Bases em cima e embaixo, ou dos lados); o que vem depois gira junto
  const turns = T.nile ? Math.floor(rnd() * 4) : 0;
  const turned = (x, y, size) => { for (let k = 0; k < turns; k++) [x, y] = [N - y - size, x]; return [x, y]; };
  if (turns) {
    turnMap(turned);
    for (let k = 0; k < turns; k++) G.rel.forEach((v, i) => { if (TURN_RAMP[v]) G.rel[i] = TURN_RAMP[v]; });
    PLAYER_KEEP = turned(...PLAYER_KEEP, 4); ENEMY_KEEP = turned(...ENEMY_KEEP, 4);
  }

  addBuilding('keep', ...PLAYER_KEEP, 0, 1);
  const camp = addBuilding('camp', ...ENEMY_KEEP, 1, 1);
  if (!T.isles && !findPath(PLAYER_KEEP[0] + 4, PLAYER_KEEP[1] + 2, camp)) return false;
  if (T.woods || T.river || T.relief || (T.sea && !T.isles) || G.serraOn || G.rel.some(v => v)) {   // rio, relevo e mar: exige também caminho sem diagonais (ponte estreita não pode depender de quina)
    const seen = new Uint8Array(N * N), q = [[PLAYER_KEEP[0] + 4, PLAYER_KEEP[1] + 2]];
    let achou = false;
    seen[tileIndex(q[0][0], q[0][1])] = 1;
    for (let h = 0; h < q.length && !achou; h++) {
      const [x, y] = q[h];
      if (x >= camp.x - 1 && x <= camp.x + 4 && y >= camp.y - 1 && y <= camp.y + 4) { achou = true; break; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (!inBounds(nx, ny) || seen[tileIndex(nx, ny)] || G.blocked[tileIndex(nx, ny)]) continue;
        seen[tileIndex(nx, ny)] = 1; q.push([nx, ny]);
      }
    }
    if (!achou) return false;
  }
  if (!fair && (apart.failed || !evenEnough())) return false;

  // Unidades iniciais: 3 aldeões e 1 Explorador para cada lado, o do
  // Vermelho no ponto espelhado (começo igual para os dois)
  for (const [type, x, y] of [['villager', 11.5, 8.5], ['villager', 11.5, 9.5], ['villager', 11.5, 10.5], ['scout', 12.5, 12.5]]) {
    addUnit(type, ...turned(x + near, y + near, 0), 0);
    addUnit(type, ...turned(N - x - near, N - y - near, 0), 1);
  }
  return true;
}
