// =====================================================================
// HABILIDADES EGÍPCIAS (Debug expansão). Etapa 2: Sekhmet, Anúbis e Ammit.
// Tudo automático, com recarga, e só em tipos `eg_`: no jogo base nada muda.
// Números do plano aprovado (26/12/2026).
// =====================================================================
import { DEF } from './config.js';
import { G } from './state.js';

export const POWERS = {
  fury: { dmg: 0.4, rate: 0.3, spd: 0.2 },                        // Sekhmet: cresce com a vida perdida; pressa abaixo da metade
  weigh: { every: 14, last: 8, range: 6, taken: 0.25, dealt: 0.2 },   // Anúbis: Pesagem
  devour: { every: 6, below: 0.3, heal: 0.15 },                   // Ammit: Devorar
};

// Fúria de Sekhmet: 0 (inteira) a 1 (quase morta)
export const furyOf = u => u.type === 'eg_god_sekhmet' ? 1 - Math.max(0, u.hp) / u.maxHp : 0;
export const furySpeed = u => u.type === 'eg_god_sekhmet' && u.hp < u.maxHp / 2 ? 1 + POWERS.fury.spd : 1;
export const furyCooldown = u => DEF[u.type].cd / (1 + POWERS.fury.rate * furyOf(u));

export const weighed = u => u.markUntil > G.time;
// multiplica o dano que a unidade causa / recebe
export const dealtMul = u => (1 + POWERS.fury.dmg * furyOf(u)) * (weighed(u) ? 1 - POWERS.weigh.dealt : 1);
export const takenMul = u => weighed(u) ? 1 + POWERS.weigh.taken : 1;

// Pesagem: marca o inimigo mais forte por perto (vida e dano por segundo). Sem alvo, tenta de novo.
const strength = o => o.maxHp * DEF[o.type].dmg / DEF[o.type].cd;
export function updatePowers(u) {
  if (u.type !== 'eg_god_anubis' || G.time < (u.weighAt || 0)) return;
  const P = POWERS.weigh;
  let best = null;
  for (const o of G.units) {
    if (o.team === u.team || o.dead || o.hid || Math.hypot(o.x - u.x, o.y - u.y) > P.range) continue;
    if (!best || strength(o) > strength(best)) best = o;
  }
  if (!best) return;
  best.markUntil = G.time + P.last;
  u.weighAt = G.time + P.every;
  G.effects.push({ kind: 'roar', color: '#37e0c4', x: best.x, y: best.y, r: 1.4, t: 0, duration: 0.9 });
}

// Devorar: unidade comum (nem chefe, nem subchefe, elefante, elite, cerco ou barco) já muito ferida morre na mordida
export function canDevour(u, t) {
  if (u.type !== 'eg_ammit' || t.kind !== 'u' || G.time < (u.devourAt || 0)) return false;
  const d = DEF[t.type];
  return !d.big && !d.elite && !d.siege && !d.ship && t.hp < t.maxHp * POWERS.devour.below;
}
export function devoured(u, t) {
  u.devourAt = G.time + POWERS.devour.every;
  u.hp = Math.min(u.maxHp, u.hp + u.maxHp * POWERS.devour.heal);
  G.effects.push({ kind: 'dust', x: t.x, y: t.y, s: 0.9, hit: true, t: 0, duration: 0.7 });
  G.effects.push({ kind: 'heal', x: u.x, y: u.y, t: 0, duration: 0.9 });
}
