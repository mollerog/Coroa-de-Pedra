# Coroa de Pedra

Jogo de estratégia em tempo real medieval, com visão isométrica, feito para rodar no navegador (computador e celular).
Escrito em HTML, CSS e JavaScript puro, sem nenhuma biblioteca ou engine.

**Objetivo:** colete recursos, construa e treine um exército para destruir a fortaleza inimiga, sobrevivendo às ondas de ataque.

## Como rodar

O jogo usa **módulos JavaScript** (`import`/`export`). Por segurança, o navegador **não** carrega módulos se você abrir o `index.html` com dois cliques: é preciso um servidor local. Escolha uma das opções:

- **VS Code:** instale a extensão *Live Server*, clique com o botão direito no `index.html` e escolha **Open with Live Server**.
- **Node.js:** na pasta do projeto, rode `npx serve` e abra o endereço que aparecer.
- **Python:** na pasta do projeto, rode `python -m http.server` e abra `http://localhost:8000`.
- **GitHub Pages (para jogar no celular):** no GitHub, vá em *Settings → Pages*, escolha *Deploy from a branch*, branch `main`, pasta `/ (root)`. Em um ou dois minutos o jogo fica disponível em `https://<seu-usuario>.github.io/Coroa-de-Pedra/`.

## Estrutura do projeto

```
index.html            página do jogo (só a estrutura HTML)
css/style.css         visual da interface
js/
  main.js             ponto de entrada: inicia a partida e roda o game loop
  config.js           ⭐ NÚMEROS DE BALANCEAMENTO: custos, vida, dano, tempos...
  state.js            estado da partida (G), câmera e utilidades
  map.js              geração do mapa (lagos, florestas, recursos)
  entities.js         criar/remover unidades, construções e recursos
  pathfinding.js      algoritmo A* (achar caminhos)
  movement.js         andar, formação de grupo e colisão entre unidades
  units.js            comportamento: coletar, construir, voltar ao trabalho
  combat.js           ataque, dano, defesa do castelo
  buildings.js        produção de unidades, população, posicionar construções
  enemy.js            inteligência do inimigo (economia, construção, ataque)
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
| adicionar uma unidade nova                | `js/config.js` (dados) + `js/render/sprites.js` (desenho) + `FORMATION_RANK` em `js/movement.js` |
| mudar o mapa                              | `js/map.js`                   |
| mudar a fazenda (comida, custo, replantio)| `js/config.js` (`farm`) e `farmExhausted` em `js/units.js` |
| mudar os botões e textos                  | `js/ui.js`                    |

## Como o jogo funciona (resumo)

- O mundo é uma grade de 48×48 casas. `G.blocked` marca onde ninguém passa (água, árvores, construções).
- A cada quadro, `main.js` chama `updateGame()` (lógica) e `render()` (desenho).
- Cada unidade tem um `state`: `idle`, `move`, `gather`, `build` ou `attack`. O arquivo `units.js` decide o que ela faz em cada um.
- A tela é isométrica: `camera.js` converte coordenadas do mundo em pixels e vice-versa.
- Os objetos são desenhados do fundo para a frente, ordenados por `x + y`.
- Caminhos (`pathfinding.js`): dá para passar na diagonal entre dois recursos (árvore, ouro, frutas), mas não entre prédios ou água. Destino inalcançável: a unidade vai o mais perto possível.
- Combate (`combat.js`): militares parados socorrem aliados atacados por perto. Quem "marcha para lutar" (atacantes da IA e o **⚔ Atacar**/tecla Q do jogador) enfrenta as unidades que encontra no caminho.
- Tropas (`config.js` → `UNITS`): **Lanceiro** (Quartel) ganha do **Cavaleiro** (Estábulo), que ganha do **Arqueiro** (Quartel), que ganha do Lanceiro. Isso vem do campo `bonus` (dano extra contra um tipo).
- **Ferreiro** (`TECHS`): Forja (+ataque corpo a corpo), Flechas de ferro (+ataque à distância) e Cota de malha (-dano recebido), 2 níveis cada. O dano final está em `attackOf()` no `combat.js`.
- **Eras** (`AGES` no `config.js`): avança no Castelo (o castelo para de treinar enquanto isso). A Era II libera Estábulo/Cavaleiro (`age: 2`) e o nível 2 do Ferreiro (`TECH_LEVEL_AGE`). A IA também avança (`advanceAge` no `enemy.js`).
- **Névoa de guerra** (`fog.js`): `seen` (já visto) e `vis` (vendo agora), alcance de visão em `SIGHT`. Só vale para o jogador; pode ser desligada na tela inicial.
- **Salvar/continuar** (`save.js`): salva sozinho a cada 20 s e ao sair; ligações entre objetos viram `{$ref: id}`.
- **Som** (`audio.js`): todos os sons são sintetizados com Web Audio, sem arquivos. Volume no menu de pausa.
- Grupos de controle (Shift/Ctrl + 1…9), ponto de reunião (bandeira / clique direito com prédio selecionado), velocidade 1x/1,5x/2x (+ / −).
- **Torre** (`BUILDINGS.tower`): defesa barata que atira sozinha como o Castelo (`rng`, `dmg`, `cd`; usa `updateBuildingDefense`).
- 1º ataque: aviso com contagem regressiva no último minuto; tamanho limitado a `firstAttackSize + 1` unidades.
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
**A cada mudança publicada, aumente o número nos dois arquivos** (ex.: 0.8 → 0.9).

Se o celular estiver rodando uma versão antiga guardada no cache, o jogo percebe a diferença com o `version.json` do site
e mostra uma faixa amarela "Nova versão X · Atualizar". O GitHub Pages leva ~1 min para publicar e o cache dele dura até 10 min.
