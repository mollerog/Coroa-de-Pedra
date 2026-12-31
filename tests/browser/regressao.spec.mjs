// 2. Regressão: cada bug que já mordeu vira um teste que morde de volta.
// Todos usam o código do jogo como ele roda (módulos importados na própria página).
import { test, expect, comecar, avancar, atualizarHud, sorteios } from './fixtures.mjs';

// Procura, perto da Base do jogador, um retângulo w×h de casas totalmente livres
const ACHAR_LIVRE = `(w, h, longe = 0) => {
  const G = window.game.G, N = G.map.size, keep = G.buildings.find(b => b.type === 'keep');
  const livre = (x, y) => x >= 0 && y >= 0 && x < N && y < N && !G.blocked[y * N + x] && !G.objectAt[y * N + x]
    && !G.units.some(u => Math.floor(u.x) === x && Math.floor(u.y) === y);
  for (let r = 6 + longe; r < 40; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const ox = keep.x + dx, oy = keep.y + dy; let ok = true;
    for (let y = oy; y < oy + h && ok; y++) for (let x = ox; x < ox + w && ok; x++) ok = livre(x, y);
    if (ok) return [ox, oy];
  }
  throw new Error('sem espaço livre');
}`;

// Um inimigo bate num aldeão: aparece o aviso urgente e o botão "Ir até o ataque"
async function sobAtaque(jogo) {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await avancar(jogo, 5);
  await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), C = await import('/js/combat.js');
    const G = window.game.G, v = G.units.find(u => u.team === 0 && u.type === 'villager');
    window.__inimigo = E.addUnit('soldier', v.x + 1, v.y, 1);
    C.damage(v, 1, window.__inimigo);
  });
  await atualizarHud(jogo);
  await expect(jogo.locator('#toast')).toHaveText('Você está sendo atacado!');
  await expect(jogo.locator('#btnAlert')).toBeVisible();
}
const perder = jogo => jogo.evaluate(async () => {
  const E = await import('/js/entities.js');
  E.kill(window.game.G.buildings.find(b => b.type === 'keep'));
});

test('banner de ataque: nenhum aviso novo depois da derrota (v0.44.0)', async ({ jogo }) => {
  await sobAtaque(jogo);
  await jogo.evaluate(async () => (await import('/js/ui.js')).resetToasts());   // o aviso de antes já sumiu (são 6 s)
  await perder(jogo);
  await expect(jogo.locator('#overlay')).toContainText('Derrota');
  // o ataque continua depois da derrota (sem a trava de 10 s entre avisos)
  await jogo.evaluate(async () => {
    const C = await import('/js/combat.js'), G = window.game.G;
    G.lastAlert = -99;
    const v = G.units.find(u => u.team === 0 && u.type === 'villager');
    C.damage(v, 1, window.__inimigo);
  });
  expect(await jogo.locator('#toast').evaluate(el => el.textContent)).not.toBe('Você está sendo atacado!');
});

test('banner de ataque: partida nova começa sem aviso nem botão herdados', async ({ jogo }) => {
  await sobAtaque(jogo);
  await perder(jogo);   // perde com o aviso ainda na tela
  await expect(jogo.locator('#overlay')).toContainText('Derrota');
  // "Jogar de novo" pela tela de fim (botão de verdade) e confere aos 0:00
  await jogo.evaluate(() => { document.querySelector('#overlay #restart').click(); window.game.app.paused = true; });
  await expect(jogo.locator('#overlay')).toBeHidden();
  expect(await jogo.evaluate(() => window.game.G.time)).toBe(0);
  await atualizarHud(jogo);
  await expect(jogo.locator('#toast')).not.toHaveText('Você está sendo atacado!');
  expect(await jogo.locator('#toast').evaluate(el => el.style.opacity), 'aviso escondido (resetToasts)').toBe('0');
  await expect(jogo.locator('#btnAlert')).toBeHidden();
});

test('Mina: bônus de +50% uma vez por jazida, mesmo depois de cortar árvore', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), B = await import('/js/buildings.js'), U = await import('/js/units.js');
    const ui = await import('/js/ui.js');
    const G = window.game.G, keep = G.buildings.find(b => b.type === 'keep');
    // v0.32.0–v0.47.2: depois da 1ª árvore cortada a Mina deixava de se ligar à jazida
    E.removeResource(G.resources.find(o => o.type === 'tree'));
    const d = o => Math.hypot(o.x - keep.x, o.y - keep.y);
    const ouro = G.resources.filter(o => o.type === 'gold').sort((a, b) => d(a) - d(b))[0];
    const v = G.units.find(u => u.team === 0 && u.type === 'villager');
    G.res.wood = 1000;
    const construir = () => {
      const m = B.createFoundation('mine', ouro.x, ouro.y, 0);
      U.startBuild(v, m);
      for (let t = 0; t < 180 && m.progress < 1; t += 0.1) window.game.updateGame(0.1);
      return m;
    };
    const inicial = ouro.amount;
    const m1 = construir();
    const depois1 = ouro.amount, ligada = m1.oreId === ouro.id && ouro.mineId === m1.id;
    // derruba (dois toques, como o jogador) e refaz na mesma jazida
    ui.demolish(m1); ui.demolish(m1);
    const derrubou = m1.dead;
    for (const u of G.units) if (u.team === 0) { u.state = 'idle'; u.target = null; u.path = null; }   // ninguém tira ouro no meio
    const antes2 = ouro.amount;
    const m2 = construir();
    return { inicial, depois1, ligada, derrubou, antes2, depois2: ouro.amount, pronta: [m1.progress, m2.progress], boost: ouro.mineBoost };
  });
  expect(r.pronta).toEqual([1, 1]);
  expect(r.ligada, 'Mina ligada à jazida').toBe(true);
  expect(r.depois1, '1ª Mina: +50% do que sobrou').toBe(Math.round(r.inicial * 1.5));
  expect(r.derrubou).toBe(true);
  expect(r.boost).toBe(1);
  expect(r.depois2, '2ª Mina na mesma jazida não dá bônus de novo').toBeLessThanOrEqual(r.antes2);
});

test('cancelar portão em obra devolve a peça de muralha', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async ACHAR => {
    const E = await import('/js/entities.js'), B = await import('/js/buildings.js'), ui = await import('/js/ui.js');
    const G = window.game.G, N = G.map.size, achar = eval(ACHAR);
    const [x, y] = achar(3, 1);
    const pecas = [0, 1, 2].map(i => E.addBuilding('palisade', x + i, y, 0, 1));
    pecas[1].hp = 120;   // a peça do meio estava avariada
    Object.assign(G.res, { food: 9999, wood: 9999, gold: 9999, stone: 9999 });
    G.age[0] = 2;   // portão de madeira é da Era II
    G.placing = 'gate';
    const ok = B.placeBuilding(x + 1.5, y + 0.5);
    const portao = G.objectAt[y * N + x + 1];
    const virouPortao = !!portao && portao.type === 'gate' && portao.progress < 1;
    ui.demolish(portao);   // "Cancelar obra"
    const volta = G.objectAt[y * N + x + 1];
    return { ok, virouPortao, tipo: volta && volta.type, pronta: volta && volta.progress, hp: volta && volta.hp,
      bloqueia: G.blocked[y * N + x + 1], portaoMorto: portao.dead };
  }, ACHAR_LIVRE);
  expect(r.ok).toBe(true);
  expect(r.virouPortao).toBe(true);
  expect(r.portaoMorto).toBe(true);
  expect(r).toMatchObject({ tipo: 'palisade', pronta: 1, hp: 120, bloqueia: 1 });
});

test('fundação tira a unidade para casa alcançável a pé, não para o outro lado da muralha', async ({ jogo }) => {
  await jogo.evaluate(() => localStorage.setItem('cp_fog', '0'));   // sem névoa: o lote conta como explorado (v0.48.0)
  await comecar(jogo, { nivel: 'normal', mapa: 'medium', semente: 5 });
  const r = await jogo.evaluate(async ACHAR => {
    const E = await import('/js/entities.js'), B = await import('/js/buildings.js');
    const G = window.game.G, achar = eval(ACHAR);
    // Muralha em "L" (8 peças para cada lado) com a quina aberta; a Casa (2×2) encosta
    // no L por dentro. A casa livre mais perto da unidade em linha reta é a da quina,
    // do lado de FORA das duas muralhas (só se chega lá dando a volta no L).
    const [ox, oy] = achar(9, 9);
    const L = ox + 2, M = oy + 2;
    for (let k = 0; k < 7; k++) { E.addBuilding('palisade', L - 1, M + k, 0, 1); E.addBuilding('palisade', L + k, M - 1, 0, 1); }
    const u = E.addUnit('villager', L + 0.2, M + 0.2, 0);
    const problema = B.placeProblem('house', L, M);
    B.createFoundation('house', L, M, 0);
    return { L, M, ux: Math.floor(u.x), uy: Math.floor(u.y), problema };
  }, ACHAR_LIVRE);
  expect(r.problema, 'a colocação é aceita (há saída a pé)').toBe('');
  expect([r.ux, r.uy], 'não pode ir para a quina de fora da muralha').not.toEqual([r.L - 1, r.M - 1]);
  expect(r.ux >= r.L && r.uy >= r.M, 'fica do lado de dentro do L').toBe(true);
  const dentroDoLote = r.ux < r.L + 2 && r.uy < r.M + 2;
  expect(dentroDoLote, 'saiu do lote').toBe(false);
});

test('Balista dá o bônus contra todo montado, não só o Cavaleiro', async ({ jogo }) => {
  await jogo.evaluate(() => localStorage.setItem('cp_fog', '0'));   // sem névoa: a Balista vê tudo (v0.49.0: só atira no visível)
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const danos = await jogo.evaluate(async ACHAR => {
    const E = await import('/js/entities.js');
    const G = window.game.G, achar = eval(ACHAR);
    const [x, y] = achar(5, 5, 6);   // longe da Base, para só a Balista atirar
    const balista = E.addBuilding('stonetower', x + 2, y + 2, 0, 1);
    const out = {};
    for (const tipo of ['cavalry', 'horsearcher', 'lancer', 'soldier']) {
      const alvo = E.addUnit(tipo, x + 4.5, y + 2.5, 1);
      alvo.state = 'idle';
      balista.cooldown = 0;
      const hp = alvo.hp;
      for (let t = 0; t < 3 && alvo.hp === hp; t += 0.05) window.game.updateGame(0.05);
      out[tipo] = hp - alvo.hp;
      E.kill(alvo);
    }
    return out;
  }, ACHAR_LIVRE);
  // dano 22; +18 contra montado (sem pesquisa e sem armadura no começo)
  expect(danos).toEqual({ cavalry: 40, horsearcher: 40, lancer: 40, soldier: 22 });
});

// Aldeões andando juntos rodeavam um ao outro (dois andando, empurrão de lado em sentidos
// opostos), e o grupo espalhado recuava para se juntar em volta do líder (v0.60.3)
test('dois aldeões a caminho do mesmo lugar não giram um em volta do outro', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await avancar(jogo, 1);
  const giro = await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), M = await import('/js/movement.js');
    const G = window.game.G, N = G.map.size, ox = Math.floor(N / 2) - 15, oy = Math.floor(N / 2) - 8;
    for (const r of [...G.resources]) if (r.x >= ox && r.x < ox + 32 && r.y >= oy && r.y < oy + 18) E.removeResource(r);
    for (let y = oy; y < oy + 18; y++) for (let x = ox; x < ox + 32; x++) { const i = y * N + x; G.tile[i] = 0; G.blocked[i] = 0; }
    G.units = []; G.ai.thinkTimer = 1e9;
    const a = E.addUnit('villager', ox + 3, oy + 8, 0), b = E.addUnit('villager', ox + 3.3, oy + 8, 0);
    M.moveUnits([a], ox + 25, oy + 8); M.moveUnits([b], ox + 25, oy + 8);
    let la = null, cum = 0;
    for (let t = 0; t < 30 && (a.state === 'move' || b.state === 'move'); t += 0.1) {
      window.game.updateGame(0.1);
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      if (la !== null) { let d = ang - la; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; cum += d; }
      la = ang;
    }
    return Math.abs(cum) / (2 * Math.PI);
  });
  expect(giro).toBeLessThan(0.15);   // antes: ~0,5 volta
});

test('grupo espalhado de aldeões não recua para se juntar', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await avancar(jogo, 1);
  const recuo = await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), M = await import('/js/movement.js');
    const G = window.game.G, N = G.map.size, ox = Math.floor(N / 2) - 15, oy = Math.floor(N / 2) - 8;
    for (const r of [...G.resources]) if (r.x >= ox && r.x < ox + 32 && r.y >= oy && r.y < oy + 18) E.removeResource(r);
    for (let y = oy; y < oy + 18; y++) for (let x = ox; x < ox + 32; x++) { const i = y * N + x; G.tile[i] = 0; G.blocked[i] = 0; }
    G.units = []; G.ai.thinkTimer = 1e9;
    const us = [[4, 7.5], [7.1, 3.5], [12.6, 7.1]].map(([x, y]) => E.addUnit('villager', ox + x, oy + y, 0));
    const tx = ox + 22, ty = oy + 7;
    M.moveUnits(us, tx, ty, 'rect');
    const d0 = us.map(u => Math.hypot(u.x - tx, u.y - ty));
    let back = 0;
    for (let t = 0; t < 40 && us.some(u => u.state === 'move'); t += 0.1) {
      window.game.updateGame(0.1);
      us.forEach((u, i) => { back = Math.max(back, Math.hypot(u.x - tx, u.y - ty) - d0[i]); });
    }
    return back;
  });
  expect(recuo).toBeLessThan(0.6);   // antes: o da frente recuava ~2 casas até o líder
});

test('menu: ninguém aparece dentro de construção, mata ou jazida nos fundos', async ({ jogo: page }) => {
  const dentro = await page.evaluate(async () => {
    const T = await import('/js/title.js'), S = await import('/js/state.js');
    window.game.app.paused = true;
    const ruins = [];
    for (let n = 0; n < T.SCENE_NAMES.length; n++) {
      T.setupTitleScene(n);
      const G = S.G;
      for (let k = 0; k < 600; k++) {
        T.updateTitle(0.2);
        for (const e of [...G.units, ...G.fauna, ...G.guards]) {
          const o = G.objectAt[S.tileIndex(Math.floor(e.x), Math.floor(e.y))];
          if (o && !o.walkable) ruins.push(`${T.SCENE_NAMES[n]}: ${e.type} em ${o.type}`);
        }
      }
    }
    return [...new Set(ruins)];
  });
  expect(dentro).toEqual([]);
});

test('obra em cima de bicho: ele sai do lote', async ({ jogo: page }) => {
  const r = await page.evaluate(async () => {
    const B = await import('/js/buildings.js'), F = await import('/js/fauna.js'), S = await import('/js/state.js');
    const { startGame, app } = window.game;
    startGame('normal'); app.paused = true;
    const G = window.game.G;
    const livre = (x, y) => { for (let j = y; j < y + 3; j++) for (let i = x; i < x + 3; i++) if (G.blocked[S.tileIndex(i, j)] || G.objectAt[S.tileIndex(i, j)]) return false; return true; };
    let x = 0, y = 0;
    for (y = 10; y < 40; y++) { for (x = 10; x < 40 && !livre(x, y); x++); if (x < 40) break; }
    const a = F.addAnimal('deer', x + 1.5, y + 1.5);
    B.createFoundation('barracks', x, y, 0);
    return { dentro: a.x >= x && a.x < x + 3 && a.y >= y && a.y < y + 3, casa: a.home.x === a.x && a.home.y === a.y };
  });
  expect(r).toEqual({ dentro: false, casa: true });
});

test('borda da tela: em janela o mouse só rola para os lados; em tela cheia rola também para cima e para baixo', async ({ jogo: page }) => {
  await comecar(page);
  const { width: w, height: h } = page.viewportSize();
  const andar = () => page.evaluate(async () => {
    const { cam, app } = await import('/js/state.js');
    const { centerOn } = await import('/js/camera.js');
    const { updateKeyboardCamera } = await import('/js/input.js');
    centerOn(24, 24);
    const x = cam.x, y = cam.y;
    app.paused = false; updateKeyboardCamera(0.1); app.paused = true;
    return [Math.sign(Math.round(cam.x - x)), Math.sign(Math.round(cam.y - y))];
  });
  const em = async (x, y) => { await page.mouse.move(x, y); return andar(); };

  expect(await em(w / 2, 0)).toEqual([0, 0]);
  expect(await em(w / 2, h - 1)).toEqual([0, 0]);
  expect(await em(0, h / 2)).toEqual([-1, 0]);
  expect(await em(w - 1, h / 2)).toEqual([1, 0]);
  expect(await em(0, 0)).toEqual([-1, 0]);                  // canto: só de lado
  await page.mouse.move(w / 2, 40);
  expect(await em(w / 2, -60)).toEqual([0, 0]);             // foi para as abas
  await page.mouse.move(40, 40);
  expect(await em(30, -60)).toEqual([0, 0]);

  await page.evaluate(() => Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => document.documentElement }));
  expect(await em(w / 2, 0)).toEqual([0, -1]);
  expect(await em(w / 2, 10)).toEqual([0, 0]);              // botão de velocidade
  expect(await em(w / 2, h - 1)).toEqual([0, 1]);
});

test('ordem de desenho: a Fazenda vem depois do que encosta nela por trás, e antes do que está na frente', async ({ jogo: page }) => {
  const r = await page.evaluate(async () => {
    const { farmsInFront } = await import('/js/render/renderer.js');
    const predio = (x, y, size, extra) => [x + y + size, { kind: 'b', x, y, size, ...extra }];
    const fazenda = (x, y) => [x + y - 1, { kind: 'b', x, y, size: 2, walkable: true }];
    const moinho = predio(20, 20, 2), farm = fazenda(22, 21), frente = predio(24, 21, 2);
    const mina = [25 + 17 + 1.01, { kind: 'b', x: 25, y: 17, size: 1 }], farm2 = fazenda(25, 18);
    const aldeao = [22.2 + 21.2, { kind: 'u', x: 22.2, y: 21.2 }];
    farmsInFront([moinho, farm, frente, mina, farm2, aldeao]);
    return [farm[0] > moinho[0], frente[0] > farm[0], farm2[0] > mina[0], aldeao[0] > farm[0]];
  });
  expect(r).toEqual([true, true, true, true]);
});

// A mesma semente tem de dar a MESMA partida: `sort` com sorteio dentro da comparação mudava o número de
// sorteios conforme o navegador otimizava o código, e os testes da IA passavam ou falhavam por acaso (22/12).
test('IA: a mesma semente dá a mesma partida', async ({ jogo }) => {
  const partida = async () => {
    await sorteios(jogo, () => comecar(jogo, { nivel: 'hard', semente: 7 }), () => true);
    return jogo.evaluate(() => {
      const G = window.game.G; G.age[1] = 5; Object.assign(G.ai.res, { food: 9000, wood: 9000, stone: 9000, gold: 9000 });
      for (let i = 0; i < 2400; i++) window.game.updateGame(0.1);
      return { sorteio: Math.random(), predios: G.buildings.map(b => [b.type, b.x, b.y]), tropa: G.units.map(u => [u.type, u.x, u.y, u.hp]) };
    });
  };
  const a = await partida();
  expect(await partida()).toEqual(a);
});

// Templo egípcio pronto na tela travava o jogo: faltava a altura da barra dele (renderer.js, EG_BAR)
test('Egito: toda construção pronta com desenho egípcio aparece na tela sem erro', async ({ jogo }) => {
  await comecar(jogo);
  const tipos = ['keep', 'house', 'store', 'farm', 'mill', 'mine', 'market', 'barracks', 'archery', 'blacksmith', 'chapel', 'stable', 'tower', 'watch', 'siege', 'temple', 'mon_abund', 'mon_guerra', 'mon_saber', 'citadel'];
  for (const tipo of tipos) await jogo.evaluate(async tipo => {
    const { G } = window.game, { addBuilding } = await import('/js/entities.js'), { render } = await import('/js/render/renderer.js'), { cam } = await import('/js/state.js'), { worldToScreen } = await import('/js/camera.js');
    G.civ = ['egypt', 'medieval']; G.age = [5, 5];
    const base = G.buildings.find(b => b.team === 0), b = addBuilding(tipo, base.x, base.y + 8, 0, true);
    b.hp = b.maxHp / 2;
    const [x, y] = worldToScreen(b.x + 1, b.y + 1); cam.x += x - 600; cam.y += y - 360;
    render();
    G.buildings.splice(G.buildings.indexOf(b), 1);
  }, tipo);
});

test('botão Exército e ordens de luta deixam animal domesticado e carro de carga de fora', async ({ jogo }) => {
  await comecar(jogo);
  const r = await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), C = await import('/js/commands.js'), G = window.game.G;
    const bichos = ['tamesheep', 'tamegoat', 'tameelephant', 'tamecamel', 'tamebuffalo', 'tamebear', 'tamelion', 'tametiger', 'tamepanther', 'oxcart', 'donkeycart'];
    const base = G.buildings.find(b => b.team === 0), x = base.x + base.size + 1, y = base.y + base.size + 1;
    const docil = bichos.map(t => E.addUnit(t, x, y, 0));
    const tropa = E.addUnit('soldier', x, y, 0), guerra = E.addUnit('warelephant', x, y, 0);
    document.querySelector('#btnArmy').onclick();
    const sel = G.selection.map(u => u.type);
    G.selection = [...docil, tropa]; C.attackMoveAt(400, 300);
    return { sel, andaram: docil.filter(u => u.state !== 'idle').length, tropa: tropa.state };
  });
  expect(r.sel).toContain('soldier'); expect(r.sel).toContain('warelephant');
  expect(r.sel.filter(t => t.startsWith('tame') || t.endsWith('cart'))).toEqual([]);
  expect(r.andaram).toBe(0); expect(r.tropa).toBe('move');
});

// Na Arena, as unidades que só o Egito treina apareciam sem ícone na lista Medievais
test('Arena: toda unidade das duas listas tem ícone, e as só do Egito ficam na egípcia', async ({ jogo }) => {
  const r = await jogo.evaluate(async () => {
    window.game.startGame('egito'); window.game.app.paused = true;
    const E = await import('/js/egito.js'), I = await import('/js/render/icons.js'), lista = eg => { E.arena.egypt = eg; return E.arenaUnits(); };
    const med = lista(false), egi = lista(true);
    E.arena.egypt = false;
    return { sem: [...med, ...egi].filter(t => !I.icon(t)), med, egi };
  });
  expect(r.sem).toEqual([]);
  for (const t of ['runner', 'climber', 'priestess', 'bearer', 'reader']) { expect(r.egi).toContain(t); expect(r.med).not.toContain(t); }
  expect(r.med).not.toContain('bugler');
});
