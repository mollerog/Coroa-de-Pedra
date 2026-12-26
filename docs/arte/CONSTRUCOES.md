# Guia de construções

Leia antes de criar ou redesenhar qualquer construção. Regras de aparência: `PADRAO.md` (manda em tudo) e `civ/<civilização>.md`. Aqui ficam a identificação do time por era e o passo a passo.

Marcas: **[G]** decisão do Gabriel · **[C]** como está no código · **[P]** proposta, ainda não vale.

## 1. Identificação do time (jogo base, Medieval)

| Era | Regra | Situação |
|---|---|---|
| I e II | Bandeirinha no alto, em toda construção | **[G]** 25/12/2026 |
| III | Estandarte em pedestal próprio no chão, em toda construção. Sem bandeirinha | **[G]** 25/12/2026 |
| IV e V | **Não decidido.** Ver a seção 2 | aberto |

Vale em todas as eras:
- **Telhado e cumeeira nunca na cor do time** **[G]**. Só o ícone do menu dos prédios que já tinham mantém o telhado colorido.
- Faixa na cumeeira não é obrigatória **[G]**.
- Muda o desenho no mapa, não o ícone do menu **[C]**.

Onde a bandeirinha não cabe no telhado (I e II):
| Peça | Onde fica |
|---|---|
| Portão de paliçada | no mourão, nunca no vão (o portão abre e ela flutua) **[G]** |
| Fazenda | no poste da entrada **[C]** |
| Doca | no poste do píer **[C]** |
| Mina | na rocha **[C]** |

Pedestal (III):
- Usar `standard(...)` de `js/render/build-kit.js`; não desenhar um mastro novo **[C]**.
- No chão ao lado da construção, sem cruzar porta, janela ou torre. Em portão, ao lado do mourão, nunca em cima **[G]**.
- Objeto pequeno perto do pedestal (saco, jarro) fica **na frente** do pé, nunca o contrário **[G]**.
- Conferir os dois lados (normal e espelhado) e as duas cores **[G]**.

Muro (lance de muralha ou paliçada, sem portão): hoje não tem cor do time, menos a muralha da Era V **[C]**.

## 2. O que está em aberto

**Eras IV e V.** Hoje o normal é estandarte pendurado na parede, e sobram bandeirinhas na Base (e acampamento inimigo), Torre, Torre de vigia, Doca, Cidadela, Mina, Fazenda, Pedreira profunda (IV), Biblioteca (V) e portões virados de lado; o Posto avançado usa pedestal **[C]**. Proposta **[P]**, não aprovada: estandarte na parede em tudo; bandeirinha só no topo da Base, da Cidadela e das torres; pedestal na Mina e na Fazenda.

Construção nova nas Eras IV ou V: seguir o estandarte na parede e **avisar o Gabriel que a regra dessas eras ainda não foi decidida**.

## 3. Forma e material por era

A forma diz a função; o material diz a era. Tabela de materiais e silhuetas em `civ/medieval.md`. A construção começa na era em que o jogo a libera: `Math.max(eraLiberada, eraOf(b))`.

## 4. Passo a passo de uma construção nova

### Antes de desenhar
1. Definir função, tamanho do lote, era em que aparece e silhueta. Comparar com as existentes para não confundir (ex.: Castelo com torres redondas, Cidadela com torres quadradas).
2. Procurar peças prontas em `CATALOGO.md` e `build-kit.js`. O desenho antigo em caixas (`box`, `pyramid`) não serve de modelo.
3. Mostrar a proposta em imagem ao Gabriel: ao lado de um aldeão e de uma construção aprovada, azul e vermelho, normal e espelhada, zooms 0,6 / 1 / 1,8. **Só entra no jogo depois de aprovada.**

### Desenhar
- Um arquivo por grupo em `js/render/*-art.js`; a cena abre com `scene(b, ...)`.
- Variação sai de semente, nunca `Math.random`. O que se mexe vai por `animated`/`pennant` (fora do cache).
- Traço, luz, escala e composição: `PADRAO.md`, seção 1.

### Ligar no jogo
| Onde | O quê |
|---|---|
| `js/config.js` | `BUILDINGS`, `SIGHT`, `BUILD_TABS`, texto de ajuda; `MODELS` se houver mais de um desenho |
| `js/render/buildings.js` | tabela de desenho em `drawBody`; `buildingSig` com **tudo** que muda a aparência; `TALL` se for alto |
| `js/render/site-art.js` | `SITE` (planta da obra e da ruína) |
| `js/render/shadows.js` | `MASS` (altura da sombra) |
| `js/render/renderer.js` | `HOME_BAR` (altura da barra de vida) |
| `js/render/icons.js` | lista de ícones e `ICON_ERA` |
| `js/showcase.js` | `COLUNAS` e a versão em `DESENHO` (aparece no Debug vitrine) |
| `sw.js` e `index.html` | arquivo JS novo em `ARQUIVOS` e em `modulepreload` |
| `docs/jogo/` | números e textos novos |

Regras de jogo (treino, pesquisa, IA, save) são outra tarefa e não mudam por causa da arte.

### Conferir antes de entregar
- Todos os estados: obra, pronto, dano leve e grave, ruína, seleção, cada era, menu (ícone) e prévia de colocação.
- No Debug vitrine, botões de era, Obra e Dano.
- `node tools/arte/trava.cjs`: só as peças da tarefa podem aparecer como mudadas. Construção nova em `BUILDINGS` entra sozinha na trava; variante fora disso (ex.: um `look`) precisa ser posta em `tools/arte/trava/cena.js`.
- `npm test`.
- Celular não se mede aqui: dizer que não foi medido.

## 5. Redesenhar uma que já existe

1. Uma peça (ou um par) por vez, antes e depois lado a lado, nas mesmas condições. Aprovação de uma peça ou era não vale para outra **[G]**.
2. Se o desenho muda de verdade, o antigo fica no Debug vitrine: função antiga chamada por `b.look`, linha em `ANTIGOS` com nome e versão, versão do atual em `DESENHO` (`js/showcase.js`). Ajuste de cor ou correção não conta **[G]**.
3. Registrar em `aprovacoes.md` e, na trava, em `referencias.json` (`mudancasAprovadas`).
4. Publicar só quando o Gabriel mandar **[G]**.

## 6. O que uma aprovação cobre

Vale daqui para frente. Não invalida os registros 001 a 016.

1. A aprovação vale para o desenho efetivamente apresentado, na construção (ou criatura) e na era apresentadas **[G]**.
2. Uma variação só herda se for pixel idêntica ao que foi visto, ou espelho horizontal que não prejudique orientação, composição nem elemento assimétrico **[G]**. O espelho das construções redesenha a luz: conferir antes de tratar como herdado.
3. Cor do time, plantação, pesquisa, obra, dano, ícone e arranjo de grupo precisam de imagem própria quando mudam o desenho **[G]**.
4. Etiqueta `aprovada` em `referencias.json` e "igual à referência" não provam aprovação sozinhas.
5. A imagem aprovada é guardada com o registro. Provas antigas que estavam fora do Git: branch `arte/provas` (não integrar nem apagar).
