// Templo e Sacerdote (v0.88.0, fase 1): Templo exige Capela pronta (Era IV), Sacerdote com limite de 2 vivos (conta a fila),
// conversão manual com barra (tempo por custo), imunes, dano quebra o progresso, recarga, troca de time limpa.
import { test, expect, comecar, avancar, prerequisitos } from './fixtures.mjs';

test('dados: Templo 3×3 Era IV exige Capela; Sacerdote cura pouco, alcance 7, limite 2, imunes', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async () => {
    const C = await import('/js/config.js'), B = await import('/js/buildings.js');
    const G = window.game.G;
    G.age[0] = 4; G.res.wood = G.res.stone = G.res.gold = 5000;
    const antes = B.reqText(0, 'temple');
    return { t: C.BUILDINGS.temple, p: C.UNITS.priest, aba: C.BUILD_TABS.mil.items.includes('temple'), antes, imunes: Object.entries(C.UNITS).filter(([, u]) => u.noConvert).map(([k]) => k).sort() };
  });
  expect(r.t).toMatchObject({ size: 3, age: 4, max: 2, hp: 700, train: ['priest'], req: ['chapel'] });
  expect(r.p).toMatchObject({ age: 4, hp: 40, rng: 7, heal: 2, cap: 2, priest: true });
  expect(r.aba).toBe(true);
  expect(r.antes).toBe('Precisa da Capela');
  expect(r.imunes).toEqual(['champion', 'donkeycart', 'fireship', 'fishboat', 'galley', 'healer', 'oxcart', 'priest', 'royalarcher', 'royalknight', 'scout', 'siegeship', 'tamebear', 'tamebuffalo', 'tamecamel', 'tamecroc', 'tameelephant', 'tamegoat', 'tamehippo', 'tamelion', 'tamepanther', 'tamesheep', 'tametiger', 'transport', 'warbear', 'warlion', 'warpanther', 'wartiger']);
});

test('Templo só depois da Capela pronta; limite de 2 Sacerdotes conta a fila', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await prerequisitos(jogo, ['chapel']);
  const r = await jogo.evaluate(async () => {
    const B = await import('/js/buildings.js'), E = await import('/js/entities.js'), G = window.game.G;
    G.age[0] = 4; G.res.food = G.res.wood = G.res.stone = G.res.gold = 9000; G.res.pop = 0;
    const livre = B.reqText(0, 'temple');
    const keep = G.buildings.find(b => b.team === 0 && b.type === 'keep');
    let spot = null;
    for (let r = 5; r < 20 && !spot; r++) for (let dx = -r; dx <= r && !spot; dx++) for (const dy of [-r, r]) if (!B.placeProblem('temple', keep.x + dx, keep.y + dy, 0, true)) { spot = [keep.x + dx, keep.y + dy]; break; }
    const t = E.addBuilding('temple', spot[0], spot[1], 0, 1);
    for (let i = 0; i < 6; i++) E.addBuilding('house', keep.x - 4 - (i % 3) * 3, keep.y - 4 - Math.floor(i / 3) * 3, 0, 1);
    const a = B.queueUnit(t, 'priest'), b = B.queueUnit(t, 'priest'), c = B.queueUnit(t, 'priest');
    return { livre, a, b, c, cheio: B.eliteFull(0, 'priest'), texto: B.eliteText('priest') };
  });
  expect(r.livre).toBe('');
  expect([r.a, r.b, r.c]).toEqual([true, true, false]);
  expect(r.cheio).toBe(true);
  expect(r.texto).toContain('2 Sacerdote');
});

// Sacerdote azul e inimigo vermelho colados, tudo visível
const montar = `(async () => {
  const E = await import('/js/entities.js'), K = await import('/js/conversao.js'), C = await import('/js/config.js'), G = window.game.G;
  const keep = G.buildings.find(b => b.team === 0 && b.type === 'keep');
  G.fog.seen && G.fog.seen.fill(1); G.fog.vis && G.fog.vis.fill(1); G.age[0] = 4;
  G.units = G.units.filter(u => u.team === 0 && u.type === 'villager');
  const px = keep.x + 4, py = keep.y + 4;
  const p = E.addUnit('priest', px, py, 0);
  const mk = t => E.addUnit(t, px + 3, py + 1, 1);
  // um passo de 0,1 s com o alvo preso no lugar (a IA mandaria a unidade andar)
  const step = e => { const x = e.x, y = e.y, hp = e.hp; window.game.updateGame(0.1); e.x = x; e.y = y; e.hp = hp; e.path = null; e.state = 'idle'; };   // (a flecha da Base também feriria o alvo)
  return { E, K, C, G, p, mk, keep, step };
})()`;

test('converte o Lanceiro no tempo certo, mesma % de vida, ordens limpas, sai da seleção; depois descansa', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async code => {
    const { K, C, G, p, mk, step } = await eval(code);
    const e = mk('soldier'); e.stance = 'none'; e.hp = e.maxHp * 0.6;
    const alvo = C.baseConvertTime(e);   // 8 + 80/10 = 16 s
    G.selection = [e];
    const erro = K.startConvert(p, e);
    for (let t = 0; t < alvo - 1; t += 0.1) step(e);
    const antes = e.team;
    for (let t = 0; t < 3; t += 0.1) step(e);
    const seg = K.startConvert(p, mk('soldier'));
    // troca de time limpa ordens, grupo e quem o tinha como alvo
    const f = mk('cavalry'), atacante = mk('soldier'); atacante.state = 'attack'; atacante.target = f;
    Object.assign(f, { state: 'move', raider: true, march: 7, slot: [1, 1], goal: [3, 3], carry: 5 });
    G.selection = [f]; K.convertUnit(f, 0);
    return { erro, alvo, antes, depois: e.team, ratio: e.hp / e.maxHp, sel: G.selection.length, repouso: Math.round(K.priestRest(p)), seg, pEstado: p.state,
      limpo: [f.state, f.raider, f.march, f.slot, f.goal, f.carry, f.team], atacante: [atacante.state, atacante.target] };
  }, montar);
  expect(r.erro).toBe('');
  expect(r.alvo).toBeCloseTo(16, 5);
  expect(r.antes).toBe(1);
  expect(r.depois).toBe(0);
  expect(r.ratio).toBeCloseTo(0.6, 1);
  expect(r.limpo).toEqual(['idle', false, 0, null, null, 0, 0]);
  expect(r.atacante[1]).toBe(null);
  expect(r.sel).toBe(0);
  expect(r.repouso).toBeGreaterThan(14);
  expect(r.seg).toContain('descansando');
  expect(r.pEstado).not.toBe('convert');   // depois de converter volta a curar
});

test('ferida abaixo de 50% leva 30% menos; imunes recusam; Aldeão leva 13 s', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async code => {
    const { K, C, mk, p } = await eval(code);
    const a = mk('cavalry'), b = mk('cavalry'); b.hp = b.maxHp * 0.4;
    const imunes = ['healer', 'scout', 'champion'].map(t => K.startConvert(p, mk(t)));
    return { cheia: C.baseConvertTime(a), ferida: C.baseConvertTime(b), vil: C.baseConvertTime(mk('villager')), imunes };
  }, montar);
  expect(r.cheia).toBeCloseTo(19, 5);      // 8 + (60+50)/10
  expect(r.ferida).toBeCloseTo(19 * 0.7, 5);
  expect(r.vil).toBeCloseTo(13, 5);
  for (const m of r.imunes) expect(m).toContain('não pode');
});

test('dano no Sacerdote tira 25% do progresso', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async code => {
    const { K, G, p, mk, step } = await eval(code);
    const e = mk('soldier'); e.stance = 'none';
    K.startConvert(p, e);
    for (let t = 0; t < 4; t += 0.1) step(e);
    const antes = p.cvT;
    p.lastHit = G.time; p.hp -= 3;
    step(e);
    const depois = p.cvT;
    return { antes, depois, estado: p.state, time: e.team };
  }, montar);
  expect(r.antes).toBeGreaterThan(3.5);
  expect(r.depois).toBeLessThan(r.antes * 0.8 + 0.2);
  expect(r.estado).toBe('convert');
  expect(r.time).toBe(1);
});

test('ordem direta: botão direito num inimigo manda converter; Monge não converte', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async code => {
    const { E, G, p, mk } = await eval(code);
    const Cm = await import('/js/commands.js'), S = await import('/js/camera.js');
    const e = mk('archer');
    const h = E.addUnit('healer', p.x - 1, p.y, 0);
    G.selection = [p, h];
    const [sx, sy] = S.worldToScreen(e.x, e.y);
    Cm.commandAt(sx, sy - 14 * 1);
    return { pEstado: p.state, alvo: p.target === e, hEstado: h.state };
  }, montar);
  expect(r.pEstado).toBe('convert');
  expect(r.alvo).toBe(true);
  expect(r.hEstado).not.toBe('convert');
});

// ---------- fase 2: sozinho, classe, retaguarda, exército poupa ----------
test('sozinho: Livre pega o mais caro e nunca aldeão; a classe escolhida manda; sem ninguém dela, não converte', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async code => {
    const { K, G, p, mk } = await eval(code);
    const UI = await import('/js/ui.js');
    G.units = [p];
    const pensa = () => { if (p.state === 'convert') K.stopConvert(p); p.post = null; K.priestThink(p); return p.state === 'convert' ? p.target.type : null; };
    mk('villager'); const soAldeao = pensa();
    mk('soldier'); mk('cavalry'); mk('archer');
    const livre = pensa();
    const porClasse = {};
    G.selection = [p];
    for (const k of ['infantry', 'ranged', 'cavalry', 'siege', 'villager']) { UI.setConvClass(k); porClasse[k] = pensa(); }
    // trocar a classe no meio larga o alvo que não é dela
    UI.setConvClass('cavalry'); pensa(); UI.setConvClass('infantry'); K.priestThink(p); K.priestThink(p);
    const trocou = p.target && p.target.type;
    UI.setConvClass(); const proxima = p.convClass;
    UI.refreshActions(); UI.updateUI();
    const botoes = [...document.querySelectorAll('#actions [data-action^="convclass:"]')].map(b => b.classList.contains('on'));
    return { soAldeao, livre, porClasse, trocou, proxima, botoes };
  }, montar);
  expect(r.soAldeao).toBe(null);
  expect(r.livre).toBe('cavalry');
  expect(r.porClasse).toEqual({ infantry: 'soldier', ranged: 'archer', cavalry: 'cavalry', siege: null, villager: 'villager' });
  expect(r.trocou).toBe('soldier');
  expect(r.proxima).toBe('ranged');
  expect(r.botoes).toEqual([false, false, true, false, false, false]);
});

test('retaguarda: sem tropa à frente não sai do lugar; com tropa avança até o alcance; recua do corpo a corpo', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async code => {
    const { E, K, G, p } = await eval(code);
    G.units = [p];
    const e = E.addUnit('archer', p.x + 9.5, p.y, 1);
    K.priestThink(p); const so = p.state;
    const s = E.addUnit('soldier', p.x + 4, p.y, 0);
    K.priestThink(p); const comTropa = p.state;
    // tropa morre no meio do avanço: ele para onde está
    G.units = [p, e]; const x = p.x; for (let i = 0; i < 10; i++) K.updateConvert(p, 0.1); const parado = p.x === x;
    K.stopConvert(p); p.post = null;
    const c = E.addUnit('soldier', p.x + 2, p.y, 1), d0 = c.x - p.x;
    K.startConvert(p, e, true); for (let i = 0; i < 5; i++) K.priestFlees(p, 0.1);
    const recuou = c.x - p.x > d0, voltaPara = !!p.post;
    K.startConvert(p, c); const naOrdem = K.priestFlees(p, 0.1);
    return { so, comTropa, parado, recuou, voltaPara, naOrdem };
  }, montar);
  expect(r).toEqual({ so: 'idle', comTropa: 'convert', parado: true, recuou: true, voltaPara: true, naOrdem: false });
});

test('exército poupa o alvo com 50% ou menos da vida na luta automática; ordem sua ataca até o fim', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async code => {
    const { E, K, G, p, mk } = await eval(code);
    const B = await import('/js/combat.js');
    G.units = [p];
    const e = mk('cavalry'), s = E.addUnit('soldier', e.x + 0.8, e.y, 0);
    K.startConvert(p, e, true); K.updateConvert(p, 0.1);
    const cheia = B.spared(0, e);
    e.hp = e.maxHp * 0.5; const hp = e.hp;
    B.engage(s, e); s.cooldown = 0; B.updateAttack(s, 0.1);
    const poupou = e.hp === hp && s.state === 'attack', mira = B.nearestThreat(s, 0, 6);
    const outro = mk('archer'); B.updateAttack(s, 0.1); const trocou = s.target === outro;
    s.auto = false; s.target = e; s.cooldown = 0; B.updateAttack(s, 0.1);
    const ordem = e.hp < hp;
    K.priestThink(p); const largou = p.target !== e;   // você mandou matar: o Sacerdote escolhe outro
    G.time += 2; const passou = B.spared(0, e);
    return { cheia, poupou, mira, trocou, ordem, largou, passou };
  }, montar);
  expect(r).toEqual({ cheia: false, poupou: true, mira: null, trocou: true, ordem: true, largou: true, passou: false });
});

test('exército e Sacerdote juntos: a ordem num inimigo é de ataque; a marcha é retomada depois da luta', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async code => {
    const { E, K, G, p, mk } = await eval(code);
    const Cm = await import('/js/commands.js'), S = await import('/js/camera.js');
    G.units = [p];
    const e = mk('archer'), s = E.addUnit('soldier', p.x + 1, p.y, 0);
    G.selection = [p, s];
    const [sx, sy] = S.worldToScreen(e.x, e.y);
    Cm.commandAt(sx, sy - 14);
    const junto = [s.state, s.target === e, p.state];
    // luta em volta durante a marcha: para e guarda o destino; acabou: retoma
    const f = mk('soldier'); K.priestThink(p);
    const parou = [p.state, p.target === f, !!p.resume];
    G.units = [p]; K.stopConvert(p); K.priestThink(p);
    return { junto, parou, retomou: p.state };
  }, montar);
  expect(r.junto).toEqual(['attack', true, 'move']);
  expect(r.parou).toEqual(['convert', true, true]);
  expect(r.retomou).toBe('move');
});

// ---------- fase 3: pesquisas, terra consagrada e IA ----------
test('Fervor, Devoção I/II e terra consagrada mudam o tempo e se multiplicam', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async code => {
    const { E, K, G, p, mk, keep } = await eval(code);
    const e = mk('soldier'), out = [K.convertTime(e)], ck = G.cityTech;
    ck[0].fervor = true; out.push(K.convertTime(e)); ck[0].fervor = false;
    ck[1].devotion = true; out.push(K.convertTime(e));
    ck[1].devotion2 = true; out.push(K.convertTime(e));
    const minha = E.addUnit('soldier', e.x, e.y, 0); out.push(K.convertTime(minha));   // a Devoção do Vermelho não protege o Azul
    const obra = E.addBuilding('temple', Math.floor(e.x) + 2, Math.floor(e.y), 1, 0.5); out.push(K.convertTime(e));
    obra.progress = 1; out.push(K.convertTime(e));
    e.x += 20; out.push(K.convertTime(e));
    return out;
  }, montar);
  expect(r).toEqual([16, 12, 24, 32, 16, 32, 64, 32]);
});

test('Templo pesquisa Fervor e Devoção; Devoção II espera a Era V e a I', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  const r = await jogo.evaluate(async code => {
    const { E, G, keep } = await eval(code);
    const B = await import('/js/buildings.js'), UI = await import('/js/ui.js');
    const t = E.addBuilding('temple', keep.x + 8, keep.y + 8, 0, 1);
    G.res = { food: 9000, wood: 9000, gold: 9000, stone: 9000 };
    G.selection = [t]; UI.refreshActions(); UI.updateUI();
    const botoes = document.querySelectorAll('#actions').length && document.getElementById('actions').textContent;
    const cedo = B.startCity(t, 'devotion2'), ok = B.startCity(t, 'devotion');
    for (let i = 0; i < 460; i++) window.game.updateGame(0.1);
    G.age[0] = 5; const depois = B.startCity(t, 'devotion2');
    return { botoes, cedo: !!cedo, ok: !!ok, tem: !!G.cityTech[0].devotion, depois: !!depois };
  }, montar);
  expect(r.botoes).toContain('Fervor'); expect(r.botoes).toContain('Devoção');
  expect(r).toMatchObject({ cedo: false, ok: true, tem: true, depois: true });
});

test('IA Difícil: faz o Templo depois da Cidadela, treina 1 Sacerdote, pesquisa Devoção se viu o seu; Normal não faz', async ({ jogo }) => {
  test.setTimeout(60000);
  const jogar = async nivel => {
    await comecar(jogo, { nivel, semente: 5 });
    return jogo.evaluate(async () => {
      const E = await import('/js/entities.js'), B = await import('/js/buildings.js'), G = window.game.G;
      const camp = G.buildings.find(b => b.team === 1 && b.type === 'camp');
      G.age[1] = 4; G.aiSeen.fill(1);
      G.resources.filter(r => Math.hypot(r.x - camp.x, r.y - camp.y) < 16).forEach(r => E.removeResource ? E.removeResource(r) : 0);
      const livre = (tipo, s) => { for (let r = 3; r < 22; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) if (!B.placeProblem(tipo, camp.x + dx, camp.y + dy, 1, true)) return E.addBuilding(tipo, camp.x + dx, camp.y + dy, 1, 1); };
      for (const t of ['citadel', 'chapel', 'barracks', 'archery', 'stable', 'house', 'house', 'house', 'house', 'house', 'house']) livre(t);
      for (let i = 0; i < 8; i++) E.addUnit('soldier', camp.x + 5 + i * 0.4, camp.y + 5, 1);
      G.ai.sawPriest = true;
      let max = 0;
      for (let i = 0; i < 2400; i++) { G.ai.res = { food: 3000, wood: 3000, gold: 3000, stone: 3000 }; window.game.updateGame(0.1); max = Math.max(max, G.units.filter(u => u.team === 1 && u.type === 'priest').length); }
      return { templos: G.buildings.filter(b => b.team === 1 && b.type === 'temple').length, max, dev: !!G.cityTech[1].devotion };
    });
  };
  expect(await jogar('hard')).toEqual({ templos: 1, max: 1, dev: true });
  expect((await jogar('normal')).templos).toBe(0);
});

test('IA que reage: atirador vai antes no Sacerdote; Fácil não', async ({ jogo }) => {
  const mira = async nivel => {
    await comecar(jogo, { nivel, semente: 5 });
    return jogo.evaluate(async code => {
      const { E, G, p } = await eval(code);
      const B = await import('/js/combat.js');
      G.units = [p]; G.aiVis.fill(1);
      const a = E.addUnit('archer', p.x + 5, p.y, 1); E.addUnit('soldier', p.x + 2, p.y, 0);
      const s = E.addUnit('soldier', p.x + 5, p.y, 1);
      return [B.nearestThreat(a, 1, 8).type, B.nearestThreat(s, 1, 8).type];
    }, montar);
  };
  expect(await mira('normal')).toEqual(['priest', 'soldier']);
  expect(await mira('easy')).toEqual(['soldier', 'soldier']);
});

test('tropa da IA também poupa o alvo do Sacerdote dela, e ele não larga o alvo por isso', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'hard', semente: 5 });
  const r = await jogo.evaluate(async code => {
    const { E, K, G, p } = await eval(code);
    const B = await import('/js/combat.js');
    const x = p.x, y = p.y; G.units = []; G.aiVis.fill(1);
    const pr = E.addUnit('priest', x, y, 1), alvo = E.addUnit('cavalry', x + 3, y, 0), s = E.addUnit('soldier', x + 3.8, y, 1);
    alvo.hp = alvo.maxHp * 0.5; const hp = alvo.hp;
    s.raider = true; s.state = 'attack'; s.target = alvo;   // como raid() manda (sem u.auto)
    K.startConvert(pr, alvo, true); K.updateConvert(pr, 0.1); K.priestThink(pr);
    s.cooldown = 0; B.updateAttack(s, 0.1);
    return { hp: alvo.hp === hp, segue: pr.target === alvo };
  }, montar);
  expect(r).toEqual({ hp: true, segue: true });
});
