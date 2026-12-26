// Transporte (transporte.js) e mapa de Ilhas: embarcar, lugares, desembarcar, afundar, salvar e a IA que atravessa.
import { test, expect, comecar, sorteios } from './fixtures.mjs';

// Monta a cena na página: Transporte na água perto da Base Azul e `n` unidades ao lado da Base
const cena = jogo => jogo.evaluate(async () => {
  const G = window.game.G, [S, E, T, P, F, B, C] = await Promise.all(['state', 'entities', 'transporte', 'pesca', 'pathfinding', 'buildings', 'commands'].map(m => import(`/js/${m}.js`)));
  const N = 48, base = G.buildings.find(b => b.team === 0), w = P.waterBodies(), mar = w.list.reduce((a, b) => b.tiles.length > a.tiles.length ? b : a);
  const perto = (x, y) => mar.tiles.filter(i => w.dist[i] === 2).map(i => [i % N, Math.floor(i / N)]).sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))[0];
  const nave = () => { const [x, y] = perto(base.x, base.y); return E.addUnit('transport', x + 0.5, y + 0.5, 0); };
  const tropa = (tipo, n) => Array.from({ length: n }, (_, i) => E.addUnit(tipo, base.x + 4.5 + (i % 5) * 0.7, base.y + 4.5 + Math.floor(i / 5) * 0.7, 0));
  const anda = s => { for (let i = 0; i < s * 10; i++) window.game.updateGame(0.1); };
  G.units = G.units.filter(u => u.team === 0 && u.type === 'villager'); G.fauna = [];
  window.K = { G, S, E, T, P, F, B, C, base, nave, tropa, anda, inimiga: G.buildings.find(b => b.team === 1) };
});

test('Ilhas: Bases em terras separadas; mandar a tropa a pé não atravessa e o jogo avisa', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'debug', semente: 'P-J-I-2' }); await cena(jogo);
  const r = await jogo.evaluate(() => {
    const { G, F, base, inimiga, tropa } = window.K, u = tropa('soldier', 1)[0];
    return [G.map.type, F.sameLand(base, inimiga), F.findPath(u.x, u.y, inimiga)];
  });
  expect(r).toEqual(['sea_isles', false, null]);
});

test('Transporte: embarca até lotar, conta na população, desembarca na outra ilha e a tropa anda', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'debug', semente: 'P-J-I-2' }); await cena(jogo);
  const r = await jogo.evaluate(() => {
    const { G, T, B, F, inimiga, nave, tropa, anda } = window.K, t = nave(), us = tropa('soldier', 14), antes = B.popUsed(0);
    const vao = T.boardUnits(us, t); anda(40);
    const o = { vao, aBordo: T.loadOf(t), pop: B.popUsed(0) === antes, fora: us.filter(u => G.units.includes(u)).length };
    T.landAtPoint(t, inimiga.x - 5, inimiga.y - 5); anda(60);
    const la = us.filter(u => G.units.includes(u) && F.landAt(u.x, u.y) === F.landAt(inimiga.x, inimiga.y));
    return { ...o, la: la.length, vazio: T.loadOf(t), limpo: la.every(u => !u.dead && !u.boardId) };
  });
  expect(r).toEqual({ vao: 10, aBordo: 10, pop: true, fora: 4, la: 10, vazio: 0, limpo: true });
});

test('Transporte: cerco ocupa 3 lugares, barco não entra e as pesquisas sobem para 20 e 30', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'debug', semente: 'P-J-I-2' }); await cena(jogo);
  const r = await jogo.evaluate(() => {
    const { G, T, E, nave, tropa, anda } = window.K, t = nave(), c = tropa('catapult', 4), g = E.addUnit('galley', t.x, t.y, 0);
    const vao = T.boardUnits([...c, g], t); anda(60);
    const caps = [T.capOf(t)]; G.cityTech[0].transport2 = true; caps.push(T.capOf(t)); G.cityTech[0].transport3 = true; caps.push(T.capOf(t));
    return { vao, lugares: T.loadOf(t), caps, gale: G.units.includes(g) };
  });
  expect(r).toEqual({ vao: 3, lugares: 9, caps: [10, 20, 30], gale: true });
});

test('Transporte: outra ordem cancela o embarque; se afunda, quem está a bordo morre', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'debug', semente: 'P-J-I-2' }); await cena(jogo);
  const r = await jogo.evaluate(async () => {
    const { G, T, E, B, base, nave, tropa, anda } = window.K, M = await import('/js/movement.js'), t = nave(), us = tropa('soldier', 6), antes = B.popUsed(0);
    T.boardUnits(us, t); M.moveUnits(us.slice(0, 2), base.x + 5, base.y + 5); anda(40);
    const n = T.loadOf(t); E.kill(t); anda(1);
    return { n, vivos: us.filter(u => G.units.includes(u)).length, pop: antes - B.popUsed(0) };
  });
  expect(r).toEqual({ n: 4, vivos: 2, pop: 5 });
});

test('Transporte carregado salva e volta com a tropa, que desembarca depois', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'easy', semente: 'P-J-I-2' }); await cena(jogo);
  await jogo.evaluate(() => { const { T, nave, tropa, anda } = window.K; T.boardUnits(tropa('soldier', 5), nave()); anda(40); window.game.saveGame(); });
  const r = await jogo.evaluate(async () => {
    const { loadGame } = await import('/js/save.js'), { T } = window.K; loadGame();
    const G = window.game.G, t = G.units.find(u => u.type === 'transport'), n = T.loadOf(t);
    T.landAtPoint(t, Math.floor(t.x), Math.floor(t.y)); for (let i = 0; i < 300; i++) window.game.updateGame(0.1);
    return [n, G.units.filter(u => u.team === 0 && u.type === 'soldier').length, T.loadOf(t)];
  });
  expect(r).toEqual([5, 5, 0]);
});

test('Clique: tropa + toque no Transporte embarca; Transporte + toque em terra desembarca', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'debug', semente: 'P-J-I-2' }); await cena(jogo);
  const r = await jogo.evaluate(async () => {
    const { G, S, T, C, nave, tropa, anda, base } = window.K, cam = await import('/js/camera.js'), t = nave(), us = tropa('soldier', 3);
    const toca = (x, y) => { S.cam.x = (x - y) * 32; S.cam.y = (x + y) * 16; const [a, b] = cam.worldToScreen(x, y); C.commandAt(a, b - 6); };
    G.fog.vis.fill(1); G.fog.seen.fill(1);
    G.selection = us; toca(t.x, t.y); const indo = T.boarders(t).length; anda(40); const n = T.loadOf(t);
    G.selection = [t]; toca(base.x + 5, base.y + 5); const desce = !!t.unload; anda(40);
    return { indo, n, desce, fim: T.loadOf(t) };
  });
  expect(r).toEqual({ indo: 3, n: 3, desce: true, fim: 0 });
});

test('IA nas Ilhas: faz Doca e Transporte, embarca, desembarca na ilha do jogador e ataca', async ({ jogo }) => {
  test.setTimeout(240000);
  const todos = await sorteios(jogo, async () => {
    await comecar(jogo, { nivel: 'hard', semente: 'P-J-I-2' });
    return jogo.evaluate(async () => {
      const G = window.game.G, [F, S] = await Promise.all(['pathfinding', 'state'].map(m => import(`/js/${m}.js`)));
      const base = G.buildings.find(b => b.team === 0); base.hp = base.maxHp = 1e7; G.age[1] = 3;
      let naIlha = 0, naves = 0, golpe = false;
      for (let i = 0; i < 9000 && !golpe; i++) {
        if (i % 50 === 0) for (const k of ['food', 'wood', 'gold', 'stone']) S.aiOf(1).res[k] = 1500;
        window.game.updateGame(0.1);
        const la = G.units.filter(u => u.team === 1 && !['transport', 'galley', 'fireship', 'fishboat', 'siegeship'].includes(u.type) && F.sameLand(u, base) && F.landAt(u.x, u.y) >= 0);
        naIlha = Math.max(naIlha, la.length); naves = Math.max(naves, G.units.filter(u => u.team === 1 && u.type === 'transport').length);
        golpe = la.some(u => u.raider && u.lastStrike > 0);
      }
      return { naIlha, naves, golpe };
    });
  }, r => r.naves >= 1 && r.naIlha >= 3 && r.golpe), r = todos.at(-1);
  expect(r.naves).toBeGreaterThanOrEqual(1); expect(r.naIlha).toBeGreaterThanOrEqual(3); expect(r.golpe).toBe(true);
});

test('IA nas Ilhas: ocupa uma ilha sem dono, faz Depósito, coleta e volta quando o ouro acaba', async ({ jogo }) => {
  test.setTimeout(240000);
  const todos = await sorteios(jogo, async () => {
    await comecar(jogo, { nivel: 'hard', semente: 'P-J-I-2' });
    return jogo.evaluate(async () => {
      const G = window.game.G, N = G.map.size, [F, S] = await Promise.all(['pathfinding', 'state'].map(m => import(`/js/${m}.js`)));
      const casa = [F.landAt(9, 9), F.landAt(N - 10, N - 10)], solta = e => { const l = F.landAt(e.x, e.y); return l >= 0 && !casa.includes(l); };
      const base = G.buildings.find(b => b.team === 0); base.hp = base.maxHp = 1e7; G.age[1] = 3;
      for (const r of G.resources) if (['gold', 'stone'].includes(r.type) && solta(r)) r.amount = 40;
      const minerio = () => G.resources.filter(r => ['gold', 'stone'].includes(r.type) && solta(r)).reduce((n, r) => n + r.amount, 0), antes = minerio();
      let grupo = 0, deposito = false, volta = false;
      for (let i = 0; i < 12000 && !volta; i++) {
        if (i % 50 === 0) for (const k of ['food', 'wood', 'gold', 'stone']) S.aiOf(1).res[k] = 1500;
        window.game.updateGame(0.1);
        const la = G.units.filter(u => u.team === 1 && u.type === 'villager' && solta(u)).length;
        grupo = Math.max(grupo, la); deposito ||= G.buildings.some(b => b.team === 1 && b.type === 'store' && b.progress >= 1 && solta(b));
        volta = grupo > 0 && minerio() < antes && !S.aiOf(1).colony && !G.units.some(u => u.colony != null);
      }
      return { grupo: grupo >= 3, deposito, coletou: minerio() < antes, volta };
    });
  }, r => r.grupo && r.deposito && r.coletou && r.volta), r = todos.at(-1);
  expect(r).toEqual({ grupo: true, deposito: true, coletou: true, volta: true });
});

test('IA pesca no lago grande perto da Base (mapa Lagos) e não faz Galé sem ameaça', async ({ jogo }) => {
  test.setTimeout(240000);
  const todos = await sorteios(jogo, async () => {
    await comecar(jogo, { nivel: 'hard', semente: 'P-J-1' });
    return jogo.evaluate(() => {
      const G = window.game.G, base = G.buildings.find(b => b.team === 0), n = t => G.units.filter(u => u.team === 1 && u.type === t).length; base.hp = base.maxHp = 1e7;
      let barcos = 0, pescou = false, gale = 0;
      for (let i = 0; i < 12000 && !(barcos >= 2 && pescou); i++) { window.game.updateGame(0.1); barcos = Math.max(barcos, n('fishboat')); gale = Math.max(gale, n('galley')); pescou ||= G.units.some(u => u.team === 1 && u.type === 'fishboat' && u.carry > 0); }
      return { barcos: barcos >= 2, pescou, gale };
    });
  }, r => r.barcos && r.pescou), r = todos.at(-1);
  expect(r).toEqual({ barcos: true, pescou: true, gale: 0 });
  for (const t of todos) expect(t.gale).toBe(0);
});

test('Toque no celular: tropa selecionada + toque no Transporte embarca (não troca a seleção)', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'debug', semente: 'P-J-I-2' }); await cena(jogo);
  const p = await jogo.evaluate(async () => {
    const { G, S, nave, tropa } = window.K, cam = await import('/js/camera.js'), t = window.K.t = nave();
    window.game.app.paused = true; G.fog.vis.fill(1); G.fog.seen.fill(1);
    G.selection = window.K.us = tropa('soldier', 3);
    S.cam.x = (t.x - t.y) * 32; S.cam.y = (t.x + t.y) * 16;
    const [x, y] = cam.worldToScreen(t.x, t.y), r = document.querySelector('#game').getBoundingClientRect();
    return { x: r.left + x, y: r.top + y - 12 };
  });
  const toque = await jogo.context().newCDPSession(jogo);
  await toque.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] });
  await toque.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  expect(await jogo.evaluate(() => [window.K.T.boarders(window.K.t).length, window.K.G.selection.length])).toEqual([3, 3]);
});
