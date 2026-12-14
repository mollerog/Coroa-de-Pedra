// =====================================================================
// CENA DE REFERÊNCIA (ferramenta de arte — não faz parte do jogo)
// Monta sempre o MESMO cenário, sem nada aleatório, para comparar o
// visual e o desempenho antes/depois de cada etapa do plano de arte.
// Usado por tools/arte/linha-de-base.cjs; também funciona no console:
//   const c = await import('./tools/arte/cena.js'); c.montarCena(); c.olhar('eras', 0.6)
// A lógica do jogo fica parada (app.running = false): só o desenho roda.
// =====================================================================
import { G, cam, app, tileIndex, inBounds, seededRandom } from '../../js/state.js';
import { BUILDINGS, MAP_SIZE as N, setMapSize } from '../../js/config.js';
import { generateMap } from '../../js/map.js';
import { addBuilding, addResource, addUnit } from '../../js/entities.js';
import { initFog } from '../../js/fog.js';
import { buildGround } from '../../js/render/ground.js';
import { redrawMinimapBase } from '../../js/render/minimap.js';
import { hideOverlay, refreshActions, updateUI } from '../../js/ui.js';

const SEMENTE = 7;            // só define o tom da grama (G.shade); o resto é fixo
export const TEMPO = 12.3;    // G.time fixo: bandeiras, passos e ferramentas sempre na mesma pose
const UNIT_TYPES = ['villager', 'soldier', 'archer', 'cavalry', 'healer', 'arquebus', 'catapult', 'bombard'];

// Vistas (centro no mundo) usadas nas capturas
export const VISTAS = {
  geral:      { x: 24, y: 24 },
  eras:       { x: 17, y: 17.5 },
  natureza:   { x: 37, y: 12 },
  construcoes:{ x: 34, y: 30 },   // recalculado ao montar a cena
  unidades:   { x: 9.5, y: 40 },
};

export function olhar(nome, zoom) {
  const v = VISTAS[nome];
  cam.zoom = zoom;
  cam.x = (v.x - v.y) * 32;
  cam.y = (v.x + v.y) * 16;
}

function limparMapa() {
  G.tile.fill(0); G.blocked.fill(0); G.objectAt.fill(null);
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = [];
}

function lago(cx, cy, r, rnd) {
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const a = Math.atan2(y - cy, x - cx), rr = r + Math.sin(a * 3) * 0.8 + Math.cos(a * 5) * 0.5;
    if (Math.hypot(x - cx, y - cy) < rr) { const i = tileIndex(x, y); G.tile[i] = 1; G.blocked[i] = 1; }
  }
  // areia em volta (mesma regra do gerador de mapa)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = tileIndex(x, y);
    if (G.tile[i]) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => inBounds(x + dx, y + dy) && G.tile[tileIndex(x + dx, y + dy)] === 1)) G.tile[i] = 2;
  }
}
const livre = (x, y, s = 1) => {
  for (let j = y; j < y + s; j++) for (let i = x; i < x + s; i++)
    if (!inBounds(i, j) || G.blocked[tileIndex(i, j)] || G.objectAt[tileIndex(i, j)]) return false;
  return true;
};
function recurso(type, x, y, amount) {
  if (!livre(x, y)) return null;
  const r = addResource(type, x, y);
  if (amount != null) r.amount = amount;
  return r;
}
function predio(type, x, y, team = 0, extra = {}) {
  const b = addBuilding(type, x, y, team, 1);
  Object.assign(b, extra);
  if (extra.progress != null) b.hp = b.maxHp * Math.max(0.1, extra.progress);
  return b;
}
function unidade(type, x, y, team, extra = {}) {
  const u = addUnit(type, x, y, team);
  u.thinkTimer = 0;
  Object.assign(u, extra);
  return u;
}

// --- Distritos -------------------------------------------------------
// Base nas 5 eras, lado a lado na tela (diagonal x+, y- = horizontal)
function distritoEras() {
  [[4, 26], [9, 21], [14, 16], [19, 11], [24, 6]].forEach(([x, y], k) => predio('keep', x, y, 0, { era: k + 1 }));
}

// Lago com areia, floresta, ouro e frutas em vários níveis de coleta
function distritoNatureza() {
  const rnd = seededRandom(4242);
  lago(40, 14, 4.3, rnd);
  for (let y = 1; y <= 7; y++) for (let x = 30; x <= 46; x++) if (rnd() < 0.75) recurso('tree', x, y);
  for (let y = 8; y <= 22; y++) for (let x = 29; x <= 35; x++) if (rnd() < 0.1) recurso('tree', x, y);
  [[31, 12, 400], [32, 12, 400], [31, 13, 250], [32, 13, 120], [33, 13, 40]].forEach(([x, y, a]) => recurso('gold', x, y, a));
  [[33, 18, 150], [34, 18, 150], [33, 19, 100], [35, 19, 50], [34, 20, 20]].forEach(([x, y, a]) => recurso('berry', x, y, a));
  unidade('villager', 37.5, 8.6, 0, { working: true, face: -1 });
  unidade('villager', 35.4, 8.4, 0, { working: true, face: 1 });
  unidade('villager', 36.2, 10.4, 0, { carry: 10, carryType: 'wood', walking: true, face: 1 });
  unidade('villager', 33.9, 12.6, 0, { working: true, face: -1 });
  unidade('villager', 34.1, 14.2, 0, { carry: 10, carryType: 'gold', walking: true, face: -1 });
  unidade('villager', 35.9, 18.6, 0, { working: true, face: -1 });
}

// Todas as construções: azul, algumas vermelhas, obras e muralhas
function distritoConstrucoes() {
  const lista = [
    ['house', 0], ['store', 0], ['barracks', 0], ['stable', 0], ['blacksmith', 0], ['chapel', 0], ['siege', 0],
    ['tower', 0], ['stonetower', 0], ['farm', 0], ['farm', 0, { amount: 110 }],
    ['house', 0, { progress: 0.35 }], ['barracks', 0, { progress: 0.75 }], ['farm', 0, { progress: 0.5 }],
    ['camp', 1, { era: 4 }], ['barracks', 1], ['house', 1], ['chapel', 1], ['tower', 1], ['stonetower', 1],
  ];
  let x = 22, y = 24, alto = 0;
  for (const [type, team, extra] of lista) {
    const s = BUILDINGS[type].size;
    if (x + s > 46) { x = 22; y += alto + 1; alto = 0; }
    predio(type, x, y, team, extra || {});
    x += s + 1; alto = Math.max(alto, s);
  }
  y += alto + 1;
  // paliçada com portão e um canto; muralha de pedra com portão e uma peça em obra
  for (let k = 22; k <= 30; k++) predio(k === 26 ? 'gate' : 'palisade', k, y);
  for (let j = y + 1; j <= y + 2; j++) predio('palisade', 30, j);
  for (let k = 32; k <= 42; k++) predio(k === 37 ? 'gate' : 'wall', k, y, 0, k === 41 ? { progress: 0.5 } : {});
  for (let j = y + 1; j <= y + 2; j++) predio('wall', 32, j);
  VISTAS.construcoes = { x: 34, y: (24 + y + 2) / 2 };   // centro do distrito
}

// Exércitos dos dois times, parados, andando e lutando, com efeitos no ar
function distritoUnidades() {
  UNIT_TYPES.forEach((type, k) => {
    const s = (k - 3.5) * 1.1;
    unidade(type, 7 + s, 43 - s, 0, { face: 1 });
    unidade(type, 11.5 + s, 35.5 - s, 1, { face: -1 });
    if (k < 6) unidade(type, 6 + s + 1.4, 44 - s + 1.4 - 0.2, 0, { walking: true, face: k % 2 ? 1 : -1 });
  });
  const ferido = G.units.find(u => u.type === 'soldier' && u.team === 1);
  ferido.hp = ferido.maxHp * 0.4;
  const golpe = G.units.find(u => u.type === 'cavalry' && u.team === 1);
  golpe.hitFlash = 0.1;
  G.selection = G.units.filter(u => u.team === 0 && (u.type === 'archer' || u.type === 'soldier') && !u.walking);
  // efeitos congelados no meio do caminho
  const fx = (o, k = 0.5) => G.effects.push({ t: o.duration * k, ...o });
  fx({ kind: 'arrow', x0: 9, y0: 41, x1: 12.5, y1: 37.5, height: 12, duration: 0.3 });
  fx({ kind: 'arrow', x0: 12.4, y0: 38.4, x1: 9.2, y1: 41.6, height: 12, duration: 0.3 }, 0.35);
  fx({ kind: 'rock', x0: 9.8, y0: 39.6, x1: 15, y1: 34, duration: 0.8 }, 0.45);
  fx({ kind: 'ball', x0: 10.8, y0: 38.6, x1: 15.5, y1: 34.5, duration: 0.35 }, 0.4);
  fx({ kind: 'smoke', x: 11.2, y: 38.2, duration: 0.9 }, 0.3);
  fx({ kind: 'tracer', x0: 8.5, y0: 39.6, x1: 12.6, y1: 35.5, duration: 0.12 });
  fx({ kind: 'dust', x: 15.6, y: 33.8, duration: 0.6 }, 0.3);
  fx({ kind: 'heal', x: 6.8, y: 42.2, duration: 0.9 }, 0.3);
  fx({ kind: 'marker', x: 11, y: 44, duration: 0.5, color: '#fff' }, 0.2);
}

// Multidão extra para medir desempenho com muitas unidades andando
export function adicionarMultidao(n = 160) {
  const rnd = seededRandom(99);
  for (let k = 0; k < n; k++) {
    const team = k % 2, type = UNIT_TYPES[k % 6];
    unidade(type, 3 + rnd() * 16, 31 + rnd() * 15, team, { walking: true, face: rnd() < 0.5 ? -1 : 1 });
  }
}

export function montarCena({ nevoa = false } = {}) {
  setMapSize(48);
  generateMap(SEMENTE, 'normal');
  limparMapa();
  G.title = false;
  G.age = [3, 3];
  distritoEras();
  distritoNatureza();
  distritoConstrucoes();
  distritoUnidades();
  G.time = TEMPO;
  initFog(nevoa);
  buildGround();
  redrawMinimapBase();
  app.running = false; app.paused = false; app.selectMode = false;
  hideOverlay();
  refreshActions();
  updateUI();
  olhar('geral', 0.6);
  return {
    unidades: G.units.length, construcoes: G.buildings.length, recursos: G.resources.length, efeitos: G.effects.length,
  };
}
