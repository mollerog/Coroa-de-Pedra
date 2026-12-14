// =====================================================================
// COMBATE
// =====================================================================
import { DEF, AGES } from './config.js';
import { G, tileIndex, cityOn, aiTeam } from './state.js';
import { distanceTo, findPath } from './pathfinding.js';
import { followPath, stepTowards, faceTarget } from './movement.js';
import { kill } from './entities.js';
import { toast } from './ui.js';
import { raid } from './enemy.js';
import { sfx } from './audio.js';
import { tileVisible, canSee, fogOn } from './fog.js';
import { worldToScreen } from './camera.js';
import { view } from './state.js';

// Som só do que está na tela (e fora da névoa)
function audible(x, y) {
  const [sx, sy] = worldToScreen(x, y);
  return sx > -40 && sx < view.w + 40 && sy > -40 && sy < view.h + 40 && tileVisible(x, y);
}

// Este time vê agora a casa (x, y)? Jogador: a névoa dele (sem névoa, tudo).
// IA: a visão própria (G.aiVis do Vermelho; G.aiVis0 do Azul no Debug IAs),
// que a IA refaz a cada vez que pensa (~1 s).
export function teamSees(team, x, y) {
  const i = tileIndex(Math.floor(x), Math.floor(y));
  if (!aiTeam(team)) return !fogOn() || G.fog.vis[i] === 1;
  const vis = team === 1 ? G.aiVis : G.aiVis0;
  return !vis || vis[i] === 1;
}

// Unidade inimiga mais próxima de "pos" dentro de "radius"
// (seen: só as que o time vê agora, para as defesas)
export function nearestEnemy(pos, team, radius, seen = false) {
  let best = null, bestD = radius;
  for (const o of G.units) {
    if (o.team === team || o.dead) continue;
    if (seen && !teamSees(team, o.x, o.y)) continue;
    const d = Math.hypot(o.x - pos.x, o.y - pos.y);
    if (d < bestD) { bestD = d; best = o; }
  }
  return best;
}

// Alvo para quem está em combate: soldados/arqueiros primeiro, aldeões depois
export function nearestThreat(pos, team, radius) {
  let best = null, bestD = radius;
  for (const o of G.units) {
    if (o.team === team || o.dead) continue;
    const d = Math.hypot(o.x - pos.x, o.y - pos.y) + (o.type === 'villager' ? 3 : 0);
    if (d < bestD) { bestD = d; best = o; }
  }
  return best;
}

// Máquina de cerco parada: próximo alvo AO ALCANCE (não sai andando atrás de nada).
// Prédio primeiro (é para isso que ela serve), senão a tropa mais perto.
export function siegeTarget(u) {
  const rng = rangeOf(u);
  let best = null, bestD = rng + 0.01;
  for (const b of G.buildings) {
    if (b.team === u.team || b.dead || !canSee(b)) continue;
    const d = distanceTo(u, b);
    if (d < bestD) { bestD = d; best = b; }
  }
  if (best) return best;
  const e = nearestThreat(u, u.team, rng + 0.2);
  return e && canSee(e) ? e : null;
}

// Unidade que luta (aldeão e curandeiro não)
// O Explorador do inimigo não conta como tropa: não revida, não socorre e não entra no exército dele
export const isFighter = u => !!u && u.kind === 'u' && u.type !== 'villager' && !DEF[u.type].support && !(u.type === 'scout' && aiTeam(u.team));

// ---------- dano: base + pesquisa + bônus do triângulo - armadura ----------
const isTroop = e => e && e.kind === 'u' && e.type !== 'villager';
export function armorOf(target) {
  return isTroop(target) ? G.tech[target.team].armor : 0;
}
const SIEGE_MELEE_BONUS = 12;   // corpo a corpo desmonta máquina de cerco rápido
export function attackOf(u, target) {
  const d = DEF[u.type], tech = G.tech[u.team];
  let dmg = d.dmg;
  if (u.type !== 'villager' && !d.siege) dmg += d.melee ? tech.melee * 2 : tech.ranged;
  if (target && target.kind === 'u' && d.bonus) dmg += d.bonus[target.type] || (DEF[target.type].mounted && d.bonus.cavalry) || 0;   // bônus contra Cavaleiro vale para todo montado
  if (target && target.kind === 'b' && d.vsBuilding) dmg += d.vsBuilding;
  if (target && target.kind === 'u' && d.melee && DEF[target.type].siege) dmg += SIEGE_MELEE_BONUS;
  return Math.max(1, dmg - armorOf(target));
}

// Está marchando para lutar? (atacante da IA ou "atacar movendo" do jogador)
export const isAggressive = u => !!(u.raider || u.amove);

export function damage(target, amount, source) {
  if (target.dead) return;
  target.hp -= amount;
  target.hitFlash = 0.15;
  target.lastHit = G.time;   // reparo e cura da Capela esperam o combate acabar
  if (source) source.lastStrike = G.time;   // atacante da IA batendo não conta como travado
  // Revide: soldados parados revidam. Quem marcha para lutar também
  // (mesmo andando ou atacando um prédio): unidade que bate tem prioridade.
  if (isFighter(target) && source && !source.dead && source.kind === 'u') {
    const aggressive = isAggressive(target) || aiTeam(target.team);
    const busyWithBuilding = target.state === 'attack' && target.target && target.target.kind === 'b';
    if (target.state === 'idle' || (aggressive && (target.state === 'move' || busyWithBuilding))) {
      target.state = 'attack'; target.target = source; target.path = null;
    }
  }
  // Pedido de ajuda: militares parados perto de quem apanhou vão socorrer
  if (source && !source.dead && source.kind === 'u' && source.team !== target.team) callForHelp(target, source);
  if (target.team === 0 && source && source.team === 1) {
    // Guarda onde foi o ataque (para o botão "Ir até o ataque" e o minimapa)
    const x = target.size ? target.x + target.size / 2 : target.x, y = target.size ? target.y + target.size / 2 : target.y;
    G.alertAt = { x, y, time: G.time };
    if (G.time - G.lastAlert > 10) { G.lastAlert = G.time; toast('Você está sendo atacado!', 2); sfx('alert'); }
  }
  if (target.hp <= 0) kill(target);
}

const HELP_RADIUS = 7;
function callForHelp(victim, attacker) {
  const vx = victim.size ? victim.x + victim.size / 2 : victim.x, vy = victim.size ? victim.y + victim.size / 2 : victim.y;
  for (const o of G.units) {
    if (o.team !== victim.team || !isFighter(o) || o.state !== 'idle' || o === victim) continue;
    if (Math.hypot(o.x - vx, o.y - vy) > HELP_RADIUS) continue;
    o.state = 'attack'; o.target = attacker; o.path = null; o.repathTimer = 0;
  }
}

function shootArrow(x0, y0, x1, y1, height = 14) {
  G.effects.push({ kind: 'arrow', x0, y0, x1, y1, height, t: 0, duration: 0.3 });
  if (audible(x0, y0) || audible(x1, y1)) sfx('arrow');
}

// Pedra da catapulta (arco alto) ou bala da bombarda (rasante, com fumaça)
function shootSiege(u, tx, ty) {
  const ball = u.type === 'bombard';
  G.effects.push({ kind: ball ? 'ball' : 'rock', x0: u.x, y0: u.y, x1: tx, y1: ty, t: 0, duration: ball ? 0.35 : 0.8 });
  if (ball) G.effects.push({ kind: 'smoke', x: u.x + (u.face || 1) * 0.4, y: u.y - (u.face || 1) * 0.4, t: 0, duration: 0.9 });
  G.effects.push({ kind: 'dust', x: tx, y: ty, t: -(ball ? 0.35 : 0.8), duration: 0.6 });
  if (audible(u.x, u.y) || audible(tx, ty)) sfx(ball ? 'boom' : 'thud');
}
function shootGun(u, tx, ty) {
  G.effects.push({ kind: 'smoke', x: u.x + (u.face || 1) * 0.35, y: u.y - (u.face || 1) * 0.35, t: 0, duration: 0.7, small: true });
  G.effects.push({ kind: 'tracer', x0: u.x, y0: u.y, x1: tx, y1: ty, t: 0, duration: 0.12 });
  if (audible(u.x, u.y)) sfx('shot');
}
// Catapulta: quem está perto do alvo também leva metade do dano
function splashAround(u, t, tx, ty, r) {
  for (const o of [...G.units]) {
    if (o === t || o.team === u.team || o.dead) continue;
    if (Math.hypot(o.x - tx, o.y - ty) <= r) damage(o, Math.max(1, Math.round(attackOf(u, o) / 2)), u);
  }
}

// Alcance com pesquisas (Arco longo: arqueiro +1)
export const rangeOf = u => DEF[u.type].rng + ((u.type === 'archer' && cityOn(u.team, 'longbow')) || (u.type === 'catapult' && cityOn(u.team, 'counterweight')) ? 1 : 0);

// Atualiza uma unidade no estado 'attack'
export function updateAttack(u, dt) {
  if (DEF[u.type].support) { u.state = 'idle'; u.target = null; u.path = null; return; }   // curandeiro não ataca
  const t = u.target;
  if (!t || t.dead) { endFight(u); return; }
  const d = DEF[u.type], dist = distanceTo(u, t), rng = rangeOf(u);
  const tx = t.size ? t.x + t.size / 2 : t.x, ty = t.size ? t.y + t.size / 2 : t.y;

  // Arqueiro a cavalo: recarregando com inimigo de corpo a corpo colado, recua
  if (d.kite && u.cooldown > 0.25 && kiteAway(u, dt)) return;

  // No alcance: ataca
  if (dist <= rng + (t.size ? 0 : 0.2)) {
    u.path = null;
    faceTarget(u, tx, ty);
    if (u.cooldown <= 0) {
      u.cooldown = d.cd; u.attackAnim = 0.3;
      const charged = d.charge && chargeReady(u);   // carga: antes de damage(), que marca lastStrike
      if (d.charge) u.chargeRun = 0;
      if (charged) { G.effects.push({ kind: 'dust', x: t.x, y: t.y, t: 0, duration: 0.5 }); if (audible(u.x, u.y)) sfx('thud'); }
      if (d.siege) shootSiege(u, tx, ty);
      else if (u.type === 'arquebus') shootGun(u, tx, ty);
      else if (d.rng > 1.5) shootArrow(u.x, u.y, tx, ty);
      else if (audible(u.x, u.y)) sfx('hit');
      damage(t, attackOf(u, t) + (charged ? d.charge.dmg : 0), u);
      if (d.splash) splashAround(u, t, tx, ty, d.splash);
    }
    return;
  }
  if (d.charge) u.chargeRun = (u.chargeRun || 0) + d.spd * dt;   // correndo até o alvo: junta a carga
  // Inimigo perto: persegue em linha reta
  // (se tem muralha no meio, não dá: cai no caminho, que acha a peça a quebrar)
  if (!t.size && dist < 2.6 && stepTowards(u, t.x, t.y, dt)) return;
  // Longe: usa caminho, recalculando a cada 1 s (o alvo pode se mexer)
  u.repathTimer -= dt;
  if (!u.path || u.repathTimer <= 0) {
    u.repathTimer = 1;
    const goal = t.size ? t : { x: Math.floor(t.x), y: Math.floor(t.y), size: 1 };
    u.path = findPath(u.x, u.y, goal, false, false, u.team);
    if (!u.path) {
      // Sem caminho: se for por causa de muralha, quebra a peça que fica no caminho
      const wall = wallInTheWay(u, goal);
      if (wall) { u.target = wall; u.path = null; u.repathTimer = 0; return; }
      endFight(u); return;
    }
  }
  followPath(u, dt);
}

// Carga do Lanceiro a cavalo: correu "run" casas e não bate há "rest" s
// (o desenho também usa isto: lança abaixada = carga pronta)
export function chargeReady(u) {
  const c = DEF[u.type].charge;
  return !!c && (u.chargeRun || 0) >= c.run && G.time - (u.lastStrike ?? -99) >= c.rest;
}

// Recua (direto para trás, senão de lado) do inimigo de corpo a corpo mais perto
const KITE_RADIUS = 1.8;
function kiteAway(u, dt) {
  let near = null, nd = KITE_RADIUS;
  for (const o of G.units) {
    if (o.team === u.team || o.dead || !DEF[o.type].melee || !isFighter(o)) continue;
    const d = Math.hypot(o.x - u.x, o.y - u.y);
    if (d < nd) { nd = d; near = o; }
  }
  if (!near) return false;
  const a = Math.atan2(u.y - near.y, u.x - near.x);
  for (const turn of [0, 0.9, -0.9, 1.6, -1.6]) {
    if (stepTowards(u, u.x + Math.cos(a + turn) * 2, u.y + Math.sin(a + turn) * 2, dt)) { u.path = null; return true; }
  }
  return false;
}

// Primeira muralha/portão inimigo no caminho mais barato até o objetivo
function wallInTheWay(u, goal) {
  const path = findPath(u.x, u.y, goal, false, false, u.team, true);
  if (!path) return null;
  for (const [x, y] of path) {
    const o = G.objectAt[tileIndex(x, y)];
    if (o && o.kind === 'b' && (o.wall || o.gate) && o.team !== u.team && !o.dead) return o;
  }
  return null;
}

// Balista: máquina de cerco primeiro, depois cavaleiro, depois o mais perto
const HEAVY_RANK = u => DEF[u.type].siege ? 0 : DEF[u.type].mounted ? 1 : 2;
function heavyTarget(pos, team, radius) {
  let best = null, bestR = 3, bestD = radius;
  for (const o of G.units) {
    if (o.team === team || o.dead || !teamSees(team, o.x, o.y)) continue;   // só o que o time vê
    const d = Math.hypot(o.x - pos.x, o.y - pos.y);
    if (d >= radius) continue;
    const r = HEAVY_RANK(o);
    if (r < bestR || (r === bestR && d < bestD)) { best = o; bestR = r; bestD = d; }
  }
  return best;
}

// Construções com defesa (castelo, fortaleza) atiram sozinhas
export function updateBuildingDefense(b, dt) {
  // A Base atira conforme a era (a tenda da Era I não atira)
  const d = DEF[b.type].base ? AGES[(G.age ? G.age[b.team] : 1) - 1].base : DEF[b.type];
  if (!d.rng) return;
  b.cooldown -= dt;
  if (b.cooldown > 0) return;
  const center = { x: b.x + b.size / 2, y: b.y + b.size / 2 };
  const r = d.rng + (cityOn(b.team, 'arrowslits') ? 1 : 0) + 1.5;   // Seteiras: +1
  // Torre, Balista e Base só atiram no que o dono vê agora (decisão de 14/12)
  const e = d.heavy ? heavyTarget(center, b.team, r) : nearestEnemy(center, b.team, r, true);
  if (!e) return;
  b.cooldown = d.cd;
  shootArrow(center.x, center.y, e.x, e.y, d.heavy ? 60 : 40);
  const bonus = d.bonus ? d.bonus[e.type] || (DEF[e.type].mounted && d.bonus.cavalry) || 0 : 0;   // bônus contra Cavaleiro vale para todo montado (como em attackOf)
  damage(e, Math.max(1, d.dmg + bonus + G.tech[b.team].ranged - armorOf(e)), b);
}

// Acabou a luta (alvo morreu ou ficou inalcançável): atacante da IA escolhe
// o próximo alvo; "atacar movendo" continua até o destino.
export function endFight(u) {
  u.target = null; u.state = 'idle'; u.path = null;
  if (u.raider) { raid(u); return; }
  if (u.amove) {
    const dest = u.amove;
    u.path = findPath(u.x, u.y, { x: dest[0], y: dest[1] }, true, false, u.team) || findPath(u.x, u.y, { x: dest[0], y: dest[1], size: 1 }, false, true, u.team);
    if (u.path && u.path.length) { u.state = 'move'; u.amove = dest; u.checkTimer = 0; u.stuckCount = 0; }
    else u.amove = null;
  }
}

// Enquanto marcha ou bate num prédio, quem é agressivo olha em volta
// (chamado a cada 0,5 s): se aparece uma unidade inimiga perto, vai lutar.
export function lookForFight(u) {
  if (!isAggressive(u) || !isFighter(u) || DEF[u.type].siege) return;   // máquina segue no prédio
  const busyWithBuilding = u.state === 'attack' && u.target && u.target.kind === 'b';
  if (u.state !== 'move' && !busyWithBuilding) return;
  const e = nearestThreat(u, u.team, 6);
  if (e) { u.state = 'attack'; u.target = e; u.path = null; u.repathTimer = 0; }
}
