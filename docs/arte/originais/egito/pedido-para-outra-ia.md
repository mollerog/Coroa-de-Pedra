# Pedido de modelo para outra IA (Coroa de Pedra, expansão egípcia)

## 1. O que pedir (importante)

- **Formato: SVG** (código em texto). O jogo desenha tudo por código, então caminhos SVG entram quase direto, sem perder qualidade.
- **PNG/JPG só serve como referência.** Eu teria que redesenhar à mão, e o resultado pode se afastar do modelo. Se a IA só gera imagem, use assim mesmo, sabendo disso.
- **Uma peça por vez**, um arquivo por peça.
- **Anexe junto** duas imagens nossas como referência de estilo: `25-templo-terracos-v2.png` e `19-padrao-jogo-x-egito.png`.

## 2. Texto para colar na outra IA

Troque o trecho entre colchetes pela ficha da peça (seção 3).

```
Desenhe UMA peça para um jogo de estratégia medieval isométrico 2D, em SVG puro.

ESTILO (copie das imagens anexas):
- Desenho vetorial tipo cartum, limpo, com volume. Não é pixel art nem realista.
- Contorno escuro #2a1b13, espessura 1.5 a 2 na peça inteira.
- Cores chapadas com 2 ou 3 tons por material; gradiente linear só se precisar.
- Luz vindo da esquerda: faces da esquerda claras, faces da direita escuras.
- Cantos levemente arredondados, pedra em blocos visíveis.
- Silhueta legível mesmo pequena. Detalhe menor que 2 px não aparece.
- Figura com corpo contínuo e anatomia natural, sem formas empilhadas e sem cara de placa chapada.

PERSPECTIVA:
- Isométrica 2:1 (as linhas do chão sobem 1 px a cada 2 px na horizontal). Sem ponto de fuga.
- Visto de cima e de frente, mostrando duas faces (esquerda e direita).

ARQUIVO:
- Só <path>, <polygon>, <ellipse>, <circle>, <rect> e <linearGradient>.
- Proibido: imagem embutida, filtro, desfoque, máscara, texto, CSS externo.
- Fundo transparente. NÃO desenhe chão, grama, areia nem sombra projetada.
- Cada parte num <g> com id (ex.: base, trono, corpo, cabeca).
- No máximo 200 formas.
- Desenho original: não copie arte de outro jogo ou filme.
- Bandeiras e panos do time: use exatamente #2f6fd6 (claro) e #1d479a (escuro).

PEÇA:
[cole aqui a ficha]

Responda só com o código SVG.
```

## 3. Fichas das peças

O losango é a área que a peça ocupa no chão. Nada da base pode sair dele.

### Colosso sentado

```
Estátua colossal egípcia de um faraó sentado, de pedra arenito (#e6ca92).
viewBox="0 0 160 220". Losango do chão: (80,148) (144,180) (80,212) (16,180).
Base quadrada baixa (uns 10 px), menor que o losango.
Trono de pedra com encosto alto de topo redondo.
Corpo humano: tronco, braços e pernas cilíndricos e ligados entre si; mãos apoiadas nas coxas.
Toucado nemes listrado dourado (#e9b93a) e azul-petróleo (#2f7f9a), com volume de frente, lado e costas.
Saiote de linho, colar largo, barba faraônica.
O faraó olha para baixo e para a esquerda da tela. Topo da cabeça perto de y=40.
```

### Estátua de Anúbis (vai na frente da Casa de embalsamar)

```
Anúbis como chacal deitado sobre um baú de pedra com friso dourado.
viewBox="0 0 110 100". O baú ocupa um losango de uns 60 x 30 px na parte de baixo.
Chacal preto azulado (#211a26, brilhos #47394f): patas da frente esticadas, patas de trás dobradas,
pescoço erguido, focinho longo e fino, duas orelhas grandes e pontudas, coleira dourada,
olho dourado, cauda caindo pela frente do baú.
Cabeça voltada para baixo e para a direita da tela. Precisa ser reconhecível com 50 px de largura.
```

### Casa de embalsamar (sem o Anúbis)

```
Casa de embalsamamento egípcia de tijolo cru (#c99a62) com cornija clara (#f0dbab).
viewBox="0 0 224 240". Losango do chão: (112,132) (208,180) (112,228) (16,180).
Salão baixo no fundo, porta em arco com o olho de Hórus inteiro acima dela.
Na frente à esquerda, tenda listrada com uma mesa e um corpo enfaixado.
Vasos canópicos no chão, na frente.
Deixe livre a frente à direita (ali entra a estátua).
Altura máxima: topo perto de y=60.
```

## 4. Como me mandar

1. Salve cada resposta como arquivo `.svg` e anexe aqui na conversa. Se o app não deixar, cole o código.
2. Eu monto no jogo, ao lado de um soldado e de um prédio atual, e digo o que funciona e o que não.
3. Você aprova antes de entrar na arena.

## 5. O que eu vou conferir

- Perspectiva 2:1 e base dentro do losango.
- Tamanho ao lado das unidades (um aldeão tem uns 32 px de altura).
- Leitura no tamanho real do jogo, não só ampliado.
- Traço e luz iguais aos das construções atuais.
- Se o arquivo não usa nada proibido.
