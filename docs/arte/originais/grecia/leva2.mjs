import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/home/user/coroa-de-pedra/package.json');
const { chromium } = require('playwright');
const { servir, abrir, ROOT } = await import('/home/user/coroa-de-pedra/tests/browser/fixtures.mjs');
const b = await chromium.launch(), page = await b.newPage();
page.on('pageerror', e => console.log('ERRO', e.message));
page.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
await servir(page);
await page.route('http://jogo.local/amostra/**', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync('/home/user/amostra/' + r.request().url().split('/amostra/')[1]) }));
// só na amostra: o aldeão passa a aceitar o povo grego
await page.route('http://jogo.local/js/render/units-art.js', r => {
  const src = fs.readFileSync(ROOT + '/js/render/units-art.js', 'utf8'), de = "const E = u.civ === 'egypt' ? EGYPT_PEOPLE : null;";
  if (!src.includes(de)) throw new Error('linha do povo mudou');
  r.fulfill({ status: 200, contentType: 'text/javascript', body: src.replace(de, "const E = u.civ === 'egypt' ? EGYPT_PEOPLE : u.civ === 'greek' ? window.GREEK_PEOPLE : null;") });
});
await abrir(page);
for (const [n, f] of [['casas', '12-casas'], ['escala', '13-casas-no-jogo'], ['povo', '14-cidadaos']]) {
  const url = await page.evaluate(async n => (await import('/amostra/leva2.js')).prancha(n), n);
  fs.writeFileSync(`/mnt/project-files/grecia/${f}.png`, Buffer.from(url.split(',')[1], 'base64'));
}
await b.close(); console.log('ok');
