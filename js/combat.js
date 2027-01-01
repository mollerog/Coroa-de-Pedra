// =====================================================================
// COMBATE
// =====================================================================
import { DEF, ELITE, HEIGHT, STANCE, STANCE_DEFAULT, ANIMALS, CONVERT, DIFFICULTY, RELICS, SIEGE_PIN, STURDY, WARD, REVOLT, CHARIOT_CHARGE, ROYAL_SAPPERS, EGYPT_TECH, MEDIEVAL_TECH } from './config.js';
import { G, tileIndex, cityOn, aiTeam, monBonus, relicBonus, towerUp, aiOf, shipStats, shipTier, troopStats, mover } from './state.js';
import { distanceTo, findPath, sameLand } from './pathfinding.js';
import { followPath, stepTowards, faceTarget } from './movement.js';
import { kill } from './entities.js';
import { elevAt, hasRelief } from './relief.js';
import { canShoot, crossed, hasSerra } from './serra.js';
import { toast } from './ui.js';
import { raid } from './enemy.js';
import { isRam, ramPower, ramShield } from './ariete.js';
import { defenseOf, extraArrows, resumeWork } from './abrigo.js';
import { defending, defendOn, militia, villagerHurt } from './fuga.js';
import { animalHurt, afterKill } from './fauna.js';
import { nearestGuard } from './reliquias.js';
import { startGather } from './units.js';
import { shipHit } from './navio.js';
import { atHome, covered, wardHelp } from './guarda.js';
import { beingTamed, fearOf, pounce, unseen } from './feras.js';
import { sfx } from './audio.js';
import { ambushHit, canDevour, dealtMul, devoured, furyCooldown, poison, reachOf, takenMul } from './poderes.js';
import { tileVisible, canSee, fogOn } from './fog.js';
import { worldToScreen } from './camera.js';
import { view } from './state.js';
import { noteLoss } from './stats.js';
// Mercenários do Egito: o lançador atira o bastão de arremesso e o dardeiro, a azagaia (o resto é igual)
const EG_SHOT = { slinger: 'eg_throwstick', paveser: 'eg_javelin', crossbow: 'eg_composite', arquebus: 'eg_slinger', stonetower: 'eg_composite' };   // o que cada atirador egípcio lança

// Som só do que está na tela (e fora da névoa)
function audible(x, y) {
  if (G.showcase) return false;   // Debug vitrine: os tiros se repetem sem parar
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

// Barco fica na água: quem está em terra só mira nele se já estiver ao alcance (não há caminho até lá,
// e a tropa ficaria parada na margem). Prédio (pos sem type) atira pelo próprio alcance; a Galé navega (navio.js).
// O mesmo vale para quem está noutra ilha.
// Serra ou ravina no meio: só vira alvo sozinho quem dá para acertar daqui (ninguém dá a volta atrás dele)
const walled = (pos, o, rng) => hasSerra() && (!canShoot(pos, o, rng) || (!canShoot(pos, o, 1) && distanceTo(pos, o) > rng + 0.2));
const outOfReach = (pos, o) => !!pos.type && ((!DEF[pos.type].ship && (!!DEF[o.type].boat || !sameLand(pos, o)) && Math.hypot(o.x - pos.x, o.y - pos.y) > rangeOf(pos) + 0.2) || walled(pos, o, rangeOf(pos)));

// Está sendo convertida por um Sacerdote deste time (conversao.js renova a marca): a luta automática poupa
export const spared = (team, o) => o.spBy === team && o.spUntil > G.time && o.hp <= o.maxHp * CONVERT.spare;

// Unidade inimiga mais próxima de "pos" dentro de "radius"
// (seen: só as que o time vê agora, para as defesas)
export function nearestEnemy(pos, team, radius, seen = false, over = 0) {
  let best = null, bestD = radius, last = null;
  for (const o of G.units) {
    if (o.team === team || o.dead || Math.abs(o.x - pos.x) >= radius || Math.abs(o.y - pos.y) >= radius) continue;   // longe: descarta antes das contas caras
    if (unseen(o, team) || outOfReach(pos, o) || (over && !canShoot(pos, o, over))) continue;
    if (seen && !teamSees(team, o.x, o.y)) continue;
    const d = Math.hypot(o.x - pos.x, o.y - pos.y);
    if (seen && d < radius && spared(team, o)) { last = o; continue; }   // defesa: em quem está sendo convertido, só se não houver outro
    if (d < bestD) { bestD = d; best = o; }
  }
  return best || last;
}

// Alvo para quem está em combate: soldados/arqueiros primeiro, aldeões depois (só o que o time vê)
// IA que reage ao seu exército (Normal e Difícil): cavalaria e atiradores vão antes no Sacerdote inimigo que viram
// Alcance mínimo (Catapulta e Bombarda): tropa ou bicho perto demais para ela acertar
export const tooClose = (u, t) => !!t && !t.size && !!u.type && Math.hypot(t.x - u.x, t.y - u.y) < (DEF[u.type].minRng || 0);
// Soldado inimigo encostado na máquina: ela não atira em nada, nem em prédio (o Explorador não conta)
export const pinned = u => !!DEF[u.type].minRng && G.units.some(o => o.team !== u.team && !o.dead && o.type !== 'scout' && isFighter(o) && !unseen(o, u.team) && Math.hypot(o.x - u.x, o.y - u.y) < SIEGE_PIN);
const huntsPriest = (pos, team) => !!pos.type && aiTeam(team) && (DEF[pos.type].mounted || DEF[pos.type].rng > 1.5) && !DEF[pos.type].siege && DIFFICULTY[aiOf(team).level].counter > 0;
// Alvo preferido dos personagens egípcios (Debug expansão). Só muda a escolha entre quem já está no raio:
// o valor devolvido segue abaixo do raio. Ordem sua continua mandando.
const PREY = {
  frail: o => DEF[o.type].rng > 1.5 || DEF[o.type].support,   // atiradores e quem cura
  tough: (o) => Math.min(1, o.hp / 400),                      // quem tem mais vida
  wounded: o => 1 - o.hp / o.maxHp,                           // o mais ferido em proporção
  rider: o => DEF[o.type].mounted,
  threat: o => Math.min(1, DEF[o.type].dmg / DEF[o.type].cd / 12),   // quem causa mais dano por segundo
  crowd: o => Math.min(1, G.units.filter(e => e.team === o.team && !e.dead && Math.hypot(e.x - o.x, e.y - o.y) < 2).length / 6),
};
const bully = o => Number(!!o.target && !o.target.dead && o.target.kind === 'u' && DEF[o.target.type].rng > 1.5);
PREY.bully = bully;   // Sobek: quem está atacando um aliado frágil
const preyScore = (pos, o, d, radius) => d * (1 - 0.8 * Number(PREY[DEF[pos.type].prey](o)));
export function nearestThreat(pos, team, radius, skipId = 0) {
  const hunts = huntsPriest(pos, team);
  let best = null, bestD = radius;
  for (const o of G.units) {
    // o Sacerdote visado vale 4 casas a menos: daí a folga no descarte por distância (antes das contas caras)
    if (o.team === team || o.dead || Math.abs(o.x - pos.x) >= radius + 4 || Math.abs(o.y - pos.y) >= radius + 4) continue;
    if (o.id === skipId || unseen(o, team) || spared(team, o) || outOfReach(pos, o) || tooClose(pos, o) || !teamSees(team, o.x, o.y)) continue;   // só o que o time vê agora
    let d = Math.hypot(o.x - pos.x, o.y - pos.y) + (o.type === 'villager' ? 3 : 0) + (isRam(o) && DEF[pos.type]?.rng > 1.5 && !DEF[pos.type].siege ? 4 : 0);   // atirador deixa o aríete por último
    if (hunts && d < radius && DEF[o.type].priest) d -= 4;
    if (DEF[pos.type]?.prey && d < radius) d = preyScore(pos, o, d, radius);
    if (d < bestD) { bestD = d; best = o; }
  }
  const w = nearestWild(pos, team, bestD, skipId);   // bicho agressivo à vista também é ameaça (pacífico e reativo nunca)
  const g = nearestGuard(pos, team, w ? Math.hypot(w.x - pos.x, w.y - pos.y) : bestD, skipId);
  return (tooClose(pos, g) ? null : g) || w || best;   // e guardião de baú que já está atacando
}
// Animal agressivo (lobo) que o time vê, dentro do raio
export function nearestWild(pos, team, radius, skipId = 0) {
  let best = null, bestD = radius;
  for (const a of G.fauna || []) {
    if (a.dead || Math.abs(a.x - pos.x) >= radius || Math.abs(a.y - pos.y) >= radius) continue;
    if (a.hid || a.id === skipId || tooClose(pos, a) || ANIMALS[a.type].cat !== 'aggressive' || beingTamed(a, team) || !teamSees(team, a.x, a.y)) continue;
    if (hasSerra() && !canShoot(pos, a, pos.type ? rangeOf(pos) : radius)) continue;
    const d = Math.hypot(a.x - pos.x, a.y - pos.y);
    if (d < bestD) { bestD = d; best = a; }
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
    if (d < bestD && canShoot(u, b, rng)) { bestD = d; best = b; }
  }
  if (best || isRam(u)) return best;
  const e = nearestThreat(u, u.team, rng + 0.2);
  return e && canSee(e) ? e : null;
}

// Unidade que luta (aldeão e monge não)
// O Explorador do inimigo não conta como tropa: não revida, não socorre e não entra no exército dele
export const isFighter = u => !!u && u.kind === 'u' && u.type !== 'villager' && !DEF[u.type].support && !(u.type === 'scout' && aiTeam(u.team));

// Animal domesticado e carro de carga não são tropa: fora do botão Exército e das ordens de luta (andam por ordem direta)
export const docile = u => !!(DEF[u.type].tamed || DEF[u.type].drop);

// ---------- dano: base + pesquisa + bônus do triângulo - armadura ----------
const isTroop = e => e && e.kind === 'u' && e.type !== 'villager';
export function armorOf(target, pierced = false) {
  return isTroop(target) && !DEF[target.type].ship && !DEF[target.type].outlaw && !DEF[target.type].merc ? (pierced ? 0 : G.tech[target.team].armor) + (target.type === 'templar' && cityOn(target.team, 'crochide') ? EGYPT_TECH.crochide : 0) : 0;
}
const SIEGE_MELEE_BONUS = 12;   // corpo a corpo desmonta máquina de cerco rápido
// Pedra (`sturdy`) segura tropa comum; quem é de cerco e o elefante passam direto
export function sturdyMul(u, target) {
  const d = DEF[u.type];
  if (!target || target.kind !== 'b' || !DEF[target.type].sturdy || d.siege || d.big) return 1;
  return d.rng > 1.5 ? STURDY.ranged : STURDY.melee;
}
// extra = dano somado só neste golpe (carga, bote)
export function attackOf(u, target, extra = 0) {
  const d = DEF[u.type], tech = G.tech[u.team];
  const ship = d.ship && shipStats(u.team, u.type);
  let dmg = (ship || troopStats(u.team, u.type) || d).dmg;
  if (u.type !== 'villager' && !d.siege && !d.ship && !d.outlaw && !d.merc) dmg += d.melee ? tech.melee * 2 : tech.ranged;
  if (target && target.kind === 'u' && d.bonus) dmg += d.bonus[target.type] || (DEF[target.type].mounted && d.bonus.cavalry) || 0;   // bônus contra Cavaleiro vale para todo montado
  if (d.vsBoat && target && target.kind === 'u' && DEF[target.type].boat) dmg += d.vsBoat;   // Hipopótamo contra barco
  if (u.type === 'warden' && atHome(u)) dmg += WARD.dmg;   // Guarda perto de um aldeão seu
  if (u.type === 'villager' && target && target.kind !== 'b' && !u.hunting && militia(u)) dmg += REVOLT.dmg;   // Revolução (caçar não muda)
  if (target && target.guard && d.bonus) dmg += d.bonus.guard || 0;   // Templário contra guardião de baú
  if (target && (target.kind === 'b' || target.kind === 'v') && d.vsBuilding) dmg += ship ? ship.vsBuilding : d.vsBuilding + (isRam(u) ? ramPower(u) + (cityOn(u.team, 'royalsappers') ? ROYAL_SAPPERS.vsBuilding : 0) : 0);
  if (target && target.kind === 'u' && d.melee && DEF[target.type].siege) dmg += SIEGE_MELEE_BONUS;
  if (d.elite && cityOn(u.team, 'eliteblades')) dmg = Math.round(dmg * (1 + ELITE.dmg));   // Lâminas de elite
  if (d.finisher && target && target.kind === 'u' && target.hp < target.maxHp * d.finisher.below) dmg *= d.finisher.mul;   // Corredor de biga: finaliza quem caiu
  dmg *= fearOf(u);   // assustado pelo rugido do Leão de guerra
  dmg *= dealtMul(u);   // Debug expansão: Fúria de Sekhmet e Pesagem de Anúbis (1 para todos os outros)
  dmg *= 1 + monBonus(u.team, 'dmg') + (target && target.kind === 'b' ? monBonus(u.team, 'vsBuilding') : 0);   // Monumento da Guerra
  const hit = Math.max(1, Math.round((Math.round(dmg * heightMul(u, target)) + extra) * sturdyMul(u, target)) - armorOf(target, d.pierceArmor));
  const cover = d.rng > 1.5 && !d.siege && target && (target.type === 'ram' || target.type === 'catapult') && cityOn(target.team, 'wetleather') ? 1 - EGYPT_TECH.wetleather : 1;   // Couro molhado (Egito)
  return d.rng > 1.5 && !d.siege ? paviseShield(target, ramShield(target, Math.max(1, Math.round(hit * cover)))) : hit;
}

// Pavês do Paveseiro: segura parte do tiro
export const paviseShield = (target, hit) => target && target.kind === 'u' && DEF[target.type].pavise ? Math.max(1, Math.round(hit * DEF[target.type].pavise)) : hit;

// Altura: quem bate de cima causa mais dano, quem bate de baixo causa menos (só com relevo)
const posOf = e => e.size ? [e.x + e.size / 2, e.y + e.size / 2] : [e.x, e.y];
export function heightMul(u, target) {
  if (!target || !hasRelief()) return 1;
  const [ax, ay] = posOf(u), [tx, ty] = posOf(target);
  const diff = Math.round(elevAt(ax, ay)) - Math.round(elevAt(tx, ty));
  return diff ? 1 + HEIGHT.dmg * Math.max(-2, Math.min(2, diff)) : 1;
}

// Está marchando para lutar? (atacante da IA ou "atacar movendo" do jogador)
export const isAggressive = u => !!(u.raider || u.amove);

// POSTURA (agg/def/hold/none). Quem marcha para lutar (atacante da IA, "atacar movendo") age como
// agressivo; máquina de cerco já só atira ao alcance e fica fora do sistema.
export const stanceOf = u => (u.raider || u.amove || u.guardOf || u.guardSpot || u.wardOf || DEF[u.type].siege) ? 'agg' : (u.stance || STANCE_DEFAULT);
// Mira automática (nunca ordem sua): guarda o posto da Defensiva e marca a luta como automática
export function engage(u, t) {
  if (isRam(u) && t.kind !== 'b') return;
  if ((u.state === 'idle' || u.state === 'move') && stanceOf(u) === 'def' && !u.post) u.post = { x: u.x, y: u.y };
  u.state = 'attack'; u.target = t; u.path = null; u.repathTimer = 0; u.auto = true;
}
// Prédio inimigo à vista perto de uma tropa parada (muralha, portão e fazenda não contam: ficar
// encostado neles não é motivo para atacar). Mais perto primeiro.
export function nearestBuilding(u, radius) {
  let best = null, bestD = radius;
  for (const b of G.buildings) {
    if (b.team === u.team || b.dead || b.wall || b.gate || b.walkable || !canSee(b)) continue;
    const d = distanceTo(u, b);
    if (d > rangeOf(u) + 0.2 && !sameLand(u, b)) continue;   // noutra ilha
    if (walled(u, b, rangeOf(u))) continue;
    if (d < bestD) { bestD = d; best = b; }
  }
  return best;
}
// Quem a Defensiva largou por estar longe do posto não vira alvo de novo por um tempo
const dropped = (u, t) => u.dropId === t.id && u.dropUntil > G.time;
// Inimigo mais perto (tropa antes de aldeão) que o time vê agora
function threatSeen(u, radius) {
  let best = null, bestD = radius;
  for (const o of G.units) {
    if (o.team === u.team || o.dead || Math.abs(o.x - u.x) >= radius || Math.abs(o.y - u.y) >= radius) continue;
    if (unseen(o, u.team) || spared(u.team, o) || outOfReach(u, o) || !teamSees(u.team, o.x, o.y)) continue;
    const d = Math.hypot(o.x - u.x, o.y - u.y) + (o.type === 'villager' ? 3 : 0);
    if (d < bestD) { bestD = d; best = o; }
  }
  return best;
}

// Templário defende melhor perto de uma Capela sua com relíquia
const nearRelic = u => G.buildings.some(b => b.team === u.team && b.relics && b.relics.length && b.progress >= 1 && distanceTo(u, b) <= RELICS.ward.radius);

export function damage(target, amount, source) {
  if (target.dead || target.yielded) return;
  if (target.kind === 'u') amount /= 1 + monBonus(target.team, 'hp');   // Monumento da Guerra: vida a mais = dano menor (vale também para quem já existe)
  if (target.kind === 'b') amount *= 1 - relicBonus(target.team, 'cover');   // relíquia Escudo
  else if (target.type === 'templar' && nearRelic(target)) amount *= 1 - RELICS.ward.cut;
  else if (target.trip && G.units.some(s => s.guardOf === target.id && Math.hypot(s.x - target.x, s.y - target.y) < 2.5)) amount *= 1 - RELICS.escort.cover;   // a escolta entra na frente do Monge
  else if (target.type === 'warden' && atHome(target)) amount *= 1 - WARD.cut;
  else if (covered(target)) amount *= 1 - WARD.cover;   // o Guarda entra na frente do aldeão
  else if (militia(target)) amount *= 1 - REVOLT.cut;   // Revolução: não soma com o Guarda
  if (target.kind === 'u') amount *= takenMul(target);   // Pesagem de Anúbis
  target.hp -= amount;
  const slow = source && source.kind === 'u' && DEF[source.type].slow;   // laço do Laçador: só quem anda em terra
  if (slow && target.kind === 'u' && !DEF[target.type].ship && !DEF[target.type].boat) target.slowUntil = G.time + slow.time;
  target.hitFlash = 0.15;
  target.lastHit = G.time;   // reparo e cura da Capela esperam o combate acabar
  if (source && source.kind === 'a') target.lastBite = G.time;   // o Explorador da IA não foge para casa por causa de bicho
  if (source) source.lastStrike = G.time;   // atacante da IA batendo não conta como travado
  if (target.kind === 'a') animalHurt(target, source);   // caça: foge, revida ou chama o bando (fauna.js)
  // Revide: soldados parados revidam. Quem marcha para lutar também
  // (mesmo andando ou atacando um prédio): unidade que bate tem prioridade.
  if (DEF[target.type].ship) { if (source && source.kind === 'u') shipHit(target, source); }
  else if (isFighter(target) && source && !source.dead && (source.kind === 'u' || source.kind === 'a') && !outOfReach(target, source)) {
    const st = stanceOf(target);
    const aggressive = isAggressive(target) || aiTeam(target.team) || (st !== 'hold' && st !== 'none' && !(target.noAlert > G.time));
    const busyWithBuilding = target.state === 'attack' && target.target && target.target.kind === 'b';
    if (isRam(target) || st === 'none' || dropped(target, source) || spared(target.team, source) || tooClose(target, source)) { /* não revida sozinha */ }
    else if (st === 'hold' && !isAggressive(target)) {
      if (target.state === 'idle' && distanceTo(target, source) <= rangeOf(target) + 0.4) engage(target, source);
    } else if (target.state === 'idle' || (aggressive && (target.state === 'move' || busyWithBuilding))) {
      const walking = target.state === 'move';
      if (walking && !isAggressive(target)) target.resume = target.goal;   // luta e depois retoma a marcha
      engage(target, source);
    }
  }
  if (target.type === 'villager' && target.hp > 0 && source && !source.dead && source.kind === 'u' && source.team !== target.team) villagerHurt(target, source);
  // Pedido de ajuda: militares parados perto de quem apanhou vão socorrer
  if (source && !source.dead && (source.kind === 'u' || source.kind === 'a') && source.team !== target.team && target.kind !== 'a') callForHelp(target, source);
  if (target.team === 0 && source && source.team === 1) {
    // Guarda onde foi o ataque (para o botão "Ir até o ataque" e o minimapa)
    const x = target.size ? target.x + target.size / 2 : target.x, y = target.size ? target.y + target.size / 2 : target.y;
    G.alertAt = { x, y, time: G.time };
    if (G.time - G.lastAlert > 10) { G.lastAlert = G.time; toast('Você está sendo atacado!', 2); sfx('alert'); }
  }
  if (target.hp <= 0) { noteLoss(target, source); kill(target); }
}

const HELP_RADIUS = 7;
function callForHelp(victim, attacker) {
  wardHelp(victim, attacker);
  const vx = victim.size ? victim.x + victim.size / 2 : victim.x, vy = victim.size ? victim.y + victim.size / 2 : victim.y;
  for (const o of G.units) {
    if (o.team !== victim.team || !isFighter(o) || o.state !== 'idle' || o === victim) continue;
    if (Math.hypot(o.x - vx, o.y - vy) > HELP_RADIUS) continue;
    if (DEF[o.type].ship) { shipHit(o, attacker); continue; }
    if (outOfReach(o, attacker)) continue;
    const st = stanceOf(o);
    if (st === 'none' || st === 'hold' || dropped(o, attacker) || spared(o.team, attacker) || tooClose(o, attacker)) continue;
    engage(o, attacker);
  }
}

// Só desenho (render/shots-art.js): `by` = quem atirou; o tipo e o time dizem a altura de saída, a forma e a cor das penas
// Substitutos do Egito: flecha comum no lugar do virote e bala de chumbo no lugar do tiro de pólvora
export function shootArrow(x0, y0, x1, y1, by) {
  G.effects.push({ kind: by.type === 'roper' ? 'lasso' : 'arrow', x0, y0, x1, y1, from: (G.civ?.[by.team] === 'egypt' && EG_SHOT[by.type]) || by.type, team: by.team, t: 0, duration: by.type === 'roper' ? 0.45 : 0.3 });
  if (audible(x0, y0) || audible(x1, y1)) sfx('arrow');
}
// Jato do Navio de fogo: do dragão da proa até o alvo
export function shootFlame(u, tx, ty) {
  G.effects.push({ kind: 'flame', x0: u.x, y0: u.y, x1: tx, y1: ty, from: G.civ?.[u.team] === 'egypt' ? 'eg_fireship' : u.type, tier: shipTier(u.team, u.type), team: u.team, t: 0, duration: 0.9 });
  if (audible(u.x, u.y)) sfx('flame');
}
// Fumaça no cano: a tropa de terra só olha para os lados; o navio aponta para o alvo
function muzzleSmoke(u, tx, ty, extra) {
  const ship = DEF[u.type].ship, dx = ship ? (tx - ty - u.x + u.y) * 2 : u.face || 1, dy = ship ? tx + ty - u.x - u.y : 0;
  G.effects.push({ kind: 'smoke', x: u.x, y: u.y, dx, dy, from: u.type, t: 0, ...extra });
}

const VOLLEY = 14;   // flechas por disparo da Torre de assalto
// Pedra da catapulta (arco alto) ou bala da bombarda (rasante, com fumaça). size = tamanho do alvo, se for prédio (o impacto é na parede)
export function shootSiege(u, tx, ty, size) {
  const tower = u.type === 'siegeship' && G.civ?.[u.team] === 'egypt';   // Torre flutuante: flechas, nada de bala
  const ball = u.type === 'bombard' || (u.type === 'siegeship' && !tower && shipTier(u.team, 'siegeship') > 0), h = size ? 16 : 0, fly = ball ? 0.35 : 0.8;
  // Torre de assalto egípcia: chuva de flechas sobre a área do dano (o dano é o da Catapulta, em área)
  if (tower || (u.type === 'catapult' && G.civ?.[u.team] === 'egypt')) for (let i = 0; i < VOLLEY; i++) {
    const r = (DEF[u.type].splash || 0.8) * Math.sqrt((i + 0.5) / VOLLEY), a = i * 2.4;   // espalhadas por igual no círculo, sem sorteio
    G.effects.push({ kind: 'arrow', x0: u.x, y0: u.y, x1: tx + Math.cos(a) * r, y1: ty + Math.sin(a) * r, from: tower ? 'eg_siegeship' : 'eg_tower', team: u.team, t: -(i % 5) * 0.06, duration: fly });
  }
  else G.effects.push({ kind: ball ? 'ball' : 'rock', x0: u.x, y0: u.y, x1: tx, y1: ty, h, from: ball || u.type !== 'siegeship' ? u.type : 'catapult', t: 0, duration: fly });
  if (ball) muzzleSmoke(u, tx, ty, { duration: 0.9 });
  G.effects.push({ kind: 'dust', x: tx, y: ty, h, s: ball ? 0.85 : 0.75, hit: true, t: -fly, duration: 0.6 });
  if (audible(u.x, u.y) || audible(tx, ty)) sfx(ball ? 'boom' : 'thud');
}
// Aríete: lascas e poeira onde a ponta encosta na parede
export function ramHit(u, t) {
  const x = Math.max(t.x, Math.min(t.x + t.size, u.x)), y = Math.max(t.y, Math.min(t.y + t.size, u.y));
  G.effects.push({ kind: 'dust', x, y, h: 8, s: 0.6, hit: true, t: -0.12, duration: 0.5 });
  if (audible(u.x, u.y)) sfx('thud');
}
export function shootGun(u, tx, ty) {
  muzzleSmoke(u, tx, ty, { duration: 0.7, small: true });
  G.effects.push({ kind: 'tracer', x0: u.x, y0: u.y, x1: tx, y1: ty, from: u.type, t: 0, duration: 0.12 });
  if (audible(u.x, u.y)) sfx('shot');
}
// Catapulta: quem está perto do alvo também leva metade do dano
export function splashAround(u, t, tx, ty, r) {
  for (const o of [...G.units]) {
    if (o === t || o.team === u.team || o.dead) continue;
    if (Math.hypot(o.x - tx, o.y - ty) <= r) damage(o, Math.max(1, Math.round(attackOf(u, o) / 2)), u);
  }
}

// Alcance com pesquisas (nível da tropa, Contrapeso)
export const unseenBy = (o, team) => unseen(o, team);
export const rangeOf = u => DEF[u.type].ship ? shipStats(u.team, u.type).rng : reachOf(u, (troopStats(u.team, u.type) || DEF[u.type]).rng + (u.type === 'catapult' && cityOn(u.team, 'counterweight') ? 1 : 0));

// Atualiza uma unidade no estado 'attack'
export function updateAttack(u, dt) {
  if (DEF[u.type].support) { u.state = 'idle'; u.target = null; u.path = null; return; }   // monge não ataca
  const t = u.target;
  if (t && t.dead && t.kind === 'a' && u.hunting) {   // caça abatida: o aldeão vai coletar a carcaça
    const r = afterKill(u, t);
    u.hunting = false;
    if (r) { startGather(u, r); return; }
  }
  if (!t || t.dead || t.yielded || (isRam(u) && t.kind !== 'b')) { endFight(u); return; }
  if (t.kind === 'u' && unseen(t, u.team)) { endFight(u); return; }   // sumiu de vista (tigre, pantera)
  if (t.kind === 'a' && Math.hypot(u.x - t.x, u.y - t.y) > 16) { endFight(u); return; }   // a caça fugiu longe: desiste
  // Alvo sendo convertido: a luta automática vai em outro ou espera ao lado (ataque por ordem sua continua)
  if ((u.auto || aiTeam(u.team)) && t.kind === 'u' && spared(u.team, t)) {
    const other = nearestThreat(u, u.team, 6);
    if (other) engage(u, other); else { u.path = null; faceTarget(u, t.x, t.y); }
    return;
  }
  const d = DEF[u.type], dist = distanceTo(u, t), rng = rangeOf(u);
  const tx = t.size ? t.x + t.size / 2 : t.x, ty = t.size ? t.y + t.size / 2 : t.y;

  // Máquina de cerco com o alvo perto demais: troca por outro ao alcance; sem outro, larga (ordem sua: espera ele se afastar)
  if (tooClose(u, t)) {
    const other = siegeTarget(u);
    if (other) engage(u, other);
    else if (u.auto || aiTeam(u.team)) endFight(u);
    else { u.path = null; faceTarget(u, tx, ty); }
    return;
  }

  // Luta que começou sozinha: o alvo passou para o outro lado da serra, larga (não dá a volta atrás dele)
  if (u.auto && t.kind === 'u' && hasSerra() && crossed(u.x, u.y, t.x, t.y) && !(dist <= rng + 0.2 && canShoot(u, t, rng))) { endFight(u); return; }

  // Arqueiro a cavalo: recarregando com inimigo de corpo a corpo colado, recua
  if (d.kite && u.cooldown > 0.25 && kiteAway(u, dt)) return;

  // No alcance (e sem serra que segure o tiro): ataca
  if (dist <= rng + (t.size ? 0 : 0.2) && canShoot(u, t, rng)) {
    u.path = null;
    faceTarget(u, tx, ty);
    if (u.cooldown <= 0 && !pinned(u)) {
      u.cooldown = furyCooldown(u) * ((u.type === 'catapult' || u.type === 'bombard') && cityOn(u.team, 'windlass') ? MEDIEVAL_TECH.windlass : 1); u.attackAnim = 0.3;
      const charge = chargeOf(u), charged = charge && chargeReady(u);   // carga: antes de damage(), que marca lastStrike
      if (charge) u.chargeRun = 0;
      if (charged) { G.effects.push({ kind: 'dust', x: t.x, y: t.y, s: 0.5, t: 0, duration: 0.5 }); if (audible(u.x, u.y)) sfx('thud'); }
      if (isRam(u)) ramHit(u, t);
      else if (d.siege) shootSiege(u, tx, ty, t.size);
      else if (u.type === 'arquebus' && G.civ?.[u.team] !== 'egypt') shootGun(u, tx, ty);
      else if (u.type === 'eg_apophis') { G.effects.push({ kind: 'spit', x0: u.x, y0: u.y, x1: tx, y1: ty, t: 0, duration: 0.3 }); if (audible(u.x, u.y)) sfx('arrow'); }
      else if (d.rng > 1.5) shootArrow(u.x, u.y, tx, ty, u);
      else if (audible(u.x, u.y)) sfx('hit');
      if (canDevour(u, t)) { damage(t, t.hp * 10, u); devoured(u, t); return; }
      const extra = ambushHit(u, t);   // Crocodilo escondido
      poison(u, t);   // Apófis
      damage(t, attackOf(u, t, extra + pounce(u) + (charged ? Math.round(charge.dmg * (d.elite && cityOn(u.team, 'eliteblades') ? 1 + ELITE.dmg : 1)) : 0)), u);
      if (d.splash) splashAround(u, t, tx, ty, d.splash);
    }
    return;
  }
  // Luta automática: Manter posição não sai do lugar; Defensiva desiste longe do posto
  if (u.auto && !isAggressive(u)) {
    const st = stanceOf(u);
    if (st === 'hold') { endFight(u); return; }
    if (st === 'def' && u.post && Math.hypot(u.x - u.post.x, u.y - u.post.y) > STANCE.leash) {
      u.dropId = t.id; u.dropUntil = G.time + STANCE.dropFor; endFight(u); return;
    }
  }
  if (chargeOf(u)) u.chargeRun = (u.chargeRun || 0) + d.spd * dt;   // correndo até o alvo: junta a carga
  // Inimigo perto: persegue em linha reta
  // (se tem muralha no meio, não dá: cai no caminho, que acha a peça a quebrar)
  if (!t.size && dist < 2.6 && stepTowards(u, t.x, t.y, dt)) return;
  // Longe: usa caminho, recalculando a cada 1 s (o alvo pode se mexer)
  u.repathTimer -= dt;
  if (!u.path || u.repathTimer <= 0) {
    if ((u.auto || aiTeam(u.team)) && unreachable(u, t)) { endFight(u); return; }   // há pouco ninguém do time chegava lá: não procura de novo
    u.repathTimer = 1;
    const goal = t.size ? t : { x: Math.floor(t.x), y: Math.floor(t.y), size: 1 };
    u.path = findPath(u.x, u.y, goal, false, false, mover(u));
    if (!u.path && DEF[t.type].boat && rng > 1.5) {   // barco ao largo (ordem sua): atirador vai à margem, se de lá acertar
      const p = findPath(u.x, u.y, goal, false, true, mover(u)), end = p && p[p.length - 1];
      if (end && Math.hypot(end[0] + 0.5 - t.x, end[1] + 0.5 - t.y) <= rng) u.path = p;
    }
    if (!u.path) {
      // Sem caminho: se for por causa de muralha, quebra a peça que fica no caminho
      const wall = wallInTheWay(u, goal);
      if (wall) { u.target = wall; u.path = null; u.repathTimer = 0; return; }
      markUnreachable(u, t);
      endFight(u); return;
    }
  }
  followPath(u, dt);
}

// Carga do Lanceiro a cavalo: correu "run" casas e não bate há "rest" s
// (o desenho também usa isto: lança abaixada = carga pronta)
export const chargeOf = u => DEF[u.type].charge || (u.type === 'cavalry' && cityOn(u.team, 'chariotcharge') ? CHARIOT_CHARGE : null);   // Biga com Carga (Egito)
export function chargeReady(u) {
  const c = chargeOf(u);
  return !!c && (u.chargeRun || 0) >= c.run && G.time - (u.lastStrike ?? -99) >= c.rest;
}

// Recua (direto para trás, senão de lado) do inimigo de corpo a corpo mais perto
const KITE_RADIUS = 1.8;
export function kiteAway(u, dt, radius = KITE_RADIUS) {
  let near = null, nd = radius;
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
// Muralha, portão ou Fazenda no caminho. A IA, se nem assim chega (construções fechando uma passagem), derruba a construção que tapa.
function wallInTheWay(u, goal) {
  for (const breach of aiTeam(u.team) ? [true, 'all'] : [true]) {
    const path = findPath(u.x, u.y, goal, false, false, u.team, breach);
    if (!path) continue;
    for (const [x, y] of path) {
      const o = G.objectAt[tileIndex(x, y)];
      if (o && o.kind === 'b' && (breach === 'all' || o.wall || o.gate || o.type === 'farm') && o.team !== u.team && !o.dead) return o;
    }
  }
  return null;
}

// Alvo a que não há caminho (mata ou construções do próprio time no meio): por UNREACH.time s ninguém do time, daquela região,
// procura de novo. Sem isso um exército inteiro varria o mapa a cada segundo e o jogo travava.
const UNREACH = { time: 15, cell: 16 };
const noPathTo = new WeakMap();   // alvo → { time+região: até quando }
const regionOf = u => `${u.team}:${Math.floor(u.x / UNREACH.cell)}:${Math.floor(u.y / UNREACH.cell)}`;
function markUnreachable(u, t) {
  let m = noPathTo.get(t);
  if (!m) noPathTo.set(t, m = {});
  m[regionOf(u)] = G.time + UNREACH.time;
}
export const unreachable = (u, t) => G.time < (noPathTo.get(t)?.[regionOf(u)] ?? 0);

// Balista: máquina de cerco primeiro, depois cavaleiro, depois o mais perto
const HEAVY_RANK = u => DEF[u.type].siege ? 0 : DEF[u.type].mounted ? 1 : 2;
function heavyTarget(pos, team, radius) {
  const over = radius;
  let best = null, bestR = 9, bestD = radius;
  for (const o of G.units) {
    if (o.team === team || o.dead || unseen(o, team) || !teamSees(team, o.x, o.y)) continue;   // só o que o time vê
    const d = Math.hypot(o.x - pos.x, o.y - pos.y);
    if (d >= radius || !canShoot(pos, o, over)) continue;
    const r = HEAVY_RANK(o) + (spared(team, o) ? 4 : 0);   // sendo convertido: por último
    if (r < bestR || (r === bestR && d < bestD)) { best = o; bestR = r; bestD = d; }
  }
  return best;
}

// Construções com defesa (castelo, fortaleza) atiram sozinhas
export function updateBuildingDefense(b, dt) {
  const d = defenseOf(b);   // Base conforme a era, Posto só com a Estacada
  if (!d.rng) return;
  const center = { x: b.x + b.size / 2, y: b.y + b.size / 2 };
  if (d.heavy && extraArrows(b)) crewArrow(b, center, dt);
  b.cooldown -= dt;
  if (b.cooldown > 0) return;
  const r = d.rng + (cityOn(b.team, 'arrowslits') ? 1 : 0) + Math.max(1.5, b.size / 2 - 0.5);   // Seteiras: +1
  // Torre, Balista e Base só atiram no que o dono vê agora (decisão de 14/12)
  const pick = () => (d.heavy ? heavyTarget(center, b.team, r) : nearestEnemy(center, b.team, r, true, r)) || nearestWild(center, b.team, r);
  let e = pick();
  if (!e) return;
  const up = towerUp(b.team, b.type);   // melhorias próprias da Torre/Balista (null nos outros)
  b.cooldown = up ? up.cd : d.cd;
  // Uma flecha, mais uma a cada 5 abrigados (extraArrows); se o alvo cai, a seguinte vai em outro
  for (let i = 0, n = d.heavy ? 0 : extraArrows(b); i <= n; i++) {
    if (i && e.dead && !(e = pick())) break;
    const side = i ? (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.35 : 0;   // só desenho: saem lado a lado
    shootArrow(center.x + side, center.y - side, e.x + side * 0.3, e.y - side * 0.3, b);
    hitFrom(b, e, d, up);
  }
}
// Balista com 3 pessoas dentro: além do virote, no tempo dele, sai a flecha da Torre (alcance, dano e ritmo dela)
function crewArrow(b, center, dt) {
  b.crewCd = (b.crewCd || 0) - dt;
  if (b.crewCd > 0) return;
  const d = DEF.tower, r = d.rng + (cityOn(b.team, 'arrowslits') ? 1 : 0) + 1.5;
  const e = nearestEnemy(center, b.team, r, true, r) || nearestWild(center, b.team, r);
  if (!e) return;
  b.crewCd = d.cd;
  shootArrow(center.x, center.y, e.x, e.y, { type: 'tower', team: b.team });
  hitFrom(b, e, d, null);
}
function hitFrom(b, e, d, up) {
  const bonus = d.bonus ? d.bonus[e.type] || (DEF[e.type].mounted && d.bonus.cavalry) || 0 : 0;   // bônus contra Cavaleiro vale para todo montado (como em attackOf)
  const hit = Math.max(1, d.dmg + (up ? up.dmg : 0) + bonus + G.tech[b.team].ranged - Math.max(0, armorOf(e) - (up ? up.pierce : 0)));
  damage(e, paviseShield(e, d.heavy ? hit : ramShield(e, hit)), b);
}

// Ataque por ordem do jogador que acabou porque o alvo caiu: quem ainda estava a caminho não para
// no meio do campo. Cerco, apoio, aldeão, barco e as posturas Manter e Sem ataque ficam como estão.
const carriesOn = (u, t) => !!t && t.dead && !u.auto && t.team === 1 && u.team === 0 && !aiTeam(u.team) &&
  u.type !== 'villager' && !DEF[u.type].siege && !DEF[u.type].support && !DEF[u.type].ship && !['hold', 'none'].includes(u.stance);

// Acabou a luta (alvo morreu ou ficou inalcançável): atacante da IA escolhe
// o próximo alvo; "atacar movendo" continua até o destino.
export function endFight(u) {
  const last = u.target, militant = defending(u);
  u.target = null; u.state = 'idle'; u.path = null;
  if (militant) { defendOn(u, last); return; }   // botão Defender
  if (u.type === 'villager' && u.auto && u.shBack) { u.auto = false; u.post = null; resumeWork(u); return; }   // se defendeu: volta ao trabalho
  if (u.raider) { raid(u); return; }
  if (carriesOn(u, last)) {   // ordem de ataque sua: o alvo caiu, segue até lá lutando com o que houver
    u.amove = [Math.floor(last.x + (last.size || 0) / 2), Math.floor(last.y + (last.size || 0) / 2)];
    u.goal = u.amove; u.post = null; u.resume = null; u.bestD = null; u.noGain = 0;
  }
  if (u.amove) {
    const dest = u.amove;
    u.path = findPath(u.x, u.y, { x: dest[0], y: dest[1] }, true, false, mover(u)) || findPath(u.x, u.y, { x: dest[0], y: dest[1], size: 1 }, false, true, mover(u));
    if (u.path && u.path.length) { u.state = 'move'; u.amove = dest; u.checkTimer = 0; u.stuckCount = 0; }
    else u.amove = null;
    return;
  }
  // Luta automática acabou: retoma a marcha interrompida, ou a Defensiva volta ao posto
  const back = u.resume || (u.post && Math.hypot(u.x - u.post.x, u.y - u.post.y) > 1.2 ? [Math.floor(u.post.x), Math.floor(u.post.y)] : null);
  if (u.resume) u.post = null;   // marcha retomada: o próximo encontro mede de outro ponto
  u.resume = null; u.auto = false;
  if (!back) { u.post = null; return; }
  u.path = findPath(u.x, u.y, { x: back[0], y: back[1] }, true, false, mover(u)) || findPath(u.x, u.y, { x: back[0], y: back[1], size: 1 }, false, true, mover(u));
  if (u.path && u.path.length) { u.state = 'move'; u.goal = back; u.checkTimer = 0; u.stuckCount = 0; u.bestD = null; u.noGain = 0; }
  else u.post = null;
}

// A cada 0,5 s, quem marcha olha em volta.
// Agressivo (atacar movendo, atacante da IA): luta com o que aparecer a 6 casas, também batendo em prédio.
// Ordem de mover comum (Agressiva/Defensiva): inimigo visto a até 6 casas = alerta ("!");
// a até 3 casas = luta e depois retoma a marcha. Manter/Sem ataque e retirada ignoram.
export function lookForFight(u) {
  if (!isFighter(u) || DEF[u.type].siege) return;   // máquina segue no prédio
  const busyWithBuilding = u.state === 'attack' && u.target && u.target.kind === 'b';
  if (isAggressive(u)) {
    if (u.state !== 'move' && !busyWithBuilding) return;
    const e = nearestThreat(u, u.team, 6);
    if (e) engage(u, e);
    return;
  }
  if (busyWithBuilding && u.auto) {   // bate num prédio por conta própria e aparece tropa inimiga: vai nela
    const e = nearestThreat(u, u.team, 6);
    if (e) engage(u, e);
    return;
  }
  if (u.state !== 'move' || u.type === 'scout' || u.noAlert > G.time) return;
  const st = stanceOf(u);
  if (st === 'hold' || st === 'none') return;
  const e = threatSeen(u, STANCE.alertFar);
  if (!e) return;
  if (Math.hypot(e.x - u.x, e.y - u.y) <= STANCE.alertNear) { u.resume = u.goal; engage(u, e); }
  else u.alertAt = G.time;
}
