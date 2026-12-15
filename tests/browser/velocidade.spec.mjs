// Velocidades do Debug mestre: 1×, 2×, 4×, 8× (como no Debug IAs); partida normal segue 1, 1,5, 2.
import { test, expect, comecar } from './fixtures.mjs';

const ciclo = jogo => jogo.evaluate(async () => {
  const U = await import('/js/ui.js'), app = window.game.app, v = [app.speed];
  for (let i = 0; i < 5; i++) { U.cycleSpeed(1); v.push(app.speed); }
  return v;
});

test('Debug mestre: velocidades 1, 2, 4, 8 e volta ao 1', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'master', semente: 3 });
  expect(await ciclo(jogo)).toEqual([1, 2, 4, 8, 1, 2]);
});

test('Partida normal continua 1, 1,5, 2', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 3 });
  expect(await ciclo(jogo)).toEqual([1, 1.5, 2, 1, 1.5, 2]);
});

test('Debug mestre em 8×: simula 60 s sem erro e com a IA viva', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'master', semente: 3 });
  const r = await jogo.evaluate(async () => {
    const g = window.game, U = await import('/js/ui.js');
    while (g.app.speed !== 8) U.cycleSpeed(1);
    g.app.paused = false;
    const t0 = g.G.time, steps = Math.ceil(g.app.speed), step = 0.1 * g.app.speed / steps;
    for (let f = 0; f < 600; f++) for (let i = 0; i < steps; i++) g.updateGame(step);
    return { dt: g.G.time - t0, units: g.G.units.length, nan: g.G.units.some(u => !Number.isFinite(u.x) || !Number.isFinite(u.y)) };
  });
  expect(r.dt).toBeGreaterThan(470);
  expect(r.nan).toBe(false);
  expect(r.units).toBeGreaterThan(0);
});
