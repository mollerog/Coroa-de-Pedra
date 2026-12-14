# 09 · Divergências encontradas

Ao montar esta documentação, alguns pontos do código, dos textos do jogo e do README antigo não batem. **Nada foi corrigido**: fica registrado para decidir depois. A documentação segue sempre o que o **código** faz.

## Regras que podem ser bugs ou decisões não registradas

1. **Conserto ignora a pedra no custo.** `repairCostPerHp` (em `js/units.js`) soma só comida, madeira e ouro do custo; prédio sem nenhum desses vale 300. Efeito:
   - Muralha de pedra (custa só 8 de pedra) cai no "vale 300": consertar uma peça do zero custa **150 de madeira**, para uma peça que custa 8 de pedra (a Paliçada conserta do zero por 2 de madeira).
   - Torre, Balista, Capela e Portão de pedra ficam com conserto barato, porque a pedra (a maior parte do custo deles) não conta. Ex.: a Balista conserta do zero por 50 de madeira.
2. **Flechas de ferro vale para mais gente do que o texto diz.** O texto fala de "Arqueiros (a pé e a cavalo) e flechas do castelo"; no código vale para todo atirador que não é aldeão nem cerco (inclui o **Arcabuzeiro**) e para todas as construções que atiram (Base, **Torre** e **Balista**).
3. **Forja vale para o Explorador.** O texto cita Lanceiro, Cavaleiro e Lanceiro a cavalo; o Explorador também é corpo a corpo e ganha +2 por nível.
4. **Seteiras vale para a Balista também.** O texto diz "Torres e Base"; o código dá +1 de alcance a toda construção que atira.
5. **Explorador não é "montado".** O desenho e o texto falam em cavaleiro leve, mas ele não leva o bônus contra montados (Lanceiro, Arcabuzeiro, Balista) e não ganha Ferraduras. Parece intencional, mas não está escrito em lugar nenhum do jogo.

## Textos do jogo incompletos

6. **Aviso de era (`unlocks` em `AGES`)** deixa coisas de fora:
   - Era II: não cita Mina, Mercado, Portão largo de madeira, nem as pesquisas de coleta.
   - Era III: não cita Portão largo de pedra, Seteiras, Serra, Poço escorado, Treino de recrutas, Ferraduras, Ervas, Lança longa.
   - Era IV: não cita Mina profunda, Pedreira profunda, Carroça, Arco longo, Rotação, Barda.
   - Era V: não cita a pesquisa Contrapeso.
   A lista completa está em [04-eras.md](04-eras.md).

## README.md da raiz desatualizado

7. O `README.md` da raiz ainda diz:
   - "sobrevivendo às ondas de ataque": não há ondas com hora marcada desde a v0.38.0.
   - "O mundo é uma grade de 48×48 casas": hoje são 48, 96 ou 192.
   - "A Era II libera Estábulo/Cavaleiro": o Estábulo é da Era III.
   - "Ferreiro: 2 níveis cada": são 3.
   - "avança no Castelo": avança na Base (que só vira Castelo na Era V).
   - "Névoa só vale para o jogador": a IA tem névoa própria desde a v0.38.0.
   - "1º ataque: aviso com contagem regressiva no último minuto": hoje só o Fácil avisa, 30 s antes de cada ataque.
   - "`FORMATION_RANK` em `js/movement.js`": hoje se chama `ROLE`.
   - A árvore de arquivos não lista `fog.js`, `intel.js`, `save.js`, `audio.js`, `title.js`, `camera.js` e outros.

## Comentários de código antigos (sem efeito no jogo)

8. `config.js` chama a Base do Vermelho de "fortaleza / castelo do inimigo"; `map.js` chama a Era I de "Era da Aldeia" (no jogo é "Era do Acampamento").
