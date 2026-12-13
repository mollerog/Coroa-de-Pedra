# Etapa 3 — Árvores, vegetação e recursos (v0.23.0)

## Resumo

As florestas ganharam três espécies que se agrupam em bosques. Cada espécie tem quatro variações de altura, largura, inclinação e tom. Os recursos ficaram mais fáceis de reconhecer:

- o ouro tem volume e diminui conforme é minerado;
- as frutas aparecem em cachos que somem com a coleta.

Árvores cortadas deixam um toco. A borda das florestas ganhou arbustos baixos e samambaias, e o chão ganhou pedras de enfeite cinza. Nenhuma regra mudou.

## O que entrou

| Item | Como |
|---|---|
| Espécies | **Copa larga** (cúpula de 9 bolhas, tronco grosso com raiz), **pinheiro** (4 andares, metade clara e metade escura pela luz) e **bétula** (tronco claro com marcas, copa alta e estreita). |
| Bosques | A espécie dominante sai da mancha de 6×6 casas e vale para 75% das árvores dela; o resto é misturado (`js/render/flora.js`). Tudo é sorteado pela posição: a mesma árvore sai sempre igual, inclusive depois de carregar um jogo salvo. |
| Variação | 4 por espécie: escala de 0,88 a 1,14, inclinação de até ±2 px e tom de ±10%. São 12 imagens em cache para todas as árvores do mapa. |
| Sombras | A sombra projetada usa a altura e a largura de cada espécie. |
| Toco | Fica no chão quando a árvore acaba. É só desenho, assado no bloco do chão: não bloqueia nada, some se uma obra for feita em cima e **não é salvo** (some ao carregar). |
| Borda da floresta | Arbustos verdes baixos (sem fruto, para não parecer comida) e samambaias nas casas vizinhas a 2 ou mais árvores do começo da partida. |
| Pedras de enfeite | Cinza-fria com musgo, raras e só em grama livre. O ouro é ocre e tem brilho amarelo, então não se confundem. |
| Ouro | Rocha ocre com face de luz e face de sombra, veios e pepitas com brilho. Tem 4 estágios pela quantidade que sobra (300+, 200+, 100+ e menos de 100): a rocha encolhe e perde pepitas. Há 2 formatos. |
| Frutas | Folhagem cheia com luz e sombra, e um cacho de 3 frutas a cada 25 de comida (de 6 cachos até 0). |
| Ícone da madeira | Sempre a árvore de copa larga. |

## Desempenho

Mesma medição de sempre: CPU 4× mais lenta, mediana de 3 rodadas, tempo de desenho por quadro.

| Cenário | v0.22 (antes) | v0.23 (depois) |
|---|---|---|
| Visão geral, zoom 0,45 | 15,4 ms | 14,6 ms |
| Construções, zoom 1,0 | 15,6 ms | 13,5 ms |
| Multidão de 188 unidades | 39,5 ms | 34,8 ms |

Não ficou mais pesado. A diferença está dentro do ruído entre rodadas, que chega a ~12%. O cache passou de 4 imagens de recurso para até 12 de árvore, 8 de ouro e 14 de frutas, todas pequenas (menos de 60×80 px no zoom 1).

## O que ficou de fora

- **Árvore balançando com o vento:** fica para a Etapa 6 (atmosfera). Exigiria desenhar fora do cache.
- **Árvore com estado "sendo cortada"** (copa menor conforme a madeira acaba): o plano pede só os estados que já existem, e a árvore hoje só tem "inteira" e "acabou". O toco cobre o "acabou".
- **Toco salvo no jogo salvo:** mudaria o formato do save, o que a regra da arte proíbe.

## Riscos

- O verde-claro das bétulas foi escurecido uma vez. Se ainda competir com as cores de time no seu celular, dá para escurecer mais.
- Os arbustos da borda nascem da floresta do começo da partida. Floresta cortada deixa os arbustos no lugar, o que é natural, mas não some.
