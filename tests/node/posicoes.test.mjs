// Lugar dos baús de relíquia e das aldeias: longe das duas Bases e equilibrado entre os lados (SITES em config.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setMapSize, MAP_SIZES, SITES, RELICS, VILLAGE, DEF } from '../../js/config.js';
import { generateMap, MAP_TYPES } from '../../js/map.js';
import { G } from '../../js/state.js';
import { initRelics } from '../../js/reliquias.js';
import { initVillages } from '../../js/aldeias.js';

const SEMENTES = [1000, 2994];

for (const { n } of Object.values(MAP_SIZES)) test(`baús e aldeias longe das Bases e iguais para os dois lados (${n})`, () => {
  let total = 0;
  for (const type of Object.keys(MAP_TYPES)) for (const fair of [true, false]) for (const s of SEMENTES) {
    setMapSize(n);
    let ok = false;
    for (let i = 0; i < 150 && !ok; i++) ok = generateMap(s + i, 'normal', fair, type);
    if (!ok) continue;
    initRelics(); initVillages();
    const bases = [0, 1].map(t => G.buildings.find(b => b.team === t && DEF[b.type].base));
    const meio = o => [o.x + o.size / 2, o.y + o.size / 2], dist = (a, b) => Math.hypot(meio(a)[0] - meio(b)[0], meio(a)[1] - meio(b)[1]);
    const grupos = [[G.relics.chests.filter(c => !c.rare), RELICS.noBuild], [G.relics.chests.filter(c => c.rare), RELICS.noBuild], [G.villages, VILLAGE.noBuild]];
    for (const [lista, noBuild] of grupos) {
      const onde = `${type} ${n} ${fair ? 'Justo' : 'Livre'} semente ${s}`;
      assert.equal(lista.length % 2, 0, `sobrou um sem par: ${onde}`);
      for (const c of lista) for (const b of bases) {
        assert.ok(dist(c, b) >= SITES.span * dist(bases[0], bases[1]), `centro perto demais da Base: ${onde}`);
        const livres = Math.max(b.x - c.x - c.size, c.x - b.x - b.size, b.y - c.y - c.size, c.y - b.y - b.size) - noBuild;
        assert.ok(livres >= SITES.clear, `bloqueio a ${livres} casas da Base: ${onde}`);
      }
      total += lista.length;
    }
    for (const lista of [grupos[0][0], grupos[2][0]]) assert.equal(lista.filter(c => dist(c, bases[0]) < dist(c, bases[1])).length, lista.length / 2, `lados com quantidade diferente: ${type} ${n} ${s}`);
  }
  assert.ok(total > 0);
});
