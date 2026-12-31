// =====================================================================
// MERCENÁRIOS: a Taverna junta um grupo e o vende por ouro (config.js, MERC).
//   - O tempo de espera conta desde a Taverna pronta ou o último contrato: 5 ficam prontos antes de 10.
//   - Cada grupo tem um número (u.band); há um teto de grupos vivos por tamanho de mapa. Liberar abre a vaga, sem devolver ouro.
//   - A contratação fica em b.hire até o grupo sair pela porta (vai no save com o prédio).
// =====================================================================
import { MERC, UNITS, MAP_SIZE } from './config.js';
import { civName, civPlural, civHas } from './civ.js';
import { G, canAfford, pay, cityOn, everyone, aiTeam, turbo, cheat } from './state.js';
import { addUnit, kill } from './entities.js';
import { popCap, popUsed, spawnTileNear, ageLock, sendToRally } from './buildings.js';
import { toast, refreshActions } from './ui.js';
import { sfx } from './audio.js';

export const tavernOf = team => G.buildings.find(b => b.team === team && b.type === 'tavern' && b.progress >= 1 && !b.dead);
export const bandLimit = () => MERC.limit[MAP_SIZE] || 2;
// Grupos vivos do time (id → quem sobrou), contando quem está a bordo ou abrigado
export function bandsOf(team) {
  const out = new Map();
  for (const u of everyone()) if (u.team === team && u.band) { if (!out.has(u.band)) out.set(u.band, []); out.get(u.band).push(u); }
  return out;
}
const pendingBands = team => G.buildings.filter(b => b.team === team && b.hire && !b.dead).length;
export const bandCount = team => bandsOf(team).size + pendingBands(team);
// Composição de um grupo de n (5 ou 10) da era
// Se um dos dois não existe na civilização do time, o grupo inteiro é do outro; sem nenhum, a era não tem grupo (lista vazia)
export function bandTypes(era, n, team = 0) {
  const [[a, na], [b]] = MERC.groups[era], first = n === 10 ? na : Math.ceil(na / 2);
  const all = [[a, first], [b, n - first]], has = all.filter(([t]) => civHas(t, team));
  return has.length === 2 ? all : has.map(([t]) => [t, n]);
}
// Era do grupo mais novo que o time pode contratar até `age` (0: nenhum)
export const bandEra = (age, team = 0) => [5, 4, 3, 2].find(e => e <= age && bandTypes(e, 10, team).length) || 0;
export const bandText = (era, n, team = 0) => bandTypes(era, n, team).map(([t, k]) => `${k} ${k > 1 ? civPlural(t) || MERC_PLURAL[t] : civName(t) || UNITS[t].name}`).join(' e ');
// Nome do prédio no lado do jogador (no Egito, Acampamento: masculino)
const house = team => civName('tavern', team), inIt = team => house(team) ? 'no Acampamento' : 'na Taverna';
export const MERC_PLURAL = { axeman: 'Machadeiros', slinger: 'Fundeiros', paveser: 'Paveseiros', greatsword: 'Montantes', blackknight: 'Cavaleiros negros' };
export const hireCost = (era, n) => ({ gold: MERC.price[era][n] });
export const waitOf = (team, n) => MERC.wait[n] * (cityOn(team, 'contract') ? MERC.quick : 1);
// Segundos que ainda faltam para a Taverna juntar um grupo de n
export const waitLeft = (b, n) => cheat('train', b.team) || turbo(b.team, 'train') > 1 ? 0 : Math.max(0, waitOf(b.team, n) - (G.time - (b.since || 0)));
export const clock = s => `${Math.floor(Math.ceil(s) / 60)}:${String(Math.ceil(s) % 60).padStart(2, '0')}`;

export function hireProblem(b, era, n) {
  if (!b || b.progress < 1) return house(b?.team ?? 0) ? 'Acampamento em obra' : 'Taverna em obra';
  if (!bandTypes(era, n, b.team).length) return 'Não há mercenários desta era';
  const lock = ageLock(b.team, era);
  if (lock) return lock;
  if (b.hire) return 'Um grupo já está a caminho';
  if (bandCount(b.team) >= bandLimit()) return `Limite de ${bandLimit()} grupos vivos: libere um`;
  const left = waitLeft(b, n);
  if (left > 0) return `${house(b.team) ? 'O Acampamento' : 'A Taverna'} ainda está juntando gente: ${clock(left)}`;
  if (popCap(b.team) - popUsed(b.team) < n) return `Faltam vagas: o grupo ocupa ${n} de população`;
  if (!canAfford(hireCost(era, n), b.team)) return `Falta ouro: ${MERC.price[era][n]}`;
  return '';
}
export function hire(b, era, n) {
  if (hireProblem(b, era, n)) return false;
  pay(hireCost(era, n), b.team);
  b.since = G.time;
  b.hire = { era, n, t: 0, time: cheat('train', b.team) ? 0 : MERC.arrive[era] / turbo(b.team, 'train') };
  if (b.team === 0) { sfx('place'); refreshActions(); }
  return true;
}
// Um quadro da Taverna pronta: o grupo contratado sai pela porta (espera se a população encheu no caminho)
export function updateTavern(b, dt) {
  const h = b.hire;
  if (!h) return;
  h.t += dt;
  if (h.t < h.time) return;
  if (popCap(b.team) - popUsed(b.team) < h.n) {
    if (!b.popWarned && b.team === 0) toast(`O grupo espera ${inIt(b.team)}: precisa de ${h.n} vagas. Construa Casas`);
    b.popWarned = true; return;
  }
  b.popWarned = false; b.hire = null;
  if (!bandTypes(h.era, h.n, b.team).length) h.era = bandEra(h.era, b.team);   // save antigo com um grupo que saiu da civilização a caminho
  let band = 0;
  for (const [type, k] of bandTypes(h.era, h.n, b.team)) for (let i = 0; i < k; i++) {
    const [x, y] = spawnTileNear(b), u = addUnit(type, x + 0.5, y + 0.5, b.team);
    u.band = band ||= u.id;
    if (b.rally) sendToRally(u, b.rally);
  }
  if (b.team === 0 && !aiTeam(0)) { toast(`O grupo chegou: ${bandText(h.era, h.n)}`, 1); sfx('done'); refreshActions(); }
}
// Liberar: os que sobraram vão embora; não devolve ouro nem zera a espera
export function dismissBand(team, band) {
  const list = bandsOf(team).get(band) || [];
  for (const u of list) {
    G.effects.push({ kind: 'dust', x: u.x, y: u.y, s: 0.5, t: 0, duration: 0.6 });
    G.selection = G.selection.filter(o => o !== u);
    if (G.units.includes(u)) kill(u);
    else u.band = 0;   // a bordo ou abrigado: fica como está, fora da conta
  }
  return list.length;
}
