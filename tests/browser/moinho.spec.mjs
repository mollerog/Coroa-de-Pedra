// Moinho (v0.58.0): bônus de coleta nas Fazendas coladas, calculado na hora.
import { test, expect, comecar, avancar } from './fixtures.mjs';

// Monta, num canto livre perto da Base, um Moinho 2x2 e Fazendas nos 8 encaixes + 1 afastada
async function montar(jogo, { era = 2 } = {}) {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  return jogo.evaluate(async ({ era }) => {
    const E = await import('/js/entities.js'), U = await import('/js/units.js'), B = await import('/js/buildings.js');
    const G = window.game.G, N = G.map.size, keep = G.buildings.find(b => b.type === 'keep');
    G.age[0] = era;
    const livre = (x, y) => x >= 0 && y >= 0 && x < N && y < N && !G.blocked[y * N + x] && !G.objectAt[y * N + x] && G.tile[y * N + x] !== 1;
    let o = null;
    for (let r = 8; r < 40 && !o; r++) for (let dy = -r; dy <= r && !o; dy++) for (let dx = -r; dx <= r && !o; dx++) {
      let ok = true;
      for (let y = 0; y < 6 && ok; y++) for (let x = 0; x < 6 && ok; x++) ok = livre(keep.x + dx + x, keep.y + dy + y);
      if (ok) o = [keep.x + dx, keep.y + dy];
    }
    if (!o) throw new Error('sem espaço');
    const [ox, oy] = o, mill = E.addBuilding('mill', ox + 2, oy + 2, 0, 1);
    const farms = [];
    for (const [dx, dy] of [[-2, -2], [0, -2], [2, -2], [-2, 0], [2, 0], [-2, 2], [0, 2], [2, 2]]) farms.push(E.addBuilding('farm', ox + 2 + dx, oy + 2 + dy, 0, 1));
    let fo = null;   // uma Fazenda longe do Moinho (não encosta)
    for (let y = 0; y < N - 2 && !fo; y++) for (let x = 0; x < N - 2 && !fo; x++)
      if (Math.max(Math.abs(x - ox), Math.abs(y - oy)) > 8 && [0, 1].every(j => [0, 1].every(i => livre(x + i, y + j)))) fo = [x, y];
    const far = E.addBuilding('farm', fo[0], fo[1], 0, 1);
    window.__m = { mill, farms, far, U, E, B };
    return { mx: mill.x, my: mill.y };
  }, { era });
}
const vel = (jogo, i) => jogo.evaluate(i => { const { U, farms, far } = window.__m; return U.gatherSpeed({ team: 0 }, i === 'far' ? far : farms[i], {}); }, i);

test('Moinho: cada Fazenda encostada (inclusive na diagonal) colhe 15% mais rápido, até 8', async ({ jogo }) => {
  await montar(jogo);
  expect(await jogo.evaluate(() => window.__m.U.millFarms(window.__m.mill).length)).toBe(8);
  for (let i = 0; i < 8; i++) expect(await vel(jogo, i)).toBeCloseTo(1.15, 5);
  expect(await vel(jogo, 'far')).toBe(1);
});

test('Moinho: níveis Mó de pedra (30%) e Moinho de vento (40%)', async ({ jogo }) => {
  await montar(jogo);
  await jogo.evaluate(() => { window.game.G.cityTech[0].millstone = true; });
  expect(await vel(jogo, 0)).toBeCloseTo(1.3, 5);
  await jogo.evaluate(() => { window.game.G.cityTech[0].windmill = true; });
  expect(await vel(jogo, 0)).toBeCloseTo(1.4, 5);
  expect(await vel(jogo, 'far')).toBe(1);
});

test('Moinho: em obra, inimigo, derrubado e refeito não repetem nem acumulam bônus', async ({ jogo }) => {
  await montar(jogo);
  // em obra: nada
  await jogo.evaluate(() => { window.__m.mill.progress = 0.5; });
  expect(await vel(jogo, 0)).toBe(1);
  // pronto: 15%
  await jogo.evaluate(() => { window.__m.mill.progress = 1; });
  expect(await vel(jogo, 0)).toBeCloseTo(1.15, 5);
  // derrubado: perde; refeito: volta a 15% (não 32%)
  await jogo.evaluate(() => window.__m.E.kill(window.__m.mill));
  expect(await vel(jogo, 0)).toBe(1);
  await jogo.evaluate(() => { const { E, farms } = window.__m; window.__m.mill = E.addBuilding('mill', farms[0].x + 2, farms[0].y + 2, 0, 1); });
  expect(await vel(jogo, 0)).toBeCloseTo(1.15, 5);
  // Moinho do outro time colado numa Fazenda minha não ajuda
  await jogo.evaluate(() => { window.__m.E.kill(window.__m.mill); window.__m.mill = window.__m.E.addBuilding('mill', window.__m.farms[0].x + 2, window.__m.farms[0].y + 2, 1, 1); });
  expect(await vel(jogo, 0)).toBe(1);
});

test('Moinho: pesquisas só no Moinho, e o painel mostra as Fazendas ligadas', async ({ jogo }) => {
  await montar(jogo, { era: 3 });
  const r = await jogo.evaluate(async () => {
    const { B, mill } = window.__m, G = window.game.G;
    G.res.wood = 999; G.res.gold = 999;
    return { noMoinho: B.cityAt(mill, 'millstone'), naBase: B.cityAt(G.buildings.find(b => b.type === 'keep'), 'millstone'), nivel2: !!B.startCity(mill, 'millstone'), vento: !!B.startCity(mill, 'windmill') };
  });
  expect(r).toEqual({ noMoinho: true, naBase: false, nivel2: true, vento: false });   // vento exige a Mó de pedra
  await jogo.evaluate(() => { const G = window.game.G; G.selection = [window.__m.mill]; });
  await jogo.evaluate(async () => { const ui = await import('/js/ui.js'); ui.refreshActions(); ui.updateUI(); });
  await expect(jogo.locator('#info, #selInfo, #panel').first()).toContainText(/8 de 8/);
});

test('Moinho: a IA Normal constrói o Moinho e cola Fazendas nele', async ({ jogo }) => {
  // Em ~4% das partidas nenhum lote livre encosta em duas Fazendas e a IA fica sem Moinho (já era assim antes da caça); a semente 12 tem lote
  await comecar(jogo, { nivel: 'normal', semente: 12 });
  await jogo.evaluate(async () => { const G = window.game.G; G.age[1] = 2; G.ai.res.wood = 900; G.ai.res.food = 900; G.buildings.filter(b => b.team === 0).forEach(b => { b.hp = b.maxHp = 1e7; }); });   // a Base do jogador não cai antes do Moinho (o ataque da IA muda de hora com a postura)
  await avancar(jogo, 420);
  const n = await jogo.evaluate(() => {
    const m = window.game.G.buildings.find(b => b.type === 'mill' && b.team === 1);
    return m ? window.__tt = window.game.G.buildings.filter(f => f.type === 'farm' && f.team === 1 && f.x <= m.x + 2 && m.x <= f.x + 2 && f.y <= m.y + 2 && m.y <= f.y + 2).length : -1;
  });
  expect(n).toBeGreaterThanOrEqual(1);
});

test('Moinho: desenha em todas as eras e níveis sem erro (Debug construções)', async ({ jogo }) => {
  await jogo.evaluate(() => window.game.startGame('showcase'));
  await expect(jogo.locator('#showcaseBar')).toBeVisible();
  for (const era of [1, 2, 3, 4, 5]) {
    await jogo.click(`#showcaseBar [data-era="${era}"]`);
    expect(await jogo.evaluate(() => window.game.G.buildings.some(b => b.type === 'mill'))).toBe(true);
  }
});
