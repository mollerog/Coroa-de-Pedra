// Perguntas sobre a partida que as missões fazem (objetivos e gatilhos).
import { G } from '../state.js';
import { isFighter } from '../combat.js';
import { tileSeen } from '../fog.js';

export const camp = () => G.buildings.find(b => b.type === 'camp' && !b.dead);
export const keep = () => G.buildings.find(b => b.type === 'keep' && !b.dead);
export const prontas = type => G.buildings.filter(b => b.team === 0 && b.type === type && b.progress >= 1).length;
export const meus = type => G.units.filter(u => u.team === 0 && u.type === type).length;
export const soldados = () => G.units.filter(u => u.team === 0 && isFighter(u) && !['scout', 'villager', 'galley', 'fishboat'].includes(u.type)).length;
export const vencida = i => !!G.mission.ondas[i] && !G.units.some(u => G.mission.ondas[i].includes(u.id));
export const viuAcampamento = () => {
  const c = camp();
  if (!c) return true;
  for (let y = c.y; y < c.y + c.size; y++) for (let x = c.x; x < c.x + c.size; x++) if (tileSeen(x, y)) return true;
  return false;
};
