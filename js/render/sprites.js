// =====================================================================
// SPRITES DE UNIDADES E RECURSOS
// Tudo é desenhado com formas simples, em "pixels locais": a origem
// (0, 0) é o pé da unidade e a escala do zoom já está aplicada.
// Para trocar por imagens no futuro, é aqui que se mexe.
// =====================================================================
import { TEAM_COLORS, TEAM_COLORS_DARK, CARRY_CAPACITY, WHEELBARROW, UNITS, FAR_ZOOM } from '../config.js';
import { G, cam, cityOn, shipTier } from '../state.js';
import { worldToScreen } from '../camera.js';
import { ctx, ellipse, poly, style } from './draw.js';
import { drawCached } from './cache.js';
import { shade } from './palette.js';
import { rng } from './materials.js';
import { treeKind, treeShape, goldStage } from './flora.js';
import { drawCarcass } from './fauna-art.js';
import { drawFigure, FIGURES } from './units-art.js';

const SKIN = '#e3b98f';
const CARRY_COLORS = { wood: '#8a5a2b', gold: '#f0c23a', stone: '#9d9a92', food: '#cc3b35' };

function circle(x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}
function line(x0, y0, x1, y1, color, width) {
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
}

// ---------------------------------------------------------------------
// RECURSOS
// Luz do alto à esquerda: o lado esquerdo/de cima das copas e rochas é
// mais claro, o direito/de baixo mais escuro. Variação por semente
// (flora.js), nunca Math.random().
// ---------------------------------------------------------------------
export function drawResource(r) {
  const [sx, sy] = worldToScreen(r.x + 0.5, r.y + 0.5);
  ctx.save(); ctx.translate(sx, sy); ctx.scale(cam.zoom, cam.zoom);
  if (r.type === 'tree') drawTree(r);
  if (r.type === 'gold') drawGoldMine(r);
  if (r.type === 'stone') drawStoneMine(r);
  if (r.type === 'berry') drawBerryBush(r);
  if (r.type === 'fish') drawFish(r);
  if (r.type === 'carcass') drawCarcass(r);
  ctx.restore();
}

// Com cache: uma imagem por variação (árvore: espécie × 4; ouro: forma × estágio;
// frutas: quantos cachos sobram). Todas as árvores iguais usam a mesma imagem.
const RES_BOX = { tree: [28, 64, 28, 12], gold: [22, 30, 22, 10], stone: [22, 30, 22, 10], berry: [18, 24, 18, 9] };
export function drawResourceCached(r) {
  if (!style.cache || r.type === 'fish' || r.type === 'carcass') return drawResource(r);   // cardume se mexe e carcaça estraga: fora do cache
  let v = '';
  if (r.type === 'tree') { const k = treeKind(r); v = k.species + k.v; }
  else if (r.type === 'gold' || r.type === 'stone') v = ((r.x + r.y) & 1) + '' + goldStage(r.amount);
  else if (r.type === 'berry') v = berryClusters(r) + '' + ((r.x * 3 + r.y) % 2);
  drawCached('res|' + r.type + v, 'r', worldToScreen(r.x + 0.5, r.y + 0.5), RES_BOX[r.type], () => drawResource(r));
}

// Bolhas de folhagem: sombra embaixo/direita, corpo, luz em cima/esquerda
function foliage(blobs, base, k = 1, shine = true) {
  const dark = shade(base, 0.72 * k), mid = shade(base, k), light = shade(base, (shine ? 1.25 : 1.18) * k), hi = shade(base, 1.5 * k);
  for (const [x, y, rad] of blobs) circle(x + rad * 0.22, y + rad * 0.2, rad, dark);
  for (const [x, y, rad] of blobs) circle(x - rad * 0.08, y - rad * 0.1, rad * 0.86, mid);
  for (const [x, y, rad] of blobs) circle(x - rad * 0.32, y - rad * 0.36, rad * 0.5, light);
  if (shine) for (const [x, y, rad] of blobs) if (rad > 4) circle(x - rad * 0.45, y - rad * 0.5, rad * 0.2, hi);
}

// Acácia: tronco fino que se abre em forquilha e copa larga e achatada, como um guarda-sol
function drawAcacia(t, v, rr) {
  const vv = v % 4, topY = -t.h * 0.72, bend = vv === 2 ? 4 : vv === 1 ? -2 : 0, base = '#6f8838', W = t.rx * 1.55;
  poly([[-2.4, 0], [2.4, 0], [1.3 + bend, topY], [-1.3 + bend, topY]], '#6e5539');
  poly([[0.5, 0], [2.4, 0], [1.3 + bend, topY], [0.3 + bend, topY]], '#4f3b27');
  ctx.strokeStyle = '#5a4430'; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(bend, topY + 3); ctx.lineTo(bend - W * 0.4, topY - 3); ctx.moveTo(bend, topY + 3); ctx.lineTo(bend + W * 0.4, topY - 5); ctx.stroke();
  const crown = (cx, cy, w) => {
    ellipse(cx + w * 0.08, cy + w * 0.1, w, w * 0.36, shade(base, 0.66 * t.tone));
    ellipse(cx, cy, w * 0.96, w * 0.32, shade(base, t.tone));
    for (let k = 0; k < 7; k++) circle(cx + (k - 3) * w * 0.27 + (rr() - 0.5) * 3, cy - w * 0.2 - rr() * 3, w * 0.17, shade(base, (1.04 + rr() * 0.1) * t.tone));
    ellipse(cx - w * 0.16, cy - w * 0.12, w * 0.62, w * 0.17, shade(base, 1.28 * t.tone));
  };
  if (vv === 3) crown(bend - W * 0.55, topY + 10, W * 0.6);   // 2ª copa, mais baixa e atrás
  crown(bend, topY - 2, W);
}

// Palmeira de oásis: tronco curvo com anéis e coroa de folhas arqueadas
function drawPalm(t, rr) {
  const bend = t.p.bend, h = t.h, seg = 9, X = f => bend * f * f, Y = f => -h * f;
  for (let i = 0; i < seg; i++) {
    const f0 = i / seg, f1 = (i + 1) / seg, w0 = 2.7 - f0 * 1.1, w1 = 2.7 - f1 * 1.1;
    poly([[X(f0) - w0, Y(f0)], [X(f0) + w0, Y(f0)], [X(f1) + w1, Y(f1)], [X(f1) - w1, Y(f1)]], i % 2 ? '#93724a' : '#7e603d');
    poly([[X(f0) + w0 * 0.2, Y(f0)], [X(f0) + w0, Y(f0)], [X(f1) + w1, Y(f1)], [X(f1) + w1 * 0.2, Y(f1)]], 'rgba(40,25,10,.28)');
  }
  const cx = X(1), cy = Y(1), n = 8, len = 13 + t.rx * 0.95;
  const fronds = [];
  for (let k = 0; k < n; k++) {
    const a = -Math.PI + 0.12 + (k / (n - 1)) * (Math.PI - 0.24) + (rr() - 0.5) * 0.18, l = len * (0.85 + rr() * 0.3);
    const ex = cx + Math.cos(a) * l, ey = cy + Math.sin(a) * l * 0.55 + Math.abs(Math.cos(a)) * l * 0.5;
    fronds.push({ ex, ey, qx: cx + Math.cos(a) * l * 0.55, qy: cy + Math.sin(a) * l * 0.75 - 4, up: Math.sin(a) });
  }
  fronds.sort((a, b) => b.up - a.up);   // as de trás (mais altas) primeiro
  for (const [col, w] of [['#2f6a2c', 3.2], ['#4f8f3a', 1.9]]) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
    for (const f of fronds) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(f.qx, f.qy, f.ex, f.ey); ctx.stroke(); }
  }
  ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = 1;   // folíolos
  for (const f of fronds) for (let j = 1; j <= 4; j++) {
    const s = j / 5, px = (1 - s) * (1 - s) * cx + 2 * s * (1 - s) * f.qx + s * s * f.ex, py = (1 - s) * (1 - s) * cy + 2 * s * (1 - s) * f.qy + s * s * f.ey;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (f.ex < cx ? -2.2 : 2.2), py + 3); ctx.stroke();
  }
  circle(cx - 1.4, cy + 2.4, 1.7, '#5b3d20'); circle(cx + 1.6, cy + 2.8, 1.7, '#4a3018');
}

// Arbusto seco: touceira baixa de tufos amarelados com gravetos
function drawScrub(t, rr) {
  const n = t.p.n, w = t.rx * 1.35;
  ctx.strokeStyle = '#6b5a3a'; ctx.lineWidth = 1; ctx.lineCap = 'round';
  for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo((rr() - 0.5) * 4, 0); ctx.lineTo((k - 2) * w * 0.45, -t.h * (0.7 + rr() * 0.5)); ctx.stroke(); }
  const blobs = [];
  for (let k = 0; k < n; k++) { const f = n > 1 ? k / (n - 1) : 0.5, r = 4.2 + rr() * 2.8; blobs.push([(f - 0.5) * w * 1.7, -r * 0.9 - rr() * t.h * 0.45, r]); }
  blobs.sort((a, b) => a[1] - b[1]);
  foliage(blobs, '#928a45', t.tone, false);
}

function drawTree(r) {
  const { species, v } = treeKind(r), t = treeShape(species, v), rr = rng(t.seed);
  ellipse(1, 1, t.rx * 0.55, 2.6, 'rgba(0,0,0,.28)');   // contato; a sombra projetada vem do passe de sombras
  const top = -t.h, L = t.lean;
  if (species === 'pine') {
    // tronco curto, 4 andares de galhos (metade esquerda clara, direita escura)
    const tw = t.p.trunk; ctx.fillStyle = '#4e331d'; ctx.fillRect(-tw / 2, -10, tw, 10);
    const tiers = t.p.n;
    for (let i = 0; i < tiers; i++) {
      const f = i / tiers, y0 = -8 - f * (t.h - 14), w = t.rx * (1 - f * 0.62), hgt = (t.h - 6) / tiers + 7, x = L * f;
      const g = shade('#25573a', t.tone * (0.9 + f * 0.14));
      poly([[x - w, y0], [x, y0 + 3], [x + L * 0.2, y0 - hgt]], shade(g, 1.12));
      poly([[x, y0 + 3], [x + w, y0], [x + L * 0.2, y0 - hgt]], shade(g, 0.74));
      line(x - w * 0.7, y0 - 1, x - w * 0.15, y0 - hgt * 0.45, shade(g, 1.35), 1);   // brilho num galho
    }
  } else if (species === 'acacia') drawAcacia(t, v, rr);
  else if (species === 'palm') drawPalm(t, rr);
  else if (species === 'scrub') drawScrub(t, rr);
  else if (species === 'birch') {
    // bétula: tronco claro com marcas escuras, copa alta e estreita
    ctx.fillStyle = '#ded8c8'; ctx.fillRect(-1.6 + L * 0.1, -22, 3.2, 22);
    ctx.fillStyle = '#a9a291'; ctx.fillRect(0.6 + L * 0.1, -22, 1, 22);          // lado na sombra
    ctx.fillStyle = '#3a342c';
    for (let k = 0; k < 4; k++) ctx.fillRect(-1.6 + L * 0.1, -4 - k * 5 - rr() * 2, 1.4 + rr() * 1.2, 0.9);
    const blobs = [];
    const nb = t.p.n;
    for (let k = 0; k < nb; k++) {
      const f = k / (nb - 1), y = -21 - f * (t.h - 28), w = t.rx * Math.sin(Math.PI * (0.25 + f * 0.7));
      blobs.push([L * f + (rr() - 0.5) * w * 0.7, y, 4.5 + w * 0.62]);
    }
    foliage(blobs, '#3f7633', t.tone, false);
  } else {
    // carvalho: 4 perfis (v0 redondo, v1 largo e baixo, v2 duas massas, v3 alto e estreito, tronco curvo)
    const vv = v % 4, cy = top + t.rx * 0.9 - (vv === 1 ? 10 : 0), blobs = [];   // v1 (larga e baixa): copa sobe para o tronco aparecer
    const bend = vv === 3 ? 3.2 : 0;   // tronco do alto e estreito entorta
    const th = Math.max(15, -cy - t.rx * 0.25);   // tronco chega até a copa, mesmo nas altas
    poly([[-3.2, 0], [3.2, 0], [1.9 + bend, -th], [-1.9 + bend, -th]], '#5a3b22');
    poly([[0.5, 0], [3.2, 0], [1.9 + bend, -th], [0.5 + bend, -th]], '#45301c');
    if (vv === 2) {
      for (const [ox, oy, k2] of [[-0.5, 0.15, 0.8], [0.52, -0.1, 0.95]]) {
        const cx = L + ox * t.rx;
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 + rr() * 0.5, d = t.rx * k2 * (0.3 + rr() * 0.2);
          blobs.push([cx + Math.cos(a) * d, cy + oy * t.rx + Math.sin(a) * d * 0.7, t.rx * k2 * (0.4 + rr() * 0.1)]);
        }
        blobs.push([cx, cy + oy * t.rx - t.rx * 0.15, t.rx * k2 * 0.5]);
      }
    } else {
      const sx = vv === 1 ? 1.35 : vv === 3 ? 0.7 : 1, sy = vv === 1 ? 0.5 : vv === 3 ? 1.05 : 0.7;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + rr() * 0.5, d = t.rx * (0.45 + rr() * 0.25);
        blobs.push([L + bend + Math.cos(a) * d * sx, cy + Math.sin(a) * d * sy, t.rx * (vv === 3 ? 0.5 : 0.42) * (0.9 + rr() * 0.3)]);
      }
      blobs.push([L + bend, cy - t.rx * 0.2, t.rx * 0.55]);
    }
    blobs.sort((a, b) => a[1] - b[1]);   // as de trás primeiro
    foliage(blobs, '#2f6a31', t.tone);
  }
}

// Toco que fica quando a árvore acaba (decoração do chão; ver ground.js)
export function drawStump(g, x, y, k = 1) {
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x + 1, y + 1, 5 * k, 2.2 * k, 0, 0, 6.283); g.fill();
  g.fillStyle = '#5a3b22'; g.fillRect(x - 3.4 * k, y - 4 * k, 6.8 * k, 4 * k);
  g.fillStyle = '#45301c'; g.fillRect(x + 0.6 * k, y - 4 * k, 2.8 * k, 4 * k);
  g.fillStyle = '#c9a36a'; g.beginPath(); g.ellipse(x, y - 4 * k, 3.4 * k, 1.5 * k, 0, 0, 6.283); g.fill();
  g.strokeStyle = 'rgba(110,74,38,.8)'; g.lineWidth = 0.6 * k; g.beginPath(); g.ellipse(x, y - 4 * k, 1.8 * k, 0.8 * k, 0, 0, 6.283); g.stroke();
}

// Jazida de ouro: rocha quente (ocre-marrom, nunca o cinza das pedras de enfeite)
// com faces, veios e pepitas. Vai diminuindo com o estágio (flora.goldStage).
function drawGoldMine(r) {
  const stage = goldStage(r.amount), alt = (r.x + r.y) & 1, k = 0.72 + stage * 0.1;
  ellipse(0, 2, 16 * k, 6 * k, 'rgba(0,0,0,.25)');
  // Forma A: rocha larga e baixa. Forma B: rocha alta, de duas pontas, com veio vertical
  const P = alt ? [[-15, 0], [-11, -9], [-6, -22], [1, -12], [7, -21], [14, -5], [0, 4]]
                : [[-14, 0], [-9, -13], [0, -17], [8, -10], [14, -2], [11, 2], [-2, 4]];
  const S = P.map(([x, y]) => [x * k, y * k]);
  poly(S, '#8a7150');                                                  // corpo
  if (alt) {
    poly([S[3], S[4], S[5], S[6], [2 * k, -3 * k]], '#665238');          // face à direita (sombra)
    poly([S[0], S[1], S[2], S[3], [-3 * k, -4 * k]], '#a68a62');         // face à esquerda (luz)
  } else {
    poly([S[2], S[3], S[4], S[5], [2 * k, -2 * k]], '#665238');
    poly([S[0], S[1], S[2], [-3 * k, -6 * k]], '#a68a62');
  }
  // veios dourados
  ctx.strokeStyle = '#d9a72a'; ctx.lineWidth = 1.6 * k; ctx.lineCap = 'round';
  ctx.beginPath();
  if (alt) { ctx.moveTo(-8 * k, -3 * k); ctx.lineTo(-7 * k, -11 * k); ctx.lineTo(-4 * k, -16 * k); ctx.moveTo(4 * k, -3 * k); ctx.lineTo(5 * k, -9 * k); ctx.lineTo(8 * k, -15 * k); }
  else { ctx.moveTo(-10 * k, -4 * k); ctx.lineTo(-4 * k, -9 * k); ctx.lineTo(1 * k, -7 * k); ctx.lineTo(6 * k, -11 * k); ctx.moveTo(-2 * k, -2 * k); ctx.lineTo(4 * k, -4 * k); }
  ctx.stroke();
  // pepitas: menos conforme acaba
  const N = (alt ? [[-9, -5, 2.6], [-5, -14, 2.3], [3, -7, 3], [7, -15, 2.4], [-1, -2, 2.8], [10, -3, 2.2], [-12, -1, 2]]
                 : [[-7, -6, 2.8], [-1, -11, 2.4], [5, -4, 3], [9, -7, 2.3], [-4, -1, 2.6], [2, 0, 2.2], [-10, -2, 2]]).slice(0, 2 + stage * 2);
  for (const [x, y, rad] of N) {
    circle(x * k + 0.5, y * k + 0.6, rad * k, '#8a6410');
    circle(x * k, y * k, rad * k, '#f5c623');
    circle(x * k - rad * 0.35 * k, y * k - rad * 0.35 * k, rad * 0.42 * k, '#fff3b0');   // brilho
  }
  if (stage >= 2) { const sx = alt ? -1 : 1; circle(13 * k * sx, 2 * k, 2.2, '#f0c23a'); circle(15.5 * k * sx, 1 * k, 1.6, '#f5c623'); }   // pepitas soltas no chão
}

// Jazida de pedra: bloco claro e quente (cinza-areia, nunca o cinza-frio com
// musgo das pedras de enfeite), com faces cortadas retas, marcas de cinzel e
// blocos já talhados ao pé. Diminui com o estágio, como o ouro.
function drawStoneMine(r) {
  const stage = goldStage(r.amount), alt = (r.x + r.y) & 1, k = 0.72 + stage * 0.1;
  ellipse(0, 2, 16 * k, 6 * k, 'rgba(0,0,0,.25)');
  // Forma A: bloco cheio. Forma B: laje alta com um degrau quebrado no topo
  const P = alt ? [[-13, 0], [-14, -10], [-6, -20], [2, -14], [8, -21], [14, -9], [13, 1]]
                : [[-14, 0], [-11, -14], [1, -17], [10, -12], [15, -3], [11, 2], [-2, 4]];
  const S = P.map(([x, y]) => [x * k, y * k]);
  const top = alt ? [1 * k, -7 * k] : [-1 * k, -9 * k];                                          // aresta do corte
  poly(S, '#a59d8e');                                                    // corpo
  poly([S[2], S[3], S[4], S[5], S[6], top], '#867e70');                   // face à direita (sombra)
  poly([S[0], S[1], S[2], top, S[6]], '#c4bcab');                        // face à esquerda (luz)
  // juntas e marcas de cinzel: linhas retas, é pedreira e não rocha solta
  ctx.strokeStyle = '#6c6558'; ctx.lineWidth = 1 * k; ctx.lineCap = 'round';
  ctx.beginPath();
  if (alt) {   // rachaduras em diagonal e o degrau quebrado
    ctx.moveTo(-12 * k, -4 * k); ctx.lineTo(-4 * k, -13 * k);
    ctx.moveTo(2 * k, -14 * k); ctx.lineTo(5 * k, -6 * k); ctx.lineTo(12 * k, -4 * k);
    ctx.moveTo(-3 * k, -8 * k); ctx.lineTo(3 * k, -9 * k);
  } else {
    ctx.moveTo(-12 * k, -6 * k); ctx.lineTo(-2 * k, -5 * k);
    ctx.moveTo(-7 * k, -12 * k); ctx.lineTo(-6 * k, -5.5 * k);
    ctx.moveTo(2 * k, -4 * k); ctx.lineTo(12 * k, -6 * k);
    ctx.moveTo(6 * k, -12 * k); ctx.lineTo(7 * k, -5 * k);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,250,235,.55)'; ctx.lineWidth = 0.8 * k;
  ctx.beginPath(); ctx.moveTo(-11 * k, -9 * k); ctx.lineTo(-8 * k, -9.5 * k); ctx.moveTo(-4 * k, -14 * k); ctx.lineTo(-1 * k, -15 * k); ctx.stroke();
  // blocos talhados ao pé (menos conforme acaba)
  const B = (alt ? [[9, 3, 4.4], [-9, 1, 3.2], [-1, 5, 3.8], [14, 0, 2.6]] : [[-10, 2, 4.2], [11, 1, 3.6], [3, 4, 3.4], [-4, 5, 3]]).slice(0, 1 + stage);
  for (const [x, y, w] of B) {
    const X = x * k, Y = y * k, W = w * k, H = w * 0.7 * k;
    poly([[X - W, Y], [X, Y + W * 0.5], [X, Y + W * 0.5 - H], [X - W, Y - H]], '#b3ab9b');
    poly([[X, Y + W * 0.5], [X + W, Y], [X + W, Y - H], [X, Y + W * 0.5 - H]], '#8e8678');
    poly([[X - W, Y - H], [X, Y + W * 0.5 - H], [X + W, Y - H], [X, Y - W * 0.5 - H]], '#d6cfbf');
  }
}

// Arbusto de frutas: folhagem cheia e cachos vermelhos (um cacho a cada 25 de comida)
const berryClusters = r => Math.max(0, Math.min(6, Math.ceil(r.amount / 25)));
function drawBerryBush(r) {
  const alt = (r.x * 3 + r.y) % 2;
  ellipse(0, 2, 12, 5, 'rgba(0,0,0,.22)');
  // Forma A: arbusto alto e redondo. Forma B: baixo e largo, em fileira
  foliage(alt ? [[-10, -3, 5], [-3, -5, 6], [5, -4, 6], [11, -2, 4.5], [0, -10, 5]]
              : [[-4, -6, 5.5], [4, -7, 5.5], [0, -12, 6.5], [-1, -17, 4.5], [3, -16, 4]], '#2f6b32');
  const spots = alt ? [[-10, -5], [-3, -10], [4, -8], [10, -4], [-5, -1], [3, -2]]
                    : [[-6, -8], [4, -9], [-2, -15], [6, -13], [-5, -3], [2, -4]];
  for (let i = 0; i < berryClusters(r); i++) {
    const [x, y] = spots[i];
    for (const [dx, dy] of [[0, 0], [2.2, 0.8], [0.9, 2.1]]) {
      circle(x + dx + 0.4, y + dy + 0.4, 1.7, '#7e1418');
      circle(x + dx, y + dy, 1.7, '#d8323a');
      circle(x + dx - 0.6, y + dy - 0.6, 0.6, '#ffb3a8');
    }
  }
}

// Cardume: sombra na água, peixes que ondulam (3 com muita comida, 2, 1), barbatana e bolhas
function drawFish(r) {
  const n = r.amount > 230 ? 3 : r.amount > 110 ? 2 : 1, t = G.time * 1.6 + r.x * 1.7 + r.y;
  ellipse(0, 1, 15, 7, 'rgba(10,45,70,.28)');
  const slots = [[-6, -1], [6, 1], [0, 4]];
  for (let i = 0; i < n; i++) {
    const [bx, by] = slots[i], x = bx + Math.sin(t + i * 2.1) * 2.5, y = by + Math.cos(t * 0.8 + i) * 1.2, d = Math.cos(t + i * 2.1) >= 0 ? 1 : -1;
    ellipse(x, y + 1.5, 5.2, 2.1, 'rgba(20,70,100,.35)');
    ellipse(x, y, 4.6, 1.9, '#9fc7d6');
    ellipse(x - d * 0.6, y - 0.7, 3.4, 0.9, '#d9eef5');
    poly([[x - d * 4, y], [x - d * 7, y - 2], [x - d * 7, y + 2]], '#7fb0c4');
    circle(x + d * 2.7, y - 0.3, 0.55, '#16303c');
    if (i === 0) poly([[x - 1, y - 1.5], [x + 1.4, y - 1.5], [x + 0.2, y - 4.4]], '#4a7f94');   // barbatana fora da água
  }
  for (let k = 0; k < 3; k++) {
    const p = (G.time * 0.7 + k * 0.33 + r.x * 0.1) % 1;
    ctx.globalAlpha = 0.65 * (1 - p); circle(Math.sin(k * 2.3 + r.y) * 7, 1 - p * 9, 0.8 + p * 1.1, '#e8f6fb'); ctx.globalAlpha = 1;
  }
  ctx.globalAlpha = 0.35 * (1 - ((G.time * 0.5 + r.y) % 1)); ellipse(0, 2, 8 + ((G.time * 0.5 + r.y) % 1) * 9, 3.5 + ((G.time * 0.5 + r.y) % 1) * 4, '#ffffff'); ctx.globalAlpha = 1;
}

// Barco de pesca: 3 visuais (Eras I–II canoa com remo, III–IV barco de vela e rede, V casco reforçado com lanterna).
// Proa para a direita (a unidade vira para a esquerda com scale(-1, 1)); cor do time na vela/flâmula.
function drawFishBoat(u, color, era) {
  const bob = Math.sin(G.time * 2.2 + (u.id || 0)) * 0.8 + (u.walking ? Math.sin(G.time * 7 + (u.id || 0)) * 0.5 : 0);
  ctx.globalAlpha = 0.5; ellipse(0, 2, 17, 6.5, '#ffffff'); ctx.globalAlpha = 1;
  ellipse(0, 2.5, 13, 4, 'rgba(10,40,70,.35)');
  if (u.walking) { ctx.globalAlpha = 0.4; ellipse(-15, 2.5, 7, 2.5, '#ffffff'); ctx.globalAlpha = 1; }
  ctx.translate(0, bob);
  const nets = cityOn(u.team, 'nets'), wide = cityOn(u.team, 'hull'), sails = cityOn(u.team, 'sails');   // pesquisas da Doca
  const big = era >= 3, top = era >= 5, L = (big ? 15 : 12) + (wide ? 2 : 0), hw = wide ? 1.8 : 0, hull = top ? '#5a3f2a' : big ? '#8a6038' : '#a3815a';
  poly([[-L, -5], [L + 4, -8], [L - 1, 2.5 + hw], [-L + 3, 3.5 + hw]], shade(hull, 0.62));        // casco (lado de baixo)
  poly([[-L, -5], [L + 4, -8], [L + 1, -4.5], [-L + 2, -2]], shade(hull, 1.12));        // borda de cima
  if (top) poly([[-L + 1, -3.4], [L + 2, -5.6], [L + 1.4, -4.4], [-L + 1.6, -2.6]], '#d8b25a');   // friso dourado
  if (!big) {   // canoa: remo na água
    ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-2, -7); ctx.lineTo(4 + Math.sin(G.time * 4 + (u.id || 0)) * (u.walking ? 2 : 0.6), 4); ctx.stroke();
    poly([[3, 3], [6.4, 4], [4.4, 6.4]], '#6a4a2a');
    poly([[L + 4, -8], [L + 7, -11], [L + 4, -6]], shade(hull, 1.05));                   // proa levantada
  } else {      // mastro, vela com a cor do time, rede
    ctx.strokeStyle = '#5a4128'; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(2, -4); ctx.lineTo(2, -26); ctx.stroke();
    if (sails) {   // Velas de pano: mastro mais alto, vela maior e uma vela de proa
      ctx.beginPath(); ctx.moveTo(2, -26); ctx.lineTo(2, -31); ctx.stroke();
      poly([[2.6, -30], [2.6, -9], [15, -11]], color); poly([[2.6, -30], [2.6, -9], [5.4, -9.4]], shade(color, 0.78));
      poly([[L + 2, -9], [3.6, -27], [3.6, -11]], shade(color, 1.12));
    } else { poly([[2.6, -25], [2.6, -9], [13, -11]], color); poly([[2.6, -25], [2.6, -9], [5, -9.4]], shade(color, 0.78)); }
    poly([[-L + 1, -4], [-6, -6], [-6, -1], [-L + 3, 1]], '#d6c9a2');                     // rede
    if (top) { circle(-L + 1, -9, 1.7, '#ffe9a0'); ctx.strokeStyle = '#d8b25a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-L + 1, -4); ctx.lineTo(-L + 1, -8); ctx.stroke(); }
    else poly([[2, -26], [2, -21.5], [-4, -23.8]], color);
  }
  if (cityOn(u.team, 'trawl')) {   // Pesca de arrasto: guincho na popa e rede puxada atrás
    poly([[-L + 1, -3], [-L - 7, -1], [-L - 11, 2.5], [-L - 4, 4]], '#cdbf94'); poly([[-L - 3, -0.6], [-L - 7, 2.5]], '#8a7a54');
    ctx.strokeStyle = '#8a7a54'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-L - 2, 0.2); ctx.lineTo(-L - 8, -0.2); ctx.moveTo(-L - 2, 2.2); ctx.lineTo(-L - 9, 2); ctx.stroke();
    poly([[-L + 1, -9], [-L + 5, -9], [-L + 5, -4.5], [-L + 1, -4.5]], '#4a3622'); circle(-L + 3, -9.5, 2.2, '#7a6040');
  }
  if (nets && !big) poly([[-L + 1, -4.5], [-5, -6.5], [-5, -1.5], [-L + 3, 0.5]], '#d6c9a2');   // canoa: rede de linho a bordo
  if (u.carry > 0) for (let k = 0; k < Math.min(4, 1 + Math.floor(u.carry / 5)); k++) ellipse(-5 + k * 3.4, -5.5 - (k % 2), 2.6, 1.1, k % 2 ? '#9fc7d6' : '#d9eef5');   // peixe a bordo
}

// Galé: navio de guerra a remo e vela, um desenho por nível (não por era). Proa com esporão para a direita.
//   0 Galé: casco baixo, uma vela quadrada, escudos na borda
//   1 Galé de guerra: casco mais alto, castelo de proa com balista, vela maior com faixa
//   2 Galeaça: casco de dois andares, castelo de popa, duas velas latinas e dourado discreto
const HULLS = [
  { L: 21, h: 8,  wood: '#94683c', oars: 5 },
  { L: 25, h: 10, wood: '#7d5531', oars: 6 },
  { L: 29, h: 13, wood: '#6a472b', oars: 7 },
];
function drawGalley(u, color, tier) {
  const { L, h, wood, oars } = HULLS[tier], id = u.id || 0, t = G.time;
  const bob = Math.sin(t * 1.9 + id) * 0.7, row = u.walking ? t * 5 + id : 0.6;
  shipWater(u, L);
  ctx.translate(0, bob);
  const lit = shade(wood, 1.18), mid = shade(wood, 0.92), dark = shade(wood, 0.6), deck = shade('#c29a63', 0.92);
  // convés (visto de cima) e borda de trás
  poly([[-L, -h - 2], [L - 2, -h - 3], [L + 4, -h - 5], [L - 3, -h + 1.5], [-L + 2, -h + 2.5]], deck);
  line(-L, -h - 2, L + 3, -h - 4.6, dark, 1.4);
  // mastros e velas ficam atrás da borda da frente
  const wind = Math.sin(t * 1.6 + id) * 0.8;
  if (tier === 0) mast(-1, -h, 27, color, 17, wind, false);
  else if (tier === 1) mast(-3, -h, 32, color, 21, wind, true);
  else { lateen(8, -h, 28, color, 15, wind); lateen(-8, -h, 35, color, 19, wind); }
  // castelo de popa
  const sternH = [4, 7, 11][tier];
  poly([[-L - 1, -h - 1], [-L + 8, -h], [-L + 8, -h - sternH], [-L - 2.5, -h - sternH - 2]], mid);
  poly([[-L - 2.5, -h - sternH - 2], [-L + 8, -h - sternH], [-L + 7, -h - sternH - 2.4], [-L - 1.5, -h - sternH - 4]], lit);
  if (tier === 2) { for (const x of [-L + 0.6, -L + 3.8]) { ctx.fillStyle = '#ffdf8a'; ctx.fillRect(x, -h - 8, 1.9, 3); } line(-L - 2.2, -h - sternH - 1.6, -L + 8, -h - sternH + 0.4, '#d8b25a', 1.2); }
  // costado: luz em cima, sombra embaixo
  poly([[-L - 1, -h - 1], [L - 1, -h + 0.5], [L + 5, -h - 4], [L + 1, 0.5], [-L + 5, 2.6], [-L + 1, 0]], mid);
  poly([[-L - 1, -h - 1], [L - 1, -h + 0.5], [L + 5, -h - 4], [L + 4, -h - 1.4], [L - 1, -h + 3], [-L - 0.6, -h + 1.6]], lit);
  poly([[-L + 0.6, -2], [L + 1.8, -1.8], [L + 1, 0.5], [-L + 5, 2.6], [-L + 1, 0]], dark);
  if (tier === 2) { line(-L - 0.4, -h + 4.6, L + 2, -h + 5.6, '#d8b25a', 1.1); line(-L, -4.4, L + 2.2, -3.8, shade(wood, 0.72), 1); }
  // esporão na linha d'água
  poly([[L + 1.4, -3.4], [L + 9 + tier, -1.4], [L + 1, 0.4]], tier ? '#9aa1a8' : '#8d7a55');
  // escudos na borda, na cor do time com umbo claro
  const n = 4 + tier;
  for (let k = 0; k < n; k++) {
    const x = -L + 12 + k * (L * 2 - 20) / (n - 1), y = -h + 2.3 + (tier ? 0.4 : 0);
    circle(x + 0.4, y + 0.5, 2.7, 'rgba(20,14,8,.45)'); circle(x, y, 2.5, k % 2 ? '#efe4c8' : color); circle(x - 0.2, y - 0.2, 0.8, k % 2 ? color : '#efe4c8');
  }
  const near = cam.zoom >= 0.7;   // de longe saem as pás dos remos e a tripulação
  shipOars(u, L, oars, row, near);
  // proa: castelo com balista (níveis 1 e 2)
  if (tier) {
    const fx = L - 10, fy = -h - 4;
    poly([[fx, -h + 0.6], [L + 1, -h - 1], [L + 1.6, fy - 2], [fx, fy]], mid); poly([[fx, fy], [L + 1.6, fy - 2], [L, fy - 3.8], [fx + 1, fy - 2]], lit);
    const k = u.attackAnim > 0 ? 1.6 : 0;
    line(fx + 2 - k, fy - 4, fx + 11 - k, fy - 6, '#4b3420', 1.8);
    ctx.strokeStyle = tier === 2 ? '#c4cad1' : '#6b4a2b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(fx + 6 - k, fy - 10); ctx.quadraticCurveTo(fx + 11 - k, fy - 5.6, fx + 7 - k, fy - 1.4); ctx.stroke();
  } else if (u.attackAnim > 0) { line(L - 8, -h - 9, L - 1, -h - 10, '#6b4a2b', 1.2); }
  // tripulação no convés
  if (near) for (const x of tier === 2 ? [-L + 3, 0, L - 14] : [-L + 4, L - 12]) { const y = x < -L + 6 ? -h - sternH - 3 : -h - 0.5; ctx.fillStyle = color; ctx.fillRect(x - 1.6, y - 5, 3.4, 5); circle(x, y - 6.6, 1.7, SKIN); }
  sternFlag(L, h + sternH, color, id);
}
// Partes comuns aos navios de guerra: sombra na água, espuma do casco e esteira
function shipWater(u, L) {
  ellipse(3, 3, L + 3, 7.5, 'rgba(10,40,70,.34)');
  ctx.globalAlpha = 0.45; ellipse(0, 2.2, L + 1, 5.6, '#ffffff'); ctx.globalAlpha = 1;
  ellipse(0, 1.6, L - 1, 4.6, 'rgba(24,72,104,.75)');
  if (u.walking) { ctx.globalAlpha = 0.4; ellipse(-L - 5, 2.4, 9, 2.6, '#ffffff'); ellipse(L + 5, 1.5, 4, 1.6, '#ffffff'); ctx.globalAlpha = 1; }
}
// remos: entram e saem da água
function shipOars(u, L, oars, row, near) {
  ctx.lineCap = 'round';
  for (let k = 0; k < oars; k++) {
    const x = -L + 9 + k * (L * 2 - 17) / (oars - 1), a = Math.sin(row + k * 0.16) * (u.walking ? 3.4 : 0.8);
    line(x, -3.4, x - 4 + a, 5.4 - Math.max(0, Math.cos(row)) * (u.walking ? 1.6 : 0), '#c9a46e', 1.1);
    if (near) ellipse(x - 4 + a, 5.4 - Math.max(0, Math.cos(row)) * (u.walking ? 1.6 : 0), 1.5, 0.8, '#e2c793');
  }
}
// flâmula na popa (top = altura do castelo de popa)
function sternFlag(L, top, color, id) {
  line(-L - 1, -top - 3, -L - 2, -top - 13, '#4b3420', 1.1);
  const w = Math.sin(G.time * 4 + id) * 1.2;
  poly([[-L - 2, -top - 13], [-L - 11, -top - 11 + w], [-L - 1.6, -top - 8.4]], color);
}
// Navio de cerco: casco largo e pesado, vela só na popa, a máquina domina o convés da frente.
//   0 Catapulta naval: casco claro, plataforma de tábuas com a catapulta
//   1 Navio-canhão: casco escuro com cintas de ferro, amurada fechada e um canhão grande na proa
const SIEGE_HULLS = [{ L: 26, h: 10, wood: '#8a6038', oars: 5 }, { L: 29, h: 13, wood: '#5b3f2a', oars: 6 }];
function drawSiegeShip(u, color, tier) {
  const { L, h, wood, oars } = SIEGE_HULLS[tier], id = u.id || 0, t = G.time, near = cam.zoom >= 0.7;
  shipWater(u, L);
  ctx.translate(0, Math.sin(t * 1.5 + id) * 0.6);
  const lit = shade(wood, 1.2), mid = shade(wood, 0.94), dark = shade(wood, 0.6), iron = '#4a4e55';
  // convés
  poly([[-L, -h - 3], [L - 4, -h - 4], [L + 3, -h - 4], [L - 3, -h + 1.5], [-L + 2, -h + 2.5]], shade('#c29a63', 0.92));
  line(-L, -h - 3, L + 2, -h - 4.6, dark, 1.6);
  // mastro na popa, vela recolhida para trás da máquina
  if (tier) lateen(-L + 13, -h - 2, 33, color, 18, Math.sin(t * 1.6 + id) * 0.8);
  else mast(-L + 12, -h - 1, 29, color, 17, Math.sin(t * 1.6 + id) * 0.8, true);
  // castelo de popa
  const S = [6, 9][tier];
  poly([[-L - 1, -h - 1], [-L + 9, -h], [-L + 9, -h - S], [-L - 2.5, -h - S - 2]], mid);
  poly([[-L - 2.5, -h - S - 2], [-L + 9, -h - S], [-L + 8, -h - S - 2.4], [-L - 1.5, -h - S - 4]], lit);
  if (tier) for (const x of [-L + 1, -L + 4.6]) { ctx.fillStyle = '#ffdf8a'; ctx.fillRect(x, -h - 6.6, 2, 3); }
  // a máquina fica no convés, atrás da borda da frente
  const shot = u.attackAnim > 0;
  ctx.save();
  if (!tier) {
    ctx.translate(8, -h);
    poly([[-13, 1], [13, 0], [12, -3], [-12, -2.2]], '#a67c4a'); ctx.fillStyle = '#6b4a2b'; ctx.fillRect(-12, -1.4, 24, 1.4);   // plataforma
    line(-7, -2, 2, -17, '#5f4125', 2.6); line(10, -2, 2, -17, '#7a5530', 2.6); line(-4, -7, 7.6, -7, '#7a5530', 1.8);             // cavalete
    ctx.translate(2, -16); ctx.rotate(shot ? -1.9 : u.cooldown > 1 ? -0.2 : -0.5);
    line(-17, 0, 7, 0, '#5a3b22', 3); ctx.fillStyle = '#4b4038'; ctx.fillRect(4.5, -1, 6, 6.5);                                   // braço e contrapeso
    ellipse(-17, -1.6, 4, 2.4, '#4b3420'); if (!shot) circle(-17, -3.8, 2.8, '#9a9288');                                          // concha e pedra
  } else {
    ctx.translate(10 - (shot ? 3 : 0), -h - 3);
    ctx.fillStyle = '#6b4a2b'; ctx.beginPath(); ctx.roundRect(-10, -4, 17, 6, 1.5); ctx.fill();                                  // carreta
    ctx.rotate(-0.12);
    ctx.fillStyle = '#33363b'; ctx.beginPath(); ctx.roundRect(-13, -12, 31, 9, 3.6); ctx.fill();                                   // cano
    ctx.fillStyle = '#5c6168'; ctx.fillRect(-10, -11.4, 26, 2);                                                                    // brilho em cima
    ctx.fillStyle = '#d8b25a'; for (const x of [-8, 2, 13]) ctx.fillRect(x, -12.6, 2.4, 10.2);                                     // aros de bronze
    circle(18, -7.5, 3.6, '#141618');
    if (u.attackAnim > 0.15) { circle(24, -7.8, 5.5, '#ffb347'); circle(23, -7.8, 3, '#fff1c4'); }
  }
  ctx.restore();
  // costado
  poly([[-L - 1, -h - 1], [L - 1, -h + 0.5], [L + 4, -h - 3], [L + 2, 0.5], [-L + 5, 2.8], [-L + 1, 0]], mid);
  poly([[-L - 1, -h - 1], [L - 1, -h + 0.5], [L + 4, -h - 3], [L + 3.4, -h - 0.4], [L - 1, -h + 3.2], [-L - 0.6, -h + 1.8]], lit);
  poly([[-L + 0.6, -2], [L + 2.4, -1.8], [L + 2, 0.5], [-L + 5, 2.8], [-L + 1, 0]], dark);
  // faixa do time no costado e cintas de ferro (Navio-canhão)
  poly([[-L - 0.4, -h + 2.6], [L - 1, -h + 4], [L + 3, -h + 1], [L + 2.7, -h + 3], [L - 1, -h + 6.4], [-L, -h + 5]], color);
  if (tier) for (const x of [-L + 7, -4, L - 11]) line(x, -h + 0.6, x + 0.6, 1.4, iron, 2);
  else for (const x of [-L + 8, 0, L - 8]) line(x, -h + 0.6, x + 0.4, 1.2, dark, 1.2);
  shipOars(u, L, oars, u.walking ? t * 4 + id : 0.6, near);
  if (near) for (const x of [-L + 4, -6]) { const y = x < -L + 6 ? -h - S - 3 : -h - 0.5; ctx.fillStyle = color; ctx.fillRect(x - 1.6, y - 5, 3.4, 5); circle(x, y - 6.6, 1.7, SKIN); }
  sternFlag(L, h + S, color, id);
}
// Mastro com vela quadrada enfunada: metade clara (luz da esquerda), metade em sombra
function mast(x, y, H, color, W, wind, band) {
  line(x, y, x, y - H, '#4b3420', 2);
  const top = y - H + 3, bot = y - 6, a = x - W / 2, b = x + W / 2, belly = 4 + wind;
  ctx.fillStyle = shade('#efe4c8', 0.86); ctx.beginPath(); ctx.moveTo(a, top + 1); ctx.lineTo(b, top - 1); ctx.quadraticCurveTo(b + belly, (top + bot) / 2, b - 1, bot - 1); ctx.quadraticCurveTo(x + belly, bot + 2.4, a + 1, bot + 1); ctx.quadraticCurveTo(a + belly, (top + bot) / 2, a, top + 1); ctx.fill();
  ctx.fillStyle = '#f6eed8'; ctx.beginPath(); ctx.moveTo(a, top + 1); ctx.lineTo(x, top); ctx.quadraticCurveTo(x + belly, (top + bot) / 2, x, bot + 0.8); ctx.lineTo(a + 1, bot + 1); ctx.quadraticCurveTo(a + belly, (top + bot) / 2, a, top + 1); ctx.fill();
  // faixas na cor do time
  for (const [f, k] of band ? [[0.12, 0.2], [0.44, 0.24], [0.78, 0.18]] : [[0.3, 0.4]]) {
    const y0 = top + (bot - top) * f, y1 = y0 + (bot - top) * k, bend = v => belly * 2 * v * (1 - v);
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(a + bend(f), y0 + 0.8); ctx.lineTo(b + bend(f), y0 - 0.8); ctx.lineTo(b + bend(f + k), y1 - 0.8); ctx.lineTo(a + bend(f + k), y1 + 0.8); ctx.fill();
  }
  line(a - 1.5, top + 1.2, b + 1.5, top - 1.2, '#5a3f26', 1.8);
  poly([[x, y - H - 4], [x - 7, y - H - 2.4], [x, y - H]], color);
}
// Mastro com vela latina (triangular), na cor do time com barra clara
function lateen(x, y, H, color, W, wind) {
  line(x, y, x, y - H, '#4b3420', 2);
  const p = [x - W * 0.75, y - 7], q = [x + W * 0.45, y - H - 3], r = [x + W * 0.62, y - 6], b = 3 + wind;
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.quadraticCurveTo(r[0] + b, (q[1] + r[1]) / 2, ...r); ctx.quadraticCurveTo((p[0] + r[0]) / 2, y - 3.5, ...p); ctx.fill();
  ctx.fillStyle = shade(color === '#fff' ? '#ffffff' : color, 0.76); ctx.beginPath(); ctx.moveTo(...q); ctx.quadraticCurveTo(r[0] + b, (q[1] + r[1]) / 2, ...r); ctx.lineTo(r[0] - W * 0.34, r[1] + 0.8); ctx.fill();
  line(p[0] + W * 0.36, p[1] + 0.9, q[0] - W * 0.06, q[1] + 7, '#efe4c8', 2);
  line(p[0] - 1, p[1] + 1.4, q[0] + 1.4, q[1] - 2.4, '#5a3f26', 1.8);
}
// Transporte: casco largo e redondo, borda alta, sem arma; a carga aparece no convés (mais cheio, mais cabeças).
//   0 Transporte: barcaça de um mastro   1 Transporte grande: dois mastros   2 Nau: casco alto com castelos e dourado
const CARGO_HULLS = [{ L: 24, h: 10, wood: '#9a7346', oars: 4 }, { L: 28, h: 12, wood: '#86603a', oars: 5 }, { L: 32, h: 15, wood: '#6f4c2e', oars: 5 }];
function drawTransport(u, color, tier) {
  const { L, h, wood, oars } = CARGO_HULLS[tier], id = u.id || 0, t = G.time, near = cam.zoom >= 0.7, wind = Math.sin(t * 1.4 + id) * 0.8;
  shipWater(u, L);
  ctx.translate(0, Math.sin(t * 1.4 + id) * 0.6);
  const lit = shade(wood, 1.2), mid = shade(wood, 0.95), dark = shade(wood, 0.6);
  // porão aberto entre a borda de trás e a da frente
  poly([[-L, -h - 4], [L - 3, -h - 5], [L + 3, -h - 6], [L - 2, -h + 1], [-L + 2, -h + 2]], '#5a4027');
  line(-L, -h - 4, L + 2, -h - 6, lit, 2);
  if (tier === 0) mast(-3, -h, 30, color, 20, wind, false);
  else if (tier === 1) { mast(-11, -h, 33, color, 19, wind, true); mast(11, -h, 29, color, 17, wind, true); }
  else { mast(-13, -h, 36, color, 20, wind, true); mast(8, -h, 39, color, 23, wind, true); lateen(25, -h, 24, color, 12, wind); }
  // carga: cabeças em fila, na cor do time (de longe, só os vultos)
  const n = Math.min(9, Math.ceil((u.cargo ? u.cargo.length : 0) / 3 + 0.4 * !!(u.cargo && u.cargo.length)));
  for (let k = 0; k < n; k++) { const x = -L + 9 + k * (L * 2 - 18) / 8, y = -h - 0.5 - (k % 2) * 1.6; ctx.fillStyle = color; ctx.fillRect(x - 2, y - 4, 4, 5); circle(x, y - 5.6, 1.9, k % 3 ? '#b9bec4' : SKIN); }
  // castelo de popa (e de proa na Nau)
  const S = [4, 7, 11][tier];
  poly([[-L - 1, -h - 1], [-L + 8, -h], [-L + 8, -h - S], [-L - 2, -h - S - 2]], mid); poly([[-L - 2, -h - S - 2], [-L + 8, -h - S], [-L + 7, -h - S - 2.4], [-L - 1, -h - S - 4]], lit);
  if (tier === 2) {
    poly([[L - 9, -h], [L + 1, -h - 1], [L + 3, -h - 9], [L - 9, -h - 7]], mid); poly([[L - 9, -h - 7], [L + 3, -h - 9], [L + 1, -h - 11], [L - 8, -h - 9]], lit);
    for (const x of [-L + 1, -L + 4.4]) { ctx.fillStyle = '#ffdf8a'; ctx.fillRect(x, -h - 8, 2, 3); }
  }
  // costado bojudo: três tábuas e a faixa do time
  poly([[-L - 1, -h - 1], [L - 2, -h + 0.5], [L + 4, -h - 5], [L + 2.4, -2], [L - 4, 2.6], [-L + 6, 3.4], [-L + 0.6, 0]], mid);
  poly([[-L - 1, -h - 1], [L - 2, -h + 0.5], [L + 4, -h - 5], [L + 3.6, -h - 1.6], [L - 2, -h + 4], [-L - 0.6, -h + 2.4]], lit);
  poly([[-L + 0.4, -2.4], [L + 2, -2.4], [L - 4, 2.6], [-L + 6, 3.4], [-L + 0.6, 0]], dark);
  poly([[-L - 0.6, -h + 2.6], [L - 2, -h + 4.2], [L + 3.4, -h - 1], [L + 3.2, -h + 0.8], [L - 2, -h + 6.4], [-L - 0.4, -h + 4.6]], color);
  if (tier === 2) line(-L, -h + 5.6, L - 2, -h + 7.4, '#d8b25a', 1.1);
  for (const x of [-L + 9, -2, L - 11]) line(x, -h + 0.6, x + 0.5, 2.4, dark, 1.2);
  shipOars(u, L, oars, u.walking ? t * 4 + id : 0.6, near);
  if (near) { const x = -L + 3, y = -h - S - 3; ctx.fillStyle = color; ctx.fillRect(x - 1.6, y - 5, 3.4, 5); circle(x, y - 6.6, 1.7, SKIN); }   // timoneiro
  sternFlag(L, h + S, color, id);
}
function drawTransportFar(color, tier) {   // de longe: casco comprido e as velas
  const { L, h, wood } = CARGO_HULLS[tier];
  ctx.fillStyle = wood; ctx.fillRect(-L, -h - 2, L * 2 + 3, h + 4);
  for (let k = 0; k <= tier; k++) { const x = tier ? -L + 6 + k * (L * 2 - 24) / tier : -9; ctx.fillStyle = '#efe4c8'; ctx.fillRect(x, -h - 26, 14, 20); ctx.fillStyle = color; ctx.fillRect(x, -h - 19, 14, 7); }
}
function drawSiegeShipFar(color, tier) {   // de longe: casco, vela na popa e a máquina
  const { L, h, wood } = SIEGE_HULLS[tier];
  ctx.fillStyle = wood; ctx.fillRect(-L, -h, L * 2 + 3, h + 1);
  ctx.fillStyle = color; ctx.fillRect(-L + 3, -h - 26, 17, 20);
  if (tier) { ctx.fillStyle = '#2c2f33'; ctx.fillRect(-2, -h - 12, 30, 9); }
  else { ctx.fillStyle = '#5a3b22'; ctx.fillRect(6, -h - 17, 8, 17); ctx.fillRect(-6, -h - 17, 22, 4); }
}
function drawGalleyFar(color, tier) {   // de longe: casco e vela
  const { L, h, wood } = HULLS[tier];
  ctx.fillStyle = wood; ctx.fillRect(-L, -h, L * 2 + 3, h + 1);
  ctx.fillStyle = color; ctx.fillRect(-9, -h - 24 - tier * 3, 19 + tier * 3, 20 + tier * 3);
  ctx.fillStyle = '#efe4c8'; ctx.fillRect(-9, -h - 24 - tier * 3, 19 + tier * 3, 4);
}

// ---------------------------------------------------------------------
// UNIDADES
// ---------------------------------------------------------------------
export function drawUnit(u) {
  const [sx, sy] = worldToScreen(u.x, u.y);
  ctx.save(); ctx.translate(sx, sy); ctx.scale(cam.zoom, cam.zoom);

  if (G.selection.includes(u)) {
    ctx.strokeStyle = u.team ? '#ff7a6a' : '#fff'; ctx.lineWidth = 1.5;
    const r = UNITS[u.type].ship ? 2.6 : 1;
    ctx.beginPath(); ctx.ellipse(0, 0, 10 * r, 5 * r, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (u.alertAt && G.time - u.alertAt < 1.2 && u.team === 0) {   // alerta: inimigo à vista durante a marcha
    ctx.fillStyle = '#e0503c'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-2.4, -46); ctx.lineTo(2.4, -46); ctx.lineTo(1.4, -37); ctx.lineTo(-1.4, -37); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -33.5, 1.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  if (u.type === 'fishboat') { if (u.face < 0) ctx.scale(-1, 1); drawFishBoat(u, u.hitFlash > 0 ? '#fff' : TEAM_COLORS[u.team], u.era || (G.age ? G.age[u.team] : 1)); ctx.restore(); return; }
  const far = cam.zoom < FAR_ZOOM;
  if (UNITS[u.type].ship) {
    if (u.face < 0) ctx.scale(-1, 1);
    const c = u.hitFlash > 0 ? '#fff' : TEAM_COLORS[u.team], tier = u.tier ?? shipTier(u.team, u.type);
    if (u.type === 'transport') (far ? drawTransportFar(c, tier) : drawTransport(u, c, tier));
    else if (u.type === 'siegeship') (far ? drawSiegeShipFar(c, tier) : drawSiegeShip(u, c, tier));
    else if (far) drawGalleyFar(c, tier); else drawGalley(u, c, tier);
    ctx.restore(); return;
  }
  if (!far) ellipse(0, 0, 7, 3.5, 'rgba(0,0,0,.3)');   // de longe a sombra do chão (shadows.js) já basta
  if (FIGURES[u.type] && !far && !G.oldArt) {   // padrão novo (units-art.js)
    drawBuilderMark(u); ctx.restore();
    return drawFigure(u, u.hitFlash > 0 ? '#fff' : TEAM_COLORS[u.team], u.era || (G.age ? G.age[u.team] : 1), sx, sy);
  }
  if (u.face < 0) ctx.scale(-1, 1);   // vira para a esquerda

  const color = u.hitFlash > 0 ? '#fff' : TEAM_COLORS[u.team];
  if (far) { drawUnitFar(u, color); ctx.restore(); return; }
  const era = u.era || (G.age ? G.age[u.team] : 1);
  if (UNITS[u.type].elite) ctx.scale(1.2, 1.2);   // elites (Cidadela): maiores que a tropa comum (sprites finais na rodada B)
  if (u.type === 'cavalry' || u.type === 'horsearcher' || u.type === 'lancer' || u.type === 'royalknight') { drawCavalry(u, color, era); ctx.restore(); return; }
  if (u.type === 'scout') { drawScout(u, color, era); ctx.restore(); return; }
  if (u.type === 'catapult' || u.type === 'bombard') { drawSiege(u, color); ctx.restore(); return; }
  const step = Math.sin(G.time * 13 + u.id), legSwing = u.walking ? step * 2.6 : 0;
  ctx.strokeStyle = u.type === 'villager' && era === 1 ? '#7d6a4f' : '#3b2c20'; ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-2, -8); ctx.lineTo(-2 + legSwing, 0);
  ctx.moveTo(2, -8); ctx.lineTo(2 - legSwing, 0);
  ctx.stroke();
  if (u.walking) ctx.translate(0, -Math.abs(step) * 0.9);   // o corpo sobe a cada passo

  if (u.type === 'villager') drawVillager(u, color, era, u.walking ? step : 0);
  else if (u.type === 'champion') drawChampion(u, color);
  else if (u.type === 'soldier' || u.type === 'swordsman') drawSoldier(u, color, era);
  else if (u.type === 'healer') drawHealer(u, color);
  else if (u.type === 'priest') drawPriest(u, color);
  else if (u.type === 'arquebus') drawArquebus(u, color);
  else drawArcher(u, color, era);
  drawBuilderMark(u);
  ctx.restore();
}

// Encarregado de obras: martelinho em cima da cabeça
function drawBuilderMark(u) {
  if (!u.builder || u.team !== 0) return;
  line(-3, -36, 3, -30, '#8a5a2b', 1.6);
  ctx.fillStyle = '#c9ced4'; ctx.save(); ctx.translate(-3, -36); ctx.rotate(Math.PI / 4); ctx.fillRect(-4, -2, 8, 4); ctx.restore();
}

// De longe (zoom < FAR_ZOOM, só nos mapas médio e grande) a unidade tem
// 4 a 6 px na tela: vira um boneco de poucos retângulos, sem passo nem
// era. Ainda se lê o tipo pela silhueta (lança, arco, cavalo, cerco), o
// time pela cor e a carga do aldeão. Custa uma fração do desenho completo.
const FAR_ARM = { soldier: [3.5, -31, 1.8, 26, '#8a6a45'], swordsman: [3.5, -26, 1.8, 18, '#c9ced4'], crossbow: [3.5, -21, 2, 13, '#5a3a1a'], archer: [3.5, -21, 2, 13, '#7a4a22'], arquebus: [1, -16, 11, 2.2, '#4a4a4a'], healer: [-2.5, -20, 5, 8, '#f2efe6'] };
function drawUnitFar(u, color) {
  if (u.type === 'scout' || UNITS[u.type].mounted) {   // Explorador: cavalo claro, como no desenho completo
    ctx.fillStyle = u.type === 'scout' ? '#b68a52' : COAT[u.type]; ctx.fillRect(-9, -13, 18, 7); ctx.fillRect(-8, -6, 3, 6); ctx.fillRect(5, -6, 3, 6); ctx.fillRect(7, -17, 4, 6);   // cavalo
    ctx.fillStyle = color; ctx.fillRect(-3.5, -22, 7, 10);
    ctx.fillStyle = SKIN; ctx.fillRect(-2.5, -27, 5, 5);
    if (u.type === 'horsearcher') { ctx.fillStyle = '#7a4a22'; ctx.fillRect(4, -26, 2, 12); }   // arco
    if (u.type === 'lancer' || u.type === 'royalknight') { ctx.fillStyle = '#8a6a45'; ctx.fillRect(2.5, -40, 1.8, 30); }    // lança
    if (u.type === 'royalknight') { ctx.fillStyle = '#e9b93a'; ctx.fillRect(-2.5, -29, 5, 2); ctx.fillRect(-9, -8, 18, 1.5); }   // pluma e manta douradas
    return;
  }
  if (u.type === 'catapult' || u.type === 'bombard') {
    ctx.fillStyle = '#7a5a32'; ctx.fillRect(-11, -11, 22, 8);
    ctx.fillStyle = '#3b2c20'; ctx.fillRect(-10, -4, 20, 4);
    ctx.fillStyle = color; ctx.fillRect(-3, -17, 7, 6);
    return;
  }
  ctx.fillStyle = '#3b2c20'; ctx.fillRect(-3.5, -8, 7, 8);    // pernas
  ctx.fillStyle = color; ctx.fillRect(-4.5, -17, 9, 10);      // túnica
  ctx.fillStyle = SKIN; ctx.fillRect(-3, -23, 6, 6);          // cabeça
  if (u.type === 'priest') { ctx.fillStyle = '#5b2f78'; ctx.fillRect(-6, -12, 12, 12); ctx.fillStyle = '#f4eedd'; ctx.fillRect(-3.5, -33, 7, 10); ctx.fillStyle = '#e9b93a'; ctx.fillRect(6, -34, 2, 34); }   // manto, mitra e báculo
  if (u.type === 'champion') { ctx.fillStyle = '#e9b93a'; ctx.fillRect(-3, -24.5, 6, 1.6); ctx.fillStyle = '#c4cad1'; ctx.fillRect(4, -20, 3, 12); }   // pluma dourada e escudo
  const a = FAR_ARM[u.type];
  if (a) { ctx.fillStyle = a[4]; ctx.fillRect(a[0], a[1], a[2], a[3]); }
  if (u.carry && u.carryType) { ctx.fillStyle = CARRY_COLORS[u.carryType]; ctx.fillRect(-8.5, -18, 4.5, 8); }
}

// Carga visível das pesquisas da base: Carrinho de mão (empurrado na
// frente, 1 roda) e Carroça (puxada atrás, rodas grandes, faixa do time).
// O monte cresce com o quanto o aldeão já carrega.
function load(x0, x1, top, k, type) {
  const n = Math.max(1, Math.round(k * 4)), w = (x1 - x0) / 4;
  for (let i = 0; i < n; i++) {
    const x = x0 + w * (i + 0.5), y = top - (i % 2) * 1.6 - (i > 1 ? 1.2 : 0);
    if (type === 'wood') { ctx.fillStyle = '#7a4f26'; ctx.beginPath(); ctx.roundRect(x - w * 0.6, y - 2.2, w * 1.3, 2.6, 1.2); ctx.fill(); circle(x + w * 0.65, y - 0.9, 1.3, '#c99a62'); }
    else if (type === 'gold') { circle(x, y - 1, 1.9, '#a8740f'); circle(x - 0.3, y - 1.4, 1.6, '#f5c623'); circle(x - 0.8, y - 2, 0.6, '#fff3b0'); }
    else { circle(x, y - 1.2, 2.1, '#c7a876'); circle(x + 0.8, y - 2.6, 1.2, '#d8323a'); }
  }
}
export function drawHaul(u, front) {
  const cap = CARRY_CAPACITY + (cityOn(u.team, 'wheelbarrow') ? WHEELBARROW.carry : 0) + (cityOn(u.team, 'cart') ? WHEELBARROW.carry : 0);
  const k = Math.min(1, u.carry / cap), cart = cityOn(u.team, 'cart'), spin = u.walking ? G.time * 9 : 0;
  if (cart && !front) {
    line(-6, -10.5, 3.5, -12, '#5a3b22', 1.4);                                   // varais até as mãos
    ctx.fillStyle = '#8a6238'; ctx.fillRect(-25, -15, 19, 7);                     // caixa
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(-25, -15, 19, 1.4); ctx.fillRect(-25, -9.4, 19, 1.4);
    ctx.fillStyle = TEAM_COLORS[u.team]; ctx.fillRect(-22, -12.6, 13, 1.6);
    load(-24, -7, -15, k, u.carryType);
    wheel(-15.5, -4.5, 5); line(-15.5 + Math.cos(spin) * 4, -4.5 + Math.sin(spin) * 4, -15.5 - Math.cos(spin) * 4, -4.5 - Math.sin(spin) * 4, '#2f2014', 1);
  } else if (!cart && front && cityOn(u.team, 'wheelbarrow')) {
    poly([[6, -11.5], [17, -11], [15, -5.5], [8.5, -6]], '#8a6238');               // caçamba
    poly([[6, -11.5], [17, -11], [16.6, -10], [6.4, -10.4]], '#a7794a');
    load(7, 16.5, -11.3, k, u.carryType);
    line(3, -12, 7, -9.5, '#5a3b22', 1.4); line(9, -6, 8, -1, '#5a3b22', 1.2);    // braço e pé
    wheel(16, -3, 3); line(16 + Math.cos(spin) * 2.6, -3 + Math.sin(spin) * 2.6, 16 - Math.cos(spin) * 2.6, -3 - Math.sin(spin) * 2.6, '#2f2014', 0.9);
  }
}

// Aldeão (Etapa 5A): túnica do time; mangas cruas nas Eras I–II e tingidas
// da III em diante; cinto, chapéu e acabamento mudam com a era. Ferramenta
// conforme o trabalho: machado (madeira), picareta (ouro), foice (fazenda),
// cesto (frutinhas) e martelo (obra). Machado duplo, Serra e Mineração
// aparecem na ferramenta.
const STEEL = '#b4bac1', IRON = '#6d7176', HAFT = '#6b4a2b';
export function toolOf(u) {
  if (u.state === 'build') return 'hammer';
  if (u.state !== 'gather') return null;
  return { tree: 'axe', gold: 'pick', stone: 'pick', deepmine: 'pick', deepquarry: 'pick', farm: 'sickle', berry: 'basket' }[u.gatherType] || null;
}
function bowsaw(x, y) {          // serra de arco pendurada nas costas: arco de madeira e lâmina dentada
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.55);
  ctx.strokeStyle = '#5a3b22'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-5, 0); ctx.quadraticCurveTo(0, -6.5, 5, 0); ctx.stroke();
  ctx.fillStyle = '#dfe3e8'; ctx.fillRect(-5, -0.4, 10, 1.2);
  ctx.beginPath(); for (let i = -5; i < 5; i += 1.4) { ctx.moveTo(i, 0.8); ctx.lineTo(i + 0.7, 2); ctx.lineTo(i + 1.4, 0.8); } ctx.fill();
  ctx.restore();
}
function tool(u, kind, sleeve) {
  const t = G.time + u.id * 0.37;
  const a = kind === 'axe' ? 0.55 + Math.sin(t * 11) * 0.85
    : kind === 'pick' ? 0.35 + Math.sin(t * 7) * 1.05
    : kind === 'hammer' ? 0.65 + Math.sin(t * 13) * 0.7
    : kind === 'sickle' ? 1.55 + Math.sin(t * 9) * 0.55
    : 1.25 + Math.sin(t * 6) * 0.3;
  ctx.save(); ctx.translate(2.5, -15); ctx.rotate(a);
  ctx.fillStyle = sleeve; ctx.fillRect(-1, -3.5, 2, 3.5);                                         // braço
  if (kind !== 'basket') { const top = kind === 'pick' && cityOn(u.team, 'mining') ? -12.5 : -11; ctx.fillStyle = HAFT; ctx.fillRect(-0.75, top, 1.5, -2 - top); }   // cabo
  if (kind === 'axe') {
    const dbl = cityOn(u.team, 'axe');
    poly([[0, -11.5], [3.8, -13.6], [3.8, -8.2], [0, -9.6]], dbl ? STEEL : '#9aa0a6');
    if (dbl) poly([[0, -11.5], [-3.8, -13.6], [-3.8, -8.2], [0, -9.6]], STEEL);
  } else if (kind === 'pick') {
    const big = cityOn(u.team, 'mining'), w = big ? 5.8 : 4.2, y = big ? -12.5 : -11;
    ctx.strokeStyle = big ? STEEL : IRON; ctx.lineWidth = big ? 1.7 : 1.5;
    ctx.beginPath(); ctx.moveTo(-w, y + 2.2); ctx.quadraticCurveTo(0, y - 1.6, w, y + 2.2); ctx.stroke();
  } else if (kind === 'hammer') {
    ctx.fillStyle = '#8d9399'; ctx.fillRect(-2.6, -12.4, 5.2, 2.8);
  } else if (kind === 'sickle') {
    ctx.strokeStyle = STEEL; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(2.6, -11, 2.8, Math.PI, Math.PI * 2.1); ctx.stroke();
  }
  ctx.fillStyle = SKIN; ctx.fillRect(-1.1, -4.6, 2.2, 2);                                          // mão
  ctx.restore();
  if (kind === 'basket') {                                                                           // cesto no quadril
    ellipse(-1, -9.5, 3.6, 2.4, '#a8834e'); ellipse(-1, -10.6, 3.2, 1.1, '#7a5a32');
    circle(-2, -11, 0.9, '#cc3b35'); circle(0, -11.2, 0.9, '#cc3b35');
  }
}
function drawVillager(u, color, era, step) {
  const haul = u.carry && !u.working && (cityOn(u.team, 'wheelbarrow') || cityOn(u.team, 'cart'));
  const kind = u.working ? toolOf(u) : null;
  const sleeve = u.hitFlash > 0 ? '#fff' : era >= 3 ? TEAM_COLORS_DARK[u.team] : '#cdbb94';
  const near = cam.zoom >= 0.7;   // de longe, os detalhes que não se leem (serra, braço de trás, borda do capuz) saem
  if (near && u.gatherType === 'tree' && u.state === 'gather' && cityOn(u.team, 'bowsaw') && !haul && !u.carry) bowsaw(-5.5, -13);
  if (haul) drawHaul(u, false);
  else if (u.carry && u.carryType === 'wood' && cityOn(u.team, 'bowsaw')) {                        // Serra: tábuas serradas
    for (let i = 0; i < 3; i++) { ctx.fillStyle = i % 2 ? '#b98a55' : '#d0a46c'; ctx.fillRect(-8.5 + i * 0.4, -18 + i * 2.6, 4.6, 2.2); }
  }
  else if (u.carry) { ctx.fillStyle = CARRY_COLORS[u.carryType]; ctx.fillRect(-8, -17, 4, 7); }  // trouxa nas costas
  if (near && !haul && !kind) { ctx.fillStyle = sleeve; ctx.fillRect(-3.6 - step * 0.9, -15.5, 2, 5.5); }   // braço de trás (retângulo: mais barato que traço)
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(-4.5, -17, 9, 10, 2); ctx.fill();
  if (era === 1) { ctx.fillStyle = '#c9b07a'; ctx.fillRect(-4.5, -10.2, 9, 1); }                   // corda
  else {
    ctx.fillStyle = '#5a3b22'; ctx.fillRect(-4.5, -10.5, 9, 1.6);                                 // cinto de couro
    if (era >= 3) { ctx.fillStyle = '#c9a24a'; ctx.fillRect(0.6, -10.6, 1.6, 1.8); }             // fivela
    if (era >= 2) { ctx.fillStyle = '#6b4a2b'; ctx.fillRect(-4, -9, 2.4, 2.6); }                   // bolsa
  }
  if (era >= 5) { ctx.fillStyle = '#e9b93a'; ctx.fillRect(-4.5, -7.9, 9, 0.8); }                   // barra dourada
  if (era === 3) {                                                                                  // capuz cru, atrás do rosto
    ctx.fillStyle = '#8c7556';
    ctx.beginPath(); ctx.arc(-1.2, -21, 4.4, Math.PI * 0.55, Math.PI * 2.05); ctx.lineTo(2.5, -17.3); ctx.lineTo(-5, -17.3); ctx.fill();
  }
  circle(era === 3 ? 0.6 : 0, -20.5, era === 3 ? 3.2 : 3.6, SKIN);
  if (era <= 2) { ellipse(0, -23.3, 5.5, 1.7, '#c9a85a'); ellipse(0, -24.5, 3, 1.8, '#c9a85a'); }   // chapéu de palha
  else if (era === 3) { if (near) { ctx.fillStyle = '#8c7556'; ctx.beginPath(); ctx.arc(-0.4, -21.6, 3.9, Math.PI * 1.02, Math.PI * 1.85); ctx.fill(); } }   // borda do capuz
  else {                                                                                          // chapéu de feltro
    ellipse(0, -23.4, 5.2, 1.4, '#5a4632'); ctx.fillStyle = '#5a4632'; ctx.beginPath(); ctx.arc(0, -23.6, 3.2, Math.PI, 0); ctx.fill();
    if (era >= 5) { ctx.fillStyle = '#e9b93a'; ctx.fillRect(-3.2, -24.4, 6.4, 0.8); }
  }
  if (haul) drawHaul(u, true);
  if (kind) tool(u, kind, sleeve);
  else if (!haul) { ctx.fillStyle = sleeve; ctx.fillRect(1.6 + step * 0.9, -15.5, 2, 5.5); }   // braço da frente
}

// Máquinas de cerco: rodas, chassi de madeira, pano do time
function wheel(x, y, r) {
  circle(x, y, r, '#4a3320'); circle(x, y, r * 0.45, '#8a6a42');
  ctx.strokeStyle = '#2f2014'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
}
function drawSiege(u, color) {
  ctx.scale(1.3, 1.3);   // máquina é maior que um soldado
  ellipse(0, 0, 14, 4.5, 'rgba(0,0,0,.25)');
  const roll = u.walking ? Math.sin(G.time * 8 + u.id) * 0.4 : 0;
  if (u.type === 'catapult') {
    ctx.fillStyle = '#8a5f36'; ctx.fillRect(-12, -9, 24, 4);                      // chassi
    ctx.fillStyle = color; ctx.fillRect(-12, -7, 24, 1.6);
    poly([[-3, -9], [1, -22], [5, -9]], '#7a5530');                             // cavalete
    const lift = u.attackAnim > 0 ? -1.9 : u.cooldown > 1 ? -0.25 : -0.55;      // braço: solta e volta
    ctx.save(); ctx.translate(1, -18); ctx.rotate(lift);
    line(-13, 0, 6, 0, '#6b4a2b', 2.4);
    ellipse(-13, -1.5, 3.2, 2, '#5a3b22');                                     // concha
    if (u.attackAnim <= 0) circle(-13, -3, 2, '#8d857a');                      // pedra pronta
    ctx.restore();
    if (cityOn(u.team, 'counterweight')) {                                     // Contrapeso: caixa grande pendurada
      const sw = u.attackAnim > 0 ? 3 : 0;
      line(6, -17 - sw, 6.5, -13 - sw, '#2f2014', 1);
      ctx.fillStyle = '#5b4030'; ctx.fillRect(3, -13 - sw, 8, 7);
      ctx.fillStyle = '#3a3d42'; ctx.fillRect(3, -11 - sw, 8, 1); ctx.fillRect(3, -8 - sw, 8, 1);   // cintas de ferro
    } else { ctx.fillStyle = '#5b4030'; ctx.fillRect(4, -13, 5, 4); }           // contrapeso
    wheel(-8, -3, 4 + roll * 0); wheel(8, -3, 4);
  } else {
    ctx.fillStyle = '#7a5530'; ctx.beginPath(); ctx.roundRect(-11, -11, 18, 5, 1.5); ctx.fill();   // carreta
    ctx.fillStyle = color; ctx.fillRect(-11, -8, 18, 1.6);
    const recoil = u.attackAnim > 0 ? -3 : 0;
    ctx.save(); ctx.translate(recoil, 0); ctx.rotate(-0.12);
    ctx.fillStyle = '#3a3d42'; ctx.beginPath(); ctx.roundRect(-9, -18, 24, 7.5, 3); ctx.fill();   // cano de ferro
    ctx.fillStyle = '#5c6168'; [-4, 3, 10].forEach(x => ctx.fillRect(x, -18.5, 2, 8.5));        // aros
    circle(15, -14.2, 3, '#16181a');                                                            // boca
    if (u.attackAnim > 0.15) circle(19, -14.5, 4, '#ffb347');                                   // clarão
    ctx.restore();
    wheel(-7, -3, 4.5); wheel(4, -3, 4.5);
  }
}

// Arcabuzeiro: chapéu de aba (morrião), colete, arcabuz longo e fumaça ao atirar
function drawArquebus(u, color) {
  ctx.fillStyle = '#5b4a3a'; ctx.beginPath(); ctx.roundRect(-4.5, -18, 9, 11, 2); ctx.fill();  // gibão
  ctx.fillStyle = color; ctx.fillRect(-4.5, -18, 9, 4);                                       // ombros na cor do time
  ctx.fillStyle = '#3b2c20'; ctx.fillRect(-4.5, -10.5, 9, 1.6);
  line(-4, -17.5, 3.5, -11, '#2f2014', 1.1);                                                 // bandoleira
  ctx.fillStyle = '#c9b48a'; ctx.fillRect(-2.2, -16.3, 1.2, 1.8); ctx.fillRect(0, -14.5, 1.2, 1.8);   // cargas
  circle(0, -21, 3.4, SKIN);
  ctx.fillStyle = '#b9bec4'; ctx.beginPath(); ctx.ellipse(0, -23.2, 6, 1.6, 0, 0, Math.PI * 2); ctx.fill();   // aba
  ctx.beginPath(); ctx.arc(0, -23.5, 3.4, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#d7dbe0'; ctx.fillRect(-0.6, -28.5, 1.2, 3);                               // crista
  const aim = u.attackAnim > 0 || u.state === 'attack';
  ctx.save(); ctx.translate(-2, -13); ctx.rotate(aim ? -0.08 : -0.9);
  line(0, 0, 18, 0, '#6b4a2b', 2.2);                                                          // coronha
  line(6, -0.6, 20, -0.6, '#4b4f55', 1.3);                                                    // cano
  if (u.attackAnim > 0.2) circle(21, -0.6, 2.4, '#ffcf6a');
  ctx.restore();
}

// Monge (Capela, tipo interno `healer`; até a v0.87 "Curandeiro"): barba branca, hábito marrom, capa do time
// e cajado com sol VERDE (verde = cura; dourado = conversão, do Sacerdote)
function drawHealer(u, color) {
  const glow = u.working ? 1 + Math.sin(G.time * 10) * 0.25 : 0.55, gold = '#e9b93a';
  line(8, -1, 8, -34, '#6b4a2b', 1.9);
  circle(8, -38, 6.4 + glow * 2, `rgba(120,255,140,${0.18 + glow * 0.2})`);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(8 + Math.cos(a) * 3.5, -38 + Math.sin(a) * 3.5, 8 + Math.cos(a) * 6.8, -38 + Math.sin(a) * 6.8, '#5fd97a', 1.5); }
  circle(8, -38, 4, '#5fd97a'); circle(8, -38, 2.2, '#dcffe2');
  poly([[-4.5, -19], [4.5, -19], [7.5, 0], [-7.5, 0]], '#4a3a30');   // hábito escuro
  poly([[0.5, -19], [4.5, -19], [7.5, 0], [2.5, 0]], '#382b23');
  poly([[-6.5, -13], [-4.6, -20], [4.6, -20], [6.5, -13], [0, -10]], color);   // capa curta do time
  ctx.fillStyle = gold; ctx.fillRect(-7.3, -2, 14.6, 1.4);
  circle(0, -23.5, 4, SKIN);
  poly([[-4, -23], [4, -23], [2.8, -15], [0, -11.5], [-2.8, -15]], '#e9e5da');   // barba longa
  ctx.fillStyle = '#2a211b'; ctx.fillRect(-1.9, -24.8, 1.1, 1.1); ctx.fillRect(1, -24.8, 1.1, 1.1);
  ctx.fillStyle = '#e9e5da'; ctx.beginPath(); ctx.arc(0, -24.8, 4.3, Math.PI, 0); ctx.fill();     // cabelo
  ctx.fillStyle = gold; ctx.fillRect(-4.3, -26.2, 8.6, 1.5);   // diadema
  circle(6.8, -15, 1.7, SKIN);
}

// Sacerdote: desenho próprio (nada do Monge): vestes longas e escuras até o chão
function drawPriest(u, color) {
  const glow = u.working ? 1 + Math.sin(G.time * 12) * 0.25 : 0.55, gold = '#e9b93a';
  // Bispo (escolha do Gabriel, 22/12): mitra alta, manto roxo com barra dourada e báculo curvo
  line(8, -1, 8, -31, gold, 1.8);
  circle(5.6, -34, 4.5 + glow * 2.4, `rgba(255,214,90,${0.18 + glow * 0.22})`);
  ctx.strokeStyle = gold; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.arc(5.2, -32, 2.9, Math.PI * 0.65, Math.PI * 2.05); ctx.stroke();
  poly([[-4, -19], [4, -19], [6, 0], [-6, 0]], '#efe8d6');                                         // alva
  poly([[-4.8, -20], [-1.2, -19], [-2.4, 0], [-8, 0]], '#5b2f78'); poly([[4.8, -20], [1.2, -19], [2.4, 0], [8, 0]], '#46225e');   // manto aberto
  line(-1.2, -19, -2.4, 0, gold, 1.2); line(1.2, -19, 2.4, 0, gold, 1.2);
  ctx.fillStyle = gold; ctx.fillRect(-8, -1.6, 5.8, 1.6); ctx.fillRect(2.2, -1.6, 5.8, 1.6);
  poly([[-5.6, -15.5], [-4.4, -20.5], [4.4, -20.5], [5.6, -15.5], [0, -12.5]], color);             // murça do time
  circle(0, -23, 3.7, SKIN);
  ctx.fillStyle = '#2a211b'; ctx.fillRect(-1.8, -23.9, 1, 1); ctx.fillRect(0.9, -23.9, 1, 1);
  poly([[-4.2, -25], [-4.6, -30.5], [0, -37], [4.6, -30.5], [4.2, -25]], '#f4eedd');               // mitra
  poly([[0, -25], [0, -37], [4.6, -30.5], [4.2, -25]], '#d8cfb8');
  line(0, -25, 0, -36, gold, 1.5); line(-4.3, -25.6, 4.3, -25.6, gold, 1.7);
  circle(7.2, -15, 1.7, SKIN);
}

// Lanceiro (5B): o tabardo é do time em todas as eras; a proteção muda.
// I–II gibão acolchoado, gorro de couro e escudo redondo de tábuas;
// III cota de malha e elmo cônico com nasal; IV peito de placa e elmo
// fechado com escudo de pipa; V igual à IV com friso dourado.
// Lança longa: haste bem mais comprida e flâmula do time na ponta.
function drawSoldier(u, color, era) {
  const thrust = u.attackAnim > 0 ? 4 : 0, long = cityOn(u.team, 'longspear'), tip = long ? -41 : -32;
  if (u.type === 'swordsman') {                                                                  // Espadachim: espada curta (golpe de cima para baixo), sem lança
    const sw = u.attackAnim > 0 ? 6 : 0;
    line(-6 + sw, -14 + sw * 0.4, -10 + sw * 1.3, -27 + sw * 0.3, '#d3d8dd', 2);                  // lâmina
    line(-8.5 + sw, -15 + sw * 0.4, -3.5 + sw, -13 + sw * 0.4, '#e9b93a', 1.6);                   // guarda
    line(-6 + sw, -14 + sw * 0.4, -5.2 + sw, -10.5 + sw * 0.4, '#5a3b22', 1.8);                   // punho
  } else {
    line(-4 + thrust, -4, -1 + thrust + (long ? 0.3 : 0), tip, HAFT, 1.6);                         // lança
    poly([[-1 + thrust + (long ? 0.3 : 0), tip], [-3 + thrust, tip + 4], [1 + thrust, tip + 4]], STEEL);
    if (long) poly([[-2 + thrust, tip + 5], [-9 + thrust, tip + 7], [-2 + thrust, tip + 9]], color);   // flâmula
  }
  ctx.fillStyle = era <= 2 ? '#8a7558' : era === 3 ? '#8c9196' : '#aeb4ba';                       // gibão / malha / placa
  ctx.beginPath(); ctx.roundRect(-5, -18, 10, 11, 2); ctx.fill();
  ctx.fillStyle = color; ctx.fillRect(-2.5, -18, 5, 11);                                         // tabardo
  if (era >= 5) { ctx.fillStyle = '#e9b93a'; ctx.fillRect(-2.5, -18, 5, 0.9); }
  circle(0, -21, 3.6, SKIN);
  if (era <= 2) { ctx.fillStyle = '#6b4a2b'; ctx.beginPath(); ctx.arc(0, -21.8, 3.9, Math.PI, 0); ctx.fill(); }   // gorro de couro
  else if (era === 3) { poly([[-4, -21.5], [0, -27], [4, -21.5]], '#a7adb3'); ctx.fillStyle = '#a7adb3'; ctx.fillRect(0.6, -22, 1.2, 4); }   // elmo cônico
  else {                                                                                          // elmo fechado
    ctx.fillStyle = '#b9bfc5'; ctx.beginPath(); ctx.roundRect(-4, -26, 8, 7.5, 1.5); ctx.fill();
    ctx.fillStyle = '#2a2d31'; ctx.fillRect(0.5, -23.2, 3.5, 0.9);                                // viseira
    if (era >= 5) { ctx.fillStyle = '#e9b93a'; ctx.fillRect(-4, -26, 8, 0.9); }
  }
  ctx.strokeStyle = era <= 2 ? '#6b4a2b' : '#e9e2cf'; ctx.lineWidth = 1.2;                          // escudo
  ctx.fillStyle = color; ctx.beginPath();
  if (era >= 4) { ctx.moveTo(2.2, -17); ctx.lineTo(8.8, -17); ctx.lineTo(8.8, -11); ctx.lineTo(5.5, -6); ctx.lineTo(2.2, -11); ctx.closePath(); }
  else ctx.ellipse(5.5, -12, 3.6, 5.6, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
}

// Campeão (elite da Cidadela): armadura de placas completa, elmo fechado com cimeira e pluma do time,
// ombreiras e friso dourados, escudo grande e montante de duas mãos (golpe de cima para baixo ao atacar).
const GOLD = '#e9b93a', PLATE = '#c4cad1', PLATE_DK = '#9aa1a9';
function drawChampion(u, color) {
  const sw = u.attackAnim > 0 ? 1 : 0;
  ctx.save(); ctx.translate(-5.5, -14); ctx.rotate(sw ? 1.0 : -0.32);                              // montante
  line(0, 0, 0, -24, '#e3e7eb', 2.6); line(0, -2, 0, -22, '#f6f8fa', 0.8);                         // lâmina com fio claro
  poly([[-0.9, -24], [0.9, -24], [0, -27.5]], '#e3e7eb');
  line(-3.4, -1.5, 3.4, -1.5, GOLD, 1.9); line(0, 0.5, 0, 4, '#5a3b22', 2.2); circle(0, 4.6, 1.1, GOLD);   // guarda, punho e pomo
  ctx.restore();
  ctx.fillStyle = PLATE; ctx.beginPath(); ctx.roundRect(-5.8, -19.5, 11.6, 13, 2.5); ctx.fill();   // couraça
  ctx.fillStyle = PLATE_DK; ctx.fillRect(-5.8, -9.5, 11.6, 1.4);
  ctx.fillStyle = color; ctx.fillRect(-2.6, -19.5, 5.2, 13);                                        // tabardo do time
  ctx.fillStyle = GOLD; ctx.fillRect(-2.6, -19.5, 5.2, 0.9); ctx.fillRect(-5.8, -12.4, 11.6, 1.1);  // friso e cinto
  for (const sx of [-5.9, 5.9]) { circle(sx, -18.6, 2.7, PLATE); ctx.strokeStyle = GOLD; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(sx, -18.6, 2.7, 0, Math.PI * 2); ctx.stroke(); }   // ombreiras
  ctx.fillStyle = PLATE; ctx.beginPath(); ctx.roundRect(-4.4, -29, 8.8, 10.4, 2); ctx.fill();       // elmo fechado
  ctx.fillStyle = '#23262a'; ctx.fillRect(0.2, -25.2, 4.2, 1); ctx.fillRect(2.2, -24.4, 0.9, 3);   // viseira em cruz
  ctx.fillStyle = GOLD; ctx.fillRect(-4.4, -29, 8.8, 1); ctx.fillRect(-0.5, -29.8, 1, 10.8);        // cimeira
  poly([[-0.6, -29.8], [-5.2, -34.5], [-3.6, -36.5], [0.9, -30.6]], color);                         // pluma do time
  poly([[-0.6, -29.8], [-5.2, -34.5], [-4.6, -35.2]], GOLD);
  ctx.fillStyle = color; ctx.strokeStyle = GOLD; ctx.lineWidth = 1.3; ctx.beginPath();               // escudo grande
  ctx.moveTo(2, -18); ctx.lineTo(10.2, -18); ctx.lineTo(10.2, -10.5); ctx.lineTo(6.1, -3.5); ctx.lineTo(2, -10.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = GOLD; ctx.fillRect(5.6, -16.5, 1, 9);
}

// Arqueiro (5B): túnica do time, capuz escuro do time (I–III) ou chapéu de
// ferro (IV–V). Arco longo: o arco passa da cabeça. No combate, a corda
// vai sendo puxada enquanto a recarga corre, com a flecha encaixada;
// ao soltar, o corpo recua um pouco.
function drawArcher(u, color, era) {
  const fighting = u.state === 'attack', shot = u.attackAnim > 0;
  const pull = fighting && !shot ? Math.max(0, Math.min(1, 1 - u.cooldown / UNITS.archer.cd)) : 0;
  if (shot) ctx.translate(-0.8, 0);                                                         // recuo
  ctx.fillStyle = '#6b4a2b'; ctx.fillRect(-7, -19, 3, 9);                                  // aljava
  ctx.fillStyle = '#d8d2c4'; ctx.fillRect(-6.8, -20.5, 0.8, 1.5); ctx.fillRect(-5.4, -21, 0.8, 2);   // penas
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(-4.5, -17, 9, 10, 2); ctx.fill();
  ctx.fillStyle = era >= 3 ? '#5a3b22' : '#4b3a26'; ctx.fillRect(-4.5, -10.5, 9, 1.6);
  if (era >= 3) { ctx.fillStyle = '#7a5530'; ctx.fillRect(-4.5, -17, 9, 2.4); }             // gola de couro
  circle(0, -20.5, 3.4, SKIN);
  if (era <= 3) {
    ctx.fillStyle = TEAM_COLORS_DARK[u.team];                                              // capuz
    ctx.beginPath(); ctx.moveTo(-4.5, -19); ctx.lineTo(0, -27); ctx.lineTo(3.5, -21); ctx.lineTo(-1, -18); ctx.fill();
  } else {                                                                                  // chapéu de ferro
    ellipse(0, -22.6, 5.6, 1.5, '#9aa0a6'); ctx.fillStyle = '#9aa0a6'; ctx.beginPath(); ctx.arc(0, -22.8, 3.3, Math.PI, 0); ctx.fill();
    if (era >= 5) { ctx.fillStyle = '#e9b93a'; ctx.fillRect(-3.3, -23.4, 6.6, 0.7); }
  }
  if (u.type === 'crossbow') {                                                               // Besteiro: besta de coronha reta; o arco longo não vale para ele
    const rec = u.cooldown > 0 ? Math.min(1, u.cooldown / UNITS.crossbow.cd) : 0;
    line(-2, -12.5, 9, -14, '#5a3b22', 2.2);                                                // coronha
    line(8.4, -19.5, 8.4, -8.5, '#7a5530', 1.8);                                            // arco de aço curto (arco da besta)
    ctx.strokeStyle = '#ddd'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(8.4, -19.5); ctx.lineTo(8.4 - rec * 2.5 - 0.8, -14); ctx.lineTo(8.4, -8.5); ctx.stroke();
    if (rec < 0.6) line(2, -14.2, 10, -14.2, '#c9b48a', 1);                                 // virote armado
    return;
  }
  const R = cityOn(u.team, 'longbow') ? 10.5 : 7, A = 1.25, cy = -14 - (R > 7 ? 1.5 : 0);
  ctx.strokeStyle = '#7a5530'; ctx.lineWidth = R > 7 ? 1.8 : 1.6;                            // arco
  ctx.beginPath(); ctx.arc(4, cy, R, -A, A); ctx.stroke();
  const bx = 4 + R * Math.cos(A), by = R * Math.sin(A), nx = bx - 1 - pull * 4;
  ctx.strokeStyle = '#ddd'; ctx.lineWidth = 0.7;                                           // corda
  ctx.beginPath(); ctx.moveTo(bx, cy - by); ctx.lineTo(nx, cy); ctx.lineTo(bx, cy + by); ctx.stroke();
  if (pull > 0.15) line(nx, cy, nx + 10, cy, '#c9b48a', 0.9);                               // flecha encaixada
}

// Explorador: no mesmo galope do Cavaleiro, mas leve. Cavalo baio menor e
// sem barda, só uma manta curta do time; cavaleiro de gibão de couro e
// capuz do time, com lança curta. Era III+: flâmula do time na lança.
function drawScout(u, color, era) {
  const ph = G.time * 18 + u.id, gallop = u.walking ? Math.sin(ph) * 3.2 : 0;
  const lift = u.walking ? -Math.abs(Math.cos(ph)) * 1.6 : 0;
  ellipse(0, 0, 11, 3.6, 'rgba(0,0,0,.2)');
  ctx.lineWidth = 2.1;
  ctx.strokeStyle = '#6b4a2b';
  ctx.beginPath(); ctx.moveTo(-5.5, -8 + lift); ctx.lineTo(-6.5 - gallop, 0); ctx.moveTo(5.5, -8 + lift); ctx.lineTo(6.5 + gallop, 0); ctx.stroke();
  ctx.strokeStyle = '#8a6238';
  ctx.beginPath(); ctx.moveTo(-3.5, -8 + lift); ctx.lineTo(-2.5 + gallop, 0); ctx.moveTo(7.5, -8 + lift); ctx.lineTo(8.5 - gallop, 0); ctx.stroke();
  ctx.translate(0, lift);
  line(-10, -12.5, -13 - gallop * 0.5, -5.5, '#4a3320', 2.2);           // rabo
  const coat = '#b68a52';
  ellipse(0, -11, 10.5, 4.6, coat);
  poly([[5.5, -13.5], [8.5, -22], [12, -22], [10, -11]], coat);
  ellipse(12.5, -21, 4.2, 2.4, coat);
  poly([[6.5, -14.5], [8.5, -23], [10, -23], [8.5, -13.5]], '#4a3320'); // crina
  circle(13.5, -22, 0.75, '#1a1a1a');                                   // olho
  // manta curta do time e sela de couro
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(-4.5, -15.5, 9, 5, 1.5); ctx.fill();
  ctx.fillStyle = '#5a3b22'; ctx.fillRect(-3.5, -16.2, 7, 1.4);
  // cavaleiro: gibão de couro, cinto, capuz do time
  ctx.fillStyle = '#7a5532'; ctx.beginPath(); ctx.roundRect(-3.3, -25, 6.6, 9, 2); ctx.fill();
  ctx.fillStyle = '#3f2a18'; ctx.fillRect(-3.3, -19.5, 6.6, 1.1);
  circle(0, -28.3, 3.1, SKIN);
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, -29, 3.6, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-3.2, -29); ctx.lineTo(-5.4, -24.5); ctx.lineTo(-2.2, -26); ctx.fill();   // ponta do capuz
  // lança curta (abaixa quando ataca); flâmula a partir da Era III
  ctx.save(); ctx.translate(2.8, -22); ctx.rotate(u.attackAnim > 0 ? 1.15 : 0.3);
  line(0, 4, 0, -14, '#6b4a2b', 1.4); poly([[-1.1, -14], [0, -17.5], [1.1, -14]], '#dfe3e8');
  if (era >= 3) poly([[0, -13], [4.5 - gallop * 0.3, -11.8], [0, -10.6]], color);
  ctx.restore();
}

// Cavaleiro (5B): galope com o corpo subindo e descendo; manta do time;
// cavaleiro de malha (II–III) ou placa (IV–V, friso dourado na V).
// Barda: placas de aço no pescoço e no peito do cavalo.
// Cavaleiro (espada), Arqueiro a cavalo e Lanceiro a cavalo: o mesmo galope.
// A pelagem separa os três de longe: Cavaleiro castanho, Arqueiro alazão
// claro e Lanceiro murzelo (quase preto). Arqueiro: gibão de couro, capuz
// do time (I–III) e arco que puxa a corda conforme a recarga. Lanceiro:
// lança com flâmula do time em pé; ABAIXADA quando a carga está pronta.
const COAT = { cavalry: '#8a5a32', horsearcher: '#a8743f', lancer: '#4f3322', royalknight: '#2f2a30' };
const chargeUp = u => { const c = UNITS[u.type].charge; return !!c && (u.chargeRun || 0) >= c.run && G.time - (u.lastStrike ?? -99) >= c.rest; };
function drawCavalry(u, color, era) {
  const coat = COAT[u.type], archer = u.type === 'horsearcher', lancer = u.type === 'lancer' || u.type === 'royalknight';
  const ph = G.time * 16 + u.id, gallop = u.walking ? Math.sin(ph) * 3 : 0;
  const lift = u.walking ? -Math.abs(Math.cos(ph)) * 1.4 : 0;
  ellipse(0, 0, 12, 4, 'rgba(0,0,0,.22)');
  // pernas (as de trás mais escuras)
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#4e3420';
  ctx.beginPath(); ctx.moveTo(-6, -9 + lift); ctx.lineTo(-7 - gallop, 0); ctx.moveTo(6, -9 + lift); ctx.lineTo(7 + gallop, 0); ctx.stroke();
  ctx.strokeStyle = '#6b4728';
  ctx.beginPath(); ctx.moveTo(-4, -9 + lift); ctx.lineTo(-3 + gallop, 0); ctx.moveTo(8, -9 + lift); ctx.lineTo(9 - gallop, 0); ctx.stroke();
  ctx.translate(0, lift);
  // rabo (balança no galope)
  line(-11, -14, -14 - gallop * 0.4, -6, '#3b2716', 2.5);
  // corpo, pescoço e cabeça
  ellipse(0, -12, 11.5, 5.2, coat);
  poly([[6, -15], [9, -24], [13, -24], [11, -12]], coat);
  ellipse(13.5, -23, 4.6, 2.6, coat);
  poly([[7, -16], [9, -25], [11, -25], [9, -15]], '#3b2716');            // crina
  circle(14.5, -24, 0.8, '#1a1a1a');                                    // olho
  const royal = u.type === 'royalknight';
  if ((u.type === 'cavalry' && cityOn(u.team, 'barding')) || royal) {   // Barda (Cavaleiro com a pesquisa; o Cavaleiro real sempre, dourada)
    poly([[7.5, -15.5], [9.5, -23.5], [12.6, -23.5], [11.6, -13.5]], '#b4bac1');   // pescoço
    poly([[10.6, -24.4], [16.8, -24], [17.4, -22], [11.4, -21.6]], '#9aa0a6');      // testeira
    ctx.fillStyle = '#9aa0a6'; ctx.beginPath(); ctx.ellipse(8.5, -11.5, 3.4, 4.4, 0, 0, Math.PI * 2); ctx.fill();   // peitoral
    ctx.fillStyle = color; ctx.fillRect(8, -21, 3.8, 1.1);
    if (royal) { ctx.fillStyle = GOLD; ctx.fillRect(7.6, -14, 4.6, 0.9); poly([[16.4, -24.2], [18.4, -25.6], [17.8, -22.6]], GOLD); }   // friso do peitoral e crista da testeira
  }
  // manta na cor do time (cai mais nas eras altas)
  const drape = era >= 4 ? 9.5 : 7;
  const dr = royal ? drape + 2.5 : drape;   // o Cavaleiro real tem a manta mais comprida e com franja dourada
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(-6, -17, 12, dr, 2); ctx.fill();
  if (royal) { ctx.fillStyle = GOLD; for (let k = 0; k < 6; k++) ctx.fillRect(-5.6 + k * 2, -17 + dr, 1.1, 1.8); ctx.fillRect(-6, -17, 12, 0.9); }
  if (!royal) { ctx.fillStyle = era >= 5 ? '#e9b93a' : 'rgba(255,255,255,.6)'; ctx.fillRect(-6, -18.5 + drape, 12, 1.2); }
  // cavaleiro
  if (archer) {                                                          // arqueiro: couro (I–III), malha (IV–V)
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(-6.5, -30, 2.6, 8);                                   // aljava
    ctx.fillStyle = '#d8d2c4'; ctx.fillRect(-6.3, -31.3, 0.8, 1.4); ctx.fillRect(-5, -31.8, 0.8, 1.9);
    ctx.fillStyle = era >= 4 ? '#8c9196' : '#7a5530'; ctx.beginPath(); ctx.roundRect(-3.8, -27, 7.6, 10, 2); ctx.fill();
    ctx.fillStyle = color; ctx.fillRect(-2, -27, 4, 10);
    circle(0, -30, 3.3, SKIN);
    if (era <= 3) { ctx.fillStyle = TEAM_COLORS_DARK[u.team]; ctx.beginPath(); ctx.moveTo(-4, -29); ctx.lineTo(0, -36.5); ctx.lineTo(3.4, -30.5); ctx.lineTo(-0.8, -27.6); ctx.fill(); }   // capuz
    else { ellipse(0, -32.2, 5.2, 1.4, '#9aa0a6'); ctx.fillStyle = '#9aa0a6'; ctx.beginPath(); ctx.arc(0, -32.4, 3.2, Math.PI, 0); ctx.fill();   // chapéu de ferro
      if (era >= 5) { ctx.fillStyle = '#e9b93a'; ctx.fillRect(-3.2, -33, 6.4, 0.7); } }
    // arco: a corda vai sendo puxada enquanto a recarga corre
    const fighting = u.state === 'attack', shot = u.attackAnim > 0;
    const pull = fighting && !shot ? Math.max(0, Math.min(1, 1 - u.cooldown / UNITS.horsearcher.cd)) : 0;
    const R = 6.5, A = 1.25, cy = -23;
    ctx.strokeStyle = '#7a5530'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(5, cy, R, -A, A); ctx.stroke();
    const bx = 5 + R * Math.cos(A), by = R * Math.sin(A), nx = bx - 1 - pull * 4;
    ctx.strokeStyle = '#ddd'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(bx, cy - by); ctx.lineTo(nx, cy); ctx.lineTo(bx, cy + by); ctx.stroke();
    if (pull > 0.15) line(nx, cy, nx + 9, cy, '#c9b48a', 0.9);                                   // flecha
    return;
  }
  ctx.fillStyle = era >= 4 ? '#b4bac1' : '#8c9196'; ctx.beginPath(); ctx.roundRect(-3.8, -27, 7.6, 10, 2); ctx.fill();
  ctx.fillStyle = color; ctx.fillRect(-2, -27, 4, 10);
  circle(0, -30, 3.3, SKIN);
  if (era >= 4) {                                                        // elmo fechado
    ctx.fillStyle = '#b9bfc5'; ctx.beginPath(); ctx.roundRect(-3.7, -35, 7.4, 7, 1.5); ctx.fill();
    ctx.fillStyle = '#2a2d31'; ctx.fillRect(0.4, -32.4, 3.3, 0.9);
  } else { ctx.fillStyle = '#a7adb3'; ctx.beginPath(); ctx.arc(0, -31, 3.8, Math.PI, 0); ctx.fill(); }
  ctx.fillStyle = color; ctx.fillRect(-0.8, era >= 4 ? -38.5 : -36.5, 1.6, 3);   // pluma
  if (royal) {                                                            // elmo coroado: friso dourado e pluma alta com o time e o ouro
    ctx.fillStyle = GOLD; ctx.fillRect(-3.7, -35, 7.4, 1); ctx.fillRect(-3.7, -28.6, 7.4, 0.8);
    poly([[-0.8, -38.5], [-5.5, -43], [-3.8, -45], [0.9, -39.6]], color); poly([[-0.8, -38.5], [-5.5, -43], [-4.8, -43.8]], GOLD);
  }
  if (lancer) {
    // lança: em pé com flâmula; abaixada para a frente quando a carga está pronta
    const poke = u.attackAnim > 0 ? 3 : 0;
    if (chargeUp(u) || u.attackAnim > 0) {
      line(-8 + poke, -23, 22 + poke, -20, '#8a6a45', 1.8);
      poly([[22 + poke, -21.2], [26 + poke, -19.8], [22 + poke, -18.8]], '#dfe3e8');                // ponta
      poly([[-4 + poke, -22.6], [-1 + poke, -22.3], [-1.6 + poke, -19.6], [-4.4 + poke, -20.2]], color);   // flâmula
    } else {
      line(4, -12, 5.4, -48, '#8a6a45', 1.8);
      poly([[4.9, -48], [5.6, -52.5], [6.1, -48]], '#dfe3e8');                                        // ponta
      poly([[5.4, -46], [11, -44.4], [5.3, -42.6]], color);                                           // flâmula
    }
    ctx.fillStyle = royal ? GOLD : '#8c9196'; ctx.beginPath(); ctx.ellipse(-4, -21, royal ? 3.1 : 2.6, royal ? 4.2 : 3.6, 0, 0, Math.PI * 2); ctx.fill();   // escudo pequeno (dourado no Cavaleiro real)
    if (royal) { ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(-4, -21, 1.7, 2.6, 0, 0, Math.PI * 2); ctx.fill(); }
    return;
  }
  // espada (desce quando ataca)
  ctx.save(); ctx.translate(3, -24); ctx.rotate(u.attackAnim > 0 ? 0.9 : -0.5);
  line(0, 0, 0, -11, '#dfe3e8', 2); line(-2.5, 0, 2.5, 0, '#c9a24a', 1.6);
  ctx.restore();
}
