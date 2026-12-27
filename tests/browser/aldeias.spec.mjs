// Aldeias neutras (js/aldeias.js): lugar no mapa, aliança, treino, emboscada, tomada, destruição, salvar.
import { test, expect, comecar } from './fixtures.mjs';

const ligar = (jogo, tipo = 'lakes') => jogo.evaluate(t => { localStorage.setItem('cp_villages', '1'); localStorage.setItem('cp_type', t); localStorage.setItem('cp_fauna', 'off'); }, tipo);

// Campo limpo com uma aldeia e a IA parada
const montar = `(async () => {
  const [C, S, V, E, M, B] = await Promise.all(['config', 'state', 'aldeias', 'entities', 'combat', 'buildings'].map(f => import('/js/' + f + '.js'))), G = window.game.G;
  G.ai.thinkTimer = 1e12; G.age = [2, 2]; G.tile = new Uint8Array(G.tile.length); G.rel.fill(0); G.blocked.fill(0); G.objectAt.fill(null); G.resources = []; G.units = []; G.villages = [];
  G.fog.on = false; G.res.food = 1000; G.res.wood = 1000; G.ai.res.food = 1000; G.ai.res.wood = 1000;
  for (const b of G.buildings) { b.x = b.team ? 42 : 2; b.y = b.team ? 42 : 2; }
  const v = V.addVillage(20, 20);
  const step = s => { for (let t = 0; t < s; t += 0.1) { G.ai.thinkTimer = 1e12; window.game.updateGame(0.1); } };
  const many = (t, n, x, y, team = 0) => Array.from({ length: n }, (_, i) => E.addUnit(t, x + (i % 3) * 0.8, y + Math.floor(i / 3) * 0.8, team));
  return { C, S, V, E, M, B, G, v, step, many };
})`;
const cena = (jogo, code) => jogo.evaluate(`(async () => { const montar = ${montar}; ${code} })()`);

test('mapa: duas aldeias no Pequeno, espelhadas no Justo, mesmas para o mesmo código, sem ficar coladas na Base', async ({ jogo }) => {
  await ligar(jogo);
  const ler = () => jogo.evaluate(() => { const G = window.game.G; return { n: G.map.size, v: G.villages.map(v => ({ x: v.x, y: v.y, s: v.size, owner: v.owner })), bases: G.buildings.filter(b => b.size === 4).map(b => [b.x + 2, b.y + 2]) }; });
  await comecar(jogo, { semente: 5 });
  const a = await ler();
  await comecar(jogo, { semente: 5 });
  expect((await ler()).v).toEqual(a.v);
  expect(a.v.length).toBe(2);
  const [p, q] = a.v;
  expect([q.x, q.y]).toEqual([a.n - p.s - p.x, a.n - p.s - p.y]);
  for (const v of a.v) for (const [bx, by] of a.bases) expect(Math.hypot(v.x + 2 - bx, v.y + 2 - by)).toBeGreaterThanOrEqual(12);
});

test('bloqueio de construção: some de vez na primeira aliança, para os dois lados', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `
    const { G, V, B, v, many } = await montar(); G.fog.seen.fill(1); G.aiSeen.fill(1);
    const antes = [B.placeProblem('house', 26, 20, 0), B.placeProblem('house', 26, 20, 1)];
    many('soldier', 1, 18.5, 24.5); V.ally(v); v.owner = null;   // tomada depois: segue neutra e livre
    return { antes, depois: [B.placeProblem('house', 26, 20, 0), B.placeProblem('house', 26, 20, 1)] };
  `);
  for (const p of r.antes) expect(p).toContain('perto demais de uma aldeia');
  expect(r.depois).toEqual(['', '']);
});

test('desligado em Nova partida: sem aldeias', async ({ jogo }) => {
  await jogo.evaluate(() => localStorage.setItem('cp_villages', '0'));
  await comecar(jogo, { semente: 5 });
  expect(await jogo.evaluate(() => window.game.G.villages.length)).toBe(0);
});

test('aliança: precisa de Era II, alguém ao lado e comida; dá 2 guerreiros só na primeira; treina até 5 sem população', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `
    const { G, V, C, B, v, step, many } = await montar();
    const semGente = V.allyProblem(v);
    many('soldier', 1, 18.5, 24.5);
    G.age = [1, 1]; const era = V.allyProblem(v); G.age = [2, 2];
    const antes = G.res.food, pop = B.popUsed();
    const ok = V.ally(v), presente = V.troopsOf(v), pago = antes - G.res.food;
    let fila = 0; while (V.trainInVillage(v)) fila++;
    step(C.UNITS.ambusher.time * 4);
    return { semGente, era, ok, presente, pago, fila, vivos: V.troopsOf(v), mais: V.trainProblem(v), pop: B.popUsed() - pop };
  `);
  expect(r.semGente).toContain('ao lado');
  expect(r.era).toContain('Era II');
  expect(r).toMatchObject({ ok: true, presente: 2, pago: 200, fila: 3, vivos: 5, pop: 0 });
  expect(r.mais).toContain('Limite de 5');
});

test('aldeia não é atacada sozinha; Emboscador parado junto de árvore fica escondido e o 1º tiro tira mais', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `
    const { G, E, M, v, step, many } = await montar();
    v.owner = 1;
    const s = many('soldier', 3, 18, 24); step(6);
    const vida = v.hp, alvo = s.map(u => u.target && u.target.kind).join();
    G.units = [];
    E.addResource('tree', 30, 30);
    const a = E.addUnit('ambusher', 31.5, 30.5, 0); a.stance = 'none'; step(1);
    const escondido = a.hid, foe = E.addUnit('soldier', 31.5, 35.5, 1); foe.stance = 'none'; step(0.2);
    const aindaEsconde = a.hid;
    a.stance = 'def'; let t = 0; while (foe.hp === foe.maxHp && t < 10) { step(0.1); t += 0.1; }
    const primeiro = foe.maxHp - foe.hp; step(1);
    return { vida, max: v.maxHp, alvo, escondido, aindaEsconde, primeiro, base: M.attackOf(a, foe), depois: a.hid };
  `);
  expect(r).toMatchObject({ vida: r.max, escondido: true, aindaEsconde: true, depois: false });
  expect(r.alvo).not.toContain('v');
  expect(r.primeiro).toBe(r.base + 6);
});

test('tomada: 30 s com 5 soldados e sem defensor devolve a aldeia a neutra; com defensor não conta', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `
    const { G, v, step, many } = await montar();
    v.owner = 1;
    const meus = many('soldier', 4, 18, 24); step(35);
    const com4 = v.owner;
    meus.push(...many('soldier', 1, 19, 26));
    const d = many('soldier', 1, 26, 22, 1); d[0].stance = 'none'; for (const u of meus) u.stance = 'none'; step(35);
    const comDefensor = v.owner;
    G.units = G.units.filter(u => u.team === 0); v.queue = 2; v.queueT = -10; const food = G.ai.res.food; step(31);
    return { com4, comDefensor, depois: v.owner, fila: v.queue, devolveu: G.ai.res.food - food };
  `);
  expect(r).toMatchObject({ com4: 1, comDefensor: 1, depois: null, fila: 0, devolveu: 80 });
});

test('destruir: só a aliada do inimigo e só com a ordem; vira ruína e não aceita aliança', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `
    const { G, V, v, step, many } = await montar();
    const meus = many('soldier', 6, 18, 24);
    const neutra = V.razeOrder(meus, v); v.owner = 0; const minha = V.razeOrder(meus, v); v.owner = 1;
    const ordem = V.razeOrder(meus, v);
    v.hp = 60; step(20);
    return { neutra, minha, ordem, ruina: v.ruined, dono: v.owner, aliar: V.allyProblem(v), parados: meus.every(u => u.state !== 'raze'), bloqueia: G.objectAt[v.y * G.map.size + v.x] === v };
  `);
  expect(r).toMatchObject({ neutra: false, minha: false, ordem: true, ruina: true, dono: null, aliar: 'Aldeia destruída', parados: true, bloqueia: true });
});

test('salvar e continuar mantém dono, fila e guerreiros; painel e botões aparecem', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await jogo.evaluate(async () => {
    const V = await import('/js/aldeias.js'), Sv = await import('/js/save.js'), ui = await import('/js/ui.js'), E = await import('/js/entities.js');
    let G = window.game.G; const v = G.villages[0];
    G.age = [2, 2]; G.res.food = 1000; G.res.wood = 1000;
    E.addUnit('soldier', v.x + 0.5, v.y + v.size + 0.5, 0);
    G.selection = [v]; ui.refreshActions(); ui.updateUI();
    const antes = [...document.querySelectorAll('#actions button')].map(b => b.dataset.action);
    V.ally(v); V.trainInVillage(v); ui.refreshActions(); ui.updateUI();
    const aliada = [...document.querySelectorAll('#actions button')].map(b => b.dataset.action), texto = document.getElementById('selection').textContent;
    Sv.saveGame(); Sv.loadGame(); G = window.game.G;
    const w = G.villages.find(o => o.id === v.id);
    return { antes, aliada, texto, depois: [w.owner, w.queue, V.troopsOf(w)], solida: G.objectAt[w.y * G.map.size + w.x] === w };
  });
  expect(r.antes).toEqual(['vally']);
  expect(r.aliada).toEqual(['vtrain', 'vunqueue:0']);
  expect(r.texto).toContain('sua aliada');
  expect(r.depois).toEqual([0, 1, 2]);
  expect(r.solida).toBe(true);
});

test('IA: Normal faz aliança com a do lado dela e treina; Difícil manda tomar a sua e só destrói a que já foi dela', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `
    const { G, E, V, v, many } = await montar();
    const A = await import('/js/ia-aldeias.js'), I = await import('/js/intel.js'), C = await import('/js/config.js');
    I.initIntel(new Uint8Array(G.tile.length).fill(1));
    const tropa = many('soldier', 12, 38, 38, 1);
    const ctx = d => ({ d, center: { x: 42, y: 42 }, army: tropa, homeArmy: tropa.filter(u => !u.villageJob), villagers: [] });
    const roda = (d, s) => { for (let t = 0; t < s; t += 1) { A.villages(ctx(d), G.ai, 1, false, false); for (let k = 0; k < 10; k++) { window.game.updateGame(0.1); G.ai.thinkTimer = 1e12; } } };
    v.x = 30; v.y = 30; G.blocked.fill(0); G.objectAt.fill(null); V.markVillage(v);
    roda(C.DIFFICULTY.easy, 5); const facil = v.owner;
    I.updateIntel(); roda(C.DIFFICULTY.normal, 60);
    const normal = { owner: v.owner, fila: v.queue + V.troopsOf(v) };
    v.owner = 0; v.queue = 0; G.ai.villages.mine = {}; G.ai.villages.rest = 0; G.ai.villages.job = null;
    for (const u of tropa) { delete u.villageJob; u.state = 'idle'; u.target = null; u.path = null; u.x = 38; u.y = 38; }
    G.units = G.units.filter(u => u.team === 1 && u.type === 'soldier');
    A.villages(ctx(C.DIFFICULTY.hard), G.ai, 1, false, false); const tomar = G.ai.villages.job?.kind;
    G.ai.villages.job = null; G.ai.villages.rest = 0; G.ai.villages.mine = { [v.id]: true }; for (const u of tropa) { delete u.villageJob; u.state = 'idle'; u.path = null; }
    A.villages(ctx(C.DIFFICULTY.hard), G.ai, 1, false, false); const destruir = G.ai.villages.job?.kind;
    return { facil, normal, tomar, destruir };
  `);
  expect(r.facil).toBe(null);
  expect(r.normal.owner).toBe(1);
  expect(r.normal.fila).toBeGreaterThan(1);
  expect(r).toMatchObject({ tomar: 'take', destruir: 'raze' });
});

test('mapa: no terreno Livre não há espelho, e cada lado tem a sua a uma distância parecida', async ({ jogo }) => {
  await ligar(jogo);
  let soltas = 0;
  for (const semente of [3, 5, 9]) {
    await comecar(jogo, { semente, terreno: 'free' });
    const r = await jogo.evaluate(() => { const G = window.game.G, b = [0, 1].map(t => G.buildings.find(o => o.team === t && o.size === 4)); return { fair: G.map.fair, n: G.map.size, v: G.villages.map((v, k) => ({ x: v.x, y: v.y, d: Math.hypot(v.x - b[k % 2].x, v.y - b[k % 2].y) })) }; });
    expect(r.fair).toBeFalsy();
    expect(r.v.length).toBe(2);
    const [p, q] = r.v;
    if (q.x !== r.n - 4 - p.x || q.y !== r.n - 4 - p.y) soltas++;
    expect(Math.abs(p.d - q.d) / p.d).toBeLessThanOrEqual(0.65);
  }
  expect(soltas).toBeGreaterThan(0);
});

test('povos: o par é do mesmo povo, muda de um mapa para outro e cada um treina a sua tropa', async ({ jogo }) => {
  await ligar(jogo);
  const vistos = new Set();
  for (const semente of [5, 9, 20, 31, 47, 60]) {
    await comecar(jogo, { semente });
    const t = await jogo.evaluate(() => window.game.G.villages.map(v => v.type));
    expect(new Set(t).size).toBeLessThanOrEqual(1);
    t.forEach(x => vistos.add(x));
  }
  expect(vistos.size).toBeGreaterThan(1);
  const r = await cena(jogo, `
    const { G, V, C, v, step } = await montar();
    const out = {};
    for (const [povo, x] of [['serra', 30], ['estepe', 10]]) { const w = V.addVillage(x, 8, povo); w.owner = 0; V.trainInVillage(w); step(C.UNITS[V.troopOf(w)].time + 1); out[povo] = G.units.filter(u => u.village === w.id || u.type === V.troopOf(w)).map(u => u.type)[0]; }
    return out;
  `);
  expect(r).toEqual({ serra: 'cleaver', estepe: 'roper' });
});

test('Quebra-escudo bate mais em infantaria; o laço do Laçador deixa o alvo lento por um tempo', async ({ jogo }) => {
  await ligar(jogo); await comecar(jogo, { semente: 5 });
  const r = await cena(jogo, `
    const { C, E, M, step } = await montar();
    const a = E.addUnit('cleaver', 30, 30, 0), lanca = E.addUnit('soldier', 30, 33, 1), arco = E.addUnit('archer', 33, 30, 1);
    const bonus = M.attackOf(a, lanca) - M.attackOf(a, arco);
    for (const u of [a, lanca, arco]) u.dead = true;
    const l = E.addUnit('roper', 10, 10, 0), alvo = E.addUnit('soldier', 10, 13, 1); alvo.stance = 'none';
    let t = 0; while (alvo.hp === alvo.maxHp && t < 10) { step(0.1); t += 0.1; }
    const Mv = await import('/js/movement.js'), laçado = Mv.roped(alvo);
    l.dead = true; step(C.UNITS.roper.slow.time + 0.3);
    return { bonus, laçado, depois: Mv.roped(alvo) };
  `);
  expect(r).toEqual({ bonus: 7, laçado: 0.6, depois: 1 });
});
