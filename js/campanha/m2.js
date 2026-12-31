// Missão 2, "As águas do Nilo": dados, textos e gatilhos. O jogador é o Egito; o inimigo, os mercenários do norte.
import { M2_MAPA } from './m2-mapa.js';
import { G } from '../state.js';
import { sfx } from '../audio.js';
import { prontas, meus, soldados, vencida, viuAcampamento } from './regras.js';

export const M2 = {
  id: 'm2', numero: 2, nome: 'As águas do Nilo', lugar: 'Porto de Iunet', mapa: M2_MAPA, rev: 1,
  tipo: 'nile', civ: ['egypt', 'medieval'], era: 2, eraMax: 3, precisaPorto: true,
  base: [10, 10], acampamento: [82, 82], vidaBase: 1,
  construcoes: [['dock', 26, 41], ['house', 16, 8], ['house', 16, 11], ['house', 8, 16]],
  inicio: [['villager', 14.5, 9.5], ['villager', 14.5, 10.5], ['villager', 14.5, 11.5], ['villager', 14.5, 12.5], ['villager', 14.5, 13.5], ['scout', 15.5, 14.5],
    ['soldier', 12.5, 15.5], ['soldier', 13.5, 15.5], ['soldier', 14.5, 15.5], ['archer', 12.5, 16.5], ['archer', 13.5, 16.5]],
  recursos: { food: 300, wood: 350, gold: 150, stone: 100 },
  postos: [[68, 60, { soldier: 3, archer: 2 }]],   // o armazém com a carga roubada
  premio: { gold: 250, wood: 200 },
  metas: { barcos: 3, soldados: 10 },
  dificuldade: {   // quando: segundos de cada ataque; gales: quantas Galés vão no porto
    easy:   { quando: [480, 840, 1200], incursao: [{}, { soldier: 3 }, { soldier: 4, archer: 2 }], gales: [1, 1, 1], guardas: { soldier: 4, archer: 2 } },
    normal: { quando: [420, 720, 1020], incursao: [{}, { soldier: 4, archer: 2 }, { soldier: 7, archer: 3 }], gales: [1, 2, 2], guardas: { soldier: 6, archer: 3 } },
    hard:   { quando: [330, 570, 810], incursao: [{ soldier: 3 }, { soldier: 6, archer: 3 }, { soldier: 9, archer: 5 }], gales: [2, 2, 3], guardas: { soldier: 9, archer: 5 } },
  },
  abertura: 'O porto de Iunet vive das caravanas do norte, que descem do passo até o rio. Há três noites, homens armados atravessaram a água, queimaram os barcos e levaram a carga. As espadas que deixaram para trás são de ferro do norte. O governador já fala em marchar contra o Vau do Salgueiro. Você tem pouco tempo para provar quem fez isso.',
  vitoria: 'No acampamento há ferro do norte para armar os saqueadores daqui e bronze do sul para armar os de lá. A ordem traz o mesmo selo do Vau: uma coroa de pedra. Um prisioneiro fala: "O antigo guardião do passo paga. Enquanto vocês brigam, o passo é dele."',
  derrota: 'O porto de Iunet está em cinzas. O governador marcha para o norte, contra quem não fez nada, e alguém no passo sorri.',
  falas: {
    inicio: ['Hori, escriba do porto', 'O porto ainda está de pé, comandante. Os barcos, não. Sem peixe, Iunet passa fome.'],
    pesca: ['Hori, escriba do porto', 'As redes voltaram à água. Agora junte homens: quem veio uma vez volta.'],
    incursao1: ['Ahmose, vigia', 'Velas no rio! Vêm queimar o porto. Só flecha alcança: mande os arqueiros atacarem, ou faça uma Galé.'],
    ferro: ['Hori, escriba do porto', 'Ferro do norte, outra vez. O governador já tem o que queria ouvir.'],
    carga: ['Ahmose, vigia', 'Há um armazém vigiado do outro lado. A nossa carga está lá.'],
    recuperada: ['Hori, escriba do porto', 'Lacres intactos. Ninguém rouba para guardar: foram pagos para roubar.'],
    incursao2: ['Ahmose, vigia', 'Barcos no rio e homens nas pontes. Desta vez é ao mesmo tempo.'],
    incursao3: ['Ahmose, vigia', 'Vem tudo o que eles têm. Se o porto cair, acabou.'],
    achado: ['Ahmose, vigia', 'O acampamento. Tendas do norte, mas vejo jarros daqui do sul.'],
  },
  tick(falar) {
    const F = G.mission.feito, meta = this.metas;
    if (!F.pesca && meus('fishboat') >= meta.barcos) { F.pesca = true; falar('pesca'); sfx('done'); }
    if (!F.defesa && F.pesca && G.age[0] >= 3 && soldados() >= meta.soldados) { F.defesa = true; sfx('done'); }
    if (!F.onda1 && vencida(0)) { F.onda1 = true; falar('ferro'); falar('carga'); sfx('done'); }
    if (!F.carga && !G.units.some(u => G.mission.postos[0].includes(u.id))) {
      F.carga = true; falar('recuperada'); sfx('done');
      for (const [k, v] of Object.entries(this.premio)) G.res[k] += v;
    }
    if (!F.achado && viuAcampamento()) { F.achado = true; falar('achado'); sfx('done'); }
  },
  objetivos() {
    const M = G.mission, F = M.feito, meta = this.metas, lista = [];
    if (!F.pesca) lista.push([`Religar o porto: barcos de pesca ${Math.min(meus('fishboat'), meta.barcos)}/${meta.barcos}`]);
    else if (!F.defesa && !F.onda1) lista.push([`Preparar a defesa: ${G.age[0] >= 3 ? 'Era III ✓' : 'chegar à Era III'}, soldados ${Math.min(soldados(), meta.soldados)}/${meta.soldados}`]);
    if (M.ondas.some((o, i) => o && !vencida(i))) lista.push(['Repelir o ataque']);
    lista.push(['Não perder a Base nem o Porto', false]);
    if (F.onda1 || F.achado) {
      lista.push([F.achado ? 'Tomar o acampamento da outra margem' : 'Achar o acampamento na outra margem']);
      lista.push(['Recuperar a carga roubada', !!F.carga, true]);
    }
    return lista;
  },
};
