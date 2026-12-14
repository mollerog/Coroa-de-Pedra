// =====================================================================
// DEBUG CONSTRUÇÕES (vitrine de prédios)
// Todas as construções de uma era enfileiradas: Azul numa fileira e
// Vermelho na fileira da frente, uma de frente para a outra. Serve para
// comparar como cada time se distingue. Botões trocam a era (I a V).
// Cartão "Debug construções" em Nova partida. Roda como o Debug IAs (não
// salva, não aceita ordens), com as duas IAs dormindo: dá para andar, dar
// zoom e clicar num prédio para ver o nome. Barra #showcaseBar troca a era.
// =====================================================================
import { G, cam, app } from './state.js';
import { BUILDINGS, setMapSize } from './config.js';
import { generateMap } from './map.js';
import { addBuilding, addResource } from './entities.js';
import { createAIState } from './enemy.js';
import { initIntel } from './intel.js';
import { initFog } from './fog.js';
import { buildGround } from './render/ground.js';
import { redrawMinimapBase } from './render/minimap.js';
import { hideOverlay, refreshActions, updateUI } from './ui.js';

// Ordem na fileira (da esquerda para a direita na tela). 'seg-*' = trecho de 3 peças com portão no meio
const COLUNAS = ['base', 'house', 'farm', 'store', 'mine', 'market', 'deepmine', 'deepquarry',
  'barracks', 'stable', 'blacksmith', 'chapel', 'siege', 'tower', 'stonetower', 'seg-palisade', 'seg-wall'];
const lado = c => c.startsWith('seg-') ? 3 : c === 'base' ? 4 : BUILDINGS[c].size;
const ageOf = c => c === 'base' || c === 'seg-palisade' ? 1 : c === 'seg-wall' ? BUILDINGS.wall.age || 1 : BUILDINGS[c].age || 1;

// Fileira na horizontal da tela = diagonal (x+1, y-1) do mapa.
// O Vermelho fica FRENTE casas abaixo na tela (diagonal x+1, y+1), de frente para o Azul.
const FRENTE = 7, VAO = 1.2;      // FRENTE: distância entre os centros das duas fileiras (a Base tem 4)
const C0 = 48;                       // centro do mapa de 96
let fila = [];                       // centro de cada coluna na fileira (para a câmera)
export let eraAtual = 1;

function por(type, x, y, team, era) {
  const b = addBuilding(type, x, y, team, 1);
  b.era = era;
  return b;
}

function coluna(c, cx, cy, team, era) {
  const s = lado(c), x = Math.round(cx - s / 2), y = Math.round(cy - s / 2);
  if (c === 'base') return por(team ? 'camp' : 'keep', x, y, team, era);
  if (c === 'mine') { addResource('gold', x, y); return por('mine', x, y, team, era); }
  if (c.startsWith('seg-')) {   // trecho em linha (eixo x do mapa), portão no meio quando a era permite
    const peca = c.slice(4), portao = peca === 'wall' ? 'stonegate' : 'gate', yy = Math.round(cy);
    for (let k = 0; k < 3; k++) por(k === 1 && era >= (BUILDINGS[portao].age || 1) ? portao : peca, x + k, yy, team, era);
    return;
  }
  return por(c, x, y, team, era);
}

// Monta a vitrine de UMA era (1 a 5). Chamar de novo troca a era.
export function montarVitrine(era = 1, manterCamera = false) {
  eraAtual = era;
  const camAntes = { x: cam.x, y: cam.y, zoom: cam.zoom };
  setMapSize(96);
  generateMap(7, 'normal');
  G.tile.fill(0); G.blocked.fill(0); G.objectAt.fill(null);
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.stumps = [];
  G.title = false; G.over = false;
  G.age = [era, era];
  // Como o Debug IAs: não salva e não aceita ordens; as IAs nunca pensam
  G.spectate = true; G.showcase = true;
  G.aiBlue = createAIState('normal'); G.aiBlue.res = G.res;
  G.ai.thinkTimer = G.aiBlue.thinkTimer = 1e12;
  initIntel();

  const cols = COLUNAS.filter(c => era >= ageOf(c));
  const total = cols.reduce((t, c) => t + lado(c), 0) + VAO * (cols.length - 1);
  let t = -total / 2;                // posição ao longo da fileira, centrada no mapa
  fila = [];
  const cy0 = C0 - FRENTE / 2;   // centro da fileira azul ao longo de (x+1, y+1)
  for (const c of cols) {
    const s = lado(c), m = t + s / 2;
    // ao longo da fileira, quadrados de lado a e b precisam de (a + b) / 2 de distância em x e em y
    const bx = cy0 + m, by = cy0 - m;
    coluna(c, bx, by, 0, era);
    coluna(c, bx + FRENTE, by + FRENTE, 1, era);
    fila.push({ x: bx, y: by });
    t += s + VAO;
  }
  G.time = 12.3;
  initFog(false);
  buildGround();
  redrawMinimapBase();
  app.running = true; app.paused = false; app.selectMode = false; app.speed = 1;
  hideOverlay();
  refreshActions();
  updateUI();
  if (manterCamera) Object.assign(cam, camAntes); else olharFila(0.15, 0.8);
  barra();
  return { era, predios: G.buildings.length, colunas: cols.length };
}

// Câmera na fileira: k = 0 (começo, Base) a 1 (fim, muralhas)
export function olharFila(k, zoom = cam.zoom || 1) {
  const a = fila[0], b = fila[fila.length - 1];
  const x = a.x + (b.x - a.x) * k + FRENTE / 2, y = a.y + (b.y - a.y) * k + FRENTE / 2;
  cam.zoom = zoom;
  cam.x = (x - y) * 32;
  cam.y = (x + y) * 16;
}

// Barra flutuante: legenda e botões das eras (só aparece com #app.showcase, ver style.css)
function barra() {
  let el = document.getElementById('showcaseBar');
  if (!el) {
    el = document.createElement('div');
    el.id = 'showcaseBar';
    document.getElementById('view').appendChild(el);
    el.onclick = e => { const b = e.target.closest('[data-era]'); if (b) montarVitrine(+b.dataset.era, true); };
  }
  el.innerHTML = `<span><b class="t0">Azul</b> atrás · <b class="t1">Vermelho</b> na frente · Era</span>` +
    ['I', 'II', 'III', 'IV', 'V'].map((n, k) => `<button data-era="${k + 1}" class="${k + 1 === eraAtual ? 'main' : ''}">${n}</button>`).join('');
}
