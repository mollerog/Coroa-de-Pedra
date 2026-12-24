# Aldeias neutras

Povos com casa e tropa próprias, com quem dá para fazer aliança. Liga/desliga em **Nova partida**. Por ora existe um povo: a **mata**.

## No mapa
- 2 aldeias no Pequeno e no Médio, 4 no Grande; nenhuma nas Ilhas. Em mapa apertado (principalmente de mar) pode não caber e a aldeia fica de fora.
- No terreno Justo são espelhadas; no Livre, uma mais perto de cada Base. Longe das Bases e dos baús.
- Ninguém constrói a menos de 5 casas. A aldeia nunca ataca, e **a tropa nunca ataca uma aldeia sozinha**.

## Aliança
- A partir da Era II, com alguém seu a até 3 casas: **Fazer aliança** (200 de comida).
- Na primeira vez de cada lado, 2 Emboscadores na hora. Aliada, ela dá visão e mostra a sua bandeira.
- Treino na própria aldeia: 40 comida + 40 madeira, 30 s, máximo 5 vivos por aldeia. **Não ocupa população.**

## Emboscador
Vida 40, dano 4, alcance 5. Parado junto de uma árvore fica escondido do outro lado (quem chega a 2 casas o descobre); o primeiro tiro de lá tira 6 a mais. Atirar ou apanhar o revela por 4 s. Segue a sua era e o Ferreiro.

## Tomar e destruir
- **Tomar:** toque na aldeia inimiga com a tropa. Com 5 soldados a até 6 casas e nenhum do dono, por 30 s, ela volta a ser neutra.
- **Destruir:** botão **Destruir** e toque na aldeia inimiga. Só a aliada do inimigo (nunca a neutra nem a sua). 1500 de vida, vira ruína para sempre, sem saque. Os guerreiros já treinados continuam.

## IA
| Nível | O que faz |
|---|---|
| Fácil | ignora |
| Normal | faz aliança com a do lado dela, treina e defende |
| Difícil | disputa todas e tenta tomar a sua; só destrói uma que já foi dela |

Números em `VILLAGE` e `UNITS.ambusher` (`js/config.js`). Código: `js/aldeias.js`, `js/ia-aldeias.js`, `js/render/village-art.js`.
