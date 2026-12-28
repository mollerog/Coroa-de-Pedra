// CANDIDATO (parte 9 do docs/jogo/16): Casa (3 modelos) e Depósito (2 modelos) egípcios, uma versão por era, lote 2x2.
// Perfil: docs/arte/civ/egito.md (paredes inclinadas, telhado plano, cornija em gola).
// Ainda NÃO ligado ao jogo: só entra depois de o Gabriel aprovar as imagens.
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, cornice, door, win, winRow, jar, hang } from './egypt-homes.js';

const { EDGE_PX, scene, P: Q, shape, pen, beam, oval, tone, stones, lit, soil, pad, pennant, standard, lerp, trace } = K;

// Parede da frente para as rachaduras do dano (casas a partir do centro do lote 2x2)
const front = (b, x0, y0, x1, y1, h) => { if (dr.track.boxes) dr.track.boxes.push([b.x + 1 + x0, b.y + 1 + y0, x1 - x0, y1 - y0, h, 0]); };
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', LINEN = '#efe6cc', REED = '#bd9a52', PALM = '#8a6236', DARK = '#2b1a10';

// ---------- peças ----------
// Chão: terra batida nas Eras I e II, piso de pedra depois; cobre o lote inteiro da construção
function ground(era, m) {
  if (era <= 2) { soil(1.08, { c: '#9c7747', k: 0.66 }); if (era === 2) pad(0.98, m.floor, 0.12, 1.2); }
  else { soil(1.1, { c: '#9c7747', k: 0.6 }); pad(0.99, m.floor, 0.1, 1.5); }
}
// Faixas pintadas no pé da parede (III em diante)
const bands = (era, h) => (M, len) => { if (era >= 4) for (const [h0, c] of [[2.4, RED], [5.4, TEAL]]) shape([M(0, h0), M(len, h0), M(len, h0 + 2.4), M(0, h0 + 2.4)], c, null, 0.8); };
// Bloco de telhado plano: paredes inclinadas e o coroamento da era. Devolve as faces e a altura do terraço.
function block(x0, x1, y0, y1, h0, h, m, era, { band = h0 === 0 } = {}) {
  const b = 0.05, F = frustum(x0, x1, y0, y1, h0, h, b, m.wall, { courses: true, brick: era <= 2, paint: band ? bands(era) : undefined });
  const d = era === 1 ? 2.5 : era === 2 ? 3 : era === 3 ? 4 : 5;
  cornice(x0 + b, x1 - b, y0 + b, y1 - b, h, m, { d, o: era <= 2 ? 0.03 : 0.055, paint: era >= 3, gold: era === 5, ring: true });
  return { ...F, top: h + d, b };
}
// Pontas das vigas de tronco saindo sob o telhado (casa de tijolo)
const vigas = (M, casas, h, n) => { for (let i = 0; i < n; i++) { const p = M(casas * EDGE_PX * (i + 0.5) / n, h - 3.2); oval(p[0], p[1], 1.6, 1.8, '#a9794a', 1); } };
// Esteira de juncos plana sobre esteios: os esteios param EMBAIXO da esteira (nada atravessa o toldo)
function awning(x0, x1, y0, y1, hBack, hFront, base = 0, posts = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
  for (const [x, y] of posts) beam([Q(lerp(x, (x0 + x1) / 2, 0.08), lerp(y, (y0 + y1) / 2, 0.1), base), Q(lerp(x, (x0 + x1) / 2, 0.08), lerp(y, (y0 + y1) / 2, 0.1), y > (y0 + y1) / 2 ? hFront : hBack)], 2.2, PALM);
  shape([Q(x0, y0, hBack), Q(x1, y0, hBack), Q(x1, y1, hFront), Q(x0, y1, hFront)], REED, () => {
    for (let u = 0.08; u < 1; u += 0.09) pen([Q(lerp(x0, x1, u), y0, hBack), Q(lerp(x0, x1, u), y1, hFront)], 'rgba(90,60,25,.5)', 1);
  }, 1.6);
  beam([Q(x0, y1, hFront), Q(x1, y1, hFront), Q(x1, y0, hBack), Q(x0, y0, hBack), Q(x0, y1, hFront)], 2, PALM);
}
// Vão escuro com a cortina do time (casa de junco)
function curtain(M, s, w, h, team) {
  shape([M(s - w / 2 - 1.6, 0), M(s + w / 2 + 1.6, 0), M(s + w / 2 + 1.6, h + 1.8), M(s - w / 2 - 1.6, h + 1.8)], PALM, null, 1.3);
  shape([M(s - w / 2, 0), M(s + w / 2, 0), M(s + w / 2, h), M(s - w / 2, h)], DARK, null, 0.9);
  shape([M(s - w / 2, h), M(s + 1, h), M(s - 0.6, h * 0.5), M(s - w / 2 + 1.6, 1), M(s - w / 2, 1)], team.c, () => pen([M(s - w / 2 + 1.8, h), M(s - w / 2 + 2.4, 2)], team.d, 1.1), 1.1);
}
// Parede de junco em feixes verticais, amarrada, com a boca do telhado em franja
function reedBlock(x0, x1, y0, y1, h) {
  const F = frustum(x0, x1, y0, y1, 0, h, 0.04, '#c6a05e', { paint: (M, len) => {
    for (let s = 2.6; s < len; s += 3.2) pen([M(s, 0), M(s, h)], 'rgba(90,60,25,.45)', 1);
    for (const q of [4, h - 5]) pen([M(0, q), M(len, q)], '#6d4a26', 1.4);
  }, tc: '#b08c48' });
  const b = 0.04, a = x0 + b, c = x1 - b, d = y0 + b, e = y1 - b;
  shape([Q(a - 0.05, e + 0.05, h), Q(c + 0.05, e + 0.05, h), Q(c + 0.05, d - 0.05, h), Q(a - 0.05, d - 0.05, h)], REED, () => {
    for (let x = a + 0.08; x < c; x += 0.11) pen([Q(x, d, h), Q(x, e, h)], 'rgba(90,60,25,.5)', 1);
  }, 1.6);
  beam([Q(a - 0.05, e + 0.05, h), Q(c + 0.05, e + 0.05, h), Q(c + 0.05, d - 0.05, h), Q(a - 0.05, d - 0.05, h), Q(a - 0.05, e + 0.05, h)], 2.6, '#a8823f');
  return { ...F, top: h };
}
// Cargas do Depósito
const sack = (x, y, k = 0.8) => { const [a, c] = Q(x, y); K.sack(a, c, k); };
const blockStone = (x, y, w = 0.2, h = 7, z = 0, c = '#d9c39a') => frustum(x, x + w, y, y + w, z, z + h, 0.006, c, { w: 1.2 });
const logs = (x, y, len = 0.42) => { for (const [d, k] of [[0, 2], [0.12, 2], [0.06, 5.2]]) K.log(Q(x, y + d, k), Q(x + len, y + d, k), 1.9, '#a9794a'); };

// ---------- marca do time por era ----------
// I e II: bandeirinha direto no telhado · III: estandarte no pátio · IV e V: pano na parede (desenhado com a parede)
const flagOn = (b, x, y, h, team) => pennant(Q(x, y, h), 15, 15, team.c, team.d, false, (b.id || 0) * 1.7);
const stand = (x, y, team) => standard(x, y, 36, { team: team.c, dark: team.d }, false, 8, 16);

// ================================================================ CASA
// modelo 0: bloco quadrado com quarto no alto · 1: casa estreita com puxado baixo · 2: casa deitada com a entrada saliente
const H = [18, 22, 26, 27, 30];
function house0(b, m, era, team) {
  const x0 = -0.72, x1 = 0.62, y0 = -0.78, y1 = 0.42, h = H[era - 1];
  front(b, x0, y0, x1, y1, h);
  if (era === 1) {
    const F = reedBlock(x0, x1, y0, y1, h);
    curtain(F.L, 24, 11, 13, team); win(F.R, 22, 8, m, 5, 5);
    flagOn(b, -0.4, -0.45, h, team);
    jar(0.84, 0.18, 0.85); jar(0.76, 0.38, 0.65, '#8f5433'); sack(0.56, 0.6, 0.7);
    return;
  }
  const F = block(x0, x1, y0, y1, 0, h, m, era);
  if (era === 2) vigas(F.L, x1 - x0, h, 7);
  if (era >= 3) for (const s of [11, 37]) win(F.R, s, h - 14, m, 5, 7);
  else win(F.R, 24, 9, m, 6, 6);
  const len = (x1 - x0) * EDGE_PX, s = len / 2;
  door(F.L, s, era <= 3 ? 10 : 11, era === 2 ? 14 : era === 3 ? 15 : 14, m, { frame: era >= 3 });
  if (era >= 4) for (const d of [-16.5, 16.5]) hang(F.L, s + d, h - 4, 7, era === 5 ? 17 : 15, team, era === 5);
  else for (const d of [-16, 16]) win(F.L, s + d, h - 13, m, 5, 6);
  // quarto no alto, atrás
  const uh = F.top + (era === 2 ? 12 : era === 3 ? 13 : 16), U = block(x0 + 0.1, 0.12, y0 + 0.1, -0.2, F.top, uh, m, era, { band: false });
  winRow(U.L, 0.6, F.top + 3, 2, m, 4.5, era === 2 ? 5 : era === 3 ? 6 : 7);
  if (era === 2) awning(0.16, 0.54, -0.66, 0.28, F.top + 11, F.top + 9, F.top);
  if (era === 2) flagOn(b, -0.4, -0.5, uh + 3, team);
  if (era >= 4) awning(0.16, 0.54, -0.64, 0.26, F.top + 13, F.top + 11, F.top);
  if (era === 2) { jar(0.84, 0.18, 0.85); sack(0.68, 0.52, 0.7); }
  else { jar(0.82, -0.3); jar(0.84, -0.06, 0.75, '#8f5433'); }
  if (era === 3) stand(-0.76, 0.76, team);
}
function house1(b, m, era, team) {
  const x0 = -0.9, x1 = 0.18, xw = 0.78, y0 = -0.74, y1 = 0.44, yw = 0.2, h = H[era - 1] + 3, hw = Math.round(h * 0.56);
  front(b, x0, y0, x1, y1, h);
  if (era === 1) {
    const F = reedBlock(x0, x1, y0, y1, h);
    curtain(F.L, 18, 11, 13, team);
    const W = reedBlock(x1 - 0.02, xw, y0 + 0.1, yw, hw);
    win(W.L, 11, 3, m, 4.5, 4);
    flagOn(b, -0.55, -0.45, h, team);
    jar(0.3, 0.48, 0.65); sack(0.38, 0.68, 0.6);
    return;
  }
  const F = block(x0, x1, y0, y1, 0, h, m, era);
  const len = (x1 - x0) * EDGE_PX, s = len / 2;
  if (era === 2) vigas(F.L, x1 - x0, h, 6);
  door(F.L, s, era <= 3 ? 10 : 11, era === 2 ? 14 : 15, m, { frame: era >= 3 });
  if (era >= 4) for (const d of [-12, 12]) hang(F.L, s + d, h - 4, 6, era === 5 ? 18 : 16, team, era === 5);
  else win(F.L, s - 14.4, h - 13, m, 3.8, 6);
  const W = block(x1 - 0.02, xw, y0 + 0.1, yw, 0, hw, m, era);
  win(W.L, 0.6 * EDGE_PX * 0.5, 4, m, 5, 6); win(W.R, 17, 4, m, 5, 6);
  if (era >= 3) { awning(x1 + 0.04, xw - 0.1, y0 + 0.18, -0.16, W.top + 13, W.top + 11, W.top); }
  if (era >= 4) { const U = block(x0 + 0.12, x1 - 0.14, y0 + 0.12, y0 + 0.72, F.top, F.top + 14, m, era, { band: false }); winRow(U.L, 0.74, F.top + 3, 2, m, 5, 7); }
  if (era === 2) flagOn(b, -0.45, -0.45, F.top, team);
  jar(0.3, 0.48, 0.65); if (era === 2) sack(0.38, 0.68, 0.6); else jar(0.4, 0.66, 0.5, '#8f5433');
  if (era === 3) stand(-0.76, 0.78, team);
}
function house2(b, m, era, team) {
  const x0 = -0.84, x1 = 0.78, y0 = -0.62, y1 = 0.2, py = 0.58, pw = 0.3, cx = 0.22, h = H[era - 1];
  front(b, x0, y0, x1, y1, h);
  if (era === 1) {
    const F = reedBlock(x0, x1, y0, y1, h);
    win(F.L, 10, 8, m, 5, 5); win(F.R, (y1 - y0) * EDGE_PX / 2, 8, m, 5, 5);
    const E = reedBlock(cx - pw, cx + pw, y1, py, h - 3);
    curtain(E.L, pw * EDGE_PX, 11, 11, team);
    flagOn(b, -0.55, -0.3, h, team);
    jar(0.66, 0.5); jar(0.82, 0.38, 0.75, '#8f5433'); sack(0.9, 0.2, 0.7);
    return;
  }
  const F = block(x0, x1, y0, y1, 0, h, m, era), len = (x1 - x0) * EDGE_PX;
  if (era === 2) vigas(F.L, x1 - x0, h, 9);
  win(F.R, (y1 - y0) * EDGE_PX / 2, h - 13, m, 6, 7);
  if (era >= 4) for (const s of [9.5, len - 4.6]) hang(F.L, s, h - 3, 7, era === 5 ? 18 : 16, team, era === 5);
  else win(F.L, 9.5, h - 13, m, 5, 6);   // do outro lado da porta a parede da entrada taparia a janela
  // quarto no alto, numa das pontas
  const uh = F.top + (era === 2 ? 12 : era === 3 ? 13 : 16), U = block(x0 + 0.1, -0.1, y0 + 0.08, y1 - 0.14, F.top, uh, m, era, { band: false });
  winRow(U.L, 0.64, F.top + 3, 2, m, 4.5, era === 2 ? 5 : era === 3 ? 6 : 7);
  if (era === 2) awning(0.12, 0.68, -0.52, 0.08, F.top + 10, F.top + 8.5, F.top);
  if (era === 2) flagOn(b, -0.45, -0.3, uh + 3, team);
  if (era >= 4) awning(0.14, 0.68, -0.52, 0.06, F.top + 13, F.top + 11, F.top);
  const eh = h - (era === 2 ? 2 : 1), E = block(cx - pw, cx + pw, y1, py, 0, eh, m, era);
  door(E.L, pw * EDGE_PX, 10, era === 2 ? 13 : 12, m, { frame: era >= 3 });
  jar(0.72, 0.52); jar(0.86, 0.34, 0.75, '#8f5433');
  if (era === 2) sack(0.92, 0.16, 0.7);
  if (era === 3) stand(-0.76, 0.66, team);
}

// ================================================================ DEPÓSITO
// Carga na frente, sempre os quatro recursos à vista: sacos, toras, blocos e jarros
function cargo(y = 0.62) {
  sack(-0.74, y + 0.1, 0.8); sack(-0.57, y + 0.17, 0.66);
  blockStone(0.46, y + 0.02, 0.2, 7); blockStone(0.7, y - 0.06, 0.18, 6);
}
// Abóbada de um armazém comprido (corre em y): fachada em arco na frente
function vault(x0, x1, y0, y1, h, rise, m, era, team) {
  const n = 10, X = i => lerp(x0, x1, i / n), Z = i => h + rise * Math.sin(Math.PI * i / n);
  const W = frustum(x0, x1, y0, y1, 0, h, 0, m.wall, { courses: true, brick: era <= 2, paint: bands(era), top: false });
  const back = Array.from({ length: n + 1 }, (_, i) => Q(X(i), y0, Z(i))), front = Array.from({ length: n + 1 }, (_, i) => Q(X(i), y1, Z(i)));
  for (let i = 0; i < n; i++) { const c = tone(m.wall, 1.14 - 0.3 * i / n); trace([front[i], front[i + 1], back[i + 1], back[i]]); dr.ctx.fillStyle = c; dr.ctx.fill(); dr.ctx.strokeStyle = c; dr.ctx.lineWidth = 0.6; dr.ctx.stroke(); }
  for (const i of [3, 7]) pen([front[i], back[i]], 'rgba(90,60,30,.35)', 1);
  pen(back.concat([front[n]]), K.OUT, 3.6); pen(back, era === 5 ? GOLD : m.trim, 2);   // o arco do fundo tem o mesmo aro do da frente
  shape(Array.from({ length: n + 1 }, (_, i) => Q(X(i), y1, Z(i))).concat([Q(x1, y1, h - 0.6), Q(x0, y1, h - 0.6)]), tone(m.wall, lit('L') * 1.02), null, 0.6);
  pen(Array.from({ length: n + 1 }, (_, i) => Q(X(i), y1, Z(i))), K.OUT, 3.6);
  pen(Array.from({ length: n + 1 }, (_, i) => Q(X(i), y1, Z(i))), era === 5 ? GOLD : m.trim, 2);
  beam([Q(x1, y1, h), Q(x1, y0, h)], 1.6, era === 5 ? GOLD : m.trim);
  return { ...W, s: (x1 - x0) * EDGE_PX / 2 };
}
// modelo 0: armazéns abobadados lado a lado (Era I: alpendre de junco com a carga embaixo)
function store0(b, m, era, team) {
  const y0 = -0.8, y1 = 0.36;
  if (era === 1) {
    const x0 = -0.8, x1 = 0.72;
    shape([Q(x0, y0, 0), Q(x1, y0, 0), Q(x1, y0, 18), Q(x0, y0, 18)], '#c6a05e', () => { for (let u = 0.04; u < 1; u += 0.06) pen([Q(lerp(x0, x1, u), y0, 0), Q(lerp(x0, x1, u), y0, 18)], 'rgba(90,60,25,.5)', 1); }, 1.6);
    logs(-0.66, -0.56); jar(0.16, -0.46); jar(0.38, -0.46, 0.85, '#8f5433'); jar(0.56, -0.4);
    awning(x0, x1, y0, 0, 24, 21);
    flagOn(b, -0.5, -0.5, 24, team);
    sack(-0.66, 0.34, 0.85); sack(-0.46, 0.4, 0.75); sack(-0.6, 0.6, 0.7);
    blockStone(0.34, 0.26, 0.22, 8); blockStone(0.6, 0.24, 0.2, 7); blockStone(0.46, 0.52, 0.18, 6);
    return;
  }
  const two = era === 2, xs = two ? [[-0.82, -0.04], [-0.04, 0.74]] : [[-0.86, -0.32], [-0.32, 0.22], [0.22, 0.76]], h = [0, 18, 21, 23, 26][era - 1], rise = two ? 13 : 11;
  front(b, xs[0][0], y0, xs[xs.length - 1][1], y1, h);
  xs.forEach(([a, c], i) => {
    const V = vault(a, c, y0, y1, h, rise, m, era, team), mid = i === (two ? 0 : 1);
    door(V.L, V.s, two ? 11 : 9, two ? 14 : 15, m, { frame: false });
    if (!mid || two) win(V.L, V.s, h - 1, m, 5, 5);
    else if (era >= 4) hang(V.L, V.s, h + rise - 6, 6, 10, team, era === 5);
    else win(V.L, V.s, h - 1, m, 5, 5);
    if (i === xs.length - 1) for (const s of [13, 31]) win(V.R, s, h - 11, m, 5, 6);
  });
  if (era === 2) flagOn(b, -0.43, -0.4, h + rise, team);
  jar(0.86, -0.42); jar(0.88, -0.16, 0.75, '#8f5433'); logs(-0.34, 0.66, 0.4);
  if (era === 3) stand(-0.93, 0.5, team);
  cargo(0.6);
}
// modelo 1: depósito de telhado plano com o alpendre da carga do lado
function store1(b, m, era, team) {
  const x0 = -0.82, x1 = 0.2, xw = 0.82, y0 = -0.76, y1 = 0.42, ya = 0.36, h = [18, 24, 28, 31, 34][era - 1], len = (x1 - x0) * EDGE_PX, s = len / 2;
  front(b, x0, y0, x1, y1, h);
  if (era === 1) {
    const F = reedBlock(x0, x1, y0, y1, h);
    curtain(F.L, s, 14, 13, team);
    flagOn(b, -0.55, -0.45, h, team);
  } else {
    const F = block(x0, x1, y0, y1, 0, h, m, era);
    if (era === 2) vigas(F.L, x1 - x0, h, 6);
    door(F.L, s, 15, era === 2 ? 15 : 17, m, { frame: era >= 3 });
    if (era >= 4) for (const d of [-16.5, 16.5]) hang(F.L, s + d, h - 4, 6, era === 5 ? 19 : 17, team, era === 5);
    else win(F.L, s - 14.6, h - 10, m, 4, 5);
    // no terraço: as bocas dos silos
    for (const [x, y] of [[-0.54, -0.44], [-0.1, -0.44]]) { K.lathe(x, y, [[F.top, 0.21], [F.top + 3, 0.2], [F.top + 6.5, 0.14], [F.top + 8.5, 0.05]], m.wall, null, 1.4); K.lid(x, y, 0.05, F.top + 8.5, m.trim, 1.1); }
    if (era === 2) flagOn(b, -0.66, 0.24, F.top, team);
  }
  // carga debaixo do alpendre
  logs(0.3, -0.62, 0.42); jar(0.36, -0.24); jar(0.58, -0.22, 0.85, '#8f5433'); blockStone(0.34, -0.02, 0.2, 7); blockStone(0.57, 0.02, 0.18, 6); sack(0.52, 0.34, 0.8);
  awning(x1 + 0.02, xw, y0 + 0.04, ya, Math.max(17, h - 6), Math.max(15, h - 9), 0, [[xw, y0 + 0.04], [xw, ya]]);
  if (era === 3) stand(-0.95, 0.56, team);
  sack(-0.5, 0.76, 0.8); sack(-0.32, 0.82, 0.66); jar(0.04, 0.72, 0.85); jar(0.24, 0.7, 0.7, '#8f5433'); blockStone(0.52, 0.64, 0.2, 7);
}

const HOUSES = [house0, house1, house2], STORES = [store0, store1];
export function drawEgyptHouseArt(b, era, team) { const m = mats(era); scene(b, () => { ground(era, m); HOUSES[b.model || 0](b, m, era, team); }); }
export function drawEgyptStoreArt(b, era, team) { const m = mats(era); scene(b, () => { ground(era, m); STORES[b.model || 0](b, m, era, team); }); }
