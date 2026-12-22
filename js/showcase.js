// =====================================================================
// DEBUG CONSTRUÇÕES (vitrine de prédios)
// TODOS os prédios em qualquer era (mesmo os que ainda não existem nela),
// em 4 fileiras: Azul e, de frente, Vermelho; depois os dois espelhados
// (o outro lado do prédio). Variações: Mina no ouro e na pedra, portões
// simples e largos, Base inimiga. A barra #showcaseBar troca a era e liga
// pesquisas com visual (Seteiras, Arado, Rotação, Alvenaria III), o estado "em obra", o
// dano (inteiro, danificado, muito danificado, ruína), Recursos (seção atrás
// dos prédios: árvores, jazidas, frutas e toco, todos com rótulo) e
// "Só da era" (esconde o que ainda não se constrói naquela era).
// Cartão "Debug construções" em Nova partida. Roda como o Debug IAs (não
// salva, não aceita ordens), com as duas IAs dormindo.
// =====================================================================
import { G, cam, app, view, tileIndex } from './state.js';
import { BUILDINGS, DEF, SHIPS, setMapSize } from './config.js';
import { generateMap } from './map.js';
import { addBuilding, addResource, addUnit } from './entities.js';
import { addAnimal } from './fauna.js';
import { createAIState } from './enemy.js';
import { initIntel } from './intel.js';
import { initFog } from './fog.js';
import { buildGround } from './render/ground.js';
import { redrawMinimapBase } from './render/minimap.js';
import { hideOverlay, refreshActions, updateUI } from './ui.js';

// Colunas da esquerda para a direita na tela. Trechos de muralha/paliçada
// (eixo x do mapa): p = peça, g = portão, G = peça de portão largo.
const COLUNAS = [
  'base', 'camp', 'house', 'farm', 'mill', 'sawmill', 'dock', 'store', 'outpost', 'mine', 'mine-stone', 'market', 'deepmine', 'deepquarry',
  'barracks', 'archery', 'stable', 'blacksmith', 'masonry', 'library', 'chapel', 'temple', 'siege', 'citadel', 'mon_abund', 'mon_guerra', 'mon_saber', 'tower', 'stonetower', 'watch',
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
  if (c === 'sawmill') { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) addResource('tree', x + i, y + j); return por('sawmill', x, y, team, era, extra); }   // 4 árvores sob a serraria
  if (c === 'dock') {   // faixa de água na frente (+y), com um barco e um cardume
    for (let j = y + 3; j < y + 8; j++) for (let i = x - 1; i <= x + 3; i++) { const k = tileIndex(i, j); G.tile[k] = 1; G.blocked[k] = 1; }
    const d = por('dock', x, y, team, era, extra);
    const u = addUnit('fishboat', x + 0.5, y + 5.5, team); u.manual = true; u.carry = 8; u.carryType = 'food';
    addResource('fish', x + 2, y + 6);
    return d;
  }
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

// Seção de recursos (só visual): fileiras ATRÁS dos prédios, cada item com rótulo.
// Linhas: [d (deslocamento como em LINHAS), paridade (x+y; muda a forma da jazida e do arbusto), itens]
const ESP = [['pine', 'Pinheiro'], ['oak', 'Carvalho'], ['birch', 'Bétula']];
const ESP_DESERTO = [['acacia', 'Acácia'], ['palm', 'Palmeira'], ['scrub', 'Arbusto seco']];
const EST = [['cheia', 400], ['3/4', 250], ['meia', 150], ['quase no fim', 50]];
const FRU = [['6 cachos', 150], ['4 cachos', 100], ['2 cachos', 50], ['1 cacho', 10]];
const BICHOS = [['rabbit', 'Coelho'], ['deer', 'Veado'], ['gazelle', 'Gazela'], ['boar', 'Javali'], ['moose', 'Alce'], ['camel', 'Camelo'], ['wolf', 'Lobo']];
const RECURSOS = [
  { d: -8, par: 0, itens: ESP.flatMap(([e, n]) => [0, 1, 2, 3].map(v => ({ tipo: 'tree', e, v, t: `${n} ${v + 1}` }))) },
  { d: -28, par: 0, itens: ESP_DESERTO.flatMap(([e, n]) => [0, 1, 2, 3].map(v => ({ tipo: 'tree', e, v, t: `${n} ${v + 1}` }))) },
  { d: -12, par: 0, itens: [['gold', 'Ouro'], ['stone', 'Pedra']].flatMap(([tipo, n]) => EST.map(([nm, amount]) => ({ tipo, amount, t: `${n} A`, t2: nm }))) },
  { d: -16, par: 1, itens: [['gold', 'Ouro'], ['stone', 'Pedra']].flatMap(([tipo, n]) => EST.map(([nm, amount]) => ({ tipo, amount, t: `${n} B`, t2: nm }))) },
  { d: -20, par: 0, itens: [...FRU.map(([nm, amount]) => ({ tipo: 'berry', amount, t: 'Frutas A', t2: nm })), { tipo: 'stump', t: 'Toco', t2: 'árvore cortada' }] },
  { d: -32, par: 0, itens: [['cheio', 350], ['médio', 200], ['quase no fim', 60]].map(([nm, amount]) => ({ tipo: 'fish', amount, t: 'Cardume', t2: nm })) },
  ...[['galley', -37], ['siegeship', -54], ['transport', -60]].map(([navio, d]) => ({ d, par: 0, passo: 6, itens: [0, 1].flatMap(team => SHIPS[navio].tiers.map((g, tier) => ({ navio, tier, team, t: g.name, t2: team ? 'Vermelho' : 'Azul' }))) })),
  { d: -24, par: 1, itens: FRU.map(([nm, amount]) => ({ tipo: 'berry', amount, t: 'Frutas B', t2: nm })) },
  // Caça (BICHOS): parado, andando e correndo/atacando de cada bicho, e a carcaça fresca e estragando
  { d: -44, par: 0, itens: BICHOS.flatMap(([a, n]) => [['parado', 'idle', 1], ['andando', 'walk', 1], ['correndo', 'run', -1]].map(([nm, modo, face]) => ({ tipo: 'animal', a, modo, face, t: n, t2: nm }))) },
  { d: -48, par: 0, itens: BICHOS.flatMap(([a, n]) => [['fresca', 0], ['estragando', 80], ['podre', 115]].map(([nm, rotT]) => ({ tipo: 'carcass', a, rotT, t: 'Carcaça: ' + n.toLowerCase(), t2: nm }))) },
];
function montarRecursos() {
  G.showcaseLabels = [];
  const c0 = C0 - 12;
  for (const { d, par, itens, passo = 3 } of RECURSOS) itens.forEach((it, k) => {
    const m = (k - Math.floor(itens.length / 2)) * passo, x = Math.round(c0 + m + d), y = Math.round(c0 - m + d) + par;
    if (it.navio) {   // navio de guerra: um por nível, na água
      for (let j = y - 2; j <= y + 2; j++) for (let i = x - 2; i <= x + 2; i++) { const q = tileIndex(i, j); G.tile[q] = 1; G.blocked[q] = 1; }
      const u = addUnit(it.navio, x + 0.5, y + 0.5, it.team); u.tier = it.tier; u.stance = 'none';
    } else if (it.tipo === 'stump') G.stumps.push([x, y]);
    else if (it.tipo === 'animal') {
      const a = addAnimal(it.a, x + 0.5, y + 0.5, 0);
      a.face = it.face; a.walking = it.modo !== 'idle'; a.state = it.modo === 'run' ? 'chase' : 'idle'; if (it.modo === 'run') a.attackAnim = 0.15;
    } else {
      if (it.tipo === 'carcass') { const r = addResource('carcass', x, y); r.from = it.a; r.rotT = it.rotT; r.walkable = true; r.amount = Math.round(DEF[it.a].food * 0.6); G.showcaseLabels.push({ x: x + 0.5, y: y + 0.5, t: it.t, t2: it.t2 }); return; }
      if (it.tipo === 'fish') for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) { const q = tileIndex(i, j); G.tile[q] = 1; G.blocked[q] = 1; }   // água sob o cardume
      const r = addResource(it.tipo, x, y);
      if (it.amount) r.amount = it.amount;
      if (it.tipo === 'tree') { r.species = it.e; r.v = it.v; }
    }
    G.showcaseLabels.push({ x: x + 0.5, y: y + 0.5, t: it.t, t2: it.t2 });
  });
}
// Seção "Designs antigos" (regra do Gabriel, 22/12): quando o desenho de uma construção muda, o antigo fica aqui,
// com nome e versão. Só entra desenho que foi publicado ou que ele pediu para guardar; ajuste pequeno não conta.
// Para guardar um: mantenha a função de desenho antiga, chamada por `b.look` em render/buildings.js, e some uma linha.
const ANTIGOS = [
  { tipo: 'temple', look: 'cupola', nome: 'Templo de cúpula', versao: 'guardado, sem versão' },
];
const D_ANTIGOS = [38, 45];   // fileiras à frente dos prédios: Azul e Vermelho
function montarAntigos(era) {
  const c0 = C0 - 12;
  ANTIGOS.forEach(({ tipo, look, nome, versao }, k) => {
    if (opcoes.daEra && era < ageOfType(tipo)) return;
    const s = BUILDINGS[tipo].size, m = (k - (ANTIGOS.length - 1) / 2) * 7;
    D_ANTIGOS.forEach((d, team) => {
      const b = por(tipo, Math.round(c0 + m + d - s / 2), Math.round(c0 - m + d - s / 2), team, era, { look });
      if (!team) G.showcaseLabels.push({ x: b.x + s + 0.1, y: b.y + s + 0.1, t: nome, t2: versao });
    });
  });
}
export function olharAntigos(zoom = view.w < 700 ? 0.7 : 1.1) {
  const c = C0 - 12 + (D_ANTIGOS[0] + D_ANTIGOS[1]) / 2;
  cam.zoom = zoom; cam.x = 0; cam.y = (c + c) * 16;
}
// Câmera na seção de recursos
export function olharRecursos(zoom = view.w < 700 ? 0.6 : 1) {
  const c = C0 - 12 - 16;
  cam.zoom = zoom; cam.x = 0; cam.y = (c + c) * 16;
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
  const tec = opcoes.pesquisas ? { arrowslits: true, plow: true, rotation: true, millstone: true, windmill: true, pitsaw: true, hydrosaw: true, galleries: true, richvein: true, lookout: true, bell: true, spyglass: true, stockade: true, copyist: true, copyist2: true, exchange: true, nets: true, hull: true, sails: true, nursery: true, trawl: true, tw1: true, tw2: true, tw3: true, bl1: true, bl2: true, bl3: true } : {};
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
  montarRecursos();
  montarAntigos(era);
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
      if (b.dataset.ir) { if (b.dataset.ir === 'rec') olharRecursos(); else if (b.dataset.ir === 'ant') olharAntigos(); else olharFila(0.08, view.w < 700 ? 0.5 : 0.75); }
      else if (b.dataset.era) montarVitrine(+b.dataset.era, true);
      else if (b.dataset.dano) { opcoes.dano = (opcoes.dano + 1) % DANO.length; montarVitrine(eraAtual, true); }
      else { opcoes[b.dataset.op] = !opcoes[b.dataset.op]; montarVitrine(eraAtual, true); }
    };
  }
  const op = (k, n) => `<button data-op="${k}" class="${opcoes[k] ? 'main' : ''}">${n}</button>`;
  el.innerHTML = `<span><b class="t0">Azul</b> × <b class="t1">Vermelho</b> · Era</span>` +
    ['I', 'II', 'III', 'IV', 'V'].map((n, k) => `<button data-era="${k + 1}" class="${k + 1 === eraAtual ? 'main' : ''}">${n}</button>`).join('') +
    '<button data-ir="rec">Recursos</button><button data-ir="pre">Prédios</button><button data-ir="ant">Designs antigos</button>' + op('daEra', 'Só da era') + op('pesquisas', 'Pesquisas') + op('obra', 'Obra') +
    `<button data-dano="1" class="${opcoes.dano ? 'main' : ''}">Dano: ${DANO[opcoes.dano]}</button>`;
}
