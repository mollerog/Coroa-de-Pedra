import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/home/user/coroa-de-pedra/package.json');
const { chromium } = require('playwright');
const { servir, abrir } = await import('/home/user/coroa-de-pedra/tests/browser/fixtures.mjs');
const b = await chromium.launch(), page = await b.newPage();
page.on('pageerror', e => console.log('ERRO', e.message));
page.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
await servir(page);
await page.route('http://jogo.local/amostra/**', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(new URL('.', import.meta.url).pathname + r.request().url().split('/amostra/')[1]) }));
await abrir(page);
fs.mkdirSync('/mnt/project-files/grecia/', { recursive: true });
for (const [n, f] of [['templo', '1-templo'], ['hoplita', '2-hoplita'], ['jogo', '3-no-jogo']]) {
  const url = await page.evaluate(async n => (await import('/amostra/pranchas.js')).prancha(n), n);
  fs.writeFileSync(`/mnt/project-files/grecia/${f}.png`, Buffer.from(url.split(',')[1], 'base64'));
}
await b.close(); console.log('ok');
