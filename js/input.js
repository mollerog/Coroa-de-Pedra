// =====================================================================
// CONTROLES (mouse, toque e teclado)
//
// Computador:
//   botão esquerdo  -> clique seleciona, arrastar faz caixa de seleção
//   botão direito   -> clique dá ordem, arrastar move a câmera
//   roda            -> zoom
//   WASD / setas    -> move a câmera,  Esc -> cancela,  H -> castelo,  C -> construtores
// Celular:
//   toque em unidade/prédio seu -> seleciona
//   toque em outro lugar com unidades selecionadas -> dá a ordem
//   arrastar um dedo -> move a câmera (ou seleciona área no modo ▢ Área)
//   pinça -> zoom
//   construir: escolhe no menu, toca no mapa e confirma no painel
//   muralha: toca no começo, toca no fim (pode tocar de novo) e confirma
// =====================================================================
import { dropUnit } from './egito.js';
import { BUILDINGS, UNITS } from './config.js';
import { G, cam, app } from './state.js';
import { screenToWorld, clampCamera, zoomAt, clampZoom } from './camera.js';
import { canvas } from './render/draw.js';
import { selectionBox } from './render/renderer.js';
import { minimap, minimapJump } from './render/minimap.js';
import { unitAtScreen, objectAtScreen, propAtScreen, selectAt, selectInBox } from './selection.js';
import { commandAt, attackMoveAt } from './commands.js';
import { placeBuilding, placeWall, isLine, canRotate, rotateWall } from './buildings.js';
import { refreshActions, toggleBell, goHome, showPauseMenu, resumeGame, updateUI, demolish, cycleSpeed, controlGroup, setRallyAt, selectBuilder, cycleFormation, cycleStance, setConvClass, toggleExplore, vmgrOpen, closeVillagerPanel, toast } from './ui.js';
import { sfx } from './audio.js';
import { shelterCap, shelterOrder } from './abrigo.js';
import { canRide, isRam } from './ariete.js';
import { canBoard, isTransport } from './transporte.js';
import { isCarrier } from './reliquias.js';
import { isShip } from './navio.js';

export const keysDown = new Set();

const pointers = new Map();   // dedos/mouse pressionados
let drag = null;              // arrasto em andamento
let pinch = null;             // pinça em andamento
let mouseAt = null;           // posição do mouse na janela (borda da tela move câmera)
const TOP_EDGE = 3;         // px da faixa de cima que rola a câmera (os botões da barra ficam logo abaixo)
const DRAG_THRESHOLD = 8;     // px antes de contar como arrasto
const ZOOM_STEP = 1.12, WHEEL_GAP = 70;   // zoom da roda: 12% por passo, no máximo 1 passo a cada 70 ms

const localPos = e => {
  const r = canvas.getBoundingClientRect();
  return [e.clientX - r.left, e.clientY - r.top];
};

// Tela cheia pelo botão do jogo ou pelo F11 (que não preenche fullscreenElement)
const isFullscreen = () => !!document.fullscreenElement || matchMedia('(display-mode: fullscreen)').matches;

// F8: mostra o que o navegador diz sobre o mouse, para achar falhas de rolagem
// pela borda que só aparecem no computador do jogador
function setupMouseProbe() {
  let box = null, timer = 0, move = '-', out = '-', blur = '-';
  const at = e => `${Math.round(e.clientX)},${Math.round(e.clientY)}`;
  const now = () => (performance.now() / 1000).toFixed(1) + 's';
  addEventListener('pointermove', e => { move = `${at(e)} em ${now()}`; });
  document.addEventListener('pointerout', e => { if (!e.relatedTarget) out = `${at(e)} em ${now()}`; });
  addEventListener('blur', () => { blur = now(); });
  const show = () => {
    const y = cam.y; cam.y += 1; clampCamera(); const floor = cam.y === y; cam.y = y;
    box.textContent = `janela ${innerWidth}x${innerHeight} (escala ${devicePixelRatio})
último movimento ${move}
última saída ${out}
perdeu o foco ${blur} | tem foco: ${document.hasFocus() ? 'sim' : 'não'}
câmera segue ${mouseAt ? mouseAt.map(Math.round).join(',') : 'nada'}
mapa no limite de baixo: ${floor ? 'sim' : 'não'} | agora ${now()}`;
  };
  addEventListener('keydown', e => {
    if (e.key !== 'F8') return;
    e.preventDefault();
    if (box) { box.remove(); box = null; clearInterval(timer); return; }
    box = document.body.appendChild(document.createElement('pre'));
    box.id = 'mouseProbe';
    box.style.cssText = 'position:fixed;left:8px;top:60px;z-index:999;margin:0;padding:8px;background:#000c;color:#fff;font:13px monospace;pointer-events:none';
    show(); timer = setInterval(show, 200);
  });
}

// Tempo parado (Espaço): os botões do jogo não respondem. Ficam de fora o mapa
// (câmera; as ações dele são barradas em onUp), o minimapa e o menu
function blockWhileFrozen(e) {
  if (!app.frozen || !app.running || app.paused || G.over) return;
  if (e.target.closest?.('#game, #minimap, #overlay, #btnMenu')) return;
  if (G.egypt && e.target.closest?.('#actions, #selOrders, #egyptBar')) return;   // Debug expansão: monta a cena com o tempo parado
  e.stopPropagation();
  e.preventDefault();
}

export function setupInput() {
  setupMouseProbe();
  for (const type of ['pointerdown', 'click', 'contextmenu']) addEventListener(type, blockWhileFrozen, true);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); drag = null; pinch = null; selectionBox.active = false; });
  // Menu do navegador: bloqueado na página inteira durante a partida. No
  // Windows ele abre ao SOLTAR o botão direito, sobre o que estiver embaixo
  // do mouse; arrastando a câmera, o soltar caía na barra, no painel ou no
  // minimapa, fora do canvas, e o menu abria
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('contextmenu', e => { if (app.running) e.preventDefault(); }, true);
  // A borda é a da janela, não a do canvas: a barra de cima e o painel de baixo
  // ficam entre o canvas e a borda da tela, e o mouse lá não contava
  addEventListener('pointermove', e => { mouseAt = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null; });
  document.addEventListener('pointerout', e => { if (!e.relatedTarget) mouseAt = null; });   // saiu da janela
  addEventListener('blur', () => { mouseAt = null; });
  // Roda: um nível de zoom (ZOOM_STEP) por vez, no máximo um a cada
  // WHEEL_GAP ms. Um giro rápido (muitos eventos) não pula do mapa
  // inteiro ao close; o touchpad (deltas pequenos) acumula até dar um passo.
  let wheelAcc = 0, wheelAt = 0;
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const [x, y] = localPos(e);
    const now = performance.now();
    if (now - wheelAt > 400) wheelAcc = 0;   // resto de um giro antigo não conta
    wheelAcc += e.deltaMode ? e.deltaY * 40 : e.deltaY;
    if (Math.abs(wheelAcc) < 40 || now - wheelAt < WHEEL_GAP) return;
    wheelAt = now;
    zoomAt(x, y, cam.zoom * (wheelAcc < 0 ? ZOOM_STEP : 1 / ZOOM_STEP));
    wheelAcc = 0;
  }, { passive: false });

  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' && e.target.type === 'text') return;   // digitando semente ou nome de mapa
    const k = e.key.toLowerCase();
    keysDown.add(k);
    // Espaço: para o tempo sem abrir menu. preventDefault para não "clicar" no botão que ficou com o foco
    if (e.code === 'Space' && app.running && !app.paused && !G.over) {
      e.preventDefault();
      document.activeElement?.blur();
      if (!e.repeat) { app.frozen = !app.frozen; drag = null; selectionBox.active = false; if (G.egypt) { G.selection = []; refreshActions(); updateUI(); } }
      return;
    }
    // Tempo parado: nenhuma ação. Só a câmera (keysDown acima) e o menu
    if (app.frozen && app.running && !app.paused) {
      if (e.key === 'Escape' && G.egypt?.put) { G.egypt.put = null; refreshActions(); updateUI(); }
      else if (k === 'p' || e.key === 'Escape') showPauseMenu();
      return;
    }
    if (e.key === 'Escape' && G) {
      // Qualquer modo (construir, muralha, reunião, grupo, atacar movendo)
      // sai de uma vez, antes de fechar painel ou desselecionar
      const mode = G.egypt?.put || G.placing || G.lineStart || G.groupMode || G.jobMode || G.rallyMode || G.attackMove || G.wildAttack || G.shelterPick || G.razeMode;
      if (app.paused) resumeGame();
      else if (mode) { G.placing = null; G.lineStart = null; G.placeAt = false; G.groupMode = false; G.jobMode = false; G.rallyMode = false; G.attackMove = false; G.wildAttack = false; G.shelterPick = false; G.razeMode = false; if (G.egypt) G.egypt.put = null; toast(null); }
      else if (vmgrOpen()) closeVillagerPanel();
      else if (G.selection.length) G.selection = [];
      else showPauseMenu();
      refreshActions();
    }
    // Delete: cancela a obra selecionada ou derruba o prédio pronto (2 vezes)
    if ((e.key === 'Delete' || e.key === 'Backspace') && app.running && !app.paused && G.selection.length === 1) demolish(G.selection[0]);
    // Grupos de controle (e.code: funciona em qualquer layout de teclado)
    const digit = /^Digit([1-9])$/.exec(e.code);
    if (digit && app.running && !app.paused) {
      e.preventDefault();
      controlGroup(digit[1], e.ctrlKey || e.metaKey || e.shiftKey);   // Ctrl+1 às vezes é do navegador (troca de aba): Shift+1 também cria
    }
    if ((e.key === '+' || e.key === '=') && app.running && !app.paused) cycleSpeed(1);
    if ((e.key === '-' || e.key === '_') && app.running && !app.paused) cycleSpeed(-1);
    if (k === 'p' && app.running) { if (app.paused) resumeGame(); else showPauseMenu(); }
    if (k === 'b' && app.running && !app.paused && !e.ctrlKey && !e.metaKey) toggleBell();   // Recuar
    if (k === 'h' && app.running && !app.paused) goHome(true);
    if (k === 'r' && app.running && !app.paused && canRotate(G.placing) && !e.ctrlKey && !e.metaKey) { rotateWall(); refreshActions(); }
    if (k === 'c' && app.running && !app.paused && !e.ctrlKey && !e.metaKey) selectBuilder();   // construtores
    if (k === 'x' && app.running && !app.paused && !e.ctrlKey && !e.metaKey) toggleExplore();   // Explorador explora sozinho
    if (k === 'v' && app.running && !app.paused && !e.ctrlKey && !e.metaKey) cycleStance();
    if (k === 't' && app.running && !app.paused && !e.ctrlKey && !e.metaKey) setConvClass();   // classe que o Sacerdote converte
    if (k === 'f' && app.running && !app.paused && !e.ctrlKey && !e.metaKey && G.selection.filter(u => u.kind === 'u' && u.team === 0).length > 1) cycleFormation();
    // Q = atacar movendo (depois clique no destino). A é câmera (WASD).
    if (k === 'q' && app.running && !app.paused && G.selection.some(u => u.kind === 'u' && u.team === 0 && u.type !== 'villager' && u.type !== 'healer' && u.type !== 'priest')) {
      G.attackMove = true; refreshActions();
    }
  });
  addEventListener('keyup', e => keysDown.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keysDown.clear());

  let miniDown = false;
  minimap.addEventListener('pointerdown', e => { if (!app.running) return; miniDown = true; minimap.setPointerCapture(e.pointerId); minimapJump(e); });
  minimap.addEventListener('pointermove', e => { if (miniDown) minimapJump(e); });
  minimap.addEventListener('pointerup', () => { miniDown = false; });
}

// Câmera pelo teclado (chamado a cada quadro pelo main.js)
export function updateKeyboardCamera(dt) {
  const speed = 600 / cam.zoom * dt;
  // Mouse encostado na borda da tela move a câmera (só no computador)
  if (mouseAt && !drag && app.running && !app.paused) {
    const E = 14, [mx, my] = mouseAt;
    if (mx < E) cam.x -= speed; else if (mx > innerWidth - E) cam.x += speed;
    // Cima e baixo só em tela cheia: em janela o mouse passa por ali para ir às
    // abas e à barra de tarefas (decisão do Gabriel)
    if (isFullscreen()) { if (my < TOP_EDGE) cam.y -= speed; else if (my > innerHeight - E) cam.y += speed; }
  }
  if (keysDown.has('a') || keysDown.has('arrowleft')) cam.x -= speed;
  if (keysDown.has('d') || keysDown.has('arrowright')) cam.x += speed;
  if (keysDown.has('w') || keysDown.has('arrowup')) cam.y -= speed;
  if (keysDown.has('s') || keysDown.has('arrowdown')) cam.y += speed;
  clampCamera();
}

function onDown(e) {
  if (!app.running) return;
  canvas.setPointerCapture(e.pointerId);
  const [x, y] = localPos(e);
  pointers.set(e.pointerId, [x, y]);

  if (pointers.size === 2) {   // segundo dedo: começa a pinça
    const [a, b] = [...pointers.values()];
    pinch = { dist: Math.hypot(a[0] - b[0], a[1] - b[1]), zoom: cam.zoom, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], cam: [cam.x, cam.y] };
    drag = null; selectionBox.active = false;
    return;
  }
  drag = { x0: x, y0: y, button: e.button, touch: e.pointerType !== 'mouse', moved: false, cam: [cam.x, cam.y], shift: e.shiftKey };
}

function onMove(e) {
  const [x, y] = localPos(e);
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, [x, y]);
  if (G && e.pointerType === 'mouse') G.hover = screenToWorld(x, y);   // no celular, só no toque

  if (pinch && pointers.size >= 2) {
    const [a, b] = [...pointers.values()];
    cam.zoom = clampZoom(pinch.zoom * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.dist);
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    cam.x = pinch.cam[0] - (mid[0] - pinch.mid[0]) / cam.zoom;
    cam.y = pinch.cam[1] - (mid[1] - pinch.mid[1]) / cam.zoom;
    clampCamera();
    return;
  }
  if (!drag) return;
  const dx = x - drag.x0, dy = y - drag.y0;
  if (Math.hypot(dx, dy) > DRAG_THRESHOLD) drag.moved = true;
  if (!drag.moved) return;

  const boxSelect = app.frozen ? false : drag.touch ? app.selectMode && !G.placing : drag.button === 0;
  if (!boxSelect) {
    cam.x = drag.cam[0] - dx / cam.zoom;
    cam.y = drag.cam[1] - dy / cam.zoom;
    clampCamera();
  } else {
    Object.assign(selectionBox, { active: true, x0: drag.x0, y0: drag.y0, x1: x, y1: y });
  }
}

function onUp(e) {
  const [x, y] = localPos(e);
  pointers.delete(e.pointerId);
  if (pinch) { if (pointers.size < 2) pinch = null; drag = null; return; }
  if (!drag) return;
  const d = drag;
  drag = null;

  // Fim da caixa de seleção
  if (selectionBox.active) {
    selectionBox.active = false;
    selectInBox(Math.min(d.x0, x), Math.min(d.y0, y), Math.max(d.x0, x), Math.max(d.y0, y), d.shift);
    if (d.touch) app.selectMode = false;   // no celular o modo área vale para uma seleção
    refreshActions(); updateUI();
    return;
  }
  if (d.moved) return;   // foi só arrasto de câmera
  // Debug expansão com uma tropa escolhida: o direito (ou o toque) coloca, o esquerdo cancela
  if (G.egypt?.put) {
    if (d.touch || d.button === 2) dropUnit(...screenToWorld(x, y));
    else G.egypt.put = null;
    refreshActions(); updateUI();
    return;
  }
  if (app.frozen) return;   // tempo parado: sem seleção, ordem ou construção

  // Atacar movendo: o próximo toque/clique é o destino (botão direito cancela)
  if (G.attackMove) {
    G.attackMove = false;
    if (d.button !== 2) attackMoveAt(x, y);
    refreshActions(); updateUI();
    return;
  }
  // Abrigar: o próximo toque escolhe a Base, o Posto ou a Cidadela (fora deles, cancela)
  if (G.shelterPick) {
    G.shelterPick = false;
    const b = d.button !== 2 && objectAtScreen(x, y);
    if (b && b.team === 0 && b.progress >= 1 && shelterCap(b)) { if (shelterOrder(G.selection.filter(u => u.kind === 'u' && u.team === 0), b)) sfx('order'); }
    else toast('Abrigar cancelado');
    refreshActions(); updateUI();
    return;
  }
  // Escolhendo o ponto de reunião (botão bandeira)
  if (G.rallyMode) {
    if (d.button === 2) G.rallyMode = false;
    else setRallyAt(x, y, objectAtScreen(x, y));
    refreshActions(); updateUI();
    return;
  }
  // Posicionando construção
  if (G.placing) {
    if (d.button === 2) {
      if (G.lineStart) G.lineStart = null;   // muralha: botão direito recomeça a linha
      else { G.placing = null; G.placeAt = false; }
    }
    else if (isLine(G.placing)) {
      // Muralha: 1º clique/toque = começo; no computador o 2º clique constrói,
      // no celular os toques seguintes mudam o fim e o Confirmar constrói
      const p = screenToWorld(x, y);
      if (!G.lineStart) { G.lineStart = [Math.floor(p[0]), Math.floor(p[1])]; G.hover = p; G.placeAt = d.touch; }
      else if (d.touch) { G.hover = p; G.placeAt = true; }
      else placeWall(...p);
    }
    else if (d.touch) { G.hover = screenToWorld(x, y); G.placeAt = true; }   // celular: mostra a prévia e espera confirmar
    // Mouse: cada clique esquerdo põe uma (continua no modo enquanto der
    // para pagar); clique direito ou Esc para de construir
    // Construção em cadeia: o modo continua; o aviso diz como parar
    else if (placeBuilding(...screenToWorld(x, y)) && G.placing) toast('Clique para construir outra · botão direito ou Esc para parar');
    refreshActions(); updateUI();
    return;
  }
  if (d.button === 2) {   // clique direito = ordem (ou ponto de reunião, com prédio selecionado)
    const b = G.selection.length === 1 && G.selection[0];
    if (b && b.kind === 'b' && b.team === 0 && BUILDINGS[b.type].train && b.progress >= 1) { setRallyAt(x, y, objectAtScreen(x, y)); return; }
    if (commandAt(x, y)) sfx('order');
    return;
  }
  if (d.touch) { onTap(x, y); return; }
  selectAt(x, y, d.shift, false);
  refreshActions();
}

// No celular o mesmo toque serve para selecionar e para dar ordem
function onTap(x, y) {
  const hasUnits = G.selection.some(o => o.kind === 'u' && o.team === 0);
  const ownUnit = unitAtScreen(x, y, 0, 28);
  const obj = objectAtScreen(x, y);
  const ownBuilding = obj && obj.kind === 'b' && obj.team === 0 ? obj : null;

  // Tocar num prédio próprio com unidades selecionadas pode ser ordem
  // (ajudar na obra / entregar recurso / trabalhar) em vez de selecionar o prédio
  const buildingIsOrder = hasUnits && ownBuilding &&
    (ownBuilding.progress < 1 || (BUILDINGS[ownBuilding.type].drop && G.selection.some(o => o.carry)) ||
     (BUILDINGS[ownBuilding.type].pen && G.selection.some(o => o.kind === 'u' && UNITS[o.type].tamed)) ||
     (G.selection.some(o => o.type === 'villager') &&
       (ownBuilding.hp < ownBuilding.maxHp || ['farm', 'mine', 'sawmill'].includes(ownBuilding.type) || BUILDINGS[ownBuilding.type].deep)) ||
     (ownBuilding.type === 'chapel' && G.selection.some(o => isCarrier(o) && o.relic)) ||   // guardar a relíquia
     (ownBuilding.type === 'dock' && G.selection.some(o => o.kind === 'u' && isShip(o) && o.hp < o.maxHp)));   // consertar o navio

  // Tropa selecionada e toque num Transporte ou Aríete seu: é ordem de entrar
  const mine = G.selection.filter(o => o.kind === 'u' && o.team === 0);
  const boarding = ownUnit && !mine.includes(ownUnit) && (isRam(ownUnit) ? mine.some(canRide) : isTransport(ownUnit) && mine.some(canBoard));
  if ((ownUnit && !boarding) || (ownBuilding && !ownUnit && !buildingIsOrder) || (!ownUnit && propAtScreen(x, y))) { selectAt(x, y, false, true); refreshActions(); return; }
  if (hasUnits) { if (commandAt(x, y, boarding ? ownUnit : null)) sfx('order'); return; }
  selectAt(x, y, false, true);
  refreshActions();
}
