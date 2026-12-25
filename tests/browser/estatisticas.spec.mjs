// Estatísticas de fim de partida (js/stats.js)
import { test, expect, comecar, avancar } from './fixtures.mjs';

const montar = async (jogo, won) => jogo.evaluate(async won => {
  const E = await import('/js/entities.js'), C = await import('/js/combat.js');
  const G = window.game.G, meu = won ? 1 : 0;
  const perde = G.units.find(u => u.team === meu), ganha = { team: 1 - meu, kind: 'u', type: 'soldier', dead: true };
  for (let i = 0; i < 9; i++) C.damage(E.addUnit('villager', perde.x, perde.y, meu), 999, ganha);
  C.damage(E.addUnit('soldier', perde.x, perde.y, meu), 999, { team: 2, kind: 'a', dead: true });
  C.damage(G.buildings.find(b => b.type === (won ? 'camp' : 'keep')), 99999, ganha);
}, won);

test('anota exército, colheita, perdas e eras; abrigado conta; vai no save', async ({ jogo }) => {
  await comecar(jogo);
  await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), U = await import('/js/units.js'), G = window.game.G;
    const k = G.buildings.find(b => b.type === 'keep'), fruta = G.resources.find(r => r.type === 'berry');
    for (let i = 0; i < 4; i++) E.addUnit('soldier', k.x - 1, k.y - 1, 0);
    k.shelter = [G.units.pop()]; k.shelter[0].dead = true;   // um Lanceiro abrigado
    for (const u of G.units.filter(u => u.team === 0 && u.type === 'villager')) U.startGather(u, fruta);
  });
  await avancar(jogo, 60);
  await jogo.evaluate(() => { window.game.G.age[0] = 2; });
  await avancar(jogo, 1);
  const r = await jogo.evaluate(async () => {
    const S = await import('/js/save.js'), G = window.game.G;
    const antes = JSON.stringify(G.stats);
    S.saveGame(); S.loadGame();
    return { antes, depois: JSON.stringify(window.game.G.stats), st: JSON.parse(antes) };
  });
  expect(r.depois).toBe(r.antes);
  expect(r.st.s.length).toBe(7);
  expect(r.st.s[0][0]).toBe(320);   // 4 × (60 + 20)
  expect(r.st.got[0]).toBeGreaterThan(0);
  expect(r.st.eras[0].map(e => e[0])).toEqual([1, 2]);
});

// Sensível ao sorteio: a tabela conta perdas para animais, que dependem da semente
test.describe(() => {
  test.use({ semente: 3 });
  test('derrota: fatos, gráficos e tabela; Jogar de novo e Opções funcionam', async ({ jogo }) => {
    await comecar(jogo);
    await avancar(jogo, 40);
    await montar(jogo, false);
    const o = jogo.locator('#overlayContent');
    await expect(o).toContainText('Derrota');
    await expect(o).toContainText('Você perdeu 9 aldeões; ele, nenhum');
    await expect(o.locator('polyline')).toHaveCount(4);
    await expect(o.locator('.nums')).toContainText(/Tropas perdidas\s*1\s*0/);
    await expect(o.locator('.nums')).toContainText(/animais e bandidos\s*1\s*0/);
    await expect(o.locator('.nums')).toContainText(/Prédios perdidos\s*1\s*0/);
    await o.locator('[data-panel="new"]').click();
    await expect(jogo.locator('#overlay')).toContainText('Nova partida');
    await expect(o).not.toHaveClass(/endgame/);
  });
});

test('vitória no celular em pé e deitado: botões na tela e sem rolagem de lado', async ({ jogo }) => {
  await comecar(jogo);
  await avancar(jogo, 15);
  await montar(jogo, true);
  await expect(jogo.locator('#overlayContent')).toContainText('Ele perdeu 9 aldeões');
  for (const [width, height] of [[360, 640], [844, 390]]) {
    await jogo.setViewportSize({ width, height });
    const m = await jogo.evaluate(() => { const s = document.querySelector('.endscroll'), b = document.querySelector('.endbtns').getBoundingClientRect(); return [s.scrollWidth - s.clientWidth, b.bottom, b.right]; });
    expect(m[0]).toBeLessThanOrEqual(0); expect(m[1]).toBeLessThanOrEqual(height); expect(m[2]).toBeLessThanOrEqual(width);
  }
});

test('save de antes das estatísticas: conta a partir do carregamento', async ({ jogo }) => {
  await comecar(jogo);
  await avancar(jogo, 30);
  await jogo.evaluate(async () => {
    const S = await import('/js/save.js'); S.saveGame();
    const d = JSON.parse(localStorage.getItem('cp_save')); delete d.stats; d.age = [3, 3]; localStorage.setItem('cp_save', JSON.stringify(d)); S.loadGame();
  });
  await avancar(jogo, 20);
  await montar(jogo, false);
  await expect(jogo.locator('#overlayContent')).toContainText('Conta a partir de 0:30');
  await expect(jogo.locator('#overlayContent')).not.toContainText('chegou à');
});
