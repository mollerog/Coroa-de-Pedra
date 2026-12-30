// Painel da missão na partida: objetivos e a fala da vez.
import { G, app } from '../state.js';
import { sfx } from '../audio.js';
import { missao, objetivos, proximaFala } from './motor.js';

const $ = id => document.getElementById(id);
let panel = null, last = '';

export function initPainel() {
  panel = document.createElement('div');
  panel.id = 'campPanel'; panel.hidden = true;
  panel.innerHTML = '<div id="campFala"></div><ul id="campObj"></ul>';
  panel.addEventListener('click', e => { if (e.target.id === 'campOk') { sfx('click'); proximaFala(); last = ''; } });
  $('view').append(panel);
}

export function tickPainel() {
  if (!panel) return;
  const on = !!(G && G.mission) && app.running && !app.paused && !G.over && !G.title;
  panel.hidden = !on;
  $('app').classList.toggle('campanha', on);
  if (!on) { last = ''; return; }
  const m = missao(), id = G.mission.falas[0], f = id && m.falas[id];
  const fala = f ? `<b>${f[0]}</b><p>${f[1]}</p><button id="campOk">Entendi</button>` : '';
  const obj = objetivos().map(([t, ok, sec]) => `<li class="${ok ? 'ok' : ''}${sec ? ' sec' : ''}">${ok ? '✓ ' : ''}${sec ? 'Opcional: ' : ''}${t}</li>`).join('');
  const html = fala + obj;
  if (html === last) return;   // não troca o botão debaixo do dedo
  last = html;
  $('campFala').innerHTML = fala;
  $('campObj').innerHTML = obj;
}
