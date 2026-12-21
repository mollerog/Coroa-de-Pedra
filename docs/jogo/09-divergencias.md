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

## Corrigidos na v0.47.5 (com o ok do Gabriel, achados no questionário das construções)

1. **Balista dava +18 só ao Cavaleiro.** `updateBuildingDefense` (`js/combat.js`) olhava só o tipo exato; agora o bônus `cavalry` vale para todo montado (Arqueiro e Lanceiro a cavalo), como em `attackOf` e como a documentação dizia.
2. **+50% da Mina se repetia.** Derrubar e refazer a Mina dava +50% de novo a cada vez. Agora a jazida guarda `mineBoost` e o bônus sai uma vez só por jazida.
3. **Cancelar portão em obra deixava buraco.** O portão destrói a peça de muralha ao ser colocado; agora a fundação guarda a peça (`b.under`) e o cancelamento a devolve (`restoreUnder` em `js/buildings.js`).
4. **Fundação empurrava unidades para qualquer lado.** `createFoundation` mandava quem estava no lote para uma casa livre sorteada em volta, que podia ficar do outro lado da muralha. Agora vai para a casa livre mais perto da unidade; no empate, para o lado da Base dela (`pushOutTile`).

## Achados na atualização para a v0.84.0 (só documentação; o código não foi mexido)

1. **Treino de recrutas só vale para o Quartel.** Desde que o Campo de arqueiros tirou Arqueiro e Arcabuzeiro do Quartel (v0.68.0), a pesquisa só acelera Lanceiro e Espadachim (`buildings.js`: `b.type === 'barracks'`). A documentação antiga listava o Arqueiro e o Arcabuzeiro entre os beneficiados; corrigido em `03-unidades.md`.
2. **Texto de Ferraduras diz só três unidades.** A descrição no jogo fala em "Cavaleiro, Arqueiro e Lanceiro a cavalo", mas o código (`movement.js`) vale para todo `mounted`, então o **Cavaleiro real** também ganha os 15%. É só o texto que está incompleto.
3. **Avisos de era (`unlocks`) incompletos.** O da Era II não cita Campo de arqueiros, Torre de vigia, Moinho, Serraria, Doca nem Posto avançado; o da Era III não cita Espadachim, Besteiro nem Oficina de cantaria (`AGES` em `config.js`). A tabela de `04-eras.md` está completa.
4. **Nome "Poço de ouro" só no menu.** O tipo interno continua `deepmine` e o comentário no código ainda fala "Mina profunda".
5. **Comentário do Relevo desatualizado.** O comentário de `MAP_TYPES.hills` em `js/map.js` diz "sem bônus de altura", mas o bônus existe desde a v0.84.0.
6. **Mapas de Mar são "em teste".** As seis formas aparecem no menu, mas o plano da pesca ainda tem decisões em aberto; números de água medidos em 6 sementes por tamanho.

## Em aberto

- **Explorador não é "montado".** O desenho e o texto falam em cavaleiro leve, mas ele não leva o bônus contra montados (Lanceiro, Arcabuzeiro, Balista) nem ganha Ferraduras. Parece intencional (é unidade de visão, não de combate), por isso não foi mexido. Se for para mudar, é decisão de balanceamento.
