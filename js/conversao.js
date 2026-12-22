// =====================================================================
// CONVERSÃO (Sacerdote, Templo)
// O Sacerdote enche uma barra no alvo inimigo (CONVERT em config.js): tempo =
// base + custo total / per; ferida (< 50% de vida) leva menos. Sem sorteio.
// Dano no Sacerdote tira parte do progresso; fora do alcance ele escorre e
// o Sacerdote vai atrás; perder o alvo de vista cancela. Convertida: muda de time com a mesma % de vida (convertUnit).
// Imunes: quem tem `noConvert` em UNITS (Curandeiro, Sacerdote, Explorador, elites, barcos).
// =====================================================================
import { DEF, UNITS, CONVERT, convertTime } from './config.js';
import { G } from './state.js';
import { reach, faceTarget } from './movement.js';
import { teamSees, endFight, isFighter } from './combat.js';
import { toast } from './ui.js';
import { sfx } from './audio.js';

export const convertible = t => !!t && t.kind === 'u' && !t.dead && !UNITS[t.type].noConvert;
export { convertTime };
export const priestRest = p => Math.max(0, (p.cvReady || 0) - G.time);

// Manda o Sacerdote converter t. Devolve '' se foi, ou o motivo.
export function startConvert(p, t) {
  if (!convertible(t) || t.team === p.team) return 'Esta unidade não pode ser convertida';
  const rest = priestRest(p);
  if (rest > 0) return `Sacerdote descansando (${Math.ceil(rest)} s)`;
  p.state = 'convert'; p.target = t; p.path = null; p.pathTarget = null; p.amove = null;
  p.cvId = t.id; p.cvT = 0; p.cvHit = p.lastHit;
  return '';
}

export function stopConvert(p) {
  p.state = 'idle'; p.target = null; p.path = null; p.pathTarget = null; p.cvId = 0; p.cvT = 0;
}

export function updateConvert(p, dt) {
  const t = p.target;
  if (!convertible(t) || t.team === p.team || !teamSees(p.team, t.x, t.y)) { stopConvert(p); return; }
  if (p.cvId !== t.id) { p.cvId = t.id; p.cvT = 0; }
  if (p.lastHit !== p.cvHit) { p.cvHit = p.lastHit; p.cvT *= 1 - CONVERT.hit; }   // apanhou: perde parte do progresso
  const k = reach(p, t, DEF[p.type].rng, dt);
  if (k === -1) { stopConvert(p); return; }
  if (k !== 1) { p.cvT = Math.max(0, p.cvT - dt); return; }   // fora de alcance: o progresso escorre
  faceTarget(p, t.x, t.y);
  p.working = true;
  p.cvT += dt;
  if (p.cvT < convertTime(t)) return;
  const from = t.team;
  convertUnit(t, p.team);
  p.cvReady = G.time + CONVERT.rest;
  stopConvert(p);
  if (from === 0) { toast('Uma unidade sua foi convertida!', 2); sfx('alert'); }
  else if (p.team === 0) { toast(`${UNITS[t.type].name} convertido para o seu exército`); sfx('done'); }
}

// Troca o time de uma unidade viva (mesma % de vida), largando tudo que ela fazia
export function convertUnit(t, team) {
  const from = t.team;
  t.team = team;
  t.state = 'idle'; t.target = null; t.path = null; t.pathTarget = null; t.amove = null; t.resume = null; t.post = null;
  t.raider = false; t.raidId = 0; t.auto = false; t.stance = undefined; t.explore = false; t.builder = false;
  t.march = 0; t.slot = null; t.goal = null; t.job = null; t.carry = 0; t.carryType = null; t.cvReady = 0;
  for (const o of G.units) if (o.target === t && o !== t) {
    if (o.state === 'convert') stopConvert(o);
    else if (isFighter(o)) endFight(o);
    else { o.target = null; o.state = 'idle'; o.path = null; }
  }
  G.selection = G.selection.filter(s => s !== t);
  G.effects.push({ kind: 'convert', x: t.x, y: t.y, t: 0, duration: 0.9 });
  if (from === 0) G.alertAt = { x: t.x, y: t.y, time: G.time };
}
