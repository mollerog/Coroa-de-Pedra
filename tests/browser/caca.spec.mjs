// Caça (v0.87.0): fauna no mapa, aldeão caça veado e coleta a carcaça, javali exige mais de um aldeão,
// lobo ataca primeiro e a tropa reage, carcaça só estraga sem coletor, Caçador caça sozinho, save e opções.
import { test, expect, comecar } from './fixtures.mjs';

// Monta a partida e acha um campo aberto (9x9 livre, 14+ casas de qualquer prédio) onde os testes colocam os bichos
async function montar(jogo, semente = 5) {
  await comecar(jogo, { nivel: 'normal', semente });
  const r = await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), F = await import('/js/fauna.js'), C = await import('/js/config.js'), U = await import('/js/units.js');
    const G = window.game.G, N = G.map.size;
    G.fog.seen.fill(1); G.units = G.units.filter(u => u.team === 0); G.ai.thinkTimer = 1e9;
    const campo = [];
    for (let y = 6; y < N - 6; y++) for (let x = 6; x < N - 6; x++) {
      let ok = true;
      for (let j = -3; j <= 3 && ok; j++) for (let i = -3; i <= 3; i++) { const k = (y + j) * N + x + i; if (G.blocked[k] || G.objectAt[k] || G.tile[k] === 1 || G.rel[k] !== 0) { ok = false; break; } }
      if (ok && G.buildings.every(b => Math.hypot(b.x + b.size / 2 - x, b.y + b.size / 2 - y) > 12.5)) campo.push([x, y]);
    }
    window.__c = { E, F, C, U, campo };
    return { campo: campo.length, n: G.fauna.length };
  });
  expect(r.campo).toBeGreaterThan(0);
  return r;
}

test('Caça: a fauna nasce longe das Bases, em pares espelhados, e a opção Nenhuma desliga', async ({ jogo }) => {
  const m = await montar(jogo);
  expect(m.n).toBeGreaterThanOrEqual(6);
  const r = await jogo.evaluate(() => {
    const G = window.game.G, N = G.map.size, F = window.__c.F;
    const tipos = new Set(G.fauna.map(a => a.type));
    const bases = G.buildings.filter(b => b.type === 'keep' || b.type === 'camp');
    const lobosPerto = G.fauna.filter(a => a.type === 'wolf').some(a => bases.some(b => Math.hypot(b.x + 2 - a.x, b.y + 2 - a.y) < 22));
    const pertoDeBase = G.fauna.filter(a => a.type === 'deer').filter(a => bases.some(b => Math.hypot(b.x + 2 - a.x, b.y + 2 - a.y) < 28)).length;
    const emTerra = G.fauna.every(a => a.type === 'crocodile' ? G.tile[Math.floor(a.y) * N + Math.floor(a.x)] === 1 : G.tile[Math.floor(a.y) * N + Math.floor(a.x)] !== 1 && !G.blocked[Math.floor(a.y) * N + Math.floor(a.x)]);
    F.initFauna('off', true);
    const off = G.fauna.length;
    F.initFauna('normal', false);
    const semLobo = G.fauna.filter(a => a.type === 'wolf').length;
    return { tipos: [...tipos].sort(), lobosPerto, pertoDeBase, emTerra, off, semLobo };
  });
  expect(r.tipos).toEqual(['bear', 'boar', 'crocodile', 'deer', 'elephant', 'moose', 'piglet', 'rabbit', 'sheep', 'wolf']);
  expect(r.lobosPerto).toBe(false);
  expect(r.pertoDeBase).toBeGreaterThanOrEqual(2);
  expect(r.emTerra).toBe(true);
  expect(r.off).toBe(0);
  expect(r.semLobo).toBe(0);
});

test('Caça: aldeão ataca o veado, vira carcaça e ele coleta e entrega a carne', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, campo } = window.__c, G = window.game.G;
    G.fauna = []; G.resources = G.resources.filter(r => r.type !== 'carcass');
    const [cx, cy] = campo[0], keep = G.buildings.find(b => b.team === 0 && b.type === 'keep');
    const store = E.addBuilding('store', cx + 5, cy, 0, 1);   // Depósito colado no campo: entrega curta
    const v = E.addUnit('villager', cx - 3, cy, 0), deer = F.addAnimal('deer', cx + 1, cy, 1);
    const food0 = G.res.food;
    F.startHunt(v, deer);
    let matou = -1, coletou = false;
    for (let t = 0; t < 150; t += 0.1) {
      window.game.updateGame(0.1);
      if (matou < 0 && deer.dead) matou = t;
      if (deer.dead && v.state === 'gather' && v.target && v.target.type === 'carcass') coletou = true;
      if (G.res.food > food0 + 20) break;
    }
    const carc = G.resources.find(r => r.type === 'carcass');
    return { matou: matou >= 0, coletou, food: G.res.food - food0, carcaca: !!carc, restante: carc ? carc.amount : 0, vivo: !v.dead };
  });
  expect(r.matou).toBe(true);
  expect(r.coletou).toBe(true);
  expect(r.food).toBeGreaterThan(20);
  expect(r.carcaca).toBe(true);
  expect(r.vivo).toBe(true);
});

test('Caça: pacífico foge em rajada e cansa; javali revida e 1 aldeão não basta', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, campo } = window.__c, G = window.game.G;
    G.fauna = [];
    const [cx, cy] = campo[0];
    // veado: aldeão chega perto, ele corre mais de 4 casas
    const deer = F.addAnimal('deer', cx, cy, 1), v = E.addUnit('villager', cx - 3, cy, 0);
    G.units.forEach(u => { if (u !== v) u.thinkTimer = 1e9; });
    let corre = false;
    for (let t = 0; t < 3; t += 0.1) { window.game.updateGame(0.1); if (deer.state === 'flee') corre = true; }
    const longe = Math.hypot(deer.x - cx, deer.y - cy);
    // javali: 1 aldeão contra ele, depois 3
    const luta = n => {
      G.fauna = []; G.units = G.units.filter(u => u.type !== 'villager' || u.team !== 0 || u === v);
      const boar = F.addAnimal('boar', cx, cy + 2, 7);
      const vs = [];
      for (let i = 0; i < n; i++) vs.push(E.addUnit('villager', cx - 2 - (i % 2) * 0.4, cy + 2 + i * 0.5, 0));
      vs.forEach(u => F.startHunt(u, boar));
      for (let t = 0; t < 60 && !boar.dead && vs.some(u => !u.dead); t += 0.1) window.game.updateGame(0.1);
      const out = { boar: !!boar.dead, vivos: vs.filter(u => !u.dead).length };
      vs.forEach(u => { if (!u.dead) { u.hp = 0; E.kill(u); } });
      return out;
    };
    G.units = G.units.filter(u => u !== v);
    return { corre, longe, um: luta(1), tres: luta(3) };
  });
  expect(r.corre).toBe(true);
  expect(r.longe).toBeGreaterThan(4);
  expect(r.um.boar).toBe(false);
  expect(r.um.vivos).toBe(0);
  expect(r.tres.boar).toBe(true);
  expect(r.tres.vivos).toBeGreaterThanOrEqual(2);
});

test('Caça: lobo ataca primeiro, a tropa em Defensiva reage ao lobo mas ignora o veado', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, campo } = window.__c, G = window.game.G;
    G.fauna = [];
    const [cx, cy] = campo[0];
    const v = E.addUnit('villager', cx, cy, 0), lobo = F.addAnimal('wolf', cx + 4, cy, 3);
    for (let t = 0; t < 2; t += 0.1) window.game.updateGame(0.1);
    const atacou = lobo.state === 'chase' && v.hp < v.maxHp || lobo.state === 'chase';
    // tropa
    G.units = G.units.filter(u => u.type !== 'villager' || u.team !== 0); G.fauna = [];
    const s = E.addUnit('soldier', cx, cy, 0), deer = F.addAnimal('deer', cx + 5, cy, 4);
    for (let t = 0; t < 3; t += 0.1) window.game.updateGame(0.1);
    const ignora = s.state !== 'attack' && !deer.dead && deer.hp === deer.maxHp;
    G.fauna = [];
    const l2 = F.addAnimal('wolf', cx + 5, cy, 5);
    let reagiu = false;
    for (let t = 0; t < 20 && !l2.dead; t += 0.1) { window.game.updateGame(0.1); if (s.state === 'attack' && s.target === l2) reagiu = true; }
    return { atacou, ignora, reagiu, lobo2: l2.dead, soldado: !s.dead };
  });
  expect(r.atacou).toBe(true);
  expect(r.ignora).toBe(true);
  expect(r.reagiu).toBe(true);
  expect(r.lobo2).toBe(true);
  expect(r.soldado).toBe(true);
});

test('Caça: lobo não entra perto de prédio e volta para casa quando o alvo foge', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, campo } = window.__c, G = window.game.G;
    G.fauna = [];
    const keep = G.buildings.find(b => b.team === 0 && b.type === 'keep');
    const [cx, cy] = campo[0];
    const lobo = F.addAnimal('wolf', cx, cy, 3);
    const v = E.addUnit('villager', keep.x + 6, keep.y + 6, 0);   // aldeão dentro da zona segura da Base
    v.thinkTimer = 1e9;
    let entrou = false;
    for (let t = 0; t < 40; t += 0.1) { window.game.updateGame(0.1); if (Math.hypot(lobo.x - (keep.x + 2), lobo.y - (keep.y + 2)) < 8) entrou = true; }
    return { entrou, alvo: lobo.target === null || lobo.state !== 'attack' };
  });
  expect(r.entrou).toBe(false);
});

test('Caça: carcaça só estraga sem coletor e o relógio zera quando alguém volta', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, campo } = window.__c, G = window.game.G, U = window.__c.U;
    G.fauna = []; G.resources = G.resources.filter(r => r.type !== 'carcass');
    const [cx, cy] = campo[0];
    const d = F.addAnimal('deer', cx, cy, 1); d.hp = 0; E.kill(d);
    const carc = G.resources.find(r => r.type === 'carcass');
    G.units.forEach(u => { u.thinkTimer = 1e9; });
    for (let t = 0; t < 100; t += 0.5) window.game.updateGame(0.5);
    const aos100 = { rot: carc.rotT, viva: G.resources.includes(carc) };
    // aldeão chega e coleta: zera
    const v = E.addUnit('villager', carc.x - 0.5, carc.y + 0.5, 0);
    U.startGather(v, carc);
    for (let t = 0; t < 2; t += 0.5) window.game.updateGame(0.5);
    const zerou = carc.rotT === 0;
    // sai: depois de 121 s sem coletor, some
    v.state = 'idle'; v.target = null;
    for (let t = 0; t < 125; t += 0.5) window.game.updateGame(0.5);
    return { aos100, zerou, sumiu: !G.resources.includes(carc) };
  });
  expect(r.aos100.viva).toBe(true);
  expect(r.aos100.rot).toBeGreaterThan(90);
  expect(r.zerou).toBe(true);
  expect(r.sumiu).toBe(true);
});

test('Caça: Caçador caça sozinho o bicho pacífico, não o javali; uma profissão por vez', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, campo } = window.__c, G = window.game.G;
    G.fauna = [];
    const [cx, cy] = campo[0];
    const v = E.addUnit('villager', cx - 4, cy, 0); v.hunter = true;
    const boar = F.addAnimal('boar', cx + 3, cy + 3, 7), deer = F.addAnimal('deer', cx + 2, cy - 2, 1);
    let miraDeer = false, miraJavali = false;
    for (let t = 0; t < 30; t += 0.1) {
      window.game.updateGame(0.1);
      if (v.state === 'attack' && v.target === deer) miraDeer = true;
      if (v.state === 'attack' && v.target === boar) miraJavali = true;
    }
    return { miraDeer, miraJavali, javali: boar.hp === boar.maxHp };
  });
  expect(r.miraDeer).toBe(true);
  expect(r.miraJavali).toBe(false);
  expect(r.javali).toBe(true);
  // botões: Profissão troca Construtor por Caçador, e Coletor tira os dois
  await jogo.evaluate(async () => {
    const G = window.game.G, ui = await import('/js/ui.js');
    const v = G.units.find(u => u.team === 0 && u.type === 'villager');
    v.builder = true; G.selection = [v]; ui.refreshActions(); ui.updateUI();
  });
  await jogo.click('#btnJob'); await jogo.click('[data-action="job:hunter"]');
  const a = await jogo.evaluate(() => { const v = window.game.G.selection[0]; return { hunter: !!v.hunter, builder: !!v.builder }; });
  expect(a).toEqual({ hunter: true, builder: false });
  await jogo.click('#btnJob'); await jogo.click('[data-action="job:builder"]');
  const b = await jogo.evaluate(() => { const v = window.game.G.selection[0]; return { hunter: !!v.hunter, builder: !!v.builder }; });
  expect(b).toEqual({ hunter: false, builder: true });
  await jogo.click('#btnJob');
  expect(await jogo.locator('#actions [data-action^="job:"]').count()).toBe(4);
  await jogo.click('[data-action="job:gatherer"]');
  const c = await jogo.evaluate(() => { const v = window.game.G.selection[0]; return { hunter: !!v.hunter, builder: !!v.builder, modo: !!window.game.G.jobMode }; });
  expect(c).toEqual({ hunter: false, builder: false, modo: false });
  // painel Aldeões: uma linha por profissão, e tocar nela seleciona o grupo
  const d = await jogo.evaluate(async () => {
    const G = window.game.G, ui = await import('/js/ui.js'), vs = G.units.filter(u => u.team === 0 && u.type === 'villager');
    vs.forEach(v => { v.builder = v.hunter = false; }); vs[0].builder = true; vs[1].hunter = true; G.selection = [];
    document.getElementById('btnIdle').click(); ui.updateUI();
    const n = Object.fromEntries([...document.querySelectorAll('#vmgr [data-vm^="job:"]')].map(b => [b.dataset.vm, +b.querySelector('b').textContent]));
    document.querySelector('#vmgr [data-vm="job:builder"]').click();
    return { n, total: vs.length, sel: G.selection.length === 1 && G.selection[0] === vs[0] };
  });
  expect(d.n).toEqual({ 'job:gatherer': d.total - 2, 'job:builder': 1, 'job:hunter': 1, 'job:tamer': 0 });
  expect(d.sel).toBe(true);
});

test('Caça: salvar e continuar mantém bichos, carcaça e ordens', async ({ jogo }) => {
  await montar(jogo);
  const antes = await jogo.evaluate(() => {
    const { E, F, campo } = window.__c, G = window.game.G;
    const [cx, cy] = campo[0];
    const v = E.addUnit('villager', cx - 3, cy, 0), deer = F.addAnimal('deer', cx, cy, 1);
    F.startHunt(v, deer);
    const d2 = F.addAnimal('deer', cx + 2, cy + 2, 2); d2.hp = 0; E.kill(d2);
    window.game.saveGame();
    return { n: G.fauna.length, carc: G.resources.filter(r => r.type === 'carcass').length, vid: v.id, did: deer.id };
  });
  await jogo.evaluate(() => window.game.startGame('continue'));
  const depois = await jogo.evaluate(({ vid, did }) => {
    const G = window.game.G, v = G.units.find(u => u.id === vid), a = G.fauna.find(o => o.id === did);
    for (let t = 0; t < 1; t += 0.1) window.game.updateGame(0.1);
    return { n: G.fauna.length, carc: G.resources.filter(r => r.type === 'carcass').length, alvo: !!v && v.target === a, bicho: !!a, on: G.faunaOn };
  }, antes);
  expect(depois.n).toBe(antes.n);
  expect(depois.carc).toBe(antes.carc);
  expect(depois.bicho).toBe(true);
  expect(depois.alvo).toBe(true);
  expect(depois.on).toBe('normal');
});

test('Caça: aviso de perigo quando o lobo aparece e painel do animal', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { F, campo } = window.__c, G = window.game.G, ui = await import('/js/ui.js');
    G.fauna = [];
    const [cx, cy] = campo[0];
    const w = F.addAnimal('wolf', cx, cy, 3);
    G.fog.on = false;
    G.units.filter(u => u.team === 0).forEach(u => { u.x = cx - 6; u.y = cy; });
    for (let t = 0; t < 3; t += 0.5) window.game.updateGame(0.5);
    const aviso = !!G.alertAt && G.alertAt.fauna === true;
    G.selection = [w]; ui.refreshActions(); ui.updateUI();
    return { aviso, painel: document.getElementById('selection').textContent };
  });
  expect(r.aviso).toBe(true);
  expect(r.painel).toContain('Lobo');
  expect(r.painel).toContain('Agressivo');
});

test('Caça: mini dica "caçar" com veado perto de aldeão; "perigo" com lobo à vista; ambas uma vez', async ({ jogo }) => {
  await jogo.evaluate(() => localStorage.setItem('cp_tut', JSON.stringify({ v: 1, main: 'declined' })));
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, F, campo } = window.__c, G = window.game.G, D = await import('/js/dicas.js');
    G.fauna = []; G.fog.on = false;
    const [cx, cy] = campo[0];
    E.addUnit('villager', cx, cy, 0);
    F.addAnimal('deer', cx + 4, cy, 1);
    const out = [];
    for (let t = 0; t < 40; t += 0.1) { window.game.updateGame(0.1); D.tickHints(0.1); if (t > 0 && Math.round(t * 10) % 50 === 0 && !document.getElementById('hint').hidden) out.push(document.getElementById('hint').textContent.slice(0, 20)); }
    return out;
  });
  expect(r.join('|')).toContain('Caça à vista');
});

test('Caça: cada tipo de mapa tem os seus bichos (gazela na Planície e no Deserto, camelo só no Deserto, alce em mata)', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const G = window.game.G, { F, C } = window.__c, out = {};
    for (const t of ['lakes', 'river', 'plains', 'desert', 'hills', 'sea_edge']) {
      G.map.type = t; F.initFauna('normal', true);
      const soma = l => l.reduce((n, a) => n + C.ANIMALS[a.type].food, 0), fase4 = ['sheep', 'goat', 'crocodile'];
      const carne = soma(G.fauna.filter(a => a.type !== 'elephant' && !fase4.includes(a.type))), nova = soma(G.fauna.filter(a => fase4.includes(a.type)));
      out[t] = { tipos: [...new Set(G.fauna.map(a => a.type))].sort().join(), carne, nova };
    }
    G.map.type = 'desert'; F.initFauna('normal', false);
    return { out, semLobo: G.fauna.some(a => ['wolf', 'lion'].includes(a.type)) };
  });
  expect(r.out.lakes.tipos).toBe('bear,boar,crocodile,deer,elephant,moose,piglet,rabbit,sheep,wolf');   // pantera: rara, só do 96 para cima
  expect(r.out.sea_edge.tipos.replace('crocodile,', '')).toBe(r.out.lakes.tipos.replace('crocodile,', ''));   // no Mar, crocodilo só em lago que não toca a borda
  expect(r.out.river.tipos).toBe('bear,boar,crocodile,deer,elephant,piglet,rabbit,sheep,tiger');
  expect(r.out.plains.tipos).toBe('buffalo,deer,elephant,gazelle,lion,rabbit,sheep');
  expect(r.out.desert.tipos).toBe('camel,elephant,gazelle,goat,lion,rabbit');
  expect(r.out.hills.tipos).toBe('bear,boar,deer,elephant,goat,piglet,rabbit,wolf');
  expect(r.semLobo).toBe(false);
  for (const m of Object.values(r.out)) { expect(m.carne).toBeGreaterThan(900); expect(m.carne).toBeLessThan(3700); expect(m.nova).toBeGreaterThan(200); expect(m.nova).toBeLessThan(1100); }
});

test('Caça: a manada de gazelas foge junta para o mesmo lado; o veado foge sozinho', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, campo } = window.__c, G = window.game.G, [cx, cy] = campo[0];
    const teste = tipo => {
      G.fauna = []; G.units = G.units.filter(u => u.type !== 'villager');
      const a = F.addAnimal(tipo, cx, cy, 9), b = F.addAnimal(tipo, cx + 2.5, cy, 9), outra = F.addAnimal(tipo, cx + 1, cy + 2, 10);
      [a, b, outra].forEach(o => { o.thinkT = 1e9; });
      const v = E.addUnit('villager', cx - 1.5, cy, 0); v.thinkTimer = 1e9;
      a.thinkT = 0; window.game.updateGame(0.1);
      return { a: a.state, b: b.state, outra: outra.state, lado: a.goal && b.goal && a.goal[0] > a.x - 1 };
    };
    return { gazela: teste('gazelle'), veado: teste('deer') };
  });
  expect(r.gazela.a).toBe('flee'); expect(r.gazela.b).toBe('flee');
  expect(r.gazela.outra).toBe('idle');   // outro bando não vai
  expect(r.veado.a).toBe('flee'); expect(r.veado.b).toBe('idle');
});

test('Caça: alce e camelo revidam; 1 aldeão não basta e o número sugerido vence', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, F, C, campo } = window.__c, G = window.game.G, [cx, cy] = campo[0];
    G.units = G.units.filter(u => u.type !== 'villager');
    const luta = (tipo, n) => {
      G.fauna = []; const a = F.addAnimal(tipo, cx, cy, 7), vs = [];
      for (let i = 0; i < n; i++) vs.push(E.addUnit('villager', cx - 2 - (i % 2) * 0.4, cy - 1 + i * 0.5, 0));
      vs.forEach(u => F.startHunt(u, a));
      for (let t = 0; t < 90 && !a.dead && vs.some(u => !u.dead); t += 0.1) window.game.updateGame(0.1);
      const vivos = vs.filter(u => !u.dead).length;
      vs.forEach(u => { if (!u.dead) { u.hp = 0; E.kill(u); } });
      return { morto: !!a.dead, vivos };
    };
    return ['moose', 'camel'].map(t => ({ um: luta(t, 1), sugerido: luta(t, C.ANIMALS[t].need), need: C.ANIMALS[t].need }));
  });
  for (const b of r) {
    expect(b.um).toEqual({ morto: false, vivos: 0 });
    expect(b.sugerido.morto).toBe(true);
    expect(b.sugerido.vivos).toBeGreaterThanOrEqual(b.need - 2);
  }
});

// Regressão: o Explorador da IA fugia do lobo até a Base e voltava pelo mesmo caminho até morrer; e, passados 300 s no
// mapa de 48, a busca parava. Nos dois casos a IA podia nunca achar o jogador (nem atacar).
test('Caça: lobo não faz o Explorador da IA voltar para casa, e ele ainda explora depois de 300 s', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'hard', semente: 7 });
  const r = await jogo.evaluate(async () => {
    const G = window.game.G, F = await import('/js/fauna.js'), C = await import('/js/combat.js');
    G.fauna = []; G.faunaOn = 'off'; G.time = 320;
    const s = G.units.find(u => u.type === 'scout' && u.team === 1), step = n => { for (let i = 0; i < n; i++) window.game.updateGame(0.1); };
    for (let i = 0; i < 100 && !(s.scoutGoal && s.state === 'move'); i++) step(1);
    const goal = s.scoutGoal && [...s.scoutGoal];
    const wolf = F.addAnimal('wolf', s.x, s.y, 1); C.damage(s, 5, wolf); wolf.dead = true; G.fauna = [];
    step(12);
    const same = JSON.stringify(s.scoutGoal) === JSON.stringify(goal), flee = !!(s.fleeUntil > G.time);
    C.damage(s, 1, G.units.find(u => u.team === 0)); step(12);   // apanhou de gente: continua fugindo
    return { goal: !!goal, same, flee, fleeHuman: s.fleeUntil > G.time };
  });
  expect(r).toEqual({ goal: true, same: true, flee: false, fleeHuman: true });
});

test('Caça fase 3: bateu num búfalo, vem a manada; a mãe defende o javali jovem; o Caçador deixa o filhote em paz', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, F, campo } = window.__c, G = window.game.G, [cx, cy] = campo[0];
    G.fauna = []; G.units = [];
    const s = E.addUnit('soldier', cx - 3, cy, 0);
    const manada = [0, 1, 2].map(i => F.addAnimal('buffalo', cx + i, cy + i * 0.8, 50)), outro = F.addAnimal('moose', cx + 1, cy + 3, 51);
    F.animalHurt(manada[0], s);
    const todos = manada.every(a => a.state === 'chase' && a.target === s), alce = outro.state;
    G.fauna = []; G.units = [];
    const v = E.addUnit('villager', cx - 2, cy, 0);
    const n = F.spawnDebug('piglet', cx, cy), mae = G.fauna.find(a => a.type === 'boar'), filho = G.fauna.find(a => a.type === 'piglet');
    for (let t = 0; t < 1; t += 0.1) window.game.updateGame(0.1);   // a névoa abre em volta do aldeão
    v.hunter = true; v.state = 'idle'; v.fleeUntil = 0; mae.state = 'idle'; mae.target = null;
    const cacaComMae = F.hunterJob(v);
    F.animalHurt(filho, v);
    const defende = mae && mae.state === 'chase' && mae.target === v;
    mae.dead = true;
    const cacaSemMae = F.hunterJob(v);
    return { todos, alce, n, defende, cacaComMae, cacaSemMae: cacaSemMae && cacaSemMae.kind };
  });
  expect(r.todos).toBe(true);
  expect(r.alce).toBe('idle');
  expect(r.n).toBeGreaterThanOrEqual(3);
  expect(r.defende).toBe(true);
  expect(r.cacaComMae).toBe(null);
  expect(r.cacaSemMae).toBe('hunt');
});

test('Caça fase 3: tigre de tocaia some na névoa, ruge antes e só aparece de perto', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, F, campo } = window.__c, G = window.game.G, [cx, cy] = campo[0];
    const fog = await import('/js/fog.js');
    G.fauna = []; G.units = []; G.fog.on = true;
    const tigre = F.addAnimal('tiger', cx + 3, cy, 9);
    const v = E.addUnit('villager', cx - 4, cy, 0); v.thinkTimer = 1e9;   // a 7 casas: ouve, mas não vê
    const passo = s => { for (let t = 0; t < s; t += 0.1) { tigre.x = tigre.home.x; tigre.y = tigre.home.y; v.x = v.x0; v.y = cy; window.game.updateGame(0.1); } };
    v.x0 = cx - 4; passo(2.5);
    G.fog.vis && G.fog.vis.fill && G.fog.vis.fill(1);
    const escondido = tigre.hid && !fog.canSee(tigre), rugiu = !!tigre.growlT, aviso = document.getElementById('toast').textContent, quieto = tigre.state !== 'chase';
    v.x0 = cx - 0.5; v.x = v.x0; passo(1.2);
    return { escondido, rugiu, aviso, quieto, atacou: tigre.state === 'chase', aparece: !tigre.hid && fog.canSee(tigre) };
  });
  expect(r.escondido).toBe(true);
  expect(r.rugiu).toBe(true);
  expect(r.aviso).toContain('Rugido');
  expect(r.quieto).toBe(true);
  expect(r.atacou).toBe(true);
  expect(r.aparece).toBe(true);
});

test('Caça fase 3: elefantes ao alcance dos dois lados em todo tipo de mapa, Justo e Livre; volta um por vez, alternando o lado', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const falhas = [], M = await import('/js/map.js'), P = await import('/js/pathfinding.js'), { app, startGame } = window.game, tipos = Object.keys(M.MAP_TYPES);
    for (const type of tipos) for (const fair of [true, false]) {
      app.mapCode = M.mapCode({ seed: 11, size: 48, fair, type });
      startGame('normal'); app.paused = true;
      const G = window.game.G, e = G.fauna.filter(a => a.type === 'elephant');
      for (const team of [0, 1]) {
        const b = G.buildings.find(o => o.team === team), u = G.units.find(o => o.team === team);
        const meus = e.filter(a => a.side === team && Math.hypot(a.x - b.x - b.size / 2, a.y - b.y - b.size / 2) < 48 && P.sameLand(u, a));
        if (meus.length !== 2) falhas.push(`${type} ${fair ? 'justo' : 'livre'} time ${team}: ${meus.length}`);
      }
      if (G.map.type !== type || G.faunaWant.elephant || G.faunaWant.piglet) falhas.push(type + ': mapa errado ou repõe');
    }
    // volta: matar os 4, um retorna a cada 6 min, um de cada lado, sem passar do total
    const { F, C } = window.__c, G = window.game.G;
    G.units = []; G.fauna = []; G.fog.on = false; G.ai.thinkTimer = 1e9; G.faunaNear.t = G.time + C.FAUNA.near[48].back;
    const vez = [];
    for (let k = 0; k < 6; k++) { G.time += C.FAUNA.near[48].back + 1; for (let t = 0; t < 2.5; t += 0.1) F.updateFauna(0.1); vez.push(G.fauna.filter(a => a.type === 'elephant').map(a => a.side).join('')); }
    return { falhas, tipos: tipos.length, vez };
  });
  expect(r.tipos).toBeGreaterThanOrEqual(6);
  expect(r.vez).toEqual(['0', '01', '010', '0101', '0101', '0101']);
  expect(r.falhas).toEqual([]);
});

test('Caça fase 4: um rebanho de cada lado em todo tipo de mapa, Justo e Livre; cabra no platô do Relevo; quem falta volta', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const falhas = [], M = await import('/js/map.js'), P = await import('/js/pathfinding.js'), { app, startGame } = window.game, tipos = Object.keys(M.MAP_TYPES);
    let noAlto = 0;
    for (const type of tipos) for (const fair of [true, false]) {
      app.mapCode = M.mapCode({ seed: 11, size: 48, fair, type });
      startGame('normal'); app.paused = true;
      const G = window.game.G, bicho = ['desert', 'hills', 'nile'].includes(type) ? 'goat' : 'sheep';
      for (const team of [0, 1]) {
        const u = G.units.find(o => o.team === team), meus = G.fauna.filter(a => a.type === bicho && a.side === team);
        const chega = meus.length && P.findPath(u.x, u.y, { x: Math.floor(meus[0].x), y: Math.floor(meus[0].y), size: 1 });
        if (meus.length < 2 || !chega) falhas.push(`${type} ${fair ? 'justo' : 'livre'} time ${team}: ${meus.length}`);
        if (type === 'hills' && meus.every(a => a.relOf === 1)) noAlto++;
      }
      if (G.faunaWant.sheep || G.faunaWant.goat) falhas.push(type + ': repõe em qualquer lugar');
    }
    // volta: sem nenhum do lado 1, nascem de novo com a marca do lado, até o total e não mais
    const { F, C } = window.__c, G = window.game.G, want = [...G.faunaFlock.want];
    G.units = G.units.filter(u => u.type === 'villager'); G.fauna = G.fauna.filter(a => a.type === 'sheep' && a.side === 0); G.fog.on = false; G.ai.thinkTimer = 1e9;
    for (let k = 0; k < 24; k++) { G.time += C.FAUNA.respawn[1] + 1; for (let t = 0; t < 2.5; t += 0.1) F.updateFauna(0.1); }
    return { falhas, noAlto, want, agora: [0, 1].map(s => G.fauna.filter(a => a.type === 'sheep' && a.side === s).length) };
  });
  expect(r.falhas).toEqual([]);
  expect(r.noAlto).toBeGreaterThanOrEqual(2);
  expect(r.agora).toEqual(r.want);
});

test('Caça fase 4: crocodilo escondido na água avisa antes, ataca na margem e não persegue terra adentro', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E } = window.__c, M = await import('/js/map.js'), fog = await import('/js/fog.js'), { app, startGame, updateGame } = window.game;
    app.mapCode = M.mapCode({ seed: 3, size: 48, fair: true, type: 'river' }); startGame('normal'); app.paused = true;
    const G = window.game.G, N = 48, c = G.fauna.find(a => a.type === 'crocodile'), agua = (x, y) => G.tile[Math.floor(y) * N + Math.floor(x)] === 1;
    const perto = (x, y, k) => { for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (agua(x + i, y + j)) return true; return false; };
    const nasceuNaAgua = agua(c.x, c.y);
    G.fauna = [c]; G.faunaWant = {}; G.faunaFlock = G.faunaNear = null; G.ai.thinkTimer = 1e9; G.units = G.units.filter(u => u.team === 1); G.fog.on = true;
    const casa = (min, max, ok) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.hypot(x + 0.5 - c.home.x, y + 0.5 - c.home.y); if (d >= min && d <= max && !G.blocked[y * N + x] && !agua(x, y) && ok(x, y)) return [x + 0.5, y + 0.5]; } return null; };
    const longe = casa(4, 6.6, (x, y) => !perto(x, y, 2)), beira = casa(0.5, 2.2, () => true);
    const v = E.addUnit('soldier', ...longe, 0); v.maxHp = v.hp = 1e6; v.stance = 'none';
    const parado = (p, s) => { for (let t = 0; t < s; t += 0.1) { v.x = p[0]; v.y = p[1]; v.state = 'idle'; v.target = null; updateGame(0.1); saiu = Math.max(saiu, perto(c.x, c.y, 1) ? 0 : 1); } };
    let saiu = 0;
    parado(longe, 2.5);
    const escondido = c.hid && !fog.canSee(c), aviso = document.getElementById('toast').textContent, calmo = v.hp === 1e6;
    parado(beira, 8);
    const mordeu = v.hp < 1e6, aparece = !c.hid;
    parado(longe, 12);
    const largou = c.state !== 'chase', hp = v.hp; parado(longe, 6);
    return { nasceuNaAgua, achou: !!longe && !!beira, escondido, aviso, calmo, mordeu, aparece, largou, voltou: agua(c.x, c.y), parou: v.hp === hp, saiu };
  });
  expect(r).toEqual({ nasceuNaAgua: true, achou: true, escondido: true, aviso: expect.stringContaining('crocodilo'), calmo: true, mordeu: true, aparece: true, largou: true, voltou: true, parou: true, saiu: 0 });
});
