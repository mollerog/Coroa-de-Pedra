// Serras e ravinas: sempre há passagem, o Justo espelha, e o tiro segue a altura
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setMapSize } from '../../js/config.js';
import { findMap, rangeDraw } from '../../js/map.js';
import { G } from '../../js/state.js';
import { canShoot, overTop } from '../../js/serra.js';

const alcance = (bloqueia) => {
  const N = G.map.size, k = G.buildings.find(b => b.type === 'keep'), seen = new Uint8Array(N * N), q = [(k.y + 2) * N + k.x + 4];
  seen[q[0]] = 1;
  for (let h = 0; h < q.length; h++) {
    const x = q[h] % N, y = (q[h] - x) / N;
    for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      const j = b * N + a;
      if (a >= 0 && b >= 0 && a < N && b < N && !seen[j] && !bloqueia(j)) { seen[j] = 1; q.push(j); }
    }
  }
  return seen;
};

for (const [tipo, alturas] of [['mountains', [3, 6, 9]], ['ravines', [1]]]) for (const n of [48, 96, 192]) {
  test(`${tipo} ${n}: tem serra, bloqueia, sobra passagem até o inimigo e o Justo espelha`, () => {
    setMapSize(n);
    for (let k = 1; k <= 6; k++) {
      assert.ok(findMap(k * 7919, 'normal', true, tipo, true, 40) >= 0, `sem mapa ${k}`);
      assert.ok(G.serraOn && G.serra.some(v => v), 'sem serra');
      for (let i = 0; i < n * n; i++) {
        if (!G.serra[i]) continue;
        assert.ok(alturas.includes(G.serra[i]));
        assert.equal(G.blocked[i], 1);
        assert.equal(G.serra[n * n - 1 - i], G.serra[i], 'não espelha');
      }
      const seen = alcance(j => G.tile[j] === 1 || G.serra[j] || G.rel[j] === 2 || G.rel[j] === 8);
      const camp = G.buildings.find(b => b.type === 'camp');
      assert.ok(seen[(camp.y - 1) * n + camp.x] || seen[(camp.y + camp.size) * n + camp.x], 'sem passagem até o inimigo');
    }
  });
}

test('nos mapas gerais, montanha ou ravina em 2 de cada 10', () => {
  let com = 0;
  for (let s = 0; s < 10000; s++) if (rangeDraw(s * 7 + 3)) com++;
  assert.ok(com > 1850 && com < 2150, `${com}`);
});

test('tiro: ravina qualquer atirador, 3 casas alcance 4+, 6 casas 7+, 9 casas ninguém', () => {
  assert.deepEqual([1, 4, 5, 7].map(r => overTop(r, 1)), [false, true, true, true]);
  assert.deepEqual([2, 4, 5, 7].map(r => overTop(r, 3)), [false, true, true, true]);
  assert.deepEqual([5, 6, 7, 9.5].map(r => overTop(r, 6)), [false, false, true, true]);
  assert.equal(overTop(20, 9), false);
  setMapSize(48);
  findMap(5, 'normal', true, 'mountains', false, 40);
  G.serra.fill(0); G.serra[20 * 48 + 10] = 6;
  const a = { x: 8.5, y: 20.5 }, b = { x: 13.5, y: 20.5 };
  assert.equal(canShoot(a, b, 5), false);
  assert.equal(canShoot(a, b, 7), true);
  assert.equal(canShoot(a, { x: 8.5, y: 25.5 }, 5), true);
});
