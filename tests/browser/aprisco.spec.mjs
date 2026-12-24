// Ovelha e cabra: domesticar, Aprisco (guardar, render comida, procriar até o teto, cair), Caçador que as deixa em paz, menu, save e IA.
import { test, expect, comecar } from './fixtures.mjs';

async function montar(jogo, { era = 2, semente = 5 } = {}) {
  await comecar(jogo, { nivel: 'normal', semente });
  await jogo.evaluate(async era => {
    const m = n => import(`/js/${n}.js`);
    const c = window.__a = { E: await m('entities'), F: await m('fauna'), C: await m('config'), D: await m('domesticar'), B: await m('buildings'), S: await m('state'), ui: await m('ui') };
    const G = window.game.G, N = G.map.size;
    window.game.app.paused = true;
    G.fog.on = false; G.fog.seen.fill(1); G.units = []; G.fauna = []; G.ai.thinkTimer = 1e9; G.faunaFlock = { type: 'sheep', want: [0, 0], t: null };
    G.age = [era, era]; Object.assign(G.res, { food: 1000, wood: 5000, gold: 5000, stone: 5000 });
    const livre = (x, y) => { for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const k = (y + j) * N + x + i, o = G.objectAt[k]; if (o && o.kind === 'b' || G.tile[k] === 1 || G.rel[k] !== 0) return false; } return true; };
    c.campo = []; for (let y = 7; y < N - 7; y++) for (let x = 7; x < N - 7; x++) if (livre(x, y)) c.campo.push([x, y]);
    c.limpa = ([cx, cy]) => { for (const r of [...G.resources]) if (Math.abs(r.x - cx) < 8 && Math.abs(r.y - cy) < 8) c.E.removeResource(r); };
    c.limpa(c.campo[0]);
    c.roda = (s, ate = () => false) => { let t = 0; for (; t < s && !ate(); t += 0.1) window.game.updateGame(0.1); return t; };
  }, era);
}

test('rebanho: cada aldeão domestica uma, em 2 rodadas e 20 de comida; a ovelha deixa chegar quem vem domesticar', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, D, campo, roda } = window.__a, G = window.game.G, [cx, cy] = campo[0], g = G.nextId++;
    const vs = [0, 1, 2].map(i => E.addUnit('villager', cx - 4, cy + i, 0));
    const a = F.addAnimal('sheep', cx + 2, cy, g); F.addAnimal('sheep', cx + 2, cy + 1.5, g); F.addAnimal('goat', cx + 3, cy + 3, 99);
    const n = D.tameOrder(vs, a), food = G.res.food, t = roda(80, () => G.units.filter(u => u.type === 'tamesheep').length === 2);
    return { n, t, gasto: food - G.res.food, pop: window.__a.B.popOf('tamesheep'), cabra: G.fauna.map(o => o.type) };
  });
  expect(r.n).toBe(2); expect(r.gasto).toBe(40); expect(r.pop).toBe(0); expect(r.cabra).toEqual(['goat']);
  expect(r.t).toBeGreaterThan(17); expect(r.t).toBeLessThan(45);
});

test('Caçador não mata ovelha nem cabra sozinho (o veado sim); a ordem de Atacar continua valendo', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, campo, roda } = window.__a, G = window.game.G, [cx, cy] = campo[0];
    const v = E.addUnit('villager', cx - 2, cy, 0); v.hunter = true;
    F.addAnimal('sheep', cx + 2, cy, 1); F.addAnimal('goat', cx + 2, cy + 2, 2);
    roda(6); const parado = v.state;
    const d = F.addAnimal('deer', cx + 1, cy - 2, 3); roda(2); const alvo = v.target === d;
    const w = E.addUnit('villager', cx, cy + 1, 0); F.huntOrder([w], G.fauna[0]); roda(60, () => !G.fauna.some(a => a.type === 'sheep'));
    return { parado, alvo, morta: !G.fauna.some(a => a.type === 'sheep'), carcaca: G.resources.some(o => o.type === 'carcass') };
  });
  expect(r).toEqual({ parado: 'idle', alvo: true, morta: true, carcaca: true });
});

test('Aprisco: só ovelha e cabra; rende por cabeça; com 1 não procria; com 2 uma cria a cada 45 s até 8; o 9º espera', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, D, C, campo, roda } = window.__a, G = window.game.G, [cx, cy] = campo[0];
    const b = E.addBuilding('fold', cx, cy, 0, 1), camelo = E.addUnit('tamecamel', cx - 2, cy, 0), u = E.addUnit('tamesheep', cx - 2, cy + 1, 0);
    const foi = D.penOrder([camelo, u], b); roda(8, () => D.penCount(b) === 1);
    let f = G.res.food; roda(100); const um = { n: D.penCount(b), food: G.res.food - f };
    const mista = E.addUnit('tamegoat', cx - 2, cy + 1, 0); D.penOrder([mista], b); roda(8, () => D.penCount(b) === 2); roda(60); const comCabra = D.penCount(b);   // 1 ovelha + 1 cabra: nada
    const v = E.addUnit('tamesheep', cx - 2, cy + 1, 0); D.penOrder([v], b); roda(8, () => D.penCount(b) === 3);
    const cria = roda(60, () => D.penCount(b) === 4); roda(45 * 4 + 5); const cheio = [...b.pen]; roda(60);
    const fora = E.addUnit('tamesheep', cx - 2, cy + 1, 0); D.penOrder([fora], b); roda(8);
    f = G.res.food; roda(100);
    return { foi, um, comCabra, cria, cheio, fim: D.penCount(b), espera: fora.state, dead: !!fora.dead, food: G.res.food - f, camelo: G.units.includes(camelo) };
  });
  expect(r.foi).toBe(1); expect(r.camelo).toBe(true);
  expect(r.um.n).toBe(1); expect(r.um.food).toBeGreaterThanOrEqual(6); expect(r.um.food).toBeLessThanOrEqual(8);
  expect(r.comCabra).toBe(2); expect(r.cria).toBeGreaterThan(44); expect(r.cria).toBeLessThan(47);
  expect(r.cheio.length).toBe(8); expect(r.cheio.filter(t => t === 'tamegoat').length).toBe(1);
  expect(r.fim).toBe(8); expect(r.espera).toBe('enter'); expect(r.dead).toBe(false);
  expect(r.food).toBeGreaterThan(54); expect(r.food).toBeLessThan(58);
});

test('Aprisco cai: o rebanho fica solto, do time, e pode ser morto; save guarda rebanho, cria e fração de comida', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, campo, roda } = window.__a, [cx, cy] = campo[0];
    const b = E.addBuilding('fold', cx, cy, 0, 1); b.pen = ['tamesheep', 'tamesheep', 'tamesheep']; roda(20);
    const t = b.breedT; window.game.saveGame(); (await import('/js/save.js')).loadGame();
    const G = window.game.G, c = G.buildings.find(o => o.type === 'fold'), igual = c.breedT === t && c.pen.length === 3;
    E.kill(c); const soltas = G.units.filter(u => u.type === 'tamesheep' && u.team === 0);
    E.kill(soltas[0]); G.units = G.units.filter(u => !u.dead);
    return { t, igual, soltas: soltas.length, resta: G.units.filter(u => u.type === 'tamesheep').length };
  });
  expect(r.t).toBeGreaterThan(19); expect(r).toMatchObject({ igual: true, soltas: 3, resta: 2 });
});

test('menu: Aprisco na aba Economia desde a Era II, 2 por jogador; some sem rebanho na partida; painel diz comida e cria', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, C, ui, campo } = window.__a, G = window.game.G, [cx, cy] = campo[0], v = E.addUnit('villager', cx - 3, cy, 0);
    const botao = () => { G.selection = [v]; G.buildTab = 'eco'; ui.refreshActions(); ui.updateUI(); return !!document.querySelector('[data-id="build:fold"], [data-act="build:fold"]') || document.body.innerHTML.includes('build:fold'); };
    const tem = botao(); G.faunaFlock = null; const some = botao();
    const b = E.addBuilding('fold', cx, cy, 0, 1); b.pen = ['tamegoat', 'tamegoat']; G.selection = [b]; ui.refreshActions(); ui.updateUI();
    return { tem, some, texto: document.getElementById('app').textContent, max: C.BUILDINGS.fold.max };
  });
  expect(r.tem).toBe(true); expect(r.some).toBe(false); expect(r.max).toBe(2);
  expect(r.texto).toContain('2 de 8 guardados'); expect(r.texto).toContain('comida por minuto'); expect(r.texto).toContain('cria em 45 s');
});

test('IA Normal: vê o rebanho na Era II, faz o Aprisco, domestica e a cria cresce; Fácil não', async ({ jogo }) => {
  await montar(jogo);
  const roda = nivel => jogo.evaluate(nivel => {
    const { E, F, campo, roda, B, C } = window.__a, G = window.game.G, base = G.buildings.find(b => b.team === 1 && C.DEF[b.type].base);
    const longe = p => Math.hypot(p[0] - base.x, p[1] - base.y), [cx, cy] = campo.filter(p => longe(p) > 18).sort((p, q) => longe(p) - longe(q))[0];
    window.__a.limpa([cx, cy]); G.units = []; G.fauna = []; G.ai.level = nivel; G.ai.thinkTimer = 0; G.ai.herd = {};
    q: for (let y = base.y - 9; y < base.y + 12; y++) for (let x = base.x - 9; x < base.x + 12; x++) if (!G.buildings.some(b => b.team === 1 && b.type === 'barracks') && B.canPlace('barracks', x, y, 1)) { E.addBuilding('barracks', x, y, 1, 1); break q; }
    for (let i = 0; i < 12; i++) E.addUnit('villager', base.x - 1, base.y + 4, 1);
    for (let i = 0; i < 8; i++) E.addBuilding('house', 0, i * 2, 1, 1);
    for (let i = 0; i < 4; i++) F.addAnimal('sheep', cx + i, cy, 7);
    const olho = E.addUnit('scout', cx, cy, 1); olho.hp = olho.maxHp = 1e6;
    const f = () => G.buildings.find(b => b.team === 1 && b.type === 'fold');
    for (let i = 0; i < 60 && !((f()?.pen || []).length >= 4); i++) { Object.assign(G.ai.res, { food: 400, wood: 1000, gold: 0, stone: 0 }); olho.x = cx; olho.y = cy + 8; roda(6); }
    return { fold: !!f(), n: (f()?.pen || []).length };
  }, nivel);
  expect(await roda('easy')).toEqual({ fold: false, n: 0 });
  const r = await roda('normal');
  expect(r.fold).toBe(true); expect(r.n).toBeGreaterThanOrEqual(4);
});
