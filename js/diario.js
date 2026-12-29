// =====================================================================
// DIÁRIO DE DESEMPENHO (Debug mestre e Debug Infinity): a partida anota os
// quadros em blocos de 2 minutos e vira um relatório para copiar. Só mede.
// Fica em G.probe e vai no save, então continuar a partida não perde nada.
// =====================================================================
import { G, view, cam } from './state.js';
import { MAP_SIZE, DIFFICULTY, CHEATS } from './config.js';
import { VERSION } from './version.js';
import { worldToScreen } from './camera.js';
import { mapCode, MAP_TYPES } from './map.js';
import { egyptCacheStats } from './render/egypt-art.js';
import { cacheStats } from './render/cache.js';

export const probeTimes = { block: 120, every: 1 };   // segundos por linha do relatório e entre fotos da partida
const BINS = [18, 26, 35, 50, 67, 84, 100, 135, 170, 250, 400, 1000];   // ms: teto de cada faixa de quadro
export const newProbe = () => ({ blocks: [], gaps: 0 });
let prev = [0, 0];   // lógica e desenho do quadro anterior: é o trabalho dele que aparece no intervalo de agora
let since = 0, counts = null, cur = null, warm = 0, kept = 0;
const WARM = 3000;   // ms ignorados ao começar ou continuar: montar o mapa não é travada de jogo

const newBlock = () => ({ ms: 0, n: 0, hist: BINS.map(() => 0), max: 0, stalls: 0, logic: 0, draw: 0, ui: 0,
  shots: 0, byLogic: 0, byDraw: 0, byOther: 0, worstLogic: 0, worstDraw: 0, units: 0, seen: 0, blds: 0, zoom: 0, speed: 0, builds: 0, direct: 0 });

const onScreen = u => { const [x, y] = worldToScreen(u.x, u.y); return x > 0 && y > 0 && x < view.w && y < view.h; };

function shot(b, speed) {
  b.speed += speed;
  b.shots++; b.units += G.units.length; b.seen += G.units.filter(onScreen).length; b.blds += G.buildings.length; b.zoom += cam.zoom;
  const now = { builds: cacheStats.builds, direct: cacheStats.direct };
  if (counts) { b.builds += now.builds - counts.builds; b.direct += now.direct - counts.direct; }
  counts = now;
}

// um quadro da partida andando: intervalo desde o anterior e o tempo de cada parte (ms)
export function logFrame(gap, logic, draw, ui, speed = 1) {
  const p = G.probe;
  if (p !== cur) { cur = p; warm = WARM; counts = null; prev = [0, 0]; }
  const [lastLogic, lastDraw] = prev;
  prev = [logic, draw];
  if (warm > 0) { warm -= gap; return; }
  if (gap > 2000) { p.gaps++; counts = null; return; }   // saiu do app: não é travada do jogo
  let b = p.blocks[p.blocks.length - 1];
  if (!b || b.ms >= probeTimes.block * 1000) p.blocks.push(b = newBlock());
  b.ms += gap; b.n++; b.max = Math.max(b.max, gap);
  const faixa = BINS.findIndex(v => gap <= v);
  b.hist[faixa < 0 ? BINS.length - 1 : faixa]++;
  if (gap > 100) {
    b.stalls++;
    if (lastLogic > gap / 2) b.byLogic++; else if (lastDraw > gap / 2) b.byDraw++; else b.byOther++;
  }
  b.worstLogic = Math.max(b.worstLogic, logic); b.worstDraw = Math.max(b.worstDraw, draw);
  b.logic += logic; b.draw += draw; b.ui += ui;
  if ((since += gap) >= probeTimes.every * 1000 || !b.shots) { since = 0; shot(b, speed); }
  if ((kept += gap) >= 10000) { kept = 0; keepReport(); }
}

// o último relatório fica no aparelho: dá para copiar no menu mesmo depois de perder a partida ou fechar o app
const KEY = 'cp_probe';
export function keepReport(result) { try { localStorage.setItem(KEY, probeReport(result)); } catch { /* sem espaço */ } }
export const lastReport = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

const sum = (list, k) => list.reduce((s, b) => s + (b[k] || 0), 0);
// "até N ms": o teto da faixa onde cai a fração p dos quadros
function pct(list, p) {
  const hist = BINS.map((_, i) => list.reduce((s, b) => s + b.hist[i], 0)), alvo = p * hist.reduce((s, v) => s + v, 0);
  let acc = 0;
  for (let i = 0; i < BINS.length; i++) if ((acc += hist[i]) >= alvo) return BINS[i];
  return BINS[BINS.length - 1];
}
const perMin = (n, ms) => Math.round(n * 60000 / ms);
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function probeReport(result = 'em andamento') {
  const all = G.probe?.blocks || [];
  if (!all.length) return 'Ainda sem dados: jogue um pouco antes de copiar.';
  const ms = sum(all, 'ms'), n = sum(all, 'n');
  const installed = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
  let t = 0;
  return [
    `COROA DE PEDRA ${VERSION} · ${DIFFICULTY[G.ai.level].name}`,
    ...(G.ai.cheats && !G.spectate ? [`trapaças: ${CHEATS.filter(([k]) => G.ai.cheats?.[k]).map(([, n]) => n).join(', ') || 'nenhuma'}`] : []),
    `mapa ${MAP_SIZE}×${MAP_SIZE} ${(MAP_TYPES[G.map?.type] || MAP_TYPES.lakes).name} · ${G.map ? mapCode(G.map) : ''}`,
    `tela ${Math.round(view.w)}×${Math.round(view.h)} · densidade ${view.dpr} · ${installed ? 'app instalado' : 'no navegador'}`,
    `resultado: ${result} · medidos ${clock(ms / 1000)} · tempo de jogo ${clock(G.time)}`,
    '',
    `quadros/s: ${(n * 1000 / ms).toFixed(1)} · típico até ${pct(all, 0.5)} ms · 95% até ${pct(all, 0.95)} ms · pior ${Math.round(Math.max(...all.map(b => b.max)))} ms`,
    `travadas (>100 ms): ${perMin(sum(all, 'stalls'), ms)} por minuto`,
    `causa das travadas (por minuto): regras ${perMin(sum(all, 'byLogic'), ms)} · desenho ${perMin(sum(all, 'byDraw'), ms)} · fora do jogo ou misto ${perMin(sum(all, 'byOther'), ms)}`,
    `pior quadro por parte: regras ${Math.round(Math.max(...all.map(b => b.worstLogic || 0)))} ms · desenho ${Math.round(Math.max(...all.map(b => b.worstDraw || 0)))} ms`,
    `ms por quadro: lógica ${(sum(all, 'logic') / n).toFixed(1)} · desenho ${(sum(all, 'draw') / n).toFixed(1)} · interface ${(sum(all, 'ui') / n).toFixed(1)}`,
    `memória JS: ${performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) + ' MB' : '?'} · cache egípcio ${egyptCacheStats().frames} quadros`,
    ...(G.probe.gaps ? [`saídas do app ignoradas: ${G.probe.gaps}`] : []),
    '',
    'min | q/s | 95% | trav/min | lóg | des | unid (na tela) | préd | zoom | vel | img/s',
    ...all.map(b => {
      const from = t; t += b.ms / 1000;
      const s = b.shots || 1;
      return [`${clock(from)}`, (b.n * 1000 / b.ms).toFixed(1), pct([b], 0.95), perMin(b.stalls, b.ms), (b.logic / b.n).toFixed(1), (b.draw / b.n).toFixed(1),
        `${Math.round(b.units / s)} (${Math.round(b.seen / s)})`, Math.round(b.blds / s), (b.zoom / s).toFixed(2), `${+(b.speed / s).toFixed(1)}x`, Math.round((b.builds + b.direct) * 1000 / b.ms)].join(' | ');
    }),
  ].join('\n');
}
