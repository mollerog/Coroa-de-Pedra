// Celular deitado: o mapa ocupa a tela, o painel fica por cima e só aparece quando há o que mostrar
import { test, expect, comecar } from './fixtures.mjs';

test.use({ viewport: { width: 767, height: 345 }, hasTouch: true, isMobile: true });

test('celular deitado: mapa grande, painel por cima, minimapa fixo e borda de baixo alcançável', async ({ jogo: page }) => {
  await comecar(page, { nivel: 'normal' });
  await page.evaluate(() => { window.game.app.paused = false; });
  const medir = () => page.evaluate(() => {
    const r = id => document.getElementById(id).getBoundingClientRect();
    return { view: r('view').height, info: getComputedStyle(document.getElementById('info')).display, mini: [r('minimap').right, r('minimap').bottom] };
  });
  const antes = await medir();
  expect(antes.view).toBeGreaterThan(280);
  expect(antes.info).toBe('none');
  await page.evaluate(() => { const G = window.game.G; G.selection = [G.units.find(u => u.team === 0 && u.type === 'villager')]; });
  await expect.poll(async () => (await medir()).info).not.toBe('none');
  expect((await medir()).mini).toEqual(antes.mini);
  await expect.poll(() => page.evaluate(async () => (await import('./js/state.js')).view.cover)).toBeGreaterThan(90);
  // no fundo do mapa, a ponta de baixo fica acima do painel
  const ponta = await page.evaluate(async () => {
    const { view, cam } = await import('./js/state.js');
    const { centerOn } = await import('./js/camera.js');
    const { MAP_SIZE, TILE_H } = await import('./js/config.js');
    centerOn(MAP_SIZE, MAP_SIZE);
    return view.h / 2 + (MAP_SIZE * TILE_H - cam.y) * cam.zoom;
  });
  expect(ponta).toBeLessThanOrEqual(antes.view - 90);
  // a pausa cobre o painel e o minimapa
  await page.locator('#btnMenu').tap();
  expect(await page.evaluate(() => !!document.elementFromPoint(750, 330).closest('#overlay'))).toBe(true);
});
