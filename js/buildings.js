// =====================================================================
// CONSTRUÇÕES: produção de unidades, população e posicionamento
// =====================================================================
import { DEF, UNITS, MAX_POP, TECHS, AGES, TECH_LEVEL_AGE, MAX_WALL_LINE } from './config.js';
import { G, tileIndex, inBounds, canAfford, pay, resourcesOf } from './state.js';
import { addBuilding, addUnit } from './entities.js';
import { updateBuildingDefense } from './combat.js';
import { startBuild, startGather } from './units.js';
import { moveUnits } from './movement.js';
import { sfx } from './audio.js';
import { toast, refreshActions, missingText } from './ui.js';
import { redrawMinimapBase } from './render/minimap.js';

export const popUsed = (team = 0) => G.units.filter(u => u.team === team).length;
export const popCap = (team = 0) => Math.min(MAX_POP,
  G.buildings.reduce((sum, b) => sum + (b.team === team && b.progress >= 1 ? DEF[b.type].pop || 0 : 0), 0));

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
  if (b.research) updateResearch(b, dt);
  if (DEF[b.type].aura) updateAura(b, dt);
  // Avançando de era: o castelo não treina nada até terminar
  if (b.advancing) { updateAge(b, dt); return; }

  // Fila de treino
  if (!b.queue.length) return;
  const unit = UNITS[b.queue[0]];
  if (popUsed(b.team) >= popCap(b.team)) {
    if (!b.popWarned && b.team === 0) toast('Limite de população: construa Casas');
    b.popWarned = true;
    return;
  }
  b.queueTime += dt;
  if (b.queueTime < unit.time) return;
  b.queueTime = 0; b.popWarned = false;
  const type = b.queue.shift();
  const [x, y] = spawnTileNear(b);
  const u = addUnit(type, x + 0.5, y + 0.5, b.team);
  if (b.rally) sendToRally(u, b.rally);
  if (b.team === 0) sfx('train');
  // Primeira vez que você treina cada tropa: explica contra quem ela é forte
  if (b.team === 0 && UNITS[type].strong && !(G.seen ||= {})[type]) {
    G.seen[type] = true;
    toast(`${UNITS[type].name}: ${UNITS[type].strong}`);
  }
}

// Capela: a cada 1 s, +hp em quem está perto e fora de combate
function updateAura(b, dt) {
  b.auraTime = (b.auraTime || 0) + dt;
  if (b.auraTime < 1) return;
  b.auraTime -= 1;
  const { r, hp, calm } = DEF[b.type].aura, cx = b.x + b.size / 2, cy = b.y + b.size / 2;
  for (const u of G.units) {
    if (u.team !== b.team || u.hp >= u.maxHp || G.time - (u.lastHit ?? -99) < calm) continue;
    if (Math.hypot(u.x - cx, u.y - cy) > r + b.size / 2) continue;
    u.hp = Math.min(u.maxHp, u.hp + hp);
    if (Math.random() < 0.35) G.effects.push({ kind: 'heal', x: u.x, y: u.y, t: 0, duration: 0.9 });
  }
}

// Ponto de reunião: tropa anda até lá; aldeão coleta se for recurso
function sendToRally(u, rally) {
  const r = rally.target;
  if (r && !r.dead && u.type === 'villager' && (r.kind === 'r' || r.type === 'farm')) { startGather(u, r); return; }
  moveUnits([u], Math.floor(rally.x), Math.floor(rally.y));
}

// ---------------------------------------------------------------------
// ERAS (no Castelo / Fortaleza)
// ---------------------------------------------------------------------
export const ageOf = team => G.age ? G.age[team] : 1;
export const nextAge = team => AGES[ageOf(team)] || null;   // AGES[1] = Era II
// Dados da Base (nome, vida, flechas) na era atual do time
export const baseInfo = team => AGES[ageOf(team) - 1].base;
// Nome para mostrar: a Base usa o nome da era (Acampamento, Vila...)
export const nameOf = e => DEF[e.type].base ? baseInfo(e.team).name : DEF[e.type].name;

export function startAge(b) {
  const next = nextAge(b.team);
  if (!next || b.advancing || b.progress < 1 || !DEF[b.type].base) return false;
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
}

function updateAge(b, dt) {
  const next = nextAge(b.team);
  b.advancing.time += dt;
  if (b.advancing.time < next.time) return;
  b.advancing = null;
  G.age[b.team]++;
  // A Base cresce: mais vida (a vida perdida continua perdida) e flechas melhores
  const grow = next.base.hp - b.maxHp;
  b.maxHp = next.base.hp; b.hp += grow;
  G.effects.push({ kind: 'dust', x: b.x + b.size / 2, y: b.y + b.size / 2, t: 0, duration: 1 });
  if (b.team === 0) { toast(`${next.name}! Sua base virou ${next.base.name}. Liberado: ${next.unlocks}`, 1); sfx('age'); refreshActions(); }
  else toast(`O inimigo chegou à ${next.name}`, 1);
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
  if (G.buildings.some(b => b.team === team && b.research && b.research.tech === tech)) return 0;
  const lvl = G.tech[team][tech] + 1;
  return lvl <= TECHS[tech].levels.length ? lvl : 0;
}

// Nível seguinte existe mas a era ainda não deixa?
export function techAgeLock(team, tech) {
  const lvl = nextTechLevel(team, tech);
  return lvl ? ageLock(team, TECH_LEVEL_AGE[lvl - 1]) : '';
}

export function startResearch(b, tech) {
  if (b.research || b.progress < 1) return false;
  const lvl = nextTechLevel(b.team, tech);
  if (!lvl || techAgeLock(b.team, tech)) return false;
  const { cost } = TECHS[tech].levels[lvl - 1];
  if (!canAfford(cost, b.team)) return false;
  pay(cost, b.team);
  b.research = { tech, level: lvl, time: 0 };
  return true;
}

export function cancelResearch(b) {
  if (!b.research) return;
  const res = resourcesOf(b.team);
  for (const [k, v] of Object.entries(TECHS[b.research.tech].levels[b.research.level - 1].cost)) res[k] += v;
  b.research = null;
}

function updateResearch(b, dt) {
  const r = b.research, info = TECHS[r.tech].levels[r.level - 1];
  r.time += dt;
  if (r.time < info.time) return;
  G.tech[b.team][r.tech] = r.level;
  b.research = null;
  if (b.team === 0) { toast(`Pesquisa concluída: ${TECHS[r.tech].name} ${r.level}`); sfx('done'); }
}

// Coloca uma unidade na fila (paga com os recursos do time do prédio).
// Devolve true se conseguiu.
export function queueUnit(b, type) {
  if (b.queue.length >= 5 || !canAfford(UNITS[type].cost, b.team)) return false;
  if (UNITS[type].age && ageOf(b.team) < UNITS[type].age) return false;   // ainda não tem a era
  pay(UNITS[type].cost, b.team);
  b.queue.push(type);
  return true;
}

// Botão de treinar do jogador (com avisos)
export function trainUnit(b, type) {
  const locked = ageLock(0, UNITS[type].age);
  if (locked) { toast(locked); return; }
  if (b.queue.length >= 5) { toast('Fila cheia (máximo 5)'); return; }
  if (!queueUnit(b, type)) toast(missingText(UNITS[type].cost) || 'Recursos insuficientes');
}

// ---------- posicionar nova construção ----------
export function canPlace(type, x, y) { return !placeProblem(type, x, y); }

// Por que não dá para construir aqui ('' = dá)
export function placeProblem(type, x, y) {
  const s = DEF[type].size;
  for (let j = y; j < y + s; j++) for (let i = x; i < x + s; i++) {
    if (!inBounds(i, j)) return 'fora do mapa';
    const o = G.objectAt[tileIndex(i, j)];
    if (o && o.kind === 'r') return o.type === 'tree' ? 'tem árvore no caminho' : 'tem recurso no caminho';
    if (o) return 'tem construção no caminho';
    if (G.tile[tileIndex(i, j)] === 1) return 'tem água no caminho';
    if (G.blocked[tileIndex(i, j)]) return 'terreno ocupado';
  }
  return '';
}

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
  if (!canAfford(DEF[type].cost)) { toast(missingText(DEF[type].cost) || 'Recursos insuficientes'); G.placing = null; return; }
  pay(DEF[type].cost);
  const b = createFoundation(type, x, y, 0);
  G.selection.filter(e => e.type === 'villager').forEach(u => startBuild(u, b));
  sfx('place');
  toast(null);   // some o aviso velho ("Não dá para construir aí" etc.)
  G.placedOne = true;
  // Quem chama decide se continua no modo de construção (celular / Shift)
  if (!canAfford(DEF[type].cost)) G.placing = null;
  refreshActions();
  return true;
}

// ---------- muralhas: colocadas em linha ----------
// Paliçada e muralha de pedra: 1º clique/toque marca o começo, o 2º o fim.
export const isLine = type => !!(type && DEF[type].wall);

// Casas de (x0,y0) até (x1,y1) em "escada" (sem diagonal: a muralha fica
// sem frestas e o desenho, contínuo). No máximo MAX_WALL_LINE peças.
export function lineTiles(x0, y0, x1, y1) {
  const tiles = [[x0, y0]];
  let x = x0, y = y0;
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = Math.sign(x1 - x0), sy = Math.sign(y1 - y0);
  while ((x !== x1 || y !== y1) && tiles.length < MAX_WALL_LINE) {
    // anda no eixo que está mais "atrasado" em relação à reta
    const ex = dx ? Math.abs(x + sx - x0) / dx : 2, ey = dy ? Math.abs(y + sy - y0) / dy : 2;
    if (x !== x1 && (y === y1 || ex <= ey)) x += sx; else y += sy;
    tiles.push([x, y]);
  }
  return tiles;
}

// Peças da linha que está sendo desenhada (começo até o ponto wx, wy)
export function plannedLine(wx, wy) {
  const [ex, ey] = [Math.floor(wx), Math.floor(wy)];
  const [sx, sy] = G.lineStart || [ex, ey];
  return lineTiles(sx, sy, ex, ey);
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
    made.push(createFoundation(type, x, y, 0));
  }
  if (!made.length) { toast(missingText(DEF[type].cost) || 'Recursos insuficientes'); G.placing = null; return 0; }
  if (made.length < ok.length) toast(`Recursos para só ${made.length} de ${ok.length} peças`);
  else toast(null);
  // Cada aldeão começa pela peça mais perto dele; depois segue a linha sozinho
  for (const u of G.selection.filter(e => e.type === 'villager')) {
    let best = made[0], bestD = 1e9;
    for (const b of made) { const d = Math.hypot(b.x + 0.5 - u.x, b.y + 0.5 - u.y); if (d < bestD) { bestD = d; best = b; } }
    startBuild(u, best);
  }
  sfx('place');
  G.placedOne = true;
  if (!canAfford(DEF[type].cost)) G.placing = null;
  refreshActions();
  return made.length;
}

// Cria a fundação de uma construção (usado pelo jogador e pelo inimigo).
// Não cobra: quem chama já pagou.
export function createFoundation(type, x, y, team) {
  const b = addBuilding(type, x, y, team, 0);
  // Tira de dentro quem estiver em cima da fundação (fazenda não precisa)
  if (!b.walkable) for (const u of G.units) {
    if (u.x >= x && u.x < x + b.size && u.y >= y && u.y < y + b.size) {
      const [sx, sy] = spawnTileNear(b);
      u.x = sx + 0.5; u.y = sy + 0.5; u.path = null;
    }
  }
  redrawMinimapBase();
  return b;
}
