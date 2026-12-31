// =====================================================================
// PONTO DE ENTRADA
// Cria a partida, liga os controles e roda o "game loop":
// a cada quadro (~60 por segundo) atualiza a lógica e redesenha a tela.
// =====================================================================
import { civHas } from './civ.js';
import { initRelics, updateRelics } from './reliquias.js';
import { initVillages, updateVillages } from './aldeias.js';
import { G, cam, view, app, prefs, infinite, cheat } from './state.js';
import { initFog, updateFog } from './fog.js';
import { updateWatch } from './vigia.js';
import { updateMon } from './monumento.js';
import { updateBell } from './abrigo.js';
import { updateFish, initFish, separateBoats } from './pesca.js';
import { initFauna, updateFauna } from './fauna.js';
import { initIntel } from './intel.js';
import { updateTrails } from './trilhas.js';
import { saveGame, loadGame, clearSave, CAMPAIGN_KEY } from './save.js';
import { montarMissao, updateMission, missao, acertarMapa } from './campanha/motor.js';
import { initPainel, tickPainel } from './campanha/painel.js';
import { unlockAudio } from './audio.js';
import { generateMap, parseMapCode, mapCode, computeSea, pickSea, SEA_PICK, MAP_TYPES } from './map.js';
import { MAP_SIZE, MAP_SIZES, setMapSize, civLevel } from './config.js';
import { updateUnit } from './units.js';
import { separateUnits, repathFreed } from './movement.js';
import { updateBuilding } from './buildings.js';
import { updateAI, createAIState } from './enemy.js';
import { canvas } from './render/draw.js';
import { buildGround } from './render/ground.js';
import { render } from './render/renderer.js';
import { drawMinimap, redrawMinimapBase } from './render/minimap.js';
import { setupInput, updateKeyboardCamera } from './input.js';
import { setupUI, updateUI, showIntro, hideOverlay, civText, goHome, refreshActions, decorateStatic, tickToasts, resetToasts, toast } from './ui.js';
import { buildIcons, warmIcons } from './render/icons.js';
import { buildSkin } from './render/skin.js';
import { setupTitleScene, updateTitle } from './title.js';
import { montarVitrine, tickVitrine } from './showcase.js';
import { abrirGrecia } from './grecia.js';
import { montarArena, tickArena } from './egito.js';
import { montarEstresse, tickBench, leaveBench } from './estresse.js';
import { meter, showMeter, sample } from './medidor.js';
import { PRONTO, montarInimigoPronto } from './inimigo-pronto.js';
import { newProbe, logFrame } from './diario.js';
import { battle, startBattleTest, battleFrame, leaveBattleTest, initBattleTest } from './teste-batalha.js';
import { updateStats } from './stats.js';
import { initHints, tickHints, resetHints } from './dicas.js';
import { initTooltips } from './tooltip.js';
import { TUTORIAL_MAP, setupTutorial, updateTutorial, initTutorialUI, tickTutorialUI, shouldOffer } from './tutorial.js';

// Gera um mapa válido (tenta as sementes seguintes se os castelos ficarem
// isolados; no Livre, também se um lado sair bem melhor: por isso tenta mais). Com um código digitado, usa o tamanho, o terreno e a semente
// dele; o Debug IAs sorteia sempre no terreno Justo. Devolve um aviso se a
// semente digitada não serviu.
function newMap(level, spect) {
  const want = app.mapCode ? parseMapCode(app.mapCode, MAP_SIZES[prefs.mapSize].n, spect || prefs.terrain, prefs.mapType) : null;
  app.mapCode = '';
  // Debug inimigo pronto: sempre no Médio; no Pequeno a cidade dele chegava em cima da sua Base
  setMapSize(level === 'pronto' ? MAP_SIZES.medium.n : want ? want.size : MAP_SIZES[prefs.mapSize].n);
  const fair = want ? want.fair : spect || prefs.terrain, first = want ? want.seed : Math.random() * 1e6 | 0;
  let type = want ? want.type : prefs.mapType;
  const drawn = type === SEA_PICK;   // "Mar": sorteia a forma
  if (drawn) type = pickSea(first);
  let note = '';
  for (let i = 0; i < (fair ? 40 : 150); i++) if (generateMap((first + i) % 1e9, level, fair, type)) {
    if (drawn && type === 'sea_edge' && computeSea().reduce((n, v) => n + v, 0) < MAP_SIZE * MAP_SIZE * 0.03) continue;   // essa forma às vezes sai sem mar
    if (want && i) note = `A semente ${want.seed} ${fair ? 'deixa as bases sem caminho' : 'não dá um mapa equilibrado'}; usei ${mapCode(G.map)}`;
    break;
  }
  buildGround();
  redrawMinimapBase();
  return note;
}

function startGame(level) {
  if (level === 'teste-batalha') { resetToasts(); showMeter(false); startBattleTest(); return; }
  app.testing = !!battle.run;
  if (!battle.run) leaveBattleTest();
  leaveBench(); if (meter.report !== null || level !== 'desempenho') showMeter(false);
  if (level === 'continue') return continueGame();
  if (level.startsWith('campanha:')) return startMission(level.split(':'));
  // Debug civilizações (Medieval e Egito): não toca no save
  if (level === 'showcase' || level === 'showcase-egito') { resetToasts(); montarVitrine(1, false, 'predios', level === 'showcase' ? 'medieval' : 'egypt'); return; }
  if (level === 'grecia') { abrirGrecia(); return; }   // Debug civilizações (Grécia): só mostra desenhos, não mexe na partida nem no save
  if (level === 'desempenho') { resetToasts(); montarEstresse(); return; }   // Debug desempenho: não toca no save
  if (level === 'egito') { resetToasts(); montarArena(); return; }   // Debug expansão: não toca no save
  // Debug IAs: o Vermelho é o G.ai de sempre; o Azul (time 0) ganha um estado
  // de IA próprio que usa os recursos do time 0 (G.res). Não salva nem apaga o save.
  const spect = level === 'spectate' ? prefs.spect : null;
  // Tutorial: mapa fixo, sem IA, sem save (o save de antes fica intacto)
  const tut = level === 'tutorial';
  if (tut) { app.mapCode = TUTORIAL_MAP; level = 'easy'; }
  const note = newMap(spect ? spect.sides[1].level : level, !!spect);
  if (!tut && !app.testing && civLevel(level)) G.civ = prefs.civ;   // Debug: civilização de cada lado (o Debug IAs também)
  if (level === 'pronto') { G.ai.cheats = Object.fromEntries(PRONTO.cheats.map(k => [k, true])); montarInimigoPronto(); buildGround(); redrawMinimapBase(); }
  if (level === 'master' || level === 'infinity' || level === 'pronto') G.probe = newProbe();   // diário de desempenho (js/diario.js)
  if (level === 'master') G.ai.cheats = { ...prefs.cheats };   // Debug mestre: trapaças desta partida (vão no save)
  if (spect) {
    G.spectate = true;
    G.ai.cheats = { ...spect.sides[1].cheats };
    G.aiBlue = createAIState(spect.sides[0].level);
    G.aiBlue.res = G.res;
    G.aiBlue.cheats = { ...spect.sides[0].cheats };
    G.aiBlue.style = spect.sides[0].style || 'balanced';   // jeito de jogar (AI_STYLES)
    G.ai.style = spect.sides[1].style || 'balanced';
  }
  if (!tut) initFish();   // pesca: cardumes na água grande
  if (!tut && prefs.relics) { initRelics(); redrawMinimapBase(); }   // baús com relíquias
  G.villages = [];
  if (!tut && prefs.villages) { initVillages(); redrawMinimapBase(); }   // aldeias neutras (depois dos baús: ficam longe deles)
  if (!spect && !tut) initFauna(prefs.fauna, prefs.faunaAgg);   // caça: bichos conforme o tipo de mapa (Nova partida: Fauna)
  initIntel();
  if (spect && spect.fog !== 'none') initFog(true, spect.fog === 'red' ? 1 : 0);
  else initFog(spect ? false : tut || prefs.fog);
  if (tut) setupTutorial();
  if (!spect && !tut && !app.testing) clearSave();   // o teste da batalha não apaga a sua partida salva
  resetToasts();
  if (note) toast(note, 2, true);
  decorateStatic();   // nomes dos botões fixos conforme o seu lado
  if (G.civ.includes('egypt')) toast(`Civilizações: ${civText()}`, 1, true);
  if (!spect && (MAP_TYPES[G.map.type] || {}).isles) toast(civHas('dock') ? 'Ilhas: o inimigo está do outro lado do mar. Para chegar lá, faça uma Doca e, na Era III, um Transporte' : 'Ilhas: o Egito ainda não tem Doca, então não há como atravessar. Use um mapa de terra', 1);
  enterGame();
}

// Câmera, botões e laço ligados: partida montada ou carregada
function enterGame() {
  app.speed = 1;
  cam.zoom = view.w < 700 ? 0.85 : 1;
  goHome();
  refreshActions();
  hideOverlay();
  app.running = true; app.paused = false; app.frozen = false; app.selectMode = false;
  updateUI();
}

// Continua a partida salva no aparelho
function continueGame(key) {
  if (!loadGame(key)) { toTitle(); return; }
  if (key && (!missao() || missao().rev !== G.mission.rev)) {   // missão mudou numa atualização: recomeça
    const { id } = G.mission, level = G.ai.level;
    clearSave(key); startMission(['campanha', id, level]); return;
  }
  if (key) acertarMapa();
  resetToasts();
  decorateStatic();
  buildGround();
  redrawMinimapBase();
  updateFog(0, true);
  enterGame();
}

// Missão da campanha: "campanha:m1:normal" ou "campanha:continuar"
function startMission([, id, level]) {
  if (id === 'continuar') return continueGame(CAMPAIGN_KEY);
  clearSave(CAMPAIGN_KEY);
  montarMissao(id, level);
  buildGround();
  redrawMinimapBase();
  resetToasts();
  decorateStatic();
  enterGame();
}

// Uma "batida" da lógica do jogo
function updateGame(dt) {
  G.time += dt;
  if (infinite()) for (const k of ['food', 'wood', 'gold', 'stone']) G.res[k] = 99999;   // Debug Infinity
  if (G.spectate && cheat('infinite', 1)) for (const k of ['food', 'wood', 'gold', 'stone']) G.ai.res[k] = 99999;
  updateFog(dt);
  if (!G.showcase && !G.tutorial && !G.egypt) updateTrails(dt);
  for (const b of [...G.buildings]) if (!b.dead) updateBuilding(b, dt);
  for (const u of [...G.units]) if (!u.dead) updateUnit(u, dt);
  separateUnits(dt);
  if (G.freed) repathFreed();
  updateWatch(dt);
  updateMon(dt);
  updateBell();
  updateFish(dt);
  separateBoats(dt);
  updateFauna(dt);
  updateRelics(dt);
  updateVillages(dt);
  updateStats();
  if (G.showcase) tickVitrine(dt);
  G.effects = G.effects.filter(f => (f.t += dt) < f.duration);
  if (G.egypt?.bench) tickBench(dt); else if (G.egypt) tickArena(dt); else if (G.tutorial) updateTutorial(dt); else if (G.mission) updateMission(dt); else updateAI(dt);
}

function resize() {
  const r = document.getElementById('view').getBoundingClientRect();
  view.dpr = view.fixDpr || Math.min(2, devicePixelRatio || 1);   // fixDpr: teste completo do Debug desempenho
  view.w = r.width; view.h = r.height;
  canvas.width = view.w * view.dpr;
  canvas.height = view.h * view.dpr;
  // Mudar o tamanho do canvas apaga o desenho: redesenha na hora para não piscar
  if (G) render();
}

const frozenBadge = document.getElementById('frozen');
let lastTime = performance.now(), uiTimer = 0, minimapTimer = 0, saveTimer = 20;
function loop(now) {
  const gap = now - lastTime;
  let logic = 0, ui = 0, running = false;
  const clock = () => meter.on || G?.probe || battle.run ? performance.now() : 0;
  // teste da batalha: passo fixo, para todos os trechos verem a mesma coisa
  if (battle.run) app.speed = 1;
  const dt = battle.run ? battle.step : Math.min(0.05, (now - lastTime) / 1000);   // limita para não "pular" se a aba travar
  lastTime = now;
  if (G && G.title) updateTitle(dt);   // tela de início: só a cena de fundo
  else if (G) {
    updateKeyboardCamera(dt);
    if (app.running && !app.paused && !app.frozen) {
      // Velocidade 1,5x/2x: mais passos pequenos (não um passo grande)
      const steps = Math.ceil(app.speed), step = dt * app.speed / steps;
      const t0 = clock();
      for (let i = 0; i < steps && app.running; i++) updateGame(step);
      logic = clock() - t0; running = true;
      tickHints(dt);   // mini tutoriais (tempo real, não acelera com a velocidade do jogo)
      if ((saveTimer -= dt) <= 0) { saveTimer = 20; saveGame(); }
    }
    const t1 = clock();
    if (app.running && !app.paused && (uiTimer -= dt) <= 0) { uiTimer = 0.2; updateUI(); }
    if ((minimapTimer -= dt) <= 0) { minimapTimer = 0.25; drawMinimap(); }
    ui = clock() - t1;
  }
  frozenBadge.hidden = !(app.frozen && app.running && !app.paused && !G.over && !G.title);
  tickToasts();
  tickTutorialUI();
  tickPainel();
  const t2 = clock();
  render();
  if (running) {
    const draw = clock() - t2;
    sample(gap, logic, draw, ui);
    if (G.probe && !G.over) logFrame(gap, logic, draw, ui, app.speed);
    battleFrame(gap, logic, draw, ui);
  }
  requestAnimationFrame(loop);
}

// Salva ao sair do app/aba (no celular o sistema pode fechar a aba depois)
addEventListener('pagehide', () => { if (app.running) saveGame(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && app.running) saveGame(); });
// Som só pode começar depois de um toque/clique
addEventListener('pointerdown', unlockAudio);
addEventListener('keydown', unlockAudio);

new ResizeObserver(resize).observe(document.getElementById('view'));
resize();
setupInput();
// Volta para a tela de início (monta a cena de fundo de novo)
function toTitle() {
  leaveBattleTest(); app.testing = false;
  leaveBench(); showMeter(false);
  app.running = false; app.paused = false; app.frozen = false;
  setupTitleScene();
  showIntro();
}

setupUI(startGame, toTitle);
initBattleTest({ startGame, updateGame });
initTutorialUI(toTitle);
initPainel();
initHints();
initTooltips();
setupTitleScene(); // cena de fundo da tela inicial
buildIcons();      // gera os ícones da interface a partir dos desenhos do jogo
buildSkin();       // madeira e pergaminho dos botões e menus
decorateStatic();
showIntro(shouldOffer() ? 'offer' : 'main');   // primeira abertura: oferece o tutorial
requestAnimationFrame(loop);
// Tudo pronto: some a tela de carregamento (depois do primeiro desenho)
requestAnimationFrame(() => {
  const boot = document.getElementById('boot');
  if (!boot) return;
  boot.classList.add('out');
  setTimeout(() => { boot.remove(); warmIcons(); }, 400);
});

// Acesso para testes e depuração pelo console do navegador: window.game.G
window.game = { get G() { return G; }, updateGame, startGame, saveGame, app };
