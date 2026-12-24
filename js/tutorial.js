// =====================================================================
// TUTORIAL GUIADO
// Partida separada (não salva nem apaga o save), no mapa pequeno fixo
// TUTORIAL_MAP. Sem IA: o Vermelho só tem a Base enfraquecida e 2 guardas,
// e a incursão do passo 8 é roteirizada aqui. Cada passo confere o estado
// do jogo (não o clique); quem já fez o passo seguinte pula sozinho.
// Escolha do jogador (oferta/feito) em prefs.tutorial (cp_tut, state.js).
// =====================================================================
import { G, app, cam, view, prefs, tileIndex, inBounds } from './state.js';
import { AGES } from './config.js';
import { addUnit, addBuilding, kill } from './entities.js';
import { canPlace, spawnTileNear, popUsed, popCap } from './buildings.js';
import { isFighter } from './combat.js';
import { moveUnits } from './movement.js';
import { findPath } from './pathfinding.js';
import { worldToScreen, centerOn } from './camera.js';
import { savedInfo } from './save.js';
import { tileSeen } from './fog.js';
import { sfx } from './audio.js';
import { markTaught } from './dicas.js';

export const TUTORIAL_MAP = 'P-J-1234';
const AMOVE_MARK = '#ff5a48';   // cor da marca que attackMoveAt (commands.js) põe no chão
const HINT_AFTER = 20;     // s parado no mesmo passo: dica mais direta
const OK_SECONDS = 2.6;    // confirmação curta antes do próximo passo
const touch = () => matchMedia('(pointer:coarse)').matches;
const t = (pc, cel) => touch() ? cel : pc;
const $ = id => document.getElementById(id);

// ---------- preferência: oferecer na primeira abertura ----------
// Quem já jogou (tem save ou qualquer escolha gravada) não é incomodado
const PLAYED_KEYS = ['cp_map', 'cp_form', 'cp_maps', 'cp_spect', 'cp_terrain', 'cp_type', 'cp_cheats', 'cp_fog', 'cp_volume', 'cp_muted'];
export const shouldOffer = () => !prefs.tutorial.main && !savedInfo() && !PLAYED_KEYS.some(k => localStorage.getItem(k) != null);
export function markTutorial(main) { const p = prefs.tutorial; p.main = main; p.at = Date.now(); prefs.tutorial = p; if (main === 'done') markTaught(); }

// ---------- ajudantes do estado ----------
const mine = (pred = () => true) => G.units.filter(u => u.team === 0 && pred(u));
const villagers = () => mine(u => u.type === 'villager');
const army = () => mine(u => isFighter(u) && u.type !== 'scout');
// Alguma casa do prédio já foi vista (não precisa estar à vista agora)
const seenLot = b => { for (let y = b.y; y < b.y + b.size; y++) for (let x = b.x; x < b.x + b.size; x++) if (tileSeen(x, y)) return true; return false; };
const scout = () => mine(u => u.type === 'scout')[0];
const keep = () => G.buildings.find(b => b.type === 'keep' && !b.dead);
const camp = () => G.buildings.find(b => b.type === 'camp' && !b.dead);
const built = type => G.buildings.find(b => b.team === 0 && b.type === type && b.progress >= 1);
const site = type => G.buildings.find(b => b.team === 0 && b.type === type);
const gathering = types => villagers().filter(u => u.state === 'gather' && types.includes(u.gatherType)).length;
const selected = pred => G.selection.filter(e => e.team === 0 && pred(e));
const near = (list, from) => list.sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y))[0] || null;
const res = type => near(G.resources.filter(r => r.type === type && !r.dead), center());
const center = () => { const k = keep(); return k ? { x: k.x + 2, y: k.y + 2 } : { x: 9, y: 9 }; };
// Dá o que falta para o passo andar sem esperar coleta
const ensure = cost => { for (const [k, v] of Object.entries(cost)) if (G.res[k] < v) G.res[k] = v; };
const pct = b => b ? `${Math.floor(b.progress * 100)}%` : '';
// Prédio pronto no lugar livre mais perto da Base (usado ao pular passo)
function grant(type) {
  const s = site(type);
  if (s) { s.progress = 1; s.hp = s.maxHp; return; }
  const c = center();
  for (let r = 3; r < 14; r++) for (let y = c.y - r; y <= c.y + r; y++) for (let x = c.x - r; x <= c.x + r; x++)
    if (canPlace(type, x, y)) { addBuilding(type, x, y, 0, 1); return; }
}
const wantsBuild = type => G.placing === type;

// Destaque: el = seletor de botão; at = entidade no mapa
const STEPS = [
  { n: 1, title: 'Mova a câmera', text: () => t('Arraste com o botão direito, use WASD/setas ou leve o mouse até a borda.', 'Arraste um dedo no mapa para olhar em volta.'),
    hint: () => t('Segure o botão direito e arraste, ou aperte D por um instante.', 'Encoste o dedo no mapa e arraste para o lado.'),
    done: s => s.cam ? Math.hypot(cam.x - s.cam.x, cam.y - s.cam.y) > 120 / cam.zoom : (s.cam = { x: cam.x, y: cam.y }, false),   // ponto de partida: 1º quadro já com a câmera na Base
    ok: 'Isso! A câmera é livre.' },
  { n: 1, title: 'Selecione um aldeão', text: () => t('Clique em um aldeão (os de túnica azul).', 'Toque em um aldeão (os de túnica azul).'),
    hint: () => 'Trouxe a câmera até eles: o círculo marca um aldeão.', focus: () => near(villagers(), center()),
    hi: () => ({ at: near(villagers(), center()) }), done: () => selected(e => e.type === 'villager').length >= 1,
    ok: 'Selecionado: o painel de baixo mostra o que ele pode fazer.' },
  { n: 1, title: 'Selecione vários de uma vez', text: () => t('Clique e arraste um retângulo em volta dos aldeões.', 'Toque em ▢ Área e arraste o dedo em volta dos aldeões.'),
    hint: () => t('Comece num canto vazio, segure o botão esquerdo e arraste por cima deles. Duplo clique num aldeão também pega todos.', 'Primeiro ▢ Área (no alto), depois arraste. Dois toques num aldeão também pegam todos.'),
    focus: () => near(villagers(), center()), hi: () => ({ el: touch() && !app.selectMode ? '#btnSelect' : null }),
    progress: () => `Selecionados: ${Math.min(2, selected(e => e.type === 'villager').length)}/2`,
    done: () => selected(e => e.type === 'villager').length >= 2, ok: 'Ótimo: ordens valem para todos os selecionados.' },
  { n: 2, title: 'Mande 2 aldeões colherem frutas', text: () => t('Com eles selecionados, clique com o botão direito nas frutas.', 'Com eles selecionados, toque nas frutas.'),
    hint: () => t('Os arbustos de frutas estão no círculo. Clique direito neles.', 'Os arbustos de frutas estão no círculo. Toque neles.'),
    focus: () => res('berry'), hi: () => ({ at: selected(e => e.type === 'villager').length ? res('berry') : near(villagers(), center()) }),
    progress: () => `Colhendo comida: ${Math.min(2, gathering(['berry', 'farm']))}/2`, done: () => gathering(['berry', 'farm']) >= 2,
    ok: 'Comida (no alto) paga aldeões, tropas e eras.' },
  { n: 2, title: 'Mande 1 aldeão cortar madeira', text: () => t('Selecione um aldeão livre e clique direito numa árvore.', 'Selecione um aldeão e toque numa árvore.'),
    hint: () => t('O botão Aldeões (no alto) mostra quem está parado.', 'O botão Aldeões (no alto) mostra quem está parado.'),
    focus: () => res('tree'), hi: () => ({ at: selected(e => e.type === 'villager').length ? res('tree') : near(villagers().filter(u => u.state === 'idle'), center()) }),
    progress: () => `Cortando madeira: ${Math.min(1, gathering(['tree']))}/1`, done: () => gathering(['tree']) >= 1,
    ok: 'Madeira faz prédios. Depois vêm ouro (tropas e eras) e pedra (defesas).' },
  { n: 3, title: 'Treine um aldeão na Base', text: () => t('Selecione a Base (tecla H ou botão Base, no alto) e clique em Aldeão.', 'Toque em Base (no alto) e depois em Aldeão.'),
    hint: () => 'Mais aldeões = mais coleta. A barrinha embaixo do botão é a fila.',
    enter: () => ensure({ food: 50 }), hi: () => ({ el: selected(e => e.type === 'keep').length ? '[data-action="train:villager"]' : '#btnHome' }),
    progress: () => { const k = keep(); return k && k.queue.length ? `Na fila: ${k.queue.length} · treinando ${Math.floor(k.queueTime / 10 * 100)}%` : ''; },
    done: () => villagers().length >= 4, ok: 'Nasceu! A fila treina um por vez; cabem até 5.' },
  { n: 4, title: 'População cheia: construa uma Casa', text: () => `Pop ${popUsed()}/${popCap()} no alto: sem espaço a Base não treina. Cada Casa dá +5.`,
    hint: () => t('Com um aldeão selecionado: Economia → Casa, e clique perto da Base.', 'Com um aldeão selecionado: Economia → Casa, toque no mapa e Confirmar.'),
    enter: () => ensure({ wood: 30 }), hi: () => buildHi('house'),
    progress: () => site('house') ? `Construindo: ${pct(site('house'))}` : '', done: () => !!built('house'),
    skip: () => grant('house'), ok: 'Casa pronta: a população subiu.' },
  { n: 5, title: 'Construa um Depósito perto das árvores', text: () => 'Os aldeões levam a madeira até o depósito mais perto: menos caminhada, mais coleta.',
    hint: () => t('Aldeão selecionado → Economia → Depósito. Errou o lugar? Selecione a obra e use Cancelar obra.', 'Aldeão → Economia → Depósito. Errou o lugar? Toque na obra e use Cancelar obra.'),
    enter: () => ensure({ wood: 60 }), hi: () => buildHi('store', res('tree')),
    progress: () => site('store') ? `Construindo: ${pct(site('store'))}` : '', done: () => !!built('store'),
    skip: () => grant('store'), ok: 'Depósito pronto.' },
  { n: 6, title: 'Avance para a Era II', text: () => 'Selecione a Base e toque no botão da era. Era nova libera prédios e unidades.',
    hint: () => t('Tecla H seleciona a Base; o botão da era fica embaixo, ao lado do Aldeão.', 'Toque em Base (no alto); o botão da era fica embaixo, ao lado do Aldeão.'),
    enter: () => ensure({ food: AGES[1].cost.food }), hi: () => ({ el: keep()?.advancing ? null : selected(e => e.type === 'keep').length ? '[data-action="age"]' : '#btnHome' }),
    progress: () => { const k = keep(); return k && k.advancing ? `Avançando: ${Math.floor(k.advancing.time / AGES[1].time * 100)}%` : ''; },
    done: () => G.age[0] >= 2, skip: () => { const k = keep(); if (k) k.advancing = { time: 1e9 }; },
    ok: 'Era II! Liberou Quartel, Mina, Mercado e pesquisas.' },
  { n: 7, title: 'Construa um Quartel', text: () => 'É onde se treinam soldados. Fica na aba Militar.',
    hint: () => t('Aldeão selecionado → Militar → Quartel, e clique perto da Base.', 'Aldeão → Militar → Quartel, toque no mapa e Confirmar.'),
    enter: () => ensure({ wood: 150 }), hi: () => buildHi('barracks', null, 'mil'),
    progress: () => site('barracks') ? `Construindo: ${pct(site('barracks'))}` : '', done: () => !!built('barracks'),
    skip: () => grant('barracks'), ok: 'Quartel pronto.' },
  { n: 7, title: 'Treine 2 Lanceiros', text: () => 'Selecione o Quartel e toque em Lanceiro duas vezes. Lanceiro é bom contra cavalo.',
    hint: () => 'O círculo marca o Quartel.', focus: () => built('barracks'),
    enter: () => ensure({ food: 120, wood: 40 }), hi: () => ({ el: selected(e => e.type === 'barracks').length ? '[data-action="train:soldier"]' : null, at: selected(e => e.type === 'barracks').length ? null : built('barracks') }),
    progress: () => `Soldados: ${Math.min(2, army().length)}/2`, done: () => army().length >= 2,
    skip: () => { const b = built('barracks') || keep(); for (let i = army().length; i < 2; i++) { const [x, y] = spawnTileNear(b); addUnit('soldier', x + 0.5, y + 0.5, 0); } },
    ok: 'Exército pronto!' },
  { n: 7, title: 'Ataque movendo', text: () => t('Clique em Exército (no alto), aperte Q e clique num ponto do mapa: eles lutam com o que acharem no caminho.', 'Toque em Exército (no alto), depois em ⚔ Atacar e no destino: eles lutam no caminho.'),
    hint: () => t('Botão Exército → tecla Q → clique no chão.', 'Botão Exército → ⚔ Atacar (embaixo) → toque no chão.'),
    hi: () => ({ el: !selected(isFighter).length ? '#btnArmy' : G.attackMove ? null : touch() ? '[data-action="amove"]' : null }),
    done: s => s.moved || (s.moved = army().some(u => u.amove) || G.effects.some(f => f.kind === 'marker' && f.color === AMOVE_MARK)),
    ok: 'Assim o exército não passa reto por inimigos.' },   // a marca vermelha do atacar-movendo conta mesmo se já estavam no destino
  { n: 8, title: 'Defenda a base!', text: () => 'Invasores chegando. Quando aparecer ⚔ Ir até o ataque (no alto), toque nele e mande o exército.',
    hint: () => t('Selecione o Exército e clique direito nos invasores vermelhos.', 'Toque em Exército e depois nos invasores vermelhos.'),
    enter: s => { s.raid = raid(); }, focus: () => s0().raid?.find(u => !u.dead),
    hi: () => ({ el: !$('btnAlert').hidden ? '#btnAlert' : null, at: s0().raid?.find(u => !u.dead) }),
    progress: s => `Invasores derrotados: ${s.raid.filter(u => u.dead).length}/${s.raid.length}`, done: s => s.raid.every(u => u.dead),
    skip: s => s.raid.forEach(u => { if (!u.dead) kill(u); }), ok: 'Base defendida! O aviso vermelho sempre diz onde foi o ataque.' },
  { n: 9, title: 'Explore e ache a base vermelha', text: () => `O preto é o que você nunca viu. Mande ${scout() ? 'o Explorador' : 'um soldado'} para baixo, rumo ao canto escuro.`,
    hint: () => t(`Selecione ${scout() ? 'o Explorador (cavaleiro leve)' : 'um soldado'} e clique direito longe. Clicar no minimapa (canto) leva a câmera.`, `Toque ${scout() ? 'no Explorador' : 'num soldado'} e depois longe, embaixo. Tocar no minimapa leva a câmera até lá.`),
    focus: () => scout() || army()[0], hi: () => ({ el: '#minimap', at: scout() || army()[0] }),
    done: () => { const c = camp(); return !c || seenLot(c); },
    skip: () => { const c = camp(); if (c) reveal(c.x + 2, c.y + 2, 7); }, ok: 'Achou! Escurecido = já visto, mas sem ninguém olhando agora.' },
  { n: 10, title: 'Derrube a base vermelha', text: () => 'Ataque movendo até a base inimiga: o exército derruba o guarda no caminho. Precisa de mais gente? Treine no Quartel.',
    hint: () => t('Exército → Q → clique na base vermelha (ou clique direito nela).', 'Exército → ⚔ Atacar → toque na base vermelha.'),
    enter: () => ensure({ food: 240, wood: 80 }), tick: () => { if (!army().length) ensure({ food: 120, wood: 40 }); },   // perdeu o exército: dá para treinar de novo
    focus: () => camp(), hi: () => ({ el: !selected(isFighter).length ? '#btnArmy' : null, at: camp() }),
    progress: () => { const c = camp(); return c ? `Base inimiga: ${Math.ceil(c.hp / c.maxHp * 100)}%` : ''; },
    done: () => !camp(), skip: () => { const c = camp(); if (c) kill(c); }, ok: '' },
];
// Construir: aldeão → aba → botão → lugar
function buildHi(type, spot, tab = 'eco') {
  if (site(type)) return { at: site(type) };
  if (wantsBuild(type)) return { at: spot || null };
  if (!selected(e => e.type === 'villager').length) return { at: near(villagers(), center()) };
  const onTab = (G.buildTab || 'eco') === tab;
  return { el: onTab ? `[data-action="build:${type}"]` : `[data-tab="${tab}"]` };
}

// Casas reveladas (pular o passo de explorar)
function reveal(cx, cy, r) {
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (inBounds(x, y)) G.fog.seen[tileIndex(x, y)] = 1;
  G.fog.dirty = true;
}

// Incursão roteirizada: 2 lanceiros fracos (30 de vida) pelo caminho que vem da base
// vermelha, a ~12 casas da sua (nascer no meio da mata os deixava presos)
function raid() {
  const c = center(), k = keep(), from = camp() || { x: 37, y: 37, size: 4 };
  const path = (k && findPath(from.x - 1, from.y - 1, k)) || [];
  const spots = path.filter(([x, y]) => Math.abs(Math.hypot(x - c.x, y - c.y) - 12) < 1.5);
  const list = [];
  for (let i = 0; i < 2; i++) {
    const [x, y] = spots[i] || spots[0] || [c.x + 10, c.y + 10];
    const u = addUnit('soldier', x + 0.5, y + 0.5, 1);
    u.hp = u.maxHp = 30; u.raider = true; u.tutRaid = true;
    list.push(u);
  }
  moveUnits(list, Math.floor(c.x + 2), Math.floor(c.y + 2));
  list.forEach(u => { if (u.goal) u.amove = u.goal; });
  return list;
}

// ---------- montagem da partida ----------
// Chamado pelo main.js depois de gerar o mapa TUTORIAL_MAP
export function setupTutorial() {
  G.tutorial = { i: 0, s: {}, idle: 0, okUntil: 0, okText: '', prog: '' };
  // Vermelho: sem aldeões nem Explorador; Base com 15% da vida (120) e 1 guarda fraco.
  // A Base dele não atira (sem IA, ninguém atualiza o que o Vermelho vê).
  for (const u of G.units.filter(u => u.team === 1)) kill(u);
  const c = camp();
  c.hp = c.maxHp * 0.15;
  const [x, y] = spawnTileNear(c), g = addUnit('soldier', x + 0.5, y + 0.5, 1);
  g.hp = g.maxHp = 20;
  enter();
}
const s0 = () => G.tutorial.s;
function enter() {
  const T = G.tutorial;
  T.s = {}; T.idle = 0; T.hinted = false; T.prog = '';
  const step = STEPS[T.i];
  if (step && step.enter) step.enter(T.s);
}
function advance() {
  const T = G.tutorial;
  T.i++;
  if (T.i < STEPS.length) enter();
}

// Lógica: chamada pelo laço do jogo no lugar da IA
export function updateTutorial(dt) {
  const T = G.tutorial;
  // invasores roteirizados: sempre atrás de alguma coisa sua
  if ((T.raidTimer = (T.raidTimer || 0) - dt) <= 0) {
    T.raidTimer = 1;
    for (const u of G.units) if (u.tutRaid && u.state !== 'attack' && !u.amove) {
      const foe = near(G.units.filter(o => o.team === 0).concat(G.buildings.filter(b => b.team === 0 && !b.wall && !b.gate)), u);
      if (foe) { u.raider = true; u.state = 'attack'; u.target = foe; u.path = null; }
    }
  }
  const step = STEPS[T.i];
  if (!step) return;
  if (step.tick) step.tick(T.s);
  if (T.okUntil) { if (G.time >= T.okUntil) { T.okUntil = 0; advance(); } return; }
  const prog = step.progress ? step.progress(T.s) : '';
  if (prog !== T.prog) { T.prog = prog; T.idle = 0; }
  T.idle += dt;
  if (!T.hinted && T.idle > HINT_AFTER) {
    T.hinted = true;
    const f = step.focus && step.focus();
    if (f) centerOn(f.size ? f.x + f.size / 2 : f.x, f.size ? f.y + f.size / 2 : f.y);
  }
  if (step.done(T.s)) {
    if (!step.ok) { advance(); return; }   // último passo: a tela de vitória assume
    sfx('click');
    T.okText = step.ok; T.okUntil = G.time + OK_SECONDS;
  }
}

// Pular passo: faz o resultado do passo acontecer, para os próximos funcionarem
export function skipStep() {
  const T = G && G.tutorial, step = T && STEPS[T.i];
  if (!step) return;
  if (T.okUntil) { T.okUntil = 0; advance(); return; }
  if (step.skip) step.skip(T.s);
  advance();
}

// ---------- painel e destaque (a cada quadro) ----------
let quitArmed = 0, lastHtml = '', onQuit = () => {};
export function initTutorialUI(quit) {
  onQuit = quit;
  const view = $('view');
  const panel = document.createElement('div');
  panel.id = 'tutPanel'; panel.hidden = true;
  panel.innerHTML = `<div class="tp-head"><span class="tp-n"></span><button id="tutSkip">Pular passo</button><button id="tutQuit">Sair</button></div><div class="tp-body"></div>`;
  const ring = document.createElement('div');
  ring.id = 'tutRing'; ring.hidden = true;
  const arrow = document.createElement('div');   // alvo fora da tela: seta na borda apontando para ele
  arrow.id = 'tutArrow'; arrow.hidden = true;
  view.append(ring, arrow, panel);
  $('tutSkip').onclick = () => { sfx('click'); skipStep(); };
  $('tutQuit').onclick = () => {
    if (performance.now() > quitArmed) { quitArmed = performance.now() + 3000; $('tutQuit').textContent = 'Sair? Toque de novo'; return; }
    quitArmed = 0; onQuit();
  };
}

export function tickTutorialUI() {
  const panel = $('tutPanel'), ring = $('tutRing'), arrow = $('tutArrow');
  if (!panel) return;
  const T = G && G.tutorial, on = !!T && app.running && !app.paused && !G.over && !G.title;   // pausa: some tudo (nada por cima do menu)
  document.querySelectorAll('.tut-hi').forEach(el => el.classList.remove('tut-hi'));
  $('app').classList.toggle('tutorial', on);
  panel.hidden = !on;
  arrow.hidden = true;
  if (!on) { ring.hidden = true; return; }
  if (quitArmed && performance.now() > quitArmed) { quitArmed = 0; $('tutQuit').textContent = 'Sair'; }
  const step = STEPS[T.i];
  if (!step) { ring.hidden = true; return; }
  const html = T.okUntil ? `<b class="tp-ok">✓ ${T.okText}</b>`
    : `<b>${step.title}</b><p>${step.text()}</p>${T.prog ? `<p class="tp-prog">${T.prog}</p>` : ''}${T.hinted ? `<p class="tp-hint">${step.hint()}</p>` : ''}`;
  if (html !== lastHtml) {
    lastHtml = html;
    panel.querySelector('.tp-body').innerHTML = html;
    panel.querySelector('.tp-n').textContent = `Tutorial ${step.n}/10`;
  }
  // destaque: botão (classe) e/ou círculo no mapa
  const hi = T.okUntil ? {} : (step.hi ? step.hi(T.s) : {}) || {};
  if (hi.el) document.querySelectorAll(hi.el).forEach(el => { if (el.offsetParent) el.classList.add('tut-hi'); });
  const e = hi.at;
  if (!e || e.dead) { ring.hidden = true; return; }
  const size = e.size || 1, [sx, sy] = worldToScreen(e.kind === 'u' ? e.x : e.x + size / 2, e.kind === 'u' ? e.y : e.y + size / 2);
  const r = Math.max(18, size * 34 * cam.zoom), cy = sy - (e.kind === 'u' ? 10 * cam.zoom : 0);
  // O anel fica sempre no alvo (anda com a câmera); fora da tela, uma seta na borda mostra a direção
  if (sx >= 0 && sx <= view.w && cy >= 0 && cy <= view.h) {
    ring.hidden = false;
    ring.style.cssText = `left:${sx - r}px;top:${cy - r}px;width:${2 * r}px;height:${2 * r}px`;
    return;
  }
  ring.hidden = true;
  const m = 30, ax = Math.max(m, Math.min(view.w - m, sx)), ay = Math.max(m, Math.min(view.h - m, cy));
  arrow.hidden = false;
  arrow.style.cssText = `left:${ax - 18}px;top:${ay - 18}px;transform:rotate(${Math.atan2(cy - ay, sx - ax)}rad)`;
}

// O que a pessoa aprendeu (tela final)
export const TUTORIAL_SUMMARY = ['Mover a câmera e selecionar (um ou vários)', 'Mandar coletar comida e madeira', 'Treinar aldeões e a fila da Base',
  'População cheia → Casa', 'Construir (e cancelar obra)', 'Avançar de era', 'Quartel, soldados e atacar movendo', 'Defender um ataque',
  'Explorar a névoa e usar o minimapa', 'Derrubar a base inimiga'];
