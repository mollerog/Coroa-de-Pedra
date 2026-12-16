// Campo de arqueiros (v0.67.0): o Quartel só treina Lanceiro e Espadachim; o Campo treina Arqueiro, Besteiro e Arcabuzeiro;
// Arco longo mora no Campo; a IA constrói e usa o Campo.
import { test, expect, comecar, avancar } from './fixtures.mjs';

test('dados: quem treina o quê, era, custo, aba e pesquisa', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const C = await import('/js/config.js');
    return { q: C.BUILDINGS.barracks.train, c: C.BUILDINGS.archery.train, e: C.BUILDINGS.stable.train, age: C.BUILDINGS.archery.age,
      cost: C.BUILDINGS.archery.cost, size: C.BUILDINGS.archery.size, aba: C.BUILD_TABS.mil.items.slice(0, 3), longbow: C.CITY_TECHS.longbow.at,
      drill: C.CITY_TECHS.drill.at, sw: C.UNITS.swordsman, xb: C.UNITS.crossbow, sight: [C.SIGHT.swordsman, C.SIGHT.crossbow] };
  });
  expect(r.q).toEqual(['soldier', 'swordsman']);
  expect(r.c).toEqual(['archer', 'crossbow', 'arquebus']);
  expect(r.e).toEqual(['cavalry', 'horsearcher', 'lancer']);
  expect(r).toMatchObject({ age: 2, cost: { wood: 150 }, size: 3, aba: ['barracks', 'archery', 'stable'], longbow: 'archery', drill: 'barracks' });
  expect(r.sw).toMatchObject({ age: 3, melee: true, bonus: { archer: 8, crossbow: 8, arquebus: 8 } });
  expect(r.xb).toMatchObject({ age: 3, rng: 5, bonus: { cavalry: 8 } });
  expect(r.sight).toEqual([6.5, 8]);
});

test('Campo treina Arqueiro e Besteiro (Era III) e o botão do Quartel não tem mais arqueiro', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), B = await import('/js/buildings.js'), UI = await import('/js/ui.js'), G = window.game.G;
    const keep = G.buildings.find(b => b.team === 0 && b.type === 'keep');
    G.age[0] = 3; G.res.food = G.res.wood = G.res.gold = 2000;
    const ids = b => { G.selection = [b]; UI.refreshActions(); UI.updateUI(); return [...document.querySelectorAll('#actions [data-action]')].map(e => e.dataset.action).filter(a => a.startsWith('train:')); };
    const q = E.addBuilding('barracks', keep.x + 6, keep.y, 0, 3), c = E.addBuilding('archery', keep.x + 6, keep.y + 5, 0, 3);
    E.addBuilding('house', keep.x - 6, keep.y, 0, 3);
    const idsQ = ids(q), idsC = ids(c);
    const ok = [B.queueUnit(c, 'archer'), B.queueUnit(c, 'crossbow'), B.queueUnit(q, 'swordsman')];
    const antes = G.units.filter(u => u.team === 0).length;
    for (let i = 0; i < 400; i++) window.game.updateGame(0.1);
    const tipos = G.units.filter(u => u.team === 0).map(u => u.type);
    return { idsQ, idsC, ok, novos: G.units.filter(u => u.team === 0).length - antes, tem: ['archer', 'crossbow', 'swordsman'].map(t => tipos.includes(t)) };
  });
  expect(r.idsQ).toEqual(['train:soldier', 'train:swordsman']);
  expect(r.idsC).toEqual(['train:archer', 'train:crossbow']);   // Arcabuzeiro (Era V) só aparece na Era IV
  expect(r.ok).toEqual([true, true, true]);
  expect(r.novos).toBe(3);
  expect(r.tem).toEqual([true, true, true]);
});

test('Besteiro dá +8 em montado e Espadachim +8 em atirador (dano de uma flechada)', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const C = await import('/js/config.js');
    const bonus = (a, d) => (C.UNITS[a].bonus?.[d.type] || 0) + (d.mounted && C.UNITS[a].bonus?.cavalry || 0);
    return { xbCav: bonus('crossbow', { type: 'lancer', mounted: true }), xbArq: bonus('crossbow', { type: 'archer' }),
      swArq: bonus('swordsman', { type: 'archer' }), swCav: bonus('swordsman', { type: 'cavalry', mounted: true }) };
  });
  expect(r).toEqual({ xbCav: 8, xbArq: 0, swArq: 8, swCav: 0 });
});

test('IA constrói o Campo de arqueiros e treina arqueiro nele', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await jogo.evaluate(() => { const G = window.game.G; G.age[1] = 2; G.ai.res.food = G.ai.res.wood = 800; G.ai.res.gold = 300; });
  await avancar(jogo, 420);
  const r = await jogo.evaluate(() => {
    const G = window.game.G, mine = G.buildings.filter(b => b.team === 1);
    return { campo: mine.filter(b => b.type === 'archery' && b.progress >= 1).length, quartel: mine.filter(b => b.type === 'barracks').length,
      arqueiros: G.units.filter(u => u.team === 1 && u.type === 'archer').length };
  });
  expect(r.quartel).toBeGreaterThanOrEqual(1);
  expect(r.campo).toBeGreaterThanOrEqual(1);
  expect(r.arqueiros).toBeGreaterThanOrEqual(1);
});
