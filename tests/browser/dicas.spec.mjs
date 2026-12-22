// Mini tutoriais na partida (js/dicas.js): uma vez na vida, uma de cada vez, desligáveis, e quietas nos modos de teste.
import { test, expect, comecar } from './fixtures.mjs';

// Anda o jogo e os mini tutoriais juntos (o laço real só desenha: app.paused = true nos testes)
async function andar(page, seg) {
  await page.evaluate(async s => { const D = await import('/js/dicas.js'); for (let t = 0; t < s; t += 0.1) { if (!window.game.G.over) window.game.updateGame(0.1); D.tickHints(0.1); } }, seg);
}
// Enche a população (4/5 no começo: mais um aldeão = cheia)
const encher = page => page.evaluate(async () => { const E = await import('/js/entities.js'); E.addUnit('villager', 12.5, 12.5, 0); });
const visivel = page => page.evaluate(() => !document.getElementById('hint').hidden);
const texto = page => page.evaluate(() => document.getElementById('hint').textContent);
const prefsTut = page => page.evaluate(() => JSON.parse(localStorage.getItem('cp_tut') || 'null'));
// Sem caça aqui: a dica de caçar (veado perto de um aldeão) atrapalharia as contas das outras (ela tem teste próprio em caca.spec.mjs)
const comPrefs = (page, tut) => page.evaluate(t => { localStorage.setItem('cp_tut', JSON.stringify(t)); localStorage.setItem('cp_fauna', 'off'); }, tut);

test('população cheia: avisa uma vez, fecha ao tocar e não volta na partida seguinte', async ({ jogo }) => {
  await comPrefs(jogo, { v: 1, main: 'declined' });
  await comecar(jogo, { nivel: 'easy' });
  await jogo.evaluate(() => { window.game.G.fog.on = false; });   // só a dica de população aqui
  await encher(jogo);
  await andar(jogo, 6);
  expect(await visivel(jogo)).toBe(true);
  expect(await texto(jogo)).toContain('População cheia');
  await jogo.click('#hint');   // tocar no aviso fecha
  expect(await visivel(jogo)).toBe(false);
  expect((await prefsTut(jogo)).hints.popfull).toBe(1);
  await comecar(jogo, { nivel: 'easy' });
  await jogo.evaluate(() => { window.game.G.fog.on = false; });
  await encher(jogo);
  await andar(jogo, 30);
  expect(await visivel(jogo)).toBe(false);
});

test('some sozinha depois de alguns segundos e conta como vista', async ({ jogo }) => {
  await comPrefs(jogo, { v: 1, main: 'declined' });
  await comecar(jogo, { nivel: 'easy' });
  await jogo.evaluate(() => { window.game.G.fog.on = false; });
  await encher(jogo);
  await andar(jogo, 6);
  expect(await visivel(jogo)).toBe(true);
  await andar(jogo, 11);
  expect(await visivel(jogo)).toBe(false);
  expect((await prefsTut(jogo)).hints.popfull).toBe(1);
});

test('nunca duas ao mesmo tempo e com respiro entre elas', async ({ jogo }) => {
  await comPrefs(jogo, { v: 1, main: 'declined' });
  await comecar(jogo, { nivel: 'easy' });   // névoa ligada + população cheia: duas na fila
  await encher(jogo);
  await andar(jogo, 6);
  const primeira = await texto(jogo);
  await jogo.click('#hint');
  await andar(jogo, 3);
  expect(await visivel(jogo), 'respiro de 6 s depois de fechar').toBe(false);
  await andar(jogo, 4);
  expect(await visivel(jogo)).toBe(true);
  expect(await texto(jogo)).not.toBe(primeira);
});

test('quem fez o tutorial já nasce com seleção/população/era/ataque/névoa vistos', async ({ jogo }) => {
  await comPrefs(jogo, { v: 1, main: 'done' });
  await comecar(jogo, { nivel: 'easy' });
  await encher(jogo);
  await andar(jogo, 30);
  expect(await visivel(jogo), 'população cheia e névoa já foram ensinadas').toBe(false);
  await andar(jogo, 20);   // as que o tutorial não cobre continuam: aqui o aviso de salvamento
  expect(await visivel(jogo)).toBe(true);
  expect(await texto(jogo)).toMatch(/salva sozinha|explorar sozinho/);   // as duas não foram ensinadas pelo tutorial; qual vem antes depende do tempo
});

test('desligar nas Opções silencia; "Ver de novo" faz voltarem (e mantém o tutorial feito)', async ({ jogo }) => {
  await comPrefs(jogo, { v: 1, main: 'done', hints: { popfull: 1 } });
  await jogo.evaluate(async () => (await import('/js/ui.js')).showIntro('opts'));
  await jogo.uncheck('#optHints');
  expect((await prefsTut(jogo)).hintsOn).toBe(false);
  await comecar(jogo, { nivel: 'easy' });
  await encher(jogo);
  await andar(jogo, 60);
  expect(await visivel(jogo)).toBe(false);
  await jogo.evaluate(async () => (await import('/js/ui.js')).showIntro('opts'));
  await jogo.check('#optHints');
  await jogo.click('#hintsAgain');
  const p = await prefsTut(jogo);
  expect(p.hints).toEqual({});
  expect(p.main, 'tutorial principal continua feito').toBe('done');
  await comecar(jogo, { nivel: 'easy' });
  await encher(jogo);
  await andar(jogo, 6);
  expect(await visivel(jogo)).toBe(true);
});

test('não aparece no Debug IAs, no Debug vitrine nem no Tutorial', async ({ jogo }) => {
  await comPrefs(jogo, { v: 1, main: 'declined' });
  for (const nivel of ['spectate', 'showcase', 'tutorial']) {
    await comecar(jogo, { nivel });
    await jogo.evaluate(async () => { const D = await import('/js/dicas.js'); D.hint('popfull'); D.hint('fog'); });
    await andar(jogo, 40);
    expect(await visivel(jogo), nivel).toBe(false);
  }
  expect((await prefsTut(jogo)).hints ?? {}).toEqual({});
});

test('Torre de vigia pronta: mini dica aparece uma vez', async ({ jogo }) => {
  await comPrefs(jogo, { v: 1, main: 'declined' });
  await comecar(jogo, { nivel: 'easy' });
  await jogo.evaluate(async () => { const E = await import('/js/entities.js'), G = window.game.G; G.fog.on = false; const k = G.buildings.find(b => b.team === 0 && b.type === 'keep'); E.addBuilding('watch', k.x + 8, k.y + 8, 0, 1); });
  await andar(jogo, 8);
  expect(await visivel(jogo)).toBe(true);
  expect(await texto(jogo)).toContain('Torre de vigia pronta');
});

test('aviso de ataque que já passou não aparece atrasado', async ({ jogo }) => {
  await comPrefs(jogo, { v: 1, main: 'declined' });
  await comecar(jogo, { nivel: 'easy' });
  await jogo.evaluate(() => { window.game.G.fog.on = false; });
  await jogo.evaluate(async () => { const D = await import('/js/dicas.js'); const G = window.game.G; G.alertAt = { x: 10, y: 10, time: G.time }; D.hint('attack'); G.alertAt.time = G.time - 60; });
  await andar(jogo, 8);
  expect(await visivel(jogo)).toBe(false);
});

test('Doca pronta e primeiro Transporte: uma dica para cada, uma vez só', async ({ jogo }) => {
  await comPrefs(jogo, { v: 1, main: 'done', hints: {}, hintsOn: true });
  await comecar(jogo, { nivel: 'easy', semente: 'P-J-I-1' });
  const r = await jogo.evaluate(async () => {
    const [E, D, P, S] = await Promise.all(['entities', 'dicas', 'pesca', 'state'].map(m => import(`/js/${m}.js`))), G = window.game.G, N = G.map.size, txt = [];
    let lote = null;
    for (let y = 0; y < N - 3 && !lote; y++) for (let x = 0; x < N - 3 && !lote; x++) if (x + y < N && !G.blocked[y * N + x] && !P.dockProblem(x, y, 3)) lote = [x, y];
    const anda = s => { for (let t = 0; t < s; t += 0.5) { G.time += 0.5; D.tickHints(0.5); const el = document.getElementById('hint'); if (!el.hidden && txt.at(-1) !== el.textContent) txt.push(el.textContent); } };
    const b = E.addBuilding('dock', ...lote, 0, 1); anda(60);
    const [x, y] = P.launchTile(b); E.addUnit('transport', x + 0.5, y + 0.5, 0); anda(60);
    return { doca: txt.filter(t => t.startsWith('Doca pronta')).length, nave: txt.filter(t => t.startsWith('Transporte: para embarcar')).length };
  });
  expect(r).toEqual({ doca: 1, nave: 1 });
});
