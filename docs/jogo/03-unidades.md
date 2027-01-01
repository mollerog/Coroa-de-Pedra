# 03 · Unidades

"Era" = a partir de qual era dá para treinar (a do prédio ou a da própria unidade, a que for maior). Velocidade em casas por segundo; alcance e visão em casas; recarga em segundos entre ataques.

## Tabela geral

| Unidade (tipo interno) | Onde | Era | Custo | Treino (s) | Vida | Vel. | Dano | Alcance | Recarga | Visão | Bônus de dano |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Aldeão (`villager`) | Base | I | 50 comida | 10 | 25 | 1,6 | 3 | 1 | 1,2 | 6 | — |
| Explorador (`scout`) | Base | I | 60 comida | 14 | 50 | 2,7 | 3 | 1 | 1,2 | 12 | — |
| Lanceiro (`soldier`) | Quartel | II | 60 comida + 20 madeira | 14 | 70 | 1,45 | 6 | 1 | 1,0 | 6,5 | +14 vs montados |
| Espadachim (`swordsman`) | Quartel | III | 60 comida + 40 ouro | 16 | 80 | 1,4 | 8 | 1 | 1,2 | 6,5 | +8 vs Arqueiro, Escaramuçador, Besteiro e Arcabuzeiro |
| Arqueiro (`archer`) | Campo de arqueiros | II | 30 comida + 40 madeira | 12 | 35 | 1,5 | 6 | 5 | 1,4 | 8 | +6 vs Lanceiro, +4 vs Arqueiro a cavalo |
| Escaramuçador (`skirmisher`) | Campo de arqueiros | II | 25 comida + 35 madeira | 12 | 40 | 1,5 | 3 | 5 | 1,6 | 8 | +4 vs Arqueiro, Besteiro e Arcabuzeiro, +3 vs Arqueiro a cavalo |
| Besteiro (`crossbow`) | Campo de arqueiros | III | 35 comida + 45 madeira + 25 ouro | 18 | 45 | 1,35 | 11 | 5 | 2,4 | 8 | +8 vs montados |
| Arcabuzeiro (`arquebus`) | Campo de arqueiros | V | 70 comida + 70 ouro | 20 | 60 | 1,35 | 17 | 6 | 2,8 | 8 | +6 vs montados |
| Cavaleiro (`cavalry`) | Estábulo | III | 60 comida + 50 ouro | 18 | 90 | 2,3 | 7 | 1 | 1,1 | 7 | +6 vs Arqueiro, Escaramuçador e Arqueiro a cavalo |
| Arqueiro a cavalo (`horsearcher`) | Estábulo | III | 50 madeira + 70 ouro | 22 | 60 | 2,0 | 4 | 4 | 1,6 | 8 | — |
| Lanceiro a cavalo (`lancer`) | Estábulo | IV | 70 comida + 60 ouro | 22 | 100 | 2,4 | 6 (+18 na carga) | 1 | 1,3 | 7 | — |
| Campeão (`champion`) | Cidadela | IV | 140 comida + 160 ouro | 35 | 220 | 1,65 | 13 | 1 | 1,0 | 7 | +6 vs Arqueiro, Escaramuçador, Besteiro e Arcabuzeiro |
| Cavaleiro real (`royalknight`) | Cidadela | V | 160 comida + 240 ouro | 42 | 180 | 2,9 | 11 (+28 na carga) | 1 | 1,1 | 7 | +8 vs Arqueiro, Escaramuçador e Arqueiro a cavalo |
| Elefante de guerra (`warelephant`) | Cercado | IV | 200 comida + 100 ouro + 1 domesticado | 35 | 340 | 1,2 | 14 | 1 | 1,8 | 7 | pisão: metade do dano a até 1 casa do alvo |
| Elefante domesticado (`tameelephant`) | (domesticar) | III | — | — | 300 | 1,1 | 0 | — | — | 5 | — |
| Camelo de guerra (`warcamel`) | Cercado (só no Deserto) | III | 60 comida + 40 ouro + 1 camelo domesticado | 18 | 75 | 2,25 | 3 | 1 | 1,1 | 7 | +14 vs montado |
| Camelo domesticado (`tamecamel`) | (domesticar) | III | — | — | 75 | 1,5 | 0 | — | — | 5 | — |
| Carro de bois (`oxcart`) | Cercado (só na Planície) | III | 75 madeira + 1 búfalo domesticado | 18 | 160 | 1,1 | 0 | — | — | 6 | — |
| Búfalo domesticado (`tamebuffalo`) | (domesticar) | III | — | — | 120 | 1,2 | 0 | — | — | 5 | — |
| Ovelha domesticada (`tamesheep`) | (domesticar) | II | — | — | 22 | 1,3 | 0 | — | — | 4 | — |
| Cabra domesticada (`tamegoat`) | (domesticar) | II | — | — | 24 | 1,3 | 0 | — | — | 4 | — |
| Urso de guerra (`warbear`) | Casa das Feras | IV | 160 comida + 80 ouro + 1 urso domado | 28 | 340 | 1,35 | 10 | 1 | 1,5 | 7 | aguenta muito |
| Leão de guerra (`warlion`) | Casa das Feras | IV | 160 comida + 100 ouro + 1 leão domado | 28 | 190 | 2,1 | 13 | 1 | 1,2 | 7 | ruge |
| Tigre de guerra (`wartiger`) | Casa das Feras | IV | 140 comida + 110 ouro + 1 tigre domado | 28 | 150 | 2,1 | 13 | 1 | 1,0 | 7 | invisível até 4 casas; bote de +30 |
| Pantera de guerra (`warpanther`) | Casa das Feras | IV | 140 comida + 90 ouro + 1 pantera domada | 28 | 120 | 2,5 | 10 | 1 | 0,9 | 8 | invisível até 2,5 casas; +8 vs atiradores, Monge e Sacerdote, +6 vs Aldeão |
| Crocodilo domado (`tamecroc`) | (domar, só Egito) | IV | — | — | 170 | 1,4 | 14 | 1,2 | 1,8 | 5 | só na água; invisível até 3 casas |
| Hipopótamo domado (`tamehippo`) | (domar, só Egito) | IV | — | — | 380 | 1,1 | 14 | 1,2 | 2,0 | 5 | só na água; +20 vs barco; máx. 1 |
| Feras domadas (`tamebear`, `tamelion`, `tametiger`, `tamepanther`) | (domar) | IV | — | — | como a selvagem | — | 0 | — | — | — | — |
| Galé (`galley`) | Doca | II | 130 madeira | 20 | 110 | 2,2 | 8 | 5 | 1,8 | 8 | — |
| Navio de fogo (`fireship`) | Doca | III | 80 madeira + 50 ouro | 20 | 170 | 2,6 | 11 | 2 | 1 | 8 | só ataca barcos e a Doca |
| Catapulta naval (`siegeship`) | Doca | IV | 220 madeira + 120 ouro | 36 | 150 | 1,5 | 10 (+90 em prédio) | 7 | 4,5 | 8 | área 1,2 casa (metade do dano) |
| Transporte (`transport`) | Doca | III | 150 madeira | 25 | 140 | 2,0 | 0 | — | — | 7 | leva 10 (20 e 30 com pesquisa) |
| Barco de pesca (`fishboat`) | Doca | II | 60 madeira | 12 | 60 | 2,0 | 0 | — | — | 7 | — |

No Egito a Doca é o **Porto do Nilo** e os barcos têm desenho próprio, com os mesmos números. O navio de cerco é a **Torre flutuante** (com a pesquisa, Torre flutuante real), que atira flechas.
| Monge (`healer`) | Capela | III | 40 comida + 60 ouro | 16 | 30 | 1,5 | 0 (cura 4/s) | 2,5 | — | 6 | — |
| Guarda (`warden`) | Base | II | 50 comida + 40 madeira | 14 | 70 | 1,7 | 5 (+3 perto de aldeão seu) | 1 | 1,2 | 6,5 | leva 25% menos dano perto de aldeão seu |
| Templário (`templar`) | Capela | III | 60 comida + 40 ouro | 16 | 95 | 1,5 | 6 (+7 em guardião de relíquia) | 1 | 1,2 | 6,5 | leva 25% menos dano a até 8 casas de uma Capela sua com relíquia |
| Sacerdote (`priest`) | Templo | IV | 70 comida + 130 ouro | 30 | 40 | 1,4 | 0 (cura 2/s) | 7 (conversão) | — | 8 | — |
| Aríete (`ram`) | Oficina de cerco | III | 180 madeira + 40 ouro | 28 | 320 | 0,9 (até 1,22) | 2 (+88 em prédio; até +148 com 4 dentro) | 1 | 5 | 6 | flecha tira 1; leva 4 soldados |
| Catapulta (`catapult`) | Oficina de cerco | IV | 180 madeira + 90 ouro | 30 | 90 | 0,85 | 9 (+55 em prédio) | 7 | 4,5 | 7 | área 1,2 casa (metade do dano) |
| Bombarda (`bombard`) | Oficina de cerco | V | 160 madeira + 220 ouro | 36 | 130 | 0,7 | 12 (+140 em prédio) | 8 | 5,5 | 8 | — |

Todas ocupam **1 de população**, menos o Elefante de guerra (**3**), as feras de guerra, o crocodilo e o hipopótamo domados (**2**) e o domesticado (**0**).

## O triângulo e os contras

- **Lanceiro** vence **Cavaleiro** (e todo montado: o bônus "contra Cavaleiro" vale para Cavaleiro, Arqueiro a cavalo e Lanceiro a cavalo).
- **Cavaleiro** vence **Arqueiro** e **Arqueiro a cavalo**.
- **Arqueiro** vence **Lanceiro** e **Arqueiro a cavalo**.
- Duelos 5 contra 5 medidos quando a cavalaria nova entrou (v0.43.0): Arqueiro e Cavaleiro vencem o Arqueiro a cavalo, que vence o Lanceiro; o Lanceiro vence o Lanceiro a cavalo, que vence Arqueiro e cerco e empata com o Cavaleiro.
- Tropa **corpo a corpo** tira **+12** de dano em máquinas de cerco.
- O texto curto que o jogo mostra na primeira vez que você treina cada tropa vem do campo `strong` de cada unidade.

**Escaramuçador (Era II, sem ouro):** a resposta barata a quem atira. Medido com o mesmo gasto (840 de cada lado, 12 lutas): vence 12 em 12 contra Arqueiro (também veterano e longo), Besteiro, Arcabuzeiro e Arqueiro a cavalo, e perde 12 em 12 para Lanceiro, Guarda, Cavaleiro e Espadachim. Não evolui por pesquisa.

## Tropas que evoluem

A pesquisa é feita no prédio que treina a tropa e vale para o time todo, inclusive para quem já está no mapa (ganha a vida a mais; o dano levado continua). Muda o nome, a vida, o ataque ou o alcance; preço, velocidade, recarga e bônus não mudam. Os números somam com o Ferreiro. Tabela no código: `TROOPS` (`js/config.js`); nível do time: `troopTier`/`troopStats` (`js/state.js`).

| Tropa | Nível | Era | Vida | Ataque | Alcance |
|---|---|---|---|---|---|
| Lanceiro | (início) | II | 70 | 6 | 1 |
| | Piqueiro (`longspear`) | III | 85 | 6 | 1 |
| | Alabardeiro (`halberd`) | IV | 100 | 7 | 1 |
| Arqueiro | (início) | II | 35 | 6 | 5 |
| | Arqueiro veterano (`veteran`) | III | 45 | 6 | 5 |
| | Franco-arqueiro (`longbow`) | IV | 45 | 6 | 6 |
| Espadachim | (início) | III | 80 | 8 | 1 |
| | Espadachim pesado (`heavysword`) | IV | 100 | 10 | 1 |
| Besteiro | (início) | III | 45 | 11 | 5 |
| | Besteiro pesado (`heavycrossbow`) | IV | 60 | 14 | 5 |
| Cavaleiro | (início) | III | 90 | 7 | 1 |
| | Cavaleiro pesado (`barding`) | IV | 125 | 8 | 1 |
| Elefante de guerra | (início) | IV | 340 | 14 | 1 |
| | Elefante encouraçado (`elearmor`) | IV | 425 | 14 | 1 |
| | Elefante real (`tusks`) | V | 425 | 18 | 1 |

Tropa convertida pelo Sacerdote passa ao nível do novo dono, com a mesma % de vida. Não evoluem: Arcabuzeiro, Arqueiro a cavalo, Lanceiro a cavalo e as elites.

## Uma por uma

### Aldeão
- Nascem alternando aparência masculina e feminina (só visual; mesmos números).
Coleta, constrói, conserta. Pode atacar (dano 3), mas não recebe pesquisa de Ferreiro e não tem armadura; a única que ajuda na luta é a Revolução, na Base (ver [01-mecanicas.md](01-mecanicas.md)). Fica mais rápido com Carrinho de mão (+10%) e Carroça (+10% de novo). Tem uma profissão: **Coletor** (padrão), **Construtor** ou **Caçador**.

### Guarda

Escolta aldeões. Regras em [01-mecanicas.md](01-mecanicas.md) (Escolta de aldeões). Longe deles perde para o Lanceiro em número igual. A IA não usa.

### Explorador
Cavaleiro leve: o mais rápido do jogo (2,7) e a maior visão (12). Os dois lados começam com 1. Quase não luta. **Não conta como montado** (não leva o bônus contra montados e não ganha Ferraduras). O do Vermelho nunca luta e foge; o seu luta se mandado (ver [06-azul-e-vermelho.md](06-azul-e-vermelho.md)).

**Explorar sozinho (v0.60.0, `js/explorar.js`; botão **Explorar** ou tecla **X**, só com a névoa ligada):** revela o mapa aos poucos, em anéis a partir da sua Base (16 casas, +8 a cada anel acabado), indo ao ponto não visto mais perto (grade de 6 casas, 4 s parado em cada). Nunca escolhe destino a menos de 15 casas de prédio inimigo conhecido (Torre/Balista: alcance + 8) nem perto de tropa vista ou de onde foi atacado. Tropa inimiga a ≤ 9 casas: cancela o passo e volta à Base; a ≤ 6 casas ou ao levar dano: volta à Base, espera 45 s e retoma, com o lugar proibido por 3 min; atacado 2 vezes em 5 min: desliga. Qualquer ordem sua desliga; nesse modo ele não ataca. Ao acabar o que dá para explorar, volta e avisa.

### Lanceiro (`soldier`)
Infantaria barata contra montados (+14). Evolui para Piqueiro e Alabardeiro.

### Arqueiro
Tiro a 5 casas, forte contra Lanceiro. Evolui para Arqueiro veterano e depois para Franco-arqueiro (no Egito, Arco longo medjai).

### Arcabuzeiro
Elite da Era V: tiro fortíssimo (17) e lento (2,8 s), +6 contra montados.

### Cavaleiro
Rápido e resistente, forte contra arqueiros. Evolui para Cavaleiro pesado. Ferraduras: +15% de velocidade.

### Arqueiro a cavalo
Atira a 4 casas e **recua** de quem luta de perto enquanto recarrega. Forte contra Lanceiro e infantaria lenta; fraco contra Arqueiro, Cavaleiro e Catapulta.

### Lanceiro a cavalo
**Carga:** depois de correr 3 casas sem ter batido há 8 s, o primeiro golpe dá +18. O desenho abaixa a lança quando a carga está pronta. Bom contra arqueiros, cerco e aldeões; fraco contra Lanceiro e em luta parada.

### Elites (Campeão e Cavaleiro real)
Versões fortes das tropas comuns, feitas na Cidadela. **No máximo 5 vivas de cada tipo por time**, contando as que ainda estão na fila (o botão mostra "n/5"). Valem a Forja e a Armadura do Ferreiro e (o Cavaleiro real) as Ferraduras. O Cavaleiro real tem a mesma carga do Lanceiro a cavalo (+28, corre 3 casas, descansa 8 s). Contras: cerco e tiro em massa para o Campeão; Lanceiro, Balista, Besteiro e Arcabuzeiro para o Cavaleiro real. Números são palpites da v0.70.0, a calibrar.

### Galé
Navio de guerra da Doca (`js/navio.js`, números em `GALLEY`). As pesquisas da Doca sobem o nível de todas, inclusive as que já existem; o preço fica em 130 de madeira.

| Nível | Era | Vida | Dano | Alcance | Recarga | Velocidade |
|---|---|---|---|---|---|---|
| Galé | II | 110 | 8 | 5 | 1,8 | 2,2 |
| Galé de guerra | III | 170 | 11 | 6 | 1,8 | 2,3 |
| Galeaça | IV | 240 | 15 | 7 | 1,8 | 2,3 |

- **Mira sozinha:** Galé inimiga, depois Barco de pesca; tropa e prédio na margem só se já estiverem ao alcance. As posturas valem como nas tropas. Atacar movendo e grupo funcionam; não usa formação (cada uma vai para uma vaga a 2 casas da outra).
- **Conserto grátis:** parada a até 2,5 casas da própria Doca e 8 s sem levar dano, recupera 3 de vida/s. Clicar na sua Doca com a Galé manda ela para lá. Monge não cura navio e Sacerdote não converte.
- **Não usa o Ferreiro** (nem ataque nem armadura). Em terra, quem a para é Torre, Balista e atirador; corpo a corpo só a acerta colada na margem e nunca a persegue.

### Navio de fogo
Na França é um barco de lança de fogo e braseiros; no Egito, o desenho próprio. 
Navio de luta de perto (`js/navio.js`, números em `FIRE_SHIP`). A pesquisa Navio de fogo pesado vale também para os que já existem; o preço não muda.

| Nível | Era | Vida | Dano | Alcance | Recarga | Velocidade |
|---|---|---|---|---|---|---|
| Navio de fogo | III | 170 | 11 | 2 | 1 | 2,6 |
| Navio de fogo pesado | IV | 240 | 15 | 2 | 1 | 2,6 |

- **Só ataca barcos e a Doca.** Tropa, torre, Base e outros prédios ele ignora, mesmo com ordem sua (aparece um aviso), e não revida quem atira de terra.
- **Mira sozinho** como a Galé, procurando a até 5 casas mais a folga da postura; em Manter posição só solta fogo no que encosta. Conserto grátis na Doca, grupo e atacar movendo funcionam como na Galé.
- **Contas (32 lutas cada, simuladas, sem ninguém controlando):** 4 contra 4 Galés de guerra vence sempre, com 2,3 de sobra; 4 contra 6 perde sempre; 3 com 3 Galés vence 6 Galés sempre. Os mesmos resultados saem com o pesado contra Galeaças. Sem a pesquisa, 4 perdem sempre para 4 Galeaças.
- **Contras:** número maior de Galés, Torre e Balista.

### Catapulta naval (navio de cerco)
Destrói prédio perto da água (`js/navio.js`, números em `SIEGE_SHIP`). A pesquisa Navio-canhão troca a catapulta por um canhão em todas, inclusive as que já existem; o preço não muda.

| Nível | Era | Vida | Dano | Em prédio | Alcance | Recarga | Velocidade |
|---|---|---|---|---|---|---|---|
| Catapulta naval | IV | 150 | 10 | +90 | 7 | 4,5 | 1,5 |
| Navio-canhão | V | 220 | 14 | +150 | 8 | 5 | 1,6 |

- **Mira sozinha** como a máquina de cerco de terra: só no que já está ao alcance, prédio primeiro (também muralha e portão), sem perseguir. Não tem postura. Atacar movendo, grupo e conserto grátis na Doca funcionam como na Galé.
- **Contras:** Galé (até a do 1º nível vence sozinha), Balista (+40) e corpo a corpo colado na margem (+12). Precisa de escolta.
- **Alcance:** igual ao da Catapulta (7) e da Bombarda (8) de terra. No Litoral a Base fica a cerca de 8,5 a 10 casas da água e não é alcançada; no mapa Lagos, às vezes há lago a 7,4 casas da Base e o Navio-canhão chega nela.

### Transporte
Leva tropa e aldeões pela água (`js/transporte.js`, números em `TRANSPORT`). Não luta. As pesquisas da Doca sobem o nível de todos, inclusive os que já existem.

| Nível | Era | Lugares | Vida | Velocidade |
|---|---|---|---|---|
| Transporte | III | 10 | 140 | 2,0 |
| Transporte grande | IV | 20 | 220 | 2,1 |
| Nau de transporte | V | 30 | 320 | 2,2 |

- **Lugares:** cada unidade ocupa 1; máquina de cerco ocupa 3. Barco não entra. Quem está a bordo continua contando na população.
- **Embarcar:** selecione a tropa e toque no Transporte. Ele encosta na margem mais perto dela e todos sobem, um a cada 0,15 s. Outra ordem cancela o embarque de quem a recebeu.
- **Desembarcar:** com ele selecionado, toque em terra: encosta na margem com espaço mais perto dali, todos descem e andam até o ponto. O botão Descer usa a margem mais perto do navio.
- **Afundou:** todos a bordo morrem. Leve Galés de escolta.
- Conserto grátis na Doca, como a Galé. Monge não cura e Sacerdote não converte.

### Barco de pesca
Só anda na água e não luta; Galé, atirador, torre e Base inimigos acertam o barco que passar ao alcance (ninguém em terra o persegue). Pesca cardume e leva a comida à Doca; pesquisas dele ficam na Doca (Redes de linho, Casco largo, Velas de pano, Viveiro, Pesca de arrasto; ver [02-construcoes.md](02-construcoes.md#doca-e-pesca)). Não conta como tropa (`support`).

### Monge
Não luta. Cura uma tropa por vez, 4 de vida por segundo (6 com Ervas medicinais). Com o Monge selecionado, clique direito numa tropa ferida para mandar curar.

### Sacerdote
Não luta. Converte sozinho uma unidade inimiga por vez para o seu time, da classe que você escolher (ver Conversão em 01) e cura 2 de vida por segundo. **No máximo 2 vivos por time**, contando a fila.

### Animais domesticados
Só andam e obedecem: não lutam, não são convertidos e podem ser mortos. Ficam fora do botão Exército, do Atacar movendo e das ordens de ataque (o mesmo vale para o Carro de bois e o de burro); andam só quando você seleciona e manda. Selecione e clique na construção: elefante, camelo e búfalo vão no Cercado; ovelha e cabra, no Aprisco. Ver Domesticar em 10.

### Elefante de guerra
Lento e forte contra grupos: o pisão fere quem está em volta do alvo. Conta como **montado**, então Lanceiro (e Arcabuzeiro, Balista) tem bônus contra ele. No Transporte ocupa 3 lugares, como uma máquina de cerco. Lutas simuladas com o mesmo gasto (1500 de cada lado, campo aberto, Ferreiro 2, 10 lutas): vence Espadachim, Arqueiro, Besteiro, Cavaleiro, Lanceiro a cavalo e Campeão 10 em 10; perde para Lanceiro e Arqueiro a cavalo 10 em 10, mesmo no nível máximo. A conta não inclui o trabalho de domesticar.

### Feras de guerra
Máximo de **2 de cada** por jogador, contando domadas soltas, guardadas, em tropa e em doma. Não são montadas (o bônus do Lanceiro não vale) nem podem ser convertidas. Código em `js/feras.js`.
- **Urso:** aguenta dano na frente. Só perde para o Lanceiro (ganhou 2 em 8); com o Espadachim é parelho (6 em 8).
- **Leão:** na luta, com montado inimigo a até 5 casas, ruge (a cada 20 s): eles causam 35% menos dano por 8 s. Perde para Lanceiro e Espadachim.
- **Tigre:** o inimigo só o vê a 4 casas (ou depois de bater ou apanhar, por 4 s). O primeiro golpe ao sair do esconderijo dá +30. Perde para infantaria e Elefante de guerra.
- **Pantera:** o inimigo só a vê a 2,5 casas. Caça atirador, Monge, Sacerdote e aldeão. Perde para todo o resto que luta de perto.
- Lutas simuladas: 4 feras contra o mesmo gasto (sem contar a comida da doma), Era IV, Ferreiro 2, 8 lutas por par.

### Camelo de guerra
Caçador de cavalaria. Também é **montado**, então Lanceiro, Besteiro, Arcabuzeiro e Balista têm bônus contra ele. Lutas simuladas com o mesmo gasto (1200 de cada lado, campo aberto, Eras III, IV e V com Ferreiro 1, 2 e 3, 8 lutas cada): vence Cavaleiro, Arqueiro a cavalo, Lanceiro a cavalo, Cavaleiro real e Arcabuzeiro 8 em 8; perde para Lanceiro, Espadachim, Arqueiro e Besteiro 8 em 8. A conta não inclui o trabalho de domesticar.

### Carro de bois
Ponto de entrega que anda: os aldeões entregam nele qualquer recurso, como num Depósito, se for o ponto mais perto. Mande-o para o lado da mata ou da mina; se ele andar, quem está levando carga vai atrás. Não luta, pode ser morto, ocupa 1 de população e 3 lugares no Transporte. Medido: 8 aldeões na mata longe da Base juntaram 330 de madeira em 3 min sem nada por perto, 1210 com o carro ao lado e 1210 com um Depósito.

### Aríete
Encosta e arromba prédio, muralha e portão. Quase não sente flecha, mas 5 soldados de perto o derrubam em uns 4 a 10 s: precisa de escolta. Até 4 soldados a pé dentro (regras em 01). Parado, bate no prédio inimigo perto dele. Tempo para derrubar, vazio e com 4: Muralha de pedra 36 e 21 s, Portão de pedra 56 e 31 s, Torre 21 e 10 s, Balista 61 e 36 s. Sem pesquisa própria; o desenho muda por era (couro, tábuas com ferro, chapas).

### Catapulta
Destrói prédios (+55) e acerta grupos (metade do dano a até 1,2 casa do alvo). Indefesa de perto: não atira em tropa a menos de 3 casas e trava com soldado inimigo encostado. Contrapeso: alcance 7 → 8. A sua, parada, só atira no que está ao alcance, prédio primeiro.

### Bombarda
Arrasa muralhas e castelos (+140 em prédio), sem área. Lenta e indefesa de perto (mesma regra da Catapulta).

## Quais pesquisas valem para cada unidade

| Unidade | Forja (+2/nível) | Flechas de ferro (+1/nível) | Cota de malha (−1/nível) | Outras |
|---|---|---|---|---|
| Aldeão | — | — | — | Carrinho de mão, Carroça (velocidade e carga) |
| Explorador | ✔ (é corpo a corpo) | — | ✔ | — |
| Lanceiro | ✔ | — | ✔ | Evolução (Piqueiro, Alabardeiro), Treino de recrutas |
| Guarda | ✔ | — | ✔ | — |
| Espadachim | ✔ | — | ✔ | Evolução (Espadachim pesado), Treino de recrutas |
| Arqueiro | — | ✔ | ✔ | Evolução (Arqueiro veterano, Franco-arqueiro) |
| Besteiro | — | ✔ | ✔ | Evolução (Besteiro pesado) |
| Arcabuzeiro | — | ✔ | ✔ | — |
| Cavaleiro | ✔ | — | ✔ | Ferraduras (+15% vel.), evolução (Cavaleiro pesado) |
| Arqueiro a cavalo | — | ✔ | ✔ | Ferraduras |
| Lanceiro a cavalo | ✔ | — | ✔ | Ferraduras |
| Campeão | ✔ | — | ✔ | Couraça de elite (+25% vida), Lâminas de elite (+20% dano) |
| Cavaleiro real | ✔ | — | ✔ | Ferraduras, Couraça de elite, Lâminas de elite (+20% dano e carga) |
| Monge | — | — (não ataca) | ✔ | Ervas medicinais (cura ×1,5) |
| Sacerdote | — | — (não ataca) | ✔ | Ervas medicinais (cura ×1,5) |
| Aríete | — | — | ✔ | — |
| Catapulta | — | — | ✔ | Contrapeso (+1 alcance) |
| Bombarda | — | — | ✔ | — |

A regra no código é: Forja vale para todo corpo a corpo que não é aldeão nem cerco; Flechas de ferro vale para todo o resto que não é aldeão nem cerco; Cota de malha vale para toda unidade que não é aldeão. Por isso o Explorador ganha Forja e o Arcabuzeiro e o Besteiro ganham Flechas de ferro (os textos do jogo dizem isso desde a v0.44.1). **Treino de recrutas** só acelera o **Quartel** (Lanceiro e Espadachim); o Campo de arqueiros, o Estábulo e a Cidadela não ganham nada dele.

## Aparência por era

A túnica fica na cor do time; a partir da Era III, as mangas também. A ferramenta do aldeão segue o que ele está fazendo (machado, picareta etc.) e muda com Machado duplo, Serra de arco e Mineração. A proteção dos militares muda com a era: couro → malha → placa → friso dourado. Pesquisas visíveis: Piqueiro (lança maior e flâmula), Franco-arqueiro (celada aberta e huca com cruz), Cavaleiro pesado (placas no cavalo), Contrapeso (caixa na catapulta).

## Mercenários (Taverna)

No lado Egito o prédio é o **Acampamento de estrangeiros** e os grupos têm os mesmos números com outros nomes: machadeiro cananeu (machadeiro), lançador líbio (fundeiro), dardeiro cananeu (paveseiro), maceiro núbio (montante) e carro cananeu (cavaleiro negro).

Não se treinam e não recebem melhorias do Ferreiro. Cada era libera um grupo novo; os antigos continuam à venda.

Tabela abaixo: Egito. Na **França** o Machadeiro, o Montante e o Cavaleiro negro não existem: Era II 10 ou 5 Fundeiros; Eras III e IV 10 ou 5 Paveseiros; a Era V não tem grupo próprio (preços iguais aos da tabela).

| Grupo | Composição de 10 (o de 5 leva 3 + 2) | 5 | 10 | Chega em |
|---|---|---|---|---|
| Era II | 6 Machadeiros + 4 Fundeiros | 400 ouro | 800 ouro | 25 s |
| Era III | 6 Machadeiros + 4 Paveseiros | 600 | 1200 | 10 s |
| Era IV | 6 Paveseiros + 4 Montantes | 800 | 1600 | 10 s |
| Era V | 6 Montantes + 4 Cavaleiros negros | 1000 | 2000 | 10 s |

| Mercenário | Vida | Dano | Alcance | Recarga | Especial |
|---|---|---|---|---|---|
| Machadeiro | 85 | 8 | 1 | 1,0 s | +6 em construção |
| Fundeiro | 45 | 6 | 5 | 1,5 s | +3 contra Lanceiro |
| Paveseiro | 80 | 10 | 5 | 2,4 s | leva metade do dano de tiro; +6 contra montado |
| Montante | 120 | 14 | 1 | 1,5 s | fere com metade do dano quem está em volta; +4 contra Lanceiro |
| Cavaleiro negro | 160 | 13 | 1 | 1,2 s | montado; +5 contra atiradores |

- **Espera:** 5 mercenários ficam prontos 3 min depois da Taverna pronta (ou do último contrato); 10, depois de 6 min. Contrato rápido tira um terço.
- **Limite de grupos vivos:** 2 no mapa pequeno, 3 no médio, 5 no grande.
- **Liberar** (2 toques, na Taverna ou com mercenários selecionados): o grupo vai embora, sem devolver ouro, e abre a vaga. Não zera a espera.
- **Veteranos I e II:** +15% e +30% de vida e dano, também para quem já está no mapa.
- Cada mercenário ocupa 1 de população. Convertido por Sacerdote, sai da conta dos grupos.

## Só o medieval (três por construção, números provisórios)

| Unidade | Onde, era | Custo | Vida | Dano | Alcance | O que faz |
|---|---|---|---|---|---|---|
| Maceiro | Quartel, III | 50 comida, 45 ouro | 75 | 8 | 1 | Ignora a Cota de malha; +8 contra Campeão e Cavaleiro real |
| Confessor | Capela, III | 60 comida, 60 ouro | 45 | 0 | — | Quem está a até 3 casas não pode ser convertido |
| Pregador | Templo, IV | 60 comida, 90 ouro | 45 | 0 | — | Aliados a até 3 casas causam 15% mais dano |
| Arqueiro real | Cidadela, IV | 120 comida, 160 ouro | 90 | 10 | 7 | Elite (máx. 5) |

O Posto avançado medieval também treina Explorador e Escaramuçador. A IA Normal e Difícil treina as novas (v0.214.0); no Posto avançado ela não treina nada.
