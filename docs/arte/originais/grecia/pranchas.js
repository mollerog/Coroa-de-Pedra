import { G, cam } from '/js/state.js';
import { setContext, style, ctx as C } from '/js/render/draw.js';
import { worldToScreen } from '/js/camera.js';
import { drawBuildingCached } from '/js/render/buildings.js';
import { drawUnit } from '/js/render/sprites.js';
import { addBuilding, addUnit } from '/js/entities.js';
import { TEAM_COLORS, TEAM_COLORS_DARK } from '/js/config.js';
import { temple, hoplite } from '/amostra/grecia.js';

const X = 90, Y = 90;
export function prancha(nome) {
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.age = [3, 3, 3]; G.title = false; G.egypt = null;
  G.cityTech = [{}, {}]; style.cache = false;
  const cv = document.createElement('canvas'), W = 1580, H = nome === 'hoplita' ? 760 : nome === 'templo' ? 700 : 900; cv.width = W; cv.height = H;
  const c = cv.getContext('2d'); setContext(c);
  c.fillStyle = '#6f9444'; c.fillRect(0, 0, W, H);
  const label = (t, x, y, s = 17) => { c.font = `600 ${s}px sans-serif`; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(t, x + 1, y + 1); c.fillStyle = '#fff'; c.fillText(t, x, y); };
  const at = (wx, wy, sx, sy, fn) => { const p = worldToScreen(wx, wy); c.save(); c.translate(sx - p[0], sy - p[1]); fn(); c.restore(); };
  const grego = (sx, sy, z, team, flip) => { cam.zoom = z; at(X + 1.5, Y + 1.5, sx, sy, () => { style.seed = 7; style.flip = !!flip; if (flip) { const p = worldToScreen(X + 1.5, Y + 1.5); c.translate(p[0], 0); c.scale(-1, 1); c.translate(-p[0], 0); } temple({ x: X, y: Y, size: 3 }, TEAM_COLORS[team], TEAM_COLORS_DARK[team]); style.flip = false; }); };
  const predio = (tipo, sx, sy, z, team, era = 3, civ) => { cam.zoom = z; const b = addBuilding(tipo, X, Y, team, 1); b.era = era; G.buildings = [b]; const s = b.size; at(X + s / 2, Y + s / 2, sx, sy, () => drawBuildingCached(b)); G.buildings = []; };
  const hop = (sx, sy, z, team, pose, t, flip) => { c.save(); c.translate(sx, sy); c.scale(z, z); c.fillStyle = 'rgba(20,30,10,.3)'; c.beginPath(); c.ellipse(0, 0, 7, 3.2, 0, 0, 7); c.fill(); if (flip) c.scale(-1, 1); hoplite(TEAM_COLORS[team], pose, t); c.restore(); };
  const uni = (tipo, sx, sy, z, team, era = 3, civ) => { cam.zoom = z; const u = addUnit(tipo, X + .5, Y + .5, team); Object.assign(u, { id: 1, face: 1, stance: 'none', era, fem: false }, civ && { civ }); G.time = .12; at(u.x, u.y, sx, sy, () => drawUnit(u)); G.units = []; };
  if (nome === 'templo') {
    label('Templo grego (amostra), ampliado 4x: azul', 20, 30); grego(390, 480, 4, 0);
    label('Vermelho', 790, 30); grego(1140, 480, 4, 1);
  } else if (nome === 'jogo') {
    label('No tamanho do jogo (zoom 1): templo grego, Capela medieval da Era III, aldeão e hoplita', 20, 30);
    grego(170, 220, 1, 0); predio('chapel', 420, 220, 1, 0); uni('villager', 570, 250, 1, 0); hop(620, 250, 1, 0, 'idle', .12);
    grego(850, 220, 1, 1); predio('chapel', 1100, 220, 1, 1); uni('villager', 1250, 250, 1, 1); hop(1300, 250, 1, 1, 'idle', .12);
    label('Mais longe (zoom 0,6)', 20, 340); grego(130, 430, .6, 0); grego(300, 430, .6, 1); predio('chapel', 470, 430, .6, 0); hop(580, 450, .6, 0, 'idle', .12); hop(610, 450, .6, 1, 'idle', .12);
    label('Zoom 1,8: normal e espelhado', 20, 540); grego(330, 740, 1.8, 0); grego(830, 740, 1.8, 1, true); uni('villager', 1140, 800, 1.8, 0); hop(1230, 800, 1.8, 0, 'idle', .12); uni('soldier', 1330, 800, 1.8, 0);
    label('aldeão · hoplita · lanceiro medieval', 1080, 850, 15);
  } else {
    label('Hoplita (amostra), ampliado 7x: parado, andando (2 passos), armando e golpeando', 20, 30);
    const P = [['idle', .12], ['walk', .12], ['walk', .37], ['ready', .12], ['strike', .12]];
    P.forEach(([p, t], i) => hop(130 + i * 290, 350, 7, 0, p, t));
    P.forEach(([p, t], i) => hop(130 + i * 290, 640, 7, 1, p, t, i % 2 === 1));
    label('Tamanho do jogo (zoom 1 e 1,8), ao lado do aldeão e do lanceiro medieval', 20, 680);
    uni('villager', 60, 735, 1, 0); hop(95, 735, 1, 0, 'idle', .12); uni('soldier', 130, 735, 1, 0);
    uni('villager', 260, 745, 1.8, 0); hop(325, 745, 1.8, 0, 'idle', .12); uni('soldier', 400, 745, 1.8, 0);
  }
  return cv.toDataURL('image/png');
}
