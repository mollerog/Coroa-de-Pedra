// Pedra resiste a tropa comum (STURDY): muralha, portão de pedra, Torre e Balista; cerco e elefante batem cheio.
import { test, expect, comecar } from './fixtures.mjs';

test('tropa comum bate menos em pedra; cerco, elefante, Base e madeira ficam como eram', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const K = await import('/js/combat.js');
    const at = (type, alvo, extra) => K.attackOf({ kind: 'u', type, team: 0, x: 5, y: 5 }, { kind: 'b', type: alvo, team: 1, x: 6, y: 5, size: 1 }, extra);
    const linha = t => ['house', 'camp', 'palisade', 'wall', 'stonegate', 'tower', 'stonetower'].map(b => at(t, b));
    return { lanceiro: linha('soldier'), arqueiro: linha('archer'), catapulta: linha('catapult'), elefante: linha('warelephant'), carga: [at('lancer', 'house', 18), at('lancer', 'wall', 18)] };
  });
  expect(r.lanceiro).toEqual([6, 6, 6, 2, 2, 2, 2]);
  expect(r.arqueiro).toEqual([6, 6, 6, 1, 1, 1, 1]);
  expect(new Set(r.catapulta)).toEqual(new Set([64]));
  expect(new Set(r.elefante)).toEqual(new Set([14]));
  expect(r.carga).toEqual([24, 10]);
});
