// =====================================================================
// CENA DE ESTRESSE (Debug desempenho): os dois lados com o máximo de unidades
// do mapa, lutando sem parar, com todas as egípcias. Quem morre volta, para a
// carga ficar igual do começo ao fim, e o sorteio tem semente fixa: a mesma
// cena serve para comparar antes e depois de uma mudança.
// =====================================================================
import { G, cam, app, view, prefs } from './state.js';
import { MAP_SIZE, MAX_POP, setMapSize } from './config.js';
import { generateMap } from './map.js';
import { addUnit } from './entities.js';
import { initIntel } from './intel.js';
import { initFog } from './fog.js';
import { moveUnits } from './movement.js';
import { buildGround } from './render/ground.js';
import { redrawMinimapBase } from './render/minimap.js';
import { clearCache } from './render/cache.js';
import { clearEgyptCache, egyptPerf } from './render/egypt-art.js';
import { style } from './render/draw.js';
import { VERSION } from './version.js';
import { registerEgypt, egyptUnits, COMMONS, NOVAS } from './egito.js';
import { tickPowers } from './poderes.js';
import { startRun, finish, screenInfo } from './medidor.js';
import { refreshActions, updateUI, hideOverlay } from './ui.js';

export const bench = { size: 96 };   // 48, 96 ou 192: 70, 120 ou 200 unidades por lado
const MEDIEVAL = ['soldier', 'archer', 'cavalry', 'swordsman', 'crossbow', 'lancer', 'horsearcher', 'arquebus', 'champion', 'royalknight', 'catapult', 'bombard'];

// quem entra em cada lado: uma de cada egípcia, o resto alternando egípcias comuns e medievais
function roster(n) {
  if (opt.noUnits) return [];
  if (opt.noEgypt) return Array.from({ length: n }, (_, i) => MEDIEVAL[i % MEDIEVAL.length]);
  const list = egyptUnits().slice(0, n), extra = [...COMMONS, ...NOVAS];
  for (let i = 0; list.length < n; i++) list.push(i % 2 ? extra[(i >> 1) % extra.length] : MEDIEVAL[(i >> 1) % MEDIEVAL.length]);
  return list;
}

// sorteio com semente enquanto a cena estiver aberta
let realRandom = null;
function seedRandom(a) {
  realRandom ||= Math.random;
  Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function leaveBench() {
  if (realRandom) Math.random = realRandom; realRandom = null;
  if (seq) endSequence();
}

// ---------- teste completo: a mesma batalha várias vezes, desligando uma coisa por vez ----------
export const sequence = { warmup: 8, length: 35 };   // segundos de cada trecho
const STEPS = [
  ['tudo ligado', {}],
  ['sem auras', { noAura: true }],
  ['sem tropas egípcias', { noEgypt: true }],
  ['sem sombras', { noShadows: true }],
  ['nitidez menor (densidade 1)', { dpr: 1 }],
  ['cache egípcio sem limite', { noLimit: true }],
  ['só o mapa, sem tropas', { noUnits: true }],
  ['tudo ligado, de novo', {}],
];
let opt = {}, seq = null;

function apply(o) {
  opt = o;
  egyptPerf.aura = !o.noAura;
  egyptPerf.limit = o.noLimit ? Infinity : 20e6;
  style.shadows = !o.noShadows;
  view.fixDpr = o.dpr || 0;
  view.dpr = o.dpr || Math.min(2, devicePixelRatio || 1);
  const c = document.getElementById('game');
  c.width = view.w * view.dpr; c.height = view.h * view.dpr;
}
function endSequence() { seq.lock?.release().catch(() => {}); seq = null; apply({}); }

const table = rows => [
  `COROA DE PEDRA ${VERSION} · teste completo · ${MAX_POP * 2} unidades`,
  screenInfo(),
  ...rows.flatMap(([name, s]) => [
    '',
    name.toUpperCase(),
    `${s.fps.toFixed(1)} q/s · típico ${Math.round(s.p50)} ms · 95% ${Math.round(s.p95)} ms`,
    `lógica ${s.logic.toFixed(1)} · desenho ${s.draw.toFixed(1)} ms · por minuto: ${Math.round(s.stalls)} travadas, ${Math.round(s.drops)} descartes`,
  ]),
].join('\n');

function nextStep() {
  const i = seq.rows.length;
  if (i === STEPS.length) {
    const text = table(seq.rows);
    app.paused = true;
    endSequence();
    return finish(text);
  }
  const [name, o] = STEPS[i];
  apply(o);
  montarEstresse({ ...sequence, label: `trecho ${i + 1} de ${STEPS.length}: ${name}`, done: s => { seq.rows.push([name, s]); nextStep(); } });
}

export function startSequence() {
  leaveBench();
  const mine = seq = { rows: [] };
  // a tela não pode apagar no meio: o teste leva 5 minutos sem toque
  navigator.wakeLock?.request('screen').then(l => { if (seq === mine) mine.lock = l; else l.release(); }).catch(() => {});
  nextStep();
}

// lugar da vaga i no lado dela: fileiras de 24, frente a frente, em volta do centro
function spot(team, i) {
  const C = MAP_SIZE >> 1, side = team ? 1 : -1, col = i % 24, row = i / 24 | 0;
  const u = side * (3 + row * 1.2), v = (col - 11.5) * 0.9;
  return [C + u + v + 0.5, C - u + v + 0.5];
}
function fill(slot, team, i) {
  const u = addUnit(slot.type, ...spot(team, i), team);
  u.face = team ? -1 : 1;
  slot.unit = u;
}

export function montarEstresse(step) {
  seedRandom(12345);
  setMapSize(bench.size);
  generateMap(7, 'desempenho');
  registerEgypt();
  G.tile = G.tile.slice().fill(0);
  G.blocked.fill(0); G.objectAt.fill(null);
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.stumps = []; G.fauna = []; G.guards = []; G.relics = null; G.villages = [];
  G.desertGround = G.seaGround = G.lane = null;
  G.title = false; G.over = false;
  G.egypt = { bench: true, size: bench.size, won: true, storms: [], props: [], think: 0 };
  G.age = [4, 4];
  G.ai.thinkTimer = 1e12;
  initIntel();
  G.aiVis = G.aiVis0 = null;
  const list = roster(MAX_POP);
  G.egypt.slots = [0, 1].map(team => list.map((type, i) => { const s = { type }; fill(s, team, i); return s; }));
  initFog(false);
  clearCache(); clearEgyptCache();
  buildGround();
  redrawMinimapBase();
  app.running = true; app.paused = false; app.frozen = false; app.selectMode = false; app.speed = 1;
  cam.zoom = 0.5;
  center();
  hideOverlay();
  refreshActions();
  updateUI();
  startRun(step);
}

function center() {
  const C = MAP_SIZE >> 1;
  cam.x = 0; cam.y = C * 32;
}

export function tickBench(dt) {
  tickPowers(dt);
  center();   // câmera presa: a medição não depende de onde o dedo passou
  G.egypt.slots.forEach((slots, team) => slots.forEach((s, i) => { if (s.unit.dead) fill(s, team, i); }));   // morreu, volta na hora
  if ((G.egypt.think -= dt) > 0) return;
  G.egypt.think = 1;
  const C = MAP_SIZE >> 1;
  G.egypt.slots.forEach(slots => {
    const idle = slots.map(s => s.unit).filter(u => u.state === 'idle');
    if (!idle.length) return;
    moveUnits(idle, C, C);
    for (const u of idle) if (u.state === 'move' && u.goal) u.amove = u.goal;   // anda lutando
  });
}
