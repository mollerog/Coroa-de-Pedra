// IA contra IA, sem tela (antes: debug-ias/sim-ias.cjs nos arquivos do projeto).
// Uso: npm run sim:ias -- --azul hard --vermelho hard --partidas 6 --min 30 --mapa 48
//      [--semente 1] [--paralelo 3] [--estiloAzul balanced|aggressive] [--estiloVermelho ...]
//      [--trapacasAzul '{"infinite":true}'] [--trapacasVermelho '{}']
//      [--civAzul medieval|egypt] [--civVermelho ...]  (mostra também o que cada lado treinou e pesquisou)
//      [--sacerdoteAzul 0] [--sacerdoteVermelho 1]  (Sacerdotes da IA; mesma regra das elites abaixo)
//      [--eliteAzul 0] [--eliteVermelho 2]  (elites por tipo da IA; só vale se os dois lados têm níveis diferentes, ex.: hard × master)
const { args, rodar, tabela, versao } = require('./comum.cjs');

async function simular(o) {
  const lados = [{ level: o.azul, cheats: JSON.parse(o.trapacasAzul), style: o.estiloAzul }, { level: o.vermelho, cheats: JSON.parse(o.trapacasVermelho), style: o.estiloVermelho }];
  const { lista, segundos } = await rodar(o, page => page.evaluate(async ([sides, MIN, ELITE, PADRE, CIV]) => {
    const S = await import('/js/state.js'), B = await import('/js/buildings.js'), C = await import('/js/config.js');
    sides.forEach((sd, i) => { if (ELITE[i] !== '') C.DIFFICULTY[sd.level].elite = +ELITE[i]; if (PADRE[i] !== '') C.DIFFICULTY[sd.level].priests = +PADRE[i]; });
    S.prefs.spect = { sides, fog: 'none' };
    S.prefs.civ = CIV;
    const g = window.game; g.startGame('spectate'); g.app.running = false;
    const G = () => S.G, log = { novas: [{}, {}], techs: [[], []], attacks: [0, 0], trace: [], convertidas: [0, 0], sacerdotes: [0, 0] }, dono = new Map();
    let was = [0, 0], tick = 0;
    while (G().time < MIN * 60 && !G().over) {
      g.updateGame(0.1);
      if (++tick % 10) continue;
      for (const u of G().units) {   // quem trocou de time, e quantos Sacerdotes cada lado treinou
        if (!dono.has(u.id)) log.novas[u.team][u.type] = (log.novas[u.team][u.type] || 0) + 1;
        if (!dono.has(u.id) && u.type === 'priest') log.sacerdotes[u.team]++;
        if (dono.has(u.id) && dono.get(u.id) !== u.team) log.convertidas[u.team]++;
        dono.set(u.id, u.team);
      }
      for (const t of [0, 1]) { const n = G().units.some(u => u.team === t && u.raider && !u.dead) ? 1 : 0; if (n && !was[t]) log.attacks[t]++; was[t] = n; }
      if (tick % 3000 === 0) log.trace.push([Math.round(G().time / 60), ...[0, 1].map(t => `${B.ageOf(t)}/${G().units.filter(u => u.team === t && u.type === 'villager').length}v/${G().units.filter(u => u.team === t && u.type !== 'villager').length}a`)]);
    }
    const keep = G().buildings.some(b => b.team === 0 && b.type === 'keep'), camp = G().buildings.some(b => b.team === 1 && b.type === 'camp');
    log.result = !camp ? 'Azul' : !keep ? 'Vermelho' : 'empate'; log.end = Math.round(G().time);
    log.ages = [B.ageOf(0), B.ageOf(1)];
    log.techs = [0, 1].map(t => Object.keys(C.CITY_TECHS).filter(k => S.cityOn(t, k)));
    log.elites = [0, 1].map(t => G().units.filter(u => u.team === t && C.UNITS[u.type].elite).length);
    log.cidadelas = [0, 1].map(t => G().buildings.filter(b => b.team === t && b.type === 'citadel').length);
    log.vill = [0, 1].map(t => G().units.filter(u => u.team === t && u.type === 'villager').length);
    return log;
  }, [lados, +o.min, [o.eliteAzul, o.eliteVermelho], [o.sacerdoteAzul, o.sacerdoteVermelho], [o.civAzul, o.civVermelho]]));
  const conta = k => lista.filter(r => r.result === k).length;
  return { lista, segundos, linha: {
    versao: versao(), azul: `${o.azul}/${o.estiloAzul}`, vermelho: `${o.vermelho}/${o.estiloVermelho}`, mapa: o.mapa, min: o.min, partidas: lista.length,
    'vitórias Azul': conta('Azul'), 'vitórias Vermelho': conta('Vermelho'), empates: conta('empate'),
    'tempo médio (min)': (lista.reduce((s, r) => s + r.end, 0) / lista.length / 60).toFixed(1),
    erros: lista.reduce((s, r) => s + r.erros.length, 0),
  } };
}

if (require.main === module) (async () => {
  const o = args({ azul: 'hard', vermelho: 'hard', partidas: 2, min: 40, mapa: 48, semente: 1, paralelo: 2,
    estiloAzul: 'balanced', estiloVermelho: 'balanced', trapacasAzul: '{}', trapacasVermelho: '{}', eliteAzul: '', eliteVermelho: '', sacerdoteAzul: '', sacerdoteVermelho: '', civAzul: 'medieval', civVermelho: 'medieval', tipo: '', terreno: 'justo' });
  const { linha, segundos, lista } = await simular(o);
  for (const [i, lado] of [[0, `Azul (${o.civAzul})`], [1, `Vermelho (${o.civVermelho})`]]) {
    const soma = {}, tec = {};
    for (const r of lista) { for (const [k, v] of Object.entries(r.novas[i])) soma[k] = (soma[k] || 0) + v; for (const k of r.techs[i]) tec[k] = (tec[k] || 0) + 1; }
    console.log(`\n${lado}\n  unidades: ${JSON.stringify(soma)}\n  pesquisas (em quantas partidas): ${JSON.stringify(tec)}`);
  }
  console.log('\n' + tabela([linha]) + `\n(${segundos} s)`);
})().catch(e => { console.error(e); process.exit(1); });

module.exports = { simular };
