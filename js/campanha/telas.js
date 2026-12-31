// Telas da campanha (só o HTML; os botões usam data-panel e data-start, já ligados em ui.js).
import { DIFFICULTY } from '../config.js';
import { savedInfo, CAMPAIGN_KEY } from '../save.js';
import { CAMPANHA, MISSOES } from './indice.js';
import { progresso } from './progresso.js';

const tempo = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const NIVEIS = ['easy', 'normal', 'hard'];

export function telaCampanha() {
  const p = progresso(), s = savedInfo(CAMPAIGN_KEY);
  const ids = CAMPANHA.capitulos.flatMap(c => c.missoes);
  const cartoes = ids.map((id, n) => {
    const m = MISSOES[id], v = p[id];
    if (n && !p[ids[n - 1]]) return `<button class="levelcard soon" disabled><span class="lvtext"><span class="lvname">${m.numero}. ${m.nome}<em class="lvtag">Vença a anterior</em></span></span></button>`;
    return `<button class="levelcard" data-panel="missao:${id}"><span class="lvtext"><span class="lvname">${m.numero}. ${m.nome}${v ? `<em class="lvtag">Vencida · ${DIFFICULTY[v.level].name}</em>` : ''}</span><span class="lvinfo">${m.lugar}</span></span><span class="lvgo" aria-hidden="true">›</span></button>`;
  }).join('') + CAMPANHA.embreve.map((nome, i) => `<button class="levelcard soon" disabled><span class="lvtext"><span class="lvname">${ids.length + i + 1}. ${nome}<em class="lvtag">Em breve</em></span></span></button>`).join('');
  return `<div class="menu-card"><h2>${CAMPANHA.nome}</h2>
    ${s ? `<button class="main wide" data-start="campanha:continuar">Continuar missão (${DIFFICULTY[s.level]?.name || ''} · ${tempo(s.time)})</button>` : ''}
    <div class="levelcards modes">${cartoes}</div>
    <button class="wide" data-panel="modes">Voltar</button></div>`;
}

export function telaMissao(id) {
  const m = MISSOES[id];
  return `<div class="menu-card"><h2>${m.numero}. ${m.nome}</h2>
    <p>${m.abertura}</p>
    <p class="dim">Escolha a dificuldade:</p>
    <div class="opts">${NIVEIS.map(l => `<button class="${l === 'normal' ? 'main' : ''}" data-start="campanha:${id}:${l}">${DIFFICULTY[l].name}</button>`).join('')}</div>
    ${savedInfo(CAMPAIGN_KEY) ? '<p class="warn"><small>Começar de novo apaga a missão salva. A partida comum salva não é afetada.</small></p>' : ''}
    <button class="wide" data-panel="campanha">Voltar</button></div>`;
}

export function telaFim(mission, level, won, time) {
  const m = MISSOES[mission];
  return `<h2 class="tutend">${won ? 'Missão cumprida' : 'Derrota'}</h2>
    <p>${won ? m.vitoria : m.derrota}</p>
    <p class="dim">${m.numero}. ${m.nome} · ${DIFFICULTY[level].name} · ${tempo(time)}</p>
    <button class="main wide" data-start="campanha:${mission}:${level}">${won ? 'Jogar de novo' : 'Tentar de novo'}</button>
    <button class="wide" data-panel="campanha">Missões</button>
    <button class="wide" id="toTitle">Menu inicial</button>`;
}
