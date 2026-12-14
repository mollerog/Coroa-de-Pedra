# Etapa 5A — Aldeão e base comum das unidades

## Resumo
- Todas as unidades a pé sobem levemente a cada passo (o corpo sobe, os pés ficam no chão).
- **Aldeão:**
  - Os braços balançam ao andar.
  - **Ferramenta por trabalho:** machado (madeira), picareta (ouro), foice (fazenda), cesto (frutinhas) e martelo (obra). Cada aldeão tem um ritmo próprio, então eles não batem todos juntos.
  - **Pesquisas visíveis:** Machado duplo (machado de duas lâminas), Serra de arco (serra dentada nas costas de quem corta madeira; quem carrega madeira leva tábuas serradas) e Mineração (picareta maior, de aço).
  - **Roupa por era:** a túnica fica sempre na cor do time.
    - Era I: perna crua e cinto de corda.
    - Era II: cinto de couro e bolsa.
    - Era III: mangas tingidas, fivela e capuz.
    - Era IV: chapéu de feltro.
    - Era V: faixa dourada no chapéu e na barra.
  - A era vem de `u.era` ou `G.age[time]`.

## Ficou de fora
- Vista de costas.
- Mudanças na morte.
- Militares e cerco (são a 5B).
- A serra não dá para ler no zoom 0,6. Ela só aparece de perto.

## Testes
- **Galeria:** 5 eras × 8 estados (parado, andando, 4 coletas, obra, carregando), com e sem pesquisas, nos zooms 2,2 e 0,6.
- **Partida rodando sozinha:** 100 s de jogo com as pesquisas ligadas. Nenhum erro de JS, e nenhum campo novo foi gravado na unidade (o save não muda).

## Desempenho (CPU 4× mais lenta, mediana de 3 rodadas, main e branch medidas em seguida)
| Cena | main | 5A |
|---|---|---|
| Visão geral 0,45 | 16,4 ms | 16,2 ms |
| Construções 1,0 | 18,4 ms | 19,5 ms |
| Multidão (188 unidades) 0,8 | 40,3 ms | 43,6 ms (+8%) |

Custo por aldeão, depois do barateamento (braços e cabo desenhados como retângulos; com zoom abaixo de 0,7 saem a serra, o braço de trás e a borda do capuz):

| | main | 5A (1ª versão) | 5A (atual) |
|---|---|---|---|
| Andando, zoom 1 | 0,053 ms | ~0,08 ms | 0,071 ms (+33%) |
| Trabalhando, zoom 1 | 0,071 ms | ~0,10 ms | 0,094 ms (+32%) |
| Andando, zoom 0,6 | 0,049 ms | ~0,08 ms | 0,063 ms (+29%) |

Os valores são com a CPU 4× mais lenta. Com 200 aldeões na tela, isso dá cerca de +3 ms. Na medição de 400 unidades (população 200), a arte nova não mudou o resultado. O gargalo é a separação entre unidades, que é outra tarefa.

## Mecânica
- Só `js/render/sprites.js` mudou: nenhuma hitbox, velocidade, coleta ou IA foi alterada.
- Os ícones continuam saindo de `drawUnit`.

## Versão
v0.31.0: main no commit bacc885, artefato na versão 1797215287-e050.
