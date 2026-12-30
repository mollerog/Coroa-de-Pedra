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


test('IA não fecha com construção uma passagem que parte o mapa em dois', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const P = await import('/js/passagem.js'), G = window.game.G, N = 48;
    G.blocked.fill(0); G.objectAt.fill(null); G.units.length = 0; G.buildings.length = 0;
    for (let y = 0; y < N; y++) if (y < 20 || y >= 23) for (let x = 23; x < 26; x++) G.blocked[y * N + x] = 1;
    return { vao: P.sealsWay(23, 20, 3, 1), fora: P.sealsWay(5, 5, 3, 1) };
  });
  expect(r).toEqual({ vao: true, fora: false });
});

test('IA atacando atrás de construções que fecham o caminho derruba a que tapa', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), C = await import('/js/combat.js'), G = window.game.G, N = 48;
    for (const res of [...G.resources]) E.removeResource(res);
    G.tile.fill(0); G.blocked.fill(0); G.objectAt.fill(null); G.units.length = 0; G.buildings.length = 0; G.fauna = [];
    for (let y = 0; y < N; y++) E.addBuilding('house', 24, y, 0, 1);
    const alvo = E.addBuilding('barracks', 36, 20, 0, 1), s = E.addUnit('soldier', 10.5, 21.5, 1);
    Object.assign(s, { state: 'attack', target: alvo, path: null, repathTimer: 0 });
    C.updateAttack(s, 0.1);
    return { estado: s.state, alvo: s.target?.type, x: s.target?.x };
  });
  expect(r).toEqual({ estado: 'attack', alvo: 'house', x: 24 });
});

test('IA do Egito faz o Carro de burro com o Cercado pronto e gente coletando longe', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const C = await import('/js/config.js'), E = await import('/js/entities.js'), I = await import('/js/ia-civ.js'), S = await import('/js/state.js'), G = window.game.G;
    const camp = G.buildings.find(b => b.team === 1 && b.type === 'camp'), center = { x: camp.x + 2, y: camp.y + 2 };
    const dir = center.x < 24 ? 1 : -1, tx = Math.round(center.x + dir * 14), ty = Math.round(center.y);
    const pen = E.addBuilding('corral', Math.round(center.x), Math.round(center.y + (center.y < 24 ? 6 : -8)), 1, 1);
    const res = { kind: 'r', type: 'tree', x: tx, y: ty };
    const ctx = { d: C.DIFFICULTY.normal, center, villagers: [0, 1].map(i => ({ state: 'gather', target: res, x: tx, y: ty + i })), buildings: [camp, pen] };
    const ai = S.aiOf(1); ai.intel.base = null; ai.intel.units = {}; ai.res = { food: 500, wood: 500, gold: 500, stone: 500 };
    G.age[1] = 3; G.civ = ['medieval', 'medieval']; I.carts(ctx, 1); const medieval = pen.queue.length;
    G.civ = ['medieval', 'egypt']; I.carts(ctx, 1);
    return { medieval, egito: pen.queue.map(q => q.type || q) };
  });
  expect(r).toEqual({ medieval: 0, egito: ['donkeycart'] });
});

// Doma na água: a IA do Egito manda um aldeão ao crocodilo; a medieval não
test('IA do Egito vai domar o crocodilo (Casa das Feras pronta); a medieval não', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'hard', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), G = window.game.G;
    const camp = G.buildings.find(b => b.team === 1 && b.type === 'camp');
    const run = civ => {
      G.civ = ['medieval', civ]; G.age[1] = 4; G.fauna = [];
      for (const b of G.buildings.filter(b => b.type === 'beasthouse')) E.kill(b);
      E.addBuilding('beasthouse', camp.x + (camp.x < 24 ? 6 : -6), camp.y, 1, 1);
      for (let i = 0; i < 6; i++) E.addUnit('villager', camp.x + 1 + i * 0.4, camp.y + 5, 1);
      // poça ao lado da Base, com o crocodilo dentro
      const x = camp.x + 1, y = camp.y + (camp.y < 24 ? 8 : -7);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { G.tile[(y + j) * 48 + x + i] = 1; G.blocked[(y + j) * 48 + x + i] = 1; }
      const croc = { kind: 'a', type: 'crocodile', id: G.nextId++, x: x + 1.5, y: y + 1.5, hp: 130, maxHp: 130, state: 'idle', home: { x: x + 1.5, y: y + 1.5 }, face: 1, calmUntil: 1e9 };
      G.fauna.push(croc);
      for (let i = 0; i < 40; i++) { G.ai.res = { food: 900, wood: 900, gold: 900, stone: 900 }; G.ai.thinkTimer = 0; window.game.updateGame(0.1); if (G.units.some(u => u.team === 1 && u.state === 'tame' && u.target === croc)) return true; }
      return false;
    };
    return { medieval: run('medieval'), egito: run('egypt') };
  });
  expect(r).toEqual({ medieval: false, egito: true });
});
