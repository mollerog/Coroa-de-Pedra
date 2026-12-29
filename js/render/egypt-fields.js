// Parte 10 do docs/jogo/16: Campo irrigado (no lugar da Fazenda) e Celeiro (no lugar do Moinho).
// Modelos aprovados pelo Gabriel (28/12/2026). Obra, dano e ruína do Celeiro em site-art.js (EG_PLAN);
// a obra do Campo é daqui, pelos degraus de `grow`, e a ruína também (`drawEgyptFarmRuin`).
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, door, jar, palm, hang, enclosure, royalTiles } from './egypt-homes.js';

const { OUT, scene, P: Q, shape, pen, beam, oval, tone, lit, soil, pad, pennant, standard, lerp, lathe, lid, trace } = K;
const TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', LINEN = '#efe6cc', REED = '#bd9a52', PALM = '#8a6236', DARK = '#2b1a10';
const WATER = '#3f93ad', GRAIN = '#e3b54a';

// Time: I e II bandeirinha · III estandarte sem pé · IV mastro de pé simples · V de pé robusto
export function mark(b, x, y, era, team, h = 24) {
  if (era <= 2) return pennant(Q(x, y, 0), h - 8, 12, team.c, team.d, false, (b.id || 0) * 1.7);
  if (era === 3) return standard(x, y, h + 4, { team: team.c, dark: team.d }, false, 8, 14);
  if (era === 5) { lathe(x, y, [[0, 0.11], [3, 0.105]], '#d9bd87', null, 1.4); lid(x, y, 0.105, 3, '#eed9a8', 1.1); lathe(x, y, [[3, 0.07], [7, 0.045]], '#e6cd98', M => pen([-4, -2, 0, 2, 4].map(t => M(t, 4.4)), TEAL, 1.6), 1.2); }
  else { lathe(x, y, [[0, 0.085], [3.5, 0.075]], '#e6cd98', null, 1.3); lid(x, y, 0.075, 3.5, '#f4e6c2', 1); }
  pennant(Q(x, y, era === 5 ? 7 : 3.5), h - 4, 13, team.c, team.d, era === 5, (b.id || 0) * 1.7);
}

// ================================================================ CAMPO IRRIGADO
// Água: canais rasos, rentes ao chão, todos da mesma largura. Primeiro todas as margens, depois toda a água,
// para os encontros ficarem limpos; a sombra da margem de trás dá a fundura
const CW = 0.065;   // meia largura
function channels(list, era, dry) {   // list: [x0, x1, y0, y1] em casas
  const lip = ['', '#6f4a2a', '#a86f48', '#cf9c66', '#ead29e', '#f4e6c2'][era];
  const rect = ([x0, x1, y0, y1], g) => [Q(x0 - g, y1 + g, 0.6), Q(x1 + g, y1 + g, 0.6), Q(x1 + g, y0 - g, 0.6), Q(x0 - g, y0 - g, 0.6)];
  for (const r of list) shape(rect(r, 0.028), lip, null, 1.3);
  for (const r of list) shape(rect(r, 0), dry ? '#5a3d24' : WATER, null, 0);
  if (dry) return;
  for (const [x0, x1, y0, y1] of list) {
    const along = x1 - x0 > y1 - y0;
    pen(along ? [Q(x0, y0 + 0.016, 0.6), Q(x1, y0 + 0.016, 0.6)] : [Q(x0 + 0.016, y0, 0.6), Q(x0 + 0.016, y1, 0.6)], 'rgba(20,70,90,.55)', 1.8);
    for (let t = 0.12; t < 0.92; t += 0.26) {
      const u = along ? lerp(x0, x1, t) : (x0 + x1) / 2 + 0.01, v = along ? (y0 + y1) / 2 + 0.01 : lerp(y0, y1, t);
      pen([Q(u, v, 0.8), Q(u + (along ? 0.09 : 0), v + (along ? 0 : 0.09), 0.8)], 'rgba(220,246,250,.75)', 1);
    }
  }
}
const BACK = -0.6;   // linha do canal de trás; atrás dele fica o chão firme onde se instalam as máquinas d'água
const stone = era => ['', '', '#b98052', '#cf9c66', '#ead29e', '#f1dfb4'][era];
// Cais: uma faixa só, de ponta a ponta, atrás do canal (I terra socada; depois tijolo e pedra)
const quay = era => frustum(-0.84, 0.84, -0.83, BACK - 0.095, 0, era === 1 ? 1.5 : 3, 0.01, era === 1 ? '#b08a5a' : stone(era), { w: 1.5, courses: era >= 2, brick: era === 2 });
// Shaduf: dois pés na laje, a vara apontada para o canal, contrapeso atrás e o balde sobre a água
function shaduf(x, era) {
  const y = -0.755, top = 27;
  frustum(x - 0.13, x + 0.13, y - 0.05, y + 0.05, 3, 5, 0.012, era === 2 ? '#a86f48' : era === 3 ? '#b98a5a' : '#d0b27a', { w: 1.4 });   // sapata dos dois pés
  const a = Q(x, y - 0.15, top - 8), z = Q(x, BACK, top + 3);
  for (const d of [-0.09, 0.09]) beam([Q(x + d, y, 5), Q(x, y, top)], 2.6, era === 2 ? PALM : '#a9794a');
  beam([a, z], 2.2, '#c99a5c'); oval(a[0], a[1] + 1.5, 3.2, 3.4, '#8f5433', 1.3);
  const w = Q(x, BACK, 6); pen([z, w], OUT, 1.2);
  shape([[w[0] - 3, w[1] - 3], [w[0] + 3, w[1] - 3], [w[0] + 2, w[1] + 2], [w[0] - 2, w[1] + 2]], '#6d4426', null, 1.2);
  oval(...Q(x, y, top), 1.8, 1.8, '#5d4126', 1);
}
// Roda d'água da Era V: em pé dentro do canal, no mesmo plano dele, com o eixo apoiado num pilar na laje
function sakia(x) {
  const R = 12, cz = 12, W = (a, r = R, dy = 0) => Q(x + Math.cos(a) * r / K.EDGE_PX, BACK + dy, cz + Math.sin(a) * r);
  const ring = (r, dy) => Array.from({ length: 25 }, (_, i) => W(i / 24 * Math.PI * 2, r, dy));
  frustum(x - 0.07, x + 0.07, -0.81, -0.71, 3, cz + 3, 0.008, '#f1dfb4', { w: 1.4, paint: (M, len) => pen([M(0, cz - 2), M(len, cz - 2)], TEAL, 1.8) });
  beam([Q(x, -0.76, cz), Q(x, BACK, cz)], 2.4, PALM);
  const c = dr.ctx; c.save(); trace([Q(x - 0.8, BACK, 1.5), Q(x + 0.8, BACK, 1.5), Q(x + 0.8, BACK, 60), Q(x - 0.8, BACK, 60)]); c.clip();   // o que passa da linha d'água some
  for (const [dy, col] of [[-0.07, '#7d5230'], [0, '#a9794a']]) { pen(ring(R, dy), OUT, 4.4); pen(ring(R, dy), col, 2.8); }
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3; beam([W(a, 0), W(a)], 1.3, '#c99a5c'); oval(...W(a, R + 0.5), 2.2, 2.7, '#b06a3e', 1.1); }
  oval(...W(0, 0), 2.6, 2.6, GOLD, 1.1);
  c.restore();
  for (const d of [-0.22, 0.16]) pen([Q(x + d, BACK, 1.6), Q(x + d + 0.1, BACK, 1.6)], '#eafafd', 2);   // espuma onde a roda entra
}
// Lavouras. `grow` 0..6: broto, haste, madura
function emmer(x, y, g) {
  const [a, c] = Q(x, y, 0.5), h = 2.5 + g * 5.5, col = g > 0.6 ? '#d9ae45' : '#8fae3e';
  for (const k of [-1.6, 0, 1.6]) { const t = [a + k * (1 + g), c - h * (1 - Math.abs(k) * 0.12)]; pen([[a, c], t], OUT, 2); pen([[a, c], t], col, 1); if (g > 0.5) oval(t[0], t[1], 1.1, 2.2, tone(col, 1.25), 0.8); }
}
function onion(x, y, g) {
  const [a, c] = Q(x, y, 0.5), h = 2.5 + g * 3.5, r = 0.8 + g * 1.4;
  for (const k of [-1, 0, 1]) { const t = [a + k * (1.6 + g * 1.6), c - h - (k ? 0 : 2)]; pen([[a, c - 1], t], OUT, 2.6); pen([[a, c - 1], t], k ? '#4f8a35' : '#7cb052', 1.5); }
  if (g > 0.3) { oval(a, c - r * 0.7, r * 1.1, r, g > 0.6 ? '#e8c9a0' : '#cfd8a0', 1.1); oval(a - r * 0.35, c - r, r * 0.35, r * 0.3, '#fff3dc'); }
}
function flax(x, y, g) {
  const [a, c] = Q(x, y, 0.5), h = 2.5 + g * 5.5;
  for (const k of [-1.4, 0, 1.4]) { const t = [a + k * (1.3 + g), c - h * (1 - Math.abs(k) * 0.1)]; pen([[a, c], t], OUT, 1.8); pen([[a, c], t], '#5f9a46', 0.9); if (g > 0.6) oval(t[0], t[1], 1.6, 1.4, '#6f8fe0', 0.8); else if (g > 0.3) oval(t[0], t[1], 0.8, 1.2, '#9ac25a'); }
}
function lettuce(x, y, g) { const [a, c] = Q(x, y, 0.5), r = 1.6 + g * 2.2; oval(a, c - r * 0.5, r, r * 1.05, '#4c8038', 1.1); oval(a - r * 0.3, c - r * 0.8, r * 0.55, r * 0.65, '#7cb052'); oval(a + r * 0.25, c - r * 0.95, r * 0.45, r * 0.55, '#b4d88a'); }
const CROPS = [emmer, onion, flax];

// Cerca da roça: os mesmos lances e portões da Fazenda medieval (a cerca bloqueia), em forma egípcia
const DOOR = { F: ['L', 1], B: ['L', -1], R: ['R', 1], L: ['R', -1] }, GAP = 0.22;
const BH = [0, 4, 5, 6, 6.5, 7], BC = ['', '#8a5f38', '#b98052', '#e3c291', '#ead29e', '#f1dfb4'];
// Ponta do muro que fica à vista no vão do portão: fecha o corte, sem pilar nenhum (a outra ponta não aparece)
const endFace = (g0, y1, h, c) => () => shape([Q(g0, y1, 0), Q(g0, y1 - 0.17, 0), Q(g0, y1 - 0.17, h), Q(g0, y1 - 0.035, h)], tone(c, lit('R')), null, 1.6);
// Marca do time: o mastro sai de cima do muro, junto do portão
function jambMark(b, x, y, z, era, team) {
  const clock = (b.id || 0) * 1.7;
  if (era === 3) { beam([Q(x, y, z), Q(x, y, z + 20)], 2, PALM); hang((s, hh) => Q(x + s / K.EDGE_PX, y + 0.02, hh), 0, z + 19, 9, 13, team); return; }
  if (era >= 4) { const r = era === 5 ? 0.06 : 0.045; lathe(x, y, [[z, r], [z + (era === 5 ? 4 : 2.5), r * 0.7]], era === 5 ? GOLD : '#e6cd98', null, 1.2); }
  pennant(Q(x, y, z + (era >= 4 ? 2 : 0)), 18, 12, team.c, team.d, era === 5, clock);
}
// Muro da roça junta: a faixa a 0,015–0,125 casa para dentro da beirada do CONJUNTO de roças, como uma peça só.
// Cada roça desenha o pedaço que cai no lote dela (a casa de quina de dentro fica com a roça da diagonal),
// então toda quina sai em meia-esquadria, sem tira cruzando nem sobra. Um fio (0,06) repete o muro da vizinha
// de trás, para o chão desta roça não morder a emenda.
const OUTER = 0.015, INNER = 0.125, BEFORE = -1.06;
const LINE = 0.9;   // pen() põe o risco inteiro por cima; shape() só deixa metade: com 1,5 o muro saía o dobro de grosso
function banks(era, J, gates, front, h, done) {
  const c = BC[era], lo = done ? BEFORE : -1;   // em obra a vizinha ainda não emenda nela: não repete nada
  const U = (x, y) => { const i = Math.floor(x) + 1, j = Math.floor(y) + 1; return i >= 0 && i < 2 && j >= 0 && j < 2 || i >= -1 && i <= 2 && j >= -1 && j <= 2 && J(i, j); };
  const inside = (x, y, r) => U(x - r, y - r) && U(x + r, y - r) && U(x - r, y + r) && U(x + r, y + r);
  const ring = (x, y) => inside(x, y, OUTER) && !inside(x, y, INNER);
  // portão: só no lado inteiro livre
  const doors = [...gates].map(k => ({ along: DOOR[k][0] === 'L', s: DOOR[k][1] })).filter(d => [-1, 1].every(e => d.along ? ring(e * (GAP + 0.05), d.s * 0.93) : ring(d.s * 0.93, e * (GAP + 0.05))));
  const band = (x, y) => ring(x, y) && !doors.some(d => { const [a, q] = d.along ? [x, y] : [y, x]; return Math.abs(a) < GAP && Math.abs(q - d.s * 0.93) < 0.07; });
  // da frente (depois da lavoura): o que tem o lado de fora na direção da câmera
  const near = (x, y) => !U(x + INNER, y) || !U(x, y + INNER) || !U(x + INNER, y + INNER);
  const cuts = [lo, 1, -GAP, GAP];
  for (const k of [-1, 0, 1]) for (const d of [-INNER, -OUTER, 0, OUTER, INNER]) cuts.push(k + d);
  const v = [...new Set(cuts.filter(a => a >= lo && a <= 1))].sort((a, b) => a - b), n = v.length - 1;
  const mid = i => (v[i] + v[i + 1]) / 2;
  // fora do lote só se repete o muro que atravessa a emenda reto (repetir uma quina riscava por cima dela)
  const mine = (x, y) => (x > -1 || band(-0.8, y)) && (y > -1 || band(x, -0.8));
  const on = (i, j) => { const x = mid(i), y = mid(j); return band(x, y) && mine(x, y) && near(x, y) === front; };
  const E = 0.004, faces = [], tops = [], edges = [];
  for (const side of ['L', 'R']) {   // L: face voltada para +y · R: voltada para +x
    const at = (a, q) => side === 'L' ? [a, q] : [q, a];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const open = k => k < n && on(...at(k, j)) && !band(...at(mid(k), v[j + 1] + E));
      if (!open(i)) continue;
      let z = i; while (open(z + 1)) z++;
      const a0 = v[i], a1 = v[z + 1], q = v[j + 1];
      // ponta: sem risco quando o muro segue reto (emenda com a roça vizinha)
      const end = (a, d) => !(band(...at(a + d * E, q - E)) && !band(...at(a + d * E, q + E)));
      faces.push({ side, at, a0, a1, q, e0: end(a0, -1), e1: end(a1, 1) });
      i = z;
    }
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    if (!on(i, j)) continue;
    const [x0, x1, y0, y1] = [v[i], v[i + 1], v[j], v[j + 1]];
    tops.push([Q(x0, y1, h), Q(x1, y1, h), Q(x1, y0, h), Q(x0, y0, h)]);
    if (!band(mid(i), y0 - E)) edges.push([Q(x0, y0, h), Q(x1, y0, h)]);
    if (!band(mid(i), y1 + E)) edges.push([Q(x0, y1, h), Q(x1, y1, h)]);
    if (!band(x0 - E, mid(j))) edges.push([Q(x0, y0, h), Q(x0, y1, h)]);
    if (!band(x1 + E, mid(j))) edges.push([Q(x1, y0, h), Q(x1, y1, h)]);
  }
  const depth = f => (f.a0 + f.a1) / 2 + f.q;
  for (const f of faces.sort((a, b) => depth(a) - depth(b))) {
    const M = (s, hh) => Q(...f.at(f.a0 + s / K.EDGE_PX, f.q), hh), len = (f.a1 - f.a0) * K.EDGE_PX;
    shape([M(0, 0), M(len, 0), M(len, h), M(0, h)], tone(c, lit(f.side) * (f.side === 'L' ? 1.02 : 1)), () => {
      if (era >= 2) K.stones(M, 0, len, 0, h, { row: era === 2 ? 4.6 : 7.4, block: era === 2 ? 8 : 14, ink: era === 2 ? 0.24 : 0.16, all: era === 2 ? 0.7 : 0.4 });
      if (era >= 4) pen([M(0, 2.2), M(len, 2.2)], RED, 1.5);
      if (era === 5) pen([M(0, 4.4), M(len, 4.4)], TEAL, 1.5);
    }, 0);
    pen([M(0, 0), M(len, 0)], OUT, LINE);
    if (f.e0) pen([M(0, 0), M(0, h)], OUT, LINE);
    if (f.e1) pen([M(len, 0), M(len, h)], OUT, LINE);
  }
  const d = dr.ctx, cap = tone(tone(c, 1.05), 1.13);
  d.beginPath();
  for (const p of tops) { d.moveTo(...p[0]); for (const q of p.slice(1)) d.lineTo(...q); d.closePath(); }
  d.fillStyle = cap; d.fill(); d.strokeStyle = cap; d.lineWidth = 0.6; d.stroke();   // o traço fino fecha as emendas
  for (const l of edges) pen(l, OUT, LINE);
}
export function drawEgyptFarmArt(b, era, team, { grow = 6, plow = false, rot = false, near4 = '0'.repeat(16), door: gates = 'F' } = {}) {
  const J = (i, j) => near4[(j + 1) * 4 + i + 1] === '1', g = grow / 6, crop = CROPS[b.model || 0];
  // Obra: 1 marcação com estacas · 2–3 canais secos e muro subindo · 4–5 água · 6 a máquina d'água
  const stage = b.progress >= 1 ? 7 : grow, rise = stage > 5 ? 1 : Math.max(0, (stage - 1) / 4);
  if (stage <= 6) grow = stage === 6 ? 3 : 0;
  const g2 = grow / 6, wallH = h => Math.max(1.5, h * rise);
  scene(b, () => {
    soil(1.04, { c: '#8f6c42', k: 0.95, sq: 0.2, wob: 0.012, bits: 0 });
    pad(0.9, plow ? '#5e3f27' : '#77522f', 0.1);
    // trilha nas beiradas encostadas em outra roça
    for (const [i, j, p] of [[0, -1, [-0.9, 0.9, -1, -0.86]], [1, -1, [-0.9, 0.9, -1, -0.86]], [0, 2, [-0.9, 0.9, 0.86, 1]], [-1, 0, [-1, -0.86, -0.9, 0.9]], [2, 0, [0.86, 1, -0.9, 0.9]]]) if (J(i, j)) shape([Q(p[0], p[3]), Q(p[1], p[3]), Q(p[1], p[2]), Q(p[0], p[2])], '#a07a4e', null, 0);
    const alone = !near4.includes('1') && gates === 'F';
    const E = alone && enclosure(-0.985, 0.985, -0.985, 0.985, wallH(BH[era] - 1), { low: BC[era], trim: tone(BC[era], 1.2) }, { closed: true, gap: [-GAP, GAP] });
    if (stage > 1) { if (E) E.back(); else banks(era, J, gates, false, wallH(BH[era]), b.progress >= 1); }
    // canteiros em quadras, cada um com a sua borda de terra
    const beds = [[-0.78, -0.13, -0.47, 0.0], [0.13, 0.78, -0.47, 0.0], [-0.78, -0.13, 0.22, 0.78], [0.13, 0.78, 0.22, 0.78]];
    // canal de trás de muro a muro, o do meio e, da Era II em diante, o atravessado
    const water = [[-0.83, 0.83, BACK - CW, BACK + CW], [-CW, CW, BACK + CW, 0.79]];
    if (era >= 2) water.push([-0.83, -CW, 0.1 - CW, 0.1 + CW], [CW, 0.83, 0.1 - CW, 0.1 + CW]);
    channels(water, era, stage < 4);
    beds.forEach(([x0, x1, y0, y1], n) => {
      shape([Q(x0, y1, 1), Q(x1, y1, 1), Q(x1, y0, 1), Q(x0, y0, 1)], plow ? '#6b472b' : '#86603a', null, 1.3);
      const rows = 2;
      for (let r = 0; r < rows; r++) {
        const y = lerp(y0 + 0.13, y1 - 0.11, r / (rows - 1));
        pen([Q(x0 + 0.05, y + 0.02, 1.2), Q(x1 - 0.05, y + 0.02, 1.2)], plow ? 'rgba(45,26,14,.8)' : 'rgba(55,32,16,.55)', plow ? 3.6 : 2.4);
        if (plow) pen([Q(x0 + 0.05, y - 0.04, 1.6), Q(x1 - 0.05, y - 0.04, 1.6)], 'rgba(255,220,170,.35)', 1);
        if (!grow) continue;
        for (let i = 0; i < 4; i++) (rot && (r + n) % 2 ? lettuce : crop)(lerp(x0 + 0.1, x1 - 0.1, i / 3), y, g2);
      }
    });
    if (stage === 1) for (const [x, y] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) { beam([Q(x, y, 0), Q(x, y, 9)], 2.4, PALM); }
    if (stage === 1) pen([Q(-0.9, -0.9, 7), Q(0.9, -0.9, 7), Q(0.9, 0.9, 7), Q(-0.9, 0.9, 7), Q(-0.9, -0.9, 7)], '#e6cf9c', 1);
    // água levantada: só atrás, para ninguém passar por cima
    if (stage > 3) quay(era);
    if (stage > 5) {
    if (era === 1) { jar(0.14, -0.75, 0.75); jar(0.29, -0.75, 0.6, '#8f5433'); }
    if (era === 2 || era === 3) shaduf(-0.5, era);
    if (era === 4) { shaduf(-0.54, era); shaduf(0.28, era); }
    if (era === 5) sakia(-0.46);
    if (era >= 3) for (const x of [0.68, 0.78]) { const [a, c] = Q(x, -0.76); for (const [dx, dy] of [[-3, -11], [0, -15], [3, -10]]) { beam([[a, c], [a + dx, c + dy]], 1, '#5f9a46'); for (const u of [-3.4, -1.7, 0, 1.7, 3.4]) pen([[a + dx, c + dy], [a + dx + u, c + dy - 4 + Math.abs(u) * 0.5]], '#3f6a2a', 1); } }
    }
    if (stage > 1) { if (E) E.front(endFace(-GAP, 0.985, wallH(BH[era] - 1), BC[era])); else banks(era, J, gates, true, wallH(BH[era]), b.progress >= 1); }
    const k = gates[0];
    if (b.progress >= 1 && k) { const u = -GAP - 0.09, v = DOOR[k][1] * (alone ? 0.9 : 0.93); jambMark(b, DOOR[k][0] === 'L' ? u : v, DOOR[k][0] === 'L' ? v : u, alone ? BH[era] - 1 : BH[era], era, team); }
  });
}

// Ruína da roça (egípcia): nada alto, porque roça não tem parede nem telhado. Muretes quebrados, canal seco com
// lama rachada, trigo pisado e a máquina d'água caída. `rnd` = sorteio da ruína (site-art.js)
export function drawEgyptFarmRuin(b, era, rnd) {
  const c = BC[era], crop = ['#c99b3c', '#d8b453', '#a98a3a'];
  const j = (a, z) => a + rnd() * (z - a);
  pad(0.9, '#6a4a2e', 0.1);
  const water = [[-0.83, 0.83, BACK - CW, BACK + CW], [-CW, CW, BACK + CW, 0.79]];
  if (era >= 2) water.push([-0.83, -CW, 0.1 - CW, 0.1 + CW], [CW, 0.83, 0.1 - CW, 0.1 + CW]);
  channels(water, era, true);
  for (const [x, y] of [[0, -0.2], [0, 0.45], [-0.4, BACK], [0.5, BACK]]) pen([Q(x - 0.04, y - 0.06, 1), Q(x + 0.02, y, 1), Q(x - 0.02, y + 0.04, 1), Q(x + 0.04, y + 0.09, 1)], 'rgba(25,14,6,.7)', 1);   // rachaduras
  // trigo deitado e pisado nos canteiros, com poucos tocos em pé
  const stalk = (x, y, a, l, col) => { const p = Q(x, y, 1.2), q = [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l * 0.5]; pen([p, q], OUT, 2.2); pen([p, q], col, 1.1); oval(q[0], q[1], 1.7, 1, col, 0.8); };
  for (const [x0, x1, y0, y1] of [[-0.78, -0.13, -0.47, 0], [0.13, 0.78, -0.47, 0], [-0.78, -0.13, 0.22, 0.78], [0.13, 0.78, 0.22, 0.78]]) {
    shape([Q(x0, y1, 1), Q(x1, y1, 1), Q(x1, y0, 1), Q(x0, y0, 1)], '#765033', null, 1.3);
    const lean = j(-0.3, 0.6);   // deitados na mesma direção, por fileiras, cobrindo o canteiro; alguns tocos em pé
    for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) {
      const x = lerp(x0 + 0.08, x1 - 0.17, i / 3) + j(-0.03, 0.03), y = lerp(y0 + 0.08, y1 - 0.09, r / 3) + j(-0.02, 0.02);
      if ((r * 5 + i * 3) % 7 === 2) { pen([Q(x, y, 1), Q(x, y, 4.5)], OUT, 2); pen([Q(x, y, 1), Q(x, y, 4.5)], '#b89444', 1); }
      else stalk(x, y, lean + j(-0.3, 0.3), j(5, 7.5), crop[(r + i) % 3]);
    }
  }
  for (const [x, y, r] of [[-0.45, -0.22, 0.2], [0.46, 0.52, 0.24]]) oval(...Q(x, y, 1.5), r * 34, r * 17, 'rgba(28,18,12,.42)', 0);   // chão queimado
  // muretes: só o pé, em pedaços desiguais, com falhas; o que caiu fica ao lado
  const H = BH[era], t = 0.055;
  const seg = (side, line, a0, a1, h) => { const [x0, x1, y0, y1] = side === 'L' ? [a0, a1, line - t, line + t] : [line - t, line + t, a0, a1];
    frustum(x0, x1, y0, y1, 0, h, 0.014, c, { w: 1.4, tc: tone(c, 0.9), courses: era >= 2 && h > 3, brick: era === 2, paint: era >= 4 && h > 3 ? M => { const n = Math.hypot(x1 - x0, y1 - y0) * 30; pen([M(0, 2.2), M(n * 0.7, 2.2)], RED, 1.3); } : undefined }); };
  const brick = (x, y) => frustum(x - 0.04, x + 0.04, y - 0.025, y + 0.025, 0, 2.2, 0.006, tone(c, j(0.85, 1.1)), { w: 1.1 });
  const back = [['L', -0.93, -0.96, -0.56, 0.95], ['L', -0.93, -0.3, 0.02, 0.45], ['L', -0.93, 0.5, 0.96, 0.75], ['R', -0.93, -0.88, -0.5, 0.8], ['R', -0.93, -0.1, 0.2, 0.35], ['R', -0.93, 0.56, 0.88, 0.6]];
  const front = [['R', 0.93, -0.96, -0.6, 0.6], ['R', 0.93, -0.22, 0.02, 0.35], ['R', 0.93, 0.48, 0.9, 0.5], ['L', 0.93, -0.96, -0.6, 0.55], ['L', 0.93, 0.3, 0.6, 0.3], ['L', 0.93, 0.76, 0.96, 0.6]];
  for (const [s, l, a, z, k] of back) seg(s, l, a, z, H * k);
  for (const [x, y] of [[-0.42, -0.86], [0.2, -0.99], [0.34, -0.87], [-0.84, -0.3], [-0.99, 0.4]]) brick(x, y);
  // a máquina d'água caída
  const wood = era === 2 ? PALM : '#a9794a';
  const pot = (x, y) => { oval(...Q(x, y, 2.5), 4.2, 3, '#a8603a', 1.3); oval(Q(x, y, 2.5)[0] + 2.4, Q(x, y, 2.5)[1] - 0.5, 1.4, 2, DARK, 0.8); };
  const shards = (x, y) => { for (let i = 0; i < 5; i++) { const [a, cc] = Q(x + j(-0.12, 0.12), y + j(-0.07, 0.07), 1); shape([[a - 2.5, cc], [a + 0.5, cc - 2.6], [a + 2.8, cc + 0.6]], tone('#a8603a', j(0.85, 1.15)), null, 1); } };
  const fallen = (x) => {   // shaduf tombado: a sapata, a vara quebrada atravessada no canal, o contrapeso e o balde
    frustum(x - 0.11, x + 0.11, -0.81, -0.71, 0, 3, 0.012, stone(era) || c, { w: 1.3 });
    beam([Q(x - 0.02, -0.76, 3), Q(x + 0.03, -0.72, 9)], 2.6, wood);
    beam([Q(x + 0.06, -0.74, 3), Q(x + 0.2, -0.45, 2.5)], 2.4, '#c99a5c');
    beam([Q(x + 0.23, -0.4, 2), Q(x + 0.33, -0.22, 2)], 2.4, '#c99a5c');
    oval(...Q(x - 0.14, -0.62, 3), 3.4, 2.8, '#8f5433', 1.3);
    pot(x + 0.37, -0.14);
  };
  if (era === 1) { shards(0.2, -0.76); pot(-0.3, -0.76); }
  if (era === 2 || era === 3) fallen(-0.5);
  if (era === 4) { fallen(-0.6); fallen(0.22); }
  if (era === 5) {   // a roda deitada no chão, rachada, com os potes soltos
    const cx = -0.36, cy = -0.5, R = 12, W = (a, r = R) => Q(cx + Math.cos(a) * r / K.EDGE_PX, cy + Math.sin(a) * r / K.EDGE_PX, 3);
    const arc = (from, to) => Array.from({ length: 19 }, (_, i) => W(from + (to - from) * i / 18));
    for (let i = 0; i < 6; i++) if (i !== 4) beam([W(0, 0), W(i * Math.PI / 3 + 0.3)], 1.3, '#c99a5c');
    for (const l of [arc(0.2, 4.2), arc(4.8, 6.1)]) { pen(l, OUT, 4.4); pen(l, '#a9794a', 2.8); }
    oval(...W(0, 0), 2.8, 1.8, GOLD, 1.1);
    for (const a of [0.5, 2.1, 3.4]) pot(cx + Math.cos(a) * 0.44, cy + Math.sin(a) * 0.4);
    shards(0.4, -0.72);
    frustum(0.04, 0.18, -0.82, -0.72, 0, 6, 0.008, '#f1dfb4', { w: 1.4 });
  }
  if (era >= 3) for (const x of [0.66, 0.8]) { const [a, cc] = Q(x, -0.76); for (const [dx, dy] of [[-9, -3], [8, -2], [3, -7]]) beam([[a, cc], [a + dx, cc + dy]], 1, '#7d8a45'); }   // papiro dobrado
  for (const [s, l, a, z, k] of front) seg(s, l, a, z, H * k);
  for (const [x, y] of [[0.99, -0.42], [1.0, 0.16], [0.86, 0.26], [-0.4, 0.99], [-0.2, 0.9], [0.08, 1.0], [0.68, 0.86]]) brick(x, y);
}

// ================================================================ CELEIRO
// Marca dele: o grão DOURADO à vista (o Armazém nunca mostra grão)
function heap(x, y, r, h) {
  lathe(x, y, [[0, r], [h * 0.35, r * 0.82], [h * 0.75, r * 0.45], [h, 0.02]], GRAIN, M => { for (let i = -3; i <= 3; i++) oval(...M(i * r * 6, h * (0.2 + (i & 1) * 0.25)), 0.9, 0.9, '#f8dc86'); }, 1.6);
}
const sheaf = (x, y) => { const [a, c] = Q(x, y); shape([[a - 4.5, c], [a - 1.6, c - 6], [a - 5, c - 13], [a, c - 11], [a + 5, c - 13], [a + 1.6, c - 6], [a + 4.5, c]], GRAIN, () => { for (const d of [-3, 0, 3]) pen([[a + d, c], [a - d * 0.3, c - 6], [a + d * 1.4, c - 13]], '#a87c2a', 0.9); }, 1.5); pen([[a - 2.4, c - 6], [a + 2.4, c - 6]], '#6d4a26', 1.6); };
const basket = (x, y, k = 1) => { lathe(x, y, [[0, 0.07 * k], [7 * k, 0.1 * k]], REED, M => { for (const h of [2.4, 4.8]) pen([-4, -2, 0, 2, 4].map(t => M(t, h * k)), '#8a6b34', 1); }, 1.4); lid(x, y, 0.1 * k, 7 * k, GRAIN, 1.2); };
// Degraus subindo para o fundo (-y), até a altura `h`
function stairs(x0, x1, yBack, yFront, h, n, c) {
  const d = (yFront - yBack) / n;
  for (let i = 0; i < n; i++) frustum(x0, x1, yBack + d * i, yBack + d * (i + 1), 0, h * (n - i) / n, 0, c, { w: 1.3 });
}
// Silo do Celeiro: cilindro alto com a boca do grão no alto e a portinhola por onde ele escorre
function bin(x, y, r, h, m, era, base = 0, capped = false) {
  const roof = era === 1;
  lathe(x, y, [[base, r], [base + h * 0.9, r * 0.92]], roof ? '#c6a05e' : m.wall, M => {
    if (roof) { for (let t = -16; t <= 16; t += 3.2) pen([M(t, base), M(t, base + h)], 'rgba(90,60,25,.45)', 1); for (const z of [4, h - 7]) pen([-14, -7, 0, 7, 14].map(t => M(t, base + z)), '#6d4a26', 1.6); }
    if (era >= 4) for (const [z, col] of [[h * 0.62, RED], [h * 0.62 + 3, TEAL], ...(era === 5 ? [[h * 0.62 + 6, GOLD]] : [])]) pen([-14, -9, -4, 0, 4, 9, 14].map(t => M(t, base + z)), col, 2.4);
    shape([M(-3.6, base + 3), M(3.6, base + 3), M(3.6, base + 10), M(-3.6, base + 10)], '#6d4426', null, 1.3);
  }, 1.7);
  const top = base + h * 0.9;
  if (roof) lathe(x, y, [[top - 1, r * 1.18], [top + 7, r * 0.55], [top + 12, 0.02]], REED, M => { for (let t = -18; t <= 18; t += 4) pen([M(t, top - 1), M(t * 0.2, top + 11)], 'rgba(90,60,25,.55)', 1); }, 1.6);
  else if (capped) { lid(x, y, r * 1.02, top, GOLD, 1.5); dome(x, y, r * 0.86, top, 9, m.wall); lid(x, y, 0.035, top + 9, GOLD, 1.2); }
  else { lid(x, y, r * 0.92, top, era === 5 ? GOLD : m.trim, 1.6); lid(x, y, r * 0.66, top + 0.6, GRAIN, 1.2); heap2(x, y, r * 0.55, top + 0.6); }
}
const heap2 = (x, y, r, z) => lathe(x, y, [[z, r], [z + 2.5, r * 0.6], [z + 4.5, 0.02]], GRAIN, null, 1);
// Pesquisas do moinho: nível 2 ganha a mesa de moer; nível 3, a mó grande de braço
function mill2(x, y, m) { frustum(x - 0.14, x + 0.14, y - 0.09, y + 0.09, 0, 5, 0.012, m.low, { w: 1.3 }); const [a, c] = Q(x, y, 6); oval(a, c, 7, 3.6, '#a09a90', 1.4); oval(a, c - 2, 4, 2, '#c4beb2', 1.2); }
function mill3(x, y) {
  lathe(x, y, [[0, 0.19], [6, 0.18]], '#a09a90', null, 1.6); lid(x, y, 0.18, 6, '#b8b2a6', 1.4);
  lathe(x, y, [[6, 0.12], [11, 0.11]], '#85807a', null, 1.4); lid(x, y, 0.11, 11, '#a09a90', 1.2); lid(x, y, 0.035, 11.3, DARK, 1);
  beam([Q(x, y, 13), Q(x + 0.34, y + 0.12, 13)], 2.2, PALM); beam([Q(x, y, 10), Q(x, y, 17)], 2.4, '#a9794a');
}
const yardGround = (era, m) => { soil(1.08, { c: '#9c7747', k: 0.66 }); if (era > 3) pad(0.98, m.floor, 0.1, 1.4); if (era === 5) royalTiles(0.98, 0.1, m.floor); };
const dome = (x, y, r, z, h, c) => lathe(x, y, [[z, r], [z + h * 0.6, r * 0.7], [z + h, 0.02]], c, null, 1.5);

// modelo 0: bateria de silos com a escada de encher e a eira com o monte de grão
function granaryA(b, m, era, team, tier) {
  if (era === 1) {
    for (const [x, y] of [[-0.55, -0.55], [0.08, -0.6]]) { for (const [dx, dy] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) beam([Q(x + dx, y + dy, 0), Q(x + dx, y + dy, 7)], 2.4, PALM); shape([Q(x - 0.25, y + 0.25, 7), Q(x + 0.25, y + 0.25, 7), Q(x + 0.25, y - 0.25, 7), Q(x - 0.25, y - 0.25, 7)], '#a9794a', null, 1.5); bin(x, y, 0.22, 24, m, era, 7); }
    for (const y of [-0.66, -0.52]) beam([Q(0.66, y, 0), Q(0.36, y, 28)], 1.8, PALM);
    for (let i = 1; i < 6; i++) pen([Q(0.66 - i * 0.05, -0.66, i * 4.7), Q(0.66 - i * 0.05, -0.52, i * 4.7)], '#6d4a26', 2);
  } else {
    // a escada sobe até a altura da boca do último silo, com uma prancha de lá até ele
    const pz = [0, 0, 0, 7, 10, 13][era], hs = era === 2 ? [32, 32] : era === 3 ? [32, 32, 32] : era === 4 ? [34, 44, 34] : [36, 52, 36];
    const xs = era === 2 ? [-0.55, 0.08] : [-0.66, -0.22, 0.22], r = era === 2 ? 0.27 : 0.215, y = era === 2 ? -0.58 : -0.6, top = pz + hs[hs.length - 1] * 0.9;
    if (pz) frustum(-0.9, 0.46, -0.9, -0.3, 0, pz, 0.03, m.low, { courses: true, paint: era >= 4 ? (M, len) => { pen([M(0, 3), M(len, 3)], RED, 2); pen([M(0, 6), M(len, 6)], TEAL, 2); if (era === 5) pen([M(0, pz - 1.4), M(len, pz - 1.4)], GOLD, 1.6); } : undefined });
    xs.forEach((x, i) => bin(x, y, r, hs[i], m, era, pz, era === 5 && i === 1));
    frustum(0.56, 0.78, -0.82, -0.62, 0, top, 0, m.low, { courses: true });
    stairs(0.56, 0.78, -0.62, 0.02, top, 9, m.low);
    shape([Q(xs[xs.length - 1] + 0.12, y - 0.1, top + 1), Q(0.6, y - 0.14, top + 1), Q(0.6, y - 0.02, top + 1), Q(xs[xs.length - 1] + 0.12, y + 0.02, top + 1)], '#a9794a', null, 1.4);
  }
  // eira: o chão redondo de malhar, com o monte e os feixes
  lathe(-0.24, 0.3, [[0, 0.46], [2, 0.45]], era <= 2 ? '#c79a62' : m.trim, null, 1.5); lid(-0.24, 0.3, 0.45, 2, tone(m.floor, 0.9), 1.3);
  heap(-0.3, 0.26, era === 1 ? 0.22 : 0.27, era === 1 ? 13 : 17);
  if (tier >= 2) mill2(0.85, 0.46, m);
  if (tier >= 3) mill3(0.48, 0.62);
  sheaf(-0.82, 0.16); sheaf(-0.76, 0.42); sheaf(-0.6, 0.66);
  basket(0.0, 0.8); basket(0.22, 0.84, 0.85);
  mark(b, -0.86, 0.82, era, team, 34);
}
// modelo 1: pátio murado com as tulhas abertas cheias de grão (como as maquetes das tumbas)
function cell(x0, x1, y0, y1, h, c, m, era) {
  frustum(x0, x1, y0, y1, 0, h, 0.015, c, { courses: era >= 2, brick: era <= 3, tc: m.trim, paint: era >= 4 ? (M, len) => { pen([M(0, h - 4), M(len, h - 4)], RED, 2); if (era === 5) pen([M(0, h - 7), M(len, h - 7)], TEAL, 2); } : undefined });
  const a = 0.07; shape([Q(x0 + a, y1 - a, h), Q(x1 - a, y1 - a, h), Q(x1 - a, y0 + a, h), Q(x0 + a, y0 + a, h)], GRAIN, null, 1.3);
  heap2((x0 + x1) / 2, (y0 + y1) / 2, Math.min(x1 - x0, y1 - y0) * 0.3, h);
  if (era === 5) pen([Q(x0, y1, h), Q(x1, y1, h), Q(x1, y0, h)], GOLD, 1.8);
}
function granaryB(b, m, era, team, tier) {
  const wh = [0, 5, 6, 7, 8, 8][era], H = [0, 10, 15, 19, 22, 25][era];
  const E = enclosure(-0.96, 0.96, -0.96, 0.96, wh, era === 1 ? { ...m, low: '#c6a05e', trim: '#a8823f' } : m, { closed: true, gap: era >= 4 ? [-0.37, 0.37] : [-0.2, 0.2] });
  E.back();
  const c = m.wall, cells = era <= 2 ? [[-0.72, -0.16], [-0.08, 0.48]] : [[-0.76, -0.34], [-0.28, 0.14], [0.2, 0.62]];
  if (era === 1) for (const x of [-0.46, 0.14]) { lathe(x, -0.46, [[0, 0.2], [6, 0.27], [13, 0.2]], '#c9915a', M => shape([M(-3, 2), M(3, 2), M(3, 8), M(-3, 8)], '#6d4426', null, 1.2), 1.7); lid(x, -0.46, 0.2, 13, '#a8823f', 1.5); heap2(x, -0.46, 0.13, 13.5); }
  else cells.forEach(([a, z], i) => cell(a, z, -0.72, -0.22, era === 5 && i === 1 ? H + 9 : H, c, m, era));
  if (era >= 2) stairs(cells[cells.length - 1][1] + 0.02, cells[cells.length - 1][1] + 0.18, -0.7, -0.06, H, 5, m.low);
  if (era >= 3) {   // alpendre do escriba, só a partir da Era III
    const y0 = 0.02, y1 = 0.4, x0 = -0.76, x1 = -0.3, h = 22;
    for (const [x, y] of [[x0, y0], [x1, y0]]) beam([Q(x, y, 0), Q(x, y, h)], 2.2, PALM);
    if (tier >= 2) mill2(-0.53, 0.2, m); else { basket(-0.56, 0.16, 0.9); jar(-0.4, 0.14, 0.8); }   // debaixo do alpendre
    for (const [x, y] of [[x0, y1], [x1, y1]]) beam([Q(x, y, 0), Q(x, y, h)], 2.2, PALM);
    shape([Q(x0 - 0.05, y1 + 0.05, h), Q(x1 + 0.05, y1 + 0.05, h), Q(x1 + 0.05, y0 - 0.05, h), Q(x0 - 0.05, y0 - 0.05, h)], era >= 4 ? LINEN : REED, () => { for (let x = x0; x < x1; x += 0.11) pen([Q(x, y0 - 0.05, h), Q(x, y1 + 0.05, h)], era >= 4 ? (era === 5 ? GOLD : TEAL) : 'rgba(90,60,25,.55)', era >= 4 ? 2.4 : 1); }, 1.6);
  } else { basket(-0.64, -0.08); basket(-0.46, -0.04, 0.85); }
  heap(-0.08, 0.1, 0.19, 13);
  if (tier >= 2 && era <= 2) mill2(-0.5, 0.34, m);
  if (tier >= 3) mill3(0.48, 0.52);
  else { sheaf(0.46, 0.34); sheaf(0.56, 0.52); }
  // marca: I e II bandeirinha no pátio · III em diante pano na parede da tulha do meio (o mastro tapava as tulhas)
  if (era <= 2) mark(b, -0.7, 0.64, era, team, 32);
  else { const h = era === 5 ? H + 9 : H; hang((s, z) => Q(-0.28 + s / K.EDGE_PX, -0.22, z), 0.21 * K.EDGE_PX, h - 2, 9, Math.min(17, h - 5), team, era === 5); }
  // Eras IV e V: as torrinhas do portão são o fim do muro. Entram pelo `gate` do enclosure, que desenha o lance
  // da direita depois delas: o muro da direita passa na frente da torrinha e o da esquerda entra por trás.
  const towers = () => { for (const x of [-0.29, 0.29]) {
    frustum(x - 0.09, x + 0.09, 0.775, 0.975, 0, wh + 8, 0.014, m.low, { w: 1.6, courses: true, paint: (M, len) => pen([M(0, wh + 3), M(len, wh + 3)], era === 5 ? GOLD : RED, 2) });
    frustum(x - 0.082, x + 0.082, 0.783, 0.967, wh + 8, wh + 11, -0.022, m.trim, { w: 1.4 });
  } };
  E.front(era >= 4 ? towers : endFace(-0.2, 0.96, wh, era === 1 ? '#c6a05e' : m.low));
}
export function drawEgyptMillArt(b, era, team, tier = 1) {
  const m = mats(era);
  // parede para as rachaduras do dano: o muro da frente (modelo 1) ou o patamar dos silos (modelo 0, Eras III–V)
  const box = b.model ? [1.2, 1.06, 0.76, 0.9, [0, 5, 6, 7, 8, 8][era]] : era >= 3 ? [0.1, 0.1, 1.36, 0.6, [0, 0, 0, 7, 10, 13][era]] : null;
  if (box && dr.track.boxes) dr.track.boxes.push([b.x + box[0], b.y + box[1], box[2], box[3], box[4], 0]);
  scene(b, () => { yardGround(era, m); (b.model ? granaryB : granaryA)(b, m, era, team, tier); });
}
