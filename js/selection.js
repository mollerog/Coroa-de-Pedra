// =====================================================================
// SELEÇÃO: descobrir o que está embaixo do dedo/mouse e selecionar
// =====================================================================
import { DEF } from './config.js';
import { offerOf } from './rendicao.js';
import { G, cam, view, tileIndex, inBounds, mineAt, sawAt } from './state.js';
import { worldToScreen, worldToScreenH, screenToWorld } from './camera.js';
import { canSee, fogView } from './fog.js';

// Unidade mais próxima do ponto da tela (team opcional)
export function unitAtScreen(sx, sy, team, radius = 20) {
  let best = null, bestD = radius * Math.max(cam.zoom, 0.8);
  for (const u of G.units) {
    if (team !== undefined && u.team !== team) continue;
    if (!canSee(u)) continue;
    const [px, py] = worldToScreenH(u.x, u.y);
    const tower = u.type === 'catapult' && G.civ?.[u.team] === 'egypt';   // Torre de assalto: alta
    const extra = Math.max(0, (tower ? 90 : DEF[u.type].barH || 33) - 33);   // elefante: alvo maior
    const d = Math.hypot(px - sx, py - (12 + extra * 0.35) * cam.zoom - sy) - extra * 0.35 * cam.zoom; // mira no corpo, não no pé
    if (d < bestD) { bestD = d; best = u; }
  }
  return best;
}

// Animal (caça) mais perto do ponto da tela
export function animalAtScreen(sx, sy, radius = 22) {
  let best = null, bestD = radius * Math.max(cam.zoom, 0.8);
  for (const a of [...(G.fauna || []), ...(G.guards || [])]) {
    if (a.dead || !canSee(a)) continue;
    const [px, py] = worldToScreenH(a.x, a.y);
    const extra = Math.max(0, (DEF[a.type].barH || 27) - 27);   // bicho alto (alce, camelo): mira mais acima e alvo maior
    const d = Math.hypot(px - sx, py - (8 + extra * 0.5) * cam.zoom - sy) - extra * 0.4 * cam.zoom;
    if (d < bestD) { bestD = d; best = a; }
  }
  return best;
}

// Bandido rendido que espera a sua decisão (raio curto: há tropa sua em volta)
export function yieldedAtScreen(sx, sy) {
  const near = g => { const [px, py] = worldToScreenH(g.x, g.y); return Math.hypot(px - sx, py - (DEF[g.type].barH / 2) * cam.zoom - sy); };
  return (G.guards || []).filter(g => offerOf(g) && canSee(g) && near(g) < 17 * Math.max(cam.zoom, 0.8)).sort((a, b) => near(a) - near(b))[0] || null;
}
// Relíquia caída no chão
export function relicAtScreen(sx, sy) {
  const near = o => { const [px, py] = worldToScreenH(o.x + 0.5, o.y + 0.5); return Math.hypot(px - sx, py - 8 * cam.zoom - sy); };
  return ((G.relics && G.relics.ground) || []).filter(o => canSee(o) && near(o) < 20 * Math.max(cam.zoom, 0.8)).sort((a, b) => near(a) - near(b))[0] || null;
}

// Construção ou recurso no ponto da tela. Testa também um pouco abaixo,
// porque construções são altas e o clique pode cair no telhado.
export function objectAtScreen(sx, sy) {
  for (let k = 0; k < 5; k++) {
    const [wx, wy] = screenToWorld(sx, sy + k * 12 * cam.zoom);
    const x = Math.floor(wx), y = Math.floor(wy);
    if (!inBounds(x, y)) continue;
    let o = G.objectAt[tileIndex(x, y)];
    if (o && o.kind === 'r' && mineAt(o)) o = mineAt(o);   // jazida com mina: a mina (mostra o ouro que resta)
    else if (o && o.kind === 'r' && sawAt(o)) o = sawAt(o);   // árvore com serraria: a serraria
    if (o && !canSee(o) && !(o.kind === 'b' && fogView(o) !== o)) continue;   // prédio lembrado na névoa: dá para clicar (atacar), o painel mostra a lembrança
    if (o && ((o.kind === 'b' && !o.walkable) || o.kind === 'v' || k < 3)) return o;   // fazenda é plana
  }
  return null;
}

// Construção do Debug expansão (só cenário): vale a silhueta inteira, do chão ao topo (p.h)
export function propAtScreen(sx, sy) {
  return [...G.egypt?.props || []].sort((a, b) => b.x + b.y + b.size - a.x - a.y - a.size).find(p => {   // a da frente primeiro
    const cx = p.x + p.size / 2, cy = p.y + p.size / 2, h = (p.size + 0.5) / 2;
    const [ax, ay] = worldToScreen(cx, cy);
    const q = [[ax, ay - p.h * cam.zoom], worldToScreen(cx + h, cy - h), worldToScreen(cx + h, cy + h), worldToScreen(cx - h, cy + h)];
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const [x1, y1] = q[i], [x2, y2] = q[j];
      if ((y1 > sy) !== (y2 > sy) && sx < (x2 - x1) * (sy - y1) / (y2 - y1) + x1) inside = !inside;
    }
    return inside;
  }) || null;
}

export const entityAtScreen = (sx, sy, radius) => unitAtScreen(sx, sy, undefined, radius) || animalAtScreen(sx, sy, radius) || relicAtScreen(sx, sy) || propAtScreen(sx, sy) || objectAtScreen(sx, sy);

const onScreen = u => {
  const [x, y] = worldToScreenH(u.x, u.y);
  return x > 0 && x < view.w && y > 0 && y < view.h;
};

// Clique/toque de seleção. Dois toques rápidos na mesma unidade
// selecionam todas do mesmo tipo visíveis na tela.
let lastTap = { time: 0, type: null };
export function selectAt(sx, sy, additive, touch) {
  const given = !additive && yieldedAtScreen(sx, sy);
  if (given) { G.selection = [given]; return; }
  const e = entityAtScreen(sx, sy, touch ? 28 : 20);
  if (!e) { if (!additive) G.selection = []; return; }

  const now = performance.now();
  if (e.kind === 'u' && e.team === 0 && lastTap.type === e.type && now - lastTap.time < 380) {
    G.selection = G.units.filter(u => u.team === 0 && u.type === e.type && onScreen(u));
    lastTap.time = 0;
    return;
  }
  lastTap = { time: now, type: e.type };

  if (additive && e.team === 0 && G.selection.every(o => o.team === 0)) {
    G.selection = G.selection.includes(e) ? G.selection.filter(o => o !== e) : [...G.selection, e];
  } else {
    G.selection = [e];
  }
}

// Seleção por retângulo (mouse)
export function selectInBox(x0, y0, x1, y1, additive) {
  const found = G.units.filter(u => {
    if (u.team !== 0) return false;
    const [px, py] = worldToScreenH(u.x, u.y);
    const cy = py - 10 * cam.zoom;
    return px >= x0 && px <= x1 && cy >= y0 && cy <= y1;
  });
  if (!found.length) return;
  G.selection = additive ? [...new Set([...G.selection, ...found])] : found;
}
