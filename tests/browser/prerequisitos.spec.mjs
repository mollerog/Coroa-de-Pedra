// Pré-requisitos de construção: Cidadela exige Quartel e Estábulo prontos; Monumentos exigem Cidadela pronta;
// Oficina de cerco exige Ferreiro pronto. Obra não conta; o que já existe segue funcionando; Debug construções fica fora.
import { test, expect, comecar } from './fixtures.mjs';

test('travas: texto do motivo, obra não conta, e cair o pré-requisito não afeta o que já existe', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const B = await import('/js/buildings.js'), E = await import('/js/entities.js'), G = window.game.G;
    const keep = G.buildings.find(b => b.team === 0 && b.type === 'keep');
    G.age[0] = 5; for (const k of ['food', 'wood', 'stone', 'gold']) G.res[k] = 90000; G.fog.seen && G.fog.seen.fill(1);
    const livre = (t, de = 4) => { for (let r = de; r < 26; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) if (!B.placeProblem(t, keep.x + dx, keep.y + dy, 0, true)) return [keep.x + dx, keep.y + dy]; };
    const t = x => B.reqText(0, x);
    const o = { vazio: [t('citadel'), t('mon_guerra'), t('siege'), t('house')] };
    const q = livre('barracks'); const bq = E.addBuilding('barracks', q[0], q[1], 0, 0.3);   // em obra
    o.obra = t('citadel');
    bq.progress = 1; o.soQuartel = t('citadel');
    const e = livre('stable'); E.addBuilding('stable', e[0], e[1], 0, 1);
    o.pronto = t('citadel');
    const c = livre('citadel'); const bc = E.addBuilding('citadel', c[0], c[1], 0, 1);
    o.monOk = t('mon_saber');
    const f = livre('blacksmith'); const bf = E.addBuilding('blacksmith', f[0], f[1], 0, 1);
    o.cercoOk = t('siege');
    // pré-requisito cai: bloqueia novos, não derruba o que existe
    G.buildings.splice(G.buildings.indexOf(bf), 1);
    o.cercoCaiu = t('siege');
    o.placeProblem = B.placeProblem('siege', keep.x + 12, keep.y + 12, 0);
    o.citadelVive = G.buildings.includes(bc);
    G.showcase = true; o.showcase = t('citadel'); G.showcase = false;
    return o;
  });
  expect(r.vazio).toEqual(['Precisa de Quartel e Estábulo', 'Precisa da Cidadela', 'Precisa do Ferreiro', '']);
  expect(r.obra).toBe('Precisa de Quartel e Estábulo');
  expect(r.soQuartel).toBe('Precisa do Estábulo');
  expect(r.pronto).toBe('');
  expect(r.monOk).toBe('');
  expect(r.cercoOk).toBe('');
  expect(r.cercoCaiu).toBe('Precisa do Ferreiro');
  expect(r.placeProblem).toBe('precisa do ferreiro');
  expect(r.citadelVive).toBe(true);
  expect(r.showcase).toBe('');
});
