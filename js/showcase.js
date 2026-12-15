// =====================================================================
// DEBUG CONSTRUÇÕES (vitrine de prédios)
// TODOS os prédios em qualquer era (mesmo os que ainda não existem nela),
// em 4 fileiras: Azul e, de frente, Vermelho; depois os dois espelhados
// (o outro lado do prédio). Variações: Mina no ouro e na pedra, portões
// simples e largos, Base inimiga. A barra #showcaseBar troca a era e liga
// pesquisas com visual (Seteiras, Arado, Rotação, Alvenaria III), o estado "em obra", o
// dano (inteiro, danificado, muito danificado, ruína) e
// "Só da era" (esconde o que ainda não se constrói naquela era).
// Cartão "Debug construções" em Nova partida. Roda como o Debug IAs (não
// salva, não aceita ordens), com as duas IAs dormindo.
// =====================================================================
import { G, cam, app, view } from './state.js';
import { BUILDINGS, setMapSize } from './config.js';
import { generateMap } from './map.js';
import { addBuilding, addResource } from './entities.js';
import { createAIState } from './enemy.js';
import { initIntel } from './intel.js';
import { initFog } from './fog.js';
import { buildGround } from './render/ground.js';
import { redrawMinimapBase } from './render/minimap.js';
import { hideOverlay, refreshActions, updateUI } from './ui.js';

// Colunas da esquerda para a direita na tela. Trechos de muralha/paliçada
// (eixo x do mapa): p = peça, g = portão, G = peça de portão largo.
const COLUNAS = [
  'base', 'camp', 'house', 'farm', 'store', 'mine', 'mine-stone', 'market', 'deepmine', 'deepquarry',
  'barracks', 'stable', 'blacksmith', 'masonry', 'chapel', 'siege', 'tower', 'stonetower',
  'seg:palisade:pgp', 'seg:palisade:pGGGp', 'seg:wall:pgp', 'seg:wall:pGGGp',
];
const lado = c => c.startsWith('seg:') ? c.split(':')[2].length : c === 'base' || c === 'camp' ? 4 : BUILDINGS[c.replace('-stone', '')].size;
const espelha = c => c !== 'farm';   // fazenda não espelha; muralha e portão não espelham, mas nas fileiras de baixo aparecem virados (eixo y)

// Fileira na horizontal da tela = diagonal (x+1, y-1) do mapa; as fileiras
// seguintes descem na tela (diagonal x+1, y+1). Distância entre centros:
const LINHAS = [   // [deslocamento, time, espelhado]
  [0, 0, false], [7, 1, false],     // Azul e, de frente, Vermelho
  [17, 0, true], [24, 1, true],     // os mesmos espelhados
];
const VAO = 1.2;
const C0 = 96;                       // centro do mapa de 192 (a vitrine não cabe no de 96)
let fila = [];                       // centro de cada coluna na 1ª fileira (para a câmera)
export let eraAtual = 1;
export const opcoes = { daEra: false, pesquisas: false, obra: false, dano: 0 };
// Botão Dano (6B): inteiro → danificado (70%) → muito danificado (35%) → ruína
const DANO = ['Inteiro', 'Danificado', 'Muito danificado', 'Ruína'], VIDA = [1, 0.7, 0.35];
// Era em que cada tipo passa a existir (Base e Casa: I)
const ageOfType = t => BUILDINGS[t].age || 1;
const existe = (c, era) => !opcoes.daEra || era >= (c === 'base' || c === 'camp' ? 1 : c.startsWith('seg:') ? ageOfType(c.split(':')[1]) : ageOfType(c.replace('-stone', '')));

function por(type, x, y, team, era, extra) {
  const b = addBuilding(type, x, y, team, 1);
  Object.assign(b, { era }, extra);
  if (opcoes.obra) { b.progress = 0.55; b.hp = b.maxHp * 0.55; }
  else if (opcoes.dano < 3) b.hp = b.maxHp * VIDA[opcoes.dano];
  return b;
}

function coluna(c, cx, cy, team, era, flip) {
  const s = lado(c), x = Math.round(cx - s / 2), y = Math.round(cy - s / 2), extra = flip ? { flip: true } : {};
  if (c === 'base') return por('keep', x, y, team, era, extra);
  if (c === 'camp') return por('camp', x, y, team, era, extra);
  if (c.startsWith('mine')) { addResource(c === 'mine' ? 'gold' : 'stone', x, y); return por('mine', x, y, team, era, extra); }
  if (c.startsWith('seg:')) {
    const [, peca, molde] = c.split(':'), portao = peca === 'wall' ? 'stonegate' : 'gate';
    // fileiras de cima: trecho no eixo x; de baixo (flip): virado, no eixo y (tecla R no jogo)
    const ax = flip ? 'y' : 'x', fixo = Math.round(flip ? cx : cy), ini = flip ? y : x;
    const at = k => flip ? [fixo, ini + k] : [ini + k, fixo];
    const meio = ini + molde.indexOf('G') + 1, largo = [];
    const largoOk = !opcoes.daEra || era >= ageOfType(peca === 'wall' ? 'widestonegate' : 'widegate');
    const portaoOk = !opcoes.daEra || era >= ageOfType(portao);
    if (molde.includes('G') && !largoOk) return;   // "Só da era": portão largo ainda não existe
    [...molde].forEach((m, k) => {
      const b = por(m === 'p' || !portaoOk ? peca : portao, ...at(k), team, era, { dir: flip ? 1 : 0 });
      if (m === 'G' && portaoOk) largo.push(b);
    });
    if (largo.length) largo.forEach((b, i) => Object.assign(b, { wg: largo[1].id, wi: i - 1, wax: ax, wcx: flip ? fixo : meio, wcy: flip ? meio : fixo }));
    return;
  }
  return por(c, x, y, team, era, extra);
}

// Monta a vitrine de UMA era (1 a 5). Chamar de novo troca a era.
export function montarVitrine(era = 1, manterCamera = false) {
  eraAtual = era;
  const camAntes = { x: cam.x, y: cam.y, zoom: cam.zoom };
  setMapSize(192);
  generateMap(7, 'normal');
  G.tile.fill(0); G.blocked.fill(0); G.objectAt.fill(null);
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.stumps = [];
  G.title = false; G.over = false;
  G.age = [era, era];
  // Como o Debug IAs: não salva e não aceita ordens; as IAs nunca pensam
  G.spectate = true; G.showcase = true;
  G.aiBlue = createAIState('normal'); G.aiBlue.res = G.res;
  G.ai.thinkTimer = G.aiBlue.thinkTimer = 1e12;
  const tec = opcoes.pesquisas ? { arrowslits: true, plow: true, rotation: true } : {};
  G.cityTech = [{ ...tec }, { ...tec }];
  for (const t of G.tech) t.masonry = opcoes.pesquisas ? 3 : 0;   // Alvenaria reforçada nível III (talude) com Pesquisas ligado
  initIntel();

  const total = COLUNAS.reduce((t, c) => t + lado(c), 0) + VAO * (COLUNAS.length - 1);
  let t = -total / 2;                // posição ao longo da fileira, centrada no mapa
  fila = [];
  const c0 = C0 - 12;                // as 4 fileiras ficam em volta do centro
  for (const c of COLUNAS) {
    const s = lado(c), m = t + s / 2;
    for (const [d, team, flip] of LINHAS) if ((!flip || espelha(c)) && existe(c, era)) coluna(c, c0 + m + d, c0 - m + d, team, era, flip);
    fila.push({ x: c0 + m, y: c0 - m });
    t += s + VAO;
  }
  if (opcoes.dano === 3 && !opcoes.obra) {   // ruínas paradas no lugar de cada prédio (sem kill: a Base daria fim de jogo)
    for (const b of G.buildings) G.effects.push({ kind: 'ruin', x: b.x, y: b.y, size: b.size, type: b.type, seed: b.id, era, t: 1, duration: Infinity });
    G.buildings = [];
  }
  G.time = 12.3;
  initFog(false);
  buildGround();
  redrawMinimapBase();
  app.running = true; app.paused = false; app.selectMode = false; app.speed = 1;
  hideOverlay();
  refreshActions();
  updateUI();
  if (manterCamera) Object.assign(cam, camAntes); else olharFila(0.08, view.w < 700 ? 0.5 : 0.75);
  barra();
  return { era, predios: G.buildings.length, colunas: COLUNAS.length };
}

// Câmera na fileira: k = 0 (começo, Base) a 1 (fim, muralhas), entre o Azul e o Vermelho
export function olharFila(k, zoom = cam.zoom || 1) {
  const a = fila[0], b = fila[fila.length - 1];
  const x = a.x + (b.x - a.x) * k + 5, y = a.y + (b.y - a.y) * k + 5;
  cam.zoom = zoom;
  cam.x = (x - y) * 32;
  cam.y = (x + y) * 16;
}

// Barra flutuante: legenda, eras e opções (só aparece com #app.showcase, ver style.css)
function barra() {
  let el = document.getElementById('showcaseBar');
  if (!el) {
    el = document.createElement('div');
    el.id = 'showcaseBar';
    document.getElementById('view').appendChild(el);
    el.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.era) montarVitrine(+b.dataset.era, true);
      else if (b.dataset.dano) { opcoes.dano = (opcoes.dano + 1) % DANO.length; montarVitrine(eraAtual, true); }
      else { opcoes[b.dataset.op] = !opcoes[b.dataset.op]; montarVitrine(eraAtual, true); }
    };
  }
  const op = (k, n) => `<button data-op="${k}" class="${opcoes[k] ? 'main' : ''}">${n}</button>`;
  el.innerHTML = `<span><b class="t0">Azul</b> × <b class="t1">Vermelho</b> · Era</span>` +
    ['I', 'II', 'III', 'IV', 'V'].map((n, k) => `<button data-era="${k + 1}" class="${k + 1 === eraAtual ? 'main' : ''}">${n}</button>`).join('') +
    op('daEra', 'Só da era') + op('pesquisas', 'Pesquisas') + op('obra', 'Obra') +
    `<button data-dano="1" class="${opcoes.dano ? 'main' : ''}">Dano: ${DANO[opcoes.dano]}</button>`;
}
