// Parte 9 do docs/jogo/16): Casa (3 modelos) e Depósito (2 modelos) egípcios, uma versão por era, lote 2x2.
// Perfil: docs/arte/civ/egito.md (paredes inclinadas, telhado plano, cornija em gola).
// Aprovado pelo Gabriel (27/12/2026); no jogo desde a v0.184.0.
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, cornice, door, win, jar, hang, palm, enclosure, royalRim } from './egypt-homes.js';

const { EDGE_PX, scene, P: Q, shape, pen, beam, oval, tone, stones, lit, soil, pad, pennant, standard, lerp, trace } = K;

// Parede da frente para as rachaduras do dano (casas a partir do centro do lote 2x2)
const front = (b, x0, y0, x1, y1, h) => { if (dr.track.boxes) dr.track.boxes.push([b.x + 1 + x0, b.y + 1 + y0, x1 - x0, y1 - y0, h, 0]); };
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', LINEN = '#efe6cc', REED = '#bd9a52', PALM = '#8a6236', DARK = '#2b1a10';

// ---------- peças ----------
// Chão: terra batida nas Eras I e II, piso de pedra depois; cobre o lote inteiro da construção
function ground(b, era, m) {
  if (b.piso && era <= 3) return void soil(1.1, { c: '#9c7747', k: 0.66 });   // proposta: só terra batida até a Era III
  if (era <= 2) { soil(1.08, { c: '#9c7747', k: 0.66 }); if (era === 2) pad(0.98, m.floor, 0.12, 1.2); }
  else { soil(1.1, { c: '#9c7747', k: 0.6 }); pad(0.99, m.floor, 0.1, 1.5); }
  if (b.piso && era === 5 && b.type === 'store') royalRim(0.99, 0.1);   // na vila murada a moldura só apareceria cortada no portão
}
// Faixas pintadas no pé da parede (III em diante)
const bands = (era, h) => (M, len) => { if (era >= 4) for (const [h0, c] of [[2.4, RED], [5.4, TEAL]]) shape([M(0, h0), M(len, h0), M(len, h0 + 2.4), M(0, h0 + 2.4)], c, null, 0.8); };
// Bloco de telhado plano: paredes inclinadas e o coroamento da era. Devolve as faces e a altura do terraço.
function block(x0, x1, y0, y1, h0, h, m, era, { band = h0 === 0, crown = true } = {}) {
  const b = 0.05, F = frustum(x0, x1, y0, y1, h0, h, b, m.wall, { courses: true, brick: era <= 2, paint: band ? bands(era) : undefined });
  if (crown) molding(x0 + b, x1 - b, y0 + b, y1 - b, h, m, era, !(h0 > 0));
  return { ...F, top: h + moldD(era), b };
}
// Moldura do telhado de cada era (a mesma no corpo, no quarto do alto e no puxado)
const moldD = era => era === 1 ? 2.5 : era === 2 ? 3.5 : 6, moldO = era => era <= 2 ? 0.03 : 0.055;
const molding = (x0, x1, y0, y1, h, m, era, paint) => cornice(x0, x1, y0, y1, h, m, { d: moldD(era), o: moldO(era), paint: era >= 3 && paint, gold: era === 5, ring: true, slim: true });   // quarto do alto: beiral liso
// Pontas das vigas de tronco, no meio entre o alto da porta e o telhado (casa de tijolo)
const vigas = (M, casas, h, n, porta = 13) => { for (let i = 0; i < n; i++) { const p = M(casas * EDGE_PX * (i + 0.5) / n, (porta + h) / 2); oval(p[0], p[1], 1.6, 1.8, '#a9794a', 1); } };
// Toldo de juncos: cobertura plana (na horizontal) alinhada às paredes, com vigas, espessura e os esteios nos cantos
function awning(x0, x1, y0, y1, h, base = 0, posts = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
  const inX = x => lerp(x, (x0 + x1) / 2, 0.06), inY = y => lerp(y, (y0 + y1) / 2, 0.06);
  for (const [x, y] of posts) beam([Q(inX(x), inY(y), base), Q(inX(x), inY(y), h - 2)], 2.4, PALM);
  shape([Q(x0, y1, h - 2.6), Q(x1, y1, h - 2.6), Q(x1, y1, h), Q(x0, y1, h)], tone('#a8823f', 0.92), null, 1.4);
  shape([Q(x1, y1, h - 2.6), Q(x1, y0, h - 2.6), Q(x1, y0, h), Q(x1, y1, h)], tone('#a8823f', 0.72), null, 1.4);
  shape([Q(x0, y0, h), Q(x1, y0, h), Q(x1, y1, h), Q(x0, y1, h)], REED, () => {
    for (let x = x0 + 0.08; x < x1; x += 0.09) pen([Q(x, y0, h), Q(x, y1, h)], 'rgba(90,60,25,.5)', 1);
  }, 1.5);
}
// Vão escuro com a cortina do time (casa de junco)
function curtain(M, s, w, h, team) {
  shape([M(s - w / 2 - 1.6, 0), M(s + w / 2 + 1.6, 0), M(s + w / 2 + 1.6, h + 1.8), M(s - w / 2 - 1.6, h + 1.8)], PALM, null, 1.3);
  shape([M(s - w / 2, 0), M(s + w / 2, 0), M(s + w / 2, h), M(s - w / 2, h)], DARK, null, 0.9);
  shape([M(s - w / 2, h), M(s + 1, h), M(s - 0.6, h * 0.5), M(s - w / 2 + 1.6, 1), M(s - w / 2, 1)], team.c, () => pen([M(s - w / 2 + 1.8, h), M(s - w / 2 + 2.4, 2)], team.d, 1.1), 1.1);
}
// Parede de junco em feixes verticais, amarrada
function reedWalls(x0, x1, y0, y1, h) {
  return frustum(x0, x1, y0, y1, 0, h, 0.04, '#c6a05e', { paint: (M, len) => {
    for (let s = 2.6; s < len; s += 3.2) pen([M(s, 0), M(s, h)], 'rgba(90,60,25,.45)', 1);
    for (const q of [4, h - 5]) pen([M(0, q), M(len, q)], '#6d4a26', 1.4);
  }, tc: '#b08c48' });
}
// Telhado de juncos com a moldura em toda a volta: `pts` é o contorno (um retângulo ou um L)
function reedRoof(pts, h) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), ring = pts.map(([x, y]) => Q(x, y, h));
  shape(ring, REED, () => { for (let x = Math.min(...xs) + 0.08; x < Math.max(...xs); x += 0.11) pen([Q(x, Math.min(...ys), h), Q(x, Math.max(...ys), h)], 'rgba(90,60,25,.5)', 1); }, 1.6);
  beam([...ring, ring[0], ring[1]], 2.6, '#a8823f');
}
const reedRect = (x0, x1, y0, y1) => [[x0 - 0.01, y1 + 0.01], [x1 + 0.01, y1 + 0.01], [x1 + 0.01, y0 - 0.01], [x0 - 0.01, y0 - 0.01]];
function reedBlock(x0, x1, y0, y1, h, roof = true) {
  const F = reedWalls(x0, x1, y0, y1, h);
  if (roof) reedRoof(reedRect(x0, x1, y0, y1), h);
  return { ...F, top: h };
}
// Cargas do Depósito
const sack = (x, y, k = 0.8) => { const [a, c] = Q(x, y); K.sack(a, c, k); };
const blockStone = (x, y, w = 0.2, h = 7, z = 0, c = '#d9c39a') => frustum(x, x + w, y, y + w, z, z + h, 0.006, c, { w: 1.2 });
const logs = (x, y, len = 0.42) => { for (const [d, k] of [[0, 2], [0.12, 2], [0.06, 5.2]]) K.log(Q(x, y + d, k), Q(x + len, y + d, k), 1.9, '#a9794a'); };

// Duas janelas no quarto do alto, com folga entre elas (`casas` = largura real da parede)
const twin = (M, casas, h, m, t) => { for (const u of [0.27, 0.69]) win(M, casas * EDGE_PX * u, h, m, 4, t); };
// Puxado encostado na parede do lado do corpo: recorta as paredes na linha do encontro (a parede é inclinada), sem fresta na quina.
// A moldura do telhado vem depois, inteira: um contorno fechado cujo lado de trás corre rente à parede (`roof` recebe o x do encontro).
function against(x1, b, h, yw, ya, top, draw, roof) {
  const xj = z => x1 - b * z / h, a = Q(x1, yw, 0), z = Q(xj(top), yw - 0.05, top), c = dr.ctx, down = [a[0] + (a[0] - z[0]) * 2, a[1] + (a[1] - z[1]) * 2];
  c.save(); trace([down, a, z, Q(xj(top), -2, top), Q(3, -2, 80), Q(3, 3, -30)]); c.clip(); draw(); c.restore();
  pen([a, z], K.OUT, 1.4);
  roof(xj(top));
}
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
    curtain(F.L, 24, 11, 11, team); win(F.R, 22, 8, m, 5, 5);
    flagOn(b, -0.4, -0.45, h, team);
    jar(0.84, 0.18, 0.85); jar(0.76, 0.38, 0.65, '#8f5433'); sack(0.56, 0.6, 0.7);
    return;
  }
  const F = block(x0, x1, y0, y1, 0, h, m, era);
  if (era === 2) vigas(F.L, x1 - x0, h, 7);
  if (era >= 3) for (const s of [11, 37]) win(F.R, s, h - 14, m, 5, 7);
  else win(F.R, 24, 5.4, m, 6, 6);
  const len = (x1 - x0) * EDGE_PX, s = len / 2;
  door(F.L, s, era <= 3 ? 10 : 11, era === 2 ? 13 : era === 3 ? 13 : 13.5, m, { frame: era >= 3 });
  if (era >= 4) for (const d of [-16.5, 16.5]) hang(F.L, s + d, h - 4, 7, era === 5 ? 17 : 15, team, era === 5);
  else for (const d of [-16, 16]) win(F.L, s + d, era === 2 ? 5.4 : h - 13, m, 5, 6);
  // quarto no alto, atrás
  const uh = F.top + (era === 2 ? 12 : era === 3 ? 13 : 16), U = block(x0 + 0.18, 0.02, y0 + 0.18, -0.16, F.top, uh, m, era, { band: false });
  twin(U.L, 0.02 - x0 - 0.18, F.top + (era === 2 ? 2.6 : 3), m, era === 2 ? 4.4 : era === 3 ? 6 : 7);
  if (era === 2) awning(0.13, 0.46, y0 + 0.2, y1 - 0.22, F.top + 10, F.top);
  if (era === 2) flagOn(b, -0.4, -0.5, uh + 3, team);
  if (era >= 4) awning(0.13, 0.46, y0 + 0.2, y1 - 0.22, F.top + 12, F.top);
  if (era === 2) { jar(0.84, 0.18, 0.85); sack(0.68, 0.52, 0.7); }
  else { jar(0.82, -0.3); jar(0.84, -0.06, 0.75, '#8f5433'); }
  if (era === 3) stand(-0.76, 0.76, team);
}
function house1(b, m, era, team) {
  const x0 = -0.9, x1 = 0.18, xw = 0.78, y0 = -0.74, y1 = 0.44, yw = 0.2, h = H[era - 1] + (era >= 3 ? 7 : 3), hw = Math.round(h * (era >= 3 ? 0.45 : 0.56));
  front(b, x0, y0, x1, y1, h);
  if (era === 1) {
    const F = reedBlock(x0, x1, y0, y1, h);
    curtain(F.L, 18, 11, 11, team);
    against(x1, 0.04, h, yw, y0 + 0.09, hw, () => { const W = reedBlock(x1 - 0.12, xw, y0 + 0.1, yw, hw, false); win(W.L, 14, 3, m, 4.5, 4); },
      e => reedRoof(reedRect(e + 0.02, xw, y0 + 0.1, yw), hw));
    flagOn(b, -0.55, -0.45, h, team);
    jar(0.25, 0.29, 0.85); sack(0.3, 0.55, 0.6);
    return;
  }
  const F = block(x0, x1, y0, y1, 0, h, m, era);
  const len = (x1 - x0) * EDGE_PX, s = len / 2;
  if (era === 2) vigas(F.L, x1 - x0, h, 6);
  door(F.L, s, era <= 3 ? 10 : 11, era === 2 ? 13 : 15, m, { frame: era >= 3 });
  if (era >= 4) for (const d of [-12, 12]) hang(F.L, s + d, h - 4, 6, era === 5 ? 18 : 16, team, era === 5);
  else win(F.L, s - 14.4, era === 2 ? 6.4 : h - 13, m, 3.8, 6);
  let W;
  against(x1, 0.05, h, yw, y0 + 0.1, hw, () => { W = block(x1 - 0.12, xw, y0 + 0.1, yw, 0, hw, m, era, { crown: false }); win(W.L, 14, 3.4, m, 5, 5); win(W.R, 17, 3.4, m, 5, 5); },
    e => molding(e + moldO(era) / 2, xw - 0.05, y0 + 0.15, yw - 0.05, hw, m, era, true));
  if (era >= 4) { const U = block(x0 + 0.19, x1 - 0.18, y0 + 0.19, y0 + 0.74, F.top, F.top + 14, m, era, { band: false }); twin(U.L, x1 - x0 - 0.37, F.top + 3, m, 7); }
  if (era === 2) flagOn(b, -0.45, -0.45, F.top, team);
  jar(0.25, 0.29, 0.95); if (era === 2) sack(0.3, 0.55, 0.6); else jar(0.3, 0.54, 0.5, '#8f5433');
  if (era === 3) stand(-0.76, 0.78, team);
}
function house2(b, m, era, team) {
  const x0 = -0.84, x1 = 0.78, y0 = -0.62, y1 = 0.2, py = 0.58, pw = 0.3, cx = 0.22, h = H[era - 1];
  front(b, x0, y0, x1, y1, h);
  if (era === 1) {
    const F = reedWalls(x0, x1, y0, y1, h);
    win(F.L, 10, 7, m, 5, 5); win(F.R, (y1 - y0) * EDGE_PX / 2, 7, m, 5, 5);
    const E = reedWalls(cx - pw, cx + pw, y1, py, h);
    curtain(E.L, pw * EDGE_PX, 11, 11, team);
    const a = x0 - 0.01, c = x1 + 0.01, d = y0 - 0.01, e = y1 + 0.01, p0 = cx - pw - 0.01, p1 = cx + pw + 0.01, pe = py + 0.01;
    reedRoof([[a, e], [p0, e], [p0, pe], [p1, pe], [p1, e], [c, e], [c, d], [a, d]], h);
    flagOn(b, -0.55, -0.3, h, team);
    jar(0.66, 0.5); jar(0.82, 0.38, 0.75, '#8f5433'); sack(0.9, 0.2, 0.7);
    return;
  }
  const F = block(x0, x1, y0, y1, 0, h, m, era), len = (x1 - x0) * EDGE_PX;
  if (era === 2) vigas(F.L, x1 - x0, h, 9);
  win(F.R, (y1 - y0) * EDGE_PX / 2, era === 2 ? 5.4 : h - 13, m, 6, era === 2 ? 6 : 7);
  if (era >= 4) for (const s of [9.5, len - 4.6]) hang(F.L, s, h - 3, 7, era === 5 ? 18 : 16, team, era === 5);
  else win(F.L, 9.5, era === 2 ? 5.4 : h - 13, m, 5, 6);   // do outro lado da porta a parede da entrada taparia a janela
  // quarto no alto, numa das pontas
  const uh = F.top + (era === 2 ? 12 : era === 3 ? 13 : 16), U = block(x0 + 0.18, -0.06, y0 + 0.18, y1 - 0.17, F.top, uh, m, era, { band: false });
  twin(U.L, -0.06 - x0 - 0.18, F.top + (era === 2 ? 2.6 : 3), m, era === 2 ? 4.4 : era === 3 ? 6 : 7);
  if (era === 2) awning(-0.1, x1 - 0.21, y0 + 0.2, y1 - 0.21, F.top + 9, F.top);
  if (era === 2) flagOn(b, -0.45, -0.3, uh + 3, team);
  if (era >= 4) awning(-0.1, x1 - 0.21, y0 + 0.2, y1 - 0.21, F.top + 12, F.top);
  const eh = h - (era === 2 ? 2 : 1), E = block(cx - pw, cx + pw, y1, py, 0, eh, m, era);
  door(E.L, pw * EDGE_PX, 10, era === 2 ? 13 : 12, m, { frame: era >= 3 });
  jar(0.72, 0.52); jar(0.86, 0.34, 0.75, '#8f5433');
  if (era === 2) sack(0.92, 0.16, 0.7);
  if (era === 3) stand(-0.76, 0.66, team);
}

// ================================================================ CASA, Era V: vila de nobre com jardim murado
// Muda a forma, não o enfeite: dois pisos recuados, captador de vento (malqaf), muro, palmeira e tanque.
// As molduras são as lisas da Era IV; o ouro fica só nos panos do time.
const storey = (x0, x1, y0, y1, h0, h, m) => block(x0, x1, y0, y1, h0, h, m, 4, { band: h0 === 0 });
// Malqaf: cunha no telhado com a boca virada para a frente
function malqaf(x0, x1, y0, y1, z, hh, m) {
  shape([Q(x0, y1, z + hh), Q(x1, y1, z + hh), Q(x1, y0, z + 1), Q(x0, y0, z + 1)], tone(m.wall, 1.12), null, 1.6);
  shape([Q(x1, y1, z), Q(x1, y0, z), Q(x1, y0, z + 1), Q(x1, y1, z + hh)], tone(m.wall, lit('R')), null, 1.6);
  shape([Q(x0, y1, z), Q(x1, y1, z), Q(x1, y1, z + hh), Q(x0, y1, z + hh)], tone(m.wall, lit('L') * 1.03), null, 1.6);
  shape([Q(x0 + 0.05, y1, z + 2.5), Q(x1 - 0.05, y1, z + 2.5), Q(x1 - 0.05, y1, z + hh - 2.5), Q(x0 + 0.05, y1, z + hh - 2.5)], DARK, null, 1);
  for (const u of [0.35, 0.65]) pen([Q(lerp(x0, x1, u), y1, z + 2.5), Q(lerp(x0, x1, u), y1, z + hh - 2.5)], m.trim, 1.4);
  beam([Q(x0, y1, z + hh), Q(x1, y1, z + hh)], 2.4, m.trim);
}
// Quintal murado: o mesmo muro de peça única da Casa do governador, em volta do lote todo.
// Folga: o muro da frente (8 px) esconde o que estiver a menos de 0,25 casa dele.
const WH = 8;
function yard(m, inside) {
  const E = enclosure(-0.96, 0.96, -0.96, 0.96, WH, m, { closed: true, gap: [-0.2, 0.16] });
  E.back();
  inside();
  E.front(() => {   // a ponta do muro que fica à vista no vão do portão
    shape([Q(-0.2, 0.96, 0), Q(-0.2, 0.79, 0), Q(-0.2, 0.79, WH), Q(-0.2, 0.96 - 0.035, WH)], tone(m.low, lit('R')), null, 1.6);
  });
}
function tank(x0, x1, y0, y1, m) {
  shape([Q(x0, y1, 1), Q(x1, y1, 1), Q(x1, y0, 1), Q(x0, y0, 1)], m.trim, null, 1.5);
  shape([Q(x0 + 0.06, y1 - 0.06, 1), Q(x1 - 0.06, y1 - 0.06, 1), Q(x1 - 0.06, y0 + 0.06, 1), Q(x0 + 0.06, y0 + 0.06, 1)], '#3f93ad', () => pen([Q(x0 + 0.1, y0 + 0.13, 1), Q(x1 - 0.14, y0 + 0.13, 1)], 'rgba(220,245,250,.7)', 1.3), 1.1);
  const [a, c] = Q(lerp(x0, x1, 0.4), lerp(y0, y1, 0.65), 1); oval(a, c, 3.2, 1.7, '#4f8a3c', 0.8); oval(a + 1, c - 1.3, 1.3, 1.1, '#f4dbe4', 0.7);
}
// o que fica no quintal é igual nos três: tanque à direita, palmeira e jarro à esquerda, fora da frente da casa
function garden(m) {
  tank(0.16, 0.48, 0.1, 0.42, m);
  jar(-0.4, 0.42, 0.8, '#8f5433');
  palm(-0.68, 0.44, 34, -3);
}
function villa0(b, m, team) {
  const x0 = -0.62, x1 = 0.52, y0 = -0.76, y1 = -0.04, h = 28, s = (x1 - x0) * EDGE_PX / 2;
  front(b, x0, y0, x1, y1, h);
  yard(m, () => {
    const F = storey(x0, x1, y0, y1, 0, h, m);
    win(F.R, (y1 - y0) * EDGE_PX / 2, 11, m, 5, 9);
    door(F.L, s, 10, 16, m);
    for (const d of [-15.6, 15.6]) hang(F.L, s + d, h - 3, 5.4, 17, team, true);
    const U = storey(x0 + 0.18, 0.0, y0 + 0.18, -0.28, F.top, F.top + 19, m);
    for (const u of [0.28, 0.72]) win(U.L, (0.0 - x0 - 0.18) * EDGE_PX * u, F.top + 5, m, 3.4, 8);
    malqaf(x0 + 0.26, -0.1, y0 + 0.26, y0 + 0.42, U.top, 12, m);
    garden(m);
  });
}
function villa1(b, m, team) {
  const x0 = -0.66, x1 = -0.04, xw = 0.54, y0 = -0.74, y1 = 0.02, yw = -0.14, h = 44, hw = 22, s = (x1 - x0) * EDGE_PX / 2;
  front(b, x0, y0, x1, y1, h);
  yard(m, () => {
    const F = storey(x0, x1, y0, y1, 0, h, m);
    door(F.L, s, 9, 15, m, { frame: false });
    for (const u of [0.28, 0.72]) win(F.L, (x1 - x0) * EDGE_PX * u, 30, m, 4.5, 8);
    for (const d of [-9, 9]) hang(F.L, s + d, 26, 4.2, 13, team, true);
    malqaf(x0 + 0.16, x1 - 0.16, y0 + 0.16, y0 + 0.4, F.top, 14, m);
    let W;
    against(x1, 0.05, h, yw, y0 + 0.1, hw, () => { W = block(x1 - 0.12, xw, y0 + 0.1, yw, 0, hw, m, 4, { crown: false }); win(W.L, 10.5, 6, m, 4, 8); win(W.L, 18.5, 6, m, 4, 8); win(W.R, (yw - y0 - 0.1) * EDGE_PX / 2, 6, m, 5, 8); },
      e => molding(e + moldO(4) / 2, xw - 0.05, y0 + 0.15, yw - 0.05, hw, m, 4, true));
    garden(m);
  });
}
function villa2(b, m, team) {
  const x0 = -0.66, x1 = 0.52, y0 = -0.76, y1 = -0.08, h = 34, len = (x1 - x0) * EDGE_PX;
  front(b, x0, y0, x1, y1, h);
  yard(m, () => {
    const F = storey(x0, x1, y0, y1, 0, h, m);
    door(F.L, len / 2, 10, 16, m);
    for (const d of [-15.6, 15.6]) hang(F.L, len / 2 + d, h - 3, 5.4, 19, team, true);
    for (const u of [0.3, 0.7]) win(F.R, (y1 - y0) * EDGE_PX * u, 16, m, 4.5, 9);
    malqaf(x0 + 0.14, x0 + 0.46, y0 + 0.16, y0 + 0.4, F.top, 13, m);
    const U = storey(-0.11, x1 - 0.18, y0 + 0.18, y1 - 0.17, F.top, F.top + 18, m);
    for (const u of [0.27, 0.73]) win(U.L, (x1 - 0.07) * EDGE_PX * u, F.top + 4, m, 3.4, 8);
    garden(m);
  });
}
const VILLAS = [villa0, villa1, villa2];

// ================================================================ DEPÓSITO
// Carga na frente, sempre os quatro recursos à vista: sacos, toras, blocos e jarros
function cargo(y = 0.62, stone = true) {
  sack(-0.74, y + 0.1, 0.8); sack(-0.57, y + 0.17, 0.66);
  if (stone) { blockStone(0.46, y + 0.02, 0.2, 7); blockStone(0.7, y - 0.06, 0.18, 6); }
}
// Abóbada de um armazém comprido (corre em y): fachada em arco na frente
function vault(x0, x1, y0, y1, h, rise, m, era, team) {
  const n = 10, X = i => lerp(x0, x1, i / n), Z = i => h + rise * Math.sin(Math.PI * i / n);
  const W = frustum(x0, x1, y0, y1, 0, h, 0, m.wall, { courses: true, brick: era <= 2, paint: bands(era), top: false });
  const back = Array.from({ length: n + 1 }, (_, i) => Q(X(i), y0, Z(i))), front = Array.from({ length: n + 1 }, (_, i) => Q(X(i), y1, Z(i)));
  for (let i = 0; i < n; i++) { const c = tone(m.wall, 1.14 - 0.3 * i / n); trace([front[i], front[i + 1], back[i + 1], back[i]]); dr.ctx.fillStyle = c; dr.ctx.fill(); dr.ctx.strokeStyle = c; dr.ctx.lineWidth = 0.6; dr.ctx.stroke(); }
  for (const i of [3, 7]) pen([front[i], back[i]], 'rgba(90,60,30,.35)', 1);
  // Perspectiva: a câmera só vê o arco do fundo a partir do ponto em que a curva "vira" (inclinação = 32 px por casa);
  // antes dele, o que aparece é a aresta da própria abóbada, que corre até a fachada. Sem isso o aro passa por cima do telhado vizinho.
  const u = Math.acos(Math.min(1, 32 * (x1 - x0) / (rise * Math.PI))) / Math.PI, xs = lerp(x0, x1, u), zs = h + rise * Math.sin(Math.PI * u);
  const seen = [Q(xs, y0, zs), ...back.filter((_, i) => i / n > u + 0.02)];
  const rim = [Q(xs, y1, zs), ...seen];   // a moldura dá a volta: a aresta à esquerda e o arco do fundo
  pen([...rim, front[n]], K.OUT, 3.6); pen(rim, era === 5 ? GOLD : m.trim, 2);
  shape(Array.from({ length: n + 1 }, (_, i) => Q(X(i), y1, Z(i))).concat([Q(x1, y1, h - 0.6), Q(x0, y1, h - 0.6)]), tone(m.wall, lit('L') * 1.02), null, 0.6);
  pen(Array.from({ length: n + 1 }, (_, i) => Q(X(i), y1, Z(i))), K.OUT, 3.6);
  pen(Array.from({ length: n + 1 }, (_, i) => Q(X(i), y1, Z(i))), era === 5 ? GOLD : m.trim, 2);
  beam([Q(x1, y1, h), Q(x1, y0, h)], 1.6, era === 5 ? GOLD : m.trim);
  return { ...W, s: (x1 - x0) * EDGE_PX / 2 };
}
// Correção de olho: no desenho isométrico a porta no centro exato parece puxada para a quina da frente
const OT = 1.2;
// modelo 0: armazéns abobadados lado a lado (Era I: alpendre de junco com a carga embaixo)
function store0(b, m, era, team, cor = era) {   // era: o desenho · cor: a paleta
  const y0 = -0.8, y1 = 0.36;
  if (era === 1) {
    const x0 = -0.8, x1 = 0.72;
    const wa = x0 + 0.046, wb = x1 - 0.046, wy = y0 + 0.024;   // o painel vai de poste a poste, sem sobrar
    shape([Q(wa, wy, 0), Q(wb, wy, 0), Q(wb, wy, 18), Q(wa, wy, 18)], '#c6a05e', () => { for (let u = 0.04; u < 1; u += 0.06) pen([Q(lerp(wa, wb, u), wy, 0), Q(lerp(wa, wb, u), wy, 18)], 'rgba(90,60,25,.5)', 1); }, 1.6);
    logs(-0.66, -0.56); jar(0.16, -0.46); jar(0.38, -0.46, 0.85, '#8f5433'); jar(0.56, -0.4);
    awning(x0, x1, y0, 0, 22);
    flagOn(b, -0.5, -0.5, 22, team);
    sack(-0.66, 0.34, 0.85); sack(-0.46, 0.4, 0.75); sack(-0.6, 0.6, 0.7);
    blockStone(0.34, 0.26, 0.22, 8); blockStone(0.6, 0.24, 0.2, 7); blockStone(0.46, 0.52, 0.18, 6);
    return;
  }
  const two = era === 2, xs = two ? [[-0.82, -0.04], [-0.04, 0.74]] : [[-0.86, -0.32], [-0.32, 0.22], [0.22, 0.76]], h = [0, 18, 21, 23, 26][era - 1], rise = two ? 13 : 11;
  front(b, xs[0][0], y0, xs[xs.length - 1][1], y1, h);
  xs.forEach(([a, c], i) => {
    const V = vault(a, c, y0, y1, h, rise, m, cor, team), mid = i === (two ? 0 : 1);
    const dt = two ? 14 : 15, wy = 19, cs = V.s - OT;   // janela pequena, inteira dentro do frontão
    door(V.L, cs, two ? 11 : 9, dt, m, { frame: false });
    const janela = () => two ? win(V.L, cs, wy, m, 4.4, 5) : win(V.L, cs, h + 1, m, 3, 3);
    if (!mid || two) janela();
    else if (era >= 4) hang(V.L, cs, h + rise - 6, 6, 10, team, era === 5);
    else janela();
    if (i === xs.length - 1) for (const s of [13, 31]) win(V.R, s, h - 11, m, 5, 6);
  });
  if (era === 2) flagOn(b, -0.43, -0.4, h + rise, team);
  jar(0.86, -0.42); jar(0.88, -0.16, 0.75, '#8f5433'); logs(-0.34, 0.66, 0.4);
  if (era === 3) stand(-0.93, 0.5, team);
  cargo(0.6);
}
// modelo 1: depósito de telhado plano com o alpendre da carga do lado
function store1(b, m, era, team) {
  const x0 = -0.82, x1 = 0.2, xw = 0.82, y0 = -0.76, y1 = 0.42, h = [18, 24, 28, 31, 34][era - 1], len = (x1 - x0) * EDGE_PX, s = len / 2;
  front(b, x0, y0, x1, y1, h);
  if (era === 1) {
    const F = reedBlock(x0, x1, y0, y1, h);
    curtain(F.L, s, 14, 11, team);
    flagOn(b, -0.55, -0.45, h, team);
  } else {
    const F = block(x0, x1, y0, y1, 0, h, m, era);
    if (era === 2) vigas(F.L, x1 - x0, h, 6, 15);
    door(F.L, s - OT, 15, era === 2 ? 15 : 17, m, { frame: era >= 3 });
    if (era >= 4) for (const d of [-16.5, 16.5]) hang(F.L, s + d, h - 4, 6, era === 5 ? 19 : 17, team, era === 5);
    // no terraço: as bocas dos silos
    domes([[-0.42, -0.3], [-0.1, -0.34]], F.top, m);
    if (era === 2) flagOn(b, -0.24, 0.2, F.top, team);
  }
  // carga debaixo do alpendre
  logs(0.3, -0.62, 0.42); jar(0.36, -0.24); jar(0.58, -0.22, 0.85, '#8f5433'); blockStone(0.34, -0.02, 0.2, 7); blockStone(0.57, 0.02, 0.18, 6); sack(0.52, 0.34, 0.8);
  awning(x1 - 0.05, xw, y0 + 0.04, 0.2, era === 1 ? 13 : Math.max(16, h - 8), 0, [[xw, y0 + 0.04], [xw, 0.2]]);
  if (era === 3) stand(-0.95, 0.56, team);
  sack(-0.5, 0.76, 0.8); sack(-0.32, 0.82, 0.66); jar(0.04, 0.72, 0.85); jar(0.24, 0.7, 0.7, '#8f5433'); blockStone(0.52, 0.64, 0.2, 7);
}

// Silo redondo em colmeia: boca no alto, portinhola embaixo; pintado da Era IV em diante
function silo(x, y, rad, h, m, era) {
  K.lathe(x, y, [[0, rad], [h * 0.55, rad * 0.97], [h * 0.78, rad * 0.78], [h * 0.93, rad * 0.45], [h, rad * 0.22]], m.wall, M => {
    if (era >= 4) for (const [z, c] of [[3.4, RED], [6.4, TEAL]]) pen([-14, -9, -4, 0, 4, 9, 14].map(t => M(t, z)), c, 2.4);
    pen([-14, -9, -4, 0, 4, 9, 14].map(t => M(t, h * 0.55)), 'rgba(90,60,30,.35)', 1.2);
    shape([M(-3.4, 9), M(3.4, 9), M(3.4, 16), M(-3.4, 16)], '#6d4426', null, 1.2);
  }, 1.7);
  K.lid(x, y, rad * 0.24, h, era === 5 ? GOLD : m.trim, 1.3);
}
// Cúpula no terraço: o centro fica a 0,4 casa das bordas de trás, para não cobrir a faixa do beiral
const domes = (list, z, m) => { for (const [x, y] of list) { K.lathe(x, y, [[z, 0.13], [z + 2.5, 0.122], [z + 5, 0.085], [z + 6.5, 0.04]], m.wall, null, 1.4); K.lid(x, y, 0.04, z + 6.5, m.trim, 1.1); } };
// ---------- modelo 0, Era IV: duas abóbadas e a torre do escriba ----------
function granary4(b, m, team, cor) {
  const y0 = -0.82, y1 = 0.34, h = 22;
  front(b, -0.9, y0, 0.8, y1, h);
  for (const [a, c] of [[-0.9, -0.36], [-0.36, 0.18]]) { const V = vault(a, c, y0, y1, h, 11, m, cor, team); door(V.L, V.s - OT, 9, 15, m, { frame: false }); win(V.L, V.s - OT, h + 1, m, 3, 3); }
  const x0 = 0.16, x1 = 0.8, T = block(x0, x1, -0.62, y1 + 0.08, 0, 42, m, cor), s = (x1 - x0) * EDGE_PX / 2;
  door(T.L, s - OT, 9, 15, m, { frame: false });
  hang(T.L, s - OT, 38, 7, 14, team);
  for (const q of [10, 24]) win(T.R, q, 26, m, 5, 8);
  domes([[0.54, -0.08]], T.top, m);
  jar(0.9, -0.5); logs(-0.34, 0.62, 0.4); cargo(0.6, false);
}
// ---------- modelo 0, Era V: nave central alta entre duas torres ----------
function granary5(b, m, team) {
  const y0 = -0.8, y1 = 0.3, h = 28;
  front(b, -0.92, y0, 0.86, y1, h);
  const tower = (a, c) => { const T = block(a, c, -0.4, y1, 0, 44, m, 4), s = (c - a) * EDGE_PX / 2; win(T.L, s, 33, m, 5, 7); hang(T.L, s, 28, 7, 18, team, true); return T; };
  tower(-0.92, -0.48);
  const V = vault(-0.48, 0.42, y0, y1, h, 17, m, 5, team);
  door(V.L, V.s - OT, 11, 17, m, { small: true });
  win(V.L, V.s - OT, 29.6, m, 4.6, 6);
  const R = tower(0.42, 0.86);
  win(R.R, 14, 30, m, 5, 7);
  jar(0.9, -0.5); jar(0.92, -0.72, 0.75, '#8f5433'); logs(-0.34, 0.66, 0.4); cargo(0.62, false);
}
// ---------- modelo 1, Era III: armazém com dois silos em colmeia ----------
function silos3(b, m, team, cor) {
  const x0 = -0.86, x1 = -0.12, y0 = -0.7, y1 = 0.2, h = 32, s = (x1 - x0) * EDGE_PX / 2;
  front(b, x0, y0, x1, y1, h);
  const F = block(x0, x1, y0, y1, 0, h, m, cor);
  door(F.L, s - OT, 11, 15, m, { small: true });
  domes([[-0.4, -0.1]], F.top, m);
  silo(0.5, -0.45, 0.22, 33, m, cor); silo(0.55, 0.2, 0.22, 33, m, cor);
  stand(-0.95, 0.56, team);
  logs(0.24, 0.62, 0.42); sack(-0.6, 0.64, 0.8); sack(-0.42, 0.72, 0.66); jar(0.0, 0.8, 0.8); jar(0.18, 0.84, 0.68, '#8f5433'); blockStone(0.72, 0.5, 0.18, 6);
}
// ---------- modelo 1, Era IV: armazém largo com o alpendre de carga na frente ----------
function dock4(b, m, team, cor) {
  const x0 = -0.86, x1 = 0.76, y0 = -0.86, y1 = -0.18, h = 40, len = (x1 - x0) * EDGE_PX;
  front(b, x0, y0, x1, y1, h);
  const F = block(x0, x1, y0, y1, 0, h, m, cor);
  for (const u of [len / 4 - 1.8, len * 3 / 4 - 1.8]) door(F.L, u, 10, 16, m, { frame: false });   // uma em cada vão do alpendre
  for (const d of [-7.5, 7.5]) hang(F.R, (y1 - y0) * EDGE_PX / 2 + d, h - 4, 6, 19, team);
  domes([[-0.46, -0.45], [-0.02, -0.45], [0.42, -0.45]], F.top, m);
  const ax = x0 + 0.02, bx = x1 - 0.02, yf = y1 + 0.12;
  awning(ax, bx, y1 - 0.03, yf, 28, 0, [[ax, yf], [(ax + bx) / 2, yf], [bx, yf]]);   // do tamanho da casa
  logs(-0.84, 0.46, 0.38); sack(-0.3, 0.68, 0.8); sack(-0.12, 0.76, 0.66); jar(0.3, 0.64); jar(0.5, 0.62, 0.85, '#8f5433'); blockStone(0.68, 0.42, 0.18, 6);
}
// ---------- modelo 1, Era V: celeiro real, casa alta e pátio de silos ----------
function silos5(b, m, team) {
  const x0 = -0.88, x1 = -0.14, y0 = -0.86, y1 = 0.02, h = 44, s = (x1 - x0) * EDGE_PX / 2;
  front(b, x0, y0, x1, y1, h);
  const F = block(x0, x1, y0, y1, 0, h, m, 4);
  door(F.L, s - OT, 11, 17, m, { small: true });
  for (const d of [-13, 13]) hang(F.L, s - OT + d, h - 5, 6, 20, team, true);
  domes([[-0.45, -0.32]], F.top, m);
  silo(0.44, -0.62, 0.27, 50, m, 5); silo(0.54, -0.06, 0.27, 45, m, 5); silo(0.62, 0.52, 0.23, 34, m, 5);
  sack(-0.62, 0.68, 0.8); sack(-0.44, 0.76, 0.66); blockStone(-0.1, 0.64, 0.2, 7); blockStone(0.14, 0.7, 0.18, 6);
}

const HOUSES = [house0, house1, house2], STORES = [store0, store1];
export function drawEgyptHouseArt(b, era, team) { const m = mats(era); scene(b, () => { ground(b, era, m); if (era === 5) VILLAS[b.model || 0](b, m, team); else HOUSES[b.model || 0](b, m, era, team); }); }
// Eras III e IV trocadas (pedido de 27/12): o desenho que nasceu como IV é a III e vice-versa; a paleta é sempre a da era
export function drawEgyptStoreArt(b, era, team) {
  const m = mats(era), k = b.model || 0;
  scene(b, () => {
    ground(b, era, m);
    if (era <= 2) STORES[k](b, m, era, team);
    else if (era === 3) [granary4, dock4][k](b, m, team, era);
    else if (era === 4) { if (k) silos3(b, m, team, era); else store0(b, m, 3, team, era); }
    else [granary5, silos5][k](b, m, team);
  });
}
