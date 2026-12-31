import { G, cam } from '/js/state.js';
import { setContext, style } from '/js/render/draw.js';
import { worldToScreen } from '/js/camera.js';
import { drawUnit } from '/js/render/sprites.js';
import { addUnit } from '/js/entities.js';
import { TEAM_COLORS, TEAM_COLORS_DARK } from '/js/config.js';
import { casa } from '/amostra/casa.js';
import { GREEK } from '/amostra/povo.js';

const X = 90, Y = 90, ROM = ['I', 'II', 'III', 'IV', 'V'];
export function prancha(nome) {
  window.GREEK_PEOPLE = GREEK;
  G.units = []; G.buildings = []; G.resources = []; G.effects = []; G.selection = []; G.title = false; G.egypt = null; G.cityTech = [{}, {}]; style.cache = false;
  const cv = document.createElement('canvas'), W = nome === 'povo' ? 1600 : 1500, H = { casas: 940, escala: 620, povo: 1060 }[nome]; cv.width = W; cv.height = H;
  const c = cv.getContext('2d'); setContext(c); c.fillStyle = '#6f9444'; c.fillRect(0, 0, W, H);
  const label = (t, x, y, s = 18) => { c.font = `600 ${s}px sans-serif`; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(t, x + 1, y + 1); c.fillStyle = '#fff'; c.fillText(t, x, y); };
  const house = (sx, sy, z, era, team) => { cam.zoom = z; G.age = [era, era, era]; const p = worldToScreen(X + 1, Y + 1); c.save(); c.translate(sx - p[0], sy - p[1]); style.seed = 7 + era; casa({ x: X, y: Y, size: 2 }, era, TEAM_COLORS[team], TEAM_COLORS_DARK[team]); c.restore(); };
  const uni = (sx, sy, z, team, era, fem, campos = {}, t = .12, civ = 'greek') => { cam.zoom = z; G.age = [era, era, era]; const u = addUnit('villager', X + .5, Y + .5, team); Object.assign(u, { id: 1, face: 1, stance: 'none', era, fem, civ }, campos); G.time = t; const p = worldToScreen(u.x, u.y); c.save(); c.translate(sx - p[0], sy - p[1]); drawUnit(u); c.restore(); G.units = []; };
  if (nome === 'casas') {
    label('Casa grega, ampliada 3,4x (lote 2x2 do jogo)', 20, 30);
    [1, 2, 3].forEach((e, i) => { house(250 + i * 500, 320, 3.4, e, 0); label('Era ' + ROM[i], 250 + i * 500 - 25, 470); });
    [4, 5].forEach((e, i) => { house(500 + i * 500, 760, 3.4, e, 0); label('Era ' + ROM[i + 3], 500 + i * 500 - 25, 915); });
  } else if (nome === 'escala') {
    label('No tamanho do jogo (zoom 1), com o Cidadão: azul e vermelho', 20, 30);
    for (const team of [0, 1]) [1, 2, 3, 4, 5].forEach((e, i) => { house(110 + i * 290, 130 + team * 140, 1, e, team); uni(205 + i * 290, 160 + team * 140, 1, team, e, team === 1); });
    label('Zoom 0,6', 20, 370); [1, 2, 3, 4, 5].forEach((e, i) => house(90 + i * 130, 430, .6, e, 0));
    label('Zoom 1,8 (vermelho)', 20, 480); [1, 2, 3, 4, 5].forEach((e, i) => house(150 + i * 290, 570, 1.8, e, 1));
  } else {
    label('Cidadão e Cidadã, parados, Eras I a V (ampliados 6x)', 20, 30);
    [1, 2, 3, 4, 5].forEach((e, i) => { uni(110 + i * 320, 250, 6, 0, e, false); uni(230 + i * 320, 250, 6, 0, e, true); label('Era ' + ROM[i], 140 + i * 320, 290); uni(110 + i * 320, 500, 6, 1, e, false); uni(230 + i * 320, 500, 6, 1, e, true); });
    label('Era III trabalhando: andando, cortando, minerando, construindo, colhendo, carregando', 20, 560);
    const poses = [[{ walking: true }, .12], [{ working: true, state: 'gather', gatherType: 'tree' }, .05], [{ working: true, state: 'gather', gatherType: 'gold' }, .2], [{ working: true, state: 'build' }, .05], [{ working: true, state: 'gather', gatherType: 'berry' }, .3], [{ walking: true, carry: 10, carryType: 'wood' }, .3]];
    poses.forEach(([p, t], i) => { uni(150 + i * 260, 750, 6, 0, 3, false, p, t); uni(150 + i * 260, 980, 6, 0, 3, true, p, t); });
  }
  return cv.toDataURL('image/png');
}
