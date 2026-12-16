// PWA: offline e atualização de versão antiga → nova, com um servidor http de verdade
// (service worker não funciona no http://jogo.local simulado das outras specs).
// O jogo é copiado para uma pasta temporária para o teste "publicar" uma versão nova sem mexer no repositório.
import { test, expect } from '@playwright/test';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

function copiar(dst) {
  for (const f of ['index.html', 'sw.js', 'manifest.webmanifest', 'version.json']) fs.copyFileSync(path.join(ROOT, f), path.join(dst, f));
  for (const d of ['js', 'css', 'icons']) fs.cpSync(path.join(ROOT, d), path.join(dst, d), { recursive: true });
}
// Como o GitHub Pages: tudo sob /Coroa-de-Pedra/, com cache HTTP de 10 min (o worker tem que furar isso)
function servir(dir) {
  return new Promise(res => {
    const s = http.createServer((q, r) => {
      const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
      if (!p.startsWith('/Coroa-de-Pedra/')) { r.writeHead(404).end(); return; }
      const f = path.join(dir, p.slice('/Coroa-de-Pedra/'.length) || 'index.html');
      if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404).end(); return; }
      r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'text/plain', 'cache-control': 'public, max-age=600' }).end(fs.readFileSync(f));
    }).listen(0, '127.0.0.1', () => res({ s, url: `http://127.0.0.1:${s.address().port}/Coroa-de-Pedra/` }));
  });
}
const ler = (dir, f) => fs.readFileSync(path.join(dir, f), 'utf8');
const gravar = (dir, f, t) => fs.writeFileSync(path.join(dir, f), t);

function publicar(dir, nova) {
  const velha = ler(dir, 'version.json').match(/"version": "([^"]+)"/)[1];
  for (const f of ['js/version.js', 'version.json', 'sw.js']) gravar(dir, f, ler(dir, f).split(velha).join(nova));
}

test.describe('PWA', () => {
  let dir, srv, url;
  test.beforeEach(async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cp-pwa-'));
    copiar(dir);
    ({ s: srv, url } = await servir(dir));
  });
  test.afterEach(() => { srv.close(); fs.rmSync(dir, { recursive: true, force: true }); });

  const abrir = async page => {
    await page.goto(url);
    await page.waitForFunction(() => window.game && !document.getElementById('boot'));
  };
  const pronto = page => page.evaluate(async () => { const r = await navigator.serviceWorker.ready; return !!r.active; });

  test('abre sem internet depois da primeira visita', async ({ page, context }) => {
    await abrir(page);
    expect(await pronto(page)).toBe(true);
    await context.setOffline(true);
    await page.reload();
    await page.waitForFunction(() => window.game && !document.getElementById('boot'));
    const v = ler(dir, 'version.json').match(/"version": "([^"]+)"/)[1];
    expect(await page.evaluate(() => caches.keys())).toContain('cp-v' + v);
    await context.setOffline(false);
  });

  test('versão antiga → nova no menu: atualiza sozinho e guarda o save', async ({ page }) => {
    await abrir(page);
    await pronto(page);
    await page.reload();   // agora o worker controla a página
    await page.waitForFunction(() => window.game && !document.getElementById('boot'));
    await page.evaluate(() => localStorage.setItem('cp_teste_save', 'ficou'));
    publicar(dir, '9.9.9');
    await page.evaluate(() => { window.__velha = true; });   // some quando a página recarregar
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));   // volta para a aba: confere a versão
    await page.waitForFunction(() => !window.__velha && window.game && !document.getElementById('boot'), null, { timeout: 30000 });
    expect(await page.evaluate(async () => (await import('./js/version.js')).VERSION)).toBe('9.9.9');
    await expect.poll(() => page.evaluate(async () => (await caches.keys()).filter(k => k.startsWith('cp-v')))).toEqual(['cp-v9.9.9']);   // o cache velho some
    expect(await page.evaluate(() => localStorage.getItem('cp_teste_save'))).toBe('ficou');
  });

  test('versão antiga → nova em partida: mostra a faixa e só troca ao tocar em Atualizar', async ({ page }) => {
    await abrir(page);
    await pronto(page);
    await page.reload();
    await page.waitForFunction(() => window.game && !document.getElementById('boot'));
    await page.evaluate(() => { window.game.app.mapCode = '5'; window.game.startGame('normal'); window.game.app.paused = true; });
    publicar(dir, '9.9.9');
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect(page.locator('#updateBar button').first()).toBeVisible();
    expect(await page.evaluate(async () => (await import('./js/version.js')).VERSION)).not.toBe('9.9.9');   // ainda a antiga
    await page.evaluate(() => { window.__velha = true; });
    await page.locator('#updateBar button').first().click();
    await page.waitForFunction(() => !window.__velha && window.game && !document.getElementById('boot'), null, { timeout: 30000 });
    expect(await page.evaluate(async () => (await import('./js/version.js')).VERSION)).toBe('9.9.9');
    expect(await page.evaluate(() => !!localStorage.getItem('cp_save'))).toBe(true);   // partida salva antes de recarregar
  });
});
