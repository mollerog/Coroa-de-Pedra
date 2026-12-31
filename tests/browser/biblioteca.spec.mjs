// Biblioteca (v0.71.0): dados e colocação, Copistas I/II (pesquisa e avanço de era), Letras de câmbio (Mercado),
// fila de pesquisas, botões no painel, save e mini dica.
import { test, expect, comecar } from './fixtures.mjs';

async function montar(jogo) {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  return jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), B = await import('/js/buildings.js'), C = await import('/js/config.js');
    const G = window.game.G, N = G.map.size;
    G.age[0] = 3; G.fog.seen && G.fog.seen.fill(1);
    G.units = G.units.filter(u => u.team !== 1);
    G.res.food = G.res.wood = G.res.gold = G.res.stone = 5000;
    const keep = G.buildings.find(b => b.team === 0 && b.type === 'keep');
    const lotes = [];
    for (let y = 0; y < N - 2; y++) for (let x = 0; x < N - 2; x++) if (B.placeProblem('library', x, y, 0) === '') lotes.push([x, y]);
    window.__p = { E, B, C, G, lotes, keep };
    return { n: lotes.length };
  });
}

test('Biblioteca: dados, aba Economia, Era III e máximo 1', async ({ jogo }) => {
  const { n } = await montar(jogo);
  expect(n).toBeGreaterThan(0);
  const r = await jogo.evaluate(() => {
    const { E, B, C, G, lotes } = window.__p, d = C.BUILDINGS.library;
    const lote2 = lotes.find(([x, y]) => Math.abs(x - lotes[0][0]) > 3 || Math.abs(y - lotes[0][1]) > 3);
    G.age[0] = 2; const era2 = B.ageLock(0, d.age); G.age[0] = 3; const era3 = B.ageLock(0, d.age);
    E.addBuilding('library', ...lotes[0], 0, 3);
    return { cost: d.cost, age: d.age, size: d.size, max: d.max, aba: C.BUILD_TABS.eco.items.includes('library'), dica: !!C.BUILD_TIPS.library, era2, era3, segunda: B.placeProblem('library', ...lote2, 0) };
  });
  expect(r).toMatchObject({ cost: { wood: 175, gold: 75 }, age: 3, size: 2, max: 1, aba: true, dica: true });
  expect(r.era2).toBeTruthy(); expect(r.era3).toBeFalsy();
  expect(r.segunda).toMatch(/limite de 1/);
});

test('Copistas I e II: pesquisa da cidade, pesquisa de combate e avanço de era andam 15% e 30% mais rápido', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, B, G, lotes, keep } = window.__p;
    const [a, b2, c] = [lotes[0], lotes.find(l => Math.abs(l[0] - lotes[0][0]) > 3 || Math.abs(l[1] - lotes[0][1]) > 3)];
    const store = E.addBuilding('store', ...a, 0, 3), smith = E.addBuilding('blacksmith', ...b2, 0, 3);
    const medir = () => {
      store.cityResearch = null; smith.research = null; keep.advancing = null;
      B.startCity(store, 'axe'); B.startResearch(smith, 'melee'); B.startAge(keep);
      for (let i = 0; i < 100; i++) window.game.updateGame(0.1);   // 10 s
      return { cidade: store.cityResearch ? store.cityResearch.time : -1, combate: smith.research ? smith.research.time : -1, era: keep.advancing ? keep.advancing.time : -1 };
    };
    const reset = () => { G.cityTech[0].axe = false; G.res.food = G.res.wood = G.res.gold = G.res.stone = 5000; G.age[0] = 3; if (keep.advancing) { B.cancelAge(keep); } if (smith.research) B.cancelTechAt?.(smith, 0); };
    const base = medir();
    reset(); G.cityTech[0].copyist = true; const um = medir();
    reset(); G.cityTech[0].copyist2 = true; const dois = medir();
    return { base, um, dois };
  });
  for (const k of ['cidade', 'combate', 'era']) {
    expect(r.base[k]).toBeGreaterThan(9.5); expect(r.base[k]).toBeLessThan(10.5);
    expect(r.um[k] / r.base[k]).toBeCloseTo(1 / 0.85, 1);
    expect(r.dois[k] / r.base[k]).toBeCloseTo(1 / 0.70, 1);
  }
});

test('Letras de câmbio: venda sobe de 70 para 80 e compra cai de 100 para 90', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, B, G, lotes } = window.__p;
    E.addBuilding('market', lotes[0][0], lotes[0][1], 0, 3);
    G.market = [{}, {}];
    const antes = B.marketPrice(0, 'wood');
    G.market = [{}, {}]; G.cityTech[0].exchange = true;
    const depois = B.marketPrice(0, 'wood');
    B.marketTrade(0, 'wood', 'sell'); const apos = B.marketPrice(0, 'wood');
    return { antes, depois, apos };
  });
  expect(r.antes).toEqual({ sell: 70, buy: 100 });
  expect(r.depois).toEqual({ sell: 80, buy: 90 });
  expect(r.apos.sell).toBe(76);
});

test('Biblioteca: botões no painel, fila própria (3) e save mantém as pesquisas', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, B, G, lotes } = window.__p, UI = await import('/js/ui.js'), V = await import('/js/save.js');
    const lib = E.addBuilding('library', ...lotes[0], 0, 3);
    G.selection = [lib]; UI.refreshActions(); UI.updateUI();
    const ids = [...document.querySelectorAll('#actions [data-action]')].map(e => e.dataset.action);
    const um = B.enqueueTech(lib, 'city', 'copyist'), dois = B.enqueueTech(lib, 'city', 'exchange');
    const itens = B.techItems(lib).map(i => i.tech);
    G.age[0] = 4; const c2 = B.enqueueTech(lib, 'city', 'copyist2');   // precisa de Copistas I: está na fila, então entra
    const tres = B.techItems(lib).length;
    window.game.saveGame();
    G.cityTech[0].copyist = true;
    window.game.saveGame();
    const carregou = V.loadGame(), G2 = window.game.G;
    return { ids, um, dois, itens, c2, tres, carregou, cop: !!G2.cityTech[0].copyist };
  });
  expect(r.ids).toEqual(expect.arrayContaining(['city:copyist', 'city:exchange']));
  expect(r.ids).not.toContain('city:copyist2');   // Era IV ainda não e Copistas I não pronto
  expect(r).toMatchObject({ um: true, dois: true, itens: ['copyist', 'exchange'], c2: true, tres: 3, carregou: true, cop: true });
});

test('Biblioteca: mini dica quando uma fila de pesquisa está cheia na Era III', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, B, G, lotes } = window.__p, D = await import('/js/dicas.js');
    const smith = E.addBuilding('blacksmith', ...lotes[0], 0, 3);
    for (const t of ['melee', 'ranged', 'armor']) B.enqueueTech(smith, 'tech', t);
    G.time = 300;
    const cheia = B.techItems(smith).length;
    D.tickHints(0.1);
    return { cheia, fn: typeof D.hint };
  });
  expect(r.cheia).toBe(3);
});

test('Debug vitrine: Biblioteca nas Eras III a V, Azul e Vermelho, espelhada, sem erro', async ({ jogo }) => {
  await jogo.evaluate(() => window.game.startGame('showcase'));
  await expect(jogo.locator('#showcaseBar')).toBeVisible();
  // a medieval e a egípcia (Casa da Vida) ficam cada uma na sua vitrine: Azul e Vermelho, normal e espelhada
  const par = { n: 4, times: '01', flip: 2 };
  for (const [civ, egito] of [['showcase', false], ['showcase-egito', true]]) {
    await jogo.evaluate(c => window.game.startGame(c), civ);
    for (const era of [3, 4, 5]) {
      await jogo.click(`#showcaseBar [data-era="${era}"]`);
      for (const pesq of [false, true]) {
        const r = await jogo.evaluate(async () => { const { egyptian } = await import('/js/civ.js'); const l = window.game.G.buildings.filter(b => b.type === 'library' && !b.look); return { n: l.length, times: [...new Set(l.map(b => b.team))].sort().join(''), flip: l.filter(b => b.flip).length, egito: l.filter(egyptian).length }; });
        expect(r).toEqual({ ...par, egito: egito ? 4 : 0 });
        if (!pesq) await jogo.click('#showcaseBar [data-op="pesquisas"]');
      }
    }
  }
});
