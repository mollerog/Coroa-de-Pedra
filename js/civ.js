// =====================================================================
// NOME E ÍCONE POR CIVILIZAÇÃO (docs/jogo/16, parte 2)
// Por dentro os tipos continuam os do medieval (soldier, barracks...);
// aqui só muda como o lado Egito (ou Grécia) chama e mostra cada um. O que não está
// na tabela fica com o nome medieval.
// =====================================================================
import { G, cityOn } from './state.js';
import { ANIMALS, DEF, MEDIEVAL_TECH, UNITS } from './config.js';

// tipo: [nome, plural, nome curto]; icon = ícone da tropa egípcia pronta (arte da Arena)
const EGYPT = {
  villager:    { name: 'Camponês', icon: 'eg_villager', plural: 'Camponeses', fem: 'Camponesa' },
  scout:       { name: 'Batedor', icon: 'eg_scout', plural: 'Batedores' },
  warden:      { name: 'Adagueiro', plural: 'Adagueiros', icon: 'eg_blades' },
  soldier:     { name: 'Lanceiro do Nilo', plural: 'Lanceiros do Nilo', short: 'Lanceiro', icon: 'eg_lancer' },
  swordsman:   { name: 'Guarda de khopesh', plural: 'Guardas de khopesh', short: 'Khopesh', icon: 'eg_guard' },
  archer:      { name: 'Arqueiro medjai', plural: 'Arqueiros medjai', short: 'Medjai', icon: 'eg_medjai' },
  skirmisher:  { name: 'Arpoador', plural: 'Arpoadores', icon: 'eg_harpoon' },
  cavalry:     { name: 'Biga de lanceiro', plural: 'Bigas de lanceiro', short: 'Biga', icon: 'eg_lancechariot' },
  horsearcher: { name: 'Biga batedora', plural: 'Bigas batedoras', short: 'Biga arco', icon: 'eg_chariot' },
  healer:      { name: 'Sacerdote sem', plural: 'Sacerdotes sem', short: 'Sem', icon: 'eg_sem' },
  templar:     { name: 'Guardião de Sobek', plural: 'Guardiões de Sobek', short: 'Guardião', icon: 'eg_shield' },
  priest:      { name: 'Sumo sacerdote', plural: 'Sumos sacerdotes', short: 'Sumo sac.', icon: 'eg_priest' },
  bugler:      { name: 'Corneteiro de guerra', plural: 'Corneteiros de guerra', short: 'Corneta', icon: 'eg_bugler' },
  runner:      { name: 'Corredor de biga', plural: 'Corredores de biga', short: 'Corredor', icon: 'eg_runner' },
  climber:     { name: 'Escalador', plural: 'Escaladores', short: 'Escalador', icon: 'eg_climber' },
  priestess:   { name: 'Sacerdotisa de Sekhmet', plural: 'Sacerdotisas de Sekhmet', short: 'Sacerdotisa', icon: 'eg_priestess' },
  bearer:      { name: 'Porta-estandarte', plural: 'Porta-estandartes', short: 'Estandarte', icon: 'eg_bearer' },
  reader:      { name: 'Sacerdote leitor', plural: 'Sacerdotes leitores', short: 'Leitor', icon: 'eg_reader' },
  champion:    { name: 'Guarda sherden', plural: 'Guardas sherden', short: 'Sherden', icon: 'eg_sherden' },
  royalknight: { name: 'Machadeiro de Seth', plural: 'Machadeiros de Seth', short: 'Machado', icon: 'eg_axe' },
  warcamel:    { name: 'Camelo de guerra', short: 'Camelo', icon: 'eg_camel' },
  oxcart:      { name: 'Carro de bois', short: 'Carro', icon: 'eg_oxcart' },
  donkeycart:  { name: 'Carro de burro', short: 'Burro', icon: 'eg_donkeycart' },
  warelephant: { name: 'Elefante de guerra', short: 'Elef. guerra', icon: 'eg_elephant' },
  stonetower:  { name: 'Bastião de arqueiros', short: 'Bastião' },
  bl1:         { name: 'Cordas trançadas', short: 'Cordas', desc: 'Todos os Bastiões recarregam mais rápido (4,0 → 3,5 s). Exige Seteiras (Base).' },
  bl2:         { name: 'Pontas de bronze', short: 'Pontas', desc: 'Todos os Bastiões dão +4 de dano (22 → 26). Exige Flechas de ferro 1 (Ferreiro).' },
  bl3:         { name: 'Plataforma reforçada', short: 'Plataforma', desc: 'Todos os Bastiões recarregam em 3,0 s e ignoram 2 pontos de armadura. Exige Alvenaria reforçada 2 (Cantaria).' },
  crossbow:    { name: 'Arqueiro composto', plural: 'Arqueiros compostos', short: 'Composto', icon: 'eg_composite' },
  arquebus:    { name: 'Fundeiro de chumbo', plural: 'Fundeiros de chumbo', short: 'Fundeiro', icon: 'eg_slinger' },
  heavycrossbow: { name: 'Arco reforçado', short: 'Arco reforç.', icon: 'eg_composite2', desc: 'Os Arqueiros compostos ganham couraça e arco reforçado: 60 de vida e 14 de ataque (os que já existem também). O preço não muda.' },
  tamepanther: { name: 'Leopardo domado', plural: 'Leopardos domados', short: 'Leopardo', icon: 'eg_leopard', strong: 'Não luta · leve à Casa das Feras para treinar o Leopardo de guerra' },
  warpanther:  { name: 'Leopardo de guerra', plural: 'Leopardos de guerra', short: 'Leopardo', icon: 'eg_warleopard' },
  dock:        { name: 'Porto do Nilo', short: 'Porto' },
  fishboat:    { name: 'Barco de pesca', plural: 'Barcos de pesca', short: 'Pesca', icon: 'eg_fishboat' },
  galley:      { name: 'Galé', plural: 'Galés', short: 'Galé', icon: 'eg_galley' },
  fireship:    { name: 'Navio de fogo', plural: 'Navios de fogo', short: 'Fogo', icon: 'eg_fireship' },
  transport:   { name: 'Transporte', plural: 'Transportes', short: 'Barca', icon: 'eg_transport' },
  siegeship:   { name: 'Torre flutuante', plural: 'Torres flutuantes', short: 'Torre', icon: 'eg_siegeship', strong: 'Chuva de flechas contra prédios no litoral · fraca contra navios' },
  cannonship:  { name: 'Torre flutuante real', short: 'Torre II', icon: 'eg_cannonship', desc: 'As Torres flutuantes ficam reais: 220 de vida, +150 em prédios, alcance 8 (as que já existem também). O preço não muda.' },
  wargalley:   { name: 'Galé de guerra', short: 'Galé II', icon: 'eg_wargalley' },
  galleass:    { name: 'Galé pesada', short: 'Galé III', icon: 'eg_galleass', desc: 'As Galés de guerra viram Galés pesadas: 240 de vida, 15 de dano, alcance 7 (as que já existem também). O preço não muda.' },
  heavyfire:   { name: 'Navio de fogo pesado', short: 'Fogo II', icon: 'eg_heavyfire' },
  transport2:  { name: 'Transporte grande', short: 'Barca II', icon: 'eg_transport2' },
  transport3:  { name: 'Barcaça grande', short: 'Barca III', icon: 'eg_transport3' },
  ram:         { name: 'Abrigo de sapadores', plural: 'Abrigos de sapadores', short: 'Sapadores', icon: 'eg_shelter' },
  longspear:   { name: 'Lança longa do Nilo', short: 'Lança longa', icon: 'eg_lancer2', desc: 'Os Lanceiros do Nilo ganham lança longa e couraça de linho: 85 de vida em vez de 70 (os que já existem também). O preço não muda.' },
  halberd:     { name: 'Lanceiro da guarda real', short: 'Guarda real', icon: 'eg_lancer3', desc: 'Os Lanceiros viram a Guarda real: 100 de vida e 7 de ataque (os que já existem também). O preço não muda.' },
  heavysword:  { name: 'Khopesh pesado', icon: 'eg_guard2', desc: 'Os Guardas de khopesh ganham escamas de bronze: 100 de vida e 10 de ataque (os que já existem também). O preço não muda.' },
  veteran:     { name: 'Medjai veterano', short: 'Veterano', icon: 'eg_medjai2', desc: 'Os Arqueiros medjai viram veteranos: 45 de vida em vez de 35 (os que já existem também). O preço não muda.' },
  longbow:     { name: 'Arco longo medjai', short: 'Arco longo', icon: 'eg_medjai3', desc: 'Os Medjai veteranos pegam o arco longo: atiram 1 casa mais longe, alcance 6 (os que já existem também). O preço não muda.' },
  // pesquisas com nome próprio (mesmo efeito e preço); `eg_i_*` = ícone desenhado em icons-art.js
  melee:       { name: 'Armas de bronze', short: 'Armas', desc: '+2 de ataque para quem luta de perto (lanças, khopesh, machados, bigas de lanceiro e Batedor)' },
  ranged:      { name: 'Flechas de bronze', short: 'Flechas' },
  armor:       { name: 'Couraça de escamas', short: 'Couraça' },
  tech_armor:  { name: 'Couraça de escamas', icon: 'eg_i_scales' },
  wheelbarrow: { name: 'Canga com cestos', short: 'Canga', art: 'eg_i_yoke', desc: 'Camponeses carregam 15 em vez de 10 e andam 10% mais rápido.' },
  cart:        { name: 'Burro com alforjes', short: 'Alforjes', art: 'eg_i_donkey', desc: 'Mais +5 de carga (20) e camponeses mais 10% rápidos.' },
  horseshoe:   { name: 'Rodas de seis raios', short: 'Rodas', icon: 'eg_i_wheel', desc: 'Bigas 25% mais rápidas; as outras tropas montadas, 15%.' },
  barding:     { name: 'Biga blindada', short: 'Blindada', desc: 'As Bigas de lanceiro ganham blindagem de bronze: 125 de vida e 8 de ataque (as que já existem também). O preço não muda.' },
  axe:         { name: 'Machado de bronze', short: 'Machado' },
  bowsaw:      { name: 'Serra de bronze', short: 'Serra' },
  pitsaw:      { name: 'Cavalete de serrar', short: 'Cavalete' },
  hydrosaw:    { name: 'Balsas de toras', short: 'Balsas' },
  windmill:    { name: 'Canais de irrigação', short: 'Canais', icon: 'eg_i_canals' },
  rotation:    { name: 'Cheia do Nilo', short: 'Cheia', desc: 'Fazendas rendem mais +150 de comida por plantio.' },
  counterweight: { name: 'Torre mais alta', short: 'Mais alta', desc: 'Torre de assalto atira 1 casa mais longe (7 → 8).' },
  bell:        { name: 'Tambor de alarme', short: 'Tambor', icon: 'eg_i_drum' },
  spyglass:    { name: 'Espelho de sinais', short: 'Espelho', icon: 'eg_i_mirror' },
  copyist:     { name: 'Escribas' },
  copyist2:    { name: 'Mestres escribas', short: 'Mestres' },
  exchange:    { name: 'Pesos de deben', short: 'Deben', icon: 'eg_i_deben' },
  mon_guerra_2: { name: 'Bronze do faraó', short: 'Bronze' },
  chariotcharge: { name: 'Carga de bigas', short: 'Carga', icon: 'eg_lancechariot' },
  royalsappers: { name: 'Sapadores reais', short: 'Sap. reais', icon: 'eg_shelter' },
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
  corral:     { name: 'Cercado', desc: 'Guarda até 5 camelos e elefantes domesticados: camelo vira Camelo de guerra e, na Era IV, elefante vira Elefante de guerra. Carro de bois e Carro de burro só se treinam.' },
  siege:      { name: 'Oficina de cerco', short: 'Cerco' },
  blacksmith: { name: 'Forja de bronze', short: 'Forja' },
  watch:      { name: 'Vigia' },
  palisade:   { name: 'Cerca de junco', short: 'Cerca' },
  wall:       { name: 'Muralha', short: 'Muralha' },
  chapel:     { name: 'Santuário' },
  citadel:    { name: 'Fortaleza de fronteira', short: 'Fortaleza' },
  temple:     { name: 'Templo' },
  library:    { name: 'Casa da Vida' },
  masonry:    { name: 'Oficina dos pedreiros', short: 'Pedreiros' },
  sawmill:     { name: 'Carpintaria' },
  tusks:       { name: 'Elefante real', short: 'Elef. real', desc: 'Os Elefantes encouraçados viram Elefantes reais, com presas de bronze: 18 de ataque, também no pisão. O preço não muda.' },
  fold:       { name: 'Curral' },
  mon_abund:  { name: 'Obelisco' },
  mon_guerra: { name: 'Colosso' },
  mon_saber:  { name: 'Pirâmide', female: true },
};

// Grécia (ainda não jogável): nomes aprovados pelo Gabriel em 31/12. Fora da tabela, vale o medieval
// (Casa, Mina, Mercado, Quartel, Campo de arqueiros, Estábulo, Oficina de cerco, Templo, Torre).
// A Ágora será um prédio próprio, não o Mercado.
const GREEK = {
  keep:       { name: 'Pritaneu' },
  camp:       { name: 'Pritaneu' },
  store:      { name: 'Armazém' },
  farm:       { name: 'Lavoura', female: true },
  mill:       { name: 'Moinho d\'água', short: 'Moinho' },
  sawmill:    { name: 'Carpintaria', female: true },
  outpost:    { name: 'Posto de fronteira', short: 'Posto' },
  watch:      { name: 'Torre de sinais', short: 'Sinais', female: true },
  blacksmith: { name: 'Forja', female: true },
  chapel:     { name: 'Santuário' },
};
const TABLES = { egypt: EGYPT, greek: GREEK };

const of = (type, team) => { const t = TABLES[G?.civ?.[team]]; return t && Object.hasOwn(t, type) ? t[type] : null; };
// Nome grego fora de partida grega (Debug civilizações)
export const greekName = type => GREEK[type]?.name || null;
// Construções que já têm desenho egípcio no jogo (`b.egypt` força, na Debug vitrine; desenho guardado `b.look` é medieval)
const EGYPT_ART = new Set(['keep', 'camp', 'house', 'store', 'farm', 'mill', 'mine', 'market', 'barracks', 'archery', 'blacksmith', 'chapel', 'stable', 'tower', 'stonetower', 'watch', 'palisade', 'wall', 'gate', 'stonegate', 'widegate', 'widestonegate', 'siege', 'corral', 'temple', 'mon_abund', 'mon_guerra', 'mon_saber', 'citadel', 'beasthouse', 'tavern', 'dock', 'library', 'sawmill', 'fold', 'outpost', 'masonry', 'deepmine', 'deepquarry']);
// Botão da construção: ícone com o desenho egípcio quando o seu lado é Egito
export const civArtIcon = type => G?.civ?.[0] === 'egypt' && EGYPT_ART.has(type);
export const egyptian = b => EGYPT_ART.has(b.type) && !b.look && (b.egypt ?? G?.civ?.[b.team] === 'egypt');

// Animal domesticado que o treino gasta: o Carro de bois do Egito não pede búfalo (decisão do Gabriel, 28/12)
export const mountOf = (type, team = 0) => G?.civ?.[team] === 'egypt' && type === 'oxcart' ? null : UNITS[type].mount;

// Pesquisa com o nome do lado Egito (o resto dos campos é o de CITY_TECHS)
const FRANCE_ICON = { veteran1: 'slinger', veteran2: 'paveser' };
export const civTech = (id, info, team = 0) => { const e = of(id, team); return e ? { ...info, name: e.name, short: e.short || e.name, desc: e.desc || info.desc, icon: e.art || (e.icon ? id : info.icon) } : FRANCE_ICON[id] && G?.civ?.[team] !== 'egypt' ? { ...info, icon: FRANCE_ICON[id] } : info; };
// Devolvem null quando vale o nome (ou o ícone) medieval
export const civName = (type, team = 0, fem = false) => { const e = of(type, team); return e ? (fem && e.fem) || e.name : null; };
export const civShort = (type, team = 0) => { const e = of(type, team); return e ? e.short || e.name : null; };
export const civFemale = (type, team = 0) => !!of(type, team)?.female;   // nome feminino ("a Pirâmide")
export const civPlural = (type, team = 0) => of(type, team)?.plural || null;
export const civIcon = (type, team = 0) => of(type, team)?.icon || null;
export const civDesc = (type, team = 0) => of(type, team)?.desc || null;   // dica da construção

// O que o Egito não tem na 1ª versão (docs/jogo/16, parte 3): sai dos menus, das pesquisas e das escolhas da IA.
// O Cercado egípcio não tem búfalo; tigre o Egito não doma.
const EGYPT_MISSING = new Set(['lancer', 'bombard', 'tamebuffalo', 'tametiger', 'wartiger']);
const EGYPT_ONLY = new Set(['chariotcharge', 'royalsappers', 'donkeycart', 'bugler', 'runner', 'climber', 'priestess', 'bearer', 'reader', 'wetleather', 'sledge', 'wedjat', 'crochide', 'talus', 'desertwell', 'shelterwall', 'baskets', 'logsled', 'sealedsilo', 'tamecroc', 'tamehippo']);   // e o que só ele tem
const MEDIEVAL_ONLY = new Set(['maceman', 'confessor', 'preacher', 'royalarcher', 'windlass', 'ironwheels', 'vigil', 'oath', 'caltrops', 'hostel', 'hoist', 'carpentry', 'bakery', 'ramparts', 'warhorses']);
// O que era do antigo "Medieval" e é de outro povo: saiu da França (o Egito continua com a versão dele). Os desenhos estão no Debug civilizações
const FRANCE_OUT = new Set(['axeman', 'greatsword', 'blackknight', 'fireship', 'heavyfire', 'longbow']);
export const civHas = (type, team = 0) => (G?.civ?.[team] === 'egypt' ? !EGYPT_MISSING.has(type) && !MEDIEVAL_ONLY.has(type) : !EGYPT_ONLY.has(type) && !FRANCE_OUT.has(type));
// Desenhos com chifre são dos Teutões: a França mostra o da era anterior (`teutoes`: Debug civilizações)
const HORNED = { maceman: 5, lancer: 5, cleaver: 5, ex_raider: 5, ex_brute: 4 };
export const franceEra = (u, era) => HORNED[u.type] && era >= HORNED[u.type] && u.look !== 'teutoes' && (u.civ ?? G?.civ?.[u.team]) !== 'egypt' ? HORNED[u.type] - 1 : era;

// O que cada construção do Egito treina a mais que a medieval (nenhuma que treina fica com menos de 3, fora o Templo)
const EGYPT_TRAIN = { barracks: ['bugler'], stable: ['runner'], siege: ['climber'], chapel: ['priestess'], citadel: ['bearer'], temple: ['reader'], outpost: ['scout', 'warden'] };
const MEDIEVAL_TRAIN = { barracks: ['maceman'], chapel: ['confessor'], temple: ['preacher'], citadel: ['royalarcher'], outpost: ['scout', 'skirmisher'] };
export const trainList = (type, team = 0) => [...(DEF[type].train || []), ...((G?.civ?.[team] === 'egypt' ? EGYPT_TRAIN : MEDIEVAL_TRAIN)[type] || [])];

// Carpintaria: Casa e Fazenda gastam menos madeira
export const buildCost = (type, team = 0) => (type === 'house' || type === 'farm') && cityOn(team, 'carpentry')
  ? { ...DEF[type].cost, wood: Math.round(DEF[type].cost.wood * MEDIEVAL_TECH.carpentry) } : DEF[type].cost;

// Leopardo: a pantera do Egito. A selvagem segue o lado do jogador
const leopard = type => type === 'panther' && G?.civ?.[0] === 'egypt';
export const animalName = type => leopard(type) ? 'Leopardo' : (ANIMALS[type] || DEF[type]).name;   // guardião de baú (bandido) não é animal
export const animalFem = type => !leopard(type) && !!(ANIMALS[type] || DEF[type]).fem;
export const noTame = (type, team) => (type === 'tiger' && G?.civ?.[team] === 'egypt') || (!!ANIMALS[type]?.swim && !!ANIMALS[type].tame && G?.civ?.[team] !== 'egypt');
export const civStrong = (type, team = 0) => of(type, team)?.strong || null;
// Dica do botão de construir que muda de texto no Egito
const TIPS = { beasthouse: 'Permite domar urso, leão e leopardo, guarda até 2 da mesma espécie (outra só entra quando esvaziar) e treina a fera de guerra dela, no máximo 2 vivas de cada. Para domar: o aldeão deixa comida perto da fera e recua, 3 vezes, sem tropa por perto. Aqui também se libera a doma do crocodilo e do hipopótamo, que ficam de guarda na água.' };
export const civTip = (type, team = 0) => (G?.civ?.[team] === 'egypt' && TIPS[type]) || null;
