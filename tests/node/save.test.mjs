// Save sem navegador: ida e volta, e save antigo sem um campo novo.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { setMapSize } from '../../js/config.js';
import { generateMap } from '../../js/map.js';
import { G } from '../../js/state.js';
import { addBuilding, addUnit } from '../../js/entities.js';
import { saveGame, loadGame, clearSave, savedInfo } from '../../js/save.js';

beforeEach(() => localStorage.clear());

const novo = (n = 48, seed = 5) => { setMapSize(n); assert.ok(generateMap(seed, 'hard', true)); };
const essencial = () => ({
  time: G.time, res: { ...G.res }, aiRes: { ...G.ai.res }, age: [...G.age], level: G.ai.level, map: { ...G.map },
  unidades: G.units.map(u => [u.id, u.type, u.team, u.x, u.y]),
  predios: G.buildings.map(b => [b.id, b.type, b.team, b.x, b.y, b.progress]),
  recursos: G.resources.map(r => [r.id, r.type, r.x, r.y, r.amount]),
  blocked: Buffer.from(G.blocked).toString('base64'),
});

test('salvar e carregar devolve o mesmo estado (mapa 48 e 192)', () => {
  for (const n of [48, 192]) {
    novo(n, 5);
    G.time = 123.4; G.res.wood = 321; G.age[0] = 2;
    const antes = essencial();
    assert.equal(saveGame(), true);
    assert.deepEqual(savedInfo(), { level: 'hard', time: 123.4, savedAt: savedInfo().savedAt, size: n });
    setMapSize(48); generateMap(9, 'easy', false);   // bagunça o estado atual
    assert.equal(loadGame(), true);
    assert.deepEqual(essencial(), antes);
  }
});

test('ligações entre objetos voltam como o mesmo objeto (alvo, depósito)', () => {
  novo();
  const v = G.units.find(u => u.type === 'villager'), keep = G.buildings.find(b => b.type === 'keep'), tree = G.resources.find(r => r.type === 'tree');
  v.target = tree; v.dropOff = keep;
  saveGame(); assert.equal(loadGame(), true);
  const v2 = G.units.find(u => u.id === v.id);
  assert.equal(v2.target, G.resources.find(r => r.id === tree.id));
  assert.equal(v2.dropOff, G.buildings.find(b => b.id === keep.id));
});

test('save de antes da pedra (sem res.stone) carrega com 0 de pedra e jazidas no mapa', () => {
  novo();
  saveGame();
  const d = JSON.parse(localStorage.getItem('cp_save'));
  delete d.res.stone; delete d.ai.res.stone;
  d.resources = d.resources.filter(r => r.type !== 'stone');
  localStorage.setItem('cp_save', JSON.stringify(d));
  assert.equal(loadGame(), true);
  assert.equal(G.res.stone, 0);
  assert.equal(G.ai.res.stone, 0);
  const pedras = G.resources.filter(r => r.type === 'stone');
  assert.ok(pedras.length >= 8, `jazidas de pedra: ${pedras.length}`);
  const N = 48;
  for (const p of pedras) {
    assert.equal(G.objectAt[p.y * N + p.x], p, 'jazida ocupa a casa dela');
    assert.equal(G.tile[p.y * N + p.x] === 1, false, 'jazida não cai na água');
  }
});

test('save sem tamanho (antes dos mapas 96/192) carrega no 48; versão diferente é recusada', () => {
  novo(48);
  saveGame();
  const d = JSON.parse(localStorage.getItem('cp_save'));
  delete d.size;
  localStorage.setItem('cp_save', JSON.stringify(d));
  setMapSize(192);
  assert.equal(loadGame(), true);
  assert.equal(G.tile.length, 48 * 48);
  localStorage.setItem('cp_save', JSON.stringify({ ...d, v: 1 }));
  assert.equal(loadGame(), false);
  assert.equal(savedInfo(), null);
  clearSave();
  assert.equal(localStorage.getItem('cp_save'), null);
});

test('aldeão e aldeã alternam por time, também depois de carregar e em save antigo', () => {
  novo();
  const fila = t => G.units.filter(u => u.type === 'villager' && u.team === t).map(u => u.fem ? 'F' : 'M').join('');
  assert.deepEqual([fila(0), fila(1)], ['MFM', 'MFM']);
  saveGame(); assert.equal(loadGame(), true);
  addUnit('villager', 10, 10, 0); addUnit('villager', 10, 10, 0);
  assert.equal(fila(0), 'MFMFM');
  const d = JSON.parse(localStorage.getItem('cp_save'));
  delete d.born; for (const u of d.units) delete u.fem;
  localStorage.setItem('cp_save', JSON.stringify(d));
  assert.equal(loadGame(), true);
  addUnit('villager', 10, 10, 0);
  assert.deepEqual([fila(0), fila(1)], ['MFMF', 'MFM']);
});

test('modelos da Casa em rodízio por time, também depois de carregar e em save antigo', () => {
  novo();
  const fila = () => G.buildings.filter(b => b.type === 'house' && b.team === 0).map(b => b.model).join('');
  const casa = x => addBuilding('house', x, 1, 0, 1);
  casa(1); casa(4); addBuilding('house', 1, 5, 1, 1); casa(7); casa(10);
  assert.equal(fila(), '0120');
  assert.equal(G.buildings.find(b => b.type === 'house' && b.team === 1).model, 0);
  saveGame(); assert.equal(loadGame(), true);
  casa(13); assert.equal(fila(), '01201');
  const d = JSON.parse(localStorage.getItem('cp_save'));
  saveGame(); delete d.models; for (const b of d.buildings) delete b.model;
  localStorage.setItem('cp_save', JSON.stringify(d));
  assert.equal(loadGame(), true);
  casa(16); assert.equal(fila(), '01201');
});

test('plantações da Fazenda em rodízio por time, também depois de carregar e em save antigo', () => {
  novo();
  const fila = () => G.buildings.filter(b => b.type === 'farm' && b.team === 0).map(b => b.model).join('');
  const roca = x => addBuilding('farm', x, 1, 0, 1);
  roca(1); roca(4); addBuilding('farm', 1, 5, 1, 1); roca(7); roca(10);
  assert.equal(fila(), '0120');
  assert.equal(G.buildings.find(b => b.type === 'farm' && b.team === 1).model, 0);
  saveGame(); assert.equal(loadGame(), true);
  roca(13); assert.equal(fila(), '01201');
  const d = JSON.parse(localStorage.getItem('cp_save'));
  saveGame(); delete d.models; for (const b of d.buildings) delete b.model;
  localStorage.setItem('cp_save', JSON.stringify(d));
  assert.equal(loadGame(), true);
  roca(16); assert.equal(fila(), '01201');
});

test('civilização de cada lado vai no save; save antigo (ou valor desconhecido) vale como medieval', () => {
  novo();
  assert.deepEqual(G.civ, ['medieval', 'medieval']);
  G.civ = ['egypt', 'medieval'];
  saveGame(); assert.equal(loadGame(), true);
  assert.deepEqual(G.civ, ['egypt', 'medieval']);
  for (const civ of [undefined, ['toString', 'egypt']]) {
    const d = JSON.parse(localStorage.getItem('cp_save'));
    d.civ = civ;
    localStorage.setItem('cp_save', JSON.stringify(d));
    assert.equal(loadGame(), true);
    assert.deepEqual(G.civ, civ ? ['medieval', 'egypt'] : ['medieval', 'medieval']);
  }
});
