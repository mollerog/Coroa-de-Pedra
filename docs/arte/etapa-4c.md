# Etapa 4C — A Base nas 5 eras

## Resumo

A Base (lote 4×4) já mudava de forma a cada era: tenda, salão cercado, prefeitura, fortaleza e castelo. A forma ficou igual, para manter a identidade da Base como o marco de evolução. O que mudou foi o material, que agora segue o guia, e as **Seteiras** passaram a aparecer.

| Era | Antes | Agora |
|---|---|---|
| I Acampamento | tenda com ponta na cor do time | ponta de couro; a aba da porta fica na cor do time; lenha em troncos |
| II Vila | salão de madeira com palha | tábuas sobre soco, telhado de tabuinhas em duas águas, porta com moldura do time, janelas |
| III Cidade | prefeitura rebocada, torre com telhado do time | enxaimel sobre soco, sineira, moldura do time na porta, janelas; o telhado da torre continua na cor do time |
| IV Fortaleza | torres com telhado do time | torres de ardósia, menagem com telhado na cor do time, 4 estandartes grandes nas muralhas da frente e bandeira na menagem |
| V Castelo | pedra clara, telhados do time, faixas douradas largas | pedra lavrada (cor de mel), torres de ardósia, menagem com telhado na cor do time, frisos dourados finos, remates nas torres, estandartes com barra dourada; a coroa continua |

A Base inimiga continua com a pedra escura nas Eras III a V.

## Seteiras (pesquisa da Base)

Quem pesquisa Seteiras passa a ver fendas escuras nas faces da frente:

- **Era III:** na torre do sino e na prefeitura.
- **Era IV:** na muralha e nas torres.
- **Era V:** nas torres e na muralha da frente.

A pesquisa entra na chave do cache (`|s`).

## Antes e depois (`etapa-4c/`)

- `antes-depois.jpg`: as 5 eras, com o antes em cima e o depois embaixo.
- `seteiras.jpg`: as Eras III a V com a pesquisa feita.
- `celular.jpg`: celular de 390 px.
- `menagem-colorida.jpg`: a versão final das Eras III a V, com o telhado principal na cor do time.

## Testes

- **Vitrine** em desktop e celular, com e sem Seteiras: sem erros.
- **Partida real no Normal:** passei pelas 5 eras com vários prédios e depois salvei e carreguei, sem erros novos.
- **Mecânica:** só mudou `js/render/buildings.js`. Vida, flechas e alcance da Base não foram tocados.

## Desempenho

CPU 4× mais lenta, mediana de 3 rodadas, na mesma sessão que a v0.27.0:

| Cenário | Antes | Depois |
|---|---|---|
| Visão geral | 18,8 ms | 18,1 ms |
| Construções | 20,1 ms | 19,3 ms |
| Multidão | 50,7 ms | 52,5 ms |

Tudo ficou dentro do ruído, porque a Base fica em cache.

## Riscos e pontos fracos

- **Exceção ao guia, decidida pelo Gabriel:** só na Base, o telhado principal (torre na III, menagem na IV e V) continua na cor do time, para ela ser achada de longe. As outras torres da Base e os outros prédios seguem a regra.
- **Seteiras na Era III:** as fendas são pequenas e aparecem pouco no zoom 1.
