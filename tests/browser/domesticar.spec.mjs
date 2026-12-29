// Domesticação: aldeão enche a barra, o elefante vira do time, entra no Cercado (até 5) e 1 guardado vira 1 Elefante de guerra
// (3 vagas). Botões, save, morte do Cercado, Fauna "Nenhuma" e a IA.
import { test, expect, comecar, sorteios } from './fixtures.mjs';

async function montar(jogo, { era = 3, semente = 5 } = {}) {
  await comecar(jogo, { nivel: 'normal', semente });
  await jogo.evaluate(async era => {
    const m = n => import(`/js/${n}.js`);
    const c = window.__t = { E: await m('entities'), F: await m('fauna'), C: await m('config'), D: await m('domesticar'), B: await m('buildings'), K: await m('commands'), V: await m('camera'), S: await m('state'), M: await m('movement'), ui: await m('ui') };
    const G = window.game.G, N = G.map.size;
    window.game.app.paused = true;
    G.fog.on = false; G.fog.seen.fill(1); G.units = G.units.filter(u => u.team === 0); G.fauna = []; G.ai.thinkTimer = 1e9;
    G.age = [era, era]; Object.assign(G.res, { food: 5000, wood: 5000, gold: 5000, stone: 5000 });
    c.campo = [];
    for (let y = 7; y < N - 7; y++) for (let x = 7; x < N - 7; x++) {
      let ok = true;
      for (let j = -5; j <= 5 && ok; j++) for (let i = -5; i <= 5; i++) { const k = (y + j) * N + x + i; const o = G.objectAt[k]; if (o && o.kind === 'b' || G.tile[k] === 1 || G.rel[k] !== 0) { ok = false; break; } }
      if (ok) c.campo.push([x, y]);
    }
    c.limpa = ([cx, cy]) => { for (const r of [...G.resources]) if (Math.abs(r.x - cx) < 7 && Math.abs(r.y - cy) < 7) c.E.removeResource(r); };   // tira as árvores do campo
    if (c.campo.length) c.limpa(c.campo[0]);
    c.roda = (s, ate = () => false) => { let t = 0; for (; t < s && !ate(); t += 0.1) window.game.updateGame(0.1); return t; };
    c.tropa = () => G.units.filter(u => u.team === 0 && u.type === 'tameelephant');
    c.fila = n => { for (let i = 0; i < n; i++) c.E.addUnit('tameelephant', c.campo[0][0] - 3, c.campo[0][1], 0); };
    // ordem com o botão direito numa entidade
    c.ordem = e => { const { cam, view } = c.S; const x = e.x + (e.size || 0) / 2, y = e.y + (e.size || 0) / 2; cam.x = (x - y) * 32; cam.y = (x + y) * 16; cam.zoom = 1; const [sx, sy] = c.V.worldToScreen(x, y); return c.K.commandAt(sx, sy - 8); };
  }, era);
  expect(await jogo.evaluate(() => window.__t.campo.length)).toBeGreaterThan(0);
}

test('dados: domesticado 0 vagas e não luta; Elefante de guerra 3 vagas; Cercado Era III 5×5, guarda 5', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => { const { C, B } = window.__t, u = C.UNITS, tem = Object.keys(C.ANIMALS).filter(k => C.ANIMALS[k].tame).sort();
    return { pop: [B.popOf('tameelephant'), B.popOf('warelephant'), B.popOf('soldier')], era: [C.BUILDINGS.corral.age, u.warelephant.age], cap: C.BUILDINGS.corral.pen.cap, size: C.BUILDINGS.corral.size, tem, sup: u.tameelephant.support }; });
  expect(r).toEqual({ pop: [0, 3, 1], era: [3, 4], cap: 5, size: 5, tem: ['bear', 'buffalo', 'camel', 'crocodile', 'elephant', 'goat', 'hippo', 'lion', 'panther', 'sheep', 'tiger'], sup: true });
});

test('aldeão domestica em 3 rodadas, o elefante se solta entre elas sem atacar, vira azul com a mesma parte da vida e o aldeão volta à coleta; Adestramento corta 40%', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, D, campo, roda, tropa } = window.__t, G = window.game.G, [cx, cy] = campo[0];
    const v = E.addUnit('villager', cx - 3.4, cy + 0.3, 0), a = F.addAnimal('elephant', cx + 1.37, cy + 0.61, 1);
    a.hp = a.maxHp / 2;
    const tree = G.resources.filter(o => o.type === 'tree').sort((p, q) => Math.hypot(p.x - cx, p.y - cy) - Math.hypot(q.x - cx, q.y - cy))[0];
    v.state = 'gather'; v.target = tree;
    D.startTame(v, a);
    const chega = roda(20, () => v.tmT > 0), r1 = roda(40, () => v.tmRound === 1), foge = a.state, x0 = a.x, y0 = a.y;
    const corre = roda(8, () => a.state !== 'flee'), longe = (Math.hypot(a.x - x0, a.y - y0)), piso = v.tmT;
    const barra = r1 + corre + roda(120, () => !!tropa().length), t = tropa()[0], volta = v.state;
    G.cityTech[0].taming = true;
    const a2 = F.addAnimal('elephant', v.x + 1, v.y + 0.2, 1); D.startTame(v, a2); roda(5, () => v.tmT > 0);
    return { chega, r1, foge, longe, piso, hp: v.hp, barra, vida: t.hp / t.maxHp, fauna: G.fauna.length, volta, segundo: roda(120, () => tropa().length === 2) };
  });
  expect(r.chega).toBeLessThan(12);
  expect(r.r1).toBeGreaterThan(18.5); expect(r.r1).toBeLessThan(22);
  expect(r.foge).toBe('flee'); expect(r.longe).toBeGreaterThan(4); expect(r.piso).toBeGreaterThan(19.9); expect(r.hp).toBe(25);
  expect(r.barra).toBeGreaterThan(62); expect(r.barra).toBeLessThan(100);
  expect(r.vida).toBeCloseTo(0.5, 1);
  expect(r.volta).toBe('gather');
  expect(r.segundo).toBeGreaterThan(36); expect(r.segundo).toBeLessThan(70);
});

test('susto: tropa a menos de 7 casas (ou luta a 9) recomeça a rodada e ele foge, sem atacar; aldeão, Explorador e Monge não assustam', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, D, campo, roda } = window.__t, G = window.game.G, [cx, cy] = campo[0];
    G.units = [];
    const v = E.addUnit('villager', cx, cy, 0), a = F.addAnimal('elephant', cx + 1, cy + 0.2, 1);
    for (const t of ['villager', 'scout', 'healer', 'tameelephant']) E.addUnit(t, cx - 2, cy + 2, 0).stance = 'none';
    D.startTame(v, a); roda(10); const calmo = v.tmT, comida = G.res.food;
    v.tmRound = 1; v.tmFed = 2; v.tmT = 30;
    const s = E.addUnit('soldier', a.x - 5, a.y, 1); s.stance = 'none'; s.hp = s.maxHp = 1e6;
    roda(0.2); const susto = [v.tmT, v.tmRound, v.state, a.state], x0 = a.x, y0 = a.y;
    roda(12, () => a.state !== 'flee'); const longe = Math.hypot(a.x - x0, a.y - y0);
    E.kill(s); roda(30, () => v.tmT > 21); const pagou = comida - G.res.food, volta = v.tmT;
    Object.assign(a, { x: cx + 1, y: cy + 0.2 }); Object.assign(v, { x: cx, y: cy, path: null });   // de volta ao campo aberto: na beira da mata ele não tem para onde correr
    const w = E.addUnit('villager', a.x - 4, a.y, 0); w.lastStrike = G.time; roda(0.2);   // caçando ali perto
    return { calmo, susto, longe, pagou, volta, luta: [v.tmT, a.state], hp: v.hp };
  });
  expect(r.calmo).toBeGreaterThan(8);
  expect(r.susto).toEqual([20, 1, 'tame', 'flee']); expect(r.longe).toBeGreaterThan(5);   // (até 12, mas o campo limpo do teste acaba antes)
  expect(r.volta).toBeGreaterThan(20); expect(r.pagou).toBe(50);
  expect(r.luta).toEqual([20, 'flee']); expect(r.hp).toBe(25);
});

test('comida: 50 por rodada (150 ao todo); faltou, volta uma rodada só e espera; chegou, continua', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, D, campo, roda, tropa } = window.__t, G = window.game.G, [cx, cy] = campo[0];
    G.units = []; G.res.food = 100;
    const v = E.addUnit('villager', cx, cy, 0), a = F.addAnimal('elephant', cx + 1, cy + 0.2, 1);
    D.startTame(v, a); roda(90, () => v.tmRound === 2); const duas = G.res.food;
    roda(40, () => v.tmHungry); const falta = [v.tmRound, v.tmT]; roda(20); const espera = [v.tmRound, v.tmT, v.state];
    G.res.food = 100; roda(120, () => !!tropa().length);
    return { duas, falta, espera, fim: G.res.food, ok: tropa().length };
  });
  expect(r).toEqual({ duas: 0, falta: [1, 20], espera: [1, 20, 'tame'], fim: 0, ok: 1 });
});

test('ordens: com aldeões, tocar no elefante domestica; Atacar vale 1 toque; na Era II recusa; tropa ataca', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, C, campo, ordem } = window.__t, G = window.game.G, [cx, cy] = campo[0];
    const v = E.addUnit('villager', cx - 4, cy, 0), w = E.addUnit('villager', cx - 4, cy + 2, 0), s = E.addUnit('soldier', cx - 4, cy - 3, 0);
    const a = F.addAnimal('elephant', cx + 2, cy, 1), b = F.addAnimal('elephant', cx + 3, cy + 3, 1);
    G.selection = [v, w]; ordem(a);
    const dois = [v, w].map(u => u.state), alvos = new Set([v.target, w.target]).size;
    G.wildAttack = true; ordem(a);
    const atk = [v.state, G.wildAttack]; ordem(a);
    const depois = v.state;
    G.selection = [s]; ordem(a); const tropa = s.state;
    v.state = 'idle'; v.target = null; G.age[0] = 2; G.selection = [v]; ordem(a);
    return { dois, alvos, atk, depois, tropa, era2: v.state };
  });
  expect(r).toEqual({ dois: ['tame', 'tame'], alvos: 2, atk: ['attack', false], depois: 'tame', tropa: 'attack', era2: 'idle' });
});

test('botão Domesticar no animal: vai o Domesticador livre; sem ele, o aldeão parado; todos ocupados, ninguém', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, F, campo, ui } = window.__t, G = window.game.G, [cx, cy] = campo[0];
    G.units = [];
    const longe = E.addUnit('villager', cx - 5, cy - 4, 0), perto = E.addUnit('villager', cx, cy, 0); longe.tamer = true;
    const a = F.addAnimal('elephant', cx + 2, cy, 1), toque = () => { G.selection = [a]; ui.refreshActions(); ui.updateUI(); const b = document.querySelector('#actions [data-action="tame"]'); b.click(); };
    toque(); const um = [longe.state, perto.state];
    longe.state = 'idle'; longe.target = null; longe.tamer = false; longe.state = 'gather'; longe.target = G.resources[0];
    toque(); const dois = [longe.state, perto.state];
    perto.state = 'build'; perto.target = null; toque();
    return { um, dois, tres: [longe.state, perto.state] };
  });
  expect(r).toEqual({ um: ['tame', 'idle'], dois: ['gather', 'tame'], tres: ['gather', 'build'] });
});

test('Cercado: guarda até 5, o 6º espera; 1 guardado = 1 Elefante de guerra de 3 vagas; caiu, solta os outros', async ({ jogo }) => {
  await montar(jogo, { era: 4 });
  const r = await jogo.evaluate(() => {
    const { E, B, campo, roda, tropa, fila, ordem } = window.__t, G = window.game.G, [cx, cy] = campo[0];
    const c = E.addBuilding('corral', cx, cy - 2, 0, 1);
    for (let i = 0; i < 5; i++) E.addBuilding('house', 0, i * 2, 0, 1);
    const semNada = B.queueUnit(c, 'warelephant');
    fila(6); const pop0 = B.popUsed(0);
    G.selection = tropa(); ordem(c);
    roda(40, () => c.pen && c.pen.length === 5); roda(3);
    const cheio = [c.pen.length, tropa().length], esperando = tropa()[0].state;
    const filaOk = [1, 2, 3].map(() => B.queueUnit(c, 'warelephant'));
    const livres = window.__t.D.penFree(c, 'tameelephant');
    roda(60, () => G.units.some(u => u.type === 'warelephant'));
    const depois = [c.pen.length, tropa().length, B.popUsed(0) - pop0];
    roda(8, () => c.pen.length === 5); const entrou6 = c.pen.length;
    E.kill(c); return { semNada, cheio, esperando, filaOk, livres, depois, entrou6, soltos: tropa().length };
  });
  expect(r.semNada).toBe(false);
  expect(r.cheio).toEqual([5, 1]); expect(r.esperando).toBe('enter');
  expect(r.filaOk).toEqual([true, true, true]); expect(r.livres).toBe(2);
  expect(r.depois[2]).toBe(3);
  expect(r.entrou6).toBe(5); expect(r.soltos).toBe(5);
});

test('camelo e búfalo: 2 rodadas de 15 s e 80 de comida; cada um guarda e treina só a sua unidade', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, D, B, campo, roda, ui } = window.__t, G = window.game.G, [cx, cy] = campo[0], out = {};
    G.units = []; for (let i = 0; i < 5; i++) E.addBuilding('house', 0, i * 2, 0, 1);
    for (const t of ['camel', 'buffalo']) {
      const v = E.addUnit('villager', cx - 2, cy + 3, 0), a = F.addAnimal(t, cx - 1, cy + 3.2, 1), f0 = G.res.food; D.startTame(v, a);
      out[t] = [roda(90, () => !G.fauna.length), f0 - G.res.food, v.hp, v.state === 'dead']; E.kill(v);
    }
    out.tipos = G.units.map(u => u.type);
    const c = E.addBuilding('corral', cx, cy - 2, 0, 1); G.units = [];
    c.pen = ['tamecamel']; out.so = ['warcamel', 'oxcart'].map(t => B.queueUnit(c, t)); roda(40, () => G.units.length); out.saiu = G.units.map(u => u.type); out.pen = c.pen.length;
    c.pen = ['tamebuffalo']; out.carro = [B.queueUnit(c, 'warcamel'), B.queueUnit(c, 'oxcart')]; roda(40, () => G.units.length > 1); out.saiu2 = G.units.map(u => u.type);
    // Botões: num mapa sem camelo nem búfalo, só o elefante
    c.pen = []; G.units = []; G.fauna = []; G.faunaWant = {};
    const botoes = () => { G.selection = [c]; ui.refreshActions(); ui.updateUI(); return [...document.querySelectorAll('#actions [data-action^="train:"]')].map(b => b.dataset.action.slice(6)); };
    out.sem = botoes(); G.faunaWant = { camel: 2 }; out.com = botoes(); return out;
  });
  for (const t of ['camel', 'buffalo']) { expect(r[t][0]).toBeGreaterThan(30); expect(r[t][0]).toBeLessThan(60); expect(r[t].slice(1)).toEqual([80, 25, false]); }
  expect(r).toMatchObject({ tipos: ['tamecamel', 'tamebuffalo'], so: [true, false], saiu: ['warcamel'], pen: 0, carro: [false, true], saiu2: ['warcamel', 'oxcart'] });
  expect(r.sem).not.toContain('warcamel'); expect(r.sem).not.toContain('oxcart'); expect(r.com).toContain('warcamel'); expect(r.com).not.toContain('oxcart');
});

test('camelo antes da Era III: a ordem do aldeão continua sendo caçar', async ({ jogo }) => {
  await montar(jogo, { era: 2 });
  const r = await jogo.evaluate(() => {
    const { E, F, campo, ordem } = window.__t, G = window.game.G, [cx, cy] = campo[0];
    const v = E.addUnit('villager', cx - 4, cy, 0), a = F.addAnimal('camel', cx + 2, cy, 1); G.selection = [v]; ordem(a); const dois = v.state;
    G.age[0] = 3; ordem(a); return [dois, v.state];
  });
  expect(r).toEqual(['attack', 'tame']);
});

test('Carro de bois: aldeões entregam nele, seguem quando ele anda, voltam à Base se ele cai; o do inimigo não serve; save', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, M, campo, roda } = window.__t, G = window.game.G, base = G.buildings.find(b => b.team === 0);
    G.units = [];
    const [cx, cy] = campo.sort((p, q) => Math.hypot(q[0] - base.x, q[1] - base.y) - Math.hypot(p[0] - base.x, p[1] - base.y))[0]; window.__t.limpa([cx, cy]);
    const tree = E.addResource('tree', cx, cy), v = E.addUnit('villager', cx - 2, cy, 0), mau = E.addUnit('oxcart', cx - 1.5, cy + 1.5, 1), meu = E.addUnit('oxcart', cx + 3, cy, 0);
    const enche = () => Object.assign(v, { state: 'gather', gatherType: 'tree', target: tree, phase: 'drop', carry: 10, carryType: 'wood', dropOff: null, path: null });
    const w0 = G.res.wood; enche(); roda(0.1); const foi = v.dropOff === meu; const t1 = roda(10, () => !v.carry), ganhou = G.res.wood - w0;
    // o carro sai andando com o aldeão a caminho
    v.x = cx - 4; v.y = cy; enche(); roda(0.3); M.moveUnits([meu], cx + 1, cy + 5); const t2 = roda(20, () => !v.carry);
    enche(); window.game.saveGame(); const S = await import('/js/save.js'); roda(0.1); window.game.saveGame(); S.loadGame();
    const g = window.game.G, w = g.units.find(u => u.id === v.id), c = g.units.find(u => u.id === meu.id), ref = w.dropOff === c;
    E.kill(c); roda(0.2); return { foi, t1, ganhou, t2, ref, depois: w.dropOff.type, ganhou2: g.res.wood - w0 };
  });
  expect(r).toMatchObject({ foi: true, ganhou: 10, ref: true, depois: 'keep' });
  expect(r.t1).toBeLessThan(6); expect(r.t2).toBeLessThan(12);
});

test('salvar e continuar mantém barra, guardados e profissão', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, F, D, campo, roda } = window.__t, [cx, cy] = campo[0];
    const c = E.addBuilding('corral', cx, cy - 2, 0, 1); c.pen = ['tameelephant', 'tameelephant'];
    const v = E.addUnit('villager', cx - 3, cy, 0), a = F.addAnimal('elephant', cx - 1.5, cy, 1); v.tamer = true;
    v.state = 'gather'; v.target = window.game.G.resources[0]; D.startTame(v, a); roda(6);
    const antes = v.tmT; window.game.saveGame();
    const S = await import('/js/save.js'); S.loadGame();
    const G = window.game.G, w = G.units.find(u => u.id === v.id);
    return { antes, depois: w.tmT, alvo: w.target.id === a.id && w.target !== a, volta: w.tmBack && w.tmBack.kind, tamer: w.tamer, pen: G.buildings.find(b => b.type === 'corral').pen };
  });
  expect(r.antes).toBeGreaterThan(1); expect(r.depois).toBe(r.antes);
  expect(r.alvo).toBe(true); expect(r.volta).toBe('r'); expect(r.tamer).toBe(true);
  expect(r.pen).toEqual(['tameelephant', 'tameelephant']);
});

test('sem fauna na partida, o Cercado e o Domesticador somem do menu', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { F, D } = window.__t, G = window.game.G;
    F.initFauna('normal', true); const com = D.tamingOn(); F.initFauna('off', true);
    return { com, sem: D.tamingOn(), n: G.fauna.length };
  });
  expect(r).toEqual({ com: true, sem: false, n: 0 });
});

test('IA Normal: vê elefantes, faz o Cercado, domestica, guarda e treina; Fácil não', async ({ jogo }) => {
  test.setTimeout(120000);
  const roda = nivel => jogo.evaluate(async nivel => {
    const { E, F, campo, roda } = window.__t, G = window.game.G, base = G.buildings.find(b => b.team === 1 && window.__t.C.DEF[b.type].base);
    const longe = p => Math.hypot(p[0] - base.x, p[1] - base.y), [cx, cy] = campo.filter(p => longe(p) > 20).sort((p, q) => longe(p) - longe(q))[0];   // longe da tropa dela, que assusta (como na partida: FAUNA.near)
    window.__t.limpa([cx, cy]); G.units = G.units.filter(u => u.team === 0); G.fauna = []; G.ai.level = nivel; G.ai.thinkTimer = 0; G.ai.herd = {};
    for (const [i, t] of ['stable', 'barracks'].entries()) if (!G.buildings.some(b => b.team === 1 && b.type === t)) { const s = window.__t.B; for (let y = base.y - 9; y < base.y + 12; y++) for (let x = base.x - 9; x < base.x + 12; x++) if (!G.buildings.some(b => b.team === 1 && b.type === t) && s.canPlace(t, x, y, 1)) E.addBuilding(t, x, y, 1, 1); }
    for (let i = 0; i < 14; i++) E.addUnit('villager', base.x - 1, base.y + 4, 1);
    for (let i = 0; i < 8; i++) E.addBuilding('house', 0, i * 2, 1, 1);
    F.addAnimal('elephant', cx, cy, 1); F.addAnimal('elephant', cx + 1.5, cy + 1, 1);
    const conta = t => G.units.filter(u => u.team === 1 && u.type === t).length;
    for (let i = 0; i < 34 && !conta('warelephant'); i++) { Object.assign(G.ai.res, { food: 3000, wood: 3000, gold: 3000, stone: 3000 }); for (const b of G.buildings) if (b.team === 0) b.hp = b.maxHp = 1e6; roda(10); E.addUnit('scout', cx, cy, 1).life = 1; if (i > 1) G.units = G.units.filter(u => !(u.life && conta('scout') > 1)); }
    return { cercado: G.buildings.some(b => b.team === 1 && b.type === 'corral'), guerra: conta('warelephant'), fauna: G.fauna.length };
  }, nivel);
  const todos = await sorteios(jogo, async () => { await montar(jogo, { era: 4 }); return { facil: await roda('easy'), r: await roda('normal') }; }, t => t.r.cercado && t.r.guerra > 0);
  for (const { facil } of todos) { expect(facil.cercado).toBe(false); expect(facil.guerra).toBe(0); }
  const { r } = todos.at(-1);
  expect(r.cercado).toBe(true); expect(r.guerra).toBeGreaterThan(0);
});

test('IA Normal com camelo no mapa: domestica, guarda e treina o Camelo de guerra; búfalo ela deixa', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, campo, roda, B, C } = window.__t, G = window.game.G, base = G.buildings.find(b => b.team === 1 && C.DEF[b.type].base);
    const longe = p => Math.hypot(p[0] - base.x, p[1] - base.y), [cx, cy] = campo.filter(p => longe(p) > 20).sort((p, q) => longe(p) - longe(q))[0];   // longe da tropa dela, que assusta
    window.__t.limpa([cx, cy]); G.units = []; G.fauna = []; G.ai.level = 'normal'; G.ai.thinkTimer = 0; G.ai.herd = {};
    corral: for (let y = base.y - 12; y < base.y + 14; y++) for (let x = base.x - 12; x < base.x + 14; x++) if (B.canPlace('corral', x, y, 1)) { E.addBuilding('corral', x, y, 1, 1); break corral; }
    for (let i = 0; i < 10; i++) E.addUnit('villager', base.x - 1, base.y + 4, 1);
    for (let i = 0; i < 8; i++) E.addBuilding('house', 0, i * 2, 1, 1);
    F.addAnimal('camel', cx, cy, 1); F.addAnimal('buffalo', cx + 3, cy + 2, 1);
    G.age[1] = 3; const olho = E.addUnit('scout', cx, cy, 1); olho.hp = olho.maxHp = 1e6; let tentou = false;
    const conta = t => G.units.filter(u => u.team === 1 && u.type === t).length;
    for (let i = 0; i < 40 && !conta('warcamel'); i++) { Object.assign(G.ai.res, { food: 3000, wood: 3000, gold: 3000, stone: 3000 }); olho.x = cx; olho.y = cy + 1; roda(6); tentou ||= G.units.some(u => u.state === 'tame' && u.target?.type === 'buffalo'); }
    return { corral: G.buildings.some(b => b.type === 'corral'), guerra: conta('warcamel'), carro: conta('oxcart') + conta('tamebuffalo'), tentou };
  });
  expect(r.corral).toBe(true); expect(r.guerra).toBeGreaterThan(0); expect(r.carro).toBe(0); expect(r.tentou).toBe(false);
});
