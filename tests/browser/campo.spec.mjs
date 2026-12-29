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
  expect(r.c).toEqual(['archer', 'skirmisher', 'crossbow', 'arquebus']);
  expect(r.e).toEqual(['cavalry', 'horsearcher', 'lancer']);
  expect(r).toMatchObject({ age: 2, cost: { wood: 150 }, size: 3, aba: ['barracks', 'archery', 'stable'], longbow: 'archery', drill: 'barracks' });
  expect(r.sw).toMatchObject({ age: 3, melee: true, bonus: { archer: 8, skirmisher: 8, crossbow: 8, arquebus: 8 } });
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
  expect(r.idsQ).toEqual(['train:soldier', 'train:swordsman', 'train:maceman']);
  expect(r.idsC).toEqual(['train:archer', 'train:skirmisher', 'train:crossbow']);   // Arcabuzeiro (Era V) só aparece na Era IV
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

test('Escaramuçador: sem ouro, bom só contra quem atira; Lanceiro também não gasta ouro', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const C = await import('/js/config.js'), E = await import('/js/entities.js'), A = await import('/js/combat.js'), B = await import('/js/buildings.js'), G = window.game.G;
    const k = G.buildings.find(b => b.team === 0 && b.type === 'keep'), por = (t, team) => E.addUnit(t, k.x - 2, k.y + 6, team), e = por('skirmisher', 0);
    const dano = Object.fromEntries(['archer', 'crossbow', 'arquebus', 'horsearcher', 'soldier', 'cavalry', 'warden', 'villager'].map(t => [t, A.attackOf(e, por(t, 1))]));
    G.age[0] = 2; Object.assign(G.res, { food: 200, wood: 200, gold: 0 });
    const c = E.addBuilding('archery', k.x + 6, k.y + 5, 0, 2), q = E.addBuilding('barracks', k.x + 6, k.y, 0, 2);
    const fila = [B.queueUnit(c, 'skirmisher'), B.queueUnit(q, 'soldier')];
    return { dano, fila, res: { ...G.res }, custos: [C.UNITS.skirmisher.cost, C.UNITS.soldier.cost] };
  });
  expect(r.dano).toEqual({ archer: 7, crossbow: 7, arquebus: 7, horsearcher: 6, soldier: 3, cavalry: 3, warden: 3, villager: 3 });
  expect(r.fila).toEqual([true, true]);
  expect(r.custos).toEqual([{ food: 25, wood: 35 }, { food: 60, wood: 20 }]);
  expect(r.res).toMatchObject({ food: 115, wood: 145, gold: 0 });
});

test('IA responde a muitos arqueiros com Escaramuçador na Era II; sem arqueiros, não faz nenhum', async ({ jogo }) => {
  const conta = async comArqueiros => {
    await comecar(jogo, { nivel: 'hard', semente: 5 });
    return jogo.evaluate(async com => {
      const E = await import('/js/entities.js'), C = await import('/js/config.js'), G = window.game.G, camp = G.buildings.find(b => b.type === 'camp');
      C.DIFFICULTY.hard.counter = 1; C.DIFFICULTY.hard.maxAge = 2; G.age[1] = 2;
      for (const [t, dx, dy] of [['barracks', -5, 0], ['archery', -5, 5]]) E.addBuilding(t, camp.x + dx, camp.y + dy, 1, 2);
      for (let i = 0; i < 6; i++) E.addUnit('villager', camp.x - 1, camp.y - 1, 1);
      let n = 0; const vistos = new Set();
      for (let i = 0; i < 1500; i++) {
        Object.assign(G.ai.res, { food: 900, wood: 900, gold: 300 });
        if (com && i % 100 === 0) { const l = G.units.filter(u => u.team === 0 && u.type === 'archer'); for (let j = l.length; j < 6; j++) { const u = E.addUnit('archer', camp.x - 7, camp.y - 6 + j * 0.5, 0); u.stance = 'none'; } }
        window.game.updateGame(0.1);
        for (const u of G.units) if (u.team === 1 && u.type === 'skirmisher' && !vistos.has(u.id)) { vistos.add(u.id); n++; }
      }
      return n;
    }, comArqueiros);
  };
  expect(await conta(true)).toBeGreaterThanOrEqual(2);
  expect(await conta(false)).toBe(0);
});
