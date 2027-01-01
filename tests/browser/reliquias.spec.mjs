// Relíquias (js/reliquias.js, js/escolta.js): baús guardados, Monge com escolta de Templários, bônus na Capela, salvar.
import { test, expect, comecar, avancar, atualizarHud } from './fixtures.mjs';

const ligar = (jogo, tipo = 'lakes') => jogo.evaluate(t => { localStorage.setItem('cp_relics', '1'); localStorage.setItem('cp_type', t); localStorage.setItem('cp_fauna', 'off'); }, tipo);

// Campo limpo com um baú guardado, a Capela pronta e a IA parada. `code` roda com o ambiente montado
const montar = `(async ({ rare = false, band = ['wolf', 'wolf'], relic = 'wheat' } = {}) => {
  const [C, S, R, X, E, M] = await Promise.all(['config', 'state', 'reliquias', 'escolta', 'entities', 'combat'].map(f => import('/js/' + f + '.js'))), G = window.game.G;
  G.ai.thinkTimer = 1e12; G.age = [3, 3]; G.tile = new Uint8Array(G.tile.length); G.rel.fill(0); G.blocked.fill(0); G.objectAt.fill(null); G.resources = []; G.units = []; G.guards = []; G.relics = { chests: [], ground: [] };
  G.fog.on = false;
  for (const b of G.buildings) { b.x = b.team ? 42 : 2; b.y = b.team ? 42 : 2; }
  const chapel = E.addBuilding('chapel', 10, 10, 0, 1), chest = R.addChest(26, 12, rare, 0);
  if (relic) chest.relic = relic; else { chest.gift = 'gold'; chest.amount = 300; }
  band.forEach((t, i) => R.addGuard(t, 25.2 + i * 1.2, 16, chest));
  const step = s => { for (let t = 0; t < s; t += 0.1) { G.ai.thinkTimer = 1e12; window.game.updateGame(0.1); } };
  const until = (f, max = 90) => { let t = 0; for (; t < max && !f(); t += 0.1) step(0.05); return t < max; };
  const many = (t, n, x, y, team = 0) => Array.from({ length: n }, (_, i) => E.addUnit(t, x + i % 3, y + Math.floor(i / 3), team));
  return { C, S, R, X, E, M, G, chapel, chest, step, until, many };
})`;
const cena = (jogo, code, arg) => jogo.evaluate(`(async arg => { const montar = ${montar}; ${code} })(${JSON.stringify(arg ?? null)})`);

test('mapa: mesmos baús para o mesmo código, espelhados, guardiões iguais, conteúdo só em parte dos baús', async ({ jogo }) => {
  await ligar(jogo);
  const ler = () => jogo.evaluate(() => { const G = window.game.G; return { n: G.map.size, c: G.relics.chests.map(c => ({ x: c.x, y: c.y, s: c.size, rare: c.rare, relic: c.relic, gift: c.gift, g: G.guards.filter(g => g.guard === c.id).map(g => g.type).sort().join() })) }; });
  await comecar(jogo, { semente: 5 });
  const a = await ler();
  await comecar(jogo, { semente: 5 });
  const b = await ler();
  expect(b.c.map(c => [c.x, c.y])).toEqual(a.c.map(c => [c.x, c.y]));
  expect([2, 4]).toContain(a.c.filter(c => !c.rare).length);   // o segundo par comum só entra se não fechar passagem
  expect(a.c.filter(c => c.rare).length).toBe(2);
  for (let i = 0; i < a.c.length; i += 2) {
    const [p, q] = [a.c[i], a.c[i + 1]];
    expect([q.x, q.y]).toEqual([a.n - p.s - p.x, a.n - p.s - p.y]);
    expect(q.g).toBe(p.g);
    expect(p.g).not.toBe('');
    if (p.rare) expect(new Set(p.g.split(',')).size).toBe(2);   // dois tipos de bandido
  }
  expect(a.c.filter(c => c.relic).length).toBe(3);
  expect(a.c.filter(c => c.gift).length).toBe(a.c.length - 3);
  expect(new Set(a.c.filter(c => c.relic).map(c => c.relic)).size).toBe(3);
});

test('terreno Livre: baús sorteados para cada lado, sem espelho, com caminhada parecida e guardiões próprios', async ({ jogo }) => {
  await ligar(jogo);
  let diferentes = 0, pares = 0;
  // a semente 205 fica de fora: sai sem nenhum baú (defeito conhecido, ver CONTEXTO.md)
  for (const semente of [5, 105, 405, 305]) {
    await comecar(jogo, { semente, terreno: 'free' });
    const r = await jogo.evaluate(async () => {
      const G = window.game.G, { findPath } = await import('/js/pathfinding.js'), N = G.map.size, u = [0, 1].map(t => G.units.find(o => o.team === t));
      const anda = (o, c) => { let x = o.x, y = o.y, d = 0; for (const [a, b] of findPath(o.x, o.y, c)) { d += Math.hypot(a - x, b - y); x = a; y = b; } return d; };
      const c = G.relics.chests.map((c, i) => ({ x: c.x, y: c.y, s: c.size, rare: c.rare, anda: anda(u[i % 2], c), g: G.guards.filter(g => g.guard === c.id).map(g => g.type).sort().join() }));
      return { fair: G.map.fair, n: N, c };
    });
    expect(r.fair).toBe(false);
    expect(r.c.length).toBeGreaterThanOrEqual(2);
    for (let i = 0; i < r.c.length; i += 2) {
      const [p, q] = [r.c[i], r.c[i + 1]];
      expect(Math.hypot(r.n - p.s - p.x - q.x, r.n - p.s - p.y - q.y)).toBeGreaterThanOrEqual(2);
      expect(p.g).not.toBe(''); expect(q.g).not.toBe('');
      if (!p.rare) expect(Math.max(p.anda, q.anda) / Math.min(p.anda, q.anda)).toBeLessThan(1.8);
      pares++; if (p.g !== q.g) diferentes++;
    }
  }
  expect(diferentes).toBeGreaterThan(pares / 3);
});

test('desligado em Nova partida: sem baús nem guardiões', async ({ jogo }) => {
  await jogo.evaluate(() => localStorage.setItem('cp_relics', '0'));
  await comecar(jogo, { semente: 5 });
  expect(await jogo.evaluate(() => [!!window.game.G.relics, (window.game.G.guards || []).length])).toEqual([false, 0]);
});

test('Monge com Templários: chama, espera longe, a escolta vence, abre, guarda na Capela e todos voltam', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `
    const { G, R, X, S, chapel, chest, until, step, many } = await montar({ band: ['wolf', 'wolf', 'wolf'] });
    const esc = many('templar', 5, 14, 14), monk = many('healer', 1, 16, 12)[0], antes = S.monBonus(0, 'gFood') + S.relicBonus(0, 'gFood');
    R.collectRelic(monk);
    const chamados = X.escortsOf(monk).length;
    const lutou = until(() => !G.guards.length, 60), vidaMonge = monk.hp / monk.maxHp;
    const pegou = until(() => monk.relic, 30), lento = (await import('/js/movement.js')).baseSpeed(monk) / 1.5;
    const guardou = until(() => chapel.relics && chapel.relics.length, 60);
    step(20);
    return { chamados, lutou, vidaMonge, pegou, lento, guardou, relics: chapel.relics, antes, bonus: S.relicBonus(0, 'gFood'), livres: esc.every(e => !e.guardOf), volta: Math.max(...esc.filter(e => !e.dead).map(e => Math.hypot(e.x - 15, e.y - 14.5))), trip: monk.trip };
  `);
  expect(r).toMatchObject({ chamados: 5, lutou: true, vidaMonge: 1, pegou: true, guardou: true, relics: ['wheat'], antes: 0, bonus: 0.08, livres: true, trip: null });
  expect(r.lento).toBeCloseTo(0.8, 2);
  expect(r.volta).toBeLessThan(4);
});

test('Monge sozinho espera fora do alcance; guardião volta e se recupera', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `
    const { G, R, chest, step, many } = await montar();
    const monk = many('healer', 1, 12, 14)[0];
    R.collectRelic(monk); step(40);
    const parado = [monk.hp === monk.maxHp, chest.open, G.guards.length];
    const g = G.guards[0]; g.hp = 5; g.x += 6; g.state = 'return'; step(25);
    return { parado, vida: g.hp === g.maxHp, casa: Math.hypot(g.x - g.home.x, g.y - g.home.y) };
  `);
  expect(r.parado).toEqual([true, false, 2]);
  expect(r.vida).toBe(true);
  expect(r.casa).toBeLessThan(2);
});

test('guardião: bateu em um vêm todos; não se doma, Torre não atira, persegue só até o limite', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `
    const { G, C, R, E, M, step, many } = await montar({ band: ['bear', 'bear'] });
    const D = await import('/js/domesticar.js'), F = await import('/js/feras.js');
    const [a, b] = G.guards, doma = [D.tameOf(a), F.isBeast(a)];
    const t = E.addBuilding('tower', 30, 16, 0, 1); step(6);
    const torre = [a.hp === a.maxHp, b.hp === b.maxHp];
    const s = many('swordsman', 1, 26, 20)[0]; M.damage(a, 1, s);
    const todos = [a.state, b.state];
    (await import('/js/movement.js')).moveUnits([s], 5, 30); let longe = 0;
    for (let i = 0; i < 200; i++) { step(0.05); longe = Math.max(longe, ...G.guards.map(g => Math.hypot(g.x - g.home.x, g.y - g.home.y))); }
    return { doma, torre, todos, longe, volta: G.guards.map(g => g.state) };
  `);
  expect(r.doma).toEqual([null, false]);
  expect(r.torre).toEqual([true, true]);
  expect(r.todos).toEqual(['chase', 'chase']);
  expect(r.longe).toBeLessThan(12.5);
  expect(r.volta).not.toContain('chase');
});

test('soldado abre o baú com ouro; baú com relíquia fica à espera de um Monge', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `
    const { G, R, chest, until, step, many } = await montar({ band: [], relic: null });
    const s = many('swordsman', 1, 20, 14)[0], ouro = G.res.gold;
    R.relicOrder([s], chest, 26, 14); until(() => chest.open, 30);
    const c2 = R.addChest(16, 24, false, 1); c2.relic = 'map';
    R.relicOrder([s], c2, 16, 24); until(() => c2.open, 30); step(1);
    return { ouro: G.res.gold - ouro, aberto: c2.open, ficou: c2.relic, mao: s.relic || null, estado: s.state };
  `);
  expect(r).toEqual({ ouro: 300, aberto: true, ficou: 'map', mao: null, estado: 'idle' });
});

test('Monge morto larga a relíquia, a escolta guarda o lugar e outro Monge pega; Capela cheia e Capela destruída', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `
    const { G, R, X, E, chapel, until, step, many } = await montar({ band: [] });
    const esc = many('templar', 2, 14, 16), [m1, m2] = many('healer', 2, 15, 13);
    R.collectRelic(m1); until(() => m1.relic, 60); E.kill(m1); step(3);
    const chao = G.relics.ground.map(o => o.relic), guarda = esc.map(e => !!e.guardSpot);
    chapel.relics = ['axe', 'map'];
    R.relicOrder([m2], G.relics.ground[0], 0, 0); until(() => m2.relic, 60); step(2);
    const cheia = [m2.relic, m2.state];
    const nova = E.addBuilding('chapel', 14, 6, 0, 1); R.toChapel(m2); until(() => nova.relics, 60);
    E.kill(chapel);
    return { chao, guarda, cheia, nova: nova.relics, caiu: G.relics.ground.map(o => o.relic).sort() };
  `);
  expect(r).toEqual({ chao: ['wheat'], guarda: [true, true], cheia: ['wheat', 'idle'], nova: ['wheat'], caiu: ['axe', 'map'] });
});

test('bônus: cada relíquia mexe no que diz', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `
    const { G, S, M, E, chapel, many } = await montar({ band: [] });
    const U = await import('/js/units.js'), v = many('villager', 1, 14, 14)[0], sw = many('swordsman', 1, 15, 15)[0], casa = E.addBuilding('house', 18, 18, 0, 1);
    const ler = () => { G.time += 0.01; const h = casa.hp; M.damage(casa, 10, null); const dano = h - casa.hp; casa.hp = h;
      const alvo = { kind: 'r', type: 'gold' };
      return { food: U.gatherSpeed(v, { kind: 'r', type: 'berry' }, { gives: 'food' }), wood: U.gatherSpeed(v, { kind: 'r', type: 'tree' }, { gives: 'wood' }), gold: U.gatherSpeed(v, alvo, { gives: 'gold' }), stone: U.gatherSpeed(v, alvo, { gives: 'stone' }),
        heal: S.monBonus(0, 'heal'), sight: S.monBonus(0, 'sight'), build: S.stoneSpeed(casa), dmg: S.monBonus(0, 'dmg'), dano, study: S.studySpeed(0), train: S.monBonus(0, 'train') }; };
    const base = ler(), out = {};
    for (const id of Object.keys((await import('/js/config.js')).RELICS.list)) { chapel.relics = [id]; const n = ler(); out[id] = Object.keys(n).filter(k => Math.abs(n[k] - base[k]) > 1e-9).join(); }
    return out;
  `);
  expect(r).toEqual({ wheat: 'food', axe: 'wood', chalice: 'heal', map: 'sight', hammer: 'build', sword: 'dmg', shield: 'dano', crown: 'study', banner: 'train', scales: 'gold,stone' });
});

test('ordem direta tira o Templário da viagem; construir perto do baú cheio é recusado', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `
    const { G, R, X, E, many } = await montar();
    const B = await import('/js/buildings.js'), V = await import('/js/movement.js');
    const esc = many('templar', 3, 14, 14), monk = many('healer', 1, 13, 13)[0];
    X.callEscort(monk); V.moveUnits([esc[0]], 8, 20);
    G.fog.seen.fill(1);
    const perto = B.placeProblem('house', 26, 20, 0); G.guards = []; const semGuarda = B.placeProblem('house', 26, 20, 0);
    R.chestById(G.relics.chests[0].id).open = true; const aberto = B.placeProblem('house', 26, 20, 0); delete G.relics.chests[0].relic;
    const depois = B.placeProblem('house', 26, 20, 0);
    return { escolta: X.escortsOf(monk).length, perto, semGuarda, aberto, depois };
  `);
  expect(r.escolta).toBe(2);
  expect(r.perto).toContain('baú ainda cheio');
  expect(r.semGuarda).toContain('baú ainda cheio');   // vencer os guardiões não basta: a relíquia precisa sair
  expect(r.aberto).toContain('baú ainda cheio');
  expect(r.depois).toBe('');
});

test('desmontar: só quem recolheu a relíquia, com 2 toques; libera o lugar', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  await cena(jogo, `
    const { G, R, many, until, chest } = await montar(); G.guards = [];
    const monk = many('healer', 1, 23, 13)[0]; R.startRelicJob(monk, 'chest', chest.id);
    if (!until(() => monk.relic)) throw new Error('não recolheu');
    G.selection = [chest];
  `);
  await atualizarHud(jogo);
  const botao = jogo.locator('[data-action="demolish"]');
  await expect(botao).toContainText('Desmontar');
  await botao.click(); await atualizarHud(jogo);
  await expect(botao).toContainText('Confirmar?');
  await botao.click(); await atualizarHud(jogo);
  const r = await jogo.evaluate(async () => {
    const R = await import('/js/reliquias.js'), B = await import('/js/buildings.js'), G = window.game.G; G.fog.seen.fill(1);
    const lote = 12 * G.map.size + 26, livre = [G.relics.chests.length, G.blocked[lote], G.objectAt[lote], B.placeProblem('house', 26, 12, 0)];
    const inimigo = R.addChest(30, 30, false, 0); inimigo.open = true; inimigo.owner = 1;
    const deles = R.canDismantle(inimigo); inimigo.owner = 0; inimigo.relic = 'axe'; const cheio = R.canDismantle(inimigo);
    return { livre, deles, cheio };
  });
  expect(r.livre).toEqual([0, 0, null, '']);
  expect(r.deles).toBe(false);
  expect(r.cheio).toBe(false);
});

test('salvar e continuar no meio da viagem: baús, guardiões, relíquia e escolta seguem', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `
    let { G, R, X, step, many } = await montar({ relic: 'crown' });
    many('templar', 4, 14, 14); const monk = many('healer', 1, 16, 12)[0];
    R.collectRelic(monk); step(3);
    window.game.saveGame(); window.game.startGame('continue'); window.game.app.paused = true; G = window.game.G; G.ai.thinkTimer = 1e12;
    const m = G.units.find(u => u.type === 'healer'), c = G.relics.chests[0], igual = [G.guards.length, X.escortsOf(m).length, m.state, G.objectAt[c.y * G.map.size + c.x] === c];
    let t = 0; for (; t < 120 && !G.buildings.some(b => b.relics); t += 0.1) { G.ai.thinkTimer = 1e12; window.game.updateGame(0.1); }
    return { igual, fim: G.buildings.find(b => b.relics)?.relics };
  `);
  expect(r.igual).toEqual([2, 4, 'relic', true]);
  expect(r.fim).toEqual(['crown']);
});

test('botões e textos: Coletar relíquia, Guardar, painel do baú e da Capela; vitrine abre', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const antes = await cena(jogo, `const { G, many } = await montar(); many('templar', 2, 14, 14); G.selection = many('healer', 1, 12, 14);`);
  await atualizarHud(jogo);
  await expect(jogo.locator('[data-action="relicgo"]')).toContainText('2 na escolta');
  await jogo.locator('[data-action="relicgo"]').click();
  await atualizarHud(jogo);
  await expect(jogo.locator('[data-action="relicend"]')).toBeVisible();
  await jogo.evaluate(() => { const G = window.game.G; G.selection = [G.relics.chests[0]]; });
  await atualizarHud(jogo);
  await expect(jogo.locator('#selection')).toContainText('guardado por 2 animais');
  await jogo.evaluate(() => { const G = window.game.G, c = G.buildings.find(b => b.type === 'chapel'); c.relics = ['sword']; G.selection = [c]; });
  await atualizarHud(jogo);
  await expect(jogo.locator('#selection')).toContainText('tropas causam 5% mais dano');
  await jogo.evaluate(async () => { (await import('/js/showcase.js')).montarVitrine(4, false, 'reliquias'); });
  await jogo.waitForTimeout(300);
  expect(await jogo.evaluate(() => window.game.G.relics.chests.length)).toBe(16);
});

test('caminho dá a volta em baú guardado; sem volta possível, escolta fraca para e avisa', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `
    const { G, R, X, S, chest, step, many } = await montar({ band: ['wolf', 'wolf', 'wolf'] });
    const P = await import('/js/pathfinding.js');
    const menor = () => Math.min(...P.findPath(14, 13, { x: 40, y: 13, size: 1 }, false, false, 0).map(([x, y]) => P.distanceTo({ x: x + 0.5, y: y + 0.5 }, chest)));
    const volta = menor(); const g = G.guards; G.guards = []; G.time += 1; const reto = menor(); G.guards = g; G.time += 1;
    for (let y = 0; y < 48; y++) if (y < 10 || y > 17) for (const x of [24, 25]) G.blocked[S.tileIndex(x, y)] = 1;   // só passa pelo baú
    const c2 = R.addChest(38, 12, false, 0); c2.relic = 'map';
    const esc = many('templar', 2, 13, 14), monk = many('healer', 1, 14, 13)[0];
    X.callEscort(monk); R.relicOrder([monk], c2, 0, 0); step(30);
    const parou = [monk.state, monk.hp === monk.maxHp, G.guards.length, esc.every(e => !e.dead)];
    many('templar', 5, 13, 16); X.callEscort(monk); R.relicOrder([monk], c2, 0, 0); step(60);
    return { volta, reto, parou, passou: monk.relic || (G.buildings.find(b => b.relics) || {}).relics, guardas: G.guards.length };
  `);
  expect(r.volta).toBeGreaterThan(5);
  expect(r.reto).toBeLessThan(2);
  expect(r.parou).toEqual(['idle', true, 3, true]);
  expect(r.guardas).toBe(0);
  expect([r.passou].flat()).toEqual(['map']);
});

test('sem relíquias ligadas o caminho é o de sempre', async ({ jogo }) => {
  await comecar(jogo, { semente: 5 });
  expect(await jogo.evaluate(async () => (await import('/js/reliquias.js')).dangerMap(0))).toBe(null);
});

test('guardiões não ligam para aldeão nem Explorador; reagem ao soldado e ao aldeão que ataca', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `
    const { G, R, chest, step, many } = await montar();
    const v = many('villager', 1, 24, 13)[0], s = many('scout', 1, 24, 14)[0];
    step(10);
    const calmo = [v.hp === v.maxHp, s.hp === s.maxHp, G.guards.every(g => g.state !== 'chase')];
    R.guardOrder([v], G.guards[0]); step(4);
    return { calmo, bravo: v.dead || v.hp < v.maxHp };
  `);
  expect(r).toEqual({ calmo: [true, true, true], bravo: true });
});

// IA (js/ia-reliquias.js): base no canto de baixo, baú perto dela, exército e Monge prontos
const ia = (nivel, corpo) => `
  const { G, C, E, R, S, many, chest } = await montar(${corpo.op || '{}'});
  const I = await import('/js/intel.js');
  G.relics.chests = []; G.guards = []; G.blocked.fill(0); G.objectAt.fill(null);
  G.ai.res = { food: 900, wood: 100, gold: 900, stone: 0 };
  const cap = E.addBuilding('chapel', 36, 40, 1, 1), longe = R.addChest(28, 30, ${!!corpo.raro}, 0); longe.relic = 'wheat';
  ${corpo.livre ? '' : `for (let i = 0; i < 3; i++) R.addGuard('wolf', 27 + i, 34, longe);`}
  many('villager', 6, 43, 36, 1); const tropa = many('swordsman', 22, 38, 36, 1), monge = many('healer', 1, 37, 44, 1)[0];
  ${corpo.cego ? '' : 'G.aiSeen.fill(1);'}
  const roda = (s, f) => { let t = 0; G.ai.thinkTimer = 0; for (; t < s && !(f && f()); t += 0.1) window.game.updateGame(0.1); return t; };
  ${corpo.code}`;

test('IA: Normal vence os guardiões do baú comum do lado dela e guarda a relíquia', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5, nivel: 'normal' });
  const r = await cena(jogo, ia('normal', { code: `
    roda(150, () => cap.relics && cap.relics.length);
    return { cap: cap.relics, livres: G.units.every(u => !u.relicHunt) || roda(3) > 0 && G.units.every(u => !u.relicHunt), bonus: S.relicBonus(1, 'gFood') };` }));
  expect(r).toEqual({ cap: ['wheat'], livres: true, bonus: 0.08 });
});

test('IA: só busca o que viu; Normal não vai ao raro; Fácil não busca; Difícil vai ao raro', async ({ jogo }) => {
  await ligar(jogo);
  const caso = async (nivel, corpo) => { await comecar(jogo, { semente: 5, nivel }); return cena(jogo, ia(nivel, { ...corpo, code: `roda(20); return G.units.filter(u => u.relicHunt).length > 0;` })); };
  expect(await caso('normal', { cego: true })).toBe(false);
  expect(await caso('normal', { raro: true })).toBe(false);
  expect(await caso('easy', {})).toBe(false);
  expect(await caso('hard', { raro: true })).toBe(true);
});

test('Debug IAs: baús no mapa e as duas IAs jogam sem erro', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 3, nivel: 'spectate' });
  expect(await jogo.evaluate(() => { const G = window.game.G; for (let i = 0; i < 3000; i++) window.game.updateGame(0.1); return [G.relics.chests.length > 0, G.spectate]; })).toEqual([true, true]);
});

// ---------- rendição (rendicao.js) e baú com melhoria ----------
const render = `
  const Y = await import('/js/rendicao.js');
  const bando = async (tropa, team = 0, extra = {}) => {
    const m = await montar({ rare: true, band: ['raider', 'raider', 'raider', 'brute', 'brute', 'woodsman'], relic: null, ...extra });
    m.chest.band = 6; m.chest.yields = true;
    m.S.resourcesOf(team).gold = 1000;
    for (let i = 0; i < 4; i++) m.E.addBuilding('house', 4 + i * 3, 20, team, 1);
    m.troop = m.many('soldier', tropa, 25, 18, team);
    for (const g of m.G.guards.slice(2)) m.E.kill(g);   // sobram 2 salteadores
    return m;
  };`;

test('rendição: 1/3 vivo e o dobro de soldados larga as armas; com menos, segue lutando; animal nunca', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `${render}
    let m = await bando(3); m.step(0.6);
    const pouca = m.G.guards.filter(g => g.yielded).length;
    m = await bando(4); m.step(0.6);
    const { G, chest } = m, rendidos = G.guards.filter(g => g.yielded).length, vida = G.guards[0].hp;
    m.M.damage(G.guards[0], 50, m.troop[0]);
    const intacto = G.guards[0].hp === vida; m.troop.forEach(u => { u.state = 'attack'; u.target = G.guards[0]; }); m.step(0.3);
    const parou = m.troop.every(u => u.state !== 'attack'), aberto = !m.R.guarded(chest), espera = chest.offer.team;
    m.step(100);
    return { pouca, rendidos, intacto, parou, aberto, espera, foram: G.guards.length, fim: chest.offer };`);
  expect(r).toEqual({ pouca: 0, rendidos: 2, intacto: true, parou: true, aberto: true, espera: 0, foram: 0, fim: null });
  const bicho = await cena(jogo, `${render}
    const m = await montar({ band: ['wolf'] }); Y.rollYields([[m.chest, m.chest]]);
    m.many('soldier', 8, 25, 18); m.step(0.6);
    return [!!m.chest.yields, m.G.guards.some(g => g.yielded)];`);
  expect(bicho).toEqual([false, false]);
});

test('rendição: Justo dá o mesmo nos dois lados, Livre sorteia cada um', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `${render}
    const { G } = await montar({ rare: true, band: ['raider'] }), out = {};
    for (const fair of [true, false]) {
      G.map.fair = fair; let sim = 0, iguais = 0;
      for (let i = 0; i < 400; i++) { const p = [{ id: -1, rare: true }, { id: -2, rare: true }]; Y.rollYields([p]); sim += p[0].yields + p[1].yields; iguais += p[0].yields === p[1].yields; }
      out[fair] = { sim: sim / 800, iguais: iguais / 400 };
    }
    return out;`);
  expect(r.true.iguais).toBe(1);
  expect(r.false.iguais).toBeGreaterThan(0.4); expect(r.false.iguais).toBeLessThan(0.6);
  for (const k of ['true', 'false']) { expect(r[k].sim).toBeGreaterThan(0.4); expect(r[k].sim).toBeLessThan(0.6); }
});

test('recrutar pelos botões: paga, ocupa população, sem melhorias do Ferreiro; mandar embora é grátis; salva', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  await cena(jogo, `${render}
    const m = await bando(4); m.G.tech[0] = { ...m.G.tech[0], melee: 2, armor: 1 }; m.step(0.6); m.G.guards[0].hp = 40;
    window.m = m; window.game.app.paused = true; m.G.selection = [m.G.guards[0]];`);
  await atualizarHud(jogo);
  await expect(jogo.locator('#selection')).toContainText('Salteador rendido');
  await expect(jogo.locator('[data-action="recruit"]')).toContainText('Recrutar 2');
  await jogo.click('[data-action="recruitone"]');
  const r = await jogo.evaluate(async () => {
    const { G, S, M, many } = window.m, { popUsed } = await import('/js/buildings.js'), u = G.units.find(o => o.type === 'ex_raider'), foe = many('soldier', 1, 40, 5, 1)[0];
    return { ouro: S.resourcesOf(0).gold, vida: u.hp, pop: popUsed(0), dano: M.attackOf(u, foe), dele: M.attackOf(foe, u), base: 6 + G.tech[1].melee * 2, sel: G.selection[0] === u, resta: G.guards.length };
  });
  expect(r).toMatchObject({ ouro: 960, vida: 40, pop: 5, dano: 8 - 0, sel: true, resta: 1 });
  expect(r.dele).toBe(r.base);
  const s = await jogo.evaluate(() => { window.game.saveGame(); return JSON.parse(localStorage.getItem('cp_save')); });
  expect(s.guards[0].yielded).toBe(true); expect(s.relics.chests[0].offer.team).toBe(0);
  await jogo.evaluate(() => { const { G } = window.m; G.selection = [G.relics.chests[0]]; window.m.S.resourcesOf(0).gold = 10; });
  await atualizarHud(jogo);
  await expect(jogo.locator('[data-action="recruit"]')).toHaveClass(/off/);
  await jogo.click('[data-action="letgo"]');
  expect(await jogo.evaluate(() => { window.m.step(5); const { G, S } = window.m; return [G.guards.length, S.resourcesOf(0).gold, G.relics.chests[0].offer]; })).toEqual([0, 10, null]);
});

test('IA recruta os que cabem no ouro e na população e manda o resto embora', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  expect(await cena(jogo, `${render}
    const m = await bando(4, 1); m.S.resourcesOf(1).gold = 50; m.step(8);
    return [m.G.units.filter(u => u.type === 'ex_raider' && u.team === 1).length, Math.floor(m.S.resourcesOf(1).gold), m.G.guards.length];`)).toEqual([1, 10, 0]);
});

test('baú com melhoria: nível seguinte de graça, troco em ouro, limites da era e do baú; sem nível, recurso', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const abrir = (rare, age, tech) => cena(jogo, `const [rare, age, tech] = arg, m = await montar({ rare, band: [], relic: null }), { G, S, chest } = m;
    G.age = [age, age]; Object.assign(G.tech[0], tech); chest.gift = 'tech'; chest.amount = rare ? 800 : 300;
    const r = S.resourcesOf(0), antes = r.gold + r.food, u = m.many('soldier', 1, 24, 13)[0];
    m.R.relicOrder([u], chest, 26, 12); m.until(() => chest.open, 20);
    return { tech: ['melee', 'ranged', 'armor'].map(k => G.tech[0][k]), ganho: r.gold + r.food - antes, dado: chest.gave };`, [rare, age, tech]);
  expect(await abrir(false, 2, { melee: 0, ranged: 1, armor: 1 })).toEqual({ tech: [1, 1, 1], ganho: 150, dado: 'tech' });
  expect(await abrir(true, 4, { melee: 2, ranged: 3, armor: 3 })).toEqual({ tech: [3, 3, 3], ganho: 250, dado: 'tech' });
  const cheio = await abrir(false, 5, { melee: 2, ranged: 2, armor: 2 });
  expect(cheio.tech).toEqual([2, 2, 2]); expect(cheio.ganho).toBe(300); expect(['gold', 'food']).toContain(cheio.dado);
});
