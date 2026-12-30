// Missão 1, "A fronteira": só dados (textos, lugares e números). As regras estão em motor.js.
import { M1_MAPA } from './m1-mapa.js';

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
};
