// Muralha e portões na diagonal (v0.111.0)
import { test, expect, comecar } from './fixtures.mjs';

// Quadrado limpo de 30 casas no meio do mapa; devolve o canto
async function campo(jogo) {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  return jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), G = window.game.G, N = G.map.size, o = Math.floor(N / 2) - 15;
    window.game.app.paused = true;
    for (const r of [...G.resources]) if (r.x >= o && r.x < o + 30 && r.y >= o && r.y < o + 30) E.removeResource(r);
    for (let y = o; y < o + 30; y++) for (let x = o; x < o + 30; x++) { const i = y * N + x; G.tile[i] = 0; if (!G.objectAt[i]) G.blocked[i] = 0; G.rel[i] = 0; }
    G.units = G.units.filter(u => u.team === 0 && u.type === 'villager'); G.fauna = []; G.ai.thinkTimer = 1e9; G.fog.on = false;
    for (const u of G.units) { u.x = o + 1.5; u.y = o + 1.5; u.state = 'idle'; u.path = null; }
    return o;
  });
}

test('traço: um trecho reto e um na diagonal, com uma quina; Girar troca a quina de lado', async ({ jogo }) => {
  const r = await jogo.evaluate(async () => {
    const { lineTiles } = await import('/js/buildings.js');
    return { diag: lineTiles(0, 0, 3, -3), misto: lineTiles(0, 0, 4, 2), antes: lineTiles(0, 0, 4, 2, true), reto: lineTiles(2, 5, 2, 2), ponto: lineTiles(1, 1, 1, 1) };
  });
  expect(r.diag).toEqual([[0, 0], [1, -1], [2, -2], [3, -3]]);
  expect(r.misto).toEqual([[0, 0], [1, 0], [2, 0], [3, 1], [4, 2]]);
  expect(r.antes).toEqual([[0, 0], [1, 1], [2, 2], [3, 2], [4, 2]]);
  expect(r.reto).toEqual([[2, 5], [2, 4], [2, 3], [2, 2]]);
  expect(r.ponto).toEqual([[1, 1]]);
});

for (const eixo of ['e', 'v']) {
  test(`eixo ${eixo}: muralha diagonal fechada não deixa ninguém passar pelas quinas`, async ({ jogo }) => {
    const o = await campo(jogo);
    const r = await jogo.evaluate(async ({ o, eixo }) => {
      const E = await import('/js/entities.js'), M = await import('/js/movement.js'), { findPath } = await import('/js/pathfinding.js'), { stepFree, WALL_STEP } = await import('/js/state.js');
      const G = window.game.G, [dx, dy] = WALL_STEP[eixo], cx = o + 15, cy = o + 15, dentro = new Set();
      // losango fechado em volta de (cx, cy): só peças que se tocam pela ponta
      for (let k = 0; k < 6; k++) for (const [x, y] of [[cx - 6 + k, cy - k], [cx + k, cy - 6 + k], [cx + 6 - k, cy + k], [cx - k, cy + 6 - k]]) E.addBuilding('wall', x, y, 0, 1);
      const us = []; for (let i = 0; i < 16; i++) us.push(E.addUnit('soldier', cx + 0.5 + (i % 4 - 1.5) * 0.7, cy + 0.5 + (Math.floor(i / 4) - 1.5) * 0.7, i % 2));
      const caminho = findPath(cx, cy, { x: cx + dx * 9, y: cy + dy * 9 }, true, false, 0);
      const pressao = [[11, 0], [0, 11], [-11, 3], [8, 8]]; let fora = 0;
      for (const [px, py] of pressao) {
        M.moveUnits(us.filter(u => u.team === 0), cx + px, cy + py, 'rect');
        for (let t = 0; t < 12; t += 0.05) {
          for (const u of us) M.stepTowards(u, cx + px, cy + py, 0.05);   // empurra em linha reta contra a quina
          M.separateUnits(0.05); for (const u of us) if (u.state === 'move') M.updateMove(u, 0.05);
        }
        fora += us.filter(u => Math.abs(u.x - cx - 0.5) + Math.abs(u.y - cy - 0.5) > 6.1).length;
      }
      return { caminho, fora, passo: stepFree(cx - 5 + 0.99, cy + 0.01, cx - 5 + 1.01, cy - 0.01, 0), quina: stepFree(cx - 5.01 + 0, cy - 0.01, cx - 4.99, cy + 0.01, 0) };
    }, { o, eixo });
    expect(r.caminho).toBeNull();
    expect(r.fora).toBe(0);
    expect(r.quina).toBe(false);
  });

  test(`eixo ${eixo}: portão simples e largo na diagonal deixam passar só o dono`, async ({ jogo }) => {
    const o = await campo(jogo);
    const r = await jogo.evaluate(async ({ o, eixo }) => {
      const E = await import('/js/entities.js'), B = await import('/js/buildings.js'), M = await import('/js/movement.js'), { findPath } = await import('/js/pathfinding.js'), { WALL_STEP } = await import('/js/state.js');
      const G = window.game.G, [dx, dy] = WALL_STEP[eixo], cx = o + 15, cy = o + 15, N = G.map.size;
      G.age[0] = 5; Object.assign(G.res, { food: 9e3, wood: 9e3, gold: 9e3, stone: 9e3 });
      const saida = [];
      for (const [tipo, casas] of [['stonegate', 1], ['widestonegate', 3]]) {
        for (const b of [...G.buildings]) if (b.wall || b.gate) E.kill(b);
        for (let k = -N; k <= N; k++) { const x = cx + dx * k, y = cy + dy * k; if (x >= 0 && y >= 0 && x < N && y < N && !G.objectAt[y * N + x]) E.addBuilding('wall', x, y, 0, 1); }
        // o resto do mapa além do campo fica fechado: a única passagem é o portão
        G.placing = tipo; const motivo = B.placeProblem(tipo, cx, cy); const pos = B.placeBuilding(cx + 0.5, cy + 0.5);
        const obras = G.buildings.filter(b => b.gate); for (const b of obras) { b.progress = 1; b.hp = b.maxHp; }
        G.placing = null;
        const [nx, ny] = [dy, dx].map((v, i) => i ? -v : v), n = eixo === 'e' ? [1, 1] : [1, -1];
        const ida = [cx + n[0] * 5, cy + n[1] * 5], volta = [cx - n[0] * 5, cy - n[1] * 5];
        const us = []; for (let i = 0; i < 8; i++) us.push(E.addUnit('soldier', volta[0] + 0.5 + (i % 3 - 1) * 0.8, volta[1] + 0.5 + (Math.floor(i / 3) - 1) * 0.8, 0));
        M.moveUnits(us, ...ida, 'rect');
        let t = 0; const passou = u => (u.x - cx - 0.5) * n[0] + (u.y - cy - 0.5) * n[1] > 2;
        for (; t < 40 && !us.every(passou); t += 0.1) window.game.updateGame(0.1);
        const inimigo = findPath(...volta, { x: ida[0], y: ida[1] }, true, false, 1);
        saida.push({ tipo, motivo, pos, pecas: obras.length, eixo: obras[0].wax ?? null, casas, passaram: us.filter(passou).length, tempo: +t.toFixed(1), barrado: !inimigo || inimigo.length > 30 });
        for (const u of us) u.dead = true; G.units = G.units.filter(u => !u.dead);
      }
      return saida;
    }, { o, eixo });
    console.log(JSON.stringify(r));
    for (const c of r) {
      expect(c).toMatchObject({ motivo: '', pos: true, pecas: c.casas, passaram: 8, barrado: true });
      expect(c.tempo).toBeLessThan(25);
    }
    expect(r[1].eixo).toBe(eixo);
  });
}

test('escadinha de partida salva continua sem ligar na diagonal; só peças que se tocam pela ponta ligam', async ({ jogo }) => {
  const r = await jogo.evaluate(async () => {
    const { linksAt } = await import('/js/state.js');
    const l = casas => { const h = new Set(casas.map(String)); return linksAt(0, 0, (x, y) => h.has(`${x},${y}`)).map(Number).join(''); };
    return { escada: l([[1, 0], [1, 1], [0, -1]]), ponta: l([[1, 1], [-1, -1]]), quina: l([[-1, 0], [1, -1]]) };
  });
  expect(r).toEqual({ escada: '01100000', ponta: '00000011', quina: '10000100' });
});
