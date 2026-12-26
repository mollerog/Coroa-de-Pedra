// Debug desempenho: cena de estresse com o máximo de unidades e o medidor. Só mede; não salva.
import { test, expect, avancar, comecar } from './fixtures.mjs';

test('Debug desempenho: enche os dois lados com todas as egípcias, repõe os mortos, mede e não salva', async ({ jogo }) => {
  await jogo.evaluate(async () => { (await import('/js/estresse.js')).bench.size = 48; window.game.startGame('desempenho'); });
  await expect(jogo.locator('#medidor')).toContainText('quadros/s');
  await jogo.evaluate(() => { window.game.app.paused = true; });
  await avancar(jogo, 40);
  const r = await jogo.evaluate(async () => {
    const G = window.game.G, { egyptUnits } = await import('/js/egito.js');
    const lado = t => G.units.filter(u => u.team === t);
    return {
      vivos: [lado(0).length >= 65, lado(1).length >= 65],
      faltam: egyptUnits().filter(t => !lado(0).some(u => u.type === t) && !lado(1).some(u => u.type === t)),
      lutou: G.units.some(u => u.hp < u.maxHp), save: window.game.saveGame(),
    };
  });
  expect(r).toEqual({ vivos: [true, true], faltam: [], lutou: true, save: false });
  await jogo.evaluate(() => { window.game.app.paused = false; });
  await jogo.click('#btnMenu');
  await jogo.click('#toTitle');
  await expect(jogo.locator('#medidor')).toHaveCount(0);
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await expect(jogo.locator('#benchBar')).toBeHidden();
  expect(await jogo.evaluate(() => !!window.game.G.egypt)).toBe(false);
});
