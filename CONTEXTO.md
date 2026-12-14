# Contexto e progresso — Coroa de Pedra

Leia este arquivo primeiro em cada sessão (ver `EFICIENCIA.md`). Mantenha-o curto: só o estado atual, as decisões e as pendências.

## Projeto

- RTS medieval isométrico original, em JS puro (módulos ES), com Canvas 2D e CSS. Sem build e sem imagens: tudo é desenhado por código. Única exceção: os ícones do app e da aba em `icons/` (PNG exigido pelo PWA), gerados de um SVG por `node tools/icones/gerar.cjs`; não edite os PNGs à mão.
- Repositório: `mollerog/Coroa-de-Pedra`, branch `main`. Publicado no GitHub Pages e num artefato do claude.ai (slug `2fc85d1d-6497-4d8b-a55a-86bd628d9360`).
- Versão atual: **v0.47.4** (Debug construções: botão Só da era; antes: a v0.47.3 foi Mina volta a se ligar à jazida depois da 1ª árvore cortada: desenho certo na pedra, bônus da Mina e uma Mina por jazida, quebrados desde a v0.32.0; antes: a v0.47.2 foi busca de caminho no mapa grande: ao bater no limite de casas, um teste rápido de alcance decide se a busca segue até achar; acabou o "sem caminho" falso no 192; antes: a v0.47.1 foi Debug construções completo: todos os prédios em toda era, Azul × Vermelho e espelhados, variações, botões Pesquisas e Obra; antes: a v0.47.0 foi Debug construções por era; Nova partida com Fácil, Normal, Difícil e o cartão Debug que abre os modos de teste; antes: a v0.46.0 foi mapas justos e sementes: terreno Justo/Livre, código do mapa na pausa/fim, campo de semente, lista Mapas salvos; antes: a v0.45.0 foi Debug IAs: jeito de jogar por lado, Equilibrada ou Agressiva, e IAs fazendo Torre/Balista só neste modo; antes: a v0.44.1 foi conserto passa a contar a pedra no custo; textos de Forja, Flechas, Seteiras e avisos de era corrigidos; README atualizado; documentação do jogo em `docs/jogo/`; antes: a v0.44.0 foi correções do playtest no Difícil: gasto "−N" ao lado do recurso, aldeão sem fruta ajuda Fazenda em obra, motivo do "não dá" na prévia, minimapa maior no 96/192, Pop. cheia não move a câmera no PC, aviso não vaza após a derrota; antes: a v0.43.0 foi cavalaria nova: Arqueiro a cavalo que recua e Lanceiro a cavalo com carga; antes: a v0.42.0 foi Debug IAs: duas IAs jogam entre si, dificuldade e trapaças por lado, você só assiste; a v0.41.0 foi recurso Pedra: jazidas, custos de defesa/prédios de pedra/eras em pedra, Mina também na pedra, Pedreira profunda, IA junta pedra; antes: a v0.40.1 foi formação Coluna, 2 de largura seguindo o rastro do líder; a v0.40.0 foi formações de grupo: Retângulo, Linha, Caixa, Espalhada, com caminho único do grupo e fim do giro; a v0.39.1 foi menu do navegador bloqueado na página inteira durante a partida; a v0.39.0 foi zoom mais afastado no médio (0,32) e no grande (0,25), com bonecos simples de longe; a v0.38.0 foi IA que explora: névoa própria, Explorador, ataques pelo que vê; sem ondas com hora marcada; antes: traço de muralha 24/40/64 peças conforme o mapa e custo total do traço na prévia; a v0.36.1 foi a rolagem pela borda de cima e de baixo da tela; a v0.36.0 foi a Etapa 5B: militares e cerco; a v0.35.1 foi o fim da travadinha ao cair árvore e Debug mestre com população sem casas; a v0.35.0 foi o Debug mestre: trapaças escolhidas ao começar; a v0.34.0 foi derrubar qualquer prédio pronto, menos a Base, devolvendo 50% × vida; a v0.33.0 foi a Torre de pedra virou Balista: tiro lento e pesado, +bônus contra cavaleiro e cerco, mira neles primeiro, balista desenhada no topo; tipo interno continua `stonetower`; a v0.32.0 foi população 70/120/200 por tamanho de mapa e otimização com muitas unidades; a v0.31.1 foi a tecla C: 1 toque seleciona os encarregados, 2 toques vão até um e alternam; a v0.31.0 foi a Etapa 5A; a v0.30.0 foi mapas 48, 96 e 192; a v0.29.1 foi o ícone de coroa de pedra; a v0.29.0 foi o espelho de prédio) (`js/version.js` e `version.json`, que precisam ser iguais).
- Respostas ao usuário em português do Brasil, críticas e diretas. Quando não houver certeza, dizer.

## Mapa do código (só o essencial)

| Arquivo | Papel |
|---|---|
| `js/config.js` | Dados: `BUILDINGS` (= `DEF`), `UNITS`, `CITY_TECHS`, `BUILD_TABS`, `DIFFICULTY`, constantes |
| `js/state.js` | `G` (estado), `cam`, `cityOn(team, tech)`, `canWalk`, `openGate`, `infinite()`, `turbo()` |
| `js/buildings.js` | Colocação (`placeProblem`, `canPlace`, `placeBuilding`, muralhas em linha, portão largo `wideTiles`/`placeWide`), pesquisas, reforço |
| `js/entities.js` | `addBuilding`, `addUnit`, `kill`, `removeResource` |
| `js/units.js` | Comportamento das unidades (coleta, obra, mina profunda) |
| `js/combat.js` | `rangeOf`, `siegeTarget` |
| `js/enemy.js` | IA (decisões) |
| `js/intel.js` | Névoa e memória da IA |
| `js/ui.js` | Menus, botões, ajuda |
| `js/save.js` | Save: copia todos os campos da entidade (campos novos são salvos sozinhos) |
| `js/render/draw.js` | Primitivas: `box`, `pyramid`, `gable` (duas águas), `poly`, `ellipse`, `flag`, `floor` |
| `js/render/palette.js` | Materiais: `faces()`, `roof()`, `STONE`, `PLASTER`, `WOOD`, `LOG`, `TIMBER`, `SOCLE`, `GILT`, telhados |
| `js/render/buildings.js` | Desenho dos prédios. `buildingSig` = chave do cache (inclua a era quando o desenho depende dela) |
| `js/render/sprites.js` | Unidades, árvores e recursos. A carga do Carrinho e da Carroça fica em `drawHaul` |
| `js/render/shadows.js`, `ground.js`, `flora.js`, `icons.js`, `renderer.js` | Sombras, chão, espécies de árvore, ícones, laço de desenho, prévia de colocação |

## Como trabalhar

- **Documentação do jogo:** `docs/jogo/` (números tirados do `config.js`). Ao mudar números, regras ou textos do jogo, atualize o arquivo correspondente ali.

- **Testes:** scripts Playwright temporários servindo o repositório por `page.route('http://g.local/**')`. `window.game` = `{G, updateGame, startGame, saveGame, app}`. Para os botões aparecerem: `ui.refreshActions()` + `ui.updateUI()`.
- **Arte:** `node tools/arte/linha-de-base.cjs galeria|medir|tudo <pasta>` (desempenho com CPU 4× mais lenta; o ruído entre rodadas é de ~10–15%).
- **Release:**
  1. Subir a versão nos dois arquivos.
  2. Commit com os trailers de coautoria.
  3. `git -c push.negotiate=true push origin main`.
  4. Republicar o artefato com `publish_files` (só os arquivos alterados, `base_version` = a última).
  - Módulo JS novo precisa de uma linha `modulepreload` em `index.html`.

## Plano de arte (`.claude/skills/aoe2-isometric-art-director/PLANO_DE_DESENVOLVIMENTO.md`)

| Etapa | Estado |
|---|---|
| 0 Auditoria · 1 Fundação visual · 2 Terreno · 3 Vegetação e recursos | ✅ aprovadas |
| 4.1 Guia das 5 eras + amostra (Casa, Depósito) | ✅ aprovada (guia em `docs/arte/etapa-4-guia.md`) |
| 4A Econômicas e residenciais (fazenda, muralhas, paliçadas, portões, mina, mina profunda, mercado) | ✅ aprovada, v0.26.0 (`docs/arte/etapa-4a.md`) |
| 4B Militares e de apoio (quartel, estábulo, ferreiro, capela, oficina, torres) | ✅ aprovada, v0.27.0 (`docs/arte/etapa-4b.md`) |
| 4C Base nas 5 eras + Seteiras | ✅ aprovada, v0.28.0 (`docs/arte/etapa-4c.md`) |
| 5A Aldeão e base comum das unidades | ✅ aprovada, v0.31.0 (`docs/arte/etapa-5a.md`) |
| 5B Militares e cerco (Arco longo, Lança longa, Barda, Contrapeso) | ✅ aprovada, v0.36.0 (`docs/arte/etapa-5b.md`) |
| 6 Efeitos · 7 Interface · 8 Polimento | ⏸️ |

O relatório de cada etapa de arte deve trazer: resumo, antes e depois, o que ficou de fora, testes, desempenho comparado à linha de base, riscos, a confirmação de que a mecânica não mudou, versão/commit/artefato e a atualização da Skill.

## Decisões técnicas em vigor

- **Prédios por era:** a forma diz a função, o material diz a era.
  - Materiais:
    - I: troncos e palha.
    - II: tábuas, base de pedra e tabuinhas.
    - III: enxaimel e telha.
    - IV: pedra, ardósia e estandarte.
    - V: pedra lavrada em dois andares, com dourado discreto.
  - A era vem de `eraOf(b)` = `b.era` ou `G.age[time]`. Os ícones do menu usam uma era fixa.
- **Cor do time:** na porta e na bandeirinha (Eras I–III), no estandarte (Eras IV–V). Exceção (4C): o telhado principal da Base (torre na III, menagem na IV e V) fica na cor do time.
- **Pedras por era:** `STONE` na III, `BLOCK` (cinza) na IV, `ASHLAR` (cor de mel) na V. A muralha não leva dourado.
- **Fazenda:** fica fora do cache. Nada de `box` na cerca de madeira, só traçados.
- **`buildingSig`:** inclui a era em todos os prédios. Os ajudantes `eraBody`, `eraRoof`, `eraEnd` e `eraDoor` montam corpo, telhado e porta por era (4B).
- **Animação:** nada de novo dentro do cache (sem fumaça em casas).
- **Tamanho do mapa:** `MAP_SIZE` é `let` em `config.js` e muda por `setMapSize` (48, 96 ou 192, em `MAP_SIZES`; preferência `prefs.mapSize`). Quem importa `MAP_SIZE` vê o valor novo; não guardar derivados dele no carregamento do módulo (o chão recalcula em `sizeGround`). Nos maiores, água e matas repetem o padrão do 48 e o ouro/frutas do meio são espelhados por blocos de 48 (ver Mapa e semente). Cena de início e `tools/arte/cena.js` ficam sempre em 48. O save guarda `size` (sem ele, 48). O teto de população (`MAX_POP`, também `let`) vem do tamanho: 70 / 120 / 200 por time (`MAP_SIZES[].pop`), para os dois lados. O traço máximo de muralha/paliçada (`MAX_WALL_LINE`, `let`) também: 24 / 40 / 64 peças (`MAP_SIZES[].wall`); a prévia mostra peças e custo total junto do fim do traço (vermelho se não dá para pagar tudo).
- **Mapa e semente (v0.46.0):** `generateMap(seed, level, fair)`; `G.map = { seed, size, fair, gen }` (vai no save). Justo: água e matas da metade do Vermelho copiam a do Azul (giro de meia volta no centro; `src` em `map.js`); a cor da grama não espelha. Todo recurso sai por `placePair`: só entra se a casa espelhada também puder, então recursos são iguais casa por casa também no Livre. Aldeões e Explorador do Vermelho no ponto espelhado. Código `P|M|G-J|L-semente` (`mapCode`/`parseMapCode`); semente sem caminho → tenta semente+1 (até 40) e avisa. `app.mapCode` = código digitado para a próxima partida; Debug IAs sorteia sempre Justo. Lista em `prefs.maps` (`cp_maps`, até 50, guarda `gen`); mudar o gerador = subir `MAP_GEN` (mapas salvos avisam). Teclas do jogo são ignoradas com foco em campo de texto. Busca de caminho (v0.47.2): passando de `maxNodes`, `reachable` (busca simples, mesmas regras) decide: alcançável → o A* segue até achar; senão para como antes (com `nearest`, vai ao melhor visto). O último "sem saída" fica guardado no mesmo `G.time` para o mesmo objetivo (atacantes juntos pagam um teste só). Antes, 47 de 58 sementes descartadas do 192 tinham caminho; caminhos que já davam certo saem idênticos; códigos salvos continuam valendo (a semente aceita não muda).
- **Portão largo:**
  - Não existe prédio `widegate` no jogo: ao construir, ele vira 3 peças `gate`/`stonegate`.
  - Campos de cada peça: `wg` (grupo), `wi` (-1, 0, 1), `wax` (eixo), `wcx`, `wcy` (casa do meio).
  - As 3 abrem juntas, mas a vida é por peça.
- **Pesquisas com visual:**
  - Já têm: Carrinho e Carroça (`drawHaul`).
  - Arado e Rotação: na fazenda (4A).
  - Seteiras: fendas na Base, Eras III a V (4C); entra na `buildingSig` como `|s`.
  - Machado, Serra e Mineração: na ferramenta do aldeão (5A). Lança longa (lança maior e flâmula), Arco longo (arco maior), Barda (placas no cavalo) e Contrapeso (caixa na catapulta) (5B).
- **Espelho de prédio (v0.29.0, tecla R / botão Espelhar ao construir):**
  - Só o desenho: `b.flip` (salvo sozinho). Área, colisão e caminho não mudam, porque todo prédio é quadrado. Muralhas, portões e fazendas não espelham.
  - Como funciona: `mirror.ax` em `camera.js` espelha `worldToScreen`, e `style.flip` faz `poly` trocar as cores dos pares esquerda/direita (`sidePair`, registrado por `faces()`/`roof()`).
  - **Regra para arte nova:** uma cor de face escolhida à mão com par claro/escuro precisa de `sidePair(esq, dir)`, senão a luz inverte no espelho.
- **Unidades (5A):** a era vem de `u.era` ou `G.age[time]`. A túnica fica na cor do time, e as mangas também a partir da Era III. A ferramenta segue `u.state`/`u.gatherType`. Nada de cor ou estado derivado guardado na unidade (o save copia todos os campos). Militares (5B): a proteção muda com a era (couro → malha → placa → friso dourado); o arqueiro puxa a corda conforme `u.cooldown`.
- **Derrubar prédio pronto (v0.34.0):** `demolish` em `ui.js`. Todo prédio menos a Base (`DEF.base`; perder a Base é derrota). Devolve `DEMOLISH.refund` (50%) do custo × vida; bloqueado `DEMOLISH.calm` s após levar dano (`lastHit`); 2 toques (ou Delete 2×) em até `DEMOLISH.confirm` s, muralha/portão num toque. Fila, pesquisa do Ferreiro e do Depósito voltam 100% antes. Casa: o teto cai na hora, ninguém morre.
- **Formações (v0.40.0, `movement.js`):** grupo de 2+ anda por UM caminho (líder invisível, `marches` só na memória, não vai no save); cada unidade tem `u.slot` [lado, trás] e `u.goal` (casa final). `FORMATIONS` em `config.js`; escolha do jogador em `prefs.formation` (botão Formação / tecla F), a IA usa sempre `rect` (padrão do `moveUnits`). Papéis em `ROLE` (corpo a corpo na frente/por fora; tipo novo de unidade precisa entrar lá). Vaga no obstáculo vira funil para o meio e para trás; o líder anda a 90% do mais lento e espera até 8 s o grupo se arrumar. Na colisão, dois do mesmo grupo deslizam para o lado da própria vaga (o deslize fixo antigo fazia girar); parado sem chegar mais perto do destino por 3,6 s a menos de 1,5 casa: para ali. Ao carregar um save, cada um vai sozinho até `u.goal`. Coluna (v0.40.1, `m.snake`): 2 de largura e as vagas seguem o rastro do líder (`snakePoint`), não uma reta para trás; o rastro começa como reta para trás e quem cai em obstáculo espera a fila chegar.
- **Debug Infinity:** recursos infinitos e tudo acelerado, só para o jogador.
- **Debug mestre (`master`):** IA como no Difícil; o jogador marca trapaças (`CHEATS` em `config.js`) num painel ao começar. Ficam em `G.ai.cheats` (vão no save) e só valem por `cheat(k)` (`state.js`), que exige a partida `master` e o time 0. Imediato = `turbo(team, 'train'|'build'|'research')` devolve 1e9. Última escolha em `prefs.cheats`. A opção `pop` dispensa casas, mas mantém o teto do mapa (`MAX_POP`).
- **Debug construções (`showcase`, v0.47.0):** `js/showcase.js` monta no mapa de 192 TODOS os prédios (também os que a era ainda não libera) em 4 fileiras: Azul, Vermelho de frente (7 casas), e os dois espelhados (`b.flip`; fazenda não espelha; muralha e portão aparecem virados, no eixo y). Variações: Base e Base inimiga (`camp`), Mina no ouro e na pedra, trechos de paliçada/muralha com portão simples e largo (`wg`/`wi`/`wax`/`wcx`). `#showcaseBar`: eras I–V (mantém a câmera), Só da era (`opcoes.daEra`: esconde o que tem `age` acima da era; portão vira peça, portão largo some), Pesquisas (Seteiras, Arado, Rotação nos dois times via `G.cityTech`) e Obra (progresso 55%). Usa `G.spectate` (não salva, sem ordens) + `G.showcase` (pausa própria, esconde o placar); as duas IAs ficam com `thinkTimer` enorme. `DIFFICULTY.showcase` vem de `normal`. Nova partida: os níveis com `noAttack`/`master`/`spectate`/`showcase` (`isDebugLevel`) ficam dentro do `<details class="debugmenu">`, que abre sozinho se o último escolhido foi de teste. Prédio novo precisa entrar em `COLUNAS` de `showcase.js`.
- **Debug IAs (`spectate`):** duas IAs jogam entre si, você só assiste. `G.spectate`; Azul = `G.aiBlue` (recursos em `G.res`), Vermelho = `G.ai`. `enemy.js`/`intel.js` jogam por qualquer time: `side(team)` define `ME`/`FOE`/`AI` (na partida normal é sempre 1 contra 0); névoa da IA azul em `G.aiSeen0`/`G.aiVis0`. Escolhas por lado em `prefs.spect` (dificuldade + `CHEATS`, `cheat(k, time)`); com qualquer `BOOST_CHEATS` o lado sobe os tetos para `BOOST_LIMITS`. Sem ordens (`commandAt` etc. bloqueados), avisos "seus" calados (`toast(msg, prio, spect)`), névoa nenhuma/Azul/Vermelho (`fog.team`), velocidade até 8×, placar `#spectBar`. Não salva nem apaga o save. Simulador IA×IA: `debug-ias/sim-ias.cjs` nos arquivos do projeto. Jeito de jogar (v0.45.0): `AI_STYLES` (`cap`/`floor`/`mul` sobre a dificuldade, `aggressive` = leva única com tudo em `maybeAttack` e raio 10 em `raid`), em `ai.style` (`prefs.spect.sides[t].style`), aplicado por `withStyle` em `limitsOf` só com `G.spectate`. Torres: `towerWanted`/`defenses` em `enemy.js` (`AI_TOWER`, alarme em `AI.alarmAt` por `defend`; a pedra da torre entra em `stoneShort`), só no Debug IAs. Sims (Difícil, 48): Agressiva ganhou 5 de 8 da Equilibrada (com 16 aldeões e mirando a Base perdia 8 de 12); com torres, Equilibrada×Equilibrada empatou 3 de 6 em 30 min. Muralha e perfil Defensiva: próxima rodada, se aprovada.
- **Chão em blocos:** quando algo parado some/aparece (árvore cai, prédio novo), `updateCasters` marca só um remendo (`e.patch`) e `patchChunk` repinta aquele retângulo; refazer o bloco inteiro dava travadinha a cada árvore. `drawDetails` só varre as casas perto do retângulo. O minimapa repinta só as casas do recurso que acabou (`redrawMinimapTiles`).
- **IA (v0.38.0):** sem ondas com hora marcada. A IA tem névoa própria (`js/intel.js`: `G.aiSeen`/`G.aiVis`, memória `G.ai.intel` com a sua base e as unidades vistas, que esquece em 240 s) e só usa o que viu, inclusive recursos. Exploradores (`scout`, os dois lados começam com 1, treina na Base, ocupa 1 de população) procuram a sua base e voltam a espiar (`rescout`); o da IA não luta (`isFighter` o exclui) e foge. Ataques: incursão contra aldeões sem proteção (`harass`), ataque grande quando a força que pode mandar ≥ a sua estimada × `courage`, sondagem só sem Explorador ou após `restless` s parado; sempre deixa `keepFrac` em casa; grupo recua abaixo de `retreatAt`; folga entre ataques = `rest` × 0,8–1,5. Fácil toca "tambores de guerra" 30 s antes (`warn`). Invasor fraco (Explorador) é enfrentado por até 3 aldeões e não trava a economia. Atacante travado `RAID_STUCK` s recebe nova ordem e, se travar de novo, volta para casa.
- **Simulação da IA:** robô-jogador headless (fraco/médio/bom) em `ia-exploradores/sim.cjs` nos arquivos do projeto (fora do repo); referência (v0.36.0): Fácil 0% de derrota do robô fraco, Normal ~55–70% de vitória (médio/bom), Difícil ~10–20% (médio/bom).
- **Playtest Difícil (v0.44.0):** `toast` ignora avisos com `G.over` (fora do título) e `resetToasts` limpa texto, `btnAlert` e o gasto. Gasto: `showSpent` em `ui.js` (só sem infinito/trapaça/espectador). `farmToHelp` em `units.js`: sem fruta, ajuda Fazenda em obra (até 2 por obra). Minimapa: `sizeMinimap` põe `body.bigmap`/`hugemap` (flutuante, 460/560 px de canvas). A prévia vermelha escreve o `placeProblem`. O encarregado não posiciona prédios (só funda e conserta).
- **Avisos (v0.25.1):** fila curta, tempo contado pelo laço (`tickToasts`), prio 2 = urgente em vermelho; `resetToasts` ao iniciar/continuar.
- **Câmera (v0.26.1):** `clampCamera` = centro dentro do losango + tela dentro do retângulo do losango (dá para chegar às 4 pontas; a v0.25.1 cortava o topo e a base em tela larga); zoom mínimo = o mapa ocupar a tela, com piso por mapa (`ZOOM_FLOOR` em `MAP_SIZES[].zoom`: 0,45 / 0,32 / 0,25); abaixo de `FAR_ZOOM` (0,4, só alcançável no médio e no grande) a unidade vira boneco de retângulos (`drawUnitFar`), o que deixa o zoom 0,25 com 400 unidades mais barato que o 0,45 de antes; roda em passos de 12% (no máximo 1 a cada 70 ms). Borda que rola (v0.36.1): a da janela (`clientX/Y` vs `innerWidth/innerHeight`), não a do canvas, que fica entre a barra de cima e o painel de baixo.
- **Pedra (v0.41.0, Parte 1 da rodada pedra + cavalaria):** recurso `stone` (jazida 350, 1,0 s; Mineração e Poço escorado aceleram; Mercado troca; começa com 0). Pedra em torre, Balista, muralha (8/peça), portões de pedra, Capela, Mina profunda, Seteiras, Muralhas de pedra e Eras III–V; Casa/Quartel/Estábulo/Ferreiro seguem só madeira; tropas e pesquisas militares seguem no ouro. Jazidas: `addStone` em `map.js`, chamada depois de todo o resto (o mapa de 48 sai igual, só ganha pedra): 4 blocos atrás de cada Base e 4 no meio de cada bloco de 48, espelhados. Pedreira profunda (`deepquarry`, Era IV, 250 madeira + 100 ouro, máx. 2): igual à Mina profunda, mas dá pedra sem fim; prédio profundo = `deep: true` + `gives` (o código usa isso, não o tipo); a IA faz 1 quando falta pedra e a do mapa perto tem < 400. A Mina vai no ouro ou na pedra (`onOre` é lista; `b.ore` guarda o tipo, sem ele = ouro; `buildingSig` ganha `|p` na pedra). Save sem `res.stone` ganha 0 de pedra e as jazidas nas casas livres (`addStoneToOldMap`). IA: `stoneShort(ctx)` = pedra que falta para a próxima era (só com `wantAge`), Capela e Mina profunda; só então manda aldeões (15%) e, sem falta, tira-os da pedra; compra pedra no Mercado. Simulação (v0.40.0 + pedra, Mina e Pedreira): Fácil 2 derrotas do robô fraco em 72 (antes 0 em 64); Normal ficou ~75% de vitória do robô (main ~63%), por isso o `gatherBonus` do Normal subiu de 0,9 para 0,95 (~69% em 48); Difícil ~1/12 do robô bom.
- **Cavalaria nova (v0.43.0, Parte 2):** `horsearcher` (Arqueiro a cavalo, Era III, `kite`: recarregando e com inimigo corpo a corpo a ≤ 1,8 casa, recua, senão de lado; `kiteAway` em `combat.js`) e `lancer` (Lanceiro a cavalo, Era IV, `charge`: +18 no golpe depois de correr 3 casas (`u.chargeRun`) sem bater há 8 s; `chargeReady`; o desenho abaixa a lança quando está pronta). `mounted: true` em Cavaleiro e nos dois novos: o bônus `cavalry` (Lanceiro, Arcabuzeiro, Balista) vale para todo montado, Ferraduras vale para os três, Barda só para o Cavaleiro; Explorador não é `mounted`. Contras (duelos 5×5): Arqueiro e Cavaleiro vencem o Arqueiro a cavalo, que vence Lanceiro; Lanceiro vence o Lanceiro a cavalo, que vence Arqueiro e cerco e empata com o Cavaleiro. IA: Fácil só Cavaleiro; Normal/Difícil sorteiam no Estábulo (Lanceiro a cavalo 30% na IV+, Arqueiro a cavalo 35% na III+). Tipo novo de unidade precisa entrar em `ROLE` (formações), `POWER`/`counts` (intel), `PLURAL` (ui), lista de ícones e `drawUnitFar`.
- **Economia (v0.25.1):** ouro 1,2 s e madeira 0,8 s por unidade (antes 0,9 e 0,7); seu aldeão sem recurso igual por perto vai até `FAR_GATHER_RADIUS` (só no que já viu, longe da base inimiga); dica de Fazenda quando frutas/comida acabam.
- **Atualizar versão:** o botão baixa de novo página e módulos com `cache: 'reload'` antes do reload; se a versão não mudar, o aviso não volta na sessão.

## Pendências fora da arte

- "Aldeão não alcança a mina do meio": não foi reproduzido; aguardando o usuário descrever o que acontece.
- IA acumulando recursos: falta uma etapa de balanceamento.
- Playtest 0.19.5: balanceamento do Fácil validado só por simulação; falta uma partida humana até a Era III.
- Correção das linhas no zoom de pinça: o usuário nunca confirmou.
- Portão largo: decidir se as 3 peças devem cair juntas (hoje cai uma por vez).
