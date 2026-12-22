// 1. Teste de fumaça: o jogo abre, começa em todo nível e tamanho, salva e
// continua, e os modos de teste (Debug construções e Debug IAs) rodam sem erro.
import fs from 'node:fs';
import path from 'node:path';
import { test, expect, ROOT, comecar, avancar, atualizarHud, abrir } from './fixtures.mjs';

const versaoJs = () => fs.readFileSync(path.join(ROOT, 'js/version.js'), 'utf8').match(/VERSION = '([^']+)'/)[1];
const versaoJson = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).version;

test('abre sem erro e mostra a versão de js/version.js e version.json', async ({ jogo }) => {
  expect(versaoJson(), 'version.json tem que ser igual a js/version.js').toBe(versaoJs());
  // 1ª abertura (aparelho sem nada salvo): oferta do tutorial; "Agora não" leva ao menu
  await expect(jogo.locator('#tutNo')).toBeVisible();
  await jogo.click('#tutNo');
  await expect(jogo.locator('#overlay .version')).toContainText(`Versão ${versaoJs()}`);
  // sem aviso de "Nova versão" (o version.json servido bate com o código)
  await jogo.waitForTimeout(0);
  await expect(jogo.locator('#updateBar')).toHaveCount(0);
});

test('Nova partida pelo menu (clique de verdade) começa no Normal', async ({ jogo }) => {
  await jogo.click('#tutNo');   // 1ª abertura: dispensa a oferta do tutorial
  await jogo.click('[data-panel="new"]');
  await jogo.click('.levelcard[data-level="normal"]');
  await expect(jogo.locator('#overlay')).toBeHidden();
  await expect.poll(() => jogo.evaluate(() => window.game.app.running)).toBe(true);
  expect(await jogo.evaluate(() => window.game.G.ai.level)).toBe('normal');
});

const NIVEIS = ['easy', 'normal', 'hard'];
const MAPAS = [['small', 48], ['medium', 96], ['large', 192]];
for (const nivel of NIVEIS) for (const [mapa, n] of MAPAS) {
  test(`começa partida: ${nivel}, mapa ${n}`, async ({ jogo }) => {
    await comecar(jogo, { nivel, mapa, semente: 5 });
    const r = await jogo.evaluate(async () => {
      const { findPath } = await import('/js/pathfinding.js');
      const { MAP_SIZE } = await import('/js/config.js');
      const G = window.game.G;
      const keep = G.buildings.find(b => b.type === 'keep'), camp = G.buildings.find(b => b.type === 'camp');
      return { n: MAP_SIZE, mapa: G.map.size, nivel: G.ai.level, keep: !!keep, camp: !!camp,
        caminho: !!(keep && camp && findPath(keep.x + 4, keep.y + 2, camp)),
        meus: G.units.filter(u => u.team === 0).length, deles: G.units.filter(u => u.team === 1).length };
    });
    expect(r).toEqual({ n, mapa: n, nivel, keep: true, camp: true, caminho: true, meus: 4, deles: 4 });
    await avancar(jogo, 20);   // 20 s de jogo: IA e unidades rodam sem erro
    await atualizarHud(jogo);
    await expect(jogo.locator('#top')).toBeVisible();
    await expect(jogo.locator('#pop')).toHaveText(/^\d+\/\d+$/);
    await jogo.click('#btnHome');   // seleciona a Base: os botões dela aparecem
    await expect(jogo.locator('#actions button').first()).toBeVisible();
  });
}

test('salvar e continuar devolve o estado essencial', async ({ jogo, page }) => {
  await comecar(jogo, { nivel: 'hard', mapa: 'medium', semente: 5 });
  await avancar(jogo, 90);
  const antes = await jogo.evaluate(async () => {
    const { ageOf, popUsed } = await import('/js/buildings.js');
    const G = window.game.G;
    window.game.saveGame();
    return { time: G.time, res: { ...G.res }, pop: popUsed(0), era: ageOf(0), size: G.map.size, seed: G.map.seed,
      unidades: G.units.length, predios: G.buildings.length, nivel: G.ai.level };
  });
  await page.reload();
  await abrir(page);
  await expect(page.locator('#overlay')).toContainText('Continuar');
  // clica no botão de verdade e congela a lógica no mesmo instante (o laço não roda entre as duas linhas)
  await page.evaluate(() => { document.getElementById('continue').click(); window.game.app.paused = true; });
  await expect(page.locator('#overlay')).toBeHidden();
  const depois = await page.evaluate(async () => {
    const { ageOf, popUsed } = await import('/js/buildings.js');
    const G = window.game.G;
    return { time: G.time, res: { ...G.res }, pop: popUsed(0), era: ageOf(0), size: G.map.size, seed: G.map.seed,
      unidades: G.units.length, predios: G.buildings.length, nivel: G.ai.level };
  });
  expect(depois).toEqual(antes);
});

test('Debug construções abre e troca de era sem erro', async ({ jogo }) => {
  await jogo.evaluate(() => window.game.startGame('showcase'));
  await expect(jogo.locator('#showcaseBar')).toBeVisible();
  const total = await jogo.evaluate(() => window.game.G.buildings.length);
  expect(total).toBeGreaterThan(50);
  for (const era of ['5', '3', '1']) {
    await jogo.click(`#showcaseBar [data-era="${era}"]`);
    await expect(jogo.locator(`#showcaseBar [data-era="${era}"]`)).toHaveClass(/main/);
    await jogo.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));   // desenha a era nova
  }
  expect(await jogo.evaluate(() => window.game.G.showcase && window.game.G.spectate)).toBeTruthy();
  // seção de recursos: 24 árvores (12 de mata + 12 do Deserto, +16 sob as 4 Serrarias), 16 jazidas (+4 de ouro e 4 de pedra sob as Minas), 8 frutas, 1 toco, todos com rótulo
  await jogo.click('#showcaseBar [data-ir="rec"]');
  await jogo.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const rec = await jogo.evaluate(() => { const G = window.game.G, n = t => G.resources.filter(r => r.type === t).length;
    return { tree: n('tree'), gold: n('gold'), stone: n('stone'), berry: n('berry'), stumps: G.stumps.length, rot: G.showcaseLabels.length }; });
  expect(rec).toEqual({ tree: 40, gold: 12, stone: 12, berry: 8, stumps: 1, rot: 111 });   // 52 + 1 dos Designs antigos + 6 das Galés + 42 da caça + 4 dos navios de cerco + 6 dos Transportes
  await jogo.click('#showcaseBar [data-ir="ant"]');
  await jogo.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  expect(await jogo.evaluate(() => window.game.G.buildings.filter(b => b.look).map(b => [b.type, b.look, b.team]))).toEqual([['temple', 'cupola', 0], ['temple', 'cupola', 1]]);
});

test('Debug IAs roda e não mexe no save da partida normal', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await avancar(jogo, 30);
  const save = await jogo.evaluate(() => { window.game.saveGame(); return localStorage.getItem('cp_save'); });
  expect(save).toBeTruthy();
  await jogo.evaluate(() => {
    localStorage.setItem('cp_spect', JSON.stringify({ sides: [{ level: 'hard', cheats: {} }, { level: 'normal', cheats: {} }], fog: 'none' }));
    window.game.app.mapCode = 'P-J-5';
    window.game.startGame('spectate');
    window.game.app.paused = true;
  });
  await avancar(jogo, 120);
  const r = await jogo.evaluate(() => ({ spect: window.game.G.spectate, t: window.game.G.time, salvou: window.game.saveGame(),
    aldeoes: [0, 1].map(t => window.game.G.units.filter(u => u.team === t && u.type === 'villager').length) }));
  expect(r.spect).toBe(true);
  expect(r.t).toBeGreaterThanOrEqual(119.9);
  expect(r.salvou, 'Debug IAs não pode salvar').toBe(false);
  expect(r.aldeoes[0], 'IA azul treinou aldeões').toBeGreaterThan(3);
  expect(r.aldeoes[1], 'IA vermelha treinou aldeões').toBeGreaterThan(3);
  // o laço de verdade também roda um pouco (salvamento automático, pagehide)
  await jogo.evaluate(() => { window.game.app.paused = false; window.dispatchEvent(new Event('pagehide')); });
  await jogo.waitForTimeout(300);
  expect(await jogo.evaluate(() => localStorage.getItem('cp_save'))).toBe(save);
});

test('código de mapa sem caminho entre as bases: usa a semente seguinte e avisa', async ({ jogo }) => {
  // P-J-1 não tem caminho (ver tests/node/mapa.test.mjs); o jogo tenta 2, 3... e avisa
  await jogo.evaluate(() => { window.game.app.mapCode = 'P-J-1'; window.game.startGame('normal'); window.game.app.paused = true; });
  const r = await jogo.evaluate(() => ({ seed: window.game.G.map.seed, size: window.game.G.map.size, fair: window.game.G.map.fair }));
  expect(r.seed).toBeGreaterThan(1);
  expect(r).toMatchObject({ size: 48, fair: true });
  await expect(jogo.locator('#toast')).toContainText(`A semente 1 deixa as bases sem caminho; usei P-J-${r.seed}`);
});
