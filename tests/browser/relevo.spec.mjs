// Relevo: tropa sobe pela rampa, paredão fecha, clique acerta na altura, prédio não vai na rampa, save mantém
import { test, expect, comecar } from './fixtures.mjs';

const achar = () => {   // uma rampa no meio do mapa, com chão livre antes e topo andável depois
  const G = window.game.G, N = G.map.size;
  for (let i = 0; i < N * N; i++) if (G.rel[i] >= 4) {
    const rx = i % N, ry = (i - rx) / N, c = G.rel[i];
    const [dx, dy] = c === 4 ? [1, 0] : c === 5 ? [-1, 0] : c === 6 ? [0, 1] : [0, -1];
    const sx = rx - dx * 3, sy = ry - dy * 3, tx = rx + dx * 3, ty = ry + dy * 3;
    if ([sx, sy, tx, ty].every(v => v >= 2 && v < N - 2) && G.rel[ty * N + tx] === 1 && !G.blocked[sy * N + sx] && !G.objectAt[ty * N + tx]) return { rx, ry, dx, dy, sx, sy, tx, ty };
  }
  return null;
};

test('Relevo: o aldeão sobe pela rampa, o clique na altura volta à mesma casa e a unidade é clicável lá em cima', async ({ jogo }) => {
  await comecar(jogo, { semente: 'P-J-H-17' });
  const r = await jogo.evaluate(async fn => {
    const S = await import('/js/state.js'), C = await import('/js/camera.js'), R = await import('/js/relief.js'), cmd = await import('/js/commands.js'), sel = await import('/js/selection.js');
    const p = new Function('return (' + fn + ')()')();
    const G = S.G, u = G.units.find(x => x.team === 0 && x.type === 'villager');
    u.x = p.sx + 0.5; u.y = p.sy + 0.5; S.cam.zoom = 1; C.centerOn(p.rx, p.ry); G.selection = [u];
    const [sx, sy] = C.worldToScreenH(p.tx + 0.5, p.ty + 0.5), volta = C.screenToWorld(sx, sy);
    cmd.commandAt(sx, sy);
    for (let k = 0; k < 400; k++) window.game.updateGame(0.1);
    const [ux, uy] = C.worldToScreenH(u.x, u.y);
    return { volta, fim: [u.x, u.y], alt: R.elevAt(u.x, u.y), clicavel: sel.unitAtScreen(ux, uy - 12, 0) === u, alvo: [p.tx + 0.5, p.ty + 0.5] };
  }, achar.toString());
  expect(Math.hypot(r.volta[0] - r.alvo[0], r.volta[1] - r.alvo[1])).toBeLessThan(0.2);
  expect(Math.hypot(r.fim[0] - r.alvo[0], r.fim[1] - r.alvo[1])).toBeLessThan(1.5);
  expect(r.alt).toBe(1);
  expect(r.clicavel).toBe(true);
});

test('Relevo: paredão e rampa não aceitam prédio (rampa aceita muralha) e o relevo sobrevive ao save', async ({ jogo }) => {
  await comecar(jogo, { semente: 'P-J-H-17' });
  const r = await jogo.evaluate(async () => {
    const G = window.game.G, B = await import('/js/buildings.js'), V = await import('/js/save.js'), N = G.map.size;
    G.fog.on = false; for (let i = 0; i < G.fog.seen.length; i++) G.fog.seen[i] = 1;
    if (G.aiSeen) G.aiSeen.fill(1);
    const ir = G.rel.findIndex(v => v >= 4), iw = G.rel.findIndex(v => v === 2);
    const out = { rampa: B.placeProblem('house', ir % N, (ir / N) | 0, 0), parede: B.placeProblem('house', iw % N, (iw / N) | 0, 0), muralha: B.placeProblem('palisade', ir % N, (ir / N) | 0, 0), antes: Array.from(G.rel) };
    window.game.saveGame();
    out.carregou = V.loadGame();
    const G2 = window.game.G;
    out.igual = Array.from(G2.rel).every((v, i) => v === out.antes[i]);
    out.bloqueado = G2.blocked[iw];
    return out;
  });
  expect(r.rampa).toContain('rampa');
  expect(r.parede).toContain('paredão');
  expect(r.muralha).not.toContain('rampa');
  expect(r.carregou).toBe(true);
  expect(r.igual).toBe(true);
  expect(r.bloqueado).toBe(1);
});

test('Relevo: o mapa desenha com névoa ligada, em vários zooms, sem erro', async ({ jogo }) => {
  await comecar(jogo, { semente: 'P-J-H-17' });
  const ok = await jogo.evaluate(async () => {
    const S = await import('/js/state.js');
    for (const z of [1.5, 1, 0.6, 0.45]) { S.cam.zoom = z; window.game.updateGame(0.1); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }
    return true;
  });
  expect(ok).toBe(true);   // o fixture falha com qualquer erro de console
});

test('Relevo 2 níveis: o aldeão sobe pela rampa 1→2, o clique volta à mesma casa e desenha com névoa', async ({ jogo }) => {
  await comecar(jogo, { semente: 'M-J-H-62' });
  const r = await jogo.evaluate(async () => {
    const S = await import('/js/state.js'), C = await import('/js/camera.js'), R = await import('/js/relief.js'), cmd = await import('/js/commands.js');
    const G = S.G, N = G.map.size;
    let p = null;
    for (let i = 0; i < N * N && !p; i++) if (G.rel[i] >= 9) {
      const rx = i % N, ry = (i - rx) / N, c = G.rel[i], [dx, dy] = c === 9 ? [1, 0] : c === 10 ? [-1, 0] : c === 11 ? [0, 1] : [0, -1];
      const sx = rx - dx * 2, sy = ry - dy * 2, tx = rx + dx * 2, ty = ry + dy * 2;
      if (G.rel[sy * N + sx] === 1 && G.rel[ty * N + tx] === 3 && !G.objectAt[ty * N + tx] && !G.objectAt[sy * N + sx]) p = { rx, ry, sx, sy, tx, ty };
    }
    if (!p) return { sem: true };
    const u = G.units.find(x => x.team === 0 && x.type === 'villager');
    u.x = p.sx + 0.5; u.y = p.sy + 0.5; S.cam.zoom = 1; C.centerOn(p.rx, p.ry); G.selection = [u];
    const [sx, sy] = C.worldToScreenH(p.tx + 0.5, p.ty + 0.5), volta = C.screenToWorld(sx, sy);
    cmd.commandAt(sx, sy);
    for (let k = 0; k < 300; k++) window.game.updateGame(0.1);
    for (const z of [1.5, 1, 0.6, 0.45]) { S.cam.zoom = z; window.game.updateGame(0.1); await new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q))); }
    return { volta, fim: [u.x, u.y], alt: R.elevAt(u.x, u.y), alvo: [p.tx + 0.5, p.ty + 0.5] };
  });
  expect(r.sem).toBeUndefined();
  expect(Math.hypot(r.volta[0] - r.alvo[0], r.volta[1] - r.alvo[1])).toBeLessThan(0.2);
  expect(Math.hypot(r.fim[0] - r.alvo[0], r.fim[1] - r.alvo[1])).toBeLessThan(1.5);
  expect(r.alt).toBe(2);
});
