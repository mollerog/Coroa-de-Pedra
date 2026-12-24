// =====================================================================
// Madeira e pergaminho da interface: duas texturas desenhadas uma vez, ao
// abrir o jogo, e entregues ao css/skin.css como variáveis. Regra do visual:
// madeira = o que se aperta (barras, botões), pergaminho = o que se lê
// (menus, dicas, avisos).
// =====================================================================
import { ICONS, buildIcons } from './icons.js';

const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Desenha `fn` repetido nas bordas, para a textura emendar consigo mesma
function tile(w, h, base, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (const x of [-w, 0, w]) for (const y of [-h, 0, h]) { g.save(); g.translate(x, y); fn(g, w, h); g.restore(); }
  return `url(${c.toDataURL()})`;
}

// Veio deitado: linhas longas que ondulam pouco e desviam de um ou outro nó
function wood(base, dark, light) {
  return tile(384, 192, base, (g, w, h) => {
    const r = rnd(77), knots = [[90, 52, 15], [282, 134, 20]];
    for (let i = 0; i < 84; i++) {
      const y = r() * h, a = 1 + r() * 2.4, f = r() * 6.28, k = 1 + (r() * 2 | 0);
      g.strokeStyle = r() < 0.62 ? dark : light; g.globalAlpha = 0.12 + r() * 0.26; g.lineWidth = 0.6 + r() * 2.2; g.beginPath();
      for (let x = 0; x <= w; x += 8) {
        let v = y + Math.sin(x / w * 6.283 * k + f) * a;
        for (const [kx, ky, kr] of knots) { const d = (x - kx) / (kr * 2.4), s = v - ky; v += Math.sign(s || 1) * kr * 0.62 * Math.exp(-d * d) * Math.exp(-Math.abs(s) / (kr * 1.6)); }
        g.lineTo(x, v);
      }
      g.stroke();
    }
    for (const [x, y, k] of knots) { g.globalAlpha = 0.3; g.strokeStyle = dark; g.lineWidth = 1.4; for (const s of [0.24, 0.42]) { g.beginPath(); g.ellipse(x, y, k * s * 1.7, k * s, 0, 0, 6.29); g.stroke(); } }
  });
}

const paper = () => tile(256, 256, '#ead8ae', (g, w, h) => {
  const r = rnd(31);
  for (let i = 0; i < 26; i++) {   // manchas largas e fracas
    const x = r() * w, y = r() * h, s = 26 + r() * 50, m = g.createRadialGradient(x, y, 0, x, y, s), c = r() < 0.5 ? '184,140,78' : '255,246,218';
    m.addColorStop(0, `rgba(${c},.17)`); m.addColorStop(1, `rgba(${c},0)`); g.fillStyle = m; g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  for (let i = 0; i < 240; i++) {   // fibras
    const x = r() * w, y = r() * h, a = r() * 6.28, l = 3 + r() * 9;
    g.strokeStyle = r() < 0.5 ? '#a8824c' : '#fff8e2'; g.globalAlpha = 0.1 + r() * 0.16; g.lineWidth = 0.7;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.6) * l * 1.6, y + Math.sin(a + 0.6) * l * 1.6); g.stroke();
  }
});

export function buildSkin() {
  const s = document.documentElement.style;
  s.setProperty('--wood', wood('#6a4527', '#2c180b', '#a87643'));
  s.setProperty('--wood-dark', wood('#38241a', '#170c06', '#5e4029'));
  s.setProperty('--paper', paper());
  s.setProperty('--hint-icon', `url(${ICONS.hint})`);
}

// Debug vitrine, seção Telas e botões: a interface inteira como era até a v0.115.0
export let oldSkin = false;
export function setOldSkin(on) {
  if (on === oldSkin) return false;
  oldSkin = on;
  document.getElementById('skin').disabled = on;
  buildIcons(on);
  return true;
}
