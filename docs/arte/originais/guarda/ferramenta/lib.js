import { setContext, canvas, style } from '/js/render/draw.js';
import { cam, G } from '/js/state.js';
import { worldToScreen } from '/js/camera.js';
export { cam, G, worldToScreen, style };
export const GRASS='#5f8a3a', BAR='#1f2822';
// cells: linhas de {t, s, draw(cx, cy, c)} ; w,h da célula
export function sheet(title, rows, W, { bg = GRASS } = {}) {
  const c = document.createElement('canvas'); const H = 54 + rows.reduce((a, r) => a + r.h, 0); c.width = W; c.height = H; const x = c.getContext('2d');
  window.game.app.paused = true; setContext(x); style.cache = false;
  x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = BAR; x.fillRect(0, 0, W, 54); x.fillStyle = '#f3ead2'; x.font = '700 26px sans-serif'; x.textBaseline = 'middle'; x.fillText(title, 18, 28);
  let y = 54; rows.forEach((r, i) => { const w = W / r.cells.length; if (i % 2) { x.fillStyle = 'rgba(0,0,0,.07)'; x.fillRect(0, y, W, r.h); }
    r.cells.forEach((k, j) => { const cx = w * (j + .5); x.save(); k.draw && k.draw(cx, y + r.h - (r.base ?? 60), x); x.restore();
      x.textAlign = 'center'; const put = (t, yy, f, col) => { x.font = f; x.lineWidth = 4; x.strokeStyle = 'rgba(20,28,18,.85)'; x.lineJoin = 'round'; x.strokeText(t, cx, yy); x.fillStyle = col; x.fillText(t, cx, yy); };
      k.t && put(k.t, y + r.h - 34, '700 21px sans-serif', '#fff3d0'); k.s && put(k.s, y + r.h - 12, '16px sans-serif', '#e6ecd8'); x.textAlign = 'left'; });
    y += r.h; });
  setContext(canvas.getContext('2d')); style.cache = true; return c.toDataURL('image/png');
}
// centra um ponto do mundo em (cx,cy)
export function lookAt(wx, wy, cx, cy, zoom) { cam.zoom = zoom; const [a, b] = worldToScreen(wx, wy); cam.x -= 0; const s0 = worldToScreen(wx, wy); cam.x += (s0[0] - cx) / zoom; cam.y += (s0[1] - cy) / zoom; const s1 = worldToScreen(wx, wy); if (Math.hypot(s1[0]-cx, s1[1]-cy) > 1) throw new Error('cam ' + s1 + ' ' + [cx, cy]); }
