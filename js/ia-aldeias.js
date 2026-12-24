// =====================================================================
// ALDEIAS DA IA (js/aldeias.js). Só usa o que viu (a névoa dela).
//   Fácil ignora. Normal faz aliança com a que está do lado dela, treina e defende.
//   Difícil (`villages.contest`) também disputa a outra: se é sua, manda tropa tomar;
//   só destrói (`villages.raze`) uma aldeia que já foi dela e você tomou.
//   ai.villages = { seen: { id: { owner, ruined } }, mine: { id: true }, job: { id, kind, until } | null, rest }
//   Tropa em serviço fica marcada com u.villageJob: fora da defesa e dos ataques até acabar.
// =====================================================================
import { UNITS, VILLAGE } from './config.js';
import { G, canAfford } from './state.js';
import { aiKnows, aiSees } from './intel.js';
import { ally, goToVillage, midOf, razeOrder, someoneNear, trainInVillage, trainProblem } from './aldeias.js';
import { isFighter } from './combat.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const LIMIT = 120, REST = 60, KEEP = 3, SQUAD = 6;
const memo = ai => (ai.villages ||= { seen: {}, mine: {}, job: null, rest: 0 });
const free = u => (u.state === 'idle' || u.state === 'move') && !UNITS[u.type].siege && !UNITS[u.type].elite;
const release = M => { for (const u of G.units) if (u.villageJob) delete u.villageJob; M.job = null; M.rest = G.time + REST; };

export function villages(ctx, ai, me, underAttack, passive) {
  const { d, center } = ctx;
  if (!G.villages?.length || !d.villages) return;
  const M = memo(ai), foeBase = ai.intel.base;
  for (const v of G.villages) {
    const m = midOf(v);
    if (aiSees(m.x, m.y) || v.owner === me) M.seen[v.id] = { owner: v.owner, ruined: v.ruined };
    else if (M.seen[v.id]?.owner === me) M.seen[v.id] = { owner: v.owner, ruined: v.ruined };   // a dela ela sabe que perdeu
    else if (!M.seen[v.id] && aiKnows(v)) M.seen[v.id] = { owner: null, ruined: false };   // o Explorador já passou por ela
    if (v.owner === me) M.mine[v.id] = true;
  }
  for (const v of G.villages) if (v.owner === me && !trainProblem(v, me) && G.res && ai.res.food > 150 && ai.res.wood > 150) trainInVillage(v, me);

  const J = M.job;
  if (J) {
    const v = G.villages.find(o => o.id === J.id), squad = ctx.army.concat(ctx.villagers).filter(u => u.villageJob === J.id);
    const done = !v || v.ruined || !squad.length || G.time > J.until || underAttack && J.kind !== 'defend'
      || (J.kind === 'ally' && v.owner !== null) || (J.kind === 'take' && v.owner !== 1 - me) || (J.kind === 'raze' && v.owner !== 1 - me)
      || (J.kind === 'defend' && v.owner !== me);
    if (done) return release(M);
    if (J.kind === 'ally' && someoneNear(v, me)) { if (ally(v, me)) release(M); return; }
    const idle = squad.filter(u => u.state === 'idle');
    if (J.kind === 'raze') { if (idle.length) razeOrder(idle, v); }
    else { const far = idle.filter(u => dist(u, midOf(v)) > v.size + 2); if (far.length) goToVillage(far, v); }
    return;
  }

  // Defender a dela: gente sua à vista perto
  const attacked = G.villages.find(v => v.owner === me && G.units.filter(u => u.team === 1 - me && isFighter(u) && aiSees(u.x, u.y) && dist(u, midOf(v)) <= VILLAGE.take.radius + 2).length >= 3);
  const start = (v, kind, squad) => { for (const u of squad) u.villageJob = v.id; M.job = { id: v.id, kind, until: G.time + LIMIT + dist(center, midOf(v)) }; goToVillage(squad, v); };
  if (attacked && !underAttack) { const s = ctx.homeArmy.filter(free).slice(0, SQUAD + 2); if (s.length >= 3) return start(attacked, 'defend', s); }
  if (underAttack || G.time < M.rest || G.age[me] < VILLAGE.age) return;

  const known = G.villages.filter(v => M.seen[v.id] && !M.seen[v.id].ruined).sort((a, b) => dist(midOf(a), center) - dist(midOf(b), center));
  // Aliança: 1 soldado (ou um aldeão) vai até lá
  const neutral = known.find(v => M.seen[v.id].owner === null && (d.villages.contest || !foeBase || dist(midOf(v), center) <= dist(midOf(v), foeBase)));
  if (neutral && canAfford(VILLAGE.cost, me) && ai.res.food >= VILLAGE.cost.food + 80) {
    const one = ctx.homeArmy.find(free) || ctx.villagers.find(u => u.state === 'idle' || u.state === 'gather');
    if (one) return start(neutral, 'ally', [one]);
  }
  if (!d.villages.contest || passive) return;
  // Tomar a sua (ou destruir, se já foi dela)
  const theirs = known.find(v => M.seen[v.id].owner === 1 - me);
  if (!theirs) return;
  const s = ctx.homeArmy.filter(free);
  if (s.length < SQUAD + KEEP) return;
  const squad = s.slice(0, SQUAD), raze = d.villages.raze && M.mine[theirs.id];
  if (raze) { for (const u of squad) u.villageJob = theirs.id; M.job = { id: theirs.id, kind: 'raze', until: G.time + LIMIT * 2 }; razeOrder(squad, theirs); }
  else start(theirs, 'take', squad);
}
