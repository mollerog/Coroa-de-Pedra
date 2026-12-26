// Serraria e upgrades da Mina (v0.59.0): lote de 4 árvores, madeira ×3 uma vez, velocidade, +25% por nível, IA e desenho.
import { test, expect, comecar, avancar } from './fixtures.mjs';

// Acha, perto da Base, quadrados 2x2 de árvores vivas (devolve os dois mais perto) e põe o necessário em window.__s
async function montar(jogo, { era = 2 } = {}) {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  return jogo.evaluate(async ({ era }) => {
    const E = await import('/js/entities.js'), U = await import('/js/units.js'), B = await import('/js/buildings.js');
    const G = window.game.G, N = G.map.size, keep = G.buildings.find(b => b.type === 'keep');
    G.age[0] = era;
    const tree = (x, y) => { const o = x >= 0 && y >= 0 && x < N && y < N && G.objectAt[y * N + x]; return o && o.kind === 'r' && o.type === 'tree' ? o : null; };
    const quadrados = [];
    for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++)
      if (tree(x, y) && tree(x + 1, y) && tree(x, y + 1) && tree(x + 1, y + 1)) quadrados.push([x, y, Math.hypot(x - keep.x, y - keep.y)]);
    quadrados.sort((a, b) => a[2] - b[2]);
    // dois quadrados que não dividem árvore
    const q1 = quadrados[0], q2 = quadrados.find(q => Math.abs(q[0] - q1[0]) > 2 || Math.abs(q[1] - q1[1]) > 2);
    window.__s = { E, U, B, q1, q2 };
    return { n: quadrados.length, q1, q2 };
  }, { era });
}

test('Serraria: só vale em cima de 4 árvores vivas em quadrado, e uma só por árvore', async ({ jogo }) => {
  const { n, q1 } = await montar(jogo);
  expect(n).toBeGreaterThan(0);
  const r = await jogo.evaluate(() => {
    const { B, E, q1 } = window.__s, G = window.game.G, [x, y] = q1, ev = (a, b) => B.placeProblem('sawmill', a, b, 0);
    G.fog.seen && G.fog.seen.fill(1);   // lote já explorado
    const ok = ev(x, y);
    const meio = ev(x + 1, y);   // desencontrado: pelo menos uma casa sem árvore ou com árvore de outro quadrado
    const sb = E.addBuilding('sawmill', x, y, 0, 1);
    return { ok, depois: ev(x, y), ids: sb.treeIds.length, marcadas: G.resources.filter(r => r.sawId === sb.id).length, livre: ev(0, 0), meioDif: meio !== undefined };
  });
  expect(r.ok).toBe('');
  expect(r.depois).toMatch(/já tem serraria/);
  expect(r.ids).toBe(4); expect(r.marcadas).toBe(4);
  expect(r.livre).toMatch(/4 árvores/);
});

test('Serraria: as 4 árvores passam de 100 para 300 uma vez só, mesmo derrubando e refazendo', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, U, q1 } = window.__s, G = window.game.G, [x, y] = q1;
    const arv = () => G.resources.filter(r => r.type === 'tree' && r.x >= x && r.x < x + 2 && r.y >= y && r.y < y + 2);
    const antes = arv().map(r => r.amount);
    const sb = E.addBuilding('sawmill', x, y, 0, 0.99);   // obra quase pronta: ainda 100
    const obra = arv().map(r => r.amount);
    return { antes, obra, id: sb.id };
  });
  expect(r.antes).toEqual([100, 100, 100, 100]); expect(r.obra).toEqual([100, 100, 100, 100]);
  // termina a obra por um aldeão: usa o fluxo real
  const depois = await jogo.evaluate(async () => {
    const { E, U, q1 } = window.__s, G = window.game.G, [x, y] = q1;
    const arv = () => G.resources.filter(r => r.type === 'tree' && r.x >= x && r.x < x + 2 && r.y >= y && r.y < y + 2);
    const sb = G.buildings.find(b => b.type === 'sawmill');
    sb.progress = 0.99; sb.hp = 10;
    const v = E.addUnit('villager', x - 1.5, y + 0.5, 0); U.startBuild(v, sb);
    for (let i = 0; i < 400 && sb.progress < 1; i++) window.game.updateGame(0.1);
    const a = arv().map(r => r.amount);
    E.kill(sb);
    const novo = E.addBuilding('sawmill', x, y, 0, 0); novo.progress = 0.99;
    const v2 = E.addUnit('villager', x - 1.5, y + 1.5, 0); U.startBuild(v2, novo);
    for (let i = 0; i < 400 && novo.progress < 1; i++) window.game.updateGame(0.1);
    return { a, b: arv().map(r => r.amount), prog: novo.progress };
  });
  expect(depois.a).toEqual([300, 300, 300, 300]);
  expect(depois.b).toEqual([300, 300, 300, 300]);
});

test('Serraria: velocidade por nível só para o dono, +25% do que resta uma vez por nível', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, U, q1 } = window.__s, G = window.game.G, [x, y] = q1;
    const sb = E.addBuilding('sawmill', x, y, 0, 1);
    const t = G.resources.find(r => r.sawId === sb.id);
    t.amount = 300;
    const v = k => U.gatherSpeed({ team: 0 }, t, {});
    const out = { n1: v(), inim: U.gatherSpeed({ team: 1 }, t, {}) };
    G.cityTech[0].pitsaw = true; U.applyTiers(0); U.applyTiers(0);
    out.n2 = v(); out.a2 = t.amount;
    G.cityTech[0].hydrosaw = true; U.applyTiers(0); U.applyTiers(0);
    out.n3 = v(); out.a3 = t.amount;
    sb.progress = 0.5; out.obra = v();
    return out;
  });
  expect(r.n1).toBe(1); expect(r.inim).toBe(1);
  expect(r.n2).toBeCloseTo(1.15, 5); expect(r.a2).toBe(375);
  expect(r.n3).toBeCloseTo(1.30, 5); expect(r.a3).toBe(469);   // 375 × 1,25 = 468,75
  expect(r.obra).toBe(1);   // Serraria em obra não ajuda
});

test('Serraria: fecha quando as 4 árvores acabam e as pesquisas só aparecem nela', async ({ jogo }) => {
  await montar(jogo, { era: 3 });
  const r = await jogo.evaluate(async () => {
    const { E, B, q1 } = window.__s, G = window.game.G, [x, y] = q1;
    const sb = E.addBuilding('sawmill', x, y, 0, 1);
    G.res.wood = 999; G.res.gold = 999;
    const out = { naSerraria: B.cityAt(sb, 'pitsaw'), naBase: B.cityAt(G.buildings.find(b => b.type === 'keep'), 'pitsaw'), hidr: !!B.startCity(sb, 'hydrosaw') };   // exige a anterior
    G.selection = [sb];
    const ui = await import('/js/ui.js'); ui.refreshActions(); ui.updateUI();
    out.botao = !!document.querySelector('[data-id="city:pitsaw"], #actions [data-act="city:pitsaw"]') || document.body.innerHTML.includes('city:pitsaw');
    out.inicia = !!B.startCity(sb, 'pitsaw');
    for (const id of [...sb.treeIds]) { const t = G.resources.find(r => r.id === id); if (t) E.removeResource(t); }
    out.viva = G.buildings.includes(sb);
    return out;
  });
  expect(r.naSerraria).toBe(true); expect(r.naBase).toBe(false); expect(r.hidr).toBe(false);
  expect(r.botao).toBe(true);   // o botão da pesquisa aparece no painel (vale para Moinho e Mina também)
  expect(r.inicia).toBe(true);
  expect(r.viva).toBe(false);
});

test('Mina: Galerias e Veio rico dão +25% do que resta (uma vez) e velocidade 40% / 55%', async ({ jogo }) => {
  await montar(jogo, { era: 3 });
  const r = await jogo.evaluate(async () => {
    const { E, U, B } = window.__s, G = window.game.G, keep = G.buildings.find(b => b.type === 'keep');
    const ouro = G.resources.find(r => r.type === 'gold');
    const mina = E.addBuilding('mine', ouro.x, ouro.y, 0, 1);
    ouro.amount = 400;
    const v = () => U.gatherSpeed({ team: 0 }, ouro, {});
    const out = { n1: v() };
    G.res.wood = 999; G.res.gold = 999;
    out.naMina = B.cityAt(mina, 'galleries'); out.veioSem = !!B.startCity(mina, 'richvein');
    G.cityTech[0].galleries = true; U.applyTiers(0); U.applyTiers(0);
    out.n2 = v(); out.a2 = ouro.amount;
    G.cityTech[0].richvein = true; U.applyTiers(0);
    out.n3 = v(); out.a3 = ouro.amount;
    E.kill(mina);
    const nova = E.addBuilding('mine', ouro.x, ouro.y, 0, 1); U.applyTiers(0);
    out.refeita = ouro.amount;   // não repete
    return out;
  });
  expect(r.n1).toBeCloseTo(1.25, 5);
  expect(r.naMina).toBe(true); expect(r.veioSem).toBe(false);
  expect(r.n2).toBeCloseTo(1.40, 5); expect(r.a2).toBe(500);
  expect(r.n3).toBeCloseTo(1.55, 5); expect(r.a3).toBe(625);
  expect(r.refeita).toBe(625);
});

test('Serraria: a IA Normal constrói a Serraria', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await jogo.evaluate(() => { const G = window.game.G; G.age[1] = 2; G.ai.res.wood = 900; G.ai.res.food = 900; G.buildings.find(b => b.type === 'keep').hp = 1e6; });   // Base de aço: sem isso a IA pode vencer antes dos 420 s
  await avancar(jogo, 480);   // com a cerca bloqueando a Fazenda a IA junta um pouco mais devagar (424 s na semente 5)
  expect(await jogo.evaluate(() => window.game.G.buildings.some(b => b.type === 'sawmill' && b.team === 1))).toBe(true);
});

test('Serraria: desenha em todas as eras e níveis sem erro (Debug vitrine)', async ({ jogo }) => {
  await jogo.evaluate(() => window.game.startGame('showcase'));
  await expect(jogo.locator('#showcaseBar')).toBeVisible();
  for (const era of [1, 2, 3, 4, 5]) {
    await jogo.click(`#showcaseBar [data-era="${era}"]`);
    expect(await jogo.evaluate(() => window.game.G.buildings.some(b => b.type === 'sawmill'))).toBe(true);
  }
  await jogo.click('#showcaseBar [data-op="pesquisas"], #showcaseBar button:has-text("Pesquisas")');
});
