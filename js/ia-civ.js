// =====================================================================
// IA: as unidades e pesquisas próprias de cada lado (Egito e medieval).
// `queueUnit` e `startCity` já recusam o que o lado não tem (civHas), então
// as duas listas convivem aqui. Fácil não usa nada disto (`maxTech` 0).
// O Posto avançado mora aqui também (`outpost`): só sobe onde os aldeões dela
// JÁ coletam longe da Base e o lugar é seguro, para não puxar ninguém para o meio
// do mapa. Feito, ela pesquisa a Estacada (flechas) e o que for do lado.
// =====================================================================
import { G, aiOf, canAfford } from './state.js';
import { UNITS, DEF, OUTPOST } from './config.js';
import { queueUnit, ageOf } from './buildings.js';
import { aiKnows } from './intel.js';
import { civHas } from './civ.js';
import { moveUnits } from './movement.js';

// Pesquisas: as da Era III (Normal e Difícil) e as que só o Difícil faz
export const CIV_TECHS = ['desertwell', 'shelterwall', 'caltrops', 'hostel', 'sledge', 'wedjat', 'vigil', 'baskets', 'hoist', 'logsled', 'carpentry', 'sealedsilo', 'bakery', 'ironwheels', 'warhorses'];
export const CIV_LATE = ['wetleather', 'windlass', 'chariotcharge', 'royalsappers', 'crochide', 'oath', 'talus', 'ramparts'];

// Só pesquisa quando há quem aproveite
const NEEDS = {
  wedjat: ['healer'], vigil: ['healer'], crochide: ['templar'], oath: ['templar'],
  wetleather: ['ram', 'catapult'], ironwheels: ['ram', 'catapult', 'bombard'], windlass: ['catapult', 'bombard'], royalsappers: ['ram'],
  chariotcharge: ['cavalry', 3], warhorses: ['cavalry', 'horsearcher', 'lancer', 3],
};
export function techUseful(ctx, team, t) {
  if (t === 'bakery') return ctx.villagers.length < ctx.d.maxVillagers - 2;   // com os aldeões completos não serve
  if (t === 'sealedsilo') return ctx.buildings.filter(b => b.type === 'farm').length >= 3;
  const need = NEEDS[t];
  if (!need) return true;   // as de prédio só começam se o prédio existe (cityAt)
  const min = typeof need.at(-1) === 'number' ? need.at(-1) : 1;
  return G.units.filter(u => u.team === team && !u.dead && need.includes(u.type)).length >= min;
}

// vivos + na fila
const owned = (team, type) => G.units.filter(u => u.team === team && u.type === type && !u.dead).length +
  G.buildings.reduce((n, b) => n + (b.team === team && b.queue ? b.queue.filter(q => (q.type || q) === type).length : 0), 0);

// Apoios e especialistas, poucos de cada: [prédio, tipo, exército mínimo, quantos]
const SUPPORT = [
  ['barracks', 'bugler', 8, 1],
  ['chapel', 'priestess', 6, 1],
  ['chapel', 'confessor', 6, 1],
  ['chapel', 'templar', 8, 3],
  ['citadel', 'bearer', 10, 1],
  ['temple', 'reader', 8, 1],
  ['temple', 'preacher', 8, 1],
  ['siege', 'climber', 6, 3],
];
// Na Capela e no Templo o apoio só começa depois do 1º Monge e do 1º Sacerdote, para não tomar a vez deles.
export function trainSupport(ctx, team) {
  const { d, army, buildings } = ctx;
  if (!d.maxTech) return;
  for (const [at, type, min, max] of SUPPORT) {
    if (army.length < min || (ctx.wantAge && army.length >= d.ageGuard) || (UNITS[type].age || 1) > ageOf(team)) continue;
    // Escalador só quando ela já viu muralha sua; Confessor só quando já viu quem converte
    if (type === 'climber' && !G.buildings.some(b => b.team !== team && (b.wall || b.gate) && aiKnows(b))) continue;
    if (type === 'confessor' && !ctx.sawPriest) continue;
    if (at === 'temple' && d.priests && !owned(team, 'priest')) continue;
    if (at === 'chapel' && d.healers && !owned(team, 'healer')) continue;
    const b = buildings.find(o => o.type === at && o.progress >= 1 && !o.queue.length);
    if (b && owned(team, type) < max) queueUnit(b, type);
  }
}

// ---------- Posto avançado ----------
// Lugar de coleta longe: a partir de FAR casas da Base, com PEOPLE aldeões ou mais por perto
const POST = { far: OUTPOST.minOwnBase - 1, people: 2, near: 8, apart: 12, danger: 14, memory: 90, calm: 60, lost: 240, side: 0.7 };
const hyp = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mid = b => ({ x: b.x + b.size / 2, y: b.y + b.size / 2 });
export const postsOf = (buildings, done) => buildings.filter(b => b.type === 'outpost' && (!done || b.progress >= 1));
// Nada seu (tropa lembrada há pouco, prédio que atira) perto; e do lado dela do mapa, se já sabe onde você mora
function safeSpot(ai, team, p, center) {
  const intel = ai.intel;
  if (intel.base && hyp(p, center) > POST.side * hyp(p, intel.base)) return false;
  for (const s of Object.values(intel.units))
    if (s.t !== 'villager' && s.t !== 'scout' && !DEF[s.t].boat && G.time - s.at < POST.memory && hyp(s, p) < POST.danger) return false;
  return !G.buildings.some(b => b.team !== team && !b.dead && (DEF[b.type].rng || DEF[b.type].base) && hyp(mid(b), p) < POST.danger && aiKnows(b));
}
// Onde vale um Posto agora: { at, builders } ou null
export function outpostWanted(ctx, team) {
  const { d, center, villagers, buildings } = ctx, ai = aiOf(team);
  if (!d.outposts || ageOf(team) < DEF.outpost.age) return null;
  const posts = postsOf(buildings);
  if (posts.length < (ai.posts || 0)) ai.postLost = G.time;   // derrubaram um: espera antes de arriscar de novo
  ai.posts = posts.length;
  if (posts.length >= Math.min(d.outposts, DEF.outpost.max) || posts.some(b => b.progress < 1)) return null;
  if (G.time - (ai.alarmAt ?? -999) < POST.calm || G.time - (ai.postLost ?? -999) < POST.lost) return null;
  const gathering = villagers.filter(v => v.state === 'gather' && v.target && v.target.kind === 'r');
  for (const v of gathering) {
    const at = { x: v.target.x + 0.5, y: v.target.y + 0.5 };
    if (hyp(at, center) < POST.far || posts.some(b => hyp(mid(b), at) < POST.apart)) continue;
    const crew = gathering.filter(o => hyp(o, at) < POST.near);
    if (crew.length >= POST.people && safeSpot(ai, team, at, center)) return { at, builders: crew.slice(0, 2) };
  }
  return null;
}

// ---------- Carro de burro (só o Egito) ----------
// Só quando ela já tem o Cercado (não faz um só para o carro). Fica ao lado de quem coleta longe de qualquer entrega.
const CART = { max: 2, far: 9, near: 6, people: 2, reserve: 60 };
export function carts(ctx, team) {
  const { d, center, villagers, buildings } = ctx, ai = aiOf(team);
  if (!d.maxTech || !civHas('donkeycart', team)) return;
  const pen = buildings.find(b => b.type === 'corral' && b.progress >= 1);
  if (!pen) return;
  const drops = buildings.filter(b => DEF[b.type].drop && b.progress >= 1).map(mid);
  const crew = villagers.filter(v => v.state === 'gather' && v.target && v.target.kind === 'r' && drops.every(p => hyp(p, v.target) > CART.far));
  const spots = crew.filter(v => crew.filter(o => hyp(o.target, v.target) < CART.near).length >= CART.people).map(v => ({ x: v.target.x + 0.5, y: v.target.y + 0.5 }))
    .filter(p => safeSpot(ai, team, p, center));
  const mine = G.units.filter(u => u.team === team && u.type === 'donkeycart' && !u.dead);
  for (const cart of mine) {
    if (cart.state !== 'idle') continue;
    if (!safeSpot(ai, team, cart, center)) { moveUnits([cart], Math.floor(center.x), Math.floor(center.y)); continue; }
    // já está servindo alguém: fica; senão vai ao grupo que nenhum outro carro atende
    if (crew.some(v => hyp(v.target, cart) < CART.near)) continue;
    const p = spots.find(s => mine.every(o => o === cart || hyp(o, s) >= CART.near));
    if (p) moveUnits([cart], Math.floor(p.x), Math.floor(p.y));
  }
  const cost = UNITS.donkeycart.cost;
  if (spots.length && !ctx.wantAge && !pen.queue.length && owned(team, 'donkeycart') < CART.max && (ai.res.wood || 0) >= cost.wood + CART.reserve && canAfford(cost, team)) queueUnit(pen, 'donkeycart');
}
