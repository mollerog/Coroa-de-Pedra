// Mina e Pedreira profunda (v0.60.1): o aldeão trabalhando nelas mostra a picareta (antes ficava sem ferramenta
// nem animação, parecendo parado) e a carga é entregue na Base.
import { test, expect, comecar } from './fixtures.mjs';

for (const [tipo, gives] of [['deepmine', 'gold'], ['deepquarry', 'stone']]) {
  test(`${tipo}: aldeão mostra a picareta ao coletar e entrega a carga`, async ({ jogo }) => {
    await comecar(jogo, { nivel: 'debug', semente: 5 });
    const r = await jogo.evaluate(async ({ tipo, gives }) => {
      const E = await import('/js/entities.js'), U = await import('/js/units.js'), B = await import('/js/buildings.js');
      const S = await import('/js/render/sprites.js');
      const G = window.game.G, keep = G.buildings.find(b => b.type === 'keep');
      G.age[0] = 4;
      let spot = null;
      for (let y = 3; y < 45 && !spot; y++) for (let x = 3; x < 45 && !spot; x++)
        if (Math.hypot(x - keep.x, y - keep.y) > 6 && Math.hypot(x - keep.x, y - keep.y) < 20 && B.placeProblem(tipo, x, y, 0) === '') spot = [x, y];
      const b = E.addBuilding(tipo, spot[0], spot[1], 0, 1);
      const v = E.addUnit('villager', b.x - 1.5, b.y + 0.5, 0);
      U.startGather(v, b);
      const g0 = G.res[gives]; let tool = null, entregou = false;
      for (let i = 0; i < 3000 && !entregou; i++) {
        window.game.updateGame(0.1);
        if (v.phase === 'work' && v.working && !tool) tool = S.toolOf(v);
        if (G.res[gives] > g0) entregou = true;
      }
      return { tool, entregou };
    }, { tipo, gives });
    expect(r.tool).toBe('pick');
    expect(r.entregou).toBe(true);
  });
}
