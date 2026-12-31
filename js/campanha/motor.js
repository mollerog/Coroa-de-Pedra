// =====================================================================
// CAMPANHA: regras da missão em andamento (G.mission vai no save).
// O Vermelho não tem economia nem IA própria: só guardas e incursões
// marcadas por tempo. A vitória e a derrota são as de sempre (kill em
// entities.js: cai o acampamento ou cai a Base).
// =====================================================================
import { G, app, prefs, tileIndex } from '../state.js';
import { initIntel, updateIntel, useSide } from '../intel.js';
import { initFog } from '../fog.js';
import { initFish, freeWater, waterBodies, launchTile, dockProblem } from '../pesca.js';
import { attackWithShips } from '../navio.js';
import { showEndScreen } from '../ui.js';
import { MAP_SIZE } from '../config.js';
import { addVillage } from '../aldeias.js';
import { addUnit, removeResource, moveBuilding } from '../entities.js';
import { spawnTileNear, placeProblem } from '../buildings.js';
import { moveUnits } from '../movement.js';
import { sfx } from '../audio.js';
import { montarMapa } from './mapa.js';
import { MISSOES } from './indice.js';
import { camp, keep, vencida } from './regras.js';

export const missao = () => G && G.mission ? MISSOES[G.mission.id] : null;
const porto = () => G.buildings.find(b => b.team === 0 && b.type === 'dock' && !b.dead);

export function montarMissao(id, level) {
  const m = MISSOES[id], d = m.dificuldade[level];
  montarMapa(m, level);
  initFish();
  G.villages = [];
  if (m.aldeia) addVillage(...m.aldeia, 'mata');
  G.mission = { id, rev: m.rev, maxAge: m.eraMax, feito: {}, falas: [], ondas: [], acc: 0 };
  initIntel();
  initFog(true);
  // guardas do acampamento: parados em volta dele, do lado do rio
  const c = camp();
  let k = 0;
  for (const [type, n] of Object.entries(d.guardas)) for (let i = 0; i < n; i++, k++) {
    const x = c.x - 2 + (k % 4) * 2, y = c.y - 2 - Math.floor(k / 4);
    const free = !G.blocked[tileIndex(x, y)];
    const [sx, sy] = free ? [x, y] : spawnTileNear(c);
    addUnit(type, sx + 0.5, sy + 0.5, 1);
  }
  // outros guardas parados em lugares da missão (ex.: o armazém da carga)
  const postos = (m.postos || []).map(([x, y, tropa]) => {
    const ids = [];
    let j = 0;
    for (const [type, n] of Object.entries(tropa)) for (let i = 0; i < n; i++, j++) ids.push(addUnit(type, x + (j % 3) + 0.5, y + Math.floor(j / 3) + 0.5, 1).id);
    return ids;
  });
  if (postos.length) G.mission.postos = postos;
  knowsBase();
  falar('inicio');
}

// O Vermelho sabe onde fica a sua Base: é para lá que as incursões vão
function knowsBase() {
  const k = keep();
  if (k) G.ai.intel.base = { x: k.x + 2, y: k.y + 2 };
}

// Save antigo: tira as árvores que o mapa da missão deixou de ter (as das pontes)
export function acertarMapa() {
  const m = missao();
  for (const r of G.resources.filter(r => r.type === 'tree' && m.mapa[r.y]?.[r.x]?.toUpperCase() !== 'T')) removeResource(r);
  G.stumps = [];   // sem toco em cima da ponte
  acertarPorto(m);
}

// Save antigo: a missão punha o Porto em terra, sem água, e o barco não voltava. Leva o mesmo prédio para a beira.
function acertarPorto(m) {
  for (const b of G.buildings.filter(b => b.team === 0 && b.type === 'dock' && dockProblem(b.x, b.y, b.size))) {
    const destino = (m.construcoes || []).find(c => c[0] === 'dock');
    if (!destino) continue;
    const [, dx, dy] = destino;
    let melhor = null, md = 1e9;
    const todos = G.buildings; G.buildings = todos.filter(o => o !== b);   // ele não conta no limite de Portos
    for (let y = dy - 8; y <= dy + 8; y++) for (let x = dx - 8; x <= dx + 8; x++) {
      const d = Math.hypot(x - dx, y - dy);
      if (d < md && !placeProblem('dock', x, y, 0, true)) { md = d; melhor = [x, y]; }
    }
    G.buildings = todos;
    if (!melhor) continue;
    moveBuilding(b, ...melhor);
    for (const u of G.units) if (u.x >= b.x && u.x < b.x + b.size && u.y >= b.y && u.y < b.y + b.size) {
      const [sx, sy] = spawnTileNear(b); u.x = sx + 0.5; u.y = sy + 0.5; u.path = null;
    }
  }
}

export function falar(id) {
  if (G.mission.feito['fala_' + id]) return;
  G.mission.feito['fala_' + id] = true;
  G.mission.falas.push(id);
}
export function proximaFala() { if (G.mission) G.mission.falas.shift(); }

// Galés inimigas: nascem na mesma água do porto, longe dele, e vão queimá-lo
function galesInimigas(n) {
  const dock = porto(), saida = n && dock && launchTile(dock);
  if (!saida) return [];
  const w = waterBodies(), N = MAP_SIZE, agua = w.label[saida[1] * N + saida[0]], longe = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.hypot(x - dock.x, y - dock.y);
    if (d > 34 && d < 46 && freeWater(x, y) && w.label[y * N + x] === agua) longe.push([x, y]);
  }
  const list = [];
  for (let k = 0; k < n && longe.length; k++) {
    const [x, y] = longe[(k * 7) % longe.length];
    list.push(addUnit('galley', x + 0.5, y + 0.5, 1));
  }
  attackWithShips(list, dock);
  return list;
}

function incursao(i) {
  const m = missao(), c = camp();
  if (!c) return;
  const list = [];
  for (const [type, n] of Object.entries(m.dificuldade[G.ai.level].incursao[i])) for (let k = 0; k < n; k++) {
    const [x, y] = spawnTileNear(c);
    const u = addUnit(type, x + 0.5, y + 0.5, 1);
    u.raider = true;
    list.push(u);
  }
  knowsBase();
  const k = keep();
  if (k) { moveUnits(list, k.x + 2, k.y + 2); for (const u of list) if (u.goal) u.amove = u.goal; }
  const d = m.dificuldade[G.ai.level];
  for (const u of galesInimigas(d.gales?.[i] || 0)) list.push(u);
  G.mission.ondas[i] = list.map(u => u.id);
  G.alertAt = { x: c.x, y: c.y, time: G.time };
  falar('incursao' + (i + 1));
  sfx('alert');
}

// Chamada pelo laço do jogo no lugar da IA
export function updateMission(dt) {
  const M = G.mission, m = missao(), quando = m.dificuldade[G.ai.level].quando;
  if ((M.acc -= dt) > 0) return;
  M.acc = 0.5;
  if (m.precisaPorto && !porto()) return showEndScreen(false);
  useSide(1);
  updateIntel();   // é o que deixa os guardas e os atacantes enxergarem
  quando.forEach((t, i) => { if (!M.ondas[i] && G.time >= t) incursao(i); });
  m.tick(falar);
}

// Objetivos à mostra; a folga entre etapas não deixa o painel vazio
export function objetivos() {
  const lista = missao().objetivos();
  if (!lista.length) lista.push(['Defesa pronta', true], ['Ficar de guarda: os saqueadores vão voltar']);
  return lista;
}
