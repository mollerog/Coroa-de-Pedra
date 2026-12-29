// =====================================================================
// LINHA DE BASE VISUAL (ferramenta de arte — não faz parte do jogo)
// Monta a cena de referência (tools/arte/cena.js) e:
//   galeria -> capturas fixas (desktop 1280 px e celular 360 px, zooms
//              0,6 / 1 / 1,6, com e sem névoa, tela inicial e menus)
//   medir   -> tempo de desenho por quadro com CPU limitada em 4×
//
// Uso (precisa do Playwright com Chromium):
//   node tools/arte/linha-de-base.cjs galeria <pasta-de-saída>
//   node tools/arte/linha-de-base.cjs medir   <pasta-de-saída>
//   node tools/arte/linha-de-base.cjs tudo    <pasta-de-saída>
// Para comparar com uma versão antiga: rode o script dentro de um
// "git worktree" daquela versão (a cena é a mesma, sem sorteio).
// =====================================================================
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), os = require('os');

const ROOT = path.resolve(__dirname, '..', '..');
const [modo = 'tudo', saida = path.join(os.tmpdir(), 'coroa-arte')] = process.argv.slice(2);
fs.mkdirSync(saida, { recursive: true });

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const DESKTOP = { viewport: { width: 1280, height: 760 }, deviceScaleFactor: 1 };
const CELULAR = { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

// Serve os arquivos do repositório num endereço fictício (sem servidor)
async function abrir(browser, opcoes) {
  const page = await browser.newPage(opcoes);
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  await page.route('http://jogo.local/**', r => {
    const u = new URL(r.request().url());
    const f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: TIPOS[path.extname(f)] || 'text/plain', body: fs.readFileSync(f) });
  });
  await page.route(/fonts\.(googleapis|gstatic)/, r => r.abort());   // mesma fonte reserva em todas as medições
  await page.goto('http://jogo.local/');
  await page.waitForTimeout(600);
  return { page, erros };
}

const montar = (page, opcoes) => page.evaluate(async o => (await import('/tools/arte/cena.js')).montarCena(o), opcoes);
const olhar = (page, vista, zoom) => page.evaluate(async ([v, z]) => (await import('/tools/arte/cena.js')).olhar(v, z), [vista, zoom]);
const foto = async (page, nome, lista) => {
  await page.waitForTimeout(500);   // zoom parado: o cache de desenhos fica nítido
  const arquivo = nome + '.jpg';
  await page.screenshot({ path: path.join(saida, arquivo), type: 'jpeg', quality: 85 });
  lista.push(arquivo);
};

async function galeria(browser) {
  const fotos = [];
  for (const [disp, opcoes] of [['desktop', DESKTOP], ['celular', CELULAR]]) {
    const { page, erros } = await abrir(browser, opcoes);
    // tela inicial e menus (a cena de fundo anda: a câmera fica onde estiver em 0,6 s)
    await foto(page, `${disp}-menu-inicial`, fotos);
    await page.click('[data-panel="modes"]'); await page.click('[data-panel="new"]'); await foto(page, `${disp}-menu-nova-partida`, fotos);
    await page.click('[data-panel="modes"]'); await page.click('[data-panel="main"]'); await page.click('[data-panel="opts"]'); await foto(page, `${disp}-menu-opcoes`, fotos);
    // cena de referência
    await montar(page, { nevoa: false });
    const zooms = disp === 'desktop' ? [0.6, 1, 1.6] : [0.6, 1, 1.6];
    for (const vista of ['eras', 'natureza', 'construcoes', 'unidades'])
      for (const z of zooms) { await olhar(page, vista, z); await foto(page, `${disp}-${vista}-z${z}`, fotos); }
    await olhar(page, 'geral', 0.45); await foto(page, `${disp}-geral-z0.45`, fotos);
    // interface com um prédio selecionado
    await page.evaluate(async () => {
      const { G } = await import('/js/state.js'); const { refreshActions, updateUI } = await import('/js/ui.js');
      G.selection = [G.buildings.find(b => b.type === 'barracks' && b.team === 0 && b.progress >= 1)];
      refreshActions(); updateUI();
    });
    await olhar(page, 'construcoes', 1); await foto(page, `${disp}-interface-quartel`, fotos);
    // com névoa
    await montar(page, { nevoa: true });
    for (const vista of ['construcoes', 'natureza']) { await olhar(page, vista, 1); await foto(page, `${disp}-nevoa-${vista}-z1`, fotos); }
    await olhar(page, 'geral', 0.45); await foto(page, `${disp}-nevoa-geral-z0.45`, fotos);
    if (erros.length) console.log(disp, 'erros:', erros);
    await page.close();
  }
  return fotos;
}

// Mede o desenho de um quadro: render() + forçar o canvas a rasterizar.
// Também mede o intervalo entre quadros do laço real do jogo.
async function cenario(browser, nome, vista, zoom, multidao) {
  const { page } = await abrir(browser, DESKTOP);
  const cdp = await page.context().newCDPSession(page);
  const contagem = await montar(page, { nevoa: false });
  if (multidao) await page.evaluate(async n => (await import('/tools/arte/cena.js')).adicionarMultidao(n), multidao);
  await olhar(page, vista, zoom);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.waitForTimeout(500);
  const r = await page.evaluate(async () => {
    const { G } = await import('/js/state.js');
    const { render } = await import('/js/render/renderer.js');
    const { ctx } = await import('/js/render/draw.js');
    const desenho = [];
    for (let k = 0; k < 90; k++) {
      G.time += 1 / 60;                       // anima bandeiras e passos
      const t0 = performance.now();
      render(); ctx.getImageData(0, 0, 1, 1); // getImageData obriga o navegador a desenhar de verdade
      desenho.push(performance.now() - t0);
    }
    const quadros = [];
    await new Promise(fim => {
      let antes = performance.now(), n = 0;
      const passo = t => { quadros.push(t - antes); antes = t; G.time += 1 / 60; if (++n < 120) requestAnimationFrame(passo); else fim(); };
      requestAnimationFrame(passo);
    });
    return { desenho: desenho.slice(10), quadros: quadros.slice(5), unidades: G.units.length };
  });
  await page.close();
  const est = a => { const s = [...a].sort((x, y) => x - y); return { media: +(a.reduce((p, q) => p + q, 0) / a.length).toFixed(2), p95: +s[Math.floor(s.length * 0.95)].toFixed(2), pior: +s[s.length - 1].toFixed(2) }; };
  return { nome, vista, zoom, objetos: { ...contagem, unidades: r.unidades }, desenho: est(r.desenho), quadro: est(r.quadros) };
}

async function medir(browser) {
  const casos = [
    ['geral', 'geral', 0.45, 0],
    ['construcoes', 'construcoes', 1, 0],
    ['multidao', 'unidades', 0.8, 160],
  ];
  const res = [];
  for (const [nome, vista, zoom, extra] of casos) {
    const rodadas = [];
    for (let k = 0; k < 3; k++) rodadas.push(await cenario(browser, nome, vista, zoom, extra));
    rodadas.sort((a, b) => a.desenho.media - b.desenho.media);
    res.push({ ...rodadas[1], rodadas: rodadas.map(r => r.desenho.media) });   // mediana de 3
  }
  return res;
}

(async () => {
  const browser = await chromium.launch();
  const resultado = { data: new Date().toISOString(), cpu: '4x mais lenta', viewport: '1280x760 @1x' };
  if (modo === 'galeria' || modo === 'tudo') resultado.galeria = await galeria(browser);
  if (modo === 'medir' || modo === 'tudo') resultado.medicoes = await medir(browser);
  await browser.close();
  fs.writeFileSync(path.join(saida, 'resultado.json'), JSON.stringify(resultado, null, 2));
  if (resultado.medicoes) for (const m of resultado.medicoes)
    console.log(`${m.nome.padEnd(12)} unidades ${String(m.objetos.unidades).padStart(3)} | desenho média ${m.desenho.media} ms, p95 ${m.desenho.p95}, pior ${m.desenho.pior} | quadro média ${m.quadro.media} ms, pior ${m.quadro.pior} | rodadas ${m.rodadas.join(' / ')}`);
  console.log('Saída em', saida);
})();
