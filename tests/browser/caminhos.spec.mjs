// Caminhos de terra: nascem onde os aldeões ficam muito tempo, poucos por time, somem sem uso e voltam no save.
import { test, expect, comecar, avancar } from './fixtures.mjs';

const resumo = () => window.game.G.trails.paths.filter(p => p.team === 0).map(p => ({ cat: p.cat, lvl: p.lvl, seg: p.seen.filter(v => v).length }));

test('Caminhos: nascem depois de um tempo, respeitam o teto, somem sem aldeão e voltam no save', async ({ jogo }, info) => {
  test.setTimeout(120_000);
  await comecar(jogo, { mapa: 'medium', semente: 5 });
  await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), U = await import('/js/units.js'), B = await import('/js/buildings.js');
    const G = window.game.G;
    G.ai.thinkTimer = 1e9;
    G.fog.on = false;
    const keep = G.buildings.find(b => b.team === 0 && b.type === 'keep');
    const d = o => Math.hypot(o.x - keep.x - 2, o.y - keep.y - 2);
    // um aldeão em cada recurso longe da Base: 4 matas separadas, ouro e pedra
    const alvos = [], cortar = (tipo, n) => {
      for (const r of G.resources.filter(r => r.type === tipo && d(r) > 9 && U.exposed(r)).sort((a, b) => d(a) - d(b))) {
        if (alvos.filter(a => a.type === tipo).length >= n) break;
        if (alvos.every(a => a.type !== tipo || Math.hypot(a.x - r.x, a.y - r.y) > 10)) alvos.push(r);
      }
    };
    cortar('tree', 4); cortar('gold', 1); cortar('stone', 1);
    // Depósito junto da mata mais perto: o caminho dela passa por ele
    const t = alvos[0];
    let store = null;
    for (let r = 2; r < 6 && !store; r++) for (let dy = -r; dy <= r && !store; dy++) for (let dx = -r; dx <= r && !store; dx++)
      if (!B.placeProblem('store', t.x + dx, t.y + dy, 0, true) && d({ x: t.x + dx, y: t.y + dy }) < d(t) - 2) store = E.addBuilding('store', t.x + dx, t.y + dy, 0, 1);
    window.__c = { store, tree: { x: t.x, y: t.y } };
    for (const r of alvos) {
      r.amount = 1e9;
      const u = E.addUnit('villager', keep.x - 1, keep.y - 1, 0);
      U.startGather(u, r);
    }
  });
  await avancar(jogo, 60);
  expect(await jogo.evaluate(resumo)).toEqual([]);
  await avancar(jogo, 220);
  const prontos = await jogo.evaluate(resumo);
  expect(prontos.filter(p => p.cat === 'tree')).toHaveLength(2);
  expect(prontos.filter(p => p.cat === 'gold')).toHaveLength(1);
  expect(prontos.filter(p => p.cat === 'stone')).toHaveLength(1);
  expect(prontos.every(p => p.lvl === 4)).toBe(true);
  const passa = await jogo.evaluate(() => {
    const { store, tree } = window.__c;
    const p = window.game.G.trails.paths.find(p => p.cat === 'tree' && Math.hypot(p.x - tree.x, p.y - tree.y) <= 8);
    return Math.min(...p.pts.map(([x, y]) => Math.hypot(x - store.x - store.size / 2, y - store.y - store.size / 2)));
  });
  expect(passa).toBeLessThan(2.5);
  // repintura aos poucos: espera a fila do chão esvaziar e mede o pior quadro
  const custo = await jogo.evaluate(async () => {
    const { groundStats } = await import('/js/render/ground.js');
    let pior = 0;
    for (let i = 0; i < 240; i++) { await new Promise(requestAnimationFrame); pior = Math.max(pior, groundStats.trail || 0); }
    return pior;
  });
  info.annotations.push({ type: 'pior quadro repintando (ms)', description: custo.toFixed(1) });
  console.log('pior quadro repintando (ms):', custo.toFixed(1));
  if (process.env.FOTO) {
    await jogo.evaluate(async () => { const C = await import('/js/camera.js'), S = await import('/js/state.js'), G = window.game.G, k = G.buildings.find(b => b.team === 0 && b.type === 'keep'); S.cam.zoom = 0.85; C.centerOn(k.x + 2, k.y + 6); });
    await jogo.waitForTimeout(1500);
    await jogo.screenshot({ path: process.env.FOTO });
  }
  const antes = await jogo.evaluate(() => JSON.stringify(window.game.G.trails));
  const depois = await jogo.evaluate(async () => { window.game.saveGame(); const S = await import('/js/save.js'); S.loadGame(); return JSON.stringify(window.game.G.trails); });
  expect(depois).toBe(antes);
  await jogo.evaluate(() => { const G = window.game.G; G.ai.thinkTimer = 1e9; for (const u of G.units) { u.state = 'idle'; u.target = null; u.carry = 0; } });
  await avancar(jogo, 260);
  expect(await jogo.evaluate(resumo)).toEqual([]);
});
