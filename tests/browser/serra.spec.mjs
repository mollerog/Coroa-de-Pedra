// Montanhas e ravinas: menu, desenho sem erro, salvar e continuar, e o tiro por cima
import { test, expect, comecar } from './fixtures.mjs';

for (const [tipo, letra] of [['mountains', 'Y'], ['ravines', 'K']]) {
  test(`${tipo}: partida pelo código tem serra, desenha, salva e volta igual`, async ({ jogo }) => {
    await jogo.evaluate(() => localStorage.setItem('cp_map', 'medium'));
    await comecar(jogo, { semente: `M-J-${letra}-5` });
    const r = await jogo.evaluate(async () => {
      const S = await import('/js/save.js'), C = await import('/js/camera.js'), R = await import('/js/render/renderer.js');
      let G = window.game.G;
      const N = G.map.size, i = G.serra.findIndex(v => v), antes = G.serra.join('');
      C.centerOn(i % N, Math.floor(i / N)); R.render();
      window.game.saveGame(); S.loadGame(); G = (await import('/js/state.js')).G;
      return { tipo: G.map.type, serra: G.serra.join('') === antes && G.serraOn, bloqueia: G.blocked[i] };
    });
    expect(r).toEqual({ tipo, serra: true, bloqueia: 1 });
  });
}
