// IA: quantos soldados treina antes de parar para juntar a próxima era (`ageGuard`) e pesquisas de elite no Difícil.
import { test, expect, comecar, avancar } from './fixtures.mjs';

// Era II, Quartel pronto, aldeões de sobra e recurso para tropa, mas nunca para a Era III
async function juntando(jogo, nivel) {
  await comecar(jogo, { nivel, semente: 7 });
  await jogo.evaluate(async () => {
    const G = window.game.G, E = await import('/js/entities.js');
    const camp = G.buildings.find(b => b.team === 1);
    G.age[1] = 2;
    E.addBuilding('barracks', camp.x - 6, camp.y - 2, 1, 1);
    for (let i = 0; i < 3; i++) E.addBuilding('house', camp.x - 9 + i * 3, camp.y - 6, 1, 1);
    for (let i = 0; i < 10; i++) E.addUnit('villager', camp.x - 1, camp.y - 1 + i % 4, 1);
  });
  for (let i = 0; i < 40; i++) {
    await jogo.evaluate(() => Object.assign(window.game.G.ai.res, { food: 400, wood: 100, gold: 100, stone: 0 }));
    await avancar(jogo, 5);
  }
  return jogo.evaluate(() => { const G = window.game.G; return { era: G.age[1], n: G.units.filter(u => u.team === 1 && !u.dead && !['villager', 'scout', 'healer'].includes(u.type)).length }; });
}

test('juntando para a Era III, a IA Normal só para de treinar com 6 soldados em casa; a Fácil, com 2', async ({ jogo }) => {
  // cada prédio militar pode ter mais 1 na fila quando o limite é atingido
  const normal = await juntando(jogo, 'normal');
  expect(normal.era).toBe(2);
  expect(normal.n).toBeGreaterThanOrEqual(6);
  expect(normal.n).toBeLessThanOrEqual(8);
  const facil = await juntando(jogo, 'easy');
  expect(facil.era).toBe(2);
  expect(facil.n).toBeGreaterThanOrEqual(2);
  expect(facil.n).toBeLessThanOrEqual(4);
});

test('com Cidadela na Era V, a IA Difícil pesquisa Couraça e Lâminas de elite; a Normal não', async ({ jogo }) => {
  for (const [nivel, quer] of [['hard', true], ['normal', false]]) {
    await comecar(jogo, { nivel, semente: 7 });
    await jogo.evaluate(async () => {
      const G = window.game.G, E = await import('/js/entities.js'), B = await import('/js/buildings.js');
      const camp = G.buildings.find(b => b.team === 1);
      G.age[1] = 5;
      for (const b of G.buildings) if (b.team === 0 && b.type === 'keep') b.hp = b.maxHp = 1e9;
      G.aiSeen.fill(1);   // lote precisa ser casa já vista por ela
      let lote = null;
      for (let r = 5; r < 20 && !lote; r++) for (let dx = -r; dx <= r && !lote; dx++) for (const dy of [-r, r]) if (!B.placeProblem('citadel', camp.x + dx, camp.y + dy, 1, true)) { lote = [camp.x + dx, camp.y + dy]; break; }
      E.addBuilding('citadel', lote[0], lote[1], 1, 1);
    });
    for (let i = 0; i < 6; i++) { await jogo.evaluate(() => Object.assign(window.game.G.ai.res, { food: 9000, wood: 9000, gold: 9000, stone: 9000 })); await avancar(jogo, 30); }
    const t = await jogo.evaluate(() => { const c = window.game.G.cityTech?.[1] || {}; return [!!c.elitearmor, !!c.eliteblades]; });
    expect(t).toEqual([quer, quer]);
  }
});
