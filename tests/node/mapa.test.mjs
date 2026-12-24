// Lógica do mapa sem navegador: semente, terreno Justo, código do mapa e caminho entre as bases.
// Os módulos de tela são trocados por dublês (tests/node/stub), o resto é o código do jogo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setMapSize, MAP_SIZES } from '../../js/config.js';
import { generateMap, mapCode, parseMapCode } from '../../js/map.js';
import { G } from '../../js/state.js';
import { findPath } from '../../js/pathfinding.js';
import { shutIn } from '../../js/passagem.js';

const TAMANHOS = Object.values(MAP_SIZES).map(m => m.n);   // 48, 96, 192

// Retrato do mapa: terreno, bloqueio e recursos (tipo e casa)
const retrato = () => ({
  tile: Buffer.from(G.tile).toString('base64'),
  blocked: Buffer.from(G.blocked).toString('base64'),
  res: G.resources.map(r => `${r.type}@${r.x},${r.y}`).sort().join(' '),
  unidades: G.units.map(u => `${u.type}@${u.x},${u.y},${u.team}`).join(' '),
});
function gerar(n, seed, fair) { setMapSize(n); return generateMap(seed, 'normal', fair); }
// Primeira semente a partir de s que gera mapa válido (como o main.js faz)
function valida(n, s, fair) { for (let i = 0; i < 40; i++) if (gerar(n, s + i, fair)) return s + i; throw new Error('sem semente válida'); }

for (const n of TAMANHOS) {
  test(`mesma semente + tamanho ${n} + terreno = mesmo mapa`, () => {
    for (const fair of [true, false]) {
      const s = valida(n, 100, fair);
      const a = retrato(); gerar(n, s, fair); const b = retrato();
      assert.deepEqual(b, a);
      gerar(n, s + 1000, fair);
      assert.notDeepEqual(retrato().res, a.res, 'semente diferente deveria dar outro mapa');
    }
  });

  test(`terreno Justo espelha água, matas e recursos casa por casa (${n})`, () => {
    for (const seed of [1000, 2000, 3000]) {
      const s = valida(n, seed, true);
      const N = G.map.size;
      assert.equal(N, n);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x, j = (N - 1 - y) * N + (N - 1 - x);
        assert.equal(G.tile[i] === 1, G.tile[j] === 1, `água não espelha em ${x},${y} (semente ${s})`);
      }
      const casa = new Map(G.resources.map(r => [`${r.x},${r.y}`, r.type]));
      for (const r of G.resources) assert.equal(casa.get(`${N - 1 - r.x},${N - 1 - r.y}`), r.type, `${r.type} em ${r.x},${r.y} sem par espelhado (semente ${s})`);
    }
  });

  test(`terreno Livre: nada em par, mesma quantidade e distâncias parecidas para os dois lados (${n})`, () => {
    for (const tipo of ['lakes', 'river', 'forest']) {
      setMapSize(n);
      let s = 4000; while (!generateMap(s, 'normal', false, tipo)) assert.ok(++s < 4150, `${tipo}: nenhum mapa equilibrado em 150 sementes`);
      const N = G.map.size, casa = new Map(G.resources.filter(r => r.type !== 'tree').map(r => [`${r.x},${r.y}`, r.type]));
      const pares = [...casa].filter(([k, t]) => { const [x, y] = k.split(',').map(Number); return casa.get(`${N - 1 - x},${N - 1 - y}`) === t; }).length;
      assert.ok(pares / casa.size < 0.3, `${tipo}: ${pares} de ${casa.size} recursos ainda em par (semente ${s})`);
      const bases = ['keep', 'camp'].map(t => G.buildings.find(b => b.type === t));
      const perto = (tipoR, raio) => bases.map(b => G.resources.filter(r => r.type === tipoR && Math.hypot(r.x + .5 - b.x - 2, r.y + .5 - b.y - 2) < raio).length);
      const [a, b] = perto('tree', 18);
      assert.ok(Math.max(a, b) / Math.min(a, b) <= 1.25, `${tipo}: árvores perto da Base ${a} × ${b} (semente ${s})`);
      for (const t of ['gold', 'berry', 'stone']) {
        assert.ok(Math.min(...perto(t, 16)) >= 3, `${tipo}: ${t} longe de uma das Bases (semente ${s})`);
        for (const u of G.units) assert.ok(!casa.has(`${Math.floor(u.x)},${Math.floor(u.y)}`), 'unidade em cima de recurso');
      }
    }
  });

  test(`código do mapa vai e volta (${n}, Justo e Livre)`, () => {
    for (const fair of [true, false]) for (const seed of [0, 7, 482913, 999999999]) {
      const m = { seed, size: n, fair, type: 'lakes' };
      const code = mapCode(m);
      assert.match(code, /^[PMG]-[JL]-\d+$/, 'Lagos não leva letra de tipo');
      assert.deepEqual(parseMapCode(code, 48, true), m);
      assert.deepEqual(parseMapCode(` ${code.toLowerCase().replace(/-/g, ' ')} `, 48, true), m, 'minúsculas e espaços também valem');
    }
  });
}

test('código só com o número usa o tamanho e o terreno do menu; lixo vira null', () => {
  assert.deepEqual(parseMapCode('1234', 96, false), { seed: 1234, size: 96, fair: false, type: 'lakes' });
  assert.deepEqual(parseMapCode('1234', 96, false, 'plains'), { seed: 1234, size: 96, fair: false, type: 'plains' });
  assert.deepEqual(parseMapCode('p-j-a-482913', 48, false), { seed: 482913, size: 48, fair: true, type: 'plains' });
  assert.equal(mapCode({ seed: 482913, size: 48, fair: true, type: 'plains' }), 'P-J-A-482913');
  for (const lixo of ['', 'abc', 'X-J-12', 'P-J-', 'P-J-1234567890', 'P-J-Z-12']) assert.equal(parseMapCode(lixo, 48, true), null, lixo);
});

// Busca em largura só com passos retos (sem diagonal): se ela acha caminho, o A* do jogo
// (que também anda na diagonal) TEM que achar. Pega o "sem caminho" falso do 192 (v0.47.2).
function caminhoReto() {
  const N = G.map.size, keep = G.buildings.find(b => b.type === 'keep'), camp = G.buildings.find(b => b.type === 'camp');
  const alvo = (x, y) => x >= camp.x - 1 && x <= camp.x + 4 && y >= camp.y - 1 && y <= camp.y + 4;
  const ini = [keep.x + 4, keep.y + 2], visto = new Uint8Array(N * N), fila = [ini];
  visto[ini[1] * N + ini[0]] = 1;
  while (fila.length) {
    const [x, y] = fila.shift();
    if (alvo(x, y)) return true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, i = ny * N + nx;
      if (nx < 0 || ny < 0 || nx >= N || ny >= N || visto[i] || G.blocked[i]) continue;
      visto[i] = 1; fila.push([nx, ny]);
    }
  }
  return false;
}

test('mapa 192: semente com caminho entre as bases não é descartada (v0.47.2)', () => {
  let conferidas = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const ok = gerar(192, seed, true);
    if (!G.buildings.some(b => b.type === 'camp')) continue;   // não chegou a pôr as bases
    if (caminhoReto()) { assert.equal(ok, true, `semente ${seed}: há caminho, mas o gerador disse que não`); conferidas++; }
  }
  assert.ok(conferidas >= 25, `poucas sementes conferidas (${conferidas})`);
});

test('semente sem caminho é recusada e a seguinte é tentada, sem travar', () => {
  // P-J-1 (48) não tem caminho entre as bases (registrado ao criar este teste)
  assert.equal(gerar(48, 1, true), false);
  assert.equal(caminhoReto(), false, 'a semente 1 deveria mesmo não ter caminho');
  const t = Date.now();
  const s = valida(48, 1, true);
  assert.ok(s > 1 && s <= 41);
  assert.ok(Date.now() - t < 5000);
});


// Lagos tem que sair IDÊNTICO ao mapa de antes dos tipos (v0.71.0): terreno, sombra,
// recursos e unidades. Se este teste falhar, os códigos de mapa salvos mudaram de mapa.
const LAGOS_ANTES = {
 "48-J-7": "sem-caminho",
 "48-J-100": "b83636e4d5b967d3",
 "48-J-482913": "c6abfa72930c7635",
 "48-L-11": "9ab73371c3dbd1c0",
 "48-L-100": "5761ba1fedc535df",
 "48-L-482915": "1696503ace433a05",
 "96-J-7": "0056e11072495dfa",
 "96-J-100": "1a1322d68f1e44fa",
 "96-J-482913": "62614a9c4d95c369",
 "96-L-9": "6b551c3540533c2c",
 "96-L-104": "96c00008f22c23f8",
 "96-L-482929": "a493ab11fb7f5bbd",
 "192-J-7": "98f21a328642e0d6",
 "192-J-100": "sem-caminho",
 "192-J-482913": "f669f1bc9a950c9a",
 "192-L-7": "71be745493c2e90b",
 "192-L-101": "c14d23cc6c9cca21",
 "192-L-482916": "6e2ab28d68c6c50c"
};
// As sementes L foram refeitas quando o Livre deixou de espelhar os recursos; as J são as de sempre
test('Lagos gera o mesmo mapa de antes dos tipos de mapa', async () => {
  const { createHash } = await import('node:crypto');
  for (const [chave, esperado] of Object.entries(LAGOS_ANTES)) {
    const [n, t, seed] = chave.split('-'), fair = t === 'J';
    const ok = gerar(+n, +seed, fair);
    const h = createHash('sha1').update(Buffer.from(G.tile)).update(Buffer.from(G.shade.buffer))
      .update(G.resources.map(r => `${r.type}@${r.x},${r.y}`).join(' ')).update(G.units.map(u => `${u.type}@${u.x},${u.y},${u.team}`).join(' ')).digest('hex').slice(0, 16);
    assert.equal(ok ? h : 'sem-caminho', esperado, chave);
    if (ok) assert.equal(G.map.type, 'lakes');
  }
});

// Planície: bem menos água que Lagos, quase sempre com caminho, espelhada como os outros
for (const n of TAMANHOS) {
  test(`Planície (${n}): pouca água, espelhada e com caminho entre as bases`, () => {
    let agua = 0, lagos = 0, boas = 0;
    for (const seed of [11, 22, 33, 44, 55, 66]) {
      setMapSize(n);
      lagos += (generateMap(seed, 'normal', true) , G.tile.filter(t => t === 1).length / G.tile.length);
      if (!generateMap(seed, 'normal', true, 'plains')) continue;
      boas++;
      assert.equal(G.map.type, 'plains');
      assert.match(mapCode(G.map), /^[PMG]-J-A-\d+$/);
      agua += G.tile.filter(t => t === 1).length / G.tile.length;
      const N = G.map.size;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
        assert.equal(G.tile[y * N + x] === 1, G.tile[(N - 1 - y) * N + (N - 1 - x)] === 1, `água não espelha em ${x},${y}`);
    }
    assert.ok(boas >= 5, `poucas sementes com caminho (${boas}/6)`);
    assert.ok(agua / boas < 0.08, `Planície com água demais: ${(agua / boas * 100).toFixed(1)}%`);
    assert.ok(agua / boas < lagos / 6 / 2, 'Planície deveria ter menos da metade da água de Lagos');
  });
}

// Deserto: quase sem água, chão de areia, recursos de economia bem menos que Lagos, espelhado e com caminho
for (const n of TAMANHOS) {
  test(`Deserto (${n}): areia, pouca água, recursos escassos, espelhado e com caminho`, () => {
    const conta = tipo => { let o = { gold: 0, stone: 0, berry: 0 }; for (const r of G.resources) if (r.type in o) o[r.type]++; return o; };
    let boas = 0, agua = 0, areia = 0, ouroL = 0, ouroD = 0, pedraL = 0, pedraD = 0;
    for (const seed of [11, 22, 33, 44, 55, 66]) {
      setMapSize(n);
      generateMap(seed, 'normal', true); ouroL += conta().gold; pedraL += conta().stone;
      if (!generateMap(seed, 'normal', true, 'desert')) continue;
      boas++;
      assert.equal(G.map.type, 'desert');
      assert.match(mapCode(G.map), /^[PMG]-J-D-\d+$/);
      const N = G.map.size, T = G.tile.length;
      agua += G.tile.filter(t => t === 1).length / T; areia += G.tile.filter(t => t === 2).length / T;
      ouroD += conta().gold; pedraD += conta().stone;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
        assert.equal(G.tile[y * N + x], G.tile[(N - 1 - y) * N + (N - 1 - x)], `terreno não espelha em ${x},${y}`);
      const casa = new Map(G.resources.map(r => [`${r.x},${r.y}`, r.type]));
      for (const r of G.resources) assert.equal(casa.get(`${N - 1 - r.x},${N - 1 - r.y}`), r.type, `${r.type} sem par em ${r.x},${r.y}`);
    }
    assert.equal(boas, 6, 'toda semente do Deserto deveria ter caminho');
    assert.ok(agua / boas < 0.03, `água demais: ${(agua / boas * 100).toFixed(1)}%`);
    assert.ok(areia / boas > 0.5, `pouca areia: ${(areia / boas * 100).toFixed(1)}%`);
    assert.ok(ouroD < ouroL * 0.85, `ouro não é escasso (${ouroD} contra ${ouroL})`);
    assert.ok(pedraD < pedraL * 0.8, `pedra não é escassa (${pedraD} contra ${pedraL})`);
  });
}

// Floresta densa: mata fechada, passagens reservadas livres, espelhada, cada Base com 2 saídas ou mais
for (const n of TAMANHOS) {
  test(`Floresta densa (${n}): mata fechada, espelhada, com caminho e 2+ saídas por Base`, () => {
    for (const seed of n === 192 ? [11, 22] : [11, 22, 33, 44, 55, 66]) {
      setMapSize(n);
      assert.ok(generateMap(seed, 'normal', true, 'forest'), `semente ${seed} sem caminho`);
      assert.match(mapCode(G.map), /^[PMG]-J-F-\d+$/);
      const N = G.map.size, T = N * N;
      assert.ok(G.resources.filter(r => r.type === 'tree').length / T > 0.45, 'mata rala demais');
      for (let i = 0; i < T; i++) {
        assert.equal(G.tile[i], G.tile[T - 1 - i], `terreno não espelha em ${i % N},${Math.floor(i / N)}`);
        assert.equal(G.lane[i], G.lane[T - 1 - i], 'passagem não espelha');
        if (G.lane[i] === 2) assert.ok(!G.blocked[i], `passagem ocupada em ${i % N},${Math.floor(i / N)}`);
      }
      const casa = new Map(G.resources.map(r => [`${r.x},${r.y}`, r.type]));
      for (const r of G.resources) assert.equal(casa.get(`${N - 1 - r.x},${N - 1 - r.y}`), r.type, `${r.type} sem par em ${r.x},${r.y}`);
      // clareiras escondidas: ouro igual dos dois lados, a que nenhuma Base chega a pé
      const escondido = G.resources.filter(r => r.type === 'gold' && shutIn(r, 0));
      assert.ok(escondido.length >= { 48: 6, 96: 18, 192: 60 }[n], `semente ${seed}: ${escondido.length} jazidas escondidas`);
      for (const r of escondido.slice(0, 8)) for (const b of G.buildings) assert.equal(findPath(b.x - 1, b.y - 1, r), null, `chega-se a pé ao ouro escondido em ${r.x},${r.y}`);
      // saídas: trechos separados de passagem que cruzam um anel fora da clareira da Base (o melhor entre alguns raios)
      const k = G.buildings.find(b => b.team === 0), cx = k.x + k.size / 2, cy = k.y + k.size / 2;
      const saidas = Math.max(...[12, 13, 14, 15, 16].map(raio => {
        const anel = new Set();
        for (let i = 0; i < T; i++) { const d = Math.hypot(i % N + .5 - cx, Math.floor(i / N) + .5 - cy); if (d >= raio && d < raio + 1.5 && !G.blocked[i]) anel.add(i); }
        let n = 0;
        while (anel.size) {
          const q = [anel.values().next().value]; let lane = false; anel.delete(q[0]);
          while (q.length) { const i = q.pop(); if (G.lane[i]) lane = true; for (const d of [1, -1, N, -N, N + 1, N - 1, 1 - N, -1 - N]) if (anel.delete(i + d)) q.push(i + d); }
          if (lane) n++;
        }
        return n;
      }));
      assert.ok(saidas >= 2, `semente ${seed}: Base com ${saidas} saída(s)`);
    }
  });
}

// Rio: rio e pontes iguais dos dois lados, pontes andáveis, sem recurso na ponte, com caminho entre as bases
for (const n of TAMANHOS) {
  test(`Rio (${n}): rio espelhado, pontes andáveis, sem recurso na ponte e com caminho`, () => {
    let boas = 0, ponte = 0;
    for (const seed of [11, 22, 33, 44, 55, 66, 77, 88]) {
      setMapSize(n);
      if (!generateMap(seed, 'normal', true, 'river')) continue;
      boas++;
      assert.equal(G.map.type, 'river');
      assert.match(mapCode(G.map), /^[PMG]-J-R-\d+$/);
      const N = G.map.size, t = G.tile;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x, j = (N - 1 - y) * N + (N - 1 - x);
        assert.equal(t[i], t[j], `rio não espelha em ${x},${y} (semente ${seed})`);
        if (t[i] === 4) { assert.equal(G.blocked[i], 0, 'ponte bloqueada'); ponte++; }
      }
      assert.ok(t.some(v => v === 1) && t.some(v => v === 4), 'sem rio ou sem ponte');
      for (const r of G.resources) assert.notEqual(t[r.y * N + r.x], 4, `${r.type} em cima da ponte`);
      const casa = new Map(G.resources.map(r => [`${r.x},${r.y}`, r.type]));
      for (const r of G.resources) assert.equal(casa.get(`${N - 1 - r.x},${N - 1 - r.y}`), r.type, `${r.type} sem par em ${r.x},${r.y}`);
      assert.equal(caminhoReto(), true, `sem caminho reto entre as bases (semente ${seed})`);
    }
    assert.ok(boas >= 4, `poucas sementes do Rio com caminho (${boas}/8)`);
  });
}

// Mar (etapa 1): água ligada à borda, espelhada, sem lago solto, Bases se alcançam a pé
import { computeSea } from '../../js/map.js';
const MARES = { sea_coast: 'T', sea_edge: 'S', sea_free: 'M', sea_corner: 'C', sea_side: 'B', sea_strait: 'E', sea_peninsula: 'N' };
for (const [tipo, letra] of Object.entries(MARES)) for (const n of TAMANHOS) {
  test(`Mar ${tipo} (${n}): tem mar na borda, só lagos pequenos, espelhado e com caminho`, () => {
    let boas = 0, tentadas = 0, pct = 0;
    for (const seed of [11, 22, 33, 44, 55, 66]) {
      tentadas++; setMapSize(n);
      if (!generateMap(seed, 'normal', true, tipo)) continue;
      boas++;
      assert.equal(G.map.type, tipo);
      assert.match(mapCode(G.map), new RegExp(`^[PMG]-J-${letra}-\\d+$`));
      const N = G.map.size, t = G.tile, mar = computeSea();
      let agua = 0, marN = 0, desvio = 0;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x, j = (N - 1 - y) * N + (N - 1 - x);
        if (tipo !== 'sea_free' && tipo !== 'sea_edge' && (t[i] === 1) !== (t[j] === 1)) desvio++;   // lagos e ilhas são soltos de propósito, o resto do mar é espelhado
        if (t[i] === 1) { agua++; marN += mar[i]; }
      }
      assert.ok(desvio <= N * N * 0.22, `mar não espelha: ${desvio} casas diferentes (semente ${seed})`);
      assert.ok(agua - marN <= N * N * 0.08, `lagos demais no mapa de mar (${agua - marN} casas, semente ${seed})`);   // lagos pequenos são de propósito
      if (tipo !== 'sea_edge') assert.ok(marN / (N * N) > 0.07, `pouco mar: ${(marN / N / N * 100).toFixed(1)}%`);
      pct += agua / (N * N);
      assert.equal(caminhoReto(), true, `sem caminho entre as bases (semente ${seed})`);
      const casa = new Map(G.resources.map(r => [`${r.x},${r.y}`, r.type]));
      for (const r of G.resources) if (r.type !== 'tree') assert.equal(casa.get(`${N - 1 - r.x},${N - 1 - r.y}`), r.type, `${r.type} sem par em ${r.x},${r.y}`);
    }
    console.log(`  ${tipo} ${n}: ${boas}/${tentadas} sementes ok, mar ${(pct / Math.max(1, boas) * 100).toFixed(0)}%`);
    assert.ok(boas >= (tipo === 'sea_free' ? 2 : 3), `poucas sementes com caminho (${boas}/${tentadas})`);
  });
}

// Ilhas: cada Base na sua terra, sem caminho a pé, com o básico para chegar ao Transporte, e ilhas sem dono no meio
import { sameLand, landAt } from '../../js/pathfinding.js';
for (const n of TAMANHOS) test(`Ilhas (${n}): Bases separadas, recursos iguais dos dois lados e ilhas sem dono`, () => {
  for (const seed of [11, 22, 33, 44]) {
    setMapSize(n);
    assert.ok(generateMap(seed, 'normal', true, 'sea_isles'), `semente ${seed} recusada`);
    assert.match(mapCode(G.map), /^[PMG]-J-I-\d+$/);
    const a = { x: 9, y: 9 }, N = G.map.size, b = { x: N - 10, y: N - 10 };
    assert.equal(sameLand(a, b), false, 'as Bases se alcançam a pé');
    const conta = p => { const o = {}; for (const r of G.resources) if (sameLand(p, r)) o[r.type] = (o[r.type] || 0) + 1; return o; }, ca = conta(a), cb = conta(b);
    for (const k of ['gold', 'stone', 'berry']) assert.equal(ca[k], cb[k], `${k} diferente entre as ilhas`);
    assert.ok(ca.gold >= 6 && ca.stone >= 4 && ca.tree >= 100, `ilha pobre: ${JSON.stringify(ca)}`);
    const donos = new Set([landAt(a.x, a.y), landAt(b.x, b.y)]);
    assert.ok(G.resources.some(r => r.type === 'gold' && !donos.has(landAt(r.x, r.y))), 'ilhas sem dono sem ouro');
  }
});

// Regressão (v0.96.0): no Livre a ilha do Vermelho saía só com o círculo da Base (41% da do Azul no 48, 3% no 192)
for (const n of TAMANHOS) test(`Ilhas (${n}), terreno Livre: as duas ilhas têm tamanho parecido e o mesmo ouro, pedra e frutas`, () => {
  for (const primeira of [7, 1011, 2022, 3033]) {
    setMapSize(n);
    let seed = primeira;   // o Livre recusa semente desigual: vale a primeira equilibrada
    while (!generateMap(seed, 'normal', false, 'sea_isles')) assert.ok(++seed < primeira + 150, `nenhuma semente boa a partir de ${primeira}`);
    const N = G.map.size, azul = landAt(9, 9), verm = landAt(N - 10, N - 10);
    assert.notEqual(azul, verm, 'as Bases se alcançam a pé');
    const casas = [0, 0], conta = [{}, {}], lado = l => l === azul ? 0 : l === verm ? 1 : -1;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (G.tile[y * N + x] !== 1) { const k = lado(landAt(x, y)); if (k >= 0) casas[k]++; }
    for (const r of G.resources) { const k = lado(landAt(r.x, r.y)); if (k >= 0 && r.type !== 'tree') conta[k][r.type] = (conta[k][r.type] || 0) + 1; }
    assert.ok(Math.min(...casas) / Math.max(...casas) > 0.8, `ilhas desiguais: ${casas} (semente ${seed})`);
    assert.deepEqual(conta[0], conta[1], `recursos diferentes entre as ilhas (semente ${seed})`);
  }
});
