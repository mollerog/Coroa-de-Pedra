# Catálogo de componentes

É classificação: o código **não muda de lugar**. Uma peça **exclusiva** vira **cultural** no segundo uso; uma **cultural** vira **global** quando duas civilizações usam. Atualizar aqui ao criar componente. Antes de desenhar algo, procurar aqui.

## Globais (qualquer civilização)
| Para | Onde | Componentes |
|---|---|---|
| Cena, luz e tom | `build-kit.js` | `scene`, `P`, `lit`, `tone`, `round`, `flat` |
| Traço e forma | `build-kit.js` | `shape`, `trace`, `pen`, `beam`, `oval` |
| Corpo redondo e volume | `build-kit.js` | `lathe`, `lid`, `face`, `wallFace`, `cone`, `ball`, `rock`, `stones`, `under` |
| Chão, vida e apoio | `build-kit.js` | `soil`, `pad`, `bush`, `ivy`, `barrel`, `sack`, `log`, `stake` |
| Pano e partes animadas | `build-kit.js`, `draw.js` | `cloth`, `pennant`, `campfire`, `plume`, `animated` |
| Anatomia humana | `units-art.js` | `part`, `stick`, `TORSO`, `humanLeg`, `stride`, `arm`, `face` |
| Golpe e arco | `units-art.js` | `blow`, `slash`, `bow` |
| Anatomia animal | `fauna-art.js`, `units-art.js` | `leg`, `limb`, `paw`, `line`, `fill`, `clipped`, `HORSE`, `horseGait`, `horseLegs` |
| Cache, sombra, semente | `cache.js`, `shadows.js`, `materials.js` | `drawCached`, `rng`, `seedOf` |
| Natureza e efeitos | `trees-art.js`, `res-art.js`, `ground-art.js`, `shots-art.js` | árvores, jazidas, chão, tiros e poeira |

## Culturais: Medieval
| Para | Onde | Componentes |
|---|---|---|
| Arquitetura | `build-kit.js` | `windowAt`, `gateAt`, `arch`, `slit`, `corbels`, `rampart`, `crown`, `gableRoof`, `scales` |
| Casa e galpão | `homes-art.js` | `body`, `planks`, `timber`, `footing`, `gableWall`, `ridge`, `lash`, `door`, `barnDoor`, `crate`, `sackAt` |
| Conjuntos prontos | `wall-art.js`, `tower-art.js`, `faith-art.js`, `army-art.js`, `shop-art.js` | muralha e portão, telhado de quatro águas, vitral e rosácea, pórtico, forja |
| Personagem | `units-art.js` | equipamento por era, escudos, elmos |

Parte do que está em `build-kit.js` é medieval e não global. Uma civilização nova não usa a segunda tabela sem decidir isso.

## Culturais: Egípcio
**Ainda não há kit; fica para uma etapa futura (decisão do Gabriel, 25/12).** `egypt-art.js` reaproveita a anatomia global, mas cada desenho é um bloco isolado que repete cores (linho, bronze, time) e peças. Nemes, khopesh e escudo vivem dentro do Guarda. As construções aprovadas fora do jogo têm código próprio.

Candidatos ao futuro kit egípcio **[P]**: cores do perfil, saiote e linho, cornija côncava e toro, coluna de papiro, parede inclinada, disco solar. Extrair isso mexe em `egypt-art.js` e só com autorização, provando pela trava que nada mudou.

## Exclusivos (de uma peça só)
Fonte e colunata da Abundância, espada gigante da Guerra, cúpula do Saber, moinho de vento, balista do topo da torre, corpo da Ammit, disco solar da Leoa, anel da Naja, máscara do Enfaixado.
