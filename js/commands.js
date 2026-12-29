// =====================================================================
// ORDENS: o que acontece quando o jogador manda as unidades selecionadas
// para algum lugar (clique direito no PC, toque no chão no celular)
// =====================================================================
import { civHas } from './civ.js';
import { razable, razeOrder, goToVillage } from './aldeias.js';
import { VILLAGE } from './config.js';
import { BUILDINGS, DEF } from './config.js';
import { shutIn } from './passagem.js';
import { G, inBounds, tileIndex, oreOf } from './state.js';
import { screenToWorld } from './camera.js';
import { unitAtScreen, objectAtScreen, animalAtScreen, relicAtScreen, yieldedAtScreen } from './selection.js';
import { relicOrder } from './reliquias.js';
import { huntOrder } from './fauna.js';
import { docile } from './combat.js';
import { penFor, tameLock, tameOf, tameOrder, penOrder } from './domesticar.js';
import { moveUnits, ordered, leaveGroups } from './movement.js';
import { startConvert } from './conversao.js';
import { startGather, startBuild, farmerOf, findFreeFarm, minersAt, findFreeDeep } from './units.js';
import { isTransport, boardUnits, landAtPoint, loadOf } from './transporte.js';
import { landAt } from './pathfinding.js';
import { startFish, moveBoat, dropAtDock } from './pesca.js';
import { isShip, moveShips, attackWithShips, shipsToDock } from './navio.js';

import { ANIMALS, RESOURCE_SEARCH_RADIUS, DEEP_MINE } from './config.js';
import { toast, refreshActions } from './ui.js';
import { canRide, isRam, rideOrder } from './ariete.js';
import { obey } from './fuga.js';

// Uma das árvores vivas sob a serraria
const sawTree = b => (b.treeIds || []).map(id => G.resources.find(r => r.id === id && !r.dead)).find(Boolean) || null;

function nearestBerry(near) {
  let best = null, bestD = RESOURCE_SEARCH_RADIUS;
  for (const r of G.resources) {
    if (r.type !== 'berry') continue;
    const d = Math.hypot(r.x - near.x, r.y - near.y);
    if (d < bestD) { bestD = d; best = r; }
  }
  return best;
}

const GATHER_TYPE_BY_RESOURCE = { wood: 'tree', gold: 'gold', stone: 'stone', food: 'berry' };

// Monges e Sacerdotes acompanham um ataque (não é retirada: o Sacerdote pode parar para converter)
function follow(healers, tx, ty) {
  if (!healers.length) return;
  moveUnits(healers, tx, ty, 'player');
  healers.forEach(u => { u.noAlert = 0; });
}

export function commandAt(sx, sy, onto = null) {   // onto: Transporte ou Aríete seu tocado com o dedo (raio de toque maior)
  if (G.spectate) return false;   // Debug IAs: você só assiste
  const units = G.selection.filter(e => e.kind === 'u' && e.team === 0);
  if (!units.length) return false;
  const given = !onto && yieldedAtScreen(sx, sy);   // bandido rendido: abre a decisão em vez de dar ordem
  if (given) { G.selection = [given]; refreshActions(); return true; }
  units.forEach(u => { u.explore = false; });   // ordem sua interrompe o Explorar
  obey(units);
  leaveGroups(units);
  const [wx, wy] = screenToWorld(sx, sy);
  const tx = Math.floor(wx), ty = Math.floor(wy);
  if (!inBounds(tx, ty)) return true;

  const target = unitAtScreen(sx, sy, 1) || objectAtScreen(sx, sy);
  // Barcos: só andam na água, pescam cardume e entregam na Doca (pesca.js)
  const boats = units.filter(u => u.type === 'fishboat');
  if (boats.length) {
    for (const u of boats) units.splice(units.indexOf(u), 1);
    G.effects.push({ kind: 'marker', x: wx, y: wy, t: 0, duration: 0.5, color: '#fff' });
    if (target && target.kind === 'r' && target.type === 'fish') boats.forEach(u => startFish(u, target));
    else if (target && target.kind === 'b' && target.team === 0 && target.type === 'dock' && target.progress >= 1) boats.forEach(u => u.carry ? dropAtDock(u, target) : moveBoat(u, tx, ty));
    else boats.forEach(u => moveBoat(u, tx, ty));
    if (!units.length) return true;
  }
  // Galés: atacam, vão à Doca se consertar ou navegam
  const ships = units.filter(isShip);
  if (ships.length) {
    for (const u of ships) units.splice(units.indexOf(u), 1);
    G.effects.push({ kind: 'marker', x: wx, y: wy, t: 0, duration: 0.5, color: target && target.team === 1 ? '#ff5a48' : '#fff' });
    // Transporte carregado e toque em terra: encosta ali perto e desembarca
    const dry = G.tile[tileIndex(tx, ty)] !== 1, docking = target && target.kind === 'b' && target.team === 0 && target.type === 'dock' && target.progress >= 1;
    if (dry && !docking) for (const t of ships.filter(u => isTransport(u) && loadOf(u))) { landAtPoint(t, tx, ty); ships.splice(ships.indexOf(t), 1); }
    if (target && target.team === 1) { attackWithShips(ships, target); if (ships.some(isTransport)) moveShips(ships.filter(isTransport), tx, ty); }
    else if (target && target.kind === 'b' && target.team === 0 && target.type === 'dock' && target.progress >= 1) shipsToDock(ships, target);
    else moveShips(ships, tx, ty);
    if (!units.length) return true;
  }
  // Tropa selecionada e toque num Transporte seu: embarca
  const lift = onto || unitAtScreen(sx, sy, 0);
  if (lift && isTransport(lift)) {
    G.effects.push({ kind: 'marker', x: lift.x, y: lift.y, t: 0, duration: 0.5, color: '#8fd3ff' });
    boardUnits(units, lift);
    return true;
  }
  // Soldados a pé e toque num Aríete seu: entram nele
  if (lift && isRam(lift) && !units.includes(lift) && units.some(canRide)) {
    G.effects.push({ kind: 'marker', x: lift.x, y: lift.y, t: 0, duration: 0.5, color: '#8fd3ff' });
    rideOrder(units, lift);
    return true;
  }
  // Outra ilha: a pé não dá
  const here = landAt(units[0].x, units[0].y), there = landAt(tx, ty);
  if (there >= 0 && here >= 0 && there !== here) toast('Tem água no caminho: leve a tropa num Transporte (Doca, Era III)');
  const healers = units.filter(u => DEF[u.type].heal);
  const villagers = units.filter(u => u.type === 'villager');
  const military = units.filter(u => u.type !== 'villager' && !DEF[u.type].heal);
  G.effects.push({ kind: 'marker', x: wx, y: wy, t: 0, duration: 0.5, color: target && target.team === 1 ? '#ff5a48' : '#fff' });

  // Aldeia neutra ou aliada: a tropa vai até ela. Inimiga: vai tomar (ou destruir, com o botão ligado)
  const raze = G.razeMode;
  G.razeMode = false;   // o botão Destruir aldeia vale um toque
  if (target && target.kind === 'v') {
    const foe = razable(target);
    if (foe) G.effects[G.effects.length - 1].color = '#ff5a48';
    if (raze && foe && razeOrder(military, target)) { follow([...healers, ...villagers], tx, ty); return true; }
    goToVillage(foe ? units.filter(u => !docile(u)) : units, target);
    if (foe && military.length) toast(`Para tomar: vença os defensores e fique ${VILLAGE.take.time} s ao lado com ${VILLAGE.take.foes} soldados`);
    return true;
  }

  // Baú, relíquia no chão ou Capela sua com um Monge que leva relíquia (reliquias.js)
  const drop = relicAtScreen(sx, sy);
  if (!animalAtScreen(sx, sy) && (drop || target && (target.kind === 'c' || target.type === 'chapel' && target.team === 0 && healers.some(u => u.relic))) && relicOrder(units, drop || target, tx, ty)) return true;

  // Animal: aldeões e tropa caçam (ou atacam o bicho); só o monge anda
  const wild = animalAtScreen(sx, sy);
  const strike = G.wildAttack;
  G.wildAttack = false;   // o botão Atacar vale um toque
  if (wild && units.some(u => !docile(u)) && !(unitAtScreen(sx, sy, 0, 14))) {
    if (!strike && tameOf(wild) && civHas(penFor(tameOf(wild).unit)?.key) && villagers.length === units.length && !(tameLock(0, wild) && !ANIMALS[wild.type].squad)) tameOrder(villagers, wild);   // só aldeões e animal domesticável: domesticar é o padrão (camelo antes da Era III: caça)
    else huntOrder(units.filter(u => !docile(u)), wild);
    G.effects.pop();
    G.effects.push({ kind: 'marker', x: wild.x, y: wild.y, t: 0, duration: 0.5, color: '#ffb347' });
    if (healers.length) moveUnits(healers, tx, ty, 'player');
    return true;
  }

  // Monge + unidade sua ferida: vai curar
  const hurt = healers.length && unitAtScreen(sx, sy, 0);
  if (hurt && hurt.hp < hurt.maxHp && !healers.includes(hurt)) {
    healers.forEach(u => { u.state = 'heal'; u.target = hurt; u.path = null; u.amove = null; });
    if (healers.length === units.length) return true;
  }

  // Inimigo com só Sacerdotes (e Monges) na seleção: converte. Junto do exército a ordem é de ataque:
  // o Sacerdote vai atrás e converte outro por conta própria
  if (target && target.team === 1 && target.kind === 'u' && healers.length === units.length) {
    const priests = healers.filter(u => DEF[u.type].priest);
    if (priests.length) {
      let why = '';
      priests.forEach(p => { why = startConvert(p, target) || why; });
      if (why) toast(why);
      const monks = healers.filter(u => !priests.includes(u));
      if (monks.length) moveUnits(monks, tx, ty, 'player');
      return true;
    }
  }

  // Inimigo: todos atacam (monge só vai junto)
  if (target && target.team === 1) {
    if (there !== here && there >= 0 && here >= 0 && !units.some(u => DEF[u.type].rng > 1.5 && Math.hypot(u.x - wx, u.y - wy) <= DEF[u.type].rng + 3)) { moveUnits(units, tx, ty, 'player'); return true; }   // noutra ilha: vai até a margem
    const rams = target.kind === 'u' ? units.filter(isRam) : [];   // aríete não bate em tropa: só acompanha
    units.filter(u => !DEF[u.type].heal && !docile(u) && !rams.includes(u)).forEach(u => { ordered(u); u.state = 'attack'; u.target = target; u.path = null; u.repathTimer = 0; u.amove = null; });
    follow([...healers, ...rams], tx, ty);
    return true;
  }

  // Recurso: aldeões coletam, militares só andam até lá
  if (target && target.kind === 'r' && target.type === 'fish') {   // cardume: só barco pesca
    toast('Cardume é pescado por Barco de pesca (saem da Doca)');
    moveUnits(units, tx, ty, 'player');
    return true;
  }
  if (target && target.kind === 'r') {
    const shut = villagers.filter(u => shutIn(target, 0, u));
    if (shut.length) toast('Cercado pela mata: corte as árvores em volta para abrir caminho');
    villagers.forEach(u => { if (!shut.includes(u)) startGather(u, target); });
    moveUnits([...military, ...healers], tx, ty, 'player');
    return true;
  }

  // Domesticados + Cercado ou Aprisco: entram e ficam guardados
  if (target && target.kind === 'b' && target.team === 0 && DEF[target.type].pen) {
    const herd = units.filter(u => DEF[u.type].tamed);
    if (herd.length) penOrder(herd, target);
    if (herd.length === units.length) return true;
    for (const u of herd) military.splice(military.indexOf(u), 1);
  }

  // Construção nossa
  if (target && target.kind === 'b' && target.team === 0) {
    const others = [];
    let farmFull = false, deepFull = false;
    for (const u of villagers) {
      if (target.progress < 1) startBuild(u, target);                // ajudar na obra
      else if (target.hp < target.maxHp) startBuild(u, target);   // consertar (também a Fazenda; se carrega algo e é Base/Depósito, entrega ao chegar)
      else if (target.type === 'mine' && oreOf(target)) startGather(u, oreOf(target));   // minerar
      else if (target.type === 'sawmill' && sawTree(target)) startGather(u, sawTree(target));   // cortar as árvores da serraria
      else if (DEF[target.type].deep) {                               // mina/pedreira profunda: até 3; os outros vão para outra
        const m = minersAt(target, u) < DEEP_MINE.workers ? target : findFreeDeep({ x: target.x + 1, y: target.y + 1 }, u, RESOURCE_SEARCH_RADIUS, target.type);
        if (m) startGather(u, m); else { others.push(u); deepFull = true; }
      }
      else if (target.type === 'farm') {                             // trabalhar na fazenda
        // 1 fazendeiro por fazenda: os outros vão para fazendas livres por perto
        const farm = !farmerOf(target, u) ? target : findFreeFarm({ x: target.x + 1, y: target.y + 1 }, u);
        if (farm) startGather(u, farm);
        else {
          // Nenhuma fazenda livre: vai colher frutas por perto, se houver
          const berry = nearestBerry(target);
          if (berry) startGather(u, berry); else others.push(u);
          farmFull = true;
        }
      }
      else if (BUILDINGS[target.type].drop && u.carry) {            // entregar o que carrega
        u.state = 'gather'; u.phase = 'drop'; u.dropOff = target; u.path = null;
        u.gatherType ||= GATHER_TYPE_BY_RESOURCE[u.carryType];
      } else others.push(u);
    }
    if (deepFull) toast(`Cada mina ou pedreira profunda tem até ${DEEP_MINE.workers} aldeões`);
    if (farmFull) toast('Cada fazenda tem 1 fazendeiro: os outros foram colher frutas ou esperar');
    moveUnits([...others, ...military, ...healers.filter(u => u.state !== 'heal')], tx, ty, 'player');
    return true;
  }

  moveUnits(units, tx, ty, 'player');
  return true;
}


// "Atacar movendo": o exército anda até o lugar e luta com tudo que
// encontrar no caminho. Aldeões selecionados só andam.
export function attackMoveAt(sx, sy) {
  if (G.spectate) return false;   // Debug IAs: você só assiste
  const units = G.selection.filter(e => e.kind === 'u' && e.team === 0 && !docile(e));
  const military = units.filter(u => u.type !== 'villager' && !DEF[u.type].boat), ships = units.filter(isShip);
  if (!military.length && !ships.length) return;
  military.forEach(u => { u.explore = false; });
  leaveGroups(units);
  const [wx, wy] = screenToWorld(sx, sy);
  const tx = Math.floor(wx), ty = Math.floor(wy);
  if (!inBounds(tx, ty)) return;
  const target = unitAtScreen(sx, sy, 1) || objectAtScreen(sx, sy);
  G.effects.push({ kind: 'marker', x: wx, y: wy, t: 0, duration: 0.5, color: '#ff5a48' });
  if (target && target.team === 1) attackWithShips(ships, target); else if (ships.length) moveShips(ships, tx, ty, true);
  if (!military.length) return;
  if (target && target.team === 1) {
    units.filter(u => !DEF[u.type].boat && !DEF[u.type].heal && !DEF[u.type].aura).forEach(u => { ordered(u); u.state = 'attack'; u.target = target; u.path = null; u.repathTimer = 0; u.amove = null; });
    follow(units.filter(u => DEF[u.type].heal || DEF[u.type].aura), tx, ty);
    return;
  }
  moveUnits(units.filter(u => !DEF[u.type].boat), tx, ty, 'player');
  for (const u of military) {
    if (u.state !== 'move' || !u.goal) continue;
    u.amove = u.goal;   // destino de cada um na formação
  }
}
