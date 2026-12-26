# Padrão artístico global do Coroa de Pedra

Vale para todas as civilizações. **Só muda com autorização do Gabriel**, registrada no fim deste arquivo. Nenhum perfil cultural pode contrariar o que está aqui.

Marcas: **[G]** decisão do Gabriel · **[C]** fato tirado do código e das artes publicadas · **[P]** proposta, ainda não vale.

## 1. Regras fixas

### Técnica
- Todo desenho nasce de código (Canvas 2D). Sem imagens, sprites, SVG carregado em tempo de execução ou dependência nova. Precisa rodar no celular. **[G]**
- Arte não muda regra: área, colisão, caminho, alcance, seleção, custo, IA e save ficam iguais. **[G]**
- Desenho não usa `Math.random`; variação sai de semente. Parado vai para o cache; o que se mexe fica fora dele. **[C]**

### Perspectiva e escala
- Isométrica 2:1, sem ponto de fuga, verticais sempre verticais. Casa do chão = 64×32 px no zoom 1. **[C]**
- A base de uma construção não sai do losango do seu lote. **[C]**
- A régua é o aldeão: **29 px** de altura no zoom 1 (medido no aldeão parado da Era I; os textos antigos diziam 25 ou 32). Porta, móvel, arma e montaria se medem por ele. **[C]**

### Luz e sombra
- Uma luz só, pela **esquerda da tela**, levemente quente. Vale também para peça espelhada. **[C]**
- Claro puxa para creme (#fff6de) e sombra para roxo escuro (#1a1626), nunca preto ou branco puro (`tone` em `build-kit.js`). **[C]**
- Face esquerda 100% e direita 72% nas peças novas (`lit`). O desenho antigo em caixas usa 82% e 67% (`palette.js`) e não serve de modelo. **[C]**
- Corpo redondo tem degradê de lado, com brilho perto da borda esquerda. Sombra no chão vem de `shadows.js`. **[C]**

### Traço
- Contorno escuro em toda peça, desenhado **por baixo** da forma, com pontas redondas. Só metade aparece. **[C]**
- Mesmo estilo em tudo, **espessura por categoria**. **[G]**

| Categoria | Cor | Espessura visível no zoom 1 |
|---|---|---|
| Construções (silhueta) | #2a1b13 | ~1 px (`lineWidth` 2); detalhes 0,6 a 0,9 |
| Barcos | #2a1b13 | ~1 px |
| Pessoas e montarias | #2a1b13 | ~0,5 px |
| Animais | tom escuro da própria cor | ~0,4 px |
| Árvores | verde escuro (#17231a) | ~1 px |
| Criaturas grandes | **não decidido** | testar 0,8, 1,0 e 1,2 em prancha **[G]** |

A tabela descreve o que está no código **[C]**. Não engrossar nem afinar arte existente.

### Forma
- Curvas e cantos moles; nada de caixas e pirâmides lisas empilhadas. **[G]**
- Peça única: cada parte nasce ou encosta em outra. Figura viva tem um contorno só para corpo, juba, cauda e cabeça, sem parte colada. **[G]**
- Figura com volume e anatomia fluida, não placa. Figura pequena e escura precisa antes de tudo de silhueta clara. **[G]**
- Arma nunca passa por trás do braço ou do ombro, em nenhuma pose. **[G]**
- A forma diz a função; o material diz a era e a cultura. Um estágio novo muda a forma, não só a cor. **[G]**
- Silhueta reconhecível no zoom 0,6. Detalhe menor que 2 px não se desenha. **[C]**

### Composição de construção
- O que é alto fica atrás; nada alto na frente de outra coisa. Peças distribuídas, nada amontoado. **[G]**
- Porta principal no meio e livre; janelas, escudos e estandartes simétricos; degraus iguais. **[G]**
- Nada da parede por cima do beiral ou do telhado; madeiramento nunca sobre janela. **[G]**
- Terra se desfaz na grama, sem borda dura. Só calçada e piso têm borda. **[G]**
- Conferir os dois lados (normal e espelhada) e as duas cores de time. **[G]**

### Cor
- Time azul #2f6fd6 (sombra #1d4b9a) e vermelho #c8372d (sombra #86241b), de `config.js`. Todo desenho importa essas cores, não repete o número. **[C]**
- A cor do time é a mais forte da cena e não vira enfeite. Telhado ou cenário não pode se confundir com ela. **[C]**
- Toda construção deixa identificar o time (estandarte, bandeira, escudo, detalhe decorativo) respeitando arquitetura, época e estilo, sem sacrificar a beleza. Faixa na cumeeira não é obrigatória: só quando fizer sentido estético e arquitetônico. **[G]** (25/12/2026)
- Telhado e cumeeira nunca na cor do time. Eras I e II: bandeirinha no alto. Era III: estandarte em pedestal. Eras IV e V: não decidido. Detalhe e passo a passo em `CONSTRUCOES.md`. **[G]** (25/12/2026)
- Recurso coletável é inconfundível: enfeite do terreno nunca é amarelo nem vermelho. **[C]**

### Originalidade
- Nada copiado de outro jogo (Age of Empires, Age of Mythology e outros). **[G]**

### Figuras de gente (toda unidade, atual ou nova) **[G]**
- Corpo numa peça só: o braço nasce do tronco, sem bola ou contorno no ombro. Automático em `arm()`.
- Pé de tropa é bota com sola; cavalo tem casco e coxa unida ao corpo. Bota automática em `humanLeg()`; no cavalo, `casco: true` e `coxas()`.
- A arma fica na frente do braço, com a mão por cima do cabo (`grip`). **Manual em cada figura nova.**
- Roupa, capuz, cabelo, alça, gola e adereço que caem no ombro passam por cima do braço (`sobreOmbro`). **Manual.** Exceção: cabelo que já passava por trás (trança da aldeã, eras I e II).
- Conferir todas as poses (parado, andando, preparando, golpeando, voltando), azul e vermelho.

## 2. Como validar

O conferidor automático e as pranchas **não existem ainda** (etapas futuras). Hoje existe só a trava (`node tools/arte/trava.cjs`), que acusa mudança em peça existente.

**Reprova (objetivo):** peça aprovada mudou sem autorização; desenho quebrado, vazio ou cortado; cor de time diferente da tabela; base fora do lote; parte solta; imagem ou dependência nova.

**Julgamento do Gabriel (ao lado do aldeão e de peças aprovadas):**
1. Parece a mesma mão (traço, luz, acabamento)?
2. O corpo principal se vê antes dos detalhes?
3. Reconheço no zoom 0,6 e em silhueta preta?
4. Porta, pessoa e prédio combinam de tamanho?
5. É uma peça só, sem nada amontoado ou escondido?

## 3. Aprovação
- **Aprovada** só com confirmação dele. Candidata não vira aprovada sozinha. Lista em `REFERENCIAS.md`. **[G]**
- Peça a peça, com imagem, antes de entrar no jogo. **[G]**
- Desenho de construção que muda de verdade: o antigo fica no Debug vitrine ao lado, com versão. **[G]**
- Variante nova aprovada entra na cobertura da trava (`PROTECAO.md`). **[G]**

## Mudanças neste padrão
| Data | Mudança | Autorização |
|---|---|---|
| 25/12/2026 | Primeira versão (Etapa 1) | Aprovado pelo Gabriel como identidade artística global |
| 25/12/2026 | Identificação do time por era (I a III), telhado sem cor do time, guia `CONSTRUCOES.md` | Decisões dele em 25/12; pediu o guia no GitHub |
| 26/12/2026 | Figuras de gente: braço, ombro, roupa, arma e pés | Pedido do Gabriel: padrão para todas as unidades novas |
