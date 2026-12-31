import { G, cam } from '/js/state.js';
import { setContext, style } from '/js/render/draw.js';
import { worldToScreen } from '/js/camera.js';
import { drawBuilding } from '/js/render/buildings.js';
import { TEAM_COLORS } from '/js/config.js';
import { fazenda } from '/amostra/fazmoi.js';
export function prancha() {
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.title = false; G.egypt = null; G.cityTech = [{}, {}]; style.cache = false;
  const cv = document.createElement('canvas'); cv.width = 1800; cv.height = 1010;
  const c = cv.getContext('2d'); setContext(c); c.fillStyle = '#6f9444'; c.fillRect(0, 0, cv.width, cv.height);
  const label = (t, x, y, s = 20) => { c.font = `600 ${s}px sans-serif`; c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(t, x + 1, y + 1); c.fillStyle = '#fff'; c.fillText(t, x, y); };
  const draw = (fn, sx, sy, era) => { cam.zoom = 3.4; G.age = [era, era, era]; const b = { x: 40, y: 40, size: 2 }, p = worldToScreen(41, 41); c.save(); c.translate(sx - p[0], sy - p[1]); style.seed = 11 + era; fn(b, era); c.restore(); };
  label('Fazenda: a mesma roça detalhada (time azul)', 900, 40, 24);
  [1, 2, 3].forEach((e, i) => { draw(fazenda, 300 + i * 600, 310, e); label('Era ' + ['I', 'II', 'III'][i], 300 + i * 600, 505); });
  [4, 5].forEach((e, i) => { draw(fazenda, 600 + i * 600, 790, e); label('Era ' + ['IV', 'V'][i], 600 + i * 600, 985); });
  return cv.toDataURL('image/png');
}
