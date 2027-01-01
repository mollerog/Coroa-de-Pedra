// =====================================================================
// DEBUG CIVILIZAÇÕES, Medieval e Egito (antes "Debug vitrine" e "Debug construções")
// Menu → Tipo de partida → Debug civilizações. Cada civilização mostra só o que é dela
// (`G.civ`). A Grécia ainda está fora do jogo: as peças levam `b.greek` / `u.civ` e não mexem em `G.civ`.
// TODOS os prédios em qualquer era (mesmo os que ainda não existem nela),
// em 4 fileiras: Azul e, de frente, Vermelho; depois os dois espelhados
// (o outro lado do prédio), em duas faixas. Os desenhos antigos ficam acima do atual de cada um. Variações: Mina no ouro e na pedra, portões
// simples e largos, Base inimiga. A barra #showcaseBar troca a era e liga
// pesquisas com visual (Seteiras, Arado, Rotação, Alvenaria III), o estado "em obra", o
// dano (inteiro, danificado, muito danificado, ruína), Recursos (seção atrás
// dos prédios: árvores, jazidas, frutas e toco, todos com rótulo) e
// "Só da era" (esconde o que ainda não se constrói naquela era).
// Unidades, Animais e Navios são seções à parte (montarPoses): o mapa é refeito só com eles, um
// em cada pose que o desenho tem, travados (`e.pose`); o botão Movimento solta a animação no lugar.
// Fundos do menu: as cenas da tela de início, uma de cada vez (o botão Tela troca).
// Roda como o Debug IAs (não
// salva, não aceita ordens), com as duas IAs dormindo.
// =====================================================================
import { civHas, civName, greekName, animalName } from './civ.js';
import { WALL_AXES, WALL_STEP, G, cam, app, view, tileIndex } from './state.js';
import { MAP_SIZE, OUTLAWS, RELICS, ANIMALS, BUILDINGS, CITY_TECHS, SHIPS, TROOPS, UNITS, setMapSize, MERC } from './config.js';
import { generateMap } from './map.js';
import { SCENE_NAMES, setupTitleScene } from './title.js';
import { addBuilding, addResource, addUnit } from './entities.js';
import { addAnimal } from './fauna.js';
import { addChest } from './reliquias.js';
import { addVillage } from './aldeias.js';
import { createAIState } from './enemy.js';
import { initIntel } from './intel.js';
import { initFog } from './fog.js';
import { ramHit, shootArrow, shootFlame, shootGun, shootSiege } from './combat.js';
import { buildGround, groundOk, groundStats, refreshChunks } from './render/ground.js';
import { redrawMinimapBase } from './render/minimap.js';
import { decorateStatic, hideOverlay, refreshActions, updateUI } from './ui.js';
import { temSitio } from './render/greece-art.js';
import { ICONS, icon } from './render/icons.js';
import { oldSkin, setOldSkin } from './render/skin.js';

// Colunas da esquerda para a direita na tela. Trechos de muralha/paliçada
// (eixo x do mapa): p = peça, g = portão, G = peça de portão largo.
const COLUNAS = [
  'base', 'house', 'house-b', 'house-c', 'farm', 'farm-b', 'farm-c', 'mill', 'mill-b', 'fold', 'sawmill', 'dock', 'store', 'store-b', 'outpost', 'mine', 'mine-stone', 'market', 'deepmine', 'deepquarry',
  'barracks', 'archery', 'stable', 'corral', 'beasthouse', 'blacksmith', 'tavern', 'masonry', 'library', 'chapel', 'temple', 'siege', 'citadel', 'mon_abund', 'mon_guerra', 'mon_saber', 'tower', 'stonetower', 'watch',
  'seg:palisade:pgp', 'seg:palisade:pGGGp', 'seg:wall:pgp', 'seg:wall:pGGGp',   // recintos fechados e a diagonal: seção Muralhas
  'eg_base', 'eg_house', 'eg_house-b', 'eg_house-c', 'eg_store', 'eg_store-b', 'eg_farm', 'eg_farm-b', 'eg_farm-c', 'eg_mill', 'eg_mill-b', 'eg_mine', 'eg_mine-stone', 'eg_market', 'eg_barracks', 'eg_archery', 'eg_blacksmith', 'eg_chapel', 'eg_stable', 'eg_tower', 'eg_watch', 'eg_siege', 'eg_temple', 'eg_tavern', 'eg_mon_abund', 'eg_mon_guerra', 'eg_mon_saber', 'eg_citadel', 'eg_beasthouse', 'eg_dock', 'eg_library', 'eg_sawmill', 'eg_fold', 'eg_outpost', 'eg_masonry', 'eg_deepmine', 'eg_deepquarry',
  'eg_seg:palisade:pgp', 'eg_seg:palisade:pGGGp', 'eg_seg:wall:pgp', 'eg_seg:wall:pGGGp',   // construções do Egito
  'gr_base', 'gr_house', 'gr_store', 'gr_farm', 'gr_mill', 'gr_temple', 'gr_mine', 'gr_sawmill', 'gr_market', 'gr_outpost', 'gr_barracks', 'gr_archery', 'gr_stable', 'gr_siege', 'gr_tower', 'gr_watch', 'gr_blacksmith', 'gr_chapel', 'gr_library', 'gr_tavern', 'gr_masonry', 'gr_dock',   // da Grécia
];
const prefixo = c => c.startsWith('eg_') ? 'egypt' : c.startsWith('gr_') ? 'greek' : 'medieval';
const puro = c => c.replace(/^(eg|gr)_/, '');
const lado = c => prefixo(c) !== 'medieval' ? lado(puro(c)) : c.startsWith('seg:') ? c.split(':')[2].length : c === 'base' ? 4 : BUILDINGS[c.replace(/-(stone|b|c)$/, '')].size;
const espelha = c => !puro(c).startsWith('farm');   // fazenda não espelha; muralha e portão não espelham, mas nas fileiras de baixo aparecem virados (eixo y)

// Fileira na horizontal da tela = diagonal (x+1, y-1) do mapa; as fileiras
// seguintes descem na tela (diagonal x+1, y+1). Distância entre centros:
const LINHAS = [   // [deslocamento, time, espelhado]
  [0, 0, false], [7, 1, false],     // Azul e, de frente, Vermelho
  [17, 0, true], [24, 1, true],     // os mesmos espelhados
];
// Aba Construções: nome e versão em que o desenho atual foi publicado. Redesenhou de verdade? Atualize aqui
// (e guarde o antigo em ANTIGOS); ajuste de cor ou correção não muda a versão.
const DESENHO = {
  '0.108.0': ['base'],
  '0.109.0': ['house', 'farm', 'store'],
  '0.110.0': ['mill', 'sawmill', 'mine', 'mine-stone', 'market', 'deepmine', 'deepquarry', 'barracks', 'archery', 'stable'],
  '0.111.0': ['blacksmith', 'masonry', 'library', 'chapel', 'temple', 'tower', 'stonetower', 'watch', 'seg:palisade:pgp', 'seg:palisade:pGGGp', 'seg:wall:pgp', 'seg:wall:pGGGp'],
  '0.112.0': ['dock', 'outpost', 'fold', 'corral', 'citadel', 'mon_abund', 'mon_guerra', 'mon_saber'],
  '0.114.0': ['house-b', 'house-c', 'farm-b', 'farm-c', 'store-b', 'beasthouse'],
  '0.133.0': ['tavern'],
  '0.142.0': ['siege'],
  '0.143.0': ['mill-b'],
  '0.184.0': ['eg_base', 'eg_house', 'eg_house-b', 'eg_house-c', 'eg_store', 'eg_store-b'],
  '0.185.0': ['eg_farm', 'eg_farm-b', 'eg_farm-c', 'eg_mill', 'eg_mill-b'],
  '0.186.0': ['eg_mine', 'eg_mine-stone', 'eg_market'],
  '0.187.0': ['eg_barracks', 'eg_archery'],
  '0.188.0': ['eg_blacksmith', 'eg_chapel'],
  '0.190.0': ['eg_stable'],
  '0.191.0': ['eg_tower', 'eg_watch'],
  '0.192.0': ['eg_seg:palisade:pgp', 'eg_seg:palisade:pGGGp', 'eg_seg:wall:pgp', 'eg_seg:wall:pGGGp'],
  '0.193.0': ['eg_siege'],
  '0.194.0': ['eg_temple'],
  '0.197.0': ['eg_beasthouse'],
  '0.195.0': ['eg_mon_abund', 'eg_mon_guerra', 'eg_mon_saber'],
  '0.196.0': ['eg_citadel'],
  '0.198.0': ['eg_tavern'],
  '0.200.0': ['eg_dock'],
  '0.220.0': ['eg_library'],
  '0.223.0': ['eg_sawmill', 'eg_fold', 'eg_outpost', 'eg_masonry', 'eg_deepmine', 'eg_deepquarry'],
};
const NOMES = {
  eg_base: 'Egito: Casa do governador', eg_house: 'Egito: Casa', 'eg_house-b': 'Egito: Casa com puxado', 'eg_house-c': 'Egito: Casa deitada', eg_store: 'Egito: Armazém', 'eg_store-b': 'Egito: Armazém, modelo 2',
  eg_farm: 'Egito: Campo de trigo', 'eg_farm-b': 'Egito: Campo de cebola', 'eg_farm-c': 'Egito: Campo de linho', eg_mill: 'Egito: Celeiro', 'eg_mill-b': 'Egito: Celeiro, modelo 2', eg_mine: 'Egito: Mina de ouro', 'eg_mine-stone': 'Egito: Mina de pedra', eg_market: 'Egito: Mercado', eg_barracks: 'Egito: Quartel', eg_archery: 'Egito: Campo de arqueiros', eg_blacksmith: 'Egito: Forja de bronze', eg_chapel: 'Egito: Santuário', eg_stable: 'Egito: Estábulo de bigas', eg_tower: 'Egito: Torre', eg_watch: 'Egito: Vigia', eg_siege: 'Egito: Oficina de cerco', eg_temple: 'Egito: Templo', eg_tavern: 'Egito: Acampamento de estrangeiros', eg_mon_abund: 'Egito: Obelisco', eg_mon_guerra: 'Egito: Colosso', eg_mon_saber: 'Egito: Pirâmide', eg_citadel: 'Egito: Fortaleza de fronteira', eg_beasthouse: 'Egito: Casa das Feras', eg_dock: 'Egito: Porto do Nilo', eg_library: 'Egito: Casa da Vida', eg_sawmill: 'Egito: Carpintaria', eg_fold: 'Egito: Curral', eg_outpost: 'Egito: Posto avançado', eg_masonry: 'Egito: Oficina dos pedreiros', eg_deepmine: 'Egito: Poço de ouro', eg_deepquarry: 'Egito: Pedreira profunda',
  'eg_seg:palisade:pgp': 'Egito: Cerca e portão', 'eg_seg:palisade:pGGGp': 'Egito: Cerca, portão largo', 'eg_seg:wall:pgp': 'Egito: Muralha e portão', 'eg_seg:wall:pGGGp': 'Egito: Muralha, portão largo',
  'house-b': 'Casa com puxado', 'house-c': 'Casa deitada', farm: 'Fazenda de trigo', 'farm-b': 'Fazenda de cenoura', 'farm-c': 'Fazenda de tomate',
  'store-b': 'Depósito, modelo 2', 'mill-b': 'Moinho, modelo 2', mine: 'Mina de ouro', 'mine-stone': 'Mina de pedra',
  'seg:palisade:pgp': 'Paliçada e portão', 'seg:palisade:pGGGp': 'Paliçada, portão largo', 'seg:wall:pgp': 'Muralha e portão', 'seg:wall:pGGGp': 'Muralha, portão largo',
};
export function legendaDe(c, era) {
  const tipo = c === 'gr_base' ? 'keep' : puro(c);
  if (prefixo(c) === 'greek') return { t: greekName(tipo) || BUILDINGS[tipo].name,
    t2: (c === 'gr_temple' || c === 'gr_stable' || c === 'gr_siege' || c === 'gr_chapel' || c === 'gr_library' || c === 'gr_masonry') && era < 3 ? 'desenho da Era III' : (opcoes.obra || opcoes.dano) && !temSitio(puro(c) === 'base' ? 'keep' : puro(c), era) ? (opcoes.obra ? 'sem obra desenhada' : 'sem dano desenhado') : ['gr_mill', 'gr_mine', 'gr_sawmill', 'gr_market', 'gr_outpost', 'gr_barracks', 'gr_archery', 'gr_tower', 'gr_watch', 'gr_blacksmith', 'gr_tavern', 'gr_dock'].includes(c) && era === 1 ? 'desenho da Era II' : 'aprovado' };
  if (c === 'house-b' && era === 1) return { t: 'Casa de palha', t2: 'atual, desde v0.143.0' };   // só o desenho da Era I mudou
  const v = Object.keys(DESENHO).find(k => DESENHO[k].includes(c));
  return { t: NOMES[c] || BUILDINGS[c === 'base' ? 'keep' : c].name, t2: v ? 'atual, desde v' + v : 'atual' };
}
const VAO = 1;
const C0 = 96;                       // centro do mapa de 192 (a vitrine não cabe no de 96)
let fila = [];                       // centro de cada coluna na 1ª fileira (para a câmera)
export let eraAtual = 1;
let civ = 'medieval';                // 'medieval' | 'egypt'
// Abas do Egito: só o que muda por civilização; o resto (igual para as duas) fica no Medieval
// Vikings, Teutões, Ingleses e Bizantinos: só o que saiu do antigo "Medieval" e é deles (nada disso está no jogo)
const ABAS_CIV = { egypt: ['predios', 'muralhas', 'unidades', 'animais', 'navios', 'tiros'], greek: ['predios', 'unidades'],
  viking: ['predios', 'unidades'], teutoes: ['unidades'], ingleses: ['unidades'], bizantinos: ['navios'] };
const saiu = () => civ in SAIU;
// Unidades de cada uma: [tipo, era fixa (0 = a do seletor), nível]
const SAIU = {
  viking: [['axeman', 0]],
  teutoes: [['greatsword', 0], ['blackknight', 0], ['maceman', 5], ['lancer', 5], ['cleaver', 5], ['ex_raider', 5], ['ex_brute', 4], ['ex_brute', 5]],
  ingleses: [['archer', 0, 2]],
  bizantinos: [['fireship', 0, 0], ['fireship', 0, 1]],
};
const temAba = k => !ABAS_CIV[civ] || ABAS_CIV[civ].includes(k);
const grego = () => civ === 'greek';
const NOME_CIV = { medieval: 'França', egypt: 'Egito', greek: 'Grécia', viking: 'Vikings', teutoes: 'Teutões', ingleses: 'Ingleses', bizantinos: 'Bizantinos' };
const egito = () => civ === 'egypt';
const semPrefixo = n => n.replace(/^Egito: /, '');
const daCiv = () => civ === 'viking' ? ['base'] : COLUNAS.filter(c => prefixo(c) === civ);
export const opcoes = { daEra: false, pesquisas: false, obra: 0, dano: 0, movimento: false };
let secao = 'predios';               // uma aba por mapa: 'predios' | 'recursos' | 'muralhas' | 'unidades' | 'animais' | 'navios' | 'tiros' | 'relevo' | 'chao' | 'reliquias' | 'aldeias' | 'telas' | 'fundos'
let fundo = 0;                       // cena mostrada na aba Fundos do menu
// Botão Dano (6B): inteiro → danificado (70%) → muito danificado (35%) → ruína
// Botão Obra: marcação do lote → paredes subindo → armação do telhado
const OBRA = [1, 0.08, 0.45, 0.68, 0.93], ETAPA = ['Não', 'Marcação', 'Paredes', 'Andaime', 'Telhado'];
const DANO = ['Inteiro', 'Danificado', 'Muito danificado', 'Ruína'], VIDA = [1, 0.7, 0.35];
// Era em que cada tipo passa a existir (Base e Casa: I)
const ageOfType = t => BUILDINGS[t].age || 1;
const existe = (c, era) => civ === 'viking' ? true : prefixo(c) !== 'medieval' ? existe(puro(c), era) : !opcoes.daEra || era >= (c === 'base' ? 1 : c.includes(':') ? ageOfType(c.split(':')[1]) : ageOfType(c.replace(/-(stone|b|c)$/, '')));

function por(type, x, y, team, era, extra) {
  const b = addBuilding(type, x, y, team, 1);
  Object.assign(b, { era }, extra);
  if (opcoes.obra) { b.progress = OBRA[opcoes.obra]; b.hp = b.maxHp * b.progress; }
  else if (opcoes.dano < 3) b.hp = b.maxHp * VIDA[opcoes.dano];
  return b;
}

function coluna(c, cx, cy, team, era, flip, look) {
  if (c.startsWith('gr_')) {
    const n = G.buildings.length, porto = c === 'gr_dock', b = coluna(puro(c), cx, cy, team, era, porto ? false : flip, porto ? 'frente' : look);   // o Porto grego só tem a água na frente
    for (const p of G.buildings.slice(n)) { p.greek = true; if (porto) delete p.look; }
    return b;
  }
  if (c.startsWith('eg_')) {   // o trecho de muralha são várias peças: marca todas as que entraram
    const n = G.buildings.length, b = coluna(puro(c), cx, cy, team, era, flip, look);
    for (const p of G.buildings.slice(n)) { p.egypt = true; if (p.pen) p.pen = p.pen.map(t => t === 'tametiger' ? 'tamelion' : t); }   // o Egito não doma tigre
    return b;
  }
  const s = lado(c), x = Math.round(cx - s / 2), y = Math.round(cy - s / 2), extra = { ...(flip && { flip: true }), ...(look && { look }) };
  if (c === 'base') return por('keep', x, y, team, era, extra);
  if (c === 'sawmill') { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) addResource('tree', x + i, y + j); return por('sawmill', x, y, team, era, extra); }   // 4 árvores sob a serraria
  if (c === 'dock') {   // uma faixa de água por fileira, para mostrar as 4 posições (dockSide); os antigos, só de frente
    const lado = look ? 1 : (flip ? [3, 2] : [1, 0])[team];
    // k = ao longo da margem, d = distância para dentro da água
    const casa = (k, d) => lado === 1 ? [x + k, y + 3 + d] : lado === 0 ? [x + 3 + d, y + k] : lado === 3 ? [x + k, y - 1 - d] : [x - 1 - d, y + k];
    const [k0, k1, fundo] = lado === 1 ? [-1, 3, 5] : [0, 2, 3];
    for (let d = 0; d < fundo; d++) for (let k = k0; k <= k1; k++) { const [i, j] = casa(k, d), n = tileIndex(i, j); G.tile[n] = 1; G.blocked[n] = 1; }
    const d = por('dock', x, y, team, era, extra);
    if (lado === 1) {   // barco e cardume só na de frente: nas outras a faixa é curta
      if (look !== 'frente') { const u = addUnit('fishboat', x + 0.5, y + 5.5, team); u.manual = true; u.carry = 8; u.carryType = 'food'; }   // sem barco medieval no Porto grego
      addResource('fish', x + 2, y + 6);
    }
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
      const b = por(m === 'p' || !portaoOk ? peca : portao, ...at(k), team, era, { dir: flip ? 1 : 0, ...(look && { look }) });
      if (m === 'G' && portaoOk) largo.push(b);
    });
    if (largo.length) largo.forEach((b, i) => Object.assign(b, { wg: largo[1].id, wi: i - 1, wax: ax, wcx: flip ? fixo : meio, wcy: flip ? meio : fixo }));
    return;
  }
  if (/^(house|farm|store|mill)/.test(c)) return por(c.replace(/-.$/, ''), x, y, team, era, { ...extra, model: c.endsWith('-b') ? 1 : c.endsWith('-c') ? 2 : 0 });   // modelos em rodízio
  if (c === 'corral') extra.pen = flip ? ['tameelephant', 'tamecamel', 'tamebuffalo', 'tamecamel', 'tameelephant'] : ['tameelephant', 'tameelephant'];   // em cima com 2 guardados, embaixo cheio
  if (c === 'beasthouse') extra.pen = Array(2).fill(['tamebear', 'tamelion', 'tametiger', 'tamepanther'][team + (flip ? 2 : 0)]);   // uma espécie por fileira
  if (c === 'fold') extra.pen = flip ? Array(8).fill('tamegoat') : ['tamesheep', 'tamesheep', 'tamesheep'];   // em cima 3 ovelhas, embaixo cheio de cabras
  return por(c, x, y, team, era, look ? { ...extra, look } : extra);
}

// Abas Recursos e Recursos antigos (só visual): fileiras com cada item rotulado.
// Linhas: [d (deslocamento como em LINHAS), paridade (x+y; muda a forma da jazida e do arbusto), itens]
const ESP = [['pine', 'Pinheiro'], ['oak', 'Carvalho'], ['birch', 'Bétula']];
const ESP_DESERTO = [['acacia', 'Acácia'], ['palm', 'Palmeira'], ['scrub', 'Arbusto seco']];
const EST = [['cheia', 400], ['3/4', 250], ['meia', 150], ['quase no fim', 50]];
const FRU = [['6 cachos', 150], ['4 cachos', 100], ['2 cachos', 50], ['1 cacho', 10]];
const RECURSOS = [
  { d: -8, par: 0, itens: ESP.flatMap(([e, n]) => [0, 1, 2, 3].map(v => ({ tipo: 'tree', e, v, t: `${n} ${v + 1}` }))) },
  { d: -28, par: 0, itens: ESP_DESERTO.flatMap(([e, n]) => [0, 1, 2, 3].map(v => ({ tipo: 'tree', e, v, t: `${n} ${v + 1}` }))) },
  { d: -12, par: 0, itens: [['gold', 'Ouro'], ['stone', 'Pedra']].flatMap(([tipo, n]) => EST.map(([nm, amount]) => ({ tipo, amount, t: `${n} A`, t2: nm }))) },
  { d: -16, par: 1, itens: [['gold', 'Ouro'], ['stone', 'Pedra']].flatMap(([tipo, n]) => EST.map(([nm, amount]) => ({ tipo, amount, t: `${n} B`, t2: nm }))) },
  { d: -20, par: 0, itens: [...FRU.map(([nm, amount]) => ({ tipo: 'berry', amount, t: 'Frutas A', t2: nm })), { tipo: 'stump', t: 'Toco', t2: 'árvore cortada' }] },
  { d: -32, par: 0, itens: [['cheio', 350], ['médio', 200], ['quase no fim', 60]].map(([nm, amount]) => ({ tipo: 'fish', amount, t: 'Cardume', t2: nm })) },
  { d: -24, par: 1, itens: FRU.map(([nm, amount]) => ({ tipo: 'berry', amount, t: 'Frutas B', t2: nm })) },
];
// Cada fileira atual tem logo abaixo a mesma com o desenho até a v0.114.0 (`r.look`, render/sprites.js)
const D_REC = 30, PASSO_REC = 11, ANTIGO_REC = 5;   // 1ª fileira, distância entre grupos e do antigo ao atual
function montarRecursos() {
  const c0 = C0;
  [...RECURSOS].sort((a, b) => b.d - a.d).forEach(({ par, itens, passo = 3 }, fileira) => [undefined, 'antigo'].forEach(look => itens.forEach((it, k) => {
    const d = D_REC - fileira * PASSO_REC + (look ? ANTIGO_REC : 0);
    const m = (k - Math.floor(itens.length / 2)) * passo, x = Math.round(c0 + m + d), y = Math.round(c0 - m + d) + par;
    let ver = look ? 'antigo, até v0.114.0' : 'atual, desde v0.115.0';
    if (it.tipo === 'stump') { if (look) return; G.stumps.push([x, y]); ver = 'atual'; }
    else {
      if (it.tipo === 'fish') for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) { const q = tileIndex(i, j); G.tile[q] = 1; G.blocked[q] = 1; }   // água sob o cardume
      const r = addResource(it.tipo, x, y);
      if (it.amount) r.amount = it.amount;
      if (look) r.look = look;
      if (it.tipo === 'tree') { r.species = it.e; r.v = it.v; }
    }
    G.showcaseLabels.push({ x: x + 0.5, y: y + 0.5, t: it.t2 ? `${it.t}, ${it.t2}` : it.t, t2: ver });
  })));
}
// ---------------------------------------------------------------------
// Poses travadas: Unidades, Animais e Navios
// `e.pose` = instante da animação em que a figura fica parada; quem tem pose não pensa nem anda
// (`updateUnit`) e o renderer desenha com esse instante no lugar de G.time (G.poseMotion = solta).
// Uma pose = [nome, campos da entidade, instante(e)].
// ---------------------------------------------------------------------
const TAU = Math.PI * 2;
// Instante em que uma onda sin(t × vel + defasagem) está na fase pedida (sempre positivo)
const naFase = (fase, vel, defasagem) => ((((fase - defasagem) % TAU) + TAU) % TAU) / vel;
const passo = vel => u => naFase(Math.PI / 2, vel, u.id);            // passo ou galope no ponto mais aberto
const golpe = vel => u => naFase(0.3, vel, u.id * 0.37 * vel);       // ferramenta no meio do movimento
const parado = ['parado', {}], TIRO = { state: 'attack', attackAnim: 0.28 };
const trabalho = (nome, tipo, vel) => [nome, { working: true, state: 'gather', gatherType: tipo }, golpe(vel)];
const carga = (nome, tipo) => ['levando ' + nome, { walking: true, carry: 10, carryType: tipo }, passo(13)];
const pe = [parado, ['andando', { walking: true }, passo(13)]], luta = [...pe, ['atacando', TIRO]];
const cavalo = [parado, ['galopando', { walking: true }, passo(16)]];
const mira = ['mirando', { state: 'attack', cooldown: 0 }], tiro = cd => ['atirando', { ...TIRO, cooldown: cd }];
// Só entram poses que o desenho distingue
const roda = ['andando', { walking: true }, () => 0.05];
const ALDEAO = [   // aldeão e aldeã, as mesmas poses
  [...pe, ['construtor', { builder: true }], ['construindo', { working: true, state: 'build' }, golpe(13)]],
  [trabalho('cortando árvore', 'tree', 11), trabalho('minerando', 'gold', 7), trabalho('colhendo frutas', 'berry', 6), trabalho('na Fazenda', 'farm', 9)],
  [carga('comida', 'food'), carga('madeira', 'wood'), carga('ouro', 'gold'), carga('pedra', 'stone')],
];
// Carga pousada (parado) e os veículos das pesquisas, o desenho atual ao lado do antigo
const POUSADA = ['comida', 'madeira', 'ouro', 'pedra'].map((n, i) => ['parado com ' + n, { carry: 10, carryType: ['food', 'wood', 'gold', 'stone'][i] }]);
const veiculo = (haul, nome, fem, linha) => linha.flatMap(([n, campos, tipo, inst]) => [false, true].map(haulOld =>
  [haulOld ? 'até v0.137.1' : 'desde v0.137.2', { ...campos, haul, haulOld, fem, carry: 20, carryType: tipo, titulo: nome + (haulOld ? ' antigo' : ' atual') }, inst]));
// Egito: canga e burro (o desenho antigo, igual ao medieval, está nas linhas do Carrinho e da Carroça)
const VEICULOS_EG = [['wheelbarrow', 'Egito: Canga', false], ['cart', 'Egito: Burro', true]].map(([haul, nome, fem]) =>
  [['andando', 'wood', { walking: true }, passo(13)], ['parado', 'food', {}], ['atacando', 'stone', TIRO], ['andando', 'gold', { walking: true }, passo(13)]]
    .map(([n, tipo, campos, inst]) => [n, { ...campos, haul, fem, civ: 'egypt', carry: 20, carryType: tipo, titulo: nome }, inst]));
const VEICULOS = [['wheelbarrow', 'Carrinho', false], ['cart', 'Carroça', true]].flatMap(([haul, nome, fem]) => [
  veiculo(haul, nome, fem, [['andando', { walking: true }, 'wood', passo(13)], ['parado', {}, 'food']]),
  veiculo(haul, nome, fem, [['atacando', TIRO, 'stone'], ['andando', { walking: true }, 'gold', passo(13)]]),
]);
const UNIDADES = [
  ...[false, true].flatMap(fem => ALDEAO.map(poses => ['villager', poses.map(([n, campos, inst]) => [n, { ...campos, fem }, inst])])),
  ['villager', POUSADA],
  ...[...VEICULOS, ...VEICULOS_EG].map(poses => ['villager', poses]),
  ['scout', [parado, ['galopando', { walking: true }, passo(16)], ['atacando', TIRO]]],
  ['soldier', luta], ['swordsman', luta], ['templar', luta], ['warden', luta], ['champion', luta], ['maceman', luta], ['royalarcher', [...pe, mira, tiro(1.6)]], ['confessor', pe], ['preacher', pe], ...[['priestess', 'Sacerdotisa de Sekhmet'], ['bearer', 'Porta-estandarte'], ['reader', 'Sacerdote leitor'], ['runner', 'Corredor de biga'], ['climber', 'Escalador']].map(([t, nome]) => [t, luta.map(([n, campos, inst]) => [n, { ...campos, civ: 'egypt', titulo: 'Egito: ' + nome }, inst])]), ['bugler', luta.map(([n, campos, inst]) => [n, { ...campos, civ: 'egypt', titulo: 'Egito: Corneteiro de guerra' }, inst])],
  ['archer', [...pe, mira, tiro(1.4)]],
  ['skirmisher', [...pe, mira, tiro(1.6)]],
  ['ambusher', [...pe, mira, tiro(1.6), ['escondido', { hid: true }]]],
  ['cleaver', luta],
  ['roper', [...cavalo, mira, tiro(1.8)]],
  ['crossbow', [...pe, mira, tiro(2.4)]],
  ['arquebus', [...pe, mira, tiro(2.8)]],
  ['axeman', luta], ['slinger', [...pe, mira, tiro(1.5)]], ['paveser', [...pe, mira, tiro(2.4)]], ['greatsword', luta], ['blackknight', [...cavalo, ['atacando', TIRO]]],   // mercenários
  ...['raider', 'sneak', 'brute', 'deserter'].map(t => ['ex_' + t, luta]),   // bandidos recrutados
  ['ex_woodsman', [...pe, mira, tiro(1.4)]],
  ['ex_masked', [...pe, mira, tiro(2)]],
  ['cavalry', [...cavalo, ['atacando', TIRO]]],
  ['horsearcher', [...cavalo, mira, tiro(1.6)]],
  ['lancer', [...cavalo, ['carga pronta', { walking: true, chargeRun: 99 }, passo(16)], ['atacando', TIRO]]],
  ['royalknight', [...cavalo, ['atacando', TIRO]]],
  ['tameelephant', [parado, ['andando', { walking: true }, passo(1.25 * TAU)]]],
  ['warelephant', [parado, ['andando', { walking: true }, passo(1.25 * TAU)], ['atacando', TIRO]]],
  ['tamecamel', [parado, ['andando', { walking: true }, passo(1.25 * TAU)]]],
  ['warcamel', [parado, ['galopando', { walking: true }, passo(2.6 * TAU)], ['atacando', TIRO]]],
  ['tamebuffalo', [parado, ['andando', { walking: true }, passo(1.25 * TAU)]]],
  ['oxcart', [parado, ['andando', { walking: true }, passo(1.25 * TAU)]]],
  ['donkeycart', [parado, ['andando', { walking: true }, passo(1.25 * TAU)]]],
  ['tamesheep', [parado, ['pastando', {}, () => 14.4], ['andando', { walking: true }, passo(1.25 * TAU)]]],
  ['tamegoat', [parado, ['pastando', {}, () => 14.4], ['andando', { walking: true }, passo(1.25 * TAU)]]],
  ['tamebear', [parado, ['andando', { walking: true }, passo(1.25 * TAU)]]],
  ['warbear', [parado, ['correndo', { walking: true }, passo(2.6 * TAU)], ['atacando', TIRO]]],
  ['tamelion', [parado, ['andando', { walking: true }, passo(1.25 * TAU)]]],
  ['warlion', [parado, ['correndo', { walking: true }, passo(2.6 * TAU)], ['atacando', TIRO]]],
  ['tametiger', [parado, ['andando', { walking: true }, passo(1.25 * TAU)]]],
  ['wartiger', [parado, ['correndo', { walking: true }, passo(2.6 * TAU)], ['atacando', TIRO], ['escondido', { hid: true }]]],
  ['tamepanther', [parado, ['andando', { walking: true }, passo(1.25 * TAU)]]],
  ['warpanther', [parado, ['correndo', { walking: true }, passo(2.6 * TAU)], ['atacando', TIRO], ['escondido', { hid: true }]]],
  ['tamecroc', [parado, ['andando', { walking: true }], ['atacando', TIRO], ['escondido', { hid: true }]]],
  ['tamehippo', [parado, ['andando', { walking: true }], ['atacando', TIRO]]],
  ['healer', [...pe, ['curando', { working: true }, u => Math.PI / 20]]],
  ['priest', [...pe, ['convertendo', { working: true }, u => Math.PI / 24]]],
  ['tamepanther', [['parado', {}], ['andando', { walking: true }, passo(1.25 * TAU)]].map(([n, campos, inst]) => [n, { ...campos, civ: 'egypt', titulo: 'Egito: Leopardo domado' }, inst])],
  ['warpanther', [['parado', {}], ['correndo', { walking: true }, passo(2.6 * TAU)], ['atacando', TIRO], ['escondido', { hid: true }]].map(([n, campos, inst]) => [n, { ...campos, civ: 'egypt', titulo: 'Egito: Leopardo de guerra' }, inst])],
  ...[['axeman', 'Machadeiro cananeu', luta], ['slinger', 'Lançador líbio', [...pe, mira, tiro(1.5)]], ['paveser', 'Dardeiro cananeu', [...pe, mira, tiro(2.4)]], ['greatsword', 'Maceiro núbio', luta], ['blackknight', 'Carro cananeu', [...cavalo, ['atacando', TIRO]]]]
    .map(([t, nome, poses]) => [t, poses.map(([n, campos, inst]) => [n, { ...campos, civ: 'egypt', titulo: 'Egito: ' + nome }, inst])]),
  ...[['soldier', ['Lanceiro', 'Lança longa do Nilo', 'Guarda real'], luta], ['swordsman', ['Khopesh', 'Khopesh pesado'], luta], ['archer', ['Medjai', 'Medjai veterano', 'Arco longo medjai'], [...pe, mira, tiro(1.5)]]]
    .map(([t, nomes, poses]) => [t, poses.map(([n, campos, inst]) => [n, { ...campos, civ: 'egypt', nomes: nomes.map(x => 'Egito: ' + x) }, inst])]),
  ['catapult', [['carregada', {}], roda, ['atirando', TIRO], ['recarregando', { cooldown: 3 }]]],
  ['ram', [['parado', {}], roda, ['tomando impulso', { state: 'attack', cooldown: 0 }], ['batendo', TIRO]]],
  ['bombard', [['parada', {}], roda, ['atirando', TIRO]]],
  ['catapult', [['carregada', {}], roda, ['atirando', TIRO], ['recarregando', { cooldown: 3 }]].map(([n, campos, inst]) => [n, { ...campos, civ: 'egypt', titulo: 'Egito: Torre de assalto' }, inst])],
  ['ram', [['parado', {}], ['andando', { walking: true }, passo(13)], ['tomando impulso', { state: 'attack', cooldown: 0 }], ['batendo', TIRO]].map(([n, campos, inst]) => [n, { ...campos, civ: 'egypt', titulo: 'Egito: Abrigo de sapadores' }, inst])],
  ['priest', [...pe, ['convertendo', { working: true }, u => Math.PI / 24]].map(([n, campos, inst]) => [n, { ...campos, civ: 'egypt', titulo: 'Egito: Sumo sacerdote' }, inst])],
];
const repouso = ['em repouso', {}];
const navega = (nome, vel) => [nome, { walking: true }, passo(vel)];
// Os redesenhados (ships-art.js) têm 16 direções: `dir` 0 = direita, 4 = de frente para quem olha, 12 = de costas
const RUMOS = [['descendo', { walking: true, dir: 3 }], ['de frente', { walking: true, dir: 4 }], ['subindo', { walking: true, dir: 13 }], ['de costas', { walking: true, dir: 12 }]];
const NAVIOS = [
  ['fishboat', undefined, [repouso, navega('navegando', 7), ['com peixe', { carry: 20, carryType: 'food' }], ['pescando', { bs: 'fish', carry: 8, carryType: 'food' }], ...RUMOS]],
  ...['galley', 'fireship', 'siegeship', 'transport'].flatMap(tipo => SHIPS[tipo].tiers.map((g, tier) =>
    [tipo, tier, [repouso, navega('navegando', tipo === 'galley' ? 5 : 4), tipo === 'transport' ? ['com tropa', { cargo: Array.from({ length: g.cap }, () => ({ type: 'soldier', hp: 1, dead: true })) }] : ['atirando', TIRO], ...RUMOS]])),
];
// Os mesmos barcos no Egito (Porto do Nilo): linhas à parte, depois das medievais
const NOME_EG = { fishboat: ['Barco de pesca'], galley: ['Galé', 'Galé de guerra', 'Galé pesada'], fireship: ['Navio de fogo', 'Navio de fogo pesado'], siegeship: ['Torre flutuante', 'Torre flutuante real'], transport: ['Transporte', 'Transporte grande', 'Barcaça grande'] };
const NAVIOS_EG = NAVIOS.map(([t, tier, poses]) => [t, tier, poses, 'Egito: ' + NOME_EG[t][tier || 0]]);
// Era em que cada nível de navio ou de tropa que evolui aparece (a era da pesquisa que leva a ele)
const eraDoNivel = (tipo, tier) => tier ? CITY_TECHS[(SHIPS[tipo] || TROOPS[tipo]).techs[tier - 1]].age : SHIPS[tipo] ? UNITS[tipo].age : eraDaUnidade(tipo);

// Animais: a fase do passo e o gesto parado (pastar, ficar em pé) vêm do relógio e do id (ver fauna-art.js)
const passoBicho = (fase, corre) => a => { const vel = a.type === 'rabbit' ? (corre ? 3.4 : 2) : corre ? 2.6 : 1.25; return naFase(fase * TAU, vel * TAU, a.id * 0.37 * TAU); };
const gesto = fase => a => a.type === 'rabbit' ? naFase(fase, 0.5, a.id * 2.3) : naFase(fase, 0.35, a.id * 1.7);
const posesDoBicho = tipo => {
  if (ANIMALS[tipo].swim) return [   // na água (o chão vira água embaixo) e em terra
    ['de tocaia', { agua: true }, gesto(-Math.PI / 2)], ['nadando', { agua: true, walking: true, state: 'chase' }, passoBicho(0.1, true)], ['bote na água', { agua: true, state: 'chase', attackAnim: 0.15 }, gesto(-Math.PI / 2)],
    ['andando', { walking: true, state: 'wander' }, passoBicho(0.1)], ['atacando', { state: 'chase', attackAnim: 0.15 }, gesto(-Math.PI / 2)]];
  const manso = ANIMALS[tipo].cat === 'peaceful', corre = manso ? 'flee' : 'chase';
  return [
    [ANIMALS[tipo].stalk ? 'de tocaia' : ['gazelle', 'sheep', 'goat'].includes(tipo) ? 'parada' : 'parado', {}, gesto(-Math.PI / 2)],
    ...(ANIMALS[tipo].cat === 'aggressive' ? [] : [[tipo === 'rabbit' ? 'em pé' : 'pastando', {}, gesto(Math.PI / 2)]]),
    ['andando', { walking: true, state: 'wander' }, passoBicho(0.1)],
    ['correndo 1', { walking: true, state: corre }, passoBicho(0.25, true)],
    ['correndo 2', { walking: true, state: corre }, passoBicho(0.75, true)],
    ...(manso ? [] : [['atacando', { state: 'chase', attackAnim: 0.15 }, gesto(-Math.PI / 2)]]),
    ...(ANIMALS[tipo].tame?.beast ? [['exausta', { down: true }, gesto(-Math.PI / 2)]] : []),
  ];
};
const CARCACAS = [['carcaça inteira', 1, 0], ['pela metade', 0.5, 0], ['quase no fim', 0.12, 0], ['estragando', 0.5, 80], ['podre', 0.5, 115]];   // [nome, carne que resta, rotT]

const COLS = 4;   // poses por lado; o Vermelho vem à direita, olhando para o Azul
function montarPoses(era) {
  G.showcaseLabels = [];
  const naEra = n => !opcoes.daEra || era >= (n || 1);
  const mar = secao === 'navios';
  if (mar) { G.tile.fill(1); G.blocked.fill(1); }
  // col, lin → mapa: a coluna corre na horizontal da tela, a linha desce
  const por1 = (n, vaoC, vaoL, fn) => (col, lin, ...r) => { const m = col * vaoC, d = (lin - (n - 1) / 2) * vaoL; return fn(C0 + m + d, C0 - m + d, ...r); };
  const rotulo = (x, y, t, t2, w) => G.showcaseLabels.push({ x, y, t, t2, w });
  const trava = (e, campos, instante) => { Object.assign(e, campos); e.pose = instante ? instante(e) : 0; return e; };

  if (secao === 'animais') {
    const bichos = Object.keys(ANIMALS), cor = por1(bichos.length, 1.4, 2.5, (x, y, tipo, [nome, { agua, ...campos }, inst]) => {
      if (agua) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (i - j < 2) G.tile[tileIndex(Math.floor(x) + i, Math.floor(y) + j)] = 1;   // a casa da próxima pose fica de fora: em terra, ela seca
      trava(addAnimal(tipo, x, y), { face: 1, ...campos }, inst); rotulo(x, y, animalName(tipo), nome);
    });
    const morto = por1(bichos.length, 1.4, 2.5, (x, y, tipo, [nome, resta, rotT]) => {
      const r = addResource('carcass', x - 0.5, y - 0.5);
      Object.assign(r, { from: tipo, rotT, walkable: true, amount: ANIMALS[tipo].food * resta, pose: 0 }); rotulo(x, y, animalName(tipo), nome);
    });
    bichos.forEach((tipo, lin) => {
      posesDoBicho(tipo).forEach((p, k) => cor(k - 5.6, lin, tipo, p));
      CARCACAS.forEach((c, k) => morto(k + 1, lin, tipo, c));
    });
    return;
  }
  const linhas = saiu() ? linhasQueSairam(naEra) : mar ? (egito() ? NAVIOS_EG : NAVIOS).filter(([t, tier]) => civHas(t) && naEra(t === 'fishboat' ? UNITS[t].age : eraDoNivel(t, tier))) : unidadesDaCiv().flatMap(([t, p]) => TROOPS[t] && !grego() ? TROOPS[t].tiers.map((g, k) => [t, k, p]).filter(([, k]) => !k || civHas(TROOPS[t].techs[k - 1])) : [[t, undefined, p]]).filter(([t, k]) => naEra(eraDoNivel(t, k)));
  const cols = mar ? 8 : COLS;
  const cor = por1(linhas.length, mar ? 1.9 : 1.5, mar ? 4 : 2.4, (x, y, tipo, tier, team, egito, [nome, campos, inst]) => {
    const u = addUnit(tipo, x, y, team);
    if (tier !== undefined) u.tier = tier;
    if (saiu()) u.look = civ;   // o desenho que saiu (o da França é outro)
    const fixa = saiu() && SAIU[civ].find(([t, e]) => t === tipo && e && (tipo !== 'ex_brute' || e === egito));
    if (fixa) u.era = fixa[1];
    if (civ === 'ingleses') u.era = Math.max(4, era);   // o arco longo só existe da Era IV em diante
    trava(u, { face: team ? -1 : 1, stance: 'none', egypt: !saiu() && !!egito, ...campos }, inst);
    const atual = mar && !egito && nome === repouso[0] ? `, atual v${tipo === 'fireship' ? '0.127.0' : '0.113.0'}` : '';
    const fixo = !saiu() && egito || campos.titulo || campos.nomes?.[tier];
    const nivel = tier && (SHIPS[tipo] || TROOPS[tipo]).techs[tier - 1];
    const deles = { axeman: 'Machadeiro', greatsword: 'Montante', blackknight: 'Cavaleiro negro' };   // nomes de quem saiu da França
    const padrao = saiu() && deles[tipo] ? deles[tipo] : civ === 'ingleses' ? 'Arqueiro longo' : tier === undefined ? civName(tipo, 0, campos.fem) || (campos.fem ? 'Aldeã' : UNITS[tipo].name) : civName(nivel || tipo) || (SHIPS[tipo] || TROOPS[tipo]).tiers[tier].name;
    rotulo(x + (mar ? 0.3 : 0), y + (mar ? 0.3 : 0), fixo ? semPrefixo(fixo) : padrao, (campos.fem ? { parado: 'parada', construtor: 'construtora' }[nome] || nome : nome) + atual + (fixa ? `, Era ${['I', 'II', 'III', 'IV', 'V'][fixa[1] - 1]}` : ''), mar ? 1.9 * 64 : undefined);
  });
  linhas.forEach(([tipo, tier, poses, egito], lin) => [0, 1].forEach(team => poses.filter(p => !team || !RUMOS.includes(p)).forEach((p, k) => cor(team ? k + 0.8 : k - cols + 0.2, lin, tipo, tier, team, egito, p))));
  if (mar && !saiu()) barcosAntigos(era, linhas, por1(linhas.length, 1.9, 4, (x, y, a, team) => {
    Object.assign(addUnit(a.tipo, x, y, team), { look: 'antigo', tier: a.tier, era: a.era, face: team ? -1 : 1, stance: 'none', pose: 0 });
    rotulo(x + 0.3, y + 0.3, a.nome, 'antigo, até v0.112.0', 1.9 * 64);
  }));
}
// O que saiu do "Medieval": as mesmas poses de antes, só as da civilização escolhida
function linhasQueSairam(naEra) {
  return SAIU[civ].filter(([t, e, tier]) => naEra(e || (tier === undefined ? eraDaUnidade(t) : eraDoNivel(t, tier)))).map(([t, e, tier]) => {
    const poses = (secao === 'navios' ? NAVIOS.find(n => n[0] === t && n[1] === tier)[2] : UNIDADES.find(n => n[0] === t && !linhaEgipcia(n))[1]);
    return [t, tier, poses, e];
  });
}
// Unidades da civilização escolhida. No Egito, a linha própria dele substitui a medieval do mesmo tipo
// (e a canga e o burro, o Carrinho e a Carroça); o aldeão não tem linha própria: o desenho muda por `G.civ`.
const linhaEgipcia = ([, poses]) => poses.some(p => p[1].civ === 'egypt');
function unidadesDaCiv() {
  if (grego()) {   // só o que já foi aprovado: Cidadão, Cidadã (mesmas poses do aldeão) e Hoplita
    const g = (poses, extra) => poses.map(([n, campos, inst]) => [n, { ...campos, ...extra, civ: 'greek' }, inst]);
    const cidadao = fem => ({ fem, titulo: fem ? 'Cidadã' : 'Cidadão' });
    return [...[false, true].flatMap(fem => ALDEAO.map(p => ['villager', g(p, cidadao(fem))])), ['villager', g(POUSADA, cidadao(false))],
      ['soldier', g([parado, ['andando', { walking: true }, passo(13)], ['em guarda', { state: 'attack' }], ['atacando', TIRO]], { titulo: 'Hoplita' })]];
  }
  const proprias = new Set(UNIDADES.filter(e => e[0] !== 'villager' && linhaEgipcia(e)).map(e => e[0]));
  return UNIDADES.filter(e => {
    const [t, poses] = e;
    if (!civHas(t)) return false;
    if (!egito()) return !linhaEgipcia(e);
    return linhaEgipcia(e) || !proprias.has(t) && !poses.some(p => p[1].haul);
  });
}
// Barcos até a v0.112.0 (ships-old.js): um de cada lado, nas pontas da linha do atual. O de pesca mudava com a era.
function barcosAntigos(era, linhas, por) {
  linhas.forEach(([tipo, tier, , egito], lin) => {
    if (tipo === 'fireship' || egito) return;   // nasceu depois: não tem antigo
    const pesca = tipo === 'fishboat', eraDele = pesca ? (era >= 5 ? 5 : era >= 3 ? 3 : 2) : eraDoNivel(tipo, tier);
    const a = { tipo, tier, era: eraDele, nome: pesca ? `Pesca, Era ${['II', 'III', '', 'V'][eraDele - 2]}` : SHIPS[tipo].tiers[tier].name };
    por(-9.3, lin, a, 0); por(5.3, lin, a, 1);
  });
}
// Seção Relíquias: lugares dos baús (2 modelos cada, fechado e aberto), bandidos nas poses, relíquias soltas e Capelas com os pedestais
const POSES_BANDIDO = [['parado', {}], ['andando 1', { walking: true, state: 'wander' }, 0.12], ['andando 2', { walking: true, state: 'wander' }, 0.36], ['atacando', { state: 'chase', attackAnim: 0.15 }], ['recarregando', { state: 'chase', cooldown: 1 }]];
function montarReliquias(era) {
  G.relics = { chests: [], ground: [] };
  const at = (m, d) => [C0 + m + d, C0 - m + d], rotulo = (x, y, t, t2) => G.showcaseLabels.push({ x, y, t, t2 });
  const dentro = { false: ['wheat', 'food'], true: ['crown', 'gold'] };
  [false, true].forEach((rare, lin) => [0, 1].forEach(model => [['fechado'], ['com relíquia', dentro[rare][0]], model ? ['com segredo de ferreiro', 'tech'] : [`com ${rare ? 'ouro' : 'comida'}`, dentro[rare][1]], ['vazio', null]].forEach(([nome, tem], k) => {
    const [x, y] = at(Math.round((k + model * 4 - 3.5) * 3.4), lin * 6 - 13), c = addChest(Math.floor(x), Math.floor(y), rare, model);
    c.open = k > 0;
    if (RELICS.list[tem]) c.relic = tem; else if (tem) { c.gave = tem; c.gaveT = 1e12; }
    rotulo(c.x + c.size - 0.4, c.y + c.size - 0.4, `${rare ? 'Acampamento' : 'Animais'}, modelo ${model + 1}`, nome);
  })));
  Object.keys(OUTLAWS).forEach((tipo, k) => POSES_BANDIDO.forEach(([nome, campos, pose = 0], j) => {
    const [x, y] = at((k % 3 * 5 + j - 7 + (k % 3 - 1) * 1.2) * 1.55, 0 + Math.floor(k / 3) * 2.6);
    G.guards.push({ id: 900 + k, kind: 'a', type: tipo, guard: 1, team: 2, x, y, hp: 1, maxHp: 1, face: 1, state: 'idle', attackAnim: 0, cooldown: 0, ...campos, pose });
    rotulo(x, y, OUTLAWS[tipo].name, nome);
  }));
  Object.keys(OUTLAWS).forEach((tipo, k) => {
    const [x, y] = at((k - 2.5) * 2.4, 5.2);
    G.guards.push({ id: 920 + k, kind: 'a', type: tipo, guard: 1, team: 2, x, y, hp: 1, maxHp: 1, face: 1, state: 'idle', yielded: true, attackAnim: 0, cooldown: 0, pose: 0 });
    rotulo(x, y, OUTLAWS[tipo].name, 'rendido');
  });
  Object.entries(RELICS.list).forEach(([id, r], k) => {
    const [x, y] = at((k - 4.5) * 2.4, 7.4);
    G.relics.ground.push({ id: 800 + k, kind: 'x', type: 'relic', team: 2, relic: id, x: x - 0.5, y: y - 0.5, size: 1 });
    rotulo(x, y, r.name, r.rare ? 'rara' : 'comum');
  });
  const e = Math.max(3, era);
  [[], ['axe'], ['sword', 'chalice'], ['map', 'hammer'], ['shield', 'scales'], ['banner', 'crown']].forEach((list, k) => {
    const [x, y] = at((k - 3) * 4, 11), b = addBuilding('chapel', Math.floor(x), Math.floor(y), k % 2, 1);
    b.era = e; if (list.length) b.relics = list;
    rotulo(b.x + 2, b.y + 2, 'Capela', list.length ? list.map(id => RELICS.list[id].name).join(' e ') : 'sem relíquia, sem pedestal');
  });
}
function olharReliquias() { const cel = view.w < 700; cam.zoom = cel ? 0.8 : 0.95; cam.x = cel ? -380 : 0; cam.y = (C0 * 2 - 26) * 16 + (view.h / 2 - 190) / cam.zoom; }

// Seção Aldeias: a aldeia neutra, aliada de cada lado e destruída
function montarAldeias() {
  [['mata', 'Aldeia da mata'], ['serra', 'Aldeia da serra'], ['estepe', 'Aldeia da estepe']].forEach(([povo, nome], lin) => [['neutra', null], ['sua aliada', 0], ['aliada do inimigo', 1], ['destruída', 'x']].forEach(([t2, dono], col) => {
    const m = (col - 1.5) * 3 - 1, d = (lin - 1) * 6, v = addVillage(Math.floor(C0 + m + d) - 2, Math.floor(C0 - m + d) - 2, povo);
    if (dono === 'x') v.ruined = true; else v.owner = dono;
    G.showcaseLabels.push({ x: v.x + v.size - 0.2, y: v.y + v.size - 0.2, t: nome, t2 });
  }));
}
function olharAldeias() { cam.zoom = view.w < 700 ? 0.4 : 0.75; cam.x = 0; cam.y = C0 * 32; }

// Seção Tiros e pontes: cada tiro se repete, o atual à esquerda e o antigo (até a v0.115.0, shots-old.js) à direita;
// embaixo, pontes em três direções: em cima as atuais, embaixo as mesmas casas no desenho antigo (`G.oldBridges`).
// [quem atira, nome, alvo: 'terra' | 'agua' | 'predio' | 'mar' (quem atira também está na água) | nenhum (só a poeira de algo que cai)]
const TIROS = [['archer', 'Arqueiro', 'terra'], ['skirmisher', 'Escaramuçador', 'terra'], ['crossbow', 'Besteiro', 'terra'], ['arquebus', 'Arcabuzeiro', 'terra'], ['tower', 'Torre', 'terra'], ['stonetower', 'Balista', 'terra'],
  ['catapult', 'Catapulta', 'terra'], ['catapult', 'Catapulta num prédio', 'predio'], ['catapult', 'Catapulta na água', 'agua'], ['bombard', 'Bombarda', 'terra'], ['fireship', 'Navio de fogo', 'mar'], ['ram', 'Aríete num prédio', 'predio'], [null, 'Poeira de queda', null]];
const LIN_TIRO = 3.9, D_PONTES = [19, 28];
let tiros = [];
const agua = (x, y) => { const q = tileIndex(x, y); G.tile[q] = 1; G.blocked[q] = 1; };
function montarTiros() {
  tiros = [];
  const at = (m, d) => [C0 + m + d, C0 - m + d];
  const lista = TIROS.filter(([t]) => !t || civHas(t)), antigos = egito() ? [0] : [0, 1];   // os antigos são do medieval
  lista.forEach(([tipo, nome, alvo], lin) => antigos.forEach(old => {
    const d = (lin - TIROS.length) * LIN_TIRO + 13, m = old ? 2.6 : -6.2, [x, y] = at(m, d), [ax, ay] = at(m + 3.4, d);
    if (old && tipo === 'fireship') return;   // nasceu com os tiros novos: não tem antigo
    G.showcaseLabels.push({ x: x + 0.3, y: y + 0.3, t: tipo && civName(tipo) ? nome.replace((UNITS[tipo] || BUILDINGS[tipo]).name, civName(tipo)) : nome, t2: old ? 'até a v0.115.0' : 'atual' });
    if (!tipo) { tiros.push({ old, x: ax - 1.7, y: ay + 1.7, t: 0 }); return; }
    let quem, em;
    if (BUILDINGS[tipo]) { quem = addBuilding(tipo, Math.floor(x), Math.floor(y), 0, 1); quem.cooldown = 1e12; }   // só atira por aqui
    else quem = Object.assign(addUnit(tipo, x, y, 0), { face: 1, stance: 'none', state: 'attack', pose: 0 });
    if (alvo === 'predio') em = addBuilding('house', Math.floor(ax), Math.floor(ay), 1, 1);
    else {
      if (alvo === 'mar') for (let k = -1.2; k < 3.6; k += 0.5) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.hypot(i, j) < 2.1) agua(Math.floor(x + k) + i, Math.floor(y - k) + j);
      if (alvo === 'agua') for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (Math.hypot(i, j) < 2.4) agua(Math.floor(ax) + i, Math.floor(ay) + j);
      em = Object.assign(addUnit(alvo === 'agua' || alvo === 'mar' ? 'fishboat' : 'swordsman', alvo === 'mar' ? x + 1.9 : ax, alvo === 'mar' ? y - 1.9 : ay, 1), { face: -1, stance: 'none', pose: 0 });
    }
    tiros.push({ old, quem, em, t: lin * 0.13 });
  }));
  G.oldBridges = new Set();
  D_PONTES.slice(0, antigos.length).forEach((d0, old) => {
    for (let y = 0; y < MAP_SIZE; y++) for (let x = 0; x < MAP_SIZE; x++) {
      const m = (x - y) / 2, d = (x + y + 1) / 2 - C0 - d0;
      if (Math.abs(m) > 11 || Math.abs(d + 0.5 * Math.sin(m)) > 2.1) continue;
      agua(x, y);
      for (const [c, th] of [[-6.5, 0.6], [0, 0], [6.5, -0.6]]) if (Math.abs((m - c) * Math.cos(th) + d * Math.sin(th)) < 0.95) {
        const q = tileIndex(x, y); G.tile[q] = 4; G.blocked[q] = 0; if (old) G.oldBridges.add(q);
      }
    }
    const [x, y] = at(-9.6, d0 + 2.4); G.showcaseLabels.push({ x, y, t: old ? 'Pontes antigas' : 'Pontes', t2: old ? 'até a v0.115.0' : 'atuais' });
  });
}
// Chamado a cada batida do jogo: dispara de novo cada tiro da seção (sem dano)
export function tickVitrine(dt) {
  if (secao !== 'tiros') return;
  for (const s of tiros) {
    if (s.quem) s.quem.attackAnim = Math.max(0, (s.quem.attackAnim || 0) - dt);
    if ((s.t -= dt) > 0) continue;
    s.t = 2;
    const n = G.effects.length, u = s.quem;
    if (!u) G.effects.push({ kind: 'dust', x: s.x, y: s.y, s: 1.4, t: 0, duration: 0.8 });
    else {
      const p = (u.size || 0) / 2, q = (s.em.size || 0) / 2, tx = s.em.x + q, ty = s.em.y + q;
      u.attackAnim = 0.3;
      if (u.type === 'ram') ramHit(u, s.em); else if (UNITS[u.type]?.burns) { shootFlame(u, tx, ty); u.target = s.em; } else if (UNITS[u.type]?.siege) shootSiege(u, tx, ty, s.em.size); else if (u.type === 'arquebus') shootGun(u, tx, ty); else shootArrow(u.x + p, u.y + p, tx, ty, u);
    }
    if (s.old) for (const f of G.effects.slice(n)) f.look = 'antigo';
  }
}
function olharTiros(zoom = view.w < 700 ? 0.55 : 0.95) { cam.zoom = zoom; cam.x = view.w < 700 ? -190 : 0; cam.y = (C0 + 13 - TIROS.length * LIN_TIRO) * 32 + view.h / 2 / zoom - 190; }

// Seção Relevo: o mesmo platô de dois níveis, com rampas dos quatro lados, no desenho atual (esquerda) e no antigo (`G.oldRelief`)
const LADO_REL = 23;
function montarRelevo() {
  const n = LADO_REL, forma = (x, y, c, r) => Math.hypot((x - c) ** 2, (y - c) ** 2) ** 0.5 < r;
  G.rel = new Uint8Array(MAP_SIZE * MAP_SIZE); G.oldRelief = new Set();
  [-12, 12].forEach((m, old) => {
    const X0 = Math.round(C0 + m - n / 2), Y0 = Math.round(C0 - m - n / 2), q = (x, y) => tileIndex(X0 + x, Y0 + y);
    for (const [r, topo, parede, rampa] of [[11, 1, 2, 4], [6, 3, 8, 9]]) {
      const tem = (x, y) => forma(x, y, n / 2 - 0.5, r), faces = [[1, 0, 1], [-1, 0, 0], [0, 1, 3], [0, -1, 2]];   // direção e código da rampa que sobe por ali
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (tem(x, y)) G.rel[q(x, y)] = faces.some(([a, b]) => !tem(x + a, y + b)) || [[1, 1], [1, -1], [-1, 1], [-1, -1]].some(([a, b]) => !tem(x + a, y + b)) ? parede : topo;
      const c = n >> 1;
      for (const [a, b, k] of faces) for (const s of [-1, 0, 1]) { let d = 0; while (tem(c + a * (d + 1) + (a ? 0 : s), c + b * (d + 1) + (b ? 0 : s))) d++; G.rel[q(c + a * d + (a ? 0 : s), c + b * d + (b ? 0 : s))] = rampa + k; if (d > 1) G.rel[q(c + a * (d - 1) + (a ? 0 : s), c + b * (d - 1) + (b ? 0 : s))] = topo; }
    }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = G.rel[q(x, y)]; if (v === 2 || v === 8) G.blocked[q(x, y)] = 1; if (v && old) G.oldRelief.add(q(x, y)); }
    const c = n / 2, por = (t, x, y, team) => Object.assign(addUnit(t, X0 + x, Y0 + y, team), { stance: 'none' });
    por('swordsman', c, c, 0); por('archer', c + 1, c - 0.6, 0); por('cavalry', c, n - 0.4, 1); por('soldier', c + 7.6, c + 0.5, 1);
    G.showcaseLabels.push({ x: X0 + n + 1, y: Y0 + n + 1, t: old ? 'Relevo antigo' : 'Relevo', t2: old ? 'até a v0.115.0' : 'atual' });
  });
}
function olharRelevo() { cam.zoom = view.w < 700 ? 0.4 : 0.52; cam.x = view.w < 700 ? -12 * 64 : 0; cam.y = C0 * 32; }

// Seção Chão: o mesmo mapa dividido em pedaços, um por tipo de chão, mais o desenho antigo (`G.oldGround`)
const LADO_CHAO = 14, VAO_CHAO = 15;
const dist = (x, y, cx, cy) => Math.hypot(x - cx, y - cy);
const faixaRio = (x, y) => Math.abs(x - 6.5 - Math.sin(y * 0.55) * 1.3);
// [nome, casa a casa: tile (0 grama, 1 água, 2 areia, 4 ponte), extras]
const CHAOS = [
  ['Grama', () => 0, { arvores: (x, y) => x > 8 && y < 6, tocos: [[7, 3], [8, 7]] }],
  ['Terra batida (minas)', () => 0, { jazidas: [['gold', 3, 4], ['gold', 5, 5], ['stone', 9, 9], ['stone', 8, 11], ['gold', 10, 3]] }],
  ['Floresta densa', () => 0, { arvores: (x, y) => Math.abs(x - y) > 2, mata: true }],
  ['Deserto', (x, y) => dist(x, y, 3.5, 10) < 2.6 ? 0 : 2, { deserto: true }],
  ['Praia e lago', (x, y) => { const d = dist(x, y, 6, 6) - 3.6; return d < 0 ? 1 : d < 1.6 || dist(x, y, 10, 10) < 2.6 ? 2 : 0; }],
  ['Mar', (x, y) => y < 6 + Math.sin(x * 0.6) ? 1 : y < 8.5 + Math.sin(x * 0.6) ? 2 : 0, { mar: true }],
  ['Rio e ponte', (x, y) => faixaRio(x, y) < 2 ? (y === 7 || y === 8 ? 4 : 1) : 0],
  ['Chão antigo', (x, y) => { const d = dist(x, (y - 6) * 0.8 + 6, 6, 6) - 3.4; return d < 0 ? 1 : d < 1.5 || dist(x, y, 10, 10) < 3 ? 2 : 0; }, { antigo: true, t2: 'até a v0.115.0' }],
];
function montarChao() {
  const n = LADO_CHAO; G.oldGround = new Set(); G.desertGround = new Set(); G.seaGround = new Set(); G.lane = null;
  CHAOS.forEach(([nome, chaoDe, extra = {}], p) => {
    // duas fileiras de quatro: m corre na horizontal da tela, d na vertical
    const m = (p % 4 - 1.5) * VAO_CHAO, d = (Math.floor(p / 4) - 0.5) * VAO_CHAO;
    const X0 = Math.round(C0 + m + d - n / 2), Y0 = Math.round(C0 - m + d - n / 2);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const k = tileIndex(X0 + x, Y0 + y), t = chaoDe(x, y);
      G.tile[k] = t; G.blocked[k] = t === 1 ? 1 : 0;
      if (extra.antigo) G.oldGround.add(k);
      if (extra.deserto) G.desertGround.add(k);
      if (extra.mar && t === 1) G.seaGround.add(k);
      if (extra.mata && !G.lane) G.lane = new Uint8Array(MAP_SIZE * MAP_SIZE);
      if (extra.mata && Math.abs(x - y) <= 2) G.lane[k] = 2;   // a passagem
      if (!t && extra.arvores?.(x, y) && (extra.mata || (x * 7 + y * 5) % 4)) addResource('tree', X0 + x, Y0 + y);
    }
    for (const [x, y] of extra.tocos || []) G.stumps.push([X0 + x, Y0 + y]);
    for (const [tipo, x, y] of extra.jazidas || []) addResource(tipo, X0 + x, Y0 + y);
    const por = (t, x, y, team) => Object.assign(addUnit(t, X0 + x, Y0 + y, team), { stance: 'none' });
    if (!extra.mata) { por('villager', 2.5, 12.5, 0); por('soldier', 12.5, 12.5, 1); } else { por('villager', 4.5, 4.5, 0); por('soldier', 9.5, 9.5, 1); }
    G.showcaseLabels.push({ x: X0 + n, y: Y0 + n, t: nome, t2: extra.t2 });
  });
}
function olharChao() { const cel = view.w < 700; cam.zoom = cel ? 0.5 : 0.66; cam.x = cel ? -1.5 * VAO_CHAO * 64 : -VAO_CHAO * 64 * 0.5; cam.y = C0 * 32 - VAO_CHAO * 16; }

// Era da unidade: a dela ou a do prédio que a treina, a que vier depois
const eraDaUnidade = t => UNITS[t].outlaw ? 1 : UNITS[t].merc ? Math.min(...Object.entries(MERC.groups).filter(([, g]) => g.some(([m]) => m === t)).map(([e]) => +e)) : UNITS[t].tamed ? UNITS[t].age : Math.max(UNITS[t].age || 1, Math.min(...Object.values(BUILDINGS).filter(b => b.train && b.train.includes(t)).map(b => b.age || 1)));
// Câmera das seções de poses: no computador, os dois lados; no celular, o Azul (ou os animais vivos)
function olharPoses() {
  const cel = view.w < 700, ys = G.showcaseLabels.map(l => (l.x + l.y) * 16), topo = Math.min(...ys);
  cam.zoom = cel ? (secao === 'navios' ? 0.8 : 1.1) : { unidades: 1.6, animais: 1.25, navios: 0.88 }[secao];
  cam.x = cel ? Math.min(...G.showcaseLabels.map(l => (l.x - l.y) * 32)) + (view.w / 2 - 50) / cam.zoom : secao === 'navios' ? -520 : 0;   // celular: começa na 1ª pose; navios: o Azul tem mais colunas (as direções)
  cam.y = topo + (view.h / 2 - (cel ? 190 : 150)) / cam.zoom;
}

// Designs antigos (regra do Gabriel, 22/12): quando o desenho de uma construção muda, o antigo fica na vitrine, acima do atual,
// com nome e versão. Só entra desenho que foi publicado ou que ele pediu para guardar; ajuste pequeno não conta.
// Para guardar um: mantenha a função de desenho antiga, chamada por `b.look` em render/buildings.js, some uma linha
// aqui e suba a versão do atual em DESENHO.
const ANTIGOS = [
  { tipo: 'keep', look: 'caixas', nome: 'Castelo de blocos', versao: 'até a v0.107.0' },
  { tipo: 'house', look: 'caixas', nome: 'Casa de blocos', versao: 'até a v0.108.1' },
  { tipo: 'store', look: 'caixas', nome: 'Depósito de blocos', versao: 'até a v0.108.1' },
  { tipo: 'farm', look: 'caixas', nome: 'Fazenda antiga', versao: 'até a v0.108.1' },
  { tipo: 'mill', look: 'caixas', nome: 'Moinho de blocos', versao: 'até a v0.109.0' },
  { tipo: 'sawmill', look: 'caixas', nome: 'Serraria de blocos', versao: 'até a v0.109.0' },
  { tipo: 'mine', look: 'caixas', nome: 'Mina de blocos', versao: 'até a v0.109.0' },
  { tipo: 'market', look: 'caixas', nome: 'Mercado de blocos', versao: 'até a v0.109.0' },
  { tipo: 'deepmine', look: 'caixas', nome: 'Poço de blocos', versao: 'até a v0.109.0' },
  { tipo: 'deepquarry', look: 'caixas', nome: 'Pedreira de blocos', versao: 'até a v0.109.0' },
  { tipo: 'barracks', look: 'caixas', nome: 'Quartel de blocos', versao: 'até a v0.109.0' },
  { tipo: 'archery', look: 'caixas', nome: 'Campo de arqueiros de blocos', versao: 'até a v0.109.0' },
  { tipo: 'stable', look: 'caixas', nome: 'Estábulo de blocos', versao: 'até a v0.109.0' },
  { tipo: 'blacksmith', look: 'caixas', nome: 'Ferraria de blocos', versao: 'até a v0.110.0' },
  { tipo: 'masonry', look: 'caixas', nome: 'Cantaria de blocos', versao: 'até a v0.110.0' },
  { tipo: 'siege', look: 'iv', nome: 'Cerco anterior', versao: 'na Era III, até a v0.141.0', era: 3 },
  { tipo: 'siege', look: 'caixas', nome: 'Oficina de cerco de blocos', versao: 'até a v0.110.0' },
  { tipo: 'palisade', portao: 'gate', look: 'caixas', nome: 'Paliçada e portão de blocos', versao: 'até a v0.110.0' },
  { tipo: 'wall', portao: 'stonegate', look: 'caixas', nome: 'Muralha e portão de blocos', versao: 'até a v0.110.0' },
  { tipo: 'tower', look: 'caixas', nome: 'Torre de blocos', versao: 'até a v0.110.0' },
  { tipo: 'stonetower', look: 'caixas', nome: 'Balista de blocos', versao: 'até a v0.110.0' },
  { tipo: 'watch', look: 'caixas', nome: 'Torre de vigia de blocos', versao: 'até a v0.110.0' },
  { tipo: 'chapel', look: 'caixas', nome: 'Capela de blocos', versao: 'até a v0.110.0' },
  { tipo: 'library', look: 'caixas', nome: 'Biblioteca de blocos', versao: 'até a v0.110.0' },
  { tipo: 'temple', look: 'caixas', nome: 'Catedral de blocos', versao: 'até a v0.110.0' },
  { tipo: 'dock', look: 'caixas', nome: 'Doca de blocos', versao: 'até a v0.111.0' },
  { tipo: 'outpost', look: 'caixas', nome: 'Posto avançado de blocos', versao: 'até a v0.111.0' },
  { tipo: 'fold', look: 'caixas', nome: 'Aprisco de blocos', versao: 'até a v0.111.0' },
  { tipo: 'corral', look: 'caixas', nome: 'Cercado de blocos', versao: 'até a v0.111.0' },
  { tipo: 'beasthouse', look: 'caixas', nome: 'Casa das Feras de blocos', versao: 'até a v0.111.0' },
  { tipo: 'citadel', look: 'caixas', nome: 'Cidadela de blocos', versao: 'até a v0.111.0' },
  { tipo: 'mon_abund', look: 'caixas', nome: 'Monumento da Abundância de blocos', versao: 'até a v0.111.0' },
  { tipo: 'mon_guerra', look: 'caixas', nome: 'Monumento da Guerra de blocos', versao: 'até a v0.111.0' },
  { tipo: 'mon_saber', look: 'caixas', nome: 'Monumento do Saber de blocos', versao: 'até a v0.111.0' },
  { tipo: 'temple', look: 'cupola', nome: 'Catedral de cúpula', versao: 'guardado, sem versão' },
  { tipo: 'house', col: 'house-b', era: 1, look: 'gemeas', nome: 'Casa de duas cabanas', versao: 'até a v0.136.0' },
];
// Câmera na seção de recursos: nas primeiras fileiras (árvores)
export function olharRecursos(zoom = view.w < 700 ? 0.6 : 1) {
  const c = C0 + D_REC - PASSO_REC / 2;
  cam.zoom = zoom; cam.x = 0; cam.y = (c + c) * 16;
}

// Aba Construções, em duas faixas (metade das colunas em cada). Na faixa, de cima para baixo: os antigos,
// o atual (Azul e Vermelho) e o espelhado. O antigo fica logo acima do atual, para comparar.
const D_FAIXA = 50, D_ANTIGO = [-10, -17], C_PRED = C0 - 28;
const colunaDe = a => a.col ? a.col : a.tipo === 'keep' ? 'base' : a.portao ? `seg:${a.tipo}:pgp` : a.tipo;
function montarPredios(era) {
  fila = [];
  const largura = l => l.reduce((t, c) => t + lado(c), 0) + VAO * (l.length - 1);
  const colunas = daCiv();
  let meio = 0;
  while (largura(colunas.slice(0, meio)) < largura(colunas) / 2) meio++;
  [colunas.slice(0, meio), colunas.slice(meio)].forEach((faixa, f) => {
    let t = -largura(faixa) / 2;       // posição ao longo da fileira, centrada no mapa
    for (const c of faixa) {
      const s = lado(c), m = t + s / 2, c0 = C_PRED + f * D_FAIXA;
      t += s + VAO;
      fila.push({ x: c0 + m, y: c0 - m });
      for (const [d0, team, flip] of LINHAS) if ((!flip || espelha(c)) && existe(c, era)) { const d = grego() ? Math.round(d0 * 9 / 7) : d0; coluna(c, c0 + m + d, c0 - m + d, team, civ === 'viking' ? 2 : era, flip, civ === 'viking' ? 'viking' : undefined); }
      const largoFalta = c.endsWith('pGGGp') && !existe(c.includes(':wall:') ? 'widestonegate' : 'widegate', era);
      if (!existe(c, era) || largoFalta) continue;
      // legenda à frente do prédio; `w` = largura que a coluna tem, para não invadir a vizinha
      const rotulo = (d, t, t2) => { const k = d + (puro(c).startsWith('seg:') ? s / 4 + 0.6 : s / 2 + 0.1); G.showcaseLabels.push({ x: c0 + m + k, y: c0 - m + k, w: (s + VAO) * 64, t, t2 }); };
      const { t: nome, t2 } = civ === 'viking' ? { t: 'Base', t2: 'salão da Era II' } : legendaDe(c, era);
      rotulo(0, semPrefixo(nome), t2);
      const velhos = saiu() ? [] : ANTIGOS.filter(a => colunaDe(a) === c && (!a.era || a.era === era));
      velhos.forEach((a, i) => {
        // um antigo: Azul e, atrás, Vermelho; dois ou mais: um por fileira, só o Azul
        (velhos.length > 1 ? [0] : [0, 1]).forEach(team => coluna(c, c0 + m + D_ANTIGO[i + team], c0 - m + D_ANTIGO[i + team], team, era, false, a.look));
        rotulo(D_ANTIGO[i], a.nome, 'antigo, ' + a.versao);
      });
    }
  });
}
// Ruínas paradas no lugar de cada prédio (sem kill: a Base daria fim de jogo)
function emRuinas(era) {
  const fica = b => b.greek && (b.type === 'farm' || !temSitio(b.type, era));   // grega sem ruína desenhada continua de pé (a Lavoura nunca vira ruína)
  for (const b of G.buildings) if (!fica(b)) G.effects.push({ greek: b.greek, team: b.team, kind: 'ruin', x: b.x, y: b.y, size: b.size, type: b.type, seed: b.id, flip: b.flip, egypt: b.egypt, look: b.look, model: b.model, era, t: 1, duration: Infinity });
  G.buildings = G.buildings.filter(fica);
}

// Seção Muralhas: recintos fechados de paliçada e de muralha, um reto e um na diagonal, cada um com
// portão simples e largo nas duas direções. Azul fechado; no Vermelho há aldeões junto, então os portões abrem.
// '.' = peça, 'g' = portão, 'G' = peça de portão largo. Cada lado: [x0, y0, dx, dy, molde]
const RETO = [[-3, -3, 1, 0, '.......'], [-3, -2, 0, 1, '.....'], [3, -2, 0, 1, '..g..'], [-3, 3, 1, 0, '..GGG..']];
const DIAGONAL = [[-5, 1, 1, -1, '.......'], [2, -4, 1, 1, '.g.'], [-4, 2, 1, 1, '.g.'], [-1, 5, 1, -1, '.GGG.g.']];
// Oito quinas entre trecho reto e trecho na diagonal
const MISTA = [[-1, -3, 1, 0, '...'], [2, -2, 1, 1, '..'], [3, 0, 0, 1, '..'], [1, 3, 1, -1, '..'], [-1, 3, 1, 0, '..'], [-3, 1, 1, 1, '..'], [-3, -1, 0, 1, '..'], [-2, -2, 1, -1, '.']];
const D_MUR = [-6, 6];
function montarMuralhas(era) {
  const c0 = C0;
  [['palisade', RETO], ['palisade', DIAGONAL], ['wall', RETO], ['wall', DIAGONAL], ['wall', MISTA]].forEach(([tipo, planta], k) => {
    const portao = tipo === 'wall' ? 'stonegate' : 'gate';
    if (opcoes.daEra && era < ageOfType(tipo)) return;
    D_MUR.forEach((d, team) => {
      const m = planta === MISTA ? -25 : Math.round((k - 1.5) * 10), cx = c0 + m + d, cy = c0 - m + d;
      for (const [x0, y0, dx, dy, molde] of planta) {
        const ax = WALL_AXES.find(a => WALL_STEP[a][0] === dx && WALL_STEP[a][1] === dy), largo = [];
        [...molde].forEach((c, i) => {
          const b = por(c === '.' || opcoes.daEra && era < ageOfType(portao) ? tipo : portao, cx + x0 + dx * i, cy + y0 + dy * i, team, era, { dir: WALL_AXES.indexOf(ax) });
          if (c === 'G' && b.gate) largo.push(b);
          if (team && b.gate && (c === 'g' || largo.length === 2)) addUnit('villager', b.x + 0.5 + (dy ? -1.1 : 0), b.y + 0.5 + (dy ? 0 : -1.1), team).manual = true;
        });
        largo.forEach((b, i) => Object.assign(b, { wg: largo[1].id, wi: i - 1, wax: ax, wcx: largo[1].x, wcy: largo[1].y }));
      }
      if (!team) G.showcaseLabels.push({ x: cx + 5, y: cy + 5, t: `${civName(tipo) || BUILDINGS[tipo].name} ${planta === RETO ? 'reta' : planta === MISTA ? 'reta com diagonal' : 'na diagonal'}` });
    });
  });
  // Fazendas encostadas: uma roça só, com cerca por fora (quadra cheia e, embaixo, desencontradas)
  D_MUR.forEach((d, team) => {
    const cx = c0 + 24 + d, cy = c0 - 24 + d;
    (team ? [[0, 0], [2, 0], [4, 1], [0, 2], [2, 2], [1, 4]] : [[0, 0], [2, 0], [4, 0], [0, 2], [2, 2], [4, 2], [0, 4], [2, 4], [4, 4]]).forEach(([x, y], i) => por('farm', cx + x - 3, cy + y - 3, team, era, { model: (i + Math.floor(i / 3)) % 3 }));
    if (!team) G.showcaseLabels.push({ x: cx + 4, y: cy + 4, t: egito() ? 'Campos irrigados encostados' : 'Fazendas encostadas' });
  });
}
function olharMuralhas(zoom = view.w < 700 ? 0.5 : 0.75) { cam.zoom = zoom; cam.x = 0; cam.y = 2 * C0 * 16; }

// Refazer o chão do mapa de 192 leva quase 1 s: quando o terreno é o mesmo (trocar de era,
// Obra, Dano...), aproveita o que está pronto. `gen` diz se outra partida mexeu nele.
let chaoFeito = '';
function chao() {
  let h = 0;
  for (let i = 0; i < G.tile.length; i++) if (G.tile[i]) h = (Math.imul(h, 31) + i * 8 + G.tile[i]) | 0;
  const chave = [secao, opcoes.daEra, opcoes.dano === 3 && !opcoes.obra, h].join('|');
  if (chave + '|' + groundStats.gen === chaoFeito && groundOk()) return refreshChunks();
  buildGround();
  chaoFeito = chave + '|' + groundStats.gen;
}

// Monta a vitrine de UMA era (1 a 5). Chamar de novo troca a era.
export function montarVitrine(era = 1, manterCamera = false, qual = manterCamera ? secao : 'predios', qualCiv = civ) {
  eraAtual = era; civ = qualCiv; secao = temAba(qual) ? qual : (ABAS_CIV[civ]?.[0] || 'predios');
  if (grego() || saiu()) opcoes.pesquisas = false;   // não há pesquisa com desenho grego
  qual = secao;
  const camAntes = { x: cam.x, y: cam.y, zoom: cam.zoom };
  if (qual === 'fundos') return montarFundo();
  setMapSize(192);
  generateMap(7, 'normal');
  G.tile.fill(0); G.blocked.fill(0); G.objectAt.fill(null);
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.stumps = []; G.fauna = []; G.guards = []; G.relics = null; G.villages = [];
  G.desertGround = G.seaGround = G.lane = null;
  G.civ = egito() ? ['egypt', 'egypt'] : ['medieval', 'medieval'];   // depois do generateMap, que volta ao medieval
  G.title = false; G.over = false;
  G.age = [era, era];
  // Como o Debug IAs: não salva e não aceita ordens; as IAs nunca pensam
  G.spectate = true; G.showcase = true; G.poseMotion = opcoes.movimento;
  G.aiBlue = createAIState('normal'); G.aiBlue.res = G.res;
  G.ai.thinkTimer = G.aiBlue.thinkTimer = 1e12;
  const tec = opcoes.pesquisas ? { arrowslits: true, plow: true, rotation: true, millstone: true, windmill: true, pitsaw: true, hydrosaw: true, galleries: true, richvein: true, lookout: true, bell: true, spyglass: true, stockade: true, copyist: true, copyist2: true, exchange: true, nets: true, hull: true, sails: true, nursery: true, trawl: true, tw1: true, tw2: true, tw3: true, bl1: true, bl2: true, bl3: true } : {};
  if (opcoes.pesquisas && secao === 'unidades') Object.assign(tec, { axe: true, bowsaw: true, mining: true, wheelbarrow: true, cart: true, counterweight: true });   // as que mudam o desenho da unidade
  G.cityTech = [{ ...tec }, { ...tec }];
  for (const t of G.tech) t.masonry = opcoes.pesquisas ? 3 : 0;   // Alvenaria reforçada nível III (talude) com Pesquisas ligado
  initIntel();

  G.showcaseLabels = [];
  if (secao === 'predios') montarPredios(era); else if (secao === 'recursos') montarRecursos(); else if (secao === 'muralhas') montarMuralhas(era); else if (secao === 'tiros') montarTiros(); else if (secao === 'relevo') montarRelevo(); else if (secao === 'chao') montarChao(); else if (secao === 'reliquias') montarReliquias(era); else if (secao === 'aldeias') montarAldeias(); else if (secao === 'telas') { /* só o painel, ver telas() */ } else montarPoses(era);
  if (opcoes.dano === 3 && !opcoes.obra) emRuinas(era);
  G.time = 12.3;
  initFog(false);
  chao();
  redrawMinimapBase();
  app.running = true; app.paused = false; app.frozen = false; app.selectMode = false; app.speed = 1;
  hideOverlay();
  refreshActions();
  updateUI();
  if (manterCamera) Object.assign(cam, camAntes); else if (secao === 'recursos') olharRecursos(); else if (secao === 'muralhas') olharMuralhas(); else if (secao === 'tiros') olharTiros(); else if (secao === 'relevo') olharRelevo(); else if (secao === 'chao') olharChao(); else if (secao === 'reliquias') olharReliquias(); else if (secao === 'aldeias') olharAldeias(); else if (secao === 'telas') { cam.zoom = 0.75; cam.x = 0; cam.y = C0 * 32; } else if (secao !== 'predios') olharPoses(); else olharFila(0.08, view.w < 700 ? 0.5 : 0.75);
  if (secao !== 'telas') visual(false);
  barra(); telas();
  return { era, predios: G.buildings.length, colunas: daCiv().length };
}

// Aba Fundos do menu: a cena da tela de início, do jeito que o menu a desenha (G.title), sem o painel
function montarFundo() {
  setupTitleScene(fundo);
  G.spectate = true; G.showcase = true; G.showcaseFundo = true;
  G.ai.thinkTimer = 1e12;
  app.running = true; app.paused = false; app.frozen = false; app.selectMode = false; app.speed = 1;
  hideOverlay();
  refreshActions();
  updateUI();
  visual(false);
  redrawMinimapBase();
  barra(); telas();
  return { era: eraAtual, predios: G.buildings.length, colunas: daCiv().length };
}

// Câmera nas colunas: k = 0 (começo, Base) a 1 (fim, muralhas, na 2ª faixa), entre o Azul e o Vermelho
export function olharFila(k, zoom = cam.zoom || 1) {
  const p = fila[Math.round(k * (fila.length - 1))];
  const x = p.x - 2, y = p.y - 2;   // entre o antigo e o Vermelho atual
  cam.zoom = zoom;
  cam.x = (x - y) * 32;
  cam.y = (x + y) * 16;
}

// Troca a interface inteira entre a atual e a antiga; vale também para o menu de pausa aberto aqui
function visual(antigo) {
  if (!setOldSkin(antigo)) return;
  decorateStatic(); refreshActions(); updateUI();
}

// Seção Telas e botões: amostra de cada peça da interface, em todos os estados, e todos os ícones
function telas() {
  let el = document.getElementById('telas');
  if (!el) {
    el = document.createElement('div'); el.id = 'telas';
    document.getElementById('game').after(el);   // por baixo do botão de menu
  }
  el.classList.toggle('on', secao === 'telas');
  if (secao !== 'telas') { el.innerHTML = ''; return; }
  const custo = (o, falta) => Object.entries(o).map(([k, v]) => `<span class="cost${falta === k ? ' short' : ''}">${icon(k, 'ic-r')}${v}</span>`).join('');
  const peca = (ic, n, sub, cls = '') => `<button class="tile ${cls}">${icon(ic)}<span class="n">${n}</span><small>${sub}</small></button>`;
  const fila = (ic, cls, k) => `<button class="qitem ${cls}">${icon(ic)}${icon('remove', 'qx')}${cls === 'wait' ? '<span class="qw">sem casa</span>' : ''}<span class="qbar"><i style="width:${k}%"></i></span></button>`;
  const parte = (t, h) => `<section><h3>${t}</h3>${h}</section>`;
  el.innerHTML =
    parte('Botões de ação e fila de treino', `<div class="acts"><button class="tabs"><span class="on">Economia</span><span>Defesa</span><span>Militar</span></button>` +
      peca('villager', 'Aldeão', custo({ food: 50 })) + peca('cavalry', 'Cavaleiro', custo({ food: 60, gold: 70 }, 'gold'), 'off') + peca('stonetower', 'Balista', custo({ wood: 50, gold: 60, stone: 125 })) +
      peca('attack', 'Atacar', 'movendo') + peca('attack', 'Atacar', 'toque no mapa', 'main') + peca('stance_def', 'Defensiva', 'postura') + peca('form_line', 'Linha', 'formação') +
      fila('soldier', 'active', 55) + fila('archer', '', 0) + fila('soldier', 'wait', 100) + '</div>') +
    parte('Grupos e barra rápida', `<div class="fila">${[['soldier', 12, 90], ['archer', 8, 60], ['cavalry', 5, 30]].map(([t, n, v]) => `<button class="chip">${icon(t)}<span class="cn">${n}</span><span class="hp"><i style="width:${v}%"></i></span></button>`).join('')}` +
      '<button>Botão comum</button><button disabled>Desligado</button></div>') +
    parte('Menu', `<div class="menu-card"><h2>Nova partida</h2><p>Texto de leitura, com um trecho <span class="dim">mais apagado</span> e um <span class="warn">aviso</span>.</p>
      <div class="opts mapsizes"><span>Mapa:</span><button class="main">Pequeno<small>48×48</small></button><button>Médio<small>96×96</small></button><button>Grande<small>192×192</small></button></div>
      <div class="levelcards"><button class="levelcard"><span class="lvpips"><i class="on"></i><i></i><i></i></span><span class="lvtext"><span class="lvname">Fácil</span><span class="lvinfo">o inimigo cresce devagar</span></span><span class="lvgo">›</span></button>
      <button class="levelcard sel"><span class="lvpips"><i class="on"></i><i class="on"></i><i></i></span><span class="lvtext"><span class="lvname">Normal <em class="lvtag">Recomendado</em></span><span class="lvinfo">equilibrado</span></span><span class="lvgo">›</span></button></div>
      <button class="main wide">Continuar</button><button class="wide">Menu inicial</button></div>`) +
    parte('Avisos', '<div class="fila"><span class="aviso paper">Casa pronta</span></div>') +
    parte('Ícones', `<div class="icones">${Object.keys(ICONS).map(k => `<img src="${ICONS[k]}" alt="" title="${k}">`).join('')}</div>`);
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
      if (b.dataset.sec) montarVitrine(eraAtual, false, b.dataset.sec);
      else if (b.dataset.fundo) { fundo = (fundo + 1) % SCENE_NAMES.length; montarFundo(); }
      else if (b.dataset.visual) { visual(!oldSkin); barra(); telas(); }
      else if (b.dataset.era) montarVitrine(+b.dataset.era, true);
      else if (b.dataset.dano) { opcoes.dano = (opcoes.dano + 1) % DANO.length; montarVitrine(eraAtual, true); }
      else if (b.dataset.op === 'obra') { opcoes.obra = (opcoes.obra + 1) % OBRA.length; montarVitrine(eraAtual, true); }
      else { opcoes[b.dataset.op] = !opcoes[b.dataset.op]; montarVitrine(eraAtual, true); }
    };
  }
  const op = (k, n) => `<button data-op="${k}" class="${opcoes[k] ? 'main' : ''}">${n}</button>`;
  const fundos = secao === 'fundos';   // cada cena tem as suas eras
  el.innerHTML = (fundos ? '' : `<span><b>${NOME_CIV[civ]}</b> · <b class="t0">Azul</b> × <b class="t1">Vermelho</b> · Era</span>` +
    ['I', 'II', 'III', 'IV', 'V'].map((n, k) => `<button data-era="${k + 1}" class="${k + 1 === eraAtual ? 'main' : ''}">${n}</button>`).join('')) +
    [['predios', 'Construções'], ['recursos', 'Recursos'], ['muralhas', 'Muralhas e fazendas'], ['unidades', 'Unidades'], ['animais', 'Animais'], ['reliquias', 'Relíquias'], ['aldeias', 'Aldeias'], ['navios', 'Navios'], ['tiros', 'Tiros e pontes'], ['relevo', 'Relevo'], ['chao', 'Chão'], ['telas', 'Telas e botões'], ['fundos', 'Fundos do menu']].filter(([k]) => temAba(k)).map(([k, n]) => `<button data-sec="${k}" class="${k === secao ? 'main' : ''}">${n}</button>`).join('') +
    (fundos ? `<button data-fundo="1" class="main">Tela ${fundo + 1} de ${SCENE_NAMES.length}: ${SCENE_NAMES[fundo]} ›</button>` : '') +
    (['fundos', 'recursos', 'animais', 'reliquias', 'aldeias', 'tiros', 'relevo', 'chao', 'telas'].includes(secao) ? '' : op('daEra', 'Só da era') + (grego() || saiu() ? '' : op('pesquisas', 'Pesquisas'))) +
    (['predios', 'muralhas'].includes(secao) ? op('obra', 'Obra: ' + ETAPA[opcoes.obra]) + `<button data-dano="1" class="${opcoes.dano ? 'main' : ''}">Dano: ${DANO[opcoes.dano]}</button>` : ['fundos', 'recursos', 'tiros', 'relevo', 'chao'].includes(secao) ? '' : secao === 'telas' ? `<button data-visual="1" class="main">${oldSkin ? 'Visual antigo (até a v0.115.0)' : 'Visual atual'}</button>` : op('movimento', 'Movimento'));
}
