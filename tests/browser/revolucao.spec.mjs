// Revolução (js/fuga.js): pesquisa da Base que melhora o aldeão perto das construções, e o botão Defender.
import { test, expect, comecar, atualizarHud } from './fixtures.mjs';

// Campo limpo: jazida em (24,24), Depósito ao lado dela, aldeões minerando e a IA parada
const montar = `(async ({ aldeoes = 4, era = 2 } = {}) => {
  const [C, S, W, E, M, U] = await Promise.all(['config', 'state', 'guarda', 'entities', 'movement', 'units'].map(f => import('/js/' + f + '.js'))), G = window.game.G;
  G.ai.thinkTimer = 1e12; G.age = [era, era]; G.tile = new Uint8Array(G.tile.length); G.rel.fill(0); G.blocked.fill(0); G.objectAt.fill(null); G.resources = []; G.units = []; G.guards = []; G.fauna = []; G.relics = null;
  G.fog.on = false;
  for (const b of G.buildings) { b.x = b.team ? 42 : 2; b.y = b.team ? 42 : 2; }
  const ouro = E.addResource('gold', 24, 24); ouro.amount = 1e5;
  const dep = E.addBuilding('store', 27, 22, 0, 1);
  const many = (t, n, x, y, team = 0) => Array.from({ length: n }, (_, i) => E.addUnit(t, x + i % 3, y + Math.floor(i / 3), team));
  const vs = many('villager', aldeoes, 23, 26); vs.forEach(v => U.startGather(v, ouro));
  const step = s => { for (let t = 0; t < s; t += 0.1) { G.ai.thinkTimer = 1e12; window.game.updateGame(0.1); } };
  return { C, S, W, E, M, U, G, ouro, dep, vs, step, many };
})`;

const cena = (jogo, code) => jogo.evaluate(`(async () => { const montar = ${montar}; const F = await import('/js/fuga.js'), K = await import('/js/combat.js'); ${code} })()`);

test('bônus só com a pesquisa, só perto de construção sua, e não soma com o Guarda', async ({ jogo }) => {
  await comecar(jogo);
  const r = await cena(jogo, `
    const { G, E, S, W, vs, step, many } = await montar();
    const v = vs[0], s = many('soldier', 1, 30, 30, 1)[0], pred = G.buildings.find(b => b.team === 1);
    const golpe = u => { u.hp = 25; K.damage(u, 10, s); const d = 25 - u.hp; u.hp = 25; return d; };
    const mede = u => [K.attackOf(u, s), +golpe(u).toFixed(2)];
    const out = { sem: mede(v) };
    G.cityTech[0].revolt = true;
    out.com = mede(v); out.predio = K.attackOf(v, pred);
    v.hunting = true; out.caca = K.attackOf(v, s); v.hunting = false;
    const l = many('villager', 1, 12, 35)[0]; out.longe = mede(l);
    const mu = E.addBuilding('palisade', 13, 36, 0, 1); out.muralha = mede(l);
    const g = many('warden', 1, 23, 26)[0]; g.wardOf = v.id; g.x = v.x; g.y = v.y; out.guarda = +golpe(v).toFixed(2);
    return out;`);
  expect(r).toEqual({ sem: [3, 10], com: [4, 7], predio: 3, caca: 3, longe: [3, 10], muralha: [3, 10], guarda: 5 });
});

test('Defender: lutam sem fugir, passam ao próximo inimigo e voltam ao trabalho; sem o botão, fogem', async ({ jogo }) => {
  await comecar(jogo);
  const r = await cena(jogo, `
    const { G, vs, step, many } = await montar({ aldeoes: 6 });
    G.cityTech[0].revolt = true; step(4);
    const ini = many('soldier', 2, 22, 22, 1); ini.forEach(e => { e.hp = 12; e.state = 'attack'; e.target = vs[0]; });
    const nada = F.defend(many('villager', 1, 5, 12));
    const n = F.defend(vs), indo = vs.every(F.defending);
    K.damage(vs[0], 1, ini[0]); const fica = F.defending(vs[0]);
    step(12);
    const out = { nada, n, indo, fica, mortos: ini.every(e => e.dead), depois: [...new Set(vs.filter(v => !v.dead).map(v => v.state + (v.milit ? '!' : '')))] };
    const outro = many('soldier', 1, 22, 24, 1)[0]; outro.stance = 'none'; K.damage(vs[1], 1, outro); out.semBotao = vs[1].state;
    return out;`);
  expect(r).toEqual({ nada: 0, n: 6, indo: true, fica: true, mortos: true, depois: ['gather'], semBotao: 'flee' });
});

test('inimigo que se afasta: larga e volta; Trabalhar interrompe; ordem sua encerra; vai no save', async ({ jogo }) => {
  await comecar(jogo);
  const r = await cena(jogo, `
    const { G, M, vs, step, many } = await montar();
    G.cityTech[0].revolt = true; step(3);
    const e = many('cavalry', 1, 22, 21, 1)[0]; e.stance = 'none'; e.hp = e.maxHp = 9999;
    F.defend(vs); const out = { a: vs.every(F.defending) };
    window.game.saveGame(); const S = await import('/js/save.js'); S.loadGame();
    const v2 = window.game.G.units.filter(u => u.team === 0 && u.type === 'villager'); out.save = v2.length === 4 && v2.every(F.defending);
    F.standDown(v2); out.parar = v2.map(v => v.state + v.milit);
    const e2 = window.game.G.units.find(u => u.type === 'cavalry'); F.defend(v2); M.moveUnits([v2[0]], 20, 30); out.ordem = [v2[0].state, F.defending(v2[0])];
    M.moveUnits([e2], 40, 24); step(25); out.fim = v2.slice(1).map(v => v.state);
    return out;`);
  expect(r).toEqual({ a: true, save: true, parar: Array(4).fill('gatherfalse'), ordem: ['move', false], fim: Array(3).fill('gather') });
});

test('na tela: pesquisa na Base e botão Defender nos aldeões', async ({ jogo }) => {
  await comecar(jogo);
  await cena(jogo, `const { G } = await montar(); G.res.food = G.res.gold = 900; G.selection = [G.buildings.find(b => b.type === 'keep')];`);
  await atualizarHud(jogo);
  await jogo.locator('[data-action="city:revolt"]').click();
  expect(await jogo.evaluate(() => { const G = window.game.G, k = G.buildings.find(b => b.type === 'keep'); for (let t = 0; t < 32; t += 0.1) window.game.updateGame(0.1); return [G.res.gold >= 850, G.cityTech[0].revolt]; })).toEqual([true, true]);
  await jogo.evaluate(async () => { const E = await import('/js/entities.js'), G = window.game.G; const e = E.addUnit('scout', 22, 25, 1); e.stance = 'none'; G.selection = G.units.filter(u => u.type === 'villager'); });
  await atualizarHud(jogo);
  await jogo.locator('[data-action="defend"]').click();
  await atualizarHud(jogo);
  await expect(jogo.locator('[data-action="standdown"]')).toBeVisible();
  await jogo.locator('[data-action="standdown"]').click();
  expect(await jogo.evaluate(() => window.game.G.units.filter(u => u.type === 'villager').every(u => u.state === 'gather'))).toBe(true);
});
