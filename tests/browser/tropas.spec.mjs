// Tropas que evoluem por pesquisa (TROOPS): níveis, retroativo, converter, save antigo e IA.
import { test, expect, comecar, avancar } from './fixtures.mjs';

test('nível 0 é igual a UNITS e toda pesquisa existe no prédio que treina a tropa', async ({ jogo }) => {
  const erros = await jogo.evaluate(async () => {
    const { TROOPS, UNITS, CITY_TECHS, BUILDINGS } = await import('/js/config.js'), { ICONS } = await import('/js/render/icons.js'), out = [];
    for (const [t, { techs, tiers }] of Object.entries(TROOPS)) {
      for (const k of ['name', 'hp', 'dmg', 'rng']) if (tiers[0][k] !== UNITS[t][k]) out.push(`${t}.${k}`);
      if (tiers.length !== techs.length + 1) out.push(t + ' níveis');
      techs.forEach((k, i) => { const c = CITY_TECHS[k];
        if (!BUILDINGS[c.at].train.includes(t)) out.push(k + ' prédio');
        if (c.name !== tiers[i + 1].name) out.push(k + ' nome');
        if ((c.needs || null) !== (i ? techs[i - 1] : null)) out.push(k + ' needs');
        if (!ICONS[c.icon]) out.push(k + ' ícone'); });
    }
    return out;
  });
  expect(erros).toEqual([]);
});

test('pesquisa pronta muda quem já existe e quem nasce depois; o dano levado continua', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), B = await import('/js/buildings.js'), K = await import('/js/combat.js'), UI = await import('/js/ui.js'), G = window.game.G;
    const keep = G.buildings.find(b => b.team === 0 && b.type === 'keep'), x = keep.x + 6, y = keep.y + 6;
    G.age[0] = 4; for (const k in G.res) G.res[k] = 9000;
    const q = E.addBuilding('barracks', keep.x + 6, keep.y, 0, 4), c = E.addBuilding('archery', keep.x + 6, keep.y - 5, 0, 4), e = E.addBuilding('stable', keep.x - 6, keep.y, 0, 4);
    const us = Object.fromEntries(['soldier', 'archer', 'swordsman', 'crossbow', 'cavalry'].map((t, i) => [t, E.addUnit(t, x + i, y, 0)]));
    const inimigo = E.addUnit('soldier', x, y + 3, 1);
    us.soldier.hp -= 30;
    const foto = () => Object.fromEntries(Object.entries(us).map(([t, u]) => [t, [B.nameOf(u), u.maxHp, K.attackOf(u, null), K.rangeOf(u)]]));
    const cedo = B.startCity(q, 'halberd');
    const faz = (b, t) => { if (!B.startCity(b, t)) throw new Error('não começou ' + t); for (let i = 0; i < 700 && b.cityResearch; i++) B.updateBuilding(b, 0.1); };
    const antes = foto();
    faz(q, 'longspear'); const pique = foto().soldier, hpPique = us.soldier.hp;
    faz(q, 'halberd'); faz(q, 'heavysword'); faz(c, 'veteran'); const vet = foto().archer; faz(c, 'longbow'); const franco = foto().archer; faz(c, 'heavycrossbow'); faz(e, 'barding');
    const novo = E.addUnit('cavalry', x, y + 1, 0);
    G.selection = [q]; UI.refreshActions(); UI.updateUI();
    return { cedo, franco, antes, pique, hpPique, vet, fim: foto(), novo: novo.maxHp, inimigo: [B.nameOf(inimigo), inimigo.maxHp], botao: document.querySelector('[data-action="train:soldier"]').textContent };
  });
  expect(r.cedo).toBe(false);
  expect(r.franco).toEqual(['Franco-arqueiro', 45, 6, 6]);
  expect(r.antes).toEqual({ soldier: ['Lanceiro', 70, 6, 1], archer: ['Arqueiro', 35, 6, 5], swordsman: ['Espadachim', 80, 8, 1], crossbow: ['Besteiro', 45, 11, 5], cavalry: ['Cavaleiro', 90, 7, 1] });
  expect(r.pique).toEqual(['Piqueiro', 85, 6, 1]); expect(r.hpPique).toBe(55);
  expect(r.vet).toEqual(['Arqueiro veterano', 45, 6, 5]);
  expect(r.fim).toEqual({ soldier: ['Alabardeiro', 100, 7, 1], archer: ['Franco-arqueiro', 45, 6, 6], swordsman: ['Espadachim pesado', 100, 10, 1], crossbow: ['Besteiro pesado', 60, 14, 5], cavalry: ['Cavaleiro pesado', 125, 8, 1] });
  expect(r.novo).toBe(125);
  expect(r.inimigo).toEqual(['Lanceiro', 70]);
  expect(r.botao).toContain('Alabardeiro');
});

test('convertida passa ao nível do novo dono, com a mesma % de vida, e não acumula', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), C = await import('/js/conversao.js'), G = window.game.G;
    G.cityTech = [{}, { longspear: true, halberd: true }];
    const u = E.addUnit('soldier', 20, 20, 1); u.hp = 50;
    C.convertUnit(u, 0); const a = [u.maxHp, u.hp];
    G.cityTech[0].longspear = true; E.fitTroops(0); const b = u.maxHp;
    C.convertUnit(u, 1); return { a, b, c: u.maxHp };
  });
  expect(r).toEqual({ a: [70, 35], b: 85, c: 100 });
});

test('save de antes da evolução: Arco longo e Barda viram os níveis novos', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), S = await import('/js/save.js'), ST = await import('/js/state.js'), G = window.game.G;
    const a = E.addUnit('archer', 20, 20, 0), c = E.addUnit('cavalry', 21, 20, 0);
    G.cityTech = [{ longbow: true, barding: true }, {}]; c.maxHp = 110; c.hp = 60;
    S.saveGame(); S.loadGame();
    const g = ST.G, f = id => g.units.find(u => u.id === id);
    return [f(a.id).maxHp, f(c.id).maxHp, f(c.id).hp, !!g.cityTech[0].veteran, ST.troopTier(0, 'archer')];
  });
  expect(r).toEqual([45, 125, 75, true, 2]);
});

test('Debug vitrine mostra todos os níveis, cada um com desenho e ícone próprios', async ({ jogo }) => {
  await jogo.evaluate(() => window.game.startGame('showcase'));
  await jogo.click('#showcaseBar [data-era="5"]');
  await jogo.click('#showcaseBar [data-sec="unidades"]');
  const r = await jogo.evaluate(async () => {
    const { TROOPS } = await import('/js/config.js'), { ICONS } = await import('/js/render/icons.js'), G = window.game.G, faltam = [];
    for (const [t, { tiers }] of Object.entries(TROOPS)) {
      tiers.forEach((g, k) => { if (t === 'archer' && k === 2) return; for (const team of [0, 1]) if (!G.units.some(u => u.type === t && u.tier === k && u.team === team)) faltam.push(g.name); if (!G.showcaseLabels.some(l => l.t === g.name)) faltam.push('rótulo ' + g.name); });
      if (new Set(tiers.map((g, k) => ICONS[k ? t + '_' + k : t])).size !== tiers.length) faltam.push('ícone ' + t);
    }
    return faltam;
  });
  expect(r).toEqual([]);
});

for (const [nivel, quer, nao] of [['hard', ['longspear', 'halberd'], ['veteran']], ['normal', ['longspear'], ['halberd', 'veteran']], ['easy', [], ['longspear', 'halberd', 'veteran']]])
  test(`IA ${nivel}: evolui só a tropa que tem`, async ({ jogo }) => {
    await comecar(jogo, { nivel, semente: 5 });
    await jogo.evaluate(async () => {
      const E = await import('/js/entities.js'), G = window.game.G, k = G.buildings.find(b => b.team === 1 && b.type === 'camp');
      G.age[1] = 4; G.cityTech = [{}, {}];
      E.addBuilding('barracks', k.x + (k.x > 24 ? -6 : 6), k.y, 1, 4); E.addBuilding('archery', k.x, k.y + (k.y > 24 ? -6 : 6), 1, 4);
      for (let i = 0; i < 6; i++) E.addUnit('soldier', k.x + 5 + i % 3, k.y + 5 + Math.floor(i / 3), 1);
      window.tira = () => { for (const u of G.units) if (u.team === 1 && u.type === 'archer') u.dead = true; G.units = G.units.filter(u => !u.dead); };
    });
    const r = await jogo.evaluate(() => { const G = window.game.G;
      for (let i = 0; i < 6000; i++) { for (const k in G.ai.res) G.ai.res[k] = 6000; window.tira(); window.game.updateGame(0.1); if (G.over) break; }
      return G.cityTech[1]; });
    for (const t of quer) expect(r[t], t).toBe(true);
    for (const t of nao) expect(r[t], t).toBeFalsy();
  });
