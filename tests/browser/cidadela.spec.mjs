// Cidadela (v0.70.0): lote 6×6, Era IV, máximo 1, treina 2 elites com limite de 5 vivas (conta a fila),
// Couraça (+25% de vida, retroativa), Lâminas (+20% de dano e carga), IA só no Difícil, save.
import { test, expect, comecar, avancar, prerequisitos, sorteios } from './fixtures.mjs';

test('dados: 6×6, Era IV, máx. 1, treina Campeão (IV) e Cavaleiro real (V), atira 1 flecha (v0.118.0)', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await prerequisitos(jogo, ['barracks', 'stable']);
  const r = await jogo.evaluate(async () => {
    const C = await import('/js/config.js');
    return { b: C.BUILDINGS.citadel, ch: C.UNITS.champion, rk: C.UNITS.royalknight, aba: C.BUILD_TABS.mil.items.includes('citadel'), elite: C.ELITE,
      masonry: C.MASONRY.types.includes('citadel'), diff: Object.fromEntries(Object.entries(C.DIFFICULTY).map(([k, v]) => [k, v.elite])) };
  });
  expect(r.b).toMatchObject({ size: 6, age: 4, max: 1, hp: 2000, train: ['champion', 'royalknight'] });
  expect(r.b).toMatchObject({ rng: 7, dmg: 6, cd: 1.5 });
  expect(r.ch).toMatchObject({ age: 4, hp: 220, elite: true, melee: true });
  expect(r.rk).toMatchObject({ age: 5, hp: 180, elite: true, mounted: true, charge: { dmg: 28 } });
  expect(r.elite).toEqual({ cap: 5, hp: 0.25, dmg: 0.2 });
  expect(r.aba && r.masonry).toBe(true);
  expect(r.diff.easy).toBe(0); expect(r.diff.normal).toBe(0); expect(r.diff.hard).toBe(2);
});

test('colocação: só na Era IV, lote 6×6 inteiro e no máximo 1', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await prerequisitos(jogo, ['barracks', 'stable']);
  const r = await jogo.evaluate(async () => {
    const B = await import('/js/buildings.js'), E = await import('/js/entities.js'), G = window.game.G;
    const keep = G.buildings.find(b => b.team === 0 && b.type === 'keep');
    G.res.wood = G.res.stone = G.res.gold = 5000; G.fog.seen && G.fog.seen.fill(1);
    G.age[0] = 3; const age3 = !!B.ageLock(0, 4);   // na Era III o botão fica travado
    G.age[0] = 4;
    let spot = null;
    for (let r = 5; r < 18 && !spot; r++) for (let dx = -r; dx <= r && !spot; dx++) for (const dy of [-r, r]) if (B.canPlace('citadel', keep.x + dx, keep.y + dy, 0)) { spot = [keep.x + dx, keep.y + dy]; break; }
    const b = spot && E.addBuilding('citadel', spot[0], spot[1], 0, 1);
    
    return { age3, spot: !!spot, size: b && b.size, segundo: spot ? B.canPlace('citadel', spot[0] + 8, spot[1], 0) : null, bloqueia: b ? G.objectAt[b.y * 48 + b.x + 5 + 5 * 48] === b : null };
  });
  expect(r.age3).toBe(true);
  expect(r.spot).toBe(true);
  expect(r.size).toBe(6);
  expect(r.segundo).toBe(false);
  expect(r.bloqueia).toBe(true);
});

// Monta uma Cidadela pronta perto da Base (Era IV, mapa livre, névoa vista) e devolve o contexto
const montar = `(async () => {
  const B = await import('/js/buildings.js'), E = await import('/js/entities.js'), G = window.game.G;
  const keep = G.buildings.find(b => b.team === 0 && b.type === 'keep');
  G.fog.seen && G.fog.seen.fill(1); G.age[0] = 5; G.res.food = G.res.wood = G.res.stone = G.res.gold = 20000; G.res.pop = 0;
  let spot = null;
  for (let r = 5; r < 18 && !spot; r++) for (let dx = -r; dx <= r && !spot; dx++) for (const dy of [-r, r]) if (B.canPlace('citadel', keep.x + dx, keep.y + dy, 0)) { spot = [keep.x + dx, keep.y + dy]; break; }
  const c = E.addBuilding('citadel', spot[0], spot[1], 0, 1);
  for (let i = 0; i < 6; i++) E.addBuilding('house', keep.x - 4 - (i % 3) * 3, keep.y - 4 - Math.floor(i / 3) * 3, 0, 1);
  return { B, E, G, c, keep };
})()`;

test('limite de 5 vivas por tipo conta a fila; vaga abre quando uma morre', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await prerequisitos(jogo, ['barracks', 'stable']);
  const r = await jogo.evaluate(async code => {
    const { B, E, G, c, keep } = await eval(code);
    const vivos = [0, 1, 2].map(i => E.addUnit('champion', keep.x - 2, keep.y + 5 + i, 0));
    const fila = [B.queueUnit(c, 'champion'), B.queueUnit(c, 'champion'), B.queueUnit(c, 'champion')];   // 3 vivos + 2 na fila = 5
    const outro = B.queueUnit(c, 'royalknight');   // outro tipo tem o seu próprio limite
    const cheio = B.eliteFull(0, 'champion'), cnt = B.eliteCount(0, 'champion');
    const dele = G.buildings.filter(b => b.team === 0).length;
    E.kill(vivos[0]);
    const depois = B.queueUnit(c, 'champion');
    const inimigo = B.eliteFull(1, 'champion');
    return { fila, outro, cheio, cnt, depois, inimigo, dele };
  }, montar);
  expect(r.fila).toEqual([true, true, false]);
  expect(r.outro).toBe(true);
  expect(r).toMatchObject({ cheio: true, cnt: 5, depois: true, inimigo: false });
});

test('treina o Campeão (Era IV) e o botão mostra n/5; Cavaleiro real só na Era V', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await prerequisitos(jogo, ['barracks', 'stable']);
  const r = await jogo.evaluate(async code => {
    const { B, G, c } = await eval(code), UI = await import('/js/ui.js');
    G.age[0] = 4;
    B.queueUnit(c, 'champion');
    const rk4 = B.queueUnit(c, 'royalknight');
    G.selection = [c]; UI.refreshActions(); UI.updateUI();
    const botao = [...document.querySelectorAll('#actions [data-action="train:champion"]')].map(e => e.textContent.trim())[0];
    for (let i = 0; i < 450; i++) window.game.updateGame(0.1);
    const campeoes = G.units.filter(u => u.team === 0 && u.type === 'champion').length;
    G.age[0] = 5; const rk5 = B.queueUnit(c, 'royalknight');
    return { rk4, botao, campeoes, rk5 };
  }, montar);
  expect(r.rk4).toBe(false);
  expect(r.rk5).toBe(true);
  expect(r.campeoes).toBe(1);
  expect(r.botao).toMatch(/Campeão\s*1\/5/);
});

test('Couraça de elite: +25% de vida nas existentes e nas novas; Lâminas: +20% de dano e carga', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await prerequisitos(jogo, ['barracks', 'stable']);
  const r = await jogo.evaluate(async code => {
    const { B, E, G, c, keep } = await eval(code), Cb = await import('/js/combat.js');
    const velho = E.addUnit('champion', keep.x - 2, keep.y + 5, 0), alvo = E.addUnit('soldier', keep.x - 2, keep.y + 8, 0);   // do mesmo time: só serve para medir o attackOf
    const dano0 = Cb.attackOf(velho, alvo);
    velho.hp -= 20;
    const iniciou = B.startCity(c, 'elitearmor');
    for (let i = 0; i < 450; i++) window.game.updateGame(0.1);
    const novo = E.addUnit('champion', keep.x - 3, keep.y + 5, 0), rk = E.addUnit('royalknight', keep.x - 4, keep.y + 5, 0);
    const hp = { velho: [velho.hp, velho.maxHp], novo: novo.maxHp, rk: rk.maxHp, inimigo: E.addUnit('champion', keep.x + 9, keep.y + 9, 1).maxHp };
    const laminas = B.startCity(c, 'eliteblades');
    for (let i = 0; i < 560; i++) window.game.updateGame(0.1);
    const dano1 = Cb.attackOf(velho, alvo);
    return { iniciou, hp, laminas, dano0, dano1, tem: [!!G.cityTech[0].elitearmor, !!G.cityTech[0].eliteblades] };
  }, montar);
  expect(r.iniciou).toBe(true);
  expect(r.hp.velho).toEqual([220 - 20 + 55, 275]);   // vida atual ganha a diferença (+55)
  expect(r.hp.novo).toBe(275); expect(r.hp.rk).toBe(225);
  expect(r.hp.inimigo).toBe(220);   // só vale para quem pesquisou
  expect(r.laminas).toBe(true);
  expect(r.dano0).toBe(13); expect(r.dano1).toBe(16);   // 13 × 1,2 = 15,6 → 16
  expect(r.tem).toEqual([true, true]);
});

test('Difícil constrói a Cidadela e treina elites até o limite dele (2 por tipo)', async ({ jogo }) => {
  test.setTimeout(240000);
  const todos = await sorteios(jogo, async () => {
    await comecar(jogo, { nivel: 'hard', semente: 7 });
    const r = await jogo.evaluate(async () => {
      const G = window.game.G;
      G.age[1] = 5; Object.assign(G.ai.res, { food: 9000, wood: 9000, stone: 9000, gold: 9000 });
      // o jogador não tem tropa: a Base dele não pode cair no meio do teste (a partida acabaria e a fila pararia)
      for (const b of G.buildings) if (b.team === 0 && b.type === 'keep') b.hp = b.maxHp = 1e9;
      for (const t of ['barracks', 'archery', 'stable']) { const E = await import('/js/entities.js'); const camp = G.buildings.find(b => b.team === 1 && b.type === 'camp'); E.addBuilding(t, camp.x - 6 - ['barracks', 'archery', 'stable'].indexOf(t) * 4, camp.y - 2, 1, 1); }
      return true;
    });
    expect(r).toBe(true);
    for (let i = 0; i < 12; i++) {
      await avancar(jogo, 120);
      await jogo.evaluate(() => { const A = window.game.G.ai.res; A.food = A.wood = A.stone = A.gold = 9000; });
    }
    return jogo.evaluate(() => {
      const G = window.game.G, q = t => G.units.filter(u => u.team === 1 && u.type === t).length + G.buildings.filter(b => b.team === 1 && b.type === 'citadel').reduce((n, b) => n + b.queue.filter(x => x === t).length, 0);
      return { cid: G.buildings.filter(b => b.team === 1 && b.type === 'citadel').length, champ: q('champion'), rk: q('royalknight') };
    });
  }, f => f.cid === 1 && f.champ > 0);
  const f = todos.at(-1);
  expect(f.cid).toBe(1);
  expect(f.champ).toBeGreaterThan(0);
  for (const t of todos) { expect(t.cid).toBeLessThanOrEqual(1); expect(t.champ).toBeLessThanOrEqual(2); expect(t.rk).toBeLessThanOrEqual(2); }
});

test('save: Cidadela, fila e Couraça voltam do save', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await prerequisitos(jogo, ['barracks', 'stable']);
  const r = await jogo.evaluate(async code => {
    const { B, E, G, c, keep } = await eval(code);
    E.addUnit('champion', keep.x - 2, keep.y + 5, 0); B.queueUnit(c, 'champion'); B.startCity(c, 'elitearmor');
    for (let i = 0; i < 450; i++) window.game.updateGame(0.1);
    window.game.saveGame();
    const raw = JSON.parse(localStorage.getItem('cp_save'));
    return { texto: JSON.stringify(raw).includes('"citadel"') && JSON.stringify(raw).includes('elitearmor') };
  }, montar);
  expect(r.texto).toBe(true);
});

test('Debug vitrine: Cidadela nas Eras IV e V, Azul e Vermelho, espelhada, sem erro', async ({ jogo }) => {
  await jogo.evaluate(() => window.game.startGame('showcase'));
  await expect(jogo.locator('#showcaseBar')).toBeVisible();
  const r = {};
  for (const era of [3, 4, 5]) {
    await jogo.click(`#showcaseBar [data-era="${era}"]`);
    r[era] = await jogo.evaluate(() => { const c = window.game.G.buildings.filter(b => b.type === 'citadel' && !b.look && !b.egypt); return { n: c.length, times: [...new Set(c.map(b => b.team))].sort().join(''), flip: c.filter(b => b.flip).length }; });
  }
  expect(r[4]).toEqual({ n: 4, times: '01', flip: 2 });
  expect(r[5]).toEqual({ n: 4, times: '01', flip: 2 });
  expect(r[3].n).toBeGreaterThanOrEqual(0);   // antes da Era IV a vitrine mostra tudo ou nada: só não pode dar erro
});
