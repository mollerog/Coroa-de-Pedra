# Auditoria artística, Rodada 1: construções, muralhas, obras, danos e ruínas
25/12/2026. Código auditado: branch `arte/direcao-etapa-1`, commit 5fcd0e8. **Nada no repositório foi alterado.**

Legenda do método: **[M]** medido · **[C]** lido no código · **[V]** avaliado a olho (o meu, que pode falhar).

## Resumo
- 3 inconsistências objetivas visíveis (O1 a O3), 1 pequena de medida (O4) e 2 conflitos entre documentos e arte (D1, D2).
- 8 pontos que dependem da sua avaliação (J1 a J8).
- O restante do desenho pronto está conforme no que consegui verificar.
- **O1 e O3 estão em peças que você aprovou** (rodadas 5 e 11). Ali a regra e a arte aprovada se contradizem: ou a arte muda, ou a regra ganha uma exceção. Não escolhi.

## Proteção
Trava antes e depois: 8.011 peças, 0 diferentes da referência v0.141.0, 0 erros, 0 peças vazias ou cortadas. `git status` limpo. Nenhuma candidata promovida. A auditoria não gravou nada no repositório. Depois, a pedido, o relatório e as evidências foram copiados para a branch `arte/auditoria-rodada-1`, sem integrar à main.

## Inconsistente: objetivo

### O1. Oficina de cerco na Era III é igual à Era IV
`imagens/ev-o1.png`. 0 pixel de diferença entre as duas [M]. O desenho força a Era IV como mínima (`drawSiegeWorkshop`, `Math.max(4, …)`) [C]. Aparece em pedra e ardósia, quando o perfil Medieval pede enxaimel e telha na Era III. A própria obra dela na Era III ergue enxaimel.

### O2. Alvenaria reforçada III não aparece na maioria das construções
`imagens/ev-o2.png`. 0 pixel de diferença em todos os tipos, menos Torre, Balista e a Cidadela IV (só 84 pixels) [M]. Muralhas mostram o reforço [V]. A causa provável é o talude antigo em caixas (`drawPlinth`) ser desenhado antes da arte nova, que o cobre [C]. O jogador paga a pesquisa e não vê nada nas casas e nos prédios.

### O3. Monumento do Saber não tem cor de time
`imagens/ev-o3.png`. Azul e vermelho são a mesma imagem, 0 pixel de diferença [M]. Todos os outros tipos têm alguma marca de time.

### O4. Base passando um pouco do lote
Pixels opacos além das bordas da frente, com 2 px de tolerância [M]: Castelo V até 4 px (água do fosso), Ferreiro e Mina até 3 px, Pedreira profunda até 2 px. A olho não incomoda [V]. A Doca passa muito (até 58 px), mas é o píer sobre a água; a regra não escreve essa exceção.

## Conflito entre documento e arte
Aqui não sei qual dos dois está certo.

- **D1. Porta na cor do time.** O perfil Medieval diz "Eras I a III: porta e bandeirinha". Em várias peças das Eras II e III a porta é de madeira comum, às vezes só com moldura, e quem marca o time é a bandeira [V].
- **D2. Faixa na cumeeira.** O `CONTEXTO.md` diz que todo telhado de duas águas leva faixa do time. Na arte atual ela só aparece em telhados das Eras I e II; da III em diante a cumeeira é da cor do telhado, por exemplo em `crest` (`army-art.js`) [C][V].

## Para sua avaliação

- **J1. Silhuetas parecidas nas Eras IV e V.** Depósito, Quartel IV, Oficina de cerco, Mercado e Estábulo viram quase o mesmo telhado de duas águas em ardósia. Distinguem-se pelos objetos no chão [V]. `geral-silhueta.png`
- **J2. Marca de time fraca.** Pixels que mudam entre azul e vermelho no zoom 0,6 [M]: Moinho IV e V 22 a 23, Aprisco V 25, Capela V 28, Fazenda 28 a 32, Poço de ouro 29 a 30, Pedreira V 31. Muralha da Era III sem portão não tem marca nenhuma [V].
- **J3. Alturas.** Acima do centro do lote, em aldeões [M]: Torre IV 2,6, igual à Casa IV 2,6; Balista IV 2,4. O Castelo IV (4,4) é mais baixo que o III (5,2). Não há regra escrita. `ev-j.png`
- **J4. A obra ergue outra forma.** Torre IV (quadrada) sobe redonda; Torre de vigia III (madeira e quadrada) sobe redonda de pedra; Balista V (redonda) sobe quadrada; Moinho III sobe em pedra e fica em enxaimel; a Mina sobe como uma casinha e termina em boca de rocha [V]. Cidadela e Monumentos usam a mesma obra quadrada genérica. `ev-o4.png`, `obra-etapas.png`
- **J5. Plantação de tomate.** Fica muito vermelha mesmo sendo do time azul e pode confundir com o time vermelho [V]. `ev-j.png`
- **J6. Ruínas.** Paliçada e portão de madeira das Eras III a V deixam entulho quase todo de pedra [V]. `muros-ruina.png`
- **J7. Fazenda em obra** quase não se distingue da pronta [V]. `farm-estados.png`
- **J8. Mina quase não muda** entre as Eras III, IV e V: muda o portal [M: 98 a 377 pixels]. `mine-estados.png`

## Desvio conhecido (mantido)
- Fazenda não tem estágio de dano (decisão da etapa 6B).
- Na muralha e paliçada na vertical da tela só se veem o topo e a ponta; lê como coluna fina.
- Espelhar não muda a Doca; quem decide o lado é a água.

## Conforme: preservar
"Conforme" quer dizer que passou no que foi verificável e não vi problema. Não é aprovação. Os pontos acima continuam valendo para a peça citada.

| Grupo | Peças com o desenho pronto conforme |
|---|---|
| Casas e economia | Casa (3 modelos), Depósito (2), Fazenda (3 plantações e roças unidas), Moinho (2), Serraria, Mercado, Poço de ouro, Pedreira profunda, Doca, Posto avançado |
| Militares | Castelo, Quartel, Campo de arqueiros, Estábulo, Ferreiro, Torre, Balista, Torre de vigia, Cidadela |
| Apoio e animais | Oficina de cantaria, Taverna, Biblioteca, Capela (com as 10 relíquias), Templo, Aprisco, Cercado, Casa das Feras |
| Monumentos | Abundância, Guerra |
| Muralhas | Paliçada, Muralha, portões (retos, diagonais, abertos) |

Também conforme:
- Sem imagem externa; nenhuma cor de time escrita à mão nos arquivos de desenho de construções [C].
- Todo tipo, menos a Fazenda, muda com o dano nos dois níveis [M].
- Luz pela esquerda, também nas peças espelhadas [V].

## Não verificado
- **Contorno:** não medi a espessura na imagem. Só li o código, e a regra nasceu do próprio código, então não prova nada.
- **Luz:** só a olho.
- **Animação:** fogo, fumaça, velas, bandeiras e braseiros foram vistos parados. A fumaça do dano parece uma mancha cinza no quadro parado; em movimento não sei.
- **Celular:** nada testado no aparelho.
- **Silhueta nas Eras IV e V:** meu teste inclui a calçada, que vira parte da mancha preta e enfraquece o resultado.
- **Sombras projetadas, prévia de colocação e portão largo na prévia:** não revisados.
- **Designs antigos da vitrine:** candidatos, fora desta rodada.
- **Originalidade:** não há como provar.

## Lacuna na proteção (só registro)
A trava **não cobre a ruína de muralha, paliçada e portões**, nem o dano leve (70%) das muralhas. Uma mudança ali passaria sem aviso. Não alterei a trava.

## Evidências
- [auditoria-geral.pdf](auditoria-geral.pdf): este relatório.
- [evidencias-construcoes.pdf](evidencias-construcoes.pdf): cada construção por era e estado, muralhas e modelos.
- [comparacoes-visuais.pdf](comparacoes-visuais.pdf): casos apontados, silhuetas, obra, ruínas e zoom com o aldeão.
- [imagens/](imagens/): os casos apontados em PNG.

Os nomes `ev-*.png` e `geral-silhueta.png` estão em `imagens/`; as demais imagens citadas estão dentro dos PDFs.

## Casos apontados, em imagem

![ev-j](imagens/ev-j.png)

![ev-o1](imagens/ev-o1.png)

![ev-o2](imagens/ev-o2.png)

![ev-o3](imagens/ev-o3.png)

![ev-o4](imagens/ev-o4.png)

![geral-silhueta](imagens/geral-silhueta.png)
