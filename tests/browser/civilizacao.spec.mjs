// Civilização por lado (docs/jogo/16, parte 1): escolha no menu Debug, só nos modos de Debug, sem mudar o jogo.
import { test, expect, comecar, avancar, abrir } from './fixtures.mjs';

const civ = page => page.evaluate(() => window.game.G.civ);
const escolhe = page => page.evaluate(() => localStorage.setItem('cp_civ', JSON.stringify(['egypt', 'medieval'])));

test('menu Debug escolhe a civilização, a partida fica marcada, continua e recomeça com ela', async ({ jogo }) => {
  await jogo.locator('#tutNo').click({ timeout: 2000 }).catch(() => {});
  await jogo.locator('[data-panel="modes"]').click();
  await jogo.locator('[data-panel="new"]').click();
  await jogo.locator('.debugmenu summary').click();
  await jogo.locator('[data-civ="0:egypt"]').click();
  await expect(jogo.locator('[data-civ="0:egypt"]')).toHaveClass(/main/);
  await jogo.locator('.debuglist [data-level="debug"]').click();
  expect(await civ(jogo)).toEqual(['egypt', 'medieval']);
  await jogo.keyboard.press('Escape');
  await expect(jogo.locator('#overlayContent')).toContainText('Civilizações: Azul Egito · Vermelho Medieval');
  await jogo.locator('#toTitle').click();   // salva
  await abrir(jogo);
  await jogo.evaluate(() => window.game.startGame('continue'));
  expect(await civ(jogo)).toEqual(['egypt', 'medieval']);
  // recomeçar repete as civilizações da partida, mesmo que a escolha do menu tenha mudado
  await jogo.evaluate(() => localStorage.setItem('cp_civ', JSON.stringify(['medieval', 'egypt'])));
  await jogo.keyboard.press('Escape');
  await jogo.locator('#restart').click();
  await jogo.locator('#restart').click();
  expect(await civ(jogo)).toEqual(['egypt', 'medieval']);
});

test('fora do Debug os dois lados são medievais, e a marca não muda a partida', async ({ jogo }) => {
  await escolhe(jogo);
  await comecar(jogo, { nivel: 'normal' });
  expect(await civ(jogo)).toEqual(['medieval', 'medieval']);
  await comecar(jogo, { nivel: 'debug' });
  expect(await civ(jogo)).toEqual(['egypt', 'medieval']);
  const rodar = async () => {
    await abrir(jogo);   // página nova: mesma semente de sorteio
    await comecar(jogo, { nivel: 'debug' });
    await avancar(jogo, 90);
    return jogo.evaluate(() => { const G = window.game.G; return JSON.stringify({ res: G.res, ai: G.ai.res,
      u: G.units.map(u => [u.type, u.team, u.x, u.y, u.hp]), b: G.buildings.map(b => [b.type, b.team, b.x, b.y, b.progress]) }); });
  };
  const comEgito = await rodar();
  await jogo.evaluate(() => localStorage.removeItem('cp_civ'));
  expect(await rodar()).toBe(comEgito);
});

test('lado Egito mostra nomes e ícones egípcios; o outro lado e o que não existe no Egito continuam medievais', async ({ jogo }) => {
  await escolhe(jogo);
  await comecar(jogo, { nivel: 'debug' });
  const r = await jogo.evaluate(async () => {
    const { nameOf } = await import('/js/buildings.js'), { icon, ICONS } = await import('/js/render/icons.js');
    const G = window.game.G, base = t => G.buildings.find(b => b.team === t && (b.type === 'keep' || b.type === 'camp'));
    return {
      base: [nameOf(base(0)), nameOf(base(1))],
      inimigoEgito: (() => { G.civ = ['medieval', 'egypt']; const n = [nameOf(base(1)), nameOf(base(0))]; G.civ = ['egypt', 'medieval']; return n; })(),
      tropas: ['soldier', 'archer', 'crossbow'].map(type => nameOf({ type, team: 0 })),
      aldea: nameOf({ type: 'villager', team: 0, fem: true }),
      icone: [icon('soldier').includes(ICONS.civ_eg_lancer), icon('crossbow').includes(ICONS.civ_eg_composite)],
    };
  });
  expect(r).toEqual({ base: ['Casa do governador', 'Acampamento'], inimigoEgito: ['Casa do governador', 'Acampamento'], tropas: ['Lanceiro do Nilo', 'Arqueiro medjai', 'Arqueiro composto'], aldea: 'Camponesa', icone: [true, true] });
  await jogo.evaluate(() => { const G = window.game.G; G.selection = [G.buildings.find(b => b.team === 0 && b.type === 'keep')]; });
  await jogo.evaluate(async () => { const ui = await import('/js/ui.js'); ui.refreshActions(); ui.updateUI(); });
  await expect(jogo.locator('#selection')).toContainText('Casa do governador');
  await expect(jogo.locator('#actions')).toContainText('Camponês');
});

test('lado Egito não oferece nem faz o que o Egito não tem; o lado medieval continua oferecendo', async ({ jogo }) => {
  await escolhe(jogo);
  await comecar(jogo, { nivel: 'debug' });
  const r = await jogo.evaluate(async () => {
    const B = await import('/js/buildings.js'), { civHas } = await import('/js/civ.js'), { addBuilding } = await import('/js/entities.js'), ui = await import('/js/ui.js');
    const G = window.game.G;
    G.age = [5, 5]; for (const t of [0, 1]) Object.assign(t ? G.ai.res : G.res, { food: 9999, wood: 9999, gold: 9999, stone: 9999 });
    const faz = team => {
      const campo = addBuilding('archery', 4 + team * 8, 4, team, 1), estabulo = addBuilding('stable', 4 + team * 8, 9, team, 1);
      return [B.queueUnit(campo, 'crossbow'), B.queueUnit(campo, 'arquebus'), B.queueUnit(estabulo, 'lancer'), B.startCity(campo, 'heavycrossbow'), B.queueUnit(campo, 'archer')];
    };
    const egito = faz(0), medieval = faz(1);
    G.selection = [G.buildings.find(b => b.team === 0 && b.type === 'archery')];
    ui.refreshActions(); ui.updateUI();
    return { egito, medieval, taverna: B.placeProblem('tavern', 10, 20), casa: civHas('house'), botoes: document.querySelector('#actions').textContent };
  });
  expect(r.egito).toEqual([true, true, false, true, true]);   // besteiro e arcabuzeiro têm substituto egípcio
  expect(r.medieval).toEqual([true, true, true, true, true]);
  expect(r.taverna).not.toBe('o Egito não tem');   // no Egito ela é o Acampamento de estrangeiros
  expect(r.casa).toBe(true);
  expect(r.botoes).toContain('Medjai');
  expect(r.botoes).not.toMatch(/Besteiro|Arcabuzeiro/);
  expect(r.botoes).toContain('Fundeiro');
});

test('IA do Egito não constrói nem treina o que o Egito não tem', async ({ jogo }) => {
  test.setTimeout(180000);
  await jogo.evaluate(() => localStorage.setItem('cp_civ', JSON.stringify(['egypt', 'egypt'])));
  await comecar(jogo, { nivel: 'spectate' });
  expect(await civ(jogo)).toEqual(['egypt', 'egypt']);
  const proibidos = ['lancer', 'bombard', 'beasthouse'];
  const achados = new Set();
  for (let i = 0; i < 6; i++) {
    await jogo.evaluate(() => { const G = window.game.G; for (const r of [G.res, G.ai.res]) Object.assign(r, { food: 3000, wood: 3000, gold: 3000, stone: 3000 }); });
    await avancar(jogo, 200);
    for (const t of await jogo.evaluate(() => [...window.game.G.units, ...window.game.G.buildings].map(e => e.type))) if (proibidos.includes(t)) achados.add(t);
  }
  expect([...achados]).toEqual([]);
  expect(await jogo.evaluate(() => window.game.G.buildings.length)).toBeGreaterThan(10);
});

test('tropas do lado Egito lutam na partida com o desenho do Egito, sem o cache solto da Arena', async ({ jogo }) => {
  await escolhe(jogo);
  await comecar(jogo, { nivel: 'debug' });
  await jogo.evaluate(async () => {
    const { addUnit } = await import('/js/entities.js'), { cam } = await import('/js/state.js'), { centerOn } = await import('/js/camera.js'), G = window.game.G;
    const k = G.buildings.find(b => b.team === 0 && b.type === 'keep');
    ['soldier', 'swordsman', 'archer', 'skirmisher', 'warden', 'horsearcher', 'healer', 'templar', 'champion', 'royalknight'].forEach((t, i) => {
      addUnit(t, k.x + 5 + i * 0.6, k.y + 8 - i * 0.6, 0).relic = t === 'healer' ? 'chalice' : null;
      addUnit('soldier', k.x + 6 + i * 0.6, k.y + 9 - i * 0.6, 1);
    });
    G.fog.on = false; cam.zoom = 1.5; centerOn(k.x + 8, k.y + 5);
    (await import('/js/render/egypt-art.js')).clearEgyptCache();
  });
  for (let i = 0; i < 12; i++) { await avancar(jogo, 1); await jogo.waitForTimeout(60); }
  expect(await jogo.evaluate(async () => (await import('/js/render/egypt-art.js')).egyptCacheStats().frames)).toBe(0);
});

test('camponês e batedor do Egito têm desenho próprio em todas as poses, sem mudar o outro lado', async ({ jogo }) => {
  await escolhe(jogo);
  await comecar(jogo, { nivel: 'debug' });
  const r = await jogo.evaluate(async () => {
    const { civIcon } = await import('/js/civ.js'), { icon, ICONS } = await import('/js/render/icons.js');
    const { FIGURES } = await import('/js/render/units-art.js'), dr = await import('/js/render/draw.js'), { TEAM_COLORS } = await import('/js/config.js');
    const poses = [{}, { walking: true }, ...['tree', 'gold', 'farm', 'berry'].map(g => ({ working: true, state: 'gather', gatherType: g })), { working: true, state: 'build' },
      ...['wood', 'gold', 'stone', 'food'].map(c => ({ walking: true, carry: 8, carryType: c })), { carry: 8, carryType: 'wood' }, { state: 'attack', attackAnim: 0.2 }];
    const foto = (civ, o, fem) => {
      const main = dr.ctx, cv = document.createElement('canvas'); cv.width = cv.height = 100;
      const c = cv.getContext('2d'); dr.setContext(c); c.translate(50, 80);
      FIGURES.villager({ type: 'villager', civ, team: 0, id: 0, fem, tier: 0, walking: false, state: 'idle', carry: 0, attackAnim: 0, cooldown: 9, hitFlash: 0, x: 0, y: 0, ...o }, TEAM_COLORS[0], 1);
      dr.setContext(main); return cv.toDataURL();
    };
    const iguais = poses.flatMap(o => [false, true].filter(fem => foto('egypt', o, fem) === foto('', o, fem)));
    return [iguais.length, civIcon('villager', 0), civIcon('scout', 0), civIcon('scout', 1), icon('villager').includes(ICONS.civ_eg_villager), icon('scout').includes(ICONS.civ_eg_scout)];
  });
  expect(r).toEqual([0, 'eg_villager', 'eg_scout', null, true, true]);
  await avancar(jogo, 30);
});

test('Casa do governador, Casa e Armazém do Egito: pronto, obra, dano e ruína com desenho próprio, sem mudar o outro lado', async ({ jogo }) => {
  await escolhe(jogo);
  await comecar(jogo, { nivel: 'debug' });
  const r = await jogo.evaluate(async () => {
    const B = await import('/js/render/buildings.js'), art = await import('/js/render/site-art.js'), dr = await import('/js/render/draw.js'), { cam, view } = await import('/js/state.js');
    const main = dr.ctx, cv = document.createElement('canvas'); cv.width = cv.height = 500;
    const falhas = [], antes = { ...cam };
    const foto = (b, ruina) => {   // sem await: o laço do jogo não desenha no meio
      const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 500, 500); dr.setContext(c);
      cam.zoom = 1; cam.x = view.w / 2 - 250; cam.y = view.h / 2 - 300;
      if (ruina) art.drawRuinArt({ ...b, egypt: b.team === 0 }, b.era); else B.drawBuilding(b);
      dr.setContext(main); return cv.toDataURL();
    };
    for (const [type, models, size] of [['keep', 1, 4], ['house', 3, 2], ['store', 2, 2]]) for (let era = 1; era <= 5; era++) for (let model = 0; model < models; model++) {
      for (const [nome, o] of [['pronto', {}], ['obra', { progress: 0.5 }], ['telhado', { progress: 0.9 }], ['dano', { hp: 30 }], ['ruina', {}]]) {
        const b = { x: 0, y: 0, size, type, model, era, id: 3, kind: 'b', progress: 1, hp: 100, maxHp: 100, ...o }, ruina = nome === 'ruina';
        if (foto({ ...b, team: 0 }, ruina) === foto({ ...b, team: 0, egypt: false }, ruina) && !ruina) falhas.push([type, era, model, nome].join(' '));
      }
    }
    Object.assign(cam, antes);
    const k = window.game.G.buildings.find(b => b.team === 0 && b.type === 'keep'), v = window.game.G.buildings.find(b => b.team === 1);
    return [falhas, B.buildingSig(k).includes('|eg'), B.buildingSig(v).includes('|eg')];
  });
  expect(r).toEqual([[], true, false]);
  await avancar(jogo, 30);
});

test('Campo irrigado e Celeiro egípcios: obra, pronto, dano e ruína desenham, e o camponês entra no Campo', async ({ jogo }) => {
  await escolhe(jogo);
  await comecar(jogo, { nivel: 'debug' });
  const quadro = () => jogo.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))));
  await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), B = await import('/js/buildings.js'), { cam, G } = await import('/js/state.js');
    const base = G.buildings.find(b => b.team === 0 && (b.type === 'keep' || b.type === 'camp'));
    const lotes = [];
    for (let d = 3; d < 16 && lotes.length < 2; d++) for (let j = -d; j <= d && lotes.length < 2; j++) for (let i = -d; i <= d && lotes.length < 2; i++) {
      const x = base.x + i, y = base.y + j;
      if (!B.placeProblem('farm', x, y, 0) && !lotes.some(([a, b]) => Math.abs(a - x) < 3 && Math.abs(b - y) < 3)) lotes.push([x, y]);
    }
    window.lote = { farm: E.addBuilding('farm', ...lotes[0], 0, 0.1), mill: E.addBuilding('mill', ...lotes[1], 0, 0.1) };
    const v = G.units.find(u => u.team === 0 && u.type === 'villager');
    const U = await import('/js/units.js');
    window.lote.v = v;
    U.startBuild(v, window.lote.farm);
    cam.x = (base.x - base.y) * 32; cam.y = (base.x + base.y) * 16; cam.zoom = 1.6;
  });
  for (const p of [0.1, 0.5, 0.8, 1]) { await jogo.evaluate(p => { for (const b of [window.lote.farm, window.lote.mill]) b.progress = p; }, p); await quadro(); }
  for (const k of [0.6, 0.3]) { await jogo.evaluate(k => { window.lote.mill.hp = window.lote.mill.maxHp * k; }, k); await quadro(); }
  await jogo.screenshot({ path: 'test-results/egito-campo.png' });
  // o camponês entra no Campo pronto para colher (os portões são os da Fazenda)
  await jogo.evaluate(async () => { const U = await import('/js/units.js'), { farm, v } = window.lote; v.buildQueue = []; U.startGather(v, farm); });
  await avancar(jogo, 40);
  expect(await jogo.evaluate(() => { const { farm, v } = window.lote; return v.x > farm.x - 0.6 && v.x < farm.x + farm.size - 0.4 && v.y > farm.y - 0.6 && v.y < farm.y + farm.size - 0.4; })).toBe(true);
  await quadro();
  await jogo.screenshot({ path: 'test-results/egito-campo-colhendo.png' });
  const ruina = await jogo.evaluate(async () => { const E = await import('/js/entities.js'); E.kill(window.lote.mill); return window.game.G.effects.find(f => f.kind === 'ruin')?.egypt; });
  expect(ruina).toBe(true);
  await quadro();
});

test('Carga de bigas e Sapadores reais: só o Egito pesquisa, e mudam quem já existe', async ({ jogo }) => {
  await escolhe(jogo);
  await comecar(jogo, { nivel: 'debug' });
  const r = await jogo.evaluate(async () => {
    const B = await import('/js/buildings.js'), C = await import('/js/combat.js'), { addBuilding, addUnit } = await import('/js/entities.js'), { troopStats } = await import('/js/state.js');
    const G = window.game.G;
    G.age = [5, 5]; for (const t of [0, 1]) Object.assign(t ? G.ai.res : G.res, { food: 9999, wood: 9999, gold: 9999, stone: 9999 });
    const biga = addUnit('cavalry', 10, 10, 0), ram = addUnit('ram', 12, 10, 0);
    const antes = { carga: !!C.chargeOf(biga), ram: ram.maxHp };
    const faz = team => [B.startCity(addBuilding('stable', 4 + team * 8, 9, team, 1), 'chariotcharge'), B.startCity(addBuilding('siege', 4 + team * 8, 14, team, 1), 'royalsappers')];
    const egito = faz(0), medieval = faz(1);
    for (let t = 0; t < 130 && !(troopStats(0, 'ram').hp === 420 && C.chargeOf(biga)); t += 0.1) window.game.updateGame(0.1);
    return { antes, egito, medieval, carga: C.chargeOf(biga)?.dmg, ram: [ram.maxHp, addUnit('ram', 14, 10, 0).maxHp], nome: troopStats(0, 'ram').name, outro: troopStats(1, 'ram').hp };
  });
  expect(r).toEqual({ antes: { carga: false, ram: 320 }, egito: [true, true], medieval: [false, false], carga: 14, ram: [420, 420], nome: 'Sapadores reais', outro: 320 });
});

test('Bastião e montarias do Egito: constrói o Bastião, desenha os carros e o Carro de bois não pede búfalo', async ({ jogo }) => {
  await escolhe(jogo);
  await comecar(jogo, { nivel: 'debug' });
  const r = await jogo.evaluate(async () => {
    const B = await import('/js/buildings.js'), civ = await import('/js/civ.js'), { addBuilding, addUnit } = await import('/js/entities.js'), { ICONS, icon } = await import('/js/render/icons.js'), U = await import('/js/render/units-art.js');
    const G = window.game.G;
    G.age = [5, 5]; G.cam;
    for (const t of ['warcamel', 'oxcart', 'donkeycart', 'warelephant']) addUnit(t, 8, 8, 0);
    addBuilding('stonetower', 6, 6, 0, 1); addBuilding('stonetower', 10, 6, 0, 0.5);
    for (let i = 0; i < 20; i++) window.game.updateGame(0.1);
    return { boi: [civ.mountOf('oxcart', 0), civ.mountOf('oxcart', 1)], nome: civ.civName('stonetower'), tem: [civ.civHas('stonetower'), civ.civHas('donkeycart'), civ.civHas('donkeycart', 1), civ.civHas('tamebuffalo'), civ.civHas('corral')],
      icones: ['warcamel', 'oxcart', 'donkeycart', 'warelephant', 'stonetower'].map(t => icon(t).includes('data:image')) };
  });
  await jogo.waitForTimeout(400);
  expect(r).toEqual({ boi: [null, 'tamebuffalo'], nome: 'Bastião de arqueiros', tem: [true, true, false, false, true], icones: [true, true, true, true, true] });
});

test('Cercado do Egito: aparece sem animal no mapa, desenha nas três eras (obra, dano, guardados) e treina o carro', async ({ jogo }) => {
  await escolhe(jogo);
  await comecar(jogo, { nivel: 'debug' });
  const r = await jogo.evaluate(async () => {
    const civ = await import('/js/civ.js'), D = await import('/js/domesticar.js'), B = await import('/js/buildings.js'), { addBuilding } = await import('/js/entities.js'), { centerOn } = await import('/js/camera.js'), { icon } = await import('/js/render/icons.js');
    const G = window.game.G, out = {};
    out.menu = [D.penOn('corral', 0), civ.civHas('corral', 0), civ.egyptian({ type: 'corral', team: 0 })];
    const feitos = [3, 4, 5].map((era, i) => { const b = addBuilding('corral', 4 + i * 6, 6, 0, 1); b.era = era; b.pen = ['tamecamel', 'tameelephant']; return b; });
    addBuilding('corral', 4, 13, 0, 0.5); feitos[0].hp = feitos[0].maxHp * 0.3;
    for (let i = 0; i < 20; i++) window.game.updateGame(0.1);
    centerOn(12, 10);
    G.res.wood = 1000; G.age = [5, 5]; B.trainUnit(feitos[2], 'oxcart');
    out.fila = feitos[2].queue.map(q => q.unit ?? q.type ?? q);
    out.icone = icon('corral').includes('data:image');
    return out;
  });
  await jogo.waitForTimeout(500);
  expect(r).toEqual({ menu: [true, true, true], fila: ['oxcart'], icone: true });
});

test('Acampamento de estrangeiros: no Egito a Taverna contrata os mercenários, com nome, desenho e tiro próprios', async ({ jogo }) => {
  await escolhe(jogo);
  await comecar(jogo, { nivel: 'debug' });
  const r = await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), M = await import('/js/mercenarios.js'), { nameOf } = await import('/js/buildings.js'), ui = await import('/js/ui.js');
    const G = window.game.G;
    G.age = [5, 5]; G.ai.thinkTimer = 1e9; Object.assign(G.res, { food: 9999, wood: 9999, gold: 9999, stone: 9999 });
    for (let k = 0; k < 6; k++) E.addBuilding('house', 1 + k * 3, 1, 0, 1);
    const t = E.addBuilding('tavern', 20, 4, 0, 1); t.since = -1e6;
    const ok = M.hire(t, 5, 5);
    for (let i = 0; i < 600; i++) window.game.updateGame(0.1);
    G.selection = [t]; ui.refreshActions(); ui.updateUI();
    return { ok, nome: nameOf(t), nomes: G.units.filter(u => u.band).map(u => nameOf(u)).sort(), texto: M.bandText(4, 10), painel: document.querySelector('#selection').textContent };
  });
  expect(r.ok).toBe(true);
  expect(r.nome).toBe('Acampamento de estrangeiros');
  expect(r.nomes).toEqual(['Carro cananeu', 'Carro cananeu', 'Maceiro núbio', 'Maceiro núbio', 'Maceiro núbio']);
  expect(r.texto).toBe('6 Dardeiros cananeus e 4 Maceiros núbios');
  expect(r.painel).toContain('Acampamento de estrangeiros');
});

test('Três por construção: Corneteiro no Quartel, Posto com 3 tropas e as 10 pesquisas, só no Egito', async ({ jogo }) => {
  await escolhe(jogo);
  await comecar(jogo, { nivel: 'debug' });
  const r = await jogo.evaluate(async () => {
    const civ = await import('/js/civ.js'), B = await import('/js/buildings.js'), U = await import('/js/units.js'), C = await import('/js/combat.js'), A = await import('/js/abrigo.js'), { addBuilding, addUnit } = await import('/js/entities.js'), { centerOn } = await import('/js/camera.js'), { icon } = await import('/js/render/icons.js');
    const G = window.game.G, ids = ['wetleather', 'sledge', 'wedjat', 'crochide', 'talus', 'desertwell', 'shelterwall', 'baskets', 'logsled', 'sealedsilo'];
    G.age = [5, 5]; Object.assign(G.res, { food: 9999, wood: 9999, gold: 9999, stone: 9999 });
    const posto = addBuilding('outpost', 4, 4, 0, 1), forte = addBuilding('citadel', 10, 4, 0, 1), quartel = addBuilding('barracks', 4, 12, 0, 1), sem = addUnit('healer', 9, 12, 0), escudo = addUnit('templar', 10, 12, 0);
    const mede = () => [forte.maxHp, sem.maxHp, A.shelterCap(posto), C.armorOf(escudo), U.carryCap(0, { type: 'tree' }), U.carryCap(0, { type: 'gold' }), U.farmFood(0)];
    const antes = mede();
    for (const t of ids) B.startCity(addBuilding(window.game.DEF?.[t] || (await import('/js/config.js')).CITY_TECHS[t].at, 16 + ids.indexOf(t) % 4 * 6, 14 + Math.floor(ids.indexOf(t) / 4) * 6, 0, 1), t);
    for (let i = 0; i < 700; i++) window.game.updateGame(0.1);
    const depois = mede();
    for (let i = 0; i < 4; i++) addBuilding('house', 30 + i * 3, 30, 0, 1);
    B.trainUnit(quartel, 'bugler');
    for (let i = 0; i < 250; i++) window.game.updateGame(0.1);
    const corneta = G.units.find(u => u.type === 'bugler'), ao = addUnit('soldier', corneta.x + 1, corneta.y, 0);
    window.game.updateGame(0.1); window.game.updateGame(0.1);
    centerOn(corneta.x, corneta.y);
    return { antes, depois, feitas: ids.filter(t => !G.cityTech[0][t]), rapido: ao.hasteUntil > G.time - 0.2, posto: [civ.trainList('outpost', 0), civ.trainList('outpost', 1)], quartel: civ.trainList('barracks', 0), outro: ids.filter(t => civ.civHas(t, 1)), icone: icon('bugler').includes('data:image') };
  });
  await jogo.waitForTimeout(400);
  await jogo.screenshot({ path: 'test-results/egito-tres.png' });
  expect(r.feitas).toEqual([]);
  expect(r.depois).toEqual([Math.round(r.antes[0] * 1.2), r.antes[1] + 15, r.antes[2] + 5, r.antes[3] + 1, r.antes[4] + 3, r.antes[5] + 3, r.antes[6] + 75]);
  expect([r.rapido, r.icone, r.outro]).toEqual([true, true, []]);
  expect(r.posto).toEqual([['villager', 'scout', 'warden'], ['villager', 'scout', 'skirmisher']]);
  expect(r.quartel).toEqual(['soldier', 'swordsman', 'bugler']);
});

test('Três por construção: apoios do Egito curam em área, protegem e enfraquecem; só o Egito treina', async ({ jogo }) => {
  await escolhe(jogo);
  await comecar(jogo, { nivel: 'debug' });
  const r = await jogo.evaluate(async () => {
    const civ = await import('/js/civ.js'), P = await import('/js/poderes.js'), { addUnit } = await import('/js/entities.js'), { centerOn } = await import('/js/camera.js'), ui = await import('/js/ui.js');
    const G = window.game.G;
    window.game.app.paused = true;
    const [sacer, band, leitor] = ['priestess', 'bearer', 'reader'].map((t, i) => addUnit(t, 10 + i * 1.2, 10, 0));
    const a = addUnit('soldier', 11, 11, 0), b = addUnit('soldier', 10, 11, 0), inimigo = addUnit('soldier', 12.5, 11.5, 1);
    a.hp -= 30; b.hp -= 30; a.stance = b.stance = inimigo.stance = 'none';
    const vida = [a.hp, b.hp];
    P.aura(sacer); P.aura(band); P.aura(leitor);
    const out = { cura: [a.hp - vida[0], b.hp - vida[1]], leva: P.takenMul(a), bate: P.dealtMul(inimigo), aliado: P.dealtMul(a), trem: ['chapel', 'citadel', 'temple'].map(t => [civ.trainList(t, 0).length, civ.trainList(t, 1).length]) };
    for (let i = 0; i < 5; i++) window.game.updateGame(0.1);
    centerOn(11, 10); G.selection = [sacer]; ui.refreshActions(); ui.updateUI();
    return out;
  });
  await jogo.waitForTimeout(500);
  await jogo.screenshot({ path: 'test-results/egito-apoios.png' });
  expect(r).toEqual({ cura: [6, 6], leva: 0.85, bate: 0.85, aliado: 1, trem: [[3, 3], [3, 3], [2, 2]] });
});

test('Três por construção: Escalador passa a muralha, os outros não; Corredor bate mais em quem está caindo', async ({ jogo }) => {
  await escolhe(jogo);
  await comecar(jogo, { nivel: 'debug' });
  const r = await jogo.evaluate(async () => {
    const civ = await import('/js/civ.js'), { addUnit, addBuilding } = await import('/js/entities.js'), { moveUnits } = await import('/js/movement.js'), C = await import('/js/combat.js');
    const G = window.game.G;
    window.game.app.paused = true;
    // cercado fechado de paliçada em volta de um ponto livre
    const livre = (x, y) => { for (let j = y - 3; j <= y + 3; j++) for (let i = x - 3; i <= x + 3; i++) if (G.blocked[j * Math.sqrt(G.blocked.length) + i]) return false; return true; };
    let cx = 0, cy = 0;
    for (let y = 6; y < 40 && !cx; y++) for (let x = 6; x < 40; x++) if (livre(x, y)) { cx = x; cy = y; break; }
    for (let i = -2; i <= 2; i++) for (const [x, y] of [[cx + i, cy - 2], [cx + i, cy + 2], [cx - 2, cy + i], [cx + 2, cy + i]])
      if (!G.objectAt[y * Math.sqrt(G.blocked.length) + x]) addBuilding('palisade', x, y, 1, 1);
    const sobe = addUnit('climber', cx - 2.5, cy + 3.5, 0), fica = addUnit('soldier', cx - 1.5, cy + 3.5, 0);
    for (const u of [sobe, fica]) { u.stance = 'none'; moveUnits([u], cx, cy, 'player'); }
    for (let i = 0; i < 300; i++) window.game.updateGame(0.1);
    const dentro = u => Math.abs(Math.floor(u.x) - cx) < 2 && Math.abs(Math.floor(u.y) - cy) < 2;
    const corre = addUnit('runner', 5, 5, 0), alvo = addUnit('soldier', 6, 5, 1), inteiro = C.attackOf(corre, alvo);
    alvo.hp = alvo.maxHp * 0.2;
    return { dentro: [dentro(sobe), dentro(fica)], mais: C.attackOf(corre, alvo) > inteiro, treina: ['stable', 'siege'].map(t => civ.trainList(t, 0).filter(x => civ.civHas(x, 0)).length) };
  });
  expect(r).toEqual({ dentro: [true, false], mais: true, treina: [3, 3] });
});

test('Cheia do Nilo rende mais que a Rotação, e as Rodas aceleram mais as bigas', async ({ jogo }) => {
  await comecar(jogo);
  const r = await jogo.evaluate(async () => {
    const [{ G }, { farmFood }, { baseSpeed }] = await Promise.all(['state', 'units', 'movement'].map(m => import(`/js/${m}.js`)));
    const conta = lado => {
      G.civ = [lado, 'medieval'];
      G.cityTech[0] = { plow: true, rotation: true, horseshoe: true };
      return [farmFood(0), ...['cavalry', 'warelephant'].map(type => +(baseSpeed({ type, team: 0 }) / DEF[type]).toFixed(2))];
    };
    const DEF = Object.fromEntries(Object.entries((await import('/js/config.js')).UNITS).map(([k, v]) => [k, v.spd]));
    return { egito: conta('egypt'), medieval: conta('medieval') };
  });
  expect(r).toEqual({ egito: [550, 1.25, 1.15], medieval: [500, 1.15, 1.15] });
});
