// =====================================================================
// RELÍQUIAS (js/reliquias.js): baús guardados, espalhados pelo mapa.
//   - G.relics = { chests, ground }; G.guards = guardiões (kind 'a', `guard` = id do baú). Lista própria, fora de
//     G.fauna: não se doma, não se caça sozinho, não repõe e nenhuma defesa atira neles.
//   - Baú comum (3x3): animais. Baú raro (4x4): bandidos, dois tipos em cada lugar. `model` 0/1 é só desenho.
//   - Dentro: uma relíquia ou só ouro/comida. Ninguém sabe qual até vencer os guardiões e abrir.
//   - A relíquia está num lugar só de cada vez: baú aberto (c.relic), chão (ground), Monge (u.relic) ou Capela (b.relics).
//   - O lugar segue o código do mapa; o conteúdo é sorteado a cada partida. Vem depois de generateMap: o mapa não muda.
// A escolta dos Templários fica em escolta.js.
// =====================================================================
import { civTech } from './civ.js';
import { DEF, MAP_SIZE, RELICS, TECHS, TECH_LEVEL_AGE, WILDLIFE, SITES } from './config.js';
import { shutIn } from './passagem.js';
import { G, inBounds, tileIndex, seededRandom, resourcesOf } from './state.js';
import { findPath, distanceTo, sameLand } from './pathfinding.js';
import { MAP_TYPES } from './map.js';
import { reach, faceTarget, moveUnits, ordered, stepTowards } from './movement.js';
import { damage, isFighter, nearestWild, shootArrow, teamSees } from './combat.js';
import { stepTo, speedOf, perigoAt } from './fauna.js';
import { ageOf, techInFlight } from './buildings.js';
import { checkYield, rollYields, updateOffer, updateYielded } from './rendicao.js';
import { callEscort, endTrip, escortsOf } from './escolta.js';
import { canSee, fogOn, tileVisible } from './fog.js';
import { toast, refreshActions } from './ui.js';
import { redrawMinimapBase } from './render/minimap.js';
import { sfx } from './audio.js';
import { hint } from './dicas.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const midOf = c => ({ x: c.x + c.size / 2, y: c.y + c.size / 2 });
export const relicInfo = id => RELICS.list[id];
export const chestById = id => G.relics && G.relics.chests.find(c => c.id === id);
export const guardsOf = c => (G.guards || []).filter(g => g.guard === c.id && !g.yielded);   // rendidos não guardam mais nada (rendicao.js)
export const guarded = c => !c.open && (G.guards || []).some(g => g.guard === c.id && !g.yielded);
// O que o jogador sabe do baú: atualiza só com ele à vista (fora da névoa)
export function lookOf(c) {
  const m = midOf(c);
  if (!c.look || !fogOn() || tileVisible(m.x, m.y)) c.look = { open: c.open, relic: c.relic || (c.gave && G.time < c.gaveT + 5 ? c.gave : null), guarded: guarded(c) };
  return c.look;
}
const pick = list => list[Math.floor(Math.random() * list.length)];
const shuffle = list => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };

// ---------- lugares ----------
// Longe o bastante das duas Bases? (`noBuild` = quanto o lugar bloqueia em volta)
export function farFromBases(bases, x, y, s, noBuild) {
  const c = { x: x + s / 2, y: y + s / 2 }, span = dist(bases[0], bases[1]);
  return bases.every(({ b, ...m }) => dist(c, m) >= SITES.span * span && Math.max(b.x - x - s, x - b.x - b.size, b.y - y - s, y - b.y - b.size) - noBuild >= SITES.clear);
}
const isTree = o => !!o && o.kind === 'r' && o.type === 'tree';
const free = (x, y, rel, fell) => {
  if (!inBounds(x, y)) return false;
  const i = tileIndex(x, y);
  return (!G.blocked[i] && !G.objectAt[i] || fell && isTree(G.objectAt[i])) && G.tile[i] !== 1 && G.tile[i] !== 4 && G.rel[i] === rel;
};
// Lote livre com `m` casas de folga em volta, tudo no mesmo nível
function clear(x, y, s, m, fell) {
  if (!inBounds(x, y)) return false;
  const rel = G.rel[tileIndex(x, y)];
  if (rel !== 0 && rel !== 1 && rel !== 3) return false;   // paredão ou rampa
  for (let j = y - m; j < y + s + m; j++) for (let i = x - m; i < x + s + m; i++) if (!free(i, j, rel, fell)) return false;
  return true;
}
const NEEDED = new Set(['gold', 'stone', 'berry']);
// Exigências, da melhor à mínima: folga, distância até a Base, até outro baú e até ouro/pedra/frutas;
// `walk` = diferença aceita entre as caminhadas dos dois lados (só no Livre)
const TRIES = [
  { m: 2, base: 20, first: 32, gap: 14, goods: 6, even: 0.08, walk: 0.15, open: true }, { m: 1, base: 18, first: 36, gap: 13, goods: 5, even: 0.14, walk: 0.15, open: true },
  { m: 1, base: 16, first: 44, gap: 12, goods: 3, even: 0.22, walk: 0.2, open: true }, { m: 1, base: 15, first: 44, gap: 12, goods: 2, even: 0.3, walk: 0.25, fell: true, open: true },
  { m: 1, base: 13, first: 60, gap: 10, goods: 1, even: 0.5, walk: 0.4, fell: true, open: true }, { m: 1, base: 11, first: 99, gap: 9, goods: 0, even: 0.7, walk: 0.5, fell: true, open: true },
  { m: 1, base: 11, first: 99, gap: 9, goods: 0, even: 0.45, walk: 0.5, fell: true },   // `fell` = pode abrir uma clareira no mato
];
const wayLength = (from, path) => path.reduce((o, [x, y]) => ({ x, y, d: o.d + Math.hypot(o.x - x, o.y - y) }), { x: from.x, y: from.y, d: 0 }).d;
// Dá para ir de uma Base à outra, e chegar a cada lugar, sem passar perto dos outros? (baú não fecha passagem)
function roomy(sites, bases) {
  const N = MAP_SIZE, r = RELICS.aggro, bad = new Uint8Array(N * N), seen = new Uint8Array(N * N);
  sites.forEach((c, k) => { for (let y = c.y - r; y < c.y + c.size + r; y++) for (let x = c.x - r; x < c.x + c.size + r; x++) if (inBounds(x, y)) bad[tileIndex(x, y)] = k + 1; });
  const from = u => tileIndex(Math.floor(u.x), Math.floor(u.y)), q = [from(bases[0].unit)], met = new Set();
  if (bases.apart) q.push(from(bases[1].unit));
  for (const i of q) seen[i] = 1;
  while (q.length) {
    const i = q.pop(), x = i % N;
    for (const j of [x > 0 ? i - 1 : -1, x < N - 1 ? i + 1 : -1, i - N, i + N]) {
      if (j < 0 || j >= N * N || seen[j] || G.blocked[j]) continue;
      if (bad[j]) { met.add(bad[j]); continue; }
      seen[j] = 1; q.push(j);
    }
  }
  return !!seen[from(bases[1].unit)] && met.size === sites.length;
}
// Dois lugares, um de cada lado (no Justo, espelhados; no Livre, sorteados à parte, a uma caminhada parecida da Base). `first` = perto da Base; raro = à mesma distância das duas
function findPair(rnd, bases, done, rare, first, must) {
  const N = MAP_SIZE, s = rare ? 4 : 3, fair = !G.map || G.map.fair, goods = G.resources.filter(r => NEEDED.has(r.type)), hidden = goods.filter(r => shutIn(r, 0));   // hidden: abrir mato para o baú não pode abrir a clareira escondida
  const span = Math.hypot(bases[0].x - bases[1].x, bases[0].y - bases[1].y);
  const far = (x, y, list, d) => list.every(o => Math.hypot(o.x - x, o.y - y) >= d);
  for (const T of TRIES) {
    if (!T.open && !must) break;
    const good = (x, y, side) => {
      if (!farFromBases(bases, x, y, s, RELICS.noBuild) || !clear(x, y, s, T.m, T.fell)) return false;
      const c = { x: x + s / 2, y: y + s / 2 }, own = dist(c, bases[side]), foe = dist(c, bases[1 - side]);
      if (Math.min(own, foe) < T.base || (rare ? Math.abs(own - foe) > span * (fair ? T.even : Math.min(T.even, SITES.even)) : own >= foe) || (first && own > Math.max(T.first, 1.6 * SITES.span * span))) return false;
      if (!far(x, y, done, T.gap) || !far(x, y, goods, T.goods) || !far(x + s / 2, y + s / 2, hidden, 7)) return false;
      const way = sameLand(bases[side].unit, c) && findPath(bases[side].unit.x, bases[side].unit.y, { x, y, size: s });
      if (!way) return false;
      if (!fair && !rare) { const w = wayLength(bases[side].unit, way); if (ref == null) lastWay = w; else if (Math.max(w, ref) > Math.min(w, ref) * (1 + Math.min(T.walk, SITES.even))) return false; }
      return !!findPath(bases[1 - side].unit.x, bases[1 - side].unit.y, { x, y, size: s }) === !bases.apart;
    };
    const spaced = (...two) => !T.open || roomy([...done, ...two.map(p => ({ x: p.x, y: p.y, size: s }))], bases);
    const look = (side, avoid) => {
      for (let t = 0; t < 1500; t++) {
        const x = Math.floor(rnd() * N), y = Math.floor(rnd() * N);
        if (avoid && Math.hypot(avoid.x - x, avoid.y - y) < T.gap) continue;
        if (!fair && avoid && Math.hypot(N - s - avoid.x - x, N - s - avoid.y - y) < (T.goods ? 6 : 2)) continue;   // Livre: nem perto do ponto espelhado
        if (!good(x, y, side)) continue;
        if (!fair || avoid) { if (spaced({ x, y }, ...(avoid ? [avoid] : []))) return { x, y }; continue; }
        const mx = N - s - x, my = N - s - y;
        if (Math.hypot(mx - x, my - y) >= T.gap && good(mx, my, 1 - side) && spaced({ x, y }, { x: mx, y: my })) return { x, y, twin: { x: mx, y: my } };
      }
      return null;
    };
    let ref = null, lastWay = 0;
    const a = look(0); ref = lastWay;
    const b = a && (a.twin || look(1, a));
    if (a && b) return [{ x: a.x, y: a.y }, { x: b.x, y: b.y }];
  }
  return null;
}
export function markChest(c, g = G) {
  for (let y = c.y; y < c.y + c.size; y++) for (let x = c.x; x < c.x + c.size; x++) { const i = tileIndex(x, y); g.blocked[i] = 1; g.objectAt[i] = c; }
}
export function addChest(x, y, rare, model = 0) {
  const c = { id: G.nextId++, kind: 'c', type: 'chest', team: 2, x, y, size: rare ? 4 : 3, rare: !!rare, model, open: false, openT: 0, look: null };
  for (let j = y - 1; j <= y + c.size; j++) for (let i = x - 1; i <= x + c.size; i++) {   // clareira: tira as árvores do lote e da volta
    const o = inBounds(i, j) && G.objectAt[tileIndex(i, j)];
    if (isTree(o)) { G.resources = G.resources.filter(q => q !== o); G.objectAt[tileIndex(i, j)] = null; G.blocked[tileIndex(i, j)] = 0; }
  }
  G.relics.chests.push(c); markChest(c);
  return c;
}

// ---------- guardiões ----------
export function addGuard(type, x, y, c) {
  const d = DEF[type], g = {
    id: G.nextId++, kind: 'a', type, team: 2, x, y, hp: d.hp, maxHp: d.hp, face: x < c.x + c.size / 2 ? 1 : -1, state: 'idle', target: null, home: { x, y },
    cd: 0, cooldown: 0, thinkT: Math.random() * 0.5, gid: c.id, guard: c.id, relOf: G.rel[tileIndex(Math.floor(x), Math.floor(y))], stuck: 0,
  };
  G.guards.push(g);
  return g;
}
// Animais: um bando da mesma espécie, dos que o mapa tem. Bandidos: dois tipos, sempre um de corpo a corpo
function animalBand() {
  const wild = WILDLIFE[G.map && G.map.type] || WILDLIFE.lakes, type = pick(Object.keys(RELICS.dens).filter(t => wild[t] || t === 'wolf'));
  return Array(RELICS.dens[type]).fill(type);
}
function banditBand() {
  const all = Object.keys(RELICS.bandits), a = pick(all.filter(t => DEF[t].rng <= 1.5)), b = pick(all.filter(t => t !== a));
  return [a, b].flatMap(t => Array(RELICS.bandits[t]).fill(t));
}
function placeGuards(c, band) {
  const m = midOf(c), rel = G.rel[tileIndex(c.x, c.y)], turn = Math.random() * Math.PI * 2;
  band.forEach((type, i) => {
    for (let k = 0; k < 40; k++) {
      const a = turn + (i + k * 0.37) / band.length * Math.PI * 2, r = c.size / 2 + 0.9 + (k % 5) * 0.35, x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r;
      if (free(Math.floor(x), Math.floor(y), rel) && !guardsOf(c).some(o => Math.hypot(o.x - x, o.y - y) < 0.7)) { addGuard(type, x, y, c); return; }
    }
  });
}

// ---------- começo da partida ----------
export function initRelics() {
  G.relics = null; G.guards = [];
  const bases = [0, 1].map(t => { const b = G.buildings.find(o => o.team === t && DEF[o.type].base); return b && { ...midOf(b), b, unit: G.units.find(u => u.team === t) }; });
  if (bases.some(b => !b || !b.unit)) return;
  G.relics = { chests: [], ground: [] };
  const isles = !!(MAP_TYPES[G.map && G.map.type] || {}).isles, P = isles ? RELICS.isles : RELICS.count[MAP_SIZE];
  bases.apart = !sameLand(bases[0].unit, bases[1].unit);
  const rnd = seededRandom((((G.map && G.map.seed) || 1) ^ 0x2e11c5) >>> 0), done = [], pairs = [];
  // primeiro o par perto das Bases, depois os raros e o resto: num mapa apertado, o que não couber sem fechar passagem fica de fora
  const plan = [[false, true, true], ...Array(P.rare / 2).fill(0).map((_, k) => [true, false, k === 0]), ...Array(P.common / 2 - 1).fill([false, false, false])];
  for (const [rare, first, must] of plan) {
    const pair = findPair(rnd, bases, done, rare, first, must);
    if (!pair) continue;
    const two = pair.map(p => addChest(p.x, p.y, rare, rnd() < 0.5 ? 0 : 1));
    done.push(...two); pairs.push(two);
  }
  // guardiões: no Justo, iguais nos dois lados do par; no Livre, sorteados para cada baú
  const band = c => c.rare ? banditBand() : animalBand();
  for (const [a, b] of pairs) { const first = band(a); placeGuards(a, first); placeGuards(b, G.map.fair ? first : band(b)); }
  rollYields(pairs);
  // conteúdo: nos comuns, a mesma quantidade de relíquias para cada lado; nos raros, longe igual das duas Bases, tanto faz
  const ids = { false: shuffle(Object.keys(RELICS.list).filter(k => !RELICS.list[k].rare)), true: shuffle(Object.keys(RELICS.list).filter(k => RELICS.list[k].rare)) };
  const give = (list, n) => shuffle([...list]).forEach((c, i) => {
    if (i < n && ids[c.rare].length) c.relic = ids[c.rare].pop();
    else { c.gift = Math.random() < RELICS.techChance ? 'tech' : pick(['gold', 'food']); c.amount = RELICS.gift[c.rare ? 'rare' : 'common']; }
  });
  const common = pairs.filter(p => !p[0].rare);
  for (const side of [0, 1]) give(common.map(p => p[side]), P.commonRelics / 2);
  give(pairs.filter(p => p[0].rare).flat(), P.rareRelics);
}

// ---------- um quadro ----------
const isLand = u => !DEF[u.type].boat && !DEF[u.type].ship;
// Passam batidos: Explorador, animal domesticado e aldeão (só se ele atacar primeiro). Sem isso, quem coleta por perto morria um a um
export const harmless = u => u.type === 'scout' || DEF[u.type].tamed || (u.type === 'villager' && !(u.state === 'attack' && u.target && u.target.guard));
// Dormindo, enxergam a `aggro` casas do BAÚ (não de cada guardião): a mesma beirada que os caminhos evitam (dangerMap)
const prey = (g, r, c = null) => {
  let best = null, bd = 99, near = false;
  for (const u of G.units) {
    if (u.dead || !isLand(u) || harmless(u) || dist(u, g.home) > RELICS.leash || dist(u, g) > r + (c ? 8 : 3)) continue;
    if (c ? distanceTo(u, c) < r : dist(u, g) <= r) near = true;
    const d = dist(u, g) + (isFighter(u) ? 0 : 8);   // tropa primeiro: a escolta protege o Monge
    if (d < bd) { bd = d; best = u; }
  }
  return near ? best : null;
};
function wake(g, u) { if (!g.dead && g.target !== u) { g.target = u; g.state = 'chase'; g.way = null; } }
const wakeAll = (g, u) => { for (const o of G.guards) if (o.guard === g.guard && o.state !== 'chase') wake(o, u); };
// Chamado por animalHurt: bateu em um, vêm todos (só o que está dentro do território)
export function guardHurt(g, source) {
  g.calmT = G.time + 4;
  if (source && source.kind === 'u' && !source.dead && isLand(source) && dist(source, g.home) <= RELICS.leash) { if (g.state !== 'chase' || !isFighter(g.target)) wake(g, source); wakeAll(g, source); }
}
// Anda até o ponto; parado por um obstáculo, contorna por um caminho
function walk(g, x, y, run, dt) {
  const v = speedOf(g, run);
  if (g.way && g.way.length && G.time < g.wayT) { if (stepTo(g, g.way[0][0] + 0.5, g.way[0][1] + 0.5, v, dt) === true) g.way.shift(); return false; }
  g.way = null;
  if (stepTo(g, x, y, v, dt) === true) return true;
  if ((g.pgT = (g.pgT || 0) + dt) >= 0.8) {
    const d = Math.hypot(g.x - x, g.y - y);
    if (g.pgD != null && g.pgD - d < 0.25) { g.way = findPath(g.x, g.y, { x: Math.floor(x), y: Math.floor(y), size: 1 }); g.wayT = G.time + 2; }
    g.pgT = 0; g.pgD = d;
  }
  return false;
}
function updateGuard(g, dt) {
  const d = DEF[g.type];
  g.cd -= dt; g.cooldown = g.cd; g.walking = false;
  if (g.hitFlash > 0) g.hitFlash -= dt;
  if (g.attackAnim > 0) g.attackAnim -= dt;
  if (g.state !== 'chase' && !(g.calmT > G.time)) g.hp = Math.min(g.maxHp, g.hp + g.maxHp * RELICS.rest * dt);
  if (g.state === 'chase') {
    let t = g.target;
    if (!t || t.dead || !G.units.includes(t) || dist(t, g.home) > RELICS.leash) {
      t = prey(g, RELICS.aggro + 3);
      if (!t) { g.state = 'return'; g.target = null; g.way = null; return; }
      wake(g, t);
    }
    if (dist(g, t) > d.rng * 0.9 + 0.35) { walk(g, t.x, t.y, true, dt); return; }
    g.way = null;
    if (g.cd > 0) return;
    g.cd = d.cd; g.attackAnim = 0.3;
    if (t.x !== g.x || t.y !== g.y) g.face = t.x - g.x - (t.y - g.y) > 0 ? 1 : -1;
    if (d.rng > 1.5) shootArrow(g.x, g.y, t.x, t.y, g);
    damage(t, d.dmg, g); perigoAt(g, t);
    return;
  }
  if ((g.thinkT -= dt) <= 0) {
    g.thinkT = 0.4 + Math.random() * 0.2;
    const u = prey(g, RELICS.aggro, chestById(g.guard));
    if (u) { wake(g, u); wakeAll(g, u); return; }
    if (g.state === 'idle' && Math.random() < 0.12) { g.goal = [g.home.x + Math.random() * 1.6 - 0.8, g.home.y + Math.random() * 1.6 - 0.8]; g.state = 'wander'; g.roamT = G.time + 3; }
  }
  if (g.state === 'return') { if (walk(g, g.home.x, g.home.y, true, dt)) g.state = 'idle'; }
  else if (g.state === 'wander' && (G.time > g.roamT || stepTo(g, g.goal[0], g.goal[1], d.spd, dt) !== false)) g.state = 'idle';
}
// Guardião acordado (perseguindo alguém) que o time vê: a tropa parada reage a ele; o que dorme no lugar, não
export function nearestGuard(pos, team, radius, skipId = 0) {
  let best = null, bd = radius;
  for (const g of G.guards || []) {
    if (g.dead || g.state !== 'chase' || g.id === skipId || !teamSees(team, g.x, g.y)) continue;
    const d = Math.hypot(g.x - pos.x, g.y - pos.y);
    if (d > 4 && dist(g, g.home) < 2.5) continue;   // brigando dentro do acampamento: ninguém corre para lá por conta própria, um a um
    if (d < bd) { bd = d; best = g; }
  }
  return best;
}
// Baú guardado que o time conhece a menos de `r` casas do ponto (a IA não se reúne nem persegue ali)
export function chestNear(team, x, y, r) {
  return !!G.relics && !!dangerMap(team) && G.relics.chests.some(c => guarded(c) && dist(midOf(c), { x, y }) < r + c.size / 2 && dangerMap(team)[tileIndex(c.x, c.y)]);
}
export function guardDead(g) {
  G.guards = G.guards.filter(o => o !== g);
  G.effects.push({ kind: 'dust', x: g.x, y: g.y, s: 0.6, t: 0, duration: 0.7 });
  const c = chestById(g.guard);
  checkYield(c);
  if (c && !c.offer && !guarded(c) && canSee(g) && !G.spectate) { toast('Guardiões vencidos! Mande um Monge ou um soldado abrir o baú'); sfx('done'); }
}

// Casas perto de baú guardado que o time já viu (casas a mais que vale andar para não pisar ali) ou null: o caminho dá a volta (findPath).
// Pouco de propósito: com um valor alto a volta podia cruzar o mapa inteiro, até pela Base inimiga
const danger = [{}, {}];
export function dangerMap(team) {
  if (!G.relics || team < 0 || !G.relics.chests.length) return null;
  const D = danger[team];
  if (D.at === G.time && D.of === G.relics) return D.map;
  const seen = team === 0 ? G.spectate ? G.aiSeen0 : (G.fog && G.fog.on ? G.fog.seen : null) : G.aiSeen;
  const list = G.relics.chests.filter(c => guarded(c) && (!seen || seen[tileIndex(c.x + 1, c.y + 1)])), key = list.map(c => c.id).join();
  if (key !== D.key || D.of !== G.relics) {
    D.key = key; D.map = list.length ? new Uint8Array(MAP_SIZE * MAP_SIZE) : null;
    // por dentro (onde o guardião enxerga) custa bem mais que pela beirada, senão cortar pelo meio sairia igual
    for (const [r, v] of [[RELICS.aggro + 2, 1], [RELICS.aggro, 5]]) for (const c of list) for (let y = c.y - r; y < c.y + c.size + r; y++) for (let x = c.x - r; x < c.x + c.size + r; x++) if (inBounds(x, y)) D.map[tileIndex(x, y)] = v;
  }
  D.at = G.time; D.of = G.relics;
  return D.map;
}

let acc = 0;
export function updateRelics(dt) {
  if (!G.relics || G.showcase) return;
  for (const g of [...G.guards]) if (!g.dead) (g.yielded ? updateYielded : updateGuard)(g, dt);
  if ((acc += dt) < 0.5) return;
  acc = 0;
  for (const c of G.relics.chests) updateOffer(c);
  for (const c of G.relics.chests) if (!c.told && !c.open && G.fog && G.fog.on && canSee(c)) {
    c.told = true;
    if (guarded(c)) { toast(c.rare ? 'Acampamento de bandidos à vista: eles guardam um baú raro' : 'Baú guardado por animais à vista', 1); hint('relic'); }
  }
}

// ---------- baú, chão, Monge e Capela ----------
export const isCarrier = u => !!u && u.kind === 'u' && u.type === 'healer';
const text = id => `${relicInfo(id).name} (${relicInfo(id).text})`;
// Segredo de ferreiro: o próximo nível de Forja, Flechas ou Cota que a era permite, na hora e de graça (mesmo sem Ferreiro).
// O que faltar para o valor do baú vem em ouro. false = não há nível para dar
function openScroll(c, u) {
  const t = u.team, kind = c.rare ? 'rare' : 'common', next = k => G.tech[t][k] + 1;
  const can = ['melee', 'ranged', 'armor'].filter(k => next(k) <= Math.min(RELICS.techMax[kind], TECHS[k].levels.length) && TECH_LEVEL_AGE[next(k) - 1] <= ageOf(t) && !techInFlight(t, k).length);
  if (!can.length) return false;
  const k = pick(can), lvl = next(k), rest = Math.max(0, c.amount - Object.values(TECHS[k].levels[lvl - 1].cost).reduce((a, b) => a + b, 0));
  G.tech[t][k] = lvl; resourcesOf(t).gold += rest;
  c.gave = 'tech'; c.gaveT = G.time;
  if (t === 0) { toast(`O baú tinha o segredo de um ferreiro: ${civTech(k, TECHS[k]).name} ${lvl}${rest ? ` e +${rest} de ouro` : ''}`, 1); sfx('done'); refreshActions(); }
  return true;
}
function openChest(c, u) {
  c.open = true;
  if (!c.relic) c.owner = u.team;   // sem relíquia: o acampamento é de quem abriu
  G.effects.push({ kind: 'dust', ...midOf(c), s: 0.8, t: 0, duration: 0.7 });
  if (c.gift === 'tech') { if (openScroll(c, u)) { c.gift = null; return; } c.gift = pick(['gold', 'food']); }
  if (c.gift) {
    resourcesOf(u.team)[c.gift] += c.amount; c.gave = c.gift; c.gaveT = G.time;
    if (u.team === 0) { toast(`O baú não tinha relíquia: +${c.amount} de ${c.gift === 'gold' ? 'ouro' : 'comida'}`); sfx('done'); }
    c.gift = null;
  } else if (u.team === 0) { toast(`Relíquia: ${text(c.relic)}${isCarrier(u) ? '' : '. Mande um Monge buscar'}`, 1); sfx('done'); }
}
// Os dois lados sabem que alguém pegou uma relíquia; só o dono sabe qual
function take(u, id) {
  u.relic = id;
  if (u.team === 0) { sfx('done'); refreshActions(); } else if (!G.spectate) { toast('O inimigo pegou uma relíquia', 1); sfx('alert'); }
}
// Terra livre mais perto (também para quem afundou no mar)
function dropSpot(x, y) {
  x = Math.floor(x); y = Math.floor(y);
  for (let r = 0; r < MAP_SIZE; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    if (Math.max(Math.abs(i), Math.abs(j)) !== r || !inBounds(x + i, y + j)) continue;
    const k = tileIndex(x + i, y + j);
    if (!G.blocked[k] && !G.objectAt[k] && G.tile[k] !== 1 && !G.relics.ground.some(o => o.x === x + i && o.y === y + j)) return [x + i, y + j];
  }
  return [x, y];
}
function toGround(id, x, y) { const [i, j] = dropSpot(x, y); G.relics.ground.push({ id: G.nextId++, kind: 'x', type: 'relic', team: 2, relic: id, x: i, y: j, size: 1 }); }
export function dropRelic(u) {
  if (!u.relic || !G.relics) return;
  toGround(u.relic, u.x, u.y);
  if (u.team === 0) toast(`O Monge caiu e deixou no chão: ${relicInfo(u.relic).name}`, 2);
  u.relic = null;
}
// Capela destruída ou derrubada
export function chapelFell(b) {
  const list = (b.relics || []).filter(Boolean);
  if (!list.length || !G.relics) return;
  list.forEach((id, i) => toGround(id, b.x + i, b.y + 1));
  b.relics = [];
  if (b.team === 0) toast(list.length > 1 ? 'A Capela caiu: 2 relíquias ficaram no chão' : `A Capela caiu e deixou no chão: ${relicInfo(list[0]).name}`, 2);
}
const kept = b => (b.relics || []).filter(Boolean).length;
export const hasRoom = b => b.type === 'chapel' && !b.dead && b.progress >= 1 && kept(b) < RELICS.perChapel;
export function chapelFor(u) {
  return G.buildings.filter(b => b.team === u.team && hasRoom(b) && sameLand(u, b)).sort((a, b) => distanceTo(u, a) - distanceTo(u, b))[0] || null;
}
function store(u, b) {
  const id = u.relic; u.relic = null;
  (b.relics ||= []).push(id);
  if (u.team === 0) { toast(`Relíquia guardada na Capela: ${relicInfo(id).text}`); sfx('done'); refreshActions(); }
}

// ---------- ordens ----------
const idle = u => { Object.assign(u, { state: 'idle', target: null, path: null, pathTarget: null, rj: null }); };
export function startRelicJob(u, kind, id) { Object.assign(u, { state: 'relic', rj: { kind, id }, target: null, path: null, pathTarget: null, amove: null, explore: false, buildQueue: null, stuckCount: 0 }); }
const say = (u, t, p = 0) => { if (u.team === 0) toast(t, p); };
// Leva à Capela com vaga mais perto; sem nenhuma, avisa e fica com ela
export function toChapel(u, b = null) {
  const c = b && hasRoom(b) ? b : chapelFor(u);
  if (c) startRelicJob(u, 'store', c.id);
  else { say(u, `Nenhuma Capela com vaga (cada uma guarda ${RELICS.perChapel}): construa outra. O Monge fica com a relíquia`, 1); idle(u); }
  return !!c;
}
// Alvo que o jogador conhece e ainda interessa, o mais perto do Monge
export function knownGoal(u) {
  const list = [...G.relics.ground.map(o => ['ground', o]), ...G.relics.chests.filter(c => { const k = lookOf(c); return !k.open || (k.relic && !RELICS.gift[k.relic] && RELICS.list[k.relic]); }).map(c => ['chest', c])];
  return list.filter(([, o]) => canSee(o) && sameLand(u, midOf(o))).sort((a, b) => distanceTo(u, a[1]) - distanceTo(u, b[1]))[0] || null;
}

const say1 = (us, t, p = 0) => { if (us.some(u => u.team === 0)) toast(t, p); };
// Ordem direta de atacar um guardião: todos que lutam (e aldeões) vão; quem cura fica
export function guardOrder(units, g) {
  if (g.yielded) { say1(units, 'Eles se renderam: não lutam mais'); return 0; }
  const go = units.filter(u => !DEF[u.type].heal && !DEF[u.type].support);
  for (const u of go) { ordered(u); Object.assign(u, { state: 'attack', target: g, path: null, repathTimer: 0, amove: null }); }
  const c = chestById(g.guard), need = c && c.rare ? RELICS.advice.rare : RELICS.advice.common;
  if (go.length && go.length < need) say1(go, `Ataque fraco: os guardiões vêm todos juntos (sugestão: ${need} soldados da Era III)`, 1);
  return go.length;
}
// Toque num baú, numa relíquia no chão ou na sua Capela. false = não é caso disso
export function relicOrder(units, o, tx, ty) {
  const monk = units.filter(u => isCarrier(u) && (o.type === 'chapel') === !!u.relic).sort((a, b) => distanceTo(a, o) - distanceTo(b, o))[0];
  const form = us => { if (us.length) moveUnits(us, tx, ty, us[0].team === 0 && !G.spectate ? 'player' : 'rect'); };
  if (o.kind === 'b') { if (!monk) return false; toChapel(monk, o); form(units.filter(u => u !== monk)); return true; }
  if (o.kind === 'x') {
    if (monk) startRelicJob(monk, 'ground', o.id); else say1(units, 'Só um Monge de mãos livres carrega a relíquia');
    form(units.filter(u => u !== monk));
    return true;
  }
  const k = lookOf(o), troop = units.filter(isFighter);
  let rest = units.filter(u => u !== monk);
  if (k.guarded && guarded(o) && troop.length) {
    const g = guardsOf(o).sort((a, b) => dist(a, troop[0]) - dist(b, troop[0]))[0];
    guardOrder(troop, g); rest = rest.filter(u => !troop.includes(u));
  } else if (!monk && !k.open && troop.length) { ordered(troop[0]); startRelicJob(troop[0], 'chest', o.id); rest = rest.filter(u => u !== troop[0]); }
  if (monk) startRelicJob(monk, 'chest', o.id);
  form(rest);
  return true;
}
// Botão "Coletar relíquia" do Monge: chama os Templários livres e vai ao baú conhecido mais perto
export function collectRelic(m) {
  const n = callEscort(m), goal = knownGoal(m), who = n ? `${n} ${n > 1 ? 'Templários vão' : 'Templário vai'} com ele` : 'nenhum Templário livre: ele vai sozinho';
  if (goal) { startRelicJob(m, goal[0], goal[1].id); say(m, `Indo à relíquia mais perto; ${who}. Toque em outro baú para trocar`); }
  else say(m, `Nenhum baú conhecido: explore o mapa. ${n ? `${n} na escolta: mova só o Monge` : 'Nenhum Templário livre'}`, 1);
}
// Baú já esvaziado: aberto e sem relíquia dentro
export const emptied = c => c.open && !c.relic;
// Construir perto de acampamento com o baú ainda cheio: ninguém (o jogador só é barrado por baú que já viu). Esvaziado, libera para os dois lados
export const nearChest = (team, x, y, s) => !!G.relics && G.relics.chests.some(c => !emptied(c) && Math.max(c.x - x - s, x - c.x - c.size, c.y - y - s, y - c.y - c.size) < RELICS.noBuild && (team !== 0 || canSee(c)));
// Desmontar o acampamento: só quem recolheu a relíquia (baú sem relíquia: quem abriu), e sem rendido esperando decisão
export const canDismantle = (c, team = 0) => !!c && c.kind === 'c' && emptied(c) && c.owner === team;
export function dismantle(c) {
  if (!canDismantle(c) || c.offer) return false;
  for (let y = c.y; y < c.y + c.size; y++) for (let x = c.x; x < c.x + c.size; x++) { const i = tileIndex(x, y); G.blocked[i] = 0; G.objectAt[i] = null; }
  G.relics.chests = G.relics.chests.filter(o => o !== c);
  G.selection = G.selection.filter(o => o !== c);
  (G.freed ||= []).push({ x: c.x, y: c.y, size: c.size });   // bloqueio caiu: refaz caminhos
  G.effects.push({ kind: 'dust', ...midOf(c), s: 1.6, t: 0, duration: 0.9 });
  redrawMinimapBase();
  return true;
}

// Outro baú guardado no caminho: o Monge para antes dele; escolta que dá conta abre passagem, fraca não vai. true = parou
function blockedWay(u, j, o) {
  const c = u.path && u.path.length && G.relics.chests.find(c => c !== o && guarded(c) && distanceTo(u, c) < RELICS.hold + 2.5 && u.path.slice(0, 12).some(([x, y]) => distanceTo({ x: x + 0.5, y: y + 0.5 }, c) < RELICS.aggro));
  if (!c) { j.via = 0; return false; }
  const n = escortsOf(u).length, need = Math.ceil((c.rare ? RELICS.advice.rare : RELICS.advice.common) * 0.8);
  if (n < need) { say(u, `Outro baú guardado fecha o caminho: o Monge parou. Leve mais ${need - n} Templários ou limpe antes`, 1); idle(u); }
  else if (j.via !== c.id) { j.via = c.id; u.trip && (u.trip.n = (u.trip.n || 0) + 1); say(u, 'Outro baú guardado no caminho: a escolta vai limpar primeiro'); }
  return true;
}
export function updateRelicJob(u, dt) {
  const j = u.rj;
  if (!j || !G.relics) { idle(u); return; }
  const foe = nearestGuard(u, u.team, 7);
  if (foe) {   // guardião solto por perto: recua para fora do alcance dele e deixa a tropa resolver
    u.path = null; u.pathTarget = null;
    const dx = u.x - foe.home.x, dy = u.y - foe.home.y, d = Math.hypot(dx, dy) || 1;
    if (d < RELICS.leash + 1.5) for (const t of [0, 0.7, -0.7, 1.4, -1.4]) { const c = Math.cos(t), n = Math.sin(t); if (stepTowards(u, u.x + (dx * c - dy * n) / d, u.y + (dx * n + dy * c) / d, dt)) break; }
    return;
  }
  if (u.trip) {   // espera a escolta: no começo todos, no caminho a maior parte (até `wait` s)
    const es = escortsOf(u), late = es.filter(s => dist(s, u) > 5).length;
    if (late * 2 <= es.length) u.trip.lag = 0; else u.trip.lag = (u.trip.lag || 0) + dt;
    if (late && (G.time < u.trip.wait || u.trip.lag && u.trip.lag < RELICS.escort.wait)) { u.path = null; u.pathTarget = null; return; }
  }
  if (u.trip && escortsOf(u).length && nearestWild(u, u.team, 5)) { u.path = null; u.pathTarget = null; return; }   // fera por perto: não anda na frente da escolta
  if (j.kind === 'store') {
    const b = G.buildings.find(o => o.id === j.id);
    if (!u.relic) { idle(u); return; }
    if (!b || !hasRoom(b)) { toChapel(u); return; }
    if (blockedWay(u, j, null)) return;
    const k = reach(u, b, 1, dt);
    if (k === -1) { say(u, 'O Monge não acha caminho até a Capela', 1); idle(u); }
    if (k === 1) { store(u, b); idle(u); endTrip(u, true); }
    return;
  }
  const o = j.kind === 'ground' ? G.relics.ground.find(r => r.id === j.id) : chestById(j.id);
  if (!o || u.relic) { if (u.relic) { toChapel(u); return; } say(u, 'A relíquia não está mais lá'); idle(u); endTrip(u, true); return; }
  if (o.open && !(o.relic && isCarrier(u))) {   // já abriram: só descobre ao ver
    const m = midOf(o);
    if (teamSees(u.team, m.x, m.y)) { say(u, o.relic ? 'Só um Monge carrega a relíquia' : 'O baú já está vazio'); idle(u); endTrip(u, true); return; }
  }
  if (blockedWay(u, j, o)) return;
  if (j.kind === 'chest' && guarded(o)) {   // guardiões vivos: para antes do alcance deles e espera a tropa vencer
    const m = midOf(o);
    if (distanceTo(u, o) > RELICS.hold + (j.held ? 1.5 : 0)) { if (reach(u, o, RELICS.hold, dt) === -1) { say(u, 'Sem caminho até o baú', 1); idle(u); } return; }
    u.path = null; u.pathTarget = null; j.held = true; faceTarget(u, m.x, m.y);
    if (!j.told) {
      j.told = true;
      const n = G.units.filter(s => s.team === u.team && isFighter(s) && dist(s, u) < 12).length, need = o.rare ? RELICS.advice.rare : RELICS.advice.common;
      if (!n) say(u, `O baú tem guardiões vivos: o Monge espera aqui. Mande Templários ou tropa (sugestão: ${need})`, 1);
      else if (n < need) say(u, `Escolta fraca para este baú: ${n} de ${need} sugeridos`, 1);
    }
    return;
  }
  const k = reach(u, o, 0.9, dt);
  if (k === -1) { say(u, 'Sem caminho até a relíquia', 1); idle(u); return; }
  if (k !== 1) return;
  const m = midOf(o); faceTarget(u, m.x, m.y);
  if (j.kind === 'ground') { G.relics.ground = G.relics.ground.filter(r => r !== o); G.selection = G.selection.filter(s => s !== o); take(u, o.relic); toChapel(u); return; }
  if (!o.open) {
    u.working = true;
    if ((o.openT += dt) < RELICS.openTime) return;
    openChest(o, u);
  }
  if (o.relic && isCarrier(u)) { const id = o.relic; o.relic = null; o.owner = u.team; take(u, id); toChapel(u); return; }
  idle(u);
  if (isCarrier(u)) endTrip(u, true);   // só tinha ouro ou comida
}
