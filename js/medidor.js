// =====================================================================
// MEDIDOR DE DESEMPENHO (só nos modos Debug; plano de desempenho, etapa 1)
// Só mede: nada aqui muda o jogo. Quadros por segundo e piores quadros vêm
// do intervalo real entre quadros; "lógica", "desenho" e "interface" são o
// tempo de JavaScript de cada parte (o que a placa de vídeo faz depois não
// aparece neles, só no intervalo entre quadros).
// =====================================================================
import { G, cam, view } from './state.js';
import { VERSION } from './version.js';
import { cacheStats } from './render/cache.js';
import { groundStats } from './render/ground.js';
import { egyptCacheStats } from './render/egypt-art.js';

export const meter = { on: false, report: null };
const WARMUP = 10, LENGTH = 120;   // segundos: aquecimento (fora da conta) e medição do teste
let el = null, run = null, live = [], liveT = 0;

const blank = () => ({ t: 0, frame: [], logic: [], draw: [], ui: [], base: null, gaps: 0 });
const counters = () => ({ builds: cacheStats.builds, direct: cacheStats.direct, drops: egyptCacheStats().drops });

// liga/desliga o quadro de números no canto da tela
export function showMeter(on) {
  meter.on = on;
  if (!on) { el?.remove(); el = null; run = null; meter.report = null; return; }
  if (el) return;
  el = document.createElement('pre');
  el.id = 'medidor';
  document.getElementById('app').appendChild(el);
  live = []; liveT = 0;
}

// começa uma medição do teste (com começo, fim e relatório)
export function startRun(step = {}) { showMeter(true); run = { ...blank(), warmup: WARMUP, length: LENGTH, ...step }; meter.report = null; el.classList.remove('done'); }

// mostra um relatório já pronto (teste completo)
export function finish(text) { meter.report = text; showReport(); }

const sum = a => a.reduce((s, v) => s + v, 0);
const avg = a => a.length ? sum(a) / a.length : 0;
const pct = (a, p) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
const n1 = v => v.toFixed(1);
const mb = px => n1(px * 4 / 1048576);

function caches() {
  const eg = egyptCacheStats();
  return [
    `cache construções/unidades: ${cacheStats.entries || 0} img · ${mb(cacheStats.px || 0)} MB`,
    `cache chão: ${groundStats.chunks || 0} blocos · ${mb(groundStats.px || 0)} MB`,
    `cache egípcio: ${eg.frames} quadros · ${mb(eg.px)} MB (teto 76 MB)`,
    `cache auras: ${eg.auras} quadros · ${mb(eg.auraPx)} MB`,
  ];
}
// memória de JavaScript: só o Chrome informa, e arredondada. Não inclui as imagens (somadas nos caches acima)
const heap = () => performance.memory ? `memória JS: ${(performance.memory.usedJSHeapSize / 1048576).toFixed(0)} MB (aprox.)` : 'memória JS: o navegador não informa';

// números de um trecho, para o teste completo comparar um com o outro
function stats() {
  const f = run.frame, secs = sum(f) / 1000;
  return { fps: f.length / secs, p50: pct(f, 0.5), p95: pct(f, 0.95), logic: avg(run.logic), draw: avg(run.draw),
    stalls: f.filter(v => v > 100).length * 60 / secs, drops: (egyptCacheStats().drops - run.base.drops) * 60 / secs };
}
export const screenInfo = () => `tela ${Math.round(view.w)}×${Math.round(view.h)} · densidade ${view.dpr} · zoom ${cam.zoom.toFixed(2)}`;

function report() {
  const f = run.frame, secs = sum(f) / 1000, now = counters(), b = run.base;
  const slow = pct(f, 0.99);
  return [
    `COROA DE PEDRA ${VERSION} · teste de ${Math.round(secs)} s`,
    `tela ${view.w}×${view.h} · densidade ${view.dpr} · zoom ${cam.zoom.toFixed(2)}`,
    `unidades vivas: ${G.units.length} (mapa ${G.egypt?.size || '?'})`,
    '',
    `quadros/s (média): ${n1(f.length / secs)}`,
    `quadros/s (1% pior): ${n1(1000 / slow)}`,
    `quadro típico: ${n1(pct(f, 0.5))} ms · 95%: ${n1(pct(f, 0.95))} ms · 99%: ${n1(slow)} ms · pior: ${n1(Math.max(...f))} ms`,
    `quadros acima de 33 ms (menos de 30/s): ${n1(100 * f.filter(v => v > 33.4).length / f.length)}%`,
    `travadas acima de 100 ms: ${f.filter(v => v > 100).length}`,
    '',
    `lógica: média ${n1(avg(run.logic))} ms · 95% ${n1(pct(run.logic, 0.95))} ms`,
    `desenho: média ${n1(avg(run.draw))} ms · 95% ${n1(pct(run.draw, 0.95))} ms`,
    `interface: média ${n1(avg(run.ui))} ms · 95% ${n1(pct(run.ui, 0.95))} ms`,
    '',
    ...caches(),
    `imagens montadas: ${n1((now.builds - b.builds) / secs)}/s · desenhadas sem cache: ${n1((now.direct - b.direct) / secs)}/s`,
    `quadros egípcios descartados do cache: ${now.drops - b.drops}`,
    heap(),
    ...(run.gaps ? [`atenção: ${run.gaps} pausa(s) longa(s) ignorada(s); não saia do app durante o teste`] : []),
  ].join('\n');
}

function showReport() {
  el.classList.add('done');
  el.textContent = meter.report;
  const b = document.createElement('button');
  b.textContent = 'Copiar resultado';
  b.onclick = () => navigator.clipboard?.writeText(meter.report).then(() => { b.textContent = 'Copiado'; }, () => { b.textContent = 'Não deu: tire um print'; });
  el.prepend(b);   // em cima: o relatório comprido rola no celular
}

// chamado pelo laço do jogo a cada quadro andando: intervalo desde o anterior e o tempo de cada parte (ms)
export function sample(gap, logic, draw, ui) {
  if (!meter.on || meter.report) return;
  if (gap > 2000) { if (run && run.t > run.warmup) run.gaps++; return; }   // aba escondida: não é travada do jogo
  live.push([gap, logic, draw, ui]); liveT += gap;
  if (run) {
    run.t += gap / 1000;
    if (run.t > run.warmup) {
      if (!run.base) run.base = counters();
      run.frame.push(gap); run.logic.push(logic); run.draw.push(draw); run.ui.push(ui);
      if (run.t > run.warmup + run.length) {
        if (run.done) { const d = run.done, s = stats(); run = null; live = []; liveT = 0; d(s); return; }
        meter.report = report(); showReport(); return;
      }
    }
  }
  if (liveT < 500) return;
  const col = i => live.map(v => v[i]);
  const left = !run ? '' : (run.label ? run.label + '\n' : '') + (run.t < run.warmup ? `aquecendo ${Math.ceil(run.warmup - run.t)} s` : `medindo: faltam ${Math.ceil(run.warmup + run.length - run.t)} s`);
  el.textContent = [
    left,
    `${n1(1000 * live.length / liveT)} quadros/s · pior ${Math.round(Math.max(...col(0)))} ms`,
    `lógica ${n1(avg(col(1)))} · desenho ${n1(avg(col(2)))} · interface ${n1(avg(col(3)))} ms`,
    `unidades vivas ${G.units.length}`,
    ...caches(),
    heap(),
  ].filter(Boolean).join('\n');
  live = []; liveT = 0;
}
