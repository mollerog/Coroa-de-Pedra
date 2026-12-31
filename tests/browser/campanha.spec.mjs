import { test, expect, avancar } from './fixtures.mjs';

const comecarMissao = (page, nivel = 'normal') => page.evaluate(nivel => {
  window.game.startGame('campanha:m1:' + nivel);
  window.game.app.paused = true;
}, nivel);
const estado = page => page.evaluate(() => {
  const G = window.game.G;
  return { m: G.mission && JSON.parse(JSON.stringify(G.mission)), over: G.over, level: G.ai.level,
    map: G.tile.join('') + G.objectAt.length + G.buildings.map(b => [b.type, b.x, b.y, b.team].join()).join(';'),
    vermelhos: G.units.filter(u => u.team === 1).map(u => u.type).sort(), meus: G.units.filter(u => u.team === 0).length,
    vidaBase: G.buildings.find(b => b.type === 'keep')?.hp };
});

test('Campanha: menu leva à missão 1, com as três dificuldades', async ({ jogo: page }) => {
  await page.getByRole('button', { name: 'Agora não' }).click();
  await page.getByRole('button', { name: /Nova partida/ }).click();
  await page.getByRole('button', { name: /Campanha/ }).click();
  await page.getByRole('button', { name: /A fronteira/ }).click();
  await expect(page.locator('#overlayContent')).toContainText('Vau do Salgueiro');
  for (const n of ['Fácil', 'Normal', 'Difícil']) await expect(page.getByRole('button', { name: n, exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Normal', exact: true }).click();
  await expect(page.locator('#campPanel')).toContainText('Marta');
  await expect(page.locator('#campPanel')).toContainText('Reerguer a vila');
  await page.locator('#campOk').click();
  await expect(page.locator('#campFala')).toBeEmpty();
});

test('Missão 1: mapa igual em toda partida, base danificada e sem passar da Era II', async ({ jogo: page }) => {
  await comecarMissao(page, 'easy');
  const a = await estado(page);
  await comecarMissao(page, 'easy');
  const b = await estado(page);
  expect(b.map).toBe(a.map);
  expect(a.meus).toBe(4);
  expect(a.vidaBase).toBeGreaterThan(0);
  const eras = await page.evaluate(async () => {
    const B = await import('/js/buildings.js'), G = window.game.G;
    const um = !!B.nextAge(0); G.age[0] = 2;
    return [um, B.nextAge(0), !!B.nextAge(1)];
  });
  expect(eras).toEqual([true, null, true]);
});

test('Missão 1: incursões no tempo, salvar e continuar, vitória', async ({ jogo: page }) => {
  test.setTimeout(240000);
  await page.evaluate(() => localStorage.setItem('cp_save', '{"partida":"comum"}'));
  await comecarMissao(page, 'normal');
  const antes = await estado(page);
  await page.evaluate(() => { const G = window.game.G; for (const b of G.buildings) if (b.type === 'keep') b.hp = b.maxHp = 1e7; });   // o teste não defende a Base
  await avancar(page, 545);
  let e = await estado(page);
  expect(e.vermelhos.length).toBeGreaterThanOrEqual(antes.vermelhos.length + 1);
  expect(e.m.ondas[0].length).toBe(3);
  expect(await page.evaluate(() => window.game.saveGame())).toBe(true);
  expect(await page.evaluate(() => localStorage.getItem('cp_save'))).toBe('{"partida":"comum"}');
  await page.evaluate(() => { window.game.startGame('campanha:continuar'); window.game.app.paused = true; });
  const c = await estado(page);
  expect(c.m.ondas).toEqual(e.m.ondas);
  expect(c.map).toBe(e.map);
  await avancar(page, 60);
  // a incursão chegou até a vila
  const perto = await page.evaluate(() => { const G = window.game.G, k = G.buildings.find(b => b.type === 'keep');
    return G.units.filter(u => u.team === 1 && G.mission.ondas[0].includes(u.id)).map(u => Math.hypot(u.x - k.x, u.y - k.y)); });
  expect(Math.min(...perto, 99)).toBeLessThan(14);
  expect(await page.evaluate(() => { const k = window.game.G.buildings.find(b => b.type === 'keep'); return k.maxHp - k.hp; })).toBeGreaterThan(0);
  // os guardas do acampamento reagem a quem chega
  const alvo = await page.evaluate(async () => { const E = await import('/js/entities.js'), G = window.game.G, guarda = G.units.find(u => u.team === 1 && !u.raider), eu = E.addUnit('scout', guarda.x - 2, guarda.y, 0);
    eu.hp = eu.maxHp = 1e5; return guarda.id; });
  await avancar(page, 6);
  expect(await page.evaluate(id => window.game.G.units.find(u => u.id === id)?.state, alvo)).toBe('attack');
  await page.evaluate(async () => { const E = await import('/js/entities.js'), G = window.game.G;
    E.kill(G.buildings.find(b => b.type === 'camp')); });
  expect((await estado(page)).over).toBeTruthy();
  await expect(page.locator('#overlayContent')).toContainText('Missão cumprida');
  await expect(page.locator('#overlayContent')).toContainText('coroa de pedra');
  expect(await page.evaluate(() => [localStorage.getItem('cp_save_campanha'), JSON.parse(localStorage.getItem('cp_campanha')).m1.level])).toEqual([null, 'normal']);
});

test('Missão 1: derrota quando a Base cai; Tentar de novo recomeça', async ({ jogo: page }) => {
  await comecarMissao(page, 'hard');
  await page.evaluate(async () => { const E = await import('/js/entities.js'), G = window.game.G; E.kill(G.buildings.find(b => b.type === 'keep')); });
  await expect(page.locator('#overlayContent')).toContainText('A Base caiu');
  await page.getByRole('button', { name: 'Tentar de novo' }).click();
  const e = await estado(page);
  expect([e.over, e.level, e.m.ondas.length]).toEqual([false, 'hard', 0]);
});

test.describe('Missão 1 no celular', () => {
  test.use({ viewport: { width: 800, height: 360 }, hasTouch: true, isMobile: true });
  test('aviso não vira um quadrado gigante e o gerenciador abre por cima do painel', async ({ jogo: page }) => {
    await page.evaluate(() => window.game.startGame('campanha:m1:normal'));
    await page.evaluate(async () => (await import('/js/ui.js')).toast('Velocidade 2x'));
    const aviso = await page.locator('#toast').boundingBox(), mapa = await page.locator('#view').boundingBox();
    expect(aviso.height).toBeLessThan(60);
    expect(aviso.y - mapa.y).toBeLessThan(12);   // colado na barra de recursos
    await page.locator('#btnIdle').click();
    await expect(page.locator('#vmgr')).toBeVisible();
    const porCima = await page.evaluate(() => {
      const p = document.getElementById('campPanel'), v = document.getElementById('vmgr');
      p.style.pointerEvents = 'auto';
      const a = p.getBoundingClientRect(), b = v.getBoundingClientRect();
      const x = Math.max(a.left, b.left) + 20, y = Math.max(a.top, b.top) + 10;
      return y < Math.min(a.bottom, b.bottom) ? v.contains(document.elementFromPoint(x, y)) : 'sem sobreposição';
    });
    expect(porCima).toBe(true);
  });
});

test('avisos ficam no alto também na partida comum (computador e celular em pé)', async ({ jogo: page }) => {
  for (const [width, height] of [[1280, 720], [390, 800]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => window.game.startGame('normal'));
    await page.evaluate(async () => (await import('/js/ui.js')).toast('Você está sendo atacado!', 2));
    const aviso = await page.locator('#toast').boundingBox(), mapa = await page.locator('#view').boundingBox();
    expect(aviso.height).toBeLessThan(60);
    const atalhos = await page.locator('#quick').boundingBox();
    if (width < height) expect(aviso.y).toBeGreaterThanOrEqual(atalhos.y + atalhos.height);   // em pé: abaixo dos botões
    else expect(aviso.y - mapa.y).toBeLessThan(12);
  }
});

test('Missão 2: trancada até vencer a 1; Egito, porto, Galé inimiga, continuar e derrota sem o porto', async ({ jogo: page }) => {
  await page.getByRole('button', { name: 'Agora não' }).click();
  await page.getByRole('button', { name: /Nova partida/ }).click();
  await page.getByRole('button', { name: /Campanha/ }).click();
  await expect(page.getByRole('button', { name: /As águas do Nilo/ })).toBeDisabled();
  await page.evaluate(() => { window.game.startGame('campanha:m2:normal'); window.game.app.paused = true; });
  const ver = () => page.evaluate(() => { const G = window.game.G;
    return { civ: G.civ, mapa: G.map.type, porto: !!G.buildings.find(b => b.type === 'dock' && b.team === 0), meus: G.units.filter(u => u.team === 0).length,
      gales: G.units.filter(u => u.type === 'galley' && u.team === 1).length, over: G.over }; });
  expect(await ver()).toEqual({ civ: ['egypt', 'medieval'], mapa: 'nile', porto: true, meus: 11, gales: 0, over: false });
  await avancar(page, 425);
  expect((await ver()).gales).toBe(1);
  expect(await page.evaluate(() => window.game.saveGame())).toBe(true);
  await page.evaluate(() => { window.game.startGame('campanha:continuar'); window.game.app.paused = true; });
  expect((await ver()).civ).toEqual(['egypt', 'medieval']);
  await page.evaluate(async () => { const E = await import('/js/entities.js'), G = window.game.G; E.kill(G.buildings.find(b => b.type === 'dock')); });
  await avancar(page, 2);
  await expect(page.locator('#overlayContent')).toContainText('cinzas');
});

test('Missão 1: o painel nunca fica vazio (defesa pronta antes do primeiro ataque)', async ({ jogo: page }) => {
  await comecarMissao(page, 'normal');
  const textos = await page.evaluate(async () => {
    const { objetivos } = await import('/js/campanha/motor.js'), G = window.game.G, out = [];
    for (let n = 0; n < 16; n++) {   // todas as combinações de etapas já cumpridas, sem incursão em campo
      ['vila', 'defesa', 'onda1', 'achado'].forEach((k, i) => { G.mission.feito[k] = !!(n >> i & 1); });
      out.push(objetivos().map(o => o[0]).join(' | '));
    }
    return out;
  });
  expect(textos.every(t => t.length > 0)).toBe(true);
  expect(textos[3]).toContain('Ficar de guarda');
});

test('Missão 1: sem árvore nas pontes, também ao continuar um save antigo', async ({ jogo: page }) => {
  await comecarMissao(page, 'normal');
  const naPonte = () => page.evaluate(() => { const G = window.game.G, N = 48;
    return G.resources.filter(r => r.type === 'tree' && [-2, -1, 0, 1, 2].some(j => [-2, -1, 0, 1, 2].some(i => G.tile[(r.y + j) * N + r.x + i] === 4))).length; });
  expect(await naPonte()).toBe(0);
  await page.evaluate(async () => { (await import('/js/entities.js')).addResource('tree', 13, 30); window.game.saveGame(); });
  expect(await naPonte()).toBe(1);
  await page.evaluate(() => { window.game.startGame('campanha:continuar'); window.game.app.paused = true; });
  expect(await naPonte()).toBe(0);
});

test('Missão 2: sem árvore nas pontes, também ao continuar um save antigo', async ({ jogo: page }) => {
  await page.evaluate(() => { window.game.startGame('campanha:m2:normal'); window.game.app.paused = true; });
  const naPonte = () => page.evaluate(() => { const G = window.game.G, N = 96;
    return G.resources.filter(r => r.type === 'tree' && [-2, -1, 0, 1, 2].some(j => [-2, -1, 0, 1, 2].some(i => G.tile[(r.y + j) * N + r.x + i] === 4))).length; });
  expect(await naPonte()).toBe(0);
  await page.evaluate(async () => { const E = await import('/js/entities.js'), G = window.game.G, i = G.tile.indexOf(4);
    E.addResource('tree', i % 96, Math.floor(i / 96)); window.game.saveGame(); window.game.startGame('campanha:continuar'); window.game.app.paused = true; });
  expect(await naPonte()).toBe(0);
});

for (const velho of [false, true]) test(`Missão 2: o barco de pesca volta ao Porto e entrega${velho ? ' (save antigo, com o Porto em terra)' : ''}`, async ({ jogo: page }) => {
  const r = await page.evaluate(async velho => {
    const g = window.game, E = await import('/js/entities.js'), P = await import('/js/pesca.js');
    g.startGame('campanha:m2:normal'); g.app.paused = true;
    if (velho) { E.moveBuilding(g.G.buildings.find(b => b.type === 'dock'), 27, 38); g.saveGame(); g.startGame('campanha:continuar'); g.app.paused = true; }
    const G = g.G, d = G.buildings.find(b => b.type === 'dock'), [x, y] = P.launchTile(d), comida = G.res.food;
    E.addUnit('fishboat', x + 0.5, y + 0.5, 0);
    for (let i = 0; i < 2000; i++) g.updateGame(0.1);
    return { problema: P.dockProblem(d.x, d.y, d.size), entregou: G.res.food > comida };
  }, velho);
  expect(r).toEqual({ problema: '', entregou: true });
});
