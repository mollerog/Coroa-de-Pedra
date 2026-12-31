// Missão 1, "A fronteira": só dados (textos, lugares e números). As regras estão em motor.js.
import { M1_MAPA } from './m1-mapa.js';
import { G } from '../state.js';
import { sfx } from '../audio.js';
import { prontas, meus, soldados, vencida, viuAcampamento } from './regras.js';

export const M1 = {
  id: 'm1', numero: 1, nome: 'A fronteira', lugar: 'Vau do Salgueiro', mapa: M1_MAPA, rev: 1,
  eraMax: 2,
  base: [7, 7], acampamento: [36, 36], aldeia: [8, 28],
  vidaBase: 0.6,   // a vila começa danificada
  inicio: [['villager', 11.5, 8.5], ['villager', 11.5, 9.5], ['villager', 11.5, 10.5], ['scout', 12.5, 12.5]],
  metas: { casas: 2, aldeoes: 6, soldados: 4 },
  dificuldade: {   // quando: segundos de jogo de cada incursão
    easy:   { quando: [600, 1080], incursao: [{ soldier: 2 }, { soldier: 3 }], guardas: { soldier: 3 } },
    normal: { quando: [540, 960], incursao: [{ soldier: 3 }, { soldier: 4, archer: 2 }], guardas: { soldier: 3, archer: 2 } },
    hard:   { quando: [420, 720], incursao: [{ soldier: 4, archer: 1 }, { soldier: 6, archer: 3 }], guardas: { soldier: 5, archer: 3 } },
  },
  abertura: 'Há uma geração, caravanas do sul cruzam o passo e param no Vau do Salgueiro. A vila vive delas. Ontem à noite, homens sem bandeira queimaram os celeiros e levaram o que puderam. O antigo senhor fugiu. A vila agora é sua.',
  vitoria: 'No baú do chefe há ouro cunhado e uma ordem de pagamento sem nome, só um selo: uma coroa de pedra. Alguém os contratou. No mesmo baú, um bilhete diz que o próximo alvo fica no sul, à beira do grande rio.',
  derrota: 'A Base caiu e o Vau do Salgueiro ficou vazio. As caravanas não vão mais parar aqui.',
  falas: {
    inicio: ['Marta, intendente', 'Sobraram três pares de braços e um cavalo. Comece pelas casas, que o povo está voltando.'],
    reerguida: ['Marta, intendente', 'Eles sabem que ainda há o que levar. Precisamos de um quartel antes que voltem.'],
    incursao1: ['Bento, batedor', 'Fumaça no rio. Vêm para cá, e não vêm conversar.'],
    flechas: ['Marta, intendente', 'Veja estas flechas. Ponta de bronze. É o que o sul vende... ou o que o sul usa.'],
    ninho: ['Bento, batedor', 'Saíram do outro lado do rio. Me dê tempo e eu acho o ninho.'],
    alianca: ['Ancião da mata', 'Também perdemos gente. Os nossos vão com os seus.'],
    incursao2: ['Bento, batedor', 'São mais desta vez. E marcham em ordem, como soldados.'],
    achado: ['Bento, batedor', 'Tendas em fileira, sentinelas em turnos. Saqueador não monta acampamento assim.'],
  },
  // gatilhos da missão (a cada meio segundo, depois das incursões)
  tick(falar) {
    const F = G.mission.feito, meta = this.metas;
    if (!F.vila && prontas('house') >= meta.casas && meus('villager') >= meta.aldeoes) { F.vila = true; falar('reerguida'); sfx('done'); }
    if (!F.defesa && F.vila && G.age[0] >= 2 && soldados() >= meta.soldados) { F.defesa = true; sfx('done'); }
    if (!F.onda1 && vencida(0)) { F.onda1 = true; falar('flechas'); falar('ninho'); sfx('done'); }
    if (!F.achado && viuAcampamento()) { F.achado = true; falar('achado'); sfx('done'); }
    if (!F.aliado && G.villages[0]?.owner === 0) { F.aliado = true; falar('alianca'); }
  },
  // objetivos à mostra: [texto, feito, secundário]
  objetivos() {
    const M = G.mission, F = M.feito, meta = this.metas, lista = [];
    if (!F.vila) lista.push([`Reerguer a vila: casas ${Math.min(prontas('house'), meta.casas)}/${meta.casas}, aldeões ${Math.min(meus('villager'), meta.aldeoes)}/${meta.aldeoes}`]);
    else if (!F.defesa && !F.onda1) lista.push([`Preparar a defesa: ${G.age[0] >= 2 ? 'Era II ✓' : 'chegar à Era II'}, soldados ${Math.min(soldados(), meta.soldados)}/${meta.soldados}`]);
    for (let i = 0; i < 2; i++) if (M.ondas[i] && !vencida(i)) { lista.push(['Sobreviver à incursão']); break; }
    if (F.onda1 || F.achado) {
      lista.push([F.achado ? 'Destruir o acampamento dos saqueadores' : 'Achar o acampamento dos saqueadores']);
      lista.push(['Aliar-se à aldeia da mata', !!F.aliado, true]);
    }
    return lista;
  },
};
