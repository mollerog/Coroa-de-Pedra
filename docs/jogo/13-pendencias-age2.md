# 13 · O que o Age of Empires 2 tem e o nosso não

Lista de consulta, conferida no código da **v0.123.0** em 24/12/2026, com as decisões do Gabriel de 23 e 24/12. O jogo não pretende ser uma cópia do Age of Empires 2.

Cada dado diz a versão: **(1999)** é o manual original de *The Age of Kings*; **(DE)** é a *Definitive Edition*. Quando algo entrar no jogo, mova a linha para "Já entrou", com a versão. O que também falta em relação ao Age 1 está marcado com **[Age 1]** e detalhado em [11-pendencias-age1.md](11-pendencias-age1.md).

## Em andamento

Ainda **não está no jogo publicado**.

| O que | Situação em 24/12/2026 |
|---|---|
| Aldeão que foge quando atacado | Pronto, aguarda publicação |
| Aríete com 4 soldados dentro; pedra que resiste a soldado comum | Programado, aguarda publicação |
| IA com torres e muralhas na partida normal | Fases seguintes do plano do aríete |
| Escaramuçador e mudança de custo de tropas | Sendo programado; a cavalaria leve ficou de fora |
| Navio de fogo e navio de demolição | Proposta entregue, aguarda a escolha do Gabriel |

## Para o futuro

| O que falta | Como é no Age of Empires 2 | No nosso hoje |
|---|---|---|
| Desafios curtos com medalha | Art of War: missões curtas com medalha (DE) [3] | Só o tutorial |
| Povos diferentes **[Age 1]** | 56 civilizações, com bônus e unidades próprias (DE) [2] | Azul e Vermelho são iguais |
| Mais jogadores, aliados e tributo **[Age 1]** | Até 8; tributo com taxa de 30% (1999) [1] | Você contra 1 IA |
| Comércio com outros jogadores **[Age 1]** | Carroça e barco vão ao Mercado ou à Doca de outro jogador e voltam com ouro (1999) [1] | Só o câmbio do Mercado; depende de haver mais jogadores |
| Campanha longa e editor **[Age 1]** | 4 campanhas e editor de cenários (1999) [1] | Só partida avulsa e tutorial |
| Gravar a partida | Opção antes de começar (1999) [1] | Não existe |

## Só se o teste em partida mostrar necessidade

- **Dois tipos de armadura** (corpo a corpo e tiro): se tropas morrerem fácil demais para flecha ou se os arqueiros resolverem tudo sozinhos. Nesse caso, versão pequena: 2 ou 3 tropas com "resiste a flecha" no painel, sem pesquisa nova.

## Descartado

Não propor de novo.

- **Outras vitórias:** relíquias, Maravilha (virou os 3 Monumentos), tempo, pontos e rei para proteger (Regicídio).
- **Fila de ordens** (Shift + clique) e **patrulha**: no lugar da patrulha entrou a escolta do Guarda.
- **Vários Centros da Cidade [Age 1]:** o Posto avançado já faz esse papel.
- **2 prédios para avançar de era [Age 1]** e **armadura por classe de tropa [Age 1]**.
- **Trabuco** e **flecha que pode errar**.

## Já entrou

| O que | Versão | Como ficou no nosso |
|---|---|---|
| Tropas que evoluem | v0.100.0 | Por pesquisa, no prédio que treina |
| Elefante de guerra | v0.103.0 | Treinado com elefante domesticado |
| Ovelhas | v0.106.0 | Aprisco, onde rendem comida e procriam |
| Relíquias | v0.117.0 | Bônus próprio, guardiões, Templário e a IA disputando ([12-reliquias.md](12-reliquias.md)) |
| Alcance mínimo do cerco | v0.118.0 | Catapulta e Bombarda: 3 casas contra tropa e animal |
| Guarnição e sino | v0.119.0 | Botão Recuar; abrigo na Base, no Posto avançado, na Cidadela, na Torre e na Balista |
| Castelo que atira | v0.119.0 | A Cidadela atira, e mais com gente dentro; não dá população |
| Estatísticas no fim | v0.120.0 | O que pesou, gráficos, eras e perdas |
| Guardar e seguir | v0.121.0 | Guarda, com os botões Escolta e Liberar |
| Mapa de mata fechada (Black Forest) | v0.122.0 | Floresta densa; clareiras escondidas com ouro na v0.123.0 |

O que já tínhamos em comum (posturas, formações, bônus de altura, conversão, mercado, portões, névoa) não está aqui.

## Nomes e números iguais demais

Não é falta, é o contrário: ponto para rever se quisermos mais identidade. Os números do Age 2 são da DE [2].

| No nosso | No Age 2 | O que coincide |
|---|---|---|
| Machado duplo | Double-Bit Axe | nome, 100 comida + 50 madeira e 25 s |
| Serra de arco | Bow Saw | nome e 150 comida + 100 madeira |
| Mineração | Gold Mining | 100 comida + 75 madeira |
| Flechas de ferro, nível 1 | Fletching | 100 comida + 50 ouro |
| Avanço para a Era II | Avanço para a Idade Feudal | 500 comida |
| Aldeão | Villager | 50 comida e 25 de vida |
| Mercado, Fazenda, Moinho | Market, Farm, Mill | 175, 60 e 100 de madeira |
| Carrinho de mão, Seteiras, Ervas medicinais, Fervor, Devoção, Rotação de culturas | Wheelbarrow, Arrowslits, Herbal Medicine, Fervor, Devotion, Crop Rotation | só o nome |
| Agressiva, Defensiva, Manter, Sem ataque | Aggressive, Defensive, Stand Ground, No Attack (1999) [1] | as quatro posturas |

## Fontes

1. [Manual oficial de The Age of Kings, 1999](https://archive.org/download/age-of-empires-gold-edition_202006/AgeOfEmpires_GoldEdition.ISO/Manual%2FManual_AOE2.pdf)
2. [Dados da Definitive Edition usados pelo aoe2techtree](https://github.com/SiegeEngineers/aoe2techtree/blob/master/data/data.json), projeto de fãs, lidos em 23/12/2026. Mudam a cada atualização do jogo: confira antes de copiar um número.
3. [Art of War, site oficial](https://www.ageofempires.com/news/art-of-war-plus-plus/)
