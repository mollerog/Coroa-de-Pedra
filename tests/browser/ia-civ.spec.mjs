// A IA usa o que é próprio do lado dela (js/ia-civ.js): Egito e medieval
import { test, expect, comecar } from './fixtures.mjs';

const jogar = (jogo, civ, nivel) => comecar(jogo, { nivel, semente: 5 }).then(() => jogo.evaluate(async civ => {
  const E = await import('/js/entities.js'), B = await import('/js/buildings.js'), G = window.game.G;
  G.civ = ['medieval', civ]; G.age[1] = 5; G.aiSeen.fill(1); G.ai.sawPriest = true;   // o Confessor só sai depois de ela ver um Sacerdote
  const camp = G.buildings.find(b => b.team === 1 && b.type === 'camp');
  const livre = tipo => { for (let r = 3; r < 22; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) if (!B.placeProblem(tipo, camp.x + dx, camp.y + dy, 1, true)) return E.addBuilding(tipo, camp.x + dx, camp.y + dy, 1, 1); };
  for (const t of ['barracks', 'chapel', 'archery', 'stable', 'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house']) livre(t);
  for (let i = 0; i < 10; i++) E.addUnit('soldier', camp.x + 5 + i * 0.4, camp.y + 5, 1);
  const vistos = new Set();
  for (let i = 0; i < 4500; i++) {
    G.ai.res = { food: 3000, wood: 3000, gold: 3000, stone: 3000 }; G.ai.lastAttackAt = 1e9; G.ai.nextAttackSize = 30;   // teto de exército alto: ela segue treinando
    window.game.updateGame(0.1);
    for (const u of G.units) if (u.team === 1) vistos.add(u.type);
  }
  return { unidades: [...vistos], pesquisas: Object.keys(G.cityTech[1] || {})};
}, civ));

const EGITO = ['bugler', 'priestess'], MEDIEVAL = ['maceman', 'confessor'];

test('IA Difícil de Egito treina e pesquisa o que é do Egito, e nada do medieval', async ({ jogo }) => {
  test.setTimeout(90000);
  const r = await jogar(jogo, 'egypt', 'hard');
  expect(r.unidades).toEqual(expect.arrayContaining(EGITO));
  expect(r.pesquisas).toEqual(expect.arrayContaining(['sledge', 'wedjat']));
  for (const t of MEDIEVAL) expect(r.unidades).not.toContain(t);
});

test('IA Difícil medieval treina e pesquisa o que é do medieval, e nada do Egito', async ({ jogo }) => {
  test.setTimeout(90000);
  const r = await jogar(jogo, 'medieval', 'hard');
  expect(r.unidades).toContain('confessor');
  expect(r.pesquisas).toEqual(expect.arrayContaining(['carpentry']));
  for (const t of EGITO) expect(r.unidades).not.toContain(t);
});

test('IA Fácil não usa nada disso', async ({ jogo }) => {
  test.setTimeout(90000);
  const r = await jogar(jogo, 'egypt', 'easy');
  for (const t of [...EGITO, ...MEDIEVAL, 'runner', 'climber']) expect(r.unidades).not.toContain(t);
  for (const t of ['sledge', 'wedjat']) expect(r.pesquisas).not.toContain(t);
});
