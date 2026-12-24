// Abrigos: Recuar, Abrigar, Soltar, flechas a mais, save e a IA (js/abrigo.js).
import { test, expect, comecar, avancar, atualizarHud } from './fixtures.mjs';

async function montar(jogo, op = {}) {
  await comecar(jogo, { nivel: 'debug', semente: 5, ...op });
  await jogo.evaluate(async () => {
    const [A, E, B, S, C, U] = await Promise.all(['abrigo', 'entities', 'buildings', 'state', 'config', 'units'].map(m => import(`/js/${m}.js`)));
    const G = window.game.G, keep = G.buildings.find(b => b.type === 'keep');
    G.fog.seen.fill(1);
    // lote livre perto da Base
    const lote = (tipo, r0 = 5) => { for (let r = r0; r < 24; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && !B.placeProblem(tipo, keep.x + dx, keep.y + dy, 0, true)) return E.addBuilding(tipo, keep.x + dx, keep.y + dy, 0, 1); };
    const gente = (tipo, n, team = 0, b = keep) => Array.from({ length: n }, () => { const [x, y] = B.spawnTileNear(b); return E.addUnit(tipo, x, y, team); });
    window.__a = { A, E, B, S, C, U, keep, lote, gente, dentro: b => A.insideOf(b).length };
  });
}

test('Recuar: todos entram, contam na população e voltam ao mesmo trabalho com o que levavam', async ({ jogo }) => {
  await montar(jogo);
  await jogo.evaluate(() => {
    const { gente, U } = window.__a, G = window.game.G;
    gente('villager', 6);
    const tree = [...G.resources].filter(r => r.type === 'tree').sort((a, b) => Math.hypot(a.x - __a.keep.x, a.y - __a.keep.y) - Math.hypot(b.x - __a.keep.x, b.y - __a.keep.y))[0];
    G.units.filter(u => u.team === 0 && u.type === 'villager').forEach((u, i) => { if (i < 8) U.startGather(u, tree); });
  });
  await avancar(jogo, 12);
  const antes = await jogo.evaluate(() => {
    const G = window.game.G, v = G.units.filter(u => u.team === 0 && u.type === 'villager'), pop = __a.B.popUsed(0);
    window.__v = v; window.__antes = v.map(u => [u.state, u.gatherType]);
    __a.A.ring(0);
    return { n: v.length, pop, carga: v.map(u => u.carry || 0), ligado: __a.A.bellOn(0) };
  });
  expect(antes.ligado).toBe(true);
  expect(antes.carga.some(c => c > 0)).toBe(true);
  await avancar(jogo, 15);
  const r = await jogo.evaluate(() => ({ fora: window.game.G.units.filter(u => u.team === 0 && u.type === 'villager').length, dentro: __a.dentro(__a.keep), pop: __a.B.popUsed(0), carga: __v.map(u => u.carry || 0) }));
  expect(r).toEqual({ fora: 0, dentro: antes.n, pop: antes.pop, carga: antes.carga });
  const s = await jogo.evaluate(() => { __a.A.allClear(0); const fora = __v.every(u => window.game.G.units.includes(u) && !u.dead), casas = new Set(__v.map(u => `${u.x},${u.y}`)).size;
    return { fora, casas, n: __v.length, estado: __v.map(u => [u.state, u.gatherType]), igual: JSON.stringify(__v.map(u => [u.state, u.gatherType])) === JSON.stringify(__antes), ligado: __a.A.bellOn(0) }; });
  expect(s.fora).toBe(true); expect(s.casas).toBe(s.n); expect(s.igual).toBe(true); expect(s.ligado).toBe(false);
  await avancar(jogo, 25);
  expect(await jogo.evaluate(() => window.game.G.res.wood)).toBeGreaterThan(0);
});

test('Sem vaga: 15 entram na Base e o resto continua trabalhando; o Posto recebe a sobra', async ({ jogo }) => {
  await montar(jogo);
  const n = await jogo.evaluate(() => { __a.gente('villager', 20 - window.game.G.units.filter(u => u.team === 0 && u.type === 'villager').length); return __a.A.ring(0); });
  expect(n).toBe(15);
  await avancar(jogo, 12);
  expect(await jogo.evaluate(() => __a.dentro(__a.keep))).toBe(15);
  expect(await jogo.evaluate(() => { window.__p = __a.lote('outpost', 6); return __a.A.ring(0); })).toBe(5);
  await avancar(jogo, 15);
  expect(await jogo.evaluate(() => __a.dentro(__p))).toBe(5);
});

test('Obra: quem construía volta à obra; se ela acabou, volta à coleta de antes', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const G = window.game.G, [a, b] = G.units.filter(u => u.team === 0 && u.type === 'villager'), casa = __a.lote('house'), outra = __a.lote('house');
    casa.progress = 0.2; outra.progress = 0.2; casa.hp = outra.hp = 50;
    const tree = G.resources.find(r => r.type === 'tree');
    __a.U.startGather(a, tree); __a.U.startGather(b, tree); __a.U.startBuild(a, casa); __a.U.startBuild(b, outra);
    __a.A.hide([a, b]); window.__o = { a, b, casa, outra };
    return [a.state, b.state];
  });
  expect(r).toEqual(['shelter', 'shelter']);
  await avancar(jogo, 12);
  const s = await jogo.evaluate(() => { const { a, b, casa, outra } = __o; outra.progress = 1; outra.hp = outra.maxHp; __a.A.allClear(0); return { a: a.state, alvo: a.target === casa, job: a.job && a.job.gatherType, b: b.state, tipo: b.gatherType }; });
  expect(s).toEqual({ a: 'build', alvo: true, job: 'tree', b: 'gather', tipo: 'tree' });
});

test('Flechas a mais: 1 a cada 5, com teto; Era I e Posto sem Estacada não atiram; a Cidadela atira vazia', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { A, E, keep, lote, gente } = __a, G = window.game.G, F = await import('/js/fog.js'), M = await import('/js/combat.js');
    G.age[0] = 4; const cid = lote('citadel', 8), posto = lote('outpost', 5);
    const cheio = (b, n) => { b.shelter = Array.from({ length: n }, () => ({ type: 'villager', team: 0 })); };
    const tiros = b => { const c = [b.x + b.size + 1, b.y + b.size / 2], alvo = E.addUnit('soldier', ...c, 1); alvo.x = c[0]; alvo.y = c[1]; alvo.hp = alvo.maxHp = 9999; G.fog.vis.fill(1); G.effects = []; b.cooldown = 0; M.updateBuildingDefense(b, 0.1);
      const n = G.effects.filter(f => f.kind === 'arrow').length; E.kill(alvo); return n; };
    const out = {};
    out.base = [0, 4, 5, 10, 15].map(n => { cheio(keep, n); return tiros(keep); });
    out.cid = [0, 5, 20].map(n => { cheio(cid, n); return tiros(cid); });
    out.posto = [0, 10].map(n => { cheio(posto, n); return tiros(posto); });
    G.cityTech[0].stockade = true; out.estacada = [0, 5, 10].map(n => { cheio(posto, n); return tiros(posto); });
    G.age[0] = 1; cheio(keep, 15); out.era1 = tiros(keep);
    keep.shelter = cid.shelter = posto.shelter = [];
    return out;
  });
  expect(r).toEqual({ base: [1, 1, 2, 3, 4], cid: [1, 2, 5], posto: [0, 0], estacada: [1, 2, 3], era1: 0 });
});

test('Tropa só por ordem: a pé entra, montado e máquina não; Perigo passou não solta tropa; Soltar solta', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => { const { A, keep, gente } = __a, l = [...gente('soldier', 3), ...gente('archer', 2), ...gente('cavalry', 1), ...gente('catapult', 1)]; window.__t = l; A.ring(0); return { n: A.shelterOrder(l, keep), fora: l.filter(u => u.state !== 'shelter').map(u => u.type) }; });
  expect(r).toEqual({ n: 5, fora: ['cavalry', 'catapult'] });
  await avancar(jogo, 12);
  const s = await jogo.evaluate(() => { const { A, keep, dentro } = __a; const cheio = dentro(keep); A.allClear(0); const tropa = A.insideOf(keep).map(u => u.type).sort(); A.release(keep); return { cheio, tropa, resto: dentro(keep), soltos: __t.every(u => window.game.G.units.includes(u)) }; });
  expect(s.cheio).toBeGreaterThan(5);
  expect(s.tropa).toEqual(['archer', 'archer', 'soldier', 'soldier', 'soldier']);
  expect(s.resto).toBe(0); expect(s.soltos).toBe(true);
});

test('Construção cai: todos saem vivos ao lado; abrigo perdido no caminho manda para outro', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => { const { A, E, lote, gente } = __a, p = lote('outpost', 9), l = gente('soldier', 4, 0, p); window.__q = { p, l }; A.hide(l, p); return l.map(u => u.state); });
  expect(r).toEqual(['shelter', 'shelter', 'shelter', 'shelter']);
  await avancar(jogo, 6);
  const s = await jogo.evaluate(() => { const { p, l } = __q, G = window.game.G, antes = __a.dentro(p); __a.E.kill(p); return { antes, vivos: l.filter(u => !u.dead && G.units.includes(u) && !G.blocked[__a.S.tileIndex(u.x, u.y)] && Math.hypot(u.x - p.x - 1.5, u.y - p.y - 1.5) < 6).length }; });
  expect(s).toEqual({ antes: 4, vivos: 4 });
  await jogo.evaluate(() => { const { l } = __q, p2 = __a.lote('outpost', 9); __a.A.hide(l, p2); __a.E.kill(p2); });
  await avancar(jogo, 20);
  expect(await jogo.evaluate(() => __a.dentro(__a.keep))).toBe(4);
});

test('Save: abrigados, sino ligado e o trabalho de antes voltam ao carregar', async ({ jogo }) => {
  await montar(jogo);
  await jogo.evaluate(() => { const G = window.game.G, t = G.resources.find(r => r.type === 'berry') || G.resources[0]; G.units.filter(u => u.team === 0 && u.type === 'villager').forEach(u => __a.U.startGather(u, t)); });
  await avancar(jogo, 5);
  await jogo.evaluate(() => __a.A.ring(0));
  await avancar(jogo, 12);
  const r = await jogo.evaluate(async () => {
    const S = await import('/js/save.js'), n = __a.dentro(__a.keep), pop = __a.B.popUsed(0);
    const ok = window.game.saveGame() && S.loadGame();
    const G = (await import('/js/state.js')).G, keep = G.buildings.find(b => b.type === 'keep');
    const out = { ok, n, dentro: keep.shelter.length, pop: __a.B.popUsed(0) === pop, sino: __a.A.bellOn(0) };
    __a.A.allClear(0);
    out.trabalho = G.units.filter(u => u.team === 0 && u.type === 'villager').every(u => u.state === 'gather' && !u.dead);
    return out;
  });
  expect(r.n).toBeGreaterThan(0);
  expect(r).toEqual({ ok: true, n: r.n, dentro: r.n, pop: true, sino: true, trabalho: true });
});

test('Botões: Recuar vira Perigo passou, contador e Soltar na Base, Abrigar com tropa e Esc cancela', async ({ jogo }) => {
  await montar(jogo);
  await jogo.locator('#btnBell').click();
  await avancar(jogo, 12); await atualizarHud(jogo);
  await expect(jogo.locator('#btnBell')).toHaveText('Perigo passou');
  await jogo.evaluate(() => { window.game.G.selection = [__a.keep]; }); await atualizarHud(jogo);
  await expect(jogo.locator('#selection')).toContainText('de 15 lugares');
  await jogo.locator('[data-action="freeall"]').click(); await avancar(jogo, 0.2); await atualizarHud(jogo);
  await expect(jogo.locator('#btnBell')).toHaveText('Recuar');
  await jogo.evaluate(() => { window.game.G.selection = __a.gente('soldier', 2); }); await atualizarHud(jogo);
  await jogo.locator('[data-action="shelter"]').click();
  expect(await jogo.evaluate(() => window.game.G.shelterPick)).toBe(true);
  await jogo.evaluate(() => { window.game.app.paused = false; document.activeElement?.blur(); }); await jogo.keyboard.press('Escape');
  expect(await jogo.evaluate(() => { window.game.app.paused = true; return window.game.G.shelterPick; })).toBe(false);
});

for (const [nivel, usa] of [['hard', true], ['normal', true], ['easy', false]]) test(`IA ${nivel}: ${usa ? 'recolhe os aldeões atacados e solta quando o perigo passa' : 'não se abriga'}`, async ({ jogo }) => {
  await montar(jogo, { nivel });
  const max = await jogo.evaluate(() => {
    const { E, dentro } = __a, G = window.game.G, camp = G.buildings.find(b => b.type === 'camp'), v = G.units.find(u => u.team === 1 && u.type === 'villager');
    window.__c = camp; window.__i = Array.from({ length: 4 }, (_, i) => { const u = E.addUnit('soldier', Math.floor(v.x), Math.floor(v.y), 0); u.maxHp = u.hp = 5000; u.stance = 'none'; return u; });
    let max = 0; for (let t = 0; t < 15; t += 0.1) { window.game.updateGame(0.1); max = Math.max(max, dentro(camp)); }
    return max;
  });
  if (!usa) { expect(max).toBe(0); return; }
  expect(max).toBeGreaterThan(0);
  const r = await jogo.evaluate(() => { __i.forEach(u => __a.E.kill(u)); for (let t = 0; t < 12; t += 0.1) window.game.updateGame(0.1); return { dentro: __a.dentro(__c), fora: window.game.G.units.filter(u => u.team === 1 && u.type === 'villager').length }; });
  expect(r.dentro).toBe(0); expect(r.fora).toBeGreaterThan(0);
});

test('Torre e Balista: 3 por ordem dão 1 flecha a mais; Recuar e Perigo passou não mexem nelas; Soltar solta', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { A, lote, gente } = __a, G = window.game.G; G.age[0] = 4;
    const t = lote('tower', 6), b = lote('stonetower', 7), v = gente('villager', 5, 0, t), s = gente('soldier', 3, 0, b), c = gente('cavalry', 1, 0, b);
    Object.assign(window.__a, { t, b, v, s });
    const n = [A.shelterOrder(v, t), A.shelterOrder([...s, ...c], b)];
    A.ring(0);   // os 3 a caminho da Torre seguem para ela
    return { n, naTorre: v.filter(u => u.target === t).length };
  });
  expect(r).toEqual({ n: [3, 3], naTorre: 3 });
  await avancar(jogo, 15);
  const s = await jogo.evaluate(async () => {
    const { A, E, t, b, dentro, keep } = __a, G = window.game.G, M = await import('/js/combat.js'), out = { cheias: [dentro(t), dentro(b)], base: dentro(keep) > 0 };
    // 8 s de tiro num alvo ao lado, só com a construção pedida: conta as flechas por tipo
    const tiros = q => { const u = E.addUnit('soldier', q.x + 2, q.y, 1); u.x = q.x + 2.5; u.y = q.y + 0.5; u.hp = u.maxHp = 9999; G.fog.vis.fill(1); G.effects = []; q.cooldown = 0; q.crewCd = 0;
      for (let i = 0; i < 80; i++) M.updateBuildingDefense(q, 0.1); E.kill(u); return G.effects.filter(f => f.kind === 'arrow').reduce((o, f) => (o[f.from] = (o[f.from] || 0) + 1, o), {}); };
    out.torre = tiros(t); out.balista = tiros(b);
    A.allClear(0); out.depois = [dentro(t), dentro(b), dentro(keep)];
    const g = t.shelter; t.shelter = g.slice(0, 2); out.com2 = tiros(t); t.shelter = g;
    A.release(t); A.release(b); out.soltas = [dentro(t), dentro(b)];
    return out;
  });
  expect(s.cheias).toEqual([3, 3]); expect(s.base).toBe(true);
  expect(s.torre).toEqual({ tower: 10 }); expect(s.com2).toEqual({ tower: 5 });
  expect(s.balista).toEqual({ stonetower: 2, tower: 5 });
  expect(s.depois).toEqual([3, 3, 0]); expect(s.soltas).toEqual([0, 0]);
});

test('Torre ferida com gente dentro mostra Soltar; torre perdida no caminho devolve ao trabalho', async ({ jogo }) => {
  await montar(jogo);
  await jogo.evaluate(() => { const { A, lote, gente, U } = __a, G = window.game.G; G.age[0] = 4; const t = lote('tower', 6), v = gente('villager', 3, 0, t); v.forEach(u => U.startGather(u, G.resources.find(r => r.type === 'tree'))); A.hide(v, t); Object.assign(window.__a, { t, v }); });
  await avancar(jogo, 8);
  await jogo.evaluate(() => { __a.t.hp = 200; window.game.G.selection = [__a.t]; }); await atualizarHud(jogo);
  await expect(jogo.locator('#selection')).toContainText('3 de 3 lugares');
  await jogo.locator('[data-action="freeall"]').click();
  const r = await jogo.evaluate(() => { const { A, E, t, v } = __a, fora = v.every(u => u.state === 'gather'); A.hide(v, t); E.kill(t); window.game.updateGame(0.1); return { fora, volta: v.every(u => u.state === 'gather') }; });
  expect(r).toEqual({ fora: true, volta: true });
});
