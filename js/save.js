// =====================================================================
// SALVAR / CONTINUAR
// A partida é salva sozinha no aparelho (localStorage) a cada 20 s e
// quando você sai do app/aba. Na tela inicial aparece "Continuar".
// Ligações entre objetos (alvo de uma unidade, depósito...) viram
// {$ref: id} no arquivo e são religadas ao carregar.
// =====================================================================
import { initIntel } from './intel.js';
import { packMemory, unpackMemory, seedMemory } from './fog.js';
import { addStoneToOldMap } from './map.js';
import { MAP_SIZE as N, setMapSize, MODELS, civPair } from './config.js';
import { G, setGame, tileIndex, everyone, app } from './state.js';
import { fitTroops } from './entities.js';
import { isWall } from './relief.js';
import { markChest } from './reliquias.js';
import { markVillage } from './aldeias.js';

const KEY = 'cp_save';
export const CAMPAIGN_KEY = 'cp_save_campanha';   // a missão não apaga a partida comum
const SAVE_VERSION = 2;   // 2: base 4x4 e 5 eras (salvos antigos não servem)

// Campos que apontam para outra entidade
const REF_FIELDS = ['target', 'dropOff', 'tmBack'];
// Campos que não vale a pena salvar (são recalculados)
const SKIP_FIELDS = ['skip', 'dead'];

const ref = e => (e && typeof e === 'object' && e.id && e.kind) ? { $ref: e.id } : e;

function packEntity(e) {
  const o = {};
  for (const [k, v] of Object.entries(e)) {
    if (SKIP_FIELDS.includes(k)) continue;
    if (REF_FIELDS.includes(k)) o[k] = ref(v);
    else if (k === 'rally' && v) o[k] = { x: v.x, y: v.y, target: ref(v.target) };
    else o[k] = v;
  }
  return o;
}
// Árvore comum vira [id, x, y, madeira]: na Floresta densa grande são ~27 mil. As que têm algo a mais (Serraria) vão inteiras.
const TREE_KEYS = 'amount,id,kind,size,type,x,y';
const packResource = r => r.type === 'tree' && !r.dead && Object.keys(r).filter(k => !SKIP_FIELDS.includes(k)).sort().join() === TREE_KEYS ? [r.id, r.x, r.y, r.amount] : packEntity(r);
const unpackResource = r => Array.isArray(r) ? { id: r[0], kind: 'r', type: 'tree', x: r[1], y: r[2], size: 1, amount: r[3] } : r;

export function saveGame() {
  if (!G || app.testing || G.over || G.spectate || G.tutorial || G.egypt || !everyone().length) return false;   // Debug IAs e Tutorial não salvam
  const data = {
    v: SAVE_VERSION, savedAt: Date.now(), size: N,
    time: G.time, res: G.res, ai: G.ai, tech: G.tech, cityTech: G.cityTech, market: G.market, civ: G.civ, stats: G.stats, age: G.age, born: G.born, models: G.models, nextId: G.nextId,
    mission: G.mission || undefined, lastAlert: G.lastAlert, seen: G.seen || {}, map: G.map || null, fishOn: G.fishOn || undefined, probe: G.probe || undefined, bell: G.bell || undefined,
    faunaOn: G.faunaOn, faunaAgg: G.faunaAgg, faunaWant: G.faunaWant, faunaNear: G.faunaNear, faunaFlock: G.faunaFlock, faunaBeasts: G.faunaBeasts,
    groups: Object.fromEntries(Object.entries(G.groups || {}).map(([k, l]) => [k, l.map(e => e.id)])),
    tile: Array.from(G.tile), lane: G.lane ? Array.from(G.lane).join('') : undefined, rel: G.rel.some(v => v) ? Array.from(G.rel) : undefined, serra: G.serraOn ? Array.from(G.serra) : undefined, shade: Array.from(G.shade, v => Math.round(v * 1000) / 1000),
    trails: G.trails,
    fog: G.fog ? { on: G.fog.on, seen: Array.from(G.fog.seen).join(''), mem: packMemory() } : null,
    aiSeen: G.aiSeen ? Array.from(G.aiSeen).join('') : null,
    units: G.units.map(packEntity), fauna: (G.fauna || []).map(packEntity), guards: (G.guards || []).map(packEntity), relics: G.relics || undefined, villages: G.villages?.length ? G.villages : undefined, buildings: G.buildings.map(packEntity), resources: G.resources.map(packResource),
  };
  try { localStorage.setItem(G.mission ? CAMPAIGN_KEY : KEY, JSON.stringify(data)); return true; }
  catch { return false; }   // sem espaço / modo privado: ignora
}

export function savedInfo(key = KEY) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (d.v !== SAVE_VERSION) return null;
    return { level: d.ai.level, time: d.time, savedAt: d.savedAt, size: d.size || 48 };
  } catch { return null; }
}

export function clearSave(key = KEY) { localStorage.removeItem(key); }

// Recria G a partir do salvo. Devolve false se não deu.
export function loadGame(key = KEY) {
  let d;
  try { d = JSON.parse(localStorage.getItem(key)); } catch { return false; }
  if (!d || d.v !== SAVE_VERSION) return false;
  d.resources = d.resources.map(unpackResource);
  setMapSize(d.size || 48);   // save de antes dos tamanhos: mapa de 48

  const g = {
    time: d.time, res: d.res, ai: d.ai, tech: d.tech.map(t => ({ masonry: 0, ...t })), cityTech: d.cityTech || [{}, {}], market: d.market || null, civ: civPair(d.civ), stats: d.stats, age: d.age || [1, 1], nextId: d.nextId,
    tile: Uint8Array.from(d.tile), lane: d.lane ? Uint8Array.from(d.lane) : null, rel: d.rel ? Uint8Array.from(d.rel) : new Uint8Array(N * N), serra: d.serra ? Uint8Array.from(d.serra) : new Uint8Array(N * N), serraOn: !!d.serra, shade: Float32Array.from(d.shade),
    blocked: new Uint8Array(N * N), objectAt: new Array(N * N).fill(null),
    units: d.units, fauna: d.fauna || [], guards: d.guards || [], relics: d.relics || null, villages: d.villages || [], faunaOn: d.faunaOn, faunaAgg: d.faunaAgg, faunaWant: d.faunaWant, faunaNear: d.faunaNear, faunaFlock: d.faunaFlock, faunaBeasts: d.faunaBeasts, buildings: d.buildings, resources: d.resources, effects: [], selection: [],
    over: false, lastAlert: d.lastAlert ?? -99, placing: null, hover: null, seen: d.seen, map: d.map || null,
    mission: d.mission || null, trails: d.trails, groups: {}, fishOn: !!d.fishOn, probe: d.probe || null, bell: d.bell || null,
  };
  // água bloqueia; construções (menos fazenda) e recursos ocupam as casas
  for (let i = 0; i < N * N; i++) g.blocked[i] = g.tile[i] === 1 || isWall(g.rel[i]) || g.serra[i] ? 1 : 0;
  const byId = new Map();
  for (const e of [...g.units, ...g.fauna, ...g.guards, ...g.buildings, ...g.resources, ...g.villages]) byId.set(e.id, e);
  for (const b of g.buildings) for (const u of b.shelter || []) byId.set(u.id, u);   // abrigados continuam nos grupos
  for (const e of [...g.buildings, ...g.resources]) {
    for (let y = e.y; y < e.y + e.size; y++) for (let x = e.x; x < e.x + e.size; x++) {
      const i = tileIndex(x, y);
      g.objectAt[i] = e;
      if (!e.walkable || e.type === 'farm') g.blocked[i] = 1;
    }
  }
  if (g.relics) for (const c of g.relics.chests) markChest(c, g);
  for (const v of g.villages) markVillage(v, g);
  const unref = v => (v && v.$ref) ? byId.get(v.$ref) || null : v;
  for (const e of [...g.units, ...g.fauna, ...g.guards, ...g.buildings]) {
    for (const k of REF_FIELDS) if (k in e) e[k] = unref(e[k]);
    if (e.rally) e.rally.target = unref(e.rally.target);
  }
  for (const [k, ids] of Object.entries(d.groups || {})) g.groups[k] = ids.map(id => byId.get(id)).filter(Boolean);
  if (d.fog) {
    g.fog = { on: d.fog.on, seen: Uint8Array.from(d.fog.seen, c => c === '1' ? 1 : 0), vis: new Uint8Array(N * N), timer: 0, dirty: true };
  }
  g.born = d.born || [0, 0];
  if (!d.born) for (const u of g.units) if (u.type === 'villager') u.fem = g.born[u.team]++ % 2 === 1;   // save de antes da aldeã
  g.models = d.models || {};
  if (!d.models) for (const b of g.buildings) if (MODELS[b.type]) b.model = (g.models[b.type] ||= [0, 0])[b.team]++ % MODELS[b.type];   // save de antes dos modelos
  setGame(g);
  fitTroops(0); fitTroops(1);   // save de antes da evolução das tropas: vida e níveis certos
  // Lembrança dos prédios inimigos (save antigo: lembra como estão agora os já vistos)
  if (g.fog) { if (d.fog.mem) unpackMemory(d.fog.mem); else seedMemory(); }
  // Save de antes da pedra: 0 de pedra e jazidas nas casas livres
  if (!('stone' in g.res)) { g.res.stone = 0; g.ai.res.stone = 0; addStoneToOldMap(); }
  // Névoa do inimigo. Save antigo (antes dela): ele já conhecia o mapa todo.
  initIntel(d.aiSeen ? Uint8Array.from(d.aiSeen, c => c === '1' ? 1 : 0) : new Uint8Array(N * N).fill(1));
  return true;
}
