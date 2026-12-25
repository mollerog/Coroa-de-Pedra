# Rodada 1: análise dos apontamentos para decisão
25/12/2026. Só análise. Nenhum código, desenho, documento ou referência do jogo foi alterado.

## Correção do relatório da Rodada 1
**O2 estava errado.** Afirmei que o jogador paga a Alvenaria reforçada e não vê nada em casas e prédios. A pesquisa não reforça casas e prédios: vale só para Muralha, Portão de pedra, Torre, Balista e Cidadela (`MASONRY.types`, `js/config.js:394`; `docs/jogo/02-construcoes.md`, "Oficina de cantaria"). Medi a diferença de imagem sem conferir a regra do jogo. Sobra um problema pequeno, só na Cidadela (O2 abaixo). O relatório e os PDFs já enviados ainda trazem o texto errado.

Também corrijo D1: na Era III a porta tem, sim, moldura na cor do time. A falta é na Era II.

## Os apontamentos

### O1. Oficina de cerco na Era III desenhada como Era IV
- **Constatação:** 0 pixel de diferença entre III e IV. Pedra, ardósia e uma catapulta no pátio, mas na Era III a oficina só treina aríete.
- **Referência:** `docs/arte/etapa-4b.md`: "cada prédio começa na era em que o jogo o libera". Perfil Medieval: III é enxaimel e telha.
- **Histórico:** o desenho foi feito quando a oficina era da Era IV. Em 24/12 o aríete entrou (v0.126.0) e a oficina passou para a Era III. O desenho não acompanhou. Não achei decisão sua para manter assim. É a única construção em que a era mínima do desenho difere da do jogo (conferi as outras).
- **Classificação:** violação comprovada (sobra de mudança de mecânica).
- **Impacto:** na Era III destoa dos vizinhos, mostra uma máquina que ainda não existe e não muda nada ao subir para a IV.
- **Encaminhamento:** considerar correção. É um desenho novo para a Era III, então passa por imagem e sua aprovação.
- **Evidência:** `drawSiegeWorkshop` em `js/render/buildings.js:1950` (`Math.max(4, …)`); `js/config.js:418` (`age: 3`); `imagens/ev-o1.png`.

### O2. Alvenaria reforçada quase não aparece na Cidadela
- **Constatação:** muralhas, portões de pedra, Torre e Balista mostram o talude. A Cidadela recebe o bônus de vida, mas o desenho muda 84 pixels na Era IV e nenhum na V. Casas e demais prédios não mostrarem é correto.
- **Referência:** `docs/jogo/02-construcoes.md`: "a estrutura reforçada ganha um talude". A lista desse documento nem cita a Cidadela; o código cita.
- **Histórico:** o talude antigo (`drawPlinth`) é desenhado antes da arte nova da Cidadela (rodada 11), que o cobre. Nas torres (rodada 7) ele foi redesenhado dentro da arte nova. Não há decisão registrada de tirar o da Cidadela.
- **Classificação:** violação comprovada, de alcance pequeno.
- **Impacto:** quem pesquisa não vê o reforço na Cidadela. Só existe uma por jogador.
- **Encaminhamento:** considerar correção, ou documentar que a Cidadela não muda.
- **Evidência:** `js/render/buildings.js:75-76` e `drawPlinth` (linha 512); medida isolada com só a alvenaria ligada.

### O3. Monumento do Saber sem cor de time
- **Constatação:** azul e vermelho são a mesma imagem.
- **Referência:** `PADRAO.md`, composição: "conferir os dois lados e as duas cores de time". Perfil Medieval: Eras IV e V, estandarte. Os outros dois Monumentos têm estandartes.
- **Histórico:** o desenho antigo tinha estandartes do time. O novo (rodada 11, 23/12) recebe a variável `team` e nunca a usa. Você aprovou o bloco, mas a imagem de triagem mostrava só o normal e o espelhado, sem comparar times, e não há registro de decisão de tirar a cor. O `PADRAO.md` é posterior a essa aprovação.
- **Classificação:** violação comprovada. É uma regressão, não uma escolha registrada.
- **Impacto:** numa partida não dá para saber de quem é o Monumento pelo desenho.
- **Encaminhamento:** considerar correção (estandartes, como nos outros dois). Mexe em peça aprovada, então precisa da sua autorização e de atualizar a proteção.
- **Evidência:** `js/render/grand-art.js:287` (`wisdom`); `drawMonSaber` antigo em `buildings.js`; `rodada-11/monumento-saber.png`; `imagens/ev-o3.png`.

### O4. Base passando do lote em até 4 px
- **Constatação:** Castelo V 4 px (fosso), Ferreiro e Mina 3 px, Pedreira 2 px, além de 2 px de tolerância. Não identifiquei qual elemento passa nos três últimos.
- **Referência:** `PADRAO.md`: "a base não sai do losango do seu lote" (marcada [C], fato tirado do código). Não define tolerância nem trata o píer da Doca.
- **Classificação:** possível inconsistência documental.
- **Impacto:** nenhum que eu veja a olho. Área e colisão não mudam.
- **Encaminhamento:** documentar como exceção (tolerância de poucos px e píer da Doca sobre a água).
- **Evidência:** medida por pixels da Rodada 1.

### D1. Porta na cor do time
- **Constatação:** Era III tem moldura do time nas portas; Era II, em geral, não. A II marca o time por bandeira e faixa na cumeeira.
- **Referência:** perfil Medieval ("Eras I a III: porta e bandeirinha"); `etapa-4b.md` ("moldura da porta", II–III).
- **Classificação:** possível inconsistência documental. O código escolhe de propósito a moldura só na III (`trim: era === 3 ? team : undefined`).
- **Impacto:** pequeno, a Era II continua legível.
- **Encaminhamento:** ajustar documentação.
- **Evidência:** `army-art.js:73 e 124`, `shop-art.js:29`, `homes-art.js:205`, `works-art.js:45`.

### D2. Faixa do time na cumeeira some da Era III em diante
- **Constatação:** só os telhados das Eras I e II têm a faixa.
- **Referência:** `CONTEXTO.md`, "Cor do time": faixa em todo telhado de duas águas. **Foi pedido seu** (14/12, publicado na v0.47.6), para dar mais cor aos times.
- **Histórico:** o kit novo de telhados não usa essa faixa; da III em diante a cumeeira sai na cor do telhado. As rodadas foram aprovadas assim, sem registro de que o pedido foi revogado.
- **Classificação:** possível inconsistência documental, com uma decisão sua no meio.
- **Impacto:** menos cor de time nas Eras III a V (ver J2).
- **Encaminhamento:** você decide. Se o visual atual agrada, ajustar o `CONTEXTO.md`. Se a faixa ainda importa, é correção em várias peças aprovadas.
- **Evidência:** `crest` em `army-art.js:31-33`; `style.ridge` em `buildings.js:61` e `draw.js:117`.

### J1. Silhuetas parecidas nas Eras IV e V
- **Constatação:** Depósito, Quartel IV, Oficina de cerco, Mercado e Estábulo têm telhado parecido. Meu teste incluiu a calçada, então é evidência fraca.
- **Referência:** `PADRAO.md`: "a forma diz a função" e pergunta 3 (reconhecer no zoom 0,6).
- **Classificação:** ponto subjetivo. **Impacto:** possível confusão no mapa. **Encaminhamento:** preservar; investigar só se você confundir jogando.
- **Evidência:** `imagens/geral-silhueta.png`.

### J2. Marca de time fraca em algumas peças
- **Constatação:** 22 a 32 pixels mudam entre os times no zoom 0,6 (Moinho IV–V, Aprisco V, Capela V, Fazenda, Poço de ouro, Pedreira V). Muralha III sem portão não tem marca.
- **Referência:** `PADRAO.md`: "a cor do time é a mais forte da cena" (não define um mínimo).
- **Classificação:** ponto subjetivo. **Impacto:** difícil saber de quem é a construção. **Encaminhamento:** investigar no celular.
- **Evidência:** medida da Rodada 1.

### J3. Alturas
- **Constatação:** Torre IV tem a altura da Casa IV; Castelo IV é mais baixo que o III, e os dois mais altos que o II.
- **Referência:** nenhuma regra de altura relativa. **Classificação:** ponto subjetivo. **Impacto:** a Torre impõe pouco. **Encaminhamento:** preservar.
- **Evidência:** `imagens/ev-j.png`.

### J4. Obra ergue forma diferente da pronta
- **Constatação:** Torre IV, Vigia III, Balista V, Moinho III e Mina divergem.
- **Referência:** rodada 12, aprovada em 23/12. A tabela `SITE` escolhe a forma da obra por tipo, não por era.
- **Classificação:** decisão artística intencional (obra simplificada). Que você tenha notado as diferenças, não sei.
- **Impacto:** na obra, um pouco menos de leitura do que vem. **Encaminhamento:** preservar.
- **Evidência:** `js/render/site-art.js:14-20`; `imagens/ev-o4.png`.

### J5. Plantação de tomate vermelha
- **Referência:** plantações aprovadas e publicadas (v0.114.0); `PADRAO.md`: o cenário não pode se confundir com o time.
- **Classificação:** decisão artística intencional. **Impacto:** fazenda azul pode parecer vermelha de longe. **Encaminhamento:** preservar; a bandeirinha marca o dono.
- **Evidência:** `imagens/ev-j.png`.

### J6. Ruína de paliçada vira entulho de pedra da III em diante
- **Referência:** "o material diz a era". O código escolhe o entulho pela era de propósito.
- **Classificação:** decisão artística intencional. **Impacto:** nenhum no jogo. **Encaminhamento:** preservar.
- **Evidência:** `rubbleMats` em `buildings.js`; `muros-ruina.png` (pasta de evidências da auditoria).

### J7. Fazenda em obra parece pronta
- **Referência:** nenhuma regra. **Classificação:** ponto subjetivo. **Impacto:** o jogador pode achar que já produz; há barra de obra. **Encaminhamento:** investigar jogando.
- **Evidência:** PDF de construções, página da Fazenda.

### J8. Mina muda pouco entre III, IV e V
- **Referência:** `PADRAO.md`: "um estágio novo muda a forma". Muda a forma do portal. Rodada 2 aprovada.
- **Classificação:** ponto subjetivo. **Impacto:** pequeno. **Encaminhamento:** preservar.
- **Evidência:** PDF de construções, página da Mina.

## Tabela consolidada
| Item | Assunto | Classificação | Encaminhamento |
|---|---|---|---|
| O1 | Cerco III igual ao IV | Violação comprovada | Considerar correção |
| O2 | Alvenaria na Cidadela (o resto era erro meu) | Violação comprovada, pequena | Corrigir ou documentar |
| O3 | Saber sem cor de time | Violação comprovada | Considerar correção |
| O4 | Base até 4 px fora | Possível inconsistência documental | Documentar exceção |
| D1 | Porta do time na Era II | Possível inconsistência documental | Ajustar documentação |
| D2 | Faixa na cumeeira III+ | Possível inconsistência documental | Sua decisão |
| J1 | Silhuetas IV–V | Subjetivo | Preservar |
| J2 | Time fraco | Subjetivo | Investigar no celular |
| J3 | Alturas | Subjetivo | Preservar |
| J4 | Obra diferente | Intencional | Preservar |
| J5 | Tomate | Intencional | Preservar |
| J6 | Ruína de pedra | Intencional | Preservar |
| J7 | Fazenda em obra | Subjetivo | Investigar jogando |
| J8 | Mina | Subjetivo | Preservar |

## Decisões que precisam da sua aprovação
1. **O1:** fazer um desenho de Era III para a Oficina de cerco? (recomendo sim)
2. **O3:** pôr estandartes do time no Monumento do Saber? (recomendo sim)
3. **O2:** mostrar o talude na Cidadela, ou documentar que ela não muda? (recomendo mostrar, sem pressa)
4. **D2:** a faixa na cumeeira nas Eras III–V ainda vale, ou o visual atual a substitui? (sem recomendação, o pedido foi seu)
5. **D1 e O4:** ajustar os textos? (recomendo sim)
6. **Relatório da Rodada 1:** posso corrigir o O2 nele e no GitHub? (recomendo sim, para o chat não seguir o erro)

J1 a J8 não pedem decisão se você aceitar "preservar". J2 e J7 dependem de você olhar no celular.
