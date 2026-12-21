// Monumentos (Era V): renda e regeneração por tick, avisos de início/fim/queda e a perda das melhorias ao cair.
// Os bônus em si são lidos por `monBonus` (state.js) nos pontos de sempre: coleta, dano, vida, treino, visão, pesquisa, cura.
import { MONUMENT, DEF } from './config.js';
import { G, monState, monBonus, resourcesOf, TEAM_NAME } from './state.js';
import { toast } from './ui.js';

export const isMonument = b => !!b && DEF[b.type].group === 'monument';
const KINDS = { mon_abund: 'da Abundância', mon_guerra: 'da Guerra', mon_saber: 'do Saber' };
const nameOf = b => `Monumento ${KINDS[b.type]}`;
const who = b => b.team === 0 ? 'Você' : TEAM_NAME[b.team];

// Aviso de obra começada / pronta / caída (o jogador vê as do inimigo mesmo sem enxergar o lugar: o minimapa mostra o tipo)
export function announceMonument(b, what) {
  const mine = b.team === 0;
  const text = what === 'start' ? (mine ? `Você começou o ${nameOf(b)}` : `${who(b)} começou o ${nameOf(b)}`)
    : what === 'done' ? (mine ? `${nameOf(b)} pronto: pesquise as melhorias nele` : `${who(b)} terminou o ${nameOf(b)}`)
    : (mine ? `Seu ${nameOf(b)} caiu: bônus e melhorias perdidos` : `O ${nameOf(b)} de ${who(b)} caiu`);
  toast(text, mine && what !== 'fall' ? 1 : 2);
}

// Caiu (ou foi derrubado): o dono perde o bônus e as melhorias; o atacante não ganha nada
export function monumentFell(b) {
  if (b.progress >= 1 && G.cityTech && G.cityTech[b.team]) for (let i = 1; i <= 3; i++) delete G.cityTech[b.team][b.type + '_' + i];
  announceMonument(b, 'fall');
}

// Renda e regeneração (por tick)
export function updateMon(dt) {
  G.monAcc = (G.monAcc || 0) + dt;
  const pay = G.monAcc >= MONUMENT.incomeEvery;
  if (pay) G.monAcc -= MONUMENT.incomeEvery;
  for (const team of [0, 1]) {
    const m = monState(team); if (!m) continue;
    if (pay) {
      const n = Math.round(monBonus(team, 'income') * MONUMENT.incomeEvery);
      if (n > 0) { const res = resourcesOf(team); for (const k of ['food', 'wood', 'stone', 'gold']) res[k] += n; }
    }
    const regen = monBonus(team, 'regen');
    if (regen > 0) for (const u of G.units) if (u.team === team && u.hp < u.maxHp && G.time - (u.lastHit ?? -99) > MONUMENT.regenCalm) u.hp = Math.min(u.maxHp, u.hp + regen * dt);
  }
}
