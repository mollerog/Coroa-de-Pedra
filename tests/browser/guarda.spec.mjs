// Guarda (js/guarda.js): escolta de aldeões. Vários no mesmo aldeão, espalhados, defende o lugar de trabalho, troca de aldeão, liberar, salvar.
import { test, expect, comecar, atualizarHud } from './fixtures.mjs';

// Campo limpo: jazida em (24,24), Depósito ao lado dela, aldeões minerando e a IA parada
export const montar = `(async ({ aldeoes = 4, era = 2 } = {}) => {
  const [C, S, W, E, M, U] = await Promise.all(['config', 'state', 'guarda', 'entities', 'movement', 'units'].map(f => import('/js/' + f + '.js'))), G = window.game.G;
  G.ai.thinkTimer = 1e12; G.age = [era, era]; G.tile = new Uint8Array(G.tile.length); G.rel.fill(0); G.blocked.fill(0); G.objectAt.fill(null); G.resources = []; G.units = []; G.guards = []; G.fauna = []; G.relics = null;
  G.fog.on = false;
  for (const b of G.buildings) { b.x = b.team ? 42 : 2; b.y = b.team ? 42 : 2; }
  const ouro = E.addResource('gold', 24, 24); ouro.amount = 1e5;
  const dep = E.addBuilding('store', 27, 22, 0, 1);
  const many = (t, n, x, y, team = 0) => Array.from({ length: n }, (_, i) => E.addUnit(t, x + i % 3, y + Math.floor(i / 3), team));
  const vs = many('villager', aldeoes, 23, 26); vs.forEach(v => U.startGather(v, ouro));
  const step = s => { for (let t = 0; t < s; t += 0.1) { G.ai.thinkTimer = 1e12; window.game.updateGame(0.1); } };
  return { C, S, W, E, M, U, G, ouro, dep, vs, step, many };
})`;
const cena = (jogo, code) => jogo.evaluate(`(async () => { const montar = ${montar}; ${code} })()`);

test('escolta: vários no mesmo aldeão ou espalhados; fica no lugar de trabalho e muda junto com ele', async ({ jogo }) => {
  await comecar(jogo);
  const r = await cena(jogo, `
    const { G, W, E, U, vs, step, many } = await montar();
    const gs = many('warden', 6, 12, 12);
    const um = [W.sendWardens([vs[0]]), W.sendWardens([vs[0]]), W.wardensOf(vs[0]).length];
    const todos = W.sendWardens(vs), cada = vs.map(v => W.wardensOf(v).length);   // começa por quem não tem
    step(20);
    const longe = Math.max(...gs.map(g => Math.hypot(g.x - 24.5, g.y - 24.5)));
    let anda = 0; const antes = gs.map(g => [g.x, g.y]); step(15); gs.forEach((g, i) => { anda = Math.max(anda, Math.hypot(g.x - antes[i][0], g.y - antes[i][1])); });
    const outra = E.addResource('stone', 36, 12); vs.forEach(v => U.startGather(v, outra)); step(25);
    const nova = Math.max(...gs.map(g => Math.hypot(g.x - 36.5, g.y - 12.5)));
    return { um, todos, cada, longe, anda, nova, ouro: G.res.gold };`);
  expect(r.um).toEqual([1, 1, 2]);
  expect(r.todos).toBe(4);
  expect(r.cada).toEqual([3, 1, 1, 1]);
  expect(r.longe).toBeLessThan(4.5);
  expect(r.anda).toBeLessThan(1.6);   // não corre atrás de quem vai ao Depósito
  expect(r.nova).toBeLessThan(4.5);
});

test('defende os aldeões do lugar, volta ao posto e não persegue longe', async ({ jogo }) => {
  await comecar(jogo);
  const r = await cena(jogo, `
    const { G, W, M, vs, step, many } = await montar();
    const gs = many('warden', 4, 22, 21); vs.forEach(() => W.sendWardens([vs[0]])); step(6);
    const inim = many('soldier', 2, 30, 30, 1); inim.forEach(e => { e.state = 'attack'; e.target = vs[3]; });
    step(25);
    const caiu = inim.every(e => e.dead), vivos = vs.filter(v => !v.dead).length;
    const isca = many('cavalry', 1, 28, 28, 1)[0]; isca.stance = 'none'; isca.hp = isca.maxHp = 1e5; M.moveUnits([isca], 44, 30);
    let max = 0; for (let i = 0; i < 40; i++) { step(0.5); max = Math.max(max, ...gs.filter(g => !g.dead).map(g => Math.hypot(g.x - 24.5, g.y - 24.5))); }
    return { caiu, vivos, max, fim: Math.max(...gs.filter(g => !g.dead).map(g => Math.hypot(g.x - 24.5, g.y - 24.5))), estados: gs.filter(g => !g.dead).map(g => g.state) };`);
  expect(r.caiu).toBe(true);
  expect(r.vivos).toBe(4);
  expect(r.max).toBeLessThan(9.5);
  expect(r.fim).toBeLessThan(4.5);
  expect(r.estados.every(s => s === 'ward')).toBe(true);
});

test('dano: aldeão coberto leva metade; Guarda perto de aldeão bate mais e aguenta mais', async ({ jogo }) => {
  await comecar(jogo);
  const r = await cena(jogo, `
    const { C, W, vs, many } = await montar(), K = await import('/js/combat.js');
    const [g, solto] = [many('warden', 1, 23, 27)[0], many('warden', 1, 40, 8)[0]], e = many('soldier', 1, 30, 40, 1)[0];
    const leva = (u, n) => { const h = u.hp; K.damage(u, n, null); const d = h - u.hp; u.hp = h; return d; };
    const sem = leva(vs[0], 10); W.sendWardens([vs[0]]);
    return { sem, com: leva(vs[0], 10), perto: leva(g, 8), longe: leva(solto, 8), bate: K.attackOf(g, e) - K.attackOf(solto, e), W: C.WARD };`);
  expect(r.sem).toBe(10);
  expect(r.com).toBeCloseTo(10 * (1 - r.W.cover));
  expect(r.perto).toBeCloseTo(8 * (1 - r.W.cut));
  expect(r.longe).toBe(8);
  expect(r.bate).toBe(r.W.dmg);
});

test('aldeão morre: passa a outro perto; sem nenhum, volta à Base; ordem direta e Liberar encerram; salva', async ({ jogo }) => {
  await comecar(jogo);
  const r = await cena(jogo, `
    const { G, W, E, M, vs, step, many } = await montar({ aldeoes: 2 }), SV = await import('/js/save.js');
    const gs = many('warden', 2, 22, 21); W.sendWardens([vs[0]]); W.sendWardens([vs[0]]); step(5);
    E.kill(vs[0]); step(1);
    const passou = gs.map(g => g.wardOf === vs[1].id);
    M.moveUnits([gs[0]], 20, 20); const ordem = gs[0].wardOf;
    W.sendWardens([vs[1]]); const solta = W.freeWardensOf([vs[1]]), depois = gs.map(g => g.wardOf);
    W.sendWardens([vs[1]]); W.sendWardens([vs[1]]); step(8);
    const ok = window.game.saveGame() && SV.loadGame(), salvos = window.game.G.units.filter(u => u.wardOf === vs[1].id).length;
    gs.splice(0, 2, ...window.game.G.units.filter(u => u.type === 'warden')); vs[1] = window.game.G.units.find(u => u.id === vs[1].id); step(3);
    E.kill(vs[1]); step(40);
    const base = G.buildings.find(b => b.type === 'keep');
    return { ok, salvos, passou, ordem, solta, depois, base: Math.max(...gs.map(g => Math.hypot(g.x - base.x - 2, g.y - base.y - 2))), livres: W.freeWardens(0).length };`);
  expect(r.passou).toEqual([true, true]);
  expect([r.ok, r.salvos]).toEqual([true, 2]);
  expect(r.ordem).toBe(0);
  expect(r.solta).toBe(2);
  expect(r.depois).toEqual([0, 0]);
  expect(r.base).toBeLessThan(8);
  expect(r.livres).toBe(2);
});

test('botões: Base treina na Era II; Escolta e Liberar com aldeão selecionado; aldeão abrigado não perde a escolta', async ({ jogo }) => {
  await comecar(jogo);
  await cena(jogo, `const { G, vs, many } = await montar(); G.selection = [vs[0]];`);
  await atualizarHud(jogo);
  await expect(jogo.locator('[data-action="ward"]')).toHaveCount(0);   // sem Guarda não ocupa a barra
  await jogo.evaluate(async () => { const { addUnit } = await import('/js/entities.js'); for (let i = 0; i < 2; i++) addUnit('warden', 22 + i, 21, 0); });
  await atualizarHud(jogo);
  await jogo.locator('[data-action="ward"]').click();
  await atualizarHud(jogo);
  await expect(jogo.locator('[data-action="ward"]')).toContainText('Escolta (1)');
  await expect(jogo.locator('[data-action="wardend"]')).toHaveCount(1);
  const r = await jogo.evaluate(async () => {
    const G = window.game.G, A = await import('/js/abrigo.js'), v = G.selection[0], base = G.buildings.find(b => b.type === 'keep');
    A.hide([v], base); for (let i = 0; i < 500; i++) { G.ai.thinkTimer = 1e12; window.game.updateGame(0.1); }
    const dentro = A.insideOf(base).includes(v), g = G.units.find(u => u.wardOf === v.id), perto = g && Math.hypot(g.x - v.x, g.y - v.y);
    G.selection = [base]; A.release(base); return { dentro, perto, segue: !!G.units.find(u => u.wardOf === v.id) };
  });
  expect(r.dentro).toBe(true);
  expect(r.perto).toBeLessThan(4);
  expect(r.segue).toBe(true);
  await atualizarHud(jogo);
  await expect(jogo.locator('[data-action="train:warden"]')).toHaveCount(1);
});
