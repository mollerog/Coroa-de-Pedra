// Modo Arena (até 27/12/2026 "Debug expansão"). Expansão egípcia de TESTE (pedido do Gabriel 25/12/2026): as tropas, os chefões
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
import { tickPowers } from './poderes.js';
import { refreshActions, updateUI, hideOverlay, toast } from './ui.js';

export const EGYPT_UNITS = {
  eg_guard: { name: 'Guarda de khopesh', short: 'Khopesh', hp: 90, spd: 1.45, dmg: 8, rng: 1, cd: 1.1, melee: true, barH: 36, strong: 'Infantaria: segura a frente' },
  eg_medjai: { name: 'Arqueiro medjai', short: 'Medjai', hp: 40, spd: 1.6, dmg: 6, rng: 6, cd: 1.4, barH: 36, strong: 'Atira de longe · frágil de perto' },
  eg_mummy: { name: 'Enfaixado', hp: 110, spd: 0.95, dmg: 6, rng: 1, cd: 1.4, melee: true, barH: 34, strong: 'Lento e resistente' },
  eg_serpopard: { name: 'Serpopardo', short: 'Serpop.', hp: 75, spd: 2.3, dmg: 8, rng: 1.4, cd: 1.2, melee: true, barH: 44, strong: 'Rápido: bote com o pescoço' },
  eg_cobra: { name: 'Naja do faraó', short: 'Naja', hp: 40, spd: 1.4, dmg: 8, rng: 4.5, cd: 2.0, barH: 34, strong: 'Cospe veneno de longe' },
  // tropas novas (lotes 1 e 2, desenhos aprovados em 26/12): números provisórios; sem habilidade, só bônus simples do jogo base e o apoio do Sem e do Corneteiro
  eg_sem: { name: 'Sacerdote sem', short: 'Sem', hp: 45, spd: 1.4, dmg: 0, rng: 2.5, cd: 1, heal: 4, support: true, barH: 38, strong: 'Cura um aliado por vez · não luta' },
  eg_lancer: { name: 'Lanceiro do Nilo', short: 'Lanceiro', hp: 80, spd: 1.4, dmg: 9, rng: 1.4, cd: 1.2, melee: true, bonus: { cavalry: 14 }, barH: 38, strong: 'Lança longa: forte contra montados' },
  eg_harpoon: { name: 'Arpoador dos pântanos', short: 'Arpoador', hp: 55, spd: 1.5, dmg: 9, rng: 4, cd: 2.0, barH: 36, strong: 'Arpão a média distância' },
  eg_shield: { name: 'Escudeiro de Sobek', short: 'Escudeiro', hp: 130, spd: 1.1, dmg: 5, rng: 1, cd: 1.3, melee: true, barH: 36, strong: 'Muito resistente, bate pouco' },
  eg_axe: { name: 'Machadeiro de Seth', short: 'Machado', hp: 110, spd: 1.2, dmg: 14, rng: 1, cd: 1.8, melee: true, vsBuilding: 20, barH: 36, strong: 'Golpe pesado e lento · forte contra construções' },
  eg_blades: { name: 'Duas adagas', short: 'Adagas', hp: 60, spd: 2.0, dmg: 5, rng: 1, cd: 0.6, melee: true, barH: 36, strong: 'Rápido, golpes fracos' },
  eg_scorpion: { name: 'Escorpião do deserto', short: 'Escorpião', hp: 100, spd: 1.0, dmg: 10, rng: 1.2, cd: 1.5, melee: true, barH: 46, strong: 'Lento, ferrão por cima' },
  eg_bugler: { name: 'Corneteiro de guerra', short: 'Corneta', hp: 55, spd: 1.5, dmg: 3, rng: 1, cd: 1.5, melee: true, barH: 36, strong: 'O toque faz os aliados perto andarem 20% mais rápido' },
  eg_sherden: { name: 'Guarda sherden', short: 'Sherden', hp: 120, spd: 1.3, dmg: 9, rng: 1, cd: 1.1, melee: true, barH: 42, strong: 'Guarda de espada e escudo' },
  eg_chariot: { name: 'Biga batedora', short: 'Biga', hp: 120, spd: 2.6, dmg: 6, rng: 5, cd: 1.6, kite: true, mounted: true, radius: 0.75, barH: 42, strong: 'Veloz: atira e recua · fraca contra lança' },
  // subchefes: mesmo porte (igualados por área); cada um faz uma coisa. Raio = espaço que ocupa (os demais: 0,45)
  eg_falcon: { name: 'Falcão de Hórus', short: 'Falcão', hp: 440, spd: 2.8, dmg: 28, rng: 1, cd: 1.2, melee: true, big: true, fly: true, radius: 0.85, prey: 'frail', barH: 88, strong: 'Subchefe: voa e mergulha nos atiradores' },
  eg_apophis: { name: 'Apófis, a serpente do caos', short: 'Apófis', hp: 680, spd: 1.3, dmg: 24, rng: 4.5, cd: 2.0, big: true, radius: 0.85, prey: 'tough', barH: 75, strong: 'Subchefe: cuspe com veneno; investe em linha' },
  eg_ammit: { name: 'Ammit, a Devoradora', short: 'Ammit', hp: 700, spd: 1.0, dmg: 23, rng: 1.4, cd: 2.0, melee: true, big: true, radius: 0.85, prey: 'wounded', barH: 72, strong: 'Subchefe: devora soldado comum quase morto e se cura' },
  eg_sekhmet: { name: 'Leoa de Sekhmet', short: 'Leoa', hp: 580, spd: 2.6, dmg: 22, rng: 1.1, cd: 0.9, melee: true, big: true, radius: 0.85, prey: 'rider', barH: 65, strong: 'Subchefe: salta no alvo; a ferida sangra se ele andar' },
  eg_sobek: { name: 'Crocodilo de Sobek', short: 'Crocodilo', hp: 700, spd: 1.0, dmg: 30, rng: 1.4, cd: 2.0, melee: true, big: true, radius: 0.85, prey: 'rider', barH: 64, strong: 'Subchefe: parado se esconde; a mordida prende' },
  // chefes (deuses)
  eg_god_anubis: { name: 'Anúbis, o juiz', short: 'Anúbis', hp: 1200, spd: 1.6, dmg: 28, rng: 1.4, cd: 1.3, melee: true, big: true, radius: 1.1, prey: 'tough', barH: 138, strong: 'Chefe: pesa o inimigo mais forte, que bate menos e apanha mais' },
  eg_god_seth: { name: 'Seth, o caos', short: 'Seth', hp: 1500, spd: 1.8, dmg: 38, rng: 1.6, cd: 1.3, melee: true, big: true, radius: 1.1, prey: 'crowd', barH: 138, strong: 'Chefe: tempestade de areia empurra e cega atiradores' },
  eg_god_sekhmet: { name: 'Sekhmet, a fúria', short: 'Sekhmet', hp: 950, spd: 1.9, dmg: 21, rng: 1.3, cd: 1.1, melee: true, splash: 1, big: true, radius: 1.1, barH: 138, strong: 'Chefe: golpe em área; quanto mais ferida, mais forte e rápida' },
  eg_god_sobek: { name: 'Sobek, o guardião', short: 'Sobek', hp: 1430, spd: 1.3, dmg: 24, rng: 1.6, cd: 1.5, melee: true, splash: 1, big: true, radius: 1.1, prey: 'bully', barH: 140, strong: 'Chefe: protege os aliados e puxa os inimigos' },
  eg_god_horus: { name: 'Hórus, o olho', short: 'Hórus', hp: 1200, spd: 1.6, dmg: 36, rng: 6, cd: 1.8, kite: true, big: true, radius: 1.1, prey: 'threat', barH: 140, strong: 'Chefe: aliados atacam mais rápido e mais longe; revela escondidos' },
};
export const GODS = ['eg_god_anubis', 'eg_god_seth', 'eg_god_sekhmet', 'eg_god_sobek', 'eg_god_horus'];
export const SUBS = ['eg_falcon', 'eg_apophis', 'eg_ammit', 'eg_sekhmet', 'eg_sobek'];
export const COMMONS = ['eg_guard', 'eg_mummy', 'eg_serpopard', 'eg_medjai', 'eg_cobra'];
// as dez novas entram só à mão ou pela barra de confronto; a formação inicial continua a mesma
export const NOVAS = ['eg_sem', 'eg_lancer', 'eg_harpoon', 'eg_shield', 'eg_axe', 'eg_blades', 'eg_scorpion', 'eg_bugler', 'eg_sherden', 'eg_chariot'];
export const egyptUnits = () => [...COMMONS, ...NOVAS, ...SUBS, ...GODS];
// quem luta contra quem: escolhido na barra da arena e mantido ao recomeçar
export const arena = { side: 'all', foes: '10', team: 1, egypt: false };   // egypt = lista da peça a colocar: egípcios ou medievais   // team = lado em que entra a unidade colocada à mão
// os 10 inimigos (tipos do jogo)
export const FOES = [['soldier', 4], ['archer', 4], ['cavalry', 2]];

// tropas do jogo base que podem ser colocadas à mão (sem barcos: a arena é só areia; sem os bichos apenas domados)
export const baseUnits = () => Object.keys(UNITS).filter(t => !UNITS[t].egypt && !UNITS[t].boat && !t.startsWith('tame') && !UNITS[t].art?.startsWith('eg_'));
// lista "Egípcios": as peças da Arena e as que só o Egito treina (o Corneteiro já está em NOVAS)
export const arenaUnits = () => arena.egypt ? [...egyptUnits(), 'runner', 'climber', 'priestess', 'bearer', 'reader'] : baseUnits();

// põe a unidade escolhida no ponto (x, y) do mundo; continua escolhida para pôr outra
export function dropUnit(x, y) {
  const tx = Math.floor(x), ty = Math.floor(y);
  if (tx < 0 || ty < 0 || tx >= MAP_SIZE || ty >= MAP_SIZE || G.blocked[tileIndex(tx, ty)]) return toast('Não dá para colocar aí');
  const e = addUnit(G.egypt.put, x, y, arena.team);
  e.face = arena.team ? -1 : 1;
  if (e.type === 'eg_sobek') e.stance = 'hold';   // emboscada: espera em vez de perseguir
  if (arena.team) G.egypt.won = false;
}

export function registerEgypt() {
  for (const [t, d] of Object.entries(EGYPT_UNITS)) {
    if (UNITS[t]) continue;
    SIGHT[t] = d.rng >= 6 ? 9 : d.big || d.rng >= 4 ? 8 : 6.5;
    UNITS[t] = DEF[t] = { ...d, cost: {}, time: 0, pop: 0, noConvert: true, egypt: true };
  }
  for (const t of Object.keys(EGYPT_UNITS)) if (!ICONS[t]) ICONS[t] = egyptIcon(t);
}

export function montarArena() {
  setMapSize(48);
  generateMap(7, 'egito');
  registerEgypt();
  const C = MAP_SIZE >> 1;
  G.tile = G.tile.slice().fill(2);   // array novo: o cache de terra firme (pathfinding) se refaz
  G.blocked.fill(0); G.objectAt.fill(null);
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.stumps = []; G.fauna = []; G.guards = []; G.relics = null; G.villages = [];
  G.desertGround = new Set(G.tile.keys()); G.seaGround = G.lane = null;
  G.title = false; G.over = false; G.egypt = { won: false, storms: [] };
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
    if (type === 'eg_sobek') e.stance = 'hold';
    return e;
  };
  const LINHAS = [['eg_guard', -3, 4], ['eg_mummy', -3.5, 3], ['eg_serpopard', -4.5, 3], ['eg_medjai', -5, 4], ['eg_cobra', -6, 3]];
  const fila = { eg_guard: -2, eg_mummy: 2, eg_serpopard: -2, eg_medjai: -1, eg_cobra: 1.5 };
  const mine = arena.side;
  if (mine === 'all' || mine === 'commons') for (const [t, u, n] of LINHAS) for (let i = 0; i < n; i++) put(t, 0, u + 2, fila[t] + i - (n - 1) / 2, 1);
  if (mine === 'all' || mine === 'gods') GODS.forEach((t, i) => put(t, 0, i % 2 ? -8.4 : -10.2, (i - 2) * 3 + 0.5, 1));   // em zigue-zague: são altos
  if (mine === 'all' || mine === 'subs') SUBS.forEach((t, i) => put(t, 0, i % 2 ? -5.6 : -6.8, (i - 2) * 2.8 + 0.5, 1));
  if (UNITS[mine]) put(mine, 0, -2, 0, 1);
  G.egypt.wave = 0;
  spawnFoes();
  G.egypt.won = arena.foes === '0';   // sem inimigo não há vitória a anunciar; colocar um volta a valer
  initFog(false);
  buildGround();
  redrawMinimapBase();
  app.running = true; app.paused = false; app.frozen = false; app.selectMode = false; app.speed = 1;
  cam.zoom = view.w < 500 ? 0.5 : view.w < 700 || view.h < 450 ? 0.5 : Math.max(0.6, Math.min(1, view.h / 1120));
  cam.x = view.w < 500 ? -300 : -110; cam.y = C * 32 - (view.h < 500 ? 70 : 210);   // tela baixa: a briga vale mais que o fundo
  hideOverlay();
  refreshActions();
  updateUI();
  toast('Arena: escolha o confronto na barra de cima, selecione sua tropa e ataque', 1);
}

// inimigos: 10, 20 ou 30 soldados do jogo, ondas de 10, ou um personagem egípcio pintado de vermelho
function spawnFoes() {
  const C = MAP_SIZE >> 1, put = (type, u, v) => { const e = addUnit(type, C + u + v + 0.5, C - u + v + 0.5, 1); e.face = -1; if (type === 'eg_sobek') e.stance = 'hold'; };
  if (UNITS[arena.foes]) return put(arena.foes, 5, 0);
  const groups = arena.foes === 'waves' ? 1 : Number(arena.foes) / 10;
  for (let g = 0; g < groups; g++) FOES.forEach(([t, n], l) => { for (let i = 0; i < n; i++) put(t, 5 + l + g * 3, i - (n - 1) / 2); });
}

export function tickArena(dt) {
  tickPowers(dt);
  if (G.egypt.won || G.units.some(u => u.team === 1)) return;
  if (arena.foes === 'waves' && G.units.some(u => u.team === 0)) { G.egypt.wave++; spawnFoes(); toast(`Onda ${G.egypt.wave + 1}`, 1); return; }
  G.egypt.won = true;
  toast('Inimigos derrotados. Recomece pela barra de cima', 2);
}
