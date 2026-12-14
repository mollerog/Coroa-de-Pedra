// Ganchos de carregamento: troca os módulos de tela por dublês sem efeito.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const TELA = /\/js\/(ui|audio|camera|title|input)\.js$|\/js\/render\//;

// Nomes exportados (export function/const/let/class X, export { a, b as c })
function exportNames(src) {
  const names = new Set();
  for (const m of src.matchAll(/export\s+(?:async\s+)?(?:function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*)/g)) names.add(m[1]);
  for (const m of src.matchAll(/export\s*\{([^}]*)\}/g))
    for (const part of m[1].split(',')) { const n = part.trim().split(/\s+as\s+/).pop(); if (n) names.add(n); }
  return [...names];
}

export async function load(url, context, next) {
  if (url.startsWith('file:') && TELA.test(url)) {
    const names = exportNames(readFileSync(fileURLToPath(url), 'utf8'));
    // O dublê é uma função que aceita qualquer chamada/propriedade e devolve a si mesmo
    // (ex.: canvas.getContext('2d').fillRect(...) não quebra).
    const source = `const nada = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : nada, apply: () => undefined, construct: () => nada });\n`
      + names.map(n => `export const ${n} = nada;`).join('\n');
    return { format: 'module', source, shortCircuit: true };
  }
  return next(url, context);
}
