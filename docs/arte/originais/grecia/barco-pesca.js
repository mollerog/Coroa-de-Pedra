
// ---------- Barco de pesca GREGO (amostra) ----------
// II barco a remo; III vela quadrada pequena; IV faixa pintada e vela maior; V maior, filete dourado.
const GR = { 2: { L: 14, B: 5.2, H: 5, wood: '#9a7146' }, 3: { L: 16, B: 6.2, H: 5.6, wood: '#a87443' }, 4: { L: 18, B: 7, H: 6.2, wood: '#8f5f38' }, 5: { L: 19.5, B: 7.6, H: 6.6, wood: '#6f4a2e' } };
// poste curvo da popa (volta para dentro) e roda de proa com o talha-mar
function poste(h, e, s) {   // s = -1 popa, +1 proa
  const x = s * h.L, z = h.z(s) - 1.5, pts = s < 0 ? [[x, z - 2], [x - 2.4, z + 3.5], [x - 2.6, z + 8], [x - .4, z + 11], [x + 2.4, z + 10.4], [x + 3, z + 8.4]] : [[x - .4, z - 2], [x + 1.8, z + 3], [x + 1.8, z + 6.5], [x + .6, z + 8.5]];
  // curva lisa pelos pontos (Catmull-Rom)
  const P4 = [pts[0], ...pts, pts[pts.length - 1]], liso = [];
  for (let i = 1; i < P4.length - 2; i++) for (let j = 0; j < 6; j++) { const t = j / 6, c = n => .5 * (2 * P4[i][n] + (P4[i + 1][n] - P4[i - 1][n]) * t + (2 * P4[i - 1][n] - 5 * P4[i][n] + 4 * P4[i + 1][n] - P4[i + 2][n]) * t * t + (3 * P4[i][n] - P4[i - 1][n] - 3 * P4[i + 1][n] + P4[i + 2][n]) * t * t * t); liso.push([c(0), c(1)]); }
  liso.push(pts[pts.length - 1]);
  const p = liso.map(([a, b]) => at(a, 0, b)), k = e >= 4 ? 1 : .85;
  beam(p, 2.6 * k, '#8a5c34'); if (e === 5) { const q = p[p.length - 1]; oval(q[0], q[1], 1.6, 1.6, GOLD, 1); }
}
function talhamar(h) { shape([at(h.L * .86, 0, 3.2), at(h.L + 5, 0, .6), at(h.L * .86, 0, -.2)], '#7a5030', null, 1.4); }
// olho pintado na proa, deitado no costado
function olho(h, s, [i0, i1]) {
  const u = .7; if ((u + 1) / 2 * N < i0 + .3 || (u + 1) / 2 * N > i1 - .3) return;
  const q = (du, t) => h.p(s, u + du, t), white = [q(-.14, .66), q(-.07, .93), q(.04, .92), q(.13, .66), q(.04, .4), q(-.07, .42)];
  shape(white, '#f6efdc', null, 1.1); const c = q(.02, .66); oval(c[0], c[1], 1.05 * KK ** .7, 1.15 * KK ** .7, '#231712'); pen([q(-.17, .92), q(-.04, 1.1), q(.1, .96)], '#231712', .9);
}
function leme(h, s) {   // remo de governo, um de cada lado da popa
  const a = at(-h.L * .66, s * (h.w(-.66) + .6), h.H + 4), b = at(-h.L * .98, s * (h.w(-.98) + 4), -1);
  beam([a, b], 1.4, '#c9a46e'); beam([lerpP(a, b, .68), b], 3.4, '#b98a55');
}
function piloG(x, z, k) { const [px, py] = at(x, 0, z); shape([[px - 2.5 * k, py - 9.9 * k], [px - 1.2 * k, py - 12.6 * k], [px, py - 14.2 * k], [px + 1.2 * k, py - 12.6 * k], [px + 2.5 * k, py - 9.9 * k]], '#d9b77a', () => oval(px + 1.6 * k, py - 11 * k, 1 * k, 2.6 * k, 'rgba(80,50,20,.3)'), 1.2); }
function pote(x, y, z, k = 1) { const [a, b] = at(x, y, z); shape([[a - 1 * k, b], [a - 3.2 * k, b - 4.5 * k], [a - 2.4 * k, b - 7.6 * k], [a - 1.1 * k, b - 8.6 * k], [a - 1.2 * k, b - 10.4 * k], [a + 1.2 * k, b - 10.4 * k], [a + 1.1 * k, b - 8.6 * k], [a + 2.4 * k, b - 7.6 * k], [a + 3.2 * k, b - 4.5 * k], [a + 1 * k, b]], '#b4653a', () => pen([[a - 3.2 * k, b - 5.6 * k], [a + 3.2 * k, b - 5.6 * k]], '#3a2418', 1.2), 1.3); }

export function greekFish(f, color) {
  const e = f.era, g = GR[e], h = hullOf({ L: g.L, B: g.B, H: g.H, bow: 4.2, stern: 4.6, tail: .14, bul: 3 }), d = h.H - h.bul, k = g.L / 17.5, items = [], put = (x, y, fn) => items.push([depth(x, y), fn]);
  water(h, f.moving);
  ctx.translate(0, loop(0) * .6);
  if (S > 0) poste(h, e, -1); if (S < 0) poste(h, e, 1);   // poste do lado de lá, antes do casco
  const fx = -g.L * .52;
  put(fx, 0, () => { sailor(fx, 0, d, color, { hat: 'cap', k: 1.12, arm: () => at(fx - 4, (C >= 0 ? 1 : -1) * 2.6, d + 6) }); piloG(fx, d, 1.12); });
  if (e >= 3) {
    const mx = g.L * .16, z1 = { 3: 33, 4: 37, 5: 40 }[e], W = { 3: 15, 4: 18, 5: 20 }[e];
    put(mx, 0, () => {
      const head = square(mx, d + 14, z1, d, W, color, { 3: [[.4, .6]], 4: [[.16, .34], [.66, .84]], 5: [[0, .2], [.8, 1]] }[e]);
      rope(head, at(h.L * .96, 0, h.z(.96) + 3)); rope(head, at(-h.L * .96, 0, h.z(-.96) + 5));
      streamer([head[0], head[1] - 1], e === 5 ? 10 : 8, 3.4, color);
    });
  } else {
    put(1, 0, () => beam([at(1, -h.B * .85, h.H - .8), at(1, h.B * .85, h.H - .8)], 2, '#b98a55'));
  }
  put(g.L * .52, .1, () => netHeap(g.L * .5, 0, d, .68 * k));
  put(-g.L * .14, .1, () => basket(-g.L * .14, 0, d, .75, 2));
  if (e >= 4) put(g.L * .34, -h.B * .4, () => { pote(g.L * .34, -h.B * .4, d, 1); pote(g.L * .26, -h.B * .15, d, .9); });
  const far = s => { leme(h, s); if (e === 2) oars(h, s, 2, -.16, .42, f.moving, 11); };
  vessel(h, { wood: g.wood, rim: e === 5 ? '#8a5c38' : g.wood, gold: e === 5, color, rows: [.26, .46], band: e === 3 ? [.74, .86] : e >= 4 ? [.62, .86] : null }, items,
    { far, near: (s, r) => olho(h, s, r), near2: far });
  if (S <= 0) poste(h, e, -1); if (S >= 0) poste(h, e, 1);
  // sem talha-mar pontudo: parecia esporão de guerra
}

export function prancha(tipo) {
  G.title = false; style.cache = false;
  const cv = document.createElement('canvas'); cv.width = 1600; cv.height = 1250;
  const c = cv.getContext('2d'); setContext(c); c.fillStyle = '#3f86a8'; c.fillRect(0, 0, cv.width, cv.height);
  const label = (t, x, y, s = 24) => { c.font = `600 ${s}px sans-serif`; c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(t, x + 1, y + 1); c.fillStyle = '#fff'; c.fillText(t, x, y); };
  const boat = (e, dir, sx, sy, z, color = TEAM_COLORS[0]) => { near = true; ph = .2; aim(dir / DIRS * TAU); c.save(); c.translate(sx, sy); c.scale(z, z); c.lineJoin = c.lineCap = 'round'; greekFish({ era: e, moving: false }, color); c.restore(); };
  label('Barco de pesca grego: time azul', 800, 42, 30);
  [2, 3, 4, 5].forEach((e, i) => { const x = 200 + i * 400; label('Era ' + { 2: 'II', 3: 'III', 4: 'IV', 5: 'V' }[e], x, 910);
    [[1, 310], [2, 580], [9, 820]].forEach(([dir, y]) => boat(e, dir, x, y, 5)); });
  label('Tamanho no jogo (zoom 1,4), a partir de vários lados', 800, 980, 22);
  [2, 3, 4, 5].forEach((e, i) => { boat(e, 1, 140 + i * 400, 1100, 1.4); boat(e, 5, 240 + i * 400, 1110, 1.4); boat(e, 12, 330 + i * 400, 1100, 1.4, TEAM_COLORS[1]); });
  return cv.toDataURL('image/png');
}

// o barco da Era II guardado no galpão (ou encalhado): sem pescador, sem remos na água e sem espuma
// (sx, sy) no espaço da construção; k = escala; proa para a água (+y do mundo = direção 6 de 16)
export function barcoSeco(sx, sy, k = 2, tomba = 0) {
  const g = GR[2], h = hullOf({ L: g.L, B: g.B, H: g.H, bow: 4.2, stern: 4.6, tail: .14, bul: 3 }), d = h.H - h.bul, items = [], put = (x, y, fn) => items.push([depth(x, y), fn]);
  near = true; ph = 0; aim(6 / DIRS * TAU);
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(tomba); KK = k;   // aumenta o modelo, não o traço
  poste(h, 2, -1);
  put(1, 0, () => beam([at(1, -h.B * .85, h.H - .8), at(1, h.B * .85, h.H - .8)], 2, '#b98a55'));
  put(-g.L * .4, 0, () => beam([at(-g.L * .4, -h.B * .8, h.H - .8), at(-g.L * .4, h.B * .8, h.H - .8)], 2, '#b98a55'));
  put(g.L * .5, .1, () => netHeap(g.L * .48, 0, d, 1));
  vessel(h, { wood: g.wood, rim: g.wood, color: '#000', rows: [.26, .46], band: null }, items, { far: s => leme(h, s), near: (s, r) => olho(h, s, r), near2: s => leme(h, s) });
  poste(h, 2, 1);
  KK = 1; ctx.restore();
}
