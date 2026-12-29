// =====================================================================
// IA: as unidades e pesquisas próprias de cada lado (Egito e medieval).
// `queueUnit` e `startCity` já recusam o que o lado não tem (civHas), então
// as duas listas convivem aqui. Fácil não usa nada disto (`maxTech` 0).
// Fora de propósito: o Posto avançado (e as pesquisas dele). Longe da Base ele
// levava aldeões e Guardas para o meio do mapa, sem defesa.
// =====================================================================
import { G } from './state.js';
import { UNITS } from './config.js';
import { queueUnit, ageOf } from './buildings.js';
import { aiKnows } from './intel.js';

// Pesquisas: as da Era III (Normal e Difícil) e as que só o Difícil faz
export const CIV_TECHS = ['sledge', 'wedjat', 'vigil', 'baskets', 'hoist', 'logsled', 'carpentry', 'sealedsilo', 'bakery', 'ironwheels', 'warhorses'];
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
