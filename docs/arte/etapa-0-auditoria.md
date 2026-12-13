# Etapa 0 — Auditoria e linha de base visual

Data: 13/12/2026 · Versão do jogo auditada: **0.17** (commit `d51766b`)

Nenhuma linha de código do jogo foi alterada nesta etapa. Foram criados apenas este relatório e duas ferramentas fora do jogo (`tools/arte/`).

---

## 1. Resumo

- Todo o visual é desenhado por código em canvas 2D, com 7 arquivos em `js/render/`. Não há imagens, gradientes, `shadowBlur` nem `Math.random()` no desenho.
- **Só o chão, o minimapa e os ícones são guardados prontos.** Construções, árvores e unidades são redesenhadas inteiras a cada quadro.
- **A luz já tem uma convenção** (sol no alto à esquerda), mas **não existe sombra projetada**, nem textura de material, nem estado de dano.
- **Só a Base muda com a era.** Ela lê a era do time na hora de desenhar, então quando a era muda, a Base já existente muda sozinha, sem recriar nada. Esse mesmo mecanismo serve para fazer todas as construções evoluírem (plano, item 4.3), sem mexer em dados do jogo.
- **O desempenho já está apertado com a CPU limitada em 4×.** A visão geral leva ~39 ms por quadro (≈ 25 quadros/s). O maior custo isolado é o **chão ampliado ou reduzido pelo zoom** (24 ms no zoom 0,45). Logo atrás vêm as construções (~0,5 ms cada).

---

## 2. Como um quadro é desenhado hoje

`js/main.js` chama `render()` (`js/render/renderer.js`) a cada quadro. A ordem é:

1. Fundo escuro.
2. **Chão** (`drawGround`): copia uma imagem pronta do mapa inteiro (3072×1536 px), ajustada ao zoom.
3. Contorno dos prédios selecionados e casas de posicionamento.
4. **Objetos ordenados por profundidade (`x + y`)**: recursos, construções e unidades. Só entra o que está na tela.
5. Silhuetas transparentes das suas unidades escondidas atrás de árvores ou prédios.
6. **Névoa**: losangos escuros por casa.
7. Ponto de reunião, fantasma de posicionamento, **efeitos**, barras de vida, caixa de seleção.

Mais três informações:
- **Zoom:** cada objeto é desenhado com `ctx.scale(zoom)`. O chão é uma imagem copiada com mudança de tamanho.
- **Resolução:** o canvas usa a densidade da tela limitada a 2× (`view.dpr`).
- **Animação:** tudo depende de `G.time`. Isso inclui bandeiras, pernas, ferramenta do aldeão, fogo do acampamento, portão que abre quando a própria tropa chega perto, e a lista `G.effects`.

### Funções de desenho compartilhadas (`js/render/draw.js`)

| Função | O que faz | Quem depende |
|---|---|---|
| `box` | Caixa isométrica `[topo, face esq., face dir.]` | Todas as construções; ícones de construção |
| `pyramid` | Telhado em pirâmide | Quase todas as construções e torres |
| `floor` | Losango no chão | Sombras de prédio, fazendas, obras, marcações, posicionamento |
| `doorway` | Porta ou faixa numa face | Construções |
| `poly`, `ellipse` | Formas básicas | Tudo (sprites, efeitos, mina, árvores) |
| `flag` | Bandeira animada | Construções, ponto de reunião |
| `bar` | Barra de vida | Renderer |

Mudar `box` ou `pyramid` muda **todas** as construções **e** os ícones de construção de uma vez. Isso é bom para a fundação visual (Etapa 1), mas exige conferir tudo.

---

## 3. Inventário do que é desenhado

### 3.1 Terreno — `js/render/ground.js`

| Elemento | Como é hoje | Guardado pronto? |
|---|---|---|
| Grama | Losango com tom do ruído `G.shade`, 4 tufos e flor ocasional por casa | Sim, imagem do mapa inteiro |
| Areia | Losango liso | Sim |
| Água | Losango azul com "ondinha" em metade das casas | Sim (sem animação) |
| Transições | **Nenhuma**: borda em degrau de losango | — |
| Minimapa | `js/render/minimap.js`, base pronta + pontos | Base sim |
| Névoa | `renderer.js/drawFog`: losangos por casa, borda serrilhada | Não, recalcula a cada quadro |

### 3.2 Recursos — `js/render/sprites.js`

| Recurso | Desenho | Muda com a coleta? |
|---|---|---|
| Árvore (madeira) | 2 formas: pinheiro (`id % 3 == 0`) e copa redonda; tamanho único | Não. Some quando acaba, **sem toco** |
| Mina de ouro | Rocha marrom com veio e pepitas | **Não** (o `amount` existe, mas o desenho não usa) |
| Arbusto de frutas (comida) | Arbusto + frutinhas | Sim: menos frutas conforme acaba |
| Fazenda (comida) | Em `buildings.js`, sulcos e plantas | Sim: plantas encolhem conforme a comida acaba |

### 3.3 Construções — `js/render/buildings.js`

Cores de material no topo do arquivo: `STONE`, `DARK_STONE`, `PLASTER`, `WOOD`, `SCAFFOLD`, `CANVAS`, `THATCH`, `TILE_ROOF`. Sombra = losango escuro do tamanho do lote (`SHADOW`).

| Construção | Função | Lote | Disponível desde | Muda com a era? |
|---|---|---|---|---|
| Base (jogador) / Base inimiga | `drawBase` → `drawCamp`, `drawVillage`, `drawTown`, `drawCastle`, `drawGrandCastle` | 4×4 | I | **Sim, 5 desenhos** |
| Casa | `drawHouse` | 2×2 | I | Não |
| Depósito | `drawStore` | 2×2 | I | Não |
| Fazenda | `drawFarm` | 2×2 | I | Não |
| Paliçada | `drawWall` | 1×1 em linha | I | Não |
| Quartel | `drawBarracks` | 3×3 | II | Não |
| Ferreiro | `drawBlacksmith` | 2×2 | II | Não |
| Torre | `drawTower` | 1×1 | II | Não |
| Portão | `drawGate` (abre sozinho) | 1×1 | II | Não |
| Estábulo | `drawStable` | 3×3 | III | Não |
| Capela | `drawChapel` | 2×2 | III | Não |
| Muralha de pedra | `drawWall` | 1×1 em linha | III | Não |
| Torre de pedra | `drawStoneTower` | 1×1 | IV | Não |
| Oficina de cerco | `drawSiegeWorkshop` | 3×3 | IV | Não |

**Estados que existem hoje:**

| Estado | Situação |
|---|---|
| Em obra | Caixa de andaime genérica que cresce (`drawConstruction`); peças de muralha têm uma versão menor |
| Pronto | Desenho normal |
| Danificado | **Não existe visual**: só a barra de vida |
| Destruído | **Não existe**: o prédio some na hora, com uma nuvem de poeira de 0,8 s |
| Selecionado | Contorno no chão |

### 3.4 Unidades — `js/render/sprites.js`

Origem no pé, humano ≈ 25 px de altura no zoom 1. Corpo em blocos com a cor do time. **Só 2 direções** (espelha para a esquerda).

| Unidade | Função | Animação hoje |
|---|---|---|
| Aldeão | `drawVillager` | Pernas ao andar; ferramenta balançando ao trabalhar (a mesma para madeira, ouro e comida); trouxa colorida quando carrega |
| Lanceiro | `drawSoldier` | Pernas |
| Arqueiro | `drawArcher` | Pernas |
| Cavaleiro | `drawCavalry` | Patas |
| Curandeiro | `drawHealer` | Pernas |
| Arcabuzeiro | `drawArquebus` | Pernas |
| Catapulta / Bombarda | `drawSiege` | Rodas |

Elementos comuns: sombra elíptica, anel de seleção, clarão branco ao levar golpe e martelinho do encarregado de obras. **Não existe animação de ataque nem de morte**: a unidade é removida na hora. As unidades não mudam com a era.

### 3.5 Efeitos — `renderer.js/drawEffects`

Flecha, pedra de catapulta, bala, rastro de tiro, fumaça, poeira, cruz de cura e marca de clique. Todos são formas simples com transparência.

### 3.6 Interface — `js/render/icons.js`, `css/style.css`, `js/ui.js`

**Ícones** (128×128, gerados uma vez ao abrir o jogo, guardados como data URL em memória):
- 8 de unidades e 14 de construções, gerados pelos **mesmos** desenhos do mapa;
- `keep1..keep5`, a Base em cada era;
- madeira, ouro e comida;
- 15 de ação: atacar, era, reunião, encarregado, grupo, espaço de grupo, cadeado, parar, cancelar, confirmar, limpar, área, menu, remover.

**Painéis:** CSS com verde-escuro chapado (`--bar`, `--bar2`), bordas finas e as fontes Cinzel e Alegreya Sans. Inclui as telas de menu, de nova partida e de opções.

---

## 4. As cinco eras hoje

- `G.age[time]` guarda a era de cada time. A Base escolhe o desenho com `b.era || G.age[b.team]` **na hora de desenhar**. Por isso uma Base já construída muda sozinha quando a era avança, sem recriar a entidade e sem mexer em vida, obra ou seleção.
- **Nenhuma outra construção nem unidade olha a era.**
- A barra de vida da Base sobe conforme a altura do desenho de cada era (`BASE_BAR`). As outras construções usam `tamanho × 24 px`.

**Consequência para o plano (item 4.3):** a atualização automática ao avançar de era já é segura e não toca em dados. Basta que cada função de desenho receba a era do time, como a Base já faz.

**Quantos desenhos o plano exige.** Uma construção só existe a partir da era em que é liberada. Contando só as eras em que cada uma existe:
- 4 construções × 5 eras (casa, depósito, fazenda, paliçada) = 20;
- 4 × 4 eras (quartel, ferreiro, torre, portão) = 16;
- 3 × 3 eras (estábulo, capela, muralha) = 9;
- 2 × 2 eras (torre de pedra, oficina) = 4;
- a Base, que já tem 5.

Isso dá **49 aparências novas**. Com a evolução gradual (mesma função de desenho, com detalhes ligados por era), isso é viável. Desenhar 49 prédios separados, não.

---

## 5. Cache, animação, zoom e redimensionamento

| Mecanismo | Situação |
|---|---|
| Cache do chão | Imagem de 3072×1536 px (≈ 18,9 MB de memória), feita uma vez por mapa (`buildGround`) |
| Cache do minimapa | Base pronta, redesenhada quando algo é construído ou destruído |
| Cache de ícones | 39 ícones de unidade, construção e recurso + 15 de ação, gerados ao abrir o jogo |
| Cache de construções, árvores e unidades | **Não existe** |
| Variação determinística | Árvore por `id % 3`; tufos do chão por semente. Nenhum `Math.random()` no desenho |
| Zoom | 0,45 a 1,8. Os objetos são vetoriais (nítidos); o chão é imagem ampliada (borrado acima de 1, e caro abaixo de 1) |
| Redimensionamento | `resize()` ajusta o canvas e redesenha na hora |
| Portão | `drawGate` procura tropas perto **varrendo todas as unidades**, para cada portão, a cada quadro |

---

## 6. Cena de referência

Arquivo: `tools/arte/cena.js`. Monta sempre o mesmo cenário, sem nenhum sorteio, com a lógica do jogo parada:

| Distrito | Conteúdo |
|---|---|
| Eras | As 5 Bases (Eras I a V) lado a lado |
| Natureza | Lago com areia, floresta densa, árvores soltas, 5 minas de ouro e 5 arbustos em vários níveis de coleta, aldeões trabalhando e carregando |
| Construções | Todas as construções azuis; quartel, casa, capela e torres vermelhas; Base inimiga; casa, quartel e fazenda em obra; fazenda quase vazia; paliçada e muralha com portões, cantos e uma peça em obra |
| Unidades | Os 8 tipos dos dois times, uma fileira andando, unidade ferida, unidade levando golpe, seleção e 9 efeitos congelados no ar |

Totais da cena: 28 unidades, 49 construções, 103 recursos e 9 efeitos. A medição de multidão acrescenta mais 160 unidades andando.

Do console do navegador: `const c = await import('./tools/arte/cena.js'); c.montarCena(); c.olhar('eras', 0.6)`.

---

## 7. Galeria "antes"

Comando: `node tools/arte/linha-de-base.cjs galeria <pasta>`. São 40 capturas:
- desktop 1280 px e celular 360 px (densidade 2×);
- vistas eras, natureza, construções e unidades, nos zooms 0,6, 1 e 1,6;
- visão geral no zoom 0,45;
- interface com o quartel selecionado;
- três capturas com névoa;
- menu inicial, nova partida e opções.

As imagens **não foram colocadas no repositório** (≈ 4 MB a cada etapa, que se somariam). A cena não tem sorteio, então a galeria de qualquer versão pode ser refeita rodando o script numa cópia daquele commit (`git worktree add`). A galeria desta etapa foi publicada como página para consulta.

---

## 8. Medições de desempenho (linha de base)

Comando: `node tools/arte/linha-de-base.cjs medir <pasta>`.

Como foi medido:
- Chromium sem janela, 1280×760 px, densidade 1×, **CPU 4× mais lenta**;
- "Desenho" = `render()` mais forçar o navegador a pintar de fato (`getImageData`), 80 quadros;
- "Quadro" = intervalo entre quadros do laço real, 115 quadros;
- valor final = mediana de 3 rodadas.

| Cenário | Objetos na tela | Desenho: média / p95 / pior | Quadro: média / pior |
|---|---|---|---|
| Visão geral, zoom 0,45 | 180 (103 rec., 49 constr., 28 unid.) | **39,1** / 43,3 / 45,5 ms | 46,4 / 66,7 ms |
| Construções, zoom 1 | ~70 | **19,8** / 23,1 / 23,8 ms | 23,8 / 33,4 ms |
| Multidão, zoom 0,8 | 182 unidades + 29 constr. | **42,1** / 49,4 / 67,7 ms | 47,7 / 83,3 ms |

Para 60 quadros/s, cada quadro tem 16,7 ms. Com CPU 4× mais lenta, o jogo **já não atinge 60 quadros/s** em nenhum dos três cenários.

### De onde vem o custo (mesmas condições, medição separada)

| Cenário | Chão | Recursos | Construções | Unidades |
|---|---|---|---|---|
| Visão geral 0,45 | **24,0 ms** | 8,2 ms (103) | **23,7 ms** (49) | 5,7 ms (28) |
| Construções 1,0 | 2,1 ms | 0,8 ms | **13,3 ms** (44) | 0,6 ms |
| Multidão 0,8 | 9,9 ms | — | 10,0 ms (29) | **20,4 ms** (182) |

Conclusões:
1. **Chão com zoom diferente de 1 é caro** (reduzir a imagem de 3072 px a cada quadro). No zoom 1 custa 2 ms; no 0,8 (perto do padrão do celular, 0,85) custa 10 ms; no 0,45 custa 24 ms.
2. **Cada construção custa ≈ 0,3 a 0,5 ms** (dezenas de polígonos). É o principal candidato a cache.
3. **Cada unidade custa ≈ 0,11 ms.** Com 180 unidades são 20 ms.

### Limites destas medições (incerto)

- O Chromium sem janela deste ambiente **provavelmente desenha por software** (sem placa de vídeo). Num celular ou PC com aceleração, a redução do chão pode custar bem menos. Não tenho como confirmar daqui.
- Entre rodadas iguais houve variação de até **~12%** (ex.: 38,5 a 43,3 ms). Um limite de "+20%" fica perto desse ruído, por isso a comparação deve sempre usar a mediana de 3 rodadas.
- A memória foi **calculada**, não medida: chão ≈ 18,9 MB; canvas principal 1280×760×4 ≈ 3,9 MB (no celular, com densidade 2×, ≈ 4,3 MB); ícones como data URL, alguns KB cada.

### Orçamento proposto

Para cada um dos 3 cenários, a mediana do tempo de desenho não pode piorar mais de 20% em relação a esta tabela, e o teste no seu celular tem que continuar fluido.

A Etapa 1, com cache de construções e do chão por faixa de zoom, deve **reduzir** estes números. Esse ganho é o que paga o detalhe das etapas seguintes.

---

## 9. Problemas visuais, por prioridade

Observados nas capturas da galeria:

1. **Terreno de tabuleiro.**
   - Manchas de grama em blocos diagonais, porque o tom é sorteado por casa.
   - Borda areia/água em degraus de losango.
   - Água chapada, sem fundo, margem ou brilho.
   - Chão borrado no zoom 1,6.
2. **Objetos "colados" no chão.** Sem sombra projetada nem oclusão; o losango escuro sob o prédio não indica de onde vem a luz.
3. **Materiais só por cor chapada.** Paredes lisas, telhados de dois tons, sem tábua, bloco, palha nem telha.
4. **Floresta repetitiva.** Duas formas de árvore, mesmo tamanho, alinhadas na grade: parece plantação.
5. **Unidades pequenas e parecidas** no zoom 0,6. Lanceiro, arcabuzeiro e curandeiro se distinguem pouco. Só 2 direções, sem ataque nem morte.
6. **Sem estados de dano, ruína, toco ou esgotamento da mina.**
7. **Só a Base evolui com a era.** O resto da cidade fica igual da Era I à V.
8. **Névoa com borda serrilhada.**
9. **Interface com cara de aplicativo** (verde-escuro chapado), sem diálogo com o mundo medieval.
10. **Detalhes:** barras de vida de obras vizinhas se sobrepõem; sombra elíptica das unidades fixa, sem direção.

---

## 10. Riscos técnicos

1. **Desempenho já no limite em CPU fraca.** Detalhe sem cache vai deixar o jogo lento no celular. O cache não é opcional.
2. **Cache × zoom contínuo.** O zoom vai de 0,45 a 1,8 e o celular usa densidade 2×. Faixas de zoom demais gastam memória; faixas de menos deixam o desenho borrado.
3. **Chão nítido custa memória.** Dobrar a resolução do chão passa de 18,9 MB para ≈ 75 MB, o que é arriscado no celular. Alternativa: desenhar o chão em blocos ou por faixa de zoom.
4. **Ícones por era.** Se as construções mudam de aparência por era, os ícones dos botões também devem mudar: até 49 ícones a mais, ou gerar de novo ao mudar de era. O custo de gerar ainda não foi medido.
5. **Altura dos prédios × barras de vida e silhuetas.**
   - A barra de vida usa `tamanho × 24 px`; prédios mais altos por era precisam de outra regra.
   - A transparência das unidades escondidas (`drawSilhouettes`) supõe uma altura máxima; árvores ou prédios mais altos podem esconder tropas sem mostrar a silhueta.
6. **Estados novos.** Ruína, corpo caído e toco não existem hoje. Dá para fazê-los **só visuais** (como os efeitos, sem dado de jogo), mas pelo plano (item 4.4) são estados novos e precisam da sua autorização quando chegarmos lá.
7. **Mudanças em `box` e `pyramid` se espalham** para todas as construções e ícones de uma vez.

---

## 11. O que não foi possível fazer aqui

- **Medir no seu celular.** Só você pode: abra a versão atual e diga se rola liso na visão geral e numa batalha grande.
- **Medir com placa de vídeo.** Os números servem para comparar uma etapa com a outra, não como valor absoluto.
- **Medir a memória diretamente.** Foi calculada.
