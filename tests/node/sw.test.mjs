// Service worker: a versão e a lista de arquivos do sw.js têm que acompanhar o jogo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ler = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sw = ler('sw.js');
const lista = [...sw.match(/const ARQUIVOS = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);

test('sw.js tem a mesma versão de js/version.js (senão o cache da versão nova não troca)', () => {
  const v = ler('js/version.js').match(/VERSION = '([^']+)'/)[1];
  assert.equal(sw.match(/const VERSAO = '([^']+)'/)?.[1], v, 'suba a VERSAO em sw.js junto com js/version.js e version.json');
});

test('sw.js guarda toda a página, CSS, manifest, ícones e módulos do index.html, e tudo existe', () => {
  const html = ler('index.html');
  const preload = [...html.matchAll(/<link\s+rel="modulepreload"\s+href="([^"]+)"/g)].map(m => m[1]);
  const icones = fs.readdirSync(path.join(ROOT, 'icons')).map(f => 'icons/' + f);
  for (const f of ['./', 'index.html', 'css/style.css', 'manifest.webmanifest', ...preload, ...icones])
    assert.ok(lista.includes(f), `falta ${f} na lista ARQUIVOS de sw.js`);
  for (const f of lista.filter(f => f !== './')) assert.ok(fs.existsSync(path.join(ROOT, f)), `sw.js lista ${f}, que não existe`);
  assert.ok(!lista.includes('version.json') && !lista.includes('sw.js'), 'version.json e sw.js não podem ser guardados');
});

test('manifest: paisagem e escopo relativo', () => {
  const m = JSON.parse(ler('manifest.webmanifest'));
  assert.equal(m.orientation, 'landscape');
  assert.equal(m.scope, './');
});
