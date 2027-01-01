// Relevo: platôs com paredão e rampa, simétrico no Justo, tudo alcançável a pé, só no tipo Relevo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setMapSize } from '../../js/config.js';
import { generateMap, findMap, wantsRelief } from '../../js/map.js';
import { G } from '../../js/state.js';
import { elevAt, cornerH } from '../../js/relief.js';

const ESPELHO = [0, 1, 2, 3, 5, 4, 7, 6, 8, 10, 9, 12, 11];   // rampa girada em meia volta: o lado alto inverte
function gerar(n, seed, fair, tipo = 'hills') { setMapSize(n); return generateMap(seed, 'normal', fair, tipo); }

for (const n of [48, 96, 192]) {
  test(`Relevo ${n}: Justo é simétrico, paredão bloqueia, rampa anda e tudo é alcançável`, () => {
    let boas = 0;
    for (let seed = 1; seed <= 8; seed++) {
      if (!gerar(n, seed * 31, true)) continue;
      boas++;
      const N = n, rel = G.rel;
      assert.ok(rel.some(v => v === 1) && rel.some(v => v >= 4), 'tem platô e rampa');
      for (let i = 0; i < N * N; i++) {
        assert.equal(rel[i], ESPELHO[rel[N * N - 1 - i]], `relevo não espelha em ${i} (semente ${seed * 31})`);
        if (rel[i] === 2 || rel[i] === 8) assert.equal(G.blocked[i], 1, 'paredão bloqueia');
        if (rel[i] === 1 || rel[i] === 3 || (rel[i] >= 4 && rel[i] !== 8)) assert.ok(!(G.blocked[i] && !G.objectAt[i]), 'topo e rampa andam');
      }
      // todo terreno que não é água nem paredão é alcançável da Base do jogador (sem poço nem topo isolado; árvores não contam)
      const seen = new Uint8Array(N * N), start = G.buildings.find(b => b.type === 'keep');
      const q = [start.x + 4, start.y + 2]; seen[q[1] * N + q[0]] = 1;
      for (let h = 0; h < q.length; h += 2) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = q[h] + dx, y = q[h + 1] + dy;
        if (x < 0 || y < 0 || x >= N || y >= N || seen[y * N + x] || G.tile[y * N + x] === 1 || rel[y * N + x] === 2 || rel[y * N + x] === 8) continue;
        seen[y * N + x] = 1; q.push(x, y);
      }
      for (let i = 0; i < N * N; i++) if (rel[i] !== 2 && rel[i] !== 8 && !seen[i] && G.tile[i] !== 1) assert.fail(`casa livre inalcançável em ${i % N},${(i / N) | 0} (semente ${seed * 31})`);
      // nenhum recurso em rampa ou paredão
      for (const r of G.resources) assert.ok([0, 1, 3].includes(rel[r.y * N + r.x]), `recurso em paredão/rampa ${r.x},${r.y}`);
    }
    assert.ok(boas >= (n === 48 ? 1 : 3), `poucas sementes com caminho (${boas}/8)`);
  });
}

test('Relevo: altura sobe pela rampa e é 0 no baixo, 1 no topo', () => {
  gerar(48, 17 * 3, true);
  const N = 48;
  const i = G.rel.findIndex(v => v >= 4), x = i % N, y = (i / N) | 0, code = G.rel[i];
  const h = cornerH(i);
  assert.ok(h.some(v => v === 0) && h.some(v => v === 1));
  const alto = code === 4 ? [x + 0.99, y + 0.5] : code === 5 ? [x + 0.01, y + 0.5] : code === 6 ? [x + 0.5, y + 0.99] : [x + 0.5, y + 0.01];
  assert.ok(elevAt(...alto) > 0.95);
  const baixo = code === 4 ? [x + 0.01, y + 0.5] : code === 5 ? [x + 0.99, y + 0.5] : code === 6 ? [x + 0.5, y + 0.01] : [x + 0.5, y + 0.99];
  assert.ok(elevAt(...baixo) < 0.05);
});

test('só o tipo Relevo tem relevo (Lagos, Planície e Rio ficam planos)', () => {
  for (const tipo of ['lakes', 'plains', 'desert', 'river']) {
    for (let s = 1; s <= 10; s++) if (gerar(48, s * 7, true, tipo)) { assert.ok(!G.rel.some(v => v), `${tipo} com relevo`); break; }
  }
});

test('relevo solto: só na partida, nunca fecha passagem e o Justo continua espelhado', () => {
  const alcance = () => {   // casas que a Base alcança a pé, sem contar árvores nem construções
    const N = G.map.size, k = G.buildings.find(b => b.type === 'keep'), seen = new Uint8Array(N * N), q = [[k.x + 4, k.y + 2]];
    seen[q[0][1] * N + q[0][0]] = 1;
    for (let h = 0; h < q.length; h++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = q[h][0] + dx, y = q[h][1] + dy, i = y * N + x;
      if (x < 0 || y < 0 || x >= N || y >= N || seen[i] || G.tile[i] === 1 || G.rel[i] === 2) continue;
      seen[i] = 1; q.push([x, y]);
    }
    return seen;
  };
  let com = 0;
  for (const tipo of ['lakes', 'plains', 'river', 'nile', 'sea_coast', 'sea_peninsula']) for (let s = 1; s <= 12; s++) {
    setMapSize(96);
    const plano = generateMap(s * 101, 'normal', true, tipo);
    const antes = plano && alcance();
    const solto = generateMap(s * 101, 'normal', true, tipo, true);
    if (plano && !wantsRelief(s * 101)) assert.ok(solto && !G.rel.some(v => v), `${tipo} ${s}: semente sem relevo no sorteio saiu diferente`);
    if (!plano || !solto || !G.rel.some(v => v)) continue;
    com++;
    const depois = alcance(), n = G.map.size ** 2;
    for (let i = 0; i < n; i++) {
      if (antes[i] && G.rel[i] !== 2) assert.ok(depois[i], `${tipo} ${s}: relevo fechou a passagem em ${i}`);
      assert.equal(G.rel[i] > 0, G.rel[n - 1 - i] > 0, `${tipo} ${s}: relevo não espelha`);
    }
  }
  assert.ok(com > 10, `relevo solto quase nunca saiu (${com})`);
});

test('relevo solto sai em 6 de cada 10 partidas, também no mapa pequeno', () => {
  for (const tipo of ['lakes', 'desert']) {
    setMapSize(48);
    let com = 0;
    for (let k = 1; k <= 100; k++) { assert.ok(findMap(k * 7919, 'normal', true, tipo, true, 40) >= 0); if (G.rel.some(v => v)) com++; }
    assert.ok(com >= 50 && com <= 72, `${tipo}: ${com} de 100`);
  }
});

test('tipo Relevo tem sempre o 3º andar', () => {
  for (const n of [48, 96]) {
    setMapSize(n);
    for (let k = 1; k <= 20; k++) { assert.ok(findMap(k * 7919, 'normal', true, 'hills', true, 40) >= 0); assert.ok(G.rel.includes(3), `${n} ${k}`); }
  }
});
