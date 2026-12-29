// =====================================================================
// HABILIDADES EGÍPCIAS (Debug expansão): os 5 chefes e os 5 subchefes.
// Tudo automático, com recarga, e só em tipos `eg_`: no jogo base nada muda.
// Números do plano aprovado (26/12/2026). Efeitos iguais não se somam: o novo só renova o tempo.
// =====================================================================
import { DEF } from './config.js';
import { G, tileIndex, inBounds, stepFree } from './state.js';
import { damage, attackOf, unseenBy } from './combat.js';

export const POWERS = {
  fury: { dmg: 0.4, rate: 0.3, spd: 0.2 },                        // Sekhmet: cresce com a vida perdida; pressa abaixo da metade
  weigh: { every: 14, last: 8, range: 6, taken: 0.25, dealt: 0.2 },   // Anúbis: Pesagem
  devour: { every: 6, below: 0.3, heal: 0.15 },                   // Ammit: Devorar
  dominion: { range: 3, cut: 0.2, every: 12, taunt: 2.5, last: 4 },   // Sobek: Domínio
  eye: { range: 5, rate: 0.1, reach: 1 },                          // Hórus: Olho de Hórus
  ambush: { still: 2, dmg: 20, hold: 3 },                          // Crocodilo: Emboscada
  storm: { every: 18, last: 5, radius: 3, center: 1.5, push: 1.5, reach: 1.5, cast: 8 },   // Seth: Tempestade de areia
  leap: { every: 8, min: 2, max: 5, time: 0.35, bleed: 5, dps: 5 },   // Leoa: Bote
  dive: { every: 9, range: 8, dmg: 20, out: 0.45, back: 0.6 },     // Falcão: Mergulho
  venom: { time: 4, dps: 4 },                                      // Apófis: veneno
  bugle: { range: 3, spd: 0.2, ring: 4 },                         // Corneteiro: toque
  mend: { range: 3, heal: 6, every: 2 },                           // Sacerdotisa: cura em área
  banner: { range: 3, cut: 0.15 },                                 // Porta-estandarte
  curse: { range: 4, cut: 0.15, ring: 4 },                         // Sacerdote leitor
  shrive: { range: 3 },                                            // Confessor (medieval)
  sermon: { range: 3, dmg: 0.15, ring: 4 },                        // Pregador (medieval)
  charge: { every: 12, len: 6, width: 0.8, warn: 0.8, time: 0.35 },   // Apófis: Investida do caos
};

// Fúria de Sekhmet: 0 (inteira) a 1 (quase morta)
export const furyOf = u => u.type === 'eg_god_sekhmet' ? 1 - Math.max(0, u.hp) / u.maxHp : 0;
export const furySpeed = u => u.type === 'eg_god_sekhmet' && u.hp < u.maxHp / 2 ? 1 + POWERS.fury.spd : 1;
export const furyCooldown = u => DEF[u.type].cd / (1 + POWERS.fury.rate * furyOf(u)) / (u.eyeUntil > G.time ? 1 + POWERS.eye.rate : 1);
// Alcance: Olho de Hórus dá +1 a atirador; dentro da tempestade de Seth ele só enxerga 1,5 casa
export const reachOf = (u, rng) => rng <= 1.5 ? rng : u.sandUntil > G.time ? POWERS.storm.reach : rng + (u.eyeUntil > G.time ? POWERS.eye.reach : 0);

export const weighed = u => u.markUntil > G.time;
// multiplica o dano que a unidade causa / recebe
export const dealtMul = u => (1 + POWERS.fury.dmg * furyOf(u)) * (weighed(u) ? 1 - POWERS.weigh.dealt : 1) * (u.cursedUntil > G.time ? 1 - POWERS.curse.cut : 1) * (u.sermonUntil > G.time ? 1 + POWERS.sermon.dmg : 1);
export const takenMul = u => (weighed(u) ? 1 + POWERS.weigh.taken : 1) * (u.guardedUntil > G.time ? 1 - POWERS.dominion.cut : u.bannerUntil > G.time ? 1 - POWERS.banner.cut : 1);   // Sobek e estandarte não somam

// Toque do Corneteiro: ele e os aliados perto andam mais rápido (dois corneteiros não somam)
export const hasteMul = u => u.hasteUntil > G.time ? 1 + POWERS.bugle.spd : 1;

// ---------- ações ----------
const boss = o => !!(DEF[o.type].egypt && DEF[o.type].big);   // chefes e subchefes: não são empurrados; presos por metade do tempo
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const ranged = o => DEF[o.type].rng > 1.5;
const foes = (u, r) => G.units.filter(o => o.team !== u.team && !o.dead && !unseenBy(o, u.team) && dist(u, o) <= r);
const free = (x, y) => inBounds(Math.floor(x), Math.floor(y)) && !G.blocked[tileIndex(Math.floor(x), Math.floor(y))];
const ready = u => G.time >= (u.powerAt || 0);
const lasts = 0.25;   // auras: renovadas a cada passo, somem logo depois que a fonte sai

// Pesagem: marca o inimigo mais forte por perto (vida e dano por segundo). Sem alvo, tenta de novo.
const strength = o => o.maxHp * DEF[o.type].dmg / DEF[o.type].cd;
function weigh(u) {
  const P = POWERS.weigh;
  if (!ready(u)) return;
  const best = foes(u, P.range).sort((a, b) => strength(b) - strength(a))[0];
  if (!best) return;
  best.markUntil = G.time + P.last;
  u.powerAt = G.time + P.every;
  G.effects.push({ kind: 'roar', color: '#37e0c4', x: best.x, y: best.y, r: 1.4, t: 0, duration: 0.9 });
}

// Domínio: aliados perto apanham menos; de tempos em tempos puxa os inimigos colados para si
function dominion(u) {
  const P = POWERS.dominion;
  for (const o of G.units) if (o !== u && o.team === u.team && !o.dead && dist(u, o) <= P.range) o.guardedUntil = G.time + lasts;
  if (ready(u)) {
    const near = foes(u, P.taunt).filter(o => !DEF[o.type].support);
    if (near.length) {
      u.powerAt = G.time + P.every;
      for (const o of near) { o.tauntBy = u.id; o.tauntUntil = G.time + P.last; }
      G.effects.push({ kind: 'roar', color: '#b6f23a', x: u.x, y: u.y, r: P.taunt, t: 0, duration: 0.9 });
    }
  }
  for (const o of G.units) if (o.tauntBy === u.id && o.tauntUntil > G.time && !o.dead && o.target !== u) { o.state = 'attack'; o.target = u; o.path = null; o.repathTimer = 0; o.auto = false; }
}

// Olho de Hórus: aliados atacam mais rápido e atiram mais longe; revela escondidos
function eye(u) {
  const P = POWERS.eye;
  for (const o of G.units) {
    if (o.dead || dist(u, o) > P.range) continue;
    if (o.team !== u.team) { o.revealedUntil = G.time + lasts; o.hid = false; }
    else if (o !== u) o.eyeUntil = G.time + lasts;
  }
}

// Emboscada: parado, some; o primeiro golpe bate mais forte e prende
function hide(u, dt) {
  const moved = u.walking || Math.hypot(u.x - (u.lastX ?? u.x), u.y - (u.lastY ?? u.y)) > 0.01;
  u.lastX = u.x; u.lastY = u.y;
  u.stillT = moved || u.revealedUntil > G.time ? 0 : (u.stillT || 0) + dt;
  if (moved || u.revealedUntil > G.time) u.hid = false;
  else if (u.stillT >= POWERS.ambush.still && u.state !== 'attack') u.hid = true;
}
export function ambushHit(u, t) {
  if (u.type !== 'eg_sobek' || !u.hid) return 0;
  u.hid = false; u.stillT = 0;
  if (t.kind !== 'u') return 0;
  t.rootUntil = G.time + POWERS.ambush.hold * (boss(t) ? 0.5 : 1);
  return POWERS.ambush.dmg;
}

// Tempestade de areia: no grupo mais cheio (atirador vale em dobro)
function storm(u) {
  const P = POWERS.storm;
  if (!ready(u)) return;
  const near = foes(u, P.cast);
  const crowd = c => near.reduce((n, o) => n + (dist(c, o) <= P.radius ? (ranged(o) ? 2 : 1) : 0), 0);
  const c = near.sort((a, b) => crowd(b) - crowd(a))[0];
  if (!c || crowd(c) < 2 && !boss(c)) return;
  u.powerAt = G.time + P.every;
  const at = { x: c.x, y: c.y };
  for (const o of foes(u, P.cast + P.radius)) {
    const d = dist(at, o);
    if (boss(o) || d > P.center) continue;
    const a = d > 0.05 ? Math.atan2(o.y - at.y, o.x - at.x) : (o.id % 8) * Math.PI / 4;
    for (let k = 0; k < 6; k++) {   // empurra aos poucos para não atravessar o que está bloqueado
      const x = o.x + Math.cos(a) * P.push / 6, y = o.y + Math.sin(a) * P.push / 6;
      if (!free(x, y) || !stepFree(o.x, o.y, x, y, o.team)) break;
      o.x = x; o.y = y;
    }
    o.path = null;
  }
  G.egypt.storms.push({ x: at.x, y: at.y, team: u.team, until: G.time + P.last });
  G.effects.push({ kind: 'storm', x: at.x, y: at.y, r: P.radius, t: 0, duration: P.last });
}

// Bote: salta no alvo (atual, se estiver na faixa; senão montado ou quem está fugindo)
function pounceLeap(u) {
  const P = POWERS.leap;
  if (!ready(u)) return false;
  const inBand = o => o.kind === 'u' && !o.dead && dist(u, o) >= P.min && dist(u, o) <= P.max && !unseenBy(o, u.team);
  const t = u.state === 'attack' && u.target && inBand(u.target) ? u.target
    : u.state === 'move' && !u.amove ? null
    : foes(u, P.max).filter(o => inBand(o) && (DEF[o.type].mounted || o.walking)).sort((a, b) => dist(u, a) - dist(u, b))[0];
  if (!t || u.rootUntil > G.time) return false;
  u.powerAt = G.time + P.every;
  const d = dist(u, t), x = t.x - (t.x - u.x) / d * 0.8, y = t.y - (t.y - u.y) / d * 0.8;
  if (!free(x, y)) return false;
  u.act = { kind: 'leap', t: 0, x0: u.x, y0: u.y, x, y, target: t.id };
  return true;
}

// Mergulho: voa sobre a linha, bate num alvo frágil e volta
function dive(u) {
  const P = POWERS.dive;
  if (!ready(u) || (u.state === 'move' && !u.amove)) return false;
  const t = foes(u, P.range).filter(o => ranged(o) || DEF[o.type].support).sort((a, b) => a.hp - b.hp)[0];
  if (!t) return false;
  u.powerAt = G.time + P.every;
  u.act = { kind: 'dive', t: 0, x0: u.x, y0: u.y, x: t.x, y: t.y, target: t.id };
  return true;
}

// Investida do caos: linha com mais inimigos (no mínimo 2), aviso e travessia
function inLine(u, a, o) {
  const P = POWERS.charge, dx = o.x - u.x, dy = o.y - u.y, along = dx * Math.cos(a) + dy * Math.sin(a);
  return along > 0 && along <= P.len && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) <= P.width;
}
function chaosCharge(u) {
  const P = POWERS.charge;
  if (!ready(u) || u.rootUntil > G.time || (u.state === 'move' && !u.amove)) return false;
  const near = foes(u, P.len);
  let best = null, n = 1;
  for (const o of near) {
    const a = Math.atan2(o.y - u.y, o.x - u.x), c = near.filter(e => inLine(u, a, e)).length;
    if (c > n) { n = c; best = a; }
  }
  if (best === null) return false;
  u.powerAt = G.time + P.every;
  let len = 0;
  while (len + 0.25 <= P.len && free(u.x + Math.cos(best) * (len + 0.25), u.y + Math.sin(best) * (len + 0.25))) len += 0.25;
  u.act = { kind: 'charge', t: -P.warn, x0: u.x, y0: u.y, a: best, x: u.x + Math.cos(best) * len, y: u.y + Math.sin(best) * len, hit: [] };
  u.face = Math.cos(best) - Math.sin(best) > 0 ? 1 : -1;
  G.effects.push({ kind: 'line', x0: u.x, y0: u.y, x1: u.act.x, y1: u.act.y, t: 0, duration: P.warn + P.time });
  return true;
}

// salto, mergulho ou investida em andamento (a unidade não faz mais nada até acabar)
function move(u, dt) {
  const a = u.act, t = G.units.find(o => o.id === a.target && !o.dead);
  u.path = null; a.t += dt;
  const lerp = (p, x0, y0, x1, y1) => { u.x = x0 + (x1 - x0) * p; u.y = y0 + (y1 - y0) * p; };
  const face = (x, y) => { if (Math.abs(x - y) > 0.01) u.face = x - y > 0 ? 1 : -1; };
  if (a.kind === 'leap') {
    const P = POWERS.leap, p = Math.min(1, a.t / P.time);
    face(a.x - a.x0, a.y - a.y0); lerp(p, a.x0, a.y0, a.x, a.y); u.airZ = Math.sin(p * Math.PI) * 26;
    if (p < 1) return;
    u.act = null; u.airZ = 0;
    if (!t) return;
    t.bleedUntil = G.time + P.bleed; t.bleedBy = u.id; t.bleedX = t.x; t.bleedY = t.y;
    damage(t, attackOf(u, t), u);
    if (!t.dead) { u.state = 'attack'; u.target = t; }
  } else if (a.kind === 'dive') {
    const P = POWERS.dive;
    if (!a.back) {
      const p = Math.min(1, a.t / P.out);
      if (t) { a.x = t.x; a.y = t.y; }
      face(a.x - a.x0, a.y - a.y0); lerp(p, a.x0, a.y0, a.x, a.y); u.airZ = 70 * (1 - p) * Math.min(1, p * 4);
      if (p < 1) return;
      a.back = true; a.t = 0;
      if (t) damage(t, attackOf(u, t, P.dmg), u);
    } else {
      const p = Math.min(1, a.t / P.back);
      face(a.x0 - a.x, a.y0 - a.y); lerp(p, a.x, a.y, a.x0, a.y0); u.airZ = Math.sin(p * Math.PI) * 60;
      if (p >= 1) { u.act = null; u.airZ = 0; }
    }
  } else {
    const P = POWERS.charge;
    if (a.t <= 0) return;
    const p = Math.min(1, a.t / P.time), px = u.x, py = u.y;
    lerp(p, a.x0, a.y0, a.x, a.y);
    const seg = Math.hypot(u.x - px, u.y - py);
    for (const o of G.units) {
      if (o.team === u.team || o.dead || a.hit.includes(o.id)) continue;
      const dx = o.x - px, dy = o.y - py, along = Math.max(0, Math.min(seg, dx * Math.cos(a.a) + dy * Math.sin(a.a)));
      if (Math.hypot(dx - Math.cos(a.a) * along, dy - Math.sin(a.a) * along) <= P.width) { a.hit.push(o.id); damage(o, attackOf(u, o), u); }
    }
    if (p >= 1) u.act = null;
  }
}

// Chamado a cada passo para cada unidade egípcia. true = está no meio de um salto/mergulho/investida
export function bugle(u) {
  const P = POWERS.bugle;
  let others = false;
  for (const o of G.units) if (o.team === u.team && !o.dead && dist(u, o) <= P.range) { o.hasteUntil = G.time + lasts; if (o !== u && o.walking) others = true; }
  if (others && ready(u)) {   // o anel mostra o alcance só quando o toque está servindo a alguém
    u.powerAt = G.time + P.ring;
    G.effects.push({ kind: 'roar', color: '#ffd45a', x: u.x, y: u.y, r: P.range, t: 0, duration: 0.9 });
  }
}

// Apoios do Egito (UNITS[x].aura). Dois iguais não somam: a cura é por alvo, os outros só renovam o tempo
export function aura(u) {
  const kind = DEF[u.type].aura, P = POWERS[kind];
  if (kind === 'mend') {
    const hurt = G.units.filter(o => o.team === u.team && !o.dead && o.hp < o.maxHp && !DEF[o.type].siege && !DEF[o.type].ship && !(o.mendAt > G.time) && dist(u, o) <= P.range);
    if (!hurt.length || !ready(u)) return;
    u.powerAt = G.time + P.every; u.attackAnim = 0.3;   // pose do sistro erguido
    for (const o of hurt) {
      o.mendAt = G.time + P.every - 0.05;
      o.hp = Math.min(o.maxHp, o.hp + P.heal);
      G.effects.push({ kind: 'heal', x: o.x, y: o.y, t: 0, duration: 0.9 });
    }
  } else if (kind === 'banner') {
    for (const o of G.units) if (o.team === u.team && !o.dead && dist(u, o) <= P.range) o.bannerUntil = G.time + lasts;
  } else if (kind === 'shrive') {
    for (const o of G.units) if (o.team === u.team && !o.dead && dist(u, o) <= P.range) o.shriveUntil = G.time + lasts;
  } else if (kind === 'sermon') {
    let serving = false;
    for (const o of G.units) if (o.team === u.team && !o.dead && dist(u, o) <= P.range) { o.sermonUntil = G.time + lasts; if (o.state === 'attack') serving = true; }
    if (serving && ready(u)) {
      u.powerAt = G.time + P.ring; u.attackAnim = 0.3;
      G.effects.push({ kind: 'roar', color: '#ffd45a', x: u.x, y: u.y, r: P.range, t: 0, duration: 0.9 });
    }
  } else {
    const near = foes(u, P.range);
    for (const o of near) o.cursedUntil = G.time + lasts;
    if (near.length && ready(u)) {
      u.powerAt = G.time + P.ring; u.attackAnim = 0.3;
      G.effects.push({ kind: 'roar', color: '#9b6bd6', x: u.x, y: u.y, r: P.range, t: 0, duration: 0.9 });
    }
  }
}

export function updatePowers(u, dt) {
  if (u.act) { move(u, dt); return true; }
  switch (u.type) {
    case 'eg_bugler': bugle(u); break;
    case 'eg_god_anubis': weigh(u); break;
    case 'eg_god_sobek': dominion(u); break;
    case 'eg_god_horus': eye(u); break;
    case 'eg_god_seth': storm(u); break;
    case 'eg_sobek': hide(u, dt); break;
    case 'eg_sekhmet': return pounceLeap(u);
    case 'eg_falcon': return dive(u);
    case 'eg_apophis': return chaosCharge(u);
  }
  return false;
}

// cuspe do Apófis: envenena quem acerta
export function poison(u, t) {
  if (u.type !== 'eg_apophis' || t.kind !== 'u' || t.dead) return;
  if (!(t.venomUntil > G.time)) t.venomT = 0;
  t.venomUntil = G.time + POWERS.venom.time;
}

// efeitos que seguem sozinhos (veneno, sangramento, tempestade), mesmo que a fonte morra
export function tickPowers(dt) {
  G.egypt.storms = G.egypt.storms.filter(s => s.until > G.time);
  for (const o of [...G.units]) {
    for (const s of G.egypt.storms) if (o.team !== s.team && dist(s, o) <= POWERS.storm.radius) o.sandUntil = G.time + lasts;
    if (o.venomUntil > G.time - 0.05 && o.venomT !== undefined) {   // dano de 1 em 1 s (o veneno não se soma)
      o.venomT += dt;
      if (o.venomT >= 1) { o.venomT -= 1; damage(o, POWERS.venom.dps, null); }
    }
    if (o.bleedUntil > G.time - 0.05) {   // sangra só enquanto anda
      o.bleedT = (o.bleedT || 0) + dt;
      if (o.bleedT >= 1) {
        o.bleedT -= 1;
        if (Math.hypot(o.x - o.bleedX, o.y - o.bleedY) > 0.3) damage(o, POWERS.leap.dps, null);
        o.bleedX = o.x; o.bleedY = o.y;
      }
    }
  }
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
