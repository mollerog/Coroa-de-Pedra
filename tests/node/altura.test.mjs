// Bônus de altura: de cima +20% por nível, de baixo −20%, sem relevo nada muda
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setMapSize } from '../../js/config.js';
import { generateMap } from '../../js/map.js';
import { G } from '../../js/state.js';
import { heightMul } from '../../js/combat.js';

test('heightMul: nível a mais +20%, a menos −20%, mesmo nível 1, sem relevo 1', () => {
  setMapSize(96); assert.ok(generateMap(62, 'normal', true, 'hills'));
  const N = 96, pos = v => { const i = G.rel.indexOf(v); return [i % N + 0.5, Math.floor(i / N) + 0.5]; };
  const [lx, ly] = pos(0), [t1x, t1y] = pos(1), [t2x, t2y] = pos(3);
  const u = (x, y) => ({ kind: 'u', x, y }), low = u(lx, ly), mid = u(t1x, t1y), top = u(t2x, t2y);
  assert.equal(heightMul(mid, low), 1.2);
  assert.equal(heightMul(low, mid), 0.8);
  assert.equal(heightMul(top, low), 1.4);
  assert.equal(heightMul(low, top), 0.6);
  assert.equal(heightMul(mid, mid), 1);
  generateMap(5, 'normal', true, 'lakes');
  assert.equal(heightMul(low, top), 1);
});
