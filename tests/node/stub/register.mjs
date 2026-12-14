// Prepara o Node para importar os módulos do jogo SEM navegador (só nos testes).
// 1) localStorage em memória (prefs e save usam).
// 2) Os módulos de tela (ui.js, audio.js, camera.js e js/render/*) viram
//    "dublês" que exportam os mesmos nomes, mas não fazem nada: a lógica
//    (mapa, caminho, save) roda igual, só sem desenhar nem tocar som.
// Nenhum arquivo do jogo é alterado para isso.
import { register } from 'node:module';

const mem = new Map();
globalThis.localStorage = {
  getItem: k => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: k => mem.delete(k),
  clear: () => mem.clear(),
};
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });

register('./hooks.mjs', import.meta.url);
