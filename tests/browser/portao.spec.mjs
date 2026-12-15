// Tropa atravessando muralha com portão entre duas torres (v0.60.1)
import { test, expect, comecar, avancar } from './fixtures.mjs';

// limpa um retângulo 22×15 no meio do mapa (água, árvores, jazidas) e devolve o canto
const LIMPAR = `() => {
  const G = window.game.G, N = G.map.size, ox = Math.floor(N / 2) - 11, oy = Math.floor(N / 2) - 7;
  return [ox, oy];
}`;

// Bug (v0.60.0): unidade colada na muralha com a vaga do outro lado desliza para sempre e nunca
// calcula o desvio pelo portão. Monta: muralha em x = ox+10, de oy..oy+h-1; portão (largura 1 ou 3) no meio; torre em cada lado do portão
async function cena(jogo, largo, formacao) {
  await comecar(jogo, { nivel: 'normal', semente: 5 });
  await avancar(jogo, 1);
  return jogo.evaluate(async ({ ACHAR, largo, formacao }) => {
    const LIMPAR = ACHAR;
    const E = await import('/js/entities.js'), M = await import('/js/movement.js'), CMD = await import('/js/commands.js');
    const G = window.game.G;
    const [ox, oy] = (0, eval)(LIMPAR)();
    for (const r of [...G.resources]) if (r.x >= ox && r.x < ox + 22 && r.y >= oy && r.y < oy + 15) E.removeResource(r);
    for (let y = oy; y < oy + 15; y++) for (let x = ox; x < ox + 22; x++) { const i = y * G.map.size + x; G.tile[i] = 0; G.blocked[i] = 0; }
    const X = ox + 11, mid = oy + 7, half = largo ? 1 : 0;
    for (let y = oy; y < oy + 15; y++) {
      const dentro = Math.abs(y - mid) <= half;
      const lado = Math.abs(y - mid) === half + 1;
      E.addBuilding(dentro ? 'stonegate' : lado ? 'tower' : 'wall', X, y, 0, 1);
    }
    for (const b of G.buildings) if (b.gate) b.dir = 1;
    G.units = G.units.filter(u => u.team === 0 || u.dead); G.ai.thinkTimer = 1e9;
    window.__cena = { ox, oy, X, mid };
    const ids = [];
    for (let i = 0; i < 12; i++) ids.push(E.addUnit('soldier', ox + 3 + (i % 3), oy + 4 + Math.floor(i / 3) * 2, 0));
    window.__ids = ids.map(u => u.id);
    return { ox, oy, X, mid };
  }, { ACHAR: LIMPAR, largo, formacao });
}

async function atravessar(jogo, c, sentido) {
  return jogo.evaluate(async ({ c, sentido }) => {
    const G = window.game.G, MV = await import('/js/movement.js');
    const us = G.units.filter(u => window.__ids.includes(u.id));
        const tx = sentido > 0 ? c.X + 6 : c.ox + 3, ty = c.mid;
    MV.moveUnits(us, tx, ty, window.__form || 'rect');
    let t = 0, done = -1;
    for (; t < 60; t += 0.1) {
      window.game.updateGame(0.1);
      const ok = us.filter(u => sentido > 0 ? u.x > c.X + 2 : u.x < c.X - 2).length;
      if (ok === us.length) { done = t; break; }
    }
    return { done, restam: us.filter(u => sentido > 0 ? u.x <= c.X + 2 : u.x >= c.X - 2).map(u => [+u.x.toFixed(1), +u.y.toFixed(1), u.state]) };
  }, { c, sentido });
}

for (const largo of [false, true]) {
  test(`tropa atravessa portão ${largo ? 'largo' : 'simples'} entre torres nos dois sentidos`, async ({ jogo }) => {
    const c = await cena(jogo, largo);
    const ida = await atravessar(jogo, c, 1);
    const volta = await atravessar(jogo, c, -1);
    console.log(`portão ${largo ? 'largo' : 'simples'}: ida ${ida.done.toFixed(1)} s, volta ${volta.done.toFixed(1)} s`);
    // 12 soldados andam ~12 casas em ~15 s; antes do conserto ficavam presos 35–50 s (ou para sempre)
    expect(ida.done).toBeGreaterThan(0);
    expect(ida.done).toBeLessThan(25);
    expect(volta.done).toBeGreaterThan(0);
    expect(volta.done).toBeLessThan(25);
  });
}
