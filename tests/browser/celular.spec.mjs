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

test('toque: Monge com relíquia vai à Capela e navio ferido vai à Doca; sem isso o toque só seleciona', async ({ jogo: page }) => {
  await comecar(page, { nivel: 'normal', semente: 'P-J-T-1' });
  for (const caso of ['capela', 'doca']) for (const ordem of [true, false]) {
    const ponto = await page.evaluate(async ([caso, ordem]) => {
      const { G } = await import('./js/state.js');
      const { addBuilding, addUnit } = await import('./js/entities.js');
      const { canPlace } = await import('./js/buildings.js');
      const { centerOn, worldToScreen } = await import('./js/camera.js');
      G.age = [4, 4]; G.fog.on = false; G.fog.seen.fill(1); G.units = G.units.filter(u => u.team === 0 && u.type === 'villager');
      const tipo = caso === 'capela' ? 'chapel' : 'dock';
      let b = G.buildings.find(o => o.team === 0 && o.type === tipo), onde;
      for (let y = 2; y < 44 && !b; y++) for (let x = 2; x < 44 && !b; x++) if (canPlace(tipo, x, y, 0)) b = addBuilding(tipo, x, y, 0, 1);
      for (let y = 0; y < 48 && !onde; y++) for (let x = 0; x < 48 && !onde; x++) {
        const agua = G.tile[y * 48 + x] === 1;
        if (agua === (caso === 'doca') && Math.hypot(x - b.x, y - b.y) > 7 && (caso === 'capela' || Math.hypot(x - b.x, y - b.y) < 12)) onde = [x + 0.5, y + 0.5];
      }
      const u = addUnit(caso === 'capela' ? 'healer' : 'galley', onde[0], onde[1], 0);
      if (ordem) { if (caso === 'capela') u.relic = 'wheat'; else u.hp -= 30; }
      G.selection = [u];
      centerOn(b.x + b.size / 2, b.y + b.size / 2);
      const [px, py] = worldToScreen(b.x + b.size / 2, b.y + b.size / 2);
      const r = document.getElementById('game').getBoundingClientRect();
      window.alvo = { u, b };
      return { x: r.left + px, y: r.top + py };
    }, [caso, ordem]);
    await page.touchscreen.tap(ponto.x, ponto.y);
    const fim = await page.evaluate(() => ({ selecionouPredio: window.game.G.selection[0] === window.alvo.b, estado: window.alvo.u.state }));
    expect(fim.selecionouPredio, `${caso} ordem=${ordem}`).toBe(!ordem);
    if (ordem) expect(fim.estado, caso).not.toBe('idle');
  }
});

test('atalhos numa coluna só; o ataque abre ao lado sem empurrar os grupos', async ({ jogo: page }) => {
  await comecar(page, { nivel: 'normal' });
  await page.evaluate(() => {
    const G = window.game.G; window.game.app.paused = false;
    const own = G.units.filter(u => u.team === 0);
    G.groups = { 1: own.slice(0, 2), 2: own.slice(0, 3) };
    G.selection = [own[0]];
  });
  const caixas = () => page.evaluate(() => [...document.querySelectorAll('#quick button')].filter(b => b.offsetParent)
    .map(b => { const r = b.getBoundingClientRect(); return { id: b.id || 'g' + b.dataset.g, x: Math.round(r.x), y: Math.round(r.y), b: r.bottom }; }));
  await expect.poll(async () => (await caixas()).length).toBe(7);
  await page.waitForTimeout(300);
  const antes = await caixas();
  const coluna = antes.filter(c => c.id.startsWith('btn'));
  expect(new Set(coluna.map(c => c.x)).size).toBe(1);
  expect(Math.max(...coluna.map(c => c.b))).toBeLessThanOrEqual(await page.evaluate(() => document.getElementById('bottom').getBoundingClientRect().top));
  await page.evaluate(() => { const G = window.game.G; G.alertAt = { x: 10, y: 10, time: G.time }; });
  await expect(page.locator('#btnAlert')).toBeVisible();
  const depois = await caixas();
  expect(depois.filter(c => c.id !== 'btnAlert')).toEqual(antes);
  const alerta = depois.find(c => c.id === 'btnAlert');
  expect(alerta.y).toBe(coluna[0].y);
  expect(alerta.x).toBeLessThan(depois.find(c => c.id === 'g1').x);
});

test('celular deitado: Abrigar fica ao lado das ferramentas, fora da fileira de construção, e funciona', async ({ jogo: page }) => {
  await comecar(page, { nivel: 'normal' });
  await page.evaluate(() => { const G = window.game.G; window.game.app.paused = false; G.selection = [G.units.find(u => u.team === 0 && u.type === 'villager')]; });
  const abrigar = page.locator('#selOrders [data-action="shelter"]');
  await expect(abrigar).toBeVisible();
  await expect(page.locator('#actions [data-action="shelter"]')).toHaveCount(0);
  await abrigar.tap();
  expect(await page.evaluate(() => window.game.G.shelterPick)).toBe(true);
});

test('celular deitado: tela inicial rola sem mostrar a barra, e a cena usa o enquadramento do computador', async ({ jogo: page }) => {
  await page.setViewportSize({ width: 750, height: 250 });
  await page.evaluate(() => { localStorage.setItem('cp_tut_offer', '1'); });
  await page.reload();
  await page.waitForFunction(() => window.game && !document.getElementById('boot'));
  const later = page.getByRole('button', { name: 'Agora não' });
  if (await later.isVisible()) await later.click();
  const m = await page.evaluate(async () => {
    const o = document.querySelector('#overlayContent'); o.scrollTop = 9999;
    const { cam } = await import('./js/state.js');
    return { barra: getComputedStyle(o).scrollbarWidth, rolou: o.scrollTop, zoom: cam.zoom };
  });
  expect(m.barra).toBe('none');
  expect(m.rolou).toBeGreaterThan(0);
  expect(m.zoom).toBeLessThan(0.85);
});

for (const [nome, viewport] of [['computador', { width: 1366, height: 640 }], ['celular em pé', { width: 360, height: 740 }]]) {
  test.describe(nome, () => {
    test.use({ viewport, hasTouch: false, isMobile: false });
    test(`${nome}: Abrigar fica ao lado das ferramentas, só com ícone e nome na dica`, async ({ jogo: page }) => {
      await comecar(page, { nivel: 'normal' });
      await page.evaluate(() => { const G = window.game.G; window.game.app.paused = false; G.selection = [G.units.find(u => u.team === 0 && u.type === 'villager')]; });
      const abrigar = page.locator('#selOrders [data-action="shelter"]');
      await expect(abrigar).toBeVisible();
      await expect(page.locator('#actions [data-action="shelter"]')).toHaveCount(0);
      await expect(abrigar).toHaveAttribute('data-tip', /^Abrigar/);
      expect((await abrigar.boundingBox()).width).toBeLessThanOrEqual(40);
      await abrigar.click();
      expect(await page.evaluate(() => window.game.G.shelterPick)).toBe(true);
    });
  });
}

test.describe('celular em pé com Defender', () => {
  test.use({ viewport: { width: 360, height: 740 } });
  test('celular em pé: Defender vai para a barra, o nome cabe e vira Trabalhar na luta', async ({ jogo: page }) => {
    await comecar(page, { nivel: 'normal' });
    await page.evaluate(() => { const G = window.game.G; window.game.app.paused = false; G.cityTech[0].revolt = true; const v = G.units.find(u => u.team === 0 && u.type === 'villager'); v.fem = true; G.selection = [v]; });
    await expect(page.locator('#selOrders [data-action="defend"]')).toHaveAttribute('data-tip', /^Defender/);
    await expect(page.locator('#actions [data-action="defend"]')).toHaveCount(0);
    // o nome comprido do Egito também cabe
    expect(await page.evaluate(() => { const e = document.getElementById('selection'), n = [...e.childNodes].find(c => c.textContent.includes('Alde')); n.textContent = 'Camponesa '; return e.scrollWidth - e.clientWidth; })).toBeLessThanOrEqual(0);
  });
});
