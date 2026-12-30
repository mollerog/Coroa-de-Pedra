// Monta G a partir do mapa fixo de uma missão (o mesmo resultado em todas as partidas).
import { setMapSize } from '../config.js';
import { G, setGame, tileIndex, seededRandom } from '../state.js';
import { newGameState, makeNoise } from '../map.js';
import { addBuilding, addResource, addUnit } from '../entities.js';

const TERRENO = { '~': 1, ',': 2, '=': 4 };
const RECURSO = { T: 'tree', G: 'gold', S: 'stone', B: 'berry' };

export function montarMapa(m, level) {
  const n = m.mapa.length;
  setMapSize(n);
  setGame(newGameState(level));
  G.map = { seed: 1, size: n, fair: true, gen: 0, type: 'river' };
  const shade = makeNoise(seededRandom(m.numero * 101), 14 * Math.max(1, Math.round(n / 48)));
  m.mapa.forEach((linha, y) => [...linha].forEach((c, x) => {
    const i = tileIndex(x, y);
    G.shade[i] = shade(x, y);
    if (TERRENO[c]) { G.tile[i] = TERRENO[c]; if (c === '~') G.blocked[i] = 1; }
  }));
  m.mapa.forEach((linha, y) => [...linha].forEach((c, x) => { if (RECURSO[c]) addResource(RECURSO[c], x, y); }));
  const keep = addBuilding('keep', ...m.base, 0, 1);
  keep.hp = Math.round(keep.maxHp * m.vidaBase);
  addBuilding('camp', ...m.acampamento, 1, 1);
  for (const [type, x, y] of m.inicio) addUnit(type, x, y, 0);
}
