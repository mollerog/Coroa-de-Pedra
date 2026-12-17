// Rio com pontes: tipo no menu/código, ponte andável e que não aceita prédio (só muralha), tropa cruza em grupo
import { test, expect, comecar, avancar } from './fixtures.mjs';

test('Rio: partida começa com rio, pontes andáveis e o código com a letra R', async ({ jogo }) => {
  await comecar(jogo, { semente: 'P-J-R-6' });
  const r = await jogo.evaluate(() => {
    const G = window.game.G, N = G.map.size, t = G.tile;
    return { tipo: G.map.type, agua: t.filter(v => v === 1).length, ponte: t.filter(v => v === 4).length,
      ponteBloqueada: [...t].some((v, i) => v === 4 && G.blocked[i]), recursoNaPonte: G.resources.some(x => t[x.y * N + x.x] === 4) };
  });
  expect(r.tipo).toBe('river');
  expect(r.agua).toBeGreaterThan(50);
  expect(r.ponte).toBeGreaterThan(8);
  expect(r.ponteBloqueada).toBe(false);
  expect(r.recursoNaPonte).toBe(false);
});

test('Rio: ponte não aceita prédio, mas aceita muralha (pode fechar a ponte)', async ({ jogo }) => {
  await comecar(jogo, { semente: 'P-J-R-6' });
  const r = await jogo.evaluate(async () => {
    const G = window.game.G, B = await import('/js/buildings.js'), N = G.map.size;
    G.fog.on = false; for (let i = 0; i < G.fog.seen.length; i++) G.fog.seen[i] = 1;
    if (G.aiSeen) G.aiSeen.fill(1);
    const i = [...G.tile].findIndex((v, k) => v === 4 && !G.objectAt[k]), x = i % N, y = (i / N) | 0;
    return { casa: B.placeProblem('house', x, y, 0), muralha: B.placeProblem('palisade', x, y, 0) };
  });
  expect(r.casa).toContain('ponte');
  expect(r.muralha).not.toContain('ponte');
});

async function cruzar(jogo, sentido) {
  return jogo.evaluate(async sentido => {
    const G = window.game.G, E = await import('/js/entities.js'), MV = await import('/js/movement.js'), N = G.map.size, t = G.tile;
    const pontes = []; for (let i = 0; i < t.length; i++) if (t[i] === 4) pontes.push([i % N, (i / N) | 0]);
    const [bx, by] = pontes[Math.floor(pontes.length / 2)];
    // margens: anda na diagonal (1,1) a partir da ponte até sair do rio
    const margem = d => { let x = bx, y = by; while (x > 2 && y > 2 && x < N - 3 && y < N - 3 && (t[y * N + x] === 1 || t[y * N + x] === 4)) { x += d; y += d; } return [x + 3 * d, y + 3 * d]; };
    const [ax, ay] = margem(-1), [cx, cy] = margem(1);
    for (const r of [...G.resources]) if (Math.hypot(r.x - ax, r.y - ay) < 6 || Math.hypot(r.x - cx, r.y - cy) < 6) E.removeResource(r);
    G.units = G.units.filter(u => u.team === 0 || u.dead); G.ai.thinkTimer = 1e9;
    const [sx, sy, tx, ty] = sentido > 0 ? [ax, ay, cx, cy] : [cx, cy, ax, ay];
    const us = []; for (let i = 0; i < 12; i++) us.push(E.addUnit('soldier', sx + (i % 3) * 0.6, sy + Math.floor(i / 3) * 0.6, 0));
    MV.moveUnits(us, tx, ty, 'rect');
    let done = -1;
    for (let s = 0; s < 70; s += 0.1) {
      window.game.updateGame(0.1);
      if (us.every(u => Math.hypot(u.x - tx, u.y - ty) < 4)) { done = s; break; }
    }
    return { done, longe: us.map(u => +Math.hypot(u.x - tx, u.y - ty).toFixed(1)).filter(d => d >= 4) };
  }, sentido);
}

test('Rio: tropa de 12 atravessa a ponte nos dois sentidos', async ({ jogo }) => {
  await comecar(jogo, { semente: 'P-J-R-6' });
  await avancar(jogo, 1);
  for (const sentido of [1, -1]) {
    const r = await cruzar(jogo, sentido);
    console.log(`ponte, sentido ${sentido}: ${r.done.toFixed(1)} s`);
    expect(r.done, `não chegaram: ${JSON.stringify(r.longe)}`).toBeGreaterThan(0);
    expect(r.done).toBeLessThan(60);
  }
});
