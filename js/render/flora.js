// =====================================================================
// VEGETAÇÃO E RECURSOS: quem é quem (só desenho, nada de regra)
// Cada árvore ganha espécie e variação pela POSIÇÃO no mapa (semente):
// a mesma árvore sai sempre igual, em qualquer zoom, e nunca muda de
// espécie ao ser salva/carregada. As espécies se agrupam em manchas
// (bosques de pinheiro, de copa larga, de bétula), com mistura nas bordas.
// =====================================================================
import { rng, seedOf } from './materials.js';
import { G } from '../state.js';

export const TREE_SPECIES = ['oak', 'pine', 'birch'];
export const TREE_VARIANTS = 4;
export const DESERT_SPECIES = ['acacia', 'palm', 'scrub'];

// Espécie: a dominante da mancha (6×6 casas) em 75% das árvores
// Mapa Deserto: acácia, arbusto seco e, junto da água, palmeira (só desenho; a árvore
// segue sendo árvore para a regra). O resultado fica guardado por árvore (WeakMap).
const KIND = new WeakMap();
function nearWater(r) {
  const N = G.map.size;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
    const x = r.x + dx, y = r.y + dy;
    if (x >= 0 && y >= 0 && x < N && y < N && G.tile[y * N + x] === 1) return true;
  }
  return false;
}
export function treeKind(r) {
  if (r.species) return { species: r.species, v: r.v ?? 1 };   // ícone e vitrine: espécie (e variação) fixas
  let k = KIND.get(r);
  if (!k) { k = pickKind(r); KIND.set(r, k); }
  return k;
}
function pickKind(r) {
  // Deserto: árvore de deserto na areia, árvore de grama na grama (a palmeira da margem fica sempre)
  if (G.map && G.map.type === 'desert' && (G.tile[r.y * G.map.size + r.x] !== 0 || nearWater(r))) {
    const own = rng(seedOf(r.x, r.y, 21)), v = Math.floor(own() * TREE_VARIANTS);
    return { species: nearWater(r) ? 'palm' : own() < 0.55 ? 'acacia' : 'scrub', v };
  }
  // Nilo: palmeira na margem (até 4 casas da água), acácia na savana, acácia ou arbusto seco na areia
  if (G.map && G.map.type === 'nile') {
    const own = rng(seedOf(r.x, r.y, 21)), v = Math.floor(own() * TREE_VARIANTS), n = G.map.size;
    let bank = false;
    for (let j = -4; j <= 4 && !bank; j++) for (let i = -4; i <= 4; i++) if (r.x + i >= 0 && r.x + i < n && r.y + j >= 0 && r.y + j < n && G.tile[(r.y + j) * n + r.x + i] === 1) { bank = true; break; }
    return { species: bank ? 'palm' : own() < (G.tile[r.y * n + r.x] ? 0.55 : 0.85) ? 'acacia' : 'scrub', v };
  }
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
  // Deserto: acácia (v3 = duas copas), palmeira (bend = curva do tronco), arbusto seco (n = tufos)
  acacia: [{ h: 1, w: 1 }, { h: 0.82, w: 1.3 }, { h: 1.2, w: 0.95 }, { h: 1.05, w: 1.1 }],
  palm:  [{ h: 1, w: 1, bend: 5 }, { h: 0.8, w: 1, bend: -4 }, { h: 1.2, w: 1.05, bend: 3 }, { h: 0.95, w: 0.95, bend: -7 }],
  scrub: [{ h: 1, w: 1, n: 5 }, { h: 0.7, w: 1.3, n: 6 }, { h: 1.2, w: 0.8, n: 4 }, { h: 0.9, w: 1.15, n: 7 }],
};

// Forma de cada variação (altura, largura, inclinação, tom): fixa por variação,
// para que o cache tenha uma imagem por (espécie, variação)
export function treeShape(species, v) {
  const r = rng(seedOf(v, species.length, 5));
  const scale = 0.94 + r() * 0.12, lean = (r() - 0.5) * 4, tone = 0.9 + r() * 0.2;
  const p = PROFILE[species][v % TREE_VARIANTS];
  const base = { oak: [34, 13], pine: [46, 11], birch: [44, 8], acacia: [24, 16], palm: [42, 10], scrub: [11, 10] }[species];
  return { scale, lean, tone, p, h: base[0] * scale * p.h, rx: base[1] * scale * p.w, seed: seedOf(v, species.length, 9) };
}

// Ouro: estágio pela quantidade que sobrou (3 = cheio ... 0 = quase no fim)
export const goldStage = amount => amount >= 300 ? 3 : amount >= 200 ? 2 : amount >= 100 ? 1 : 0;
