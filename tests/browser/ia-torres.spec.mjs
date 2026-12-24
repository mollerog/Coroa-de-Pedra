// IA na partida normal: quantas torres faz em cada dificuldade (`towers`, `ballista`, `towerTech` em DIFFICULTY).
import { test, expect, comecar, avancar } from './fixtures.mjs';

// Era IV, aldeões e recursos de sobra; devolve o que ela tem de pé ou em obra
async function defesas(jogo, nivel) {
  await comecar(jogo, { nivel, semente: 7 });
  await jogo.evaluate(async () => {
    const G = window.game.G, E = await import('/js/entities.js');
    const camp = G.buildings.find(b => b.team === 1);
    G.age[1] = 4;
    G.aiSeen.fill(1);   // lote precisa ser casa já vista por ela
    for (const b of G.buildings) b.hp = b.maxHp = 1e9;
    for (let i = 0; i < 8; i++) E.addUnit('villager', camp.x - 1, camp.y - 1 + i % 4, 1);
  });
  for (let i = 0; i < 24; i++) {
    await jogo.evaluate(() => Object.assign(window.game.G.ai.res, { food: 900, wood: 3000, gold: 2000, stone: 3000 }));
    await avancar(jogo, 20);
  }
  return jogo.evaluate(() => {
    const n = t => window.game.G.buildings.filter(b => b.team === 1 && b.type === t && !b.dead).length;
    return { torres: n('tower'), balistas: n('stonetower'), cantaria: n('masonry') };
  });
}

test('Fácil não faz torre; Normal faz até 2; Difícil até 3, uma Balista e a Oficina de cantaria', async ({ jogo }) => {
  expect(await defesas(jogo, 'easy')).toEqual({ torres: 0, balistas: 0, cantaria: 0 });
  // só põe torre onde ainda não há outra perto: a quantidade depende de como a base se espalhou
  const normal = await defesas(jogo, 'normal'), dificil = await defesas(jogo, 'hard');
  expect(normal).toMatchObject({ balistas: 0, cantaria: 0 });
  expect(normal.torres).toBeGreaterThanOrEqual(1);
  expect(normal.torres).toBeLessThanOrEqual(2);
  expect(dificil).toMatchObject({ balistas: 1, cantaria: 1 });
  expect(dificil.torres).toBeLessThanOrEqual(3);
});

test('fora da Floresta densa a IA também não fecha a própria saída; o jogador pode', async ({ jogo }) => {
  await comecar(jogo, { semente: 7 });
  const r = await jogo.evaluate(async () => {
    const G = window.game.G, B = await import('/js/buildings.js'), E = await import('/js/entities.js'), N = G.map.size;
    G.fog.on = false; G.fog.seen.fill(1); G.aiSeen.fill(1); G.units = [];
    // vão de 1 casa de largura (x 24, y 20 a 25) que só sai para um campo grande, com uma casa da IA no fundo
    G.blocked.fill(1); G.objectAt.fill(null); G.tile.fill(0); G.rel.fill(0);
    G.buildings = [];
    for (let y = 20; y < 26; y++) G.blocked[y * N + 24] = 0;
    for (let y = 26; y < 46; y++) for (let x = 14; x < 34; x++) G.blocked[y * N + x] = 0;
    E.addBuilding('house', 24, 18, 1, 1);
    const pode = (x, y, team) => B.placeProblem('tower', x, y, team);
    return { lane: G.lane, ia: pode(24, 23, 1), campo: pode(24, 35, 1), jogador: pode(24, 23, 0) };
  });
  expect(r).toEqual({ lane: null, ia: 'fecharia a própria saída', campo: '', jogador: '' });
});
