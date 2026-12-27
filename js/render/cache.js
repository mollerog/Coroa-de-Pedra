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
// =====================================================================
import { cam, view } from '../state.js';
import { worldToScreen } from '../camera.js';
import { ctx, setContext, live } from './draw.js';

// budget: pixels guardados no máximo (~56 MB) · rebuild: tempo por quadro para refazer imagens (o teste da batalha muda os dois)
export const cachePerf = { budget: 14e6, rebuild: 4 };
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

export function clearCache() { entries.forEach(e => free(e.canvas)); entries.clear(); pixels = 0; }

function sweep(olderThan) {
  for (const [k, e] of entries) if (e.used < olderThan) { entries.delete(k); pixels -= e.px; free(e.canvas); }
}

function evict() {
  if (pixels <= cachePerf.budget) return;
  const list = [...entries].sort((a, b) => a[1].used - b[1].used);
  for (const [k, e] of list) {
    if (pixels <= cachePerf.budget * 0.8 || e.used >= frame) break;
    entries.delete(k); pixels -= e.px; free(e.canvas);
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
export function drawCached(key, sig, anchor, box, draw, spare, must) {   // must: imagem que muitos dividem (árvores): a 1ª vez monta na hora, mesmo sem tempo no quadro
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
  e = build(key, e, sig, anchor, box, draw);
  spent += performance.now() - t0;
  cacheStats.builds++;
  blit(e, anchor, 1);
  return key;
}

function build(key, old, sig, anchor, box, draw) {
  const z = cam.zoom, dpr = view.dpr, pad = 2;
  const L = Math.ceil(box[0] * z) + pad, T = Math.ceil(box[1] * z) + pad;
  const w = L + Math.ceil(box[2] * z) + pad, h = T + Math.ceil(box[3] * z) + pad;
  const cw = Math.max(1, Math.ceil(w * dpr)), ch = Math.max(1, Math.ceil(h * dpr));
  const canvas = old && old.canvas.width >= cw && old.canvas.height >= ch && old.canvas.width <= cw * 1.5 && old.canvas.height <= ch * 1.5
    ? old.canvas : document.createElement('canvas');
  if (canvas !== (old && old.canvas)) { canvas.width = cw; canvas.height = ch; }
  const c = canvas.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, canvas.width, canvas.height);
  // O anchor cai exatamente em (L, T) dentro da imagem
  c.setTransform(dpr, 0, 0, dpr, (L - anchor[0]) * dpr, (T - anchor[1]) * dpr);
  const saved = ctx, rec = [];
  setContext(c); live.rec = rec;
  try { draw(); } finally { live.rec = null; setContext(saved); }
  if (old) { pixels -= old.px; if (old.canvas !== canvas) free(old.canvas); }
  const e = { canvas, sig, zoom: z, dpr, L, T, ax: anchor[0], ay: anchor[1], rec, used: frame, px: canvas.width * canvas.height };
  entries.set(key, e);
  pixels += e.px;
  evict();
  return e;
}

// Carimba a imagem (k = escala, 1 = nítida) e redesenha as partes animadas
function blit(e, anchor, k) {
  e.used = frame;
  const dpr = view.dpr, cw = e.canvas.width / dpr, ch = e.canvas.height / dpr;
  if (k === 1) {
    // alinha ao pixel físico: sem borrão ao mover a câmera
    const x = Math.round((anchor[0] - e.L) * dpr) / dpr, y = Math.round((anchor[1] - e.T) * dpr) / dpr;
    ctx.drawImage(e.canvas, x, y, cw, ch);
  } else {
    ctx.drawImage(e.canvas, anchor[0] - e.L * k, anchor[1] - e.T * k, cw * k, ch * k);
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
