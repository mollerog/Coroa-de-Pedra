# Guia de design das construções (Coroa de Pedra)

Vale para qualquer construção nova. Medidas em pixels no zoom 1. Tirado do código do jogo.

## 1. Visual geral

- Desenho vetorial tipo cartum, com volume. Nem pixel art, nem foto, nem 3D liso.
- Cada construção parece uma maquete: cheia de detalhe, mas com um corpo principal claro.
- Cantos moles, linhas curvas, nada de quina seca quando der para curvar.
- Contorno escuro em toda peça.
- Reconhecível pela silhueta, mesmo pequena.

## 2. Perspectiva

- Isométrica 2:1, sem ponto de fuga. Verticais sempre verticais.
- Uma casa do chão é um losango de 64 x 32 px. Construção de N x N casas ocupa 64N x 32N.
- Aparecem sempre duas paredes: a da esquerda e a da direita.
- Nada da base sai do losango.

## 3. Luz e cor

- Luz pela **esquerda da tela**. Parede esquerda em 100%, direita em cerca de 72%.
- Claro puxa para creme (#fff6de); sombra puxa para roxo escuro (#1a1626). Nunca preto ou branco puro.
- Parede reta: degradê vertical suave, mais claro no alto.
- Corpo redondo: degradê horizontal, com brilho perto da borda esquerda e sombra na direita.
- Beirais e parapeitos projetam uma faixa de sombra na parede logo abaixo.

## 4. Traço

- Cor do contorno: **#2a1b13**.
- Espessura: 2 no corpo principal; 1,4 a 1,8 em janelas, portas, ameias e panos; 0,6 a 0,9 nas juntas de pedra.
- Pontas e junções sempre redondas.
- Detalhe interno usa traço fino e meio transparente, para não competir com o contorno.

## 5. Materiais

| Material | Cor base |
|---|---|
| Pedra cinza | #b3afa8 |
| Pedra cor de mel | #e6d4ab |
| Pedra quente | #cdc3ae |
| Pedra escura | #8f8084 |
| Ardósia (telhado) | #56657f |
| Telha | #b9683c |
| Palha | #cda254 |
| Tronco | #96683f |
| Reboco | #f0e4c8 |
| Viga | #5e3d26 |
| Lona | #ece0c2 |
| Dourado | #e9b93a |

**A forma diz a função, o material diz a era:**

| Era | Material |
|---|---|
| I | troncos e palha |
| II | tábuas, base de pedra, tabuinhas |
| III | enxaimel (viga aparente e reboco) e telha |
| IV | pedra, ardósia, estandarte |
| V | pedra lavrada, dois andares, dourado discreto |

## 6. Peças

- **Parede de pedra:** fiadas levemente tortas, blocos de tamanhos variados (uns 11 x 6 px), só parte deles destacada. Não é grade regular.
- **Torre:** redonda, com perfil em curva (abre um pouco na base).
- **Telhado cônico:** beiral aberto, lombada curva, escamas, bolinha dourada ou bandeira no topo.
- **Telhado de duas águas:** cumeeira afunda no meio e sobe nas pontas; beiral com espessura; tábua no oitão.
- **Ameias:** dentes com face, topo claro e lado próprio; as de trás mais escuras. Parapeito saliente pode ter arquinhos embaixo.
- **Janela:** arco levemente pontudo, moldura de pedra, vidro azul escuro com um risco de brilho, cruzeta e peitoril.
- **Porta:** arco de aduelas de pedra, folhas de tábua com ferragem e puxador dourado, ou grade. Degraus na frente.
- **Estandarte:** pano com dobras, ponta em rabo de andorinha, coroa bordada, vara em cima.
- **Vida em volta:** arbustos, hera, pedras, barris, sacos, toras, bancadas. Poucos e junto da parede.

## 7. Cor do time

- Azul do time: #2f6fd6, com #1d479a na dobra.
- Eras I a III: porta e bandeirinha. Eras IV e V: estandarte.
- Na Base, o telhado principal também leva a cor do time.
- Fora disso, o azul não é usado como enfeite.

## 8. Composição

1. Chão da peça primeiro: base ou pátio arredondado.
2. Um volume principal, mais alto, no meio ou no fundo.
3. Volumes menores em volta, distribuídos.
4. O que é alto fica atrás; o que é baixo fica na frente.
5. Porta principal visível, sem nada na frente.
6. Nenhum elemento cortado por outro pela metade: ou aparece inteiro ou fica claramente atrás.
7. Cada peça encosta ou nasce de outra; nada flutuando nem parecendo colado por cima.

## 9. Tamanhos usados

| Construção | Casas | Losango |
|---|---|---|
| Torre de vigia | 1 x 1 | 64 x 32 |
| Casa, oficinas | 2 x 2 | 128 x 64 |
| Templo | 3 x 3 | 192 x 96 |
| Base (Castelo) | 4 x 4 | 256 x 128 |
| Cidadela, Monumento | 6 x 6 | 384 x 192 |

Um aldeão tem cerca de 32 px de altura: serve de régua para portas e janelas.

## 10. O que não fazer

- Caixas e pirâmides lisas empilhadas.
- Figura chapada, como placa.
- Textura igual repetida, ruído, desfoque ou sombra esfumaçada.
- Detalhe menor que 2 px.
- Peça saindo do losango.
- Copiar arte de outro jogo.
