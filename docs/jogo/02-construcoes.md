# 02 · Construções

O menu do aldeão tem três abas: **Economia**, **Defesa** e **Militar**. A Base já vem pronta no começo e não aparece no menu.

## Tabela geral

"Era" = a partir de qual era aparece. "Pop." = população que libera. "Visão" = casas que enxerga (névoa).

| Construção (tipo interno) | Aba | Era | Custo | Obra (s) | Vida | Tamanho | Pop. | Visão |
|---|---|---|---|---|---|---|---|---|
| Base (`keep` / `camp`) | — | I | — | — | 800 → 2400 (muda com a era) | 4×4 | 5 | 11 |
| Casa (`house`) | Economia | I | 30 madeira | 12 | 300 | 2×2 | 5 | 5 |
| Fazenda (`farm`) | Economia | I | 60 madeira | 10 | 200 | 2×2 | — | 5 |
| Depósito (`store`) | Economia | I | 60 madeira | 15 | 350 | 2×2 | — | 5 |
| Moinho (`mill`) | Economia | II | 100 madeira | 20 | 400 | 2×2 | — | 5 |
| Doca (`dock`) | Economia | II | 120 madeira | 25 | 600 | 3×3 (em terra, com água grande na frente) | — | 5 |
| Posto avançado (`outpost`) | Economia | II | 100 madeira + 50 pedra | 30 | 600 (840 com Estacada) | 3×3 | — | 8 |
| Mina (`mine`) | Economia | II | 75 madeira | 15 | 300 | 1×1 (em cima da jazida) | — | 5 |
| Aprisco (`fold`) | Economia | II | 120 madeira | 22 | 400 | 3×3 | — | 5 |
| Serraria (`sawmill`) | Economia | II | 100 madeira | 20 | 400 | 2×2 (em cima de 4 árvores) | — | 5 |
| Torre de vigia (`watch`) | Defesa | II | 80 madeira + 25 pedra | 16 | 270 | 1×1 | — | 14 (16/18 com pesquisa) |
| Mercado (`market`) | Economia | II | 175 madeira | 30 | 500 | 3×3 | — | 5 |
| Poço de ouro (`deepmine`) | Economia | IV | 200 madeira + 150 pedra | 35 | 600 | 2×2 | — | 5 |
| Pedreira profunda (`deepquarry`) | Economia | IV | 250 madeira + 100 ouro | 35 | 600 | 2×2 | — | 5 |
| Paliçada (`palisade`) | Defesa | I | 4 madeira por peça | 4 | 150 | 1×1 | — | 5 |
| Portão de madeira (`gate`) | Defesa | II | 40 madeira | 14 | 500 | 1×1 | — | 5 |
| Portão largo de madeira (`widegate`) | Defesa | II | 120 madeira (3 peças) | 14 | 500 por peça | 3 peças de 1×1 | — | 5 |
| Muralha de pedra (`wall`) | Defesa | III | 8 pedra por peça | 8 | 700 | 1×1 | — | 5 |
| Portão de pedra (`stonegate`) | Defesa | III | 30 madeira + 50 pedra | 18 | 1000 | 1×1 | — | 5 |
| Portão largo de pedra (`widestonegate`) | Defesa | III | 90 madeira + 150 pedra (3 peças) | 18 | 1000 por peça | 3 peças de 1×1 | — | 5 |
| Torre (`tower`) | Defesa | II | 50 madeira + 60 pedra | 18 | 450 | 1×1 | — | 9,5 |
| Balista (`stonetower`) | Defesa | IV | 60 madeira + 150 pedra + 40 ouro | 30 | 1100 | 1×1 | — | 10 |
| Quartel (`barracks`) | Militar | II | 150 madeira | 25 | 600 | 3×3 | — | 5 |
| Campo de arqueiros (`archery`) | Militar | II | 150 madeira | 25 | 600 | 3×3 | — | 5 |
| Estábulo (`stable`) | Militar | III | 150 madeira | 25 | 500 | 3×3 | — | 5 |
| Ferraria (`blacksmith`) | Militar | II | 120 madeira | 20 | 450 | 2×2 | — | 5 |
| Biblioteca (`library`) | Economia | III | 175 madeira + 75 ouro | 28 | 500 | 2×2 | — | 5 |
| Oficina de cantaria (`masonry`) | Militar | III | 150 madeira + 100 pedra | 25 | 500 | 2×2 | — | 5 |
| Capela (`chapel`) | Militar | III | 100 madeira + 80 pedra | 25 | 500 | 2×2 | — | 6 |
| Catedral (`temple`) | Militar | IV | 200 madeira + 200 pedra + 100 ouro | 40 | 700 | 3×3 | — | 5 |
| Cercado (`corral`) | Militar | III | 250 madeira + 50 pedra | 35 | 600 | 5×5 | — | 6 |
| Casa das Feras (`beasthouse`) | Militar | IV | 200 madeira + 150 pedra | 40 | 800 | 4×4 | — | 6 |
| Oficina de cerco (`siege`) | Militar | III | 220 madeira + 80 ouro | 35 | 650 | 3×3 | — | 5 |
| Cidadela (`citadel`) | Militar | IV | 300 madeira + 300 pedra + 150 ouro | 70 | 2000 | 6×6 | — | 9 |

## Uma por uma

**Pré-requisitos (`req`):** Cidadela = Quartel + Estábulo; Monumentos = Cidadela; Oficina de cerco = Ferraria; Catedral = Capela. Só prontos contam; o botão fica travado (cadeado) com o motivo e só barra construir de novo: o que já existe segue funcionando se o pré-requisito cair. Não vale no Debug vitrine.

### Base (`keep` no Azul, `camp` no Vermelho)
- Prédio principal: **perder a Base é perder a partida**. Não pode ser derrubada pelo dono.
- Treina **Aldeão**, **Explorador** e, da Era II em diante, **Guarda**, recebe recursos, dá 5 de população.
- Avança de era e faz as pesquisas da cidade marcadas "Base" (Carrinho de mão, Carroça, Seteiras, Muralhas de pedra). Enquanto isso, não treina.
- Muda de nome, vida e flechas a cada era (tabela em [04-eras.md](04-eras.md)): Acampamento (não atira) → Vila → Cidade → Fortaleza → Castelo.
- Abriga 15 pessoas: até +3 flechas (ver Recuar e abrigos em [01-mecanicas.md](01-mecanicas.md)).
- Ao subir de era, ganha a vida máxima nova; o dano já levado continua.

### Casa
- Três desenhos em rodízio por jogador (só visual; mesmos números).
- +5 de população. A única forma de subir o teto (até o limite do mapa).

### Fazenda
- Três plantações em rodízio por jogador: trigo, cenoura e tomate (só visual; mesmos números).
- Fazendas suas encostadas aparecem como uma roça só: cerca apenas por fora e entrada onde a frente está livre (só visual).
- 1 fazendeiro por vez; dá para andar por cima. Rende 300 de comida por plantio (400 com Arado, 500 com Arado + Rotação de culturas). Replanta sozinha por 60 de madeira; sem madeira, some. Não pode ser espelhada.

### Doca e pesca

- **Doca**: Era II, 120 de madeira, 3×3, 600 de vida, 25 s de obra, no máximo 3. Vai em terra, com **água grande na frente de um lado**: a casa do meio desse lado e a seguinte precisam ser água, e pelo menos 2 das 3 casas da beirada (encostar só num canto não vale), com 3 casas de água livre em volta. Recebe comida (como Depósito) e treina o **Barco de pesca** o **Transporte** e o **Navio de fogo** (Era III) e a **Galé** (navio de guerra, ver [03-unidades.md](03-unidades.md#galé)), que se conserta de graça parada ao lado dela. Na Era IV treina também a **Catapulta naval**, o navio de cerco.
- **Água grande**: mar (água ligada à borda do mapa) com 20+ casas, ou lago/rio fechado com 60+ casas (`FISH` em `config.js`). Só nela nascem cardumes e só nela dá para construir Doca.
- **Barco de pesca**: 60 de madeira, 12 s, 60 de vida, velocidade 2,0, 1 de população, visão 7. Só anda na água (busca de caminho própria em `js/pesca.js`), não luta; tropa em terra só o ataca se ele estiver ao alcance dela, sem persegui-lo. Pesca 1 de comida a cada 0,5 s, carrega 20 e entrega na Doca; sozinho ele procura o cardume mais perto e repete. Ordens: clicar no cardume = pescar, na água = navegar, na Doca (com carga) = entregar; Parar o deixa parado.
- **Cardume**: 350 de comida, finito, nasce a 2–7 casas da margem (no Justo, em pares espelhados no começo), cerca de 1 por 45 casas de água grande (teto de 8, 16 e 32 por corpo d'água nos mapas 48, 96 e 192). Quando falta cardume, um novo surge em **outro** ponto da mesma água depois de 60 a 180 s (sorteado). A IA não pesca e não constrói Doca. Aldeão não pesca.
- **Pesquisas da Doca**: Redes de linho, Casco largo e Velas de pano (ver `05-pesquisas.md`); cada uma muda o desenho do barco (rede a bordo, casco mais largo, vela maior com vela de proa) e a Doca ganha redes secando nas estacas. Também Viveiro (cercado de estacas ao lado do píer) e Pesca de arrasto (guincho e rede na popa do barco). Cardume é de todos: vale a pesquisa de quem a tiver (`fishTech`). O arrasto não muda os cardumes que já existem nem a velocidade de pesca. Barcos não se sobrepõem (v0.80.2).

### Moinho
- Dois desenhos em rodízio por jogador (só visual; mesmos números).
- Era II, 100 de madeira, 2×2, 400 de vida, obra de 20 s. Vai em terreno livre; pode ser espelhado (R).
- Cada Fazenda sua **pronta** que encosta nele (inclusive na diagonal; cabem 8 em volta) é colhida mais rápido: +15%, +30% com a Mó de pedra, +40% com o Moinho de vento. O bônus é só de velocidade (não muda a comida por plantio) e não acumula entre Moinhos.
- Calculado na hora: Moinho em obra, derrubado ou do inimigo não dá nada; derrubar e refazer não repete bônus. Selecionado ou ao colocar, contorna em dourado as Fazendas ligadas; o painel mostra "ligadas: N de 8".
- Faz as pesquisas Mó de pedra e Moinho de vento.

### Torre de vigia
- Era II, 80 de madeira + 25 de pedra, 1×1, 270 de vida, obra de 16 s. **Não ataca.** Enxerga 14 casas (Torre 9,5, Balista 10, Base 11, Explorador 12); a visão só vale pronta. Abre-se no menu Defesa; faz as pesquisas Atalaia alta, Sino de alarme e Luneta.
- **Aviso:** quando um grupo de 2 ou mais inimigos (Explorador não conta) entra na visão dela, toca o alerta e o botão vermelho leva a câmera até eles; 1 aviso por torre a cada 20 s. Não muda o comportamento das tropas. Não vale na partida de espectador, no tutorial nem no Debug vitrine.
- A IA **não** constrói; ela pode destruí-la como qualquer prédio.

### Posto avançado
- Era II, 100 de madeira + 50 de pedra, 3×3, 600 de vida, obra de 30 s, visão 8. Aba Economia, ao lado do Depósito. **Não dá população** (Casa continua sendo a fonte).
- **Recebe todos os recursos** (como Base e Depósito) e **treina só Aldeão** (mesmo custo e tempo da Base, fila de 5). Não treina tropa, não cura, não avisa de inimigo e não tem as pesquisas de economia (essas ficam no Depósito, que continua existindo).
- Regras de colocação: as de sempre (casa explorada; 8 casas da Base inimiga) e **no mínimo 16 casas da sua própria Base** (borda a borda; `OUTPOST.minOwnBase`). **Máximo 2** por jogador.
- Pesquisa **Estacada** (Era III, 120 madeira + 60 pedra, 30 s): +40% de vida (também nos já construídos) e passa a atirar flechas fracas (alcance 6, dano 3, a cada 1,6 s), só no que o dono vê. A Cantaria não afeta o Posto.
- Abriga 10 pessoas; com a Estacada, até +2 flechas.
- A IA Normal e Difícil constrói até 2, só onde já coleta longe da Base e sem perigo (ver [07](07-ia-e-dificuldades.md)); a Fácil não. Mini dica `outpost` quando um aldeão carregado está a mais de 18 casas de qualquer entrega.

### Serraria
- Era II, 100 de madeira, 2×2, 400 de vida, obra de 20 s. Vai **em cima de 4 árvores vivas em quadrado** (as 4 casas do lote), sem ocupar as casas; nenhuma delas pode já ter Serraria. Pode ser espelhada (R). **Não é ponto de entrega.**
- Pronta, cada uma das 4 árvores passa de 100 para **300 de madeira** (uma vez por árvore: derrubar e refazer não repete). Enquanto a Serraria está de pé, as árvores ficam escondidas por baixo do desenho e continuam sendo cortadas normalmente; clicar nelas seleciona a Serraria (aldeões mandados para ela cortam as árvores).
- Fecha quando as 4 árvores acabam. Só o dono ganha o bônus de velocidade.
- Faz as pesquisas Serra de vaivém e Serra hidráulica (ver [05-pesquisas.md](05-pesquisas.md)).

### Depósito
- Dois desenhos em rodízio por jogador (só visual; mesmos números).
- Recebe recursos (como a Base). Faz as pesquisas de coleta: Machado duplo, Serra de arco, Mineração, Poço escorado, Arado, Rotação de culturas.

### Mina
- Vai **em cima** de uma jazida de ouro ou de pedra (uma Mina por jazida). Pronta, a jazida rende +50% do que sobrou (só uma vez por jazida) e o seu time tira dela 25% mais rápido. Faz as pesquisas Galerias e Veio rico (+25% do que resta e mais velocidade; ver [05-pesquisas.md](05-pesquisas.md)). Fecha quando a jazida acaba. **Não recebe recursos** (o aldeão ainda leva até a Base ou Depósito).

### Mercado
- Troca comida, madeira e pedra por ouro e vice-versa, em lotes de 100 (preços em [01-mecanicas.md](01-mecanicas.md#mercado)). Máximo **1** por jogador.

### Poço de ouro e Pedreira profunda
- Poço em qualquer lugar livre. Ouro (Poço de ouro) ou pedra (Pedreira) **sem fim**, 1 a cada 1,8 s por aldeão, até 3 aldeões. Máximo **2 de cada** por jogador. Também não recebe recursos.

### Paliçada e Muralha de pedra
- Peças de 1 casa, colocadas em linha (traço máximo 24/40/64 conforme o mapa). Bloqueiam a passagem de todos. O inimigo sem caminho ataca a peça que está no caminho.
- Não há mais reforço peça por peça: a madeira vira pedra só pela pesquisa **Muralhas de pedra** na Base (Era III). Depois dela, Paliçada, Portão de madeira e Portão largo de madeira saem do menu.

### Portões (madeira, pedra, largos)
- Vão em cima de peça pronta da muralha do mesmo material. Abrem para o seu time e ficam fechados para o inimigo.
- Cancelar o portão ainda em obra devolve a peça de muralha que estava embaixo.
- O portão largo vira **3 peças** de portão que abrem juntas, mas cada peça tem a própria vida e cai separada.

### Torre
- Defesa barata: atira sozinha, **5 de dano**, alcance 6, recarga 1,6 s. Ganha +1 de alcance com Seteiras e +1 de dano por nível de Flechas de ferro.
- Com 3 pessoas dentro (só por ordem), atira 2 flechas.

### Balista (tipo interno `stonetower`)
- Era IV. Tiro lento e pesado num alvo só, sem área: **22 de dano**, alcance 8, recarga 4 s. Bônus: **+18 contra montados**, **+40 contra Aríete, Catapulta e Bombarda**. Mira primeiro em cerco, depois em montados, depois no mais perto. Ganha Seteiras e Flechas de ferro como a Torre. Como toda defesa, só atira no que o dono vê agora (com Seteiras, o alcance passa da própria visão).
- Com 3 pessoas dentro (só por ordem), atira também a flecha simples da Torre, no ritmo dela.

### Quartel
- Só corpo a corpo: **Lanceiro** (Era II) e **Espadachim** (Era III). Pesquisas: Treino de recrutas (+25% de ritmo de treino, só no Quartel), Piqueiro, Alabardeiro e Espadachim pesado.

### Campo de arqueiros
- Era II, aba Militar. Treina **Arqueiro** e **Escaramuçador** (Era II), **Besteiro** (Era III) e **Arcabuzeiro** (Era V). Pesquisas: Arqueiro veterano, Franco-arqueiro e Besteiro pesado. Sem ele não há Arqueiro: o Arqueiro a cavalo continua no Estábulo. Saves antigos carregam, mas é preciso construir um Campo para treinar arqueiros.

### Estábulo
- Era III. Treina **Cavaleiro**, **Arqueiro a cavalo** (Era III) e **Lanceiro a cavalo** (Era IV). Pesquisas: Ferraduras e Cavaleiro pesado.

### Ferraria
- Pesquisas de combate em 3 níveis: Forja, Flechas de ferro, Cota de malha ([05-pesquisas.md](05-pesquisas.md)).

### Biblioteca
- Era III, 175 de madeira + 75 de ouro, 2×2, 500 de vida, obra de 28 s. Aba Economia. Máximo **1** por jogador; pode ser espelhada (R). **Não treina, não recebe recursos e não dá população.**
- Só pesquisa, e as pesquisas são "sobre as outras pesquisas": **Copistas** (Era III) e **Copistas II** (Era IV) deixam as pesquisas de todos os seus prédios e o avanço de era 15% e 30% mais rápidos; **Letras de câmbio** (Era III) melhora o Mercado ([05-pesquisas.md](05-pesquisas.md)). Não acelera treino de unidade nem obra.
- Os bônus valem do time e ficam depois de pesquisados, mesmo se a Biblioteca cair. Tem fila de pesquisas própria (3), como os outros prédios.
- A IA **não** constrói; ela pode destruí-la como qualquer prédio. Mini dica `library` quando uma fila de pesquisas está cheia na Era III e ainda não há Biblioteca.

### Taverna (mercenários)
- `tavern`, Era II, aba Militar, 150 madeira + 50 pedra, 30 s, 500 de vida, 3×3, máximo 1.
- Vende grupos de mercenários por ouro (ver **Mercenários** em `03-unidades.md`). Pesquisas: Veteranos I (III) e II (V), Contrato rápido (IV).
- A IA (Normal, Difícil e Debug) constrói e contrata quando tem ouro sobrando.

### Oficina de cantaria
- Era III. **Não extrai nem recebe pedra**; só pesquisa melhorias para as estruturas de pedra: **Muralha, Portões de pedra (simples e largo), Torre e Balista**. Máximo **1** por jogador. Uma pesquisa por vez (Alvenaria e Argamassa não andam juntas).
- Pesquisas: Alvenaria reforçada (3 níveis) e Argamassa rápida ([05-pesquisas.md](05-pesquisas.md)). A Base não ganha vida extra.
- No desenho, a estrutura reforçada ganha um talude de pedra clara no pé (baixo no nível I, alto com degrau no III).

### Capela
- Era III. Treina o **Monge** e o **Templário**. Guarda até 2 relíquias, cada uma num pedestal do lado de fora (ver [12-reliquias.md](12-reliquias.md)). Cura sozinha +1 de vida por segundo quem está a até 4 casas e fora de combate há 5 s. Pesquisa: Ervas medicinais.

### Oficina de cerco
- Era III. Treina **Aríete** (Era III), **Catapulta** (Era IV) e **Bombarda** (Era V). Pesquisa: Contrapeso (Era V).
- **Pré-requisito:** Ferraria pronta (`req` em `BUILDINGS`).

### Aprisco
- Era II, no máximo **2 por jogador**. Guarda até **8 ovelhas ou cabras domesticadas** (aparecem no pátio); com ele cheio, as outras esperam do lado de fora. As duas têm a mesma função; cada tipo de mapa tem uma delas (ver 10).
- **Comida sem aldeão:** 0,07 por segundo por animal (`FOLD.food`), 4,2 por minuto; cheio, 34 por minuto. Medido: uma Fazenda com 1 aldeão, sem Moinho, dá 59 por minuto, ou seja, o Aprisco cheio rende 57% de uma Fazenda.
- **Cria:** com 2 ou mais da mesma espécie lá dentro, nasce uma a cada 45 s (`FOLD.breed`) até encher. De 2 a 8 leva 4 min 30 s.
- Se cair ou for derrubado, o rebanho fica solto no lugar, ainda seu, e o inimigo pode matá-lo. Fora do Aprisco não rende nem procria.
- Some do menu em partida sem rebanho (caça em Nenhuma, Debug IAs).

### Casa das Feras
- Era IV, no máximo **1 por jogador**. Só com ela pronta dá para domar feras (urso, leão, tigre e pantera; no Egito também crocodilo e hipopótamo, que ficam na água e não são guardados nela). A doma é com isca (ver 10). Guarda até **2**, **uma espécie por vez**: outra só entra quando a casa esvaziar (treinando as que estão lá). O pátio ganha detalhes da espécie guardada (só visual; vazia, volta ao padrão): urso com colmeia, toras e peixe; leão com laje de pedra e ossos; tigre com tanque e bambu; pantera com árvore seca e estrado. O botão de construir só aparece se o mapa tiver fera.
- Treina com as guardadas: Urso, Leão, Tigre e Pantera de guerra. Cada treino gasta 1. Se cair ou for derrubada, as guardadas ficam soltas no lugar, ainda suas.

### Cercado
- Era III. Guarda até **5 animais domesticados** (elefante, camelo e búfalo; ovelha e cabra vão no Aprisco), misturados ou não (aparecem no pátio); com ele cheio, os outros esperam do lado de fora. Sem limite de Cercados.
- Treina com os guardados: camelo vira **Camelo de guerra** e búfalo vira **Carro de bois** (Era III); elefante vira **Elefante de guerra** (Era IV). O botão só aparece se o mapa tiver o animal. Cada treino gasta 1 guardado, que sai do Cercado como tropa quando o treino termina.
- Pesquisas: Adestramento (III), Elefante encouraçado (IV), Elefante real (V).
- Se cair ou for derrubado, os guardados ficam soltos no lugar, ainda seus.
- Não aparece no menu em partida sem caça (Nenhuma) nem no Debug IAs.

### Catedral
- Era IV, exige a **Capela pronta**, no máximo 2. Treina o **Sacerdote** (converte inimigos). Não cura sozinho. Pesquisas: Fervor e Devoção (Era IV), Devoção II (Era V). Até 8 casas dele (e da Capela), converter uma unidade sua leva o dobro do tempo. A IA só constrói no Difícil e nos modos de teste.

### Cidadela
- Era IV, máximo 1 por jogador. **Pré-requisito:** Quartel e Estábulo prontos (obra não conta; se faltar um, o botão diz qual). Lote **6×6** que nasce inteiro e bloqueado (como o terreno 4×4 da Base). O desenho ocupa o 4×4 do meio na Era IV (muro, 2 torres e menagem, com andaime e blocos no anel) e passa a ocupar o 6×6 todo na Era V, sozinho e sem custo (4 torres de canto, portaria e menagem de dois andares). Atira 1 flecha (alcance 7, dano 6, a cada 1,5 s), abriga 20 pessoas (até +4 flechas, ver [01-mecanicas.md](01-mecanicas.md)) e não dá população. A Cantaria reforça a vida dela como a das muralhas.
- Treina as **elites**: **Campeão** (Era IV) e **Cavaleiro real** (Era V), no máximo 5 vivas de cada por time (a fila conta). Pesquisas: Couraça de elite (Era IV) e Lâminas de elite (Era V).
- Nome: "Cidadela" para não confundir com a Base da Era IV, que se chama Fortaleza.

## Regras de colocação

- O terreno precisa estar livre: sem árvore, recurso, água, outra construção ou fora do mapa. Quando não dá, a prévia fica vermelha e escreve o motivo.
- Exceções: Mina (só em cima de jazida sem mina), Serraria (só em cima de 4 árvores em quadrado, sem Serraria), portões (só em cima de peça pronta da muralha certa), portão largo (3 peças prontas em linha).
- Limites por jogador: Mercado 1, Biblioteca 1, Oficina de cantaria 1, Poço de ouro 2, Pedreira profunda 2.
- **Terreno explorado:** todas as casas do lote precisam já ter sido vistas (sem névoa, vale tudo). A IA usa a própria névoa. A prévia não revela o que há numa casa nunca vista.
- **Longe da Base inimiga:** no mínimo **8 casas** livres entre o lote e o da Base inimiga, contadas de borda a borda, na direção em que estão mais longe (`BASE_GAP`). Vale para os dois lados e para todo tipo de construção, menos portão (que vai sobre muralha já sua).
- **Unidades no lote:** unidade inimiga impede a colocação. As suas saem andando para a casa livre mais perto que alcançam sem atravessar muralha, prédio, água ou portão alheio (até 4 casas do lote). Sem casa assim, a colocação é recusada. Recusa não gasta nada. Na Fazenda, que dá para pisar, ninguém sai do lugar.
- **R / Espelhar:** espelha só o desenho do prédio (área, colisão e caminho não mudam). Muralhas, portões e Fazendas não espelham; nelas, R gira a peça solta ou o portão.

## Como o desenho muda com a era

A forma diz a função; o material diz a era. Todo prédio é redesenhado quando o time sobe de era.

| Era | Materiais |
|---|---|
| I | troncos e palha |
| II | tábuas, base de pedra e tabuinhas |
| III | enxaimel e telha |
| IV | pedra (cinza), ardósia e estandarte |
| V | pedra lavrada cor de mel em dois andares, com dourado discreto (a muralha não leva dourado) |

- A cor do time aparece na **porta e na bandeirinha** (Eras I a III) e no **estandarte** (Eras IV e V). Exceção: o **telhado principal da Base** (torre na Era III, menagem nas IV e V) fica todo na cor do time.
- A Base do Vermelho (`camp`) usa **pedra mais escura** que a do Azul nas Eras III a V.
- Pesquisas que aparecem no desenho: Seteiras (fendas na Base, Eras III a V; na Torre, da Era II em diante; na Balista, uma fileira a mais no alto), Arado e Rotação (na Fazenda), Carrinho e Carroça (carga do aldeão), Muralhas de pedra (a pedra sobe nas peças de madeira enquanto a pesquisa corre).

## Monumentos (Era V)

Três construções que exigem a **Cidadela pronta** e só **1 por jogador** (a fundação já conta; ao começar uma, as outras somem do menu e voltam se a obra for cancelada ou o prédio cair). Lote 6×6, 3000 de vida, não atira, não treina, não dá população, 150 s de obra, **1000 de comida, madeira, pedra e ouro**. O inimigo vê o tipo no minimapa desde a obra. Derrubar não devolve nada; se cair, o dono perde o bônus e as melhorias (pode reconstruir e escolher de novo).

Cada uma tem um bônus ao ficar pronta e 3 melhorias pesquisadas nela, em ordem (**2000, 3000 e 4000 de cada recurso**). Os números ficam em `MONUMENT` (config.js) e somam por nível:

| | Pronto | Melhoria 1 | Melhoria 2 | Melhoria 3 |
|---|---|---|---|---|
| Abundância | coleta +15% | coleta +10% e renda 0,25 de cada recurso/s | renda +0,5/s | coleta +15% e renda +0,75/s |
| Guerra | dano e vida +10% | treino +25% | dano e vida +10%, dano em prédio +15% | dano e vida +5%, elites vivas 5→8 |
| Saber | visão +20%, pesquisas +20% | cura +50% | visão +20% | pesquisas +30%, regeneração fora de combate |
