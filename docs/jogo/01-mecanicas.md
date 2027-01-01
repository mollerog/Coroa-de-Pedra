# 01 · Mecânicas

## Objetivo, vitória e derrota

- Cada lado começa com uma **Base** (4×4), **3 aldeões** e **1 Explorador**. O Azul começa no canto de cima do mapa e o Vermelho no canto oposto, em posição espelhada.
- **Vitória:** derrubar a Base inimiga (`camp`). **Derrota:** perder a sua Base (`keep`). Não existe outra condição de fim (nem tempo, nem pontos).
- A Base não pode ser derrubada pelo próprio dono.

## Recursos

| Recurso | Começa com | De onde vem |
|---|---|---|
| Comida | 200 | Arbustos de frutas, Fazendas, Cardumes (Barco de pesca); Mercado |
| Madeira | 200 | Árvores; Mercado |
| Ouro | 100 | Jazidas de ouro, Mina na jazida, Poço de ouro; venda no Mercado |
| Pedra | 0 | Jazidas de pedra, Mina na jazida, Pedreira profunda; Mercado |

### Fontes no mapa

| Fonte | Quanto tem | Segundos por 1 unidade (aldeão sem pesquisa) |
|---|---|---|
| Árvore | 100 madeira | 0,8 |
| Arbusto de frutas | 150 comida | 0,6 |
| Jazida de ouro | 400 ouro | 1,2 |
| Jazida de pedra | 350 pedra | 1,0 |
| Cardume (só o Barco de pesca) | 350 comida (450 com Pesca de arrasto, nos que rebrotam) | 0,5 por peixe (0,4 com Redes de linho); ver [02-construcoes.md](02-construcoes.md#doca-e-pesca) |
| Fazenda (por plantio) | 300 comida (400 com Arado, 500 com Arado + Rotação; no Egito, 550 com Arado + Cheia do Nilo, 625 com Silo selado) | 0,75 |
| Mina / Pedreira profunda | sem fim | 1,8 |

### Como a coleta funciona

- O aldeão carrega **10** de cada vez (**15** com Carrinho de mão, **20** com Carroça) e leva até a **Base** ou um **Depósito** (os únicos prédios que recebem recursos). Se ele troca de tipo de recurso carregando outro, o que carregava se perde.
- Quando a fonte acaba, ele procura outra igual a até **10 casas**. Seu aldeão (só o Azul na partida normal) ainda tenta até **26 casas**, só no que você já viu e longe da base inimiga (a menos de 10 casas dela ele não vai).
- Acabaram as frutas: vai para uma Fazenda livre. Sem Fazenda livre: ajuda a levantar uma Fazenda em obra por perto (no máximo 2 ajudantes por obra) e depois trabalha nela. Sem nada: fica parado e aparece o aviso.
- Ritmo multiplicado pelas pesquisas (cada uma ×1,15, acumulando): Machado duplo e Serra de arco na madeira; Mineração e Poço escorado no ouro e na pedra (inclusive na Poço de ouro/Pedreira profunda). Fazenda e frutas não têm pesquisa de ritmo.
- **Mina na jazida** pronta: a jazida rende **+50%** do que sobrou (uma vez por jazida: derrubar e refazer a Mina não dá o bônus de novo) e quem é do time da Mina tira dela **25% mais rápido**. A Mina fecha quando a jazida acaba.
- **Fazenda:** 1 fazendeiro por vez. **A cerca bloqueia:** ninguém passa por cima; só se entra e sai pelos portões. Fazenda sozinha tem um portão em cada lado; Fazendas encostadas viram uma roça só, sem cerca no meio, com um portão por lado do grupo (lado tapado muda o portão para outra Fazenda livre daquele lado, ou fica sem). Outras unidades dão a volta, a não ser que o destino seja dentro da roça. Ponto de entrega encostado na Fazenda recebe por cima da cerca, sem o aldeão sair. Inimigo pode quebrar uma Fazenda que feche o caminho. Quando o plantio acaba, ela é **replantada sozinha por 60 de madeira** (o mesmo custo); sem madeira, a Fazenda some.
- **Poço de ouro / Pedreira profunda:** até **3 aldeões** cada, nunca acaba, mas rende na metade do ritmo de uma jazida (1,8 s por unidade). Máximo **2 de cada** por jogador.

### Mercado

- Troca em lotes de **100**: comida, madeira ou pedra por ouro (vender) e ouro por eles (comprar). Só **1 Mercado** por jogador.
- Vender 100 rende **70 de ouro** no começo e cai **4** a cada venda (mínimo 25). Comprar 100 custa **100 de ouro** e sobe **4** a cada compra (máximo 250).
- O preço volta ao normal 1 ponto a cada **6 s**. Os preços são **por time** e **por recurso** (vender madeira não piora o preço da pedra, e o seu Mercado não mexe no do inimigo).

## População

- Cada **Casa** dá **5** e a **Base** dá **5**. O teto é do tamanho do mapa: **70** (Pequeno), **120** (Médio), **200** (Grande), igual para os dois lados.
- Toda unidade ocupa 1 (aldeão, Explorador, Barco de pesca, máquina de cerco e Monge também). Posto avançado, Doca e os demais prédios (fora Casa e Base) não dão população. Com a população cheia, a fila do prédio espera.
- Derrubar uma Casa baixa o teto na hora; ninguém morre.

## Treino

- Cada prédio tem uma fila de até **5** unidades. O custo é pago ao pôr na fila.
- A unidade nasce ao lado do prédio, de preferência na frente. Com ponto de reunião, a tropa anda até lá e o aldeão já começa a coletar se o ponto for um recurso ou uma Fazenda.
- A Base para de treinar enquanto avança de era ou faz uma pesquisa da cidade. Os outros prédios (Quartel, Campo de arqueiros, Estábulo, Oficina de cerco, Capela, Cidadela, Doca, Posto avançado) treinam normalmente durante a pesquisa deles. As pesquisas têm fila própria (ver [05-pesquisas.md](05-pesquisas.md)).

## Construção

- O aldeão põe a fundação e constrói. Cada aldeão a mais rende menos: o ritmo é `3 / (n + 2)` do tempo de obra, ou seja, 1 aldeão = tempo normal, 2 = ~67% do tempo, 3 = ~56%, 4 = 50%.
- A vida da construção sobe junto com a obra.
- Ao terminar, o aldeão vai para a próxima fundação a até **8 casas**; quem construiu um Depósito começa a coletar o recurso mais perto dele; quem construiu uma Fazenda vira fazendeiro; os 3 primeiros de uma Poço de ouro/Pedreira profunda viram mineiros.
- **Fila de obras:** aldeão numa obra guarda a obra nova para depois. Ordem direta numa obra passa na frente.
- **Obra prioritária:** uma por time. Quem fica livre vai para ela antes de qualquer outra; se ninguém estiver construindo, chama até 3 aldeões.
- **Cancelar obra** (botão ou Delete): devolve a parte do custo que falta construir. Num portão em obra, a peça de muralha que estava embaixo volta, com a vida que tinha (de pedra, se Muralhas de pedra terminou nesse meio tempo).
- Unidade inimiga no lote impede a fundação. As suas, se estiverem em cima, saem para a casa livre mais perto que alcançam a pé (sem atravessar muralha, prédio, água ou portão alheio); no empate, para o lado da própria Base. Sem casa alcançável, a colocação é recusada sem gastar nada. Ver também as regras de colocação em `02-construcoes.md` (terreno explorado e 8 casas da Base inimiga).
- **Profissões:** botão Profissão com aldeões selecionados: **Coletor** (padrão de todos), **Construtor**, **Caçador** ou **Domesticador**, uma por vez. O Domesticador nunca sai sozinho: ele é o chamado quando você toca num elefante e manda Domesticar. O ícone do botão mostra a atual; o painel Aldeões conta e seleciona cada grupo. Tabela `JOBS` em `config.js`.
- **Caçador:** caça sozinho bichos pacíficos e coleta a carcaça. Ver [10-caca.md](10-caca.md).
- **Construtor** (antes Encarregado): constrói fundações e conserta prédios sozinho, a até 10 casas das suas construções, só quando não houve dano há 10 s e não tem inimigo a menos de 8 casas. Ele larga o conserto se o inimigo chegar. Não posiciona prédios.

## Conserto

- Aldeão conserta prédio danificado gastando **madeira**. Botão Consertar chama até 3 aldeões.
- Consertar do zero levaria **1,5×** o tempo de obra com 1 aldeão (mesmo retorno decrescente da obra) e custaria **metade do valor** do prédio em madeira. O valor soma todos os recursos do custo (comida, madeira, ouro e pedra); a Base, que não tem custo, vale 300. Exemplos do zero: Paliçada 2, Muralha de pedra 4, Casa 15, Torre 55, Balista 125 de madeira.
- Sem madeira, o conserto para.
- A Fazenda também se conserta: pelo botão Consertar, com aldeão na ordem direta (Fazenda ferida = consertar; inteira = trabalhar nela) e pelo Construtor. O estoque de comida não muda.

## Derrubar prédio pronto

- Todo prédio pronto do jogador, **menos a Base**. Devolve **50% do custo × fração de vida** que ele tem.
- Bloqueado por **10 s** depois de levar dano. Dois toques (ou Delete duas vezes) em até **3 s**; muralha e portão caem num toque.
- Antes de derrubar, fila de treino e pesquisa em curso são devolvidas 100%.

## Combate

### Dano de um golpe ou tiro de unidade

```
dano = dano base
     + pesquisa (Forja ×2 para quem é corpo a corpo; Flechas de ferro +1 por nível para o resto; aldeão e cerco não ganham)
     + bônus contra o tipo do alvo (o bônus "contra Cavaleiro" vale contra qualquer montado)
     + bônus contra construção (só cerco)
     + 12 se quem bate é corpo a corpo e o alvo é máquina de cerco
     × 1,2 (Lâminas de elite, só Campeão e Cavaleiro real)
     × altura (só onde há platô, veja abaixo)
     − armadura do alvo (Cota de malha: 1 por nível; só tropas, aldeão não tem)
mínimo 1
```

- **Carga:** o 1º golpe depois de correr **3 casas** sem ter batido há **8 s** dá **+18** no Lanceiro a cavalo e **+28** no Cavaleiro real.
- **Altura (v0.84.0, onde houver platô):** cada nível de diferença entre quem bate e o alvo muda o dano em **20%** (de cima +20% por nível, de baixo −20%; no máximo ±2 níveis). Vale para todo ataque de unidade (corpo a corpo ou à distância, contra unidade ou prédio), medido pela casa onde cada um está. Alcance e visão não mudam. Torre, Balista e Base não usam. Sem relevo, o fator é 1 (`HEIGHT.dmg` em `config.js`, `heightMul` em `combat.js`).
- **Catapulta:** quem está a até **1,2 casa** do alvo também leva metade do dano. A Bombarda não tem área.
- **Pedra resiste a tropa comum:** em Muralha de pedra, Portão de pedra, Torre e Balista, quem luta de perto causa **40%** do dano e quem atira causa **20%** (mínimo 1). Máquina de cerco, navio de cerco e Elefante de guerra causam o dano cheio. Base, Cidadela e o que é de madeira não mudam.
- **Aríete (`js/ariete.js`, `RAM`):** só bate em prédio, encostado nele; não ataca nem revida tropa. Tiro de tropa, Torre, Base, Posto e Cidadela tira no máximo **1** por flecha; Balista, máquinas de cerco e corpo a corpo (+12) causam o dano cheio. Os atiradores deixam o aríete por último ao escolher alvo.
- **Soldados no aríete:** até **4** soldados a pé (nem montado, aldeão, Monge ou Explorador): selecione a tropa e toque no aríete. Cada um dá **+15** de dano em prédio e **+0,08** de velocidade. Lá dentro ninguém os acerta, contam na população e não lutam. O botão Sair solta; se o aríete cai ou é convertido, eles saem vivos. Para subir num Transporte, o aríete se esvazia antes. A IA usa o aríete sempre vazio.
- **Cerco de perto:** Catapulta e Bombarda não atiram em tropa nem em bicho a menos de **3 casas** (`minRng`); trocam por outro alvo ao alcance ou, se a ordem foi sua, esperam ele se afastar. Com soldado inimigo encostado (menos de **1,5 casa**, `SIEGE_PIN`; Explorador e aldeão não contam), não atiram em nada, nem em prédio. Prédio não tem mínimo. Vale igual para a IA. Não vale para a Catapulta naval nem para a Balista.
- **Arqueiro a cavalo:** recarregando e com inimigo corpo a corpo a até **1,8 casa**, recua (para trás ou de lado) em vez de ficar parado.

### Construções que atiram

- Base (a partir da Era II), Torre, Balista, Cidadela e Posto avançado com Estacada atiram sozinhas no inimigo mais perto (a Balista prefere cerco, depois montados, depois o mais perto).
- Dano = dano do prédio + bônus contra o alvo + nível de Flechas de ferro − armadura do alvo (mínimo 1).
- O alcance é medido do centro do prédio e soma **1,5** ao alcance da tabela (Cidadela, por ser maior: 2,5) (+1 com Seteiras; no Posto também).

## Recuar e abrigos (v0.119.0, `js/abrigo.js`, números em `SHELTER`)

| Construção | Lugares | Flechas a mais (1 a cada 5 pessoas) |
|---|---|---|
| Base | 15 | até +3 (a tenda da Era I não atira: só esconde) |
| Posto avançado | 10 | até +2 (só com a Estacada) |
| Cidadela | 20 | até +4 (além da flecha que ela já atira vazia) |
| Torre | 3 | +1 com 3 pessoas (igual à dela, com as melhorias) |
| Balista | 3 | +1 com 3 pessoas: a flecha simples da Torre (alcance 6, dano 5, a cada 1,6 s), sem mexer no virote |

- **Torre e Balista só por ordem:** o Recuar não manda ninguém para elas e o Perigo passou não tira ninguém; a gente fica até você usar Soltar. A Torre de vigia não abriga. A IA não põe gente em torres, mas conta as flechas das suas ao decidir recuar.

- **Recuar** (sino vermelho no alto da tela, tecla **B**): todos os aldeões do mapa vão ao abrigo com vaga mais perto, sem limite de distância. Quem não cabe, ou está em outra ilha, continua trabalhando. Quem está a bordo de um Transporte não é chamado.
- **Perigo passou** (o mesmo botão): saem só os aldeões; cada um volta ao que fazia, com o que levava. Se o recurso acabou, procura outro igual por perto; se a obra acabou, volta à coleta de antes.
- **Abrigar** (com unidades selecionadas, depois toque no abrigo): aldeões e tropa a pé, também Explorador, Monge e Sacerdote. Montados, animais, máquinas e barcos não entram, nem quem leva uma relíquia. A tropa sai só pelo **Soltar**, no painel da construção (que solta todos).
- Dentro: não levam dano, não se curam e contam na população. Cada flecha a mais é igual à da construção. Um número pequeno ("7/15") aparece em cima só com gente dentro.
- Construção derrubada ou destruída: todos saem vivos ao lado dela. Perder a Base continua sendo perder a partida.

## Escolta de aldeões (`js/guarda.js`, números em `WARD`)

- Com aldeões selecionados e algum Guarda vivo, aparece **Escolta**: cada toque manda 1 Guarda livre (o mais perto) para cada aldeão, começando por quem tem menos. Tocar de novo manda mais. **Liberar** devolve os Guardas à Base. O aldeão escoltado mostra um escudo pequeno.
- O Guarda fica em volta do **lugar de trabalho** do aldeão (não o segue a cada entrega) e muda de lugar com ele. Aldeão abrigado: espera do lado de fora.
- Defende **todos** os aldeões seus que trabalham por ali: ataca inimigo visto a até 6 casas e quem bate num deles, e larga o alvo quando se afasta 8 casas do lugar.
- Até 6 casas de um aldeão seu: +3 de dano e 25% menos dano recebido. Aldeão com Guarda em serviço a até 2,5 casas leva **metade** do dano.
- O aldeão morreu: passa para outro a até 10 casas (o que tiver menos escolta); sem nenhum, volta à Base. Ordem direta no Guarda encerra a escolta.

### Quem luta sozinho

- A cada 0,5 s, tropa parada procura inimigo por perto e ataca; tropa que leva dano parada revida (conforme a postura).
- **Posturas** (botão Postura / tecla **V**, para soldados, arqueiros e cavalaria; a IA usa as mesmas): **Agressiva** persegue até o alvo morrer ou ficar inalcançável; **Defensiva** (padrão) persegue só até **8 casas** do posto (onde estava ao reagir), depois larga o alvo (6 s sem mirar nele de novo) e volta ao posto; **Manter** só bate no que está ao alcance e nunca sai do lugar; **Sem ataque** nunca ataca nem revida sozinha. Ordem direta de atacar vale sempre, sem limite nem volta. Se o alvo cai (ou a muralha rompe) com parte da tropa ainda a caminho, ela **segue até lá lutando** com o que encontrar (menos cerco, apoio e quem está em Manter ou Sem ataque). Máquina de cerco fica fora (já só atira ao alcance).
- **Prédio inimigo perto:** sem tropa inimiga por perto, a tropa parada (Agressiva e Defensiva) ataca sozinha o prédio inimigo à vista a até **4 casas** da borda (muralha, portão e fazenda não contam); se aparecer tropa inimiga, passa a lutar com ela. **Manter** só bate no prédio que está ao alcance; **Sem ataque** nunca. Máquina de cerco segue a regra dela (prédio ao alcance primeiro).
- **Alerta em marcha** (ordem de mover comum, posturas Agressiva e Defensiva): inimigo visto a até **6 casas** mostra um "!" sobre a unidade e a marcha continua; a até **3 casas**, ou se ela levar dano, luta e depois retoma o destino. **Retirada**: mover dado a unidade que luta ou levou dano nos últimos 3 s não alerta por 5 s. Manter e Sem ataque ignoram. O Explorador não reage.
- Tropas paradas a até **7 casas** de um aliado atacado vão socorrer.
- "Atacar movendo" (Q / ⚔ Atacar) e os atacantes da IA enfrentam o que acharem no caminho (até 6 casas), sempre como Agressiva.
- Sem caminho até o alvo por causa de muralha, a tropa ataca a peça de muralha ou portão que fica no caminho.
- Na escolha de alvo, tropa tem preferência: o aldeão conta como se estivesse 3 casas mais longe.

## Revolução e Defender (v0.132.0, `js/fuga.js`, números em `REVOLT`)

- **Revolução** é uma pesquisa da Base (Era II, 150 comida + 50 ouro). Vale para todos os aldeões do time, atuais e futuros. Eles continuam sendo aldeões.
- **Bônus** a até 6 casas de uma construção pronta sua (muralha e portão não contam): dano 4 em vez de 3 contra tropa e bicho (caçando, não muda) e leva 30% menos dano. Não soma com o corte do Guarda.
- **Defender** (aldeões selecionados): cada um ataca o inimigo mais perto que o time vê, a até 8 casas, **sem fugir**. Caindo o alvo, passa ao próximo; sem ninguém perto, volta ao que fazia. Persegue no máximo 8 casas. **Trabalhar** interrompe.
- Sem apertar o botão, nada muda: aldeão atacado continua fugindo. Ordem de andar encerra a defesa.
- A IA não usa (nem a pesquisa, nem o botão).

## Aldeão atacado (v0.124.0, `js/fuga.js`, números em `FLEE`)

- **Golpe de tropa ou navio:** o aldeão larga o trabalho e corre para o abrigo mais perto (Base, Posto avançado ou Cidadela), mas não entra: entrar é com o Recuar ou o Abrigar. Colegas a até 3 casas fogem junto. Se o inimigo estiver entre ele e o abrigo, corre para outro abrigo ou para o lado contrário; já ao lado do abrigo, dá a volta nele.
- **Volta sozinho** ao mesmo trabalho, com o que carregava, depois de 6 s sem inimigo de luta à vista a 7 casas dele e a 5 do lugar do trabalho.
- **Explorador ou aldeão inimigo:** só quem apanhou se defende, e depois volta ao trabalho.
- **Com um Guarda em serviço a menos de 2,5 casas**, ele segue trabalhando enquanto tiver pelo menos metade da vida; abaixo disso, foge. Os Guardas ficam segurando o lugar.
- **Sua ordem vale mais:** quem você mandou andar ou atacar não foge, e quem acabou de receber uma ordem segue nela por 10 s.
- Quem está no **Defender** não foge até acabar.
- Mordida de animal e flecha de construção não provocam fuga. A regra é a mesma para a IA, em todas as dificuldades.

## Cura

- **Monge:** cura **4 de vida por segundo** em uma tropa por vez, a até 2,5 casas (×1,5 com Ervas medicinais). Não luta.
- **Capela:** a cada 1 s, **+1 de vida** em toda unidade aliada a até 4 casas da borda dela que não levou dano há 5 s (×1,5 com Ervas medicinais).
- **Sacerdote:** cura **2 de vida por segundo** (alcance 2,5; ×1,5 com Ervas medicinais).

## Conversão

- O **Sacerdote** converte sozinho, a até **7 casas**, enchendo uma barra em cima do alvo (anel dourado no chão). Procura até 11 casas, mas só passa do alcance se houver tropa sua à frente dele.
- **Alvo** (botões do painel ou tecla T): Livre (a unidade mais cara por perto, nunca aldeão), Infantaria, Arqueiros, Cavalaria, Cerco ou Aldeões. Sem ninguém da classe por perto, ele só cura.
- **Ordem sua:** com só Sacerdotes (e Monges) selecionados, a ordem num inimigo converte aquele. Com o exército junto, a ordem é de ataque: a tropa mata o alvo e o Sacerdote vai atrás e converte outro.
- **O exército poupa o alvo:** na luta automática, a tropa fere quem está sendo convertido até **50% da vida** e para (vai em outro ou espera ao lado). Ataque por ordem sua continua até o fim. Torre, Balista e Base atiram nele só se não houver outro inimigo.
- **Retaguarda:** recua de inimigo corpo a corpo a menos de 3 casas (menos em ordem sua ou faltando menos de 3 s), não entra na briga para curar e volta ao posto ou retoma a marcha quando a luta acaba. Mover em combate é retirada: 5 s sem converter.
- Tempo = **8 s + custo total da unidade ÷ 10** (Aldeão 13 s, Lanceiro 16 s, Cavaleiro 19 s, Catapulta 35 s). Alvo abaixo de 50% de vida: 30% menos. Sem sorteio.
- Cada vez que o Sacerdote apanha, perde 25% do progresso. Alvo fora do alcance: a barra escorre e ele vai atrás. Alvo fora da vista: cancela.
- **Proteção:** o tempo se multiplica: Devoção ×1,5, Devoção II ×2, **terra consagrada** (unidade a até 8 casas do própria Catedral ou Capela prontos) ×2. Fervor de quem converte: ×0,75. O círculo dourado aparece ao selecionar ou colocar Catedral e Capela.
- A unidade troca de time com a vida que tinha, mesmo com a população cheia. Depois o Sacerdote descansa **20 s**.
- **Imunes:** animais domesticados, Carro de bois, Monge, Sacerdote, Explorador, Campeão, Cavaleiro real, Barco de pesca e toda construção.

## Muralhas e portões

- Paliçada e Muralha de pedra são peças de 1 casa, postas em linha (clique no começo e no fim). Máximo por traço: **24 / 40 / 64** peças (Pequeno / Médio / Grande). A prévia mostra peças e custo total.
- **Na diagonal:** o traço faz um trecho reto e um na diagonal, com uma quina só; **R / Girar** troca a quina de lado. Na diagonal as peças se tocam só pela ponta: ninguém passa entre elas, e uma linha diagonal gasta uma peça por casa andada nos dois eixos (antes, a escadinha gastava duas). Escadinhas de partidas salvas continuam como estavam.
- Portão simples e portão largo também vão na diagonal, em cima de peças em linha.
- Portão vai **em cima** de uma peça pronta da muralha certa (madeira na Paliçada, pedra na Muralha). Suas unidades passam, as do inimigo não.
- Portão largo vai no meio de **3 peças** prontas em linha e vira 3 portões que abrem juntos (a vida é de cada peça).
- A pesquisa **Muralhas de pedra** (Base, Era III) transforma toda paliçada e portão de madeira em pedra sem aldeões; depois disso a madeira some do menu.

## Névoa de guerra

- Você só vê o que suas unidades e prédios enxergam (visão em casas em [03-unidades.md](03-unidades.md) e [02-construcoes.md](02-construcoes.md)). O que já foi visto fica no mapa, mas sem as unidades.
- A névoa do jogador pode ser desligada na tela inicial. A IA sempre joga com névoa própria (ver [07-ia-e-dificuldades.md](07-ia-e-dificuldades.md)).
- **Prédio inimigo fora da vista** aparece como foi visto da última vez: vida, obra e era daquele momento. Se for destruído na névoa, continua aparecendo até você ver o lugar. Prédio feito na névoa só aparece quando for visto. Dá para clicar nele (para atacar), e o painel mostra o que você viu. A lembrança vai no save.
- **Defesas só atiram no que o dono vê agora:** Torre, Balista e Base escolhem alvo só entre as unidades em casas visíveis para o time (a visão de qualquer unidade ou prédio dele conta). Na prática, isso pesa na Balista com Seteiras (alcance 10,5 contra 9,5 de visão própria). A IA usa a visão dela, refeita a cada ~1 s. Sem névoa, vale tudo.

## Caminho depois que algo cai

- Quando um prédio, muralha ou portão some, quem está andando por um desvio que esse buraco pode encurtar refaz o caminho até o mesmo destino, e só troca se o novo for mais curto. Vale para unidade sozinha e para grupo. Quem está lutando já refaz o caminho a cada 1 s.

## Andar em grupo

- **Solto (padrão):** cada unidade vai pelo caminho mais curto, no próprio passo, e para numa casa própria em volta do clique (quem estava na frente fica na frente). Cavalo, elefante e máquina de cerco ocupam mais chão que a tropa a pé. **Ordem de marcha:** cavalaria corpo a corpo na frente, depois infantaria, atiradores montados (Arqueiro a cavalo, Laçador), atiradores a pé, Monge e Sacerdote, e o cerco por último. As casas de chegada seguem essa ordem; no caminho, quem é de trás e passou dos da frente alivia o passo (55%) até eles tomarem a dianteira, então a ordem vai se formando durante a marcha. Aldeão, Elefante de guerra, carro e animal manso não entram na ordem.

## Formações (2 ou mais militares, escolhidas no botão Formação)

| Formação | Como fica |
|---|---|
| Retângulo | corpo a corpo na frente, quem atira atrás (a IA usa sempre esta) |
| Linha | larga e rasa: todos na frente |
| Coluna | 2 de largura, em fila, seguindo o rastro do líder: boa para ponte e portão |
| Caixa | corpo a corpo por fora; arqueiros, cerco e monges no meio |
| Espalhada | vãos entre as unidades: a catapulta acerta menos gente |

- **O botão forma no lugar, na hora.** As próximas ordens de andar mantêm a vaga de cada um (virar o grupo para trás inverte os lados, sem cruzar). O grupo anda por um caminho só, a 90% da velocidade do mais lento, **sem contar o cerco** (Catapulta, Bombarda e Aríete vão atrás no próprio passo e ocupam a vaga deles quando chegam); em passagem estreita vira fila e depois se refaz.
- Ordem dada só a **parte** do grupo tira essa parte da formação. Grupo junto com unidades de fora anda solto, e o grupo continua formado. Apertar o botão de novo forma todos.
- Aldeões e barcos não entram em formação.

## Mapas

| Tamanho | Casas | População máx. | Traço de muralha | Zoom mais afastado |
|---|---|---|---|---|
| Pequeno | 48×48 | 70 | 24 | 0,45 |
| Médio | 96×96 | 120 | 40 | 0,32 |
| Grande | 192×192 | 200 | 64 | 0,25 |

- O mapa é gerado pela semente (lagos, matas, conforme o tipo), e o terreno escolhido em Nova partida. No **Justo** (padrão) é **espelhado**: perto de cada Base há os mesmos frutos, ouro, matas e pedra (4 blocos atrás de cada Base). No meio, ouro, frutas e pedra se repetem por blocos de 48 e também são espelhados. Ou seja, os dois lados têm exatamente os mesmos recursos.
- No **Livre** nada sai em par: água, matas, ouro, frutas, pedra, baús, guardiões e cardumes são sorteados para cada lado, em lugares diferentes a cada mapa. A quantidade de ouro, frutas e pedra é a mesma, e o jogo recusa o mapa em que um lado tem mais de 25% de árvores a mais a até 18 casas da Base, ou em que a caminhada média até o ouro, as frutas ou a pedra é mais de 20% maior (tenta a semente seguinte).
- Unidades e animais têm o desenho completo em qualquer zoom.

### Tipos de mapa

Escolhido na tela inicial junto do tamanho (`MAP_TYPES` em `js/map.js`). A água é a média de 6 sementes medida no código da v0.84.0 (varia de mapa para mapa); detalhes de código do mapa e de cada tipo em [08-modos-e-controles.md](08-modos-e-controles.md).

| Tipo | Letra | Como é | Água 48 / 96 / 192 |
|---|---|---|---|
| Lagos | — | o mapa de sempre (não mudou desde as versões antigas) | 12% / 18% / 19% |
| Planície | A | aberta, poucas poças (lago mínimo de 15 casas) e mata esparsa | 4% / 5% / 5% |
| Deserto | D | chão de areia com manchas de grama (mínimo 25 casas), quase sem água, recursos poucos e mais longe, árvores de deserto | 0,4% / 0,2% / 0,3% |
| Rio | R | um rio com meandros entre as Bases, com pontes prontas; lagos de 5 a 20 casas; no 192 há 2 rios extras | 11% / 8% / 15% |
| Relevo | H | platôs com paredão e rampas (2 níveis em todos os tamanhos: o tipo Relevo sempre tem o 3º andar); dá bônus de altura | 2% / 3% / 3% |
| Montanhas | Y | serras de 3, 6 ou 9 casas, sempre presentes | — |
| Ravinas | K | fendas no chão, sempre presentes | — |
| Floresta densa | F | mata fechada: clareiras com as jazidas, ligadas por passagens de cerca de 3 casas; cada Base com 2 saídas ou mais (raramente elas se juntam numa só) | 1% / 2% / 2% |
| Ilhas | I | cada Base na sua ilha, com ilhas sem dono no meio; só se atravessa de Transporte | 29% / 40% / 38% (48 / 96 / 192) |
| Nilo | V | um rio largo entre as Bases, em qualquer ângulo (inclinado até ±40° e o mapa todo girado em quartos de volta: Bases em cima e embaixo ou dos lados), com 2 pontes perto das pontas (4 no mapa 192), margem verde, savana e deserto atrás; palmeiras na beira | 25% / 17% / 12% (areia: 18% / 45% / 63%) |
| Mar (forma sorteada) e Ilhas | S, M, T, C, B, E, N | água que nasce na borda do mapa; permite Doca e pesca | de 13% (Estreito) a 38% (Península) |

- **Relevo solto:** nos outros tipos (menos Floresta densa e Ilhas), cerca de 6 em cada 10 partidas ganham um ou poucos platôs de 1 nível (até 2, 4 ou 8 no Pequeno, Médio e Grande), com as mesmas regras de paredão e rampa. A semente decide se há relevo; se ele não couber ou fechar alguma passagem a pé, o jogo procura outra semente do mesmo sorteio (`findMap` em `map.js`). No Justo é espelhado. Tutorial, campanha e vitrine ficam planos.
- **Montanhas e ravinas:** ninguém atravessa andando nem constrói em cima; sempre sobra passagem a pé. Aparecem sempre nos tipos Montanhas e Ravinas e em 2 de cada 10 partidas nos outros (menos Relevo, Floresta densa e Ilhas). **Tiro e conversão:** por cima de ravina, qualquer atirador; de montanha de 3 casas, alcance 4 ou mais; de 6 casas, 7 ou mais; de 9 casas, ninguém. O alcance ainda precisa chegar ao alvo. Ninguém escolhe sozinho um alvo que não dá para acertar do outro lado (`serra.js`). A visão da névoa não é bloqueada.
- **Relevo:** o topo de um platô tem 1 nível de altura (ou 2). O **paredão** em volta é rocha bloqueada (ninguém passa nem constrói) e as **rampas** de 3 casas que cortam o paredão são andáveis, e nelas só se constrói muralha e portão. Recursos e árvores podem estar no topo. O bônus de altura de combate está em "Combate" acima.
- **Floresta densa (v0.122.0):** árvore em toda casa fora das clareiras (57% / 69% / 72% do mapa). As **passagens são reservadas**: nelas só se constrói muralha e portão, que podem fechá-las; o inimigo precisa quebrar a muralha ou dar a volta. Cortar árvores abre caminho novo. A IA também não constrói onde fecharia a própria saída; o jogador pode. `G.lane` (vai no save), `carveWoods` em `map.js` e `passagem.js`.
- **Clareira escondida (Floresta densa, v0.123.0):** 4 jazidas de ouro (400 cada) no meio da mata, sem passagem até elas; há 2 / 6 / 20 no mapa de 48 / 96 / 192, metade para cada lado (no Justo, em pares iguais; no Livre, em lugares sorteados a distâncias parecidas da Base). Só se chega cortando árvores (2 a 4 de espessura no ponto mais fino; 5 aldeões com Depósito ao lado levam cerca de 1 minuto). Ordem de colher ouro ainda cercado mostra um aviso, e ninguém vai para lá sozinho. A IA ignora o ouro cercado, mas usa o que já tiver sido aberto. Nenhum animal ou baú nasce lá dentro; no Livre, raramente, um baú abre a clareira. `hideGlades` em `map.js`, `shutIn` em `passagem.js`.
- **Ponte** (Rio): casa andável já pronta no mapa; só muralha e portão podem ser construídos nela.
- **Mar:** pesca com Doca e Barco de pesca (ver [02-construcoes.md](02-construcoes.md#doca-e-pesca)). Só a água grande (mar de 20+ casas ou lago/rio fechado de 60+) tem cardume.

## Caminhos de terra

Só desenho, não mudam velocidade nem regra. Onde aldeões trabalham por 90 s nasce um caminho da Base (passando pelo Depósito junto do ponto) até lá. Teto por time: 2 de árvore, 1 de ouro, 1 de pedra e 2 de fazendas ou poços. Depois de 3 minutos sem ninguém, a grama volta. O caminho inimigo só muda onde você está vendo. Números em `js/trilhas.js`.
