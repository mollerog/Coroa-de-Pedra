// Aríete: arromba prédio, ignora tropa, flecha quase não fura, 4 soldados dentro (js/ariete.js).
import { test, expect, comecar, avancar, atualizarHud } from './fixtures.mjs';

async function montar(jogo) {
  await comecar(jogo, { nivel: 'debug', semente: 5 });
  await jogo.evaluate(async () => {
    const [R, E, B, S, C, CF, T] = await Promise.all(['ariete', 'entities', 'buildings', 'state', 'combat', 'config', 'transporte'].map(m => import(`/js/${m}.js`)));
    const G = S.G, keep = G.buildings.find(b => b.type === 'keep');
    G.age = [3, 3]; G.fog.seen.fill(1);
    G.units = G.units.filter(u => u.team === 0 && u.type === 'villager');   // sem a tropa da IA no caminho
    // campo de 9x7 perto da Base, sem água nem prédio (o mato sai)
    const livre = (x, y) => S.inBounds(x, y) && G.tile[S.tileIndex(x, y)] !== 1 && G.objectAt[S.tileIndex(x, y)]?.kind !== 'b';
    let O;
    for (let r = 4; r < 24 && !O; r++) for (let dx = -r; dx <= r && !O; dx++) for (let dy = -r; dy <= r && !O; dy++) {
      const casas = Array.from({ length: 63 }, (_, i) => [keep.x + dx + i % 9, keep.y + dy + Math.floor(i / 9)]);
      if (Math.max(Math.abs(dx), Math.abs(dy)) === r && casas.every(c => livre(...c))) { O = casas[0]; for (const [x, y] of casas) { const o = G.objectAt[S.tileIndex(x, y)]; if (o) E.removeResource(o); } }
    }
    const un = (t, x, y, team = 0) => E.addUnit(t, O[0] + x, O[1] + y, team), casa = (t, x, y, team = 1) => E.addBuilding(t, O[0] + x, O[1] + y, team, 1);
    window.__r = { R, E, B, S, C, CF, T, G, keep, O, un, casa };
  });
}

test('Aríete arromba prédio, não bate em tropa, e flecha tira 1', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { un, casa, C, CF, G } = __r, ram = un('ram', 0, 0), torre = casa('tower', 3, 0), arq = un('archer', 0, 4, 1), esp = un('swordsman', 1, 4, 1);
    arq.stance = esp.stance = 'none';
    const o = { flecha: C.attackOf(arq, ram), espada: C.attackOf(esp, ram), torre: C.attackOf(ram, torre) };
    C.engage(ram, esp); o.naoMira = ram.state;
    C.damage(ram, 1, esp); o.naoRevida = ram.state;
    const hp = torre.hp; ram.state = 'attack'; ram.target = torre;
    for (let t = 0; t < 8 && torre.hp === hp; t += 0.05) window.game.updateGame(0.05);
    o.bateu = hp - torre.hp; o.pedra = G.effects.some(e => e.kind === 'rock' || e.kind === 'ball');
    G.age[0] = 2; o.era2 = CF.UNITS.ram.age > G.age[0]; o.oficina = CF.BUILDINGS.siege.age;
    return o;
  });
  expect(r).toEqual({ flecha: 1, espada: 20, torre: 90, naoMira: 'idle', naoRevida: 'idle', bateu: 90, pedra: false, era2: true, oficina: 3 });
});

test('4 soldados entram: mais rápido e mais forte, contam na população, saem vivos quando ele cai', async ({ jogo }) => {
  await montar(jogo);
  await jogo.evaluate(() => {
    const { un, R, S, casa, C } = __r, ram = un('ram', 2, 2), tropa = [0, 1, 2, 3, 4].map(i => un('swordsman', i, 5)), cav = un('cavalry', 5, 5), torre = casa('house', 6, 0);
    Object.assign(__r, { ram, tropa, cav, torre, pop: S.everyone().length, mandou: R.rideOrder([...tropa, cav], ram) });
  });
  await avancar(jogo, 8);
  const r = await jogo.evaluate(async () => {
    const { ram, tropa, S, R, C, E, torre, pop, mandou } = __r, M = await import('/js/movement.js');
    const o = { mandou, dentro: R.crewOf(ram).length, pop: S.everyone().length === pop, vel: +M.baseSpeed(ram).toFixed(2), golpe: C.attackOf(ram, torre) };
    const naLista = tropa.filter(u => S.G.units.includes(u)).length;
    C.damage(ram, 9999, null);
    const vivos = tropa.filter(u => S.G.units.includes(u) && !u.dead && u.hp === u.maxHp);
    return { ...o, naLista, vivos: vivos.length, casas: new Set(vivos.map(u => [Math.floor(u.x), Math.floor(u.y)] + '')).size >= 4, caiu: !S.G.units.includes(ram) };
  });
  expect(r).toEqual({ mandou: 4, dentro: 4, pop: true, vel: 1.22, golpe: 150, naLista: 1, vivos: 5, casas: true, caiu: true });
});

test('Save guarda quem está dentro e quem está a caminho', async ({ jogo }) => {
  await montar(jogo);
  await jogo.evaluate(() => { const { un, R } = __r, ram = un('ram', 2, 2), tropa = [0, 1].map(i => un('soldier', i + 1, 4)), tarde = un('soldier', 8, 6); __r.ram = ram; R.rideOrder(tropa, ram); __r.tarde = tarde; });
  await avancar(jogo, 5);
  const r = await jogo.evaluate(async () => {
    const { R, tarde, ram } = __r, S = await import('/js/save.js'), St = await import('/js/state.js');
    R.rideOrder([tarde], ram);   // a caminho na hora de salvar
    const ok = window.game.saveGame() && S.loadGame(), G = St.G, novo = G.units.find(u => u.type === 'ram');
    const antes = R.crewOf(novo).length;
    for (let t = 0; t < 12; t += 0.1) window.game.updateGame(0.1);
    const depois = R.crewOf(novo).length;
    return { ok, antes, depois, saiu: R.leaveRam(novo), fora: G.units.filter(u => u.type === 'soldier' && !u.dead).length };
  });
  expect(r).toEqual({ ok: true, antes: 2, depois: 3, saiu: 3, fora: 3 });
});

test('Toque no celular: soldado selecionado + aríete entra; botão Sair solta; painel mostra quem está dentro', async ({ jogo }) => {
  await montar(jogo);
  await jogo.evaluate(async () => {
    const { un, O } = __r, G = __r.G, I = await import('/js/state.js');
    __r.ram = un('ram', 3, 2); __r.s = un('swordsman', 3, 5);
    G.selection = [__r.s];
    const [x, y] = [(__r.ram.x - __r.ram.y) * 32, (__r.ram.x + __r.ram.y) * 16];
    I.cam.x = x; I.cam.y = y; I.cam.zoom = 1;
  });
  await avancar(jogo, 0.1); await atualizarHud(jogo);
  const p = await jogo.evaluate(async () => { const V = await import('/js/camera.js'); const [x, y] = V.worldToScreen(__r.ram.x, __r.ram.y); const r = document.querySelector('#game').getBoundingClientRect(); return { x: r.left + x, y: r.top + y - 18 }; });
  const toque = await jogo.context().newCDPSession(jogo);
  await toque.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] });
  await toque.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  expect(await jogo.evaluate(() => __r.s.state)).toBe('ride');
  await avancar(jogo, 6);
  await jogo.evaluate(() => { __r.G.selection = [__r.ram]; }); await atualizarHud(jogo);
  await expect(jogo.locator('#selection')).toContainText('1 de 4 dentro: 1 Espadachim');
  await jogo.locator('[data-action="leaveram"]').click();
  expect(await jogo.evaluate(() => [__r.R.crewOf(__r.ram).length, __r.G.units.includes(__r.s)])).toEqual([0, true]);
});

for (const nivel of ['easy', 'normal']) test(`IA ${nivel}: na Era III treina aríete e manda no prédio, não na tropa`, async ({ jogo }) => {
  await comecar(jogo, { nivel, semente: 5 });
  const r = await jogo.evaluate(async () => {
    const [E, B, S, R] = await Promise.all(['entities', 'buildings', 'state', 'enemy'].map(m => import(`/js/${m}.js`)));
    const G = S.G, camp = G.buildings.find(b => b.type === 'camp'), keep = G.buildings.find(b => b.type === 'keep');
    G.age[1] = 3;
    const livre = (x, y) => Array.from({ length: 25 }, (_, i) => [x - 1 + i % 5, y - 1 + Math.floor(i / 5)]).every(([a, b]) => S.inBounds(a, b) && !G.blocked[S.tileIndex(a, b)] && !G.objectAt[S.tileIndex(a, b)]);
    const lote = t => { for (let r = 4; r < 24; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) if (livre(camp.x + dx, camp.y + dy)) return E.addBuilding(t, camp.x + dx, camp.y + dy, 1, 1); };
    const oficina = lote('siege'); lote('house'); lote('house'); lote('house');
    for (let i = 0; i < 6; i++) { const [x, y] = B.spawnTileNear(camp); E.addUnit('villager', x, y, 1); }
    for (let i = 0; i < 5; i++) { const [x, y] = B.spawnTileNear(camp); E.addUnit('soldier', x, y, 1); }
    let ram = null;
    for (let t = 0; t < 120 && !ram; t += 0.1) { G.ai.res = { food: 500, wood: 900, gold: 900, stone: 0 }; window.game.updateGame(0.1); ram = G.units.find(u => u.team === 1 && u.type === 'ram'); }
    const o = { oficina: !!oficina, treinou: !!ram };
    if (!ram) return o;
    // perto da Base do jogador, com um soldado colado: vai no prédio
    const [x, y] = B.spawnTileNear(keep), s = E.addUnit('soldier', x, y, 0);
    ram.x = s.x + 0.6; ram.y = s.y; ram.raider = true; G.aiSeen.fill(1); G.aiVis.fill(1);
    R.raid(ram);
    return { ...o, alvo: ram.target && ram.target.kind };
  });
  expect(r).toEqual({ oficina: true, treinou: true, alvo: 'b' });
});

test('Aríete convertido solta os soldados, que continuam do dono', async ({ jogo }) => {
  await montar(jogo);
  await jogo.evaluate(() => { const { un, R } = __r; __r.ram = un('ram', 2, 2); __r.s = un('soldier', 3, 4); R.rideOrder([__r.s], __r.ram); });
  await avancar(jogo, 4);
  const r = await jogo.evaluate(async () => { const { ram, s, G } = __r, antes = ram.cargo.length, V = await import('/js/conversao.js'); V.convertUnit(ram, 1); return { antes, time: ram.team, solto: G.units.includes(s) && s.team === 0 }; });
  expect(r).toEqual({ antes: 1, time: 1, solto: true });
});
