// Taverna e mercenários (v0.132.0): espera, preços, grupos, limite, liberar, melhorias, pavês, save e IA.
import { test, expect, comecar, avancar } from './fixtures.mjs';

async function montar(jogo, nivel = 'normal') {
  await comecar(jogo, { nivel, semente: 5 });
  return jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), B = await import('/js/buildings.js'), C = await import('/js/config.js'), M = await import('/js/mercenarios.js'), K = await import('/js/combat.js'), S = await import('/js/state.js');
    const G = window.game.G, N = G.map.size;
    G.age[0] = 2; G.fog.seen && G.fog.seen.fill(1);
    G.units = G.units.filter(u => u.team !== 1);
    G.res.food = G.res.wood = G.res.gold = G.res.stone = 5000;
    let lote;
    for (let y = 0; y < N - 3 && !lote; y++) for (let x = 0; x < N - 3; x++) if (B.placeProblem('tavern', x, y, 0) === '') { lote = [x, y]; break; }
    const tav = E.addBuilding('tavern', ...lote, 0, 1); tav.since = G.time;
    for (let k = 0; k < 6; k++) E.addBuilding('house', 1 + k * 3, 1, 0, 1);
    G.ai.thinkTimer = 1e9;   // a IA não interfere
    window.__p = { E, B, C, M, K, S, G, tav };
  });
}

test('Espera, preço, chegada, limite de 2 grupos e Liberar', async ({ jogo }) => {
  await montar(jogo);
  const cedo = await jogo.evaluate(() => window.__p.M.hireProblem(window.__p.tav, 2, 5));
  expect(cedo).toMatch(/juntando/);
  await avancar(jogo, 181);
  let r = await jogo.evaluate(() => { const { M, G, tav } = window.__p; G.res.gold = 2000; return { dez: M.hireProblem(tav, 2, 10), ok: M.hire(tav, 2, 5), ouro: G.res.gold, de_novo: M.hireProblem(tav, 2, 5) }; });
  expect(r.dez).toMatch(/juntando/); expect(r.ok).toBe(true); expect(r.ouro).toBeLessThan(1700); expect(r.de_novo).toMatch(/a caminho/);
  await avancar(jogo, 26);
  r = await jogo.evaluate(() => { const { M, G } = window.__p; const m = G.units.filter(u => u.band); return { n: m.length, tipos: m.map(u => u.type).sort().join(), grupos: M.bandCount(0) }; });
  expect(r).toEqual({ n: 5, tipos: 'axeman,axeman,axeman,slinger,slinger', grupos: 1 });
  await avancar(jogo, 361);
  await jogo.evaluate(() => { const { M, G, tav } = window.__p; G.res.gold = 5000; M.hire(tav, 2, 10); });
  await avancar(jogo, 400);
  r = await jogo.evaluate(() => { const { M, tav } = window.__p; const lim = M.hireProblem(tav, 2, 5); const [band] = [...M.bandsOf(0).keys()]; const n = M.dismissBand(0, band); return { lim, n, depois: M.hireProblem(tav, 2, 5), grupos: M.bandCount(0) }; });
  expect(r.lim).toMatch(/Limite de 2/); expect(r.n).toBe(5); expect(r.depois).toBe(''); expect(r.grupos).toBe(1);
});

test('Melhorias valem para quem já existe, Ferreiro não; pavês corta a flecha; save guarda o grupo a caminho', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, B, K, G, tav, M } = window.__p;
    const a = E.addUnit('axeman', 10, 10, 0), p = E.addUnit('paveser', 11, 10, 0), l = E.addUnit('soldier', 12, 10, 0), foe = E.addUnit('archer', 14, 10, 1);
    const antes = { hp: a.maxHp, dano: K.attackOf(a, foe), flecha: K.attackOf(foe, p), lanceiro: K.attackOf(foe, l) };
    G.tech[0].melee = 3; G.tech[0].armor = 3;
    const ferreiro = K.attackOf(a, foe) - antes.dano, armadura = K.armorOf(p);
    G.age[0] = 3; G.res.food = G.res.gold = 5000; B.startCity(tav, 'veteran1');
    for (let i = 0; i < 400; i++) window.game.updateGame(0.1);
    G.res.gold = 5000; tav.since = -999; M.hire(tav, 3, 5);
    return { antes, ferreiro, armadura, hp: a.maxHp, dano: K.attackOf(a, foe) };
  });
  expect(r.ferreiro).toBe(0); expect(r.armadura).toBe(0);
  expect(r.antes.flecha).toBeLessThan(r.antes.lanceiro);
  expect(r.hp).toBe(Math.round(r.antes.hp * 1.15)); expect(r.dano).toBeGreaterThan(r.antes.dano);
  const s = await jogo.evaluate(async () => {
    const V = await import('/js/save.js'); V.saveGame(); V.loadGame();
    const G = window.game.G, t = G.buildings.find(b => b.type === 'tavern' && b.team === 0);
    window.game.app.paused = true;
    for (let i = 0; i < 120; i++) window.game.updateGame(0.1);
    return { hire: t.hire || null, n: G.units.filter(u => u.band).length };
  });
  expect(s).toEqual({ hire: null, n: 5 });
});

test('IA com ouro sobrando faz a Taverna e contrata', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'hard', semente: 5, mapa: 'medium' });   // no pequeno o exército dela enche a população
  const r = await jogo.evaluate(async () => {
    const G = window.game.G;
    G.age[1] = 4;
    const keep = G.buildings.find(b => b.team === 0 && b.type === 'keep'); keep.hp = keep.maxHp = 1e9;   // o jogador parado não perde antes da hora
    let t = 0;
    for (; t < 900 && !G.units.some(u => u.team === 1 && u.band) && !G.over; t += 0.1) { if (t % 10 < 0.1) Object.assign(G.ai.res, { food: 3000, wood: 3000, gold: 3000, stone: 3000 }); window.game.updateGame(0.1); }
    return { taverna: G.buildings.some(b => b.team === 1 && b.type === 'tavern'), n: G.units.filter(u => u.team === 1 && u.band).length };
  });
  expect(r.taverna).toBe(true); expect(r.n).toBeGreaterThan(0);
});

test('França tem todos os grupos, com desenho próprio; o Egito continua com a versão dele', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { M, G } = window.__p, C = await import('/js/civ.js'), saiu = ['axeman', 'greatsword', 'blackknight', 'fireship', 'heavyfire', 'longbow'];
    const tem = () => saiu.filter(t => C.civHas(t, 0)), grupos = () => [2, 3, 4, 5].map(e => M.bandTypes(e, 10).map(([t, n]) => n + ' ' + t).join('+'));
    const fr = { tem: tem(), grupos: grupos(), era: M.bandEra(5), desenho: C.french({ type: 'maceman', team: 0 }) };
    G.civ = ['egypt', 'egypt'];
    return { fr, eg: { tem: tem(), grupos: grupos(), era: M.bandEra(5) } };
  });
  expect(r.fr).toEqual({ tem: ['axeman', 'greatsword', 'blackknight', 'fireship', 'heavyfire', 'longbow'], grupos: ['6 axeman+4 slinger', '6 axeman+4 paveser', '6 paveser+4 greatsword', '6 greatsword+4 blackknight'], era: 5, desenho: true });
  expect(r.eg.tem).toEqual(['axeman', 'greatsword', 'blackknight', 'fireship', 'heavyfire', 'longbow']);
  expect(r.eg.grupos[3]).toBe('6 greatsword+4 blackknight'); expect(r.eg.era).toBe(5);
});
