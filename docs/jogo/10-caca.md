# Caça (v0.104.0, fases 1 a 4 e o elefante: dezessete bichos)

Código: `js/fauna.js` (comportamento), `js/render/fauna-art.js` (desenho), `ANIMALS`, `WILDLIFE` (bichos por tipo de mapa) e `FAUNA` em `js/config.js`. Teste: `tests/browser/caca.spec.mjs`. Plano completo: `caca/plano-caca.md` nos arquivos do projeto.

## O que é

Animais do mapa que o aldeão caça para pegar comida. Ficam numa lista própria (`G.fauna`, `kind: 'a'`, time 2): **não são um time**, então a tropa em Defensiva não ataca coelho nem veado sozinha e não aparece "Você está sendo atacado!" por causa de bicho. Nascem depois do mapa (`initFauna`, igual à pesca): o código de mapa e a semente não mudam. Não há caça no Tutorial, no Debug IAs nem no Debug vitrine (só o desenho).

## Os bichos da fase 1

| | Veado | Javali | Lobo |
|---|---|---|---|
| Categoria | Pacífico: só foge | Reativo: parado, revida | Agressivo: ataca primeiro |
| Vida | 28 | 50 | 40 |
| Ataque (a cada) | 0 | 6 (1,4 s) | 5 (1,0 s) |
| Velocidade andando / correndo | 0,9 / 2,4 | 0,8 / 1,9 | 1,0 / 2,1 |
| Carne | 100 | 150 | 60 |
| Grupo | 2–3 | 1 | 3–5 (matilha; 2–3 no mapa de 48) |
| Aldeões sugeridos | 1 | 3 | 4 |
| Raio de ataque primeiro | | | 6 casas |

Para comparar: o aldeão tem 25 de vida, anda a 1,6 e bate 3 a cada 1,2 s. Medido no simulador de teste (6 repetições): 1 aldeão mata 1 veado em ~30 s; 3 aldeões em ~19 s; 1 aldeão contra javali morre sempre; 2 matam em 5 de 6, quase sempre perdendo 1; 3 perdem 1 em 1 de 6; 4 não perdem ninguém; 3 aldeões matam 1 lobo sem perdas, 1 morre.

## Os bichos da fase 2

| | Coelho | Gazela | Alce | Camelo selvagem |
|---|---|---|---|---|
| Categoria | Pacífico | Pacífico, foge em manada | Reativo | Reativo |
| Vida | 5 | 20 | 90 | 80 |
| Ataque (a cada) | 0 | 0 | 9 (1,6 s) | 7 (1,6 s) |
| Velocidade andando / correndo | 0,9 / 2,6 | 1,0 / 3,0 | 0,8 / 1,8 | 0,8 / 1,6 |
| Carne | 20 | 80 | 220 | 200 |
| Grupo | 2–3 | 4–6 (3–4 no mapa de 48) | 1 | 2–3 (1–2 no mapa de 48) |
| Aldeões sugeridos | 1 | 1 | 5 | 5 |

Medido (8 repetições): 1 aldeão pega coelho em ~15 s e gazela em ~26 s; 2 Arqueiros matam uma gazela em 2 s. Alce: 3 aldeões morrem todos, 4 vencem perdendo 1, 2 Lanceiros vencem sem perda. Camelo sozinho: 3 vencem perdendo 1 ou 2, 4 quase sem perda. Dois camelos juntos: 4 aldeões vencem 5 de 8 e perdem 3, 5 vencem perdendo 1.

## Os bichos da fase 3

| | Búfalo | Urso | Leão | Tigre / Pantera | Javali jovem | Elefante |
|---|---|---|---|---|---|---|
| Categoria | Reativo, manada | Reativo | Agressivo | Agressivo, de tocaia | Pacífico, com mãe | Reativo, manada |
| Vida | 120 | 160 | 110 | 90 | 18 | 300 |
| Ataque (a cada) | 10 (1,8 s) | 14 (1,5 s) | 12 (1,2 s) | 13 (1,0 s) | 0 | 18 (2,0 s) |
| Velocidade andando / correndo | 0,7 / 1,7 | 0,8 / 1,8 | 0,9 / 2,4 | 0,8 / 2,6 | 0,9 / 1,9 | 0,6 / 1,5 |
| Carne | 160 | 250 | 200 | 180 | 70 | 300 |
| Grupo | 5–8 (3–4 no mapa de 48) | 1 | 1–2 (1 no mapa de 48) | 1 | 2–3 (2 no 48) mais a mãe | 2 (3 no mapa de 192) |
| Sugestão | tropa de 10 | 7 aldeões ou tropa | 7 aldeões ou tropa | 7 aldeões ou tropa | 3 aldeões ou tropa | tropa de 10 |

Medido (8 repetições, sem pesquisas): Urso: 5 aldeões morrem todos, 7 vencem perdendo 1 ou 2, 3 Lanceiros vencem sem perda. Leão sozinho: 5 aldeões vencem perdendo 3, 7 perdendo 1, 2 Lanceiros sem perda; casal: 5 Lanceiros sem perda. Tigre: 7 aldeões perdendo 1, 3 Lanceiros sem perda. Búfalos: 3 pedem 5 Lanceiros, 4 pedem 6 a 8, 8 pedem mais de 10 (10 vencem perdendo 5). Elefantes: 2 pedem 8 Lanceiros, 3 pedem 10 (perdendo 1); 8 Arqueiros perdem para 2 elefantes e para 8 búfalos.

## Os bichos da fase 4

| | Ovelha | Cabra | Crocodilo |
|---|---|---|---|
| Categoria | Pacífico, foge em bando | Pacífico, foge em bando | Agressivo, de tocaia na água |
| Vida | 22 | 24 | 130 |
| Ataque (a cada) | 0 | 0 | 16 (2,0 s) |
| Velocidade andando / correndo | 0,7 / 1,7 | 0,8 / 2,2 | 0,7 / 2,2 (em terra, 60%) |
| Carne | 60 | 50 | 250 |
| Grupo | 4–5 (3–4 no mapa de 48) | 4–5 (3–4 no mapa de 48) | 1 |
| Sugestão | 1 aldeão | 1 aldeão | 7 aldeões ou tropa |

Medido (6 repetições, sem pesquisas), crocodilo: 3 aldeões morrem todos, 5 vencem metade das vezes perdendo de 1 a 4, 7 vencem perdendo 1. 2 Lanceiros quase sempre vencem sem perda e 3 vencem sempre. 3 a 5 Arqueiros vencem, mas às vezes ele mergulha e se afasta. Um aldeão parado na margem leva uma mordida e foge vivo.

## Bichos por tipo de mapa

Grupos por 48×48 no Normal (`WILDLIFE` em `config.js`). Mapas de Mar usam a linha de Lagos. 0,5 = raro: no terreno Justo só aparece do mapa 96 para cima.

| Mapa | Coelho | Veado | Gazela | Javali | Javali jovem + mãe | Alce | Camelo | Búfalo | Urso | Lobo | Leão | Tigre | Pantera | Perto de cada Base | Crocodilo | Rebanho por lado |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lagos, Mar | 2 | 2 | | 1 | 1 | 1 | | | 1 | 1 | | | 0,5 | veado | 1 | ovelha |
| Rio | 2 | 2 | | | 1 | 0,5 | | | 1 | 0,5 | | 1 | | veado | 2 | ovelha |
| Planície | 2 | 1 | 2 | 0,5 | | | | 1 | | 0,5 | 1 | | | veado |  | ovelha |
| Deserto | 1 | | 2 | | | | 2 | | | | 1 | | | gazela |  | cabra |
| Relevo | 2 | 2 | | | 1 | | | | 1 | 1 | | | 0,5 | veado |  | cabra |
| Floresta densa | 2 | 2 | | 2 | 1 | 1 | | | 1 | 2 | | | 0,5 | veado |  | ovelha |
| Nilo | 1 | | 1 | | | | | | | | 1 | | | zebra | 2 | cabra |

**Bichos do Nilo:** além da tabela, o mapa tem 2 grupos de **zebra**, 1 de **hipopótamo**, 1 elefante perto e **um único crocodilo alfa**.

| Bicho | Comportamento | Vida | Dano | Comida |
|---|---|---|---|---|
| Zebra | pacífica, em manada de 4 a 6, só foge | 32 | — | 120 |
| Hipopótamo | agressivo, na água e na margem | 220 | 18 | 320 |
| Crocodilo alfa | agressivo, preto e maior; não é espelhado | 260 | 24 | 400 |

Nenhum dos três se domestica nesta versão.

**Rebanho (`flock`):** um grupo de ovelhas ou de cabras de cada lado, em todo tipo de mapa, no Justo e no Livre, num lugar aonde dá para ir a pé. No Relevo, as cabras preferem o alto dos platôs. Bicho que falta volta aos poucos para o mesmo lado (`G.faunaFlock`, vai no save). Nenhuma tira o rebanho.

**Crocodilo:** só nasce em rio ou lago fechado com 60 casas de água ou mais (`FAUNA.minLake`), junto de uma margem aberta. Nunca em água que toca a borda (mar). Mapa sem lago desse tamanho fica sem ele: nos Lagos de 48 isso aconteceu em 2 de 6 mapas. Não volta depois de morto.

**Elefante (`FAUNA.near`):** quantidade própria, igual em todo tipo de mapa e sem depender de Pouca ou Muita (só Nenhuma o tira): 4 no mapa 48 (2 grupos de 2), 8 no 96 (4 de 2) e 18 no 192 (6 de 3), metade para cada lado, também no Livre. Um grupo a 20–30 casas de cada Base, na mesma terra, e os outros mais para o meio. Se falta algum, volta 1 por vez, a cada 6, 4 ou 2 minutos conforme o mapa, alternando o lado, sem passar do total do começo. O javali jovem não repõe. Urso, tigre e pantera nascem no mato (`wood`: 5 ou mais árvores a até 3 casas), se houver.

## Comportamento

- **Pacífico (veado):** quando alguém chega a 3,5 casas, corre 5–8 casas para longe (por até 6 s), para, e foge de novo só se chegarem a 2 casas. Depois de 3 fugas fica **cansado** por 8 s: não foge nem se acertarem. Ferido abaixo de 70% da vida corre a 55% da velocidade (mais devagar que o aldeão). Sem essas regras o aldeão nunca alcançaria o bicho.
- **Manada (gazela, ovelha, cabra):** quando uma foge, as do mesmo bando a até 8 casas disparam junto, para o mesmo lado. Também cansam juntas depois de 3 fugas.
- **Filhote (javali jovem):** foge como os outros pacíficos, mas se apanha a mãe ataca quem bateu. O Caçador e a IA não caçam filhote com a mãe viva a até 14 casas.
- **Reativo (javali, alce, camelo, urso):** parado e passeando perto de casa. Se apanha, luta com quem bateu até a coleira (10 casas de casa) ou até um morrer; os da mesma espécie a 8 casas entram também. **Búfalo e elefante (`herd`):** entra o grupo todo, até 16 casas.
- **Tocaia (tigre e pantera, `stalk`):** com a névoa ligada ficam invisíveis (`a.hid`) até alguém chegar a 4 casas, e aí atacam. Antes disso, quando algo seu chega a 9 casas, vem o aviso "Rugido no mato!", com som e o lugar aproximado no minimapa (repete a cada 45 s). Tropa não mira em fera escondida.
- **Crocodilo (`swim`):** fica escondido dentro da água até alguém chegar a 3 casas, e aí ataca. A 7 casas vem o aviso "Olhos na água!" (repete a cada 2 min). Sai no máximo 1 casa da água, é lento em terra e volta quando o alvo se afasta. Atingido de longe por quem não alcança, mergulha e se afasta. Não ataca barco.
- **Agressivo (lobo, leão):** vê qualquer unidade (suas ou da IA) a 6 casas e ataca, e a matilha toda vai junto. **Território:** persegue até 14 casas de casa e volta (também se o alvo entra a menos de 10 casas de um prédio: lobo não entra perto de prédio; muralha, portão e fazenda não contam). O lobo foge com menos de 25% de vida. Torre, Balista, Base e Posto atiram nele; tropa que o vê o enfrenta (`nearestThreat`); pacífico e reativo **nunca** são alvo automático.
- Aldeão atacado por bicho foge para o depósito mais perto (a menos que esteja caçando).
- Animal só aparece onde o time enxerga. Agressivo à vista pela primeira vez: aviso "Lobos à vista! Perigo", som, ponto laranja no minimapa e o botão "Ir até o ataque" leva até lá. Sem névoa vale "a 14 casas de algo seu".

## Quanto nasce

`FAUNA.amount`: Nenhuma 0, Pouca 0,5, **Normal** 1, Muita 1,6, vezes `(tamanho/48)^1,5` (mapa 96 ≈ 2,8×, 192 ≈ 8×). Grupos por 48×48 na tabela acima (em pares espelhados no terreno Justo; a conta arredonda, então 1 vira um par). Em Pouca, no mapa de 48, alce e camelo não aparecem. Mais um grupo pacífico a 14–26 casas de cada Base. Lobo nunca nasce a menos de 22 casas de uma Base. Pacífico e reativo repõem devagar (1 por vez, 90–240 s, fora da vista); **predador nunca repõe**. Nova partida: botões Caça (Nenhuma, Pouca, Normal, Muita) e a caixa "Animais agressivos" (desmarcada = sem lobo nem felinos). Preferências `cp_fauna` e `cp_faunaagg`.

## Caçar

- **Ordem:** com aldeões ou tropa selecionados, botão direito (PC) ou toque (celular) no bicho. Aldeão ataca, e ao matar vai para a **carcaça** (recurso `carcass`, comida) e coleta como qualquer recurso. Tropa só mata. Monge anda.
- **Aviso de ataque fraco:** ordem de aldeões (sem tropa) contra reativo ou agressivo com menos aldeões do que o sugerido (ou, para búfalo e elefante, menos de 10 na tropa) mostra "Ataque fraco: ... O aldeão pode morrer".
- **Carne:** 0,4 s por 1 de comida e **carga de 20** (o dobro do normal, `FAUNA.carry`; Carrinho e Carroça somam em cima). Entrega na Base, Depósito, Posto ou Doca (o Moinho não recebe).
- **Carcaça estraga só sem coletor:** se ninguém está coletando, conta 120 s e some; com um aldeão coletando fica parada em zero; se ele sai, recomeça; se alguém volta, zera. O painel mostra o tempo.
- **Caçador:** profissão do aldeão (botão Profissão; uma por vez). Parado, procura a carcaça mais perto (até 16 casas) e, sem ela, uma presa **pacífica** à vista; não ataca reativo nem agressivo sozinho e espera se há lobo a menos de 8 casas da presa.
- **IA:** Normal e Difícil marcam 1 (Normal) ou 2 (Difícil) caçadores quando veem presa pacífica a menos de 34 casas da Base e têm 8+ aldeões; sem presa, voltam ao trabalho. Fácil não caça. A tropa da IA enfrenta lobo como qualquer ameaça.

## Domesticar

Vale para o animal que tiver `tame` em `ANIMALS` (`{ time, rounds, food, unit, age, noAi }`): **elefante** (todo mapa), **camelo** (só no Deserto) e **búfalo** (só na Planície). O que vem abaixo fala do elefante; camelo e búfalo seguem as mesmas regras, mais curtos: 2 rodadas de 15 s (30 s; 18 s com Adestramento) e 40 de comida por rodada (80 ao todo). Domados, não revidam contra quem os domestica; atacados, continuam revidando. Código em `js/domesticar.js`.

- **Ordem:** com só aldeões selecionados, clicar no elefante manda **domesticar** (Era III). O botão **Atacar** vale para um toque e volta. Vários aldeões: um por elefante do grupo.
- **Pelo animal:** selecione o elefante e use **Domesticar**: vai o Domesticador livre mais perto; sem ele, o aldeão parado mais perto; com todos ocupados, avisa.
- **Comida:** cada rodada começa gastando 50 de comida (`tame.food`), 150 ao todo. Se faltar, ele perde a confiança: volta uma rodada (uma vez só) e o aldeão espera a comida chegar.
- **Susto:** tropa de qualquer time a menos de 7 casas do elefante, ou luta ou caça a menos de 9 (nos últimos 3 s), faz a rodada atual recomeçar, com outros 50 de comida, e ele foge 12 casas. Só conta quando o aldeão já está com ele. Não assustam: aldeão, Explorador, Monge, Sacerdote, elefante domesticado e barco. O círculo tracejado em volta do elefante mostra as 7 casas e fica vermelho no susto. O inimigo também pode atrapalhar assim. Números em `TAMING.scare`.
- **IA:** só manda domesticar com comida para as 3 rodadas e sem tropa à vista perto do elefante; após 3 sustos desiste e tenta de novo 60 s depois.
- **Barra em 3 rodadas:** 60 s encostado nele (36 s com Adestramento), 20 s por rodada. No fim da 1ª e da 2ª ele se solta e se afasta (10 casas, depois 6: vai cansando) e o aldeão vai atrás sozinho. O elefante nunca ataca quem o domestica. Rodada vencida não se perde: se o aldeão apanha, volta ao começo da rodada atual; com o animal bravo ou longe, só ela escorre. Mandar o aldeão fazer outra coisa, ou ele morrer, perde tudo. Se ele sair da vista, o aldeão vai ao último lugar em que foi visto.
- **Depois:** o elefante fica com as cores do time e a mesma parte da vida, ocupa 0 de população e espera a sua ordem. O aldeão volta para o que coletava.
- **Cercado:** selecione o domesticado e clique no Cercado (ver 02).

### Ovelha e cabra
- Domesticáveis desde a **Era II** (antes disso a ordem do aldeão é caçar), em 2 rodadas de 8 s e **10 de comida por rodada** (20 ao todo). Entre as rodadas ela se afasta 5 casas. O susto por tropa ou luta vale igual.
- O rebanho selvagem foge de quem chega perto, mas **deixa chegar o aldeão que vem domesticar**. Medido em 7 mapas pequenos com 2 aldeões: 2 ovelhas em 32 a 45 s; num deles uma fera matou um dos aldeões no caminho.
- Leve-as ao **Aprisco** (ver 02), que rende comida e faz as crias.
- **Caçador e IA não caçam mais ovelha nem cabra sozinhos.** Você ainda pode: botão Atacar e um toque nela.
- **IA (Normal e Difícil):** faz 1 Aprisco quando vê um rebanho, domestica 3 e deixa a cria encher o resto.
- **Camelo antes da Era III:** a ordem do aldeão continua sendo caçar.
- **IA:** Normal quer até 2 e Difícil até 4 de cada espécie (`elephants` em `DIFFICULTY`), a partir da Era III e só com animal que ela viu; não usa o búfalo (`noAi`). Na prática é raro: nas simulações de 35 min no Difícil, sem ninguém atacar, o primeiro Elefante de guerra saiu entre 20 e 33 min. Fácil não usa.

### Feras (urso, leão, tigre, pantera, crocodilo e hipopótamo)
Doma com **isca**, sem bater. Precisa da **Era IV** e da **Casa das Feras** pronta. Máximo de 2 de cada (hipopótamo: 1). No lado Egito não se doma tigre e a pantera é o leopardo; **crocodilo e hipopótamo só o Egito doma** (o crocodilo alfa ninguém). Números em `BEAST` e no `tame` de cada fera.
- **Como é:** o aldeão chega a 2,5 casas, deixa a isca no chão (1,5 s), recua 6 casas e espera de 1 a 4 s. O bicho vem e come por 5 s (30 s ao todo nas 3 iscas, sem contar as caminhadas; Adestramento encurta). São **3 iscas**.
- **Preço, pago a cada isca:** urso, leão, tigre e pantera, 40 de comida; crocodilo e hipopótamo, 90 de comida e 40 de ouro. A isca do hipopótamo é capim.
- **Risco:** em 25% das vezes o bicho avança antes de o aldeão recuar e morde uma vez.
- **Deixe o aldeão sozinho:** tropa ou luta por perto espanta o bicho, a rodada recomeça e a isca paga se perde. Rodada vencida não se perde. Suas tropas não atacam sozinhas o bicho que está sendo domado.
- **Na água:** o aldeão vai à margem mais perto do bicho. Longe da margem, espera.
- **Volta ao mapa** (urso, leão, tigre e pantera): uma por vez, 6 minutos depois da falta, longe das Bases. O urso segue a regra comum de reposição.
- **Onde há (Terreno Justo, animais agressivos ligados):** Pequeno: leão na Planície e no Deserto, urso e tigre no Rio, urso em Lagos, no Relevo e nos mapas de Mar; sempre a mesma quantidade de cada lado. Médio e Grande: leão na Planície e no Deserto, urso e tigre no Rio, urso e pantera no resto. Sem animais agressivos só resta o urso. Crocodilo e hipopótamo: mapa do Nilo.
- **IA (só Difícil, Era IV):** faz a Casa das Feras quando viu uma fera, tem comida para as iscas e 6 soldados em casa, e manda 1 aldeão quando não há tropa perto. **Não doma crocodilo nem hipopótamo.** Sem medição em partidas completas depois da troca para isca.

#### Crocodilo e hipopótamo domados (guardas do rio)
Não vão para a Casa das Feras: ficam na água, na hora, com as cores do time (ela só precisa estar pronta). Andam e lutam só na água, não atacam construções, não se consertam na Doca e não são convertidos.
| | Vida | Dano | Pop. | Nota |
|---|---|---|---|---|
| Crocodilo (`tamecroc`) | 170 | 14 | 2 | invisível até 3 casas |
| Hipopótamo (`tamehippo`) | 380 | 14 (+20 contra barco) | 2 | máximo 1 |

## Debug

Debug mestre, menu de pausa: "Caça (Debug mestre)": gerar qualquer um deles no meio da tela, e Matar todos. Debug vitrine: botão Animais, com todos os bichos travados em cada pose (parado, pastando ou em pé, andando, correndo, atacando) e a carcaça em cinco estados.
