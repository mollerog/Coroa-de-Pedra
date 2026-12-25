// =====================================================================
// ESTATÍSTICAS DA PARTIDA
// Anota, dos dois lados, exército, colheita, perdas e hora de cada era
// (G.stats, vai no save) e monta a tela de fim. Só registra: nenhuma
// regra do jogo lê estes números.
// =====================================================================
import { DEF, DIFFICULTY } from './config.js';
import { G, everyone, resourcesOf, aiTeam, aiOf } from './state.js';

const EVERY = 10;              // segundos entre uma amostra e outra
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);

// t0 = quando começou a anotar (0; ou a hora do carregamento, em save de antes das estatísticas)
// s = amostras [exército azul, colhido azul, exército vermelho, colhido vermelho] · eras[time] = [[era, hora]]
// vill[time] = hora de cada aldeão perdido · troops/wild/blds = tropas perdidas, quantas delas para animais e bandidos, prédios perdidos
export function statsOf() {
  return G.stats ||= { t0: G.time, s: [], got: [0, 0], eras: [0, 1].map(t => [[G.age ? G.age[t] : 1, G.time]]), vill: [[], []], troops: [0, 0], wild: [0, 0], blds: [0, 0] };
}
const off = () => G.over || G.showcase || G.tutorial || G.spectate || G.egypt;

// Tropa de combate (o que conta como exército): sem aldeão, Explorador, curandeiros, animais mansos e barcos de trabalho
const fights = u => u.type !== 'villager' && u.type !== 'scout' && !DEF[u.type].support;
const isTroop = u => u.type !== 'villager' && !DEF[u.type].tamed && !DEF[u.type].drop && !(DEF[u.type].boat && !DEF[u.type].ship);

function sample() {
  const army = [0, 0];
  for (const u of everyone()) if (u.team < 2 && fights(u)) army[u.team] += sum(DEF[u.type].cost);   // a bordo e abrigados contam
  const { got } = G.stats;
  return [army[0], Math.round(got[0]), army[1], Math.round(got[1])];
}

export function updateStats() {
  if (off()) return;
  const st = statsOf();
  for (const t of [0, 1]) if (G.age[t] !== st.eras[t].at(-1)[0]) st.eras[t].push([G.age[t], Math.round(G.time)]);
  if (G.time >= st.t0 + st.s.length * EVERY) st.s.push(sample());
}

export function harvested(team, n) { if (!off()) statsOf().got[team] += n; }

// Entrega o que a unidade carrega (a IA recebe o bônus/penalidade da dificuldade)
export function deliver(u, type = u.carryType) {
  const n = u.carry * (aiTeam(u.team) ? aiOf(u.team).gatherBonus : 1);
  resourcesOf(u.team)[type] += n;
  harvested(u.team, n);
}

// Perda em combate: chamada por damage() antes de kill(). Muralha e portão não contam como prédio (cada peça é uma construção)
export function noteLoss(e, source) {
  if (off() || e.team > 1) return;
  const st = statsOf();
  if (e.kind === 'b') { if (e.progress >= 1 && !e.wall && !e.gate) st.blds[e.team]++; return; }
  if (e.kind !== 'u') return;
  for (const u of [e, ...(e.type !== 'ram' && e.cargo || [])]) {   // Transporte afundado leva quem está a bordo
    if (u.type === 'villager') st.vill[u.team].push(Math.round(G.time));
    else if (isTroop(u)) { st.troops[u.team]++; if (source && source.team > 1) st.wild[u.team]++; }
  }
}

// ---------- tela de fim ----------
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const short = n => n >= 1000 ? (n / 1000).toFixed(1).replace('.', ',') + ' mil' : String(Math.round(n));
const PAW = '<svg class="ic" viewBox="0 0 32 32"><g fill="currentColor"><ellipse cx="16" cy="22" rx="7.5" ry="6"/><ellipse cx="6" cy="14.5" rx="3" ry="4"/><ellipse cx="12.3" cy="8" rx="3" ry="4.3"/><ellipse cx="19.7" cy="8" rx="3" ry="4.3"/><ellipse cx="26" cy="14.5" rx="3" ry="4"/></g></svg>';

// "O que pesou": até 3 fatos medidos, do lado de quem venceu. Diz o que aconteceu, não afirma a causa
export function endFacts(won, icon = () => '') {
  const st = statsOf(), W = won ? 0 : 1, L = 1 - W, out = [];
  const pts = [...st.s, sample()], at = i => i < st.s.length ? st.t0 + i * EVERY : G.time;
  // o maior trecho seguido com mais que o dobro do exército do outro
  let best = [0, 0], from = -1;
  for (let i = 0; i <= pts.length; i++) {
    const ok = i < pts.length && pts[i][W * 2] >= 300 && pts[i][W * 2] > 2 * pts[i][L * 2];
    if (ok && from < 0) from = i;
    if (!ok && from >= 0) { if (i - from > best[1] - best[0]) best = [from, i]; from = -1; }
  }
  if (best[1] - best[0] >= 6) {
    const end = best[1] === pts.length ? 'até o fim' : `a <b>${clock(at(best[1] - 1))}</b>`;
    out.push([icon('soldier'), `De <b>${clock(at(best[0]))}</b> ${end}, o ${won ? 'seu exército' : 'exército dele'} valeu mais que o dobro ${won ? 'do dele' : 'do seu'}.`]);
  }
  const v = st.vill.map(l => l.length), l = st.vill[L];
  if (v[L] - v[W] >= 8) {
    let w = [0, 0, 0];   // os 4 minutos com mais aldeões perdidos
    l.forEach((a, i) => { const n = l.filter((b, j) => j >= i && b <= a + 240).length; if (n > w[2]) w = [a, l[i + n - 1], n]; });
    const few = v[W] || 'nenhum';
    out.push([icon('villager'), `${won ? 'Ele' : 'Você'} perdeu <b>${v[L]} aldeões</b>; ${won ? 'você' : 'ele'}, ${few}. O pior momento foi de ${clock(w[0])} a ${clock(w[1])}: ${w[2]} aldeões.`]);
  }
  if (st.wild[0] >= 10 && st.wild[0] * 3 >= st.troops[0]) out.push([PAW, `Cuidado: <b>${st.wild[0]} das suas ${st.troops[0]} tropas perdidas</b> morreram para animais e bandidos.`]);
  // a primeira era em que quem venceu chegou bem antes (a era em que a anotação começou não tem hora certa)
  const when = (t, e) => st.eras[t].findIndex(x => x[0] >= e);
  for (let e = 2; e <= 5; e++) {
    const a = when(W, e), b = when(L, e);
    if (a < 1 || b === 0) continue;
    const ta = st.eras[W][a][1], tb = b < 0 ? null : st.eras[L][b][1];
    if (tb !== null && tb - ta <= 120) continue;
    if (tb === null && G.time - ta <= 120) continue;
    out.push([icon('keep' + e), `${won ? 'Você' : 'Ele'} chegou à <b>Era ${ROMAN[e]}</b> aos ${clock(ta)}. ${won ? 'Ele' : 'Você'} ${tb === null ? 'ficou na Era ' + ROMAN[st.eras[L].at(-1)[0]] : 'só aos ' + clock(tb)}.`]);
    break;
  }
  return out.slice(0, 3);
}

export function endStatsHtml(won, icon, extra = '') {
  const st = statsOf(), end = G.time, span = Math.max(1, end - st.t0);
  const pts = [...st.s, sample()], ts = pts.map((_, i) => i < st.s.length ? i * EVERY : span);
  const army = [0, 2].map(k => pts.map(p => p[k]));
  // colheita por minuto: média do último minuto até cada ponto
  const rate = [1, 3].map(k => pts.map((p, i) => { const a = Math.max(0, i - 6), d = ts[i] - ts[a]; return d > 0 ? Math.max(0, p[k] - pts[a][k]) / Math.max(EVERY, d) * 60 : 0; }));
  const chart = (title, sub, data) => {
    const max = Math.max(1, ...data[0], ...data[1]);
    const step = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].find(p => max / p <= 3.2) || 50000, top = Math.ceil(max / step) * step;
    const y = v => 100 - v / top * 100;
    let grid = '', labels = '';
    for (let v = 0; v <= top; v += step) {
      grid += `<line x1="0" x2="1000" y1="${y(v)}" y2="${y(v)}"${v ? '' : ' class="base"'}/>`;
      if (v) labels += `<span${v === top ? ' class="top"' : ''} style="top:${y(v)}%">${short(v)}</span>`;
    }
    const line = t => `<polyline class="t${t}" points="${data[t].map((v, i) => `${(ts[i] / span * 1000).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}"/>`;
    return `<div class="gt"><b>${title}</b> <small>${sub}</small></div>
      <div class="gp"><svg viewBox="0 0 1000 100" preserveAspectRatio="none" role="img" aria-label="${title}: você e o inimigo ao longo da partida">${grid}${line(1)}${line(0)}</svg>${labels}</div>`;
  };
  const tick = [30, 60, 120, 180, 300, 600, 900, 1200, 1800].find(p => span / p <= 6) || 3600;
  let axis = '';
  for (let t = 0; t < span - tick * 0.4; t += tick) axis += `<span style="left:${t / span * 100}%">${clock(st.t0 + t)}</span>`;
  const bar = t => `<div class="eras t${t}">${st.eras[t].map(([e, a], i, l) => `<i style="flex:${Math.max(0.001, ((l[i + 1] ? l[i + 1][1] : end) - a) / span)}">${ROMAN[e]}</i>`).join('')}</div>`;
  const facts = endFacts(won, icon);
  const who = '<span><i class="dot t0"></i>Você</span><span><i class="dot t1"></i>Inimigo</span>';
  const row = (name, a, b) => `<tr><td>${name}</td><td>${a}</td><td>${b}</td></tr>`;
  const gb = Math.round((G.ai.gatherBonus - 1) * 100);
  return `<section class="weigh"><h3>O que pesou</h3>
    ${facts.length ? facts.map(([i, t]) => `<div class="fact">${i}<span>${t}</span></div>`).join('') : '<div class="fact"><span>Nenhum lado abriu uma vantagem clara antes do fim.</span></div>'}</section>
  <section class="charts"><h3>Como foi a partida</h3><div class="legend">${who}</div>
    ${st.t0 > 1 ? `<small class="dim">Conta a partir de ${clock(st.t0)}: antes disso, a partida foi jogada numa versão sem estatísticas.</small>` : ''}
    ${chart('Exército', 'valor em recursos', army)}${chart('Economia', 'recursos colhidos por minuto', rate)}
    <div class="gt"><b>Eras</b></div>${bar(0)}${bar(1)}<div class="axis">${axis}</div></section>
  <section class="nums"><table><tr><th></th><th><i class="dot t0"></i>Você</th><th><i class="dot t1"></i>Inimigo</th></tr>
    ${row('Tropas perdidas', ...st.troops)}${row('↳ animais e bandidos', ...st.wild)}${row('Aldeões perdidos', ...st.vill.map(l => l.length))}${row('Prédios perdidos', ...st.blds)}${row('Recursos colhidos', ...st.got.map(short))}</table>
    ${gb ? `<small class="dim">No ${DIFFICULTY[G.ai.level].name}, o inimigo ganha ${Math.abs(gb)}% a ${gb > 0 ? 'mais' : 'menos'} em cada carga entregue.</small>` : ''}${extra}</section>`;
}
