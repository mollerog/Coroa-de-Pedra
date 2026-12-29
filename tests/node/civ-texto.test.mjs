import { test } from 'node:test';
import assert from 'node:assert/strict';
import { egyptTexts } from '../../js/civ-texto.js';

test('nomes do Egito nas frases; medieval igual; trocar duas vezes não muda', () => {
  const egypt = egyptTexts(true), medieval = egyptTexts(false);
  for (const [de, para] of [
    ['As Fazendas coladas nele são colhidas mais rápido.', 'Os Campos irrigados colados nele são colhidos mais rápido.'],
    ['Levando a relíquia à Capela', 'Levando a relíquia ao Santuário'],
    ['Precisa da Cidadela. Volte à Base.', 'Precisa da Fortaleza de fronteira. Volte à Casa do governador.'],
    ['O Monge e o Sacerdote', 'O Sacerdote sem e o Sumo sacerdote'],
    ['Um Explorador inimigo foi visto', 'Um Explorador inimigo foi visto'],
    ['Guarda até 8 ovelhas', 'Guarda até 8 ovelhas'],
  ]) {
    assert.equal(egypt(de), para);
    assert.equal(egypt(egypt(de)), para);
    assert.equal(medieval(de), de);
  }
});
