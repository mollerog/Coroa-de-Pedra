// =====================================================================
// TESTE AUTOMÁTICO DA BATALHA (Debug inimigo pronto): repete a mesma
// batalha várias vezes, desligando uma coisa por vez, para achar o que
// pesa no aparelho. Cada trecho tem a mesma semente, o mesmo mapa e o
// mesmo número de quadros com passo fixo de jogo: o que acontece na tela
// é igual nos trechos, só o tempo que leva muda. Não salva nada.
// =====================================================================
import { G, app, cam, view, canWalk, tileIndex, inBounds } from './state.js';
import { addUnit } from './entities.js';
import { moveUnits } from './movement.js';
import { clearCache, cachePerf, cacheStats } from './render/cache.js';
import { style } from './render/draw.js';
import { showMeter, finish, screenInfo } from './medidor.js';
import { VERSION } from './version.js';

export const battle = { run: null, warm: 60, frames: 300, presim: 15, step: 0.05 };
const MAP = 'M-J-837882', ZOOM = 0.65;
const ARMY = ['soldier', 'archer', 'cavalry', 'swordsman', 'crossbow', 'skirmisher', 'horsearcher', 'lancer', 'catapult', 'champion'];
export const STEPS = [
  ['tudo ligado', {}],
  ['bonecos viram quadrados', { boxUnits: true }],
  ['sem limite de tempo para guardar imagens', { rebuild: Infinity }],
  ['três vezes mais memória para imagens', { budget: 3 }],
  ['sem sombras', { noShadows: true }],
  ['nitidez menor (densidade 1)', { dpr: 1 }],
  ['sem tiros e efeitos', { noEffects: true }],
  ['sem bonecos na tela', { noUnits: true }],
  ['tudo ligado, de novo', {}],
];
const BASE = { budget: cachePerf.budget, rebuild: cachePerf.rebuild };
let game = null, realRandom = null;
export const initBattleTest = hooks => { game = hooks; };   // startGame e updateGame, do main.js

function seedRandom(a) {
  realRandom ||= Math.random;
  Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function apply(o) {
  style.boxUnits = !!o.boxUnits; style.noUnits = !!o.noUnits; style.noEffects = !!o.noEffects; style.shadows = !o.noShadows;
  cachePerf.rebuild = o.rebuild || BASE.rebuild;
  cachePerf.budget = BASE.budget * (o.budget || 1);
  view.fixDpr = o.dpr || 0;
  view.dpr = o.dpr || Math.min(2, devicePixelRatio || 1);
  const c = document.getElementById('game');
  c.width = view.w * view.dpr; c.height = view.h * view.dpr;
}
// cobre a tela para um toque sem querer não mandar tropa nem mudar a batalha; só o Cancelar responde
function label(text) {
  let el = document.getElementById('testeTela');
  if (!text) return el?.remove();
  if (!el) {
    el = document.createElement('div'); el.id = 'testeTela';
    el.innerHTML = '<div><span></span><button>Cancelar</button></div>';
    el.querySelector('button').onclick = () => { leaveBattleTest(); app.paused = true; };
    document.getElementById('app').appendChild(el);
  }
  el.querySelector('span').textContent = text;
}
// sai do teste e devolve tudo ao normal (também ao voltar ao menu no meio)
export function leaveBattleTest() {
  const run = battle.run;
  if (!run) return;
  battle.run = null;
  if (realRandom) Math.random = realRandom;
  realRandom = null;
  run.lock?.release().catch(() => {});
  apply({});
  clearCache();
  label(null);
}

// o seu exército nasce do lado de fora da cidade inimiga e vai atacando a Base dele
function stage() {
  const camp = G.buildings.find(b => b.team === 1 && b.type === 'camp'), home = G.buildings.find(b => b.team === 0);
  const city = Math.max(...G.buildings.filter(b => b.team === 1).map(b => Math.hypot(b.x - camp.x, b.y - camp.y)));
  const d = Math.hypot(home.x - camp.x, home.y - camp.y), far = Math.min(d - 4, city + 5);
  const cx = Math.round(camp.x + (home.x - camp.x) / d * far), cy = Math.round(camp.y + (home.y - camp.y) / d * far);
  const n = G.units.filter(u => u.team === 1).length, army = [];
  for (let r = 0; r < 30 && army.length < n; r++)
    for (let y = cy - r; y <= cy + r && army.length < n; y++) for (let x = cx - r; x <= cx + r && army.length < n; x++)
      if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) === r && inBounds(x, y) && canWalk(tileIndex(x, y), 0))
        army.push(addUnit(ARMY[army.length % ARMY.length], x + 0.5, y + 0.5, 0));
  battle.run.goal = [camp.x + 1, camp.y + 1];
  advance(army);
  for (let t = 0; t < battle.presim; t += battle.step) game.updateGame(battle.step);
  const mine = G.units.filter(u => u.team === 0 && ARMY.includes(u.type));
  const avg = k => mine.reduce((s, u) => s + u[k], 0) / (mine.length || 1);
  battle.run.cam = mine.length ? [avg('x'), avg('y')] : [cx, cy];
}
function advance(list) {
  moveUnits(list, ...battle.run.goal);
  for (const u of list) if (u.state === 'move' && u.goal) u.amove = u.goal;   // anda lutando
}
function center() {
  const [x, y] = battle.run.cam;
  cam.zoom = ZOOM; cam.x = (x - y) * 32; cam.y = (x + y) * 16;
}

function nextStep() {
  const run = battle.run, i = run.rows.length;
  if (i === STEPS.length) {
    const text = table(run.rows);
    leaveBattleTest();
    app.paused = true;
    showMeter(true);
    return finish(text);
  }
  const [name, o] = STEPS[i];
  apply(o);
  seedRandom(12345);
  app.mapCode = MAP;
  game.startGame('pronto');
  G.probe = null;   // não mistura com o relatório da sua partida
  clearCache();
  stage();
  center();
  Object.assign(run, { n: 0, prev: null, data: [], builds: 0, direct: 0 });
  label(`Teste ${i + 1} de ${STEPS.length}: ${name}. Não toque na tela.`);
}

export function startBattleTest() {
  leaveBattleTest();
  const run = battle.run = { rows: [] };
  // a tela não pode apagar no meio: são alguns minutos sem toque
  navigator.wakeLock?.request('screen').then(l => { if (battle.run === run) run.lock = l; else l.release(); }).catch(() => {});
  nextStep();
}

// chamado pelo laço do jogo depois de cada quadro: o intervalo de agora mostra o trabalho do quadro anterior
export function battleFrame(gap, logic, draw, ui) {
  const run = battle.run;
  if (!run || gap > 2000) return;   // gap enorme: montou a cena ou saiu do app
  center();
  if (++run.n % 100 === 0) advance(G.units.filter(u => u.team === 0 && u.state === 'idle' && ARMY.includes(u.type)));
  if (run.n === battle.warm) { run.builds = cacheStats.builds; run.direct = cacheStats.direct; }
  if (run.n > battle.warm && run.prev) run.data.push({ gap, ...run.prev });
  run.prev = { logic, draw, ui };
  if (run.data.length < battle.frames) return;
  run.rows.push([STEPS[run.rows.length][0], stats(run)]);
  nextStep();
}

const sum = a => a.reduce((s, v) => s + v, 0);
function stats({ data, builds, direct }) {
  const gaps = data.map(d => d.gap).sort((a, b) => a - b), ms = sum(gaps), secs = ms / 1000, avg = k => sum(data.map(d => d[k])) / data.length;
  return { fps: data.length / secs, p50: gaps[gaps.length >> 1], p95: gaps[Math.floor(gaps.length * 0.95)],
    logic: avg('logic'), draw: avg('draw'), rest: Math.max(0, ms / data.length - avg('logic') - avg('draw') - avg('ui')),
    stalls: gaps.filter(v => v > 100).length * 60 / secs, builds: (cacheStats.builds - builds) / secs, direct: (cacheStats.direct - direct) / secs,
    units: G.units.length };
}
const table = rows => [
  `COROA DE PEDRA ${VERSION} · teste automático da batalha · mapa ${MAP}`,
  screenInfo(),
  ...rows.flatMap(([name, s]) => [
    '',
    name.toUpperCase(),
    `${s.fps.toFixed(1)} q/s · típico ${Math.round(s.p50)} ms · 95% ${Math.round(s.p95)} ms · ${Math.round(s.stalls)} travadas/min`,
    `ms: regras ${s.logic.toFixed(1)} · desenho ${s.draw.toFixed(1)} · depois do desenho ${s.rest.toFixed(1)}`,
    `imagens/s: ${Math.round(s.builds)} guardadas, ${Math.round(s.direct)} sem guardar · ${s.units} unidades`,
  ]),
].join('\n');
