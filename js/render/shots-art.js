// =====================================================================
// TIROS E EFEITOS DE COMBATE (padrão das unidades: contorno fino, volume, luz da esquerda)
// Flecha, virote, pedra, bala, tiro de arcabuz, fumaça, poeira e respingo.
// O que voa segue a curva: a ponta mira para onde vai.
// Tudo é figura pronta (`figure`, `puff`), montada uma vez e só carimbada: um ou dois drawImage por
// tiro. Traçado direto, um combate cheio custava ~10 vezes mais.
// Espaço: px no zoom 1. O desenho antigo segue em shots-old.js (`look: 'antigo'`, Debug vitrine).
// =====================================================================
import { TEAM_COLORS } from '../config.js';
import { G, cam, view, tileIndex, inBounds } from '../state.js';
import { worldToScreen } from '../camera.js';
import { setLiftAt } from '../relief.js';
import { ctx, setContext } from './draw.js';
import { rng, seedOf } from './materials.js';
import { OUT, lerp, shape, pen, oval, tone } from './build-kit.js';
import { javelin, throwStick } from './egypt-mercs.js';

const PI = Math.PI, TAU = PI * 2;

// ---------- voo ----------
// De onde sai cada tiro: [altura, quanto à frente do atirador]. Prédio que cresce com a era: uma altura por era.
const FROM = {
  tower: [[58, 58, 58, 58, 66], 14], stonetower: [78, 10], keep: [[30, 52, 78, 78, 96], 0], camp: [[30, 52, 78, 78, 96], 0], outpost: [[40, 40, 44, 50, 54], 0], citadel: [[80, 80, 80, 80, 112], 0],
  horsearcher: [27, 12], galley: [16, 14], catapult: [30, 0], eg_tower: [72, 10], bombard: [20, 25], siegeship: [16, 20], fireship: [18, 36], eg_fireship: [24, 34], eg_siegeship: [40, 6], arquebus: [19, 17], skirmisher: [22, 9], eg_throwstick: [20, 9], eg_javelin: [22, 9], eg_cobra: [24, 12], eg_apophis: [58, 34], eg_god_horus: [96, 24], ambusher: [21, 9], roper: [34, 6],
};
const HAND = [18, 11];                                   // arqueiro e besteiro
const muzzle = f => {
  const [h, r] = FROM[f.from] || HAND;
  return [Array.isArray(h) ? h[(G.age ? G.age[f.team || 0] : 1) - 1] : h, r];
};
// Pontas do voo na tela, em px do zoom 1 a partir do ponto de partida (cada ponta na altura do seu terreno)
function path(f, arc, h1) {
  const z = cam.zoom;
  setLiftAt(f.x0, f.y0, z); const a = worldToScreen(f.x0, f.y0);
  setLiftAt(f.x1, f.y1, z); const b = worldToScreen(f.x1, f.y1);
  const [h0, reach] = muzzle(f), dx = (b[0] - a[0]) / z, dy = (b[1] - a[1]) / z, d = Math.hypot(dx, dy) || 1, r = Math.min(reach, d * 0.4);
  const x0 = dx / d * r, y0 = dy / d * r, top = arc(d);
  return { o: a, d, at: k => [lerp(x0, dx, k), lerp(y0, dy, k) - lerp(h0, h1, k) - top * Math.sin(k * PI)], floor: k => [lerp(x0, dx, k), lerp(y0, dy, k)] };
}
// Desenha com a origem no ponto da tela `o`; fora da vista não custa nada
function placed(o, reach, fn) {
  const z = cam.zoom, m = reach * z;
  if (o[0] < -m || o[1] < -m || o[0] > view.w + m || o[1] > view.h + m) return;
  ctx.save(); ctx.translate(o[0], o[1]); ctx.scale(z, z); ctx.lineJoin = ctx.lineCap = 'round';
  try { fn(); } finally { ctx.restore(); }
}

// Figura guardada: desenhada uma vez, com a origem em (cx, cy) de uma caixa w x h, e carimbada no ponto (x, y)
const ready = new Map(), FINE = 2.4;
function figure(id, w, h, cx, cy, draw) {
  let c = ready.get(id);
  if (!c) {
    c = document.createElement('canvas'); c.width = Math.ceil(w * FINE); c.height = Math.ceil(h * FINE);
    const g = c.getContext('2d'), saved = ctx; g.scale(FINE, FINE); g.translate(cx, cy); g.lineJoin = g.lineCap = 'round';
    setContext(g); try { draw(); } finally { setContext(saved); }
    ready.set(id, c);
  }
  return (x, y) => ctx.drawImage(c, x - cx, y - cy, w, h);
}

// ---------- flecha e virote ----------
// len comprimento, w haste, tip ponta, fin pena
const DARTS = {
  arrow: { len: 18, w: 1.3, tip: 4.6, tw: 1.9, fin: 4.6, wood: '#a8733f' },
  bolt: { len: 13, w: 1.9, tip: 4.4, tw: 2.1, fin: 3.6, wood: '#8a5a32' },        // besteiro
  javelin: { len: 23, w: 1.7, tip: 5.4, tw: 2.2, fin: 3.2, wood: '#b98652' },      // dardo do Escaramuçador
  heavy: { len: 31, w: 2.8, tip: 8.5, tw: 3.8, fin: 7.5, wood: '#96683f' },       // Balista
};
function dart(D, team) {   // ponta em (0, 0), haste para trás (-x)
  const { len, w, tip, tw, fin } = D, back = -len;
  const vane = s => [[back - 0.6, s * (w / 2 + fin * 0.42)], [back + fin * 0.8, s * (w / 2 + fin * 0.36)], [back + fin * 1.25, 0], [back + 0.8, 0]];
  pen([[back, 0], [-tip * 0.8, 0]], OUT, w + 1.5);
  shape(vane(-1), tone(TEAM_COLORS[team], 1.25), null, 1.3); shape(vane(1), TEAM_COLORS[team], null, 1.3);   // penas na cor do time: dá para ver quem atirou
  pen([[back, 0], [-tip * 0.8, 0]], D.wood, w);
  shape([[0, 0], [-tip, -tw], [-tip * 0.72, 0], [-tip, tw]], '#c3cad2', () => shape([[0, 0], [-tip, -tw], [-tip * 0.72, 0]], '#f2f5f7', null, 0), 1.4);
}
// [raio, contorno, miolo, altura do arco]
const GLOBS = { eg_cobra: [2.4, '#2f4a12', '#a5e23c', 6], eg_apophis: [4.4, '#4a1712', '#c8e23c', 14], eg_god_horus: [3.8, '#9c6f1d', '#fff3bd', 0] };
function drawArrow(f, k) {
  const glob = GLOBS[f.from];
  if (glob) {   // veneno da Naja e do Apófis, luz de Hórus (Debug expansão)
    const [rad, edge, core, arc] = glob;
    const p = path(f, () => arc, 12);
    placed(p.o, p.d + 120, () => {
      for (let i = 0; i < 4; i++) {
        const [x, y] = p.at(Math.max(0, k - i * 0.09)), r = rad * (1 - i * 0.17);
        ctx.fillStyle = edge; ctx.beginPath(); ctx.arc(x, y, r + 0.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = core; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    });
    return;
  }
  if (f.from === 'eg_slinger') {   // bala de chumbo da funda: pequena, rasante, com um risco curto
    const p = path(f, d => Math.min(10, d * 0.03), 13);
    placed(p.o, p.d + 80, () => {
      const [x, y] = p.at(k), b = p.at(Math.max(0, k - 0.14)), s = p.floor(k);
      oval(s[0], s[1], 3, 1.3, 'rgba(20,16,24,.22)');
      pen([b, [x, y]], 'rgba(255,252,238,.5)', 1.6); oval(x, y, 3, 2.3, '#8e97a0', 1.6); oval(x - 0.9, y - 0.7, 0.9, 0.6, '#dfe6ec');
    });
    return;
  }
  if (f.from === 'eg_throwstick' || f.from === 'eg_javelin') {   // Egito: voa a mesma arma que o boneco segura (egypt-mercs.js)
    const spin = f.from === 'eg_throwstick', p = path(f, d => Math.min(spin ? 16 : 24, (spin ? 4 : 6) + d * (spin ? 0.04 : 0.06)), 12), C = TEAM_COLORS[f.team] || TEAM_COLORS[0];
    placed(p.o, p.d + 120, () => {
      const a = p.at(k), b = p.at(Math.min(1, k + 0.03)), c = p.at(Math.max(0, k - 0.03)), s = p.floor(k);
      pen([[s[0] - 5, s[1]], [s[0] + 5, s[1]]], 'rgba(20,16,24,.2)', 2);
      ctx.translate(a[0], a[1]);
      if (spin) { ctx.rotate(k * TAU * 3); ctx.translate(-3, 3.5); return throwStick(C); }   // gira pelo meio
      ctx.rotate(Math.atan2(b[1] - c[1], b[0] - c[0]));
      ctx.fillStyle = 'rgba(255,252,238,.38)'; ctx.beginPath(); ctx.moveTo(-24, -0.8); ctx.lineTo(-24 - Math.min(16, k * p.d * 0.5), 0); ctx.lineTo(-24, 0.8); ctx.fill();
      ctx.translate(-19.1, 0); ctx.rotate(PI / 2); javelin(C);   // a ponta de bronze (y = -19,1) na frente
    });
    return;
  }
  const kind = f.from === 'stonetower' ? 'heavy' : f.from === 'crossbow' ? 'bolt' : f.from === 'skirmisher' ? 'javelin' : 'arrow', D = DARTS[kind];
  const p = path(f, d => kind === 'arrow' || kind === 'javelin' ? Math.min(24, 6 + d * 0.06) : Math.min(9, d * 0.03), 12);
  placed(p.o, p.d + 120, () => {
    const a = p.at(k), b = p.at(Math.min(1, k + 0.03)), c = p.at(Math.max(0, k - 0.03)), s = p.floor(k);
    const ang = Math.atan2(b[1] - c[1], b[0] - c[0]), cs = Math.cos(ang), sn = Math.sin(ang);
    pen([[s[0] - cs * D.len * 0.8, s[1] - sn * D.len * 0.4], s], 'rgba(20,16,24,.2)', D.w + 0.8);   // sombra no chão
    ctx.translate(a[0], a[1]); ctx.rotate(ang);
    const tail = Math.min(kind === 'heavy' ? 34 : 20, k * p.d * 0.6), team = TEAM_COLORS[f.team] ? f.team : 0;
    ctx.fillStyle = 'rgba(255,252,238,.38)'; ctx.beginPath(); ctx.moveTo(-D.len, -D.w * 0.6); ctx.lineTo(-D.len - tail, 0); ctx.lineTo(-D.len, D.w * 0.6); ctx.fill();   // risco do ar
    figure(kind + team, D.len + 6, D.fin * 2 + 6, D.len + 3, D.fin + 3, () => dart(D, team))(0, 0);
  });
}

// ---------- pedra da catapulta e bala da bombarda ----------
const ROCK = [[-1, 0.12], [-0.72, -0.62], [-0.1, -0.98], [0.62, -0.72], [1, -0.05], [0.7, 0.66], [0.02, 0.95], [-0.66, 0.7]];
const SPIN = 12;
function boulder(r, a) {   // a luz fica à esquerda; as quinas giram
  const C = Math.cos(a), S = Math.sin(a), at = (u, v) => [(u * C - v * S) * r, (u * S + v * C) * r];
  shape(ROCK.map(([u, v]) => at(u, v)), '#9c958b', () => {
    oval(r * 0.55, r * 0.6, r * 1.05, r * 0.95, '#6d665f'); oval(-r * 0.35, -r * 0.4, r * 0.72, r * 0.6, '#c9c2b4');
    const m = at(0.08, 0.05); for (const i of [0, 2, 4, 6]) pen([m, at(...ROCK[i])], 'rgba(48,38,34,.42)', 0.9);
  }, 2.1);
}
function drawRock(f, k) {
  const p = path(f, () => 70, f.h || 0), r = 6.6;
  placed(p.o, p.d + 120, () => {
    const [x, y] = p.at(k), s = p.floor(k), high = Math.sin(k * PI);
    oval(s[0], s[1], r * (1.25 - high * 0.45), r * (0.55 - high * 0.2), `rgba(20,16,24,${0.32 - high * 0.16})`);
    for (let i = 1; i < 4; i++) if (k > i * 0.035) { const q = p.at(k - i * 0.035); oval(q[0] + (i % 2 ? 1.6 : -1.8), q[1], 1.9 - i * 0.4, 1.7 - i * 0.4, `rgba(196,184,164,${0.65 - i * 0.14})`); }   // farelo atrás
    const turn = Math.floor(k * 14) * (f.x1 - f.y1 < f.x0 - f.y0 ? -1 : 1), step = ((turn % SPIN) + SPIN) % SPIN;
    figure('rock' + step, 20, 20, 10, 10, () => boulder(r, step / SPIN * TAU))(x, y);
  });
}
function drawBall(f, k) {
  const p = path(f, d => Math.min(16, d * 0.05), f.h || 4), r = 4.4;
  placed(p.o, p.d + 80, () => {
    const [x, y] = p.at(k), b = p.at(Math.max(0, k - 0.16)), s = p.floor(k), n = Math.hypot(x - b[0], y - b[1]) || 1, nx = (b[1] - y) / n * r * 0.8, ny = (x - b[0]) / n * r * 0.8;
    oval(s[0], s[1], r * 1.1, r * 0.5, 'rgba(20,16,24,.28)');
    ctx.fillStyle = 'rgba(238,234,226,.5)'; ctx.beginPath(); ctx.moveTo(x + nx, y + ny); ctx.lineTo(b[0], b[1]); ctx.lineTo(x - nx, y - ny); ctx.fill();
    figure('ball', 14, 14, 7, 7, () => { oval(0, 0, r, r, '#3a3c46', 1.8); oval(0.9, 1, r * 0.66, r * 0.62, '#23242c'); oval(-1.4, -1.5, 1.35, 1.1, '#aeb4c2'); })(x, y);
  });
}
function drawTracer(f, k) {   // chumbo do arcabuz: um risco curto que corre até o alvo
  const p = path(f, () => 0, 13);
  placed(p.o, p.d + 60, () => {
    const a = p.at(Math.min(1, k * 1.25)), b = p.at(Math.max(0, k * 1.25 - 0.34));
    pen([b, a], 'rgba(255,190,90,.35)', 3); pen([[lerp(b[0], a[0], 0.35), lerp(b[1], a[1], 0.35)], a], '#fff3c4', 1.3);
  });
}

// ---------- fumaça, poeira e respingo ----------
const FRAMES = 12, KINDS = 2, RES = 1.7, BW = 104, BH = 92, CX = 52, CY = 66;   // caixa de um quadro; (CX, CY) = ponto do efeito
const PUFF = {   // cor [contorno, sombra, corpo, luz]; flat = quanto se espalha rente ao chão; rise = quanto sobe
  smoke: { c: ['#6f6864', '#a7a19b', '#d3cec6', '#f6f3ec'], n: 8, r: 9.5, out: 13, flat: 0.8, rise: 20 },
  dust: { c: ['#5d4830', '#8d7453', '#b79c74', '#dcc79f'], n: 10, r: 9, out: 25, flat: 0.42, rise: 11 },
  splash: { c: ['#2f6f8d', '#7dbccb', '#c3e6ea', '#ffffff'], n: 9, r: 6, out: 17, flat: 0.45, rise: 5 },
};
const sheets = new Map();
function puff(kind, alt, i, hit) {   // hit: com os pedaços que saltam do impacto
  const id = kind + alt + i + (hit ? 'h' : ''); let c = sheets.get(id); if (c) return c;
  const K = PUFF[kind], R = rng(seedOf(kind.length, alt, 77)), t = (i + 0.5) / FRAMES, open = 1 - (1 - t) ** 2.4;
  c = document.createElement('canvas'); c.width = Math.ceil(BW * RES); c.height = Math.ceil(BH * RES);
  const g = c.getContext('2d'); g.scale(RES, RES); g.translate(CX, CY);
  // rolos: abrem depressa, sobem e, no fim, encolhem cada um no seu tempo até se desfazer
  const lumps = Array.from({ length: K.n }, (_, j) => {
    const a = (j + R() * 0.7) / K.n * TAU, d = K.out * (0.45 + R() * 0.55) * (j ? 1 : 0.1), late = 0.5 + R() * 0.3;
    const r = K.r * (0.75 + R() * 0.5) * (0.5 + 0.65 * open) * (t < late ? 1 : Math.max(0, 1 - ((t - late) / (1.02 - late)) ** 1.5));
    return [Math.cos(a) * d * open, Math.sin(a) * d * open * K.flat - K.rise * (0.35 + R() * 0.8) * open - K.r * 0.35, r];
  }).filter(l => l[2] > 0.4).sort((p, q) => p[1] - q[1]);
  const all = (col, dr, dx = 0, dy = 0, m = 1) => { g.fillStyle = col; g.beginPath(); for (const [x, y, r] of lumps) { const q = Math.max(0, r * m + dr); g.moveTo(x + dx * r + q, y + dy * r); g.arc(x + dx * r, y + dy * r, q, 0, TAU); } g.fill(); };
  all(K.c[0], 1); all(K.c[1], 0);
  g.globalCompositeOperation = 'source-atop';
  for (const [x, y, r] of lumps) { g.fillStyle = K.c[1]; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = K.c[2]; g.beginPath(); g.arc(x - r * 0.14, y - r * 0.18, r * 0.86, 0, TAU); g.fill(); g.fillStyle = K.c[3]; g.beginPath(); g.arc(x - r * 0.32, y - r * 0.38, r * 0.5, 0, TAU); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  if (hit) { const saved = ctx; setContext(g); try { chips(rng(seedOf(alt, 5)), t, kind === 'splash'); } finally { setContext(saved); } }
  sheets.set(id, c); return c;
}
const pick = f => Math.floor(Math.abs(f.x * 7.3 + f.y * 3.1)) % KINDS;
const stamp = (kind, f, k, x, y, s) => ctx.drawImage(puff(kind, pick(f), Math.min(FRAMES - 1, Math.floor(k * FRAMES)), f.hit), x - CX * s, y - CY * s, BW * s, BH * s);
// Pedaços que saltam do impacto: torrões na terra, gotas na água
function chips(R, k, wet) {
  for (let i = 0; i < 8; i++) {
    const vx = (i / 7 * 2 - 1) * (26 + R() * 18), up = 36 + R() * 24, r = (wet ? 1.7 : 2) + R() * 1.6, y = -3.6 * up * k * (0.95 - k);
    oval(vx * k, y, r, wet ? r * 1.25 : r * 0.85, wet ? '#e4f6f8' : i % 3 ? '#7a6044' : '#a99f90', 1.1);
  }
}
function drawDust(f, k) {
  const x = Math.floor(f.x), y = Math.floor(f.y), wet = inBounds(x, y) && G.tile[tileIndex(x, y)] === 1, s = f.s || 1;
  setLiftAt(f.x, f.y, cam.zoom);
  placed(worldToScreen(f.x, f.y), 110 * s, () => {
    const h = -(f.h || 0);
    if (wet && !h) for (const q of [k, k - 0.22]) if (q > 0) { ctx.globalAlpha = 0.7 * (1 - q); ctx.strokeStyle = '#e6f6f8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 0, 34 * s * q + 4, 17 * s * q + 2, 0, 0, TAU); ctx.stroke(); }
    ctx.translate(0, h);
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.6) * 0.92;
    stamp(wet && !h ? 'splash' : 'dust', f, k, 0, 0, s);
    ctx.globalAlpha = 1;
  });
}
// Fumaça do cano (o clarão é do próprio atirador, em units-art.js e ships-art.js). dx, dy = direção do tiro na tela
function drawSmoke(f, k) {
  setLiftAt(f.x, f.y, cam.zoom);
  const [h, r] = muzzle(f), s = f.small ? 0.42 : 0.85, d = Math.hypot(f.dx || 0, f.dy || 0) || 1, ux = f.dx === undefined ? 1 : f.dx / d, uy = f.dx === undefined ? 0 : f.dy / d;
  placed(worldToScreen(f.x, f.y), 110, () => {
    ctx.translate(ux * r, uy * r - h);
    ctx.globalAlpha = Math.min(1, k * 9) * Math.min(1, (1 - k) * 2.2) * 0.9;
    stamp('smoke', f, k, ux * (4 + 9 * k) * s * 2, uy * (4 + 9 * k) * s * 2 + 4 * s, s);
    ctx.globalAlpha = 1;
  });
}

// Jato do navio de fogo: labaredas que saem da boca do dragão, crescem pelo caminho e lambem o alvo
const BLAZE = [['#c93a18', 1], ['#ff8a24', 0.74], ['#ffd45e', 0.46], ['#fff4c4', 0.2]];
function flameFigure(v, layer) {   // v = 0 a 3: contornos diferentes, para o fogo não parecer repetido
  return figure('flame' + v + layer, 32, 28, 16, 14, () => {
    const r = rng(seedOf(v, 7)), [c, k] = BLAZE[layer], p = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU, R = 11.4 * k * (0.72 + r() * 0.42); return [Math.cos(a) * R * 1.15, Math.sin(a) * R]; }), mid = i => [(p[i % 9][0] + p[(i + 1) % 9][0]) / 2, (p[i % 9][1] + p[(i + 1) % 9][1]) / 2];
    ctx.beginPath(); ctx.moveTo(...mid(8)); p.forEach((q, i) => ctx.quadraticCurveTo(q[0], q[1], ...mid(i))); ctx.fillStyle = c; ctx.fill();
  });
}
function drawFlame(f, k) {
  const p = path(f, () => 0, 12), big = f.tier ? 1.25 : 1;
  placed(p.o, p.d + 60, () => {
    const n = 12;
    ctx.globalAlpha = Math.min(1, k * 5) * Math.min(1, (1 - k) * 4);   // acende e apaga
    // uma cor por vez, da de fora para a de dentro: as labaredas se juntam num jato só
    for (let c = 0; c < BLAZE.length; c++) for (let i = 0; i < n; i++) {
      const t = (i / n + k * 1.6) % 1, [x, y] = p.at(t), s = (0.24 + t * 0.9) * big * (c && t > 0.8 ? 1 - (t - 0.8) * c * 1.4 : 1), w = Math.sin(i * 2.6 + k * 14) * 6 * t;
      ctx.save(); ctx.translate(x + w * 0.4, y + w * 0.7 - t * 3); ctx.rotate(i * 1.9 + k * 3); ctx.scale(s, s); flameFigure(i % 4, c)(0, 0); ctx.restore();
    }
    ctx.globalAlpha = 1;
  });
}

// Laço do Laçador: a corda estica até o alvo e a volta cai em cima dele
function drawLasso(f, k) {
  const p = path(f, d => Math.min(16, d * 0.08), 10);
  placed(p.o, p.d + 60, () => {
    const t = Math.min(1, k * 1.5), [x0, y0] = p.at(0), [x, y] = p.at(t), rope = [[x0, y0], [(x0 + x) / 2, (y0 + y) / 2 + 5 * (1 - t)], [x, y]], loop = 4 + 4 * t;
    pen(rope, OUT, 2.4); pen(rope, '#e2c68c', 1.2);
    for (const [c, w] of [[OUT, 2.6], ['#e2c68c', 1.3]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x, y, loop, loop * 0.45, 0, 0, TAU); ctx.stroke(); }
  });
}

const ART = { lasso: drawLasso, flame: drawFlame, arrow: drawArrow, rock: drawRock, ball: drawBall, tracer: drawTracer, smoke: drawSmoke, dust: drawDust };
// true = era um tiro e já foi desenhado
export function drawShot(f, k) { const fn = ART[f.kind]; if (fn) fn(f, k); return !!fn; }
