// =====================================================================
// CONFIGURAÇÃO E BALANCEAMENTO
// Quase todos os números do jogo ficam aqui. Quer um soldado mais forte,
// uma casa mais barata ou ataques mais cedo? Mude aqui e teste.
// =====================================================================

export const MAP_SIZE = 48;            // o mapa tem MAP_SIZE x MAP_SIZE casas
export const TILE_W = 64;              // largura de uma casa isométrica (px)
export const TILE_H = 32;              // altura de uma casa isométrica (px)

export const TEAM_COLORS = ['#2f6fd6', '#c8372d'];       // 0 = jogador, 1 = inimigo
export const TEAM_COLORS_DARK = ['#1d4b9a', '#86241b'];

export const START_RESOURCES = { food: 200, wood: 200, gold: 100 };
export const MAX_POP = 50;

// Raio (em casas) em que o aldeão procura outro recurso do mesmo tipo
// quando o que ele estava coletando acaba.
export const RESOURCE_SEARCH_RADIUS = 10;

// ---------------------------------------------------------------------
// Dificuldade do inimigo
//   gatherBonus      = multiplicador do que os aldeões dele coletam
//                      (no Difícil ele "trapaceia" um pouco; no Fácil é mais lento)
//   maxVillagers     = quantos aldeões ele treina no máximo
//   barracksAt       = com quantos aldeões ele constrói o quartel
//   armyAt           = com quantos aldeões ele começa a treinar exército
//   firstAttackAt    = antes disso (segundos) ele não ataca
//   firstAttackSize  = tamanho mínimo do exército no 1º ataque
//   attackGrowth     = quanto o exército mínimo cresce a cada ataque
//   courage          = só ataca se o exército dele for X vezes o seu
//                      (1.5 = precisa ser 50% maior; 1.0 = basta empatar)
//   secondBarracksAt = com quantos aldeões constrói um 2º quartel
// ---------------------------------------------------------------------
export const DIFFICULTY = {
  easy:   { name: 'Fácil',   gatherBonus: 0.75, maxVillagers: 10, barracksAt: 6, armyAt: 7, firstAttackAt: 420, firstAttackSize: 4, attackGrowth: 2, courage: 1.0, secondBarracksAt: 99, maxArmy: 6 },
  normal: { name: 'Normal',  gatherBonus: 1.0,  maxVillagers: 16, barracksAt: 5, armyAt: 6, firstAttackAt: 300, firstAttackSize: 6, attackGrowth: 3, courage: 1.2, secondBarracksAt: 99, maxArmy: 10 },
  hard:   { name: 'Difícil', gatherBonus: 1.25, maxVillagers: 22, barracksAt: 5, armyAt: 6, firstAttackAt: 240, firstAttackSize: 7, attackGrowth: 3, courage: 1.0, secondBarracksAt: 14, maxArmy: 30 },
};

// ---------------------------------------------------------------------
// Unidades
//   hp = vida, spd = velocidade (casas/seg), dmg = dano, rng = alcance,
//   cd = tempo entre ataques (seg), cost = custo, time = tempo de treino
// ---------------------------------------------------------------------
export const UNITS = {
  villager: { name: 'Aldeão',   hp: 25, spd: 1.6,  dmg: 3, rng: 1, cd: 1.2, cost: { food: 50 },            time: 10 },
  soldier:  { name: 'Soldado',  hp: 70, spd: 1.45, dmg: 8, rng: 1, cd: 1.0, cost: { food: 60, gold: 20 },  time: 14 },
  archer:   { name: 'Arqueiro', hp: 35, spd: 1.5,  dmg: 6, rng: 5, cd: 1.6, cost: { food: 30, wood: 40 },  time: 12 },
};

// ---------------------------------------------------------------------
// Construções
//   size = tamanho em casas, pop = população que libera, drop = aceita
//   entrega de recursos, train = o que treina, buildTime = tempo de obra
//   rng/dmg/cd = se atira flechas
// ---------------------------------------------------------------------
export const BUILDINGS = {
  keep:     { name: 'Castelo',           hp: 1200, size: 3, pop: 5, drop: true, train: ['villager'], rng: 6, dmg: 5, cd: 1.5 },
  house:    { name: 'Casa',              hp: 300,  size: 2, pop: 5, cost: { wood: 30 },  buildTime: 12 },
  store:    { name: 'Depósito',          hp: 350,  size: 2, drop: true, cost: { wood: 60 }, buildTime: 15 },
  barracks: { name: 'Quartel',           hp: 600,  size: 3, cost: { wood: 150 }, buildTime: 25, train: ['soldier', 'archer'] },
  // A fortaleza é o castelo do inimigo: mesmos números do seu castelo
  camp:     { name: 'Fortaleza inimiga', hp: 1200, size: 3, pop: 5, drop: true, train: ['villager'], rng: 6, dmg: 6, cd: 1.5 },
  // Fazenda: dá para andar por cima (walkable), 1 fazendeiro por vez.
  // food = comida por plantio, gatherTime = segundos por 1 de comida.
  // Quando acaba, é replantada automaticamente se houver madeira (mesmo custo).
  farm:     { name: 'Fazenda',           hp: 200,  size: 2, walkable: true, cost: { wood: 60 }, buildTime: 10, food: 300, gatherTime: 0.75 },
};

// Quais construções aparecem no menu do aldeão
export const BUILD_MENU = ['house', 'farm', 'store', 'barracks'];

// ---------------------------------------------------------------------
// Recursos do mapa
//   amount = quanto tem, gives = tipo de recurso, gatherTime = segundos
//   para coletar 1 unidade
// ---------------------------------------------------------------------
export const RESOURCES = {
  tree:  { name: 'Árvore',            amount: 100, gives: 'wood', gatherTime: 0.7 },
  gold:  { name: 'Mina de ouro',      amount: 400, gives: 'gold', gatherTime: 0.9 },
  berry: { name: 'Arbusto de frutas', amount: 150, gives: 'food', gatherTime: 0.6 },
};
export const CARRY_CAPACITY = 10;   // quanto o aldeão carrega antes de entregar

// Textos
export const RESOURCE_NAMES = { food: 'comida', wood: 'madeira', gold: 'ouro' };
export const STATE_NAMES = { idle: 'Parado', move: 'Andando', gather: 'Coletando', build: 'Construindo', attack: 'Atacando' };

// Atalho: definição de qualquer unidade ou construção pelo tipo
export const DEF = { ...UNITS, ...BUILDINGS };
