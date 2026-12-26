// Porteira da Fazenda: a cerca bloqueia; só se entra e sai pela porteira.
import { test, expect, comecar } from './fixtures.mjs';

// Canto livre 14x14 perto da Base, com as ferramentas dentro da página
async function montar(jogo) {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), U = await import('/js/units.js'), B = await import('/js/buildings.js'),
      P = await import('/js/porta.js'), M = await import('/js/movement.js');
    const G = window.game.G, N = G.map.size, keep = G.buildings.find(b => b.type === 'keep');
    G.units = []; G.fauna = [];
    const o = [Math.floor(N / 2) - 7, Math.floor(N / 2) - 7];   // limpa o meio do mapa
    for (let y = o[1]; y < o[1] + 14; y++) for (let x = o[0]; x < o[0] + 14; x++) {
      const i = y * N + x; G.tile[i] = 0; G.blocked[i] = 0; G.objectAt[i] = null; if (G.rel) G.rel[i] = 0;
    }
    G.resources = G.resources.filter(r => r.x < o[0] || r.y < o[1] || r.x >= o[0] + 14 || r.y >= o[1] + 14);
    G.tile = G.tile.slice();   // o rótulo de terra firme é guardado por mapa
    if (o[0] < 0 || o[1] < 0 || o[0] + 14 > N || o[1] + 14 > N) throw new Error('canto fora do mapa');
    const [ox, oy] = o;
    const put = (type, x, y, team = 0) => E.addBuilding(type, ox + x, oy + y, team, 1);
    const unit = (type, x, y, team = 0) => E.addUnit(type, ox + x + 0.5, oy + y + 0.5, team);
    // Anda o tempo e devolve cada vez que `u` cruzou a cerca fora de uma porteira
    const run = (u, secs) => {
      const bad = []; let crossed = 0, px = u.x, py = u.y, was = !!P.farmAt(Math.floor(px), Math.floor(py));
      for (let t = 0; t < secs; t += 0.05) {
        window.game.updateGame(0.05);
        const is = !!P.farmAt(Math.floor(u.x), Math.floor(u.y));
        const farming = u.state === 'gather' && u.phase === 'work';
        if (is !== was && !farming) {
          crossed++;
          const mx = (px + u.x) / 2, my = (py + u.y) / 2;
          const gates = G.buildings.filter(f => f.type === 'farm').flatMap(f => [...P.gateSides(f)].map(s => { const [i, j] = { F: [1, 2], B: [1, 0], R: [2, 1], L: [0, 1] }[s]; return [f.x + i, f.y + j]; }));
          if (!gates.some(([x, y]) => Math.hypot(mx - x, my - y) < 0.2)) bad.push([+(mx - ox).toFixed(2), +(my - oy).toFixed(2)]);
        }
        was = is; px = u.x; py = u.y;
      }
      return { bad, crossed };
    };
    window.__p = { E, U, B, P, M, put, unit, run, ox, oy };
  });
}

test('Fazendeiro entra e sai só pela porteira, mesmo com o Depósito atrás', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { put, unit, run, U } = window.__p, G = window.game.G;
    const farm = put('farm', 6, 6); put('store', 6, 2);
    const u = unit('villager', 2, 2); U.startGather(u, farm);
    const food = G.res.food;
    return { ...run(u, 90), food: G.res.food - food };
  });
  expect(r.bad).toEqual([]);
  expect(r.crossed).toBeGreaterThan(3);
  expect(r.food).toBeGreaterThan(0);
});

test('Soldado não atravessa a Fazenda: dá a volta', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { put, unit, run, M, ox, oy } = window.__p;
    for (const y of [4, 6, 8]) put('farm', 6, y);
    const u = unit('soldier', 3, 7); M.moveUnits([u], ox + 11, oy + 7);
    const res = run(u, 30);
    return { ...res, x: u.x - ox };
  });
  expect(r.crossed).toBe(0);
  expect(r.x).toBeGreaterThan(10);
});

test('Moinho na frente: o portão daquele lado some e o fazendeiro continua trabalhando', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { put, unit, run, U, P } = window.__p, G = window.game.G;
    const farm = put('farm', 6, 6); put('mill', 6, 8); put('store', 10, 6);
    const u = unit('villager', 3, 10); U.startGather(u, farm);
    const food = G.res.food;
    return { door: P.gateSides(farm), ...run(u, 60), food: G.res.food - food };
  });
  expect(r.door).toBe('RLB');
  expect(r.bad).toEqual([]);
  expect(r.food).toBeGreaterThan(0);
});

test('Roça 3×3: dá para construir e trabalhar na Fazenda do meio', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { put, unit, run, U, E, B, ox, oy } = window.__p;
    for (const y of [4, 6, 8]) for (const x of [4, 6, 8]) if (x !== 6 || y !== 6) put('farm', x, y);
    const mid = E.addBuilding('farm', ox + 6, oy + 6, 0, 0.05), u = unit('villager', 2, 2);
    U.startBuild(u, mid);
    const res = run(u, 60);
    return { ...res, progress: mid.progress, farming: u.state === 'gather' && u.target === mid };
  });
  expect(r.bad).toEqual([]);
  expect(r.progress).toBe(1);
  expect(r.farming).toBe(true);
});

test('Inimigo alcança o fazendeiro entrando pela porteira', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { put, unit, run, U } = window.__p;
    const farm = put('farm', 6, 6); const v = unit('villager', 6, 7); U.startGather(v, farm); v.fleeOff = true;
    for (let i = 0; i < 40; i++) window.game.updateGame(0.05);
    const s = unit('soldier', 6, 2, 1); s.state = 'attack'; s.target = v; s.repathTimer = 0;
    const hp = v.hp, res = run(s, 20);
    return { ...res, hurt: v.dead || v.hp < hp };
  });
  expect(r.bad).toEqual([]);
  expect(r.hurt).toBe(true);
});

test('Depósito encostado: o fazendeiro entrega por cima da cerca, sem sair', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { put, unit, run, U } = window.__p, G = window.game.G;
    const farm = put('farm', 6, 6); put('store', 6, 4);
    const u = unit('villager', 7, 7); U.startGather(u, farm); run(u, 2);
    const food = G.res.food;
    return { ...run(u, 60), food: G.res.food - food };
  });
  expect(r.crossed).toBe(0);
  expect(r.food).toBeGreaterThan(50);
});

test('Roça junta tem um portão por lado do grupo; sozinha, um em cada lado', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { put, P } = window.__p;
    const count = list => list.map(f => P.gateSides(f)).join('').split('').sort().join('');
    const one = put('farm', 1, 1), block = [5, 7, 9].flatMap(x => [5, 7, 9].map(y => put('farm', x, y)));
    return { one: count([one]), block: count(block), mid: P.gateSides(block[4]) };
  });
  expect(r).toEqual({ one: 'BFLR', block: 'BFLR', mid: '' });
});
