# Coroa de Pedra

Jogo de estratégia em tempo real medieval, com visão isométrica, feito para rodar no navegador (computador e celular).
Escrito em HTML, CSS e JavaScript puro, sem nenhuma biblioteca ou engine.

**Objetivo:** colete recursos, suba de era, construa e treine um exército para destruir a Base inimiga antes que o inimigo destrua a sua.

A documentação completa do jogo (mecânicas, construções, unidades, eras, pesquisas, IA, Azul × Vermelho) está em [`docs/jogo/`](docs/jogo/README.md).

## Como rodar

O jogo usa **módulos JavaScript** (`import`/`export`). Por segurança, o navegador **não** carrega módulos se você abrir o `index.html` com dois cliques: é preciso um servidor local. Escolha uma das opções:

- **VS Code:** instale a extensão *Live Server*, clique com o botão direito no `index.html` e escolha **Open with Live Server**.
- **Node.js:** na pasta do projeto, rode `npx serve` e abra o endereço que aparecer.
- **Python:** na pasta do projeto, rode `python -m http.server` e abra `http://localhost:8000`.
- **GitHub Pages (para jogar no celular):** no GitHub, vá em *Settings → Pages*, escolha *Deploy from a branch*, branch `main`, pasta `/ (root)`. Em um ou dois minutos o jogo fica disponível em `https://<seu-usuario>.github.io/Coroa-de-Pedra/`.

## Testes

Só para quem mexe no código (o jogo em si não precisa de nada disso). Com Node 22:

```
npm ci                              # uma vez: instala o Playwright (só para teste)
npx playwright install chromium     # uma vez: o navegador dos testes
npm test                            # tudo: lógica em Node, navegador e simulação curta (~40 s)
```

- `tests/node/`: lógica sem navegador (mapa, código do mapa, caminho, save, versão, `modulepreload`).
- `tests/browser/`: o jogo aberto no Chromium (fumaça e regressões de bugs já corrigidos).
- `tools/sim/`: robô contra a IA (`npm run sim:robo -- --nivel hard --robo bom --partidas 12`) e IA contra IA (`npm run sim:ias`), com sementes fixas e resultado em tabela.

O GitHub Actions roda `npm test` a cada push e pull request.

## Estrutura do projeto

```
index.html            página do jogo (só a estrutura HTML)
css/style.css         visual da interface
js/
  main.js             ponto de entrada: inicia a partida e roda o game loop
  config.js           ⭐ NÚMEROS DE BALANCEAMENTO: custos, vida, dano, tempos...
  version.js          número da versão (igual ao version.json)
  state.js            estado da partida (G), câmera e utilidades
  camera.js           conversão mundo ↔ tela, zoom e limites da câmera
  title.js            tela inicial (cena de fundo)
  map.js              geração do mapa (lagos, florestas, recursos)
  entities.js         criar/remover unidades, construções e recursos
  pathfinding.js      algoritmo A* (achar caminhos)
  movement.js         andar, formação de grupo e colisão entre unidades
  units.js            comportamento: coletar, construir, voltar ao trabalho
  combat.js           ataque, dano, flechas da Base e das torres
  buildings.js        produção de unidades, população, posicionar construções
  enemy.js            inteligência do inimigo (economia, construção, ataque)
  intel.js            névoa e memória da IA (o que ela já viu)
  fog.js              névoa de guerra do jogador
  save.js             salvar e continuar
  audio.js            sons sintetizados
  selection.js        o que está embaixo do clique/toque, seleção
  commands.js         ordens (clique direito / toque no chão)
  input.js            mouse, toque e teclado
  ui.js               barra de recursos, painel, botões, telas de início/fim
  render/
    draw.js           formas básicas (caixa isométrica, telhado, bandeira...)
    ground.js         desenho do chão
    sprites.js        desenho das unidades e recursos
    buildings.js      desenho das construções
    minimap.js        minimapa
    renderer.js       junta tudo e desenha cada quadro
```

### Por onde começar a mexer

| Quero...                                  | Arquivo                       |
|-------------------------------------------|-------------------------------|
| mudar custo, vida, dano, velocidade       | `js/config.js`                |
| mudar a dificuldade do inimigo            | `DIFFICULTY` em `js/config.js`|
| mudar como o inimigo pensa                | `js/enemy.js`                 |
| mudar o desenho de uma unidade            | `js/render/sprites.js`        |
| mudar o desenho de uma construção         | `js/render/buildings.js`      |
| adicionar uma construção nova             | `js/config.js` (dados) + `js/render/buildings.js` (desenho) |
| adicionar uma unidade nova                | `js/config.js` (dados) + `js/render/sprites.js` (desenho) + `ROLE` em `js/movement.js` + `POWER` em `js/intel.js` |
| mudar o mapa                              | `js/map.js`                   |
| mudar a fazenda (comida, custo, replantio)| `js/config.js` (`farm`) e `farmExhausted` em `js/units.js` |
| mudar os botões e textos                  | `js/ui.js`                    |

## Como o jogo funciona (resumo)

- O mundo é uma grade de 48×48, 96×96 ou 192×192 casas (tamanho escolhido na tela inicial). `G.blocked` marca onde ninguém passa (água, árvores, construções).
- A cada quadro, `main.js` chama `updateGame()` (lógica) e `render()` (desenho).
- Cada unidade tem um `state`: `idle`, `move`, `gather`, `build` ou `attack`. O arquivo `units.js` decide o que ela faz em cada um.
- A tela é isométrica: `camera.js` converte coordenadas do mundo em pixels e vice-versa.
- Os objetos são desenhados do fundo para a frente, ordenados por `x + y`.
- Caminhos (`pathfinding.js`): dá para passar na diagonal entre dois recursos (árvore, ouro, frutas), mas não entre prédios ou água. Destino inalcançável: a unidade vai o mais perto possível.
- Combate (`combat.js`): militares parados socorrem aliados atacados por perto. Quem "marcha para lutar" (atacantes da IA e o **⚔ Atacar**/tecla Q do jogador) enfrenta as unidades que encontra no caminho.
- Tropas (`config.js` → `UNITS`): **Lanceiro** (Quartel) ganha do **Cavaleiro** (Estábulo), que ganha do **Arqueiro** (Campo de arqueiros), que ganha do Lanceiro. O **Escaramuçador** (Campo, sem ouro) só é bom contra quem atira. O **Besteiro** (Campo) tem bônus contra montados e o **Espadachim** (Quartel) contra atiradores a pé. Isso vem do campo `bonus` (dano extra contra um tipo; o bônus contra Cavaleiro vale para todo montado).
- **Ferreiro** (`TECHS`): Forja (+ataque corpo a corpo), Flechas de ferro (+ataque à distância) e Cota de malha (-dano recebido), 3 níveis cada. O dano final está em `attackOf()` no `combat.js`.
- **Eras** (`AGES` no `config.js`): cinco eras; avança na Base (ela para de treinar enquanto isso). O campo `age` de cada unidade/prédio diz em que era ele libera (o Estábulo é da Era III) e `TECH_LEVEL_AGE` diz a era de cada nível do Ferreiro. A IA também avança (`advanceAge` no `enemy.js`), até o limite da dificuldade.
- **Névoa de guerra** (`fog.js`): `seen` (já visto) e `vis` (vendo agora), alcance de visão em `SIGHT`. A do jogador pode ser desligada na tela inicial; a IA tem névoa própria (`intel.js`) e só usa o que viu.
- **Salvar/continuar** (`save.js`): salva sozinho a cada 20 s e ao sair; ligações entre objetos viram `{$ref: id}`.
- **Som** (`audio.js`): todos os sons são sintetizados com Web Audio, sem arquivos. Volume no menu de pausa.
- Grupos de controle (Shift/Ctrl + 1…9), ponto de reunião (bandeira / clique direito com prédio selecionado), velocidade 1x/1,5x/2x (+ / −).
- **Torre** (`BUILDINGS.tower`): defesa barata que atira sozinha como a Base (`rng`, `dmg`, `cd`; usa `updateBuildingDefense`).
- Ataques da IA: sem hora marcada; ela ataca pelo que viu do seu exército (ver `DIFFICULTY` e `docs/jogo/07-ia-e-dificuldades.md`). No Fácil ela toca "tambores de guerra" 30 s antes de cada ataque.
- Obra pode ser cancelada (botão ou Delete) e devolve a parte do custo que falta construir.
- IA: no Normal e no Difícil ela olha o seu exército e treina o que vence o tipo mais comum (`counter` em `DIFFICULTY`); também pesquisa no Ferreiro até `maxTech`.
- Construção: vários aldeões constroem mais rápido, com retorno decrescente; ao terminar, cada um vai para a próxima fundação a até 8 casas.

## Depuração

Com o jogo aberto, no console do navegador (F12):

```js
game.G.res.wood += 1000      // madeira infinita para testar
game.G.ai.res.food += 1000   // dá comida para o inimigo
game.G.ai.nextAttackSize = 1 // inimigo ataca com qualquer exército
game.G.units                 // lista de unidades
```

## Versão

O número da versão aparece na tela inicial e no menu de pausa (☰). Ele fica em `js/version.js` e em `version.json`.
**A cada mudança publicada, aumente o número nos três arquivos: `js/version.js`, `version.json` e `VERSAO` em `sw.js`** (o `npm test` confere). Módulo JS novo entra também na lista `ARQUIVOS` do `sw.js`.

Se o celular estiver rodando uma versão antiga guardada no cache, o jogo percebe a diferença com o `version.json` do site
e mostra uma faixa amarela "Nova versão X · Atualizar". O GitHub Pages leva ~1 min para publicar e o cache dele dura até 10 min.

**Offline e atualização (v0.69.0):** `sw.js` é um service worker que guarda o jogo num cache por versão (`cp-v<versão>`), então o jogo abre sem internet depois da primeira visita. O `version.json` e o `sw.js` nunca vêm do cache. Versão nova: o worker novo baixa tudo e espera; o botão Atualizar salva a partida, ativa ele e recarrega. No menu (sem partida) atualiza sozinho. Se o worker não ativar, o botão limpa worker e cache e baixa tudo de novo. Onde o navegador não permite service worker (artefato do claude.ai, arquivo aberto direto) o jogo roda como antes, sem offline. O app instalado abre em paisagem; Opções/pausa têm o botão Tela cheia.
