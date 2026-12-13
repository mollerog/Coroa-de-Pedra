// =====================================================================
// INIMIGO
// Por enquanto o inimigo é simples: manda ondas de ataque de tempos em
// tempos. Cada onda é maior que a anterior.
// =====================================================================
import { WAVE_INTERVAL } from './config.js';
import { G } from './state.js';
import { distanceTo } from './pathfinding.js';
import { addUnit } from './entities.js';
import { spawnTileNear } from './buildings.js';
import { nearestEnemy } from './combat.js';
import { toast } from './ui.js';

// Escolhe um alvo para um atacante: unidade perto, senão a construção mais próxima
export function raid(u) {
  let target = nearestEnemy(u, 1, 8);
  if (!target) {
    let bestD = 1e9;
    for (const b of G.buildings) {
      if (b.team !== 0) continue;
      const d = distanceTo(u, b);
      if (d < bestD) { bestD = d; target = b; }
    }
  }
  if (!target) target = nearestEnemy(u, 1, 999);
  if (target) { u.state = 'attack'; u.target = target; u.path = null; }
}

export function updateWaves() {
  const camp = G.buildings.find(b => b.type === 'camp');
  if (!camp || G.time < G.nextWave) return;
  G.wave++;
  G.nextWave += WAVE_INTERVAL;
  const soldiers = 1 + G.wave, archers = Math.floor(G.wave / 2);
  for (let i = 0; i < soldiers + archers; i++) {
    const [x, y] = spawnTileNear(camp);
    const u = addUnit(i < soldiers ? 'soldier' : 'archer', x + 0.5, y + 0.5, 1);
    u.raider = true;
    raid(u);
  }
  toast('Ataque inimigo! Onda ' + G.wave);
}
