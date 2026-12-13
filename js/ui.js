// =====================================================================
// INTERFACE (HTML): barra de recursos, painel de seleção, botões,
// avisos, menu de pausa e telas de início/fim.
// =====================================================================
import { DEF, UNITS, BUILDINGS, RESOURCES, RESOURCE_NAMES, STATE_NAMES, BUILD_MENU, DIFFICULTY, MAX_POP, TECHS } from './config.js';
import { G, app, canAfford, resourcesOf } from './state.js';
import { centerOn } from './camera.js';
import { VERSION, VERSION_DATE } from './version.js';
import { icon } from './render/icons.js';
import { kill } from './entities.js';
import { popUsed, popCap, trainUnit, placeBuilding, canPlace, ghostPosition, nextTechLevel, startResearch, cancelResearch } from './buildings.js';

const $ = id => document.getElementById(id);
const formatTime = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const isTouch = () => matchMedia('(pointer:coarse)').matches;
const PLURAL = { villager: 'Aldeões', soldier: 'Lanceiros', archer: 'Arqueiros', cavalry: 'Cavaleiros' };

// Custo com a cor de cada recurso; o que falta fica vermelho
function costHtml(cost) {
  return Object.entries(cost).map(([k, v]) =>
    `<span class="cost${G.res[k] < v ? ' short' : ''}">${icon(k, 'ic-r')}${v}</span>`).join(' ');
}

// Barra de vida em HTML
const hpBar = f => `<span class="hp"><i style="width:${Math.max(0, Math.min(1, f)) * 100}%"></i></span>`;

// ---------- avisos rápidos ----------
// prio: 0 = comum, 2 = urgente (ataque). Um aviso comum não apaga um
// urgente que ainda está na tela. toast(null) esconde o aviso atual.
let toastTimer = 0, toastPrio = -1;
export function toast(text, prio = 0) {
  const el = $('toast');
  if (text == null) { if (toastPrio < 2) { el.style.opacity = 0; toastPrio = -1; clearTimeout(toastTimer); } return; }
  if (prio < toastPrio) return;
  el.textContent = text;
  el.style.opacity = 1;
  toastPrio = prio;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.opacity = 0; toastPrio = -1; }, prio >= 2 ? 4000 : 2400);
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
  if (G.placing) return placingActions();
  if (G.attackMove) return [
    { id: 'hint', icon: 'attack', label: isTouch() ? 'Toque no destino' : 'Clique no destino', sub: 'o exército luta no caminho', inert: true },
    { id: 'cancelamove', icon: 'cancel', label: 'Cancelar', sub: 'ataque' }];
  return mainActions();
}

// Posicionando construção. No celular: toca no mapa -> confirma.
function placingActions() {
  const name = BUILDINGS[G.placing].name;
  const cancel = { id: 'cancel', icon: 'cancel', label: 'Cancelar', sub: name };
  if (!G.placeAt) return [{ id: 'hint', icon: G.placing, label: isTouch() ? 'Toque no mapa' : 'Clique no mapa',
    sub: isTouch() ? (G.placedOne ? 'para outra ' + name : 'onde construir ' + name) : 'Shift: várias', inert: true }, cancel];
  const [x, y] = ghostPosition(...G.hover);
  return [{ id: 'confirm', icon: 'confirm', label: 'Confirmar', sub: name, cls: 'main', disabled: !canPlace(G.placing, x, y) }, cancel];
}

function mainActions() {
  const own = G.selection.filter(e => e.team === 0);

  // Um prédio pronto que treina unidades: botões de treino + fila
  if (own.length === 1 && own[0].kind === 'b') {
    const b = own[0];
    if (b.progress < 1) return [{ id: 'demolish', icon: 'cancel', tile: true, label: 'Cancelar obra', sub: `devolve ${Math.round((1 - b.progress) * 100)}%`, title: 'Desmancha a fundação e devolve parte do custo (tecla Delete)' }];
    if (BUILDINGS[b.type].research) return researchActions(b);
    if (!BUILDINGS[b.type].train) return [];
    const list = BUILDINGS[b.type].train.map(t => ({ id: 'train:' + t, icon: t, tile: true, label: UNITS[t].name, sub: costHtml(UNITS[t].cost), cost: UNITS[t].cost, full: b.queue.length >= 5, title: UNITS[t].strong }));
    // Fila: ícone da unidade, barra que cresce com o treino e um X no canto (toque cancela)
    const waiting = b.queue.length && popUsed() >= popCap();
    b.queue.forEach((t, i) => list.push({
      id: 'unqueue:' + i, cls: 'qitem' + (i === 0 ? ' active' : '') + (i === 0 && waiting ? ' wait' : ''), raw: true,
      label: `${icon(t)}${icon('remove', 'qx')}${i === 0 && waiting ? '<span class="qw">sem casa</span>' : ''}<span class="qbar"><i style="width:${i === 0 ? Math.floor(b.queueTime / UNITS[t].time * 100) : 0}%"></i></span>`,
      title: UNITS[t].name + (i === 0 ? (waiting ? ' (parado: população cheia, construa Casas)' : ' (treinando)') : ' (na fila)') + ' — toque para cancelar',
    }));
    return list;
  }
  // Unidades
  const units = own.filter(e => e.kind === 'u');
  if (!units.length) return [];
  const list = [];
  // Menu de construção só com aldeões (com tropas junto, o botão é Atacar)
  if (units.some(u => u.type === 'villager') && !units.some(u => u.type !== 'villager'))
    BUILD_MENU.forEach(t => list.push({ id: 'build:' + t, icon: t, tile: true, label: BUILDINGS[t].name, sub: costHtml(BUILDINGS[t].cost), cost: BUILDINGS[t].cost }));
  if (units.some(u => u.type !== 'villager')) list.push({ id: 'amove', icon: 'attack', tile: true, label: 'Atacar', title: 'Atacar movendo: o exército anda até o destino lutando com tudo no caminho (Q)' });
  return list;
}

// Ferreiro: uma peça por pesquisa (próximo nível) e, se estiver pesquisando,
// a pesquisa atual com barra de progresso (toque cancela e devolve)
function researchActions(b) {
  const list = Object.entries(TECHS).map(([t, info]) => {
    const lvl = nextTechLevel(0, t), done = G.tech[0][t] >= info.levels.length;
    const cost = lvl ? info.levels[lvl - 1].cost : null;
    return {
      id: 'research:' + t, icon: 'tech_' + t, tile: true, cls: 'rtile',
      label: `${info.short || info.name} ${done ? '✓' : lvl || G.tech[0][t] + 1}`,
      sub: done ? 'completo' : cost ? costHtml(cost) : 'em curso',
      cost: cost || undefined, disabled: !lvl || !!b.research, title: `${info.name}: ${info.desc}`,
    };
  });
  if (b.research) {
    const r = b.research, info = TECHS[r.tech].levels[r.level - 1];
    list.push({
      id: 'unresearch', cls: 'qitem active', raw: true, title: 'Pesquisando ' + TECHS[r.tech].name + ' — toque para cancelar',
      label: `${icon('tech_' + r.tech)}${icon('remove', 'qx')}<span class="qbar"><i style="width:${Math.floor(r.time / info.time * 100)}%"></i></span>`,
    });
  }
  return list;
}

function onActionClick(e) {
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;
  const [action, arg] = btn.dataset.action.split(':');
  // Botão apagado (falta recurso / fila cheia): explica em vez de não fazer nada
  if (btn.classList.contains('off')) { toast(btn.dataset.why || 'Indisponível'); return; }
  switch (action) {
    case 'cancel': G.placing = null; G.placeAt = false; break;
    case 'amove': G.attackMove = true; break;
    case 'cancelamove': G.attackMove = false; break;
    case 'build':
      if (!canAfford(BUILDINGS[arg].cost)) { toast('Recursos insuficientes'); return; }
      G.placing = arg; G.placeAt = false; G.placedOne = false;
      if (isTouch()) G.hover = null;   // no celular a prévia só aparece depois do toque
      break;
    case 'confirm':
      // No celular, depois de confirmar continua no modo de construção
      // (para pôr outra igual ao lado); Cancelar sai.
      if (placeBuilding(...G.hover) || !G.placing) { G.placeAt = false; if (isTouch()) G.hover = null; }
      break;
    case 'demolish': demolish(G.selection[0]); break;
    case 'train': trainUnit(G.selection[0], arg); break;
    case 'unqueue': cancelQueued(G.selection[0], Number(arg)); break;
    case 'research': if (!startResearch(G.selection[0], arg)) toast('Recursos insuficientes'); break;
    case 'unresearch': cancelResearch(G.selection[0]); break;
  }
  refreshActions();
  updateUI();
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

function renderActions() {
  const actions = currentActions(), key = actions.map(a => a.id).join('|');
  const box = $('actions');
  if (key !== actionsKey) {
    actionsKey = key;
    box.innerHTML = actions.map(a => `<button data-action="${a.id}" class="${a.cls || ''}${a.tile ? ' tile' : a.icon ? ' wi' : ''}"${a.inert ? ' tabindex="-1"' : ''}${a.title ? ` title="${a.title}"` : ''}></button>`).join('');
  }
  [...box.children].forEach((btn, i) => {
    const a = actions[i];
    if (!a) return;
    const text = `${a.label}${a.sub ? `<small>${a.sub}</small>` : ''}`;
    const html = a.raw ? a.label
      : a.tile ? `${icon(a.icon)}<span class="n">${a.label}</span>${a.sub ? `<small>${a.sub}</small>` : ''}`
      : a.icon ? `${icon(a.icon)}<span class="t">${text}</span>` : text;
    if (btn.innerHTML !== html) btn.innerHTML = html;
    // disabled de verdade só quando não há o que explicar; senão fica "apagado"
    // e o toque mostra o motivo (o que falta, fila cheia)
    btn.disabled = !!a.disabled;
    const why = a.disabled ? '' : a.full ? 'Fila cheia (máximo 5)' : a.cost ? missingText(a.cost) : '';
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
        `<button class="chip" data-type="${t}" title="${l.length} ${l.length > 1 ? PLURAL[t] || DEF[t].name : DEF[t].name} (toque para selecionar só estes)">${icon(t)}<span class="cn">${l.length}</span><span class="hp"><i></i></span></button>`).join('');
    }
    for (const [t, l] of Object.entries(groups)) {
      const avg = l.reduce((s, e) => s + e.hp / e.maxHp, 0) / l.length;
      const bar = box.querySelector(`[data-type="${t}"] .hp i`);
      if (bar) bar.style.width = avg * 100 + '%';
    }
    return;
  }
  selectionKey = '';
  box.innerHTML = singleSelectionHtml(sel[0]);
}

function singleSelectionHtml(e) {
  if (!e) return `<span class="dim">${isTouch() ? 'Toque numa unidade ou prédio' : 'Clique numa unidade ou prédio'}</span>`;
  if (e.kind === 'r') return `${icon(RESOURCES[e.type].gives, 'ic-h')}${RESOURCES[e.type].name} <small>restam ${e.amount} de ${RESOURCE_NAMES[RESOURCES[e.type].gives]}</small>`;
  const name = DEF[e.type].name + (e.team && !/inimig/i.test(DEF[e.type].name) ? ' (inimigo)' : '');
  const head = `${icon(e.team === 0 ? e.type : '', 'ic-h')}${name} ${hpBar(e.hp / e.maxHp)}<span class="hpn">${Math.ceil(e.hp)}/${e.maxHp}</span>`;
  if (e.kind === 'u') {
    const carry = e.carry && e.phase !== 'drop' ? ` · ${e.carry} de ${RESOURCE_NAMES[e.carryType]}` : '';
    const u = UNITS[e.type];
    // Tropas: ataque (com bônus do Ferreiro) e alcance
    const t = G.tech[e.team];
    const atk = u.dmg + (u.rng > 1 ? t.ranged : t.melee * 2);
    const stats = e.type !== 'villager' ? ` · ataque ${atk} · alcance ${u.rng}${t.armor ? ' · armadura ' + t.armor : ''}` : '';
    const strong = u.strong ? ' · ' + u.strong.split(' · ')[0] : '';
    return `${head}<small>${stateText(e)}${carry}${stats}${strong}</small>`;
  }
  if (e.progress < 1) return `${head}<small>em construção ${Math.floor(e.progress * 100)}%</small>`;
  if (e.type === 'farm') {
    const worker = G.units.some(u => u.state === 'gather' && u.target === e);
    return `${head}<small>restam ${e.amount} de comida · ${worker ? 'com fazendeiro' : 'sem fazendeiro'}</small>`;
  }
  return head;
}

// Estado da unidade em palavras, separando as fases da coleta/obra
function stateText(u) {
  if (u.state === 'gather') {
    if (u.phase === 'drop') return `Levando ${u.carry} de ${RESOURCE_NAMES[u.carryType]}`;
    if (u.phase !== 'work') return 'Indo coletar';
  }
  if (u.state === 'build' && u.target && Math.hypot(u.x - u.target.x - u.target.size / 2, u.y - u.target.y - u.target.size / 2) > u.target.size / 2 + 1.2) return 'Indo construir';
  return STATE_NAMES[u.state];
}

// Cancela uma obra (fundação) e devolve a parte do custo ainda não "gasta"
export function demolish(b) {
  if (!b || b.kind !== 'b' || b.team !== 0 || b.progress >= 1) return;
  const res = resourcesOf(0), back = 1 - b.progress;
  for (const [k, v] of Object.entries(BUILDINGS[b.type].cost)) res[k] += Math.floor(v * back);
  kill(b);
  toast(`${BUILDINGS[b.type].name} cancelada: devolvidos ${Math.round(back * 100)}% do custo`);
  refreshActions(); updateUI();
}

function onSelectionClick(e) {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  G.selection = G.selection.filter(o => o.type === chip.dataset.type);
  refreshActions();
  updateUI();
}

// ---------- atualização (5x por segundo) ----------
const ALERT_SECONDS = 12;
export function updateUI() {
  $('food').textContent = Math.floor(G.res.food);
  $('wood').textContent = Math.floor(G.res.wood);
  $('gold').textContent = Math.floor(G.res.gold);
  const used = popUsed(), cap = popCap();
  $('pop').textContent = used + '/' + cap;
  $('popBox').classList.toggle('full', used >= cap);

  const attacking = G.units.some(u => u.team === 1 && u.raider);
  // Aviso antes do 1º ataque: contagem regressiva no último minuto
  const d = DIFFICULTY[G.ai.level], left = d.firstAttackAt - G.time;
  const soon = !G.ai.attacks && left > 0 && left <= 60;
  $('wave').textContent = attacking ? `Inimigo atacando! · ${formatTime(G.time)}`
    : soon ? `1º ataque em ~${formatTime(left)} · ${formatTime(G.time)}`
    : `${d.name} · ${formatTime(G.time)}`;
  $('wave').classList.toggle('alert', attacking);
  $('wave').classList.toggle('soon', soon);
  if (soon && !G.waveWarned) { G.waveWarned = true; toast('O inimigo vai atacar em ~1 minuto: treine tropas ou faça uma Torre', 1); }

  // Botões rápidos
  $('idleCount').textContent = G.units.filter(u => u.team === 0 && u.type === 'villager' && u.state === 'idle').length;
  const keep = G.buildings.find(b => b.type === 'keep');
  const keepIdle = keep && !keep.queue.length && used < cap && G.time > 10;
  $('btnHome').classList.toggle('warn', !!keepIdle);
  // População cheia e nenhuma casa sendo feita: atalho para construir casa
  const houseOnTheWay = G.buildings.some(b => b.team === 0 && b.type === 'house' && b.progress < 1);
  $('btnPop').hidden = !(used >= cap && cap < MAX_POP && !houseOnTheWay);
  $('btnHome').title = keepIdle ? 'O castelo está parado: treine aldeões! (H)' : 'Ir até o castelo e selecioná-lo (H)';
  $('btnAlert').hidden = !(G.alertAt && G.time - G.alertAt.time < ALERT_SECONDS);
  $('btnSelect').classList.toggle('on', app.selectMode);
  $('btnClear').hidden = !G.selection.length;
  $('btnStop').hidden = !G.selection.some(e => e.kind === 'u' && e.team === 0);

  renderSelection();
  renderActions();
}

// ---------- ícones nos elementos fixos do HTML ----------
export function decorateStatic() {
  const put = (id, name, text) => { const el = $(id); if (el) el.innerHTML = icon(name) + (text ? `<span>${text}</span>` : ''); };
  put('btnIdle', 'villager', 'Parados <small id="idleCount">0</small>');
  put('btnArmy', 'soldier', 'Exército');
  put('btnHome', 'keep', 'Castelo');
  put('btnSelect', 'area', 'Área');
  put('btnAlert', 'attack', 'Ir até o ataque');
  put('btnPop', 'house', 'Pop. cheia');
  put('btnMenu', 'menu', '');
  put('btnStop', 'stop', '');
  put('btnClear', 'clear', '');
  for (const k of ['food', 'wood', 'gold']) {
    const i = document.querySelector(`.res i.${k}`);
    if (i) i.outerHTML = icon(k, 'ic-r');
  }
  const pop = $('popBox');
  if (pop) pop.firstChild.replaceWith(document.createRange().createContextualFragment(icon('villager', 'ic-r')));
}

// ---------- botões rápidos ----------
// Centraliza a câmera no castelo. Com select = true, também seleciona
// o castelo (para treinar aldeões rápido).
export function goHome(select = false) {
  const keep = G.buildings.find(b => b.type === 'keep');
  if (!keep) return;
  centerOn(keep.x + 1.5, keep.y + 2);
  if (select) { G.selection = [keep]; G.placing = null; G.attackMove = false; refreshActions(); updateUI(); }
}

// Pop. cheia: escolhe um aldeão (de preferência parado e perto do castelo)
// e já abre a construção de Casa
function popFullShortcut() {
  const keep = G.buildings.find(b => b.type === 'keep');
  const vs = G.units.filter(u => u.team === 0 && u.type === 'villager');
  if (!vs.length) { toast('Você não tem aldeões'); return; }
  const score = u => (u.state === 'idle' ? 0 : u.state === 'build' ? 1000 : 50) + (keep ? Math.hypot(u.x - keep.x - 1.5, u.y - keep.y - 1.5) : 0);
  const v = vs.reduce((a, b) => score(b) < score(a) ? b : a);
  // Sem aldeão parado: avisa de onde ele foi tirado (e se perdeu carga)
  const from = v.state === 'idle' ? '' : v.state === 'build' ? 'construindo' : v.state === 'gather' ? 'coletando' + (v.carry ? ` (levava ${v.carry} de ${RESOURCE_NAMES[v.carryType]})` : '') : 'ocupado';
  G.selection = [v];
  centerOn(v.x, v.y);
  if (!canAfford(BUILDINGS.house.cost)) { toast('Falta madeira para a casa (30)'); refreshActions(); updateUI(); return; }
  G.placing = 'house'; G.placeAt = false; G.attackMove = false; G.placedOne = false;
  if (isTouch()) G.hover = null;
  toast((from ? `Nenhum aldeão parado: chamei um que estava ${from}. ` : '') + (isTouch() ? 'Toque no mapa onde construir a casa' : 'Clique onde construir a casa'));
  refreshActions(); updateUI();
}

let idleIndex = 0;
function setupQuickButtons() {
  $('btnIdle').onclick = () => {
    const idle = G.units.filter(u => u.team === 0 && u.type === 'villager' && u.state === 'idle');
    if (!idle.length) { toast('Nenhum aldeão parado'); return; }
    const u = idle[idleIndex++ % idle.length];
    G.selection = [u]; centerOn(u.x, u.y); refreshActions(); updateUI();
  };
  $('btnArmy').onclick = () => {
    const army = G.units.filter(u => u.team === 0 && u.type !== 'villager');
    if (!army.length) { toast('Você ainda não tem exército'); return; }
    G.selection = army; refreshActions(); updateUI();
  };
  $('btnHome').onclick = () => goHome(true);
  $('btnAlert').onclick = () => { if (G.alertAt) centerOn(G.alertAt.x, G.alertAt.y); };
  $('btnPop').onclick = popFullShortcut;
  $('btnSelect').onclick = () => {
    app.selectMode = !app.selectMode;
    if (app.selectMode) toast('Arraste o dedo para selecionar uma área');
    updateUI();
  };
  $('btnMenu').onclick = showPauseMenu;
  $('btnClear').onclick = () => { G.selection = []; G.attackMove = false; refreshActions(); updateUI(); };
  $('btnStop').onclick = () => {
    G.selection.forEach(u => { if (u.kind === 'u' && u.team === 0) { u.state = 'idle'; u.path = null; u.target = null; u.amove = null; } });
    refreshActions(); updateUI();
  };
}

// ---------- telas: início, pausa, fim ----------
let onStart = () => {};
let lastLevel = 'normal';
const levelButtons = () => `<div class="levels">${Object.entries(DIFFICULTY).map(([id, d]) =>
  `<button class="${id === lastLevel ? 'main' : ''}" data-level="${id}">${d.name}</button>`).join('')}</div>`;

const CONTROLS_HTML = `
  <p><b>No computador</b></p>
  <ul><li>Arraste com o botão esquerdo para selecionar unidades (clique duplo seleciona todas do mesmo tipo)</li>
  <li>Clique direito para mover, coletar, construir ou atacar</li>
  <li>WASD/setas ou clique direito e arraste para mover a câmera; roda do mouse para zoom</li>
  <li>Q e clique: atacar movendo (o exército luta no caminho)</li>
  <li>H: castelo · Esc: cancelar/desselecionar · P: pausar</li></ul>
  <p><b>No celular</b></p>
  <ul><li>Toque numa unidade para selecionar (toque duplo seleciona todas do mesmo tipo)</li>
  <li>Com unidades selecionadas, toque no chão, recurso ou inimigo para dar a ordem</li>
  <li>Botão ▢ Área: arraste o dedo para selecionar várias unidades</li>
  <li>⚔ Atacar e toque no destino: o exército luta com tudo no caminho</li>
  <li>Para construir: escolha a construção, toque no mapa e confirme (dá para pôr várias seguidas; Cancelar sai)</li>
  <li>Arraste um dedo para mover a câmera; use pinça para zoom</li></ul>`;

export function setupUI(startGame) {
  onStart = startGame;
  $('actions').addEventListener('click', onActionClick);
  $('selection').addEventListener('click', onSelectionClick);
  setupQuickButtons();
  // Pausa sozinho quando você sai do app/aba
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && app.running && !app.paused) showPauseMenu();
    if (!document.hidden) checkForUpdate();
  });
  checkForUpdate();
}

// ---------- Versão / atualização ----------
const versionHtml = () => `<p class="version">Versão ${VERSION} · ${VERSION_DATE}</p>`;

// Pergunta ao servidor qual é a versão publicada (sem cache) e compara com a que está rodando.
export async function checkForUpdate() {
  try {
    const r = await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) return;
    const { version } = await r.json();
    if (!version || version === VERSION || document.getElementById('updateBar')) return;
    const bar = document.createElement('div');
    bar.id = 'updateBar';
    bar.innerHTML = `<span>Nova versão ${version}</span><button>Atualizar</button>`;
    bar.querySelector('button').onclick = () => location.reload();
    document.body.appendChild(bar);
  } catch { /* offline ou abrindo direto do arquivo: ignora */ }
}

function showOverlay(html) {
  $('overlayContent').innerHTML = html;
  $('overlay').style.display = 'grid';
  $('overlayContent').querySelectorAll('[data-level]').forEach(btn => {
    btn.onclick = () => { lastLevel = btn.dataset.level; app.paused = false; onStart(lastLevel); };
  });
  const resume = $('overlayContent').querySelector('#resume');
  if (resume) resume.onclick = resumeGame;
}
export function hideOverlay() { $('overlay').style.display = 'none'; }

export function showPauseMenu() {
  if (!app.running) return;
  app.paused = true;
  showOverlay(`<h2>Pausado</h2>
  <p>Dificuldade: ${DIFFICULTY[G.ai.level].name} · tempo de jogo: ${formatTime(G.time)}</p>
  <button class="main wide" id="resume">Continuar</button>
  <p style="margin-top:16px"><b>Recomeçar do zero</b> <small class="dim">(a partida atual é perdida)</small></p>
  ${levelButtons()}
  <details><summary>Controles</summary>${CONTROLS_HTML}</details>
  ${versionHtml()}`);
}

export function resumeGame() {
  app.paused = false;
  hideOverlay();
}
export const isPaused = () => app.paused;

export function showIntro() {
  showOverlay(`<h2>Coroa de Pedra</h2>
  <p>Seu reino começa com um <b>castelo</b> e três <b>aldeões</b>. No canto oposto do mapa, o reino vermelho começa igual: ele coleta, constrói, treina tropas e ataca quando se sentir forte. Derrube a <b>fortaleza vermelha</b> antes que ele derrube o seu castelo.</p>
  <p><b>Escolha a dificuldade para começar</b></p>
  ${levelButtons()}
  <details><summary>Controles</summary>${CONTROLS_HTML}</details>
  ${versionHtml()}`);
}

export function showEndScreen(won) {
  if (G.over) return;
  G.over = true;
  app.running = false;
  showOverlay(`<h2>${won ? 'Vitória!' : 'Derrota'}</h2>
  <p>${won ? 'A fortaleza inimiga caiu. O reino é seu.' : 'Seu castelo foi destruído.'}</p>
  <p>Dificuldade: ${DIFFICULTY[G.ai.level].name} · tempo de jogo: ${formatTime(G.time)} · ataques inimigos: ${G.ai.attacks}</p>
  <p><b>Jogar de novo</b></p>
  ${levelButtons()}`);
}
