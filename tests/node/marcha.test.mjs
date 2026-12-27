// Ordem de marcha no andar Solto: cavalaria na frente, infantaria, atirador montado, atirador a pé, cerco por último.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setMapSize, MAP_SIZE } from '../../js/config.js';
import { generateMap } from '../../js/map.js';
import * as S from '../../js/state.js';
import { addUnit } from '../../js/entities.js';
import { moveUnits, updateMove, separateUnits } from '../../js/movement.js';

test('andar solto: chega na ordem certa, e quem atira na frente alivia o passo', () => {
  setMapSize(48);
  generateMap(5, 'normal', true);
  const G = S.G;
  G.units.length = 0;
  G.blocked.fill(0); G.objectAt.fill(null);   // campo aberto
  const make = (type, x, y) => { return addUnit(type, x + 0.5, y + 0.5, 0); };
  // começo invertido: cerco e atiradores na frente, cavalaria atrás
  const army = [];
  for (const [type, x] of [['catapult', 15], ['archer', 13], ['horsearcher', 11], ['soldier', 9], ['lancer', 7]])
    for (let y = 8; y < 13; y++) army.push(make(type, x, y));
  moveUnits(army, 36, 10, 'loose');
  const depth = type => { const l = army.filter(u => u.type === type).map(u => u.goal[0]); return l.reduce((a, b) => a + b, 0) / l.length; };
  assert.ok(depth('lancer') > depth('soldier') && depth('soldier') > depth('horsearcher') && depth('horsearcher') > depth('archer') && depth('archer') > depth('catapult'), 'vagas na ordem');

  let held = false, t = 0;
  while (t < 90 && army.some(u => u.state === 'move')) {
    t += 0.05; G.time += 0.05;
    for (const u of army) if (u.state === 'move') updateMove(u, 0.05);
    separateUnits(0.05);
    held ||= army.some(u => u.type === 'archer' && u.hold > 0);
  }
  assert.ok(held, 'arqueiro que ia na frente aliviou o passo');
  assert.ok(army.every(u => u.state !== 'move' && !u.hold), 'todos chegaram e ninguém ficou lento');
});

test('andar solto com um tipo só de tropa: ninguém espera', () => {
  setMapSize(48);
  generateMap(5, 'normal', true);
  const G = S.G;
  G.units.length = 0; G.blocked.fill(0); G.objectAt.fill(null);
  const army = [];
  for (let y = 8; y < 14; y++) for (const x of [8, 12]) army.push(addUnit('archer', x + 0.5, y + 0.5, 0));
  moveUnits(army, 30, 10, 'loose');
  for (let t = 0; t < 10; t += 0.05) {
    G.time += 0.05;
    for (const u of army) if (u.state === 'move') updateMove(u, 0.05);
    assert.ok(army.every(u => !u.hold));
  }
});
