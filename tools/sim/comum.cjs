// Base dos simuladores (robô × IA e IA × IA). Não faz parte do jogo.
// Serve o repositório sem servidor, injeta Math.random com semente (a partida
// inteira fica reproduzível) e roda várias partidas em paralelo.
const { chromium } = require('@playwright/test');
const fs = require('fs'), path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const LETRA = { 48: 'P', 96: 'M', 192: 'G' }, PREF = { 48: 'small', 96: 'medium', 192: 'large' };

// --chave valor  →  { chave: valor }
function args(padrao) {
  const a = process.argv.slice(2), o = { ...padrao };
  for (let i = 0; i < a.length; i++) {
    if (!a[i].startsWith('--')) throw new Error(`argumento inesperado: ${a[i]}`);
    const k = a[i].slice(2);
    if (!(k in padrao)) throw new Error(`opção desconhecida --${k}. Opções: ${Object.keys(padrao).map(k => '--' + k).join(' ')}`);
    o[k] = typeof padrao[k] === 'number' ? +a[++i] : a[++i];
  }
  return o;
}

const SEMENTE = seed => `(() => { let a = ${seed} >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0;
  let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();`;

// Abre o jogo numa página nova: Math.random com a semente, mapa pelo código
async function abrir(browser, { semente, mapa, tipo, terreno }) {
  const page = await browser.newPage();
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  await page.addInitScript(SEMENTE(semente));
  await page.route('http://jogo.local/**', r => {
    const u = new URL(r.request().url());
    const f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: TIPOS[path.extname(f)] || 'text/plain', body: fs.readFileSync(f) });
  });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('http://jogo.local/');
  await page.waitForFunction(() => window.game);
  await page.evaluate(([pref, code]) => { localStorage.setItem('cp_map', pref); window.game.app.mapCode = code; }, [PREF[mapa], `${LETRA[mapa]}-${terreno === 'livre' ? 'L' : 'J'}-${TIPO_LETRA[tipo || ''] || ''}${semente}`]);
  return { page, erros };
}

// Roda `partidas` partidas (semente, semente+1, ...) com no máximo `paralelo` ao mesmo tempo
// letra do tipo de mapa no código (vazio = Lagos)
const TIPO_LETRA = { mountains: 'Y-', ravines: 'K-', '': '', lakes: '', plains: 'A-', forest: 'F-', desert: 'D-', river: 'R-', hills: 'H-', sea_coast: 'T-', sea_isles: 'I-', sea_edge: 'S-', sea_free: 'M-', sea_corner: 'C-', sea_side: 'B-', sea_strait: 'E-', sea_peninsula: 'N-' };
async function rodar({ partidas, paralelo, semente, mapa, tipo, terreno }, jogar) {
  if (!((tipo || '') in TIPO_LETRA)) throw new Error('--tipo: ' + Object.keys(TIPO_LETRA).filter(Boolean).join(', '));
  if (!LETRA[mapa]) throw new Error('--mapa tem que ser 48, 96 ou 192');
  const browser = await chromium.launch();
  const out = new Array(partidas);
  let prox = 0;
  const t0 = Date.now();
  await Promise.all(Array.from({ length: Math.max(1, Math.min(paralelo, partidas)) }, async () => {
    while (prox < partidas) {
      const i = prox++, s = semente + i;
      const { page, erros } = await abrir(browser, { semente: s, mapa, tipo, terreno });
      const r = await jogar(page);
      r.semente = s; r.erros = [...new Set(erros)].slice(0, 3);
      out[i] = r;
      console.log(JSON.stringify(r));
      await page.close();
    }
  }));
  await browser.close();
  return { lista: out, segundos: Math.round((Date.now() - t0) / 1000) };
}

// Tabela simples (comparável entre versões)
function tabela(linhas) {
  const cols = Object.keys(linhas[0]), larg = cols.map(c => Math.max(c.length, ...linhas.map(l => String(l[c]).length)));
  const linha = v => '| ' + v.map((x, i) => String(x).padEnd(larg[i])).join(' | ') + ' |';
  return [linha(cols), '|' + larg.map(w => '-'.repeat(w + 2)).join('|') + '|', ...linhas.map(l => linha(cols.map(c => l[c])))].join('\n');
}
const versao = () => fs.readFileSync(path.join(ROOT, 'js/version.js'), 'utf8').match(/VERSION = '([^']+)'/)[1];

module.exports = { args, rodar, tabela, versao };
