// Lógica do mapa sem navegador: semente, terreno Justo, código do mapa e caminho entre as bases.
// Os módulos de tela são trocados por dublês (tests/node/stub), o resto é o código do jogo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setMapSize, MAP_SIZES } from '../../js/config.js';
import { generateMap, mapCode, parseMapCode } from '../../js/map.js';
import { G } from '../../js/state.js';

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

  test(`terreno Livre: recursos espelhados mesmo assim (${n})`, () => {
    const s = valida(n, 4000, false), N = G.map.size;
    const casa = new Map(G.resources.filter(r => r.type !== 'tree').map(r => [`${r.x},${r.y}`, r.type]));
    for (const [k, t] of casa) { const [x, y] = k.split(',').map(Number); assert.equal(casa.get(`${N - 1 - x},${N - 1 - y}`), t); }
  });

  test(`código do mapa vai e volta (${n}, Justo e Livre)`, () => {
    for (const fair of [true, false]) for (const seed of [0, 7, 482913, 999999999]) {
      const m = { seed, size: n, fair };
      const code = mapCode(m);
      assert.match(code, /^[PMG]-[JL]-\d+$/);
      assert.deepEqual(parseMapCode(code, 48, true), m);
      assert.deepEqual(parseMapCode(` ${code.toLowerCase().replace(/-/g, ' ')} `, 48, true), m, 'minúsculas e espaços também valem');
    }
  });
}

test('código só com o número usa o tamanho e o terreno do menu; lixo vira null', () => {
  assert.deepEqual(parseMapCode('1234', 96, false), { seed: 1234, size: 96, fair: false });
  for (const lixo of ['', 'abc', 'X-J-12', 'P-J-', 'P-J-1234567890']) assert.equal(parseMapCode(lixo, 48, true), null, lixo);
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
