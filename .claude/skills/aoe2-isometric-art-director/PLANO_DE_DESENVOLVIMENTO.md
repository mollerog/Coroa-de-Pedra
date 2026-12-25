# Plano de desenvolvimento visual — Coroa de Pedra
## Versão revisada e consolidada

> **Histórico.** Plano antigo de arte (etapas 0 a 8), em boa parte executado e desatualizado. As regras em vigor estão em `docs/arte/PADRAO.md`. A "Etapa 1" daqui não é a do sistema de direção artística.

## 1. Objetivo

Elevar a qualidade visual de **Coroa de Pedra**, aproximando sua atmosfera dos grandes RTS medievais clássicos, com mais profundidade, variedade, leitura visual e identidade histórica ao longo das cinco eras.

A evolução será feita mantendo a arquitetura gráfica atual: **100% dos elementos visuais continuarão sendo desenhados por código, usando Canvas 2D e CSS**. Este plano não propõe migrar o jogo para sprites, imagens externas, tilesets ou um sistema gráfico diferente.

O objetivo é fazer o jogo parecer mais rico e artesanal sem perder a leveza, a clareza e a identidade que já existem.

---

## 2. Princípios inegociáveis

Estas regras valem para todas as etapas e prevalecem sobre qualquer sugestão de melhoria visual.

### 2.1. Preservar o jogo existente

- Não trocar o Canvas 2D + CSS por outro motor ou sistema de renderização.
- Não introduzir imagens, spritesheets ou dependência de geradores de imagem.
- Não alterar mecânicas, regras, balanceamento, IA, controles, seleção, caminhos, colisões, hitboxes, dimensões funcionais ou sistema de salvamento.
- Não alterar o tamanho funcional dos espaços ocupados pelas construções. Melhorias visuais devem caber dentro dos limites já existentes.
- Não remover, substituir ou simplificar sistemas atuais sem antes explicar o motivo e receber autorização.
- Antes de modificar uma função compartilhada de desenho, identificar tudo que depende dela e testar os possíveis efeitos colaterais.

### 2.2. Recursos do jogo

Os únicos recursos coletáveis e econômicos continuam sendo:

- Comida
- Madeira
- Ouro

Pedras, rochas, cascalho, entulho e outros elementos minerais podem aparecer como decoração, textura ou parte da arquitetura, mas **não podem se tornar um novo recurso coletável** nem ganhar mecânicas próprias.

### 2.3. Aprovação por etapas

- Não iniciar uma etapa sem autorização explícita do usuário.
- A Etapa 0 é apenas auditoria: não deve alterar o visual nem o funcionamento do jogo.
- Ao concluir cada etapa, parar, apresentar o que mudou, mostrar comparações e aguardar aprovação antes de avançar.
- Se uma etapa revelar a necessidade de alterar escopo, arquitetura ou mecânicas, interromper e explicar antes de agir.
- Não considerar uma etapa concluída apenas porque o código foi implementado: ela precisa passar pelos critérios visuais, funcionais e de desempenho.

### 2.4. Qualidade e desempenho

- O jogo precisa continuar fluido em computadores comuns e celulares.
- Não adicionar detalhes apenas por adicionar: cada detalhe precisa contribuir para volume, identidade, atmosfera ou leitura.
- Preferir desenhos estáticos pré-renderizados em canvas auxiliar, cache, variação determinística por semente e desenho por blocos quando isso reduzir o custo.
- Animações devem ser leves e reservadas aos elementos que realmente precisam se mover.
- Se o desempenho piorar além do orçamento definido na Etapa 0, otimizar antes de publicar ou reservar o detalhe mais caro para a opção de qualidade alta.
- A opção de qualidade baixa deve reduzir detalhes e efeitos, mas preservar a identidade, as silhuetas, as cores de equipe e a legibilidade do jogo.

---

## 3. Direção artística geral

A referência é a linguagem visual dos RTS medievais clássicos: cenário isométrico acolhedor, construções com materiais reconhecíveis, sombras coerentes, vegetação variada, unidades legíveis e uma evolução arquitetônica clara entre eras.

A intenção **não é copiar exatamente outro jogo**, mas alcançar uma apresentação visual consistente dentro das possibilidades do desenho procedural.

### 3.1. Isometria e iluminação

- Manter a projeção isométrica e as proporções atuais.
- Definir uma direção de luz única para todo o jogo.
- Diferenciar visualmente topo, face esquerda e face direita dos objetos.
- Usar sombras projetadas coerentes com a mesma direção de luz.
- Criar sensação de volume com planos, sobreposição, contornos e oclusão de contato, sem depender de excesso de linhas.

### 3.2. Materiais com aparência própria

Os materiais não devem ser diferenciados apenas pela cor. Cada um precisa ter um padrão procedural reconhecível, aplicado com moderação e coerência:

- Pedra: blocos, juntas, pequenas irregularidades e variação de tonalidade.
- Madeira: tábuas, vigas, encaixes e fibras discretas.
- Reboco: superfícies mais suaves, com pequenas variações.
- Palha: feixes e linhas curtas seguindo o formato do telhado.
- Telhas: repetição organizada, com sombra e sobreposição.
- Ardósia: placas menores e mais frias.
- Terra: manchas, trilhas, áreas pisoteadas e variações naturais.
- Metal: contorno, brilho pontual e contraste, sem aparência cromada exagerada.

As texturas devem respeitar a perspectiva e os limites de cada face. Evitar ruído excessivo, padrões repetidos muito evidentes ou detalhes que desapareçam e virem manchas nos zooms menores.

### 3.3. Coerência visual

- Objetos da mesma categoria devem compartilhar linguagem visual.
- A mesma madeira, pedra, palha, metal e iluminação devem parecer pertencer ao mesmo mundo.
- O nível de detalhe deve ser proporcional ao tamanho do objeto na tela.
- A leitura da silhueta vem antes dos detalhes internos.
- O jogo deve continuar bonito e compreensível nos zooms mais afastados e em telas pequenas.

---

## 4. Evolução visual das cinco eras

Esta é uma diretriz central do projeto.

**Todas as construções devem receber melhorias visuais graduais ao longo das cinco eras.** Algumas construções importantes poderão mudar completamente de arquitetura em determinadas transições, quando isso fizer sentido para representar a evolução da civilização.

A evolução não deve ficar restrita ao centro da cidade ou ao castelo.

### 4.1. Dois tipos de evolução

**A. Evolução gradual — regra geral**

A maioria das construções mantém sua identidade e sua função visual, mas recebe melhorias progressivas, como:

- Materiais mais trabalhados e resistentes.
- Bases e paredes mais elaboradas.
- Telhados mais complexos.
- Vigas, pilares, molduras e acabamentos.
- Portas e janelas mais sofisticadas.
- Chaminés, anexos, cercas e elementos de uso.
- Bandeiras, brasões, ornamentos e detalhes de acabamento.
- Maior organização e acabamento do entorno imediato, quando couber.

**B. Transformação arquitetônica — construções selecionadas**

Algumas construções centrais ou emblemáticas podem mudar significativamente de arquitetura entre eras. A mudança deve comunicar claramente o avanço tecnológico e cultural, sem comprometer o reconhecimento da função do edifício.

O centro da cidade/base/castelo continua sendo a principal referência visual da evolução da civilização, mas não será o único edifício a mudar.

### 4.2. Identidade de cada era

Antes de desenhar todas as construções, definir uma pequena guia visual para cada uma das cinco eras:

- Paleta predominante.
- Materiais mais comuns.
- Formato de telhados.
- Técnicas construtivas.
- Complexidade de paredes e fundações.
- Elementos decorativos e símbolos.
- Aparência de estruturas militares e defensivas.

As cinco eras precisam parecer etapas de uma mesma civilização em evolução, e não cinco conjuntos de prédios sem relação entre si.

### 4.3. Evolução das construções já existentes

**Decisão padrão deste plano: quando a civilização avançar de era, as construções já existentes também atualizam automaticamente sua aparência para a nova era.**

Essa atualização é exclusivamente visual e deve preservar:

- Posição e orientação.
- Área ocupada e dimensões funcionais.
- Função e identificador do edifício.
- Vida atual e estado de dano.
- Estado de construção, conclusão ou destruição.
- Seleção, colisão, caminhos e todas as regras existentes.

A atualização visual não pode recriar o edifício como uma nova entidade, reiniciar sua vida, cancelar sua construção ou alterar qualquer dado de jogo. Se a implementação atual tiver alguma limitação técnica para isso, Claude deve apontá-la e propor uma solução antes de modificar o sistema.

### 4.4. Coerência de unidades entre eras

As unidades também devem acompanhar a evolução do mundo:

- Manter proporções e escala consistentes entre eras.
- Preservar a silhueta necessária para reconhecer a função de cada unidade.
- Atualizar roupas, materiais, capacetes, escudos, ferramentas e equipamentos de maneira gradual.
- Não criar cinco personagens totalmente diferentes para cada unidade se isso gerar duplicação excessiva de código ou custo de desempenho.
- A evolução visual não pode mudar atributos, alcance, velocidade, ataque, defesa ou qualquer característica funcional.

---

## 5. Organização do trabalho

A ordem foi definida para construir primeiro os recursos visuais compartilhados e depois aplicá-los aos elementos mais complexos.

1. Auditoria e linha de base.
2. Fundação visual: iluminação, sombras, paleta, materiais e cache.
3. Terreno.
4. Árvores, vegetação e recursos.
5. Construções, em grupos menores e com evolução nas cinco eras.
6. Unidades.
7. Efeitos e atmosfera.
8. Interface e ícones.
9. Polimento, desempenho e validação final.

Cada etapa deve ser independente o suficiente para ser revisada, testada e aprovada antes da próxima.

---

# Etapa 0 — Auditoria e linha de base
<small>Sem mudanças visuais ou funcionais.</small>

### Objetivo

Entender exatamente como o jogo desenha cada elemento e estabelecer uma referência confiável para medir as melhorias.

### Atividades

- Inventariar tudo que é desenhado: terreno, árvores, recursos, construções, unidades, efeitos, ícones, menus e interface.
- Para cada elemento, registrar arquivo, função de desenho, dependências, estados e, quando aplicável, variações por era.
- Identificar como o jogo representa as cinco eras atualmente.
- Identificar como a mudança de era é aplicada às construções que já existem.
- Mapear as funções compartilhadas de desenho e os pontos de maior custo de renderização.
- Registrar os mecanismos atuais de cache, animação, zoom e redimensionamento.

### Cena de referência fixa

Criar ou preparar uma cena de teste reproduzível, com semente fixa, contendo:

- Base do jogador e base inimiga.
- Construções representativas de todas as categorias e, quando possível, das cinco eras.
- Floresta com diferentes árvores.
- Mina de ouro, arbustos de comida e áreas de coleta de madeira.
- Grama, areia, água e transições entre terrenos.
- Muralhas, paliçadas e portões.
- Unidades de todos os tipos.
- Efeitos de combate e edifícios em estados diferentes.
- Névoa de guerra.

A cena deve ser reproduzível para que as comparações de antes e depois sejam confiáveis.

### Galeria inicial

Registrar capturas:

- Zoom 0,6 / 1 / 1,6.
- Desktop em 1280 px e celular em 360 px.
- Com e sem névoa de guerra.
- Tela inicial e menus.
- Elementos isolados importantes, quando necessário para comparar detalhes.

### Medição de desempenho

- Medir tempo médio e pior tempo por quadro na cena de referência.
- Usar Chromium com CPU limitada em 4×, mantendo o mesmo procedimento em todas as etapas.
- Registrar memória dos canvases, quando a ferramenta permitir.
- Registrar quantidade de unidades e objetos na cena de teste.
- Criar um script ou procedimento reutilizável para repetir as medições.

Os números da CPU limitada são uma referência comparativa, não uma garantia de desempenho em todos os aparelhos.

### Entregas

- Relatório técnico do sistema de desenho atual.
- Inventário de elementos e dependências.
- Galeria “antes”.
- Medições iniciais.
- Lista de problemas visuais priorizada.
- Riscos técnicos identificados.

**Critério de aceite:** auditoria concluída, cena reproduzível e nenhuma alteração visual ou funcional feita no jogo.

**Participação do usuário:** abrir a versão atual no próprio celular e informar se está fluida. Essa avaliação complementa, mas não substitui, as medições técnicas.

---

# Etapa 1 — Fundação visual: luz, sombras, paleta, materiais e cache

### Objetivo

Criar uma base compartilhada para que terreno, vegetação, construções e unidades tenham iluminação e materiais consistentes.

### Atividades

- Criar ou organizar `palette.js` com cores-base por material e funções para derivar as faces iluminadas.
- Definir uma direção de luz global.
- Usar fatores iniciais aproximados para topo, face esquerda e face direita (por exemplo, 1,00 / 0,80 / 0,66), ajustando visualmente conforme a projeção e o resultado.
- Criar sombras projetadas coerentes, desenhadas em uma passada própria antes dos objetos.
- Aplicar sombras a construções, torres, árvores e unidades, respeitando o custo de renderização.
- Adicionar oclusão de contato discreta nas bases, sem criar contornos escuros exagerados.
- Criar ou organizar `materials.js` com padrões procedurais recortados nas faces dos objetos.
- Implementar variações determinísticas por semente para evitar repetição idêntica.
- Criar ou organizar `cache.js` para desenhos estáticos em canvas auxiliar, usando chaves que considerem tipo, equipe, era, estado e faixa de zoom quando esses fatores realmente alterarem a aparência.
- Manter partes animadas fora do cache estático.
- Verificar invalidação do cache quando houver mudança de era, estado, dano, equipe ou zoom.

### Importante sobre os materiais

A textura deve parecer parte do objeto, e não um ruído colocado por cima. Pedra, madeira, palha, telha e reboco precisam ter padrões próprios e discretos.

### Critérios de aceite

- Silhuetas e dimensões funcionais permanecem iguais.
- A luz parece vir sempre da mesma direção.
- Sombras não flutuam, não atravessam objetos indevidamente e não escondem unidades.
- Materiais são distinguíveis sem excesso de textura.
- O cache não exibe imagens borradas ou desatualizadas entre zooms e estados.
- Desempenho igual ou melhor que a linha de base, ou dentro do orçamento aprovado.

---

# Etapa 2 — Terreno

### Objetivo

Fazer o mapa parecer um ambiente natural, reduzindo a aparência de tabuleiro de losangos, sem prejudicar a leitura de áreas caminháveis e construíveis.

### Atividades

- Criar transições suaves e irregulares entre grama, areia e água, usando ruído determinístico.
- Evitar emendas visíveis entre tiles.
- Água com variação entre raso e profundo, margens, espuma discreta e reflexos sutis.
- Animação de brilho da água leve e econômica.
- Grama com manchas amplas de tonalidade, terra exposta, tufos e flores pontuais.
- Trilhas e áreas de terra batida perto de locais de circulação e bases, sem alterar caminhos reais.
- Pequenos elementos decorativos, como gravetos e pedrinhas, sempre sem função econômica.
- Névoa de guerra com bordas mais suaves, preservando a leitura do mapa.
- Atualizar as cores do minimapa para acompanhar o terreno.

### Critérios de aceite

- Nenhuma emenda evidente no zoom 1,6.
- Água, areia e grama são reconhecíveis nos três níveis de zoom.
- Áreas caminháveis e construíveis continuam claras.
- Decoração não parece recurso coletável.
- O terreno não reduz a legibilidade de unidades, construções ou efeitos.
- Desempenho dentro do orçamento.

### Risco e cuidado

Evitar aumentar indiscriminadamente a resolução de todos os canvases. Avaliar desenho por blocos, cache e resolução adequada ao zoom antes de adotar canvases muito maiores.

---

# Etapa 3 — Árvores, vegetação e recursos

### Objetivo

Criar florestas com volume e variedade e tornar os recursos reconhecíveis à distância.

### Árvores e vegetação

- Criar famílias visuais distintas, como árvores de copa larga, pinheiros e uma terceira espécie adequada ao cenário.
- Variar altura, largura, inclinação e tonalidade por semente.
- Usar camadas de copa, iluminação e sombras para dar volume.
- Criar arbustos e vegetação baixa nas bordas das florestas.
- Quando uma árvore for esgotada, mostrar um toco em vez de simplesmente fazê-la desaparecer, se isso for compatível com o estado atual do jogo.
- Manter a transparência ou regra visual já existente para que unidades atrás das árvores continuem visíveis.

### Recursos

- Arbustos de comida com folhagem mais rica e quantidade visual de frutos coerente com a coleta já existente.
- Mina de ouro com volume, veios e pepitas; aparência muda conforme os estágios de esgotamento já suportados pelo jogo.
- Madeira representada por árvores e seus estados existentes, sem criar um novo recurso.
- Rochas decorativas com aparência claramente diferente da mina de ouro.
- Não criar novas categorias de recurso ou interações.

### Critérios de aceite

- Comida, madeira e ouro identificáveis no zoom 0,6 e em celular.
- Recursos não se confundem entre si nem com decoração.
- Variações não geram repetição artificial evidente.
- Unidades continuam legíveis perto e atrás da vegetação.
- Estados visuais acompanham a lógica de coleta existente, sem alterá-la.

---

# Etapa 4 — Construções e evolução arquitetônica nas cinco eras

### Objetivo

Transformar as construções em um dos principais destaques visuais do jogo, dando a cada edifício mais volume, personalidade e evolução histórica.

**Regra obrigatória:** todas as construções evoluem visualmente nas cinco eras. A maior parte evolui de forma gradual; construções selecionadas podem passar por transformações arquitetônicas mais marcantes.

### 4.1. Guia arquitetônica das cinco eras

Antes de redesenhar os edifícios em massa:

- Definir a identidade visual de cada era.
- Criar exemplos de materiais, telhados, paredes, fundações e ornamentos.
- Definir quais construções terão evolução gradual.
- Definir quais construções terão transformação arquitetônica marcante e em quais transições.
- Validar uma pequena amostra de edifícios representativos antes de aplicar o padrão a todo o conjunto.

Não inventar nomes históricos ou períodos específicos para as eras sem confirmar como o jogo já as denomina.

### 4.2. Elementos comuns a todas as construções

Conforme o tipo e a era, trabalhar:

- Materiais com padrões procedurais próprios.
- Bases e fundações mais definidas.
- Paredes com planos e profundidade.
- Portas, janelas e vigas.
- Telhados com beirais, cumeeiras e materiais coerentes.
- Chaminés, anexos, alpendres e cercas.
- Elementos de uso, como lenha, barris, sacos, ferramentas, alvos e carroças decorativas.
- Bandeiras, brasões, faixas e detalhes da cor da equipe.
- Sombras e contato com o terreno.

Os detalhes não podem ultrapassar o lote funcional nem confundir o espaço ocupado.

### 4.3. Grupos de implementação

Cada grupo deve ser aprovado separadamente.

**4A — Construções econômicas e residenciais**

- Casas.
- Depósitos e edifícios de armazenamento.
- Fazendas, com sulcos e plantas em estágios visuais coerentes com o sistema existente.
- Muralhas, paliçadas e portões.

**4B — Construções militares e de apoio**

- Quartel.
- Estábulo.
- Ferreiro, com forja e iluminação discreta.
- Capela.
- Oficina de cerco.
- Torres e demais estruturas defensivas existentes.

**4C — Centro da cidade e construções principais**

- Acampamento.
- Vila.
- Cidade.
- Fortaleza.
- Castelo.

Manter a área funcional atual do centro da cidade, incluindo o lote 4×4 mencionado no projeto, e preservar sua identidade como principal marco de evolução da civilização.

### 4.4. Estados dos edifícios

Aprimorar a representação visual dos estados que já existem:

- Em construção: progresso visual, andaimes e partes incompletas, se compatível com o sistema atual.
- Concluído: aparência final da era.
- Danificado: sinais proporcionais de desgaste; fumaça ou fogo apenas quando apropriado e sem prejudicar a leitura.
- Destruído: ruínas ou destroços, respeitando exatamente a regra atual de remoção e o tempo de permanência.

Não criar estados novos que exijam mecânicas ou dados adicionais sem autorização.

### 4.5. Atualização ao avançar de era

Quando a civilização avançar de era, todos os edifícios já construídos devem atualizar sua aparência para a nova era, inclusive os que estiverem em construção ou danificados, preservando seus estados.

A mudança deve ser visual e segura. Não destruir e recriar entidades, não alterar vida, posição, orientação, seleção, construção, colisão ou identificadores.

### Critérios de aceite

- Todas as construções possuem uma aparência definida para as cinco eras.
- A evolução gradual é visível, não apenas uma troca de cor.
- Construções selecionadas apresentam mudanças arquitetônicas mais marcantes.
- Edifícios continuam reconhecíveis pela silhueta.
- O conjunto de construções de cada era parece pertencer à mesma civilização e ao mesmo período visual.
- Área ocupada, escala funcional, colisão e regras permanecem inalteradas.
- A atualização de era não reinicia nem danifica dados dos edifícios existentes.
- Ícones e miniaturas continuam legíveis.

---

# Etapa 5 — Unidades

### Objetivo

Dar às unidades silhuetas mais claras, equipamentos reconhecíveis e animações com mais vida, mantendo escala e desempenho.

### Atividades

- Revisar proporções de cabeça, tronco, pernas e equipamentos.
- Diferenciar melhor cada função por silhueta e equipamento.
- Aldeões com ferramenta visual correspondente à atividade atual: madeira, comida ou ouro.
- Diferenciar visualmente lanceiros, arqueiros, cavaleiros, curandeiros, arcabuzeiros e unidades de cerco existentes.
- Aplicar a cor da equipe em zonas consistentes, como túnica, escudo ou estandarte.
- Manter materiais naturais no restante do corpo para evitar que a unidade vire apenas um bloco de cor.
- Evoluir roupas e equipamentos visualmente ao longo das cinco eras, sem mudar atributos.
- Manter escala coerente entre tipos de unidade e construções.

### Animações

Aprimorar, conforme as animações e estados já suportados:

- Caminhada com balanço discreto do corpo e dos braços.
- Galope.
- Ataque corpo a corpo.
- Preparação e disparo de arco.
- Recuo de disparo.
- Corte de árvore, mineração e coleta.
- Ações de suporte e cura.
- Morte e desaparecimento conforme o comportamento atual.

### Direções

O sistema atual usa duas direções espelhadas. Avaliar a adição de uma variante visual de costas para representar melhor unidades que se afastam na tela, caso seja viável sem duplicação excessiva.

Não implementar oito direções como requisito. Só considerar isso se a auditoria demonstrar viabilidade e benefício visual proporcional.

### Critérios de aceite

- Cada tipo de unidade é reconhecível no zoom 0,6.
- As equipes são distinguíveis.
- Equipamentos não alteram hitboxes nem tamanho funcional.
- Animações não prejudicam seleção ou leitura do combate.
- Testar cenários com pelo menos 100 unidades simultâneas, ou quantidade maior se a linha de base do jogo já exigir.
- Desempenho dentro do orçamento.

---

# Etapa 6 — Efeitos e atmosfera

### Objetivo

Dar acabamento aos efeitos de combate e às atividades do mundo sem esconder informações importantes.

### Atividades

- Melhorar visual de flechas, projéteis, pedras de catapulta, disparos e fumaça.
- Adicionar poeira discreta em deslocamentos pesados e galope.
- Faíscas pontuais na forja.
- Integrar fogo e fumaça aos edifícios danificados, conforme os estados já existentes.
- Ajustar atmosfera geral com tonalidade quente muito sutil.
- Vinheta suave, se não prejudicar a visibilidade.
- Sombras de nuvens como recurso opcional e de baixo custo, apenas se a medição permitir.

### Critérios de aceite

- Efeitos comunicam o que está acontecendo.
- Não escondem unidades, projéteis ou informações de combate.
- Não geram excesso de partículas.
- Efeitos opcionais podem ser desligados na qualidade baixa.
- Desempenho dentro do orçamento.

---

# Etapa 7 — Interface, ícones e menus

### Objetivo

Fazer a interface combinar com o mundo visual sem alterar sua usabilidade.

### Atividades

- Ajustar ícones de unidades e construções conforme o acabamento visual desenvolvido nas etapas anteriores.
- Redesenhar ícones de ação, como atacar, parar, agrupar, cancelar e coletar, mantendo sua função e significado.
- Unificar contornos, enquadramento, contraste e iluminação dos ícones.
- Painéis com aparência procedural de madeira, pergaminho e metal usando CSS, degradês, bordas e sombras.
- Aplicar a mesma linguagem visual à tela inicial e aos menus.
- Melhorar estados visuais de seleção, foco e botões sem mudar seu comportamento.
- Preservar posição, fluxo, função e hierarquia dos controles.

### Critérios de aceite

- Interface legível em 360 px.
- Nenhum botão, informação ou função desaparece.
- Não há mudança inesperada de posição ou fluxo.
- Contraste suficiente em diferentes fundos.
- A interface parece pertencer ao mesmo universo visual do jogo.

---

# Etapa 8 — Polimento, otimização e validação final

### Objetivo

Consolidar o resultado, corrigir inconsistências e garantir que o visual melhorado continue adequado para desktop e celular.

### Atividades

- Revisar a cena de referência completa.
- Comparar cada elemento com a galeria inicial.
- Revisar coerência de iluminação, materiais, escala e identidade entre eras.
- Verificar se todas as construções realmente evoluem nas cinco eras.
- Testar a atualização visual de edifícios existentes ao avançar de era.
- Revisar cache, invalidação, zoom e redimensionamento.
- Repetir as medições de desempenho com o mesmo procedimento da Etapa 0.
- Testar em celular real com a participação do usuário.
- Corrigir regressões visuais, funcionais e de desempenho.
- Criar galeria final de capturas.

### Qualidade gráfica alta / baixa

Se a implementação justificar, adicionar uma opção de qualidade gráfica:

**Alta**
- Texturas procedurais mais detalhadas.
- Efeitos atmosféricos opcionais.
- Sombras e detalhes adicionais que caibam no orçamento.

**Baixa**
- Reduzir texturas finas, partículas e efeitos atmosféricos caros.
- Simplificar detalhes secundários e animações decorativas.
- Manter as mesmas silhuetas, cores de equipe, materiais principais, identidade das eras e legibilidade.

A opção baixa não deve fazer o jogo parecer outro jogo nem retirar detalhes essenciais para identificar unidades, construções ou recursos.

### Critérios de aceite

- Galeria “depois” completa e comparável à galeria “antes”.
- Todas as etapas aprovadas e sem regressões conhecidas.
- Desempenho dentro do orçamento estabelecido na Etapa 0.
- Teste em celular realizado pelo usuário.
- Cinco eras visualmente coerentes.
- Todas as construções evoluem visualmente entre as eras.
- Mecânicas, salvamento, IA, colisões e controles preservados.

---

## 6. Procedimento obrigatório ao concluir cada etapa

Ao terminar uma etapa, Claude deve parar e apresentar:

1. **Resumo do que foi feito**, com arquivos e funções alterados.
2. **Comparação antes/depois**, usando a mesma cena, semente, zoom e resolução.
3. **O que ficou de fora** e por quê.
4. **Testes executados**, incluindo regressões relevantes.
5. **Medições de desempenho**, comparadas com a linha de base.
6. **Problemas conhecidos e riscos restantes.**
7. **Confirmação explícita** de que mecânicas e dados do jogo não foram alterados.
8. **Versão/commit ou artefato gerado**, conforme o fluxo real do projeto.
9. **Atualização da Skill** com decisões e padrões aprovados, sem transformar decisões ainda não aprovadas em regras definitivas.

Depois disso, aguardar a aprovação do usuário. Não iniciar a próxima etapa automaticamente.

Se GitHub Pages ou a geração de artefatos não fizerem parte do fluxo disponível naquele momento, explicar a limitação e não afirmar que houve publicação.

---

## 7. Organização sugerida de versões

As versões abaixo são apenas uma proposta de organização. Devem ser ajustadas ao estado real do repositório e ao tamanho das mudanças. Não juntar etapas se isso dificultar revisão ou aprovação.

| Marco | Conteúdo |
|---|---|
| Auditoria | Etapa 0 |
| v0.18 | Etapa 1 — Fundação visual |
| v0.19 | Etapa 2 — Terreno |
| v0.20 | Etapa 3 — Vegetação e recursos |
| v0.21 | Etapa 4A — Construções econômicas e residenciais |
| v0.22 | Etapa 4B — Construções militares e de apoio |
| v0.23 | Etapa 4C — Centro da cidade e evolução arquitetônica |
| v0.24 | Etapa 5 — Unidades |
| v0.25 | Etapa 6 — Efeitos e atmosfera |
| v0.26 | Etapa 7 — Interface e ícones |
| v0.27 | Etapa 8 — Polimento e validação final |

Cada etapa precisa de aprovação própria, mesmo quando duas etapas forem agrupadas em uma mesma versão.

---

## 8. Instrução final para execução

Este documento é um plano de trabalho, não uma autorização para executar todas as etapas.

Comece somente pela **Etapa 0 — Auditoria e linha de base**. Não faça mudanças visuais, funcionais ou estruturais no jogo durante essa etapa.

Primeiro examine o repositório e descreva como o sistema atual funciona. Não presuma nomes de arquivos, funções, arquitetura ou limitações sem verificar o código.

Ao final, entregue o relatório, o inventário, a proposta de cena de referência, a galeria inicial e as medições que forem tecnicamente possíveis. Se alguma medição ou captura não puder ser feita no ambiente disponível, informe claramente o que faltou e como o usuário poderá completar.

Depois, apresente os resultados e aguarde autorização explícita antes de iniciar a Etapa 1.
