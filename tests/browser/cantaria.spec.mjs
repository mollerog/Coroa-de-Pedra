// Oficina de cantaria (v0.58.0): Alvenaria reforçada (vida de pedra) e Argamassa rápida.
import { test, expect, comecar, avancar } from './fixtures.mjs';

const ACHAR_LIVRE = `(w, h, longe = 0) => {
  const G = window.game.G, N = G.map.size, keep = G.buildings.find(b => b.type === 'keep');
  const livre = (x, y) => x >= 0 && y >= 0 && x < N && y < N && !G.blocked[y * N + x] && !G.objectAt[y * N + x]
    && !G.units.some(u => Math.floor(u.x) === x && Math.floor(u.y) === y);
  for (let r = 6 + longe; r < 40; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const ox = keep.x + dx, oy = keep.y + dy; let ok = true;
    for (let y = oy; y < oy + h && ok; y++) for (let x = ox; x < ox + w && ok; x++) ok = livre(x, y);
    if (ok) return [ox, oy];
  }
  throw new Error('sem espaço livre');
}`;

test('Alvenaria reforçada: vida máxima de pedra sobe, também do que já existe; Base fica igual', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async ACHAR => {
    const E = await import('/js/entities.js'), B = await import('/js/buildings.js');
    const G = window.game.G, achar = eval(ACHAR);
    const [x, y] = achar(8, 4, 4);
    G.age[0] = 5; Object.assign(G.res, { wood: 5000, stone: 5000, gold: 5000, food: 5000 });
    const muro = E.addBuilding('wall', x, y, 0, 1), porta = E.addBuilding('stonegate', x + 1, y, 0, 1);
    const torre = E.addBuilding('tower', x + 2, y, 0, 1), balista = E.addBuilding('stonetower', x + 3, y, 0, 1);
    const fundacao = E.addBuilding('wall', x + 4, y, 0, 0.5);
    const madeira = E.addBuilding('palisade', x + 5, y, 0, 1);
    muro.hp = 350;   // metade da vida: a vida perdida continua perdida
    const keep = G.buildings.find(b => b.type === 'keep'), keepMax = keep.maxHp;
    const antes = [muro, porta, torre, balista].map(b => b.maxHp);
    const fundHp = fundacao.hp;
    const ofi = E.addBuilding('masonry', x, y + 2, 0, 1);
    const ok1 = B.startResearch(ofi, 'masonry');
    for (let t = 0; t < 40; t += 0.1) window.game.updateGame(0.1);
    const nivel1 = G.tech[0].masonry;
    const novo = E.addBuilding('wall', x + 6, y, 0, 1);
    return { ok1, nivel1, antes, depois: [muro, porta, torre, balista].map(b => b.maxHp), muroHp: muro.hp, novo: novo.maxHp, madeira: madeira.maxHp,
      keepIgual: keep.maxHp === keepMax, fundProp: fundacao.hp / fundacao.maxHp, fundAntes: fundHp / 700, inimigo: E.addBuilding('wall', x + 7, y, 1, 1).maxHp };
  }, ACHAR_LIVRE);
  expect(r.ok1).toBe(true);
  expect(r.nivel1).toBe(1);
  expect(r.antes).toEqual([700, 1000, 450, 1100]);
  expect(r.depois).toEqual([805, 1150, 518, 1265]);
  expect(r.muroHp, 'ganha a diferença, a vida perdida continua perdida').toBe(350 + 105);
  expect(r.novo, 'peça nova já nasce reforçada').toBe(805);
  expect(r.madeira, 'madeira não é alvenaria').toBe(150);
  expect(r.keepIgual, 'a Base fica de fora').toBe(true);
  expect(r.fundProp, 'obra mantém a proporção de vida').toBeCloseTo(r.fundAntes, 5);
  expect(r.inimigo, 'só vale para o time que pesquisou').toBe(700);
});

test('Alvenaria reforçada: exige a era de cada nível', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async ACHAR => {
    const E = await import('/js/entities.js'), B = await import('/js/buildings.js');
    const G = window.game.G, achar = eval(ACHAR);
    const [x, y] = achar(2, 2, 4);
    Object.assign(G.res, { wood: 5000, stone: 5000, gold: 5000, food: 5000 });
    const ofi = E.addBuilding('masonry', x, y, 0, 1);
    G.age[0] = 2; const era2 = B.startResearch(ofi, 'masonry');
    G.age[0] = 3; const era3 = B.startResearch(ofi, 'masonry');
    for (let t = 0; t < 40; t += 0.1) window.game.updateGame(0.1);
    const nivel2naEra3 = B.startResearch(ofi, 'masonry');
    G.age[0] = 4; const nivel2naEra4 = B.startResearch(ofi, 'masonry');
    return { era2, era3, nivel2naEra3, nivel2naEra4 };
  }, ACHAR_LIVRE);
  expect(r).toEqual({ era2: false, era3: true, nivel2naEra3: false, nivel2naEra4: true });
});

test('Argamassa rápida: obra e conserto 50% mais rápidos só nas estruturas de pedra, uma pesquisa por vez', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async ACHAR => {
    const E = await import('/js/entities.js'), B = await import('/js/buildings.js'), S = await import('/js/state.js');
    const G = window.game.G, achar = eval(ACHAR);
    const [x, y] = achar(4, 4, 4);
    G.age[0] = 4; Object.assign(G.res, { wood: 5000, stone: 5000, gold: 5000, food: 5000 });
    const ofi = E.addBuilding('masonry', x, y, 0, 1);
    const muro = E.addBuilding('wall', x + 2, y, 0, 1), casa = E.addBuilding('house', x + 2, y + 2, 0, 1);
    const antes = [S.stoneSpeed(muro), S.stoneSpeed(casa)];
    const ok = B.startCity(ofi, 'mortar');
    const emParalelo = B.startResearch(ofi, 'masonry');   // a oficina faz uma pesquisa por vez
    for (let t = 0; t < 41; t += 0.1) window.game.updateGame(0.1);
    return { antes, ok, emParalelo, depois: [S.stoneSpeed(muro), S.stoneSpeed(casa)], fez: S.cityOn(0, 'mortar') };
  }, ACHAR_LIVRE);
  expect(r.antes).toEqual([1, 1]);
  expect(r.ok).toBe(true);
  expect(r.emParalelo).toBe(false);
  expect(r.fez).toBe(true);
  expect(r.depois).toEqual([1.5, 1]);
});

test('Oficina de cantaria: limite de 1, entra na aba Militar e o save guarda os níveis', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async ACHAR => {
    const E = await import('/js/entities.js'), B = await import('/js/buildings.js'), C = await import('/js/config.js'), V = await import('/js/save.js');
    const G = window.game.G, achar = eval(ACHAR);
    const [x, y] = achar(2, 2, 4);
    const antes = B.overMax(0, 'masonry');
    E.addBuilding('masonry', x, y, 0, 1);
    G.tech[0].masonry = 2;
    window.game.saveGame();
    const dados = JSON.parse(localStorage.getItem('cp_save'));
    const velho = { ...dados, tech: dados.tech.map(({ masonry, ...t }) => t) };   // save de antes da Oficina
    localStorage.setItem('cp_save', JSON.stringify(velho));
    const carregou = V.loadGame();
    return { antes, depois: B.overMax(0, 'masonry'), aba: C.BUILD_TABS.mil.items.includes('masonry'), carregou, tecVelho: window.game.G.tech[0].masonry, tecSalvo: dados.tech[0].masonry };
  }, ACHAR_LIVRE);
  expect(r).toMatchObject({ antes: false, depois: true, aba: true, carregou: true, tecVelho: 0, tecSalvo: 2 });
});
