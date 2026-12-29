import { test, expect, comecar, avancar } from './fixtures.mjs';

test('Porto do Nilo: o Egito faz a Doca, vê os barcos egípcios e a Torre flutuante atira flechas', async ({ jogo }) => {
  await jogo.evaluate(() => localStorage.setItem('cp_civ', JSON.stringify(['egypt', 'egypt'])));
  await comecar(jogo, { nivel: 'debug' });
  const r = await jogo.evaluate(async () => {
    const { civHas, civName, civIcon } = await import('/js/civ.js'), { icon } = await import('/js/render/icons.js'), C = await import('/js/combat.js'), { addBuilding, addUnit } = await import('/js/entities.js');
    const G = window.game.G; G.age = [5, 5];
    const d = addBuilding('dock', 8, 8, 0, 1), barcos = ['fishboat', 'galley', 'fireship', 'transport', 'siegeship'].map((t, i) => addUnit(t, 14 + i, 14, 0));
    const icones = [...barcos.map(u => u.type), 'wargalley', 'galleass', 'heavyfire', 'transport2', 'transport3', 'cannonship', 'dock'].filter(t => !icon(t));
    barcos[4].tier = 1; G.effects.length = 0; C.shootSiege(barcos[4], 20, 20, 0); const tiro = [...new Set(G.effects.map(e => e.kind))].sort();
    G.effects.length = 0; C.shootFlame(barcos[2], 20, 20);
    G.selection = [d]; const ui = await import('/js/ui.js'); ui.refreshActions(); ui.updateUI();
    return { tem: civHas('dock'), nome: civName('siegeship'), ico: civIcon('galley'), icones, tiro, fogo: G.effects[0].from, botoes: document.querySelector('#actions').textContent };
  });
  expect(r).toMatchObject({ tem: true, nome: 'Torre flutuante', ico: 'eg_galley', icones: [], tiro: ['arrow', 'dust'], fogo: 'eg_fireship' });
  expect(r.botoes).toContain('Torre flut.');
  await avancar(jogo, 2);
  await jogo.waitForTimeout(100);
});
