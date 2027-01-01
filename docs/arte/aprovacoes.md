# Registro de aprovações de arte

As imagens de antes e depois (`aprovacoes/`) e os originais (`originais/`) ficam só na branch `arte/correcoes`, fora da `main`.

Uma entrada por alteração. Aprovar a arte não autoriza integrar nem publicar.

## 001 · Monumento do Saber · Era V · cor do time (O3)
- Alteração: três estandartes na cor do time nas pilastras da parede do lado (`js/render/grand-art.js`, `wisdom`).
- Proposta 1, enviada em 25/12/2026. Imagens em `aprovacoes/001/`.
- Resultado: **APROVADA** por Gabriel em 25/12/2026 19:15 (BRT).
- Palavras: "Não foi uma mudança tão drástica, mas eu gosto do construção como ele é, então acho que foi sutil, foi bom, tá aprovado."
- Peças: 8 (2 times, 2 espelhados, 2 de dano, alvenaria, ícone do menu), com o hash de cada uma em `referencias.json`.
- Desenho anterior: commit `df9aa5c` (v0.141.0) e a coluna "Atual" das imagens.
- Publicação: não autorizada.

## 002 · Oficina de cerco · Era III (O1)
- Alteração: desenho próprio da Era III (enxaimel, telha, porta e bandeirinha do time, chão de terra, aríete em montagem). `js/render/shop-art.js` (`siege`, `ram`) e `js/render/buildings.js`.
- Proposta 1, enviada em 25/12/2026. Imagens em `aprovacoes/002/`.
- Resultado: **APROVADA** por Gabriel em 25/12/2026 19:23 (BRT).
- Palavras: "Aprovo o design da Oficina de Cerco — Era III, exatamente como apresentado."
- Verificação: aplicação idêntica à proposta aprovada; só 7 peças novas, todas da Era III; Eras IV e V sem mudança.
- Fora do escopo, por decisão de Gabriel: ícone do menu e ruína continuam como estão (propostas separadas, se necessário).
- Desenho anterior: a Era III era igual à Era IV, que continua no jogo (commit `df9aa5c`).
- Publicação: não autorizada.

## Diretriz D2 · identificação do time (25/12/2026 20:32 e 20:35 BRT)
- **Regra anterior** (pedido do Gabriel, registrada no `CONTEXTO.md`, v0.47.6): "faixa na cumeeira de todo telhado de duas águas (`style.ridge`)"; telhado de quatro águas não ganhava faixa. Os telhados redesenhados a partir da v0.108.0 só a mantiveram em parte das Eras I e II.
- **Auditoria:** o achado D2 apontou faltas da Era III em diante; o levantamento de 25/12 contou 87 combinações de construção e era, incluindo Era I.
- **Regra nova, palavras de Gabriel:** "toda construção deve permitir a identificação visual do time, mas essa identificação precisa respeitar a arquitetura, a época e o estilo da construção. Não devemos sacrificar a beleza do desenho para cumprir uma regra de decoração."
- Não existe mais obrigação de faixa na cumeeira. As 87 correções não serão aplicadas. Desenhos atuais ficam até proposta individual aprovada.
- Revisão: 13 das 87 com problema real de leitura, 2 limítrofes; fora da lista, Moinho de torre e Balista nas Eras IV e V (julgamento pelas imagens, zoom 1, não testado em partida).

## 003 · Pedreira profunda · Era IV (D2)
- Alteração: bandeirinha do time no mastro do guindaste. `js/render/trade-art.js` (`quarry`); `js/render/icons.js` marca o ícone do menu para ele não mudar.
- Proposta 1, enviada em 25/12/2026. Imagens em `aprovacoes/003/`.
- Resultado: **APROVADA** por Gabriel em 25/12/2026 20:42 (BRT).
- Palavras: "Aprovo o design da Pedreira profunda — Era IV, exatamente como apresentado." "Mantenha a bandeirinha na posição atual, sem elevar o mastro e sem outros ajustes."
- Verificação: trava pixel a pixel sem erros; só 7 peças novas, todas da Pedreira profunda Era IV; ícone, outras construções e eras sem mudança.
- Ressalva conhecida: no zoom 0,6 a bandeirinha azul perde contraste contra o telhado de ardósia.
- Desenho anterior: sem a bandeirinha (commit `df9aa5c`).
- Publicação: não autorizada.

## Diretriz · Era III com estandarte em pedestal (25/12/2026 20:52 e 20:55 BRT)
- Eras I e II: bandeirinha no telhado em todas as construções e variantes (posições a revisar depois; não mexer agora).
- Era III: sai a bandeirinha, entra o estandarte do time em pedestal próprio, como o do Posto avançado. Palavras: "eu quero que todos tenham um pedestalzinho com o estandarte." Telhado de torre na cor do time passa à cor padrão.
- Eras IV e V: não decididas; não mexer.
- Aprovação construção por construção, em lotes de 3 ou 4.

## 004 · Quartel, Casa (modelo 1) e Depósito (modelo 1) · Era III
- Alteração: estandarte em pedestal no lugar da bandeirinha (`army-art.js`, `homes-art.js`, `build-kit.js`). Ícone do menu inalterado.
- Imagens em `aprovacoes/004/`.
- Resultado: **APROVADAS**, uma a uma, por Gabriel em 25/12/2026 20:58 (BRT): "Quartel aprovado. Casa aprovada. Depósito aprovado."
- Verificação: trava sem erros; 21 peças (7 de cada).
- Desenho anterior: commit `df9aa5c`. Publicação: não autorizada.

## 005 · Base, Casa (modelos 2 e 3), Depósito (modelo 2) e Serraria · Era III
- Alteração: estandarte em pedestal; na Base, telhado da torre e da porta na cor padrão (`castle-art.js`, `homes-art.js`, `works-art.js`). Ícone do menu inalterado.
- A Base inimiga (`camp`) usa o mesmo desenho da Base e mudou junto.
- Imagens em `aprovacoes/005/`.
- Resultado: **APROVADAS** por Gabriel em 25/12/2026 21:01 (BRT): "Base está aprovada. Caso modelo 2 aprovado. Casa modelo 3 aprovado. Depósito modelo 2 aprovado. Serraria aprovada."
- Verificação: trava sem erros; 33 peças (Base 7, Base inimiga 7, Casa 8, Depósito 4, Serraria 7).
- Desenho anterior: commit `df9aa5c`. Publicação: não autorizada.

## 006 · Mercado · Era III
- Alteração: estandarte em pedestal no lugar da bandeirinha (`js/render/trade-art.js`). Ícone do menu inalterado.
- Imagem em `aprovacoes/006/`.
- Resultado: **APROVADA** por Gabriel em 25/12/2026 21:05 (BRT): "Mercado aprovado."
- Verificação: trava sem erros; 7 peças, só do Mercado Era III.
- Desenho anterior: commit `df9aa5c`. Publicação: não autorizada.

## 007 · Moinhos (modelos 1 e 2), Doca, Campo de arqueiros, Estábulo, Ferreiro e Cantaria · Era III
- Alteração: estandarte em pedestal no lugar da bandeirinha (`works-art.js`, `shore-art.js`, `army-art.js`, `shop-art.js`). Ícone do menu inalterado.
- Ajustes pedidos por Gabriel antes de aprovar: nos Moinhos, o saco fica na frente do pé do pedestal; na Doca, o estandarte fica no chão entre a casa e o guindaste.
- Imagens em `aprovacoes/007/`.
- Resultado: **APROVADAS** por Gabriel em 25/12/2026 21:10 (BRT): "Os dois moinhos tá aprovado. Doca aprovada. Campo de arqueiro e estábulo aprovado. Ferreiro e Cantaria aprovado também."
- Verificação: trava sem erros; 46 peças, só dessas construções na Era III.
- Desenho anterior: commit `df9aa5c`. Publicação: não autorizada.

## 008 · Oficina de cerco, Taverna, Biblioteca e Capela · Era III
- Alteração: estandarte em pedestal no lugar da bandeirinha (`shop-art.js`, `tavern-art.js`, `faith-art.js`). Ícone do menu inalterado. Na Oficina de cerco, substitui a bandeirinha do desenho aprovado em 002.
- Imagens em `aprovacoes/008/`.
- Resultado: **APROVADAS** por Gabriel em 25/12/2026 21:13 (BRT): "Todos dessa etapa estão aprovados."
- Verificação: trava sem erros; 28 peças, só dessas quatro construções na Era III.
- Desenho anterior: commit `df9aa5c` (Oficina de cerco: registro 002). Publicação: não autorizada.

## 009 · Aprisco e Cercado · Era III
- Alteração: estandarte em pedestal no lugar da bandeirinha (`pens-art.js`). Ícone do menu inalterado.
- Imagens em `aprovacoes/009/`.
- Resultado: **APROVADAS** por Gabriel em 25/12/2026 21:15 (BRT): "esses dois aprovados também."
- Verificação: trava sem erros; 15 peças, só Aprisco e Cercado na Era III.
- Desenho anterior: commit `df9aa5c`. Publicação: não autorizada.

## 010 · Cumeeiras da Era II e telhados das Eras IV e V sem a cor do time
- Alteração: cumeeira (Era II) e telhado de torre (Base e Base inimiga IV e V, Casa 1 V) na cor padrão do telhado. O Aprisco II ganhou bandeirinha (recomendação enviada junto da proposta), senão ficaria sem cor do time. Ícones inalterados.
- Imagens em `aprovacoes/010/` (a bandeirinha do Aprisco II não está nelas).
- Resultado: **APROVADAS** por Gabriel em 25/12/2026 21:19 (BRT): "Beleza, todos aprovados."
- Verificação: trava sem erros técnicos; 142 peças novas, só Eras II, IV e V dessas construções.
- Desenho anterior: commit `df9aa5c`. Publicação: não autorizada.

## 011 · Portões de paliçada · Eras I e II
- Alteração: a bandeirinha sai da verga sobre o vão (parecia flutuar com o portão aberto) e vai para o topo de um mourão (`wall-art.js`). Ícones inalterados.
- Imagens em `aprovacoes/011/`.
- Resultado: **APROVADA** por Gabriel em 25/12/2026 21:27 (BRT): "Eu gostei da proposta que você deu." (dito em resposta ao pedido "Aprova?").
- Verificação: trava sem erros; 24 peças, só paliçada nas Eras I e II.
- Desenho anterior: commit `df9aa5c`. Publicação: não autorizada.

## 012 · Lote 7: Torre, Torre de vigia, Mina, Fazenda e portões (Era III); Posto avançado (Era II)
- Alteração: estandarte em pedestal no lugar da bandeirinha (Era III); no Posto da Era II, bandeirinha no telhado no lugar do pedestal.
- Imagens em `/mnt/project-files/direcao-de-arte/execucao/E3-lote7/`.
- Resultado: **APROVADO** por Gabriel em 25/12/2026 21:37 (BRT): "Beleza, tá aprovado. Pode publicar já".
- Verificação: trava não rodada antes de publicar (pedido dele). Rodada depois, em 26/12: sem erros; 62 peças (Torre, Vigia, Mina, Fazenda e muros na Era III; Posto na II), registradas em `referencias.json`.
- Publicação: autorizada no mesmo pedido; v0.142.0 na `main` (commit b7a2ad9), com os registros 001 a 012 (só `js/`).

## 013 · Casa de palha (Casa, modelo 1) · Era I
- Alteração: parede de 6 para 18 px e telhado de 41 para 30 px; o beiral passa por cima da parede; a água de trás deixa de cobrir o oitão; toras deitadas ao lado, fora do beiral (`homes-art.js`, `strawHouse`). A anterior não vai para o Debug vitrine (regra dele de 25/12 21:52: só guarda grandes alterações ou quando pedir).
- Imagem em `aprovacoes/013/antes-depois.png`.
- Resultado: **APROVADA** por Gabriel em 25/12/2026 21:51 (BRT): "Beleza, está bom, mas não precisa publicar ainda. Vamos juntar mais coisas para fazer de uma vez."
- Verificação: trava (`--so predio/house/`), 4 peças novas, todas da Casa modelo 1 na Era I.
- Publicação: não autorizada (branch `arte/casa-palha-parede`).

## 014 · Casa deitada (Casa, modelo 2) · Era I
- Alteração: pontas das toras também na terceira quina (`homes-art.js`, `longHut`). Ajuste pequeno: a anterior não vai para o Debug vitrine.
- Imagem em `aprovacoes/014/antes-depois.png`.
- Resultado: **APROVADA** por Gabriel em 25/12/2026 21:54 (BRT): "Sim, a ponto da tora tá aprovada."
- Verificação: trava (`--so predio/house/era1`), só a Casa modelo 2 na Era I.
- Publicação: não autorizada (branch `arte/casa-palha-parede`).

## 015 · Moinho, modelo 2 · Eras II a V
- Alteração: base e saia de telha quadradas no lugar das redondas (`works-art.js`, `postMill`); obra e ruína com planta quadrada (`site-art.js`). Sem a antiga no Debug vitrine (ele não pediu).
- Imagem em `aprovacoes/015/antes-depois.png`.
- Resultado: **APROVADA** por Gabriel em 25/12/2026 21:58 (BRT): "Eu gostei da proposta."
- Verificação: trava (`--so predio/mill/`), só o modelo 2.
- Publicação: não autorizada (branch `arte/casa-palha-parede`).

## 016 · Base do Vermelho (`camp`) · Eras III a V
- Alteração: sai a pedra escura; fica igual à Base, só muda a cor do time (`castle-art.js`). No Debug vitrine sai a coluna "Base inimiga". Sem a antiga na vitrine (mudança pequena).
- Imagem em `aprovacoes/016/antes-depois.png`.
- Resultado: **APROVADA** por Gabriel em 25/12/2026 22:02 (BRT): "Pode fazer, pode tirar a pedra escura."
- Verificação: trava (`--so predio/camp/`), sem erro técnico.
- Publicação: não autorizada (branch `arte/casa-palha-parede`).

## 017 · Roças (fazendas encostadas) · Eras I a III
- Alteração: o mourão (Era III: estandarte) dos portões de trás passa a ser desenhado antes da plantação (`homes-art.js`). Arranjo com os portões da v0.145.0 (4 estandartes na quadra, 3 na escada). Só o Azul apareceu nas imagens.
- Imagem em `aprovacoes/017/antes-depois.png`.
- Resultado: **APROVADA** por Gabriel em 26/12/2026 00:13 (BRT), no cartão "Aprovar os mourões corrigidos nas roças das Eras I a III?": "Aprovar e publicar".
- Verificação: trava (`muro/fazendas`), só as 6 peças mudam; Eras IV e V iguais.
- Publicação: autorizada (v0.145.2).

## 018 · Roças (fazendas encostadas) · Eras IV e V
- Alteração: só o pilar que leva a bandeira fica sem bola; o do segundo portão volta a ter (`homes-art.js`). Muda só a escada; a quadra é a mesma apresentada antes. Só o Azul apareceu nas imagens. O padrão de identificação de time das Eras IV e V segue adiado.
- Imagem em `aprovacoes/018/antes-depois.png`.
- Resultado: **APROVADA** por Gabriel em 26/12/2026 00:20 (BRT), no cartão "Aprovar as roças das Eras IV e V com o pilar corrigido?": "Aprovar e publicar".
- Verificação: trava (`muro/fazendas`), só as 2 escadas mudam.
- Publicação: autorizada (v0.145.3).

## 019 · Fazenda sozinha · Eras I a V · trigo, cenoura, tomate
- Sem mudança de desenho: aprovação das peças como estão (portões da v0.145.0). Só o Azul.
- Imagem em `aprovacoes/019/antes-depois.png`.
- Resultado: **APROVADA** por Gabriel em 26/12/2026 00:27 (BRT), no cartão "Aprovar a fazenda sozinha como está, nas 5 eras e 3 plantações?": "Aprovar as 15".
- Nota: a v0.145.3 (aprovação 018) também devolveu a bola aos pilares dos portões da fazenda sozinha das Eras IV e V. A imagem desta aprovação já mostra esse desenho.

## 020 · Fazenda sozinha · Eras I a V · time Vermelho
- Sem mudança de desenho: as mesmas 15 peças da 019 no time Vermelho.
- Imagem em `aprovacoes/020/antes-depois.png`.
- Resultado: **APROVADA** por Gabriel em 26/12/2026 00:37 (BRT), no cartão "Aprovar a mesma fazenda sozinha no time vermelho?": "Aprovar as 15 vermelhas".

## 021 · Fazenda · todas as peças restantes (dano, pesquisas, obra e ícone)
- Sem mudança de desenho. Obra (Eras I a III) e ícone não tinham sido apresentados nesta conversa; a imagem guardada é a do que foi registrado.
- Imagem em `aprovacoes/021/antes-depois.png` (obra e ícone); dano e pesquisas em `aprovacoes/021/dano-pesquisas.png`.
- Resultado: **APROVADA** por Gabriel em 26/12/2026 00:43 (BRT): "Tudo que for relacionado à fazenda já prova de uma vez."

## 022 · Construções egípcias · pirâmides, templo, casa e obelisco
- Sem mudança de desenho. Só o Azul. O Colosso ficou de fora (segue provisório).
- Imagem em `aprovacoes/022/antes-depois.png`.
- Resultado: **APROVADAS** por Gabriel em 26/12/2026 01:17 (BRT), no cartão "Aprovar as 6 construções egípcias como estão hoje?": "5, sem o Colosso".

## 023 · Figuras de gente, elefante e camelo · corpo numa peça só, arma na frente, pés e patas
- Mudança: braço nasce do tronco; roupa e adereço por cima do ombro; arma na frente do braço; bota; casco e coxa do cavalo; patas do elefante; patas e pescoço do camelo; colar do Enfaixado.
- Imagens (antes e depois) em `aprovacoes/023/`: 01 a 30, 31, 34 a 38.
- Sem prancha própria, pelo mesmo desenho: elefante e camelo selvagens, carcaças, Cercado com animais guardados, ícones, cenas com tropas. A lança do camelo à frente da cabeça foi mostrada e publicada junto.
- Fora: deuses egípcios, navios e tripulação (revisão em outra conversa).
- Resultado: **APROVADAS** por Gabriel em 26/12/2026: "Ficou todos perfeitos" (01 a 30, 12:11 BRT); "o pescoço ficou bom" (12:38); "você já pode publicar essas alterações dessa conversa" (12:41 BRT).

## 024 · Animais, armas de guerra, navios e tripulação
- Mudança: coxas e patas numa peça com o corpo, cascos, patas do coelho e do lobo, lombo (urso, tigre, pantera, alce, lobo), chifre e orelha do búfalo, adereços por cima da cabeça, coleira menor, contrapeso da catapulta, clarão da bombarda, braços da tripulação, mão no remo e no arco, esporão da galé.
- Imagens em `aprovacoes/024/`.
- Sem prancha própria, pelo mesmo desenho: ícones, aldeias, construções com animais guardados, poses restantes. Antes de publicar, Claude conferiu poses e as cinco eras (carga, carrinho, carroça, relíquia, carcaças, fera exausta, cercado) sem mudar nada.
- Fora: deuses e subchefes egípcios (seguem em `aguardando.json`). Desenhos antigos do Debug não foram tocados.
- Resultado: **APROVADAS** por Gabriel em 26/12/2026: "Beleza, tá certo" (coleira, 13:20 BRT), "Tá ótimo" (armas de guerra, 13:31) e, para navios e o restante, "Faz a verificação, não precisa me mandar para validação, só garante que está tudo dentro dos padrões e aí pode publicar" (13:40 BRT).

## 025 · Dez tropas egípcias novas (arena do Debug expansão)
- Sacerdote sem, Lanceiro do Nilo, Arpoador dos pântanos, Escudeiro de Sobek, Machadeiro de Seth, Duas adagas, Escorpião do deserto, Corneteiro de guerra, Guarda sherden e Biga batedora.
- Imagens em `aprovacoes/025/`.
- Sem prancha própria, pelo mesmo desenho: ícones do painel e poses espelhadas.
- Resultado: **APROVADAS** por Gabriel em 26/12/2026: lote 1 ("Tá aprovado os design", 11:00 BRT) e, com o lote 1 refeito no padrão de figuras e o lote 2, "Ficou muito bom, aparentemente tudo dentro do padrão. Excelente." (14:58 BRT).

## 026 · Deuses egípcios e subchefes
- Os cinco deuses, o Falcão de Hórus, Apófis, Ammit, Leoa de Sekhmet e Crocodilo de Sobek: porte, caminhada, golpe e pronto, cor do time e ícones, como estão no jogo (v0.148.0).
- Sem prancha nova: ele avaliou o que já está na arena.
- Fora: construções egípcias (o Colosso segue provisório) e o ícone do urso de guerra.
- Resultado: **APROVADOS** por Gabriel em 26/12/2026 19:12 BRT: "sobre o ponto que você falou ali, que faltou minha aprovação na arte dos deuses e subchefes, tá aprovado".

## 027 · Texto de ajuda da formação nas Opções
- Só texto: as duas linhas da formação na ajuda, que passam a descrever a formação pelo botão (v0.174.0). Sem mudança de desenho.
- Resultado: **APROVADO** por Gabriel em 27/12/2026 09:02 BRT: "Pode atualizar", respondendo ao pedido para atualizar esse texto.

## 028 · Ícone do soldado mais alto, sem a ponta da lança
- Ícone do Exército e do soldado no Quartel (três níveis): o boneco sobe para ficar na altura do aldeão e a ponta da lança sai do quadro (v0.172.0). O desenho da unidade no mapa não muda.
- Resultado: **APROVADO** por Gabriel em 27/12/2026: "Publicar" no preview dos três ajustes (08:47 BRT) e, ao aviso da trava vermelha, "Avisa ele, tá aprovado, pra poder passar certinho." (09:10 BRT).

## 029 · Tela Nova partida com o Tipo de partida
- Tela como está desde a v0.178.0 (botão Voltar para o Tipo de partida). Sem mudança nas demais peças. A impressão é a que a trava deu no GitHub, igual na v0.178.0 e na v0.179.0.
- Resultado: **APROVADA** por Gabriel em 27/12/2026 17:29 BRT: "Pode marcar como aprova a tela".

## 030 · Nova partida com botões do mesmo tamanho
- Botões de mapa, tipo e terreno do mesmo tamanho, descrição só da opção escolhida e títulos das seções em destaque (v0.182.0). Impressão tirada da trava no GitHub.
- Resultado: **APROVADA** por Gabriel em 27/12/2026 21:17 BRT: "Ficou bom, ficou ótimo. Pode publicar.", vendo a imagem da tela.

## 031 · Piso das construções egípcias por era
- Todas as construções egípcias no jogo (partes 8 a 13): terra batida nas Eras I a III, pedra lisa na IV, pedra quadriculada na V. Importantes têm piso já na III (Casa do governador e Mercado; o Santuário fica como estava). Fazenda e Mina sem mudança; o medieval não mudou (v0.189.0).
- A trava ainda não cobre as construções egípcias jogáveis: não há impressão registrada para estas peças.
- Resultado: **APROVADO** por Gabriel em 28/12/2026 01:31 BRT: "os chãos ficou bom, tá? Pode definir o padrão [...] e aí publicar essas melhoras", vendo o preview por construção e era.

## 032 · Biga de lanceiro e Estábulo de bigas (Egito jogável, parte 14)
- Biga de lanceiro normal e pesada (Cavaleiro e Cavaleiro pesado) e Estábulo de bigas nas Eras III–V (v0.190.0).
- Imagens em `aprovacoes/032/`. Sem prancha própria: poses espelhadas, obra, dano, ruína e ícones (estes fora da trava).
- Resultado: **APROVADOS** por Gabriel em 28/12/2026: as bigas às 01:30 BRT ("Eu gostei das unidades") e o estábulo corrigido às 01:39 ("Beleza, tá aprovado. Pode publicar.").

## 033 · Torre e Vigia egípcias (Egito jogável, parte 15)
- Torre e Vigia nas Eras II–V, com Seteiras, Alvenaria reforçada (pé de granito) e as pesquisas da Vigia (v0.191.0; publicada em 28/12 às 13:24 BRT a pedido: "Pode publicar").
- Imagens em `aprovacoes/033/`. A trava ainda não cobre as construções egípcias jogáveis: não há impressão registrada para estas peças.
- Resultado: **APROVADAS** por Gabriel em 28/12/2026 12:47 BRT: "Agora ficou bom, ficou legal. Pode dar como aprovado esses pontos [...] Sem publicar", depois dos ajustes na Vigia (um X por lado, escada na face, cobertura maior) e no reforço.


## 034 · Cerca de junco, Muralha e portões egípcios (Egito jogável, parte 16)
- Cerca de junco nas Eras I–V, Muralha nas III–V e os portões simples e largos dos dois (v0.192.0).
- Imagens em `aprovacoes/034/`. A trava ainda não cobre as construções egípcias jogáveis: não há impressão registrada para estas peças.
- Resultado: **APROVADOS** por Gabriel em 28/12/2026 13:23 BRT: "Agora ficou bom, tá ok. Agora pode ver a questão de dano, construção. Quando estiver pronto, já publica."
- Obra, dano e ruína, feitos depois: **APROVADOS** em 28/12/2026 13:45 BRT: "Tudo certo, as imagens ficaram ok." Os ícones não estavam nas imagens e seguem sem avaliação.

## 035 · Oficina de cerco, Abrigo de sapadores e Torre de assalto (Egito jogável, parte 17)
- Oficina de cerco nas Eras III–V, Abrigo de sapadores (III–V) e Torre de assalto, normal e reforçada (v0.193.0).
- Imagens em `aprovacoes/035/`. A trava ainda não cobre as construções egípcias jogáveis: não há impressão registrada para estas peças.
- Resultado: **APROVADOS** por Gabriel em 28/12/2026 13:44 BRT: "Beleza, ficou bom. Pode fazer todos os testes necessários, publica e manda o coordenador seguir com as fases."
- Obra, dano, ruína, ícones e a saraivada de flechas da torre foram feitos depois da aprovação; ele ainda não os avaliou.
- Chuva de flechas da Torre de assalto (v0.193.1): **APROVADA** em 28/12/2026 15:10 BRT: "Sim, tá aprovado. Pode publicar."

## 036 · Templo em terraços e Sumo sacerdote (Egito jogável, parte 18)
- Templo nas Eras IV e V e Sumo sacerdote parado, andando e convertendo (v0.194.0).
- Imagens em `aprovacoes/036/`. A trava ainda não cobre as construções egípcias jogáveis: não há impressão registrada para estas peças.
- Resultado: **APROVADOS** por Gabriel em 28/12/2026 15:06 BRT: "Agora sim [...] aprovados, falta só as versões de construção e dano. Quando tiver pronto já publico."
- Obra, dano, ruína e ícones foram feitos depois da aprovação; ele ainda não os avaliou.
- Obra do Templo com as paredes da frente cobrindo os volumes de dentro (v0.194.1, `036/3-obra-dano-ruina.png`): **APROVADA** em 28/12/2026 17:39 BRT: "Isso, perfeito. Tá aprovado. Pode publicar". A mesma imagem mostra dano e ruína, que não mudaram.

## 037 · Monumentos egípcios: Obelisco, Colosso e Pirâmide (Egito jogável, parte 20)
- Os três no lote 6x6, Era V, com obra, dano, ruína e ícones (v0.195.0).
- Imagens em `aprovacoes/037/`. A trava ainda não cobre as construções egípcias jogáveis: não há impressão registrada para estas peças.
- Desenhos prontos **APROVADOS** por Gabriel em 28/12/2026 18:43 BRT: "Beleza, tudo aprovado aqui."
- Publicação autorizada em 28/12/2026 18:54 BRT, depois de enviadas obra, dano, ruína, ícones e Debug construções: "Isso aí, publica e boa."

## 038 · Fortaleza de fronteira (Egito jogável, parte 19)
- Cidadela egípcia no lote 6x6, Eras IV e V, com obra, dano, ruína e ícone (v0.196.0).
- Imagens em `aprovacoes/038/`. A trava ainda não cobre as construções egípcias jogáveis: não há impressão registrada para estas peças.
- Resultado: **APROVADA** por Gabriel em 28/12/2026 18:53 BRT: "Pode aprovar logo isso. E publica. Faz aí a construção, tudo, destruição e boa." A Era IV já tinha sido aprovada às 18:47 ("tá beleza").
- Obra, dano, ruína e ícone foram feitos depois dessa mensagem; ele ainda não os avaliou.

## 039 · Casa das Feras egípcia e leopardo (Egito jogável)
- Casa das Feras no lote 4x4, Eras IV e V, com obra, dano, ruína e ícone; leopardo selvagem, domado, de guerra e morto (v0.197.0).
- Imagens em `aprovacoes/039/`. A trava ainda não cobre as construções egípcias jogáveis: não há impressão registrada para estas peças.
- Desenho: conexão da muralha com a torrezinha e leopardo **APROVADOS** por Gabriel em 28/12/2026 19:39 BRT ("Meu pardo ficou ótimo", "Ficou ótima essa conexão").
- Jogo (obra, dano, ruína, ícones): em 28/12/2026 20:09 BRT pediu só a ordem da torre atrás da casa ("o restante tá bom"); corrigido e **publicação autorizada** às 20:31 BRT: "Beleza, então, pode publicar."

## 040 · Acampamento de estrangeiros e mercenários egípcios (substituto da Taverna)
- Acampamento no lote 3x3, Eras II a V, com obra, dano, ruína e ícone; machadeiro cananeu, lançador líbio, dardeiro cananeu, maceiro núbio e carro cananeu, com o bastão e a azagaia no ar (v0.198.0).
- Imagens em `aprovacoes/040/`. A trava ainda não cobre as construções e tropas egípcias jogáveis: não há impressão registrada para estas peças.
- Mercenários **APROVADOS** por Gabriel em 28/12/2026 19:50 BRT ("As unidades que você desenhou estão aprovadas"); o acampamento às 20:29 ("Não era exatamente o que eu queria, mas beleza, pode tá aprovado").
- Jogo (obra, dano, ruína, ícones e tiros): às 20:54 pediu que o que é lançado fosse a mesma arma segurada; corrigido e **APROVADO** com publicação autorizada às 20:58: "Beleza, agora sim ficou bom. Tá aprovado. Pode publicar."

## 041 · Substitutos egípcios do Exército e do Cercado
- Arqueiro composto, fundeiro de chumbo, Sapadores reais, Bastião de arqueiros, camelo, carro de bois, carro de burro, elefante de guerra e Cercado (Eras III a V), com obra, dano, ruína e ícones do Cercado e do Bastião (v0.199.0).
- Imagens em `aprovacoes/041/`. A trava ainda não cobre as construções e tropas egípcias jogáveis. As peças novas dela são só as do carro de burro, registradas em `referencias.json`.
- Tropas e montarias **APROVADAS** por Gabriel em 28/12/2026, uma a uma ("o arqueiro e o outro tá aprovado", "as unidades ali que você fez, camelo, elefante, o outro tá aprovado", "os carros de burro também tá bom", torre "Perfeito").
- Cercado **APROVADO** com a cobertura A e publicação autorizada às 20:53: "Beleza, tá ótimo. Aprovado, publica, encerra a trend."
- Obra, dano, ruína e ícones do Cercado e do Bastião **APROVADOS** às 21:17: "Aprovado". Na mesma mensagem foi avisado que a obra e a ruína do Bastião saem quadradas e o pronto é redondo; correção fica para depois.

## 042 · Obra e ruína redondas do Bastião de arqueiros
- Marcação, obra e ruína do Bastião egípcio (Eras IV e V) em anel, como o desenho pronto (v0.199.1). Defeito corrigido: saíam quadradas.
- Imagem em `aprovacoes/042/`. A trava ainda não cobre estas peças.
- **APROVADO** por Gabriel em 28/12/2026 22:07 BRT: "Blz aprovado".

## 043 · Porto do Nilo e barcos egípcios (substituto da Doca)
- Porto do Nilo (Eras II a V) com obra, dano, ruína e ícone; barco de pesca (canoa de papiro na Era II, barco com vela depois), três galés, três transportes, dois navios de fogo com naja e duas torres de arqueiros flutuantes (v0.200.0).
- Imagens em `aprovacoes/043/`. A trava ainda não cobre construções, tropas e barcos egípcios: não há impressão registrada para estas peças.
- **APROVADOS** por Gabriel em 28/12/2026 (BRT): Porto ("Beleza, aprovado"); canoa e transporte (22:23, "Esse daqui tá aprovado"); obra, dano e ruína (22:24, "tudo aprovado"); galés e pesca (22:21, "não tá perfeito, mas eu entendo. Então pode ir"); naja e torre (22:29, "está aprovado os dois"). Publicação autorizada às 22:30: "Beleza, pode publicar".
- Os ícones de botão dos barcos são o próprio desenho aprovado, reduzido; não foram mostrados em separado.

## 044 · Nomes dos botões da Doca (os dois lados)
- Pesca, Galé, Fogo, Barca, Torre/Cerco e melhorias II e III, para caberem inteiros (v0.200.1).
- **APROVADO** por Gabriel em 28/12/2026 22:44 BRT: "Está aprovado."

## 045 · Mapa do Nilo: zebra, hipopótamo, crocodilo alfa e o botão no menu
- Zebra, hipopótamo e crocodilo alfa (parados, andando, atacando, na água e abatidos), o botão "Nilo" em Nova partida e o mapa novo (v0.201.0). A doma fica para outra etapa.
- Imagens em `aprovacoes/045/`. O mapa em si (chão, rio) não é coberto pela trava.
- **APROVADOS** por Gabriel em 28/12/2026 (BRT): vivos ("Zebra e hipopótamo tá aprovado" 22:45; crocodilo preto 22:46); carcaças, mapa e menu 23:02 ("Beleza, tá aprovado"). Publicação autorizada às 23:16: "Pode publicar, ficou ótimo".
- As carcaças meia comida e podre são o mesmo desenho com a carne ou o tom mudados; não foram mostradas em separado.
- 045, trava no GitHub: a tela Nova partida sai com outra fonte do sistema lá (mesmo texto e mesmos botões, conferidos lado a lado em 28/12); impressão registrada em `equivalentes.json`.

## 046 · Egito: um desenho por era, leva 1 (camponês, camponesa, Batedor, Biga de lanceiro)
- Camponês, camponesa e Batedor nas Eras I a V; Biga de lanceiro (normal e pesada) nas Eras III a V. A Era III é o desenho que já existia (conferido pixel a pixel). v0.202.0.
- Imagens em `aprovacoes/046/`.
- **APROVADOS** por Gabriel em 28/12/2026 23:53 BRT: "Beleza, tá tudo aprovado. Pode pro próximo."
- Na trava: peças `egito/eras/*` (novas) e `egito/biga/*`, que a trava desenha na Era IV.

## 047 · crocodilo e hipopótamo domados e as iscas (v0.203.0)

- Crocodilo e hipopótamo domados (manta, faixa e enfeites na cor do time), as duas iscas (carne e capim), os dois ícones e a doma em jogo.
- Imagens em `aprovacoes/047/`.
- **APROVADOS** por Gabriel em 28/12/2026 (BRT): crocodilo "Parece que ficou bom o crocodilo agora" (23:38); o resto e publicação 23:54 ("Beleza, tá aprovado. Pode publicar.").

## 048 · Egito: um desenho por era, leva 2 (Arpoador, Duas adagas, Biga arqueira)

- Arpoador e Duas adagas: Eras II a V; Biga arqueira: III a V. A Era III é o desenho anterior.
- Imagens em `aprovacoes/048/`.
- **APROVADOS** por Gabriel em 29/12/2026 00:19 BRT: "Está ótimo, todos aprovados. Pode ir para os próximos."
- Na trava: peças `egito/eras/{arpoador,adagas,arqueira}/*`.

## 049 · Egito: um desenho por era, leva 3 (Sacerdote sem, Escudeiro de Sobek, Guarda sherden)

- Sacerdote sem e Escudeiro: Eras III a V; Sherden: IV e V. O desenho anterior segue na Era III (IV no Sherden).
- Imagens em `aprovacoes/049/`.
- **APROVADOS** por Gabriel em 29/12/2026 00:32 BRT: "Aprovado proximos".
- Na trava: peças `egito/eras/{sem,escudeiro,sherden}/*`.

## 050 · Egito: nomes das pesquisas e desenho por nível de Lanceiro, Khopesh e Medjai (v0.206.0)

- Lança longa do Nilo, Lanceiro da guarda real, Khopesh pesado, Medjai veterano e Arco longo medjai; 6 ícones novos (couraça de escamas, roda de seis raios, canais, tambor, espelho, pesos de deben); ícones dos dois lanceiros mais perto da figura.
- Imagens em `aprovacoes/050/`.
- **APROVADOS** por Gabriel: níveis e ícones em 28/12/2026 23:54 BRT ("O restante tudo aprovado"), com ajuste nos dois lanceiros; ajuste aprovado em 29/12 00:18 ("Excelente").

## 051 · Egito: Corneteiro de guerra (v0.207.0)

- Unidade nova do Quartel egípcio: `unidade/bugler/*` e a sombra.
- Imagem em `aprovacoes/051/`.
- **APROVADO** por Gabriel em 29/12/2026 00:20 BRT: "Beleza, todos aprovados. Pode ir para os próximos."

## 052 · Egito jogável inteiro na trava de arte
- A trava passou a desenhar o que o lado Egito mostra na partida (ids `egito/jogo/*` e ícones `icone/civ_*` e `icone/egb_*`): construções (eras, times, modelos, obra, dano, ruína, pesquisas), cerca, muralha e portões, tropas, camponeses, montarias, mercenários, barcos, tiros, leopardo e botões. Nenhum desenho mudou por causa disto.
- Imagens em `aprovacoes/052/` (da v0.201.0). São **amostra** (uma era de obra/dano/ruína, nem toda pose ou nível); a aprovação vale para o conjunto, e isso foi dito a ele.
- **APROVADO** por Gabriel em 28/12/2026 23:51 BRT, por cartão: "Tudo, menos a ruína do Campo". A ruína do Campo irrigado (Eras I a V) fica em `aguardando.json` para redesenhar.
- Entre o cartão e o registro, a `main` ganhou desenhos por era e por nível (aprovações 046, 048, 049 e 050): as peças dessas tropas são registradas já com esses desenhos, aprovados por ele lá.

## 053 · Egito: Sacerdotisa de Sekhmet, Porta-estandarte, Sacerdote leitor, Corredor de biga e Escalador (v0.208.0)
- Unidades novas, com um desenho por era (Sacerdotisa, Corredor e Escalador III a V; Porta-estandarte e Leitor IV e V).
- Imagens em `aprovacoes/053/`.
- **APROVADOS** por Gabriel em 29/12/2026 (BRT): os três primeiros "Beleza, todos aprovados" (00:20), Corredor e Escalador "Aptovado" (01:26), os desenhos por era "Aprovado proximos" (01:33).

## 054 · Egito: Canga com cestos e Burro com alforjes (v0.209.0)

- No lado Egito, o Carrinho de mão vira Canga com cestos (nos ombros andando e parado; pousada na luta) e a Carroça vira Burro com alforjes; dois ícones novos.
- Imagens em `aprovacoes/054/`.
- **APROVADOS** por Gabriel em 29/12/2026 (BRT): ícones "Ícones ok" (01:22), poses finais "Aprovados" (01:24). Na trava: `egito/eras/canga/*`, `egito/eras/burro/*`, `icone/eg_i_yoke` e `icone/eg_i_donkey`.

## 055 · Egito: desenho por era, levas 4 a 8 (v0.210.0)

- Composto, Sumo sacerdote, Machadeiro, Lançador, Dardeiro, Maceiro, Carro cananeu, Lanceiro, Khopesh, Medjai, Corneteiro, Carro de bois e Carro de burro mudam de desenho por era. A Era III (ou a que já existia) não mudou.
- Imagens em `aprovacoes/055/`.
- **APROVADOS** por Gabriel em 29/12/2026 (BRT): leva 4 "Está aprovado..." (00:51), leva 5 "Tá aprovado..." (01:08), levas 6 e 7 "Aprovados procimos" (01:23), leva 8 (2ª versão) "Aprovados próximo" (01:34).
- Na trava: `egito/eras/*` dessas unidades, `egito/jogo/*` e `unidade/{bugler,donkeycart}/*` correspondentes.
- Os barcos (levas 9 e seguinte) não entram: aguardam ok.

## 056 · Egito: barcos com desenho por era, leva 9 (v0.211.0)

- Barco de pesca (Era IV), Galé (II, IV e V) e Navio de fogo (IV e V) mudam de desenho. A Era III não mudou.
- Imagem em `aprovacoes/056/`.
- **APROVADOS** por Gabriel em 29/12/2026 08:24 BRT: "Marcos, estão aprovado" e, em seguida, "Barcos" (corrigindo "Marcos").
- Na trava: `egito/jogo/navio/{fishboat,galley,fireship}/*`.

## 057 · Egito: Barca e Torre flutuante com desenho por era, leva 10 (v0.212.0)

- Barca (Eras IV e V) e Torre flutuante (V) mudam de desenho. O que já existia não mudou.
- Imagem em `aprovacoes/057/`.
- **APROVADOS** por Gabriel em 29/12/2026 08:44 BRT: "Então ok, pode dar continuidade, faz aí", respondendo a "só falta o seu ok nela".
- Na trava: `egito/jogo/navio/{transport,siegeship}/*`.

## 058 · Egito: ruína do Campo irrigado vira roça destruída (v0.212.1)

- Só a ruína do Campo irrigado (Eras I a V) muda: muretes baixos quebrados, canal seco, trigo pisado e o shaduf (II a IV) ou a roda (V) caídos, no lugar da ruína com cara de casa.
- Imagem em `aprovacoes/058/`.
- **APROVADO** por Gabriel em 29/12/2026 08:54 BRT: "Tá aprovado, ficou muito bom."
- Na trava: `egito/jogo/predio/farm/era1..5/ruina`, que saem de `aguardando.json`.

## 059 · Medieval: Maceiro, Confessor, Pregador e Arqueiro real (v0.213.0)

- Unidades novas, só peças novas na trava. O que já existia não mudou.
- Imagens em `aprovacoes/059/` (a 2 substitui o Confessor e o Pregador da 1).
- **APROVADOS** por Gabriel em 29/12/2026 08:54 BRT: "Agora ficou bom. Tá aprovado."
- Na trava: `unidade/{maceman,confessor,preacher,royalarcher}/*`.
- No GitHub, 41 peças saem com diferença de suavização (no ícone do Arqueiro real e nos quadros pequenos); comparadas lado a lado e anotadas em `equivalentes.json`.

## 060 · Medieval: Monge, Sacerdote e Campeão por era (v0.215.0)

- Monge IV e V e Campeão V ganham forma e roupa próprias. No Sacerdote e no Campeão, o desenho antigo fica na IV, o da V é novo e a III é nova e mais simples (numa partida normal os dois só são treinados a partir da IV). Os ícones não mudam.
- Imagem em `aprovacoes/060/` (Sacerdote e Campeão; o Monge foi mostrado antes, na mesma conversa).
- **APROVADO** por Gabriel em 29/12/2026 18:57 BRT: "Aprovado".
- Na trava: `unidade/{healer era4-5, priest era5, champion era5}`, 72 peças.

## 061 · Medieval: mercenários por era, leva 2 (v0.217.0)

- Machadeiro e Fundeiro ganham desenho próprio nas Eras II, IV e V; Paveseiro, nas IV e V. A III é o desenho que já existia. Os ícones não mudam.
- Imagens em `aprovacoes/061/`.
- **APROVADO** por Gabriel em 29/12/2026 19:43 BRT: "aprovado".
- Na trava: `unidade/{axeman era1-2,4-5, slinger era1-2,4-5, paveser era4-5}`, 180 peças.

## 062 · Egito: Casa da Vida por era (v0.220.0)

- A Biblioteca do Egito deixa o desenho medieval: desenho próprio nas Eras III, IV e V (V: opção A, "sala das colunas"), com obra, dano e ruína.
- Imagens em `aprovacoes/062/`.
- **APROVADO** por Gabriel em 29/12/2026 20:04 BRT: "Beleza, pode publicar."
- Na trava: `egito/jogo/predio/library/*` e o ícone, 34 peças (os 33 desenhos e o ícone `egb_library3`).

## 063 · Egito: muro do Campo irrigado com as quinas fechadas (v0.221.0)

- O muro do conjunto de Campos passa a ser uma peça só, com quinas em meia-esquadria, nas Eras I a V. Faces retas e de cor lisa. Lavoura, shaduf, roda, obra e ruína não mudam de desenho.
- Imagens em `aprovacoes/063/`.
- **APROVADO** por Gabriel em 29/12/2026 20:04 BRT: "Ficou bom, pode publicar."
- Na trava: `egito/jogo/predio/farm/*` e `egito/jogo/muro/fazendas/*`, 55 peças.

## 064 · Medieval: Explorador, Emboscador e Montante por era, leva 3 (v0.222.0)

- Explorador ganha desenho novo nas Eras I, II, IV e V (a III é a de antes). Emboscador, nas II, IV e V. Montante, na V (a IV é a de antes). Os ícones não mudam.
- Imagens em `aprovacoes/064/`.
- **APROVADO** por Gabriel em 29/12/2026 21:25 BRT: "Aprovados".
- Na trava: `unidade/{scout era1-2,4-5, ambusher era2,4-5, greatsword era5}`, 144 peças.

## 065 · Medieval: resto das unidades por era, bandidos recrutados e animais domados (v0.222.0)

- Desenho por era do que faltava em terra e mar (levas 4 e 5), bandidos recrutados (Eras II a V) e animais domados.
- Ajustes pedidos no fim: mastro menor no lugar da vela triangular; braços e mãos do Maceiro no golpe (muda III e IV, aprovadas na 059); mantelete da catapulta V de perfil.
- Imagens em `aprovacoes/065/`. A catapulta vale a de `ajustes-catapulta-2.png`.
- **APROVADO** por Gabriel em 29/12/2026 22:29 BRT: "Ah, beleza, tá aprovado."
- Na trava: 2241 peças.

## 066 · Campanha: telas da missão 1 (v0.225.0)

- Telas novas: lista de missões, abertura, painel de objetivos e falas, pausa e fim da missão. O cartão Campanha deixou de ser "Em breve" e o topo mostra "Missão 1".
- Imagens em `aprovacoes/066/`.
- **APROVADO** por Gabriel em 30/12/2026 00:04 BRT, pelo cartão "Publicar para eu testar".

## 067 · Avisos no alto e correções da missão 1 (v0.227.0)

- Avisos (vermelhos e claros) colados na barra de recursos em todas as telas; no celular em pé, logo abaixo dos atalhos. Painel da missão abaixo dos gerenciadores.
- Imagens em `aprovacoes/067/`.
- **APROVADO** por Gabriel em 30/12/2026 13:07 BRT: "tudo que eu reclamei você já arrumou".

## 068 · Campanha: quadro da missão com a defesa pronta (v0.228.0)

- Texto novo no quadro: "Defesa pronta" e "Ficar de guarda: os saqueadores vão voltar" (antes o quadro ficava vazio).
- Imagem em `aprovacoes/068/`.
- **APROVADO** por Gabriel em 30/12/2026 22:56 BRT, pelo cartão "Publicar".

## 069 · Ícones das unidades só do Egito na Arena (v0.228.1)

- Corneta, Corredor, Escalador, Sacerdotisa, Estandarte e Leitor ganham ícone próprio e passam da lista Medievais para a Egípcios. Corredor e Estandarte reenquadrados (valem também na partida de Egito).
- Imagens em `aprovacoes/069/`.
- **APROVADO** por Gabriel em 30/12/2026 22:56 BRT, por cartão: "Aprovo, pode publicar".

## 070 · Campanha: cartão da missão 2 no menu (v0.229.0)

- O cartão "As águas do Nilo" deixa de ser "Em breve" (trancado até vencer a 1) e o Egito aparece fora do Debug, só na campanha.
- Imagem em `aprovacoes/070/`.
- **APROVADO** por Gabriel em 30/12/2026 23:28 BRT: "Publica para eu testar".

## 071 · Campanha: sem árvores junto das pontes (v0.229.1)

- Missão 1: saíram 9 árvores a até 2 casas das duas pontes; o tabuado cobria essas casas e atrapalhava o exército.
- Imagem em `aprovacoes/071/`.
- **APROVADO** por Gabriel em 30/12/2026 23:29 BRT, pelo cartão "Publicar".

## 072 · Campanha: sem árvores junto das pontes da missão 2 (v0.229.2)

- 10 árvores tiradas do mapa da missão 2 (também em save antigo).
- Imagem em `aprovacoes/072/`.
- **APROVADO** por Gabriel em 30/12/2026 23:52 BRT: "Pode".

## 073 · Debug Grécia: Templo IV e V, III sem acrotérios, obra, dano e ruína da Casa e do Templo (v0.232.0)

- Só o Debug civilizações. A trava de arte não cobre as construções gregas.
- Fontes em `docs/arte/originais/grecia/` (branch `arte/grecia`).
- **APROVADO** por Gabriel em 31/12/2026 19:04 BRT: "Beleza, tudo aprovado. Pode publicar."

## 074 · Debug Grécia: Estábulo e Oficina de cerco III–V, com obra, dano e ruína (v0.233.0)

- Só o Debug civilizações. A trava de arte não cobre as construções gregas.
- Fontes em `docs/arte/originais/grecia/` (branch `arte/grecia`).
- **APROVADO** por Gabriel em 31/12/2026: Oficina de cerco às 19:06 ("A oficina de circo tá aprovado") e o conjunto às 19:13 BRT: "Beleza, pode publicar então."

## 075 · Torre e Torre de sinais gregas + escada da Torre de vigia medieval (v0.236.0)

- Gregas: só o Debug civilizações; a trava não as cobre. Fontes em `docs/arte/originais/grecia/` (branch `arte/grecia`).
- Medieval, Era II: a escada acompanha a face da torre e encosta na plataforma (7 peças `predio/watch/era2/*`). Imagem em `aprovacoes/075/`.
- O `icone/watch` mudou junto; aprovado em 31/12 20:32 BRT ("Pode colocar. Me mostra como ficou o ícone.").
- **APROVADO** por Gabriel em 31/12/2026: escada ("sobre a escada do medieval, tá aprovado, tá?"), Torre e Vigia gregas às 19:39 BRT ("Aprovado.") e publicação às 20:14 ("Pode publicar então.").

## 076 · Debug Grécia: Forja II–V e Santuário III–V (v0.237.0)

- Só o Debug civilizações. A trava de arte não cobre as construções gregas.
- Aprovados os desenhos prontos; obra, dano, ruína e pedestais de relíquia ainda não desenhados.
- Fonte em `docs/arte/originais/grecia/forja-santuario.js`; imagem em `aprovacoes/076/`.
- **APROVADO** por Gabriel em 31/12/2026 20:17 BRT: "Ficou bom, pode publicar."

## 077 · "Medieval" vira França: o que é de outro povo sai (v0.238.0)

- Base da Era II vira o acampamento (o salão é dos Vikings); Maceiro V, Lanceiro a cavalo V, Quebra-escudo V, Salteador V e Brutamontes IV–V sem chifres (Teutões); ícone da Base na Era II. 122 peças na trava.
- Fundos do menu mudam junto (tropas e navio que saíram foram trocados); a trava não cobre.
- Os desenhos antigos ficam no Debug civilizações (abas Vikings, Teutões, Ingleses, Bizantinos). Imagem em `aprovacoes/077/`.
- **APROVADO** por Gabriel em 31/12/2026 20:26 BRT, no cartão: "Aprovo, pode publicar".

## 078 · Debug Grécia: obra, dano e ruína da Forja e do Santuário (v0.239.0)

- Só o Debug civilizações. A trava de arte não cobre as construções gregas.
- Inclui os pedestais de relíquia do Santuário, um de cada lado da porta.
- Código em `js/render/greece-craft-site.js`; imagens em `aprovacoes/078/`.
- **APROVADO** por Gabriel em 31/12/2026 20:33 BRT: "Aprovado, pode publicar."

## 079 · França: Franco-arqueiro e Navio de fogo de lança de fogo (v0.240.0)

- Repõem o Arco longo e o Navio de fogo de dragão, que saíram na v0.238.0. Mesmos números e custos.
- Peças: arqueiro de 3º nível (80, inclusive Eras I–III, que não aparecem em partida), Navio de fogo (192), chama (3) e 3 ícones. 278 na trava.
- No Navio de fogo foi aprovada a opção A (lança de fogo) das duas mostradas.
- **APROVADO** por Gabriel em 31/12/2026: as pranchas 21:43 BRT ("Estão aprovados"), os ícones 21:52 BRT ("Aprovados"). Imagens em `aprovacoes/079/`.

## 080 · França: mercenários, Base da Era II e tropas sem chifres (v0.241.0)

- Coustillier, Voulgier e Gendarme repõem Machadeiro, Montante e Cavaleiro negro. Base da Era II vira vila (paliçada, torre de madeira e casa comprida), com obra, dano e ruína. Maceiro V, Lanceiro V, Quebra-escudo V, Salteador V e Brutamontes IV–V sem chifres; no Quebra-escudo e no Salteador V o machado parado vai para trás. 406 peças na trava.
- **APROVADO** por Gabriel em 31/12/2026: mercenários 22:27 BRT, Base II e sem chifres 23:05 ("Blz tudo aprovado"), ícones, obra e ruína 23:32 ("o restante tá ok"), ícone do Voulgier 23:33 ("Ok"). Imagens em `aprovacoes/080/`.

## 081 · Montanhas e ravinas (v0.244.0)

- Serras de 3, 6 e 9 casas e ravina desenhadas no jogo; tela Nova partida com os tipos Montanhas e Ravinas.
- No jogo a pedra saiu um pouco menos detalhada que nas imagens das alturas (desenho acelerado para não travar); isso foi dito a ele antes do ok.
- **APROVADO** por Gabriel em 01/01/2027: alturas 13:30 BRT ("Aprovo as três"); tela e publicação 14:12 BRT ("Aprovo, pode publicar").

## 082 · Biblioteca, Taverna, Marmoraria e Porto gregos (v0.245.0)

- Só o Debug civilizações. A trava de arte não cobre as construções gregas; o barco guardado no Porto entrou em `ships-art.js` sem mudar nenhum pixel dos barcos do jogo.
- Fontes em `docs/arte/originais/grecia/` (branch `arte/grecia`).
- Porto: só a posição com água na frente. As outras três ainda não foram mostradas a ele.
- **APROVADO** por Gabriel em 01/01/2027: Biblioteca e Taverna (15:18 e 15:23 BRT); barco de pesca grego 15:50 ("O barco tá com ok"); Porto e Marmoraria e publicação 15:55 ("a Porto e a Pedreira tá aprovado, tá? Aí pode publicar junto com as outras duas construções."; por "Pedreira" entendemos a Marmoraria).

## 083 · Obra, dano e ruína gregas de 10 construções (v0.246.0)

- Pritaneu, Armazém, Lavoura, Moinho, Mina, Carpintaria, Mercado, Posto de fronteira, Quartel e Campo de arqueiros. A Lavoura só tem obra (o jogo não lhe dá dano nem ruína). Desenhos prontos sem mudança.
- Só o Debug civilizações. A trava de arte não cobre as construções gregas.
- **APROVADO** por Gabriel em 01/01/2027 16:46 BRT: "todas aprovadas".
