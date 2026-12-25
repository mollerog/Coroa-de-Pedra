// Tipo de mapa: seletor em Nova partida, Planície pelas preferências e pelo código do mapa.
import { test, expect, comecar } from './fixtures.mjs';

test('Nova partida tem o seletor Tipo e o padrão é Lagos', async ({ jogo }) => {
  await jogo.evaluate(async () => (await import('/js/ui.js')).showIntro('new'));
  const botoes = await jogo.locator('[data-maptype]').allTextContents();
  expect(botoes.map(t => t.split(' ')[0])).toEqual(['Lagos', 'Planície', 'Deserto', 'Rio', 'Relevo', 'Floresta', 'Mar', 'Ilhas']);
  await expect(jogo.locator('[data-maptype="lakes"]')).toHaveClass(/main/);
  await jogo.locator('[data-maptype="plains"]').click();
  await expect(jogo.locator('[data-maptype="plains"]')).toHaveClass(/main/);
  expect(await jogo.evaluate(() => localStorage.getItem('cp_type'))).toBe('plains');
});

test('Planície pelo menu e pelo código: partida começa com o tipo certo', async ({ jogo }) => {
  await jogo.evaluate(() => localStorage.setItem('cp_type', 'plains'));
  await comecar(jogo, { semente: 5 });
  const a = await jogo.evaluate(() => ({ tipo: window.game.G.map.type, agua: window.game.G.tile.filter(t => t === 1).length / window.game.G.tile.length }));
  expect(a.tipo).toBe('plains');
  expect(a.agua).toBeLessThan(0.08);
  // código digitado vale mais que o menu: Lagos (sem letra) com o menu em Planície usa o tipo do menu só se vier o número puro
  await jogo.evaluate(() => { window.game.app.mapCode = 'P-J-5'; window.game.startGame('normal'); window.game.app.paused = true; });
  expect(await jogo.evaluate(() => window.game.G.map.type)).toBe('lakes');
});

test('Deserto: árvore de deserto na areia e de grama na grama; Lagos mantém as de sempre', async ({ jogo }) => {
  const especies = async tipo => {
    await jogo.evaluate(t => localStorage.setItem('cp_type', t), tipo);
    await comecar(jogo, { semente: 5 });
    return jogo.evaluate(async () => {
      const { treeKind } = await import('/js/render/flora.js');
      const G = window.game.G, N = G.map.size, areia = new Set(), grama = new Set();
      for (const r of G.resources.filter(r => r.type === 'tree')) (G.tile[r.y * N + r.x] === 0 ? grama : areia).add(treeKind(r).species);
      return { areia: [...areia].sort(), grama: [...grama].sort() };
    });
  };
  const d = await especies('desert');
  expect(d.areia.length).toBeGreaterThan(0);
  expect(d.grama.length).toBeGreaterThan(0);
  for (const e of d.areia) expect(['acacia', 'palm', 'scrub']).toContain(e);
  for (const e of d.grama) expect(['birch', 'oak', 'pine', 'palm']).toContain(e);   // palmeira só se há água por perto
  const l = await especies('lakes');
  expect(l.grama).toEqual(['birch', 'oak', 'pine']);
});

test('Mar: código com a letra abre o mapa de mar e o desenho não dá erro', async ({ jogo }) => {
  for (const [cod, tipo] of [['P-J-C-11', 'sea_corner'], ['P-J-N-11', 'sea_peninsula']]) {
    await jogo.evaluate(c => { window.game.app.mapCode = c; window.game.startGame('normal'); window.game.app.paused = true; }, cod);
    const r = await jogo.evaluate(() => ({ tipo: window.game.G.map.type, agua: window.game.G.tile.filter(t => t === 1).length / window.game.G.tile.length }));
    expect(r.tipo).toBe(tipo);
    expect(r.agua).toBeGreaterThan(0.1);
    await jogo.waitForTimeout(300);
  }
});

test('Mar no menu: a forma é sorteada, sempre com mar, e o mesmo número repete o mapa', async ({ jogo }) => {
  const r = await jogo.evaluate(async () => {
    const { app, startGame } = window.game, M = await import('/js/map.js'), falhas = [], formas = new Set();
    localStorage.setItem('cp_type', 'sea_corner');   // escolha antiga guardada vira "Mar"
    const { prefs } = await import('/js/state.js'), antiga = prefs.mapType;
    for (const [terreno, sementes] of [['fair', 5], ['free', 7]]) {
      localStorage.setItem('cp_terrain', terreno);
      for (let s = 0; s < sementes; s++) {
        const jogar = () => { app.mapCode = String(700 + s); startGame('normal'); app.paused = true; return M.mapCode(window.game.G.map); };
        const a = jogar(), G = window.game.G, mar = M.computeSea().reduce((n, v) => n + v, 0) / G.tile.length;
        formas.add(G.map.type);
        if (M.typeName(G.map.type) !== 'Mar' || mar < 0.03 || jogar() !== a) falhas.push(`${a}: mar ${mar.toFixed(2)}`);
        if (terreno === 'fair' && !M.seaDraw(48, true).includes(G.map.type)) falhas.push(a + ': forma sem espelho no Justo');
      }
    }
    return { antiga, falhas, formas: formas.size, grandes: [M.seaDraw(96, false), M.seaDraw(192, true)] };
  });
  expect(r.antiga).toBe('sea');
  expect(r.falhas).toEqual([]);
  expect(r.formas).toBeGreaterThanOrEqual(5);
  expect(r.grandes).toEqual([['sea_side', 'sea_coast', 'sea_peninsula'], ['sea_coast']]);
});
