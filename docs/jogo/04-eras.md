# 04 · Eras

Avança-se de era **na Base**. O custo é pago ao começar; cancelar devolve tudo. Enquanto avança, a Base não treina nem pesquisa. Cada time tem a sua era (um pode estar na III e o outro na I).

## Tabela

| Era | Nome | Custo para chegar | Tempo (s) | A Base vira | Vida da Base | Flechas da Base (dano / alcance / recarga) |
|---|---|---|---|---|---|---|
| I | Era do Acampamento | — (começo) | — | Acampamento (tenda) | 800 | não atira |
| II | Era da Vila | 500 comida | 40 | Vila | 1100 | 4 / 6 / 1,8 s |
| III | Era da Cidade | 800 comida + 300 pedra + 300 ouro | 65 | Cidade | 1400 | 5 / 6 / 1,5 s |
| IV | Era da Fortaleza (libera a Cidadela e o Campeão) | 1200 comida + 500 madeira + 500 pedra + 500 ouro | 90 | Fortaleza | 1800 | 6 / 7 / 1,3 s |
| V | Era do Castelo | 2000 comida + 800 madeira + 800 pedra + 800 ouro | 115 | Castelo | 2400 | 8 / 7 / 1,1 s |

Total da Era I à V: 4500 comida, 1300 madeira, 1600 pedra, 1600 ouro e 310 s de pesquisa (217 s com Copistas II). Custos e tempos subiram na v0.85.0 (antes: 2000 comida, 500 madeira, 600 pedra, 700 ouro, 190 s). Atenção: no Deserto 48 há só ~1750 de pedra por jogador (Lagos 48: ~2800), então as eras sozinhas pedem quase toda a pedra das jazidas; Pedreira profunda (Era IV) é a saída.

O alcance da Base é medido do centro dela e ganha +1,5 (e +1 com Seteiras), como toda construção que atira.

## O que cada era libera (pelo código)

| Era | Construções | Unidades | Pesquisas |
|---|---|---|---|
| I | Casa, Fazenda, Depósito, Paliçada | Aldeão, Explorador | — |
| II | Quartel, Campo de arqueiros, Ferraria, Torre, Torre de vigia, Portão de madeira, Portão largo de madeira, Mina, Mercado, Moinho, Aprisco, Serraria, Doca, Posto avançado | Lanceiro, Arqueiro, Escaramuçador, Barco de pesca, Galé | Ferraria nível 1; Carrinho de mão, Machado duplo, Mineração, Arado, Redes de linho |
| III | Estábulo, Capela, Biblioteca, Oficina de cantaria, Cercado, Muralha de pedra, Portão de pedra, Portão largo de pedra, Oficina de cerco | Espadachim, Besteiro, Cavaleiro, Arqueiro a cavalo, Monge, Templário, Transporte, Navio de fogo, Camelo de guerra, Carro de bois, Aríete | Ferraria nível 2; Mó de pedra, Seteiras, Muralhas de pedra, Serra de arco, Poço escorado, Treino de recrutas, Piqueiro, Arqueiro veterano, Ferraduras, Ervas medicinais, Serra de vaivém, Galerias, Copistas, Letras de câmbio, Estacada, Atalaia alta, Casco largo, Galé de guerra, Alvenaria reforçada I, Adestramento |
| IV | Balista, Poço de ouro, Pedreira profunda, Cidadela, Catedral, Casa das Feras | Lanceiro a cavalo, Catapulta, Catapulta naval, Campeão, Sacerdote, Elefante de guerra, Urso, Leão, Tigre e Pantera de guerra | Ferraria nível 3; Moinho de vento, Transporte grande, Carroça, Alabardeiro, Franco-arqueiro, Espadachim pesado, Besteiro pesado, Cavaleiro pesado, Rotação de culturas, Serra hidráulica, Veio rico, Couraça de elite, Copistas II, Sino de alarme, Velas de pano, Viveiro, Galeaça, Alvenaria reforçada II, Argamassa rápida, Fervor, Devoção, Elefante encouraçado |
| V | — | Arcabuzeiro, Bombarda, Cavaleiro real | Contrapeso, Lâminas de elite, Luneta, Pesca de arrasto, Navio-canhão, Nau de transporte, Devoção II, Elefante real, Alvenaria reforçada III |

O aviso que o jogo mostra ao subir de era (campo `unlocks`) é um resumo desta tabela.

## Visual

A Base cresce a cada era (tenda → salão de madeira → cidade com torre → fortaleza com menagem → castelo), sempre no mesmo lote 4×4. Todos os outros prédios do time também trocam de material (tabela em [02-construcoes.md](02-construcoes.md#como-o-desenho-muda-com-a-era)), e as unidades trocam de proteção.

## Até onde a IA vai

A dificuldade limita a era do Vermelho: **Fácil até a III**, **Normal até a IV**, **Difícil até a V**. Você sempre pode ir até a V.
