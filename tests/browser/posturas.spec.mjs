// Posturas do exército (Agressiva/Defensiva/Manter/Sem ataque) e alerta em marcha (v0.61.0)
import { test, expect, comecar, avancar } from './fixtures.mjs';

// Arena limpa 50×14 no meio do mapa; sem IA, sem outras unidades. Devolve o canto.
async function arena(jogo) {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await avancar(jogo, 1);
  await jogo.evaluate(async () => {
    const E = await import('/js/entities.js');
    const G = window.game.G, N = G.map.size, ox = Math.floor(N / 2) - 25, oy = Math.floor(N / 2) - 7;
    for (const r of [...G.resources]) if (r.x >= ox - 1 && r.x < ox + 51 && r.y >= oy - 1 && r.y < oy + 15) E.removeResource(r);
    for (const b of [...G.buildings]) if (b.x + b.size > ox - 1 && b.x < ox + 51 && b.y + b.size > oy - 1 && b.y < oy + 15) E.kill(b);
    for (let y = oy - 1; y < oy + 15; y++) for (let x = ox - 1; x < ox + 51; x++) { const i = y * N + x; G.tile[i] = 0; G.blocked[i] = 0; }
    G.tile = G.tile.slice();   // chão novo: refaz o que é calculado a partir dele (terra firme, água)
    G.units = []; G.fauna = []; G.ai.thinkTimer = 1e9; G.ai.thinkTimer0 = 1e9;
    window.__o = [ox, oy];
  });
}

// roda o jogo por "s" segundos e devolve o que a função "ler" medir a cada 0,1 s
const rodar = (jogo, s, src) => jogo.evaluate(async ({ s, src }) => {
  const f = (0, eval)(src), out = [];
  for (let t = 0; t < s; t += 0.1) { window.game.updateGame(0.1); out.push(f()); }
  return out;
}, { s, src });

test('Defensiva persegue pouco e volta ao posto; Agressiva persegue até o fim', async ({ jogo }) => {
  for (const post of ['def', 'agg']) {
    await arena(jogo);
    const r = await jogo.evaluate(async ({ post }) => {
      const E = await import('/js/entities.js'), MV = await import('/js/movement.js');
      const [ox, oy] = window.__o, G = window.game.G;
      const me = E.addUnit('soldier', ox + 5, oy + 7, 0); me.stance = post;
      const foe = E.addUnit('cavalry', ox + 9, oy + 7, 1); foe.stance = 'none'; foe.hp = foe.maxHp = 9999;
      window.__me = me; window.__foe = foe; window.__post = [me.x, me.y];
      MV.moveUnits([foe], ox + 48, oy + 7);   // o cavalo foge rápido
      return { ok: true };
    }, { post });
    const trace = await rodar(jogo, 60, `() => { const m = window.__me, p = window.__post; return [Math.hypot(m.x - p[0], m.y - p[1]), m.state]; }`);
    const max = Math.max(...trace.map(t => t[0])), fim = trace[trace.length - 1][0];
    if (post === 'def') { expect(max).toBeLessThan(10.5); expect(max).toBeGreaterThan(5); expect(fim).toBeLessThan(2); }
    else expect(max).toBeGreaterThan(14);
  }
});

test('Manter não sai do lugar; Sem ataque não revida', async ({ jogo }) => {
  await arena(jogo);
  await jogo.evaluate(async () => {
    const E = await import('/js/entities.js');
    const [ox, oy] = window.__o;
    const me = E.addUnit('soldier', ox + 5, oy + 7, 0); me.stance = 'hold';
    const foe = E.addUnit('archer', ox + 5, oy + 12, 1); foe.stance = 'none'; foe.hp = foe.maxHp = 9999;   // fora do alcance do corpo a corpo
    const me2 = E.addUnit('soldier', ox + 20, oy + 7, 0); me2.stance = 'none';
    const foe2 = E.addUnit('soldier', ox + 21, oy + 7, 1); foe2.stance = 'agg';
    window.__me = me; window.__me2 = me2; window.__foe = foe; window.__foe2 = foe2;
  });
  const t = await rodar(jogo, 10, `() => [window.__me.x, window.__me.y, window.__foe.hp, window.__foe2.hp]`);
  const [x, y, , ] = t[t.length - 1];
  const o = await jogo.evaluate(() => window.__o);
  expect(Math.hypot(x - (o[0] + 5), y - (o[1] + 7))).toBeLessThan(0.6);
  expect(t[t.length - 1][3]).toBe(t[0][3]);   // me2 (Sem ataque) não bateu em foe2
});

test('Alerta em marcha: luta o inimigo perto e retoma o destino; retirada ignora; Manter ignora', async ({ jogo }) => {
  for (const modo of ['luta', 'retirada', 'manter']) {
    await arena(jogo);
    const r = await jogo.evaluate(async ({ modo }) => {
      const E = await import('/js/entities.js'), MV = await import('/js/movement.js');
      const [ox, oy] = window.__o;
      const me = E.addUnit('soldier', ox + 3, oy + 7, 0); if (modo === 'manter') me.stance = 'hold';
      const foe = E.addUnit('soldier', ox + (modo === 'retirada' ? 6 : 15), oy + 8, 1); foe.stance = 'none'; foe.hp = foe.maxHp = 40;
      window.__me = me; window.__foe = foe;
      if (modo === 'retirada') { me.state = 'attack'; me.target = foe; me.lastHit = window.game.G.time; }
      MV.moveUnits([me], ox + 30, oy + 7);
    }, { modo });
    const trace = await rodar(jogo, 40, `() => [window.__me.x, window.__foe.hp, window.__me.state]`);
    const fim = trace[trace.length - 1];
    const o = await jogo.evaluate(() => window.__o);
    expect(fim[0]).toBeGreaterThan(o[0] + 28);            // chegou ao destino nos 3 casos
    if (modo === 'luta') expect(fim[1]).toBeLessThan(40);   // lutou no caminho
    else expect(fim[1]).toBe(40);                           // passou direto
  }
});

test('Tropa parada ataca prédio inimigo perto (Agressiva/Defensiva), não a muralha; Manter e Sem ataque não', async ({ jogo }) => {
  for (const [st, esperado] of [['def', true], ['agg', true], ['hold', false], ['none', false]]) {
    await arena(jogo);
    await jogo.evaluate(async ({ st }) => {
      const E = await import('/js/entities.js');
      const [ox, oy] = window.__o;
      const me = E.addUnit('soldier', ox + 10, oy + 7, 0); me.stance = st;
      window.__b = E.addBuilding('barracks', ox + 13, oy + 6, 1, 1);
      window.__w = E.addBuilding('wall', ox + 10, oy + 11, 1, 1);
      window.__me = me;
    }, { st });
    const t = await rodar(jogo, 15, `() => [window.__b.hp, window.__w.hp, window.__me.state]`);
    const f = t[t.length - 1];
    const bmax = await jogo.evaluate(() => window.__b.maxHp);
    expect(f[0] < bmax).toBe(esperado);
    expect(f[1]).toBe(await jogo.evaluate(() => window.__w.maxHp));   // muralha encostada: ninguém bate
  }
});

test('Tropa parada só mira o que está à vista (névoa)', async ({ jogo }) => {
  await arena(jogo);
  const r = await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), F = await import('/js/fog.js');
    const [ox, oy] = window.__o, G = window.game.G;
    G.fog.on = true;
    const me = E.addUnit('soldier', ox + 5, oy + 7, 0); me.stance = 'agg';
    const foe = E.addUnit('soldier', ox + 11.95, oy + 7, 1); foe.stance = 'none'; foe.hp = foe.maxHp = 9999;   // 6,95 casas: fora da visão (6,5; desde a v0.64.0 o Lanceiro vê além dos 6 em que reage)
    window.game.updateGame(0.1); F.updateFog && F.updateFog();
    const visto = window.game.G.fog.vis[Math.floor(foe.y) * G.map.size + Math.floor(foe.x)];
    for (let i = 0; i < 20; i++) window.game.updateGame(0.1);
    const parado = me.state === 'idle';
    foe.x = ox + 8.5; for (let i = 0; i < 12; i++) window.game.updateGame(0.1);
    return { visto, parado, reagiu: me.state === 'attack' };
  });
  expect(r.visto).toBe(0);
  expect(r.parado).toBe(true);
  expect(r.reagiu).toBe(true);
});

test('Ataque por ordem sua: o alvo cai e quem estava atrás segue até lá; Manter fica', async ({ jogo }) => {
  await arena(jogo);
  await jogo.evaluate(async () => {
    const E = await import('/js/entities.js'), C = await import('/js/combat.js'), MV = await import('/js/movement.js');
    const [ox, oy] = window.__o;
    const front = E.addUnit('soldier', ox + 31, oy + 7, 0), back = E.addUnit('soldier', ox + 4, oy + 7, 0), hold = E.addUnit('soldier', ox + 4, oy + 10, 0);
    hold.stance = 'hold';
    const foe = E.addUnit('soldier', ox + 32, oy + 7, 1), next = E.addUnit('soldier', ox + 34, oy + 9, 1);
    foe.stance = next.stance = 'none'; foe.hp = 5; next.hp = next.maxHp = 400;
    for (const u of [front, back, hold]) { MV.ordered(u); u.state = 'attack'; u.target = foe; u.path = null; u.repathTimer = 0; }
    window.__u = { back, hold, next };
  });
  await rodar(jogo, 30, `() => 0`);
  const r = await jogo.evaluate(() => { const { back, hold, next } = window.__u; return { back: Math.hypot(back.x - next.x, back.y - next.y), hurt: next.hp < 400, hold: hold.x - window.__o[0], holdState: hold.state }; });
  expect(r.back).toBeLessThan(3);
  expect(r.hurt).toBe(true);
  expect(r.hold).toBeLessThan(20);
  expect(r.holdState).toBe('idle');
});
