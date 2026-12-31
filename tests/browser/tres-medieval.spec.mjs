// Três por construção no medieval: 4 unidades e 11 pesquisas com regras próprias (só o lado medieval).
import { test, expect, comecar, avancar } from './fixtures.mjs';

test('medieval: treinos a mais, pesquisas e efeitos', async ({ jogo }) => {
  await comecar(jogo, { semente: 5 });
  const r = await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), C = await import('/js/combat.js'), V = await import('/js/civ.js'), K = await import('/js/config.js'), M = await import('/js/movement.js'), P = await import('/js/poderes.js'), Cv = await import('/js/conversao.js');
    const G = window.game.G, v = G.units.find(u => u.team === 0 && u.type === 'villager');
    const por = (t, team = 0) => E.addUnit(t, v.x + (team ? 2 : 1), v.y + 1, team);
    const treinos = Object.fromEntries(['barracks', 'chapel', 'temple', 'citadel', 'outpost'].map(b => [b, V.trainList(b)]));
    const faltam = Object.keys(K.BUILDINGS).filter(b => { const n = Object.entries(K.CITY_TECHS).filter(([id, t]) => t.at === b && V.civHas(id)).length + (b === 'masonry' ? 3 : 0); return b !== 'base' && n > 0 && n < 3 && !['camp'].includes(b); });
    // Maceiro ignora a armadura
    G.tech[1].armor = 3;
    const alvo = por('swordsman', 1), mace = C.attackOf(por('maceman'), alvo), esp = C.attackOf(por('swordsman'), alvo);
    // Confessor protege da conversão; Pregador aumenta o dano
    const s = por('soldier'); P.aura(por('confessor')); const protegido = Cv.convertible(s);
    P.aura(por('preacher')); const sermao = P.dealtMul(s);
    // Criação de guerra, Carpintaria, Sarilhos
    const cav = por('cavalry'), antes = cav.maxHp;
    (G.cityTech ||= [{}, {}])[0] = { warhorses: true, carpentry: true, ironwheels: true };
    E.fitTroop(cav);
    const cat = por('catapult');
    return { treinos, faltam, mace, esp, protegido, sermao, cav: cav.maxHp - antes, novo: por('lancer').maxHp - K.UNITS.lancer.hp, casa: V.buildCost('house').wood, casaIA: V.buildCost('house', 1).wood, rodas: M.roped(cat) };
  });
  expect(r.treinos).toEqual({ barracks: ['soldier', 'swordsman', 'maceman'], chapel: ['healer', 'templar', 'confessor'], temple: ['priest', 'preacher'], citadel: ['champion', 'royalknight', 'royalarcher'], outpost: ['villager', 'scout', 'skirmisher'] });
  expect(r.faltam).toEqual(['archery']);   // o Arco longo saiu da França (v0.238.0); volta a [] quando a 3ª pesquisa for refeita
  expect(r.mace).toBeGreaterThan(r.esp - 1);
  expect(r).toMatchObject({ mace: 8, esp: 5, protegido: false, sermao: 1.15, cav: 20, novo: 20, casa: 24, casaIA: 30, rodas: 1.2 });
});

test('medieval: Guincho, Estrepes e Adarves funcionam com o jogo rodando', async ({ jogo }) => {
  await comecar(jogo, { semente: 5 });
  await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), B = await import('/js/buildings.js'), G = window.game.G;
    const keep = G.buildings.find(b => b.team === 0 && b.type === 'keep');
    (G.cityTech ||= [{}, {}])[0] = { hoist: true, caltrops: true, ramparts: true };
    let posto = null;
    for (let r = 5; r < 20 && !posto; r++) for (let dx = -r; dx <= r && !posto; dx++) if (!B.placeProblem('outpost', keep.x + dx, keep.y + r, 0, true)) posto = E.addBuilding('outpost', keep.x + dx, keep.y + r, 0, 1);
    window.__posto = posto || E.addBuilding('outpost', keep.x + 6, keep.y + 6, 0, 1);
    const p = window.__posto;
    window.__foe = E.addUnit('soldier', p.x + 3.5, p.y + 1.5, 1);
    const ore = G.resources.find(o => o.type === 'gold');
    const mina = E.addBuilding('mine', ore.x, ore.y, 0, 1);
    const a = E.addUnit('villager', ore.x + 1.2, ore.y + 0.5, 0);
    a.carry = 10; a.carryType = 'gold'; a.state = 'gather'; a.phase = 'drop'; a.target = ore; a.gatherType = 'gold'; a.home = { x: ore.x, y: ore.y };
    window.__a = a; window.__mina = mina; window.__ouro = G.res.gold;
  });
  await avancar(jogo, 0.5);
  const spiked = await jogo.evaluate(() => window.__foe.spikedUntil > window.game.G.time - 0.3);
  await avancar(jogo, 6);
  const r = await jogo.evaluate(async () => ({ entregou: window.game.G.res.gold > window.__ouro, extra: (await import('/js/abrigo.js')).extraArrows({ type: 'citadel', team: 0, shelter: [] }) }));
  expect({ spiked, ...r }).toEqual({ spiked: true, entregou: true, extra: 2 });
});
