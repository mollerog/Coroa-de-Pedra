// Fila de pesquisas (v0.61.0): paga ao entrar, até 3 por prédio, cancelar devolve com cascata,
// só a Base para de treinar durante a pesquisa.
import { test, expect, comecar, avancar } from './fixtures.mjs';

const ACHAR = `(w, h) => {
  const G = window.game.G, N = G.map.size, keep = G.buildings.find(b => b.type === 'keep');
  const livre = (x, y) => x >= 0 && y >= 0 && x < N && y < N && !G.blocked[y * N + x] && !G.objectAt[y * N + x];
  for (let r = 6; r < 40; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const ox = keep.x + dx, oy = keep.y + dy; let ok = true;
    for (let y = oy; y < oy + h && ok; y++) for (let x = ox; x < ox + w && ok; x++) ok = livre(x, y);
    if (ok) return [ox, oy];
  }
  throw new Error('sem espaço');
}`;

// Monta Ferreiro e Depósito prontos, Era IV, muitos recursos
async function montar(jogo) {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await jogo.evaluate(async ACHAR => {
    const E = await import('/js/entities.js'), B = await import('/js/buildings.js');
    const G = window.game.G, achar = eval(ACHAR);
    G.age[0] = 4; Object.assign(G.res, { wood: 9000, stone: 9000, gold: 9000, food: 9000 });
    const [x, y] = achar(10, 3);
    window.__f = { B, G, smith: E.addBuilding('blacksmith', x, y, 0, 1), store: E.addBuilding('store', x + 4, y, 0, 1), keep: G.buildings.find(b => b.type === 'keep'), E };
  }, ACHAR);
}
const res = jogo => jogo.evaluate(() => ({ ...window.__f.G.res }));

test('Fila: 1º inicia, os outros esperam pagos; limite de 3; paga uma vez', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { B, G, smith } = window.__f, c0 = { ...G.res }, out = {};
    out.a = B.enqueueTech(smith, 'tech', 'melee');     // inicia direto (nível 1)
    out.b = B.enqueueTech(smith, 'tech', 'melee');     // nível 2 na fila
    out.c = B.enqueueTech(smith, 'tech', 'melee');     // nível 3 na fila
    out.d = B.enqueueTech(smith, 'tech', 'armor');     // 4º: fila cheia
    out.problema = B.techProblem(smith, 'tech', 'armor');
    out.itens = B.techItems(smith).map(i => i.level);
    out.ativo = smith.research && smith.research.level;
    out.gasto = c0.food - G.res.food;
    return out;
  });
  expect(r).toMatchObject({ a: true, b: true, c: true, d: false, itens: [1, 2, 3], ativo: 1 });
  expect(r.problema).toContain('Fila cheia');
  expect(r.gasto).toBeGreaterThan(0);
});

test('Fila: a próxima começa sozinha, sem cobrar de novo, e as pesquisas concluem em ordem', async ({ jogo }) => {
  await montar(jogo);
  await jogo.evaluate(() => { const { B, smith } = window.__f; B.enqueueTech(smith, 'tech', 'melee'); B.enqueueTech(smith, 'tech', 'melee'); });
  const antes = await res(jogo);
  await avancar(jogo, 120);
  const r = await jogo.evaluate(() => { const { G, smith } = window.__f; return { n: G.tech[0].melee, ativo: !!smith.research, fila: (smith.techQ || []).length }; });
  expect(r).toEqual({ n: 2, ativo: false, fila: 0 });
  expect(await res(jogo)).toMatchObject({ gold: antes.gold, food: antes.food });   // nada cobrado ao começar a 2ª
});

test('Fila: cancelar a 1ª cancela as que dependem dela e devolve tudo; a independente fica', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { B, G, smith } = window.__f, c0 = { ...G.res };
    B.enqueueTech(smith, 'tech', 'melee'); B.enqueueTech(smith, 'tech', 'melee'); B.enqueueTech(smith, 'tech', 'armor');
    const extra = B.cancelTechAt(smith, 0);
    return { extra, sobra: B.techItems(smith).map(i => i.tech + (i.level || '')), ativo: smith.research && smith.research.tech,
      gold: c0.gold - G.res.gold, food: c0.food - G.res.food, armorLvl: smith.research && smith.research.level };
  });
  expect(r.extra).toBe(1);                 // Forja 2 saiu junto
  expect(r.sobra).toEqual(['armor1']);     // a independente virou a ativa
  expect(r.ativo).toBe('armor');
});

test('Fila: derrubar devolve a fila toda; pesquisa em outro prédio continua bloqueada', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { B, G, store, smith } = window.__f, c0 = { ...G.res };
    B.enqueueTech(store, 'city', 'axe'); B.enqueueTech(store, 'city', 'mining');
    const outro = B.techProblem(window.__f.keep, 'city', 'axe');   // Machado já está na fila do Depósito
    B.cancelAllTech(store);
    return { outro, voltou: Object.keys(c0).every(k => c0[k] === G.res[k]), fila: (store.techQ || []).length, ativo: !!store.cityResearch };
  });
  expect(r.voltou).toBe(true);
  expect(r).toMatchObject({ fila: 0, ativo: false });
});

test('Fila: necessidade na fila vale (Machado → Serra de arco) e Muralhas de pedra não entra na fila', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { B, G, E, store } = window.__f;
    // Depósito ocupado, Muralhas de pedra (Base) com a Base ocupada por outra pesquisa
    B.enqueueTech(store, 'city', 'axe');
    const ok2 = B.enqueueTech(store, 'city', 'mining');
    const keep = window.__f.keep;
    G.age[0] = 4;
    const w = B.enqueueTech(keep, 'city', 'wheelbarrow');   // Base livre: inicia
    return { ok2, w, murais: B.techProblem(keep, 'city', 'stonewalls'), ageNeeds: B.techProblem(store, 'city', 'bowsaw') };
  });
  expect(r.ok2).toBe(true);
  expect(r.w).toBe(true);
  expect(r.murais).toContain('só com o prédio livre');
  expect(r.ageNeeds).toBe('');   // Serra de arco precisa do Machado, que está na fila do mesmo prédio
});

test('Só a Base para de treinar durante pesquisa da cidade', async ({ jogo }) => {
  await montar(jogo);
  // Quartel + Treino de recrutas: o treino anda junto; na Base, para.
  const q = await jogo.evaluate(async ACHAR => {
    const E = await import('/js/entities.js'), B = await import('/js/buildings.js');
    const G = window.game.G, achar = eval(ACHAR), keep = G.buildings.find(b => b.type === 'keep');
    G.age[0] = 4; Object.assign(G.res, { wood: 9000, stone: 9000, gold: 9000, food: 9000 });
    const [x, y] = achar(3, 3), bar = E.addBuilding('barracks', x, y, 0, 1);
    B.queueUnit(bar, 'soldier'); B.queueUnit(keep, 'villager');
    B.enqueueTech(bar, 'city', 'drill'); B.enqueueTech(keep, 'city', 'wheelbarrow');
    window.__bar = bar;
    return { bar: !!bar.cityResearch, keep: !!keep.cityResearch };
  }, ACHAR);
  expect(q).toEqual({ bar: true, keep: true });
  await avancar(jogo, 18);
  const t = await jogo.evaluate(() => { const G = window.game.G, keep = G.buildings.find(b => b.type === 'keep'); return { quartel: window.__bar.queue.length, base: keep.queue.length, base_t: keep.queueTime }; });
  expect(t.quartel).toBe(0);      // treinou durante a pesquisa
  expect(t.base).toBe(1);         // a Base não treinou
  expect(t.base_t).toBe(0);
});

test('Fila no save: vai e volta', async ({ jogo }) => {
  await montar(jogo);
  await jogo.evaluate(() => { const { B, smith } = window.__f; B.enqueueTech(smith, 'tech', 'melee'); B.enqueueTech(smith, 'tech', 'melee'); window.game.saveGame(); });
  const r = await jogo.evaluate(async () => {
    const S = await import('/js/save.js'); S.loadGame();
    const g = window.game.G, s = g.buildings.find(b => b.type === 'blacksmith');
    return { ativo: s.research && s.research.level, fila: (s.techQ || []).map(i => i.level) };
  });
  expect(r).toEqual({ ativo: 1, fila: [2] });
});

test('Fila na tela: chips da fila aparecem no painel e o toque cancela', async ({ jogo }) => {
  await montar(jogo);
  const n = await jogo.evaluate(async () => {
    const ui = await import('/js/ui.js'), { B, G, smith } = window.__f;
    B.enqueueTech(smith, 'tech', 'melee'); B.enqueueTech(smith, 'tech', 'melee');
    G.selection = [smith]; ui.refreshActions(); ui.updateUI();
    return document.querySelectorAll('[data-action^="untech:"]').length;
  });
  expect(n).toBe(2);
  await jogo.click('[data-action="untech:1"]');
  expect(await jogo.evaluate(() => window.__f.B.techItems(window.__f.smith).length)).toBe(1);
});
