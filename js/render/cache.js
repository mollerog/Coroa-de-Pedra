// =====================================================================
// CACHE DE DESENHOS ESTÁTICOS
// Construções prontas e recursos não mudam de um quadro para o outro:
// são desenhados uma vez numa tela fora da vista (no zoom e na densidade
// de pixels atuais) e depois só carimbados. As partes animadas
// (bandeiras, fogo, fumaça) ficam gravadas à parte e são redesenhadas
// todo quadro por cima.
//
// A imagem guardada é refeita quando muda:
//   - o estado do desenho (assinatura: tipo, time, era, ligações da
//     muralha, portão aberto...);
//   - o zoom ou a densidade de pixels.
// Enquanto o zoom está mudando (pinça/roda), a imagem antiga é esticada
// por alguns quadros; quando o zoom para, é refeita em alta definição,
// poucas por quadro (orçamento de tempo), para não travar.
//
// Figuras pequenas que mudam muito (bonecos) dividem poucas imagens
// grandes ("páginas"): no celular, carimbar cento e tantas imagens
// separadas por quadro custava mais que o desenho em si.
// =====================================================================
import { cam, view } from '../state.js';
import { worldToScreen } from '../camera.js';
import { ctx, setContext, live } from './draw.js';

// budget: pixels guardados no máximo (~56 MB) · rebuild: tempo por quadro para refazer imagens (o teste da batalha muda os dois)
export const cachePerf = { budget: 14e6, rebuild: 4, atlas: true };   // atlas: figuras juntas em páginas
const SETTLE_MS = 160;         // zoom parado há este tempo = refaz nítido

const entries = new Map();     // chave (objeto ou texto) -> imagem guardada
let frame = 0, pixels = 0, lastZoom = 0, zoomAt = -1e9, settling = false, spent = 0;
export const cacheStats = { hits: 0, builds: 0, direct: 0, stale: 0 };

export function beginFrame() {
  const now = performance.now();
  frame++;
  if (cam.zoom !== lastZoom) { lastZoom = cam.zoom; zoomAt = now; }
  settling = now - zoomAt < SETTLE_MS;
  spent = 0; cacheStats.px = pixels; cacheStats.entries = entries.size;
  if (frame % 120 === 0) sweep(frame - 240);
}

// Canvas descartado só libera a memória da placa de vídeo quando o navegador resolve limpar; zerar solta na hora
export const free = c => { c.width = c.height = 0; };

export function clearCache() { entries.forEach(release); entries.clear(); pixels = 0; }

// ---------- páginas de figuras ----------
// Cada página é uma tela grande repartida em prateleiras; a vaga solta é reaproveitada por outra do mesmo tamanho.
const PAGE = 1024, CELL = 16, MAX_PAGES = 10, MAX_SLOT = 320;   // 10 páginas = ~40 MB
const pages = [];
let scratch = null;
const cell = v => Math.ceil(v / CELL) * CELL;

function takeSlot(cw, ch) {
  const w = cell(cw), h = cell(ch);
  if (w > MAX_SLOT || h > MAX_SLOT) return null;
  const size = w + 'x' + h;
  for (const p of pages) { const s = p.free.get(size)?.pop(); if (s) { p.live++; return s; } }
  for (const p of pages) {
    const shelf = p.shelves.find(s => s.h === h && s.x + w <= PAGE);
    if (shelf) { const s = { page: p, x: shelf.x, y: shelf.y, w, h }; shelf.x += w; p.live++; return s; }
    if (p.bottom + h <= PAGE) return newShelf(p, w, h);
  }
  if (pages.length >= MAX_PAGES) return null;   // cheio: esta figura fica com a imagem própria
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = PAGE;
  const p = { canvas, shelves: [], free: new Map(), bottom: 0, live: 0 };
  pages.push(p);
  return newShelf(p, w, h);
}
function newShelf(p, w, h) {
  const shelf = { y: p.bottom, h, x: w };
  p.shelves.push(shelf); p.bottom += h; p.live++;
  return { page: p, x: 0, y: shelf.y, w, h };
}
// solta a imagem de uma entrada: a vaga na página, ou a tela própria
function release(e) {
  if (!e.slot) return free(e.canvas);
  const { page, w, h } = e.slot, size = w + 'x' + h;
  if (--page.live === 0) { pages.splice(pages.indexOf(page), 1); free(page.canvas); return; }
  if (!page.free.has(size)) page.free.set(size, []);
  page.free.get(size).push(e.slot);
}

function sweep(olderThan) {
  for (const [k, e] of entries) if (e.used < olderThan) { entries.delete(k); pixels -= e.px; release(e); }
}

function evict() {
  if (pixels <= cachePerf.budget) return;
  const list = [...entries].sort((a, b) => a[1].used - b[1].used);
  for (const [k, e] of list) {
    if (pixels <= cachePerf.budget * 0.8 || e.used >= frame) break;
    entries.delete(k); pixels -= e.px; release(e);
  }
}

// Desenha com cache.
//   key    : identidade (o objeto da construção, ou um texto para recursos)
//   sig    : texto com tudo que muda o desenho
//   anchor : ponto da tela (no zoom atual) que prende a imagem
//   box    : [esquerda, cima, direita, baixo] em px do mundo (zoom 1) a partir do anchor
//   draw   : função que desenha na tela atual (usa worldToScreen normal)
//   spare  : chave de outra imagem que serve por um instante, se esta não couber no tempo do quadro
// Devolve a chave da imagem usada.
export function drawCached(key, sig, anchor, box, draw, spare, must, shared) {   // shared: figura pequena, vai para uma página   // must: imagem que muitos dividem (árvores): a 1ª vez monta na hora, mesmo sem tempo no quadro
  const z = cam.zoom, dpr = view.dpr;
  let e = entries.get(key);
  const fresh = e && e.sig === sig && e.dpr === dpr;
  if (fresh && e.zoom === z) { blit(e, anchor, 1); cacheStats.hits++; return key; }
  const canBuild = (!settling && spent < cachePerf.rebuild) || (must && !fresh);
  if (!canBuild) {
    if (fresh) { blit(e, anchor, z / e.zoom); cacheStats.stale++; return key; }   // esticada por um instante
    const s = spare && entries.get(spare);
    if (s && s.dpr === dpr) { blit(s, anchor, z / s.zoom); cacheStats.stale++; return spare; }
    draw(); cacheStats.direct++; return null;
  }
  const t0 = performance.now();
  e = build(key, e, sig, anchor, box, draw, shared && cachePerf.atlas);
  spent += performance.now() - t0;
  cacheStats.builds++;
  blit(e, anchor, 1);
  return key;
}

function build(key, old, sig, anchor, box, draw, shared) {
  const z = cam.zoom, dpr = view.dpr, pad = 2;
  const L = Math.ceil(box[0] * z) + pad, T = Math.ceil(box[1] * z) + pad;
  const w = L + Math.ceil(box[2] * z) + pad, h = T + Math.ceil(box[3] * z) + pad;
  const cw = Math.max(1, Math.ceil(w * dpr)), ch = Math.max(1, Math.ceil(h * dpr));
  if (old) pixels -= old.px;
  let slot = null, canvas = null;
  if (shared) {
    if (old?.slot && old.slot.w === cell(cw) && old.slot.h === cell(ch)) slot = old.slot;
    else { if (old) release(old); old = null; slot = takeSlot(cw, ch); }
  }
  if (!slot) {
    canvas = old && !old.slot && old.canvas.width >= cw && old.canvas.height >= ch && old.canvas.width <= cw * 1.5 && old.canvas.height <= ch * 1.5
      ? old.canvas : document.createElement('canvas');
    if (canvas !== old?.canvas) { canvas.width = cw; canvas.height = ch; if (old) release(old); }
  }
  // na página, a figura é desenhada numa tela de rascunho e copiada para a vaga: os pixels saem iguais aos da tela própria
  const sx = slot ? slot.x : 0, sy = slot ? slot.y : 0, sw = slot ? cw : canvas.width, sh = slot ? ch : canvas.height;
  const target = slot ? (scratch ||= Object.assign(document.createElement('canvas'), { width: MAX_SLOT, height: MAX_SLOT })) : canvas;
  const c = target.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, target.width, target.height);
  // O anchor cai exatamente em (L, T) dentro da imagem
  c.setTransform(dpr, 0, 0, dpr, (L - anchor[0]) * dpr, (T - anchor[1]) * dpr);
  const saved = ctx, rec = [];
  setContext(c); live.rec = rec;
  try { draw(); } finally { live.rec = null; setContext(saved); }
  if (slot) {
    canvas = slot.page.canvas;
    const p = canvas.getContext('2d');
    p.clearRect(sx, sy, slot.w, slot.h);
    p.drawImage(scratch, 0, 0, sw, sh, sx, sy, sw, sh);
  }
  const e = { canvas, slot, sx, sy, sw, sh, sig, zoom: z, dpr, L, T, ax: anchor[0], ay: anchor[1], rec, used: frame, px: slot ? slot.w * slot.h : sw * sh };
  entries.set(key, e);
  pixels += e.px;
  evict();
  return e;
}

// Carimba a imagem (k = escala, 1 = nítida) e redesenha as partes animadas
function blit(e, anchor, k) {
  e.used = frame;
  const dpr = view.dpr, cw = e.sw / dpr, ch = e.sh / dpr;
  if (k === 1) {
    // alinha ao pixel físico: sem borrão ao mover a câmera
    const x = Math.round((anchor[0] - e.L) * dpr) / dpr, y = Math.round((anchor[1] - e.T) * dpr) / dpr;
    ctx.drawImage(e.canvas, e.sx, e.sy, e.sw, e.sh, x, y, cw, ch);
  } else {
    ctx.drawImage(e.canvas, e.sx, e.sy, e.sw, e.sh, anchor[0] - e.L * k, anchor[1] - e.T * k, cw * k, ch * k);
  }
  if (!e.rec.length) return;
  // as partes animadas usam cam.zoom para o tamanho: usa o zoom da gravação
  // e deixa a escala do ctx ajustar (senão ficariam grandes demais)
  const z = cam.zoom;
  ctx.save();
  ctx.translate(anchor[0], anchor[1]);
  if (k !== 1) { ctx.scale(k, k); cam.zoom = e.zoom; }
  ctx.translate(-e.ax, -e.ay);
  try { for (const [fn, args] of e.rec) fn(...args); } finally { cam.zoom = z; ctx.restore(); }
}

// Ponto da tela de uma casa do mundo (atalho)
export const anchorOf = (x, y) => worldToScreen(x, y);
