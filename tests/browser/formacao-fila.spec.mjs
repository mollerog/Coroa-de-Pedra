// Formações: o grupo anda enquanto se organiza (Linha e Coluna v0.60.6, Retângulo e Caixa v0.62.1); medido por tropa de 8 e 16 soldados
import { test, expect, comecar, avancar } from './fixtures.mjs';

async function medir(jogo, form, n, espalhado = false) {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await avancar(jogo, 1);
  return jogo.evaluate(async ({ form, n, espalhado }) => {
    const E = await import('/js/entities.js'), M = await import('/js/movement.js');
    const G = window.game.G, N = G.map.size, ox = Math.floor(N / 2) - 20, oy = Math.floor(N / 2) - 10;
    for (const r of [...G.resources]) if (r.x >= ox && r.x < ox + 45 && r.y >= oy && r.y < oy + 20) E.removeResource(r);
    for (let y = oy; y < oy + 20; y++) for (let x = ox; x < ox + 45; x++) { const i = y * N + x; G.tile[i] = 0; G.blocked[i] = 0; }
    for (const b of [...G.buildings]) if (b.x >= ox - 3 && b.x < ox + 48 && b.y >= oy - 3 && b.y < oy + 23) b.dead = true;
    G.units = G.units.filter(u => u.team === 0); G.ai.thinkTimer = 1e9;
    const us = [];
    for (let i = 0; i < n; i++) us.push(espalhado ? E.addUnit('soldier', ox + 2 + Math.random() * 10, oy + 4 + Math.random() * 10, 0)
      : E.addUnit('soldier', ox + 2 + (i % 4) * 0.9, oy + 8 + Math.floor(i / 4) * 0.9, 0));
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
  }, { form, n, espalhado });
}

for (const form of ['line', 'column', 'rect', 'box'])
  for (const n of [8, 16]) {
    test(`${form} com ${n}: anda enquanto se organiza`, async ({ jogo }) => {
      const r = await medir(jogo, form, n);
      console.log(`${form} ${n}:`, JSON.stringify(r));
      expect(r.fim).toBeGreaterThan(0);
      expect(r.recuo).toBeLessThan(0.5);        // ninguém recua para entrar na fila (antes: Coluna com 16 recuava 1,9 casa)
      expect(r.prog[8]).toBeGreaterThan(6.5);   // em 8 s o grupo já andou (antes de esperar o grupo se arrumar: Linha 9,6)
    });
  }

// Tropa espalhada (antes o líder esperava o grupo se arrumar: Retângulo 5,4 e Caixa 5,5 casas em 5 s)
for (const form of ['rect', 'box'])
  test(`${form} com 16 espalhados: sai andando`, async ({ jogo }) => {
    const r = await medir(jogo, form, 16, true);
    console.log(`${form} 16 espalhados:`, JSON.stringify(r));
    expect(r.prog[5]).toBeGreaterThan(5.8);
    expect(r.recuo).toBeLessThan(0.5);
  });

// Andar solto (padrão do jogador): ninguém recua ao repetir a ordem, e cada um para numa casa própria em volta do clique
test('solto com 16 espalhados: repetir a ordem não faz recuar e todos chegam', async ({ jogo }) => {
  const r = await medir(jogo, 'loose', 16, true);
  expect(r.fim).toBeGreaterThan(0);
  expect(r.recuo).toBeLessThan(0.5);
  const d = await jogo.evaluate(async () => {
    const M = await import('/js/movement.js'), G = window.game.G, us = G.units.filter(u => u.type === 'soldier' && u.team === 0);
    const x = Math.floor(us[0].x) - 12, y = Math.floor(us[0].y);
    M.moveUnits(us, x, y, 'loose');
    for (let t = 0; t < 2; t += 0.1) window.game.updateGame(0.1);
    const antes = us.map(u => u.x);
    M.moveUnits(us, x, y, 'loose');
    for (let t = 0; t < 1; t += 0.1) window.game.updateGame(0.1);
    const voltou = Math.max(...us.map((u, i) => u.x - antes[i]));
    for (let t = 0; t < 40 && us.some(u => u.state === 'move'); t += 0.1) window.game.updateGame(0.1);
    return { voltou, andando: us.filter(u => u.state === 'move').length, longe: Math.max(...us.map(u => Math.hypot(u.x - x - 0.5, u.y - y - 0.5))) };
  });
  expect(d.voltou).toBeLessThan(0.5);
  expect(d.andando).toBe(0);
  expect(d.longe).toBeLessThan(5);
});

test('grupo formado com Catapulta: o cerco não segura os outros e chega depois na vaga', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), MV = await import('/js/movement.js');
    const G = window.game.G, N = G.map.size, ox = Math.floor(N / 2) - 20, oy = Math.floor(N / 2) - 10;
    for (const o of [...G.resources]) if (o.x >= ox - 1 && o.x < ox + 41 && o.y >= oy - 1 && o.y < oy + 21) E.removeResource(o);
    for (const b of [...G.buildings]) if (b.x + b.size > ox - 1 && b.x < ox + 41 && b.y + b.size > oy - 1 && b.y < oy + 21) E.kill(b);
    for (let y = oy - 1; y < oy + 21; y++) for (let x = ox - 1; x < ox + 41; x++) { const i = y * N + x; G.tile[i] = 0; G.blocked[i] = 0; }
    G.tile = G.tile.slice(); G.units = []; G.fauna = []; G.ai.thinkTimer = 1e9;
    const us = [];
    for (let i = 0; i < 9; i++) us.push(E.addUnit(i < 8 ? 'soldier' : 'catapult', ox + 4 + i % 3, oy + 8 + (i / 3 | 0), 0));
    const run = s => { for (let t = 0; t < s; t += 0.1) window.game.updateGame(0.1); };
    MV.formUnits(us, 'rect'); run(8);
    MV.moveUnits(us, ox + 34, oy + 9, 'player'); run(26);
    const walkers = us.slice(0, 8), cat = us[8];
    const soldiers = walkers.every(u => u.x > ox + 29), behind = cat.x < ox + 28;
    run(30);
    return { soldiers, behind, catX: cat.x - ox, group: MV.isGroup(us) };
  });
  expect(r).toMatchObject({ soldiers: true, behind: true, group: true });
  expect(r.catX).toBeGreaterThan(29);
});

test('botão Formação forma no lugar; o grupo anda guardando as vagas; ordem só para parte tira essa parte', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), MV = await import('/js/movement.js');
    const G = window.game.G, N = G.map.size, ox = Math.floor(N / 2) - 20, oy = Math.floor(N / 2) - 10;
    for (const o of [...G.resources]) if (o.x >= ox - 1 && o.x < ox + 41 && o.y >= oy - 1 && o.y < oy + 21) E.removeResource(o);
    for (const b of [...G.buildings]) if (b.x + b.size > ox - 1 && b.x < ox + 41 && b.y + b.size > oy - 1 && b.y < oy + 21) E.kill(b);
    for (let y = oy - 1; y < oy + 21; y++) for (let x = ox - 1; x < ox + 41; x++) { const i = y * N + x; G.tile[i] = 0; G.blocked[i] = 0; }
    G.tile = G.tile.slice(); G.units = []; G.fauna = []; G.ai.thinkTimer = 1e9;
    const us = [];
    for (let i = 0; i < 12; i++) us.push(E.addUnit(i < 6 ? 'soldier' : 'archer', ox + 4 + i % 4, oy + 8 + (i / 4 | 0), 0));
    const run = s => { for (let t = 0; t < s; t += 0.1) window.game.updateGame(0.1); };
    const shape = () => us.map(u => Math.hypot(u.x - us[0].x, u.y - us[0].y));
    const dev = (a, b) => Math.max(...a.map((d, i) => Math.abs(d - b[i])));
    MV.formUnits(us, 'rect'); run(8);
    const formed = shape(), stopped = us.every(u => u.state === 'idle');
    MV.moveUnits(us, ox + 30, oy + 9, 'player'); run(40);
    const kept = dev(shape(), formed), arrived = us.every(u => u.state === 'idle' && u.x > ox + 25);
    const part = us.slice(0, 3);
    MV.leaveGroups(part);
    return { stopped, kept, arrived, left: part.every(u => !u.grp), rest: MV.isGroup(us.slice(3)), loose: MV.isGroup(part) };
  });
  expect(r.stopped).toBe(true);
  expect(r.arrived).toBe(true);
  expect(r.kept).toBeLessThan(1.2);
  expect(r).toMatchObject({ left: true, rest: true, loose: false });
});
