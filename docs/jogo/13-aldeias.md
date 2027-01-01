# Aldeias neutras

Povos com casa e tropa próprias, com quem dá para fazer aliança. Liga/desliga em **Nova partida**. São três povos: **mata**, **serra** e **estepe**.

## No mapa
- 2 aldeias no Pequeno e no Médio, 4 no Grande; nenhuma nas Ilhas. Em mapa apertado (principalmente de mar) pode não caber e a aldeia fica de fora.
- Os dois lados sempre têm o mesmo povo: no Pequeno e no Médio um povo por partida, sorteado; no Grande, dois.
- No terreno Justo são espelhadas; no Livre, uma mais perto de cada Base. Longe das Bases e dos baús.
- Ninguém constrói a menos de 5 casas **até a primeira aliança**; depois o bloqueio some de vez, para os dois lados. Lugar: as mesmas distâncias dos baús (ver Relíquias). A aldeia nunca ataca, e **a tropa nunca ataca uma aldeia sozinha**.

## Aliança
- A partir da Era II, com alguém seu a até 3 casas: **Fazer aliança** (200 de comida).
- Na primeira vez de cada lado, 2 guerreiros do povo na hora. Aliada, ela dá visão e mostra a sua bandeira.
- Treino na própria aldeia, máximo 5 vivos por aldeia. **Não ocupa população.**

## Tropas
| Povo | Tropa | Custo e treino | Vida, dano, alcance | O que faz |
|---|---|---|---|---|
| Mata | Emboscador | 40 comida + 40 madeira, 30 s | 40, 4, 5 | parado junto de árvore fica escondido; o 1º tiro de lá tira 6 a mais |
| Serra | Quebra-escudo | 60 comida + 30 madeira, 30 s | 75, 7, corpo a corpo | +7 contra Lanceiro e Espadachim |
| Estepe | Laçador (montado) | 70 comida + 40 madeira, 35 s | 70, 3, 4 | o alvo anda a 60% por 3 s |

- O Emboscador é revelado por quem chega a 2 casas; atirar ou apanhar o revela por 4 s.
- O laço só pega tropa em terra (não pega animal, barco nem construção). O Laçador é montado: Lanceiro e Arcabuzeiro têm o bônus contra ele.
- Todos seguem a sua era e a Ferraria.

## Tomar e destruir
- **Tomar:** toque na aldeia inimiga com a tropa. Com 5 soldados a até 6 casas e nenhum do dono, por 30 s, ela volta a ser neutra.
- **Destruir:** botão **Destruir** e toque na aldeia inimiga. Só a aliada do inimigo (nunca a neutra nem a sua). 1500 de vida, vira ruína para sempre, sem saque. Os guerreiros já treinados continuam.

## IA
| Nível | O que faz |
|---|---|
| Fácil | ignora |
| Normal | faz aliança com a do lado dela, treina e defende |
| Difícil | disputa todas e tenta tomar a sua; só destrói uma que já foi dela |

Números em `VILLAGE` e `UNITS.ambusher`, `cleaver`, `roper` (`js/config.js`). Código: `js/aldeias.js`, `js/ia-aldeias.js`, `js/render/village-art.js`.
