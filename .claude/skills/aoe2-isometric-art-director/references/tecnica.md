# Técnica de desenho (referência)

Como o código desenha. Regras de aparência ficam em `docs/arte/PADRAO.md`; se algo aqui divergir do código, o código vale.

## Convenções atuais do projeto (auditadas)

Leia o código antes de mudar qualquer coisa. Estes são os fatos de partida:

| Item | Convenção |
|---|---|
| Linguagem e motor | JavaScript puro (módulos ES), canvas 2D, sem bibliotecas |
| Projeção | Isométrica 2:1. Tile = 64×32 px (`TILE_W`, `TILE_H` em `js/config.js`). Mapas 48, 96 e 192 |
| Mundo → tela | `worldToScreen(x, y)` em `js/camera.js`. Zoom de 0,45 a 1,8 (`cam.zoom`) |
| Profundidade | Ordena por `x + y` (`js/render/renderer.js`). Prédio usa `x + y + size`; fazenda fica atrás de tudo |
| Primitivas | `js/render/draw.js`: `poly`, `ellipse`, `floor` (losango no chão), `box` (caixa isométrica), `pyramid` (telhado), `doorway`, `flag`, `bar` |
| Luz | Vem do **alto à esquerda da tela**. Em `box`, as cores são `[topo, face esquerda, face direita]`, com brilho ≈ 1,00 / 0,80 / 0,66 (ex.: `STONE`). Sombras de árvore vão para a direita |
| Sombras | Hoje: elipse sob unidades/árvores e losango escuro (`SHADOW`) sob prédios. Não há sombra projetada |
| Chão | `js/render/ground.js` desenha o mapa **uma vez** num canvas fora da tela e só copia a cada quadro. 3 tipos: grama, areia, água. Sem transição entre eles |
| Unidades | `js/render/units-art.js` (v0.99.0): mesmo padrão dos animais (silhueta em `Path2D`, contorno fino por baixo, membros com joelho e cotovelo calculados), olhando para a direita em 3/4, tipo lido pela arma e pela silhueta; cada pose vai para o cache (`frameOf`/`boxOf`). Em "pixels locais": origem no pé, zoom já aplicado. Aldeão ≈ 29 px de altura no zoom 1. Só 2 direções (espelha com `scale(-1, 1)`) · Etapa 5A: aldeão com ferramenta por trabalho e roupa por era; custo ~0,08–0,10 ms por aldeão (CPU 4×) |
| Construções | Arte atual em curvas: `build-kit.js` + um arquivo por grupo (`castle-art.js`, `homes-art.js` etc.). `box`/`pyramid` em `buildings.js` são o desenho antigo, só na vitrine. A Base muda em cada era, sempre no lote 4×4 |
| Cores de time | `TEAM_COLORS` = azul `#2f6fd6` (jogador), vermelho `#c8372d` (inimigo); `TEAM_COLORS_DARK` para sombra |
| Paletas de material | Constantes no topo de `buildings.js`: `STONE`, `DARK_STONE`, `PLASTER`, `WOOD`, `SCAFFOLD`, `CANVAS`, `THATCH`, `TILE_ROOF` |
| Ícones | Gerados pelos **mesmos** desenhos do mapa (`icons.js`, 128×128). Melhorar um sprite melhora o ícone dele |
| Névoa | Losangos escuros por cima de tudo (`drawFog`), com borda dura |
| Interface | HTML + CSS (`css/style.css`), variáveis `--bar`, `--ink`, `--gold`, `--accent`; fontes Cinzel (títulos) e Alegreya Sans |

Se o código divergir desta tabela, o código vale: atualize a tabela.

## Arquitetura recomendada para arte procedural

- **Biblioteca de arte (feita na Etapa 1)** em `js/render/`:
  - `palette.js`: luz única (`LIGHT`: topo 1,00 · esquerda 0,82 · direita 0,67), direção do sol para sombras (`SUN`: dx 0,72, dy 0,24 por px de altura), `faces(corDoTopo, material)` e `roof(esq, dir, material)`. **Toda cor de material nova nasce aqui**, nunca como array solto no desenho. A cor registra o material: `box`/`pyramid` descobrem sozinhos qual textura desenhar.
  - `materials.js`: texturas recortadas na face (stone, wood, plaster, canvas, thatch, tiles, slate), oclusão de contato na base das paredes e `rng`/`seedOf` (semente pela posição no MUNDO, nunca pela tela). Detalhe menor que ~2,2 px na tela não é desenhado.
  - `cache.js`: `drawCached(chave, assinatura, âncora, caixa, desenho)`. Construções prontas (chave = o objeto) e recursos (chave = variante, uma imagem para todas as árvores iguais). Refaz quando muda a assinatura, o zoom ou o DPR; durante a pinça estica a imagem velha e refaz nítido quando o zoom para (160 ms), com orçamento de 4 ms por quadro; limite de 14 Mpx com descarte do menos usado.
  - Partes animadas dentro de um desenho em cache: chame `animated(fn, ...args)` (fogo, fumaça) ou `flag(...)`; elas são gravadas e redesenhadas todo quadro por cima. **Qualquer coisa que dependa de `G.time` dentro de um desenho de construção precisa passar por `animated`.**
  - Assinatura (`buildingSig`): inclui tudo que muda a aparência (era, ligações da muralha, portão aberto). Estado visual novo (dano, aprimoramento) = acrescentar à assinatura, senão o cache mostra o desenho velho.
  - `shadows.js`: sombras projetadas. As de coisas paradas (árvores, prédios prontos do jogador) ficam assadas na imagem do chão (`ground.js`, só o pedaço que mudou é refeito); as que mudam (unidades, obras, prédios inimigos, por causa da névoa) são desenhadas por quadro num único caminho. Altura de sombra de cada prédio: tabela `MASS`/`BASE_MASS` (atualizar quando o desenho crescer).
  - Chaves de teste em `style` (draw.js): `detail`, `shadows`, `cache`.
- **Chão (feito na Etapa 2, `ground.js`):** campo de cores calculado ponto a ponto em meia resolução (`sample(x, y)` é a única fonte de cor e tipo do terreno: campo, detalhes e minimapa usam ela). Detalhes vetoriais e sombras paradas vão nos BLOCOS (512×256 px no zoom 1), desenhados no zoom atual, com orçamento de 6 ms por quadro e teto de 16 Mpx. Decoração nunca amarela nem vermelha (não parecer ouro/frutinha). Montar o chão custa ~125 ms (desktop): só no início da partida.
- **Vegetação e recursos (feito na Etapa 3, `flora.js` + `sprites.js`):** espécie e variação de árvore saem da POSIÇÃO (`treeKind`: bosques de 6×6 casas, 75% da espécie dominante; `treeShape`: 4 variações por espécie, fixas, uma imagem de cache por variação). Copas usam `foliage()` (sombra embaixo/direita, luz em cima/esquerda). Ouro tem estágios por quantidade (`goldStage`) e é ocre com brilho amarelo; pedra de enfeite é cinza-fria com musgo; arbusto de enfeite é verde sem fruto. Tocos (`G.stumps`, só desenho, não salvo) e vegetação baixa da borda da floresta vão assados no chão (`ground.js`). Altura de sombra de árvore vem de `treeShape`.
- **Animais (padrão aprovado pelo Gabriel em 22/12: "excelente, esse deve ser o padrão"; `fauna-art.js`):** todo bicho novo segue este desenho, nunca elipse com pernas de traço. Silhueta em curvas (`Path2D`) por parte (tronco, pescoço, cabeça, orelha, cauda); contorno fino e escuro da própria cor, traçado por baixo de todas as partes; luz no lombo, barriga clara e pelo recortados dentro da silhueta; pernas com articulação (`leg`) e passo/corrida próprios (`gait`); um traço que identifica a espécie a distância (galhada, presas, cauda); um gesto parado (pastar, respirar); carcaça deitada que mostra a carne conforme a coleta. Conferir de perto (6×) e no zoom 0,6/1/1,6 ao lado de um aldeão. Custo: ~0,03–0,04 ms por animal (desktop).
- **Névoa:** uma imagem (N+2)×(N+2), 1 pixel por casa, esticada com `setTransform` isométrico: bordas suaves e um desenho por quadro.
- **Nível de detalhe:** abaixo de um zoom mínimo, pule textura fina; acima, desenhe mais.
- **Qualidade gráfica** (alto/baixo) como opção do menu se o celular não aguentar o nível alto.

## Prédios por era (Etapa 4, guia em docs/arte/etapa-4-guia.md)

- Silhueta pela função, material pela era. Casa: estreita, com o oitão e a porta para a frente (`gable(..., 'y')`). Depósito: largo e baixo, de lado, com portão duplo (`gable(..., 'x')`).
- Materiais por era:
  - I: troncos (`LOG`) e palha.
  - II: tábuas sobre soco (`SOCLE`).
  - III: enxaimel (`PLASTER` + `halfTimber`/`TIMBER`) e telha.
  - IV: térreo de pedra, ardósia e estandarte.
  - V: pedra lavrada em dois andares, com dourado (`GILT`) só em remate, friso e moldura.
- Cor do time: na moldura da porta e na bandeirinha (I–III), no estandarte (IV–V).
- O tipo entra na lista de era da `buildingSig`, senão o cache não troca.
- Ajudantes em buildings.js: `eraOf`, `panelL`/`panelR` (retângulo numa face, alturas em px no zoom 1), `windowL`/`windowR`, `banner`, `finial`.
- O ícone do menu usa uma era fixa (`ICON_ERA` em icons.js: a primeira era do prédio, a partir da II).
- Amostra em v0.24.0. Desempenho dentro do ruído, porque os prédios ficam em cache.
- 4A (`docs/arte/etapa-4a.md`):
  - Pedra por era: `STONE` (III), `BLOCK` (IV, cinza), `ASHLAR` (V, cor de mel).
  - Portões: `gateLook(b)` diz o material; `bannerOn` pendura o estandarte na face certa conforme o eixo.
  - Muralha subindo (`wallH`): o desenho fica simples, sem soco nem cornija.
  - Fazenda: não fica em cache, então o desenho tem de ser barato. Use traçados agrupados em vez de `box` (a cerca feita de caixas custou +24%).
- 4B (`docs/arte/etapa-4b.md`):
  - `eraBody(era, X, Y, W, D, H)` monta o corpo: II tábuas, III enxaimel, IV pedra, V lavrada com friso. `eraRoof`, `eraEnd` e `eraDoor` cuidam de telhado, oitão e porta.
  - Cada prédio começa na era em que o jogo o libera: `Math.max(eraLiberada, eraOf(b))`.
  - Telhado na cor do time não vale mais: a cor vai na bandeirinha ou no estandarte.
- 4C (`docs/arte/etapa-4c.md`): a Base mantém a forma de cada era e troca só o material. A cor do time vai nos estandartes e na bandeira. Seteiras com `slitsL`/`slitsR`. Na Torre e na Balista (6A, v0.53.0), `slitsBoth` (fendas nas duas faces da frente, altura livre); a `buildingSig` leva `|s` nas três. Torre da Era V refeita na v0.53.1 (`drawTowerV`): nada de degrau largo e claro no meio do corpo nem vão entre ameias e telhado (lia como buraco); coruchéu alto recuado para não confundir com a Balista.
- 6B (v0.55.0): dano por `damageLevel` (≤ 75% rachadura + entulho no cache; ≤ 40% também fogo ou fumaça animados por `animated`). A rachadura vai na parede escolhida por `mainWall` a partir das caixas gravadas em `track.boxes`: prédio novo feito de `box` ganha rachadura sem código extra; forma sem caixa grande (tenda) fica só com entulho e fogo. Parte animada recebe pontos de tela já calculados. Ruína: efeito `ruin` de 10 s, entulho em cache. Conferir sempre no Debug vitrine, botão Dano.

## Desempenho (orçamento)

- Ferramentas: `tools/arte/cena.js` (cena de referência fixa, sem sorteio) e `node tools/arte/linha-de-base.cjs galeria|medir|tudo <pasta>`. Para refazer o "antes" de uma versão antiga, rode o script num `git worktree` daquele commit.
- Linha de base (v0.17, CPU 4× mais lenta, mediana de 3 rodadas; detalhes em `docs/arte/etapa-0-auditoria.md`): visão geral 0,45 = 39,1 ms; construções 1,0 = 19,8 ms; multidão (182 unidades) 0,8 = 42,1 ms por quadro. Maiores custos: chão redimensionado pelo zoom, construções (~0,4 ms cada), unidades (~0,11 ms cada). O ruído entre rodadas chega a ~12%.
- Depois da Etapa 1 (v0.18.0, mesma medição): visão geral 26,7 ms; construções 16,2 ms; multidão 39,9 ms. Cache e sombras assadas pagaram as texturas e as sombras com folga. O p95 da multidão oscila entre ~41 e ~58 ms de uma rodada para outra (ruído, com ou sem sombras).
- Depois da Etapa 2 (v0.19.0): visão geral 13,7 ms; construções 15,7 ms; multidão 33,0 ms.
- Antes/depois da Etapa 3 (v0.22 → v0.23.0): visão geral 15,4 → 14,6 ms; construções 15,6 → 13,5 ms; multidão 39,5 → 34,8 ms (dentro do ruído).
- Antes/depois da Etapa 4A (mesma sessão): visão geral 19,4 → 19,1 ms; construções 18,3 → 18,9 ms; multidão 45,7 → 45,3 ms (dentro do ruído). Os valores absolutos variam com a máquina, então compare sempre na mesma sessão.
- Regra de partida: o tempo médio por quadro não pode subir mais de **20%** em relação à linha de base, medido no Chromium com CPU limitada em 4×. Esse número é uma proposta e deve ser confirmado no celular real do usuário.
- Memória extra de cache e do chão: registrar o tamanho dos canvas criados. Canvas grandes demais quebram em celulares.
- Gradientes, `shadowBlur`, `filter` e composição são caros por quadro: só dentro de cache ou no chão pré-desenhado.

## Processo para cada alteração visual

1. **Entenda o uso:** função no jogo, tamanho em tela nos zooms 0,6 / 1 / 1,6, estados (obra, pronto, dano, seleção, era), animações.
2. **Leia o código atual** do elemento e das primitivas que ele usa.
3. **Brief curto:** silhueta, materiais, paleta, escala, luz, estados, custo estimado.
4. **Implemente** usando a biblioteca de arte; sem números mágicos de cor espalhados.
5. **Valide** com capturas de tela da cena de referência (antes/depois), desktop e celular (360 px), nos 3 zooms, com time azul e vermelho, com névoa ligada. Rode os testes de regressão e a medição de desempenho.
6. **Registre** decisões novas (cor, fator de luz, escala) nesta Skill ou no plano.
