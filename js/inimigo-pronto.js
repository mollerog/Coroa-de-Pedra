// =====================================================================
// DEBUG INIMIGO PRONTO: a partida começa com o Vermelho na Era V, cidade
// murada, aldeões e um exército de todas as tropas de terra. Ele não ataca
// (só se defende) e você tem as trapaças de PRONTO.cheats. Serve para medir
// o desempenho numa batalha grande que se repete de um teste para o outro.
// =====================================================================
import { civHas } from './civ.js';
import { G, tileIndex } from './state.js';
import { MAP_SIZE, MAX_POP, CITY_TECHS, TECHS, DEF } from './config.js';
import { addBuilding, addUnit } from './entities.js';
import { popUsed, popOf } from './buildings.js';

// o que o Gabriel liga no Debug mestre para este teste
export const PRONTO = {
  cheats: ['infinite', 'train', 'build', 'research', 'gather', 'tree', 'pop'],
  villagers: 20,
  away: 40,
  buildings: ['barracks', 'barracks', 'archery', 'stable', 'blacksmith', 'siege', 'citadel', 'market', 'temple', 'chapel', 'library',
    'masonry', 'tavern', 'store', 'mill', 'outpost', 'corral', 'beasthouse', 'fold', 'watch', 'tower', 'tower', 'tower', 'tower',
    'stonetower', 'stonetower', 'farm', 'farm', 'farm', 'farm', 'farm', 'farm', 'farm', 'farm'],
  // o exército repete esta lista até encher a população (só tropa que ocupa população, senão não para)
  army: ['soldier', 'archer', 'cavalry', 'swordsman', 'crossbow', 'skirmisher', 'horsearcher', 'lancer', 'arquebus', 'catapult',
    'soldier', 'archer', 'templar', 'warden', 'ram', 'bombard', 'axeman', 'slinger', 'paveser', 'greatsword', 'blackknight',
    'warelephant', 'warcamel', 'warbear', 'warlion', 'wartiger', 'warpanther'],
  once: ['champion', 'champion', 'champion', 'champion', 'champion', 'royalknight', 'royalknight', 'royalknight', 'royalknight',
    'royalknight', 'priest', 'priest', 'healer', 'healer', 'healer',
    'ambusher', 'ambusher', 'ambusher', 'cleaver', 'cleaver', 'cleaver', 'roper', 'roper', 'roper'],   // limite próprio ou não ocupam população
};

const inMap = (x, y) => x >= 1 && y >= 1 && x < MAP_SIZE - 1 && y < MAP_SIZE - 1;
let mine = null;   // a sua Base: nada dele nasce a menos de PRONTO.away casas dela
function free(x, y) {
  if (!inMap(x, y) || Math.hypot(x - mine.x, y - mine.y) < PRONTO.away) return false;
  const n = tileIndex(x, y);
  return !G.blocked[n] && !G.objectAt[n] && G.tile[n] !== 1 && !(G.rel && G.rel[n]) && !(G.lane && G.lane[n]);
}
// casas em anéis em volta do centro, de dentro para fora
function* rings(cx, cy, from, to) {
  for (let r = from; r <= to; r++)
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++)
      if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) === r) yield [x, y];
}
// lote com uma casa de folga em volta, para sempre haver passagem
function lot(x, y, s) {
  for (let j = y - 1; j <= y + s; j++) for (let i = x - 1; i <= x + s; i++) if (!free(i, j)) return false;
  return true;
}

export function montarInimigoPronto() {
  const keep = G.buildings.find(b => b.team === 1 && DEF[b.type].base);
  mine = G.buildings.find(b => b.team === 0 && DEF[b.type].base);
  const cx = keep.x + (keep.size >> 1), cy = keep.y + (keep.size >> 1);
  // tudo pesquisado antes de criar: vida e nível das tropas já nascem certos
  G.age[1] = 5;
  for (const k of Object.keys(TECHS)) G.tech[1][k] = TECHS[k].levels.length;
  for (const k of Object.keys(CITY_TECHS)) if (!k.startsWith('mon_') && civHas(k, 1)) G.cityTech[1][k] = true;
  G.ai.res = { food: 20000, wood: 20000, gold: 20000, stone: 20000 };

  const built = [];
  const place = (type, size) => {
    for (const [x, y] of rings(cx - 1, cy - 1, 3, 30)) if (lot(x, y, size)) { const b = addBuilding(type, x, y, 1, 1); built.push(b); return b; }
    return null;
  };
  const houses = Math.ceil((MAX_POP - 5) / 5);
  const list = PRONTO.buildings.filter(t => civHas(t, 1));
  for (let i = 0; i < houses; i++) list.splice(i * 2, 0, 'house');
  for (const type of list) place(type, type === 'citadel' ? 6 : type === 'tower' || type === 'stonetower' || type === 'watch' ? 1 : type === 'farm' || type === 'store' || type === 'house' ? 2 : 3);
  wall([keep, ...built]);

  // gente: os 20 aldeões e o exército nas casas livres da cidade
  const spots = rings(cx, cy, 3, MAP_SIZE);
  const spawn = type => {
    for (let n = spots.next(); !n.done; n = spots.next()) if (free(...n.value)) return addUnit(type, n.value[0] + 0.5, n.value[1] + 0.5, 1);
    return null;
  };
  while (G.units.filter(u => u.team === 1 && u.type === 'villager').length < PRONTO.villagers) if (!spawn('villager')) return;
  const fits = type => popUsed(1) + popOf(type) <= MAX_POP;
  for (const type of PRONTO.once) if (civHas(type, 1) && fits(type) && !spawn(type)) return;
  for (let i = 0, skipped = 0; skipped < PRONTO.army.length; i++) {
    const type = PRONTO.army[i % PRONTO.army.length];
    if (!civHas(type, 1) || !fits(type)) { skipped++; continue; }
    skipped = 0;
    if (!spawn(type)) return;
  }
}

// muralha retangular em volta da cidade, com um portão a cada 6 casas
function wall(built) {
  const x0 = Math.max(1, Math.min(...built.map(b => b.x)) - 2), y0 = Math.max(1, Math.min(...built.map(b => b.y)) - 2);
  const x1 = Math.min(MAP_SIZE - 2, Math.max(...built.map(b => b.x + b.size)) + 1), y1 = Math.min(MAP_SIZE - 2, Math.max(...built.map(b => b.y + b.size)) + 1);
  const side = (x, y, i, dir) => {
    if (!free(x, y)) return;
    const b = addBuilding(i % 6 === 3 ? 'stonegate' : 'wall', x, y, 1, 1);
    b.dir = dir;
  };
  for (let x = x0; x <= x1; x++) { side(x, y0, x - x0, 0); side(x, y1, x - x0, 0); }
  for (let y = y0 + 1; y < y1; y++) { side(x0, y, y - y0, 1); side(x1, y, y - y0, 1); }
}
