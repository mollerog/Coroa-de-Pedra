// =====================================================================
// CONSTRUÇÕES: produção de unidades, população e posicionamento
// =====================================================================
import { DEF, UNITS, MAX_POP } from './config.js';
import { G, tileIndex, inBounds, canAfford, pay } from './state.js';
import { addBuilding, addUnit } from './entities.js';
import { updateBuildingDefense } from './combat.js';
import { startBuild } from './units.js';
import { toast, refreshActions } from './ui.js';
import { redrawMinimapBase } from './render/minimap.js';

export const popUsed = () => G.units.filter(u => u.team === 0).length;
export const popCap = () => Math.min(MAX_POP,
  G.buildings.reduce((sum, b) => sum + (b.team === 0 && b.progress >= 1 ? DEF[b.type].pop || 0 : 0), 0));

// Uma casa livre ao redor da construção (para nascer unidade)
export function spawnTileNear(b) {
  const spots = [];
  for (let r = 1; r < 5 && !spots.length; r++)
    for (let y = b.y - r; y < b.y + b.size + r; y++)
      for (let x = b.x - r; x < b.x + b.size + r; x++)
        if (inBounds(x, y) && !G.blocked[tileIndex(x, y)]) spots.push([x, y]);
  // Prefere a frente (lado de baixo na tela)
  spots.sort((a, c) => (c[0] + c[1]) - (a[0] + a[1]));
  return spots.length ? spots[Math.floor(Math.random() * Math.min(4, spots.length))] : [b.x, b.y + b.size];
}

export function updateBuilding(b, dt) {
  if (b.hitFlash > 0) b.hitFlash -= dt;
  if (b.progress < 1) return;
  updateBuildingDefense(b, dt);

  // Fila de treino
  if (!b.queue.length) return;
  const unit = UNITS[b.queue[0]];
  if (b.team === 0 && popUsed() >= popCap()) {
    if (!b.popWarned) { b.popWarned = true; toast('Limite de população: construa Casas'); }
    return;
  }
  b.queueTime += dt;
  if (b.queueTime < unit.time) return;
  b.queueTime = 0; b.popWarned = false;
  const type = b.queue.shift();
  const [x, y] = spawnTileNear(b);
  addUnit(type, x + 0.5, y + 0.5, b.team);
}

export function trainUnit(b, type) {
  if (b.queue.length >= 5) { toast('Fila cheia'); return; }
  if (!canAfford(UNITS[type].cost)) { toast('Recursos insuficientes'); return; }
  pay(UNITS[type].cost);
  b.queue.push(type);
}

// ---------- posicionar nova construção ----------
export function canPlace(type, x, y) {
  const s = DEF[type].size;
  for (let j = y; j < y + s; j++) for (let i = x; i < x + s; i++)
    if (!inBounds(i, j) || G.blocked[tileIndex(i, j)] || G.objectAt[tileIndex(i, j)]) return false;
  return true;
}

// Canto da construção centrada no ponto (wx, wy) do mundo
export function ghostPosition(wx, wy) {
  const s = DEF[G.placing].size;
  return [Math.floor(wx - s / 2 + 0.5), Math.floor(wy - s / 2 + 0.5)];
}

export function placeBuilding(wx, wy) {
  const type = G.placing, [x, y] = ghostPosition(wx, wy);
  if (!canPlace(type, x, y)) { toast('Não dá para construir aí'); return; }
  if (!canAfford(DEF[type].cost)) { toast('Recursos insuficientes'); G.placing = null; return; }
  pay(DEF[type].cost);
  const b = addBuilding(type, x, y, 0, 0);
  // Tira de dentro quem estiver em cima da fundação (fazenda não precisa)
  if (!b.walkable) for (const u of G.units) {
    if (u.x >= x && u.x < x + b.size && u.y >= y && u.y < y + b.size) {
      const [sx, sy] = spawnTileNear(b);
      u.x = sx + 0.5; u.y = sy + 0.5; u.path = null;
    }
  }
  G.selection.filter(e => e.type === 'villager').forEach(u => startBuild(u, b));
  G.placing = null;
  redrawMinimapBase();
  refreshActions();
}
