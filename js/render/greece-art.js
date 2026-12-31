// Construções gregas aprovadas, ainda fora do jogo: só o Debug civilizações as usa (`b.greek`).
// Não há obra, dano nem ruína desenhados. Templo só tem o desenho da Era III; Fora casa, depósito, fazenda, base e templo, o desenho começa na II.
import { TEAM_COLORS, TEAM_COLORS_DARK } from '../config.js';
import { G } from '../state.js';
import { casa } from './greece-casa.js';
import { base3 } from './greece-base.js';
import { deposito } from './greece-store.js';
import { fazenda, moinho } from './greece-fields.js';
import { temple } from './greece-temple.js';
import { mina, serraria } from './greece-mining.js';
import { mercadoGrego, postoGrego } from './greece-market.js';
import { quartelGrego, campoGrego } from './greece-military.js';

export function drawGreek(b) {
  const era = b.era || (G.age ? G.age[b.team] : 1), c = TEAM_COLORS[b.team], d = TEAM_COLORS_DARK[b.team];
  if (b.type === 'keep') return base3(b, era);
  if (b.type === 'house') return casa(b, era, c, d);
  if (b.type === 'store') return deposito(b, era);
  if (b.type === 'farm') return fazenda(b, era);
  if (b.type === 'mill') return moinho(b, Math.max(2, era));
  if (b.type === 'temple') return temple(b, c, d);
  // Mina, Serraria, Mercado, Posto, Quartel e Campo começam na Era II
  const e2 = Math.max(2, era);
  if (b.type === 'mine') return mina(b, e2);
  if (b.type === 'sawmill') return serraria(b, e2);
  if (b.type === 'market') return mercadoGrego(b, e2);
  if (b.type === 'outpost') return postoGrego(b, e2);
  if (b.type === 'barracks') return quartelGrego(b, e2);
  if (b.type === 'archery') return campoGrego(b, e2);
}
