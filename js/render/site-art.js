// =====================================================================
// OBRA, DANO E RUÍNA em curva (redesenho, fase 12; peças de build-kit.js)
// Comuns a todas as construções: a planta de cada tipo (SITE) segue a do desenho pronto, para a
// obra crescer no lugar certo e a ruína sobrar no mesmo lugar. O material diz a era:
//   I paus amarrados · II tábuas · III pedra embaixo, enxaimel em cima · IV e V pedra em fiadas
// Obra em etapas: marcação com cordas, alicerce, paredes com andaime, armação do telhado.
// Muralhas e portões em obra ficam em wall-art.js (a peça encaixa na vizinha).
// =====================================================================
import { drawEgyptFarmRuin } from './egypt-fields.js';
import { ctx } from './draw.js';
import { BEAM, DRUM, GRAY, HONEY, OUT, P, R, SLATE, THATCH, TILE, PLASTER, barrel, beam, face, flat, lathe, lerp, lid, lit, log, near, oval, pen, rock, scene, shape, soil, stake, stones, tone, trace, under, wallFace } from './build-kit.js';
import { PLANK, SHINGLE, planks } from './homes-art.js';
import { block } from './trade-art.js';

// Planta: [x, y, largura, fundo, altura da parede, forma]; casas a partir do canto do lote
// forma: r = torre redonda, w = torre de vigia (quatro pés), a = recinto aberto, q = torre quadrada (os dois sem telhado)
const SITE = {
  keep: [0.5, 0.5, 3, 3, 28], camp: [0.5, 0.5, 3, 3, 28], house: [0.42, 0.28, 1.14, 1.26, 21], store: [0.24, 0.34, 1.46, 1.14, 24], barracks: [0.3, 0.3, 2.3, 1.3, 28], archery: [0.3, 0.3, 2.2, 1.2, 26], stable: [0.28, 0.3, 1.6, 1.9, 26],
  tavern: [0.25, 0.3, 2.1, 1.3, 28], blacksmith: [0.2, 0.2, 1.4, 1.1, 24], masonry: [0.2, 0.2, 1.4, 1.1, 24], siege: [0.28, 0.28, 2.4, 1.3, 30], library: [0.22, 0.24, 1.5, 1.1, 28], chapel: [0.46, 0.22, 1.04, 1.3, 26], temple: [0.42, 0.42, 2.1, 2.1, 38], market: [0.28, 0.3, 2.3, 1.2, 24],
  mill: [0.46, 0.46, 0.84, 0.84, 42, 'r'], sawmill: [0.3, 0.3, 1.3, 1.2, 18], mine: [0.2, 0.2, 0.56, 0.56, 14], deepmine: [0.4, 0.3, 1.2, 1.2, 22], deepquarry: [0.4, 0.3, 1.2, 1.2, 22], dock: [0.36, 0.28, 1.5, 1.1, 24], outpost: [0.4, 0.4, 1.4, 1.1, 26],
  tower: [0.18, 0.18, 0.62, 0.62, 38, 'r'], stonetower: [0.16, 0.16, 0.66, 0.66, 40, 'q'], watch: [0.24, 0.24, 0.52, 0.52, 46, 'w'], fold: [0.32, 0.32, 1.6, 0.9, 20], corral: [0.48, 0.44, 2.4, 1.36, 28], beasthouse: [0.8, 0.3, 2.6, 1.3, 30],
  citadel: [0.55, 0.55, 4.9, 4.9, 32, 'a'], mon_abund: [1, 1, 4, 4, 26, 'a'], mon_guerra: [0.6, 0.6, 4.8, 4.8, 32, 'a'], mon_saber: [1, 1, 4, 4, 32, 'a'],
};
// Egito (b.egypt): sem telhado de duas águas nem telha; a Casa do governador é um recinto que ocupa o lote todo
const EG_KEEP = [30, 30, 42, 52, 60], EG_STONE = ['#c9915a', '#c9915a', '#dfbd85', '#ead29e', '#f1dfb4'];
let egy = false;
// Casa e Armazém egípcios: a planta segue egypt-houses.js, era por era e modelo por modelo, em casas a partir do
// centro do lote. box [x0, x1, y0, y1, h] = corpo; low/towers = volumes menores ou mais altos; behind = volume atrás do corpo; vaults [x0, x1] =
// abóbadas (arco no lugar das vigas); silos [x, y, raio, altura]; yard = muro do quintal; form 'w' = só esteios
const HH = [18, 22, 26, 27], YARD = 0.96, each = f => HH.map((h, i) => f(h, i + 1));
const PYLONS = [[-1.45, -0.9, 2.44, 2.92, 40], [0.9, 1.45, 2.44, 2.92, 40]];   // torrinhas do portão dos Monumentos
const EG_PLAN = {
  house: [
    [...each(h => ({ box: [-0.72, 0.62, -0.78, 0.42, h] })), { box: [-0.62, 0.52, -0.76, -0.04, 28], yard: YARD }],
    [...each((h, e) => { const H = h + (e >= 3 ? 7 : 3); return { box: [-0.9, 0.18, -0.74, 0.44, H], low: [[0.18, 0.78, -0.64, 0.2, Math.round(H * (e >= 3 ? 0.45 : 0.56))]] }; }), { box: [-0.66, -0.04, -0.74, 0.02, 44], low: [[-0.04, 0.54, -0.64, -0.14, 22]], yard: YARD }],
    [...each(h => ({ box: [-0.84, 0.78, -0.62, 0.2, h], low: [[-0.08, 0.52, 0.2, 0.58, h - 2]] })), { box: [-0.66, 0.52, -0.76, -0.08, 34], yard: YARD }],
  ],
  store: [
    [
      { box: [-0.8, 0.72, -0.8, 0, 22], form: 'w' },
      { box: [-0.82, 0.74, -0.8, 0.36, 18], vaults: [[-0.82, -0.04], [-0.04, 0.74]], rise: 13 },
      { box: [-0.9, 0.18, -0.82, 0.34, 22], vaults: [[-0.9, -0.36], [-0.36, 0.18]], rise: 11, towers: [[0.18, 0.8, -0.62, 0.42, 42]] },
      { box: [-0.86, 0.76, -0.8, 0.36, 21], vaults: [[-0.86, -0.32], [-0.32, 0.22], [0.22, 0.76]], rise: 11 },
      { box: [-0.48, 0.42, -0.8, 0.3, 28], vaults: [[-0.48, 0.42]], rise: 17, towers: [[-0.92, -0.48, -0.4, 0.3, 44], [0.42, 0.86, -0.4, 0.3, 44]] },
    ],
    [
      { box: [-0.82, 0.2, -0.76, 0.42, 18] },
      { box: [-0.82, 0.2, -0.76, 0.42, 24] },
      { box: [-0.86, 0.76, -0.86, -0.18, 40] },
      { box: [-0.86, -0.12, -0.7, 0.2, 32], silos: [[0.5, -0.45, 0.22, 33], [0.55, 0.2, 0.22, 33]] },
      { box: [-0.88, -0.14, -0.86, 0.02, 44], silos: [[0.44, -0.62, 0.27, 50], [0.54, -0.06, 0.27, 45], [0.62, 0.52, 0.23, 34]] },
    ],
  ],
  // Celeiro (egypt-fields.js): modelo 0 patamar, silos redondos e escada; modelo 1 pátio murado com as tulhas
  mill: [
    [
      { box: [-0.8, 0.33, -0.82, -0.32, 9], form: 'w', silos: [[-0.55, -0.55, 0.21, 28], [0.08, -0.6, 0.21, 28]] },
      { box: [-0.84, 0.36, -0.84, -0.32, 8], form: 'n', silos: [[-0.55, -0.58, 0.27, 32], [0.08, -0.58, 0.27, 32]], low: [[0.56, 0.78, -0.82, -0.62, 29]] },
      ...[[7, 32, 32, 32], [10, 34, 44, 34], [13, 36, 52, 36]].map(([p, a, b, c]) => ({ box: [-0.9, 0.46, -0.9, -0.3, p], form: 'n', silos: [[-0.66, -0.6, 0.215, p + a], [-0.22, -0.6, 0.215, p + b], [0.22, -0.6, 0.215, p + c]], low: [[0.56, 0.78, -0.82, -0.62, p + c - 3]] })),
    ].map(e => ({ ...e, grain: [-0.3, 0.26] })),
    [
      { box: [-0.7, 0.38, -0.66, -0.26, 6], form: 'n', silos: [[-0.46, -0.46, 0.24, 13], [0.14, -0.46, 0.24, 13]], yard: YARD, wall: 5 },
      ...[[6, -0.72, 0.48, 15], [7, -0.76, 0.62, 19], [8, -0.76, 0.62, 22], [8, -0.76, 0.62, 25]].map(([wall, x0, x1, h], i) => ({ box: [x0, x1, -0.72, -0.22, h], form: 'n', yard: YARD, wall, gate: i > 1 ? 0.37 : 0, })),
    ].map(e => ({ ...e, grain: [-0.08, 0.1] })),
  ],
  // Mina e Mercado (egypt-trade.js); a Era I usa o desenho da II. Mina: só o portal na boca da jazida.
  // Mercado: a obra sobe o salão do fundo inteiro, numa peça só (as torres e alas entram na pronta)
  mine: [[16, 16, 20, 24, 28].map(h => ({ box: [-0.36, 0.24, -0.22, 0.2, h], form: 'n' }))],
  market: [[28, 28, 36, 40, 44].map(h => ({ box: [-1.22, 1.1, -1.34, -0.55, h], form: 'n' }))],
  // Quartel e Campo de arqueiros (egypt-army.js). Quartel IV–V: salão entre as duas torres
  barracks: [[
    ...[[24, -1.2, -0.16], [24, -1.2, -0.16], [40, -1.22, -0.42]].map(([h, y0, y1]) => ({ box: [-1.18, 1.12, y0, y1, h], form: 'n' })),
    ...[[45, 46], [37, 54]].map(([h, t]) => ({ box: [-0.73, 0.73, -1.18, -0.3, h], towers: [[-1.25, -0.71, -1.02, -0.14, t], [0.71, 1.25, -1.02, -0.14, t]], form: 'n' })),
  ]],
  archery: [[26, 26, 38, 46, 56].map((h, i) => ({ box: [-1.24, -0.34, -1.22, -0.14, h], low: i > 1 ? [[-0.38, 1.26, -1.18, -0.54, [33, 35, 37][i - 2]]] : [], form: 'n' }))],
  // Forja e Santuário (egypt-craft.js). Forja: oficina à esquerda e forno (II) ou chaminé à direita
  blacksmith: [[
    ...[24, 24].map(h => ({ box: [-0.94, -0.2, -0.86, 0.02, h], low: [[0.34, 0.94, -0.8, -0.2, 26]], form: 'n' })),
    ...[[31, 40], [35, 46], [37, 54]].map(([h, c]) => ({ box: [-0.94, -0.2, -0.86, 0.02, h], towers: [[0.42, 0.94, -0.82, -0.3, c]], form: 'n' })),
  ]],
  // Estábulo de bigas (egypt-stable.js), a partir da Era III. IV: portão alto no meio; V: pavilhão e ala em L
  stable: [(() => {
    const III = { box: [-1.28, 1.28, -1.28, -0.45, 42], form: 'n' };
    return [III, III, III,
      { box: [-1.36, 1.36, -1.28, -0.45, 44], towers: [[-0.36, 0.36, -1.28, -0.37, 60]], form: 'n' },
      { box: [-0.46, 1.34, -1.3, -0.45, 48], towers: [[-1.34, -0.46, -1.3, -0.45, 78]], low: [[-1.34, -0.46, -0.45, 0.72, 38]], form: 'n' }];
  })()],
  // Cercado (egypt-corral.js), a partir da Era III: o estábulo sobe no fundo; o muro do pátio entra na pronta.
  // III um bloco; IV e V duas alas com o pavilhão no meio
  corral: [(() => {
    const III = { box: [-2.32, 2.32, -2.32, -1.3, 30], form: 'n' };
    const alas = (x, h, H) => ({ box: [-2.32, -x, -2.32, -1.3, h], low: [[x, 2.32, -2.32, -1.3, h]], towers: [[-x, x, -2.32, -1.2, H]], form: 'n' });
    return [III, III, III, alas(0.55, 34, 50), alas(0.6, 46, 66)];
  })()],
  // Torre e Vigia (egypt-towers.js). Torre V: torreão sobre o corpo largo. Vigia II: só os esteios
  tower: [[[36, 0.34], [36, 0.34], [40, 0.32], [50, 0.35]].map(([h, w]) => ({ box: [-w, w, -w, w, h], form: 'n' })).concat({ box: [-0.37, 0.37, -0.37, 0.37, 42], towers: [[-0.19, 0.19, -0.19, 0.19, 76]], form: 'n' })],
  // Bastião (egypt-bastion.js): redondo, então a obra e a ruína usam as peças em anel (round*)
  stonetower: [Array(5).fill({ box: [-DRUM.R0, DRUM.R0, -DRUM.R0, DRUM.R0, DRUM.H], form: 'r', round: true })],
  watch: [[[48, 0.3, 'w'], [48, 0.3, 'w'], [52, 0.24, 'n'], [56, 0.25, 'n'], [62, 0.27, 'n']].map(([h, w, form]) => ({ box: [-w, w, -w, w, h], form }))],
  // Oficina de cerco (egypt-siegeshop.js), a partir da Era III. IV: portão entre duas torres; V: nave alta e duas alas
  siege: [(() => {
    const III = { box: [-1.32, 0.22, -1.3, -0.42, 40], low: [[0.26, 1.34, -1.28, -0.4, 31]], form: 'n' };
    return [III, III, III,
      { box: [-0.7, 0.54, -1.12, -0.48, 46], towers: [[-1.24, -0.7, -1.12, -0.42, 70], [0.54, 1.08, -1.12, -0.42, 70]], form: 'n' },
      { box: [-0.7, 0.44, -1.18, -0.36, 64], low: [[-1.36, -0.7, -1.08, -0.46, 40], [0.44, 1.16, -1.08, -0.46, 40]], form: 'n' }];
  })()],
  // Templo em terraços (egypt-temple.js), a partir da Era IV. IV: um andar e o santuário; V: dois andares e o santuário
  temple: [(() => {
    const andar = { box: [-1.36, 1.36, -1.36, 0.7, 25], form: 'n', nested: true };
    const IV = { ...andar, towers: [[-0.86, 0.86, -1.17, -0.16, 56]] };
    return [IV, IV, IV, IV, { ...andar, towers: [[-1.08, 1.08, -1.21, 0.12, 51], [-0.74, 0.74, -0.98, -0.43, 82]] }];
  })()],
  // Monumentos (egypt-monuments.js), só na Era V. Obelisco e Colosso: o muro do pátio em volta, a peça sobe por dentro
  // dele e as torrinhas do portão por cima. Pirâmide: em degraus
  mon_abund: [(() => { const P_ = { box: [-2.85, 2.85, -2.85, 2.85, 15], form: 'n', nested: 'all', towers: [[-0.9, 0.9, -0.9, 0.9, 46], [-0.46, 0.46, -0.46, 0.46, 180]], low: PYLONS }; return [P_, P_, P_, P_, P_]; })()],
  mon_guerra: [(() => { const P_ = { box: [-2.85, 2.85, -2.85, 2.85, 15], form: 'n', nested: 'all', towers: [[-1.02, 1.02, -1.3, 1.15, 16], [-0.9, 0.9, -1.24, -0.15, 160]], low: PYLONS }; return [P_, P_, P_, P_, P_]; })()],
  mon_saber: [(() => { const P_ = { box: [-2.5, 2.5, -2.5, 2.5, 30], form: 'n', nested: 'all', towers: [[-1.8, 1.8, -1.8, 1.8, 72], [-1.12, 1.12, -1.12, 1.12, 116], [-0.45, 0.45, -0.45, 0.45, 160]] }; return [P_, P_, P_, P_, P_]; })()],
  // Fortaleza de fronteira (egypt-fortress.js), Eras IV e V: recinto com o prédio no meio ('a') e as torres.
  // IV ocupa o miolo; V o lote inteiro. Torres: a de trás, as dos lados, as duas do portão e a da frente
  citadel: [(() => {
    const forte = (E, w, h, back, TH, G) => ({
      box: [-E, E, -E, E, h], form: 'a',
      towers: [[-E - w, -E + w, -E - w, -E + w, back], [-E - w, -E + w, E - w, E + w, TH], [E - w, E + w, -E - w, -E + w, TH],
        [-0.96, -0.42, E - 0.12, E + 0.42, G], [0.42, 0.96, E - 0.12, E + 0.42, G], [E - w, E + w, E - w, E + w, TH]],
    });
    const IV = forte(2.0, 0.42, 30, 30, 48, 56);
    return [IV, IV, IV, IV, forte(2.45, 0.46, 36, 24, 62, 68)];
  })()],
  // Casa das Feras (egypt-beasts.js), Eras IV e V: a casa das jaulas ao fundo e a torre do tratador
  beasthouse: [(() => {
    const casa = (h, t) => ({ box: [-1.04, 1.76, -1.72, -0.9, h], behind: [[-1.76, -1.04, -1.72, -0.82, t]], form: 'n' });
    const IV = casa(34, 57);
    return [IV, IV, IV, IV, casa(44, 62)];
  })()],
  // Acampamento de estrangeiros (egypt-camp.js). II–III: só as tendas; IV–V: casa dos capitães dentro do muro
  tavern: [(() => {
    const II = { box: [-1.2, 1.14, -1.14, 0.68, 26], form: 'n', tents: [[-0.68, -0.78, 0.48, 0.34], [0.7, -0.72, 0.4, 0.4], [-0.74, 0.4, 0.44, 0.26]] };
    return [II, II, II,
      { box: [-1.14, 0.3, -1.2, -0.58, 44], form: 'n', yard: 1.38, wall: 10 },
      { box: [-1.2, 0.36, -1.22, -0.52, 62], form: 'n', yard: 1.38, wall: 12 }];
  })()],
  // Porto do Nilo (egypt-dock.js). A obra e a ruína usam a planta vista de frente, como a Doca medieval usa uma só.
  // III ala alta à esquerda; IV duas torres e o corpo no meio; V ala alta, corpo e torre de sinal
  dock: [(() => {
    const II = { box: [-1.15, 0.4, -1.3, -0.25, 24] };
    return [II, II,
      { box: [-0.58, 0.45, -1.3, -0.2, 29], behind: [[-1.22, -0.58, -1.3, -0.2, 42]], form: 'n' },
      { box: [-0.66, -0.08, -1.3, -0.18, 33], behind: [[-1.3, -0.66, -1.3, -0.18, 46]], towers: [[-0.08, 0.56, -1.3, -0.18, 46]], form: 'n' },
      { box: [-0.78, 0.24, -1.3, -0.22, 39], behind: [[-1.34, -0.78, -1.3, -0.22, 52]], towers: [[0.32, 1.02, -1.0, -0.3, 72]], form: 'n' }];
  })()],
  // Serraria, Curral, Posto avançado, Pedreiros, Poço de ouro e Pedreira profunda (egypt-work.js)
  sawmill: [(() => {
    const III = { box: [-0.82, 0.28, -0.88, -0.56, 36], low: [[0.28, 0.72, -0.88, -0.56, 40]], form: 'n' }, II = { box: [-0.82, 0.66, -0.88, -0.56, 36], form: 'n' };
    return [II, II, III,
      { box: [-0.82, 0.24, -0.88, -0.56, 40], low: [[0.24, 0.74, -0.88, -0.56, 52]], form: 'n' },
      { box: [-0.56, 0.2, -0.88, -0.56, 44], towers: [[-0.92, -0.56, -0.88, -0.56, 58], [0.2, 0.76, -0.88, -0.56, 58]], form: 'n' }];
  })()],
  fold: [(() => {
    const II = { box: [-0.9, 0.9, -1.2, -0.86, 29], yard: 1.38, form: 'n' };
    return [II, II,
      { box: [-0.9, 0.56, -1.22, -0.86, 33], low: [[0.56, 1.22, -1.22, -0.86, 38]], yard: 1.38, form: 'n' },
      { box: [-1.08, 0.5, -1.22, -0.86, 36], low: [[0.5, 1.22, -1.22, -0.86, 50]], yard: 1.38, form: 'n' },
      { box: [-0.56, 0.46, -1.22, -0.86, 42], low: [[0.46, 1.22, -1.22, -0.86, 58]], silos: [[-1.04, -0.68, 0.26, 37]], yard: 1.38, form: 'n' }];
  })()],
  outpost: [(() => {
    const armazem = [0.62, 1.2, -1.16, -0.86, 28], II = { box: [-1.14, 0.14, -1.14, -0.3, 27], low: [armazem], yard: 1.38, form: 'n' };
    const comTorre = (h, t) => ({ box: [-0.62, 0.3, -1.14, -0.34, h], behind: [[-1.18, -0.6, -1.18, -0.6, t]], low: [armazem], yard: 1.38, form: 'n' });
    return [II, II, comTorre(31, 50), comTorre(33, 62), comTorre(36, 76)];
  })()],
  masonry: [(() => {
    const corpo = (h, a) => ({ box: [-0.82, 0.06, -0.88, -0.6, h], low: [[0.06, 0.66, -0.88, -0.6, a]], form: 'n' }), III = corpo(36, 38);
    return [III, III, III, corpo(42, 50), corpo(46, 58)];
  })()],
  deepmine: [[34, 34, 34, 34, 42].map(h => ({ box: [-0.9, 0.04, -0.9, -0.46, h], form: 'n' }))],
  deepquarry: [[32, 32, 32, 32, 42].map(h => ({ box: [-0.18, 0.72, -0.94, -0.54, h], form: 'n' }))],
  chapel: [[
    ...[34, 34, 34].map(h => ({ box: [-0.5, 0.46, -0.82, -0.02, h + 4], form: 'n' })),
    ...[[33, 48], [40, 58]].map(([h, t]) => ({ box: [-0.42, 0.42, -0.86, -0.04, h], towers: [[-0.88, -0.42, -0.34, 0.04, t], [0.42, 0.88, -0.34, 0.04, t]], form: 'n' })),
  ]],
  // Casa da Vida (egypt-library.js), a partir da Era III. IV: nave e duas alas; V: corpo largo com a nave em cima
  library: [(() => {
    const III = { box: [-0.92, 0.18, -0.88, -0.1, 44], low: [[0.22, 0.92, -0.82, -0.1, 28]], form: 'n' };
    return [III, III, III,
      { box: [-0.32, 0.32, -0.9, -0.06, 54], behind: [[-0.92, -0.34, -0.66, -0.06, 30]], low: [[0.34, 0.92, -0.66, -0.06, 30]], form: 'n' },
      { box: [-0.92, 0.92, -0.9, -0.12, 34], towers: [[-0.46, 0.46, -0.78, -0.34, 66]], nested: true, form: 'n' }];
  })()],
};
// Casa do governador: o recinto ocupa o lote; da Era II em diante, o pilono (ou a casa) na frente
const EG_GOV = [null, [[-0.95, 1.15, 0.6, 1.5, 24]], [[-1.7, -0.45, 1.2, 1.7, 34], [0.45, 1.7, 1.2, 1.7, 34]], [[-1.75, -0.5, 1.2, 1.75, 46], [0.5, 1.75, 1.2, 1.75, 46]], [[-1.75, -0.5, 1.15, 1.75, 56], [0.5, 1.75, 1.15, 1.75, 56]]];
const egPlan = b => Object.hasOwn(EG_PLAN, b.type) ? EG_PLAN[b.type][b.model || 0][(b.era || 1) - 1] : null;
const egSite = b => { const { box: [x0, x1, y0, y1, h], form } = egPlan(b), m = b.size / 2; return [x0 + m, y0 + m, x1 - x0, y1 - y0, h, form]; };
const STONY = { stonetower: 1, deepmine: 1, deepquarry: 1, masonry: 1 };
// Base da França na Era II (vila: casa comprida e torre de toras atrás, castle-art.js `manor`)
const manor = b => !b.egypt && !b.look && b.era === 2 && (b.type === 'keep' || b.type === 'camp');
const MANOR = [0.88, 1.38, 2.04, 1.24, 34], MANOR_TOWER = [-1.5, -0.7, -1.5, -0.7, 62], TIMBERS = '#96683f';
// torre de toras em obra ou partida: como `shell`, mas de tábuas em pé nas quatro paredes
function timberTower(x0, x1, y0, y1, h, wild = 0) {
  const k = steps(4, h, wild ? Math.max(3, h * 0.35) : h, wild), planks = M => { for (let s = 3.5; s < M.len; s += 4.4) pen([M(s, 0), M(s, h + 2)], 'rgba(40,20,12,.5)', 0.8); };
  course('L', x0, x1, y0 + 0.09, 0.09, k, tone(TIMBERS, 0.9), planks); course('R', y0 + 0.09, y1, x0 + 0.09, 0.09, k, tone(TIMBERS, 0.9), planks);
  course('R', y0, y1, x1, 0.09, [...k].reverse(), TIMBERS, planks); course('L', x0, x1, y1, 0.09, k, TIMBERS, planks);
}
const HOUSES = [SITE.house, [0.26, 0.28, 1.2, 1.28, 21], [0.24, 0.4, 1.46, 1, 21]], siteOf = b => manor(b) ? MANOR : b.egypt && egPlan(b) ? egSite(b) : b.egypt && (b.type === 'keep' || b.type === 'camp') ? [0.2, 0.2, 3.6, 3.6, EG_KEEP[(b.era || 1) - 1], b.era > 1 ? 'a' : undefined] : b.type === 'house' ? HOUSES[b.model || 0] : b.type === 'mill' && b.model ? [0.38, 0.38, 1, 1, 42] : b.type === 'store' && b.model ? [0.22, 0.24, 1.08, 1.32, 24] : SITE[b.type];   // modelos da Casa, do Moinho e do Depósito
const planta = b => { const s = b.size, [x, y, w, d, h, form] = siteOf(b) || [0.25, 0.25, s - 0.5, s - 0.5, 22]; return { x0: x - s / 2, y0: y - s / 2, x1: x + w - s / 2, y1: y + d - s / 2, w, d, h, form, s }; };
const stoneOf = era => egy ? EG_STONE[era - 1] : era >= 5 ? HONEY : era === 4 ? GRAY : '#a8a093';
const REED = '#c6a05e', WOOD = '#a9794a', PALE = '#c69a62', BURNT = '#3c2f2a', CLAY = '#6f5a3c';
const clamp = v => Math.max(0, Math.min(1, v));
// Altura do canteiro em px (barra de progresso e sombra)
export const siteHeight = b => { const p = planta(b); return p.h * clamp((b.progress - 0.12) / 0.6) + 8; };
export const siteBarH = b => siteHeight(b) + b.size * 15 + (b.progress > 0.74 && !planta(b).form ? Math.min(planta(b).w, planta(b).d) * 14 : 0) + 10;
export const siteBox = b => { const [x, y, w, d] = siteOf(b) || [0.25, 0.25, b.size - 0.5, b.size - 0.5]; return [x, y, w, d]; };

// ---------- parede de altura irregular ----------
// hs = altura de cada trecho, de trás para a frente; t = grossura para dentro. O topo e os degraus
// aparecem, então serve na parede de trás (vista por dentro) e na da frente.
export function course(side, a0, a1, at, t, hs, c, paint) {
  const n = hs.length, A = i => lerp(a0, a1, i / n), Q = (a, d, h) => side === 'L' ? P(a, at - d, h) : P(at - d, a, h), k = lit(side), k2 = lit(side === 'L' ? 'R' : 'L');
  const front = [Q(a0, 0, 0)], tops = [];
  hs.forEach((h, i) => {
    front.push(Q(A(i), 0, h), Q(A(i + 1), 0, h));
    tops.push([[Q(A(i), 0, h), Q(A(i + 1), 0, h), Q(A(i + 1), t, h), Q(A(i), t, h)], tone(c, 1.16)]);
    const next = i < n - 1 ? hs[i + 1] : 0;
    if (h > next) tops.push([[Q(A(i + 1), 0, next), Q(A(i + 1), 0, h), Q(A(i + 1), t, h), Q(A(i + 1), t, next)], tone(c, k2 * 0.96)]);
  });
  front.push(Q(a1, 0, 0));
  for (const [q] of tops) { trace(q); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke(); }
  for (const [q, col] of tops) shape(q, col, null, 1);
  const ys = front.map(p => p[1]);
  shape(front, flat(c, k, Math.min(...ys), Math.max(...ys)), () => paint && paint(face(side, a0, a1, at)), 1.6);
}
const rough = M => stones(M, 0, M.len, 0, 60, { row: 6, block: 9, all: 0.6 });
// Perfil em escada: `hi` no canto de trás, `lo` na ponta da frente
export const steps = (n, hi, lo, wild = 0) => Array.from({ length: n }, (_, i) => Math.max(2, Math.round((lerp(hi, lo, n > 1 ? i / (n - 1) : 0) + (R() - 0.5) * wild) / 6) * 6));
const lash = p => { pen([[p[0] - 2, p[1] + 0.8], [p[0] + 2, p[1] - 0.8]], OUT, 2.8); pen([[p[0] - 1.8, p[1] + 0.8], [p[0] + 1.8, p[1] - 0.8]], '#dcc08a', 1.5); };

// ---------- obra ----------
// Andaime de varas ao longo de uma parede, com pranchas e escada de mão
export function scaffold(axis, a0, a1, at, h, ladder) {
  const Q = (a, d, k) => axis === 'x' ? P(a, at + d, k) : P(at + d, a, k), D = 0.17, n = Math.max(1, Math.round((a1 - a0) / 0.75)), c = '#b98a55', A = i => lerp(a0, a1, i / n), levels = [];
  for (let k = 13; k <= h; k += 13) levels.push(k);
  if (!levels.length) levels.push(Math.max(6, h));
  const top = levels[levels.length - 1];
  for (let i = 0; i <= n; i++) beam([Q(A(i), 0, 0), Q(A(i), 0, top + 4)], 1.6, tone(c, 0.8));
  levels.forEach(k => {
    const q = [Q(a0 - 0.07, 0, k), Q(a1 + 0.07, 0, k), Q(a1 + 0.07, D, k), Q(a0 - 0.07, D, k)];
    shape(q.map(p => [p[0], p[1] + 1.5]), tone(c, 0.66), null, 1.4);
    shape(q, tone(c, 1.12), () => pen([Q(a0 - 0.07, D / 2, k), Q(a1 + 0.07, D / 2, k)], 'rgba(44,22,12,.5)', 0.7), 1.1);
  });
  beam([Q(a0, D, 1), Q(A(1), D, levels[0])], 1.1, tone(c, 0.88));
  for (let i = 0; i <= n; i++) { beam([Q(A(i), D, 0), Q(A(i), D, top + 6)], 1.8, c); if (near) for (const k of levels) lash(Q(A(i), D, k)); }
  if (ladder) { const f0 = lerp(a0, a1, 0.62), l = 0.09, e = D + 0.16, U = (s, t) => { const p = Q(f0 + s * l, e, 0), q = Q(f0 + s * l, D + 0.01, top + 5); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; }, m = Math.round(top / 4); for (let i = 1; i < m; i++) pen([U(-1, i / m), U(1, i / m)], OUT, 1.9), pen([U(-1, i / m), U(1, i / m)], '#d9b27c', 1); for (const s of [-1, 1]) beam([U(s, 0), U(s, 1)], 1.3, '#cda064'); }
}
// Parede de madeira em obra: soleira, esteios, frechal e o fechamento subindo
function framed(side, a0, a1, at, h, fill, era) {
  const M = face(side, a0, a1, at), n = Math.max(2, Math.round((a1 - a0) / 0.42)), w = M.len / n, c = era === 1 ? '#8f6a43' : era === 2 ? '#93653c' : BEAM, col = tone(c, side === 'L' ? 1.1 : 0.9), base = era === 3 ? 5 : era === 2 ? 3 : 0;
  if (base) wallFace(M, 0, base, '#a8a093', () => stones(M, 0, M.len, 0, base, { row: 5, block: 6 }), 1.6);
  if (fill > 0 && h > base + 5) {
    if (era === 3) { const m = Math.floor(fill * n + 0.01); for (let i = 0; i < m; i++) { const j = side === 'L' ? i : n - 1 - i; shape([M(j * w, base), M((j + 1) * w, base), M((j + 1) * w, h - 1), M(j * w, h - 1)], tone(PLASTER, side === 'L' ? 1 : 0.8), null, 0); } }
    else { const y = base + (h - base) * fill * 0.9; wallFace(M, base, y, era === 1 ? '#a8814f' : PLANK, () => planks(M, base, y, era === 1 ? 3 : 4), 1.5); }
  }
  for (let i = 0; i <= n; i++) beam([M(i * w, base), M(i * w, h + (era === 1 ? R() * 3 : 0))], era === 1 ? 2.1 : 1.9, col);
  if (h > 10) { beam([M(0.5, h * 0.45), M(w * 0.9, h - 1)], 1.4, col); beam([M(M.len - 0.5, h * 0.45), M(M.len - w * 0.9, h - 1)], 1.4, col); }
  beam([M(-1, h), M(M.len + 1, h)], 2.2, tone(col, 1.08));
  if (era === 1 && near) for (let i = 0; i <= n; i++) lash(M(i * w, h));
}
// Armação do telhado: cumeeira e caibros, sem telha
function rafters({ x0, x1, y0, y1, w, d }, h, k, era) {
  const along = w >= d, a0 = along ? x0 : y0, a1 = along ? x1 : y1, b0 = along ? y0 : x0, b1 = along ? y1 : x1, m = (b0 + b1) / 2, H = h + (b1 - b0) * 17, n = Math.max(3, Math.round((a1 - a0) / 0.3)), Q = (a, b, y) => along ? P(a, b, y) : P(b, a, y), c = era === 1 ? '#a57c4e' : PALE, o = 0.07;
  const L = Math.max(1, Math.round(n * k));
  for (let i = 0; i <= L; i++) beam([Q(lerp(a0, a1, i / n), b0 - o, h - 1), Q(lerp(a0, a1, i / n), m, H)], 1.6, tone(c, 0.78));
  beam([Q(a0 - 0.05, m, H), Q(lerp(a0, a1, L / n) + 0.05, m, H)], 2.4, tone(c, 1.1));
  for (let i = 0; i <= L; i++) beam([Q(lerp(a0, a1, i / n), b1 + o, h - 2), Q(lerp(a0, a1, i / n), m, H)], 1.8, c);
  if (k > 0.6) beam([Q(a0 - 0.03, lerp(b1, m, 0.45), lerp(h, H, 0.45)), Q(lerp(a0, a1, L / n), lerp(b1, m, 0.45), lerp(h, H, 0.45))], 1.2, tone(c, 0.92));
}
// Teto plano do Egito: vigas de palmeira atravessadas, sem cumeeira
function beams({ x0, x1, y0, y1, w }, h, k) {
  const n = Math.max(3, Math.round(w / 0.3));
  for (let i = 0; i <= Math.round(n * k); i++) beam([P(lerp(x0, x1, i / n), y0, h + 2), P(lerp(x0, x1, i / n), y1, h + 2)], 2.2, '#a9794a');
}
// Guindaste de madeira: mastro, lança e um bloco pendurado
export function crane(x, y, h, c) {
  const a = P(x, y, 0), t = P(x, y, h), e = P(x + 0.1, y + 0.95, h + 9), r = P(x - 0.06, y - 0.42, h - 3), g = [e[0], e[1] + 20];
  for (const [i, j] of [[0.26, 0], [0, 0.26]]) beam([P(x + i, y + j, 0), P(x, y, h * 0.45)], 1.6, tone(BEAM, 1.15));
  beam([a, t], 3, '#8a5f38'); beam([r, e], 2.4, '#a9794a'); beam([P(x, y, h * 0.66), [lerp(t[0], e[0], 0.55), lerp(t[1], e[1], 0.55)]], 1.5, '#8a5f38');
  pen([e, g], OUT, 1.7); pen([e, g], '#d8bd86', 0.9); oval(e[0], e[1], 1.7, 1.7, '#5b606c', 1.1);
  shape([[g[0] - 5, g[1] + 1], [g[0], g[1] - 1.5], [g[0] + 5, g[1] + 1], [g[0] + 5, g[1] + 6], [g[0], g[1] + 8.5], [g[0] - 5, g[1] + 6]], c, () => { shape([[g[0], g[1] + 3.5], [g[0] + 6, g[1] + 0.6], [g[0] + 6, g[1] + 9], [g[0], g[1] + 9]], tone(c, 0.72), null, 0); }, 1.6);
  pen([[g[0] - 5, g[1] + 1], [g[0], g[1] + 3.4], [g[0] + 5, g[1] + 1]], 'rgba(255,255,255,.4)', 0.8); pen([[g[0], g[1] - 1.5], [g[0], g[1] + 8]], '#d8bd86', 1);
}
// Material esperando na frente da obra; a pilha baixa conforme a obra anda
function supplies(era, stony, x, y, p) {
  const n = p < 0.4 ? 3 : p < 0.75 ? 2 : 1, c = stoneOf(era);
  if (stony) { block(x, y, 0.21, 0.17, 0, 5, c); if (n > 1) block(x + 0.24, y + 0.01, 0.21, 0.17, 0, 5, tone(c, 0.94)); if (n > 2) block(x + 0.11, y + 0.01, 0.21, 0.17, 5, 5, c); return; }
  const at = [[0, 0, 0], [0, 0.11, 0], [0, 0.055, 4.4]];
  for (let i = 0; i < n; i++) { const [, j, h] = at[i]; log(P(x, y + j, 2.2 + h), P(x + 0.46, y + j, 2.2 + h), 2.3, era === 1 ? '#8f6a43' : PLANK); }
}
// ---------- peças da obra e da ruína egípcias ----------
// Volume menor: quatro paredes na altura `h` (`wild` = quebrada)
function shell(x0, x1, y0, y1, h, c, t = 0.09, wild = 0, inner, paint = rough) {   // `inner` entra entre as paredes de trás e as da frente
  const n = v => Math.max(3, Math.round(v / 0.24)), k = v => steps(n(v), h, wild ? Math.max(3, h * 0.35) : h, wild);
  course('L', x0, x1, y0 + t, t, k(x1 - x0), tone(c, 0.9), rough); course('R', y0 + t, y1, x0 + t, t, k(y1 - y0), tone(c, 0.9), rough);
  inner?.();
  course('R', y0, y1, x1, t, k(y1 - y0).reverse(), c, paint); course('L', x0, x1, y1, t, k(x1 - x0), c, paint);
}
// Monumentos: volumes um dentro do outro, com as fiadas até o alto; o de dentro é maciço (tampo fechado)
const courses = M => stones(M, 0, M.len, 0, 200, { row: 6, block: 9, all: 0.6 });
function monument([v, ...rest], g, c, wild = 0) {
  if (!v) return;
  const [a, z, u, w, hh] = v, h = Math.max(4, hh * g);
  shell(a, z, u, w, h, c, 0.09, wild, () => monument(rest, g, c, wild), courses);
  if (!rest.length && !wild) shape([P(a, u, h), P(z, u, h), P(z, w, h), P(a, w, h)], tone(c, 1.12), null, 1.5);
}
// Muro do quintal: fundo (antes da casa) e frente, com o vão do portão (depois)
function yardBack(o, h, c, wild = 0) {
  course('L', -o, o, -o + 0.09, 0.09, steps(8, h, h, wild), tone(c, 0.9), rough); course('R', -o + 0.09, o, -o + 0.09, 0.09, steps(8, h, h, wild), tone(c, 0.9), rough);
}
// `gate` = meio vão do portão com torrinhas (Celeiro IV–V): elas entram antes do lance de muro mais perto da tela
function yardFront(o, h, c, wild = 0, gate = 0) {
  course('R', -o, o, o, 0.09, steps(8, h, h, wild), c, rough); course('L', -o, gate ? -gate : -0.2, o, 0.09, steps(3, h, h, wild), c, rough);
  if (gate) for (const x of [-0.29, 0.29]) shell(x - 0.09, x + 0.09, 0.775, 0.975, wild ? h * 0.8 : h + 8 * Math.min(1, h / 8), c, 0.07, wild && 5);
  course('L', gate || 0.16, o, o, 0.09, steps(3, h, h, wild), c, rough);
}
// Grão derramado na ruína do Celeiro
function spill(x, y) { const [a, b] = P(x, y); oval(a, b, 13, 6.5, '#c99c40', 1.3); oval(a - 2, b - 2, 7, 3.6, '#e3b54a'); for (let i = 0; i < 22; i++) oval(a + (R() - 0.5) * 34, b + (R() - 0.5) * 17, 1.1, 0.8, i % 3 ? '#e3b54a' : '#f8dc86'); }
function siloAt(x, y, r, h, c) {
  // Era I do Celeiro: silo de junco (ripas e amarrações), não de pedra
  lathe(x, y, [[0, r], [h * 0.55, r * 0.95], [h, r * 0.82]], c, M => { if (c !== REED) return stones(M, -M.a, M.a, 0, h, { row: 6, block: 9 }); for (let t = -16; t <= 16; t += 3.2) pen([M(t, 0), M(t, h)], 'rgba(90,60,25,.5)', 1); if (h > 12) pen([-14, -7, 0, 7, 14].map(t => M(t, h - 7)), '#6d4a26', 1.6); });
  lid(x, y, r * 0.82, h, tone(c, 1.14), 1.4); lid(x, y, r * 0.52, h, '#4a3a30', 1.1);
}
// Arco de abóbada em obra (`k` = quanto já subiu, a partir das duas impostas)
function arch(x0, x1, y, h, rise, k, col, w = 2.6) {
  const n = 10, Q = i => P(lerp(x0, x1, i / n), y, h + rise * Math.sin(Math.PI * i / n)), m = Math.max(1, Math.round(n / 2 * k));
  beam(Array.from({ length: m + 1 }, (_, i) => Q(i)), w, col); beam(Array.from({ length: m + 1 }, (_, i) => Q(n - i)), w, tone(col, 0.86));
}
// Tendas em obra: primeiro a armação (varas e cumeeira), depois o pano subindo pela água da frente
function tentSite(list, p) {
  const frame = clamp((p - 0.14) / 0.45), cloth = clamp((p - 0.6) / 0.35);
  for (const [x, y, w, d] of list) {
    shape([P(x - w, y - d), P(x + w, y - d), P(x + w, y + d), P(x - w, y + d)], CLAY, null, 1.2);
    const t = { x0: x - w, x1: x + w, y0: y - d, y1: y + d, w: w * 2, d: d * 2 };
    rafters(t, 3, frame, 1);
    if (cloth > 0) { const H = 3 + d * 34, at = k => [y + d - d * k, H * k]; shape([P(x - w, y + d, 0), P(x + w, y + d, 0), P(x + w, ...at(cloth)), P(x - w, ...at(cloth))], '#e3cfa0', null, 1.6); }
  }
  const [x, y] = list[2];
  log(P(x + 0.7, y + 0.55, 2.2), P(x + 1.2, y + 0.55, 2.2), 2.3, PLANK); log(P(x + 0.7, y + 0.66, 2.2), P(x + 1.2, y + 0.66, 2.2), 2.3, PLANK);
}
// Tendas em ruína: varas queimadas de pé e o pano caído
function tentRuin(list, m) {
  for (const [x, y, w, d] of list) {
    heap(x, y, Math.min(w, d) * 0.85, 0.5, { wall: null, roof: '#e3cfa0', wood: m.wood });
    stump(x - w * 0.8, y, 13); stump(x + w * 0.8, y, 7);
    beam([P(x - w * 0.8, y, 11), P(x + w * 0.4, y + d * 0.7, 2)], 2.2, m.wood);
  }
}
// ---------- Bastião egípcio: obra e ruína em anel ----------
// ponto do anel de raio r (casas), no ângulo a (0 = +x), na altura h
const rim = (r, a, h) => P(Math.cos(a) * r, Math.sin(a) * r, h);
const talus = h => DRUM.R0 + (DRUM.R1 - DRUM.R0) * h / DRUM.H, THICK = 0.1, TURN = Math.PI * 2, NEAR_A = Math.PI / 4;
const facing = a => Math.cos(a - NEAR_A);   // > 0: virado para quem olha
// Parede curva em degraus: `tops[i]` = altura do gomo i (0 = caído). `half` = só o fundo (-1) ou só a frente (1)
function ring(tops, c, half = 0) {
  const n = tops.length, da = TURN / n;
  const list = tops.map((h, i) => ({ h, i, a: (i + 0.5) * da })).filter(v => v.h > 0 && (!half || (facing(v.a) > 0) === (half > 0))).sort((u, v) => facing(u.a) - facing(v.a));
  for (const { h, i, a } of list) {
    const a0 = i * da, a1 = a0 + da, out = facing(a) > 0, light = 1 - 0.2 * Math.cos(a + NEAR_A);
    const ro = z => talus(z), ri = z => talus(z) - THICK, r = out ? ro : ri, col = tone(c, (out ? 1 : 0.74) * light);
    const arcAt = (rr, z) => [0, 1, 2, 3, 4].map(k => rim(rr(z), a0 + da * k / 4, z));
    for (const [e, j] of [[a0, (i + n - 1) % n], [a1, (i + 1) % n]]) {   // quina do degrau, onde o vizinho é mais baixo
      const low = tops[j]; if (low < h) shape([rim(ro(low), e, low), rim(ro(h), e, h), rim(ri(h), e, h), rim(ri(low), e, low)], tone(c, 0.72), null, 1.3);
    }
    const low = arcAt(r, 0), high = arcAt(r, h);
    shape([...low, ...high.slice().reverse()], col, () => {
      for (let z = 6, k = 0; z - 6 < h; z += 6, k++) {
        if (z < h - 1) pen(arcAt(r, z), 'rgba(90,60,30,.34)', 0.9);
        const b = a0 + da * (k % 2 ? 0.3 : 0.72); pen([rim(r(z - 6), b, z - 6), rim(r(Math.min(z, h)), b, Math.min(z, h))], 'rgba(90,60,30,.28)', 0.8);
      }
    }, 0);
    pen(low, OUT, 1.5);
    for (const e of [-Math.PI / 4, Math.PI * 3 / 4]) { const t = (e - a0 + TURN) % TURN; if (t < da) pen([rim(ro(0), e, 0), rim(ro(h), e, h)], OUT, 1.6); }   // silhueta do torreão
    shape([...arcAt(ro, h), ...arcAt(ri, h).reverse()], tone(c, 1.16), null, 1.3);
  }
}
const ROUND_N = 16;
// Marcação: corda em roda, presa em estacas
function roundMark(r) {
  const q = Array.from({ length: 33 }, (_, i) => rim(r, i / 32 * TURN, 0));
  trace(q); ctx.strokeStyle = 'rgba(58,40,24,.75)'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = 'rgba(40,26,16,.5)'; ctx.lineWidth = 3; ctx.stroke();
  const at = Array.from({ length: 6 }, (_, i) => i / 6 * TURN + 0.3).sort((u, v) => facing(u) - facing(v));
  const rope = Array.from({ length: 49 }, (_, i) => rim(r, i / 48 * TURN, 6.5));
  pen(rope, OUT, 1.7); pen(rope, '#e6cf9c', 0.9);
  for (const a of at) stake(Math.cos(a) * r, Math.sin(a) * r, 9, 1.7);
}
// Paredes subindo: gomos da frente ainda um pouco mais baixos; no fim, o topo nivela e entram as vigas do beiral
function roundWalls(H, g, roof, c) {
  shape(Array.from({ length: 24 }, (_, i) => rim(DRUM.R0, i / 24 * TURN, 0)), CLAY, null, 1.2);
  const tops = Array.from({ length: ROUND_N }, (_, i) => {
    if (g >= 1) return H;
    const f = facing((i + 0.5) / ROUND_N * TURN), k = (i % 4 === 1 ? 0.82 : i % 4 === 2 ? 0.92 : 1) * (1 - 0.3 * Math.max(0, f) * (1 - g));
    return Math.max(5, H * k);
  });
  ring(tops, c);
  if (roof) for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TURN; if (facing(a) > -0.2 && i / 12 < roof + 0.35) beam([rim(talus(H - 6), a, H - 6), rim(0.44, a, H + 1)], 2.6, '#a9794a'); }
}
// Ruína: o fundo de pé, quebrado em degraus; na frente só o pé da parede, com o vão da porta
function roundRuin(x, h, c, m) {
  const prof = [0.85, 0.85, 0.6, 0.4, 0.2, 0.14, 0, 0.2, 0.1, 0.14, 0, 0.1, 0.22, 0.4, 0.55, 0.72];
  const tops = prof.map((_, i) => h * prof[(i - Math.round((NEAR_A + Math.PI) / TURN * ROUND_N) + ROUND_N * 2) % ROUND_N]);
  ring(tops, c, -1);
  heap(0, 0.02, DRUM.R0 * 0.72, 0.8, m);
  ring(tops, c, 1);
}
export const drawSiteArt = (b, era) => scene(b, () => { egy = !!b.egypt; site({ ...b, era }, era); });
function site(b, era) {
  const pl = planta(b), { x0, y0, x1, y1, w, d, h, form, s } = pl, p = b.progress, stony = era >= 4 || STONY[b.type] || egy && era > 1, c = stoneOf(era), big = s >= 3, E = stony ? 4 : era;
  if (b.type !== 'mine') soil(s / 2 + 0.04, { k: 0.8, bits: 8 * s, c: '#8a6f46' });
  const round = egy && egPlan(b)?.round;
  if (p < 0.14 && round) { roundMark(DRUM.R0); return supplies(era, stony, x0 + w * 0.3, y1 + Math.min(0.14, (s / 2 - y1) * 0.4), p); }
  if (p < 0.14) {   // marcação: valas, estacas e cordas
    const o = egy && egPlan(b)?.wall ? YARD : 0, [a0, b0, a1, b1] = o ? [-o, -o, o, o] : [x0, y0, x1, y1];   // Celeiro murado: marca o pátio inteiro
    const q = [P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)];
    trace(q); ctx.strokeStyle = 'rgba(58,40,24,.75)'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = 'rgba(40,26,16,.5)'; ctx.lineWidth = 3; ctx.stroke();
    const up = [[a0, b0], [a1, b0], [a0, b1], [a1, b1]], T = i => { const [x, y] = P(...up[i]); return [x, y - 7]; };
    stake(...up[0], 9, 1.7); for (const [i, j] of [[0, 1], [0, 2]]) { pen([T(i), T(j)], OUT, 1.7); pen([T(i), T(j)], '#e6cf9c', 0.9); }
    stake(...up[1], 9, 1.7); stake(...up[2], 9, 1.7); for (const [i, j] of [[1, 3], [2, 3]]) { pen([T(i), T(j)], OUT, 1.7); pen([T(i), T(j)], '#e6cf9c', 0.9); }
    stake(...up[3], 9, 1.7);
    return supplies(era, stony, x0 + w * 0.3, y1 + Math.min(0.14, (s / 2 - y1) * 0.4), p);
  }
  if (egy && egPlan(b)?.tents) return tentSite(egPlan(b).tents, p);
  const g = clamp((p - 0.14) / 0.58), H = 6 + (h - 6) * g, roof = clamp((p - 0.74) / 0.2), out = Math.min(0.09, (s / 2 - Math.max(x1, y1)) * 0.3);
  const eg = egy ? egPlan(b) : null, gov = egy && (b.type === 'keep' || b.type === 'camp') ? EG_GOV[era - 1] : null;
  if (eg?.yard) yardBack(eg.yard, Math.max(3, (eg.wall || 8) * g), c);
  for (const [a, z, u, v, hh] of eg?.behind || []) shell(a, z, u, v, Math.max(4, hh * g), c);   // torre atrás do corpo: desenhada antes dele
  if (manor(b) && p >= 0.14) { const [a, z, u, v, hh] = MANOR_TOWER; timberTower(a, z, u, v, Math.max(4, hh * g)); }
  if (b.type !== 'mine' && !round) shape([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], CLAY, () => { if (near) for (let i = 0; i < 10 * w * d; i++) { const q = P(lerp(x0, x1, R()), lerp(y0, y1, R())); oval(q[0], q[1], 1.3, 0.8, i % 2 ? '#5d4a30' : '#83704f'); } }, 1.2);
  if (round) roundWalls(H, g, roof, c);
  else if (era < 3 && (form === 'w' || form === 'r')) legs(pl, H, era);
  else if (form === 'r' || form === 'w') {
    const r = w * 0.56, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    lathe(cx, cy, [[0, r + 0.04], [4, r + 0.01], [H, r]], c, M => { stones(M, -M.a, M.a, 0, H, { row: 6, block: 9 }); });
    lid(cx, cy, r, H, tone(c, 1.14), 1.5); lid(cx, cy, r - 0.1, H, '#4a3a30', 1.2);
    const n = 9; for (let i = 0; i < n; i++) if (i * 5 % 9 < 4) { const a = i / n * Math.PI * 2, q = P(cx + Math.cos(a) * (r - 0.05), cy + Math.sin(a) * (r - 0.05), H); rock(q[0], q[1], 2.6, c); }   // próxima fiada
  } else if (stony) {
    const n = v => Math.max(3, Math.round(v / 0.26)), t = Math.min(0.13, w * 0.16), full = g >= 1, hi = H, lo = full ? H : Math.max(6, H * (0.5 + 0.4 * g * g));
    const prof = (v, a, z) => full ? steps(n(v), a, a) : steps(n(v), a, z);
    course('L', x0, x1, y0 + t, t, prof(w, hi, lo), tone(c, 0.9), rough); course('R', y0 + t, y1, x0 + t, t, prof(d, hi, lo), tone(c, 0.9), rough);
    if (form === 'a') {   // recinto grande: o torreão do meio sobe junto, com a pedra empilhada no pátio
      const r = 0.95, I = H * 1.15, col = tone(c, 1.03);
      if (p < 0.95) crane(-r - 0.5, -r + 0.5, h + 24, c);
      course('L', -r, r, -r + t, t, steps(6, I, I * 0.7), tone(c, 0.9), rough); course('R', -r + t, r, -r + t, t, steps(6, I, I * 0.7), tone(c, 0.9), rough);
      course('R', -r, r, r, t, steps(6, I * 0.7, I * 0.5), col, rough); course('L', -r, r, r, t, steps(6, I * 0.7, I * 0.5), col, rough);
      supplies(era, true, r + 0.3, -0.4, p * 0.6); supplies(era, true, -0.7, r + 0.35, p * 0.6);
    } else if (big && p < 0.95) crane((x0 + x1) / 2 - 0.1, (y0 + y1) / 2 - 0.1, h + 22, c);
    if (eg?.nested === 'all') monument(eg.towers, g, c);
    else if (eg?.nested) {   // Templo: cada andar fica por dentro do de baixo, coberto pelas paredes da frente dele
      const nest = ([v, ...rest]) => { if (v) shell(v[0], v[1], v[2], v[3], Math.max(4, v[4] * g), c, 0.09, 0, () => nest(rest)); };
      nest(eg.towers);
    }
    const flip = v => v.reverse();
    if (roof && form !== 'a') { const M = [...prof(w, hi, lo)]; course('R', y0, y1, x1, t, prof(d, hi, lo), c, rough); course('L', x0, x1, y1, t, M, c, rough); }
    else { course('R', y0, y1 - 0.001, x1, t, prof(d, lo, lo * 0.8), c, rough); course('L', x0, x1, y1, t, flip(prof(w, lo * 0.8, lo)), c, rough); }
  } else {
    const fill = clamp((p - 0.38) / 0.4);
    framed('L', x0, x1, y0, H, 0, E); framed('R', y0, y1, x0, H, 0, E);
    framed('R', y0, y1, x1, H, fill, E); framed('L', x0, x1, y1, H, fill, E);
  }
  if (eg?.vaults) { if (roof) for (const [a, z] of eg.vaults) { for (let i = 0; i <= 3; i++) arch(a, z, lerp(y0, y1, i / 3), H, eg.rise, roof, '#d9b27c'); } }
  else if (roof && !form) egy ? beams(pl, H, roof) : rafters(pl, H, roof, era);
  if ((form !== 'w' || era > 2) && p > 0.28) {
    const a = big ? 0.15 : 0.08;
    scaffold('y', y0 + a, y1 - a, x1 + out, H * 0.86, !!round);
    if (round) {}   // no torreão redondo, um andaime só: o outro lado mostra a curva
    else if (s >= 5 || form === 'r' || form === 'w') scaffold('x', x0 + a, lerp(x0, x1, s >= 5 ? 0.45 : 1) - a, y1 + out, H * 0.86, true);
    else if (s > 1) scaffold('x', x0 + a, lerp(x0, x1, 0.5), y1 + out, H * 0.86, true);
  }
  // volumes a mais do Egito: sobem junto com o corpo, o que está à frente por cima
  if (eg) {
    for (const [a, z, u, v, hh] of [...(eg.low || []), ...(eg.nested ? [] : eg.towers || [])]) shell(a, z, u, v, Math.max(4, hh * g), c);
    for (const [x, y, r, hh] of eg.silos || []) siloAt(x, y, r, Math.max(4, hh * g), b.type === 'mill' && !b.model && era === 1 ? REED : c);
    if (eg.yard) yardFront(eg.yard, Math.max(3, (eg.wall || 8) * g), c, 0, eg.gate);
  }
  if (gov) for (const [a, z, u, v, hh] of gov) shell(a, z, u, v, Math.max(5, hh * g), c, 0.14);
  const m = Math.min(0.3, Math.max(0.05, (s / 2 - y1) * 0.45));
  if (s > 1 && !eg?.yard) { supplies(era, stony, lerp(x0, x1, 0.62), y1 + m, p); if (big && stony) barrel(x1 + 0.1, y1 + 0.14, 0.85); }
}
// Torre de quatro pés com travessas em X
function legs({ x0, y0, x1, y1 }, H, era) {
  const c = era === 1 ? '#8f6a43' : '#94683e', X = (A, B) => { for (let k = 0; k + 12 < H; k += 15) { const e = Math.min(H - 2, k + 15); beam([P(...A, k + 2), P(...B, e)], 1.3, tone(c, 0.85)); beam([P(...B, k + 2), P(...A, e)], 1.3, tone(c, 0.95)); } };
  X([x0, y0], [x1, y0]); X([x0, y0], [x0, y1]); beam([P(x0, y0), P(x0, y0, H)], 2.4, tone(c, 0.8));
  X([x1, y0], [x1, y1]); X([x0, y1], [x1, y1]);
  for (const q of [[x1, y0], [x0, y1], [x1, y1]]) beam([P(...q), P(...q, H + 3)], 2.7, c);
  if (H > 30) { const o = 0.05, k = H - 6, q = [P(x0 - o, y0 - o, k), P(x1 + o, y0 - o, k), P(x1 + o, y1 + o, k), P(x0 - o, y1 + o, k)]; shape(q.map(p => [p[0], p[1] + 2]), tone(c, 0.7), null, 1.5); shape(q, PALE, () => { for (let i = 1; i < 5; i++) pen([P(x0 - o, lerp(y0, y1, i / 5), k), P(x1 + o, lerp(y0, y1, i / 5), k)], 'rgba(44,22,12,.45)', 0.7); }, 1.2); beam([P(x1, y1, k), P(x1, y1, H + 5)], 2.7, c); }
}

// ---------- entulho ----------
// Material do entulho: [pedra ou madeira que cai da parede, telhado, viga]
const debris = (era, stony) => egy ? { wall: era > 1 ? stoneOf(era) : null, roof: '#bd9a52', wood: '#6b4a30' } : ({ wall: stony ? stoneOf(era) : era === 3 ? '#a8a093' : null, roof: era >= 4 ? SLATE : era === 3 ? TILE : era === 2 ? SHINGLE : THATCH, wood: stony ? '#7c5a3a' : BURNT });
// Cerca de junco do Egito (cerca e portão dela): sobra junco e terra batida; o tijolo só existe da Era III em diante
const reeds = b => egy && (b.type === 'palisade' || b.type === 'gate');
const reedDebris = era => ({ wall: era > 2 ? stoneOf(era) : null, roof: '#c4a057', wood: '#a8843f' });
export function shard(x, y, r, c) {   // caco de telha ou tábua, meio de pé
  const a = R() * 3, u = [Math.cos(a) * r, Math.sin(a) * r * 0.5], v = [-u[1] * 0.9, -r * 0.55];
  shape([[x - u[0], y - u[1]], [x + u[0], y + u[1]], [x + u[0] + v[0], y + u[1] + v[1]], [x - u[0] + v[0] * 0.6, y - u[1] + v[1] * 0.8]], tone(c, 0.86 + R() * 0.3), null, 1.3);
}
export function plankAt(x, y, l, a, c, w = 2.2) { const dx = Math.cos(a) * l, dy = Math.sin(a) * l * 0.5; beam([[x - dx, y - dy], [x + dx, y + dy - l * 0.12]], w, c); if (near) pen([[x - dx, y - dy - w * 0.25], [x + dx * 0.9, y + dy * 0.9 - l * 0.1 - w * 0.25]], tone(c, 1.3), 0.6); }
// Monte: peças empilhadas do fundo para a frente, mais altas no meio
export function heap(x, y, r, k, m, big = 1) {   // big = tamanho das pedras (recinto grande)
  const [cx, cy] = P(x, y), px = r * 45, n = Math.round(px * k * 2.3 / big), list = [];
  oval(cx, cy + 1, px * 1.02, px * 0.53, 'rgba(38,26,18,.35)');
  for (let i = 0; i < n; i++) { const a = R() * 6.28, q = Math.sqrt(R()), up = (1 - q) * px * 0.55; list.push([cx + Math.cos(a) * q * px, cy + Math.sin(a) * q * px * 0.5, up]); }
  list.sort((a, b) => a[1] - b[1]);
  list.forEach(([a, b, up], i) => {
    const t = i % 7;
    if (t === 2) shard(a, b - up, 4.4 * big, m.roof); else if (t === 5) plankAt(a, b - up - 1, (7 + R() * 4) * big, R() * 3, m.wood);
    else if (m.wall) rock(a, b - up, (3 + R() * 3) * big, tone(m.wall, 0.88 + R() * 0.24)); else if (t % 2) plankAt(a, b - up, 5 + R() * 4, R() * 3, tone(R() < 0.5 ? BURNT : '#6b4a30', 1), 2); else shard(a, b - up, 4, m.roof);
  });
}

// ---------- ruína ----------
// pedaços espalhados pela frente do lote, sem formar fila
function scatterDebris({ x1, y1, s }, m) {
  for (let i = 0; i < Math.min(18, s * 6); i++) {
    const o = R() * R() * 0.8 + 0.06, u = lerp(-s / 2 + 0.15, s / 2 - 0.1, R()), q = i % 2 ? P(u, Math.min(s / 2 - 0.06, y1 + o)) : P(Math.min(s / 2 - 0.06, x1 + o), u);
    if (i % 4 === 3) shard(q[0], q[1], 3.6, m.roof); else if (m.wall) rock(q[0], q[1], (1.8 + R() * 1.6) * (s > 5 ? 1.7 : 1), m.wall); else plankAt(q[0], q[1], 4 + R() * 3, R() * 3, '#6b4a30', 1.8);
  }
}
export const drawRuinArt = (b, era) => scene(b, () => { egy = !!b.egypt; ruin({ ...b, era }, era); }, b.flip ? -1 : 1);
function ruin(b, era) {
  const { x0, y0, x1, y1, w, d, h, form, s } = planta(b), wall = b.type === 'wall' || b.type === 'stonegate', line = wall || b.type === 'palisade' || b.type === 'gate', stony = era >= 4 || egy && era > 1 || STONY[b.type] || wall, m = reeds(b) ? reedDebris(era) : debris(era, stony), c = m.wall || '#8f8577';
  soil(s / 2 + (line ? 0.02 : 0.06), { c: stony ? '#6f6352' : '#4e3d2c', k: 0.78, bits: 6 * s });
  if (egy && b.type === 'farm') return drawEgyptFarmRuin(b, era, R);
  if (line) {
    heap(0, -0.04, 0.36, 0.95, m);
    if (reeds(b)) for (let i = 0; i < 9; i++) { const [x, y] = P(-0.3 + R() * 0.6, -0.2 + R() * 0.34); plankAt(x, y - 3 - R() * 5, 6 + R() * 4, R() * 3, tone('#c4a057', 0.85 + R() * 0.3), 2.4); }   // juncos caídos
    else if (!wall) for (const a of [-0.2, 0.16]) stump(a, -0.12, 9 + R() * 4);
    return;
  }
  const eg = egy ? egPlan(b) : null;
  if (eg?.tents) return tentRuin(eg.tents, m);
  if (eg?.round) { roundRuin(0, h * 0.85, c, m); return scatterDebris({ x1, y1, s }, m); }
  if (eg?.yard) yardBack(eg.yard, eg.wall || 8, stoneOf(era), 7);
  for (const [a, z, u, v, hh] of eg?.behind || []) shell(a, z, u, v, hh * 0.45, stoneOf(era), 0.09, 9);
  if (manor(b)) { const [a, z, u, v, hh] = MANOR_TOWER; timberTower(a, z, u, v, hh * 0.45, 9); for (const [x, y] of [[-1.84, -0.2], [-1.84, 0.5], [0.2, -1.84], [0.9, -1.84], [-0.5, 1.84], [0.5, 1.84], [1.84, 1.2]]) stump(x, y, 8 + R() * 6); }   // torre partida e restos da paliçada
  const t = Math.min(0.14, w * 0.17), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, n = v => Math.max(3, Math.round(v / 0.24)), char = M => { rough(M); under(M, 0, M.len, 40, 34, 0.12); };
  if (stony || era === 3) {   // a quina de trás ainda de pé, quebrada em degraus
    const hi = h * (stony ? 0.85 : 0.62);
    course('L', x0, x0 + w * 0.8, y0 + t, t, steps(n(w * 0.8), hi, 4, 9), tone(c, 0.94), char); course('R', y0 + t, y0 + d * 0.72, x0 + t, t, steps(n(d * 0.72), hi * 0.9, 4, 9), tone(c, 0.94), char);
  } else {
    if (era === 2) { course('L', x0, x1, y0 + t, t, steps(4, 5, 3), '#a39c90', rough); course('R', y0 + t, y1, x0 + t, t, steps(4, 5, 3), '#a39c90', rough); }
    for (const [i, j, k] of [[0, 0, 0.8], [0.5, 0, 0.45], [1, 0, 0.6], [0, 0.55, 0.5], [0, 1, 0.35]]) stump(lerp(x0, x1, i), lerp(y0, y1, j), h * k * (0.8 + R() * 0.3));
  }
  const r = Math.min(w, d) * (form === 'a' ? 0.2 : 0.4);
  if (form === 'a') {   // recinto grande: resta um canto do torreão no meio, com o monte maior à frente
    const q = w * 0.2, H = h * 1.15;
    heap(lerp(x0, x1, 0.24), lerp(y0, y1, 0.3), r * 0.7, 0.62, m, 1.7); heap(lerp(x0, x1, 0.8), lerp(y0, y1, 0.26), r * 0.6, 0.62, m, 1.7);
    course('L', -q, q, -q + t, t, steps(7, H, 6, 9), tone(c, 0.94), char); course('R', -q + t, q, -q + t, t, steps(7, H * 0.9, 6, 9), tone(c, 0.94), char);
    heap(0.2, 0.2, r * 1.05, 0.72, m, 1.8); heap(lerp(x0, x1, 0.24), lerp(y0, y1, 0.76), r * 0.62, 0.62, m, 1.7); heap(lerp(x0, x1, 0.8), lerp(y0, y1, 0.72), r * 0.7, 0.62, m, 1.7);
  }
  else if (w > d * 1.4) { heap(lerp(x0, x1, 0.3), cy, r, 0.72, m); heap(lerp(x0, x1, 0.72), cy + 0.05, r * 0.9, 0.72, m); }
  else if (d > w * 1.15) { heap(cx, lerp(y0, y1, 0.32), r, 0.72, m); heap(cx + 0.05, lerp(y0, y1, 0.72), r * 0.9, 0.72, m); }
  else heap(cx + 0.03, cy + 0.03, Math.min(w, d) * 0.46, 0.75, m);
  // vigas tombadas: apoiadas na quina que sobrou
  const v = Math.min(w, d);
  if (s > 1 && form !== 'a') for (const [u, e, k] of eg?.vaults ? [] : [[0.3, 0.52, 0.34], [0.44, 0.74, 0.24]]) { const a = P(x0 + 0.16, y0 + d * u, h * k), q = P(x0 + v * (0.55 + 0.3 * k), y0 + d * e, 7); beam([a, q], 3, m.wood); pen([[a[0], a[1] - 0.8], [q[0], q[1] - 0.8]], tone(m.wood, 1.35), 0.8); }
  // restos baixos das paredes da frente, com falhas
  if (stony || era >= 2) {
    const f = stony ? 1 : 0.7, k = stony ? c : '#a39c90';
    course('R', y0 + d * 0.1, y0 + d * 0.42, x1, t, steps(3, 9 * f, 4), k, rough); course('L', x0 + w * 0.02, x0 + w * 0.36, y1, t, steps(4, 11 * f, 4), k, rough);
    course('L', x1 - w * 0.24, x1, y1, t, steps(3, 4, 9 * f), k, rough);
  } else { stump(x1, y1, 7); stump(x0 + w * 0.5, y1, 5); }
  if (eg) {   // o que sobra das partes próprias: arcos partidos, tocos de torre e de silo, o muro do quintal
    if (eg.vaults) eg.vaults.forEach(([a, z], i) => arch(a, z, y0 + 0.08, h * 0.8, eg.rise, i % 2 ? 0.55 : 0.9, c, 3.4));
    if (eg.nested === 'all') monument(eg.towers, 0.45, c, 9);
    else for (const [a, z, u, v, hh] of eg.towers || []) shell(a, z, u, v, hh * 0.45, c, 0.09, 9);
    for (const [a, z, u, v, hh] of eg.low || []) shell(a, z, u, v, hh * 0.4, c, 0.09, 6);
    for (const [x, y, rr, hh] of eg.silos || []) { siloAt(x, y, rr, hh * 0.3, b.type === 'mill' && !b.model && era === 1 ? REED : c); heap(x + 0.1, y + rr + 0.04, 0.14, 0.7, m); }
    if (eg.grain) spill(...eg.grain);
    if (eg.yard) yardFront(eg.yard, (eg.wall || 8) - 1, stoneOf(era), 7, eg.gate);
  }
  if (egy && (b.type === 'keep' || b.type === 'camp')) for (const [a, z, u, v, hh] of EG_GOV[era - 1] || []) shell(a, z, u, v, hh * 0.35, c, 0.14, 12);
  scatterDebris({ x1, y1, s }, m);
}
function stump(x, y, h) {   // esteio queimado, lascado na ponta
  const [a, b] = P(x, y), r = 2.5;
  shape([[a - r, b], [a - r, b - h + 3], [a - r * 0.4, b - h - 1], [a, b - h + 2], [a + r * 0.6, b - h - 2.5], [a + r, b - h + 2], [a + r, b], [a, b + r * 0.5]], '#5a4130', () => { pen([[a - r * 0.4, b], [a - r * 0.4, b - h]], '#80604a', 1); shape([[a - r - 1, b - h * 0.55], [a, b - h * 0.45], [a + r + 1, b - h * 0.6], [a + r + 1, b - h - 4], [a - r - 1, b - h - 4]], 'rgba(28,20,20,.75)', null, 0); }, 1.7);
}

// ---------- dano ----------
// box = parede da frente [x, y, largura, fundo, altura, base] em casas do mapa; null = sem parede (tenda, muralha)
export const drawDamageArt = (b, era, lvl, box, stony) => scene(b, () => { egy = !!b.egypt; damage(b, era, lvl, box, stony); });
function damage(b, era, lvl, box, stony) {
  const s = b.size, m = reeds(b) ? reedDebris(era) : debris(era, stony), o = [b.x + s / 2, b.y + s / 2], [x0, x1, y0, y1] = box ? [box[0] - o[0], box[0] + box[2] - o[0], box[1] - o[1], box[1] + box[3] - o[1]] : [-0.24 * s, 0.24 * s, -0.24 * s, 0.24 * s];
  if (box) for (const side of ['R', 'L']) {
    const M = face(side, side === 'L' ? x0 : y0, side === 'L' ? x1 : y1, side === 'L' ? y1 : x1), h = box[4], B = box[5];
    // tudo nasce da quina da frente, o único ponto da parede sempre à vista e sem porta, janela ou anexo
    const d = side === 'L' ? -1 : 1, c = side === 'L' ? M.len : 0, low = B < 10, stone = stony || era === 3, W = Math.min(8.5, M.len * 0.26), Y = Math.min(13, h * 0.42), k = lvl > 1 ? 1 : 0.6;
    if (stone && (side === 'L' || lvl > 1 && !low)) crack(M, c + d * W * (lvl > 1 ? 0.3 : 0.75), B + (low && lvl > 1 ? Y * 0.9 : 0.5), h * (lvl > 1 && low ? 0.36 : 0.5), lvl);   // pedra racha
    if (low && (lvl > 1 || !stone)) breach(M, c, d, B, W * k, Y * k, stone ? stoneOf(era) : null);                                                                  // madeira lasca já no primeiro dano
  }
  if (box && lvl > 1 && box[5] < 10) { const q = P(x1, y1, box[5]), c = m.wall || m.roof; for (const [dx, dy, r] of [[-5, -1.4, 2.6], [5.4, -1.2, 2.4], [0.4, 0.4, 3.2], [-2.6, 2.2, 2], [3.4, 2.4, 1.8]]) m.wall ? rock(q[0] + dx, q[1] + dy, r, c) : plankAt(q[0] + dx, q[1] + dy, r * 2, R() * 3, '#6b4a30', 1.9); }
  // entulho na beira do lote, aos pés das duas paredes da frente
  const e = s / 2 - 0.08, n = lvl === 1 ? 2 + s : 4 + 2 * s, put = (x, y, i) => { const q = P(x, y); if (i % 4 === 1) shard(q[0], q[1], lvl > 1 ? 4 : 3, m.roof); else if (i % 4 === 3 || !m.wall) plankAt(q[0], q[1] - 1, 3.4 + R() * 3, R() * 3, stony ? '#7c5a3a' : '#6b4a30', 1.9); else rock(q[0], q[1], (lvl > 1 ? 2.2 : 1.7) + R() * 1.6, m.wall); };
  for (let i = 0; i < n; i++) put(e - R() * 0.1, lerp(y0, y1, (i + R()) / n), i);
  for (let i = 0; i < n; i++) put(lerp(x0, x1, (i + R()) / n), e - R() * 0.1, i + 1);
}
export function crack(M, s, h0, len, lvl) {
  const n = Math.max(3, Math.round(len / 4.2)), q = Array.from({ length: n + 1 }, (_, i) => [s + (i % 2 ? 1 : -1) * (0.5 + R() * 0.9), h0 + len * i / n]);
  pen(q.map(([a, y]) => M(a + 0.8, y - 0.3)), 'rgba(255,246,222,.35)', 0.7);
  for (let i = 0; i < n; i++) pen([M(...q[i]), M(...q[i + 1])], '#241610', (lvl > 1 ? 1.7 : 1.4) * (1 - i / n * 0.6));   // nasce grossa e morre fina
  const b = q[Math.floor(n / 2)]; pen([M(...b), M(b[0] - 2.4, b[1] + 1.8), M(b[0] - 3, b[1] + 4)], '#241610', 0.8);
}
// Quina da frente arrebentada junto ao chão: beirada clara em dentes e o escuro dentro. d = lado para onde o rombo abre
export function breach(M, s, d, h, w, H, c) {
  const edge = k => [[0, H * 1.04], [0.3, H * 0.98], [0.42, H * 0.7], [0.74, H * 0.62], [0.8, H * 0.32], [1, H * 0.26], [1.04, 0]].map(([a, y]) => M(s + d * a * w * k, h + y * k));
  shape([M(s, h), ...edge(1.22)], c ? tone(c, 1.14 * lit(M.side)) : '#c39a66', null, 1.3);
  shape([M(s, h), ...edge(0.9)], '#2b1c18', () => { if (!c) for (const a of [0.25, 0.6]) pen([M(s + d * a * w, h), M(s + d * a * w, h + H)], '#6b4a30', 1.4); }, 0.9);
}
