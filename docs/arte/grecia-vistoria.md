# Vistoria dos desenhos gregos

Norte para todo desenho grego novo, a partir das correções do Gabriel no Templo da Era III (aprovado em 31/12/2026, fora do jogo) e no Hoplita. Conferir item por item num recorte ampliado (5x ou mais) antes de enviar.

Referência: `originais/grecia/templo-aprovado.png`; código em `originais/grecia/grecia.js` (a função `temple`).

## Telhado e frontão
1. Enfeite (acrotério, emblema) é desenhado **no plano da face do prédio**, nunca virado para a tela.
2. Acrotério assentado na madeira de acabamento, **cobrindo as emendas** da moldura (bico e as duas pontas). Nada flutuando.
3. Frontão com moldura igual nos três lados. O disco fica no centro do triângulo, menor que o vão, sem encostar; nenhum enfeite cobre o bico de dentro.
4. **Beirada lateral do telhado limpa.** Antefixas foram recusadas, mesmo redesenhadas: não voltar com elas.

## Parede, colunas e porta
5. Colunas dóricas do templo: aprovadas ("os pilares estão perfeitos"). Reaproveitar a `column`.
6. Porta **no centro da parede**, não no vão entre colunas. Se uma coluna passar na frente, a porta é larga o bastante para aparecer dos dois lados dela.

## Em volta
7. Fogo: chama em camadas (`campfire` do kit) em braseiro de bronze, sobre pedra. Nunca triângulos chapados.
8. Estandarte da Era III fora da planta, sem cruzar coluna nem porta.

## Cor
9. Calcário e mármore claros, telha de barro. Friso sem azul nem vermelho (cor de time).

## Unidades (Hoplita aprovado em 31/12/2026: `originais/grecia/hoplita-aprovado.png`)
10. Crina presa ao capacete por uma base; nunca solta.
11. Caneleira acompanha o joelho em cada passo e entra na boca da bota, sem pele entre as duas (`greave`). Vale para qualquer peça de armadura sobre articulação.

## Casas (aprovadas em 31/12/2026: `originais/grecia/casas-aprovadas.png`, código `casa.js`)
12. Muro do pátio: peça única, vertical, na **mesma linha da base** da casa (nunca recuado). Para a ponta não fazer dentinho, somar meio traço (.024) ao início.
13. Portão: trecho mais alto do próprio muro, mesma espessura, sem coluna; o muro **morre na face dele** dos dois lados, e não cobre a porta de dentro.
14. Muro e base da casa com a **mesma pedra** em cada era, melhorando: II cinza rústica, III calcário ocre, IV calcário claro, V mármore.
15. Vaso e enfeite ficam **na frente** do muro, inteiros. Nunca cortados por ele.
16. Telhado de ala termina abaixo do telhado de trás; nada importante escondido atrás de muro ou telhado.
17. Moldura do frontão das **casas** no tom do telhado (rever no futuro). Templo mantém a de pedra.
18. Casa V ocupa 100% do lote (paredes no limite) e não deixa vão vazio na fachada (4 janelas em cima).
19. Sem paredão liso sob colunas (recusado na IV).

## Cidadão e Cidadã
Aprovados em 31/12/2026: `originais/grecia/cidadaos-aprovados.png`, código `povo.js`.

Continuam valendo `PADRAO.md` e, no que for geral de construção (piso, muro, toldo, sobreposição), `egito-vistoria.md`.
