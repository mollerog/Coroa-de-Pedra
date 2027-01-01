# Vistoria dos desenhos gregos

Norte para todo desenho grego novo, a partir das correções do Gabriel no Templo da Era III (aprovado em 31/12/2026, fora do jogo) e no Hoplita. Conferir item por item num recorte ampliado (5x ou mais) antes de enviar.

Referência: `originais/grecia/templo-aprovado.png`; código em `originais/grecia/grecia.js` (a função `temple`).

## Padrão por era (regra do Gabriel, 31/12/2026)
Toda construção grega segue os **mesmos tons e detalhes da sua era**, e a **Base** é a referência. Antes de desenhar, abrir `originais/grecia/base-aprovada.png` e copiar as cores do `base3.js`.

| Era | Parede e base | Telhado | Detalhes | Time | Fogo (se couber) |
|---|---|---|---|---|---|
| I | barro ocre `#ddc59a`, esteios de madeira | palha `#c2a05e` | porta, verga e peitoril de madeira | bandeirinha no topo | fogueira com roda de pedras |
| II | reboco branco `#ebe2cc` sobre base de pedra cinza `#bfb29a` | telha `#bd7744` | porta, verga e peitoril de madeira | bandeirinha no topo | braseiro de bronze |
| III | calcário ocre `#d2b684` | telha | verga e peitoril de pedra, colunas, friso com triglifos | estandarte em mastro | braseiro em pedestal |
| IV | calcário claro `#e4d5ae` | telha | porta de bronze, escada, colunas | panos na parede, aos pares | par de braseiros em pedestal |
| V | mármore `#eee4cc` | telha | filetes e friso dourados, acrotérios, piso de pedra | panos com barra dourada | par em mármore e ouro |

O que já estava aprovado antes (Templo e Casas) **não muda sem o ok dele**. Diferenças conhecidas: nas Casas III e IV a parede é reboco branco sobre base de pedra, e as janelas não têm verga nem peitoril.

## Telhado e frontão
1. Enfeite (acrotério, emblema) é desenhado **no plano da face do prédio**, nunca virado para a tela.
2. Acrotério assentado na madeira de acabamento, **cobrindo as emendas** da moldura (bico e as duas pontas). Nada flutuando.
3. Frontão com moldura igual nos três lados. O disco fica no centro do triângulo, menor que o vão, sem encostar; nenhum enfeite cobre o bico de dentro.
4. **Beirada lateral do telhado limpa.** Antefixas foram recusadas, mesmo redesenhadas: não voltar com elas.

## Parede, colunas e porta
5. Colunas dóricas do templo: aprovadas ("os pilares estão perfeitos"). Reaproveitar a `column`.
6. Porta **no centro da parede**, não no vão entre colunas. Se uma coluna passar na frente, a porta é larga o bastante para aparecer dos dois lados dela.

## Em volta
7. Fogo: chama em camadas (`campfire` do kit) em braseiro de bronze, sobre pedra. Nunca triângulos chapados.
8. Estandarte da Era III fora da planta, sem cruzar coluna nem porta.

## Cor
9. Calcário e mármore claros, telha de barro. Friso sem azul nem vermelho (cor de time).

## Unidades (Hoplita aprovado em 31/12/2026: `originais/grecia/hoplita-aprovado.png`)
10. Crina presa ao capacete por uma base; nunca solta.
11. Caneleira acompanha o joelho em cada passo e entra na boca da bota, sem pele entre as duas (`greave`). Vale para qualquer peça de armadura sobre articulação.

## Casas (aprovadas em 31/12/2026: `originais/grecia/casas-aprovadas.png`, código `casa.js`)
12. Muro do pátio: peça única, vertical, na **mesma linha da base** da casa (nunca recuado). Para a ponta não fazer dentinho, somar meio traço (.024) ao início.
13. Portão: trecho mais alto do próprio muro, mesma espessura, sem coluna; o muro **morre na face dele** dos dois lados, e não cobre a porta de dentro.
14. Muro e base da casa com a **mesma pedra** em cada era, melhorando: II cinza rústica, III calcário ocre, IV calcário claro, V mármore.
15. Vaso e enfeite ficam **na frente** do muro, inteiros. Nunca cortados por ele.
16. Telhado de ala termina abaixo do telhado de trás; nada importante escondido atrás de muro ou telhado.
17. Moldura do frontão das **casas** no tom do telhado (rever no futuro). Templo mantém a de pedra.
18. Casa V ocupa 100% do lote (paredes no limite) e não deixa vão vazio na fachada (4 janelas em cima).
19. Sem paredão liso sob colunas (recusado na IV).

## Cidadão e Cidadã
Aprovados em 31/12/2026: `originais/grecia/cidadaos-aprovados.png`, código `povo.js`.

## Base (aprovada em 31/12/2026: `originais/grecia/base-aprovada.png`, código `base3.js` + `base.js`)
Braços em L nos fundos e na lateral do lote 4x4, prédio redondo encaixado no canto de dentro.

20. **Uma ala em L tem um telhado só**, que dobra no canto. Dois telhados se encontrando foram recusados.
21. **Pilar nunca em cima de parede.** O arco de colunas para antes das alas.
22. **Escada e degraus terminam na face da parede** (aqui: retos nos lados, curvos na frente). Nunca passam por baixo ou por cima da ala.
23. O volume principal precisa ser **largo**: tambor estreito foi recusado. Colunata cheia (8 na III, 10 na IV e V), não meia dúzia.
24. A moldura sobre as colunas é um pouco maior que o anel, para o capitel não sobrar na ponta.
25. **Cada era muda o desenho, não só a cor.** A V precisou de: alas de dois andares, coroa de colunas abertas no alto, estátua, acrotérios e friso dourados.
26. Janela nunca cortada por degrau, coluna principal, estandarte ou pano: se não cabe, sobe de andar ou sai.
27. Soleira rente à moldura da porta, na mesma largura. Mais larga, ela parece solta.
28. Fogo cresce com a era e nunca fica na frente da porta: I fogueira com roda de pedras; II braseiro de bronze; III o braseiro em pedestal; IV um par igual ao da III ladeando a porta; V o par em mármore, mais alto, com filetes dourados.
29. Time: bandeirinha no topo (I–II), estandarte em mastro (III), panos na parede aos pares, simétricos (IV–V).

## Depósito (aprovado em 31/12/2026: `originais/grecia/deposito-aprovado.png`, código `deposito.js`)
Lote 2x2. I alpendre de palha; II casa caiada com puxado; III com galeria de colunas e frontão cruzado; IV alas em L térreas; V L térreo com 2º andar numa face.

30. **Porta sempre no centro da parede.** Coluna passar na frente dela não tem problema; nunca deslocar para o vão.
31. Porta assentada no piso, com parede visível dos lados e por cima; começando abaixo do piso ou alta demais, parece estar no pilar.
32. Objeto em piso elevado é desenhado **na altura do piso** e longe da beirada (nunca atravessando o degrau). O piso continua inteiro.
33. Objeto atrás de pilar é desenhado atrás: ordenar pilares e objetos por profundidade (`porProfundidade`).
34. Alas largas e pilar afastado da parede; sem pilar no 2º andar e sem frontão saindo do telhado.
35. **Mercadoria com volume, nunca chapada:** vaso com bojo, faixas, boca aberta e alças (`sack`); pedra fosca, talhada, com arestas gastas e lascas (`bloco`), sem brilho branco (parece gelo); ouro em lingotes (`lingote`), não em cubinhos.
36. Sem fogo no Depósito: o fogo é a marca da Base (escolha minha, aceita na aprovação).

Em aberto: obra, dano e ruína; os vasos vermelhos (os mesmos das Casas) ainda são chapados, sem resposta dele.

## Fazenda e Moinho (aprovados 31/12)
37. **A era evolui o que já existe, no mesmo lugar.** Nunca trocar uma casinha por uma árvore.
38. Roça: muro baixo de pedra seca, igual da II à V, sem mármore (I: cerca de espinho). Fazenda enxuta: casa, oliveira, trigo, muro e marca do time.
39. Emendas: mesmo vão entre mourões em todos os lados; a travessa morre no mourão da quina; pilar de entrada mais grosso que o muro, com capa.
40. Plantação ordenada por profundidade: espiga da frente passa por cima do pé de pilar, estandarte e árvore; a de trás fica escondida. Trigo até junto da árvore.
41. Pilar de alpendre sempre **por baixo** do telhado (desenhar antes), visivelmente sustentando.
42. Roda d'água de lado, no plano da parede (elipse), nunca virada para a tela. Uma roda só na Era V.
43. O canal termina em cima da roda; a água cai da boca dele, segue o aro e a espuma fica dentro do tanque. Pilar do canal fora da água.
44. Prédio grande sem fresta entre volumes (Moinho V: corredor com os andares no fundo).

## Mina e Serraria (aprovadas em 31/12/2026: `originais/grecia/mina-aprovada.png` e `serraria-aprovada.png`, código `minser.js`)
Eras II–V. Mina 1x1 na jazida: boca escorada, portal com telhadinho, frontão com guindaste, colunas de mármore. Serraria 2x2 nas árvores: telheiro, colunas de pedra, frontão de frente, dois níveis de telhado; guindaste na IV e V.

45. **Pé de pilar, tripé ou estandarte assenta no chão ou no piso**, nunca por cima de pedra, tora ou outra peça (parece flutuar). Se não couber, mover a peça de apoio ou recortar o cenário (Mina IV–V: sai a rocha da direita); se ainda não couber, tirar o enfeite (toco com machado).
46. Filete dourado acompanha a beirada do telhado **de ponta a ponta**.
47. Pano pendurado fica no meio do vão **na tela**, com folga dos dois lados (pano um pouco à frente das colunas desloca: compensar).

Em aberto: obra, dano e ruína; a roda d'água da melhoria da Serraria não foi desenhada (o guindaste ocupa o lado direito); na Mina, lampião e triglifos somem no tamanho do jogo.

Variações de modelo (Casa, Fazenda, Depósito, Moinho): **só depois de todas as construções gregas prontas** (decisão de 31/12).

## Muro e muretas (vale para toda construção com cercado; erro recorrente, registrado a pedido dele em 31/12/2026)
48. **Peça única**, com quinas em meia-esquadria. Nunca montar o muro com tiras soltas. Usar `muroPatio` (`originais/grecia/muro.js`) ou fazer do mesmo jeito.
49. No portão, o muro **nasce na face do pilar**: nem atravessa o pilar, nem some por trás dele. O pilar é mais grosso que o muro e tem capa.
50. **Ordem de desenho por profundidade**: trecho que está na frente do pilar na tela (o da direita da entrada) é desenhado **depois** do pilar; o que está atrás, antes.
51. Pilar pequeno sem textura de pedra miúda (vira risco solto): só fiadas retas.
52. Antes de enviar, ampliar **cada quina e cada encontro** do muro, em todas as eras.

## Mercado e Posto avançado (aprovados em 31/12/2026: `originais/grecia/mercado-aprovado.png` e `posto-aprovado.png`, código `mercado-posto.js` + `muro.js`)
Eras II–V, lote 3x3, fora do jogo. Mercado: prédio com lojas ao fundo (pavilhões na IV–V), 3 bancas e balança. Posto: torre de vigia, casa com varanda e pátio murado.

53. **Telhado tem que ter função**: atrás dele há um prédio de verdade (paredes, portas, lojas). Parede solta com telhado em cima foi recusada.
54. Telhado apoiado em pilares fica **por baixo** do telhado principal, nasce na beirada dele e termina nas mesmas pontas. Contra parede de 2º andar, termina rente à quina.
55. A lateral desse telhadinho é **fechada** sobre o pilar, com a moldura na beirada igual à do frontão.
56. Trava diagonal de torre de madeira vai do chão à **base da plataforma**, por trás dela.

## Quartel e Campo de arqueiros (aprovados em 31/12/2026: `originais/grecia/quartel-aprovado.png` e `campo-aprovado.png`, código `quartel-campo.js`)
Eras II–V, lote 3x3, fora do jogo. Salão com pátio murado, cavalete de lanças, boneco de palha e escudos; III varanda; IV braço em L; V fundo de dois andares. Campo: casa de oitão, galeria (III+), pavilhão alto atrás (IV–V), três alvos e suporte de arcos.

57. **Telhado de baixo na mesma direção do de cima (padrão A):** mais deitado que o de cima, peça única que nasce na beirada da parede, mesmas telhas, moldura lateral dobrando junto e lateral fechada sobre o pilar (`telhadoCorrido`, `abaL`). Uma água só, reta, foi recusada.
58. **Volumes não se atravessam na planta.** Braço térreo nasce na parede da frente do prédio alto, que vai de ponta a ponta (Quartel V).
59. Objeto do pátio não passa do alto da porta: cavalete de lanças e boneco (`boneco(x, y, k = .58)`).
60. Arco é recurvo, nunca reto. Flecha no alvo: a ponta some dentro dele (furo escuro); para fora, haste e penas (`flecha`).
61. Lambda é o emblema de Esparta: não usar nos gregos (Esparta será civilização própria).

## Templo III–V, obra, dano e ruína (aprovados em 31/12/2026: `originais/grecia/templo-volumes-aprovados.png`, `templo-obra-aprovada.png` e `casa-obra-aprovada.png`, código `grecia.js`, `templo.js`, `obra-templo.js`, `obra-casa.js`)
O Templo do jogo só existe nas Eras IV e V (a III grega é a origem do estilo). IV e V aprovadas em volumes; o detalhe ainda vai para aprovação.

62. **Templo III sem acrotérios**: eles começam na IV (evolução). Sem eles, a moldura do frontão é uma peça só (sem vigas por cima, que deixam pontas à mostra).
63. Porta em piso elevado nasce **no piso**, nunca no chão (`portal(M, F, ...)`; o `door` da Casa parte de 0).
64. Enfeite de telhado, inclusive estátua, fica **no plano da fachada**, nunca virado para a câmera (regra 1, errada de novo).
65. Braseiro na quina da escada: pedestal **encostado na quina, por fora**, na diagonal; nunca em cima dos degraus.
66. Murete de escada: desenhar o de trás antes dos degraus e o da frente depois.
67. Templo V: uma fileira de colunas (6 na frente, vão do meio mais largo, 5 na lateral). Fileira dupla foi recusada. Panos fora da frente da porta.
68. Obra: marcação com cordas e material; paredes e tambores de coluna subindo, com guindaste nas grandes; armação do telhado com o vão escuro por dentro. Usa as peças de `site-art.js`.
69. Dano: rachaduras, rombo de quina e cacos (no grave, também coluna partida no templo), fogo nas Eras I–III e fumaça em IV–V. Ruína: fundo de pé em degraus, fustes partidos, tambores e telhas caídos.

Em aberto: no tamanho do jogo o dano leve quase some e a coluna partida aparece pouco.

## Estábulo e Oficina de cerco (aprovados em 31/12/2026: `originais/grecia/estabulo-aprovado.png`, `cerco-aprovado.png`, `estabulo-obra-aprovada.png` e `cerco-obra-aprovada.png`, código `estabulo-cerco.js` + `obra-estabulo-cerco.js`)
Eras III–V, lote 3x3, fora do jogo. Estábulo: ala com baias e curral; IV alpendre e palheiro alto; V fundo de dois andares. Oficina: galpão de portão alto, guindaste, toras e pedras; aríete, catapulta e lança-pedras.

70. **Obra, dano e ruína são desenhados junto com a construção, na mesma fase** (decisão dele, 31/12).
71. Ponta de telhadinho junto de prédio alto termina cobrindo o capitel; o muro do fundo encontra o prédio sem degrau.
72. Muro do curral na obra: o de trás é desenhado antes das paredes, o da frente depois.

## Torre e Torre de vigia (aprovadas em 31/12/2026: `originais/grecia/torre-aprovada.png`, `vigia-aprovada.png`, `torre-obra-aprovada.png` e `vigia-obra-aprovada.png`, código `torres.js`, `torre-det.js` e `vigia-det.js`)
Eras II–V, 1x1. Torre quadrada e maciça (IV ameias, V frontão). Vigia redonda e fina (V de oito lados, inspirada na Torre dos Ventos). A Balista não foi desenhada.

73. **Tem de dar para chegar aonde a pessoa fica.** Plataforma sobre armação: escada com alçapão, **atrás**, nunca sobre a porta.
74. Colunata fechada no alto (IV–V): **fundo escuro**, como na vigia medieval, e só as colunas da frente. Nada de miolo que passe na frente das colunas.
75. Galeria aberta (II–III): sem fundo escuro; guarda-corpo e pilaretes **dando a volta, inclusive atrás**.
76. Telhado redondo grego: baixo, telhas retas saindo do bico; nada de escamas (fica medieval).
77. Janela em parede redonda acompanha a curva (moldura, verga e peitoril).
78. Escada de mão: degraus na direção da face, não virados para a tela; pé à frente e topo encostado.
79. Obra de parede redonda: sem contorno em cada gomo (parece tábua). Vigia V usa octógono também na obra e na ruína.

## Método (o Gabriel chamou a Base de "a construção mais perfeita que a gente já fez")
1. **Volumes primeiro**, nas cinco eras, sem detalhe. Só perguntar do formato e da evolução.
2. Se o formato não agradar, mandar A/B ou pedir um croqui. O croqui dele resolveu a Base.
3. **Formato aprovado, só então detalhar** (porta, janela, pedra, time, objetos). Não mexer mais no formato.
4. Cada rodada muda **só o que ele pediu**, em todas as eras onde o mesmo defeito existe, e a resposta diz o que mudou além do pedido.
5. Antes de enviar, recortar e ampliar cada junção; guardar cópia do código aprovado antes de mexer.
6. Quando ele perguntar "o que você recomenda?", recomendar uma opção já desenhada, com o ponto fraco dela.
7. Mandar também uma imagem no tamanho do jogo e dizer o que some nele.
8. A partir de 31/12/2026, **duas construções por vez** (pedido dele), mantendo os volumes aprovados antes de qualquer detalhe.

Em aberto na Base: obra, dano e ruína; o estandarte da Era III fica fraco no tamanho do jogo (avisado, sem resposta).

Continuam valendo `PADRAO.md` e, no que for geral de construção (piso, muro, toldo, sobreposição), `egito-vistoria.md`.

## Forja e Santuário (31/12/2026, v0.237.0 e v0.239.0)

80. Forja: o forno fica embaixo da chaminé, que sai pelo telhado. Mudar o forno é trocar o modelo, não o lugar.
81. Santuário: identidade própria (tholos redondo, oliveira, muro nos fundos, altar). Um templete genérico foi recusado.
82. Construção redonda tem de ter interior largo; círculo apertado parece miniatura.
83. Ponta de muro é fechada; mastro, coluna e braseiro não ficam montados no muro.
84. Ruína guarda o que identifica o prédio (toco da chaminé e bigorna; tambores de coluna e a oliveira).

## Biblioteca e Taverna (detalhe aprovado em 01/01/2027: `originais/grecia/biblioteca-aprovada.png` e `taverna-aprovada.png`, código `biblioteca-taverna.js`)
Biblioteca 2x2, Eras III–V; Taverna 3x3, Eras II–V. Fora do jogo. Obra, dano e ruína aprovados no mesmo dia (`biblioteca-obra-aprovada.png`, `taverna-obra-aprovada.png`, código `obra-biblioteca-taverna.js`).

85. Biblioteca: o que identifica são os armários de rolos vistos pelo vão (como nas salas de Pérgamo), a coruja no frontão e os bustos.
86. Taverna (kapeleion): loja aberta, poço, ânforas em suporte, mesa sob a parreira e escudos dos mercenários. Parreira e escudos são invenção; não há prédio de kapeleion confirmado.
87. Folha de videira arredondada: recorte fundo vira estrela no tamanho do jogo.
88. Parreira e poço ficam fora da frente da porta.

## Marmoraria, Porto e barco de pesca (aprovados em 01/01/2027: `originais/grecia/marmoraria-aprovada.png`, `porto-aprovado.png`, `barco-pesca-aprovado.png` e as de obra, código `marmoraria-porto.js`, `obra-marmoraria-porto.js` e `barco-pesca.js`)

89. Porta no centro geométrico exato da parede, sem nada na frente; janela nunca sobre porta nem telhado.
90. Píer: um só nível de piso; estacas AO LADO do tablado, em pares e com o mesmo topo; rampa rente, terminando na borda.
91. Telhadinho encostado num telhado de duas águas tem a mesma largura dele e emenda no beiral.
92. Objeto pequeno tem de se reconhecer no tamanho do jogo (corda com trançado e ponta amarrada; remo com pá larga) e fica nos cantos, fora do caminho.
93. Guindaste: pernas em A abertas de frente para a tela, sarilho, roldana e bloco pendurado; recuado, sem entulhar o pátio.
94. Barco grego: vela quadrada (nunca latina), olho na proa, popa curva, remos de governo; sem esporão em barco de pesca. O Porto mostra o barco a remo da Era II em todas as eras.
