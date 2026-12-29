// =====================================================================
// MINI TUTORIAIS NA PARTIDA
// Avisos curtos, não modais, que aparecem na 1ª vez que cada situação
// acontece (uma vez na vida: prefs.tutorial.hints, id → versão vista).
// Um de cada vez, com respiro entre eles; se a situação passou, a dica
// não aparece atrasada. Não valem no Debug IAs, no Debug vitrine nem
// no modo Tutorial. Quem fez o tutorial principal já nasce com `taught`
// marcado como visto. Desligar: prefs.tutorial.hintsOn (Opções).
// =====================================================================
import { egy } from './civ-texto.js';
import { civHas } from './civ.js';
import { G, app, prefs } from './state.js';
import { AGES, MAX_POP, DEF, TECH_QUEUE_MAX } from './config.js';
import { popUsed, popCap } from './buildings.js';
import { canSee } from './fog.js';
import { tameOf, tamingOn, penOn } from './domesticar.js';
import { isBeast } from './feras.js';
const canSeeAnimal = a => canSee(a);

const SHOW = 10;        // s na tela
const GAP = 6;          // s de respiro entre uma e outra
const START = 4;        // s de partida antes da 1ª
const touch = () => typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches;
const mine = () => G.buildings.filter(b => b.team === 0 && !b.dead);

// v = versão do texto (subir faz a dica voltar a aparecer para quem já viu); taught = o tutorial principal ensina;
// prio: menor = passa na frente; valid: a situação ainda vale (senão a dica some da fila sem aparecer)
const base = { v: 1, taught: false, prio: 3, valid: () => true };
const HINTS = {
  attack: { ...base, v: 2, prio: 0, taught: true, valid: () => G.alertAt && !G.alertAt.watch && G.time - G.alertAt.time < 10,
    text: () => 'Você está sendo atacado! O botão vermelho "⚔ Ir até o ataque" (no alto) leva a câmera até lá; selecione o Exército e mande atacar. O botão Recuar (sino) esconde todos os aldeões; toque de novo quando o perigo passar.' },
  short: { ...base, prio: 1, text: () => 'Falta recurso. Ponha mais aldeões coletando o que falta (veja os números no alto da tela).' },
  noresource: { ...base, prio: 1, text: () => 'Aldeões parados porque o recurso acabou. Mande-os para outro (frutas, árvores ou jazida) ou construa Fazendas: comida sem fim.' },
  popfull: { ...base, prio: 1, taught: true, valid: () => popUsed() >= popCap() && popCap() < MAX_POP,
    text: () => 'População cheia: a Base não treina mais ninguém. Construa uma Casa (+5) pelo botão "Pop. cheia" no alto.' },
  damaged: { ...base, prio: 2, valid: () => mine().some(b => b.progress >= 1 && b.hp < b.maxHp * 0.75),
    text: () => 'Prédio danificado: selecione-o e use Consertar. Os aldeões consertam gastando madeira.' },
  watch: { ...base, text: () => 'Torre de vigia pronta: não atira, mas enxerga longe e dá o alerta vermelho quando um grupo de inimigos chega perto. Funciona melhor longe da Base, no caminho do inimigo. Selecione-a para pesquisar Atalaia, Sino e Luneta.' },
  outpost: { ...base, prio: 4, valid: () => G.age[0] >= 2 && !mine().some(b => b.type === 'outpost'),
    text: () => 'Aldeão andando muito para entregar? Construa um Posto avançado perto do recurso (Era II, aba Economia): recebe tudo e treina Aldeão ali mesmo. Fica a 16+ casas da sua Base.' },
  library: { ...base, prio: 4, valid: () => G.age[0] >= 3 && !mine().some(b => b.type === 'library'),
    text: () => 'Fila de pesquisas cheia? A Biblioteca (Era III, aba Economia) deixa pesquisas e avanço de era mais rápidos com Copistas, e melhora as trocas do Mercado.' },
  monument: { ...base, prio: 4, valid: () => G.age[0] >= 5 && !mine().some(b => DEF[b.type].group === 'monument'),
    text: () => 'Era V: dá para erguer um Monumento (aba Economia): Abundância, Guerra ou Saber. Só 1 por jogador, custa 1000 de cada recurso e dá bônus fortes e 3 melhorias. O inimigo vê no minimapa qual você está fazendo e vai atacá-lo.' },
  barracks: { ...base, text: () => 'Quartel pronto: treine Lanceiro (bom contra cavalo) e, na Era III, Espadachim (caça atiradores). Arqueiros saem do Campo de arqueiros.' },
  archery: { ...base, text: () => 'Campo de arqueiros pronto: treina Arqueiro e Escaramuçador (barato, só bom contra quem atira; e Besteiro na Era III, forte contra cavalaria). Arqueiro agora sai daqui, não do Quartel.' },
  healer: { ...base, text: () => touch() ? 'Monge: selecione-o e toque numa tropa ferida para curar. Ele não luta: deixe atrás do exército.'
    : 'Monge: selecione-o e clique direito numa tropa ferida para curar. Ele não luta: deixe atrás do exército.' },
  priest: { ...base, text: () => `Sacerdote: converte sozinho quem chega perto, atrás do seu exército; a tropa fere o alvo até a metade da vida e para. Selecione-o para escolher a classe (cavalaria, arqueiros...) ou ${touch() ? 'toque' : 'clique direito'} num inimigo para mandar converter aquele.` },
  stance: { ...base, prio: 3, valid: () => G.units.filter(u => u.team === 0 && u.type !== 'villager' && !DEF[u.type].support && !DEF[u.type].siege && u.type !== 'scout').length >= 3,
    text: () => `Postura do exército: ${touch() ? 'selecione as tropas e use o botão Postura' : 'selecione as tropas e aperte V'}. Defensiva reage e volta ao posto; Agressiva persegue; Manter não sai do lugar; Sem ataque não luta sozinha. Tropa andando fica alerta e luta o que chegar perto.` },
  dock: { ...base, valid: () => mine().some(b => b.type === 'dock' && b.progress >= 1),
    text: () => 'Doca pronta: o Barco de pesca traz comida sozinho e a Galé protege os barcos. Navio ferido se conserta de graça parado ao lado dela. Na Era III ela treina o Transporte, que leva tropa pela água.' },
  transport: { ...base, prio: 2, valid: () => G.units.some(u => u.team === 0 && u.type === 'transport'),
    text: () => `Transporte: para embarcar, selecione a tropa e ${touch() ? 'toque' : 'clique com o botão direito'} nele. Para descer, selecione o Transporte e ${touch() ? 'toque' : 'clique com o botão direito'} em terra. Ele não luta, e se afundar todos a bordo morrem: mande Galés junto.` },
  hunt: { ...base, prio: 3, text: () => touch() ? 'Caça à vista: selecione aldeões e toque no bicho para caçar. Eles trazem a carne sozinhos; um Depósito perto rende mais. No botão Profissão, escolha Caçador e ele caça sozinho.'
    : 'Caça à vista: selecione aldeões e clique com o botão direito no bicho. Eles trazem a carne sozinhos; um Depósito perto rende mais. No botão Profissão, escolha Caçador e ele caça sozinho.' },
  flock: { ...base, prio: 3, valid: () => penOn('fold') && !mine().some(b => b.type === 'fold'), text: () => 'Ovelhas ou cabras à vista: mande só aldeões nelas para domesticar (rápido e barato). Construa um Aprisco (Era II, aba Economia) e leve-as para dentro: rendem comida sem ocupar aldeão e, com 2, procriam.' },
  tame: { ...base, prio: 3, valid: () => tamingOn(), text: () => `Animal domesticável à vista (elefante, camelo ou búfalo). ${touch() ? 'Toque nele e use Domesticar' : 'Clique nele e use Domesticar, ou selecione um aldeão e clique com o botão direito nele'}. Tropa ou luta por perto o assusta: mande só o aldeão e proteja de longe. Cada rodada gasta comida. Depois leve-o ao Cercado (Era III, aba Militar), que treina uma unidade com ele.` },
  beast: { ...base, prio: 3, valid: () => penOn('beasthouse') && !mine().some(b => b.type === 'beasthouse'), text: () => `Era IV: ${G.civ?.[0] === 'egypt' ? 'urso, leão e leopardo' : 'urso, leão, tigre e pantera'} podem ser domados. Construa a Casa das Feras (aba Militar), mande um aldeão domar a fera: ele deixa isca perto e recua, e ela vem comer. Leve comida e não ponha tropa por perto, que espanta. No máximo 2 de cada.` },
  wild: { ...base, prio: 0, text: () => `Bicho agressivo: ataca primeiro quem chega perto e não entra perto dos seus prédios. Lobo, leão, tigre e ${G.civ?.[0] === 'egypt' ? 'leopardo' : 'pantera'} são mais rápidos que aldeão, e os dois últimos ficam escondidos no mato: ouviu o rugido, afaste os aldeões. O crocodilo só ataca na beira de rio e de lago grande. Fuja para perto da Base ou da Torre, ou enfrente com tropa.` },
  relic: { ...base, prio: 2, valid: () => !!G.relics, text: () => 'Baú guardado: vença os guardiões e um Monge ou soldado pode abri-lo. Pode ter uma relíquia (bônus para o jogo todo) ou só ouro e comida. Na Era III, a Capela treina o Monge, que carrega a relíquia, e o Templário, que escolta: selecione o Monge e use Coletar relíquia.' },
  wall: { ...base, text: () => 'Muralha: o Portão vai em cima de uma peça de muralha, e só as suas tropas passam por ele. Sem portão, nem você passa.' },
  fog: { ...base, taught: true, text: () => 'Névoa de guerra: você só vê onde suas unidades enxergam. O preto é inexplorado: mande o Explorador (ou um soldado) revelar o mapa.' },
  warden: { ...base, prio: 2, valid: () => G.units.some(u => u.type === 'warden' && u.team === 0 && !u.wardOf), text: () => 'Guarda pronto: selecione um ou mais aldeões e use o botão Escolta. Ele protege todos os aldeões que trabalham por perto; longe deles, luta mal.' },
  explore: { ...base, prio: 4, valid: () => G.units.some(u => u.team === 0 && u.type === 'scout' && !u.explore),
    text: () => `Seu Explorador pode explorar sozinho: selecione-o e use o botão Explorar${touch() ? '' : ' (X)'}. Ele evita o inimigo e volta à Base se for atacado.` },
  autosave: { ...base, prio: 5, text: () => 'A partida é salva sozinha: dá para fechar e continuar depois pelo botão Continuar do menu inicial.' },
};
// Uma dica por era (a Era II o tutorial já mostrou)
AGES.forEach((a, i) => { if (i > 0) HINTS['age' + (i + 1)] = { ...base, prio: 2, taught: i === 1,
  text: () => `${a.name}: liberou ${a.unlocks}.` }; });

// ---------- estado da partida ----------
let queue, current, wait, lastAge, el;   // fila, dica na tela, respiro, era vista, elemento
export function resetHints() {
  queue = []; current = null; wait = START; lastAge = G && G.age ? G.age[0] : 1;
  if (prefs.tutorial.main === 'done' && !prefs.tutorial.taughtMarked) markTaught();   // fez o tutorial antes dos mini tutoriais existirem
  if (el) el.hidden = true;
}
// Dicas que o tutorial principal ensina: marcadas como vistas (ver de novo as devolve)
export function markTaught() {
  const p = prefs.tutorial;
  for (const [id, h] of Object.entries(HINTS)) if (h.taught) p.hints[id] = h.v;
  p.taughtMarked = true; prefs.tutorial = p;
}
const active = () => !!G && app.running && !G.over && !G.spectate && !G.showcase && !G.tutorial && !G.title && !G.egypt;
const seen = id => (prefs.tutorial.hints[id] || 0) >= HINTS[id].v;

// Pede uma dica (a mesma só entra uma vez na fila e uma vez na vida)
export function hint(id, text) {
  if (!active() || !HINTS[id] || !prefs.tutorial.hintsOn || seen(id) || current?.id === id || queue.some(q => q.id === id)) return;
  queue.push({ id, text });
  queue.sort((a, b) => HINTS[a.id].prio - HINTS[b.id].prio);
}

export function initHints() {
  el = document.createElement('div');
  el.id = 'hint'; el.hidden = true;
  el.innerHTML = '<span class="ht"></span><button class="hx" aria-label="Fechar">×</button>';
  document.getElementById('view').insertBefore(el, document.getElementById('overlay'));   // por baixo da pausa e dos menus
  el.onclick = () => close();   // tocar no próprio aviso (ou no ×) fecha
}
function close() {
  if (!current) return;
  const p = prefs.tutorial; p.hints[current.id] = HINTS[current.id].v; prefs.tutorial = p;   // visto, mesmo se fechou cedo
  current = null; el.hidden = true; wait = GAP;
}

// Situações que não têm um lugar único no código: conferidas a cada meio segundo
let poll = 0;
function look() {
  const age = G.age[0];
  if (age > lastAge) { hint('age' + age); }
  lastAge = age;
  if (popUsed() >= popCap() && popCap() < MAX_POP) hint('popfull');
  if (G.alertAt && !G.alertAt.watch && G.time - G.alertAt.time < 10) hint('attack');
  if (G.fog && G.fog.on) hint('fog');
  if (G.fauna && G.time > 20) {   // bicho pacífico à vista e perto de um aldeão seu (sem névoa, "à vista" é "perto")
    const vs = G.units.filter(u => u.team === 0 && u.type === 'villager');
    if (G.fauna.some(a => DEF[a.type].cat === 'peaceful' && canSeeAnimal(a) && vs.some(u => Math.hypot(a.x - u.x, a.y - u.y) < 12))) hint('hunt');
  }
  if (civHas('corral') && (G.fauna || []).some(a => tameOf(a) && !DEF[a.type].flock && !isBeast(a) && age >= tameOf(a).age && canSeeAnimal(a))) hint('tame');
  if (age >= 2 && (G.fauna || []).some(a => DEF[a.type].flock && canSeeAnimal(a))) hint('flock');
  if (age >= 4 && civHas('beasthouse') && penOn('beasthouse')) hint('beast');
  if (G.res.food < 25 && G.time > 60) hint('short', 'Comida acabando: aldeões e tropas gastam comida. Ponha mais aldeões nas frutas ou construa Fazendas.');
  const b = mine();
  if (b.some(x => x.type === 'barracks' && x.progress >= 1)) hint('barracks');
  if (b.some(x => x.type === 'archery' && x.progress >= 1)) hint('archery');
  if (b.some(x => x.type === 'watch' && x.progress >= 1)) hint('watch');
  if (b.some(x => x.type === 'dock' && x.progress >= 1)) hint('dock');
  if (G.units.some(u => u.team === 0 && u.type === 'transport')) hint('transport');
  if (age >= 2 && G.time > 120) {   // aldeão carregado a mais de 18 casas de qualquer ponto de entrega
    const drops = b.filter(x => x.progress >= 1 && DEF[x.type].drop);
    if (G.units.some(u => u.team === 0 && u.type === 'villager' && u.carry > 0 && u.phase === 'drop' && drops.every(d => Math.hypot(d.x + d.size / 2 - u.x, d.y + d.size / 2 - u.y) > 18))) hint('outpost');
  }
  if (age >= 3 && b.some(x => x.progress >= 1 && ((x.techQ || []).length + (x.research || x.cityResearch ? 1 : 0)) >= TECH_QUEUE_MAX)) hint('library');
  if (age >= 5) hint('monument');
  if (b.some(x => x.wall || x.gate)) hint('wall');
  if (G.units.filter(u => u.team === 0 && u.type !== 'villager' && !DEF[u.type].support && !DEF[u.type].siege && u.type !== 'scout').length >= 3) hint('stance');
  if (b.some(x => x.progress >= 1 && x.hp < x.maxHp * 0.75)) hint('damaged');
  if (G.units.some(u => u.team === 0 && u.type === 'healer')) hint('healer');
  if (G.units.some(u => u.team === 0 && u.type === 'warden')) hint('warden');
  if (G.units.some(u => u.team === 0 && u.type === 'priest')) hint('priest');
  if (G.time > 45) hint('autosave');
}

// A cada quadro com a partida andando (main.js)
export function tickHints(dt) {
  if (!el) return;
  if (!active()) { if (current || !el.hidden) { current = null; el.hidden = true; } return; }
  if (current) {
    if (!HINTS[current.id].valid()) { current = null; el.hidden = true; wait = GAP; }   // a situação passou: some sem marcar
    else if ((current.left -= dt) <= 0) close();
    return;
  }
  if ((poll -= dt) <= 0) { poll = 0.5; look(); }
  if ((wait -= dt) > 0 || G.time < START) return;
  while (queue.length) {
    const q = queue.shift(), h = HINTS[q.id];
    if (seen(q.id) || !h.valid()) continue;   // situação já passou: não aparece atrasada
    current = { id: q.id, left: SHOW };
    el.querySelector('.ht').textContent = egy(q.text || h.text());
    el.hidden = false;
    return;
  }
}

// ---------- Opções ----------
export const hintsHtml = () => `<label class="opts"><input type="checkbox" id="optHints" ${prefs.tutorial.hintsOn ? 'checked' : ''}><span>Mini tutoriais na partida (avisos curtos na primeira vez de cada situação)</span></label>
  <button class="wide" id="hintsAgain">Ver os mini tutoriais de novo</button>`;
export function setupHintsOptions(root, sfx) {
  const on = root.querySelector('#optHints');
  if (on) on.onchange = () => { const p = prefs.tutorial; p.hintsOn = on.checked; prefs.tutorial = p; if (!on.checked) { queue = []; if (current) { current = null; el.hidden = true; } } };
  const again = root.querySelector('#hintsAgain');
  if (again) again.onclick = () => { sfx('click'); const p = prefs.tutorial; p.hints = {}; p.taughtMarked = true; prefs.tutorial = p; again.textContent = 'Pronto: voltam a aparecer'; };   // só limpa os vistos; main (tutorial) fica
}
