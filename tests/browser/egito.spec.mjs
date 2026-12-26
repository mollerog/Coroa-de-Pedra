// Debug expansão (v0.141.0): arena da expansão egípcia contra 10 inimigos. Fora do jogo base:
// não salva, e a partida seguinte volta ao normal.
import { test, expect, comecar, avancar } from './fixtures.mjs';

test('Debug expansão: as tropas lutam, vencem os 10 inimigos e nada é salvo', async ({ jogo }) => {
  await jogo.evaluate(() => { window.game.startGame('egito'); window.game.app.paused = true; });
  const antes = await jogo.evaluate(async () => {
    const G = window.game.G, C = await import('/js/commands.js'), cam = await import('/js/camera.js');
    const meus = G.units.filter(u => !u.team), foes = G.units.filter(u => u.team === 1);
    G.selection = meus;
    C.attackMoveAt(...cam.worldToScreen(foes[0].x, foes[0].y));
    return { meus: meus.length, foes: foes.length, tipos: new Set(meus.map(u => u.type)).size };
  });
  expect(antes).toEqual({ meus: 27, foes: 10, tipos: 15 });
  await avancar(jogo, 60);
  const r = await jogo.evaluate(() => ({ foes: window.game.G.units.filter(u => u.team === 1).length, won: window.game.G.egypt.won, save: window.game.saveGame() }));
  expect(r).toEqual({ foes: 0, won: true, save: false });
});

test('Debug expansão: recomeçar pela pausa, sair e começar uma partida normal', async ({ jogo }) => {
  await jogo.evaluate(() => window.game.startGame('egito'));
  await avancar(jogo, 1);
  await jogo.click('#btnMenu');
  await jogo.click('#egAgain');
  expect(await jogo.evaluate(() => window.game.G.units.length)).toBe(37);
  await jogo.click('#btnMenu');
  await jogo.click('#resume');
  await jogo.click('#btnMenu');
  await jogo.click('#toTitle');
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await avancar(jogo, 2);
  const r = await jogo.evaluate(() => ({ egypt: !!window.game.G.egypt, classe: document.getElementById('app').classList.contains('egito'), save: window.game.saveGame(), age: window.game.G.age[0], eg: window.game.G.units.filter(u => u.type.startsWith('eg_')).length }));
  expect(r).toEqual({ egypt: false, classe: false, save: true, age: 1, eg: 0 });
});

test('Debug expansão: clicar numa construção seleciona e mostra o nome, mesmo com tropa selecionada', async ({ jogo }) => {
  await jogo.evaluate(() => { window.game.startGame('egito'); });
  await jogo.click('#btnArmy');
  for (const i of [0, 1, 2, 3, 4, 5]) {
    await jogo.evaluate(i => import('/js/state.js').then(S => {   // traz a construção para o meio da tela
      const p = window.game.G.egypt.props[i], cx = p.x + p.size / 2, cy = p.y + p.size / 2;
      S.cam.x = (cx - cy) * 32; S.cam.y = (cx + cy) * 16;
    }), i);
    await avancar(jogo, 0.2);   // a câmera se ajusta à borda do mapa antes de medir o ponto
    const p = await jogo.evaluate(async i => {
      const cam = await import('/js/camera.js'), p = window.game.G.egypt.props[i];
      const [x, y] = cam.worldToScreen(p.x + p.size / 2, p.y + p.size / 2);
      const r = document.querySelector('canvas').getBoundingClientRect();
      return { x: r.left + x, y: r.top + y - 50, name: p.name };
    }, i);
    await jogo.mouse.click(p.x, p.y);
    await expect(jogo.locator('#selection')).toContainText(p.name);
  }
});

test('Debug expansão: a barra escolhe o confronto, e as ondas continuam', async ({ jogo }) => {
  await jogo.evaluate(() => window.game.startGame('egito'));
  await jogo.selectOption('#egSide', 'eg_god_anubis');
  await jogo.selectOption('#egFoes', 'eg_ammit');
  const um = await jogo.evaluate(() => window.game.G.units.map(u => `${u.type}:${u.team}`));
  expect(um).toEqual(['eg_god_anubis:0', 'eg_ammit:1']);
  await jogo.selectOption('#egSide', 'gods');
  await jogo.selectOption('#egFoes', 'waves');
  const onda = await jogo.evaluate(async () => {
    const { G, app, updateGame } = window.game, E = await import('/js/entities.js');
    app.paused = true;
    for (const u of G.units.filter(u => u.team === 1)) E.kill(u);
    updateGame(0.1); updateGame(0.1);
    return { onda: G.egypt.wave, inimigos: G.units.filter(u => u.team === 1).length, meus: G.units.filter(u => u.team === 0).length };
  });
  expect(onda).toEqual({ onda: 1, inimigos: 10, meus: 5 });
});

test('Debug expansão: tropa do jogo base é colocada com o direito, o esquerdo cancela, nos dois lados', async ({ jogo }) => {
  await jogo.evaluate(() => { window.game.startGame('egito'); window.game.app.paused = true; });
  await avancar(jogo, 0.2);
  const ponto = await jogo.evaluate(async () => {
    const cam = await import('/js/camera.js'), r = document.querySelector('canvas').getBoundingClientRect();
    const [x, y] = cam.worldToScreen(24.5, 30.5);
    return { x: r.left + x, y: r.top + y };
  });
  const conta = () => jogo.evaluate(() => window.game.G.units.filter(u => u.type === 'champion').map(u => u.team));
  await jogo.click('[data-action="egput:champion"]');
  await jogo.mouse.click(ponto.x, ponto.y, { button: 'right' });
  await jogo.mouse.click(ponto.x + 30, ponto.y, { button: 'right' });
  expect(await conta()).toEqual([1, 1]);
  await jogo.mouse.click(ponto.x, ponto.y);   // cancela
  await jogo.mouse.click(ponto.x, ponto.y, { button: 'right' });
  expect(await conta()).toEqual([1, 1]);
  await jogo.evaluate(() => { window.game.G.selection = []; });
  await avancar(jogo, 0.2);
  await jogo.click('[data-action="egside:1"]');
  await jogo.click('[data-action="egput:champion"]');
  await jogo.mouse.click(ponto.x - 30, ponto.y, { button: 'right' });
  expect((await conta()).sort()).toEqual([0, 1, 1]);
});

test('Debug expansão: toda tropa da lista entra na arena e luta sem erro', async ({ jogo }) => {
  await jogo.evaluate(() => { window.game.startGame('egito'); window.game.app.paused = true; });
  const n = await jogo.evaluate(async () => {
    const G = window.game.G, E = await import('/js/egito.js'), lista = E.baseUnits();
    lista.forEach((t, i) => { G.egypt.put = t; E.arena.team = i % 2; E.dropUnit(18.5 + i % 10, 26.5 + Math.floor(i / 10)); });
    E.arena.team = 1;
    return lista.length;
  });
  expect(n).toBeGreaterThan(30);
  await avancar(jogo, 20);
});

test('Debug expansão: cena montada do zero com o tempo parado pelo Espaço', async ({ jogo }) => {
  await jogo.evaluate(() => window.game.startGame('egito'));
  await jogo.selectOption('#egSide', 'none');
  await jogo.selectOption('#egFoes', '0');
  await avancar(jogo, 0.3);
  expect(await jogo.evaluate(() => window.game.G.units.length)).toBe(0);
  await jogo.keyboard.press('Space');
  const ponto = await jogo.evaluate(async () => {
    const cam = await import('/js/camera.js'), r = document.querySelector('canvas').getBoundingClientRect();
    const [x, y] = cam.worldToScreen(24.5, 30.5);
    return { x: r.left + x, y: r.top + y };
  });
  await jogo.click('[data-action="egput:champion"]');
  await jogo.mouse.click(ponto.x, ponto.y, { button: 'right' });
  await jogo.click('[data-action="egside:1"]');
  await jogo.mouse.click(ponto.x + 60, ponto.y, { button: 'right' });
  const antes = await jogo.evaluate(() => window.game.G.units.map(u => `${u.team}:${u.x}:${u.hp}`));
  expect(antes.length).toBe(2);
  await jogo.waitForTimeout(600);
  expect(await jogo.evaluate(() => window.game.G.units.map(u => `${u.team}:${u.x}:${u.hp}`))).toEqual(antes);
  await jogo.keyboard.press('Space');
  await avancar(jogo, 60);
  expect(await jogo.evaluate(() => window.game.G.units.length)).toBe(1);
});

test('Debug expansão: Fúria, Pesagem e Devorar', async ({ jogo }) => {
  await jogo.evaluate(() => { window.game.startGame('egito'); window.game.app.paused = true; });
  const r = await jogo.evaluate(async () => {
    const { G, updateGame } = window.game, E = await import('/js/egito.js'), C = await import('/js/combat.js'), N = await import('/js/entities.js');
    const P = await import('/js/poderes.js');
    for (const u of [...G.units]) N.kill(u);
    const put = (t, x, y, team) => { G.egypt.put = t; E.arena.team = team; E.dropUnit(x, y); return G.units.at(-1); };
    // Fúria: mais dano, golpe mais rápido e pressa só abaixo da metade
    const s = put('eg_god_sekhmet', 10.5, 30.5, 0), alvo = put('soldier', 40.5, 10.5, 1);
    const inteira = [C.attackOf(s, alvo), P.furyCooldown(s), P.furySpeed(s)];
    s.hp = s.maxHp * 0.25;
    const ferida = [C.attackOf(s, alvo), P.furyCooldown(s), P.furySpeed(s)];
    N.kill(s); N.kill(alvo);
    // Pesagem: marca o mais forte no raio; ele apanha mais e bate menos
    put('eg_god_anubis', 24.5, 30.5, 0);
    const fraco = put('soldier', 27.5, 30.5, 1), forte = put('champion', 28.5, 30.5, 1);
    updateGame(0.1);
    const antes = forte.hp; C.damage(forte, 20, null);
    const pesagem = { marcado: [P.weighed(forte), P.weighed(fraco)], recebe: antes - forte.hp, causa: P.dealtMul(forte) };
    for (const u of [...G.units]) N.kill(u);
    // Devorar: comum quase morto some e Ammit se cura; elite não, e há recarga
    const am = put('eg_ammit', 24.5, 30.5, 0);
    am.hp = 100;
    const v = put('soldier', 25.5, 30.5, 1); v.hp = v.maxHp * 0.2;
    const elite = put('champion', 40.5, 10.5, 1); elite.hp = 1;
    const podia = [P.canDevour(am, v), P.canDevour(am, elite)];
    for (let i = 0; i < 40 && !v.dead; i++) updateGame(0.1);
    return { inteira, ferida, pesagem, podia, devorou: v.dead, cura: am.hp, recarga: am.devourAt > G.time };
  });
  expect(r.ferida[0]).toBeGreaterThan(r.inteira[0]);
  expect(r.ferida[1]).toBeLessThan(r.inteira[1]);
  expect([r.inteira[2], r.ferida[2]]).toEqual([1, 1.2]);
  expect(r.pesagem).toEqual({ marcado: [true, false], recebe: 25, causa: 0.8 });
  expect(r.podia).toEqual([true, false]);
  expect([r.devorou, r.recarga]).toEqual([true, true]);
  expect(r.cura).toBeGreaterThan(100);
});

test('Debug expansão: as sete habilidades restantes', async ({ jogo }) => {
  await jogo.evaluate(() => { window.game.startGame('egito'); window.game.app.paused = true; });
  const r = await jogo.evaluate(async () => {
    const { G, updateGame } = window.game, E = await import('/js/egito.js'), C = await import('/js/combat.js'), N = await import('/js/entities.js'), P = await import('/js/poderes.js');
    const limpa = () => { for (const u of [...G.units]) N.kill(u); G.effects = []; G.egypt.storms = []; };
    const put = (t, x, y, team) => { G.egypt.put = t; E.arena.team = team; E.dropUnit(x, y); return G.units.at(-1); };
    const roda = s => { for (let i = 0; i < s * 10; i++) updateGame(0.1); };
    const out = {};
    limpa();   // Sobek: aliado perto apanha menos; inimigo colado passa a bater nele
    const sob = put('eg_god_sobek', 20.5, 30.5, 0), ali = put('archer', 19.5, 30.5, 0), ini = put('soldier', 22.5, 30.5, 1);
    roda(0.2);
    out.sobek = [P.takenMul(ali), P.takenMul(sob), ini.target === sob];
    limpa();   // Hórus: +1 de alcance, ataque mais rápido, revela
    put('eg_god_horus', 20.5, 30.5, 0); const arq = put('archer', 21.5, 30.5, 0), croc = put('eg_sobek', 23.5, 32.5, 1);
    croc.hid = true; const antes = C.rangeOf(arq);
    roda(0.1);
    out.horus = [C.rangeOf(arq) - antes, P.furyCooldown(arq) < 1.5, croc.hid];
    limpa();   // Crocodilo: parado se esconde; a mordida prende
    const c = put('eg_sobek', 20.5, 30.5, 0); roda(2.5);
    const escondido = c.hid, presa = put('cavalry', 21.4, 30.5, 1);
    for (let i = 0; i < 40 && !presa.rootUntil; i++) updateGame(0.1);
    out.croc = [escondido, c.hid, presa.rootUntil > G.time];
    limpa();   // Seth: tempestade empurra o centro e encurta o tiro
    put('eg_god_seth', 16.5, 30.5, 0); const a1 = put('archer', 22.5, 30.5, 1), a2 = put('archer', 23, 30.5, 1);
    const d0 = Math.hypot(a1.x - a2.x, a1.y - a2.y);
    roda(0.2);
    out.seth = [G.egypt.storms.length, C.rangeOf(a2), Math.hypot(a1.x - a2.x, a1.y - a2.y) > d0];
    limpa();   // Leoa: salta e a ferida sangra
    const l = put('eg_sekhmet', 16.5, 30.5, 0), cav = put('cavalry', 20.5, 30.5, 1);
    roda(0.6);
    out.leoa = [Math.hypot(l.x - cav.x, l.y - cav.y) < 1.6, cav.bleedUntil > G.time, cav.hp < cav.maxHp];
    limpa();   // Falcão: mergulha no atirador e volta
    const f = put('eg_falcon', 16.5, 30.5, 0), alvo = put('archer', 23.5, 30.5, 1);
    roda(1.5);
    out.falcao = [alvo.hp < alvo.maxHp - 25, f.act, Math.abs(f.x - 16.5) < 1.5];
    limpa();   // Apófis: investe em linha e envenena
    const ap = put('eg_apophis', 16.5, 30.5, 0), s1 = put('champion', 18.5, 30.5, 1), s2 = put('champion', 20.5, 30.5, 1);
    roda(1.6);
    out.investida = [ap.x > 20, s1.hp < s1.maxHp, s2.hp < s2.maxHp];
    roda(2.5);
    out.veneno = s1.venomUntil > 0 || s2.venomUntil > 0;
    return out;
  });
  expect(r).toEqual({ sobek: [0.8, 1, true], horus: [1, true, false], croc: [true, false, true], seth: [1, 1.5, true], leoa: [true, true, true], falcao: [true, null, true], investida: [true, true, true], veneno: true });
});

test('Debug expansão: egípcios e medievais são colocados em qualquer dos dois lados', async ({ jogo }) => {
  await jogo.evaluate(() => window.game.startGame('egito'));
  await jogo.selectOption('#egSide', 'none');
  await jogo.selectOption('#egFoes', '0');
  await avancar(jogo, 0.3);
  await jogo.keyboard.press('Space');
  const ponto = await jogo.evaluate(async () => {
    const cam = await import('/js/camera.js'), r = document.querySelector('canvas').getBoundingClientRect();
    const [x, y] = cam.worldToScreen(24.5, 30.5);
    return { x: r.left + x, y: r.top + y };
  });
  await jogo.click('[data-action="eglist:0"]');
  await jogo.click('[data-action="egput:eg_chariot"]');
  await jogo.mouse.click(ponto.x, ponto.y, { button: 'right' });
  await jogo.click('[data-action="egside:1"]');
  await jogo.mouse.click(ponto.x + 60, ponto.y, { button: 'right' });
  await jogo.click('[data-action="eglist:1"]');
  await jogo.click('[data-action="egput:champion"]');
  await jogo.mouse.click(ponto.x - 60, ponto.y, { button: 'right' });
  expect(await jogo.evaluate(() => window.game.G.units.map(u => `${u.type}:${u.team}`))).toEqual(['eg_chariot:1', 'eg_chariot:0', 'champion:0']);
});

test('Debug expansão: as dez tropas novas entram dos dois lados e lutam sem erro', async ({ jogo }) => {
  await jogo.evaluate(() => { window.game.startGame('egito'); window.game.app.paused = true; });
  const n = await jogo.evaluate(async () => {
    const G = window.game.G, E = await import('/js/egito.js'), N = await import('/js/entities.js');
    for (const u of [...G.units]) N.kill(u);
    E.NOVAS.forEach((t, i) => { G.egypt.put = t; for (const team of [0, 1]) { E.arena.team = team; E.dropUnit(20.5 + i % 5 + team * 3, 28.5 + Math.floor(i / 5) * 2 - team * 3); } });
    E.arena.team = 1;
    return G.units.length;
  });
  expect(n).toBe(20);
  for (let i = 0; i < 20; i++) await avancar(jogo, 1);
  expect(await jogo.evaluate(() => window.game.G.units.length)).toBeLessThan(20);
});

test('Debug expansão: contadores, cura do Sacerdote sem e toque do Corneteiro', async ({ jogo }) => {
  await jogo.evaluate(() => { window.game.startGame('egito'); window.game.app.paused = true; });
  const r = await jogo.evaluate(async () => {
    const G = window.game.G, E = await import('/js/egito.js'), N = await import('/js/entities.js'), C = await import('/js/combat.js'), M = await import('/js/movement.js');
    for (const u of [...G.units]) N.kill(u);
    const por = (t, x, y, team) => { G.egypt.put = t; E.arena.team = team; E.dropUnit(x, y); return G.units.at(-1); };
    const lanca = por('eg_lancer', 20.5, 30.5, 0), biga = por('eg_chariot', 30.5, 20.5, 1), machado = por('eg_axe', 30.5, 22.5, 1);
    const bonus = C.attackOf(lanca, biga) - C.attackOf(lanca, machado);
    const sem = por('eg_sem', 10.5, 30.5, 0), ferido = por('eg_shield', 11.5, 30.5, 0);
    por('eg_bugler', 9.5, 30.5, 0);
    ferido.hp = 50;
    for (let i = 0; i < 20; i++) window.game.updateGame(0.1);
    return { bonus, curou: ferido.hp > 55, semNaoLuta: !C.isFighter(sem), rapido: M.roped(ferido), longe: M.roped(biga) };
  });
  expect(r).toEqual({ bonus: 14, curou: true, semNaoLuta: true, rapido: 1.2, longe: 1 });
});
