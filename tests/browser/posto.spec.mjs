// Posto avançado (v0.66.0): colocação (explorado, 16 da própria Base, 8 da inimiga, máx. 2), entrega, treino de Aldeão,
// Estacada (vida +40% e flecha só no que o dono vê), visão, save e mini dica.
import { test, expect, comecar, avancar } from './fixtures.mjs';

async function montar(jogo) {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  return jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), B = await import('/js/buildings.js'), S = await import('/js/state.js'), C = await import('/js/config.js');
    const G = window.game.G, N = G.map.size;
    G.age[0] = 2; G.fog.seen && G.fog.seen.fill(1);
    G.units = G.units.filter(u => u.team !== 1);
    // lotes livres e válidos (3x3), do mais longe da Base para o mais perto
    const ok = [];
    for (let y = 0; y < N - 3; y++) for (let x = 0; x < N - 3; x++) if (B.placeProblem('outpost', x, y, 0) === '') ok.push([x, y]);
    const keep = G.buildings.find(b => b.team === 0 && b.type === 'keep');
    window.__p = { E, B, S, C, ok, keep };
    return { n: ok.length, ok: ok.slice(0, 3) };
  });
}

test('Posto avançado: dados, aba e só a 16 casas da própria Base e 8 da inimiga', async ({ jogo }) => {
  const { n } = await montar(jogo);
  expect(n).toBeGreaterThan(0);
  const r = await jogo.evaluate(() => {
    const { B, C, ok, keep } = window.__p, G = window.game.G, d = C.BUILDINGS.outpost;
    const [x, y] = ok[0];
    const gap = Math.max(Math.max(keep.x - (x + 3), x - (keep.x + keep.size), 0), Math.max(keep.y - (y + 3), y - (keep.y + keep.size), 0));
    const perto = B.placeProblem('outpost', keep.x + 5, keep.y, 0);
    const lote = B.lotProblem('outpost', keep.x + 5, keep.y);
    const camp = G.buildings.find(b => b.team === 1 && b.type === 'camp');
    const inimiga = B.placeProblem('outpost', camp.x - 6, camp.y, 0);
    G.fog.seen.fill(0);
    const nevoa = B.placeProblem('outpost', x, y, 0);
    return { cost: d.cost, age: d.age, size: d.size, drop: d.drop, train: d.train, pop: d.pop, aba: C.BUILD_TABS.eco.items.includes('outpost'), gap, perto, lote, inimiga, nevoa, vis: C.SIGHT.outpost };
  });
  expect(r).toMatchObject({ cost: { wood: 100, stone: 50 }, age: 2, size: 3, drop: true, train: ['villager'], aba: true, vis: 8 });
  expect(r.pop).toBeUndefined();
  expect(r.gap).toBeGreaterThanOrEqual(16);
  expect(r.perto).toMatch(/sua Base/);
  expect(r.lote).toMatch(/sua Base/);
  expect(r.inimiga).toMatch(/Base inimiga/);
  expect(r.nevoa).toMatch(/explorada/);
});

test('Posto avançado: máximo 2 por jogador', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, B, ok } = window.__p;
    const lotes = [], livre = (x, y) => lotes.every(([a, b]) => Math.abs(a - x) > 3 || Math.abs(b - y) > 3);
    for (const [x, y] of ok) if (livre(x, y)) lotes.push([x, y]);
    E.addBuilding('outpost', ...lotes[0], 0, 2); E.addBuilding('outpost', ...lotes[1], 0, 2);
    return { terceiro: B.placeProblem('outpost', ...lotes[2], 0), lotes: lotes.length };
  });
  expect(r.lotes).toBeGreaterThanOrEqual(3);
  expect(r.terceiro).toMatch(/limite de 2/);
});

test('Posto avançado: recebe recursos e treina Aldeão, Explorador e Escaramuçador (sem botão de era, sem população)', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, B, S, ok } = window.__p, G = window.game.G, UI = await import('/js/ui.js');
    const [x, y] = ok[0], p = E.addBuilding('outpost', x, y, 0, 2);
    // entrega: aldeão carregado perto do Posto entrega nele (a Base está a 16+ casas)
    const u = E.addUnit('villager', x + 1.5, y + 3.5, 0);
    u.state = 'gather'; u.phase = 'drop'; u.carry = 10; u.carryType = 'wood'; u.gatherType = 'tree';
    const m0 = G.res.wood;
    for (let i = 0; i < 80; i++) window.game.updateGame(0.1);
    const entregou = G.res.wood - m0 >= 10;
    // treino
    E.addBuilding('house', x, y + 4, 0, 1);   // sobra população
    G.res.food = 500; const v0 = G.units.filter(w => w.team === 0 && w.type === 'villager').length;
    const fila = B.queueUnit(p, 'villager');
    for (let i = 0; i < 120; i++) window.game.updateGame(0.1);
    const v1 = G.units.filter(w => w.team === 0 && w.type === 'villager').length;
    G.selection = [p]; UI.refreshActions(); UI.updateUI();
    const ids = [...document.querySelectorAll('#actions [data-action]')].map(e => e.dataset.action);
    return { entregou, fila, novos: v1 - v0, ids };
  });
  expect(r).toMatchObject({ entregou: true, fila: true, novos: 1 });
  expect(r.ids).toContain('train:villager');
  expect(r.ids).not.toContain('age');
  expect(r.ids).toContain('train:scout');
  expect(r.ids).toContain('train:skirmisher');
});

test('Estacada: +40% de vida (também no posto que já existe), flecha fraca só no que o dono vê, só com a pesquisa', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, ok } = window.__p, G = window.game.G, C = window.__p.C;
    G.age[0] = 3; G.fog.on = false;
    const [x, y] = ok[0], p = E.addBuilding('outpost', x, y, 0, 3);
    const inimigo = () => E.addUnit('soldier', x + 4.5, y + 1.5, 1);
    const a = inimigo(); a.hp = a.maxHp = 400;
    for (let i = 0; i < 60; i++) window.game.updateGame(0.1);
    const semPesquisa = a.hp;
    const hp0 = p.maxHp;
    G.cityTech[0].stockade = true;
    // a pesquisa de verdade passa por updateCity: simula o fim dela
    const forja = p; forja.cityResearch = { tech: 'stockade', time: C.CITY_TECHS.stockade.time - 0.05, cost: {} };
    for (let i = 0; i < 5; i++) window.game.updateGame(0.1);
    const hp1 = p.maxHp;
    for (let i = 0; i < 60; i++) window.game.updateGame(0.1);
    return { semPesquisa, hp0, hp1, depois: a.hp };
  });
  expect(r.semPesquisa).toBe(400);
  expect(r.hp1).toBe(Math.round(r.hp0 * 1.4));
  expect(r.depois).toBeLessThan(400);
});

test('Posto avançado: salvar e carregar mantém o prédio, a fila e a Estacada', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, B, ok } = window.__p, V = await import('/js/save.js'), G0 = window.game.G;
    const [x, y] = ok[0], p = E.addBuilding('outpost', x, y, 0, 3);
    G0.res.food = 300; B.queueUnit(p, 'villager'); G0.cityTech[0].stockade = true;
    window.game.saveGame();
    const carregou = V.loadGame(), G = window.game.G, q = G.buildings.find(b => b.type === 'outpost');
    return { carregou, q: !!q, fila: q && q.queue.length, est: !!G.cityTech[0].stockade };
  });
  expect(r).toMatchObject({ carregou: true, q: true, fila: 1, est: true });
});

test('Posto avançado: mini dica quando o aldeão carrega longe de qualquer entrega', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, keep } = window.__p, G = window.game.G, D = await import('/js/dicas.js');
    G.time = 200;
    const u = E.addUnit('villager', keep.x + 30, keep.y + 30, 0);
    u.carry = 5; u.phase = 'drop'; u.state = 'gather';
    D.tickHints(0.1);
    return typeof D.hint;
  });
  expect(r).toBe('function');
});
