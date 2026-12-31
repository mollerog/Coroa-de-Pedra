// =====================================================================
// CAMPANHA: regras da missão em andamento (G.mission vai no save).
// O Vermelho não tem economia nem IA própria: só guardas e incursões
// marcadas por tempo. A vitória e a derrota são as de sempre (kill em
// entities.js: cai o acampamento ou cai a Base).
// =====================================================================
import { G, app, prefs, tileIndex } from '../state.js';
import { initIntel, updateIntel, useSide } from '../intel.js';
import { initFog, tileSeen } from '../fog.js';
import { initFish } from '../pesca.js';
import { addVillage } from '../aldeias.js';
import { addUnit, removeResource } from '../entities.js';
import { spawnTileNear } from '../buildings.js';
import { isFighter } from '../combat.js';
import { moveUnits } from '../movement.js';
import { sfx } from '../audio.js';
import { montarMapa } from './mapa.js';
import { MISSOES } from './indice.js';

export const missao = () => G && G.mission ? MISSOES[G.mission.id] : null;
const camp = () => G.buildings.find(b => b.type === 'camp' && !b.dead);
const keep = () => G.buildings.find(b => b.type === 'keep' && !b.dead);

export function montarMissao(id, level) {
  const m = MISSOES[id], d = m.dificuldade[level];
  montarMapa(m, level);
  initFish();
  G.villages = [];
  addVillage(...m.aldeia, 'mata');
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
  for (const r of G.resources.filter(r => r.type === 'tree' && m.mapa[r.y]?.[r.x] !== 'T')) removeResource(r);
  G.stumps = [];   // sem toco em cima da ponte
}

export function falar(id) {
  if (G.mission.feito['fala_' + id]) return;
  G.mission.feito['fala_' + id] = true;
  G.mission.falas.push(id);
}
export function proximaFala() { if (G.mission) G.mission.falas.shift(); }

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
  G.mission.ondas[i] = list.map(u => u.id);
  G.alertAt = { x: c.x, y: c.y, time: G.time };
  falar('incursao' + (i + 1));
  sfx('alert');
}

const casas = () => G.buildings.filter(b => b.team === 0 && b.type === 'house' && b.progress >= 1).length;
const aldeoes = () => G.units.filter(u => u.team === 0 && u.type === 'villager').length;
const soldados = () => G.units.filter(u => u.team === 0 && isFighter(u) && u.type !== 'scout' && u.type !== 'villager').length;
const vencida = i => !!G.mission.ondas[i] && !G.units.some(u => G.mission.ondas[i].includes(u.id));
const viuAcampamento = () => {
  const c = camp();
  if (!c) return true;
  for (let y = c.y; y < c.y + c.size; y++) for (let x = c.x; x < c.x + c.size; x++) if (tileSeen(x, y)) return true;
  return false;
};

// Chamada pelo laço do jogo no lugar da IA
export function updateMission(dt) {
  const M = G.mission, m = missao(), F = M.feito, quando = m.dificuldade[G.ai.level].quando;
  if ((M.acc -= dt) > 0) return;
  M.acc = 0.5;
  useSide(1);
  updateIntel();   // é o que deixa os guardas e os atacantes enxergarem
  if (!F.vila && casas() >= m.metas.casas && aldeoes() >= m.metas.aldeoes) { F.vila = true; falar('reerguida'); sfx('done'); }
  if (!F.defesa && F.vila && G.age[0] >= 2 && soldados() >= m.metas.soldados) { F.defesa = true; sfx('done'); }
  quando.forEach((t, i) => { if (!M.ondas[i] && G.time >= t) incursao(i); });
  if (!F.onda1 && vencida(0)) { F.onda1 = true; falar('flechas'); falar('ninho'); sfx('done'); }
  if (!F.achado && viuAcampamento()) { F.achado = true; falar('achado'); sfx('done'); }
  if (!F.aliado && G.villages[0]?.owner === 0) { F.aliado = true; falar('alianca'); }
}

// Objetivos à mostra agora: [texto, feito, secundário]
export function objetivos() {
  const M = G.mission, m = missao(), F = M.feito, lista = [];
  if (!F.vila) lista.push([`Reerguer a vila: casas ${Math.min(casas(), m.metas.casas)}/${m.metas.casas}, aldeões ${Math.min(aldeoes(), m.metas.aldeoes)}/${m.metas.aldeoes}`]);
  else if (!F.defesa && !F.onda1) lista.push([`Preparar a defesa: ${G.age[0] >= 2 ? 'Era II ✓' : 'chegar à Era II'}, soldados ${Math.min(soldados(), m.metas.soldados)}/${m.metas.soldados}`]);
  for (let i = 0; i < 2; i++) if (M.ondas[i] && !vencida(i)) { lista.push(['Sobreviver à incursão']); break; }
  if (F.onda1 || F.achado) {
    lista.push([F.achado ? 'Destruir o acampamento dos saqueadores' : 'Achar o acampamento dos saqueadores']);
    lista.push(['Aliar-se à aldeia da mata', !!F.aliado, true]);
  }
  // defesa pronta antes do ataque (e qualquer outra folga): o painel nunca fica vazio
  if (!lista.length) lista.push(['Defesa pronta', true], ['Ficar de guarda: os saqueadores vão voltar']);
  return lista;
}
