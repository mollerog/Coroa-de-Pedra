const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const ROOT = process.argv[2], OUT = process.argv[3] || '/tmp/dano';
const SHOTS = JSON.parse(process.argv[4] || '[]');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
(async () => { const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1280, height: 760 } }); const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.route('http://g.local/**', r => { const u = new URL(r.request().url()); const f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, contentType: T[path.extname(f)] || 'text/plain', body: fs.readFileSync(f) }); });
  await page.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  await page.goto('http://g.local/'); await page.waitForFunction(() => window.game);
  await page.evaluate(() => window.game.startGame('showcase'));
  for (const [name, era, dano, type, zoom, dx, dy] of SHOTS) {
    await page.evaluate(async ([era, dano, type, zoom, dx, dy]) => {
      const S = await import('/js/state.js'), V = await import('/js/showcase.js'), Cam = await import('/js/camera.js');
      V.opcoes.dano = dano; V.montarVitrine(era);
      const list = S.G.buildings.length ? S.G.buildings : S.G.effects;
      const t = list.find(b => b.type === type && (b.team === 0 || b.team == null)) || list[0];
      S.cam.zoom = zoom; Cam.centerOn(t.x + (dx || 0), t.y + (dy || 0));
    }, [era, dano, type, zoom, dx, dy]);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/${name}.png` });
  }
  console.log('erros:', JSON.stringify(errs)); await browser.close(); })();
