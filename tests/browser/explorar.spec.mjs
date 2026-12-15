// Explorar sozinho (v0.60.0): revela o mapa, evita o inimigo, recua se atacado.
import { test, expect, comecar, avancar } from './fixtures.mjs';

const vistas = jogo => jogo.evaluate(() => window.game.G.fog.seen.reduce((a, v) => a + v, 0));
const ligar = jogo => jogo.evaluate(async () => {
  const E = await import('/js/explorar.js'), G = window.game.G;
  const u = G.units.find(v => v.team === 0 && v.type === 'scout');
  E.setExplore([u], true);
  return u.explore;
});

test('Explorar: revela o mapa aos poucos e nunca chega perto da Base inimiga', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const antes = await vistas(jogo);
  expect(await ligar(jogo)).toBe(true);
  let minDist = 1e9;
  for (let i = 0; i < 12; i++) {
    await avancar(jogo, 10);
    const d = await jogo.evaluate(() => {
      const G = window.game.G, u = G.units.find(v => v.team === 0 && v.type === 'scout'), c = G.buildings.find(b => b.team === 1 && b.type === 'camp');
      return u ? Math.hypot(u.x - c.x - 2, u.y - c.y - 2) : 1e9;
    });
    minDist = Math.min(minDist, d);
  }
  expect(await vistas(jogo)).toBeGreaterThan(antes + 150);
  expect(minDist).toBeGreaterThan(13);
});

test('Explorar: atacado, volta à Base; atacado de novo, desliga', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await ligar(jogo);
  await avancar(jogo, 20);
  const longe = await jogo.evaluate(() => {
    const G = window.game.G, u = G.units.find(v => v.team === 0 && v.type === 'scout'), k = G.buildings.find(b => b.team === 0 && b.type === 'keep');
    u.exBack = false; u.exWait = 0; u.lastHit = G.time;
    return Math.hypot(u.x - k.x - 2, u.y - k.y - 2);
  });
  await avancar(jogo, 1);
  expect(await jogo.evaluate(() => window.game.G.units.find(v => v.team === 0 && v.type === 'scout').exBack)).toBe(true);
  await avancar(jogo, 15);
  const perto = await jogo.evaluate(() => {
    const G = window.game.G, u = G.units.find(v => v.team === 0 && v.type === 'scout'), k = G.buildings.find(b => b.team === 0 && b.type === 'keep');
    return Math.hypot(u.x - k.x - 2, u.y - k.y - 2);
  });
  expect(perto).toBeLessThan(Math.max(8, longe));
  // Segundo ataque na janela: desliga
  await avancar(jogo, 60);
  await jogo.evaluate(() => { const G = window.game.G, u = G.units.find(v => v.team === 0 && v.type === 'scout'); u.exBack = false; u.exWait = 0; u.lastHit = G.time; });
  await avancar(jogo, 1);
  expect(await jogo.evaluate(() => window.game.G.units.find(v => v.team === 0 && v.type === 'scout').explore)).toBe(false);
});

test('Explorar: o botão aparece com a névoa e a tecla X alterna', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await jogo.evaluate(async () => {
    const G = window.game.G, ui = await import('/js/ui.js');
    G.selection = [G.units.find(v => v.team === 0 && v.type === 'scout')];
    ui.refreshActions(); ui.updateUI();
  });
  await expect(jogo.locator('[data-action="explore"]')).toHaveCount(1);
  await jogo.evaluate(async () => { (await import('/js/ui.js')).toggleExplore(); });
  expect(await jogo.evaluate(() => window.game.G.selection[0].explore)).toBe(true);
  await jogo.evaluate(async () => { (await import('/js/ui.js')).toggleExplore(); });
  expect(await jogo.evaluate(() => window.game.G.selection[0].explore)).toBe(false);
});
