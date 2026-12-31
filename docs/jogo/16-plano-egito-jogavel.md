# Egito jogável: plano em partes pequenas

Recomendo que o primeiro Egito jogável tenha as **mesmas regras e números do medieval**, com visual próprio e sem o que não faz sentido. Você decidiu (27/12): a 1ª versão usa os números do medieval, e depois o Egito tem de ficar diferente. Regra sua: cada civilização só tem unidades da própria cultura, e a de fantasia pode ter qualquer fantasia ligada a ela (mitologia, lenda, ficção). Ideia sua: modo Histórico (sem nada de fantasia) e modo Fantasia; a 1ª versão já é o histórico. A fantasia é uma expansão da civilização completa, ligada por cima dela; não existe sozinha. Situação em 27/12/2026, versão v0.177.0. Depois disso, as partes 1 e 2 foram programadas.

## Quatro decisões suas

| # | Pergunta | Minha recomendação |
| --- | --- | --- |
| 1 | Números do medieval na 1ª versão? | Decidido: sim, e depois muda. |
| 2 | Catapulta? | Decidido: não. No lugar, abrigo de sapadores e torre de assalto. |
| 3 | Monumentos e deuses? | Decidido: no Histórico, o Egito tem os 3 monumentos de bônus. No Fantasia, os 5 monumentos dos deuses substituem os 3. |
| 4 | Fica fora da primeira versão: água, taverna, elefante e feras, balista, monstros e deuses? | Sim. |

## O que já existe e o que falta

A arena tem um exército, não uma civilização. O maior buraco é o **aldeão egípcio**, que não existe: sem ele não há coleta, obra nem partida.

| Parte | Pronto na arena | Falta |
| --- | --- | --- |
| Tropas humanas | 11 (khopesh, medjai e 9 das 10 novas) | aldeão homem e mulher, batedor, biga de lanceiro, sumo sacerdote, abrigo de sapadores, torre de assalto |
| Criaturas | Enfaixado, Serpopardo, Naja, Escorpião | ficam para depois, como você pediu |
| Subchefes e deuses | 5 + 5 | ficam para a fase dos templos |
| Construções | 6 de cenário: 2 pirâmides, templo, casa de embalsamar, colosso, obelisco | 18 para a primeira versão, mais 8 numa segunda leva |
| Economia, IA, eras, ícones de obra e ruína | nada | tudo |

A arte das tropas foi feita para combate. Andar e golpear existem. Cortar, minerar, plantar, construir, caçar e carregar não existem para o Egito.

## Como entra no código

O jeito seguro é a civilização ser uma **camada por cima dos papéis** que já existem, e não um segundo jogo. Por dentro, o Lanceiro do Nilo continua sendo `soldier` e o quartel continua sendo `barracks`. Muda o nome, o desenho e, mais tarde, alguns números daquele lado.

Isso importa porque o código se refere a tropas e prédios pelo nome interno em muitos lugares (só a IA, em `enemy.js`, cita esses nomes cerca de 150 vezes). Criar nomes novos para tudo obrigaria a ensinar a IA, o save, as pesquisas e os bônus de novo.

| Peça | O que muda |
| --- | --- |
| Estado da partida e save | cada lado guarda sua civilização; save antigo vale como medieval |
| Tela Nova partida | escolher sua civilização e a do inimigo; no começo, escondido no menu Debug |
| Nomes, textos e ícones | passam a ser perguntados por lado |
| Desenho de unidade e construção | escolhido pela civilização do dono; o cache precisa incluí-la |
| Lista de desligados | o que o Egito não tem some dos menus, das pesquisas e das escolhas da IA |
| Eras | mesmos custos e tempos; muda o nome |

Regra de segurança: com os dois lados medievais, o jogo tem de ficar igual ao de hoje. Os testes e a trava de arte conferem isso.

## Construções

A primeira versão precisa de 18 desenhos novos e reaproveita 4. Cada construção nova não é um desenho só: tem obra, dano, ruína, ícone, cor do time e entrada no Debug construções. É a parte mais cara do projeto.

| Papel no medieval | No Egito | Quando |
| --- | --- | --- |
| Base | Casa do governador | 1ª versão, novo |
| Casa | Casa de tijolo cru | 1ª versão, novo |
| Depósito | Armazém | 1ª versão, novo |
| Fazenda | Campo irrigado | 1ª versão, novo |
| Moinho | Celeiro | 1ª versão, novo |
| Mina | Mina | 1ª versão, novo |
| Mercado | Mercado | 1ª versão, novo |
| Quartel | Quartel | 1ª versão, novo |
| Campo de arqueiros | Campo de arqueiros | 1ª versão, novo |
| Estábulo | Estábulo de bigas | 1ª versão, novo |
| Ferreiro | Forja de bronze | 1ª versão, novo |
| Torre e Torre de vigia | Torre e Vigia | 1ª versão, 2 novos |
| Paliçada, muralha e portões | Cerca de junco e Muralha | 1ª versão, 2 novos |
| Capela | Santuário | 1ª versão, novo |
| Oficina de cerco | Oficina de cerco | 1ª versão, novo |
| Cidadela | Fortaleza de fronteira | 1ª versão, novo |
| Templo | Templo em terraços | 1ª versão, pronto |
| 3 Monumentos | Obelisco, Colosso, Pirâmide | 1ª versão, prontos, redimensionar para 6x6 |
| Posto, Serraria, Poço de ouro, Pedreira profunda | equivalentes | 2ª leva |
| Biblioteca e Cantaria | Casa da Vida e Pedreiros | Casa da Vida feita (v0.220.0); Pedreiros na 2ª leva |
| Aprisco e Doca | Curral e Porto do Nilo | 2ª leva |
| Casa das Feras | Casa das Feras egípcia, com leão, leopardo (no lugar da pantera) e urso; sem tigre | feito |
| Balista, Cercado | sem equivalente | fora |

- **Taverna:** no Egito é o Acampamento de estrangeiros (v0.198.0).
- **Casa de embalsamar:** não tem papel no medieval. Fica guardada para a fase dos deuses e do Enfaixado.
- **Desenho provisório:** enquanto o egípcio não fica pronto, a construção aparece com o desenho medieval, só no Debug. Assim você testa cedo.

## Tropas, sem monstros

Das 11 tropas humanas prontas, 10 cabem direto num papel. Só o Corneteiro sobra.

| Papel no medieval | No Egito | Onde treina, era | Arte |
| --- | --- | --- | --- |
| Aldeão | Camponês e camponesa | Base, I | nova |
| Explorador | Batedor a pé | Base, I | nova |
| Guarda (escolta) | Duas adagas | Base, II | pronta |
| Lanceiro | Lanceiro do Nilo | Quartel, II | pronta |
| Espadachim | Guarda de khopesh | Quartel, III | pronta |
| Arqueiro | Arqueiro medjai | Campo, II | pronta |
| Escaramuçador | Arpoador | Campo, II | pronta |
| Cavaleiro | Biga de lanceiro | Estábulo, III | nova |
| Arqueiro a cavalo | Biga batedora | Estábulo, III | pronta |
| Monge | Sacerdote sem | Santuário, III | pronta |
| Templário | Escudeiro de Sobek | Santuário, III | pronta |
| Sacerdote | Sumo sacerdote | Templo, IV | nova |
| Campeão | Guarda sherden | Fortaleza, IV | pronta |
| Cavaleiro real | Machadeiro de Seth (a pé, contra construções) | Fortaleza, V | pronta |
| Aríete | Abrigo de sapadores (cobertura com vara) | Cerco, III | nova |
| Catapulta | Torre de assalto com arqueiros | Cerco, IV | nova |
| Besteiro, Arcabuzeiro, Lanceiro a cavalo, Bombarda | não tem | fora |  |

- **Corneteiro:** treinado no Quartel (28/12, regra de 3 por construção; o Posto também treina Batedor e Duas adagas; o Templo fica com 2, por exceção).
- **Corredor de biga** (Estábulo de bigas, Era III: +60% de dano em quem tem menos de 40% de vida) e **Escalador** (Oficina de cerco, Era III: passa por cima de muralha, paliçada e portão, a um quarto da velocidade). Desenhos aprovados em 29/12. Números sem teste de balanceamento.
- **Apoios (29/12), que não lutam:** Sacerdotisa de Sekhmet (Santuário, Era III: +6 de vida a cada 2 s em todos os feridos a até 3 casas; duas não somam), Porta-estandarte (Fortaleza, Era IV: aliados a até 3 casas apanham 15% menos; não soma com o Domínio de Sobek) e Sacerdote leitor (Templo, Era IV: inimigos a até 4 casas causam 15% menos dano). Números sem teste de balanceamento.
- **Cavalaria:** a fonte consultada descreve a força montada do Novo Império como [carros de guerra](https://www.worldhistory.org/Egyptian_Warfare/), por isso bigas no lugar de cavaleiros.
- **Era V:** perde bombarda e arcabuzeiro. Precisa ser compensada no equilíbrio, senão o Egito fica fraco no fim de jogo.

### Cerco sem catapulta

A catapulta é posterior: a [primeira costuma ser datada de 399 a.C., em Siracusa](https://en.wikipedia.org/wiki/Siege_engine). Os egípcios usavam [escadas (às vezes com rodas), machados contra portões, coberturas móveis com uma vara contra o muro e torre móvel](https://www.touregypt.net/featurestories/siegewarfare.htm).

- **Abrigo de sapadores:** ocupa o lugar do aríete e funciona igual, com soldados dentro. É o que derruba muralha de pedra.
- **Torre de assalto:** ocupa o lugar da catapulta, mas atira flechas de longe e não faz dano em área. É a única peça que foge dos números do medieval, e o Egito fica mais fraco contra tropa amontoada.
- **Escadas:** ficam de fora por ora, porque subir muralha é uma regra nova.

**Fantasia, pela sua regra:** vale tudo que for ligado à civilização, não só a mitologia: múmia, Enfaixado, faraó e até ficção científica. O Serpopardo também fica. No modo Histórico, tudo isso sai; o faraó histórico pode ficar, sem poderes.

## Eras, IA e equilíbrio

Os números da arena não servem para a partida: não têm custo, tempo nem era, e foram marcados como provisórios. Exemplo: o medjai da arena tem alcance 6, que no medieval só o Arqueiro longo da Era IV alcança.

- **Eras:** cinco, com os custos de hoje. Nomes: Aldeia do Nilo, Nomo, Cidade, Reino, Império (aprovados pelo Gabriel em 29/12; aplicados em `js/civ-texto.js`, ainda não publicados). Cada construção tem 5 versões, uma por era, como no medieval (decidido em 27/12).
- **IA medieval contra o seu Egito:** funciona desde a primeira parte jogável.
- **IA jogando de Egito:** usa os mesmos papéis. Precisa parar de pedir o que o Egito não tem e passar nos testes em todos os mapas de terra.
- **Equilíbrio:** muitas partidas simuladas Egito contra Medieval, nos dois lados do mapa. Meta: nenhum lado vencendo muito mais que o outro. Simulação não substitui o seu teste.
- **Traços próprios (depois):** no máximo 2 ou 3. Sugestões: fazendas rendem mais (cheia do Nilo), Corneteiro, bigas mais rápidas e mais frágeis que cavaleiros.

Os jogos de referência separam as civilizações por mais que o desenho. No [Age of Mythology: Retold](https://age-of-mythology-retold.progameguides.com/wiki/Egyptians), os egípcios têm depósitos separados, um Faraó que reforça construções e cinco monumentos em sequência. Se o nosso Egito parar na primeira versão, ele será o medieval com outra roupa.

## Sem buraco: tudo o que saiu precisa de substituto (27/12)

Regra sua: civilização não fica com trava. O que o Egito não tem precisa de um substituto próprio (todo desenho novo passa pela sua aprovação).

Substitutos feitos (decisões de 28/12):

| Saiu | No Egito entra | Onde difere |
|---|---|---|
| Besteiro | Arqueiro composto (e Arco reforçado) | mesmos números do Besteiro |
| Arcabuzeiro | Fundeiro de chumbo | mesmos números do Arcabuzeiro |
| Lanceiro a cavalo | Carga de bigas (pesquisa) | +14 de dano após 3 casas de corrida, recarrega em 8 s |
| Bombarda | Sapadores reais (pesquisa do Abrigo de sapadores) | 420 de vida, +40 contra construção |
| Balista | Bastião de arqueiros (3 pesquisas próprias) | dano 22, até 26 com pesquisa |
| Camelo | camelo de guerra próprio | — |
| Carro de bois | Carro de bois sem doma | 160 de vida, velocidade 1,1, 75 de madeira |
| (novo) | Carro de burro | 100 de vida, velocidade 1,5, 60 de madeira |
| Elefante | elefante de guerra próprio | — |
| Taverna | Acampamento de estrangeiros, com mercenários próprios (v0.198.0) | mesmas regras dos mercenários medievais |
| Cercado | Cercado egípcio, Eras III a V (`js/render/egypt-corral.js`) | abre mesmo sem animal, para treinar os carros |

Feras: a Casa das Feras egípcia com leopardo saiu na v0.197.0 (sem tigre). Doca: o Porto do Nilo e os barcos egípcios saíram na v0.200.0 (o navio de cerco é a Torre de arqueiros flutuante, que atira flechas). O Mapa do Nilo fica para a etapa seguinte.

**Nomes (31/12, pedido do Gabriel).** Valem para a civilização inteira, de qualquer época: só sai o que nunca existiu no Egito. Trocados no jogo: Serraria → Carpintaria, Pedreiros → Oficina dos pedreiros, Templo em terraços → Templo, Duas adagas → Adagueiro, Escudeiro de Sobek → Guardião de Sobek, Nau de guerra → Galé pesada, Nau de transporte → Barcaça grande. As tabelas deste plano mantêm os nomes antigos.

## Partes pequenas, em ordem

Cada parte termina em algo que você testa ou aprova. Desenho novo sempre passa por você antes de entrar.

### A. Base no código (desenho medieval provisório)

1. **Feita (v0.179.0).** Cada lado guarda a civilização; escolha no menu Debug. Você vê: partida igual à de hoje, marcada como Egito.
2. **Feita (v0.180.0).** Nomes e ícones por civilização. Monumentos (27/12): Obelisco = Abundância, Colosso = Guerra, Pirâmide = Saber; cada civilização tem monumentos com desenho próprio. Todo desenho novo passa pela sua aprovação (pode ser em lote). Falta: textos de ajuda e pesquisas.
3. **Feita (v0.181.0).** Desligar o que o Egito não tem: Besteiro, Arcabuzeiro, Lanceiro a cavalo, Bombarda, Balista, Taverna (mercenários), Cercado, Casa das Feras e Doca (água fora da 1ª versão). O Aprisco fica. Vários já voltaram com substituto (ver "Sem buraco").
4. **Feita (v0.183.0).** As 10 tropas prontas nos papéis, desenhadas pelas mesmas páginas de figuras do medieval (`drawTroop`). No computador sem placa de vídeo, 240 tropas: medieval 61 ms por quadro, Egito 68 ms (com o cache solto antigo, 84 ms). Falta medir no seu celular. **Primeiro teste de verdade.**

### B. Povo

5. **Feita (v0.183.0).** Camponês e camponesa (`js/render/egypt-people.js`).
6. **Feita (v0.183.0).** Camponês em todas as poses do aldeão (mesma função de desenho, `drawVillager`), com ferramentas de bronze. Cargas, carrinho e carroça são os mesmos do medieval.
7. **Feita (v0.183.0).** Batedor a pé: parado, correndo e atacando (`eg_scout` em `egypt-troops-a.js`). Anda na velocidade do Explorador (a cavalo).

Regra sua (27/12): quem mudar tem de ser refeito em todas as versões. Os níveis de pesquisa de Lanceiro, Khopesh e Medjai têm desenho próprio desde a v0.206.0, e essas pesquisas têm nomes egípcios.

### C. Cidade

8. **Feita (v0.184.0).** Casa do governador.
9. **Feita (v0.184.0).** Casa e Armazém. Ícones dos botões: feitos na v0.186.0. O talude da Alvenaria reforçada não se aplica a estas três (a Alvenaria só reforça muralha, portão de pedra, torres e Cidadela).
10. **Feita (v0.185.0).** Campo irrigado e Celeiro. O Campo não tem dano nem ruína (igual à Fazenda). Ícones dos botões: feitos na v0.186.0.
11. **Feita (v0.186.0).** Mina e Mercado (`js/render/egypt-trade.js`), com obra, dano, ruína e ícones.

### D. Exército

12. **Feita (v0.187.0).** Quartel e Campo de arqueiros (`js/render/egypt-army.js`), com obra, dano, ruína e ícones.
13. **Feita (v0.188.0).** Forja de bronze e Santuário (`js/render/egypt-craft.js`), com obra, dano, ruína e ícones.
14. **Feita (v0.190.0).** Biga de lanceiro (`js/render/egypt-chariot.js`, com a versão pesada) e Estábulo de bigas (`js/render/egypt-stable.js`), com obra, dano, ruína e ícones.

### E. Defesa e cerco

15. **Feita (v0.191.0).** Torre e Vigia (`js/render/egypt-towers.js`), com obra, dano, ruína e ícones. Sino aparece como tambor e Luneta como espelho de bronze (os nomes no jogo não mudaram).
16. **Feita (v0.192.0).** Cerca, muralha e portões, com obra, dano, ruína, ícones e Debug construções.
17. **Feita (v0.193.0).** Oficina de cerco (`js/render/egypt-siegeshop.js`), Abrigo de sapadores e Torre de assalto (`js/render/egypt-engines.js`). A torre solta uma chuva de flechas sobre a área do dano (v0.193.1); o dano continua o da Catapulta, em área. Se fica assim, decide-se no equilíbrio do Egito.

### F. Fim de jogo

18. **Feita (v0.194.0).** Templo em terraços (`js/render/egypt-temple.js`, lote 3x3, Eras IV e V), com obra, dano, ruína e ícone, e Sumo sacerdote (`js/render/egypt-troops-c.js`).
19. Fortaleza com as duas elites. **Feita** (v0.196.0).
20. **Feita (v0.195.0).** Os 3 Monumentos (Obelisco, Colosso e Pirâmide, `js/render/egypt-monuments.js`), no lote 6x6, com obra, dano, ruína e ícones.

### G. Fechar a 1ª versão

21. IA jogando de Egito.
22. Equilíbrio e nomes das eras.
23. Sair do Debug: escolha de civilização na Nova partida.

### H. Depois

24. Traços próprios do Egito.
25. 2ª leva de construções.
26. Água: porto e barcos egípcios.
27. Monumentos dos deuses (um por deus), um deus primeiro, para testar a regra.
28. Monstros, subchefes e o vínculo com o deus.
29. Porto do Nilo (no lugar da Doca) junto com o Mapa do Nilo, deserto e savana: rio, crocodilo domável, hipopótamo (agressivo) e zebra (pacífica); os dois últimos de início só para carne (28/12).

## Riscos

- **Volume de arte.** São 18 construções e 7 figuras novas antes de o Egito estar completo. Se cada uma levar várias rodadas de ajuste, esse é o gargalo, não o código.
- **Desempenho no celular.** Duas civilizações na tela significam mais imagens. Carregar a arte só da civilização em uso já está anotado nas pendências.
- **Templos dos deuses.** Um deus da arena tem de 950 a 1.500 de vida, contra 220 do Campeão. Ele vai precisar de custo, limite de um e regra para morrer, antes de entrar numa partida.
- **Tutorial** continua só medieval.
- **Não conferido:** se a biga com lança como tropa de choque é correta; na história a biga era sobretudo plataforma de arqueiro.

## Fontes

Abertas em 27/12/2026: [World History Encyclopedia, guerra no Egito](https://www.worldhistory.org/Egyptian_Warfare/) e [wiki do Age of Mythology: Retold, egípcios](https://age-of-mythology-retold.progameguides.com/wiki/Egyptians). Os dados do jogo vêm do código (`config.js`, `egito.js`, `docs/arte/civ/egito.md`).
