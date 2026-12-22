// Melhorias próprias de Torre e Balista (v0.88.0): cadeia, pré-requisitos, efeitos, painel e IA.
import { test, expect, comecar } from './fixtures.mjs';

async function montar(jogo) {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  return jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), B = await import('/js/buildings.js'), S = await import('/js/state.js'), C = await import('/js/config.js');
    const G = window.game.G, keep = G.buildings.find(b => b.team === 0 && b.type === 'keep');
    G.age[0] = 5; Object.assign(G.res, { wood: 9000, stone: 9000, gold: 9000, food: 9000 });
    const t1 = E.addBuilding('tower', keep.x + 8, keep.y + 8, 0, 1), t2 = E.addBuilding('tower', keep.x + 10, keep.y + 8, 0, 1);
    const bl = E.addBuilding('stonetower', keep.x + 8, keep.y + 10, 0, 1);
    window.__t = { E, B, S, C, t1, t2, bl };
    return true;
  });
}
const rodar = (jogo, s) => jogo.evaluate(s => { for (let t = 0; t < s; t += 0.1) window.game.updateGame(0.1); }, s);

test('Torre: cadeia exige Seteiras, Flechas de ferro 1 e Alvenaria 2, e vale para todas as torres', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { B, S, t1, t2 } = window.__t, G = window.game.G, out = {};
    out.semSeteiras = B.techProblem(t1, 'city', 'tw1');
    G.cityTech[0].arrowslits = true;
    out.t1ok = B.techProblem(t1, 'city', 'tw1');
    out.t2antes = B.techProblem(t1, 'city', 'tw2');
    out.base = S.towerUp(0, 'tower');
    G.cityTech[0].tw1 = true; out.t1 = S.towerUp(0, 'tower');
    out.t2semFlechas = B.techProblem(t1, 'city', 'tw2');
    G.tech[0].ranged = 1; out.t2ok = B.techProblem(t1, 'city', 'tw2');
    G.cityTech[0].tw2 = true; out.t2 = S.towerUp(0, 'tower');
    out.t3semAlv = B.techProblem(t1, 'city', 'tw3');
    G.tech[0].masonry = 2; out.t3ok = B.techProblem(t2, 'city', 'tw3');
    G.cityTech[0].tw3 = true; out.t3 = S.towerUp(0, 'tower');
    out.inimigo = S.towerUp(1, 'tower'); out.base2 = S.towerUp(0, 'keep');
    return out;
  });
  expect(r.semSeteiras).toBe('Falta Seteiras');
  expect(r.t1ok).toBe('');
  expect(r.t2antes).toBe('Falta Guarnição treinada');
  expect(r.base).toEqual({ cd: 1.6, pierce: 0, dmg: 0 });
  expect(r.t1).toEqual({ cd: 1.35, pierce: 0, dmg: 0 });
  expect(r.t2semFlechas).toBe('Falta Flechas de ferro 1');
  expect(r.t2ok).toBe('');
  expect(r.t2).toEqual({ cd: 1.35, pierce: 1, dmg: 0 });
  expect(r.t3semAlv).toBe('Falta Alvenaria reforçada 2');
  expect(r.t3ok).toBe('');
  expect(r.t3).toEqual({ cd: 1.15, pierce: 1, dmg: 0 });
  expect(r.inimigo.cd).toBe(1.6);
  expect(r.base2).toBeNull();
});

test('Balista: efeitos 3,5 s, +4 de dano e 3,0 s com 2 de armadura ignorada', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { S } = window.__t, G = window.game.G, c = G.cityTech[0], out = [];
    out.push(S.towerUp(0, 'stonetower')); c.bl1 = true; out.push(S.towerUp(0, 'stonetower'));
    c.bl2 = true; out.push(S.towerUp(0, 'stonetower')); c.bl3 = true; out.push(S.towerUp(0, 'stonetower'));
    return out;
  });
  expect(r).toEqual([{ cd: 4, pierce: 0, dmg: 0 }, { cd: 3.5, pierce: 0, dmg: 0 }, { cd: 3.5, pierce: 0, dmg: 4 }, { cd: 3, pierce: 2, dmg: 4 }]);
});

test('Pesquisa feita numa Torre vale para a outra; custo pago; era trava', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { B, S, t1, t2 } = window.__t, G = window.game.G, out = {};
    G.cityTech[0].arrowslits = true;
    const antes = { ...G.res };
    out.ok = B.enqueueTech(t1, 'city', 'tw1');
    out.gasto = [antes.wood - G.res.wood, antes.stone - G.res.stone];
    out.outraBloqueada = B.techProblem(t2, 'city', 'tw1');
    G.tech[0].ranged = 1; G.age[0] = 3; out.era = B.techProblem(t1, 'city', 'tw2'); G.age[0] = 5;
    return out;
  });
  expect(r.ok).toBe(true);
  expect(r.gasto).toEqual([200, 150]);
  expect(r.outraBloqueada).toBe('Já feita ou em andamento');
  expect(r.era, 'Ponta perfurante só na Era IV').toContain('Requer');
  await rodar(jogo, 41);
  const f = await jogo.evaluate(() => ({ feita: !!window.game.G.cityTech[0].tw1, cd: window.__t.S.towerUp(0, 'tower').cd }));
  expect(f).toEqual({ feita: true, cd: 1.35 });
});

test('Torre: recarga mais curta e perfuração valem nos tiros', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, t1 } = window.__t, G = window.game.G, C = await import('/js/config.js'), Cb = await import('/js/combat.js');
    G.units = G.units.filter(u => u.team === 0 || u.type === 'villager');
    const alvo = E.addUnit('soldier', t1.x + 3, t1.y, 1);
    G.tech[1].armor = 3;
    const tiro = (cd) => { t1.cooldown = 0; alvo.hp = alvo.maxHp = 1000; Cb.updateBuildingDefense(t1, 0.01); return { dano: 1000 - alvo.hp, cd: t1.cooldown }; };
    const sem = tiro();
    G.cityTech[0].tw1 = G.cityTech[0].tw2 = true;
    const com = tiro();
    return { sem, com, dmg: C.BUILDINGS.tower.dmg };
  });
  expect(r.sem.cd).toBeCloseTo(1.6, 1);
  expect(r.com.cd).toBeCloseTo(1.35, 1);
  expect(r.com.dano, 'ignora 1 de armadura').toBe(Math.max(1, r.sem.dano + 1));
});

test('Painel da Torre e da Balista mostra as melhorias, travadas com o motivo', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { t1, bl } = window.__t, G = window.game.G, ui = await import('/js/ui.js');
    const ler = b => { G.selection = [b]; ui.refreshActions(); ui.updateUI(); return [...document.querySelectorAll('#actions button')].map(e => e.textContent.trim().replace(/\s+/g, ' ')); };
    const sem = ler(t1), semBl = ler(bl);
    G.cityTech[0].arrowslits = true;
    const com = ler(t1);
    return { sem, semBl, com };
  });
  const txt = a => a.join('|');
  expect(txt(r.sem)).toContain('Guarnição'); expect(txt(r.sem)).toContain('Perfurante'); expect(txt(r.sem)).toContain('Salva');
  expect(txt(r.semBl)).toContain('Torção'); expect(txt(r.semBl)).toContain('Virote'); expect(txt(r.semBl)).toContain('Armação');
  expect(txt(r.sem), 'travada: mostra requisito').toContain('requisito');
  expect(txt(r.com), 'com Seteiras, a 1ª mostra custo').toContain('200');
});

test('Cada melhoria de Torre/Balista está nas duas tabelas (CITY_TECHS e TOWER_UP)', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const C = await import('/js/config.js');
    return { sob: Object.keys(C.CITY_TECHS).filter(k => C.CITY_TECHS[k].show), ups: Object.values(C.TOWER_UP).map(t => t.techs).flat() };
  });
  expect(r.sob.sort()).toEqual(r.ups.sort());
});

test('A IA pesquisa as melhorias da Torre no Debug IAs com 2 torres', async ({ jogo }) => {
  const feito = async n => {
    await comecar(jogo, { nivel: 'spectate', semente: 5 });
    await jogo.evaluate(async n => {
      const E = await import('/js/entities.js'), G = window.game.G, keep = G.buildings.find(b => b.team === 1 && DEFbase(b));
      function DEFbase(b) { return b.type === 'keep' || b.type === 'camp'; }
      G.age[1] = 3; G.cityTech[1].arrowslits = true;
      let postas = 0;
      for (let r = 5; r < 14 && postas < n; r++) for (let dx = -r; dx <= r && postas < n; dx += 2) {
        const x = keep.x + dx, y = keep.y - r, i = y * G.map.size + x;
        if (x > 0 && y > 0 && !G.blocked[i] && !G.objectAt[i]) { E.addBuilding('tower', x, y, 1, 1); postas++; }
      }
      window.__n = postas;
    }, n);
    return jogo.evaluate(() => {
      const G = window.game.G;
      for (let t = 0; t < 90; t += 0.1) { Object.assign(G.ai.res, { food: 9000, wood: 9000, gold: 9000, stone: 9000 }); window.game.updateGame(0.1); 
        if (G.cityTech[1].tw1 || G.buildings.some(b => b.team === 1 && b.cityResearch && b.cityResearch.tech === 'tw1')) return { postas: window.__n, fez: true }; }
      return { postas: window.__n, fez: false };
    });
  };
  expect(await feito(2)).toEqual({ postas: 2, fez: true });
});
