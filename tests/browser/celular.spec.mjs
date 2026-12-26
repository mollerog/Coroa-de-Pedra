// Celular deitado: o mapa ocupa a tela, o painel fica por cima e só aparece quando há o que mostrar
import { test, expect, comecar, avancar } from './fixtures.mjs';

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

test('toque com aldeão selecionado: Fazenda (inteira ou ferida) e Serraria prontas são ordem de trabalho', async ({ jogo: page }) => {
  await comecar(page, { nivel: 'normal' });
  for (const [tipo, ferida] of [['farm', false], ['farm', true], ['sawmill', false]]) {
    const ponto = await page.evaluate(async ([tipo, ferida]) => {
      const { G, tileIndex } = await import('./js/state.js');
      const { addBuilding, addResource } = await import('./js/entities.js');
      const { canPlace } = await import('./js/buildings.js');
      const { centerOn, worldToScreen } = await import('./js/camera.js');
      const v = G.units.find(u => u.team === 0 && u.type === 'villager');
      let spot;
      for (let r = 3; r < 14 && !spot; r++) for (const [x, y] of [[v.x + r, v.y], [v.x, v.y + r], [v.x - r, v.y], [v.x, v.y - r]]) {
        const [i, j] = [Math.floor(x), Math.floor(y)];
        if ([0, 1].every(a => [0, 1].every(b => !G.objectAt[tileIndex(i + a, j + b)] && G.tile[tileIndex(i + a, j + b)] !== 1 && !G.blocked[tileIndex(i + a, j + b)]))) { spot = [i, j]; break; }
      }
      if (tipo === 'sawmill') for (const a of [0, 1]) for (const b of [0, 1]) addResource('tree', spot[0] + a, spot[1] + b);
      const b = addBuilding(tipo, spot[0], spot[1], 0, 1);
      if (ferida) b.hp = b.maxHp - 10;
      v.state = 'idle'; v.path = null; v.target = null;
      v.x = spot[0] - 4; v.y = spot[1] + 1;
      G.units = G.units.filter(u => u.team !== 0 || u === v);   // ninguém debaixo do dedo
      G.selection = [v];
      centerOn(b.x + 1, b.y + 1);
      const [px, py] = worldToScreen(b.x + 1, b.y + 1);
      const r = document.getElementById('game').getBoundingClientRect();
      window.alvo = { v, b };
      return { x: r.left + px, y: r.top + py };
    }, [tipo, ferida]);
    await page.touchscreen.tap(ponto.x, ponto.y);
    const fim = await page.evaluate(() => ({ estado: window.alvo.v.state, escolhido: window.game.G.selection[0] === window.alvo.v }));
    expect(fim, `${tipo} ferida=${ferida}`).toEqual({ estado: ferida ? 'build' : 'gather', escolhido: true });
    if (tipo === 'farm' && !ferida) {   // e ele entra pelo portão e colhe de fato
      await avancar(page, 15);
      expect(await page.evaluate(() => window.alvo.v.carry)).toBeGreaterThan(0);
    }
  }
});
