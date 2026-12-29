// =====================================================================
// NAVIOS DE GUERRA: Galé (Doca, Era II), Navio de fogo (III) e navio de cerco (IV)
//   - Galé -> Galé de guerra (III) -> Galeaça (IV): pesquisas da Doca que
//     valem também para as que já existem. Números em GALLEY (config.js).
//   - Catapulta naval -> Navio-canhão (V): cerco. Só mira ao alcance, prédio
//     primeiro; sem postura, como a máquina de cerco de terra (SIEGE_SHIP).
//   - Navio de fogo -> pesado (IV): luta de perto e só contra barco e Doca
//     (`burns` em config.js, canHit aqui). Números em FIRE_SHIP.
//   - Transporte (Era III): desarmado, leva tropa (transporte.js).
//   - Só anda na água (caminho de waterPath, em pesca.js). Mira sozinha:
//     Galé inimiga, depois Barco de pesca; tropa e prédio na margem só se
//     já estiverem ao alcance (não sai navegando atrás de quem está em terra).
//   - Posturas (agg/def/hold/none) valem como nas tropas.
//   - Parada ao lado da própria Doca e fora de combate, se conserta de graça.
// Campos na unidade (vão no save sozinhos): wpath, amove, post, resume, dockTo.
// =====================================================================
import { DEF, FIRE_SHIP, GALLEY, MAP_SIZE, STANCE } from './config.js';
import { G, tileIndex, inBounds, cityOn, shipStats } from './state.js';
import { distanceTo } from './pathfinding.js';
import { waterPath, waterBodies, freeWater } from './pesca.js';
import { isTransport, updateTransport } from './transporte.js';
import { ordered, markRetreat, faceTarget } from './movement.js';
import { teamSees, stanceOf, isAggressive, damage, attackOf, shootArrow, shootFlame, shootSiege, splashAround } from './combat.js';
import { toast } from './ui.js';
import { updateStalk, unseen } from './feras.js';

export const isShip = u => !!DEF[u.type].ship;
export const isSiegeShip = u => isShip(u) && !!DEF[u.type].siege;
// O navio pode atacar este alvo? O Navio de fogo só queima barco e Doca
export const canHit = (u, t) => DEF[u.type].beastShip ? !t.size : !DEF[u.type].burns || !!DEF[t.type].boat || t.type === 'dock';   // bicho não morde prédio
// Distância em que procura alvo sozinho, antes da folga de cada postura
const lookOf = u => DEF[u.type].burns ? FIRE_SHIP.look : shipStats(u.team, u.type).rng;
const labelAt = (x, y) => { x = Math.floor(x); y = Math.floor(y); return inBounds(x, y) ? waterBodies().label[tileIndex(x, y)] : -1; };
const wet = (x, y) => freeWater(Math.floor(x), Math.floor(y));
const centerOf = t => t.size ? [t.x + t.size / 2, t.y + t.size / 2] : [t.x, t.y];
const reachOf = (u, t) => shipStats(u.team, u.type).rng + (t.size ? 0 : 0.2);

// ---------- caminho ----------
// A reta entre dois pontos passa só por água livre (com folga para o casco)?
function clearLine(x0, y0, x1, y1) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.25);
  for (let k = 1; k <= n; k++) {
    const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
    if (!wet(x - 0.3, y - 0.3) || !wet(x + 0.3, y - 0.3) || !wet(x - 0.3, y + 0.3) || !wet(x + 0.3, y + 0.3)) return false;
  }
  return true;
}
// Tira os zigue-zagues da busca em largura: só ficam as curvas de verdade
function straighten(u, path) {
  if (!path || path.length < 3) return path;
  const out = [];
  let ax = u.x, ay = u.y;
  for (let i = 1; i < path.length; i++) {
    if (clearLine(ax, ay, path[i][0] + 0.5, path[i][1] + 0.5)) continue;
    const p = path[i - 1];
    out.push(p); ax = p[0] + 0.5; ay = p[1] + 0.5;
  }
  out.push(path[path.length - 1]);
  return out;
}
const pathTo = (u, isGoal) => straighten(u, waterPath(u.x, u.y, isGoal));

// Anda pelo caminho. Devolve true quando chegou (ou não tem caminho).
function sail(u, dt) {
  const p = u.wpath && u.wpath[0];
  if (!p) { u.wpath = null; return true; }
  const tx = p[0] + 0.5, ty = p[1] + 0.5, dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy), step = shipStats(u.team, u.type).spd * dt;
  u.walking = true;
  if (Math.abs(dx - dy) > 0.01) u.face = dx - dy > 0 ? 1 : -1;
  const nx = d <= step ? tx : u.x + dx / d * step, ny = d <= step ? ty : u.y + dy / d * step;
  if (!wet(nx, ny)) {   // empurrada para fora da rota: acha outro caminho até o mesmo fim
    const end = u.wpath[u.wpath.length - 1];
    if (u.repathAt > G.time) return false;
    u.repathAt = G.time + 0.5;
    u.wpath = pathTo(u, (x, y) => x === end[0] && y === end[1]);
    return !u.wpath;
  }
  u.x = nx; u.y = ny;
  // Vaga apertada: as vizinhas a empurram de volta. A menos de 1,5 casa do fim por 2 s, considera que chegou.
  if (u.wpath.length === 1 && d < 1.5) { u.nearT = (u.nearT || 0) + dt; if (u.nearT > 2) { u.nearT = 0; u.wpath = null; return true; } } else u.nearT = 0;
  if (d <= step) u.wpath.shift();
  else if (d < 2.5 && u.wpath.length > 1 && clearLine(u.x, u.y, u.wpath[1][0] + 0.5, u.wpath[1][1] + 0.5)) u.wpath.shift();   // já vê a próxima curva: não disputa a mesma casa com os outros
  return false;
}

// ---------- ordens ----------
// Manda os navios para perto de (tx, ty), cada um na sua casa. amove = lutando com o que aparecer.
export function moveShips(ships, tx, ty, amove = false) {
  const w = waterBodies(), N = MAP_SIZE, byBody = new Map();
  for (const u of ships) { const l = labelAt(u.x, u.y); (byBody.get(l) || byBody.set(l, []).get(l)).push(u); }
  let moved = 0;
  for (const [label, group] of byBody) {
    // casa livre desta água mais perto do ponto pedido (até 8 casas)
    let start = -1, bd = 1e9;
    for (let y = ty - 8; y <= ty + 8; y++) for (let x = tx - 8; x <= tx + 8; x++) {
      if (!freeWater(x, y) || w.label[tileIndex(x, y)] !== label) continue;
      const d = Math.hypot(x - tx, y - ty);
      if (d < bd) { bd = d; start = tileIndex(x, y); }
    }
    if (start < 0) continue;
    // vagas: espalha a partir dela, de 2 em 2 casas (os cascos não se cobrem)
    const spots = [], extra = [], seen = new Set([start]), q = [start], sx = start % N, sy = Math.floor(start / N);
    for (let h = 0; h < q.length && spots.length < group.length && h < group.length * 16 + 40; h++) {
      const x = q[h] % N, y = (q[h] - x) / N;
      ((x - sx) % 2 === 0 && (y - sy) % 2 === 0 ? spots : extra).push([x, y]);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = (y + dy) * N + x + dx;
        if (freeWater(x + dx, y + dy) && !seen.has(j)) { seen.add(j); q.push(j); }
      }
    }
    while (spots.length < group.length && extra.length) spots.push(extra.shift());
    // quem está mais perto do destino fica com a vaga mais longe de quem vem atrás: a frente não trava a fila
    const order = [...group].sort((a, b) => Math.hypot(a.x - tx, a.y - ty) - Math.hypot(b.x - tx, b.y - ty));
    order.forEach((u, i) => {
      const s = spots[Math.min(i, spots.length - 1)], path = s && pathTo(u, (x, y) => x === s[0] && y === s[1]);
      if (!path) return;
      markRetreat(u); ordered(u);
      if (amove) u.noAlert = 0;
      u.state = 'move'; u.target = null; u.dockTo = null; u.wpath = path; u.amove = amove ? s : null;
      moved++;
    });
  }
  if (!moved && ships.length && ships[0].team === 0) toast('Navio só anda na água, e esse lugar não é alcançável por ela');
  return moved;
}
// Um navio até uma casa de água exata (Transporte encostando na margem)
export function sailTo(u, x, y) {
  const path = pathTo(u, (a, b) => a === x && b === y);
  if (!path) return false;
  markRetreat(u); ordered(u);
  u.state = path.length ? 'move' : 'idle'; u.target = null; u.dockTo = null; u.amove = null; u.wpath = path;
  return true;
}
export function attackWithShips(ships, target) {
  const able = ships.filter(u => canHit(u, target));
  if (able.length < ships.length && ships[0].team === 0) toast('Navio de fogo só ataca barcos e a Doca');
  ships = able;
  for (const u of ships) {
    if (isTransport(u)) continue;   // desarmado
    ordered(u); u.state = 'attack'; u.target = target; u.wpath = null; u.amove = null; u.dockTo = null; u.repathTimer = 0; }
}
// Encosta na Doca (para se consertar)
export function shipsToDock(ships, dock) {
  moveShips(ships, ...dockWater(dock));
  for (const u of ships) if (u.state === 'move') { u.dockTo = dock.id; u.noAlert = G.time + 20; }
}
function dockWater(b) {
  let best = [b.x, b.y], bd = 1e9;
  const cx = b.x + b.size / 2, cy = b.y + b.size / 2, w = waterBodies();
  for (let y = b.y - 3; y < b.y + b.size + 3; y++) for (let x = b.x - 3; x < b.x + b.size + 3; x++) {
    if (!freeWater(x, y) || !w.list[w.label[tileIndex(x, y)]].ok) continue;
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
    if (d < bd) { bd = d; best = [x, y]; }
  }
  return best;
}

// ---------- mira ----------
const dropped = (u, t) => u.dropId === t.id && u.dropUntil > G.time;
// Galé inimiga, depois Barco de pesca (na mesma água, dentro do raio); senão tropa e por fim prédio, só ao alcance
export function shipTarget(u, radius) {
  const rng = shipStats(u.team, u.type).rng, mine = labelAt(u.x, u.y);
  let best = null, bestR = 9, bestD = 1e9;
  for (const o of G.units) {
    if (o.team === u.team || o.dead || unseen(o, u.team) || dropped(u, o) || !canHit(u, o)) continue;
    const d = Math.hypot(o.x - u.x, o.y - u.y), boat = DEF[o.type].boat;
    if (d > (boat ? radius : rng + 0.2) || !teamSees(u.team, o.x, o.y)) continue;
    if (boat && d > rng + 0.2 && labelAt(o.x, o.y) !== mine) continue;   // barco noutra água: não há caminho
    const r = isTransport(o) ? 0.5 : isShip(o) ? 0 : boat ? 1 : o.type === 'villager' ? 3 : 2;
    if (r < bestR || (r === bestR && d < bestD)) { best = o; bestR = r; bestD = d; }
  }
  if (best && !isSiegeShip(u)) return best;
  const unit = best; bestD = 1e9; best = null;
  for (const b of G.buildings) {
    if (b.team === u.team || b.dead || b.walkable || !canHit(u, b) || ((b.wall || b.gate) && !isSiegeShip(u))) continue;
    const d = distanceTo(u, b);
    if (d <= rng && d < bestD && teamSees(u.team, ...nearPoint(u, b))) { best = b; bestD = d; }
  }
  return best || unit;   // cerco: prédio antes de tropa e navio
}
// Ponto do prédio mais perto do navio (é o que ele precisa ver)
const nearPoint = (u, b) => [Math.max(b.x + 0.5, Math.min(b.x + b.size - 0.5, u.x)), Math.max(b.y + 0.5, Math.min(b.y + b.size - 0.5, u.y))];

function engageShip(u, t) {
  if (u.state === 'idle' && stanceOf(u) === 'def' && !u.post) u.post = { x: u.x, y: u.y };
  if (u.state === 'move' && !u.amove && u.wpath && u.wpath.length) u.resume = u.wpath[u.wpath.length - 1];
  u.state = 'attack'; u.target = t; u.wpath = null; u.repathTimer = 0; u.auto = true;
}

// Existe casa de água (a mesma do navio) de onde ele acerta o alvo? Devolve o teste de casa, ou null
export function shotSpots(u, t) {
  const [cx, cy] = centerOf(t), rng = reachOf(u, t) - 0.4, mine = labelAt(u.x, u.y), w = waterBodies();
  const ok = (x, y) => (t.size ? distanceTo({ x: x + 0.5, y: y + 0.5 }, t) : Math.hypot(x + 0.5 - cx, y + 0.5 - cy)) <= rng;
  const R = Math.ceil(rng + (t.size || 0) / 2);
  for (let y = Math.floor(cy) - R; y <= cy + R; y++) for (let x = Math.floor(cx) - R; x <= cx + R; x++)
    if (freeWater(x, y) && w.label[tileIndex(x, y)] === mine && ok(x, y)) return ok;
  return null;
}
const shotPath = (u, t) => { const ok = shotSpots(u, t); return ok && pathTo(u, ok); };

function endShipFight(u) {
  u.target = null; u.state = 'idle'; u.wpath = null; u.auto = false;
  const dest = u.amove || u.resume || (u.post && Math.hypot(u.x - u.post.x, u.y - u.post.y) > 1.2 ? [Math.floor(u.post.x), Math.floor(u.post.y)] : null);
  if (!u.amove && !dest) u.post = null;
  if (u.resume) u.post = null;
  u.resume = null;
  if (!dest) return;
  u.wpath = pathTo(u, (x, y) => Math.max(Math.abs(x - dest[0]), Math.abs(y - dest[1])) <= 1);
  if (u.wpath && u.wpath.length) u.state = 'move'; else { u.amove = null; u.post = null; u.wpath = null; }
}

function shipAttack(u, dt) {
  const t = u.target;
  if (!t || t.dead) { endShipFight(u); return; }
  const s = shipStats(u.team, u.type), dist = distanceTo(u, t);
  if (dist <= reachOf(u, t)) {
    u.wpath = null;
    const [tx, ty] = centerOf(t);
    faceTarget(u, tx, ty);
    if (u.cooldown <= 0) {
      u.cooldown = s.cd; u.attackAnim = 0.3;
      if (isSiegeShip(u)) shootSiege(u, tx, ty, t.size); else if (DEF[u.type].burns) shootFlame(u, tx, ty); else if (!DEF[u.type].beastShip) shootArrow(u.x, u.y, tx, ty, u);
      damage(t, attackOf(u, t), u);
      if (isSiegeShip(u)) splashAround(u, t, tx, ty, DEF[u.type].splash);
    }
    // batendo em prédio ou tropa e aparece um navio: vira para ele
    if (u.auto && !isSiegeShip(u) && !DEF[t.type].ship && u.lookAt !== undefined && G.time >= u.lookAt) {
      const e = shipTarget(u, lookOf(u) + 0.2);
      if (e && e !== t && DEF[e.type].ship && !isTransport(e)) engageShip(u, e);
    }
    if (u.lookAt === undefined || G.time >= u.lookAt) u.lookAt = G.time + 0.5;
    return;
  }
  if (u.auto && isSiegeShip(u)) { endShipFight(u); return; }   // cerco não persegue
  if (u.auto && !isAggressive(u)) {
    const st = stanceOf(u);
    if (st === 'hold') { endShipFight(u); return; }
    if (st === 'def' && u.post && Math.hypot(u.x - u.post.x, u.y - u.post.y) > STANCE.leash) {
      u.dropId = t.id; u.dropUntil = G.time + STANCE.dropFor; endShipFight(u); return;
    }
  }
  u.repathTimer -= dt;
  if (!u.wpath || u.repathTimer <= 0) {
    u.repathTimer = 1;
    u.wpath = shotPath(u, t);
    if (!u.wpath) {   // alvo longe da água (ou noutra): desiste dele por um tempo
      if (!u.auto && u.team === 0) toast('O navio não alcança esse alvo pela água');
      u.dropId = t.id; u.dropUntil = G.time + STANCE.dropFor; endShipFight(u); return;
    }
  }
  sail(u, dt);
}

// ---------- a cada quadro (units.js) ----------
export function updateShip(u, dt) {
  if (isTransport(u)) {   // só navega, embarca, desembarca e se conserta
    u.thinkTimer -= dt;
    if (u.thinkTimer <= 0) { u.thinkTimer = 0.5; repair(u); }
    if (u.state === 'move') { if (sail(u, dt)) u.state = 'idle'; } else { u.state = 'idle'; u.wpath = null; }
    updateTransport(u, dt);
    return;
  }
  u.thinkTimer -= dt;
  if (u.thinkTimer <= 0) {
    u.thinkTimer = 0.5;
    if (DEF[u.type].stalk) updateStalk(u);
    const st = stanceOf(u), rng = shipStats(u.team, u.type).rng, look = lookOf(u);
    if (u.state === 'idle' && st !== 'none') {
      const e = shipTarget(u, st === 'hold' || isSiegeShip(u) ? rng + 0.2 : st === 'agg' ? look + 4 : look + 2);
      if (e) engageShip(u, e);
    } else if (u.state === 'move' && (isAggressive(u) || (!isSiegeShip(u) && st !== 'none' && st !== 'hold' && !(u.noAlert > G.time)))) {
      const e = shipTarget(u, isAggressive(u) && !isSiegeShip(u) ? look + 2 : look);
      if (e && (isAggressive(u) || isShip(e))) engageShip(u, e);   // em ordem comum de andar só para para outro navio de guerra
    }
    repair(u);
  }
  if (u.state === 'attack') shipAttack(u, dt);
  else if (u.state === 'move') { if (sail(u, dt)) { u.state = 'idle'; u.amove = null; u.post = null; } }
  else u.wpath = null;
}
// Apanhou parada (ou marchando para lutar): revida, se o atirador for alcançável
export function shipHit(u, source) {
  if (isTransport(u) || !canHit(u, source)) return;
  const st = stanceOf(u);
  if (st === 'none' || dropped(u, source) || source.dead) return;
  const near = distanceTo(u, source) <= reachOf(u, source);
  if (u.state === 'attack' && !(u.auto && u.target && u.target.kind === 'b')) return;
  if (st === 'hold' || isSiegeShip(u) || !DEF[source.type].boat ? near : u.state !== 'move' || isAggressive(u)) {
    if (u.state === 'move' && !isAggressive(u) && u.noAlert > G.time) return;
    engageShip(u, source);
  }
}
// Perto da própria Doca, parada e fora de combate: conserto de graça
function repair(u) {
  if (DEF[u.type].beastShip || u.hp >= u.maxHp || u.state === 'attack' || u.walking || G.time - (u.lastHit ?? -99) < GALLEY.repairCalm) return;
  if (!G.buildings.some(b => b.type === 'dock' && b.team === u.team && b.progress >= 1 && !b.dead && distanceTo(u, b) <= GALLEY.repairRange)) return;
  u.hp = Math.min(u.maxHp, u.hp + GALLEY.repair * 0.5);
  if (Math.random() < 0.3) G.effects.push({ kind: 'heal', x: u.x, y: u.y, t: 0, duration: 0.9 });
}
// Pesquisa pronta: os navios do tipo que já existem ganham a vida a mais (o dano levado continua)
export function upgradeShips(team, type, oldHp) {
  const hp = shipStats(team, type).hp;
  for (const u of G.units) if (u.team === team && u.type === type) { u.maxHp += hp - oldHp; u.hp += hp - oldHp; }
}
