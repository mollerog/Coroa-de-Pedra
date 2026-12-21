// Base ocupada (v0.66.2): durante o avanço de era a Base aceita pesquisas na fila (começam depois),
// Muralhas de pedra continuam só com a Base livre, e os botões travados dizem o motivo.
import { test, expect, comecar } from './fixtures.mjs';

test('Avançando de era: Carrinho entra na fila e começa depois; Muralhas não; cancelar avanço solta a fila', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const B = await import('/js/buildings.js');
    const G = window.game.G, keep = G.buildings.find(b => b.type === 'keep');
    G.age[0] = 3; G.cityTech = [{}, {}]; Object.assign(G.res, { wood: 5000, stone: 5000, gold: 5000, food: 5000 });
    const out = {};
    out.start = B.startAge(keep);
    out.carrinho = B.enqueueTech(keep, 'city', 'wheelbarrow');
    out.fila = keep.techQ.length; out.ativa = !!keep.cityResearch;
    out.muralhaMsg = B.techProblem(keep, 'city', 'stonewalls');
    out.muralha = B.enqueueTech(keep, 'city', 'stonewalls');
    for (let t = 0; t < 100; t += 0.1) window.game.updateGame(0.1);   // Era IV leva 90 s
    out.era = G.age[0]; out.avancando = !!keep.advancing;
    out.depois = keep.cityResearch ? keep.cityResearch.tech : null;
    // cancelar o avanço também solta a fila
    keep.cityResearch = null; keep.techQ = []; G.cityTech[0].wheelbarrow = false;
    G.age[0] = 4; out.start2 = B.startAge(keep); out.q2 = B.enqueueTech(keep, 'city', 'wheelbarrow');
    B.cancelAge(keep); out.apos = keep.cityResearch ? keep.cityResearch.tech : null;
    return out;
  });
  expect(r.start).toBe(true);
  expect(r.carrinho).toBe(true);
  expect(r.fila).toBe(1); expect(r.ativa).toBe(false);
  expect(r.muralha).toBe(false); expect(r.muralhaMsg).toMatch(/Base livre/);
  expect(r.era).toBe(4); expect(r.avancando).toBe(false);
  expect(r.depois).toBe('wheelbarrow');
  expect(r.apos).toBe('wheelbarrow');
});
