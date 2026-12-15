// Formações em Linha e Coluna: o grupo anda enquanto se organiza (v0.60.6); medido por tropa de 8 e 16 soldados
import { test, expect, comecar, avancar } from './fixtures.mjs';

async function medir(jogo, form, n) {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await avancar(jogo, 1);
  return jogo.evaluate(async ({ form, n }) => {
    const E = await import('/js/entities.js'), M = await import('/js/movement.js');
    const G = window.game.G, N = G.map.size, ox = Math.floor(N / 2) - 20, oy = Math.floor(N / 2) - 10;
    for (const r of [...G.resources]) if (r.x >= ox && r.x < ox + 45 && r.y >= oy && r.y < oy + 20) E.removeResource(r);
    for (let y = oy; y < oy + 20; y++) for (let x = ox; x < ox + 45; x++) { const i = y * N + x; G.tile[i] = 0; G.blocked[i] = 0; }
    for (const b of [...G.buildings]) if (b.x >= ox - 3 && b.x < ox + 48 && b.y >= oy - 3 && b.y < oy + 23) b.dead = true;
    G.units = G.units.filter(u => u.team === 0); G.ai.thinkTimer = 1e9;
    const us = [];
    for (let i = 0; i < n; i++) us.push(E.addUnit('soldier', ox + 2 + (i % 4) * 0.9, oy + 8 + Math.floor(i / 4) * 0.9, 0));
    const cx = us.reduce((a, u) => a + u.x, 0) / n, tx = ox + 40, ty = oy + 10;
    const xs0 = us.map(u => u.x), out = { prog: {}, recuo: 0 };
    M.moveUnits(us, tx, ty, form);
    let t = 0, fim = -1;
    for (; t < 60; t += 0.1) {
      window.game.updateGame(0.1);
      us.forEach((u, i) => { out.recuo = Math.max(out.recuo, xs0[i] - u.x); });
      for (const s of [1, 2, 3, 5, 8]) if (Math.abs(t + 0.1 - s) < 0.05) out.prog[s] = +(us.reduce((a, u) => a + u.x, 0) / n - cx).toFixed(1);
      if (us.every(u => u.state !== 'move')) { fim = t; break; }
    }
    out.fim = +fim.toFixed(1);
    return out;
  }, { form, n });
}

for (const form of ['line', 'column'])
  for (const n of [8, 16]) {
    test(`${form} com ${n}: anda enquanto se organiza`, async ({ jogo }) => {
      const r = await medir(jogo, form, n);
      console.log(`${form} ${n}:`, JSON.stringify(r));
      expect(r.fim).toBeGreaterThan(0);
      expect(r.recuo).toBeLessThan(0.5);        // ninguém recua para entrar na fila (antes: Coluna com 16 recuava 1,9 casa)
      expect(r.prog[8]).toBeGreaterThan(6.5);   // em 8 s o grupo já andou (antes de esperar o grupo se arrumar: Linha 9,6)
    });
  }
