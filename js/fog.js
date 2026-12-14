// =====================================================================
// NÉVOA DE GUERRA
// seen[i] = 1: você já viu essa casa (o terreno e os recursos aparecem)
// vis[i]  = 1: alguma unidade/construção sua está vendo agora
//              (só aqui aparecem as unidades inimigas)
// Casas nunca vistas ficam pretas; vistas mas fora da visão, escurecidas.
// A névoa vale só para você: o inimigo (IA) joga sem ela.
// =====================================================================
import { MAP_SIZE as N, SIGHT } from './config.js';
import { G, tileIndex, inBounds } from './state.js';

export const fogOn = () => !!(G && G.fog && G.fog.on);

// team: de quem são os olhos (0 = você; no Debug IAs, o lado escolhido).
// seen: começa com o que esse lado já viu (Debug IAs troca de lado no meio)
export function initFog(on, team = 0, seen = null) {
  G.fog = { on, team, seen: seen ? Uint8Array.from(seen) : new Uint8Array(N * N), vis: new Uint8Array(N * N), timer: 0, dirty: true };
  updateFog(0, true);
}

function stamp(f, cx, cy, r) {
  const r2 = r * r;
  const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(N - 1, Math.floor(cy + r));
  const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(N - 1, Math.floor(cx + r));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
    if (dx * dx + dy * dy > r2) continue;
    const i = y * N + x;
    f.vis[i] = 1;
    if (!f.seen[i]) { f.seen[i] = 1; f.dirty = true; }
  }
}

// Recalcula 5 vezes por segundo (barato: só ~50 círculos pequenos)
export function updateFog(dt, force = false) {
  const f = G && G.fog;
  if (!f || !f.on) return;
  f.timer -= dt;
  if (f.timer > 0 && !force) return;
  f.timer = 0.2;
  f.vis.fill(0);
  for (const u of G.units) if (u.team === (f.team || 0)) stamp(f, u.x, u.y, SIGHT[u.type] || SIGHT.default);
  for (const b of G.buildings) if (b.team === (f.team || 0)) stamp(f, b.x + b.size / 2, b.y + b.size / 2, (SIGHT[b.type] || SIGHT.default) + b.size / 2);
}

const at = (arr, x, y) => { x = Math.floor(x); y = Math.floor(y); return inBounds(x, y) && arr[tileIndex(x, y)] === 1; };
export const tileVisible = (x, y) => !fogOn() || at(G.fog.vis, x, y);
export const tileSeen = (x, y) => !fogOn() || at(G.fog.seen, x, y);

// Dá para ver esta entidade? Suas: sempre. Unidades inimigas: só dentro
// da visão. Construções e recursos: se alguma casa deles já foi vista.
export function canSee(e) {
  if (!fogOn() || e.team === (G.fog.team || 0)) return true;
  if (e.kind === 'u') return tileVisible(e.x, e.y);
  for (let j = e.y; j < e.y + e.size; j++) for (let i = e.x; i < e.x + e.size; i++) if (at(G.fog.seen, i, j)) return true;
  return false;
}
