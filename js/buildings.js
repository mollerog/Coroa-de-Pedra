// =====================================================================
// CONSTRUÇÕES: produção de unidades, população e posicionamento
// =====================================================================
import { buildCost, civName, civHas, civTech, mountOf, civStrong } from './civ.js';
import { nearVillage } from './aldeias.js';
import { VILLAGE, MEDIEVAL_TECH } from './config.js';
import { DEF, UNITS, MAX_POP, TECHS, AGES, TECH_LEVEL_AGE, MAX_WALL_LINE, UPGRADE, CITY_TECHS, ELITE, TECH_QUEUE_MAX, MARKET, LIBRARY, RESOURCE_NAMES, TECH_B, TROOPS, SHIPS, BASE_GAP, OUTPOST, RELICS, EGYPT_TECH } from './config.js';
import { nearChest } from './reliquias.js';
import { isWall, isRamp } from './relief.js';
import { sealsWay, withExit } from './passagem.js';
import { onWallPlan } from './ia-muralha.js';
import { isMonument, announceMonument } from './monumento.js';
import { WALL_AXES, WALL_STEP, linksAt, isWallOf, G, monBonus, maxHpFor, tileIndex, inBounds, isBlocked, canAfford, pay, resourcesOf, mineAt, sawAt, cityOn, studySpeed, turbo, cheat, TEAM_NAME, aiTeam, aiOf, shipStats, troopStats, everyone } from './state.js';
import { addBuilding, addUnit, kill, fitTroops } from './entities.js';
import { updateBuildingDefense } from './combat.js';
import { startBuild, startGather, busyBuilding, queueBuild, applyTiers } from './units.js';
import { moveUnits } from './movement.js';
import { sfx } from './audio.js';
import { toast, refreshActions, missingText } from './ui.js';
import { obey } from './fuga.js';
import { redrawMinimapBase } from './render/minimap.js';
import { hint } from './dicas.js';
import { dockProblem, launchTile } from './pesca.js';
import { upgradeShips } from './navio.js';
import { penFree, spendMount, updateFold } from './domesticar.js';
import { updateTavern } from './mercenarios.js';

export const popOf = type => UNITS[type].pop ?? 1;   // vagas que a unidade ocupa (domesticado 0, Elefante de guerra 3)
export const popUsed = (team = 0) => everyone().reduce((n, u) => u.team === team ? n + popOf(u.type) : n, 0);
// A próxima unidade da fila não cabe na população?
export const popBlocked = b => !!b.queue.length && popUsed(b.team) + popOf(b.queue[0]) > popCap(b.team);
export const popCap = (team = 0) => cheat('pop', team) ? MAX_POP : Math.min(MAX_POP,
  G.buildings.reduce((sum, b) => sum + (b.team === team && b.progress >= 1 ? DEF[b.type].pop || 0 : 0), 0));

// Uma casa livre ao redor da construção (para nascer unidade)
export function spawnTileNear(b) {
  let spots = [];
  for (let r = 1; r < 5 && !spots.length; r++)
    for (let y = b.y - r; y < b.y + b.size + r; y++)
      for (let x = b.x - r; x < b.x + b.size + r; x++)
        if (inBounds(x, y) && !G.blocked[tileIndex(x, y)]) spots.push([x, y]);
  if (G.lane || aiTeam(b.team)) spots = withExit(spots);
  // Prefere a frente (lado de baixo na tela)
  spots.sort((a, c) => (c[0] + c[1]) - (a[0] + a[1]));
  return spots.length ? spots[Math.floor(Math.random() * Math.min(4, spots.length))] : [b.x, b.y + b.size];
}

export function updateBuilding(b, dt) {
  if (b.hitFlash > 0) b.hitFlash -= dt;
  if (b.progress < 1) return;
  updateBuildingDefense(b, dt);
  if (b.research) updateResearch(b, dt);
  if (b.type === 'outpost' && b.progress >= 1 && cityOn(b.team, 'caltrops')) for (const u of G.units) if (u.team !== b.team && !DEF[u.type].ship && !DEF[u.type].boat && Math.hypot(u.x - b.x - b.size / 2, u.y - b.y - b.size / 2) <= MEDIEVAL_TECH.caltrops.r) u.spikedUntil = G.time + 0.25;   // Estrepes
  if (auraOf(b)) updateAura(b, dt);
  if (b.type === 'fold') updateFold(b, dt);
  if (b.type === 'tavern') updateTavern(b, dt);
  // Avançando de era: o castelo não treina nada até terminar
  if (b.advancing) { updateAge(b, dt); return; }
  if (b.cityResearch) { updateCity(b, dt); if (DEF[b.type].base) return; }   // só a Base para de treinar; os outros prédios treinam junto

  // Fila de treino
  if (!b.queue.length) return;
  const unit = UNITS[b.queue[0]];
  if (popBlocked(b)) {
    if (!b.popWarned && b.team === 0) toast(popOf(b.queue[0]) > 1 ? `Limite de população: ${unit.name} ocupa ${popOf(b.queue[0])} vagas. Construa Casas` : 'Limite de população: construa Casas');
    b.popWarned = true;
    return;
  }
  b.queueTime += dt * turbo(b.team, 'train') * (b.type === 'barracks' && cityOn(b.team, 'drill') ? TECH_B.drill : 1) * (1 + monBonus(b.team, 'train'))   // Treino de recrutas, Monumento da Guerra
    * (b.type === 'outpost' && cityOn(b.team, 'hostel') ? MEDIEVAL_TECH.hostel : 1) * (DEF[b.type].base && b.queue[0] === 'villager' && cityOn(b.team, 'bakery') ? MEDIEVAL_TECH.bakery : 1);
  if (b.queueTime < unit.time) return;
  const boat = UNITS[b.queue[0]].boat;   // barco nasce na água ao lado da Doca (sem ponto de reunião)
  const wet = boat ? launchTile(b) : null;
  if (boat && !wet) {
    if (!b.wetWarned && b.team === 0) toast('Sem água livre ao lado da Doca para o barco sair');
    b.wetWarned = true;
    return;
  }
  b.queueTime = 0; b.popWarned = false; b.wetWarned = false;
  const type = b.queue.shift();
  if (mountOf(type, b.team)) spendMount(b, mountOf(type, b.team));   // o domesticado sai do Cercado como tropa
  const [x, y] = wet || spawnTileNear(b);
  const u = addUnit(type, x + 0.5, y + 0.5, b.team);
  if (b.rally && !boat) sendToRally(u, b.rally);
  if (b.team === 0) sfx('train');
  // Primeira vez que você treina cada tropa: explica contra quem ela é forte
  if (b.team === 0 && UNITS[type].strong && !(G.seen ||= {})[type]) {
    G.seen[type] = true;
    toast(`${nameOf(u)}: ${civStrong(type, b.team) || UNITS[type].strong}`);
  }
}

// Capela (e o Posto com o Poço do deserto): a cada 1 s, +hp em quem está perto e fora de combate
const auraOf = b => DEF[b.type].aura || (b.type === 'outpost' && cityOn(b.team, 'desertwell') ? EGYPT_TECH.desertwell : null);
function updateAura(b, dt) {
  b.auraTime = (b.auraTime || 0) + dt;
  if (b.auraTime < 1) return;
  b.auraTime -= 1;
  const { r, hp, calm } = auraOf(b), cx = b.x + b.size / 2, cy = b.y + b.size / 2;
  for (const u of G.units) {
    if (u.team !== b.team || u.hp >= u.maxHp || G.time - (u.lastHit ?? -99) < calm) continue;
    if (Math.hypot(u.x - cx, u.y - cy) > r + b.size / 2) continue;
    u.hp = Math.min(u.maxHp, u.hp + hp * (b.type === 'chapel' && cityOn(b.team, 'herbs') ? TECH_B.herbs : 1) * (1 + monBonus(b.team, 'heal')));
    if (Math.random() < 0.35) G.effects.push({ kind: 'heal', x: u.x, y: u.y, t: 0, duration: 0.9 });
  }
}

// Ponto de reunião: tropa anda até lá; aldeão coleta se for recurso
export function sendToRally(u, rally) {
  const r = rally.target;
  if (r && !r.dead && u.type === 'villager' && (r.kind === 'r' || r.type === 'farm')) { startGather(u, r); return; }
  moveUnits([u], Math.floor(rally.x), Math.floor(rally.y));
}

// ---------------------------------------------------------------------
// ERAS (no Castelo / Fortaleza)
// ---------------------------------------------------------------------
export const ageOf = team => G.age ? G.age[team] : 1;
export const nextAge = team => team === 0 && G.mission && ageOf(0) >= G.mission.maxAge ? null : AGES[ageOf(team)] || null;   // AGES[1] = Era II; missão tem teto
// Dados da Base (nome, vida, flechas) na era atual do time
export const baseInfo = team => AGES[ageOf(team) - 1].base;
// Nome para mostrar: a Base usa o nome da era (Acampamento, Vila...)
export const nameOf = e => civName(e.type, e.team, e.fem) || (DEF[e.type].base ? baseInfo(e.team).name : DEF[e.type].ship ? shipStats(e.team, e.type).name : troopStats(e.team, e.type)?.name || DEF[e.type].name);

export function startAge(b) {
  const next = nextAge(b.team);
  if (!next || b.advancing || b.cityResearch || b.progress < 1 || !DEF[b.type].base) return false;
  if (!canAfford(next.cost, b.team)) return false;
  pay(next.cost, b.team);
  b.advancing = { time: 0 };
  return true;
}

export function cancelAge(b) {
  if (!b.advancing) return;
  const res = resourcesOf(b.team);
  for (const [k, v] of Object.entries(nextAge(b.team).cost)) res[k] += v;
  b.advancing = null;
  startNext(b);   // pesquisas que entraram na fila durante o avanço
}

function updateAge(b, dt) {
  const next = nextAge(b.team);
  b.advancing.time += dt * turbo(b.team, 'research') * studySpeed(b.team);
  if (b.advancing.time < next.time) return;
  b.advancing = null;
  G.age[b.team]++;
  startNext(b);   // pesquisas que esperaram na fila durante o avanço
  // A Base cresce: mais vida (a vida perdida continua perdida) e flechas melhores
  const grow = next.base.hp - b.maxHp;
  b.maxHp = next.base.hp; b.hp += grow;
  G.effects.push({ kind: 'dust', x: b.x + b.size / 2, y: b.y + b.size / 2, s: 2, t: 0, duration: 1 });
  if (G.spectate) toast(`${TEAM_NAME[b.team]} chegou à ${next.name}`, 0, true);
  else if (b.team === 0) { toast(`${next.name}! Sua base virou ${next.base.name}. Liberado: ${next.unlocks}`, 1); sfx('age'); refreshActions(); }
  else toast(`O inimigo chegou à ${next.name}`);
}

// Requisito de era de uma construção/pesquisa ('' = liberado)
export function ageLock(team, needed) {
  return needed && ageOf(team) < needed ? `Requer ${AGES[needed - 1].name}` : '';
}

// ---------------------------------------------------------------------
// PESQUISAS (Ferreiro): uma por vez em cada ferreiro
// ---------------------------------------------------------------------
// Próximo nível de uma pesquisa para o time (0 = já no máximo).
// Conta também o que já está sendo pesquisado em algum ferreiro.
export function nextTechLevel(team, tech) {
  if (techInFlight(team, tech).length) return 0;
  const lvl = G.tech[team][tech] + 1;
  return lvl <= TECHS[tech].levels.length ? lvl : 0;
}

// ---- Fila de pesquisas (por prédio): vaga ativa (`b.research` / `b.cityResearch`) + `b.techQ` ----
// Cada item da fila: { kind: 'tech' | 'city', tech, level?, cost }. Paga ao entrar; cancelar devolve tudo.
const activeTech = b => b.research
  ? { kind: 'tech', tech: b.research.tech, level: b.research.level, cost: TECHS[b.research.tech].levels[b.research.level - 1].cost }
  : b.cityResearch ? { kind: 'city', tech: b.cityResearch.tech, cost: b.cityResearch.cost } : null;
// Ativa primeiro, depois a fila
export function techItems(b) {
  const a = activeTech(b);
  return a ? [a, ...(b.techQ || [])] : [...(b.techQ || [])];
}
// Onde essa pesquisa (TECHS) está em andamento ou na fila, no time
export function techInFlight(team, tech) {
  const out = [];
  for (const o of G.buildings) if (o.team === team) for (const it of techItems(o)) if (it.kind === 'tech' && it.tech === tech) out.push({ o, level: it.level });
  return out;
}
// Nível que este prédio pode pôr na fila (0 = nada: máximo, ou em andamento em outro prédio)
export function techLevelFor(b, tech) {
  const fl = techInFlight(b.team, tech);
  if (fl.some(f => f.o !== b)) return 0;
  const lvl = Math.max(G.tech[b.team][tech], ...fl.map(f => f.level)) + 1;
  return lvl <= TECHS[tech].levels.length ? lvl : 0;
}
export function techLockFor(b, tech) {
  const lvl = techLevelFor(b, tech);
  return lvl ? ageLock(b.team, (TECHS[tech].ages || TECH_LEVEL_AGE)[lvl - 1]) : '';
}
const inOwnQueue = (b, kind, tech) => techItems(b).some(it => it.kind === kind && it.tech === tech);

// Por que NÃO dá para pesquisar/enfileirar agora ('' = dá). Muralhas de pedra não entra na fila (o custo depende das peças de madeira que existem na hora).
export function techProblem(b, kind, id) {
  if (b.progress < 1) return 'Prédio ocupado';
  const busy = !!(b.research || b.cityResearch || b.advancing);
  if (busy && techItems(b).length >= TECH_QUEUE_MAX) return `Fila cheia (${TECH_QUEUE_MAX})`;
  let cost;
  if (kind === 'tech') {
    const info = TECHS[id];
    if (!info || (info.at || 'blacksmith') !== b.type) return 'Este prédio não faz esta pesquisa';
    const lvl = techLevelFor(b, id);
    if (!lvl) return 'Já feita ou em andamento';
    const lock = techLockFor(b, id);
    if (lock) return lock;
    cost = info.levels[lvl - 1].cost;
  } else {
    const info = CITY_TECHS[id];
    if (!info || !cityAt(b, id)) return 'Este prédio não faz esta pesquisa';
    if (cityDone(b.team, id) || cityBusy(b.team, id)) return 'Já feita ou em andamento';
    if (busy && id === 'stonewalls') return b.advancing ? 'Muralhas de pedra só com a Base livre: espere o avanço de era' : 'Muralhas de pedra só com o prédio livre';
    const lock = ageLock(b.team, info.age);
    if (lock) return lock;
    if (info.needs && !cityDone(b.team, info.needs) && !inOwnQueue(b, 'city', info.needs)) return `Falta ${civTech(info.needs, CITY_TECHS[info.needs], b.team).name}`;
    const need = needsTechText(b.team, info);
    if (need) return need;
    cost = cityCost(b.team, id);
  }
  if (!canAfford(cost, b.team)) return (b.team === 0 && missingText(cost)) || 'Recursos insuficientes';
  return '';
}

// Botão de pesquisa do jogador: inicia direto se o prédio está livre, senão põe na fila (e paga agora)
export function enqueueTech(b, kind, id) {
  if (techProblem(b, kind, id)) return false;
  if (!b.research && !b.cityResearch && !b.advancing) return kind === 'tech' ? startResearch(b, id) : startCity(b, id);
  const cost = kind === 'tech' ? TECHS[id].levels[techLevelFor(b, id) - 1].cost : cityCost(b.team, id);
  pay(cost, b.team);
  (b.techQ ||= []).push(kind === 'tech' ? { kind, tech: id, level: techLevelFor(b, id), cost } : { kind, tech: id, cost });
  if (b.team === 0) { sfx('place'); refreshActions(); }
  return true;
}

// Termina a ativa: puxa a próxima da fila (já paga)
function startNext(b) {
  const it = b.techQ && b.techQ.shift();
  if (!it) return;
  if (it.kind === 'tech') b.research = { tech: it.tech, level: it.level, time: 0 };
  else b.cityResearch = { tech: it.tech, time: 0, cost: it.cost };
}

// Item depende de `base` (mesma pesquisa em nível maior, ou `needs`)?
const dependsOn = (it, base) =>
  (it.kind === 'tech' && base.kind === 'tech' && it.tech === base.tech && it.level > base.level) ||
  (it.kind === 'city' && base.kind === 'city' && CITY_TECHS[it.tech].needs === base.tech);

// Cancela o item `i` de techItems(b) (0 = o que está em andamento) e os que dependem dele; devolve 100%. Retorna quantos extras saíram.
export function cancelTechAt(b, i) {
  const items = techItems(b), hit = items[i];
  if (!hit) return 0;
  const gone = new Set([i]);
  for (let grow = true; grow;) {
    grow = false;
    items.forEach((it, j) => { if (!gone.has(j) && [...gone].some(g => dependsOn(it, items[g]))) { gone.add(j); grow = true; } });
  }
  const res = resourcesOf(b.team), hadActive = !!activeTech(b), offset = hadActive ? 1 : 0;
  for (const j of gone) for (const [k, v] of Object.entries(items[j].cost)) res[k] += v;
  b.techQ = items.slice(offset).filter((_, j) => !gone.has(j + offset));
  if (hadActive && gone.has(0)) {
    if (b.cityResearch && b.cityResearch.tech === 'stonewalls' && G.wallRise) G.wallRise[b.team] = 0;
    b.research = null; b.cityResearch = null;
    startNext(b);
  }
  if (b.team === 0) refreshActions();
  return gone.size - 1;
}
// Derrubar o prédio: devolve tudo (em andamento e fila)
export function cancelAllTech(b) {
  while (techItems(b).length) cancelTechAt(b, 0);
}

// Nível seguinte existe mas a era ainda não deixa?
export function techAgeLock(team, tech) {
  const lvl = nextTechLevel(team, tech);
  return lvl ? ageLock(team, (TECHS[tech].ages || TECH_LEVEL_AGE)[lvl - 1]) : '';
}

export function startResearch(b, tech) {
  if (b.research || b.cityResearch || b.progress < 1) return false;
  const lvl = nextTechLevel(b.team, tech);
  if (!lvl || techAgeLock(b.team, tech)) return false;
  const { cost } = TECHS[tech].levels[lvl - 1];
  if (!canAfford(cost, b.team)) return false;
  pay(cost, b.team);
  b.research = { tech, level: lvl, time: 0 };
  return true;
}

function updateResearch(b, dt) {
  const r = b.research, info = TECHS[r.tech].levels[r.level - 1];
  r.time += dt * turbo(b.team, 'research') * studySpeed(b.team);
  if (r.time < info.time) return;
  G.tech[b.team][r.tech] = r.level;
  b.research = null;
  if (r.tech === 'masonry') masonryHp(b.team);
  startNext(b);
  if (b.team === 0) { toast(`Pesquisa concluída: ${civTech(r.tech, TECHS[r.tech]).name} ${r.level}`); sfx('done'); refreshActions(); }
}

// Alvenaria reforçada: a vida extra vale também para o que já existe (pronto ganha a diferença, obra mantém a proporção)
function masonryHp(team) {
  for (const p of G.buildings) {
    if (p.dead || p.team !== team) continue;
    const max = maxHpFor(team, p.type);
    if (max === p.maxHp) continue;
    if (p.progress >= 1) p.hp += max - p.maxHp; else p.hp *= max / p.maxHp;
    p.maxHp = max;
  }
}

// Coloca uma unidade na fila (paga com os recursos do time do prédio).
// Devolve true se conseguiu.
export function queueUnit(b, type) {
  if (!civHas(type, b.team)) return false;
  if (b.queue.length >= 5 || !canAfford(UNITS[type].cost, b.team) || eliteFull(b.team, type)) return false;
  if (UNITS[type].age && ageOf(b.team) < UNITS[type].age) return false;   // ainda não tem a era
  if (mountOf(type, b.team) && penFree(b, mountOf(type, b.team)) < 1) return false;   // 1 domesticado guardado por treino
  pay(UNITS[type].cost, b.team);
  b.queue.push(type);
  return true;
}

// Elites: no máximo ELITE.cap vivas por tipo e por time, contando quem ainda está na fila de qualquer prédio
export const eliteCount = (team, type) => everyone().filter(u => u.team === team && u.type === type).length
  + G.buildings.reduce((n, p) => n + (p.team === team && !p.dead ? p.queue.filter(t => t === type).length : 0), 0);
export const eliteCap = team => ELITE.cap + monBonus(team, 'eliteCap');   // Monumento da Guerra
export const unitCap = (team, type) => UNITS[type].cap ?? (UNITS[type].elite ? eliteCap(team) : 0);   // 0 = sem limite (Sacerdote tem `cap` próprio)
export const eliteFull = (team, type) => !!unitCap(team, type) && eliteCount(team, type) >= unitCap(team, type);
export const eliteText = type => `Limite de ${unitCap(0, type)} ${civName(type) || UNITS[type].name} vivos (conta a fila)`;

export const mountText = type => `Guarde aqui 1 ${UNITS[UNITS[type].mount].name.toLowerCase()} para treinar (1 por treino)`;
// Botão de treinar do jogador (com avisos)
export function trainUnit(b, type) {
  const locked = ageLock(0, UNITS[type].age);
  if (locked) { toast(locked); return; }
  if (eliteFull(0, type)) { toast(eliteText(type)); return; }
  if (mountOf(type, 0) && penFree(b, mountOf(type, 0)) < 1) { toast(mountText(type)); return; }
  if (b.queue.length >= 5) { toast('Fila cheia (máximo 5)'); return; }
  if (!queueUnit(b, type)) { toast(missingText(UNITS[type].cost) || 'Recursos insuficientes'); hint('short', `Falta recurso: ${missingText(UNITS[type].cost) || 'veja os números no alto'}. Ponha mais aldeões coletando o que falta.`); }
}

// ---------- posicionar nova construção ----------
export function canPlace(type, x, y, team = 0) { return !placeProblem(type, x, y, team); }

// Por que não dá para construir aqui ('' = dá)
export function placeProblem(type, x, y, team = 0, skipReq = false) {
  const s = DEF[type].size;
  if (!civHas(type, team)) return `${G.civ[team] === 'egypt' ? 'o Egito' : 'a França'} não tem`;
  if (!skipReq) { const r = reqText(team, type); if (r) return r.toLowerCase(); }
  if (overMax(team, type)) return `limite de ${DEF[type].max} por jogador`;
  // Portão largo: as 3 casas em linha precisam ser muralha pronta
  if (DEF[type].wide) return wideTiles(type, x, y) ? '' : `o portão largo vai em cima de 3 peças de ${DEF[DEF[type].onWall].name.toLowerCase()} prontas em linha`;
  // Portão: só em cima de uma peça pronta da muralha certa (ela vira o portão)
  if (DEF[type].onWall) {
    if (!inBounds(x, y)) return 'fora do mapa';
    const o = G.objectAt[tileIndex(x, y)], need = DEF[type].onWall;
    if (!o || o.kind !== 'b' || o.team !== 0 || o.type !== need || o.progress < 1 || o.upgradeFrom)
      return `o portão vai em cima de uma ${(civName(need) || DEF[need].name).toLowerCase()} pronta`;
    return '';
  }
  // Todo o resto: lote dentro do mapa, já explorado e longe da Base inimiga
  // (vem antes do resto para a prévia não revelar o que há na névoa)
  for (let j = y; j < y + s; j++) for (let i = x; i < x + s; i++) {
    if (!inBounds(i, j)) return 'fora do mapa';
    if (!explored(team, i, j)) return 'área ainda não explorada';
  }
  if (nearEnemyBase(team, x, y, s)) return baseGapText;
  if (nearOwnBase(type, team, x, y, s)) return ownGapText;
  if (nearChest(team, x, y, s)) return `perto demais de um baú ainda cheio (mínimo ${RELICS.noBuild} casas)`;
  if (nearVillage(team, x, y, s)) return `perto demais de uma aldeia (mínimo ${VILLAGE.noBuild} casas)`;
  // Mina: só em cima de uma jazida de ouro ou de pedra sem mina
  if (DEF[type].onOre) {
    const o = G.objectAt[tileIndex(x, y)];
    if (!o || o.kind !== 'r' || !DEF[type].onOre.includes(o.type)) return 'a mina vai em cima de uma jazida de ouro ou de pedra';
    if (mineAt(o)) return 'essa jazida já tem mina';
    return '';
  }
  // Serraria: as 4 casas do lote precisam ser árvores vivas, sem outra Serraria
  if (DEF[type].onTree) {
    for (let j = y; j < y + s; j++) for (let i = x; i < x + s; i++) {
      const o = G.objectAt[tileIndex(i, j)];
      if (!o || o.kind !== 'r' || o.type !== 'tree') return 'a serraria vai em cima de 4 árvores em quadrado (2×2)';
      if (sawAt(o)) return 'uma dessas árvores já tem serraria';
    }
    return '';
  }
  for (let j = y; j < y + s; j++) for (let i = x; i < x + s; i++) {
    const o = G.objectAt[tileIndex(i, j)];
    if (o && o.kind === 'c') return 'tem um baú no caminho';
    if (o && o.kind === 'r') return o.type === 'tree' ? 'tem árvore no caminho' : 'tem recurso no caminho';
    if (o) return 'tem construção no caminho';
    if (G.tile[tileIndex(i, j)] === 1) return 'tem água no caminho';
    if (G.tile[tileIndex(i, j)] === 4 && !DEF[type].wall && !DEF[type].gate) return 'a ponte só aceita muralha e portão';
    if (G.lane && !DEF[type].wall && (G.lane[tileIndex(i, j)] === 2 || (G.lane[tileIndex(i, j)] && aiTeam(team)))) return 'a passagem da mata só aceita muralha e portão';
    if (isWall(G.rel[tileIndex(i, j)])) return 'paredão: não dá para construir';
    if (isRamp(G.rel[tileIndex(i, j)]) && !DEF[type].wall && !DEF[type].gate) return 'a rampa só aceita muralha e portão';
    if (G.blocked[tileIndex(i, j)]) return 'terreno ocupado';
  }
  if (aiTeam(team) && !DEF[type].wall && onWallPlan(aiOf(team), x, y, s)) return 'no traçado da muralha';
  if (DEF[type].dock) { const dp = dockProblem(x, y, s); if (dp) return dp; }
  const up = unitProblem(type, x, y, team);
  if (up || !aiTeam(team) || DEF[type].walkable || DEF[type].wall) return up;   // muralha da IA: os portões vêm antes (ia-muralha.js)
  return sealsWay(x, y, s, team) ? 'fecharia a própria saída' : '';
}
const baseGapText = `perto demais da Base inimiga (mínimo ${BASE_GAP} casas)`;
const ownGapText = `perto demais da sua Base: o Posto avançado fica a pelo menos ${OUTPOST.minOwnBase} casas dela`;

// Unidades no lote: inimigo impede; aliado precisa de uma casa segura para sair
function unitProblem(type, x, y, team) {
  const s = DEF[type].size;
  let ally = false;
  for (const u of G.units) {
    if (u.x < x || u.x >= x + s || u.y < y || u.y >= y + s) continue;
    if (u.team !== team) return 'tem unidade inimiga no lugar';
    ally = true;
  }
  if (ally && (!DEF[type].walkable || type === 'farm') && !exitTiles(x, y, s, team).length) return 'suas unidades não têm para onde sair';
  return '';
}

// Para a prévia casa a casa: problema que vale para o lote inteiro
// (distância da Base inimiga ou unidades) e casa explorada pelo jogador
export const lotProblem = (type, x, y) => (nearEnemyBase(0, x, y, DEF[type].size) ? baseGapText : '') || (nearOwnBase(type, 0, x, y, DEF[type].size) ? ownGapText : '') || unitProblem(type, x, y, 0);
export const exploredByPlayer = (x, y) => explored(0, x, y);

// Casa já explorada por este time? Jogador: a névoa dele (sem névoa, tudo).
// IA: a névoa própria (G.aiSeen do Vermelho; G.aiSeen0 do Azul no Debug IAs).
function explored(team, x, y) {
  const i = tileIndex(x, y);
  if (!aiTeam(team)) return !G.fog || !G.fog.on || G.fog.seen[i] === 1;
  const seen = team === 1 ? G.aiSeen : G.aiSeen0;
  return !seen || seen[i] === 1;
}

// Algum lote de Base inimiga a menos de BASE_GAP casas (borda a borda)?
function nearEnemyBase(team, x, y, s) {
  for (const b of G.buildings) {
    if (b.team === team || b.dead || !DEF[b.type].base) continue;
    const gx = Math.max(b.x - (x + s), x - (b.x + b.size), 0), gy = Math.max(b.y - (y + s), y - (b.y + b.size), 0);
    if (Math.max(gx, gy) < BASE_GAP) return true;
  }
  return false;
}

// Posto avançado: precisa ficar longe da própria Base (senão vira "Quartel de aldeão" colado nela)
function nearOwnBase(type, team, x, y, s) {
  if (type !== 'outpost') return false;
  for (const b of G.buildings) {
    if (b.team !== team || b.dead || !DEF[b.type].base) continue;
    const gx = Math.max(b.x - (x + s), x - (b.x + b.size), 0), gy = Math.max(b.y - (y + s), y - (b.y + b.size), 0);
    if (Math.max(gx, gy) < OUTPOST.minOwnBase) return true;
  }
  return false;
}

// Casas para onde quem está no lote pode sair andando: busca em largura a
// partir do próprio lote (que ainda está livre), só por casas que o time
// pisa (portão do próprio time conta; muralha, água, prédio e portão alheio
// não), sem diagonal. Devolve as casas livres mais perto do lote (até 4 casas).
const EXIT_DEPTH = 4;
function exitTiles(x, y, s, team) {
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const inLot = (i, j) => i >= x && i < x + s && j >= y && j < y + s;
  const seen = new Set(), out = [];
  let front = [];
  for (let j = y; j < y + s; j++) for (let i = x; i < x + s; i++) front.push([i, j]);
  for (let d = 1; d <= EXIT_DEPTH && !out.length; d++) {
    const next = [];
    for (const [i, j] of front) for (const [di, dj] of N4) {
      const ni = i + di, nj = j + dj, k = nj * 100000 + ni;
      if (inLot(ni, nj) || seen.has(k)) continue;
      seen.add(k);
      if (isBlocked(ni, nj, team)) continue;
      next.push([ni, nj]);
      // casa de portão serve de passagem, não de parada
      const o = G.objectAt[tileIndex(ni, nj)];
      if (!(o && o.gate)) out.push([ni, nj]);
    }
    front = next;
  }
  return out;
}

// Portão largo: a casa clicada é o meio; as vizinhas vão no eixo em que a
// muralha corre, também na diagonal (se correr em mais de um, vale o giro: R / Girar)
const wallOk = (type, x, y) => {
  if (!inBounds(x, y)) return false;
  const o = G.objectAt[tileIndex(x, y)];
  return !!o && o.kind === 'b' && o.team === 0 && o.type === DEF[type].onWall && o.progress >= 1 && !o.upgradeFrom;
};
export function wideTiles(type, x, y) {
  if (!wallOk(type, x, y)) return null;
  const L = linksAt(x, y, isWallOf(0));
  const runs = WALL_AXES.filter((ax, i) => {
    const [dx, dy] = WALL_STEP[ax];
    return L[2 * i] && L[2 * i + 1] && wallOk(type, x - dx, y - dy) && wallOk(type, x + dx, y + dy);
  });
  if (!runs.length) return null;
  const [dx, dy] = WALL_STEP[wideAxis(runs)];
  return [[x - dx, y - dy], [x, y], [x + dx, y + dy]];
}
const wideAxis = runs => runs.includes(WALL_AXES[G.wallDir || 0]) ? WALL_AXES[G.wallDir || 0] : runs[0];
// Eixo das 3 casas que wideTiles devolveu
export const axisOf = ([[x0, y0], [x1, y1]]) => WALL_AXES.find(ax => WALL_STEP[ax][0] === x1 - x0 && WALL_STEP[ax][1] === y1 - y0);

// Limite por jogador (Mercado 1, Mina profunda 2); conta as obras também
// Grupo (Monumentos): os tipos do mesmo grupo dividem o limite, e a fundação já conta
const sameKind = (a, b) => a === b || (!!DEF[a].group && DEF[a].group === DEF[b].group);
export const countOf = (team, type) => G.buildings.filter(b => b.team === team && !b.dead && sameKind(b.type, type)).length;
// Monumento já em obra/pronto do time: os outros dois somem do menu (e voltam se ele cair ou a obra for cancelada)
export const hiddenMon = (team, type) => !!DEF[type].group && countOf(team, type) > 0 && !G.buildings.some(b => b.team === team && !b.dead && b.type === type);
// Pré-requisito de construção (`req`): só vale ter o prédio PRONTO (obra não conta). Só barra construir de novo: o que já existe segue funcionando. '' = livre. Debug vitrine fica fora.
const NOUN = { barracks: 'Quartel', stable: 'Estábulo', blacksmith: 'Ferraria', citadel: 'Cidadela', chapel: 'Capela' };
export function reqText(team, type) {
  const req = DEF[type].req;
  if (!req || G.showcase) return '';
  const miss = req.filter(t => !G.buildings.some(b => b.team === team && b.type === t && b.progress >= 1));
  return miss.length ? `Precisa ${miss.length > 1 ? 'de ' + miss.map(t => NOUN[t]).join(' e ') : (['citadel', 'chapel', 'blacksmith'].includes(miss[0]) ? 'da ' : 'do ') + NOUN[miss[0]]}` : '';
}
export const overMax = (team, type) => !!DEF[type].max && countOf(team, type) >= DEF[type].max;

// Canto da construção centrada no ponto (wx, wy) do mundo
export function ghostPosition(wx, wy) {
  const s = DEF[G.placing].size;
  return [Math.floor(wx - s / 2 + 0.5), Math.floor(wy - s / 2 + 0.5)];
}

export function placeBuilding(wx, wy) {
  const type = G.placing, [x, y] = ghostPosition(wx, wy);
  const locked = ageLock(0, DEF[type].age);
  if (locked) { toast(locked); G.placing = null; return; }
  const why = placeProblem(type, x, y);
  if (why) { toast(`Não dá para construir aí: ${why} (${DEF[type].size}×${DEF[type].size} casas)`); return; }
  if (!canAfford(buildCost(type))) { toast(missingText(buildCost(type)) || 'Recursos insuficientes'); G.placing = null; return; }
  pay(buildCost(type));
  if (DEF[type].wide) return placeWide(type, x, y);
  const under = DEF[type].onWall && G.objectAt[tileIndex(x, y)];
  if (under) kill(under);   // a peça de muralha dá lugar ao portão
  const b = createFoundation(type, x, y, 0);
  if (under) b.under = underOf(under);   // cancelar a obra devolve a peça
  if (DEF[type].gate) b.dir = G.wallDir || 0;   // só aparece se o portão ficar solto
  if (canMirror(type) && G.flip) b.flip = 1;
  toast(null);   // some o aviso velho ("Não dá para construir aí" etc.)
  assignBuilders(G.selection.filter(e => e.type === 'villager'), () => b);
  sfx('place');
  G.placedOne = true;
  // Quem chama decide se continua no modo de construção (celular / Shift)
  if (!canAfford(buildCost(type))) G.placing = null;
  refreshActions();
  return true;
}

// As peças de muralha dadas viram obra de portão (já pago). Largo: 3 peças do tipo normal de portão, marcadas
// com o grupo (wg = id do meio), a posição (wi = -1, 0, 1), o eixo (wax) e o meio (wcx, wcy)
export function wallToGate(type, tiles, team) {
  const made = tiles.map(([tx, ty]) => {
    const under = G.objectAt[tileIndex(tx, ty)];
    kill(under);
    const b = createFoundation(DEF[type].wide || type, tx, ty, team);
    b.under = underOf(under);   // cancelar a obra devolve a peça
    return b;
  });
  if (!DEF[type].wide) return made;
  const ax = axisOf(tiles), [x, y] = tiles[1];
  made.forEach((b, i) => Object.assign(b, { wg: made[1].id, wi: i - 1, wax: ax, wcx: x, wcy: y, dir: WALL_AXES.indexOf(ax) }));
  return made;
}
function placeWide(type, x, y) {
  const made = wallToGate(type, wideTiles(type, x, y), 0);
  toast(null);
  assignBuilders(G.selection.filter(e => e.type === 'villager'), u => {
    let best = made[1], bestD = 1e9;
    for (const b of made) { const d = Math.hypot(b.x + 0.5 - u.x, b.y + 0.5 - u.y); if (d < bestD) { bestD = d; best = b; } }
    return best;
  });
  sfx('place');
  G.placedOne = true;
  if (!canAfford(buildCost(type))) G.placing = null;
  refreshActions();
  return true;
}

// Peça de muralha que o portão substituiu (para devolver se a obra for cancelada)
const underOf = w => ({ type: w.type, hp: w.hp, dir: w.dir || 0 });

// Cancelou a obra de um portão: a peça de muralha que estava embaixo volta,
// com a vida que tinha (se Muralhas de pedra terminou nesse meio tempo, volta de pedra)
export function restoreUnder(b) {
  const w = b.under;
  if (!w || b.progress >= 1) return null;
  let type = w.type, hp = w.hp;
  if (UPGRADE[type] && cityDone(b.team, 'stonewalls')) { hp += maxHpFor(b.team, UPGRADE[type]) - DEF[type].hp; type = UPGRADE[type]; }
  const p = addBuilding(type, b.x, b.y, b.team, 1);
  p.hp = Math.min(p.maxHp, hp); p.dir = w.dir;
  redrawMinimapBase();
  return p;
}

// Quem já está numa obra termina ela primeiro: a nova entra na fila dele
function assignBuilders(villagers, pick) {
  let queued = 0;
  if (villagers[0]?.team === 0) obey(villagers);
  for (const u of villagers) {
    const b = pick(u);
    if (busyBuilding(u) && u.target !== b) { queueBuild(u, b); queued++; }
    else startBuild(u, b);
  }
  if (queued) toast(`Na fila: ${queued > 1 ? 'os aldeões terminam' : 'o aldeão termina'} a obra atual primeiro. Para fazer já, ${isTouchDevice() ? 'toque' : 'clique com o botão direito'} na obra nova.`);
}
const isTouchDevice = () => matchMedia('(pointer: coarse)').matches;

// ---------- muralhas: colocadas em linha ----------
// Paliçada e muralha de pedra: 1º clique/toque marca o começo, o 2º o fim.
export const isLine = type => !!(type && DEF[type].wall);

// Casas de (x0,y0) até (x1,y1): um trecho reto e um na diagonal, com uma quina só.
// `diagFirst` (R / Girar) põe a diagonal no começo. Duas peças que se tocam só pela
// ponta não deixam ninguém passar (pathfinding e stepFree). No máximo MAX_WALL_LINE peças.
export function lineTiles(x0, y0, x1, y1, diagFirst = false) {
  const tiles = [[x0, y0]];
  let x = x0, y = y0;
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = Math.sign(x1 - x0), sy = Math.sign(y1 - y0);
  const diag = Math.min(dx, dy), n = Math.max(dx, dy), straight = n - diag;
  for (let i = 0; i < n && tiles.length < MAX_WALL_LINE; i++) {
    const slant = diagFirst ? i < diag : i >= straight;
    if (slant || dx > dy) x += sx;
    if (slant || dy > dx) y += sy;
    tiles.push([x, y]);
  }
  return tiles;
}

// Peças da linha que está sendo desenhada (começo até o ponto wx, wy)
// Muralha/portão: girar a peça solta (R no computador, Girar no celular)
// Prédio comum espelha (só visual); muralha e portão giram a peça solta
export const canMirror = type => !!type && !isLine(type) && !DEF[type].gate && !DEF[type].walkable;
export const canRotate = type => !!type && (isLine(type) || !!DEF[type].gate || canMirror(type));
export function rotateWall() {
  if (canMirror(G.placing)) G.flip = G.flip ? 0 : 1;
  else G.wallDir = ((G.wallDir || 0) + 1) % 4;   // peça solta: 4 direções; linha: troca a quina de lado
}

export function plannedLine(wx, wy) {
  const [ex, ey] = [Math.floor(wx), Math.floor(wy)];
  const [sx, sy] = G.lineStart || [ex, ey];
  return lineTiles(sx, sy, ex, ey, !!((G.wallDir || 0) % 2));
}

// Resumo da linha: quantas peças dá para pôr e quanto custa
export function lineInfo(type, tiles) {
  const ok = tiles.filter(([x, y]) => !placeProblem(type, x, y));
  const cost = {};
  for (const [k, v] of Object.entries(DEF[type].cost)) cost[k] = v * ok.length;
  return { ok, cost };
}

// Constrói a linha até onde der para pagar. Devolve quantas peças pôs.
export function placeWall(wx, wy) {
  const type = G.placing;
  const locked = ageLock(0, DEF[type].age);
  if (locked) { toast(locked); G.placing = null; G.lineStart = null; return 0; }
  const { ok } = lineInfo(type, plannedLine(wx, wy));
  G.lineStart = null;
  if (!ok.length) { toast('Não dá para construir aí: o caminho está ocupado'); return 0; }
  const made = [];
  for (const [x, y] of ok) {
    if (!canAfford(DEF[type].cost)) break;
    pay(DEF[type].cost);
    const b = createFoundation(type, x, y, 0);
    b.dir = G.wallDir || 0;   // só aparece se a peça ficar solta
    made.push(b);
  }
  if (!made.length) { toast(missingText(DEF[type].cost) || 'Recursos insuficientes'); G.placing = null; return 0; }
  if (made.length < ok.length) toast(`Recursos para só ${made.length} de ${ok.length} peças`);
  else toast(null);
  // Cada aldeão começa pela peça mais perto dele; depois segue a linha sozinho
  assignBuilders(G.selection.filter(e => e.type === 'villager'), u => {
    let best = made[0], bestD = 1e9;
    for (const b of made) { const d = Math.hypot(b.x + 0.5 - u.x, b.y + 0.5 - u.y); if (d < bestD) { bestD = d; best = b; } }
    return best;
  });
  sfx('place');
  G.placedOne = true;
  if (!canAfford(buildCost(type))) G.placing = null;
  refreshActions();
  return made.length;
}

// Cria a fundação de uma construção (usado pelo jogador e pelo inimigo).
// Não cobra: quem chama já pagou. Quem chama já conferiu placeProblem (Mina
// e portões não têm unidades no lote).
export function createFoundation(type, x, y, team) {
  const s = DEF[type].size;
  // Tira de dentro quem estiver em cima da fundação (fazenda não precisa).
  // As casas de saída são calculadas antes de o lote virar obstáculo.
  // Bicho também sai: antes ficava desenhado em cima da obra, sem conseguir andar
  const inside = DEF[type].walkable && type !== 'farm' ? [] : [...G.units, ...(G.fauna || []), ...(G.guards || [])].filter(u => u.x >= x && u.x < x + s && u.y >= y && u.y < y + s);
  let exits = inside.length ? exitTiles(x, y, s, team) : [];
  const b = addBuilding(type, x, y, team, 0);
  if (exits.length && aiTeam(team)) exits = withExit(exits);
  for (const u of inside) {
    const [sx, sy] = pushOutTile(b, u, exits);
    u.x = sx + 0.5; u.y = sy + 0.5; u.path = null;
    if (u.kind === 'a') u.home = { x: u.x, y: u.y };
  }
  redrawMinimapBase();
  if (isMonument(b)) announceMonument(b, 'start');
  return b;
}

// Casa de saída para quem estava em cima da fundação: entre as casas
// alcançáveis a pé (exitTiles), a mais perto dele; no empate, a do lado da
// própria Base. Só sem nenhuma (não deveria acontecer: placeProblem recusa)
// cai na casa livre em volta, como antes.
function pushOutTile(b, u, exits) {
  const home = G.buildings.find(o => o.team === u.team && DEF[o.type].base && !o.dead);
  const hx = home ? home.x + home.size / 2 : u.x, hy = home ? home.y + home.size / 2 : u.y;
  let best = null, bestScore = 1e9;
  for (const [tx, ty] of exits) {
    const score = Math.hypot(tx + 0.5 - u.x, ty + 0.5 - u.y) + 0.1 * Math.hypot(tx + 0.5 - hx, ty + 0.5 - hy);
    if (score < bestScore) { bestScore = score; best = [tx, ty]; }
  }
  return best || spawnTileNear(b);
}

// ---------- reforço: paliçada -> muralha de pedra, portão de madeira -> de pedra ----------
// A peça continua no lugar e bloqueando; vira uma "obra" que um aldeão termina.
// Paga só a diferença de custo. A vida que ela tinha continua (e sobe com a obra).
export function upgradeCost(b) {
  const from = DEF[b.type].cost, to = DEF[UPGRADE[b.type]].cost, cost = {};
  for (const [k, v] of Object.entries(to)) if (v - (from[k] || 0) > 0) cost[k] = v - (from[k] || 0);
  return cost;
}

// ---------------------------------------------------------------------
// PESQUISAS DA CIDADE (na Base, sem aldeões; a Base não treina enquanto isso)
// ---------------------------------------------------------------------
export const cityDone = (team, t) => !!(G.cityTech && G.cityTech[team] && G.cityTech[team][t]);
const woodPieces = team => G.buildings.filter(o => !o.dead && o.team === team && UPGRADE[o.type]);
// Paliçada/portão de madeira saem do menu durante e depois da pesquisa
export const woodWallsGone = team => cityDone(team, 'stonewalls') ||
  G.buildings.some(o => o.team === team && !o.dead && o.cityResearch && o.cityResearch.tech === 'stonewalls');

// Custo fixo + a diferença de cada peça de madeira que existe agora
export function cityCost(team, t) {
  const cost = { ...CITY_TECHS[t].cost };
  if (t === 'stonewalls') for (const p of woodPieces(team))
    for (const [k, v] of Object.entries(upgradeCost(p))) cost[k] = (cost[k] || 0) + v;
  return cost;
}

// Onde se pesquisa: 'base' (Base/acampamento) ou o tipo do prédio (ex.: 'store')
// Pré-requisito vindo do Ferreiro/Cantaria (`needsTech`: { tecnologia: nível }). '' = cumprido; senão o que falta
export function needsTechText(team, info) {
  for (const [t, lvl] of Object.entries(info.needsTech || {})) if ((G.tech[team][t] || 0) < lvl) return `Falta ${civTech(t, TECHS[t], team).name} ${lvl}`;
  return '';
}
export const cityAt = (b, t) => CITY_TECHS[t].at === 'base' ? !!DEF[b.type].base : b.type === CITY_TECHS[t].at;
// Já está sendo pesquisada em algum prédio do time?
export const cityBusy = (team, t) => G.buildings.some(o => o.team === team && !o.dead && inOwnQueue(o, 'city', t));
export function startCity(b, t) {
  const info = CITY_TECHS[t];
  if (!info || !civHas(t, b.team) || !cityAt(b, t) || b.progress < 1 || b.advancing || b.cityResearch || b.research || cityDone(b.team, t) || cityBusy(b.team, t)) return false;
  if (ageLock(b.team, info.age)) return false;
  if (info.needs && !cityDone(b.team, info.needs)) return false;
  if (needsTechText(b.team, info)) return false;
  const cost = cityCost(b.team, t);
  if (!canAfford(cost, b.team)) return false;
  pay(cost, b.team);
  b.cityResearch = { tech: t, time: 0, cost };
  if (b.team === 0) { sfx('place'); refreshActions(); }
  return true;
}

function updateCity(b, dt) {
  const r = b.cityResearch, info = civTech(r.tech, CITY_TECHS[r.tech], b.team);
  r.time += dt * turbo(b.team, 'research') * studySpeed(b.team);
  // Só para o desenho: a pedra vai subindo nas peças de madeira
  if (r.tech === 'stonewalls') (G.wallRise ||= [0, 0])[b.team] = Math.min(1, r.time / info.time);
  if (r.time < info.time) return;
  b.cityResearch = null;
  (G.cityTech ||= [{}, {}])[b.team][r.tech] = true;
  if (r.tech === 'stonewalls') { stoneWalls(b.team); G.wallRise[b.team] = 0; }
  if (r.tech === 'stockade' || r.tech === 'talus') masonryHp(b.team);   // vida a mais também no que já existe
  if (r.tech === 'wedjat') for (const u of everyone()) if (u.team === b.team && u.type === 'healer') { u.maxHp += EGYPT_TECH.wedjat; u.hp += EGYPT_TECH.wedjat; }
  if (r.tech === 'warhorses') for (const u of everyone()) if (u.team === b.team && MEDIEVAL_TECH.warhorses.types.includes(u.type)) { u.maxHp += MEDIEVAL_TECH.warhorses.hp; u.hp += MEDIEVAL_TECH.warhorses.hp; }
  if (r.tech === 'pitsaw' || r.tech === 'hydrosaw' || r.tech === 'galleries' || r.tech === 'richvein') applyTiers(b.team);   // +25% do que resta, também no que já existe
  if (r.tech === 'elitearmor') for (const u of everyone()) if (u.team === b.team && DEF[u.type].elite) { const v = Math.round(DEF[u.type].hp * ELITE.hp); u.maxHp += v; u.hp += v; }   // Couraça: vale também para as que já existem
  for (const [type, s] of Object.entries(SHIPS)) if (s.techs.includes(r.tech)) upgradeShips(b.team, type, s.tiers[s.techs.indexOf(r.tech)].hp);
  if (Object.values(TROOPS).some(t => t.techs.includes(r.tech)) || r.tech.startsWith('veteran') || r.tech === 'royalsappers') fitTroops(b.team);   // evolução: vale também para quem já existe
  startNext(b);
  if (b.team === 0) { toast(`Pesquisa concluída: ${info.name}`, 1); sfx('done'); refreshActions(); }
}

// Toda peça de madeira vira pedra: a vida perdida continua perdida
function stoneWalls(team) {
  for (const p of G.buildings) {
    if (p.dead || p.team !== team) continue;
    if (p.upgradeFrom && p.progress < 1) {          // reforço antigo pela metade (save velho): termina
      p.hp = Math.min(p.maxHp, p.hp + (1 - p.progress) * p.maxHp);
      p.progress = 1; delete p.upgradeFrom;
      continue;
    }
    const to = UPGRADE[p.type];
    if (!to) continue;
    const old = p.maxHp;
    p.type = to; p.maxHp = maxHpFor(team, to);
    if (p.progress >= 1) p.hp += p.maxHp - old;     // pronta: ganha a diferença
    else p.hp *= p.maxHp / old;                     // fundação: mesma proporção
  }
}

// Desiste do reforço: volta a ser madeira e devolve a parte não gasta
export function cancelUpgrade(b) {
  if (!b.upgradeFrom) return;
  const back = 1 - b.progress, from = b.upgradeFrom;
  b.type = from;   // upgradeCost precisa do tipo de origem
  const res = resourcesOf(b.team);
  for (const [k, v] of Object.entries(upgradeCost(b))) res[k] += Math.floor(v * back);
  b.progress = 1;
  b.maxHp = DEF[from].hp;
  b.hp = Math.min(b.hp, b.maxHp);
  delete b.upgradeFrom;
}

// ---------------------------------------------------------------------
// MERCADO: troca em lotes de 100 (ver MARKET). Cada troca piora o preço
// daquele recurso para o time; ele volta ao normal 1 ponto a cada
// MARKET.recover segundos (calculado na hora, sem relógio separado).
// ---------------------------------------------------------------------
const hasMarket = team => G.buildings.some(b => b.team === team && !b.dead && b.type === 'market' && b.progress >= 1);
function marketState(team, res) {
  G.market ||= [{}, {}];
  const top = cityOn(team, 'exchange') ? LIBRARY.exchange : MARKET;   // Letras de câmbio: teto de venda e piso de compra melhores
  const m = G.market[team][res] ||= { sell: top.sell, buy: top.buy, t: G.time };
  const back = Math.floor((G.time - m.t) / MARKET.recover);
  if (back > 0) {
    m.sell = Math.min(top.sell, m.sell + back); m.buy = Math.max(top.buy, m.buy - back);
    m.t += back * MARKET.recover;
  }
  if (m.sell >= top.sell && m.buy <= top.buy) m.t = G.time;
  return m;
}
// Quanto ouro rende vender 100 / custa comprar 100
export const marketPrice = (team, res) => { const m = marketState(team, res); return { sell: m.sell, buy: m.buy }; };
export function marketTrade(team, res, action) {
  if (!hasMarket(team)) return 'Precisa de um Mercado pronto';
  const m = marketState(team, res), R = resourcesOf(team);
  if (action === 'sell') {
    if (R[res] < MARKET.lot) return `Precisa de ${MARKET.lot} de ${RESOURCE_NAMES[res]}`;
    R[res] -= MARKET.lot; R.gold += m.sell;
    m.sell = Math.max(MARKET.minSell, m.sell - MARKET.step);
  } else {
    if (R.gold < m.buy) return `Precisa de ${m.buy} de ouro`;
    R.gold -= m.buy; R[res] += MARKET.lot;
    m.buy = Math.min(MARKET.maxBuy, m.buy + MARKET.step);
  }
  m.t = G.time;
  return '';
}
