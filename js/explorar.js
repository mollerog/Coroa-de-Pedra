// =====================================================================
// EXPLORAR SOZINHO (v0.60.0): o Explorador do jogador revela o mapa aos
// poucos, sem chegar perto do inimigo. Só com a névoa ligada.
// Campos na unidade (o save copia todos): explore, exGoal, exRest,
// exRing (raio já liberado a partir da Base), exAvoid [{x,y,r,until}],
// exBad (destinos que não deram), exBack (voltando à Base), exWait,
// exHits (quando foi atacado), exHitSeen.
// =====================================================================
import { guarded } from './reliquias.js';
import { MAP_SIZE as N, DEF } from './config.js';
import { G, inBounds, tileIndex, canWalk } from './state.js';
import { fogOn, tileSeen, tileVisible, canSee } from './fog.js';
import { moveUnits } from './movement.js';
import { toast } from './ui.js';
import { hint } from './dicas.js';

export const EXPLORE = {
  grid: 6,          // distância entre os pontos candidatos
  ring0: 16,        // raio inicial a partir da Base (casas)
  ringStep: 8,      // quanto o raio cresce quando o anel acaba
  baseSafe: 15,     // distância mínima de prédio inimigo conhecido
  towerExtra: 8,    // torre/balista: alcance + isto
  troopSee: 9,      // tropa inimiga vista a menos disso: cancela o passo
  troopHit: 6,      // tropa inimiga a menos disso: recua
  pause: 4,         // s parado em cada ponto
  wait: 45,         // s na Base antes de retomar depois de um recuo
  avoidTime: 180,   // s que o lugar do ataque fica proibido
  avoidR: 14,
  hitsMax: 2,       // ataques nesta janela desligam o modo
  hitsWindow: 300,
  think: 0.5,
};

const enemies = u => G.units.filter(o => o.team !== u.team && !o.dead && !o.hid && o.type !== 'villager' && tileVisible(o.x, o.y));
const keepOf = u => G.buildings.find(b => b.team === u.team && DEF[b.type].base && !b.dead);

// Ponto seguro: longe de prédio inimigo conhecido (memória da névoa), de tropa à vista e de lugar de ataque
export function safePoint(u, x, y) {
  for (const s of G.fog.mem.values()) {
    if (s.dead || s.team === u.team) continue;
    const d = Math.hypot(s.x + s.size / 2 - x, s.y + s.size / 2 - y);
    const rng = DEF[s.type] && DEF[s.type].rng ? DEF[s.type].rng + EXPLORE.towerExtra : 0;
    if (d < Math.max(EXPLORE.baseSafe, rng) + s.size / 2) return false;
  }
  if (G.relics) for (const c of G.relics.chests) if (guarded(c) && canSee(c) && Math.hypot(c.x + c.size / 2 - x, c.y + c.size / 2 - y) < 9) return false;
  for (const a of u.exAvoid || []) if (a.until > G.time && Math.hypot(a.x - x, a.y - y) < a.r) return false;
  for (const o of enemies(u)) if (Math.hypot(o.x - x, o.y - y) < EXPLORE.troopSee + 3) return false;
  return true;
}

// Próximo ponto ainda não visto: o mais perto do Explorador, dentro do anel liberado
export function pickGoal(u, keep) {
  const bad = new Set(u.exBad || []);
  const others = G.units.filter(o => o !== u && o.team === u.team && o.explore && o.exGoal).map(o => o.exGoal);
  const bx = keep.x + keep.size / 2, by = keep.y + keep.size / 2, g = EXPLORE.grid;
  let best = null, bestS = 1e9;
  for (let y = 3; y < N; y += g) for (let x = 3; x < N; x += g) {
    if (tileSeen(x, y) || bad.has(x + ',' + y)) continue;
    if (Math.hypot(x - bx, y - by) > u.exRing) continue;
    const i = tileIndex(x, y);
    if (!canWalk(i, u.team)) continue;
    if (others.some(([ox, oy]) => Math.hypot(ox - x, oy - y) < g * 2)) continue;
    const s = Math.hypot(x - u.x, y - u.y);
    if (s >= bestS || !safePoint(u, x, y)) continue;
    bestS = s; best = [x, y];
  }
  return best;
}

export function setExplore(units, on) {
  if (on && !fogOn()) { toast('Sem névoa não há o que explorar'); return; }
  const keep = on && units[0] && keepOf(units[0]);
  for (const u of units) {
    u.explore = !!on; u.exGoal = null; u.exBack = false; u.exWait = 0; u.exRest = 0;
    if (on) { u.exRing = EXPLORE.ring0; u.exAvoid = u.exAvoid || []; u.exBad = []; u.exHits = u.exHits || []; u.exHitSeen = u.lastHit ?? -99; u.state = 'idle'; u.target = null; u.path = null; }
  }
  if (on && !keep) units.forEach(u => { u.explore = false; });
  if (on) toast(units.length > 1 ? 'Exploradores explorando sozinhos' : 'Explorador explorando sozinho · qualquer ordem sua interrompe');
}

function retreat(u, keep) {
  const now = G.time;
  u.exHits = (u.exHits || []).filter(t => now - t < EXPLORE.hitsWindow); u.exHits.push(now);
  (u.exAvoid ||= []).push({ x: u.x, y: u.y, r: EXPLORE.avoidR, until: now + EXPLORE.avoidTime });
  u.exAvoid = u.exAvoid.filter(a => a.until > now);
  u.exGoal = null; u.exBack = true; u.exWait = 0;
  u.state = 'idle'; u.target = null; u.path = null;
  moveUnits([u], Math.floor(keep.x + keep.size / 2), Math.floor(keep.y + keep.size / 2));
  if (u.exHits.length >= EXPLORE.hitsMax) {
    u.explore = false;
    toast('Explorador atacado de novo: voltou à Base e parou de explorar', 1);
  } else toast('Explorador atacado: voltando à Base', 1);
}

export function updateScout(u, dt) {
  if (u.team !== 0) return;
  u.exThink = (u.exThink ?? 0) - dt;
  if (u.exThink > 0) return;
  u.exThink = EXPLORE.think;
  if (!u.explore) {   // dica: uma vez, com o Explorador parado e névoa
    if (u.state === 'idle' && fogOn() && G.time > 45) hint('explore');
    return;
  }
  const keep = keepOf(u);
  if (!fogOn() || !keep) { u.explore = false; return; }

  // 1) Dano ou tropa inimiga perto: recua
  const hitNow = (u.lastHit ?? -99) > (u.exHitSeen ?? -99);
  const foes = enemies(u);
  const close = foes.some(o => Math.hypot(o.x - u.x, o.y - u.y) < EXPLORE.troopHit);
  if (!u.exBack && (hitNow || close)) { u.exHitSeen = u.lastHit ?? -99; retreat(u, keep); return; }
  if (hitNow) u.exHitSeen = u.lastHit;

  // 2) Voltando à Base: chegou? espera um pouco
  if (u.exBack) {
    if (u.state === 'move') return;
    if (!u.exWait) { u.exWait = G.time + EXPLORE.wait; return; }
    if (G.time < u.exWait) return;
    u.exBack = false; u.exWait = 0;
  }

  // 3) Tropa à vista (a 9 casas): cancela o passo e marca o lugar
  if (foes.some(o => Math.hypot(o.x - u.x, o.y - u.y) < EXPLORE.troopSee)) {
    const o = foes[0];
    (u.exAvoid ||= []).push({ x: o.x, y: o.y, r: EXPLORE.avoidR - 2, until: G.time + 90 });
    u.exGoal = null; u.state = 'idle'; u.path = null;
    moveUnits([u], Math.floor(keep.x + keep.size / 2), Math.floor(keep.y + keep.size / 2));
    u.exBack = true; u.exWait = G.time + 20;
    return;
  }

  // 4) Andando: nada a fazer; o destino atual ficou perigoso? troca
  if (u.state === 'move') {
    if (u.exGoal && !safePoint(u, u.exGoal[0], u.exGoal[1])) { u.exGoal = null; u.state = 'idle'; u.path = null; }
    return;
  }
  // Chegou (ou não deu): se ainda não viu, o ponto não presta
  if (u.exGoal) {
    if (!tileSeen(u.exGoal[0], u.exGoal[1])) (u.exBad ||= []).push(u.exGoal.join(','));
    u.exGoal = null; u.exRest = G.time + EXPLORE.pause;
  }
  if (u.exRest > G.time) return;
  let goal = pickGoal(u, keep);
  if (!goal) {   // anel acabou: amplia até cobrir o mapa
    if (u.exRing < N * 1.5) { u.exRing += EXPLORE.ringStep; return; }
    u.explore = false; u.exBack = true; u.exWait = G.time + 1;
    moveUnits([u], Math.floor(keep.x + keep.size / 2), Math.floor(keep.y + keep.size / 2));
    toast('Exploração concluída: o resto fica perto demais do inimigo ou fechado', 1);
    return;
  }
  u.exGoal = goal;
  moveUnits([u], goal[0], goal[1]);
}
