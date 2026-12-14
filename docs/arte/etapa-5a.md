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

Custo de cada aldeão: de ~0,05 para ~0,08 ms (andando) e de ~0,065 para ~0,10 ms (trabalhando). Com 100 aldeões, isso dá cerca de +3 ms com a CPU 4× mais lenta. Fica dentro do limite, mas é o maior risco.

## Mecânica
- Só `js/render/sprites.js` mudou: nenhuma hitbox, velocidade, coleta ou IA foi alterada.
- Os ícones continuam saindo de `drawUnit`.
