// =====================================================================
// CENA DA TELA DE INÍCIO
// Uma "maquete" montada com os desenhos do próprio jogo: o seu castelo
// (Era V) no meio do mapa, o exército em formação, aldeões trabalhando e, lá no
// fundo, a fortaleza vermelha. A câmera desliza devagar entre os dois.
// Nada disso é uma partida: a lógica do jogo não roda aqui.
// Há várias cenas (castelo, vila, cerco, cidade, aldeia, baús, porto, caçada); cada abertura
// do menu sorteia uma, sem repetir a anterior. No Debug vitrine dá para ver uma por uma.
// =====================================================================
import { G, cam, view, tileIndex, inBounds } from './state.js';
import { generateMap } from './map.js';
import { DEF, setMapSize } from './config.js';
import { addBuilding, addResource, addUnit, removeResource, kill } from './entities.js';
import { addAnimal } from './fauna.js';
import { addChest, addGuard } from './reliquias.js';
import { addVillage } from './aldeias.js';
import { initFog } from './fog.js';
import { buildGround } from './render/ground.js';

const FAR = [7, 7];      // a fortaleza inimiga (longe, no alto da tela)
let patrol = [], walkers = [], t0 = 0, scene = null, lastScene = -1;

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

// Tira a água de uma área (o terreno da cena) e põe um laguinho opcional
function dry(x0, y0, x1, y1) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = tileIndex(x, y);
    if (G.tile[i]) { G.tile[i] = 0; G.blocked[i] = 0; }
  }
}
function pond(cx, cy, r) {
  for (let y = Math.floor(cy - r - 2); y <= cy + r + 2; y++) for (let x = Math.floor(cx - r - 2); x <= cx + r + 2; x++) {
    if (!inBounds(x, y)) continue;
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) + Math.sin(x * 1.7 + y * 0.9) * 0.5, i = tileIndex(x, y);
    if (d < r) { clear(x, y, 1, 1); G.tile[i] = 1; G.blocked[i] = 1; }
    else if (d < r + 1.6 && !G.tile[i]) G.tile[i] = 2;
  }
}
// Gente que anda de um ponto a outro e volta
function walker(type, a, b, sp, ph = 0, team = 0) {
  const u = addUnit(type, a[0], a[1], team);
  walkers.push({ u, a, b, sp, ph });
  return u;
}
function worker(type, x, y, kind, gatherType, face = 1) {
  const u = addUnit(type, x, y, 0);
  u.working = true; u.state = kind; u.gatherType = gatherType; u.face = face;
  return u;
}

// ---- Cena 1: o castelo (Era V) e o exército em formação ----
const CASTLE = {
  zoom: 0.9, age: [5, 4],
  setup() {
    // Sem água no meio (o terreno da cena)
    dry(10, 10, 32, 32);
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
  },
  // Câmera: do seu castelo até perto da fortaleza e volta (bem devagar)
  cam(t) {
    const k = (1 - Math.cos(t * 2 * Math.PI / 90)) / 2;
    return [22 - k * 11 + Math.sin(t * 0.07) * 1.2, 22 - k * 11 - Math.sin(t * 0.07) * 1.2];
  },
  tick(t) {
    patrol.forEach((u, i) => {
      const a = t * 0.25 + i * Math.PI, s = Math.sin(a);
      u.x = 14.3 + i * 0.6 + s * 3; u.y = 14.3 - i * 0.6 - s * 3;
      u.face = Math.cos(a) > 0 ? 1 : -1;
      u.walking = true;
    });
  },
};

// ---- Cena 2: vila em crescimento (Era II): fazendas, moinho e uma casa em obra ----
const VILLAGE = {
  zoom: 1.0, age: [2, 1],
  setup() {
    dry(10, 10, 34, 34);
    clear(13, 15, 20, 18);
    addBuilding('keep', 22, 21, 0, 1);
    put('store', 27, 21); put('house', 18, 21); put('house', 18, 24); put('house', 28, 25);
    put('mill', 25, 27); put('market', 29, 28);
    for (const [x, y] of [[19, 27], [21, 27], [19, 29], [21, 29], [23, 29]]) put('farm', x, y);
    const site = addBuilding('house', 16, 27, 0, 0.55);   // casa em obra
    // Aldeões colhendo e construindo
    [[19.9, 27.9], [21.9, 28.1], [20.0, 30.0], [22.0, 30.1], [24.0, 30.0]].forEach(([x, y], i) => worker('villager', x, y, 'gather', 'farm', i % 2 ? 1 : -1));
    worker('villager', 17.2, 28.9, 'build', null, 1); worker('villager', 15.6, 28.6, 'build', null, -1);
    // Lenhadores no mato ao norte e carregadores indo ao depósito
    walker('villager', [27.5, 23.6], [22.6, 26.4], 0.5, 0);
    walker('villager', [26.5, 26.2], [29, 30.2], 0.4, 2);
    walker('villager', [16.8, 20], [20, 26.2], 0.45, 4);
    // Um mensageiro a cavalo cruza a vila
    walker('cavalry', [13, 23], [31, 19], 0.18, 1);
  },
  cam(t) {
    return [23 + Math.sin(t * 2 * Math.PI / 100) * 3.5, 24.5 + Math.cos(t * 2 * Math.PI / 100) * 1.8];
  },
};

// ---- Cena 3: cerco ao amanhecer (Era IV): catapultas e infantaria contra a muralha vermelha ----
const SIEGE = {
  zoom: 0.9, age: [4, 4],
  setup() {
    dry(8, 8, 34, 34);
    clear(10, 8, 22, 12);
    // Fortaleza vermelha
    clear(14, 8, 4, 4);
    put('camp', 16, 8, 1);
    put('stonetower', 11, 16, 1); put('stonetower', 25, 16, 1);
    for (let x = 12; x <= 24; x++) { put(x === 18 ? 'stonegate' : 'wall', x, 16, 1); }
    for (const b of G.buildings) if (b.team === 1 && b.y === 16 && b.maxHp && [14, 15, 21, 22, 11, 25].includes(b.x)) b.hp = b.maxHp * (b.x % 2 ? 0.3 : 0.6);   // trechos feridos: fogo e fumaça
    put('house', 20, 10, 1); put('tower', 13, 11, 1);
    // Defensores atrás da muralha
    for (let k = 0; k < 7; k++) { const e = addUnit(k % 3 === 1 ? 'soldier' : 'archer', 13 + k * 1.6, 14.7, 1); e.face = k % 2 ? -1 : 1; e.state = 'attack'; e.cooldown = k * 0.4; walkers.push({ u: e, still: true }); }
    // Atacantes: catapultas atrás, infantaria e arcos na frente
    for (let k = 0; k < 4; k++) { const c = addUnit(k % 2 ? 'bombard' : 'catapult', 15 + k * 2.6, 24.8 + (k % 2) * 0.8, 0); c.state = 'attack'; c.cooldown = k * 0.9; c.face = 1; walkers.push({ u: c, still: true, siege: true }); }
    for (let k = 0; k < 7; k++) walker(k % 3 === 2 ? 'cavalry' : 'soldier', [13.5 + k * 1.6, 21.2 + (k % 2) * 0.6], [13.5 + k * 1.6, 19.4 + (k % 2) * 0.6], 0.55, k * 0.7);
    for (let k = 0; k < 6; k++) { const a = addUnit(k % 3 === 1 ? 'arquebus' : 'archer', 14.5 + k * 1.8, 22.8, 0); a.state = 'attack'; a.cooldown = k * 0.5; a.face = -1; walkers.push({ u: a, still: true }); }
    addUnit('healer', 18, 24, 0); addUnit('healer', 23, 24.2, 0);
    // Cavalaria patrulhando o flanco
    walker('cavalry', [30, 26], [30, 14], 0.22, 0);
    walker('cavalry', [31.2, 26], [31.2, 14], 0.22, 0.5);
    put('stonetower', 31, 29, 0); put('barracks', 27, 28, 0);
  },
  cam(t) {
    return [20.5 + Math.sin(t * 2 * Math.PI / 80) * 3, 19.5 + Math.sin(t * 2 * Math.PI / 80 + 1) * 1.2];
  },
};

// ---- Cena 4: cidade à beira do lago (Era III): mercado, capela, fazendas e carregadores ----
const TOWN = {
  zoom: 0.95, age: [3, 2],
  setup() {
    dry(10, 10, 36, 36);
    clear(12, 12, 24, 22);
    pond(16.5, 25, 3.6);
    addBuilding('keep', 25, 17, 0, 1);
    put('market', 22, 24); put('chapel', 31, 22); put('blacksmith', 28, 24); put('barracks', 30, 27);
    put('house', 21, 20); put('house', 21, 17); put('house', 19, 22); put('store', 26, 22);
    for (const [x, y] of [[22, 28], [24, 28], [26, 28], [22, 30], [24, 30]]) put('farm', x, y);
    put('mill', 28, 30);
    put('house', 31, 18); put('house', 31, 15);
    [[22.9, 29.0], [24.9, 29.2], [26.9, 29.0], [23.0, 31.0], [25.1, 31.1]].forEach(([x, y], i) => worker('villager', x, y, 'gather', 'farm', i % 2 ? 1 : -1));
    worker('villager', 14.2, 21.6, 'gather', 'berry', 1);
    walker('villager', [24, 21.5], [27, 25.2], 0.5, 0);
    walker('villager', [20.5, 25.5], [24.8, 22.8], 0.42, 2);
    walker('villager', [29, 20], [26.5, 24], 0.38, 4);
    walker('healer', [30.6, 24.8], [28, 21.2], 0.3, 1);
    // Guarda da cidade em ronda
    walker('soldier', [27, 14], [34, 21], 0.25, 0); walker('soldier', [27.8, 13.3], [34.8, 20.3], 0.25, 0.3);
    walker('archer', [33, 29], [33, 24], 0.3, 2);
  },
  cam(t) {
    return [24.5 + Math.sin(t * 2 * Math.PI / 110) * 4, 23 + Math.cos(t * 2 * Math.PI / 110) * 2];
  },
};

// Cenas novas: posição em "tela" a partir de um ponto do mapa: h = para a direita, v = para baixo (em meias casas)
const MID = 24;
const at = (h, v) => [MID + (v + h) / 2, MID + (v - h) / 2];
const tile = (h, v) => at(h, v).map(Math.round);
// Celular em pé: entre o título e os botões sobra um quadro estreito (h de -8 a 8, v de -13 a 13),
// então as cenas novas têm um segundo arranjo, empilhado. P(deitado, em pé)
const narrow = () => view.h > view.w;
const phoneLying = globalThis.matchMedia?.('(orientation: landscape) and (max-height: 520px) and (pointer: coarse)') || { matches: false };
const P = (pc, cel) => narrow() ? cel : pc;
// Abre o terreno da cena inteira: sem lagos, matas nem jazidas do mapa sorteado no meio (sem tocos)
function field(r = 15) {
  for (let y = MID - r; y < MID + r; y++) for (let x = MID - r; x < MID + r; x++) {
    if (!inBounds(x, y)) continue;
    clear(x, y, 1, 1);
    const i = tileIndex(x, y);
    if (G.tile[i]) { G.tile[i] = 0; G.blocked[i] = 0; }
  }
  G.stumps = [];
}
// Capão de mato
function grove(h, v, n = 9) {
  const [cx, cy] = tile(h, v);
  for (let k = 0; k < n; k++) {
    const x = cx + (k * 7) % 4 - 2, y = cy + (k * 5 + Math.floor(k / 4)) % 4 - 2;
    if (free(x, y)) addResource('tree', x, y);
  }
}
// Caminho de terra já formado (o mesmo que nasce na partida com o uso)
function trail(...pts) {
  G.trails ||= { clock: 0, hot: [], paths: [] };
  G.trails.paths.push({ team: 0, cat: 'inf', x: 0, y: 0, pts: pts.map(([h, v]) => at(h, v)), age: 0, idle: 0, lvl: 4, seen: new Array(pts.length - 1).fill(4) });
}
const unit = (type, h, v, extra, team = 0) => Object.assign(addUnit(type, ...at(h, v), team), extra);
const animal = (type, h, v, face = 1) => Object.assign(addAnimal(type, ...at(h, v)), { face, hid: false });
const roam = (type, a, b, sp, ph = 0, team = 0) => walker(type, at(...a), at(...b), sp, ph, team);
const drift = (a, amp = 1.5) => t => {
  const [h, v] = P([view.w >= 800 ? a[0] : 0, a[1]], [0, -3]), k = P(amp, 0.6), ang = t * 2 * Math.PI / 100;
  return at(h + Math.sin(ang) * k, v + Math.cos(ang) * k * 0.6);
};

// ---- Cena 5: aldeias neutras, taverna e mercenários (Era III) ----
const VILLAGES = {
  zoom: 0.95, cel: 0.68, age: [3, 3],
  setup() {
    field();
    const village = (h, v, type, owner) => { const [x, y] = tile(h, v); addVillage(x - 2, y - 2, type).owner = owner; };
    village(...P([9, -6], [4, -9]), 'mata', 0); village(...P([-7, -10], [-5, -10]), 'serra', null); village(...P([-9, 10], [-5, 10]), 'estepe', 0);
    put('tavern', ...tile(...P([2, 4], [0, -2])));
    put('house', ...tile(...P([9, 8], [5, 7]))); put('house', ...tile(...P([13, 3], [6, -2]))); put('store', ...tile(...P([4, 12], [2, 10])));
    const door = P([2, 6], [0, 5]);
    trail(door, P([4, 0], [4, -2]), P([9, -2], [4, -6])); trail(door, P([-4, 7], [-4, 0]), P([-8, 11], [-5, -7])); trail(door, P([8, 10], [-2, 8]), P([15, 10], [-5, 10]));
    grove(16, -8); grove(0, -16, 12); grove(-17, 0, 12); grove(6, 19); grove(18, 14);
    ['axeman', 'slinger', 'paveser', 'greatsword'].forEach((t, k) => unit(t, ...P([-1 + k * 1.8, 9 + (k % 2)], [-3 + k * 1.8, 6 + (k % 2)]), { face: k < 2 ? 1 : -1 }));
    roam('villager', P([3, 7], [1, 5]), P([9, -2], [4, -5]), 0.3, 0); roam('villager', P([1, 7], [-1, 5]), P([-8, 11], [-4, 8]), 0.25, 2); roam('villager', P([6, 8], [3, 6]), P([14, 10], [6, 12]), 0.35, 4);
    roam('ambusher', P([6, -1], [2, -6]), P([13, -1], [7, -5]), 0.3, 1); roam('roper', P([-6, 13], [-6, 14]), P([2, 16], [1, 14]), 0.2, 0); roam('cleaver', P([-10, -6], [-7, -6]), P([-4, -5], [-2, -6]), 0.3, 2);
    roam('blackknight', P([12, -12], [6, -12]), P([-2, -3], [-5, -2]), 0.18, 3);
  },
  cam: drift([4, 1]),
};

// ---- Cena 6: baús e relíquias: a escolta chega ao acampamento dos bandidos (Era IV) ----
const RELIC_HUNT = {
  zoom: 1.15, cel: 0.82, age: [4, 4],
  setup() {
    field();
    G.relics = { chests: [], ground: [] };
    const chest = (h, v, rare, model) => { const [x, y] = tile(h, v); return addChest(x - 2, y - 2, rare, model); };
    const camp = chest(...P([8, -6], [1, -8]), true, 0);
    [['brute', [4, -3], [-3, -5], 1], ['raider', [6, -1], [0, -3], 1], ['masked', [12, -2], [6, -5], -1], ['deserter', [3, -7], [-5, -8], 1]].forEach(([t, pc, cel, face]) => { addGuard(t, ...at(...P(pc, cel)), camp).face = face; });
    const got = chest(...P([-9, 8], [-3, 8]), true, 1);
    got.open = true; got.relic = 'crown';
    const [rx, ry] = at(...P([-6, 10], [0, 10]));
    G.relics.ground.push({ id: G.nextId++, kind: 'x', type: 'relic', team: 2, relic: 'crown', x: rx - 0.5, y: ry - 0.5, size: 1 });
    const [cx, cy] = tile(...P([10, 10], [5, 6]));
    const chapel = addBuilding('chapel', cx, cy, 0, 1); chapel.relics = ['sword', 'chalice']; chapel.era = 4;
    unit('priest', ...P([-6, 12], [0, 12])); unit('templar', ...P([-4, 11], [2, 11])); unit('templar', ...P([-8, 12], [-2, 12]));
    ['templar', 'swordsman', 'swordsman', 'crossbow', 'crossbow', 'priest'].forEach((t, k) => unit(t, ...P([-3 + (k % 3) * 2 - Math.floor(k / 3), 3 + Math.floor(k / 3) * 2.2], [-1 + (k % 3) * 2.2 - Math.floor(k / 3), 1 + Math.floor(k / 3) * 2.4]), { face: 1 }));
    roam('scout', P([-12, -4], [-7, -1]), P([-1, -8], [6, -1]), 0.22, 0);
    for (const [pc, cel, face] of [[[-12, -10], [-5, -12], 1], [[-9, -12], [-2, -13], 1], [[-13, -13], [-6, -14], -1]]) animal('wolf', ...P(pc, cel), face);
    grove(16, -12, 12); grove(0, -15, 12); grove(16, 2); grove(-18, 0, 12); grove(1, 17); grove(-14, 18);
  },
  cam: drift([4, 0]),
};

// ---- Cena 7: o porto (Era V): doca, pesca, frota e desembarque ----
const HARBOR = {
  zoom: 0.95, cel: 0.7, age: [5, 5],
  setup() {
    field(18);
    G.seaGround = new Set();
    // Mar em cima e à esquerda; a costa desce em diagonal, com areia na beira
    for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
      const h = x - y, v = x + y - 2 * MID, i = tileIndex(x, y), edge = 1 - h * 0.5 + Math.sin(h * 0.35) * 1.6;
      if (v > edge + 2.5) continue;
      clear(x, y, 1, 1);
      if (v > edge) G.tile[i] = 2;
      else { G.tile[i] = 1; G.blocked[i] = 1; G.seaGround.add(i); }
    }
    G.stumps = [];
    put('dock', ...tile(...P([2, -2], [0, -2])));
    put('keep', ...tile(...P([9, 11], [1, 5]))); put('market', ...tile(...P([0, 9], [-5, 7]))); put('house', ...tile(...P([14, 6], [6, 5]))); put('house', ...tile(...P([4, 16], [-5, 13]))); put('store', ...tile(...P([-6, 12], [6, 11])));
    trail(P([3, 2], [1, 3]), P([4, 8], [-3, 8]), P([9, 12], [0, 14])); trail(P([4, 8], [-3, 8]), P([-5, 13], [-6, 13]));
    for (const [pc, cel] of [[[-9, -6], [-4, -6]], [[13, -12], [6, -8]], [[-1, -14], [-2, -12]]]) { const [x, y] = tile(...P(pc, cel)); addResource('fish', x, y); }
    const boat = (type, pos, dir, extra, team = 0) => unit(type, ...pos, { dir, ...extra }, team);
    boat('fishboat', P([-8, -5], [-5, -4]), 4, { bs: 'fish', carry: 8, carryType: 'food' });
    boat('fishboat', P([11, -11], [5, -7]), 6, { bs: 'fish', carry: 8, carryType: 'food' });
    roam('galley', P([-12, -12], [-6, -9]), P([2, -10], [3, -10]), 0.12, 0); roam('galley', P([-10, -16], [-5, -13]), P([4, -14], [3, -15]), 0.12, 0.6);
    roam('transport', P([-4, -4], [-2, -4]), P([-13, 1], [-7, -1]), 0.14, 1);
    roam('siegeship', P([8, -18], [3, -5]), P([16, -16], [7, -6]), 0.15, 0);
    roam('fireship', P([-2, -20], [-3, -17]), P([8, -21], [3, -17]), 0.2, 2, 1); boat('galley', P([14, -20], [6, -15]), 6, {}, 1);
    roam('villager', P([3, 3], [1, 3]), P([8, 10], [-2, 10]), 0.35, 0); roam('villager', P([-5, 12], [-4, 12]), P([2, 8], [3, 10]), 0.3, 2);
    ['swordsman', 'swordsman', 'crossbow', 'cavalry'].forEach((t, k) => unit(t, ...P([-10 + k * 1.8, 8 + (k % 2)], [3 + k * 1.3, 4 - k * 0.5]), { face: -1 }));
    grove(17, 14, 12); grove(-14, 17, 12); grove(12, 19);
  },
  cam: drift([5, -1]),
};

// ---- Cena 8: caça e doma (Era III): manadas, caçadores e animais nos cercados ----
const HUNT = {
  zoom: 1.0, cel: 0.74, age: [3, 2],
  setup() {
    field();
    const pen = (type, h, v, animals) => { const [x, y] = tile(h, v); const b = addBuilding(type, x, y, 0, 1); b.pen = animals; };
    pen('corral', ...P([8, 2], [2, 1]), ['tameelephant', 'tamecamel', 'tamebuffalo']);
    pen('fold', ...P([2, 9], [-5, 3]), ['tamesheep', 'tamesheep', 'tamegoat', 'tamegoat', 'tamesheep']);
    pen('beasthouse', ...P([13, 9], [-1, 9]), ['tamebear', 'tamebear']);
    put('house', ...tile(...P([14, -2], [6, 10]))); put('store', ...tile(...P([7, 13], [-7, 11])));
    trail(P([8, 4], [2, 6]), P([2, 3], [0, 0]), P([-3, -1], [-2, -4])); trail(P([8, 4], [2, 6]), P([8, 12], [0, 11]), P([4, 12], [-6, 13]));
    for (const [pc, cel] of [[[-9, -6], [-5, -7]], [[-7, -5], [-3, -6]], [[-10, -3], [-6, -4]], [[-6, -8], [-3, -9]]]) animal('gazelle', ...P(pc, cel), pc[0] < -8 ? 1 : -1);
    animal('elephant', ...P([-12, 8], [3, -10])); animal('elephant', ...P([-9, 10], [6, -8]), -1); animal('bear', ...P([4, -14], [-2, -13]), -1); animal('boar', ...P([-2, 12], [-7, 1]));
    animal('lion', ...P([-16, -10], [-6, -12])); animal('rabbit', ...P([-1, -3], [-4, -1]), -1);
    unit('archer', ...P([-4, -2], [0, -4]), { state: 'attack', face: -1 }); unit('archer', ...P([-3, 0], [1, -2]), { state: 'attack', face: -1 }); unit('villager', ...P([-4, 1], [-1, -1]), { face: -1 });
    roam('warelephant', P([1, -6], [2, -6]), P([13, -9], [7, -3]), 0.16, 0); roam('warcamel', P([-8, 2], [-7, 8]), P([1, 16], [-2, 14]), 0.18, 2); roam('oxcart', P([3, 4], [-1, 2]), P([8, 13], [1, 9]), 0.2, 1);
    roam('villager', P([9, 6], [3, 5]), P([2, 9], [-3, 7]), 0.3, 3); roam('warbear', P([14, 14], [3, 13]), P([6, 18], [7, 14]), 0.25, 0);
    grove(-2, -16, 12); grove(17, -12, 12); grove(-18, 0, 12); grove(-8, 18); grove(19, 3);
  },
  cam: drift([4, 0]),
};

const SCENES = [CASTLE, VILLAGE, SIEGE, TOWN, VILLAGES, RELIC_HUNT, HARBOR, HUNT];
export const SCENE_NAMES = ['Castelo', 'Vila', 'Cerco', 'Cidade', 'Aldeias', 'Baús e relíquias', 'Porto', 'Caça e doma'];

// ---- Ninguém atravessa nada: o menu não roda a lógica do jogo, então quem está parado sai de dentro
// das construções e matas, e quem anda ganha uma rota que dá a volta nelas ----
const BIG = /elephant|camel|oxcart|cavalry|knight|bear|lion|catapult|bombard/;   // corpo largo: folga maior
const roomOf = type => BIG.test(type) ? 0.8 : 0.3;
const floats = type => DEF[type].ship || DEF[type].boat;
function solid(x, y, r) {
  for (const dx of [-r, 0, r]) for (const dy of [-r, 0, r]) {
    const i = Math.floor(x + dx), j = Math.floor(y + dy);
    if (!inBounds(i, j) || G.blocked[tileIndex(i, j)]) return true;
    const o = G.objectAt[tileIndex(i, j)];
    if (o && !o.walkable) return true;
  }
  return false;
}
// Ponto livre mais perto de (x, y)
function freeNear(x, y, r) {
  if (!solid(x, y, r)) return [x, y];
  for (let d = 0.25; d < 8; d += 0.25) for (let k = 0; k < 16; k++) {
    const px = x + Math.cos(k * Math.PI / 8) * d, py = y + Math.sin(k * Math.PI / 8) * d;
    if (!solid(px, py, r)) return [px, py];
  }
  return [x, y];
}
const clearLine = (a, b, r) => {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2);
  for (let k = 0; k <= n; k++) if (solid(a[0] + (b[0] - a[0]) * k / (n || 1), a[1] + (b[1] - a[1]) * k / (n || 1), r)) return false;
  return true;
};
// Caminho de a até b (grade de meia casa, em largura), depois esticado em retas; null se não há
function route(a, b, r) {
  if (clearLine(a, b, r)) return [a, b];
  const W = 96, cell = p => Math.round(p[1] * 2) * W + Math.round(p[0] * 2), pos = c => [(c % W) / 2, Math.floor(c / W) / 2];
  const start = cell(a), goal = cell(b), from = new Map([[start, start]]), queue = [start];
  for (let q = 0; q < queue.length && !from.has(goal); q++) {
    const c = queue[q];
    for (const d of [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1]) {
      const n = c + d, [x, y] = pos(n);
      if (from.has(n) || n < 0 || n >= W * W || (n !== goal && solid(x, y, r))) continue;
      from.set(n, c); queue.push(n);
    }
  }
  if (!from.has(goal)) return null;
  const pts = [b];
  for (let c = from.get(goal); c !== start; c = from.get(c)) pts.push(pos(c));
  pts.push(a); pts.reverse();
  const out = [a];
  for (let i = 0; i < pts.length - 1;) {
    let j = pts.length - 1;
    while (j > i + 1 && !clearLine(pts[i], pts[j], r)) j--;
    out.push(pts[i = j]);
  }
  return out;
}
const lengthOf = pts => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
function keepOut() {
  const moving = new Set([...walkers.filter(w => !w.still).map(w => w.u), ...patrol]);
  for (const e of [...G.units, ...G.fauna, ...G.guards]) {
    if (moving.has(e) || floats(e.type)) continue;
    // trabalhador fica colado na obra ou no recurso: folga menor
    [e.x, e.y] = freeNear(e.x, e.y, e.working ? 0.05 : roomOf(e.type));
  }
  for (const w of walkers) {
    if (w.still || floats(w.u.type)) continue;
    const straight = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);
    for (const r of [roomOf(w.u.type), 0.3, 0.05]) {
      w.pts = route(freeNear(...w.a, r), freeNear(...w.b, r), r);
      if (w.pts) break;
    }
    w.pts ||= [freeNear(...w.a, 0.05)];
    w.len = lengthOf(w.pts);
    if (w.len > straight) w.sp *= straight / w.len;   // rota mais comprida: mesmo passo no chão
  }
}
// Ponto a uma fração s da rota, e o trecho em que ele está
function along(pts, len, s) {
  let left = s * len;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1], q = pts[i], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (left <= d || i === pts.length - 1) { const k = d ? Math.min(1, left / d) : 0; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, q[0] - p[0], q[1] - p[1]]; }
    left -= d;
  }
  return [...pts[0], 1, 0];
}

// Sorteio próprio do menu: a cena de fundo não gasta o Math.random da partida
// (senão mexer no menu muda o sorteio das partidas, inclusive as dos testes)
let menuSeed = crypto.getRandomValues(new Uint32Array(1))[0];
function menuRandom() {
  menuSeed = (menuSeed + 0x6D2B79F5) >>> 0;
  let t = Math.imul(menuSeed ^ (menuSeed >>> 15), 1 | menuSeed);
  t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function ownRandom(fn) {
  const game = Math.random;
  Math.random = menuRandom;
  try { return fn(); } finally { Math.random = game; }
}

// pick: cena escolhida (Debug vitrine); sem ele, sorteia
export function setupTitleScene(pick) { ownRandom(() => setupScene(pick)); }

function setupScene(pick) {
  setMapSize(48);   // a cena de fundo é sempre no mapa pequeno
  let n = pick;
  if (n === undefined) do { n = Math.floor(Math.random() * SCENES.length); } while (n === lastScene && SCENES.length > 1);
  lastScene = n; scene = SCENES[n];
  for (const seed of [7, 19, 31, 43, 58, 71, 86, 97]) if (generateMap(seed, 'normal')) break;
  initFog(false);
  G.title = true;
  G.villages = []; G.guards = []; G.fauna = []; G.relics = null; G.seaGround = null; G.trails = null;
  G.age = scene.age.slice();
  G.units = [];
  patrol = []; walkers = [];
  // A base de baixo (canto do mapa) sai; o resto da cena vai para o meio,
  // onde o mapa é largo (sem o vazio da borda na tela)
  const corner = G.buildings.find(b => b.x !== FAR[0]), far = G.buildings.find(b => b.x === FAR[0]);
  corner.type = 'house'; kill(corner);
  far.type = 'camp'; far.team = 1;
  scene.setup();
  keepOut();
  buildGround();
  t0 = 0;
  // Celular deitado: o mesmo enquadramento do computador reduzido (um pouco mais perto que 1280 px, para não mostrar o canto fora do mapa)
  cam.zoom = phoneLying.matches ? scene.zoom * view.w / 1050 : narrow() && scene.cel || scene.zoom * (view.w < 700 ? 0.78 : 1);
  tickScene(0);
}

// A cada quadro: tempo (bandeiras, fogo), batedores e câmera
export function updateTitle(dt) { ownRandom(() => tickScene(dt)); }

function tickScene(dt) {
  t0 += dt;
  G.time += dt;
  G.effects = [];
  scene.tick?.(t0);
  for (const w of walkers) {
    const u = w.u;
    if (w.still) {   // parado lutando: ciclo de tiro
      u.cooldown = (u.cooldown || 0) - dt; if (u.cooldown < 0) { u.cooldown = w.siege ? 3 : 1.6; u.attackAnim = 0.3; }
      if (u.attackAnim > 0) u.attackAnim = Math.max(0, u.attackAnim - dt);
      continue;
    }
    const ang = t0 * w.sp + w.ph, s = 0.5 + 0.5 * Math.sin(ang);
    let dir = [w.b[0] - w.a[0], w.b[1] - w.a[1]];
    if (w.pts) { const p = along(w.pts, w.len, s); u.x = p[0]; u.y = p[1]; dir = [p[2], p[3]]; }
    else { u.x = w.a[0] + dir[0] * s; u.y = w.a[1] + dir[1] * s; }
    const d = dir[0] - dir[1];
    u.face = Math.cos(ang) * (Math.abs(d) < 0.01 ? 1 : d) > 0 ? 1 : -1;
    u.walking = true;
    if (DEF[u.type].ship || DEF[u.type].boat) {   // barco: o casco aponta para onde navega (16 direções, na tela)
      const k = Math.sign(Math.cos(ang)), dx = (w.b[0] - w.a[0]) * k, dy = (w.b[1] - w.a[1]) * k;
      u.dir = Math.round(Math.atan2((dx + dy) * 16, (dx - dy) * 32) / (Math.PI / 8)) & 15;
    }
  }
  // Câmera: passeia devagar pela cena. No computador o menu fica à esquerda: a cena vai para a direita.
  const [cx, cy] = scene.cam(t0);
  const side = view.w >= 800 || phoneLying.matches;
  cam.x = (cx - cy) * 32 - (side ? view.w * (phoneLying.matches ? 0.16 : 0.2) / cam.zoom : 0);
  cam.y = (cx + cy) * 16 + (side ? 0 : 40 / cam.zoom);
}
