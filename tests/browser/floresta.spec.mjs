// Floresta densa: menu, passagens reservadas, IA que não tapa a própria saída, passagem murada e salvamento
import { test, expect, comecar } from './fixtures.mjs';

const SEMENTE = 'P-J-F-3';

test('Tipos de mapa: a escolha de cada um no menu é lembrada', async ({ jogo }) => {
  const errados = await jogo.evaluate(async () => {
    const { prefs } = await import('/js/state.js'), { MAP_TYPES } = await import('/js/map.js');
    return Object.keys(MAP_TYPES).filter(t => { prefs.mapType = t; return prefs.mapType !== t; });
  });
  expect(errados).toEqual([]);
});

test('Floresta densa pelo menu: mata fechada e código com a letra F', async ({ jogo }) => {
  await jogo.evaluate(async () => (await import('/js/ui.js')).showIntro('new'));
  await expect(jogo.locator('[data-maptype="forest"]')).toContainText('Floresta densa');
  await jogo.locator('[data-maptype="forest"]').click();
  await comecar(jogo, { semente: 3 });
  const r = await jogo.evaluate(async () => {
    const G = window.game.G, { mapCode } = await import('/js/map.js');
    return { codigo: mapCode(G.map), mata: G.resources.filter(o => o.type === 'tree').length / G.tile.length };
  });
  expect(r.codigo).toMatch(/^P-J-F-\d+$/);
  expect(r.mata).toBeGreaterThan(0.45);
});

test('Passagem reservada: recusa casa dos dois lados e aceita muralha', async ({ jogo }) => {
  await comecar(jogo, { semente: SEMENTE });
  const r = await jogo.evaluate(async () => {
    const G = window.game.G, B = await import('/js/buildings.js'), N = G.map.size;
    G.fog.on = false; G.fog.seen.fill(1); G.aiSeen.fill(1);
    // longe das Bases: ali a recusa seria pela distância
    const i = [...G.lane].findIndex((v, k) => { const x = k % N, y = (k / N) | 0; return v === 2 && !G.blocked[k] && !G.objectAt[k] && Math.abs(x + y - N) < 8; });
    const x = i % N, y = (i / N) | 0;
    return { casa: B.placeProblem('house', x, y, 0), ia: B.placeProblem('house', x, y, 1), muralha: B.placeProblem('palisade', x, y, 0) };
  });
  expect(r.casa).toContain('passagem da mata');
  expect(r.ia).toContain('passagem da mata');
  expect(r.muralha).toBe('');
});

test('IA não fecha a própria saída; o jogador pode', async ({ jogo }) => {
  await comecar(jogo, { semente: SEMENTE });
  const r = await jogo.evaluate(async () => {
    const G = window.game.G, B = await import('/js/buildings.js'), E = await import('/js/entities.js'), P = await import('/js/passagem.js'), N = G.map.size;
    G.fog.on = false; G.fog.seen.fill(1); G.aiSeen.fill(1);
    G.units = [];
    // corredor fechado por árvores com uma casa no fundo: x..x+1 livre, saída só por um lado
    G.lane.fill(0); G.blocked.fill(1); G.objectAt.fill(null); G.buildings = G.buildings.filter(b => b.base || b.type === 'keep' || b.type === 'camp');
    for (let y = 20; y < 32; y++) for (let x = 24; x < 26; x++) G.blocked[y * N + x] = 0;
    G.lane[31 * N + 24] = G.lane[31 * N + 25] = 2;
    E.addBuilding('house', 24, 20, 1, true); E.addBuilding('house', 24, 20, 0, true);
    return { meio: P.sealsWay(24, 25, 2, 1), fundo: P.sealsWay(24, 22, 2, 1), ia: B.placeProblem('house', 24, 25, 1), jogador: B.placeProblem('house', 24, 25, 0) };
  });
  expect(r.meio).toBe(true);
  expect(r.ia).toContain('própria saída');
  expect(r.jogador).not.toContain('própria saída');
});

test('Passagens todas muradas pelo jogador: a IA quebra a muralha', async ({ jogo }) => {
  test.setTimeout(120000);
  await comecar(jogo, { nivel: 'hard', semente: SEMENTE });
  const r = await jogo.evaluate(async () => {
    const G = window.game.G, E = await import('/js/entities.js'), P = await import('/js/pathfinding.js'), N = G.map.size;
    const minha = G.buildings.find(b => b.team === 0), dela = G.buildings.find(b => b.team === 1);
    const cx = minha.x + minha.size / 2, cy = minha.y + minha.size / 2;
    // anel de muralha em volta da clareira do jogador, nas casas livres
    const pecas = [];
    for (let i = 0; i < N * N; i++) {
      const x = i % N, y = (i / N) | 0, d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (d >= 9.5 && d < 11.5 && !G.blocked[i] && G.tile[i] !== 1) pecas.push(E.addBuilding('wall', x, y, 0, true));
    }
    const antes = !!P.findPath(dela.x - 1, dela.y - 1, minha, false, false, 1);
    // exército pronto e a Base já conhecida: só interessa o que ela faz com a passagem fechada
    for (let k = 0; k < 16; k++) E.addUnit(k % 4 ? 'soldier' : 'archer', dela.x - 2 - (k % 4), dela.y - 2 - (k >> 2), 1);
    G.aiSeen.fill(1);
    let quebrou = -1;
    while (G.time < 15 * 60 && !G.over) { window.game.updateGame(0.1); if (pecas.some(b => b.dead)) { quebrou = G.time / 60; break; } }
    return { pecas: pecas.length, antes, quebrou, feridas: pecas.filter(b => b.hp < b.maxHp).length };
  });
  console.log(`passagem murada: ${JSON.stringify(r)}`);
  expect(r.antes).toBe(false);
  expect(r.quebrou).toBeGreaterThan(0);
});

test('Salvar e carregar mantém passagens, árvores e a Serraria; árvore comum vai compacta', async ({ jogo }) => {
  await comecar(jogo, { semente: SEMENTE });
  const r = await jogo.evaluate(async () => {
    const S = await import('/js/save.js'), E = await import('/js/entities.js'), st = await import('/js/state.js');
    const G = window.game.G, arv = G.resources.filter(o => o.type === 'tree');
    arv[0].amount = 37;
    const q = arv.find(a => [[1, 0], [0, 1], [1, 1]].every(([i, j]) => st.G.objectAt[(a.y + j) * G.map.size + a.x + i]?.type === 'tree'));
    E.addBuilding('sawmill', q.x, q.y, 0, true);
    const foto = g => JSON.stringify([g.resources.map(o => [o.id, o.kind, o.type, o.x, o.y, o.size, o.amount, o.sawId || 0]), [...g.lane], [...g.blocked]]);
    const antes = foto(st.G);
    S.saveGame();
    const cru = JSON.parse(localStorage.getItem('cp_save'));
    const carregou = S.loadGame();
    return { igual: foto(st.G) === antes, carregou, compactas: cru.resources.filter(Array.isArray).length, arvores: arv.length };
  });
  expect(r.carregou).not.toBe(false);
  expect(r.igual).toBe(true);
  expect(r.compactas).toBeGreaterThan(r.arvores - 10);
});
