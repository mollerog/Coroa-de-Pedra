// =====================================================================
// PALETA E LUZ
// Uma só direção de luz para o jogo inteiro: o sol fica no alto à
// esquerda da tela. Por isso, em toda caixa isométrica:
//   topo = cor base (luz cheia) · face esquerda = 82% · face direita = 67%
// e toda sombra projetada cai para a direita e um pouco para baixo.
// Cada material registra suas cores aqui, para que as primitivas saibam
// que textura desenhar (pedra, madeira, reboco, palha, telha, ardósia...).
// =====================================================================

export const LIGHT = { top: 1, left: 0.82, right: 0.67 };

// Sombra projetada: deslocamento na tela por pixel de altura do objeto
export const SUN = { dx: 0.72, dy: 0.24 };
export const SHADOW_FILL = 'rgba(16,26,10,.24)';

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const toHex = rgb => '#' + rgb.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

// Escurece/clareia uma cor (k < 1 escurece)
export const shade = (c, k) => toHex(hex(c).map(v => v * k));

const MATERIAL = new Map();   // cor -> nome do material

// Pares de cor face esquerda <-> face direita. Numa construção espelhada
// as faces trocam de lado na tela; trocando a cor, a luz continua vindo
// da esquerda.
export const SIDE_SWAP = new Map();
export function sidePair(left, right) { if (left !== right) { SIDE_SWAP.set(left, right); SIDE_SWAP.set(right, left); } }
export const matOf = c => (typeof c === 'string' ? MATERIAL.get(c) : null) || null;

// As três faces de um material a partir da cor do topo
export function faces(top, mat) {
  const f = [top, shade(top, LIGHT.left), shade(top, LIGHT.right)];
  sidePair(f[1], f[2]);
  if (mat) { f.mat = mat; f.forEach(c => MATERIAL.set(c, mat)); }
  return f;
}

// Telhados (pirâmides): [lado esquerdo, lado direito]
export function roof(left, right, mat) {
  MATERIAL.set(left, mat); MATERIAL.set(right, mat); sidePair(left, right);
  return [left, right];
}

// Materiais das construções (cores do topo iguais às de antes; as faces
// agora seguem a mesma luz em todos)
export const STONE = faces('#cbc5b6', 'stone');
export const DARK_STONE = faces('#a99a8d', 'stone');
export const PLASTER = faces('#e6dcc4', 'plaster');
export const WOOD = faces('#b98a55', 'wood');
export const SCAFFOLD = faces('#c9a46e', 'wood');
export const WOOD_DARK = faces('#8a6236', 'wood');
export const CANVAS = faces('#efe4c8', 'canvas');
export const THATCH = faces('#c79a4e', 'thatch');
export const TILE_ROOF = roof('#a5473a', '#7d3329', 'tiles');
export const SLATE_ROOF = roof('#4a4f57', '#3a3e45', 'slate');
export const STAKE_TIP = roof('#8a6236', '#6a4a28', 'wood');
// Etapa 4 (guia das eras): troncos crus (Era I), vigas escuras do enxaimel,
// pedra de embasamento e dourado de remate (Era V)
export const LOG = faces('#94704a', 'wood');
export const TIMBER = '#4b3420';
export const SOCLE = faces('#9c9184', 'stone');
export const GILT = faces('#e9b93a');
