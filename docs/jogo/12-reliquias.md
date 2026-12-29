# Relíquias

Baús guardados pelo mapa. Alguns têm uma **relíquia**, que dá um bônus ao dono enquanto estiver numa Capela; outros só têm ouro ou comida. De fora são iguais: só se descobre o conteúdo depois de vencer os guardiões e abrir o baú. Números em `RELICS` e `OUTLAWS` (`js/config.js`); regras em `js/reliquias.js`, `js/rendicao.js`, `js/escolta.js` e `js/ia-reliquias.js` (IA).

Ligadas pela caixa **Relíquias** em Nova partida (vem marcada). Não há relíquias no Tutorial.

## Onde ficam

- Lugares sorteados com a semente do mapa. No Justo, espelhados: cada lado tem os mesmos baús à mesma distância, com guardiões iguais. No Livre, cada lado tem a mesma quantidade em lugares próprios, os comuns a uma caminhada parecida da Base, com guardiões diferentes. O conteúdo e os guardiões são sorteados a cada partida.
- Quantidade (a segunda dupla de baús comuns do mapa pequeno só entra se não fechar as passagens):

| Mapa | Baús comuns | Baús raros | Relíquias |
|---|---|---|---|
| Pequeno | 2 a 4 | 2 | 3 |
| Médio | 4 | 4 | 5 |
| Grande | 6 | 4 | 7 |
| Ilhas | 2 (um por ilha de Base) | 0 | 2 |

- Mapa apertado pode ficar com menos.
- Baús e aldeias ficam a pelo menos 25% da distância entre as Bases, das duas, e a área bloqueada em volta deixa no mínimo 8 casas livres até cada Base (`SITES` em `js/config.js`). No Livre, a caminhada (baús comuns) ou a distância (aldeias) difere no máximo 25% entre os lados. O par que não couber fica de fora, o que acontece mais no mapa pequeno.
- Ninguém constrói a menos de 6 casas de um baú **ainda cheio**: vencer os guardiões não basta, a relíquia (ou o ouro) precisa sair.
- **Desmontar:** com o baú vazio, quem recolheu a relíquia (baú sem relíquia: quem abriu) seleciona o acampamento e toca em Desmontar (2 toques ou Delete 2×). Libera o espaço e não devolve nada. Com rendidos esperando decisão, o botão fica travado. A IA não desmonta.
- Cada lugar tem um de 2 modelos de cenário, sorteado, sem ligação com o guardião.

## Guardiões

| Baú | Quem guarda |
|---|---|
| Comum | animais de um tipo: 6 lobos, 5 javalis, 2 ursos ou 3 leões, tigres ou panteras |
| Raro | bandidos, sempre 2 tipos diferentes sorteados, cada um com o número da tabela abaixo (6 a 10 ao todo) |

| Bandido | Quantos | Vida | Dano | Alcance | Recarga (s) |
|---|---|---|---|---|---|
| Salteador | 5 | 75 | 8 | 1 | 1,2 |
| Gatuno | 5 | 50 | 7 | 1 | 0,9 |
| Mateiro | 4 | 45 | 7 | 5 | 1,7 |
| Brutamontes | 3 | 160 | 15 | 1 | 1,8 |
| Desertor | 4 | 95 | 9 | 1 | 1,2 |
| Mascarado | 3 | 50 | 12 | 5 | 2,4 |

- Atacam quem chega a 5 casas do baú, perseguem até 11 e voltam, recuperando vida (5% por segundo). Não ligam para Explorador, animal domesticado nem aldeão (só se o aldeão atacar primeiro). Preferem tropa a Monge.
- Tropa parada só reage a guardião que saiu do acampamento ou que está a 4 casas dela.
- Não podem ser domados nem convertidos, e construção não atira neles.
- Força aconselhada, mostrada no painel do baú: 5 soldados no comum, 11 no raro.

## Rendição

- Metade dos bandos de bandidos é do tipo que se rende. Só se descobre na hora. No terreno Justo os dois acampamentos do par dão no mesmo; no Livre cada um sorteia o seu. Animais nunca se rendem.
- Acontece com cerca de 1/3 do bando vivo (2 ou 3) e pelo menos 2 soldados de um time para cada um deles, a até 8 casas. O baú já pode ser aberto.
- Uma bandeira branca marca cada rendido. Toque nele (ou no baú) para decidir: **Recrutar** (40 de ouro cada, Brutamontes 120), **Só este** ou **Mandar embora** (de graça). Em 90 s sem decisão, vão embora.
- Recrutado ocupa 1 de população, fica com a vida que tinha e os números da tabela, andando na velocidade de corrida dele. Não recebe Forja, Flechas nem Cota e não pode ser treinado. Uma peça da roupa passa para a cor do time.
- A IA recruta os que cabem no ouro e na população dela e manda o resto embora.

## Abrir e levar

- Com os guardiões mortos, um **Monge** ou qualquer soldado abre o baú em 3 s.
- Sem relíquia, 60% das vezes: **300** (comum) ou **800** (raro) de ouro ou comida, direto no estoque.
- Nas outras 40%, o **segredo de um ferreiro**: o próximo nível de Forja, Flechas de ferro ou Cota de malha que a sua era permite, na hora, para sempre e mesmo sem Ferreiro. Se o nível custa menos que os 300 ou 800, a diferença vem em ouro. O baú comum só vai até o nível 2. Pesquisa que já está em andamento ou na fila não é sorteada; sem nenhum nível para dar, vem ouro ou comida.
- Com relíquia: só o Monge carrega, a 80% da velocidade. Se ele morrer, a relíquia cai no chão e qualquer lado pode pegar.
- Cada **Capela** guarda **2**. O pedestal do lado de fora só aparece com a relíquia nele. Se a Capela cair, as relíquias dela ficam no chão.

## Escolta

- No Monge, o botão **Coletar relíquia** chama os Templários livres (até 12). Você move só o Monge; eles o seguem e lutam por ele.
- O Monge espera até 15 s por quem ainda está chegando, para a 7,5 casas do baú até a escolta vencer, e anda no ritmo dela.
- Com um Templário colado (2,5 casas), o Monge leva metade do dano.
- O caminho dá a volta nos outros baús guardados que você conhece. Se não houver volta, a escolta luta se tiver pelo menos 80% da força aconselhada; senão o Monge para e avisa.

## Bônus

| Relíquia | Baú | Bônus |
|---|---|---|
| Espiga dourada | comum | comida 8% mais rápido |
| Machado antigo | comum | madeira 8% mais rápido |
| Cálice | comum | Monge e Capela curam 25% mais |
| Mapa antigo | comum | visão 10% maior |
| Martelo do mestre | comum | obra e conserto 15% mais rápidos |
| Espada | raro | tropas causam 5% mais dano |
| Escudo | raro | prédios sofrem 10% menos dano |
| Coroa | raro | pesquisas 10% mais rápidas |
| Estandarte | raro | treino 10% mais rápido |
| Balança | raro | ouro e pedra 8% mais rápido |

## A IA

Só usa o que viu e não sabe o que tem no baú fechado. Começa na Era III, com Capela e Monge prontos, e só com tropa suficiente em casa (`relics` em `DIFFICULTY`).

| Dificuldade | O que busca |
|---|---|
| Fácil | nada |
| Normal | baús comuns do lado dela; 1 Capela |
| Difícil e Debug mestre | todos; até 3 Templários acompanham o Monge; até 3 Capelas; nos ataques, prefere Capela sua que ela viu com relíquia |
| Debug e Debug Infinity | nada (não sai da base) |

- Manda soldados com cerca de 1,3 vez a força sugerida, vence os guardiões, abre o baú e só então o Monge sai de casa.
- Perdendo, recua, espera 180 s e volta com mais gente. Se a Base é atacada antes da luta, a tropa volta para defender.
- Também aproveita baú já aberto e relíquia caída que viu, se não houver tropa ou torre sua por perto.
