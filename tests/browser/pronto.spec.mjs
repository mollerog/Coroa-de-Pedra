// Debug inimigo pronto: o Vermelho começa montado, defende e nunca ataca; o jogador tem as trapaças e o relatório.
import { test, expect, avancar, comecar } from './fixtures.mjs';

test('Debug inimigo pronto: cidade e exército na Era V, não ataca, defende, e o jogador tem tudo imediato', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'pronto', semente: 5, mapa: 'small' });
  const antes = await jogo.evaluate(async () => {
    const G = window.game.G, { popUsed } = await import('/js/buildings.js'), { cheat, infinite } = await import('/js/state.js');
    const red = G.units.filter(u => u.team === 1), tipos = new Set(red.map(u => u.type));
    return {
      perto: (() => { const k = G.buildings.find(b => b.team === 0 && b.type === 'keep'); return [...G.buildings, ...G.units].filter(e => e.team === 1 && Math.hypot(e.x - k.x, e.y - k.y) < 40).length; })(),
      era: G.age[1], pop: popUsed(1), aldeoes: red.filter(u => u.type === 'villager').length, tipos: tipos.size,
      muralha: G.buildings.filter(b => b.team === 1 && b.type === 'wall').length,
      predios: G.buildings.filter(b => b.team === 1 && !['wall', 'stonegate'].includes(b.type)).length,
      trapacas: infinite() && cheat('train') && cheat('build'), inimigoSemTrapaca: !cheat('train', 1), probe: !!G.probe,
    };
  });
  expect(antes.perto).toBe(0);
  expect(antes.era).toBe(5);
  expect(antes.aldeoes).toBeGreaterThanOrEqual(20);
  expect(antes.pop).toBeGreaterThan(100);
  expect(antes.tipos).toBeGreaterThan(30);
  expect(antes.predios).toBeGreaterThan(40);
  expect(antes.muralha).toBeGreaterThan(20);
  expect([antes.trapacas, antes.inimigoSemTrapaca, antes.probe]).toEqual([true, true, true]);

  // 10 minutos sem você fazer nada: ninguém vem até a sua Base
  await avancar(jogo, 600);
  const depois = await jogo.evaluate(() => {
    const G = window.game.G, keep = t => G.buildings.find(b => b.team === t && (b.type === 'keep' || b.type === 'camp'));
    const perto = G.units.filter(u => u.team === 1 && u.type !== 'scout' && Math.hypot(u.x - keep(0).x, u.y - keep(0).y) < 20).length;
    return { perto, ferido: keep(0).hp < keep(0).maxHp };
  });
  expect(depois).toEqual({ perto: 0, ferido: false });

  // você chega atacando: ele se defende
  await jogo.evaluate(async () => {
    const G = window.game.G, { addUnit } = await import('/js/entities.js');
    const k = G.buildings.find(b => b.team === 1 && b.type === 'camp');
    for (let i = 0; i < 10; i++) addUnit('champion', k.x - 2 + (i % 5), k.y + 5 + (i >> 2) * 0.3, 0);
  });
  await avancar(jogo, 20);
  // inteiros = os que ninguém atacou
  expect(await jogo.evaluate(() => window.game.G.units.filter(u => u.team === 0 && u.type === 'champion' && u.hp === u.maxHp).length)).toBeLessThan(10);
});
