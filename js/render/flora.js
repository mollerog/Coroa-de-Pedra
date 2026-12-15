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
export function treeShape(species, v) {
  const r = rng(seedOf(v, species.length, 5));
  const scale = 0.88 + r() * 0.26, lean = (r() - 0.5) * 4, tone = 0.9 + r() * 0.2;
  const base = { oak: [34, 13], pine: [46, 11], birch: [44, 8] }[species];
  return { scale, lean, tone, h: base[0] * scale, rx: base[1] * scale, seed: seedOf(v, species.length, 9) };
}

// Ouro: estágio pela quantidade que sobrou (3 = cheio ... 0 = quase no fim)
export const goldStage = amount => amount >= 300 ? 3 : amount >= 200 ? 2 : amount >= 100 ? 1 : 0;
