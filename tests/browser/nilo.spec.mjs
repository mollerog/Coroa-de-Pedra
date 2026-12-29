// Mapa do Nilo: rio largo com 2 pontes nas pontas, areia atrás das Bases, zebra, hipopótamo e um só crocodilo alfa
import { test, expect, comecar, avancar } from './fixtures.mjs';

test('Nilo: partida tem rio, pontes, areia e os bichos, e roda sem erro', async ({ jogo }) => {
  await comecar(jogo, { semente: 'P-J-V-6' });
  const r = await jogo.evaluate(() => {
    const G = window.game.G, t = [...G.tile], bicho = k => G.fauna.filter(a => a.type === k).length;
    return { tipo: G.map.type, agua: t.filter(v => v === 1).length, ponte: t.filter(v => v === 4).length, areia: t.filter(v => v === 2).length,
      zebra: bicho('zebra'), hipo: bicho('hippo'), alfa: bicho('crocalpha'), croco: bicho('crocodile') };
  });
  expect(r.tipo).toBe('nile');
  expect(r.agua).toBeGreaterThan(250);
  expect(r.ponte).toBeGreaterThan(8);
  expect(r.areia).toBeGreaterThan(100);
  expect(r.zebra).toBeGreaterThan(2);
  expect(r.hipo).toBeGreaterThan(0);
  expect(r.alfa).toBe(1);
  expect(r.croco).toBeGreaterThan(0);
  await avancar(jogo, 60);
});

test('Doca: precisa de água na frente de um lado, não só encostando num canto', async ({ jogo }) => {
  await comecar(jogo, { semente: 'P-J-V-6' });
  const r = await jogo.evaluate(async () => {
    const G = window.game.G, { dockProblem } = await import('/js/pesca.js'), N = G.map.size;
    const agua = (x, y) => x >= 0 && y >= 0 && x < N && y < N && G.tile[y * N + x] === 1;
    let canto = 0, cantoAceito = 0, boas = 0;
    for (let y = 1; y < N - 4; y++) for (let x = 1; x < N - 4; x++) {
      let terra = true;
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (agua(x + i, y + j)) terra = false;
      if (!terra) continue;
      const lados = [0, 1, 2].map(k => [agua(x + 3, y + k), agua(x + k, y + 3), agua(x - 1, y + k), agua(x + k, y - 1)]);
      const molhadas = lados.flat().filter(Boolean).length;
      if (!dockProblem(x, y, 3)) boas++;
      if (molhadas === 1) { canto++; if (!dockProblem(x, y, 3)) cantoAceito++; }
    }
    return { canto, cantoAceito, boas };
  });
  expect(r.canto).toBeGreaterThan(0);
  expect(r.cantoAceito).toBe(0);
  expect(r.boas).toBeGreaterThan(5);
});

test('Nilo: o mapa gira conforme a semente (Bases em cima e embaixo ou dos lados) sem tirar nada do lugar', async ({ jogo }) => {
  const lados = new Set();
  for (const s of [1, 3, 12, 22]) {
    await comecar(jogo, { semente: `P-J-V-${s}` });
    const r = await jogo.evaluate(() => {
      const G = window.game.G, N = G.map.size, k = G.buildings.find(b => b.team === 0 && b.type === 'keep'), e = G.buildings.find(b => b.team === 1);
      return { dx: Math.sign(e.x - k.x), dy: Math.sign(e.y - k.y), solto: G.resources.filter(o => G.objectAt[o.y * N + o.x] !== o && !G.objectAt[o.y * N + o.x]).length };
    });
    expect(r.solto).toBe(0);
    lados.add(`${r.dx},${r.dy}`);
  }
  expect(lados.size).toBeGreaterThan(1);
});

test('Nilo: escolher no menu abre o mapa do Nilo (e não Lagos)', async ({ jogo }) => {
  await jogo.evaluate(async () => (await import('/js/ui.js')).showIntro('new'));
  await jogo.locator('[data-maptype="nile"]').click();
  await jogo.evaluate(() => window.game.startGame('normal'));
  expect(await jogo.evaluate(() => window.game.G.map.type)).toBe('nile');
});
