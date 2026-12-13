# Plano de desenvolvimento visual — Coroa de Pedra

Objetivo: deixar o jogo visualmente mais rico, detalhado e próximo da atmosfera dos RTS medievais clássicos, **mantendo 100% dos gráficos gerados por código** (canvas 2D + CSS), sem arquivos de imagem.

Regras que valem para todas as etapas:

- Não começar uma etapa sem autorização explícita do usuário. Ao fim de cada etapa, parar e apresentar o resultado.
- Arte não muda regra: footprint, colisão, caminhos, seleção, balanceamento, IA e save ficam iguais.
- Recursos: só comida, madeira e ouro. Rochas só como decoração.
- Cada etapa termina com: capturas antes/depois da cena de referência, testes de regressão passando, medição de desempenho dentro do orçamento, versão nova publicada (GitHub Pages + artefato) e Skill atualizada com as decisões.
- Se uma etapa estourar o orçamento de desempenho, ela não é publicada: ou se otimiza, ou o detalhe vai para a opção de qualidade alta.

Ordem proposta e porquê: primeiro a base que todo o resto usa (luz, sombra, materiais, cache), depois o que ocupa mais área da tela (terreno, vegetação), depois construções e unidades, e por fim interface e polimento. Inverter essa ordem obriga a refazer trabalho.

---

## Etapa 0 — Auditoria e linha de base (sem mudar o visual)

**Objetivo:** saber exatamente de onde partimos e ter como medir se cada etapa melhorou.

- Inventário de tudo que é desenhado: cada construção (com eras e estados), unidade, recurso, efeito, ícone e elemento de interface, com arquivo e função.
- **Cena de referência fixa:** mapa com semente fixa, base do jogador e do inimigo em várias eras, floresta, mina, arbustos, água, areia, unidades de todos os tipos, muralhas, efeitos de combate.
- **Galeria "antes":** capturas da cena nos zooms 0,6 / 1 / 1,6, em desktop (1280 px) e celular (360 px), com e sem névoa, mais a tela inicial e os menus.
- **Medição de desempenho:** tempo médio e pior tempo por quadro na cena de referência, no Chromium com CPU limitada em 4×; memória dos canvas existentes. Script reutilizável para repetir a medição em toda etapa.
- Lista de problemas visuais atuais, por prioridade (ex.: chão sem transições, prédios sem sombra projetada, árvores repetidas).

**Entrega:** relatório + galeria de capturas + script de medição. Nenhuma linha de código visual do jogo alterada.

**Você precisa fazer:** abrir o jogo no seu celular e dizer se está fluido hoje. Eu não tenho como medir o seu aparelho; a medição com CPU limitada é só uma aproximação.

---

## Etapa 1 — Fundação: luz, sombras, paleta e materiais

**Objetivo:** criar a biblioteca que todas as outras etapas vão usar. O visual muda pouco nesta etapa, de propósito.

- `palette.js`: cores-base por material e função que deriva topo / face esquerda / face direita pelos fatores de luz (≈ 1,00 / 0,80 / 0,66). Substitui as cores escolhidas à mão.
- **Sombra projetada:** função que projeta a caixa ou silhueta no chão para a direita/baixo, desenhada numa passada própria antes dos objetos. Aplicada em prédios, torres, árvores e unidades.
- **Oclusão de contato:** faixa escura discreta na base das paredes.
- `materials.js`: texturas desenhadas por código e recortadas na face: pedra em blocos, tábuas, enxaimel, reboco, palha, telha, ardósia. Variação por semente.
- `cache.js`: guarda o desenho estático em canvas fora da tela por tipo/time/era/estado/faixa de zoom; partes animadas continuam ao vivo.
- Aplicar a nova luz e sombra nos desenhos atuais sem redesenhar formas (a prova de que a fundação funciona).

**Critério de aceite:** mesma silhueta de tudo, luz uniforme em todos os objetos, sombras coerentes, desempenho igual ou melhor que a linha de base (o cache deve compensar).

**Risco:** o cache por faixa de zoom pode deixar desenhos levemente borrados entre faixas. Será testado nos 3 zooms.

---

## Etapa 2 — Terreno

**Objetivo:** chão com cara de mundo natural, não de tabuleiro de losangos. Tudo dentro do chão pré-desenhado, ou seja, custo quase zero por quadro.

- **Transições suaves** entre grama, areia e água: bordas irregulares por ruído em vez de losangos duros.
- **Água:** degradê de raso para fundo, faixa de espuma na margem, reflexo sutil; brilho animado leve e barato por cima.
- **Grama:** manchas de tom em escala grande (ruído suave), terra exposta, tufos e flores com variação; menos padrão repetido.
- **Decoração:** pedrinhas, gravetos, trechos de terra batida perto das bases (só visual, sem regra).
- **Névoa de guerra com borda suave** em vez de serrilhada.
- Minimapa com as mesmas cores do novo terreno.

**Critério de aceite:** nenhuma emenda visível entre tiles no zoom 1,6; leitura clara de onde dá para andar e construir; água inconfundível.

**Risco:** desenhar o chão em resolução maior deixa ele nítido no celular, mas o canvas fica 4× mais pesado. Opção: dividir em blocos. Decidir com a medição da Etapa 0.

---

## Etapa 3 — Árvores, vegetação e recursos

**Objetivo:** florestas com volume e variedade; recursos reconhecíveis à distância.

- **Famílias de árvores:** folhosa (copa em camadas de luz), pinheiro, e uma terceira espécie; variação por semente de altura, largura, tom e inclinação. Lado da luz mais claro, lado oposto mais escuro.
- **Borda de floresta:** arbustos e mato baixo ao redor de bosques.
- **Toco** quando a árvore acaba (no lugar de sumir).
- **Arbusto de frutas** com folhagem mais rica e frutas que diminuem conforme coletado (já existe a lógica).
- **Mina de ouro** com rocha em volumes, veios e pepitas, e estágios de esgotamento.
- Rochas decorativas claramente diferentes da mina de ouro.

**Critério de aceite:** madeira, comida e ouro identificáveis no zoom 0,6 e no celular; unidades atrás das árvores continuam visíveis (silhueta transparente já existente).

---

## Etapa 4 — Construções

Dividida em três partes, cada uma com aprovação própria.

- **4a — Economia:** casa, depósito, fazenda (sulcos, plantas crescendo), muralhas/paliçada/portão.
- **4b — Militares e apoio:** quartel, estábulo, ferreiro (forja acesa), capela, oficina de cerco, torres.
- **4c — Base nas 5 eras:** acampamento, vila, cidade, fortaleza, castelo, mantendo o lote 4×4 e a identidade de cada era.

Para cada prédio:

- Materiais da Etapa 1 (pedra na base, madeira estrutural, telhado de palha ou telha), portas, janelas, vigas, chaminés, detalhes de uso (lenha, barris, sacos de grão, alvos).
- Volumes mais elaborados (anexos, alpendres, telhados com beiral e cumeeira) sem sair do lote.
- **Estados:** obra (andaime melhor), pronto, danificado (fumaça e fogo abaixo de metade da vida), destruído (ruínas que somem com o tempo).
- Cor do time em bandeiras, faixas e telhados de torre, sempre visível.

**Critério de aceite:** cada prédio identificável só pela silhueta; tamanho na tela igual ao atual; ícone gerado continua bom.

---

## Etapa 5 — Unidades

**Objetivo:** silhuetas mais distintas por função e animações mais vivas.

- **Proporções** revisadas (cabeça, tronco, pernas) e equipamento por função: aldeão com ferramenta certa para cada recurso, lanceiro, arqueiro, cavaleiro, curandeiro, arcabuzeiro, máquinas de cerco.
- **Cor do time** em zonas fixas (túnica, escudo, estandarte), com o resto em materiais naturais.
- **Animações:** caminhada com braços e balanço do corpo; galope; golpe, puxar o arco, disparo com recuo; cortar, minerar, colher; morte com queda e corpo que some.
- **Direções:** hoje são 2 (esquerda/direita espelhadas). Proposta: adicionar variante "de costas" para quem anda para cima na tela (fica com 4 leituras). Oito direções desenhadas por código é muito trabalho por unidade e não recomendo.

**Critério de aceite:** cada tipo reconhecível no zoom 0,6; azul e vermelho inconfundíveis; desempenho dentro do orçamento com 100+ unidades em tela.

**Risco:** unidades são desenhadas ao vivo a cada quadro e em grande número; é a etapa mais sensível a desempenho. Cache de quadros de animação pode ser necessário.

---

## Etapa 6 — Efeitos e atmosfera

- Flechas, pedras de catapulta, balas e fumaça com mais acabamento; poeira de passos da cavalaria; faíscas no ferreiro.
- Fogo e fumaça de prédios danificados (ligado à Etapa 4).
- Atmosfera geral: leve tom quente na cena, vinheta suave nas bordas, sombras de nuvens passando (opcional, desligável).

**Critério de aceite:** efeitos ajudam a ler o combate, não escondem as unidades.

---

## Etapa 7 — Interface e ícones

- Ícones de unidades e prédios melhoram sozinhos com as etapas 3–5; aqui se ajusta enquadramento, contorno e contraste.
- **Ícones de ação** (atacar, parar, grupo, cancelar, recursos) redesenhados com a mesma luz, contorno e grade.
- **Painéis** com aparência de madeira, pergaminho e metal feita em CSS (degradês, bordas, sombras), sem imagens.
- Tela inicial e menus no mesmo acabamento.
- Não muda fluxo, posição de botões nem funções.

**Critério de aceite:** legível em 360 px; nada some ou muda de lugar; contraste suficiente.

---

## Etapa 8 — Polimento e desempenho final

- Revisão da cena de referência inteira contra o checklist da Skill.
- Opção **Gráficos: alto / baixo** no menu (o baixo desliga textura fina, sombras de nuvem, vinheta).
- Medição final, teste no seu celular, correções.
- Galeria "depois" completa para comparar com a da Etapa 0.

---

## Versões sugeridas

| Versão | Conteúdo |
|---|---|
| — | Etapa 0 (não muda o jogo) |
| v0.18 | Etapa 1 + Etapa 2 |
| v0.19 | Etapa 3 + Etapa 4a |
| v0.20 | Etapas 4b e 4c |
| v0.21 | Etapa 5 |
| v0.22 | Etapas 6, 7 e 8 |

Cada etapa continua precisando da sua aprovação, mesmo quando duas saem na mesma versão.
