// =====================================================================
// CONFIGURAÇÃO E BALANCEAMENTO
// Quase todos os números do jogo ficam aqui. Quer um soldado mais forte,
// uma casa mais barata ou ataques mais cedo? Mude aqui e teste.
// =====================================================================

// O mapa tem MAP_SIZE x MAP_SIZE casas. O tamanho é escolhido em cada
// partida (setMapSize); os módulos que importam MAP_SIZE veem o valor novo.
export let MAP_SIZE = 48;
export const MAP_SIZES = {
  small:  { n: 48,  name: 'Pequeno', pop: 70,  wall: 24, zoom: 0.45 },
  medium: { n: 96,  name: 'Médio',   pop: 120, wall: 40, zoom: 0.32 },
  large:  { n: 192, name: 'Grande',  pop: 200, wall: 64, zoom: 0.25 },
};
export function setMapSize(n) {
  MAP_SIZE = n;
  const m = Object.values(MAP_SIZES).find(m => m.n === n) || MAP_SIZES.small;
  MAX_POP = m.pop;
  MAX_WALL_LINE = m.wall;
  ZOOM_FLOOR = m.zoom;
}
export const TILE_W = 64;              // largura de uma casa isométrica (px)
export const TILE_H = 32;              // altura de uma casa isométrica (px)

export const TEAM_COLORS = ['#2f6fd6', '#c8372d'];       // 0 = jogador, 1 = inimigo
export const TEAM_COLORS_DARK = ['#1d4b9a', '#86241b'];

export const START_RESOURCES = { food: 200, wood: 200, gold: 100, stone: 0 };
// Teto de população por time; depende do tamanho do mapa (setMapSize)
export let MAX_POP = 70;
// Posturas do exército (botão Postura / tecla V). Valem igual para o jogador e para a IA.
// agg: persegue até o fim · def: persegue até LEASH casas do posto e volta ·
// hold: só bate no que está ao alcance · none: nunca ataca nem revida sozinha.
export const STANCES = {
  agg:  { name: 'Agressiva',  tip: 'persegue o inimigo até o fim' },
  def:  { name: 'Defensiva',  tip: 'reage, persegue pouco e volta ao posto' },
  hold: { name: 'Manter',     tip: 'não sai do lugar: só bate no que está ao alcance' },
  none: { name: 'Sem ataque', tip: 'não ataca nem revida sozinha' },
};
export const STANCE_DEFAULT = 'def';
export const STANCE = {
  leash: 8,         // Defensiva: distância máxima do posto numa perseguição (casas)
  dropFor: 6,       // s sem voltar a mirar quem a fez desistir
  bldRadius: 4,     // tropa parada ataca prédio inimigo visto a esta distância da borda (Manter: só ao alcance)
  alertFar: 6,      // inimigo visto a esta distância: sinal "!"
  alertNear: 3,     // inimigo a esta distância (ou dano): luta e depois retoma a marcha
  retreat: 5,       // s sem alerta depois de uma ordem de mover em combate ou ferida
  retreatHit: 3,    // "ferida" = levou dano nos últimos 3 s
};
// Formações do grupo (botão Formação / tecla F). A IA usa sempre o Retângulo.
export const FORMATIONS = {
  loose:  { name: 'Solto',     tip: 'sem formação: cada um pelo caminho mais curto, no próprio passo' },
  rect:   { name: 'Retângulo', tip: 'corpo a corpo na frente, quem atira atrás' },
  line:   { name: 'Linha',     tip: 'larga e rasa: todos na frente ao mesmo tempo' },
  column: { name: 'Coluna',    tip: '2 de largura, em fila: boa para passagem estreita, ponte e portão' },
  box:    { name: 'Caixa',     tip: 'corpo a corpo por fora; arqueiros, cerco e monges protegidos no meio' },
  spread: { name: 'Espalhada', tip: 'vãos entre as unidades: a catapulta acerta menos gente' },
};
// Colocação: nenhuma construção (menos portão) a menos de 8 casas da Base inimiga,
// contadas entre as bordas dos lotes (casas livres entre os dois, na maior direção)
export const BASE_GAP = 8;
export const RUIN_TIME = 10;   // s que a ruína de um prédio fica no chão (só desenho)
export const DEMOLISH = { refund: 0.5, calm: 10, confirm: 3 };   // derrubar pronto: devolve 50% × vida, não sob ataque (s sem dano), 2º toque em até 3 s
export let ZOOM_FLOOR = 0.45;          // zoom mais afastado possível; depende do mapa (setMapSize)
export let MAX_WALL_LINE = 24;        // máximo de peças de muralha num só traço; depende do mapa (setMapSize)

// Raio (em casas) em que o aldeão procura outro recurso do mesmo tipo
// quando o que ele estava coletando acaba.
export const RESOURCE_SEARCH_RADIUS = 10;
// Seu aldeão sem recurso igual por perto procura até essa distância (só no que você já viu)
export const FAR_GATHER_RADIUS = 26;

// ---------------------------------------------------------------------
// Dificuldade do inimigo
//   gatherBonus      = multiplicador do que os aldeões dele coletam
//                      (no Difícil ele "trapaceia" um pouco; no Fácil é mais lento)
//   maxVillagers     = quantos aldeões ele treina no máximo
//   barracksAt       = com quantos aldeões ele constrói o quartel
//   armyAt           = com quantos aldeões ele começa a treinar exército
//   firstAttackAt    = antes disso (segundos) ele não ataca
//   firstAttackSize  = tamanho mínimo do ataque grande (cresce attackGrowth a cada um)
//   attackGrowth     = quanto o ataque grande mínimo cresce a cada vez
//   courage          = só faz o ataque grande se a força que ele pode mandar for
//                      X vezes a sua, PELO QUE ELE VIU (a IA tem névoa própria)
//   rest             = segundos mínimos entre dois ataques (grande ou sondagem)
//   sendMax          = maior grupo que ele manda de uma vez
//   keepFrac         = parte do exército que sempre fica defendendo a base dele
//   probeSize        = tamanho da sondagem (ataque pequeno para medir sua força)
//   probeAfter       = sem ver o seu exército há X s, ele manda uma sondagem
//   restless         = X s sem atacar: manda uma sondagem mesmo assim
//   harass           = tamanho da incursão contra aldeões sem proteção (0 = não faz)
//   harassGap        = segundos mínimos entre incursões
//   opportunist      = viu seu exército longe da sua base: a coragem exigida
//                      vira X vezes a normal (0 = não aproveita)
//   retreatAt        = o grupo recua se a força dele cair abaixo de X vezes a sua ali
//   warn             = (opcional) "tambores de guerra": avisa X s antes de atacar
//   scouts           = quantos Exploradores ele mantém
//   rescout          = de quanto em quanto tempo o Explorador volta a espiar você
//   scoutRebuy       = segundos até treinar outro Explorador depois de perder um
//   secondBarracksAt = com quantos aldeões constrói um 2º quartel
//   maxArmy          = maior exército que ele junta para atacar
//   ageGuard         = soldados em casa antes de parar o treino para juntar a próxima era
//   counter          = chance de treinar a unidade que vence o seu exército
//                      (0 = treina sem pensar, 0.9 = quase sempre reage)
//   maxTech          = até que nível pesquisa no Ferreiro (0 = não pesquisa)
//   maxAge           = até que era ele avança
//   healers          = quantos monges ele mantém (precisa de Capela)
//   priests          = quantos Sacerdotes ele mantém (Era IV: constrói o Templo; ausente = não usa)
//   siege            = quantas máquinas de cerco ele mantém
//   towers, ballista = até quantas Torres e Balistas constrói (ausente = nenhuma; no Debug IAs vale o de AI_STYLES)
//   towerTech        = faz a Oficina de cantaria e as melhorias da Torre/Balista
//   walls            = cerca a cidade com Muralha de pedra e portões (js/ia-muralha.js)
// ---------------------------------------------------------------------
// Onda travada: atacante que fica RAID_STUCK s sem chegar mais perto da sua
// base e sem bater em nada recebe nova ordem; se travar de novo, volta para casa
export const RAID_STUCK = 25;
export const DEBUG_SPEED = 10;   // Debug Infinity: quanto mais rápido o jogador faz as coisas
// villages: aldeias (ia-aldeias.js): `contest` = também disputa a sua; `raze` = destrói a que já foi dela. Sem a chave (Fácil), ignora.
// relics: busca relíquias (ia-reliquias.js): rare = também as dos bandidos, margin = tropa sobre a sugerida, keep = quantos ficam em casa,
// escort = Templários para o Monge, chapels = até quantas Capelas, raid = ataca Capela sua com relíquia
export const DIFFICULTY = {
  easy:   { name: 'Fácil',   gatherBonus: 0.75, maxVillagers: 10, barracksAt: 6, armyAt: 7, firstAttackAt: 480, firstAttackSize: 3, attackGrowth: 1, courage: 1.6, rest: 300, sendMax: 5, keepFrac: 0.4, probeSize: 2, probeAfter: 240, restless: 360, harass: 0, harassGap: 999, opportunist: 0, retreatAt: 0.7, warn: 30, scouts: 1, rescout: 150, scoutRebuy: 240, secondBarracksAt: 99, maxArmy: 8, ageGuard: 2, counter: 0, maxTech: 0, maxAge: 3, healers: 1, elite: 0, siege: 1 },
  normal: { mercs: true, name: 'Normal', villages: {}, refuge: true, relics: { rare: false, margin: 1.3, keep: 3, escort: 0, chapels: 1 },  elephants: 2, gatherBonus: 0.95, maxVillagers: 16, barracksAt: 5, armyAt: 6, firstAttackAt: 600, firstAttackSize: 4, attackGrowth: 2, courage: 1.2, rest: 180, sendMax: 12, keepFrac: 0.3, probeSize: 3, probeAfter: 150, restless: 300, harass: 3, harassGap: 240, opportunist: 0.8, retreatAt: 0.6, scouts: 1, rescout: 100, scoutRebuy: 120, secondBarracksAt: 99, maxArmy: 14, ageGuard: 6, counter: 0.6, outposts: 2, maxTech: 1, maxAge: 4, healers: 2, elite: 0, siege: 2, towers: 2 },
  hard:   { mercs: true, name: 'Difícil', villages: { contest: true, raze: true }, refuge: true, relics: { rare: true, margin: 1.25, keep: 4, escort: 3, chapels: 3, raid: true }, elephants: 4, gatherBonus: 1.25, maxVillagers: 22, barracksAt: 5, armyAt: 6, firstAttackAt: 240, firstAttackSize: 5, attackGrowth: 3, courage: 1.0, rest: 60, sendMax: 30, keepFrac: 0.35, probeSize: 3, probeAfter: 100, restless: 240, harass: 4, harassGap: 150, opportunist: 0.7, retreatAt: 0.5, scouts: 2, rescout: 60, scoutRebuy: 60, secondBarracksAt: 14, maxArmy: 34, ageGuard: 6, counter: 0.9, outposts: 2, maxTech: 3, maxAge: 5, healers: 3, elite: 2, priests: 1, siege: 3, towers: 3, ballista: 1, towerTech: true, walls: true },
  // Debug: evolui como o Difícil (até a Era V, exército grande), mas nunca
  // sai para atacar; só defende a própria base. Para testar o jogo.
  debug:  { mercs: true, name: 'Debug', refuge: true,   elephants: 4, gatherBonus: 1.25, maxVillagers: 22, barracksAt: 5, armyAt: 6, firstAttackAt: 240, firstAttackSize: 5, attackGrowth: 3, courage: 1.0, rest: 60, sendMax: 30, keepFrac: 0.35, probeSize: 3, probeAfter: 100, restless: 240, harass: 4, harassGap: 150, opportunist: 0.7, retreatAt: 0.5, scouts: 1, rescout: 60, scoutRebuy: 60, secondBarracksAt: 14, maxArmy: 34, ageGuard: 6, counter: 0.9, outposts: 2, maxTech: 3, maxAge: 5, healers: 3, elite: 2, priests: 1, siege: 3, towers: 3, ballista: 1, towerTech: true, walls: true, noAttack: true },
  // Debug Infinity: igual ao Debug, e o jogador tem recursos sem fim e faz tudo 10× mais rápido
  // (era, pesquisas, treino e obras). Só para testar.
  infinity: { mercs: true, name: 'Debug Infinity', refuge: true, elephants: 4, gatherBonus: 1.25, maxVillagers: 22, barracksAt: 5, armyAt: 6, firstAttackAt: 240, firstAttackSize: 5, attackGrowth: 3, courage: 1.0, rest: 60, sendMax: 30, keepFrac: 0.35, probeSize: 3, probeAfter: 100, restless: 240, harass: 4, harassGap: 150, opportunist: 0.7, retreatAt: 0.5, scouts: 1, rescout: 60, scoutRebuy: 60, secondBarracksAt: 14, maxArmy: 34, ageGuard: 6, counter: 0.9, outposts: 2, maxTech: 3, maxAge: 5, healers: 3, elite: 2, priests: 1, siege: 3, noAttack: true, infinite: true },
  // Debug mestre: a IA joga como no Difícil, e o jogador escolhe ao começar quais trapaças valem (CHEATS)
  master: { mercs: true, name: 'Debug mestre', villages: { contest: true, raze: true }, refuge: true, relics: { rare: true, margin: 1.25, keep: 4, escort: 3, chapels: 3, raid: true }, elephants: 4, gatherBonus: 1.25, maxVillagers: 22, barracksAt: 5, armyAt: 6, firstAttackAt: 240, firstAttackSize: 5, attackGrowth: 3, courage: 1.0, rest: 60, sendMax: 30, keepFrac: 0.35, probeSize: 3, probeAfter: 100, restless: 240, harass: 4, harassGap: 150, opportunist: 0.7, retreatAt: 0.5, scouts: 2, rescout: 60, scoutRebuy: 60, secondBarracksAt: 14, maxArmy: 34, ageGuard: 6, counter: 0.9, outposts: 2, maxTech: 3, maxAge: 5, healers: 3, elite: 2, priests: 1, siege: 3, master: true },
  // Debug IAs: só o cartão. A partida usa a dificuldade escolhida para cada lado (Azul e Vermelho)
  spectate: { mercs: true, name: 'Debug IAs', villages: { contest: true, raze: true }, refuge: true, relics: { rare: true, margin: 1.25, keep: 4, escort: 3, chapels: 3, raid: true }, elephants: 4, gatherBonus: 1.25, maxVillagers: 22, barracksAt: 5, armyAt: 6, firstAttackAt: 240, firstAttackSize: 5, attackGrowth: 3, courage: 1.0, rest: 60, sendMax: 30, keepFrac: 0.35, probeSize: 3, probeAfter: 100, restless: 240, harass: 4, harassGap: 150, opportunist: 0.7, retreatAt: 0.5, scouts: 2, rescout: 60, scoutRebuy: 60, secondBarracksAt: 14, maxArmy: 34, ageGuard: 6, counter: 0.9, outposts: 2, maxTech: 3, maxAge: 5, healers: 3, elite: 2, priests: 1, siege: 3, spectate: true },
};
// IA na água (js/ia-naval.js; fora dos mapas de Mar só pesca e se defende): teto de Barcos de pesca, de navios de guerra (ships; `fires` deles podem ser Navio de fogo) e de navios de cerco (siege) e de Transportes (só com as Bases em ilhas separadas); hunt = sai para caçar e atacar; settlers = aldeões que manda a uma ilha sem dono (js/ia-ilhas.js)
for (const [k, d] of Object.entries(DIFFICULTY)) d.naval = k === 'easy' ? { boats: 2, ships: 0, transports: 1, settlers: 0 } : k === 'normal' ? { boats: 3, ships: 3, fires: 1, transports: 1, settlers: 4 } : { boats: 4, ships: 6, fires: 2, siege: 2, transports: 2, settlers: 5, hunt: true };
// Debug vitrine: vitrine com todos os prédios (Azul x Vermelho), sem IA e sem save (js/showcase.js)
// Debug inimigo pronto (js/inimigo-pronto.js): o Difícil já montado, que só se defende e repõe as perdas
DIFFICULTY.pronto = { ...DIFFICULTY.hard, name: 'Debug inimigo pronto', noAttack: true, ready: true, walls: false, maxArmy: 200 };
DIFFICULTY.showcase = { ...DIFFICULTY.normal, name: 'Debug vitrine', showcase: true };
// Arena (antigo Debug expansão): arena de teste da expansão egípcia, sem IA e sem save (js/egito.js)
// Debug Grécia: galeria dos desenhos gregos já aprovados, fora da partida (js/grecia.js)
DIFFICULTY.grecia = { ...DIFFICULTY.normal, name: 'Debug Grécia', gallery: true };
DIFFICULTY.egito = { ...DIFFICULTY.normal, name: 'Arena', egypt: true };
// Debug desempenho: cena de estresse com medidor, sem IA e sem save (js/estresse.js)
DIFFICULTY.desempenho = { ...DIFFICULTY.normal, name: 'Debug desempenho', bench: true };
// Civilização de cada lado (G.civ, docs/jogo/16). Por enquanto é só uma marca: nada muda no jogo, no desenho nem na IA.
// A escolha fica no menu Debug e só vale nos modos de civLevel; nas outras partidas os dois lados são medievais.
export const CIVS = { medieval: 'Medieval', egypt: 'Egito' };
export const civLevel = id => { const d = DIFFICULTY[id] || {}; return !!(d.noAttack || d.master || d.spectate); };
// Devolve sempre um par válido (save ou preferência sem o campo = medieval)
export const civPair = v => [0, 1].map(t => Object.hasOwn(CIVS, v?.[t]) ? v[t] : 'medieval');
// Debug IAs: dificuldades que cada lado pode ter
export const SPECT_LEVELS = ['easy', 'normal', 'hard'];
// Debug IAs: jeito de jogar de cada lado, por cima da dificuldade.
// Agressiva: economia um pouco menor (até 20 aldeões; com 16 perdia 2 de 3 para a
// Equilibrada), ataca cedo e sem parar com quase todo o exército numa leva só,
// procura tropa e aldeões mais longe, recua tarde e faz menos defesa.
// Os números ajustam os da dificuldade: cap = no máximo,
// floor = no mínimo, mul = multiplica; aggressive: true liga o comportamento.
export const AI_STYLES = {
  balanced: { name: 'Equilibrada', towers: 3, ballista: 1 },
  aggressive: { name: 'Agressiva', towers: 1, ballista: 0, aggressive: true,
    cap: { maxVillagers: 20, barracksAt: 4, armyAt: 5, firstAttackAt: 180, rest: 40, keepFrac: 0.1, retreatAt: 0.25, harassGap: 90, restless: 120, probeAfter: 60 },
    floor: { harass: 4 },
    mul: { courage: 0.8, maxArmy: 1.3 } },
};
// Torres que a IA faz (quantas: `towers`/`ballista` da dificuldade ou de AI_STYLES): perto da Base
// e das minas/depósitos onde os aldeões dela trabalham. Só depois de ver perigo
// (invasão, incursão ou Explorador inimigo perto) ou a partir da Era III.
export const AI_TOWER = { alarm: 300, gap: 45, near: 6 };
// Muralha da IA (js/ia-muralha.js): half = metade do quadrado em volta da Base, reach = prédios até esta distância do centro ficam dentro, margin = folga entre eles e a muralha,
// slide = afastamentos testados em cada lado para gastar menos, max = peças no máximo (senão desiste), outside = trecho de chão que precisa
// de portão, crew = pedreiros, batch = peças por vez, tries = contornos conferidos por vez, retry = s até tentar de novo
export const AI_WALL = { half: 8, reach: 11, margin: 2, slide: [0, 1, 3, 5], max: 75, outside: 40, crew: 4, batch: 8, tries: 15, waves: 10, retry: 60 };
// Debug IAs: trapaças que aceleram; com qualquer uma delas o lado sobe os tetos para BOOST_LIMITS
// (nunca abaixo dos da própria dificuldade). O teto de população do mapa continua valendo.
export const BOOST_CHEATS = ['infinite', 'train', 'build', 'research', 'gather', 'pop'];
// Pesquisas do Egito (números provisórios, ainda sem equilíbrio)
export const CHARIOT_CHARGE = { dmg: 14, run: 3, rest: 8 };
export const ROYAL_SAPPERS = { hp: 420, vsBuilding: 40 };
// Aríete (js/ariete.js): cap = soldados dentro; cada um soma `dmg` em prédio e `spd` de velocidade; arrow = máximo que um tiro comum tira dele
export const RAM = { cap: 4, dmg: 15, spd: 0.08, arrow: 1, reach: 1.2, near: 2.2 };
export const SIEGE_PIN = 1.5;   // casas: soldado inimigo a menos disto trava a Catapulta e a Bombarda
// Pedra resiste a tropa comum: fração do dano em prédio com `sturdy` (muralha, portão de pedra, Torre e Balista).
// Máquina de cerco, navio de cerco e Elefante de guerra (`big`) batem com o dano cheio. Base e Cidadela ficam de fora.
export const STURDY = { melee: 0.4, ranged: 0.2 };
export const BOOST_LIMITS = { maxVillagers: 30, maxArmy: 60, maxAge: 5, maxTech: 3, secondBarracksAt: 14, healers: 3, siege: 3 };
// Trapaças do Debug mestre (só para o jogador). Ficam em G.ai.cheats e só valem quando a partida é 'master'.
export const CHEATS = [
  ['infinite', 'Recursos infinitos'],
  ['train', 'Treino de unidades imediato'],
  ['build', 'Construção imediata (quando o aldeão começa a obra)'],
  ['research', 'Pesquisas e mudança de era imediatas'],
  ['gather', 'Coleta 10× mais rápida'],
  ['tree', 'Árvores acabam no primeiro golpe'],
  ['berry', 'Frutas acabam no primeiro golpe'],
  ['gold', 'Jazidas de ouro acabam no primeiro golpe (a mina profunda continua sem fim)'],
  ['stone', 'Jazidas de pedra acabam no primeiro golpe'],
  ['farm', 'Fazendas acabam na hora'],
  ['noAttack', 'Inimigo não ataca'],
  ['pop', 'População sem precisar de casas (vale o teto do mapa: 70, 120 ou 200)'],
];

// ---------------------------------------------------------------------
// Unidades
//   hp = vida, spd = velocidade (casas/seg), dmg = dano, rng = alcance,
//   cd = tempo entre ataques (seg), cost = custo, time = tempo de treino
//   bonus = dano extra contra um tipo (o "triângulo"):
//     Lanceiro ganha do Cavaleiro, Cavaleiro ganha do Arqueiro,
//     Arqueiro ganha do Lanceiro.
//   melee = luta corpo a corpo (pesquisa "Forja"); senão é à distância
//   strong = texto de ajuda mostrado no jogo
// ---------------------------------------------------------------------
export const UNITS = {
  villager: { name: 'Aldeão',    hp: 25, spd: 1.6,  dmg: 3, rng: 1, cd: 1.2, cost: { food: 50 },            time: 10 },
  // O tipo interno continua "soldier"; no jogo ele se chama Lanceiro
  soldier:  { name: 'Lanceiro',  hp: 70, spd: 1.45, dmg: 6, rng: 1, cd: 1.0, cost: { food: 60, wood: 20 },  time: 14,
              melee: true, bonus: { cavalry: 14 }, strong: 'Forte contra Cavaleiro · fraco contra Arqueiro' },
  archer:   { name: 'Arqueiro',  hp: 35, spd: 1.5,  dmg: 6, rng: 5, cd: 1.4, cost: { food: 30, wood: 40 },  time: 12,
              bonus: { soldier: 6, horsearcher: 4 }, strong: 'Forte contra Lanceiro e Arqueiro a cavalo · fraco contra Cavaleiro e Escaramuçador' },
  // Escaramuçador (Campo de arqueiros, Era II): dardos. Sem ouro; só serve contra quem atira, fraco contra todo o resto.
  skirmisher: { name: 'Escaramuçador', short: 'Escaram.', hp: 40, spd: 1.5, dmg: 3, rng: 5, cd: 1.6, cost: { food: 25, wood: 35 }, time: 12, age: 2,
              bonus: { archer: 4, crossbow: 4, arquebus: 4, horsearcher: 3 }, strong: 'Forte contra quem atira: Arqueiro, Besteiro, Arcabuzeiro e Arqueiro a cavalo · fraco contra todo o resto' },
  // Emboscador: tropa do povo da mata, treinada só na aldeia aliada (aldeias.js). Não ocupa população (`pop: 0`);
  // `ambush`: parado junto de árvore fica escondido, e o 1º tiro de lá vem com `pounce` de dano a mais
  ambusher: { name: 'Emboscador', short: 'Embosc.', hp: 40, spd: 1.5, dmg: 4, rng: 5, cd: 1.6, cost: { food: 40, wood: 40 }, time: 30, age: 2, pop: 0, ambush: true, pounce: 6, strong: 'Escondido parado junto de árvore: o 1º tiro de lá tira 6 a mais' },
  // Quebra-escudo (povo da serra): machado de duas mãos, o corpo a corpo que vence infantaria
  cleaver:   { name: 'Quebra-escudo', short: 'Q.-escudo', hp: 75, spd: 1.35, dmg: 7, rng: 1, cd: 1.3, cost: { food: 60, wood: 30 }, time: 30, age: 2, pop: 0,
              melee: true, bonus: { soldier: 7, swordsman: 7 }, strong: 'Forte contra Lanceiro e Espadachim · fraco contra cavalaria' },
  // Laçador (povo da estepe): montado; `slow` = quem é laçado anda a `mul` da velocidade por `time` s
  roper:    { name: 'Laçador', hp: 70, spd: 2.3, dmg: 3, rng: 4, cd: 1.8, cost: { food: 70, wood: 40 }, time: 35, age: 2, pop: 0,
              mounted: true, slow: { mul: 0.6, time: 3 }, strong: 'Bate pouco, mas deixa o alvo 40% mais lento por 3 s' },
  // Espadachim (Quartel, Era III): corpo a corpo que caça atirador a pé; sem bônus contra cavalo.
  swordsman: { name: 'Espadachim', hp: 80, spd: 1.4, dmg: 8, rng: 1, cd: 1.2, cost: { food: 60, gold: 40 }, time: 16, age: 3,
              melee: true, bonus: { archer: 8, skirmisher: 8, crossbow: 8, arquebus: 8 }, strong: 'Forte contra Arqueiro, Escaramuçador, Besteiro e Arcabuzeiro · fraco contra cavalaria' },
  // Templário (Capela): escolta do Monge que busca relíquias. `guard` = dano a mais contra os guardiões dos baús (js/reliquias.js).
  // Aguenta mais e bate menos que o Espadachim pelo mesmo custo: na guerra comum não compensa; perto de uma Capela com relíquia, defende melhor (RELICS.ward).
  templar: { name: 'Templário', hp: 95, spd: 1.5, dmg: 6, rng: 1, cd: 1.2, cost: { food: 60, gold: 40 }, time: 16, age: 3,
              melee: true, bonus: { guard: 7 }, strong: 'Escolta o Monge · forte contra os guardiões dos baús · fraco contra Lanceiro e Espadachim' },
  // Guarda (Base, Era II): escolta aldeões (guarda.js). Sem ouro; forte só perto de um aldeão seu (WARD)
  warden:  { name: 'Guarda', hp: 70, spd: 1.7, dmg: 5, rng: 1, cd: 1.2, cost: { food: 50, wood: 40 }, time: 14, age: 2,
              melee: true, strong: 'Protege aldeões: bate mais forte e aguenta mais perto deles · fraco longe deles' },
  // Besteiro (Campo de arqueiros, Era III): tiro pesado e lento, bom contra tudo que é montado.
  crossbow: { name: 'Besteiro', hp: 45, spd: 1.35, dmg: 11, rng: 5, cd: 2.4, cost: { food: 35, wood: 45, gold: 25 }, time: 18, age: 3,
              bonus: { cavalry: 8 }, strong: 'Tiro pesado contra cavalaria · lento · fraco de perto' },
  cavalry:  { name: 'Cavaleiro', hp: 90, spd: 2.3,  dmg: 7, rng: 1, cd: 1.1, cost: { food: 60, gold: 50 },  time: 18,
              melee: true, mounted: true, bonus: { archer: 6, skirmisher: 6, horsearcher: 6 }, strong: 'Forte contra Arqueiro e Arqueiro a cavalo · fraco contra Lanceiro' },
  // Cavalaria nova (Estábulo). mounted = montado: leva o bônus "cavalry" de
  // quem tem (Lanceiro, Arcabuzeiro, Balista) e corre mais com Ferraduras.
  // kite = atira e recua de quem luta corpo a corpo enquanto recarrega.
  // charge = carga: o 1º golpe depois de correr "run" casas sem bater há "rest" s dá +dmg.
  horsearcher: { name: 'Arqueiro a cavalo', short: 'Arq. cavalo', hp: 60, spd: 2.0, dmg: 4, rng: 4, cd: 1.6, cost: { wood: 50, gold: 70 }, time: 22, age: 3,
              mounted: true, kite: true, strong: 'Atira e recua de quem luta de perto · forte contra Lanceiro e infantaria lenta · fraco contra Arqueiro, Cavaleiro e catapulta' },
  lancer:   { name: 'Lanceiro a cavalo', short: 'Lanç. cavalo', hp: 100, spd: 2.4, dmg: 6, rng: 1, cd: 1.3, cost: { food: 70, gold: 60 }, time: 22, age: 4,
              melee: true, mounted: true, charge: { dmg: 18, run: 3, rest: 8 }, strong: 'Carga: o 1º golpe depois de correr dá +18 · bom contra arqueiros, cerco e aldeões · fraco contra Lanceiro e em luta parada' },
  // Explorador: cavaleiro leve, rápido e de visão longa; quase não luta.
  // Os dois lados começam com 1 e treinam outro na Base.
  // Barco de pesca (Doca): só anda na água, pesca Cardume e entrega comida na Doca (ver FISH e js/pesca.js). Não luta.
  fishboat: { name: 'Barco de pesca', short: 'Barco', hp: 60, spd: 2.0, dmg: 0, rng: 0, cd: 1, cost: { wood: 60 }, time: 12, age: 2,
              boat: true, support: true, noConvert: true, strong: 'Pesca cardumes e leva a comida à Doca · só anda na água · não luta' },
  // Galé (Doca): navio de guerra. Os números são do 1º nível; os três níveis ficam em GALLEY (ver js/navio.js).
  galley:   { name: 'Galé', hp: 110, spd: 2.2, dmg: 8, rng: 5, cd: 1.8, cost: { wood: 130 }, time: 20, age: 2,
              boat: true, ship: true, noConvert: true, strong: 'Domina a água: caça Galés e Barcos de pesca e atira em quem está na margem · fraca contra Torre, Balista e atiradores em terra' },
  // Navio de fogo (Doca, Era III): cospe fogo de perto; `burns` = só mira barco e a Doca. Níveis em FIRE_SHIP.
  fireship: { name: 'Navio de fogo', short: 'Nav. fogo', hp: 170, spd: 2.6, dmg: 11, rng: 2, cd: 1, cost: { wood: 80, gold: 50 }, time: 20, age: 3,
              boat: true, ship: true, burns: true, noConvert: true, strong: 'Queima navios de perto: vence a Galé no mesmo número · mais rápido que ela · só ataca barcos e a Doca · perde se estiver em menor número e para Torre e Balista' },
  // Navio de cerco (Doca, Era IV): catapulta no convés; na Era V a pesquisa cannonship troca por canhão. Níveis em SIEGE_SHIP.
  siegeship: { name: 'Catapulta naval', short: 'Cat. naval', hp: 150, spd: 1.5, dmg: 10, rng: 7, cd: 4.5, cost: { wood: 220, gold: 120 }, time: 36, age: 4,
              boat: true, ship: true, siege: true, noConvert: true, vsBuilding: 90, splash: 1.2, strong: 'Destrói prédios perto da água · lenta: precisa de Galés de escolta · fraca contra Galé e Balista' },
  // Transporte (Doca, Era III): leva tropa e aldeão pela água (js/transporte.js). Níveis em TRANSPORT.
  transport: { name: 'Transporte', hp: 140, spd: 2.0, dmg: 0, rng: 0, cd: 1, cost: { wood: 150 }, time: 25, age: 3,
              boat: true, ship: true, support: true, noConvert: true, strong: 'Leva tropa e aldeões para outra margem · não luta: precisa de escolta · se afundar, quem está a bordo morre' },
  scout:    { name: 'Explorador', hp: 50, spd: 2.7, dmg: 3, rng: 1, cd: 1.2, cost: { food: 60 },            time: 14,
              melee: true, noConvert: true, strong: 'Muito rápido e enxerga longe · fraco em combate: use para descobrir o inimigo' },
  // Artilharia (Oficina de cerco). siege = máquina: não usa pesquisas do
  // Ferreiro; vsBuilding = dano extra em construções; splash = raio (casas)
  // em que o tiro também acerta outras unidades (metade do dano).
  // Tropas corpo a corpo dão +12 de dano em máquinas (ver combat.js).
  // minRng = alcance mínimo contra tropa e bicho (prédio não tem mínimo); com
  // soldado inimigo encostado (SIEGE_PIN) a máquina não atira em nada.
  catapult: { name: 'Catapulta', hp: 90,  spd: 0.85, dmg: 9,  rng: 7, cd: 4.5, cost: { wood: 180, gold: 90 },  time: 30, age: 4,
              siege: true, minRng: 3, vsBuilding: 55, splash: 1.2, strong: 'Destrói prédios e atinge grupos · indefesa de perto' },
  // Aríete (js/ariete.js): encosta e arromba prédio, não luta com tropa; até RAM.cap soldados dentro.
  ram:      { name: 'Aríete',    hp: 320, spd: 0.9, dmg: 2, rng: 1, cd: 5, cost: { wood: 180, gold: 40 }, time: 28, age: 3, barH: 52,
              siege: true, vsBuilding: 88, strong: 'Arromba muralha, portão e prédio · leva até 4 soldados dentro · flecha quase não fura · indefeso contra corpo a corpo' },
  bombard:  { name: 'Bombarda',  hp: 130, spd: 0.7,  dmg: 12, rng: 8, cd: 5.5, cost: { wood: 160, gold: 220 }, time: 36, age: 5,
              siege: true, minRng: 3, vsBuilding: 140, strong: 'Arrasa muralhas e castelos · lenta e indefesa de perto' },
  // Unidade de elite (Era V, no Quartel): tiro forte e lento
  arquebus: { name: 'Arcabuzeiro', hp: 60, spd: 1.35, dmg: 17, rng: 6, cd: 2.8, cost: { food: 70, gold: 70 },  time: 20, age: 5,
              bonus: { cavalry: 6 }, strong: 'Tiro fortíssimo contra qualquer tropa · recarrega devagar' },
  // Elites (Cidadela): versões fortes das tropas comuns, caras, no máximo ELITE.cap vivas por tipo e por time.
  // Forja e Armadura do Ferreiro valem para elas; Couraça/Lâminas de elite vêm da Cidadela (ver ELITE).
  // Só o Egito treina (js/civ.js): o toque faz os aliados perto andarem 20% mais rápido (POWERS.bugle)
  bugler: { name: 'Corneteiro de guerra', short: 'Corneta', art: 'eg_bugler', hp: 55, spd: 1.5, dmg: 3, rng: 1, cd: 1.5, cost: { food: 50, gold: 40 }, time: 18, age: 3, melee: true, barH: 36, strong: 'O toque faz os aliados perto andarem 20% mais rápido' },
  runner: { name: 'Corredor de biga', short: 'Corredor', art: 'eg_runner', finisher: { below: 0.4, mul: 1.6 }, hp: 55, spd: 2.1, dmg: 7, rng: 1, cd: 1.2, cost: { food: 50, gold: 30 }, time: 16, age: 3, melee: true, barH: 38, strong: 'Corre junto das bigas · +60% de dano em quem está com menos de 40% de vida' },
  climber: { name: 'Escalador', short: 'Escalador', art: 'eg_climber', climb: true, hp: 50, spd: 1.2, dmg: 6, rng: 1, cd: 1.4, cost: { food: 60, wood: 80 }, time: 22, age: 3, melee: true, barH: 40, strong: 'Passa por cima de muralha, paliçada e portão (devagar)' },
  priestess: { name: 'Sacerdotisa de Sekhmet', short: 'Sacerdotisa', art: 'eg_priestess', aura: 'mend', support: true, hp: 50, spd: 1.2, dmg: 0, rng: 3, cd: 1, cost: { food: 60, gold: 80 }, time: 22, age: 3, barH: 36, strong: 'Cura todos os aliados feridos por perto. Não luta' },
  bearer: { name: 'Porta-estandarte', short: 'Estandarte', art: 'eg_bearer', aura: 'banner', support: true, hp: 90, spd: 1.3, dmg: 0, rng: 3, cd: 1, cost: { food: 70, gold: 60 }, time: 24, age: 4, barH: 46, strong: 'Os aliados perto apanham 15% menos. Não luta' },
  reader: { name: 'Sacerdote leitor', short: 'Leitor', art: 'eg_reader', aura: 'curse', support: true, hp: 45, spd: 1.2, dmg: 0, rng: 4, cd: 1, cost: { food: 50, gold: 90 }, time: 24, age: 4, barH: 36, strong: 'Os inimigos perto causam 15% menos dano. Não luta' },
  // Só do medieval (MEDIEVAL_ONLY em js/civ.js): três por construção com regras próprias. Números provisórios.
  maceman: { name: 'Maceiro', hp: 75, spd: 1.35, dmg: 8, rng: 1, cd: 1.4, cost: { food: 50, gold: 45 }, time: 18, age: 3, melee: true, pierceArmor: true, bonus: { champion: 8, royalknight: 8 }, strong: 'A maça ignora a Cota de malha · +8 contra as elites · fraco contra atiradores' },
  confessor: { name: 'Confessor', aura: 'shrive', support: true, hp: 45, spd: 1.3, dmg: 0, rng: 3, cd: 1, cost: { food: 60, gold: 60 }, time: 22, age: 3, barH: 36, strong: 'Ninguém perto dele pode ser convertido. Não luta' },
  preacher: { name: 'Pregador', aura: 'sermon', support: true, hp: 45, spd: 1.3, dmg: 0, rng: 3, cd: 1, cost: { food: 60, gold: 90 }, time: 24, age: 4, barH: 36, strong: 'Os aliados perto causam 15% mais dano. Não luta' },
  royalarcher: { name: 'Arqueiro real', short: 'Arq. real', hp: 90, spd: 1.4, dmg: 10, rng: 7, cd: 1.6, cost: { food: 120, gold: 160 }, time: 35, age: 4, elite: true, noConvert: true, bonus: { soldier: 6, horsearcher: 4 }, strong: 'Atirador de elite: o maior alcance entre as tropas a pé · fraco contra cavalaria · no máx. 5' },
  champion: { name: 'Campeão', hp: 220, spd: 1.65, dmg: 13, rng: 1, cd: 1.0, cost: { food: 140, gold: 160 }, time: 35, age: 4,
              melee: true, elite: true, noConvert: true, bonus: { archer: 6, skirmisher: 6, crossbow: 6, arquebus: 6 }, strong: 'Infantaria de elite: forte contra atiradores · fraco contra cerco e tiro em massa · no máx. 5' },
  royalknight: { name: 'Cavaleiro real', short: 'Cav. real', hp: 180, spd: 2.9, dmg: 11, rng: 1, cd: 1.1, cost: { food: 160, gold: 240 }, time: 42, age: 5,
              melee: true, mounted: true, elite: true, noConvert: true, charge: { dmg: 28, run: 3, rest: 8 }, bonus: { archer: 8, skirmisher: 8, horsearcher: 8 }, strong: 'Cavalaria de elite com carga (+28) · fraco contra Lanceiro, Balista e Besteiro · no máx. 5' },
  // Elefante domesticado (js/domesticar.js): só anda. Ocupa 0 de população (pop) e, no Cercado, vira Elefante de guerra.
  tameelephant: { name: 'Elefante domesticado', short: 'Elefante', hp: 300, spd: 1.1, dmg: 0, rng: 1, cd: 1, cost: {}, time: 0, age: 3, pop: 0,
              support: true, noConvert: true, tamed: true, big: true, barH: 62, strong: 'Não luta · leve ao Cercado para treinar o Elefante de guerra' },
  // Elefante de guerra (Cercado, Era IV): cada treino gasta 1 domesticado guardado (mount). pop = vagas que ocupa.
  // splash em corpo a corpo = pisão: metade do dano em quem está perto do alvo. Conta como montado (bônus "cavalry").
  warelephant: { name: 'Elefante de guerra', short: 'Elef. guerra', hp: 340, spd: 1.2, dmg: 14, rng: 1, cd: 1.8, cost: { food: 200, gold: 100 }, time: 35, age: 4, pop: 3, mount: 'tameelephant',
              melee: true, mounted: true, splash: 1, big: true, barH: 74, strong: 'O pisão fere todos em volta do alvo · fraco contra Lanceiro e Arqueiro a cavalo · lento' },
  // Camelo e búfalo domesticados: iguais ao elefante domesticado. No Cercado viram Camelo de guerra e Carro de bois.
  tamecamel: { name: 'Camelo domesticado', short: 'Camelo', hp: 75, spd: 1.5, dmg: 0, rng: 1, cd: 1, cost: {}, time: 0, age: 3, pop: 0,
              support: true, noConvert: true, tamed: true, barH: 50, strong: 'Não luta · leve ao Cercado para treinar o Camelo de guerra' },
  tamebuffalo: { name: 'Búfalo domesticado', short: 'Búfalo', hp: 120, spd: 1.2, dmg: 0, rng: 1, cd: 1, cost: {}, time: 0, age: 3, pop: 0,
              support: true, noConvert: true, tamed: true, barH: 42, strong: 'Não luta · leve ao Cercado para montar o Carro de bois' },
  // Ovelha e cabra domesticadas: a mesma função, uma em cada tipo de mapa. Vão para o Aprisco (ver FOLD).
  tamesheep: { name: 'Ovelha domesticada', short: 'Ovelha', hp: 22, spd: 1.3, dmg: 0, rng: 1, cd: 1, cost: {}, time: 0, age: 2, pop: 0,
              support: true, noConvert: true, tamed: true, barH: 28, strong: 'Não luta · leve ao Aprisco: rende comida e, com 2, procria' },
  tamegoat: { name: 'Cabra domesticada', short: 'Cabra', hp: 24, spd: 1.3, dmg: 0, rng: 1, cd: 1, cost: {}, time: 0, age: 2, pop: 0,
              support: true, noConvert: true, tamed: true, barH: 35, strong: 'Não luta · leve ao Aprisco: rende comida e, com 2, procria' },
  warcamel: { name: 'Camelo de guerra', short: 'Camelo', hp: 75, spd: 2.25, dmg: 3, rng: 1, cd: 1.1, cost: { food: 60, gold: 40 }, time: 18, age: 3, mount: 'tamecamel',
              melee: true, mounted: true, bonus: { cavalry: 14 }, barH: 62, strong: 'Forte contra tudo que é montado · fraco contra infantaria e Arqueiro' },
  // Carro de bois: ponto de entrega que anda (drop, como o Depósito). Não luta.
  oxcart:   { name: 'Carro de bois', short: 'Carro', hp: 160, spd: 1.1, dmg: 0, rng: 1, cd: 1, cost: { wood: 75 }, time: 18, age: 3, mount: 'tamebuffalo',
              support: true, noConvert: true, drop: true, big: true, barH: 46, strong: 'Os aldeões entregam nele qualquer recurso: pare-o ao lado da mata ou da mina · não luta' },
  // Só do lado Egito (EGYPT_ONLY em js/civ.js): o mesmo ponto de entrega, mais rápido e mais frágil. Números provisórios.
  donkeycart: { name: 'Carro de burro', short: 'Burro', hp: 100, spd: 1.5, dmg: 0, rng: 1, cd: 1, cost: { wood: 60 }, time: 16, age: 3,
              support: true, noConvert: true, drop: true, big: true, barH: 46, strong: 'Como o Carro de bois (os aldeões entregam nele): mais rápido e mais frágil · não luta' },
  // Feras domadas (js/feras.js): só andam. Na Casa das Feras viram feras de guerra. No máximo BEAST.max de cada por time.
  tamebear: { name: 'Urso domado', short: 'Urso', hp: 160, spd: 1.3, dmg: 0, rng: 1, cd: 1, cost: {}, time: 0, age: 4, pop: 0,
              support: true, noConvert: true, tamed: true, barH: 40, strong: 'Não luta · leve à Casa das Feras para treinar o Urso de guerra' },
  tamelion: { name: 'Leão domado', short: 'Leão', hp: 110, spd: 1.5, dmg: 0, rng: 1, cd: 1, cost: {}, time: 0, age: 4, pop: 0,
              support: true, noConvert: true, tamed: true, barH: 38, strong: 'Não luta · leve à Casa das Feras para treinar o Leão de guerra' },
  tametiger: { name: 'Tigre domado', short: 'Tigre', hp: 90, spd: 1.5, dmg: 0, rng: 1, cd: 1, cost: {}, time: 0, age: 4, pop: 0,
              support: true, noConvert: true, tamed: true, barH: 35, strong: 'Não luta · leve à Casa das Feras para treinar o Tigre de guerra' },
  tamepanther: { name: 'Pantera domada', short: 'Pantera', hp: 90, spd: 1.6, dmg: 0, rng: 1, cd: 1, cost: {}, time: 0, age: 4, pop: 0,
              support: true, noConvert: true, tamed: true, barH: 33, strong: 'Não luta · leve à Casa das Feras para treinar a Pantera de guerra' },
  // Feras de guerra (Casa das Feras, Era IV): cada treino gasta 1 domada guardada (mount). Não são montadas: Lanceiro não tem bônus.
  // roar = rugido que enfraquece montado inimigo · stalk = invisível ao inimigo até essa distância · pounce = dano a mais no 1º golpe saindo do esconderijo
  // Crocodilo e hipopótamo domados (só o Egito): guardas que vivem na água e usam o movimento dos navios
  tamecroc:  { name: 'Crocodilo domado', short: 'Crocodilo', hp: 170, spd: 1.4, dmg: 14, rng: 1.2, cd: 1.8, cost: {}, time: 0, age: 4, pop: 2, ship: true, beastShip: true, melee: true, noConvert: true, stalk: 3, barH: 24, strong: 'Vive na água · parado fica invisível e morde quem passa na beira' },
  tamehippo: { name: 'Hipopótamo domado', short: 'Hipopótamo', hp: 380, spd: 1.1, dmg: 14, rng: 1.2, cd: 2.0, vsBoat: 20, cost: {}, time: 0, age: 4, pop: 2, ship: true, beastShip: true, melee: true, noConvert: true, barH: 36, strong: 'Vive na água · aguenta muito · forte contra barcos' },
  warbear: { name: 'Urso de guerra', short: 'Urso', hp: 340, spd: 1.35, dmg: 10, rng: 1, cd: 1.5, cost: { food: 160, gold: 80 }, time: 28, age: 4, pop: 2, mount: 'tamebear',
              melee: true, noConvert: true, barH: 40, strong: 'Aguenta muito dano: ponha-o na frente · lento e bate pouco · fraco contra Lanceiro' },
  warlion: { name: 'Leão de guerra', short: 'Leão', hp: 190, spd: 2.1, dmg: 13, rng: 1, cd: 1.2, cost: { food: 160, gold: 100 }, time: 28, age: 4, pop: 2, mount: 'tamelion',
              melee: true, noConvert: true, roar: { radius: 5, every: 20, last: 8 }, barH: 38, strong: 'O rugido tira 35% do dano de todo montado inimigo em volta por 8 s · fraco contra Lanceiro e Espadachim' },
  wartiger: { name: 'Tigre de guerra', short: 'Tigre', hp: 150, spd: 2.1, dmg: 13, rng: 1, cd: 1.0, cost: { food: 140, gold: 110 }, time: 28, age: 4, pop: 2, mount: 'tametiger',
              melee: true, noConvert: true, stalk: 4, pounce: 30, barH: 35, strong: 'Invisível até 4 casas do inimigo · o bote (1º golpe) dá +30 · fraco contra infantaria' },
  warpanther: { name: 'Pantera de guerra', short: 'Pantera', hp: 120, spd: 2.5, dmg: 10, rng: 1, cd: 0.9, cost: { food: 140, gold: 90 }, time: 28, age: 4, pop: 2, mount: 'tamepanther',
              melee: true, noConvert: true, stalk: 2.5, bonus: { villager: 6, archer: 8, skirmisher: 8, crossbow: 8, arquebus: 8, healer: 8, priest: 8 }, barH: 33, strong: 'Invisível até 2,5 casas do inimigo · caça atiradores, Monges, Sacerdotes e aldeões · frágil contra infantaria' },
  // Mercenários (Taverna, js/mercenarios.js): não se treinam; vêm em grupo, pagos em ouro, e não recebem melhorias do Ferreiro
  // (`merc`). `cost` = a parte de cada um no preço do grupo de 10 (conversão e estatísticas). pavise = fração do dano de tiro
  // que leva; cleave = o golpe pega os outros inimigos a até r casas do alvo, com essa fração do dano
  axeman:     { name: 'Machadeiro', short: 'Machad.', hp: 85, spd: 1.55, dmg: 8, rng: 1, cd: 1.0, cost: { gold: 80 }, time: 0, merc: true, melee: true, vsBuilding: 6,
              strong: 'Mercenário · bom contra construções de madeira · não recebe melhorias do Ferreiro' },
  slinger:    { name: 'Fundeiro', hp: 45, spd: 1.6, dmg: 6, rng: 5, cd: 1.5, cost: { gold: 80 }, time: 0, merc: true, bonus: { soldier: 3 },
              strong: 'Mercenário · atira pedras de longe, bom contra Lanceiro · frágil' },
  paveser:    { name: 'Paveseiro', hp: 80, spd: 1.25, dmg: 10, rng: 5, cd: 2.4, cost: { gold: 120 }, time: 0, merc: true, pavise: 0.5, bonus: { cavalry: 6 },
              strong: 'Mercenário · o pavês corta pela metade o dano de flecha · lento, fraco de perto' },
  greatsword: { name: 'Montante', hp: 120, spd: 1.45, dmg: 14, rng: 1, cd: 1.5, cost: { gold: 160 }, time: 0, merc: true, melee: true, splash: 1.1, bonus: { soldier: 4 },
              strong: 'Mercenário · o golpe largo pega os inimigos em volta · fraco contra atiradores' },
  blackknight: { name: 'Cavaleiro negro', short: 'Cav. negro', hp: 160, spd: 2.4, dmg: 13, rng: 1, cd: 1.2, cost: { gold: 200 }, time: 0, merc: true, melee: true, mounted: true, barH: 50,
              bonus: { archer: 5, skirmisher: 5, horsearcher: 5 }, strong: 'Mercenário · cavalaria pesada · fraco contra Lanceiro' },
  // Monge: não luta. heal = vida que devolve por segundo a UMA unidade
  // por vez, a até "rng" casas. support = não é tropa de combate.
  healer:   { name: 'Monge', hp: 30, spd: 1.5,  dmg: 0, rng: 2.5, cd: 1,   cost: { food: 40, gold: 60 },  time: 16,
              heal: 4, support: true, noConvert: true, strong: 'Cura uma tropa por vez · não luta: proteja-o atrás do exército' },
  // Sacerdote (Templo): cura pouco e CONVERTE inimigos para o seu time (ver CONVERT e js/conversao.js).
  // rng = alcance da conversão; healRng = alcance da cura; cap = máximo vivos por time (conta a fila).
  priest:   { name: 'Sacerdote', short: 'Sacerd.', hp: 40, spd: 1.4, dmg: 0, rng: 7, healRng: 2.5, cd: 1, cost: { food: 70, gold: 130 }, time: 30, age: 4,
              heal: 2, support: true, priest: true, noConvert: true, cap: 2, strong: 'Converte sozinho inimigos para o seu time (devagar) e cura um pouco · não luta: proteja-o atrás do exército · no máx. 2' },
};

// Conversão (Sacerdote): tempo = base + custo total da unidade / per (s); ferida (< 50% de vida) leva hurt × isso.
// Dano no Sacerdote tira hit do progresso; depois de converter ele descansa rest s. noConvert = imune.
// Sozinho (fase 2): procura alvo até look casas; só passa do alcance se houver tropa sua (a até guard casas) mais perto do
// alvo do que ele; recua de corpo a corpo a menos de flee casas, a não ser que falte menos de finish s para converter.
// spare: a tropa em luta automática poupa quem está sendo convertido com a vida nesta fração ou menos
// (medido: 0 = a tropa mata o alvo antes, quase nenhuma conversão; 1 = o alvo bate de graça por tempo demais).
// Pesquisas do Templo: fervor = tempo × 0,75 para quem converte; devotion = tempo × 1,5 e × 2 (I e II) nas unidades de quem pesquisou.
// Terra consagrada: unidade a até ground casas do próprio Templo ou Capela pronta: tempo × holy. Tudo se multiplica (convertTime em conversao.js).
export const CONVERT = { base: 8, per: 10, hurt: 0.7, hit: 0.25, rest: 20, look: 11, guard: 8, flee: 3, finish: 3, spare: 0.5,
  fervor: 0.75, devotion: [1, 1.5, 2], ground: 8, holy: 2 };
// Quem o Sacerdote converte sozinho (u.convClass; sem ela = Livre). types: null = qualquer um, menos aldeão
export const CONVERT_CLASSES = {
  free:     { name: 'Livre',     icon: 'priest',   types: null, tip: 'a unidade mais cara por perto, nunca aldeão' },
  infantry: { name: 'Infantaria', icon: 'soldier', types: ['soldier', 'swordsman', 'templar', 'warden', 'maceman', 'bugler', 'runner', 'climber', 'cleaver', 'ex_raider', 'ex_sneak', 'ex_brute', 'ex_deserter', 'axeman', 'greatsword'], tip: 'só Lanceiro, Espadachim, Templário, Guarda, Quebra-escudo, Machadeiro, Montante e bandido recrutado que luta de perto' },
  ranged:   { name: 'Arqueiros', icon: 'archer',   types: ['archer', 'ambusher', 'skirmisher', 'crossbow', 'arquebus', 'ex_woodsman', 'ex_masked', 'slinger', 'paveser'], tip: 'só Arqueiro, Emboscador, Escaramuçador, Besteiro, Arcabuzeiro, Mateiro, Mascarado, Fundeiro e Paveseiro' },
  cavalry:  { name: 'Cavalaria', icon: 'cavalry',  types: ['cavalry', 'horsearcher', 'lancer', 'roper', 'warcamel', 'blackknight'], tip: 'só Cavaleiro, Arqueiro a cavalo, Lanceiro a cavalo, Laçador, Camelo de guerra e Cavaleiro negro' },
  siege:    { name: 'Cerco',     icon: 'catapult', types: ['ram', 'catapult', 'bombard'], tip: 'só Aríete, Catapulta e Bombarda' },
  villager: { name: 'Aldeões',   icon: 'villager', types: ['villager'], tip: 'só Aldeões' },
};
// Segundos para um Sacerdote sozinho converter a unidade t agora
export const baseConvertTime = t => (CONVERT.base + Object.values(UNITS[t.type].cost).reduce((a, b) => a + b, 0) / CONVERT.per) * (t.hp < t.maxHp * 0.5 ? CONVERT.hurt : 1);

// ---------------------------------------------------------------------
// Pesquisas do Ferreiro (3 níveis cada; o 3º na Era IV). Valem só para o time que pesquisou.
//   melee  = +2 de ataque por nível para quem luta de perto (menos aldeão e cerco)
//   ranged = +1 de ataque por nível para quem atira (menos cerco) e para Base, Torre e Balista
//   armor  = -1 de dano recebido por nível em toda unidade menos o aldeão (nunca menos que 1)
// ---------------------------------------------------------------------
export const TECHS = {
  melee:  { name: 'Forja',       desc: '+2 de ataque para quem luta de perto (Lanceiro, Cavaleiro, Lanceiro a cavalo, Campeão, Cavaleiro real, Explorador)',
            levels: [{ cost: { food: 100, gold: 50 }, time: 25 }, { cost: { food: 200, gold: 150 }, time: 40 }, { cost: { food: 300, gold: 250 }, time: 55 }] },
  ranged: { name: 'Flechas de ferro', short: 'Flechas', desc: '+1 de ataque para quem atira (Arqueiro, Escaramuçador, Arqueiro a cavalo, Arcabuzeiro) e para Base, Torre e Balista',
            levels: [{ cost: { food: 100, gold: 50 }, time: 25 }, { cost: { food: 150, gold: 125 }, time: 40 }, { cost: { food: 250, gold: 225 }, time: 55 }] },
  armor:  { name: 'Cota de malha', short: 'Armadura', desc: '-1 de dano recebido pelas tropas',
            levels: [{ cost: { food: 100, gold: 75 }, time: 30 }, { cost: { food: 200, gold: 175 }, time: 45 }, { cost: { food: 300, gold: 275 }, time: 60 }] },
  // Oficina de cantaria: mais vida nas estruturas de pedra (ver MASONRY); níveis nas Eras III, IV e V
  masonry: { name: 'Alvenaria reforçada', short: 'Alvenaria', at: 'masonry', ages: [3, 4, 5],
            desc: 'Mais vida (+15%, +30%, +50%) em Muralha, Portões de pedra, Torre e Balista',
            levels: [{ cost: { wood: 150, stone: 100 }, time: 35 }, { cost: { wood: 250, stone: 200 }, time: 50 }, { cost: { wood: 350, stone: 300, gold: 150 }, time: 65 }] },
};
// Cantaria: tipos que ganham a vida extra (por nível de TECHS.masonry) e a pressa da Argamassa rápida
// Melhorias de Torre/Balista por nível feito (índice 0 = nenhuma): recarga (s), armadura ignorada e dano extra
export const TOWER_UP = {
  tower:      { techs: ['tw1', 'tw2', 'tw3'], cd: [1.6, 1.35, 1.35, 1.15], pierce: [0, 0, 1, 1], dmg: [0, 0, 0, 0] },
  stonetower: { techs: ['bl1', 'bl2', 'bl3'], cd: [4.0, 3.5, 3.5, 3.0], pierce: [0, 0, 0, 2], dmg: [0, 0, 4, 4] },
};
export const MASONRY = { types: ['wall', 'stonegate', 'tower', 'stonetower', 'citadel'], bonus: [0, 0.15, 0.30, 0.50], speed: 1.5 };

// ---------------------------------------------------------------------
// Construções
//   size = tamanho em casas, pop = população que libera, drop = aceita
//   entrega de recursos, train = o que treina, buildTime = tempo de obra
//   rng/dmg/cd = se atira flechas
// ---------------------------------------------------------------------
export const BUILDINGS = {
  // Base (prédio principal): nome, vida e flechas mudam com a era (ver AGES)
  keep:     { name: 'Base',              hp: 800,  size: 4, pop: 5, drop: true, train: ['villager', 'scout', 'warden'], base: true },
  house:    { name: 'Casa',              hp: 300,  size: 2, pop: 5, cost: { wood: 30 },  buildTime: 12 },
  store:    { name: 'Depósito',          hp: 350,  size: 2, drop: true, cost: { wood: 60 }, buildTime: 15 },
  barracks: { name: 'Quartel',           hp: 600,  size: 3, cost: { wood: 150 }, buildTime: 25, train: ['soldier', 'swordsman'], age: 2 },
  archery:  { name: 'Campo de arqueiros', short: 'Campo', hp: 600, size: 3, cost: { wood: 150 }, buildTime: 25, train: ['archer', 'skirmisher', 'crossbow', 'arquebus'], age: 2 },
  stable:   { name: 'Estábulo',          hp: 500,  size: 3, cost: { wood: 150 }, buildTime: 25, train: ['cavalry', 'horsearcher', 'lancer'], age: 3 },
  blacksmith: { name: 'Ferreiro',        hp: 450,  size: 2, cost: { wood: 120 }, buildTime: 20, research: true, age: 2 },
  // Torre: defesa barata, atira flechas sozinha (como o castelo)
  tower:    { name: 'Torre',             hp: 450,  size: 1, cost: { wood: 50, stone: 60 }, buildTime: 18, rng: 6, dmg: 5, cd: 1.6, age: 2, sturdy: true },
  // Balista (Era IV; tipo interno "stonetower"): tiro lento e pesado num alvo só,
  // sem área. Mira primeiro em cerco, depois em cavaleiro (heavy em combat.js).
  stonetower: { name: 'Balista', short: 'Balista',  hp: 1100, size: 1, cost: { wood: 60, stone: 150, gold: 40 }, buildTime: 30, rng: 8, dmg: 22, cd: 4.0, age: 4,
                heavy: true, sturdy: true, bonus: { cavalry: 18, ram: 40, catapult: 40, bombard: 40, siegeship: 40 } },
  // Oficina de cerco (Era III): aríete; na Era IV, catapulta; na V, bombarda
  siege:    { name: 'Oficina de cerco',  hp: 650,  size: 3, cost: { wood: 220, gold: 80 }, buildTime: 35, train: ['ram', 'catapult', 'bombard'], age: 3, req: ['blacksmith'] },
  // Base do inimigo (Vermelho): mesmos números da sua Base
  camp:     { name: 'Base inimiga',      hp: 800,  size: 4, pop: 5, drop: true, train: ['villager', 'scout'], base: true },
  // Capela: cura +hp/s quem está a até r casas e fora de combate (não
  // apanhou nos últimos "calm" segundos). Treina o Monge.
  masonry:  { name: 'Oficina de cantaria', short: 'Cantaria', hp: 500, size: 2, cost: { wood: 150, stone: 100 }, buildTime: 25, research: true, age: 3, max: 1 },
  // Biblioteca (Era III): só pesquisa (ver LIBRARY e CITY_TECHS copyist/copyist2/exchange); não treina nem recebe recursos.
  tavern:   { name: 'Taverna', fem: true, hp: 500, size: 3, cost: { wood: 150, stone: 50 }, buildTime: 30, age: 2, max: 1 },
  library:  { name: 'Biblioteca', hp: 500, size: 2, cost: { wood: 175, gold: 75 }, buildTime: 28, age: 3, max: 1 },
  chapel:   { name: 'Capela',            hp: 500,  size: 2, cost: { wood: 100, stone: 80 }, buildTime: 25, train: ['healer', 'templar'], age: 3,
              aura: { r: 4, hp: 1, calm: 5 } },
  // Fazenda: dá para andar por cima (walkable), 1 fazendeiro por vez.
  // food = comida por plantio, gatherTime = segundos por 1 de comida.
  // Quando acaba, é replantada automaticamente se houver madeira (mesmo custo).
  // Muralhas: peças de 1 casa, colocadas em linha (clique no começo e no fim).
  // wall = peça de muralha (o inimigo quebra se não tiver caminho)
  // gate = portão: suas unidades passam, as do inimigo não
  palisade: { name: 'Paliçada', short: 'Paliçada',          hp: 150,  size: 1, cost: { wood: 4 }, buildTime: 4, wall: true },
  // Portões vão EM CIMA de uma peça de muralha já existente (onWall): a peça vira portão
  gate:     { name: 'Portão de madeira', short: 'Portão', hp: 500,  size: 1, cost: { wood: 40 }, buildTime: 14, gate: true, age: 2, onWall: 'palisade' },
  wall:     { name: 'Muralha de pedra', short: 'Muralha',  hp: 700,  size: 1, cost: { stone: 8 }, buildTime: 8, wall: true, stone: true, sturdy: true, age: 3 },
  stonegate:{ name: 'Portão de pedra', short: 'Portão pedra', hp: 1000, size: 1, cost: { wood: 30, stone: 50 }, buildTime: 18, gate: true, stone: true, sturdy: true, age: 3, onWall: 'wall' },
  // Portão largo (1x3): três peças de portão lado a lado, que abrem juntas.
  // Não existe prédio desse tipo: ao construir, vira 3 peças do tipo em "wide".
  widegate: { name: 'Portão largo de madeira', short: 'Largo', hp: 500, size: 1, cost: { wood: 120 }, buildTime: 14, gate: true, age: 2, onWall: 'palisade', wide: 'gate' },
  widestonegate: { name: 'Portão largo de pedra', short: 'Largo pedra', hp: 1000, size: 1, cost: { wood: 90, stone: 150 }, buildTime: 18, gate: true, stone: true, age: 3, onWall: 'wall', wide: 'stonegate' },
  // Mercado: troca comida/madeira/pedra por ouro e vice-versa (ver MARKET)
  market:   { name: 'Mercado',           hp: 500,  size: 3, cost: { wood: 175 }, buildTime: 30, age: 2, market: true, max: 1 },
  // Mina: vai EM CIMA de uma jazida de ouro ou de pedra (onOre); não ocupa a casa (a jazida continua lá).
  // Pronta: a jazida rende +50% e o seu time tira dela 25% mais rápido (ver MINE).
  // Acaba junto com a jazida.
  mine:     { name: 'Mina',              hp: 300,  size: 1, cost: { wood: 75 }, buildTime: 15, age: 2, onOre: ['gold', 'stone'] },
  // Poço de ouro (tipo deepmine, Era IV): poço em qualquer lugar livre. Ouro sem fim, mas cada aldeão
  // tira na metade do ritmo (ver DEEP_MINE). Até 3 aldeões por mina, no máximo 2 por jogador.
  deepmine: { name: 'Poço de ouro', short: 'Poço de ouro', hp: 600,  size: 2, cost: { wood: 200, stone: 150 }, buildTime: 35, age: 4, deep: true, gives: 'gold', max: 2 },
  // Pedreira profunda: o mesmo do Poço de ouro, mas dá pedra sem fim (pedido do usuário).
  deepquarry: { name: 'Pedreira profunda', short: 'Pedreira', hp: 600, size: 2, cost: { wood: 250, gold: 100 }, buildTime: 35, age: 4, deep: true, gives: 'stone', max: 2 },
  // Moinho: as Fazendas suas que encostam nele (também na diagonal, até 8) são colhidas mais rápido (ver MILL).
  // Serraria: vai EM CIMA de 4 árvores vivas em quadrado (onTree), sem ocupar as casas; as 4 árvores passam de 100 para 300 de madeira (uma vez
  // por árvore) e a pesquisa dá mais madeira e corte mais rápido (ver SAW). Não é ponto de entrega. Acaba quando as 4 árvores acabam.
  sawmill:  { name: 'Serraria',          hp: 400,  size: 2, cost: { wood: 100 }, buildTime: 20, age: 2, onTree: true },
  mill:     { name: 'Moinho',            hp: 400,  size: 2, cost: { wood: 100 }, buildTime: 20, age: 2 },
  // Doca (Era II): em terra, com água grande na frente de um lado (ver FISH); treina o Barco de pesca (e recebe a comida dele) e a Galé.
  dock:     { name: 'Doca',              hp: 600,  size: 3, cost: { wood: 120 }, buildTime: 25, age: 2, drop: true, train: ['fishboat', 'galley', 'fireship', 'transport', 'siegeship'], max: 3, dock: true },
  // Torre de vigia (Era II): não ataca; enxerga longe (ver WATCH) e avisa quando inimigos chegam perto.
  watch:    { name: 'Torre de vigia', short: 'Vigia', hp: 270, size: 1, cost: { wood: 80, stone: 25 }, buildTime: 16, age: 2 },
  // Posto avançado (Era II): mini base longe da Base: recebe todos os recursos e treina Aldeão (ver OUTPOST). Não dá população.
  outpost:  { name: 'Posto avançado', short: 'Posto', hp: 600, size: 3, cost: { wood: 100, stone: 50 }, buildTime: 30, age: 2, drop: true, train: ['villager'], max: 2 },
  // Cidadela (Era IV): lote 6×6 que nasce bloqueado; o desenho ocupa 4×4 na Era IV e o lote todo na V. Atira 1 flecha e abriga gente (SHELTER).
  // Treina as elites (ver ELITE) e pesquisa as melhorias delas.
  // Templo (Era IV, exige Capela pronta): treina o Sacerdote, que converte inimigos.
  temple:   { name: 'Templo', hp: 700, size: 3, barH: 120, cost: { wood: 200, stone: 200, gold: 100 }, buildTime: 40, train: ['priest'], age: 4, max: 2, req: ['chapel'] },
  citadel:  { name: 'Cidadela', hp: 2000, size: 6, cost: { wood: 300, stone: 300, gold: 150 }, buildTime: 70, rng: 7, dmg: 6, cd: 1.5, age: 4, max: 1, train: ['champion', 'royalknight'], req: ['barracks', 'stable'] },
  // Monumentos (Era V): 3 construções, só 1 por jogador (grupo `monument`: a fundação já conta). Cada uma dá um bônus imediato e
  // 3 melhorias pesquisadas nela (CITY_TECHS `mon_*`). Lote 6×6, não atira, não treina, não dá população. Ver MONUMENT.
  mon_abund:  { name: 'Monumento da Abundância', short: 'Abundância', hp: 3000, size: 6, cost: { food: 1000, wood: 1000, stone: 1000, gold: 1000 }, buildTime: 150, age: 5, max: 1, group: 'monument', req: ['citadel'] },
  mon_guerra: { name: 'Monumento da Guerra',     short: 'Guerra',     hp: 3000, size: 6, cost: { food: 1000, wood: 1000, stone: 1000, gold: 1000 }, buildTime: 150, age: 5, max: 1, group: 'monument', req: ['citadel'] },
  mon_saber:  { name: 'Monumento do Saber',      short: 'Saber',      hp: 3000, size: 6, cost: { food: 1000, wood: 1000, stone: 1000, gold: 1000 }, buildTime: 150, age: 5, max: 1, group: 'monument', req: ['citadel'] },
  // Aprisco (Era II): guarda ovelhas e cabras domesticadas, que rendem comida sem aldeão e procriam (ver FOLD).
  fold:     { name: 'Aprisco', hp: 400, size: 3, cost: { wood: 120 }, buildTime: 22, age: 2, max: 2, pen: { cap: 8, takes: ['tamesheep', 'tamegoat'] } },
  // Cercado (Era III): guarda até `pen.cap` domesticados (os tipos de `pen.takes`) e treina o Elefante de guerra. Só com caça ligada na partida.
  corral:   { name: 'Cercado', hp: 600, size: 5, cost: { wood: 250, stone: 50 }, buildTime: 35, age: 3, train: ['warcamel', 'oxcart', 'donkeycart', 'warelephant'], pen: { cap: 5, takes: ['tameelephant', 'tamecamel', 'tamebuffalo'] } },
  // Casa das Feras (Era IV): sem ela pronta não se doma fera; guarda as domadas e treina as feras de guerra (js/feras.js).
  beasthouse: { name: 'Casa das Feras', fem: true, hp: 800, size: 4, cost: { wood: 200, stone: 150 }, buildTime: 40, age: 4, max: 1, train: ['warbear', 'warlion', 'wartiger', 'warpanther'], pen: { cap: 2, single: true, takes: ['tamebear', 'tamelion', 'tametiger', 'tamepanther'] } },
  farm:     { name: 'Fazenda',           hp: 200,  size: 2, walkable: true, cost: { wood: 60 }, buildTime: 10, food: 300, gatherTime: 0.75 },
};

// Domesticar (js/domesticar.js): o animal precisa de `tame` em ANIMALS (time = s da barra, rounds = rodadas, unit = no que vira, age = era).
// Entre as rodadas o animal se solta e se afasta `away[rodada]` casas, cada vez menos (cansa); nunca ataca o domesticador.
// Longe ou apanhando, só se perde a rodada atual. fast = tempo com Adestramento. `tame.away` no animal troca a distância
// Susto: tropa de qualquer time a `troop` casas dele, ou luta/caça a `fight` casas nos últimos `calm` s, faz a rodada recomeçar
// (outra comida: `tame.food` por rodada, em ANIMALS) e ele foge `flee` casas. Aldeão, Explorador, Monge, domesticado e barco não assustam.
export const TAMING = { reach: 1.4, near: 2.2, away: [10, 6], fast: 0.6, scare: { troop: 7, fight: 9, calm: 3, flee: 12 } };
// Feras (js/feras.js): weak = parte da vida em que cai exausta; rise = em que levanta; heal = parte da vida que recupera por segundo caída;
// floor = a tropa do domador não a leva abaixo disso; wait = casas em que o domador espera; max = de cada fera por time;
// back = s para uma fera morta ou domada voltar ao mapa (uma por vez); fear = dano que o montado perde com o rugido
// Isca (feras.js): o aldeão chega a `reach` casas, leva `place` s para deixar a comida, recua até `back`; o bicho vem depois de
// `delay` s (sorteado) e come por `eat` s. `lunge` = chance de ele avançar antes de o aldeão sair (uma mordida)
export const BEAST = { max: 2, back: 360, fear: 0.35, bait: { reach: 2.5, place: 1.5, back: 6, delay: [1, 4], eat: 5, lunge: 0.25 } };
// Aprisco: food = comida por segundo de cada animal guardado; breed = segundos por cria, com 2 ou mais da mesma espécie lá dentro (até pen.cap)
export const FOLD = { food: 0.07, breed: 45 };
// Elites (Cidadela): limite de vivas por tipo e por time (conta a fila), +vida da Couraça, +dano das Lâminas
// Bônus de altura (Relevo): cada nível de diferença entre atacante e alvo muda o dano em 20% (máx. ±2 níveis)
export const HEIGHT = { dmg: 0.2 };
export const ELITE = { cap: 5, hp: 0.25, dmg: 0.20 };
// Monumentos: bônus por nível (0 = ao ficar pronto; 1–3 = melhorias, em ordem; cada nível soma aos anteriores). Todos os números aqui.
//   gather = coleta · income = recurso por segundo de CADA tipo · dmg/hp = dano e vida (retroativo: a vida entra como redução de dano)
//   train = treino mais rápido · vsBuilding = dano em prédio · eliteCap = elites a mais · sight/study/heal = visão, pesquisa, cura · regen = vida por s fora de combate
export const MONUMENT = {
  upCost: [2000, 3000, 4000],   // custo de CADA recurso, por melhoria
  incomeEvery: 2,               // s entre os pagamentos da renda
  regenCalm: 8,                 // s sem apanhar para começar a regenerar
  mon_abund:  [{ gather: 0.15 }, { gather: 0.10, income: 0.25 }, { income: 0.5 }, { gather: 0.15, income: 0.75 }],
  mon_guerra: [{ dmg: 0.10, hp: 0.10 }, { train: 0.25 }, { dmg: 0.10, hp: 0.10, vsBuilding: 0.15 }, { eliteCap: 3, dmg: 0.05, hp: 0.05 }],
  mon_saber:  [{ sight: 0.20, study: 0.20 }, { heal: 0.5 }, { sight: 0.20 }, { study: 0.30, regen: 0.33 }],
};

// Reforço sem derrubar: a peça de madeira vira de pedra (paga só a diferença)
export const UPGRADE = { palisade: 'wall', gate: 'stonegate' };

// Pesquisas da cidade (feitas na Base; ela para de treinar enquanto isso).
// stonewalls: toda paliçada e portão de madeira vira pedra de uma vez, sem
// aldeões. Custo = fixo + diferença por peça existente (UPGRADE).
// at = onde se pesquisa ('base' ou o tipo do prédio); icon = ícone do botão.
// Os efeitos ficam no código (cityOn em state.js): Carrinho de mão = carga +5 e
// aldeão 10% mais rápido; Machado duplo = madeira +15%; Mineração = ouro e pedra +15%;
// Arado = fazenda rende +100 por plantio.
export const CITY_TECHS = {
  wheelbarrow: { name: 'Carrinho de mão', short: 'Carrinho', at: 'base', icon: 'wheelbarrow', age: 2, time: 30, cost: { food: 150, wood: 50 },
    desc: 'Aldeões carregam 15 em vez de 10 e andam 10% mais rápido.' },
  revolt: { name: 'Revolução', short: 'Revolução', at: 'base', icon: 'revolt', age: 2, time: 30, cost: { food: 150, gold: 50 },
    desc: 'Perto das suas construções, seus aldeões batem mais forte (4 em vez de 3) e levam 30% menos dano. Libera o botão Defender: os selecionados enfrentam quem estiver perto e voltam ao trabalho.' },
  axe:     { name: 'Machado duplo', short: 'Machado', at: 'store', icon: 'axe', age: 2, time: 25, cost: { food: 100, wood: 50 },
    desc: 'Aldeões cortam madeira 15% mais rápido.' },
  mining:  { name: 'Mineração', short: 'Mineração', at: 'store', icon: 'pick', age: 2, time: 25, cost: { food: 100, wood: 75 },
    desc: 'Aldeões tiram ouro e pedra 15% mais rápido.' },
  plow:    { name: 'Arado', short: 'Arado', at: 'store', icon: 'plow', age: 2, time: 25, cost: { wood: 125 },
    desc: 'Cada plantio da fazenda rende 400 de comida em vez de 300 (vale para as próximas plantações).' },
  // Pacote B (needs = precisa da pesquisa anterior)
  cart:    { name: 'Carroça', short: 'Carroça', at: 'base', icon: 'cart', age: 4, time: 45, cost: { food: 300, wood: 150 }, needs: 'wheelbarrow',
    desc: 'Mais +5 de carga (20) e aldeões mais 10% rápidos.' },
  arrowslits: { name: 'Seteiras', short: 'Seteiras', at: 'base', icon: 'arrowslits', age: 3, time: 30, cost: { wood: 100, stone: 100 },
    desc: 'Base, Torre, Balista e Cidadela atiram 1 casa mais longe.' },
  bowsaw:  { name: 'Serra de arco', short: 'Serra', at: 'store', icon: 'saw', age: 3, time: 35, cost: { food: 150, wood: 100 }, needs: 'axe',
    desc: 'Madeira mais 15% rápida.' },
  shaft:   { name: 'Poço escorado', short: 'Poço', at: 'store', icon: 'shaft', age: 3, time: 35, cost: { food: 200, wood: 100 }, needs: 'mining',
    desc: 'Ouro e pedra 15% mais rápido.' },
  drill:   { name: 'Treino de recrutas', short: 'Recrutas', at: 'barracks', icon: 'drill', age: 3, time: 35, cost: { food: 150, gold: 100 },
    desc: 'O Quartel treina 25% mais rápido.' },
  veteran: { name: 'Arqueiro veterano', short: 'Veterano', at: 'archery', icon: 'veteran', age: 3, time: 35, cost: { food: 150, wood: 100 },
    desc: 'Os Arqueiros viram Arqueiros veteranos: 45 de vida em vez de 35 (os que já existem também). O preço não muda.' },
  longbow: { name: 'Arqueiro longo', short: 'Arq. longo', at: 'archery', icon: 'longbow', age: 4, time: 45, cost: { wood: 200, gold: 150 }, needs: 'veteran',
    desc: 'Os Arqueiros veteranos viram Arqueiros longos: atiram 1 casa mais longe, alcance 6 (os que já existem também). O preço não muda.' },
  heavycrossbow: { name: 'Besteiro pesado', short: 'Best. pesado', at: 'archery', icon: 'heavycrossbow', age: 4, time: 50, cost: { food: 250, wood: 150, gold: 100 },
    desc: 'Os Besteiros viram Besteiros pesados: 60 de vida e 14 de ataque (os que já existem também). O preço não muda.' },
  horseshoe: { name: 'Ferraduras', short: 'Ferraduras', at: 'stable', icon: 'horseshoe', age: 3, time: 35, cost: { food: 150, gold: 100 },
    desc: 'Toda a cavalaria (Cavaleiro, Arqueiro a cavalo, Lanceiro a cavalo e Cavaleiro real) 15% mais rápida.' },
  herbs:   { name: 'Ervas medicinais', short: 'Ervas', at: 'chapel', icon: 'herbs', age: 3, time: 30, cost: { food: 100, gold: 100 },
    desc: 'Monge e Capela curam 50% mais.' },
  pitsaw: { name: 'Serra de vaivém', short: 'Vaivém', at: 'sawmill', icon: 'pitsaw', age: 3, time: 35, cost: { wood: 150, gold: 75 },
    desc: 'Árvores da Serraria: +25% de madeira no que resta e corte 15% mais rápido.' },
  hydrosaw: { name: 'Serra hidráulica', short: 'Hidráulica', at: 'sawmill', icon: 'hydrosaw', age: 4, time: 45, cost: { wood: 250, gold: 150 }, needs: 'pitsaw',
    desc: 'Árvores da Serraria: mais +25% de madeira no que resta e corte 30% mais rápido (no total).' },
  galleries: { name: 'Galerias', short: 'Galerias', at: 'mine', icon: 'galleries', age: 3, time: 35, cost: { wood: 200, gold: 100 },
    desc: 'Jazidas com Mina: +25% no que resta e coleta 40% mais rápida (em vez de 25%).' },
  richvein: { name: 'Veio rico', short: 'Veio rico', at: 'mine', icon: 'richvein', age: 4, time: 45, cost: { wood: 300, gold: 200 }, needs: 'galleries',
    desc: 'Jazidas com Mina: mais +25% no que resta e coleta 55% mais rápida (no total).' },
  elitearmor: { name: 'Couraça de elite', short: 'Couraça', at: 'citadel', icon: 'elitearmor', age: 4, time: 40, cost: { food: 200, gold: 250 },
    desc: 'Campeão, Cavaleiro real e Arqueiro real com +25% de vida (os que já existem também).' },
  eliteblades: { name: 'Lâminas de elite', short: 'Lâminas', at: 'citadel', icon: 'eliteblades', age: 5, time: 50, cost: { food: 300, gold: 350 }, needs: 'elitearmor',
    desc: 'Campeão, Cavaleiro real e Arqueiro real com +20% de dano (e de carga).' },
  taming: { name: 'Adestramento', short: 'Adestrar', at: 'corral', icon: 'taming', age: 3, time: 30, cost: { food: 200, gold: 75 },
    desc: 'Domesticar leva 40% menos tempo.' },
  elearmor: { name: 'Elefante encouraçado', short: 'Encouraçado', at: 'corral', icon: 'elearmor', age: 4, time: 45, cost: { food: 250, gold: 250 },
    desc: 'Os Elefantes de guerra viram Elefantes encouraçados: 425 de vida (os que já existem também). O preço não muda.' },
  tusks: { name: 'Elefante real', short: 'Elef. real', at: 'corral', icon: 'tusks', age: 5, time: 50, cost: { food: 350, gold: 300 }, needs: 'elearmor',
    desc: 'Os Elefantes encouraçados viram Elefantes reais, com presas de ferro: 18 de ataque, também no pisão. O preço não muda.' },
  fervor: { name: 'Fervor', short: 'Fervor', at: 'temple', icon: 'fervor', age: 4, time: 40, cost: { food: 200, gold: 200 },
    desc: 'Seus Sacerdotes convertem em 25% menos tempo.' },
  devotion: { name: 'Devoção', short: 'Devoção', at: 'temple', icon: 'devotion', age: 4, time: 45, cost: { food: 250, gold: 150 },
    desc: 'Protege o seu exército: converter uma unidade sua leva 50% mais tempo.' },
  devotion2: { name: 'Devoção II', short: 'Devoção II', at: 'temple', icon: 'devotion2', age: 5, time: 60, cost: { food: 400, gold: 300 }, needs: 'devotion',
    desc: 'Converter uma unidade sua leva o dobro do tempo (no total).' },
  // Taverna: valem para os mercenários que já estão no mapa e para os próximos
  veteran1: { name: 'Veteranos I', short: 'Veteranos', at: 'tavern', icon: 'axeman', age: 3, time: 30, cost: { food: 150, gold: 200 },
    desc: 'Mercenários com 15% mais vida e dano.' },
  veteran2: { name: 'Veteranos II', short: 'Veteranos II', at: 'tavern', icon: 'greatsword', age: 5, time: 45, cost: { food: 300, gold: 400 }, needs: 'veteran1',
    desc: 'Mercenários com 30% mais vida e dano (no total).' },
  contract: { name: 'Contrato rápido', short: 'Contrato', at: 'tavern', icon: 'gold', age: 4, time: 30, cost: { gold: 250 },
    desc: 'Junta um grupo novo em dois terços do tempo.' },
  copyist: { name: 'Copistas', short: 'Copistas', at: 'library', icon: 'copyist', age: 3, time: 35, cost: { wood: 150, gold: 100 },
    desc: 'Pesquisas dos seus prédios e avanço de era 15% mais rápidos.' },
  copyist2: { name: 'Copistas II', short: 'Copistas II', at: 'library', icon: 'copyist2', age: 4, time: 50, cost: { wood: 250, gold: 150 }, needs: 'copyist',
    desc: 'Pesquisas e avanço de era 30% mais rápidos (no total).' },
  exchange: { name: 'Letras de câmbio', short: 'Câmbio', at: 'library', icon: 'exchange', age: 3, time: 30, cost: { wood: 100, gold: 100 },
    desc: 'Mercado com taxa menor: o preço de venda sobe de 70 para 80 e o de compra cai de 100 para 90 (por lote de 100).' },
  stockade: { name: 'Estacada', short: 'Estacada', at: 'outpost', icon: 'stockade', age: 3, time: 30, cost: { wood: 120, stone: 60 },
    desc: 'Postos avançados ganham +40% de vida e passam a atirar flechas fracas (alcance 6).' },
  lookout: { name: 'Atalaia alta', short: 'Atalaia', at: 'watch', icon: 'lookout', age: 3, time: 30, cost: { wood: 100, stone: 50 },
    desc: 'Torres de vigia enxergam 16 casas em vez de 14.' },
  bell: { name: 'Sino de alarme', short: 'Sino', at: 'watch', icon: 'bell', age: 4, time: 35, cost: { wood: 150, gold: 100 }, needs: 'lookout',
    desc: 'Torres de vigia avisam também de um inimigo sozinho (inclusive Explorador), não só de grupos.' },
  spyglass: { name: 'Luneta', short: 'Luneta', at: 'watch', icon: 'spyglass', age: 5, time: 40, cost: { wood: 200, gold: 150 }, needs: 'bell',
    desc: 'Torres de vigia enxergam 18 casas.' },
  millstone: { name: 'Mó de pedra', short: 'Mó', at: 'mill', icon: 'millstone', age: 3, time: 30, cost: { wood: 150, gold: 75 },
    desc: 'As Fazendas coladas no Moinho são colhidas 30% mais rápido (em vez de 15%).' },
  windmill: { name: 'Moinho de vento', short: 'Vento', at: 'mill', icon: 'windmill', age: 4, time: 40, cost: { wood: 250, gold: 150 }, needs: 'millstone',
    desc: 'As Fazendas coladas no Moinho são colhidas 40% mais rápido.' },
  rotation: { name: 'Rotação de culturas', short: 'Rotação', at: 'store', icon: 'rotation', age: 4, time: 40, cost: { wood: 250, gold: 100 }, needs: 'plow',
    desc: 'Fazendas rendem mais +100 de comida (Arado + Rotação: 300 → 500).' },
  longspear: { name: 'Piqueiro', short: 'Piqueiro', at: 'barracks', icon: 'longspear', age: 3, time: 30, cost: { food: 150, gold: 75 },
    desc: 'Os Lanceiros viram Piqueiros: 85 de vida em vez de 70 (os que já existem também). O preço não muda.' },
  halberd: { name: 'Alabardeiro', short: 'Alabardeiro', at: 'barracks', icon: 'halberd', age: 4, time: 50, cost: { food: 300, gold: 150 }, needs: 'longspear',
    desc: 'Os Piqueiros viram Alabardeiros: 100 de vida e 7 de ataque (os que já existem também). O preço não muda.' },
  heavysword: { name: 'Espadachim pesado', short: 'Esp. pesado', at: 'barracks', icon: 'heavysword', age: 4, time: 50, cost: { food: 250, gold: 150 },
    desc: 'Os Espadachins viram Espadachins pesados: 100 de vida e 10 de ataque (os que já existem também). O preço não muda.' },
  barding: { name: 'Cavaleiro pesado', short: 'Cav. pesado', at: 'stable', icon: 'barding', age: 4, time: 45, cost: { food: 250, gold: 150 },
    desc: 'Os Cavaleiros viram Cavaleiros pesados: 125 de vida e 8 de ataque (os que já existem também). O preço não muda.' },
  // Só do lado Egito (EGYPT_ONLY em js/civ.js): no lugar do Lanceiro a cavalo e da Bombarda
  chariotcharge: { name: 'Carga de bigas', short: 'Carga', at: 'stable', icon: 'chariotcharge', age: 4, time: 45, cost: { food: 200, gold: 150 },
    desc: 'A Biga de lanceiro ganha a carga: o 1º golpe depois de correr dá +14.' },
  royalsappers: { name: 'Sapadores reais', short: 'Sap. reais', at: 'siege', icon: 'royalsappers', age: 5, time: 60, cost: { wood: 250, gold: 200 },
    desc: 'O Abrigo de sapadores fica real: 420 de vida em vez de 320 e +40 de dano em prédios (os que já existem também). O preço não muda.' },
  counterweight: { name: 'Contrapeso', short: 'Contrapeso', at: 'siege', icon: 'counterweight', age: 5, time: 50, cost: { wood: 200, gold: 200 },
    desc: 'Catapulta atira 1 casa mais longe (7 → 8).' },
  mortar:  { name: 'Argamassa rápida', short: 'Argamassa', at: 'masonry', icon: 'mortar', age: 4, time: 40, cost: { wood: 200, stone: 150 },
    desc: 'Muralha, Portões de pedra, Torre e Balista: obra e conserto 50% mais rápidos.' },
  // Melhorias da própria Torre e da Balista (v0.88.0): valem para todas do tipo do time. Aparecem sempre no painel da torre
  // (`show`), travadas até a pesquisa existente (`needs` = da cidade, `needsTech` = nível do Ferreiro/Cantaria) estar feita. Efeitos em TOWER_UP.
  tw1: { name: 'Guarnição treinada', short: 'Guarnição', at: 'tower', icon: 'tw_rate', age: 3, time: 40, cost: { wood: 200, stone: 150 }, needs: 'arrowslits', show: true,
    desc: 'Todas as Torres atiram mais rápido (recarga 1,6 → 1,35 s). Exige Seteiras (Base).' },
  tw2: { name: 'Ponta perfurante', short: 'Perfurante', at: 'tower', icon: 'tw_pierce', age: 4, time: 55, cost: { wood: 350, stone: 250, gold: 150 }, needs: 'tw1', needsTech: { ranged: 1 }, show: true,
    desc: 'As flechas das Torres ignoram 1 ponto de armadura. Exige Flechas de ferro 1 (Ferreiro).' },
  tw3: { name: 'Salva cerrada', short: 'Salva', at: 'tower', icon: 'tw_volley', age: 5, time: 75, cost: { wood: 600, stone: 400, gold: 350 }, needs: 'tw2', needsTech: { masonry: 2 }, show: true,
    desc: 'Todas as Torres atiram ainda mais rápido (recarga 1,35 → 1,15 s). Exige Alvenaria reforçada 2 (Cantaria).' },
  bl1: { name: 'Torção reforçada', short: 'Torção', at: 'stonetower', icon: 'bl_rate', age: 4, time: 50, cost: { wood: 250, stone: 200, gold: 120 }, needs: 'arrowslits', show: true,
    desc: 'Todas as Balistas recarregam mais rápido (4,0 → 3,5 s). Exige Seteiras (Base).' },
  bl2: { name: 'Virote de ponta larga', short: 'Virote', at: 'stonetower', icon: 'bl_bolt', age: 4, time: 65, cost: { wood: 400, stone: 300, gold: 220 }, needs: 'bl1', needsTech: { ranged: 1 }, show: true,
    desc: 'Todas as Balistas dão +4 de dano (22 → 26). Exige Flechas de ferro 1 (Ferreiro).' },
  bl3: { name: 'Armação de ferro', short: 'Armação', at: 'stonetower', icon: 'bl_frame', age: 5, time: 85, cost: { wood: 650, stone: 450, gold: 400 }, needs: 'bl2', needsTech: { masonry: 2 }, show: true,
    desc: 'Todas as Balistas recarregam em 3,0 s e ignoram 2 pontos de armadura. Exige Alvenaria reforçada 2 (Cantaria).' },
  nets: { name: 'Redes de linho', short: 'Redes', at: 'dock', icon: 'nets', age: 2, time: 30, cost: { wood: 100, food: 50 },
    desc: 'Barcos de pesca recolhem cada peixe 20% mais rápido (0,5 s → 0,4 s).' },
  hull: { name: 'Casco largo', short: 'Casco largo', at: 'dock', icon: 'hull', age: 3, time: 35, cost: { wood: 150, gold: 100 },
    desc: 'Barcos de pesca carregam 30 de comida em vez de 20 (os que já existem também).' },
  sails: { name: 'Velas de pano', short: 'Velas', at: 'dock', icon: 'sails', age: 4, time: 40, cost: { wood: 200, gold: 100 }, needs: 'nets',
    desc: 'Barcos de pesca navegam 20% mais rápido (os que já existem também).' },
  nursery: { name: 'Viveiro', short: 'Viveiro', at: 'dock', icon: 'nursery', age: 4, time: 45, cost: { wood: 200, gold: 150 },
    desc: 'Cardume que acaba volta mais rápido: 40 a 120 s em vez de 60 a 180 s.' },
  trawl: { name: 'Pesca de arrasto', short: 'Arrasto', at: 'dock', icon: 'trawl', age: 5, time: 50, cost: { wood: 300, gold: 200 }, needs: 'hull',
    desc: 'Cardumes novos nascem com 450 de comida em vez de 350 (os que já existem não mudam).' },
  wargalley: { name: 'Galé de guerra', short: 'Galé II', at: 'dock', icon: 'wargalley', age: 3, time: 45, cost: { food: 200, wood: 150 },
    desc: 'As Galés viram Galés de guerra: 170 de vida, 11 de dano, alcance 6 (as que já existem também). O preço não muda.' },
  galleass: { name: 'Galeaça', short: 'Galeaça', at: 'dock', icon: 'galleass', age: 4, time: 60, cost: { food: 350, wood: 250, gold: 100 }, needs: 'wargalley',
    desc: 'As Galés de guerra viram Galeaças: 240 de vida, 15 de dano, alcance 7 (as que já existem também). O preço não muda.' },
  heavyfire: { name: 'Navio de fogo pesado', short: 'Fogo II', at: 'dock', icon: 'heavyfire', age: 4, time: 50, cost: { food: 250, wood: 150, gold: 100 },
    desc: 'Os Navios de fogo ficam pesados: 240 de vida, 15 de dano (os que já existem também). O preço não muda.' },
  cannonship: { name: 'Navio-canhão', short: 'Cerco II', at: 'dock', icon: 'cannonship', age: 5, time: 70, cost: { food: 400, wood: 300, gold: 300 },
    desc: 'As Catapultas navais viram Navios-canhão: 220 de vida, +150 em prédios, alcance 8 (as que já existem também). O preço não muda.' },
  transport2: { name: 'Transporte grande', short: 'Barca II', at: 'dock', icon: 'transport2', age: 4, time: 50, cost: { food: 250, wood: 250 },
    desc: 'Os Transportes levam 20 lugares em vez de 10 e têm 220 de vida (os que já existem também). O preço não muda.' },
  transport3: { name: 'Nau de transporte', short: 'Barca III', at: 'dock', icon: 'transport3', age: 5, time: 60, cost: { food: 400, wood: 400, gold: 150 }, needs: 'transport2',
    desc: 'Os Transportes levam 30 lugares e têm 320 de vida (os que já existem também). O preço não muda.' },
  mon_abund_1: { name: 'Colheita farta', short: 'Colheita', at: 'mon_abund', icon: 'richvein', age: 5, time: 90, cost: { food: 2000, wood: 2000, stone: 2000, gold: 2000 },
    desc: 'Coleta mais 10% rápida e o Monumento passa a render 0,25 de cada recurso por segundo.' },
  mon_abund_2: { name: 'Celeiros do reino', short: 'Celeiros', at: 'mon_abund', icon: 'windmill', age: 5, time: 90, cost: { food: 3000, wood: 3000, stone: 3000, gold: 3000 }, needs: 'mon_abund_1',
    desc: 'Renda do Monumento sobe para 0,75 de cada recurso por segundo (no total).' },
  mon_abund_3: { name: 'Fartura sem fim', short: 'Fartura', at: 'mon_abund', icon: 'rotation', age: 5, time: 90, cost: { food: 4000, wood: 4000, stone: 4000, gold: 4000 }, needs: 'mon_abund_2',
    desc: 'Coleta mais 15% rápida (+40% no total) e renda de 1,5 de cada recurso por segundo.' },
  mon_guerra_1: { name: 'Marcha forçada', short: 'Marcha', at: 'mon_guerra', icon: 'drill', age: 5, time: 90, cost: { food: 2000, wood: 2000, stone: 2000, gold: 2000 },
    desc: 'Todos os prédios treinam 25% mais rápido.' },
  mon_guerra_2: { name: 'Aço do reino', short: 'Aço', at: 'mon_guerra', icon: 'eliteblades', age: 5, time: 90, cost: { food: 3000, wood: 3000, stone: 3000, gold: 3000 }, needs: 'mon_guerra_1',
    desc: 'Mais 10% de dano e de vida nas tropas e mais 15% de dano contra prédios.' },
  mon_guerra_3: { name: 'Guarda de honra', short: 'Guarda', at: 'mon_guerra', icon: 'elitearmor', age: 5, time: 90, cost: { food: 4000, wood: 4000, stone: 4000, gold: 4000 }, needs: 'mon_guerra_2',
    desc: 'Mais 5% de dano e vida e até 8 elites vivas de cada tipo (em vez de 5).' },
  mon_saber_1: { name: 'Hospital de campanha', short: 'Hospital', at: 'mon_saber', icon: 'herbs', age: 5, time: 90, cost: { food: 2000, wood: 2000, stone: 2000, gold: 2000 },
    desc: 'Monge e Capela curam 50% mais.' },
  mon_saber_2: { name: 'Olho do reino', short: 'Olho', at: 'mon_saber', icon: 'spyglass', age: 5, time: 90, cost: { food: 3000, wood: 3000, stone: 3000, gold: 3000 }, needs: 'mon_saber_1',
    desc: 'Visão de todas as unidades e prédios mais 20% maior (+40% no total).' },
  mon_saber_3: { name: 'Grande biblioteca', short: 'Biblioteca', at: 'mon_saber', icon: 'copyist2', age: 5, time: 90, cost: { food: 4000, wood: 4000, stone: 4000, gold: 4000 }, needs: 'mon_saber_2',
    desc: 'Pesquisas e eras mais 30% rápidas (+50% no total) e tropas regeneram vida devagar fora de combate.' },
  // Só do lado Egito (EGYPT_ONLY em js/civ.js): para nenhuma construção dele ter menos de 3 pesquisas (pedido do Gabriel, 28/12). Números no EGYPT_TECH
  wetleather: { name: 'Couro molhado', short: 'Couro molhado', at: 'siege', icon: 'armor', age: 4, time: 40, cost: { wood: 200, gold: 100 },
    desc: 'Abrigo de sapadores e Torre de assalto levam 30% menos dano de flechas e tiros.' },
  sledge: { name: 'Trenó em areia molhada', short: 'Trenó', at: 'masonry', icon: 'mortar', age: 3, time: 30, cost: { wood: 150, stone: 75 },
    desc: 'Consertar construções gasta 30% menos madeira.' },
  wedjat: { name: 'Amuleto wedjat', short: 'Wedjat', at: 'chapel', icon: 'herbs', age: 3, time: 30, cost: { food: 100, gold: 100 },
    desc: 'Sacerdotes sem com +15 de vida (os que já existem também).' },
  crochide: { name: 'Couro de crocodilo', short: 'Crocodilo', at: 'chapel', icon: 'armor', age: 4, time: 40, cost: { food: 200, gold: 150 },
    desc: 'Escudeiros de Sobek levam 1 de dano a menos.' },
  talus: { name: 'Talude de tijolo', short: 'Talude', at: 'citadel', icon: 'wall', age: 4, time: 45, cost: { wood: 200, stone: 300 },
    desc: 'A Fortaleza de fronteira ganha +20% de vida.' },
  desertwell: { name: 'Poço do deserto', short: 'Poço', at: 'outpost', icon: 'shaft', age: 3, time: 30, cost: { wood: 100, stone: 75 },
    desc: 'Postos avançados curam quem está perto e fora de combate.' },
  shelterwall: { name: 'Muro de abrigo', short: 'Muro', at: 'outpost', icon: 'stockade', age: 3, time: 30, cost: { wood: 100, stone: 100 },
    desc: 'Cada Posto avançado abriga 15 pessoas em vez de 10.' },
  baskets: { name: 'Cestos de carga', short: 'Cestos', at: 'mine', icon: 'wheelbarrow', age: 3, time: 30, cost: { wood: 150, gold: 50 },
    desc: 'Os aldeões carregam +3 de ouro e de pedra por viagem.' },
  logsled: { name: 'Trenó de toras', short: 'Toras', at: 'sawmill', icon: 'cart', age: 3, time: 30, cost: { food: 100, wood: 150 },
    desc: 'Os aldeões carregam +3 de madeira por viagem.' },
  sealedsilo: { name: 'Silo selado', short: 'Silo', at: 'mill', icon: 'millstone', age: 3, time: 30, cost: { wood: 200, gold: 75 },
    desc: 'Cada plantio das Fazendas dá +75 de comida (vale a partir do próximo).' },
  // Só do medieval (MEDIEVAL_ONLY em js/civ.js): para nenhuma construção dele ter menos de 3 pesquisas. Números no MEDIEVAL_TECH
  windlass: { name: 'Sarilhos', short: 'Sarilhos', at: 'siege', icon: 'counterweight', age: 4, time: 40, cost: { wood: 200, gold: 150 },
    desc: 'Catapulta e Bombarda recarregam 20% mais rápido.' },
  ironwheels: { name: 'Rodas ferradas', short: 'Rodas', at: 'siege', icon: 'cart', age: 3, time: 30, cost: { wood: 150, gold: 75 },
    desc: 'Aríete, Catapulta e Bombarda andam 20% mais rápido.' },
  vigil: { name: 'Vigília', short: 'Vigília', at: 'chapel', icon: 'herbs', age: 3, time: 30, cost: { food: 100, gold: 100 },
    desc: 'Monges curam de mais longe (2,5 → 4 casas).' },
  oath: { name: 'Juramento', short: 'Juramento', at: 'chapel', icon: 'armor', age: 4, time: 40, cost: { food: 200, gold: 150 },
    desc: 'Templários recuperam 2 de vida por segundo depois de 5 s sem apanhar.' },
  caltrops: { name: 'Estrepes', short: 'Estrepes', at: 'outpost', icon: 'stockade', age: 3, time: 30, cost: { wood: 100, stone: 75 },
    desc: 'Inimigos a até 4 casas do Posto avançado andam 30% mais devagar.' },
  hostel: { name: 'Hospedaria', short: 'Hospedaria', at: 'outpost', icon: 'drill', age: 3, time: 30, cost: { food: 100, wood: 100 },
    desc: 'O Posto avançado treina 30% mais rápido.' },
  hoist: { name: 'Guincho', short: 'Guincho', at: 'mine', icon: 'wheelbarrow', age: 3, time: 30, cost: { wood: 150, gold: 50 },
    desc: 'As Minas passam a receber o que os aldeões entregam.' },
  carpentry: { name: 'Carpintaria', short: 'Carpintaria', at: 'sawmill', icon: 'axe', age: 3, time: 30, cost: { food: 100, wood: 150 },
    desc: 'Casas e Fazendas (também o replantio) custam 20% menos madeira.' },
  bakery: { name: 'Padaria', short: 'Padaria', at: 'mill', icon: 'millstone', age: 3, time: 30, cost: { wood: 200, gold: 75 },
    desc: 'A Base treina Aldeões 20% mais rápido.' },
  ramparts: { name: 'Adarves', short: 'Adarves', at: 'citadel', icon: 'wall', age: 4, time: 45, cost: { wood: 200, stone: 300 },
    desc: 'A Cidadela atira 2 flechas a mais.' },
  warhorses: { name: 'Criação de guerra', short: 'Criação', at: 'stable', icon: 'horseshoe', age: 3, time: 35, cost: { food: 200, gold: 100 },
    desc: 'Cavaleiro, Arqueiro a cavalo e Lanceiro a cavalo com +20 de vida (os que já existem também).' },
  stonewalls: { name: 'Muralhas de pedra', short: 'Muralhas', at: 'base', icon: 'wall', age: 3, time: 40, cost: { wood: 150, stone: 100 },
    desc: 'Toda a paliçada e os portões de madeira viram pedra de uma vez, sem aldeões. Depois disso só se constrói muralha de pedra.' },
};

// Quais construções aparecem no menu do aldeão
// ---------------------------------------------------------------------
// Eras. Avança na Base (ela para de treinar enquanto isso).
// A Base muda de visual, nome, vida e flechas a cada era:
//   base.hp = vida máxima; rng/dmg/cd = flechas (sem rng: não atira)
// O terreno da Base é sempre 4x4; o desenho vai ocupando o lote.
// ---------------------------------------------------------------------
export const AGES = [
  { name: 'Era do Acampamento', short: 'Era I',   base: { name: 'Acampamento', hp: 800 } },
  { name: 'Era da Vila',        short: 'Era II',  cost: { food: 500 },                        time: 40,
    base: { name: 'Vila', hp: 1100, rng: 6, dmg: 4, cd: 1.8 }, unlocks: 'Guarda (escolta aldeões), Quartel, Campo de arqueiros, Ferreiro, Torre, Torre de vigia, Portões de madeira, Mina, Mercado, Moinho, Aprisco (domesticar ovelha e cabra), Serraria, Doca, Posto avançado e pesquisas de coleta' },
  { name: 'Era da Cidade',      short: 'Era III', cost: { food: 800, stone: 300, gold: 300 }, time: 65,
    base: { name: 'Cidade', hp: 1400, rng: 6, dmg: 5, cd: 1.5 }, unlocks: 'Espadachim, Besteiro, Estábulo/Cavaleiro e Arqueiro a cavalo, Transporte, Navio de fogo, Capela/Monge, Biblioteca, Oficina de cantaria, Oficina de cerco/Aríete, Muralha e Portões de pedra, Muralhas de pedra, Seteiras, Cercado (domesticar elefante, camelo e búfalo; Camelo de guerra e Carro de bois), novas pesquisas e nível 2 do Ferreiro' },
  { name: 'Era da Fortaleza',   short: 'Era IV',  cost: { food: 1200, wood: 500, stone: 500, gold: 500 }, time: 90,
    base: { name: 'Fortaleza', hp: 1800, rng: 7, dmg: 6, cd: 1.3 }, unlocks: 'Cidadela e Campeão, Templo e Sacerdote, Lanceiro a cavalo, Elefante de guerra, Catapulta, Catapulta naval, Balista, Mina e Pedreira profundas, novas pesquisas e nível 3 do Ferreiro' },
  { name: 'Era do Castelo',     short: 'Era V',   cost: { food: 2000, wood: 800, stone: 800, gold: 800 }, time: 115,
    base: { name: 'Castelo', hp: 2400, rng: 7, dmg: 8, cd: 1.1 }, unlocks: 'Bombarda, Arcabuzeiro, Cavaleiro real, Contrapeso, Elefante real, Navio-canhão, Nau de transporte e Devoção II' },
];
export const TECH_QUEUE_MAX = 3;   // pesquisas por prédio: 1 em andamento + 2 esperando (a fila paga ao entrar)
export const TECH_LEVEL_AGE = [2, 3, 4];   // nível 1 das pesquisas: Era II; nível 2: Era III; nível 3: Era IV

// Visão (névoa de guerra): quantas casas cada um enxerga
export const SIGHT = { tavern: 6, axeman: 6.5, slinger: 8, paveser: 8, greatsword: 6.5, blackknight: 7, transport: 7, fishboat: 7, galley: 8, fireship: 8, siegeship: 8, scout: 12, stonetower: 10, ram: 6, catapult: 7, bombard: 8, arquebus: 8, healer: 6, priest: 8, chapel: 6, villager: 6, soldier: 6.5, swordsman: 6.5, templar: 6.5, warden: 6.5, maceman: 6.5, confessor: 6, preacher: 6, royalarcher: 8.5, bugler: 6.5, runner: 7, climber: 6.5, priestess: 6, bearer: 6.5, reader: 6, crossbow: 8, archer: 8, skirmisher: 8, ambusher: 8, cleaver: 6.5, roper: 8, cavalry: 7, horsearcher: 8, lancer: 7, champion: 7, royalknight: 7, tameelephant: 5, warelephant: 7, tamecamel: 5, tamebuffalo: 5, tamesheep: 4, tamegoat: 4, tamebear: 5, tamelion: 5, tametiger: 5, tamepanther: 5, warbear: 7, warlion: 7, wartiger: 7, warpanther: 8, tamecroc: 5, tamehippo: 5, ex_raider: 6.5, ex_sneak: 6.5, ex_woodsman: 8, ex_brute: 6.5, ex_deserter: 6.5, ex_masked: 8, beasthouse: 6, warcamel: 7, oxcart: 6, corral: 6, citadel: 9, keep: 11, camp: 11, tower: 9.5, outpost: 8, default: 5 };

// Construções com mais de um desenho, em rodízio por time (`b.model`; só visual)
export const MODELS = { house: 3, farm: 3, store: 2, mill: 2 };
export const BUILD_MENU = ['house', 'farm', 'store', 'tower', 'barracks', 'stable', 'blacksmith'];
// Menu de construção em abas (no celular não cabe tudo numa linha)
export const BUILD_TABS = {
  eco: { label: 'Economia', items: ['house', 'farm', 'mill', 'fold', 'sawmill', 'dock', 'store', 'outpost', 'mine', 'market', 'library', 'deepmine', 'deepquarry', 'mon_abund', 'mon_guerra', 'mon_saber'] },
  def: { label: 'Defesa',   items: ['palisade', 'gate', 'widegate', 'wall', 'stonegate', 'widestonegate', 'tower', 'stonetower', 'watch'] },
  mil: { label: 'Militar',  items: ['barracks', 'archery', 'stable', 'blacksmith', 'tavern', 'masonry', 'chapel', 'temple', 'corral', 'beasthouse', 'siege', 'citadel'] },
};

// Frase da dica de cada construção do menu (o nome vem de BUILDINGS)
export const BUILD_TIPS = {
  house: '+5 de população.',
  farm: 'Comida sem fim, 1 fazendeiro por vez. Replanta sozinha por 60 de madeira.',
  dock: 'Em terra, com água grande (mar ou lago de 60+ casas) na frente de um lado, não só num canto. Treina Barcos de pesca, que levam comida dos cardumes, Galés, os navios de guerra, na Era III o Transporte e o Navio de fogo e na Era IV a Catapulta naval.',
  mill: 'As Fazendas coladas nele são colhidas mais rápido.',
  sawmill: 'Vai em cima de 4 árvores em quadrado, que passam a render o triplo de madeira.',
  store: 'Recebe recursos e faz as pesquisas de coleta.',
  outpost: 'Recebe recursos e treina Aldeão, longe da Base (mínimo 16 casas). Abriga 10 pessoas. Máximo 2.',
  mine: 'Vai em cima de uma jazida de ouro ou pedra: rende mais e coleta mais rápido.',
  library: 'Pesquisas que aceleram as outras pesquisas e o avanço de era, e melhoram o Mercado. Máximo 1.',
  market: 'Troca comida, madeira e pedra por ouro, e o contrário. Máximo 1.',
  deepmine: 'Ouro sem fim em qualquer lugar livre, em ritmo menor. Até 3 aldeões. Máximo 2.',
  deepquarry: 'Pedra sem fim em qualquer lugar livre, em ritmo menor. Até 3 aldeões. Máximo 2.',
  palisade: 'Muralha barata de madeira, em linha. Bloqueia todo mundo.',
  gate: 'Vai sobre a paliçada: abre para o seu time e fica fechado para o inimigo.',
  widegate: 'Três portões de madeira lado a lado, que abrem juntos.',
  wall: 'Muralha de pedra, em linha. Bloqueia todo mundo e resiste a tropa comum.',
  stonegate: 'Vai sobre a muralha de pedra: abre para o seu time e fica fechado para o inimigo.',
  widestonegate: 'Três portões de pedra lado a lado, que abrem juntos.',
  tower: 'Atira flechas sozinha no que o seu time vê. Com 3 pessoas dentro (Abrigar), atira 2 flechas.',
  stonetower: 'Tiro lento e pesado num alvo só: forte contra cavalaria e cerco. Com 3 pessoas dentro (Abrigar), atira também flechas comuns.',
  watch: 'Não ataca: enxerga longe e avisa quando um grupo inimigo chega perto.',
  barracks: 'Treina Lanceiro e Espadachim (corpo a corpo).',
  archery: 'Treina Arqueiro, Escaramuçador, Besteiro e Arcabuzeiro (tiro).',
  stable: 'Treina cavalaria: Cavaleiro, Arqueiro a cavalo e Lanceiro a cavalo.',
  tavern: 'Contrata grupos de mercenários com ouro: a cada era um grupo novo. Pesquisas próprias. Máximo 1.',
  blacksmith: 'Pesquisas de combate: ataque, flechas e armadura.',
  masonry: 'Melhora a vida de muralha, portões de pedra, Torre e Balista. Máximo 1.',
  chapel: 'Treina o Monge e o Templário, guarda até 2 relíquias e cura quem está perto e fora de combate. Perto dela (8 casas), converter uma unidade sua leva o dobro do tempo.',
  temple: 'Treina o Sacerdote, que converte inimigos para o seu time, e pesquisa Devoção, que protege o seu exército da conversão. Exige a Capela pronta.',
  fold: 'Guarda até 8 ovelhas ou cabras domesticadas. Elas rendem comida sem ocupar aldeão e, com 2 da mesma espécie, procriam até encher. Se ele cair, o rebanho fica solto.',
  beasthouse: 'Permite domar urso, leão, tigre e pantera, guarda até 2 da mesma espécie (outra só entra quando esvaziar) e treina a fera de guerra dela, no máximo 2 vivas de cada. Para domar: o aldeão deixa comida perto da fera e recua, 3 vezes, sem tropa por perto.',
  corral: 'Guarda até 5 animais domesticados e treina com eles, 1 por treino: camelo vira Camelo de guerra, búfalo vira Carro de bois e, na Era IV, elefante vira Elefante de guerra. Domestique com aldeões.',
  siege: 'Treina Aríete (Era III), Catapulta (IV) e Bombarda (V). Precisa de Ferreiro pronto.',
  mon_abund: 'Era V, só 1 Monumento por jogador. Coleta mais rápida e renda de recursos sem aldeões; 3 melhorias. Precisa da Cidadela pronta. Aparece no minimapa do inimigo desde a obra.',
  mon_guerra: 'Era V, só 1 Monumento por jogador. Tropas mais fortes e treino mais rápido; 3 melhorias. Precisa da Cidadela pronta. Aparece no minimapa do inimigo desde a obra.',
  mon_saber: 'Era V, só 1 Monumento por jogador. Visão maior, pesquisas rápidas e cura; 3 melhorias. Precisa da Cidadela pronta. Aparece no minimapa do inimigo desde a obra.',
  citadel: 'Treina as elites: Campeão (Era IV) e Cavaleiro real (Era V), até 5 vivas de cada. Atira e abriga 20 pessoas (até +4 flechas). Máximo 1. Precisa de Quartel e Estábulo prontos.',
};

// ---------------------------------------------------------------------
// Recursos do mapa
//   amount = quanto tem, gives = tipo de recurso, gatherTime = segundos
//   para coletar 1 unidade
// ---------------------------------------------------------------------
export const RESOURCES = {
  tree:  { name: 'Árvore',            amount: 100, gives: 'wood', gatherTime: 0.8 },
  gold:  { name: 'Jazida de ouro',      amount: 400, gives: 'gold', gatherTime: 1.2 },
  stone: { name: 'Jazida de pedra',     amount: 350, gives: 'stone', gatherTime: 1.0 },
  berry: { name: 'Arbusto de frutas', amount: 150, gives: 'food', gatherTime: 0.6 },
  fish:  { name: 'Cardume',           amount: 350, gives: 'food', gatherTime: 0.5 },
  carcass: { name: 'Carcaça',         amount: 100, gives: 'food', gatherTime: 0.4 },   // caça abatida (ver ANIMALS e js/fauna.js); amount vem do animal
};
// Galé: os três níveis (Galé de guerra e Galeaça são pesquisas da Doca e valem para as que já existem)
export const GALLEY = {
  techs: ['wargalley', 'galleass'],   // pesquisa que leva ao 2º e ao 3º nível
  tiers: [
    { name: 'Galé',           hp: 110, dmg: 8,  rng: 5, cd: 1.8, spd: 2.2 },
    { name: 'Galé de guerra', hp: 170, dmg: 11, rng: 6, cd: 1.8, spd: 2.3 },
    { name: 'Galeaça',        hp: 240, dmg: 15, rng: 7, cd: 1.8, spd: 2.3 },
  ],
  repair: 3, repairRange: 2.5, repairCalm: 8,   // conserto grátis: vida por s, casas até a Doca, s sem levar dano
};
// Navio de fogo (js/navio.js): mesma vida e dano por tiro da Galé do nível, mas bate quase 2x mais rápido e só de perto.
// Medido (32 lutas): 4 contra 4 Galés vence sempre, 4 contra 6 perde sempre. look = casas em que procura alvo sozinho (com o alcance de 2, só reagia encostado).
export const FIRE_SHIP = {
  techs: ['heavyfire'],
  tiers: [
    { name: 'Navio de fogo',        hp: 170, dmg: 11, rng: 2, cd: 1, spd: 2.6 },
    { name: 'Navio de fogo pesado', hp: 240, dmg: 15, rng: 2, cd: 1, spd: 2.6 },
  ],
  look: 5,
};
// Navio de cerco (js/navio.js). Alcance igual ao da Catapulta e da Bombarda de terra: com 9, no Litoral pequeno
// (Base a 8,5 casas da água) dava para derrubar a Base sem desembarcar ninguém.
export const SIEGE_SHIP = {
  techs: ['cannonship'],
  tiers: [
    { name: 'Catapulta naval', hp: 150, dmg: 10, vsBuilding: 90,  rng: 7, cd: 4.5, spd: 1.5 },
    { name: 'Navio-canhão',    hp: 220, dmg: 14, vsBuilding: 150, rng: 8, cd: 5,   spd: 1.6 },
  ],
};
// Transporte: cap = lugares (máquina de cerco ocupa `siegeRoom`, o resto 1)
export const TRANSPORT = {
  techs: ['transport2', 'transport3'],
  tiers: [
    { name: 'Transporte',        hp: 140, dmg: 0, rng: 0, cd: 1, spd: 2.0, cap: 10 },
    { name: 'Transporte grande', hp: 220, dmg: 0, rng: 0, cd: 1, spd: 2.1, cap: 20 },
    { name: 'Nau de transporte', hp: 320, dmg: 0, rng: 0, cd: 1, spd: 2.2, cap: 30 },
  ],
  siegeRoom: 3, reach: 2.7, wait: 40, every: 0.15,   // reach = casas para subir a bordo; wait = s esperando quem falta; every = s por unidade embarcando ou descendo
};
const beastShip = t => ({ techs: [], tiers: [{ name: UNITS[t].name, hp: UNITS[t].hp, dmg: UNITS[t].dmg, rng: UNITS[t].rng, cd: UNITS[t].cd, spd: UNITS[t].spd }] });
export const SHIPS = { galley: GALLEY, fireship: FIRE_SHIP, siegeship: SIEGE_SHIP, transport: TRANSPORT, tamecroc: beastShip('tamecroc'), tamehippo: beastShip('tamehippo') };
// Pesca: só em água grande (mar: ligada à borda do mapa, ≥ minSea casas; lago ou rio fechado: ≥ minLake). Cardume finito que
// nasce a shoreMin–shoreMax casas da margem e rebrota em outro lugar depois de um tempo sorteado (regrow).
export const FISH = { minSea: 20, minLake: 60, perFish: 45, capPer48: 8, shoreMin: 2, shoreMax: 7, regrow: [60, 180], regrowNursery: [40, 120], bigAmount: 450, carry: 20,
  work: [0.5, 0.4], carryHull: 30, sail: 1.2 };   // work = s por peixe (sem/com Redes); carryHull = carga com Casco largo; sail = ×velocidade com Velas
export const CARRY_CAPACITY = 10;   // quanto o aldeão carrega antes de entregar (Carrinho de mão: +5)
export const WHEELBARROW = { carry: 5, speed: 1.1 };
export const GATHER_TECH = { wood: [['axe', 1.15], ['bowsaw', 1.15]], gold: [['mining', 1.15], ['shaft', 1.15]], stone: [['mining', 1.15], ['shaft', 1.15]] };   // pesquisas e quanto aceleram
export const TECH_B = { drill: 1.25, horseshoe: 1.15, herbs: 1.5 };
// Moinho: velocidade de coleta das Fazendas coladas, por nível (Moinho, Mó de pedra, Moinho de vento)
export const MILL = { speed: [1.15, 1.30, 1.40] };
export const EGYPT_TECH = { wetleather: 0.3, sledge: 0.3, wedjat: 15, crochide: 1, talus: 0.2, desertwell: { r: 4, hp: 1, calm: 5 }, shelterwall: 5, carry: 3, sealedsilo: 75, flood: 150, wheels: 1.25, chariots: ['cavalry', 'horsearcher', 'blackknight'] };
// Pesquisas próprias do medieval (números provisórios)
export const MEDIEVAL_TECH = { windlass: 0.8, ironwheels: 1.2, vigil: 4, oath: { hp: 2, calm: 5 }, caltrops: { r: 4, spd: 0.7 }, hostel: 1.3, carpentry: 0.8, bakery: 1.2, ramparts: 2, warhorses: { hp: 20, types: ['cavalry', 'horsearcher', 'lancer'] } };
export const PLOW_FOOD = 100;   // Arado; a Rotação de culturas soma mais o mesmo
// Tropas que evoluem por pesquisa (no prédio que as treina): cada pesquisa de `techs` leva ao nível seguinte de `tiers`, para as que já
// existem também. O tipo interno e o preço não mudam. Só o que muda aqui; o resto (bônus, recarga, velocidade) continua em UNITS.
// O nível 0 tem que ser igual a UNITS. Os ids longspear, longbow e barding são de antes da evolução (saves antigos).
const tier = (name, plural, short, hp, dmg, rng) => ({ name, plural, short, hp, dmg, rng });
export const TROOPS = {
  soldier:   { techs: ['longspear', 'halberd'], tiers: [tier('Lanceiro', 'Lanceiros', '', 70, 6, 1), tier('Piqueiro', 'Piqueiros', '', 85, 6, 1), tier('Alabardeiro', 'Alabardeiros', '', 100, 7, 1)] },
  archer:    { techs: ['veteran', 'longbow'], tiers: [tier('Arqueiro', 'Arqueiros', '', 35, 6, 5), tier('Arqueiro veterano', 'Arqueiros veteranos', 'Veterano', 45, 6, 5), tier('Arqueiro longo', 'Arqueiros longos', 'Arq. longo', 45, 6, 6)] },
  swordsman: { techs: ['heavysword'], tiers: [tier('Espadachim', 'Espadachins', '', 80, 8, 1), tier('Espadachim pesado', 'Espadachins pesados', 'Esp. pesado', 100, 10, 1)] },
  crossbow:  { techs: ['heavycrossbow'], tiers: [tier('Besteiro', 'Besteiros', '', 45, 11, 5), tier('Besteiro pesado', 'Besteiros pesados', 'Best. pesado', 60, 14, 5)] },
  cavalry:   { techs: ['barding'], tiers: [tier('Cavaleiro', 'Cavaleiros', '', 90, 7, 1), tier('Cavaleiro pesado', 'Cavaleiros pesados', 'Cav. pesado', 125, 8, 1)] },
  warelephant: { techs: ['elearmor', 'tusks'], tiers: [tier('Elefante de guerra', 'Elefantes de guerra', 'Elef. guerra', 340, 14, 1), tier('Elefante encouraçado', 'Elefantes encouraçados', 'Encouraçado', 425, 14, 1), tier('Elefante real', 'Elefantes reais', 'Elef. real', 425, 18, 1)] },
};
// Mina/Pedreira profunda: 1 de ouro/pedra a cada 1,8 s por aldeão (metade da jazida), até 3 aldeões
export const DEEP_MINE = { gatherTime: 1.8, workers: 3 };
// Mercado: lote de 100. Vender rende "sell" de ouro (começa 70, cai 4 por venda, mínimo 25);
// comprar custa "buy" de ouro (começa 100, sobe 4 por compra, máximo 250).
// Os preços voltam ao normal aos poucos (1 ponto a cada "recover" segundos). Por time.
export const MARKET = { lot: 100, sell: 70, buy: 100, step: 4, minSell: 25, maxBuy: 250, recover: 6 };
// Mina na jazida: a jazida rende +50% (só uma vez) e quem é do time da mina tira 25% mais rápido;
// Galerias (Era III) e Veio rico (Era IV): +25% do que resta (uma vez por nível e jazida) e velocidade 40% / 55%
export const MINE = { amount: 1.5, speed: [1.25, 1.40, 1.55], more: 1.25 };
// Serraria: as 4 árvores sob ela passam de 100 para 300 (uma vez); pesquisas: +25% do que resta e velocidade de corte por nível
// Torre de vigia: visão por nível (base, Atalaia alta, Luneta); aviso a cada `cooldown` s por torre; sem o Sino de alarme só avisa com
// `group` ou mais inimigos (o Explorador não conta); com o Sino, qualquer um (Explorador também).
// Posto avançado: mínimo de casas até a SUA Base (borda a borda); a Estacada (Era III) dá vida e flecha fraca
// Biblioteca: corte no tempo das pesquisas e do avanço de era por nível (Copistas I, II); Letras de câmbio: teto do preço do Mercado
export const LIBRARY = { cut: [0, 0.15, 0.30], exchange: { sell: 80, buy: 90 } };
// Abrigos (js/abrigo.js): cap = lugares; a cada `per` pessoas dentro, 1 flecha a mais, até `max` (só onde a construção já atira)
// order: só entra quem você mandar (Recuar e Perigo passou não mexem). A flecha a mais da Balista é a da Torre, no ritmo da Torre
export const SHELTER = { keep: { cap: 15, per: 5, max: 3 }, camp: { cap: 15, per: 5, max: 3 }, outpost: { cap: 10, per: 5, max: 2 }, citadel: { cap: 20, per: 5, max: 4 },
  tower: { cap: 3, per: 3, max: 1, order: true }, stonetower: { cap: 3, per: 3, max: 1, order: true } };
// Aldeão atacado (js/fuga.js), em casas e segundos: mates = colegas que fogem junto; near = inimigo que ainda conta como perigo; work = o mesmo, em volta do trabalho;
// close = perto assim, corre de novo; beside = já está ao lado do abrigo; run = quanto corre sem abrigo; calm = sem perigo, volta; brave = depois de uma ordem sua, não foge
export const FLEE = { mates: 3, near: 7, work: 5, close: 4, beside: 3, run: 9, calm: 6, brave: 10, every: 0.5 };
// Revolução (js/fuga.js), pesquisa da Base: aldeão a até `near` casas de uma construção sua (muralha e portão não contam) bate `dmg` a mais em
// tropa e bicho e leva `cut` a menos de dano (não soma com o Guarda). Botão Defender: procura inimigo a até `look` casas. `near` tem de
// ficar abaixo de BASE_GAP: senão um Depósito na porta do inimigo daria o bônus para atacar a Base dele
export const REVOLT = { near: 6, dmg: 1, cut: 0.3, look: 8 };
export const OUTPOST = { minOwnBase: 16, hp: 1.4, arrow: { rng: 6, dmg: 3, cd: 1.6 } };
export const WATCH = { sight: [14, 16, 18], cooldown: 20, group: 2, every: 0.5 };
export const SAW = { amount: 3, speed: [1, 1.15, 1.30], more: 1.25 };

// Textos
// Profissões do aldeão (uma por vez; sem nenhuma = Coletor). `flag` = campo ligado na unidade. A IA também usa `hunter`.
export const JOBS = {
  gatherer: { name: 'Coletor', many: 'Coletores', icon: 'gatherer', flag: null, sub: 'padrão', desc: 'trabalha quando você manda' },
  builder:  { name: 'Construtor', many: 'Construtores', icon: 'builder', flag: 'builder', sub: 'obra sozinho', desc: 'constrói e conserta sozinho por perto' },
  hunter:   { name: 'Caçador', many: 'Caçadores', icon: 'hunter', flag: 'hunter', sub: 'caça sozinho', desc: 'caça sozinho, só os bichos que não revidam' },
  tamer:    { name: 'Domesticador', many: 'Domesticadores', icon: 'tamer', flag: 'tamer', sub: 'quando chamar', desc: 'vai quando você toca num elefante e manda Domesticar' },
};
export const RESOURCE_NAMES = { food: 'comida', wood: 'madeira', gold: 'ouro', stone: 'pedra' };
export const STATE_NAMES = { idle: 'Parado', move: 'Andando', gather: 'Coletando', build: 'Construindo', attack: 'Atacando', heal: 'Curando', convert: 'Convertendo', tame: 'Domesticando', enter: 'Indo ser guardado', shelter: 'Indo se abrigar', ride: 'Indo entrar no aríete' };

// ---------------------------------------------------------------------
// CAÇA (js/fauna.js): animais do mapa, lista própria G.fauna (kind 'a', team 2)
//   cat: peaceful (só foge) | reactive (parado; revida se atacado ou se um da espécie apanha) | aggressive (ataca primeiro)
//   spd = andando; run = correndo (fuga ou perseguição); aggro = raio em que ataca primeiro; food = carne da carcaça
//   need = aldeões sugeridos para caçar sem perder gente; group = tamanho do grupo ao nascer (groupSmall no mapa de 48, que no Justo tem duas matilhas); per48 = quantos por 48x48 (Normal)
//   Números de partida: calibrar com o simulador a cada fase.
// ---------------------------------------------------------------------
export const ANIMALS = {
  deer: { name: 'Veado', cat: 'peaceful', hp: 28, spd: 0.9, run: 2.4, dmg: 0, rng: 1, cd: 1, food: 100, group: [2, 3], sight: 4, need: 1, barH: 40 },
  boar: { name: 'Javali', cat: 'reactive', hp: 50, spd: 0.8, run: 1.9, dmg: 6, rng: 1, cd: 1.4, food: 150, group: [1, 1], sight: 3, need: 3, leash: 10 },
  wolf: { name: 'Lobo', cat: 'aggressive', hp: 40, spd: 1.0, run: 2.1, dmg: 5, rng: 1, cd: 1.0, food: 60, group: [3, 5], groupSmall: [2, 3], sight: 6, aggro: 6, leash: 14, need: 4, flee: 0.25 },
  rabbit: { name: 'Coelho', cat: 'peaceful', hp: 5, spd: 0.9, run: 2.6, dmg: 0, rng: 1, cd: 1, food: 20, group: [2, 3], sight: 4, need: 1, barH: 18 },
  gazelle: { name: 'Gazela', cat: 'peaceful', hp: 20, spd: 1.0, run: 3.0, dmg: 0, rng: 1, cd: 1, food: 80, group: [4, 6], groupSmall: [3, 4], sight: 4, need: 1, herd: true, barH: 37 },
  moose: { name: 'Alce', cat: 'reactive', hp: 90, spd: 0.8, run: 1.8, dmg: 9, rng: 1, cd: 1.6, food: 220, group: [1, 1], sight: 3, need: 5, leash: 10, barH: 52 },
  camel: { name: 'Camelo selvagem', cat: 'reactive', hp: 80, spd: 0.8, run: 1.6, dmg: 7, rng: 1, cd: 1.6, food: 200, group: [2, 3], groupSmall: [1, 2], sight: 3, need: 5, leash: 10, barH: 47, tame: { time: 30, rounds: 2, food: 40, unit: 'tamecamel', age: 3 } },
  buffalo: { name: 'Búfalo', cat: 'reactive', hp: 120, spd: 0.7, run: 1.7, dmg: 10, rng: 1, cd: 1.8, food: 160, group: [5, 8], groupSmall: [3, 4], sight: 3, need: 99, squad: 10, leash: 10, herd: true, barH: 38, tame: { time: 30, rounds: 2, food: 40, unit: 'tamebuffalo', age: 3, noAi: true } },   // bateu em um, vem a manada
  bear: { name: 'Urso', cat: 'reactive', hp: 160, spd: 0.8, run: 1.8, dmg: 14, rng: 1, cd: 1.5, food: 250, group: [1, 1], sight: 3, need: 7, leash: 10, wood: true, barH: 37, tame: { beast: true, time: 30, rounds: 3, food: 40, unit: 'tamebear', age: 4 } },
  lion: { name: 'Leão', cat: 'aggressive', hp: 110, spd: 0.9, run: 2.4, dmg: 12, rng: 1, cd: 1.2, food: 200, group: [1, 2], groupSmall: [1, 1], sight: 6, aggro: 6, leash: 14, need: 7, barH: 35, tame: { beast: true, time: 30, rounds: 3, food: 40, unit: 'tamelion', age: 4 } },
  // `squad` = só com tropa desse tamanho (o grupo todo revida). Tocaia (`stalk`): parado ou andando devagar, só aparece a `stalk` casas de alguém; antes disso, o rugido avisa
  tiger: { name: 'Tigre', cat: 'aggressive', hp: 90, spd: 0.8, run: 2.6, dmg: 13, rng: 1, cd: 1.0, food: 180, group: [1, 1], sight: 6, aggro: 4, stalk: 4, leash: 14, need: 7, wood: true, barH: 32, tame: { beast: true, time: 30, rounds: 3, food: 40, unit: 'tametiger', age: 4 } },
  panther: { name: 'Pantera', cat: 'aggressive', hp: 90, spd: 0.8, run: 2.6, dmg: 13, rng: 1, cd: 1.0, food: 180, group: [1, 1], sight: 6, aggro: 4, stalk: 4, leash: 14, need: 7, wood: true, barH: 30, fem: true, tame: { beast: true, time: 30, rounds: 3, food: 40, unit: 'tamepanther', age: 4 } },
  elephant: { name: 'Elefante', cat: 'reactive', hp: 300, spd: 0.6, run: 1.5, dmg: 18, rng: 1, cd: 2.0, food: 300, group: [2, 2], sight: 3, need: 99, squad: 10, leash: 10, herd: true, once: true, barH: 54, tame: { time: 60, rounds: 3, food: 50, unit: 'tameelephant', age: 3 } },   // quantos e como voltam: FAUNA.near
  // Rebanho (WILDLIFE.flock): um por lado, na mesma terra da Base; quem falta volta a nascer perto do rebanho. `top` = no alto do platô, se o mapa tiver
  sheep: { name: 'Ovelha', cat: 'peaceful', hp: 22, spd: 0.7, run: 1.7, dmg: 0, rng: 1, cd: 1, food: 60, group: [4, 5], groupSmall: [3, 4], sight: 4, need: 1, herd: true, flock: true, barH: 25, fem: true, tame: { time: 16, rounds: 2, food: 10, unit: 'tamesheep', age: 2, away: 5 } },
  goat: { name: 'Cabra', cat: 'peaceful', hp: 24, spd: 0.8, run: 2.2, dmg: 0, rng: 1, cd: 1, food: 50, group: [4, 5], groupSmall: [3, 4], sight: 4, need: 1, herd: true, flock: true, top: true, barH: 32, fem: true, tame: { time: 16, rounds: 2, food: 10, unit: 'tamegoat', age: 2, away: 5 } },
  // `swim` = vive na água doce (WATER em fauna.js): nada em `run`, em terra só vai a 1 casa da margem e devagar (`land` = parte da velocidade)
  crocodile: { name: 'Crocodilo', cat: 'aggressive', hp: 130, spd: 0.7, run: 2.2, land: 0.6, dmg: 16, rng: 1, cd: 2.0, food: 250, group: [1, 1], sight: 6, aggro: 3, stalk: 3, growl: 7, growlEvery: 120, leash: 7, need: 7, swim: true, barH: 22,
               tame: { beast: true, time: 30, rounds: 3, food: 90, gold: 40, unit: 'tamecroc', age: 4 } },
  zebra: { name: 'Zebra', cat: 'peaceful', hp: 32, spd: 1.0, run: 2.8, dmg: 0, rng: 1, cd: 1, food: 120, group: [4, 6], groupSmall: [3, 4], sight: 4, need: 1, herd: true, barH: 40, fem: true },
  // vive na água como o crocodilo, mas aparece (sem tocaia)
  hippo: { name: 'Hipopótamo', cat: 'aggressive', hp: 220, spd: 0.6, run: 1.8, land: 0.7, dmg: 18, rng: 1, cd: 2.0, food: 320, group: [1, 1], sight: 5, aggro: 3, leash: 6, need: 8, swim: true, barH: 34,
           tame: { beast: true, time: 30, rounds: 3, food: 90, gold: 40, unit: 'tamehippo', age: 4, max: 1, plants: true } },
  // um só no mapa do Nilo (`single`), sem doma
  crocalpha: { name: 'Crocodilo alfa', cat: 'aggressive', hp: 260, spd: 0.7, run: 2.2, land: 0.6, dmg: 24, rng: 1, cd: 2.0, food: 400, group: [1, 1], sight: 6, aggro: 3, stalk: 3, growl: 7, growlEvery: 120, leash: 7, need: 10, swim: true, single: true, barH: 28 },
  piglet: { name: 'Javali jovem', cat: 'peaceful', hp: 18, spd: 0.9, run: 1.9, dmg: 0, rng: 1, cd: 1, food: 70, group: [2, 3], groupSmall: [2, 2], sight: 4, need: 3, mother: 'boar', once: true, barH: 20 },   // nasce com a mãe; se apanha, ela vem
};
// Quais bichos cada tipo de mapa tem: grupos por 48x48 no Normal. `base` = o grupo pacífico que nasce perto de cada Base.
// Carne média por mapa no 48, sem rebanho, elefante e crocodilo: Lagos e Planície ~3200, os outros 2200 a 2500. Mapa sem linha própria (os de Mar) usa a de Lagos.
// `near` = o bicho garantido dos dois lados em todo mapa (quantidade própria em FAUNA.near). Valor 0,5 = raro (só do 96 para cima no Justo).
const WOODS = { base: 'deer', near: 'elephant', flock: 'sheep', crocodile: 1, rabbit: 2, deer: 2, boar: 1, piglet: 1, moose: 1, wolf: 1, bear: 1, panther: 0.5 };
export const WILDLIFE = {
  nile: { base: 'zebra', near: 'elephant', flock: 'goat', rabbit: 1, zebra: 2, gazelle: 1, hippo: 1, crocodile: 2, crocalpha: 1, lion: 1 },
  lakes: WOODS,
  river: { base: 'deer', near: 'elephant', flock: 'sheep', crocodile: 2, rabbit: 2, deer: 2, piglet: 1, bear: 1, moose: 0.5, tiger: 1, wolf: 0.5 },
  plains: { base: 'deer', near: 'elephant', flock: 'sheep', rabbit: 2, deer: 1, gazelle: 2, buffalo: 1, boar: 0.5, lion: 1, wolf: 0.5 },
  desert: { base: 'gazelle', near: 'elephant', flock: 'goat', rabbit: 1, gazelle: 2, camel: 2, lion: 1 },
  forest: { base: 'deer', near: 'elephant', flock: 'sheep', rabbit: 2, deer: 2, boar: 2, piglet: 1, moose: 1, wolf: 2, bear: 1, panther: 0.5 },
  hills: { base: 'deer', near: 'elephant', flock: 'goat', rabbit: 2, deer: 2, piglet: 1, bear: 1, wolf: 1, panther: 0.5 },
};
export const FAUNA = {
  amount: { off: 0, few: 0.5, normal: 1, many: 1.6 },   // Nova partida: multiplica WILDLIFE
  minBaseDist: 22,       // casas até uma Base (borda a borda): fauna nunca nasce mais perto
  predatorKeepOut: 10,   // casas de qualquer prédio: predador não entra
  scare: 3.5, scareAgain: 2, fleeMin: 5, fleeMax: 8, fleeLimit: 3, tired: 8, calm: 12, wounded: 0.7, woundedSpd: 0.55,   // pacífico: foge a `scare` casas; descansa depois de `fleeLimit` fugas
  carry: 2,              // carga de carne = 2x a do aldeão (como o caçador de Age)
  rot: 120,              // carcaça sem coletor estraga em 120 s (volta a zero se alguém coletar)
  herd: 8,               // raio em que um da espécie reativa socorre o que apanha
  respawn: [90, 240], respawnMax: 1.0,   // pacífico/reativo repõe devagar (predador nunca)
  minLake: 60,           // crocodilo: tamanho mínimo do lago ou rio, em casas
  growl: 9, growlEvery: 45,   // fera de tocaia: ruge quando algo seu chega a 9 casas (de novo, só depois de 45 s)
  near: { 48: { groups: 2, size: 2, back: 360 }, 96: { groups: 4, size: 2, back: 240 }, 192: { groups: 6, size: 3, back: 120 } },   // elefantes: metade dos grupos por lado; volta 1 a cada `back` s, alternando o lado, até o total do começo
  hunterRange: 16,       // Caçador procura presa até aqui
  perigo: 20,            // s entre avisos de perigo
};

// Guarda (js/guarda.js), em casas: near = até onde conta como perto de um aldeão; close = colado (cobre o aldeão); look = até
// onde procura inimigo; leash = até onde persegue; pass = até onde procura outro aldeão quando o dele morre.
// Perto: `dmg` a mais no golpe e `cut` a menos no dano que leva. cover = corte no dano do aldeão coberto
export const WARD = { near: 6, close: 2.5, look: 6, leash: 8, pass: 10, dmg: 3, cut: 0.25, cover: 0.5 };

// Relíquias (js/reliquias.js e js/escolta.js): baús guardados por animais (comuns) ou bandidos (raros).
// Distâncias em casas, tempos em segundos. `list` = as dez relíquias; o bônus vale para o time enquanto ela estiver numa Capela.
// Aldeias neutras (aldeias.js). `count` = quantas por lado de mapa; alcances em casas, medidos da beira da aldeia
// Baús de relíquia e aldeias em relação às Bases (pedido do Gabriel, 26/12). Nunca afrouxa: o par que não couber sai.
export const SITES = {
  span: 0.25,   // centro a pelo menos esta fração da distância entre as duas Bases, das duas
  clear: 8,     // casas livres, no mínimo, entre cada Base e a área onde não se constrói
  even: 0.25,   // terreno Livre: diferença máxima entre os dois lados
};

export const VILLAGE = {
  size: 4, hp: 1500, age: 2, cost: { food: 200 }, gift: 2, cap: 5, queue: 5, sight: 7,
  count: { 48: 2, 96: 2, 192: 4 }, noBuild: 5, near: 3,
  take: { radius: 6, foes: 5, time: 30 },
  types: {
    mata: { name: 'Aldeia da mata', troop: 'ambusher' },
    serra: { name: 'Aldeia da serra', troop: 'cleaver' },
    estepe: { name: 'Aldeia da estepe', troop: 'roper' },
  },
};

export const RELICS = {
  count: { 48: { common: 4, commonRelics: 2, rare: 2, rareRelics: 1 }, 96: { common: 4, commonRelics: 2, rare: 4, rareRelics: 3 }, 192: { common: 6, commonRelics: 4, rare: 4, rareRelics: 3 } },
  isles: { common: 2, commonRelics: 2, rare: 0, rareRelics: 0 },   // Ilhas: um baú na ilha de cada Base
  gift: { common: 300, rare: 800 },   // baú sem relíquia: ouro ou comida
  techChance: 0.4, techMax: { common: 2, rare: 3 },   // dos sem relíquia, os que trazem um nível de Forja, Flechas ou Cota (até o nível)
  perChapel: 2, openTime: 3, slow: 0.8,   // Monge com a relíquia anda a 80%
  aggro: 5, leash: 11, rest: 0.05,        // guardião: vê a, persegue até, recupera por segundo longe da luta
  hold: 7.5, noBuild: 6,                  // Monge espera a esta distância do baú guardado; ninguém constrói mais perto que `noBuild`
  escort: { max: 12, wait: 15, look: 6, far: 10, stay: 60, cover: 0.5 },   // `cover`: com um da escolta colado, o Monge leva metade do dano
  ward: { radius: 8, cut: 0.25 },         // Templário perto de uma Capela sua com relíquia leva 25% menos dano
  advice: { common: 5, rare: 11 },
  dens: { wolf: 6, boar: 5, bear: 2, lion: 3, tiger: 3, panther: 3 },
  bandits: { raider: 5, sneak: 5, woodsman: 4, brute: 3, deserter: 4, masked: 3 },   // dois tipos em cada acampamento
  list: {
    wheat: { name: 'Espiga dourada', text: 'comida 8% mais rápido', gFood: 0.08 },
    axe: { name: 'Machado antigo', text: 'madeira 8% mais rápido', gWood: 0.08 },
    chalice: { name: 'Cálice', text: 'Monge e Capela curam 25% mais', heal: 0.25 },
    map: { name: 'Mapa antigo', text: 'visão 10% maior', sight: 0.1 },
    hammer: { name: 'Martelo do mestre', text: 'obra e conserto 15% mais rápidos', build: 0.15 },
    sword: { name: 'Espada', text: 'tropas causam 5% mais dano', dmg: 0.05, rare: true },
    shield: { name: 'Escudo', text: 'prédios sofrem 10% menos dano', cover: 0.1, rare: true },
    crown: { name: 'Coroa', text: 'pesquisas 10% mais rápidas', study: 0.1, rare: true },
    banner: { name: 'Estandarte', text: 'treino 10% mais rápido', train: 0.1, rare: true },
    scales: { name: 'Balança', text: 'ouro e pedra 8% mais rápido', gGold: 0.08, gStone: 0.08, rare: true },
  },
};
// Bandidos: guardiões dos baús raros. Fora de ANIMALS: não são caça.
export const OUTLAWS = {
  raider: { name: 'Salteador', hp: 75, spd: 0.8, run: 1.7, dmg: 8, rng: 1, cd: 1.2, melee: true, barH: 33 },
  sneak: { name: 'Gatuno', hp: 50, spd: 0.9, run: 2.1, dmg: 7, rng: 1, cd: 0.9, melee: true, barH: 33 },
  woodsman: { name: 'Mateiro', hp: 45, spd: 0.8, run: 1.6, dmg: 7, rng: 5, cd: 1.7, barH: 33 },
  brute: { name: 'Brutamontes', hp: 160, spd: 0.7, run: 1.4, dmg: 15, rng: 1, cd: 1.8, melee: true, barH: 42 },
  deserter: { name: 'Desertor', hp: 95, spd: 0.8, run: 1.5, dmg: 9, rng: 1, cd: 1.2, melee: true, barH: 33 },
  masked: { name: 'Mascarado', hp: 50, spd: 0.8, run: 1.6, dmg: 12, rng: 5, cd: 2.4, barH: 33 },
};

// Rendição (js/rendicao.js): chance = bandos que se rendem; left = fração do bando ainda viva; odds = soldados por bandido
// a até radius casas; wait = s para decidir; leave = s andando antes de sumir; aiDelay = s que a IA leva para decidir
export const YIELD = { chance: 0.5, left: 1 / 3, odds: 2, radius: 8, wait: 90, leave: 4, aiDelay: 1.5 };
// Bandido recrutado: os mesmos números do guardião, andando na velocidade de corrida dele. Não se treina, e `outlaw` o deixa
// fora das pesquisas do Ferreiro
for (const [t, { run, ...o }] of Object.entries(OUTLAWS)) {
  UNITS['ex_' + t] = { ...o, spd: run, cost: { gold: t === 'brute' ? 120 : 40 }, time: 0, outlaw: t, strong: 'Bandido recrutado: não recebe melhorias do Ferreiro' };
}

// Mercenários (js/mercenarios.js). groups: era → [tipo, quantos num grupo de 10] (o de 5 leva 3 + 2). price: ouro por 5 e por 10.
// wait: s desde a Taverna pronta ou o último contrato; arrive: s até o grupo sair (Era II demora mais). limit: grupos vivos por
// tamanho do mapa. veteran: vida e dano por nível das pesquisas. quick: espera com o Contrato rápido
export const MERC = {
  groups: { 2: [['axeman', 6], ['slinger', 4]], 3: [['axeman', 6], ['paveser', 4]], 4: [['paveser', 6], ['greatsword', 4]], 5: [['greatsword', 6], ['blackknight', 4]] },
  price: { 2: { 5: 400, 10: 800 }, 3: { 5: 600, 10: 1200 }, 4: { 5: 800, 10: 1600 }, 5: { 5: 1000, 10: 2000 } },
  wait: { 5: 180, 10: 360 }, arrive: { 2: 25, 3: 10, 4: 10, 5: 10 }, limit: { 48: 2, 96: 3, 192: 5 },
  veteran: [1, 1.15, 1.3], quick: 2 / 3,
};

// Atalho: definição de qualquer unidade, construção, animal ou bandido pelo tipo
export const DEF = { ...UNITS, ...BUILDINGS, ...ANIMALS, ...OUTLAWS };
