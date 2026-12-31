// Campanhas, capítulos e missões. Há um capítulo só, sem tela própria.
import { M1 } from './m1.js';
import { M2 } from './m2.js';

export const CAMPANHA = {
  id: 'passo', nome: 'O Passo entre os Reinos',
  capitulos: [{ nome: 'Capítulo 1', missoes: ['m1', 'm2'] }],
  embreve: ['A Coroa de Pedra'],
};
export const MISSOES = { m1: M1, m2: M2 };
