# 04 · Eras

Avança-se de era **na Base**. O custo é pago ao começar; cancelar devolve tudo. Enquanto avança, a Base não treina nem pesquisa. Cada time tem a sua era (um pode estar na III e o outro na I).

## Tabela

| Era | Nome | Custo para chegar | Tempo (s) | A Base vira | Vida da Base | Flechas da Base (dano / alcance / recarga) |
|---|---|---|---|---|---|---|
| I | Era do Acampamento | — (começo) | — | Acampamento (tenda) | 800 | não atira |
| II | Era da Vila | 200 comida | 25 | Vila | 1100 | 4 / 6 / 1,8 s |
| III | Era da Cidade | 400 comida + 100 pedra + 100 ouro | 40 | Cidade | 1400 | 5 / 6 / 1,5 s |
| IV | Era da Fortaleza (libera a Cidadela e o Campeão) | 600 comida + 200 madeira + 200 pedra + 200 ouro | 55 | Fortaleza | 1800 | 6 / 7 / 1,3 s |
| V | Era do Castelo | 800 comida + 300 madeira + 300 pedra + 400 ouro | 70 | Castelo | 2400 | 8 / 7 / 1,1 s |

Total da Era I à V: 2000 comida, 500 madeira, 600 pedra, 700 ouro e 190 s de pesquisa.

O alcance da Base é medido do centro dela e ganha +1,5 (e +1 com Seteiras), como toda construção que atira.

## O que cada era libera (pelo código)

| Era | Construções | Unidades | Pesquisas |
|---|---|---|---|
| I | Casa, Fazenda, Depósito, Paliçada | Aldeão, Explorador | — |
| II | Quartel, Campo de arqueiros, Ferreiro, Torre, Torre de vigia, Portão de madeira, Portão largo de madeira, Mina, Mercado, Moinho, Serraria, Doca, Posto avançado | Lanceiro, Arqueiro, Barco de pesca | Ferreiro nível 1; Carrinho de mão, Machado duplo, Mineração, Arado, Redes de linho |
| III | Estábulo, Capela, Biblioteca, Oficina de cantaria, Muralha de pedra, Portão de pedra, Portão largo de pedra | Espadachim, Besteiro, Cavaleiro, Arqueiro a cavalo, Curandeiro | Ferreiro nível 2; Mó de pedra, Seteiras, Muralhas de pedra, Serra de arco, Poço escorado, Treino de recrutas, Lança longa, Ferraduras, Ervas medicinais, Serra de vaivém, Galerias, Copistas, Letras de câmbio, Estacada, Atalaia alta, Casco largo, Alvenaria reforçada I |
| IV | Oficina de cerco, Balista, Poço de ouro, Pedreira profunda, Cidadela | Lanceiro a cavalo, Catapulta, Campeão | Ferreiro nível 3; Moinho de vento, Carroça, Arco longo, Rotação de culturas, Barda, Serra hidráulica, Veio rico, Couraça de elite, Copistas II, Sino de alarme, Velas de pano, Viveiro, Alvenaria reforçada II, Argamassa rápida |
| V | — | Arcabuzeiro, Bombarda, Cavaleiro real | Contrapeso, Lâminas de elite, Luneta, Pesca de arrasto, Alvenaria reforçada III |

O aviso que o jogo mostra ao subir de era (campo `unlocks`) é um resumo desta tabela.

## Visual

A Base cresce a cada era (tenda → salão de madeira → cidade com torre → fortaleza com menagem → castelo), sempre no mesmo lote 4×4. Todos os outros prédios do time também trocam de material (tabela em [02-construcoes.md](02-construcoes.md#como-o-desenho-muda-com-a-era)), e as unidades trocam de proteção.

## Até onde a IA vai

A dificuldade limita a era do Vermelho: **Fácil até a III**, **Normal até a IV**, **Difícil até a V**. Você sempre pode ir até a V.
