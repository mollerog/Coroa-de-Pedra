// =====================================================================
// VEGETAÇÃO E RECURSOS: quem é quem (só desenho, nada de regra)
// Cada árvore ganha espécie e variação pela POSIÇÃO no mapa (semente):
// a mesma árvore sai sempre igual, em qualquer zoom, e nunca muda de
// espécie ao ser salva/carregada. As espécies se agrupam em manchas
// (bosques de pinheiro, de copa larga, de bétula), com mistura nas bordas.
// =====================================================================
import { rng, seedOf } from './materials.js';

export const TREE_SPECIES = ['oak', 'pine', 'birch'];
export const TREE_VARIANTS = 4;

// Espécie: a dominante da mancha (6×6 casas) em 75% das árvores
export function treeKind(r) {
  if (r.species) return { species: r.species, v: r.v ?? 1 };   // ícone e vitrine: espécie (e variação) fixas
  const patch = rng(seedOf(Math.floor(r.x / 6), Math.floor(r.y / 6), 77))();
  const own = rng(seedOf(r.x, r.y, 13));
  const dominant = patch < 0.45 ? 0 : patch < 0.8 ? 1 : 2;
  const species = own() < 0.75 ? dominant : Math.floor(own() * 3);
  const v = Math.floor(own() * TREE_VARIANTS);
  return { species: TREE_SPECIES[species], v };
}

// Forma de cada variação (altura, largura, inclinação, tom): fixa por variação,
// para que o cache tenha uma imagem por (espécie, variação)
// Cada variação tem um PERFIL próprio (altura × largura × andares/bolhas), para
// as 4 serem diferentes de verdade, e não só um pouco maiores ou inclinadas.
// h = fator de altura, w = fator de largura, n = andares (pinheiro) ou bolhas (bétula),
// trunk = espessura do tronco do pinheiro
const PROFILE = {
  pine:  [{ h: 0.72, w: 0.78, n: 3, trunk: 3 }, { h: 1.0, w: 1.0, n: 4, trunk: 4 },
          { h: 1.3, w: 0.8, n: 5, trunk: 3.4 }, { h: 0.92, w: 1.5, n: 4, trunk: 6 }],
  oak:   [{ h: 1, w: 1 }, { h: 0.82, w: 1.3 }, { h: 1.08, w: 1.12 }, { h: 1.22, w: 0.82 }],
  birch: [{ h: 0.8, w: 0.9, n: 4 }, { h: 1.0, w: 1.0, n: 6 }, { h: 1.2, w: 0.9, n: 7 }, { h: 0.95, w: 1.2, n: 5 }],
};

// Forma de cada variação (altura, largura, inclinação, tom): fixa por variação,
// para que o cache tenha uma imagem por (espécie, variação)
export function treeShape(species, v) {
  const r = rng(seedOf(v, species.length, 5));
  const scale = 0.94 + r() * 0.12, lean = (r() - 0.5) * 4, tone = 0.9 + r() * 0.2;
  const p = PROFILE[species][v % TREE_VARIANTS];
  const base = { oak: [34, 13], pine: [46, 11], birch: [44, 8] }[species];
  return { scale, lean, tone, p, h: base[0] * scale * p.h, rx: base[1] * scale * p.w, seed: seedOf(v, species.length, 9) };
}

// Ouro: estágio pela quantidade que sobrou (3 = cheio ... 0 = quase no fim)
export const goldStage = amount => amount >= 300 ? 3 : amount >= 200 ? 2 : amount >= 100 ? 1 : 0;
