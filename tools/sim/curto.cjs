// Simulação CURTA (roda no CI, dentro do npm test): poucas partidas, sementes fixas, 15 min de jogo.
// Não mede balanceamento (amostra pequena demais para isso: use sim:robo / sim:ias, modo longo).
// Falha só se: houver erro de página, ou a IA ficar parada (não treinar aldeões).
const { tabela } = require('./comum.cjs');
const robo = require('./robo.cjs'), ias = require('./ias.cjs');

(async () => {
  const base = { mapa: 48, semente: 1, paralelo: 3, min: 15 };
  const rodadas = [
    ['robo', { ...base, nivel: 'easy', robo: 'fraco', partidas: 2, ovr: '' }],
    ['robo', { ...base, nivel: 'normal', robo: 'medio', partidas: 2, ovr: '' }],
    ['robo', { ...base, nivel: 'hard', robo: 'bom', partidas: 2, ovr: '' }],
    ['ias', { ...base, azul: 'hard', vermelho: 'hard', partidas: 2, estiloAzul: 'balanced', estiloVermelho: 'aggressive', trapacasAzul: '{}', trapacasVermelho: '{}' }],
  ];
  const falhas = [], linhasRobo = [], linhasIas = [];
  for (const [tipo, o] of rodadas) {
    const { linha, lista } = await (tipo === 'robo' ? robo : ias).simular(o);
    (tipo === 'robo' ? linhasRobo : linhasIas).push(linha);
    for (const r of lista) {
      if (r.erros.length) falhas.push(`${tipo} semente ${r.semente}: erro de página: ${r.erros.join(' | ')}`);
      // IA parada: chegou ao fim do tempo (sem ninguém perder) com 4 aldeões ou menos.
      // No robô vale também o número antes do 1º ataque dele: aldeão morto por ataque não é IA parada.
      // No IA×IA basta um lado ter crescido (a Agressiva pode matar os aldeões do outro).
      const parado = tipo === 'robo' ? r.result === 'empate' && Math.max(r.aiVill, r.aiVillAtk ?? 0) <= 4 : r.result === 'empate' && Math.max(...r.vill) <= 4;
      if (parado) falhas.push(`${tipo} semente ${r.semente}: IA não cresceu (${JSON.stringify(tipo === 'robo' ? r.aiVill : r.vill)} aldeões aos ${o.min} min)`);
    }
  }
  console.log('\n' + tabela(linhasRobo) + '\n\n' + tabela(linhasIas));
  if (falhas.length) { console.error('\nFALHOU:\n' + falhas.join('\n')); process.exit(1); }
  console.log('\nsim curta ok');
})().catch(e => { console.error(e); process.exit(1); });
