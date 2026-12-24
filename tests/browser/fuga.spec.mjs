// Aldeão atacado: foge de tropa, se defende de Explorador e aldeão, e volta ao trabalho (js/fuga.js).
import { test, expect, comecar, avancar } from './fixtures.mjs';

// 3 aldeões cortando uma árvore a 10+ casas da Base; `time` = de quem são
async function montar(jogo, time = 0) {
  await comecar(jogo, { nivel: 'debug', semente: 5 });
  await jogo.evaluate(async time => {
    const [A, E, B, F, C, U] = await Promise.all(['abrigo', 'entities', 'buildings', 'fuga', 'combat', 'units'].map(m => import(`/js/${m}.js`)));
    const G = window.game.G, keep = G.buildings.find(b => b.team === time && (b.type === 'keep' || b.type === 'camp'));
    G.fog.seen.fill(1); G.ai.thinkTimer = 1e9;
    G.units.slice().forEach(E.kill); G.fauna = [];
    const far = r => Math.hypot(r.x - keep.x, r.y - keep.y);
    const tree = G.resources.filter(r => r.type === 'tree' && far(r) > 10 && far(r) < 18).sort((a, b) => far(a) - far(b))[0];
    // ao lado da árvore, do lado da Base
    const junto = n => { const o = []; for (let r = 1; r < 6 && o.length < n; r++) for (let x = tree.x - r; x <= tree.x + r; x++) for (let y = tree.y - r; y <= tree.y + r; y++) if (o.length < n && !G.blocked[y * 48 + x] && far({ x, y }) < far(tree) && !o.some(p => p[0] === x && p[1] === y)) o.push([x, y]); return o; };
    const v = junto(3).map(([x, y]) => E.addUnit('villager', x, y, time));
    v.forEach(u => U.startGather(u, tree));
    // inimigo do outro lado da árvore (a Base fica livre)
    const inimigo = (tipo, team = 1 - time) => { const u = E.addUnit(tipo, 0, 0, team); const dx = Math.sign(v[0].x - keep.x) * 1.2, dy = Math.sign(v[0].y - keep.y) * 1.2; u.x = v[0].x + dx; u.y = v[0].y + dy; u.stance = 'none'; return u; };
    window.__f = { A, E, B, F, C, U, G, keep, tree, v, inimigo, d: u => Math.hypot(u.x - keep.x - keep.size / 2, u.y - keep.y - keep.size / 2) };
  }, time);
}

for (const time of [0, 1]) test(`Golpe de tropa (time ${time}): foge com os colegas para a Base, não entra e volta à mesma árvore`, async ({ jogo }) => {
  await montar(jogo, time);
  await avancar(jogo, 4);
  const a = await jogo.evaluate(() => { const { C, v, inimigo, d } = __f; v[0].carry = 3; v[0].carryType = 'wood'; const s = __f.s = inimigo('soldier'); __f.d0 = v.map(d); C.damage(v[0], 3, s); return v.map(u => u.state); });
  expect(a).toEqual(['flee', 'flee', 'flee']);
  await avancar(jogo, 5);
  const b = await jogo.evaluate(() => ({ perto: __f.v.every((u, i) => __f.d(u) < __f.d0[i] - 3), dentro: __f.A.insideOf(__f.keep).length, estado: __f.v[0].state }));
  expect(b).toEqual({ perto: true, dentro: 0, estado: 'flee' });
  await jogo.evaluate(() => __f.E.kill(__f.s));
  await avancar(jogo, 7);
  const c = await jogo.evaluate(() => __f.v.map(u => [u.state, u.gatherType, u.shBack || null]));
  for (const x of c) expect(x).toEqual(['gather', 'tree', null]);
});

test('Inimigo parado no trabalho: espera perto da Base; Recuar no meio da fuga guarda o trabalho', async ({ jogo }) => {
  await montar(jogo);
  await jogo.evaluate(() => { const { C, G, v, inimigo } = __f; const s = __f.s = inimigo('soldier'); s.hp = s.maxHp = 9999; __f.E.addUnit('healer', Math.floor(s.x) + 2, Math.floor(s.y), 0); C.damage(v[0], 3, s); });
  await avancar(jogo, 14);
  const r = await jogo.evaluate(() => { const { A, F, v, C, s } = __f, ve = C.teamSees(0, s.x, s.y), antes = v.map(u => u.state), lugar = F.workSpot(v[0]); A.ring(0); return { ve, antes, lugar: !!lugar, agora: v.map(u => u.state) }; });
  expect(r.ve).toBe(true); expect(r.lugar).toBe(true);
  expect(r.antes).toEqual(['flee', 'flee', 'flee']);
  expect(r.agora).toEqual(['shelter', 'shelter', 'shelter']);
  await avancar(jogo, 12);
  const s = await jogo.evaluate(() => { const n = __f.A.insideOf(__f.keep).length; __f.A.allClear(0); return { n, volta: __f.v.map(u => [u.state, u.gatherType]) }; });
  expect(s).toEqual({ n: 3, volta: [['gather', 'tree'], ['gather', 'tree'], ['gather', 'tree']] });
});

test('Explorador e aldeão inimigo: ele se defende e volta ao trabalho', async ({ jogo }) => {
  await montar(jogo);
  for (const tipo of ['scout', 'villager']) {
    const a = await jogo.evaluate(tipo => { const { C, v, inimigo } = __f; v[0].hp = v[0].maxHp; const s = __f.s = inimigo(tipo); s.hp = 6; C.damage(v[0], 1, s); return [v[0].state, v[0].target === s, v[1].state]; }, tipo);
    expect(a).toEqual(['attack', true, 'gather']);
    await avancar(jogo, 8);
    expect(await jogo.evaluate(() => [!!__f.s.dead, __f.v[0].state, __f.v[0].gatherType])).toEqual([true, 'gather', 'tree']);
  }
});

test('Ordem sua vale mais: quem você mandou andar, atacar ou acabou de receber ordem não foge', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const M = await import('/js/movement.js'), { C, F, U, v, tree, inimigo, G } = __f, s = inimigo('soldier'), hit = u => { u.hp = u.maxHp; C.damage(u, 1, s); return u.state; };
    const out = {};
    M.moveUnits([v[0]], tree.x - 3, tree.y - 3); out.andar = hit(v[0]);
    M.ordered(v[1]); v[1].state = 'attack'; v[1].target = s; out.atacar = hit(v[1]);
    U.startGather(v[2], tree); F.obey([v[2]]); out.ordem = hit(v[2]);
    G.time += 11; out.depois = hit(v[2]);
    U.startGather(v[2], tree); F.obey([v[2]]); out.nova = [v[2].state, hit(v[2])];
    return out;
  });
  expect(r).toEqual({ andar: 'move', atacar: 'attack', ordem: 'gather', depois: 'flee', nova: ['gather', 'gather'] });
});

test('Fuga vai no save e termina depois de carregar', async ({ jogo }) => {
  await montar(jogo);
  await jogo.evaluate(() => { const { C, v, inimigo } = __f; const s = inimigo('soldier'); C.damage(v[0], 3, s); __f.E.kill(s); window.game.saveGame(); });
  const r = await jogo.evaluate(async () => { const S = await import('/js/save.js'); S.loadGame(); const vs = window.game.G.units.filter(u => u.team === 0 && u.type === 'villager'); return vs.map(u => u.state); });
  expect(r).toEqual(['flee', 'flee', 'flee']);
  await avancar(jogo, 8);
  expect(await jogo.evaluate(() => window.game.G.units.filter(u => u.team === 0 && u.type === 'villager').map(u => [u.state, u.gatherType]))).toEqual([['gather', 'tree'], ['gather', 'tree'], ['gather', 'tree']]);
});

test('Com Guarda colado: segue trabalhando até meia vida; abaixo disso foge e o Guarda segura o lugar', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const W = await import('/js/guarda.js'), { C, E, v, inimigo } = __f;
    const g = __f.g = E.addUnit('warden', Math.floor(v[0].x), Math.floor(v[0].y), 0); g.x = v[0].x + 0.5; g.y = v[0].y; W.sendWardens([v[0]]);
    window.game.updateGame(0.1); __f.lugar = { ...v[0].wdWork };
    const s = __f.s = inimigo('soldier'); s.hp = s.maxHp = 500;
    v[1].x = v[2].x = v[0].x; v[1].y = v[2].y = v[0].y;
    C.damage(v[0], 2, s); const cheio = v.map(u => u.state);
    v[0].hp = v[0].maxHp * 0.4; C.damage(v[0], 1, s);
    return { cheio, ferido: v.map(u => u.state) };
  });
  expect(r).toEqual({ cheio: ['gather', 'gather', 'gather'], ferido: ['flee', 'gather', 'gather'] });
  await avancar(jogo, 4);
  const f = await jogo.evaluate(() => { const { g, v, lugar } = __f; return { guarda: Math.hypot(g.x - lugar.x, g.y - lugar.y), aldeao: Math.hypot(v[0].x - lugar.x, v[0].y - lugar.y) }; });
  expect(f.guarda).toBeLessThan(7); expect(f.aldeao).toBeGreaterThan(3);
});
