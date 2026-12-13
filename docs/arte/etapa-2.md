# Etapa 2 — Terreno (v0.19.0)

## Resumo

O chão deixou de ser um tabuleiro de losangos. Agora é um campo contínuo, calculado ponto a ponto com ruído fixo do mapa, com detalhes vetoriais nítidos por cima e cortado em blocos desenhados no zoom atual. A névoa ficou com bordas suaves. Ficou mais bonito e bem mais rápido.

## O que entrou (`js/render/ground.js` reescrito, névoa em `renderer.js`)

| Item | Como |
|---|---|
| Transições grama, areia e água | Interpolação entre centros de casa + ruído de forma: margens irregulares sem emenda. |
| Água | Rasa ou funda (pela quantidade de água em volta), espuma na margem, ondinhas paradas e brilho animado leve (traços que acendem e apagam; nenhum abaixo do zoom 0,55). |
| Areia | Fica molhada perto da água e ganha marcas de vento. |
| Grama | Manchas amplas de tom (quente, fria e seca), luminosidade variada, tufos claros e escuros. |
| Terra | Manchas naturais de terra exposta, terra batida em volta das bases e das minas de ouro, trilhas da base até o centro do mapa e até o ouro mais perto. Só decorativas: os caminhos reais não mudaram. |
| Decoração | Flores brancas, lilás e azuis; pedrinhas cinza; gravetos. Nada amarelo nem vermelho, para não parecer ouro nem frutinha. |
| Névoa | Imagem de 1 pixel por casa esticada na projeção, com suavização: bordas macias e um único desenho por quadro, em vez de um losango por casa. |
| Minimapa | Usa a mesma função de cor do chão. |
| Sombras paradas | Agora assadas dentro dos blocos, nítidas. A segunda cópia do chão saiu. |

## Desempenho

Mesma medição de antes: CPU 4× mais lenta, mediana de 3 rodadas.

| Cenário | Linha de base | v0.18.0 | v0.19.0 |
|---|---|---|---|
| Visão geral, zoom 0,45 | 39,1 ms | 26,7 ms | **13,7 ms** |
| Construções, zoom 1,0 | 19,8 ms | 16,2 ms | **15,7 ms** |
| Multidão de 188 unidades | 42,1 ms | 39,9 ms | **33,0 ms** |

- **Montar o chão** (início da partida, ao carregar, na tela inicial): 125 ms no computador e ~620 ms com a CPU 4× mais lenta. **No celular, o começo da partida deve travar por cerca de meio segundo.**
- **Memória do chão:**

  | | v0.18.0 | v0.19.0 |
  |---|---|---|
  | Fixa | 2 × 18,9 MB | campo de cores de 4,7 MB |
  | Blocos guardados | — | 3,6 MB na visão geral; até 26 MB no celular em zoom 1,8 (teto de 16 Mpx) |

## Testes

- Galeria completa (desktop e celular, 3 zooms, com névoa, tela inicial).
- Sombra da árvore some ao cortá-la: o bloco é refeito.
- Bateria de regressão inteira: sem erros na página, sem estouro de layout.

## Ficou de fora

- Árvores e recursos: Etapa 3.
- Margem desenhada como linha vetorial nítida: a espuma vem do campo de cores, um pouco macia no zoom máximo.

## Riscos

1. Meio segundo de espera ao começar a partida no celular. Se incomodar, dá para montar o chão aos poucos durante a transição.
2. A névoa suave escurece até metade da casa visível na borda, e a casa escura da borda fica meio transparente. O que está ali dentro continua escondido, porque unidades e prédios usam a regra antiga.
3. Durante a pinça, os blocos ficam esticados (borrados) por até ~160 ms.
4. A cena de referência tem 5 bases, por isso mostra mais trilhas do que uma partida normal, que tem duas.

## Mecânica

Nenhuma regra mudou. `G.tile`, os bloqueios e os caminhos são os mesmos; só o desenho mudou.
