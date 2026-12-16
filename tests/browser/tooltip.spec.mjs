// Dica própria: title nativo some (vira data-tip), a dica aparece no mouse e no toque longo, sem sair da tela.
import { test, expect, comecar } from './fixtures.mjs';

test('title vira data-tip e a dica própria aparece dentro da tela', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 3 });
  const r = await jogo.evaluate(async () => {
    const b = document.getElementById('btnArmy');
    await new Promise(r => setTimeout(r, 50));
    return { title: b.getAttribute('title'), tip: b.dataset.tip, nativos: document.querySelectorAll('[title]').length };
  });
  expect(r.title).toBeNull();
  expect(r.tip).toBeTruthy();
  expect(r.nativos).toBe(0);
  await jogo.hover('#btnArmy');
  await jogo.waitForSelector('#tip.on');
  const box = await jogo.evaluate(() => { const r = document.getElementById('tip').getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: innerWidth, h: innerHeight }; });
  expect(box.l).toBeGreaterThanOrEqual(0); expect(box.t).toBeGreaterThanOrEqual(0);
  expect(box.r).toBeLessThanOrEqual(box.w); expect(box.b).toBeLessThanOrEqual(box.h);
  expect(await jogo.textContent('#tip')).toBe(r.tip);
  await jogo.mouse.move(5, 300);
  await jogo.waitForSelector('#tip:not(.on)');
});

test('botão criado depois também troca o title (menu de construção)', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 3 });
  const n = await jogo.evaluate(async () => {
    const { G } = window.game, U = await import('/js/ui.js');
    G.selection = G.units.filter(u => u.team === 0 && u.type === 'villager').slice(0, 1); U.refreshActions(); U.updateUI();
    await new Promise(r => setTimeout(r, 50));
    return { tips: document.querySelectorAll('#actions [data-tip]').length, nativos: document.querySelectorAll('[title]').length };
  });
  expect(n.tips).toBeGreaterThan(3);
  expect(n.nativos).toBe(0);
});

test('toque longo mostra a dica e não aciona o botão; toque curto aciona', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 3 });
  const r = await jogo.evaluate(async () => {
    const b = document.getElementById('btnArmy'); let cliques = 0;
    b.addEventListener('click', () => cliques++);
    const ev = (t, type) => t.dispatchEvent(new PointerEvent(type, { pointerType: 'touch', bubbles: true, clientX: 50, clientY: 50 }));
    ev(b, 'pointerdown'); await new Promise(r => setTimeout(r, 650));
    const on = document.getElementById('tip').classList.contains('on');
    ev(b, 'pointerup'); b.click();
    const longo = cliques;
    ev(b, 'pointerdown'); ev(b, 'pointerup'); b.click();
    return { on, longo, curto: cliques };
  });
  expect(r.on).toBe(true);
  expect(r.longo).toBe(0);
  expect(r.curto).toBe(1);
});

test('menu de construção: toda construção tem frase na dica e botão sem rótulo repetido na aba', async ({ jogo }) => {
  await comecar(jogo, { nivel: 'normal', semente: 3 });
  const r = await jogo.evaluate(async () => {
    const C = await import('/js/config.js');
    const out = [];
    for (const [k, t] of Object.entries(C.BUILD_TABS)) {
      const rot = t.items.map(i => C.BUILDINGS[i].short || C.BUILDINGS[i].name);
      if (new Set(rot).size !== rot.length) out.push('rótulo repetido em ' + k);
      for (const i of t.items) if (!C.BUILD_TIPS[i]) out.push('sem frase: ' + i);
    }
    return { out, poco: C.BUILDINGS.deepmine.name };
  });
  expect(r.out).toEqual([]);
  expect(r.poco).toBe('Poço de ouro');
});
