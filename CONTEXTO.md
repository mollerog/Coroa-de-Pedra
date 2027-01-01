# Contexto e progresso — Coroa de Pedra

Leia este arquivo primeiro em cada sessão (ver `EFICIENCIA.md`). Mantenha-o curto: só o estado atual, as decisões e as pendências.

## Projeto

- RTS medieval isométrico original, em JS puro (módulos ES), com Canvas 2D e CSS. Sem build e sem imagens: tudo é desenhado por código. Única exceção: os ícones do app e da aba em `icons/` (PNG exigido pelo PWA), gerados de um SVG por `node tools/icones/gerar.cjs`; não edite os PNGs à mão.
- Repositório: `mollerog/Coroa-de-Pedra`, branch `main`. Publicado no GitHub Pages e num artefato do claude.ai (slug `2fc85d1d-6497-4d8b-a55a-86bd628d9360`).
- Versão atual: **v0.246.0** (Debug Grécia: obra, dano e ruína de Pritaneu, Armazém, Lavoura, Moinho, Mina, Carpintaria, Mercado, Posto, Quartel e Campo de arqueiros; a Lavoura só tem obra); antes: **v0.245.0** (Debug Grécia com Biblioteca, Taverna, Marmoraria e Porto). Construção grega aprovada: cada conversa que a desenha a publica no Debug Grécia (`js/render/greece-art.js`, colunas `gr_` em `showcase.js`, `sw.js` e `index.html`). Toda construção egípcia nova precisa de linha em `EG_BAR` (`renderer.js`). Padrão de desenho egípcio em `docs/arte/egito-vistoria.md`, que se lê antes de desenhar construção egípcia. Versões anteriores em `docs/HISTORICO.md` (ao publicar, deixe aqui só a atual e a anterior e passe o resto para lá). A versão fica em `js/version.js`, `version.json` e `sw.js`, que precisam ser iguais. Toda construção grega usa os nomes da tabela `GREEK` (`js/civ.js`); o que não está nela nem na lista do comentário precisa de ok.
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
| `js/enemy.js`, `js/ia-civ.js`, `js/ia-naval.js`, `js/ia-ilhas.js`, `js/ia-muralha.js` | IA (decisões; no mar; colônia em ilha sem dono; muralha) |
| `js/passagem.js` | Passagens da Floresta densa: a IA não fecha a própria saída |
| `js/pesca.js`, `js/navio.js`, `js/transporte.js` | Água, Doca e Barco de pesca; Galé e navio de cerco; Transporte |
| `js/rendicao.js` | Bandidos que se rendem: recrutar, mandar embora |
| `js/reliquias.js`, `js/escolta.js`, `js/ia-reliquias.js` | Baús, guardiões, coleta e guarda das relíquias; Templários que seguem o Monge; a IA buscando |
| `js/guarda.js` | Guarda: escolta de aldeões (lugar de trabalho, defesa, liberar) |
| `js/abrigo.js`, `js/fuga.js` | Recuar, Abrigar e Soltar: quem está dentro das construções; aldeão atacado que foge |
| `js/civ.js` | Nome e ícone do lado Egito (o resto é a França, chave `medieval`) e o que cada lado não tem (`civHas`, `franceEra`) |
| `js/civ-texto.js` | Nomes egípcios dentro de frases (avisos, dicas, botões, painel) |
| `js/ariete.js` | Aríete: soldados dentro, bônus deles e a proteção contra flecha |
| `js/feras.js` | Domar feras e o que cada fera de guerra faz |
| `js/domesticar.js` | Domesticar animal, Cercado e Aprisco (guardar, soltar, cria) |
| `js/intel.js` | Névoa e memória da IA |
| `js/ui.js` | Menus, botões, ajuda |
| `js/campanha/` | Campanha: `indice.js` (missões), `m1.js` (dados e textos), `m1-mapa.js` (mapa fixo), `motor.js` (regras; substitui a IA na missão), `telas.js`, `painel.js`, `progresso.js`. Save próprio (`cp_save_campanha`) |
| `js/tutorial.js` | Oferta da 1ª abertura e modo Tutorial (passos, painel, destaque, incursão roteirizada) |
| `js/save.js` | Save: copia todos os campos da entidade (campos novos são salvos sozinhos) |
| `js/render/draw.js` | Primitivas: `box`, `pyramid`, `gable` (duas águas), `poly`, `ellipse`, `flag`, `floor` |
| `js/render/palette.js` | Materiais: `faces()`, `roof()`, `STONE`, `PLASTER`, `WOOD`, `LOG`, `TIMBER`, `SOCLE`, `GILT`, telhados |
| `js/render/buildings.js` | Desenho dos prédios. `buildingSig` = chave do cache (inclua a era quando o desenho depende dela) |
| `js/render/units-art.js` | Desenho completo das unidades (as 16), poses e cache de quadros |
| `js/render/ships-art.js`, `ships-old.js` | Barcos e navios em 16 direções; os antigos, só para o Debug vitrine |
| `js/render/sprites.js` | Árvores, recursos e `drawUnit` (chama `units-art.js`). A carga do Carrinho e da Carroça fica em `drawHaul` |
| `css/skin.css`, `js/render/skin.js`, `icons-art.js`, `icons-base.js` | Visual da interface (madeira, pergaminho) e ícones |
| `js/render/shadows.js`, `ground.js`, `flora.js`, `icons.js`, `renderer.js` | Sombras, chão, espécies de árvore, ícones, laço de desenho, prévia de colocação |

## Como trabalhar

- **Documentação do jogo:** `docs/jogo/` (números tirados do `config.js`). Ao mudar números, regras ou textos do jogo, atualize o arquivo correspondente ali.

- **Testes (`npm test` roda as 3 partes mesmo se uma falhar; o CI `.github/workflows/testes.yml` roda as mesmas a cada push/PR, com o navegador em 3 máquinas, mais a trava de arte):** antes, uma vez: `npm ci` e `npx playwright install chromium` (Playwright fixado no `package.json`, só para teste; o jogo continua sem dependência). Partes: `npm run test:node` (`tests/node/`: mapa, código, caminho, save, versão e `modulepreload`; os módulos de tela viram dublês em `tests/node/stub/`), `npm run test:browser` (`tests/browser/`: fumaça e regressões; `fixtures.mjs` serve o repo em `http://jogo.local/`, `Math.random` com semente, falha com qualquer erro de console; ao falhar, captura e log em `test-results/`) e `npm run sim:curto`. Bug corrigido ganha teste em `tests/browser/regressao.spec.mjs`. `window.game` = `{G, updateGame, startGame, saveGame, app}`; `app.paused = true` + `updateGame(0.1)` deixa o tempo determinístico; botões: `ui.refreshActions()` + `ui.updateUI()`.
- **Simulação (`tools/sim/`, sementes fixas: o resultado se repete):** `npm run sim:robo -- --nivel hard --robo bom --partidas 12 --min 35 [--mapa 96] [--paralelo 4] [--ovr '{json}']` e `npm run sim:ias -- --azul hard --vermelho hard --partidas 6 --min 30 [--estiloVermelho aggressive]`; saída em tabela. `sim:curto` (no `npm test`) só confere erro e IA parada, não balanceamento. Referência v0.49.0 (48, sementes 1–12, 35 min, vitórias do robô): Fácil/fraco 0 V 0 D 12 E; Normal/médio 9/12; Normal/bom 11/12; Difícil/médio 0/12; Difícil/bom 3/12; IA×IA Difícil 3×3 em 6 (30 min).
- **Trava de arte** (`node tools/arte/trava.cjs`, job próprio no CI): diferença nova de desenho deixa o CI vermelho. Só vira referência o que o Gabriel aprovar (`referencias.json`); `aguardando.json` = difere e ele ainda não avaliou. Regras em `docs/arte/PROTECAO.md`.
- **Arte:** `node tools/arte/linha-de-base.cjs galeria|medir|tudo <pasta>` (desempenho com CPU 4× mais lenta; o ruído entre rodadas é de ~10–15%).
- **Release:**
  1. Subir a versão em `js/version.js`, `version.json` e `sw.js`. Antes de publicar, rodar só a lógica, a abertura do jogo e os testes do que mudou; a bateria completa fica no GitHub (falhou: corrigir e avisar). Decisão do Gabriel, 24/12. Mudança só de desenho: conferir só que o Debug civilizações abre sem erro (`fumaca.spec.mjs -g vitrine`).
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
| 6A Seteiras na Torre e na Balista | ✅ v0.53.0 |
| 6B Dano e ruínas | ✅ v0.55.0 |
| 6 (resto dos efeitos) · 7 Interface | ✅ v0.116.0 |
| 8 Polimento | ⏸️ |

O relatório de cada etapa de arte deve trazer: resumo, antes e depois, o que ficou de fora, testes, desempenho comparado à linha de base, riscos, a confirmação de que a mecânica não mudou, versão/commit/artefato e a atualização da Skill.

## Decisões técnicas em vigor

O texto completo de cada decisão está em `docs/decisoes/`. **Antes de mexer num assunto, leia o arquivo dele.** Decisão nova entra lá; aqui só o título.

- [`docs/decisoes/arte-construcoes.md`](docs/decisoes/arte-construcoes.md): Prédios por era; Cor do time; Pedras por era; Fazenda; `buildingSig`; Animação; Dano e ruína; Pesquisas com visual; Espelho de prédio; Construções em curva; Padrão das construções novas.
- [`docs/decisoes/arte-unidades-e-cenario.md`](docs/decisoes/arte-unidades-e-cenario.md): Aldeã e modelos em rodízio; Árvores; Ouro, pedra, frutas e cardume; Fazendas encostadas; Barcos e navios; Tiros e efeitos; Pontes; Platôs, paredões e rampas; Chão, água e enfeites; Telas, botões e ícones; Unidades; Unidades; Chão em blocos.
- [`docs/decisoes/mapas-e-camera.md`](docs/decisoes/mapas-e-camera.md): Tamanho do mapa; Mapa e semente; Montanhas e ravinas; Livre sem espelho; Floresta densa; Memória da névoa; Visão; Câmera; Mar sorteado e Regras da partida; Caminhos de terra.
- [`docs/decisoes/regras-do-jogo.md`](docs/decisoes/regras-do-jogo.md): Colocação; Portão largo; Portões da Fazenda; Casa das Feras de uma espécie; Estatísticas; Escaramuçador e Lanceiro sem ouro; Guarda; Navio de fogo; Abrigos; Revolução; Fuga dos aldeões; Pedra resiste; Aríete; Cerco de perto; Relíquias; Lugar e bloqueio de baús e aldeias; Rendição e baú com melhoria; Mercenários; Aldeias neutras; Derrubar prédio pronto; Formações; Andar solto; Moinho; Serraria e níveis da Mina; Explorar sozinho; Pedra; Cavalaria nova; Economia.
- [`docs/decisoes/ia.md`](docs/decisoes/ia.md): Torres da IA; Muralha da IA; IA não se tranca, em qualquer mapa; IA; IA que vence; Simulação da IA; Playtest Difícil; Primeiro ataque do Normal.
- [`docs/decisoes/modos-e-interface.md`](docs/decisoes/modos-e-interface.md): Civilização por lado; Debug Infinity; Debug mestre; Debug vitrine; Tutorial; Mini tutoriais; Debug IAs; Avisos; Atualizar versão; Debug expansão; Medidor; Celular deitado.

### Regras que valem sempre (resumo; o texto completo está nos arquivos acima)

- **Cor do time:** toda construção permite identificar o time. Eras I–II bandeirinha; Era III estandarte em pedestal; IV–V ainda sem regra nova (adiada pelo Gabriel). Telhados e cumeeiras sem a cor do time. Arte existente não muda sem proposta aprovada por ele.
- **Construção nova** usa o traço das construções do jogo (`build-kit.js`) e entra em `SITE` (`site-art.js`) e em `COLUNAS` (`showcase.js`).
- **Debug civilizações** (antes Debug vitrine, `showcase.js`): toda mudança no desenho de construção tem de aparecer na vitrine da civilização, com o desenho antigo na mesma aba (só desenho publicado ou que o Gabriel pediu para guardar; ajuste pequeno não conta).
- **Arte espelhada:** cor de face com par claro/escuro escolhida à mão precisa de `sidePair`.
- **Cache de desenho:** `buildingSig` inclui tudo o que muda o prédio (inclusive a era); nas unidades, todo campo lido pelo desenho entra em `f` e na `sig` (`frameOf`) e a figura tem de caber em `boxOf`.
- **Movimento e alvo:** movimento livre sem `findPath` usa `stepFree`; busca nova de alvo ou recurso filtra por `sameLand` e `unseen`, e usa `pocket`/`shutIn` para lugar fechado na mata; ordem nova de navio passa por `canHit`.
- **Tipo novo de unidade** entra em `ROLE`, `POWER`/`counts`, `PLURAL`, ícones e `UNIDADES`/`NAVIOS` (`showcase.js`).
- **Módulo JS novo:** `modulepreload` no `index.html` e `ARQUIVOS` no `sw.js`.
- **Gerador de mapa mudou:** subir `MAP_GEN`. A receita do Lagos não muda (o relevo solto vale para ele, ok do Gabriel em 01/01/2027).

## Mapa do Nilo

Tipo `nile` (letra V) em `map.js` (`carveRiver`, `nileDesert`, `turnMap`: gira o mapa pronto em quartos de volta), bichos em `WILDLIFE.nile`; Doca e Porto exigem água na frente de um lado (`openFront`, `pesca.js`). Pedido do Gabriel (28/12): domar crocodilo e hipopótamo (feito na v0.203.0, com isca); o alfa não se doma por ora. A IA Difícil do Egito também doma os dois; números da isca não medidos.

## Pendências fora da arte

- Campanha: o robô do `sim` não serve para medir a dificuldade da missão (não perde aldeão); os horários das incursões vêm do playtest humano. Missão 2 publicada na v0.229.0 (Egito x inimigo roteirizado, ok do Gabriel em 30/12); falta o playtest, dificuldade não medida. Missão 3 não aprovada.
- O que o Age of Empires 1 tem e o nosso não (só possibilidades, nada aprovado): `docs/jogo/11-pendencias-age1.md`.
- "Aldeão não alcança a mina do meio": não foi reproduzido; aguardando o usuário descrever o que acontece.
- IA Difícil quase não fecha a muralha (medido em 01/01/2027, 16 mapas 48, 16 min: 0/16 na v0.243.0, 4/16 na v0.244.0) e faz o Monumento em só ~1/3 (6/16 e 5/16). Causa não investigada. Os testes `ia-muralha` e `monumento` usam semente escolhida.
- Relíquias: no Pequeno Livre com relevo, raramente sai um mapa sem nenhum baú (semente 205; 1 em 60 no sorteio medido). Não corrigido.
- IA acumulando recursos: falta uma etapa de balanceamento.
- IA sem Moinho em ~4% das partidas (3/80 na v0.93.0, 4/80 na v0.94.0): `millBestSpot` exige lote livre encostado em ≥ 2 Fazendas e às vezes não há nenhum.
- IA nas Ilhas: no mapa P-J-I-1 às vezes não desembarca em 15 min (1 de 3 sorteios, igual na v0.103.0); nos mapas 2 a 4, 9 de 9. O teste usa o mapa 2; causa não investigada.
- Teste "IA nas Ilhas: ocupa uma ilha sem dono" é intermitente (`grupo` às vezes sai falso: falhou 1 em 6 na v0.105.0 e 17 em 18 na v0.103.0; derrubou o CI da v0.105.0). Não corrigido.
- Teste "Difícil constrói a Cidadela…" (`cidadela.spec.mjs`) é intermitente: 2 falhas em 11 na v0.107.0, 0 em 10 na v0.106.0; medindo o tempo sem Campeão, as duas versões são iguais (8 a 37%, 6 partidas cada). Não corrigido.
- Teste "IA Normal: vê elefantes…" (`domesticar.spec.mjs`) também é intermitente: falhou 3 em 24 na v0.106.0 e 5 em 24 na v0.105.0 (a IA às vezes não treina o Elefante de guerra no prazo). Não corrigido.
- Barcos de pesca se espremem (menos de 0,55 casa) por instantes em ~25% dos sorteios com 5 barcos numa Doca (8/30 na v0.98.0, 10/30 com a fase 3 da caça): defeito antigo de `separateBoats`, não corrigido.
- Playtest 0.19.5: balanceamento do Fácil validado só por simulação; falta uma partida humana até a Era III.
- Correção das linhas no zoom de pinça: o usuário nunca confirmou.
