// =====================================================================
// INTERFACE (HTML): barra de recursos, painel de seleção, botões,
// avisos, menu de pausa e telas de início/fim.
// =====================================================================
import { egy } from './civ-texto.js';
import { civName, civShort, civPlural, civHas, civTech, civIcon, civDesc, mountOf, trainList, civStrong, civTip, buildCost, animalName, noTame } from './civ.js';
import { bench, startSequence } from './estresse.js';
import { meter, showMeter } from './medidor.js';
import { probeReport, keepReport, lastReport } from './diario.js';
import { arena, GODS, SUBS, COMMONS, NOVAS, arenaUnits } from './egito.js';
import { lookOfVillage, villageName, troopOf, troopsOf, allyProblem, ally, trainInVillage, trainProblem, cancelTrain } from './aldeias.js';
import { MERC, VILLAGE, DEF, RAM, UNITS, FOLD, ELITE, FORMATIONS, STANCES, STANCE_DEFAULT, BUILDINGS, JOBS, RESOURCES, FISH, RESOURCE_NAMES, STATE_NAMES, BUILD_MENU, DIFFICULTY, MAX_POP, TECHS, AGES, TECH_LEVEL_AGE, TECH_QUEUE_MAX, MILL, MINE, SAW, BUILD_TABS, BUILD_TIPS, UPGRADE, CITY_TECHS, ROYAL_SAPPERS, MARKET, DEEP_MINE, MAP_SIZES, MAP_SIZE, DEMOLISH, CHEATS, SPECT_LEVELS, AI_STYLES, ANIMALS, FAUNA, TOWER_UP, CONVERT_CLASSES, TAMING, RELICS, OUTLAWS, REVOLT, CIVS, civLevel } from './config.js';
import { formUnits, isGroup } from './movement.js';
import { isTransport, loadOf, capOf, boarders, landAtPoint } from './transporte.js';
import { G, app, prefs, cam, everyone, view, canAfford, resourcesOf, oreOf, TEAM_NAME, aiOf, infinite, cheat, fishCarry, shipStats, troopStats } from './state.js';
import { initFog, fogView, fogOn, canSee, tileVisible } from './fog.js';
import { setExplore } from './explorar.js';
import { sfx, audio, setVolume, setMuted } from './audio.js';
import { savedInfo, clearSave, saveGame, CAMPAIGN_KEY } from './save.js';
import { centerOn } from './camera.js';
import { endStatsHtml } from './stats.js';
import { VERSION, VERSION_DATE } from './version.js';
import { icon } from './render/icons.js';
import { setOldSkin } from './render/skin.js';
import { kill } from './entities.js';
import { adviceOf, spawnDebug } from './fauna.js';
import { collectRelic, guardsOf, lookOf, toChapel, canDismantle, dismantle } from './reliquias.js';
import { affordable, noRoom, offerOf, recruit, recruitCost, sendAway, yieldedOf } from './rendicao.js';
import { endTrip, escortsOf, freeEscorts } from './escolta.js';
import { defend, defending, standDown } from './fuga.js';
import { freeWardens, freeWardensOf, sendWardens, wardensOf } from './guarda.js';
import { crewOf, isRam, leaveRam, ramPower } from './ariete.js';
import { allClear, bellOn, canShelter, defenseOf, extraArrows, insideOf, release, ring, shelterCap } from './abrigo.js';
import { baitCost, beastCount, beastMax, inThe, isBeast, toThe } from './feras.js';
import { tamingOn, tameOf, penFor, tameLock, tameTime, callTamer, penCount, penCap, penFree, penOn, mountOn, breeder } from './domesticar.js';
import { mapCode, parseMapCode, mapGen, typeName, SEA_PICK, MAP_TYPES } from './map.js';
import { unitCap, needsTechText, reqText, popUsed, popCap, hiddenMon, eliteCap, trainUnit, placeBuilding, placeWall, isLine, plannedLine, lineInfo, canPlace, placeProblem, ghostPosition, techItems, techLevelFor, techLockFor, techProblem, enqueueTech, cancelTechAt, cancelAllTech, ageOf, nextAge, startAge, cancelAge, ageLock, nameOf, cancelUpgrade, cityDone, cityCost, woodWallsGone, cityAt, cityBusy, marketPrice, marketTrade, canRotate, canMirror, rotateWall, overMax, countOf, restoreUnder, eliteCount, eliteFull, eliteText, popBlocked, popOf, mountText } from './buildings.js';
import { screenToWorld } from './camera.js';
import { hire, hireProblem, hireCost, waitLeft, bandCount, bandLimit, bandsOf, bandText, bandTypes, dismissBand, clock as mmss } from './mercenarios.js';
import { sendRepair, repairersOf, repairCostPerHp, setPriority, millFarms, millTier, mineTier, sawTier, touches } from './units.js';
import { rangeOf, isFighter, docile, pinned } from './combat.js';
import { markTutorial, skipStep, TUTORIAL_SUMMARY } from './tutorial.js';
import { telaCampanha, telaMissao, telaFim } from './campanha/telas.js';
import { venceu } from './campanha/progresso.js';
import { objetivos, missao } from './campanha/motor.js';
import { resetHints, hintsHtml, setupHintsOptions } from './dicas.js';
import { registerSW, hasSW, fetchWaiting, activateAndReload, resetSW } from './pwa.js';

const $ = id => document.getElementById(id);
const formatTime = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const isTouch = () => matchMedia('(pointer:coarse)').matches;

// Atualiza o HTML de um elemento mexendo só no que mudou.
// Trocar innerHTML inteiro recria as imagens dos ícones, e isso fazia a
// barra de baixo dar "piscadinhas" 5 vezes por segundo.
const tpl = document.createElement('template');
// deep = false: só os elementos de primeiro nível e seus atributos
function patch(el, html, deep = true) {
  tpl.innerHTML = html;
  morph(el, tpl.content, deep);
}
function morph(el, src, deep = true) {
  const a = el.childNodes, b = src.childNodes;
  for (let i = 0; i < b.length; i++) {
    const n = b[i], o = a[i];
    if (!o) { el.appendChild(n.cloneNode(true)); continue; }
    if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName) { el.replaceChild(n.cloneNode(true), o); continue; }
    if (n.nodeType === 3) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; continue; }
    if (n.nodeType !== 1) continue;
    for (const at of [...o.attributes]) if (!n.hasAttribute(at.name)) o.removeAttribute(at.name);
    for (const at of n.attributes) if (o.getAttribute(at.name) !== at.value) o.setAttribute(at.name, at.value);
    if (deep) morph(o, n);
  }
  while (a.length > b.length) el.removeChild(el.lastChild);
}
// Aprisco: comida por minuto e a próxima cria
const foldLine = b => ` · +${Math.round(penCount(b) * FOLD.food * 60)} de comida por minuto · ${breeder(b) ? `cria em ${Math.max(1, Math.ceil(FOLD.breed - (b.breedT || 0)))} s` : penCount(b) >= penCap(b) ? 'cheio, não procria' : 'para procriar: 2 da mesma espécie'}`;
const PLURAL = { axeman: 'Coustilliers', slinger: 'Fundeiros', paveser: 'Paveseiros', greatsword: 'Voulgiers', blackknight: 'Gendarmes', ex_raider: 'Salteadores', ex_sneak: 'Gatunos', ex_woodsman: 'Mateiros', ex_brute: 'Brutamontes', ex_deserter: 'Desertores', ex_masked: 'Mascarados', villager: 'Aldeões', soldier: 'Lanceiros', swordsman: 'Espadachins', templar: 'Templários', warden: 'Guardas', bugler: 'Corneteiros', maceman: 'Maceiros', confessor: 'Confessores', preacher: 'Pregadores', royalarcher: 'Arqueiros reais', runner: 'Corredores', climber: 'Escaladores', priestess: 'Sacerdotisas', bearer: 'Porta-estandartes', reader: 'Leitores', archer: 'Arqueiros', ambusher: 'Emboscadores', cleaver: 'Quebra-escudos', roper: 'Laçadores', skirmisher: 'Escaramuçadores', crossbow: 'Besteiros', cavalry: 'Cavaleiros', horsearcher: 'Arqueiros a cavalo', lancer: 'Lanceiros a cavalo', scout: 'Exploradores', healer: 'Monges', priest: 'Sacerdotes', ram: 'Aríetes', catapult: 'Catapultas', bombard: 'Bombardas', arquebus: 'Arcabuzeiros', fishboat: 'Barcos de pesca', galley: 'Galés', fireship: 'Navios de fogo', siegeship: 'Navios de cerco', transport: 'Transportes', champion: 'Campeões', tameelephant: 'Elefantes domesticados', warelephant: 'Elefantes de guerra', tamecamel: 'Camelos domesticados', tamebuffalo: 'Búfalos domesticados', tamesheep: 'Ovelhas domesticadas', tamegoat: 'Cabras domesticadas', warcamel: 'Camelos de guerra', oxcart: 'Carros de bois', donkeycart: 'Carros de burro', tamebear: 'Ursos domados', tamelion: 'Leões domados', tametiger: 'Tigres domados', tamepanther: 'Panteras domadas', warbear: 'Ursos de guerra', warlion: 'Leões de guerra', wartiger: 'Tigres de guerra', warpanther: 'Panteras de guerra', tamecroc: 'Crocodilos domados', tamehippo: 'Hipopótamos domados', royalknight: 'Cavaleiros reais' };

// Custo com a cor de cada recurso; o que falta fica vermelho
function costHtml(cost) {
  return Object.entries(cost).map(([k, v]) =>
    `<span class="cost${G.res[k] < v ? ' short' : ''}">${icon(k, 'ic-r')}${v}</span>`).join(' ');
}

// Barra de vida em HTML
const hpBar = f => `<span class="hp"><i style="width:${Math.max(0, Math.min(1, f)) * 100}%"></i></span>`;

// ---------- avisos rápidos ----------
// prio: 0 = comum, 1 = importante, 2 = urgente (ataque, em vermelho).
// Somem sozinhos (TOAST_SECONDS). Vários juntos entram numa fila curta;
// o urgente passa na frente e nenhum aviso comum o cobre. toast(null)
// esconde o aviso atual (se não for urgente). O tempo é contado pelo laço
// do jogo (tickToasts), não por setTimeout.
const TOAST_SECONDS = [4, 5, 6], TOAST_MIN = 1.5, TOAST_QUEUE = 3;
let toastNow = null, toastQueue = [];
const clock = () => performance.now() / 1000;
// spect = aviso feito para o Debug IAs; lá os avisos "seus" (do time 0) ficam quietos
export function toast(text, prio = 0, spect = false) {
  if (text != null && G && G.spectate && !spect) return;
  if (G && G.over && !G.title) return;   // partida acabou: nada de aviso atrasado (não passa para a próxima)
  if (text == null) {
    if (toastNow && toastNow.prio < 2) toastNow.until = 0;
    toastQueue = toastQueue.filter(t => t.prio >= 2);
    return tickToasts();
  }
  text = egy(text);
  const t = { text, prio, until: 0 };
  if (toastNow && toastNow.text === text && toastNow.until > clock()) { toastNow.until = clock() + TOAST_SECONDS[prio]; return; }
  if (!toastNow || toastNow.until <= clock() || prio > toastNow.prio) showToast(t);
  else {
    toastQueue = toastQueue.filter(q => q.text !== text);
    if (prio >= 2) toastQueue.unshift(t); else toastQueue.push(t);
    toastQueue.sort((x, y) => y.prio - x.prio);
    toastQueue.splice(TOAST_QUEUE);
    // tem fila: o aviso atual (se não for urgente) encurta
    if (toastNow.prio < 2) toastNow.until = Math.min(toastNow.until, toastNow.shown + TOAST_MIN);
  }
}
// Celular em pé: o aviso fica logo abaixo dos atalhos (que podem virar duas linhas); nas outras telas, a posição é a do CSS
const emPe = window.matchMedia?.('(max-width: 560px) and (orientation: portrait)');
function placeToast() {
  const q = $('quick'), top = emPe?.matches ? q.offsetTop + q.offsetHeight + 6 + 'px' : '';
  if ($('toast').style.top !== top) $('toast').style.top = top;
}
function showToast(t) {
  const el = $('toast');
  t.shown = clock(); t.until = t.shown + TOAST_SECONDS[t.prio];
  toastNow = t;
  el.textContent = t.text;
  el.classList.toggle('urgent', t.prio >= 2);
  el.style.opacity = 1;
  placeToast();
}
// Chamado a cada quadro pelo main.js
export function tickToasts() {
  if (toastNow) placeToast();
  if (!toastNow || toastNow.until > clock()) return;
  const next = toastQueue.shift();
  if (next) { showToast(next); return; }
  $('toast').style.opacity = 0;
  toastNow = null;
}
// Partida nova/continuada: nada de aviso herdado da anterior
export function resetToasts() {
  resetHints();   // mini tutoriais: fila limpa a cada partida
  toastNow = null; toastQueue = [];
  $('toast').style.opacity = 0;
  $('toast').textContent = '';
  $('btnAlert').hidden = true;
  spent.food = spent.wood = spent.gold = spent.stone = null; lastRes = null;
  $('toast').classList.remove('urgent');
}

// O que falta para pagar um custo (texto curto para aviso)
export function missingText(cost, team = 0) {
  const res = resourcesOf(team);
  const miss = Object.entries(cost).filter(([k, v]) => res[k] < v).map(([k, v]) => `${Math.ceil(v - res[k])} de ${RESOURCE_NAMES[k]}`);
  return miss.length ? 'Falta ' + miss.join(' e ') : '';
}

// ---------- botões de ação ----------
// Os botões só são recriados quando a lista muda (senão um toque poderia
// "cair" num botão que acabou de ser substituído). Entre uma recriação e
// outra, só o conteúdo de dentro de cada botão é atualizado.
let actionsKey = '';
export function refreshActions() { actionsKey = null; }   // null: força redesenhar até lista vazia

function currentActions() {
  if (G.spectate) return [];   // Debug IAs: você só assiste
  if (G.placing) return placingActions();
  if (G.groupMode) return groupActions();
  if (G.jobMode) return jobActions();
  if (G.attackMove) return [
    { id: 'hint', icon: 'attack', label: isTouch() ? 'Toque no destino' : 'Clique no destino', sub: 'o exército luta no caminho', inert: true },
    { id: 'cancelamove', icon: 'cancel', label: 'Cancelar', sub: 'ataque' }];
  if (G.shelterPick && !G.selection.some(e => e.kind === 'u' && e.team === 0)) G.shelterPick = false;
  if (G.shelterPick) return [
    { id: 'hint', icon: 'bell', label: isTouch() ? 'Toque no abrigo' : 'Clique no abrigo', sub: 'Base, Posto, Cidadela, Torre ou Balista', inert: true },
    { id: 'cancelshelter', icon: 'cancel', label: 'Cancelar', sub: 'abrigar' }];
  if (G.egypt && !G.egypt.bench && (app.frozen || !G.selection.length)) return arenaActions();
  return mainActions();
}

// Debug expansão, sem nada selecionado (ou com o tempo parado): tropas egípcias ou do jogo base para colocar na arena
function arenaActions() {
  const put = G.egypt.put, touch = isTouch();
  return [
    { id: 'egtime:' + +app.frozen, icon: app.frozen ? 'confirm' : 'stance_hold', tile: true, cls: app.frozen ? 'job main' : 'job', label: app.frozen ? 'Soltar' : 'Parar tempo', sub: touch ? (app.frozen ? 'começa a luta' : 'montar a cena') : 'Espaço' },
    { id: 'egside:' + arena.team, icon: arena.team ? 'attack' : 'army', tile: true, cls: 'job', label: arena.team ? 'Inimigo' : 'Seu lado', sub: 'toque: trocar' },
    { id: 'eglist:' + +arena.egypt, icon: arena.egypt ? 'eg_guard' : 'champion', tile: true, cls: 'job', label: arena.egypt ? 'Egípcios' : 'Medievais', sub: 'toque: trocar' },
    ...(put ? [{ id: 'egoff', icon: 'cancel', tile: true, label: 'Cancelar', sub: touch ? 'toque no mapa põe' : 'direito põe' }] : []),
    ...arenaUnits().map(t => ({ id: `egput:${t}${put === t ? ':on' : ''}`, icon: t, tile: true, cls: put === t ? 'job main' : 'job', label: UNITS[t].short || UNITS[t].name, title: UNITS[t].name })),
  ];
}

// Salvar a seleção num grupo: uma peça por vaga (mostra o que já tem)
const GROUP_SLOTS = 5;
function groupActions() {
  const list = [];
  for (let n = 1; n <= GROUP_SLOTS; n++) {
    const g = (G.groups?.[n] || []).filter(e => !e.dead);
    list.push({ id: 'setgroup:' + n, icon: g.length ? groupIconType(g) : 'groupslot', tile: true, label: 'Grupo ' + n, sub: g.length ? `trocar (${g.length})` : 'vazio' });
  }
  list.push({ id: 'cancelgroup', icon: 'cancel', label: 'Cancelar', sub: 'grupo' });
  return list;
}
// Profissão dos aldeões selecionados: uma peça por profissão
const selVillagers = () => G.selection.filter(e => e.kind === 'u' && e.team === 0 && e.type === 'villager');
export const jobOf = v => Object.keys(JOBS).find(j => JOBS[j].flag && v[JOBS[j].flag]) || 'gatherer';
const jobShown = j => j === 'tamer' ? tamingOn() : j !== 'hunter' || !!G.fauna && (!!G.fauna.length || G.faunaOn != null);
function jobActions() {
  const vs = selVillagers();
  return [...Object.entries(JOBS).filter(([j]) => jobShown(j)).map(([j, d]) => {
    const n = vs.filter(v => jobOf(v) === j).length, all = n === vs.length;
    return { id: 'job:' + j, icon: d.icon, tile: true, cls: all ? 'job main' : 'job', label: d.name, sub: all ? 'atual' : n ? `${n} de ${vs.length}` : d.sub, title: `${d.name}: ${d.desc}` };
  }), { id: 'canceljob', icon: 'cancel', tile: true, label: 'Cancelar', sub: 'profissão' }];
}
function setJob(job) {
  const vs = selVillagers(), d = JOBS[job], flag = d.flag;
  for (const v of vs) {
    if (jobOf(v) === job) continue;
    for (const o of Object.values(JOBS)) if (o.flag) v[o.flag] = false;
    if (flag) { v[flag] = true; v[flag + 'Timer'] = 0; }
  }
  if (vs.length) toast(`Profissão ${d.name} para ${vs.length > 1 ? vs.length + ' aldeões' : '1 aldeão'}: ${d.desc}`);
}

// Tipo mais comum do grupo (para o ícone)
function groupIconType(g) {
  const count = {};
  for (const e of g) count[e.type] = (count[e.type] || 0) + 1;
  return Object.entries(count).sort((a, b) => b[1] - a[1])[0][0];
}

// Posicionando construção. No celular: toca no mapa -> confirma.
function placingActions() {
  const name = bName(G.placing), cost = costHtml(buildCost(G.placing));
  const cancel = { id: 'cancel', icon: 'cancel', label: 'Cancelar', sub: name };
  if (isLine(G.placing)) return lineActions(name, cancel, cost);
  // O custo continua à vista enquanto se escolhe o lugar
  if (!G.placeAt) return [{ id: 'hint', icon: G.placing, label: isTouch() ? 'Toque no mapa' : G.placedOne ? 'Clique: outra' : 'Clique no mapa',
    sub: cost, title: isTouch() ? 'Toque onde construir ' + name : 'Clique onde construir ' + name + (canMirror(G.placing) ? ' (R: espelhar; ' : ' (') + 'botão direito ou Esc: parar)', inert: true }, cancel];
  const [x, y] = ghostPosition(...G.hover);
  const why = placeProblem(G.placing, x, y);
  return [...(canRotate(G.placing) ? [rotateBtn()] : []), { id: 'confirm', icon: 'confirm', label: 'Confirmar', sub: why ? 'lugar ruim' : cost, cls: 'main', title: name,
    locked: why ? `Não dá aqui: ${why}. Toque no mapa para mudar o lugar` : '' }, cancel];
}

// Girar a peça solta de muralha/portão, ou espelhar o prédio (R no computador)
const rotateBtn = () => canMirror(G.placing)
  ? { id: 'rotate', icon: 'rotate', label: 'Espelhar', sub: isTouch() ? 'só o visual' : 'tecla R', title: 'Espelhar o prédio (muda só o desenho, não a área)' }
  : ({ id: 'rotate', icon: 'rotate', label: 'Girar', sub: isLine(G.placing) && G.lineStart ? 'muda a quina' : isTouch() ? 'peça solta' : 'tecla R', title: 'Peça solta: gira. Linha: troca a quina entre o trecho reto e o da diagonal' });

// Muralha: começo -> fim -> (celular) confirmar
function lineActions(name, cancel, perPiece) {
  const touch = isTouch();
  if (!G.lineStart) return [rotateBtn(), { id: 'hint', icon: G.placing, label: touch ? 'Toque no começo' : 'Clique no começo',
    sub: perPiece + ' /peça', title: touch ? 'Toque no começo da ' + name : 'Clique no começo, depois no fim (Esc: parar)', inert: true }, cancel];
  if (!touch) return [rotateBtn(), { id: 'hint', icon: G.placing, label: 'Clique no fim', sub: perPiece + ' /peça', title: 'Botão direito: recomeçar', inert: true }, cancel];
  const { ok, cost } = lineInfo(G.placing, plannedLine(...G.hover));
  return [rotateBtn(), { id: 'confirm', icon: 'confirm', label: 'Confirmar', sub: ok.length ? costHtml(cost) : 'lugar ruim', cls: 'main',
    title: `${ok.length} peça${ok.length > 1 ? 's' : ''} de ${name}`, locked: ok.length ? '' : 'Não dá aqui: caminho ocupado. Toque no mapa para mudar o fim' },
    { id: 'hint', icon: G.placing, label: 'Toque no fim', sub: `${ok.length} peça${ok.length === 1 ? '' : 's'} · muda o fim`, inert: true }, cancel];
}

// Prédio danificado: botão Consertar (chama aldeões; gasta madeira aos poucos)
function repairAction(b) {
  if (b.progress < 1 || b.hp >= b.maxHp || b.team !== 0) return null;   // Fazenda também (decisão de 14/12)
  const n = repairersOf(b), wood = Math.ceil((b.maxHp - b.hp) * repairCostPerHp(b));
  return { id: 'repair', icon: 'builder', tile: true, label: n ? `Consertando` : 'Consertar', disabled: n >= 3,
    sub: n ? `${n} de 3 aldeões` : costHtml({ wood }),
    title: `Chama aldeões (os mais perto, até 3) para consertar: gasta até ${wood} de madeira aos poucos. Também dá para ${isTouch() ? 'tocar no prédio com aldeões selecionados' : 'selecionar aldeões e clicar com o botão direito no prédio'}.` };
}

// Pesquisas da cidade deste prédio (Base: Carrinho, Muralhas; Depósito:
// Machado, Mineração, Arado). Prévia a partir da era anterior.
function cityTiles(b) {
  const list = [], isBase = !!BUILDINGS[b.type].base;
  for (const [t, base] of Object.entries(CITY_TECHS)) {
    const info = civTech(t, base);
    const mine = techItems(b), planned = mine.some(it => it.kind === 'city' && it.tech === t);
    if (!civHas(t) || !cityAt(b, t) || cityDone(0, t) || planned || ageOf(0) < info.age - 1 || (!info.show && info.needs && !cityDone(0, info.needs) && !mine.some(it => it.kind === 'city' && it.tech === info.needs))) continue;
    const busy = cityBusy(0, t), locked = ageLock(0, info.age), cost = cityCost(0, t), working = mine.length > 0;
    const queued = working || !!b.advancing;   // avançando de era conta como ocupada: entra na fila
    const full = queued && (mine.length >= TECH_QUEUE_MAX || t === 'stonewalls');
    // Torre/Balista: a trava diz o que falta (pesquisa anterior, Seteiras na Base, Flechas, Alvenaria)
    const prior = info.show && !locked ? (info.needs && !cityDone(0, info.needs) && !mine.some(it => it.kind === 'city' && it.tech === info.needs) ? `Falta ${civTech(info.needs, CITY_TECHS[info.needs]).name}` : '') || needsTechText(0, info) : '';
    const why = locked || prior || (full ? (t === 'stonewalls' ? (b.advancing ? 'Muralhas de pedra só com a Base livre: espere o avanço de era' : 'Muralhas de pedra só com a Base livre') : 'Fila cheia (máximo 3)') : '');
    list.push({ id: 'city:' + t, icon: civIcon(t) ? t : info.icon || 'wall', tile: true, cls: (info.show || info.at === 'archery') && !why && Object.keys(cost).length > 2 ? 'rtile cost3' : 'rtile', label: info.short, locked: why, cost, disabled: busy,
      sub: locked ? `${icon('lock', 'ic-r')}${AGES[info.age - 1].short}` : prior ? `${icon('lock', 'ic-r')}requisito` : busy ? 'em outro prédio' : full ? (t === 'stonewalls' ? 'só com a Base livre' : 'fila cheia') : costHtml(cost),
      title: `${info.name} (${info.time} s): ${info.desc}${isBase ? ' A base para de treinar enquanto isso.' : ''}${b.advancing ? ' A Base está avançando de era: entra na fila, já paga e começa quando a era terminar.' : working ? ' Entra na fila e já paga; cancelar devolve tudo.' : ''}` });
  }
  return list;
}

// Mercado: vender/comprar 100 de comida, madeira ou pedra por ouro
function marketTiles() {
  const list = [];
  for (const res of ['food', 'wood', 'stone']) {
    const pr = marketPrice(0, res), name = RESOURCE_NAMES[res];
    list.push({ id: 'trade:sell:' + res, icon: res, tile: true, label: 'Vender', disabled: G.res[res] < MARKET.lot,
      sub: `${icon('gold', 'ic-r')}+${pr.sell}`, title: `Vende ${MARKET.lot} de ${name} por ${pr.sell} de ouro (o preço cai a cada venda e volta aos poucos)` });
    list.push({ id: 'trade:buy:' + res, icon: res, tile: true, label: 'Comprar', disabled: G.res.gold < pr.buy,
      sub: costHtml({ gold: pr.buy }), title: `Compra ${MARKET.lot} de ${name} por ${pr.buy} de ouro (o preço sobe a cada compra e volta aos poucos)` });
  }
  return list;
}

// Animal selecionado que dá para domesticar: chama um aldeão
const tameTile = (a, id, cls = '') => {
  const lock = tameLock(0, a);
  if (isBeast(a)) return { id, icon: 'tamer', tile: true, cls: 'job ' + cls, label: 'Domar', locked: lock,
    sub: lock ? `${icon('lock', 'ic-r')}${G.age[0] < tameOf(a).age ? AGES[tameOf(a).age - 1].short : beastCount(0, a.type) >= beastMax(a.type) ? `máx. ${beastMax(a.type)}` : 'Casa das Feras'}` : `${icon('food', 'ic-r')}${tameOf(a).food}${tameOf(a).gold ? ` ${icon('gold', 'ic-r')}${tameOf(a).gold}` : ''}/isca`,
    title: `Domar com isca: o aldeão deixa comida perto e recua, e o bicho vem comer; às vezes ele avança antes e morde. ${tameOf(a).rounds} iscas, ${baitCost(a.type).food} de comida${tameOf(a).gold ? ` e ${tameOf(a).gold} de ouro` : ''} cada. Tropa ou luta por perto espanta e a rodada recomeça. ${ANIMALS[a.type].swim ? 'Domado, ele fica de guarda na água' : 'Depois, leve à Casa das Feras'}. Máximo de ${beastMax(a.type)}` };
  return { id, icon: 'tamer', tile: true, cls: 'job ' + cls, label: 'Domesticar', sub: lock ? `${icon('lock', 'ic-r')}${AGES[tameOf(a).age - 1].short}` : `${icon('food', 'ic-r')}${tameOf(a).food}/rodada`, locked: lock,
    title: `Domesticar: ${ANIMALS[a.type].tame.rounds} rodadas, ${Math.round(tameTime(0, a))} s e ${ANIMALS[a.type].tame.food * ANIMALS[a.type].tame.rounds} de comida ao todo. Entre elas ${ANIMALS[a.type].fem ? 'a' : 'o'} ${ANIMALS[a.type].name.toLowerCase()} se solta e o aldeão vai atrás. Tropa a menos de ${TAMING.scare.troop} casas ou luta por perto ${ANIMALS[a.type].fem ? 'a' : 'o'} assusta e a rodada recomeça` };
};
// Aldeões selecionados com animal domesticável à vista: Domesticar é o padrão; Atacar vale para o próximo toque
function wildTiles() {
  const v = G.selection[0], a = G.fauna && G.fauna.filter(o => tameOf(o) && civPens(o) && !noTame(o.type, 0) && !((ANIMALS[o.type].flock || isBeast(o)) && tameLock(0, o)) && canSee(o)).sort((p, q) => Math.hypot(p.x - v.x, p.y - v.y) - Math.hypot(q.x - v.x, q.y - v.y))[0];
  if (!a) return [];
  return [tameTile(a, 'tamemode', G.wildAttack ? '' : 'on'),
    { id: 'wildattack', icon: 'attack', tile: true, cls: G.wildAttack ? 'job on' : 'job', label: 'Atacar', sub: G.wildAttack ? 'toque nele' : 'só 1 toque', title: 'Atacar: o próximo toque num animal domesticável é ataque, não domesticação' }];
}

// Aldeões selecionados: mandar um Guarda para cada um e soltar a escolta (só aparece com algum Guarda vivo)
function wardTiles(vs) {
  const free = freeWardens(0).length, n = vs.reduce((a, v) => a + wardensOf(v).length, 0), list = [];
  if (free || n) list.push({ id: 'ward', icon: 'escort', tile: true, cls: free ? 'main' : '', label: n ? `Escolta (${n})` : 'Escolta', sub: free ? `${free} livre${free > 1 ? 's' : ''}` : 'nenhum livre',
    title: 'Manda 1 Guarda livre para cada aldeão selecionado, começando por quem não tem. Toque de novo para mandar mais. Eles protegem todos os aldeões que trabalham por perto' });
  if (n) list.push({ id: 'wardend', icon: 'cancel', tile: true, label: 'Liberar', sub: `${n} Guarda${n > 1 ? 's' : ''}`, title: 'Fim da escolta: os Guardas voltam para a Base' });
  return list;
}

// Revolução pesquisada: os aldeões selecionados enfrentam quem está perto e depois voltam ao trabalho
function defendTile(vs) {
  if (!cityDone(0, 'revolt')) return [];
  const n = vs.filter(defending).length;
  if (n) return [{ id: 'standdown', icon: 'builder', tile: true, cls: 'on long', label: 'Trabalhar', sub: `${n} lutando`, title: 'Trabalhar: param de lutar e voltam ao que faziam' }];
  return [{ id: 'defend', icon: 'revolt', tile: true, cls: 'long', label: 'Defender', sub: 'enfrentar', title: `Defender: enfrentam o inimigo a até ${REVOLT.look} casas, sem fugir, e depois voltam ao trabalho. Seguram um ataque pequeno; contra um exército, use o Recuar` }];
}

// Bandidos rendidos (rendicao.js): o baú ou um deles selecionado decide por todos; com um só na mira dá para levar só ele
function offerTiles(c) {
  const e = G.selection[0], all = yieldedOf(c), { list, cost } = affordable(all, 0), one = e.yielded && all.length > 1;
  const why = list.length ? '' : noRoom(0) ? 'População cheia: construa Casas' : `Falta ouro: ${recruitCost(all[0]).gold} por este bandido`;
  const out = [{ id: 'recruit', icon: 'ex_' + all[0].type, tile: true, cls: 'main rtile', label: list.length > 1 ? `Recrutar ${list.length}` : 'Recrutar', sub: costHtml(list.length ? cost : recruitCost(all[0])), locked: why,
    title: `Entram para o seu exército com a vida que têm; ocupam população e não recebem melhorias da Ferraria${list.length && list.length < all.length ? `. Só ${list.length} de ${all.length} cabem no seu ouro ou população` : ''}` }];
  if (one) out.push({ id: 'recruitone', icon: 'ex_' + e.type, tile: true, cls: 'rtile', label: 'Só este', sub: costHtml(recruitCost(e)), locked: affordable([e], 0).list.length ? '' : noRoom(0) ? 'População cheia: construa Casas' : missingText(recruitCost(e)), title: `Recrutar só este ${DEF[e.type].name}` });
  out.push({ id: 'letgo', icon: 'cancel', tile: true, cls: 'rtile', label: 'Mandar', sub: 'embora', title: 'Vão embora e não voltam' });
  return out;
}

// Taverna: os grupos das eras já alcançadas (a mais nova primeiro), o que está a caminho, liberar e as pesquisas
let armedBand = null;   // { band, until } — 1º toque em Liberar
const armedOn = band => armedBand && armedBand.band === String(band) && performance.now() < armedBand.until;
const MERC_ICON = { 2: 'axeman', 3: 'paveser', 4: 'greatsword', 5: 'blackknight' };   // a novidade de cada era
const mercIcon = era => civHas(MERC_ICON[era]) ? MERC_ICON[era] : bandTypes(era, 5)[0][0];
function tavernActions(b) {
  const list = [], h = b.hire, out = [];
  if (!h) for (let era = Math.min(5, ageOf(0)); era >= 2; era--) for (const n of [10, 5]) {
    if (!bandTypes(era, n).length) continue;   // era sem grupo nesta civilização
    const why = hireProblem(b, era, n), left = waitLeft(b, n), full = bandCount(0) >= bandLimit();
    list.push({ id: `hire:${era}:${n}`, icon: mercIcon(era), tile: true, cls: 'rtile', label: `${n} · ${AGES[era - 1].short}`, cost: hireCost(era, n), locked: why,
      sub: full ? 'limite' : left > 0 ? mmss(left) : costHtml(hireCost(era, n)), title: `${bandText(era, n)} por ${MERC.price[era][n]} de ouro` });
  }
  else list.push({ id: 'hiring', cls: 'qitem active', raw: true, inert: true, title: `A caminho: ${bandText(h.era, h.n)}`,
    label: `${icon(mercIcon(h.era))}<span class="qbar"><i style="width:${h.time ? Math.min(100, Math.floor(h.t / h.time * 100)) : 100}%"></i></span>` });
  let k = 0;
  for (const [band, men] of bandsOf(0)) { k++; out.push({ id: `release:${band}`, icon: men[0].type, tile: true, cls: armedOn(band) ? 'main' : '', label: armedOn(band) ? 'Confirmar?' : 'Liberar',
    sub: `grupo ${k}: ${men.length}`, title: `Grupo ${k}, ${men.length} vivos: vão embora de vez, sem devolver ouro, e abrem vaga para outro grupo` }); }
  // com o limite cheio, Liberar vem primeiro (no celular a fileira não cabe inteira)
  return [...(bandCount(0) >= bandLimit() ? [...out, ...list] : [...list, ...out]), ...cityTiles(b), ...techChips(b)];
}
// Liberar pede 2 toques (não tem volta)
function releaseBands(bands) {
  const key = bands.join();
  if (!armedOn(key)) { armedBand = { band: key, until: performance.now() + DEMOLISH.confirm * 1000 }; setTimeout(() => { refreshActions(); updateUI(); }, DEMOLISH.confirm * 1000); return; }
  armedBand = null;
  const n = bands.reduce((s, band) => s + dismissBand(0, band), 0);
  toast(n > 1 ? `${n} mercenários foram embora` : 'O mercenário foi embora');
}
const selectedBands = units => [...new Set(units.filter(u => u.band && u.team === 0).map(u => u.band))];

function mainActions() {
  const offer = G.selection.length === 1 && offerOf(G.selection[0]);
  if (offer) return offerTiles(offer);
  if (G.selection.length === 1 && tameOf(G.selection[0]) && civPens(G.selection[0]) && !noTame(G.selection[0].type, 0) && !G.spectate) return [tameTile(G.selection[0], 'tame', 'main')];
  if (G.selection.length === 1 && G.selection[0].kind === 'v') return G.spectate ? [] : villageTiles(G.selection[0]);
  if (G.selection.length === 1 && canDismantle(G.selection[0]) && !G.spectate) return [dismantleTile(G.selection[0])];
  const own = G.selection.filter(e => e.team === 0);

  // Um prédio pronto que treina unidades: botões de treino + fila
  if (own.length === 1 && own[0].kind === 'b') {
    const b = own[0];
    if (b.progress < 1 && b.upgradeFrom) return [{ id: 'demolish', icon: 'cancel', tile: true, label: 'Cancelar reforço', sub: `devolve ${Math.round((1 - b.progress) * 100)}%`, title: 'Volta a ser de madeira e devolve parte do ouro (tecla Delete)' }];
    const fix = repairAction(b);
    const crew = insideOf(b).length, out = crew ? [{ id: 'freeall', icon: 'bell', tile: true, cls: 'main', label: 'Soltar', sub: `${crew} dentro`, title: 'Todos saem; os aldeões voltam ao que faziam' }] : [];
    if (fix && !b.wall && !b.gate && !BUILDINGS[b.type].research && !BUILDINGS[b.type].train) return [...out, fix, demolishTile(b)];
    if (b.progress < 1) return [{ id: 'priority', icon: 'builder', tile: true, cls: b.priority ? 'main' : '', label: b.priority ? 'Prioritária' : 'Prioridade',
      sub: b.priority ? 'toque: tirar' : 'fazer primeiro', title: b.priority ? 'Esta obra é a primeira da fila. Toque para tirar a prioridade.'
        : 'Faz esta obra primeiro: quem está em outra obra vem para cá (a outra espera) e, se ninguém estiver construindo, chama até 3 aldeões' },
      { id: 'demolish', icon: 'cancel', tile: true, label: 'Cancelar obra', sub: `devolve ${Math.round((1 - b.progress) * 100)}%`, title: 'Desmancha a fundação e devolve parte do custo (tecla Delete)' }];
    if (b.wall || b.gate) {
      const list = [];
      // Madeira vira pedra pela pesquisa da Base (Muralhas de pedra), não peça por peça
      if (UPGRADE[b.type] && !cityDone(0, 'stonewalls') && ageOf(0) >= CITY_TECHS.stonewalls.age - 1)
        list.push({ id: 'wallhint', icon: UPGRADE[b.type], tile: true, inert: true, label: 'Virar pedra', sub: 'na Base',
          title: 'Pesquise "Muralhas de pedra" na Base (Era III): toda a paliçada vira pedra de uma vez' });
      if (fix) list.unshift(fix);
      list.push(demolishTile(b));
      return list;
    }
    const list = [...out, ...readyActions(b, fix)];
    if (!DEF[b.type].base) list.push(demolishTile(b));
    return list;
  }
  // Unidades
  const units = own.filter(e => e.kind === 'u');
  if (!units.length) return [];
  const list = [];
  // Menu de construção só com aldeões (com tropas junto, o botão é Atacar)
  if (units.some(u => u.type === 'villager') && !units.some(u => u.type !== 'villager')) {
    const tab = BUILD_TABS[G.buildTab] ? G.buildTab : 'eco';
    // Coluna de abas: um botão com 3 partes (data-tab)
    list.push({ id: 'tabs', cls: 'tabs', raw: true, title: 'Tipo de construção',
      label: Object.entries(BUILD_TABS).map(([k, t]) => `<span data-tab="${k}" class="${k === tab ? 'on' : ''}">${t.label}</span>`).join('') });
    list.push(...defendTile(units), ...wardTiles(units), ...wildTiles());
    BUILD_TABS[tab].items.filter(t => civHas(t) && !((UPGRADE[t] || t === 'widegate') && woodWallsGone(0)) && !hiddenMon(0, t) && (!BUILDINGS[t].pen || penOn(t))).forEach(t => {
      const locked = ageLock(0, BUILDINGS[t].age) || (overMax(0, t) ? `Limite de ${BUILDINGS[t].max} por jogador` : '') || reqText(0, t);
      const sub = ageLock(0, BUILDINGS[t].age) ? `${icon('lock', 'ic-r')}${AGES[BUILDINGS[t].age - 1].short}` : reqText(0, t) ? `${icon('lock', 'ic-r')}${reqText(0, t).replace(/^Precisa (do|da|de) /, '')}` : overMax(0, t) ? `${countOf(0, t)}/${BUILDINGS[t].max}` : costHtml(buildCost(t));
      // botão estreito: nome curto (o nome inteiro e a descrição ficam na dica)
      list.push({ id: 'build:' + t, icon: t, tile: true, label: bShort(t), title: civTip(t) || civDesc(t) || BUILD_TIPS[t] ? `${bName(t)}: ${civTip(t) || civDesc(t) || BUILD_TIPS[t]}` : bName(t), sub, cost: buildCost(t), locked });
    });
  }
  const bands = selectedBands(units);
  if (bands.length) { const n = bands.reduce((s, band) => s + (bandsOf(0).get(band) || []).length, 0), on = armedOn(bands.join());
    list.push({ id: 'releasesel', icon: 'cancel', tile: true, cls: on ? 'main' : '', label: on ? 'Confirmar?' : 'Liberar', sub: `${bands.length > 1 ? bands.length + ' grupos' : 'o grupo'} (${n})`, title: 'Os mercenários do grupo vão embora de vez, sem devolver ouro, e abrem vaga para outro' }); }
  if (units.some(u => u.type !== 'villager' && !UNITS[u.type].support)) list.push({ id: 'amove', icon: 'attack', tile: true, label: 'Atacar', title: 'Atacar movendo: o exército anda até o destino lutando com tudo no caminho (Q)' });
  // Destruir aldeia: ordem à parte (tocar numa aldeia inimiga com a tropa é TOMAR)
  if (units.some(u => u.type !== 'villager' && !UNITS[u.type].support && !UNITS[u.type].boat) && (G.villages || []).some(v => canSee(v) && lookOfVillage(v).owner === 1))
    list.push({ id: 'raze', icon: 'cancel', tile: true, cls: G.razeMode ? 'on' : '', label: 'Destruir', sub: 'aldeia', title: 'Destruir aldeia: ligue e toque na aldeia inimiga. Ela vira ruína para sempre. Sem o botão, tocar nela é tomar' });
  const scouts = units.filter(u => u.type === 'scout');
  if (scouts.length && fogOn()) {
    const on = scouts.every(u => u.explore);
    list.push({ id: 'explore', icon: 'scout', tile: true, cls: on ? 'on' : '', label: on ? 'Parar' : 'Explorar', sub: on ? 'explorando' : 'sozinho', title: on ? 'Parar de explorar sozinho (X)' : 'Explorar sozinho: revela o mapa aos poucos, longe do inimigo; se for atacado, volta à Base (X)' });
  }
  // Monge: buscar relíquia com a escolta dos Templários (escolta.js)
  const monk = G.relics && units.find(u => u.type === 'healer');
  if (monk) {
    const n = freeEscorts(monk).length + escortsOf(monk).length;
    if (monk.relic) list.push({ id: 'relicstore', icon: 'relic', tile: true, cls: 'main', label: 'Guardar', sub: 'na Capela', title: `Leva a relíquia à Capela com vaga mais perto (cada uma guarda ${RELICS.perChapel})` });
    else list.push({ id: 'relicgo', icon: 'relic', tile: true, cls: 'main relic', label: 'Coletar relíquia', sub: n ? `${Math.min(n, RELICS.escort.max)} na escolta` : 'sem escolta', title: 'Chama os Templários livres (até 12) e vai ao baú conhecido mais perto. Eles o seguem e lutam; mova só o Monge. Toque em outro baú para trocar' });
    if (monk.trip && escortsOf(monk).length) list.push({ id: 'relicend', icon: 'escort', tile: true, label: 'Liberar', sub: 'a escolta', title: 'Os Templários voltam para onde estavam' });
  }
  if (!G.tutorial && units.some(canShelter)) list.push({ id: 'shelter', icon: 'bell', tile: true, label: 'Abrigar', sub: 'entrar', title: 'Abrigar: depois toque na Base, no Posto avançado, na Cidadela, na Torre ou na Balista. Ficam lá dentro, a salvo, até você soltar. A cada 5 pessoas (3 na torre), 1 flecha a mais' });
  const loaded = units.filter(u => isTransport(u) && loadOf(u));
  if (loaded.length) list.push({ id: 'unload', icon: 'transport', tile: true, cls: 'main', label: 'Descer', sub: loaded.length > 1 ? `${loaded.length} navios` : `${loadOf(loaded[0])} a bordo`, title: 'Encosta na margem mais perto e todos descem. Para escolher o lugar, toque em terra.' });
  const crewed = units.filter(u => isRam(u) && crewOf(u).length), crew = crewed.reduce((n, r) => n + crewOf(r).length, 0);
  if (crew) list.push({ id: 'leaveram', icon: 'ram', tile: true, cls: 'main', label: 'Sair', sub: `${crew} dentro`, title: 'Os soldados saem de dentro e ficam em volta' });
  const stancers = units.filter(canStance);
  if (stancers.length) {
    const first = stanceKey(stancers[0]), mixed = stancers.some(u => stanceKey(u) !== first);
    const s = STANCES[first];
    list.push({ id: 'stance', icon: 'stance_' + first, tile: true, label: mixed ? 'Mista' : s.name, sub: 'postura', title: `Postura: ${mixed ? 'mista (toque para igualar)' : s.name + ' — ' + s.tip} · toque para trocar (V)` });
  }
  // Sacerdote: quem ele converte sozinho. Só com Sacerdotes/Monges, um botão por classe; junto do exército, um botão que troca
  const priests = units.filter(u => UNITS[u.type].priest);
  if (priests.length) {
    const cur = priests[0].convClass || 'free', mixed = priests.some(u => (u.convClass || 'free') !== cur);
    if (units.every(u => UNITS[u.type].support)) for (const [k, c] of Object.entries(CONVERT_CLASSES)) {
      const on = !mixed && k === cur;
      list.push({ id: 'convclass:' + k, icon: c.icon, tile: true, cls: on ? 'on' : '', label: c.name, sub: on ? 'alvo atual' : 'converter', title: `Alvo do Sacerdote: ${c.name} — ${c.tip} (T troca)` });
    } else list.push({ id: 'convclass', icon: CONVERT_CLASSES[cur].icon, tile: true, label: mixed ? 'Misto' : CONVERT_CLASSES[cur].name, sub: 'converter', title: `Alvo do Sacerdote: ${mixed ? 'misto (toque para igualar)' : CONVERT_CLASSES[cur].name + ' — ' + CONVERT_CLASSES[cur].tip} · toque para trocar (T)` });
  }
  if (units.filter(canForm).length > 1) {
    const form = formOf(units.filter(canForm)), f = FORMATIONS[form];
    list.push({ id: 'formation', icon: 'form_' + (form === 'loose' ? 'spread' : form), tile: true, label: f.name, sub: 'formação', title: `Formação: ${f.name} (${f.tip}) · toque para trocar (F)` });
  }
  return list;
}

// Fila de pesquisas do prédio: a primeira em andamento (barra), as outras esperando; toque cancela e devolve
// (cancelar uma também cancela as que dependem dela)
function techChips(b) {
  return techItems(b).map((it, i) => {
    const info = it.kind === 'tech' ? civTech(it.tech, TECHS[it.tech]) : civTech(it.tech, CITY_TECHS[it.tech]);
    const time = it.kind === 'tech' ? info.levels[it.level - 1].time : info.time;
    const cur = i === 0 ? (it.kind === 'tech' ? b.research : b.cityResearch) : null;
    const name = it.kind === 'tech' ? `${info.name} ${it.level}` : info.name;
    return { id: 'untech:' + i, cls: 'qitem' + (cur ? ' active' : ''), raw: true,
      title: `${name} (${cur ? 'pesquisando' : b.advancing ? 'espera o avanço de era' : i === 0 ? 'pesquisando' : 'na fila'}) — toque para cancelar${i === 0 && techItems(b).length > 1 ? ' (as que dependem dela também)' : ''}, devolve tudo`,
      label: `${icon(it.kind === 'tech' ? 'tech_' + it.tech : info.icon || 'wall')}${icon('remove', 'qx')}<span class="qbar"><i style="width:${cur ? Math.floor(cur.time / time * 100) : 0}%"></i></span>` };
  });
}
const trainPaused = b => !!b.advancing || (!!b.cityResearch && !!BUILDINGS[b.type].base);   // só a Base para de treinar durante a pesquisa

// Nome atual da sua tropa (o nível da evolução muda o nome) e o plural
const nowName = (t, short) => { const c = short ? civShort(t) : civName(t); if (c) return c; const s = troopStats(0, t) || DEF[t]; return (short && s.short) || s.name; };
const nowPlural = t => civPlural(t) || troopStats(0, t)?.plural || PLURAL[t] || DEF[t].name;
// Nome de construção ou tropa do seu lado, na civilização dele (curto = botão estreito)
// o Egito não tem onde guardar este animal: o botão nem aparece
const civPens = a => civHas(penFor(tameOf(a).unit)?.key);
const bName = t => civName(t) || BUILDINGS[t].name;
const bShort = t => civShort(t) || BUILDINGS[t].short || BUILDINGS[t].name;

// Prédio pronto (menos muralha): pesquisas, cidade, mercado ou treino + fila
// Botões de treinar da Doca: nome curto que cabe inteiro (o nível aparece no desenho; o nome completo, na dica)
const DOCK_LABEL = { fishboat: 'Pesca', galley: 'Galé', fireship: 'Fogo', transport: 'Barca', siegeship: 'Cerco' };
function readyActions(b, fix) {
  if (b.type === 'masonry') { const l = [...researchActions(b), ...cityTiles(b), ...techChips(b)]; return fix ? [fix, ...l] : l; }
  if (BUILDINGS[b.type].research) { const l = [...researchActions(b), ...techChips(b)]; return fix ? [fix, ...l] : l; }
  if (['store', 'mill', 'sawmill', 'mine', 'watch', 'library', 'tower', 'stonetower'].includes(b.type)) { const l = [...cityTiles(b), ...techChips(b)]; return fix ? [fix, ...l] : l; }
  if (b.type === 'tavern') { const l = tavernActions(b); return fix ? [fix, ...l] : l; }
  if (b.type === 'market') return fix ? [fix, ...marketTiles()] : marketTiles();
  if (!BUILDINGS[b.type].train) return fix ? [fix] : [];
  // Unidade bloqueada só aparece a partir da era anterior à dela (prévia sem lotar a barra)
  const list = trainList(b.type).filter(t => civHas(t) && (!UNITS[t].age || ageOf(0) >= UNITS[t].age - 1) && (!mountOf(t) || mountOn(mountOf(t)))).map(t => {
    const locked = ageLock(0, UNITS[t].age), elite = unitCap(0, t), capped = elite && !locked && eliteFull(0, t), mount = mountOf(t), noMount = mount && !locked && penFree(b, mount) < 1;
    return { id: 'train:' + t, icon: t, tile: true, cls: t === 'priest' || mountOf(t) ? 'rtile' : '', label: elite && !locked ? `${civShort(t) || UNITS[t].short || UNITS[t].name} ${eliteCount(0, t)}/${unitCap(0, t)}` : UNITS[t].ship ? civShort(t) || DOCK_LABEL[t] : nowName(t, true), locked: locked || (capped ? eliteText(t) : '') || (noMount ? mountText(t) : ''), cost: UNITS[t].cost, full: b.queue.length >= 5, title: UNITS[t].short || nowName(t) !== UNITS[t].name ? nowName(t) + ' · ' + (civStrong(t) || UNITS[t].strong) : civStrong(t) || UNITS[t].strong,
      sub: locked ? `${icon('lock', 'ic-r')}${AGES[UNITS[t].age - 1].short}` : costHtml(UNITS[t].cost) };
  });
  // Base: avançar de era (enquanto avança, não treina)
  const next = BUILDINGS[b.type].base && nextAge(0);
  if (next && !b.advancing) list.push({ id: 'age', icon: 'age', tile: true, cls: 'rtile', label: next.short, sub: costHtml(next.cost), cost: next.cost, locked: b.cityResearch ? 'Base ocupada pesquisando: espere terminar (ou cancele) para avançar de era' : '',
    title: `Avançar para a ${next.name} (${next.time} s): a base vira ${next.base.name} (mais vida e flechas) e libera ${next.unlocks}. A base para de treinar enquanto isso.` });
  list.push(...cityTiles(b), ...techChips(b));
  if (b.advancing) list.push({ id: 'unage', cls: 'qitem active', raw: true, title: `Avançando para a ${next.name} — toque para cancelar`,
    label: `${icon('age')}${icon('remove', 'qx')}<span class="qbar"><i style="width:${Math.floor(b.advancing.time / next.time * 100)}%"></i></span>` });
  // Fila: ícone da unidade, barra que cresce com o treino e um X no canto (toque cancela)
  const waiting = popBlocked(b) && !trainPaused(b);
  // Tela estreita com muitos botões: mostra só o começo da fila e um "+N"
  const room = view.w < 420 && list.length + (DEF[b.type].base ? 0 : 1) >= 3 ? 3 : 5;   // +1: o botão Derrubar
  b.queue.slice(0, b.queue.length > room ? room - 1 : 5).forEach((t, i) => list.push({
    id: 'unqueue:' + i, cls: 'qitem' + (i === 0 && !trainPaused(b) ? ' active' : '') + (i === 0 && waiting ? ' wait' : ''), raw: true,
    label: `${icon(t)}${icon('remove', 'qx')}${i === 0 && waiting ? '<span class="qw">sem casa</span>' : ''}<span class="qbar"><i style="width:${i === 0 ? Math.floor(b.queueTime / UNITS[t].time * 100) : 0}%"></i></span>`,
    title: nowName(t) + (i === 0 ? (waiting ? ` (parado: população cheia${popOf(t) > 1 ? `, ele ocupa ${popOf(t)} vagas` : ''}, construa Casas)` : ' (treinando)') : ' (na fila)') + ' — toque para cancelar',
  }));
  if (fix) list.unshift(fix);
  if (b.queue.length > room) list.push({ id: 'qmore', cls: 'qitem', inert: true, label: `+${b.queue.length - room + 1}`, title: `Mais ${b.queue.length - room + 1} na fila` });
  return list;
}

// Aldeia selecionada: fazer aliança, ou treinar o guerreiro dela + fila
function villageTiles(v) {
  const k = lookOfVillage(v), t = troopOf(v), d = UNITS[t];
  if (k.ruined) return [];
  if (k.owner === null) {
    const why = allyProblem(v);
    return [{ id: 'vally', icon: t, tile: true, cls: 'main', label: 'Fazer aliança', sub: costHtml(VILLAGE.cost), cost: VILLAGE.cost, locked: why,
      title: `Aliança com a ${villageName(v)}: ${v.met[0] ? '' : `${VILLAGE.gift} ${d.name} na hora e `}treino de ${d.name}. ${d.strong}. Não ocupa população` }];
  }
  if (v.owner !== 0) return [];
  const full = v.queue >= VILLAGE.queue;
  const list = [{ id: 'vtrain', icon: t, tile: true, label: `${d.short} ${troopsOf(v)}/${VILLAGE.cap}`, sub: costHtml(d.cost), cost: d.cost, full,
    locked: troopsOf(v) + v.queue >= VILLAGE.cap && !full ? `Limite de ${VILLAGE.cap} vivos por aldeia (conta a fila)` : '', title: `${d.name}: ${d.strong}. Não ocupa população` }];
  for (let i = 0; i < v.queue; i++) list.push({ id: 'vunqueue:' + i, cls: 'qitem' + (i ? '' : ' active'), raw: true,
    label: `${icon(t)}${icon('remove', 'qx')}<span class="qbar"><i style="width:${i ? 0 : Math.floor(v.queueT / d.time * 100)}%"></i></span>`, title: `${d.name} (${i ? 'na fila' : 'treinando'}) — toque para cancelar` });
  return list;
}

// Derrubar um prédio pronto: devolve DEMOLISH.refund do custo × vida; precisa de 2 toques
// (o 1º arma por DEMOLISH.confirm s). Peça de muralha cai num toque só.
const refundOf = b => BUILDINGS[b.type].group === 'monument' ? {} : Object.fromEntries(Object.entries(buildCost(b.type, b.team))
  .map(([k, v]) => [k, Math.floor(v * DEMOLISH.refund * Math.max(0, b.hp) / b.maxHp)]).filter(([, v]) => v > 0));
const underAttack = b => b.lastHit != null && G.time - b.lastHit < DEMOLISH.calm;
let armed = null;   // { b, until } — 1º toque em Derrubar
function demolishTile(b) {
  const back = refundOf(b), wall = b.wall || b.gate, ok = armed && armed.b === b && performance.now() < armed.until;
  const pop = DEF[b.type].pop || 0, over = pop && popUsed() > popCap() - pop ? ` · −${pop} pop` : '';
  return { id: 'demolish', icon: 'cancel', tile: true, cls: (ok ? 'main' : '') + (TOWER_UP[b.type] || b.type === 'temple' ? ' costw' : ''), label: ok ? 'Confirmar?' : 'Derrubar',
    sub: (Object.keys(back).length ? (b.type === 'temple' ? '+' : 'devolve ') + costHtml(back) : wall ? 'abre passagem' : 'não devolve') + over,
    locked: underAttack(b) ? 'Sob ataque: espere o combate acabar para derrubar' : '',
    title: ok ? 'Toque de novo para derrubar' : `Derruba ${wall ? 'esta peça' : 'o prédio'} e devolve ${Math.round(DEMOLISH.refund * 100)}% do custo × vida${wall ? '' : ' (toque duas vezes)'} — tecla Delete${pop ? '. A população máxima cai ' + pop : ''}` };
}

// Acampamento com o baú já esvaziado por você: desmontar libera o espaço (2 toques; não devolve nada)
function dismantleTile(c) {
  const ok = armed && armed.b === c && performance.now() < armed.until;
  return { id: 'demolish', icon: 'cancel', tile: true, cls: ok ? 'main' : '', label: ok ? 'Confirmar?' : 'Desmontar', sub: 'abre espaço',
    locked: c.offer ? 'Decida primeiro o que fazer com os rendidos' : '',
    title: ok ? 'Toque de novo para desmontar' : 'Desmonta o acampamento e libera o espaço. Não devolve nada (toque duas vezes) — tecla Delete' };
}
// 1º toque: arma a confirmação por DEMOLISH.confirm s. true = este é o 2º
function confirmed(b) {
  if (armed && armed.b === b && performance.now() < armed.until) { armed = null; return true; }
  armed = { b, until: performance.now() + DEMOLISH.confirm * 1000 };
  setTimeout(() => { if (armed && armed.b === b) { armed = null; refreshActions(); updateUI(); } }, DEMOLISH.confirm * 1000);
  refreshActions(); updateUI();
  return false;
}

// Ferreiro: uma peça por pesquisa (próximo nível) e, se estiver pesquisando,
// a pesquisa atual com barra de progresso (toque cancela e devolve)
function researchActions(b) {
  const list = Object.entries(TECHS).filter(([, info]) => (info.at || 'blacksmith') === b.type).map(([t, base]) => {
    const info = civTech(t, base);
    const lvl = techLevelFor(b, t), done = G.tech[0][t] >= info.levels.length, working = techItems(b).length > 0;
    const cost = lvl ? info.levels[lvl - 1].cost : null, locked = techLockFor(b, t), full = working && techItems(b).length >= TECH_QUEUE_MAX;
    return {
      locked, 
      id: 'research:' + t, icon: 'tech_' + t, tile: true, cls: 'rtile',
      label: `${info.short || info.name} ${done ? '✓' : lvl || G.tech[0][t] + 1}`,
      sub: done ? 'completo' : locked ? `${icon('lock', 'ic-r')}${AGES[(info.ages || TECH_LEVEL_AGE)[lvl - 1] - 1].short}` : full && cost ? 'fila cheia' : cost ? costHtml(cost) : 'em curso',
      cost: cost || undefined, disabled: !lvl || full, title: `${info.name}: ${info.desc}${working ? ' Entra na fila e já paga; cancelar devolve tudo.' : ''}`,
    };
  });
  return list;
}

function onActionClick(e) {
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;
  const [action, ...rest] = btn.dataset.action.split(':'), arg = rest.join(':');   // arg pode ter ':' (trade:sell:food)
  // Botão apagado (falta recurso / fila cheia): explica em vez de não fazer nada
  if (btn.classList.contains('off')) { toast(btn.dataset.why || 'Indisponível'); sfx('error'); return; }
  sfx('click');
  switch (action) {
    case 'tabs': {
      const t = e.target.closest('[data-tab]');
      if (t) G.buildTab = t.dataset.tab;
      break;
    }
    case 'setgroup': controlGroup(arg, true); G.groupMode = false; sfx('click'); break;
    case 'cancelgroup': G.groupMode = false; break;
    case 'job': setJob(arg); G.jobMode = false; sfx('click'); break;
    case 'canceljob': G.jobMode = false; break;
    case 'relicgo': case 'relicstore': case 'relicend': {
      const m = G.selection.find(u => u.kind === 'u' && u.team === 0 && u.type === 'healer');
      if (m) action === 'relicgo' ? collectRelic(m) : action === 'relicstore' ? toChapel(m) : endTrip(m, true);
      break;
    }
    case 'ward': {
      const n = sendWardens(selVillagers());
      toast(n ? `${n > 1 ? n + ' Guardas a caminho' : 'Guarda a caminho'}` : freeWardens(0).length ? 'Nenhum Guarda livre chega até aí' : 'Nenhum Guarda livre: treine mais na Base');
      break;
    }
    case 'defend': {
      const vs = selVillagers(), n = defend(vs);
      toast(!n ? 'Nenhum inimigo à vista perto deles' : n < vs.length ? `${n} de ${vs.length} aldeões na defesa: os outros estão longe` : n > 1 ? `${n} aldeões na defesa` : 'Aldeão na defesa');
      break;
    }
    case 'standdown': standDown(selVillagers()); break;
    case 'recruit': case 'recruitone': case 'letgo': {
      const e = G.selection[0], c = offerOf(e);
      if (!c) break;
      if (action === 'letgo') { sendAway(yieldedOf(c)); G.selection = []; break; }
      const made = recruit(action === 'recruitone' ? [e] : yieldedOf(c), 0);
      if (!made.length) break;
      G.selection = made; sfx('done');
      toast(`${made.length > 1 ? `${made.length} bandidos entraram` : `${nameOf(made[0])} entrou`} para o seu exército${yieldedOf(c).length ? ` · ${yieldedOf(c).length} ainda espera${yieldedOf(c).length > 1 ? 'm' : ''}` : ''}`);
      break;
    }
    case 'wardend': freeWardensOf(selVillagers()); break;
    case 'shelter': G.shelterPick = true; break;
    case 'cancelshelter': G.shelterPick = false; break;
    case 'freeall': release(G.selection[0]); break;
    case 'tame': callTamer(G.selection[0]); break;
    case 'tamemode': G.wildAttack = false; break;
    case 'wildattack': G.wildAttack = !G.wildAttack; break;
    case 'rotate': rotateWall(); break;
    case 'cancel': G.placing = null; G.placeAt = false; G.lineStart = null; break;
    case 'egput':
      G.egypt.put = G.egypt.put === rest[0] ? null : rest[0];   // tocar de novo na mesma tropa também para
      if (G.egypt.put) toast(`${UNITS[rest[0]].name} (${arena.team ? 'inimigo' : 'seu lado'}): ${isTouch() ? 'toque no mapa para colocar' : 'direito coloca, esquerdo cancela'}`);
      break;
    case 'egoff': G.egypt.put = null; break;
    case 'egside': arena.team = 1 - arena.team; break;
    case 'eglist': arena.egypt = !arena.egypt; break;
    case 'egtime': app.frozen = !app.frozen; G.selection = []; break;
    case 'amove': G.attackMove = true; break;
    case 'vally': if (!ally(G.selection[0])) toast(allyProblem(G.selection[0]) || 'Não dá para fazer a aliança agora'); break;
    case 'vtrain': if (!trainInVillage(G.selection[0])) toast(trainProblem(G.selection[0])); break;
    case 'vunqueue': cancelTrain(G.selection[0]); break;
    case 'raze': G.razeMode = !G.razeMode; if (G.razeMode) toast('Toque na aldeia inimiga para destruir'); break;
    case 'formation': cycleFormation(); break;
    case 'stance': cycleStance(); break;
    case 'convclass': setConvClass(arg); break;
    case 'explore': toggleExplore(); break;
    case 'unload': G.selection.filter(u => u.kind === 'u' && u.team === 0 && isTransport(u) && loadOf(u)).forEach(t => landAtPoint(t, Math.floor(t.x), Math.floor(t.y))); break;
    case 'leaveram': G.selection.filter(u => u.kind === 'u' && u.team === 0 && isRam(u)).forEach(leaveRam); break;
    case 'cancelamove': G.attackMove = false; break;
    case 'build':
      if (overMax(0, arg)) { toast(`Limite de ${BUILDINGS[arg].max} ${bName(arg)} por jogador`); return; }
      if (!canAfford(buildCost(arg))) { toast('Recursos insuficientes'); return; }
      G.placing = arg; G.placeAt = false; G.placedOne = false; G.lineStart = null;
      if (isLine(arg)) { toast(isTouch() ? 'Toque onde a muralha começa' : 'Clique onde a muralha começa e depois onde termina · Esc para parar'); break; }
      if (BUILDINGS[arg].wide) { toast(`${isTouch() ? 'Toque' : 'Clique'} no meio de 3 peças de ${BUILDINGS[BUILDINGS[arg].onWall].name.toLowerCase()} em linha`); break; }
      if (BUILDINGS[arg].onWall) { toast(`${isTouch() ? 'Toque' : 'Clique'} numa peça de ${BUILDINGS[BUILDINGS[arg].onWall].name.toLowerCase()} para virar portão`); break; }
      if (isTouch()) { previewAtCenter(); toast('Toque no mapa para mudar o lugar'); }   // celular: a prévia já aparece no meio da tela
      break;
    case 'confirm':
      // Celular: confirmou, construiu e sai do modo de construção
      // (no computador cada clique já constrói; ver input.js)
      if (isLine(G.placing) ? placeWall(...G.hover) : placeBuilding(...G.hover)) { G.placing = null; G.placeAt = false; G.hover = null; }
      break;
    case 'age': if (!startAge(G.selection[0])) toast(missingText(nextAge(0).cost) || 'Não dá para avançar agora'); break;
    case 'unage': cancelAge(G.selection[0]); break;
    case 'demolish': demolish(G.selection[0]); break;
    case 'hire': { const [era, n] = arg.split(':').map(Number), why = hireProblem(G.selection[0], era, n); if (why) toast(why); else hire(G.selection[0], era, n); break; }
    case 'release': releaseBands([Number(arg)]); break;
    case 'releasesel': releaseBands(selectedBands(G.selection)); break;
    case 'trade': {
      const [action, res] = arg.split(':'), why = marketTrade(0, res, action);
      if (why) toast(why); else sfx('place');
      break;
    }
    case 'priority': {
      const b = G.selection[0];
      if (!b || b.progress >= 1) break;
      const on = !b.priority, n = setPriority(b, on);
      toast(on ? `Obra prioritária: ${bName(b.type)}${n ? ` (${n > 1 ? n + ' aldeões' : '1 aldeão'} a caminho)` : ''}` : 'Prioridade retirada');
      break;
    }
    case 'repair': {
      const b = G.selection[0], n = b && sendRepair(b);
      toast(n ? `${n > 1 ? n + ' aldeões' : '1 aldeão'} a caminho para consertar` : 'Nenhum aldeão disponível para consertar');
      break;
    }
    case 'city': if (!enqueueTech(G.selection[0], 'city', arg)) toast(techProblem(G.selection[0], 'city', arg) || 'Não dá para pesquisar agora'); break;
    case 'train': trainUnit(G.selection[0], arg); break;
    case 'unqueue': cancelQueued(G.selection[0], Number(arg)); break;
    case 'research': if (!enqueueTech(G.selection[0], 'tech', arg)) toast(techProblem(G.selection[0], 'tech', arg) || 'Não dá para pesquisar agora'); break;
    case 'untech': { const extra = cancelTechAt(G.selection[0], Number(arg)); if (extra) toast(`Cancelei também ${extra} que dependia${extra > 1 ? 'm' : ''} dela`); break; }
  }
  refreshActions();
  updateUI();
}

// Celular: põe a prévia da construção (com o tamanho real) no meio da tela,
// ou do lado da anterior, e mostra Confirmar. Tocar no mapa muda o lugar.
function previewAtCenter(near) {
  const s = BUILDINGS[G.placing].size;
  const [cx, cy] = near ? [near[0] + s, near[1]] : screenToWorld(view.w / 2, view.h / 2);
  // Procura, em anéis, o lugar livre mais perto do ponto (senão a prévia
  // podia nascer em cima do castelo, já vermelha)
  G.hover = [cx, cy];
  for (let r = 0; r <= 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const [gx, gy] = ghostPosition(cx + dx, cy + dy);
    if (canPlace(G.placing, gx, gy)) { G.hover = [cx + dx, cy + dy]; G.placeAt = true; return; }
  }
  G.placeAt = true;
}

// Cancela um item da fila e devolve o que foi pago
function cancelQueued(b, i) {
  const type = b.queue[i];
  if (!type) return;
  b.queue.splice(i, 1);
  if (i === 0) b.queueTime = 0;
  const res = resourcesOf(b.team);
  for (const [k, v] of Object.entries(UNITS[type].cost)) res[k] += v;
}

// Fileira que rola de lado (ações, chips): esmaece a borda onde há mais, e rola com a roda do mouse
function slide(box) {
  const far = box.scrollWidth - box.clientWidth, on = far > 2;
  box.classList.toggle('more-l', on && box.scrollLeft > 2);
  box.classList.toggle('more-r', on && box.scrollLeft < far - 2);
}
function setupSlides() {
  for (const box of [$('actions'), $('selection')]) {
    box.addEventListener('scroll', () => slide(box), { passive: true });
    box.addEventListener('wheel', e => { box.scrollLeft += e.deltaY || e.deltaX; }, { passive: true });
  }
}

let actionsOf = null;   // seleção que a fileira mostra: ao trocar, volta para o começo
// as ordens ao aldeão/tropa não entram na fileira de construção: viram botões só com ícone ao lado das ferramentas
const ORDERS = new Set(['tamemode', 'wildattack', 'defend', 'standdown', 'shelter']);
function renderActions() {
  const all = currentActions();
  const orders = all.filter(a => ORDERS.has(a.id)), actions = all.filter(a => !ORDERS.has(a.id));
  const key = actions.map(a => a.id).join('|');
  const box = $('actions');
  fillButtons($('selOrders'), orders, orders.map(a => a.id).join('|') !== $('selOrders').dataset.key);
  $('selOrders').dataset.key = orders.map(a => a.id).join('|');
  const changed = key !== actionsKey;
  actionsKey = key;
  fillButtons(box, actions, changed);
  if (actionsOf !== G.selection[0]) { actionsOf = G.selection[0]; box.scrollLeft = 0; }
  slide(box); slide($('selection'));
}
function fillButtons(box, actions, changed) {
  if (changed) {
    // patch (e não innerHTML): reaproveita os botões que já existem, sem piscar
    patch(box, actions.map(a => `<button data-action="${a.id}" class="${a.cls || ''}${a.tile ? ' tile' : a.icon ? ' wi' : ''}"${a.inert ? ' tabindex="-1"' : ''}${a.title ? ` title="${a.title}"` : ''}></button>`).join(''), false);
  }
  [...box.children].forEach((btn, i) => {
    const a = actions[i];
    if (!a) return;
    const sub = egy(a.sub), label = a.raw ? a.label : egy(a.label);
    const text = `${label}${sub ? `<small>${sub}</small>` : ''}`;
    const html = a.raw ? a.label
      : a.tile ? `${icon(a.icon)}<span class="n">${label}</span>${sub ? `<small>${sub}</small>` : ''}`
      : a.icon ? `${icon(a.icon)}<span class="t">${text}</span>` : text;
    patch(btn, html);
    // disabled de verdade só quando não há o que explicar; senão fica "apagado"
    // e o toque mostra o motivo (o que falta, fila cheia)
    btn.disabled = !!a.disabled;
    const why = a.disabled ? '' : a.locked || (a.full ? 'Fila cheia (máximo 5)' : a.cost ? missingText(a.cost) : '');
    btn.classList.toggle('off', !!why);
    if (why) btn.dataset.why = why; else delete btn.dataset.why;
    btn.classList.toggle('inert', !!a.inert);
  });
}

// ---------- painel de seleção ----------
let selectionKey = '';
function renderSelection() {
  const sel = G.selection, box = $('selection');
  // Grupo: um "chip" por tipo, com barra de vida média. Tocar seleciona só aquele tipo.
  if (sel.length > 1) {
    const groups = {};
    for (const e of sel) (groups[e.type] ||= []).push(e);
    const key = Object.entries(groups).map(([t, l]) => t + l.length).join(',');
    if (key !== selectionKey) {
      selectionKey = key;
      box.innerHTML = Object.entries(groups).map(([t, l]) =>
        `<button class="chip" data-type="${t}" title="${l.length} ${l.length > 1 ? nowPlural(t) : nowName(t)} (toque para selecionar só estes)">${icon(t)}<span class="cn">${l.length}</span><span class="hp"><i></i></span></button>`).join('');
    }
    for (const [t, l] of Object.entries(groups)) {
      const avg = l.reduce((s, e) => s + e.hp / e.maxHp, 0) / l.length;
      const bar = box.querySelector(`[data-type="${t}"] .hp i`);
      if (bar) bar.style.width = avg * 100 + '%';
    }
    return;
  }
  selectionKey = '';
  const one = sel[0];
  patch(box, one?.team === 1 && (one.kind === 'u' || one.kind === 'b') ? singleSelectionHtml(one) : egy(singleSelectionHtml(one)));
}

function singleSelectionHtml(e) {
  if (!e) return `<span class="dim">${isTouch() ? 'Toque numa unidade ou prédio' : 'Clique numa unidade ou prédio'}</span>`;
  const offer = offerOf(e);
  if (offer) {
    const n = yieldedOf(offer).length, left = Math.max(0, Math.ceil(offer.offer.until - G.time));
    return `<b>${e.kind === 'c' ? (n > 1 ? `${n} bandidos rendidos` : 'Bandido rendido') : `${DEF[e.type].name} rendido`}</b>${e.kind === 'c' ? '' : ` ${hpBar(e.hp / e.maxHp)}<span class="hpn">${Math.ceil(e.hp)}/${e.maxHp}</span>`}<small>${n > 1 ? `Vão embora` : 'Vai embora'} em ${left} s se você não decidir${e.kind === 'c' ? '' : ` · ataque ${DEF[e.type].dmg}${DEF[e.type].rng > 1.5 ? ` · alcance ${DEF[e.type].rng}` : ''}`} · o baú já pode ser aberto</small>`;
  }
  if (e.yielded) return `<b>${DEF[e.type].name} rendido</b><small>Largou as armas</small>`;
  if (e.kind === 'c') {   // baú: só o que você já viu
    const k = lookOf(e), n = guardsOf(e).length, who = guardsOf(e)[0];
    return `${icon('relic', 'ic-h')}<b>${e.rare ? 'Baú raro' : 'Baú'}</b><small>${k.open ? (RELICS.list[k.relic] ? `${RELICS.list[k.relic].name}: ${RELICS.list[k.relic].text} · mande um Monge buscar` : 'vazio')
      : k.guarded ? `guardado por ${who && canSee(who) ? `${n} ${OUTLAWS[who.type] ? (n > 1 ? 'bandidos' : 'bandido') : (n > 1 ? 'animais' : 'animal')}` : e.rare ? 'bandidos' : 'animais'} · sugestão: ${RELICS.advice[e.rare ? 'rare' : 'common']} soldados da Era III` : 'sem guardiões: um Monge ou soldado abre em 3 s'}</small>`;
  }
  if (e.kind === 'p') return `<b>${e.name}</b><small>Só cenário por enquanto: não produz nada e não pode ser atacada</small>`;   // Debug expansão
  if (e.kind === 'v') {   // aldeia: dono e ruína como você os viu por último
    const k = lookOfVillage(e), live = !fogOn() || tileVisible(e.x + e.size / 2, e.y + e.size / 2), troop = UNITS[troopOf(e)].name;
    const hp = live && !k.ruined && k.owner !== null ? ` ${hpBar(e.hp / e.maxHp)}<span class="hpn">${Math.ceil(e.hp)}/${e.maxHp}</span>` : '';
    const text = k.ruined ? 'destruída' : k.owner === null ? `neutra · leve alguém até ela e faça a aliança (Era II) para treinar ${troop}`
      : k.owner === 0 ? `sua aliada · ${troopsOf(e)} de ${VILLAGE.cap} guerreiros vivos${e.loseT ? ` · <b>sendo tomada: ${Math.ceil(VILLAGE.take.time - e.loseT)} s</b>` : ''}`
      : `aliada do inimigo · para tomar, fique ${VILLAGE.take.time} s ao lado com ${VILLAGE.take.foes} soldados e sem defensor${e.loseT && live ? `: <b>faltam ${Math.ceil(VILLAGE.take.time - e.loseT)} s</b>` : ''}`;
    return `${icon(troopOf(e), 'ic-h')}<b>${villageName(e)}</b>${hp}<small>${text}</small>`;
  }
  if (e.kind === 'x') return `${icon('relic', 'ic-h')}<b>${RELICS.list[e.relic].name}</b><small>${RELICS.list[e.relic].text} · qualquer Monge pode pegar</small>`;
  if (e.guard) return `<b>${DEF[e.type].name}</b> ${hpBar(e.hp / e.maxHp)}<span class="hpn">${Math.ceil(e.hp)}/${e.maxHp}</span><small>Guardião de um baú · ataque ${DEF[e.type].dmg}${DEF[e.type].rng > 1.5 ? ` · alcance ${DEF[e.type].rng}` : ''} · mexeu com um, vêm todos; longe do baú ele volta e se recupera</small>`;
  if (e.kind === 'a') {   // caça
    const d = ANIMALS[e.type], cat = { peaceful: 'Pacífico: só foge', reactive: 'Reage: revida se atacado', aggressive: 'Agressivo: ataca primeiro' }[d.cat] + (d.mother ? ', mas a mãe defende' : d.cat === 'reactive' && d.herd ? ', com o grupo todo' : d.swim ? ', só na beira da água' : '');
    const adv = d.cat === 'peaceful' && !d.mother ? '' : ` · sugestão: ${adviceOf(d)}`;
    const dmg = d.dmg ? ` · ataque ${d.dmg}` : '';
    return `<b>${animalName(e.type)}</b> ${hpBar(e.hp / e.maxHp)}<span class="hpn">${Math.ceil(e.hp)}/${e.maxHp}</span><small>${noTame(e.type, 0) ? '' : isBeast(e) ? 'Dá para domar com isca · ' : tameOf(e) ? 'Dá para domesticar · ' : ''}${cat}${dmg} · carne ${d.food}${adv}</small>`;
  }
  if (e.kind === 'b') e = fogView(e);   // prédio inimigo fora da vista: como foi visto por último
  if (e.kind === 'r') return `${icon(RESOURCES[e.type].gives, 'ic-h')}${RESOURCES[e.type].name} <small>restam ${e.amount} de ${RESOURCE_NAMES[RESOURCES[e.type].gives]}${e.type === 'carcass' ? (G.units.some(u => u.state === 'gather' && u.target === e) ? ' · sendo coletada' : ` · estraga em ${Math.max(0, Math.ceil(FAUNA.rot - (e.rotT || 0)))} s sem coletor`) : ''}</small>`;
  const name = nameOf(e) + (e.team ? ' (inimigo)' : '');
  const head = `${icon(e.team === 0 ? (e.fem ? 'villagerf' : e.type) : '', 'ic-h')}${name} ${hpBar(e.hp / e.maxHp)}<span class="hpn">${Math.ceil(e.hp)}/${e.maxHp}</span>`;
  if (e.kind === 'u') {
    const carry = e.carry && e.phase !== 'drop' ? ` · ${e.carry} de ${RESOURCE_NAMES[e.carryType]}` : '';
    const u = UNITS[e.type];
    // Tropas: ataque (com bônus do Ferreiro) e alcance
    const t = G.tech[e.team];
    const atk = u.ship ? shipStats(e.team, e.type).dmg : (troopStats(e.team, e.type) || u).dmg + (u.outlaw || u.merc ? 0 : u.rng > 1 ? t.ranged : t.melee * 2);
    const stats = u.siege ? ` · ataque ${u.ship ? atk : u.dmg} (+${u.ship ? shipStats(e.team, e.type).vsBuilding : u.vsBuilding + (e.type === 'ram' && cityDone(e.team, 'royalsappers') ? ROYAL_SAPPERS.vsBuilding : 0)} em prédios) · alcance ${rangeOf(e)}` : u.heal ? ` · cura ${u.heal} de vida/s · alcance ${u.healRng ?? u.rng}${u.priest ? ` · conversão ${u.rng}${e.cvReady > G.time ? ` · descansando ${Math.ceil(e.cvReady - G.time)} s` : ''}` : ''}` : e.type !== 'villager' ? ` · ataque ${atk} · alcance ${rangeOf(e)}${t.armor && !u.boat && !u.outlaw ? ' · armadura ' + t.armor : ''}` : '';
    if (isTransport(e)) {   // quem está a bordo
      const by = {}; for (const c of e.team ? [] : e.cargo || []) by[c.type] = (by[c.type] || 0) + 1;
      const aboard = Object.entries(by).map(([t, k]) => `${k} ${k > 1 ? nowPlural(t) : nowName(t)}`).join(', ');
      return `${head}<small>${stateText(e)}${e.team ? '' : ` · ${loadOf(e)} de ${capOf(e)} lugares${aboard ? ': ' + aboard : ' · selecione a tropa e toque nele para embarcar'}`}</small>`;
    }
    if (isRam(e) && !e.team) {   // quem está dentro
      const by = {}; for (const c of crewOf(e)) by[c.type] = (by[c.type] || 0) + 1;
      const crew = Object.entries(by).map(([t, k]) => `${k} ${k > 1 ? nowPlural(t) : nowName(t)}`).join(', ');
      return `${head}<small>${stateText(e)} · ${crewOf(e).length} de ${RAM.cap} dentro${crew ? ': ' + crew : ''} · ataque +${u.vsBuilding + ramPower(e)} em prédios${crew ? '' : ' · selecione soldados a pé e toque nele para entrarem'}</small>`;
    }
    const strong = u.strong ? ' · ' + (civStrong(e.type, e.team) || u.strong).split(' · ')[0] : '';
    return `${head}<small>${e.type === 'villager' && e.team === 0 && jobOf(e) !== 'gatherer' ? JOBS[jobOf(e)].name + ' · ' : ''}${stateText(e)}${carry}${stats}${strong}</small>`;
  }
  if (e.progress < 1) return `${head}<small>em construção ${Math.floor(e.progress * 100)}%</small>`;
  if (shelterCap(e) && !e.team && insideOf(e).length) {   // quem está abrigado e o que isso soma
    const by = {}; for (const u of insideOf(e)) by[u.type] = (by[u.type] || 0) + 1;
    const x = defenseOf(e).rng ? extraArrows(e) : 0;
    return `${head}<small>${insideOf(e).length} de ${shelterCap(e)} lugares: ${Object.entries(by).map(([t, k]) => `${k} ${(k > 1 ? nowPlural(t) : nowName(t)).toLowerCase()}`).join(', ')}${x ? ` · +${x} flecha${x > 1 ? 's' : ''}` : ''}</small>`;
  }
  if (e.type === 'mine') {
    const r = oreOf(e), n = r ? G.units.filter(u => u.state === 'gather' && u.target === r).length : 0;
    const what = RESOURCE_NAMES[e.ore || 'gold'];
    return `${head}<small>restam ${r ? r.amount : 0} de ${what} · ${n} minerando · ${what} ${Math.round((MINE.speed[mineTier(e.team) - 1] - 1) * 100)}% mais rápido</small>`;
  }
  if (e.type === 'sawmill') {
    const left = (e.treeIds || []).map(id => G.resources.find(r => r.id === id && !r.dead)).filter(Boolean), wood = left.reduce((s, r) => s + r.amount, 0);
    const pct = Math.round((SAW.speed[sawTier(e.team) - 1] - 1) * 100);
    return `${head}<small>restam ${wood} de madeira em ${left.length} de 4 árvores${pct ? ` · corte ${pct}% mais rápido` : ''}</small>`;
  }
  if (BUILDINGS[e.type].deep) {
    const n = G.units.filter(u => u.state === 'gather' && u.target === e).length, what = RESOURCE_NAMES[BUILDINGS[e.type].gives];
    return `${head}<small>${what} sem fim · ${n} de ${DEEP_MINE.workers} aldeões · cada um tira 1 de ${what} a cada ${String(DEEP_MINE.gatherTime).replace('.', ',')} s</small>`;
  }
  if (BUILDINGS[e.type].pen && !e.team) return `${head}<small>${penCount(e)} de ${penCap(e)} guardados${penCount(e) ? ': ' + [...new Set(e.pen)].map(t => { const n = e.pen.filter(o => o === t).length; return `${n} ${UNITS[t].short.toLowerCase()}${n > 1 ? 's' : ''}`; }).join(', ') : ' · selecione um domesticado e toque aqui'}${BUILDINGS[e.type].pen.single ? ' · uma espécie por vez' : ''}${e.type === 'fold' && penCount(e) ? foldLine(e) : ''}</small>`;
  if (e.type === 'chapel' && (e.relics || []).length) return `${head}<small>${e.team ? `guarda ${e.relics.length} de ${RELICS.perChapel} relíquias` : e.relics.map(id => `${RELICS.list[id].name}: ${RELICS.list[id].text}`).join(' · ')}</small>`;
  if (e.type === 'tavern' && !e.team) return `${head}<small>${bandCount(0)} de ${bandLimit()} grupos vivos${e.hire ? ' · um grupo a caminho' : ''} · quanto mais tempo desde o último contrato, maior o grupo que dá para levar</small>`;
  if (e.type === 'market') return `${head}<small>troca em lotes de ${MARKET.lot}; o preço piora a cada troca e volta aos poucos</small>`;
  if (e.type === 'mill') {
    const pct = Math.round((MILL.speed[millTier(e.team) - 1] - 1) * 100);
    return `${head}<small>Fazendas coladas: ${millFarms(e).length} de 8 · colhem ${pct}% mais rápido (também na diagonal)</small>`;
  }
  if (e.type === 'farm') {
    const mill = G.buildings.some(m => m.type === 'mill' && m.team === e.team && m.progress >= 1 && !m.dead && touches(e, m));
    if (mill) return `${head}<small>restam ${e.amount} de comida · ${G.units.some(u => u.state === 'gather' && u.target === e) ? 'com fazendeiro' : 'sem fazendeiro'} · ligada ao Moinho: +${Math.round((MILL.speed[millTier(e.team) - 1] - 1) * 100)}%</small>`;
    const worker = G.units.some(u => u.state === 'gather' && u.target === e);
    return `${head}<small>restam ${e.amount} de comida · ${worker ? 'com fazendeiro' : 'sem fazendeiro'}</small>`;
  }
  return head;
}

// Estado da unidade em palavras, separando as fases da coleta/obra
function stateText(u) {
  if (u.type === 'fishboat') return { idle: 'Parado', go: 'Indo ao cardume', fish: `Pescando (${u.carry}/${fishCarry(u.team)})`, back: `Levando ${u.carry} de comida à Doca`, mv: 'Navegando' }[u.bs || 'idle'];
  if (isTransport(u)) { const n = boarders(u).length; if (u.unload) return u.state === 'move' ? 'Levando a tropa' : 'Desembarcando'; if (n) return `Esperando ${n} para embarcar`; }
  if (UNITS[u.type].ship && u.state === 'move') return u.dockTo ? 'Indo à Doca se consertar' : 'Navegando';
  if (u.state === 'relic' && u.rj) return u.rj.kind === 'store' ? `Levando à Capela: ${RELICS.list[u.relic]?.name || 'relíquia'}` : u.working ? 'Abrindo o baú' : u.rj.held && !u.path ? 'Esperando a escolta vencer os guardiões' : 'Indo buscar a relíquia';
  if (u.relic) return `Carrega: ${RELICS.list[u.relic].name}`;
  if (u.state === 'attack' && pinned(u)) return 'Travada: soldado inimigo encostado';
  if (u.guardOf && u.state === 'escort') return 'Escoltando o Monge';
  if (u.guardSpot && u.state === 'escort') return 'Guardando a relíquia caída';
  if (u.state === 'flee') return 'Fugindo: volta ao trabalho quando o perigo passar';
  if (defending(u)) return 'Defendendo: volta ao trabalho depois';
  if (u.state === 'ward') return 'Escoltando aldeões';
  if (u.state === 'gather') {
    if (u.phase === 'drop') return `Levando ${u.carry} de ${RESOURCE_NAMES[u.carryType]}`;
    if (u.phase !== 'work') return 'Indo coletar';
  }
  const fila = u.buildQueue && u.buildQueue.length ? ` (+${u.buildQueue.length} na fila)` : '';
  if (u.state === 'build' && u.target && u.target.progress >= 1) return 'Consertando' + fila;
  if (u.state === 'build' && u.target && Math.hypot(u.x - u.target.x - u.target.size / 2, u.y - u.target.y - u.target.size / 2) <= u.target.size / 2 + 1.2) return 'Construindo' + fila;
  if (u.state === 'build' && u.target && Math.hypot(u.x - u.target.x - u.target.size / 2, u.y - u.target.y - u.target.size / 2) > u.target.size / 2 + 1.2) return 'Indo construir';
  if (u.state === 'enter' && u.target && !u.path && u.target.progress < 1) return `Esperando a obra: ${civName(u.target.type, u.team) || BUILDINGS[u.target.type].name}`;
  if (u.state === 'enter' && u.target && !u.path && penCount(u.target) >= penCap(u.target)) return `Esperando vaga ${inThe(u.target.type)}`;
  if (u.state === 'enter' && u.target) return `Indo ${toThe(u.target.type)}`;
  if (u.state === 'tame' && u.tmHungry) return isBeast(u.target) ? 'Esperando comida ou ouro para a isca' : 'Esperando comida para o animal';
  if (u.state === 'tame' && G.time - u.tmScareT < 4) return 'O animal se assustou: afaste a tropa';
  if (u.state === 'tame' && isBeast(u.target)) return { go: u.tmS ? 'Deixando a isca' : 'Levando a isca', back: 'Recuando', wait: 'Esperando o bicho', eat: 'O bicho está comendo' }[u.tmStage] + ` · isca ${(u.tmRound || 0) + 1} de ${ANIMALS[u.target.type].tame.rounds}`;
  if (u.state === 'tame') return u.working ? `Domesticando (${Math.floor(100 * u.tmT / tameTime(u.team, u.target))}%)` : 'Indo domesticar';
  return STATE_NAMES[u.state];
}

// Velocidade do jogo: 1x -> 1,5x -> 2x -> 1x (dir = -1 volta)
// Debug IAs e Debug mestre: 1x -> 2x -> 4x -> 8x
const SPEEDS = [1, 1.5, 2], SPECT_SPEEDS = [1, 2, 4, 8];
const speeds = () => G && (G.spectate || G.ai?.level === 'master' || G.ai?.level === 'pronto') ? SPECT_SPEEDS : SPEEDS;
export function cycleSpeed(dir) {
  const list = speeds(), i = list.indexOf(app.speed);
  app.speed = list[(i + dir + list.length) % list.length];
  toast(`Velocidade ${String(app.speed).replace('.', ',')}x`, 0, true);
  updateUI();
}

// Grupos de controle: Ctrl+número guarda a seleção; número seleciona;
// número duas vezes seguidas leva a câmera até o grupo
let lastGroupKey = { n: null, t: 0 };
// Formação do grupo (botão / F): forma no lugar, na hora, e o grupo anda assim.
// Solto → Retângulo → Linha → Coluna → Caixa → Espalhada → Solto
const canForm = u => u.kind === 'u' && u.team === 0 && u.type !== 'villager' && !UNITS[u.type].boat;
const formOf = us => isGroup(us) ? us[0].gform : 'loose';
export function cycleFormation() {
  const us = G.selection.filter(canForm);
  if (us.length < 2 || G.spectate) return;
  const keys = Object.keys(FORMATIONS);
  const next = keys[(keys.indexOf(formOf(us)) + 1) % keys.length];
  formUnits(us, next);
  const f = FORMATIONS[next];
  toast(isTouch() ? `Formação: ${f.name}` : `Formação: ${f.name} · ${f.tip}`);
  refreshActions();
}

// Postura do exército: Agressiva → Defensiva → Manter → Sem ataque (vale para toda a seleção; V)
const canStance = u => u.kind === 'u' && u.team === 0 && u.type !== 'villager' && !UNITS[u.type].support && !UNITS[u.type].siege;
const stanceKey = u => u.stance || STANCE_DEFAULT;
export function cycleStance() {
  const us = G.selection.filter(canStance);
  if (!us.length) return;
  const keys = Object.keys(STANCES), cur = stanceKey(us[0]), mixed = us.some(u => stanceKey(u) !== cur);
  const next = mixed ? cur : keys[(keys.indexOf(cur) + 1) % keys.length];
  us.forEach(u => { u.stance = next; });
  const s = STANCES[next];
  toast(isTouch() ? `Postura: ${s.name}` : `Postura: ${s.name} · ${s.tip}`);
  refreshActions();
}

// Classe que os Sacerdotes selecionados convertem sozinhos (sem k: a próxima; T)
export function setConvClass(k) {
  const ps = G.selection.filter(u => u.kind === 'u' && u.team === 0 && UNITS[u.type].priest);
  if (!ps.length) return;
  const keys = Object.keys(CONVERT_CLASSES), cur = ps[0].convClass || 'free', mixed = ps.some(u => (u.convClass || 'free') !== cur);
  const next = CONVERT_CLASSES[k] ? k : mixed ? cur : keys[(keys.indexOf(cur) + 1) % keys.length];
  ps.forEach(u => { u.convClass = next; });
  toast(`Sacerdote converte: ${CONVERT_CLASSES[next].name} · ${CONVERT_CLASSES[next].tip}`);
  refreshActions();
}

// Atalhos dos grupos (no alto da tela): toque seleciona, dois toques vão até lá
let groupsKey = '';
function renderGroups() {
  const items = [];
  for (const [n, list] of Object.entries(G.groups || {})) {
    const alive = list.filter(e => !e.dead);
    if (alive.length) items.push([n, alive]);
  }
  const key = items.map(([n, g]) => n + ':' + g.length + ':' + groupIconType(g)).join('|');
  if (key === groupsKey) return;
  groupsKey = key;
  $('groups').innerHTML = items.map(([n, g]) =>
    `<button class="grp" data-g="${n}" title="Grupo ${n}: toque seleciona, dois toques vão até ele${isTouch() ? '' : ' (tecla ' + n + ')'}"><b>${n}</b>${icon(groupIconType(g))}<small>${g.length}</small></button>`).join('');
}

export function controlGroup(n, assign) {
  if (!G.groups) G.groups = {};
  if (assign) {
    const own = G.selection.filter(e => e.team === 0 && !e.dead);
    if (!own.length) { toast('Selecione unidades antes de criar um grupo'); return; }
    G.groups[n] = own;
    toast(isTouch() ? `Grupo ${n} salvo (${own.length}) · atalho no alto da tela` : `Grupo ${n}: ${own.length} ${own.length > 1 ? 'selecionados' : 'selecionado'} (tecla ${n})`);
    refreshActions(); updateUI();
    return;
  }
  const list = (G.groups[n] || []).filter(e => !e.dead || everyone().includes(e));
  G.groups[n] = list;
  if (!list.length) { toast(isTouch() ? `Grupo ${n} vazio: selecione unidades e toque em Grupo` : `Grupo ${n} vazio (crie com Shift+${n})`); return; }
  G.selection = list.filter(e => !e.dead); G.placing = null; G.attackMove = false;
  const now = performance.now();
  if (lastGroupKey.n === n && now - lastGroupKey.t < 400) {
    const cx = list.reduce((s, e) => s + e.x + (e.size || 0) / 2, 0) / list.length;
    const cy = list.reduce((s, e) => s + e.y + (e.size || 0) / 2, 0) / list.length;
    centerOn(cx, cy);
  }
  lastGroupKey = { n, t: now };
  refreshActions(); updateUI();
}

// Define o ponto de reunião do prédio selecionado no ponto (sx, sy) da tela
export function setRallyAt(sx, sy, target) {
  if (G.spectate) return false;   // Debug IAs: você só assiste
  const b = G.selection[0];
  G.rallyMode = false;
  if (!b || b.kind !== 'b' || b.team !== 0) return;
  const [wx, wy] = screenToWorld(sx, sy);
  b.rally = { x: wx, y: wy, target: target && (target.kind === 'r' || target.type === 'farm') ? target : null };
  G.effects.push({ kind: 'marker', x: wx, y: wy, t: 0, duration: 0.5, color: '#7fb2ff' });
  toast(b.rally.target ? 'Ponto de reunião no recurso: aldeões novos já vão coletar' : 'Ponto de reunião definido');
  sfx('order');
  updateUI();
}

// Cancela uma obra (fundação) e devolve a parte do custo ainda não "gasta";
// num prédio pronto, derruba (ver demolishTile)
export function demolish(b) {
  if (G.spectate) return false;   // Debug IAs: você só assiste
  if (b && canDismantle(b)) {
    if (!b.offer && confirmed(b) && dismantle(b)) { toast('Acampamento desmontado'); sfx('place'); refreshActions(); updateUI(); }
    return;
  }
  if (!b || b.kind !== 'b' || b.team !== 0) return;
  if (b.upgradeFrom && b.progress < 1) {   // reforço em andamento: volta a ser de madeira
    cancelUpgrade(b);
    toast(`Reforço cancelado: ${bName(b.type)} de volta`);
    refreshActions(); updateUI();
    return;
  }
  if (b.progress >= 1) {   // pronta: derruba (menos a Base), com confirmação fora das muralhas
    if (DEF[b.type].base) return;
    if (underAttack(b)) { toast('Sob ataque: espere o combate acabar para derrubar'); sfx('error'); return; }
    if (!b.wall && !b.gate && !confirmed(b)) return;
    armed = null;
    // o que estava pago e não saiu volta inteiro (fila, pesquisa do Ferreiro e do Depósito)
    const res = resourcesOf(0);
    for (const t of b.queue || []) for (const [k, v] of Object.entries(UNITS[t].cost)) res[k] += v;
    b.queue = [];
    if (b.hire) { res.gold += MERC.price[b.hire.era][b.hire.n]; b.hire = null; }
    cancelAllTech(b);
    const back = refundOf(b);
    for (const [k, v] of Object.entries(back)) res[k] += v;
    kill(b);
    toast(`${bName(b.type)} derrubada` + (Object.keys(back).length ? ': +' + Object.entries(back).map(([k, v]) => `${v} ${RESOURCE_NAMES[k]}`).join(', +') : ''));
    refreshActions(); updateUI();
    return;
  }
  const res = resourcesOf(0), back = 1 - b.progress;
  for (const [k, v] of Object.entries(buildCost(b.type, b.team))) res[k] += Math.floor(v * back);
  kill(b);
  restoreUnder(b);   // portão: a peça de muralha de baixo volta
  toast(`${bName(b.type)} cancelada: devolvidos ${Math.round(back * 100)}% do custo`);
  refreshActions(); updateUI();
}

function onSelectionClick(e) {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  G.selection = G.selection.filter(o => o.type === chip.dataset.type);
  refreshActions();
  updateUI();
}

// Dica de Fazenda: sem fazenda e com a comida ou as frutas perto da base
// acabando (antes de a comida zerar). Repete no máximo a cada 2 min.
const FARM_HINT = { food: 80, foodAfter: 180, berries: 120, every: 120 };
function farmHint() {
  if (G.time - (G.farmHintAt ?? -999) < FARM_HINT.every || G.time < 60) return;
  if (G.buildings.some(b => b.team === 0 && b.type === 'farm')) return;
  const keep = G.buildings.find(b => b.type === 'keep');
  if (!keep) return;
  const berries = G.resources.reduce((s, r) => s + (r.type === 'berry' && Math.hypot(r.x - keep.x - 2, r.y - keep.y - 2) < 14 ? r.amount : 0), 0);
  if (berries >= FARM_HINT.berries && (G.res.food >= FARM_HINT.food || G.time < FARM_HINT.foodAfter)) return;
  G.farmHintAt = G.time;
  toast(berries < FARM_HINT.berries ? 'As frutas estão acabando: construa uma Fazenda (Economia) para ter comida sem fim' : 'Comida baixa: construa uma Fazenda (Economia)', 1);
}

// Gasto visível: quando um recurso seu cai (treino, obra, pesquisa, conserto,
// fazenda replantada), aparece "−N" vermelho ao lado dele por 2 s
const spent = { food: null, wood: null, gold: null, stone: null };
let lastRes = null;
function showSpent() {
  const now = performance.now() / 1000, free = infinite() || cheat('infinite') || G.spectate;   // Debug IAs: sem "−N"
  for (const k of ['food', 'wood', 'gold', 'stone']) {
    const d = lastRes && !free ? (lastRes[k] || 0) - (G.res[k] || 0) : 0;
    if (d >= 1) { const s = spent[k] && now - spent[k].at < 2 ? spent[k] : { n: 0 }; s.n += d; s.at = now; spent[k] = s; }
    let el = document.getElementById(k + 'Spent');
    if (!el) { if (!$(k)) continue; el = document.createElement('b'); el.id = k + 'Spent'; el.className = 'spent'; $(k).after(el); }
    const on = !!spent[k] && now - spent[k].at < 2;
    el.textContent = on ? '−' + Math.round(spent[k].n) : '';
    el.classList.toggle('on', on);
  }
  lastRes = { ...G.res };
}

// ---------- atualização (5x por segundo) ----------
const ALERT_SECONDS = 12;
export function updateUI() {
  // celular deitado: o painel fica por cima do mapa e a câmera precisa descer além dele
  const panel = $('bottom');
  view.cover = panel.offsetHeight && getComputedStyle(panel).position === 'absolute' && getComputedStyle($('info')).display !== 'none' ? panel.offsetHeight : 0;
  $('food').textContent = Math.floor(G.res.food);
  $('wood').textContent = Math.floor(G.res.wood);
  $('gold').textContent = Math.floor(G.res.gold);
  $('stone').textContent = Math.floor(G.res.stone || 0);
  showSpent();
  const used = popUsed(), cap = popCap();
  $('pop').textContent = used + '/' + cap;
  $('popBox').classList.toggle('full', used >= cap);

  const attacking = G.units.some(u => u.team === 1 && u.raider && !u.dead);
  // Não há hora marcada: o inimigo ataca quando se acha mais forte. No Fácil
  // ele toca os "tambores de guerra" antes de sair (G.ai.pending).
  const d = DIFFICULTY[G.ai.level], drums = !attacking && !!G.ai.pending;
  const narrow = view.w < 600;
  $('wave').textContent = attacking ? `${narrow ? 'Ataque!' : 'Inimigo atacando!'} · ${formatTime(G.time)}`
    : drums ? `${narrow ? 'Tambores!' : 'Tambores de guerra!'} · ${formatTime(G.time)}`
    : `${AGES[ageOf(0) - 1].short}${narrow ? '' : ' · ' + (G.tutorial ? 'Tutorial' : G.mission ? 'Missão ' + missao().numero : d.name)} · ${formatTime(G.time)}`;
  $('wave').classList.toggle('alert', attacking);
  $('wave').classList.toggle('soon', drums);
  $('app').classList.toggle('spect', !!G.spectate);
  $('app').classList.toggle('showcase', !!G.showcase);
  $('app').classList.toggle('egito', !!G.egypt);
  if (G.egypt && !G.egypt.bench) egyptBar();
  if (G.egypt?.bench) benchBar();
  $('app').classList.toggle('estresse', !!G.egypt?.bench);
  $('app').classList.toggle('fundos', !!G.showcaseFundo);
  if (!G.showcase) usualLook();
  if (G.spectate) spectBar();

  farmHint();

  // Botões rápidos
  const idleN = G.units.filter(u => u.team === 0 && u.type === 'villager' && u.state === 'idle').length;
  $('idleCount').textContent = idleN;
  $('btnIdle').classList.toggle('idle', idleN > 0);
  if (vmgrOpen()) renderVillagerPanel();
  const keep = G.buildings.find(b => b.type === 'keep');
  const keepIdle = keep && !keep.queue.length && !keep.advancing && !keep.cityResearch && used < cap && G.time > 10;
  // População cheia e nenhuma casa sendo feita: atalho para construir casa
  const houseOnTheWay = G.buildings.some(b => b.team === 0 && b.type === 'house' && b.progress < 1);
  $('btnPop').hidden = !(used >= cap && cap < MAX_POP && !houseOnTheWay);
  $('btnHome').title = keepIdle ? 'A base está parada: treine aldeões! (H)' : 'Ir até a base e selecioná-la (H)';
  // Ícone do botão Base acompanha a era
  if ($('btnHome').dataset.era !== String(ageOf(0))) { $('btnHome').dataset.era = ageOf(0); $('btnHome').querySelector('img')?.replaceWith(document.createRange().createContextualFragment(icon('keep'))); }
  const bell = bellOn(0);
  $('btnBell').hidden = !!G.tutorial;
  $('btnBell').classList.toggle('on', bell);
  $('btnBell').classList.toggle('call', !bell && !!G.alertAt && !G.alertAt.watch && G.time - G.alertAt.time < ALERT_SECONDS);
  const bellText = bell ? 'Perigo passou' : 'Recuar', bellSpan = $('btnBell').querySelector('span');
  if (bellSpan && bellSpan.textContent !== bellText) {
    bellSpan.textContent = bellText;
    $('btnBell').title = bell ? 'Perigo passou: os aldeões saem e voltam ao que faziam (B)' : 'Recuar: todos os aldeões vão para a Base, o Posto avançado e a Cidadela (B)';
  }
  $('btnAlert').hidden = !(G.alertAt && G.time - G.alertAt.time < ALERT_SECONDS);
  $('btnSelect').classList.toggle('on', app.selectMode);
  $('btnClear').hidden = !G.selection.length;
  $('btnStop').hidden = !G.selection.some(e => e.kind === 'u' && e.team === 0);
  const trainer = G.selection.length === 1 && G.selection[0].kind === 'b' && G.selection[0].team === 0 && G.selection[0].progress >= 1 && BUILDINGS[G.selection[0].type].train;
  $('btnRally').hidden = !trainer;
  $('btnGroup').hidden = !G.selection.some(e => e.team === 0 && e.kind === 'u');
  $('btnGroup').classList.toggle('on', !!G.groupMode);
  renderGroups();
  const vsel = selVillagers();
  if (G.jobMode && !vsel.length) { G.jobMode = false; refreshActions(); }
  $('btnJob').hidden = !vsel.length;
  $('btnJob').classList.toggle('on', !!G.jobMode);
  const vjob = vsel.length && vsel.every(v => jobOf(v) === jobOf(vsel[0])) ? jobOf(vsel[0]) : 'gatherer';
  if (vsel.length && $('btnJob').dataset.job !== vjob) { $('btnJob').dataset.job = vjob; $('btnJob').innerHTML = icon(JOBS[vjob].icon); }   // o ícone é a profissão atual
  $('btnRally').classList.toggle('on', !!G.rallyMode);
  $('btnSpeed').querySelector('span').textContent = app.speed + 'x';

  renderSelection();
  renderActions();
}

// Debug IAs: placar dos dois lados no lugar dos seus recursos
function spectBar() {
  const atk = t => G.units.some(u => u.team === t && u.raider && !u.dead);
  $('spectBar').innerHTML = [0, 1].map(t => {
    const r = resourcesOf(t), army = G.units.filter(u => u.team === t && isFighter(u)).length;
    return `<span class="sb t${t}${atk(t) ? ' atk' : ''}"><b>${TEAM_NAME[t]}</b> ${AGES[ageOf(t) - 1].short} · ${popUsed(t)}/${popCap(t)} · ⚔${army}` +
      `<small> · ${['food', 'wood', 'gold', 'stone'].map(k => `${icon(k, 'ic-r')}${Math.floor(r[k] || 0)}`).join(' ')}</small></span>`;
  }).join('');
  $('wave').textContent = `${atk(1) ? 'Vermelho ataca · ' : ''}${atk(0) ? 'Azul ataca · ' : ''}${formatTime(G.time)}`;
  $('wave').classList.toggle('alert', atk(0) || atk(1));
}
// Névoa de quem assiste: nenhuma, a do Azul ou a do Vermelho (começa com o que aquele lado já viu)
function setSpectFog(mode) {
  const s = prefs.spect; s.fog = mode; prefs.spect = s;
  if (!G || !G.spectate) return;
  if (mode === 'none') initFog(false);
  else { const t = mode === 'red' ? 1 : 0; initFog(true, t, t === 1 ? G.aiSeen : G.aiSeen0); }
}

// Saiu do Debug vitrine com o visual antigo ligado: volta ao de sempre
function usualLook() { if (setOldSkin(false)) decorateStatic(); }

// ---------- ícones nos elementos fixos do HTML ----------
export function decorateStatic() {
  const put = (id, name, text) => { const el = $(id); if (el) el.innerHTML = icon(name) + (text ? `<span>${egy(text)}</span>` : ''); };
  put('btnIdle', 'villager', 'Aldeões <small id="idleCount">0</small>');
  put('btnArmy', 'soldier', 'Exército');
  put('btnHome', 'keep', egy('Base') === 'Base' ? 'Base' : 'Governador');
  put('btnBell', 'bell', 'Recuar');
  put('btnSelect', 'area', 'Área');
  put('btnAlert', 'attack', 'Ir até o ataque');
  put('btnPop', 'house', 'Pop. cheia');
  put('btnMenu', 'menu', '');
  put('btnStop', 'stop', '');
  put('btnRally', 'rally', '');
  put('btnGroup', 'group', '');
  put('btnClear', 'clear', '');
  for (const k of ['food', 'wood', 'gold', 'stone']) {
    const i = document.querySelector(`.res i.${k}`);
    if (i) i.outerHTML = icon(k, 'ic-r');
  }
  const pop = $('popBox');
  if (pop) pop.firstChild.replaceWith(document.createRange().createContextualFragment(icon('villager', 'ic-r')));
}

// ---------- botões rápidos ----------
// Centraliza a câmera no castelo. Com select = true, também seleciona
// o castelo (para treinar aldeões rápido).
export function toggleBell() {
  if (G.spectate || G.tutorial || G.over) return;
  bellOn(0) ? allClear(0) : ring(0);
  refreshActions(); updateUI();
}
export function toggleExplore() {
  const scouts = G.selection.filter(u => u.kind === 'u' && u.team === 0 && u.type === 'scout');
  if (!scouts.length) return;
  setExplore(scouts, !scouts.every(u => u.explore));
  refreshActions();
}
export function goHome(select = false) {
  const keep = G.buildings.find(b => b.type === 'keep');
  if (!keep) return;
  centerOn(keep.x + 2, keep.y + 2.5);
  if (select) { G.selection = [keep]; G.placing = null; G.attackMove = false; refreshActions(); updateUI(); }
}

// Pop. cheia: escolhe um aldeão (de preferência parado e perto do castelo)
// e já abre a construção de Casa
function popFullShortcut() {
  const keep = G.buildings.find(b => b.type === 'keep');
  const vs = G.units.filter(u => u.team === 0 && u.type === 'villager');
  if (!vs.length) { toast('Você não tem aldeões'); return; }
  const score = u => (u.state === 'idle' ? 0 : u.state === 'build' ? 1000 : 50) + (keep ? Math.hypot(u.x - keep.x - 2, u.y - keep.y - 2) : 0);
  const v = vs.reduce((a, b) => score(b) < score(a) ? b : a);
  // Sem aldeão parado: avisa de onde ele foi tirado (e se perdeu carga)
  const from = v.state === 'idle' ? '' : v.state === 'build' ? 'construindo' : v.state === 'gather' ? 'coletando' + (v.carry ? ` (levava ${v.carry} de ${RESOURCE_NAMES[v.carryType]})` : '') : 'ocupado';
  G.selection = [v];
  if (isTouch()) centerOn(v.x, v.y);   // no computador a casa segue o mouse: a câmera fica onde está
  if (!canAfford(BUILDINGS.house.cost)) { toast('Falta madeira para a casa (30)'); refreshActions(); updateUI(); return; }
  G.placing = 'house'; G.placeAt = false; G.attackMove = false; G.placedOne = false;
  if (isTouch()) previewAtCenter();
  toast((from ? `Nenhum aldeão parado: chamei um que estava ${from}. ` : '') + (isTouch() ? 'Toque no mapa onde construir a casa' : 'Clique onde construir a casa · botão direito ou Esc para parar'));
  refreshActions(); updateUI();
}

// Tecla C: um toque seleciona os construtores sem mover a câmera;
// dois toques rápidos vão até um deles, e cada novo toque duplo passa ao próximo
let builderIndex = 0, lastBuilderKey = 0;
export function selectBuilder() {
  if (G.spectate) return false;   // Debug IAs: você só assiste
  const bs = G.units.filter(u => u.team === 0 && u.builder);
  if (!bs.length) { toast('Nenhum construtor: selecione um aldeão e escolha Construtor no botão Profissão'); return; }
  const now = performance.now();
  if (now - lastBuilderKey < 400) {
    const u = bs[builderIndex++ % bs.length];
    G.selection = [u];
    centerOn(u.x, u.y);
    lastBuilderKey = 0;   // o próximo toque recomeça a contagem do duplo
  } else {
    G.selection = bs;
    lastBuilderKey = now;
  }
  G.placing = null; G.attackMove = false;
  refreshActions(); updateUI();
}

// ---------- gerenciador de aldeões ----------
// O botão "Aldeões" abre um painel: quantos coletam cada recurso, quantos
// constroem/consertam, a profissão de cada um e quem está parado. Tocar numa
// linha seleciona aquele grupo; "Próximo parado" vai de um em um.
const VILLAGER_ROWS = [
  ['idle', 'villager', 'Parados'],
  ['food', 'food', 'Comida'],
  ['wood', 'wood', 'Madeira'],
  ['gold', 'gold', 'Ouro'],
  ['stone', 'stone', 'Pedra'],
  ['build', 'builder', 'Construindo'],
  ['repair', 'builder', 'Consertando'],
  ['other', 'attack', 'Andando ou lutando'],
];
export function villagerJob(u) {
  if (u.state === 'idle') return 'idle';
  if (u.state === 'build') return u.target && u.target.progress >= 1 ? 'repair' : 'build';
  if (u.state === 'gather' && u.gatherType) return { tree: 'wood', gold: 'gold', stone: 'stone', berry: 'food', farm: 'food', deepmine: 'gold', deepquarry: 'stone' }[u.gatherType] || 'other';
  return 'other';
}
const myVillagers = () => G.units.filter(u => u.team === 0 && u.type === 'villager');
export const vmgrOpen = () => !$('vmgr').hidden;
export function closeVillagerPanel() { $('vmgr').hidden = true; $('btnIdle').classList.remove('on'); }

function renderVillagerPanel() {
  const vs = myVillagers(), count = {};
  for (const u of vs) { const j = villagerJob(u); count[j] = (count[j] || 0) + 1; }
  const row = (id, ic, label, n, cls = '') => `<button data-vm="${id}" class="${cls}${n ? '' : ' none'}"${n ? '' : ' disabled'}>${icon(ic)}<span>${label}</span><b>${n}</b></button>`;
  const html = `<div class="vmhead"><b>Aldeões: ${vs.length}</b><button data-vm="next"${count.idle ? '' : ' disabled'}>Próximo parado</button></div>`
    + VILLAGER_ROWS.map(([id, ic, label]) => row(id, ic, label, count[id] || 0, id === 'idle' && count.idle ? 'warn' : '')).join('')
    + Object.entries(JOBS).filter(([j]) => jobShown(j)).map(([j, d], i) => row('job:' + j, d.icon, d.many, vs.filter(u => jobOf(u) === j).length, i ? '' : 'sep')).join('')
    + `<p class="dim"><small>Toque numa linha para selecionar o grupo</small></p>`;
  patch($('vmgr'), egy(html));
}

let idleIndex = 0;
function nextIdle() {
  const idle = myVillagers().filter(u => u.state === 'idle');
  if (!idle.length) { toast('Nenhum aldeão parado'); return; }
  const u = idle[idleIndex++ % idle.length];
  G.selection = [u]; G.placing = null; G.attackMove = false; centerOn(u.x, u.y); refreshActions(); updateUI();
}

function onVillagerPanel(e) {
  const b = e.target.closest('[data-vm]');
  if (!b || b.disabled) return;
  sfx('click');
  const id = b.dataset.vm;
  if (id === 'next') { nextIdle(); return; }   // o painel fica aberto para ir ao próximo
  const vs = myVillagers().filter(u => id.startsWith('job:') ? jobOf(u) === id.slice(4) : villagerJob(u) === id);
  if (!vs.length) return;
  G.selection = vs; G.placing = null; G.attackMove = false;
  if (vs.length === 1) centerOn(vs[0].x, vs[0].y);
  closeVillagerPanel(); refreshActions(); updateUI();
}

function setupQuickButtons() {
  setupSlides();
  $('btnIdle').onclick = () => {
    if (vmgrOpen()) { closeVillagerPanel(); return; }
    const btn = $('btnIdle'), panel = $('vmgr');
    panel.style.top = (btn.offsetTop + btn.offsetHeight + 14) + 'px';
    panel.hidden = false; btn.classList.add('on');
    renderVillagerPanel();
  };
  $('vmgr').onclick = onVillagerPanel;
  // Toque fora do painel fecha
  addEventListener('pointerdown', e => { if (vmgrOpen() && !e.target.closest('#vmgr, #btnIdle')) closeVillagerPanel(); });
  $('btnArmy').onclick = () => {
    const army = G.units.filter(u => u.team === 0 && u.type !== 'villager' && !docile(u) && !u.guardOf && !u.wardOf && !u.trip && !u.relic);   // quem está numa viagem de relíquia fica fora
    if (!army.length) { toast('Você ainda não tem exército'); return; }
    G.selection = army; refreshActions(); updateUI();
  };
  $('btnHome').onclick = () => goHome(true);
  $('btnBell').onclick = toggleBell;
  $('btnAlert').onclick = () => { if (G.alertAt) centerOn(G.alertAt.x, G.alertAt.y); };
  $('btnPop').onclick = popFullShortcut;
  $('btnSelect').onclick = () => {
    app.selectMode = !app.selectMode;
    if (app.selectMode) toast('Arraste o dedo para selecionar uma área');
    updateUI();
  };
  $('btnMenu').onclick = showPauseMenu;
  $('btnSpeed').onclick = () => { cycleSpeed(1); };
  $('btnJob').onclick = () => { G.jobMode = !G.jobMode; G.groupMode = false; G.placing = null; G.attackMove = false; sfx('click'); refreshActions(); updateUI(); };
  $('btnGroup').onclick = () => { G.groupMode = !G.groupMode; G.jobMode = false; G.placing = null; sfx('click'); refreshActions(); updateUI(); };
  $('groups').addEventListener('click', e => {
    const b = e.target.closest('[data-g]');
    if (b) { controlGroup(b.dataset.g, false); sfx('select'); }
  });
  $('btnRally').onclick = () => {
    G.rallyMode = !G.rallyMode;
    if (G.rallyMode) toast(isTouch() ? 'Toque no mapa onde as unidades novas vão se reunir (num recurso: aldeões já vão coletar)' : 'Clique no mapa onde as unidades novas vão se reunir (num recurso: aldeões já vão coletar)');
    updateUI();
  };
  $('btnClear').onclick = () => { G.selection = []; G.attackMove = false; refreshActions(); updateUI(); };
  $('btnStop').onclick = () => {
    G.selection.forEach(u => { if (u.kind === 'u' && u.team === 0) { u.state = 'idle'; u.path = null; u.target = null; u.amove = null; u.wardOf = 0; u.auto = false; u.post = null; u.resume = null; } });
    refreshActions(); updateUI();
  };
}

// ---------- telas: início, pausa, fim ----------
let onStart = () => {};
let onTitle = () => {};   // volta para a tela de início (monta a cena de fundo)
let lastLevel = 'normal';
const levelButtons = () => `<div class="levels">${Object.entries(DIFFICULTY).map(([id, d]) =>
  `<button class="${id === lastLevel ? 'main' : ''}" data-level="${id}">${d.name}</button>`).join('')}</div>`;

const CONTROLS_HTML = `
  <p><b>No computador</b></p>
  <ul><li>Arraste com o botão esquerdo para selecionar unidades (clique duplo seleciona todas do mesmo tipo)</li>
  <li>Clique direito para mover, coletar, construir ou atacar</li>
  <li>WASD/setas ou clique direito e arraste para mover a câmera; roda do mouse para zoom</li>
  <li>Q e clique: atacar movendo (o exército luta no caminho)</li>
  <li>F: formar o grupo na hora (Retângulo, Linha, Coluna, Caixa, Espalhada ou Solto); ele anda assim</li>
  <li>X: Explorador explora sozinho (revela o mapa aos poucos, longe do inimigo; se for atacado, volta à Base; qualquer ordem sua para) · H: base · C: construtores (dois toques vão até eles) · Esc: cancelar/desselecionar · Espaço: parar o tempo (só a câmera se move) · P: menu de pausa · Delete: cancelar obra ou derrubar prédio (duas vezes)</li>
  <li>Shift+1…9 (ou Ctrl+1…9): criar grupo · 1…9: selecionar grupo (duas vezes: ir até ele)</li>
  <li>Com um prédio selecionado, clique direito no mapa: ponto de reunião</li>
  <li>Ao construir, cada clique põe uma (dá para pôr várias seguidas); R espelha o prédio (só o desenho) · clique direito ou Esc para · + / −: velocidade do jogo</li>
  <li>Era II: Mina (em cima de uma jazida de ouro ou de pedra: rende +50% e mais rápido), Mercado (troca comida/madeira/pedra por ouro, 1 por jogador) e pesquisas de coleta na Base e no Depósito</li>
  <li>Era IV: Poço de ouro e Pedreira profunda (em qualquer lugar livre; ouro ou pedra sem fim, mas pela metade do ritmo; até 3 aldeões cada, no máximo 2 de cada)</li>
  <li>Obra prioritária: selecione a fundação e use Prioridade (os construtores vão para ela primeiro)</li>
  <li>Prédio danificado: selecione e use Consertar (chama até 3 aldeões; gasta madeira), ou clique direito nele com aldeões selecionados</li>
  <li>Muralha: clique onde começa e depois onde termina (R gira uma peça solta ou o portão) · Portão: vai em cima de uma peça da muralha; suas tropas passam, as do inimigo não · Portão largo: vai no meio de 3 peças em linha, abre as 3 juntas · Era III: a pesquisa Muralhas de pedra, na Base, transforma toda a paliçada em pedra</li>
  <li>Monge selecionado + clique direito numa tropa ferida: ele cura</li>
  <li>Mouse na borda da tela move a câmera</li></ul>
  <p><b>No celular</b></p>
  <ul><li>Toque numa unidade para selecionar (toque duplo seleciona todas do mesmo tipo)</li>
  <li>Com unidades selecionadas, toque no chão, recurso ou inimigo para dar a ordem</li>
  <li>Botão ▢ Área: arraste o dedo para selecionar várias unidades</li>
  <li>⚔ Atacar e toque no destino: o exército luta com tudo no caminho</li>
  <li>Explorar (com o Explorador selecionado): ele revela o mapa sozinho, longe do inimigo; se for atacado, volta à Base; qualquer ordem sua interrompe</li>
  <li>Formação (com 2 ou mais militares): o grupo forma na hora e anda assim; Retângulo, Linha, Coluna, Caixa, Espalhada ou Solto</li>
  <li>Para construir: escolha a construção, toque no mapa para posicionar e confirme; Espelhar vira o desenho do prédio (depois de confirmar, sai do modo de construção)</li>
  <li>Era II: Mina (toque numa jazida de ouro ou de pedra), Mercado e pesquisas de coleta na Base e no Depósito</li>
  <li>Era IV: Poço de ouro e Pedreira profunda: ouro ou pedra sem fim, mais devagar (até 3 aldeões, no máximo 2 de cada)</li>
  <li>Obra prioritária: toque na fundação e use Prioridade</li>
  <li>Prédio danificado: toque nele e use Consertar, ou selecione aldeões e toque no prédio</li>
  <li>Muralha: toque onde começa, toque onde termina e confirme (Girar muda a direção de uma peça solta ou do portão)</li>
  <li>Recuar (sino, no alto; tecla B): todos os aldeões se escondem na Base (15), no Posto avançado (10) e na Cidadela (20). Toque de novo e eles voltam ao trabalho</li>
  <li>Defender (com aldeões selecionados, depois da pesquisa Revolução na Base): enfrentam quem estiver perto e voltam ao trabalho</li>
  <li>Abrigar (com unidades a pé selecionadas): toque no abrigo; a cada 5 pessoas dentro, 1 flecha a mais. Torre e Balista: 3 pessoas, 1 flecha a mais, e só saem quando você mandar. Soltar fica no painel da construção</li>
  <li>Bandeira (com prédio selecionado): ponto de reunião das unidades novas</li>
  <li>Grupos: selecione unidades, toque em Grupo e escolha a vaga · os atalhos ficam no alto da tela (dois toques: vai até o grupo)</li>
  <li>Arraste um dedo para mover a câmera; use pinça para zoom</li></ul>`;

export function setupUI(startGame, toTitle) {
  onStart = startGame;
  onTitle = toTitle;
  $('actions').addEventListener('click', onActionClick);
  $('selOrders').addEventListener('click', onActionClick);
  $('selection').addEventListener('click', onSelectionClick);
  setupQuickButtons();
  // Pausa sozinho quando você sai do app/aba
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && app.running && !app.paused) showPauseMenu();
    if (!document.hidden) checkForUpdate();
  });
  registerSW().then(checkForUpdate);
}

// ---------- Versão / atualização ----------
const versionHtml = () => `<p class="version">Versão ${VERSION} · ${VERSION_DATE}${testTools() ? ' · testes à mostra' : ''}</p>`;

// Pergunta ao servidor qual é a versão publicada (sem cache) e compara com a que está rodando.
// "Atualizar" baixa de novo (ignorando o cache do navegador) a página e todos
// os módulos antes de recarregar: só location.reload() podia trazer os .js
// antigos do cache e a versão continuava a mesma, com o aviso em loop.
// Se mesmo assim a versão não mudar, o aviso não volta nesta sessão.
const UPDATE_KEY = 'cp_update_tried';
// Aplica a versão nova: salva a partida; com service worker, espera o worker novo baixar tudo, ativa e recarrega
// (sem perder nada: o save fica no localStorage). Sem ele, ou se falhar, tira o worker/cache do jogo e rebaixa tudo.
async function applyUpdate(version) {
  sessionStorage.setItem(UPDATE_KEY, version);
  if (app.running) saveGame();
  if (hasSW()) {
    const w = await fetchWaiting();
    if (w && await activateAndReload(w)) return;
    await resetSW();   // worker não ativou: volta ao jeito antigo, sem cache preso
  }
  const urls = ['./', 'index.html', 'css/style.css', 'version.json',
    ...[...document.querySelectorAll('link[rel=modulepreload]')].map(l => l.getAttribute('href'))];
  await Promise.allSettled(urls.map(u => fetch(u, { cache: 'reload' })));
  location.reload();
}

export async function checkForUpdate() {
  try {
    const r = await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) return;
    const { version } = await r.json();
    if (!version || version === VERSION || document.getElementById('updateBar')) return;
    if (sessionStorage.getItem(UPDATE_KEY) === version) return;   // já tentou atualizar para ela
    const bar = document.createElement('div');
    bar.id = 'updateBar';
    document.body.appendChild(bar);
    if (!app.running && (!G.over || G.title)) {   // no menu, sem partida: atualiza sozinho (nada a perder)
      bar.innerHTML = `<span>Atualizando para ${version}…</span>`;
      applyUpdate(version);
      return;
    }
    bar.innerHTML = `<span>Nova versão ${version}</span><button>Atualizar</button><button class="x" title="Fechar">×</button>`;
    const [go, close] = bar.querySelectorAll('button');
    go.onclick = () => { go.disabled = true; go.textContent = 'Baixando…'; applyUpdate(version); };
    close.onclick = () => { sessionStorage.setItem(UPDATE_KEY, version); bar.remove(); };
  } catch { /* offline ou abrindo direto do arquivo: ignora */ }
}

function showOverlay(html) {
  closeVillagerPanel();
  $('overlayContent').innerHTML = html;
  $('overlay').style.display = 'grid';
  const end = !!$('overlayContent').querySelector('.endscroll');
  $('overlayContent').classList.toggle('endgame', end);
  $('overlay').classList.toggle('full', end || !!$('overlayContent').querySelector('.tutend'));   // fim da partida e do tutorial: janela toda
  $('overlayContent').querySelectorAll('[data-level]').forEach(btn => {
    btn.onclick = () => {
      lastLevel = btn.dataset.level; levelPicked = true;
      if (lastLevel === 'master' && btn.classList.contains('levelcard')) { if (codeOk()) { sfx('click'); showIntro('master'); } return; }   // escolher as trapaças antes
      if (lastLevel === 'spectate') { sfx('click'); showIntro('spectate'); return; }   // escolher os dois lados antes
      if (!codeOk()) return;
      app.paused = false; onStart(lastLevel);
    };
  });
  // Tipo de partida que começa direto (Arena): não muda a dificuldade lembrada
  $('overlayContent').querySelectorAll('[data-start]').forEach(btn => { btn.onclick = () => { sfx('click'); app.paused = false; onStart(btn.dataset.start); }; });
  // Debug mestre: cada caixa liga/desliga uma trapaça (fica lembrado no aparelho)
  $('overlayContent').querySelectorAll('[data-cheat]').forEach(box => {
    box.onchange = () => { const c = prefs.cheats; c[box.dataset.cheat] = box.checked; prefs.cheats = c; };
  });
  // Debug: civilização de cada lado (fica lembrada no aparelho)
  $('overlayContent').querySelectorAll('[data-civ]').forEach(btn => {
    btn.onclick = () => { sfx('click'); const [t, k] = btn.dataset.civ.split(':'), c = prefs.civ; c[t] = k; prefs.civ = c;
      $('overlayContent').querySelectorAll(`[data-civ^="${t}:"]`).forEach(o => o.classList.toggle('main', o === btn)); };
  });
  // Debug IAs: dificuldade, trapaças de cada lado e névoa (ficam lembradas no aparelho)
  $('overlayContent').querySelectorAll('[data-slevel]').forEach(btn => {
    btn.onclick = () => { sfx('click'); const [t, l] = btn.dataset.slevel.split(':'), s = prefs.spect; s.sides[t].level = l; prefs.spect = s;
      $('overlayContent').querySelectorAll(`[data-slevel^="${t}:"]`).forEach(o => o.classList.toggle('main', o === btn)); };
  });
  $('overlayContent').querySelectorAll('[data-sstyle]').forEach(btn => {
    btn.onclick = () => { sfx('click'); const [t, k] = btn.dataset.sstyle.split(':'), s = prefs.spect; s.sides[t].style = k; prefs.spect = s;
      $('overlayContent').querySelectorAll(`[data-sstyle^="${t}:"]`).forEach(o => o.classList.toggle('main', o === btn)); };
  });
  $('overlayContent').querySelectorAll('[data-scheat]').forEach(box => {
    box.onchange = () => { const [t, k] = box.dataset.scheat.split(':'), s = prefs.spect; s.sides[t].cheats[k] = box.checked; prefs.spect = s; };
  });
  $('overlayContent').querySelectorAll('[data-sfog]').forEach(btn => {
    btn.onclick = () => { sfx('click'); setSpectFog(btn.dataset.sfog); $('overlayContent').querySelectorAll('[data-sfog]').forEach(o => o.classList.toggle('main', o === btn)); };
  });
  const startSpect = $('overlayContent').querySelector('#startSpect');
  if (startSpect) startSpect.onclick = () => { if (!codeOk()) return; app.paused = false; onStart('spectate'); };
  const startMaster = $('overlayContent').querySelector('#startMaster');
  if (startMaster) startMaster.onclick = () => { if (!codeOk()) return; app.paused = false; onStart('master'); };
  wireProbe($('overlayContent'));
  setupMapControls();
  setupHintsOptions($('overlayContent'), sfx);
  const full = $('overlayContent').querySelector('#optFull');
  if (full) full.onclick = () => {
    sfx('click');
    const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    Promise.resolve(p).catch(() => {}).finally(() => { full.textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; });
  };
  const cont = $('overlayContent').querySelector('#continue');
  if (cont) cont.onclick = () => { app.paused = false; onStart('continue'); };
  $('overlayContent').querySelectorAll('[data-mapsize]').forEach(btn => {
    btn.onclick = () => { sfx('click'); prefs.mapSize = btn.dataset.mapsize; $('overlayContent').querySelectorAll('[data-mapsize]').forEach(o => o.classList.toggle('main', o === btn)); };
  });
  $('overlayContent').querySelectorAll('[data-maptype]').forEach(btn => {
    btn.onclick = () => { sfx('click'); prefs.mapType = btn.dataset.maptype; showHint(btn); $('overlayContent').querySelectorAll('[data-maptype]').forEach(o => o.classList.toggle('main', o === btn)); };
  });
  $('overlayContent').querySelectorAll('[data-terrain]').forEach(btn => {
    btn.onclick = () => { sfx('click'); prefs.terrain = btn.dataset.terrain === 'fair'; showHint(btn); $('overlayContent').querySelectorAll('[data-terrain]').forEach(o => o.classList.toggle('main', o === btn)); };
  });
  $('overlayContent').querySelectorAll('[data-fauna]').forEach(btn => {
    btn.onclick = () => { sfx('click'); prefs.fauna = btn.dataset.fauna; $('overlayContent').querySelectorAll('[data-fauna]').forEach(o => o.classList.toggle('main', o === btn)); };
  });
  const faunaAgg = $('overlayContent').querySelector('#optFaunaAgg');
  if (faunaAgg) faunaAgg.onchange = () => { prefs.faunaAgg = faunaAgg.checked; };
  const rel = $('overlayContent').querySelector('#optRelics');
  if (rel) rel.onchange = () => { prefs.relics = rel.checked; };
  const vil = $('overlayContent').querySelector('#optVillages');
  if (vil) vil.onchange = () => { prefs.villages = vil.checked; };
  const fog = $('overlayContent').querySelector('#optFog');
  if (fog) fog.onchange = () => { prefs.fog = fog.checked; };
  const rules = $('overlayContent').querySelector('.rules');
  if (rules) rules.addEventListener("click", () => { $('rulesNote').textContent = rulesNote(); });
  if (rules) rules.addEventListener("change", () => { $('rulesNote').textContent = rulesNote(); });
  const vol = $('overlayContent').querySelector('#optVol');
  if (vol) vol.oninput = () => { setVolume(vol.value / 100); if (audio.muted && vol.value > 0) setMuted(false); sfx('click'); syncMute(); };
  const mute = $('overlayContent').querySelector('#optMute');
  if (mute) mute.onclick = () => { setMuted(!audio.muted); syncMute(); };
  $('overlayContent').querySelectorAll('[data-speed]').forEach(btn => {
    btn.onclick = () => { app.speed = Number(btn.dataset.speed); $('overlayContent').querySelectorAll('[data-speed]').forEach(o => o.classList.toggle('main', o === btn)); updateUI(); };
  });
  $('overlayContent').querySelectorAll('[data-panel]').forEach(btn => { btn.onclick = () => { sfx('click'); showIntro(btn.dataset.panel); }; });
  const crown = $('overlayContent').querySelector('.modescrown');
  if (crown) crown.onclick = tapCrown;
  const home = $('overlayContent').querySelector('#toTitle');
  if (home) home.onclick = () => { if (app.running) saveGame(); app.running = false; app.paused = false; onTitle(); };
  // Recomeçar: mesma dificuldade e mesma névoa; pede um 2º toque para confirmar
  const restart = $('overlayContent').querySelector('#restart');
  if (restart) restart.onclick = () => {
    if (!restart.classList.contains('armed') && !G.over) {
      restart.classList.add('armed', 'main');
      restart.innerHTML = 'Toque de novo para recomeçar <small>(a partida atual será perdida)</small>';
      return;
    }
    prefs.mapSize = sizeKey(MAP_SIZE);
    if (G.map && G.map.type) prefs.mapType = G.map.type;
    if (G.spectate || civLevel(G.ai.level)) prefs.civ = G.civ;   // recomeça com as mesmas civilizações
    if (G.spectate) { lastLevel = 'spectate'; app.paused = false; onStart('spectate'); return; }   // mesmas escolhas (ficam em prefs.spect)
    prefs.fog = !!(G.fog && G.fog.on);
    if (G.ai.level === 'master') prefs.cheats = G.ai.cheats || {};   // recomeça com as mesmas trapaças
    lastLevel = G.mission ? `campanha:${G.mission.id}:${G.ai.level}` : G.ai.level; app.paused = false; onStart(lastLevel);
  };
  const resume = $('overlayContent').querySelector('#resume');
  if (resume) resume.onclick = resumeGame;
  // Tutorial: oferta da primeira abertura, botão do menu, pular passo e tentar de novo
  const tutGo = $('overlayContent').querySelectorAll('#tutGo, #tutMenu, #tutRetry');
  tutGo.forEach(b => { b.onclick = () => { sfx('click'); if (prefs.tutorial.main !== 'done') markTutorial('accepted'); app.paused = false; onStart('tutorial'); }; });
  const tutNo = $('overlayContent').querySelector('#tutNo');
  if (tutNo) tutNo.onclick = () => { sfx('click'); markTutorial('declined'); showIntro('main'); };
  const tutSkip = $('overlayContent').querySelector('#tutSkipP');
  if (tutSkip) tutSkip.onclick = () => { skipStep(); resumeGame(); };
}
export function hideOverlay() { $('overlay').style.display = 'none'; $('overlay').classList.remove('full'); $('app').classList.remove('titlemode'); }
function syncMute() { const m = $('optMute'); if (m) m.textContent = audio.muted ? 'Ligar som' : 'Sem som'; }

// Som e velocidade (no menu de pausa) e névoa (na tela inicial)
const soundHtml = () => `<div class="opts"><label>Volume <input type="range" id="optVol" min="0" max="100" value="${Math.round(audio.volume * 100)}"></label>
  <button id="optMute">${audio.muted ? 'Ligar som' : 'Sem som'}</button>
  ${document.fullscreenEnabled ? `<button id="optFull">${document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'}</button>` : ''}</div>`;
const speedHtml = () => `<div class="opts">Velocidade ${speeds().map(v => `<button data-speed="${v}" class="${app.speed === v ? 'main' : ''}">${String(v).replace('.', ',')}x</button>`).join('')}</div>`;
// Tamanho do mapa (vale para a próxima partida)
const sizeKey = n => Object.keys(MAP_SIZES).find(k => MAP_SIZES[k].n === n) || 'small';
const sizeHtml = () => `<div class="opts mapsizes"><span>Mapa</span>${Object.entries(MAP_SIZES).map(([k, m]) =>
  `<button class="${k === prefs.mapSize ? 'main' : ''}" data-mapsize="${k}">${m.name} <small>${m.n}×${m.n}</small></button>`).join('')}</div>`;
// Lista de mapas salvos: "Usar" põe o código no campo da tela de onde veio
let mapsBack = 'new';
// Descrição só da opção escolhida, numa linha embaixo do grupo (os botões ficam todos do mesmo tamanho)
const hintLine = t => `<p class="pickhint">${t || ''}</p>`;
const showHint = btn => { const p = btn.parentElement.nextElementSibling; if (p && p.classList.contains('pickhint')) p.textContent = btn.dataset.hint; };
// Terreno Justo/Livre (não aparece no Debug IAs, que é sempre Justo) e
// campo de semente; o código digitado vale para a próxima partida
const terrainHtml = () => `<div class="opts mapsizes two"><span>Terreno</span>${[['fair', 'Justo', 'os dois lados iguais'], ['free', 'Livre', 'cada lado diferente']].map(([k, n, t]) =>
  `<button class="${(k === 'fair') === prefs.terrain ? 'main' : ''}" data-terrain="${k}" data-hint="${t}">${n}</button>`).join('')}</div>${hintLine(prefs.terrain ? 'os dois lados iguais' : 'cada lado diferente')}`;
const seedHtml = back => (mapsBack = back, `<div class="opts seedrow"><input type="text" id="optSeed" inputmode="text" autocomplete="off" spellcheck="false" maxlength="16"
  placeholder="Semente (vazio = mapa sorteado)" value="${esc(app.mapCode)}"><button data-panel="maps">Mapas salvos</button></div>
  <p class="warn" id="seedErr" hidden><small>Código inválido. Use algo como P-J-482913 (ou P-J-A-482913 na Planície; ou só o número).</small></p>`);
// Tipo de mapa (Lagos, Planície...), vale para a próxima partida
const typeChoices = () => Object.entries(MAP_TYPES).flatMap(([k, t]) => !t.sea ? [[k, t.name, t.hint]] : t.isles
  ? [[SEA_PICK, 'Mar', 'sorteado a cada partida'], [k, t.name, t.hint]] : []);
const typeHtml = () => `<div class="opts mapsizes types"><span>Tipo</span>${typeChoices().map(([k, name, hint]) =>
  `<button class="${k === prefs.mapType ? 'main' : ''}" data-maptype="${k}" data-hint="${hint}">${name}</button>`).join('')}</div>${hintLine((typeChoices().find(c => c[0] === prefs.mapType) || [])[2])}`;
const mapHtml = spect => sizeHtml() + typeHtml() + (spect ? '' : terrainHtml()) + seedHtml(spect ? 'spectate' : 'new');
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Código digitado ok? (vazio também vale: sorteia)
function codeOk() {
  const f = $('overlayContent').querySelector('#optSeed');
  if (f) app.mapCode = f.value.trim();
  const ok = !app.mapCode || !!parseMapCode(app.mapCode, 48, true);
  const err = $('overlayContent').querySelector('#seedErr');
  if (err) err.hidden = ok;
  if (!ok) sfx('error');
  return ok;
}
// Código do mapa atual (pausa e fim): copiar e salvar na lista
const genOf = code => { const p = parseMapCode(code); return mapGen(!p || p.fair); };
const savedMap = code => prefs.maps.find(m => m.code === code && m.gen === genOf(code));
function mapCodeHtml() {
  if (!G.map) return '';
  const code = mapCode(G.map), s = savedMap(code);
  return `<div class="opts mapcode"><span>Mapa: <b>${code}</b> <small>(${typeName(G.map.type)} · ${G.map.fair ? 'Justo' : 'Livre'})</small></span>
    <button id="copyCode">Copiar</button>
    ${s ? `<small>Salvo ✓</small><input type="text" id="mapName" maxlength="40" placeholder="Nome (opcional)" value="${esc(s.name)}">` : '<button id="saveMap">Salvar este mapa</button>'}</div>`;
}
const sizeName = n => MAP_SIZES[sizeKey(n)].name;
function mapsHtml() {
  const list = prefs.maps;
  if (!list.length) return '<p class="dim">Nenhum mapa salvo ainda. Na pausa ou no fim da partida, toque em <b>Salvar este mapa</b>.</p>';
  return `<div class="maplist">${list.map((m, i) => { const p = parseMapCode(m.code, 48, true);
    return `<div class="maprow"><input type="text" data-mname="${i}" maxlength="40" placeholder="Sem nome" value="${esc(m.name)}">
    <small>${m.code} · ${p ? sizeName(p.size) : ''} · ${p ? typeName(p.type) : ''} · ${p && p.fair ? 'Justo' : 'Livre'} · ${new Date(m.at).toLocaleDateString('pt-BR')}</small>
    ${m.gen !== genOf(m.code) ? '<small class="warn">Salvo numa versão antiga do jogo: o mapa pode sair diferente.</small>' : ''}
    <span><button class="main" data-muse="${i}">Usar</button><button data-mdel="${i}">Apagar</button></span></div>`; }).join('')}</div>`;
}
function setupMapControls() {
  const root = $('overlayContent');
  const seed = root.querySelector('#optSeed');
  if (seed) seed.oninput = () => { app.mapCode = seed.value.trim(); root.querySelector('#seedErr').hidden = true; };
  const copy = root.querySelector('#copyCode');
  if (copy) copy.onclick = () => {
    const code = mapCode(G.map), done = () => { copy.textContent = 'Copiado'; };
    if (navigator.clipboard) navigator.clipboard.writeText(code).then(done, () => { copy.textContent = code; });
    else copy.textContent = code;
  };
  const save = root.querySelector('#saveMap');
  if (save) save.onclick = () => {
    sfx('click');
    prefs.maps = [{ code: mapCode(G.map), name: '', gen: mapGen(G.map.fair), at: Date.now() }, ...prefs.maps.filter(m => m.code !== mapCode(G.map))];
    const box = root.querySelector('.mapcode'); box.outerHTML = mapCodeHtml(); setupMapControls();
    const name = root.querySelector('#mapName'); if (name) name.focus();
  };
  const name = root.querySelector('#mapName');
  if (name) name.onchange = () => { const l = prefs.maps, m = l.find(m => m.code === mapCode(G.map) && m.gen === mapGen(G.map.fair)); if (m) { m.name = name.value.trim(); prefs.maps = l; } };
  root.querySelectorAll('[data-mname]').forEach(f => { f.onchange = () => { const l = prefs.maps; if (l[f.dataset.mname]) { l[f.dataset.mname].name = f.value.trim(); prefs.maps = l; } }; });
  root.querySelectorAll('[data-muse]').forEach(b => { b.onclick = () => { sfx('click'); app.mapCode = prefs.maps[b.dataset.muse].code; showIntro(mapsBack); }; });
  root.querySelectorAll('[data-mdel]').forEach(b => { b.onclick = () => {
    if (!b.classList.contains('armed')) { b.classList.add('armed', 'main'); b.textContent = 'Apagar mesmo?'; return; }
    const l = prefs.maps; l.splice(+b.dataset.mdel, 1); prefs.maps = l; showIntro('maps');
  }; });
}
const faunaHtml = () => `<div class="opts mapsizes four"><span>Caça</span>${[['off', 'Nenhuma'], ['few', 'Pouca'], ['normal', 'Normal'], ['many', 'Muita']].map(([k, n]) =>
  `<button class="${k === prefs.fauna ? 'main' : ''}" data-fauna="${k}">${n}</button>`).join('')}</div>
  <label class="opts"><input type="checkbox" id="optFaunaAgg" ${prefs.faunaAgg ? 'checked' : ''}><span>Animais agressivos (lobos, felinos e crocodilos atacam quem chega perto)</span></label>
  <label class="opts"><input type="checkbox" id="optRelics" ${prefs.relics ? 'checked' : ''}><span>Relíquias (baús guardados por animais e bandidos)</span></label>
  <label class="opts"><input type="checkbox" id="optVillages" ${prefs.villages ? 'checked' : ''}><span>Aldeias neutras (povos para fazer aliança)</span></label>`;
const fogHtml = () => `<label class="opts"><input type="checkbox" id="optFog" ${prefs.fog ? 'checked' : ''}><span>Névoa de guerra (só vê o que suas unidades enxergam)</span></label>`;
// "Regras da partida": ajustes finos, recolhidos. Fechada, o título avisa o que está fora do padrão.
const rulesNote = () => [!prefs.fog && 'sem névoa', prefs.fauna !== 'normal' && `caça: ${{ off: 'nenhuma', few: 'pouca', many: 'muita' }[prefs.fauna]}`,
  !prefs.faunaAgg && 'animais mansos', !prefs.relics && 'sem relíquias', !prefs.villages && 'sem aldeias'].filter(Boolean).join(' · ');
const rulesHtml = () => `<details class="rules"><summary>Regras da partida <small id="rulesNote">${rulesNote()}</small></summary>${fogHtml()}${faunaHtml()}</details>`;
function continueHtml() {
  const s = savedInfo();
  if (!s) return '';
  const ago = Math.max(1, Math.round((Date.now() - s.savedAt) / 60000));
  return `<button class="main wide" id="continue">Continuar partida (${DIFFICULTY[s.level]?.name || ''} · mapa ${MAP_SIZES[sizeKey(s.size)].name.toLowerCase()} · ${formatTime(s.time)})</button>
  <p class="dim" style="margin-top:4px"><small>salva há ${ago < 60 ? ago + ' min' : Math.round(ago / 60) + ' h'}</small></p>`;
}

// Debug expansão: escolha de quem luta contra quem (recomeça a arena)
function egyptBar() {
  if ($('egyptBar')) return;
  const all = [...GODS, ...SUBS, ...COMMONS, ...NOVAS].map(t => `<option value="${t}">${DEF[t].short || DEF[t].name}</option>`).join('');
  const el = document.createElement('div');
  el.id = 'egyptBar';
  el.innerHTML = `<label>Seu lado <select id="egSide"><option value="all">Todos</option><option value="gods">Só chefes</option><option value="subs">Só subchefes</option><option value="commons">Só comuns</option><option value="none">Ninguém</option>${all}</select></label>
    <label>contra <select id="egFoes"><option value="10">10 soldados</option><option value="20">20 soldados</option><option value="30">30 soldados</option><option value="waves">Ondas de 10</option><option value="0">Ninguém</option>${all}</select></label>
    <button id="egRestart">Recomeçar</button>`;
  $('app').appendChild(el);
  $('egSide').value = arena.side; $('egFoes').value = arena.foes;
  const go = () => { arena.side = $('egSide').value; arena.foes = $('egFoes').value; app.paused = false; onStart('egito'); };
  $('egSide').onchange = $('egFoes').onchange = $('egRestart').onclick = go;
}
// Debug desempenho: quantas unidades e recomeçar a medição
function benchBar() {
  if ($('benchBar')) return;
  const el = document.createElement('div');
  el.id = 'benchBar';
  el.innerHTML = `<label>Unidades <select id="benchSize"><option value="48">140 (mapa pequeno)</option><option value="96">240 (mapa médio)</option><option value="192">400 (mapa grande)</option></select></label>
    <button id="benchRestart">Recomeçar o teste</button><button id="benchFull">Teste completo (6 min)</button>`;
  $('app').appendChild(el);
  $('benchSize').value = bench.size;
  $('benchSize').onchange = $('benchRestart').onclick = () => { bench.size = Number($('benchSize').value); app.paused = false; onStart('desempenho'); };
  $('benchFull').onclick = () => { bench.size = Number($('benchSize').value); app.paused = false; startSequence(); };
}
// Aviso discreto dos dois toques secretos (versão e coroa). O #toast não aparece no menu, por isso é à parte
let secretTimer;
function secretNote(text) {
  let el = $('secretNote');
  if (!el) { el = document.createElement('div'); el.id = 'secretNote'; el.setAttribute('role', 'status'); $('app').appendChild(el); }
  el.textContent = text;
  el.classList.add('on');
  clearTimeout(secretTimer);
  secretTimer = setTimeout(() => el.classList.remove('on'), 2500);
}
// Ferramentas de teste de desempenho (relatórios, medidor, Debug desempenho e
// Debug inimigo pronto): escondidas. 7 toques no número da versão, no menu
// inicial, mostram ou escondem de novo (fica guardado neste aparelho).
const TOOLS_KEY = 'cp_testes';
const testTools = () => { try { return localStorage.getItem(TOOLS_KEY) === '1'; } catch { return false; } };
const TOOL_LEVELS = ['desempenho', 'pronto'];
let versionTaps = 0, lastTap = 0;
function tapVersion() {
  const now = performance.now();
  versionTaps = now - lastTap < 1500 ? versionTaps + 1 : 1; lastTap = now;
  if (versionTaps < 7) return;
  versionTaps = 0;
  try { localStorage.setItem(TOOLS_KEY, testTools() ? '0' : '1'); } catch { return; }
  sfx('click'); showIntro('main');
  secretNote(`Ferramentas de teste ${testTools() ? 'ativadas' : 'desativadas'}`);
}
// Relatório de desempenho (Debug mestre e Infinity): botão na pausa, no fim e, o último guardado, no menu
let probeResult;
const probeBtn = (label = 'Copiar relatório de desempenho', cls = 'wide') => `<button class="${cls}" id="probeCopy">${label}</button>`;
const probeBox = '<textarea id="probeText" readonly hidden rows="8" style="width:100%"></textarea>';
const probeHtml = () => G.probe && testTools() ? probeBtn() + probeBox : '';
const wireProbe = root => {
  const b = root.querySelector('#probeCopy');
  if (b) b.onclick = () => {
    const text = b.dataset.last !== undefined ? lastReport() : probeReport(probeResult), box = root.querySelector('#probeText');
    box.value = text; box.hidden = false;   // à mostra: se a cópia falhar, dá para selecionar ou tirar print
    box.scrollIntoView({ block: 'nearest' });
    Promise.resolve(navigator.clipboard?.writeText(text) ?? Promise.reject()).then(() => { b.textContent = 'Copiado: cole na conversa'; }, () => { b.textContent = 'Não copiou: selecione o texto'; });
  };
};
const meterHtml = () => !testTools() ? '' : `<label class="opts"><input type="checkbox" id="optMeter" ${meter.on ? 'checked' : ''}><span>Medidor de desempenho na tela</span></label>`;
const wireMeter = () => { const c = $('optMeter'); if (c) c.onchange = () => showMeter(c.checked); };

export function showPauseMenu() {
  if (!app.running) return;
  app.paused = true;
  probeResult = 'em andamento';
  if (G.probe) keepReport(probeResult);
  if (G.showcase) return showOverlay(`<h2>Pausado · Debug civilizações</h2>
  <p class="dim">Troque a era na barra de cima. Nada aqui é salvo.</p>
  <button class="main wide" id="resume">Continuar</button>
  <button class="wide" id="toTitle">Menu inicial</button>`);
  if (G.egypt?.bench) return showOverlay(`<h2>Pausado · Debug desempenho</h2>
  <p class="dim">A pausa não conta no teste. Nada aqui é salvo.</p>
  <button class="main wide" id="resume">Continuar</button>
  <button class="wide" id="toTitle">Menu inicial</button>`);
  if (G.egypt) {
    showOverlay(`<h2>Pausado · Arena</h2>
  <p class="dim">Teste da expansão egípcia. Nada aqui é salvo.</p>
  <button class="main wide" id="resume">Continuar</button>
  <button class="wide" id="egAgain">Recomeçar a arena</button>
  ${meterHtml()}
  <button class="wide" id="toTitle">Menu inicial</button>`);
    $('egAgain').onclick = () => { app.paused = false; onStart('egito'); };
    wireMeter();
    return;
  }
  if (G.tutorial) return showOverlay(`<h2>Pausado · Tutorial</h2>
  <p class="dim">O tutorial não é salvo e não mexe na sua partida salva.</p>
  <button class="main wide" id="resume">Continuar</button>
  <button class="wide" id="tutSkipP">Pular este passo</button>
  ${soundHtml()}
  <details><summary>Controles</summary>${egy(CONTROLS_HTML)}</details>
  <button class="wide" id="toTitle">Sair do tutorial</button>`);
  if (G.spectate) return showOverlay(`<h2>Pausado · Debug IAs</h2>
  <p>Tempo de jogo: ${formatTime(G.time)}</p>
  ${civLineHtml()}
  ${spectInfo()}
  ${mapCodeHtml()}
  <button class="main wide" id="resume">Continuar</button>
  ${speedHtml()}
  ${spectFogHtml()}
  ${meterHtml()}
  ${soundHtml()}
  <button class="wide" id="restart">Recomeçar <small>(mesmas escolhas, mapa novo)</small></button>
  <button class="wide" id="toTitle">Menu inicial</button>`);
  if (G.mission) return showOverlay(`<h2>Pausado · ${missao().nome}</h2>
  <p>Dificuldade: ${DIFFICULTY[G.ai.level].name} · tempo de jogo: ${formatTime(G.time)}</p>
  <ul class="tutlearn">${objetivos().map(([t, ok, sec]) => `<li>${ok ? '✓ ' : ''}${sec ? 'Opcional: ' : ''}${t}</li>`).join('')}</ul>
  <button class="main wide" id="resume">Continuar</button>
  ${speedHtml()}
  ${soundHtml()}
  <p class="dim"><small>A missão é salva sozinha, separada da partida comum.</small></p>
  <details><summary>Controles</summary>${egy(CONTROLS_HTML)}</details>
  <button class="wide" id="restart">Recomeçar a missão <small>(o andamento é perdido)</small></button>
  <button class="wide" id="toTitle">Menu inicial <small>(a missão fica salva)</small></button>`);
  showOverlay(`<h2>Pausado</h2>
  <p>Dificuldade: ${DIFFICULTY[G.ai.level].name} · tempo de jogo: ${formatTime(G.time)}</p>
  ${cheatsOn()}
  ${civLineHtml()}
  ${mapCodeHtml()}
  <button class="main wide" id="resume">Continuar</button>
  ${probeHtml()}
  ${speedHtml()}
  ${G.ai.level === 'pronto' && testTools() ? '<button class="wide" id="battleTest">Teste automático da batalha (uns 5 min)</button>' : ''}
  ${G.ai.level === 'master' || G.ai.level === 'pronto' ? faunaDebugHtml() + meterHtml() : ''}
  ${soundHtml()}
  ${hintsHtml()}
  <p class="dim"><small>A partida é salva sozinha neste aparelho (a cada 20 s e ao sair).</small></p>
  <details><summary>Controles</summary>${egy(CONTROLS_HTML)}</details>
  <button class="wide" id="restart">Recomeçar <small>(${DIFFICULTY[G.ai.level].name}; a partida atual é perdida)</small></button>
  <button class="wide" id="toTitle">Menu inicial <small>(outra dificuldade; esta partida fica salva)</small></button>
  ${versionHtml()}`);
  if ($('battleTest')) $('battleTest').onclick = () => { app.paused = false; onStart('teste-batalha'); };
  $('overlayContent').querySelectorAll('[data-fspawn]').forEach(b => { b.onclick = () => {   // Debug mestre: gerar bichos no meio da tela, matar todos
    sfx('click');
    if (b.dataset.fspawn === 'kill') { for (const a of [...G.fauna]) { a.hp = 0; kill(a); } toast('Todos os bichos mortos'); return; }
    const [wx, wy] = screenToWorld(view.w / 2, view.h / 2);
    const n = spawnDebug(b.dataset.fspawn, wx, wy);
    toast(n ? `${n} gerado${n > 1 ? 's' : ''} no meio da tela` : (b.dataset.fspawn === 'crocodile' || b.dataset.fspawn === 'hippo' || b.dataset.fspawn === 'crocalpha') ? 'Sem lago grande nem rio por perto' : 'Sem espaço livre aqui');
  }; });
}

export function resumeGame() {
  app.paused = false;
  hideOverlay();
}
export const isPaused = () => app.paused;

// Tela de início: logo grande sobre a cena de fundo e menus separados
//   main = Continuar / Nova partida / Opções
//   modes = tipo de partida         soon:x = modo que ainda não existe
//   new  = dificuldade + névoa      opts = som e controles
const LEVEL_INFO = {
  easy: 'o inimigo cresce devagar e dá tempo entre os ataques',
  normal: 'equilibrado: ele reage ao seu exército',
  hard: 'coleta mais rápido, ataca cedo e vai até a Era V',
  debug: 'evolui como o Difícil, mas nunca ataca: só se defende. Para testar',
  infinity: 'como o Debug, e você tem recursos sem fim e faz tudo 10× mais rápido',
  pronto: 'o inimigo já começa forte, na Era V, e nunca ataca; você tem tudo imediato. Sempre no mapa Médio',
  master: 'o inimigo joga como no Difícil, e você escolhe quais trapaças valem nesta partida',
  spectate: 'duas IAs jogam uma contra a outra e você só assiste; escolha dificuldade e trapaças de cada lado',
  desempenho: 'mede se o jogo está rápido no seu aparelho: batalha grande e repetível, com os números na tela',
};
// Debug mestre: caixas das trapaças (Nova partida) e a lista das ligadas (pausa)
const cheatsHtml = () => { const on = prefs.cheats; return CHEATS.map(([k, name]) =>
  `<label class="opts"><input type="checkbox" data-cheat="${k}" ${on[k] ? 'checked' : ''}><span>${name}</span></label>`).join(''); };
const faunaDebugHtml = () => `<details><summary>Caça (Debug mestre)</summary><div class="opts">${[['rabbit', 'Gerar coelhos'], ['deer', 'Gerar veado'], ['gazelle', 'Gerar gazelas'], ['boar', 'Gerar javali'], ['moose', 'Gerar alce'], ['camel', 'Gerar camelos'], ['wolf', 'Gerar lobos'], ['buffalo', 'Gerar búfalos'], ['bear', 'Gerar urso'], ['lion', 'Gerar leão'], ['tiger', 'Gerar tigre'], ['panther', 'Gerar pantera'], ['piglet', 'Gerar javali jovem'], ['elephant', 'Gerar elefantes'], ['sheep', 'Gerar ovelhas'], ['goat', 'Gerar cabras'], ['crocodile', 'Gerar crocodilo'], ['zebra', 'Gerar zebras'], ['hippo', 'Gerar hipopótamo'], ['crocalpha', 'Gerar crocodilo alfa'], ['kill', 'Matar todos']].map(([k, n]) =>
  `<button data-fspawn="${k}">${n}</button>`).join('')}</div></details>`;
const cheatsOn = () => { const c = G.ai.cheats || {}; const l = CHEATS.filter(([k]) => c[k]).map(([, n]) => n);
  return G.ai.level === 'master' || G.ai.level === 'pronto' ? `<p class="dim"><small>Trapaças: ${l.length ? l.join(' · ') : 'nenhuma'}</small></p>` : ''; };
// Debug IAs: uma coluna por lado (dificuldade + trapaças) e a névoa de quem assiste
const spectSidesHtml = () => `<div class="spectcols">${prefs.spect.sides.map((s, t) => `<div class="spectcol t${t}"><h3>${TEAM_NAME[t]}</h3>
  <div class="opts">${SPECT_LEVELS.map(l => `<button data-slevel="${t}:${l}" class="${s.level === l ? 'main' : ''}">${DIFFICULTY[l].name}</button>`).join('')}</div>
  <div class="opts">${Object.entries(AI_STYLES).map(([k, st]) => `<button data-sstyle="${t}:${k}" class="${(s.style || 'balanced') === k ? 'main' : ''}">${st.name}</button>`).join('')}</div>
  ${CHEATS.map(([k, name]) => `<label class="opts"><input type="checkbox" data-scheat="${t}:${k}" ${s.cheats[k] ? 'checked' : ''}><span>${k === 'noAttack' ? 'Não ataca' : name}</span></label>`).join('')}</div>`).join('')}</div>`;
const spectFogHtml = () => `<div class="opts">Névoa: ${[['none', 'Nenhuma'], ['blue', 'Do Azul'], ['red', 'Do Vermelho']].map(([k, n]) =>
  `<button data-sfog="${k}" class="${prefs.spect.fog === k ? 'main' : ''}">${n}</button>`).join('')}</div>`;
const spectInfo = () => [0, 1].map(t => { const a = aiOf(t), l = CHEATS.filter(([k]) => a.cheats && a.cheats[k]).map(([k, n]) => k === 'noAttack' ? 'Não ataca' : n);
  return `<p class="dim"><small><b>${TEAM_NAME[t]}</b>: ${DIFFICULTY[a.level].name} · ${(AI_STYLES[a.style] || AI_STYLES.balanced).name}${l.length ? ' · ' + l.join(' · ') : ''}</small></p>`; }).join('');
// cartão de dificuldade: escudos (1 a 3), nome, frase e seta; o último escolhido fica destacado
let levelPicked = false;
// Tipos de partida. `panel` = tela de opções; `level` = começa direto; sem nenhum, ainda não existe ("Em breve")
const MODES = [
  { id: 'pc', name: 'Contra o computador', info: 'escolha mapa e dificuldade e derrube o reino vermelho', panel: 'new' },
  { id: 'arena', name: 'Arena', info: 'monte os exércitos que quiser, egípcios ou franceses, e veja a briga', level: 'egito' },
  { id: 'campanha', name: 'Campanha', info: 'uma história contada em fases, uma depois da outra', panel: 'campanha' },
  { id: 'missoes', name: 'Missões', info: 'objetivos avulsos, cada um no seu cenário' },
  { id: 'desafios', name: 'Desafios', info: 'partidas com regras especiais para se superar' },
  { id: 'pvp', name: 'PVP', info: 'jogador contra jogador' },
];
// O cartão do Debug civilizações fica escondido: 6 toques seguidos na coroa do título mostram ou escondem (fica lembrado)
const DEBUG_KEY = 'cp_debug_civs';
const debugShown = () => { try { return localStorage.getItem(DEBUG_KEY) === '1'; } catch { return false; } };
let crownTaps = 0, crownLast = 0;
function tapCrown() {
  const now = performance.now();
  crownTaps = now - crownLast < 2000 ? crownTaps + 1 : 1; crownLast = now;
  if (crownTaps < 6) return;
  crownTaps = 0;
  try { localStorage.setItem(DEBUG_KEY, debugShown() ? '0' : '1'); } catch { /* sem armazenamento: não lembra */ return; }
  sfx('click'); showIntro('modes');
  secretNote(`Debug civilizações ${debugShown() ? 'ativado' : 'desativado'}`);
}
const civsCard = `<button class="levelcard civscard" data-panel="civs">
    <span class="lvtext"><span class="lvname">Debug civilizações</span><span class="lvinfo">veja os desenhos de cada civilização; só para olhar</span></span>
    <span class="lvgo" aria-hidden="true">›</span></button>`;
// Debug civilizações: [o que startGame recebe, nome, frase]
const DEBUG_CIVS = [
  ['showcase', 'França', 'construções, unidades, animais, navios, cenário e telas, em cada era'],
  ['showcase-egito', 'Egito', 'construções, muralhas, unidades, animais, navios e tiros egípcios'],
  ['showcase-grecia', 'Grécia', 'construções e unidades aprovadas, ainda fora do jogo'],
  ['showcase-vikings', 'Vikings', 'o salão da Base e o Machadeiro, fora do jogo'],
  ['showcase-teutoes', 'Teutões', 'Montante, Cavaleiro negro e os elmos com chifres, fora do jogo'],
  ['showcase-ingleses', 'Ingleses', 'o Arco longo, fora do jogo'],
  ['showcase-bizantinos', 'Bizantinos', 'o Navio de fogo, fora do jogo'],
];
const modeCard = m => { const soon = !m.panel && !m.level;
  return `<button class="levelcard${soon ? ' soon' : ''}" ${m.level ? `data-start="${m.level}"` : `data-panel="${m.panel || 'soon:' + m.id}"`}>
    <span class="lvtext"><span class="lvname">${m.name}${soon ? '<em class="lvtag">Em breve</em>' : ''}</span><span class="lvinfo">${m.info}</span></span>
    <span class="lvgo" aria-hidden="true">›</span></button>`; };
// Civilização de cada lado (menu Debug): a da partida aparece na pausa e num aviso no começo
export const civText = () => G.civ.map((c, t) => `${TEAM_NAME[t]} ${CIVS[c]}`).join(' · ');
const civLineHtml = () => G.civ?.includes('egypt') ? `<p class="dim">Civilizações: ${civText()}</p>` : '';
const civHtml = () => '<div class="opts">Civilização de cada lado</div>' + TEAM_NAME.map((n, t) => `<div class="opts"><span>${n}${t ? '' : ' (você)'}:</span>${Object.entries(CIVS).map(([k, name]) =>
  `<button class="${prefs.civ[t] === k ? 'main' : ''}" data-civ="${t}:${k}">${name}</button>`).join('')}</div>`).join('')
  + '<p class="dim"><small>Vale só nos modos de Debug abaixo (não no Debug civilizações). O Egito ainda tem os desenhos e números da França: muda nomes, alguns ícones e o que ele não tem (água, por exemplo).</small></p>';
// Modos de teste: ficam juntos no seletor "Debug" de Nova partida
const isDebugLevel = id => { const d = DIFFICULTY[id] || {}; return !!(d.noAttack || d.master || d.spectate || d.egypt || d.bench); };
const levelCard = (id, d, i) => {
  const sel = id === lastLevel;
  const pips = DIFFICULTY[id].noAttack || DIFFICULTY[id].master || DIFFICULTY[id].spectate || DIFFICULTY[id].egypt || DIFFICULTY[id].bench ? '<b class="lvdbg">TESTE</b>' : [0, 1, 2].map(k => `<i class="${k <= i ? 'on' : ''}"></i>`).join('');
  const tag = sel ? `<em class="lvtag">${levelPicked ? 'Última escolha' : 'Recomendado'}</em>` : '';
  return `<button class="levelcard${sel ? ' sel' : ''}" data-level="${id}" aria-label="${d.name}: ${LEVEL_INFO[id]}">
    <span class="lvpips" aria-hidden="true">${pips}</span>
    <span class="lvtext"><span class="lvname">${d.name}${tag}</span><span class="lvinfo">${LEVEL_INFO[id]}</span></span>
    <span class="lvgo" aria-hidden="true">›</span></button>`;
};
export function showIntro(panel = 'main') {
  usualLook();
  $('app').classList.add('titlemode');
  const logo = `<div class="logo"><img class="crown" src="icons/coroa.svg" alt="" draggable="false"><h1>Coroa de Pedra</h1><p class="tagline">Erga um reino. Derrube o outro.</p></div>`;
  let body;
  if (panel === 'offer') body = `<div class="menu-card offer">
    <h2>Primeira vez por aqui?</h2>
    <p>Quer fazer o tutorial guiado? Leva poucos minutos e ensina o básico jogando.</p>
    <button class="main wide" id="tutGo">Fazer o tutorial</button>
    <button class="wide" id="tutNo">Agora não</button>
    <p class="dim"><small>Dá para fazer depois pelo botão Tutorial do menu.</small></p></div>`;
  else if (panel === 'modes') body = `<div class="menu-card">
    <h2><img class="modescrown" src="icons/coroa.svg" alt="" draggable="false">Tipo de partida</h2>
    <div class="levelcards modes">${MODES.map(modeCard).join('')}${debugShown() ? civsCard : ''}</div>
    <button class="wide" data-panel="main">Voltar</button></div>`;
  else if (panel === 'civs') body = `<div class="menu-card">
    <h2>Debug civilizações</h2>
    <div class="levelcards modes">${DEBUG_CIVS.map(([id, name, info]) => `<button class="levelcard" data-start="${id}">
    <span class="lvtext"><span class="lvname">${name}</span><span class="lvinfo">${info}</span></span>
    <span class="lvgo" aria-hidden="true">›</span></button>`).join('')}</div>
    <button class="wide" data-panel="modes">Voltar</button></div>`;
  else if (panel === 'campanha') body = telaCampanha();
  else if (panel.startsWith('missao:')) body = telaMissao(panel.slice(7));
  else if (panel.startsWith('soon:')) { const m = MODES.find(m => m.id === panel.slice(5)); body = `<div class="menu-card soonpage">
    <h2>${m.name}</h2>
    <p><b>Em breve.</b> Este modo ainda não existe.</p>
    <button class="wide" data-panel="modes">Voltar</button></div>`; }
  else if (panel === 'new') body = `<div class="menu-card">
    <h2>Nova partida</h2>
    <p class="dim">Você começa com um acampamento e três aldeões. Avance pelas 5 eras até o castelo. O reino vermelho faz o mesmo no outro canto do mapa: derrube a base dele antes que ele derrube a sua.</p>
    ${mapHtml(false)}
    <div class="levelcards">${Object.entries(DIFFICULTY).filter(([id]) => !isDebugLevel(id)).map(([id, d], i) =>
      levelCard(id, d, i)).join('')}
      <details class="debugmenu"${isDebugLevel(lastLevel) && levelPicked ? ' open' : ''}><summary class="levelcard${isDebugLevel(lastLevel) && levelPicked ? ' sel' : ''}">
        <span class="lvpips" aria-hidden="true"><b class="lvdbg">TESTE</b></span>
        <span class="lvtext"><span class="lvname">Debug</span><span class="lvinfo">modos para testar: toque para escolher</span></span>
        <span class="lvgo" aria-hidden="true">▾</span></summary>
        <div class="debuglist">${civHtml()}${Object.entries(DIFFICULTY).filter(([id, d]) => isDebugLevel(id) && !d.egypt && (testTools() || !TOOL_LEVELS.includes(id))).map(([id, d]) => levelCard(id, d, 0)).join('')}</div>
      </details></div>
    ${rulesHtml()}
    ${savedInfo() ? '<p class="warn"><small>Começar uma nova partida apaga a partida salva.</small></p>' : ''}
    <button class="wide" data-panel="modes">Voltar</button></div>`;
  else if (panel === 'master') body = `<div class="menu-card">
    <h2>Debug mestre</h2>
    <p class="dim">Marque o que vale nesta partida. Só você recebe as trapaças; o inimigo joga como no Difícil.</p>
    ${cheatsHtml()}
    <button class="main wide" id="startMaster">Começar</button>
    <button class="wide" data-panel="new">Voltar</button></div>`;
  else if (panel === 'spectate') body = `<div class="menu-card">
    <h2>Debug IAs</h2>
    <p class="dim">Duas IAs jogam uma contra a outra; você só assiste. O terreno é sempre Justo (a não ser que o código digitado diga L). Escolha a dificuldade, o jeito de jogar e as trapaças de cada lado. Agressiva: ataca cedo e sem parar com quase tudo, com menos economia e defesa. Neste modo as IAs também fazem torres. Com qualquer trapaça que acelera, o lado também passa dos tetos da dificuldade (até 30 aldeões, 60 de exército, Era V); o jeito de jogar continua o da dificuldade. Árvores, frutas, ouro, pedra e fazendas "acabam no 1º golpe" atrapalham quem recebe, não ajudam. A partida não é salva e não apaga a sua partida salva.</p>
    ${mapHtml(true)}
    ${spectSidesHtml()}
    ${spectFogHtml()}
    <button class="main wide" id="startSpect">Começar</button>
    <button class="wide" data-panel="new">Voltar</button></div>`;
  else if (panel === 'maps') body = `<div class="menu-card">
    <h2>Mapas salvos</h2>
    <p class="dim">Toque em <b>Usar</b> para jogar de novo no mesmo mapa. A partida em si não se repete: só o terreno, os recursos e o começo. Os mapas ficam guardados neste aparelho.</p>
    ${mapsHtml()}
    <button class="wide" data-panel="${mapsBack}">Voltar</button></div>`;
  else if (panel === 'opts') body = `<div class="menu-card">
    <h2>Opções</h2>
    ${soundHtml()}
    ${hintsHtml()}
    <details open><summary>Controles</summary>${CONTROLS_HTML}</details>
    <button class="wide" data-panel="main">Voltar</button></div>`;
  else body = `<div class="menu-main">
    ${continueHtml()}
    <button class="wide ${savedInfo() ? '' : 'main'}" data-panel="modes">Nova partida</button>
    <button class="wide" id="tutMenu">Tutorial <small>aprenda jogando</small></button>
    <button class="wide" data-panel="opts">Opções</button>
    ${testTools() && lastReport() ? probeBtn('Copiar último relatório', 'wide" data-last="') + probeBox : ''}
    ${versionHtml()}</div>`;
  showOverlay(`<div class="title">${panel === 'main' || panel === 'offer' ? logo : ''}${body}</div>`);
  const version = $('overlayContent').querySelector('.menu-main .version');
  if (version) version.onclick = tapVersion;
}

export function showEndScreen(won) {
  if (G.over) return;
  G.over = true;
  app.running = false;
  if (G.spectate) {   // won = o Azul (time 0) venceu
    sfx('win'); spectBar();
    return showOverlay(`<h2>${won ? 'Azul' : 'Vermelho'} venceu</h2>
    <p>${won ? 'A base vermelha caiu.' : 'A base azul caiu.'} Tempo de jogo: ${formatTime(G.time)}</p>
    ${spectInfo()}
    <p class="dim"><small>Ataques: Azul ${G.aiBlue.attacks} · Vermelho ${G.ai.attacks}</small></p>
    ${mapCodeHtml()}
    <button class="main wide" id="restart">Assistir de novo <small>(mesmas escolhas, mapa novo)</small></button>
    <button class="wide" data-panel="spectate">Mudar escolhas</button>
    <button class="wide" id="toTitle">Menu inicial</button>`);
  }
  if (G.tutorial) {   // tutorial: não apaga o save; vitória marca como feito
    sfx(won ? 'win' : 'lose');
    if (!won) return showOverlay(`<h2>A sua base caiu</h2><p>Acontece! Quer tentar o tutorial de novo?</p>
      <button class="main wide" id="tutRetry">Tentar de novo</button><button class="wide" id="toTitle">Menu inicial</button>`);
    markTutorial('done');
    return showOverlay(`<h2 class="tutend">Tutorial concluído!</h2>
    <p>Você aprendeu:</p><ul class="tutlearn">${TUTORIAL_SUMMARY.map(s => `<li>${s}</li>`).join('')}</ul>
    <p><b>Pronto para a primeira partida de verdade?</b> Comece no Fácil.</p>
    <button class="main wide" data-level="easy">Jogar no Fácil</button>
    ${savedInfo() ? '<p class="warn"><small>Começar uma nova partida apaga a partida salva. Para continuar a sua, use Menu inicial → Continuar.</small></p>' : ''}
    <button class="wide" id="toTitle">Menu inicial</button>`);
  }
  if (G.mission) {
    sfx(won ? 'win' : 'lose');
    clearSave(CAMPAIGN_KEY);
    if (won) venceu(G.mission.id, G.ai.level, G.time);
    return showOverlay(telaFim(G.mission.id, G.ai.level, won, G.time));
  }
  clearSave();
  sfx(won ? 'win' : 'lose');
  probeResult = won ? 'vitória' : 'derrota';
  if (G.probe) keepReport(probeResult);
  showOverlay(`<div class="endhead"><h2>${won ? 'Vitória!' : 'Derrota'}</h2><p class="dim">${DIFFICULTY[G.ai.level].name} · ${formatTime(G.time)} de jogo</p></div>
  <div class="endscroll">${G.probe && testTools() ? probeBox : ''}${egy(endStatsHtml(won, icon, mapCodeHtml()))}</div>
  <div class="endbtns">${G.probe && testTools() ? probeBtn('Copiar relatório', '') : ''}<button class="main" id="restart">Jogar de novo</button><button data-panel="new">Opções</button><button id="toTitle">Menu inicial</button></div>`);
}
