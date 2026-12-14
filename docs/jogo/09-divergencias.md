# 09 · Divergências encontradas

Pontos em que o código, os textos do jogo e o README não batiam, achados ao montar esta documentação.

## Corrigidos na v0.44.1 (com o ok do Gabriel)

1. **Conserto ignorava a pedra no custo.** `repairCostPerHp` (`js/units.js`) somava só comida, madeira e ouro; a Muralha de pedra (só pedra) caía no "vale 300" e custava 150 de madeira para consertar do zero, e Torre, Balista, Capela e portões de pedra saíam baratos demais. Agora a pedra entra no valor: do zero, Muralha 4, Torre 55, Balista 125 de madeira. O conserto continua pago só em madeira.
2. **Flechas de ferro:** o texto agora diz que vale para Arqueiro, Arqueiro a cavalo, Arcabuzeiro e para Base, Torre e Balista (era o que o código já fazia).
3. **Forja:** o texto agora inclui o Explorador.
4. **Seteiras:** o texto agora diz "Base, Torre e Balista".
5. **Avisos de era (`unlocks`):** completados com Mina, Mercado, portões largos, Seteiras, Mina e Pedreira profundas, Contrapeso e "novas pesquisas".
6. **README.md da raiz:** objetivo (sem "ondas"), mapas 48/96/192, Estábulo na Era III, Ferreiro com 3 níveis, eras na Base, névoa da IA, ataques sem hora marcada, `ROLE` no lugar de `FORMATION_RANK`, arquivos que faltavam na árvore e link para esta documentação.
7. **Comentários antigos:** "fortaleza do inimigo" (`config.js`) e "Era da Aldeia" (`map.js`).

## Em aberto

- **Explorador não é "montado".** O desenho e o texto falam em cavaleiro leve, mas ele não leva o bônus contra montados (Lanceiro, Arcabuzeiro, Balista) nem ganha Ferraduras. Parece intencional (é unidade de visão, não de combate), por isso não foi mexido. Se for para mudar, é decisão de balanceamento.
