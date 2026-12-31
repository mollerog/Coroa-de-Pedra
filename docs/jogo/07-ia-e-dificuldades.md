# 07 · IA e dificuldades

A IA joga com as **mesmas regras** do jogador (paga custos, respeita população e eras), com as diferenças listadas em [06-azul-e-vermelho.md](06-azul-e-vermelho.md). Ela decide **a cada 1 segundo**, nesta ordem: defesa → obras e conserto → subir de era → economia e pesquisas → aldeões parados → treino → exploração → ataque.

## O que ela sabe

- Tem **névoa própria** e só usa o que viu, inclusive recursos. Guarda onde fica a sua Base e as suas unidades vistas; uma tropa vista é esquecida depois de **240 s**.
- O **Explorador** dela explora em anéis a partir da Base dela (24 casas, crescendo 12 por vez ou 0,2 casa/s), sempre o ponto não visto mais perto, parando 4 s em cada um, sem saber de que lado você está; ao achar a sua Base volta a espiar de tempos em tempos (`rescout`). Não luta e foge. Perdido, ela treina outro depois de `scoutRebuy` s.

## Economia

- Treina aldeões até `maxVillagers` (para de treinar se estiver sob ataque e já tiver 4).
- Faz Casa quando faltam 2 de população; Fazendas quando há menos de 3 arbustos por perto (cerca de 0,4 a 0,45 Fazenda por aldeão).
- **Cidadela (v0.70.0):** só quem tem `elite` (Difícil 2, Fácil e Normal 0; Debug e Debug IAs 2). Guarda um lote 6×6 perto da Base assim que o Quartel existe (`AI.citadelLot`; no mapa 48 depois não cabe), constrói na Era IV depois de Campo (qualquer fase) e de Quartel e Estábulo prontos, com ouro ≥ 250 e pedra ≥ 300 (a pedra entra em `stoneShort`; o treino de tropas espera o ouro, nunca sob ataque), e treina Campeão e Cavaleiro real até `elite` de cada. Pesquisa Couraça de elite e Lâminas de elite.
- **Unidades e pesquisas de cada civilização (v0.214.0, `js/ia-civ.js`):** Normal e Difícil (e os Debug) treinam o que é próprio do lado. Medieval: Maceiro, Confessor (só depois de ver um Sacerdote), Pregador, Arqueiro real e Templário. Egito: Corneteiro, Corredor de biga, Escalador (só depois de ver muralha sua), Sacerdotisa, Porta-estandarte, Leitor e Escudeiro de Sobek. Apoios só com exército formado e poucos de cada. Pesquisas: só quando há quem aproveite; as mais fortes só no Difícil. No Egito, o Difícil também doma crocodilo e hipopótamo (depois da Casa das Feras; desiste da tentativa após 3 min), e Normal e Difícil fazem até 2 Carros de burro quando já têm o Cercado e há aldeões coletando longe de qualquer entrega. Fácil não usa nada disso.
- **Posto avançado (`outpostWanted`, `js/ia-civ.js`):** Normal e Difícil (e os Debug), Era II+, até 2. Só quando 2 ou mais aldeões já coletam a 15 casas ou mais da Base, sem alarme há 60 s, sem tropa ou prédio que atira do adversário (visto) a 14 casas e mais perto da Base dela que da sua. Derrubado um, espera 4 min. Com um pronto, a Estacada vem antes das outras pesquisas. Ela não treina unidade no Posto.
- **Monumento (v0.86.0):** só quem tem `elite` (Difícil e Debug). Guarda um lote 6×6 na Era IV (`AI.monLot`, depois do da Cidadela), constrói 1 na Era V com a Cidadela pronta, quando paga os 4 recursos (o treino espera se já tem ≥ 8 em casa e nunca sob ataque). Escolhe pelo perfil: Agressiva faz o da Guerra, as demais o da Abundância (o do Saber a IA não faz). Pesquisa as 3 melhorias em ordem, uma de cada vez, pela fila de pesquisas comum. Ataque: o Monumento do jogador é conhecido desde a fundação (aparece no minimapa) e a IA o prefere como alvo da incursão (−80 na distância). Medido: na prática a IA quase não chega à Era V em 40 min, então raramente aparece.
- **Relíquias:** Normal busca as comuns do lado dela; Difícil busca todas. Ver [12-reliquias.md](12-reliquias.md).
- **Achar lote da IA (v0.86.0):** `findBuildSpot` só escolhe lote alcançável a pé por um aldeão (antes, uma Casa podia ficar numa fundação sem caminho e parar a população). Também não constrói onde fecharia a saída de um prédio ou de uma unidade dela, em qualquer mapa.
- Quartel com `barracksAt` aldeões; Campo de arqueiros com `barracksAt + 1` aldeões (Fácil: `+ 4`) e Quartel pronto; Estábulo depois (ou antes, se você estiver cheio de arqueiros e ela reage); Ferreiro (só se `maxTech` > 0); 2º Quartel com `secondBarracksAt` aldeões; Capela e Oficina de cerco quando a era e a dificuldade permitem.
- Faz Depósito longe quando o recurso perto acaba, Mina em jazida, Poço de ouro quando o ouro do mapa perto fica abaixo de 1200, Pedreira profunda quando falta pedra e a do mapa perto tem menos de 400, e Mercado (menos no Fácil). No Mercado vende o que sobra por ouro, compra comida e compra pedra quando falta.
- Guardando para a próxima era, só gasta o que passar de 250 acima do custo (senão, 60).
- Serraria (Normal e Difícil, Era II, com 8 ou mais aldeões): no quadrado de 4 árvores já vistas mais perto da Base. Só o Difícil faz as pesquisas da Serraria e da Mina (Serra de vaivém, Serra hidráulica, Galerias, Veio rico).
- Caça (Normal e Difícil): marca 1 (Normal) ou 2 (Difícil) aldeões como Caçador quando vê presa pacífica a menos de 34 casas da Base e tem 8+ aldeões (`economy` em `enemy.js`); Fácil não caça. Detalhes em [10-caca.md](10-caca.md).
- Moinho (Normal e Difícil, Era II, com 3 ou mais Fazendas): põe onde encosta em mais Fazendas dele (mínimo 2) e depois as Fazendas novas vão coladas nele. Só o Difícil faz Mó de pedra e Moinho de vento. O Fácil não usa Moinho.
- Manda aldeões para a pedra (15%) só quando falta pedra para a próxima era, a Capela ou a Poço de ouro.
- **Torres (`towers`, `ballista`):** Fácil nenhuma, Normal até 2 Torres, Difícil e Debug até 3 Torres e 1 Balista (Era IV). Uma obra por vez, com 45 s entre elas (`AI_TOWER`), primeiro perto da Base e depois perto das minas e depósitos onde os aldeões dela trabalham. Começa na Era II se viu inimigo por perto nos últimos 5 minutos; sem perigo, só na Era III. Torre derrubada é refeita. No Debug IAs a quantidade vem do jeito de jogar (`AI_STYLES`).
- **Muralha (`walls`, só Difícil e Debug):** na Era II escolhe um contorno em volta da cidade, aproveitando mata, água, paredão e a borda do mapa, e deixa de construir em cima dele. Na Era III, com a primeira Torre pronta, ergue primeiro 1 ou 2 portões (às vezes um largo) e depois a Muralha de pedra; A pedra da Era IV só é guardada quando o resto do custo dela já está pago. No mapa 48 a 1ª peça sai por volta dos 14 minutos e no 192 dos 18; fechar o contorno todo é comum no 48 e raro no 192. Tampa os buracos que aparecem, com até 4 pedreiros e nunca sob ataque. Prédios de fora do contorno continuam fora. Se o terreno não aceita um contorno com portão, tenta de novo a cada minuto e pode ficar sem muralha. Nas Ilhas não faz. Números em `AI_WALL`.
- Conserta prédio com menos de 90% de vida, 1 aldeão por prédio, 10 s depois do último dano, se tiver pelo menos 40 de madeira.

## Mar (só nos mapas de Mar, `js/ia-naval.js`)

| | Fácil | Normal | Difícil e Debug |
|---|---|---|---|
| Barcos de pesca | 2 | 3 | 4 |
| Navios de guerra (Galés e Navios de fogo) | 0 | até 3 | até 6 |
| Navios de fogo, dentro desse teto | 0 | até 1 | até 2 |
| Melhorias da Galé | — | Galé de guerra | as duas |
| Navios de cerco (Era IV) | 0 | 0 | até 2, e o Navio-canhão na V |
| Transportes (só nas Ilhas, Era III) | 1 | 1, até o Transporte grande | até 2, até a Nau |
| Sai para caçar e atacar a sua Doca | não | não (só defende) | sim, com 3 ou mais |

- Doca na Era II, depois do Quartel e com 8 aldeões, no mar já visto mais perto da Base (até 45, 80 ou 140 casas no mapa 48, 96 ou 192). Se o mapa tem mar, ela não usa lago para a 1ª Doca.
- Galés só depois de ver barco ou Doca sua **na mesma água**; se a sua Doca está noutro mar ao alcance dela, faz uma 2ª Doca lá. O Difícil manda 1 Galé olhar o mar na Era III.
- Navio de fogo (só a IA do Egito): Era III em diante, com pelo menos 1 Galé no mar. O Normal faz ao ver um navio de guerra seu; o Difícil, ao ver 2 ou mais juntos. O Difícil pesquisa o pesado quando tem 2.
- Navio de cerco: só com 3 navios de guerra de escolta e quando conhece um prédio seu que dá para acertar da água (Doca primeiro, depois torre e Base, depois o mais perto). Da Era IV em diante, ter prédio na margem já basta para ela montar frota, mesmo que você não tenha navio.
- Barco de pesca atingido corre para a Doca; Galé com menos de 35% de vida volta para se consertar. Com o mar perdido (2 ou mais navios seus de vantagem na porta), para de fazer Galé por 150 s.
- **Ilhas:** com as Bases em ilhas separadas, ela só ataca de Transporte. O grupo embarca (espera até 45 s; se menos de 60% subir, desiste), desembarca numa praia com espaço perto de um prédio seu e longe das suas torres (9 casas) e luta até o fim, porque não há volta. As Galés paradas vão de escolta. O tamanho do grupo é o que cabe nos Transportes; ela não faz incursão contra aldeões nem sondagem por mar.
- Nas Ilhas o Explorador não atravessa: a partir da hora do 1º ataque ela passa a saber onde fica a sua Base (o mapa é simétrico, você também sabe onde fica a dela). No Difícil e no Normal o aviso é "O inimigo está desembarcando"; no Fácil os tambores tocam 30 s antes.
- Cada barco de pesca conta como um aldeão na comida: sobram aldeões para madeira e ouro.

## Eras

| Para chegar à | Quando ela tenta |
|---|---|
| II | com 4 aldeões |
| III | com Quartel e `barracksAt + 3` aldeões (ou antes, se você estiver cheio de arqueiros) |
| IV | com `maxVillagers − 2` aldeões e depois de 9 min de jogo |
| V | com `maxVillagers` aldeões e depois de 14 min de jogo |

Nunca passa de `maxAge` e não avança sob ataque.

## Pesquisas por dificuldade

| | Fácil | Normal | Difícil |
|---|---|---|---|
| Ferreiro | não usa | até nível 1 | até nível 3 |
| Cidade | só Arado | Carrinho, Arado, Machado, Mineração, Seteiras, Serra, Poço escorado, Treino de recrutas, Ferraduras, Ervas, Piqueiro, Arqueiro veterano, Rotação | tudo do Normal + Carroça, Alabardeiro, Arqueiro longo, Espadachim pesado, Besteiro pesado, Cavaleiro pesado, Contrapeso, Couraça de elite, Lâminas de elite |

A IA só evolui uma tropa se tiver 3 ou mais dela vivas, e segue guardando para a próxima era antes de gastar com isso.

A IA só faz a **Oficina de cantaria** no Difícil (`towerTech`; no Debug IAs, qualquer lado), na Era III, depois da Capela e já com uma Torre/Balista e pedra de sobra. Pesquisa Alvenaria reforçada até o nível 1 (Normal) ou 2 (Difícil) e, no Difícil, a Argamassa rápida.

A IA **não** constrói a Biblioteca (nem pesquisa Copistas ou Letras de câmbio); só o jogador usa.

No Ferreiro ela pesquisa na ordem Cota de malha → Forja → Flechas, sem gastar o ouro todo. Nunca pesquisa Muralhas de pedra.

## Exército

- Começa a treinar tropas com `armyAt` aldeões (ou na hora, se atacada). Teto em casa: o suficiente para o próximo ataque mais quem fica, até `maxArmy`.
- **Juntando para a próxima era:** para de treinar tropas quando já tem `ageGuard` soldados em casa (Fácil 2, Normal e Difícil 6) e guarda o recurso. Sob ataque volta a treinar.
- **Reação (`counter`):** a cada 20 s sorteia se vai treinar o que vence o tipo mais comum do seu exército (pelo que ela viu): contra Lanceiro → Arqueiro; contra Arqueiro (ou Besteiro) → Escaramuçador se ela não tem Estábulo pronto, e com Estábulo metade das vezes Escaramuçador, metade Cavaleiro; contra Escaramuçador → Lanceiro; contra Cavaleiro, Arqueiro a cavalo → Cavaleiro; contra Lanceiro a cavalo → Lanceiro.
- Sem reagir: o Quartel faz Lanceiro (na Era III+, 40% Espadachim se tem ouro; Fácil só Lanceiro) e o Campo faz Arqueiro (na Era III+, 45% Besteiro; na Era V, metade Arcabuzeiro; Fácil só Arqueiro). O Campo espera enquanto atiradores passam de 45% do exército (com 6+ tropas). No Estábulo: Fácil só Cavaleiro; Normal e Difícil sorteiam Lanceiro a cavalo (30%, Era IV+) e Arqueiro a cavalo (35%, Era III+), senão Cavaleiro.
- **Sacerdote:** só o Difícil (e os modos de teste) faz o Templo, na Era IV, com Capela pronta e depois de começar a Cidadela; mantém `priests` (1) com pelo menos 6 tropas. Ele acompanha o ataque grande. Pesquisa Devoção se já viu um Sacerdote seu, e Fervor.
- **Contra o seu Sacerdote:** no Normal e no Difícil, cavalaria e atiradores que o veem vão nele antes (conta como 4 casas mais perto).
- Monges: 1 a cada 5 tropas, até `healers`. Oficina de cerco só com Ferreiro pronto. A Oficina sai na Era III, sem atrasar a troca de era (a Fácil faz o Ferreiro nessa era só para isso). Cerco: até `siege` máquinas com pelo menos 4 tropas: a 1ª sai mesmo com o exército cheio; na Era III só Aríete (vazio); depois, 1 em cada 3 é Aríete, e na Era V metade das outras é Bombarda.

## Ataque (sem hora marcada)

- Nunca ataca antes da Era II nem antes de `firstAttackAt` segundos, e precisa ter achado a sua Base.
- Sempre deixa `keepFrac` em casa, contado sobre quem está à mão (perto da Base e livre), até `maxArmy`.
- **Incursão (`harass`):** com aldeões seus vistos sem proteção, manda as tropas mais rápidas (`harass` unidades) contra eles, no máximo a cada `harassGap` s.
- **Ataque grande:** quando a força que pode mandar é pelo menos `courage` × a sua força estimada e tem pelo menos `nextAttackSize` tropas (começa em `firstAttackSize` e cresce `attackGrowth` a cada ataque, até `sendMax`). Viu seu exército longe da sua base: a coragem exigida cai para `opportunist` × a normal. Os monges de casa vão junto. `nextAttackSize` nunca passa do que o teto `maxArmy` deixa mandar.
- **Ataque total (Normal e Difícil, v0.140.0):** com pelo menos 85% de `maxArmy` livre em casa, manda tudo (máquinas inclusive), deixando 15% de `maxArmy`, sem comparar forças. Respeita o intervalo entre ataques. Nas Ilhas não vale.
- **Sondagem:** grupo pequeno (`probeSize`) quando não vê seu exército há `probeAfter` s e está sem Explorador, ou quando está parada há `restless` s.
- O grupo recua se a força dele cair abaixo de `retreatAt` × a sua naquele ponto. Atacante travado 25 s (sem sair do lugar, sem chegar mais perto e sem bater) recebe nova ordem; se travar de novo, volta para casa. As flechas **a mais** da gente abrigada ali contam como tropa sua (`garrisonPower`), e a incursão vai embora se todos os aldeões por perto se esconderam.
- **Abrigar aldeões (`refuge`, v0.119.0; Normal, Difícil e modos de teste, não no Fácil):** só os aldeões com tropa sua a menos de 7 casas, e só se ela for mais forte que a dele ali perto; um Explorador sozinho não basta e cerco não conta. Saem depois de 6 s sem perigo em volta da construção. Ela não põe tropa em abrigo.
- Intervalo entre ataques: `rest` × um sorteio entre 0,8 e 1,5.
- **Fácil:** toca "tambores de guerra" 30 s antes de cada ataque (`warn`).
- **Defesa:** inimigo a menos de 12 casas da Base dela, ou a menos de 4 de um prédio, faz o exército de casa ir para cima. Quem está a mais de 24 casas da Base não é chamado, e quem foi tão longe atrás de uma unidade volta. Invasor fraco (Explorador, aldeão) sem tropa para defender é enfrentado por até 3 aldeões e não trava a economia.

## Tabela completa das dificuldades

Valores de `DIFFICULTY` em `js/config.js`. Os modos Debug, Debug Infinity e Debug mestre usam os números do Difícil (Debug e Debug Infinity com 1 Explorador em vez de 2, e nunca atacam). No Debug IAs, cada lado usa a dificuldade escolhida para ele (Fácil, Normal ou Difícil); com qualquer trapaça de aceleração, os tetos do lado sobem para 30 aldeões, exército 60, Era V, Ferreiro 3, 2º Quartel com 14, 3 monges e 3 máquinas.

| Campo | Fácil | Normal | Difícil |
|---|---|---|---|
| `gatherBonus` | 0,75 | 0,95 | 1,25 |
| `maxVillagers` | 10 | 16 | 22 |
| `barracksAt` | 6 | 5 | 5 |
| `armyAt` | 7 | 6 | 6 |
| `firstAttackAt` | 480 | 600 | 240 |
| `firstAttackSize` | 3 | 4 | 5 |
| `attackGrowth` | 1 | 2 | 3 |
| `courage` | 1,6 | 1,2 | 1 |
| `rest` | 300 | 180 | 60 |
| `sendMax` | 5 | 12 | 30 |
| `keepFrac` | 0,4 | 0,3 | 0,35 |
| `probeSize` | 2 | 3 | 3 |
| `probeAfter` | 240 | 150 | 100 |
| `restless` | 360 | 300 | 240 |
| `harass` | 0 | 3 | 4 |
| `harassGap` | 999 | 240 | 150 |
| `opportunist` | 0 | 0,8 | 0,7 |
| `retreatAt` | 0,7 | 0,6 | 0,5 |
| `scouts` | 1 | 1 | 2 |
| `rescout` | 150 | 100 | 60 |
| `scoutRebuy` | 240 | 120 | 60 |
| `secondBarracksAt` | 99 | 99 | 14 |
| `maxArmy` | 8 | 14 | 34 |
| `ageGuard` | 2 | 6 | 6 |
| `counter` | 0 | 0,6 | 0,9 |
| `maxTech` | 0 | 1 | 3 |
| `maxAge` | 3 | 4 | 5 |
| `healers` | 1 | 2 | 3 |
| `siege` | 1 | 2 | 3 |
| `warn` | 30 | — | — |

O que cada campo quer dizer:

| Campo | Significado |
|---|---|
| `gatherBonus` | multiplica o que os aldeões dela entregam |
| `maxVillagers` | aldeões no máximo |
| `barracksAt` / `armyAt` | com quantos aldeões faz o Quartel / começa o exército |
| `firstAttackAt` | antes disso (s) não ataca |
| `firstAttackSize` / `attackGrowth` | tamanho mínimo do 1º ataque grande / quanto cresce a cada um |
| `courage` | força que ela precisa ter em relação à sua (pelo que viu) para o ataque grande |
| `rest` | intervalo mínimo entre ataques (s) |
| `sendMax` | maior grupo de uma vez |
| `keepFrac` | parte do exército que fica em casa |
| `probeSize` / `probeAfter` | tamanho da sondagem / sem ver seu exército há X s, sonda |
| `restless` | X s sem atacar: sonda mesmo assim |
| `harass` / `harassGap` | tamanho da incursão contra aldeões (0 = não faz) / intervalo mínimo |
| `opportunist` | seu exército longe de casa: coragem exigida vira X × a normal (0 = não aproveita) |
| `retreatAt` | recua abaixo de X × a sua força ali |
| `warn` | avisa X s antes de atacar (só Fácil) |
| `scouts` / `rescout` / `scoutRebuy` | Exploradores mantidos / intervalo para espiar de novo / espera para repor |
| `secondBarracksAt` | aldeões para o 2º Quartel (99 = nunca) |
| `maxArmy` | maior exército que junta |
| `ageGuard` | soldados em casa antes de parar de treinar para juntar a próxima era |
| `counter` | chance de treinar o contra do seu exército |
| `maxTech` | nível máximo no Ferreiro |
| `maxAge` | era máxima |
| `healers` / `siege` | monges / máquinas de cerco mantidos |

## Referência de força (simulação)

Medida com o robô-jogador da pasta do projeto, não com partidas humanas: no Fácil o robô fraco quase não perde (2 derrotas em 72); no Normal o robô médio/bom vence ~69%; no Difícil o robô bom vence ~1 em 12. São números de simulação e podem não refletir uma partida real.
