// =====================================================================
// COMBATE
// =====================================================================
import { DEF } from './config.js';
import { G } from './state.js';
import { distanceTo, findPath } from './pathfinding.js';
import { followPath, stepTowards, faceTarget } from './movement.js';
import { kill } from './entities.js';
import { toast } from './ui.js';
import { raid } from './enemy.js';

// Unidade inimiga mais próxima de "pos" dentro de "radius"
export function nearestEnemy(pos, team, radius) {
  let best = null, bestD = radius;
  for (const o of G.units) {
    if (o.team === team || o.dead) continue;
    const d = Math.hypot(o.x - pos.x, o.y - pos.y);
    if (d < bestD) { bestD = d; best = o; }
  }
  return best;
}

export function damage(target, amount, source) {
  if (target.dead) return;
  target.hp -= amount;
  target.hitFlash = 0.15;
  // Soldados parados (ou inimigos andando) revidam
  if (target.kind === 'u' && source && !source.dead && target.type !== 'villager' &&
      (target.state === 'idle' || (target.state === 'move' && target.team === 1))) {
    target.state = 'attack'; target.target = source; target.path = null;
  }
  if (target.team === 0 && source && source.team === 1) {
    // Guarda onde foi o ataque (para o botão "Ir até o ataque" e o minimapa)
    const x = target.size ? target.x + target.size / 2 : target.x, y = target.size ? target.y + target.size / 2 : target.y;
    G.alertAt = { x, y, time: G.time };
    if (G.time - G.lastAlert > 10) { G.lastAlert = G.time; toast('Você está sendo atacado!'); }
  }
  if (target.hp <= 0) kill(target);
}

function shootArrow(x0, y0, x1, y1, height = 14) {
  G.effects.push({ kind: 'arrow', x0, y0, x1, y1, height, t: 0, duration: 0.3 });
}

// Atualiza uma unidade no estado 'attack'
export function updateAttack(u, dt) {
  const t = u.target;
  if (!t || t.dead) {
    u.target = null; u.state = 'idle'; u.path = null;
    if (u.raider) raid(u);
    return;
  }
  const d = DEF[u.type], dist = distanceTo(u, t);
  const tx = t.size ? t.x + t.size / 2 : t.x, ty = t.size ? t.y + t.size / 2 : t.y;

  // No alcance: ataca
  if (dist <= d.rng + (t.size ? 0 : 0.2)) {
    u.path = null;
    faceTarget(u, tx, ty);
    if (u.cooldown <= 0) {
      u.cooldown = d.cd; u.attackAnim = 0.3;
      if (d.rng > 1.5) shootArrow(u.x, u.y, tx, ty);
      damage(t, d.dmg, u);
    }
    return;
  }
  // Inimigo perto: persegue em linha reta
  if (!t.size && dist < 2.6) { stepTowards(u, t.x, t.y, dt); return; }
  // Longe: usa caminho, recalculando a cada 1 s (o alvo pode se mexer)
  u.repathTimer -= dt;
  if (!u.path || u.repathTimer <= 0) {
    u.repathTimer = 1;
    u.path = findPath(u.x, u.y, t.size ? t : { x: Math.floor(t.x), y: Math.floor(t.y), size: 1 });
    if (!u.path) { u.state = 'idle'; u.target = null; return; }
  }
  followPath(u, dt);
}

// Construções com defesa (castelo, fortaleza) atiram sozinhas
export function updateBuildingDefense(b, dt) {
  const d = DEF[b.type];
  if (!d.rng) return;
  b.cooldown -= dt;
  if (b.cooldown > 0) return;
  const center = { x: b.x + b.size / 2, y: b.y + b.size / 2 };
  const e = nearestEnemy(center, b.team, d.rng + 1.5);
  if (!e) return;
  b.cooldown = d.cd;
  shootArrow(center.x, center.y, e.x, e.y, 40);
  damage(e, d.dmg, b);
}
