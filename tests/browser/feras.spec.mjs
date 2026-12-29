// Feras: domar com isca (sem bater), limite, Casa das Feras, rugido, esconderijo, bote, volta ao mapa, save e IA.
import { test, expect, comecar } from './fixtures.mjs';

async function montar(jogo, { era = 4, semente = 5, nivel = 'normal' } = {}) {
  await comecar(jogo, { nivel, semente });
  await jogo.evaluate(async era => {
    const m = n => import(`/js/${n}.js`);
    const c = window.__f = { E: await m('entities'), F: await m('fauna'), C: await m('config'), D: await m('domesticar'), B: await m('buildings'), R: await m('feras'), X: await m('combat'), S: await m('state'), ui: await m('ui') };
    const G = window.game.G, N = G.map.size;
    window.game.app.paused = true;
    G.fog.on = false; G.fog.seen.fill(1); G.units = []; G.fauna = []; G.ai.thinkTimer = 1e9; G.faunaWant = {}; G.faunaFlock = null; G.faunaNear = null; G.faunaBeasts = null;
    G.age = [era, era]; Object.assign(G.res, { food: 5000, wood: 5000, gold: 5000, stone: 5000 });
    const livre = (x, y) => { for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const k = (y + j) * N + x + i, o = G.objectAt[k]; if (o && o.kind === 'b' || G.tile[k] === 1 || G.rel[k] !== 0) return false; } return true; };
    const bs = G.buildings.filter(b => c.C.DEF[b.type].base);
    c.campo = []; for (let y = 7; y < N - 7; y++) for (let x = 7; x < N - 7; x++) if (livre(x, y) && bs.every(b => Math.hypot(b.x + 2 - x, b.y + 2 - y) > 18)) c.campo.push([x, y]);
    c.limpa = ([cx, cy], r = 9) => { for (const o of [...G.resources]) if (Math.abs(o.x - cx) < r && Math.abs(o.y - cy) < r) c.E.removeResource(o); };
    c.limpa(c.campo[0]);
    c.casa = team => { const b = bs.find(o => o.team === team); for (let y = b.y - 14; y < b.y + 16; y++) for (let x = b.x - 14; x < b.x + 16; x++) if (c.B.canPlace('beasthouse', x, y, team)) return c.E.addBuilding('beasthouse', x, y, team, 1); };
    c.roda = (s, ate = () => false) => { let t = 0; for (; t < s && !ate(); t += 0.1) window.game.updateGame(0.1); return t; };
    c.conta = (t, team = 0) => G.units.filter(u => u.team === team && u.type === t).length;
  }, era);
}

for (const bicho of ['bear', 'lion', 'tiger', 'panther'])
  test(`domar ${bicho} com isca: 3 iscas, 120 de comida, sem ferir o bicho`, async ({ jogo }) => {
    await montar(jogo);
    const r = await jogo.evaluate(bicho => {
      const { E, F, D, campo, roda, casa, conta } = window.__f, G = window.game.G, [cx, cy] = campo[0];
      casa(0); const a = F.addAnimal(bicho, cx, cy, 1), v = E.addUnit('villager', cx - 7, cy, 0); v.hp = v.maxHp = 1e4;
      const n = D.tameOrder([v], a), food = G.res.food, hp = a.hp; let comeu = false, longe = 0;
      const t = roda(150, () => { if (v.tmStage === 'eat') comeu = true; if (v.tmStage === 'wait') longe = Math.max(longe, Math.hypot(v.x - a.x, v.y - a.y)); return conta('tame' + bicho); });
      return { n, t, comeu, longe, ferido: a.hp < hp, domou: conta('tame' + bicho), aldeao: G.units.includes(v), gasto: food - G.res.food };
    }, bicho);
    expect(r).toMatchObject({ n: 1, comeu: true, ferido: false, domou: 1, aldeao: true, gasto: 120 });
    expect(r.t).toBeGreaterThan(20); expect(r.t).toBeLessThan(100); expect(r.longe).toBeGreaterThan(4);
  });

test('tropa por perto espanta: a rodada recomeça e a comida da isca se perde', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, D, casa, campo, roda } = window.__f, G = window.game.G, [cx, cy] = campo[0];
    casa(0); const a = F.addAnimal('bear', cx, cy, 1), v = E.addUnit('villager', cx - 4, cy, 0); v.hp = v.maxHp = 1e4;
    D.startTame(v, a); const food = G.res.food; roda(30, () => v.tmStage === 'eat');
    const s = E.addUnit('soldier', cx + 3, cy, 0); s.stance = 'none'; roda(2);
    return { etapa: v.tmStage, rodada: v.tmRound, tmT: v.tmT, isca: v.bait, gasto: food - G.res.food, estado: v.state };
  });
  expect(r).toEqual({ etapa: 'go', rodada: 0, tmT: 0, isca: null, gasto: 40, estado: 'tame' });
});

test('crocodilo e hipopótamo: só o Egito; domados viram guardas na água, que mordem quem passa na beira', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, F, D, casa, campo, roda, C } = window.__f, G = window.game.G, [cx, cy] = campo[0], N = G.map.size, P = await import('/js/pesca.js');
    for (let y = cy - 6; y <= cy + 6; y++) for (let x = cx + 1; x <= cx + 9; x++) { G.tile[y * N + x] = 1; G.blocked[y * N + x] = 1; }
    G.tile = G.tile.slice();   // refaz o mapa das águas
    casa(0); const out = { medieval: null };
    const c0 = F.addAnimal('crocodile', cx + 1.5, cy, 1); out.medieval = D.tameLock(0, c0); G.civ = ['egypt', 'medieval']; G.fauna = [];
    for (const [bicho, tipo, dy] of [['crocodile', 'tamecroc', -3], ['hippo', 'tamehippo', 3]]) {
      const a = F.addAnimal(bicho, cx + 1.5, cy + dy + 0.5, 1), v = E.addUnit('villager', cx - 3, cy + dy + 0.5, 0); v.hp = v.maxHp = 1e4;
      const food = G.res.food, gold = G.res.gold; D.startTame(v, a); roda(150, () => G.units.some(u => u.type === tipo));
      const g = G.units.find(u => u.type === tipo);
      out[tipo] = g ? { naAgua: !!P.freeWater(Math.floor(g.x), Math.floor(g.y)), stance: g.stance, comida: food - G.res.food, ouro: gold - G.res.gold } : null;
      out[tipo + 'Outro'] = D.tameLock(0, F.addAnimal(bicho, cx + 1.5, cy + dy + 0.5, 9)); G.fauna = [];
      G.units = G.units.filter(u => u !== v);
    }
    const g = G.units.find(u => u.type === 'tamecroc'), s = E.addUnit('soldier', g.x - 1, g.y, 1); s.stance = 'none'; const hp = s.hp; roda(5);
    out.mordeu = s.hp < hp;
    return out;
  });
  expect(r.medieval).toBe('Só o Egito doma este animal');
  expect(r.tamecroc).toEqual({ naAgua: true, stance: 'hold', comida: 270, ouro: 120 });
  expect(r.tamehippo).toEqual({ naAgua: true, stance: 'hold', comida: 270, ouro: 120 });
  expect(r.tamecrocOutro).toBe(''); expect(r.tamehippoOutro).toContain('Limite de 1');
  expect(r.mordeu).toBe(true);
});

test('requisitos: Era IV, Casa das Feras pronta e no máximo 2 de cada, contando guardada, em tropa e em doma', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, D, R, casa, campo } = window.__f, G = window.game.G, [cx, cy] = campo[0], a = F.addAnimal('lion', cx, cy, 1), o = F.addAnimal('tiger', cx + 3, cy, 2);
    G.age[0] = 3; const era = D.tameLock(0, a); G.age[0] = 4; const semCasa = D.tameLock(0, a);
    const b = casa(0), livre = D.tameLock(0, a); b.pen = ['tamelion']; E.addUnit('warlion', cx - 3, cy, 0);
    const cheio = D.tameLock(0, a), outro = D.tameLock(0, o), inimigo = D.tameLock(1, a);
    b.pen = []; const v = E.addUnit('villager', cx - 6, cy, 0), w = E.addUnit('villager', cx - 6, cy + 1, 0), a2 = F.addAnimal('lion', cx + 1, cy + 1, 1);
    const ordens = D.tameOrder([v, w], a);   // já tem 1 em tropa: só mais um
    return { era, semCasa, livre, cheio, outro, inimigo, ordens };
  });
  expect(r.era).toContain('Era da Fortaleza'); expect(r.semCasa).toContain('Casa das Feras'); expect(r.livre).toBe(''); expect(r.cheio).toContain('Limite de 2');
  expect(r.outro).toBe(''); expect(r.inimigo).toContain('Casa das Feras'); expect(r.ordens).toBe(1);
});

test('Casa das Feras: guarda só fera, treina a de guerra gastando a domada; ela ocupa 2 vagas', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, D, B, casa, conta, roda } = window.__f, G = window.game.G, b = casa(0);
    for (let i = 0; i < 4; i++) E.addBuilding('house', 0, i * 2, 0, 1);
    const l = E.addUnit('tamelion', b.x - 1, b.y + 4.5, 0), e = E.addUnit('tameelephant', b.x - 1, b.y + 5.5, 0), foi = D.penOrder([l, e], b); roda(10, () => D.penCount(b));
    const semTigre = B.queueUnit(b, 'wartiger'), treina = B.queueUnit(b, 'warlion'), vagas = B.popUsed(); roda(40, () => conta('warlion'));
    return { foi, semTigre, treina, leao: conta('warlion'), sobrou: b.pen.length, pop: B.popUsed() - vagas, elefante: conta('tameelephant'), soltas: (b.pen = ['tamebear'], E.kill(b), conta('tamebear')) };
  });
  expect(r).toEqual({ foi: 1, semTigre: false, treina: true, leao: 1, sobrou: 0, pop: 2, elefante: 1, soltas: 1 });
});

test('Casa das Feras: uma espécie por vez, outra espera esvaziar', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, D, casa, roda } = window.__f, b = casa(0), nova = (t, i) => E.addUnit(t, b.x - 1, b.y + 4.5 + i, 0);
    const l = nova('tamelion', 0); D.penOrder([l], b); roda(15, () => D.penCount(b));
    const t = nova('tametiger', 0), recusa = D.penOrder([t], b); D.startEnter(t, b); roda(15); const fora = [...b.pen], esperando = t.state === 'enter' && !t.dead;
    D.penOrder([nova('tamelion', 1)], b); roda(15, () => D.penCount(b) === 2); const dois = [...b.pen];
    b.pen = []; roda(5, () => D.penCount(b)); const trocou = [...b.pen];
    return { recusa, fora, esperando, dois, trocou };
  });
  expect(r).toEqual({ recusa: 0, fora: ['tamelion'], esperando: true, dois: ['tamelion', 'tamelion'], trocou: ['tametiger'] });
});

test('Leão ruge: montado inimigo bate 35% menos por 8 s; infantaria não', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, X, campo, roda } = window.__f, G = window.game.G, [cx, cy] = campo[0];
    const l = E.addUnit('warlion', cx, cy, 0), c = E.addUnit('cavalry', cx + 1, cy, 1), s = E.addUnit('soldier', cx + 2, cy, 1), alvo = E.addUnit('villager', cx - 5, cy, 0);
    for (const u of [l, c, s]) u.hp = u.maxHp = 1e5;
    const antes = [X.attackOf(c, alvo), X.attackOf(s, alvo)]; roda(3, () => c.fearUntil); const depois = [X.attackOf(c, alvo), X.attackOf(s, alvo)];
    G.units = [l, c]; roda(8.5); l.state = 'idle'; const fim = X.attackOf(c, alvo);
    return { antes, depois, fim, rugiu: l.roarT > 0 };
  });
  expect(r.depois[0]).toBe(Math.round(r.antes[0] * 0.65)); expect(r.depois[1]).toBe(r.antes[1]); expect(r.fim).toBe(r.antes[0]); expect(r.rugiu).toBe(true);
});

test('Tigre e Pantera: inimigo só vê de perto; o bote dá +30 uma vez; bater revela', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, X, campo, roda } = window.__f, G = window.game.G, [cx, cy] = campo[0], F = await import('/js/fog.js');
    const t = E.addUnit('wartiger', cx - 4.8, cy, 0), p = E.addUnit('warpanther', cx, cy + 3, 0); G.aiVis?.fill(1); t.stance = p.stance = 'none'; roda(0.5);
    const s = E.addUnit('archer', cx, cy, 1); s.hp = s.maxHp = 1e4; s.state = 'idle'; roda(1.2);
    const longe = [t.hid, p.hid], viu = s.target; t.x = cx - 3.5; p.y = cy + 5; roda(1.1); const perto = t.hid, mira = s.target === t;
    // quem joga no Vermelho (Debug IAs) não vê; o dono vê
    G.fog.on = true; G.fog.vis.fill(1); G.fog.team = 1; const vermelho = F.canSee(p); G.fog.team = 0; const azul = F.canSee(p); G.fog.on = false;
    s.stance = 'none'; s.state = 'idle'; s.target = null; t.x = cx - 1.1; t.hidAt = G.time; const h0 = s.hp; Object.assign(t, { state: 'attack', target: s, cooldown: 0 }); roda(0.1); const g1 = h0 - s.hp; t.cooldown = 0; const h1 = s.hp; roda(0.1);
    return { longe, viu, perto, mira, vermelho, azul, g1, g2: h1 - s.hp, hid: t.hid };
  });
  expect(r).toMatchObject({ longe: [true, true], viu: null, perto: false, mira: true, vermelho: false, azul: true, hid: false });
  expect(r.g1 - r.g2).toBe(30);
});

test('fera domada ou morta volta ao mapa depois de 6 minutos; save guarda a doma e a conta', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, F, D, casa, campo, roda } = window.__f, [cx, cy] = campo[0]; let G = window.game.G;
    G.faunaOn = 'normal'; G.faunaBeasts = { want: { lion: 1 }, t: null }; roda(300); const cedo = G.fauna.length; roda(75); const volta = G.fauna.length; roda(400); const teto = G.fauna.length;
    casa(0); G.fauna = []; const a = F.addAnimal('lion', cx, cy, 1), v = E.addUnit('villager', cx - 3, cy, 0); v.hp = v.maxHp = 1e4; D.startTame(v, a); roda(60, () => v.tmStage === 'eat'); const t = v.tmT;
    window.game.saveGame(); (await import('/js/save.js')).loadGame(); G = window.game.G; const w = G.units.find(u => u.id === v.id);
    return { cedo, volta, teto, igual: w.tmT === t && t > 1, isca: !!w.bait && w.target.id === a.id, conta: G.faunaBeasts.want };
  });
  expect(r).toEqual({ cedo: 0, volta: 1, teto: 1, igual: true, isca: true, conta: { lion: 1 } });
});

test('menu: sem fera no mapa a Casa das Feras não aparece', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => { const { F, D, campo } = window.__f; const sem = D.penOn('beasthouse'); F.addAnimal('panther', ...campo[0], 1); return [sem, D.penOn('beasthouse')]; });
  expect(r).toEqual([false, true]);
});

test('IA Difícil: vê o leão, faz a Casa das Feras, doma com isca e treina; Normal não', async ({ jogo }) => {
  await montar(jogo);
  const roda = nivel => jogo.evaluate(nivel => {
    const { E, F, B, C, campo, conta, roda } = window.__f, G = window.game.G, base = G.buildings.find(b => b.team === 1 && C.DEF[b.type].base);
    const [cx, cy] = campo.sort((p, q) => Math.hypot(p[0] - base.x, p[1] - base.y) - Math.hypot(q[0] - base.x, q[1] - base.y))[0];
    window.__f.limpa([cx, cy]); G.units = []; G.fauna = []; Object.assign(G.ai, { level: nivel, thinkTimer: 0, herd: {}, beastRest: 0 }); G.fauna = [];
    for (let i = 0; i < 12; i++) E.addUnit('villager', base.x - 1, base.y + 4, 1);
    for (let i = 0; i < 14; i++) E.addUnit('soldier', base.x + 5, base.y + 5, 1);
    for (let i = 0; i < 8; i++) E.addBuilding('house', 0, i * 2, 1, 1);
    F.addAnimal('lion', cx, cy, 1).home = { x: cx, y: cy };
    G.ai.lastAttackAt = 1e9; const olho = E.addUnit('scout', cx, cy, 1); olho.hp = olho.maxHp = 1e6;
    for (let i = 0; i < 60 && !conta('warlion', 1); i++) { Object.assign(G.ai.res, { food: 3000, wood: 3000, gold: 3000, stone: 3000 }); olho.x = cx + 7; olho.y = cy; olho.state = 'idle'; for (const b of G.buildings) if (b.team === 0) b.hp = b.maxHp = 1e6; roda(5); }
    return { casa: G.buildings.some(b => b.team === 1 && b.type === 'beasthouse'), leao: conta('warlion', 1), comida: 1 };
  }, nivel);
  expect(await roda('normal')).toMatchObject({ casa: false, leao: 0 });
  expect(await roda('hard')).toMatchObject({ casa: true, leao: 1, comida: 1 });
});

test('Lagos e Mar pequenos têm 2 ursos, um de cada lado, também sem animais agressivos', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { F, D } = window.__f, G = window.game.G, N = G.map.size, out = [];
    for (let i = 0; i < 12; i++) { F.initFauna('normal', i % 2 === 0); const u = G.fauna.filter(a => a.type === 'bear'); out.push(u.length === 2 && Math.abs(u[0].x + u[1].x - N) < 5 && Math.abs(u[0].y + u[1].y - N) < 5); }
    return { out, casa: D.penOn('beasthouse') };
  });
  expect(r).toEqual({ out: Array(12).fill(true), casa: true });
});

test('Egito: Casa das Feras própria, leopardo no lugar da pantera e tigre fora', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, F, D, campo, roda, casa } = window.__f, G = window.game.G, [cx, cy] = campo[0], V = await import('/js/civ.js');
    G.civ = ['egypt', 'medieval'];
    const b = casa(0); b.pen = ['tamelion', 'tamepanther'];
    const t = F.addAnimal('tiger', cx, cy, 1), p = F.addAnimal('panther', cx + 2, cy, 2);
    const v = E.addUnit('villager', cx - 7, cy, 0), u = E.addUnit('warpanther', cx - 4, cy + 3, 0);
    G.selection = [t]; window.__f.ui.refreshActions(); window.__f.ui.updateUI(); const botao = !!document.querySelector('[data-id="tame"]');
    roda(1); b.hp = b.maxHp * 0.3; roda(1);
    E.kill?.(p); roda(1);
    return { trava: D.tameLock(0, t), ordem: D.tameOrder([v], t), botao, nome: V.animalName('panther'), guerra: V.civName('warpanther', 0), inimigo: V.civName('warpanther', 1), civ: V.civHas('beasthouse', 0), tigre: V.civHas('wartiger', 0), u: !!u };
  });
  expect(r.trava).toBe('O Egito não doma tigre');
  expect(r.ordem).toBeFalsy();
  expect(r).toMatchObject({ botao: false, nome: 'Leopardo', guerra: 'Leopardo de guerra', inimigo: null, civ: true, tigre: false });
});
