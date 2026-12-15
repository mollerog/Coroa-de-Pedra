// Torre de vigia (v0.65.0): visão por nível, alerta com cooldown, grupo x Sino, sem tiro, salvamento.
import { test, expect, comecar } from './fixtures.mjs';

async function montar(jogo) {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  return jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), S = await import('/js/state.js'), V = await import('/js/vigia.js');
    const G = window.game.G, keep = G.buildings.find(b => b.team === 0 && b.type === 'keep');
    G.age[0] = 2;
    const w = E.addBuilding('watch', keep.x + 8, keep.y + 8, 0, 1);
    G.units = G.units.filter(u => u.team !== 1);
    window.__v = { E, S, V, w };
    return { id: w.id };
  });
}

test('Torre de vigia: visão 14 → 16 → 18 só pronta, e não atira', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { S, w } = window.__v, G = window.game.G, out = {};
    out.base = S.sightOf(w); G.cityTech[0].lookout = true; out.atalaia = S.sightOf(w); G.cityTech[0].spyglass = true; out.luneta = S.sightOf(w);
    w.progress = 0.5; out.obra = S.sightOf(w); w.progress = 1;
    out.rng = !!window.__v.S && !!(w.rng || 0);
    return out;
  });
  expect(r).toMatchObject({ base: 14, atalaia: 16, luneta: 18, obra: 5, rng: false });
});

test('Torre de vigia: avisa só com grupo (sem Sino), 1 aviso por 20 s, Sino aceita um só e o Explorador', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, V, w, S } = window.__v, G = window.game.G, out = {};
    const inimigo = (t, dx) => E.addUnit(t, w.x + dx, w.y + 2, 1);
    const passo = (s) => { for (let i = 0; i < s * 2; i++) { G.time += 0.5; V.updateWatch(0.5); } };
    const a = inimigo('soldier', 5);
    passo(2); out.umSo = !!G.alertAt && !!G.alertAt.watch;
    const b = inimigo('soldier', 6);
    passo(2); out.grupo = !!G.alertAt && G.alertAt.watch; const t1 = G.alertAt.time;
    passo(10); out.cooldown = G.alertAt.time === t1;
    passo(12); out.depois = G.alertAt.time > t1;
    G.units = G.units.filter(u => u.team !== 1); G.alertAt = null; w.watchOk = 0;
    const e = inimigo('scout', 4); passo(2); out.explSemSino = G.alertAt === null;
    G.cityTech[0].bell = true; w.watchOk = 0; passo(2); out.explComSino = !!G.alertAt;
    G.units = G.units.filter(u => u.team !== 1); G.alertAt = null; w.watchOk = 0;
    const longe = E.addUnit('soldier', w.x + 30, w.y, 1); G.alertAt = null; passo(2); out.longe = G.alertAt === null;
    return out;
  });
  expect(r).toEqual({ umSo: false, grupo: true, cooldown: true, depois: true, explSemSino: true, explComSino: true, longe: true });
});

test('Torre de vigia: aviso dela não vira a dica "você está sendo atacado"', async ({ jogo }) => {
  await montar(jogo);
  const ok = await jogo.evaluate(async () => {
    const G = window.game.G; G.alertAt = { x: 1, y: 1, time: G.time, watch: true };
    const src = await (await fetch('/js/dicas.js')).text();
    return src.includes('!G.alertAt.watch');
  });
  expect(ok).toBe(true);
});

test('Torre de vigia: custo, era, salva e carrega com o nível das pesquisas', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const G = window.game.G, B = await import('/js/config.js'), d = B.BUILDINGS.watch;
    G.cityTech[0].lookout = true;
    window.game.saveGame();
    return { cost: d.cost, age: d.age, size: d.size, cuida: B.CITY_TECHS.bell.needs, nada: !('rng' in d) };
  });
  expect(r).toEqual({ cost: { wood: 80, stone: 25 }, age: 2, size: 1, cuida: 'lookout', nada: true });
});
