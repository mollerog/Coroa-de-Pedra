// =====================================================================
// NÉVOA DE GUERRA
// seen[i] = 1: você já viu essa casa (o terreno e os recursos aparecem)
// vis[i]  = 1: alguma unidade/construção sua está vendo agora
//              (só aqui aparecem as unidades inimigas)
// Casas nunca vistas ficam pretas; vistas mas fora da visão, escurecidas.
// A névoa vale só para você: o inimigo (IA) joga sem ela.
// =====================================================================
import { MAP_SIZE as N, SIGHT, VILLAGE } from './config.js';
import { G, tileIndex, inBounds, sightOf, monBonus } from './state.js';

export const fogOn = () => !!(G && G.fog && G.fog.on);

// team: de quem são os olhos (0 = você; no Debug IAs, o lado escolhido).
// seen: começa com o que esse lado já viu (Debug IAs troca de lado no meio)
export function initFog(on, team = 0, seen = null) {
  G.fog = { on, team, seen: seen ? Uint8Array.from(seen) : new Uint8Array(N * N), vis: new Uint8Array(N * N), timer: 0, dirty: true, mem: new Map() };
  if (seen) seedMemory();   // Debug IAs trocou de lado: o que já foi visto fica lembrado como está agora
  updateFog(0, true);
}

// ---------------------------------------------------------------------
// MEMÓRIA DE PRÉDIO INIMIGO (decisão de 14/12): fora da visão, o prédio
// inimigo aparece como foi visto da última vez (vida, obra, era), não ao
// vivo. G.fog.mem: id -> cópia rasa (só números, textos e sim/não) com a
// era fixada e real = o prédio de verdade. A cópia é atualizada enquanto
// alguma casa do prédio está à vista e some quando você vê o lugar sem ele.
// Prédio novo feito na névoa só aparece quando for visto.
// ---------------------------------------------------------------------
const lotVisible = e => { for (let j = e.y; j < e.y + e.size; j++) for (let i = e.x; i < e.x + e.size; i++) if (at(G.fog.vis, i, j)) return true; return false; };
const lotSeen = e => { for (let j = e.y; j < e.y + e.size; j++) for (let i = e.x; i < e.x + e.size; i++) if (at(G.fog.seen, i, j)) return true; return false; };
function remember(b) {
  const m = G.fog.mem;
  let snap = m.get(b.id);
  if (!snap) { snap = { ghost: true, queue: [] }; m.set(b.id, snap); }
  for (const [k, v] of Object.entries(b)) if (v === null || typeof v !== 'object') snap[k] = v;
  snap.era = b.era || (G.age ? G.age[b.team] : 1);
  snap.real = b;
  return snap;
}
// Save antigo ou troca de lado: lembra como está agora o que já foi visto
export function seedMemory() {
  const f = G.fog, mine = f.team || 0;
  f.mem = new Map();
  for (const b of G.buildings) if (b.team !== mine && !b.dead && lotSeen(b)) remember(b);
}
// Save: as cópias sem a ligação com o prédio de verdade
export const packMemory = () => G.fog && G.fog.mem ? [...G.fog.mem.values()].map(({ real, ...s }) => s) : [];
export function unpackMemory(list) {
  G.fog.mem = new Map();
  const byId = new Map(G.buildings.map(b => [b.id, b]));
  for (const s of list) G.fog.mem.set(s.id, Object.assign(s, { ghost: true, queue: [], real: byId.get(s.id) || { dead: true } }));
}
function updateMemory() {
  const f = G.fog, mine = f.team || 0;
  if (!f.mem) seedMemory();
  for (const b of G.buildings) if (b.team !== mine && !b.dead && lotVisible(b)) remember(b);
  for (const [id, s] of f.mem) if ((s.real.dead || !G.buildings.includes(s.real)) && lotVisible(s)) f.mem.delete(id);
}
// Prédio inimigo como você o conhece: ao vivo à vista; senão a lembrança (ou nada)
export function fogView(b) {
  if (!fogOn() || b.kind !== 'b' || b.team === (G.fog.team || 0) || b.ghost || lotVisible(b)) return b;
  return G.fog.mem.get(b.id) || b;
}
// Lembranças que não estão à vista agora (o desenho e o minimapa usam no lugar do prédio de verdade)
export function memories() {
  if (!fogOn() || !G.fog.mem) return [];
  const out = [];
  for (const s of G.fog.mem.values()) if (!lotVisible(s)) out.push(s);
  return out;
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
  const mk = 1 + monBonus(f.team || 0, 'sight');   // Monumento do Saber
  for (const u of G.units) if (u.team === (f.team || 0)) stamp(f, u.x, u.y, (SIGHT[u.type] || SIGHT.default) * mk);
  for (const b of G.buildings) if (b.team === (f.team || 0)) stamp(f, b.x + b.size / 2, b.y + b.size / 2, sightOf(b) * mk + b.size / 2);
  for (const v of G.villages || []) if (v.owner === (f.team || 0)) stamp(f, v.x + v.size / 2, v.y + v.size / 2, VILLAGE.sight * mk);
  updateMemory();
}

const at = (arr, x, y) => { x = Math.floor(x); y = Math.floor(y); return inBounds(x, y) && arr[tileIndex(x, y)] === 1; };
export const tileVisible = (x, y) => !fogOn() || at(G.fog.vis, x, y);
export const tileSeen = (x, y) => !fogOn() || at(G.fog.seen, x, y);

// Dá para ver esta entidade? Suas: sempre. Unidades inimigas: só dentro
// da visão. Prédio inimigo de verdade: só à vista (fora dela, quem aparece
// é a lembrança, ver memories). Recursos: se alguma casa já foi vista.
export function canSee(e) {
  if (!fogOn() || e.team === (G.fog.team || 0)) return true;
  if ((e.kind === 'a' || e.kind === 'u') && e.hid) return false;   // fera de tocaia, Tigre e Pantera de guerra do outro time
  if (e.kind === 'u' || e.kind === 'a') return tileVisible(e.x, e.y);
  if (e.kind === 'b') return e.ghost ? true : lotVisible(e);
  for (let j = e.y; j < e.y + e.size; j++) for (let i = e.x; i < e.x + e.size; i++) if (at(G.fog.seen, i, j)) return true;
  return false;
}
