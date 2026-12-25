// Floresta densa: menu, passagens reservadas, IA que não tapa a própria saída, passagem murada e salvamento
import { test, expect, comecar } from './fixtures.mjs';

const SEMENTE = 'P-J-F-3';

test('Tipos de mapa: a escolha de cada um no menu é lembrada', async ({ jogo }) => {
  const errados = await jogo.evaluate(async () => {
    const { prefs } = await import('/js/state.js'), { MAP_TYPES } = await import('/js/map.js');
    return Object.keys(MAP_TYPES).filter(t => { prefs.mapType = t; return prefs.mapType !== (MAP_TYPES[t].sea && !MAP_TYPES[t].isles ? 'sea' : t); });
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

test('Clareira escondida: nenhum bicho, guardião ou baú nasce nela', async ({ jogo }) => {
  test.setTimeout(120000);
  let ouro = 0;
  for (const semente of ['P-J-F-1', 'P-J-F-3', 'P-J-F-7', 'P-L-F-9', 'M-J-F-4']) {
    await jogo.evaluate(() => { localStorage.setItem('cp_fauna', 'many'); localStorage.setItem('cp_relics', '1'); });
    await comecar(jogo, { semente, mapa: semente[0] === 'M' ? 'medium' : 'small', terreno: semente[2] === 'J' ? 'fair' : 'free' });
    const r = await jogo.evaluate(async () => {
      const G = window.game.G, P = await import('/js/passagem.js'), dentro = o => P.pocket(Math.floor(o.x) - (o.kind === 'c' ? 1 : 0), Math.floor(o.y) - (o.kind === 'c' ? 1 : 0), 0);   // baú: a casa livre ao lado
      return { ouro: G.resources.filter(o => o.type === 'gold' && P.shutIn(o, 0)).length, bichos: G.fauna.length, guardas: G.guards.length,
        presos: [...G.fauna.filter(a => !['crocodile'].includes(a.type)), ...G.guards, ...G.relics.chests].filter(dentro).map(o => o.type) };
    });
    ouro += r.ouro;
    if (semente[2] === 'J') expect(r.ouro).toBeGreaterThanOrEqual(6);   // abrir mato para um baú não abre a clareira
    expect(r.bichos).toBeGreaterThan(0);
    expect(r.guardas).toBeGreaterThan(0);
    expect(r.presos).toEqual([]);
  }
  expect(ouro).toBeGreaterThan(30);
});

test('Clareira escondida: o aldeão avisa que está cercada e, com o caminho cortado, colhe', async ({ jogo }) => {
  await comecar(jogo, { semente: SEMENTE });
  const r = await jogo.evaluate(async () => {
    const { G } = window.game, P = await import('/js/passagem.js'), W = await import('/js/pathfinding.js'), U = await import('/js/units.js'), E = await import('/js/entities.js'), N = G.map.size;
    const { commandAt } = await import('/js/commands.js'), C = await import('/js/camera.js');
    G.fog.on = false; G.fog.seen.fill(1);
    const v = G.units.find(u => u.team === 0 && u.type === 'villager');
    const ouro = G.resources.filter(o => o.type === 'gold' && P.shutIn(o, 0)).sort((a, b) => Math.hypot(a.x - v.x, a.y - v.y) - Math.hypot(b.x - v.x, b.y - v.y))[0];
    const antes = { caminho: !!W.findPath(v.x, v.y, ouro, false, false, 0), estado: v.state };
    // a ordem direta não manda o aldeão para outro ouro qualquer
    G.selection = [v];
    const s = C.worldToScreen(ouro.x + 0.5, ouro.y + 0.5);
    commandAt(s.x ?? s[0], s.y ?? s[1]);
    antes.alvo = v.target === ouro; antes.aviso = document.getElementById('toast').textContent;
    // quem fica sem ouro também não escolhe o ouro cercado
    v.home = { x: ouro.x, y: ouro.y };
    const auto = U.findNextResource(v, 'gold');
    antes.auto = !!auto && P.shutIn(auto, 0);
    // corta uma fileira de árvores até fora
    for (let k = 1; k < 20 && P.shutIn(ouro, 0); k++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = ouro.x + dx * k, y = ouro.y + dy * k, o = x > 0 && y > 0 && x < N && y < N && G.objectAt[y * N + x];
      if (o && o.type === 'tree') E.removeResource(o);
    }
    U.startGather(v, ouro);
    const tinha = ouro.amount;
    for (let t = 0; t < 900 && ouro.amount === tinha; t++) window.game.updateGame(0.1);
    return { antes, cercado: P.shutIn(ouro, 0), colheu: ouro.amount < tinha };
  });
  expect(r.antes.caminho).toBe(false);
  expect(r.antes.alvo).toBe(false);
  expect(r.antes.aviso).toContain('Cercado pela mata');
  expect(r.antes.auto).toBe(false);
  expect(r.cercado).toBe(false);
  expect(r.colheu).toBe(true);
});

test('Clareira escondida: a IA não manda aldeão ao ouro cercado', async ({ jogo }) => {
  test.setTimeout(120000);
  await comecar(jogo, { nivel: 'hard', semente: SEMENTE });
  const r = await jogo.evaluate(async () => {
    const G = window.game.G, P = await import('/js/passagem.js');
    let mandou = 0, ouro = 0;
    G.aiSeen.fill(1);
    while (G.time < 12 * 60 && !G.over) {
      window.game.updateGame(0.1);
      if (Math.round(G.time * 10) % 20) continue;
      for (const u of G.units) if (u.team === 1 && u.state === 'gather' && u.target?.type === 'gold') { ouro++; if (P.shutIn(u.target, 1, u)) mandou++; }
    }
    return { mandou, ouro };
  });
  expect(r.ouro).toBeGreaterThan(0);
  expect(r.mandou).toBe(0);
});
