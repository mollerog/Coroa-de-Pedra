// =====================================================================
// ORDENS: o que acontece quando o jogador manda as unidades selecionadas
// para algum lugar (clique direito no PC, toque no chão no celular)
// =====================================================================
import { BUILDINGS } from './config.js';
import { G, inBounds } from './state.js';
import { screenToWorld } from './camera.js';
import { unitAtScreen, objectAtScreen } from './selection.js';
import { moveUnits } from './movement.js';
import { startGather, startBuild, farmerOf, findFreeFarm } from './units.js';

const GATHER_TYPE_BY_RESOURCE = { wood: 'tree', gold: 'gold', food: 'berry' };

export function commandAt(sx, sy) {
  const units = G.selection.filter(e => e.kind === 'u' && e.team === 0);
  if (!units.length) return false;
  const [wx, wy] = screenToWorld(sx, sy);
  const tx = Math.floor(wx), ty = Math.floor(wy);
  if (!inBounds(tx, ty)) return true;

  const target = unitAtScreen(sx, sy, 1) || objectAtScreen(sx, sy);
  const villagers = units.filter(u => u.type === 'villager');
  const military = units.filter(u => u.type !== 'villager');
  G.effects.push({ kind: 'marker', x: wx, y: wy, t: 0, duration: 0.5, color: target && target.team === 1 ? '#ff5a48' : '#fff' });

  // Inimigo: todos atacam
  if (target && target.team === 1) {
    units.forEach(u => { u.state = 'attack'; u.target = target; u.path = null; u.repathTimer = 0; });
    return true;
  }

  // Recurso: aldeões coletam, militares só andam até lá
  if (target && target.kind === 'r') {
    villagers.forEach(u => startGather(u, target));
    moveUnits(military, tx, ty);
    return true;
  }

  // Construção nossa
  if (target && target.kind === 'b' && target.team === 0) {
    const others = [];
    for (const u of villagers) {
      if (target.progress < 1) startBuild(u, target);                // ajudar na obra
      else if (target.type === 'farm') {                             // trabalhar na fazenda
        // 1 fazendeiro por fazenda: os outros vão para fazendas livres por perto
        const farm = !farmerOf(target, u) ? target : findFreeFarm({ x: target.x + 1, y: target.y + 1 }, u);
        if (farm) startGather(u, farm); else others.push(u);
      }
      else if (BUILDINGS[target.type].drop && u.carry) {            // entregar o que carrega
        u.state = 'gather'; u.phase = 'drop'; u.dropOff = target; u.path = null;
        u.gatherType ||= GATHER_TYPE_BY_RESOURCE[u.carryType];
      } else others.push(u);
    }
    moveUnits([...others, ...military], tx, ty);
    return true;
  }

  moveUnits(units, tx, ty);
  return true;
}

