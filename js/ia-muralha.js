// =====================================================================
// MURALHA DA IA (`walls` da dificuldade; fase 4 do cerco)
// A IA escolhe uma vez o contorno da cidade (retângulo de cantos cortados) onde precisa
// de menos peças: mata, água, paredão e borda do mapa já fecham o resto. Primeiro ergue
// os portões; só com eles prontos fecha o contorno, para nunca se trancar. Depois
// tampa cada buraco que aparecer (peça derrubada, árvore cortada).
// =====================================================================
import { DEF, BUILDINGS, MAP_SIZE, AI_WALL } from './config.js';
import { G, tileIndex, inBounds, canAfford, pay } from './state.js';
import { ageOf, nextAge, canPlace, createFoundation, wallToGate } from './buildings.js';
import { startBuild } from './units.js';
import { distanceTo } from './pathfinding.js';

const key = ([x, y]) => tileIndex(x, y);
const onWall = o => !!o && o.kind === 'b' && !o.dead && !!(o.wall || o.gate);
const at = (x, y) => inBounds(x, y) ? G.objectAt[tileIndex(x, y)] : null;

// ---------- o contorno ----------
// Custo de fechar uma casa: 0 = o terreno já fecha
function tileCost(x, y, team) {
  if (!inBounds(x, y)) return 0;
  const o = at(x, y);
  if (o && o.kind === 'b') return onWall(o) && o.team === team ? 0 : o.team === team && !o.walkable ? 6 : 60;   // prédio dela fecha (melhor evitar); fazenda não
  if (o && o.kind === 'c') return 60;
  if (o) return o.type === 'tree' ? 0.2 : 1;   // jazida e fruta acabam e viram buraco
  if (G.blocked[tileIndex(x, y)]) return 0;
  return canPlace('wall', x, y, team) ? 1 : 3;   // ainda não viu, baú guardado por perto, gente em cima
}
// Casas do contorno em ordem, dando a volta. c = casas cortadas de cada canto (na diagonal)
function outline({ x0, y0, x1, y1, c }) {
  const out = [], turns = [[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1], [x0 + c, y1], [x0, y1 - c], [x0, y0 + c]];
  turns.forEach(([ax, ay], i) => {
    const [bx, by] = turns[(i + 1) % turns.length], n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for (let k = 0; k < n; k++) out.push([ax + Math.sign(bx - ax) * k, ay + Math.sign(by - ay) * k]);
  });
  return out;
}
// Contornos possíveis, do mais barato para o mais caro
function outlines(team, center, buildings, lots) {
  // um quadrado em volta da Base, esticado para caber o que já existe ali e os lotes guardados
  const m = AI_WALL.margin, h = AI_WALL.half, cx = Math.floor(center.x), cy = Math.floor(center.y);
  const near = r => Math.max(Math.abs(r.x + r.size / 2 - center.x), Math.abs(r.y + r.size / 2 - center.y)) <= AI_WALL.reach;
  const town = [{ x: cx - h, y: cy - h, size: 2 * h, soft: true }, ...buildings.filter(b => !b.wall && !b.gate && !DEF[b.type].onOre && !DEF[b.type].onTree && !DEF[b.type].dock && (!DEF[b.type].drop || DEF[b.type].base)),
    ...lots.filter(Boolean).map(([x, y]) => ({ x, y, size: 6 }))].filter(near);
  const box = { x0: Math.min(...town.map(b => b.x)) - m, y0: Math.min(...town.map(b => b.y)) - m, x1: Math.max(...town.map(b => b.x + b.size)) - 1 + m, y1: Math.max(...town.map(b => b.y + b.size)) - 1 + m };
  const N = MAP_SIZE, cost = new Float32Array(N * N).fill(-1);
  const price = (x, y) => { if (!inBounds(x, y)) return 0; const i = tileIndex(x, y); return cost[i] < 0 ? (cost[i] = tileCost(x, y, team)) : cost[i]; };
  const total = R => {
    let sum = 0, last = null;
    for (const p of outline(R)) {
      const v = price(...p);
      sum += v;
      // na diagonal, entre duas casas sem muralha dá para se espremer
      if (last && v < 1 && last.v < 1 && p[0] !== last.p[0] && p[1] !== last.p[1] && inBounds(...p) && inBounds(...last.p)) sum += 4;
      last = { p, v };
    }
    return sum + 0.02 * (R.x1 - R.x0 + R.y1 - R.y0);   // empate: o menor
  };
  // o canto cortado não pode passar por cima da cidade
  const clear = R => town.every(b => {
    if (b.soft) return true;
    const r = [b.x - R.x0, b.y - R.y0, R.x1 - (b.x + b.size - 1), R.y1 - (b.y + b.size - 1)];
    return Math.min(r[0] + r[1], r[2] + r[1], r[2] + r[3], r[0] + r[3]) > R.c;
  });
  const list = [];
  const S = AI_WALL.slide;
  for (const c of [0, 3, 6]) for (const a of S) for (const b of S) for (const e of S) for (const f of S) {
    const R = { x0: box.x0 - a, y0: box.y0 - b, x1: box.x1 + e, y1: box.y1 + f, c };
    if (!clear(R)) continue;
    const v = total(R);
    if (v < AI_WALL.max) list.push({ R, v });
  }
  return list.sort((p, q) => p.v - q.v).map(o => o.R);
}

// Trechos de chão ligados, com o contorno imaginado fechado
function regions(ring) {
  const N = MAP_SIZE, id = new Int16Array(N * N), sizes = [0], shut = new Set(ring.filter(p => inBounds(...p)).map(key));
  const free = i => !shut.has(i) && (!G.blocked[i] || onWall(G.objectAt[i]));
  const firm = i => shut.has(i) || onWall(G.objectAt[i]);
  for (let s = 0; s < N * N; s++) {
    if (id[s] || !free(s)) continue;
    const q = [s], n = sizes.length;
    id[s] = n;
    for (let h = 0; h < q.length; h++) {
      const x = q[h] % N, y = (q[h] - x) / N;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (!inBounds(x + dx, y + dy)) continue;
        const j = tileIndex(x + dx, y + dy);
        if (!id[j] && free(j)) { id[j] = n; q.push(j); }
      }
      for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {   // na diagonal, entre árvores ou na margem, passa (stepFree)
        if (!inBounds(x + dx, y + dy)) continue;
        const j = tileIndex(x + dx, y + dy), a = tileIndex(x + dx, y), b = tileIndex(x, y + dy);
        if (!id[j] && free(j) && !firm(a) && !firm(b)) { id[j] = n; q.push(j); }
      }
    }
    sizes.push(q.length);
  }
  return { of: (x, y) => inBounds(x, y) ? id[tileIndex(x, y)] : 0, sizes };
}

// Lugares de um lado reto onde cabe portão: chão livre 2 casas para dentro e para fora, e peça de muralha dos dois lados
// (é ela que vira o portão para o lado certo). w = 1: portão largo.
function gateSpots(R, team) {
  const out = [], free = (x, y) => inBounds(x, y) && !at(x, y) && tileCost(x, y, team) === 1;
  for (const [a, b, fixed, ax, dir] of [[R.x0, R.x1, R.y0, 1, -1], [R.x0, R.x1, R.y1, 1, 1], [R.y0, R.y1, R.x0, 0, -1], [R.y0, R.y1, R.x1, 0, 1]]) {
    const P = (t, k) => ax ? [t, fixed + k * dir] : [fixed + k * dir, t];   // k > 0 = lado de fora
    for (const w of [1, 0]) for (let t = a + R.c + 2; t <= b - R.c - 2; t++) {
      let ok = free(...P(t - w - 1, 0)) && free(...P(t + w + 1, 0));
      for (let k = -2; k <= 2 && ok; k++) for (let s = -w; s <= w && ok; s++) ok = free(...P(t + s, k));
      if (ok) out.push({ P, t, w, off: Math.abs(t - (a + b) / 2) });
    }
  }
  return out;
}
// Um portão para cada pedaço de chão lá fora, o mais perto do meio do lado; o maior pedaço ganha um segundo, do outro lado.
// Devolve null se sobrar um pedaço grande do mapa (ou um prédio dela) sem portão que leve até lá.
function pickGates(team, R, ring, camp, buildings, spots) {
  const { of, sizes } = regions(ring);
  const home = new Set();
  for (let y = camp.y - 1; y <= camp.y + camp.size; y++) for (let x = camp.x - 1; x <= camp.x + camp.size; x++) if (of(x, y)) home.add(of(x, y));
  const gates = [], reached = new Set(), used = new Set();
  const good = spots.filter(s => home.has(of(...s.P(s.t, -1))) && of(...s.P(s.t, 1)) && !home.has(of(...s.P(s.t, 1)))).map(s => ({ ...s, land: of(...s.P(s.t, 1)) }));
  const add = s => {
    const { P, t, w } = s, tiles = [], keep = [];
    for (let i = -w; i <= w; i++) { tiles.push(P(t + i, 0)); for (let k = -2; k <= 2; k++) keep.push(P(t + i, k)); }
    gates.push({ tiles, sides: [P(t - w - 1, 0), P(t + w + 1, 0)], keep });
    reached.add(s.land); used.add(s.P);
  };
  const pick = (land, w) => good.filter(s => s.land === land && s.w === w && !used.has(s.P)).sort((p, q) => p.off - q.off)[0];
  const lands = [...new Set(good.map(s => s.land))].filter(l => sizes[l] >= AI_WALL.outside).sort((p, q) => sizes[q] - sizes[p]);
  for (const land of lands) { const s = (land === lands[0] && pick(land, 1)) || pick(land, 0); if (s) add(s); }   // largo só o principal
  const extra = lands.length && pick(lands[0], 0);
  if (extra) add(extra);
  if (!gates.length) return null;
  const cut = i => i && !home.has(i) && !reached.has(i);
  if (sizes.some((n, i) => cut(i) && n >= AI_WALL.outside && ring.some(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => of(x + dx, y + dy) === i)))) return null;
  const lost = (x, y, s) => { for (let j = y - 1; j <= y + s; j++) for (let i = x - 1; i <= x + s; i++) if (of(i, j) && !cut(of(i, j))) return false; return true; };
  // Doca fica na água e Serraria no meio das árvores: não têm chão livre em volta e não contam
  if (buildings.some(b => !b.wall && !b.gate && !DEF[b.type].dock && !DEF[b.type].onTree && lost(b.x, b.y, b.size))) return null;
  return gates;
}

// Busca em levas: os contornos mais baratos são quase iguais e costumam falhar juntos (no 192 só o 49º servia),
// mas testar muitos de uma vez travava o jogo. Cada chamada testa `tries` com lugar de portão e a seguinte continua.
const searches = new WeakMap();   // só na memória: ao carregar um save, a busca recomeça
function* search(ai, team, { camp, center, buildings }) {
  let tries = 0, waves = 1, one = null;   // prefere 2 portões; com 1 só, fica com o contorno mais barato da leva
  for (const R of outlines(team, center, buildings, [ai.citadelLot, ai.monLot])) {
    const spots = gateSpots(R, team);
    if (!spots.length) continue;
    if (++tries > AI_WALL.tries) {
      if (one || waves++ >= AI_WALL.waves) break;
      tries = 1;
      yield;
    }
    const ring = outline(R).filter(p => inBounds(...p)), gates = pickGates(team, R, ring, camp, buildings, spots);
    if (gates && gates.length > 1) return { ring, gates };
    if (gates) one ||= { ring, gates };
  }
  return one;
}
// Devolve undefined enquanto ainda há contorno a testar
function plan(ai, team, ctx) {
  const it = searches.get(ai) || search(ai, team, ctx), { done, value } = it.next();
  if (done) searches.delete(ai); else searches.set(ai, it);
  return done ? value : undefined;
}

// ---------- as obras ----------
// Lote que taparia o contorno planejado ou a frente de um portão (placeProblem recusa para a IA)
export function onWallPlan(ai, x, y, s) {
  const w = ai.wall;
  if (!w) return false;
  const hit = ([i, j]) => i >= x && i < x + s && j >= y && j < y + s;
  return w.ring.some(hit) || w.gates.some(g => g.keep.some(hit));
}
const isGate = (p, team) => { const o = at(...p); return !!o && o.gate && o.team === team; };
const isType = (p, type, team) => { const o = at(...p); return !!o && o.type === type && o.team === team && o.progress >= 1; };
const gateDone = (g, team) => g.tiles.every(p => isGate(p, team) && at(...p).progress >= 1);
const holes = w => w.ring.filter(p => { const o = at(...p); return !o && !G.blocked[key(p)]; });

const ready = ({ d, villagers, buildings }, team) => ageOf(team) >= BUILDINGS.wall.age && villagers.length >= d.maxVillagers - 4 && buildings.some(b => b.type === 'tower' && b.progress >= 1);

// Casas do contorno encostadas num trecho que ficaria sem saída com gente ou prédio dela
function strands(w, team, { camp, buildings }) {
  const { of } = regions(w.ring), good = new Set(), bad = new Set();
  const around = (b, set) => { for (let y = b.y - 1; y <= b.y + b.size; y++) for (let x = b.x - 1; x <= b.x + b.size; x++) if (of(x, y)) set.add(of(x, y)); };
  around(camp, good);
  for (const g of w.gates) for (const [x, y] of g.tiles) around({ x, y, size: 1 }, good);
  for (const u of G.units) { const r = of(Math.floor(u.x), Math.floor(u.y)); if (u.team === team && r && !good.has(r)) bad.add(r); }
  for (const b of buildings) if (!onWall(b)) { const s = new Set(); around(b, s); if (s.size && ![...s].some(r => good.has(r))) s.forEach(r => bad.add(r)); }
  return ([x, y]) => bad.size > 0 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => bad.has(of(x + dx, y + dy)));
}

// Pedra que falta para o próximo passo da muralha (entra em stoneShort)
export function wallStone(ctx, ai, team) {
  const w = ai.wall;
  if (!w || !w.ring || !ready(ctx, team)) return 0;
  const gate = w.gates.find(g => !gateDone(g, team));
  if (gate && !gate.tiles.some(p => isGate(p, team))) return BUILDINGS.stonegate.cost.stone * gate.tiles.length + BUILDINGS.wall.cost.stone * (gate.tiles.length + 2);
  return Math.min(AI_WALL.batch, holes(w).length) * BUILDINGS.wall.cost.stone;
}

export function walls(ctx, ai, team, underAttack, pickBuilders) {
  const { d, buildings, villagers } = ctx;
  if (!d.walls || ctx.far || underAttack) return;
  if (!ai.wall) {
    // decide cedo, com a cidade pequena: os prédios seguintes já respeitam o contorno (onWallPlan)
    if (ageOf(team) < 2 || !buildings.some(b => b.type === 'barracks')) return;
    if (G.time < (ai.wallRetry || 0)) return;
    const found = plan(ai, team, ctx);
    if (found) ai.wall = found;
    else if (found === null) ai.wallRetry = G.time + AI_WALL.retry;   // sem contorno bom agora: a cidade cresce, tenta de novo
    return;
  }
  // só ergue com a era, a primeira torre e a economia de pé
  if (!ready(ctx, team)) return;
  const w = ai.wall;
  const crew = villagers.filter(u => u.state === 'build' && u.target && onWall(u.target));
  const open = buildings.filter(b => onWall(b) && b.progress < 1);
  // cada peça em obra sem ninguém: chama até AI_WALL.crew pedreiros no total (eles seguem a linha sozinhos)
  const call = list => {
    const spare = AI_WALL.crew - crew.length;
    if (spare <= 0 || !list.length) return;
    const taken = new Set(crew.map(u => u.target));
    for (const u of pickBuilders(villagers.filter(u => u.state !== 'build'), spare)) {
      const b = list.filter(b => !taken.has(b)).sort((p, q) => distanceTo(u, p) - distanceTo(u, q))[0];
      if (!b) return;
      taken.add(b); startBuild(u, b);
    }
  };
  call(open);
  if (open.length > 2) return;
  // a Era IV vem antes, mas a pedra dela só é guardada quando o resto do custo já está pago (antes guardava sempre, e a muralha
  // não saía). A V demora demais para esperar
  const age = ctx.wantAge && ageOf(team) < 4 ? nextAge(team).cost : null;
  const saved = age && canAfford({ ...age, stone: 0 }, team) ? age.stone || 0 : 0;
  const afford = cost => canAfford({ ...cost, stone: (cost.stone || 0) + saved }, team);
  const put = tiles => {
    const made = [];
    for (const [x, y] of tiles) {
      if (made.length >= AI_WALL.batch || !afford(BUILDINGS.wall.cost)) break;
      if (!canPlace('wall', x, y, team)) continue;   // tem gente em cima ou ela ainda não viu: fica para depois
      pay(BUILDINGS.wall.cost, team);
      made.push(createFoundation('wall', x, y, team));
    }
    call(made);
  };
  // 1º os portões: a peça de muralha (com uma de cada lado) e, pronta, o portão por cima
  const pending = w.gates.filter(g => !gateDone(g, team));
  for (const g of pending) {
    const all = [...g.sides, ...g.tiles], empty = all.filter(p => !at(...p));
    if (empty.length) { if (afford({ stone: empty.length * BUILDINGS.wall.cost.stone })) put(empty); continue; }
    const type = g.tiles.length > 1 ? 'widestonegate' : 'stonegate';
    if (g.tiles.every(p => isType(p, 'wall', team)) && afford(BUILDINGS[type].cost)) { pay(BUILDINGS[type].cost, team); call(wallToGate(type, g.tiles, team)); }
    else if (g.tiles.some(p => isGate(p, team))) g.tiles = g.tiles.filter(p => isGate(p, team));   // perdeu parte do largo: segue com o que sobrou
  }
  if (pending.length) return;
  // 2º o resto, em pedaços seguidos; deixa aberto o que prenderia gente ou prédio dela num vão sem portão
  const gaps = holes(w);
  if (gaps.length) { const bad = strands(w, team, ctx); put(gaps.filter(p => !bad(p))); };
}
