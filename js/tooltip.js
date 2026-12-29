// Dica própria do jogo no lugar do title nativo do navegador.
// Qualquer elemento com title vira data-tip (o title sai, senão o navegador mostra a dele).
// Mouse: aparece ao passar (0,35 s). Toque: segurar 0,5 s; o toque seguinte àquele não aciona o botão.
import { egy } from './civ-texto.js';
const SHOW_DELAY = 350, HOLD = 500, MOVE_TOL = 10, TOUCH_SHOW = 2600;
let el, target = null, timer = 0, holdTimer = 0, hideTimer = 0, swallow = 0, down = null;

function adopt(node) {
  if (node.nodeType !== 1) return;
  if (node.hasAttribute('title')) { const t = node.getAttribute('title'); node.removeAttribute('title'); if (t) node.dataset.tip = t; else delete node.dataset.tip; }
  if (node.firstElementChild) for (const n of node.querySelectorAll('[title]')) adopt(n);
}

function tipOf(t) { return t && t.closest ? t.closest('[data-tip]') : null; }

function show(node, x, y) {
  target = node; clearTimeout(hideTimer);
  el.textContent = egy(node.dataset.tip);
  el.classList.add('on');
  const pad = 8, w = el.offsetWidth, h = el.offsetHeight, vw = innerWidth, vh = innerHeight;
  const r = node.getBoundingClientRect();
  // sobe do botão (painel fica embaixo); se não couber, desce
  let left = Math.min(Math.max(pad, (x ?? r.left + r.width / 2) - w / 2), vw - w - pad);
  let top = r.top - h - 8;
  if (top < pad) top = Math.min(r.bottom + 8, vh - h - pad);
  el.style.left = left + 'px'; el.style.top = Math.max(pad, top) + 'px';
}

function hide() {
  clearTimeout(timer); clearTimeout(holdTimer); clearTimeout(hideTimer);
  target = null; el.classList.remove('on');
}

export function initTooltips() {
  if (el) return;
  el = document.createElement('div');
  el.id = 'tip'; el.setAttribute('role', 'tooltip');
  document.body.appendChild(el);
  adopt(document.body);
  new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'attributes') adopt(m.target);
      else for (const n of m.addedNodes) adopt(n);
    }
    if (target && !target.isConnected) hide();
    else if (target && el.textContent !== egy(target.dataset.tip || '')) { if (target.dataset.tip) show(target); else hide(); }
  }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['title'] });

  document.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return;
    const n = tipOf(e.target);
    if (n === target) return;
    hide();
    if (n) timer = setTimeout(() => show(n, e.clientX), SHOW_DELAY);
  });
  document.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') {
      hide();
      const n = tipOf(e.target);
      down = n ? { x: e.clientX, y: e.clientY } : null;
      if (n) holdTimer = setTimeout(() => { swallow = Date.now() + 1500; show(n); hideTimer = setTimeout(hide, TOUCH_SHOW); }, HOLD);
    } else hide();   // clicar fecha a dica
  }, true);
  document.addEventListener('pointermove', e => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > MOVE_TOL) { clearTimeout(holdTimer); down = null; }
  }, true);
  const lift = () => { clearTimeout(holdTimer); down = null; };
  document.addEventListener('pointerup', lift, true);
  document.addEventListener('pointercancel', lift, true);
  // o toque longo que mostrou a dica não vira ordem
  document.addEventListener('click', e => { if (swallow > Date.now()) { swallow = 0; e.stopPropagation(); e.preventDefault(); } }, true);
  addEventListener('blur', hide);
}
