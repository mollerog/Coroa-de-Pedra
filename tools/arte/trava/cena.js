// =====================================================================
// TRAVA DE ARTE, lado do navegador (não faz parte do jogo).
// Lista cada peça desenhada por código e a desenha SOZINHA numa tela fora
// da vista, com câmera, tempo, sorteio e tamanho fixos. Usado por
// tools/arte/trava.cjs, que compara a mesma lista em duas versões do código.
// Peça nova entra aqui; o id começa pela família (ver docs/arte/referencias.json).
// =====================================================================
import { G, cam, view, tileIndex } from '/js/state.js';
import { BUILDINGS, UNITS, TROOPS, SHIPS, ANIMALS, MODELS, OUTLAWS, RELICS } from '/js/config.js';
import { addBuilding, addUnit, addResource } from '/js/entities.js';
import { addAnimal } from '/js/fauna.js';
import { worldToScreen } from '/js/camera.js';
import { ctx, canvas, setContext, style } from '/js/render/draw.js';
import { drawBuildingCached } from '/js/render/buildings.js';
import { drawRuinArt } from '/js/render/site-art.js';
import { seedOf } from '/js/render/materials.js';
import { drawUnit, drawResource, drawStump } from '/js/render/sprites.js';
import * as FAUNA from '/js/render/fauna-art.js';
const { drawAnimal, drawBait } = FAUNA;   // por nome do módulo: a referência antiga não tem drawBait
import { drawBandit } from '/js/render/bandits-art.js';
import { drawDenArt, drawCampArt, drawRelic } from '/js/render/relic-art.js';
import { drawVillageArt } from '/js/render/village-art.js';
import { drawShot } from '/js/render/shots-art.js';
import { drawOldShot } from '/js/render/shots-old.js';
import { drawShadows } from '/js/render/shadows.js';
import { shootArrow, shootFlame, shootSiege, shootGun, ramHit } from '/js/combat.js';
import { render } from '/js/render/renderer.js';
import { ICONS, icon } from '/js/render/icons.js';
import { montarArena, EGYPT_UNITS } from '/js/egito.js';
import { montarVitrine } from '/js/showcase.js';

// Construções egípcias: até a v0.143.0 só havia as pirâmides, desenhadas em egypt-art.js; a referência
// congelada pode ser dessa época, então o módulo é escolhido em tempo de execução.
const predios = await import('/js/render/egypt-buildings.js').catch(() => null);
const drawEgyptProp = (predios || await import('/js/render/egypt-art.js')).drawEgyptProp;

const X = 90, Y = 90, T0 = 12.3, ERAS = [1, 2, 3, 4, 5];
let propsDaArena = [];
const PECAS = new Map();   // id -> { w, h, z, desenhar, ax?, ay? }

function semente(id) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  window.__semente(h >>> 0);
}

// Mundo vazio e plano, igual para toda peça
function limpar(era = 1) {
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.stumps = []; G.fauna = []; G.guards = []; G.relics = null; G.villages = [];
  G.objectAt.fill(null); G.tile.fill(0); G.blocked.fill(0);
  G.age = [era, era, era]; G.time = T0;
  G.cityTech = [{}, {}]; for (const t of G.tech) t.masonry = 0;
  G.egypt = null; G.title = false; G.wallRise = null;
}

const TECNICAS = { arrowslits: true, plow: true, rotation: true, millstone: true, windmill: true, pitsaw: true, hydrosaw: true, lookout: true, bell: true, spyglass: true, nets: true, nursery: true, stockade: true, hull: true, sails: true, trawl: true };

function peca(id, w, h, z, desenhar, base = 0.7) { PECAS.set(id, { w, h, z, desenhar, base }); }
const olhar = (tx, ty) => worldToScreen(tx, ty);

// ---------- construções ----------
function predio(tipo, { era, team = 0, flip = false, model = 0, look, dano = 0, obra = 0, tec, masonry = 0, pen, relics, ore, nome, pre }) {
  const s = BUILDINGS[tipo].size;
  const id = [pre, 'predio', tipo, 'era' + era, 't' + team, model ? 'm' + model : '', flip ? 'espelho' : '', look ? 'antigo-' + look : '', dano ? 'dano' + dano : '', obra ? 'obra' + obra : '', tec ? 'pesquisas' : '', masonry ? 'alvenaria' + masonry : '', ore || '', nome || ''].filter(Boolean).join('/');
  peca(id, 720, 720, 1.5, () => {
    limpar(era);
    if (tec) G.cityTech = [{ ...TECNICAS }, { ...TECNICAS }];
    if (masonry) for (const t of G.tech) t.masonry = masonry;
    if (tipo === 'mine') addResource(ore || 'gold', X, Y);
    if (tipo === 'dock') for (let j = Y + 3; j < Y + 8; j++) for (let i = X - 1; i <= X + 3; i++) { const k = tileIndex(i, j); G.tile[k] = 1; G.blocked[k] = 1; }
    const b = addBuilding(tipo, X, Y, team, 1);
    Object.assign(b, { id: 1, era, model, flip }, look && { look }, pen && { pen }, relics && { relics });
    if (obra) { b.progress = obra; b.hp = b.maxHp * obra; } else if (dano) b.hp = b.maxHp * [1, 0.7, 0.35][dano];
    drawBuildingCached(b);
  }, 0.5);
  PECAS.get(id).centro = [X + s / 2, Y + s / 2];
}

const ANTIGOS = ['keep', 'house', 'store', 'farm', 'mill', 'sawmill', 'mine', 'market', 'deepmine', 'deepquarry', 'barracks', 'archery', 'stable', 'blacksmith', 'masonry', 'siege', 'tower', 'stonetower', 'watch', 'chapel', 'library', 'temple', 'dock', 'outpost', 'fold', 'corral', 'beasthouse', 'citadel', 'mon_abund', 'mon_guerra', 'mon_saber'];
const MUROS = new Set(['palisade', 'wall', 'gate', 'stonegate', 'widegate', 'widestonegate']);

function construcoes() {
  for (const tipo of Object.keys(BUILDINGS)) {
    if (MUROS.has(tipo)) continue;
    const min = BUILDINGS[tipo].age || 1, eras = ERAS.filter(e => e >= min);
    for (const era of eras) {
      for (const team of [0, 1]) for (let model = 0; model < (MODELS[tipo] || 1); model++) {
        predio(tipo, { era, team, model });
        if (tipo !== 'farm') predio(tipo, { era, team, model, flip: true });
      }
      for (const dano of [1, 2]) predio(tipo, { era, dano });
      for (const obra of [0.08, 0.45, 0.68, 0.93]) predio(tipo, { era, obra });
      predio(tipo, { era, tec: true, masonry: era >= 3 ? 3 : 0 });
      if (tipo === 'mine') predio(tipo, { era, ore: 'stone' });
      if (ANTIGOS.includes(tipo)) { for (const dano of [0, 2]) predio(tipo, { era, look: 'caixas', dano }); predio(tipo, { era, look: 'caixas', tec: true, masonry: era >= 3 ? 3 : 0 }); }
      // ruína
      const id = ['predio', tipo, 'era' + era, 'ruina'].join('/');
      peca(id, 720, 720, 1.5, () => { limpar(era); style.seed = seedOf(1); drawRuinArt({ kind: 'ruin', x: X, y: Y, size: BUILDINGS[tipo].size, type: tipo, seed: 1, flip: false, model: 0, era, t: 1, duration: Infinity }, era); }, 0.5);
      PECAS.get(id).centro = [X + BUILDINGS[tipo].size / 2, Y + BUILDINGS[tipo].size / 2];
    }
  }
  predio('temple', { era: 5, look: 'cupola' });
  predio('house', { era: 1, look: 'gemeas', model: 1 });
  predio('corral', { era: 4, pen: ['tameelephant', 'tamecamel', 'tamebuffalo'], nome: 'guardados' });
  predio('fold', { era: 3, pen: ['tamesheep', 'tamesheep', 'tamegoat'], nome: 'guardados' });
  for (const f of ['tamebear', 'tamelion', 'tametiger', 'tamepanther']) predio('beasthouse', { era: 4, pen: [f, f], nome: f });
  for (const r of Object.keys(RELICS.list)) predio('chapel', { era: 4, relics: [r], nome: r });
}

// ---------- paliçada, muralha e portões (um recinto por peça de prova) ----------
const PLANTAS = {   // [x0, y0, dx, dy, molde]; '.' peça, 'g' portão, 'G' portão largo
  reta: [[-3, -3, 1, 0, '.......'], [-3, -2, 0, 1, '.....'], [3, -2, 0, 1, '..g..'], [-3, 3, 1, 0, '..GGG..']],
  diagonal: [[-5, 1, 1, -1, '.......'], [2, -4, 1, 1, '.g.'], [-4, 2, 1, 1, '.g.'], [-1, 5, 1, -1, '.GGG.g.']],
  mista: [[-1, -3, 1, 0, '...'], [2, -2, 1, 1, '..'], [3, 0, 0, 1, '..'], [1, 3, 1, -1, '..'], [-1, 3, 1, 0, '..'], [-3, 1, 1, 1, '..'], [-3, -1, 0, 1, '..'], [-2, -2, 1, -1, '.']],
};
const EIXOS = ['1,0', '0,1', '1,-1', '1,1'];   // índice = b.dir (WALL_AXES em state.js)
const EIXO = ['x', 'y', 'e', 'v'];

function muros(pre) {
  for (const [tipo, portao] of [['palisade', 'gate'], ['wall', 'stonegate']])
    for (const [planta, lados] of Object.entries(PLANTAS)) for (const era of ERAS.filter(e => e >= (BUILDINGS[tipo].age || 1))) for (const team of [0, 1]) for (const variante of ['', 'aberto', 'ferido', 'alvenaria', 'obra', 'subindo', 'antigo']) {
      if (variante && (team || (variante === 'antigo' && planta !== 'reta'))) continue;
      if (variante === 'subindo' && tipo !== 'palisade') continue;
      peca([pre, 'muro', tipo, planta, 'era' + era, 't' + team, variante].filter(Boolean).join('/'), 960, 640, 1.25, () => {
        limpar(era);
        const pecas = [];
        if (variante === 'alvenaria') for (const t of G.tech) t.masonry = 3;
        G.wallRise = variante === 'subindo' ? [0.5, 0.5] : null;
        let id = 1;
        for (const [x0, y0, dx, dy, molde] of lados) {
          const eixo = EIXOS.indexOf(`${dx},${dy}`), largo = [];
          [...molde].forEach((c, i) => {
            const b = addBuilding(c === '.' ? tipo : portao, X + x0 + dx * i, Y + y0 + dy * i, team, 1);
            Object.assign(b, { id: id++, era, dir: eixo }, variante === 'antigo' && { look: 'caixas' });
            if (variante === 'ferido') b.hp = b.maxHp * 0.35;
            if (variante === 'obra') b.progress = 0.45;
            if (c === 'G') largo.push(b);
            if (variante === 'aberto' && b.gate) addUnit('villager', b.x + 0.5 + (dy ? -1.1 : 0), b.y + 0.5 + (dy ? 0 : -1.1), team);
            pecas.push(b);
          });
          largo.forEach((b, i) => Object.assign(b, { wg: largo[1].id, wi: i - 1, wax: EIXO[eixo], wcx: largo[1].x, wcy: largo[1].y }));
        }
        pecas.sort((a, b) => a.x + a.y - (b.x + b.y) || a.x - b.x).forEach(drawBuildingCached);
      }, 0.55);
      PECAS.get([...PECAS.keys()].at(-1)).centro = [X + 0.5, Y + 0.5];
    }
  // fazendas encostadas viram uma roça só (quadra cheia e desencontradas)
  for (const era of ERAS.filter(e => e >= (BUILDINGS.farm.age || 1))) for (const [nome, casas] of [['quadra', [[0, 0], [2, 0], [4, 0], [0, 2], [2, 2], [4, 2], [0, 4], [2, 4], [4, 4]]], ['desencontradas', [[0, 0], [2, 0], [4, 1], [0, 2], [2, 2], [1, 4]]]]) {
    const id = [pre, `muro/fazendas/${nome}/era${era}`].filter(Boolean).join('/');
    peca(id, 960, 640, 1.25, () => {
      limpar(era);
      casas.map(([x, y], i) => Object.assign(addBuilding('farm', X + x - 3, Y + y - 3, 0, 1), { id: i + 1, era })).sort((a, b) => a.x + a.y - (b.x + b.y)).forEach(drawBuildingCached);
    }, 0.55);
    PECAS.get(id).centro = [X, Y];
  }
}

// ---------- unidades ----------
const fase = (f, vel) => ({ G: f / vel });
function figura(id, tipo, { era, team = 0, campos = {}, instante = 0, z = 2, tec }) {
  peca(id, 400, 400, z, () => {
    limpar(era);
    if (tec) G.cityTech = [{ ...tec }, { ...tec }];
    const u = addUnit(tipo, X + 0.5, Y + 0.5, team);
    Object.assign(u, { id: 1, face: 1, stance: 'none', era, fem: false }, campos);
    G.time = T0 + instante;
    drawUnit(u);
  }, 0.75);
  PECAS.get(id).centro = [X + 0.5, Y + 0.5];
}
const POSES = [
  ['parado', {}], ['passo1', { walking: true }, 0.12], ['passo2', { walking: true }, 0.47], ['ataque', { state: 'attack', attackAnim: 0.28 }],
  ['golpe', { state: 'attack', attackAnim: 0.1 }], ['mira', { state: 'attack', cooldown: 0 }], ['ferido', { hitFlash: 0.1 }], ['esquerda', { face: -1 }],
];
const ALDEAO = [
  ['construtor', { builder: true }], ['construindo', { working: true, state: 'build' }, 0.05],
  ...['tree', 'gold', 'berry', 'farm'].map(t => ['colhe-' + t, { working: true, state: 'gather', gatherType: t }, 0.05]),
  ...['food', 'wood', 'gold', 'stone'].flatMap(t => [['leva-' + t, { walking: true, carry: 10, carryType: t }, 0.12], ['pousa-' + t, { carry: 10, carryType: t }]]),
];
const ERA_DE = t => UNITS[t].age || 1;

// pesquisas que mudam a ferramenta do aldeão e a catapulta
function pesquisas() {
  for (const era of ERAS) {
    for (const [nome, campos, instante] of ALDEAO) figura(['unidade', 'villager', 'era' + era, 'ferramentas', nome].join('/'), 'villager', { era, instante, tec: { axe: true, bowsaw: true, mining: true }, campos });
    if (era >= ERA_DE('catapult')) for (const [nome, campos, instante] of POSES) figura(['unidade', 'catapult', 'era' + era, 'contrapeso', nome].join('/'), 'catapult', { era, instante, tec: { counterweight: true }, campos });
    for (const haul of ['wheelbarrow', 'cart']) figura(['unidade', 'villager', 'era' + era, 'carro-antigo', haul].join('/'), 'villager', { era, instante: 0.12, tec: { [haul]: true }, campos: { haulOld: true, walking: true, carry: 20, carryType: 'wood' } });
    if (era >= 2) for (const [nome, campos] of [['parado', {}], ['anda', { walking: true }], ['com-peixe', { carry: 20, carryType: 'food' }], ['pescando', { bs: 'fish' }]]) for (const dir of [0, 4, 8, 12])
      figura(['navio', 'fishboat', 'era' + era, 'pesquisas', nome, 'dir' + dir].join('/'), 'fishboat', { era, z: 1.5, tec: { nets: true, hull: true, sails: true, trawl: true }, campos: { dir, ...campos } });
    for (const [nome, campos, instante] of POSES) figura(['unidade', 'healer', 'era' + era, 'reliquia', nome].join('/'), 'healer', { era, instante, campos: { ...campos, relic: 'crown' } });
  }
}

function unidades() {
  for (const tipo of Object.keys(UNITS)) {
    if (UNITS[tipo].ship || UNITS[tipo].boat || EGYPT_UNITS[tipo]) continue;
    for (const era of ERAS.filter(e => e >= ERA_DE(tipo))) {
      const niveis = TROOPS[tipo] ? TROOPS[tipo].tiers.map((_, k) => k) : [undefined];
      for (const tier of niveis) for (const team of [0, 1]) for (const [nome, campos, instante] of POSES)
        figura(['unidade', tipo, 'era' + era, 't' + team, tier === undefined ? '' : 'nivel' + tier, nome].filter(Boolean).join('/'), tipo, { era, team, instante, campos: { ...campos, ...(tier !== undefined && { tier }) } });
      for (const z of [0.6, 0.3]) figura(['unidade', tipo, 'era' + era, 'zoom' + z].join('/'), tipo, { era, z });
    }
  }
  for (const era of ERAS) for (const fem of [false, true]) {
    for (const [nome, campos, instante] of ALDEAO) figura(['unidade', 'villager', 'era' + era, fem ? 'aldea' : 'aldeao', nome].join('/'), 'villager', { era, instante, campos: { ...campos, fem } });
    if (fem) for (const [nome, campos, instante] of POSES) figura(['unidade', 'villager', 'era' + era, 'aldea', nome].join('/'), 'villager', { era, instante, campos: { ...campos, fem } });
    for (const haul of ['wheelbarrow', 'cart']) figura(['unidade', 'villager', 'era' + era, fem ? 'aldea' : 'aldeao', haul].join('/'), 'villager', { era, instante: 0.12, tec: { [haul]: true }, campos: { fem, walking: true, carry: 20, carryType: 'wood' } });
  }
  for (const tipo of ['fishboat', 'galley', 'fireship', 'siegeship', 'transport']) {
    const niveis = SHIPS[tipo] ? SHIPS[tipo].tiers.map((_, k) => k) : [undefined];
    for (const tier of niveis) for (const era of ERAS.filter(e => e >= Math.max(2, ERA_DE(tipo)))) for (const team of [0, 1]) for (let dir = 0; dir < 16; dir++) {
      const id = ['navio', tipo, 'era' + era, 't' + team, tier === undefined ? '' : 'nivel' + tier, 'dir' + dir].filter(Boolean).join('/');
      figura(id, tipo, { era, team, z: 1.5, campos: { dir, walking: true, ...(tier !== undefined && { tier }), ...(tipo === 'transport' && { cargo: Array.from({ length: 10 }, () => ({ type: 'soldier', hp: 1, dead: true })) }) } });
      if (dir === 4 && team === 0 && tipo !== 'fireship') figura(id + '/antigo', tipo, { era, z: 1.5, campos: { look: 'antigo', ...(tier !== undefined && { tier }) } });
    }
  }
}

// ---------- guardas do rio (crocodilo e hipopótamo domados) e as iscas da doma ----------
function guardas() {
  for (const tipo of ['tamecroc', 'tamehippo'].filter(t => UNITS[t])) for (const team of [0, 1]) for (const [nome, campos, instante = 0] of POSES) {
    const id = ['unidade', tipo, 't' + team, nome].join('/');
    peca(id, 400, 400, 2, () => {
      limpar(4); G.tile.fill(1);
      const u = addUnit(tipo, X + 0.5, Y + 0.5, team);
      Object.assign(u, { id: 1, face: 1, stance: 'none' }, campos);
      G.time = T0 + instante;
      drawUnit(u);
    }, 0.75);
    PECAS.get(id).centro = [X + 0.5, Y + 0.5];
  }
  for (const [nome, capim] of drawBait ? [['carne', false], ['capim', true]] : []) {
    const id = 'efeito/isca/' + nome;
    peca(id, 200, 200, 4, () => { limpar(); drawBait(X + 0.5, Y + 0.5, capim); }, 0.6);
    PECAS.get(id).centro = [X + 0.5, Y + 0.5];
  }
}

// ---------- animais, bandidos, recursos ----------
const BICHO = [
  ['parado', {}], ['pasta', {}, 1.7], ['anda', { walking: true, state: 'wander' }, 0.3], ['corre1', { walking: true, state: 'chase' }, 0.15], ['corre2', { walking: true, state: 'chase' }, 0.4],
  ['ataca', { state: 'chase', attackAnim: 0.15 }], ['exausto', { down: true }], ['na-agua', { agua: true }],
];
function animais() {
  for (const tipo of Object.keys(ANIMALS)) {
    for (const [nome, { agua, ...campos }, instante = 0] of BICHO) {
      const id = ['animal', tipo, nome].join('/');
      peca(id, 400, 400, 2, () => {
        limpar();
        if (agua) G.tile.fill(1);
        const a = addAnimal(tipo, X + 0.5, Y + 0.5);
        Object.assign(a, { id: 1, face: 1 }, campos);
        G.time = T0 + instante;
        drawAnimal(a);
      }, 0.75);
      PECAS.get(id).centro = [X + 0.5, Y + 0.5];
    }
    if (tipo === 'lion') { const id = 'animal/lion/leoa'; peca(id, 400, 400, 2, () => { limpar(); const a = addAnimal('lion', X + 0.5, Y + 0.5); Object.assign(a, { id: 2, face: 1 }); drawAnimal(a); }, 0.75); PECAS.get(id).centro = [X + 0.5, Y + 0.5]; }
    for (const [nome, resta, rotT] of [['inteira', 1, 0], ['meia', 0.5, 0], ['fim', 0.12, 0], ['podre', 0.5, 115]]) {
      const id = ['animal', tipo, 'carcaca-' + nome].join('/');
      peca(id, 400, 400, 2, () => {
        limpar();
        const r = addResource('carcass', X, Y);
        Object.assign(r, { id: 1, from: tipo, rotT, amount: ANIMALS[tipo].food * resta });
        drawResource(r);
      }, 0.75);
      PECAS.get(id).centro = [X + 0.5, Y + 0.5];
    }
  }
  for (const tipo of Object.keys(OUTLAWS)) for (const [nome, campos, pose = 0] of [['parado', {}], ['anda1', { walking: true, state: 'wander' }, 0.12], ['anda2', { walking: true, state: 'wander' }, 0.36], ['ataca', { state: 'chase', attackAnim: 0.15 }], ['rendido', { yielded: true }]]) {
    const id = ['bandido', tipo, nome].join('/');
    peca(id, 400, 400, 2, () => {
      limpar();
      G.time = T0 + pose;
      drawBandit({ id: 1, kind: 'a', type: tipo, team: 2, x: X + 0.5, y: Y + 0.5, hp: 1, maxHp: 1, face: 1, state: 'idle', attackAnim: 0, cooldown: 0, ...campos }, ...olhar(X + 0.5, Y + 0.5));
    }, 0.75);
    PECAS.get(id).centro = [X + 0.5, Y + 0.5];
  }
}

function recursos() {
  const um = (id, fn) => { peca(id, 400, 400, 2, fn, 0.75); PECAS.get(id).centro = [X + 0.5, Y + 0.5]; };
  const res = (id, tipo, campos, x = X) => um(id, () => { limpar(); const r = addResource(tipo, x, Y); Object.assign(r, { id: 1, ...campos }); cam.x += (x - X) * 32; cam.y += (x - X) * 16; drawResource(r); });
  for (const look of [undefined, 'antigo']) {
    const s = look ? '/antigo' : '';
    for (const sp of ['pine', 'oak', 'birch', 'acacia', 'palm', 'scrub']) for (let v = 0; v < 4; v++) res(`recurso/arvore/${sp}/${v}${s}`, 'tree', { species: sp, v, look });
    for (const tipo of ['gold', 'stone', 'berry', 'fish']) for (const amount of [400, 250, 150, 50, 10]) for (const x of [X, X + 1]) res(`recurso/${tipo}/${amount}/forma${x - X}${s}`, tipo, { amount, look }, x);
  }
  um('recurso/toco', () => { limpar(); drawStump(ctx, ...olhar(X + 0.5, Y + 0.5), cam.zoom); });
  for (const rare of [false, true]) for (const model of [0, 1]) for (const [nome, o] of [['fechado', { open: false }], ['reliquia', { open: true, relic: rare ? 'crown' : 'wheat' }], ['recurso', { open: true, relic: rare ? 'gold' : 'food' }], ['vazio', { open: true }], ['melhoria', { open: true, relic: 'tech' }]]) {
    const id = `reliquia/bau/${rare ? 'acampamento' : 'toca'}/modelo${model}/${nome}`, s = rare ? 3 : 2;
    peca(id, 560, 480, 1.5, () => { limpar(); (rare ? drawCampArt : drawDenArt)({ id: 1, kind: 'c', x: X, y: Y, size: s, rare, model }, { ...o, model }); }, 0.55);
    PECAS.get(id).centro = [X + s / 2, Y + s / 2];
  }
  for (const r of Object.keys(RELICS.list)) um(`reliquia/item/${r}`, () => { limpar(); ctx.save(); ctx.translate(...olhar(X + 0.5, Y + 0.5)); ctx.scale(2.3, 2.3); drawRelic(r); ctx.restore(); });
  for (const povo of ['mata', 'serra', 'estepe']) for (const [nome, k] of [['neutra', { owner: null }], ['azul', { owner: 0 }], ['vermelha', { owner: 1 }], ['ruina', { owner: null, ruined: true }]]) {
    const id = `aldeia/${povo}/${nome}`;
    peca(id, 720, 640, 1.5, () => { limpar(); drawVillageArt({ id: 1, kind: 'v', type: povo, x: X, y: Y, size: 4 }, k); }, 0.55);
    PECAS.get(id).centro = [X + 2, Y + 2];
  }
}

// ---------- sombras no chão ----------
// Só o que tem sombra por quadro: prédio (o do rival; o seu vai assado no chão, pelo mesmo desenho, visto em cena/*) e unidade em terra
function sombras() {
  const uma = (id, fn) => { peca(id, 720, 720, 1.5, () => { limpar(3); drawShadows([[0, fn()]]); }, 0.5); PECAS.get(id).centro = [X + 2, Y + 2]; };
  for (const tipo of Object.keys(BUILDINGS)) if (!MUROS.has(tipo) && !BUILDINGS[tipo].walkable) uma(`sombra/predio/${tipo}`, () => Object.assign(addBuilding(tipo, X, Y, 1, 1), { id: 1, era: 3 }));
  for (const tipo of Object.keys(UNITS)) if (!tipo.startsWith('eg_') && !UNITS[tipo].ship && !UNITS[tipo].boat) uma(`sombra/unidade/${tipo}`, () => Object.assign(addUnit(tipo, X + 2, Y + 2, 0), { id: 1 }));
}

// ---------- tiros e efeitos ----------
function efeitos() {
  const tiro = (nome, fn) => { for (const k of [0.15, 0.5, 0.85]) for (const look of [undefined, 'antigo']) {
    if (look && (nome === 'fogo' || nome === 'laco')) continue;
    const id = `efeito/${nome}/${k}` + (look ? '/antigo' : '');
    peca(id, 800, 600, 2, () => {
      limpar(3);
      fn();
      for (const f of G.effects) (look ? drawOldShot : drawShot)(f, k);
    }, 0.6);
    PECAS.get(id).centro = [X + 2, Y - 1];
  } };
  const tx = X + 4, ty = Y - 2;
  const quem = tipo => BUILDINGS[tipo] ? addBuilding(tipo, X, Y, 0, 1) : Object.assign(addUnit(tipo, X, Y, 0), { id: 1, face: 1 });
  for (const t of ['archer', 'skirmisher', 'crossbow', 'tower', 'stonetower']) tiro('flecha-' + t, () => { const u = quem(t); shootArrow(X, Y, tx, ty, u); });
  tiro('laco', () => shootArrow(X, Y, tx, ty, quem('roper')));
  tiro('arcabuz', () => shootGun(quem('arquebus'), tx, ty));
  tiro('catapulta', () => shootSiege(quem('catapult'), tx, ty));
  tiro('bombarda', () => shootSiege(quem('bombard'), tx, ty));
  tiro('fogo', () => shootFlame(quem('fireship'), tx, ty));
  tiro('ariete', () => { const e = addBuilding('house', tx, ty, 1, 1); ramHit(quem('ram'), e); });
  tiro('poeira', () => G.effects.push({ kind: 'dust', x: X + 2, y: Y - 1, s: 1.4, t: 0, duration: 0.8 }));
}

// ---------- expansão egípcia (Debug) ----------
function egito() {
  for (const tipo of Object.keys(EGYPT_UNITS)) for (const team of [0, 1]) for (const face of [1, -1]) for (const [nome, depois, campos] of [['parado', 5, {}], ['anda', 0, {}], ['golpe', 5, { attackAnim: 0.2 }], ['pronto', 5, { state: 'attack', cooldown: 0.1 }]]) {
    const id = ['egito', tipo, 't' + team, face > 0 ? 'dir' : 'esq', nome].join('/');
    peca(id, 640, 640, 2, () => {
      limpar(4);
      const u = addUnit(tipo, X + 0.5, Y + 0.5, team);
      Object.assign(u, { id: 1, face, stance: 'none' });
      const esc = cam.zoom; cam.zoom = 0.01; G.time = T0; drawUnit(u); cam.zoom = esc;   // 1º desenho: marca quando ela nasceu
      ctx.clearRect(0, 0, 640, 640);
      Object.assign(u, campos); G.time = T0 + depois;
      drawUnit(u);
    }, 0.75);
    PECAS.get(id).centro = [X + 0.5, Y + 0.5];
  }
  // todas as construções que a arena monta: uma nova entra aqui sozinha
  for (const { art, size } of propsDaArena) {
    const id = `egito/${art === 'pyramid' ? 'piramide' : art}/${size}`;
    // a textura das pedras sai de style.seed, que sobra da peça anterior: fixa, para a peça sair igual sozinha ou na lista toda
    peca(id, 720, 640, 1.5, () => { limpar(4); style.seed = 0; drawEgyptProp({ kind: 'p', art, x: X, y: Y, size, h: 200 }); }, 0.65);
    PECAS.get(id).centro = [X + size / 2, Y + size / 2];
  }
  // Egito jogável (aprovados pelo Gabriel em 28/12/2026): Biga de lanceiro, normal e pesada, e Estábulo de bigas
  for (const tier of [0, 1]) for (const team of [0, 1]) for (const face of [1, -1]) for (const [nome, depois, campos] of [['parado', 5, {}], ['anda', 0, {}], ['golpe', 5, { attackAnim: 0.2 }], ['pronto', 5, { state: 'attack', cooldown: 0.1 }]]) {
    const id = ['egito', 'biga', 'nivel' + tier, 't' + team, face > 0 ? 'dir' : 'esq', nome].join('/');
    peca(id, 640, 640, 2, () => {
      limpar(4);
      const civ = G.civ; G.civ = ['egypt', 'egypt'];
      const u = addUnit('cavalry', X + 0.5, Y + 0.5, team);
      Object.assign(u, { id: 1, face, stance: 'none', tier });
      const esc = cam.zoom; cam.zoom = 0.01; G.time = T0; drawUnit(u); cam.zoom = esc;   // 1º desenho: marca quando ela nasceu
      ctx.clearRect(0, 0, 640, 640);
      Object.assign(u, campos); G.time = T0 + depois;
      drawUnit(u);
      G.civ = civ;
    });
    PECAS.get(id).centro = [X + 0.5, Y + 0.5];
  }
  // Um desenho por era (aprovações 046, 048, 049 e 055): camponês, camponesa, Batedor, Arpoador, Duas adagas, Bigas, Sacerdote sem, Escudeiro, Sherden, Composto, Sumo sacerdote e mercenários
  const UMA = [['campones', 'villager', 1, {}], ['camponesa', 'villager', 1, { fem: true }], ['batedor', 'scout', 1, {}], ['biga0', 'cavalry', 3, { tier: 0 }], ['biga1', 'cavalry', 3, { tier: 1 }], ['arpoador', 'skirmisher', 2, {}], ['adagas', 'warden', 2, {}], ['arqueira', 'horsearcher', 3, {}], ['sem', 'healer', 3, {}], ['escudeiro', 'templar', 3, {}], ['sherden', 'champion', 4, {}], ['composto', 'crossbow', 3, {}], ['sumo', 'priest', 4, {}], ['machadeiro', 'axeman', 2, {}], ['lancador', 'slinger', 2, {}], ['dardeiro', 'paveser', 2, {}], ['maceiro', 'greatsword', 2, {}], ['carro', 'blackknight', 2, {}], ['lanceiro0', 'soldier', 2, { tier: 0 }], ['lanceiro1', 'soldier', 2, { tier: 1 }], ['lanceiro2', 'soldier', 2, { tier: 2 }], ['khopesh0', 'swordsman', 3, { tier: 0 }], ['khopesh1', 'swordsman', 3, { tier: 1 }], ['medjai0', 'archer', 2, { tier: 0 }], ['medjai1', 'archer', 2, { tier: 1 }], ['medjai2', 'archer', 2, { tier: 2 }], ['corneteiro', 'bugler', 3, {}], ['carrobois', 'oxcart', 3, {}], ['carroburro', 'donkeycart', 3, {}]];
  const POSE = [['parado', 5, {}], ['anda', 0.1, { walking: true }], ['golpe', 5, { attackAnim: 0.2, state: 'attack' }]];
  const OBRA = [['corta', { working: true, state: 'gather', gatherType: 'tree' }], ['minera', { working: true, state: 'gather', gatherType: 'gold' }], ['colhe', { working: true, state: 'gather', gatherType: 'farm' }], ['constroi', { working: true, state: 'build' }], ['carrega', { carry: 10, carryType: 'wood' }]].map(([n, c]) => [n, 5, c]);
  for (const [nome, tipo, min, extra] of UMA) for (let era = min; era <= 5; era++) for (const team of [0, 1]) for (const face of [1, -1]) for (const [pose, depois, campos] of tipo === 'villager' ? [...POSE, ...OBRA] : POSE) {
    const id = ['egito', 'eras', nome, 'era' + era, 't' + team, face > 0 ? 'dir' : 'esq', pose].join('/');
    peca(id, 640, 640, 2, () => {
      limpar(era);
      const civ = G.civ; G.civ = ['egypt', 'egypt'];
      const u = addUnit(tipo, X + 0.5, Y + 0.5, team);
      Object.assign(u, { id: 1, face, stance: 'none', era, fem: false }, extra);
      const esc = cam.zoom; cam.zoom = 0.01; G.time = T0; drawUnit(u); cam.zoom = esc;
      ctx.clearRect(0, 0, 640, 640);
      Object.assign(u, campos); G.time = T0 + depois; if (campos.walking) u.x += 0.02;
      drawUnit(u);
      G.civ = civ;
    });
    PECAS.get(id).centro = [X + 0.5, Y + 0.5];
  }
  // Canga com cestos e Burro com alforjes (aprovação 054): camponês e camponesa parados, andando e lutando com a carga
  const CARGA = [['parado', 5, {}], ['anda', 0.1, { walking: true }], ['luta', 5, { attackAnim: 0.2, state: 'attack' }]];
  for (const [nome, haul, min] of [['canga', 'wheelbarrow', 2], ['burro', 'cart', 4]]) for (let era = min; era <= 5; era++) for (const fem of [false, true]) for (const team of [0, 1]) for (const face of [1, -1]) for (const [pose, depois, campos] of CARGA) {
    const id = ['egito', 'eras', nome, fem ? 'camponesa' : 'campones', 'era' + era, 't' + team, face > 0 ? 'dir' : 'esq', pose].join('/');
    peca(id, 640, 640, 2, () => {
      limpar(era);
      const civ = G.civ; G.civ = ['egypt', 'egypt'];
      const u = addUnit('villager', X + 0.5, Y + 0.5, team);
      Object.assign(u, { id: 1, face, stance: 'none', era, fem, haul, carry: 20, carryType: 'wood' });
      const esc = cam.zoom; cam.zoom = 0.01; G.time = T0; drawUnit(u); cam.zoom = esc;
      ctx.clearRect(0, 0, 640, 640);
      Object.assign(u, campos); G.time = T0 + depois; if (campos.walking) u.x += 0.02;
      drawUnit(u);
      G.civ = civ;
    });
    PECAS.get(id).centro = [X + 0.5, Y + 0.5];
  }
  for (const era of [3, 4, 5]) for (const team of [0, 1]) {
    const id = ['egito', 'estabulo', 'era' + era, 't' + team].join('/'), s = BUILDINGS.stable.size;
    peca(id, 720, 720, 1.5, () => { limpar(era); const b = addBuilding('stable', X, Y, team, 1); Object.assign(b, { id: 1, era, egypt: true }); drawBuildingCached(b); }, 0.5);
    PECAS.get(id).centro = [X + s / 2, Y + s / 2];
  }
}

// ---------- Egito jogável: o que o lado Egito mostra na partida (ids egito/jogo/*) ----------
// Fica no FIM da lista para não mudar a ordem (e a impressão) das peças que já existiam.
// Não usa os módulos egípcios direto: liga o lado Egito (G.civ) e desenha pelo mesmo caminho do jogo.
const NO_EGITO = ['egypt', 'egypt'];
// liga o lado Egito só enquanto a peça (ou as peças criadas por `criar`) é desenhada
function comoEgito(criar) {
  const antes = new Set(PECAS.keys());
  criar();
  for (const [id, p] of PECAS) if (!antes.has(id)) {
    const desenhar = p.desenhar;
    p.desenhar = () => { const civ = G.civ; G.civ = NO_EGITO; try { desenhar(); } finally { G.civ = civ; } };
  }
}
// tropa desenhada por egypt-art.js: o 1º desenho marca quando ela nasceu; depois 0 = andando, 5 s = parada
const DE_EGYPT_ART = ['scout', 'warden', 'soldier', 'swordsman', 'archer', 'skirmisher', 'cavalry', 'horsearcher', 'healer', 'templar', 'champion', 'royalknight', 'crossbow', 'arquebus'];
// e as desenhadas por units-art.js com as peças do Egito (todas as poses)
const DE_FIGURA = ['priest', 'ram', 'catapult', 'warcamel', 'oxcart', 'donkeycart', 'warelephant', 'tamepanther', 'warpanther', 'axeman', 'slinger', 'paveser', 'greatsword', 'blackknight'];
const EG_PREDIOS = ['keep', 'camp', 'house', 'store', 'farm', 'mill', 'mine', 'market', 'barracks', 'archery', 'blacksmith', 'chapel', 'stable', 'tower', 'stonetower', 'watch', 'siege', 'corral', 'temple', 'mon_abund', 'mon_guerra', 'mon_saber', 'citadel', 'beasthouse', 'tavern', 'dock', 'library'];
const niveisDe = t => TROOPS[t] ? TROOPS[t].tiers.map((_, k) => k) : [undefined];

function tropaEgipcia(id, tipo, { era, team = 0, face = 1, tier, depois, campos }) {
  peca(id, 640, 640, 2, () => {
    limpar(era);
    const u = addUnit(tipo, X + 0.5, Y + 0.5, team);
    Object.assign(u, { id: 1, face, stance: 'none', era }, tier !== undefined && { tier });
    const esc = cam.zoom; cam.zoom = 0.01; G.time = T0; drawUnit(u); cam.zoom = esc;
    ctx.clearRect(0, 0, 640, 640);
    Object.assign(u, campos); G.time = T0 + depois;
    drawUnit(u);
  }, 0.75);
  PECAS.get(id).centro = [X + 0.5, Y + 0.5];
}

const predioEg = (tipo, o) => predio(tipo, { ...o, pre: 'egito/jogo' });

function egitoJogavel() {
  comoEgito(() => {
    const J = 'egito/jogo';
    // construções
    for (const tipo of EG_PREDIOS.filter(t => BUILDINGS[t])) {
      const eras = ERAS.filter(e => e >= (BUILDINGS[tipo].age || 1));
      for (const era of eras) {
        for (const team of [0, 1]) for (let model = 0; model < (MODELS[tipo] || 1); model++) predioEg(tipo, { era, team, model });
        if (tipo !== 'farm') predioEg(tipo, { era, flip: true });
        for (const dano of [1, 2]) predioEg(tipo, { era, dano });
        for (const obra of [0.08, 0.45, 0.68, 0.93]) predioEg(tipo, { era, obra });
        predioEg(tipo, { era, tec: true, masonry: era >= 3 ? 3 : 0 });
        if (tipo === 'mine') predioEg(tipo, { era, ore: 'stone' });
        const id = [J, 'predio', tipo, 'era' + era, 'ruina'].join('/');
        peca(id, 720, 720, 1.5, () => { limpar(era); style.seed = seedOf(1); drawRuinArt({ kind: 'ruin', x: X, y: Y, size: BUILDINGS[tipo].size, type: tipo, seed: 1, flip: false, model: 0, era, t: 1, duration: Infinity, egypt: true, team: 0 }, era); }, 0.5);
        PECAS.get(id).centro = [X + BUILDINGS[tipo].size / 2, Y + BUILDINGS[tipo].size / 2];
      }
    }
    predioEg('beasthouse', { era: 4, pen: ['tamepanther', 'tamepanther'], nome: 'leopardos' });
    predioEg('corral', { era: 4, pen: ['tameelephant', 'tamecamel'], nome: 'guardados' });
    // cerca, muralha, portões e roças: os mesmos recintos do medieval
    muros('egito/jogo');
    // tropas
    for (const tipo of DE_EGYPT_ART.filter(t => UNITS[t])) for (const era of ERAS.filter(e => e >= ERA_DE(tipo))) for (const tier of niveisDe(tipo)) for (const team of [0, 1]) for (const face of [1, -1])
      for (const [nome, depois, campos] of [['parado', 5, {}], ['anda', 0, {}], ['golpe', 5, { attackAnim: 0.2 }], ['pronto', 5, { state: 'attack', cooldown: 0.1 }]])
        tropaEgipcia([J, tipo, 'era' + era, tier === undefined ? '' : 'nivel' + tier, 't' + team, face > 0 ? 'dir' : 'esq', nome].filter(Boolean).join('/'), tipo, { era, team, face, tier, depois, campos });
    for (const tipo of DE_FIGURA.filter(t => UNITS[t])) for (const era of ERAS.filter(e => e >= ERA_DE(tipo))) for (const tier of niveisDe(tipo)) for (const team of [0, 1]) for (const [nome, campos, instante] of POSES)
      figura([J, tipo, 'era' + era, 't' + team, tier === undefined ? '' : 'nivel' + tier, nome].filter(Boolean).join('/'), tipo, { era, team, instante, campos: { ...campos, ...(tier !== undefined && { tier }) } });
    for (const era of ERAS) for (const fem of [false, true]) {
      const quem = fem ? 'camponesa' : 'campones';
      for (const [nome, campos, instante] of [...POSES, ...ALDEAO]) figura([J, 'villager', 'era' + era, quem, nome].join('/'), 'villager', { era, instante, campos: { ...campos, fem } });
      figura([J, 'villager', 'era' + era, quem, 'vermelho'].join('/'), 'villager', { era, team: 1, campos: { fem } });
    }
    // barcos
    for (const tipo of ['fishboat', 'galley', 'fireship', 'siegeship', 'transport']) {
      const niveis = SHIPS[tipo] ? SHIPS[tipo].tiers.map((_, k) => k) : [undefined];
      for (const tier of niveis) for (const era of ERAS.filter(e => e >= Math.max(2, ERA_DE(tipo)))) for (const team of [0, 1]) for (let dir = 0; dir < 16; dir++)
        figura([J, 'navio', tipo, 'era' + era, 't' + team, tier === undefined ? '' : 'nivel' + tier, 'dir' + dir].filter(Boolean).join('/'), tipo, { era, team, z: 1.5, campos: { dir, walking: true, ...(tier !== undefined && { tier }), ...(tipo === 'transport' && { cargo: Array.from({ length: 10 }, () => ({ type: 'soldier', hp: 1, dead: true })) }) } });
    }
    // tropas com pesquisa que muda o desenho, e o Sem carregando relíquia
    for (const era of ERAS.filter(e => e >= ERA_DE('ram'))) for (const [nome, campos, instante] of POSES) figura([J, 'ram', 'era' + era, 'sapadores-reais', nome].join('/'), 'ram', { era, instante, tec: { royalsappers: true }, campos });
    for (const era of ERAS.filter(e => e >= ERA_DE('catapult'))) for (const [nome, campos, instante] of POSES) figura([J, 'catapult', 'era' + era, 'reforcada', nome].join('/'), 'catapult', { era, instante, tec: { counterweight: true }, campos });
    for (const era of ERAS.filter(e => e >= ERA_DE('healer'))) for (const [nome, depois] of [['parado', 5], ['anda', 0]]) tropaEgipcia([J, 'healer', 'era' + era, 'reliquia', nome].join('/'), 'healer', { era, depois, campos: { relic: 'crown' } });
    // as cinco unidades de "três por construção" (aprovação 053), antes dos tiros: o fim da lista deixa o estado que os ícones esperam
    for (const tipo of ['priestess', 'bearer', 'reader', 'runner', 'climber'].filter(t => UNITS[t])) for (const era of ERAS.filter(e => e >= ERA_DE(tipo))) for (const team of [0, 1]) for (const face of [1, -1])
      for (const [nome, depois, campos] of [['parado', 5, {}], ['anda', 0, {}], ['golpe', 5, { attackAnim: 0.2 }], ['pronto', 5, { state: 'attack', cooldown: 0.1 }]])
        tropaEgipcia([J, tipo, 'era' + era, 't' + team, face > 0 ? 'dir' : 'esq', nome].join('/'), tipo, { era, team, face, depois, campos });
    // o que o lado Egito atira
    const tx = X + 4, ty = Y - 2;
    for (const [nome, tipo, atirar] of [['composto', 'crossbow', u => shootArrow(X, Y, tx, ty, u)], ['fundeiro', 'arquebus', u => shootArrow(X, Y, tx, ty, u)], ['bastao', 'slinger', u => shootArrow(X, Y, tx, ty, u)], ['azagaia', 'paveser', u => shootArrow(X, Y, tx, ty, u)], ['bastiao', 'stonetower', u => shootArrow(X, Y, tx, ty, u)], ['fogo', 'fireship', u => shootFlame(u, tx, ty)], ['chuva-torre-assalto', 'catapult', u => shootSiege(u, tx, ty)], ['chuva-torre-flutuante', 'siegeship', u => shootSiege(u, tx, ty)]]) {
      if (!(UNITS[tipo] || BUILDINGS[tipo])) continue;
      for (const k of [0.15, 0.5, 0.85]) {
        const id = [J, 'tiro', nome, k].join('/');
        peca(id, 800, 600, 2, () => {
          limpar(4);
          atirar(BUILDINGS[tipo] ? addBuilding(tipo, X, Y, 0, 1) : Object.assign(addUnit(tipo, X, Y, 0), { id: 1, face: 1 }));
          for (const f of G.effects) drawShot(f, k);
        }, 0.6);
        PECAS.get(id).centro = [X + 2, Y - 1];
      }
    }
    // leopardo selvagem e morto
    for (const [nome, { agua, ...campos }, instante = 0] of BICHO) {
      if (agua) continue;
      const id = [J, 'leopardo', nome].join('/');
      peca(id, 400, 400, 2, () => { limpar(); const a = addAnimal('panther', X + 0.5, Y + 0.5); Object.assign(a, { id: 1, face: 1 }, campos); G.time = T0 + instante; drawAnimal(a); }, 0.75);
      PECAS.get(id).centro = [X + 0.5, Y + 0.5];
    }
    peca(J + '/leopardo/carcaca', 400, 400, 2, () => { limpar(); const r = addResource('carcass', X, Y); Object.assign(r, { id: 1, from: 'panther', rotT: 0, amount: ANIMALS.panther.food }); drawResource(r); }, 0.75);
    PECAS.get(J + '/leopardo/carcaca').centro = [X + 0.5, Y + 0.5];
  });
}

// Botões: o ícone que o lado Egito vê (criado na hora por icon(), como no jogo)
function iconesEgipcios() {
  const civ = G.civ, era = G.age;
  G.civ = NO_EGITO; G.age = [5, 5, 5];
  try {
    const antes = new Set(Object.keys(ICONS));
    for (const nome of [...EG_PREDIOS, 'palisade', 'wall', 'gate', 'stonegate', 'widegate', 'widestonegate', ...DE_EGYPT_ART, ...DE_FIGURA, 'villager', 'fishboat', 'galley', 'fireship', 'siegeship', 'transport', 'cannonship', 'wargalley', 'galleass', 'heavyfire', 'transport2', 'transport3']) { semente('icone/eg/' + nome); icon(nome); }
    return Object.keys(ICONS).filter(n => !antes.has(n)).map(n => 'icone/' + n);
  } finally { G.civ = civ; G.age = era; }
}

// ---------- cenas de terreno (tela inteira do jogo) ----------
const CENAS = ['chao', 'relevo', ...Array.from({ length: 8 }, (_, i) => 'chao/' + i), 'relevo/0', 'relevo/1'];

export function preparar() {
  montarArena();          // registra as peças egípcias em UNITS
  propsDaArena = window.game.G.egypt.props.map(p => ({ art: p.art || 'pyramid', size: p.size }));
  montarVitrine(1);       // estado limpo de vitrine (não salva, IA parada)
  window.game.app.paused = true;
  PECAS.clear();
  construcoes(); muros(); unidades(); pesquisas(); animais(); recursos(); efeitos(); guardas(); egito(); sombras(); egitoJogavel();
  const comuns = Object.keys(ICONS).map(n => 'icone/' + n);
  return [...PECAS.keys(), ...comuns, ...iconesEgipcios(), ...CENAS.map(c => 'cena/' + c)];
}

let tela = null;
function pintar(id) {
  const p = PECAS.get(id);
  if (!p) throw new Error('peça desconhecida');
  tela ||= document.createElement('canvas');
  tela.width = p.w; tela.height = p.h;
  const antes = { view: { ...view }, cam: { ...cam } };
  setContext(tela.getContext('2d', { willReadFrequently: true }));
  try {
    semente(id);
    view.w = p.w; view.h = p.h; view.dpr = 1; style.cache = false;
    cam.zoom = p.z; cam.x = 0; cam.y = 0;
    const [sx, sy] = worldToScreen(...p.centro);
    cam.x = (sx - p.w / 2) / p.z; cam.y = (sy - p.h * p.base) / p.z;
    p.desenhar();
    return ctx.getImageData(0, 0, p.w, p.h);
  } finally {
    setContext(canvas.getContext('2d'));
    style.cache = true;
    Object.assign(view, antes.view); Object.assign(cam, antes.cam);
  }
}

// Impressão digital da imagem (FNV sobre os pixels) e avisos: vazia ou cortada na borda
export function medir(ids) {
  return ids.map(id => {
    try {
      if (id.startsWith('icone/')) { semente(id); const s = String(ICONS[id.slice(6)]); return [id, texto(s), '']; }
      const img = pintar(id), px = new Uint32Array(img.data.buffer), { width: w, height: h } = img;
      let a = 2166136261, b = 0, cheio = 0, borda = false;
      for (let i = 0; i < px.length; i++) {
        const v = px[i];
        a = Math.imul(a ^ v, 16777619); b = Math.imul(b + v + i, 2246822519);
        if (v >>> 24) { cheio++; const x = i % w, y = (i / w) | 0; if (!x || !y || x === w - 1 || y === h - 1) borda = true; }
      }
      return [id, `${w}x${h}:${(a >>> 0).toString(16)}:${(b >>> 0).toString(16)}`, !cheio ? 'vazia' : borda ? 'cortada' : ''];
    } catch (e) { return [id, 'ERRO', String(e.message || e)]; }
  });
}
function texto(s) {
  let a = 2166136261;
  for (let i = 0; i < s.length; i++) a = Math.imul(a ^ s.charCodeAt(i), 16777619);
  return s.length + ':' + (a >>> 0).toString(16);
}

export function imagem(id) {
  if (id.startsWith('icone/')) { const s = String(ICONS[id.slice(6)]); return (s.match(/data:image\/[^"')]+/) || [null])[0]; }
  if (id.startsWith('cena/')) return null;
  const img = pintar(id);
  tela.getContext('2d').putImageData(img, 0, 0);
  return tela.toDataURL();
}

// Cena inteira: monta a aba da vitrine e deixa o jogo desenhar até o chão ficar pronto
export async function cena(id) {
  semente(id);
  const [, secao, n] = id.split('/');
  montarVitrine(3, false, secao);
  if (n !== undefined) {   // centra a câmera no pedaço n (o rótulo fica no canto de baixo dele)
    const l = G.showcaseLabels[+n], c = secao === 'relevo' ? 14 : 7;
    cam.zoom = secao === 'relevo' ? 0.52 : 0.66; cam.x = (l.x - l.y) * 32; cam.y = (l.x + l.y - 2 * c) * 16;
  }
  window.game.app.paused = true;
  const quadro = () => new Promise(r => requestAnimationFrame(r));
  for (let i = 0; i < 90; i++) { G.time = T0; await quadro(); }
  G.time = T0; render();
  return canvas.toDataURL();
}
