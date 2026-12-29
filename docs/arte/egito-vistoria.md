# Vistoria das construções egípcias

Correções que o Gabriel fez nas partes 8 (Casa do governador) e 9 (Casa e Armazém), aprovadas em 27/12/2026. **Antes de enviar qualquer construção nova**, recorte cada modelo e era ampliado (5x ou mais) e confira item por item, inclusive no que ele não marcou.

## Moldura e telhado
1. A moldura dá a volta inteira, também atrás; cada era mantém o seu estilo.
2. Nada por cima da faixa do beiral, nem atrás: objeto de altura `h` no terraço fica a pelo menos `h/32 + 0,12` casa das bordas de trás. Exceção aceita por ele: os quartos de cima das Casas ficam como estão.
3. Cornija sem o toro roliço (`cornice(..., { slim: true })`), com o friso inteiro à vista.
4. Puxado tem moldura própria fechada, encostada no corpo, sem toldo por cima.
5. Abóbada: o aro do fundo começa na silhueta, nunca passa por cima do telhado vizinho.

## Muros e volumes
6. Muro em peça única (`enclosure()`), quinas limpas, pontas do vão fechadas. Nada solto ou avulso (pilar, poste, pedra).
7. Nada desenhado por cima do muro (tanque, jarro, carga): fundo, conteúdo e só então a frente.
8. Volumes que se encostam têm junção limpa, sem linha sobrando.
9. Sobreposição se resolve movendo para trás, não removendo (palmeira).

## Portas, janelas e vigas
10. Porta centrada na face; com duas, folgas iguais. No desenho inclinado o centro exato parece torto: deslocar 1,2 para a esquerda (`OT` em `egypt-houses.js`). O acabamento sobre a porta fica dentro da face.
11. Janela nunca cruza moldura, porta ou quina, nem fica atrás de parede. A de frontão é pequena e fica inteira dentro do arco.
12. Pontas de viga (bolinhas) no meio entre o alto da porta e o telhado.

## Toldo, carga e identificação
13. Toldo plano, paralelo às paredes. No terraço, dentro da moldura. Na fachada, do tamanho da casa, com os esteios nos vãos e uma porta no meio de cada vão.
14. Nada (bloco, toras, jarro) logo na frente de porta nem tapando janela ou o pano do time.
15. Bandeira direto no mastro. Era III estandarte sem pé, IV pé simples, V pé robusto.
16. Símbolo no plano da parede, sem ser cortado. Pilares simétricos na tela.

## Cobertura suspensa em pilares (cobrança repetida, 28/12/2026)
- A largura da cobertura é a largura da parede de referência atrás dela, nem mais nem menos (derivar das mesmas coordenadas, nunca no olho).
- Pilar em cada ponta, rente à ponta e à frente, inteiro por baixo da cobertura: nenhuma beirada solta.
- Coberturas em alas iguais são espelhadas.
- Vale o que se vê na tela: a frente avança `d`, então a ponta esquerda recua `d` para não passar da parede. Pilar da ponta direita recua `d` em x (recuar igual em x e y não anda na tela).
- Capitel escondido dentro da laje (sem sobra ao lado nem acima); cobertura desenhada antes do volume vizinho que está à frente dela.
- Antes de enviar, conferir pelas coordenadas e num recorte ampliado.

## Regras de entrega
17. Cada era muda o desenho, não só a cor.
18. O piso cobre a construção inteira.
19. Não mudar nem encolher o que ele não pediu.
20. Todo desenho novo passa pela aprovação dele; dizer o que ainda ficou imperfeito.
21. Depois de aprovado o desenho, fazer obra, dano e ruína na forma nova.

## Piso por era (padrão aprovado em 28/12/2026)
- Eras I a III: só terra batida (`soil`), sem `pad`.
- Era III: piso (`pad`) só em construção importante (Casa do governador, Mercado).
- Era IV: pedra lisa (`pad`).
- Era V: a mesma pedra, quadriculada: `royalTiles(r, rad, m.floor)` de `egypt-homes.js`, logo depois do `pad`.

Telhadinho em pilares encostado em parede: construção nova usa **`coberta()`** (`js/render/egypt-homes.js`; contas em `js/coberta.js`). A largura sai da parede e não é parâmetro. `tests/node/coberta.test.mjs` recusa cobertura desenhada à mão. O teste não julga se o desenho ficou bom na tela: a conferência no recorte ampliado continua valendo.
