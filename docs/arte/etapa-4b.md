# Etapa 4B — Militares e de apoio nas eras

## Resumo

Quartel, estábulo, ferreiro, capela, oficina de cerco, torre e torre de pedra seguem agora o guia das eras (`etapa-4-guia.md`). Cada prédio começa na era em que o jogo o libera. Só o desenho mudou.

| Prédio | II | III | IV | V |
|---|---|---|---|---|
| Quartel (3×3, II+) | salão de tábuas sobre soco, tabuinhas | enxaimel e telha | pedra, ardósia, 2 estandartes | pedra lavrada em 2 andares, friso e remates dourados |
| Estábulo (3×3, III+) | — | celeiro de tábuas vermelhas, telha | pedra e ardósia, estandarte | pedra lavrada, remates |
| Ferreiro (2×2, II+) | tábuas, chaminé de pedra | enxaimel e telha | pedra e ardósia, estandarte | pedra lavrada, remate |
| Capela (2×2, III+) | — | reboco e telha, torre com sineira de enxaimel | pedra, ardósia, flecha alta, estandarte | pedra lavrada, rosácea com moldura e cruz dourada |
| Oficina de cerco (3×3, IV+) | — | — | paredes de pedra, ardósia, catapulta em obra | pedra lavrada com cornija, bombarda de bronze em obra e balas |
| Torre (1×1, II+) | vigia de madeira sobre 4 pernas | base de pedra e guarita de enxaimel com telha | pedra com ameias e ardósia | pedra lavrada, cornija, remate |
| Torre de pedra (1×1, IV+) | — | — | como antes, com seteira | pedra lavrada sobre soco, mata-cães |

- **A forma diz a função:**
  - Quartel: salão de lado, com pátio de treino na frente (cavalete de lanças e boneco de palha).
  - Estábulo: celeiro comprido para o outro lado, com portão em X no oitão, porta do palheiro, feno e cercado.
  - Ferreiro: oficina baixa, com chaminé grossa e forja aberta na frente.
  - Capela: nave e torre do sino com cruz.
  - Oficina: galpão aberto com a máquina no pátio.
- **Cor do time:**
  - Na moldura da porta e na bandeirinha (II–III), e no estandarte (IV–V).
  - O telhado da torre e o da torre da capela **deixaram de ser da cor do time** e agora mostram o material da era.
- **Forja com luz discreta:** a brasa e uma mancha laranja suave no chão ficam paradas, dentro do cache. A fumaça continua animada e fora do cache, como antes.

## Antes e depois (`etapa-4b/`)

- `antes.jpg`: a mesma vitrine antes da 4B, nas Eras III e V.
- `eras-longe.jpg`: as Eras II a V.
- `perto-militar.jpg`, `perto-apoio.jpg` e `perto-estabulo.jpg`: zoom 2,4.
- `celular.jpg`: celular de 390 px.

## O que ficou de fora

- **Seteiras (pesquisa):** continua para a 4C, porque o efeito é na Base.
- **Unidades e ferramentas:** ficam para a Etapa 5.

## Testes

- **Partida real no Normal**, com todos os prédios da 4A e da 4B, além de paliçada, muralha e portões. Rodei 10 s de jogo em cada uma das 5 eras e depois salvei e carreguei: sem erros novos. O único aviso é o da fonte bloqueada de propósito, que também aparece na `main`.
- **Vitrine** em desktop e celular: sem erros.
- **Mecânica:** o diff só toca em `js/render/buildings.js` e `js/render/icons.js`.

## Desempenho

CPU 4× mais lenta, mediana de 3 rodadas, medido na mesma sessão contra a 4A:

| Cenário | 4A | 4B |
|---|---|---|
| Visão geral, zoom 0,45 | 19,4 ms | 18,9 ms |
| Construções, zoom 1,0 | 20,1 ms | 18,9 ms |
| Multidão de 188 unidades | 44,2 ms | 44,5 ms |

O resultado ficou dentro do ruído, porque esses prédios ficam em cache. A `buildingSig` agora inclui a era em todos os prédios, o que é mais simples e não deixa nenhum de fora.

## Riscos e pontos fracos

- **Quartel × estábulo nas Eras IV e V:** os dois ficam de pedra com ardósia. O que separa os dois é a direção do telhado, o portão em X, o feno e o pátio de treino, e isso pode não bastar de longe.
- **Torre da Era II de madeira:** o jogador que conhecia a torre de pedra vai estranhar. Vida e alcance não mudaram.
- **Detalhes pequenos:** o boneco de treino e o cercado aparecem pouco no zoom 1.
