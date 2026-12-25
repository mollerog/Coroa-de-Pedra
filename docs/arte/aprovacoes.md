# Registro de aprovações de arte

Uma entrada por alteração. Aprovar a arte não autoriza integrar nem publicar.

## 001 · Monumento do Saber · Era V · cor do time (O3)
- Alteração: três estandartes na cor do time nas pilastras da parede do lado (`js/render/grand-art.js`, `wisdom`).
- Proposta 1, enviada em 25/12/2026. Imagens em `aprovacoes/001/`.
- Resultado: **APROVADA** por Gabriel em 25/12/2026 19:15 (BRT).
- Palavras: "Não foi uma mudança tão drástica, mas eu gosto do construção como ele é, então acho que foi sutil, foi bom, tá aprovado."
- Peças: 8 (2 times, 2 espelhados, 2 de dano, alvenaria, ícone do menu), com o hash de cada uma em `referencias.json`.
- Desenho anterior: commit `df9aa5c` (v0.141.0) e a coluna "Atual" das imagens.
- Publicação: não autorizada.

## 002 · Oficina de cerco · Era III (O1)
- Alteração: desenho próprio da Era III (enxaimel, telha, porta e bandeirinha do time, chão de terra, aríete em montagem). `js/render/shop-art.js` (`siege`, `ram`) e `js/render/buildings.js`.
- Proposta 1, enviada em 25/12/2026. Imagens em `aprovacoes/002/`.
- Resultado: **APROVADA** por Gabriel em 25/12/2026 19:23 (BRT).
- Palavras: "Aprovo o design da Oficina de Cerco — Era III, exatamente como apresentado."
- Verificação: aplicação idêntica à proposta aprovada; só 7 peças novas, todas da Era III; Eras IV e V sem mudança.
- Fora do escopo, por decisão de Gabriel: ícone do menu e ruína continuam como estão (propostas separadas, se necessário).
- Desenho anterior: a Era III era igual à Era IV, que continua no jogo (commit `df9aa5c`).
- Publicação: não autorizada.

## Diretriz D2 · identificação do time (25/12/2026 20:32 e 20:35 BRT)
- **Regra anterior** (pedido do Gabriel, registrada no `CONTEXTO.md`, v0.47.6): "faixa na cumeeira de todo telhado de duas águas (`style.ridge`)"; telhado de quatro águas não ganhava faixa. Os telhados redesenhados a partir da v0.108.0 só a mantiveram em parte das Eras I e II.
- **Auditoria:** o achado D2 apontou faltas da Era III em diante; o levantamento de 25/12 contou 87 combinações de construção e era, incluindo Era I.
- **Regra nova, palavras de Gabriel:** "toda construção deve permitir a identificação visual do time, mas essa identificação precisa respeitar a arquitetura, a época e o estilo da construção. Não devemos sacrificar a beleza do desenho para cumprir uma regra de decoração."
- Não existe mais obrigação de faixa na cumeeira. As 87 correções não serão aplicadas. Desenhos atuais ficam até proposta individual aprovada.
- Revisão: 13 das 87 com problema real de leitura, 2 limítrofes; fora da lista, Moinho de torre e Balista nas Eras IV e V (julgamento pelas imagens, zoom 1, não testado em partida).

## 003 · Pedreira profunda · Era IV (D2)
- Alteração: bandeirinha do time no mastro do guindaste. `js/render/trade-art.js` (`quarry`); `js/render/icons.js` marca o ícone do menu para ele não mudar.
- Proposta 1, enviada em 25/12/2026. Imagens em `aprovacoes/003/`.
- Resultado: **APROVADA** por Gabriel em 25/12/2026 20:42 (BRT).
- Palavras: "Aprovo o design da Pedreira profunda — Era IV, exatamente como apresentado." "Mantenha a bandeirinha na posição atual, sem elevar o mastro e sem outros ajustes."
- Verificação: trava pixel a pixel sem erros; só 7 peças novas, todas da Pedreira profunda Era IV; ícone, outras construções e eras sem mudança.
- Ressalva conhecida: no zoom 0,6 a bandeirinha azul perde contraste contra o telhado de ardósia.
- Desenho anterior: sem a bandeirinha (commit `df9aa5c`).
- Publicação: não autorizada.
