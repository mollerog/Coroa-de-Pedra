// Alcance mínimo da Catapulta e da Bombarda (minRng) e trava com soldado encostado (SIEGE_PIN).
import { test, expect, comecar } from './fixtures.mjs';

// Campo limpo longe das Bases; `cena` monta e devolve o que medir. A IA fica sem pensar.
const campo = (jogo, cena, arg) => comecar(jogo, { nivel: 'normal', semente: 5 }).then(() => jogo.evaluate(async ([fonte, arg]) => {
  const E = await import('/js/entities.js'), S = await import('/js/state.js'), K = await import('/js/combat.js'), UI = await import('/js/ui.js'), G = window.game.G, N = G.map?.size || 48;
  G.units.length = 0; if (G.fauna) G.fauna.length = 0; G.fog && G.fog.seen && G.fog.seen.fill(1);
  for (let y = 14; y < 34; y++) for (let x = 12; x < 36; x++) { const i = y * N + x; if (G.objectAt[i]) G.objectAt[i].dead = true; G.objectAt[i] = null; G.blocked[i] = 0; G.tile[i] = 0; }
  const passar = s => { for (let t = 0; t < s; t += 0.1) { S.aiOf(1).thinkTimer = 99; window.game.updateGame(0.1); } };
  const parado = u => { u.stance = 'none'; u.hp = u.maxHp = 9999; return u; };
  const mandar = (u, t, auto = false) => { u.state = 'attack'; u.target = t; u.path = null; u.repathTimer = 0; u.auto = auto; };
  return (0, eval)(`(${fonte})`)({ E, K, UI, G, passar, parado, mandar, arg });
}, [cena.toString(), arg]));

for (const tipo of ['catapult', 'bombard']) {
  test(`${tipo}: não acerta tropa a menos de 3 casas, acerta a mais`, async ({ jogo }) => {
    const r = await campo(jogo, ({ E, passar, parado, mandar, arg }) => {
      const dano = d => { const m = E.addUnit(arg, 18, 24, 0), a = parado(E.addUnit('archer', 18 + d, 24, 1)); a.state = 'idle'; a.cooldown = 1e9;
        m.hp = m.maxHp = 9999; mandar(m, a); const antes = a.hp; for (let k = 0; k < 6; k++) { a.x = 18 + d; a.y = 24; passar(1); } m.dead = a.dead = true; return antes - a.hp; };
      return { perto: dano(2.5), longe: dano(4) };
    }, tipo);
    expect(r.perto).toBe(0);
    expect(r.longe).toBeGreaterThan(0);
  });

  test(`${tipo}: soldado encostado trava o tiro no prédio; Explorador e aldeão não travam`, async ({ jogo }) => {
    const r = await campo(jogo, ({ E, K, UI, G, passar, parado, mandar, arg }) => {
      const out = {};
      for (const quem of ['', 'swordsman', 'scout', 'villager']) for (const time of [0, 1]) {
        const b = E.addBuilding('barracks', 14, 23, 1 - time, 2); b.hp = b.maxHp = 99999;
        const m = E.addUnit(arg, 21, 24.5, time); m.hp = m.maxHp = 9999; if (time) m.raider = true;
        const s = quem && parado(E.addUnit(quem, 22, 24.5, 1 - time)); mandar(m, b);
        for (let k = 0; k < 6; k++) { if (s) { s.x = 22; s.y = 24.5; s.state = 'idle'; } passar(1); }
        out[(quem || 'ninguem') + time] = b.hp < 99999;
        if (quem === 'swordsman' && !time) { G.selection = [m]; UI.updateUI(); out.texto = document.body.textContent.includes('Travada: soldado inimigo encostado'); }
        m.dead = true; if (s) s.dead = true; E.kill ? E.kill(b) : (b.dead = true); G.units.length = 0;
      }
      return out;
    }, tipo);
    expect(r).toEqual({ ninguem0: true, ninguem1: true, swordsman0: false, swordsman1: false, texto: true, scout0: true, scout1: true, villager0: true, villager1: true });
  });
}

test('alvo perto demais: troca por outro ao alcance; quem apanha não larga o prédio pelo soldado colado', async ({ jogo }) => {
  const r = await campo(jogo, ({ E, K, passar, parado, mandar }) => {
    const m = E.addUnit('catapult', 18, 24, 0), perto = parado(E.addUnit('archer', 20, 24, 1)), longe = parado(E.addUnit('archer', 23, 24, 1));
    m.hp = m.maxHp = 9999; perto.cooldown = longe.cooldown = 1e9; mandar(m, perto); passar(1);   // a névoa leva um instante para enxergar
    const trocou = m.target === longe;
    const b = E.addBuilding('barracks', 14, 26, 1, 2); mandar(m, b); K.damage(m, 1, perto);
    return { trocou, segue: m.target === b };
  });
  expect(r).toEqual({ trocou: true, segue: true });
});

test('Catapulta naval, Balista e arqueiros não têm mínimo', async ({ jogo }) => {
  const r = await jogo.evaluate(async () => { const { UNITS, BUILDINGS } = await import('/js/config.js');
    return [...Object.entries(UNITS), ...Object.entries(BUILDINGS)].filter(([, d]) => d.minRng).map(([k]) => k); });
  expect(r).toEqual(['catapult', 'bombard']);
});
