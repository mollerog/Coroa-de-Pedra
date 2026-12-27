// Civilização por lado (docs/jogo/16, parte 1): escolha no menu Debug, só nos modos de Debug, sem mudar o jogo.
import { test, expect, comecar, avancar, abrir } from './fixtures.mjs';

const civ = page => page.evaluate(() => window.game.G.civ);
const escolhe = page => page.evaluate(() => localStorage.setItem('cp_civ', JSON.stringify(['egypt', 'medieval'])));

test('menu Debug escolhe a civilização, a partida fica marcada, continua e recomeça com ela', async ({ jogo }) => {
  await jogo.locator('#tutNo').click({ timeout: 2000 }).catch(() => {});
  await jogo.locator('[data-panel="modes"]').click();
  await jogo.locator('[data-panel="new"]').click();
  await jogo.locator('.debugmenu summary').click();
  await jogo.locator('[data-civ="0:egypt"]').click();
  await expect(jogo.locator('[data-civ="0:egypt"]')).toHaveClass(/main/);
  await jogo.locator('.debuglist [data-level="debug"]').click();
  expect(await civ(jogo)).toEqual(['egypt', 'medieval']);
  await jogo.keyboard.press('Escape');
  await expect(jogo.locator('#overlayContent')).toContainText('Civilizações: Azul Egito · Vermelho Medieval');
  await jogo.locator('#toTitle').click();   // salva
  await abrir(jogo);
  await jogo.evaluate(() => window.game.startGame('continue'));
  expect(await civ(jogo)).toEqual(['egypt', 'medieval']);
  // recomeçar repete as civilizações da partida, mesmo que a escolha do menu tenha mudado
  await jogo.evaluate(() => localStorage.setItem('cp_civ', JSON.stringify(['medieval', 'egypt'])));
  await jogo.keyboard.press('Escape');
  await jogo.locator('#restart').click();
  await jogo.locator('#restart').click();
  expect(await civ(jogo)).toEqual(['egypt', 'medieval']);
});

test('fora do Debug os dois lados são medievais, e a marca não muda a partida', async ({ jogo }) => {
  await escolhe(jogo);
  await comecar(jogo, { nivel: 'normal' });
  expect(await civ(jogo)).toEqual(['medieval', 'medieval']);
  await comecar(jogo, { nivel: 'debug' });
  expect(await civ(jogo)).toEqual(['egypt', 'medieval']);
  const rodar = async () => {
    await abrir(jogo);   // página nova: mesma semente de sorteio
    await comecar(jogo, { nivel: 'debug' });
    await avancar(jogo, 90);
    return jogo.evaluate(() => { const G = window.game.G; return JSON.stringify({ res: G.res, ai: G.ai.res,
      u: G.units.map(u => [u.type, u.team, u.x, u.y, u.hp]), b: G.buildings.map(b => [b.type, b.team, b.x, b.y, b.progress]) }); });
  };
  const comEgito = await rodar();
  await jogo.evaluate(() => localStorage.removeItem('cp_civ'));
  expect(await rodar()).toBe(comEgito);
});
