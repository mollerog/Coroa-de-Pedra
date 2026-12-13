// =====================================================================
// COMPORTAMENTO DAS UNIDADES
// Cada unidade tem um "state" e esta parte decide o que ela faz a cada
// quadro: andar, coletar, construir ou atacar.
// =====================================================================
import { DEF, BUILDINGS, RESOURCES, RESOURCE_NAMES, RESOURCE_SEARCH_RADIUS, CARRY_CAPACITY } from './config.js';
import { G } from './state.js';
import { distanceTo } from './pathfinding.js';
import { reach, updateMove, faceTarget } from './movement.js';
import { updateAttack, nearestEnemy } from './combat.js';
import { removeResource } from './entities.js';
import { raid } from './enemy.js';
import { toast } from './ui.js';

const WORK_RANGE = 0.9;   // distância para coletar/construir/entregar

export function updateUnit(u, dt) {
  u.cooldown -= dt;
  u.walking = false;
  u.working = false;
  if (u.hitFlash > 0) u.hitFlash -= dt;
  if (u.attackAnim > 0) u.attackAnim -= dt;

  // A cada 0,5 s, unidades militares paradas procuram inimigos por perto
  u.thinkTimer -= dt;
  if (u.thinkTimer <= 0) {
    u.thinkTimer = 0.5;
    if (u.state === 'idle' && (u.type !== 'villager' || u.team === 1)) {
      const e = nearestEnemy(u, u.team, u.team === 1 ? 7 : 6);
      if (e) { u.state = 'attack'; u.target = e; u.path = null; }
      else if (u.raider) raid(u);
    }
  }

  switch (u.state) {
    case 'move':   updateMove(u, dt); break;
    case 'gather': updateGather(u, dt); break;
    case 'build':  updateBuild(u, dt); break;
    case 'attack': updateAttack(u, dt); break;
  }
}

// ---------------------------------------------------------------------
// COLETA
// Fases: 'go' (indo até o recurso) -> 'work' (coletando)
//        -> 'drop' (levando ao Castelo/Depósito) -> volta para 'go'
// ---------------------------------------------------------------------
export function startGather(u, resource) {
  u.state = 'gather';
  u.gatherType = resource.type;
  u.target = resource;
  u.phase = 'go';
  u.path = null;
  u.skip = null;
  u.job = null;
  u.home = { x: resource.x + 0.5, y: resource.y + 0.5 };
}

function nearestDropOff(u) {
  let best = null, bestD = 1e9;
  for (const b of G.buildings) {
    if (b.team !== 0 || b.progress < 1 || !BUILDINGS[b.type].drop) continue;
    const d = distanceTo(u, b);
    if (d < bestD) { bestD = d; best = b; }
  }
  return best;
}

// Procura outro recurso do mesmo tipo perto de onde o aldeão estava
// coletando (u.home), preferindo os que têm menos gente trabalhando.
function findNextResource(u, type) {
  const home = u.home || u;
  let best = null, bestScore = 1e9;
  for (const r of G.resources) {
    if (r.type !== type || (u.skip && u.skip.has(r))) continue;
    const d = Math.hypot(r.x + 0.5 - home.x, r.y + 0.5 - home.y);
    if (d > RESOURCE_SEARCH_RADIUS) continue;
    let busy = 0;
    for (const v of G.units) if (v !== u && v.state === 'gather' && v.target === r) busy++;
    const score = d + busy * 1.5;
    if (score < bestScore) { bestScore = score; best = r; }
  }
  return best;
}

function stopNoResources(u) {
  u.state = 'idle';
  if (G.time - (G.noResourceToastAt ?? -99) > 6) {
    G.noResourceToastAt = G.time;
    toast(`Aldeão parado: acabou ${RESOURCE_NAMES[RESOURCES[u.gatherType].gives]} por perto`);
  }
}

function updateGather(u, dt) {
  // Entregando
  if (u.phase === 'drop') {
    let b = u.dropOff;
    if (!b || b.dead) {
      b = u.dropOff = nearestDropOff(u);
      u.path = null;
      if (!b) { u.state = 'idle'; toast('Sem Castelo ou Depósito para entregar recursos'); return; }
    }
    const k = reach(u, b, WORK_RANGE, dt);
    if (k === 1) {
      if (u.carry) G.res[u.carryType] += u.carry;
      u.carry = 0; u.phase = 'go'; u.dropOff = null;
    } else if (k < 0) u.state = 'idle';
    return;
  }

  // Recurso acabou? Procura outro.
  let r = u.target;
  if (!r || r.dead) {
    r = u.target = findNextResource(u, u.gatherType);
    u.path = null; u.phase = 'go';
    if (!r) { if (u.carry) u.phase = 'drop'; else stopNoResources(u); return; }
  }

  // Indo até o recurso
  if (u.phase !== 'work') {
    const k = reach(u, r, WORK_RANGE, dt);
    if (k === 1) { u.phase = 'work'; u.workTimer = 0; u.skip = null; u.home = { x: r.x + 0.5, y: r.y + 0.5 }; }
    else if (k < 0) { (u.skip ||= new Set()).add(r); u.target = null; } // inalcançável: tenta outro
    return;
  }

  // Coletando
  if (distanceTo(u, r) > 1) { u.phase = 'go'; return; }
  faceTarget(u, r.x + 0.5, r.y + 0.5);
  u.working = true;
  u.workTimer += dt;
  if (u.workTimer < RESOURCES[r.type].gatherTime) return;
  u.workTimer = 0;
  const kind = RESOURCES[r.type].gives;
  if (u.carryType !== kind) { u.carry = 0; u.carryType = kind; }
  r.amount--; u.carry++;
  if (r.amount <= 0) removeResource(r);
  if (u.carry >= CARRY_CAPACITY) { u.phase = 'drop'; u.dropOff = null; u.path = null; }
}

// ---------------------------------------------------------------------
// CONSTRUÇÃO
// Se o aldeão estava coletando, ele guarda essa tarefa em u.job e volta
// para ela quando a obra termina.
// ---------------------------------------------------------------------
export function startBuild(u, building) {
  if (u.state === 'gather' && u.gatherType) u.job = { gatherType: u.gatherType, home: u.home };
  else if (u.state !== 'build') u.job = null;
  u.state = 'build'; u.target = building; u.path = null;
}

function resumeJob(u) {
  if (!u.job) { u.state = 'idle'; return; }
  u.state = 'gather'; u.gatherType = u.job.gatherType; u.home = u.job.home;
  u.target = null; u.phase = 'go'; u.path = null; u.job = null;
}

function updateBuild(u, dt) {
  const b = u.target;
  if (!b || b.dead || b.progress >= 1) { resumeJob(u); return; }
  const k = reach(u, b, WORK_RANGE, dt);
  if (k < 0) { resumeJob(u); return; }
  if (k !== 1) return;
  u.working = true;
  faceTarget(u, b.x + b.size / 2, b.y + b.size / 2);
  const bt = DEF[b.type].buildTime;
  b.progress = Math.min(1, b.progress + dt / bt);
  b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.9 * dt / bt);
  if (b.progress >= 1) { toast(DEF[b.type].name + ' concluído'); finishBuilding(b); }
}

function finishBuilding(b) {
  for (const u of G.units) {
    if (u.state !== 'build' || u.target !== b) continue;
    if (u.job) { resumeJob(u); continue; }
    u.state = 'idle';
    // Quem construiu um Depósito já começa a coletar o recurso mais próximo dele
    if (b.type === 'store') {
      let best = null, bestD = 8;
      for (const r of G.resources) {
        if (r.type === 'berry') continue;
        const d = Math.hypot(b.x + b.size / 2 - r.x - 0.5, b.y + b.size / 2 - r.y - 0.5);
        if (d < bestD) { bestD = d; best = r; }
      }
      if (best) startGather(u, best);
    }
  }
}
