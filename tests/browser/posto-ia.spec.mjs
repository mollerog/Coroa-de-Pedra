// IA e o Posto avançado: só sobe onde os aldeões dela já coletam longe da Base e sem perigo; depois vem a Estacada.
import { test, expect, comecar } from './fixtures.mjs';

test('IA: Posto só com coleta longe e lugar seguro; Fácil não faz', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const C = await import('/js/config.js'), E = await import('/js/entities.js'), I = await import('/js/ia-civ.js'), S = await import('/js/state.js'), G = window.game.G;
    const camp = G.buildings.find(b => b.team === 1 && b.type === 'camp'), center = { x: camp.x + 2, y: camp.y + 2 };
    const ai = S.aiOf(1); G.age[1] = 2; ai.intel.base = null; ai.intel.units = {}; G.aiSeen.fill(0);
    const dir = center.x < 24 ? 1 : -1, tx = Math.round(center.x + dir * 20), ty = Math.round(center.y);
    const res = { kind: 'r', type: 'tree', x: tx, y: ty };
    const villagers = [0, 1].map(i => ({ state: 'gather', target: res, x: tx, y: ty + i }));
    const ctx = { d: C.DIFFICULTY.normal, center, villagers, buildings: [camp] };
    const longe = I.outpostWanted(ctx, 1);
    const perto = I.outpostWanted({ ...ctx, villagers: villagers.map(v => ({ ...v, target: { ...res, x: Math.round(center.x + dir * 6) } })) }, 1);
    const um = I.outpostWanted({ ...ctx, villagers: [villagers[0]] }, 1);
    ai.intel.units = { 9: { t: 'soldier', x: tx + 3, y: ty, at: G.time } };
    const perigo = I.outpostWanted(ctx, 1);
    ai.intel.units = {}; ai.intel.base = { x: tx + dir * 4, y: ty };
    const ladoSeu = I.outpostWanted(ctx, 1);
    ai.intel.base = null;
    const facil = I.outpostWanted({ ...ctx, d: C.DIFFICULTY.easy }, 1);
    return { longe: !!longe, perto, um, perigo, ladoSeu, facil };
  });
  expect(r).toEqual({ longe: true, perto: null, um: null, perigo: null, ladoSeu: null, facil: null });
});
