// =====================================================================
// INTERFACE (HTML): barra de recursos, painel de seleção, botões,
// avisos e telas de início/fim.
// =====================================================================
import { DEF, UNITS, BUILDINGS, RESOURCES, RESOURCE_NAMES, STATE_NAMES, BUILD_MENU, DIFFICULTY } from './config.js';
import { G, app, canAfford } from './state.js';
import { centerOn } from './camera.js';
import { popUsed, popCap, trainUnit } from './buildings.js';

const $ = id => document.getElementById(id);
const formatTime = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const costText = cost => Object.entries(cost).map(([k, v]) => `${v} ${RESOURCE_NAMES[k]}`).join(', ');

// ---------- avisos rápidos ----------
let toastTimer = 0;
export function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.opacity = 0; }, 2400);
}

// ---------- botões de ação ----------
// Os botões só são recriados quando a lista muda (senão um toque poderia
// "cair" num botão que acabou de ser substituído).
let actionsKey = '';
export function refreshActions() { actionsKey = ''; }

// Botão "Desselecionar" aparece no fim sempre que houver algo selecionado
const CLEAR = { id: 'clear', label: '✖ Desselecionar' };
function currentActions() {
  if (G.placing) return [{ id: 'cancel', label: 'Cancelar construção', sub: BUILDINGS[G.placing].name }];
  const list = mainActions();
  if (G.selection.length) list.push(CLEAR);
  return list;
}

function mainActions() {
  const own = G.selection.filter(e => e.team === 0);

  // Um prédio pronto que treina unidades
  if (own.length === 1 && own[0].kind === 'b') {
    const b = own[0];
    if (b.progress < 1 || !BUILDINGS[b.type].train) return [];
    return BUILDINGS[b.type].train.map(t => ({ id: 'train:' + t, label: UNITS[t].name, sub: costText(UNITS[t].cost), cost: UNITS[t].cost }));
  }
  // Unidades
  const units = own.filter(e => e.kind === 'u');
  if (!units.length) return [];
  const list = [];
  if (units.some(u => u.type === 'villager'))
    BUILD_MENU.forEach(t => list.push({ id: 'build:' + t, label: BUILDINGS[t].name, sub: costText(BUILDINGS[t].cost), cost: BUILDINGS[t].cost }));
  list.push({ id: 'stop', label: 'Parar' });
  return list;
}

function onActionClick(e) {
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;
  const [action, type] = btn.dataset.action.split(':');
  if (action === 'cancel') G.placing = null;
  if (action === 'clear') G.selection = [];
  if (action === 'stop') G.selection.forEach(u => { if (u.kind === 'u') { u.state = 'idle'; u.path = null; u.target = null; } });
  if (action === 'build') {
    if (!canAfford(BUILDINGS[type].cost)) { toast('Recursos insuficientes'); return; }
    G.placing = type;
    toast(matchMedia('(pointer:coarse)').matches ? 'Toque no mapa onde quer construir' : 'Clique no mapa onde quer construir');
  }
  if (action === 'train') trainUnit(G.selection[0], type);
  refreshActions();
  updateUI();
}

// ---------- texto da seleção ----------
function selectionText() {
  const sel = G.selection;
  if (!sel.length) return 'Nada selecionado <small>— toque ou clique numa unidade ou prédio</small>';
  if (sel.length === 1) {
    const e = sel[0];
    if (e.kind === 'r') return `${RESOURCES[e.type].name} <small>— restam ${e.amount} de ${RESOURCE_NAMES[RESOURCES[e.type].gives]}</small>`;
    const name = DEF[e.type].name + (e.team ? ' (inimigo)' : '');
    const hp = `vida ${Math.ceil(e.hp)}/${e.maxHp}`;
    if (e.kind === 'u') {
      const carry = e.carry ? ` · levando ${e.carry} de ${RESOURCE_NAMES[e.carryType]}` : '';
      return `${name} <small>— ${STATE_NAMES[e.state]} · ${hp}${carry}</small>`;
    }
    if (e.progress < 1) return `${name} <small>— em construção ${Math.floor(e.progress * 100)}% · ${hp}</small>`;
    if (e.type === 'farm') {
      const worker = G.units.some(u => u.state === 'gather' && u.target === e);
      return `${name} <small>— restam ${e.amount} de comida · ${worker ? 'com fazendeiro' : 'sem fazendeiro'} · ${hp}</small>`;
    }
    let queue = '';
    if (e.queue.length) {
      const pct = Math.floor(e.queueTime / UNITS[e.queue[0]].time * 100);
      queue = ` · treinando ${UNITS[e.queue[0]].name} ${pct}%` + (e.queue.length > 1 ? ` (+${e.queue.length - 1} na fila)` : '');
    }
    return `${name} <small>— ${hp}${queue}</small>`;
  }
  const PLURAL = { 'Aldeão': 'Aldeões', 'Soldado': 'Soldados', 'Arqueiro': 'Arqueiros' };
  const counts = {};
  sel.forEach(e => { const n = DEF[e.type]?.name || '?'; counts[n] = (counts[n] || 0) + 1; });
  return Object.entries(counts).map(([n, c]) => `${c} ${c > 1 ? PLURAL[n] || n : n}`).join(', ') + ' <small>— selecionados</small>';
}

// ---------- atualização (5x por segundo) ----------
export function updateUI() {
  $('food').textContent = Math.floor(G.res.food);
  $('wood').textContent = Math.floor(G.res.wood);
  $('gold').textContent = Math.floor(G.res.gold);
  $('pop').textContent = popUsed() + '/' + popCap();
  const attacking = G.units.some(u => u.team === 1 && u.raider);
  $('wave').textContent = attacking ? 'Inimigo atacando!' : `${DIFFICULTY[G.ai.level].name} · ${formatTime(G.time)}`;
  $('wave').classList.toggle('alert', attacking);
  $('idleCount').textContent = G.units.filter(u => u.team === 0 && u.type === 'villager' && u.state === 'idle').length;
  $('selection').innerHTML = selectionText();

  const actions = currentActions(), key = actions.map(a => a.id).join('|');
  const box = $('actions');
  if (key !== actionsKey) {
    actionsKey = key;
    box.innerHTML = actions.map(a => `<button data-action="${a.id}">${a.label}${a.sub ? `<small>${a.sub}</small>` : ''}</button>`).join('');
  }
  [...box.children].forEach((btn, i) => { const a = actions[i]; if (a) btn.disabled = !!a.cost && !canAfford(a.cost); });
}

// ---------- botões rápidos ----------
// Centraliza a câmera no castelo. Com select = true, também seleciona
// o castelo (para treinar aldeões rápido).
export function goHome(select = false) {
  const keep = G.buildings.find(b => b.type === 'keep');
  if (!keep) return;
  centerOn(keep.x + 1.5, keep.y + 2);
  if (select) { G.selection = [keep]; G.placing = null; refreshActions(); updateUI(); }
}

let idleIndex = 0;
function setupQuickButtons() {
  $('btnIdle').onclick = () => {
    const idle = G.units.filter(u => u.team === 0 && u.type === 'villager' && u.state === 'idle');
    if (!idle.length) { toast('Nenhum aldeão parado'); return; }
    const u = idle[idleIndex++ % idle.length];
    G.selection = [u]; centerOn(u.x, u.y); refreshActions();
  };
  $('btnArmy').onclick = () => {
    const army = G.units.filter(u => u.team === 0 && u.type !== 'villager');
    if (!army.length) { toast('Você ainda não tem exército'); return; }
    G.selection = army; refreshActions();
  };
  $('btnHome').onclick = () => goHome(true);
}

// ---------- telas de início e fim ----------
let onStart = () => {};
let lastLevel = 'normal';
const levelButtons = () => `<div class="levels">${Object.entries(DIFFICULTY).map(([id, d]) =>
  `<button class="${id === lastLevel ? 'main' : ''}" data-level="${id}">${d.name}</button>`).join('')}</div>`;
export function setupUI(startGame) {
  onStart = startGame;
  $('actions').addEventListener('click', onActionClick);
  setupQuickButtons();
}

function showOverlay(html) {
  $('overlayContent').innerHTML = html;
  $('overlay').style.display = 'grid';
  $('overlayContent').querySelectorAll('[data-level]').forEach(btn => {
    btn.onclick = () => { lastLevel = btn.dataset.level; onStart(lastLevel); };
  });
}
export function hideOverlay() { $('overlay').style.display = 'none'; }

export function showIntro() {
  showOverlay(`<h2>Coroa de Pedra</h2>
  <p>Seu reino começa com um <b>castelo</b> e três <b>aldeões</b>. No canto oposto do mapa, o reino vermelho começa igual: ele coleta, constrói, treina tropas e ataca quando se sentir forte. Derrube a <b>fortaleza vermelha</b> antes que ele derrube o seu castelo.</p>
  <p><b>Escolha a dificuldade para começar</b></p>
  ${levelButtons()}
  <p style="margin-top:16px"><b>No computador</b></p>
  <ul><li>Arraste com o botão esquerdo para selecionar unidades (clique duplo seleciona todas do mesmo tipo)</li>
  <li>Clique direito para mover, coletar, construir ou atacar</li>
  <li>WASD/setas ou clique direito e arraste para mover a câmera; roda do mouse para zoom</li></ul>
  <p><b>No celular</b></p>
  <ul><li>Toque numa unidade para selecionar (toque duplo seleciona todas do mesmo tipo)</li>
  <li>Com unidades selecionadas, toque no chão, recurso ou inimigo para dar a ordem</li>
  <li>Arraste um dedo para mover a câmera; use pinça para zoom</li></ul>
  `);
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
