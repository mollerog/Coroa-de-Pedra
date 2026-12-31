import { G, cam } from '/js/state.js';
import { setContext, style } from '/js/render/draw.js';
import { worldToScreen } from '/js/camera.js';
import { drawBuilding } from '/js/render/buildings.js';
import { TEAM_COLORS } from '/js/config.js';
import { base3 } from '/amostra/base3.js';
export function prancha() {
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.title = false; G.egypt = null; G.cityTech = [{}, {}]; style.cache = false;
  const cv = document.createElement('canvas'); cv.width = 1800; cv.height = 1100;
  const c = cv.getContext('2d'); setContext(c); c.fillStyle = '#6f9444'; c.fillRect(0, 0, cv.width, cv.height);
  const label = (t, x, y, s = 20) => { c.font = `600 ${s}px sans-serif`; c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(t, x + 1, y + 1); c.fillStyle = '#fff'; c.fillText(t, x, y); };
  const draw = (sx, sy, era) => { cam.zoom = 1.9; G.age = [era, era, era]; const b = { x: 40, y: 40, size: 4 }, p = worldToScreen(42, 42); c.save(); c.translate(sx - p[0], sy - p[1]); style.seed = 11 + era; base3(b, era); c.restore(); };
  label('Base: braços em L + prédio redondo (com detalhes, time azul)', 900, 40, 24);
  [1, 2, 3].forEach((e, i) => { draw(300 + i * 600, 360, e); label('Era ' + ['I', 'II', 'III'][i], 300 + i * 600, 535); });
  [4, 5].forEach((e, i) => { draw(600 + i * 600, 885, e); label('Era ' + ['IV', 'V'][i], 600 + i * 600, 1060); });
  return cv.toDataURL('image/png');
}
