// =====================================================================
// ESTADO COMPARTILHADO
// "G" guarda tudo da partida atual (unidades, construções, recursos...).
// Os outros arquivos importam G daqui. Como G é trocado a cada partida
// nova, usamos setGame() para substituí-lo.
// =====================================================================
import { RELICS, MAP_SIZE, DIFFICULTY, DEBUG_SPEED, DEF, MASONRY, SIGHT, WATCH, OUTPOST, LIBRARY, FISH, MONUMENT, TOWER_UP, SHIPS, TROOPS, MERC, civPair, ROYAL_SAPPERS, EGYPT_TECH, UNITS } from './config.js';

export let G = null;
export function setGame(game) { G = game; }

// Câmera: posição (em coordenadas isométricas) do centro da tela e zoom
export const cam = { x: 0, y: 0, zoom: 1 };

// Tamanho da área de jogo na tela
export const view = { w: 0, h: 0, dpr: 1, cover: 0 };   // cover: altura do mapa coberta pelo painel (celular deitado)

// running: partida em andamento (falso na tela inicial e na de fim)
// paused: menu de pausa aberto
// frozen: tempo parado pelo Espaço, sem menu (só câmera e menu respondem)
// selectMode: no celular, arrastar o dedo seleciona área em vez de mover a câmera
// speed: velocidade do jogo (1, 1.5 ou 2)
// mapCode: código de mapa digitado para a próxima partida (vazio = sorteia)
export const app = { running: false, paused: false, selectMode: false, speed: 1, mapCode: '', frozen: false, testing: false };

// Preferências salvas no aparelho
export const prefs = {
  get fog() { return localStorage.getItem('cp_fog') !== '0'; },
  set fog(v) { localStorage.setItem('cp_fog', v ? '1' : '0'); },
  get mapSize() { const v = localStorage.getItem('cp_map'); return v === 'medium' || v === 'large' ? v : 'small'; },
  set mapSize(v) { localStorage.setItem('cp_map', v); },
  // Última escolha de trapaças do Debug mestre
  // Civilização escolhida no menu Debug: [Azul (você), Vermelho]
  get civ() { try { return civPair(JSON.parse(localStorage.getItem('cp_civ'))); } catch { return civPair(); } },
  set civ(v) { localStorage.setItem('cp_civ', JSON.stringify(v)); },
  // Debug IAs: [Azul, Vermelho], cada um { level, cheats }; fog = 'none' | 'blue' | 'red'
  get spect() { try { const v = JSON.parse(localStorage.getItem('cp_spect')); if (v && v.sides) return v; } catch {} return { sides: [{ level: 'hard', cheats: {} }, { level: 'hard', cheats: {} }], fog: 'none' }; },
  set spect(v) { localStorage.setItem('cp_spect', JSON.stringify(v)); },
  // Terreno: true = Justo (espelhado, padrão), false = Livre
  get terrain() { return localStorage.getItem('cp_terrain') !== 'free'; },
  set terrain(v) { localStorage.setItem('cp_terrain', v ? 'fair' : 'free'); },
  // Tipo de mapa do menu: 'lakes' (padrão), um tipo de MAP_TYPES ou 'sea' (forma do mar sorteada; SEA_PICK em map.js)
  get mapType() { const v = localStorage.getItem('cp_type'); return ['plains', 'desert', 'river', 'hills', 'mountains', 'ravines', 'forest', 'nile', 'sea_isles'].includes(v) ? v : /^sea(_|$)/.test(v) ? 'sea' : 'lakes'; },
  set mapType(v) { localStorage.setItem('cp_type', v); },
  // Caça (js/fauna.js): quantidade de fauna e se há bichos agressivos
  get fauna() { const v = localStorage.getItem('cp_fauna'); return ['off', 'few', 'many'].includes(v) ? v : 'normal'; },
  set fauna(v) { localStorage.setItem('cp_fauna', v); },
  get faunaAgg() { return localStorage.getItem('cp_faunaagg') !== '0'; },
  set faunaAgg(v) { localStorage.setItem('cp_faunaagg', v ? '1' : '0'); },
  get relics() { return localStorage.getItem('cp_relics') !== '0'; },
  set relics(v) { localStorage.setItem('cp_relics', v ? '1' : '0'); },
  get villages() { return localStorage.getItem('cp_villages') !== '0'; },
  set villages(v) { localStorage.setItem('cp_villages', v ? '1' : '0'); },
  // Mapas salvos: [{ code, name, gen, at }], o mais novo primeiro
  get maps() { try { const v = JSON.parse(localStorage.getItem('cp_maps')); return Array.isArray(v) ? v : []; } catch { return []; } },
  set maps(v) { try { localStorage.setItem('cp_maps', JSON.stringify(v.slice(0, 50))); } catch {} },
  // Tutorial (versionado): main = null (nunca oferecido) | 'accepted' | 'declined' | 'done';
  // hints = { id: versão vista } e hintsOn para os mini tutoriais (rodada 2).
  // Estrutura nova = subir v e converter aqui, sem perder o que já foi visto.
  get tutorial() { try { const v = JSON.parse(localStorage.getItem('cp_tut')); if (v && v.v === 1) return { hints: {}, hintsOn: true, ...v }; } catch {} return { v: 1, main: null, hints: {}, hintsOn: true }; },
  set tutorial(v) { try { localStorage.setItem('cp_tut', JSON.stringify(v)); } catch {} },
  get cheats() { try { return JSON.parse(localStorage.getItem('cp_cheats')) || {}; } catch { return {}; } },
  set cheats(v) { localStorage.setItem('cp_cheats', JSON.stringify(v)); },
};

// ---------- utilidades do grid ----------
export const tileIndex = (x, y) => y * MAP_SIZE + x;
export const inBounds = (x, y) => x >= 0 && y >= 0 && x < MAP_SIZE && y < MAP_SIZE;
// Portão pronto deixa passar só o time dono
// Portão sendo reforçado (upgradeFrom) continua abrindo para o dono
export const openGate = (o, team) => !!o && o.gate && o.team === team && (o.progress >= 1 || !!o.upgradeFrom);
// A casa i é andável para o time? (sem time: portão bloqueia)
export const canWalk = (i, team) => !G.blocked[i] || openGate(G.objectAt[i], team) || (team >= CLIMB && isWall(G.objectAt[i]));
// Escaladores (Egito): andam como o "time + CLIMB", que passa por cima de muralha, paliçada e portão
export const CLIMB = 8;
export const isWall = o => !!o && !!(o.wall || o.gate);
export const mover = u => (UNITS[u.type].climb ? u.team + CLIMB : u.team);
// Passo de um ponto a outro: casa livre e, trocando de casa na diagonal, sem se espremer pela quina
// de uma muralha (na diagonal as peças só se encostam nas pontas). Entre árvores ou na margem, passa.
const isWallAt = (x, y) => { const o = inBounds(x, y) && G.objectAt[tileIndex(x, y)]; return !!o && !!(o.wall || o.gate); };
export function stepFree(x0, y0, x1, y1, team) {
  const ax = Math.floor(x0), ay = Math.floor(y0), bx = Math.floor(x1), by = Math.floor(y1);
  if (isBlocked(bx, by, team)) return false;
  if (ax === bx || ay === by || !isBlocked(bx, ay, team) || !isBlocked(ax, by, team)) return true;
  return !isWallAt(bx, ay) && !isWallAt(ax, by);
}

// ---------- muralhas: direções ----------
// x e y = os lados da casa; e = na diagonal, de lado a lado na tela; v = na diagonal, de cima a baixo na tela
export const WALL_STEP = { x: [1, 0], y: [0, 1], e: [1, -1], v: [1, 1] };
export const WALL_AXES = ['x', 'y', 'e', 'v'];
// Ligações de uma peça, na ordem [x-, x+, y-, y+, e-, e+, v-, v+]. at(x, y) = há muralha do time ali?
// Na diagonal só liga se nenhuma das duas casas entre elas tiver muralha (senão é quina ou escadinha).
export function linksAt(x, y, at) {
  const L = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)];
  return [...L, !L[0] && !L[3] && at(x - 1, y + 1), !L[1] && !L[2] && at(x + 1, y - 1), !L[0] && !L[2] && at(x - 1, y - 1), !L[1] && !L[3] && at(x + 1, y + 1)];
}
export const isWallOf = team => (x, y) => { const o = inBounds(x, y) && G.objectAt[tileIndex(x, y)]; return !!o && o.kind === 'b' && o.team === team && !!(o.wall || o.gate); };
export const isBlocked = (x, y, team) => !inBounds(x, y) || !canWalk(tileIndex(x, y), team);

// Gerador de números aleatórios com "semente": a mesma semente gera o mesmo mapa
export function seededRandom(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- recursos ----------
// Time 0 = jogador (G.res), time 1 = inimigo (G.ai.res)
export const resourcesOf = team => team === 0 ? G.res : G.ai.res;
// Debug IAs (G.spectate): os dois times são IA e você só assiste. O estado da
// IA azul (time 0) fica em G.aiBlue; os recursos dela continuam em G.res.
export const TEAM_NAME = ['Azul', 'Vermelho'];
export const aiTeam = team => team === 1 || !!(G && G.spectate);
export const aiOf = team => team === 1 ? G.ai : G.spectate ? G.aiBlue : null;
export const canAfford = (cost, team = 0) => Object.entries(cost).every(([k, v]) => resourcesOf(team)[k] >= v);
export function pay(cost, team = 0) { const r = resourcesOf(team); for (const [k, v] of Object.entries(cost)) r[k] -= v; }

// Pesquisa da cidade concluída (Carrinho de mão, Machado, Mineração, Arado, Muralhas)
// Debug Infinity: o jogador (time 0) tem recursos sem fim e tudo anda DEBUG_SPEED× mais rápido
// Debug mestre: cheat(k) só vale na partida 'master' (nada vaza para as outras nem para saves antigos)
// Debug IAs: cada lado tem as suas (aiOf(time).cheats), e cheat(k, time) vale para os dois
export const cheat = (k, team = 0) => !!(G && G.ai && (G.spectate ? aiOf(team)?.cheats?.[k]
  : team === 0 && (G.ai.level === 'master' || G.ai.level === 'pronto') && G.ai.cheats && G.ai.cheats[k]));
const infinityLevel = () => !!(G && G.ai && DIFFICULTY[G.ai.level] && DIFFICULTY[G.ai.level].infinite);
export const infinite = () => infinityLevel() || cheat('infinite');
// kind = 'train' | 'build' | 'research': ligado no Debug mestre, termina no quadro seguinte
export const turbo = (team, kind) => kind && cheat(kind, team) ? 1e9 : team === 0 && infinityLevel() ? DEBUG_SPEED : 1;
export const cityOn = (team, t) => !!(G.cityTech && G.cityTech[team] && G.cityTech[team][t]);
// Torre/Balista: nível das melhorias próprias (as pesquisas são em cadeia) → recarga, armadura ignorada e dano extra
export function towerUp(team, type) {
  const t = TOWER_UP[type];
  if (!t) return null;
  let n = 0;
  while (n < t.techs.length && cityOn(team, t.techs[n])) n++;
  return { cd: t.cd[n], pierce: t.pierce[n], dmg: t.dmg[n] };
}
export const fishTech = tech => cityOn(0, tech) || cityOn(1, tech);   // cardume é de todos: vale a pesquisa de quem tiver
// Galé: nível do time (0 a 2) pelas pesquisas da Doca, e os números dele
export const shipTier = (team, type = 'galley') => { const t = SHIPS[type].techs; for (let k = t.length; k > 0; k--) if (cityOn(team, t[k - 1])) return k; return 0; };
// Todas as unidades vivas, também as que estão a bordo de um Transporte ou abrigadas numa construção (fora de G.units; ver transporte.js e abrigo.js)
export const everyone = () => {
  const list = G.units.some(u => u.cargo && u.cargo.length) ? G.units.flatMap(u => u.cargo && u.cargo.length ? [u, ...u.cargo] : [u]) : G.units;
  const inside = G.buildings.filter(b => b.shelter && b.shelter.length);
  return inside.length ? [...list, ...inside.flatMap(b => b.shelter)] : list;
};
export const shipStats = (team, type = 'galley') => SHIPS[type].tiers[shipTier(team, type)];
// Tropas que evoluem: nível do time (0 a 2) pelas pesquisas e os números dele (null se o tipo não evolui)
export const troopTier = (team, type) => { const t = TROOPS[type] ? TROOPS[type].techs : []; for (let k = t.length; k > 0; k--) if (cityOn(team, t[k - 1])) return k; return 0; };
// Mercenários: o nível vem das pesquisas da Taverna (vida e dano)
export const mercTier = team => cityOn(team, 'veteran2') ? 2 : cityOn(team, 'veteran1') ? 1 : 0;
function mercStats(team, type) {
  const d = DEF[type], k = MERC.veteran[mercTier(team)];
  return { name: d.name, hp: Math.round(d.hp * k), dmg: Math.round(d.dmg * k) };
}
export const troopStats = (team, type) => TROOPS[type] ? TROOPS[type].tiers[troopTier(team, type)] : type === 'ram' ? (cityOn(team, 'royalsappers') ? { ...DEF.ram, name: 'Sapadores reais', hp: ROYAL_SAPPERS.hp } : DEF.ram) : DEF[type] && DEF[type].merc ? mercStats(team, type) : null;
export const fishCarry = team => cityOn(team, 'hull') ? FISH.carryHull : FISH.carry;   // carga do barco de pesca

// Visão de um prédio (casas): a Torre de vigia pronta sobe com Atalaia alta e Luneta
export const sightOf = b => b.type === 'watch' && b.progress >= 1 ? WATCH.sight[cityOn(b.team, 'spyglass') ? 2 : cityOn(b.team, 'lookout') ? 1 : 0] : (SIGHT[b.type] || SIGHT.default);

// Cantaria: vida máxima de uma estrutura de pedra do time (Alvenaria reforçada) e pressa de obra/conserto (Argamassa rápida)
export const maxHpFor = (team, type) => Math.round(DEF[type].hp * (type === 'outpost' && cityOn(team, 'stockade') ? OUTPOST.hp : 1) * (type === 'citadel' && cityOn(team, 'talus') ? 1 + EGYPT_TECH.talus : 1) * (MASONRY.types.includes(type) ? 1 + MASONRY.bonus[(G.tech[team] && G.tech[team].masonry) || 0] : 1));
export const stoneSpeed = b => (MASONRY.types.includes(b.type) && cityOn(b.team, 'mortar') ? MASONRY.speed : 1) * (1 + relicBonus(b.team, 'build'));

// Mina em cima de uma jazida (pronta ou em obra) e a jazida de uma mina
// Serraria em cima da árvore (ou null); `sawId` marca as 4 árvores sob ela
export const sawAt = r => (r && r.sawId && G.buildings.find(b => b.id === r.sawId && !b.dead)) || null;
export const mineAt = r => (r && r.mineId && G.buildings.find(b => b.id === r.mineId && !b.dead)) || null;
export const oreOf = b => (b && b.oreId && G.resources.find(r => r.id === b.oreId && !r.dead)) || null;

// Biblioteca: pesquisas e avanço de era andam mais rápido (Copistas I e II); multiplicador de velocidade do time
export const studySpeed = team => (1 + monBonus(team, 'study')) / (1 - LIBRARY.cut[cityOn(team, 'copyist2') ? 2 : cityOn(team, 'copyist') ? 1 : 0]);

// Monumento (Era V): o pronto do time ({ type, lvl: 0..3 }) ou null; guardado por tick (muitos chamados por tick). Bônus = soma dos níveis 0..lvl de MONUMENT.
let monKey = '', monNow = [null, null];
export function monState(team) {
  const key = G.time + ':' + G.buildings.length + ':' + G.nextId;
  if (key !== monKey) {
    monKey = key;
    monNow = [0, 1].map(t => {
      const b = G.buildings.find(o => o.team === t && !o.dead && o.progress >= 1 && DEF[o.type].group === 'monument');
      if (!b) return null;
      let lvl = 0; for (let i = 1; i <= 3; i++) if (cityOn(t, b.type + '_' + i)) lvl = i;
      return { type: b.type, lvl, b };
    });
  }
  return monNow[team] || null;
}
// Relíquias guardadas nas Capelas do time: soma dos bônus de RELICS.list, também guardada por tick
let relKey = '', relOf = null, relNow = [{}, {}];
export function relicBonus(team, key) {
  if (!G.relics) return 0;
  const k = G.time + ':' + G.buildings.length;
  if (k !== relKey || relOf !== G.relics) {
    relKey = k; relOf = G.relics; relNow = [{}, {}];
    for (const b of G.buildings) if (b.relics && !b.dead && b.progress >= 1) for (const id of b.relics) for (const [n, v] of Object.entries(RELICS.list[id] || {})) if (typeof v === 'number') relNow[b.team][n] = (relNow[b.team][n] || 0) + v;
  }
  return (relNow[team] || {})[key] || 0;
}
// Monumento + relíquias (dano, cura, visão, pesquisa e treino existem nos dois)
export function monBonus(team, key) {
  const m = monState(team);
  let v = relicBonus(team, key);
  if (!m) return v;
  for (let i = 0; i <= m.lvl; i++) v += MONUMENT[m.type][i][key] || 0;
  return v;
}
