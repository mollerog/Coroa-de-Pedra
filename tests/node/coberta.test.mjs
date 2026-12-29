// Telhadinho em pilares (erro repetido no desenho egípcio): a largura sai da parede e cada pilar fica inteiro
// debaixo da cobertura. Confere a conta da peça única (js/coberta.js) e recusa cobertura nova feita à mão.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { medidasCoberta, RAIO_CAPITEL } from '../../js/coberta.js';

const RENDER = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'js', 'render');

test('a cobertura tem exatamente a largura da parede', () => {
  for (const parede of [[-2.32, -0.6], [0.6, 2.32], [-0.4, 0.4]]) {
    const g = medidasCoberta(parede, -1.3, 0.3, -1.12, 0.09);
    assert.deepEqual([g.x0, g.x1], parede);
    assert.deepEqual([g.y0, g.y1], [-1.3, -1.3 + 0.3]);
  }
});

test('um pilar em cada ponta, inteiro debaixo da cobertura e espelhado na tela', () => {
  const [x0, x1] = [0.6, 2.32], r = 0.09, g = medidasCoberta([x0, x1], -1.3, 0.3, -1.12, r);
  const [a, b] = g.pilares, fundoNaBeira = g.y1 - -1.12;   // deslocamento da vista isométrica
  const folgaE = a - x0 + fundoNaBeira, folgaD = x1 - fundoNaBeira - b;
  assert.ok(Math.abs(folgaE - folgaD) < 1e-9, `pilares não espelhados: ${folgaE} x ${folgaD}`);
  assert.ok(folgaE >= r * RAIO_CAPITEL, 'capitel para fora da cobertura');
});

test('recusa o que já deu errado: capitel sobrando, pilar fora e parede estreita', () => {
  assert.throws(() => medidasCoberta([0, 2], 0, 0.3, 0.18, 0.09, 0.05), /capitel/);
  assert.throws(() => medidasCoberta([0, 2], 0, 0.3, 0.4, 0.09), /entre a parede e a beira/);
  assert.throws(() => medidasCoberta([0, 0.3], 0, 0.3, 0.18, 0.09), /estreita/);
});

// Coberturas que já estavam desenhadas (e aprovadas) antes da peça única: não se mexe nelas. Número = chamadas
// por arquivo. Construção nova usa coberta() (egypt-homes.js); outra forma de cobertura só com ok do Gabriel,
// e aí o número muda aqui.
const ANTIGAS = { 'egypt-army.js': 9, 'egypt-camp.js': 1, 'egypt-craft.js': 3, 'egypt-fortress.js': 2, 'egypt-homes.js': 10, 'egypt-houses.js': 7, 'egypt-towers.js': 7, 'egypt-trade.js': 4 };

test('nenhuma cobertura em pilares nova desenhada à mão', () => {
  const agora = {};
  for (const f of fs.readdirSync(RENDER).filter(f => /^egypt-.*\.js$/.test(f))) {
    const linhas = fs.readFileSync(path.join(RENDER, f), 'utf8').split('\n')
      .filter(l => !/^\s*(import\s|\/\/)|function (roofSlab|awning|portico|column|columns)\(/.test(l));
    const n = (linhas.join('\n').match(/\b(roofSlab|awning|portico|column|columns)\(/g) || []).length;
    if (n) agora[f] = n;
  }
  assert.deepEqual(agora, ANTIGAS, 'use coberta() (js/render/egypt-homes.js) para telhadinho em pilares');
});
