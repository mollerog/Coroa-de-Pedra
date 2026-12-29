// =====================================================================
// RENDERIZADOR PRINCIPAL
// Ordem de desenho de cada quadro:
//   1. chão  2. marcações no chão  3. objetos ordenados por profundidade
//   4. efeitos (flechas, marcas de clique)  5. barras de vida  6. caixa de seleção
// "Profundidade" em visão isométrica = x + y: quem tem x + y maior está
// mais perto da câmera e é desenhado por cima.
// =====================================================================
import { civIcon } from '../civ.js';
import { lookOfVillage, troopOf } from '../aldeias.js';
import { drawVillageArt } from './village-art.js';
import { DEF, BUILDINGS, AGES, MAP_SIZE as N, TILE_W, TILE_H, TEAM_COLORS, CITY_TECHS, RESOURCE_NAMES, CONVERT, ANIMALS, TAMING, BEAST, MODELS, OUTLAWS, RAM, RELICS, UNITS } from '../config.js';
import { lookOf } from '../reliquias.js';
import { drawBandit } from './bandits-art.js';
import { drawCampArt, drawDenArt, drawRelic } from './relic-art.js';
import { convertTime } from '../conversao.js';
import { tameTime } from '../domesticar.js';
import { insideOf, shelterCap } from '../abrigo.js';
import { crewOf } from '../ariete.js';
import { fogOn, canSee, memories, tileVisible } from '../fog.js';
import { WALL_AXES, WALL_STEP, linksAt, G, cam, view, tileIndex, inBounds, canAfford } from '../state.js';
import { worldToScreen } from '../camera.js';
import { hasRelief, elevAt, lift, setLiftAt, clearLift, REL_H, flatLevel, isRamp } from '../relief.js';
import { drawReliefA, drawReliefB, reliefTopsPath } from './relief.js';
import { canPlace, placeProblem, ghostPosition, isLine, plannedLine, lineInfo, overMax, wideTiles, axisOf, lotProblem, exploredByPlayer } from '../buildings.js';
import { ctx, floor as floorBase, bar, flag, style } from './draw.js';
import { drawGround } from './ground.js';
import { drawEgyptProp } from './egypt-buildings.js';
import { drawUnit, drawResourceCached } from './sprites.js';
import { ART, shipBar } from './ships-art.js';
import { drawShot } from './shots-art.js';
import { drawOldShot } from './shots-old.js';
import { drawAnimal } from './fauna-art.js';
import { drawBuilding, drawBuildingCached, drawRuin } from './buildings.js';
import { egyptian } from '../civ.js';
import { siteBarH } from './site-art.js';
import { beginFrame, drawCached } from './cache.js';
import { drawShadows } from './shadows.js';

export const selectionBox = { active: false, x0: 0, y0: 0, x1: 0, y1: 0 };

export function render() {
  const z = cam.zoom;
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  ctx.fillStyle = '#0d1810';
  ctx.fillRect(0, 0, view.w, view.h);
  if (!G) return;

  beginFrame();
  // Só desenha o que aparece na tela
  const margin = 140 * z;
  const visible = (x, y) => {
    const [sx, sy] = worldToScreen(x, y);
    return sx > -margin && sx < view.w + margin && sy > -margin / 2 && sy < view.h + margin * 1.5;
  };
  const list = [];
  // jazida com mina pronta: a mina desenha a jazida junto
  for (const r of G.resources) if (visible(r.x + 0.5, r.y + 0.5) && canSee(r) && !(r.mineId && mineDone(r)) && !(r.sawId && sawDone(r))) list.push([r.x + r.y + 1, r]);
  // Fazenda é plana: fica atrás de tudo que está em cima dela
  for (const b of [...G.buildings, ...memories()]) if (visible(b.x + b.size / 2, b.y + b.size / 2) && canSee(b)) list.push([b.walkable ? b.x + b.y - 1 : b.x + b.y + b.size + (b.type === 'mine' ? 0.01 : 0), b]);   // prédio inimigo fora da vista: a lembrança
  for (const u of G.units) if (visible(u.x, u.y) && canSee(u)) list.push([u.x + u.y, u]);
  for (const a of [...(G.fauna || []), ...(G.guards || [])]) if (visible(a.x, a.y) && canSee(a)) list.push([a.x + a.y, a]);   // caça e guardiões de baú
  for (const v of G.villages || []) if (visible(v.x + v.size / 2, v.y + v.size / 2) && canSee(v)) list.push([v.x + v.y + v.size, v]);
  if (G.relics) {
    for (const c of G.relics.chests) if (visible(c.x + c.size / 2, c.y + c.size / 2) && canSee(c)) list.push([c.x + c.y + c.size, c]);
    for (const o of G.relics.ground) if (visible(o.x + 0.5, o.y + 0.5) && canSee(o)) list.push([o.x + o.y + 1, o]);
  }

  for (const p of G.egypt?.props || []) if (visible(p.x + p.size / 2, p.y + p.size / 2)) list.push([p.x + p.y + p.size, p]);   // Debug expansão: pirâmides
  farmsInFront(list);
  drawGround();
  list.sort((a, b) => a[0] - b[0]);
  let rest = list;
  if (hasRelief()) {
    // quem está atrás de um platô é desenhado antes dele (o platô o cobre): grupo 0 antes do nível 1, grupo 1 antes do nível 2
    const g0 = [], g1 = [];
    rest = [];
    for (const it of list) { const g = behindRelief(it[1]); (g === 0 ? g0 : g === 1 ? g1 : rest).push(it); }
    if (style.shadows) drawShadows(g0);
    drawEntities(g0);
    drawReliefA();
    if (g1.length) { if (style.shadows) drawShadows(g1); drawEntities(g1); }
    drawReliefB();
  }
  if (style.shadows) drawShadows(rest);   // sombras projetadas: no chão, antes de tudo
  drawSelectedBuildingOutlines();
  drawPlacementTiles();
  drawRuins(visible);
  drawEntities(rest);

  drawSilhouettes(list);
  drawPriorityMarks();
  drawMillLinks();
  drawHolyGround();
  drawFog();
  drawRally();
  drawPlacementGhost();
  drawEffects();
  drawConversions();
  drawTaming();
  drawOpening();
  drawYielded();
  drawShowcaseLabels();
  drawHealthBars(list);
  drawInside(list);
  drawSelectionBox();
  clearLift();
}

// Fazenda é plana mas tem muro em pé: vem depois do que encosta nela por trás, e quem está nela vem depois dela
export function farmsInFront(list) {
  const farms = list.filter(it => it[1].walkable).sort((a, b) => a[1].x + a[1].y - b[1].x - b[1].y);
  for (const f of farms) {
    const F = f[1];
    for (const [key, e] of list) {
      if (e === F || e.kind === 'u' || e.kind === 'a') continue;
      const s = e.size || 1;
      const touches = e.x <= F.x + F.size && e.x + s >= F.x && e.y <= F.y + F.size && e.y + s >= F.y;
      const behind = (e.x + s <= F.x || e.y + s <= F.y) && e.x < F.x + F.size && e.y < F.y + F.size;
      if (touches && behind) f[0] = Math.max(f[0], key + 0.001);
    }
    for (const it of list) {
      const u = it[1];
      if ((u.kind === 'u' || u.kind === 'a') && u.x >= F.x && u.x < F.x + F.size && u.y >= F.y && u.y < F.y + F.size) it[0] = Math.max(it[0], f[0] + 0.001);
    }
  }
}

// Altura de desenho de uma entidade: pela casa do meio dela
const centerOf = e => e.kind === 'u' || e.kind === 'a' ? [e.x, e.y] : [e.x + (e.size || 1) / 2, e.y + (e.size || 1) / 2];
export function liftFor(e) { const [x, y] = centerOf(e); return setLiftAt(x, y, cam.zoom); }

// Quem está num nível e tem, à frente (para o lado da câmera), um platô mais alto: o platô cobre parte dela.
// Devolve o grupo de desenho (0: antes do nível 1; 1: antes do nível 2; 2: depois de tudo)
function behindRelief(e) {
  const [cx, cy] = centerOf(e), lvl = Math.round(elevAt(cx, cy));
  if (lvl >= 2) return 2;
  const s = e.kind === 'u' || e.kind === 'a' ? 1 : (e.size || 1), ex = Math.floor(e.x), ey = Math.floor(e.y);
  let need = 3;
  for (let dy = 0; dy <= s + 1; dy++) for (let dx = 0; dx <= s + 1; dx++) {
    if (dx < s && dy < s) continue;   // a própria casa
    const x = ex + dx, y = ey + dy;
    if (x >= N || y >= N) continue;
    const r = G.rel[y * N + x], f = flatLevel(r), top = f < 0 ? (r <= 7 ? 1 : 2) : f;
    if (top > lvl) need = Math.min(need, top - 1);   // cobre quem está abaixo do topo dele
  }
  return need === 3 ? 2 : need === 0 ? 0 : 1;
}

// Baú com o lugar em volta, como o jogador o viu por último
function drawChest(c) {
  const k = lookOf(c), s = c.size;
  drawCached(c, [c.rare, c.model, k.open, k.relic || ''].join('|'), worldToScreen(c.x, c.y), [s * 32 + 14, 96, s * 32 + 14, s * 32 + 14], () => (c.rare ? drawCampArt : drawDenArt)(c, { open: k.open, relic: k.relic, model: c.model }));
}
// Aldeia: o desenho usa o dono que o jogador viu por último (bandeira) e as ruínas
function drawVillage(v) {
  const k = lookOfVillage(v), s = v.size;
  drawCached(v, [v.type, k.owner, k.ruined].join('|'), worldToScreen(v.x, v.y), [s * 32 + 14, 120, s * 32 + 14, s * 32 + 14], () => drawVillageArt(v, k));
}
// Relíquia caída no chão
function drawLoose(o) {
  const [x, y] = worldToScreen(o.x + 0.5, o.y + 0.5), z = cam.zoom;
  ctx.save(); ctx.translate(x, y); ctx.scale(z * 1.15, z * 1.15); drawRelic(o.relic); ctx.restore();
}
// Bandido rendido: bandeira branca fincada ao lado (rendicao.js)
function drawYielded() {
  for (const g of G.guards || []) if (g.yielded && !g.leaveT && canSee(g) && tileVisible(g.x, g.y)) {
    liftFor(g); const [x, y] = worldToScreen(g.x, g.y); flag([x - 11 * cam.zoom, y + 2 * cam.zoom], 44, '#f7f3e6', G.time); clearLift();
  }
}
// Monge abrindo: barra em cima do baú
function drawOpening() {
  if (!G.relics) return;
  for (const c of G.relics.chests) if (!c.open && c.openT > 0 && canSee(c) && tileVisible(c.x + c.size / 2, c.y + c.size / 2)) {
    liftFor(c); const [x, y] = worldToScreen(c.x + c.size / 2, c.y + c.size / 2);
    bar(x, y - 44 * cam.zoom, 30 * cam.zoom, Math.min(1, c.openT / RELICS.openTime), '#f5c623'); clearLift();
  }
}

function drawEntities(items) {
  const agora = G.time;
  for (const [, e] of items) {
    liftFor(e);
    if (e.pose !== undefined && !G.poseMotion) G.time = e.pose;   // Debug vitrine: figura travada numa pose
    if (e.kind === 'u') drawUnit(e);
    else if (e.kind === 'a') { if (OUTLAWS[e.type]) drawBandit({ ...e, state: e.state === 'chase' && !e.walking ? 'attack' : e.state }, ...worldToScreen(e.x, e.y)); else drawAnimal(e); }
    else if (e.kind === 'c') drawChest(e);
    else if (e.kind === 'v') drawVillage(e);
    else if (e.kind === 'x') drawLoose(e);
    else if (e.kind === 'b') drawBuildingCached(e);
    else if (e.kind === 'p') drawEgyptProp(e);
    else drawResourceCached(e);
    G.time = agora;
  }
  clearLift();
}

// Suas unidades escondidas atrás de árvores/prédios aparecem por
// transparência (senão somem dentro da floresta)
function drawSilhouettes(list) {
  const covers = list.filter(([, e]) => e.kind !== 'u' && !e.walkable);
  if (!covers.length) return;
  ctx.globalAlpha = 0.5;
  for (const [d, u] of list) {
    if (u.kind !== 'u' || u.team !== 0) continue;
    const ux = u.x - u.y;
    // algo desenhado depois (mais à frente), na mesma coluna da tela e alto o bastante para cobrir
    const hidden = covers.some(([k, e]) => {
      if (k <= d || k - d > e.size + 3.5) return false;
      const ex = e.x + e.size / 2 - (e.y + e.size / 2);
      return Math.abs(ex - ux) < e.size * 0.5 + 0.9;
    });
    if (hidden) { liftFor(u); drawUnit(u); }
  }
  clearLift();
  ctx.globalAlpha = 1;
}

function drawSelectedBuildingOutlines() {
  for (const b of G.selection) {
    if (!'brcxvp'.includes(b.kind)) continue;   // recurso (árvore, jazida, fruta): losango no chão
    ctx.strokeStyle = b.team === 1 ? '#ff7a6a' : '#fff'; ctx.lineWidth = 2;
    liftFor(b);
    ctx.beginPath();
    [worldToScreen(b.x, b.y), worldToScreen(b.x + b.size, b.y), worldToScreen(b.x + b.size, b.y + b.size), worldToScreen(b.x, b.y + b.size)]
      .forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
    ctx.closePath();
    if (b.kind === 'r') { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill(); }
    ctx.stroke();
  }
  clearLift();
}

// Casas verdes/vermelhas mostrando onde dá para construir
function drawPlacementTiles() {
  if (!G.placing || !G.hover) return;
  const floor = (i, j, w, h, col) => { setLiftAt(i + 0.5, j + 0.5, cam.zoom); floorBase(i, j, w, h, col); clearLift(); };
  if (isLine(G.placing)) {
    for (const [i, j] of plannedLine(...G.hover))
      floor(i, j, 1, 1, canPlace(G.placing, i, j) ? 'rgba(120,255,140,.35)' : 'rgba(255,80,60,.45)');
    return;
  }
  const s = DEF[G.placing].size, [gx, gy] = ghostPosition(...G.hover);
  if (DEF[G.placing].wide) {   // portão largo: as 3 casas (ou só a clicada, se não couber)
    const t = wideTiles(G.placing, gx, gy);
    for (const [i, j] of t || [-1, 0, 1].map(k => [gx + k * WALL_STEP[WALL_AXES[G.wallDir || 0]][0], gy + k * WALL_STEP[WALL_AXES[G.wallDir || 0]][1]]))
      floor(i, j, 1, 1, t ? 'rgba(120,255,140,.35)' : 'rgba(255,80,60,.45)');
    return;
  }
  const lotBad = !!lotProblem(G.placing, gx, gy);   // perto da Base inimiga / unidades: o lote todo fica vermelho
  for (let j = gy; j < gy + s; j++) for (let i = gx; i < gx + s; i++) {
    // Mina (vai na jazida), portão (vai na muralha) e limite por jogador seguem a regra inteira
    // Casa não explorada fica vermelha sem olhar o que tem nela (não revela a névoa)
    const d = DEF[G.placing];
    const ok = d.onTree ? canPlace(G.placing, gx, gy) : d.onWall || d.onOre ? canPlace(G.placing, i, j)
      : !lotBad && !overMax(0, G.placing) && inBounds(i, j) && exploredByPlayer(i, j) && !(G.lane && G.lane[tileIndex(i, j)] === 2 && !DEF[G.placing].wall) && !G.blocked[tileIndex(i, j)] && !G.objectAt[tileIndex(i, j)];
    floor(i, j, 1, 1, ok ? 'rgba(120,255,140,.35)' : 'rgba(255,80,60,.45)');
  }
}

// Névoa: uma imagem pequena (1 pixel por casa, com borda) esticada sobre o
// mapa na projeção isométrica. A suavização da imagem deixa as bordas
// macias de graça. Nunca visto = escuro opaco; visto = escurecido.
let fogCanvas = null, fogImg = null;
let fogLayer = null;
function drawFog() {
  if (!fogOn()) return;
  if (hasRelief()) {   // topos de platô: a névoa vai na altura deles
    const L = REL_H * cam.zoom;
    // camada à parte (chão, topo do 1, topo do 2): cada nível tira o de baixo e SOMA o seu ('lighter'); por cima sobrava um fio que entregava platô não visto
    const dpr = view.dpr, w = Math.round(view.w * dpr), h = Math.round(view.h * dpr);
    if (!fogLayer || fogLayer.width !== w || fogLayer.height !== h) { fogLayer = document.createElement('canvas'); fogLayer.width = w; fogLayer.height = h; }
    const c = fogLayer.getContext('2d'), t1 = reliefTopsPath(L, undefined, 1), t2 = reliefTopsPath(L, undefined, 2);
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawFogAt(c, 0);
    c.globalCompositeOperation = 'destination-out'; c.fill(t1); c.globalCompositeOperation = 'source-over';
    c.save(); c.clip(t1); c.globalCompositeOperation = 'lighter'; drawFogAt(c, L); c.restore();
    c.globalCompositeOperation = 'destination-out'; c.fill(t2); c.globalCompositeOperation = 'source-over';
    c.save(); c.clip(t2); c.globalCompositeOperation = 'lighter'; drawFogAt(c, 2 * L); c.restore();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(fogLayer, 0, 0); ctx.restore();
    return;
  }
  drawFogAt(ctx, 0);
}
function drawFogAt(ctx, dy) {
  const n = N + 2;
  if (!fogCanvas || fogCanvas.width !== n) { fogCanvas = document.createElement('canvas'); fogCanvas.width = fogCanvas.height = n; fogImg = fogCanvas.getContext('2d').createImageData(n, n); }
  const { seen, vis } = G.fog, d = fogImg.data;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const o = (y * n + x) * 4, i = (y - 1) * N + (x - 1), inside = x > 0 && y > 0 && x <= N && y <= N;
    if (inside && vis[i]) { d[o + 3] = 0; continue; }
    if (inside && seen[i]) { d[o] = 6; d[o + 1] = 12; d[o + 2] = 8; d[o + 3] = 128; }
    else { d[o] = 13; d[o + 1] = 24; d[o + 2] = 16; d[o + 3] = 255; }
  }
  fogCanvas.getContext('2d').putImageData(fogImg, 0, 0);
  const z = cam.zoom, dpr = view.dpr, [ox, oy0] = worldToScreen(-1, -1), oy = oy0 - dy;
  ctx.save();
  // casa (x, y) -> tela: x * (32z, 16z) + y * (-32z, 16z)
  ctx.setTransform(dpr * TILE_W / 2 * z, dpr * TILE_H / 2 * z, -dpr * TILE_W / 2 * z, dpr * TILE_H / 2 * z, ox * dpr, oy * dpr);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(fogCanvas, 0, 0);
  ctx.restore();
}

// Moinho selecionado (ou sendo colocado): contorno dourado nas Fazendas suas que ele atende
function drawMillLinks() {
  const sel = G.selection.length === 1 && G.selection[0];
  let m = sel && sel.kind === 'b' && sel.type === 'mill' && sel.team === 0 && sel.progress >= 1 ? sel : null;
  if (!m && G.placing === 'mill' && G.hover) { const [gx, gy] = ghostPosition(...G.hover); m = { x: gx, y: gy, size: 2 }; }
  if (!m) return;
  ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 2.5 * cam.zoom;
  for (const f of G.buildings) {
    if (f.type !== 'farm' || f.team !== 0 || f.progress < 1 || f.dead || !(f.x <= m.x + m.size && m.x <= f.x + f.size && f.y <= m.y + m.size && m.y <= f.y + f.size)) continue;
    const p = [[f.x, f.y], [f.x + f.size, f.y], [f.x + f.size, f.y + f.size], [f.x, f.y + f.size]].map(([a, b]) => worldToScreen(a, b));
    ctx.beginPath(); p.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); ctx.stroke();
  }
}

// Templo ou Capela selecionados (ou sendo colocados): até onde vai a terra consagrada
function drawHolyGround() {
  const holy = t => t === 'temple' || t === 'chapel';
  const sel = G.selection.length === 1 && G.selection[0];
  let b = sel && sel.kind === 'b' && holy(sel.type) && sel.team === 0 && sel.progress >= 1 ? sel : null;
  if (!b && holy(G.placing) && G.hover) { const [x, y] = ghostPosition(...G.hover); b = { x, y, size: DEF[G.placing].size }; }
  if (!b) return;
  const z = cam.zoom, [cx, cy] = worldToScreen(b.x + b.size / 2, b.y + b.size / 2), rx = CONVERT.ground * TILE_W / 2 * Math.SQRT2 * z;
  ctx.strokeStyle = 'rgba(255,214,90,.75)'; ctx.lineWidth = 2 * z; ctx.setLineDash([9 * z, 6 * z]);
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, rx * TILE_H / TILE_W, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
}

// Ponto de reunião do prédio selecionado: linha tracejada + bandeira
function drawRally() {
  const b = G.selection.length === 1 && G.selection[0];
  if (!b || b.kind !== 'b' || b.team !== 0 || !b.rally) return;
  const [ax, ay] = worldToScreen(b.x + b.size / 2, b.y + b.size / 2), [rx, ry] = worldToScreen(b.rally.x, b.rally.y);
  ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(rx, ry); ctx.stroke(); ctx.setLineDash([]);
  flag([rx, ry], 22, TEAM_COLORS[0], G.time);
}

// Construção semitransparente seguindo o mouse
function drawPlacementGhost() {
  if (!G.placing || !G.hover) return;
  if (isLine(G.placing)) {
    // Muralha: uma peça por casa, já ligadas entre si
    const tiles = plannedLine(...G.hover), has = new Set(tiles.map(([i, j]) => i + ',' + j));
    ctx.globalAlpha = 0.6;
    for (const [i, j] of tiles.sort((a, b) => a[0] + a[1] - b[0] - b[1])) {
      if (!canPlace(G.placing, i, j)) continue;
      const links = linksAt(i, j, (x, y) => has.has(x + ',' + y));
      drawBuilding({ type: G.placing, team: 0, x: i, y: j, size: 1, progress: 1, wall: true, links, inLine: true, dir: G.wallDir });
    }
    ctx.globalAlpha = 1;
    if (G.lineStart) drawLineCost(tiles);
    return;
  }
  const [gx, gy] = ghostPosition(...G.hover);
  setLiftAt(gx + DEF[G.placing].size / 2, gy + DEF[G.placing].size / 2, cam.zoom);
  ctx.globalAlpha = canPlace(G.placing, gx, gy) ? 0.6 : 0.35;
  const d = BUILDINGS[G.placing];
  if (d.wide) {   // portão largo: a prévia segue o eixo da muralha
    const t = wideTiles(G.placing, gx, gy);
    drawBuilding({ type: G.placing, team: 0, x: gx, y: gy, size: 1, progress: 1, gate: true, dir: t ? WALL_AXES.indexOf(axisOf(t)) : G.wallDir });
    ctx.globalAlpha = 1;
    return;
  }
  drawBuilding({ type: G.placing, team: 0, x: gx, y: gy, size: d.size, progress: 1, amount: d.food || 0, walkable: !!d.walkable, gate: !!d.gate, dir: G.wallDir, flip: G.flip, model: MODELS[G.placing] ? (G.models?.[G.placing]?.[0] || 0) % MODELS[G.placing] : 0 });
  ctx.globalAlpha = 1;
  // Não dá para construir: o motivo aparece em cima da prévia
  const why = placeProblem(G.placing, gx, gy);
  if (why) label(why, ...worldToScreen(gx + d.size / 2, gy + d.size / 2), d.size, '#ff7a66');
  clearLift();
}

function label(text, x, y0, size, color) {
  const y = y0 - (18 + 16 * size) * cam.zoom - 10;
  ctx.font = '700 13px "Alegreya Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 14;
  ctx.fillStyle = 'rgba(20,14,6,.82)'; ctx.fillRect(x - w / 2, y - 10, w, 20);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y + 1);
}

// Traço de muralha: quantas peças e o custo total, junto do fim do traço (vermelho se não dá para pagar)
function drawLineCost(tiles) {
  const { ok, cost } = lineInfo(G.placing, tiles);
  if (!ok.length) return;
  const text = `${ok.length} peça${ok.length > 1 ? 's' : ''} · ` + Object.entries(cost).map(([k, v]) => `${v} ${RESOURCE_NAMES[k]}`).join(' · ');
  const [hx, hy] = tiles[tiles.length - 1];
  const [x, y0] = worldToScreen(hx + 0.5, hy + 0.5), y = y0 - 34 * cam.zoom - 10;
  ctx.font = '700 13px "Alegreya Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 14;
  ctx.fillStyle = 'rgba(20,14,6,.82)'; ctx.fillRect(x - w / 2, y - 10, w, 20);
  ctx.fillStyle = canAfford(cost) ? '#f3e6c4' : '#ff7a66';
  ctx.fillText(text, x, y + 1);
}

// Ruínas (6B): no chão, antes de unidades e prédios; só onde há visão agora
function drawRuins(visible) {
  for (const f of G.effects) {
    if (f.kind !== 'ruin' || !visible(f.x + f.size / 2, f.y + f.size / 2)) continue;
    let seen = false;
    for (let j = f.y; j < f.y + f.size && !seen; j++) for (let i = f.x; i < f.x + f.size; i++) if (tileVisible(i, j)) { seen = true; break; }
    if (seen) { setLiftAt(f.x + f.size / 2, f.y + f.size / 2, cam.zoom); drawRuin(f); }
  }
  clearLift();
}

// Rótulos da seção de recursos do Debug vitrine (só aparece com G.showcase)
// Quebra por palavra para caber em `max` px (uma palavra maior que isso fica inteira)
function quebra(txt, max) {
  const linhas = [];
  for (const p of txt.split(' ')) {
    const junto = linhas.length && linhas[linhas.length - 1] + ' ' + p;
    if (junto && ctx.measureText(junto).width <= max) linhas[linhas.length - 1] = junto; else linhas.push(p);
  }
  return linhas;
}
function drawShowcaseLabels() {
  if (!G.showcase || !G.showcaseLabels) return;
  ctx.font = '600 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  for (const l of G.showcaseLabels) {
    const [x, y] = worldToScreen(l.x, l.y);
    if (x < -80 || x > view.w + 80 || y < -40 || y > view.h + 80) continue;
    let yy = y + 8 * cam.zoom;
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.fillStyle = '#f3e6c4';
    // com largura `w` (colunas lado a lado) o texto quebra em linhas; afastado demais, some em vez de embolar
    if (l.w && cam.zoom < 0.45) continue;
    const linhas = txt => l.w ? quebra(txt, l.w * cam.zoom - 6) : [txt];
    for (const p of linhas(l.t)) { ctx.strokeText(p, x, yy); ctx.fillText(p, x, yy); yy += 14; }
    if (!l.t2) continue;
    ctx.fillStyle = '#c9c1a8';
    for (const p of linhas(l.t2)) { ctx.strokeText(p, x, yy); ctx.fillText(p, x, yy); yy += 14; }
  }
}

// Sacerdote convertendo: raio dourado até o alvo e barra de progresso em cima dele (só onde o jogador vê)
function drawConversions() {
  const z = cam.zoom;
  for (const p of G.units) {
    if (p.state !== 'convert' || !p.target || p.target.dead || !(p.cvT > 0)) continue;
    const t = p.target;
    if (!tileVisible(t.x, t.y) && !tileVisible(p.x, p.y)) continue;
    liftFor(p); const [px, py] = worldToScreen(p.x, p.y);
    liftFor(t); const [tx, ty] = worldToScreen(t.x, t.y);
    clearLift();
    ctx.strokeStyle = 'rgba(255,214,90,.7)'; ctx.lineWidth = 2 * z; ctx.setLineDash([5 * z, 4 * z]);
    ctx.beginPath(); ctx.moveTo(px, py - 30 * z); ctx.lineTo(tx, ty - 22 * z); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.ellipse(tx, ty, 15 * z, 7.5 * z, 0, 0, Math.PI * 2); ctx.stroke();   // anel no alvo
    const k = Math.min(1, p.cvT / convertTime(t)), w = 26 * z;
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(tx - w / 2 - 1, ty - 47 * z, w + 2, 6 * z);
    ctx.fillStyle = '#ffd65a'; ctx.fillRect(tx - w / 2, ty - 46 * z, w * k, 4 * z);
  }
}

// Aldeão domesticando: anel e barra verde no animal
function drawTaming() {
  const z = cam.zoom;
  for (const u of G.units) {
    const a = u.state === 'tame' && u.target;
    if (!a || a.dead || !tileVisible(a.x, a.y)) continue;
    liftFor(a); const [x, y] = worldToScreen(a.x, a.y); clearLift();
    if (ANIMALS[a.type].tame.beast) {   // fera: até onde bater (marca na barra de vida) ou, exausta, quanto falta para ela levantar
      const w = 34 * z, h = ((ANIMALS[a.type].barH || 27) + 2) * z, k = Math.min(1, a.hp / a.maxHp), m = a.down ? BEAST.rise : BEAST.weak;
      ctx.fillStyle = '#10190f'; ctx.fillRect(x - w / 2 - 1, y - h - z, w + 2, 8 * z);   // opaca: cobre a barra comum do bicho ferido
      ctx.fillStyle = a.down ? '#ffb347' : '#e8573f'; ctx.fillRect(x - w / 2, y - h, w * k, 6 * z);
      ctx.fillStyle = '#fff'; ctx.fillRect(x - w / 2 + w * m - z, y - h - z, 2 * z, 8 * z);
      if (a.down && !(u.tmT > 0)) { ctx.strokeStyle = 'rgba(150,226,120,.85)'; ctx.lineWidth = 2 * z; ctx.beginPath(); ctx.ellipse(x, y, 24 * z, 11 * z, 0, 0, Math.PI * 2); ctx.stroke(); }
    } else if (u.team === 0) {   // seu domador: até onde a tropa assusta (vermelho = acabou de se assustar)
      const r = TAMING.scare.troop * Math.SQRT2, scared = G.time - u.tmScareT < 3;
      ctx.strokeStyle = scared ? 'rgba(232,72,48,.9)' : 'rgba(255,236,170,.5)'; ctx.lineWidth = (scared ? 2.5 : 1.5) * z;
      ctx.setLineDash([10 * z, 8 * z]);
      ctx.beginPath(); ctx.ellipse(x, y, r * TILE_W / 2 * z, r * TILE_H / 2 * z, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    if (!(u.tmT > 0)) continue;
    const w = 30 * z, h = ((ANIMALS[a.type].barH || 27) + (ANIMALS[a.type].tame.beast ? 10 : 7)) * z;
    ctx.strokeStyle = 'rgba(150,226,120,.75)'; ctx.lineWidth = 2 * z;
    ctx.beginPath(); ctx.ellipse(x, y, 26 * z, 12 * z, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x - w / 2 - 1, y - h - z, w + 2, 6 * z);
    ctx.fillStyle = '#8fe07a'; ctx.fillRect(x - w / 2, y - h, w * Math.min(1, u.tmT / tameTime(u.team, a)), 4 * z);
    const n = ANIMALS[a.type].tame.rounds; ctx.fillStyle = 'rgba(0,0,0,.75)';   // uma divisão por rodada
    for (let i = 1; i < n; i++) ctx.fillRect(x - w / 2 + w * i / n - z / 2, y - h, z, 4 * z);
  }
}

function drawEffects() {
  const z = cam.zoom;
  for (const f of G.effects) {
    if (f.t < 0) continue;   // efeito atrasado (ex.: poeira quando a pedra cai)
    setLiftAt(f.x ?? f.x1 ?? f.x0, f.y ?? f.y1 ?? f.y0, z);
    const k = f.t / f.duration;
    if (f.look === 'antigo') { drawOldShot(f, k); continue; }   // Debug vitrine
    if (drawShot(f, k)) continue;   // tiros, fumaça e poeira (shots-art.js)
    if (f.kind === 'marker') {
      const [x, y] = worldToScreen(f.x, f.y), r = (1 - k) * 12 * z;
      ctx.strokeStyle = f.color; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y - r / 2); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r / 2); ctx.lineTo(x - r, y); ctx.closePath(); ctx.stroke();
    }
    if (f.kind === 'spit') {   // cuspe de veneno do Apófis
      const [ax, ay] = worldToScreen(f.x0, f.y0), [bx, by] = worldToScreen(f.x1, f.y1);
      ctx.fillStyle = '#7fdc2e'; ctx.strokeStyle = '#1f3d0a'; ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) { const q = Math.max(0, k - i * 0.08); ctx.beginPath(); ctx.arc(ax + (bx - ax) * q, ay + (by - ay) * q - (46 - 32 * q + Math.sin(q * Math.PI) * 14) * z, (4 - i * 0.8) * z, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    }
    if (f.kind === 'line') {   // aviso da Investida: faixa vermelha no chão
      const [ax, ay] = worldToScreen(f.x0, f.y0), [bx, by] = worldToScreen(f.x1, f.y1);
      ctx.lineCap = 'round'; ctx.strokeStyle = '#d8342a'; ctx.globalAlpha = 0.45 * (1 - k * k); ctx.lineWidth = 30 * z;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.globalAlpha = 1; ctx.lineCap = 'butt';
    }
    if (f.kind === 'storm') {   // tempestade de areia: chão turvo e grãos girando
      const [x, y] = worldToScreen(f.x, f.y), R = f.r * Math.SQRT2 * TILE_W / 2 * z, fade = Math.min(1, (1 - k) * 5, k * 12);
      ctx.globalAlpha = 0.3 * fade; ctx.fillStyle = '#b98a45'; ctx.beginPath(); ctx.ellipse(x, y, R, R / 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.85 * fade; ctx.strokeStyle = '#8a5f28'; ctx.lineWidth = 2.5 * z;
      for (let i = 0; i < 42; i++) {
        const rr = R * (0.15 + 0.85 * ((i * 0.618) % 1)), a = i * 2.4 + f.t * (2.2 + (i % 3)), h = ((i * 7) % 34) * z;
        ctx.beginPath(); ctx.ellipse(x, y - h, rr, rr / 2, 0, a, a + 0.22); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (f.kind === 'heal') {   // cruzinha verde subindo
      const [x, y] = worldToScreen(f.x, f.y), r = 3.5 * z, h = (26 + k * 16) * z;
      ctx.globalAlpha = 1 - k; ctx.fillStyle = '#7dff8e';
      ctx.fillRect(x - r, y - h - r / 3, r * 2, r * 0.66); ctx.fillRect(x - r / 3, y - h - r, r * 0.66, r * 2);
      ctx.globalAlpha = 1;
    }
    if (f.kind === 'roar') {   // rugido do Leão de guerra: anéis que se abrem até o alcance
      const [x, y] = worldToScreen(f.x, f.y), R = f.r * Math.SQRT2 * TILE_W / 2 * z;
      ctx.strokeStyle = f.color || '#ffdf8a';
      for (const d of [0, 0.18, 0.36]) { const q = k - d; if (q <= 0) continue; ctx.globalAlpha = Math.max(0, 0.8 * (1 - q)); ctx.lineWidth = 3 * z; ctx.beginPath(); ctx.ellipse(x, y, R * q, R * q / 2, 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    if (f.kind === 'convert') {   // cruz dourada subindo no convertido
      const [x, y] = worldToScreen(f.x, f.y), r = 5 * z, h = (24 + k * 22) * z;
      ctx.globalAlpha = 1 - k; ctx.fillStyle = '#ffd65a';
      ctx.fillRect(x - r, y - h - r / 3, r * 2, r * 0.66); ctx.fillRect(x - r / 3, y - h - r, r * 0.66, r * 2);
      ctx.globalAlpha = 1;
    }
  }
  clearLift();
}

const BASE_BAR = [76, 87, 149, 126, 172];   // altura da barra da Base em cada era
const HOME_BAR = { citadel: [131, 131, 131, 131, 179], mon_abund: [132, 132, 132, 132, 132], mon_guerra: [192, 192, 192, 192, 192], mon_saber: [212, 212, 212, 212, 212], fold: [64, 64, 68, 74, 88], corral: [104, 104, 104, 104, 104], beasthouse: [138, 138, 138, 138, 158], dock: [72, 72, 76, 84, 112], outpost: [82, 82, 86, 90, 98], chapel: [106, 106, 106, 108, 104], library: [88, 88, 88, 88, 100], temple: [116, 116, 116, 116, 142], tower: [92, 92, 96, 100, 124], stonetower: [94, 94, 94, 94, 98], watch: [108, 108, 110, 122, 122], tavern: [86, 86, 96, 97, 100], blacksmith: [75, 75, 78, 79, 89], masonry: [78, 78, 78, 81, 90], siege: [99, 99, 99, 99, 106], barracks: [88, 88, 92, 95, 108], archery: [90, 90, 93, 95, 102], stable: [94, 94, 94, 95, 103], house: [56, 52, 56, 76, 84], store: [52, 52, 56, 58, 66], mill: [90, 90, 94, 92, 96], sawmill: [66, 66, 66, 60, 60], mine: [54, 54, 54, 54, 54], market: [82, 82, 88, 98, 102], deepmine: [72, 72, 72, 72, 72], deepquarry: [64, 64, 64, 64, 66] };   // estes também crescem com a era
const EG_BAR = { dock: [76, 76, 94, 100, 112], keep: [76, 100, 112, 128, 154], house: [52, 68, 76, 82, 92], store: [52, 62, 72, 70, 84], mill: [66, 70, 80, 88, 100], mine: [54, 54, 54, 58, 64], market: [76, 76, 86, 98, 106], barracks: [80, 80, 96, 102, 112], archery: [78, 78, 92, 100, 112], blacksmith: [68, 68, 78, 86, 96], chapel: [80, 80, 80, 90, 100], corral: [62, 62, 62, 76, 92], stable: [80, 80, 80, 94, 112], tower: [88, 88, 90, 98, 122], stonetower: [112, 112, 112, 112, 112], watch: [106, 106, 112, 122, 132], siege: [80, 80, 80, 108, 112], temple: [116, 116, 116, 116, 142], mon_abund: [228, 228, 228, 228, 228], mon_guerra: [225, 225, 225, 225, 225], mon_saber: [205, 205, 205, 205, 205], citadel: [150, 150, 150, 150, 184], beasthouse: [96, 96, 96, 96, 108], tavern: [64, 64, 72, 90, 100] };
const EG_UNIT_BAR = { ram: 58, catapult: 106, tamepanther: 33, warpanther: 33, axeman: 36, slinger: 38, paveser: 38, greatsword: 42, blackknight: 56 };
const barHeight = e => e.progress < 1 && !e.wall && !e.gate && !e.walkable ? siteBarH(egyptian(e) ? { ...e, egypt: true } : e) : egyptian(e) && !e.walkable && !e.wall && !e.gate ? EG_BAR[e.type === 'camp' ? 'keep' : e.type][(e.era || (G.age ? G.age[e.team] : 1)) - 1] : DEF[e.type].base ? BASE_BAR[(G.age ? G.age[e.team] : 1) - 1] : HOME_BAR[e.type] ? HOME_BAR[e.type][(e.era || (G.age ? G.age[e.team] : 1)) - 1] : e.walkable ? 22 : e.gate ? 58 : e.wall ? 48 : DEF[e.type].barH || e.size * 24;
function drawHealthBars(list) {
  const z = cam.zoom;
  for (const [, e] of list) {
    liftFor(e);
    const selected = G.selection.includes(e);
    const color = e.team ? '#ff5a48' : '#6fdc6a';
    if (e.kind === 'u' && (selected || e.hp < e.maxHp)) {
      const [x, y] = worldToScreen(e.x, e.y);
      bar(x, y - (ART[e.type] ? shipBar(e, e.era || G.age[e.team]) : DEF[e.type].ship ? 50 : e.kind === 'u' && e.type !== 'villager' && civIcon(e.type, e.team) ? EG_UNIT_BAR[e.type] || 42 : DEF[e.type].barH || 33) * z, (DEF[e.type].ship ? 30 : 20) * z, e.hp / e.maxHp, color);
    }
    if (e.kind === 'a' && (selected || e.hp < e.maxHp) && !(!e.guard && ANIMALS[e.type].tame?.beast && G.units.some(u => u.state === 'tame' && u.target === e))) {   // fera em doma tem barra própria (drawTaming)
      const [x, y] = worldToScreen(e.x, e.y);
      bar(x, y - (DEF[e.type].barH || 27) * z, 18 * z, e.hp / e.maxHp, '#ffb347');
    }
    if (e.kind === 'v' && !e.ruined && e.owner !== null) {   // aldeia: vida se danificada; treino (só a sua)
      const [x, y] = worldToScreen(e.x + e.size / 2, e.y + e.size / 2), top = y - 86 * z;
      if (selected || e.hp < e.maxHp) bar(x, top, 44 * z, e.hp / e.maxHp, e.owner ? '#ff5a48' : '#6fdc6a');
      else if (e.owner === 0 && e.queue) bar(x, top, 44 * z, e.queueT / UNITS[troopOf(e)].time, '#f5c623');
    }
    // Prédios: uma barra por vez sempre que possível.
    //  em obra  -> só a amarela (progresso; a vida sobe junto)
    //  pronto   -> verde só se estiver danificado; amarela se estiver treinando
    if (e.kind === 'b') {
      const [x, y] = worldToScreen(e.x + e.size / 2, e.y + e.size / 2);
      const h = barHeight(e) * z;
      if (e.progress < 1) bar(x, y - h, 44 * z, e.progress, '#e7b53c');
      else {
        let row = 0;
        if (e.hp < e.maxHp) bar(x, y - h + 6 * row++, 44 * z, e.hp / e.maxHp, color);
        if (e.cityResearch) bar(x, y - h + 6 * row++, 44 * z, e.cityResearch.time / CITY_TECHS[e.cityResearch.tech].time, '#9fc4e8');
        if (e.advancing) bar(x, y - h + 6 * row++, 44 * z, e.advancing.time / AGES[G.age[e.team]].time, '#f5c623');
        if (e.queue.length) bar(x, y - h + 6 * row, 44 * z, e.queueTime / DEF[e.queue[0]].time, '#e7b53c');
      }
    }
  }
  clearLift();
}

// Gente abrigada (só as suas; no Debug IAs, dos dois): "3/15" pequeno, no alto da construção, logo acima das barras (embaixo se misturava com a gente em volta), só com alguém dentro
const FAR_COUNT = 0.45;   // mais longe que isso o número não dá para ler
function drawInside(list) {
  const z = cam.zoom;
  if (z < FAR_COUNT) return;
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `600 ${Math.max(9, 10 * Math.min(1.3, z))}px sans-serif`;
  for (const [, b] of list) {
    const ram = b.type === 'ram', n = ram ? crewOf(b).length : b.kind === 'b' && !b.ghost ? insideOf(b).length : 0;
    if (!n || (b.team && !G.spectate)) continue;
    liftFor(b);
    const [x, y0] = worldToScreen(b.x + (b.size || 0) / 2, b.y + (b.size || 0) / 2), text = `${n}/${ram ? RAM.cap : shelterCap(b)}`;
    const y = y0 - (ram ? (civIcon(b.type, b.team) ? 58 : 52) : barHeight(b)) * z - 11, w = ctx.measureText(text).width + 8;
    ctx.globalAlpha = 0.72; ctx.fillStyle = '#17100a'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 7, w, 14, 4); ctx.fill();
    ctx.globalAlpha = 0.95; ctx.fillStyle = '#f3e6c8'; ctx.fillText(text, x, y + 0.5);
  }
  ctx.restore();
  clearLift();
}

function drawSelectionBox() {
  if (!selectionBox.active) return;
  const { x0, y0, x1, y1 } = selectionBox;
  const r = [Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)];
  ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(...r);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.strokeRect(...r);
}

// Obra prioritária: selo dourado com "!" em cima da fundação
function drawPriorityMarks() {
  const z = cam.zoom;
  for (const b of G.buildings) {
    if (!b.priority || b.progress >= 1 || b.team !== 0 || b.dead) continue;
    liftFor(b);
    const [x, y0] = worldToScreen(b.x + b.size / 2, b.y + b.size / 2);
    const y = y0 - (18 + b.size * 6) * z - Math.sin(G.time * 3) * 2 * z, r = Math.max(7, 9 * z);
    ctx.fillStyle = '#e7b53c'; ctx.strokeStyle = '#3a2a08'; ctx.lineWidth = Math.max(1.5, 2 * z);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1b1408'; ctx.font = `800 ${Math.round(r * 1.5)}px "Alegreya Sans", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', x, y + r * 0.08);
  }
  clearLift();
}

function sawDone(r) {
  // na marcação do lote as árvores ainda aparecem; com as paredes subindo, não
  const m = G.buildings.find(b => b.id === r.sawId && !b.dead);
  return !!m && m.progress >= 0.14;
}
function mineDone(r) {
  const m = G.buildings.find(b => b.id === r.mineId && !b.dead);
  return !!m && m.progress >= 1;
}
