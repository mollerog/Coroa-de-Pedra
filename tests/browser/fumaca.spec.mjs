// 1. Teste de fumaça: o jogo abre, começa em todo nível e tamanho, salva e
// continua, e os modos de teste (Debug vitrine e Debug IAs) rodam sem erro.
import fs from 'node:fs';
import path from 'node:path';
import { test, expect, ROOT, comecar, avancar, atualizarHud, abrir } from './fixtures.mjs';

const versaoJs = () => fs.readFileSync(path.join(ROOT, 'js/version.js'), 'utf8').match(/VERSION = '([^']+)'/)[1];
const versaoJson = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).version;

test('abre sem erro e mostra a versão de js/version.js e version.json', async ({ jogo }) => {
  expect(versaoJson(), 'version.json tem que ser igual a js/version.js').toBe(versaoJs());
  // 1ª abertura (aparelho sem nada salvo): oferta do tutorial; "Agora não" leva ao menu
  await expect(jogo.locator('#tutNo')).toBeVisible();
  await jogo.click('#tutNo');
  await expect(jogo.locator('#overlay .version')).toContainText(`Versão ${versaoJs()}`);
  // sem aviso de "Nova versão" (o version.json servido bate com o código)
  await jogo.waitForTimeout(0);
  await expect(jogo.locator('#updateBar')).toHaveCount(0);
});

test('Nova partida pelo menu (clique de verdade) começa no Normal', async ({ jogo }) => {
  await jogo.click('#tutNo');   // 1ª abertura: dispensa a oferta do tutorial
  await jogo.click('[data-panel="modes"]');
  await jogo.click('[data-panel="new"]');
  await jogo.click('.levelcard[data-level="normal"]');
  await expect(jogo.locator('#overlay')).toBeHidden();
  await expect.poll(() => jogo.evaluate(() => window.game.app.running)).toBe(true);
  expect(await jogo.evaluate(() => window.game.G.ai.level)).toBe('normal');
});

test('Tipo de partida: modos que não existem mostram "Em breve" e voltam', async ({ jogo }) => {
  await jogo.click('#tutNo');
  await jogo.click('[data-panel="modes"]');
  for (const id of ['missoes', 'desafios', 'pvp']) {
    await jogo.click(`[data-panel="soon:${id}"]`);
    await expect(jogo.locator('#overlay .soonpage')).toContainText('Em breve');
    await jogo.click('[data-panel="modes"]');
  }
  // a Arena saiu do Debug e virou tipo de partida
  await jogo.click('[data-start="egito"]');
  await expect(jogo.locator('#egyptBar')).toBeVisible();
  await expect(jogo.locator('#overlay')).toBeHidden();
  await jogo.click('#btnMenu');
  await expect(jogo.locator('#overlay')).toContainText('Pausado · Arena');
  await jogo.click('#toTitle');
  await jogo.click('[data-panel="modes"]');
  await jogo.click('[data-panel="new"]');
  await expect(jogo.locator('.debuglist [data-level="egito"]')).toHaveCount(0);
});

const NIVEIS = ['easy', 'normal', 'hard'];
const MAPAS = [['small', 48], ['medium', 96], ['large', 192]];
for (const nivel of NIVEIS) for (const [mapa, n] of MAPAS) {
  test(`começa partida: ${nivel}, mapa ${n}`, async ({ jogo }) => {
    await comecar(jogo, { nivel, mapa, semente: 5 });
    const r = await jogo.evaluate(async () => {
      const { findPath } = await import('/js/pathfinding.js');
      const { MAP_SIZE } = await import('/js/config.js');
      const G = window.game.G;
      const keep = G.buildings.find(b => b.type === 'keep'), camp = G.buildings.find(b => b.type === 'camp');
      return { n: MAP_SIZE, mapa: G.map.size, nivel: G.ai.level, keep: !!keep, camp: !!camp,
        caminho: !!(keep && camp && findPath(keep.x + 4, keep.y + 2, camp)),
        meus: G.units.filter(u => u.team === 0).length, deles: G.units.filter(u => u.team === 1).length };
    });
    expect(r).toEqual({ n, mapa: n, nivel, keep: true, camp: true, caminho: true, meus: 4, deles: 4 });
    await avancar(jogo, 20);   // 20 s de jogo: IA e unidades rodam sem erro
    await atualizarHud(jogo);
    await expect(jogo.locator('#top')).toBeVisible();
    await expect(jogo.locator('#pop')).toHaveText(/^\d+\/\d+$/);
    await jogo.click('#btnHome');   // seleciona a Base: os botões dela aparecem
    await expect(jogo.locator('#actions button').first()).toBeVisible();
  });
}

test('salvar e continuar devolve o estado essencial', async ({ jogo, page }) => {
  await comecar(jogo, { nivel: 'hard', mapa: 'medium', semente: 5 });
  await avancar(jogo, 90);
  const antes = await jogo.evaluate(async () => {
    const { ageOf, popUsed } = await import('/js/buildings.js');
    const G = window.game.G;
    window.game.saveGame();
    return { time: G.time, res: { ...G.res }, pop: popUsed(0), era: ageOf(0), size: G.map.size, seed: G.map.seed,
      unidades: G.units.length, predios: G.buildings.length, nivel: G.ai.level };
  });
  await page.reload();
  await abrir(page);
  await expect(page.locator('#overlay')).toContainText('Continuar');
  // clica no botão de verdade e congela a lógica no mesmo instante (o laço não roda entre as duas linhas)
  await page.evaluate(() => { document.getElementById('continue').click(); window.game.app.paused = true; });
  await expect(page.locator('#overlay')).toBeHidden();
  const depois = await page.evaluate(async () => {
    const { ageOf, popUsed } = await import('/js/buildings.js');
    const G = window.game.G;
    return { time: G.time, res: { ...G.res }, pop: popUsed(0), era: ageOf(0), size: G.map.size, seed: G.map.seed,
      unidades: G.units.length, predios: G.buildings.length, nivel: G.ai.level };
  });
  expect(depois).toEqual(antes);
});

test('Debug vitrine abre e troca de era sem erro', async ({ jogo }) => {
  await jogo.evaluate(() => window.game.startGame('showcase'));
  await expect(jogo.locator('#showcaseBar')).toBeVisible();
  const total = await jogo.evaluate(() => window.game.G.buildings.length);
  expect(total).toBeGreaterThan(50);
  for (const era of ['5', '3', '1']) {
    await jogo.click(`#showcaseBar [data-era="${era}"]`);
    await expect(jogo.locator(`#showcaseBar [data-era="${era}"]`)).toHaveClass(/main/);
    await jogo.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));   // desenha a era nova
  }
  expect(await jogo.evaluate(() => window.game.G.showcase && window.game.G.spectate)).toBeTruthy();
  // antigos na mesma aba do atual: Construções não leva recursos; Recursos e Navios trazem os dois desenhos
  const conta = () => jogo.evaluate(() => { const G = window.game.G, n = (t, look) => G.resources.filter(r => r.type === t && r.look === look).length;
    return { predios: G.buildings.length, barcos: G.units.filter(u => u.look).length, tree: [n('tree'), n('tree', 'antigo')], gold: [n('gold'), n('gold', 'antigo')], stumps: G.stumps.length }; });
  const aba = async id => { await jogo.click(`#showcaseBar [data-sec="${id}"]`); await jogo.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); return conta(); };
  expect(await aba('recursos')).toEqual({ predios: 0, barcos: 0, tree: [24, 24], gold: [8, 8], stumps: 1 });
  const navios = await aba('navios');
  expect([navios.predios, navios.barcos]).toEqual([0, 18]);
  // seção Muralhas: 2 recintos (reto e na diagonal) × paliçada e pedra × 2 times; portão largo nos eixos x e e
  await jogo.click('#showcaseBar [data-sec="muralhas"]');
  await jogo.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  expect(await jogo.evaluate(() => { const g = window.game.G.buildings.filter(b => b.gate); return [g.length, [...new Set(g.map(b => b.wax || '-'))].sort().join('')]; })).toEqual([40, '-ex']);
  await aba('predios');
  // cada antigo continua lá, na aba Construções
  const antigos = await jogo.evaluate(() => [...new Set(window.game.G.buildings.filter(b => b.look).map(b => `${b.type} ${b.look}`))].sort());
  expect(antigos).toEqual(['keep', 'house', 'store', 'farm', 'mill', 'sawmill', 'mine', 'market', 'deepmine', 'deepquarry', 'barracks', 'archery', 'stable', 'blacksmith', 'masonry', 'siege', 'palisade', 'gate', 'wall', 'stonegate', 'tower', 'stonetower', 'watch', 'chapel', 'library', 'temple', 'dock', 'outpost', 'fold', 'corral', 'beasthouse', 'citadel', 'mon_abund', 'mon_guerra', 'mon_saber'].map(t => `${t} caixas`).concat('temple cupola', 'house gemeas').sort());
});

test('Debug vitrine: Tiros e pontes, atuais e antigos, repetem sem dano e sem erro', async ({ jogo }) => {
  await jogo.evaluate(() => window.game.startGame('showcase'));
  await jogo.click('#showcaseBar [data-sec="tiros"]');
  const r = await jogo.evaluate(async () => {
    const { G, updateGame } = window.game, { render } = await import('/js/render/renderer.js'), novos = new Set(), velhos = new Set();
    for (let i = 0; i < 120; i++) { updateGame(0.05); if (i % 3 === 0) render(); for (const f of G.effects) (f.look ? velhos : novos).add(f.kind); }
    return { novos: [...novos].sort(), velhos: [...velhos].sort(), feridos: [...G.units, ...G.buildings].filter(o => o.hp < o.maxHp).length, sobra: G.effects.length, pontes: G.tile.filter(t => t === 4).length, antigas: G.oldBridges.size };
  });
  expect(r.novos).toEqual(['arrow', 'ball', 'dust', 'flame', 'rock', 'smoke', 'tracer']);
  expect(r.velhos).toEqual(r.novos.filter(k => k !== 'flame'));   // a chama não tem desenho antigo
  expect(r.feridos).toBe(0);
  expect(r.sobra).toBeLessThan(60);
  expect(r.antigas).toBeGreaterThan(10);
  expect(r.pontes).toBeGreaterThan(r.antigas);
});

test('Debug vitrine: Relevo atual e antigo, com rampas dos quatro lados nos dois níveis', async ({ jogo }) => {
  await jogo.evaluate(() => window.game.startGame('showcase'));
  await jogo.click('#showcaseBar [data-sec="relevo"]');
  const r = await jogo.evaluate(async () => {
    const { G } = window.game, { render } = await import('/js/render/renderer.js'), { cam } = await import('/js/state.js');
    for (const z of [0.3, 0.62, 1.4]) { cam.zoom = z; render(); render(); }
    return { rampas: [4, 5, 6, 7, 9, 10, 11, 12].map(k => G.rel.filter(v => v === k).length), antigas: G.oldRelief.size, todas: G.rel.filter(v => v).length };
  });
  expect(r.rampas).toEqual(Array(8).fill(6));
  expect(r.antigas * 2).toBe(r.todas);
});

test('Debug vitrine: Chão com um pedaço por tipo, e o antigo', async ({ jogo }) => {
  await jogo.evaluate(() => window.game.startGame('showcase'));
  await jogo.click('#showcaseBar [data-sec="chao"]');
  const r = await jogo.evaluate(async () => {
    const { G } = window.game, { render } = await import('/js/render/renderer.js'), { cam } = await import('/js/state.js');
    for (const z of [0.3, 0.62, 1.4]) { cam.zoom = z; for (let i = 0; i < 4; i++) { render(); await new Promise(f => setTimeout(f, 180)); } }
    const tipos = G.showcaseLabels.map(l => l.t), velha = [...G.oldGround].filter(i => G.tile[i] === 1).length;
    return { tipos, velha, casas: G.oldGround.size, ponte: G.tile.includes(4), areia: G.desertGround.size, mar: G.seaGround.size };
  });
  expect(r.tipos).toEqual(['Grama', 'Terra batida (minas)', 'Floresta densa', 'Deserto', 'Praia e lago', 'Mar', 'Rio e ponte', 'Chão antigo']);
  expect(r.casas).toBe(14 * 14);
  expect(r.velha).toBeGreaterThan(20);
  expect(r.ponte).toBe(true);
  expect(r.areia).toBe(14 * 14);
  expect(r.mar).toBeGreaterThan(40);
});

test('Debug vitrine: Telas e botões no visual atual e no antigo, e o atual volta ao sair', async ({ jogo }) => {
  const visual = () => jogo.evaluate(async () => {
    const { ICONS } = await import('/js/render/icons.js');
    return { antigo: document.getElementById('skin').disabled, icones: document.querySelectorAll('#telas .icones img').length, total: Object.keys(ICONS).length, ataque: ICONS.attack, menu: document.querySelector('#btnMenu img').src };
  });
  await jogo.evaluate(() => window.game.startGame('showcase'));
  await jogo.click('#showcaseBar [data-sec="telas"]');
  const novo = await visual();
  expect(novo.antigo).toBe(false);
  expect(novo.icones).toBe(novo.total);
  await jogo.click('#showcaseBar [data-visual]');
  const velho = await visual();
  expect(velho.antigo).toBe(true);
  expect(velho.ataque).not.toBe(novo.ataque);
  await jogo.click('#btnMenu');
  await jogo.click('#toTitle');
  const depois = await visual();
  expect(depois.antigo).toBe(false);
  expect(depois.menu).toBe(novo.menu);
});

test('Fileira de ações que não cabe na tela rola até o último botão', async ({ jogo }) => {
  await jogo.setViewportSize({ width: 390, height: 780 });
  const r = await jogo.evaluate(async () => {
    window.game.startGame('normal'); window.game.app.paused = true;
    const { G } = window.game, ui = await import('/js/ui.js'), box = document.getElementById('actions');
    G.age[0] = 5; G.selection = [G.units.find(u => u.team === 0 && u.type === 'villager')];
    ui.refreshActions(); ui.updateUI();
    const antes = box.classList.contains('more-r');
    box.scrollLeft = 1e4; await new Promise(f => setTimeout(f, 100)); ui.updateUI();
    const b = box.getBoundingClientRect(), fim = box.lastElementChild.getBoundingClientRect(), abas = box.querySelector('.tabs').getBoundingClientRect();
    const estouro = [...box.querySelectorAll('.tile')].filter(e => e.querySelector('small') && e.querySelector('small').scrollWidth > e.clientWidth + 1).length;
    return { antes, depois: box.classList.contains('more-r'), cabe: fim.right <= b.right + 1, abas: Math.abs(abas.left - b.left) < 2, estouro };
  });
  expect(r).toEqual({ antes: true, depois: false, cabe: true, abas: true, estouro: 0 });
});

test('Debug vitrine: Unidades, Animais e Navios em cada pose, travados', async ({ jogo }) => {
  await jogo.evaluate(() => window.game.startGame('showcase'));
  await jogo.click('#showcaseBar [data-era="5"]');
  const ver = () => jogo.evaluate(async () => {
    const { ANIMALS, UNITS } = await import('/js/config.js'), { G, updateGame } = window.game, todos = [...G.units, ...G.fauna];
    const foto = () => JSON.stringify(todos.map(u => [u.x, u.y, u.state, !!u.walking, u.attackAnim, u.pose]));
    const antes = foto(); for (let i = 0; i < 50; i++) updateGame(0.1);
    const tipos = new Set(todos.map(u => u.type));
    return { parado: antes === foto(), pose: todos.every(u => u.pose >= 0), predios: G.buildings.length, tipos: [...tipos], carcacas: G.resources.filter(r => r.type === 'carcass').length,
      terra: Object.keys(UNITS).filter(t => !UNITS[t].boat), mar: Object.keys(UNITS).filter(t => UNITS[t].boat), bichos: Object.keys(ANIMALS) };
  });
  // unidades: medieval e Egito juntos cobrem todos os tipos
  const doEgito = async sec => jogo.evaluate(async s => { const v = await import('/js/showcase.js'); v.montarVitrine(5, false, s, 'egypt'); const t = [...new Set(window.game.G.units.map(u => u.type))]; v.montarVitrine(5, false, s, 'medieval'); return t; }, sec);
  for (const [sec, lista] of [['unidades', 'terra'], ['animais', 'bichos'], ['navios', 'mar']]) {
    const extra = sec === 'animais' ? [] : await doEgito(sec);
    await jogo.click(`#showcaseBar [data-sec="${sec}"]`);
    await expect(jogo.locator(`#showcaseBar [data-sec="${sec}"]`)).toHaveClass(/main/);
    const r = await ver();
    expect(r.parado && r.pose).toBe(true);
    expect(r.predios).toBe(0);
    expect([...new Set([...r.tipos, ...extra])].sort()).toEqual(r[lista].sort());   // tipo novo no config.js tem de entrar na vitrine
    if (sec === 'animais') expect(r.carcacas).toBe(5 * r.bichos.length);
    await jogo.click('#showcaseBar [data-op="movimento"]');   // solta a animação: ninguém sai do lugar
    expect((await ver()).parado).toBe(true);
    await jogo.click('#showcaseBar [data-op="movimento"]');
  }
  await jogo.click('#showcaseBar [data-sec="predios"]');   // volta para os prédios
  expect(await jogo.evaluate(() => window.game.G.buildings.length)).toBeGreaterThan(50);
});

test('Debug IAs roda e não mexe no save da partida normal', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await avancar(jogo, 30);
  const save = await jogo.evaluate(() => { window.game.saveGame(); return localStorage.getItem('cp_save'); });
  expect(save).toBeTruthy();
  await jogo.evaluate(() => {
    localStorage.setItem('cp_spect', JSON.stringify({ sides: [{ level: 'hard', cheats: {} }, { level: 'normal', cheats: {} }], fog: 'none' }));
    window.game.app.mapCode = 'P-J-5';
    window.game.startGame('spectate');
    window.game.app.paused = true;
  });
  await avancar(jogo, 120);
  const r = await jogo.evaluate(() => ({ spect: window.game.G.spectate, t: window.game.G.time, salvou: window.game.saveGame(),
    aldeoes: [0, 1].map(t => window.game.G.units.filter(u => u.team === t && u.type === 'villager').length) }));
  expect(r.spect).toBe(true);
  expect(r.t).toBeGreaterThanOrEqual(119.9);
  expect(r.salvou, 'Debug IAs não pode salvar').toBe(false);
  expect(r.aldeoes[0], 'IA azul treinou aldeões').toBeGreaterThan(3);
  expect(r.aldeoes[1], 'IA vermelha treinou aldeões').toBeGreaterThan(3);
  // o laço de verdade também roda um pouco (salvamento automático, pagehide)
  await jogo.evaluate(() => { window.game.app.paused = false; window.dispatchEvent(new Event('pagehide')); });
  await jogo.waitForTimeout(300);
  expect(await jogo.evaluate(() => localStorage.getItem('cp_save'))).toBe(save);
});

test('código de mapa sem caminho entre as bases: usa a semente seguinte e avisa', async ({ jogo }) => {
  // P-J-1 não tem caminho (ver tests/node/mapa.test.mjs); o jogo tenta 2, 3... e avisa
  await jogo.evaluate(() => { window.game.app.mapCode = 'P-J-1'; window.game.startGame('normal'); window.game.app.paused = true; });
  const r = await jogo.evaluate(() => ({ seed: window.game.G.map.seed, size: window.game.G.map.size, fair: window.game.G.map.fair }));
  expect(r.seed).toBeGreaterThan(1);
  expect(r).toMatchObject({ size: 48, fair: true });
  await expect(jogo.locator('#toast')).toContainText(`A semente 1 deixa as bases sem caminho; usei P-J-${r.seed}`);
});

test('Debug vitrine: cada coluna de Construções tem nome e versão', async ({ jogo }) => {
  await jogo.evaluate(() => window.game.startGame('showcase'));
  const r = await jogo.evaluate(() => window.game.G.showcaseLabels.map(l => [l.t, l.t2]));
  expect(r.length).toBeGreaterThan(40);
  for (const [nome, versao] of r) { expect(nome).toBeTruthy(); expect(versao, nome).toMatch(/^(atual, desde|antigo, (até|guardado))/); }
});

test('Debug vitrine: Fundos do menu passa pelas 8 cenas, deitado e em pé', async ({ page, erros }) => {
  await abrir(page);
  for (const viewport of [{ width: 1280, height: 760 }, { width: 390, height: 760 }]) {
    await page.setViewportSize(viewport);
    await page.evaluate(async () => { const s = await import('/js/showcase.js'); s.montarVitrine(1); s.montarVitrine(1, false, 'fundos'); });
    for (let i = 0; i < 8; i++) {
      await page.waitForTimeout(150);
      await page.click('#showcaseBar button[data-fundo]');
    }
  }
  await page.click('#showcaseBar button[data-sec="predios"]');
  expect(await page.evaluate(() => window.game.G.title)).toBe(false);
});

test('Debug civilizações: menu com França, Egito, Grécia e os povos que receberam peças, e cada vitrine só com o que é dela', async ({ jogo }) => {
  await jogo.evaluate(async () => (await import('/js/ui.js')).showIntro('modes'));
  await expect(jogo.locator('[data-panel="civs"]')).toHaveCount(0);   // escondido até os 6 toques na coroa
  const seis = async () => { for (let i = 0; i < 6; i++) await jogo.click('.modescrown'); };
  await seis(); await expect(jogo.locator('[data-panel="civs"]')).toHaveCount(1);
  await expect(jogo.locator('#secretNote.on')).toHaveText('Debug civilizações ativado');
  await seis(); await expect(jogo.locator('[data-panel="civs"]')).toHaveCount(0);
  await expect(jogo.locator('#secretNote.on')).toHaveText('Debug civilizações desativado');
  await seis(); await jogo.click('[data-panel="civs"]');
  await expect(jogo.locator('#overlayContent [data-start]')).toHaveCount(7);
  await jogo.click('[data-start="showcase-egito"]');
  const r = await jogo.evaluate(async () => {
    const s = await import('/js/showcase.js'), c = await import('/js/civ.js'), J = window.game, eg = s.montarVitrine(5, true);   // J.G: cada vitrine cria um G novo
    const predios = J.G.buildings.every(b => c.egyptian(b));
    s.montarVitrine(5, false, 'unidades'); const unidades = [...new Set(J.G.units.map(u => u.type))];
    s.montarVitrine(5, false, 'navios'); const navios = J.G.units.every(u => u.egypt);
    s.montarVitrine(5, false, 'tiros');
    const abas = [...document.querySelectorAll('#showcaseBar [data-sec]')].map(b => b.dataset.sec);
    const med = s.montarVitrine(1, false, 'predios', 'medieval');
    return { civ: [...J.G.civ], predios, navios, lanceiro: unidades.includes('lancer'), leitor: unidades.includes('reader'), abas, egito: eg.colunas, medieval: med.colunas };
  });
  expect(r).toMatchObject({ civ: ['medieval', 'medieval'], predios: true, navios: true, lanceiro: false, leitor: true, abas: ['predios', 'muralhas', 'unidades', 'animais', 'navios', 'tiros'] });
  expect(r.egito).toBeGreaterThan(30);
  // Grécia: mesma vitrine, com Azul e Vermelho; só o que já foi aprovado
  const g = await jogo.evaluate(async () => {
    const s = await import('/js/showcase.js'), J = window.game, out = [];
    for (const era of [1, 3, 5]) { s.montarVitrine(era, false, 'predios', 'greek'); out.push([J.G.buildings.every(b => b.greek), [...new Set(J.G.buildings.map(b => b.team))].length, J.G.buildings.length]); }
    for (const [obra, dano] of [[1, 0], [3, 0], [4, 0], [0, 1], [0, 2], [0, 3]]) {   // Casa, Templo, Estábulo e Oficina: obra, dano e ruína
      Object.assign(s.opcoes, { obra, dano });
      for (const era of [1, 3, 4, 5]) { s.montarVitrine(era, true, 'predios', 'greek'); window.game.updateGame(.1); await new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f))); }
    }
    Object.assign(s.opcoes, { obra: 0, dano: 0 });
    s.montarVitrine(3, false, 'unidades', 'greek');
    return { out, tipos: [...new Set(J.G.units.map(u => u.type))].sort(), civ: J.G.units.every(u => u.civ === 'greek'), abas: [...document.querySelectorAll('#showcaseBar [data-sec]')].map(b => b.dataset.sec) };
  });
  expect(g).toMatchObject({ out: [[true, 2, 78], [true, 2, 78], [true, 2, 78]], tipos: ['soldier', 'villager'], civ: true, abas: ['predios', 'unidades'] });
  expect(r.medieval).toBeGreaterThan(30);
  // Vikings, Teutões, Ingleses e Bizantinos: só o que saiu da França, em todas as eras, sem erro
  const p = await jogo.evaluate(async () => {
    const s = await import('/js/showcase.js'), J = window.game, out = {}, frame = () => new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f)));
    for (const [civ, aba] of [['viking', 'predios'], ['viking', 'unidades'], ['teutoes', 'unidades'], ['ingleses', 'unidades'], ['bizantinos', 'navios']]) {
      for (const era of [1, 2, 5]) { s.montarVitrine(era, false, aba, civ); J.updateGame(.1); await frame(); }
      out[civ + '-' + aba] = [...new Set([...J.G.units, ...J.G.buildings].map(o => o.type))].sort();
    }
    return out;
  });
  expect(p).toEqual({ 'viking-predios': ['keep'], 'viking-unidades': ['axeman'], 'teutoes-unidades': ['blackknight', 'cleaver', 'ex_brute', 'ex_raider', 'greatsword', 'lancer', 'maceman'],
    'ingleses-unidades': ['archer'], 'bizantinos-navios': ['fireship'] });
});
