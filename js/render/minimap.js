// =====================================================================
// MINIMAPA
// O fundo (terreno + recursos) é desenhado numa imagem separada e só é
// refeito quando algo muda (recurso acaba, construção nova).
// =====================================================================
import { lookOfVillage } from '../aldeias.js';
import { lookOf } from '../reliquias.js';
import { MAP_SIZE as N, TEAM_COLORS, DEF } from '../config.js';
import { G, view, tileIndex } from '../state.js';
import { screenToWorld, centerOn } from '../camera.js';
import { tileColor } from './ground.js';
import { fogOn, canSee, memories } from '../fog.js';

export const minimap = document.getElementById('minimap');
const mctx = minimap.getContext('2d');
let base = null;

const RESOURCE_COLORS = { tree: '#174a22', gold: '#e9bf32', stone: '#b9b6ad', berry: '#c2453a', fish: '#8fd3ea' };

// Mundo -> pixel do minimapa (também isométrico)
function toMini(x, y) {
  const k = minimap.width / (2 * N);
  return [(x - y) * k + minimap.width / 2, (x + y) * k / 2 + (minimap.height - N * k) / 2];
}
function fromMini(px, py) {
  const k = minimap.width / (2 * N);
  const a = (px - minimap.width / 2) / k, b = (py - (minimap.height - N * k) / 2) * 2 / k;
  return [(a + b) / 2, (b - a) / 2];
}

function paintTile(g, x, y) {
  const i = tileIndex(x, y), o = G.objectAt[i];
  if (fogOn() && !G.fog.seen[i]) return;   // nunca visto: fica preto
  g.fillStyle = o && o.kind === 'r' ? RESOURCE_COLORS[o.type] : tileColor(i);
  const a = toMini(x, y), b = toMini(x + 1, y), c = toMini(x + 1, y + 1), d = toMini(x, y + 1);
  g.beginPath();
  g.moveTo(a[0], a[1] - 0.3); g.lineTo(b[0] + 0.3, b[1]); g.lineTo(c[0], c[1] + 0.3); g.lineTo(d[0] - 0.3, d[1]);
  g.fill();
}

// Mapa médio/grande: minimapa maior, flutuando no canto (classe .bigmap no CSS),
// com mais pixels para não borrar
function sizeMinimap() {
  const big = N >= 96 && !G.title, w = big ? (N >= 192 ? 560 : 460) : 264;
  document.body.classList.toggle('bigmap', big);
  document.body.classList.toggle('hugemap', big && N >= 192);
  if (minimap.width !== w) { minimap.width = w; minimap.height = Math.round(w * 200 / 264); }
}

export function redrawMinimapBase() {
  sizeMinimap();
  if (!G) return;
  if (!base || base.width !== minimap.width) { base = document.createElement('canvas'); base.width = minimap.width; base.height = minimap.height; }
  const g = base.getContext('2d');
  g.clearRect(0, 0, base.width, base.height);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) paintTile(g, x, y);
}

// Só as casas de um objeto (recurso que acabou): repintar o mapa todo a cada árvore pesava
export function redrawMinimapTiles(e) {
  if (!G || !base) return redrawMinimapBase();
  const g = base.getContext('2d');
  for (let y = e.y; y < e.y + (e.size || 1); y++) for (let x = e.x; x < e.x + (e.size || 1); x++) paintTile(g, x, y);
}

export function drawMinimap() {
  if (fogOn() && G.fog.dirty) { G.fog.dirty = false; redrawMinimapBase(); }
  mctx.clearRect(0, 0, minimap.width, minimap.height);
  if (base) mctx.drawImage(base, 0, 0);
  for (const b of [...G.buildings, ...memories()]) {
    if (!canSee(b)) continue;
    const [x, y] = toMini(b.x + b.size / 2, b.y + b.size / 2);
    mctx.fillStyle = TEAM_COLORS[b.team]; mctx.fillRect(x - 5, y - 3, 10, 6);
  }
  // Monumentos: o tipo aparece para os dois lados desde a obra, mesmo na névoa (A abundância, G guerra, S saber)
  for (const b of G.buildings) {
    if (b.dead || DEF[b.type].group !== 'monument') continue;
    const [x, y] = toMini(b.x + b.size / 2, b.y + b.size / 2);
    mctx.fillStyle = TEAM_COLORS[b.team]; mctx.fillRect(x - 8, y - 8, 16, 16);
    mctx.strokeStyle = b.progress >= 1 ? '#f5c623' : '#fff'; mctx.lineWidth = 2; mctx.strokeRect(x - 8, y - 8, 16, 16);
    mctx.fillStyle = '#fff'; mctx.font = 'bold 12px sans-serif'; mctx.textAlign = 'center'; mctx.textBaseline = 'middle';
    mctx.fillText({ mon_abund: 'A', mon_guerra: 'G', mon_saber: 'S' }[b.type], x, y + 1);
  }
  for (const u of G.units) {
    if (!canSee(u)) continue;
    const [x, y] = toMini(u.x, u.y);
    mctx.fillStyle = u.team ? '#ff6a55' : '#7fb2ff'; mctx.fillRect(x - 2, y - 2, 4, 4);
  }
  // Caça: bicho agressivo à vista (laranja); o resto só aparece se estiver selecionado
  for (const a of G.fauna || []) {
    if (!canSee(a) || (DEF[a.type].cat !== 'aggressive' && !G.selection.includes(a))) continue;
    const [x, y] = toMini(a.x, a.y);
    mctx.fillStyle = DEF[a.type].cat === 'aggressive' ? '#ffb347' : '#e8d9a0'; mctx.fillRect(x - 2, y - 2, 4, 4);
  }
  // Aldeias conhecidas: losango com a cor de quem manda (neutra: palha; destruída: cinza)
  for (const v of G.villages || []) {
    if (!canSee(v)) continue;
    const k = lookOfVillage(v), [x, y] = toMini(v.x + v.size / 2, v.y + v.size / 2);
    mctx.fillStyle = '#1b130a'; mctx.beginPath(); mctx.moveTo(x, y - 9); mctx.lineTo(x + 9, y); mctx.lineTo(x, y + 9); mctx.lineTo(x - 9, y); mctx.fill();
    mctx.fillStyle = k.ruined ? '#7a7670' : k.owner === null ? '#e0c178' : TEAM_COLORS[k.owner]; mctx.fillRect(x - 3.5, y - 3.5, 7, 7);
  }
  // Baús conhecidos (dourado = raro, claro = comum; vazio some) e relíquias no chão
  if (G.relics) for (const c of [...G.relics.chests, ...G.relics.ground]) {
    if (!canSee(c)) continue;
    const k = c.kind === 'c' && lookOf(c);
    if (k && k.open && !k.relic) continue;
    const [x, y] = toMini(c.x + c.size / 2, c.y + c.size / 2);
    mctx.fillStyle = '#1b130a'; mctx.beginPath(); mctx.moveTo(x, y - 7); mctx.lineTo(x + 7, y); mctx.lineTo(x, y + 7); mctx.lineTo(x - 7, y); mctx.fill();
    mctx.fillStyle = !k || c.rare ? '#ffd65a' : '#f1ead8'; mctx.beginPath(); mctx.moveTo(x, y - 5); mctx.lineTo(x + 5, y); mctx.lineTo(x, y + 5); mctx.lineTo(x - 5, y); mctx.fill();
  }
  // Ataque recente: círculo vermelho piscando no local
  if (G.alertAt && G.time - G.alertAt.time < 12) {
    const [x, y] = toMini(G.alertAt.x, G.alertAt.y), pulse = 6 + (G.time * 2 % 1) * 10;
    mctx.strokeStyle = '#ff3b2f'; mctx.lineWidth = 2.5;
    mctx.beginPath(); mctx.arc(x, y, pulse, 0, Math.PI * 2); mctx.stroke();
  }
  // Retângulo do que a câmera está vendo
  mctx.strokeStyle = '#fff'; mctx.lineWidth = 1.5; mctx.beginPath();
  [[0, 0], [view.w, 0], [view.w, view.h], [0, view.h]].forEach(([sx, sy], i) => {
    const [x, y] = toMini(...screenToWorld(sx, sy));
    i ? mctx.lineTo(x, y) : mctx.moveTo(x, y);
  });
  mctx.closePath(); mctx.stroke();
}

// Clicar/arrastar no minimapa move a câmera
export function minimapJump(e) {
  const r = minimap.getBoundingClientRect();
  const px = (e.clientX - r.left) * minimap.width / r.width;
  const py = (e.clientY - r.top) * minimap.height / r.height;
  centerOn(...fromMini(px, py));
}
