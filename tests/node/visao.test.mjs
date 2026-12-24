// Quem atira tem que enxergar pelo menos o próprio alcance (cerco: exatamente).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIGHT, DEF, STANCE } from '../../js/config.js';

test('visão ≥ alcance para toda unidade e prédio que atira', () => {
  for (const [t, d] of Object.entries(DEF)) {
    if (!d.rng || !(d.dmg > 0) || d.support) continue;
    if (d.rng <= 1) continue;   // corpo a corpo: coberto por "soldado vê além da reação de 6"
    assert.ok((SIGHT[t] || SIGHT.default) >= d.rng || DEF[t].base, `${t}: visão ${SIGHT[t]} < alcance ${d.rng}`);
  }
});

test('Lanceiro vê além da distância em que reage (6 casas)', () => {
  assert.ok(SIGHT.soldier > 6);
});

test('todo combatente vê além da distância do alerta das posturas', () => {
  for (const t of ['soldier', 'swordsman', 'archer', 'skirmisher', 'crossbow', 'cavalry', 'horsearcher', 'lancer', 'arquebus', 'catapult', 'bombard'])
    assert.ok(SIGHT[t] >= STANCE.alertFar, `${t}: visão ${SIGHT[t]} < alerta ${STANCE.alertFar}`);
});

test('Torre de vigia: visão maior que toda estrutura e que o Explorador; sobe por nível', async () => {
  const { WATCH } = await import('../../js/config.js');
  assert.deepEqual(WATCH.sight, [14, 16, 18]);
  for (const [t, d] of Object.entries(DEF)) if (d.rng) assert.ok(WATCH.sight[0] > (SIGHT[t] || SIGHT.default), `vigia ≤ ${t}`);
  assert.ok(WATCH.sight[0] > SIGHT.scout);
});
