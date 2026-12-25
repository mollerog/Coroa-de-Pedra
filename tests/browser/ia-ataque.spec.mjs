// IA: o ataque sai e não volta no meio do caminho (v0.140.0: partidas que nunca terminavam).
import { test, expect, comecar, avancar } from './fixtures.mjs';

test('com o exército cheio a IA Difícil ataca, mesmo que o ataque exigido tenha crescido demais', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'hard', semente: 7 });
  await jogo.evaluate(async () => {
    const G = window.game.G, E = await import('/js/entities.js');
    const camp = G.buildings.find(b => b.team === 1), keep = G.buildings.find(b => b.team === 0);
    G.age[1] = 2; G.time = 900;
    G.ai.nextAttackSize = 30;
    G.ai.intel.base = { x: keep.x + 2, y: keep.y + 2 };
    for (let i = 0; i < 34; i++) E.addUnit('soldier', camp.x - 1 - (i % 2), camp.y - 1 + i % 6, 1);
  });
  await avancar(jogo, 4);
  const n = await jogo.evaluate(() => window.game.G.units.filter(u => u.team === 1 && u.raider).length);
  expect(n).toBeGreaterThanOrEqual(20);
});

test('atacante que anda sem chegar mais perto em linha reta (contornando) não é mandado para casa', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'hard', semente: 7 });
  await jogo.evaluate(async () => {
    const G = window.game.G, E = await import('/js/entities.js');
    const u = E.addUnit('soldier', 24, 24, 1);
    Object.assign(u, { raider: true, raidKind: 'main', raidId: 1, raidSize: 1, hp: 1e9, maxHp: 1e9 });
    window.__atacante = u.id;
    G.aiSeen.fill(1);   // ela conhece a Base: sem alvo, o atacante voltaria por outro motivo
  });
  for (let i = 0; i < 70; i++) {
    // Volta em torno da Base azul, sempre à mesma distância dela
    await jogo.evaluate(i => {
      const G = window.game.G, u = G.units.find(u => u.id === window.__atacante), k = G.buildings.find(b => b.team === 0);
      const a = Math.atan2(24 - k.y, 24 - k.x) + Math.sin(i / 5) * 0.8, r = 18;
      Object.assign(u, { x: k.x + 2 + Math.cos(a) * r, y: k.y + 2 + Math.sin(a) * r, state: 'idle', target: null, path: null });
    }, i);
    await avancar(jogo, 1);
  }
  expect(await jogo.evaluate(() => !!window.game.G.units.find(u => u.id === window.__atacante)?.raider)).toBe(true);
});
