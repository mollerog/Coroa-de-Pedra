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
npm run test:node                   # lógica sem navegador (rápido)
npm run test:browser                # o jogo aberto no Chromium (demorado)
npm test                            # as duas acima e a simulação curta
```

- `tests/node/`: mapa, caminho, save, versão e `modulepreload`.
- `tests/browser/`: fumaça, regressões e um arquivo por sistema do jogo.
- `tools/sim/`: robô contra a IA (`npm run sim:robo -- --nivel hard --robo bom --partidas 12`) e IA contra IA (`npm run sim:ias`), com sementes fixas e resultado em tabela.
- `tools/arte/trava.cjs`: acusa qualquer desenho que mudou sem aprovação (ver `docs/arte/PROTECAO.md`).

O GitHub Actions roda os testes e a trava de arte a cada push e pull request.

## Onde está cada coisa

```
index.html, css/     página e visual da interface
js/                  lógica do jogo (config.js tem os números de balanceamento)
js/render/           todo o desenho, feito por código
docs/jogo/           como o jogo funciona: regras, números, IA e controles
docs/decisoes/       decisões técnicas, por assunto
docs/arte/           padrão de arte, aprovações e referências
docs/HISTORICO.md    o que mudou em cada versão
CONTEXTO.md          estado atual, mapa do código e pendências
```

O mapa de arquivos por função está em [`CONTEXTO.md`](CONTEXTO.md).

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
