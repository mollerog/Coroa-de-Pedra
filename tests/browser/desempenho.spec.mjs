// Debug desempenho: cena de estresse com o máximo de unidades e o medidor. Só mede; não salva.
import { test, expect, avancar, comecar } from './fixtures.mjs';

// as ferramentas de teste de desempenho ficam escondidas por padrão
test.beforeEach(async ({ jogo }) => { await jogo.evaluate(() => localStorage.setItem('cp_testes', '1')); });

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

test('Debug desempenho: o teste completo passa pelos 8 trechos, mostra a tabela e devolve tudo ao normal', async ({ jogo }) => {
  await jogo.evaluate(async () => {
    const e = await import('/js/estresse.js');
    e.bench.size = 48; e.sequence.warmup = 0.3; e.sequence.length = 0.7;
    window.game.startGame('desempenho');
  });
  await jogo.click('#benchFull');
  await expect(jogo.locator('#medidor')).toContainText('TUDO LIGADO, DE NOVO', { timeout: 60000 });
  await expect(jogo.locator('#medidor')).toContainText('CACHE EGÍPCIO SEM LIMITE');
  await expect(jogo.locator('#medidor')).toContainText('SÓ O MAPA, SEM TROPAS');
  const r = await jogo.evaluate(async () => {
    const { egyptPerf } = await import('/js/render/egypt-art.js'), { style } = await import('/js/render/draw.js'), { view } = await import('/js/state.js');
    return { aura: egyptPerf.aura, limit: egyptPerf.limit, sombras: style.shadows, dpr: view.dpr === Math.min(2, devicePixelRatio), pausado: window.game.app.paused };
  });
  expect(r).toEqual({ aura: true, limit: 20e6, sombras: true, dpr: true, pausado: true });
});

for (const [nivel, nome] of [['master', 'Debug mestre'], ['infinity', 'Debug Infinity']]) test(`${nome}: anota o desempenho, salva, copia na pausa e no fim e guarda o último no menu`, async ({ jogo }) => {
  await jogo.evaluate(async n => { (await import('/js/diario.js')).probeTimes.block = 0.5; window.game.startGame(n); }, nivel);
  await jogo.waitForFunction(() => window.game.G.probe.blocks.length >= 3);
  await jogo.click('#btnMenu');
  await jogo.click('#probeCopy');
  const texto = await jogo.locator('#probeText').inputValue();
  expect(texto).toContain(nome);
  expect(texto).toContain('em andamento');
  const r = await jogo.evaluate(() => {
    const salvou = window.game.saveGame();
    window.game.startGame('continue');
    return { salvou, linhas: window.game.G.probe.blocks.length >= 3 };
  });
  expect(r).toEqual({ salvou: true, linhas: true });
  await jogo.evaluate(async () => (await import('/js/ui.js')).showEndScreen(false));
  await expect(jogo.locator('.endbtns #probeCopy')).toBeInViewport({ ratio: 1 });
  await jogo.click('#probeCopy');
  expect(await jogo.locator('#probeText').inputValue()).toContain('derrota');
  await jogo.click('#toTitle');
  await jogo.click('#probeCopy');
  expect(await jogo.locator('#probeText').inputValue()).toContain('derrota');
});

test('Partida Normal não anota desempenho', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  expect(await jogo.evaluate(() => !!window.game.G.probe)).toBe(false);
});

test('Cache egípcio: passou do teto, sai só o quadro mais antigo', async ({ jogo }) => {
  await jogo.evaluate(async () => {
    (await import('/js/render/egypt-art.js')).egyptPerf.limit = 3e5;
    (await import('/js/estresse.js')).bench.size = 48;
    window.game.startGame('desempenho');
  });
  await jogo.waitForTimeout(1500);
  const r = await jogo.evaluate(async () => (await import('/js/render/egypt-art.js')).egyptCacheStats());
  expect(r.drops).toBeGreaterThan(0);
  expect(r.frames).toBeGreaterThan(0);
  expect(r.px).toBeLessThan(6e5);
});

test('Ferramentas de teste escondidas; 7 toques na versão mostram e escondem', async ({ jogo }) => {
  await jogo.evaluate(async () => { localStorage.removeItem('cp_testes'); (await import('/js/ui.js')).showIntro('main'); });
  const modos = async () => {
    await jogo.click('[data-panel="modes"]');
    await jogo.click('[data-panel="new"]');
    const r = await jogo.locator('.debuglist [data-level]').evaluateAll(b => b.map(e => e.dataset.level));
    await jogo.click('[data-panel="modes"]');
    await jogo.click('[data-panel="main"]');
    return r;
  };
  const toques = async () => { for (let i = 0; i < 7; i++) await jogo.click('.menu-main .version'); };
  let ids = await modos();
  expect(ids).not.toContain('desempenho'); expect(ids).not.toContain('pronto'); expect(ids).toContain('spectate');
  await toques();
  await expect(jogo.locator('.menu-main .version')).toContainText('testes à mostra');
  await expect(jogo.locator('#secretNote.on')).toHaveText('Ferramentas de teste ativadas');
  ids = await modos();
  expect(ids).toContain('desempenho'); expect(ids).toContain('pronto');
  await toques();
  await expect(jogo.locator('.menu-main .version')).not.toContainText('testes');
  await expect(jogo.locator('#secretNote')).toHaveText('Ferramentas de teste desativadas');
  await expect(jogo.locator('#secretNote.on')).toHaveCount(0);   // some sozinho
});

test('Escondidas, o Debug mestre não mostra relatório nem medidor', async ({ jogo }) => {
  await jogo.evaluate(() => { localStorage.setItem('cp_testes', '0'); window.game.startGame('master'); });
  await jogo.click('#btnMenu');
  await expect(jogo.locator('#resume')).toBeVisible();
  await expect(jogo.locator('#probeCopy')).toHaveCount(0);
  await expect(jogo.locator('#optMeter')).toHaveCount(0);
  await jogo.evaluate(async () => (await import('/js/ui.js')).showEndScreen(false));
  await expect(jogo.locator('#probeCopy')).toHaveCount(0);
});
