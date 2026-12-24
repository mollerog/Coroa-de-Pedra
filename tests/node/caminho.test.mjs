// "Dá para chegar?" de uma vez só (reachFrom) tem de responder igual à busca de caminho (findPath).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setMapSize, MAP_SIZE } from '../../js/config.js';
import { generateMap } from '../../js/map.js';
import { findPath, reachFrom } from '../../js/pathfinding.js';
import { G, tileIndex, canWalk } from '../../js/state.js';

test('reachFrom responde igual ao findPath, também com um pátio fechado e saindo de dentro dele', () => {
  setMapSize(48);
  generateMap(5, 'normal', true);
  let cx = 0, cy = 0;
  achar: for (cy = 12; cy < MAP_SIZE - 12; cy++) for (cx = 12; cx < MAP_SIZE - 12; cx++) {
    let livre = true;
    for (let y = cy - 4; y <= cy + 4 && livre; y++) for (let x = cx - 4; x <= cx + 4; x++) if (!canWalk(tileIndex(x, y), 1)) { livre = false; break; }
    if (livre) break achar;
  }
  // anel de prédio inimigo em volta de (cx, cy)
  for (let y = cy - 3; y <= cy + 3; y++) for (let x = cx - 3; x <= cx + 3; x++) if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) === 3) {
    const i = tileIndex(x, y); G.blocked[i] = 1; G.objectAt[i] = { kind: 'b', type: 'house', team: 0, hp: 100 };
  }
  for (const [sx, sy] of [[cx + 0.5, cy + 0.5], [cx + 4.5, cy + 0.5]]) {
    const chega = reachFrom(sx, sy, 1), conta = { true: 0, false: 0 };
    for (const size of [1, 2, 6]) for (let y = 0; y <= MAP_SIZE - size; y++) for (let x = 0; x <= MAP_SIZE - size; x++) {
      const novo = chega({ x, y, size });
      conta[novo]++;
      assert.equal(novo, !!findPath(sx, sy, { x, y, size }, false, false, 1), `de ${sx},${sy} até ${x},${y} (${size})`);
    }
    assert.ok(conta.true > 0 && conta.false > 0);
  }
});
