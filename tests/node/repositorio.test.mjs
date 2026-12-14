// Conferências de release que eram feitas no olho (rodam sem navegador).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ler = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('js/version.js e version.json têm a mesma versão', () => {
  const js = ler('js/version.js').match(/VERSION = '([^']+)'/)?.[1];
  const json = JSON.parse(ler('version.json')).version;
  assert.ok(js, 'VERSION não encontrada em js/version.js');
  assert.equal(json, js, `version.json (${json}) diferente de js/version.js (${js})`);
});

// Segue os imports a partir de js/main.js (todos os módulos que o jogo carrega)
function modulosDoJogo() {
  const vistos = new Set(), fila = ['js/main.js'];
  while (fila.length) {
    const f = fila.pop();
    if (vistos.has(f)) continue;
    vistos.add(f);
    const src = ler(f);
    const deps = [...src.matchAll(/(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]/g)]
      .map(m => m[1] || m[2] || m[3]);
    for (const d of deps) {
      const alvo = d.startsWith('/') ? d.slice(1) : path.posix.normalize(path.posix.join(path.posix.dirname(f), d));
      assert.ok(fs.existsSync(path.join(ROOT, alvo)), `${f} importa ${d}, que não existe`);
      fila.push(alvo);
    }
  }
  return [...vistos].sort();
}

test('todo módulo importado pelo jogo tem modulepreload no index.html (e todo modulepreload existe)', () => {
  const html = ler('index.html');
  const preload = new Set([...html.matchAll(/<link\s+rel="modulepreload"\s+href="([^"]+)"/g)].map(m => m[1]));
  const modulos = modulosDoJogo();
  assert.ok(modulos.length > 20, 'achou poucos módulos: a leitura dos imports falhou?');
  const faltando = modulos.filter(m => !preload.has(m));
  assert.deepEqual(faltando, [], `faltam linhas <link rel="modulepreload" href="..."> no index.html para: ${faltando.join(', ')}`);
  const sobrando = [...preload].filter(p => !fs.existsSync(path.join(ROOT, p)));
  assert.deepEqual(sobrando, [], `modulepreload aponta para arquivo que não existe: ${sobrando.join(', ')}`);
});
