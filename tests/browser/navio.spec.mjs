// Galé (navio de guerra), melhorias na Doca, IA naval e o mapa Litoral.
import { test, expect, comecar } from './fixtures.mjs';

// Mapa Litoral de 48, sem IA, com uma Doca de cada lado na MESMA água; helpers em window.__n
async function montar(jogo, { semente = 'P-J-T-1', nivel = 'normal' } = {}) {
  await comecar(jogo, { nivel, semente });
  return jogo.evaluate(async () => {
    const [E, B, P, C, V, X] = await Promise.all(['entities', 'buildings', 'pesca', 'config', 'navio', 'commands'].map(m => import(`/js/${m}.js`)));
    const G = window.game.G, N = G.map.size;
    G.age = [4, 4]; G.fog.seen.fill(1); G.fog.on = false; G.units = G.units.filter(u => u.team !== 1); G.ai.thinkTimer = 1e9; G.aiVis.fill(1);
    const w = P.waterBodies(), mar = w.list.filter(b => b.ok).sort((a, b) => b.size - a.size)[0];
    const casas = mar.tiles.map(i => [i % N, Math.floor(i / N)]).filter(([x, y]) => P.freeWater(x, y) && w.dist[y * N + x] >= 3);
    // duas casas de água funda a uma distância pedida
    const par = d => { for (const a of casas) for (const b of casas) if (Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1]) - d) < 0.6) return [a, b]; };
    const galé = (c, t) => E.addUnit('galley', c[0] + 0.5, c[1] + 0.5, t);
    const passa = s => { for (let i = 0; i < s * 10; i++) window.game.updateGame(0.1); };
    const naAgua = u => G.tile[Math.floor(u.y) * N + Math.floor(u.x)] === 1;
    window.__n = { E, B, P, C, V, X, w, mar, casas, par, galé, passa, naAgua, N };
    return { casas: casas.length };
  });
}

test('Doca pronta mostra os botões de treinar Barco e Galé e as melhorias', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, B, passa } = window.__n, G = window.game.G, ui = await import('/js/ui.js');
    let d = null;
    for (let y = 0; y < 45 && !d; y++) for (let x = 0; x < 45; x++) if (B.placeProblem('dock', x, y, 0) === '') { d = E.addBuilding('dock', x, y, 0, 1); break; }
    G.res = { food: 5000, wood: 5000, gold: 5000, stone: 5000 };
    G.selection = [d]; ui.refreshActions(); ui.updateUI();
    const ids = [...document.querySelectorAll('#actions [data-id], #actions button')].map(b => b.dataset.id || b.id || b.dataset.action || '').join(' ');
    const texto = document.getElementById('actions').innerText;
    const barco = B.queueUnit(d, 'galley'); passa(25);
    const g = G.units.find(u => u.type === 'galley');
    // melhoria: vale também para a que já existe
    g.hp -= 30; g.lastHit = G.time + 999; const antes = [g.hp, g.maxHp];
    B.startCity(d, 'wargalley'); passa(50);
    return { texto, ids, barco, antes, depois: [g.hp, g.maxHp], nova: E.addUnit('galley', g.x, g.y, 0).maxHp, madeira: G.res.wood };
  });
  expect(r.texto).toMatch(/Barco/); expect(r.texto).toMatch(/Galé/); expect(r.texto).toMatch(/Redes/);
  expect(r.antes).toEqual([80, 110]); expect(r.depois).toEqual([140, 170]); expect(r.nova).toBe(170);
});

test('Galé navega em grupo sem sair da água nem se sobrepor, e chega', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { V, casas, galé, passa, naAgua } = window.__n;
    // 10 galés juntas numa ponta do mar, destino na outra
    const a = casas[0], z = [...casas].sort((p, q) => Math.hypot(q[0] - a[0], q[1] - a[1]) - Math.hypot(p[0] - a[0], p[1] - a[1]))[0];
    const inicio = [...casas].sort((p, q) => Math.hypot(p[0] - a[0], p[1] - a[1]) - Math.hypot(q[0] - a[0], q[1] - a[1])).slice(0, 10);
    const g = inicio.map(c => galé(c, 0));
    V.moveShips(g, z[0], z[1]);
    let fora = 0;
    for (let k = 0; k < 400; k++) { passa(0.1); if (g.some(u => !naAgua(u))) fora++; }
    let min = 9; for (const u of g) for (const v of g) if (u !== v) min = Math.min(min, Math.hypot(u.x - v.x, u.y - v.y));
    return { dist0: Math.hypot(z[0] - a[0], z[1] - a[1]), fora, min, longe: Math.max(...g.map(u => Math.hypot(u.x - z[0], u.y - z[1]))), paradas: g.filter(u => u.state === 'idle').length };
  });
  expect(r.dist0).toBeGreaterThan(15);
  expect(r.fora).toBe(0);
  expect(r.min).toBeGreaterThan(1.2);
  expect(r.longe).toBeLessThan(10);
  expect(r.paradas).toBe(10);
});

test('Galé caça Galé e Barco de pesca; em Manter não sai do lugar; em Sem ataque não atira', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, par, galé, passa } = window.__n, G = window.game.G, out = {};
    const limpa = () => { G.units = G.units.filter(u => !['galley', 'fishboat'].includes(u.type)); };
    const [a, b] = par(5.6);
    let g = galé(a, 0), p = E.addUnit('fishboat', b[0] + 0.5, b[1] + 0.5, 1); p.manual = true;
    passa(30); out.pesca = p.dead === true; limpa();
    g = galé(a, 0); g.stance = 'hold'; p = E.addUnit('fishboat', b[0] + 0.5, b[1] + 0.5, 1); p.manual = true;
    passa(10); out.manter = [p.hp === p.maxHp, Math.hypot(g.x - a[0] - 0.5, g.y - a[1] - 0.5) < 0.1]; limpa();
    const [c, d] = par(3);
    g = galé(c, 0); g.stance = 'none'; p = E.addUnit('fishboat', d[0] + 0.5, d[1] + 0.5, 1); p.manual = true;
    passa(10); out.sem = p.hp === p.maxHp; limpa();
    const x = galé(c, 0), y = galé(d, 1); passa(40); out.duelo = [x, y].filter(u => u.dead).length >= 1;
    return out;
  });
  expect(r).toEqual({ pesca: true, manter: [true, true], sem: true, duelo: true });
});

test('Galé atira em tropa na margem; Lanceiro não trava mirando nela e Arqueiro revida', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, w, mar, galé, passa, P, N } = window.__n, G = window.game.G;
    // casa de água a 3–4 casas de uma casa de terra livre
    let agua, terra;
    for (const i of mar.tiles) { const x = i % N, y = Math.floor(i / N); if (w.dist[i] !== 3 || !P.freeWater(x, y)) continue;
      for (let j = y - 3; j <= y + 3 && !terra; j++) for (let k = x - 3; k <= x + 3; k++) if (k > 1 && j > 1 && k < N - 2 && j < N - 2 && !G.blocked[j * N + k] && !G.objectAt[j * N + k]) { agua = [x, y]; terra = [k, j]; break; }
      if (terra) break; }
    const g = galé(agua, 0), l = E.addUnit('soldier', terra[0] + 0.5, terra[1] + 0.5, 1);
    passa(4); const lanceiro = { hp: l.hp, max: l.maxHp, estado: l.state, alvo: !!l.target };
    G.units = G.units.filter(u => u !== l); g.target = null; g.state = 'idle';
    const arq = E.addUnit('archer', terra[0] + 0.5, terra[1] + 0.5, 1); g.hp = g.maxHp; g.stance = 'none';
    passa(8);
    return { lanceiro, gale: g.hp < g.maxHp };
  });
  expect(r.lanceiro.hp).toBeLessThan(r.lanceiro.max);
  expect(r.lanceiro.alvo).toBe(false);
  expect(r.gale).toBe(true);
});

test('Galé parada na própria Doca se conserta fora de combate; longe dela, não', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(() => {
    const { E, B, V, P, galé, casas, passa } = window.__n, G = window.game.G;
    let d = null;
    for (let y = 0; y < 45 && !d; y++) for (let x = 0; x < 45; x++) if (B.placeProblem('dock', x, y, 0) === '') { d = E.addBuilding('dock', x, y, 0, 1); break; }
    const l = P.launchTile(d), longe = casas.filter(c => Math.hypot(c[0] - d.x, c[1] - d.y) > 10 && P.waterBodies().label[c[1] * 48 + c[0]] === P.waterBodies().label[l[1] * 48 + l[0]])[0];
    const g = galé(longe, 0); g.hp = 20; passa(10); const la = g.hp;
    V.shipsToDock([g], d); passa(60);
    return { la, hp: g.hp, max: g.maxHp };
  });
  expect(r.la).toBe(20);
  expect(r.hp).toBe(r.max);
});

test('IA no Litoral: faz Doca, pesca e, depois de ver sua Doca, faz Galés; sem água grande perto, nada disso', async ({ jogo }) => {
  test.setTimeout(120000);
  const joga = async (semente) => {
    await comecar(jogo, { nivel: 'hard', semente });
    return jogo.evaluate(async () => {
      const G = window.game.G, r = {};
      G.units = G.units.filter(u => u.team !== 0 || u.type === 'villager');
      const N = await import('/js/ia-naval.js'), B = await import('/js/buildings.js'), E = await import('/js/entities.js'), P = await import('/js/pesca.js');
      G.buildings.find(b => b.team === 0).hp = G.buildings.find(b => b.team === 0).maxHp = 1e7;
      const conta = t => G.units.filter(u => u.team === 1 && u.type === t).length;
      for (let i = 0; i < 9000; i++) window.game.updateGame(0.1);
      const d = G.buildings.find(b => b.team === 1 && b.type === 'dock');
      r.doca = !!d; r.barcos = conta('fishboat'); r.antes = conta('galley');
      if (d) {   // sua Doca na mesma água, vista por ela
        const agua = N.waterOf(d), dist = [];
        for (let y = 0; y < 45; y++) for (let x = 0; x < 45; x++) if (B.placeProblem('dock', x, y, 0, true) === '' && N.waterOf({ x, y, size: 3 }) === agua) dist.push([x, y]);
        const [x, y] = dist[0]; E.addBuilding('dock', x, y, 0, 1); G.aiSeen.fill(1);
        let max = 0;
        for (let i = 0; i < 3000; i++) { window.game.updateGame(0.1); max = Math.max(max, conta('galley')); }
        r.depois = max;
      }
      return r;
    });
  };
  const mar = await joga('P-L-T-1');
  expect(mar.doca).toBe(true); expect(mar.barcos).toBeGreaterThanOrEqual(1); expect(mar.depois).toBeGreaterThanOrEqual(2);
  const lagos = await joga('P-J-6');   // lagos pequenos ou longe da Base dela
  expect(lagos.doca).toBe(false); expect(lagos.barcos).toBe(0);
});

test('Navio de cerco: mira prédio primeiro, não persegue, canhão vale para os que existem e Galé vence', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, B, V, P, w, casas, par, galé, passa, N } = window.__n, G = window.game.G, out = {}, S = await import('/js/state.js'), K = await import('/js/combat.js');
    const limpa = () => { G.units = G.units.filter(u => !['galley', 'siegeship', 'fishboat'].includes(u.type)); };
    const cerco = (c, t) => E.addUnit('siegeship', c[0] + 0.5, c[1] + 0.5, t);
    // Doca inimiga e um navio a 5–6,5 casas dela
    let d, c;
    for (let y = 0; y < 45 && !c; y++) for (let x = 0; x < 45 && !c; x++) if (B.placeProblem('dock', x, y, 0) === '') { c = casas.find(k => { const q = Math.hypot(k[0] - x - 1, k[1] - y - 1); return q > 5 && q < 7; }); if (c) d = E.addBuilding('dock', x, y, 1, 1); }
    let s = cerco(c, 0); const x0 = s.x, y0 = s.y, antes = d.hp;
    const isca = galé(casas.filter(k => Math.hypot(k[0] - c[0], k[1] - c[1]) > 3).sort((a, b) => Math.hypot(a[0] - c[0], a[1] - c[1]) - Math.hypot(b[0] - c[0], b[1] - c[1]))[0], 1); isca.stance = 'none';
    passa(2); out.primeiro = s.target === d; passa(4);
    out.dano = antes - d.hp; out.parado = Math.hypot(s.x - x0, s.y - y0) < 1; out.emNavio = K.attackOf(s, isca);
    G.buildings = G.buildings.filter(b => b !== d); limpa();
    // alvo fora do alcance: fica parado
    const [a, b] = par(9); s = cerco(a, 0); const p = E.addUnit('fishboat', b[0] + 0.5, b[1] + 0.5, 1); p.manual = true; passa(6);
    out.quieto = s.state === 'idle' && p.hp === p.maxHp; limpa();
    // Era V: canhão, também no que já existe
    let doca = null;
    for (let y = 0; y < 45 && !doca; y++) for (let x = 0; x < 45; x++) if (B.placeProblem('dock', x, y, 0) === '') { doca = E.addBuilding('dock', x, y, 0, 1); break; }
    G.res = { food: 5000, wood: 5000, gold: 5000, stone: 5000 }; s = cerco(a, 0); s.hp -= 50; s.lastHit = G.time + 999;
    out.cedo = B.startCity(doca, 'cannonship'); G.age[0] = 5; B.startCity(doca, 'cannonship'); passa(75);
    out.canhao = [s.hp, s.maxHp, K.rangeOf(s), B.nameOf(s)];
    out.fila = B.queueUnit(doca, 'siegeship'); limpa(); G.cityTech[0] = {};
    // 1 Galé básica contra 1 Catapulta naval
    const [m, n] = par(6); const cat = cerco(m, 0), g = galé(n, 1); V.attackWithShips([g], cat); passa(60);
    out.duelo = [cat.dead === true, g.dead === true];
    return out;
  });
  expect(r.primeiro).toBe(true); expect(r.dano).toBeGreaterThanOrEqual(100); expect(r.parado).toBe(true); expect(r.emNavio).toBe(10);
  expect(r.quieto).toBe(true);
  expect(r.cedo).toBeFalsy(); expect(r.canhao).toEqual([170, 220, 8, 'Navio-canhão']); expect(r.fila).toBeTruthy();
  expect(r.duelo).toEqual([true, false]);
});

test('IA Difícil na Era IV: com prédio seu ao alcance da água, leva navio de cerco e acerta', async ({ jogo }) => {
  test.setTimeout(120000);
  await comecar(jogo, { nivel: 'hard', semente: 'P-J-T-1' });
  const r = await jogo.evaluate(async () => {
    const G = window.game.G, [N, B, E, S] = await Promise.all(['ia-naval', 'buildings', 'entities', 'state'].map(m => import(`/js/${m}.js`)));
    G.units = G.units.filter(u => u.team !== 0 || u.type === 'villager');
    const base = G.buildings.find(b => b.team === 0); base.hp = base.maxHp = 1e7;
    const livres = (t, agua) => { const o = []; for (let y = 0; y < 45; y++) for (let x = 0; x < 45; x++) if (B.placeProblem('dock', x, y, t, true) === '' && (agua === undefined || N.waterOf({ x, y, size: 3 }) === agua)) o.push([x, y]); return o; };
    G.fog.seen.fill(1); G.aiSeen.fill(1); G.age = [4, 4];
    const kd = G.buildings.find(b => b.team === 1), l1 = livres(1).sort((a, b) => Math.hypot(a[0] - kd.x, a[1] - kd.y) - Math.hypot(b[0] - kd.x, b[1] - kd.y))[0];
    const dela = E.addBuilding('dock', ...l1, 1, 1), agua = N.waterOf(dela);
    const l0 = livres(0, agua).sort((a, b) => Math.hypot(a[0] - base.x, a[1] - base.y) - Math.hypot(b[0] - base.x, b[1] - base.y))[0], minha = E.addBuilding('dock', ...l0, 0, 1);
    minha.hp = minha.maxHp = 1e6; let max = 0, tiro = false;
    for (let i = 0; i < 6000 && !tiro; i++) { if (i % 50 === 0) for (const k of ['food', 'wood', 'gold', 'stone']) S.aiOf(1).res[k] = 3000; window.game.updateGame(0.1); const s = G.units.filter(u => u.team === 1 && u.type === 'siegeship'); max = Math.max(max, s.length); tiro = s.some(u => u.target === minha && u.lastStrike > 0); }
    return { max, tiro, t: Math.round(G.time) };
  });
  expect(r.max).toBeGreaterThanOrEqual(1); expect(r.max).toBeLessThanOrEqual(2);
  expect(r.tiro).toBe(true);
});

test('Navio de fogo: só barco e Doca, chega perto, e a pesquisa vale para os que existem', async ({ jogo }) => {
  await montar(jogo);
  const r = await jogo.evaluate(async () => {
    const { E, B, V, C, casas, par, galé, passa } = window.__n, G = window.game.G, out = {}, K = await import('/js/combat.js'), ui = await import('/js/ui.js');
    G.civ = ['egypt', 'egypt'];   // o Navio de fogo saiu da França; a regra dele é a mesma no Egito
    const limpa = () => { G.units = G.units.filter(u => !['galley', 'fireship', 'fishboat', 'soldier'].includes(u.type)); G.effects = []; };
    const fogo = (c, t) => E.addUnit('fireship', c[0] + 0.5, c[1] + 0.5, t);
    let lote = null;
    for (let y = 0; y < 45 && !lote; y++) for (let x = 0; x < 45; x++) if (B.placeProblem('dock', x, y, 0) === '') { lote = [x, y]; break; }
    const perto = casas.find(k => { const q = Math.hypot(k[0] - lote[0] - 1, k[1] - lote[1] - 1); return q > 3 && q < 6; });
    // casa e soldado inimigos ao lado: ignora, mesmo mandado; a Doca, queima
    let casa = E.addBuilding('store', ...lote, 1, 1), f = fogo(perto, 0);
    const s = E.addUnit('soldier', f.x + 1, f.y, 1); s.stance = 'none';
    passa(3); out.ignora = f.state; V.attackWithShips([f], casa); V.attackWithShips([f], s); passa(1);
    out.recusa = [f.state, casa.hp === casa.maxHp, s.hp === s.maxHp];
    const antes = f.hp; V.shipHit(f, s); out.semRevide = f.state; f.hp = antes;
    E.kill(casa); limpa();
    const d = E.addBuilding('dock', ...lote, 1, 1); f = fogo(perto, 0); V.attackWithShips([f], d);
    let chama = false; for (let i = 0; i < 120; i++) { passa(0.1); chama ||= G.effects.some(e => e.kind === 'flame' && e.from === 'eg_fireship'); }
    out.doca = [d.hp < d.maxHp, chama]; limpa(); d.team = 0;
    // sozinho, vai atrás da Galé que vê e ganha dela; em Manter posição espera
    const [a, b] = par(6); f = fogo(a, 0); let g = galé(b, 1); g.stance = 'hold'; passa(40);
    out.duelo = [g.dead === true, !f.dead, C.UNITS.galley.rng > K.rangeOf(f)]; limpa();
    f = fogo(a, 0); f.stance = 'hold'; const p = E.addUnit('fishboat', b[0] + 0.5, b[1] + 0.5, 1); p.manual = true; passa(5);
    out.manter = [f.state, p.hp === p.maxHp]; limpa();
    // botão na Doca, treino e pesquisa
    G.res = { food: 5000, wood: 5000, gold: 5000, stone: 5000 }; G.selection = [d]; ui.refreshActions(); ui.updateUI();
    out.texto = document.getElementById('actions').innerText;
    f = fogo(a, 0); f.hp -= 50; f.lastHit = G.time + 999; G.cityTech[0] = {};
    G.age[0] = 3; out.cedo = B.startCity(d, 'heavyfire'); G.age[0] = 4; B.startCity(d, 'heavyfire'); passa(52);
    out.pesado = [f.hp, f.maxHp, K.attackOf(f, null), B.nameOf(f)];
    G.age[0] = 2; out.eraII = B.queueUnit(d, 'fireship'); G.age[0] = 3; out.eraIII = B.queueUnit(d, 'fireship');
    return out;
  });
  expect(r.ignora).toBe('idle'); expect(r.recusa).toEqual(['idle', true, true]); expect(r.semRevide).toBe('idle');
  expect(r.doca).toEqual([true, true]);
  expect(r.duelo).toEqual([true, true, true]); expect(r.manter).toEqual(['idle', true]);
  expect(r.texto).toMatch(/Fogo/); expect(r.texto).toMatch(/Fogo II/);
  expect(r.cedo).toBeFalsy(); expect(r.pesado).toEqual([190, 240, 15, 'Navio de fogo']);   // no Egito o nome não muda com o nível
  expect(r.eraII).toBeFalsy(); expect(r.eraIII).toBeTruthy();
});

test('IA faz Navio de fogo contra a sua frota: Fácil nenhum, Normal até 1, Difícil até 2, sem passar do teto', async ({ jogo }) => {
  test.setTimeout(120000);
  const joga = async (nivel, galés) => {
    await comecar(jogo, { nivel, semente: 'P-J-T-1' });
    return jogo.evaluate(async galés => {
      const G = window.game.G, [N, B, E, S, P] = await Promise.all(['ia-naval', 'buildings', 'entities', 'state', 'pesca'].map(m => import(`/js/${m}.js`)));
      G.civ = ['egypt', 'egypt'];
      G.units = G.units.filter(u => u.team !== 0 || u.type === 'villager'); G.fog.seen.fill(1); G.aiSeen.fill(1); G.age = [3, 3];
      const base = G.buildings.find(b => b.team === 0); base.hp = base.maxHp = 1e7;
      const kd = G.buildings.find(b => b.team === 1), w = P.waterBodies(), n = G.map.size;
      let lote = null, bd = 1e9;
      for (let y = 0; y < 45; y++) for (let x = 0; x < 45; x++) { const q = Math.hypot(x - kd.x, y - kd.y); if (q < bd && B.placeProblem('dock', x, y, 1, true) === '') { bd = q; lote = [x, y]; } }
      const dela = E.addBuilding('dock', ...lote, 1, 1), agua = N.waterOf(dela); dela.hp = dela.maxHp = 1e6;
      // sua frota parada à vista da Doca dela, sem atirar e difícil de afundar
      const vagas = w.list[agua].tiles.map(i => [i % n, Math.floor(i / n)]).filter(([x, y]) => P.freeWater(x, y) && (x + y) % 2 === 0).sort((a, b) => Math.hypot(a[0] - lote[0], a[1] - lote[1]) - Math.hypot(b[0] - lote[0], b[1] - lote[1])).filter(([x, y]) => Math.hypot(x - lote[0], y - lote[1]) > 5);
      for (let i = 0; i < galés; i++) { const g = E.addUnit('galley', vagas[i][0] + 0.5, vagas[i][1] + 0.5, 0); g.stance = 'none'; g.hp = g.maxHp = 1e6; }
      if (S.aiOf(1).level === 'hard') for (const c of vagas.slice(galés, galés + 2)) E.addUnit('galley', c[0] + 0.5, c[1] + 0.5, 1).hp = 1e6;   // sem nenhuma Galé, ela dá o mar por perdido e não faz navio
      const vivos = t => G.units.filter(u => u.team === 1 && u.type === t).length; let fogo = 0, frota = 0;
      for (let i = 0; i < 2400; i++) { if (i % 50 === 0) for (const k of ['food', 'wood', 'gold', 'stone']) S.aiOf(1).res[k] = 3000; window.game.updateGame(0.1); fogo = Math.max(fogo, vivos('fireship')); frota = Math.max(frota, vivos('fireship') + vivos('galley')); }
      return { fogo, frota };
    }, galés);
  };
  expect(await joga('easy', 2)).toEqual({ fogo: 0, frota: 0 });
  expect(await joga('normal', 1)).toEqual({ fogo: 1, frota: 3 });
  const um = await joga('hard', 1); expect(um.fogo).toBe(0);
  const dois = await joga('hard', 2); expect(dois.fogo).toBe(2); expect(dois.frota).toBeLessThanOrEqual(6);
});

test('IA no Médio e no Grande: faz a Doca no mar mesmo longe da Base', async ({ jogo }) => {
  test.setTimeout(180000);
  const r = await jogo.evaluate(async () => {
    const { app, startGame, updateGame } = window.game, P = await import('/js/pesca.js'), out = [];
    for (const cod of ['M-J-C-11', 'G-J-C-11']) {
      app.mapCode = cod; startGame('hard'); app.paused = true;
      const G = window.game.G, meu = G.buildings.find(b => b.team === 0); meu.hp = meu.maxHp = 1e9;
      let d = null;
      for (let t = 0; t < 12000 && !d; t++) { updateGame(0.1); d = G.buildings.find(b => b.team === 1 && b.type === 'dock'); }
      const w = P.waterBodies(), N = G.map.size;
      let mar = false;
      if (d) for (let y = d.y - 1; y <= d.y + 3; y++) for (let x = d.x - 1; x <= d.x + 3; x++) { const l = w.label[y * N + x]; if (l >= 0 && w.list[l].sea) mar = true; }
      out.push({ cod, doca: !!d, mar });
    }
    return out;
  });
  expect(r).toEqual([{ cod: 'M-J-C-11', doca: true, mar: true }, { cod: 'G-J-C-11', doca: true, mar: true }]);
});
