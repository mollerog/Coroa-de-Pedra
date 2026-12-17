// =====================================================================
// GERAÇÃO DO MAPA
// Cria lagos, florestas e recursos usando "ruído" (valores aleatórios
// suavizados), coloca os castelos e as unidades iniciais.
// Tipos de casa (G.tile): 0 = grama, 1 = água, 2 = areia, 4 = ponte (andável)
// =====================================================================
import { MAP_SIZE as N, START_RESOURCES } from './config.js';
import { setGame, G, tileIndex, inBounds, seededRandom } from './state.js';
import { addBuilding, addResource, addUnit } from './entities.js';
import { findPath } from './pathfinding.js';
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

// Versão do gerador: muda quando a mesma semente passa a gerar outro mapa
// (os mapas salvos guardam a versão e avisam quando ela é antiga).
export const MAP_GEN = 2;

// Tipos de mapa. Lagos é o mapa de sempre (mesma semente, mesmo mapa): não
// mexa nos números dele. Os outros só mudam a receita (água, mata).
//   waterGrid: manchas de água por lado (x s); water: limiar do ruído (menor = menos água)
//   forestGrid/forest: o mesmo para a mata; stray: árvores soltas
export const MAP_TYPES = {
  lakes:  { name: 'Lagos',   hint: 'o mapa de sempre', letter: '',  waterGrid: 6,  water: 0.3,  forestGrid: 10, forest: 0.63, stray: 0.014 },
  plains: { name: 'Planície', hint: 'aberto, poucas poças e matas', letter: 'A', waterGrid: 14, water: 0.14, forestGrid: 10, forest: 0.76, stray: 0.004 },
  // Deserto pobre: chão de areia com manchas de grama, quase sem água (oásis), mata só em
  // bolsões e recursos poucos e mais longe (perto da Base ainda sobra o mínimo para jogar).
  desert: { name: 'Deserto', hint: 'areia, recursos poucos e longe', letter: 'D', waterGrid: 14, water: 0.035, forestGrid: 10, forest: 0.72, stray: 0.004,
    dry: 0.3, oasis: 0.5,
    near: [['berry', 15, 7, 4], ['gold', 6, 18, 4], ['tree', 19, 17, 12], ['tree', 3, 19, 6]],
    mid: [['gold', 24, 23, 4], ['gold', 10, 37, 3], ['berry', 22, 30, 3]],
    midExtra: [['gold', 37, 10, 3], ['berry', 25, 17, 3]],
    stone: [3, 2] },
  // Rio: um rio atravessa o mapa no meio, entre as bases, com meandros (o mesmo rio gira
  // em meia volta sobre si, então os dois lados são iguais). As pontes (tile 4) já vêm
  // no mapa, em pares espelhados. Poças pequenas no resto.
  river: { name: 'Rio', hint: 'rio com pontes no meio', letter: 'R', waterGrid: 14, water: 0.05, forestGrid: 10, forest: 0.68, stray: 0.006, river: true },
};
export const DEFAULT_TYPE = 'lakes';

// O mesmo grupo em (x, y) e no ponto espelhado (giro de meia volta no
// centro): cada casa só entra se a espelhada também puder, então os dois
// lados ficam iguais casa por casa, mesmo no terreno Livre.
let KEEPOUT = null;   // casas junto das pontes do Rio: sem recurso nem árvore (null nos outros tipos)
function placePair(rnd, type, cx, cy, count) {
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
function makeRiver(rnd, f, th, off) {
  const A1 = (1.8 + rnd() * 1.6) * f, k1 = Math.PI * 2 / ((22 + rnd() * 10) * f);
  const A2 = (0.6 + rnd() * 0.8) * f, k2 = Math.PI * 2 / ((9 + rnd() * 5) * f);
  const W0 = 3.2 * f, W1 = (0.5 + rnd() * 0.6) * f, k3 = Math.PI * 2 / ((26 + rnd() * 12) * f);
  return { th, off, A1, k1, A2, k2, W0, W1, k3 };
}
function riverAt(r, c, x, y) {   // { a, in }: coordenada ao longo do rio e se a casa é de rio
  const cs = Math.cos(r.th), sn = Math.sin(r.th);
  const a = (x - y) * cs + (x + y - c) * sn, b = (x + y - c) * cs - (x - y) * sn;
  const mid = r.A1 * Math.sin(r.k1 * a) + r.A2 * Math.sin(r.k2 * a), half = r.W0 + r.W1 * Math.cos(r.k3 * a);
  return { a, in: Math.abs(b - r.off - mid) <= half };
}
function carveRiver(rnd, s, fair) {
  const f = Math.sqrt(s), c = N - 1;
  // rio do meio (o mesmo de antes: mesma ordem de sorteios)
  const main = makeRiver(rnd, f, 0, 0);
  main.th = (rnd() * 2 - 1) * 0.7;
  main.off = fair ? 0 : (rnd() * 2 - 1) * 0.22 * N;
  const nb = s === 1 ? 2 : s === 2 ? 3 : 5, jit = (rnd() - 0.5) * 0.06 * N;
  const fr = nb === 2 ? [0.27] : nb === 3 ? [0.3] : [0.2, 0.42];
  const mainCenters = nb % 2 ? [0] : [];
  for (const q of fr) mainCenters.push(Math.round(q * N + jit), -Math.round(q * N + jit));
  const rivers = [{ r: main, centers: mainCenters }];
  // mapa grande: rios extras que obrigam a atravessar ponte. Justo: par espelhado (±off, pontes ±a0).
  // Livre: cada modo sorteia quem é cortado: os dois lados, só o Azul, só o Vermelho ou um canto que não afeta as Bases.
  if (s >= 4) {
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

// Tenta gerar um mapa. Devolve false se os dois castelos ficaram
// sem caminho entre si (aí o main.js tenta outra semente).
// fair = terreno Justo: água e matas da metade do Vermelho são o espelho
// das da metade do Azul. Sem ele (Livre), o terreno sai todo do acaso.
export function generateMap(seed, level = 'normal', fair = true, type = DEFAULT_TYPE) {
  const T = MAP_TYPES[type] || MAP_TYPES[DEFAULT_TYPE];
  const rnd = seededRandom(seed);
  setGame(newGameState(level));
  G.map = { seed, size: N, fair, gen: MAP_GEN, type: T === MAP_TYPES.lakes ? 'lakes' : type };
  const { s, near } = layout();
  // casa "dona" do sorteio: no Justo, a metade do Vermelho copia a do Azul
  const src = (x, y) => !fair || x + y < N - 1 || (x + y === N - 1 && x <= y) ? [x, y] : [N - 1 - x, N - 1 - y];

  KEEPOUT = null;
  const waterNoise = makeNoise(rnd, T.waterGrid * s);
  const forestNoise = makeNoise(rnd, T.forestGrid * s);
  const shadeNoise = makeNoise(rnd, 14 * s);
  const dryNoise = T.dry ? makeNoise(rnd, 8 * s) : null;   // só o Deserto

  // Água (longe das bases)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = tileIndex(x, y);
    G.shade[i] = shadeNoise(x, y);
    if (waterNoise(...src(x, y)) < T.water && distToBase(x, y) > 10) { G.tile[i] = 1; G.blocked[i] = 1; }
  }
  if (T.river) carveRiver(rnd, s, fair);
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
  for (const [type, x0, y0, n] of T.near || [['berry', 13, 7, 6], ['gold', 6, 14, 5], ['tree', 15, 14, 16], ['tree', 3, 16, 8]])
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
  addStone(rnd, T);   // por último: o resto do mapa sai igual ao de antes da pedra

  addBuilding('keep', ...PLAYER_KEEP, 0, 1);
  const camp = addBuilding('camp', ...ENEMY_KEEP, 1, 1);
  if (!findPath(PLAYER_KEEP[0] + 4, PLAYER_KEEP[1] + 2, camp)) return false;
  if (T.river) {   // rio: exige também caminho sem diagonais (ponte estreita não pode depender de quina)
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

  // Unidades iniciais: 3 aldeões e 1 Explorador para cada lado, o do
  // Vermelho no ponto espelhado (começo igual para os dois)
  for (const [type, x, y] of [['villager', 11.5, 8.5], ['villager', 11.5, 9.5], ['villager', 11.5, 10.5], ['scout', 12.5, 12.5]]) {
    addUnit(type, x + near, y + near, 0);
    addUnit(type, N - x - near, N - y - near, 1);
  }
  return true;
}
