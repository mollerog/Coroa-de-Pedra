// =====================================================================
// NOMES DO EGITO DENTRO DE FRASES (dicas, avisos, descrições, botões)
// civ.js troca o NOME de cada coisa; aqui se troca o que aparece escrito
// no meio de um texto. Só vale quando o seu lado é Egito: o medieval sai
// igual. Trocar de novo um texto já trocado não muda nada.
// Texto novo que cite um nome medieval: conferir se as regras pegam.
// =====================================================================
import { G } from './state.js';

// 1º as frases inteiras (mudam de gênero, listam tropas ou citam o que o Egito não tem)
const FRASES = [
  // eras
  ['Era do Acampamento', 'Era da Aldeia do Nilo'], ['Era da Vila', 'Era do Nomo'],
  ['Era da Fortaleza', 'Era do Reino'], ['Era do Castelo', 'Era do Império'],
  ['Guarda (escolta aldeões)', 'Adagueiro (escolta camponeses)'],
  ['Torre, Torre de vigia', 'Torre, Vigia'],
  ['Moinho, Aprisco (domesticar ovelha e cabra), Serraria, Doca', 'Celeiro, Curral (domesticar ovelha e cabra), Serraria, Porto do Nilo'],
  ['Espadachim, Besteiro, Estábulo/Cavaleiro e Arqueiro a cavalo', 'Guarda de khopesh, Arqueiro composto, Estábulo de bigas/Biga de lanceiro e Biga batedora'],
  ['Capela/Monge', 'Santuário/Sacerdote sem'],
  ['Oficina de cantaria, Oficina de cerco/Aríete', 'Oficina dos pedreiros, Oficina de cerco/Abrigo de sapadores'],
  ['Cercado (domesticar elefante, camelo e búfalo; Camelo de guerra e Carro de bois)', 'Cercado (domesticar elefante e camelo; Camelo de guerra)'],
  ['nível 2 da Ferraria', 'nível 2 da Forja de bronze'],
  ['nível 3 da Ferraria', 'nível 3 da Forja de bronze'],
  ['Cidadela e Campeão, Catedral e Sacerdote, Lanceiro a cavalo, ', 'Fortaleza de fronteira e Guarda sherden, Templo e Sumo sacerdote, '],
  ['Catapulta, Catapulta naval, Balista', 'Torre de assalto, Torre flutuante, Bastião de arqueiros'],
  ['Bombarda, Arcabuzeiro, Cavaleiro real, Contrapeso, Elefante real, Navio-canhão', 'Fundeiro de chumbo, Machadeiro de Seth, Torre mais alta, Elefante real, Torre flutuante real'],
  // descrições das construções
  ['Comida sem fim, 1 fazendeiro por vez. Replanta sozinha por 60 de madeira.', 'Comida sem fim, 1 camponês por vez. Replanta sozinho por 60 de madeira.'],
  ['As Fazendas coladas nele são colhidas mais rápido.', 'Os Campos irrigados colados nele são colhidos mais rápido.'],
  ['Galés, os navios de guerra, na Era III o Transporte e o Navio de fogo e na Era IV a Catapulta naval.', 'Galés, os navios de guerra, na Era III o Transporte e o Navio de fogo e na Era IV a Torre flutuante.'],
  ['Treina Lanceiro e Espadachim (corpo a corpo).', 'Treina Lanceiro do Nilo, Guarda de khopesh e Corneteiro de guerra.'],
  ['Treina Arqueiro, Escaramuçador, Besteiro e Arcabuzeiro (tiro).', 'Treina Arqueiro medjai, Arpoador, Arqueiro composto e Fundeiro de chumbo (tiro).'],
  ['Treina cavalaria: Cavaleiro, Arqueiro a cavalo e Lanceiro a cavalo.', 'Treina Biga de lanceiro, Biga batedora e Corredor de biga.'],
  ['Melhora a vida de muralha, portões de pedra, Torre e Balista.', 'Melhora a vida de muralha, portões de pedra, Torre e Bastião de arqueiros.'],
  ['Treina o Monge e o Templário,', 'Treina o Sacerdote sem, o Guardião de Sobek e a Sacerdotisa de Sekhmet,'],
  ['Treina o Sacerdote, que converte inimigos para o seu time, e pesquisa', 'Treina o Sumo sacerdote, que converte inimigos para o seu time, e o Sacerdote leitor; pesquisa'],
  ['Exige a Capela pronta.', 'Exige o Santuário pronto.'],
  ['Treina Aríete (Era III), Catapulta (IV) e Bombarda (V). Precisa de Ferraria pronta.', 'Treina Abrigo de sapadores (Era III), Torre de assalto (IV) e Escalador. Precisa da Forja de bronze pronta.'],
  ['Treina as elites: Campeão (Era IV) e Cavaleiro real (Era V), até 5 vivas de cada.', 'Treina as elites Guarda sherden (Era IV) e Machadeiro de Seth (Era V), até 5 vivas de cada, e o Porta-estandarte.'],
  ['Precisa de Quartel e Estábulo prontos.', 'Precisa de Quartel e Estábulo de bigas prontos.'],
  // pesquisas
  ['Cada plantio da fazenda rende', 'Cada plantio do Campo irrigado rende'],
  ['(vale para as próximas plantações)', '(vale para as próximas plantações)'],
  ['As Fazendas coladas no Moinho são colhidas', 'Os Campos irrigados colados no Celeiro são colhidos'],
  ['Fazendas rendem mais', 'Campos irrigados rendem mais'],
  ['Cada plantio das Fazendas dá', 'Cada plantio dos Campos irrigados dá'],
  ['Monge e Capela curam', 'Sacerdote sem e Santuário curam'],
  ['Campeão, Cavaleiro real e Arqueiro real', 'Guarda sherden e Machadeiro de Seth'],
  ['(inclusive Explorador)', '(inclusive Batedor)'],
  ['Catapulta atira 1 casa', 'Torre de assalto atira 1 casa'],
  // contra o que cada tropa é boa (o inimigo pode ser medieval ou egípcio: nomes de classe)
  ['Forte contra Cavaleiro · fraco contra Arqueiro', 'Forte contra cavalaria · fraco contra arqueiros'],
  ['Forte contra Lanceiro e Arqueiro a cavalo · fraco contra Cavaleiro e Escaramuçador', 'Forte contra lanceiros e arqueiros montados · fraco contra cavalaria e atiradores de dardo'],
  ['Forte contra quem atira: Arqueiro, Besteiro, Arcabuzeiro e Arqueiro a cavalo', 'Forte contra quem atira, a pé ou montado'],
  ['Forte contra Lanceiro e Espadachim', 'Forte contra infantaria'],
  ['Forte contra Arqueiro, Escaramuçador, Besteiro e Arcabuzeiro', 'Forte contra quem atira'],
  ['Escolta o Monge', 'Escolta o Sacerdote sem'],
  ['fraco contra Lanceiro e Espadachim', 'fraco contra infantaria'],
  ['Forte contra Arqueiro e Arqueiro a cavalo · fraco contra Lanceiro', 'Forte contra arqueiros · fraco contra lanceiros'],
  ['forte contra Lanceiro e infantaria lenta · fraco contra Arqueiro, Cavaleiro e catapulta', 'forte contra lanceiros e infantaria lenta · fraco contra arqueiros, cavalaria e cerco'],
  ['fraco contra Lanceiro, Balista e Besteiro', 'fraco contra lanceiros e tiro pesado'],
  ['fraco contra Lanceiro e Arqueiro a cavalo', 'fraco contra lanceiros e arqueiros montados'],
  ['fraco contra infantaria e Arqueiro', 'fraco contra infantaria e arqueiros'],
  ['fraco contra Lanceiro', 'fraco contra lanceiros'],
  ['bom contra Lanceiro', 'bom contra lanceiros'],
  ['fraca contra Torre, Balista e atiradores em terra', 'fraca contra torres e atiradores em terra'],
  ['para Torre e Balista', 'para torres'],
  ['caça atiradores, Monges, Sacerdotes e aldeões', 'caça atiradores, sacerdotes e quem coleta'],
  // alvo de quem converte (tipos do inimigo)
  ['só Lanceiro, Espadachim, Templário, Guarda, Quebra-escudo, Coustillier, Voulgier e bandido recrutado que luta de perto', 'só quem luta a pé e de perto'],
  ['só Arqueiro, Emboscador, Escaramuçador, Besteiro, Arcabuzeiro, Mateiro, Mascarado, Fundeiro e Paveseiro', 'só quem atira a pé'],
  ['só Cavaleiro, Arqueiro a cavalo, Lanceiro a cavalo, Laçador, Camelo de guerra e Gendarme', 'só tropas montadas'],
  ['só Aríete, Catapulta e Bombarda', 'só máquinas de cerco'],
  ['a catapulta acerta menos gente', 'o cerco acerta menos gente'],
  // ataque, ferraria e torres
  ['(Arqueiro, Escaramuçador, Arqueiro a cavalo, Arcabuzeiro) e para Base, Torre e Balista', '(Arqueiro medjai, Arpoador, Biga batedora, Fundeiro de chumbo) e para a Casa do governador, a Torre e o Bastião de arqueiros'],
  ['Base, Torre, Balista e Cidadela atiram', 'Casa do governador, Torre, Bastião de arqueiros e Fortaleza de fronteira atiram'],
  ['em Muralha, Portões de pedra, Torre e Balista', 'em Muralha, Portões de pedra, Torre e Bastião de arqueiros'],
  ['Muralha, Portões de pedra, Torre e Balista:', 'Muralha, Portões de pedra, Torre e Bastião de arqueiros:'],
  ['(Cantaria)', '(Pedreiros)'],
  ['Torres de vigia avisam', 'As Vigias avisam'],
  // dicas e avisos
  ['construa Fazendas: comida sem fim', 'construa Campos irrigados: comida sem fim'],
  ['ou construa Fazendas.', 'ou construa Campos irrigados.'],
  ['construa Fazendas (cada uma ocupa 1 aldeão)', 'construa Campos irrigados (cada um ocupa 1 camponês)'],
  ['Torre de vigia pronta', 'Vigia pronta'],
  ['pesquisar Atalaia, Sino e Luneta', 'pesquisar Atalaia, Tambor de alarme e Espelho de sinais'],
  ['treine Lanceiro (bom contra cavalo) e, na Era III, Espadachim (caça atiradores). Arqueiros saem', 'treine Lanceiro do Nilo (bom contra montados) e, na Era III, Guarda de khopesh (caça atiradores). Arqueiros saem'],
  ['treina Arqueiro e Escaramuçador (barato, só bom contra quem atira; e Besteiro na Era III, forte contra cavalaria). Arqueiro agora', 'treina Arqueiro medjai e Arpoador (barato, só bom contra quem atira; e Arqueiro composto na Era III, forte contra cavalaria). O Arqueiro medjai agora'],
  ['o Barco de pesca traz comida sozinho e a Galé', 'o Barco de pesca traz comida sozinho e a Galé'],
  ['a Capela treina o Monge, que carrega a relíquia, e o Templário,', 'o Santuário treina o Sacerdote sem, que carrega a relíquia, e o Guardião de Sobek,'],
  ['Bicho agressivo: ataca primeiro quem chega perto e não entra perto dos seus prédios. Lobo, leão, tigre e leopardo', 'Bicho agressivo: ataca primeiro quem chega perto e não entra perto dos seus prédios. Lobo, leão, tigre e leopardo'],
  ['Comida (no alto) paga', 'Comida (no alto) paga'],
  ['As frutas estão acabando: construa uma Fazenda', 'As frutas estão acabando: construa um Campo irrigado'],
  ['construa uma Fazenda', 'construa um Campo irrigado'],
  ['Cada fazenda tem 1 fazendeiro', 'Cada Campo irrigado tem 1 camponês'],
  ['Fazenda replantada', 'Campo irrigado replantado'],
  ['Fazenda esgotada e sem madeira para replantar', 'Campo irrigado esgotado e sem madeira para replantar'],
  ['fazenda livre', 'campo livre'],
  ['Fazendas coladas:', 'Campos irrigados colados:'],
  ['com fazendeiro', 'com camponês'],
  ['sem fazendeiro', 'sem camponês'],
  ['ligada ao Moinho', 'ligado ao Celeiro'],
  ['o segredo de um ferreiro', 'o segredo de um ferreiro'],
  ['Manda 1 Guarda livre', 'Manda 1 Adagueiro livre'],
  ['os Guardas voltam para a Base', 'os Adagueiros voltam para a Casa do governador'],
  ['Nenhum Guarda livre', 'Nenhum Adagueiro livre'],
  ['Guarda pronto:', 'Adagueiro pronto:'],
  ['Doca pronta:', 'Porto do Nilo pronto:'],
  ['parado ao lado dela. Na Era III ela treina', 'parado ao lado dele. Na Era III ele treina'],
  ['Guardas a caminho', 'Adagueiros a caminho'],
  ['Guarda a caminho', 'Adagueiro a caminho'],
  // Base → Casa do governador
  [' A base para de treinar enquanto isso.', ' A Casa do governador para de treinar enquanto isso.'],
  ['A base para de treinar enquanto isso.', 'A Casa do governador para de treinar enquanto isso.'],
  ['Ir até a base e selecioná-la', 'Ir até a Casa do governador e selecioná-la'],
  ['H: base', 'H: Casa do governador'],
  ['A base está parada', 'A Casa do governador está parada'],
];

// 2º os nomes soltos (a ordem importa: o mais comprido antes)
const artigo = (de, para, gen) => {   // troca o nome e os artigos antes dele quando o gênero muda
  const m = { f2m: { a: 'o', A: 'O', na: 'no', Na: 'No', da: 'do', Da: 'Do', 'à': 'ao', 'À': 'Ao', uma: 'um', Uma: 'Um', numa: 'num', Numa: 'Num', sua: 'seu', Sua: 'Seu', Nenhuma: 'Nenhum', nenhuma: 'nenhum' },
    m2f: { o: 'a', O: 'A', no: 'na', No: 'Na', do: 'da', Do: 'Da', ao: 'à', Ao: 'À', um: 'uma', Um: 'Uma', num: 'numa', seu: 'sua', Seu: 'Sua', Nenhum: 'Nenhuma', nenhum: 'nenhuma' } }[gen];
  return [new RegExp(`(?<![\\p{L}])(?:(${Object.keys(m).join('|')}) )?${de}(?![\\p{L}])`, 'gu'), (_, a) => (a ? m[a] + ' ' : '') + para];
};
const nome = (de, para) => [new RegExp(`(?<![\\p{L}])${de}(?![\\p{L}])`, 'gu'), para];

const NOMES = [
  // a Base egípcia se chama Casa do governador em todas as eras
  [/a base vira [\p{L} ]+? \(/gu, 'a Casa do governador melhora ('], [/Sua base virou [\p{L} ]+?\./gu, 'Sua Casa do governador melhorou.'],
  nome('Aldeões', 'Camponeses'), nome('aldeões', 'camponeses'), nome('Aldeão', 'Camponês'), nome('aldeão', 'camponês'),
  nome('Exploradores(?! inimig)', 'Batedores'), nome('Explorador(?! inimig)', 'Batedor'),
  nome('Sacerdotes(?! (?:sem|leitor)| inimig)', 'Sumos sacerdotes'), nome('(?<!Sumo )Sacerdote(?! (?:sem|leitor)| inimig)', 'Sumo sacerdote'),
  nome('Monges', 'Sacerdotes sem'), nome('Monge', 'Sacerdote sem'),
  nome('Templários', 'Guardiões de Sobek'), nome('Templário', 'Guardião de Sobek'),
  nome('Campeão', 'Guarda sherden'),
  nome('Cavaleiros reais', 'Machadeiros de Seth'), nome('Cavaleiro real', 'Machadeiro de Seth'),
  nome('Espadachins', 'Guardas de khopesh'), nome('Espadachim', 'Guarda de khopesh'),
  nome('Besteiros', 'Arqueiros compostos'), nome('Besteiro', 'Arqueiro composto'),
  nome('Arcabuzeiros', 'Fundeiros de chumbo'), nome('Arcabuzeiro', 'Fundeiro de chumbo'),
  nome('Aríetes', 'Abrigos de sapadores'), nome('Aríete', 'Abrigo de sapadores'), nome('aríete', 'abrigo de sapadores'),
  nome('Catapultas navais', 'Torres flutuantes'), artigo('Catapulta naval', 'Torre flutuante', 'm2f'),
  nome('Catapultas', 'Torres de assalto'), nome('Catapulta', 'Torre de assalto'),
  nome('Balistas', 'Bastiões de arqueiros'), artigo('Balista', 'Bastião de arqueiros', 'f2m'),
  artigo('Doca', 'Porto do Nilo', 'f2m'),
  artigo('Capela', 'Santuário', 'f2m'), nome('Ferraria', 'Forja de bronze'), artigo('Catedral', 'Templo', 'f2m'),
  artigo('Biblioteca', 'Casa da Vida', 'm2f'), nome('Cidadela', 'Fortaleza de fronteira'),
  nome('Moinho', 'Celeiro'), nome('Depósito', 'Armazém'), nome('depósito', 'armazém'), nome('Aprisco', 'Curral'),
  nome('Serraria', 'Carpintaria'), nome('Oficina de cantaria', 'Oficina dos pedreiros'), nome('Nau de transporte', 'Barcaça grande'),
  nome('Paliçada', 'Cerca de junco'), nome('paliçada', 'cerca de junco'),
  [/(?<![\p{L}\d])1 Guarda(?![\p{L}])/gu, '1 Adagueiro'], [/(?<![\p{L}\d])(\d+) Guardas?(?![\p{L}])/gu, '$1 Adagueiros'],
  nome('Torre de vigia', 'Vigia'), nome('Torres de vigia', 'Vigias'), nome('torre de vigia', 'vigia'),
  nome('Gendarmes', 'Carros cananeus'), artigo('Taverna', 'Acampamento de estrangeiros', 'f2m'),
  nome('Fazendas', 'Campos irrigados'), artigo('Fazenda', 'Campo irrigado', 'f2m'),
  nome('Base(?! (?:inimiga|vermelha|azul))', 'Casa do governador'),
  nome('(?<=[Ss]ua |na |Na )base(?! (?:dele|inimiga|vermelha|azul))', 'Casa do governador'),
];

export const egyptTexts = on => text => {
  if (!on || typeof text !== 'string') return text;
  let s = text;
  for (const [de, para] of FRASES) if (s.includes(de)) s = s.split(de).join(para);
  for (const [re, para] of NOMES) s = s.replace(re, para);
  return s;
};

// Para a tela: só quando você joga de Egito (assistindo ou no menu, nada muda)
export const egy = text => egyptTexts(G?.civ?.[0] === 'egypt' && !G.spectate && !G.title)(text);
