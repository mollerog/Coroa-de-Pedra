// Base dos testes no navegador.
// - Serve os arquivos do repositório em http://jogo.local/ (page.route, sem servidor).
// - Fontes do Google respondem vazio (teste não depende de internet).
// - Math.random com semente fixa (o jogo usa Math.random na IA e no sorteio).
// - Junta todo erro de página e de console; no fim de cada teste, se houve erro,
//   o teste falha e o log vai anexado (junto com a captura de tela do Playwright).
import { test as base, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const URL = 'http://jogo.local/';
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

// Gerador com semente (mulberry32), injetado antes de qualquer código do jogo
const SEMENTE = seed => `(() => { let a = ${seed} >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0;
  let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();`;

export async function servir(page) {
  await page.route('http://jogo.local/**', r => {
    const u = new globalThis.URL(r.request().url());
    const f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: TIPOS[path.extname(f)] || 'text/plain', body: fs.readFileSync(f) });
  });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
}

// Abre o jogo e espera ele ficar pronto (window.game e tela de carregamento fora)
export async function abrir(page) {
  await page.goto(URL);
  await page.waitForFunction(() => window.game && !document.getElementById('boot'));
}

export const test = base.extend({
  semente: [1, { option: true }],
  erros: async ({ page, semente }, use, info) => {
    const erros = [];
    page.on('pageerror', e => erros.push(`pageerror: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') erros.push(`console: ${m.text()}`); });
    page.on('requestfailed', r => erros.push(`requestfailed: ${r.url()}`));
    await page.addInitScript(SEMENTE(semente));
    await page.addInitScript(() => { if (!localStorage.getItem('cp_relics')) localStorage.setItem('cp_relics', '0'); });   // baús mudam o terreno livre dos testes antigos; reliquias.spec.mjs liga
    await page.addInitScript(() => { if (!localStorage.getItem('cp_villages')) localStorage.setItem('cp_villages', '0'); });   // idem com as aldeias; aldeias.spec.mjs liga
    await servir(page);
    await use(erros);
    if (erros.length) {
      await info.attach('erros-do-console.txt', { body: erros.join('\n'), contentType: 'text/plain' });
      throw new Error(`Erros no console/página:\n${erros.join('\n')}`);
    }
  },
  // Página do jogo já aberta, com os erros sendo vigiados
  jogo: async ({ page, erros }, use) => {
    await abrir(page);
    await use(page);
  },
});
export { expect };

// ---------- ajudas usadas pelos testes (rodam dentro da página) ----------

// Começa uma partida de forma determinística: tamanho e terreno pelas
// preferências, semente fixa (app.mapCode). A lógica fica parada
// (app.paused) e quem avança o tempo é o teste, com avancar().
export async function comecar(page, { nivel = 'normal', mapa = 'small', semente = 5, terreno = 'fair' } = {}) {
  await page.evaluate(({ nivel, mapa, semente, terreno }) => {
    localStorage.setItem('cp_map', mapa);
    localStorage.setItem('cp_terrain', terreno);
    window.game.app.mapCode = String(semente);
    window.game.startGame(nivel);
    window.game.app.paused = true;   // o laço só desenha; o tempo anda por avancar()
  }, { nivel, mapa, semente, terreno });
}

// Avança o tempo do jogo em passos fixos de 0,1 s
export async function avancar(page, segundos) {
  await page.evaluate(s => { for (let t = 0; t < s; t += 0.1) { if (window.game.G.over) break; window.game.updateGame(0.1); } }, segundos);
}

// Teste do que a IA CONSEGUE fazer: num sorteio ruim (~1 em 6) ela às vezes não chega lá, e qualquer mudança
// no jogo troca o sorteio. Roda a partida com as sementes 1, 2 e 3 até `conseguiu(r)`; devolve os resultados
// (o último é o que vale). O que ela NUNCA pode fazer se confere em todos.
export async function sorteios(page, rodar, conseguiu, n = 3) {
  const todos = [];
  for (let s = 1; s <= n; s++) {
    await page.evaluate(SEMENTE(s));
    todos.push(await rodar());
    if (conseguiu(todos.at(-1))) break;
  }
  return todos;
}

// Atualiza o HUD agora (o laço faz isso a cada 0,2 s quando o jogo anda)
export async function atualizarHud(page) {
  await page.evaluate(async () => { const ui = await import('/js/ui.js'); ui.refreshActions(); ui.updateUI(); });
}

// Pré-requisitos de construção (`req`): põe prédios PRONTOS do Azul em lotes livres perto da Base (ver `reqText`)
export async function prerequisitos(page, tipos = ['barracks', 'stable']) {
  await page.evaluate(async tipos => {
    const B = await import('/js/buildings.js'), E = await import('/js/entities.js'), G = window.game.G;
    const keep = G.buildings.find(b => b.team === 0 && b.type === 'keep');
    G.fog.seen && G.fog.seen.fill(1);
    for (const t of tipos) {
      let ok = false;
      for (let i = 4; i < 24 && !ok; i++) for (let r = t === 'citadel' ? 27 - i : i, dx = -r; dx <= r && !ok; dx++) for (const dy of [-r, r]) if (!B.placeProblem(t, keep.x + dx, keep.y + dy, 0, true)) { E.addBuilding(t, keep.x + dx, keep.y + dy, 0, 1); ok = true; break; }
      if (!ok) throw new Error('sem lote para ' + t);
    }
  }, tipos);
}
