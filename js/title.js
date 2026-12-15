// =====================================================================
// CENA DA TELA DE INÍCIO
// Uma "maquete" montada com os desenhos do próprio jogo: o seu castelo
// (Era V) no meio do mapa, o exército em formação, aldeões trabalhando e, lá no
// fundo, a fortaleza vermelha. A câmera desliza devagar entre os dois.
// Nada disso é uma partida: a lógica do jogo não roda aqui.
// Há várias cenas (castelo, vila, cerco, cidade); cada abertura do menu sorteia
// uma, sem repetir a anterior.
// =====================================================================
import { G, cam, view, tileIndex, inBounds } from './state.js';
import { generateMap } from './map.js';
import { DEF, setMapSize } from './config.js';
import { addBuilding, addUnit, removeResource, kill } from './entities.js';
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

const SCENES = [CASTLE, VILLAGE, SIEGE, TOWN];

export function setupTitleScene() {
  setMapSize(48);   // a cena de fundo é sempre no mapa pequeno
  let n; do { n = Math.floor(Math.random() * SCENES.length); } while (n === lastScene && SCENES.length > 1);
  lastScene = n; scene = SCENES[n];
  for (const seed of [7, 19, 31, 43, 58, 71, 86, 97]) if (generateMap(seed, 'normal')) break;
  initFog(false);
  G.title = true;
  G.age = scene.age.slice();
  G.units = [];
  patrol = []; walkers = [];
  // A base de baixo (canto do mapa) sai; o resto da cena vai para o meio,
  // onde o mapa é largo (sem o vazio da borda na tela)
  const corner = G.buildings.find(b => b.x !== FAR[0]), far = G.buildings.find(b => b.x === FAR[0]);
  corner.type = 'house'; kill(corner);
  far.type = 'camp'; far.team = 1;
  scene.setup();
  buildGround();
  t0 = 0;
  cam.zoom = scene.zoom * (view.w < 700 ? 0.78 : 1);
  updateTitle(0);
}

// A cada quadro: tempo (bandeiras, fogo), batedores e câmera
export function updateTitle(dt) {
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
    u.x = w.a[0] + (w.b[0] - w.a[0]) * s; u.y = w.a[1] + (w.b[1] - w.a[1]) * s;
    const d = (w.b[0] - w.b[1]) - (w.a[0] - w.a[1]);
    u.face = Math.cos(ang) * (Math.abs(d) < 0.01 ? 1 : d) > 0 ? 1 : -1;
    u.walking = true;
  }
  // Câmera: passeia devagar pela cena. No computador o menu fica à esquerda: a cena vai para a direita.
  const [cx, cy] = scene.cam(t0);
  const shift = view.w >= 800 ? view.w * 0.2 / cam.zoom : 0;
  cam.x = (cx - cy) * 32 - shift;
  cam.y = (cx + cy) * 16 + (view.w < 800 ? 40 / cam.zoom : 0);
}
