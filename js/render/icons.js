// =====================================================================
// ÍCONES DA INTERFACE
// Os ícones de unidades, construções e recursos são gerados com os
// MESMOS desenhos do mapa (sprites.js / buildings.js), então o botão
// mostra exatamente o que aparece no jogo, na cor do seu time.
// Os ícones de ação (atacar, parar, cancelar...) vêm de icons-art.js e
// icons-base.js e ganham aqui o contorno e a luz do resto do jogo.
// Cada ícone vira uma imagem PNG (data URL) de 128×128, gerada uma vez.
// =====================================================================
import { DEF, RESOURCES, TROOPS, UNITS } from '../config.js';
import { G, cam, view, shipTier, troopTier } from '../state.js';
import { ctx, setContext } from './draw.js';
import { drawUnit, drawResource } from './sprites.js';
import { drawBuilding } from './buildings.js';
import { egyptStill } from './egypt-art.js';
import { civIcon, civArtIcon } from '../civ.js';
import { BASE_ICONS } from './icons-base.js';
import { ART_ICONS } from './icons-art.js';

const SIZE = 128;
export const ICONS = {};
let oldLook = false;
const READ = { willReadFrequently: true };   // são lidos de volta (caixa, contorno, PNG): fora da placa de vídeo sai mais rápido

// ícones de barco egípcio: [tipo, nível fixo] (sem nível = o que você tem agora)
const SHIP_ICON = { fishboat: ['fishboat'], galley: ['galley'], fireship: ['fireship'], transport: ['transport'], siegeship: ['siegeship'], cannonship: ['siegeship', 1], wargalley: ['galley', 1], galleass: ['galley', 2], heavyfire: ['fireship', 1], transport2: ['transport', 1], transport3: ['transport', 2] };
// <img> pronto para colocar no HTML
// 'keep' vira o desenho da Base na sua era atual (keep1..keep5)
export const icon = (name, cls = 'ic') => {
  const eg = civIcon(name);   // seu lado é Egito e a tropa egípcia deste papel já tem arte
  if (eg && eg.slice(3) in SHIP_ICON) {   // barco egípcio: o mesmo desenho do jogo, no nível que você tem
    const [type, tier] = SHIP_ICON[eg.slice(3)];
    name = 'civ_' + (tier === undefined && type !== 'fishboat' ? type + shipTier(0, type) : eg.slice(3));
    if (!ICONS[name]) ICONS[name] = unitIcon(type, tier ?? (type === 'fishboat' ? undefined : shipTier(0, type)), false, 'egypt');
  }
  else if (eg && ART_ICONS[eg]) name = eg;   // ícone de pesquisa desenhado para o Egito
  else if (eg) {
    const k = TROOPS[name] && G && ['soldier', 'swordsman', 'archer'].includes(name) ? troopTier(0, name) : 0;   // o botão mostra o nível atual
    const art = k ? eg + (k + 1) : eg;
    name = 'civ_' + art; if (!ICONS[name]) ICONS[name] = egyptTile(art);
  }
  // construção egípcia: ícone feito na hora, com a mesma era dos medievais (a Base segue a sua era)
  const type = /^keep[1-5]$/.test(name) ? 'keep' : name;
  if (!eg && !oldLook && civArtIcon(type)) {
    const era = type !== 'keep' ? ICON_ERA[type] || 2 : +name[4] || G.age?.[0] || 1;
    name = 'egb_' + type + era;
    if (!ICONS[name]) ICONS[name] = buildingIcon(type === 'camp' ? 'keep' : type, era, true);
  }
  if (name === 'keep' && G && G.age) name = 'keep' + G.age[0];
  if (name === 'galley' && G) name = ['galley', 'wargalley', 'galleass'][shipTier(0)];   // o nível atual da sua Galé
  if (TROOPS[name] && G && troopTier(0, name)) name += '_' + troopTier(0, name);   // tropa que evoluiu: o desenho do nível atual
  if (name === 'fireship' && G && shipTier(0, 'fireship')) name = 'heavyfire';
  if (name === 'siegeship' && G && shipTier(0, 'siegeship')) name = 'cannonship';
  if (name === 'transport' && G) name = ['transport', 'transport2', 'transport3'][shipTier(0, 'transport')];
  return ICONS[name] ? `<img class="${cls}" src="${ICONS[name]}" alt="" draggable="false">` : '';
};

// Desenha "draw" numa tela grande, acha onde ficou o desenho e
// recorta/centraliza num quadrado de 128×128
// `bust` = parte de cima que aparece (tropa a pé: de corpo inteiro, no botão, virava um palito)
function fromSprite(draw, zoom, bust = 0, skip = 0, close = null) {
  const big = document.createElement('canvas');
  big.width = big.height = 512;
  const c = big.getContext('2d', READ);
  // "ctx" é uma ligação viva: guarda o valor atual antes de trocar
  const saved = { ctx, cx: cam.x, cy: cam.y, z: cam.zoom, w: view.w, h: view.h, time: G.time, sel: G.selection, tech: G.tech, city: G.cityTech };
  try {
    setContext(c);
    view.w = 512; view.h = 640;                  // centro do mundo cai em (256, 320)
    cam.x = 0; cam.y = 0; cam.zoom = zoom;
    G.time = 0.3; G.selection = [];
    // sem as pesquisas da partida: o ícone é o mesmo, seja qual for a hora em que é feito
    G.cityTech = [{}, {}]; G.tech = G.tech.map(t => Object.fromEntries(Object.keys(t).map(k => [k, 0])));
    draw();
  } finally {
    setContext(saved.ctx);
    cam.x = saved.cx; cam.y = saved.cy; cam.zoom = saved.z;
    view.w = saved.w; view.h = saved.h; G.time = saved.time; G.selection = saved.sel; G.tech = saved.tech; G.cityTech = saved.city;
  }
  // caixa do que foi desenhado
  const data = c.getImageData(0, 0, 512, 512).data;
  let x0 = 512, y0 = 512, x1 = 0, y1 = 0;
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    if (data[(y * 512 + x) * 4 + 3] < 40) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const out = document.createElement('canvas');
  out.width = out.height = SIZE;
  if (x1 <= x0) return out.toDataURL();
  if (close) {
    // recorte fechado na figura: a arma comprida pode ser cortada ([alto, lado, centro] em frações da caixa)
    const h0 = y1 - y0 + 1, side = h0 * close[1], oc = out.getContext('2d', READ);
    oc.imageSmoothingQuality = 'high';
    oc.drawImage(big, x0 + (x1 - x0) * close[2] - side / 2, y0 + h0 * close[0], side, side, 0, 0, SIZE, SIZE);
    const g = oc.createLinearGradient(0, SIZE * 0.84, 0, SIZE); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000');
    oc.globalCompositeOperation = 'destination-out'; oc.fillStyle = g; oc.fillRect(0, 0, SIZE, SIZE);
    return inked(out, 2.6);
  }
  y0 += Math.round((y1 - y0) * skip);   // arma alta acima da cabeça: sai do quadro, o boneco sobe
  const w = x1 - x0 + 1, h = y1 - y0 + 1, pad = SIZE * 0.06;
  if (bust) {
    const oc = out.getContext('2d', READ), s = Math.max(h * bust, w * 0.8), top = c.getImageData(0, y0, 512, Math.round(h * 0.45)).data;
    let sum = 0, n = 0;   // centro da cabeça e do tronco
    for (let i = 3; i < top.length; i += 4) if (top[i] > 40) { sum += (i >> 2) % 512; n++; }
    const cx = Math.min(Math.max(sum / n, x0 + s * 0.42), x1 - s * 0.42), mid = w < s * 0.84 ? (x0 + x1) / 2 : cx;
    oc.imageSmoothingQuality = 'high';
    oc.drawImage(big, mid - s / 2, y0 - s * 0.03, s, s, 0, 0, SIZE, SIZE);
    const g = oc.createLinearGradient(0, SIZE * 0.84, 0, SIZE); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000');
    oc.globalCompositeOperation = 'destination-out'; oc.fillStyle = g; oc.fillRect(0, 0, SIZE, SIZE);
    return inked(out, 2.6);
  }
  const k = Math.min((SIZE - pad * 2) / w, (SIZE - pad * 2) / h);
  const oc = out.getContext('2d', READ);
  oc.imageSmoothingQuality = 'high';
  oc.drawImage(big, x0, y0, w, h, (SIZE - w * k) / 2, (SIZE - h * k) / 2, w * k, h * k);
  return oldLook ? out.toDataURL() : inked(out, 2.6);
}

// O mundo (0,0) fica no centro; estas posições caem perto do meio da tela grande
const ON_FOOT = new Set(['villager', 'soldier', 'swordsman', 'templar', 'warden', 'maceman', 'confessor', 'preacher', 'royalarcher', 'archer', 'ambusher', 'cleaver', 'skirmisher', 'crossbow', 'arquebus', 'champion', 'healer', 'priest', 'axeman', 'slinger', 'paveser', 'greatsword', 'ex_raider', 'ex_sneak', 'ex_woodsman', 'ex_brute', 'ex_deserter', 'ex_masked']);
// quanto da altura do desenho fica de fora no alto do ícone
const SKIP_TOP = { soldier: 0.17, greatsword: 0.32 };
const unitIcon = (type, tier, fem, civ, skip = SKIP_TOP[type]) => fromSprite(() => drawUnit({
  id: 1, type, tier, fem, civ, era: ['champion', 'priest', 'templar', 'crossbow'].includes(type) ? 4 : type.startsWith('ex_') ? 1 : 3, team: 0, x: 1, y: 1, face: 1, hp: 1, maxHp: 1, state: 'idle',
  walking: false, working: false, hitFlash: 0, attackAnim: 0, carry: 0, dry: true,
}), 4, !oldLook && ON_FOOT.has(type) ? type === 'axeman' && civ !== 'egypt' ? 0.86 : 0.7 : 0, !oldLook && skip || 0);
const buildingIcon = (type, era, egypt = false) => {
  const d = DEF[type];
  // Muralha/portão: o ícone mostra um trecho ligado dos dois lados
  const links = d.wall || d.gate ? [true, true, false, false] : undefined;
  return fromSprite(() => drawBuilding({
    id: 1, icon: true, type, team: 0, era, links, egypt, x: -d.size / 2, y: -d.size / 2, size: d.size, progress: 1,
    walkable: !!d.walkable, amount: d.food || 0, hp: 1, maxHp: 1, queue: [], pen: d.pen && [d.pen.takes[0], d.pen.takes[0]],
  }), 1.6);
};
// tropa egípcia no botão: recortada e enquadrada como as medievais (a Arena usa a figura inteira)
const EG_FIGURE = { eg_shelter: 'ram', eg_siegetower: 'catapult', eg_priest: 'priest', eg_camel: 'warcamel', eg_oxcart: 'oxcart', eg_donkeycart: 'donkeycart', eg_elephant: 'warelephant', eg_leopard: 'tamepanther', eg_warleopard: 'warpanther', eg_mc_axeman: 'axeman', eg_mc_slinger: 'slinger', eg_mc_paveser: 'paveser', eg_mc_greatsword: 'greatsword', eg_mc_blackknight: 'blackknight' };   // desenhadas por drawFigure
// enquadramento próprio: machado largo do Corredor e leque alto do Porta-estandarte
const EG_CLOSE = { eg_runner: [-0.03, 0.76, 0.52], eg_bearer: [-0.02, 0.76, 0.5] };
const egyptTile = type => EG_FIGURE[type] ? unitIcon(EG_FIGURE[type], undefined, false, 'egypt', type === 'eg_mc_greatsword' ? 0.22 : undefined) : fromSprite(() => ctx.drawImage(egyptStill(type, 4), 0, 0), 1, type.includes('chariot') ? 0 : 0.7, type === 'eg_lancer' ? 0.17 : 0, /^eg_lancer[23]$/.test(type) ? [0.345, 0.5, 0.62] : EG_CLOSE[type] || null);
// Ícone com era fixa (a primeira em que o prédio aparece, a partir da II, a mais legível pequena)
const ICON_ERA = { tavern: 3, corral: 3, beasthouse: 4, fold: 2, citadel: 5, mon_abund: 5, mon_guerra: 5, mon_saber: 5, house: 2, store: 2, farm: 2, palisade: 2, gate: 2, widegate: 2, mine: 2, market: 2, mill: 2, sawmill: 2, dock: 2, barracks: 2, archery: 2, blacksmith: 2, masonry: 3, library: 3, tower: 2, watch: 2, outpost: 2, wall: 3, stonegate: 3, widestonegate: 3, stable: 3, chapel: 3, temple: 4, deepmine: 4, deepquarry: 4, siege: 4, stonetower: 4 };
const resourceIcon = (type, id = 1) => fromSprite(() => drawResource({ id, type, x: 0, y: 0, size: 1, amount: RESOURCES[type].amount, species: 'oak' }), 4);

// ---------- ícones de ação (desenhados à mão, em 128×128) ----------
function drawn(paint) {
  const base = document.createElement('canvas'); base.width = base.height = SIZE;
  const b = base.getContext('2d', READ);
  b.lineCap = b.lineJoin = 'round';
  if (oldLook) { paint(b); return base.toDataURL(); }
  // contorno escuro em volta da silhueta e luz da esquerda, iguais para todos
  b.translate(SIZE * 0.06, SIZE * 0.05); b.scale(0.88, 0.88); paint(b); b.setTransform(1, 0, 0, 1, 0, 0);
  const l = b.createLinearGradient(20, 10, 108, 118);
  l.addColorStop(0, 'rgba(255,246,220,.3)'); l.addColorStop(0.45, 'rgba(255,246,220,0)'); l.addColorStop(1, 'rgba(24,10,20,.34)');
  b.globalCompositeOperation = 'source-atop'; b.fillStyle = l; b.fillRect(0, 0, SIZE, SIZE);
  return inked(base, 4.6);
}
// Põe o contorno escuro por trás da silhueta (só do que é opaco: sombra no chão não ganha contorno)
function inked(base, r) {
  const ink = document.createElement('canvas'), out = document.createElement('canvas');
  ink.width = ink.height = out.width = out.height = SIZE;
  const k = ink.getContext('2d', READ), g = out.getContext('2d', READ), im = base.getContext('2d').getImageData(0, 0, SIZE, SIZE), d = im.data;
  for (let i = 0; i < d.length; i += 4) { d[i] = 36; d[i + 1] = 22; d[i + 2] = 14; d[i + 3] = d[i + 3] < 130 ? 0 : d[i + 3]; }
  k.putImageData(im, 0, 0);
  g.globalAlpha = 0.3; g.drawImage(ink, r * 0.65, r * 1.3); g.globalAlpha = 1;
  for (let i = 0; i < 10; i++) g.drawImage(ink, Math.cos(i * Math.PI / 5) * r, Math.sin(i * Math.PI / 5) * r);
  g.drawImage(base, 0, 0);
  return out.toDataURL();
}

// Cada ícone só é desenhado quando alguém o usa pela primeira vez: os ~180 juntos seguravam a abertura do jogo.
// `old` = como eram até a v0.115.0 (Debug vitrine, seção Telas e botões)
const done = [{}, {}];
export function buildIcons(old = false) {
  const put = (name, make) => {
    let url = done[old ? 1 : 0][name];
    Object.defineProperty(ICONS, name, { enumerable: true, configurable: true, get() {
      if (url) return url;
      oldLook = old;
      try { url = done[old ? 1 : 0][name] = make(); } finally { oldLook = false; }
      return url;
    } });
  };
  for (const t of ['villager', 'scout', 'soldier', 'swordsman', 'templar', 'warden', 'maceman', 'confessor', 'preacher', 'royalarcher', 'archer', 'ambusher', 'cleaver', 'roper', 'skirmisher', 'crossbow', 'cavalry', 'horsearcher', 'lancer', 'champion', 'royalknight', 'healer', 'priest', 'catapult', 'bombard', 'ram', 'arquebus', 'ex_raider', 'ex_sneak', 'ex_woodsman', 'ex_brute', 'ex_deserter', 'ex_masked', 'axeman', 'slinger', 'paveser', 'greatsword', 'blackknight', 'tameelephant', 'warelephant', 'tamecamel', 'warcamel', 'tamebuffalo', 'oxcart', 'donkeycart', 'tamesheep', 'tamegoat', 'tamebear', 'tamelion', 'tametiger', 'tamepanther', 'warbear', 'warlion', 'wartiger', 'warpanther', 'tamecroc', 'tamehippo', 'fishboat']) put(t, () => unitIcon(t));
  // unidades que só o Egito treina: o ícone vale também quando o seu lado é medieval (lista da Arena)
  for (const [t, { art }] of Object.entries(UNITS)) if (art?.startsWith('eg_')) put(t, () => egyptTile(art));
  put('villagerf', () => unitIcon('villager', undefined, true));   // aldeã (painel da selecionada)
  for (const [t, { techs }] of Object.entries(TROOPS)) techs.forEach((_, k) => { put(t + '_' + (k + 1), () => unitIcon(t, k + 1)); });
  ['galley', 'wargalley', 'galleass'].forEach((k, tier) => { put(k, () => unitIcon('galley', tier)); });
  ['transport', 'transport2', 'transport3'].forEach((k, tier) => { put(k, () => unitIcon('transport', tier)); });
  ['fireship', 'heavyfire'].forEach((k, tier) => { put(k, () => unitIcon('fireship', tier)); });
  ['siegeship', 'cannonship'].forEach((k, tier) => { put(k, () => unitIcon('siegeship', tier)); });   // também são os ícones das pesquisas da Doca
  for (let era = 1; era <= 5; era++) put('keep' + era, () => buildingIcon('keep', era));
  for (const t of ['keep', 'house', 'farm', 'store', 'tower', 'watch', 'outpost', 'barracks', 'archery', 'stable', 'corral', 'beasthouse', 'fold', 'blacksmith', 'tavern', 'masonry', 'library', 'mon_abund', 'mon_guerra', 'mon_saber', 'palisade', 'gate', 'wall', 'stonegate', 'chapel', 'temple', 'stonetower', 'siege', 'mine', 'market', 'mill', 'sawmill', 'dock', 'deepmine', 'deepquarry', 'citadel', 'widegate', 'widestonegate']) put(t, () => buildingIcon(t, ICON_ERA[t]));
  put('wood', () => resourceIcon('tree', 1));     // árvore redonda
  put('stone', () => resourceIcon('stone', 1));   // bloco de pedreira (cinza-areia)
  for (const [name, paint] of Object.entries(old ? BASE_ICONS : { ...BASE_ICONS, ...ART_ICONS })) put(name, () => drawn(paint));
}

// Adianta os ícones que ninguém pediu ainda, um por vez, nas folgas do navegador
export function warmIcons(names = Object.keys(ICONS)) {
  const later = window.requestIdleCallback || (f => setTimeout(f, 40));
  const next = () => { const n = names.shift(); if (!n) return; void ICONS[n]; later(next); };
  later(next);
}
