// =====================================================================
// NOME E ÍCONE POR CIVILIZAÇÃO (docs/jogo/16, parte 2)
// Por dentro os tipos continuam os do medieval (soldier, barracks...);
// aqui só muda como o lado Egito chama e mostra cada um. O que não está
// na tabela fica com o nome medieval.
// =====================================================================
import { G } from './state.js';
import { ANIMALS, DEF } from './config.js';

// tipo: [nome, plural, nome curto]; icon = ícone da tropa egípcia pronta (arte da Arena)
const EGYPT = {
  villager:    { name: 'Camponês', icon: 'eg_villager', plural: 'Camponeses', fem: 'Camponesa' },
  scout:       { name: 'Batedor', icon: 'eg_scout', plural: 'Batedores' },
  warden:      { name: 'Duas adagas', plural: 'Duas adagas', short: 'Adagas', icon: 'eg_blades' },
  soldier:     { name: 'Lanceiro do Nilo', plural: 'Lanceiros do Nilo', short: 'Lanceiro', icon: 'eg_lancer' },
  swordsman:   { name: 'Guarda de khopesh', plural: 'Guardas de khopesh', short: 'Khopesh', icon: 'eg_guard' },
  archer:      { name: 'Arqueiro medjai', plural: 'Arqueiros medjai', short: 'Medjai', icon: 'eg_medjai' },
  skirmisher:  { name: 'Arpoador', plural: 'Arpoadores', icon: 'eg_harpoon' },
  cavalry:     { name: 'Biga de lanceiro', plural: 'Bigas de lanceiro', short: 'Biga', icon: 'eg_lancechariot' },
  horsearcher: { name: 'Biga batedora', plural: 'Bigas batedoras', short: 'Biga arco', icon: 'eg_chariot' },
  healer:      { name: 'Sacerdote sem', plural: 'Sacerdotes sem', short: 'Sem', icon: 'eg_sem' },
  templar:     { name: 'Escudeiro de Sobek', plural: 'Escudeiros de Sobek', short: 'Escudeiro', icon: 'eg_shield' },
  priest:      { name: 'Sumo sacerdote', plural: 'Sumos sacerdotes', short: 'Sumo sac.', icon: 'eg_priest' },
  champion:    { name: 'Guarda sherden', plural: 'Guardas sherden', short: 'Sherden', icon: 'eg_sherden' },
  royalknight: { name: 'Machadeiro de Seth', plural: 'Machadeiros de Seth', short: 'Machado', icon: 'eg_axe' },
  tamepanther: { name: 'Leopardo domado', plural: 'Leopardos domados', short: 'Leopardo', icon: 'eg_leopard', strong: 'Não luta · leve à Casa das Feras para treinar o Leopardo de guerra' },
  warpanther:  { name: 'Leopardo de guerra', plural: 'Leopardos de guerra', short: 'Leopardo', icon: 'eg_warleopard' },
  ram:         { name: 'Abrigo de sapadores', plural: 'Abrigos de sapadores', short: 'Sapadores', icon: 'eg_shelter' },
  catapult:    { name: 'Torre de assalto', plural: 'Torres de assalto', short: 'Torre móvel', icon: 'eg_siegetower' },

  // Acampamento de estrangeiros (no lugar da Taverna) e os mercenários dele
  tavern:      { name: 'Acampamento de estrangeiros', short: 'Acampamento' },
  axeman:      { name: 'Machadeiro cananeu', plural: 'Machadeiros cananeus', short: 'Machadeiro', icon: 'eg_mc_axeman' },
  slinger:     { name: 'Lançador líbio', plural: 'Lançadores líbios', short: 'Lançador', icon: 'eg_mc_slinger' },
  paveser:     { name: 'Dardeiro cananeu', plural: 'Dardeiros cananeus', short: 'Dardeiro', icon: 'eg_mc_paveser' },
  greatsword:  { name: 'Maceiro núbio', plural: 'Maceiros núbios', short: 'Maceiro', icon: 'eg_mc_greatsword' },
  blackknight: { name: 'Carro cananeu', plural: 'Carros cananeus', short: 'Carro', icon: 'eg_mc_blackknight' },

  keep:       { name: 'Casa do governador', short: 'Governador' },
  camp:       { name: 'Casa do governador', short: 'Governador' },   // a Base do Vermelho tem tipo próprio
  house:      { name: 'Casa de tijolo cru', short: 'Casa' },
  store:      { name: 'Armazém' },
  farm:       { name: 'Campo irrigado', short: 'Campo irrig.' },
  mill:       { name: 'Celeiro' },
  stable:     { name: 'Estábulo de bigas', short: 'Bigas' },
  siege:      { name: 'Oficina de cerco', short: 'Cerco' },
  blacksmith: { name: 'Forja de bronze', short: 'Forja' },
  watch:      { name: 'Vigia' },
  palisade:   { name: 'Cerca de junco', short: 'Cerca' },
  wall:       { name: 'Muralha', short: 'Muralha' },
  chapel:     { name: 'Santuário' },
  citadel:    { name: 'Fortaleza de fronteira', short: 'Fortaleza' },
  temple:     { name: 'Templo em terraços', short: 'Templo' },
  library:    { name: 'Casa da Vida' },
  masonry:    { name: 'Pedreiros' },
  fold:       { name: 'Curral' },
  mon_abund:  { name: 'Obelisco' },
  mon_guerra: { name: 'Colosso' },
  mon_saber:  { name: 'Pirâmide', female: true },
};

const of = (type, team) => G?.civ?.[team] === 'egypt' && Object.hasOwn(EGYPT, type) ? EGYPT[type] : null;
// Construções que já têm desenho egípcio no jogo (`b.egypt` força, na Debug vitrine; desenho guardado `b.look` é medieval)
const EGYPT_ART = new Set(['keep', 'camp', 'house', 'store', 'farm', 'mill', 'mine', 'market', 'barracks', 'archery', 'blacksmith', 'chapel', 'stable', 'tower', 'watch', 'palisade', 'wall', 'gate', 'stonegate', 'widegate', 'widestonegate', 'siege', 'temple', 'mon_abund', 'mon_guerra', 'mon_saber', 'citadel', 'beasthouse', 'tavern']);
// Botão da construção: ícone com o desenho egípcio quando o seu lado é Egito
export const civArtIcon = type => G?.civ?.[0] === 'egypt' && EGYPT_ART.has(type);
export const egyptian = b => EGYPT_ART.has(b.type) && !b.look && (b.egypt ?? G?.civ?.[b.team] === 'egypt');

// Devolvem null quando vale o nome (ou o ícone) medieval
export const civName = (type, team = 0, fem = false) => { const e = of(type, team); return e ? (fem && e.fem) || e.name : null; };
export const civShort = (type, team = 0) => { const e = of(type, team); return e ? e.short || e.name : null; };
export const civFemale = (type, team = 0) => !!of(type, team)?.female;   // nome feminino ("a Pirâmide")
export const civPlural = (type, team = 0) => of(type, team)?.plural || null;
export const civIcon = (type, team = 0) => of(type, team)?.icon || null;

// O que o Egito não tem na 1ª versão (docs/jogo/16, parte 3): sai dos menus, das pesquisas e das escolhas da IA.
// Sem Doca não há barcos; sem Cercado não há elefante, camelo nem búfalo. Tigre o Egito não doma.
const EGYPT_MISSING = new Set(['crossbow', 'arquebus', 'lancer', 'bombard', 'stonetower', 'corral', 'dock', 'heavycrossbow', 'tametiger', 'wartiger']);
export const civHas = (type, team = 0) => !(G?.civ?.[team] === 'egypt' && EGYPT_MISSING.has(type));

// Leopardo: a pantera do Egito. A selvagem segue o lado do jogador
const leopard = type => type === 'panther' && G?.civ?.[0] === 'egypt';
export const animalName = type => leopard(type) ? 'Leopardo' : (ANIMALS[type] || DEF[type]).name;   // guardião de baú (bandido) não é animal
export const animalFem = type => !leopard(type) && !!(ANIMALS[type] || DEF[type]).fem;
export const noTame = (type, team) => type === 'tiger' && G?.civ?.[team] === 'egypt';
export const civStrong = (type, team = 0) => of(type, team)?.strong || null;
// Dica do botão de construir que muda de texto no Egito
const TIPS = { beasthouse: 'Permite domar urso, leão e leopardo, guarda até 2 da mesma espécie (outra só entra quando esvaziar) e treina a fera de guerra dela, no máximo 2 vivas de cada. Para domar: a tropa bate até a fera cair exausta e o aldeão chega perto.' };
export const civTip = (type, team = 0) => (G?.civ?.[team] === 'egypt' && TIPS[type]) || null;
