// Expansão egípcia de TESTE (modo "Debug expansão", pedido do Gabriel 25/12/2026): as tropas, os chefões
// e as construções aprovados contra 10 inimigos. Fora do jogo base: os tipos só entram em UNITS/DEF quando a arena é aberta,
// nada treina essas tropas, não há IA nem save.
import { G, cam, app, view, tileIndex } from './state.js';
import { MAP_SIZE, UNITS, SIGHT, DEF, setMapSize } from './config.js';
import { generateMap } from './map.js';
import { addUnit } from './entities.js';
import { initIntel } from './intel.js';
import { initFog } from './fog.js';
import { buildGround } from './render/ground.js';
import { redrawMinimapBase } from './render/minimap.js';
import { ICONS } from './render/icons.js';
import { egyptIcon } from './render/egypt-art.js';
import { refreshActions, updateUI, hideOverlay, toast } from './ui.js';

export const EGYPT_UNITS = {
  eg_guard: { name: 'Guarda de khopesh', short: 'Khopesh', hp: 90, spd: 1.45, dmg: 8, rng: 1, cd: 1.1, melee: true, barH: 36, strong: 'Infantaria: segura a frente' },
  eg_medjai: { name: 'Arqueiro medjai', short: 'Medjai', hp: 40, spd: 1.6, dmg: 6, rng: 6, cd: 1.4, barH: 36, strong: 'Atira de longe · frágil de perto' },
  eg_mummy: { name: 'Enfaixado', hp: 110, spd: 0.95, dmg: 6, rng: 1, cd: 1.4, melee: true, barH: 34, strong: 'Lento e resistente' },
  eg_serpopard: { name: 'Serpopardo', short: 'Serpop.', hp: 75, spd: 2.3, dmg: 8, rng: 1.4, cd: 1.2, melee: true, barH: 44, strong: 'Rápido: bote com o pescoço' },
  eg_cobra: { name: 'Naja do faraó', short: 'Naja', hp: 40, spd: 1.4, dmg: 8, rng: 4.5, cd: 2.0, barH: 34, strong: 'Cospe veneno de longe' },
  eg_apophis: { name: 'Apófis, a serpente do caos', short: 'Apófis', hp: 700, spd: 1.6, dmg: 22, rng: 2, cd: 1.6, melee: true, splash: 1, big: true, barH: 105, strong: 'Chefão: bote longo com o pescoço' },
  eg_sobek: { name: 'Crocodilo de Sobek', short: 'Sobek', hp: 800, spd: 1.3, dmg: 24, rng: 1.6, cd: 1.8, melee: true, splash: 1.2, big: true, barH: 92, strong: 'Chefão: resistente, mordida forte' },
  eg_ammit: { name: 'Ammit, a Devoradora', short: 'Ammit', hp: 900, spd: 1.0, dmg: 30, rng: 1.5, cd: 2.2, melee: true, splash: 1.5, big: true, barH: 140, strong: 'Chefão: lenta, mordida que fere quem está em volta' },
  eg_sekhmet: { name: 'Leoa de Sekhmet', short: 'Sekhmet', hp: 600, spd: 2.2, dmg: 18, rng: 1.3, cd: 0.9, melee: true, splash: 1, big: true, barH: 140, strong: 'Chefona: rápida e ataca sem parar' },
};
// os 10 inimigos (tipos do jogo)
export const FOES = [['soldier', 4], ['archer', 4], ['cavalry', 2]];

function register() {
  for (const [t, d] of Object.entries(EGYPT_UNITS)) {
    if (UNITS[t]) continue;
    SIGHT[t] = d.big || d.rng >= 4 ? 8 : 6.5;
    UNITS[t] = DEF[t] = { ...d, cost: {}, time: 0, pop: 0, noConvert: true, egypt: true };
  }
  for (const t of Object.keys(EGYPT_UNITS)) if (!ICONS[t]) ICONS[t] = egyptIcon(t);
}

export function montarArena() {
  setMapSize(48);
  generateMap(7, 'egito');
  register();
  const C = MAP_SIZE >> 1;
  G.tile = G.tile.slice().fill(2);   // array novo: o cache de terra firme (pathfinding) se refaz
  G.blocked.fill(0); G.objectAt.fill(null);
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.stumps = []; G.fauna = []; G.guards = []; G.relics = null; G.villages = [];
  G.desertGround = new Set(G.tile.keys()); G.seaGround = G.lane = null;
  G.title = false; G.over = false; G.egypt = { won: false };
  G.age = [4, 4];
  G.ai.thinkTimer = 1e12;
  initIntel();
  G.aiVis = G.aiVis0 = null;   // sem IA pensando aqui: os inimigos enxergam o que está perto
  // construções ao fundo (só cenário: ocupam as casas). u = lado na tela, v = fundo (negativo = atrás)
  const prop = (art, size, u, v, h, name) => ({ kind: 'p', art, size, x: Math.round(C + u + v - size / 2), y: Math.round(C - u + v - size / 2), h, name });
  G.egypt.props = [
    prop('pyramid', 3, -8, -13.6, 110, 'Pirâmide pequena (3x3)'), prop('pyramid', 5, -2.5, -15, 182, 'Pirâmide grande (5x5)'),
    prop('temple', 4, 4, -13.5, 135, 'Templo em terraços (4x4)'), prop('house', 3, -7.8, -9.8, 85, 'Casa de embalsamar (3x3)'),
    prop('colossus', 2, 0.5, -9, 140, 'Colosso sentado (2x2)'), prop('obelisk', 2, 8, -9.5, 190, 'Obelisco (2x2)'),
  ];
  for (const p of G.egypt.props) for (let y = p.y; y < p.y + p.size; y++) for (let x = p.x; x < p.x + p.size; x++) G.blocked[tileIndex(x, y)] = 1;
  // as duas tropas frente a frente: na tela, a sua à esquerda e a inimiga à direita.
  // u = direção "para o inimigo" (+x −y), v = ao longo da linha (+x +y)
  const put = (type, team, u, v, face) => {
    const e = addUnit(type, C + u + v + 0.5, C - u + v + 0.5, team);
    e.face = face;
    return e;
  };
  const LINHAS = [['eg_guard', -3, 4], ['eg_mummy', -3.5, 3], ['eg_serpopard', -4.5, 3], ['eg_medjai', -5, 4], ['eg_cobra', -6, 3]];
  const fila = { eg_guard: -2, eg_mummy: 2, eg_serpopard: -2, eg_medjai: -1, eg_cobra: 1.5 };
  for (const [t, u, n] of LINHAS) for (let i = 0; i < n; i++) put(t, 0, u, fila[t] + i - (n - 1) / 2, 1);
  put('eg_apophis', 0, -7.5, -2.5, 1);
  put('eg_sobek', 0, -7.5, 2.5, 1);
  put('eg_ammit', 0, -5.5, -5.5, 1);
  put('eg_sekhmet', 0, -4.5, 5.5, 1);
  FOES.forEach(([t, n], l) => { for (let i = 0; i < n; i++) put(t, 1, 3 + l, i - (n - 1) / 2, -1); });
  initFog(false);
  buildGround();
  redrawMinimapBase();
  app.running = true; app.paused = false; app.frozen = false; app.selectMode = false; app.speed = 1;
  cam.zoom = view.w < 500 ? 0.5 : view.w < 700 || view.h < 450 ? 0.5 : Math.max(0.6, Math.min(1, view.h / 1120));
  cam.x = 0; cam.y = C * 32 - (view.h < 500 ? 70 : 210);   // tela baixa: a briga vale mais que o fundo
  hideOverlay();
  refreshActions();
  updateUI();
  toast('Debug expansão: selecione sua tropa e ataque os 10 inimigos', 1);
}

export function tickArena() {
  if (!G.egypt.won && !G.units.some(u => u.team === 1)) { G.egypt.won = true; toast('Os 10 inimigos caíram. Recomece pelo menu de pausa', 2); }
}
