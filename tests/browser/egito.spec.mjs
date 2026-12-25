// Debug expansão (v0.141.0): arena da expansão egípcia contra 10 inimigos. Fora do jogo base:
// não salva, e a partida seguinte volta ao normal.
import { test, expect, comecar, avancar } from './fixtures.mjs';

test('Debug expansão: as tropas lutam, vencem os 10 inimigos e nada é salvo', async ({ jogo }) => {
  await jogo.evaluate(() => { window.game.startGame('egito'); window.game.app.paused = true; });
  const antes = await jogo.evaluate(async () => {
    const G = window.game.G, C = await import('/js/commands.js'), cam = await import('/js/camera.js');
    const meus = G.units.filter(u => !u.team), foes = G.units.filter(u => u.team === 1);
    G.selection = meus;
    C.attackMoveAt(...cam.worldToScreen(foes[0].x, foes[0].y));
    return { meus: meus.length, foes: foes.length, tipos: new Set(meus.map(u => u.type)).size };
  });
  expect(antes).toEqual({ meus: 19, foes: 10, tipos: 7 });
  await avancar(jogo, 60);
  const r = await jogo.evaluate(() => ({ foes: window.game.G.units.filter(u => u.team === 1).length, won: window.game.G.egypt.won, save: window.game.saveGame() }));
  expect(r).toEqual({ foes: 0, won: true, save: false });
});

test('Debug expansão: recomeçar pela pausa, sair e começar uma partida normal', async ({ jogo }) => {
  await jogo.evaluate(() => window.game.startGame('egito'));
  await avancar(jogo, 1);
  await jogo.click('#btnMenu');
  await jogo.click('#egAgain');
  expect(await jogo.evaluate(() => window.game.G.units.length)).toBe(29);
  await jogo.click('#btnMenu');
  await jogo.click('#resume');
  await jogo.click('#btnMenu');
  await jogo.click('#toTitle');
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await avancar(jogo, 2);
  const r = await jogo.evaluate(() => ({ egypt: !!window.game.G.egypt, classe: document.getElementById('app').classList.contains('egito'), save: window.game.saveGame(), age: window.game.G.age[0], eg: window.game.G.units.filter(u => u.type.startsWith('eg_')).length }));
  expect(r).toEqual({ egypt: false, classe: false, save: true, age: 1, eg: 0 });
});

test('Debug expansão: clicar numa pirâmide seleciona e mostra o nome, mesmo com tropa selecionada', async ({ jogo }) => {
  await jogo.evaluate(() => { window.game.startGame('egito'); });
  await jogo.click('#btnArmy');
  for (const i of [0, 1]) {
    const p = await jogo.evaluate(async i => {
      const cam = await import('/js/camera.js'), G = window.game.G, p = G.egypt.props[i];
      const [x, y] = cam.worldToScreen(p.x + p.size / 2, p.y + p.size / 2);
      const r = document.querySelector('canvas').getBoundingClientRect();
      return { x: r.left + x, y: r.top + y - 50, name: p.name };
    }, i);
    await jogo.mouse.click(p.x, p.y);
    await expect(jogo.locator('#selection')).toContainText(p.name);
  }
});
