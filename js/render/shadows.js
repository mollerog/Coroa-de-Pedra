// =====================================================================
// SOMBRAS PROJETADAS
// Um passe só, desenhado no chão antes de qualquer objeto: o sol fica no
// alto à esquerda (ver palette.js), então toda sombra cai para a direita
// e um pouco para baixo, com comprimento proporcional à altura.
// Todas as formas vão num único caminho preenchido de uma vez: onde duas
// sombras se cruzam o chão não fica duas vezes mais escuro.
// Como é desenhada antes, a sombra nunca cobre unidades nem prédios.
// =====================================================================
import { treeKind, treeShape } from './flora.js';
import { BUILDINGS, UPGRADE, TILE_W, TILE_H, DEF } from '../config.js';
import { WALL_AXES, WALL_STEP, linksAt, isWallOf, G, cam } from '../state.js';
import { worldToScreen } from '../camera.js';
import { setLiftAt, clearLift } from '../relief.js';
import { ctx } from './draw.js';
import { SUN, SHADOW_FILL } from './palette.js';
import { siteBox, siteHeight } from './site-art.js';
import { egyptian } from '../civ.js';

// Altura (px do mundo) da massa principal de cada construção e recuo do
// contorno dela dentro do lote
const MASS = {
  house: [34, 0.24], store: [32, 0.22], outpost: [30, 0.2], library: [26, 0.2], tavern: [32, 0.25], barracks: [32, 0.25], archery: [32, 0.25], stable: [26, 0.3], corral: [16, 0.3], beasthouse: [26, 0.3], fold: [12, 0.3], blacksmith: [20, 0.2], masonry: [20, 0.2],
  tower: [52, 0.16], stonetower: [60, 0.08], siege: [28, 0.25], chapel: [30, 0.2], temple: [62, 0.2], mine: [12, 0.1], market: [34, 0.3], mill: [58, 0.25], watch: [66, 0.24], sawmill: [28, 0.2], deepmine: [30, 0.15], deepquarry: [30, 0.15],
};
const BASE_MASS = [[26, 1.15], [34, 0.7], [42, 0.55], [40, 0.3], [48, 0.35]];   // por era

// Projeção usada agora: a tela (por quadro) ou a imagem do chão (zoom 1)
let P = worldToScreen, Z = () => cam.zoom;
const HW = TILE_W / 2, HH = TILE_H / 2;

// Envoltória convexa (cadeia monótona), no sentido positivo
function hull(pts) {
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of pts) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

// Sombra de um bloco (x, y, w, d) de altura h: o pé + o topo deslocado
function block(path, x, y, w, d, h) {
  const z = Z(), ox = SUN.dx * h * z, oy = SUN.dy * h * z;
  const c = [P(x, y), P(x + w, y), P(x + w, y + d), P(x, y + d)];
  const p = hull(c.concat(c.map(q => [q[0] + ox, q[1] + oy])));
  // sentido igual ao das elipses (ângulo crescente), para o preenchimento unir
  let area = 0;
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; area += a[0] * b[1] - b[0] * a[1]; }
  if (area < 0) p.reverse();
  p.forEach((q, i) => i ? path.lineTo(q[0], q[1]) : path.moveTo(q[0], q[1]));
  path.closePath();
}

function blob(path, sx, sy, h, rx, ry) {
  const z = Z();
  path.moveTo(sx + SUN.dx * h * z + rx * z, sy + SUN.dy * h * z);
  path.ellipse(sx + SUN.dx * h * z, sy + SUN.dy * h * z, rx * z, ry * z, 0, 0, Math.PI * 2);
}

function building(path, b) {
  const { x, y, size } = b;
  if (b.walkable) return;
  const def = BUILDINGS[b.type];
  if (b.greek) return;   // o desenho grego traz o próprio chão
  if (b.progress < 1) { const s = egyptian(b) ? { ...b, egypt: true } : b, [i, j, w, d] = b.wall || b.gate ? [0.3, 0.3, 0.4, 0.4] : siteBox(s); block(path, x + i, y + j, w, d, siteHeight(s) * 0.7); return; }
  if (b.wall || b.gate) {
    const stone = def.stone || (UPGRADE[b.type] && G.wallRise && G.wallRise[b.team] > 0.5);
    const h = b.gate ? (stone ? 32 : 24) : stone ? 26 : 17, T = stone ? 0.27 : 0.08;
    const L = wallLinksOf(b);
    block(path, x + 0.5 - T, y + 0.5 - T, 2 * T, 2 * T, h);
    if (L[0]) block(path, x, y + 0.5 - T, 0.5, 2 * T, h);
    if (L[1]) block(path, x + 0.5, y + 0.5 - T, 0.5, 2 * T, h);
    if (L[2]) block(path, x + 0.5 - T, y, 2 * T, 0.5, h);
    if (L[3]) block(path, x + 0.5 - T, y + 0.5, 2 * T, 0.5, h);
    for (let i = 4; i < 8; i++) if (L[i]) {   // na diagonal: blocos em fila até a ponta da casa
      const [dx, dy] = WALL_STEP[WALL_AXES[i >> 1]], s = i % 2 ? 1 : -1, w = T * 0.8;
      for (const q of [0.25, 0.42]) block(path, x + 0.5 + dx * s * q - w, y + 0.5 + dy * s * q - w, 2 * w, 2 * w, h);
    }
    return;
  }
  const [h, inset] = def.base ? BASE_MASS[(b.era || (G.age ? G.age[b.team] : 1)) - 1] : MASS[b.type] || [20, 0.25];
  block(path, x + inset, y + inset, size - 2 * inset, size - 2 * inset, h);
}

function wallLinksOf(b) {
  if (b.links) return loneLinks(b.links, b.dir);
  return loneLinks(linksAt(b.x, b.y, isWallOf(b.team)), b.dir);
}
// Peça de muralha solta (sem vizinha): ocupa a casa inteira na direção
// escolhida (b.dir = posição em WALL_AXES; tecla R / botão Girar ao posicionar)
export const loneLinks = (L, dir) => L.some(Boolean) ? L : Array.from({ length: 8 }, (_, i) => i >> 1 === (dir || 0));

function tree(path, r) {
  const [sx, sy] = P(r.x + 0.5, r.y + 0.5), k = treeKind(r), t = treeShape(k.species, k.v);
  blob(path, sx, sy, t.h * 0.62, t.rx * 0.95, t.rx * 0.45);   // copa (altura e largura da espécie)
  blob(path, sx, sy, 6, 4, 2.2);                             // tronco
}

// Fica parado a partida toda (até ser cortado/derrubado): vai assado no chão.
// Prédio inimigo nunca: a sombra assada apareceria mesmo sob a névoa.
export function isStatic(e) {
  if (e.kind === 'r') return e.type === 'tree';
  if (e.kind !== 'b' || e.team !== 0 || e.walkable || e.progress < 1 || e.upgradeFrom) return false;
  return !(UPGRADE[e.type] && G.wallRise && G.wallRise[e.team] > 0);
}

function caster(path, e) {
  if (e.kind === 'r') tree(path, e);
  else building(path, e);
}

// Retângulo (na imagem do chão, zoom 1) que a sombra de e pode ocupar
export function shadowRect(e, ox) {
  const s = e.size || 1, cx = (e.x - e.y) * HW + ox, top = (e.x + e.y) * HH;
  if (e.kind === 'r') return [cx - 14, top + HH - 10, cx + 48, top + HH + 18];
  // muralha: as vizinhas mudam de desenho (ligação) quando esta aparece/some
  if (e.wall || e.gate) return [cx - 2 * TILE_W, top - TILE_H, cx + 2 * TILE_W + 30, top + 2 * TILE_H + 12];
  return [cx - s * HW - 2, top - 2, cx + s * HW + 60 * SUN.dx + 4, top + s * TILE_H + 60 * SUN.dy + 4];
}

// Desenha as sombras assadas na imagem do chão g (origem ox), só dentro do retângulo
export function bakeShadows(g, ox, casters, rect) {
  P = (x, y) => [(x - y) * HW + ox, (x + y) * HH]; Z = () => 1;
  try {
    const path = new Path2D();
    for (const e of casters) {
      const r = shadowRect(e, ox);
      if (rect && (r[2] < rect[0] || r[0] > rect[2] || r[3] < rect[1] || r[1] > rect[3])) continue;
      caster(path, e);
    }
    g.fillStyle = SHADOW_FILL;
    g.fill(path);
  } finally { P = worldToScreen; Z = () => cam.zoom; }
}

// Por quadro: só o que se mexe ou muda (unidades, obras, prédio inimigo)
export function drawShadows(list) {
  const path = new Path2D();
  for (const [, e] of list) {
    setLiftAt(e.kind === 'u' ? e.x : e.x + (e.size || 1) / 2, e.kind === 'u' ? e.y : e.y + (e.size || 1) / 2, cam.zoom);   // relevo
    if (e.kind === 'u') {
      if (DEF[e.type].ship) continue;   // na água a sombra vem com o próprio navio
      const [sx, sy] = worldToScreen(e.x, e.y);
      const big = DEF[e.type].mounted || DEF[e.type].big || e.type === 'catapult' || e.type === 'bombard' || e.type === 'ram' ? 1.5 : 1;
      blob(path, sx, sy, 11 * big, 6 * big, 2.6 * big);
    } else if (!isStatic(e)) {
      if (e.kind === 'b') building(path, e);
      else if (e.type === 'tree') tree(path, e);
    }
  }
  clearLift();
  ctx.fillStyle = SHADOW_FILL;
  ctx.fill(path);
}
