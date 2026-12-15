// Recurso selecionado (árvore, jazida, fruta) ganha losango no chão, como o contorno dos prédios.
import { test, expect, comecar } from './fixtures.mjs';

test('árvore selecionada desenha o losango no chão', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'debug', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const C = await import('/js/camera.js');
    const G = window.game.G;
    const keep = G.buildings.find(b => b.type === 'keep');
    const t = G.resources.filter(r => r.type === 'tree' || /tree|pine|oak|birch/.test(r.type))
      .sort((a, b) => Math.hypot(a.x - keep.x, a.y - keep.y) - Math.hypot(b.x - keep.x, b.y - keep.y))[0] || G.resources[0];
    const cv = document.querySelector('canvas');
    const [sx, sy] = C.worldToScreen(t.x + 0.5, t.y + 1.0);   // quina de baixo do losango
    const frame = () => new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
    const px = () => { const d = cv.getContext('2d').getImageData(Math.round(sx), Math.round(sy) - 1, 1, 1).data; return [d[0], d[1], d[2]]; };
    window.game.app.paused = false;
    G.selection = []; await frame(); const antes = px();
    G.selection = [t]; await frame(); const depois = px();
    return { antes, depois, tipo: t.type };
  });
  expect(r.depois.every(v => v > 200)).toBe(true);   // traço branco
  expect(r.antes.every(v => v > 200)).toBe(false);
});
