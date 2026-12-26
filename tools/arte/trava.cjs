// =====================================================================
// TRAVA DE ARTE (ferramenta, não faz parte do jogo)
// Desenha cada peça na versão de REFERÊNCIA (commit congelado em
// docs/arte/referencias.json) e na versão atual, no mesmo navegador, e
// acusa qualquer pixel diferente. Não guarda imagens no repositório.
//
//   node tools/arte/trava.cjs                 compara com a referência
//   node tools/arte/trava.cjs --so predio/    só as peças que começam assim
//   node tools/arte/trava.cjs --ref <commit>  compara com outro commit
//   node tools/arte/trava.cjs --alvo <pasta>  compara outra pasta no lugar desta
//   node tools/arte/trava.cjs --lista         regrava docs/arte/REFERENCIAS.md
//
// Saída: relatório em test-results/trava/ (relatorio.json e antes-depois.html).
// Código de saída: 0 igual, 1 há diferença não aprovada, 2 erro técnico.
// Peças em docs/arte/aguardando.json (diferença que o Gabriel ainda não avaliou) não contam
// como aprovadas: saem com 0 só na aparência exata anotada, e são avisadas em toda execução.
// Precisa do Playwright com Chromium (npm ci && npx playwright install chromium).
// =====================================================================
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('@playwright/test')); }

const RAIZ = path.resolve(__dirname, '..', '..');
const arg = nome => { const i = process.argv.indexOf('--' + nome); return i < 0 ? null : process.argv[i + 1]; };
const MANIFESTO = JSON.parse(fs.readFileSync(path.join(RAIZ, 'docs/arte/referencias.json'), 'utf8'));
const AGUARDANDO = JSON.parse(fs.readFileSync(path.join(RAIZ, 'docs/arte/aguardando.json'), 'utf8')).grupos;
// mesma imagem, desenhada em outra máquina (1 pixel muda conforme o processador): vale junto com a impressão aprovada
const EQUIVALENTES = JSON.parse(fs.readFileSync(path.join(RAIZ, 'docs/arte/equivalentes.json'), 'utf8')).pecas;
const ref = arg('ref') || MANIFESTO.referencia.commit;
const alvo = path.resolve(arg('alvo') || RAIZ);
const so = arg('so');
const saida = path.join(RAIZ, 'test-results', 'trava');

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
// Ambiente de captura fixo
const PAGINA = { viewport: { width: 1280, height: 760 }, deviceScaleFactor: 1, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', colorScheme: 'dark', reducedMotion: 'reduce' };
const ARGS = ['--disable-gpu', '--force-color-profile=srgb', '--font-render-hinting=none'];
const PREPARO = () => {
  let s = 1;
  Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  window.__semente = n => { s = n | 0; };
  window.requestIdleCallback = () => 0;   // ícones só são feitos quando a trava pede
  localStorage.setItem('cp_tut', JSON.stringify({ v: 1, main: 'declined', hints: {}, hintsOn: false }));
};

async function abrir(browser, raiz) {
  const page = await browser.newPage(PAGINA);
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  await page.addInitScript(PREPARO);
  await page.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.host !== 'jogo.local') return r.abort();   // sem fontes nem nada de fora: mesma fonte reserva sempre
    const rel = u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname).slice(1);
    // a lista de peças é sempre a desta pasta, mesmo medindo a referência
    const base = rel.startsWith('tools/arte/trava/') ? RAIZ : raiz;
    const f = path.join(base, rel);
    if (!f.startsWith(base) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: TIPOS[path.extname(f)] || 'text/plain', body: fs.readFileSync(f) });
  });
  await page.goto('http://jogo.local/');
  await page.waitForFunction(() => window.game && !document.getElementById('boot'));
  return { page, erros };
}

const sha = s => require('crypto').createHash('sha256').update(s).digest('hex').slice(0, 24);

async function medir(browser, raiz, rotulo) {
  const { page, erros } = await abrir(browser, raiz);
  const ids = (await page.evaluate(async () => (await import('/tools/arte/trava/cena.js')).preparar()));
  const res = new Map();
  const pecas = ids.filter(id => !id.startsWith('cena/'));
  for (let i = 0; i < pecas.length; i += 200) {
    const lote = await page.evaluate(async l => (await import('/tools/arte/trava/cena.js')).medir(l), pecas.slice(i, i + 200));
    for (const [id, hash, aviso] of lote) res.set(id, { hash, aviso });
    process.stdout.write(`\r${rotulo}: ${Math.min(i + 200, pecas.length)}/${pecas.length}   `);
  }
  for (const id of ids.filter(id => id.startsWith('cena/'))) {
    try {
      const url = await page.evaluate(async i => (await import('/tools/arte/trava/cena.js')).cena(i), id);
      res.set(id, { hash: sha(url), aviso: '', url });
    } catch (e) { res.set(id, { hash: 'ERRO', aviso: e.message.split('\n')[0] }); }
  }
  process.stdout.write('\n');
  // --so filtra só o relatório: a lista inteira é desenhada sempre, na mesma ordem, porque há desenho
  // que guarda estado das peças anteriores (as roças encostadas saíam diferentes quando medidas sozinhas)
  if (so) for (const id of [...res.keys()]) if (!id.startsWith(so)) res.delete(id);
  return { page, res, erros };
}

// Telas em HTML (menu, nova partida, opções): o desenho do jogo fica escondido atrás
async function telas(browser, raiz) {
  const { page } = await abrir(browser, raiz);
  await page.addStyleTag({ content: '*{animation:none!important;transition:none!important;caret-color:transparent!important} canvas#game,canvas#minimap{visibility:hidden!important}' });
  const res = new Map();
  const foto = async nome => {
    await page.waitForTimeout(400);
    // Só no menu: número e data da versão viram fixos (mudam a cada publicação e não são desenho). O resto da linha segue comparado.
    if (nome === 'menu') await page.evaluate(() => { for (const p of document.querySelectorAll('.version')) p.textContent = p.textContent.replace(/\d+\.\d+\.\d+/, '0.0.0').replace(/\d{2}\/\d{2}\/\d{4}/, '00/00/0000'); });
    const png = await page.screenshot();
    res.set('tela/' + nome, { hash: sha(png.toString('base64')), aviso: '', url: 'data:image/png;base64,' + png.toString('base64') });
  };
  if (!so || 'tela/'.startsWith(so) || so.startsWith('tela/')) {
    await foto('menu');
    await page.click('[data-panel="new"]'); await foto('nova-partida');
    await page.click('[data-panel="main"]'); await page.click('[data-panel="opts"]'); await foto('opcoes');
  }
  return res;
}

// A primeira família cuja regra casa com o id vence
const familiaDe = id => MANIFESTO.familias.find(f => (f.pecas || []).some(p => new RegExp(p).test(id)));

// Gera a lista legível a partir do manifesto
if (process.argv.includes('--lista')) {
  let md = '# Referências de arte\n\nGerado de `referencias.json` (não edite à mão). Referência congelada: v' + MANIFESTO.referencia.versao + ' (`' + MANIFESTO.referencia.commit + '`).\n'
    + 'Regra: nada marcado como "não" muda de aparência sem aprovação do Gabriel. Só vira "aprovada" com confirmação dele.\n';
  for (const [status, titulo] of [['aprovada', 'Aprovadas (referências oficiais)'], ['candidata', 'Candidatas (aguardando aprovação)'], ['experimental', 'Experimentais (estudos)']]) {
    md += `\n## ${titulo}\n\n| Peça | Pode modificar? | Registro |\n|---|---|---|\n`;
    for (const f of MANIFESTO.familias.filter(f => f.status === status)) md += `| ${f.nome} | ${f.modificar ? 'sim' : 'não, sem aprovação'} | ${f.evidencia} |\n`;
  }
  fs.writeFileSync(path.join(RAIZ, 'docs/arte/REFERENCIAS.md'), md);
  process.exit(0);
}

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'trava-'));
  const base = path.join(tmp, 'ref');
  let browser, codigo = 2;
  try {
    execFileSync('git', ['-C', RAIZ, 'worktree', 'add', '--detach', base, ref], { stdio: 'pipe' });
    browser = await chromium.launch({ args: ARGS });
    const A = await medir(browser, base, 'referência ' + ref.slice(0, 7));
    const B = await medir(browser, alvo, 'atual');
    for (const [k, v] of await telas(browser, base)) A.res.set(k, v);
    for (const [k, v] of await telas(browser, alvo)) B.res.set(k, v);

    const mudou = [], tecnicos = [], semFamilia = [], avisos = [];
    for (const id of new Set([...A.res.keys(), ...B.res.keys()])) {
      const a = A.res.get(id), b = B.res.get(id);
      if (!familiaDe(id)) semFamilia.push(id);
      const hash = b ? b.hash : 'sumiu';
      if (!a) mudou.push({ id, o: 'peça nova', hash });
      else if (!b) mudou.push({ id, o: 'peça sumiu', hash });
      else if (b.hash === 'ERRO') tecnicos.push({ id, erro: b.aviso, naReferencia: a.hash === 'ERRO' });
      else if (a.hash === 'ERRO') mudou.push({ id, o: 'peça nova', hash });
      else if (a.hash !== b.hash) mudou.push({ id, o: 'pixels diferentes', hash });
      if (b && b.aviso && b.hash !== 'ERRO') avisos.push({ id, aviso: b.aviso });
    }
    // mudancasAprovadas: [{ data, evidencia, pecas: { id: hash } }] — vale só a aparência exata que foi aprovada
    const aprovadas = Object.assign({}, ...(MANIFESTO.mudancasAprovadas || []).map(m => m.pecas));
    const igualAAprovada = m => !!aprovadas[m.id] && (aprovadas[m.id] === m.hash || EQUIVALENTES[m.id]?.[m.hash] === aprovadas[m.id]);
    const pendentes = mudou.filter(m => !igualAAprovada(m));
    for (const m of mudou) m.antes = A.res.get(m.id)?.hash;

    fs.rmSync(saida, { recursive: true, force: true });
    fs.mkdirSync(saida, { recursive: true });
    // folha antes/depois (até 200 peças)
    let html = '<!doctype html><meta charset="utf-8"><title>Antes e depois</title><style>body{background:#4f7a35;font:14px sans-serif;color:#fff}img{max-width:460px;vertical-align:top;border:1px solid #0006}</style>';
    for (const m of pendentes.slice(0, 200)) {
      const f = familiaDe(m.id);
      html += `<h3>${m.id} · ${m.o} · ${f ? f.status : 'sem família'}</h3>`;
      for (const [lado, v] of [['antes', A], ['depois', B]]) {
        const r = v.res.get(m.id);
        const url = r && r.hash !== 'ERRO' ? r.url || await v.page.evaluate(async i => (await import('/tools/arte/trava/cena.js')).imagem(i), m.id).catch(() => null) : null;
        html += url ? `<img title="${lado}" src="${url}"> ` : `<span>(${lado}: sem imagem)</span> `;
      }
    }
    fs.writeFileSync(path.join(saida, 'antes-depois.html'), html);
    const esperadas = Object.assign({}, ...AGUARDANDO.map(g => g.pecas));
    const igualAEsperada = m => !!esperadas[m.id] && (esperadas[m.id] === m.hash || EQUIVALENTES[m.id]?.[m.hash] === esperadas[m.id]);
    const novas = pendentes.filter(m => !igualAEsperada(m));
    const aguardando = AGUARDANDO.map(g => ({ motivo: g.motivo, desde: g.desde, pecas: pendentes.filter(m => g.pecas[m.id] === m.hash || (g.pecas[m.id] && EQUIVALENTES[m.id]?.[m.hash] === g.pecas[m.id])).map(m => m.id) })).filter(g => g.pecas.length);
    const porStatus = {};
    for (const id of B.res.keys()) { const s = familiaDe(id)?.status || 'sem família'; porStatus[s] = (porStatus[s] || 0) + 1; }
    const relatorio = {
      referencia: ref, navegador: browser.version(), pagina: PAGINA, pecas: B.res.size, porStatus,
      diferentes: mudou.length, pendentes: pendentes.length, semAprovacaoNovas: novas.length, aguardando, errosTecnicos: tecnicos, errosDePagina: B.erros, semFamilia, avisos, mudou,
    };
    fs.writeFileSync(path.join(saida, 'relatorio.json'), JSON.stringify(relatorio, null, 1));

    console.log(`peças: ${B.res.size} ${JSON.stringify(porStatus)}`);
    console.log(`erros técnicos: ${tecnicos.length} | erros de página: ${B.erros.length} | sem família: ${semFamilia.length} | vazias ou cortadas: ${avisos.length}`);
    for (const t of tecnicos.slice(0, 10)) console.log('  erro', t.id, t.erro);
    console.log(`diferentes da referência: ${mudou.length} | sem aprovação: ${pendentes.length}`);
    const n = pendentes.length - novas.length;
    if (n) {
      console.log(`\nAGUARDANDO A AVALIAÇÃO DO GABRIEL (não aprovadas): ${n}`);
      for (const g of aguardando) console.log(`  ${g.pecas.length} desde ${g.desde}: ${g.motivo}`);
      if (process.env.GITHUB_ACTIONS) {
        console.log(`::warning title=Trava de arte::${n} peças ainda não aprovadas, aguardando avaliação (docs/arte/aguardando.json)`);
        fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Trava de arte: ${n} peças NÃO aprovadas, aguardando avaliação\n\n` + aguardando.map(g => `- ${g.pecas.length}: ${g.motivo}\n`).join(''));
      }
    }
    if (novas.length) console.log(`\nDIFERENÇAS NOVAS, sem aprovação nem registro de espera: ${novas.length}`);
    for (const m of novas.slice(0, 20)) console.log('  ', m.o, m.id, '·', familiaDe(m.id)?.status || 'sem família', '· antes', A.res.get(m.id)?.hash, '· agora', m.hash);
    console.log('relatório em ' + path.relative(RAIZ, saida));
    for (const id of ["egito/eg_lancer/t0/dir/golpe", "egito/eg_lancer/t1/dir/golpe", "egito/eg_shield/t0/esq/parado", "egito/eg_shield/t1/esq/parado", "egito/eg_blades/t0/dir/anda", "egito/eg_blades/t1/dir/anda", "egito/eg_bugler/t0/dir/golpe", "egito/eg_bugler/t1/dir/golpe", "egito/eg_chariot/t0/esq/parado", "egito/eg_chariot/t0/esq/golpe", "egito/eg_chariot/t0/esq/pronto", "egito/eg_chariot/t1/esq/parado", "egito/eg_chariot/t1/esq/golpe", "egito/eg_chariot/t1/esq/pronto"]) console.log('PNG', id, B.res.get(id).hash, await B.page.evaluate(async i => (await import('/tools/arte/trava/cena.js')).imagem(i), id));
    codigo = tecnicos.length || B.erros.length ? 2 : novas.length || semFamilia.length ? 1 : 0;
    if (codigo === 1) console.log('\nDiferença de aparência só vale com aprovação do Gabriel. A trava não julga se ficou bonito: isso é avaliação humana.');
  } catch (e) {
    console.error('Erro técnico da trava:', e.message);
  } finally {
    if (browser) await browser.close();
    try { execFileSync('git', ['-C', RAIZ, 'worktree', 'remove', '--force', base], { stdio: 'pipe' }); } catch {}
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  process.exit(codigo);
})();
