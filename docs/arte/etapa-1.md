# Etapa 1 — Fundação visual (v0.18.0)

## Resumo

Luz única, sombras projetadas, oclusão de contato e texturas de material, tudo procedural e sem mudar nenhuma silhueta. Para pagar o custo, os desenhos estáticos passaram a ser guardados em cache e as sombras de coisas paradas foram assadas no chão. O resultado ficou **mais bonito e mais rápido** que antes.

## O que entrou

| Arquivo | Função |
|---|---|
| `js/render/palette.js` | Luz única: topo 1,00, face esquerda 0,82, direita 0,67. Sol no alto à esquerda (sombra para a direita). Cores de material com o material registrado. |
| `js/render/materials.js` | Texturas recortadas na face: pedra (fiadas e juntas desencontradas, pedras mais claras e escuras), madeira (tábuas e veios), reboco (manchas), lona (costuras), palha (fiadas e fios), telha e ardósia (fiadas e juntas). Mais oclusão de contato na base das paredes e semente por posição no mundo. |
| `js/render/cache.js` | Cache de desenho estático por construção ou recurso, com partes animadas (bandeira, fogo, fumaça) redesenhadas ao vivo por cima. Invalida por assinatura, zoom e DPR. Tem orçamento de tempo e de memória. |
| `js/render/shadows.js` | Sombras projetadas: de árvores, prédios, torres, muralhas e unidades. |
| `js/render/ground.js` | Sombras das coisas paradas assadas na imagem do chão. Quando algo muda, refaz só o pedaço afetado. |

## Antes e depois

As capturas estão em `docs/arte/etapa-1/` (o "antes" é a v0.17.4, capturada na mesma cena).

## Desempenho

Chromium com CPU 4× mais lenta, mediana de 3 rodadas, mesma cena de referência.

| Cenário | Linha de base (v0.17) | v0.18.0 |
|---|---|---|
| Visão geral, zoom 0,45 | 39,1 ms (p95 43,3) | **26,7 ms** (p95 38,1) |
| Construções, zoom 1,0 | 19,8 ms (p95 23,1) | **16,2 ms** (p95 21,1) |
| Multidão de 188 unidades, zoom 0,8 | 42,1 ms (p95 49,4) | **39,9 ms** (p95 57,6*) |

\* O p95 da multidão oscila entre ~41 e ~58 ms de rodada para rodada, com ou sem sombras. É ruído, não custo novo: a média caiu.

Memória do cache de desenhos:

| Situação | Memória |
|---|---|
| Visão geral, desktop | 2 MB |
| Celular 360 px @2×, zoom 1 | 10 MB |
| Celular 360 px @2×, zoom 1,8 | 17 MB |
| Desktop @2×, zoom 1,8 | 36 MB |

Teto do cache: 14 Mpx (~56 MB). Além disso, a imagem do chão com sombras é uma segunda cópia do chão: **+18,9 MB fixos**.

## Testes

- **Cache contra desenho direto, comparados pixel a pixel** (5 vistas, DPR 1 e 2): só diferem bordas de meio pixel, por causa do alinhamento ao pixel físico. Nada cortado nem faltando.
- **Sombra assada:** ao cortar a árvore, a sombra some (a área clareia de 377 para 481).
- **Pesquisa "Muralhas de pedra" em andamento:** as peças saem do cache e mostram a pedra subindo.
- **Regressão:** a bateria inteira passou (batch, t14, rep, tabs, chain, walls, walls2, heal, siege, title, groups, uib, m14, t13, wallui, sw, swp, vm, bq, fit). Nenhum erro na página.

## O que ficou de fora (de propósito)

- **Unidades:** só ganharam sombra projetada. Silhueta e animação ficam para a Etapa 5.
- **Chão, transições e vegetação:** Etapas 2 e 3. As árvores só ganharam sombra e cache.
- **Estados de dano:** não existem ainda. Quando entrarem, vão para a assinatura do cache.
- **Opção de qualidade gráfica:** não foi necessária, porque ficou mais rápido.

## Riscos

1. **Desempenho no celular real:** ainda não medi. O Chromium sem placa de vídeo provavelmente desenha por software. Não tenho certeza de como o seu aparelho se comporta.
2. **Memória:** +18,9 MB fixos do chão com sombras, mais até 17 MB de cache no celular. Celulares antigos podem descartar canvas grandes.
3. **Ao parar o zoom:** por até ~160 ms os prédios aparecem esticados (borrados) antes de serem refeitos nítidos. É visível se você prestar atenção.
4. **Meio pixel:** prédios em cache podem ficar até meio pixel fora do lugar em relação às unidades.
5. **Névoa:** a sombra de uma árvore em área nunca vista pode aparecer na borda da névoa.

## Mecânica

Nenhuma regra mudou: footprint, colisão, seleção, profundidade e números estão iguais. Só mudaram arquivos de `js/render/` e a ferramenta de medição, que agora espera 500 ms antes de cada foto.
