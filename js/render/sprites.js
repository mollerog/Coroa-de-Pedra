// =====================================================================
// SPRITES DE UNIDADES E RECURSOS
// Tudo é desenhado com formas simples, em "pixels locais": a origem
// (0, 0) é o pé da unidade e a escala do zoom já está aplicada.
// Para trocar por imagens no futuro, é aqui que se mexe.
// =====================================================================
import { drawEgypt, isEgyptArt } from './egypt-art.js';
import { furyOf, weighed } from '../poderes.js';
import { TEAM_COLORS, CARRY_CAPACITY, WHEELBARROW, UNITS, FAR_ZOOM } from '../config.js';
import { G, cam, cityOn } from '../state.js';
import { worldToScreen } from '../camera.js';
import { ctx, ellipse, poly, style } from './draw.js';
import { drawCached } from './cache.js';
import { shade } from './palette.js';
import { rng } from './materials.js';
import { treeKind, treeShape, goldStage } from './flora.js';
import { drawBerryArt, drawFishArt, drawGoldArt, drawStoneArt } from './res-art.js';
import { drawTreeArt } from './trees-art.js';
import { drawCarcass } from './fauna-art.js';
import { ART, drawShip } from './ships-art.js';
import { drawOldShip } from './ships-old.js';
import { drawFigure } from './units-art.js';
import { drawBandit } from './bandits-art.js';

const SKIN = '#e3b98f';
const CARRY_COLORS = { wood: '#8a5a2b', gold: '#f0c23a', stone: '#9d9a92', food: '#cc3b35' };

export function circle(x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}
export function line(x0, y0, x1, y1, color, width) {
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
  if (r.type === 'tree') { const k = treeKind(r); if (r.look) drawOldTree(r); else drawTreeArt(k.species, k.v); }
  if (r.look) { const old = { gold: drawGoldMine, stone: drawStoneMine, berry: drawBerryBush, fish: drawFish }[r.type]; if (old) old(r); }   // só no Debug vitrine
  else if (r.type === 'gold') drawGoldArt(goldStage(r.amount), (r.x + r.y) & 1);
  else if (r.type === 'stone') drawStoneArt(goldStage(r.amount), (r.x + r.y) & 1);
  else if (r.type === 'berry') drawBerryArt(berryClusters(r), (r.x * 3 + r.y) % 2);
  else if (r.type === 'fish') drawFishArt(r, G.time);
  if (r.type === 'carcass') drawCarcass(r);
  ctx.restore();
}

// Com cache: uma imagem por variação (árvore: espécie × 4; ouro: forma × estágio;
// frutas: quantos cachos sobram). Todas as árvores iguais usam a mesma imagem.
const RES_BOX = { tree: [36, 72, 36, 12], gold: [24, 34, 24, 12], stone: [24, 34, 24, 13], berry: [21, 28, 21, 10] };
export function drawResourceCached(r) {
  if (!style.cache || r.type === 'fish' || r.type === 'carcass') return drawResource(r);   // cardume se mexe e carcaça estraga: fora do cache
  let v = r.look || '';
  if (r.type === 'tree') { const k = treeKind(r); v += k.species + k.v; }
  else if (r.type === 'gold' || r.type === 'stone') v += ((r.x + r.y) & 1) + '' + goldStage(r.amount);
  else if (r.type === 'berry') v += berryClusters(r) + '' + ((r.x * 3 + r.y) % 2);
  drawCached('res|' + r.type + v, 'r', worldToScreen(r.x + 0.5, r.y + 0.5), RES_BOX[r.type], () => drawResource(r), undefined, r.type === 'tree');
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

// Árvores até a v0.114.0 (as atuais: trees-art.js); só no Debug vitrine, Designs antigos
function drawOldTree(r) {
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
  const path = pts => { g.beginPath(); pts.forEach(([a, b, c, d], i) => i ? c === undefined ? g.lineTo(x + a * k, y + b * k) : g.quadraticCurveTo(x + a * k, y + b * k, x + c * k, y + d * k) : g.moveTo(x + a * k, y + b * k)); g.closePath(); };
  const top = (r, c) => { g.beginPath(); g.ellipse(x, y - 5 * k, 3.6 * r * k, 1.7 * r * k, 0, 0, 6.283); g.fillStyle = c; g.fill(); };
  g.save(); g.lineJoin = g.lineCap = 'round';
  g.fillStyle = 'rgba(20,16,24,.3)'; g.beginPath(); g.ellipse(x + 1, y + 1, 7 * k, 2.6 * k, 0, 0, 6.283); g.fill();
  path([[-6.4, 0.8], [-3.8, -0.6, -3.6, -5], [3.6, -5], [3.8, -0.6, 6.4, 0.8], [3.4, 0.2, 1, 2.2], [-1.6, 0.4, -3, 1.4], [-3.6, 0.2, -6.4, 0.8]]);
  g.strokeStyle = '#2a1b13'; g.lineWidth = 1.8 * k; g.stroke();
  g.beginPath(); g.ellipse(x, y - 5 * k, 3.6 * k, 1.7 * k, 0, 0, 6.283); g.stroke();
  path([[-6.4, 0.8], [-3.8, -0.6, -3.6, -5], [3.6, -5], [3.8, -0.6, 6.4, 0.8], [3.4, 0.2, 1, 2.2], [-1.6, 0.4, -3, 1.4], [-3.6, 0.2, -6.4, 0.8]]);
  const c = g.createLinearGradient(x - 4 * k, 0, x + 4 * k, 0); c.addColorStop(0, '#94683f'); c.addColorStop(0.5, '#74502f'); c.addColorStop(1, '#4d3322'); g.fillStyle = c; g.fill();
  top(1, '#e0bd84'); g.strokeStyle = 'rgba(120,78,40,.8)'; g.lineWidth = 0.6 * k;
  for (const r of [0.7, 0.38]) { g.beginPath(); g.ellipse(x, y - 5 * k, 3.6 * r * k, 1.7 * r * k, 0, 0, 6.283); g.stroke(); }
  g.restore();
}

// Ouro, pedra, frutas e cardume até a v0.114.0 (os atuais: res-art.js); só no Debug vitrine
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


// ---------------------------------------------------------------------
// UNIDADES
// ---------------------------------------------------------------------
export function drawUnit(u) {
  const [sx, sy] = worldToScreen(u.x, u.y);
  ctx.save(); ctx.translate(sx, sy); ctx.scale(cam.zoom, cam.zoom);

  const big = UNITS[u.type].big;
  if (G.selection.includes(u)) {
    ctx.strokeStyle = u.team ? '#ff7a6a' : '#fff'; ctx.lineWidth = 1.5;
    const r = UNITS[u.type].ship ? 2.6 : big ? (UNITS[u.type].egypt ? 4 : 2.4) : 1;
    ctx.beginPath(); ctx.ellipse(0, 0, 10 * r, 5 * r, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (u.alertAt && G.time - u.alertAt < 1.2 && u.team === 0) {   // alerta: inimigo à vista durante a marcha
    ctx.fillStyle = '#e0503c'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-2.4, -46); ctx.lineTo(2.4, -46); ctx.lineTo(1.4, -37); ctx.lineTo(-1.4, -37); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -33.5, 1.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  if (u.look === 'antigo') { drawOldShip(u, TEAM_COLORS[u.team], u.era); ctx.restore(); return; }   // Debug vitrine
  if (ART[u.type]) { ctx.restore(); return drawShip(u, u.era || (G.age ? G.age[u.team] : 1), sx, sy); }   // barcos e navios (ships-art.js)
  if (G.egypt) drawPowerMarks(u);   // chão: por baixo da figura
  if (isEgyptArt(u.type)) {
    ctx.restore();
    if (u.airZ) ellipse(sx, sy, 18 * cam.zoom, 7 * cam.zoom, 'rgba(0,0,0,.25)');   // sombra de quem saltou ou voa
    ctx.save(); if (u.hid) ctx.globalAlpha *= u.team ? 0.3 : 0.45; drawEgypt(u, sx, sy - (u.airZ || 0) * cam.zoom); ctx.restore();
    return drawWeighed(u, sx, sy);
  }
  const far = cam.zoom < FAR_ZOOM;
  if (!far) {   // o desenho completo mora em units-art.js; de longe a sombra do chão (shadows.js) já basta
    ellipse(0, 0, big ? 21 : 7, big ? 6.4 : 3.5, 'rgba(0,0,0,.3)'); drawBuilderMark(u); drawWardMark(u); drawRopedMark(u); ctx.restore();
    if (weighed(u)) { drawFigure(u, u.hitFlash > 0 ? '#fff' : TEAM_COLORS[u.team], u.era || (G.age ? G.age[u.team] : 1), sx, sy); return drawWeighed(u, sx, sy); }
    if (UNITS[u.type].outlaw) return drawBandit({ ...u, type: UNITS[u.type].outlaw }, sx, sy, u.hitFlash > 0 ? '#fff' : TEAM_COLORS[u.team]);   // bandido recrutado
    return drawFigure(u, u.hitFlash > 0 ? '#fff' : TEAM_COLORS[u.team], u.era || (G.age ? G.age[u.team] : 1), sx, sy);
  }
  if (u.face < 0) ctx.scale(-1, 1);   // vira para a esquerda
  drawUnitFar(u, u.hitFlash > 0 ? '#fff' : TEAM_COLORS[u.team]);
  ctx.restore();
}

// Debug expansão: sinais das habilidades no chão (Pesagem = anel turquesa; Fúria = anel laranja, mais forte com menos vida)
function drawPowerMarks(u) {
  const fury = furyOf(u), mark = weighed(u);
  // pontos no chão: verde = protegido por Sobek; dourado = Olho de Hórus; verde-veneno e vermelho = veneno e sangramento; marrom = preso
  const dots = [u.guardedUntil > G.time && '#b6f23a', u.eyeUntil > G.time && '#ffe27a', u.venomUntil > G.time && '#4fbf1f', u.bleedUntil > G.time && '#d8231c', u.rootUntil > G.time && '#6b4a2a'].filter(Boolean);
  dots.forEach((c, i) => { ctx.beginPath(); ctx.arc((i - (dots.length - 1) / 2) * 7, 8, 2.8, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = '#1d140d'; ctx.lineWidth = 1; ctx.stroke(); });
  if (!mark && fury < 0.05) return;
  const big = UNITS[u.type].radius, r = big ? big * 34 : 11;
  ctx.save();
  if (mark) { ctx.strokeStyle = '#37e0c4'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, r, r / 2, 0, 0, Math.PI * 2); ctx.stroke(); }
  if (fury >= 0.05) {
    ctx.globalAlpha = 0.25 + 0.75 * fury; ctx.strokeStyle = '#ff7a1a'; ctx.lineWidth = 2 + 4 * fury;
    ctx.beginPath(); ctx.ellipse(0, 0, r * (1 + 0.06 * Math.sin(G.time * (4 + 8 * fury))), r / 2, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}
// balança em cima da cabeça de quem está sendo pesado
function drawWeighed(u, sx, sy) {
  if (!weighed(u)) return;
  const z = cam.zoom;
  ctx.save(); ctx.translate(sx, sy - ((UNITS[u.type].barH || 33) + 12) * z); ctx.scale(z, z); ctx.lineCap = 'round';
  for (const [c, w] of [['#0d2b27', 3.6], ['#5ff2d8', 1.6]]) {
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
    ctx.moveTo(0, -6); ctx.lineTo(0, 6); ctx.moveTo(-4, 6); ctx.lineTo(4, 6); ctx.moveTo(-8, -4); ctx.lineTo(8, -4);
    ctx.moveTo(-11, 1); ctx.quadraticCurveTo(-8, 5, -5, 1); ctx.moveTo(5, 1); ctx.quadraticCurveTo(8, 5, 11, 1); ctx.stroke();
  }
  ctx.restore();
}

// Encarregado de obras: martelinho em cima da cabeça
function drawBuilderMark(u) {
  if (!u.builder || u.team !== 0) return;
  line(-3, -36, 3, -30, '#8a5a2b', 1.6);
  ctx.fillStyle = '#c9ced4'; ctx.save(); ctx.translate(-3, -36); ctx.rotate(Math.PI / 4); ctx.fillRect(-4, -2, 8, 4); ctx.restore();
}

// Aldeão com escolta: escudo pequeno em cima da cabeça, ao lado do martelo do Construtor
// laço nas pernas: está mais lento
function drawRopedMark(u) {
  if (!(u.slowUntil > G.time)) return;
  for (const [c, w] of [['#2a1b13', 2.6], ['#e2c68c', 1.3]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(0, -4, 8, 3, 0, 0, Math.PI * 2); ctx.moveTo(7, -2.6); ctx.lineTo(13, 1); ctx.stroke(); }
}
function drawWardMark(u) {
  if (u.type !== 'villager' || u.team !== 0 || !G.units.some(s => s.wardOf === u.id)) return;
  ctx.save(); ctx.translate(u.builder ? 8 : 0, -36);
  ctx.beginPath(); ctx.moveTo(-3.6, -4.2); ctx.lineTo(3.6, -4.2); ctx.lineTo(3.4, 1); ctx.quadraticCurveTo(2.6, 3.8, 0, 5.2); ctx.quadraticCurveTo(-2.6, 3.8, -3.4, 1); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#2a1b13'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.strokeStyle = '#f3e3b8'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = TEAM_COLORS[u.team]; ctx.fill();
  ctx.restore();
}

// De longe (zoom < FAR_ZOOM, só nos mapas médio e grande) a unidade tem
// 4 a 6 px na tela: vira um boneco de poucos retângulos, sem passo nem
// era. Ainda se lê o tipo pela silhueta (lança, arco, cavalo, cerco), o
// time pela cor e a carga do aldeão. Custa uma fração do desenho completo.
const FAR_ARM = { soldier: [3.5, -31, 1.8, 26, '#8a6a45'], swordsman: [3.5, -26, 1.8, 18, '#c9ced4'], templar: [3.5, -26, 1.8, 18, '#c9ced4'], warden: [3.5, -23, 3, 13, '#a97c4c'], crossbow: [3.5, -21, 2, 13, '#5a3a1a'], archer: [3.5, -21, 2, 13, '#7a4a22'], skirmisher: [-5, -28, 1.6, 20, '#c89c62'], arquebus: [1, -16, 11, 2.2, '#4a4a4a'], healer: [-2.5, -20, 5, 8, '#f2efe6'], ambusher: [3.5, -21, 2, 13, '#7a4a22'], cleaver: [3.5, -29, 4.5, 17, '#8a6a45'], 
  axeman: [3.5, -25, 3, 13, '#c6ccd3'], slinger: [3.5, -24, 1.8, 12, '#8a6a45'], paveser: [3.5, -21, 5, 17, '#e9e1cc'], greatsword: [3.5, -33, 2.2, 28, '#c9ced4'], blackknight: [3.5, -29, 3, 14, '#3b3f4a'],
  ex_raider: [3.5, -27, 3, 16, '#8a6a45'], ex_sneak: [3.5, -18, 2, 8, '#c9ced4'], ex_woodsman: [3.5, -21, 2, 13, '#7a4a22'], ex_brute: [3.5, -29, 4, 18, '#7a5a32'], ex_deserter: [3.5, -31, 1.8, 26, '#8a6a45'], ex_masked: [3.5, -21, 2, 13, '#5a3a1a'] };
function drawUnitFar(u, color) {
  if (u.type === 'oxcart') {   // carro atrás, búfalo na frente
    ctx.fillStyle = '#9b6d42'; ctx.fillRect(-32, -21, 26, 12); ctx.fillStyle = '#4b3524'; ctx.fillRect(-26, -13, 13, 13); ctx.fillStyle = color; ctx.fillRect(-26, -22, 14, 8);
    ctx.fillStyle = '#80573a'; ctx.fillRect(-4, -20, 15, 12); ctx.fillStyle = '#432a1a'; ctx.fillRect(7, -28, 16, 20); ctx.fillRect(-2, -9, 4, 9); ctx.fillRect(14, -9, 4, 9);
    return;
  }
  if (u.type === 'tamecamel' || u.type === 'warcamel' || u.type === 'tamebuffalo') {   // corpo do bicho com a manta do time
    const ox = u.type === 'tamebuffalo'; ctx.fillStyle = ox ? '#80573a' : '#c49a62';
    ctx.fillRect(-12, ox ? -20 : -22, 23, 11); ctx.fillRect(-10, -12, 4, 12); ctx.fillRect(5, -12, 4, 12);
    if (ox) { ctx.fillStyle = '#432a1a'; ctx.fillRect(1, -28, 14, 20); } else { ctx.fillRect(-8, -29, 5, 8); ctx.fillRect(4, -30, 5, 9); ctx.fillRect(13, -34, 4, 18); ctx.fillRect(14, -36, 9, 5); }
    ctx.fillStyle = color; ctx.fillRect(ox ? -9 : -4, -22, 8, 11);
    if (u.type === 'warcamel') { ctx.fillRect(-4, -38, 8, 14); ctx.fillStyle = SKIN; ctx.fillRect(-2.5, -43, 5, 5); ctx.fillStyle = '#8a6a45'; ctx.fillRect(-6, -56, 1.8, 32); }
    return;
  }
  const fera = /^(tame|war)(bear|lion|tiger|panther)$/.exec(u.type);
  if (fera) {   // fera domada ou de guerra: corpo na cor do bicho, manta do time
    ctx.fillStyle = { bear: '#77492a', lion: '#cf9f58', tiger: '#d9812f', panther: '#2f3038' }[fera[2]];
    ctx.fillRect(-11, -16, 21, 9); ctx.fillRect(9, -18, 7, 7); ctx.fillRect(-9, -7, 3.5, 7); ctx.fillRect(5, -7, 3.5, 7);
    ctx.fillStyle = color; ctx.fillRect(-7, -17, fera[1] === 'war' ? 13 : 7, 7); return;
  }
  if (u.type === 'tamesheep' || u.type === 'tamegoat') {
    ctx.fillStyle = u.type === 'tamesheep' ? '#efe6d0' : '#9c8468'; ctx.fillRect(-8, -13, 15, 9); ctx.fillStyle = '#4e4037'; ctx.fillRect(6, -14, 5, 6); ctx.fillRect(-6, -4, 2.5, 4); ctx.fillRect(3, -4, 2.5, 4);
    ctx.fillStyle = color; ctx.fillRect(-4, -15, 7, 6);
    return;
  }
  if (UNITS[u.type].big) {   // corpo cinza, tromba e manta do time; o de guerra leva a torre
    ctx.fillStyle = '#8b8680'; ctx.fillRect(-19, -35, 34, 20); ctx.fillRect(-17, -16, 8, 16); ctx.fillRect(5, -16, 8, 16); ctx.fillRect(12, -40, 14, 18); ctx.fillRect(22, -24, 5, 18);
    ctx.fillStyle = color; ctx.fillRect(-13, -38, 22, 15);
    if (u.type === 'warelephant') { ctx.fillStyle = '#9b6d42'; ctx.fillRect(-13, -51, 20, 13); ctx.fillStyle = color; ctx.fillRect(-7, -62, 8, 11); ctx.fillRect(-28, -68, 14, 10); }
    return;
  }
  if (u.type === 'scout' || UNITS[u.type].mounted) {   // Explorador: cavalo claro, como no desenho completo
    ctx.fillStyle = COAT[u.type]; ctx.fillRect(-9, -13, 18, 7); ctx.fillRect(-8, -6, 3, 6); ctx.fillRect(5, -6, 3, 6); ctx.fillRect(7, -17, 4, 6);   // cavalo
    ctx.fillStyle = color; ctx.fillRect(-3.5, -22, 7, 10);
    ctx.fillStyle = SKIN; ctx.fillRect(-2.5, -27, 5, 5);
    if (u.type === 'horsearcher') { ctx.fillStyle = '#7a4a22'; ctx.fillRect(4, -26, 2, 12); }   // arco
    if (u.type === 'lancer' || u.type === 'royalknight') { ctx.fillStyle = '#8a6a45'; ctx.fillRect(2.5, -40, 1.8, 30); }    // lança
    if (u.type === 'royalknight') { ctx.fillStyle = '#e9b93a'; ctx.fillRect(-2.5, -29, 5, 2); ctx.fillRect(-9, -8, 18, 1.5); }   // pluma e manta douradas
    return;
  }
  if (u.type === 'catapult' || u.type === 'bombard' || u.type === 'ram') {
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

// Ferramenta do aldeão conforme o trabalho
export function toolOf(u) {
  if (u.state === 'build') return 'hammer';
  if (u.state !== 'gather') return null;
  return { tree: 'axe', gold: 'pick', stone: 'pick', deepmine: 'pick', deepquarry: 'pick', farm: 'sickle', berry: 'basket' }[u.gatherType] || null;
}

// Desenho ANTIGO (até v0.137.1), só para o Debug vitrine. Carga visível das pesquisas da base: Carrinho de mão (empurrado na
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
export function drawHaulAntigo(u, front, cart) {
  const cap = CARRY_CAPACITY + (cityOn(u.team, 'wheelbarrow') ? WHEELBARROW.carry : 0) + (cityOn(u.team, 'cart') ? WHEELBARROW.carry : 0);
  const k = Math.min(1, u.carry / cap), spin = u.walking ? G.time * 9 : 0;
  if (cart && !front) {
    line(-6, -10.5, 3.5, -12, '#5a3b22', 1.4);                                   // varais até as mãos
    ctx.fillStyle = '#8a6238'; ctx.fillRect(-25, -15, 19, 7);                     // caixa
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(-25, -15, 19, 1.4); ctx.fillRect(-25, -9.4, 19, 1.4);
    ctx.fillStyle = TEAM_COLORS[u.team]; ctx.fillRect(-22, -12.6, 13, 1.6);
    load(-24, -7, -15, k, u.carryType);
    wheel(-15.5, -4.5, 5); line(-15.5 + Math.cos(spin) * 4, -4.5 + Math.sin(spin) * 4, -15.5 - Math.cos(spin) * 4, -4.5 - Math.sin(spin) * 4, '#2f2014', 1);
  } else if (!cart && front) {
    poly([[6, -11.5], [17, -11], [15, -5.5], [8.5, -6]], '#8a6238');               // caçamba
    poly([[6, -11.5], [17, -11], [16.6, -10], [6.4, -10.4]], '#a7794a');
    load(7, 16.5, -11.3, k, u.carryType);
    line(3, -12, 7, -9.5, '#5a3b22', 1.4); line(9, -6, 8, -1, '#5a3b22', 1.2);    // braço e pé
    wheel(16, -3, 3); line(16 + Math.cos(spin) * 2.6, -3 + Math.sin(spin) * 2.6, 16 - Math.cos(spin) * 2.6, -3 - Math.sin(spin) * 2.6, '#2f2014', 0.9);
  }
}

// Roda do Carrinho e da Carroça
function wheel(x, y, r) {
  circle(x, y, r, '#4a3320'); circle(x, y, r * 0.45, '#8a6a42');
  ctx.strokeStyle = '#2f2014'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
}

// Pelagem no boneco de longe: a mesma ideia do desenho completo (HORSE_C em units-art.js)
const COAT = { scout: '#c89c5e', cavalry: '#8a5a32', horsearcher: '#a8743f', lancer: '#4f3322', royalknight: '#e4ded2', roper: '#b9a37e', blackknight: '#35302f' };
export const chargeUp = u => { const c = UNITS[u.type].charge; return !!c && (u.chargeRun || 0) >= c.run && G.time - (u.lastStrike ?? -99) >= c.rest; };
